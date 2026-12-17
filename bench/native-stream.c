/*
 * Streaming native extraction prototype.
 *
 * Reads an uncompressed tar from stdin and writes under argv[1] using a fixed
 * segment pool, so memory does not grow with the archive or with file size.
 * Headers, PAX records and payloads may span segment boundaries.
 *
 * Supported: regular files, directories, symlinks, hardlinks (including
 * forward references), PAX path/linkpath/size, GNU longname/longlink,
 * duplicate replacement, archive-symlink ancestor protection.
 *
 * This first prototype writes synchronously; the parallel writer is the next
 * step. Path validation is the same simplified check as native-extract.c.
 * Build: cc -O2 -o native-stream native-stream.c
 */
#include <errno.h>
#include <pthread.h>
#include <fcntl.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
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

/* ---- bounded string sets (directories and archive symlinks) ---- */
#define SET_SLOTS (1 << 16)

static unsigned str_hash(const char *s) {
    unsigned h = 2166136261u;
    while (*s) {
        h ^= (unsigned char)*s++;
        h *= 16777619u;
    }
    return h;
}

static int set_contains(char **table, const char *path) {
    unsigned slot = str_hash(path) & (SET_SLOTS - 1);
    for (int i = 0; i < SET_SLOTS; i++) {
        char *entry = table[(slot + i) & (SET_SLOTS - 1)];
        if (!entry) return 0;
        if (strcmp(entry, path) == 0) return 1;
    }
    return 0;
}

static void set_add(char **table, const char *path) {
    unsigned slot = str_hash(path) & (SET_SLOTS - 1);
    for (int i = 0; i < SET_SLOTS; i++) {
        char **entry = &table[(slot + i) & (SET_SLOTS - 1)];
        if (!*entry) { *entry = strdup(path); return; }
        if (strcmp(*entry, path) == 0) return;
    }
}

static char *dir_table[SET_SLOTS];
static char *link_table[SET_SLOTS];

static int ensure_dir(const char *path) {
    if (set_contains(dir_table, path)) return 0;
    if (mkdir(path, 0777) && errno != EEXIST) return -1;
    set_add(dir_table, path);
    return 0;
}

static int under_archive_symlink(const char *path) {
    char buffer[MAX_PATH];
    size_t len = strlen(path);
    if (len >= MAX_PATH) return 1;
    memcpy(buffer, path, len + 1);
    for (char *s = buffer + 1; *s; s++) {
        if (*s != '/') continue;
        *s = 0;
        int found = set_contains(link_table, buffer);
        *s = '/';
        if (found) return 1;
    }
    return 0;
}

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

/* ---- fixed segment input ---- */
#define SEG_COUNT 4
#define SEG_SIZE (256 * 1024)

static char seg_data[SEG_COUNT][SEG_SIZE];
static size_t seg_len[SEG_COUNT], seg_pos[SEG_COUNT];
static int seg_head, seg_tail, seg_count, input_eof;

static int fill_one(void) {
    if (seg_count == SEG_COUNT) return 0;
    ssize_t n = read(0, seg_data[seg_tail], SEG_SIZE);
    if (n < 0) { perror("read"); exit(2); }
    seg_len[seg_tail] = (size_t)n;
    seg_pos[seg_tail] = 0;
    if (n == 0) { input_eof = 1; return 0; }
    seg_tail = (seg_tail + 1) % SEG_COUNT;
    seg_count++;
    return 1;
}

static long available(void) {
    long total = 0;
    for (int i = 0; i < seg_count; i++) {
        int s = (seg_head + i) % SEG_COUNT;
        total += (long)(seg_len[s] - seg_pos[s]);
    }
    return total;
}

static long ensure(long n) {
    while (available() < n && !input_eof) {
        if (!fill_one()) break;
    }
    return available();
}

static void drop_head(void) {
    seg_head = (seg_head + 1) % SEG_COUNT;
    seg_count--;
}

static const char *peek(long n, char *scratch) {
    int head_left = (int)(seg_len[seg_head] - seg_pos[seg_head]);
    if (head_left >= n) return seg_data[seg_head] + seg_pos[seg_head];
    long copied = 0;
    for (int i = 0; copied < n; i++) {
        int s = (seg_head + i) % SEG_COUNT;
        long take = (long)(seg_len[s] - seg_pos[s]);
        if (take > n - copied) take = n - copied;
        memcpy(scratch + copied, seg_data[s] + seg_pos[s], (size_t)take);
        copied += take;
    }
    return scratch;
}

static void consume(long n) {
    while (n > 0) {
        long take = (long)(seg_len[seg_head] - seg_pos[seg_head]);
        if (take > n) take = n;
        seg_pos[seg_head] += (size_t)take;
        n -= take;
        if (seg_pos[seg_head] == seg_len[seg_head]) drop_head();
    }
}

