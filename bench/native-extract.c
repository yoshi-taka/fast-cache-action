/*
 * Fused native extraction prototype (Linux x64 first, but portable POSIX C).
 *
 * One pass over an uncompressed tar: header parse, path validation, parent
 * directory creation, file creation, payload write and metadata restore, with
 * no JS object, batch record or worker message in between.
 *
 * Prototype limits (explicitly not production):
 *   - regular files and directories only; symlinks, hardlinks, devices,
 *     FIFOs and PAX overrides are skipped and counted
 *   - path validation rejects absolute names and ".." components, but does
 *     not implement the production symlink-ancestor checks
 *   - directory metadata is kept in memory until the end
 * Build: cc -O2 -o native-extract native-extract.c
 */
#include <errno.h>
#include <pthread.h>
#include <fcntl.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <sys/mman.h>
#include <sys/stat.h>
#include <time.h>
#include <unistd.h>

#define MAX_PATH 4096

static long octal(const char *p, int n) {
    long value = 0;
    for (int i = 0; i < n; i++) {
        char c = p[i];
        if (c == 0 || c == ' ') continue;
        if (c < '0' || c > '7') return -1;
        value = value * 8 + (c - '0');
    }
    return value;
}

/*
 * Bounded single-producer ring. The producer writes the path directly into a
 * free slot (it is the only writer of the tail) and publishes metadata after,
 * so neither the path nor the payload is copied.
 */
#define RING_SLOTS 256

struct job {
    char path[MAX_PATH];
    unsigned mode;
    long mtime;
    const char *data;
    long size;
};

static struct job ring[RING_SLOTS];
static int ring_head, ring_tail, ring_count;
static pthread_mutex_t ring_mu = PTHREAD_MUTEX_INITIALIZER;
static pthread_cond_t ring_ready = PTHREAD_COND_INITIALIZER;
static pthread_cond_t ring_space = PTHREAD_COND_INITIALIZER;
static int producers_done;
static long worker_failures;

static int write_job(const struct job *job) {
    int out = open(job->path, O_WRONLY | O_CREAT | O_EXCL | O_NOFOLLOW | O_CLOEXEC, job->mode);
    if (out < 0 && errno == EEXIST) {
        struct stat existing;
        if (lstat(job->path, &existing) == 0 && !S_ISDIR(existing.st_mode)) {
            unlink(job->path);
            out = open(job->path, O_WRONLY | O_CREAT | O_EXCL | O_NOFOLLOW | O_CLOEXEC, job->mode);
        }
    }
    if (out < 0) return -1;
    const char *p = job->data;
    long left = job->size;
    while (left > 0) {
        ssize_t w = write(out, p, (size_t)left);
        if (w <= 0) break;
        p += w;
        left -= w;
    }
    if (job->mode & 07000) fchmod(out, job->mode);
    struct timespec ts[2];
    ts[0].tv_sec = job->mtime; ts[0].tv_nsec = 0;
    ts[1].tv_sec = job->mtime; ts[1].tv_nsec = 0;
    futimens(out, ts);
    close(out);
    return left > 0 ? -1 : 0;
}

static void *worker_main(void *unused) {
    (void)unused;
    for (;;) {
        pthread_mutex_lock(&ring_mu);
        while (ring_count == 0 && !producers_done) pthread_cond_wait(&ring_ready, &ring_mu);
        if (ring_count == 0 && producers_done) {
            pthread_mutex_unlock(&ring_mu);
            return NULL;
        }
        struct job job = ring[ring_head];
        ring_head = (ring_head + 1) % RING_SLOTS;
        ring_count--;
        pthread_cond_signal(&ring_space);
        pthread_mutex_unlock(&ring_mu);
        if (write_job(&job)) __sync_fetch_and_add(&worker_failures, 1);
    }
}

static struct job *reserve_slot(void) {
    pthread_mutex_lock(&ring_mu);
    while (ring_count == RING_SLOTS) pthread_cond_wait(&ring_space, &ring_mu);
    struct job *slot = &ring[ring_tail];
    pthread_mutex_unlock(&ring_mu);
    return slot;
}

