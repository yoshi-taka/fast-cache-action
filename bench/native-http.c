/*
 * Native HTTP range downloader prototype.
 *
 * The signed URL comes from FAST_CACHE_URL (never argv, so it does not show
 * up in the process list). One initial ranged GET learns the object size and
 * ETag, then libcurl's multi interface keeps a bounded window of ranges in
 * flight and the ranges are written to stdout strictly in order.
 *
 * v0 keeps one buffer per in-flight range; the segment-pool version, where a
 * range can be consumed before it completes, builds on the same callbacks.
 *
 * Usage: native-http [parallel] [block MiB]
 * Metrics go to stderr as a "native-http {...}" JSON line.
 */
#include <curl/curl.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <strings.h>
#include <sys/resource.h>
#include <time.h>
#include <unistd.h>

#define MAX_WINDOW 64

struct block {
    unsigned char *data;
    size_t capacity;
    size_t expected;
    size_t received;
    int done;
    CURLcode result;
    CURL *easy;
};

static struct block blocks[MAX_WINDOW];
static size_t block_bytes = 4 * 1024 * 1024;
static long long total_size = -1;
static long long total_blocks;
static char etag[256];
static int window = 4;
static struct curl_slist *if_match_headers;

static long long now_ms(void) {
    struct timespec ts;
    clock_gettime(CLOCK_MONOTONIC, &ts);
    return ts.tv_sec * 1000LL + ts.tv_nsec / 1000000;
}

static size_t header_cb(char *buffer, size_t size, size_t nitems, void *userdata) {
    (void)userdata;
    size_t len = size * nitems;
    if (strncasecmp(buffer, "content-range:", 14) == 0) {
        long long start = 0, end = 0, total = 0;
        if (sscanf(buffer + 14, " bytes %lld-%lld/%lld", &start, &end, &total) == 3) {
            total_size = total;
            block_bytes = (size_t)(end - start + 1);
            total_blocks = (total + (long long)block_bytes - 1) / (long long)block_bytes;
        }
    } else if (strncasecmp(buffer, "etag:", 5) == 0) {
        size_t n = len - 5;
        while (n > 0 && (buffer[5 + n - 1] == '\r' || buffer[5 + n - 1] == '\n')) n--;
        if (n < sizeof(etag)) {
            memcpy(etag, buffer + 5, n);
            etag[n] = 0;
        }
    }
    return len;
}

static size_t write_cb(char *ptr, size_t size, size_t nmemb, void *userdata) {
    struct block *block = userdata;
    size_t len = size * nmemb;
    if (block->received + len > block->expected) return 0;
    memcpy(block->data + block->received, ptr, len);
    block->received += len;
    return len;
}

static const char *url(void) {
    const char *value = getenv("FAST_CACHE_URL");
    if (!value) {
        fprintf(stderr, "FAST_CACHE_URL is required\n");
        exit(2);
    }
    return value;
}

static void configure(CURL *easy, struct block *block, long long index) {
    long long start = index * (long long)block_bytes;
    long long end = start + (long long)block_bytes - 1;
    if (total_size > 0 && end >= total_size) end = total_size - 1;
    char range[64];
    snprintf(range, sizeof(range), "%lld-%lld", start, end);
    block->expected = (size_t)(end - start + 1);
    block->received = 0;
    block->done = 0;
    if (block->capacity < block->expected) {
        free(block->data);
        block->data = malloc(block->expected);
        block->capacity = block->expected;
        if (!block->data) {
            fprintf(stderr, "debug: malloc %zu failed\n", block->expected);
            exit(2);
        }
    }
    curl_easy_reset(easy);
    curl_easy_setopt(easy, CURLOPT_URL, url());
    curl_easy_setopt(easy, CURLOPT_RANGE, range);
    curl_easy_setopt(easy, CURLOPT_WRITEFUNCTION, write_cb);
    curl_easy_setopt(easy, CURLOPT_WRITEDATA, block);
    curl_easy_setopt(easy, CURLOPT_HEADERFUNCTION, header_cb);
    curl_easy_setopt(easy, CURLOPT_FOLLOWLOCATION, 1L);
    curl_easy_setopt(easy, CURLOPT_NOSIGNAL, 1L);
    if (if_match_headers) curl_easy_setopt(easy, CURLOPT_HTTPHEADER, if_match_headers);
}