static int discard_bytes(long n) {
    while (n > 0) {
        if (seg_count == 0) {
            if (input_eof || !fill_one()) return -1;
        }
        long take = (long)(seg_len[seg_head] - seg_pos[seg_head]);
        if (take > n) take = n;
        consume(take);
        n -= take;
    }
    return 0;
}

static void apply_times(int fd, long mtime);

/* ---- bounded parallel writer pool (fixed slots, payload copied in) ---- */
#define SJOB_SLOTS 64
#define SJOB_PAYLOAD (256 * 1024)

struct sjob {
    char path[MAX_PATH];
    unsigned mode;
    long mtime;
    long size;
    char payload[SJOB_PAYLOAD];
};

static struct sjob sjobs[SJOB_SLOTS];
static int sj_head, sj_tail, sj_count, sj_done, sj_failures;
static pthread_mutex_t sj_mu = PTHREAD_MUTEX_INITIALIZER;
static pthread_cond_t sj_ready = PTHREAD_COND_INITIALIZER;
static pthread_cond_t sj_space = PTHREAD_COND_INITIALIZER;

static void write_sjob(const struct sjob *j) {
    int out = open(j->path, O_WRONLY | O_CREAT | O_EXCL | O_NOFOLLOW | O_CLOEXEC, j->mode);
    if (out < 0 && errno == EEXIST) {
        struct stat existing;
        if (!lstat(j->path, &existing) && !S_ISDIR(existing.st_mode)) {
            unlink(j->path);
            out = open(j->path, O_WRONLY | O_CREAT | O_EXCL | O_NOFOLLOW | O_CLOEXEC, j->mode);
        }
    }
    if (out < 0) { __sync_fetch_and_add(&sj_failures, 1); return; }
    long left = j->size;
    const char *p = j->payload;
    while (left > 0) {
        ssize_t w = write(out, p, (size_t)left);
        if (w <= 0) break;
        p += w;
        left -= w;
    }
    if (j->mode & 07000) fchmod(out, j->mode);
    apply_times(out, j->mtime);
    close(out);
}

static void *sjob_worker(void *unused) {
    (void)unused;
    for (;;) {
        pthread_mutex_lock(&sj_mu);
        while (sj_count == 0 && !sj_done) pthread_cond_wait(&sj_ready, &sj_mu);
        if (sj_count == 0 && sj_done) { pthread_mutex_unlock(&sj_mu); return NULL; }
        struct sjob job = sjobs[sj_head];
        sj_head = (sj_head + 1) % SJOB_SLOTS;
        sj_count--;
        pthread_cond_signal(&sj_space);
        pthread_mutex_unlock(&sj_mu);
        write_sjob(&job);
    }
}

static struct sjob *reserve_sjob(void) {
    pthread_mutex_lock(&sj_mu);
    while (sj_count == SJOB_SLOTS) pthread_cond_wait(&sj_space, &sj_mu);
    struct sjob *slot = &sjobs[sj_tail];
    pthread_mutex_unlock(&sj_mu);
    return slot;
}

static void publish_sjob(void) {
    pthread_mutex_lock(&sj_mu);
    sj_tail = (sj_tail + 1) % SJOB_SLOTS;
    sj_count++;
    pthread_cond_signal(&sj_ready);
    pthread_mutex_unlock(&sj_mu);
}

/* ---- extraction state ---- */
struct dirmeta { char *path; unsigned mode; long mtime; };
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

static void apply_times(int fd, long mtime) {
    struct timespec ts[2];
    ts[0].tv_sec = mtime; ts[0].tv_nsec = 0;
    ts[1].tv_sec = mtime; ts[1].tv_nsec = 0;
    futimens(fd, ts);
}