static void publish_slot(void) {
    pthread_mutex_lock(&ring_mu);
    ring_tail = (ring_tail + 1) % RING_SLOTS;
    ring_count++;
    pthread_cond_signal(&ring_ready);
    pthread_mutex_unlock(&ring_mu);
}

struct dirmeta {
    char *path;
    unsigned mode;
    long mtime;
};

static struct dirmeta *dirs;
static long dir_count, dir_capacity;

static void record_dir(const char *path, unsigned mode, long mtime) {
    if (dir_count == dir_capacity) {
        dir_capacity = dir_capacity ? dir_capacity * 2 : 1024;
        dirs = realloc(dirs, dir_capacity * sizeof(*dirs));
        if (!dirs) { perror("realloc"); exit(1); }
    }
    dirs[dir_count].path = strdup(path);
    dirs[dir_count].mode = mode;
    dirs[dir_count].mtime = mtime;
    dir_count++;
}

/*
 * Bounded set of directories already created in this run. Without it every
 * file re-issues mkdir() for every ancestor and eats EEXIST, which dominated
 * system time in the first L2 measurement.
 */
#define DIR_SLOTS (1 << 17)
static char *dir_table[DIR_SLOTS];

static unsigned str_hash(const char *s) {
    unsigned h = 2166136261u;
    while (*s) {
        h ^= (unsigned char)*s++;
        h *= 16777619u;
    }
    return h;
}

static int dir_seen(const char *path) {
    unsigned slot = str_hash(path) & (DIR_SLOTS - 1);
    for (int i = 0; i < DIR_SLOTS; i++) {
        char *entry = dir_table[(slot + i) & (DIR_SLOTS - 1)];
        if (!entry) return 0;
        if (strcmp(entry, path) == 0) return 1;
    }
    return 0;
}

static void dir_remember(const char *path) {
    unsigned slot = str_hash(path) & (DIR_SLOTS - 1);
    for (int i = 0; i < DIR_SLOTS; i++) {
        char **entry = &dir_table[(slot + i) & (DIR_SLOTS - 1)];
        if (!*entry) {
            *entry = strdup(path);
            return;
        }
        if (strcmp(*entry, path) == 0) return;
    }
    /* Table full: stop remembering, correctness is kept by mkdir/EEXIST. */
}

/* The same bounded set shape for symlinks created by the archive. */
static char *link_table[DIR_SLOTS];

static int link_seen(const char *path) {
    unsigned slot = str_hash(path) & (DIR_SLOTS - 1);
    for (int i = 0; i < DIR_SLOTS; i++) {
        char *entry = link_table[(slot + i) & (DIR_SLOTS - 1)];
        if (!entry) return 0;
        if (strcmp(entry, path) == 0) return 1;
    }
    return 0;
}

static void link_remember(const char *path) {
    unsigned slot = str_hash(path) & (DIR_SLOTS - 1);
    for (int i = 0; i < DIR_SLOTS; i++) {
        char **entry = &link_table[(slot + i) & (DIR_SLOTS - 1)];
        if (!*entry) { *entry = strdup(path); return; }
        if (strcmp(*entry, path) == 0) return;
    }
}

/* Would creating or linking at path pass through an archive-created symlink? */
static int under_archive_symlink(const char *path) {
    char buffer[MAX_PATH];
    size_t len = strlen(path);
    if (len >= MAX_PATH) return 1;
    memcpy(buffer, path, len + 1);
    for (char *s = buffer + 1; *s; s++) {
        if (*s != '/') continue;
        *s = 0;
        int found = link_seen(buffer);
        *s = '/';
        if (found) return 1;
    }
    return 0;
}

struct pending_link { char path[MAX_PATH]; char target[MAX_PATH]; };
static struct pending_link *pending;
static long pending_count, pending_capacity;

