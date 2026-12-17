#define _GNU_SOURCE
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
#include <limits.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <sys/stat.h>
#include <time.h>
#include <unistd.h>

#ifdef HAVE_ZSTD
#include <zstd.h>
#endif

#if defined(__linux__)
#include <sys/syscall.h>
#ifndef RESOLVE_BENEATH
#define RESOLVE_BENEATH 0x08
#define RESOLVE_NO_MAGICLINKS 0x02
#endif
#ifndef SYS_openat2
#define SYS_openat2 437
#endif
struct open_how_local {
    unsigned long long flags;
    unsigned long long mode;
    unsigned long long resolve;
};
#endif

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
static char canonical_dest[MAX_PATH];
#define MAX_ROOTS 16
static char allowed_roots[MAX_ROOTS][MAX_PATH];
static int allowed_count;
static int root_fds[MAX_ROOTS];
#ifndef O_PATH
#define O_PATH O_RDONLY
#endif
static int under_root(const char *child, const char *root);
static int secure_openat2;

/* openat2 with RESOLVE_BENEATH: the kernel keeps the walk under dirfd even
 * across symlinks, so a swapped component cannot escape. Returns -1 with
 * errno set; ENOSYS means the caller must fall back to the checked path. */
static int open_beneath(int dirfd, const char *path, unsigned long long flags, unsigned long long mode) {
#if defined(__linux__)
    struct open_how_local how = { flags, mode, RESOLVE_BENEATH | RESOLVE_NO_MAGICLINKS };
    return (int)syscall(SYS_openat2, dirfd, path, &how, sizeof(how));
#else
    (void)dirfd; (void)path; (void)flags; (void)mode;
    errno = ENOSYS;
    return -1;
#endif
}

/* Open the parent of `full` under its allowed root, creating missing
 * components one at a time. Returns the parent fd and, in *base, the final
 * component (a pointer into full). */
static int secure_parent(char *full, char **base) {
    char *slash = strrchr(full, '/');
    if (!slash || slash == full) { errno = EINVAL; return -1; }
    *base = slash + 1;
    *slash = 0;
    int best = -1;
    size_t bestlen = 0;
    for (int i = 0; i < allowed_count; i++) {
        size_t len = strlen(allowed_roots[i]);
        if (under_root(full, allowed_roots[i]) && len >= bestlen) { best = i; bestlen = len; }
    }
    int fd = best >= 0 ? dup(root_fds[best]) : -1;
    *slash = '/';
    if (fd < 0) { errno = ENOENT; return -1; }
    char *relative = full + bestlen;
    while (*relative == '/') relative++;
    char buffer[MAX_PATH];
    snprintf(buffer, sizeof(buffer), "%s", relative);
    char *save = NULL;
    for (char *component = strtok_r(buffer, "/", &save); component; component = strtok_r(NULL, "/", &save)) {
        int next = open_beneath(fd, component, O_PATH | O_DIRECTORY | O_CLOEXEC, 0);
        if (next < 0 && errno == ENOENT) {
            if (mkdirat(fd, component, 0777) && errno != EEXIST) { close(fd); return -1; }
            next = open_beneath(fd, component, O_PATH | O_DIRECTORY | O_CLOEXEC, 0);
        }
        if (next < 0) { close(fd); return -1; }
        close(fd);
        fd = next;
    }
    return fd;
}
static char raw_dest[MAX_PATH];

static int under_root(const char *child, const char *root) {
    size_t len = strlen(root);
    if (strncmp(child, root, len) != 0) return 0;
    return child[len] == 0 || child[len] == '/';
}

static int under_allowed(const char *resolved) {
    for (int i = 0; i < allowed_count; i++) {
        if (under_root(resolved, allowed_roots[i])) return 1;
    }
    return 0;
}

/* The destination and allowed roots are trust boundaries; their ancestors are
 * host paths (often symlinks such as /var on macOS) and are not validated. */
static int boundary_or_ancestor(const char *dir) {
    if (under_root(canonical_dest, dir) || under_root(raw_dest, dir)) return 1;
    for (int i = 0; i < allowed_count; i++) {
        if (under_root(allowed_roots[i], dir)) return 1;
    }
    return 0;
}
static char *link_table[SET_SLOTS];

