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
    mode_t mask = umask(0);
    umask(mask);

    long offset = 0, files = 0, directories = 0, skipped = 0, bytes = 0;
    char full[MAX_PATH];
    char pax_path[MAX_PATH];
    int pax_path_len = -1;
    long pax_size = -1;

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
        if (pax_path_len >= 0) {
            effective_name = pax_path;
        } else if (pn > 0) {
            snprintf(name, sizeof(name), "%s/%s", prefix, name);
        }
        size = effective_size;
        pax_path_len = -1;
        pax_size = -1;

        int unsafe = effective_name[0] == '/' || strcmp(effective_name, "..") == 0 || strstr(effective_name, "../") ||
                     strstr(effective_name, "/..") || strlen(effective_name) + strlen(dest) + 2 >= MAX_PATH;
        if (type == '5') {
            if (unsafe) { skipped++; }
            else {
                snprintf(full, sizeof(full), "%s/%s", dest, effective_name);
                /* Drop a trailing slash for mkdir. */
                size_t len = strlen(full);
                while (len > 1 && full[len - 1] == '/') full[--len] = 0;
                if (ensure_dir(full)) { perror(full); return 4; }
                record_dir(full, mode, mtime);
                directories++;
            }
        } else if (type == '0' || type == 0 || type == '7') {
            if (unsafe) { skipped++; }
            else {
                snprintf(full, sizeof(full), "%s/%s", dest, effective_name);
                if (make_parents(full)) { perror(full); return 4; }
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
        } else {
            skipped++;
        }
        offset += 512 + ((size + 511) / 512) * 512;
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
