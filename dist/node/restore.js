var qe={timeOriginMs:performance.timeOrigin,firstModulePerfMs:performance.now(),firstModuleEpochMs:performance.timeOrigin+performance.now()};function Pt(e){let t=process.env[e];if(t===void 0||t==="")return;let r=Number(t);return Number.isFinite(r)&&r>0?r:void 0}function Fe(e){return Math.round(e*10)/10}function Er(e,t){let r=Pt("FAST_CACHE_SPAWN_EPOCH_MS"),n=Pt("FAST_CACHE_BOOTSTRAP_LOADED_MS"),i=Pt("FAST_CACHE_BOOTSTRAP_HANDOFF_MS"),s=r??qe.timeOriginMs,a=qe.timeOriginMs+t,c={};if(n!==void 0)c.startupSpawnToBootstrapLoadedMs=Fe(n-s),c.startupBootstrapLoadedToHandoffMs=i!==void 0?Fe(i-n):0;else c.startupSpawnToBootstrapLoadedMs=0,c.startupBootstrapLoadedToHandoffMs=0;if(i!==void 0)c.startupHandoffToRuntimeMs=Fe(qe.timeOriginMs-i);else c.startupHandoffToRuntimeMs=0;return c.startupRuntimeToFirstModuleMs=Fe(qe.firstModulePerfMs),c.startupFirstModuleToEntryMs=Fe(e-qe.firstModulePerfMs),c.startupEntryToMetricsBeginMs=Fe(t-e),c.startupSpawnToMetricsBeginMs=Fe(a-s),c}var Bt=globalThis.fetch;if(process.platform!=="win32"&&process.env.FAST_CACHE_PRECONNECT!=="0"&&Bt&&typeof Bt.preconnect==="function")for(let e of["ACTIONS_RESULTS_URL","ACTIONS_CACHE_URL"]){let t=process.env[e];if(!t)continue;try{let r=Bt.preconnect(t);if(r&&typeof r.catch==="function")r.catch(()=>{return})}catch{}}import{appendFileSync as Sr}from"node:fs";import{randomUUID as Kn}from"node:crypto";var Cr=!1;function Vn(e){return`INPUT_${e.replace(/ /g,"_").toUpperCase()}`}function ze(e){return e.replace(/%/g,"%25").replace(/\r/g,"%0D").replace(/\n/g,"%0A")}function Ar(e){return ze(e).replace(/:/g,"%3A").replace(/,/g,"%2C")}function _r(e,t,r){if(!e)return!1;if(r.includes(`
`)||r.includes("\r")){let n=`ghadelimiter_${Kn()}`;Sr(e,`${t}<<${n}
${r}
${n}
`,"utf8")}else Sr(e,`${t}=${r}
`,"utf8");return!0}function ot(e,t){let r=process.env[Vn(e)]??"";if(t?.trimWhitespace!==!1)r=r.trim();if(t?.required&&!r)throw Error(`Input required and not supplied: ${e}`);return r}function Je(e,t){if(!_r(process.env.GITHUB_OUTPUT,e,t))process.stdout.write(`::set-output name=${Ar(e)}::${ze(t)}
`)}function xr(e,t){if(!_r(process.env.GITHUB_STATE,e,t))process.stdout.write(`::save-state name=${Ar(e)}::${ze(t)}
`)}function Mr(e){return process.env[`STATE_${e}`]??""}function ct(e){if(e)process.stdout.write(`::add-mask::${ze(e)}
`)}function Lr(){return process.env.RUNNER_DEBUG==="1"}function ie(e){process.stdout.write(`${e}
`)}function Q(e){if(Lr())process.stdout.write(`${e}
`)}function Pe(e){process.stdout.write(`::warning::${ze(e)}
`)}function dt(e){process.stdout.write(`::error::${ze(e)}
`)}function Tr(e){Cr=!0,dt(e instanceof Error?e.message:e)}function Rr(){return Cr}import{appendFileSync as qn}from"node:fs";var Se=!!process.env.FAST_CACHE_METRICS_FILE||process.env.FAST_CACHE_METRICS==="1"||process.env.RUNNER_DEBUG==="1",It=[],Ie={},We={},lt=new Map,Dt=performance.now(),Nr=process.cpuUsage(),Be=ut(),je;function ut(){try{return process.memoryUsage.rss()}catch{return 0}}function he(){return Se}function Or(){if(!Se)return;Dt=performance.now(),Nr=process.cpuUsage(),Be=ut(),lt.clear(),It.length=0;for(let e of Object.keys(Ie))delete Ie[e];je??=setInterval(()=>{let e=ut();if(e>Be)Be=e},50),je.unref?.()}function Te(e){if(!Se)return;lt.set(e,performance.now())}function Re(e,t){if(!Se)return;let r=lt.get(e);if(r===void 0)return;lt.delete(e);let n=performance.now();if(It.push({name:e,startMs:r,endMs:n,bytes:t?.bytes,meta:t?.meta}),t?.bytes!==void 0)Ie[e]=(Ie[e]??0)+t.bytes;if(t?.meta)Object.assign(We,t.meta)}function se(e,t){if(Se)Ie[e]=(Ie[e]??0)+t}function f(e,t){if(Se)We[e]=t}function ae(e){if(Se)We[`mark.${e}Ms`]=Math.round((performance.now()-Dt)*10)/10}function ee(e){if(Se&&We[`mark.${e}Ms`]===void 0)ae(e)}function Fr(){if(!Se)return;let e=ut();if(e>Be)Be=e;let t=process.cpuUsage(Nr),r=performance.now()-Dt;try{let a=process.memoryUsage();We.memoryEnd={heapUsed:a.heapUsed,heapTotal:a.heapTotal,external:a.external,arrayBuffers:a.arrayBuffers,rss:a.rss}}catch{}let n={};for(let a of It){let c=(a.endMs??performance.now())-a.startMs;n[a.name]=(n[a.name]??0)+c}let i={wallMs:r,cpuUserMs:t.user/1e3,cpuSystemMs:t.system/1e3,peakRssBytes:Be,spans:n,bytes:{...Ie},meta:{...We}};if(je)clearInterval(je),je=void 0;let s=process.env.FAST_CACHE_METRICS_FILE;if(s)qn(s,`${JSON.stringify(i)}
`,"utf8");Q(`[metrics] wall=${r.toFixed(1)}ms cpu=${(i.cpuUserMs+i.cpuSystemMs).toFixed(1)}ms rss=${Math.round(Be/1048576)}MiB`);for(let[a,c]of Object.entries(n).sort((d,u)=>u[1]-d[1]))Q(`[metrics] ${a}=${c.toFixed(1)}ms`);return i}function Jn(){let e=process.env.GITHUB_SERVER_URL;if(!e)return!1;let t=new URL(e).hostname.toLowerCase();return t!=="github.com"&&![".ghe.com",".localhost"].some((r)=>t.endsWith(r))}function Xe(){if(Jn())return"v1";return process.env.ACTIONS_CACHE_SERVICE_V2?"v2":"v1"}function ft(){if(Xe()==="v2")return process.env.ACTIONS_RESULTS_URL||"";return process.env.ACTIONS_CACHE_URL||process.env.ACTIONS_RESULTS_URL||""}function ht(e=process.env,t=process.platform){return t==="linux"&&e.GITHUB_ACTIONS==="true"&&e.RUNNER_ENVIRONMENT==="github-hosted"}function Pr(e=process.env,t=process.platform){return t==="darwin"&&e.GITHUB_ACTIONS==="true"&&e.RUNNER_ENVIRONMENT==="github-hosted"}function Br(e=process.env,t=process.platform){return t==="win32"&&e.GITHUB_ACTIONS==="true"&&e.RUNNER_ENVIRONMENT==="github-hosted"}function Ir(){if(Xe()==="v2")return!!process.env.ACTIONS_RESULTS_URL;return!!process.env.ACTIONS_CACHE_URL}var jn=["none","read","write","write-only"];function mt(){return(process.env.ACTIONS_CACHE_MODE||"").trim().toLowerCase()}function Dr(e=mt()){if(!jn.includes(e))return!0;return e==="read"||e==="write"}function Ze(){let e=process.env.ACTIONS_RUNTIME_TOKEN;if(!e)throw Error("Unable to get the ACTIONS_RUNTIME_TOKEN env variable");return e}import*as Rt from"node:path";var Ur="1.0";var zr="github.actions.results.api.v1.CacheService",Qe="@actions/cache-6.2.0",Wr=2,Hr=5e3,$r="cache read denied:";class me extends Error{name="ValidationError"}class Ut extends Error{name="CacheReadDeniedError"}class te extends Error{name="HttpError";statusCode;constructor(e,t){super(e),this.statusCode=t}}class k extends Error{name="ArchiveError"}import{constants as Xn,createGunzip as Zn,createGzip as la,createZstdCompress as ua,createZstdDecompress as Qn,zstdCompressSync as fa}from"node:zlib";function Gr(e){if(e.length>=4){if(e[0]===40&&e[1]===181&&e[2]===47&&e[3]===253)return"zstd";if(e[0]>=80&&e[0]<=95&&e[1]===42&&e[2]===77&&e[3]===24)return"zstd";if(e[0]===31&&e[1]===139)return"gzip"}return"tar"}function gt(e,t=!1){switch(e){case"zstd":{let r={chunkSize:524288,readableHighWaterMark:524288,writableHighWaterMark:4194304,params:{[Xn.ZSTD_d_windowLogMax]:29}};return Qn(r)}case"gzip":return Zn();case"tar":return}}function et(e){return new Promise((t,r)=>{let n=!1,i=()=>{e.off("drain",a),e.off("error",c)},s=(d)=>{if(n)return;if(n=!0,i(),d)r(d);else t()},a=()=>s(),c=(d)=>s(d);if(e.once("drain",a),e.once("error",c),!e.writableNeedDrain){s();return}queueMicrotask(()=>{if(!e.writableNeedDrain)s()})})}import{spawnSync as pi}from"node:child_process";import{chmodSync as gi,closeSync as tn,constants as pe,fchmodSync as rn,futimesSync as nn,lstatSync as wt,mkdirSync as yi,openSync as bt,realpathSync as sn,unlinkSync as wi,utimesSync as bi,writeSync as an,writevSync as ki}from"node:fs";import{copyFile as vi,link as Ei,lstat as De,lutimes as Si,mkdir as Ci,open as Kt,realpath as Vt,symlink as Ai,unlink as Ue}from"node:fs/promises";import{availableParallelism as _i,cpus as xi}from"node:os";import*as _ from"node:path";var T=512,ga=20*T,ya=Buffer.alloc(T);function tt(e,t,r){if(e[t]===0)return"";let n=t,i=t+r;while(n<i&&e[n]!==0)n++;return e.toString("utf8",t,n)}function ce(e,t,r){if(e[t]&128){let a=(e[t]&64)!==0?-1:0;for(let c=t;c<t+r;c++){let d=c===t?e[c]&127:e[c];a=a*256+d}return a}let n=t+r;while(t<n&&(e[t]===0||e[t]===32))t++;while(n>t&&(e[n-1]===0||e[n-1]===32))n--;let i=0;for(let s=t;s<n;s++){let a=e[s]-48;if(a<0||a>7){let c=parseInt(e.toString("ascii",t,n),8);return Number.isNaN(c)?0:c}i=i*8+a}return i}function Yr(e,t=0,r=!0){if(e.length<T)throw new k("Tar header is shorter than 512 bytes");if(r){let d=ce(e,148,8),u=0,l=0;for(let p=0;p<T;p++){let E=p>=148&&p<156?32:e[p];u+=E,l+=E>127?E-256:E}if(d!==u&&d!==l)throw new k(`Tar header checksum mismatch at offset ${t}: expected ${d}, got ${u}`)}let n=tt(e,0,100),i=tt(e,345,155),s=i?`${i}/${n}`:n,a=String.fromCharCode(e[156]||48),c;switch(a){case"0":case"\x00":case"7":c="file";break;case"1":c="hardlink";break;case"2":c="symlink";break;case"3":c="char";break;case"4":c="block";break;case"5":c="dir";break;case"6":c="fifo";break;case"S":c="file";break;case"x":c="pax";break;case"g":c="globalPax";break;case"L":c="longname";break;case"K":c="longlink";break;default:throw new k(`Unsupported tar type flag '${a}' for entry ${s}`)}return{entry:{name:s,mode:ce(e,100,8)&4095,uid:ce(e,108,8),gid:ce(e,116,8),size:ce(e,124,12),mtime:ce(e,136,12),type:c,linkname:tt(e,157,100),uname:tt(e,265,32),gname:tt(e,297,32),devmajor:ce(e,329,8),devminor:ce(e,337,8),sparse:a==="S"},headerOffset:t}}function zt(e){if(e.length<T)return!1;for(let t=0;t<T;t++)if(e[t]!==0)return!1;return!0}function Wt(e){let t=new Map,r=0;while(r<e.length){let n=r;while(n<e.length&&e[n]!==32)n++;if(n>=e.length)break;let i=parseInt(e.toString("ascii",r,n),10);if(!Number.isFinite(i)||i<=0||r+i>e.length)throw new k("Malformed PAX extended header");let s=e.toString("utf8",n+1,r+i-1),a=s.indexOf("=");if(a>0)t.set(s.slice(0,a),s.slice(a+1));r+=i}return t}function Kr(e,t){let r=t.get("path");if(r!==void 0)e.name=r;let n=t.get("linkpath");if(n!==void 0)e.linkname=n;let i=t.get("size");if(i!==void 0){let l=Number(i);if(!Number.isFinite(l)||l<0)throw new k(`Invalid PAX size '${i}'`);e.size=l}let s=t.get("mtime");if(s!==void 0){let l=Number(s);if(Number.isFinite(l))e.mtime=l}let a=t.get("uid");if(a!==void 0)e.uid=Number(a)||0;let c=t.get("gid");if(c!==void 0)e.gid=Number(c)||0;let d=t.get("uname");if(d!==void 0)e.uname=d;let u=t.get("gname");if(u!==void 0)e.gname=u;if(t.has("GNU.sparse.size")||t.has("GNU.sparse.map")||t.has("GNU.sparse.major"))e.sparse=!0;return e}var Ht=Buffer.alloc(T*2);import{mkdtempSync as ri,rmSync as ni,writeFileSync as ii}from"node:fs";import{createRequire as si}from"node:module";import{tmpdir as ai}from"node:os";import{join as qr}from"node:path";import{Worker as oi}from"node:worker_threads";var $t=`// Linux x86-64 ABI. Compiled in memory by Bun's bundled TCC; no system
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
`;var Vr=`// macOS implementation of the batched small-file writer. The batch layout is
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
`;var ci=si(import.meta.url),di=`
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
`,Jr=16,jr=16,li=1,ui=2,Gt=2147483647;function yt(e,t){if(!Number.isSafeInteger(e)||e<0||e>Gt-(t-1))throw Error("write batch too large");return e+t-1&~(t-1)}function Xr(e){return Number.isInteger(e)&&e>=0&&e<=4294967295}function Zr(){if(process.platform!=="linux"||process.arch!=="x64"||typeof Bun>"u")return;let e;try{let{cc:t}=ci("bun:ffi");e=ri(qr(ai(),"fast-cache-"));let r=qr(e,"write.c");return ii(r,$t,{flag:"wx"}),t({source:r,symbols:{writeBatch:{args:["ptr","i32"],returns:"i32"}}})}catch{return}finally{if(e)ni(e,{recursive:!0,force:!0})}}function Qr(e,t){let r=en(t),n=Buffer.from(r),i=new DataView(r),s;try{s=e.symbols.writeBatch(n,r.byteLength)}catch{s=void 0}return{buffer:n,dataOffset:i.getUint32(4,!0),results:new Int32Array(r,i.getUint32(8,!0),t.length),status:s}}function en(e){let t=e.length,r=0,n=0,i=0;for(let y of e){if(y.path.includes("\x00"))throw Error("write path contains NUL");if(!Number.isSafeInteger(y.size)||y.size<0||y.size>Gt)throw Error("invalid write job size");if(!Number.isInteger(y.mode)||y.mode<0||y.mode>65535)throw Error("invalid write job mode");let w=0;for(let g of y.chunks)if(w+=g.length,!Number.isSafeInteger(w)||w>y.size)throw Error("write job chunk size mismatch");if(w!==y.size)throw Error("write job chunk size mismatch");if(r+=Buffer.byteLength(y.path)+1,n+=y.size,n>Gt)throw Error("write batch too large");if(!Xr(y.mtime))i++}let s=Jr+t*jr,a=yt(s+r,8),c=yt(a+n,4),d=yt(c+t*4,8),u=new ArrayBuffer(yt(d+i*8,8)),l=new DataView(u),p=new Uint8Array(u),E=Buffer.from(u);l.setUint32(0,t,!0),l.setUint32(4,a,!0),l.setUint32(8,c,!0);let h=s,M=a,S=d;for(let y=0;y<t;y++){let w=e[y],g=Jr+y*jr,O=Buffer.byteLength(w.path),x=Xr(w.mtime);if(E.write(w.path,h,O,"utf8"),p[h+O]=0,l.setUint32(g,h,!0),l.setUint32(g+4,w.size,!0),l.setUint16(g+8,w.mode,!0),x)l.setUint16(g+10,w.size>0?li:0,!0),l.setUint32(g+12,w.mtime,!0);else l.setUint16(g+10,ui,!0),l.setUint32(g+12,S,!0),l.setFloat64(S,w.mtime,!0),S+=8;h+=O+1;for(let U of w.chunks)p.set(U,M),M+=U.length;w.chunks.length=0}return u}var fi=1048576,hi=67108864,mi=256;class Yt{workers=[];queue=[];batchSize;maxPending;maxPendingBytes;capacityWaiters=[];pending=0;pendingBytes=0;closed=!1;diag;constructor(e,t={}){let r=t.wide===!0,n=Math.max(1,e);if(this.diag=process.env.FAST_CACHE_WRITE_DIAG==="1"?{workers:n,batchSize:0,enqueuedJobs:0,queueDepthMax:0,pendingMax:0,capacityWaits:0,capacityWaitMs:0,dispatchBatches:0,workerBatchCount:0,workerBatchMs:0,workerBatchMaxMs:0,workerFiles:0,workerJsFiles:0,workerNativeFiles:0,workerOverwrites:0,workerUnlinks:0,workerChmods:0,workerFutimens:0,workerCreateMs:0,workerWriteMs:0,workerMetaMs:0,workerCloseMs:0,postMessageMs:0,closeWaitMs:0}:void 0,this.batchSize=Math.max(1,t.batchSize??(r?mi:process.platform==="linux"?64:32)),this.maxPending=Math.max(1,t.maxPending??(r?1024:256)),this.maxPendingBytes=r?hi:Number.POSITIVE_INFINITY,this.diag)this.diag.batchSize=this.batchSize;for(let i=0;i<n;i++)try{let s=process.env.FAST_CACHE_NATIVE_WRITE,a=new oi(di,{eval:!0,workerData:typeof Bun>"u"?void 0:process.platform==="linux"&&process.arch==="x64"?s==="0"?void 0:$t:process.platform==="darwin"&&s==="1"?Vr:void 0}),c={worker:a,busy:!1,dead:!1,jobs:[]};a.on("message",(u)=>{if(this.diag){if(c.dispatchStartedAt!==void 0){let E=performance.now()-c.dispatchStartedAt;this.diag.workerBatchCount++,this.diag.workerBatchMs+=E,this.diag.workerBatchMaxMs=Math.max(this.diag.workerBatchMaxMs,E),c.dispatchStartedAt=void 0}let p=u.__diag;if(p)this.diag.workerFiles+=p.files??0,this.diag.workerJsFiles+=p.jsFiles??0,this.diag.workerNativeFiles+=p.nativeFiles??0,this.diag.workerOverwrites+=p.overwrites??0,this.diag.workerUnlinks+=p.unlinks??0,this.diag.workerChmods+=p.chmods??0,this.diag.workerFutimens+=p.futimens??0,this.diag.workerCreateMs+=p.createMs??0,this.diag.workerWriteMs+=p.writeMs??0,this.diag.workerMetaMs+=p.metaMs??0,this.diag.workerCloseMs+=p.closeMs??0}let l=c.jobs;c.jobs=[],c.busy=!1;for(let p=0;p<l.length;p++){let E=u[p];l[p].onDone(E===void 0?void 0:Error(E)),this.pending--,this.pendingBytes-=l[p].job.size}this.wakeCapacity(),this.dispatch()});let d=(u)=>{c.dead=!0;for(let l of c.jobs)l.onDone(u),this.pending--,this.pendingBytes-=l.job.size;if(c.jobs=[],c.busy=!1,!this.available)this.failQueued(u);this.wakeCapacity(),this.dispatch()};a.on("error",d),a.on("exit",()=>d(Error("write worker exited"))),this.workers.push(c)}catch{break}}get available(){return!this.closed&&this.workers.some((e)=>!e.dead)}enqueue(e,t){if(!this.available){t(Error("write pool unavailable"));return}if(!this.hasCapacity(e.size))return this.waitForCapacity(e,t);if(this.pending++,this.pendingBytes+=e.size,this.queue.push({job:e,onDone:t}),this.diag)this.diag.enqueuedJobs++,this.diag.queueDepthMax=Math.max(this.diag.queueDepthMax,this.queue.length),this.diag.pendingMax=Math.max(this.diag.pendingMax,this.pending);this.dispatch()}hasCapacity(e){if(this.pending>=this.maxPending)return!1;return this.pending===0||this.pendingBytes+e<=this.maxPendingBytes}async waitForCapacity(e,t){while(this.available&&!this.hasCapacity(e.size))if(this.diag){let r=performance.now();this.diag.capacityWaits++,await new Promise((n)=>this.capacityWaiters.push({size:e.size,resolve:n})),this.diag.capacityWaitMs+=performance.now()-r}else await new Promise((r)=>this.capacityWaiters.push({size:e.size,resolve:r}));return this.enqueue(e,t)}wakeCapacity(){while(this.capacityWaiters.length>0&&this.hasCapacity(this.capacityWaiters[0].size))this.capacityWaiters.shift().resolve()}dispatch(){if(this.closed)return;for(let e of this.workers){if(e.busy||e.dead)continue;if(this.queue.length===0)return;let t=Math.min(this.batchSize,this.queue.length),r=0;for(let i=0;i<t;i++){let s=this.queue[i].job.size;if(i&&r+s>fi){t=i;break}r+=s}if(process.platform==="linux"&&t<this.queue.length){let i=this.queue[t].job.path,s=i.slice(0,i.lastIndexOf("/")+1),a=t;while(a>t/2&&this.queue[a-1].job.path.startsWith(s))a--;if(a>t/2)t=a}let n=this.queue.splice(0,t);if(e.busy=!0,e.jobs=n,this.diag)this.diag.dispatchBatches++,e.dispatchStartedAt=performance.now();try{let i=en(n.map((s)=>s.job));if(this.diag){let s=performance.now();e.worker.postMessage(i,[i]),this.diag.postMessageMs+=performance.now()-s}else e.worker.postMessage(i,[i])}catch(i){if(this.diag)e.dispatchStartedAt=void 0;e.busy=!1,e.jobs=[];for(let s of n)s.onDone(i),this.pending--,this.pendingBytes-=s.job.size;this.wakeCapacity()}}}failQueued(e){for(let t of this.queue.splice(0))t.onDone(e),this.pending--,this.pendingBytes-=t.job.size}diagnostics(){return this.diag?{...this.diag}:void 0}async close(){let e=this.diag?performance.now():0;if(this.closed=!0,this.failQueued(Error("write pool closed")),this.wakeCapacity(),await Promise.allSettled(this.workers.map((t)=>t.worker.terminate())),this.diag)this.diag.closeWaitMs=performance.now()-e;this.workers.length=0}}var qt=new Map,on=!1;function Jt(e){if(!on)on=!0,process.on("exit",()=>{for(let[n,i]of qt)process.stderr.write(`leaked FileHandle fd=${n}
${i}
`)});let t=e.fd;qt.set(t,Error(`opened fd ${t}`).stack??"");let r=e.close.bind(e);return e.close=async()=>(qt.delete(t),r()),e}var Mi=16777216,kt=Promise.resolve(),cn=64,Li=128,dn=4e4,Ti=1048576,vt=4194304,Ri=4194304,Et=/(?:^|\/)\.{1,2}(?:\/|$)|^\/|\/\/|\/$|\0/,jt=pe.O_NOFOLLOW??0,Ni=8,Oi="/usr/bin/chattr";function Fi(e,t){if(process.platform!=="linux")return{status:null,error:Error("chattr is only available on Linux")};let r=pi(e,t,{stdio:"ignore",windowsHide:!0});return{status:r.status,error:r.error}}function He(){return process.platform==="win32"}function Pi(e){let t=e.replace(/\//g,"\\");if(/^(\\\\[?.]\\)/.test(t)||t.includes("\\\\.\\"))return"Unsafe Windows device path";let r=t.split("\\");for(let n=0;n<r.length;n++){let i=r[n];if(!i||i==="."||i==="..")continue;if(i.endsWith(".")||i.endsWith(" "))return"Unsafe Windows path component";let s=n===0&&/^[a-zA-Z]:$/.test(i);if(!s&&i.includes(":"))return"Unsafe Windows path component";if(s)continue;let a=i.split(".")[0].toLowerCase();if(/^(con|prn|aux|nul|com[1-9]|lpt[1-9])$/.test(a))return"Reserved Windows device name"}return}function Bi(e){let t=_.resolve(e);if(He())t=t.toLowerCase();return t}function re(e,t){let r=e,n=t;if(He())r=r.toLowerCase(),n=n.toLowerCase();if(r===n)return!0;let i=n.endsWith(_.sep)?n:`${n}${_.sep}`;return r.startsWith(i)}class Xt{destination;allowedRoots;concurrency;maxBuffered;umask;signal;onEntry;onWarning;deferDirectoryMetadata;blockedSymlinks;fastTar;onDeferredHardlink;state="header";remainder=Buffer.alloc(0);parsedBytes=0;currentFile;remainingData=0;remainingPadding=0;fileWritten=0;meta;pendingPax;globalPax=new Map;pendingLongName;pendingLongLink;activeFiles=0;pendingFiles=0;completedFiles=0;gcEvery=Math.max(0,parseInt(process.env.FAST_CACHE_GC_EVERY??"10000",10));bufferedBytes=0;slotWaiters=[];bufferWaiters=[];drainWaiters=[];firstError;dirSafe=new Set;lastDir="";lastDirSync="";dirPromises=new Map;symlinkParents=new Set;canonicalRootsPromise;canonicalRootsSyncCache;syncLimit;writeWorkers;writeWorkersAuto;wide=!1;archiveBytes;smallFiles=0;writePool;pendingHardlinks=[];hardlinkConcurrency;hardlinkSourceMs=0;hardlinkSafetyMs=0;hardlinkTargetPrepMs=0;hardlinkLinkMs=0;finishWriterWaitMs=0;finishHardlinkMs=0;finishDirMetaMs=0;openHandles=0;dirMeta=new Map;inlineJobs=[];inlineNative;inlineNativeChecked=!1;inlineFiles=0;inlineBytes=0;inlineHostCache;noatimeRoots;noatimeSpawn;onDirectoryCreated;noatimeCalls=0;noatimeWarned=!1;skipIdentical;cloneHardlinks;fastParent;onFirstFileStart;onFirstFileOpen;firstFileStarted=!1;firstFileOpened=!1;stats={entries:0,files:0,directories:0,symlinks:0,hardlinks:0,skipped:0,identicalSkipped:0,fileBytes:0,maxBufferedBytes:0,maxActiveFiles:0,inlineNativeFiles:0,noatimeRoots:0};constructor(e){this.destination=_.resolve(e.destination);let t=[this.destination,...e.allowedRoots??[]].map(Bi);this.allowedRoots=[...new Set(t)],this.concurrency=Math.max(1,e.concurrency??64),this.maxBuffered=Math.max(1048576,e.maxBufferedBytes??134217728),this.umask=e.umask??process.umask(),this.signal=e.signal,this.onEntry=e.onEntry,this.onWarning=e.onWarning,this.deferDirectoryMetadata=e.deferDirectoryMetadata===!0,this.blockedSymlinks=(e.blockedSymlinks??[]).map((d)=>_.isAbsolute(d)?_.normalize(d):_.resolve(this.destination,d)),this.fastTar=e.fastTar===!0,this.onDeferredHardlink=e.onDeferredHardlink;let r=parseInt(process.env.FAST_CACHE_HARDLINK_CONCURRENCY??"",10);this.hardlinkConcurrency=Number.isFinite(r)&&r>0?Math.min(64,Math.floor(r)):Math.min(32,this.concurrency);let n=e.noatimeRoots;this.noatimeRoots=n&&n.length>0?new Set(n.map((d)=>_.resolve(d))):void 0,this.noatimeSpawn=e.noatimeSpawn??Fi,this.onDirectoryCreated=e.onDirectoryCreated,this.skipIdentical=e.skipIdentical??process.env.FAST_CACHE_SKIP_IDENTICAL==="1",this.cloneHardlinks=e.cloneHardlinks??process.env.FAST_CACHE_CLONE_HARDLINKS==="1",this.fastParent=e.fastParent??process.env.FAST_CACHE_FAST_PARENT==="1",this.onFirstFileStart=e.onFirstFileStart,this.onFirstFileOpen=e.onFirstFileOpen;let i=process.platform==="win32"?4:process.platform==="darwin"?4:process.platform==="linux"?2:0,s=process.env.FAST_CACHE_WRITE_WORKERS;this.writeWorkersAuto=s===void 0||s==="auto";let a=Math.max(0,parseInt(s&&s!=="auto"?s:String(i),10));this.writeWorkers=a;let c=process.env.FAST_CACHE_SYNC_EXTRACT_LIMIT;this.syncLimit=c!==void 0?Math.max(0,parseInt(c,10)):a>0?262144:0}checkAllowedResolved(e,t){if(e.includes("\x00"))throw new k(`Tar entry contains a NUL byte: ${JSON.stringify(t)}`);if(He()){if(/^[a-zA-Z]:/.test(t)||t.startsWith("//")||t.startsWith("\\\\")){if(!this.allowedRoots.some((r)=>re(e,r)))throw new k(`Tar entry escapes allowed roots: ${t}`)}}if(!this.allowedRoots.some((r)=>re(e,r)))throw new k(`Tar entry escapes allowed roots: ${t}`)}resolveEntryTarget(e){if(!e)throw new k("Tar entry has an empty name");if(He()){let r=Pi(e);if(r)throw new k(`${r}: ${e}`)}let t;if(_.sep==="/"&&this.destination!=="/"&&!Et.test(e))t=`${this.destination}/${e}`;else if(this.fastParent&&_.sep==="/"&&e.startsWith("/")&&!Et.test(e)&&this.allowedRoots.some((r)=>e===r||e.startsWith(`${r}/`)))t=e;else if(this.fastParent&&_.sep==="\\"&&!e.includes("\\")&&!Et.test(e)&&!/^[a-zA-Z]:/.test(e))t=`${this.destination}\\${e.replace(/\//g,"\\")}`;else if(this.fastParent&&_.sep==="\\"&&/^[a-zA-Z]:\//.test(e)&&!e.includes("\\")&&!Et.test(e)){let r=e.replace(/\//g,"\\");if(this.allowedRoots.some((n)=>re(r,n)))t=r}if(t===void 0){let r=He()?e.replace(/\//g,"\\"):e;t=_.isAbsolute(r)?_.normalize(r):_.resolve(this.destination,r),this.checkAllowedResolved(t,e)}for(let r of this.blockedSymlinks)if(t!==r&&re(t,r))throw new k(`Tar entry is below an archive symlink: ${e}`);return t}isBoundaryOrAncestor(e){if(re(this.destination,e))return!0;for(let t of this.allowedRoots)if(re(t,e))return!0;return!1}get openFileHandles(){return this.openHandles}writePoolDiagnostics(){return this.writePool?.diagnostics()}setFastTar(e){this.fastTar=e,this.refreshWide()}setArchiveBytes(e){this.archiveBytes=e,this.refreshWide()}adaptiveLargeFramed(){return this.writeWorkersAuto&&this.fastTar&&this.archiveBytes!==void 0&&this.archiveBytes>=Ri&&process.platform==="linux"&&process.arch==="x64"&&typeof Bun<"u"&&_i()>=4}refreshWide(){this.wide=this.adaptiveLargeFramed()}workerCount(){if(!this.adaptiveLargeFramed())return this.writeWorkers;return Math.max(this.writeWorkers,4)}canonicalRoots(){return this.canonicalRootsPromise??=(async()=>{let e=[];for(let t of this.allowedRoots)try{e.push(await Vt(t))}catch{e.push(t)}return e})(),this.canonicalRootsPromise}canonicalRootsSync(){if(!this.canonicalRootsSyncCache){let e=[];for(let t of this.allowedRoots)try{e.push(sn(t))}catch{e.push(t)}this.canonicalRootsSyncCache=e}return this.canonicalRootsSyncCache}ensureParentSync(e){if(!this.wide||_.sep!=="/"){this.ensureDirSync(this.parentPath(e));return}let t=e.lastIndexOf("/");if(t<=0){this.ensureDirSync(_.dirname(e));return}let r=e.slice(0,t);if(this.hasSymlinkAncestor(r))throw new k(`Refusing to write through archive-created symlink: ${r}`);if(r===this.lastDirSync)return;if(this.dirSafe.has(r)){this.lastDirSync=r;return}this.ensureDirSync(r)}hasSymlinkAncestor(e){if(this.symlinkParents.size===0)return!1;for(let t of this.symlinkParents)if(re(e,t))return!0;return!1}invalidateDirectoryState(e){let t=_.resolve(e),r=(n)=>{let i=_.resolve(n);return i===t||re(i,t)};for(let n of[...this.dirSafe])if(r(n))this.dirSafe.delete(n);if(this.lastDirSync&&r(this.lastDirSync))this.lastDirSync="";if(this.lastDir&&r(this.lastDir))this.lastDir="";for(let n of[...this.dirPromises.keys()])if(r(n))this.dirPromises.delete(n);for(let n of[...this.dirMeta.keys()])if(r(n))this.dirMeta.delete(n)}async drainPendingFiles(){this.flushInline();while(this.pendingFiles>0)await new Promise((e)=>this.drainWaiters.push(e))}maybeApplyNoatime(e){if(!this.noatimeRoots?.has(e))return;if(this.noatimeCalls>=Ni)return;this.noatimeCalls++;let t;try{t=this.noatimeSpawn(Oi,["+A",e])}catch(r){t={status:null,error:r}}if(t.error||t.status!==0){if(!this.noatimeWarned){this.noatimeWarned=!0;let r=t.error?.message??`chattr exited with ${t.status}`;this.onWarning?.(`Could not set no-atime on ${e}: ${r}`)}return}this.stats.noatimeRoots++}notifyDirectoryCreated(e){if(!this.onDirectoryCreated)return;try{this.onDirectoryCreated(e)}catch{}}parentPath(e){if(!this.fastParent)return _.dirname(e);let t=e.lastIndexOf(_.sep);if(t<=0)return _.dirname(e);if(He()&&t===2&&e[1]===":")return e.slice(0,3);return e.slice(0,t)}ensureDirSync(e){if(e===this.lastDirSync&&(!this.fastParent||this.symlinkParents.size===0||!this.hasSymlinkAncestor(_.resolve(e))))return;let t=_.resolve(e);if(t===_.parse(t).root){this.dirSafe.add(t),this.lastDirSync=e;return}if(this.hasSymlinkAncestor(t))throw new k(`Refusing to write through archive-created symlink: ${t}`);if(this.dirSafe.has(t)){this.lastDirSync=e;return}let r=_.dirname(t);if(r!==t)this.ensureDirSync(r);try{yi(t),this.dirSafe.add(t),this.lastDirSync=e,this.maybeApplyNoatime(t),this.notifyDirectoryCreated(t);return}catch(i){if(i.code!=="EEXIST")throw i}let n=wt(t);if(n.isSymbolicLink()){if(!this.isBoundaryOrAncestor(t)){let i=sn(t);if(!this.canonicalRootsSync().some((s)=>re(i,s)))throw new k(`Directory symlink points outside allowed roots: ${t}`)}}else if(!n.isDirectory())throw new k(`Expected a directory at ${t}`);this.dirSafe.add(t),this.lastDirSync=e}async ensureDir(e){if(e===this.lastDir&&(!this.fastParent||this.symlinkParents.size===0||!this.hasSymlinkAncestor(_.resolve(e))))return;let t=_.resolve(e);if(t===_.parse(t).root){this.dirSafe.add(t),this.lastDir=e;return}if(this.hasSymlinkAncestor(t))throw new k(`Refusing to write through archive-created symlink: ${t}`);if(this.dirSafe.has(t)){this.lastDir=e;return}let r=this.dirPromises.get(t);if(r)return r;let n=_.dirname(t),i=(async()=>{if(n!==t)await this.ensureDir(n);try{await Ci(t),this.dirSafe.add(t),this.lastDir=e,this.maybeApplyNoatime(t),this.notifyDirectoryCreated(t);return}catch(a){if(a.code!=="EEXIST")throw a}let s=await De(t);if(s.isSymbolicLink()){if(!this.isBoundaryOrAncestor(t)){let a=await Vt(t);if(!(await this.canonicalRoots()).some((d)=>re(a,d)))throw new k(`Directory symlink points outside allowed roots: ${t}`)}}else if(!s.isDirectory())throw new k(`Expected a directory at ${t}`);this.dirSafe.add(t),this.lastDir=e})();this.dirPromises.set(t,i);try{await i}finally{this.dirPromises.delete(t)}}async acquireSlot(){while(this.activeFiles>=this.concurrency)await new Promise((e)=>this.slotWaiters.push(e));if(this.activeFiles++,this.activeFiles>this.stats.maxActiveFiles)this.stats.maxActiveFiles=this.activeFiles}releaseSlot(){this.activeFiles--,this.slotWaiters.shift()?.()}async throttle(){while(this.bufferedBytes>this.maxBuffered)await new Promise((e)=>this.bufferWaiters.push(e))}notifyWrite(e){if(this.bufferedBytes-=e,this.bufferedBytes>this.stats.maxBufferedBytes)this.stats.maxBufferedBytes=this.bufferedBytes;if(this.bufferedBytes<=this.maxBuffered){let t=this.bufferWaiters.splice(0);for(let r of t)r()}}fail(e){if(!this.firstError)this.firstError=e}pendingFileDone(){if(this.pendingFiles--,this.completedFiles++,this.gcEvery>0&&this.completedFiles%this.gcEvery===0&&typeof globalThis.Bun?.gc==="function")globalThis.Bun.gc(!0);if(this.pendingFiles===0){let e=this.drainWaiters.splice(0);for(let t of e)t()}}identicalExisting(e,t,r){if(!this.skipIdentical)return!1;try{let n=wt(t);if(n.isSymbolicLink()||!n.isFile())return!1;if(n.size!==e.size)return!1;if((n.mode&4095)!==(r&4095))return!1;return Math.floor(n.mtimeMs/1e3)===Math.floor(e.mtime)}catch{return!1}}startFile(e,t){if(!this.firstFileStarted)this.firstFileStarted=!0,this.onFirstFileStart?.();let r=(e.mode||420)&~this.umask,n={target:t,mode:r,mtime:e.mtime,size:e.size,chunks:[],buffered:0,written:0,needsChmod:!1,done:!1,sync:!1,ready:kt,flushing:kt};if(this.currentFile=n,this.fileWritten=0,this.remainingData=e.size,this.remainingPadding=(T-e.size%T)%T,this.pendingFiles++,this.identicalExisting(e,t,r)){n.skip=!0,this.stats.identicalSkipped++;return}let i=this.syncLimit>0&&e.size<=this.syncLimit;if(n.sync=i,i)return;let s=(async()=>{await this.ensureDir(this.parentPath(t)),await this.acquireSlot();let a=pe.O_WRONLY|pe.O_CREAT|pe.O_EXCL|jt;try{try{if(n.handle=Jt(await Kt(t,a,r)),this.openHandles++,!this.firstFileOpened)this.firstFileOpened=!0,this.onFirstFileOpen?.()}catch(c){let d=c.code;if(d==="EEXIST"||d==="ELOOP"){let u=await De(t).catch(()=>{return});if(u?.isDirectory()&&!u.isSymbolicLink())throw new k(`Cannot replace directory with file: ${t}`);if(u){if(await Ue(t),this.invalidateDirectoryState(t),n.handle=Jt(await Kt(t,a,r)),this.openHandles++,!this.firstFileOpened)this.firstFileOpened=!0,this.onFirstFileOpen?.()}else if(n.handle=Jt(await Kt(t,a,r)),this.openHandles++,!this.firstFileOpened)this.firstFileOpened=!0,this.onFirstFileOpen?.()}else throw c}if((r&3584)!==0)n.needsChmod=!0}catch(c){throw this.fail(c),this.releaseSlot(),this.pendingFileDone(),c}})();n.ready=s,s.catch(()=>{})}async flushJob(e){if(e.chunks.length===0)return;if(await e.ready,!e.handle)throw new k(`Failed to open ${e.target}`);let t=e.chunks;e.chunks=[];let r=e.buffered;e.buffered=0;try{if(t.length===1){let n=t[0];await e.handle.write(n,0,n.byteLength,null)}else{let n=e.handle;if(typeof n.writev==="function")await n.writev(t);else for(let i of t)await e.handle.write(i,0,i.byteLength,null)}}finally{this.notifyWrite(r)}}writeData(e){let t=this.currentFile;if(!t)throw new k("Tar data appeared without a file header");if(t.skip){t.written+=e.byteLength;return}if(t.sync){t.chunks.push(e),t.buffered+=e.byteLength,t.written+=e.byteLength;return}return this.writeDataAsync(t,e)}async writeDataAsync(e,t){if(e.chunks.push(t),e.buffered+=t.byteLength,e.written+=t.byteLength,this.bufferedBytes+=t.byteLength,this.bufferedBytes>this.stats.maxBufferedBytes)this.stats.maxBufferedBytes=this.bufferedBytes;if(e.buffered>=4194304)e.flushing=e.flushing.then(()=>this.flushJob(e)),await e.flushing;if(this.bufferedBytes>this.maxBuffered)await this.throttle()}endFileData(){let e=this.currentFile;if(!e)return;if(this.currentFile=void 0,e.skip){if(e.written!==e.size)this.fail(new k(`Truncated data for ${e.target}: expected ${e.size}, got ${e.written}`));this.pendingFileDone();return}if(e.sync){if(e.written!==e.size){this.fail(new k(`Truncated data for ${e.target}: expected ${e.size}, got ${e.written}`)),this.pendingFileDone();return}if(this.writePool?.available){e.done=!0;try{return this.ensureParentSync(e.target),this.writePool.enqueue({path:e.target,chunks:e.chunks,size:e.size,mode:e.mode,mtime:e.mtime},this.workerDone)?.catch(this.workerDone)}catch(r){this.fail(r),this.pendingFileDone()}return}try{this.finishSyncFile(e)}catch(r){this.fail(r)}finally{this.pendingFileDone()}return}let t=(async()=>{await e.ready;try{if(await e.flushing,await this.flushJob(e),e.written!==e.size)throw new k(`Truncated data for ${e.target}: expected ${e.size}, got ${e.written}`);if(e.handle){if(e.needsChmod)await e.handle.chmod(e.mode);let r=e.mtime<0?new Date(e.mtime*1e3):e.mtime;await e.handle.utimes(r,r)}}finally{if(e.handle){let r=e.handle;e.handle=void 0,await r.close().catch(()=>{return}),this.openHandles--}}})().catch((r)=>{this.fail(r)}).finally(()=>{this.releaseSlot(),this.pendingFileDone()})}workerDone=(e)=>{if(e)this.fail(e);this.pendingFileDone()};finishSyncFile(e){if(e.done)return;if(e.done=!0,e.written!==e.size)throw new k(`Truncated data for ${e.target}: expected ${e.size}, got ${e.written}`);this.ensureParentSync(e.target);let t=pe.O_WRONLY|pe.O_CREAT|pe.O_EXCL|jt,r,n=!1;try{try{r=bt(e.target,t,e.mode)}catch(i){let s=i.code;if(s!=="EEXIST"&&s!=="ELOOP")throw i;let a=(()=>{try{return wt(e.target)}catch{return}})();if(a?.isDirectory()&&!a.isSymbolicLink())throw new k(`Cannot replace directory with file: ${e.target}`);if(a)wi(e.target),this.invalidateDirectoryState(e.target),r=bt(e.target,t,e.mode);else r=bt(e.target,t,e.mode)}if(!this.firstFileOpened)this.firstFileOpened=!0,this.onFirstFileOpen?.();if((e.mode&3584)!==0)n=!0;try{if(e.chunks.length===1)an(r,e.chunks[0]);else if(e.chunks.length>1)try{ki(r,e.chunks)}catch(s){let a=s.code;if(a!=="ENOSYS"&&a!=="EINVAL"&&a!=="ENOTSUP")throw s;for(let c of e.chunks)an(r,c)}if(n)rn(r,e.mode);let i=e.mtime<0?new Date(e.mtime*1e3):e.mtime;nn(r,i,i)}finally{tn(r)}}catch(i){throw i}}inlineHost(){if(this.inlineHostCache===void 0)this.inlineHostCache=process.platform==="linux"&&process.arch==="x64"&&typeof Bun<"u"&&/intel/i.test(xi()[0]?.model??"");return this.inlineHostCache}inlineEligible(){if(!this.fastTar||this.inlineFiles>=dn)return!1;let e=this.archiveBytes;if(e===void 0||e<=0||e>Ti)return!1;if(!this.writeWorkersAuto||this.syncLimit<=0)return!1;return this.inlineHost()}inlineNativeReady(){if(!this.inlineNativeChecked)this.inlineNativeChecked=!0,this.inlineNative=Zr();return this.inlineNative!==void 0}inlineEntry(e){return!this.skipIdentical&&!this.onEntry&&e<=vt&&this.inlineEligible()&&this.inlineNativeReady()}enqueueInline(e){if(this.inlineBytes>0&&this.inlineBytes+e.size>vt)this.flushInline();if(this.inlineJobs.push(e),this.inlineBytes+=e.size,this.inlineFiles++,this.inlineBytes>=vt||this.inlineJobs.length>=Li||this.inlineFiles>=dn)this.flushInline()}finishInlineJob(e,t){this.finishSyncFile({target:e.path,mode:e.mode,mtime:e.mtime,size:e.size,chunks:[t],buffered:t.byteLength,written:e.size,needsChmod:!1,done:!1,sync:!0,ready:kt,flushing:kt})}flushInline(){let e=this.inlineJobs;if(e.length===0)return;this.inlineJobs=[],this.inlineBytes=0;let t;try{t=Qr(this.inlineNative,e)}catch(n){for(let i=0;i<e.length;i++)this.fail(n),this.pendingFileDone();return}if(t.status!==void 0&&t.status<0){let n=Error(`Invalid write batch layout (${t.status})`);for(let i=0;i<e.length;i++)this.fail(n),this.pendingFileDone();return}let r=t.dataOffset;for(let n=0;n<e.length;n++){let i=e[n],s=t.buffer.subarray(r,r+i.size);r+=i.size;let a=t.status===void 0?1:t.results[n];if(a===0){this.stats.inlineNativeFiles++,this.pendingFileDone();continue}if(a<0){this.fail(Error(`Cannot write ${i.path} (errno ${-a})`)),this.pendingFileDone();continue}try{this.finishInlineJob(i,s)}catch(c){this.fail(c)}this.pendingFileDone()}}async handleDirectory(e,t){if(this.syncLimit>0)this.ensureDirSync(t);else await this.ensureDir(t);if(this.stats.directories++,!this.deferDirectoryMetadata)this.dirMeta.set(t,{mode:e.mode,mtime:e.mtime})}async handleSymlink(e,t){if(await this.ensureDir(this.parentPath(t)),await this.drainPendingFiles(),this.isBoundaryOrAncestor(t))throw new k(`Cannot replace a trusted path boundary with symlink: ${t}`);try{let r=await De(t);if(r.isDirectory()&&!r.isSymbolicLink())throw new k(`Cannot replace directory with symlink: ${t}`);await Ue(t),this.invalidateDirectoryState(t)}catch(r){if(r.code!=="ENOENT")throw r}await Ai(e.linkname,t);try{await Si(t,e.mtime,e.mtime)}catch(r){let n=r.code;if(n!=="ENOSYS"&&n!=="EPERM"&&n!=="ENOTSUP")throw r}this.invalidateDirectoryState(t),this.symlinkParents.add(t),this.stats.symlinks++}async handleHardlink(e,t){let r=this.resolveEntryTarget(e.linkname);await this.ensureDir(this.parentPath(t)),this.pendingHardlinks.push({target:t,linkTarget:r}),this.stats.hardlinks++}async handleEntry(e){if(this.stats.entries++,this.onEntry?.(e),!this.fastTar&&e.sparse)throw new k(`Sparse tar entries are not supported: ${e.name}`);if(e.type==="pax"||e.type==="globalPax"||e.type==="longname"||e.type==="longlink")return;let t;try{t=this.resolveEntryTarget(e.name)}catch(r){throw r}switch(e.type){case"dir":await this.handleDirectory(e,t);return;case"symlink":await this.handleSymlink(e,t);return;case"hardlink":await this.handleHardlink(e,t);return;case"fifo":case"char":case"block":this.stats.skipped++,this.onWarning?.(`Skipping special file in cache archive: ${e.name}`);return;case"file":this.startFile(e,t),this.stats.files++;return}}beginMeta(e){if(e.size>Mi)throw new k(`Tar metadata entry is too large (${e.size} bytes)`);if(this.meta={entry:e,remaining:e.size,padding:(T-e.size%T)%T,chunks:[],collected:0},this.state=e.size===0?"header":"meta",e.size===0)this.applyMeta()}applyMeta(){let e=this.meta;if(!e)return;this.meta=void 0;let t=Buffer.concat(e.chunks,e.collected);switch(e.entry.type){case"globalPax":{for(let[r,n]of Wt(t))this.globalPax.set(r,n);break}case"pax":{let r=new Map(this.globalPax);for(let[n,i]of Wt(t))r.set(n,i);this.pendingPax=r;break}case"longname":this.pendingLongName=t.toString("utf8").replace(/\0.*$/s,"");break;case"longlink":this.pendingLongLink=t.toString("utf8").replace(/\0.*$/s,"");break}}consumeMeta(e){let t=this.meta,r=Math.min(t.remaining,e.byteLength);if(r>0)t.chunks.push(Buffer.from(e.subarray(0,r))),t.collected+=r,t.remaining-=r;if(t.remaining===0)this.applyMeta(),this.remainingPadding=(T-t.collected%T)%T,this.state=this.remainingPadding>0?"padding":"header"}beginEntryFromHeader(e,t){let n=Yr(e,this.parsedBytes-T,!this.fastTar).entry;if(this.fastTar){if(n.type==="globalPax"||n.type==="longname"||n.type==="longlink")throw new k(`Fast archive contains unsupported metadata entry: ${n.type}`)}if(n.type==="pax"||n.type==="globalPax"||n.type==="longname"||n.type==="longlink"){this.beginMeta(n);return}if(this.pendingLongName!==void 0)n.name=this.pendingLongName;if(this.pendingLongLink!==void 0)n.linkname=this.pendingLongLink;if(this.pendingPax)n=Kr(n,this.pendingPax);if(this.pendingLongName=void 0,this.pendingLongLink=void 0,this.pendingPax=void 0,!this.fastTar&&n.type==="file"&&n.sparse)throw new k(`Sparse tar entries are not supported: ${n.name}`);if(this.remainingData=n.size,this.fileWritten=0,this.remainingPadding=(T-n.size%T)%T,n.type==="file"){this.startFile(n,this.resolveEntryTarget(n.name));let i=t-n.size-this.remainingPadding;if(!this.inlineEntry(n.size)&&!this.writePool&&this.writeWorkers>0&&this.currentFile?.sync&&(this.fastTar||++this.smallFiles>cn||i>cn*1024))this.writePool=new Yt(this.workerCount(),this.wide?{wide:!0}:void 0);if(this.stats.entries++,this.onEntry?.(n),this.stats.files++,this.state=n.size>0?"data":"padding",n.size===0)return this.endFileData()}else return this.state="padding",this.handleEntry(n)}async write(e){if(this.firstError)throw this.firstError;if(this.state==="done")return;this.signal?.throwIfAborted();try{let t=Buffer.isBuffer(e)?e:Buffer.from(e.buffer,e.byteOffset,e.byteLength),r=0;if(this.remainder.length>0){let n=T-this.remainder.length;if(t.length<n){this.remainder=Buffer.concat([this.remainder,t]);return}let i=Buffer.concat([this.remainder,t.subarray(0,n)]);if(this.remainder=Buffer.alloc(0),r=n,this.parsedBytes+=T,zt(i)){this.state="done";return}if(this.inlineJobs.length>0)this.flushInline();let s=this.beginEntryFromHeader(i,t.length-r);if(s)await s}while(r<t.length){if(this.firstError)throw this.firstError;switch(this.state){case"header":{if(t.length-r<T){this.remainder=Buffer.from(t.subarray(r)),r=t.length;break}let i=!this.onEntry&&this.inlineEligible()&&this.inlineNativeReady();if(this.fastTar&&!this.onEntry&&!this.pendingPax&&!this.skipIdentical&&(i||this.writePool?.available)&&t[r+156]===48&&!t[r+345]){let c=ce(t,r+124,12),d=r+T+Math.ceil(c/T)*T,u=i&&c<=vt;if(c>=0&&c<=this.syncLimit&&d<=t.length&&(u||this.writePool?.available)){let l=t.indexOf(0,r),p=t.toString("utf8",r,l<0?r+100:Math.min(r+100,l)),E=this.resolveEntryTarget(p);this.ensureParentSync(E);let h=ce(t,r+100,8)&4095||420,M=ce(t,r+136,12),S=t.subarray(r+T,r+T+c);if(this.stats.entries++,this.stats.files++,this.stats.fileBytes+=c,this.parsedBytes+=T,this.pendingFiles++,r=d,u){this.enqueueInline({path:E,chunks:[S],size:c,mode:h&~this.umask,mtime:M});break}let y=this.writePool.enqueue({path:E,chunks:[S],size:c,mode:h&~this.umask,mtime:M},this.workerDone);if(y)await y.catch(this.workerDone);break}}let s=t.subarray(r,r+T);if(r+=T,this.parsedBytes+=T,zt(s)){this.state="done";break}if(this.inlineJobs.length>0)this.flushInline();let a=this.beginEntryFromHeader(s,t.length-r);if(a)await a;break}case"meta":{let n=this.meta.remaining;this.consumeMeta(t.subarray(r));let i=n-(this.meta?.remaining??0);if(r+=i,i===0&&this.state==="meta")r=t.length;break}case"data":{let n=t.length-r,i=Math.min(n,this.remainingData);if(i>0){if(this.currentFile){let s=this.writeData(t.subarray(r,r+i));if(s)await s;this.stats.fileBytes+=i}this.remainingData-=i,this.fileWritten+=i,r+=i}if(this.bufferedBytes>this.maxBuffered)await this.throttle();if(this.remainingData===0){if(this.state=this.remainingPadding>0?"padding":"header",this.state==="header"){let s=this.endFileData();if(s)await s}}break}case"padding":{let n=Math.min(t.length-r,this.remainingPadding);if(r+=n,this.remainingPadding-=n,this.remainingPadding===0){if(this.state="header",this.currentFile){let i=this.endFileData();if(i)await i}}break}case"done":r=t.length;break}}if(this.remainder.length>0);}catch(t){throw await this.closeCurrentAndWait().catch(()=>{return}),t}}async closeCurrentAndWait(){if(this.flushInline(),this.currentFile)await this.endFileData();while(this.pendingFiles>0)await new Promise((e)=>this.drainWaiters.push(e));await this.writePool?.close()}async finish(){let e=this.remainder.length>0&&this.state!=="done",t=this.state==="data"&&this.remainingData>0,r=this.state==="padding"&&this.remainingPadding>0,n=this.state==="meta"&&this.meta&&this.meta.remaining>0;if(e||t||r||n){if(await this.closeCurrentAndWait(),e)throw new k(`Truncated tar header (${this.remainder.length} trailing bytes)`);if(t)throw new k(`Truncated tar data (${this.remainingData} bytes missing)`);if(r)throw new k(`Truncated tar padding (${this.remainingPadding} bytes missing)`);throw new k(`Truncated tar metadata (${this.meta?.remaining??0} bytes missing)`)}let i=performance.now();await this.closeCurrentAndWait(),this.finishWriterWaitMs=performance.now()-i;let s=performance.now();await this.resolveHardlinks(),this.finishHardlinkMs=performance.now()-s;let a=performance.now();if(this.applyDirectoryMetadata(),this.finishDirMetaMs=performance.now()-a,he())f("identicalSkipped",this.stats.identicalSkipped),f("skipIdentical",this.skipIdentical),f("cloneHardlinks",this.cloneHardlinks),f("fastParent",this.fastParent),f("finishWriterWaitMs",this.finishWriterWaitMs),f("finishHardlinkMs",this.finishHardlinkMs),f("finishDirMetaMs",this.finishDirMetaMs),f("hardlinkSourceMs",this.hardlinkSourceMs),f("hardlinkSafetyMs",this.hardlinkSafetyMs),f("hardlinkTargetPrepMs",this.hardlinkTargetPrepMs),f("hardlinkLinkMs",this.hardlinkLinkMs),f("hardlinkCount",this.pendingHardlinks.length),f("hardlinkConcurrency",this.hardlinkConcurrency);if(this.firstError)throw this.firstError;return this.stats}async checkHardlinkSource(e){let t=performance.now();for(let a of[...this.blockedSymlinks,...this.symlinkParents])if(re(e,a))throw new k(`Hardlink target is below an archive symlink: ${e}`);let r;try{r=await Vt(e)}catch(a){if(a.code==="ENOENT")return this.hardlinkSafetyMs+=performance.now()-t,{status:"missing"};throw a}if(!(await this.canonicalRoots()).some((a)=>re(r,a)))throw new k(`Hardlink target escapes allowed roots: ${e}`);this.hardlinkSafetyMs+=performance.now()-t;let i=performance.now(),s;try{s=await De(e,{bigint:!0})}catch(a){if(a.code==="ENOENT")return this.hardlinkSourceMs+=performance.now()-i,{status:"missing"};throw a}if(s.isSymbolicLink()||!s.isFile())throw new k(`Hardlink source is not a regular file: ${e}`);return this.hardlinkSourceMs+=performance.now()-i,{status:"ok",dev:s.dev,ino:s.ino,size:s.size}}hardlinkPathsConflict(e,t){return e===t||re(e,t)||re(t,e)}hardlinksConflict(e,t){return this.hardlinkPathsConflict(e.target,t.target)||this.hardlinkPathsConflict(e.target,t.linkTarget)||this.hardlinkPathsConflict(t.target,e.linkTarget)}async resolveOneHardlink(e){try{let t=await this.checkHardlinkSource(e.linkTarget);if(t.status==="missing")return{status:"missing"};let r=performance.now();await this.ensureDir(this.parentPath(e.target));try{let s=await De(e.target);if(s.isDirectory()&&!s.isSymbolicLink())throw new k(`Cannot replace directory with hardlink: ${e.target}`);await Ue(e.target),this.invalidateDirectoryState(e.target)}catch(s){if(s.code!=="ENOENT")throw s}this.hardlinkTargetPrepMs+=performance.now()-r;let n=performance.now();if(this.cloneHardlinks){await vi(e.linkTarget,e.target,pe.COPYFILE_FICLONE??2);let s;try{s=await De(e.target,{bigint:!0})}catch(a){throw await Ue(e.target).catch(()=>{return}),a}if(s.isSymbolicLink()||!s.isFile()||s.size!==t.size)throw await Ue(e.target).catch(()=>{return}),new k(`Clone source changed while copying: ${e.linkTarget}`);return this.hardlinkLinkMs+=performance.now()-n,{status:"linked"}}await Ei(e.linkTarget,e.target);let i;try{i=await De(e.target,{bigint:!0})}catch(s){throw await Ue(e.target).catch(()=>{return}),s}if(i.isSymbolicLink()||!i.isFile()||i.dev!==t.dev||i.ino!==t.ino)throw await Ue(e.target).catch(()=>{return}),new k(`Hardlink source changed while linking: ${e.linkTarget}`);return this.hardlinkLinkMs+=performance.now()-n,{status:"linked"}}catch(t){if(t.code==="ENOENT")return{status:"missing"};return{status:"error",error:t}}}async resolveHardlinks(){let e=this.pendingHardlinks,t=!0;while(e.length>0&&t){t=!1;let r=Array(e.length),n=[],i=0,s=-1,a,c=(u,l)=>{let p={index:u,item:l,promise:Promise.resolve()};p.promise=this.resolveOneHardlink(l).then((E)=>{if(r[u]=E,E.status==="error"){if(s<0||u<s)s=u,a=E.error}let h=n.indexOf(p);if(h>=0)n.splice(h,1)}),n.push(p)};try{while(i<e.length||n.length>0){while(i<e.length&&n.length<this.hardlinkConcurrency&&s<0){let u=e[i];if(n.some((l)=>this.hardlinksConflict(l.item,u)))break;c(i,u),i++}if(n.length===0)break;await Promise.race(n.map((u)=>u.promise))}}finally{if(n.length>0)await Promise.all(n.map((u)=>u.promise))}if(a)throw a;let d=[];for(let u=0;u<e.length;u++){let l=r[u];if(!l||l.status==="missing")d.push(e[u]);else if(l.status==="linked")t=!0}e=d}if(e.length>0){if(this.onDeferredHardlink){for(let r of e)this.onDeferredHardlink(r.target,r.linkTarget);return}throw new k(`Unresolved hardlink targets: ${e.map((r)=>r.target).join(", ")}`)}}applyDirectoryMetadata(){let e=[...this.dirMeta].sort((t,r)=>r[0].length-t[0].length);for(let[t,r]of e)try{let n=(r.mode||493)&~this.umask,i=new Date(r.mtime*1e3),s=wt(t);if(s.isSymbolicLink())continue;if(_.sep!=="/"||!s.isDirectory()){if(_.sep!=="/"){gi(t,n),bi(t,i,i);continue}throw new k(`Expected a directory at ${t}`)}let a=bt(t,pe.O_RDONLY|(pe.O_DIRECTORY??0)|jt);try{rn(a,n),nn(a,i,i)}finally{tn(a)}}catch(n){if(n.code!=="ENOENT")throw n}}}import{constants as Zt}from"node:fs";import*as Qt from"node:os";import*as V from"node:path";var Ii=/[*?[]/;function St(){let e=process.env.GITHUB_WORKSPACE;return e?V.resolve(e):process.cwd()}function Di(e){if(e==="~")return Qt.homedir();if(e.startsWith("~/")||e.startsWith("~\\"))return V.join(Qt.homedir(),e.slice(2));return e}function Ui(e){let t=e.trim();if(!t)return t;t=Di(t);let r=t.split(/[\\/]+/);for(let n=0;n<r.length;n++){if(r[n]==="..")throw new me(`Invalid pattern '${e}'. Relative pathing '.' and '..' is not allowed.`);if(r[n]==="."&&n!==0)throw new me(`Invalid pattern '${e}'. Relative pathing '.' and '..' is not allowed.`)}return t}function zi(e){let t=e.trim(),r=!1;while(t.startsWith("!"))r=!r,t=t.slice(1).trim();return{negate:r,value:t}}function Wi(e,t){return V.isAbsolute(e)?V.normalize(e):V.resolve(t,e)}function Hi(e){return Ii.test(e)}function $i(e,t){let r=Wi(Ui(e),t),n=V.parse(r),s=r.slice(n.root.length).split(V.sep).filter(Boolean),a=[];for(let c of s){if(Hi(c))break;a.push(c)}return a.length>0?V.join(n.root,...a):n.root}function er(e,t=St()){let r=new Set([V.resolve(t)]);for(let n of e){let{negate:i,value:s}=zi(n);if(i||!s||s.startsWith("#"))continue;try{r.add(V.resolve($i(s,t)))}catch{}}return[...r]}var za=Zt.S_IXUSR|Zt.S_IXGRP|Zt.S_IXOTH;import{closeSync as ho,constants as fn,createReadStream as mo,lstatSync as po,mkdtempSync as go,openSync as yo,opendirSync as wo,readFileSync as bo,readdirSync as ko,readlinkSync as vo,readSync as Eo,rmSync as So}from"node:fs";import{createRequire as Gi}from"node:module";var Va=Gi(import.meta.url);import{closeSync as ja,constants as ln,createReadStream as Xa,lstatSync as Za,openSync as Qa,readdirSync as eo,readSync as to,readlinkSync as ro}from"node:fs";var so=ln.O_RDONLY|(ln.O_NOFOLLOW??0);var xo=process.platform==="darwin"?{2:"ENOENT",12:"ENOMEM",13:"EACCES",20:"ENOTDIR",22:"EINVAL",24:"EMFILE",55:"ENOBUFS",62:"ELOOP",63:"ENAMETOOLONG"}:{2:"ENOENT",12:"ENOMEM",13:"EACCES",20:"ENOTDIR",22:"EINVAL",24:"EMFILE",36:"ENAMETOOLONG",40:"ELOOP",105:"ENOBUFS"};var Mo=fn.O_RDONLY|(fn.O_NOFOLLOW??0);var tr=new Uint8Array([81,42,77,24,0,0,0,0]);function rr(e){return e.byteLength>=4&&e[0]===80&&e[1]===42&&e[2]===77&&e[3]===24}function hn(e){return rr(e)||e.byteLength>=4&&e[0]===81&&e[1]===42&&e[2]===77&&e[3]===24}class Ct{buffer=Buffer.alloc(0);iterator;constructor(e,t){this.iterator=async function*(){if(e.byteLength>0)yield e;yield*t}()[Symbol.asyncIterator]()}async read(e){while(this.buffer.byteLength<e){let r=await this.iterator.next();if(r.done)throw Error(`Framed archive ended ${e-this.buffer.byteLength} bytes early`);this.buffer=Buffer.concat([this.buffer,Buffer.from(r.value)])}let t=this.buffer.subarray(0,e);return this.buffer=this.buffer.subarray(e),t}async*take(e){let t=e;while(t>0){if(this.buffer.byteLength===0){let n=await this.iterator.next();if(n.done)throw Error(`Framed archive ended ${t} bytes early`);this.buffer=Buffer.from(n.value)}let r=Math.min(t,this.buffer.byteLength);yield this.buffer.subarray(0,r),this.buffer=this.buffer.subarray(r),t-=r}}async readExact(e){let t=Buffer.allocUnsafe(e),r=0;while(r<e){if(this.buffer.byteLength===0){let i=await this.iterator.next();if(i.done)throw Error(`Framed archive ended ${e-r} bytes early`);this.buffer=Buffer.from(i.value)}let n=Math.min(e-r,this.buffer.byteLength);this.buffer.copy(t,r,0,n),this.buffer=this.buffer.subarray(n),r+=n}return t}async drain(){this.buffer=Buffer.alloc(0);while(!(await this.iterator.next()).done);}}async function nr(e){let t=await e.read(8),r=t.readUInt32LE(0);if(r<407710288||r>407710303)throw Error(`Expected a skippable frame, got magic 0x${r.toString(16)}`);let n=t.readUInt32LE(4);if(n>16777216)throw Error(`Framed archive metadata is too large: ${n} bytes`);let i=await e.read(n);return JSON.parse(i.toString("utf8"))}async function ji(e,t){let r=gt("zstd");if(!r)throw Error("Frame is not zstd compressed");let n=(async()=>{for await(let i of r)se("decompressed",i.byteLength),await t.write(i)})();n.catch((i)=>r.destroy(i));try{for await(let i of e)if(!r.write(i))await et(r);r.end(),await n}catch(i){throw r.destroy(i),await n.catch(()=>{return}),i}}async function mn(e,t,r){let n=new Ct(e,t);while(!0){let i=await nr(n);if(i.t==="f"){if(typeof i.n!=="number"||i.n<0)throw Error("Framed archive has an invalid frame length");await ji(n.take(i.n),r);continue}if(i.t==="FCA")continue;await n.drain();return}}import{Worker as Xi}from"node:worker_threads";var Zi=`
const { parentPort } = require("node:worker_threads");
const zlib = require("node:zlib");
const { zstdDecompressSync } = zlib;
const decodeOptions = {
    params: { [zlib.constants.ZSTD_d_windowLogMax]: 29 }
};
parentPort.on("message", (message) => {
    try {
        const input = message.input instanceof Uint8Array
            ? message.input
            : new Uint8Array(message.input);
        const decoded = zstdDecompressSync(input, decodeOptions);
        if (message.discard) {
            parentPort.postMessage({ id: message.id, bytes: decoded.byteLength });
            return;
        }
        let output;
        if (
            decoded.byteOffset === 0 &&
            decoded.byteLength === decoded.buffer.byteLength &&
            !(decoded.buffer instanceof SharedArrayBuffer)
        ) {
            output = new Uint8Array(decoded.buffer, 0, decoded.byteLength);
        } else {
            output = new Uint8Array(decoded.byteLength);
            output.set(decoded);
        }
        parentPort.postMessage(
            { id: message.id, output, bytes: decoded.byteLength },
            [output.buffer]
        );
    } catch (error) {
        parentPort.postMessage({
            id: message.id,
            error: String(error && error.message ? error.message : error)
        });
    }
});
`;class ir{concurrency;workers=[];queue=[];nextId=1;closed=!1;constructor(e){this.concurrency=e;let t=Math.max(1,Math.floor(e));for(let r=0;r<t;r++){let n=new Xi(Zi,{eval:!0}),i={worker:n,busy:!1,dead:!1};n.on("message",(s)=>this.onMessage(i,s)),n.on("error",(s)=>this.failWorker(i,s)),n.on("exit",(s)=>{if(!this.closed)this.failWorker(i,Error(`frame decode worker exited ${s}`))}),this.workers.push(i)}}get available(){return this.workers.filter((e)=>!e.dead).length}decode(e,t=!1){if(this.closed)return Promise.reject(Error("frame decoder pool is closed"));return new Promise((r,n)=>{this.queue.push({id:this.nextId++,input:e,discard:t,resolve:r,reject:n}),this.dispatch()})}dispatch(){if(this.closed)return;for(let e of this.workers){if(e.dead||e.busy)continue;let t=this.queue.shift();if(!t)return;e.busy=!0,e.job=t;try{let r=t.input;if(!(r.byteOffset===0&&r.byteLength===r.buffer.byteLength&&!(r.buffer instanceof SharedArrayBuffer))){let i=new Uint8Array(r.byteLength);i.set(r),r=i}e.worker.postMessage({id:t.id,input:r,discard:t.discard},[r.buffer])}catch(r){e.busy=!1,e.job=void 0,t.reject(r)}}}onMessage(e,t){let r=e.job;if(e.busy=!1,e.job=void 0,!r||t.id!==r.id)return;if(t.error!==void 0)r.reject(Error(String(t.error)));else r.resolve({output:t.output??null,bytes:Number(t.bytes)||0});this.dispatch()}failWorker(e,t){if(e.dead)return;e.dead=!0,e.busy=!1;let r=e.job;if(e.job=void 0,r?.reject(t),this.available===0)while(this.queue.length)this.queue.shift().reject(t);else this.dispatch()}async close(){if(this.closed)return;this.closed=!0;let e=Error("frame decoder pool closed");while(this.queue.length)this.queue.shift().reject(e);await Promise.all(this.workers.map(async(t)=>{t.dead=!0,t.job?.reject(e),t.job=void 0,await t.worker.terminate()}))}}async function pn(e,t,r,n,i={}){let s=i.discard===!0;if(!s&&!r)throw Error("feedFramedStreamParallel needs a sink unless discard=true");let a=new Ct(e,t),c=Math.max(1,n.concurrency+1),d=[],u=!1,l=!1,p,E,h,M=0,S=()=>{let x=E;E=void 0,x?.()},y=()=>{let x=h;h=void 0,x?.()},w=(async()=>{try{for(;;){if(u)return;let x=await nr(a);if(x.t==="f"){if(typeof x.n!=="number"||x.n<0)throw Error("Framed archive has an invalid frame length");let U=await a.readExact(x.n);while(!u&&d.length>=c)await new Promise((C)=>{h=C});if(u)return;let Z=M++,P=n.decode(U,s);P.catch(()=>{return}),d.push({index:Z,promise:P}),S();continue}if(x.t==="FCA")continue;await a.drain();return}}catch(x){p=x}finally{l=!0,S()}})(),g=0,O=0;try{for(;;){if(d.length>0){let x=d.shift();if(d.length<c)y();let U=await x.promise;if(g++,O+=U.bytes,!s&&U.output)await r.write(U.output);continue}if(l){if(p)throw p;break}await new Promise((x)=>{E=x})}}finally{u=!0,y(),S(),await w.catch(()=>{return}),await Promise.allSettled(d.map((x)=>x.promise))}return{frames:g,decompressedBytes:O}}import{createHash as Qi}from"node:crypto";import{accessSync as es,constants as ts,statSync as rs}from"node:fs";import*as gn from"node:path";function ns(e){let t=globalThis.Bun?.CryptoHasher;if(t)try{return new t("sha256").update(e).digest("hex")}catch{}return Qi("sha256").update(e).digest("hex")}function At(e,t,r=!1,n=process.platform){let i=e.slice();if(t)i.push(t);if(n==="win32"&&!r)i.push("windows-only");return i.push(Ur),ns(i.join("|"))}function is(e){let t=process.env.PATH??"",r=process.platform==="win32"?";":":",n=process.platform==="win32"?(process.env.PATHEXT??".EXE;.CMD;.BAT;.COM").split(";"):[""];for(let i of t.split(r)){if(!i)continue;for(let s of n){let a=gn.join(i,`${e}${s}`);try{if(!rs(a).isFile())continue;if(process.platform!=="win32")es(a,ts.X_OK);return a}catch{}}}return}function sr(){let e=(process.env.FAST_CACHE_COMPRESSION??"").trim().toLowerCase();if(e==="gzip")return"gzip";if(e==="zstd"||e==="zstd-without-long")return"zstd-without-long";let t=globalThis.Bun?.which;if(typeof t==="function")try{if(t("zstd"))return"zstd-without-long";return"gzip"}catch{}return is("zstd")?"zstd-without-long":"gzip"}var ss=[8,0,3,6,19,31,12,4,11,14,5,32,2,10,7,13,15,30,1,18,9,16,17],Xo=ss.map((e)=>`productionresultssa${e}.blob.core.windows.net`);function yn(e){return new Promise((t)=>setTimeout(t,e))}function ar(e){return e===429||e===502||e===503||e===504||e>=500}var _t={requests:0,retries:0,status429:0,status503:0};function as(e,t){if(_t.requests++,e===429)_t.status429++;if(e===503)_t.status503++;if(t)_t.retries++}function wn(e,t){return`${e.endsWith("/")?e:`${e}/`}${t}`}async function xt(e,t,r={}){let n=r.attempts??Wr,i=r.delayMs??Hr,s;for(let a=1;a<=n;a++){let c=new Headers(t.headers);if(c.set("User-Agent",Qe),r.token)c.set("Authorization",`Bearer ${r.token}`);for(let[d,u]of Object.entries(r.headers??{}))c.set(d,u);try{let d=await fetch(e,{...t,headers:c,signal:r.signal});as(d.status,!d.ok&&a<n&&ar(d.status));let u=await d.text(),l;try{l=u?JSON.parse(u):{}}catch{l={}}if(d.ok)return{status:d.status,headers:d.headers,body:l,text:u};let p=l.message??l.msg??u??`Cache service responded with ${d.status}`;if(a<n&&ar(d.status)){Q(`HTTP ${d.status} from ${e}; retrying in ${i} ms`),await yn(i),s=new te(p,d.status);continue}throw new te(p,d.status)}catch(d){if(d instanceof te&&!ar(d.statusCode??0))throw d;if(s=d,a<n){Q(`Request to ${e} failed: ${d.message}; retrying`),await yn(i);continue}throw d}}throw s instanceof Error?s:Error(String(s))}function os(e,t,r,n){return{async*[Symbol.asyncIterator](){let i=!1;try{while(!0){let s,a=new Promise((u,l)=>{s=setTimeout(()=>{r.abort(),l(Error(`Download made no progress for ${t} ms`))},t)}),c;try{c=await Promise.race([e.next(),a])}finally{if(s)clearTimeout(s)}if(c.done){i=!0;return}let d=c.value instanceof Uint8Array?c.value:new Uint8Array(c.value);if(d.byteLength===0)continue;n(d),yield d}}finally{if(!i){r.abort();try{await e.return?.()}catch{}}}}}}async function ge(e,t,r,n={}){let i=t.headers.get("content-length"),s=i?parseInt(i,10):void 0,a=t.body;if(!a)throw new te("Download response has no body",t.status);let c=a[Symbol.asyncIterator](),d=n.idleTimeoutMs??3e4,u=n.onChunk??(()=>{return}),l=0,p=new Uint8Array(0);while(p.byteLength<4){let h,M=new Promise((w,g)=>{h=setTimeout(()=>{r.abort(),g(Error(`Download made no progress for ${d} ms`))},d)}),S;try{S=await Promise.race([c.next(),M])}finally{if(h)clearTimeout(h)}if(S.done)break;let y=S.value instanceof Uint8Array?S.value:new Uint8Array(S.value);if(y.byteLength===0)continue;l+=y.byteLength,u(y),p=p.byteLength?Buffer.concat([p,y]):y}let E=os(c,d,r,(h)=>{l+=h.byteLength,u(h)});if(p.byteLength>0)ee("downloadFirstChunk");return{status:t.status,contentLength:s,first:p,rest:E,bytesRead:()=>l,url:e}}async function rt(e,t={}){let r=new AbortController,n=()=>r.abort();t.signal?.addEventListener("abort",n,{once:!0});let i=new Headers(t.headers);i.set("User-Agent",Qe);let s;ee("downloadRequestStart");try{s=await fetch(e,{method:"GET",headers:i,redirect:"follow",signal:r.signal})}catch(a){throw t.signal?.removeEventListener("abort",n),a}if(ee("downloadResponseHeaders"),!s.ok){let a=await s.text().catch(()=>"");throw t.signal?.removeEventListener("abort",n),new te(a||`Download failed with ${s.status}`,s.status)}return ge(e,s,r,{idleTimeoutMs:t.idleTimeoutMs,onChunk:(a)=>se("download",a.byteLength)})}function cs(e){let t=ft();if(!t)throw Error("Cache Service Url not found, unable to restore cache.");return wn(t,`_apis/artifactcache/${e}`)}var ds="application/json;api-version=6.0-preview.1",vn={version:"v1",async getCacheEntry(e,t,r,n,i){let s=[e,...t],a=At(r,n,i),c=`cache?keys=${encodeURIComponent(s.join(","))}&version=${a}`,d=await xt(cs(c),{method:"GET"},{token:Ze(),headers:{Accept:ds},attempts:2});if(d.status===204)return null;let u=d.body.archiveLocation;if(!u){let l=`Cache service responded with ${d.status}`;if(d.status===403&&d.text.includes("cache read denied:"))throw new te(d.text,d.status);throw Error(l)}return ct(u),{cacheKey:d.body.cacheKey??"",archiveLocation:u,version:a}}};function us(e){let t=ft();if(!t)throw Error("Cache Service Url not found, unable to restore cache.");return new URL(`/twirp/${zr}/${e}`,t).href}async function fs(e,t){return(await xt(us(e),{method:"POST",headers:{"Content-Type":"application/json",Accept:"application/json"},body:JSON.stringify(t)},{token:Ze(),attempts:5,delayMs:3e3})).body}var En={version:"v2",async getCacheEntry(e,t,r,n,i){let s=At(r,n,i),a={key:e,version:s};if(t.length>0)a.restore_keys=t;let c;try{c=await fs("GetCacheEntryDownloadURL",a)}catch(d){if(d instanceof te&&d.statusCode===403&&d.message.includes("cache read denied:"))throw d;throw d}if(!c.ok)return Q(`Cache not found for version ${s} of keys: ${[e,...t].join(", ")}`),null;if(!c.signed_download_url)throw Error("Cache not found.");return ct(c.signed_download_url),{cacheKey:c.matched_key||e,archiveLocation:c.signed_download_url,version:s}}};var nt=1048576,hs=256*nt,or=32;function Lt(e){let t=e?/^bytes\s+(\d+)-(\d+)\/(\d+)$/.exec(e.trim()):null;if(!t)throw Error("Range response has a missing or malformed Content-Range header");let r=Number(t[1]),n=Number(t[2]),i=Number(t[3]);if(!Number.isSafeInteger(r)||!Number.isSafeInteger(n)||!Number.isSafeInteger(i))throw Error("Range response has a non-numeric Content-Range header");if(n<r||i<=n)throw Error(`Range response has an invalid Content-Range ${r}-${n}/${i}`);return{start:r,end:n,total:i}}function ms(e,t,r,n){if(n>50)return Math.min(t,e+1);if(r>100&&r>n*2)return Math.max(2,e-1);return e}function Sn(e){let t=Number(process.env.FAST_CACHE_RANGE_BLOCK_BYTES);if(Number.isInteger(t)&&t>=65536&&t<=128*nt)return t;return e>=8?8*nt:4*nt}function ps(e){if(e===void 0)return 1;let t=Number(e);return Number.isInteger(t)&&t>=1&&t<=or?t:1}function Cn(e=process.env,t=process.platform,r=typeof Bun<"u"){if(!r)return 1;let n=e.FAST_CACHE_DOWNLOAD_CONCURRENCY;if(n!==void 0)return ps(n);if(ht(e,t))return 16;if(Pr(e,t))return 8;if(Br(e,t))return 8;return 1}function An(e){try{let t=new URL(e);return t.protocol==="https:"&&t.hostname.endsWith(".blob.core.windows.net")}catch{return!1}}function $e(e,t,r,n,i,s){let a={Range:`bytes=${t}-${r}`,"Accept-Encoding":"identity","User-Agent":Qe};if(n)a["If-Match"]=n;let c=setTimeout(()=>i.abort(),s);return fetch(e,{method:"GET",headers:a,redirect:"follow",signal:i.signal}).finally(()=>clearTimeout(c))}function Ce(e,t){let r=process.env[e];if(r===void 0||r==="")return t;let n=Number(r);return Number.isFinite(n)&&n>0?n:t}function Mt(e){let t=new AbortController;if(e.signal.aborted)t.abort();else e.signal.addEventListener("abort",()=>t.abort(),{once:!0});return t}async function gs(e,t={}){let r=(process.env.FAST_CACHE_RANGE_VARIANT??"").trim().toUpperCase(),n=(o)=>r.includes(o),i=t.idleTimeoutMs??3e4,s=Math.min(or,Math.max(1,Math.floor(t.concurrency??1))),a=Math.max(1,Math.floor(t.blockBytes??Sn(s))),c=Math.floor(Ce("FAST_CACHE_RANGE_INITIAL_BYTES",524288)),d=n("B")?Math.max(1,Math.min(a,c)):a,u=n("C")?Math.floor(Ce("FAST_CACHE_RANGE_PREFIX_RANGES",2)):0,l=n("C")?Math.max(1,Math.min(a,Math.floor(Ce("FAST_CACHE_RANGE_PREFIX_BYTES",1048576)))):a,p=n("D"),E=Math.max(1,Math.floor(Ce("FAST_CACHE_RANGE_PRIORITY_AHEAD",4))),h=n("E"),M=n("F"),S=Math.max(20,Math.floor(Ce("FAST_CACHE_RANGE_SLOW_MS",400))),y=M?Math.floor(Ce("FAST_CACHE_RANGE_MAX_HEDGES",2)):0,w=Math.max(2,Math.floor(Ce("FAST_CACHE_RANGE_SPLIT_PARTS",2))),g=Math.floor(Ce("FAST_CACHE_RANGE_RESERVE_CONNECTIONS",2)),O=(h||M)&&s>1?Math.min(s-1,Math.max(1,g)):0,x=O,U=Math.max(1,s-O),Z=new AbortController,P=()=>Z.abort();t.signal?.throwIfAborted(),t.signal?.addEventListener("abort",P,{once:!0});let C={wireBytes:0,logicalBytes:0,requests:0,hedges:0,splits:0,splitParts:0,hedgeReservedBytes:0},Ae=(o)=>{C.logicalBytes+=o.byteLength,se("download",o.byteLength)},z=he()?[]:null,q=performance.now(),J=()=>Math.round((performance.now()-q)*10)/10,ne=(o,m)=>{if(!z)return;z[o]={index:o,...m}},W=(o,m,b)=>{if(z&&z[o])z[o][m]=b},de=()=>{t.signal?.removeEventListener("abort",P),Z.abort()},ye=async()=>(de(),rt(e,{idleTimeoutMs:i,signal:t.signal}));ee("downloadRequestStart");let B=Mt(Z);C.requests++;let I=await $e(e,0,d-1,void 0,B,i);ee("downloadResponseHeaders"),ne(0,{bytes:0,startMs:0,headersMs:J(),firstChunkMs:null,bodyDoneMs:null,yieldMs:null,consumerWaitMs:null});let j=(o)=>{C.wireBytes+=o.byteLength,Ae(o)};if(I.status===200)return t.signal?.removeEventListener("abort",P),ge(e,I,B,{idleTimeoutMs:i,onChunk:j});if(I.status!==206)return B.abort(),ye();let H;try{H=Lt(I.headers.get("content-range"))}catch(o){throw B.abort(),de(),o}let Y=H.total,Ge=Math.min(d,Y)-1;if(H.start!==0||H.end!==Ge)throw B.abort(),de(),Error(`Range response ${H.start}-${H.end} does not match 0-${Ge}/${Y}`);let A=I.headers.get("content-length");if(A!==null&&Number(A)!==H.end-H.start+1)throw B.abort(),de(),Error("Range response Content-Length does not match Content-Range");let R=I.headers.get("etag");if(!R||R.startsWith("W/"))return B.abort(),ye();let K=H.end-H.start+1;W(0,"bytes",K);let D;try{D=await ge(e,I,B,{idleTimeoutMs:i,onChunk:j}),W(0,"firstChunkMs",J())}catch(o){throw B.abort(),de(),o}if(D.first.byteLength>K)throw B.abort(),de(),Error("Initial range exceeded the expected bytes");let X=[],G=Ge+1,le=0;while(G<Y){let o=le<u?l:a,m=Math.min(G+o,Y)-1;X.push({start:G,end:m,size:m-G+1}),G=m+1,le++}let Ne=Number(process.env.FAST_CACHE_RANGE_MAX_DUPLICATE_PCT??"5"),Ye=Number.isFinite(Ne)?Math.max(0,Math.min(100,Ne)):5,it=Math.floor(Ce("FAST_CACHE_RANGE_MAX_DUPLICATE_BYTES",16777216)),_e=Math.min(Math.floor(Y*Ye/100),it),Oe=[],we=new Set,Nt=0,pr=-1,gr=0,be,yr=!1,xe=0,Ke=[],In=()=>new Promise((o)=>{if(Z.signal.aborted||yr){o(!1);return}if(xe<x){xe++,o(!0);return}Ke.push(o)}),wr=()=>{xe=Math.max(0,xe-1);while(xe<x&&Ke.length>0){let o=Ke.shift();xe++,o(!0)}},Dn=()=>{while(Ke.length>0)Ke.shift()(!1)},Ot=(o,m,b)=>{if(o.status===412)throw Error("ETag changed while downloading; range request rejected");if(o.status===200)throw Error("Server ignored the Range header on a subsequent request");if(o.status!==206)throw new te(`Range request failed with ${o.status}`,o.status);let L=Lt(o.headers.get("content-range"));if(L.start!==m||L.end!==b||L.total!==Y)throw Error(`Range response ${L.start}-${L.end}/${L.total} does not match requested ${m}-${b}/${Y}`);if(o.headers.get("etag")!==R)throw Error("ETag changed while downloading");let N=o.headers.get("content-length"),v=b-m+1;if(N!==null&&Number(N)!==v)throw Error("Range response Content-Length does not match Content-Range")},br=(o)=>{let m=z?.[o.index+1];if(m&&m.headersMs===null)m.headersMs=J()},kr=(o)=>{let m=z?.[o.index+1];if(m&&m.firstChunkMs===null)m.firstChunkMs=J()},st=(o)=>{if(o.settled)return;o.settled=!0,W(o.index+1,"bodyDoneMs",J());for(let m of o.controllers)m.abort();if(o.controllers.clear(),gr++,gr===X.length)ee("downloadNetworkLastByte");o.resolve(o.buffer)},Ft=(o,m)=>{if(be===void 0)be=m;for(let b of Oe){if(!b||b.settled)continue;b.settled=!0;for(let L of b.controllers)L.abort();b.controllers.clear(),b.reject(be)}Z.abort()},Un=async(o)=>{let m=Mt(Z);o.controllers.add(m),C.requests++;try{let b=await $e(e,o.start,o.end,R,m,i);if(o.settled||m.signal.aborted)return;br(o),Ot(b,o.start,o.end);let L=await ge(e,b,m,{idleTimeoutMs:i}),N=0,v=(F)=>{if(o.settled||m.signal.aborted)return;if(N+F.byteLength>o.size)throw Error(`Range ${o.index} exceeded the expected ${o.size} bytes`);o.buffer.set(F,N),N+=F.byteLength,o.received=N,C.wireBytes+=F.byteLength,kr(o)};if(L.first.byteLength>0)v(L.first);for await(let F of L.rest){if(o.settled||m.signal.aborted)break;v(F)}if(o.settled||m.signal.aborted)return;if(N!==o.size)throw Error(`Range ${o.index} ended after ${N} of ${o.size} bytes`);st(o)}catch(b){if(m.signal.aborted||o.settled)return;Ft(o,b)}finally{if(o.controllers.delete(m),!m.signal.aborted)m.abort()}},zn=async(o,m,b,L)=>{if(!await In())return!1;let v=Mt(Z);o.controllers.add(v),C.requests++;let F=!1;try{let ue=await $e(e,m,b,R,v,i);if(o.settled||v.signal.aborted)return!1;br(o),Ot(ue,m,b);let ke=await ge(e,ue,v,{idleTimeoutMs:i}),fe=b-m+1,Me=0,Ve=(ve)=>{if(o.settled||v.signal.aborted)return;if(Me+ve.byteLength>fe)throw Error(`Range ${o.index} split part exceeded the expected ${fe} bytes`);o.buffer.set(ve,L+Me),Me+=ve.byteLength,C.wireBytes+=ve.byteLength,kr(o)};if(ke.first.byteLength>0)Ve(ke.first);for await(let ve of ke.rest){if(o.settled||v.signal.aborted)break;Ve(ve)}if(o.settled||v.signal.aborted)return!1;if(Me!==fe)throw Error(`Range ${o.index} split part ended after ${Me} of ${fe} bytes`);return F=!0,!0}catch(ue){if(v.signal.aborted||o.settled)return!1;return Ft(o,ue),!1}finally{if(o.controllers.delete(v),!v.signal.aborted)v.abort();wr()}},Wn=(o)=>{if(!h||o.splitStarted||o.settled)return!1;o.splitStarted=!0,o.hedgeAttempts=y,C.splits++;let m=o.received;for(let F of[...o.controllers])F.abort();o.controllers.clear();let b=o.size-m;if(b<=0)return st(o),!0;let L=Math.min(w,b),N=Math.ceil(b/L),v=[];for(let F=m;F<o.size;F+=N){let ue=Math.min(o.size,F+N)-1;C.splitParts++,v.push(zn(o,o.start+F,o.start+ue,F))}return Promise.all(v).then((F)=>{if(o.settled)return;if(F.every(Boolean))o.received=o.size,st(o)}).catch((F)=>{if(!o.settled)Ft(o,F)}),!0},Hn=(o)=>{if(!M||o.splitStarted||o.settled)return!1;if(o.hedgeAttempts>0||C.hedges>=y)return!1;if(xe>=x)return!1;let m=o.received,b=o.size-m;if(b<=0)return!1;if(C.hedgeReservedBytes+b>_e)return!1;o.hedgeAttempts++,C.hedges++,C.hedgeReservedBytes+=b,xe++;let L=o.start+m,N=o.end,v=Mt(Z);o.controllers.add(v),C.requests++;let F=new Uint8Array(b);return(async()=>{try{let ue=await $e(e,L,N,R,v,i);if(o.settled||v.signal.aborted)return;Ot(ue,L,N);let ke=await ge(e,ue,v,{idleTimeoutMs:i}),fe=0,Me=(Ee)=>{if(o.settled||v.signal.aborted)return;if(fe+Ee.byteLength>b)throw Error(`Range ${o.index} hedge exceeded the expected ${b} bytes`);F.set(Ee,fe),fe+=Ee.byteLength,C.wireBytes+=Ee.byteLength};if(ke.first.byteLength>0)Me(ke.first);for await(let Ee of ke.rest){if(o.settled||v.signal.aborted)break;Me(Ee)}if(o.settled||v.signal.aborted)return;if(fe!==b)throw Error(`Range ${o.index} hedge ended after ${fe} of ${b} bytes`);for(let Ee of[...o.controllers])if(Ee!==v)Ee.abort();let Ve=o.received,ve=Ve-m;if(ve<b)o.buffer.set(F.subarray(ve),Ve);o.received=o.size,st(o)}catch{}finally{if(o.controllers.delete(v),!v.signal.aborted)v.abort();wr()}})(),!0},vr=(o)=>{let m=Oe[o];if(m)return m;let b=X[o],L,N,v=new Promise((ue,ke)=>{L=ue,N=ke});v.catch(()=>{return});let F={index:o,start:b.start,end:b.end,size:b.size,buffer:new Uint8Array(b.size),received:0,settled:!1,hedgeAttempts:0,splitStarted:!1,controllers:new Set,promise:v,resolve:L,reject:N};return Oe[o]=F,we.add(o),ne(o+1,{bytes:b.size,startMs:J(),headersMs:null,firstChunkMs:null,bodyDoneMs:null,yieldMs:null,consumerWaitMs:null,consumerWaitStartMs:null}),Un(F),F},at=(o)=>{while(be===void 0&&Nt<X.length&&we.size<o&&(!p||Nt<=pr+E))vr(Nt++)},$n=async function*(o,m,b){let L=0;for await(let N of o){if(L+=N.byteLength,L>m)throw Error(`${b} exceeded the expected ${m} bytes`);yield N}if(L!==m)throw Error(`${b} ended after ${L} of ${m} bytes`)},Gn=(o,m)=>new Promise((b,L)=>{let N=!1,v=setTimeout(()=>{if(N)return;N=!0,b(null)},m);v.unref?.(),o.then((F)=>{if(N)return;N=!0,clearTimeout(v),b(F)},(F)=>{if(N)return;N=!0,clearTimeout(v),L(F)})});at(Math.max(1,U-1));let Yn={[Symbol.asyncIterator](){return async function*(){try{try{if(yield*$n(D.rest,K-D.first.byteLength,"Initial range"),W(0,"bodyDoneMs",J()),W(0,"yieldMs",J()),W(0,"consumerWaitMs",0),X.length===0)ee("downloadNetworkLastByte")}catch(o){throw be??o}at(U);for(let o=0;o<X.length;o++){if(be!==void 0)throw be;pr=o,at(U);let m=vr(o),b=performance.now();W(o+1,"consumerWaitStartMs",J());let L=null;for(;;){if(L=await Gn(m.promise,S).catch((v)=>{throw be??v}),L!==null)break;let N=!1;if(h&&!m.splitStarted&&!m.settled)N=Wn(m);else if(M&&!m.splitStarted&&m.hedgeAttempts===0&&!m.settled)N=Hn(m);if(!N){L=await m.promise.catch((v)=>{throw be??v});break}}W(o+1,"consumerWaitMs",Math.round((performance.now()-b)*10)/10),W(o+1,"yieldMs",J()),we.delete(o),at(U),Ae(L),yield L}}finally{yr=!0,t.signal?.removeEventListener("abort",P);for(let o of Oe){if(!o)continue;for(let m of o.controllers)m.abort();o.controllers.clear()}if(Dn(),Z.abort(),!B.signal.aborted)B.abort();if(f("rangeVariant",r),f("rangeLogicalBytes",C.logicalBytes),f("rangeWireBytes",C.wireBytes),f("rangeDuplicateBytes",Math.max(0,C.wireBytes-C.logicalBytes)),f("rangeHedgeReservedBytes",C.hedgeReservedBytes),f("rangeMaxDuplicateBytes",_e),f("rangeRequestCount",C.requests),f("rangeHedgeCount",C.hedges),f("rangeSplitCount",C.splits),f("rangeSplitParts",C.splitParts),z)f("downloadRangeEvents",z),f("downloadRangeCount",z.length)}}()}};return{status:206,contentLength:Y,first:D.first,rest:Yn,bytesRead:()=>C.logicalBytes,url:e,concurrency:U}}async function _n(e,t={}){if(process.env.FAST_CACHE_RANGE_VARIANT)return gs(e,t);let r=t.idleTimeoutMs??3e4,n=Math.min(or,Math.max(1,Math.floor(t.concurrency??1))),i=Math.max(1,Math.floor(t.blockBytes??Sn(n))),s=(()=>{let A=Number(process.env.FAST_CACHE_RANGE_WINDOW_BYTES);if(Number.isInteger(A)&&A>=i&&A<=1024*nt)return A;return Math.min(hs,Math.max(i,n*i))})(),a=new AbortController,c=()=>a.abort();t.signal?.throwIfAborted(),t.signal?.addEventListener("abort",c,{once:!0});let d=0,u=(A)=>{d+=A.byteLength,se("download",A.byteLength)},l=async()=>(t.signal?.removeEventListener("abort",c),a.abort(),rt(e,{idleTimeoutMs:r,signal:t.signal})),p=he(),E=performance.now(),h=p?[]:null,M=(A,R)=>{if(!h)return;h[A]={index:A,...R}},S=()=>Math.round((performance.now()-E)*10)/10;ee("downloadRequestStart");let y=await $e(e,0,i-1,void 0,a,r);if(ee("downloadResponseHeaders"),h)M(0,{bytes:0,startMs:0,headersMs:S(),firstChunkMs:null,bodyDoneMs:null,yieldMs:null,consumerWaitMs:null});if(y.status===200)return ge(e,y,a,{idleTimeoutMs:r,onChunk:u});if(y.status!==206)return l();let w;try{w=Lt(y.headers.get("content-range"))}catch(A){throw a.abort(),t.signal?.removeEventListener("abort",c),A}let g=w.total,O=Math.min(i,g)-1;if(w.start!==0||w.end!==O)throw a.abort(),t.signal?.removeEventListener("abort",c),Error(`Range response ${w.start}-${w.end} does not match 0-${O}/${g}`);let x=y.headers.get("content-length");if(x!==null&&Number(x)!==w.end-w.start+1)throw a.abort(),t.signal?.removeEventListener("abort",c),Error("Range response Content-Length does not match Content-Range");let U=y.headers.get("etag");if(!U||U.startsWith("W/"))return l();let Z=Math.ceil(g/i),P=O+1,C=(()=>{let A=g-P;if(A<=0||Z>=n)return i;let R=Math.ceil(A/n),K=65536;return Math.max(K,Math.min(i,Math.ceil(R/K)*K))})(),Ae=P>=g?0:Math.ceil((g-P)/C),z=Math.max(1,Math.min(n,Ae||1,Math.floor(s/C)||1)),q=new Map,J=1,ne,W=!1,de=(A)=>{if(ne!==void 0||W)return;let R=A===1?P:P+(A-1)*C,K=Math.min(R+C,g)-1,D=K-R+1;if(h)M(A,{bytes:D,startMs:S(),headersMs:null,bodyDoneMs:null,yieldMs:null,consumerWaitMs:null,consumerWaitStartMs:null});let X=(async()=>{let G=await $e(e,R,K,U,a,r);if(h&&h[A])h[A].headersMs=S();if(G.status===412)throw Error("ETag changed while downloading; range request rejected");if(G.status===200)throw Error("Server ignored the Range header on a subsequent request");if(G.status!==206)throw new te(`Range request failed with ${G.status}`,G.status);let le=Lt(G.headers.get("content-range"));if(le.start!==R||le.end!==K)throw Error(`Range response ${le.start}-${le.end} does not match requested ${R}-${K}`);if(le.total!==g)throw Error(`Range response total ${le.total} does not match ${g}`);if(G.headers.get("etag")!==U)throw Error("ETag changed while downloading");let Ne=G.headers.get("content-length");if(Ne!==null&&Number(Ne)!==D)throw Error("Range response Content-Length does not match Content-Range");let Ye=await ge(e,G,a,{idleTimeoutMs:r}),it=new Uint8Array(D),_e=0,Oe=(we)=>{if(_e+we.byteLength>D)throw Error(`Range ${A} exceeded the expected ${D} bytes`);it.set(we,_e),_e+=we.byteLength};if(Ye.first.byteLength>0)Oe(Ye.first);for await(let we of Ye.rest)Oe(we);if(_e!==D)throw Error(`Range ${A} ended after ${_e} of ${D} bytes`);if(A===Ae)ee("downloadNetworkLastByte");if(h&&h[A])h[A].bodyDoneMs=S();return it})();X.catch((G)=>{if(ne===void 0)ne=G;a.abort()}),q.set(A,X)},ye=(A)=>{while(ne===void 0&&!W&&J<=Ae&&q.size<A)de(J++)},B;try{if(B=await ge(e,y,a,{idleTimeoutMs:r,onChunk:u}),h&&h[0])h[0].firstChunkMs=S()}catch(A){throw a.abort(),t.signal?.removeEventListener("abort",c),ne??A}let I=w.end-w.start+1;if(h&&h[0])h[0].bytes=I;if(B.first.byteLength>I)throw a.abort(),t.signal?.removeEventListener("abort",c),Error(`Initial range exceeded the expected ${I} bytes`);let j=process.env.FAST_CACHE_ADAPTIVE_DOWNLOAD!=="0",H=z;ye(H-1);let Y=async function*(A,R,K){let D=0;for await(let X of A){if(D+=X.byteLength,D>R)throw Error(`${K} exceeded the expected ${R} bytes`);yield X}if(D!==R)throw Error(`${K} ended after ${D} of ${R} bytes`)},Ge={[Symbol.asyncIterator](){return async function*(){try{try{if(yield*Y(B.rest,I-B.first.byteLength,"Initial range"),h&&h[0])h[0].bodyDoneMs=S(),h[0].yieldMs=S(),h[0].consumerWaitMs=0}catch(R){throw ne??R}ye(H);let A=performance.now();for(let R=1;R<=Ae;R++){let K=q.get(R);if(!K)throw ne??Error("Range request was not started");let D=performance.now();if(h&&h[R])h[R].consumerWaitStartMs=S();let X;try{X=await K}catch(Ne){throw ne??Ne}let G=performance.now()-D;if(h&&h[R])h[R].consumerWaitMs=Math.round(G*10)/10,h[R].yieldMs=S();let le=D-A;if(j)H=ms(H,z,le,G);q.delete(R),ye(H),u(X),A=performance.now(),yield X}}finally{if(f("downloadWindowFinal",H),h)f("downloadRangeEvents",h),f("downloadRangeCount",h.length);if(W=!0,t.signal?.removeEventListener("abort",c),q.size)a.abort(),await Promise.allSettled(q.values()),q.clear()}}()}};return{status:206,contentLength:g,first:B.first,rest:Ge,bytesRead:()=>d,url:e,concurrency:z}}import{spawn as ws}from"node:child_process";import{lstatSync as bs,statSync as ks}from"node:fs";import*as Tt from"node:path";var xn=`#!/usr/bin/env python3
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
`;var vs=8,Es=4096,Ss=117440512,Cs=750,As={PATH:"/usr/sbin:/usr/bin:/sbin:/bin",LC_ALL:"C"},_s=(e,t,r)=>ws(e,t,r);function xs(e){let t=e.trim();if(!/^\d+$/.test(t))return 0;let r=Number(t);return Number.isSafeInteger(r)&&r<=Ss?r:0}function Mn(e,t={}){let r=t.env??process.env;if(r.FAST_CACHE_INODE_PREFETCH==="0"||r.GITHUB_ACTIONS!=="true"||r.RUNNER_ENVIRONMENT!=="github-hosted"||(t.platform??process.platform)!=="linux"||(t.arch??process.arch)!=="x64"||!(t.bun??typeof Bun<"u"))return;let n=new Set;for(let g of e){if(n.size>=vs)break;n.add(Tt.resolve(g))}if(n.size===0)return;let i,s,a,c,d,u="",l=0,p=!1,E=!1,h=t.rootDev,M=(g,O=!1)=>{if(E)return;if(E=!0,d!==void 0)clearTimeout(d);if(O){try{i?.kill("SIGTERM")}catch{}try{i?.unref?.()}catch{}i?.stdin?.destroy(),i?.stdout?.destroy()}a?.(g)},S=()=>{if(i)return;let g;try{g=(t.spawn??_s)("/usr/bin/sudo",["-n","--","/usr/bin/python3","-I","-S","-c",xn],{cwd:"/",env:As,shell:!1,stdio:["pipe","pipe","ignore"]})}catch{E=!0,s=Promise.resolve(0);return}i=g,s=new Promise((O)=>{a=O}),g.on("error",()=>M(0)),g.on("close",(O)=>M(O===0?xs(u):0)),g.stdin?.on("error",()=>M(0,!0)),g.stdin?.on("drain",()=>{p=!1}),g.stdout?.on("error",()=>M(0,!0)),g.stdout?.on("data",(O)=>{if(u.length<32)u+=String(O)})};return{created:(g)=>{if(c||E||p||l>=Es)return;let O=g;if(!n.has(O)&&!n.has(Tt.dirname(O)))return;let x;try{x=bs(O),h??=ks("/").dev}catch{return}if(x.isSymbolicLink()||!x.isDirectory())return;if(x.dev!==h||!Number.isSafeInteger(x.ino)||x.ino<=0)return;if(S(),!i?.stdin)return;try{p=!i.stdin.write(`${x.ino}
`),l++}catch{M(0,!0)}},stop:()=>{if(c)return c;if(!i||!s)return c=Promise.resolve(0);try{i.stdin?.end()}catch{M(0,!0)}if(!E)d=setTimeout(()=>M(0,!0),t.timeoutMs??Cs);return c=s}}}function lr(e){e.release?.()}function Ms(e){if(!e||e.length===0)throw new me("Path Validation Error: At least one directory or file path is required")}function Ls(e){if(e.length>512)throw new me(`Key Validation Error: ${e} cannot be larger than 512 characters.`);if(!/^[^,]*$/.test(e))throw new me(`Key Validation Error: ${e} cannot contain commas.`)}function Ln(e,t){let r=Rt.resolve(t),n=e.filter((i)=>!/[*?[]/.test(i));return er(n,r).filter((i)=>i!==r&&i!==Rt.parse(i).root)}function Ts(e=process.env){let t=e.FAST_CACHE_PARALLEL_DECOMPRESS;if(!t)return 0;let r=Number(t);if(!Number.isFinite(r)||r<1)return 0;return Math.min(32,Math.floor(r))}function Rs(e,t,r=process.env,n=process.platform){if(n!=="linux")return[];let i=r.FAST_CACHE_NOATIME;if(!(i==="1"||i===void 0&&ht(r,n)))return[];return Ln(e,t)}var Ns=16777216,Os=67108864,Fs=100;function Ps(e){return e.bun&&e.platform==="linux"&&e.arch==="x64"&&e.concurrency===8&&e.contentLength!==void 0&&e.contentLength>=Ns&&e.contentLength<=Os&&e.format==="zstd"&&e.framed&&e.connectMs<=Fs}function Bs(e,t){let r={connectStart:t,waitMs:0,lastByteAt:performance.now()};return{rest:{[Symbol.asyncIterator](){let i=e[Symbol.asyncIterator]();return{async next(){let s=performance.now();try{let a=await i.next();if(a.done)r.eofAt=performance.now(),ae("downloadEof");else r.lastByteAt=performance.now();return a}finally{r.waitMs+=performance.now()-s}},async return(s){if(i.return)return i.return(s);return{value:void 0,done:!0}},async throw(s){if(i.throw)return i.throw(s);throw s}}}},timing:r}}function Is(e){let t=tr.byteLength,r=e.contentLength===void 0?void 0:e.contentLength-t;if(e.first.byteLength>=t)return{...e,first:e.first.subarray(t),contentLength:r};let n=t-e.first.byteLength,i={[Symbol.asyncIterator](){return async function*(){for await(let s of e.rest){if(n>0){if(s.byteLength<=n){n-=s.byteLength,lr(s);continue}let a=s.release,c=s.subarray(n);if(a)c.release=a;n=0,yield c;continue}yield s}}()}};return{...e,first:new Uint8Array(0),rest:i,contentLength:r}}function cr(e){if(f("bodyWaitMs",e.waitMs),e.lastByteAt!==void 0)f("bodyLastMs",e.lastByteAt-e.connectStart);if(e.eofAt!==void 0)f("finishAfterBodyMs",performance.now()-e.eofAt)}async function Ds(e,t){let r=performance.now(),n=0,i=e.first.byteLength;if(e.first.byteLength>0){let c=performance.now();await t.write(e.first),n+=performance.now()-c,lr(e.first)}for await(let c of e.rest){i+=c.byteLength;let d=performance.now();await t.write(c),n+=performance.now()-d,lr(c)}if(e.contentLength!==void 0&&i!==e.contentLength)throw Error(`Incomplete download. Expected ${e.contentLength} bytes, got ${i}`);let a=performance.now()-r;return se("decompressed",i),{downloadMs:a,extractMs:n}}async function Us(e,t,r,n,i=!1){let s=gt(t,i);if(!s)return{...await Ds(e,r),decompressMs:0};let a=performance.now(),c=0,d=0,u=0,l=e.first.byteLength,p=(async()=>{for await(let h of s){u+=h.byteLength,se("decompressed",h.byteLength);let M=performance.now();await r.write(h),d+=performance.now()-M}})();p.catch((h)=>s.destroy(h));try{let h=e.first;if(h.byteLength>0){let M=performance.now(),S=h.release;if(!(S?s.write(h,S):s.write(h)))await et(s);c+=performance.now()-M}for await(let M of e.rest){n?.throwIfAborted(),l+=M.byteLength;let S=performance.now(),y=M.release;if(!(y?s.write(M,y):s.write(M)))await et(s);c+=performance.now()-S}if(s.end(),await p,e.contentLength!==void 0&&l!==e.contentLength)throw Error(`Incomplete download. Expected ${e.contentLength} bytes, got ${l}`)}catch(h){throw s.destroy(h),await p.catch(()=>{return}),h}let E=performance.now()-a;return f("decompressedBytes",u),{downloadMs:E,extractMs:d,decompressMs:c}}function dr(e){let t=e;if(t.name==="HttpError"&&typeof t.statusCode==="number"&&t.statusCode>=500)dt(`Failed to restore: ${t.message}`);else Pe(`Failed to restore: ${t.message??String(e)}`)}async function Tn(e,t,r=[],n={},i=!1){ae("restoreCacheStart"),Ms(e);let s=mt();if(!Dr(s)){ie(`Cache restore skipped: the effective cache-mode '${s}' does not permit reads.`),Q(`Skipped restore for paths [${e.join(", ")}] with primary key '${t}'.`);return}let a=[t,...r];if(a.length>10)throw new me("Key Validation Error: Keys are limited to a maximum of 10.");for(let g of a)Ls(g);let c=Xe();Q(`Cache service version: ${c}`);let d=sr(),u=c==="v2"?En:vn,l;ae("lookupStart"),Te("restore.lookup");try{l=await u.getCacheEntry(t,r,e,d,i)}catch(g){let O=g.message??"";if(O.includes($r)){dr(new Ut(O));return}dr(g);return}finally{Re("restore.lookup"),ae("lookupEnd")}if(!l){Q(`Cache not found for version of keys: ${a.join(", ")}`);return}try{f("downloadHost",new URL(l.archiveLocation).hostname)}catch{}if(c==="v2")if(l.cacheKey!==t)ie(`Cache hit for restore-key: ${l.cacheKey}`);else ie(`Cache hit for: ${l.cacheKey}`);if(n.lookupOnly)return ie("Lookup only - skipping download"),l.cacheKey;let p=St(),E=er(e,p),h=Rs(e,p),M=16777216,S,y=new Xt({destination:p,allowedRoots:E,noatimeRoots:h,onDirectoryCreated:(g)=>S?.created(g),onFirstFileStart:()=>ee("firstFileStart"),onFirstFileOpen:()=>ee("firstFileOpen"),concurrency:parseInt(process.env.FAST_CACHE_EXTRACT_CONCURRENCY??"64",10),maxBufferedBytes:parseInt(process.env.FAST_CACHE_MAX_BUFFERED_BYTES??String(134217728),10),onWarning:(g)=>Q(g)}),w;try{let g=performance.now();ae("connectStart"),Te("restore.connect");let O=parseInt(process.env.FAST_CACHE_SOCKET_TIMEOUT_MS??"30000",10),x=Cn();w=x>1&&An(l.archiveLocation)?await _n(l.archiveLocation,{concurrency:x,idleTimeoutMs:O}):await rt(l.archiveLocation,{idleTimeoutMs:O}),Re("restore.connect"),ae("connectEnd");let Z=performance.now()-g;f("downloadMode",w.concurrency!==void 0?"ranges":"single"),f("downloadConcurrency",w.concurrency??1);let P=he()?Bs(w.rest,g):void 0,C=P?{...w,rest:P.rest}:w;if(f("downloadBytes",w.contentLength??0),w.contentLength!==void 0)ie(`Cache Size: ~${Math.round(w.contentLength/1048576)} MB (${w.contentLength} B)`);if(w.first.byteLength===0)throw Error("Downloaded cache archive is empty");if(process.env.FAST_CACHE_INODE_PREFETCH==="1"||w.contentLength===void 0||w.contentLength>=M)S=Mn(Ln(e,p));let z=Gr(w.first),q=rr(w.first),J=hn(w.first),ne=J&&!q?Is(C):C;if(J&&process.env.FAST_CACHE_FAST_TAR!=="0")y.setFastTar(!0);y.setArchiveBytes(w.contentLength);let W=q?Ts():0,de=q&&typeof Bun>"u"&&W===0,ye=!de&&W===0&&Ps({bun:typeof Bun<"u",platform:process.platform,arch:process.arch,concurrency:w.concurrency,contentLength:w.contentLength,format:z,framed:q,connectMs:Z});if(f("pipelinedZstd",ye),q&&W>0){ae("extractStart"),Te("restore.extract");let j=new ir(W);try{let H=await pn(C.first,C.rest,y,j),Y=await y.finish();if(P)cr(P.timing);return Re("restore.extract",{meta:{format:z,framed:!0,parallelDecompress:W}}),f("parallelDecompressConcurrency",W),f("parallelDecompressFrames",H.frames),f("parallelDecompressedBytes",H.decompressedBytes),f("entries",Y.entries),f("files",Y.files),f("directories",Y.directories),f("symlinks",Y.symlinks),f("hardlinks",Y.hardlinks),f("peakExtractBuffer",Y.maxBufferedBytes),f("inlineNativeFiles",Y.inlineNativeFiles),f("noatimeRoots",Y.noatimeRoots),ie("Cache restored successfully"),l.cacheKey}finally{await j.close().catch(()=>{return})}}if(de){ae("extractStart"),Te("restore.extract"),await mn(C.first,C.rest,y);let j=await y.finish();if(P)cr(P.timing);return Re("restore.extract",{meta:{format:z,framed:!0}}),f("entries",j.entries),f("files",j.files),f("directories",j.directories),f("symlinks",j.symlinks),f("hardlinks",j.hardlinks),f("peakExtractBuffer",j.maxBufferedBytes),f("inlineNativeFiles",j.inlineNativeFiles),f("noatimeRoots",j.noatimeRoots),ie("Cache restored successfully"),l.cacheKey}ae("extractStart"),Te("restore.extract");let B=await Us(ne,z,y,void 0,ye),I=await y.finish();if(P)cr(P.timing);if(Re("restore.extract",{meta:{format:z,downloadMs:B.downloadMs,decompressMs:B.decompressMs,extractorMs:B.extractMs}}),f("entries",I.entries),f("files",I.files),f("directories",I.directories),f("symlinks",I.symlinks),f("hardlinks",I.hardlinks),f("peakExtractBuffer",I.maxBufferedBytes),q)f("inlineNativeFiles",I.inlineNativeFiles);if(f("noatimeRoots",I.noatimeRoots),f("openFileHandles",y.openFileHandles),y.openFileHandles>0)Pe(`${y.openFileHandles} file handle(s) were left open`);return ie("Cache restored successfully"),l.cacheKey}catch(g){await y.finish().catch(()=>{return}),dr(g);return}finally{if(S){let g=await S.stop().catch(()=>0);if(f("inodePrefetchBytes",g),!g)Q("No inode table prefetch advice was issued")}}}var Rn=1048576,rd=16*Rn,nd=128*Rn;import{closeSync as ad,constants as zs,lstatSync as od,openSync as cd,readdirSync as dd,readSync as ld}from"node:fs";var ud=zs.O_NOFOLLOW??0;var Ws="path",Hs="key",$s="restore-keys";var Gs="enableCrossOsArchive",Ys="fail-on-cache-miss",Ks="lookup-only",Nn="cache-hit",Vs="cache-primary-key",qs="cache-matched-key",Fn="CACHE_KEY",Pn="CACHE_RESULT",Js="GITHUB_REF";class fr{saveState(e,t){xr(e,t)}getState(e){return Mr(e)}}class hr{saveState(e,t){if(e===Fn)Je(Vs,t);else if(e===Pn&&t)Je(qs,t)}getState(){return""}}function On(e,t){let r=[];for(let n of ot(e,t).split(`
`)){let i=n.startsWith("!")?"!"+n.slice(1).trim():n.trim();if(i)r.push(i)}return r}function ur(e){return ot(e).toLowerCase()==="true"}function js(e,t){return t.localeCompare(e,void 0,{sensitivity:"accent"})===0}function Xs(){if(process.env[Js])return!0;return Pe("Caching requires a branch or tag ref."),!1}async function Bn(e,t=!1,r={}){try{return await Zs(e,r)}catch(n){if(Tr(n instanceof Error?n:String(n)),t)process.exit(1)}}async function Zs(e,t){let r=t.isCacheFeatureAvailable??Ir,n=t.restoreCache??Tn;if(!await r()){Pe("Cache service is not available. Skipping restore."),Je(Nn,"false");return}if(!Xs())return;let i=ot(Hs,{required:!0});e.saveState(Fn,i);let s=On(Ws,{required:!0}),a=On($s),c=ur(Ks),d=ur(Ys),u=ur(Gs),l=await n(s,i,a,{lookupOnly:c},u);if(!l){if(d)throw Error(`No cache entry was found for key: ${i}`);else ie(`Cache not found for key: ${i}`);return}e.saveState(Pn,l);let p=js(i,l);return Je(Nn,p?"true":"false"),ie(p?`Cache hit for: ${l}`:`Cache hit for restore-key: ${l}`),l}var Qs=performance.now(),ea=process.env.FAST_CACHE_STARTUP_TRACE==="1",mr=(e)=>{if(ea)process.stderr.write(`[startup] cli ${e} t=${process.uptime().toFixed(3)}s
`)};mr("entry");async function ta(){let e=process.argv[2]??process.env.FAST_CACHE_MODE??"restore";if(e!=="restore"&&e!=="restore-only")throw Error(`Unknown cache action mode: ${e}`);mr("before runMain"),Or();for(let[r,n]of Object.entries(Er(Qs,performance.now())))f(r,n);let t=0;try{await Bn(e==="restore-only"?new hr:new fr,!1)}finally{ae("actionWorkDone"),Fr(),t=Rr()?1:0}mr("after runMain"),process.exit(t)}ta().catch((e)=>{console.error(e),process.exit(1)});
