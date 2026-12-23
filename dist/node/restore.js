var ke={timeOriginMs:performance.timeOrigin,firstModulePerfMs:performance.now(),firstModuleEpochMs:performance.timeOrigin+performance.now()};function it(e){let t=process.env[e];if(t===void 0||t==="")return;let r=Number(t);return Number.isFinite(r)&&r>0?r:void 0}function ne(e){return Math.round(e*10)/10}function Dt(e,t){let r=it("FAST_CACHE_SPAWN_EPOCH_MS"),n=it("FAST_CACHE_BOOTSTRAP_LOADED_MS"),i=it("FAST_CACHE_BOOTSTRAP_HANDOFF_MS"),s=r??ke.timeOriginMs,a=ke.timeOriginMs+t,o={};if(n!==void 0)o.startupSpawnToBootstrapLoadedMs=ne(n-s),o.startupBootstrapLoadedToHandoffMs=i!==void 0?ne(i-n):0;else o.startupSpawnToBootstrapLoadedMs=0,o.startupBootstrapLoadedToHandoffMs=0;if(i!==void 0)o.startupHandoffToRuntimeMs=ne(ke.timeOriginMs-i);else o.startupHandoffToRuntimeMs=0;return o.startupRuntimeToFirstModuleMs=ne(ke.firstModulePerfMs),o.startupFirstModuleToEntryMs=ne(e-ke.firstModulePerfMs),o.startupEntryToMetricsBeginMs=ne(t-e),o.startupSpawnToMetricsBeginMs=ne(a-s),o}var st=globalThis.fetch;if(process.platform!=="win32"&&process.env.FAST_CACHE_PRECONNECT!=="0"&&st&&typeof st.preconnect==="function")for(let e of["ACTIONS_RESULTS_URL","ACTIONS_CACHE_URL"]){let t=process.env[e];if(!t)continue;try{let r=st.preconnect(t);if(r&&typeof r.catch==="function")r.catch(()=>{return})}catch{}}import{appendFileSync as It}from"node:fs";import{randomUUID as rn}from"node:crypto";var Ut=!1;function nn(e){return`INPUT_${e.replace(/ /g,"_").toUpperCase()}`}function ue(e){return e.replace(/%/g,"%25").replace(/\r/g,"%0D").replace(/\n/g,"%0A")}function Wt(e){return ue(e).replace(/:/g,"%3A").replace(/,/g,"%2C")}function zt(e,t,r){if(!e)return!1;if(r.includes(`
`)||r.includes("\r")){let n=`ghadelimiter_${rn()}`;It(e,`${t}<<${n}
${r}
${n}
`,"utf8")}else It(e,`${t}=${r}
`,"utf8");return!0}function Re(e,t){let r=process.env[nn(e)]??"";if(t?.trimWhitespace!==!1)r=r.trim();if(t?.required&&!r)throw Error(`Input required and not supplied: ${e}`);return r}function be(e,t){if(!zt(process.env.GITHUB_OUTPUT,e,t))process.stdout.write(`::set-output name=${Wt(e)}::${ue(t)}
`)}function Ht(e,t){if(!zt(process.env.GITHUB_STATE,e,t))process.stdout.write(`::save-state name=${Wt(e)}::${ue(t)}
`)}function $t(e){return process.env[`STATE_${e}`]??""}function Fe(e){if(e)process.stdout.write(`::add-mask::${ue(e)}
`)}function Kt(){return process.env.RUNNER_DEBUG==="1"}function B(e){process.stdout.write(`${e}
`)}function L(e){if(Kt())process.stdout.write(`${e}
`)}function ie(e){process.stdout.write(`::warning::${ue(e)}
`)}function Be(e){process.stdout.write(`::error::${ue(e)}
`)}function Vt(e){Ut=!0,Be(e instanceof Error?e.message:e)}function Yt(){return Ut}import{appendFileSync as sn}from"node:fs";var X=!!process.env.FAST_CACHE_METRICS_FILE||process.env.FAST_CACHE_METRICS==="1"||process.env.RUNNER_DEBUG==="1",at=[],ae={},fe={},Pe=new Map,ot=performance.now(),Gt=process.cpuUsage(),se=De(),Ee;function De(){try{return process.memoryUsage.rss()}catch{return 0}}function Y(){return X}function qt(){if(!X)return;ot=performance.now(),Gt=process.cpuUsage(),se=De(),Pe.clear(),at.length=0;for(let e of Object.keys(ae))delete ae[e];Ee??=setInterval(()=>{let e=De();if(e>se)se=e},50),Ee.unref?.()}function oe(e){if(!X)return;Pe.set(e,performance.now())}function ce(e,t){if(!X)return;let r=Pe.get(e);if(r===void 0)return;Pe.delete(e);let n=performance.now();if(at.push({name:e,startMs:r,endMs:n,bytes:t?.bytes,meta:t?.meta}),t?.bytes!==void 0)ae[e]=(ae[e]??0)+t.bytes;if(t?.meta)Object.assign(fe,t.meta)}function z(e,t){if(X)ae[e]=(ae[e]??0)+t}function m(e,t){if(X)fe[e]=t}function P(e){if(X)fe[`mark.${e}Ms`]=Math.round((performance.now()-ot)*10)/10}function H(e){if(X&&fe[`mark.${e}Ms`]===void 0)P(e)}function Jt(){if(!X)return;let e=De();if(e>se)se=e;let t=process.cpuUsage(Gt),r=performance.now()-ot;try{let a=process.memoryUsage();fe.memoryEnd={heapUsed:a.heapUsed,heapTotal:a.heapTotal,external:a.external,arrayBuffers:a.arrayBuffers,rss:a.rss}}catch{}let n={};for(let a of at){let o=(a.endMs??performance.now())-a.startMs;n[a.name]=(n[a.name]??0)+o}let i={wallMs:r,cpuUserMs:t.user/1e3,cpuSystemMs:t.system/1e3,peakRssBytes:se,spans:n,bytes:{...ae},meta:{...fe}};if(Ee)clearInterval(Ee),Ee=void 0;let s=process.env.FAST_CACHE_METRICS_FILE;if(s)sn(s,`${JSON.stringify(i)}
`,"utf8");L(`[metrics] wall=${r.toFixed(1)}ms cpu=${(i.cpuUserMs+i.cpuSystemMs).toFixed(1)}ms rss=${Math.round(se/1048576)}MiB`);for(let[a,o]of Object.entries(n).sort((c,f)=>f[1]-c[1]))L(`[metrics] ${a}=${o.toFixed(1)}ms`);return i}function an(){let e=process.env.GITHUB_SERVER_URL;if(!e)return!1;let t=new URL(e).hostname.toLowerCase();return t!=="github.com"&&![".ghe.com",".localhost"].some((r)=>t.endsWith(r))}function ve(){if(an())return"v1";return process.env.ACTIONS_CACHE_SERVICE_V2?"v2":"v1"}function Ie(){if(ve()==="v2")return process.env.ACTIONS_RESULTS_URL||"";return process.env.ACTIONS_CACHE_URL||process.env.ACTIONS_RESULTS_URL||""}function Ue(e=process.env,t=process.platform){return t==="linux"&&e.GITHUB_ACTIONS==="true"&&e.RUNNER_ENVIRONMENT==="github-hosted"}function jt(e=process.env,t=process.platform){return t==="darwin"&&e.GITHUB_ACTIONS==="true"&&e.RUNNER_ENVIRONMENT==="github-hosted"}function Xt(e=process.env,t=process.platform){return t==="win32"&&e.GITHUB_ACTIONS==="true"&&e.RUNNER_ENVIRONMENT==="github-hosted"}function Zt(){if(ve()==="v2")return!!process.env.ACTIONS_RESULTS_URL;return!!process.env.ACTIONS_CACHE_URL}var on=["none","read","write","write-only"];function We(){return(process.env.ACTIONS_CACHE_MODE||"").trim().toLowerCase()}function Qt(e=We()){if(!on.includes(e))return!0;return e==="read"||e==="write"}function Se(){let e=process.env.ACTIONS_RUNTIME_TOKEN;if(!e)throw Error("Unable to get the ACTIONS_RUNTIME_TOKEN env variable");return e}import*as rt from"node:path";var er="1.0";var tr="github.actions.results.api.v1.CacheService",_e="@actions/cache-6.2.0",rr=2,nr=5e3,ir="cache read denied:";class G extends Error{name="ValidationError"}class ct extends Error{name="CacheReadDeniedError"}class N extends Error{name="HttpError";statusCode;constructor(e,t){super(e),this.statusCode=t}}class g extends Error{name="ArchiveError"}import{constants as Ss,createGunzip as cn,createGzip as _s,createZstdCompress as Cs,createZstdDecompress as dn,zstdCompressSync as As}from"node:zlib";function sr(e){if(e.length>=4){if(e[0]===40&&e[1]===181&&e[2]===47&&e[3]===253)return"zstd";if(e[0]>=80&&e[0]<=95&&e[1]===42&&e[2]===77&&e[3]===24)return"zstd";if(e[0]===31&&e[1]===139)return"gzip"}return"tar"}function ze(e,t=!1){switch(e){case"zstd":return dn({chunkSize:524288,readableHighWaterMark:524288,writableHighWaterMark:4194304});case"gzip":return cn();case"tar":return}}function Ce(e){return new Promise((t,r)=>{let n=!1,i=()=>{e.off("drain",a),e.off("error",o)},s=(c)=>{if(n)return;if(n=!0,i(),c)r(c);else t()},a=()=>s(),o=(c)=>s(c);if(e.once("drain",a),e.once("error",o),!e.writableNeedDrain){s();return}queueMicrotask(()=>{if(!e.writableNeedDrain)s()})})}import{spawnSync as Cn}from"node:child_process";import{chmodSync as An,closeSync as gr,constants as Z,fchmodSync as yr,futimesSync as wr,lstatSync as pt,mkdirSync as xn,openSync as Ke,realpathSync as kr,unlinkSync as Ln,utimesSync as Tn,writeSync as br,writevSync as Mn}from"node:fs";import{link as On,lstat as he,lutimes as Nn,mkdir as Rn,open as gt,realpath as yt,symlink as Fn,unlink as xe}from"node:fs/promises";import{availableParallelism as Bn,cpus as Pn}from"node:os";import*as k from"node:path";var S=512;function Ae(e,t,r){if(e[t]===0)return"";let n=t,i=t+r;while(n<i&&e[n]!==0)n++;return e.toString("utf8",t,n)}function I(e,t,r){if(e[t]&128){let a=(e[t]&64)!==0?-1:0;for(let o=t;o<t+r;o++){let c=o===t?e[o]&127:e[o];a=a*256+c}return a}let n=t+r;while(t<n&&(e[t]===0||e[t]===32))t++;while(n>t&&(e[n-1]===0||e[n-1]===32))n--;let i=0;for(let s=t;s<n;s++){let a=e[s]-48;if(a<0||a>7){let o=parseInt(e.toString("ascii",t,n),8);return Number.isNaN(o)?0:o}i=i*8+a}return i}function ar(e,t=0,r=!0){if(e.length<S)throw new g("Tar header is shorter than 512 bytes");if(r){let c=I(e,148,8),f=0,d=0;for(let u=0;u<S;u++){let v=u>=148&&u<156?32:e[u];f+=v,d+=v>127?v-256:v}if(c!==f&&c!==d)throw new g(`Tar header checksum mismatch at offset ${t}: expected ${c}, got ${f}`)}let n=Ae(e,0,100),i=Ae(e,345,155),s=i?`${i}/${n}`:n,a=String.fromCharCode(e[156]||48),o;switch(a){case"0":case"\x00":case"7":o="file";break;case"1":o="hardlink";break;case"2":o="symlink";break;case"3":o="char";break;case"4":o="block";break;case"5":o="dir";break;case"6":o="fifo";break;case"S":o="file";break;case"x":o="pax";break;case"g":o="globalPax";break;case"L":o="longname";break;case"K":o="longlink";break;default:throw new g(`Unsupported tar type flag '${a}' for entry ${s}`)}return{entry:{name:s,mode:I(e,100,8)&4095,uid:I(e,108,8),gid:I(e,116,8),size:I(e,124,12),mtime:I(e,136,12),type:o,linkname:Ae(e,157,100),uname:Ae(e,265,32),gname:Ae(e,297,32),devmajor:I(e,329,8),devminor:I(e,337,8),sparse:a==="S"},headerOffset:t}}function lt(e){if(e.length<S)return!1;for(let t=0;t<S;t++)if(e[t]!==0)return!1;return!0}function ut(e){let t=new Map,r=0;while(r<e.length){let n=r;while(n<e.length&&e[n]!==32)n++;if(n>=e.length)break;let i=parseInt(e.toString("ascii",r,n),10);if(!Number.isFinite(i)||i<=0||r+i>e.length)throw new g("Malformed PAX extended header");let s=e.toString("utf8",n+1,r+i-1),a=s.indexOf("=");if(a>0)t.set(s.slice(0,a),s.slice(a+1));r+=i}return t}function or(e,t){let r=t.get("path");if(r!==void 0)e.name=r;let n=t.get("linkpath");if(n!==void 0)e.linkname=n;let i=t.get("size");if(i!==void 0){let d=Number(i);if(!Number.isFinite(d)||d<0)throw new g(`Invalid PAX size '${i}'`);e.size=d}let s=t.get("mtime");if(s!==void 0){let d=Number(s);if(Number.isFinite(d))e.mtime=d}let a=t.get("uid");if(a!==void 0)e.uid=Number(a)||0;let o=t.get("gid");if(o!==void 0)e.gid=Number(o)||0;let c=t.get("uname");if(c!==void 0)e.uname=c;let f=t.get("gname");if(f!==void 0)e.gname=f;if(t.has("GNU.sparse.size")||t.has("GNU.sparse.map")||t.has("GNU.sparse.major"))e.sparse=!0;return e}var He=Buffer.alloc(S*2);import{mkdtempSync as fn,rmSync as hn,writeFileSync as mn}from"node:fs";import{createRequire as pn}from"node:module";import{tmpdir as gn}from"node:os";import{join as dr}from"node:path";import{Worker as yn}from"node:worker_threads";var ft=`// Linux x86-64 ABI. Compiled in memory by Bun's bundled TCC; no system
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
`;var cr=`// macOS implementation of the batched small-file writer. The batch layout is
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
`;var wn=pn(import.meta.url),kn=`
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
`,lr=16,ur=16,bn=1,En=2,ht=2147483647;function $e(e,t){if(!Number.isSafeInteger(e)||e<0||e>ht-(t-1))throw Error("write batch too large");return e+t-1&~(t-1)}function fr(e){return Number.isInteger(e)&&e>=0&&e<=4294967295}function hr(){if(process.platform!=="linux"||process.arch!=="x64"||typeof Bun>"u")return;let e;try{let{cc:t}=wn("bun:ffi");e=fn(dr(gn(),"fast-cache-"));let r=dr(e,"write.c");return mn(r,ft,{flag:"wx"}),t({source:r,symbols:{writeBatch:{args:["ptr","i32"],returns:"i32"}}})}catch{return}finally{if(e)hn(e,{recursive:!0,force:!0})}}function mr(e,t){let r=pr(t),n=Buffer.from(r),i=new DataView(r),s;try{s=e.symbols.writeBatch(n,r.byteLength)}catch{s=void 0}return{buffer:n,dataOffset:i.getUint32(4,!0),results:new Int32Array(r,i.getUint32(8,!0),t.length),status:s}}function pr(e){let t=e.length,r=0,n=0,i=0;for(let h of e){if(h.path.includes("\x00"))throw Error("write path contains NUL");if(!Number.isSafeInteger(h.size)||h.size<0||h.size>ht)throw Error("invalid write job size");if(!Number.isInteger(h.mode)||h.mode<0||h.mode>65535)throw Error("invalid write job mode");let p=0;for(let y of h.chunks)if(p+=y.length,!Number.isSafeInteger(p)||p>h.size)throw Error("write job chunk size mismatch");if(p!==h.size)throw Error("write job chunk size mismatch");if(r+=Buffer.byteLength(h.path)+1,n+=h.size,n>ht)throw Error("write batch too large");if(!fr(h.mtime))i++}let s=lr+t*ur,a=$e(s+r,8),o=$e(a+n,4),c=$e(o+t*4,8),f=new ArrayBuffer($e(c+i*8,8)),d=new DataView(f),u=new Uint8Array(f),v=Buffer.from(f);d.setUint32(0,t,!0),d.setUint32(4,a,!0),d.setUint32(8,o,!0);let l=s,E=a,w=c;for(let h=0;h<t;h++){let p=e[h],y=lr+h*ur,C=Buffer.byteLength(p.path),R=fr(p.mtime);if(v.write(p.path,l,C,"utf8"),u[l+C]=0,d.setUint32(y,l,!0),d.setUint32(y+4,p.size,!0),d.setUint16(y+8,p.mode,!0),R)d.setUint16(y+10,p.size>0?bn:0,!0),d.setUint32(y+12,p.mtime,!0);else d.setUint16(y+10,En,!0),d.setUint32(y+12,w,!0),d.setFloat64(w,p.mtime,!0),w+=8;l+=C+1;for(let q of p.chunks)u.set(q,E),E+=q.length;p.chunks.length=0}return f}var vn=1048576,Sn=67108864,_n=256;class mt{workers=[];queue=[];batchSize;maxPending;maxPendingBytes;capacityWaiters=[];pending=0;pendingBytes=0;closed=!1;diag;constructor(e,t={}){let r=t.wide===!0,n=Math.max(1,e);if(this.diag=process.env.FAST_CACHE_WRITE_DIAG==="1"?{workers:n,batchSize:0,enqueuedJobs:0,queueDepthMax:0,pendingMax:0,capacityWaits:0,capacityWaitMs:0,dispatchBatches:0,workerBatchCount:0,workerBatchMs:0,workerBatchMaxMs:0,workerFiles:0,workerJsFiles:0,workerNativeFiles:0,workerOverwrites:0,workerUnlinks:0,workerChmods:0,workerFutimens:0,workerCreateMs:0,workerWriteMs:0,workerMetaMs:0,workerCloseMs:0,postMessageMs:0,closeWaitMs:0}:void 0,this.batchSize=Math.max(1,t.batchSize??(r?_n:process.platform==="linux"?64:32)),this.maxPending=Math.max(1,t.maxPending??(r?1024:256)),this.maxPendingBytes=r?Sn:Number.POSITIVE_INFINITY,this.diag)this.diag.batchSize=this.batchSize;for(let i=0;i<n;i++)try{let s=process.env.FAST_CACHE_NATIVE_WRITE,a=new yn(kn,{eval:!0,workerData:typeof Bun>"u"?void 0:process.platform==="linux"&&process.arch==="x64"?s==="0"?void 0:ft:process.platform==="darwin"&&s==="1"?cr:void 0}),o={worker:a,busy:!1,dead:!1,jobs:[]};a.on("message",(f)=>{if(this.diag){if(o.dispatchStartedAt!==void 0){let v=performance.now()-o.dispatchStartedAt;this.diag.workerBatchCount++,this.diag.workerBatchMs+=v,this.diag.workerBatchMaxMs=Math.max(this.diag.workerBatchMaxMs,v),o.dispatchStartedAt=void 0}let u=f.__diag;if(u)this.diag.workerFiles+=u.files??0,this.diag.workerJsFiles+=u.jsFiles??0,this.diag.workerNativeFiles+=u.nativeFiles??0,this.diag.workerOverwrites+=u.overwrites??0,this.diag.workerUnlinks+=u.unlinks??0,this.diag.workerChmods+=u.chmods??0,this.diag.workerFutimens+=u.futimens??0,this.diag.workerCreateMs+=u.createMs??0,this.diag.workerWriteMs+=u.writeMs??0,this.diag.workerMetaMs+=u.metaMs??0,this.diag.workerCloseMs+=u.closeMs??0}let d=o.jobs;o.jobs=[],o.busy=!1;for(let u=0;u<d.length;u++){let v=f[u];d[u].onDone(v===void 0?void 0:Error(v)),this.pending--,this.pendingBytes-=d[u].job.size}this.wakeCapacity(),this.dispatch()});let c=(f)=>{o.dead=!0;for(let d of o.jobs)d.onDone(f),this.pending--,this.pendingBytes-=d.job.size;if(o.jobs=[],o.busy=!1,!this.available)this.failQueued(f);this.wakeCapacity(),this.dispatch()};a.on("error",c),a.on("exit",()=>c(Error("write worker exited"))),this.workers.push(o)}catch{break}}get available(){return!this.closed&&this.workers.some((e)=>!e.dead)}enqueue(e,t){if(!this.available){t(Error("write pool unavailable"));return}if(!this.hasCapacity(e.size))return this.waitForCapacity(e,t);if(this.pending++,this.pendingBytes+=e.size,this.queue.push({job:e,onDone:t}),this.diag)this.diag.enqueuedJobs++,this.diag.queueDepthMax=Math.max(this.diag.queueDepthMax,this.queue.length),this.diag.pendingMax=Math.max(this.diag.pendingMax,this.pending);this.dispatch()}hasCapacity(e){if(this.pending>=this.maxPending)return!1;return this.pending===0||this.pendingBytes+e<=this.maxPendingBytes}async waitForCapacity(e,t){while(this.available&&!this.hasCapacity(e.size))if(this.diag){let r=performance.now();this.diag.capacityWaits++,await new Promise((n)=>this.capacityWaiters.push({size:e.size,resolve:n})),this.diag.capacityWaitMs+=performance.now()-r}else await new Promise((r)=>this.capacityWaiters.push({size:e.size,resolve:r}));return this.enqueue(e,t)}wakeCapacity(){while(this.capacityWaiters.length>0&&this.hasCapacity(this.capacityWaiters[0].size))this.capacityWaiters.shift().resolve()}dispatch(){if(this.closed)return;for(let e of this.workers){if(e.busy||e.dead)continue;if(this.queue.length===0)return;let t=Math.min(this.batchSize,this.queue.length),r=0;for(let i=0;i<t;i++){let s=this.queue[i].job.size;if(i&&r+s>vn){t=i;break}r+=s}if(process.platform==="linux"&&t<this.queue.length){let i=this.queue[t].job.path,s=i.slice(0,i.lastIndexOf("/")+1),a=t;while(a>t/2&&this.queue[a-1].job.path.startsWith(s))a--;if(a>t/2)t=a}let n=this.queue.splice(0,t);if(e.busy=!0,e.jobs=n,this.diag)this.diag.dispatchBatches++,e.dispatchStartedAt=performance.now();try{let i=pr(n.map((s)=>s.job));if(this.diag){let s=performance.now();e.worker.postMessage(i,[i]),this.diag.postMessageMs+=performance.now()-s}else e.worker.postMessage(i,[i])}catch(i){if(this.diag)e.dispatchStartedAt=void 0;e.busy=!1,e.jobs=[];for(let s of n)s.onDone(i),this.pending--,this.pendingBytes-=s.job.size;this.wakeCapacity()}}}failQueued(e){for(let t of this.queue.splice(0))t.onDone(e),this.pending--,this.pendingBytes-=t.job.size}async close(){let e=this.diag?performance.now():0;if(this.closed=!0,this.failQueued(Error("write pool closed")),this.wakeCapacity(),await Promise.allSettled(this.workers.map((t)=>t.worker.terminate())),this.diag)this.diag.closeWaitMs=performance.now()-e;this.workers.length=0}}var wt=new Map,Er=!1;function kt(e){if(!Er)Er=!0,process.on("exit",()=>{for(let[n,i]of wt)process.stderr.write(`leaked FileHandle fd=${n}
${i}
`)});let t=e.fd;wt.set(t,Error(`opened fd ${t}`).stack??"");let r=e.close.bind(e);return e.close=async()=>(wt.delete(t),r()),e}var Dn=16777216,Ve=Promise.resolve(),vr=64,In=128,Sr=4e4,Un=1048576,Ye=4194304,Wn=4194304,zn=/(?:^|\/)\.{1,2}(?:\/|$)|^\/|\/\/|\/$|\0/,bt=Z.O_NOFOLLOW??0,Hn=8,$n="/usr/bin/chattr";function Kn(e,t){if(process.platform!=="linux")return{status:null,error:Error("chattr is only available on Linux")};let r=Cn(e,t,{stdio:"ignore",windowsHide:!0});return{status:r.status,error:r.error}}function me(){return process.platform==="win32"}function Vn(e){let t=e.replace(/\//g,"\\");if(/^(\\\\[?.]\\)/.test(t)||t.includes("\\\\.\\"))return"Unsafe Windows device path";let r=t.split("\\");for(let n=0;n<r.length;n++){let i=r[n];if(!i||i==="."||i==="..")continue;if(i.endsWith(".")||i.endsWith(" "))return"Unsafe Windows path component";let s=n===0&&/^[a-zA-Z]:$/.test(i);if(!s&&i.includes(":"))return"Unsafe Windows path component";if(s)continue;let a=i.split(".")[0].toLowerCase();if(/^(con|prn|aux|nul|com[1-9]|lpt[1-9])$/.test(a))return"Reserved Windows device name"}return}function Yn(e){let t=k.resolve(e);if(me())t=t.toLowerCase();return t}function U(e,t){let r=e,n=t;if(me())r=r.toLowerCase(),n=n.toLowerCase();if(r===n)return!0;let i=n.endsWith(k.sep)?n:`${n}${k.sep}`;return r.startsWith(i)}class Et{destination;allowedRoots;concurrency;maxBuffered;umask;signal;onEntry;onWarning;deferDirectoryMetadata;blockedSymlinks;fastTar;onDeferredHardlink;state="header";remainder=Buffer.alloc(0);parsedBytes=0;currentFile;remainingData=0;remainingPadding=0;fileWritten=0;meta;pendingPax;globalPax=new Map;pendingLongName;pendingLongLink;activeFiles=0;pendingFiles=0;completedFiles=0;gcEvery=Math.max(0,parseInt(process.env.FAST_CACHE_GC_EVERY??"10000",10));bufferedBytes=0;slotWaiters=[];bufferWaiters=[];drainWaiters=[];firstError;dirSafe=new Set;lastDir="";lastDirSync="";dirPromises=new Map;symlinkParents=new Set;canonicalRootsPromise;canonicalRootsSyncCache;syncLimit;writeWorkers;writeWorkersAuto;wide=!1;archiveBytes;smallFiles=0;writePool;pendingHardlinks=[];pendingHardlinkTargets=new Map;hardlinkConcurrency;hardlinkSourceMs=0;hardlinkSafetyMs=0;hardlinkTargetPrepMs=0;hardlinkLinkMs=0;finishWriterWaitMs=0;finishHardlinkMs=0;finishDirMetaMs=0;openHandles=0;dirMeta=new Map;inlineJobs=[];inlineNative;inlineNativeChecked=!1;inlineFiles=0;inlineBytes=0;inlineHostCache;noatimeRoots;noatimeSpawn;onDirectoryCreated;noatimeCalls=0;noatimeWarned=!1;onFirstFileStart;onFirstFileOpen;firstFileStarted=!1;firstFileOpened=!1;stats={entries:0,files:0,directories:0,symlinks:0,hardlinks:0,skipped:0,fileBytes:0,maxBufferedBytes:0,maxActiveFiles:0,inlineNativeFiles:0,noatimeRoots:0};constructor(e){this.destination=k.resolve(e.destination);let t=[this.destination,...e.allowedRoots??[]].map(Yn);this.allowedRoots=[...new Set(t)],this.concurrency=Math.max(1,e.concurrency??64),this.maxBuffered=Math.max(1048576,e.maxBufferedBytes??134217728),this.umask=e.umask??process.umask(),this.signal=e.signal,this.onEntry=e.onEntry,this.onWarning=e.onWarning,this.deferDirectoryMetadata=e.deferDirectoryMetadata===!0,this.blockedSymlinks=(e.blockedSymlinks??[]).map((c)=>k.isAbsolute(c)?k.normalize(c):k.resolve(this.destination,c)),this.fastTar=e.fastTar===!0,this.onDeferredHardlink=e.onDeferredHardlink;let r=parseInt(process.env.FAST_CACHE_HARDLINK_CONCURRENCY??"",10);this.hardlinkConcurrency=Number.isFinite(r)&&r>0?Math.min(64,Math.floor(r)):Math.min(32,this.concurrency);let n=e.noatimeRoots;this.noatimeRoots=n&&n.length>0?new Set(n.map((c)=>k.resolve(c))):void 0,this.noatimeSpawn=e.noatimeSpawn??Kn,this.onDirectoryCreated=e.onDirectoryCreated,this.onFirstFileStart=e.onFirstFileStart,this.onFirstFileOpen=e.onFirstFileOpen;let i=process.platform==="win32"?4:process.platform==="darwin"?4:process.platform==="linux"?2:0,s=process.env.FAST_CACHE_WRITE_WORKERS;this.writeWorkersAuto=s===void 0||s==="auto";let a=Math.max(0,parseInt(s&&s!=="auto"?s:String(i),10));this.writeWorkers=a;let o=process.env.FAST_CACHE_SYNC_EXTRACT_LIMIT;this.syncLimit=o!==void 0?Math.max(0,parseInt(o,10)):a>0?262144:0}checkAllowedResolved(e,t){if(e.includes("\x00"))throw new g(`Tar entry contains a NUL byte: ${JSON.stringify(t)}`);if(me()){if(/^[a-zA-Z]:/.test(t)||t.startsWith("//")||t.startsWith("\\\\")){if(!this.allowedRoots.some((r)=>U(e,r)))throw new g(`Tar entry escapes allowed roots: ${t}`)}}if(!this.allowedRoots.some((r)=>U(e,r)))throw new g(`Tar entry escapes allowed roots: ${t}`)}resolveEntryTarget(e){if(!e)throw new g("Tar entry has an empty name");if(me()){let r=Vn(e);if(r)throw new g(`${r}: ${e}`)}let t;if(k.sep==="/"&&this.destination!=="/"&&!zn.test(e))t=`${this.destination}/${e}`;else{let r=me()?e.replace(/\//g,"\\"):e;t=k.isAbsolute(r)?k.normalize(r):k.resolve(this.destination,r),this.checkAllowedResolved(t,e)}for(let r of this.blockedSymlinks)if(t!==r&&U(t,r))throw new g(`Tar entry is below an archive symlink: ${e}`);return t}isBoundaryOrAncestor(e){if(U(this.destination,e))return!0;for(let t of this.allowedRoots)if(U(t,e))return!0;return!1}get openFileHandles(){return this.openHandles}setFastTar(e){this.fastTar=e,this.refreshWide()}setArchiveBytes(e){this.archiveBytes=e,this.refreshWide()}adaptiveLargeFramed(){return this.writeWorkersAuto&&this.fastTar&&this.archiveBytes!==void 0&&this.archiveBytes>=Wn&&process.platform==="linux"&&process.arch==="x64"&&typeof Bun<"u"&&Bn()>=4}refreshWide(){this.wide=this.adaptiveLargeFramed()}workerCount(){if(!this.adaptiveLargeFramed())return this.writeWorkers;return Math.max(this.writeWorkers,4)}canonicalRoots(){return this.canonicalRootsPromise??=(async()=>{let e=[];for(let t of this.allowedRoots)try{e.push(await yt(t))}catch{e.push(t)}return e})(),this.canonicalRootsPromise}canonicalRootsSync(){if(!this.canonicalRootsSyncCache){let e=[];for(let t of this.allowedRoots)try{e.push(kr(t))}catch{e.push(t)}this.canonicalRootsSyncCache=e}return this.canonicalRootsSyncCache}ensureParentSync(e){if(!this.wide||k.sep!=="/"){this.ensureDirSync(k.dirname(e));return}let t=e.lastIndexOf("/");if(t<=0){this.ensureDirSync(k.dirname(e));return}let r=e.slice(0,t);if(this.hasSymlinkAncestor(r))throw new g(`Refusing to write through archive-created symlink: ${r}`);if(r===this.lastDirSync)return;if(this.dirSafe.has(r)){this.lastDirSync=r;return}this.ensureDirSync(r)}hasSymlinkAncestor(e){if(this.symlinkParents.size===0)return!1;let t=this.symlinkKey(e);for(;;){if(this.symlinkParents.has(t))return!0;let r=k.dirname(t);if(r===t)return!1;t=r}}symlinkKey(e){return me()?e.toLowerCase():e}invalidateDirectoryState(e){let t=k.resolve(e),r=(n)=>{let i=k.resolve(n);return i===t||U(i,t)};for(let n of[...this.dirSafe])if(r(n))this.dirSafe.delete(n);if(this.lastDirSync&&r(this.lastDirSync))this.lastDirSync="";if(this.lastDir&&r(this.lastDir))this.lastDir="";for(let n of[...this.dirPromises.keys()])if(r(n))this.dirPromises.delete(n);for(let n of[...this.dirMeta.keys()])if(r(n))this.dirMeta.delete(n)}async drainPendingFiles(){this.flushInline();while(this.pendingFiles>0)await new Promise((e)=>this.drainWaiters.push(e))}maybeApplyNoatime(e){if(!this.noatimeRoots?.has(e))return;if(this.noatimeCalls>=Hn)return;this.noatimeCalls++;let t;try{t=this.noatimeSpawn($n,["+A",e])}catch(r){t={status:null,error:r}}if(t.error||t.status!==0){if(!this.noatimeWarned){this.noatimeWarned=!0;let r=t.error?.message??`chattr exited with ${t.status}`;this.onWarning?.(`Could not set no-atime on ${e}: ${r}`)}return}this.stats.noatimeRoots++}notifyDirectoryCreated(e){if(!this.onDirectoryCreated)return;try{this.onDirectoryCreated(e)}catch{}}ensureDirSync(e){if(e===this.lastDirSync&&!this.hasSymlinkAncestor(k.resolve(e)))return;let t=k.resolve(e);if(t===k.parse(t).root){this.dirSafe.add(t),this.lastDirSync=e;return}if(this.hasSymlinkAncestor(t))throw new g(`Refusing to write through archive-created symlink: ${t}`);if(this.dirSafe.has(t)){this.lastDirSync=e;return}let r=k.dirname(t);if(r!==t)this.ensureDirSync(r);try{xn(t),this.dirSafe.add(t),this.lastDirSync=e,this.maybeApplyNoatime(t),this.notifyDirectoryCreated(t);return}catch(i){if(i.code!=="EEXIST")throw i}let n=pt(t);if(n.isSymbolicLink()){if(!this.isBoundaryOrAncestor(t)){let i=kr(t);if(!this.canonicalRootsSync().some((s)=>U(i,s)))throw new g(`Directory symlink points outside allowed roots: ${t}`)}}else if(!n.isDirectory())throw new g(`Expected a directory at ${t}`);this.dirSafe.add(t),this.lastDirSync=e}async ensureDir(e){if(e===this.lastDir&&!this.hasSymlinkAncestor(k.resolve(e)))return;let t=k.resolve(e);if(t===k.parse(t).root){this.dirSafe.add(t),this.lastDir=e;return}if(this.hasSymlinkAncestor(t))throw new g(`Refusing to write through archive-created symlink: ${t}`);if(this.dirSafe.has(t)){this.lastDir=e;return}let r=this.dirPromises.get(t);if(r)return r;let n=k.dirname(t),i=(async()=>{if(n!==t)await this.ensureDir(n);try{await Rn(t),this.dirSafe.add(t),this.lastDir=e,this.maybeApplyNoatime(t),this.notifyDirectoryCreated(t);return}catch(a){if(a.code!=="EEXIST")throw a}let s=await he(t);if(s.isSymbolicLink()){if(!this.isBoundaryOrAncestor(t)){let a=await yt(t);if(!(await this.canonicalRoots()).some((c)=>U(a,c)))throw new g(`Directory symlink points outside allowed roots: ${t}`)}}else if(!s.isDirectory())throw new g(`Expected a directory at ${t}`);this.dirSafe.add(t),this.lastDir=e})();this.dirPromises.set(t,i);try{await i}finally{this.dirPromises.delete(t)}}async acquireSlot(){while(this.activeFiles>=this.concurrency)await new Promise((e)=>this.slotWaiters.push(e));if(this.activeFiles++,this.activeFiles>this.stats.maxActiveFiles)this.stats.maxActiveFiles=this.activeFiles}releaseSlot(){this.activeFiles--,this.slotWaiters.shift()?.()}async throttle(){while(this.bufferedBytes>this.maxBuffered)await new Promise((e)=>this.bufferWaiters.push(e))}notifyWrite(e){if(this.bufferedBytes-=e,this.bufferedBytes>this.stats.maxBufferedBytes)this.stats.maxBufferedBytes=this.bufferedBytes;if(this.bufferedBytes<=this.maxBuffered){let t=this.bufferWaiters.splice(0);for(let r of t)r()}}fail(e){if(!this.firstError)this.firstError=e}pendingFileDone(){if(this.pendingFiles--,this.completedFiles++,this.gcEvery>0&&this.completedFiles%this.gcEvery===0&&typeof globalThis.Bun?.gc==="function")globalThis.Bun.gc(!0);if(this.pendingFiles===0){let e=this.drainWaiters.splice(0);for(let t of e)t()}}startFile(e,t){if(this.supersedePendingHardlinks(t),!this.firstFileStarted)this.firstFileStarted=!0,this.onFirstFileStart?.();let r=(e.mode||420)&~this.umask,n={target:t,mode:r,mtime:e.mtime,size:e.size,chunks:[],buffered:0,written:0,needsChmod:!1,done:!1,sync:!1,ready:Ve,flushing:Ve};this.currentFile=n,this.fileWritten=0,this.remainingData=e.size,this.remainingPadding=(S-e.size%S)%S,this.pendingFiles++;let i=this.syncLimit>0&&e.size<=this.syncLimit;if(n.sync=i,i)return;let s=(async()=>{await this.ensureDir(k.dirname(t)),await this.acquireSlot();let a=Z.O_WRONLY|Z.O_CREAT|Z.O_EXCL|bt;try{try{if(n.handle=kt(await gt(t,a,r)),this.openHandles++,!this.firstFileOpened)this.firstFileOpened=!0,this.onFirstFileOpen?.()}catch(o){let c=o.code;if(c==="EEXIST"||c==="ELOOP"){let f=await he(t).catch(()=>{return});if(f?.isDirectory()&&!f.isSymbolicLink())throw new g(`Cannot replace directory with file: ${t}`);if(f){if(await xe(t),this.invalidateDirectoryState(t),n.handle=kt(await gt(t,a,r)),this.openHandles++,!this.firstFileOpened)this.firstFileOpened=!0,this.onFirstFileOpen?.()}else if(n.handle=kt(await gt(t,a,r)),this.openHandles++,!this.firstFileOpened)this.firstFileOpened=!0,this.onFirstFileOpen?.()}else throw o}if((r&3584)!==0)n.needsChmod=!0}catch(o){throw this.fail(o),this.releaseSlot(),this.pendingFileDone(),o}})();n.ready=s,s.catch(()=>{})}async flushJob(e){if(e.chunks.length===0)return;if(await e.ready,!e.handle)throw new g(`Failed to open ${e.target}`);let t=e.chunks;e.chunks=[];let r=e.buffered;e.buffered=0;try{if(t.length===1){let n=t[0];await e.handle.write(n,0,n.byteLength,null)}else{let n=e.handle;if(typeof n.writev==="function")await n.writev(t);else for(let i of t)await e.handle.write(i,0,i.byteLength,null)}}finally{this.notifyWrite(r)}}writeData(e){let t=this.currentFile;if(!t)throw new g("Tar data appeared without a file header");if(t.sync){t.chunks.push(e),t.buffered+=e.byteLength,t.written+=e.byteLength;return}return this.writeDataAsync(t,e)}async writeDataAsync(e,t){if(e.chunks.push(t),e.buffered+=t.byteLength,e.written+=t.byteLength,this.bufferedBytes+=t.byteLength,this.bufferedBytes>this.stats.maxBufferedBytes)this.stats.maxBufferedBytes=this.bufferedBytes;if(e.buffered>=4194304)e.flushing=e.flushing.then(()=>this.flushJob(e)),await e.flushing;if(this.bufferedBytes>this.maxBuffered)await this.throttle()}endFileData(){let e=this.currentFile;if(!e)return;if(this.currentFile=void 0,e.sync){if(e.written!==e.size){this.fail(new g(`Truncated data for ${e.target}: expected ${e.size}, got ${e.written}`)),this.pendingFileDone();return}if(this.writePool?.available){e.done=!0;try{return this.ensureParentSync(e.target),this.writePool.enqueue({path:e.target,chunks:e.chunks,size:e.size,mode:e.mode,mtime:e.mtime},this.workerDone)?.catch(this.workerDone)}catch(r){this.fail(r),this.pendingFileDone()}return}try{this.finishSyncFile(e)}catch(r){this.fail(r)}finally{this.pendingFileDone()}return}let t=(async()=>{await e.ready;try{if(await e.flushing,await this.flushJob(e),e.written!==e.size)throw new g(`Truncated data for ${e.target}: expected ${e.size}, got ${e.written}`);if(e.handle){if(e.needsChmod)await e.handle.chmod(e.mode);let r=e.mtime<0?new Date(e.mtime*1e3):e.mtime;await e.handle.utimes(r,r)}}finally{if(e.handle){let r=e.handle;e.handle=void 0,await r.close().catch(()=>{return}),this.openHandles--}}})().catch((r)=>{this.fail(r)}).finally(()=>{this.releaseSlot(),this.pendingFileDone()})}workerDone=(e)=>{if(e)this.fail(e);this.pendingFileDone()};finishSyncFile(e){if(e.done)return;if(e.done=!0,e.written!==e.size)throw new g(`Truncated data for ${e.target}: expected ${e.size}, got ${e.written}`);this.ensureParentSync(e.target);let t=Z.O_WRONLY|Z.O_CREAT|Z.O_EXCL|bt,r,n=!1;try{try{r=Ke(e.target,t,e.mode)}catch(i){let s=i.code;if(s!=="EEXIST"&&s!=="ELOOP")throw i;let a=(()=>{try{return pt(e.target)}catch{return}})();if(a?.isDirectory()&&!a.isSymbolicLink())throw new g(`Cannot replace directory with file: ${e.target}`);if(a)Ln(e.target),this.invalidateDirectoryState(e.target),r=Ke(e.target,t,e.mode);else r=Ke(e.target,t,e.mode)}if(!this.firstFileOpened)this.firstFileOpened=!0,this.onFirstFileOpen?.();if((e.mode&3584)!==0)n=!0;try{if(e.chunks.length===1)br(r,e.chunks[0]);else if(e.chunks.length>1)try{Mn(r,e.chunks)}catch(s){let a=s.code;if(a!=="ENOSYS"&&a!=="EINVAL"&&a!=="ENOTSUP")throw s;for(let o of e.chunks)br(r,o)}if(n)yr(r,e.mode);let i=e.mtime<0?new Date(e.mtime*1e3):e.mtime;wr(r,i,i)}finally{gr(r)}}catch(i){throw i}}inlineHost(){if(this.inlineHostCache===void 0)this.inlineHostCache=process.platform==="linux"&&process.arch==="x64"&&typeof Bun<"u"&&/intel/i.test(Pn()[0]?.model??"");return this.inlineHostCache}inlineEligible(){if(!this.fastTar||this.inlineFiles>=Sr)return!1;let e=this.archiveBytes;if(e===void 0||e<=0||e>Un)return!1;if(!this.writeWorkersAuto||this.syncLimit<=0)return!1;return this.inlineHost()}inlineNativeReady(){if(!this.inlineNativeChecked)this.inlineNativeChecked=!0,this.inlineNative=hr();return this.inlineNative!==void 0}inlineEntry(e){return!this.onEntry&&e<=Ye&&this.inlineEligible()&&this.inlineNativeReady()}enqueueInline(e){if(this.inlineBytes>0&&this.inlineBytes+e.size>Ye)this.flushInline();if(this.inlineJobs.push(e),this.inlineBytes+=e.size,this.inlineFiles++,this.inlineBytes>=Ye||this.inlineJobs.length>=In||this.inlineFiles>=Sr)this.flushInline()}finishInlineJob(e,t){this.finishSyncFile({target:e.path,mode:e.mode,mtime:e.mtime,size:e.size,chunks:[t],buffered:t.byteLength,written:e.size,needsChmod:!1,done:!1,sync:!0,ready:Ve,flushing:Ve})}flushInline(){let e=this.inlineJobs;if(e.length===0)return;this.inlineJobs=[],this.inlineBytes=0;let t;try{t=mr(this.inlineNative,e)}catch(n){for(let i=0;i<e.length;i++)this.fail(n),this.pendingFileDone();return}if(t.status!==void 0&&t.status<0){let n=Error(`Invalid write batch layout (${t.status})`);for(let i=0;i<e.length;i++)this.fail(n),this.pendingFileDone();return}let r=t.dataOffset;for(let n=0;n<e.length;n++){let i=e[n],s=t.buffer.subarray(r,r+i.size);r+=i.size;let a=t.status===void 0?1:t.results[n];if(a===0){this.stats.inlineNativeFiles++,this.pendingFileDone();continue}if(a<0){this.fail(Error(`Cannot write ${i.path} (errno ${-a})`)),this.pendingFileDone();continue}try{this.finishInlineJob(i,s)}catch(o){this.fail(o)}this.pendingFileDone()}}async handleDirectory(e,t){if(this.supersedePendingHardlinks(t),this.syncLimit>0)this.ensureDirSync(t);else await this.ensureDir(t);if(this.stats.directories++,!this.deferDirectoryMetadata)this.dirMeta.set(t,{mode:e.mode,mtime:e.mtime})}async handleSymlink(e,t){if(this.supersedePendingHardlinks(t),await this.ensureDir(k.dirname(t)),await this.drainPendingFiles(),this.isBoundaryOrAncestor(t))throw new g(`Cannot replace a trusted path boundary with symlink: ${t}`);try{let r=await he(t);if(r.isDirectory()&&!r.isSymbolicLink())throw new g(`Cannot replace directory with symlink: ${t}`);await xe(t),this.invalidateDirectoryState(t)}catch(r){if(r.code!=="ENOENT")throw r}await Fn(e.linkname,t);try{await Nn(t,e.mtime,e.mtime)}catch(r){let n=r.code;if(n!=="ENOSYS"&&n!=="EPERM"&&n!=="ENOTSUP")throw r}this.invalidateDirectoryState(t),this.symlinkParents.add(this.symlinkKey(t)),this.stats.symlinks++}async handleHardlink(e,t){let r=this.resolveEntryTarget(e.linkname);await this.ensureDir(k.dirname(t));let n={target:t,linkTarget:r,rank:this.pendingHardlinks.length,superseded:!1};this.pendingHardlinks.push(n);let i=this.pendingHardlinkTargets.get(t);if(i)i.push(n);else this.pendingHardlinkTargets.set(t,[n]);this.stats.hardlinks++}supersedePendingHardlinks(e){let t=this.pendingHardlinkTargets.get(e);if(!t)return;for(let r of t)r.superseded=!0;this.pendingHardlinkTargets.delete(e)}async handleEntry(e){if(this.stats.entries++,this.onEntry?.(e),!this.fastTar&&e.sparse)throw new g(`Sparse tar entries are not supported: ${e.name}`);if(e.type==="pax"||e.type==="globalPax"||e.type==="longname"||e.type==="longlink")return;let t;try{t=this.resolveEntryTarget(e.name)}catch(r){throw r}switch(e.type){case"dir":await this.handleDirectory(e,t);return;case"symlink":await this.handleSymlink(e,t);return;case"hardlink":await this.handleHardlink(e,t);return;case"fifo":case"char":case"block":this.stats.skipped++,this.onWarning?.(`Skipping special file in cache archive: ${e.name}`);return;case"file":this.startFile(e,t),this.stats.files++;return}}beginMeta(e){if(e.size>Dn)throw new g(`Tar metadata entry is too large (${e.size} bytes)`);if(this.meta={entry:e,remaining:e.size,padding:(S-e.size%S)%S,chunks:[],collected:0},this.state=e.size===0?"header":"meta",e.size===0)this.applyMeta()}applyMeta(){let e=this.meta;if(!e)return;this.meta=void 0;let t=Buffer.concat(e.chunks,e.collected);switch(e.entry.type){case"globalPax":{for(let[r,n]of ut(t))this.globalPax.set(r,n);break}case"pax":{let r=new Map(this.globalPax);for(let[n,i]of ut(t))r.set(n,i);this.pendingPax=r;break}case"longname":this.pendingLongName=t.toString("utf8").replace(/\0.*$/s,"");break;case"longlink":this.pendingLongLink=t.toString("utf8").replace(/\0.*$/s,"");break}}consumeMeta(e){let t=this.meta,r=Math.min(t.remaining,e.byteLength);if(r>0)t.chunks.push(Buffer.from(e.subarray(0,r))),t.collected+=r,t.remaining-=r;if(t.remaining===0)this.applyMeta(),this.remainingPadding=(S-t.collected%S)%S,this.state=this.remainingPadding>0?"padding":"header"}beginEntryFromHeader(e,t){let n=ar(e,this.parsedBytes-S,!this.fastTar).entry;if(this.fastTar){if(n.type==="globalPax"||n.type==="longname"||n.type==="longlink")throw new g(`Fast archive contains unsupported metadata entry: ${n.type}`)}if(n.type==="pax"||n.type==="globalPax"||n.type==="longname"||n.type==="longlink"){this.beginMeta(n);return}if(this.pendingLongName!==void 0)n.name=this.pendingLongName;if(this.pendingLongLink!==void 0)n.linkname=this.pendingLongLink;if(this.pendingPax)n=or(n,this.pendingPax);if(this.pendingLongName=void 0,this.pendingLongLink=void 0,this.pendingPax=void 0,!this.fastTar&&n.type==="file"&&n.sparse)throw new g(`Sparse tar entries are not supported: ${n.name}`);if(this.remainingData=n.size,this.fileWritten=0,this.remainingPadding=(S-n.size%S)%S,n.type==="file"){this.startFile(n,this.resolveEntryTarget(n.name));let i=t-n.size-this.remainingPadding;if(!this.inlineEntry(n.size)&&!this.writePool&&this.writeWorkers>0&&this.currentFile?.sync&&(this.fastTar||++this.smallFiles>vr||i>vr*1024))this.writePool=new mt(this.workerCount(),this.wide?{wide:!0}:void 0);if(this.stats.entries++,this.onEntry?.(n),this.stats.files++,this.state=n.size>0?"data":"padding",n.size===0)return this.endFileData()}else return this.state="padding",this.handleEntry(n)}async write(e){if(this.firstError)throw this.firstError;if(this.state==="done")return;this.signal?.throwIfAborted();try{let t=Buffer.isBuffer(e)?e:Buffer.from(e.buffer,e.byteOffset,e.byteLength),r=0;if(this.remainder.length>0){let n=S-this.remainder.length;if(t.length<n){this.remainder=Buffer.concat([this.remainder,t]);return}let i=Buffer.concat([this.remainder,t.subarray(0,n)]);if(this.remainder=Buffer.alloc(0),r=n,this.parsedBytes+=S,lt(i)){this.state="done";return}if(this.inlineJobs.length>0)this.flushInline();let s=this.beginEntryFromHeader(i,t.length-r);if(s)await s}while(r<t.length){if(this.firstError)throw this.firstError;switch(this.state){case"header":{if(t.length-r<S){this.remainder=Buffer.from(t.subarray(r)),r=t.length;break}let i=!this.onEntry&&this.inlineEligible()&&this.inlineNativeReady();if(this.fastTar&&!this.onEntry&&!this.pendingPax&&(i||this.writePool?.available)&&t[r+156]===48&&!t[r+345]){let o=I(t,r+124,12),c=r+S+Math.ceil(o/S)*S,f=i&&o<=Ye;if(o>=0&&o<=this.syncLimit&&c<=t.length&&(f||this.writePool?.available)){let d=t.indexOf(0,r),u=t.toString("utf8",r,d<0?r+100:Math.min(r+100,d)),v=this.resolveEntryTarget(u);this.ensureParentSync(v);let l=I(t,r+100,8)&4095||420,E=I(t,r+136,12),w=t.subarray(r+S,r+S+o);if(this.stats.entries++,this.stats.files++,this.stats.fileBytes+=o,this.parsedBytes+=S,this.pendingFiles++,r=c,f){this.enqueueInline({path:v,chunks:[w],size:o,mode:l&~this.umask,mtime:E});break}let h=this.writePool.enqueue({path:v,chunks:[w],size:o,mode:l&~this.umask,mtime:E},this.workerDone);if(h)await h.catch(this.workerDone);break}}let s=t.subarray(r,r+S);if(r+=S,this.parsedBytes+=S,lt(s)){this.state="done";break}if(this.inlineJobs.length>0)this.flushInline();let a=this.beginEntryFromHeader(s,t.length-r);if(a)await a;break}case"meta":{let n=this.meta.remaining;this.consumeMeta(t.subarray(r));let i=n-(this.meta?.remaining??0);if(r+=i,i===0&&this.state==="meta")r=t.length;break}case"data":{let n=t.length-r,i=Math.min(n,this.remainingData);if(i>0){if(this.currentFile){let s=this.writeData(t.subarray(r,r+i));if(s)await s;this.stats.fileBytes+=i}this.remainingData-=i,this.fileWritten+=i,r+=i}if(this.bufferedBytes>this.maxBuffered)await this.throttle();if(this.remainingData===0){if(this.state=this.remainingPadding>0?"padding":"header",this.state==="header"){let s=this.endFileData();if(s)await s}}break}case"padding":{let n=Math.min(t.length-r,this.remainingPadding);if(r+=n,this.remainingPadding-=n,this.remainingPadding===0){if(this.state="header",this.currentFile){let i=this.endFileData();if(i)await i}}break}case"done":r=t.length;break}}if(this.remainder.length>0);}catch(t){throw await this.closeCurrentAndWait().catch(()=>{return}),t}}async closeCurrentAndWait(){if(this.flushInline(),this.currentFile)await this.endFileData();while(this.pendingFiles>0)await new Promise((e)=>this.drainWaiters.push(e));await this.writePool?.close()}async finish(){let e=this.remainder.length>0&&this.state!=="done",t=this.state==="data"&&this.remainingData>0,r=this.state==="padding"&&this.remainingPadding>0,n=this.state==="meta"&&this.meta&&this.meta.remaining>0;if(e||t||r||n){if(await this.closeCurrentAndWait(),e)throw new g(`Truncated tar header (${this.remainder.length} trailing bytes)`);if(t)throw new g(`Truncated tar data (${this.remainingData} bytes missing)`);if(r)throw new g(`Truncated tar padding (${this.remainingPadding} bytes missing)`);throw new g(`Truncated tar metadata (${this.meta?.remaining??0} bytes missing)`)}let i=performance.now();await this.closeCurrentAndWait(),this.finishWriterWaitMs=performance.now()-i;let s=performance.now();await this.resolveHardlinks(),this.finishHardlinkMs=performance.now()-s;let a=performance.now();if(this.applyDirectoryMetadata(),this.finishDirMetaMs=performance.now()-a,Y())m("finishWriterWaitMs",this.finishWriterWaitMs),m("finishHardlinkMs",this.finishHardlinkMs),m("finishDirMetaMs",this.finishDirMetaMs),m("hardlinkSourceMs",this.hardlinkSourceMs),m("hardlinkSafetyMs",this.hardlinkSafetyMs),m("hardlinkTargetPrepMs",this.hardlinkTargetPrepMs),m("hardlinkLinkMs",this.hardlinkLinkMs),m("hardlinkCount",this.pendingHardlinks.length),m("hardlinkConcurrency",this.hardlinkConcurrency);if(this.firstError)throw this.firstError;return this.stats}async checkHardlinkSource(e){let t=performance.now();for(let a of[...this.blockedSymlinks,...this.symlinkParents])if(U(e,a))throw new g(`Hardlink target is below an archive symlink: ${e}`);let r;try{r=await yt(e)}catch(a){if(a.code==="ENOENT")return this.hardlinkSafetyMs+=performance.now()-t,{status:"missing"};throw a}if(!(await this.canonicalRoots()).some((a)=>U(r,a)))throw new g(`Hardlink target escapes allowed roots: ${e}`);this.hardlinkSafetyMs+=performance.now()-t;let i=performance.now(),s;try{s=await he(e,{bigint:!0})}catch(a){if(a.code==="ENOENT")return this.hardlinkSourceMs+=performance.now()-i,{status:"missing"};throw a}if(s.isSymbolicLink()||!s.isFile())throw new g(`Hardlink source is not a regular file: ${e}`);return this.hardlinkSourceMs+=performance.now()-i,{status:"ok",dev:s.dev,ino:s.ino,size:s.size}}hardlinkPathsConflict(e,t){return e===t||U(e,t)||U(t,e)}hardlinksConflict(e,t){return this.hardlinkPathsConflict(e.target,t.target)||this.hardlinkPathsConflict(e.target,t.linkTarget)||this.hardlinkPathsConflict(t.target,e.linkTarget)}async resolveOneHardlink(e,t){try{let r=t.get(e.target);if(r!==void 0&&r>e.rank)return{status:"superseded"};let n=await this.checkHardlinkSource(e.linkTarget);if(n.status==="missing")return{status:"missing"};let i=performance.now();await this.ensureDir(k.dirname(e.target));try{let o=await he(e.target);if(o.isDirectory()&&!o.isSymbolicLink())throw new g(`Cannot replace directory with hardlink: ${e.target}`);await xe(e.target),this.invalidateDirectoryState(e.target)}catch(o){if(o.code!=="ENOENT")throw o}this.hardlinkTargetPrepMs+=performance.now()-i;let s=performance.now();await On(e.linkTarget,e.target);let a;try{a=await he(e.target,{bigint:!0})}catch(o){throw await xe(e.target).catch(()=>{return}),o}if(a.isSymbolicLink()||!a.isFile()||a.dev!==n.dev||a.ino!==n.ino)throw await xe(e.target).catch(()=>{return}),new g(`Hardlink source changed while linking: ${e.linkTarget}`);return this.hardlinkLinkMs+=performance.now()-s,t.set(e.target,e.rank),{status:"linked"}}catch(r){if(r.code==="ENOENT")return{status:"missing"};return{status:"error",error:r}}}async resolveHardlinks(){let e=new Map,t=this.pendingHardlinks.filter((n)=>!n.superseded),r=!0;while(t.length>0&&r){r=!1;let n=Array(t.length),i=[],s=0,a=-1,o,c=(d,u)=>{let v={index:d,item:u,promise:Promise.resolve()};v.promise=this.resolveOneHardlink(u,e).then((l)=>{if(n[d]=l,l.status==="error"){if(a<0||d<a)a=d,o=l.error}let E=i.indexOf(v);if(E>=0)i.splice(E,1)}),i.push(v)};try{while(s<t.length||i.length>0){while(s<t.length&&i.length<this.hardlinkConcurrency&&a<0){let d=t[s];if(i.some((u)=>this.hardlinksConflict(u.item,d)))break;c(s,d),s++}if(i.length===0)break;await Promise.race(i.map((d)=>d.promise))}}finally{if(i.length>0)await Promise.all(i.map((d)=>d.promise))}if(o)throw o;let f=[];for(let d=0;d<t.length;d++){let u=n[d];if(!u||u.status==="missing")f.push(t[d]);else if(u.status==="linked")r=!0}t=f}if(t.length>0){if(this.onDeferredHardlink){for(let n of t)this.onDeferredHardlink(n.target,n.linkTarget);return}throw new g(`Unresolved hardlink targets: ${t.map((n)=>n.target).join(", ")}`)}}applyDirectoryMetadata(){let e=[...this.dirMeta].sort((t,r)=>r[0].length-t[0].length);for(let[t,r]of e)try{let n=(r.mode||493)&~this.umask,i=new Date(r.mtime*1e3),s=pt(t);if(s.isSymbolicLink())continue;if(k.sep!=="/"||!s.isDirectory()){if(k.sep!=="/"){An(t,n),Tn(t,i,i);continue}throw new g(`Expected a directory at ${t}`)}let a=Ke(t,Z.O_RDONLY|(Z.O_DIRECTORY??0)|bt);try{yr(a,n),wr(a,i,i)}finally{gr(a)}}catch(n){if(n.code!=="ENOENT")throw n}}}import*as vt from"node:os";import*as A from"node:path";var Gn=/[*?[]/;function Ge(){let e=process.env.GITHUB_WORKSPACE;return e?A.resolve(e):process.cwd()}function qn(e){if(e==="~")return vt.homedir();if(e.startsWith("~/")||e.startsWith("~\\"))return A.join(vt.homedir(),e.slice(2));return e}function Jn(e){let t=e.trim();if(!t)return t;t=qn(t);let r=t.split(/[\\/]+/);for(let n=0;n<r.length;n++){if(r[n]==="..")throw new G(`Invalid pattern '${e}'. Relative pathing '.' and '..' is not allowed.`);if(r[n]==="."&&n!==0)throw new G(`Invalid pattern '${e}'. Relative pathing '.' and '..' is not allowed.`)}return t}function jn(e){let t=e.trim(),r=!1;while(t.startsWith("!"))r=!r,t=t.slice(1).trim();return{negate:r,value:t}}function Xn(e,t){return A.isAbsolute(e)?A.normalize(e):A.resolve(t,e)}function Zn(e){return Gn.test(e)}function Qn(e,t){let r=Xn(Jn(e),t),n=A.parse(r),s=r.slice(n.root.length).split(A.sep).filter(Boolean),a=[];for(let o of s){if(Zn(o))break;a.push(o)}return a.length>0?A.join(n.root,...a):n.root}function St(e,t=Ge()){let r=new Set([A.resolve(t)]);for(let n of e){let{negate:i,value:s}=jn(n);if(i||!s||s.startsWith("#"))continue;try{r.add(A.resolve(Qn(s,t)))}catch{}}return[...r]}import{closeSync as Qs,constants as _r,createReadStream as ea,openSync as ta,readFileSync as ra}from"node:fs";var na=process.platform==="darwin"?{2:"ENOENT",12:"ENOMEM",13:"EACCES",20:"ENOTDIR",22:"EINVAL",24:"EMFILE",55:"ENOBUFS",62:"ELOOP",63:"ENAMETOOLONG"}:{2:"ENOENT",12:"ENOMEM",13:"EACCES",20:"ENOTDIR",22:"EINVAL",24:"EMFILE",36:"ENAMETOOLONG",40:"ELOOP",105:"ENOBUFS"};var ei=_r.O_RDONLY|(_r.O_NOFOLLOW??0);import{createRequire as ti}from"node:module";var la=ti(import.meta.url);var At=new Uint8Array([81,42,77,24,0,0,0,0]);function je(e){return e.byteLength>=4&&e[0]===80&&e[1]===42&&e[2]===77&&e[3]===24}function xr(e){return je(e)||e.byteLength>=4&&e[0]===81&&e[1]===42&&e[2]===77&&e[3]===24}class Lr{buffer=Buffer.alloc(0);iterator;constructor(e,t){this.iterator=async function*(){if(e.byteLength>0)yield e;yield*t}()[Symbol.asyncIterator]()}async read(e){while(this.buffer.byteLength<e){let r=await this.iterator.next();if(r.done)throw Error(`Framed archive ended ${e-this.buffer.byteLength} bytes early`);this.buffer=Buffer.concat([this.buffer,Buffer.from(r.value)])}let t=this.buffer.subarray(0,e);return this.buffer=this.buffer.subarray(e),t}async*take(e){let t=e;while(t>0){if(this.buffer.byteLength===0){let n=await this.iterator.next();if(n.done)throw Error(`Framed archive ended ${t} bytes early`);this.buffer=Buffer.from(n.value)}let r=Math.min(t,this.buffer.byteLength);yield this.buffer.subarray(0,r),this.buffer=this.buffer.subarray(r),t-=r}}async drain(){this.buffer=Buffer.alloc(0);while(!(await this.iterator.next()).done);}}async function li(e){let t=await e.read(8),r=t.readUInt32LE(0);if(r<407710288||r>407710303)throw Error(`Expected a skippable frame, got magic 0x${r.toString(16)}`);let n=t.readUInt32LE(4);if(n>16777216)throw Error(`Framed archive metadata is too large: ${n} bytes`);let i=await e.read(n);return JSON.parse(i.toString("utf8"))}async function ui(e,t){let r=ze("zstd");if(!r)throw Error("Frame is not zstd compressed");let n=(async()=>{for await(let i of r)z("decompressed",i.byteLength),await t.write(i)})();n.catch((i)=>r.destroy(i));try{for await(let i of e)if(!r.write(i))await Ce(r);r.end(),await n}catch(i){throw r.destroy(i),await n.catch(()=>{return}),i}}async function Tr(e,t,r){let n=new Lr(e,t);while(!0){let i=await li(n);if(i.t==="f"){if(typeof i.n!=="number"||i.n<0)throw Error("Framed archive has an invalid frame length");await ui(n.take(i.n),r);continue}if(i.t==="FCA")continue;await n.drain();return}}import{createHash as fi}from"node:crypto";import{accessSync as hi,constants as mi,statSync as pi}from"node:fs";import*as Mr from"node:path";function gi(e){let t=globalThis.Bun?.CryptoHasher;if(t)try{return new t("sha256").update(e).digest("hex")}catch{}return fi("sha256").update(e).digest("hex")}function Xe(e,t,r=!1,n=process.platform){let i=e.slice();if(t)i.push(t);if(n==="win32"&&!r)i.push("windows-only");return i.push(er),gi(i.join("|"))}function yi(e){let t=process.env.PATH??"",r=process.platform==="win32"?";":":",n=process.platform==="win32"?(process.env.PATHEXT??".EXE;.CMD;.BAT;.COM").split(";"):[""];for(let i of t.split(r)){if(!i)continue;for(let s of n){let a=Mr.join(i,`${e}${s}`);try{if(!pi(a).isFile())continue;if(process.platform!=="win32")hi(a,mi.X_OK);return a}catch{}}}return}function xt(){let e=(process.env.FAST_CACHE_COMPRESSION??"").trim().toLowerCase();if(e==="gzip")return"gzip";if(e==="zstd"||e==="zstd-without-long")return"zstd-without-long";let t=globalThis.Bun?.which;if(typeof t==="function")try{if(t("zstd"))return"zstd-without-long";return"gzip"}catch{}return yi("zstd")?"zstd-without-long":"gzip"}function Or(e){return new Promise((t)=>setTimeout(t,e))}function Lt(e){return e===429||e===502||e===503||e===504||e>=500}var Ze={requests:0,retries:0,status429:0,status503:0};function wi(e,t){if(Ze.requests++,e===429)Ze.status429++;if(e===503)Ze.status503++;if(t)Ze.retries++}function Nr(e,t){return`${e.endsWith("/")?e:`${e}/`}${t}`}async function Qe(e,t,r={}){let n=r.attempts??rr,i=r.delayMs??nr,s;for(let a=1;a<=n;a++){let o=new Headers(t.headers);if(o.set("User-Agent",_e),r.token)o.set("Authorization",`Bearer ${r.token}`);for(let[c,f]of Object.entries(r.headers??{}))o.set(c,f);try{let c=await fetch(e,{...t,headers:o,signal:r.signal});wi(c.status,!c.ok&&a<n&&Lt(c.status));let f=await c.text(),d;try{d=f?JSON.parse(f):{}}catch{d={}}if(c.ok)return{status:c.status,headers:c.headers,body:d,text:f};let u=d.message??d.msg??f??`Cache service responded with ${c.status}`;if(a<n&&Lt(c.status)){L(`HTTP ${c.status} from ${e}; retrying in ${i} ms`),await Or(i),s=new N(u,c.status);continue}throw new N(u,c.status)}catch(c){if(c instanceof N&&!Lt(c.statusCode??0))throw c;if(s=c,a<n){L(`Request to ${e} failed: ${c.message}; retrying`),await Or(i);continue}throw c}}throw s instanceof Error?s:Error(String(s))}function ki(e,t,r,n){return{async*[Symbol.asyncIterator](){let i=!1;try{while(!0){let s,a=new Promise((f,d)=>{s=setTimeout(()=>{r.abort(),d(Error(`Download made no progress for ${t} ms`))},t)}),o;try{o=await Promise.race([e.next(),a])}finally{if(s)clearTimeout(s)}if(o.done){i=!0;return}let c=o.value instanceof Uint8Array?o.value:new Uint8Array(o.value);if(c.byteLength===0)continue;n(c),yield c}}finally{if(!i){r.abort();try{await e.return?.()}catch{}}}}}}async function Le(e,t,r,n={}){let i=t.headers.get("content-length"),s=i?parseInt(i,10):void 0,a=t.body;if(!a)throw new N("Download response has no body",t.status);let o=a[Symbol.asyncIterator](),c=n.idleTimeoutMs??3e4,f=n.onChunk??(()=>{return}),d=0,u=new Uint8Array(0);while(u.byteLength<4){let l,E=new Promise((p,y)=>{l=setTimeout(()=>{r.abort(),y(Error(`Download made no progress for ${c} ms`))},c)}),w;try{w=await Promise.race([o.next(),E])}finally{if(l)clearTimeout(l)}if(w.done)break;let h=w.value instanceof Uint8Array?w.value:new Uint8Array(w.value);if(h.byteLength===0)continue;d+=h.byteLength,f(h),u=u.byteLength?Buffer.concat([u,h]):h}let v=ki(o,c,r,(l)=>{d+=l.byteLength,f(l)});if(u.byteLength>0)H("downloadFirstChunk");return{status:t.status,contentLength:s,first:u,rest:v,bytesRead:()=>d,url:e}}async function et(e,t={}){let r=new AbortController,n=()=>r.abort();t.signal?.addEventListener("abort",n,{once:!0});let i=new Headers(t.headers);i.set("User-Agent",_e);let s;H("downloadRequestStart");try{s=await fetch(e,{method:"GET",headers:i,redirect:"follow",signal:r.signal})}catch(a){throw t.signal?.removeEventListener("abort",n),a}if(H("downloadResponseHeaders"),!s.ok){let a=await s.text().catch(()=>"");throw t.signal?.removeEventListener("abort",n),new N(a||`Download failed with ${s.status}`,s.status)}return Le(e,s,r,{idleTimeoutMs:t.idleTimeoutMs,onChunk:(a)=>z("download",a.byteLength)})}function bi(e){let t=Ie();if(!t)throw Error("Cache Service Url not found, unable to restore cache.");return Nr(t,`_apis/artifactcache/${e}`)}var Ei="application/json;api-version=6.0-preview.1",Br={version:"v1",async getCacheEntry(e,t,r,n,i){let s=[e,...t],a=Xe(r,n,i),o=`cache?keys=${encodeURIComponent(s.join(","))}&version=${a}`,c=await Qe(bi(o),{method:"GET"},{token:Se(),headers:{Accept:Ei},attempts:2});if(c.status===204)return null;let f=c.body.archiveLocation;if(!f){let d=`Cache service responded with ${c.status}`;if(c.status===403&&c.text.includes("cache read denied:"))throw new N(c.text,c.status);throw Error(d)}return Fe(f),{cacheKey:c.body.cacheKey??"",archiveLocation:f,version:a}}};function Si(e){let t=Ie();if(!t)throw Error("Cache Service Url not found, unable to restore cache.");return new URL(`/twirp/${tr}/${e}`,t).href}async function _i(e,t){return(await Qe(Si(e),{method:"POST",headers:{"Content-Type":"application/json",Accept:"application/json"},body:JSON.stringify(t)},{token:Se(),attempts:5,delayMs:3e3})).body}var Pr={version:"v2",async getCacheEntry(e,t,r,n,i){let s=Xe(r,n,i),a={key:e,version:s};if(t.length>0)a.restore_keys=t;let o;try{o=await _i("GetCacheEntryDownloadURL",a)}catch(c){if(c instanceof N&&c.statusCode===403&&c.message.includes("cache read denied:"))throw c;throw c}if(!o.ok)return L(`Cache not found for version ${s} of keys: ${[e,...t].join(", ")}`),null;if(!o.signed_download_url)throw Error("Cache not found.");return Fe(o.signed_download_url),{cacheKey:o.matched_key||e,archiveLocation:o.signed_download_url,version:s}}};var Te=1048576,Ci=256*Te,Ur=32;function Dr(e){let t=e?/^bytes\s+(\d+)-(\d+)\/(\d+)$/.exec(e.trim()):null;if(!t)throw Error("Range response has a missing or malformed Content-Range header");let r=Number(t[1]),n=Number(t[2]),i=Number(t[3]);if(!Number.isSafeInteger(r)||!Number.isSafeInteger(n)||!Number.isSafeInteger(i))throw Error("Range response has a non-numeric Content-Range header");if(n<r||i<=n)throw Error(`Range response has an invalid Content-Range ${r}-${n}/${i}`);return{start:r,end:n,total:i}}function Ai(e,t,r,n){if(n>50)return Math.min(t,e+1);if(r>100&&r>n*2)return Math.max(2,e-1);return e}function xi(e){let t=Number(process.env.FAST_CACHE_RANGE_BLOCK_BYTES);if(Number.isInteger(t)&&t>=65536&&t<=128*Te)return t;return e>=8?8*Te:4*Te}function Li(e){if(e===void 0)return 1;let t=Number(e);return Number.isInteger(t)&&t>=1&&t<=Ur?t:1}function Wr(e=process.env,t=process.platform){let r=e.FAST_CACHE_DOWNLOAD_CONCURRENCY;if(r!==void 0)return Li(r);if(Ue(e,t))return 16;if(jt(e,t))return 8;if(Xt(e,t))return 8;return 1}function zr(e){try{let t=new URL(e);return t.protocol==="https:"&&t.hostname.endsWith(".blob.core.windows.net")}catch{return!1}}function Ir(e,t,r,n,i,s){let a={Range:`bytes=${t}-${r}`,"Accept-Encoding":"identity","User-Agent":_e};if(n)a["If-Match"]=n;let o=setTimeout(()=>i.abort(),s);return fetch(e,{method:"GET",headers:a,redirect:"follow",signal:i.signal}).finally(()=>clearTimeout(o))}async function Hr(e,t={}){let r=t.idleTimeoutMs??3e4,n=Math.min(Ur,Math.max(1,Math.floor(t.concurrency??1))),i=Math.max(1,Math.floor(t.blockBytes??xi(n))),s=(()=>{let b=Number(process.env.FAST_CACHE_RANGE_WINDOW_BYTES);if(Number.isInteger(b)&&b>=i&&b<=1024*Te)return b;return Math.min(Ci,Math.max(i,n*i))})(),a=new AbortController,o=()=>a.abort();t.signal?.throwIfAborted(),t.signal?.addEventListener("abort",o,{once:!0});let c=0,f=(b)=>{c+=b.byteLength,z("download",b.byteLength)},d=async()=>(t.signal?.removeEventListener("abort",o),a.abort(),et(e,{idleTimeoutMs:r,signal:t.signal})),u=Y(),v=performance.now(),l=u?[]:null,E=(b,_)=>{if(!l)return;l[b]={index:b,..._}},w=()=>Math.round((performance.now()-v)*10)/10;H("downloadRequestStart");let h=await Ir(e,0,i-1,void 0,a,r);if(H("downloadResponseHeaders"),l)E(0,{bytes:0,startMs:0,headersMs:w(),firstChunkMs:null,bodyDoneMs:null,yieldMs:null,consumerWaitMs:null});if(h.status===200)return Le(e,h,a,{idleTimeoutMs:r,onChunk:f});if(h.status!==206)return d();let p;try{p=Dr(h.headers.get("content-range"))}catch(b){throw a.abort(),t.signal?.removeEventListener("abort",o),b}let y=p.total,C=Math.min(i,y)-1;if(p.start!==0||p.end!==C)throw a.abort(),t.signal?.removeEventListener("abort",o),Error(`Range response ${p.start}-${p.end} does not match 0-${C}/${y}`);let R=h.headers.get("content-length");if(R!==null&&Number(R)!==p.end-p.start+1)throw a.abort(),t.signal?.removeEventListener("abort",o),Error("Range response Content-Length does not match Content-Range");let q=h.headers.get("etag");if(!q||q.startsWith("W/"))return d();let Q=Math.ceil(y/i),K=C+1,pe=(()=>{let b=y-K;if(b<=0||Q>=n)return i;let _=Math.ceil(b/n),M=65536;return Math.max(M,Math.min(i,Math.ceil(_/M)*M))})(),J=K>=y?0:Math.ceil((y-K)/pe),ee=Math.max(1,Math.min(n,J||1,Math.floor(s/pe)||1)),V=new Map,Me=1,W,de=!1,ge=(b)=>{if(W!==void 0||de)return;let _=b===1?K:K+(b-1)*pe,M=Math.min(_+pe,y)-1,x=M-_+1;if(l)E(b,{bytes:x,startMs:w(),headersMs:null,bodyDoneMs:null,yieldMs:null,consumerWaitMs:null,consumerWaitStartMs:null});let j=(async()=>{let O=await Ir(e,_,M,q,a,r);if(l&&l[b])l[b].headersMs=w();if(O.status===412)throw Error("ETag changed while downloading; range request rejected");if(O.status===200)throw Error("Server ignored the Range header on a subsequent request");if(O.status!==206)throw new N(`Range request failed with ${O.status}`,O.status);let te=Dr(O.headers.get("content-range"));if(te.start!==_||te.end!==M)throw Error(`Range response ${te.start}-${te.end} does not match requested ${_}-${M}`);if(te.total!==y)throw Error(`Range response total ${te.total} does not match ${y}`);if(O.headers.get("etag")!==q)throw Error("ETag changed while downloading");let Ne=O.headers.get("content-length");if(Ne!==null&&Number(Ne)!==x)throw Error("Range response Content-Length does not match Content-Range");let nt=await Le(e,O,a,{idleTimeoutMs:r}),Bt=new Uint8Array(x),ye=0,Pt=(we)=>{if(ye+we.byteLength>x)throw Error(`Range ${b} exceeded the expected ${x} bytes`);Bt.set(we,ye),ye+=we.byteLength};if(nt.first.byteLength>0)Pt(nt.first);for await(let we of nt.rest)Pt(we);if(ye!==x)throw Error(`Range ${b} ended after ${ye} of ${x} bytes`);if(b===J)H("downloadNetworkLastByte");if(l&&l[b])l[b].bodyDoneMs=w();return Bt})();j.catch((O)=>{if(W===void 0)W=O;a.abort()}),V.set(b,j)},F=(b)=>{while(W===void 0&&!de&&Me<=J&&V.size<b)ge(Me++)},T;try{if(T=await Le(e,h,a,{idleTimeoutMs:r,onChunk:f}),l&&l[0])l[0].firstChunkMs=w()}catch(b){throw a.abort(),t.signal?.removeEventListener("abort",o),W??b}let Oe=p.end-p.start+1;if(l&&l[0])l[0].bytes=Oe;if(T.first.byteLength>Oe)throw a.abort(),t.signal?.removeEventListener("abort",o),Error(`Initial range exceeded the expected ${Oe} bytes`);let Qr=process.env.FAST_CACHE_ADAPTIVE_DOWNLOAD!=="0",le=ee;F(le-1);let en=async function*(b,_,M){let x=0;for await(let j of b){if(x+=j.byteLength,x>_)throw Error(`${M} exceeded the expected ${_} bytes`);yield j}if(x!==_)throw Error(`${M} ended after ${x} of ${_} bytes`)},tn={[Symbol.asyncIterator](){return async function*(){try{try{if(yield*en(T.rest,Oe-T.first.byteLength,"Initial range"),l&&l[0])l[0].bodyDoneMs=w(),l[0].yieldMs=w(),l[0].consumerWaitMs=0}catch(_){throw W??_}F(le);let b=performance.now();for(let _=1;_<=J;_++){let M=V.get(_);if(!M)throw W??Error("Range request was not started");let x=performance.now();if(l&&l[_])l[_].consumerWaitStartMs=w();let j;try{j=await M}catch(Ne){throw W??Ne}let O=performance.now()-x;if(l&&l[_])l[_].consumerWaitMs=Math.round(O*10)/10,l[_].yieldMs=w();let te=x-b;if(Qr)le=Ai(le,ee,te,O);V.delete(_),F(le),f(j),b=performance.now(),yield j}}finally{if(m("downloadWindowFinal",le),l)m("downloadRangeEvents",l),m("downloadRangeCount",l.length);if(de=!0,t.signal?.removeEventListener("abort",o),V.size)a.abort(),await Promise.allSettled(V.values()),V.clear()}}()}};return{status:206,contentLength:y,first:T.first,rest:tn,bytesRead:()=>c,url:e,concurrency:ee}}import{spawn as Mi}from"node:child_process";import{lstatSync as Oi,statSync as Ni}from"node:fs";import*as tt from"node:path";var $r=`#!/usr/bin/env python3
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
`;var Ri=8,Fi=4096,Bi=117440512,Pi=750,Di={PATH:"/usr/sbin:/usr/bin:/sbin:/bin",LC_ALL:"C"},Ii=(e,t,r)=>Mi(e,t,r);function Ui(e){let t=e.trim();if(!/^\d+$/.test(t))return 0;let r=Number(t);return Number.isSafeInteger(r)&&r<=Bi?r:0}function Kr(e,t={}){let r=t.env??process.env;if(r.FAST_CACHE_INODE_PREFETCH!=="1"||r.GITHUB_ACTIONS!=="true"||r.RUNNER_ENVIRONMENT!=="github-hosted"||(t.platform??process.platform)!=="linux"||(t.arch??process.arch)!=="x64"||!(t.bun??typeof Bun<"u"))return;let n=new Set;for(let y of e){if(n.size>=Ri)break;n.add(tt.resolve(y))}if(n.size===0)return;let i,s,a,o,c,f="",d=0,u=!1,v=!1,l=t.rootDev,E=(y,C=!1)=>{if(v)return;if(v=!0,c!==void 0)clearTimeout(c);if(C){try{i?.kill("SIGTERM")}catch{}try{i?.unref?.()}catch{}i?.stdin?.destroy(),i?.stdout?.destroy()}a?.(y)},w=()=>{if(i)return;let y;try{y=(t.spawn??Ii)("/usr/bin/sudo",["-n","--","/usr/bin/python3","-I","-S","-c",$r],{cwd:"/",env:Di,shell:!1,stdio:["pipe","pipe","ignore"]})}catch{v=!0,s=Promise.resolve(0);return}i=y,s=new Promise((C)=>{a=C}),y.on("error",()=>E(0)),y.on("close",(C)=>E(C===0?Ui(f):0)),y.stdin?.on("error",()=>E(0,!0)),y.stdin?.on("drain",()=>{u=!1}),y.stdout?.on("error",()=>E(0,!0)),y.stdout?.on("data",(C)=>{if(f.length<32)f+=String(C)})};return{created:(y)=>{if(o||v||u||d>=Fi)return;let C=y;if(!n.has(C)&&!n.has(tt.dirname(C)))return;let R;try{R=Oi(C),l??=Ni("/").dev}catch{return}if(R.isSymbolicLink()||!R.isDirectory())return;if(R.dev!==l||!Number.isSafeInteger(R.ino)||R.ino<=0)return;if(w(),!i?.stdin)return;try{u=!i.stdin.write(`${R.ino}
`),d++}catch{E(0,!0)}},stop:()=>{if(o)return o;if(!i||!s)return o=Promise.resolve(0);try{i.stdin?.end()}catch{E(0,!0)}if(!v)c=setTimeout(()=>E(0,!0),t.timeoutMs??Pi);return o=s}}}function Mt(e){e.release?.()}function Wi(e){if(!e||e.length===0)throw new G("Path Validation Error: At least one directory or file path is required")}function zi(e){if(e.length>512)throw new G(`Key Validation Error: ${e} cannot be larger than 512 characters.`);if(!/^[^,]*$/.test(e))throw new G(`Key Validation Error: ${e} cannot contain commas.`)}function Yr(e,t){let r=rt.resolve(t),n=e.filter((i)=>!/[*?[]/.test(i));return St(n,r).filter((i)=>i!==r&&i!==rt.parse(i).root)}function Hi(e,t,r=process.env,n=process.platform){if(n!=="linux")return[];let i=r.FAST_CACHE_NOATIME;if(!(i==="1"||i===void 0&&Ue(r,n)))return[];return Yr(e,t)}var $i=16777216,Ki=67108864,Vi=100;function Yi(e){return e.bun&&e.platform==="linux"&&e.arch==="x64"&&e.concurrency===8&&e.contentLength!==void 0&&e.contentLength>=$i&&e.contentLength<=Ki&&e.format==="zstd"&&e.framed&&e.connectMs<=Vi}function Gi(e,t){let r={connectStart:t,waitMs:0,lastByteAt:performance.now()};return{rest:{[Symbol.asyncIterator](){let i=e[Symbol.asyncIterator]();return{async next(){let s=performance.now();try{let a=await i.next();if(a.done)r.eofAt=performance.now(),P("downloadEof");else r.lastByteAt=performance.now();return a}finally{r.waitMs+=performance.now()-s}},async return(s){if(i.return)return i.return(s);return{value:void 0,done:!0}},async throw(s){if(i.throw)return i.throw(s);throw s}}}},timing:r}}function qi(e){let t=At.byteLength,r=e.contentLength===void 0?void 0:e.contentLength-t;if(e.first.byteLength>=t)return{...e,first:e.first.subarray(t),contentLength:r};let n=t-e.first.byteLength,i={[Symbol.asyncIterator](){return async function*(){for await(let s of e.rest){if(n>0){if(s.byteLength<=n){n-=s.byteLength,Mt(s);continue}let a=s.release,o=s.subarray(n);if(a)o.release=a;n=0,yield o;continue}yield s}}()}};return{...e,first:new Uint8Array(0),rest:i,contentLength:r}}function Vr(e){if(m("bodyWaitMs",e.waitMs),e.lastByteAt!==void 0)m("bodyLastMs",e.lastByteAt-e.connectStart);if(e.eofAt!==void 0)m("finishAfterBodyMs",performance.now()-e.eofAt)}async function Ji(e,t){let r=performance.now(),n=0,i=e.first.byteLength;if(e.first.byteLength>0){let o=performance.now();await t.write(e.first),n+=performance.now()-o,Mt(e.first)}for await(let o of e.rest){i+=o.byteLength;let c=performance.now();await t.write(o),n+=performance.now()-c,Mt(o)}if(e.contentLength!==void 0&&i!==e.contentLength)throw Error(`Incomplete download. Expected ${e.contentLength} bytes, got ${i}`);let a=performance.now()-r;return z("decompressed",i),{downloadMs:a,extractMs:n}}async function ji(e,t,r,n,i=!1){let s=ze(t,i);if(!s)return{...await Ji(e,r),decompressMs:0};let a=performance.now(),o=0,c=0,f=0,d=e.first.byteLength,u=(async()=>{for await(let l of s){f+=l.byteLength,z("decompressed",l.byteLength);let E=performance.now();await r.write(l),c+=performance.now()-E}})();u.catch((l)=>s.destroy(l));try{let l=e.first;if(l.byteLength>0){let E=performance.now(),w=l.release;if(!(w?s.write(l,w):s.write(l)))await Ce(s);o+=performance.now()-E}for await(let E of e.rest){n?.throwIfAborted(),d+=E.byteLength;let w=performance.now(),h=E.release;if(!(h?s.write(E,h):s.write(E)))await Ce(s);o+=performance.now()-w}if(s.end(),await u,e.contentLength!==void 0&&d!==e.contentLength)throw Error(`Incomplete download. Expected ${e.contentLength} bytes, got ${d}`)}catch(l){throw s.destroy(l),await u.catch(()=>{return}),l}let v=performance.now()-a;return m("decompressedBytes",f),{downloadMs:v,extractMs:c,decompressMs:o}}function Tt(e){let t=e;if(t.name==="HttpError"&&typeof t.statusCode==="number"&&t.statusCode>=500)Be(`Failed to restore: ${t.message}`);else ie(`Failed to restore: ${t.message??String(e)}`)}async function Gr(e,t,r=[],n={},i=!1){P("restoreCacheStart"),Wi(e);let s=We();if(!Qt(s)){B(`Cache restore skipped: the effective cache-mode '${s}' does not permit reads.`),L(`Skipped restore for paths [${e.join(", ")}] with primary key '${t}'.`);return}let a=[t,...r];if(a.length>10)throw new G("Key Validation Error: Keys are limited to a maximum of 10.");for(let p of a)zi(p);let o=ve();L(`Cache service version: ${o}`);let c=xt(),f=o==="v2"?Pr:Br,d;P("lookupStart"),oe("restore.lookup");try{d=await f.getCacheEntry(t,r,e,c,i)}catch(p){let y=p.message??"";if(y.includes(ir)){Tt(new ct(y));return}Tt(p);return}finally{ce("restore.lookup"),P("lookupEnd")}if(!d){L(`Cache not found for version of keys: ${a.join(", ")}`);return}try{m("downloadHost",new URL(d.archiveLocation).hostname)}catch{}if(o==="v2")if(d.cacheKey!==t)B(`Cache hit for restore-key: ${d.cacheKey}`);else B(`Cache hit for: ${d.cacheKey}`);if(n.lookupOnly)return B("Lookup only - skipping download"),d.cacheKey;let u=Ge(),v=St(e,u),l=Hi(e,u),E,w=new Et({destination:u,allowedRoots:v,noatimeRoots:l,onDirectoryCreated:(p)=>E?.created(p),onFirstFileStart:()=>H("firstFileStart"),onFirstFileOpen:()=>H("firstFileOpen"),concurrency:parseInt(process.env.FAST_CACHE_EXTRACT_CONCURRENCY??"64",10),maxBufferedBytes:parseInt(process.env.FAST_CACHE_MAX_BUFFERED_BYTES??String(134217728),10),onWarning:(p)=>L(p)}),h;try{let p=performance.now();P("connectStart"),oe("restore.connect");let y=parseInt(process.env.FAST_CACHE_SOCKET_TIMEOUT_MS??"30000",10),C=Wr();h=C>1&&zr(d.archiveLocation)?await Hr(d.archiveLocation,{concurrency:C,idleTimeoutMs:y}):await et(d.archiveLocation,{idleTimeoutMs:y}),ce("restore.connect"),P("connectEnd");let q=performance.now()-p;m("downloadMode",h.concurrency!==void 0?"ranges":"single"),m("downloadConcurrency",h.concurrency??1);let Q=Y()?Gi(h.rest,p):void 0,K=Q?{...h,rest:Q.rest}:h;if(m("downloadBytes",h.contentLength??0),h.contentLength!==void 0)B(`Cache Size: ~${Math.round(h.contentLength/1048576)} MB (${h.contentLength} B)`);if(h.first.byteLength===0)throw Error("Downloaded cache archive is empty");if(process.env.FAST_CACHE_INODE_PREFETCH==="1")E=Kr(Yr(e,u));let J=sr(h.first),ee=je(h.first),V=xr(h.first),Me=V&&!ee?qi(K):K;if(V&&process.env.FAST_CACHE_FAST_TAR!=="0")w.setFastTar(!0);w.setArchiveBytes(h.contentLength);let W=ee&&typeof Bun>"u",de=!W&&Yi({bun:typeof Bun<"u",platform:process.platform,arch:process.arch,concurrency:h.concurrency,contentLength:h.contentLength,format:J,framed:ee,connectMs:q});if(m("pipelinedZstd",de),W){P("extractStart"),oe("restore.extract"),await Tr(K.first,K.rest,w);let T=await w.finish();if(Q)Vr(Q.timing);return ce("restore.extract",{meta:{format:J,framed:!0}}),m("entries",T.entries),m("files",T.files),m("directories",T.directories),m("symlinks",T.symlinks),m("hardlinks",T.hardlinks),m("peakExtractBuffer",T.maxBufferedBytes),m("inlineNativeFiles",T.inlineNativeFiles),m("noatimeRoots",T.noatimeRoots),B("Cache restored successfully"),d.cacheKey}P("extractStart"),oe("restore.extract");let ge=await ji(Me,J,w,void 0,de),F=await w.finish();if(Q)Vr(Q.timing);if(ce("restore.extract",{meta:{format:J,downloadMs:ge.downloadMs,decompressMs:ge.decompressMs,extractorMs:ge.extractMs}}),m("entries",F.entries),m("files",F.files),m("directories",F.directories),m("symlinks",F.symlinks),m("hardlinks",F.hardlinks),m("peakExtractBuffer",F.maxBufferedBytes),ee)m("inlineNativeFiles",F.inlineNativeFiles);if(m("noatimeRoots",F.noatimeRoots),m("openFileHandles",w.openFileHandles),w.openFileHandles>0)ie(`${w.openFileHandles} file handle(s) were left open`);return B("Cache restored successfully"),d.cacheKey}catch(p){await w.finish().catch(()=>{return}),Tt(p);return}finally{if(E){let p=await E.stop().catch(()=>0);if(m("inodePrefetchBytes",p),!p)L("No inode table prefetch advice was issued")}}}import{closeSync as nc,constants as Xi,lstatSync as ic,openSync as sc,readdirSync as ac,readSync as oc}from"node:fs";var cc=Xi.O_NOFOLLOW??0;var Zi="path",Qi="key",es="restore-keys";var ts="enableCrossOsArchive",rs="fail-on-cache-miss",ns="lookup-only",qr="cache-hit",is="cache-primary-key",ss="cache-matched-key",jr="CACHE_KEY",Xr="CACHE_RESULT",as="GITHUB_REF";class Nt{saveState(e,t){Ht(e,t)}getState(e){return $t(e)}}class Rt{saveState(e,t){if(e===jr)be(is,t);else if(e===Xr&&t)be(ss,t)}getState(){return""}}function Jr(e,t){let r=[];for(let n of Re(e,t).split(`
`)){let i=n.startsWith("!")?"!"+n.slice(1).trim():n.trim();if(i)r.push(i)}return r}function Ot(e){return Re(e).toLowerCase()==="true"}function os(e,t){return t.localeCompare(e,void 0,{sensitivity:"accent"})===0}function cs(){if(process.env[as])return!0;return ie("Caching requires a branch or tag ref."),!1}async function Zr(e,t=!1,r={}){try{return await ds(e,r)}catch(n){if(Vt(n instanceof Error?n:String(n)),t)process.exit(1)}}async function ds(e,t){let r=t.isCacheFeatureAvailable??Zt,n=t.restoreCache??Gr;if(!await r()){ie("Cache service is not available. Skipping restore."),be(qr,"false");return}if(!cs())return;let i=Re(Qi,{required:!0});e.saveState(jr,i);let s=Jr(Zi,{required:!0}),a=Jr(es),o=Ot(ns),c=Ot(rs),f=Ot(ts);if(!o)t.mountTmpdskfs?.(s);let d=await n(s,i,a,{lookupOnly:o},f);if(!d){if(c)throw Error(`No cache entry was found for key: ${i}`);else B(`Cache not found for key: ${i}`);return}e.saveState(Xr,d);let u=os(i,d);return be(qr,u?"true":"false"),B(u?`Cache hit for: ${d}`:`Cache hit for restore-key: ${d}`),d}var ls=performance.now(),us=process.env.FAST_CACHE_STARTUP_TRACE==="1",Ft=(e)=>{if(us)process.stderr.write(`[startup] cli ${e} t=${process.uptime().toFixed(3)}s
`)};Ft("entry");async function fs(){let e=process.argv[2]??process.env.FAST_CACHE_MODE??"restore";if(e!=="restore"&&e!=="restore-only")throw Error(`Unknown cache action mode: ${e}`);Ft("before runMain"),qt();for(let[r,n]of Object.entries(Dt(ls,performance.now())))m(r,n);let t=0;try{await Zr(e==="restore-only"?new Rt:new Nt,!1)}finally{P("actionWorkDone"),Jt(),t=Yt()?1:0}Ft("after runMain"),process.exit(t)}fs().catch((e)=>{console.error(e),process.exit(1)});
