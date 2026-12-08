// Temporary microbenchmark: create many small files with sync openat vs
// io_uring-batched open/write/close plus a sync futimens. Linux only.
#define _GNU_SOURCE
#include <errno.h>
#include <fcntl.h>
#include <linux/openat2.h>
#include <liburing.h>
#include <pthread.h>
#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <sys/stat.h>
#include <sys/syscall.h>
#include <time.h>
#include <unistd.h>

#define PKG_COUNT 256
#define BATCH 256

static const struct timespec file_times[2] = {
    {1704164645, 0},
    {1704164645, 0},
};

static void die(const char *what) {
    fprintf(stderr, "%s: %s\n", what, strerror(errno));
    exit(1);
}

static double now_ms(void) {
    struct timespec ts;
    clock_gettime(CLOCK_MONOTONIC, &ts);
    return (double)ts.tv_sec * 1000.0 + (double)ts.tv_nsec / 1e6;
}

static int parse_int(const char *value, int fallback) {
    if (!value) {
        return fallback;
    }
    return atoi(value);
}

struct worker {
    int rootfd;
    char **paths;
    int start;
    int count;
    int data_size;
    int skip_mtime;
    struct open_how how;
};

static void *sync_worker(void *opaque) {
    struct worker *w = opaque;
    char *data = malloc((size_t)w->data_size);
    if (!data) {
        die("malloc data");
    }
    memset(data, 'x', (size_t)w->data_size);
    for (int i = w->start; i < w->start + w->count; i++) {
        int fd = openat(w->rootfd, w->paths[i], w->how.flags, w->how.mode);
        if (fd < 0) {
            die("openat");
        }
        ssize_t written = write(fd, data, (size_t)w->data_size);
        if (written != w->data_size) {
            die("write");
        }
        if (!w->skip_mtime && futimens(fd, file_times) != 0) {
            die("futimens");
        }
        if (close(fd) != 0) {
            die("close");
        }
    }
    free(data);
    return NULL;
}

static void *uring_worker(void *opaque) {
    struct worker *w = opaque;
    struct io_uring ring;
    int ret = io_uring_queue_init(BATCH * 4, &ring, 0);
    if (ret < 0) {
        errno = -ret;
        die("io_uring_queue_init");
    }
    char *data = malloc((size_t)BATCH * (size_t)w->data_size);
    int *fds = calloc(BATCH, sizeof(int));
    if (!data || !fds) {
        die("malloc batch");
    }
    memset(data, 'x', (size_t)BATCH * (size_t)w->data_size);

    for (int start = w->start; start < w->start + w->count; start += BATCH) {
        int count = w->start + w->count - start;
        if (count > BATCH) {
            count = BATCH;
        }
        for (int j = 0; j < count; j++) {
            struct io_uring_sqe *sqe = io_uring_get_sqe(&ring);
            if (!sqe) {
                die("get_sqe open");
            }
            io_uring_prep_openat2(sqe, w->rootfd, w->paths[start + j], &w->how);
            io_uring_sqe_set_data(sqe, (void *)(intptr_t)j);
        }
        ret = io_uring_submit_and_wait(&ring, count);
        if (ret < 0) {
            errno = -ret;
            die("submit open");
        }
        for (int j = 0; j < count; j++) {
            struct io_uring_cqe *cqe;
            ret = io_uring_wait_cqe(&ring, &cqe);
            if (ret < 0) {
                errno = -ret;
                die("wait open");
            }
            if (cqe->res < 0) {
                errno = -cqe->res;
                die("openat2");
            }
            fds[(intptr_t)io_uring_cqe_get_data(cqe)] = cqe->res;
            io_uring_cqe_seen(&ring, cqe);
        }

        for (int j = 0; j < count; j++) {
            struct io_uring_sqe *sqe = io_uring_get_sqe(&ring);
            if (!sqe) {
                die("get_sqe write");
            }
            io_uring_prep_write(
                sqe,
                fds[j],
                data + (size_t)j * (size_t)w->data_size,
                (unsigned)w->data_size,
                0
            );
            io_uring_sqe_set_data(sqe, (void *)(intptr_t)j);
        }
        ret = io_uring_submit_and_wait(&ring, count);
        if (ret < 0) {
            errno = -ret;
            die("submit write");
        }
        for (int j = 0; j < count; j++) {
            struct io_uring_cqe *cqe;
            ret = io_uring_wait_cqe(&ring, &cqe);
            if (ret < 0) {
                errno = -ret;
                die("wait write");
            }
            if (cqe->res != w->data_size) {
                errno = cqe->res < 0 ? -cqe->res : EIO;
                die("write result");
            }
            io_uring_cqe_seen(&ring, cqe);
        }

        for (int j = 0; j < count; j++) {
            if (!w->skip_mtime && futimens(fds[j], file_times) != 0) {
                die("futimens");
            }
            struct io_uring_sqe *sqe = io_uring_get_sqe(&ring);
            if (!sqe) {
                die("get_sqe close");
            }
            io_uring_prep_close(sqe, fds[j]);
            io_uring_sqe_set_data(sqe, (void *)(intptr_t)j);
        }
        ret = io_uring_submit_and_wait(&ring, count);
        if (ret < 0) {
            errno = -ret;
            die("submit close");
        }
        for (int j = 0; j < count; j++) {
            struct io_uring_cqe *cqe;
            ret = io_uring_wait_cqe(&ring, &cqe);
            if (ret < 0) {
                errno = -ret;
                die("wait close");
            }
            if (cqe->res < 0) {
                errno = -cqe->res;
                die("close result");
            }
            io_uring_cqe_seen(&ring, cqe);
        }
    }
    io_uring_queue_exit(&ring);
    free(data);
    free(fds);
    return NULL;
}

