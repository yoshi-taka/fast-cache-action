/*
 * Native directory walker prototype.
 *
 * Walks a tree with getdents64, uses d_type to skip the kind checks, and
 * stats only entries whose metadata is needed. Reuses the parent directory
 * fd with openat. It only counts entries and bytes: this measures the
 * traversal and metadata floor, not record serialization.
 *
 * Usage: native-walk <root>
 * Prints "native-walk {...}" to stderr.
 */
#define _GNU_SOURCE
#include <fcntl.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <sys/stat.h>
#include <time.h>
#include <unistd.h>

#if defined(__linux__)
#include <sys/syscall.h>
struct dirent64_local {
    unsigned long long d_ino;
    long long d_off;
    unsigned short d_reclen;
    unsigned char d_type;
    char d_name[];
};

static long entries;
static long long bytes;

static void walk(int dirfd, int depth) {
    char buffer[64 * 1024];
    for (;;) {
        long nread = syscall(SYS_getdents64, dirfd, buffer, sizeof(buffer));
        if (nread <= 0) return;
        for (long offset = 0; offset < nread;) {
            struct dirent64_local *entry = (void *)(buffer + offset);
            offset += entry->d_reclen;
            if (!strcmp(entry->d_name, ".") || !strcmp(entry->d_name, "..")) continue;
            entries++;
            if (entry->d_type == DT_DIR) {
                int child = openat(dirfd, entry->d_name, O_RDONLY | O_DIRECTORY | O_CLOEXEC);
                if (child >= 0) {
                    walk(child, depth + 1);
                    close(child);
                }
            } else if (entry->d_type == DT_UNKNOWN || entry->d_type == DT_REG || entry->d_type == DT_LNK) {
                struct stat info;
                if (fstatat(dirfd, entry->d_name, &info, AT_SYMLINK_NOFOLLOW) == 0 && S_ISREG(info.st_mode)) {
                    bytes += info.st_size;
                }
            }
        }
    }
}
#else
#include <dirent.h>
static long entries;
static long long bytes;
static void walk(const char *dir) {
    DIR *handle = opendir(dir);
    if (!handle) return;
    struct dirent *entry;
    while ((entry = readdir(handle))) {
        if (!strcmp(entry->d_name, ".") || !strcmp(entry->d_name, "..")) continue;
        entries++;
        char path[4096];
        snprintf(path, sizeof(path), "%s/%s", dir, entry->d_name);
        struct stat info;
        if (lstat(path, &info)) continue;
        if (S_ISDIR(info.st_mode)) walk(path);
        else if (S_ISREG(info.st_mode)) bytes += info.st_size;
    }
    closedir(handle);
}
#endif

int main(int argc, char **argv) {
    if (argc < 2) {
        fprintf(stderr, "usage: %s <root>\n", argv[0]);
        return 2;
    }
    struct timespec start, end;
    clock_gettime(CLOCK_MONOTONIC, &start);
#if defined(__linux__)
    int fd = open(argv[1], O_RDONLY | O_DIRECTORY | O_CLOEXEC);
    if (fd < 0) { perror(argv[1]); return 2; }
    walk(fd, 0);
    close(fd);
#else
    walk(argv[1]);
#endif
    clock_gettime(CLOCK_MONOTONIC, &end);
    long long ms = (end.tv_sec - start.tv_sec) * 1000LL + (end.tv_nsec - start.tv_nsec) / 1000000;
    fprintf(stderr, "native-walk {\"wallMs\": %lld, \"entries\": %ld, \"bytes\": %lld}\n", ms, entries, bytes);
    return 0;
}
