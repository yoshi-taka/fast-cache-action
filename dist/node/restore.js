var Se={timeOriginMs:performance.timeOrigin,firstModulePerfMs:performance.now(),firstModuleEpochMs:performance.timeOrigin+performance.now()};function at(e){let t=process.env[e];if(t===void 0||t==="")return;let r=Number(t);return Number.isFinite(r)&&r>0?r:void 0}function ce(e){return Math.round(e*10)/10}function Wt(e,t){let r=at("FAST_CACHE_SPAWN_EPOCH_MS"),n=at("FAST_CACHE_BOOTSTRAP_LOADED_MS"),i=at("FAST_CACHE_BOOTSTRAP_HANDOFF_MS"),s=r??Se.timeOriginMs,a=Se.timeOriginMs+t,o={};if(n!==void 0)o.startupSpawnToBootstrapLoadedMs=ce(n-s),o.startupBootstrapLoadedToHandoffMs=i!==void 0?ce(i-n):0;else o.startupSpawnToBootstrapLoadedMs=0,o.startupBootstrapLoadedToHandoffMs=0;if(i!==void 0)o.startupHandoffToRuntimeMs=ce(Se.timeOriginMs-i);else o.startupHandoffToRuntimeMs=0;return o.startupRuntimeToFirstModuleMs=ce(Se.firstModulePerfMs),o.startupFirstModuleToEntryMs=ce(e-Se.firstModulePerfMs),o.startupEntryToMetricsBeginMs=ce(t-e),o.startupSpawnToMetricsBeginMs=ce(a-s),o}var ot=globalThis.fetch;if(process.platform!=="win32"&&process.env.FAST_CACHE_PRECONNECT!=="0"&&ot&&typeof ot.preconnect==="function")for(let e of["ACTIONS_RESULTS_URL","ACTIONS_CACHE_URL"]){let t=process.env[e];if(!t)continue;try{let r=ot.preconnect(t);if(r&&typeof r.catch==="function")r.catch(()=>{return})}catch{}}import{appendFileSync as Ht}from"node:fs";import{randomUUID as sn}from"node:crypto";var $t=!1;function an(e){return`INPUT_${e.replace(/ /g,"_").toUpperCase()}`}function pe(e){return e.replace(/%/g,"%25").replace(/\r/g,"%0D").replace(/\n/g,"%0A")}function Gt(e){return pe(e).replace(/:/g,"%3A").replace(/,/g,"%2C")}function Kt(e,t,r){if(!e)return!1;if(r.includes(`
`)||r.includes("\r")){let n=`ghadelimiter_${sn()}`;Ht(e,`${t}<<${n}
${r}
${n}
`,"utf8")}else Ht(e,`${t}=${r}
`,"utf8");return!0}function Pe(e,t){let r=process.env[an(e)]??"";if(t?.trimWhitespace!==!1)r=r.trim();if(t?.required&&!r)throw Error(`Input required and not supplied: ${e}`);return r}function Ce(e,t){if(!Kt(process.env.GITHUB_OUTPUT,e,t))process.stdout.write(`::set-output name=${Gt(e)}::${pe(t)}
`)}function Yt(e,t){if(!Kt(process.env.GITHUB_STATE,e,t))process.stdout.write(`::save-state name=${Gt(e)}::${pe(t)}
`)}function Vt(e){return process.env[`STATE_${e}`]??""}function Be(e){if(e)process.stdout.write(`::add-mask::${pe(e)}
`)}function qt(){return process.env.RUNNER_DEBUG==="1"}function z(e){process.stdout.write(`${e}
`)}function T(e){if(qt())process.stdout.write(`${e}
`)}function de(e){process.stdout.write(`::warning::${pe(e)}
`)}function De(e){process.stdout.write(`::error::${pe(e)}
`)}function Jt(e){$t=!0,De(e instanceof Error?e.message:e)}function jt(){return $t}import{appendFileSync as on}from"node:fs";var re=!!process.env.FAST_CACHE_METRICS_FILE||process.env.FAST_CACHE_METRICS==="1"||process.env.RUNNER_DEBUG==="1",ct=[],ue={},ge={},Ie=new Map,dt=performance.now(),Xt=process.cpuUsage(),le=Ue(),_e;function Ue(){try{return process.memoryUsage.rss()}catch{return 0}}function ne(){return re}function Zt(){if(!re)return;dt=performance.now(),Xt=process.cpuUsage(),le=Ue(),Ie.clear(),ct.length=0;for(let e of Object.keys(ue))delete ue[e];_e??=setInterval(()=>{let e=Ue();if(e>le)le=e},50),_e.unref?.()}function ae(e){if(!re)return;Ie.set(e,performance.now())}function oe(e,t){if(!re)return;let r=Ie.get(e);if(r===void 0)return;Ie.delete(e);let n=performance.now();if(ct.push({name:e,startMs:r,endMs:n,bytes:t?.bytes,meta:t?.meta}),t?.bytes!==void 0)ue[e]=(ue[e]??0)+t.bytes;if(t?.meta)Object.assign(ge,t.meta)}function H(e,t){if(re)ue[e]=(ue[e]??0)+t}function f(e,t){if(re)ge[e]=t}function W(e){if(re)ge[`mark.${e}Ms`]=Math.round((performance.now()-dt)*10)/10}function Y(e){if(re&&ge[`mark.${e}Ms`]===void 0)W(e)}function Qt(){if(!re)return;let e=Ue();if(e>le)le=e;let t=process.cpuUsage(Xt),r=performance.now()-dt;try{let a=process.memoryUsage();ge.memoryEnd={heapUsed:a.heapUsed,heapTotal:a.heapTotal,external:a.external,arrayBuffers:a.arrayBuffers,rss:a.rss}}catch{}let n={};for(let a of ct){let o=(a.endMs??performance.now())-a.startMs;n[a.name]=(n[a.name]??0)+o}let i={wallMs:r,cpuUserMs:t.user/1e3,cpuSystemMs:t.system/1e3,peakRssBytes:le,spans:n,bytes:{...ue},meta:{...ge}};if(_e)clearInterval(_e),_e=void 0;let s=process.env.FAST_CACHE_METRICS_FILE;if(s)on(s,`${JSON.stringify(i)}
`,"utf8");T(`[metrics] wall=${r.toFixed(1)}ms cpu=${(i.cpuUserMs+i.cpuSystemMs).toFixed(1)}ms rss=${Math.round(le/1048576)}MiB`);for(let[a,o]of Object.entries(n).sort((c,l)=>l[1]-c[1]))T(`[metrics] ${a}=${o.toFixed(1)}ms`);return i}function cn(){let e=process.env.GITHUB_SERVER_URL;if(!e)return!1;let t=new URL(e).hostname.toLowerCase();return t!=="github.com"&&![".ghe.com",".localhost"].some((r)=>t.endsWith(r))}function xe(){if(cn())return"v1";return process.env.ACTIONS_CACHE_SERVICE_V2?"v2":"v1"}function ze(){if(xe()==="v2")return process.env.ACTIONS_RESULTS_URL||"";return process.env.ACTIONS_CACHE_URL||process.env.ACTIONS_RESULTS_URL||""}function We(e=process.env,t=process.platform){return t==="linux"&&e.GITHUB_ACTIONS==="true"&&e.RUNNER_ENVIRONMENT==="github-hosted"}function er(e=process.env,t=process.platform){return t==="darwin"&&e.GITHUB_ACTIONS==="true"&&e.RUNNER_ENVIRONMENT==="github-hosted"}function tr(e=process.env,t=process.platform){return t==="win32"&&e.GITHUB_ACTIONS==="true"&&e.RUNNER_ENVIRONMENT==="github-hosted"}function rr(){if(xe()==="v2")return!!process.env.ACTIONS_RESULTS_URL;return!!process.env.ACTIONS_CACHE_URL}var dn=["none","read","write","write-only"];function He(){return(process.env.ACTIONS_CACHE_MODE||"").trim().toLowerCase()}function nr(e=He()){if(!dn.includes(e))return!0;return e==="read"||e==="write"}function Ae(){let e=process.env.ACTIONS_RUNTIME_TOKEN;if(!e)throw Error("Unable to get the ACTIONS_RUNTIME_TOKEN env variable");return e}import*as it from"node:path";var ir="1.0";var sr="github.actions.results.api.v1.CacheService",Me="@actions/cache-6.2.0",ar=2,or=5e3,cr="cache read denied:";class j extends Error{name="ValidationError"}class lt extends Error{name="CacheReadDeniedError"}class P extends Error{name="HttpError";statusCode;constructor(e,t){super(e),this.statusCode=t}}class y extends Error{name="ArchiveError"}import{constants as ln,createGunzip as un,createGzip as Ss,createZstdCompress as Cs,createZstdDecompress as fn,zstdCompressSync as _s}from"node:zlib";function dr(e){if(e.length>=4){if(e[0]===40&&e[1]===181&&e[2]===47&&e[3]===253)return"zstd";if(e[0]>=80&&e[0]<=95&&e[1]===42&&e[2]===77&&e[3]===24)return"zstd";if(e[0]===31&&e[1]===139)return"gzip"}return"tar"}function Ge(e,t=!1){switch(e){case"zstd":{let r={chunkSize:524288,readableHighWaterMark:524288,writableHighWaterMark:4194304,params:{[ln.ZSTD_d_windowLogMax]:29}};return fn(r)}case"gzip":return un();case"tar":return}}function Le(e){return new Promise((t,r)=>{let n=!1,i=()=>{e.off("drain",a),e.off("error",o)},s=(c)=>{if(n)return;if(n=!0,i(),c)r(c);else t()},a=()=>s(),o=(c)=>s(c);if(e.once("drain",a),e.once("error",o),!e.writableNeedDrain){s();return}queueMicrotask(()=>{if(!e.writableNeedDrain)s()})})}import{spawnSync as Mn}from"node:child_process";import{chmodSync as Ln,closeSync as kr,constants as X,fchmodSync as vr,futimesSync as Er,lstatSync as Ye,mkdirSync as Tn,openSync as Ve,realpathSync as Sr,unlinkSync as Rn,utimesSync as On,writeSync as Cr,writevSync as Nn}from"node:fs";import{copyFile as Fn,link as Pn,lstat as fe,lutimes as Bn,mkdir as Dn,open as yt,realpath as wt,symlink as In,unlink as he}from"node:fs/promises";import{availableParallelism as Un,cpus as zn}from"node:os";import*as k from"node:path";var E=512,Ls=20*E,Ts=Buffer.alloc(E);function Te(e,t,r){if(e[t]===0)return"";let n=t,i=t+r;while(n<i&&e[n]!==0)n++;return e.toString("utf8",t,n)}function K(e,t,r){if(e[t]&128){let a=(e[t]&64)!==0?-1:0;for(let o=t;o<t+r;o++){let c=o===t?e[o]&127:e[o];a=a*256+c}return a}let n=t+r;while(t<n&&(e[t]===0||e[t]===32))t++;while(n>t&&(e[n-1]===0||e[n-1]===32))n--;let i=0;for(let s=t;s<n;s++){let a=e[s]-48;if(a<0||a>7){let o=parseInt(e.toString("ascii",t,n),8);return Number.isNaN(o)?0:o}i=i*8+a}return i}function lr(e,t=0,r=!0){if(e.length<E)throw new y("Tar header is shorter than 512 bytes");if(r){let c=K(e,148,8),l=0,d=0;for(let h=0;h<E;h++){let w=h>=148&&h<156?32:e[h];l+=w,d+=w>127?w-256:w}if(c!==l&&c!==d)throw new y(`Tar header checksum mismatch at offset ${t}: expected ${c}, got ${l}`)}let n=Te(e,0,100),i=Te(e,345,155),s=i?`${i}/${n}`:n,a=String.fromCharCode(e[156]||48),o;switch(a){case"0":case"\x00":case"7":o="file";break;case"1":o="hardlink";break;case"2":o="symlink";break;case"3":o="char";break;case"4":o="block";break;case"5":o="dir";break;case"6":o="fifo";break;case"S":o="file";break;case"x":o="pax";break;case"g":o="globalPax";break;case"L":o="longname";break;case"K":o="longlink";break;default:throw new y(`Unsupported tar type flag '${a}' for entry ${s}`)}return{entry:{name:s,mode:K(e,100,8)&4095,uid:K(e,108,8),gid:K(e,116,8),size:K(e,124,12),mtime:K(e,136,12),type:o,linkname:Te(e,157,100),uname:Te(e,265,32),gname:Te(e,297,32),devmajor:K(e,329,8),devminor:K(e,337,8),sparse:a==="S"},headerOffset:t}}function ut(e){if(e.length<E)return!1;for(let t=0;t<E;t++)if(e[t]!==0)return!1;return!0}function ft(e){let t=new Map,r=0;while(r<e.length){let n=r;while(n<e.length&&e[n]!==32)n++;if(n>=e.length)break;let i=parseInt(e.toString("ascii",r,n),10);if(!Number.isFinite(i)||i<=0||r+i>e.length)throw new y("Malformed PAX extended header");let s=e.toString("utf8",n+1,r+i-1),a=s.indexOf("=");if(a>0)t.set(s.slice(0,a),s.slice(a+1));r+=i}return t}function ur(e,t){let r=t.get("path");if(r!==void 0)e.name=r;let n=t.get("linkpath");if(n!==void 0)e.linkname=n;let i=t.get("size");if(i!==void 0){let d=Number(i);if(!Number.isFinite(d)||d<0)throw new y(`Invalid PAX size '${i}'`);e.size=d}let s=t.get("mtime");if(s!==void 0){let d=Number(s);if(Number.isFinite(d))e.mtime=d}let a=t.get("uid");if(a!==void 0)e.uid=Number(a)||0;let o=t.get("gid");if(o!==void 0)e.gid=Number(o)||0;let c=t.get("uname");if(c!==void 0)e.uname=c;let l=t.get("gname");if(l!==void 0)e.gname=l;if(t.has("GNU.sparse.size")||t.has("GNU.sparse.map")||t.has("GNU.sparse.major"))e.sparse=!0;return e}var ht=Buffer.alloc(E*2);import{mkdtempSync as pn,rmSync as gn,writeFileSync as yn}from"node:fs";import{createRequire as wn}from"node:module";import{tmpdir as bn}from"node:os";import{join as hr}from"node:path";import{Worker as kn}from"node:worker_threads";var mt=`// Linux x86-64 ABI. Compiled in memory by Bun's bundled TCC; no system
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
`;var fr=`// macOS implementation of the batched small-file writer. The batch layout is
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
`;var vn=wn(import.meta.url),En=`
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
`,mr=16,pr=16,Sn=1,Cn=2,pt=2147483647;function Ke(e,t){if(!Number.isSafeInteger(e)||e<0||e>pt-(t-1))throw Error("write batch too large");return e+t-1&~(t-1)}function gr(e){return Number.isInteger(e)&&e>=0&&e<=4294967295}function yr(){if(process.platform!=="linux"||process.arch!=="x64"||typeof Bun>"u")return;let e;try{let{cc:t}=vn("bun:ffi");e=pn(hr(bn(),"fast-cache-"));let r=hr(e,"write.c");return yn(r,mt,{flag:"wx"}),t({source:r,symbols:{writeBatch:{args:["ptr","i32"],returns:"i32"}}})}catch{return}finally{if(e)gn(e,{recursive:!0,force:!0})}}function wr(e,t){let r=br(t),n=Buffer.from(r),i=new DataView(r),s;try{s=e.symbols.writeBatch(n,r.byteLength)}catch{s=void 0}return{buffer:n,dataOffset:i.getUint32(4,!0),results:new Int32Array(r,i.getUint32(8,!0),t.length),status:s}}function br(e){let t=e.length,r=0,n=0,i=0;for(let p of e){if(p.path.includes("\x00"))throw Error("write path contains NUL");if(!Number.isSafeInteger(p.size)||p.size<0||p.size>pt)throw Error("invalid write job size");if(!Number.isInteger(p.mode)||p.mode<0||p.mode>65535)throw Error("invalid write job mode");let g=0;for(let m of p.chunks)if(g+=m.length,!Number.isSafeInteger(g)||g>p.size)throw Error("write job chunk size mismatch");if(g!==p.size)throw Error("write job chunk size mismatch");if(r+=Buffer.byteLength(p.path)+1,n+=p.size,n>pt)throw Error("write batch too large");if(!gr(p.mtime))i++}let s=mr+t*pr,a=Ke(s+r,8),o=Ke(a+n,4),c=Ke(o+t*4,8),l=new ArrayBuffer(Ke(c+i*8,8)),d=new DataView(l),h=new Uint8Array(l),w=Buffer.from(l);d.setUint32(0,t,!0),d.setUint32(4,a,!0),d.setUint32(8,o,!0);let u=s,C=a,b=c;for(let p=0;p<t;p++){let g=e[p],m=mr+p*pr,_=Buffer.byteLength(g.path),S=gr(g.mtime);if(w.write(g.path,u,_,"utf8"),h[u+_]=0,d.setUint32(m,u,!0),d.setUint32(m+4,g.size,!0),d.setUint16(m+8,g.mode,!0),S)d.setUint16(m+10,g.size>0?Sn:0,!0),d.setUint32(m+12,g.mtime,!0);else d.setUint16(m+10,Cn,!0),d.setUint32(m+12,b,!0),d.setFloat64(b,g.mtime,!0),b+=8;u+=_+1;for(let R of g.chunks)h.set(R,C),C+=R.length;g.chunks.length=0}return l}var _n=1048576,xn=67108864,An=256;class gt{workers=[];queue=[];batchSize;maxPending;maxPendingBytes;capacityWaiters=[];pending=0;pendingBytes=0;closed=!1;diag;constructor(e,t={}){let r=t.wide===!0,n=Math.max(1,e);if(this.diag=process.env.FAST_CACHE_WRITE_DIAG==="1"?{workers:n,batchSize:0,enqueuedJobs:0,queueDepthMax:0,pendingMax:0,capacityWaits:0,capacityWaitMs:0,dispatchBatches:0,workerBatchCount:0,workerBatchMs:0,workerBatchMaxMs:0,workerFiles:0,workerJsFiles:0,workerNativeFiles:0,workerOverwrites:0,workerUnlinks:0,workerChmods:0,workerFutimens:0,workerCreateMs:0,workerWriteMs:0,workerMetaMs:0,workerCloseMs:0,postMessageMs:0,closeWaitMs:0}:void 0,this.batchSize=Math.max(1,t.batchSize??(r?An:process.platform==="linux"?64:32)),this.maxPending=Math.max(1,t.maxPending??(r?1024:256)),this.maxPendingBytes=r?xn:Number.POSITIVE_INFINITY,this.diag)this.diag.batchSize=this.batchSize;for(let i=0;i<n;i++)try{let s=process.env.FAST_CACHE_NATIVE_WRITE,a=new kn(En,{eval:!0,workerData:typeof Bun>"u"?void 0:process.platform==="linux"&&process.arch==="x64"?s==="0"?void 0:mt:process.platform==="darwin"&&s==="1"?fr:void 0}),o={worker:a,busy:!1,dead:!1,jobs:[]};a.on("message",(l)=>{if(this.diag){if(o.dispatchStartedAt!==void 0){let w=performance.now()-o.dispatchStartedAt;this.diag.workerBatchCount++,this.diag.workerBatchMs+=w,this.diag.workerBatchMaxMs=Math.max(this.diag.workerBatchMaxMs,w),o.dispatchStartedAt=void 0}let h=l.__diag;if(h)this.diag.workerFiles+=h.files??0,this.diag.workerJsFiles+=h.jsFiles??0,this.diag.workerNativeFiles+=h.nativeFiles??0,this.diag.workerOverwrites+=h.overwrites??0,this.diag.workerUnlinks+=h.unlinks??0,this.diag.workerChmods+=h.chmods??0,this.diag.workerFutimens+=h.futimens??0,this.diag.workerCreateMs+=h.createMs??0,this.diag.workerWriteMs+=h.writeMs??0,this.diag.workerMetaMs+=h.metaMs??0,this.diag.workerCloseMs+=h.closeMs??0}let d=o.jobs;o.jobs=[],o.busy=!1;for(let h=0;h<d.length;h++){let w=l[h];d[h].onDone(w===void 0?void 0:Error(w)),this.pending--,this.pendingBytes-=d[h].job.size}this.wakeCapacity(),this.dispatch()});let c=(l)=>{o.dead=!0;for(let d of o.jobs)d.onDone(l),this.pending--,this.pendingBytes-=d.job.size;if(o.jobs=[],o.busy=!1,!this.available)this.failQueued(l);this.wakeCapacity(),this.dispatch()};a.on("error",c),a.on("exit",()=>c(Error("write worker exited"))),this.workers.push(o)}catch{break}}get available(){return!this.closed&&this.workers.some((e)=>!e.dead)}enqueue(e,t){if(!this.available){t(Error("write pool unavailable"));return}if(!this.hasCapacity(e.size))return this.waitForCapacity(e,t);if(this.pending++,this.pendingBytes+=e.size,this.queue.push({job:e,onDone:t}),this.diag)this.diag.enqueuedJobs++,this.diag.queueDepthMax=Math.max(this.diag.queueDepthMax,this.queue.length),this.diag.pendingMax=Math.max(this.diag.pendingMax,this.pending);this.dispatch()}hasCapacity(e){if(this.pending>=this.maxPending)return!1;return this.pending===0||this.pendingBytes+e<=this.maxPendingBytes}async waitForCapacity(e,t){while(this.available&&!this.hasCapacity(e.size))if(this.diag){let r=performance.now();this.diag.capacityWaits++,await new Promise((n)=>this.capacityWaiters.push({size:e.size,resolve:n})),this.diag.capacityWaitMs+=performance.now()-r}else await new Promise((r)=>this.capacityWaiters.push({size:e.size,resolve:r}));return this.enqueue(e,t)}wakeCapacity(){while(this.capacityWaiters.length>0&&this.hasCapacity(this.capacityWaiters[0].size))this.capacityWaiters.shift().resolve()}dispatch(){if(this.closed)return;for(let e of this.workers){if(e.busy||e.dead)continue;if(this.queue.length===0)return;let t=Math.min(this.batchSize,this.queue.length),r=0;for(let i=0;i<t;i++){let s=this.queue[i].job.size;if(i&&r+s>_n){t=i;break}r+=s}if(process.platform==="linux"&&t<this.queue.length){let i=this.queue[t].job.path,s=i.slice(0,i.lastIndexOf("/")+1),a=t;while(a>t/2&&this.queue[a-1].job.path.startsWith(s))a--;if(a>t/2)t=a}let n=this.queue.splice(0,t);if(e.busy=!0,e.jobs=n,this.diag)this.diag.dispatchBatches++,e.dispatchStartedAt=performance.now();try{let i=br(n.map((s)=>s.job));if(this.diag){let s=performance.now();e.worker.postMessage(i,[i]),this.diag.postMessageMs+=performance.now()-s}else e.worker.postMessage(i,[i])}catch(i){if(this.diag)e.dispatchStartedAt=void 0;e.busy=!1,e.jobs=[];for(let s of n)s.onDone(i),this.pending--,this.pendingBytes-=s.job.size;this.wakeCapacity()}}}failQueued(e){for(let t of this.queue.splice(0))t.onDone(e),this.pending--,this.pendingBytes-=t.job.size}diagnostics(){return this.diag?{...this.diag}:void 0}async close(){let e=this.diag?performance.now():0;if(this.closed=!0,this.failQueued(Error("write pool closed")),this.wakeCapacity(),await Promise.allSettled(this.workers.map((t)=>t.worker.terminate())),this.diag)this.diag.closeWaitMs=performance.now()-e;this.workers.length=0}}var bt=new Map,_r=!1;function kt(e){if(!_r)_r=!0,process.on("exit",()=>{for(let[n,i]of bt)process.stderr.write(`leaked FileHandle fd=${n}
${i}
`)});let t=e.fd;bt.set(t,Error(`opened fd ${t}`).stack??"");let r=e.close.bind(e);return e.close=async()=>(bt.delete(t),r()),e}var Wn=16777216,qe=Promise.resolve(),xr=64,Hn=128,Ar=4e4,$n=1048576,Je=4194304,Gn=4194304,je=/(?:^|\/)\.{1,2}(?:\/|$)|^\/|\/\/|\/$|\0/,vt=X.O_NOFOLLOW??0,Kn=8,Yn="/usr/bin/chattr";function Vn(e,t){if(process.platform!=="linux")return{status:null,error:Error("chattr is only available on Linux")};let r=Mn(e,t,{stdio:"ignore",windowsHide:!0});return{status:r.status,error:r.error}}function ye(){return process.platform==="win32"}function qn(e){let t=e.replace(/\//g,"\\");if(/^(\\\\[?.]\\)/.test(t)||t.includes("\\\\.\\"))return"Unsafe Windows device path";let r=t.split("\\");for(let n=0;n<r.length;n++){let i=r[n];if(!i||i==="."||i==="..")continue;if(i.endsWith(".")||i.endsWith(" "))return"Unsafe Windows path component";let s=n===0&&/^[a-zA-Z]:$/.test(i);if(!s&&i.includes(":"))return"Unsafe Windows path component";if(s)continue;let a=i.split(".")[0].toLowerCase();if(/^(con|prn|aux|nul|com[1-9]|lpt[1-9])$/.test(a))return"Reserved Windows device name"}return}function Jn(e){let t=k.resolve(e);if(ye())t=t.toLowerCase();return t}function B(e,t){let r=e,n=t;if(ye())r=r.toLowerCase(),n=n.toLowerCase();if(r===n)return!0;let i=n.endsWith(k.sep)?n:`${n}${k.sep}`;return r.startsWith(i)}class Et{destination;allowedRoots;concurrency;maxBuffered;umask;signal;onEntry;onWarning;deferDirectoryMetadata;blockedSymlinks;fastTar;onDeferredHardlink;state="header";remainder=Buffer.alloc(0);parsedBytes=0;currentFile;remainingData=0;remainingPadding=0;fileWritten=0;meta;pendingPax;globalPax=new Map;pendingLongName;pendingLongLink;activeFiles=0;pendingFiles=0;completedFiles=0;gcEvery=Math.max(0,parseInt(process.env.FAST_CACHE_GC_EVERY??"10000",10));bufferedBytes=0;slotWaiters=[];bufferWaiters=[];drainWaiters=[];firstError;dirSafe=new Set;lastDir="";lastDirSync="";dirPromises=new Map;symlinkParents=new Set;canonicalRootsPromise;canonicalRootsSyncCache;syncLimit;writeWorkers;writeWorkersAuto;wide=!1;archiveBytes;smallFiles=0;writePool;pendingHardlinks=[];hardlinkConcurrency;hardlinkSourceMs=0;hardlinkSafetyMs=0;hardlinkTargetPrepMs=0;hardlinkLinkMs=0;finishWriterWaitMs=0;finishHardlinkMs=0;finishDirMetaMs=0;openHandles=0;dirMeta=new Map;inlineJobs=[];inlineNative;inlineNativeChecked=!1;inlineFiles=0;inlineBytes=0;inlineHostCache;noatimeRoots;noatimeSpawn;onDirectoryCreated;noatimeCalls=0;noatimeWarned=!1;skipIdentical;cloneHardlinks;fastParent;onFirstFileStart;onFirstFileOpen;firstFileStarted=!1;firstFileOpened=!1;stats={entries:0,files:0,directories:0,symlinks:0,hardlinks:0,skipped:0,identicalSkipped:0,fileBytes:0,maxBufferedBytes:0,maxActiveFiles:0,inlineNativeFiles:0,noatimeRoots:0};constructor(e){this.destination=k.resolve(e.destination);let t=[this.destination,...e.allowedRoots??[]].map(Jn);this.allowedRoots=[...new Set(t)],this.concurrency=Math.max(1,e.concurrency??64),this.maxBuffered=Math.max(1048576,e.maxBufferedBytes??134217728),this.umask=e.umask??process.umask(),this.signal=e.signal,this.onEntry=e.onEntry,this.onWarning=e.onWarning,this.deferDirectoryMetadata=e.deferDirectoryMetadata===!0,this.blockedSymlinks=(e.blockedSymlinks??[]).map((c)=>k.isAbsolute(c)?k.normalize(c):k.resolve(this.destination,c)),this.fastTar=e.fastTar===!0,this.onDeferredHardlink=e.onDeferredHardlink;let r=parseInt(process.env.FAST_CACHE_HARDLINK_CONCURRENCY??"",10);this.hardlinkConcurrency=Number.isFinite(r)&&r>0?Math.min(64,Math.floor(r)):Math.min(32,this.concurrency);let n=e.noatimeRoots;this.noatimeRoots=n&&n.length>0?new Set(n.map((c)=>k.resolve(c))):void 0,this.noatimeSpawn=e.noatimeSpawn??Vn,this.onDirectoryCreated=e.onDirectoryCreated,this.skipIdentical=e.skipIdentical??process.env.FAST_CACHE_SKIP_IDENTICAL==="1",this.cloneHardlinks=e.cloneHardlinks??process.env.FAST_CACHE_CLONE_HARDLINKS==="1",this.fastParent=e.fastParent??process.env.FAST_CACHE_FAST_PARENT==="1",this.onFirstFileStart=e.onFirstFileStart,this.onFirstFileOpen=e.onFirstFileOpen;let i=process.platform==="win32"?4:process.platform==="darwin"?4:process.platform==="linux"?2:0,s=process.env.FAST_CACHE_WRITE_WORKERS;this.writeWorkersAuto=s===void 0||s==="auto";let a=Math.max(0,parseInt(s&&s!=="auto"?s:String(i),10));this.writeWorkers=a;let o=process.env.FAST_CACHE_SYNC_EXTRACT_LIMIT;this.syncLimit=o!==void 0?Math.max(0,parseInt(o,10)):a>0?262144:0}checkAllowedResolved(e,t){if(e.includes("\x00"))throw new y(`Tar entry contains a NUL byte: ${JSON.stringify(t)}`);if(ye()){if(/^[a-zA-Z]:/.test(t)||t.startsWith("//")||t.startsWith("\\\\")){if(!this.allowedRoots.some((r)=>B(e,r)))throw new y(`Tar entry escapes allowed roots: ${t}`)}}if(!this.allowedRoots.some((r)=>B(e,r)))throw new y(`Tar entry escapes allowed roots: ${t}`)}resolveEntryTarget(e){if(!e)throw new y("Tar entry has an empty name");if(ye()){let r=qn(e);if(r)throw new y(`${r}: ${e}`)}let t;if(k.sep==="/"&&this.destination!=="/"&&!je.test(e))t=`${this.destination}/${e}`;else if(this.fastParent&&k.sep==="/"&&e.startsWith("/")&&!je.test(e)&&this.allowedRoots.some((r)=>e===r||e.startsWith(`${r}/`)))t=e;else if(this.fastParent&&k.sep==="\\"&&!e.includes("\\")&&!je.test(e)&&!/^[a-zA-Z]:/.test(e))t=`${this.destination}\\${e.replace(/\//g,"\\")}`;else if(this.fastParent&&k.sep==="\\"&&/^[a-zA-Z]:\//.test(e)&&!e.includes("\\")&&!je.test(e)){let r=e.replace(/\//g,"\\");if(this.allowedRoots.some((n)=>B(r,n)))t=r}if(t===void 0){let r=ye()?e.replace(/\//g,"\\"):e;t=k.isAbsolute(r)?k.normalize(r):k.resolve(this.destination,r),this.checkAllowedResolved(t,e)}for(let r of this.blockedSymlinks)if(t!==r&&B(t,r))throw new y(`Tar entry is below an archive symlink: ${e}`);return t}isBoundaryOrAncestor(e){if(B(this.destination,e))return!0;for(let t of this.allowedRoots)if(B(t,e))return!0;return!1}get openFileHandles(){return this.openHandles}writePoolDiagnostics(){return this.writePool?.diagnostics()}setFastTar(e){this.fastTar=e,this.refreshWide()}setArchiveBytes(e){this.archiveBytes=e,this.refreshWide()}adaptiveLargeFramed(){return this.writeWorkersAuto&&this.fastTar&&this.archiveBytes!==void 0&&this.archiveBytes>=Gn&&process.platform==="linux"&&process.arch==="x64"&&typeof Bun<"u"&&Un()>=4}refreshWide(){this.wide=this.adaptiveLargeFramed()}workerCount(){if(!this.adaptiveLargeFramed())return this.writeWorkers;return Math.max(this.writeWorkers,4)}canonicalRoots(){return this.canonicalRootsPromise??=(async()=>{let e=[];for(let t of this.allowedRoots)try{e.push(await wt(t))}catch{e.push(t)}return e})(),this.canonicalRootsPromise}canonicalRootsSync(){if(!this.canonicalRootsSyncCache){let e=[];for(let t of this.allowedRoots)try{e.push(Sr(t))}catch{e.push(t)}this.canonicalRootsSyncCache=e}return this.canonicalRootsSyncCache}ensureParentSync(e){if(!this.wide||k.sep!=="/"){this.ensureDirSync(this.parentPath(e));return}let t=e.lastIndexOf("/");if(t<=0){this.ensureDirSync(k.dirname(e));return}let r=e.slice(0,t);if(this.hasSymlinkAncestor(r))throw new y(`Refusing to write through archive-created symlink: ${r}`);if(r===this.lastDirSync)return;if(this.dirSafe.has(r)){this.lastDirSync=r;return}this.ensureDirSync(r)}hasSymlinkAncestor(e){if(this.symlinkParents.size===0)return!1;for(let t of this.symlinkParents)if(B(e,t))return!0;return!1}invalidateDirectoryState(e){let t=k.resolve(e),r=(n)=>{let i=k.resolve(n);return i===t||B(i,t)};for(let n of[...this.dirSafe])if(r(n))this.dirSafe.delete(n);if(this.lastDirSync&&r(this.lastDirSync))this.lastDirSync="";if(this.lastDir&&r(this.lastDir))this.lastDir="";for(let n of[...this.dirPromises.keys()])if(r(n))this.dirPromises.delete(n);for(let n of[...this.dirMeta.keys()])if(r(n))this.dirMeta.delete(n)}async drainPendingFiles(){this.flushInline();while(this.pendingFiles>0)await new Promise((e)=>this.drainWaiters.push(e))}maybeApplyNoatime(e){if(!this.noatimeRoots?.has(e))return;if(this.noatimeCalls>=Kn)return;this.noatimeCalls++;let t;try{t=this.noatimeSpawn(Yn,["+A",e])}catch(r){t={status:null,error:r}}if(t.error||t.status!==0){if(!this.noatimeWarned){this.noatimeWarned=!0;let r=t.error?.message??`chattr exited with ${t.status}`;this.onWarning?.(`Could not set no-atime on ${e}: ${r}`)}return}this.stats.noatimeRoots++}notifyDirectoryCreated(e){if(!this.onDirectoryCreated)return;try{this.onDirectoryCreated(e)}catch{}}parentPath(e){if(!this.fastParent)return k.dirname(e);let t=e.lastIndexOf(k.sep);if(t<=0)return k.dirname(e);if(ye()&&t===2&&e[1]===":")return e.slice(0,3);return e.slice(0,t)}ensureDirSync(e){if(e===this.lastDirSync&&(!this.fastParent||this.symlinkParents.size===0||!this.hasSymlinkAncestor(k.resolve(e))))return;let t=k.resolve(e);if(t===k.parse(t).root){this.dirSafe.add(t),this.lastDirSync=e;return}if(this.hasSymlinkAncestor(t))throw new y(`Refusing to write through archive-created symlink: ${t}`);if(this.dirSafe.has(t)){this.lastDirSync=e;return}let r=k.dirname(t);if(r!==t)this.ensureDirSync(r);try{Tn(t),this.dirSafe.add(t),this.lastDirSync=e,this.maybeApplyNoatime(t),this.notifyDirectoryCreated(t);return}catch(i){if(i.code!=="EEXIST")throw i}let n=Ye(t);if(n.isSymbolicLink()){if(!this.isBoundaryOrAncestor(t)){let i=Sr(t);if(!this.canonicalRootsSync().some((s)=>B(i,s)))throw new y(`Directory symlink points outside allowed roots: ${t}`)}}else if(!n.isDirectory())throw new y(`Expected a directory at ${t}`);this.dirSafe.add(t),this.lastDirSync=e}async ensureDir(e){if(e===this.lastDir&&(!this.fastParent||this.symlinkParents.size===0||!this.hasSymlinkAncestor(k.resolve(e))))return;let t=k.resolve(e);if(t===k.parse(t).root){this.dirSafe.add(t),this.lastDir=e;return}if(this.hasSymlinkAncestor(t))throw new y(`Refusing to write through archive-created symlink: ${t}`);if(this.dirSafe.has(t)){this.lastDir=e;return}let r=this.dirPromises.get(t);if(r)return r;let n=k.dirname(t),i=(async()=>{if(n!==t)await this.ensureDir(n);try{await Dn(t),this.dirSafe.add(t),this.lastDir=e,this.maybeApplyNoatime(t),this.notifyDirectoryCreated(t);return}catch(a){if(a.code!=="EEXIST")throw a}let s=await fe(t);if(s.isSymbolicLink()){if(!this.isBoundaryOrAncestor(t)){let a=await wt(t);if(!(await this.canonicalRoots()).some((c)=>B(a,c)))throw new y(`Directory symlink points outside allowed roots: ${t}`)}}else if(!s.isDirectory())throw new y(`Expected a directory at ${t}`);this.dirSafe.add(t),this.lastDir=e})();this.dirPromises.set(t,i);try{await i}finally{this.dirPromises.delete(t)}}async acquireSlot(){while(this.activeFiles>=this.concurrency)await new Promise((e)=>this.slotWaiters.push(e));if(this.activeFiles++,this.activeFiles>this.stats.maxActiveFiles)this.stats.maxActiveFiles=this.activeFiles}releaseSlot(){this.activeFiles--,this.slotWaiters.shift()?.()}async throttle(){while(this.bufferedBytes>this.maxBuffered)await new Promise((e)=>this.bufferWaiters.push(e))}notifyWrite(e){if(this.bufferedBytes-=e,this.bufferedBytes>this.stats.maxBufferedBytes)this.stats.maxBufferedBytes=this.bufferedBytes;if(this.bufferedBytes<=this.maxBuffered){let t=this.bufferWaiters.splice(0);for(let r of t)r()}}fail(e){if(!this.firstError)this.firstError=e}pendingFileDone(){if(this.pendingFiles--,this.completedFiles++,this.gcEvery>0&&this.completedFiles%this.gcEvery===0&&typeof globalThis.Bun?.gc==="function")globalThis.Bun.gc(!0);if(this.pendingFiles===0){let e=this.drainWaiters.splice(0);for(let t of e)t()}}identicalExisting(e,t,r){if(!this.skipIdentical)return!1;try{let n=Ye(t);if(n.isSymbolicLink()||!n.isFile())return!1;if(n.size!==e.size)return!1;if((n.mode&4095)!==(r&4095))return!1;return Math.floor(n.mtimeMs/1e3)===Math.floor(e.mtime)}catch{return!1}}startFile(e,t){if(!this.firstFileStarted)this.firstFileStarted=!0,this.onFirstFileStart?.();let r=(e.mode||420)&~this.umask,n={target:t,mode:r,mtime:e.mtime,size:e.size,chunks:[],buffered:0,written:0,needsChmod:!1,done:!1,sync:!1,ready:qe,flushing:qe};if(this.currentFile=n,this.fileWritten=0,this.remainingData=e.size,this.remainingPadding=(E-e.size%E)%E,this.pendingFiles++,this.identicalExisting(e,t,r)){n.skip=!0,this.stats.identicalSkipped++;return}let i=this.syncLimit>0&&e.size<=this.syncLimit;if(n.sync=i,i)return;let s=(async()=>{await this.ensureDir(this.parentPath(t)),await this.acquireSlot();let a=X.O_WRONLY|X.O_CREAT|X.O_EXCL|vt;try{try{if(n.handle=kt(await yt(t,a,r)),this.openHandles++,!this.firstFileOpened)this.firstFileOpened=!0,this.onFirstFileOpen?.()}catch(o){let c=o.code;if(c==="EEXIST"||c==="ELOOP"){let l=await fe(t).catch(()=>{return});if(l?.isDirectory()&&!l.isSymbolicLink())throw new y(`Cannot replace directory with file: ${t}`);if(l){if(await he(t),this.invalidateDirectoryState(t),n.handle=kt(await yt(t,a,r)),this.openHandles++,!this.firstFileOpened)this.firstFileOpened=!0,this.onFirstFileOpen?.()}else if(n.handle=kt(await yt(t,a,r)),this.openHandles++,!this.firstFileOpened)this.firstFileOpened=!0,this.onFirstFileOpen?.()}else throw o}if((r&3584)!==0)n.needsChmod=!0}catch(o){throw this.fail(o),this.releaseSlot(),this.pendingFileDone(),o}})();n.ready=s,s.catch(()=>{})}async flushJob(e){if(e.chunks.length===0)return;if(await e.ready,!e.handle)throw new y(`Failed to open ${e.target}`);let t=e.chunks;e.chunks=[];let r=e.buffered;e.buffered=0;try{if(t.length===1){let n=t[0];await e.handle.write(n,0,n.byteLength,null)}else{let n=e.handle;if(typeof n.writev==="function")await n.writev(t);else for(let i of t)await e.handle.write(i,0,i.byteLength,null)}}finally{this.notifyWrite(r)}}writeData(e){let t=this.currentFile;if(!t)throw new y("Tar data appeared without a file header");if(t.skip){t.written+=e.byteLength;return}if(t.sync){t.chunks.push(e),t.buffered+=e.byteLength,t.written+=e.byteLength;return}return this.writeDataAsync(t,e)}async writeDataAsync(e,t){if(e.chunks.push(t),e.buffered+=t.byteLength,e.written+=t.byteLength,this.bufferedBytes+=t.byteLength,this.bufferedBytes>this.stats.maxBufferedBytes)this.stats.maxBufferedBytes=this.bufferedBytes;if(e.buffered>=4194304)e.flushing=e.flushing.then(()=>this.flushJob(e)),await e.flushing;if(this.bufferedBytes>this.maxBuffered)await this.throttle()}endFileData(){let e=this.currentFile;if(!e)return;if(this.currentFile=void 0,e.skip){if(e.written!==e.size)this.fail(new y(`Truncated data for ${e.target}: expected ${e.size}, got ${e.written}`));this.pendingFileDone();return}if(e.sync){if(e.written!==e.size){this.fail(new y(`Truncated data for ${e.target}: expected ${e.size}, got ${e.written}`)),this.pendingFileDone();return}if(this.writePool?.available){e.done=!0;try{return this.ensureParentSync(e.target),this.writePool.enqueue({path:e.target,chunks:e.chunks,size:e.size,mode:e.mode,mtime:e.mtime},this.workerDone)?.catch(this.workerDone)}catch(r){this.fail(r),this.pendingFileDone()}return}try{this.finishSyncFile(e)}catch(r){this.fail(r)}finally{this.pendingFileDone()}return}let t=(async()=>{await e.ready;try{if(await e.flushing,await this.flushJob(e),e.written!==e.size)throw new y(`Truncated data for ${e.target}: expected ${e.size}, got ${e.written}`);if(e.handle){if(e.needsChmod)await e.handle.chmod(e.mode);let r=e.mtime<0?new Date(e.mtime*1e3):e.mtime;await e.handle.utimes(r,r)}}finally{if(e.handle){let r=e.handle;e.handle=void 0,await r.close().catch(()=>{return}),this.openHandles--}}})().catch((r)=>{this.fail(r)}).finally(()=>{this.releaseSlot(),this.pendingFileDone()})}workerDone=(e)=>{if(e)this.fail(e);this.pendingFileDone()};finishSyncFile(e){if(e.done)return;if(e.done=!0,e.written!==e.size)throw new y(`Truncated data for ${e.target}: expected ${e.size}, got ${e.written}`);this.ensureParentSync(e.target);let t=X.O_WRONLY|X.O_CREAT|X.O_EXCL|vt,r,n=!1;try{try{r=Ve(e.target,t,e.mode)}catch(i){let s=i.code;if(s!=="EEXIST"&&s!=="ELOOP")throw i;let a=(()=>{try{return Ye(e.target)}catch{return}})();if(a?.isDirectory()&&!a.isSymbolicLink())throw new y(`Cannot replace directory with file: ${e.target}`);if(a)Rn(e.target),this.invalidateDirectoryState(e.target),r=Ve(e.target,t,e.mode);else r=Ve(e.target,t,e.mode)}if(!this.firstFileOpened)this.firstFileOpened=!0,this.onFirstFileOpen?.();if((e.mode&3584)!==0)n=!0;try{if(e.chunks.length===1)Cr(r,e.chunks[0]);else if(e.chunks.length>1)try{Nn(r,e.chunks)}catch(s){let a=s.code;if(a!=="ENOSYS"&&a!=="EINVAL"&&a!=="ENOTSUP")throw s;for(let o of e.chunks)Cr(r,o)}if(n)vr(r,e.mode);let i=e.mtime<0?new Date(e.mtime*1e3):e.mtime;Er(r,i,i)}finally{kr(r)}}catch(i){throw i}}inlineHost(){if(this.inlineHostCache===void 0)this.inlineHostCache=process.platform==="linux"&&process.arch==="x64"&&typeof Bun<"u"&&/intel/i.test(zn()[0]?.model??"");return this.inlineHostCache}inlineEligible(){if(!this.fastTar||this.inlineFiles>=Ar)return!1;let e=this.archiveBytes;if(e===void 0||e<=0||e>$n)return!1;if(!this.writeWorkersAuto||this.syncLimit<=0)return!1;return this.inlineHost()}inlineNativeReady(){if(!this.inlineNativeChecked)this.inlineNativeChecked=!0,this.inlineNative=yr();return this.inlineNative!==void 0}inlineEntry(e){return!this.skipIdentical&&!this.onEntry&&e<=Je&&this.inlineEligible()&&this.inlineNativeReady()}enqueueInline(e){if(this.inlineBytes>0&&this.inlineBytes+e.size>Je)this.flushInline();if(this.inlineJobs.push(e),this.inlineBytes+=e.size,this.inlineFiles++,this.inlineBytes>=Je||this.inlineJobs.length>=Hn||this.inlineFiles>=Ar)this.flushInline()}finishInlineJob(e,t){this.finishSyncFile({target:e.path,mode:e.mode,mtime:e.mtime,size:e.size,chunks:[t],buffered:t.byteLength,written:e.size,needsChmod:!1,done:!1,sync:!0,ready:qe,flushing:qe})}flushInline(){let e=this.inlineJobs;if(e.length===0)return;this.inlineJobs=[],this.inlineBytes=0;let t;try{t=wr(this.inlineNative,e)}catch(n){for(let i=0;i<e.length;i++)this.fail(n),this.pendingFileDone();return}if(t.status!==void 0&&t.status<0){let n=Error(`Invalid write batch layout (${t.status})`);for(let i=0;i<e.length;i++)this.fail(n),this.pendingFileDone();return}let r=t.dataOffset;for(let n=0;n<e.length;n++){let i=e[n],s=t.buffer.subarray(r,r+i.size);r+=i.size;let a=t.status===void 0?1:t.results[n];if(a===0){this.stats.inlineNativeFiles++,this.pendingFileDone();continue}if(a<0){this.fail(Error(`Cannot write ${i.path} (errno ${-a})`)),this.pendingFileDone();continue}try{this.finishInlineJob(i,s)}catch(o){this.fail(o)}this.pendingFileDone()}}async handleDirectory(e,t){if(this.syncLimit>0)this.ensureDirSync(t);else await this.ensureDir(t);if(this.stats.directories++,!this.deferDirectoryMetadata)this.dirMeta.set(t,{mode:e.mode,mtime:e.mtime})}async handleSymlink(e,t){if(await this.ensureDir(this.parentPath(t)),await this.drainPendingFiles(),this.isBoundaryOrAncestor(t))throw new y(`Cannot replace a trusted path boundary with symlink: ${t}`);try{let r=await fe(t);if(r.isDirectory()&&!r.isSymbolicLink())throw new y(`Cannot replace directory with symlink: ${t}`);await he(t),this.invalidateDirectoryState(t)}catch(r){if(r.code!=="ENOENT")throw r}await In(e.linkname,t);try{await Bn(t,e.mtime,e.mtime)}catch(r){let n=r.code;if(n!=="ENOSYS"&&n!=="EPERM"&&n!=="ENOTSUP")throw r}this.invalidateDirectoryState(t),this.symlinkParents.add(t),this.stats.symlinks++}async handleHardlink(e,t){let r=this.resolveEntryTarget(e.linkname);await this.ensureDir(this.parentPath(t)),this.pendingHardlinks.push({target:t,linkTarget:r}),this.stats.hardlinks++}async handleEntry(e){if(this.stats.entries++,this.onEntry?.(e),!this.fastTar&&e.sparse)throw new y(`Sparse tar entries are not supported: ${e.name}`);if(e.type==="pax"||e.type==="globalPax"||e.type==="longname"||e.type==="longlink")return;let t;try{t=this.resolveEntryTarget(e.name)}catch(r){throw r}switch(e.type){case"dir":await this.handleDirectory(e,t);return;case"symlink":await this.handleSymlink(e,t);return;case"hardlink":await this.handleHardlink(e,t);return;case"fifo":case"char":case"block":this.stats.skipped++,this.onWarning?.(`Skipping special file in cache archive: ${e.name}`);return;case"file":this.startFile(e,t),this.stats.files++;return}}beginMeta(e){if(e.size>Wn)throw new y(`Tar metadata entry is too large (${e.size} bytes)`);if(this.meta={entry:e,remaining:e.size,padding:(E-e.size%E)%E,chunks:[],collected:0},this.state=e.size===0?"header":"meta",e.size===0)this.applyMeta()}applyMeta(){let e=this.meta;if(!e)return;this.meta=void 0;let t=Buffer.concat(e.chunks,e.collected);switch(e.entry.type){case"globalPax":{for(let[r,n]of ft(t))this.globalPax.set(r,n);break}case"pax":{let r=new Map(this.globalPax);for(let[n,i]of ft(t))r.set(n,i);this.pendingPax=r;break}case"longname":this.pendingLongName=t.toString("utf8").replace(/\0.*$/s,"");break;case"longlink":this.pendingLongLink=t.toString("utf8").replace(/\0.*$/s,"");break}}consumeMeta(e){let t=this.meta,r=Math.min(t.remaining,e.byteLength);if(r>0)t.chunks.push(Buffer.from(e.subarray(0,r))),t.collected+=r,t.remaining-=r;if(t.remaining===0)this.applyMeta(),this.remainingPadding=(E-t.collected%E)%E,this.state=this.remainingPadding>0?"padding":"header"}beginEntryFromHeader(e,t){let n=lr(e,this.parsedBytes-E,!this.fastTar).entry;if(this.fastTar){if(n.type==="globalPax"||n.type==="longname"||n.type==="longlink")throw new y(`Fast archive contains unsupported metadata entry: ${n.type}`)}if(n.type==="pax"||n.type==="globalPax"||n.type==="longname"||n.type==="longlink"){this.beginMeta(n);return}if(this.pendingLongName!==void 0)n.name=this.pendingLongName;if(this.pendingLongLink!==void 0)n.linkname=this.pendingLongLink;if(this.pendingPax)n=ur(n,this.pendingPax);if(this.pendingLongName=void 0,this.pendingLongLink=void 0,this.pendingPax=void 0,!this.fastTar&&n.type==="file"&&n.sparse)throw new y(`Sparse tar entries are not supported: ${n.name}`);if(this.remainingData=n.size,this.fileWritten=0,this.remainingPadding=(E-n.size%E)%E,n.type==="file"){this.startFile(n,this.resolveEntryTarget(n.name));let i=t-n.size-this.remainingPadding;if(!this.inlineEntry(n.size)&&!this.writePool&&this.writeWorkers>0&&this.currentFile?.sync&&(this.fastTar||++this.smallFiles>xr||i>xr*1024))this.writePool=new gt(this.workerCount(),this.wide?{wide:!0}:void 0);if(this.stats.entries++,this.onEntry?.(n),this.stats.files++,this.state=n.size>0?"data":"padding",n.size===0)return this.endFileData()}else return this.state="padding",this.handleEntry(n)}async write(e){if(this.firstError)throw this.firstError;if(this.state==="done")return;this.signal?.throwIfAborted();try{let t=Buffer.isBuffer(e)?e:Buffer.from(e.buffer,e.byteOffset,e.byteLength),r=0;if(this.remainder.length>0){let n=E-this.remainder.length;if(t.length<n){this.remainder=Buffer.concat([this.remainder,t]);return}let i=Buffer.concat([this.remainder,t.subarray(0,n)]);if(this.remainder=Buffer.alloc(0),r=n,this.parsedBytes+=E,ut(i)){this.state="done";return}if(this.inlineJobs.length>0)this.flushInline();let s=this.beginEntryFromHeader(i,t.length-r);if(s)await s}while(r<t.length){if(this.firstError)throw this.firstError;switch(this.state){case"header":{if(t.length-r<E){this.remainder=Buffer.from(t.subarray(r)),r=t.length;break}let i=!this.onEntry&&this.inlineEligible()&&this.inlineNativeReady();if(this.fastTar&&!this.onEntry&&!this.pendingPax&&!this.skipIdentical&&(i||this.writePool?.available)&&t[r+156]===48&&!t[r+345]){let o=K(t,r+124,12),c=r+E+Math.ceil(o/E)*E,l=i&&o<=Je;if(o>=0&&o<=this.syncLimit&&c<=t.length&&(l||this.writePool?.available)){let d=t.indexOf(0,r),h=t.toString("utf8",r,d<0?r+100:Math.min(r+100,d)),w=this.resolveEntryTarget(h);this.ensureParentSync(w);let u=K(t,r+100,8)&4095||420,C=K(t,r+136,12),b=t.subarray(r+E,r+E+o);if(this.stats.entries++,this.stats.files++,this.stats.fileBytes+=o,this.parsedBytes+=E,this.pendingFiles++,r=c,l){this.enqueueInline({path:w,chunks:[b],size:o,mode:u&~this.umask,mtime:C});break}let p=this.writePool.enqueue({path:w,chunks:[b],size:o,mode:u&~this.umask,mtime:C},this.workerDone);if(p)await p.catch(this.workerDone);break}}let s=t.subarray(r,r+E);if(r+=E,this.parsedBytes+=E,ut(s)){this.state="done";break}if(this.inlineJobs.length>0)this.flushInline();let a=this.beginEntryFromHeader(s,t.length-r);if(a)await a;break}case"meta":{let n=this.meta.remaining;this.consumeMeta(t.subarray(r));let i=n-(this.meta?.remaining??0);if(r+=i,i===0&&this.state==="meta")r=t.length;break}case"data":{let n=t.length-r,i=Math.min(n,this.remainingData);if(i>0){if(this.currentFile){let s=this.writeData(t.subarray(r,r+i));if(s)await s;this.stats.fileBytes+=i}this.remainingData-=i,this.fileWritten+=i,r+=i}if(this.bufferedBytes>this.maxBuffered)await this.throttle();if(this.remainingData===0){if(this.state=this.remainingPadding>0?"padding":"header",this.state==="header"){let s=this.endFileData();if(s)await s}}break}case"padding":{let n=Math.min(t.length-r,this.remainingPadding);if(r+=n,this.remainingPadding-=n,this.remainingPadding===0){if(this.state="header",this.currentFile){let i=this.endFileData();if(i)await i}}break}case"done":r=t.length;break}}if(this.remainder.length>0);}catch(t){throw await this.closeCurrentAndWait().catch(()=>{return}),t}}async closeCurrentAndWait(){if(this.flushInline(),this.currentFile)await this.endFileData();while(this.pendingFiles>0)await new Promise((e)=>this.drainWaiters.push(e));await this.writePool?.close()}async finish(){let e=this.remainder.length>0&&this.state!=="done",t=this.state==="data"&&this.remainingData>0,r=this.state==="padding"&&this.remainingPadding>0,n=this.state==="meta"&&this.meta&&this.meta.remaining>0;if(e||t||r||n){if(await this.closeCurrentAndWait(),e)throw new y(`Truncated tar header (${this.remainder.length} trailing bytes)`);if(t)throw new y(`Truncated tar data (${this.remainingData} bytes missing)`);if(r)throw new y(`Truncated tar padding (${this.remainingPadding} bytes missing)`);throw new y(`Truncated tar metadata (${this.meta?.remaining??0} bytes missing)`)}let i=performance.now();await this.closeCurrentAndWait(),this.finishWriterWaitMs=performance.now()-i;let s=performance.now();await this.resolveHardlinks(),this.finishHardlinkMs=performance.now()-s;let a=performance.now();if(this.applyDirectoryMetadata(),this.finishDirMetaMs=performance.now()-a,ne())f("identicalSkipped",this.stats.identicalSkipped),f("skipIdentical",this.skipIdentical),f("cloneHardlinks",this.cloneHardlinks),f("fastParent",this.fastParent),f("finishWriterWaitMs",this.finishWriterWaitMs),f("finishHardlinkMs",this.finishHardlinkMs),f("finishDirMetaMs",this.finishDirMetaMs),f("hardlinkSourceMs",this.hardlinkSourceMs),f("hardlinkSafetyMs",this.hardlinkSafetyMs),f("hardlinkTargetPrepMs",this.hardlinkTargetPrepMs),f("hardlinkLinkMs",this.hardlinkLinkMs),f("hardlinkCount",this.pendingHardlinks.length),f("hardlinkConcurrency",this.hardlinkConcurrency);if(this.firstError)throw this.firstError;return this.stats}async checkHardlinkSource(e){let t=performance.now();for(let a of[...this.blockedSymlinks,...this.symlinkParents])if(B(e,a))throw new y(`Hardlink target is below an archive symlink: ${e}`);let r;try{r=await wt(e)}catch(a){if(a.code==="ENOENT")return this.hardlinkSafetyMs+=performance.now()-t,{status:"missing"};throw a}if(!(await this.canonicalRoots()).some((a)=>B(r,a)))throw new y(`Hardlink target escapes allowed roots: ${e}`);this.hardlinkSafetyMs+=performance.now()-t;let i=performance.now(),s;try{s=await fe(e,{bigint:!0})}catch(a){if(a.code==="ENOENT")return this.hardlinkSourceMs+=performance.now()-i,{status:"missing"};throw a}if(s.isSymbolicLink()||!s.isFile())throw new y(`Hardlink source is not a regular file: ${e}`);return this.hardlinkSourceMs+=performance.now()-i,{status:"ok",dev:s.dev,ino:s.ino,size:s.size}}hardlinkPathsConflict(e,t){return e===t||B(e,t)||B(t,e)}hardlinksConflict(e,t){return this.hardlinkPathsConflict(e.target,t.target)||this.hardlinkPathsConflict(e.target,t.linkTarget)||this.hardlinkPathsConflict(t.target,e.linkTarget)}async resolveOneHardlink(e){try{let t=await this.checkHardlinkSource(e.linkTarget);if(t.status==="missing")return{status:"missing"};let r=performance.now();await this.ensureDir(this.parentPath(e.target));try{let s=await fe(e.target);if(s.isDirectory()&&!s.isSymbolicLink())throw new y(`Cannot replace directory with hardlink: ${e.target}`);await he(e.target),this.invalidateDirectoryState(e.target)}catch(s){if(s.code!=="ENOENT")throw s}this.hardlinkTargetPrepMs+=performance.now()-r;let n=performance.now();if(this.cloneHardlinks){await Fn(e.linkTarget,e.target,X.COPYFILE_FICLONE??2);let s;try{s=await fe(e.target,{bigint:!0})}catch(a){throw await he(e.target).catch(()=>{return}),a}if(s.isSymbolicLink()||!s.isFile()||s.size!==t.size)throw await he(e.target).catch(()=>{return}),new y(`Clone source changed while copying: ${e.linkTarget}`);return this.hardlinkLinkMs+=performance.now()-n,{status:"linked"}}await Pn(e.linkTarget,e.target);let i;try{i=await fe(e.target,{bigint:!0})}catch(s){throw await he(e.target).catch(()=>{return}),s}if(i.isSymbolicLink()||!i.isFile()||i.dev!==t.dev||i.ino!==t.ino)throw await he(e.target).catch(()=>{return}),new y(`Hardlink source changed while linking: ${e.linkTarget}`);return this.hardlinkLinkMs+=performance.now()-n,{status:"linked"}}catch(t){if(t.code==="ENOENT")return{status:"missing"};return{status:"error",error:t}}}async resolveHardlinks(){let e=this.pendingHardlinks,t=!0;while(e.length>0&&t){t=!1;let r=Array(e.length),n=[],i=0,s=-1,a,o=(l,d)=>{let h={index:l,item:d,promise:Promise.resolve()};h.promise=this.resolveOneHardlink(d).then((w)=>{if(r[l]=w,w.status==="error"){if(s<0||l<s)s=l,a=w.error}let u=n.indexOf(h);if(u>=0)n.splice(u,1)}),n.push(h)};try{while(i<e.length||n.length>0){while(i<e.length&&n.length<this.hardlinkConcurrency&&s<0){let l=e[i];if(n.some((d)=>this.hardlinksConflict(d.item,l)))break;o(i,l),i++}if(n.length===0)break;await Promise.race(n.map((l)=>l.promise))}}finally{if(n.length>0)await Promise.all(n.map((l)=>l.promise))}if(a)throw a;let c=[];for(let l=0;l<e.length;l++){let d=r[l];if(!d||d.status==="missing")c.push(e[l]);else if(d.status==="linked")t=!0}e=c}if(e.length>0){if(this.onDeferredHardlink){for(let r of e)this.onDeferredHardlink(r.target,r.linkTarget);return}throw new y(`Unresolved hardlink targets: ${e.map((r)=>r.target).join(", ")}`)}}applyDirectoryMetadata(){let e=[...this.dirMeta].sort((t,r)=>r[0].length-t[0].length);for(let[t,r]of e)try{let n=(r.mode||493)&~this.umask,i=new Date(r.mtime*1e3),s=Ye(t);if(s.isSymbolicLink())continue;if(k.sep!=="/"||!s.isDirectory()){if(k.sep!=="/"){Ln(t,n),On(t,i,i);continue}throw new y(`Expected a directory at ${t}`)}let a=Ve(t,X.O_RDONLY|(X.O_DIRECTORY??0)|vt);try{vr(a,n),Er(a,i,i)}finally{kr(a)}}catch(n){if(n.code!=="ENOENT")throw n}}}import{constants as St}from"node:fs";import*as Ct from"node:os";import*as M from"node:path";var jn=/[*?[]/;function Xe(){let e=process.env.GITHUB_WORKSPACE;return e?M.resolve(e):process.cwd()}function Xn(e){if(e==="~")return Ct.homedir();if(e.startsWith("~/")||e.startsWith("~\\"))return M.join(Ct.homedir(),e.slice(2));return e}function Zn(e){let t=e.trim();if(!t)return t;t=Xn(t);let r=t.split(/[\\/]+/);for(let n=0;n<r.length;n++){if(r[n]==="..")throw new j(`Invalid pattern '${e}'. Relative pathing '.' and '..' is not allowed.`);if(r[n]==="."&&n!==0)throw new j(`Invalid pattern '${e}'. Relative pathing '.' and '..' is not allowed.`)}return t}function Qn(e){let t=e.trim(),r=!1;while(t.startsWith("!"))r=!r,t=t.slice(1).trim();return{negate:r,value:t}}function ei(e,t){return M.isAbsolute(e)?M.normalize(e):M.resolve(t,e)}function ti(e){return jn.test(e)}function ri(e,t){let r=ei(Zn(e),t),n=M.parse(r),s=r.slice(n.root.length).split(M.sep).filter(Boolean),a=[];for(let o of s){if(ti(o))break;a.push(o)}return a.length>0?M.join(n.root,...a):n.root}function _t(e,t=Xe()){let r=new Set([M.resolve(t)]);for(let n of e){let{negate:i,value:s}=Qn(n);if(i||!s||s.startsWith("#"))continue;try{r.add(M.resolve(ri(s,t)))}catch{}}return[...r]}var Qs=St.S_IXUSR|St.S_IXGRP|St.S_IXOTH;import{closeSync as _a,constants as Tr,createReadStream as xa,lstatSync as Aa,mkdtempSync as Ma,openSync as La,opendirSync as Ta,readFileSync as Ra,readdirSync as Oa,readlinkSync as Na,readSync as Fa,rmSync as Pa}from"node:fs";import{createRequire as ni}from"node:module";var aa=ni(import.meta.url);import{closeSync as da,constants as Mr,createReadStream as la,lstatSync as ua,openSync as fa,readdirSync as ha,readSync as ma,readlinkSync as pa}from"node:fs";var wa=Mr.O_RDONLY|(Mr.O_NOFOLLOW??0);var Ua=process.platform==="darwin"?{2:"ENOENT",12:"ENOMEM",13:"EACCES",20:"ENOTDIR",22:"EINVAL",24:"EMFILE",55:"ENOBUFS",62:"ELOOP",63:"ENAMETOOLONG"}:{2:"ENOENT",12:"ENOMEM",13:"EACCES",20:"ENOTDIR",22:"EINVAL",24:"EMFILE",36:"ENAMETOOLONG",40:"ELOOP",105:"ENOBUFS"};var za=Tr.O_RDONLY|(Tr.O_NOFOLLOW??0);var xt=new Uint8Array([81,42,77,24,0,0,0,0]);function At(e){return e.byteLength>=4&&e[0]===80&&e[1]===42&&e[2]===77&&e[3]===24}function Rr(e){return At(e)||e.byteLength>=4&&e[0]===81&&e[1]===42&&e[2]===77&&e[3]===24}class Ze{buffer=Buffer.alloc(0);iterator;constructor(e,t){this.iterator=async function*(){if(e.byteLength>0)yield e;yield*t}()[Symbol.asyncIterator]()}async read(e){while(this.buffer.byteLength<e){let r=await this.iterator.next();if(r.done)throw Error(`Framed archive ended ${e-this.buffer.byteLength} bytes early`);this.buffer=Buffer.concat([this.buffer,Buffer.from(r.value)])}let t=this.buffer.subarray(0,e);return this.buffer=this.buffer.subarray(e),t}async*take(e){let t=e;while(t>0){if(this.buffer.byteLength===0){let n=await this.iterator.next();if(n.done)throw Error(`Framed archive ended ${t} bytes early`);this.buffer=Buffer.from(n.value)}let r=Math.min(t,this.buffer.byteLength);yield this.buffer.subarray(0,r),this.buffer=this.buffer.subarray(r),t-=r}}async readExact(e){let t=Buffer.allocUnsafe(e),r=0;while(r<e){if(this.buffer.byteLength===0){let i=await this.iterator.next();if(i.done)throw Error(`Framed archive ended ${e-r} bytes early`);this.buffer=Buffer.from(i.value)}let n=Math.min(e-r,this.buffer.byteLength);this.buffer.copy(t,r,0,n),this.buffer=this.buffer.subarray(n),r+=n}return t}async drain(){this.buffer=Buffer.alloc(0);while(!(await this.iterator.next()).done);}}async function Mt(e){let t=await e.read(8),r=t.readUInt32LE(0);if(r<407710288||r>407710303)throw Error(`Expected a skippable frame, got magic 0x${r.toString(16)}`);let n=t.readUInt32LE(4);if(n>16777216)throw Error(`Framed archive metadata is too large: ${n} bytes`);let i=await e.read(n);return JSON.parse(i.toString("utf8"))}async function di(e,t){let r=Ge("zstd");if(!r)throw Error("Frame is not zstd compressed");let n=(async()=>{for await(let i of r)H("decompressed",i.byteLength),await t.write(i)})();n.catch((i)=>r.destroy(i));try{for await(let i of e)if(!r.write(i))await Le(r);r.end(),await n}catch(i){throw r.destroy(i),await n.catch(()=>{return}),i}}async function Or(e,t,r){let n=new Ze(e,t);while(!0){let i=await Mt(n);if(i.t==="f"){if(typeof i.n!=="number"||i.n<0)throw Error("Framed archive has an invalid frame length");await di(n.take(i.n),r);continue}if(i.t==="FCA")continue;await n.drain();return}}import{Worker as li}from"node:worker_threads";var ui=`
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
`;class Lt{concurrency;workers=[];queue=[];nextId=1;closed=!1;constructor(e){this.concurrency=e;let t=Math.max(1,Math.floor(e));for(let r=0;r<t;r++){let n=new li(ui,{eval:!0}),i={worker:n,busy:!1,dead:!1};n.on("message",(s)=>this.onMessage(i,s)),n.on("error",(s)=>this.failWorker(i,s)),n.on("exit",(s)=>{if(!this.closed)this.failWorker(i,Error(`frame decode worker exited ${s}`))}),this.workers.push(i)}}get available(){return this.workers.filter((e)=>!e.dead).length}decode(e,t=!1){if(this.closed)return Promise.reject(Error("frame decoder pool is closed"));return new Promise((r,n)=>{this.queue.push({id:this.nextId++,input:e,discard:t,resolve:r,reject:n}),this.dispatch()})}dispatch(){if(this.closed)return;for(let e of this.workers){if(e.dead||e.busy)continue;let t=this.queue.shift();if(!t)return;e.busy=!0,e.job=t;try{let r=t.input;if(!(r.byteOffset===0&&r.byteLength===r.buffer.byteLength&&!(r.buffer instanceof SharedArrayBuffer))){let i=new Uint8Array(r.byteLength);i.set(r),r=i}e.worker.postMessage({id:t.id,input:r,discard:t.discard},[r.buffer])}catch(r){e.busy=!1,e.job=void 0,t.reject(r)}}}onMessage(e,t){let r=e.job;if(e.busy=!1,e.job=void 0,!r||t.id!==r.id)return;if(t.error!==void 0)r.reject(Error(String(t.error)));else r.resolve({output:t.output??null,bytes:Number(t.bytes)||0});this.dispatch()}failWorker(e,t){if(e.dead)return;e.dead=!0,e.busy=!1;let r=e.job;if(e.job=void 0,r?.reject(t),this.available===0)while(this.queue.length)this.queue.shift().reject(t);else this.dispatch()}async close(){if(this.closed)return;this.closed=!0;let e=Error("frame decoder pool closed");while(this.queue.length)this.queue.shift().reject(e);await Promise.all(this.workers.map(async(t)=>{t.dead=!0,t.job?.reject(e),t.job=void 0,await t.worker.terminate()}))}}async function Nr(e,t,r,n,i={}){let s=i.discard===!0;if(!s&&!r)throw Error("feedFramedStreamParallel needs a sink unless discard=true");let a=new Ze(e,t),o=Math.max(1,n.concurrency+1),c=[],l=!1,d=!1,h,w,u,C=0,b=()=>{let S=w;w=void 0,S?.()},p=()=>{let S=u;u=void 0,S?.()},g=(async()=>{try{for(;;){if(l)return;let S=await Mt(a);if(S.t==="f"){if(typeof S.n!=="number"||S.n<0)throw Error("Framed archive has an invalid frame length");let R=await a.readExact(S.n);while(!l&&c.length>=o)await new Promise((D)=>{u=D});if(l)return;let we=C++,A=n.decode(R,s);A.catch(()=>{return}),c.push({index:we,promise:A}),b();continue}if(S.t==="FCA")continue;await a.drain();return}}catch(S){h=S}finally{d=!0,b()}})(),m=0,_=0;try{for(;;){if(c.length>0){let S=c.shift();if(c.length<o)p();let R=await S.promise;if(m++,_+=R.bytes,!s&&R.output)await r.write(R.output);continue}if(d){if(h)throw h;break}await new Promise((S)=>{w=S})}}finally{l=!0,p(),b(),await g.catch(()=>{return}),await Promise.allSettled(c.map((S)=>S.promise))}return{frames:m,decompressedBytes:_}}import{createHash as fi}from"node:crypto";import{accessSync as hi,constants as mi,statSync as pi}from"node:fs";import*as Fr from"node:path";function gi(e){let t=globalThis.Bun?.CryptoHasher;if(t)try{return new t("sha256").update(e).digest("hex")}catch{}return fi("sha256").update(e).digest("hex")}function Qe(e,t,r=!1,n=process.platform){let i=e.slice();if(t)i.push(t);if(n==="win32"&&!r)i.push("windows-only");return i.push(ir),gi(i.join("|"))}function yi(e){let t=process.env.PATH??"",r=process.platform==="win32"?";":":",n=process.platform==="win32"?(process.env.PATHEXT??".EXE;.CMD;.BAT;.COM").split(";"):[""];for(let i of t.split(r)){if(!i)continue;for(let s of n){let a=Fr.join(i,`${e}${s}`);try{if(!pi(a).isFile())continue;if(process.platform!=="win32")hi(a,mi.X_OK);return a}catch{}}}return}function Tt(){let e=(process.env.FAST_CACHE_COMPRESSION??"").trim().toLowerCase();if(e==="gzip")return"gzip";if(e==="zstd"||e==="zstd-without-long")return"zstd-without-long";let t=globalThis.Bun?.which;if(typeof t==="function")try{if(t("zstd"))return"zstd-without-long";return"gzip"}catch{}return yi("zstd")?"zstd-without-long":"gzip"}var wi=[8,0,3,6,19,31,12,4,11,14,5,32,2,10,7,13,15,30,1,18,9,16,17],lo=wi.map((e)=>`productionresultssa${e}.blob.core.windows.net`);function Pr(e){return new Promise((t)=>setTimeout(t,e))}function Rt(e){return e===429||e===502||e===503||e===504||e>=500}var et={requests:0,retries:0,status429:0,status503:0};function bi(e,t){if(et.requests++,e===429)et.status429++;if(e===503)et.status503++;if(t)et.retries++}function Br(e,t){return`${e.endsWith("/")?e:`${e}/`}${t}`}async function tt(e,t,r={}){let n=r.attempts??ar,i=r.delayMs??or,s;for(let a=1;a<=n;a++){let o=new Headers(t.headers);if(o.set("User-Agent",Me),r.token)o.set("Authorization",`Bearer ${r.token}`);for(let[c,l]of Object.entries(r.headers??{}))o.set(c,l);try{let c=await fetch(e,{...t,headers:o,signal:r.signal});bi(c.status,!c.ok&&a<n&&Rt(c.status));let l=await c.text(),d;try{d=l?JSON.parse(l):{}}catch{d={}}if(c.ok)return{status:c.status,headers:c.headers,body:d,text:l};let h=d.message??d.msg??l??`Cache service responded with ${c.status}`;if(a<n&&Rt(c.status)){T(`HTTP ${c.status} from ${e}; retrying in ${i} ms`),await Pr(i),s=new P(h,c.status);continue}throw new P(h,c.status)}catch(c){if(c instanceof P&&!Rt(c.statusCode??0))throw c;if(s=c,a<n){T(`Request to ${e} failed: ${c.message}; retrying`),await Pr(i);continue}throw c}}throw s instanceof Error?s:Error(String(s))}function ki(e,t,r,n){return{async*[Symbol.asyncIterator](){let i=!1;try{while(!0){let s,a=new Promise((l,d)=>{s=setTimeout(()=>{r.abort(),d(Error(`Download made no progress for ${t} ms`))},t)}),o;try{o=await Promise.race([e.next(),a])}finally{if(s)clearTimeout(s)}if(o.done){i=!0;return}let c=o.value instanceof Uint8Array?o.value:new Uint8Array(o.value);if(c.byteLength===0)continue;n(c),yield c}}finally{if(!i){r.abort();try{await e.return?.()}catch{}}}}}}async function Re(e,t,r,n={}){let i=t.headers.get("content-length"),s=i?parseInt(i,10):void 0,a=t.body;if(!a)throw new P("Download response has no body",t.status);let o=a[Symbol.asyncIterator](),c=n.idleTimeoutMs??3e4,l=n.onChunk??(()=>{return}),d=0,h=new Uint8Array(0);while(h.byteLength<4){let u,C=new Promise((g,m)=>{u=setTimeout(()=>{r.abort(),m(Error(`Download made no progress for ${c} ms`))},c)}),b;try{b=await Promise.race([o.next(),C])}finally{if(u)clearTimeout(u)}if(b.done)break;let p=b.value instanceof Uint8Array?b.value:new Uint8Array(b.value);if(p.byteLength===0)continue;d+=p.byteLength,l(p),h=h.byteLength?Buffer.concat([h,p]):p}let w=ki(o,c,r,(u)=>{d+=u.byteLength,l(u)});if(h.byteLength>0)Y("downloadFirstChunk");return{status:t.status,contentLength:s,first:h,rest:w,bytesRead:()=>d,url:e}}async function rt(e,t={}){let r=new AbortController,n=()=>r.abort();t.signal?.addEventListener("abort",n,{once:!0});let i=new Headers(t.headers);i.set("User-Agent",Me);let s;Y("downloadRequestStart");try{s=await fetch(e,{method:"GET",headers:i,redirect:"follow",signal:r.signal})}catch(a){throw t.signal?.removeEventListener("abort",n),a}if(Y("downloadResponseHeaders"),!s.ok){let a=await s.text().catch(()=>"");throw t.signal?.removeEventListener("abort",n),new P(a||`Download failed with ${s.status}`,s.status)}return Re(e,s,r,{idleTimeoutMs:t.idleTimeoutMs,onChunk:(a)=>H("download",a.byteLength)})}function vi(e){let t=ze();if(!t)throw Error("Cache Service Url not found, unable to restore cache.");return Br(t,`_apis/artifactcache/${e}`)}var Ei="application/json;api-version=6.0-preview.1",Ur={version:"v1",async getCacheEntry(e,t,r,n,i){let s=[e,...t],a=Qe(r,n,i),o=`cache?keys=${encodeURIComponent(s.join(","))}&version=${a}`,c=await tt(vi(o),{method:"GET"},{token:Ae(),headers:{Accept:Ei},attempts:2});if(c.status===204)return null;let l=c.body.archiveLocation;if(!l){let d=`Cache service responded with ${c.status}`;if(c.status===403&&c.text.includes("cache read denied:"))throw new P(c.text,c.status);throw Error(d)}return Be(l),{cacheKey:c.body.cacheKey??"",archiveLocation:l,version:a}}};function Ci(e){let t=ze();if(!t)throw Error("Cache Service Url not found, unable to restore cache.");return new URL(`/twirp/${sr}/${e}`,t).href}async function _i(e,t){return(await tt(Ci(e),{method:"POST",headers:{"Content-Type":"application/json",Accept:"application/json"},body:JSON.stringify(t)},{token:Ae(),attempts:5,delayMs:3e3})).body}var zr={version:"v2",async getCacheEntry(e,t,r,n,i){let s=Qe(r,n,i),a={key:e,version:s};if(t.length>0)a.restore_keys=t;let o;try{o=await _i("GetCacheEntryDownloadURL",a)}catch(c){if(c instanceof P&&c.statusCode===403&&c.message.includes("cache read denied:"))throw c;throw c}if(!o.ok)return T(`Cache not found for version ${s} of keys: ${[e,...t].join(", ")}`),null;if(!o.signed_download_url)throw Error("Cache not found.");return Be(o.signed_download_url),{cacheKey:o.matched_key||e,archiveLocation:o.signed_download_url,version:s}}};var Oe=1048576,xi=256*Oe,$r=32;function Wr(e){let t=e?/^bytes\s+(\d+)-(\d+)\/(\d+)$/.exec(e.trim()):null;if(!t)throw Error("Range response has a missing or malformed Content-Range header");let r=Number(t[1]),n=Number(t[2]),i=Number(t[3]);if(!Number.isSafeInteger(r)||!Number.isSafeInteger(n)||!Number.isSafeInteger(i))throw Error("Range response has a non-numeric Content-Range header");if(n<r||i<=n)throw Error(`Range response has an invalid Content-Range ${r}-${n}/${i}`);return{start:r,end:n,total:i}}function Ai(e,t,r,n){if(n>50)return Math.min(t,e+1);if(r>100&&r>n*2)return Math.max(2,e-1);return e}function Mi(e){let t=Number(process.env.FAST_CACHE_RANGE_BLOCK_BYTES);if(Number.isInteger(t)&&t>=65536&&t<=128*Oe)return t;return e>=8?8*Oe:4*Oe}function Li(e){if(e===void 0)return 1;let t=Number(e);return Number.isInteger(t)&&t>=1&&t<=$r?t:1}function Gr(e=process.env,t=process.platform,r=typeof Bun<"u"){if(!r)return 1;let n=e.FAST_CACHE_DOWNLOAD_CONCURRENCY;if(n!==void 0)return Li(n);if(We(e,t))return 16;if(er(e,t))return 8;if(tr(e,t))return 8;return 1}function Kr(e){try{let t=new URL(e);return t.protocol==="https:"&&t.hostname.endsWith(".blob.core.windows.net")}catch{return!1}}function Hr(e,t,r,n,i,s){let a={Range:`bytes=${t}-${r}`,"Accept-Encoding":"identity","User-Agent":Me};if(n)a["If-Match"]=n;let o=setTimeout(()=>i.abort(),s);return fetch(e,{method:"GET",headers:a,redirect:"follow",signal:i.signal}).finally(()=>clearTimeout(o))}async function Yr(e,t={}){let r=t.idleTimeoutMs??3e4,n=Math.min($r,Math.max(1,Math.floor(t.concurrency??1))),i=Math.max(1,Math.floor(t.blockBytes??Mi(n))),s=(()=>{let v=Number(process.env.FAST_CACHE_RANGE_WINDOW_BYTES);if(Number.isInteger(v)&&v>=i&&v<=1024*Oe)return v;return Math.min(xi,Math.max(i,n*i))})(),a=new AbortController,o=()=>a.abort();t.signal?.throwIfAborted(),t.signal?.addEventListener("abort",o,{once:!0});let c=0,l=(v)=>{c+=v.byteLength,H("download",v.byteLength)},d=async()=>(t.signal?.removeEventListener("abort",o),a.abort(),rt(e,{idleTimeoutMs:r,signal:t.signal})),h=ne(),w=performance.now(),u=h?[]:null,C=(v,x)=>{if(!u)return;u[v]={index:v,...x}},b=()=>Math.round((performance.now()-w)*10)/10;Y("downloadRequestStart");let p=await Hr(e,0,i-1,void 0,a,r);if(Y("downloadResponseHeaders"),u)C(0,{bytes:0,startMs:0,headersMs:b(),firstChunkMs:null,bodyDoneMs:null,yieldMs:null,consumerWaitMs:null});if(p.status===200)return Re(e,p,a,{idleTimeoutMs:r,onChunk:l});if(p.status!==206)return d();let g;try{g=Wr(p.headers.get("content-range"))}catch(v){throw a.abort(),t.signal?.removeEventListener("abort",o),v}let m=g.total,_=Math.min(i,m)-1;if(g.start!==0||g.end!==_)throw a.abort(),t.signal?.removeEventListener("abort",o),Error(`Range response ${g.start}-${g.end} does not match 0-${_}/${m}`);let S=p.headers.get("content-length");if(S!==null&&Number(S)!==g.end-g.start+1)throw a.abort(),t.signal?.removeEventListener("abort",o),Error("Range response Content-Length does not match Content-Range");let R=p.headers.get("etag");if(!R||R.startsWith("W/"))return d();let we=Math.ceil(m/i),A=_+1,D=(()=>{let v=m-A;if(v<=0||we>=n)return i;let x=Math.ceil(v/n),N=65536;return Math.max(N,Math.min(i,Math.ceil(x/N)*N))})(),be=A>=m?0:Math.ceil((m-A)/D),Z=Math.max(1,Math.min(n,be||1,Math.floor(s/D)||1)),O=new Map,ke=1,V,q=!1,Ne=(v)=>{if(V!==void 0||q)return;let x=v===1?A:A+(v-1)*D,N=Math.min(x+D,m)-1,L=N-x+1;if(u)C(v,{bytes:L,startMs:b(),headersMs:null,bodyDoneMs:null,yieldMs:null,consumerWaitMs:null,consumerWaitStartMs:null});let te=(async()=>{let F=await Hr(e,x,N,R,a,r);if(u&&u[v])u[v].headersMs=b();if(F.status===412)throw Error("ETag changed while downloading; range request rejected");if(F.status===200)throw Error("Server ignored the Range header on a subsequent request");if(F.status!==206)throw new P(`Range request failed with ${F.status}`,F.status);let ie=Wr(F.headers.get("content-range"));if(ie.start!==x||ie.end!==N)throw Error(`Range response ${ie.start}-${ie.end} does not match requested ${x}-${N}`);if(ie.total!==m)throw Error(`Range response total ${ie.total} does not match ${m}`);if(F.headers.get("etag")!==R)throw Error("ETag changed while downloading");let Fe=F.headers.get("content-length");if(Fe!==null&&Number(Fe)!==L)throw Error("Range response Content-Length does not match Content-Range");let st=await Re(e,F,a,{idleTimeoutMs:r}),Ut=new Uint8Array(L),ve=0,zt=(Ee)=>{if(ve+Ee.byteLength>L)throw Error(`Range ${v} exceeded the expected ${L} bytes`);Ut.set(Ee,ve),ve+=Ee.byteLength};if(st.first.byteLength>0)zt(st.first);for await(let Ee of st.rest)zt(Ee);if(ve!==L)throw Error(`Range ${v} ended after ${ve} of ${L} bytes`);if(v===be)Y("downloadNetworkLastByte");if(u&&u[v])u[v].bodyDoneMs=b();return Ut})();te.catch((F)=>{if(V===void 0)V=F;a.abort()}),O.set(v,te)},me=(v)=>{while(V===void 0&&!q&&ke<=be&&O.size<v)Ne(ke++)},Q;try{if(Q=await Re(e,p,a,{idleTimeoutMs:r,onChunk:l}),u&&u[0])u[0].firstChunkMs=b()}catch(v){throw a.abort(),t.signal?.removeEventListener("abort",o),V??v}let I=g.end-g.start+1;if(u&&u[0])u[0].bytes=I;if(Q.first.byteLength>I)throw a.abort(),t.signal?.removeEventListener("abort",o),Error(`Initial range exceeded the expected ${I} bytes`);let U=process.env.FAST_CACHE_ADAPTIVE_DOWNLOAD!=="0",ee=Z;me(ee-1);let J=async function*(v,x,N){let L=0;for await(let te of v){if(L+=te.byteLength,L>x)throw Error(`${N} exceeded the expected ${x} bytes`);yield te}if(L!==x)throw Error(`${N} ended after ${L} of ${x} bytes`)},nn={[Symbol.asyncIterator](){return async function*(){try{try{if(yield*J(Q.rest,I-Q.first.byteLength,"Initial range"),u&&u[0])u[0].bodyDoneMs=b(),u[0].yieldMs=b(),u[0].consumerWaitMs=0}catch(x){throw V??x}me(ee);let v=performance.now();for(let x=1;x<=be;x++){let N=O.get(x);if(!N)throw V??Error("Range request was not started");let L=performance.now();if(u&&u[x])u[x].consumerWaitStartMs=b();let te;try{te=await N}catch(Fe){throw V??Fe}let F=performance.now()-L;if(u&&u[x])u[x].consumerWaitMs=Math.round(F*10)/10,u[x].yieldMs=b();let ie=L-v;if(U)ee=Ai(ee,Z,ie,F);O.delete(x),me(ee),l(te),v=performance.now(),yield te}}finally{if(f("downloadWindowFinal",ee),u)f("downloadRangeEvents",u),f("downloadRangeCount",u.length);if(q=!0,t.signal?.removeEventListener("abort",o),O.size)a.abort(),await Promise.allSettled(O.values()),O.clear()}}()}};return{status:206,contentLength:m,first:Q.first,rest:nn,bytesRead:()=>c,url:e,concurrency:Z}}import{spawn as Ri}from"node:child_process";import{lstatSync as Oi,statSync as Ni}from"node:fs";import*as nt from"node:path";var Vr=`#!/usr/bin/env python3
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
`;var Fi=8,Pi=4096,Bi=117440512,Di=750,Ii={PATH:"/usr/sbin:/usr/bin:/sbin:/bin",LC_ALL:"C"},Ui=(e,t,r)=>Ri(e,t,r);function zi(e){let t=e.trim();if(!/^\d+$/.test(t))return 0;let r=Number(t);return Number.isSafeInteger(r)&&r<=Bi?r:0}function qr(e,t={}){let r=t.env??process.env;if(r.FAST_CACHE_INODE_PREFETCH==="0"||r.GITHUB_ACTIONS!=="true"||r.RUNNER_ENVIRONMENT!=="github-hosted"||(t.platform??process.platform)!=="linux"||(t.arch??process.arch)!=="x64"||!(t.bun??typeof Bun<"u"))return;let n=new Set;for(let m of e){if(n.size>=Fi)break;n.add(nt.resolve(m))}if(n.size===0)return;let i,s,a,o,c,l="",d=0,h=!1,w=!1,u=t.rootDev,C=(m,_=!1)=>{if(w)return;if(w=!0,c!==void 0)clearTimeout(c);if(_){try{i?.kill("SIGTERM")}catch{}try{i?.unref?.()}catch{}i?.stdin?.destroy(),i?.stdout?.destroy()}a?.(m)},b=()=>{if(i)return;let m;try{m=(t.spawn??Ui)("/usr/bin/sudo",["-n","--","/usr/bin/python3","-I","-S","-c",Vr],{cwd:"/",env:Ii,shell:!1,stdio:["pipe","pipe","ignore"]})}catch{w=!0,s=Promise.resolve(0);return}i=m,s=new Promise((_)=>{a=_}),m.on("error",()=>C(0)),m.on("close",(_)=>C(_===0?zi(l):0)),m.stdin?.on("error",()=>C(0,!0)),m.stdin?.on("drain",()=>{h=!1}),m.stdout?.on("error",()=>C(0,!0)),m.stdout?.on("data",(_)=>{if(l.length<32)l+=String(_)})};return{created:(m)=>{if(o||w||h||d>=Pi)return;let _=m;if(!n.has(_)&&!n.has(nt.dirname(_)))return;let S;try{S=Oi(_),u??=Ni("/").dev}catch{return}if(S.isSymbolicLink()||!S.isDirectory())return;if(S.dev!==u||!Number.isSafeInteger(S.ino)||S.ino<=0)return;if(b(),!i?.stdin)return;try{h=!i.stdin.write(`${S.ino}
`),d++}catch{C(0,!0)}},stop:()=>{if(o)return o;if(!i||!s)return o=Promise.resolve(0);try{i.stdin?.end()}catch{C(0,!0)}if(!w)c=setTimeout(()=>C(0,!0),t.timeoutMs??Di);return o=s}}}function Ft(e){e.release?.()}function Wi(e){if(!e||e.length===0)throw new j("Path Validation Error: At least one directory or file path is required")}function Hi(e){if(e.length>512)throw new j(`Key Validation Error: ${e} cannot be larger than 512 characters.`);if(!/^[^,]*$/.test(e))throw new j(`Key Validation Error: ${e} cannot contain commas.`)}function Jr(e,t){let r=it.resolve(t),n=e.filter((i)=>!/[*?[]/.test(i));return _t(n,r).filter((i)=>i!==r&&i!==it.parse(i).root)}function $i(e=process.env){let t=e.FAST_CACHE_PARALLEL_DECOMPRESS;if(!t)return 0;let r=Number(t);if(!Number.isFinite(r)||r<1)return 0;return Math.min(32,Math.floor(r))}function Gi(e,t,r=process.env,n=process.platform){if(n!=="linux")return[];let i=r.FAST_CACHE_NOATIME;if(!(i==="1"||i===void 0&&We(r,n)))return[];return Jr(e,t)}var Ki=16777216,Yi=67108864,Vi=100;function qi(e){return e.bun&&e.platform==="linux"&&e.arch==="x64"&&e.concurrency===8&&e.contentLength!==void 0&&e.contentLength>=Ki&&e.contentLength<=Yi&&e.format==="zstd"&&e.framed&&e.connectMs<=Vi}function Ji(e,t){let r={connectStart:t,waitMs:0,lastByteAt:performance.now()};return{rest:{[Symbol.asyncIterator](){let i=e[Symbol.asyncIterator]();return{async next(){let s=performance.now();try{let a=await i.next();if(a.done)r.eofAt=performance.now(),W("downloadEof");else r.lastByteAt=performance.now();return a}finally{r.waitMs+=performance.now()-s}},async return(s){if(i.return)return i.return(s);return{value:void 0,done:!0}},async throw(s){if(i.throw)return i.throw(s);throw s}}}},timing:r}}function ji(e){let t=xt.byteLength,r=e.contentLength===void 0?void 0:e.contentLength-t;if(e.first.byteLength>=t)return{...e,first:e.first.subarray(t),contentLength:r};let n=t-e.first.byteLength,i={[Symbol.asyncIterator](){return async function*(){for await(let s of e.rest){if(n>0){if(s.byteLength<=n){n-=s.byteLength,Ft(s);continue}let a=s.release,o=s.subarray(n);if(a)o.release=a;n=0,yield o;continue}yield s}}()}};return{...e,first:new Uint8Array(0),rest:i,contentLength:r}}function Ot(e){if(f("bodyWaitMs",e.waitMs),e.lastByteAt!==void 0)f("bodyLastMs",e.lastByteAt-e.connectStart);if(e.eofAt!==void 0)f("finishAfterBodyMs",performance.now()-e.eofAt)}async function Xi(e,t){let r=performance.now(),n=0,i=e.first.byteLength;if(e.first.byteLength>0){let o=performance.now();await t.write(e.first),n+=performance.now()-o,Ft(e.first)}for await(let o of e.rest){i+=o.byteLength;let c=performance.now();await t.write(o),n+=performance.now()-c,Ft(o)}if(e.contentLength!==void 0&&i!==e.contentLength)throw Error(`Incomplete download. Expected ${e.contentLength} bytes, got ${i}`);let a=performance.now()-r;return H("decompressed",i),{downloadMs:a,extractMs:n}}async function Zi(e,t,r,n,i=!1){let s=Ge(t,i);if(!s)return{...await Xi(e,r),decompressMs:0};let a=performance.now(),o=0,c=0,l=0,d=e.first.byteLength,h=(async()=>{for await(let u of s){l+=u.byteLength,H("decompressed",u.byteLength);let C=performance.now();await r.write(u),c+=performance.now()-C}})();h.catch((u)=>s.destroy(u));try{let u=e.first;if(u.byteLength>0){let C=performance.now(),b=u.release;if(!(b?s.write(u,b):s.write(u)))await Le(s);o+=performance.now()-C}for await(let C of e.rest){n?.throwIfAborted(),d+=C.byteLength;let b=performance.now(),p=C.release;if(!(p?s.write(C,p):s.write(C)))await Le(s);o+=performance.now()-b}if(s.end(),await h,e.contentLength!==void 0&&d!==e.contentLength)throw Error(`Incomplete download. Expected ${e.contentLength} bytes, got ${d}`)}catch(u){throw s.destroy(u),await h.catch(()=>{return}),u}let w=performance.now()-a;return f("decompressedBytes",l),{downloadMs:w,extractMs:c,decompressMs:o}}function Nt(e){let t=e;if(t.name==="HttpError"&&typeof t.statusCode==="number"&&t.statusCode>=500)De(`Failed to restore: ${t.message}`);else de(`Failed to restore: ${t.message??String(e)}`)}async function jr(e,t,r=[],n={},i=!1){W("restoreCacheStart"),Wi(e);let s=He();if(!nr(s)){z(`Cache restore skipped: the effective cache-mode '${s}' does not permit reads.`),T(`Skipped restore for paths [${e.join(", ")}] with primary key '${t}'.`);return}let a=[t,...r];if(a.length>10)throw new j("Key Validation Error: Keys are limited to a maximum of 10.");for(let m of a)Hi(m);let o=xe();T(`Cache service version: ${o}`);let c=Tt(),l=o==="v2"?zr:Ur,d;W("lookupStart"),ae("restore.lookup");try{d=await l.getCacheEntry(t,r,e,c,i)}catch(m){let _=m.message??"";if(_.includes(cr)){Nt(new lt(_));return}Nt(m);return}finally{oe("restore.lookup"),W("lookupEnd")}if(!d){T(`Cache not found for version of keys: ${a.join(", ")}`);return}try{f("downloadHost",new URL(d.archiveLocation).hostname)}catch{}if(o==="v2")if(d.cacheKey!==t)z(`Cache hit for restore-key: ${d.cacheKey}`);else z(`Cache hit for: ${d.cacheKey}`);if(n.lookupOnly)return z("Lookup only - skipping download"),d.cacheKey;let h=Xe(),w=_t(e,h),u=Gi(e,h),C=16777216,b,p=new Et({destination:h,allowedRoots:w,noatimeRoots:u,onDirectoryCreated:(m)=>b?.created(m),onFirstFileStart:()=>Y("firstFileStart"),onFirstFileOpen:()=>Y("firstFileOpen"),concurrency:parseInt(process.env.FAST_CACHE_EXTRACT_CONCURRENCY??"64",10),maxBufferedBytes:parseInt(process.env.FAST_CACHE_MAX_BUFFERED_BYTES??String(134217728),10),onWarning:(m)=>T(m)}),g;try{let m=performance.now();W("connectStart"),ae("restore.connect");let _=parseInt(process.env.FAST_CACHE_SOCKET_TIMEOUT_MS??"30000",10),S=Gr();g=S>1&&Kr(d.archiveLocation)?await Yr(d.archiveLocation,{concurrency:S,idleTimeoutMs:_}):await rt(d.archiveLocation,{idleTimeoutMs:_}),oe("restore.connect"),W("connectEnd");let we=performance.now()-m;f("downloadMode",g.concurrency!==void 0?"ranges":"single"),f("downloadConcurrency",g.concurrency??1);let A=ne()?Ji(g.rest,m):void 0,D=A?{...g,rest:A.rest}:g;if(f("downloadBytes",g.contentLength??0),g.contentLength!==void 0)z(`Cache Size: ~${Math.round(g.contentLength/1048576)} MB (${g.contentLength} B)`);if(g.first.byteLength===0)throw Error("Downloaded cache archive is empty");if(process.env.FAST_CACHE_INODE_PREFETCH==="1"||g.contentLength===void 0||g.contentLength>=C)b=qr(Jr(e,h));let Z=dr(g.first),O=At(g.first),ke=Rr(g.first),V=ke&&!O?ji(D):D;if(ke&&process.env.FAST_CACHE_FAST_TAR!=="0")p.setFastTar(!0);p.setArchiveBytes(g.contentLength);let q=O?$i():0,Ne=O&&typeof Bun>"u"&&q===0,me=!Ne&&q===0&&qi({bun:typeof Bun<"u",platform:process.platform,arch:process.arch,concurrency:g.concurrency,contentLength:g.contentLength,format:Z,framed:O,connectMs:we});if(f("pipelinedZstd",me),O&&q>0){W("extractStart"),ae("restore.extract");let U=new Lt(q);try{let ee=await Nr(D.first,D.rest,p,U),J=await p.finish();if(A)Ot(A.timing);return oe("restore.extract",{meta:{format:Z,framed:!0,parallelDecompress:q}}),f("parallelDecompressConcurrency",q),f("parallelDecompressFrames",ee.frames),f("parallelDecompressedBytes",ee.decompressedBytes),f("entries",J.entries),f("files",J.files),f("directories",J.directories),f("symlinks",J.symlinks),f("hardlinks",J.hardlinks),f("peakExtractBuffer",J.maxBufferedBytes),f("inlineNativeFiles",J.inlineNativeFiles),f("noatimeRoots",J.noatimeRoots),z("Cache restored successfully"),d.cacheKey}finally{await U.close().catch(()=>{return})}}if(Ne){W("extractStart"),ae("restore.extract"),await Or(D.first,D.rest,p);let U=await p.finish();if(A)Ot(A.timing);return oe("restore.extract",{meta:{format:Z,framed:!0}}),f("entries",U.entries),f("files",U.files),f("directories",U.directories),f("symlinks",U.symlinks),f("hardlinks",U.hardlinks),f("peakExtractBuffer",U.maxBufferedBytes),f("inlineNativeFiles",U.inlineNativeFiles),f("noatimeRoots",U.noatimeRoots),z("Cache restored successfully"),d.cacheKey}W("extractStart"),ae("restore.extract");let Q=await Zi(V,Z,p,void 0,me),I=await p.finish();if(A)Ot(A.timing);if(oe("restore.extract",{meta:{format:Z,downloadMs:Q.downloadMs,decompressMs:Q.decompressMs,extractorMs:Q.extractMs}}),f("entries",I.entries),f("files",I.files),f("directories",I.directories),f("symlinks",I.symlinks),f("hardlinks",I.hardlinks),f("peakExtractBuffer",I.maxBufferedBytes),O)f("inlineNativeFiles",I.inlineNativeFiles);if(f("noatimeRoots",I.noatimeRoots),f("openFileHandles",p.openFileHandles),p.openFileHandles>0)de(`${p.openFileHandles} file handle(s) were left open`);return z("Cache restored successfully"),d.cacheKey}catch(m){await p.finish().catch(()=>{return}),Nt(m);return}finally{if(b){let m=await b.stop().catch(()=>0);if(f("inodePrefetchBytes",m),!m)T("No inode table prefetch advice was issued")}}}var Xr=1048576,pc=16*Xr,gc=128*Xr;import{closeSync as bc,constants as Qi,lstatSync as kc,openSync as vc,readdirSync as Ec,readSync as Sc}from"node:fs";var Cc=Qi.O_NOFOLLOW??0;var es="path",ts="key",rs="restore-keys";var ns="enableCrossOsArchive",is="fail-on-cache-miss",ss="lookup-only",Zr="cache-hit",as="cache-primary-key",os="cache-matched-key",en="CACHE_KEY",tn="CACHE_RESULT",cs="GITHUB_REF";class Bt{saveState(e,t){Yt(e,t)}getState(e){return Vt(e)}}class Dt{saveState(e,t){if(e===en)Ce(as,t);else if(e===tn&&t)Ce(os,t)}getState(){return""}}function Qr(e,t){let r=[];for(let n of Pe(e,t).split(`
`)){let i=n.startsWith("!")?"!"+n.slice(1).trim():n.trim();if(i)r.push(i)}return r}function Pt(e){return Pe(e).toLowerCase()==="true"}function ds(e,t){return t.localeCompare(e,void 0,{sensitivity:"accent"})===0}function ls(){if(process.env[cs])return!0;return de("Caching requires a branch or tag ref."),!1}async function rn(e,t=!1,r={}){try{return await us(e,r)}catch(n){if(Jt(n instanceof Error?n:String(n)),t)process.exit(1)}}async function us(e,t){let r=t.isCacheFeatureAvailable??rr,n=t.restoreCache??jr;if(!await r()){de("Cache service is not available. Skipping restore."),Ce(Zr,"false");return}if(!ls())return;let i=Pe(ts,{required:!0});e.saveState(en,i);let s=Qr(es,{required:!0}),a=Qr(rs),o=Pt(ss),c=Pt(is),l=Pt(ns),d=await n(s,i,a,{lookupOnly:o},l);if(!d){if(c)throw Error(`No cache entry was found for key: ${i}`);else z(`Cache not found for key: ${i}`);return}e.saveState(tn,d);let h=ds(i,d);return Ce(Zr,h?"true":"false"),z(h?`Cache hit for: ${d}`:`Cache hit for restore-key: ${d}`),d}var fs=performance.now(),hs=process.env.FAST_CACHE_STARTUP_TRACE==="1",It=(e)=>{if(hs)process.stderr.write(`[startup] cli ${e} t=${process.uptime().toFixed(3)}s
`)};It("entry");async function ms(){let e=process.argv[2]??process.env.FAST_CACHE_MODE??"restore";if(e!=="restore"&&e!=="restore-only")throw Error(`Unknown cache action mode: ${e}`);It("before runMain"),Zt();for(let[r,n]of Object.entries(Wt(fs,performance.now())))f(r,n);let t=0;try{await rn(e==="restore-only"?new Dt:new Bt,!1)}finally{W("actionWorkDone"),Qt(),t=jt()?1:0}It("after runMain"),process.exit(t)}ms().catch((e)=>{console.error(e),process.exit(1)});
