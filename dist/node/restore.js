var qe=globalThis.fetch;if(process.platform!=="win32"&&process.env.FAST_CACHE_PRECONNECT!=="0"&&qe&&typeof qe.preconnect==="function")for(let e of["ACTIONS_RESULTS_URL","ACTIONS_CACHE_URL"]){let t=process.env[e];if(!t)continue;try{let n=qe.preconnect(t);if(n&&typeof n.catch==="function")n.catch(()=>{return})}catch{}}import{appendFileSync as _t}from"node:fs";import{randomUUID as zn}from"node:crypto";var xt=!1;function Hn(e){return`INPUT_${e.replace(/ /g,"_").toUpperCase()}`}function ae(e){return e.replace(/%/g,"%25").replace(/\r/g,"%0D").replace(/\n/g,"%0A")}function At(e){return ae(e).replace(/:/g,"%3A").replace(/,/g,"%2C")}function Lt(e,t,n){if(!e)return!1;if(n.includes(`
`)||n.includes("\r")){let r=`ghadelimiter_${zn()}`;_t(e,`${t}<<${r}
${n}
${r}
`,"utf8")}else _t(e,`${t}=${n}
`,"utf8");return!0}function xe(e,t){let n=process.env[Hn(e)]??"";if(t?.trimWhitespace!==!1)n=n.trim();if(t?.required&&!n)throw Error(`Input required and not supplied: ${e}`);return n}function fe(e,t){if(!Lt(process.env.GITHUB_OUTPUT,e,t))process.stdout.write(`::set-output name=${At(e)}::${ae(t)}
`)}function Tt(e,t){if(!Lt(process.env.GITHUB_STATE,e,t))process.stdout.write(`::save-state name=${At(e)}::${ae(t)}
`)}function Mt(e){return process.env[`STATE_${e}`]??""}function Ae(e){if(e)process.stdout.write(`::add-mask::${ae(e)}
`)}function Rt(){return process.env.RUNNER_DEBUG==="1"}function F(e){process.stdout.write(`${e}
`)}function L(e){if(Rt())process.stdout.write(`${e}
`)}function Z(e){process.stdout.write(`::warning::${ae(e)}
`)}function Le(e){process.stdout.write(`::error::${ae(e)}
`)}function Nt(e){xt=!0,Le(e instanceof Error?e.message:e)}function Ot(){return xt}import{appendFileSync as $n}from"node:fs";var te=!!process.env.FAST_CACHE_METRICS_FILE||process.env.FAST_CACHE_METRICS==="1"||process.env.RUNNER_DEBUG==="1",Je=[],ee={},Te={},Me=new Map,Pt=performance.now(),Ft=process.cpuUsage(),Q=Re(),he;function Re(){try{return process.memoryUsage.rss()}catch{return 0}}function ne(){return te}function Bt(){if(!te)return;Pt=performance.now(),Ft=process.cpuUsage(),Q=Re(),Me.clear(),Je.length=0;for(let e of Object.keys(ee))delete ee[e];he??=setInterval(()=>{let e=Re();if(e>Q)Q=e},50),he.unref?.()}function re(e){if(!te)return;Me.set(e,performance.now())}function ie(e,t){if(!te)return;let n=Me.get(e);if(n===void 0)return;Me.delete(e);let r=performance.now();if(Je.push({name:e,startMs:n,endMs:r,bytes:t?.bytes,meta:t?.meta}),t?.bytes!==void 0)ee[e]=(ee[e]??0)+t.bytes;if(t?.meta)Object.assign(Te,t.meta)}function D(e,t){if(te)ee[e]=(ee[e]??0)+t}function p(e,t){if(te)Te[e]=t}function Dt(){if(!te)return;let e=Re();if(e>Q)Q=e;let t=process.cpuUsage(Ft),n=performance.now()-Pt;try{let a=process.memoryUsage();Te.memoryEnd={heapUsed:a.heapUsed,heapTotal:a.heapTotal,external:a.external,arrayBuffers:a.arrayBuffers,rss:a.rss}}catch{}let r={};for(let a of Je){let o=(a.endMs??performance.now())-a.startMs;r[a.name]=(r[a.name]??0)+o}let i={wallMs:n,cpuUserMs:t.user/1e3,cpuSystemMs:t.system/1e3,peakRssBytes:Q,spans:r,bytes:{...ee},meta:{...Te}};if(he)clearInterval(he),he=void 0;let s=process.env.FAST_CACHE_METRICS_FILE;if(s)$n(s,`${JSON.stringify(i)}
`,"utf8");L(`[metrics] wall=${n.toFixed(1)}ms cpu=${(i.cpuUserMs+i.cpuSystemMs).toFixed(1)}ms rss=${Math.round(Q/1048576)}MiB`);for(let[a,o]of Object.entries(r).sort((c,l)=>l[1]-c[1]))L(`[metrics] ${a}=${o.toFixed(1)}ms`);return i}function Vn(){let e=process.env.GITHUB_SERVER_URL;if(!e)return!1;let t=new URL(e).hostname.toLowerCase();return t!=="github.com"&&![".ghe.com",".localhost"].some((n)=>t.endsWith(n))}function me(){if(Vn())return"v1";return process.env.ACTIONS_CACHE_SERVICE_V2?"v2":"v1"}function Ne(){if(me()==="v2")return process.env.ACTIONS_RESULTS_URL||"";return process.env.ACTIONS_CACHE_URL||process.env.ACTIONS_RESULTS_URL||""}function Oe(e=process.env,t=process.platform){return t==="linux"&&e.GITHUB_ACTIONS==="true"&&e.RUNNER_ENVIRONMENT==="github-hosted"}function It(e=process.env,t=process.platform){return t==="darwin"&&e.GITHUB_ACTIONS==="true"&&e.RUNNER_ENVIRONMENT==="github-hosted"}function Ut(e=process.env,t=process.platform){return t==="win32"&&e.GITHUB_ACTIONS==="true"&&e.RUNNER_ENVIRONMENT==="github-hosted"}function Wt(){if(me()==="v2")return!!process.env.ACTIONS_RESULTS_URL;return!!process.env.ACTIONS_CACHE_URL}var Kn=["none","read","write","write-only"];function Pe(){return(process.env.ACTIONS_CACHE_MODE||"").trim().toLowerCase()}function zt(e=Pe()){if(!Kn.includes(e))return!0;return e==="read"||e==="write"}function pe(){let e=process.env.ACTIONS_RUNTIME_TOKEN;if(!e)throw Error("Unable to get the ACTIONS_RUNTIME_TOKEN env variable");return e}import*as Ye from"node:path";var Ht="1.0";var $t="github.actions.results.api.v1.CacheService",ge="@actions/cache-6.2.0",Vt=2,Kt=5e3,Yt="cache read denied:";class W extends Error{name="ValidationError"}class Xe extends Error{name="CacheReadDeniedError"}class R extends Error{name="HttpError";statusCode;constructor(e,t){super(e),this.statusCode=t}}class g extends Error{name="ArchiveError"}import{constants as ji,createGunzip as Yn,createGzip as Zi,createZstdCompress as Qi,createZstdDecompress as Gn,zstdCompressSync as es}from"node:zlib";function Gt(e){if(e.length>=4){if(e[0]===40&&e[1]===181&&e[2]===47&&e[3]===253)return"zstd";if(e[0]>=80&&e[0]<=95&&e[1]===42&&e[2]===77&&e[3]===24)return"zstd";if(e[0]===31&&e[1]===139)return"gzip"}return"tar"}function Fe(e,t=!1){switch(e){case"zstd":return Gn({chunkSize:524288,readableHighWaterMark:524288,writableHighWaterMark:4194304});case"gzip":return Yn();case"tar":return}}function ye(e){return new Promise((t,n)=>{let r=!1,i=()=>{e.off("drain",a),e.off("error",o)},s=(c)=>{if(r)return;if(r=!0,i(),c)n(c);else t()},a=()=>s(),o=(c)=>s(c);if(e.once("drain",a),e.once("error",o),!e.writableNeedDrain){s();return}queueMicrotask(()=>{if(!e.writableNeedDrain)s()})})}import{spawnSync as dr}from"node:child_process";import{chmodSync as lr,closeSync as an,constants as Y,fchmodSync as on,futimesSync as cn,lstatSync as rt,mkdirSync as ur,openSync as De,realpathSync as dn,unlinkSync as fr,utimesSync as hr,writeSync as ln,writevSync as mr}from"node:fs";import{link as pr,lstat as oe,lutimes as gr,mkdir as yr,open as it,realpath as st,symlink as wr,unlink as be}from"node:fs/promises";import{availableParallelism as br,cpus as kr}from"node:os";import*as b from"node:path";var v=512,is=20*v,ss=Buffer.alloc(v);function we(e,t,n){if(e[t]===0)return"";let r=t,i=t+n;while(r<i&&e[r]!==0)r++;return e.toString("utf8",t,r)}function B(e,t,n){if(e[t]&128){let a=(e[t]&64)!==0?-1:0;for(let o=t;o<t+n;o++){let c=o===t?e[o]&127:e[o];a=a*256+c}return a}let r=t+n;while(t<r&&(e[t]===0||e[t]===32))t++;while(r>t&&(e[r-1]===0||e[r-1]===32))r--;let i=0;for(let s=t;s<r;s++){let a=e[s]-48;if(a<0||a>7){let o=parseInt(e.toString("ascii",t,r),8);return Number.isNaN(o)?0:o}i=i*8+a}return i}function qt(e,t=0,n=!0){if(e.length<v)throw new g("Tar header is shorter than 512 bytes");if(n){let c=B(e,148,8),l=0,d=0;for(let u=0;u<v;u++){let y=u>=148&&u<156?32:e[u];l+=y,d+=y>127?y-256:y}if(c!==l&&c!==d)throw new g(`Tar header checksum mismatch at offset ${t}: expected ${c}, got ${l}`)}let r=we(e,0,100),i=we(e,345,155),s=i?`${i}/${r}`:r,a=String.fromCharCode(e[156]||48),o;switch(a){case"0":case"\x00":case"7":o="file";break;case"1":o="hardlink";break;case"2":o="symlink";break;case"3":o="char";break;case"4":o="block";break;case"5":o="dir";break;case"6":o="fifo";break;case"S":o="file";break;case"x":o="pax";break;case"g":o="globalPax";break;case"L":o="longname";break;case"K":o="longlink";break;default:throw new g(`Unsupported tar type flag '${a}' for entry ${s}`)}return{entry:{name:s,mode:B(e,100,8)&4095,uid:B(e,108,8),gid:B(e,116,8),size:B(e,124,12),mtime:B(e,136,12),type:o,linkname:we(e,157,100),uname:we(e,265,32),gname:we(e,297,32),devmajor:B(e,329,8),devminor:B(e,337,8),sparse:a==="S"},headerOffset:t}}function Ze(e){if(e.length<v)return!1;for(let t=0;t<v;t++)if(e[t]!==0)return!1;return!0}function Qe(e){let t=new Map,n=0;while(n<e.length){let r=n;while(r<e.length&&e[r]!==32)r++;if(r>=e.length)break;let i=parseInt(e.toString("ascii",n,r),10);if(!Number.isFinite(i)||i<=0||n+i>e.length)throw new g("Malformed PAX extended header");let s=e.toString("utf8",r+1,n+i-1),a=s.indexOf("=");if(a>0)t.set(s.slice(0,a),s.slice(a+1));n+=i}return t}function Jt(e,t){let n=t.get("path");if(n!==void 0)e.name=n;let r=t.get("linkpath");if(r!==void 0)e.linkname=r;let i=t.get("size");if(i!==void 0){let d=Number(i);if(!Number.isFinite(d)||d<0)throw new g(`Invalid PAX size '${i}'`);e.size=d}let s=t.get("mtime");if(s!==void 0){let d=Number(s);if(Number.isFinite(d))e.mtime=d}let a=t.get("uid");if(a!==void 0)e.uid=Number(a)||0;let o=t.get("gid");if(o!==void 0)e.gid=Number(o)||0;let c=t.get("uname");if(c!==void 0)e.uname=c;let l=t.get("gname");if(l!==void 0)e.gname=l;if(t.has("GNU.sparse.size")||t.has("GNU.sparse.map")||t.has("GNU.sparse.major"))e.sparse=!0;return e}var Xt=Buffer.alloc(v*2);import{mkdtempSync as Xn,rmSync as jn,writeFileSync as Zn}from"node:fs";import{createRequire as Qn}from"node:module";import{tmpdir as er}from"node:os";import{join as Zt}from"node:path";import{Worker as tr}from"node:worker_threads";var et=`// Linux x86-64 ABI. Compiled in memory by Bun's bundled TCC; no system
// development headers required. Only exclusive creation is handled here.
extern int open(const char *, int, ...);
extern long write(int, const void *, unsigned long);
extern int futimens(int, const long *);
extern int fchmod(int, unsigned);
extern int close(int);
extern int *__errno_location(void);

enum { WRONLY = 1, CREAT = 64, EXCL = 128, CLOEXEC = 524288, NOFOLLOW = 0x20000, INTERRUPTED = 4 };

// Batch layout, little-endian, mirrored by writePool.ts:
//   u32 count, u32 dataOffset, u32 resultOffset, u32 reserved
//   record[count]: u32 pathOffset, u32 size, u16 mode, u16 flags, u32 mtime
//   NUL-terminated paths, payload bytes, i32 results, f64 extended mtimes
// A record with EXTENDED set stores a byte offset to an f64 mtime instead of
// a native stamp, so this loop never treats it as a NATIVE_JOB.
// Paths are validated on the main thread; this loop only performs the
// per-file open/write/metadata sequence.
enum {
    HEADER_BYTES = 16,
    RECORD_BYTES = 16,
    NATIVE_JOB = 1,
    EXTENDED = 2,
    FALLBACK = 1,
    INVALID_LAYOUT = -1000000
};

static unsigned load16(const char *p) {
    const unsigned char *b = (const unsigned char *)p;
    return (unsigned)b[0] | ((unsigned)b[1] << 8);
}

static unsigned load32(const char *p) {
    const unsigned char *b = (const unsigned char *)p;
    return (unsigned)b[0] | ((unsigned)b[1] << 8) |
        ((unsigned)b[2] << 16) | ((unsigned)b[3] << 24);
}

// Return 1 to use the normal existing-path/error handling. Once created,
// never retry via the path: report errors on this descriptor to the caller.
static int writeNew(const char *name, const char *data, int len, int mode, double stamp) {
    int fd = open(name, WRONLY | CREAT | EXCL | CLOEXEC | NOFOLLOW, mode);
    if (fd < 0) return 1;
    int error = 0;
    while (len) {
        long n = write(fd, data, len);
        if (n < 0 && *__errno_location() == INTERRUPTED) continue;
        if (n <= 0) {
            error = n ? *__errno_location() : 5; // EIO on no progress
            break;
        }
        data += n;
        len -= n;
    }
    long ts[4] = { (long)stamp, 0, (long)stamp, 0 };
    if (!error && (mode & 07000) && fchmod(fd, mode)) error = *__errno_location();
    if (!error && futimens(fd, ts)) error = *__errno_location();
    if (close(fd) && !error) error = *__errno_location();
    return -error;
}

// One FFI call and one packed buffer per batch. Records marked FALLBACK, and
// files whose exclusive create lost a race, are finished by the JS path.
// The whole layout is validated before any file is touched, so a negative
// return is fatal and must not be replayed through the JS writer.
int writeBatch(const char *packed, int length) {
    if (length < HEADER_BYTES) return INVALID_LAYOUT;
    unsigned limit = (unsigned)length;
    unsigned count = load32(packed);
    unsigned dataOffset = load32(packed + 4);
    unsigned resultOffset = load32(packed + 8);
    if (count > (limit - HEADER_BYTES) / RECORD_BYTES) return INVALID_LAYOUT;
    unsigned pathsOffset = HEADER_BYTES + count * RECORD_BYTES;
    if (dataOffset < pathsOffset || dataOffset > limit) return INVALID_LAYOUT;
    if (resultOffset < dataOffset || resultOffset > limit) return INVALID_LAYOUT;
    if ((resultOffset & 3) || count > (limit - resultOffset) / 4) return INVALID_LAYOUT;

    // Validate every path, payload range and record flag before writing.
    unsigned payload = resultOffset - dataOffset;
    unsigned extendedStart = (resultOffset + count * 4 + 7) & ~7u;
    unsigned offset = 0;
    for (unsigned i = 0; i < count; i++) {
        const char *record = packed + HEADER_BYTES + i * RECORD_BYTES;
        unsigned pathOffset = load32(record);
        unsigned size = load32(record + 4);
        unsigned flags = load16(record + 10);
        if (pathOffset < pathsOffset || pathOffset >= dataOffset) return INVALID_LAYOUT;
        unsigned end = pathOffset;
        while (end < dataOffset && packed[end]) end++;
        if (end >= dataOffset) return INVALID_LAYOUT;
        if (offset > payload || size > payload - offset) return INVALID_LAYOUT;
        offset += size;
        // Native and extended records are mutually exclusive. Extended
        // stamps point at aligned f64 side data after the results.
        if (flags != 0 && flags != NATIVE_JOB && flags != EXTENDED) {
            return INVALID_LAYOUT;
        }
        if (flags & EXTENDED) {
            unsigned stamp = load32(record + 12);
            if ((stamp & 7) || stamp < extendedStart || stamp > limit - 8) {
                return INVALID_LAYOUT;
            }
        }
    }

    const char *data = packed + dataOffset;
    int *results = (int *)(packed + resultOffset);
    offset = 0;
    int failures = 0;
    for (unsigned i = 0; i < count; i++) {
        const char *record = packed + HEADER_BYTES + i * RECORD_BYTES;
        unsigned size = load32(record + 4);
        int result = FALLBACK;
        if (load16(record + 10) & NATIVE_JOB) {
            result = writeNew(packed + load32(record), data + offset, (int)size,
                              (int)load16(record + 8), (double)load32(record + 12));
            if (result < 0) failures++;
        }
        results[i] = result;
        offset += size;
    }
    return failures;
}
`;var jt=`// macOS implementation of the batched small-file writer. The batch layout is
// shared with write-linux.c and writePool.ts; only the syscall surface differs.
#include <errno.h>
#include <fcntl.h>
#include <string.h>
#include <sys/stat.h>
#include <unistd.h>

enum {
    HEADER_BYTES = 16,
    RECORD_BYTES = 16,
    NATIVE_JOB = 1,
    EXTENDED = 2,
    FALLBACK = 1,
    INVALID_LAYOUT = -1000000
};

static unsigned load16(const char *p) {
    const unsigned char *b = (const unsigned char *)p;
    return (unsigned)b[0] | ((unsigned)b[1] << 8);
}

static unsigned load32(const char *p) {
    const unsigned char *b = (const unsigned char *)p;
    return (unsigned)b[0] | ((unsigned)b[1] << 8) |
        ((unsigned)b[2] << 16) | ((unsigned)b[3] << 24);
}

// Return 1 to use the normal existing-path/error handling. Once created,
// never retry via the path: report errors on this descriptor to the caller.
static int writeNew(const char *name, const char *data, int len, int mode, double stamp) {
    int fd = open(name, O_WRONLY | O_CREAT | O_EXCL | O_CLOEXEC | O_NOFOLLOW, mode);
    if (fd < 0) return 1;
    int error = 0;
    while (len) {
        ssize_t n = write(fd, data, (size_t)len);
        if (n < 0 && errno == EINTR) continue;
        if (n <= 0) {
            error = n ? errno : 5; // EIO on no progress
            break;
        }
        data += n;
        len -= (int)n;
    }
    struct timespec ts[2];
    ts[0].tv_sec = (time_t)stamp;
    ts[0].tv_nsec = 0;
    ts[1] = ts[0];
    if (!error && (mode & 07000) && fchmod(fd, (mode_t)mode)) error = errno;
    if (!error && futimens(fd, ts)) error = errno;
    if (close(fd) && !error) error = errno;
    return -error;
}

// One FFI call and one packed buffer per batch. Records marked FALLBACK, and
// files whose exclusive create lost a race, are finished by the JS path.
// The whole layout is validated before any file is touched, so a negative
// return is fatal and must not be replayed through the JS writer.
int writeBatch(const char *packed, int length) {
    if (length < HEADER_BYTES) return INVALID_LAYOUT;
    unsigned limit = (unsigned)length;
    unsigned count = load32(packed);
    unsigned dataOffset = load32(packed + 4);
    unsigned resultOffset = load32(packed + 8);
    if (count > (limit - HEADER_BYTES) / RECORD_BYTES) return INVALID_LAYOUT;
    unsigned pathsOffset = HEADER_BYTES + count * RECORD_BYTES;
    if (dataOffset < pathsOffset || dataOffset > limit) return INVALID_LAYOUT;
    if (resultOffset < dataOffset || resultOffset > limit) return INVALID_LAYOUT;
    if ((resultOffset & 3) || count > (limit - resultOffset) / 4) return INVALID_LAYOUT;

    // Validate every path, payload range and record flag before writing.
    unsigned payload = resultOffset - dataOffset;
    unsigned extendedStart = (resultOffset + count * 4 + 7) & ~7u;
    unsigned offset = 0;
    for (unsigned i = 0; i < count; i++) {
        const char *record = packed + HEADER_BYTES + i * RECORD_BYTES;
        unsigned pathOffset = load32(record);
        unsigned size = load32(record + 4);
        unsigned flags = load16(record + 10);
        if (pathOffset < pathsOffset || pathOffset >= dataOffset) return INVALID_LAYOUT;
        unsigned end = pathOffset;
        while (end < dataOffset && packed[end]) end++;
        if (end >= dataOffset) return INVALID_LAYOUT;
        if (offset > payload || size > payload - offset) return INVALID_LAYOUT;
        offset += size;
        // Native and extended records are mutually exclusive. Extended
        // stamps point at aligned f64 side data after the results.
        if (flags != 0 && flags != NATIVE_JOB && flags != EXTENDED) {
            return INVALID_LAYOUT;
        }
        if (flags & EXTENDED) {
            unsigned stamp = load32(record + 12);
            if ((stamp & 7) || stamp < extendedStart || stamp > limit - 8) {
                return INVALID_LAYOUT;
            }
        }
    }

    const char *data = packed + dataOffset;
    int *results = (int *)(packed + resultOffset);
    offset = 0;
    int failures = 0;
    for (unsigned i = 0; i < count; i++) {
        const char *record = packed + HEADER_BYTES + i * RECORD_BYTES;
        unsigned size = load32(record + 4);
        int result = FALLBACK;
        if (load16(record + 10) & NATIVE_JOB) {
            result = writeNew(packed + load32(record), data + offset, (int)size,
                              (int)load16(record + 8), (double)load32(record + 12));
            if (result < 0) failures++;
        }
        results[i] = result;
        offset += size;
    }
    return failures;
}
`;var nr=Qn(import.meta.url),rr=`
const { parentPort, workerData } = require("node:worker_threads");
const fs = require("node:fs");
const diagOn = process.env.FAST_CACHE_WRITE_DIAG === "1";
let batchDiag = null;
const now = () => performance.now();

function loadNative() {
    if (!workerData) return;
    let dir;
    try {
        const { cc } = require("bun:ffi");
        dir = fs.mkdtempSync(require("node:path").join(require("node:os").tmpdir(), "fast-cache-"));
        const source = dir + "/write.c";
        fs.writeFileSync(source, workerData, {flag: "wx"});
        return cc({ source, symbols: {
            writeBatch: {args: ["ptr", "i32"], returns: "i32"}
        }});
    } catch {
        // Bun versions without cc and restricted temporary directories.
        return undefined;
    } finally {
        if (dir) fs.rmSync(dir, {recursive: true, force: true});
    }
}
const native = loadNative();

function create(target, mode) {
    return fs.openSync(target, "wx", mode);
}

function writeJs(job, data) {
    const target = job.path;
    // A negative numeric timestamp means "now" to fs.utimes.
    const stamp = job.mtime < 0 ? new Date(job.mtime * 1000) : job.mtime;
    let fd;
    const tCreate = diagOn ? now() : 0;
    try {
        fd = create(target, job.mode);
    } catch (error) {
        if (error.code !== "EEXIST" && error.code !== "ELOOP") {
            throw error;
        }
        const existing = fs.lstatSync(target);
        if (existing.isDirectory() && !existing.isSymbolicLink()) {
            throw error;
        }
        // Do not follow an existing symlink or keep an unrelated hardlink.
        fs.unlinkSync(target);
        fd = create(target, job.mode);
        if (diagOn) { batchDiag.overwrites++; batchDiag.unlinks++; }
    }
    if (diagOn) batchDiag.createMs += now() - tCreate;
    try {
        const tWrite = diagOn ? now() : 0;
        fs.writeFileSync(fd, data);
        if (diagOn) batchDiag.writeMs += now() - tWrite;
        const tMeta = diagOn ? now() : 0;
        if ((job.mode & 0o7000) !== 0) {
            fs.fchmodSync(fd, job.mode);
            if (diagOn) batchDiag.chmods++;
        }
        fs.futimesSync(fd, stamp, stamp);
        if (diagOn) { batchDiag.futimens++; batchDiag.metaMs += now() - tMeta; }
    } finally {
        const tClose = diagOn ? now() : 0;
        fs.closeSync(fd);
        if (diagOn) batchDiag.closeMs += now() - tClose;
    }
    if (diagOn) batchDiag.jsFiles++;
}

parentPort.on("message", packed => {
    const batchStart = diagOn ? now() : 0;
    if (diagOn) {
        batchDiag = { files: 0, jsFiles: 0, nativeFiles: 0, overwrites: 0, unlinks: 0, chmods: 0, futimens: 0, createMs: 0, writeMs: 0, metaMs: 0, closeMs: 0, batchMs: 0 };
    }
    const errors = {};
    const buffer = Buffer.from(packed);
    const view = new DataView(packed);
    const count = view.getUint32(0, true);
    const dataOffset = view.getUint32(4, true);
    const resultOffset = view.getUint32(8, true);
    let nativeFailed = !native;
    let fatal = 0;
    if (native) {
        try {
            const status = native.symbols.writeBatch(buffer, packed.byteLength);
            // The native side validates the whole layout before touching a
            // file, so a negative status must not be replayed in JS.
            if (status < 0) fatal = status;
        } catch {
            nativeFailed = true;
        }
    }
    if (fatal < 0) {
        for (let i = 0; i < count; i++) {
            errors[i] = "Invalid write batch layout (" + fatal + ")";
        }
        parentPort.postMessage(errors);
        return;
    }
    const results = new Int32Array(packed, resultOffset, count);
    function pathAt(offset) {
        const end = buffer.indexOf(0, offset);
        return buffer.toString("utf8", offset, end < 0 || end > dataOffset ? dataOffset : end);
    }
    let offset = 0;
    for (let i = 0; i < count; i++) {
        const record = 16 + i * 16;
        const size = view.getUint32(record + 4, true);
        const flags = view.getUint16(record + 10, true);
        const start = dataOffset + offset;
        offset += size;
        if (diagOn) batchDiag.files++;
        const result = results[i];
        if (!nativeFailed && (flags & 1)) {
            if (result === 0) {
                if (diagOn) batchDiag.nativeFiles++;
                continue;
            }
            if (result < 0) {
                errors[i] = "Cannot write " + pathAt(view.getUint32(record, true)) +
                    " (errno " + -result + ")";
                continue;
            }
        }
        const stamp = view.getUint32(record + 12, true);
        try {
            writeJs(
                {
                    path: pathAt(view.getUint32(record, true)),
                    mode: view.getUint16(record + 8, true),
                    mtime: (flags & 2) ? view.getFloat64(stamp, true) : stamp
                },
                buffer.subarray(start, start + size)
            );
        } catch (error) {
            errors[i] = String(error && error.message ? error.message : error);
        }
    }
    if (diagOn) {
        batchDiag.batchMs = now() - batchStart;
        errors.__diag = batchDiag;
    }
    parentPort.postMessage(errors);
});
`,Qt=16,en=16,ir=1,sr=2,tt=2147483647;function Be(e,t){if(!Number.isSafeInteger(e)||e<0||e>tt-(t-1))throw Error("write batch too large");return e+t-1&~(t-1)}function tn(e){return Number.isInteger(e)&&e>=0&&e<=4294967295}function nn(){if(process.platform!=="linux"||process.arch!=="x64"||typeof Bun>"u")return;let e;try{let{cc:t}=nr("bun:ffi");e=Xn(Zt(er(),"fast-cache-"));let n=Zt(e,"write.c");return Zn(n,et,{flag:"wx"}),t({source:n,symbols:{writeBatch:{args:["ptr","i32"],returns:"i32"}}})}catch{return}finally{if(e)jn(e,{recursive:!0,force:!0})}}function rn(e,t){let n=sn(t),r=Buffer.from(n),i=new DataView(n),s;try{s=e.symbols.writeBatch(r,n.byteLength)}catch{s=void 0}return{buffer:r,dataOffset:i.getUint32(4,!0),results:new Int32Array(n,i.getUint32(8,!0),t.length),status:s}}function sn(e){let t=e.length,n=0,r=0,i=0;for(let m of e){if(m.path.includes("\x00"))throw Error("write path contains NUL");if(!Number.isSafeInteger(m.size)||m.size<0||m.size>tt)throw Error("invalid write job size");if(!Number.isInteger(m.mode)||m.mode<0||m.mode>65535)throw Error("invalid write job mode");let w=0;for(let f of m.chunks)if(w+=f.length,!Number.isSafeInteger(w)||w>m.size)throw Error("write job chunk size mismatch");if(w!==m.size)throw Error("write job chunk size mismatch");if(n+=Buffer.byteLength(m.path)+1,r+=m.size,r>tt)throw Error("write batch too large");if(!tn(m.mtime))i++}let s=Qt+t*en,a=Be(s+n,8),o=Be(a+r,4),c=Be(o+t*4,8),l=new ArrayBuffer(Be(c+i*8,8)),d=new DataView(l),u=new Uint8Array(l),y=Buffer.from(l);d.setUint32(0,t,!0),d.setUint32(4,a,!0),d.setUint32(8,o,!0);let h=s,E=a,S=c;for(let m=0;m<t;m++){let w=e[m],f=Qt+m*en,C=Buffer.byteLength(w.path),A=tn(w.mtime);if(y.write(w.path,h,C,"utf8"),u[h+C]=0,d.setUint32(f,h,!0),d.setUint32(f+4,w.size,!0),d.setUint16(f+8,w.mode,!0),A)d.setUint16(f+10,w.size>0?ir:0,!0),d.setUint32(f+12,w.mtime,!0);else d.setUint16(f+10,sr,!0),d.setUint32(f+12,S,!0),d.setFloat64(S,w.mtime,!0),S+=8;h+=C+1;for(let j of w.chunks)u.set(j,E),E+=j.length;w.chunks.length=0}return l}var ar=1048576,or=67108864,cr=256;class nt{workers=[];queue=[];batchSize;maxPending;maxPendingBytes;capacityWaiters=[];pending=0;pendingBytes=0;closed=!1;diag;constructor(e,t={}){let n=t.wide===!0,r=Math.max(1,e);if(this.diag=process.env.FAST_CACHE_WRITE_DIAG==="1"?{workers:r,batchSize:0,enqueuedJobs:0,queueDepthMax:0,pendingMax:0,capacityWaits:0,capacityWaitMs:0,dispatchBatches:0,workerBatchCount:0,workerBatchMs:0,workerBatchMaxMs:0,workerFiles:0,workerJsFiles:0,workerNativeFiles:0,workerOverwrites:0,workerUnlinks:0,workerChmods:0,workerFutimens:0,workerCreateMs:0,workerWriteMs:0,workerMetaMs:0,workerCloseMs:0,postMessageMs:0,closeWaitMs:0}:void 0,this.batchSize=Math.max(1,t.batchSize??(n?cr:process.platform==="linux"?64:32)),this.maxPending=Math.max(1,t.maxPending??(n?1024:256)),this.maxPendingBytes=n?or:Number.POSITIVE_INFINITY,this.diag)this.diag.batchSize=this.batchSize;for(let i=0;i<r;i++)try{let s=process.env.FAST_CACHE_NATIVE_WRITE,a=new tr(rr,{eval:!0,workerData:typeof Bun>"u"?void 0:process.platform==="linux"&&process.arch==="x64"?s==="0"?void 0:et:process.platform==="darwin"&&s==="1"?jt:void 0}),o={worker:a,busy:!1,dead:!1,jobs:[]};a.on("message",(l)=>{if(this.diag){if(o.dispatchStartedAt!==void 0){let y=performance.now()-o.dispatchStartedAt;this.diag.workerBatchCount++,this.diag.workerBatchMs+=y,this.diag.workerBatchMaxMs=Math.max(this.diag.workerBatchMaxMs,y),o.dispatchStartedAt=void 0}let u=l.__diag;if(u)this.diag.workerFiles+=u.files??0,this.diag.workerJsFiles+=u.jsFiles??0,this.diag.workerNativeFiles+=u.nativeFiles??0,this.diag.workerOverwrites+=u.overwrites??0,this.diag.workerUnlinks+=u.unlinks??0,this.diag.workerChmods+=u.chmods??0,this.diag.workerFutimens+=u.futimens??0,this.diag.workerCreateMs+=u.createMs??0,this.diag.workerWriteMs+=u.writeMs??0,this.diag.workerMetaMs+=u.metaMs??0,this.diag.workerCloseMs+=u.closeMs??0}let d=o.jobs;o.jobs=[],o.busy=!1;for(let u=0;u<d.length;u++){let y=l[u];d[u].onDone(y===void 0?void 0:Error(y)),this.pending--,this.pendingBytes-=d[u].job.size}this.wakeCapacity(),this.dispatch()});let c=(l)=>{o.dead=!0;for(let d of o.jobs)d.onDone(l),this.pending--,this.pendingBytes-=d.job.size;if(o.jobs=[],o.busy=!1,!this.available)this.failQueued(l);this.wakeCapacity(),this.dispatch()};a.on("error",c),a.on("exit",()=>c(Error("write worker exited"))),this.workers.push(o)}catch{break}}get available(){return!this.closed&&this.workers.some((e)=>!e.dead)}enqueue(e,t){if(!this.available){t(Error("write pool unavailable"));return}if(!this.hasCapacity(e.size))return this.waitForCapacity(e,t);if(this.pending++,this.pendingBytes+=e.size,this.queue.push({job:e,onDone:t}),this.diag)this.diag.enqueuedJobs++,this.diag.queueDepthMax=Math.max(this.diag.queueDepthMax,this.queue.length),this.diag.pendingMax=Math.max(this.diag.pendingMax,this.pending);this.dispatch()}hasCapacity(e){if(this.pending>=this.maxPending)return!1;return this.pending===0||this.pendingBytes+e<=this.maxPendingBytes}async waitForCapacity(e,t){while(this.available&&!this.hasCapacity(e.size))if(this.diag){let n=performance.now();this.diag.capacityWaits++,await new Promise((r)=>this.capacityWaiters.push({size:e.size,resolve:r})),this.diag.capacityWaitMs+=performance.now()-n}else await new Promise((n)=>this.capacityWaiters.push({size:e.size,resolve:n}));return this.enqueue(e,t)}wakeCapacity(){while(this.capacityWaiters.length>0&&this.hasCapacity(this.capacityWaiters[0].size))this.capacityWaiters.shift().resolve()}dispatch(){if(this.closed)return;for(let e of this.workers){if(e.busy||e.dead)continue;if(this.queue.length===0)return;let t=Math.min(this.batchSize,this.queue.length),n=0;for(let i=0;i<t;i++){let s=this.queue[i].job.size;if(i&&n+s>ar){t=i;break}n+=s}if(process.platform==="linux"&&t<this.queue.length){let i=this.queue[t].job.path,s=i.slice(0,i.lastIndexOf("/")+1),a=t;while(a>t/2&&this.queue[a-1].job.path.startsWith(s))a--;if(a>t/2)t=a}let r=this.queue.splice(0,t);if(e.busy=!0,e.jobs=r,this.diag)this.diag.dispatchBatches++,e.dispatchStartedAt=performance.now();try{let i=sn(r.map((s)=>s.job));if(this.diag){let s=performance.now();e.worker.postMessage(i,[i]),this.diag.postMessageMs+=performance.now()-s}else e.worker.postMessage(i,[i])}catch(i){if(this.diag)e.dispatchStartedAt=void 0;e.busy=!1,e.jobs=[];for(let s of r)s.onDone(i),this.pending--,this.pendingBytes-=s.job.size;this.wakeCapacity()}}}failQueued(e){for(let t of this.queue.splice(0))t.onDone(e),this.pending--,this.pendingBytes-=t.job.size}diagnostics(){return this.diag?{...this.diag}:void 0}async close(){let e=this.diag?performance.now():0;if(this.closed=!0,this.failQueued(Error("write pool closed")),this.wakeCapacity(),await Promise.allSettled(this.workers.map((t)=>t.worker.terminate())),this.diag)this.diag.closeWaitMs=performance.now()-e;this.workers.length=0}}var at=new Map,un=!1;function ot(e){if(!un)un=!0,process.on("exit",()=>{for(let[r,i]of at)process.stderr.write(`leaked FileHandle fd=${r}
${i}
`)});let t=e.fd;at.set(t,Error(`opened fd ${t}`).stack??"");let n=e.close.bind(e);return e.close=async()=>(at.delete(t),n()),e}var vr=16777216,Ie=Promise.resolve(),fn=64,Er=128,hn=4e4,Sr=1048576,Ue=4194304,Cr=4194304,_r=/(?:^|\/)\.{1,2}(?:\/|$)|^\/|\/\/|\/$|\0/,ct=Y.O_NOFOLLOW??0,xr=8,Ar="/usr/bin/chattr";function Lr(e,t){if(process.platform!=="linux")return{status:null,error:Error("chattr is only available on Linux")};let n=dr(e,t,{stdio:"ignore",windowsHide:!0});return{status:n.status,error:n.error}}function ke(){return process.platform==="win32"}function Tr(e){let t=e.replace(/\//g,"\\");if(/^(\\\\[?.]\\)/.test(t)||t.includes("\\\\.\\"))return"Unsafe Windows device path";let n=t.split("\\");for(let r=0;r<n.length;r++){let i=n[r];if(!i||i==="."||i==="..")continue;if(i.endsWith(".")||i.endsWith(" "))return"Unsafe Windows path component";let s=r===0&&/^[a-zA-Z]:$/.test(i);if(!s&&i.includes(":"))return"Unsafe Windows path component";if(s)continue;let a=i.split(".")[0].toLowerCase();if(/^(con|prn|aux|nul|com[1-9]|lpt[1-9])$/.test(a))return"Reserved Windows device name"}return}function Mr(e){let t=b.resolve(e);if(ke())t=t.toLowerCase();return t}function P(e,t){let n=e,r=t;if(ke())n=n.toLowerCase(),r=r.toLowerCase();if(n===r)return!0;let i=r.endsWith(b.sep)?r:`${r}${b.sep}`;return n.startsWith(i)}class dt{destination;allowedRoots;concurrency;maxBuffered;umask;signal;onEntry;onWarning;deferDirectoryMetadata;blockedSymlinks;fastTar;onDeferredHardlink;state="header";remainder=Buffer.alloc(0);parsedBytes=0;currentFile;remainingData=0;remainingPadding=0;fileWritten=0;meta;pendingPax;globalPax=new Map;pendingLongName;pendingLongLink;activeFiles=0;pendingFiles=0;completedFiles=0;gcEvery=Math.max(0,parseInt(process.env.FAST_CACHE_GC_EVERY??"10000",10));bufferedBytes=0;slotWaiters=[];bufferWaiters=[];drainWaiters=[];firstError;dirSafe=new Set;lastDir="";lastDirSync="";dirPromises=new Map;symlinkParents=new Set;canonicalRootsPromise;canonicalRootsSyncCache;syncLimit;writeWorkers;writeWorkersAuto;wide=!1;archiveBytes;smallFiles=0;writePool;pendingHardlinks=[];hardlinkConcurrency;hardlinkSourceMs=0;hardlinkSafetyMs=0;hardlinkTargetPrepMs=0;hardlinkLinkMs=0;finishWriterWaitMs=0;finishHardlinkMs=0;finishDirMetaMs=0;openHandles=0;dirMeta=new Map;inlineJobs=[];inlineNative;inlineNativeChecked=!1;inlineFiles=0;inlineBytes=0;inlineHostCache;noatimeRoots;noatimeSpawn;onDirectoryCreated;noatimeCalls=0;noatimeWarned=!1;stats={entries:0,files:0,directories:0,symlinks:0,hardlinks:0,skipped:0,fileBytes:0,maxBufferedBytes:0,maxActiveFiles:0,inlineNativeFiles:0,noatimeRoots:0};constructor(e){this.destination=b.resolve(e.destination);let t=[this.destination,...e.allowedRoots??[]].map(Mr);this.allowedRoots=[...new Set(t)],this.concurrency=Math.max(1,e.concurrency??64),this.maxBuffered=Math.max(1048576,e.maxBufferedBytes??134217728),this.umask=e.umask??process.umask(),this.signal=e.signal,this.onEntry=e.onEntry,this.onWarning=e.onWarning,this.deferDirectoryMetadata=e.deferDirectoryMetadata===!0,this.blockedSymlinks=(e.blockedSymlinks??[]).map((c)=>b.isAbsolute(c)?b.normalize(c):b.resolve(this.destination,c)),this.fastTar=e.fastTar===!0,this.onDeferredHardlink=e.onDeferredHardlink;let n=parseInt(process.env.FAST_CACHE_HARDLINK_CONCURRENCY??"",10);this.hardlinkConcurrency=Number.isFinite(n)&&n>0?Math.min(64,Math.floor(n)):Math.min(32,this.concurrency);let r=e.noatimeRoots;this.noatimeRoots=r&&r.length>0?new Set(r.map((c)=>b.resolve(c))):void 0,this.noatimeSpawn=e.noatimeSpawn??Lr,this.onDirectoryCreated=e.onDirectoryCreated;let i=process.platform==="win32"?4:process.platform==="darwin"?4:process.platform==="linux"?2:0,s=process.env.FAST_CACHE_WRITE_WORKERS;this.writeWorkersAuto=s===void 0||s==="auto";let a=Math.max(0,parseInt(s&&s!=="auto"?s:String(i),10));this.writeWorkers=a;let o=process.env.FAST_CACHE_SYNC_EXTRACT_LIMIT;this.syncLimit=o!==void 0?Math.max(0,parseInt(o,10)):a>0?262144:0}checkAllowedResolved(e,t){if(e.includes("\x00"))throw new g(`Tar entry contains a NUL byte: ${JSON.stringify(t)}`);if(ke()){if(/^[a-zA-Z]:/.test(t)||t.startsWith("//")||t.startsWith("\\\\")){if(!this.allowedRoots.some((n)=>P(e,n)))throw new g(`Tar entry escapes allowed roots: ${t}`)}}if(!this.allowedRoots.some((n)=>P(e,n)))throw new g(`Tar entry escapes allowed roots: ${t}`)}resolveEntryTarget(e){if(!e)throw new g("Tar entry has an empty name");if(ke()){let n=Tr(e);if(n)throw new g(`${n}: ${e}`)}let t;if(b.sep==="/"&&this.destination!=="/"&&!_r.test(e))t=`${this.destination}/${e}`;else{let n=ke()?e.replace(/\//g,"\\"):e;t=b.isAbsolute(n)?b.normalize(n):b.resolve(this.destination,n),this.checkAllowedResolved(t,e)}for(let n of this.blockedSymlinks)if(t!==n&&P(t,n))throw new g(`Tar entry is below an archive symlink: ${e}`);return t}isBoundaryOrAncestor(e){if(P(this.destination,e))return!0;for(let t of this.allowedRoots)if(P(t,e))return!0;return!1}get openFileHandles(){return this.openHandles}writePoolDiagnostics(){return this.writePool?.diagnostics()}setFastTar(e){this.fastTar=e,this.refreshWide()}setArchiveBytes(e){this.archiveBytes=e,this.refreshWide()}adaptiveLargeFramed(){return this.writeWorkersAuto&&this.fastTar&&this.archiveBytes!==void 0&&this.archiveBytes>=Cr&&process.platform==="linux"&&process.arch==="x64"&&typeof Bun<"u"&&br()>=4}refreshWide(){this.wide=this.adaptiveLargeFramed()}workerCount(){if(!this.adaptiveLargeFramed())return this.writeWorkers;return Math.max(this.writeWorkers,4)}canonicalRoots(){return this.canonicalRootsPromise??=(async()=>{let e=[];for(let t of this.allowedRoots)try{e.push(await st(t))}catch{e.push(t)}return e})(),this.canonicalRootsPromise}canonicalRootsSync(){if(!this.canonicalRootsSyncCache){let e=[];for(let t of this.allowedRoots)try{e.push(dn(t))}catch{e.push(t)}this.canonicalRootsSyncCache=e}return this.canonicalRootsSyncCache}ensureParentSync(e){if(!this.wide||b.sep!=="/"){this.ensureDirSync(b.dirname(e));return}let t=e.lastIndexOf("/");if(t<=0){this.ensureDirSync(b.dirname(e));return}let n=e.slice(0,t);if(this.hasSymlinkAncestor(n))throw new g(`Refusing to write through archive-created symlink: ${n}`);if(n===this.lastDirSync)return;if(this.dirSafe.has(n)){this.lastDirSync=n;return}this.ensureDirSync(n)}hasSymlinkAncestor(e){if(this.symlinkParents.size===0)return!1;for(let t of this.symlinkParents)if(P(e,t))return!0;return!1}invalidateDirectoryState(e){let t=b.resolve(e),n=(r)=>{let i=b.resolve(r);return i===t||P(i,t)};for(let r of[...this.dirSafe])if(n(r))this.dirSafe.delete(r);if(this.lastDirSync&&n(this.lastDirSync))this.lastDirSync="";if(this.lastDir&&n(this.lastDir))this.lastDir="";for(let r of[...this.dirPromises.keys()])if(n(r))this.dirPromises.delete(r);for(let r of[...this.dirMeta.keys()])if(n(r))this.dirMeta.delete(r)}async drainPendingFiles(){this.flushInline();while(this.pendingFiles>0)await new Promise((e)=>this.drainWaiters.push(e))}maybeApplyNoatime(e){if(!this.noatimeRoots?.has(e))return;if(this.noatimeCalls>=xr)return;this.noatimeCalls++;let t;try{t=this.noatimeSpawn(Ar,["+A",e])}catch(n){t={status:null,error:n}}if(t.error||t.status!==0){if(!this.noatimeWarned){this.noatimeWarned=!0;let n=t.error?.message??`chattr exited with ${t.status}`;this.onWarning?.(`Could not set no-atime on ${e}: ${n}`)}return}this.stats.noatimeRoots++}notifyDirectoryCreated(e){if(!this.onDirectoryCreated)return;try{this.onDirectoryCreated(e)}catch{}}ensureDirSync(e){if(e===this.lastDirSync&&!this.hasSymlinkAncestor(b.resolve(e)))return;let t=b.resolve(e);if(t===b.parse(t).root){this.dirSafe.add(t),this.lastDirSync=e;return}if(this.hasSymlinkAncestor(t))throw new g(`Refusing to write through archive-created symlink: ${t}`);if(this.dirSafe.has(t)){this.lastDirSync=e;return}let n=b.dirname(t);if(n!==t)this.ensureDirSync(n);try{ur(t),this.dirSafe.add(t),this.lastDirSync=e,this.maybeApplyNoatime(t),this.notifyDirectoryCreated(t);return}catch(i){if(i.code!=="EEXIST")throw i}let r=rt(t);if(r.isSymbolicLink()){if(!this.isBoundaryOrAncestor(t)){let i=dn(t);if(!this.canonicalRootsSync().some((s)=>P(i,s)))throw new g(`Directory symlink points outside allowed roots: ${t}`)}}else if(!r.isDirectory())throw new g(`Expected a directory at ${t}`);this.dirSafe.add(t),this.lastDirSync=e}async ensureDir(e){if(e===this.lastDir&&!this.hasSymlinkAncestor(b.resolve(e)))return;let t=b.resolve(e);if(t===b.parse(t).root){this.dirSafe.add(t),this.lastDir=e;return}if(this.hasSymlinkAncestor(t))throw new g(`Refusing to write through archive-created symlink: ${t}`);if(this.dirSafe.has(t)){this.lastDir=e;return}let n=this.dirPromises.get(t);if(n)return n;let r=b.dirname(t),i=(async()=>{if(r!==t)await this.ensureDir(r);try{await yr(t),this.dirSafe.add(t),this.lastDir=e,this.maybeApplyNoatime(t),this.notifyDirectoryCreated(t);return}catch(a){if(a.code!=="EEXIST")throw a}let s=await oe(t);if(s.isSymbolicLink()){if(!this.isBoundaryOrAncestor(t)){let a=await st(t);if(!(await this.canonicalRoots()).some((c)=>P(a,c)))throw new g(`Directory symlink points outside allowed roots: ${t}`)}}else if(!s.isDirectory())throw new g(`Expected a directory at ${t}`);this.dirSafe.add(t),this.lastDir=e})();this.dirPromises.set(t,i);try{await i}finally{this.dirPromises.delete(t)}}async acquireSlot(){while(this.activeFiles>=this.concurrency)await new Promise((e)=>this.slotWaiters.push(e));if(this.activeFiles++,this.activeFiles>this.stats.maxActiveFiles)this.stats.maxActiveFiles=this.activeFiles}releaseSlot(){this.activeFiles--,this.slotWaiters.shift()?.()}async throttle(){while(this.bufferedBytes>this.maxBuffered)await new Promise((e)=>this.bufferWaiters.push(e))}notifyWrite(e){if(this.bufferedBytes-=e,this.bufferedBytes>this.stats.maxBufferedBytes)this.stats.maxBufferedBytes=this.bufferedBytes;if(this.bufferedBytes<=this.maxBuffered){let t=this.bufferWaiters.splice(0);for(let n of t)n()}}fail(e){if(!this.firstError)this.firstError=e}pendingFileDone(){if(this.pendingFiles--,this.completedFiles++,this.gcEvery>0&&this.completedFiles%this.gcEvery===0&&typeof globalThis.Bun?.gc==="function")globalThis.Bun.gc(!0);if(this.pendingFiles===0){let e=this.drainWaiters.splice(0);for(let t of e)t()}}startFile(e,t){let n=(e.mode||420)&~this.umask,r={target:t,mode:n,mtime:e.mtime,size:e.size,chunks:[],buffered:0,written:0,needsChmod:!1,done:!1,sync:!1,ready:Ie,flushing:Ie};this.currentFile=r,this.fileWritten=0,this.remainingData=e.size,this.remainingPadding=(v-e.size%v)%v,this.pendingFiles++;let i=this.syncLimit>0&&e.size<=this.syncLimit;if(r.sync=i,i)return;let s=(async()=>{await this.ensureDir(b.dirname(t)),await this.acquireSlot();let a=Y.O_WRONLY|Y.O_CREAT|Y.O_EXCL|ct;try{try{r.handle=ot(await it(t,a,n)),this.openHandles++}catch(o){let c=o.code;if(c==="EEXIST"||c==="ELOOP"){let l=await oe(t).catch(()=>{return});if(l?.isDirectory()&&!l.isSymbolicLink())throw new g(`Cannot replace directory with file: ${t}`);if(l)await be(t),this.invalidateDirectoryState(t),r.handle=ot(await it(t,a,n)),this.openHandles++;else r.handle=ot(await it(t,a,n)),this.openHandles++}else throw o}if((n&3584)!==0)r.needsChmod=!0}catch(o){throw this.fail(o),this.releaseSlot(),this.pendingFileDone(),o}})();r.ready=s,s.catch(()=>{})}async flushJob(e){if(e.chunks.length===0)return;if(await e.ready,!e.handle)throw new g(`Failed to open ${e.target}`);let t=e.chunks;e.chunks=[];let n=e.buffered;e.buffered=0;try{if(t.length===1){let r=t[0];await e.handle.write(r,0,r.byteLength,null)}else{let r=e.handle;if(typeof r.writev==="function")await r.writev(t);else for(let i of t)await e.handle.write(i,0,i.byteLength,null)}}finally{this.notifyWrite(n)}}writeData(e){let t=this.currentFile;if(!t)throw new g("Tar data appeared without a file header");if(t.sync){t.chunks.push(e),t.buffered+=e.byteLength,t.written+=e.byteLength;return}return this.writeDataAsync(t,e)}async writeDataAsync(e,t){if(e.chunks.push(t),e.buffered+=t.byteLength,e.written+=t.byteLength,this.bufferedBytes+=t.byteLength,this.bufferedBytes>this.stats.maxBufferedBytes)this.stats.maxBufferedBytes=this.bufferedBytes;if(e.buffered>=4194304)e.flushing=e.flushing.then(()=>this.flushJob(e)),await e.flushing;if(this.bufferedBytes>this.maxBuffered)await this.throttle()}endFileData(){let e=this.currentFile;if(!e)return;if(this.currentFile=void 0,e.sync){if(e.written!==e.size){this.fail(new g(`Truncated data for ${e.target}: expected ${e.size}, got ${e.written}`)),this.pendingFileDone();return}if(this.writePool?.available){e.done=!0;try{return this.ensureParentSync(e.target),this.writePool.enqueue({path:e.target,chunks:e.chunks,size:e.size,mode:e.mode,mtime:e.mtime},this.workerDone)?.catch(this.workerDone)}catch(n){this.fail(n),this.pendingFileDone()}return}try{this.finishSyncFile(e)}catch(n){this.fail(n)}finally{this.pendingFileDone()}return}let t=(async()=>{await e.ready;try{if(await e.flushing,await this.flushJob(e),e.written!==e.size)throw new g(`Truncated data for ${e.target}: expected ${e.size}, got ${e.written}`);if(e.handle){if(e.needsChmod)await e.handle.chmod(e.mode);let n=e.mtime<0?new Date(e.mtime*1e3):e.mtime;await e.handle.utimes(n,n)}}finally{if(e.handle){let n=e.handle;e.handle=void 0,await n.close().catch(()=>{return}),this.openHandles--}}})().catch((n)=>{this.fail(n)}).finally(()=>{this.releaseSlot(),this.pendingFileDone()})}workerDone=(e)=>{if(e)this.fail(e);this.pendingFileDone()};finishSyncFile(e){if(e.done)return;if(e.done=!0,e.written!==e.size)throw new g(`Truncated data for ${e.target}: expected ${e.size}, got ${e.written}`);this.ensureParentSync(e.target);let t=Y.O_WRONLY|Y.O_CREAT|Y.O_EXCL|ct,n,r=!1;try{try{n=De(e.target,t,e.mode)}catch(i){let s=i.code;if(s!=="EEXIST"&&s!=="ELOOP")throw i;let a=(()=>{try{return rt(e.target)}catch{return}})();if(a?.isDirectory()&&!a.isSymbolicLink())throw new g(`Cannot replace directory with file: ${e.target}`);if(a)fr(e.target),this.invalidateDirectoryState(e.target),n=De(e.target,t,e.mode);else n=De(e.target,t,e.mode)}if((e.mode&3584)!==0)r=!0;try{if(e.chunks.length===1)ln(n,e.chunks[0]);else if(e.chunks.length>1)try{mr(n,e.chunks)}catch(s){let a=s.code;if(a!=="ENOSYS"&&a!=="EINVAL"&&a!=="ENOTSUP")throw s;for(let o of e.chunks)ln(n,o)}if(r)on(n,e.mode);let i=e.mtime<0?new Date(e.mtime*1e3):e.mtime;cn(n,i,i)}finally{an(n)}}catch(i){throw i}}inlineHost(){if(this.inlineHostCache===void 0)this.inlineHostCache=process.platform==="linux"&&process.arch==="x64"&&typeof Bun<"u"&&/intel/i.test(kr()[0]?.model??"");return this.inlineHostCache}inlineEligible(){if(!this.fastTar||this.inlineFiles>=hn)return!1;let e=this.archiveBytes;if(e===void 0||e<=0||e>Sr)return!1;if(!this.writeWorkersAuto||this.syncLimit<=0)return!1;return this.inlineHost()}inlineNativeReady(){if(!this.inlineNativeChecked)this.inlineNativeChecked=!0,this.inlineNative=nn();return this.inlineNative!==void 0}inlineEntry(e){return!this.onEntry&&e<=Ue&&this.inlineEligible()&&this.inlineNativeReady()}enqueueInline(e){if(this.inlineBytes>0&&this.inlineBytes+e.size>Ue)this.flushInline();if(this.inlineJobs.push(e),this.inlineBytes+=e.size,this.inlineFiles++,this.inlineBytes>=Ue||this.inlineJobs.length>=Er||this.inlineFiles>=hn)this.flushInline()}finishInlineJob(e,t){this.finishSyncFile({target:e.path,mode:e.mode,mtime:e.mtime,size:e.size,chunks:[t],buffered:t.byteLength,written:e.size,needsChmod:!1,done:!1,sync:!0,ready:Ie,flushing:Ie})}flushInline(){let e=this.inlineJobs;if(e.length===0)return;this.inlineJobs=[],this.inlineBytes=0;let t;try{t=rn(this.inlineNative,e)}catch(r){for(let i=0;i<e.length;i++)this.fail(r),this.pendingFileDone();return}if(t.status!==void 0&&t.status<0){let r=Error(`Invalid write batch layout (${t.status})`);for(let i=0;i<e.length;i++)this.fail(r),this.pendingFileDone();return}let n=t.dataOffset;for(let r=0;r<e.length;r++){let i=e[r],s=t.buffer.subarray(n,n+i.size);n+=i.size;let a=t.status===void 0?1:t.results[r];if(a===0){this.stats.inlineNativeFiles++,this.pendingFileDone();continue}if(a<0){this.fail(Error(`Cannot write ${i.path} (errno ${-a})`)),this.pendingFileDone();continue}try{this.finishInlineJob(i,s)}catch(o){this.fail(o)}this.pendingFileDone()}}async handleDirectory(e,t){if(this.syncLimit>0)this.ensureDirSync(t);else await this.ensureDir(t);if(this.stats.directories++,!this.deferDirectoryMetadata)this.dirMeta.set(t,{mode:e.mode,mtime:e.mtime})}async handleSymlink(e,t){if(await this.ensureDir(b.dirname(t)),await this.drainPendingFiles(),this.isBoundaryOrAncestor(t))throw new g(`Cannot replace a trusted path boundary with symlink: ${t}`);try{let n=await oe(t);if(n.isDirectory()&&!n.isSymbolicLink())throw new g(`Cannot replace directory with symlink: ${t}`);await be(t),this.invalidateDirectoryState(t)}catch(n){if(n.code!=="ENOENT")throw n}await wr(e.linkname,t);try{await gr(t,e.mtime,e.mtime)}catch(n){let r=n.code;if(r!=="ENOSYS"&&r!=="EPERM"&&r!=="ENOTSUP")throw n}this.invalidateDirectoryState(t),this.symlinkParents.add(t),this.stats.symlinks++}async handleHardlink(e,t){let n=this.resolveEntryTarget(e.linkname);await this.ensureDir(b.dirname(t)),this.pendingHardlinks.push({target:t,linkTarget:n}),this.stats.hardlinks++}async handleEntry(e){if(this.stats.entries++,this.onEntry?.(e),!this.fastTar&&e.sparse)throw new g(`Sparse tar entries are not supported: ${e.name}`);if(e.type==="pax"||e.type==="globalPax"||e.type==="longname"||e.type==="longlink")return;let t;try{t=this.resolveEntryTarget(e.name)}catch(n){throw n}switch(e.type){case"dir":await this.handleDirectory(e,t);return;case"symlink":await this.handleSymlink(e,t);return;case"hardlink":await this.handleHardlink(e,t);return;case"fifo":case"char":case"block":this.stats.skipped++,this.onWarning?.(`Skipping special file in cache archive: ${e.name}`);return;case"file":this.startFile(e,t),this.stats.files++;return}}beginMeta(e){if(e.size>vr)throw new g(`Tar metadata entry is too large (${e.size} bytes)`);if(this.meta={entry:e,remaining:e.size,padding:(v-e.size%v)%v,chunks:[],collected:0},this.state=e.size===0?"header":"meta",e.size===0)this.applyMeta()}applyMeta(){let e=this.meta;if(!e)return;this.meta=void 0;let t=Buffer.concat(e.chunks,e.collected);switch(e.entry.type){case"globalPax":{for(let[n,r]of Qe(t))this.globalPax.set(n,r);break}case"pax":{let n=new Map(this.globalPax);for(let[r,i]of Qe(t))n.set(r,i);this.pendingPax=n;break}case"longname":this.pendingLongName=t.toString("utf8").replace(/\0.*$/s,"");break;case"longlink":this.pendingLongLink=t.toString("utf8").replace(/\0.*$/s,"");break}}consumeMeta(e){let t=this.meta,n=Math.min(t.remaining,e.byteLength);if(n>0)t.chunks.push(Buffer.from(e.subarray(0,n))),t.collected+=n,t.remaining-=n;if(t.remaining===0)this.applyMeta(),this.remainingPadding=(v-t.collected%v)%v,this.state=this.remainingPadding>0?"padding":"header"}beginEntryFromHeader(e,t){let r=qt(e,this.parsedBytes-v,!this.fastTar).entry;if(this.fastTar){if(r.type==="globalPax"||r.type==="longname"||r.type==="longlink")throw new g(`Fast archive contains unsupported metadata entry: ${r.type}`)}if(r.type==="pax"||r.type==="globalPax"||r.type==="longname"||r.type==="longlink"){this.beginMeta(r);return}if(this.pendingLongName!==void 0)r.name=this.pendingLongName;if(this.pendingLongLink!==void 0)r.linkname=this.pendingLongLink;if(this.pendingPax)r=Jt(r,this.pendingPax);if(this.pendingLongName=void 0,this.pendingLongLink=void 0,this.pendingPax=void 0,!this.fastTar&&r.type==="file"&&r.sparse)throw new g(`Sparse tar entries are not supported: ${r.name}`);if(this.remainingData=r.size,this.fileWritten=0,this.remainingPadding=(v-r.size%v)%v,r.type==="file"){this.startFile(r,this.resolveEntryTarget(r.name));let i=t-r.size-this.remainingPadding;if(!this.inlineEntry(r.size)&&!this.writePool&&this.writeWorkers>0&&this.currentFile?.sync&&(this.fastTar||++this.smallFiles>fn||i>fn*1024))this.writePool=new nt(this.workerCount(),this.wide?{wide:!0}:void 0);if(this.stats.entries++,this.onEntry?.(r),this.stats.files++,this.state=r.size>0?"data":"padding",r.size===0)return this.endFileData()}else return this.state="padding",this.handleEntry(r)}async write(e){if(this.firstError)throw this.firstError;if(this.state==="done")return;this.signal?.throwIfAborted();try{let t=Buffer.isBuffer(e)?e:Buffer.from(e.buffer,e.byteOffset,e.byteLength),n=0;if(this.remainder.length>0){let r=v-this.remainder.length;if(t.length<r){this.remainder=Buffer.concat([this.remainder,t]);return}let i=Buffer.concat([this.remainder,t.subarray(0,r)]);if(this.remainder=Buffer.alloc(0),n=r,this.parsedBytes+=v,Ze(i)){this.state="done";return}if(this.inlineJobs.length>0)this.flushInline();let s=this.beginEntryFromHeader(i,t.length-n);if(s)await s}while(n<t.length){if(this.firstError)throw this.firstError;switch(this.state){case"header":{if(t.length-n<v){this.remainder=Buffer.from(t.subarray(n)),n=t.length;break}let i=!this.onEntry&&this.inlineEligible()&&this.inlineNativeReady();if(this.fastTar&&!this.onEntry&&!this.pendingPax&&(i||this.writePool?.available)&&t[n+156]===48&&!t[n+345]){let o=B(t,n+124,12),c=n+v+Math.ceil(o/v)*v,l=i&&o<=Ue;if(o>=0&&o<=this.syncLimit&&c<=t.length&&(l||this.writePool?.available)){let d=t.indexOf(0,n),u=t.toString("utf8",n,d<0?n+100:Math.min(n+100,d)),y=this.resolveEntryTarget(u);this.ensureParentSync(y);let h=B(t,n+100,8)&4095||420,E=B(t,n+136,12),S=t.subarray(n+v,n+v+o);if(this.stats.entries++,this.stats.files++,this.stats.fileBytes+=o,this.parsedBytes+=v,this.pendingFiles++,n=c,l){this.enqueueInline({path:y,chunks:[S],size:o,mode:h&~this.umask,mtime:E});break}let m=this.writePool.enqueue({path:y,chunks:[S],size:o,mode:h&~this.umask,mtime:E},this.workerDone);if(m)await m.catch(this.workerDone);break}}let s=t.subarray(n,n+v);if(n+=v,this.parsedBytes+=v,Ze(s)){this.state="done";break}if(this.inlineJobs.length>0)this.flushInline();let a=this.beginEntryFromHeader(s,t.length-n);if(a)await a;break}case"meta":{let r=this.meta.remaining;this.consumeMeta(t.subarray(n));let i=r-(this.meta?.remaining??0);if(n+=i,i===0&&this.state==="meta")n=t.length;break}case"data":{let r=t.length-n,i=Math.min(r,this.remainingData);if(i>0){if(this.currentFile){let s=this.writeData(t.subarray(n,n+i));if(s)await s;this.stats.fileBytes+=i}this.remainingData-=i,this.fileWritten+=i,n+=i}if(this.bufferedBytes>this.maxBuffered)await this.throttle();if(this.remainingData===0){if(this.state=this.remainingPadding>0?"padding":"header",this.state==="header"){let s=this.endFileData();if(s)await s}}break}case"padding":{let r=Math.min(t.length-n,this.remainingPadding);if(n+=r,this.remainingPadding-=r,this.remainingPadding===0){if(this.state="header",this.currentFile){let i=this.endFileData();if(i)await i}}break}case"done":n=t.length;break}}if(this.remainder.length>0);}catch(t){throw await this.closeCurrentAndWait().catch(()=>{return}),t}}async closeCurrentAndWait(){if(this.flushInline(),this.currentFile)await this.endFileData();while(this.pendingFiles>0)await new Promise((e)=>this.drainWaiters.push(e));await this.writePool?.close()}async finish(){let e=this.remainder.length>0&&this.state!=="done",t=this.state==="data"&&this.remainingData>0,n=this.state==="padding"&&this.remainingPadding>0,r=this.state==="meta"&&this.meta&&this.meta.remaining>0;if(e||t||n||r){if(await this.closeCurrentAndWait(),e)throw new g(`Truncated tar header (${this.remainder.length} trailing bytes)`);if(t)throw new g(`Truncated tar data (${this.remainingData} bytes missing)`);if(n)throw new g(`Truncated tar padding (${this.remainingPadding} bytes missing)`);throw new g(`Truncated tar metadata (${this.meta?.remaining??0} bytes missing)`)}let i=performance.now();await this.closeCurrentAndWait(),this.finishWriterWaitMs=performance.now()-i;let s=performance.now();await this.resolveHardlinks(),this.finishHardlinkMs=performance.now()-s;let a=performance.now();if(this.applyDirectoryMetadata(),this.finishDirMetaMs=performance.now()-a,ne())p("finishWriterWaitMs",this.finishWriterWaitMs),p("finishHardlinkMs",this.finishHardlinkMs),p("finishDirMetaMs",this.finishDirMetaMs),p("hardlinkSourceMs",this.hardlinkSourceMs),p("hardlinkSafetyMs",this.hardlinkSafetyMs),p("hardlinkTargetPrepMs",this.hardlinkTargetPrepMs),p("hardlinkLinkMs",this.hardlinkLinkMs),p("hardlinkCount",this.pendingHardlinks.length),p("hardlinkConcurrency",this.hardlinkConcurrency);if(this.firstError)throw this.firstError;return this.stats}async checkHardlinkSource(e){let t=performance.now();for(let a of[...this.blockedSymlinks,...this.symlinkParents])if(P(e,a))throw new g(`Hardlink target is below an archive symlink: ${e}`);let n;try{n=await st(e)}catch(a){if(a.code==="ENOENT")return this.hardlinkSafetyMs+=performance.now()-t,{status:"missing"};throw a}if(!(await this.canonicalRoots()).some((a)=>P(n,a)))throw new g(`Hardlink target escapes allowed roots: ${e}`);this.hardlinkSafetyMs+=performance.now()-t;let i=performance.now(),s;try{s=await oe(e,{bigint:!0})}catch(a){if(a.code==="ENOENT")return this.hardlinkSourceMs+=performance.now()-i,{status:"missing"};throw a}if(s.isSymbolicLink()||!s.isFile())throw new g(`Hardlink source is not a regular file: ${e}`);return this.hardlinkSourceMs+=performance.now()-i,{status:"ok",dev:s.dev,ino:s.ino}}hardlinkPathsConflict(e,t){return e===t||P(e,t)||P(t,e)}hardlinksConflict(e,t){return this.hardlinkPathsConflict(e.target,t.target)||this.hardlinkPathsConflict(e.target,t.linkTarget)||this.hardlinkPathsConflict(t.target,e.linkTarget)}async resolveOneHardlink(e){try{let t=await this.checkHardlinkSource(e.linkTarget);if(t.status==="missing")return{status:"missing"};let n=performance.now();await this.ensureDir(b.dirname(e.target));try{let s=await oe(e.target);if(s.isDirectory()&&!s.isSymbolicLink())throw new g(`Cannot replace directory with hardlink: ${e.target}`);await be(e.target),this.invalidateDirectoryState(e.target)}catch(s){if(s.code!=="ENOENT")throw s}this.hardlinkTargetPrepMs+=performance.now()-n;let r=performance.now();await pr(e.linkTarget,e.target);let i;try{i=await oe(e.target,{bigint:!0})}catch(s){throw await be(e.target).catch(()=>{return}),s}if(i.isSymbolicLink()||!i.isFile()||i.dev!==t.dev||i.ino!==t.ino)throw await be(e.target).catch(()=>{return}),new g(`Hardlink source changed while linking: ${e.linkTarget}`);return this.hardlinkLinkMs+=performance.now()-r,{status:"linked"}}catch(t){if(t.code==="ENOENT")return{status:"missing"};return{status:"error",error:t}}}async resolveHardlinks(){let e=this.pendingHardlinks,t=!0;while(e.length>0&&t){t=!1;let n=Array(e.length),r=[],i=0,s=-1,a,o=(l,d)=>{let u={index:l,item:d,promise:Promise.resolve()};u.promise=this.resolveOneHardlink(d).then((y)=>{if(n[l]=y,y.status==="error"){if(s<0||l<s)s=l,a=y.error}let h=r.indexOf(u);if(h>=0)r.splice(h,1)}),r.push(u)};try{while(i<e.length||r.length>0){while(i<e.length&&r.length<this.hardlinkConcurrency&&s<0){let l=e[i];if(r.some((d)=>this.hardlinksConflict(d.item,l)))break;o(i,l),i++}if(r.length===0)break;await Promise.race(r.map((l)=>l.promise))}}finally{if(r.length>0)await Promise.all(r.map((l)=>l.promise))}if(a)throw a;let c=[];for(let l=0;l<e.length;l++){let d=n[l];if(!d||d.status==="missing")c.push(e[l]);else if(d.status==="linked")t=!0}e=c}if(e.length>0){if(this.onDeferredHardlink){for(let n of e)this.onDeferredHardlink(n.target,n.linkTarget);return}throw new g(`Unresolved hardlink targets: ${e.map((n)=>n.target).join(", ")}`)}}applyDirectoryMetadata(){let e=[...this.dirMeta].sort((t,n)=>n[0].length-t[0].length);for(let[t,n]of e)try{let r=(n.mode||493)&~this.umask,i=new Date(n.mtime*1e3),s=rt(t);if(s.isSymbolicLink())continue;if(b.sep!=="/"||!s.isDirectory()){if(b.sep!=="/"){lr(t,r),hr(t,i,i);continue}throw new g(`Expected a directory at ${t}`)}let a=De(t,Y.O_RDONLY|(Y.O_DIRECTORY??0)|ct);try{on(a,r),cn(a,i,i)}finally{an(a)}}catch(r){if(r.code!=="ENOENT")throw r}}}import{constants as lt}from"node:fs";import*as ut from"node:os";import*as x from"node:path";var Rr=/[*?[]/;function We(){let e=process.env.GITHUB_WORKSPACE;return e?x.resolve(e):process.cwd()}function Nr(e){if(e==="~")return ut.homedir();if(e.startsWith("~/")||e.startsWith("~\\"))return x.join(ut.homedir(),e.slice(2));return e}function Or(e){let t=e.trim();if(!t)return t;t=Nr(t);let n=t.split(/[\\/]+/);for(let r=0;r<n.length;r++){if(n[r]==="..")throw new W(`Invalid pattern '${e}'. Relative pathing '.' and '..' is not allowed.`);if(n[r]==="."&&r!==0)throw new W(`Invalid pattern '${e}'. Relative pathing '.' and '..' is not allowed.`)}return t}function Pr(e){let t=e.trim(),n=!1;while(t.startsWith("!"))n=!n,t=t.slice(1).trim();return{negate:n,value:t}}function Fr(e,t){return x.isAbsolute(e)?x.normalize(e):x.resolve(t,e)}function Br(e){return Rr.test(e)}function Dr(e,t){let n=Fr(Or(e),t),r=x.parse(n),s=n.slice(r.root.length).split(x.sep).filter(Boolean),a=[];for(let o of s){if(Br(o))break;a.push(o)}return a.length>0?x.join(r.root,...a):r.root}function ft(e,t=We()){let n=new Set([x.resolve(t)]);for(let r of e){let{negate:i,value:s}=Pr(r);if(i||!s||s.startsWith("#"))continue;try{n.add(x.resolve(Dr(s,t)))}catch{}}return[...n]}var Ls=lt.S_IXUSR|lt.S_IXGRP|lt.S_IXOTH;import{closeSync as $s,constants as mn,createReadStream as Vs,lstatSync as Ks,mkdtempSync as Ys,openSync as Gs,opendirSync as qs,readFileSync as Js,readdirSync as Xs,readlinkSync as js,readSync as Zs,rmSync as Qs}from"node:fs";import{createRequire as Ir}from"node:module";var Fs=Ir(import.meta.url);var na=process.platform==="darwin"?{2:"ENOENT",12:"ENOMEM",13:"EACCES",20:"ENOTDIR",22:"EINVAL",24:"EMFILE",55:"ENOBUFS",62:"ELOOP",63:"ENAMETOOLONG"}:{2:"ENOENT",12:"ENOMEM",13:"EACCES",20:"ENOTDIR",22:"EINVAL",24:"EMFILE",36:"ENAMETOOLONG",40:"ELOOP",105:"ENOBUFS"};var ra=mn.O_RDONLY|(mn.O_NOFOLLOW??0);var ht=new Uint8Array([81,42,77,24,0,0,0,0]);function mt(e){return e.byteLength>=4&&e[0]===80&&e[1]===42&&e[2]===77&&e[3]===24}function pn(e){return mt(e)||e.byteLength>=4&&e[0]===81&&e[1]===42&&e[2]===77&&e[3]===24}class gn{buffer=Buffer.alloc(0);iterator;constructor(e,t){this.iterator=async function*(){if(e.byteLength>0)yield e;yield*t}()[Symbol.asyncIterator]()}async read(e){while(this.buffer.byteLength<e){let n=await this.iterator.next();if(n.done)throw Error(`Framed archive ended ${e-this.buffer.byteLength} bytes early`);this.buffer=Buffer.concat([this.buffer,Buffer.from(n.value)])}let t=this.buffer.subarray(0,e);return this.buffer=this.buffer.subarray(e),t}async*take(e){let t=e;while(t>0){if(this.buffer.byteLength===0){let r=await this.iterator.next();if(r.done)throw Error(`Framed archive ended ${t} bytes early`);this.buffer=Buffer.from(r.value)}let n=Math.min(t,this.buffer.byteLength);yield this.buffer.subarray(0,n),this.buffer=this.buffer.subarray(n),t-=n}}async drain(){this.buffer=Buffer.alloc(0);while(!(await this.iterator.next()).done);}}async function zr(e){let t=await e.read(8),n=t.readUInt32LE(0);if(n<407710288||n>407710303)throw Error(`Expected a skippable frame, got magic 0x${n.toString(16)}`);let r=t.readUInt32LE(4);if(r>16777216)throw Error(`Framed archive metadata is too large: ${r} bytes`);let i=await e.read(r);return JSON.parse(i.toString("utf8"))}async function Hr(e,t){let n=Fe("zstd");if(!n)throw Error("Frame is not zstd compressed");let r=(async()=>{for await(let i of n)D("decompressed",i.byteLength),await t.write(i)})();r.catch((i)=>n.destroy(i));try{for await(let i of e)if(!n.write(i))await ye(n);n.end(),await r}catch(i){throw n.destroy(i),await r.catch(()=>{return}),i}}async function yn(e,t,n){let r=new gn(e,t);while(!0){let i=await zr(r);if(i.t==="f"){if(typeof i.n!=="number"||i.n<0)throw Error("Framed archive has an invalid frame length");await Hr(r.take(i.n),n);continue}if(i.t==="FCA")continue;await r.drain();return}}import{createHash as $r}from"node:crypto";import{accessSync as Vr,constants as Kr,statSync as Yr}from"node:fs";import*as wn from"node:path";function Gr(e){let t=globalThis.Bun?.CryptoHasher;if(t)try{return new t("sha256").update(e).digest("hex")}catch{}return $r("sha256").update(e).digest("hex")}function ze(e,t,n=!1,r=process.platform){let i=e.slice();if(t)i.push(t);if(r==="win32"&&!n)i.push("windows-only");return i.push(Ht),Gr(i.join("|"))}function qr(e){let t=process.env.PATH??"",n=process.platform==="win32"?";":":",r=process.platform==="win32"?(process.env.PATHEXT??".EXE;.CMD;.BAT;.COM").split(";"):[""];for(let i of t.split(n)){if(!i)continue;for(let s of r){let a=wn.join(i,`${e}${s}`);try{if(!Yr(a).isFile())continue;if(process.platform!=="win32")Vr(a,Kr.X_OK);return a}catch{}}}return}function pt(){let e=(process.env.FAST_CACHE_COMPRESSION??"").trim().toLowerCase();if(e==="gzip")return"gzip";if(e==="zstd"||e==="zstd-without-long")return"zstd-without-long";let t=globalThis.Bun?.which;if(typeof t==="function")try{if(t("zstd"))return"zstd-without-long";return"gzip"}catch{}return qr("zstd")?"zstd-without-long":"gzip"}var Jr=[8,0,3,6,19,31,12,4,11,14,5,32,2,10,7,13,15,30,1,18,9,16,17],Sa=Jr.map((e)=>`productionresultssa${e}.blob.core.windows.net`);function bn(e){return new Promise((t)=>setTimeout(t,e))}function gt(e){return e===429||e===502||e===503||e===504||e>=500}var He={requests:0,retries:0,status429:0,status503:0};function Xr(e,t){if(He.requests++,e===429)He.status429++;if(e===503)He.status503++;if(t)He.retries++}function kn(e,t){return`${e.endsWith("/")?e:`${e}/`}${t}`}async function $e(e,t,n={}){let r=n.attempts??Vt,i=n.delayMs??Kt,s;for(let a=1;a<=r;a++){let o=new Headers(t.headers);if(o.set("User-Agent",ge),n.token)o.set("Authorization",`Bearer ${n.token}`);for(let[c,l]of Object.entries(n.headers??{}))o.set(c,l);try{let c=await fetch(e,{...t,headers:o,signal:n.signal});Xr(c.status,!c.ok&&a<r&&gt(c.status));let l=await c.text(),d;try{d=l?JSON.parse(l):{}}catch{d={}}if(c.ok)return{status:c.status,headers:c.headers,body:d,text:l};let u=d.message??d.msg??l??`Cache service responded with ${c.status}`;if(a<r&&gt(c.status)){L(`HTTP ${c.status} from ${e}; retrying in ${i} ms`),await bn(i),s=new R(u,c.status);continue}throw new R(u,c.status)}catch(c){if(c instanceof R&&!gt(c.statusCode??0))throw c;if(s=c,a<r){L(`Request to ${e} failed: ${c.message}; retrying`),await bn(i);continue}throw c}}throw s instanceof Error?s:Error(String(s))}function jr(e,t,n,r){return{async*[Symbol.asyncIterator](){let i=!1;try{while(!0){let s,a=new Promise((l,d)=>{s=setTimeout(()=>{n.abort(),d(Error(`Download made no progress for ${t} ms`))},t)}),o;try{o=await Promise.race([e.next(),a])}finally{if(s)clearTimeout(s)}if(o.done){i=!0;return}let c=o.value instanceof Uint8Array?o.value:new Uint8Array(o.value);if(c.byteLength===0)continue;r(c),yield c}}finally{if(!i){n.abort();try{await e.return?.()}catch{}}}}}}async function ve(e,t,n,r={}){let i=t.headers.get("content-length"),s=i?parseInt(i,10):void 0,a=t.body;if(!a)throw new R("Download response has no body",t.status);let o=a[Symbol.asyncIterator](),c=r.idleTimeoutMs??3e4,l=r.onChunk??(()=>{return}),d=0,u=new Uint8Array(0);while(u.byteLength<4){let h,E=new Promise((w,f)=>{h=setTimeout(()=>{n.abort(),f(Error(`Download made no progress for ${c} ms`))},c)}),S;try{S=await Promise.race([o.next(),E])}finally{if(h)clearTimeout(h)}if(S.done)break;let m=S.value instanceof Uint8Array?S.value:new Uint8Array(S.value);if(m.byteLength===0)continue;d+=m.byteLength,l(m),u=u.byteLength?Buffer.concat([u,m]):m}let y=jr(o,c,n,(h)=>{d+=h.byteLength,l(h)});return{status:t.status,contentLength:s,first:u,rest:y,bytesRead:()=>d,url:e}}async function Ve(e,t={}){let n=new AbortController,r=()=>n.abort();t.signal?.addEventListener("abort",r,{once:!0});let i=new Headers(t.headers);i.set("User-Agent",ge);let s;try{s=await fetch(e,{method:"GET",headers:i,redirect:"follow",signal:n.signal})}catch(a){throw t.signal?.removeEventListener("abort",r),a}if(!s.ok){let a=await s.text().catch(()=>"");throw t.signal?.removeEventListener("abort",r),new R(a||`Download failed with ${s.status}`,s.status)}return ve(e,s,n,{idleTimeoutMs:t.idleTimeoutMs,onChunk:(a)=>D("download",a.byteLength)})}function Zr(e){let t=Ne();if(!t)throw Error("Cache Service Url not found, unable to restore cache.");return kn(t,`_apis/artifactcache/${e}`)}var Qr="application/json;api-version=6.0-preview.1",Sn={version:"v1",async getCacheEntry(e,t,n,r,i){let s=[e,...t],a=ze(n,r,i),o=`cache?keys=${encodeURIComponent(s.join(","))}&version=${a}`,c=await $e(Zr(o),{method:"GET"},{token:pe(),headers:{Accept:Qr},attempts:2});if(c.status===204)return null;let l=c.body.archiveLocation;if(!l){let d=`Cache service responded with ${c.status}`;if(c.status===403&&c.text.includes("cache read denied:"))throw new R(c.text,c.status);throw Error(d)}return Ae(l),{cacheKey:c.body.cacheKey??"",archiveLocation:l,version:a}}};function ti(e){let t=Ne();if(!t)throw Error("Cache Service Url not found, unable to restore cache.");return new URL(`/twirp/${$t}/${e}`,t).href}async function ni(e,t){return(await $e(ti(e),{method:"POST",headers:{"Content-Type":"application/json",Accept:"application/json"},body:JSON.stringify(t)},{token:pe(),attempts:5,delayMs:3e3})).body}var Cn={version:"v2",async getCacheEntry(e,t,n,r,i){let s=ze(n,r,i),a={key:e,version:s};if(t.length>0)a.restore_keys=t;let o;try{o=await ni("GetCacheEntryDownloadURL",a)}catch(c){if(c instanceof R&&c.statusCode===403&&c.message.includes("cache read denied:"))throw c;throw c}if(!o.ok)return L(`Cache not found for version ${s} of keys: ${[e,...t].join(", ")}`),null;if(!o.signed_download_url)throw Error("Cache not found.");return Ae(o.signed_download_url),{cacheKey:o.matched_key||e,archiveLocation:o.signed_download_url,version:s}}};var Ee=1048576,ri=256*Ee,An=32;function _n(e){let t=e?/^bytes\s+(\d+)-(\d+)\/(\d+)$/.exec(e.trim()):null;if(!t)throw Error("Range response has a missing or malformed Content-Range header");let n=Number(t[1]),r=Number(t[2]),i=Number(t[3]);if(!Number.isSafeInteger(n)||!Number.isSafeInteger(r)||!Number.isSafeInteger(i))throw Error("Range response has a non-numeric Content-Range header");if(r<n||i<=r)throw Error(`Range response has an invalid Content-Range ${n}-${r}/${i}`);return{start:n,end:r,total:i}}function ii(e,t,n,r){if(r>50)return Math.min(t,e+1);if(n>100&&n>r*2)return Math.max(2,e-1);return e}function si(e){let t=Number(process.env.FAST_CACHE_RANGE_BLOCK_BYTES);if(Number.isInteger(t)&&t>=65536&&t<=128*Ee)return t;return e>=8?8*Ee:4*Ee}function ai(e){if(e===void 0)return 1;let t=Number(e);return Number.isInteger(t)&&t>=1&&t<=An?t:1}function Ln(e=process.env,t=process.platform,n=typeof Bun<"u"){if(!n)return 1;let r=e.FAST_CACHE_DOWNLOAD_CONCURRENCY;if(r!==void 0)return ai(r);if(Oe(e,t))return 16;if(It(e,t))return 8;if(Ut(e,t))return 8;return 1}function Tn(e){try{let t=new URL(e);return t.protocol==="https:"&&t.hostname.endsWith(".blob.core.windows.net")}catch{return!1}}function xn(e,t,n,r,i,s){let a={Range:`bytes=${t}-${n}`,"Accept-Encoding":"identity","User-Agent":ge};if(r)a["If-Match"]=r;let o=setTimeout(()=>i.abort(),s);return fetch(e,{method:"GET",headers:a,redirect:"follow",signal:i.signal}).finally(()=>clearTimeout(o))}async function Mn(e,t={}){let n=t.idleTimeoutMs??3e4,r=Math.min(An,Math.max(1,Math.floor(t.concurrency??1))),i=Math.max(1,Math.floor(t.blockBytes??si(r))),s=(()=>{let k=Number(process.env.FAST_CACHE_RANGE_WINDOW_BYTES);if(Number.isInteger(k)&&k>=i&&k<=1024*Ee)return k;return Math.min(ri,Math.max(i,r*i))})(),a=new AbortController,o=()=>a.abort();t.signal?.throwIfAborted(),t.signal?.addEventListener("abort",o,{once:!0});let c=0,l=(k)=>{c+=k.byteLength,D("download",k.byteLength)},d=async()=>(t.signal?.removeEventListener("abort",o),a.abort(),Ve(e,{idleTimeoutMs:n,signal:t.signal})),u=await xn(e,0,i-1,void 0,a,n);if(u.status===200)return ve(e,u,a,{idleTimeoutMs:n,onChunk:l});if(u.status!==206)return d();let y;try{y=_n(u.headers.get("content-range"))}catch(k){throw a.abort(),t.signal?.removeEventListener("abort",o),k}let h=y.total,E=Math.min(i,h)-1;if(y.start!==0||y.end!==E)throw a.abort(),t.signal?.removeEventListener("abort",o),Error(`Range response ${y.start}-${y.end} does not match 0-${E}/${h}`);let S=u.headers.get("content-length");if(S!==null&&Number(S)!==y.end-y.start+1)throw a.abort(),t.signal?.removeEventListener("abort",o),Error("Range response Content-Length does not match Content-Range");let m=u.headers.get("etag");if(!m||m.startsWith("W/"))return d();let w=Math.ceil(h/i),f=E+1,C=(()=>{let k=h-f;if(k<=0||w>=r)return i;let _=Math.ceil(k/r),T=65536;return Math.max(T,Math.min(i,Math.ceil(_/T)*T))})(),A=f>=h?0:Math.ceil((h-f)/C),j=Math.max(1,Math.min(r,A||1,Math.floor(s/C)||1)),z=new Map,H=1,N,Se=!1,se=(k)=>{if(N!==void 0||Se)return;let _=k===1?f:f+(k-1)*C,T=Math.min(_+C,h)-1,M=T-_+1,K=(async()=>{let O=await xn(e,_,T,m,a,n);if(O.status===412)throw Error("ETag changed while downloading; range request rejected");if(O.status===200)throw Error("Server ignored the Range header on a subsequent request");if(O.status!==206)throw new R(`Range request failed with ${O.status}`,O.status);let J=_n(O.headers.get("content-range"));if(J.start!==_||J.end!==T)throw Error(`Range response ${J.start}-${J.end} does not match requested ${_}-${T}`);if(J.total!==h)throw Error(`Range response total ${J.total} does not match ${h}`);if(O.headers.get("etag")!==m)throw Error("ETag changed while downloading");let _e=O.headers.get("content-length");if(_e!==null&&Number(_e)!==M)throw Error("Range response Content-Length does not match Content-Range");let Ge=await ve(e,O,a,{idleTimeoutMs:n}),St=new Uint8Array(M),le=0,Ct=(ue)=>{if(le+ue.byteLength>M)throw Error(`Range ${k} exceeded the expected ${M} bytes`);St.set(ue,le),le+=ue.byteLength};if(Ge.first.byteLength>0)Ct(Ge.first);for await(let ue of Ge.rest)Ct(ue);if(le!==M)throw Error(`Range ${k} ended after ${le} of ${M} bytes`);return St})();K.catch((O)=>{if(N===void 0)N=O;a.abort()}),z.set(k,K)},G=(k)=>{while(N===void 0&&!Se&&H<=A&&z.size<k)se(H++)},q;try{q=await ve(e,u,a,{idleTimeoutMs:n,onChunk:l})}catch(k){throw a.abort(),t.signal?.removeEventListener("abort",o),N??k}let ce=y.end-y.start+1;if(q.first.byteLength>ce)throw a.abort(),t.signal?.removeEventListener("abort",o),Error(`Initial range exceeded the expected ${ce} bytes`);let Ce=process.env.FAST_CACHE_ADAPTIVE_DOWNLOAD!=="0",V=j;G(V-1);let de=async function*(k,_,T){let M=0;for await(let K of k){if(M+=K.byteLength,M>_)throw Error(`${T} exceeded the expected ${_} bytes`);yield K}if(M!==_)throw Error(`${T} ended after ${M} of ${_} bytes`)},I={[Symbol.asyncIterator](){return async function*(){try{try{yield*de(q.rest,ce-q.first.byteLength,"Initial range")}catch(_){throw N??_}G(V);let k=performance.now();for(let _=1;_<=A;_++){let T=z.get(_);if(!T)throw N??Error("Range request was not started");let M=performance.now(),K;try{K=await T}catch(_e){throw N??_e}let O=performance.now()-M,J=M-k;if(Ce)V=ii(V,j,J,O);z.delete(_),G(V),l(K),k=performance.now(),yield K}}finally{if(p("downloadWindowFinal",V),Se=!0,t.signal?.removeEventListener("abort",o),z.size)a.abort(),await Promise.allSettled(z.values()),z.clear()}}()}};return{status:206,contentLength:h,first:q.first,rest:I,bytesRead:()=>c,url:e,concurrency:j}}import{spawn as ci}from"node:child_process";import{lstatSync as di,statSync as li}from"node:fs";import*as Ke from"node:path";var Rn=`#!/usr/bin/env python3
"""WILLNEED inode-table advisor for the root ext4 filesystem (Linux, root).

Inode numbers arrive on stdin.  The root block device is only ever given
posix_fadvise(WILLNEED) for validated inode-table ranges.  Success prints the
bytes advised; failure exits 1 silently.
"""

import os
import re
import signal
import stat
import subprocess
import sys

MOUNTINFO = "/proc/self/mountinfo"
BLOCK_DIR = "/dev/block"
DUMPE2FS = "/usr/sbin/dumpe2fs"
CHUNK = 256 * 1024
CAP = 112 * 1024 * 1024
MAX_LINES = 4096
MAX_LINE = 32
TIMEOUT = 10
RUNTIME = 40


def _number(text):
    match = re.match(r"\\d+", text or "")
    return int(match.group()) if match else None


def _header(text):
    values = {}
    for line in text.splitlines():
        key, sep, value = line.partition(":")
        if sep:
            values[key.strip()] = value.strip()

    def get(key):
        return _number(values.get(key))

    size = get("Block size")
    count = get("Block count")
    bpg = get("Blocks per group")
    ipg = get("Inodes per group")
    isize = get("Inode size")
    itb = get("Inode blocks per group")
    flex = get("Flex block group size")

    if not size or size & (size - 1) or size > 65536:
        raise ValueError
    if not count or not bpg or not ipg or not isize or isize > size:
        raise ValueError
    if itb is None:
        itb = (ipg * isize + size - 1) // size
    if not 0 < itb <= min(bpg, count):
        raise ValueError
    return {"size": size, "count": count, "bpg": bpg, "ipg": ipg,
            "itb": itb, "flex": flex or None}


def _groups(text, fs):
    total = (fs["count"] + fs["bpg"] - 1) // fs["bpg"]
    tables = {}
    for line in text.splitlines():
        fields = line.strip().split(":")
        if not fields[0].isdigit():
            continue
        if len(fields) != 7:
            raise ValueError
        # Only group, first block and inode table are plain integers; the
        # superblock, GDT and bitmap columns may be ranges or -1.
        try:
            gid = int(fields[0])
            first = int(fields[1])
            table = int(fields[6])
        except ValueError:
            raise ValueError
        if not 0 <= gid < total or gid in tables:
            raise ValueError
        if not 0 <= first < fs["count"]:
            raise ValueError
        if not 0 <= table <= fs["count"] - fs["itb"]:
            raise ValueError
        tables[gid] = table
    if not tables:
        raise ValueError
    return tables


def _root_ext4(text):
    for line in text.splitlines():
        left, sep, right = line.partition(" - ")
        fields = left.split()
        if sep and len(fields) >= 5 and fields[4] == "/":
            return right.split()[:1] == ["ext4"]
    return False


def _device():
    dev = os.stat("/").st_dev
    node = "%s/%d:%d" % (BLOCK_DIR, os.major(dev), os.minor(dev))
    info = os.stat(node)
    if not stat.S_ISBLK(info.st_mode) or info.st_rdev != dev:
        raise ValueError
    return node


def _dumpe2fs(flag, node):
    proc = subprocess.run(
        [DUMPE2FS, flag, node],
        stdin=subprocess.DEVNULL,
        stdout=subprocess.PIPE,
        stderr=subprocess.DEVNULL,
        timeout=TIMEOUT,
        check=False,
        env={"LC_ALL": "C"},
    )
    if proc.returncode != 0:
        raise ValueError
    return proc.stdout.decode("ascii", "replace")


def _stdin_groups(stream, fs, tables):
    """Yield each newly seen block group as soon as its inode line arrives."""
    seen = set()
    lines = 0
    while lines < MAX_LINES:
        raw = stream.readline(MAX_LINE + 1)
        if not raw:
            break
        lines += 1
        if len(raw) > MAX_LINE and not raw.endswith(b"\\n"):
            break
        line = raw.strip()
        if not line or not line.isdigit():
            continue
        group = (int(line) - 1) // fs["ipg"]
        if group in tables and group not in seen:
            seen.add(group)
            yield group


def _willneed(fd, offset, length):
    os.posix_fadvise(fd, offset, length, os.POSIX_FADV_WILLNEED)


def _advise(fd, groups, tables, fs, advise=_willneed):
    total = 0
    done = set()
    for group in groups:
        flex = fs["flex"]
        related = [group]
        if flex and (group + 1) // flex == group // flex:
            related.append(group + 1)
        for gid in related:
            if gid in done or gid not in tables:
                continue
            done.add(gid)
            start = tables[gid] * fs["size"]
            end = start + fs["itb"] * fs["size"]
            while start < end:
                length = min(CHUNK, end - start)
                if total + length > CAP:
                    return total
                advise(fd, start, length)
                total += length
                start += length
    return total


def _run():
    with open(MOUNTINFO, encoding="ascii", errors="replace") as handle:
        if not _root_ext4(handle.read()):
            raise ValueError
    node = _device()
    fs = _header(_dumpe2fs("-h", node))
    tables = _groups(_dumpe2fs("-g", node), fs)
    groups = _stdin_groups(sys.stdin.buffer, fs, tables)
    fd = os.open(node, os.O_RDONLY | getattr(os, "O_CLOEXEC", 0))
    try:
        return _advise(fd, groups, tables, fs)
    finally:
        os.close(fd)


def main():
    signal.signal(signal.SIGALRM, lambda *_: os._exit(1))
    signal.alarm(RUNTIME)
    try:
        total = _run()
    except Exception:
        return 1
    print(total)
    return 0


if __name__ == "__main__":
    sys.exit(main())
`;var ui=8,fi=4096,hi=117440512,mi=750,pi={PATH:"/usr/sbin:/usr/bin:/sbin:/bin",LC_ALL:"C"},gi=(e,t,n)=>ci(e,t,n);function yi(e){let t=e.trim();if(!/^\d+$/.test(t))return 0;let n=Number(t);return Number.isSafeInteger(n)&&n<=hi?n:0}function Nn(e,t={}){let n=t.env??process.env;if(n.FAST_CACHE_INODE_PREFETCH==="0"||n.GITHUB_ACTIONS!=="true"||n.RUNNER_ENVIRONMENT!=="github-hosted"||(t.platform??process.platform)!=="linux"||(t.arch??process.arch)!=="x64"||!(t.bun??typeof Bun<"u"))return;let r=new Set;for(let f of e){if(r.size>=ui)break;r.add(Ke.resolve(f))}if(r.size===0)return;let i,s,a,o,c,l="",d=0,u=!1,y=!1,h=t.rootDev,E=(f,C=!1)=>{if(y)return;if(y=!0,c!==void 0)clearTimeout(c);if(C){try{i?.kill("SIGTERM")}catch{}try{i?.unref?.()}catch{}i?.stdin?.destroy(),i?.stdout?.destroy()}a?.(f)},S=()=>{if(i)return;let f;try{f=(t.spawn??gi)("/usr/bin/sudo",["-n","--","/usr/bin/python3","-I","-S","-c",Rn],{cwd:"/",env:pi,shell:!1,stdio:["pipe","pipe","ignore"]})}catch{y=!0,s=Promise.resolve(0);return}i=f,s=new Promise((C)=>{a=C}),f.on("error",()=>E(0)),f.on("close",(C)=>E(C===0?yi(l):0)),f.stdin?.on("error",()=>E(0,!0)),f.stdin?.on("drain",()=>{u=!1}),f.stdout?.on("error",()=>E(0,!0)),f.stdout?.on("data",(C)=>{if(l.length<32)l+=String(C)})};return{created:(f)=>{if(o||y||u||d>=fi)return;let C=f;if(!r.has(C)&&!r.has(Ke.dirname(C)))return;let A;try{A=di(C),h??=li("/").dev}catch{return}if(A.isSymbolicLink()||!A.isDirectory())return;if(A.dev!==h||!Number.isSafeInteger(A.ino)||A.ino<=0)return;if(S(),!i?.stdin)return;try{u=!i.stdin.write(`${A.ino}
`),d++}catch{E(0,!0)}},stop:()=>{if(o)return o;if(!i||!s)return o=Promise.resolve(0);try{i.stdin?.end()}catch{E(0,!0)}if(!y)c=setTimeout(()=>E(0,!0),t.timeoutMs??mi);return o=s}}}function wt(e){e.release?.()}function wi(e){if(!e||e.length===0)throw new W("Path Validation Error: At least one directory or file path is required")}function bi(e){if(e.length>512)throw new W(`Key Validation Error: ${e} cannot be larger than 512 characters.`);if(!/^[^,]*$/.test(e))throw new W(`Key Validation Error: ${e} cannot contain commas.`)}function Pn(e,t){let n=Ye.resolve(t),r=e.filter((i)=>!/[*?[]/.test(i));return ft(r,n).filter((i)=>i!==n&&i!==Ye.parse(i).root)}function ki(e,t,n=process.env,r=process.platform){if(r!=="linux")return[];let i=n.FAST_CACHE_NOATIME;if(!(i==="1"||i===void 0&&Oe(n,r)))return[];return Pn(e,t)}var vi=16777216,Ei=67108864,Si=100;function Ci(e){return e.bun&&e.platform==="linux"&&e.arch==="x64"&&e.concurrency===8&&e.contentLength!==void 0&&e.contentLength>=vi&&e.contentLength<=Ei&&e.format==="zstd"&&e.framed&&e.connectMs<=Si}function _i(e,t){let n={connectStart:t,waitMs:0,lastByteAt:performance.now()};return{rest:{[Symbol.asyncIterator](){let i=e[Symbol.asyncIterator]();return{async next(){let s=performance.now();try{let a=await i.next();if(a.done)n.eofAt=performance.now();else n.lastByteAt=performance.now();return a}finally{n.waitMs+=performance.now()-s}},async return(s){if(i.return)return i.return(s);return{value:void 0,done:!0}},async throw(s){if(i.throw)return i.throw(s);throw s}}}},timing:n}}function xi(e){let t=ht.byteLength,n=e.contentLength===void 0?void 0:e.contentLength-t;if(e.first.byteLength>=t)return{...e,first:e.first.subarray(t),contentLength:n};let r=t-e.first.byteLength,i={[Symbol.asyncIterator](){return async function*(){for await(let s of e.rest){if(r>0){if(s.byteLength<=r){r-=s.byteLength,wt(s);continue}let a=s.release,o=s.subarray(r);if(a)o.release=a;r=0,yield o;continue}yield s}}()}};return{...e,first:new Uint8Array(0),rest:i,contentLength:n}}function On(e){if(p("bodyWaitMs",e.waitMs),e.lastByteAt!==void 0)p("bodyLastMs",e.lastByteAt-e.connectStart);if(e.eofAt!==void 0)p("finishAfterBodyMs",performance.now()-e.eofAt)}async function Ai(e,t){let n=performance.now(),r=0,i=e.first.byteLength;if(e.first.byteLength>0){let o=performance.now();await t.write(e.first),r+=performance.now()-o,wt(e.first)}for await(let o of e.rest){i+=o.byteLength;let c=performance.now();await t.write(o),r+=performance.now()-c,wt(o)}if(e.contentLength!==void 0&&i!==e.contentLength)throw Error(`Incomplete download. Expected ${e.contentLength} bytes, got ${i}`);let a=performance.now()-n;return D("decompressed",i),{downloadMs:a,extractMs:r}}async function Li(e,t,n,r,i=!1){let s=Fe(t,i);if(!s)return{...await Ai(e,n),decompressMs:0};let a=performance.now(),o=0,c=0,l=0,d=e.first.byteLength,u=(async()=>{for await(let h of s){l+=h.byteLength,D("decompressed",h.byteLength);let E=performance.now();await n.write(h),c+=performance.now()-E}})();u.catch((h)=>s.destroy(h));try{let h=e.first;if(h.byteLength>0){let E=performance.now(),S=h.release;if(!(S?s.write(h,S):s.write(h)))await ye(s);o+=performance.now()-E}for await(let E of e.rest){r?.throwIfAborted(),d+=E.byteLength;let S=performance.now(),m=E.release;if(!(m?s.write(E,m):s.write(E)))await ye(s);o+=performance.now()-S}if(s.end(),await u,e.contentLength!==void 0&&d!==e.contentLength)throw Error(`Incomplete download. Expected ${e.contentLength} bytes, got ${d}`)}catch(h){throw s.destroy(h),await u.catch(()=>{return}),h}let y=performance.now()-a;return p("decompressedBytes",l),{downloadMs:y,extractMs:c,decompressMs:o}}function yt(e){let t=e;if(t.name==="HttpError"&&typeof t.statusCode==="number"&&t.statusCode>=500)Le(`Failed to restore: ${t.message}`);else Z(`Failed to restore: ${t.message??String(e)}`)}async function Fn(e,t,n=[],r={},i=!1){wi(e);let s=Pe();if(!zt(s)){F(`Cache restore skipped: the effective cache-mode '${s}' does not permit reads.`),L(`Skipped restore for paths [${e.join(", ")}] with primary key '${t}'.`);return}let a=[t,...n];if(a.length>10)throw new W("Key Validation Error: Keys are limited to a maximum of 10.");for(let f of a)bi(f);let o=me();L(`Cache service version: ${o}`);let c=pt(),l=o==="v2"?Cn:Sn,d;re("restore.lookup");try{d=await l.getCacheEntry(t,n,e,c,i)}catch(f){let C=f.message??"";if(C.includes(Yt)){yt(new Xe(C));return}yt(f);return}finally{ie("restore.lookup")}if(!d){L(`Cache not found for version of keys: ${a.join(", ")}`);return}if(o==="v2")if(d.cacheKey!==t)F(`Cache hit for restore-key: ${d.cacheKey}`);else F(`Cache hit for: ${d.cacheKey}`);if(r.lookupOnly)return F("Lookup only - skipping download"),d.cacheKey;let u=We(),y=ft(e,u),h=ki(e,u),E=16777216,S,m=new dt({destination:u,allowedRoots:y,noatimeRoots:h,onDirectoryCreated:(f)=>S?.created(f),concurrency:parseInt(process.env.FAST_CACHE_EXTRACT_CONCURRENCY??"64",10),maxBufferedBytes:parseInt(process.env.FAST_CACHE_MAX_BUFFERED_BYTES??String(134217728),10),onWarning:(f)=>L(f)}),w;try{let f=performance.now();re("restore.connect");let C=parseInt(process.env.FAST_CACHE_SOCKET_TIMEOUT_MS??"30000",10),A=Ln();w=A>1&&Tn(d.archiveLocation)?await Mn(d.archiveLocation,{concurrency:A,idleTimeoutMs:C}):await Ve(d.archiveLocation,{idleTimeoutMs:C}),ie("restore.connect");let z=performance.now()-f;p("downloadMode",w.concurrency!==void 0?"ranges":"single"),p("downloadConcurrency",w.concurrency??1);let H=ne()?_i(w.rest,f):void 0,N=H?{...w,rest:H.rest}:w;if(p("downloadBytes",w.contentLength??0),w.contentLength!==void 0)F(`Cache Size: ~${Math.round(w.contentLength/1048576)} MB (${w.contentLength} B)`);if(w.first.byteLength===0)throw Error("Downloaded cache archive is empty");if(process.env.FAST_CACHE_INODE_PREFETCH==="1"||w.contentLength===void 0||w.contentLength>=E)S=Nn(Pn(e,u));let se=Gt(w.first),G=mt(w.first),q=pn(w.first),ce=q&&!G?xi(N):N;if(q&&process.env.FAST_CACHE_FAST_TAR!=="0")m.setFastTar(!0);m.setArchiveBytes(w.contentLength);let Ce=G&&typeof Bun>"u",V=!Ce&&Ci({bun:typeof Bun<"u",platform:process.platform,arch:process.arch,concurrency:w.concurrency,contentLength:w.contentLength,format:se,framed:G,connectMs:z});if(p("pipelinedZstd",V),Ce){re("restore.extract"),await yn(N.first,N.rest,m);let k=await m.finish();if(H)On(H.timing);return ie("restore.extract",{meta:{format:se,framed:!0}}),p("entries",k.entries),p("files",k.files),p("directories",k.directories),p("symlinks",k.symlinks),p("hardlinks",k.hardlinks),p("peakExtractBuffer",k.maxBufferedBytes),p("inlineNativeFiles",k.inlineNativeFiles),p("noatimeRoots",k.noatimeRoots),F("Cache restored successfully"),d.cacheKey}re("restore.extract");let de=await Li(ce,se,m,void 0,V),I=await m.finish();if(H)On(H.timing);if(ie("restore.extract",{meta:{format:se,downloadMs:de.downloadMs,decompressMs:de.decompressMs,extractorMs:de.extractMs}}),p("entries",I.entries),p("files",I.files),p("directories",I.directories),p("symlinks",I.symlinks),p("hardlinks",I.hardlinks),p("peakExtractBuffer",I.maxBufferedBytes),G)p("inlineNativeFiles",I.inlineNativeFiles);if(p("noatimeRoots",I.noatimeRoots),p("openFileHandles",m.openFileHandles),m.openFileHandles>0)Z(`${m.openFileHandles} file handle(s) were left open`);return F("Cache restored successfully"),d.cacheKey}catch(f){await m.finish().catch(()=>{return}),yt(f);return}finally{if(S){let f=await S.stop().catch(()=>0);if(p("inodePrefetchBytes",f),!f)L("No inode table prefetch advice was issued")}}}import{closeSync as So,constants as Ti,lstatSync as Co,openSync as _o,readdirSync as xo,readSync as Ao}from"node:fs";var Lo=Ti.O_NOFOLLOW??0;var Mi="path",Ri="key",Ni="restore-keys";var Oi="enableCrossOsArchive",Pi="fail-on-cache-miss",Fi="lookup-only",Bn="cache-hit",Bi="cache-primary-key",Di="cache-matched-key",In="CACHE_KEY",Un="CACHE_RESULT",Ii="GITHUB_REF";class kt{saveState(e,t){Tt(e,t)}getState(e){return Mt(e)}}class vt{saveState(e,t){if(e===In)fe(Bi,t);else if(e===Un&&t)fe(Di,t)}getState(){return""}}function Dn(e,t){let n=[];for(let r of xe(e,t).split(`
`)){let i=r.startsWith("!")?"!"+r.slice(1).trim():r.trim();if(i)n.push(i)}return n}function bt(e){return xe(e).toLowerCase()==="true"}function Ui(e,t){return t.localeCompare(e,void 0,{sensitivity:"accent"})===0}function Wi(){if(process.env[Ii])return!0;return Z("Caching requires a branch or tag ref."),!1}async function Wn(e,t=!1,n={}){try{return await zi(e,n)}catch(r){if(Nt(r instanceof Error?r:String(r)),t)process.exit(1)}}async function zi(e,t){let n=t.isCacheFeatureAvailable??Wt,r=t.restoreCache??Fn;if(!await n()){Z("Cache service is not available. Skipping restore."),fe(Bn,"false");return}if(!Wi())return;let i=xe(Ri,{required:!0});e.saveState(In,i);let s=Dn(Mi,{required:!0}),a=Dn(Ni),o=bt(Fi),c=bt(Pi),l=bt(Oi),d=await r(s,i,a,{lookupOnly:o},l);if(!d){if(c)throw Error(`No cache entry was found for key: ${i}`);else F(`Cache not found for key: ${i}`);return}e.saveState(Un,d);let u=Ui(i,d);return fe(Bn,u?"true":"false"),F(u?`Cache hit for: ${d}`:`Cache hit for restore-key: ${d}`),d}var Hi=process.env.FAST_CACHE_STARTUP_TRACE==="1",Et=(e)=>{if(Hi)process.stderr.write(`[startup] cli ${e} t=${process.uptime().toFixed(3)}s
`)};Et("entry");async function $i(){let e=process.argv[2]??process.env.FAST_CACHE_MODE??"restore";if(e!=="restore"&&e!=="restore-only")throw Error(`Unknown cache action mode: ${e}`);Et("before runMain"),Bt();let t=0;try{await Wn(e==="restore-only"?new vt:new kt,!1)}finally{Dt(),t=Ot()?1:0}Et("after runMain"),process.exit(t)}$i().catch((e)=>{console.error(e),process.exit(1)});