static int ensure_dir(const char *path) {
    if (set_contains(dir_table, path)) return 0;
    if (mkdir(path, 0777) == 0) {
        set_add(dir_table, path);
        return 0;
    }
    if (errno != EEXIST) return -1;
    struct stat info;
    if (lstat(path, &info)) return -1;
    if (S_ISLNK(info.st_mode)) {
        /* A pre-existing symlink is only a bridge if it leaves the roots. */
        if (!boundary_or_ancestor(path)) {
            char resolved[MAX_PATH];
            if (!realpath(path, resolved) || !under_allowed(resolved)) return -1;
        }
    } else if (!S_ISDIR(info.st_mode)) {
        return -1;
    }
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

/* Collapse repeated slashes and "." segments, as path.resolve does. */
static void normalize_path(char *p) {
    char *out = p;
    for (char *in = p; *in;) {
        if (in[0] == '/' && in[1] == '/') { in++; continue; }
        if (in[0] == '/' && in[1] == '.' && (in[2] == '/' || in[2] == 0)) { in += 2; continue; }
        *out++ = *in++;
    }
    *out = 0;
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
#define SEG_COUNT 128
#define SEG_SIZE (256 * 1024)

/*
 * Fixed segment pool. The parser holds one reference on every queued
 * segment; a dispatched batch holds one more per segment it references, so a
 * segment returns to the pool only after both are done with it.
 *
 * The free list is a tagged Treiber stack: the low 8 bits hold a segment
 * index (0xff = empty) and the upper bits a tag that changes on every
 * operation, so ABA cannot recycle a stale next pointer. Writers release
 * concurrently; only the parser acquires.
 */
struct segment { char data[SEG_SIZE]; size_t len, read; int refs; long acquired_ns; };
static struct segment segments[SEG_COUNT];
static unsigned long free_top;
static unsigned seg_next[SEG_COUNT];
static int queue[SEG_COUNT], q_head, q_tail, q_count;
static int input_eof;
static int pool_waiters;
static long stat_pushes, stat_cas_failures, stat_pool_waits;
static long stat_eexist, stat_ref_ops, stat_wakeups, stat_segment_ns, stat_segment_done, stat_writer_busy_ns;
static int jitter_us;
static void maybe_jitter(void) {
    if (!jitter_us) return;
    struct timespec ts = { 0, (long)(rand() % jitter_us) * 1000L };
    nanosleep(&ts, NULL);
}
static long now_ns(void) {
    struct timespec ts;
    clock_gettime(CLOCK_MONOTONIC, &ts);
    return ts.tv_sec * 1000000000L + ts.tv_nsec;
}
static pthread_mutex_t pool_mu = PTHREAD_MUTEX_INITIALIZER;
static pthread_cond_t pool_free = PTHREAD_COND_INITIALIZER;

static int pop_free(void) {
    unsigned long old = free_top;
    for (;;) {
        int index = (int)(old & 0xff);
        if (index == 0xff) return -1;
        unsigned long next = (((old >> 8) + 1UL) << 8) | (unsigned long)seg_next[index];
        if (__sync_bool_compare_and_swap(&free_top, old, next)) return index;
        __sync_fetch_and_add(&stat_cas_failures, 1);
        old = free_top;
    }
}

static void push_free(int index) {
    unsigned long old = free_top;
    for (;;) {
        seg_next[index] = (int)(old & 0xff);
        unsigned long next = (((old >> 8) + 1UL) << 8) | (unsigned long)index;
        if (__sync_bool_compare_and_swap(&free_top, old, next)) {
            __sync_fetch_and_add(&stat_pushes, 1);
            return;
        }
        __sync_fetch_and_add(&stat_cas_failures, 1);
        old = free_top;
    }
}

/* ---- subtree ordering ---------------------------------------------------
 * Operations that observe the filesystem (mkdir, symlink, link) run on the
 * parser thread while batched file writes run on writers. Each top-level
 * subtree has a stripe with an in-flight counter: a synchronous operation
 * waits until every earlier write in that subtree has completed, and a
 * repeated path drains before it is queued again.
 */
#define STRIPES 64
static long inflight[STRIPES];
static pthread_mutex_t order_mu = PTHREAD_MUTEX_INITIALIZER;
static pthread_cond_t order_cv = PTHREAD_COND_INITIALIZER;
static char *queued_paths[SET_SLOTS];

static int stripe_of(const char *name) {
    unsigned h = 2166136261u;
    for (const char *p = name; *p && *p != '/'; p++) {
        h ^= (unsigned char)*p;
        h *= 16777619u;
    }
    return (int)(h % STRIPES);
}

static void order_enter(int stripe) {
    pthread_mutex_lock(&order_mu);
    inflight[stripe]++;
    pthread_mutex_unlock(&order_mu);
}

static void order_leave(int stripe) {
    pthread_mutex_lock(&order_mu);
    if (--inflight[stripe] == 0) pthread_cond_broadcast(&order_cv);
    pthread_mutex_unlock(&order_mu);
}

static void flush_batch(void);

static void order_drain(int stripe) {
    /* Pending entries may still sit in an unpublished batch. */
    flush_batch();
    pthread_mutex_lock(&order_mu);
    while (inflight[stripe] > 0) pthread_cond_wait(&order_cv, &order_mu);
    pthread_mutex_unlock(&order_mu);
}

static void pool_init(void) {
    for (int i = 0; i < SEG_COUNT; i++) seg_next[i] = i + 1;
    seg_next[SEG_COUNT - 1] = 0xff;
    free_top = 0; /* tag 0, index 0 */
}

static int acquire_segment(void) {
    int index = pop_free();
    if (index < 0) {
        pthread_mutex_lock(&pool_mu);
        pool_waiters++;
        while ((index = pop_free()) < 0) {
            __sync_fetch_and_add(&stat_pool_waits, 1);
            pthread_cond_wait(&pool_free, &pool_mu);
        }
        pool_waiters--;
        pthread_mutex_unlock(&pool_mu);
    }
    segments[index].refs = 1; /* parser reference */
    segments[index].acquired_ns = now_ns();
    return index;
}

static void release_segment(int index) {
    /* Increments are atomic, so the decrement must be atomic too. */
    __sync_fetch_and_add(&stat_ref_ops, 1);
    int remaining = __sync_sub_and_fetch(&segments[index].refs, 1);
#ifdef DEBUG_REFS
    if (remaining < 0) { fprintf(stderr, "RELEASE UNDERFLOW seg=%d refs=%d\n", index, remaining); abort(); }
#endif
    if (remaining == 0) {
        push_free(index);
        if (__sync_fetch_and_add(&pool_waiters, 0) > 0) {
            pthread_mutex_lock(&pool_mu);
            pthread_cond_signal(&pool_free);
            pthread_mutex_unlock(&pool_mu);
        }
    }
}

static void flush_batch(void);

#ifdef HAVE_ZSTD
static ZSTD_DStream *decoder;
static unsigned char in_buffer[128 * 1024];
static size_t in_pos, in_size;
static int stdin_eof;

static int refill_input(void) {
    if (in_pos < in_size) return 1;
    if (stdin_eof) return 0;
    ssize_t n = read(0, in_buffer, sizeof(in_buffer));
    if (n <= 0) { stdin_eof = 1; return 0; }
    in_pos = 0;
    in_size = (size_t)n;
    return 1;
}

/* Decompress into a segment. Returns the bytes produced (0 at EOF). */
static int fill_segment_zstd(int index) {
    size_t used = 0;
    while (used < SEG_SIZE) {
        if (!refill_input()) break;
        ZSTD_inBuffer in = { in_buffer, in_size, in_pos };
        ZSTD_outBuffer out = { segments[index].data + used, SEG_SIZE - used, 0 };
        size_t ret = ZSTD_decompressStream(decoder, &out, &in);
        if (ZSTD_isError(ret)) {
            fprintf(stderr, "zstd: %s\n", ZSTD_getErrorName(ret));
            exit(2);
        }
        in_pos = in.pos;
        used += out.pos;
    }
    return (int)used;
}
#endif

static int fill_one(void) {
    if (q_count == SEG_COUNT) return 0;
    /* The pool may be empty; publish pending work so writers can drain it. */
    flush_batch();
    int index = acquire_segment();
    ssize_t n;
#ifdef HAVE_ZSTD
    if (decoder) {
        n = fill_segment_zstd(index);
    } else
#endif
    {
        n = read(0, segments[index].data, SEG_SIZE);
    }
    if (n <= 0) {
        release_segment(index);
        if (n < 0) { perror("read"); exit(2); }
        input_eof = 1;
        return 0;
    }
    segments[index].len = (size_t)n;
    segments[index].read = 0;
    queue[q_tail] = index;
    q_tail = (q_tail + 1) % SEG_COUNT;
    q_count++;
    return 1;
}

static long available(void) {
    long total = 0;
    for (int i = 0; i < q_count; i++) {
        int s = queue[(q_head + i) % SEG_COUNT];
        total += (long)(segments[s].len - segments[s].read);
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
    release_segment(queue[q_head]);
    q_head = (q_head + 1) % SEG_COUNT;
    q_count--;
}

static const char *peek(long n, char *scratch) {
    int head = queue[q_head];
    int head_left = (int)(segments[head].len - segments[head].read);
    if (head_left >= n) return segments[head].data + segments[head].read;
    long copied = 0;
    for (int i = 0; copied < n; i++) {
        int s = queue[(q_head + i) % SEG_COUNT];
        long take = (long)(segments[s].len - segments[s].read);
        if (take > n - copied) take = n - copied;
        memcpy(scratch + copied, segments[s].data + segments[s].read, (size_t)take);
        copied += take;
    }
    return scratch;
}

static void consume(long n) {
    while (n > 0) {
        int head = queue[q_head];
        long take = (long)(segments[head].len - segments[head].read);
        if (take > n) take = n;
        segments[head].read += (size_t)take;
        n -= take;
        if (segments[head].read == segments[head].len) drop_head();
    }
}

static int discard_bytes(long n) {
    while (n > 0) {
        if (q_count == 0) {
            if (input_eof || !fill_one()) return -1;
        }
        int head = queue[q_head];
        long take = (long)(segments[head].len - segments[head].read);
        if (take > n) take = n;
        consume(take);
        n -= take;
    }
    return 0;
}

static void apply_times(int fd, long mtime);

/* ---- batched writer pool ------------------------------------------------
 * One batch holds several entries plus every segment chunk they reference.
 * A single worker writes the whole batch, so enqueue, wakeup and completion
 * happen once per batch and segments are reclaimed only at batch level.
 */
#define BATCH_SLOTS 16
#define BATCH_ENTRIES 32
#define BATCH_CHUNKS 128
#define BATCH_BYTES (2 * 1024 * 1024)

struct bentry {
    char path[MAX_PATH];
    unsigned mode;
    long mtime;
    long size;
    int first_chunk;
    int chunk_count;
    int stripe;
};
struct bchunk { int seg; size_t offset, length; };
struct batch {
    int entries;
    int chunks;
    long bytes;
    struct bentry entry[BATCH_ENTRIES];
    struct bchunk chunk[BATCH_CHUNKS];
};

static struct batch batches[BATCH_SLOTS];
static int ready_q[BATCH_SLOTS], ready_head, ready_count;
static int free_q[BATCH_SLOTS], free_count;
static int batch_done;
static long batch_failures;
static pthread_mutex_t batch_mu = PTHREAD_MUTEX_INITIALIZER;
static pthread_cond_t batch_ready = PTHREAD_COND_INITIALIZER;
static pthread_cond_t batch_space = PTHREAD_COND_INITIALIZER;
static long batches_published, entries_published;

static void release_segment(int index);

static void write_entry(const struct bentry *entry, const struct bchunk *chunks) {
    maybe_jitter();
#if defined(__linux__)
    if (secure_openat2) {
        char path_copy[MAX_PATH];
        snprintf(path_copy, sizeof(path_copy), "%s", entry->path);
        char *base = NULL;
        int parent = secure_parent(path_copy, &base);
        if (parent >= 0) {
            int fd = openat(parent, base, O_WRONLY | O_CREAT | O_EXCL | O_NOFOLLOW | O_CLOEXEC, entry->mode);
            if (fd < 0 && errno == EEXIST) {
                struct stat existing;
                if (!fstatat(parent, base, &existing, AT_SYMLINK_NOFOLLOW) && !S_ISDIR(existing.st_mode)) {
                    unlinkat(parent, base, 0);
                    fd = openat(parent, base, O_WRONLY | O_CREAT | O_EXCL | O_NOFOLLOW | O_CLOEXEC, entry->mode);
                }
            }
            if (fd < 0) {
                close(parent);
                __sync_fetch_and_add(&batch_failures, 1);
                return;
            }
            for (int i = 0; i < entry->chunk_count; i++) {
                const struct bchunk *chunk = &chunks[entry->first_chunk + i];
                const char *p = segments[chunk->seg].data + chunk->offset;
                long left = (long)chunk->length;
                while (left > 0) {
                    ssize_t w = write(fd, p, (size_t)left);
                    if (w <= 0) break;
                    p += w;
                    left -= w;
                }
            }
            if (entry->mode & 07000) fchmod(fd, entry->mode);
            apply_times(fd, entry->mtime);
            close(fd);
            close(parent);
            return;
        }
        if (errno != ENOSYS) {
            __sync_fetch_and_add(&batch_failures, 1);
            return;
        }
    }
#endif
    int out = open(entry->path, O_WRONLY | O_CREAT | O_EXCL | O_NOFOLLOW | O_CLOEXEC, entry->mode);
    if (out < 0 && errno == EEXIST) {
        __sync_fetch_and_add(&stat_eexist, 1);
        struct stat existing;
        if (!lstat(entry->path, &existing) && !S_ISDIR(existing.st_mode)) {
            unlink(entry->path);
            out = open(entry->path, O_WRONLY | O_CREAT | O_EXCL | O_NOFOLLOW | O_CLOEXEC, entry->mode);
        }
    }
    if (out < 0) { __sync_fetch_and_add(&batch_failures, 1); return; }
    for (int i = 0; i < entry->chunk_count; i++) {
        const struct bchunk *chunk = &chunks[entry->first_chunk + i];
        const char *p = segments[chunk->seg].data + chunk->offset;
        long left = (long)chunk->length;
        while (left > 0) {
            ssize_t w = write(out, p, (size_t)left);
            if (w <= 0) break;
            p += w;
            left -= w;
        }
    }
    if (entry->mode & 07000) fchmod(out, entry->mode);
    apply_times(out, entry->mtime);
    close(out);
}

static void *batch_worker(void *unused) {
    (void)unused;
    for (;;) {
        pthread_mutex_lock(&batch_mu);
        while (ready_count == 0 && !batch_done) pthread_cond_wait(&batch_ready, &batch_mu);
        if (ready_count == 0 && batch_done) { pthread_mutex_unlock(&batch_mu); return NULL; }
        int slot = ready_q[ready_head];
        ready_head = (ready_head + 1) % BATCH_SLOTS;
        ready_count--;
        pthread_cond_signal(&batch_space);
        pthread_mutex_unlock(&batch_mu);

        struct batch *batch = &batches[slot];
        long busy_start = now_ns();
        for (int i = 0; i < batch->entries; i++) {
            write_entry(&batch->entry[i], batch->chunk);
            order_leave(batch->entry[i].stripe);
        }
        for (int i = 0; i < batch->chunks; i++) release_segment(batch->chunk[i].seg);
        __sync_fetch_and_add(&stat_writer_busy_ns, now_ns() - busy_start);

        pthread_mutex_lock(&batch_mu);
        free_q[free_count++] = slot;
        pthread_cond_signal(&batch_space);
        pthread_mutex_unlock(&batch_mu);
    }
}

static int current_slot = -1;
static struct batch *current;

static struct batch *reserve_batch(void) {
    pthread_mutex_lock(&batch_mu);
    while (free_count == 0) pthread_cond_wait(&batch_space, &batch_mu);
    int slot = free_q[--free_count];
    pthread_mutex_unlock(&batch_mu);
    struct batch *batch = &batches[slot];
    batch->entries = 0;
    batch->chunks = 0;
    batch->bytes = 0;
    current_slot = slot;
    return batch;
}

static void flush_batch(void) {
    if (!current) return;
    pthread_mutex_lock(&batch_mu);
    ready_q[(ready_head + ready_count) % BATCH_SLOTS] = current_slot;
    ready_count++;
    batches_published++;
    entries_published += current->entries;
    __sync_fetch_and_add(&stat_wakeups, 1);
    pthread_cond_signal(&batch_ready);
    pthread_mutex_unlock(&batch_mu);
    current = NULL;
    current_slot = -1;
}

/* ---- filesystem state transitions ---------------------------------------
 * Same-path type changes, matching the production extractor:
 *   file    over file     replace in place (O_TRUNC keeps hardlink identity)
 *   file    over symlink  unlink, then create
 *   file    over dir      reject (save/restore fails)
 *   symlink over file     unlink, then symlink
 *   symlink over symlink  unlink, then symlink
 *   symlink over dir      reject
 *   dir     over dir      accept, metadata applied at finalization
 *   dir     over file     reject
 *   dir     over symlink  accept if it resolves inside the roots
 *   hardlink over file    unlink at resolution time, then link
 *   hardlink over symlink unlink at resolution time, then link
 *   hardlink over dir     rmdir at resolution time, then link
 * Non-empty directories are never removed; a failed replace fails the run.
 * Hardlinks resolve after every writer, so a later duplicate entry that
 * recreates the path is resolved by the EEXIST retry in that loop.
 */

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
        fprintf(stderr, "usage: %s <dest> (tar on stdin)\n", argv[0]);
        return 2;
    }
    const char *dest = argv[1];
    jitter_us = getenv("FAST_CACHE_STREAM_JITTER") ? atoi(getenv("FAST_CACHE_STREAM_JITTER")) : 0;
    secure_openat2 = getenv("FAST_CACHE_SECURE_OPENAT2") && strcmp(getenv("FAST_CACHE_SECURE_OPENAT2"), "0") != 0;
    snprintf(raw_dest, sizeof(raw_dest), "%s", dest);
    if (!realpath(dest, canonical_dest)) snprintf(canonical_dest, sizeof(canonical_dest), "%s", dest);
    snprintf(allowed_roots[allowed_count++], MAX_PATH, "%s", canonical_dest);
    for (int i = 1; i < argc; i++) {
        if (strcmp(argv[i], "--allow") == 0 && i + 1 < argc && allowed_count < MAX_ROOTS) {
            char resolved[MAX_PATH];
            if (realpath(argv[i + 1], resolved)) {
                snprintf(allowed_roots[allowed_count++], MAX_PATH, "%s", resolved);
            }
        }
    }
    for (int i = 0; i < allowed_count; i++) {
        root_fds[i] = open(allowed_roots[i], O_PATH | O_DIRECTORY | O_CLOEXEC);
    }
    int threads = argc > 2 ? atoi(argv[2]) : 1;
    if (threads < 1) threads = 1;
    int batch_limit = argc > 3 && strcmp(argv[3], "batch") == 0 ? BATCH_ENTRIES : 1;
#ifdef HAVE_ZSTD
    for (int i = 1; i < argc; i++) {
        if (strcmp(argv[i], "--zstd") == 0) {
            decoder = ZSTD_createDStream();
            if (!decoder) { fprintf(stderr, "zstd: cannot create decoder\n"); return 2; }
            ZSTD_initDStream(decoder);
        }
    }
#else
    for (int i = 1; i < argc; i++) {
        if (strcmp(argv[i], "--zstd") == 0) { fprintf(stderr, "not built with libzstd\n"); return 2; }
    }
#endif
    pool_init();
    for (int i = 0; i < BATCH_SLOTS; i++) free_q[i] = i;
    free_count = BATCH_SLOTS;
    pthread_t pool[64];
    if (threads > 1) {
        if (threads > 64) threads = 64;
        for (int i = 0; i < threads; i++) pthread_create(&pool[i], NULL, batch_worker, NULL);
    }
    mode_t mask = umask(0);
    umask(mask);

    char full[MAX_PATH];
    char pax_path[MAX_PATH], pax_link[MAX_PATH], long_name[MAX_PATH], long_link[MAX_PATH];
    int pax_path_len = -1, pax_link_len = -1, long_name_len = -1, long_link_len = -1;
    long pax_size = -1;
    long files = 0, directories = 0, symlinks = 0, hardlinks = 0, skipped = 0, bytes = 0, zero_copy_bytes = 0;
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
            fprintf(stderr, "checksum mismatch\n");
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
                fprintf(stderr, "metadata entry too large: %ld\n", header_size);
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
        int stripe = stripe_of(effective_name);
        /* Only operations that can replace an existing path need to wait.
         * Directories usually just create a new one, and hardlinks resolve
         * after every writer anyway. */
        if (type == '2') {
            order_drain(stripe);
        }
        if (type == '5') {
            snprintf(full, sizeof(full), "%s/%s", dest, effective_name);
            normalize_path(full);
            size_t len = strlen(full);
            while (len > 1 && full[len - 1] == '/') full[--len] = 0;
            if (!unsafe && !under_archive_symlink(full)) {
                if (make_parents(full)) return 4;
                if (ensure_dir(full)) {
                    /* A writer may still be turning this path into a file. */
                    order_drain(stripe);
                    if (ensure_dir(full)) { perror(full); return 4; }
                }
                record_dir(full, mode, mtime);
                directories++;
            } else skipped++;
        } else if (type == '2') {
            snprintf(full, sizeof(full), "%s/%s", dest, effective_name);
            normalize_path(full);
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
            normalize_path(target);
#ifdef DEBUG_REFS
            fprintf(stderr, "HARDLINK name=%s link=%s unsafe=%d abs=%d dotdot=%d underFull=%d underTarget=%d\n",
                    full, target, unsafe, effective_link[0] == '/', strstr(effective_link, "..") != 0,
                    under_archive_symlink(full), under_archive_symlink(target));
#endif
            if (unsafe || effective_link[0] == '/' || strstr(effective_link, "..") ||
                under_archive_symlink(full) || under_archive_symlink(target)) skipped++;
            else if (make_parents(full)) return 4;
            /* Writers run in parallel: the target may still be in flight or
             * replaced later, so every hardlink is resolved after the join. */
            else defer_link(full, target);
        } else if (type == '0' || type == 0 || type == '7') {
            snprintf(full, sizeof(full), "%s/%s", dest, effective_name);
            normalize_path(full);
            int may_write = !unsafe && !under_archive_symlink(full);
            if (may_write && make_parents(full)) return 4;
            if (may_write && threads > 1 && size > 0) {
                int needed_chunks = 0;
                long probe = size;
                for (int i = 0; i < q_count && probe > 0; i++) {
                    int index = queue[(q_head + i) % SEG_COUNT];
                    long off = i == 0 ? (long)segments[index].read : 0;
                    long take = (long)segments[index].len - off;
                    if (take > probe) take = probe;
                    probe -= take;
                    needed_chunks++;
                }
                if (probe == 0 && needed_chunks > 0 && needed_chunks <= BATCH_CHUNKS) {
                    /* Keep one directory per batch so writers do not contend
                     * on the same ext4 directory (the mmap pool does this). */
                    if (current && current->entries > 0) {
                        const char *previous = current->entry[current->entries - 1].path;
                        const char *slash = strrchr(previous, '/');
                        size_t parent_len = slash ? (size_t)(slash - previous) : 0;
                        if (strncmp(previous, full, parent_len) != 0 || full[parent_len] != '/') {
                            flush_batch();
                        }
                    }
                    if (!current || current->entries >= BATCH_ENTRIES ||
                        current->chunks + needed_chunks > BATCH_CHUNKS ||
                        current->bytes + size > BATCH_BYTES) {
                        flush_batch();
                    }
                    if (set_contains(queued_paths, full)) {
                        order_drain(stripe);
                    }
                    set_add(queued_paths, full);
                    if (!current) current = reserve_batch();
                    struct bentry *entry = &current->entry[current->entries];
                    snprintf(entry->path, MAX_PATH, "%s", full);
                    entry->stripe = stripe;
                    order_enter(stripe);
                    entry->mode = mode;
                    entry->mtime = mtime;
                    entry->size = size;
                    entry->first_chunk = current->chunks;
                    entry->chunk_count = 0;
                    long remaining = size;
                    for (int i = 0; i < q_count && remaining > 0; i++) {
                        int index = queue[(q_head + i) % SEG_COUNT];
                        long off = i == 0 ? (long)segments[index].read : 0;
                        long take = (long)segments[index].len - off;
                        if (take > remaining) take = remaining;
                        struct bchunk *chunk = &current->chunk[current->chunks++];
                        chunk->seg = index;
                        chunk->offset = (size_t)off;
                        chunk->length = (size_t)take;
                        __sync_fetch_and_add(&segments[index].refs, 1);
                        __sync_fetch_and_add(&stat_ref_ops, 1);
                        entry->chunk_count++;
                        remaining -= take;
                    }
                    current->entries++;
                    current->bytes += size;
                    consume(padded);
                    files++;
                    bytes += size;
                    zero_copy_bytes += size;
                    if (batch_limit == 1) flush_batch();
                    maybe_jitter();
                    continue;
                }
            }
            int out = -1;
            if (may_write) {
                /* A synchronous write (empty file, or one too large to batch)
                 * must not overtake an earlier write to the same path. */
                if (set_contains(queued_paths, full)) {
                    order_drain(stripe);
                }
                set_add(queued_paths, full);
                out = open(full, O_WRONLY | O_CREAT | O_EXCL | O_NOFOLLOW | O_CLOEXEC, mode);
                if (out < 0 && errno == EEXIST) {
                    struct stat existing;
                    if (!lstat(full, &existing) && !S_ISDIR(existing.st_mode)) {
                        unlink(full);
                        out = open(full, O_WRONLY | O_CREAT | O_EXCL | O_NOFOLLOW | O_CLOEXEC, mode);
                    }
                }
            }
            long left = size;
            while (left > 0) {
                if (q_count == 0 && !input_eof && !fill_one()) break;
                if (q_count == 0) break;
                int head = queue[q_head];
                long take = (long)(segments[head].len - segments[head].read);
                if (take > left) take = left;
                if (out >= 0) {
                    ssize_t w = write(out, segments[head].data + segments[head].read, (size_t)take);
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

    flush_batch();
    if (threads > 1) {
        pthread_mutex_lock(&batch_mu);
        batch_done = 1;
        pthread_cond_broadcast(&batch_ready);
        pthread_mutex_unlock(&batch_mu);
        for (int i = 0; i < threads; i++) pthread_join(pool[i], NULL);
    }

    int progress = 1;
    while (pending_count > 0 && progress) {
        progress = 0;
        long kept = 0;
        for (long i = 0; i < pending_count; i++) {
            /* The source may have become a symlink bridge since it was
             * queued, so resolve it again before linking. */
            char resolved[MAX_PATH];
            if (!realpath(pending[i].target, resolved)) {
                if (errno == ENOENT) { pending[kept++] = pending[i]; continue; }
                skipped++;
                continue;
            }
            if (!under_allowed(resolved)) { skipped++; continue; }
            if (link(pending[i].target, pending[i].path) == 0) { progress = 1; hardlinks++; continue; }
            if (errno == ENOENT) { pending[kept++] = pending[i]; continue; }
            if (errno == EEXIST) {
                /* A duplicate entry may have created the path already; the
                 * production extractor replaces it too. */
                struct stat existing;
                if (!lstat(pending[i].path, &existing)) {
                    if (S_ISDIR(existing.st_mode)) {
                        rmdir(pending[i].path);
                    } else {
                        unlink(pending[i].path);
                    }
                    if (link(pending[i].target, pending[i].path) == 0) { progress = 1; hardlinks++; continue; }
                }
            }
            skipped++;
        }
        pending_count = kept;
    }
    if (pending_count > 0) { fprintf(stderr, "unresolved hardlinks: %ld\n", pending_count); return 5; }

    static char *applied[SET_SLOTS];
    for (long i = dir_count - 1; i >= 0; i--) {
        /* Reverse order finalizes children first; a repeated header must keep
         * its last mode and mtime, so skip paths applied earlier in this walk. */
        if (set_contains(applied, dirs[i].path)) continue;
        set_add(applied, dirs[i].path);
        int d = open(dirs[i].path, O_RDONLY | O_DIRECTORY | O_CLOEXEC);
        if (d >= 0) {
            fchmod(d, dirs[i].mode & ~mask);
            apply_times(d, dirs[i].mtime);
            close(d);
        }
    }
    fprintf(stderr, "files=%ld dirs=%ld symlinks=%ld hardlinks=%ld skipped=%ld bytes=%ld zero_copy=%ld batches=%ld entries_batched=%ld\n",
           files, directories, symlinks, hardlinks, skipped, bytes, zero_copy_bytes, batches_published, entries_published);
    fprintf(stderr, "pool_pushes=%ld cas_failures=%ld pool_waits=%ld eexist=%ld ref_ops=%ld wakeups=%ld seg_lifetime_ms=%.1f writer_busy_ms=%.1f\n",
            stat_pushes, stat_cas_failures, stat_pool_waits, stat_eexist, stat_ref_ops, stat_wakeups,
            stat_segment_done ? (double)stat_segment_ns / stat_segment_done / 1e6 : 0.0,
            (double)stat_writer_busy_ns / 1e6);
    return batch_failures ? 6 : 0;
}