int main(int argc, char **argv) {
    if (argc < 2) {
        fprintf(stderr, "usage: %s <dest> (tar on stdin)\\n", argv[0]);
        return 2;
    }
    const char *dest = argv[1];
    int threads = argc > 2 ? atoi(argv[2]) : 1;
    if (threads < 1) threads = 1;
    pthread_t pool[64];
    if (threads > 1) {
        if (threads > 64) threads = 64;
        for (int i = 0; i < threads; i++) pthread_create(&pool[i], NULL, sjob_worker, NULL);
    }
    mode_t mask = umask(0);
    umask(mask);

    char full[MAX_PATH];
    char pax_path[MAX_PATH], pax_link[MAX_PATH], long_name[MAX_PATH], long_link[MAX_PATH];
    int pax_path_len = -1, pax_link_len = -1, long_name_len = -1, long_link_len = -1;
    long pax_size = -1;
    long files = 0, directories = 0, symlinks = 0, hardlinks = 0, skipped = 0, bytes = 0;
    char header_scratch[512];
    char meta_scratch[64 * 1024];

    for (;;) {
        if (ensure(512) < 512) break;
        const char *h = peek(512, header_scratch);
        int nonzero = 0;
        unsigned sum = 0;
        for (int i = 0; i < 512; i++) {
            unsigned char b = (unsigned char)h[i];
            if (b) nonzero = 1;
            sum += (i >= 148 && i < 156) ? 32 : b;
        }
        if (!nonzero) break;
        if ((unsigned long)octal(h + 148, 8) != sum) {
            fprintf(stderr, "checksum mismatch\\n");
            return 3;
        }
        long header_size = octal(h + 124, 12);
        if (header_size < 0) return 3;
        unsigned mode = (unsigned)octal(h + 100, 8) & 07777;
        long mtime = octal(h + 136, 12);
        char type = h[156];
        char name[MAX_PATH];
        int n = 0;
        while (n < 100 && h[n]) { name[n] = h[n]; n++; }
        name[n] = 0;
        char prefix[156];
        int pn = 0;
        while (pn < 155 && h[345 + pn]) { prefix[pn] = h[345 + pn]; pn++; }
        prefix[pn] = 0;
        char header_link[101];
        int ln = 0;
        while (ln < 100 && h[157 + ln]) { header_link[ln] = h[157 + ln]; ln++; }
        header_link[ln] = 0;
        consume(512);

        if (type == 'x' || type == 'g' || type == 'L' || type == 'K') {
            long padded = ((header_size + 511) / 512) * 512;
            if (header_size >= (long)sizeof(meta_scratch)) {
                fprintf(stderr, "metadata entry too large: %ld\\n", header_size);
                return 3;
            }
            if (ensure(header_size) < header_size) return 3;
            const char *payload = peek(header_size, meta_scratch);
            if (type == 'x' || type == 'g') {
                long left = header_size;
                const char *p = payload;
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
                        if (keylen == 4 && !strncmp(kv, "path", 4) && vlen > 0 && vlen < MAX_PATH) {
                            memcpy(pax_path, value, (size_t)vlen); pax_path[vlen] = 0; pax_path_len = (int)vlen;
                        } else if (keylen == 8 && !strncmp(kv, "linkpath", 8) && vlen > 0 && vlen < MAX_PATH) {
                            memcpy(pax_link, value, (size_t)vlen); pax_link[vlen] = 0; pax_link_len = (int)vlen;
                        } else if (keylen == 4 && !strncmp(kv, "size", 4)) {
                            char number[32]; long copy = vlen < 31 ? vlen : 31;
                            memcpy(number, value, (size_t)copy); number[copy] = 0; pax_size = atol(number);
                        }
                    }
                    p += rec;
                    left -= rec;
                }
            } else if (type == 'L') {
                memcpy(long_name, payload, (size_t)header_size);
                long len = header_size;
                while (len > 0 && long_name[len - 1] == 0) len--;
                long_name[len] = 0;
                long_name_len = (int)len;
            } else {
                memcpy(long_link, payload, (size_t)header_size);
                long len = header_size;
                while (len > 0 && long_link[len - 1] == 0) len--;
                long_link[len] = 0;
                long_link_len = (int)len;
            }
            consume(padded);
            continue;
        }

        const char *effective_name = name;
        if (long_name_len >= 0) effective_name = long_name;
        else if (pax_path_len >= 0) effective_name = pax_path;
        else if (pn > 0) { snprintf(name, sizeof(name), "%s/%s", prefix, name); }
        const char *effective_link = long_link_len >= 0 ? long_link : pax_link_len >= 0 ? pax_link : header_link;
        long size = pax_size >= 0 ? pax_size : header_size;
        pax_path_len = -1; pax_link_len = -1; pax_size = -1; long_name_len = -1; long_link_len = -1;

        long padded = ((size + 511) / 512) * 512;
        int unsafe = effective_name[0] == '/' || !strcmp(effective_name, "..") || strstr(effective_name, "../") ||
                     strstr(effective_name, "/..") || strlen(effective_name) + strlen(dest) + 2 >= MAX_PATH;
        if (type == '5') {
            snprintf(full, sizeof(full), "%s/%s", dest, effective_name);
            size_t len = strlen(full);
            while (len > 1 && full[len - 1] == '/') full[--len] = 0;
            if (!unsafe && !under_archive_symlink(full)) {
                if (ensure_dir(full)) { perror(full); return 4; }
                record_dir(full, mode, mtime);
                directories++;
            } else skipped++;
        } else if (type == '2') {
            snprintf(full, sizeof(full), "%s/%s", dest, effective_name);
            if (unsafe || !effective_link[0] || under_archive_symlink(full)) skipped++;
            else {
                if (make_parents(full)) return 4;
                unlink(full);
                if (symlink(effective_link, full)) skipped++;
                else { set_add(link_table, full); symlinks++; }
            }
        } else if (type == '1') {
            char target[MAX_PATH];
            snprintf(full, sizeof(full), "%s/%s", dest, effective_name);
            snprintf(target, sizeof(target), "%s/%s", dest, effective_link);
            if (unsafe || effective_link[0] == '/' || strstr(effective_link, "..") ||
                under_archive_symlink(full) || under_archive_symlink(target)) skipped++;
            else if (make_parents(full)) return 4;
            else if (link(target, full) == 0) hardlinks++;
            else if (errno == ENOENT) defer_link(full, target);
            else skipped++;
        } else if (type == '0' || type == 0 || type == '7') {
            snprintf(full, sizeof(full), "%s/%s", dest, effective_name);
            int may_write = !unsafe && !under_archive_symlink(full);
            if (may_write && make_parents(full)) return 4;
            int out = -1;
            if (may_write) {
                out = open(full, O_WRONLY | O_CREAT | O_EXCL | O_NOFOLLOW | O_CLOEXEC, mode);
                if (out < 0 && errno == EEXIST) {
                    struct stat existing;
                    if (!lstat(full, &existing) && !S_ISDIR(existing.st_mode)) {
                        unlink(full);
                        out = open(full, O_WRONLY | O_CREAT | O_EXCL | O_NOFOLLOW | O_CLOEXEC, mode);
                    }
                }
            }
            if (threads > 1 && size <= SJOB_PAYLOAD && out < 0) {
                close(out);
                struct sjob *slot = reserve_sjob();
                snprintf(slot->path, MAX_PATH, "%s", full);
                long copied = 0;
                while (copied < size) {
                    if (seg_count == 0 && !input_eof) fill_one();
                    if (seg_count == 0) return 3;
                    long take = (long)(seg_len[seg_head] - seg_pos[seg_head]);
                    if (take > size - copied) take = size - copied;
                    memcpy(slot->payload + copied, seg_data[seg_head] + seg_pos[seg_head], (size_t)take);
                    consume(take);
                    copied += take;
                }
                slot->mode = mode;
                slot->mtime = mtime;
                slot->size = size;
                publish_sjob();
                files++;
                bytes += size;
                if (discard_bytes(padded - size)) return 3;
                continue;
            }
            long left = size;
            while (left > 0) {
                if (seg_count == 0 && !input_eof && !fill_one()) break;
                if (seg_count == 0) break;
                long take = (long)(seg_len[seg_head] - seg_pos[seg_head]);
                if (take > left) take = left;
                if (out >= 0) {
                    ssize_t w = write(out, seg_data[seg_head] + seg_pos[seg_head], (size_t)take);
                    if (w <= 0) { close(out); out = -1; continue; }
                    take = w;
                }
                consume(take);
                left -= take;
            }
            if (out >= 0) {
                if (mode & 07000) fchmod(out, mode);
                apply_times(out, mtime);
                close(out);
                files++;
                bytes += size;
            } else {
                skipped++;
            }
            if (discard_bytes(padded - size)) return 3;
        } else {
            skipped++;
            if (discard_bytes(padded)) return 3;
        }
    }

    if (threads > 1) {
        pthread_mutex_lock(&sj_mu);
        sj_done = 1;
        pthread_cond_broadcast(&sj_ready);
        pthread_mutex_unlock(&sj_mu);
        for (int i = 0; i < threads; i++) pthread_join(pool[i], NULL);
    }

    int progress = 1;
    while (pending_count > 0 && progress) {
        progress = 0;
        long kept = 0;
        for (long i = 0; i < pending_count; i++) {
            if (link(pending[i].target, pending[i].path) == 0) { progress = 1; hardlinks++; }
            else if (errno == ENOENT) pending[kept++] = pending[i];
            else skipped++;
        }
        pending_count = kept;
    }
    if (pending_count > 0) { fprintf(stderr, "unresolved hardlinks: %ld\\n", pending_count); return 5; }

    for (long i = dir_count - 1; i >= 0; i--) {
        int d = open(dirs[i].path, O_RDONLY | O_DIRECTORY | O_CLOEXEC);
        if (d >= 0) {
            fchmod(d, dirs[i].mode & ~mask);
            apply_times(d, dirs[i].mtime);
            close(d);
        }
    }
    printf("files=%ld dirs=%ld symlinks=%ld hardlinks=%ld skipped=%ld bytes=%ld\\n",
           files, directories, symlinks, hardlinks, skipped, bytes);
    return sj_failures ? 6 : 0;
}