static void *sync_phased_worker(void *opaque) {
    struct worker *w = opaque;
    char *data = malloc((size_t)w->data_size);
    int *fds = calloc(BATCH, sizeof(int));
    if (!data || !fds) {
        die("malloc phased");
    }
    memset(data, 'x', (size_t)w->data_size);
    for (int start = w->start; start < w->start + w->count; start += BATCH) {
        int count = w->start + w->count - start;
        if (count > BATCH) {
            count = BATCH;
        }
        for (int j = 0; j < count; j++) {
            fds[j] = openat(w->rootfd, w->paths[start + j], w->how.flags, w->how.mode);
            if (fds[j] < 0) {
                die("openat phased");
            }
        }
        for (int j = 0; j < count; j++) {
            if (write(fds[j], data, (size_t)w->data_size) != w->data_size) {
                die("write phased");
            }
        }
        if (!w->skip_mtime) {
            for (int j = 0; j < count; j++) {
                if (futimens(fds[j], file_times) != 0) {
                    die("futimens phased");
                }
            }
        }
        for (int j = 0; j < count; j++) {
            if (close(fds[j]) != 0) {
                die("close phased");
            }
        }
    }
    free(data);
    free(fds);
    return NULL;
}

static void *sync_close_range_worker(void *opaque) {
    struct worker *w = opaque;
    char *data = malloc((size_t)w->data_size);
    int *fds = calloc(BATCH, sizeof(int));
    if (!data || !fds) {
        die("malloc close_range");
    }
    memset(data, 'x', (size_t)w->data_size);
    for (int start = w->start; start < w->start + w->count; start += BATCH) {
        int count = w->start + w->count - start;
        if (count > BATCH) {
            count = BATCH;
        }
        for (int j = 0; j < count; j++) {
            fds[j] = openat(w->rootfd, w->paths[start + j], w->how.flags, w->how.mode);
            if (fds[j] < 0) {
                die("openat close_range");
            }
        }
        for (int j = 0; j < count; j++) {
            if (write(fds[j], data, (size_t)w->data_size) != w->data_size) {
                die("write close_range");
            }
        }
        for (int j = 0; j < count; j++) {
            if (futimens(fds[j], file_times) != 0) {
                die("futimens close_range");
            }
        }
        if (fds[count - 1] == fds[0] + count - 1) {
            if (syscall(SYS_close_range, fds[0], fds[count - 1], 0) != 0) {
                die("close_range");
            }
        } else {
            for (int j = 0; j < count; j++) {
                if (close(fds[j]) != 0) {
                    die("close fallback");
                }
            }
        }
    }
    free(data);
    free(fds);
    return NULL;
}