static void defer_link(const char *path, const char *target) {
    if (pending_count == pending_capacity) {
        pending_capacity = pending_capacity ? pending_capacity * 2 : 256;
        pending = realloc(pending, pending_capacity * sizeof(*pending));
        if (!pending) { perror("realloc"); exit(1); }
    }
    snprintf(pending[pending_count].path, MAX_PATH, "%s", path);
    snprintf(pending[pending_count].target, MAX_PATH, "%s", target);
    pending_count++;
}

static int ensure_dir(const char *path) {
    if (dir_seen(path)) return 0;
    if (mkdir(path, 0777) && errno != EEXIST) return -1;
    dir_remember(path);
    return 0;
}

/* Create every component of path except the last one. */
static int make_parents(char *path) {
    for (char *s = path + 1; *s; s++) {
        if (*s != '/') continue;
        *s = 0;
        int status = ensure_dir(path);
        *s = '/';
        if (status) return status;
    }
    return 0;
}

static void apply_times(int fd, long mtime) {
    struct timespec ts[2];
    ts[0].tv_sec = mtime;
    ts[0].tv_nsec = 0;
    ts[1].tv_sec = mtime;
    ts[1].tv_nsec = 0;
    futimens(fd, ts);
}

int main(int argc, char **argv) {
    if (argc < 3) {
        fprintf(stderr, "usage: %s <tar> <dest>\\n", argv[0]);
        return 2;
    }
    int fd = open(argv[1], O_RDONLY);
    if (fd < 0) { perror("open"); return 2; }
    struct stat st;
    if (fstat(fd, &st)) { perror("fstat"); return 2; }
    char *data = mmap(NULL, st.st_size, PROT_READ, MAP_PRIVATE, fd, 0);
    if (data == MAP_FAILED) { perror("mmap"); return 2; }
    const char *dest = argv[2];
    int threads = argc > 3 ? atoi(argv[3]) : 1;
    if (threads < 1) threads = 1;
    pthread_t pool[64];
    if (threads > 1) {
        if (threads > 64) threads = 64;
        for (int i = 0; i < threads; i++) pthread_create(&pool[i], NULL, worker_main, NULL);
    }
    mode_t mask = umask(0);
    umask(mask);

    long offset = 0, files = 0, directories = 0, skipped = 0, bytes = 0, symlinks = 0, hardlinks = 0;
    char full[MAX_PATH];
    char pax_path[MAX_PATH];
    int pax_path_len = -1;
    char pax_link[MAX_PATH];
    int pax_link_len = -1;
    long pax_size = -1;
    char long_name[MAX_PATH];
    int long_name_len = -1;
    char long_link[MAX_PATH];
    int long_link_len = -1;

    while (offset + 512 <= st.st_size) {
        const char *h = data + offset;
        int nonzero = 0;
        unsigned sum = 0;
        for (int i = 0; i < 512; i++) {
            unsigned char b = (unsigned char)h[i];
            if (b) nonzero = 1;
            sum += (i >= 148 && i < 156) ? 32 : b;
        }
        if (!nonzero) break;
        if ((unsigned long)octal(h + 148, 8) != sum) {
            fprintf(stderr, "checksum mismatch at %ld\\n", offset);
            return 3;
        }
        long size = octal(h + 124, 12);
        if (size < 0) { fprintf(stderr, "bad size at %ld\\n", offset); return 3; }
        unsigned mode = (unsigned)octal(h + 100, 8) & 07777;
        long mtime = octal(h + 136, 12);
        char type = h[156];
        char name[MAX_PATH];
        int n = 0;
        while (n < 100 && h[n]) { name[n] = h[n]; n++; }
        name[n] = 0;
        /* ustar prefix field */
        char prefix[156];
        int pn = 0;
        while (pn < 155 && h[345 + pn]) { prefix[pn] = h[345 + pn]; pn++; }
        prefix[pn] = 0;

        long effective_size = pax_size >= 0 ? pax_size : size;
        const char *effective_name = name;
        if (type == 'x' || type == 'g') {
            /* Apply the PAX path/size overrides to the next real entry. */
            const char *p = h + 512;
            long left = size;
            while (left > 0) {
                long rec = 0;
                int i = 0;
                while (i < left && p[i] >= '0' && p[i] <= '9') { rec = rec * 10 + (p[i] - '0'); i++; }
                if (rec <= 0 || rec > left || i >= rec) break;
                const char *kv = p + i + 1;
                long kvlen = rec - i - 2;
                const char *eq = memchr(kv, '=', (size_t)kvlen);
                if (eq) {
                    long keylen = eq - kv;
                    long vlen = kvlen - keylen - 1;
                    const char *value = eq + 1;
                    if (keylen == 4 && strncmp(kv, "path", 4) == 0 && vlen > 0 && vlen < MAX_PATH) {
                        memcpy(pax_path, value, (size_t)vlen);
                        pax_path[vlen] = 0;
                        pax_path_len = (int)vlen;
                    } else if (keylen == 8 && strncmp(kv, "linkpath", 8) == 0 && vlen > 0 && vlen < MAX_PATH) {
                        memcpy(pax_link, value, (size_t)vlen);
                        pax_link[vlen] = 0;
                        pax_link_len = (int)vlen;
                    } else if (keylen == 4 && strncmp(kv, "size", 4) == 0) {
                        char number[32];
                        long copy = vlen < 31 ? vlen : 31;
                        memcpy(number, value, (size_t)copy);
                        number[copy] = 0;
                        pax_size = atol(number);
                    }
                }
                p += rec;
                left -= rec;
            }
            offset += 512 + ((size + 511) / 512) * 512;
            continue;
        }
        if (type == 'L' || type == 'K') {
            long_name_len = -1;
            long_link_len = -1;
            if (size > 0 && size < MAX_PATH) {
                if (type == 'L') {
                    memcpy(long_name, h + 512, (size_t)size);
                    while (size > 0 && long_name[size - 1] == 0) size--;
                    long_name[size] = 0;
                    long_name_len = (int)size;
                } else {
                    memcpy(long_link, h + 512, (size_t)size);
                    while (size > 0 && long_link[size - 1] == 0) size--;
                    long_link[size] = 0;
                    long_link_len = (int)size;
                }
            }
            offset += 512 + ((octal(h + 124, 12) + 511) / 512) * 512;
            continue;
        }
        if (long_name_len >= 0) {
            effective_name = long_name;
        } else if (pax_path_len >= 0) {
            effective_name = pax_path;
        } else if (pn > 0) {
            snprintf(name, sizeof(name), "%s/%s", prefix, name);
        }
        size = effective_size;
        char header_link[101];
        int ln = 0;
        while (ln < 100 && h[157 + ln]) { header_link[ln] = h[157 + ln]; ln++; }
        header_link[ln] = 0;
        const char *effective_link = header_link;
        if (long_link_len >= 0) effective_link = long_link;
        else if (pax_link_len >= 0) effective_link = pax_link;
        pax_path_len = -1;
        pax_size = -1;
        pax_link_len = -1;
        long_name_len = -1;
        long_link_len = -1;

        int unsafe = effective_name[0] == '/' || strcmp(effective_name, "..") == 0 || strstr(effective_name, "../") ||
                     strstr(effective_name, "/..") || strlen(effective_name) + strlen(dest) + 2 >= MAX_PATH;
        int unsafe_link = effective_link[0] == '/' || strstr(effective_link, "..");
        if (type == '5') {
            if (unsafe) { skipped++; }
            else {
                snprintf(full, sizeof(full), "%s/%s", dest, effective_name);
                /* Drop a trailing slash for mkdir. */
                size_t len = strlen(full);
                while (len > 1 && full[len - 1] == '/') full[--len] = 0;
                if (under_archive_symlink(full)) { skipped++; }
                else {
                    if (ensure_dir(full)) { perror(full); return 4; }
                    record_dir(full, mode, mtime);
                    directories++;
                }
            }
        } else if (type == '2') {
            if (unsafe || effective_link[0] == 0) { skipped++; }
            else {
                snprintf(full, sizeof(full), "%s/%s", dest, effective_name);
                if (under_archive_symlink(full)) { skipped++; }
                else {
                    if (make_parents(full)) { perror(full); return 4; }
                    unlink(full);
                    if (symlink(effective_link, full)) { skipped++; }
                    else { link_remember(full); symlinks++; }
                }
            }
        } else if (type == '1') {
            if (unsafe || unsafe_link) { skipped++; }
            else {
                char target[MAX_PATH];
                snprintf(full, sizeof(full), "%s/%s", dest, effective_name);
                snprintf(target, sizeof(target), "%s/%s", dest, effective_link);
                if (under_archive_symlink(full) || under_archive_symlink(target)) { skipped++; }
                else if (make_parents(full)) { perror(full); return 4; }
                else if (link(target, full) == 0) { hardlinks++; }
                else if (errno == ENOENT) { defer_link(full, target); }
                else { skipped++; }
            }
        } else if (type == '0' || type == 0 || type == '7') {
            if (unsafe) { skipped++; }
            else {
                if (threads > 1) {
                    struct job *slot = reserve_slot();
                    snprintf(slot->path, MAX_PATH, "%s/%s", dest, effective_name);
                    if (under_archive_symlink(slot->path)) { skipped++; continue; }
                    if (make_parents(slot->path)) { perror(slot->path); return 4; }
                    slot->mode = mode;
                    slot->mtime = mtime;
                    slot->data = h + 512;
                    slot->size = size;
                    publish_slot();
                    files++;
                    bytes += size;
                } else {
                    snprintf(full, sizeof(full), "%s/%s", dest, effective_name);
                    if (under_archive_symlink(full)) { skipped++; }
                    else if (make_parents(full)) { perror(full); return 4; }
                    else {
                    int out = open(full, O_WRONLY | O_CREAT | O_EXCL | O_NOFOLLOW | O_CLOEXEC, mode);
                    if (out < 0) {
                        skipped++;
                    } else {
                        const char *p = h + 512;
                        long left = size;
                        while (left > 0) {
                            ssize_t w = write(out, p, (size_t)left);
                            if (w <= 0) break;
                            p += w;
                            left -= w;
                        }
                        if (mode & 07000) fchmod(out, mode);
                        apply_times(out, mtime);
                        close(out);
                        files++;
                        bytes += size;
                    }
                    }
                }
            }
        } else {
            skipped++;
        }
        offset += 512 + ((size + 511) / 512) * 512;
    }

    if (threads > 1) {
        pthread_mutex_lock(&ring_mu);
        producers_done = 1;
        pthread_cond_broadcast(&ring_ready);
        pthread_mutex_unlock(&ring_mu);
        for (int i = 0; i < threads; i++) pthread_join(pool[i], NULL);
    }

    /* Forward hardlinks can only be resolved once every entry is written. */
    int progress = 1;
    while (pending_count > 0 && progress) {
        progress = 0;
        long kept = 0;
        for (long i = 0; i < pending_count; i++) {
            if (link(pending[i].target, pending[i].path) == 0) {
                progress = 1;
                hardlinks++;
            } else if (errno == ENOENT) {
                pending[kept++] = pending[i];
            } else {
                skipped++;
            }
        }
        pending_count = kept;
    }
    if (pending_count > 0) {
        fprintf(stderr, "unresolved hardlinks: %ld\n", pending_count);
        return 5;
    }

    /* Children were recorded after their parents, so reverse order is safe. */
    for (long i = dir_count - 1; i >= 0; i--) {
        int d = open(dirs[i].path, O_RDONLY | O_DIRECTORY | O_CLOEXEC);
        if (d >= 0) {
            fchmod(d, dirs[i].mode & ~mask);
            apply_times(d, dirs[i].mtime);
            close(d);
        }
    }

    printf("files=%ld dirs=%ld skipped=%ld bytes=%ld\\n", files, directories, skipped, bytes);
    return 0;
}
