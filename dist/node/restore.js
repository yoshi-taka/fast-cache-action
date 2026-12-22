var we={timeOriginMs:performance.timeOrigin,firstModulePerfMs:performance.now(),firstModuleEpochMs:performance.timeOrigin+performance.now()};function et(e){let t=process.env[e];if(t===void 0||t==="")return;let n=Number(t);return Number.isFinite(n)&&n>0?n:void 0}function re(e){return Math.round(e*10)/10}function Nt(e,t){let n=et("FAST_CACHE_SPAWN_EPOCH_MS"),r=et("FAST_CACHE_BOOTSTRAP_LOADED_MS"),i=et("FAST_CACHE_BOOTSTRAP_HANDOFF_MS"),s=n??we.timeOriginMs,a=we.timeOriginMs+t,o={};if(r!==void 0)o.startupSpawnToBootstrapLoadedMs=re(r-s),o.startupBootstrapLoadedToHandoffMs=i!==void 0?re(i-r):0;else o.startupSpawnToBootstrapLoadedMs=0,o.startupBootstrapLoadedToHandoffMs=0;if(i!==void 0)o.startupHandoffToRuntimeMs=re(we.timeOriginMs-i);else o.startupHandoffToRuntimeMs=0;return o.startupRuntimeToFirstModuleMs=re(we.firstModulePerfMs),o.startupFirstModuleToEntryMs=re(e-we.firstModulePerfMs),o.startupEntryToMetricsBeginMs=re(t-e),o.startupSpawnToMetricsBeginMs=re(a-s),o}var tt=globalThis.fetch;if(process.platform!=="win32"&&process.env.FAST_CACHE_PRECONNECT!=="0"&&tt&&typeof tt.preconnect==="function")for(let e of["ACTIONS_RESULTS_URL","ACTIONS_CACHE_URL"]){let t=process.env[e];if(!t)continue;try{let n=tt.preconnect(t);if(n&&typeof n.catch==="function")n.catch(()=>{return})}catch{}}import{appendFileSync as Ot}from"node:fs";import{randomUUID as Xn}from"node:crypto";var Ft=!1;function Zn(e){return`INPUT_${e.replace(/ /g,"_").toUpperCase()}`}function ue(e){return e.replace(/%/g,"%25").replace(/\r/g,"%0D").replace(/\n/g,"%0A")}function Pt(e){return ue(e).replace(/:/g,"%3A").replace(/,/g,"%2C")}function Bt(e,t,n){if(!e)return!1;if(n.includes(`
`)||n.includes("\r")){let r=`ghadelimiter_${Xn()}`;Ot(e,`${t}<<${r}
${n}
${r}
`,"utf8")}else Ot(e,`${t}=${n}
`,"utf8");return!0}function Ne(e,t){let n=process.env[Zn(e)]??"";if(t?.trimWhitespace!==!1)n=n.trim();if(t?.required&&!n)throw Error(`Input required and not supplied: ${e}`);return n}function ke(e,t){if(!Bt(process.env.GITHUB_OUTPUT,e,t))process.stdout.write(`::set-output name=${Pt(e)}::${ue(t)}
`)}function Dt(e,t){if(!Bt(process.env.GITHUB_STATE,e,t))process.stdout.write(`::save-state name=${Pt(e)}::${ue(t)}
`)}function It(e){return process.env[`STATE_${e}`]??""}function Oe(e){if(e)process.stdout.write(`::add-mask::${ue(e)}
`)}function Ut(){return process.env.RUNNER_DEBUG==="1"}function I(e){process.stdout.write(`${e}
`)}function T(e){if(Ut())process.stdout.write(`${e}
`)}function ie(e){process.stdout.write(`::warning::${ue(e)}
`)}function Fe(e){process.stdout.write(`::error::${ue(e)}
`)}function Wt(e){Ft=!0,Fe(e instanceof Error?e.message:e)}function zt(){return Ft}import{appendFileSync as Qn}from"node:fs";var J=!!process.env.FAST_CACHE_METRICS_FILE||process.env.FAST_CACHE_METRICS==="1"||process.env.RUNNER_DEBUG==="1",nt=[],ae={},fe={},Pe=new Map,rt=performance.now(),Ht=process.cpuUsage(),se=Be(),be;function Be(){try{return process.memoryUsage.rss()}catch{return 0}}function j(){return J}function $t(){if(!J)return;rt=performance.now(),Ht=process.cpuUsage(),se=Be(),Pe.clear(),nt.length=0;for(let e of Object.keys(ae))delete ae[e];be??=setInterval(()=>{let e=Be();if(e>se)se=e},50),be.unref?.()}function oe(e){if(!J)return;Pe.set(e,performance.now())}function ce(e,t){if(!J)return;let n=Pe.get(e);if(n===void 0)return;Pe.delete(e);let r=performance.now();if(nt.push({name:e,startMs:n,endMs:r,bytes:t?.bytes,meta:t?.meta}),t?.bytes!==void 0)ae[e]=(ae[e]??0)+t.bytes;if(t?.meta)Object.assign(fe,t.meta)}function z(e,t){if(J)ae[e]=(ae[e]??0)+t}function m(e,t){if(J)fe[e]=t}function U(e){if(J)fe[`mark.${e}Ms`]=Math.round((performance.now()-rt)*10)/10}function H(e){if(J&&fe[`mark.${e}Ms`]===void 0)U(e)}function Vt(){if(!J)return;let e=Be();if(e>se)se=e;let t=process.cpuUsage(Ht),n=performance.now()-rt;try{let a=process.memoryUsage();fe.memoryEnd={heapUsed:a.heapUsed,heapTotal:a.heapTotal,external:a.external,arrayBuffers:a.arrayBuffers,rss:a.rss}}catch{}let r={};for(let a of nt){let o=(a.endMs??performance.now())-a.startMs;r[a.name]=(r[a.name]??0)+o}let i={wallMs:n,cpuUserMs:t.user/1e3,cpuSystemMs:t.system/1e3,peakRssBytes:se,spans:r,bytes:{...ae},meta:{...fe}};if(be)clearInterval(be),be=void 0;let s=process.env.FAST_CACHE_METRICS_FILE;if(s)Qn(s,`${JSON.stringify(i)}
`,"utf8");T(`[metrics] wall=${n.toFixed(1)}ms cpu=${(i.cpuUserMs+i.cpuSystemMs).toFixed(1)}ms rss=${Math.round(se/1048576)}MiB`);for(let[a,o]of Object.entries(r).sort((c,f)=>f[1]-c[1]))T(`[metrics] ${a}=${o.toFixed(1)}ms`);return i}function er(){let e=process.env.GITHUB_SERVER_URL;if(!e)return!1;let t=new URL(e).hostname.toLowerCase();return t!=="github.com"&&![".ghe.com",".localhost"].some((n)=>t.endsWith(n))}function ve(){if(er())return"v1";return process.env.ACTIONS_CACHE_SERVICE_V2?"v2":"v1"}function De(){if(ve()==="v2")return process.env.ACTIONS_RESULTS_URL||"";return process.env.ACTIONS_CACHE_URL||process.env.ACTIONS_RESULTS_URL||""}function Ie(e=process.env,t=process.platform){return t==="linux"&&e.GITHUB_ACTIONS==="true"&&e.RUNNER_ENVIRONMENT==="github-hosted"}function Kt(e=process.env,t=process.platform){return t==="darwin"&&e.GITHUB_ACTIONS==="true"&&e.RUNNER_ENVIRONMENT==="github-hosted"}function Yt(e=process.env,t=process.platform){return t==="win32"&&e.GITHUB_ACTIONS==="true"&&e.RUNNER_ENVIRONMENT==="github-hosted"}function Gt(){if(ve()==="v2")return!!process.env.ACTIONS_RESULTS_URL;return!!process.env.ACTIONS_CACHE_URL}var tr=["none","read","write","write-only"];function Ue(){return(process.env.ACTIONS_CACHE_MODE||"").trim().toLowerCase()}function qt(e=Ue()){if(!tr.includes(e))return!0;return e==="read"||e==="write"}function Ee(){let e=process.env.ACTIONS_RUNTIME_TOKEN;if(!e)throw Error("Unable to get the ACTIONS_RUNTIME_TOKEN env variable");return e}import*as Xe from"node:path";var Jt="1.0";var jt="github.actions.results.api.v1.CacheService",Se="@actions/cache-6.2.0",Xt=2,Zt=5e3,Qt="cache read denied:";class Y extends Error{name="ValidationError"}class it extends Error{name="CacheReadDeniedError"}class O extends Error{name="HttpError";statusCode;constructor(e,t){super(e),this.statusCode=t}}class y extends Error{name="ArchiveError"}import{constants as ds,createGunzip as nr,createGzip as ls,createZstdCompress as us,createZstdDecompress as rr,zstdCompressSync as fs}from"node:zlib";function en(e){if(e.length>=4){if(e[0]===40&&e[1]===181&&e[2]===47&&e[3]===253)return"zstd";if(e[0]>=80&&e[0]<=95&&e[1]===42&&e[2]===77&&e[3]===24)return"zstd";if(e[0]===31&&e[1]===139)return"gzip"}return"tar"}function We(e,t=!1){switch(e){case"zstd":return rr({chunkSize:524288,readableHighWaterMark:524288,writableHighWaterMark:4194304});case"gzip":return nr();case"tar":return}}function _e(e){return new Promise((t,n)=>{let r=!1,i=()=>{e.off("drain",a),e.off("error",o)},s=(c)=>{if(r)return;if(r=!0,i(),c)n(c);else t()},a=()=>s(),o=(c)=>s(c);if(e.once("drain",a),e.once("error",o),!e.writableNeedDrain){s();return}queueMicrotask(()=>{if(!e.writableNeedDrain)s()})})}import{spawnSync as kr}from"node:child_process";import{chmodSync as br,closeSync as hn,constants as X,fchmodSync as mn,futimesSync as pn,lstatSync as ut,mkdirSync as vr,openSync as He,realpathSync as gn,unlinkSync as Er,utimesSync as Sr,writeSync as yn,writevSync as _r}from"node:fs";import{link as Cr,lstat as he,lutimes as Ar,mkdir as Lr,open as ft,realpath as ht,symlink as xr,unlink as Ae}from"node:fs/promises";import{availableParallelism as Tr,cpus as Mr}from"node:os";import*as w from"node:path";var S=512;function Ce(e,t,n){if(e[t]===0)return"";let r=t,i=t+n;while(r<i&&e[r]!==0)r++;return e.toString("utf8",t,r)}function W(e,t,n){if(e[t]&128){let a=(e[t]&64)!==0?-1:0;for(let o=t;o<t+n;o++){let c=o===t?e[o]&127:e[o];a=a*256+c}return a}let r=t+n;while(t<r&&(e[t]===0||e[t]===32))t++;while(r>t&&(e[r-1]===0||e[r-1]===32))r--;let i=0;for(let s=t;s<r;s++){let a=e[s]-48;if(a<0||a>7){let o=parseInt(e.toString("ascii",t,r),8);return Number.isNaN(o)?0:o}i=i*8+a}return i}function tn(e,t=0,n=!0){if(e.length<S)throw new y("Tar header is shorter than 512 bytes");if(n){let c=W(e,148,8),f=0,d=0;for(let u=0;u<S;u++){let b=u>=148&&u<156?32:e[u];f+=b,d+=b>127?b-256:b}if(c!==f&&c!==d)throw new y(`Tar header checksum mismatch at offset ${t}: expected ${c}, got ${f}`)}let r=Ce(e,0,100),i=Ce(e,345,155),s=i?`${i}/${r}`:r,a=String.fromCharCode(e[156]||48),o;switch(a){case"0":case"\x00":case"7":o="file";break;case"1":o="hardlink";break;case"2":o="symlink";break;case"3":o="char";break;case"4":o="block";break;case"5":o="dir";break;case"6":o="fifo";break;case"S":o="file";break;case"x":o="pax";break;case"g":o="globalPax";break;case"L":o="longname";break;case"K":o="longlink";break;default:throw new y(`Unsupported tar type flag '${a}' for entry ${s}`)}return{entry:{name:s,mode:W(e,100,8)&4095,uid:W(e,108,8),gid:W(e,116,8),size:W(e,124,12),mtime:W(e,136,12),type:o,linkname:Ce(e,157,100),uname:Ce(e,265,32),gname:Ce(e,297,32),devmajor:W(e,329,8),devminor:W(e,337,8),sparse:a==="S"},headerOffset:t}}function at(e){if(e.length<S)return!1;for(let t=0;t<S;t++)if(e[t]!==0)return!1;return!0}function ot(e){let t=new Map,n=0;while(n<e.length){let r=n;while(r<e.length&&e[r]!==32)r++;if(r>=e.length)break;let i=parseInt(e.toString("ascii",n,r),10);if(!Number.isFinite(i)||i<=0||n+i>e.length)throw new y("Malformed PAX extended header");let s=e.toString("utf8",r+1,n+i-1),a=s.indexOf("=");if(a>0)t.set(s.slice(0,a),s.slice(a+1));n+=i}return t}function nn(e,t){let n=t.get("path");if(n!==void 0)e.name=n;let r=t.get("linkpath");if(r!==void 0)e.linkname=r;let i=t.get("size");if(i!==void 0){let d=Number(i);if(!Number.isFinite(d)||d<0)throw new y(`Invalid PAX size '${i}'`);e.size=d}let s=t.get("mtime");if(s!==void 0){let d=Number(s);if(Number.isFinite(d))e.mtime=d}let a=t.get("uid");if(a!==void 0)e.uid=Number(a)||0;let o=t.get("gid");if(o!==void 0)e.gid=Number(o)||0;let c=t.get("uname");if(c!==void 0)e.uname=c;let f=t.get("gname");if(f!==void 0)e.gname=f;if(t.has("GNU.sparse.size")||t.has("GNU.sparse.map")||t.has("GNU.sparse.major"))e.sparse=!0;return e}var rn=Buffer.alloc(S*2);import{mkdtempSync as ar,rmSync as or,writeFileSync as cr}from"node:fs";import{createRequire as dr}from"node:module";import{tmpdir as lr}from"node:os";import{join as an}from"node:path";import{Worker as ur}from"node:worker_threads";var ct=`// Linux x86-64 ABI. Compiled in memory by Bun's bundled TCC; no system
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
`;var sn=`// macOS implementation of the batched small-file writer. The batch layout is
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
`;var fr=dr(import.meta.url),hr=`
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
`,on=16,cn=16,mr=1,pr=2,dt=2147483647;function ze(e,t){if(!Number.isSafeInteger(e)||e<0||e>dt-(t-1))throw Error("write batch too large");return e+t-1&~(t-1)}function dn(e){return Number.isInteger(e)&&e>=0&&e<=4294967295}function ln(){if(process.platform!=="linux"||process.arch!=="x64"||typeof Bun>"u")return;let e;try{let{cc:t}=fr("bun:ffi");e=ar(an(lr(),"fast-cache-"));let n=an(e,"write.c");return cr(n,ct,{flag:"wx"}),t({source:n,symbols:{writeBatch:{args:["ptr","i32"],returns:"i32"}}})}catch{return}finally{if(e)or(e,{recursive:!0,force:!0})}}function un(e,t){let n=fn(t),r=Buffer.from(n),i=new DataView(n),s;try{s=e.symbols.writeBatch(r,n.byteLength)}catch{s=void 0}return{buffer:r,dataOffset:i.getUint32(4,!0),results:new Int32Array(n,i.getUint32(8,!0),t.length),status:s}}function fn(e){let t=e.length,n=0,r=0,i=0;for(let p of e){if(p.path.includes("\x00"))throw Error("write path contains NUL");if(!Number.isSafeInteger(p.size)||p.size<0||p.size>dt)throw Error("invalid write job size");if(!Number.isInteger(p.mode)||p.mode<0||p.mode>65535)throw Error("invalid write job mode");let g=0;for(let h of p.chunks)if(g+=h.length,!Number.isSafeInteger(g)||g>p.size)throw Error("write job chunk size mismatch");if(g!==p.size)throw Error("write job chunk size mismatch");if(n+=Buffer.byteLength(p.path)+1,r+=p.size,r>dt)throw Error("write batch too large");if(!dn(p.mtime))i++}let s=on+t*cn,a=ze(s+n,8),o=ze(a+r,4),c=ze(o+t*4,8),f=new ArrayBuffer(ze(c+i*8,8)),d=new DataView(f),u=new Uint8Array(f),b=Buffer.from(f);d.setUint32(0,t,!0),d.setUint32(4,a,!0),d.setUint32(8,o,!0);let l=s,E=a,v=c;for(let p=0;p<t;p++){let g=e[p],h=on+p*cn,C=Buffer.byteLength(g.path),L=dn(g.mtime);if(b.write(g.path,l,C,"utf8"),u[l+C]=0,d.setUint32(h,l,!0),d.setUint32(h+4,g.size,!0),d.setUint16(h+8,g.mode,!0),L)d.setUint16(h+10,g.size>0?mr:0,!0),d.setUint32(h+12,g.mtime,!0);else d.setUint16(h+10,pr,!0),d.setUint32(h+12,v,!0),d.setFloat64(v,g.mtime,!0),v+=8;l+=C+1;for(let Z of g.chunks)u.set(Z,E),E+=Z.length;g.chunks.length=0}return f}var gr=1048576,yr=67108864,wr=256;class lt{workers=[];queue=[];batchSize;maxPending;maxPendingBytes;capacityWaiters=[];pending=0;pendingBytes=0;closed=!1;diag;constructor(e,t={}){let n=t.wide===!0,r=Math.max(1,e);if(this.diag=process.env.FAST_CACHE_WRITE_DIAG==="1"?{workers:r,batchSize:0,enqueuedJobs:0,queueDepthMax:0,pendingMax:0,capacityWaits:0,capacityWaitMs:0,dispatchBatches:0,workerBatchCount:0,workerBatchMs:0,workerBatchMaxMs:0,workerFiles:0,workerJsFiles:0,workerNativeFiles:0,workerOverwrites:0,workerUnlinks:0,workerChmods:0,workerFutimens:0,workerCreateMs:0,workerWriteMs:0,workerMetaMs:0,workerCloseMs:0,postMessageMs:0,closeWaitMs:0}:void 0,this.batchSize=Math.max(1,t.batchSize??(n?wr:process.platform==="linux"?64:32)),this.maxPending=Math.max(1,t.maxPending??(n?1024:256)),this.maxPendingBytes=n?yr:Number.POSITIVE_INFINITY,this.diag)this.diag.batchSize=this.batchSize;for(let i=0;i<r;i++)try{let s=process.env.FAST_CACHE_NATIVE_WRITE,a=new ur(hr,{eval:!0,workerData:typeof Bun>"u"?void 0:process.platform==="linux"&&process.arch==="x64"?s==="0"?void 0:ct:process.platform==="darwin"&&s==="1"?sn:void 0}),o={worker:a,busy:!1,dead:!1,jobs:[]};a.on("message",(f)=>{if(this.diag){if(o.dispatchStartedAt!==void 0){let b=performance.now()-o.dispatchStartedAt;this.diag.workerBatchCount++,this.diag.workerBatchMs+=b,this.diag.workerBatchMaxMs=Math.max(this.diag.workerBatchMaxMs,b),o.dispatchStartedAt=void 0}let u=f.__diag;if(u)this.diag.workerFiles+=u.files??0,this.diag.workerJsFiles+=u.jsFiles??0,this.diag.workerNativeFiles+=u.nativeFiles??0,this.diag.workerOverwrites+=u.overwrites??0,this.diag.workerUnlinks+=u.unlinks??0,this.diag.workerChmods+=u.chmods??0,this.diag.workerFutimens+=u.futimens??0,this.diag.workerCreateMs+=u.createMs??0,this.diag.workerWriteMs+=u.writeMs??0,this.diag.workerMetaMs+=u.metaMs??0,this.diag.workerCloseMs+=u.closeMs??0}let d=o.jobs;o.jobs=[],o.busy=!1;for(let u=0;u<d.length;u++){let b=f[u];d[u].onDone(b===void 0?void 0:Error(b)),this.pending--,this.pendingBytes-=d[u].job.size}this.wakeCapacity(),this.dispatch()});let c=(f)=>{o.dead=!0;for(let d of o.jobs)d.onDone(f),this.pending--,this.pendingBytes-=d.job.size;if(o.jobs=[],o.busy=!1,!this.available)this.failQueued(f);this.wakeCapacity(),this.dispatch()};a.on("error",c),a.on("exit",()=>c(Error("write worker exited"))),this.workers.push(o)}catch{break}}get available(){return!this.closed&&this.workers.some((e)=>!e.dead)}enqueue(e,t){if(!this.available){t(Error("write pool unavailable"));return}if(!this.hasCapacity(e.size))return this.waitForCapacity(e,t);if(this.pending++,this.pendingBytes+=e.size,this.queue.push({job:e,onDone:t}),this.diag)this.diag.enqueuedJobs++,this.diag.queueDepthMax=Math.max(this.diag.queueDepthMax,this.queue.length),this.diag.pendingMax=Math.max(this.diag.pendingMax,this.pending);this.dispatch()}hasCapacity(e){if(this.pending>=this.maxPending)return!1;return this.pending===0||this.pendingBytes+e<=this.maxPendingBytes}async waitForCapacity(e,t){while(this.available&&!this.hasCapacity(e.size))if(this.diag){let n=performance.now();this.diag.capacityWaits++,await new Promise((r)=>this.capacityWaiters.push({size:e.size,resolve:r})),this.diag.capacityWaitMs+=performance.now()-n}else await new Promise((n)=>this.capacityWaiters.push({size:e.size,resolve:n}));return this.enqueue(e,t)}wakeCapacity(){while(this.capacityWaiters.length>0&&this.hasCapacity(this.capacityWaiters[0].size))this.capacityWaiters.shift().resolve()}dispatch(){if(this.closed)return;for(let e of this.workers){if(e.busy||e.dead)continue;if(this.queue.length===0)return;let t=Math.min(this.batchSize,this.queue.length),n=0;for(let i=0;i<t;i++){let s=this.queue[i].job.size;if(i&&n+s>gr){t=i;break}n+=s}if(process.platform==="linux"&&t<this.queue.length){let i=this.queue[t].job.path,s=i.slice(0,i.lastIndexOf("/")+1),a=t;while(a>t/2&&this.queue[a-1].job.path.startsWith(s))a--;if(a>t/2)t=a}let r=this.queue.splice(0,t);if(e.busy=!0,e.jobs=r,this.diag)this.diag.dispatchBatches++,e.dispatchStartedAt=performance.now();try{let i=fn(r.map((s)=>s.job));if(this.diag){let s=performance.now();e.worker.postMessage(i,[i]),this.diag.postMessageMs+=performance.now()-s}else e.worker.postMessage(i,[i])}catch(i){if(this.diag)e.dispatchStartedAt=void 0;e.busy=!1,e.jobs=[];for(let s of r)s.onDone(i),this.pending--,this.pendingBytes-=s.job.size;this.wakeCapacity()}}}failQueued(e){for(let t of this.queue.splice(0))t.onDone(e),this.pending--,this.pendingBytes-=t.job.size}async close(){let e=this.diag?performance.now():0;if(this.closed=!0,this.failQueued(Error("write pool closed")),this.wakeCapacity(),await Promise.allSettled(this.workers.map((t)=>t.worker.terminate())),this.diag)this.diag.closeWaitMs=performance.now()-e;this.workers.length=0}}var mt=new Map,wn=!1;function pt(e){if(!wn)wn=!0,process.on("exit",()=>{for(let[r,i]of mt)process.stderr.write(`leaked FileHandle fd=${r}
${i}
`)});let t=e.fd;mt.set(t,Error(`opened fd ${t}`).stack??"");let n=e.close.bind(e);return e.close=async()=>(mt.delete(t),n()),e}var Rr=16777216,$e=Promise.resolve(),kn=64,Nr=128,bn=4e4,Or=1048576,Ve=4194304,Fr=4194304,Pr=/(?:^|\/)\.{1,2}(?:\/|$)|^\/|\/\/|\/$|\0/,gt=X.O_NOFOLLOW??0,Br=8,Dr="/usr/bin/chattr";function Ir(e,t){if(process.platform!=="linux")return{status:null,error:Error("chattr is only available on Linux")};let n=kr(e,t,{stdio:"ignore",windowsHide:!0});return{status:n.status,error:n.error}}function Le(){return process.platform==="win32"}function Ur(e){let t=e.replace(/\//g,"\\");if(/^(\\\\[?.]\\)/.test(t)||t.includes("\\\\.\\"))return"Unsafe Windows device path";let n=t.split("\\");for(let r=0;r<n.length;r++){let i=n[r];if(!i||i==="."||i==="..")continue;if(i.endsWith(".")||i.endsWith(" "))return"Unsafe Windows path component";let s=r===0&&/^[a-zA-Z]:$/.test(i);if(!s&&i.includes(":"))return"Unsafe Windows path component";if(s)continue;let a=i.split(".")[0].toLowerCase();if(/^(con|prn|aux|nul|com[1-9]|lpt[1-9])$/.test(a))return"Reserved Windows device name"}return}function Wr(e){let t=w.resolve(e);if(Le())t=t.toLowerCase();return t}function P(e,t){let n=e,r=t;if(Le())n=n.toLowerCase(),r=r.toLowerCase();if(n===r)return!0;let i=r.endsWith(w.sep)?r:`${r}${w.sep}`;return n.startsWith(i)}class yt{destination;allowedRoots;concurrency;maxBuffered;umask;signal;onEntry;onWarning;deferDirectoryMetadata;blockedSymlinks;fastTar;onDeferredHardlink;state="header";remainder=Buffer.alloc(0);parsedBytes=0;currentFile;remainingData=0;remainingPadding=0;fileWritten=0;meta;pendingPax;globalPax=new Map;pendingLongName;pendingLongLink;activeFiles=0;pendingFiles=0;completedFiles=0;gcEvery=Math.max(0,parseInt(process.env.FAST_CACHE_GC_EVERY??"10000",10));bufferedBytes=0;slotWaiters=[];bufferWaiters=[];drainWaiters=[];firstError;dirSafe=new Set;lastDir="";lastDirSync="";dirPromises=new Map;symlinkParents=new Set;canonicalRootsPromise;canonicalRootsSyncCache;syncLimit;writeWorkers;writeWorkersAuto;wide=!1;archiveBytes;smallFiles=0;writePool;pendingHardlinks=[];pendingHardlinkTargets=new Map;hardlinkConcurrency;hardlinkSourceMs=0;hardlinkSafetyMs=0;hardlinkTargetPrepMs=0;hardlinkLinkMs=0;finishWriterWaitMs=0;finishHardlinkMs=0;finishDirMetaMs=0;openHandles=0;dirMeta=new Map;inlineJobs=[];inlineNative;inlineNativeChecked=!1;inlineFiles=0;inlineBytes=0;inlineHostCache;noatimeRoots;noatimeSpawn;onDirectoryCreated;noatimeCalls=0;noatimeWarned=!1;onFirstFileStart;onFirstFileOpen;firstFileStarted=!1;firstFileOpened=!1;stats={entries:0,files:0,directories:0,symlinks:0,hardlinks:0,skipped:0,fileBytes:0,maxBufferedBytes:0,maxActiveFiles:0,inlineNativeFiles:0,noatimeRoots:0};constructor(e){this.destination=w.resolve(e.destination);let t=[this.destination,...e.allowedRoots??[]].map(Wr);this.allowedRoots=[...new Set(t)],this.concurrency=Math.max(1,e.concurrency??64),this.maxBuffered=Math.max(1048576,e.maxBufferedBytes??134217728),this.umask=e.umask??process.umask(),this.signal=e.signal,this.onEntry=e.onEntry,this.onWarning=e.onWarning,this.deferDirectoryMetadata=e.deferDirectoryMetadata===!0,this.blockedSymlinks=(e.blockedSymlinks??[]).map((c)=>w.isAbsolute(c)?w.normalize(c):w.resolve(this.destination,c)),this.fastTar=e.fastTar===!0,this.onDeferredHardlink=e.onDeferredHardlink;let n=parseInt(process.env.FAST_CACHE_HARDLINK_CONCURRENCY??"",10);this.hardlinkConcurrency=Number.isFinite(n)&&n>0?Math.min(64,Math.floor(n)):Math.min(32,this.concurrency);let r=e.noatimeRoots;this.noatimeRoots=r&&r.length>0?new Set(r.map((c)=>w.resolve(c))):void 0,this.noatimeSpawn=e.noatimeSpawn??Ir,this.onDirectoryCreated=e.onDirectoryCreated,this.onFirstFileStart=e.onFirstFileStart,this.onFirstFileOpen=e.onFirstFileOpen;let i=process.platform==="win32"?4:process.platform==="darwin"?4:process.platform==="linux"?2:0,s=process.env.FAST_CACHE_WRITE_WORKERS;this.writeWorkersAuto=s===void 0||s==="auto";let a=Math.max(0,parseInt(s&&s!=="auto"?s:String(i),10));this.writeWorkers=a;let o=process.env.FAST_CACHE_SYNC_EXTRACT_LIMIT;this.syncLimit=o!==void 0?Math.max(0,parseInt(o,10)):a>0?262144:0}checkAllowedResolved(e,t){if(e.includes("\x00"))throw new y(`Tar entry contains a NUL byte: ${JSON.stringify(t)}`);if(Le()){if(/^[a-zA-Z]:/.test(t)||t.startsWith("//")||t.startsWith("\\\\")){if(!this.allowedRoots.some((n)=>P(e,n)))throw new y(`Tar entry escapes allowed roots: ${t}`)}}if(!this.allowedRoots.some((n)=>P(e,n)))throw new y(`Tar entry escapes allowed roots: ${t}`)}resolveEntryTarget(e){if(!e)throw new y("Tar entry has an empty name");if(Le()){let n=Ur(e);if(n)throw new y(`${n}: ${e}`)}let t;if(w.sep==="/"&&this.destination!=="/"&&!Pr.test(e))t=`${this.destination}/${e}`;else{let n=Le()?e.replace(/\//g,"\\"):e;t=w.isAbsolute(n)?w.normalize(n):w.resolve(this.destination,n),this.checkAllowedResolved(t,e)}for(let n of this.blockedSymlinks)if(t!==n&&P(t,n))throw new y(`Tar entry is below an archive symlink: ${e}`);return t}isBoundaryOrAncestor(e){if(P(this.destination,e))return!0;for(let t of this.allowedRoots)if(P(t,e))return!0;return!1}get openFileHandles(){return this.openHandles}setFastTar(e){this.fastTar=e,this.refreshWide()}setArchiveBytes(e){this.archiveBytes=e,this.refreshWide()}adaptiveLargeFramed(){return this.writeWorkersAuto&&this.fastTar&&this.archiveBytes!==void 0&&this.archiveBytes>=Fr&&process.platform==="linux"&&process.arch==="x64"&&typeof Bun<"u"&&Tr()>=4}refreshWide(){this.wide=this.adaptiveLargeFramed()}workerCount(){if(!this.adaptiveLargeFramed())return this.writeWorkers;return Math.max(this.writeWorkers,4)}canonicalRoots(){return this.canonicalRootsPromise??=(async()=>{let e=[];for(let t of this.allowedRoots)try{e.push(await ht(t))}catch{e.push(t)}return e})(),this.canonicalRootsPromise}canonicalRootsSync(){if(!this.canonicalRootsSyncCache){let e=[];for(let t of this.allowedRoots)try{e.push(gn(t))}catch{e.push(t)}this.canonicalRootsSyncCache=e}return this.canonicalRootsSyncCache}ensureParentSync(e){if(!this.wide||w.sep!=="/"){this.ensureDirSync(w.dirname(e));return}let t=e.lastIndexOf("/");if(t<=0){this.ensureDirSync(w.dirname(e));return}let n=e.slice(0,t);if(this.hasSymlinkAncestor(n))throw new y(`Refusing to write through archive-created symlink: ${n}`);if(n===this.lastDirSync)return;if(this.dirSafe.has(n)){this.lastDirSync=n;return}this.ensureDirSync(n)}hasSymlinkAncestor(e){if(this.symlinkParents.size===0)return!1;for(let t of this.symlinkParents)if(P(e,t))return!0;return!1}invalidateDirectoryState(e){let t=w.resolve(e),n=(r)=>{let i=w.resolve(r);return i===t||P(i,t)};for(let r of[...this.dirSafe])if(n(r))this.dirSafe.delete(r);if(this.lastDirSync&&n(this.lastDirSync))this.lastDirSync="";if(this.lastDir&&n(this.lastDir))this.lastDir="";for(let r of[...this.dirPromises.keys()])if(n(r))this.dirPromises.delete(r);for(let r of[...this.dirMeta.keys()])if(n(r))this.dirMeta.delete(r)}async drainPendingFiles(){this.flushInline();while(this.pendingFiles>0)await new Promise((e)=>this.drainWaiters.push(e))}maybeApplyNoatime(e){if(!this.noatimeRoots?.has(e))return;if(this.noatimeCalls>=Br)return;this.noatimeCalls++;let t;try{t=this.noatimeSpawn(Dr,["+A",e])}catch(n){t={status:null,error:n}}if(t.error||t.status!==0){if(!this.noatimeWarned){this.noatimeWarned=!0;let n=t.error?.message??`chattr exited with ${t.status}`;this.onWarning?.(`Could not set no-atime on ${e}: ${n}`)}return}this.stats.noatimeRoots++}notifyDirectoryCreated(e){if(!this.onDirectoryCreated)return;try{this.onDirectoryCreated(e)}catch{}}ensureDirSync(e){if(e===this.lastDirSync&&!this.hasSymlinkAncestor(w.resolve(e)))return;let t=w.resolve(e);if(t===w.parse(t).root){this.dirSafe.add(t),this.lastDirSync=e;return}if(this.hasSymlinkAncestor(t))throw new y(`Refusing to write through archive-created symlink: ${t}`);if(this.dirSafe.has(t)){this.lastDirSync=e;return}let n=w.dirname(t);if(n!==t)this.ensureDirSync(n);try{vr(t),this.dirSafe.add(t),this.lastDirSync=e,this.maybeApplyNoatime(t),this.notifyDirectoryCreated(t);return}catch(i){if(i.code!=="EEXIST")throw i}let r=ut(t);if(r.isSymbolicLink()){if(!this.isBoundaryOrAncestor(t)){let i=gn(t);if(!this.canonicalRootsSync().some((s)=>P(i,s)))throw new y(`Directory symlink points outside allowed roots: ${t}`)}}else if(!r.isDirectory())throw new y(`Expected a directory at ${t}`);this.dirSafe.add(t),this.lastDirSync=e}async ensureDir(e){if(e===this.lastDir&&!this.hasSymlinkAncestor(w.resolve(e)))return;let t=w.resolve(e);if(t===w.parse(t).root){this.dirSafe.add(t),this.lastDir=e;return}if(this.hasSymlinkAncestor(t))throw new y(`Refusing to write through archive-created symlink: ${t}`);if(this.dirSafe.has(t)){this.lastDir=e;return}let n=this.dirPromises.get(t);if(n)return n;let r=w.dirname(t),i=(async()=>{if(r!==t)await this.ensureDir(r);try{await Lr(t),this.dirSafe.add(t),this.lastDir=e,this.maybeApplyNoatime(t),this.notifyDirectoryCreated(t);return}catch(a){if(a.code!=="EEXIST")throw a}let s=await he(t);if(s.isSymbolicLink()){if(!this.isBoundaryOrAncestor(t)){let a=await ht(t);if(!(await this.canonicalRoots()).some((c)=>P(a,c)))throw new y(`Directory symlink points outside allowed roots: ${t}`)}}else if(!s.isDirectory())throw new y(`Expected a directory at ${t}`);this.dirSafe.add(t),this.lastDir=e})();this.dirPromises.set(t,i);try{await i}finally{this.dirPromises.delete(t)}}async acquireSlot(){while(this.activeFiles>=this.concurrency)await new Promise((e)=>this.slotWaiters.push(e));if(this.activeFiles++,this.activeFiles>this.stats.maxActiveFiles)this.stats.maxActiveFiles=this.activeFiles}releaseSlot(){this.activeFiles--,this.slotWaiters.shift()?.()}async throttle(){while(this.bufferedBytes>this.maxBuffered)await new Promise((e)=>this.bufferWaiters.push(e))}notifyWrite(e){if(this.bufferedBytes-=e,this.bufferedBytes>this.stats.maxBufferedBytes)this.stats.maxBufferedBytes=this.bufferedBytes;if(this.bufferedBytes<=this.maxBuffered){let t=this.bufferWaiters.splice(0);for(let n of t)n()}}fail(e){if(!this.firstError)this.firstError=e}pendingFileDone(){if(this.pendingFiles--,this.completedFiles++,this.gcEvery>0&&this.completedFiles%this.gcEvery===0&&typeof globalThis.Bun?.gc==="function")globalThis.Bun.gc(!0);if(this.pendingFiles===0){let e=this.drainWaiters.splice(0);for(let t of e)t()}}startFile(e,t){if(this.supersedePendingHardlinks(t),!this.firstFileStarted)this.firstFileStarted=!0,this.onFirstFileStart?.();let n=(e.mode||420)&~this.umask,r={target:t,mode:n,mtime:e.mtime,size:e.size,chunks:[],buffered:0,written:0,needsChmod:!1,done:!1,sync:!1,ready:$e,flushing:$e};this.currentFile=r,this.fileWritten=0,this.remainingData=e.size,this.remainingPadding=(S-e.size%S)%S,this.pendingFiles++;let i=this.syncLimit>0&&e.size<=this.syncLimit;if(r.sync=i,i)return;let s=(async()=>{await this.ensureDir(w.dirname(t)),await this.acquireSlot();let a=X.O_WRONLY|X.O_CREAT|X.O_EXCL|gt;try{try{if(r.handle=pt(await ft(t,a,n)),this.openHandles++,!this.firstFileOpened)this.firstFileOpened=!0,this.onFirstFileOpen?.()}catch(o){let c=o.code;if(c==="EEXIST"||c==="ELOOP"){let f=await he(t).catch(()=>{return});if(f?.isDirectory()&&!f.isSymbolicLink())throw new y(`Cannot replace directory with file: ${t}`);if(f){if(await Ae(t),this.invalidateDirectoryState(t),r.handle=pt(await ft(t,a,n)),this.openHandles++,!this.firstFileOpened)this.firstFileOpened=!0,this.onFirstFileOpen?.()}else if(r.handle=pt(await ft(t,a,n)),this.openHandles++,!this.firstFileOpened)this.firstFileOpened=!0,this.onFirstFileOpen?.()}else throw o}if((n&3584)!==0)r.needsChmod=!0}catch(o){throw this.fail(o),this.releaseSlot(),this.pendingFileDone(),o}})();r.ready=s,s.catch(()=>{})}async flushJob(e){if(e.chunks.length===0)return;if(await e.ready,!e.handle)throw new y(`Failed to open ${e.target}`);let t=e.chunks;e.chunks=[];let n=e.buffered;e.buffered=0;try{if(t.length===1){let r=t[0];await e.handle.write(r,0,r.byteLength,null)}else{let r=e.handle;if(typeof r.writev==="function")await r.writev(t);else for(let i of t)await e.handle.write(i,0,i.byteLength,null)}}finally{this.notifyWrite(n)}}writeData(e){let t=this.currentFile;if(!t)throw new y("Tar data appeared without a file header");if(t.sync){t.chunks.push(e),t.buffered+=e.byteLength,t.written+=e.byteLength;return}return this.writeDataAsync(t,e)}async writeDataAsync(e,t){if(e.chunks.push(t),e.buffered+=t.byteLength,e.written+=t.byteLength,this.bufferedBytes+=t.byteLength,this.bufferedBytes>this.stats.maxBufferedBytes)this.stats.maxBufferedBytes=this.bufferedBytes;if(e.buffered>=4194304)e.flushing=e.flushing.then(()=>this.flushJob(e)),await e.flushing;if(this.bufferedBytes>this.maxBuffered)await this.throttle()}endFileData(){let e=this.currentFile;if(!e)return;if(this.currentFile=void 0,e.sync){if(e.written!==e.size){this.fail(new y(`Truncated data for ${e.target}: expected ${e.size}, got ${e.written}`)),this.pendingFileDone();return}if(this.writePool?.available){e.done=!0;try{return this.ensureParentSync(e.target),this.writePool.enqueue({path:e.target,chunks:e.chunks,size:e.size,mode:e.mode,mtime:e.mtime},this.workerDone)?.catch(this.workerDone)}catch(n){this.fail(n),this.pendingFileDone()}return}try{this.finishSyncFile(e)}catch(n){this.fail(n)}finally{this.pendingFileDone()}return}let t=(async()=>{await e.ready;try{if(await e.flushing,await this.flushJob(e),e.written!==e.size)throw new y(`Truncated data for ${e.target}: expected ${e.size}, got ${e.written}`);if(e.handle){if(e.needsChmod)await e.handle.chmod(e.mode);let n=e.mtime<0?new Date(e.mtime*1e3):e.mtime;await e.handle.utimes(n,n)}}finally{if(e.handle){let n=e.handle;e.handle=void 0,await n.close().catch(()=>{return}),this.openHandles--}}})().catch((n)=>{this.fail(n)}).finally(()=>{this.releaseSlot(),this.pendingFileDone()})}workerDone=(e)=>{if(e)this.fail(e);this.pendingFileDone()};finishSyncFile(e){if(e.done)return;if(e.done=!0,e.written!==e.size)throw new y(`Truncated data for ${e.target}: expected ${e.size}, got ${e.written}`);this.ensureParentSync(e.target);let t=X.O_WRONLY|X.O_CREAT|X.O_EXCL|gt,n,r=!1;try{try{n=He(e.target,t,e.mode)}catch(i){let s=i.code;if(s!=="EEXIST"&&s!=="ELOOP")throw i;let a=(()=>{try{return ut(e.target)}catch{return}})();if(a?.isDirectory()&&!a.isSymbolicLink())throw new y(`Cannot replace directory with file: ${e.target}`);if(a)Er(e.target),this.invalidateDirectoryState(e.target),n=He(e.target,t,e.mode);else n=He(e.target,t,e.mode)}if(!this.firstFileOpened)this.firstFileOpened=!0,this.onFirstFileOpen?.();if((e.mode&3584)!==0)r=!0;try{if(e.chunks.length===1)yn(n,e.chunks[0]);else if(e.chunks.length>1)try{_r(n,e.chunks)}catch(s){let a=s.code;if(a!=="ENOSYS"&&a!=="EINVAL"&&a!=="ENOTSUP")throw s;for(let o of e.chunks)yn(n,o)}if(r)mn(n,e.mode);let i=e.mtime<0?new Date(e.mtime*1e3):e.mtime;pn(n,i,i)}finally{hn(n)}}catch(i){throw i}}inlineHost(){if(this.inlineHostCache===void 0)this.inlineHostCache=process.platform==="linux"&&process.arch==="x64"&&typeof Bun<"u"&&/intel/i.test(Mr()[0]?.model??"");return this.inlineHostCache}inlineEligible(){if(!this.fastTar||this.inlineFiles>=bn)return!1;let e=this.archiveBytes;if(e===void 0||e<=0||e>Or)return!1;if(!this.writeWorkersAuto||this.syncLimit<=0)return!1;return this.inlineHost()}inlineNativeReady(){if(!this.inlineNativeChecked)this.inlineNativeChecked=!0,this.inlineNative=ln();return this.inlineNative!==void 0}inlineEntry(e){return!this.onEntry&&e<=Ve&&this.inlineEligible()&&this.inlineNativeReady()}enqueueInline(e){if(this.inlineBytes>0&&this.inlineBytes+e.size>Ve)this.flushInline();if(this.inlineJobs.push(e),this.inlineBytes+=e.size,this.inlineFiles++,this.inlineBytes>=Ve||this.inlineJobs.length>=Nr||this.inlineFiles>=bn)this.flushInline()}finishInlineJob(e,t){this.finishSyncFile({target:e.path,mode:e.mode,mtime:e.mtime,size:e.size,chunks:[t],buffered:t.byteLength,written:e.size,needsChmod:!1,done:!1,sync:!0,ready:$e,flushing:$e})}flushInline(){let e=this.inlineJobs;if(e.length===0)return;this.inlineJobs=[],this.inlineBytes=0;let t;try{t=un(this.inlineNative,e)}catch(r){for(let i=0;i<e.length;i++)this.fail(r),this.pendingFileDone();return}if(t.status!==void 0&&t.status<0){let r=Error(`Invalid write batch layout (${t.status})`);for(let i=0;i<e.length;i++)this.fail(r),this.pendingFileDone();return}let n=t.dataOffset;for(let r=0;r<e.length;r++){let i=e[r],s=t.buffer.subarray(n,n+i.size);n+=i.size;let a=t.status===void 0?1:t.results[r];if(a===0){this.stats.inlineNativeFiles++,this.pendingFileDone();continue}if(a<0){this.fail(Error(`Cannot write ${i.path} (errno ${-a})`)),this.pendingFileDone();continue}try{this.finishInlineJob(i,s)}catch(o){this.fail(o)}this.pendingFileDone()}}async handleDirectory(e,t){if(this.supersedePendingHardlinks(t),this.syncLimit>0)this.ensureDirSync(t);else await this.ensureDir(t);if(this.stats.directories++,!this.deferDirectoryMetadata)this.dirMeta.set(t,{mode:e.mode,mtime:e.mtime})}async handleSymlink(e,t){if(this.supersedePendingHardlinks(t),await this.ensureDir(w.dirname(t)),await this.drainPendingFiles(),this.isBoundaryOrAncestor(t))throw new y(`Cannot replace a trusted path boundary with symlink: ${t}`);try{let n=await he(t);if(n.isDirectory()&&!n.isSymbolicLink())throw new y(`Cannot replace directory with symlink: ${t}`);await Ae(t),this.invalidateDirectoryState(t)}catch(n){if(n.code!=="ENOENT")throw n}await xr(e.linkname,t);try{await Ar(t,e.mtime,e.mtime)}catch(n){let r=n.code;if(r!=="ENOSYS"&&r!=="EPERM"&&r!=="ENOTSUP")throw n}this.invalidateDirectoryState(t),this.symlinkParents.add(t),this.stats.symlinks++}async handleHardlink(e,t){let n=this.resolveEntryTarget(e.linkname);await this.ensureDir(w.dirname(t));let r={target:t,linkTarget:n,rank:this.pendingHardlinks.length,superseded:!1};this.pendingHardlinks.push(r);let i=this.pendingHardlinkTargets.get(t);if(i)i.push(r);else this.pendingHardlinkTargets.set(t,[r]);this.stats.hardlinks++}supersedePendingHardlinks(e){let t=this.pendingHardlinkTargets.get(e);if(!t)return;for(let n of t)n.superseded=!0;this.pendingHardlinkTargets.delete(e)}async handleEntry(e){if(this.stats.entries++,this.onEntry?.(e),!this.fastTar&&e.sparse)throw new y(`Sparse tar entries are not supported: ${e.name}`);if(e.type==="pax"||e.type==="globalPax"||e.type==="longname"||e.type==="longlink")return;let t;try{t=this.resolveEntryTarget(e.name)}catch(n){throw n}switch(e.type){case"dir":await this.handleDirectory(e,t);return;case"symlink":await this.handleSymlink(e,t);return;case"hardlink":await this.handleHardlink(e,t);return;case"fifo":case"char":case"block":this.stats.skipped++,this.onWarning?.(`Skipping special file in cache archive: ${e.name}`);return;case"file":this.startFile(e,t),this.stats.files++;return}}beginMeta(e){if(e.size>Rr)throw new y(`Tar metadata entry is too large (${e.size} bytes)`);if(this.meta={entry:e,remaining:e.size,padding:(S-e.size%S)%S,chunks:[],collected:0},this.state=e.size===0?"header":"meta",e.size===0)this.applyMeta()}applyMeta(){let e=this.meta;if(!e)return;this.meta=void 0;let t=Buffer.concat(e.chunks,e.collected);switch(e.entry.type){case"globalPax":{for(let[n,r]of ot(t))this.globalPax.set(n,r);break}case"pax":{let n=new Map(this.globalPax);for(let[r,i]of ot(t))n.set(r,i);this.pendingPax=n;break}case"longname":this.pendingLongName=t.toString("utf8").replace(/\0.*$/s,"");break;case"longlink":this.pendingLongLink=t.toString("utf8").replace(/\0.*$/s,"");break}}consumeMeta(e){let t=this.meta,n=Math.min(t.remaining,e.byteLength);if(n>0)t.chunks.push(Buffer.from(e.subarray(0,n))),t.collected+=n,t.remaining-=n;if(t.remaining===0)this.applyMeta(),this.remainingPadding=(S-t.collected%S)%S,this.state=this.remainingPadding>0?"padding":"header"}beginEntryFromHeader(e,t){let r=tn(e,this.parsedBytes-S,!this.fastTar).entry;if(this.fastTar){if(r.type==="globalPax"||r.type==="longname"||r.type==="longlink")throw new y(`Fast archive contains unsupported metadata entry: ${r.type}`)}if(r.type==="pax"||r.type==="globalPax"||r.type==="longname"||r.type==="longlink"){this.beginMeta(r);return}if(this.pendingLongName!==void 0)r.name=this.pendingLongName;if(this.pendingLongLink!==void 0)r.linkname=this.pendingLongLink;if(this.pendingPax)r=nn(r,this.pendingPax);if(this.pendingLongName=void 0,this.pendingLongLink=void 0,this.pendingPax=void 0,!this.fastTar&&r.type==="file"&&r.sparse)throw new y(`Sparse tar entries are not supported: ${r.name}`);if(this.remainingData=r.size,this.fileWritten=0,this.remainingPadding=(S-r.size%S)%S,r.type==="file"){this.startFile(r,this.resolveEntryTarget(r.name));let i=t-r.size-this.remainingPadding;if(!this.inlineEntry(r.size)&&!this.writePool&&this.writeWorkers>0&&this.currentFile?.sync&&(this.fastTar||++this.smallFiles>kn||i>kn*1024))this.writePool=new lt(this.workerCount(),this.wide?{wide:!0}:void 0);if(this.stats.entries++,this.onEntry?.(r),this.stats.files++,this.state=r.size>0?"data":"padding",r.size===0)return this.endFileData()}else return this.state="padding",this.handleEntry(r)}async write(e){if(this.firstError)throw this.firstError;if(this.state==="done")return;this.signal?.throwIfAborted();try{let t=Buffer.isBuffer(e)?e:Buffer.from(e.buffer,e.byteOffset,e.byteLength),n=0;if(this.remainder.length>0){let r=S-this.remainder.length;if(t.length<r){this.remainder=Buffer.concat([this.remainder,t]);return}let i=Buffer.concat([this.remainder,t.subarray(0,r)]);if(this.remainder=Buffer.alloc(0),n=r,this.parsedBytes+=S,at(i)){this.state="done";return}if(this.inlineJobs.length>0)this.flushInline();let s=this.beginEntryFromHeader(i,t.length-n);if(s)await s}while(n<t.length){if(this.firstError)throw this.firstError;switch(this.state){case"header":{if(t.length-n<S){this.remainder=Buffer.from(t.subarray(n)),n=t.length;break}let i=!this.onEntry&&this.inlineEligible()&&this.inlineNativeReady();if(this.fastTar&&!this.onEntry&&!this.pendingPax&&(i||this.writePool?.available)&&t[n+156]===48&&!t[n+345]){let o=W(t,n+124,12),c=n+S+Math.ceil(o/S)*S,f=i&&o<=Ve;if(o>=0&&o<=this.syncLimit&&c<=t.length&&(f||this.writePool?.available)){let d=t.indexOf(0,n),u=t.toString("utf8",n,d<0?n+100:Math.min(n+100,d)),b=this.resolveEntryTarget(u);this.ensureParentSync(b);let l=W(t,n+100,8)&4095||420,E=W(t,n+136,12),v=t.subarray(n+S,n+S+o);if(this.stats.entries++,this.stats.files++,this.stats.fileBytes+=o,this.parsedBytes+=S,this.pendingFiles++,n=c,f){this.enqueueInline({path:b,chunks:[v],size:o,mode:l&~this.umask,mtime:E});break}let p=this.writePool.enqueue({path:b,chunks:[v],size:o,mode:l&~this.umask,mtime:E},this.workerDone);if(p)await p.catch(this.workerDone);break}}let s=t.subarray(n,n+S);if(n+=S,this.parsedBytes+=S,at(s)){this.state="done";break}if(this.inlineJobs.length>0)this.flushInline();let a=this.beginEntryFromHeader(s,t.length-n);if(a)await a;break}case"meta":{let r=this.meta.remaining;this.consumeMeta(t.subarray(n));let i=r-(this.meta?.remaining??0);if(n+=i,i===0&&this.state==="meta")n=t.length;break}case"data":{let r=t.length-n,i=Math.min(r,this.remainingData);if(i>0){if(this.currentFile){let s=this.writeData(t.subarray(n,n+i));if(s)await s;this.stats.fileBytes+=i}this.remainingData-=i,this.fileWritten+=i,n+=i}if(this.bufferedBytes>this.maxBuffered)await this.throttle();if(this.remainingData===0){if(this.state=this.remainingPadding>0?"padding":"header",this.state==="header"){let s=this.endFileData();if(s)await s}}break}case"padding":{let r=Math.min(t.length-n,this.remainingPadding);if(n+=r,this.remainingPadding-=r,this.remainingPadding===0){if(this.state="header",this.currentFile){let i=this.endFileData();if(i)await i}}break}case"done":n=t.length;break}}if(this.remainder.length>0);}catch(t){throw await this.closeCurrentAndWait().catch(()=>{return}),t}}async closeCurrentAndWait(){if(this.flushInline(),this.currentFile)await this.endFileData();while(this.pendingFiles>0)await new Promise((e)=>this.drainWaiters.push(e));await this.writePool?.close()}async finish(){let e=this.remainder.length>0&&this.state!=="done",t=this.state==="data"&&this.remainingData>0,n=this.state==="padding"&&this.remainingPadding>0,r=this.state==="meta"&&this.meta&&this.meta.remaining>0;if(e||t||n||r){if(await this.closeCurrentAndWait(),e)throw new y(`Truncated tar header (${this.remainder.length} trailing bytes)`);if(t)throw new y(`Truncated tar data (${this.remainingData} bytes missing)`);if(n)throw new y(`Truncated tar padding (${this.remainingPadding} bytes missing)`);throw new y(`Truncated tar metadata (${this.meta?.remaining??0} bytes missing)`)}let i=performance.now();await this.closeCurrentAndWait(),this.finishWriterWaitMs=performance.now()-i;let s=performance.now();await this.resolveHardlinks(),this.finishHardlinkMs=performance.now()-s;let a=performance.now();if(this.applyDirectoryMetadata(),this.finishDirMetaMs=performance.now()-a,j())m("finishWriterWaitMs",this.finishWriterWaitMs),m("finishHardlinkMs",this.finishHardlinkMs),m("finishDirMetaMs",this.finishDirMetaMs),m("hardlinkSourceMs",this.hardlinkSourceMs),m("hardlinkSafetyMs",this.hardlinkSafetyMs),m("hardlinkTargetPrepMs",this.hardlinkTargetPrepMs),m("hardlinkLinkMs",this.hardlinkLinkMs),m("hardlinkCount",this.pendingHardlinks.length),m("hardlinkConcurrency",this.hardlinkConcurrency);if(this.firstError)throw this.firstError;return this.stats}async checkHardlinkSource(e){let t=performance.now();for(let a of[...this.blockedSymlinks,...this.symlinkParents])if(P(e,a))throw new y(`Hardlink target is below an archive symlink: ${e}`);let n;try{n=await ht(e)}catch(a){if(a.code==="ENOENT")return this.hardlinkSafetyMs+=performance.now()-t,{status:"missing"};throw a}if(!(await this.canonicalRoots()).some((a)=>P(n,a)))throw new y(`Hardlink target escapes allowed roots: ${e}`);this.hardlinkSafetyMs+=performance.now()-t;let i=performance.now(),s;try{s=await he(e,{bigint:!0})}catch(a){if(a.code==="ENOENT")return this.hardlinkSourceMs+=performance.now()-i,{status:"missing"};throw a}if(s.isSymbolicLink()||!s.isFile())throw new y(`Hardlink source is not a regular file: ${e}`);return this.hardlinkSourceMs+=performance.now()-i,{status:"ok",dev:s.dev,ino:s.ino,size:s.size}}hardlinkPathsConflict(e,t){return e===t||P(e,t)||P(t,e)}hardlinksConflict(e,t){return this.hardlinkPathsConflict(e.target,t.target)||this.hardlinkPathsConflict(e.target,t.linkTarget)||this.hardlinkPathsConflict(t.target,e.linkTarget)}async resolveOneHardlink(e,t){try{let n=t.get(e.target);if(n!==void 0&&n>e.rank)return{status:"superseded"};let r=await this.checkHardlinkSource(e.linkTarget);if(r.status==="missing")return{status:"missing"};let i=performance.now();await this.ensureDir(w.dirname(e.target));try{let o=await he(e.target);if(o.isDirectory()&&!o.isSymbolicLink())throw new y(`Cannot replace directory with hardlink: ${e.target}`);await Ae(e.target),this.invalidateDirectoryState(e.target)}catch(o){if(o.code!=="ENOENT")throw o}this.hardlinkTargetPrepMs+=performance.now()-i;let s=performance.now();await Cr(e.linkTarget,e.target);let a;try{a=await he(e.target,{bigint:!0})}catch(o){throw await Ae(e.target).catch(()=>{return}),o}if(a.isSymbolicLink()||!a.isFile()||a.dev!==r.dev||a.ino!==r.ino)throw await Ae(e.target).catch(()=>{return}),new y(`Hardlink source changed while linking: ${e.linkTarget}`);return this.hardlinkLinkMs+=performance.now()-s,t.set(e.target,e.rank),{status:"linked"}}catch(n){if(n.code==="ENOENT")return{status:"missing"};return{status:"error",error:n}}}async resolveHardlinks(){let e=new Map,t=this.pendingHardlinks.filter((r)=>!r.superseded),n=!0;while(t.length>0&&n){n=!1;let r=Array(t.length),i=[],s=0,a=-1,o,c=(d,u)=>{let b={index:d,item:u,promise:Promise.resolve()};b.promise=this.resolveOneHardlink(u,e).then((l)=>{if(r[d]=l,l.status==="error"){if(a<0||d<a)a=d,o=l.error}let E=i.indexOf(b);if(E>=0)i.splice(E,1)}),i.push(b)};try{while(s<t.length||i.length>0){while(s<t.length&&i.length<this.hardlinkConcurrency&&a<0){let d=t[s];if(i.some((u)=>this.hardlinksConflict(u.item,d)))break;c(s,d),s++}if(i.length===0)break;await Promise.race(i.map((d)=>d.promise))}}finally{if(i.length>0)await Promise.all(i.map((d)=>d.promise))}if(o)throw o;let f=[];for(let d=0;d<t.length;d++){let u=r[d];if(!u||u.status==="missing")f.push(t[d]);else if(u.status==="linked")n=!0}t=f}if(t.length>0){if(this.onDeferredHardlink){for(let r of t)this.onDeferredHardlink(r.target,r.linkTarget);return}throw new y(`Unresolved hardlink targets: ${t.map((r)=>r.target).join(", ")}`)}}applyDirectoryMetadata(){let e=[...this.dirMeta].sort((t,n)=>n[0].length-t[0].length);for(let[t,n]of e)try{let r=(n.mode||493)&~this.umask,i=new Date(n.mtime*1e3),s=ut(t);if(s.isSymbolicLink())continue;if(w.sep!=="/"||!s.isDirectory()){if(w.sep!=="/"){br(t,r),Sr(t,i,i);continue}throw new y(`Expected a directory at ${t}`)}let a=He(t,X.O_RDONLY|(X.O_DIRECTORY??0)|gt);try{mn(a,r),pn(a,i,i)}finally{hn(a)}}catch(r){if(r.code!=="ENOENT")throw r}}}import*as wt from"node:os";import*as A from"node:path";var zr=/[*?[]/;function Ke(){let e=process.env.GITHUB_WORKSPACE;return e?A.resolve(e):process.cwd()}function Hr(e){if(e==="~")return wt.homedir();if(e.startsWith("~/")||e.startsWith("~\\"))return A.join(wt.homedir(),e.slice(2));return e}function $r(e){let t=e.trim();if(!t)return t;t=Hr(t);let n=t.split(/[\\/]+/);for(let r=0;r<n.length;r++){if(n[r]==="..")throw new Y(`Invalid pattern '${e}'. Relative pathing '.' and '..' is not allowed.`);if(n[r]==="."&&r!==0)throw new Y(`Invalid pattern '${e}'. Relative pathing '.' and '..' is not allowed.`)}return t}function Vr(e){let t=e.trim(),n=!1;while(t.startsWith("!"))n=!n,t=t.slice(1).trim();return{negate:n,value:t}}function Kr(e,t){return A.isAbsolute(e)?A.normalize(e):A.resolve(t,e)}function Yr(e){return zr.test(e)}function Gr(e,t){let n=Kr($r(e),t),r=A.parse(n),s=n.slice(r.root.length).split(A.sep).filter(Boolean),a=[];for(let o of s){if(Yr(o))break;a.push(o)}return a.length>0?A.join(r.root,...a):r.root}function kt(e,t=Ke()){let n=new Set([A.resolve(t)]);for(let r of e){let{negate:i,value:s}=Vr(r);if(i||!s||s.startsWith("#"))continue;try{n.add(A.resolve(Gr(s,t)))}catch{}}return[...n]}import{closeSync as js,constants as vn,createReadStream as Xs,lstatSync as Zs,mkdtempSync as Qs,openSync as ea,opendirSync as ta,readFileSync as na,readdirSync as ra,readlinkSync as ia,readSync as sa,rmSync as aa}from"node:fs";import{createRequire as qr}from"node:module";var Hs=qr(import.meta.url);var da=process.platform==="darwin"?{2:"ENOENT",12:"ENOMEM",13:"EACCES",20:"ENOTDIR",22:"EINVAL",24:"EMFILE",55:"ENOBUFS",62:"ELOOP",63:"ENAMETOOLONG"}:{2:"ENOENT",12:"ENOMEM",13:"EACCES",20:"ENOTDIR",22:"EINVAL",24:"EMFILE",36:"ENAMETOOLONG",40:"ELOOP",105:"ENOBUFS"};var la=vn.O_RDONLY|(vn.O_NOFOLLOW??0);var bt=new Uint8Array([81,42,77,24,0,0,0,0]);function vt(e){return e.byteLength>=4&&e[0]===80&&e[1]===42&&e[2]===77&&e[3]===24}function En(e){return vt(e)||e.byteLength>=4&&e[0]===81&&e[1]===42&&e[2]===77&&e[3]===24}class Sn{buffer=Buffer.alloc(0);iterator;constructor(e,t){this.iterator=async function*(){if(e.byteLength>0)yield e;yield*t}()[Symbol.asyncIterator]()}async read(e){while(this.buffer.byteLength<e){let n=await this.iterator.next();if(n.done)throw Error(`Framed archive ended ${e-this.buffer.byteLength} bytes early`);this.buffer=Buffer.concat([this.buffer,Buffer.from(n.value)])}let t=this.buffer.subarray(0,e);return this.buffer=this.buffer.subarray(e),t}async*take(e){let t=e;while(t>0){if(this.buffer.byteLength===0){let r=await this.iterator.next();if(r.done)throw Error(`Framed archive ended ${t} bytes early`);this.buffer=Buffer.from(r.value)}let n=Math.min(t,this.buffer.byteLength);yield this.buffer.subarray(0,n),this.buffer=this.buffer.subarray(n),t-=n}}async drain(){this.buffer=Buffer.alloc(0);while(!(await this.iterator.next()).done);}}async function Xr(e){let t=await e.read(8),n=t.readUInt32LE(0);if(n<407710288||n>407710303)throw Error(`Expected a skippable frame, got magic 0x${n.toString(16)}`);let r=t.readUInt32LE(4);if(r>16777216)throw Error(`Framed archive metadata is too large: ${r} bytes`);let i=await e.read(r);return JSON.parse(i.toString("utf8"))}async function Zr(e,t){let n=We("zstd");if(!n)throw Error("Frame is not zstd compressed");let r=(async()=>{for await(let i of n)z("decompressed",i.byteLength),await t.write(i)})();r.catch((i)=>n.destroy(i));try{for await(let i of e)if(!n.write(i))await _e(n);n.end(),await r}catch(i){throw n.destroy(i),await r.catch(()=>{return}),i}}async function _n(e,t,n){let r=new Sn(e,t);while(!0){let i=await Xr(r);if(i.t==="f"){if(typeof i.n!=="number"||i.n<0)throw Error("Framed archive has an invalid frame length");await Zr(r.take(i.n),n);continue}if(i.t==="FCA")continue;await r.drain();return}}import{createHash as Qr}from"node:crypto";import{accessSync as ei,constants as ti,statSync as ni}from"node:fs";import*as Cn from"node:path";function ri(e){let t=globalThis.Bun?.CryptoHasher;if(t)try{return new t("sha256").update(e).digest("hex")}catch{}return Qr("sha256").update(e).digest("hex")}function Ye(e,t,n=!1,r=process.platform){let i=e.slice();if(t)i.push(t);if(r==="win32"&&!n)i.push("windows-only");return i.push(Jt),ri(i.join("|"))}function ii(e){let t=process.env.PATH??"",n=process.platform==="win32"?";":":",r=process.platform==="win32"?(process.env.PATHEXT??".EXE;.CMD;.BAT;.COM").split(";"):[""];for(let i of t.split(n)){if(!i)continue;for(let s of r){let a=Cn.join(i,`${e}${s}`);try{if(!ni(a).isFile())continue;if(process.platform!=="win32")ei(a,ti.X_OK);return a}catch{}}}return}function Et(){let e=(process.env.FAST_CACHE_COMPRESSION??"").trim().toLowerCase();if(e==="gzip")return"gzip";if(e==="zstd"||e==="zstd-without-long")return"zstd-without-long";let t=globalThis.Bun?.which;if(typeof t==="function")try{if(t("zstd"))return"zstd-without-long";return"gzip"}catch{}return ii("zstd")?"zstd-without-long":"gzip"}var si=[8,0,3,6,19,31,12,4,11,14,5,32,2,10,7,13,15,30,1,18,9,16,17],Ma=si.map((e)=>`productionresultssa${e}.blob.core.windows.net`);function An(e){return new Promise((t)=>setTimeout(t,e))}function St(e){return e===429||e===502||e===503||e===504||e>=500}var Ge={requests:0,retries:0,status429:0,status503:0};function ai(e,t){if(Ge.requests++,e===429)Ge.status429++;if(e===503)Ge.status503++;if(t)Ge.retries++}function Ln(e,t){return`${e.endsWith("/")?e:`${e}/`}${t}`}async function qe(e,t,n={}){let r=n.attempts??Xt,i=n.delayMs??Zt,s;for(let a=1;a<=r;a++){let o=new Headers(t.headers);if(o.set("User-Agent",Se),n.token)o.set("Authorization",`Bearer ${n.token}`);for(let[c,f]of Object.entries(n.headers??{}))o.set(c,f);try{let c=await fetch(e,{...t,headers:o,signal:n.signal});ai(c.status,!c.ok&&a<r&&St(c.status));let f=await c.text(),d;try{d=f?JSON.parse(f):{}}catch{d={}}if(c.ok)return{status:c.status,headers:c.headers,body:d,text:f};let u=d.message??d.msg??f??`Cache service responded with ${c.status}`;if(a<r&&St(c.status)){T(`HTTP ${c.status} from ${e}; retrying in ${i} ms`),await An(i),s=new O(u,c.status);continue}throw new O(u,c.status)}catch(c){if(c instanceof O&&!St(c.statusCode??0))throw c;if(s=c,a<r){T(`Request to ${e} failed: ${c.message}; retrying`),await An(i);continue}throw c}}throw s instanceof Error?s:Error(String(s))}function oi(e,t,n,r){return{async*[Symbol.asyncIterator](){let i=!1;try{while(!0){let s,a=new Promise((f,d)=>{s=setTimeout(()=>{n.abort(),d(Error(`Download made no progress for ${t} ms`))},t)}),o;try{o=await Promise.race([e.next(),a])}finally{if(s)clearTimeout(s)}if(o.done){i=!0;return}let c=o.value instanceof Uint8Array?o.value:new Uint8Array(o.value);if(c.byteLength===0)continue;r(c),yield c}}finally{if(!i){n.abort();try{await e.return?.()}catch{}}}}}}async function xe(e,t,n,r={}){let i=t.headers.get("content-length"),s=i?parseInt(i,10):void 0,a=t.body;if(!a)throw new O("Download response has no body",t.status);let o=a[Symbol.asyncIterator](),c=r.idleTimeoutMs??3e4,f=r.onChunk??(()=>{return}),d=0,u=new Uint8Array(0);while(u.byteLength<4){let l,E=new Promise((g,h)=>{l=setTimeout(()=>{n.abort(),h(Error(`Download made no progress for ${c} ms`))},c)}),v;try{v=await Promise.race([o.next(),E])}finally{if(l)clearTimeout(l)}if(v.done)break;let p=v.value instanceof Uint8Array?v.value:new Uint8Array(v.value);if(p.byteLength===0)continue;d+=p.byteLength,f(p),u=u.byteLength?Buffer.concat([u,p]):p}let b=oi(o,c,n,(l)=>{d+=l.byteLength,f(l)});if(u.byteLength>0)H("downloadFirstChunk");return{status:t.status,contentLength:s,first:u,rest:b,bytesRead:()=>d,url:e}}async function Je(e,t={}){let n=new AbortController,r=()=>n.abort();t.signal?.addEventListener("abort",r,{once:!0});let i=new Headers(t.headers);i.set("User-Agent",Se);let s;H("downloadRequestStart");try{s=await fetch(e,{method:"GET",headers:i,redirect:"follow",signal:n.signal})}catch(a){throw t.signal?.removeEventListener("abort",r),a}if(H("downloadResponseHeaders"),!s.ok){let a=await s.text().catch(()=>"");throw t.signal?.removeEventListener("abort",r),new O(a||`Download failed with ${s.status}`,s.status)}return xe(e,s,n,{idleTimeoutMs:t.idleTimeoutMs,onChunk:(a)=>z("download",a.byteLength)})}function ci(e){let t=De();if(!t)throw Error("Cache Service Url not found, unable to restore cache.");return Ln(t,`_apis/artifactcache/${e}`)}var di="application/json;api-version=6.0-preview.1",Mn={version:"v1",async getCacheEntry(e,t,n,r,i){let s=[e,...t],a=Ye(n,r,i),o=`cache?keys=${encodeURIComponent(s.join(","))}&version=${a}`,c=await qe(ci(o),{method:"GET"},{token:Ee(),headers:{Accept:di},attempts:2});if(c.status===204)return null;let f=c.body.archiveLocation;if(!f){let d=`Cache service responded with ${c.status}`;if(c.status===403&&c.text.includes("cache read denied:"))throw new O(c.text,c.status);throw Error(d)}return Oe(f),{cacheKey:c.body.cacheKey??"",archiveLocation:f,version:a}}};function ui(e){let t=De();if(!t)throw Error("Cache Service Url not found, unable to restore cache.");return new URL(`/twirp/${jt}/${e}`,t).href}async function fi(e,t){return(await qe(ui(e),{method:"POST",headers:{"Content-Type":"application/json",Accept:"application/json"},body:JSON.stringify(t)},{token:Ee(),attempts:5,delayMs:3e3})).body}var Rn={version:"v2",async getCacheEntry(e,t,n,r,i){let s=Ye(n,r,i),a={key:e,version:s};if(t.length>0)a.restore_keys=t;let o;try{o=await fi("GetCacheEntryDownloadURL",a)}catch(c){if(c instanceof O&&c.statusCode===403&&c.message.includes("cache read denied:"))throw c;throw c}if(!o.ok)return T(`Cache not found for version ${s} of keys: ${[e,...t].join(", ")}`),null;if(!o.signed_download_url)throw Error("Cache not found.");return Oe(o.signed_download_url),{cacheKey:o.matched_key||e,archiveLocation:o.signed_download_url,version:s}}};var Te=1048576,hi=256*Te,Fn=32;function Nn(e){let t=e?/^bytes\s+(\d+)-(\d+)\/(\d+)$/.exec(e.trim()):null;if(!t)throw Error("Range response has a missing or malformed Content-Range header");let n=Number(t[1]),r=Number(t[2]),i=Number(t[3]);if(!Number.isSafeInteger(n)||!Number.isSafeInteger(r)||!Number.isSafeInteger(i))throw Error("Range response has a non-numeric Content-Range header");if(r<n||i<=r)throw Error(`Range response has an invalid Content-Range ${n}-${r}/${i}`);return{start:n,end:r,total:i}}function mi(e,t,n,r){if(r>50)return Math.min(t,e+1);if(n>100&&n>r*2)return Math.max(2,e-1);return e}function pi(e){let t=Number(process.env.FAST_CACHE_RANGE_BLOCK_BYTES);if(Number.isInteger(t)&&t>=65536&&t<=128*Te)return t;return e>=8?8*Te:4*Te}function gi(e){if(e===void 0)return 1;let t=Number(e);return Number.isInteger(t)&&t>=1&&t<=Fn?t:1}function Pn(e=process.env,t=process.platform,n=typeof Bun<"u"){if(!n)return 1;let r=e.FAST_CACHE_DOWNLOAD_CONCURRENCY;if(r!==void 0)return gi(r);if(Ie(e,t))return 16;if(Kt(e,t))return 8;if(Yt(e,t))return 8;return 1}function Bn(e){try{let t=new URL(e);return t.protocol==="https:"&&t.hostname.endsWith(".blob.core.windows.net")}catch{return!1}}function On(e,t,n,r,i,s){let a={Range:`bytes=${t}-${n}`,"Accept-Encoding":"identity","User-Agent":Se};if(r)a["If-Match"]=r;let o=setTimeout(()=>i.abort(),s);return fetch(e,{method:"GET",headers:a,redirect:"follow",signal:i.signal}).finally(()=>clearTimeout(o))}async function Dn(e,t={}){let n=t.idleTimeoutMs??3e4,r=Math.min(Fn,Math.max(1,Math.floor(t.concurrency??1))),i=Math.max(1,Math.floor(t.blockBytes??pi(r))),s=(()=>{let k=Number(process.env.FAST_CACHE_RANGE_WINDOW_BYTES);if(Number.isInteger(k)&&k>=i&&k<=1024*Te)return k;return Math.min(hi,Math.max(i,r*i))})(),a=new AbortController,o=()=>a.abort();t.signal?.throwIfAborted(),t.signal?.addEventListener("abort",o,{once:!0});let c=0,f=(k)=>{c+=k.byteLength,z("download",k.byteLength)},d=async()=>(t.signal?.removeEventListener("abort",o),a.abort(),Je(e,{idleTimeoutMs:n,signal:t.signal})),u=j(),b=performance.now(),l=u?[]:null,E=(k,_)=>{if(!l)return;l[k]={index:k,..._}},v=()=>Math.round((performance.now()-b)*10)/10;H("downloadRequestStart");let p=await On(e,0,i-1,void 0,a,n);if(H("downloadResponseHeaders"),l)E(0,{bytes:0,startMs:0,headersMs:v(),firstChunkMs:null,bodyDoneMs:null,yieldMs:null,consumerWaitMs:null});if(p.status===200)return xe(e,p,a,{idleTimeoutMs:n,onChunk:f});if(p.status!==206)return d();let g;try{g=Nn(p.headers.get("content-range"))}catch(k){throw a.abort(),t.signal?.removeEventListener("abort",o),k}let h=g.total,C=Math.min(i,h)-1;if(g.start!==0||g.end!==C)throw a.abort(),t.signal?.removeEventListener("abort",o),Error(`Range response ${g.start}-${g.end} does not match 0-${C}/${h}`);let L=p.headers.get("content-length");if(L!==null&&Number(L)!==g.end-g.start+1)throw a.abort(),t.signal?.removeEventListener("abort",o),Error("Range response Content-Length does not match Content-Range");let Z=p.headers.get("etag");if(!Z||Z.startsWith("W/"))return d();let Ze=Math.ceil(h/i),B=C+1,G=(()=>{let k=h-B;if(k<=0||Ze>=r)return i;let _=Math.ceil(k/r),R=65536;return Math.max(R,Math.min(i,Math.ceil(_/R)*R))})(),me=B>=h?0:Math.ceil((h-B)/G),Q=Math.max(1,Math.min(r,me||1,Math.floor(s/G)||1)),D=new Map,pe=1,V,de=!1,Me=(k)=>{if(V!==void 0||de)return;let _=k===1?B:B+(k-1)*G,R=Math.min(_+G,h)-1,x=R-_+1;if(l)E(k,{bytes:x,startMs:v(),headersMs:null,bodyDoneMs:null,yieldMs:null,consumerWaitMs:null,consumerWaitStartMs:null});let q=(async()=>{let N=await On(e,_,R,Z,a,n);if(l&&l[k])l[k].headersMs=v();if(N.status===412)throw Error("ETag changed while downloading; range request rejected");if(N.status===200)throw Error("Server ignored the Range header on a subsequent request");if(N.status!==206)throw new O(`Range request failed with ${N.status}`,N.status);let ee=Nn(N.headers.get("content-range"));if(ee.start!==_||ee.end!==R)throw Error(`Range response ${ee.start}-${ee.end} does not match requested ${_}-${R}`);if(ee.total!==h)throw Error(`Range response total ${ee.total} does not match ${h}`);if(N.headers.get("etag")!==Z)throw Error("ETag changed while downloading");let Re=N.headers.get("content-length");if(Re!==null&&Number(Re)!==x)throw Error("Range response Content-Length does not match Content-Range");let Qe=await xe(e,N,a,{idleTimeoutMs:n}),Mt=new Uint8Array(x),ge=0,Rt=(ye)=>{if(ge+ye.byteLength>x)throw Error(`Range ${k} exceeded the expected ${x} bytes`);Mt.set(ye,ge),ge+=ye.byteLength};if(Qe.first.byteLength>0)Rt(Qe.first);for await(let ye of Qe.rest)Rt(ye);if(ge!==x)throw Error(`Range ${k} ended after ${ge} of ${x} bytes`);if(k===me)H("downloadNetworkLastByte");if(l&&l[k])l[k].bodyDoneMs=v();return Mt})();q.catch((N)=>{if(V===void 0)V=N;a.abort()}),D.set(k,q)},ne=(k)=>{while(V===void 0&&!de&&pe<=me&&D.size<k)Me(pe++)},M;try{if(M=await xe(e,p,a,{idleTimeoutMs:n,onChunk:f}),l&&l[0])l[0].firstChunkMs=v()}catch(k){throw a.abort(),t.signal?.removeEventListener("abort",o),V??k}let F=g.end-g.start+1;if(l&&l[0])l[0].bytes=F;if(M.first.byteLength>F)throw a.abort(),t.signal?.removeEventListener("abort",o),Error(`Initial range exceeded the expected ${F} bytes`);let qn=process.env.FAST_CACHE_ADAPTIVE_DOWNLOAD!=="0",le=Q;ne(le-1);let Jn=async function*(k,_,R){let x=0;for await(let q of k){if(x+=q.byteLength,x>_)throw Error(`${R} exceeded the expected ${_} bytes`);yield q}if(x!==_)throw Error(`${R} ended after ${x} of ${_} bytes`)},jn={[Symbol.asyncIterator](){return async function*(){try{try{if(yield*Jn(M.rest,F-M.first.byteLength,"Initial range"),l&&l[0])l[0].bodyDoneMs=v(),l[0].yieldMs=v(),l[0].consumerWaitMs=0}catch(_){throw V??_}ne(le);let k=performance.now();for(let _=1;_<=me;_++){let R=D.get(_);if(!R)throw V??Error("Range request was not started");let x=performance.now();if(l&&l[_])l[_].consumerWaitStartMs=v();let q;try{q=await R}catch(Re){throw V??Re}let N=performance.now()-x;if(l&&l[_])l[_].consumerWaitMs=Math.round(N*10)/10,l[_].yieldMs=v();let ee=x-k;if(qn)le=mi(le,Q,ee,N);D.delete(_),ne(le),f(q),k=performance.now(),yield q}}finally{if(m("downloadWindowFinal",le),l)m("downloadRangeEvents",l),m("downloadRangeCount",l.length);if(de=!0,t.signal?.removeEventListener("abort",o),D.size)a.abort(),await Promise.allSettled(D.values()),D.clear()}}()}};return{status:206,contentLength:h,first:M.first,rest:jn,bytesRead:()=>c,url:e,concurrency:Q}}import{spawn as wi}from"node:child_process";import{lstatSync as ki,statSync as bi}from"node:fs";import*as je from"node:path";var In=`#!/usr/bin/env python3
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
`;var vi=8,Ei=4096,Si=117440512,_i=750,Ci={PATH:"/usr/sbin:/usr/bin:/sbin:/bin",LC_ALL:"C"},Ai=(e,t,n)=>wi(e,t,n);function Li(e){let t=e.trim();if(!/^\d+$/.test(t))return 0;let n=Number(t);return Number.isSafeInteger(n)&&n<=Si?n:0}function Un(e,t={}){let n=t.env??process.env;if(n.FAST_CACHE_INODE_PREFETCH==="0"||n.GITHUB_ACTIONS!=="true"||n.RUNNER_ENVIRONMENT!=="github-hosted"||(t.platform??process.platform)!=="linux"||(t.arch??process.arch)!=="x64"||!(t.bun??typeof Bun<"u"))return;let r=new Set;for(let h of e){if(r.size>=vi)break;r.add(je.resolve(h))}if(r.size===0)return;let i,s,a,o,c,f="",d=0,u=!1,b=!1,l=t.rootDev,E=(h,C=!1)=>{if(b)return;if(b=!0,c!==void 0)clearTimeout(c);if(C){try{i?.kill("SIGTERM")}catch{}try{i?.unref?.()}catch{}i?.stdin?.destroy(),i?.stdout?.destroy()}a?.(h)},v=()=>{if(i)return;let h;try{h=(t.spawn??Ai)("/usr/bin/sudo",["-n","--","/usr/bin/python3","-I","-S","-c",In],{cwd:"/",env:Ci,shell:!1,stdio:["pipe","pipe","ignore"]})}catch{b=!0,s=Promise.resolve(0);return}i=h,s=new Promise((C)=>{a=C}),h.on("error",()=>E(0)),h.on("close",(C)=>E(C===0?Li(f):0)),h.stdin?.on("error",()=>E(0,!0)),h.stdin?.on("drain",()=>{u=!1}),h.stdout?.on("error",()=>E(0,!0)),h.stdout?.on("data",(C)=>{if(f.length<32)f+=String(C)})};return{created:(h)=>{if(o||b||u||d>=Ei)return;let C=h;if(!r.has(C)&&!r.has(je.dirname(C)))return;let L;try{L=ki(C),l??=bi("/").dev}catch{return}if(L.isSymbolicLink()||!L.isDirectory())return;if(L.dev!==l||!Number.isSafeInteger(L.ino)||L.ino<=0)return;if(v(),!i?.stdin)return;try{u=!i.stdin.write(`${L.ino}
`),d++}catch{E(0,!0)}},stop:()=>{if(o)return o;if(!i||!s)return o=Promise.resolve(0);try{i.stdin?.end()}catch{E(0,!0)}if(!b)c=setTimeout(()=>E(0,!0),t.timeoutMs??_i);return o=s}}}function Ct(e){e.release?.()}function xi(e){if(!e||e.length===0)throw new Y("Path Validation Error: At least one directory or file path is required")}function Ti(e){if(e.length>512)throw new Y(`Key Validation Error: ${e} cannot be larger than 512 characters.`);if(!/^[^,]*$/.test(e))throw new Y(`Key Validation Error: ${e} cannot contain commas.`)}function zn(e,t){let n=Xe.resolve(t),r=e.filter((i)=>!/[*?[]/.test(i));return kt(r,n).filter((i)=>i!==n&&i!==Xe.parse(i).root)}function Mi(e,t,n=process.env,r=process.platform){if(r!=="linux")return[];let i=n.FAST_CACHE_NOATIME;if(!(i==="1"||i===void 0&&Ie(n,r)))return[];return zn(e,t)}var Ri=16777216,Ni=67108864,Oi=100;function Fi(e){return e.bun&&e.platform==="linux"&&e.arch==="x64"&&e.concurrency===8&&e.contentLength!==void 0&&e.contentLength>=Ri&&e.contentLength<=Ni&&e.format==="zstd"&&e.framed&&e.connectMs<=Oi}function Pi(e,t){let n={connectStart:t,waitMs:0,lastByteAt:performance.now()};return{rest:{[Symbol.asyncIterator](){let i=e[Symbol.asyncIterator]();return{async next(){let s=performance.now();try{let a=await i.next();if(a.done)n.eofAt=performance.now(),U("downloadEof");else n.lastByteAt=performance.now();return a}finally{n.waitMs+=performance.now()-s}},async return(s){if(i.return)return i.return(s);return{value:void 0,done:!0}},async throw(s){if(i.throw)return i.throw(s);throw s}}}},timing:n}}function Bi(e){let t=bt.byteLength,n=e.contentLength===void 0?void 0:e.contentLength-t;if(e.first.byteLength>=t)return{...e,first:e.first.subarray(t),contentLength:n};let r=t-e.first.byteLength,i={[Symbol.asyncIterator](){return async function*(){for await(let s of e.rest){if(r>0){if(s.byteLength<=r){r-=s.byteLength,Ct(s);continue}let a=s.release,o=s.subarray(r);if(a)o.release=a;r=0,yield o;continue}yield s}}()}};return{...e,first:new Uint8Array(0),rest:i,contentLength:n}}function Wn(e){if(m("bodyWaitMs",e.waitMs),e.lastByteAt!==void 0)m("bodyLastMs",e.lastByteAt-e.connectStart);if(e.eofAt!==void 0)m("finishAfterBodyMs",performance.now()-e.eofAt)}async function Di(e,t){let n=performance.now(),r=0,i=e.first.byteLength;if(e.first.byteLength>0){let o=performance.now();await t.write(e.first),r+=performance.now()-o,Ct(e.first)}for await(let o of e.rest){i+=o.byteLength;let c=performance.now();await t.write(o),r+=performance.now()-c,Ct(o)}if(e.contentLength!==void 0&&i!==e.contentLength)throw Error(`Incomplete download. Expected ${e.contentLength} bytes, got ${i}`);let a=performance.now()-n;return z("decompressed",i),{downloadMs:a,extractMs:r}}async function Ii(e,t,n,r,i=!1){let s=We(t,i);if(!s)return{...await Di(e,n),decompressMs:0};let a=performance.now(),o=0,c=0,f=0,d=e.first.byteLength,u=(async()=>{for await(let l of s){f+=l.byteLength,z("decompressed",l.byteLength);let E=performance.now();await n.write(l),c+=performance.now()-E}})();u.catch((l)=>s.destroy(l));try{let l=e.first;if(l.byteLength>0){let E=performance.now(),v=l.release;if(!(v?s.write(l,v):s.write(l)))await _e(s);o+=performance.now()-E}for await(let E of e.rest){r?.throwIfAborted(),d+=E.byteLength;let v=performance.now(),p=E.release;if(!(p?s.write(E,p):s.write(E)))await _e(s);o+=performance.now()-v}if(s.end(),await u,e.contentLength!==void 0&&d!==e.contentLength)throw Error(`Incomplete download. Expected ${e.contentLength} bytes, got ${d}`)}catch(l){throw s.destroy(l),await u.catch(()=>{return}),l}let b=performance.now()-a;return m("decompressedBytes",f),{downloadMs:b,extractMs:c,decompressMs:o}}function _t(e){let t=e;if(t.name==="HttpError"&&typeof t.statusCode==="number"&&t.statusCode>=500)Fe(`Failed to restore: ${t.message}`);else ie(`Failed to restore: ${t.message??String(e)}`)}async function Hn(e,t,n=[],r={},i=!1){U("restoreCacheStart"),xi(e);let s=Ue();if(!qt(s)){I(`Cache restore skipped: the effective cache-mode '${s}' does not permit reads.`),T(`Skipped restore for paths [${e.join(", ")}] with primary key '${t}'.`);return}let a=[t,...n];if(a.length>10)throw new Y("Key Validation Error: Keys are limited to a maximum of 10.");for(let h of a)Ti(h);let o=ve();T(`Cache service version: ${o}`);let c=Et(),f=o==="v2"?Rn:Mn,d;U("lookupStart"),oe("restore.lookup");try{d=await f.getCacheEntry(t,n,e,c,i)}catch(h){let C=h.message??"";if(C.includes(Qt)){_t(new it(C));return}_t(h);return}finally{ce("restore.lookup"),U("lookupEnd")}if(!d){T(`Cache not found for version of keys: ${a.join(", ")}`);return}try{m("downloadHost",new URL(d.archiveLocation).hostname)}catch{}if(o==="v2")if(d.cacheKey!==t)I(`Cache hit for restore-key: ${d.cacheKey}`);else I(`Cache hit for: ${d.cacheKey}`);if(r.lookupOnly)return I("Lookup only - skipping download"),d.cacheKey;let u=Ke(),b=kt(e,u),l=Mi(e,u),E=16777216,v,p=new yt({destination:u,allowedRoots:b,noatimeRoots:l,onDirectoryCreated:(h)=>v?.created(h),onFirstFileStart:()=>H("firstFileStart"),onFirstFileOpen:()=>H("firstFileOpen"),concurrency:parseInt(process.env.FAST_CACHE_EXTRACT_CONCURRENCY??"64",10),maxBufferedBytes:parseInt(process.env.FAST_CACHE_MAX_BUFFERED_BYTES??String(134217728),10),onWarning:(h)=>T(h)}),g;try{let h=performance.now();U("connectStart"),oe("restore.connect");let C=parseInt(process.env.FAST_CACHE_SOCKET_TIMEOUT_MS??"30000",10),L=Pn();g=L>1&&Bn(d.archiveLocation)?await Dn(d.archiveLocation,{concurrency:L,idleTimeoutMs:C}):await Je(d.archiveLocation,{idleTimeoutMs:C}),ce("restore.connect"),U("connectEnd");let Ze=performance.now()-h;m("downloadMode",g.concurrency!==void 0?"ranges":"single"),m("downloadConcurrency",g.concurrency??1);let B=j()?Pi(g.rest,h):void 0,G=B?{...g,rest:B.rest}:g;if(m("downloadBytes",g.contentLength??0),g.contentLength!==void 0)I(`Cache Size: ~${Math.round(g.contentLength/1048576)} MB (${g.contentLength} B)`);if(g.first.byteLength===0)throw Error("Downloaded cache archive is empty");if(process.env.FAST_CACHE_INODE_PREFETCH==="1"||g.contentLength===void 0||g.contentLength>=E)v=Un(zn(e,u));let Q=en(g.first),D=vt(g.first),pe=En(g.first),V=pe&&!D?Bi(G):G;if(pe&&process.env.FAST_CACHE_FAST_TAR!=="0")p.setFastTar(!0);p.setArchiveBytes(g.contentLength);let de=D&&typeof Bun>"u",Me=!de&&Fi({bun:typeof Bun<"u",platform:process.platform,arch:process.arch,concurrency:g.concurrency,contentLength:g.contentLength,format:Q,framed:D,connectMs:Ze});if(m("pipelinedZstd",Me),de){U("extractStart"),oe("restore.extract"),await _n(G.first,G.rest,p);let F=await p.finish();if(B)Wn(B.timing);return ce("restore.extract",{meta:{format:Q,framed:!0}}),m("entries",F.entries),m("files",F.files),m("directories",F.directories),m("symlinks",F.symlinks),m("hardlinks",F.hardlinks),m("peakExtractBuffer",F.maxBufferedBytes),m("inlineNativeFiles",F.inlineNativeFiles),m("noatimeRoots",F.noatimeRoots),I("Cache restored successfully"),d.cacheKey}U("extractStart"),oe("restore.extract");let ne=await Ii(V,Q,p,void 0,Me),M=await p.finish();if(B)Wn(B.timing);if(ce("restore.extract",{meta:{format:Q,downloadMs:ne.downloadMs,decompressMs:ne.decompressMs,extractorMs:ne.extractMs}}),m("entries",M.entries),m("files",M.files),m("directories",M.directories),m("symlinks",M.symlinks),m("hardlinks",M.hardlinks),m("peakExtractBuffer",M.maxBufferedBytes),D)m("inlineNativeFiles",M.inlineNativeFiles);if(m("noatimeRoots",M.noatimeRoots),m("openFileHandles",p.openFileHandles),p.openFileHandles>0)ie(`${p.openFileHandles} file handle(s) were left open`);return I("Cache restored successfully"),d.cacheKey}catch(h){await p.finish().catch(()=>{return}),_t(h);return}finally{if(v){let h=await v.stop().catch(()=>0);if(m("inodePrefetchBytes",h),!h)T("No inode table prefetch advice was issued")}}}import{closeSync as To,constants as Ui,lstatSync as Mo,openSync as Ro,readdirSync as No,readSync as Oo}from"node:fs";var Fo=Ui.O_NOFOLLOW??0;var Wi="path",zi="key",Hi="restore-keys";var $i="enableCrossOsArchive",Vi="fail-on-cache-miss",Ki="lookup-only",$n="cache-hit",Yi="cache-primary-key",Gi="cache-matched-key",Kn="CACHE_KEY",Yn="CACHE_RESULT",qi="GITHUB_REF";class Lt{saveState(e,t){Dt(e,t)}getState(e){return It(e)}}class xt{saveState(e,t){if(e===Kn)ke(Yi,t);else if(e===Yn&&t)ke(Gi,t)}getState(){return""}}function Vn(e,t){let n=[];for(let r of Ne(e,t).split(`
`)){let i=r.startsWith("!")?"!"+r.slice(1).trim():r.trim();if(i)n.push(i)}return n}function At(e){return Ne(e).toLowerCase()==="true"}function Ji(e,t){return t.localeCompare(e,void 0,{sensitivity:"accent"})===0}function ji(){if(process.env[qi])return!0;return ie("Caching requires a branch or tag ref."),!1}async function Gn(e,t=!1,n={}){try{return await Xi(e,n)}catch(r){if(Wt(r instanceof Error?r:String(r)),t)process.exit(1)}}async function Xi(e,t){let n=t.isCacheFeatureAvailable??Gt,r=t.restoreCache??Hn;if(!await n()){ie("Cache service is not available. Skipping restore."),ke($n,"false");return}if(!ji())return;let i=Ne(zi,{required:!0});e.saveState(Kn,i);let s=Vn(Wi,{required:!0}),a=Vn(Hi),o=At(Ki),c=At(Vi),f=At($i),d=await r(s,i,a,{lookupOnly:o},f);if(!d){if(c)throw Error(`No cache entry was found for key: ${i}`);else I(`Cache not found for key: ${i}`);return}e.saveState(Yn,d);let u=Ji(i,d);return ke($n,u?"true":"false"),I(u?`Cache hit for: ${d}`:`Cache hit for restore-key: ${d}`),d}var Zi=performance.now(),Qi=process.env.FAST_CACHE_STARTUP_TRACE==="1",Tt=(e)=>{if(Qi)process.stderr.write(`[startup] cli ${e} t=${process.uptime().toFixed(3)}s
`)};Tt("entry");async function es(){let e=process.argv[2]??process.env.FAST_CACHE_MODE??"restore";if(e!=="restore"&&e!=="restore-only")throw Error(`Unknown cache action mode: ${e}`);Tt("before runMain"),$t();for(let[n,r]of Object.entries(Nt(Zi,performance.now())))m(n,r);let t=0;try{await Gn(e==="restore-only"?new xt:new Lt,!1)}finally{U("actionWorkDone"),Vt(),t=zt()?1:0}Tt("after runMain"),process.exit(t)}es().catch((e)=>{console.error(e),process.exit(1)});