int main(int argc, char **argv) {
    const char *mode = "sync";
    const char *root = "/tmp/io-bench-tree";
    int files = 300000;
    int dirs = 15000;
    int data_size = 300;
    int threads = 1;
    for (int i = 1; i < argc; i++) {
        if (strcmp(argv[i], "--mode") == 0 && i + 1 < argc) {
            mode = argv[++i];
        } else if (strcmp(argv[i], "--dir") == 0 && i + 1 < argc) {
            root = argv[++i];
        } else if (strcmp(argv[i], "--files") == 0 && i + 1 < argc) {
            files = parse_int(argv[++i], files);
        } else if (strcmp(argv[i], "--dirs") == 0 && i + 1 < argc) {
            dirs = parse_int(argv[++i], dirs);
        } else if (strcmp(argv[i], "--data-size") == 0 && i + 1 < argc) {
            data_size = parse_int(argv[++i], data_size);
        } else if (strcmp(argv[i], "--threads") == 0 && i + 1 < argc) {
            threads = parse_int(argv[++i], threads);
        }
    }
    if (threads < 1) {
        threads = 1;
    }
    int skip_mtime =
        strcmp(mode, "sync-nomtime") == 0 || strcmp(mode, "uring-nomtime") == 0;
    int phased = strcmp(mode, "sync-phased") == 0;
    int close_range = strcmp(mode, "sync-close-range") == 0;
    int uring = strcmp(mode, "uring") == 0 || strcmp(mode, "uring-nomtime") == 0;
    if (!(strcmp(mode, "sync") == 0 || skip_mtime || phased || close_range || uring)) {
        fprintf(stderr, "unknown mode: %s\n", mode);
        return 2;
    }
    if (close_range && threads != 1) {
        fprintf(stderr, "close-range mode requires --threads 1 (fds are process-wide)\n");
        return 2;
    }

    int modules_per_pkg = (dirs + PKG_COUNT - 1) / PKG_COUNT;
    if (modules_per_pkg < 1) {
        modules_per_pkg = 1;
    }
    if (mkdir(root, 0755) != 0 && errno != EEXIST) {
        die("mkdir root");
    }

    char path[512];
    for (int pkg = 0; pkg < PKG_COUNT; pkg++) {
        snprintf(path, sizeof(path), "%s/pkg-%d", root, pkg);
        if (mkdir(path, 0755) != 0 && errno != EEXIST) {
            die("mkdir pkg");
        }
        for (int module = 0; module < modules_per_pkg; module++) {
            snprintf(path, sizeof(path), "%s/pkg-%d/module-%d", root, pkg, module);
            if (mkdir(path, 0755) != 0 && errno != EEXIST) {
                die("mkdir module");
            }
        }
    }

    char **paths = calloc((size_t)files, sizeof(char *));
    if (!paths) {
        die("calloc paths");
    }
    int total_modules = PKG_COUNT * modules_per_pkg;
    for (int i = 0; i < files; i++) {
        int slot = i % total_modules;
        int pkg = slot / modules_per_pkg;
        int module = slot % modules_per_pkg;
        paths[i] = malloc(256);
        if (!paths[i]) {
            die("malloc path");
        }
        snprintf(paths[i], 256, "pkg-%d/module-%d/file-%d.txt", pkg, module, i);
    }

    int rootfd = open(root, O_PATH | O_DIRECTORY | O_CLOEXEC);
    if (rootfd < 0) {
        die("open root");
    }

    struct open_how how;
    memset(&how, 0, sizeof(how));
    how.flags = O_CREAT | O_WRONLY | O_EXCL | O_CLOEXEC;
    how.mode = 0644;
    how.resolve = RESOLVE_BENEATH | RESOLVE_NO_SYMLINKS;

    pthread_t *ids = calloc((size_t)threads, sizeof(pthread_t));
    struct worker *workers = calloc((size_t)threads, sizeof(struct worker));
    if (!ids || !workers) {
        die("calloc threads");
    }
    int base = files / threads;
    int extra = files % threads;
    int offset = 0;
    for (int t = 0; t < threads; t++) {
        int count = base + (t < extra ? 1 : 0);
        workers[t] = (struct worker){
            .rootfd = rootfd,
            .paths = paths,
            .start = offset,
            .count = count,
            .data_size = data_size,
            .skip_mtime = skip_mtime,
            .how = how,
        };
        offset += count;
    }

    double started = now_ms();
    for (int t = 0; t < threads; t++) {
        void *(*fn)(void *) = sync_worker;
        if (uring) {
            fn = uring_worker;
        } else if (close_range) {
            fn = sync_close_range_worker;
        } else if (phased) {
            fn = sync_phased_worker;
        }
        int ret = pthread_create(&ids[t], NULL, fn, &workers[t]);
        if (ret != 0) {
            errno = ret;
            die("pthread_create");
        }
    }
    for (int t = 0; t < threads; t++) {
        pthread_join(ids[t], NULL);
    }
    double elapsed = now_ms() - started;

    close(rootfd);
    for (int i = 0; i < files; i++) {
        free(paths[i]);
    }
    free(paths);
    free(ids);
    free(workers);
    printf("{\"mode\":\"%s\",\"threads\":%d,\"files\":%d,\"dirs\":%d,\"dataSize\":%d,\"ms\":%.3f}\n",
           mode, threads, files, total_modules, data_size, elapsed);
    return 0;
}