/* Initial range, synchronous: size and validator. */
static int initial(void) {
    CURL *easy = curl_easy_init();
    if (!easy) return -1;
    blocks[0].easy = easy;
    configure(easy, &blocks[0], 0);
    fprintf(stderr, "debug: configured expected=%zu\n", blocks[0].expected);
    CURLcode code = curl_easy_perform(easy);
    fprintf(stderr, "debug: perform code=%d received=%zu\n", (int)code, blocks[0].received);
    if (code != CURLE_OK || total_size < 0 || blocks[0].received != blocks[0].expected) {
        fprintf(stderr, "native-http: initial range failed: %s\n", curl_easy_strerror(code));
        return -1;
    }
    char header[300];
    snprintf(header, sizeof(header), "If-Match: %s", etag);
    if_match_headers = curl_slist_append(if_match_headers, header);
    fwrite(blocks[0].data, 1, blocks[0].received, stdout);
    return 0;
}

int main(int argc, char **argv) {
    window = argc > 1 ? atoi(argv[1]) : 4;
    block_bytes = argc > 2 ? (size_t)atoi(argv[2]) * 1024 * 1024 : 4 * 1024 * 1024;
    if (window < 1) window = 1;
    if (window > MAX_WINDOW) window = MAX_WINDOW;
    long long started = now_ms();
    fprintf(stderr, "debug: window=%d block=%zu url=%s\n", window, block_bytes, getenv("FAST_CACHE_URL") ? "set" : "missing");
    CURLcode global = curl_global_init(CURL_GLOBAL_DEFAULT);
    if (global != CURLE_OK) {
        fprintf(stderr, "native-http: curl_global_init failed: %d\n", (int)global);
        return 2;
    }
    if (initial()) return 3;

    CURLM *multi = curl_multi_init();
    if (total_blocks > 1) {
        int started_ranges = 1;
        for (int i = 0; i < window && started_ranges < total_blocks; i++, started_ranges++) {
            struct block *slot = &blocks[started_ranges % window];
            if (!slot->easy) slot->easy = curl_easy_init();
            configure(slot->easy, slot, started_ranges);
            curl_multi_add_handle(multi, slot->easy);
        }
        long long written = (long long)blocks[0].received;
        int failures = 0;
        for (long long next_write = 1; next_write < total_blocks;) {
            int running = 0;
            curl_multi_perform(multi, &running);
            CURLMsg *message;
            int left;
            while ((message = curl_multi_info_read(multi, &left))) {
                if (message->msg != CURLMSG_DONE) continue;
                for (int i = 0; i < window; i++) {
                    if (blocks[i].easy == message->easy_handle) {
                        blocks[i].done = 1;
                        blocks[i].result = message->data.result;
                    }
                }
                curl_multi_remove_handle(multi, message->easy_handle);
            }
            struct block *slot = &blocks[next_write % window];
            if (slot->done) {
                if (slot->result != CURLE_OK || slot->received != slot->expected) {
                    failures++;
                    break;
                }
                fwrite(slot->data, 1, slot->received, stdout);
                written += (long long)slot->received;
                next_write++;
                if (started_ranges < total_blocks) {
                    configure(slot->easy, slot, started_ranges);
                    started_ranges++;
                    curl_multi_add_handle(multi, slot->easy);
                }
            } else {
                curl_multi_poll(multi, NULL, 0, 100, NULL);
            }
        }
        fflush(stdout);
        curl_multi_cleanup(multi);
        long long elapsed = now_ms() - started;
        struct rusage usage;
        getrusage(RUSAGE_SELF, &usage);
        fprintf(stderr,
                "native-http {\"wallMs\": %lld, \"bytes\": %lld, \"window\": %d, \"blockMiB\": %zu, \"peakRssMiB\": %ld, \"failures\": %d}\n",
                elapsed, written, window, block_bytes / (1024 * 1024),
#ifdef __APPLE__
                usage.ru_maxrss / (1024 * 1024),
#else
                usage.ru_maxrss / 1024,
#endif
                failures);
        curl_global_cleanup();
        return failures ? 4 : 0;
    }
    long long elapsed = now_ms() - started;
    fprintf(stderr, "native-http {\"wallMs\": %lld, \"bytes\": %lld, \"window\": %d, \"blockMiB\": %zu}\n",
            elapsed, (long long)blocks[0].received, window, block_bytes / (1024 * 1024));
    curl_global_cleanup();
    return 0;
}
