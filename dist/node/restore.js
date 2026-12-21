var Ze=globalThis.fetch;if(process.platform!=="win32"&&process.env.FAST_CACHE_PRECONNECT!=="0"&&Ze&&typeof Ze.preconnect==="function")for(let e of["ACTIONS_RESULTS_URL","ACTIONS_CACHE_URL"]){let t=process.env[e];if(!t)continue;try{let r=Ze.preconnect(t);if(r&&typeof r.catch==="function")r.catch(()=>{return})}catch{}}import{appendFileSync as Rt}from"node:fs";import{randomUUID as Vr}from"node:crypto";var Nt=!1;function qr(e){return`INPUT_${e.replace(/ /g,"_").toUpperCase()}`}function ce(e){return e.replace(/%/g,"%25").replace(/\r/g,"%0D").replace(/\n/g,"%0A")}function Ot(e){return ce(e).replace(/:/g,"%3A").replace(/,/g,"%2C")}function Pt(e,t,r){if(!e)return!1;if(r.includes(`
`)||r.includes("\r")){let n=`ghadelimiter_${Vr()}`;Rt(e,`${t}<<${n}
${r}
${n}
`,"utf8")}else Rt(e,`${t}=${r}
`,"utf8");return!0}function xe(e,t){let r=process.env[qr(e)]??"";if(t?.trimWhitespace!==!1)r=r.trim();if(t?.required&&!r)throw Error(`Input required and not supplied: ${e}`);return r}function me(e,t){if(!Pt(process.env.GITHUB_OUTPUT,e,t))process.stdout.write(`::set-output name=${Ot(e)}::${ce(t)}
`)}function Ft(e,t){if(!Pt(process.env.GITHUB_STATE,e,t))process.stdout.write(`::save-state name=${Ot(e)}::${ce(t)}
`)}function Bt(e){return process.env[`STATE_${e}`]??""}function Ae(e){if(e)process.stdout.write(`::add-mask::${ce(e)}
`)}function It(){return process.env.RUNNER_DEBUG==="1"}function I(e){process.stdout.write(`${e}
`)}function R(e){if(It())process.stdout.write(`${e}
`)}function te(e){process.stdout.write(`::warning::${ce(e)}
`)}function Le(e){process.stdout.write(`::error::${ce(e)}
`)}function Dt(e){Nt=!0,Le(e instanceof Error?e.message:e)}function Ut(){return Nt}import{appendFileSync as Jr}from"node:fs";var ie=!!process.env.FAST_CACHE_METRICS_FILE||process.env.FAST_CACHE_METRICS==="1"||process.env.RUNNER_DEBUG==="1",Qe=[],ne={},Me={},Te=new Map,zt=performance.now(),Wt=process.cpuUsage(),re=Re(),pe;function Re(){try{return process.memoryUsage.rss()}catch{return 0}}function se(){return ie}function Ht(){if(!ie)return;zt=performance.now(),Wt=process.cpuUsage(),re=Re(),Te.clear(),Qe.length=0;for(let e of Object.keys(ne))delete ne[e];pe??=setInterval(()=>{let e=Re();if(e>re)re=e},50),pe.unref?.()}function Z(e){if(!ie)return;Te.set(e,performance.now())}function Q(e,t){if(!ie)return;let r=Te.get(e);if(r===void 0)return;Te.delete(e);let n=performance.now();if(Qe.push({name:e,startMs:r,endMs:n,bytes:t?.bytes,meta:t?.meta}),t?.bytes!==void 0)ne[e]=(ne[e]??0)+t.bytes;if(t?.meta)Object.assign(Me,t.meta)}function D(e,t){if(ie)ne[e]=(ne[e]??0)+t}function f(e,t){if(ie)Me[e]=t}function $t(){if(!ie)return;let e=Re();if(e>re)re=e;let t=process.cpuUsage(Wt),r=performance.now()-zt;try{let a=process.memoryUsage();Me.memoryEnd={heapUsed:a.heapUsed,heapTotal:a.heapTotal,external:a.external,arrayBuffers:a.arrayBuffers,rss:a.rss}}catch{}let n={};for(let a of Qe){let o=(a.endMs??performance.now())-a.startMs;n[a.name]=(n[a.name]??0)+o}let i={wallMs:r,cpuUserMs:t.user/1e3,cpuSystemMs:t.system/1e3,peakRssBytes:re,spans:n,bytes:{...ne},meta:{...Me}};if(pe)clearInterval(pe),pe=void 0;let s=process.env.FAST_CACHE_METRICS_FILE;if(s)Jr(s,`${JSON.stringify(i)}
`,"utf8");R(`[metrics] wall=${r.toFixed(1)}ms cpu=${(i.cpuUserMs+i.cpuSystemMs).toFixed(1)}ms rss=${Math.round(re/1048576)}MiB`);for(let[a,o]of Object.entries(n).sort((c,l)=>l[1]-c[1]))R(`[metrics] ${a}=${o.toFixed(1)}ms`);return i}function jr(){let e=process.env.GITHUB_SERVER_URL;if(!e)return!1;let t=new URL(e).hostname.toLowerCase();return t!=="github.com"&&![".ghe.com",".localhost"].some((r)=>t.endsWith(r))}function ge(){if(jr())return"v1";return process.env.ACTIONS_CACHE_SERVICE_V2?"v2":"v1"}function Ne(){if(ge()==="v2")return process.env.ACTIONS_RESULTS_URL||"";return process.env.ACTIONS_CACHE_URL||process.env.ACTIONS_RESULTS_URL||""}function Oe(e=process.env,t=process.platform){return t==="linux"&&e.GITHUB_ACTIONS==="true"&&e.RUNNER_ENVIRONMENT==="github-hosted"}function Gt(e=process.env,t=process.platform){return t==="darwin"&&e.GITHUB_ACTIONS==="true"&&e.RUNNER_ENVIRONMENT==="github-hosted"}function Kt(e=process.env,t=process.platform){return t==="win32"&&e.GITHUB_ACTIONS==="true"&&e.RUNNER_ENVIRONMENT==="github-hosted"}function Yt(){if(ge()==="v2")return!!process.env.ACTIONS_RESULTS_URL;return!!process.env.ACTIONS_CACHE_URL}var Xr=["none","read","write","write-only"];function Pe(){return(process.env.ACTIONS_CACHE_MODE||"").trim().toLowerCase()}function Vt(e=Pe()){if(!Xr.includes(e))return!0;return e==="read"||e==="write"}function ye(){let e=process.env.ACTIONS_RUNTIME_TOKEN;if(!e)throw Error("Unable to get the ACTIONS_RUNTIME_TOKEN env variable");return e}import*as je from"node:path";var qt="1.0";var Jt="github.actions.results.api.v1.CacheService",we="@actions/cache-6.2.0",jt=2,Xt=5e3,Zt="cache read denied:";class G extends Error{name="ValidationError"}class et extends Error{name="CacheReadDeniedError"}class O extends Error{name="HttpError";statusCode;constructor(e,t){super(e),this.statusCode=t}}class y extends Error{name="ArchiveError"}import{constants as Zr,createGunzip as Qr,createGzip as ls,createZstdCompress as us,createZstdDecompress as en,zstdCompressSync as fs}from"node:zlib";function Qt(e){if(e.length>=4){if(e[0]===40&&e[1]===181&&e[2]===47&&e[3]===253)return"zstd";if(e[0]>=80&&e[0]<=95&&e[1]===42&&e[2]===77&&e[3]===24)return"zstd";if(e[0]===31&&e[1]===139)return"gzip"}return"tar"}function Be(e,t=!1){switch(e){case"zstd":{let r={chunkSize:524288,readableHighWaterMark:524288,writableHighWaterMark:4194304,params:{[Zr.ZSTD_d_windowLogMax]:29}};return en(r)}case"gzip":return Qr();case"tar":return}}function be(e){return new Promise((t,r)=>{let n=!1,i=()=>{e.off("drain",a),e.off("error",o)},s=(c)=>{if(n)return;if(n=!0,i(),c)r(c);else t()},a=()=>s(),o=(c)=>s(c);if(e.once("drain",a),e.once("error",o),!e.writableNeedDrain){s();return}queueMicrotask(()=>{if(!e.writableNeedDrain)s()})})}import{spawnSync as yn}from"node:child_process";import{chmodSync as wn,closeSync as lr,constants as K,fchmodSync as ur,futimesSync as fr,lstatSync as De,mkdirSync as bn,openSync as Ue,realpathSync as hr,unlinkSync as kn,utimesSync as vn,writeSync as mr,writevSync as En}from"node:fs";import{copyFile as Sn,link as Cn,lstat as ae,lutimes as _n,mkdir as xn,open as ot,realpath as ct,symlink as An,unlink as oe}from"node:fs/promises";import{availableParallelism as Ln,cpus as Mn}from"node:os";import*as b from"node:path";var v=512,gs=20*v,ys=Buffer.alloc(v);function ke(e,t,r){if(e[t]===0)return"";let n=t,i=t+r;while(n<i&&e[n]!==0)n++;return e.toString("utf8",t,n)}function z(e,t,r){if(e[t]&128){let a=(e[t]&64)!==0?-1:0;for(let o=t;o<t+r;o++){let c=o===t?e[o]&127:e[o];a=a*256+c}return a}let n=t+r;while(t<n&&(e[t]===0||e[t]===32))t++;while(n>t&&(e[n-1]===0||e[n-1]===32))n--;let i=0;for(let s=t;s<n;s++){let a=e[s]-48;if(a<0||a>7){let o=parseInt(e.toString("ascii",t,n),8);return Number.isNaN(o)?0:o}i=i*8+a}return i}function er(e,t=0,r=!0){if(e.length<v)throw new y("Tar header is shorter than 512 bytes");if(r){let c=z(e,148,8),l=0,d=0;for(let u=0;u<v;u++){let g=u>=148&&u<156?32:e[u];l+=g,d+=g>127?g-256:g}if(c!==l&&c!==d)throw new y(`Tar header checksum mismatch at offset ${t}: expected ${c}, got ${l}`)}let n=ke(e,0,100),i=ke(e,345,155),s=i?`${i}/${n}`:n,a=String.fromCharCode(e[156]||48),o;switch(a){case"0":case"\x00":case"7":o="file";break;case"1":o="hardlink";break;case"2":o="symlink";break;case"3":o="char";break;case"4":o="block";break;case"5":o="dir";break;case"6":o="fifo";break;case"S":o="file";break;case"x":o="pax";break;case"g":o="globalPax";break;case"L":o="longname";break;case"K":o="longlink";break;default:throw new y(`Unsupported tar type flag '${a}' for entry ${s}`)}return{entry:{name:s,mode:z(e,100,8)&4095,uid:z(e,108,8),gid:z(e,116,8),size:z(e,124,12),mtime:z(e,136,12),type:o,linkname:ke(e,157,100),uname:ke(e,265,32),gname:ke(e,297,32),devmajor:z(e,329,8),devminor:z(e,337,8),sparse:a==="S"},headerOffset:t}}function tt(e){if(e.length<v)return!1;for(let t=0;t<v;t++)if(e[t]!==0)return!1;return!0}function rt(e){let t=new Map,r=0;while(r<e.length){let n=r;while(n<e.length&&e[n]!==32)n++;if(n>=e.length)break;let i=parseInt(e.toString("ascii",r,n),10);if(!Number.isFinite(i)||i<=0||r+i>e.length)throw new y("Malformed PAX extended header");let s=e.toString("utf8",n+1,r+i-1),a=s.indexOf("=");if(a>0)t.set(s.slice(0,a),s.slice(a+1));r+=i}return t}function tr(e,t){let r=t.get("path");if(r!==void 0)e.name=r;let n=t.get("linkpath");if(n!==void 0)e.linkname=n;let i=t.get("size");if(i!==void 0){let d=Number(i);if(!Number.isFinite(d)||d<0)throw new y(`Invalid PAX size '${i}'`);e.size=d}let s=t.get("mtime");if(s!==void 0){let d=Number(s);if(Number.isFinite(d))e.mtime=d}let a=t.get("uid");if(a!==void 0)e.uid=Number(a)||0;let o=t.get("gid");if(o!==void 0)e.gid=Number(o)||0;let c=t.get("uname");if(c!==void 0)e.uname=c;let l=t.get("gname");if(l!==void 0)e.gname=l;if(t.has("GNU.sparse.size")||t.has("GNU.sparse.map")||t.has("GNU.sparse.major"))e.sparse=!0;return e}var nt=Buffer.alloc(v*2);import{mkdtempSync as nn,rmSync as sn,writeFileSync as an}from"node:fs";import{createRequire as on}from"node:module";import{tmpdir as cn}from"node:os";import{join as nr}from"node:path";import{Worker as dn}from"node:worker_threads";var it=`// Linux x86-64 ABI. Compiled in memory by Bun's bundled TCC; no system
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
`;var rr=`// macOS implementation of the batched small-file writer. The batch layout is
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
`;var ln=on(import.meta.url),un=`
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
`,ir=16,sr=16,fn=1,hn=2,st=2147483647;function Ie(e,t){if(!Number.isSafeInteger(e)||e<0||e>st-(t-1))throw Error("write batch too large");return e+t-1&~(t-1)}function ar(e){return Number.isInteger(e)&&e>=0&&e<=4294967295}function or(){if(process.platform!=="linux"||process.arch!=="x64"||typeof Bun>"u")return;let e;try{let{cc:t}=ln("bun:ffi");e=nn(nr(cn(),"fast-cache-"));let r=nr(e,"write.c");return an(r,it,{flag:"wx"}),t({source:r,symbols:{writeBatch:{args:["ptr","i32"],returns:"i32"}}})}catch{return}finally{if(e)sn(e,{recursive:!0,force:!0})}}function cr(e,t){let r=dr(t),n=Buffer.from(r),i=new DataView(r),s;try{s=e.symbols.writeBatch(n,r.byteLength)}catch{s=void 0}return{buffer:n,dataOffset:i.getUint32(4,!0),results:new Int32Array(r,i.getUint32(8,!0),t.length),status:s}}function dr(e){let t=e.length,r=0,n=0,i=0;for(let m of e){if(m.path.includes("\x00"))throw Error("write path contains NUL");if(!Number.isSafeInteger(m.size)||m.size<0||m.size>st)throw Error("invalid write job size");if(!Number.isInteger(m.mode)||m.mode<0||m.mode>65535)throw Error("invalid write job mode");let w=0;for(let p of m.chunks)if(w+=p.length,!Number.isSafeInteger(w)||w>m.size)throw Error("write job chunk size mismatch");if(w!==m.size)throw Error("write job chunk size mismatch");if(r+=Buffer.byteLength(m.path)+1,n+=m.size,n>st)throw Error("write batch too large");if(!ar(m.mtime))i++}let s=ir+t*sr,a=Ie(s+r,8),o=Ie(a+n,4),c=Ie(o+t*4,8),l=new ArrayBuffer(Ie(c+i*8,8)),d=new DataView(l),u=new Uint8Array(l),g=Buffer.from(l);d.setUint32(0,t,!0),d.setUint32(4,a,!0),d.setUint32(8,o,!0);let h=s,S=a,C=c;for(let m=0;m<t;m++){let w=e[m],p=ir+m*sr,x=Buffer.byteLength(w.path),E=ar(w.mtime);if(g.write(w.path,h,x,"utf8"),u[h+x]=0,d.setUint32(p,h,!0),d.setUint32(p+4,w.size,!0),d.setUint16(p+8,w.mode,!0),E)d.setUint16(p+10,w.size>0?fn:0,!0),d.setUint32(p+12,w.mtime,!0);else d.setUint16(p+10,hn,!0),d.setUint32(p+12,C,!0),d.setFloat64(C,w.mtime,!0),C+=8;h+=x+1;for(let F of w.chunks)u.set(F,S),S+=F.length;w.chunks.length=0}return l}var mn=1048576,pn=67108864,gn=256;class at{workers=[];queue=[];batchSize;maxPending;maxPendingBytes;capacityWaiters=[];pending=0;pendingBytes=0;closed=!1;diag;constructor(e,t={}){let r=t.wide===!0,n=Math.max(1,e);if(this.diag=process.env.FAST_CACHE_WRITE_DIAG==="1"?{workers:n,batchSize:0,enqueuedJobs:0,queueDepthMax:0,pendingMax:0,capacityWaits:0,capacityWaitMs:0,dispatchBatches:0,workerBatchCount:0,workerBatchMs:0,workerBatchMaxMs:0,workerFiles:0,workerJsFiles:0,workerNativeFiles:0,workerOverwrites:0,workerUnlinks:0,workerChmods:0,workerFutimens:0,workerCreateMs:0,workerWriteMs:0,workerMetaMs:0,workerCloseMs:0,postMessageMs:0,closeWaitMs:0}:void 0,this.batchSize=Math.max(1,t.batchSize??(r?gn:process.platform==="linux"?64:32)),this.maxPending=Math.max(1,t.maxPending??(r?1024:256)),this.maxPendingBytes=r?pn:Number.POSITIVE_INFINITY,this.diag)this.diag.batchSize=this.batchSize;for(let i=0;i<n;i++)try{let s=process.env.FAST_CACHE_NATIVE_WRITE,a=new dn(un,{eval:!0,workerData:typeof Bun>"u"?void 0:process.platform==="linux"&&process.arch==="x64"?s==="0"?void 0:it:process.platform==="darwin"&&s==="1"?rr:void 0}),o={worker:a,busy:!1,dead:!1,jobs:[]};a.on("message",(l)=>{if(this.diag){if(o.dispatchStartedAt!==void 0){let g=performance.now()-o.dispatchStartedAt;this.diag.workerBatchCount++,this.diag.workerBatchMs+=g,this.diag.workerBatchMaxMs=Math.max(this.diag.workerBatchMaxMs,g),o.dispatchStartedAt=void 0}let u=l.__diag;if(u)this.diag.workerFiles+=u.files??0,this.diag.workerJsFiles+=u.jsFiles??0,this.diag.workerNativeFiles+=u.nativeFiles??0,this.diag.workerOverwrites+=u.overwrites??0,this.diag.workerUnlinks+=u.unlinks??0,this.diag.workerChmods+=u.chmods??0,this.diag.workerFutimens+=u.futimens??0,this.diag.workerCreateMs+=u.createMs??0,this.diag.workerWriteMs+=u.writeMs??0,this.diag.workerMetaMs+=u.metaMs??0,this.diag.workerCloseMs+=u.closeMs??0}let d=o.jobs;o.jobs=[],o.busy=!1;for(let u=0;u<d.length;u++){let g=l[u];d[u].onDone(g===void 0?void 0:Error(g)),this.pending--,this.pendingBytes-=d[u].job.size}this.wakeCapacity(),this.dispatch()});let c=(l)=>{o.dead=!0;for(let d of o.jobs)d.onDone(l),this.pending--,this.pendingBytes-=d.job.size;if(o.jobs=[],o.busy=!1,!this.available)this.failQueued(l);this.wakeCapacity(),this.dispatch()};a.on("error",c),a.on("exit",()=>c(Error("write worker exited"))),this.workers.push(o)}catch{break}}get available(){return!this.closed&&this.workers.some((e)=>!e.dead)}enqueue(e,t){if(!this.available){t(Error("write pool unavailable"));return}if(!this.hasCapacity(e.size))return this.waitForCapacity(e,t);if(this.pending++,this.pendingBytes+=e.size,this.queue.push({job:e,onDone:t}),this.diag)this.diag.enqueuedJobs++,this.diag.queueDepthMax=Math.max(this.diag.queueDepthMax,this.queue.length),this.diag.pendingMax=Math.max(this.diag.pendingMax,this.pending);this.dispatch()}hasCapacity(e){if(this.pending>=this.maxPending)return!1;return this.pending===0||this.pendingBytes+e<=this.maxPendingBytes}async waitForCapacity(e,t){while(this.available&&!this.hasCapacity(e.size))if(this.diag){let r=performance.now();this.diag.capacityWaits++,await new Promise((n)=>this.capacityWaiters.push({size:e.size,resolve:n})),this.diag.capacityWaitMs+=performance.now()-r}else await new Promise((r)=>this.capacityWaiters.push({size:e.size,resolve:r}));return this.enqueue(e,t)}wakeCapacity(){while(this.capacityWaiters.length>0&&this.hasCapacity(this.capacityWaiters[0].size))this.capacityWaiters.shift().resolve()}dispatch(){if(this.closed)return;for(let e of this.workers){if(e.busy||e.dead)continue;if(this.queue.length===0)return;let t=Math.min(this.batchSize,this.queue.length),r=0;for(let i=0;i<t;i++){let s=this.queue[i].job.size;if(i&&r+s>mn){t=i;break}r+=s}if(process.platform==="linux"&&t<this.queue.length){let i=this.queue[t].job.path,s=i.slice(0,i.lastIndexOf("/")+1),a=t;while(a>t/2&&this.queue[a-1].job.path.startsWith(s))a--;if(a>t/2)t=a}let n=this.queue.splice(0,t);if(e.busy=!0,e.jobs=n,this.diag)this.diag.dispatchBatches++,e.dispatchStartedAt=performance.now();try{let i=dr(n.map((s)=>s.job));if(this.diag){let s=performance.now();e.worker.postMessage(i,[i]),this.diag.postMessageMs+=performance.now()-s}else e.worker.postMessage(i,[i])}catch(i){if(this.diag)e.dispatchStartedAt=void 0;e.busy=!1,e.jobs=[];for(let s of n)s.onDone(i),this.pending--,this.pendingBytes-=s.job.size;this.wakeCapacity()}}}failQueued(e){for(let t of this.queue.splice(0))t.onDone(e),this.pending--,this.pendingBytes-=t.job.size}diagnostics(){return this.diag?{...this.diag}:void 0}async close(){let e=this.diag?performance.now():0;if(this.closed=!0,this.failQueued(Error("write pool closed")),this.wakeCapacity(),await Promise.allSettled(this.workers.map((t)=>t.worker.terminate())),this.diag)this.diag.closeWaitMs=performance.now()-e;this.workers.length=0}}var dt=new Map,pr=!1;function lt(e){if(!pr)pr=!0,process.on("exit",()=>{for(let[n,i]of dt)process.stderr.write(`leaked FileHandle fd=${n}
${i}
`)});let t=e.fd;dt.set(t,Error(`opened fd ${t}`).stack??"");let r=e.close.bind(e);return e.close=async()=>(dt.delete(t),r()),e}var Tn=16777216,ze=Promise.resolve(),gr=64,Rn=128,yr=4e4,Nn=1048576,We=4194304,On=4194304,He=/(?:^|\/)\.{1,2}(?:\/|$)|^\/|\/\/|\/$|\0/,ut=K.O_NOFOLLOW??0,Pn=8,Fn="/usr/bin/chattr";function Bn(e,t){if(process.platform!=="linux")return{status:null,error:Error("chattr is only available on Linux")};let r=yn(e,t,{stdio:"ignore",windowsHide:!0});return{status:r.status,error:r.error}}function de(){return process.platform==="win32"}function In(e){let t=e.replace(/\//g,"\\");if(/^(\\\\[?.]\\)/.test(t)||t.includes("\\\\.\\"))return"Unsafe Windows device path";let r=t.split("\\");for(let n=0;n<r.length;n++){let i=r[n];if(!i||i==="."||i==="..")continue;if(i.endsWith(".")||i.endsWith(" "))return"Unsafe Windows path component";let s=n===0&&/^[a-zA-Z]:$/.test(i);if(!s&&i.includes(":"))return"Unsafe Windows path component";if(s)continue;let a=i.split(".")[0].toLowerCase();if(/^(con|prn|aux|nul|com[1-9]|lpt[1-9])$/.test(a))return"Reserved Windows device name"}return}function Dn(e){let t=b.resolve(e);if(de())t=t.toLowerCase();return t}function P(e,t){let r=e,n=t;if(de())r=r.toLowerCase(),n=n.toLowerCase();if(r===n)return!0;let i=n.endsWith(b.sep)?n:`${n}${b.sep}`;return r.startsWith(i)}class ft{destination;allowedRoots;concurrency;maxBuffered;umask;signal;onEntry;onWarning;deferDirectoryMetadata;blockedSymlinks;fastTar;onDeferredHardlink;state="header";remainder=Buffer.alloc(0);parsedBytes=0;currentFile;remainingData=0;remainingPadding=0;fileWritten=0;meta;pendingPax;globalPax=new Map;pendingLongName;pendingLongLink;activeFiles=0;pendingFiles=0;completedFiles=0;gcEvery=Math.max(0,parseInt(process.env.FAST_CACHE_GC_EVERY??"10000",10));bufferedBytes=0;slotWaiters=[];bufferWaiters=[];drainWaiters=[];firstError;dirSafe=new Set;lastDir="";lastDirSync="";dirPromises=new Map;symlinkParents=new Set;canonicalRootsPromise;canonicalRootsSyncCache;syncLimit;writeWorkers;writeWorkersAuto;wide=!1;archiveBytes;smallFiles=0;writePool;pendingHardlinks=[];hardlinkConcurrency;hardlinkSourceMs=0;hardlinkSafetyMs=0;hardlinkTargetPrepMs=0;hardlinkLinkMs=0;finishWriterWaitMs=0;finishHardlinkMs=0;finishDirMetaMs=0;openHandles=0;dirMeta=new Map;inlineJobs=[];inlineNative;inlineNativeChecked=!1;inlineFiles=0;inlineBytes=0;inlineHostCache;noatimeRoots;noatimeSpawn;onDirectoryCreated;noatimeCalls=0;noatimeWarned=!1;skipIdentical;cloneHardlinks;fastParent;stats={entries:0,files:0,directories:0,symlinks:0,hardlinks:0,skipped:0,identicalSkipped:0,fileBytes:0,maxBufferedBytes:0,maxActiveFiles:0,inlineNativeFiles:0,noatimeRoots:0};constructor(e){this.destination=b.resolve(e.destination);let t=[this.destination,...e.allowedRoots??[]].map(Dn);this.allowedRoots=[...new Set(t)],this.concurrency=Math.max(1,e.concurrency??64),this.maxBuffered=Math.max(1048576,e.maxBufferedBytes??134217728),this.umask=e.umask??process.umask(),this.signal=e.signal,this.onEntry=e.onEntry,this.onWarning=e.onWarning,this.deferDirectoryMetadata=e.deferDirectoryMetadata===!0,this.blockedSymlinks=(e.blockedSymlinks??[]).map((c)=>b.isAbsolute(c)?b.normalize(c):b.resolve(this.destination,c)),this.fastTar=e.fastTar===!0,this.onDeferredHardlink=e.onDeferredHardlink;let r=parseInt(process.env.FAST_CACHE_HARDLINK_CONCURRENCY??"",10);this.hardlinkConcurrency=Number.isFinite(r)&&r>0?Math.min(64,Math.floor(r)):Math.min(32,this.concurrency);let n=e.noatimeRoots;this.noatimeRoots=n&&n.length>0?new Set(n.map((c)=>b.resolve(c))):void 0,this.noatimeSpawn=e.noatimeSpawn??Bn,this.onDirectoryCreated=e.onDirectoryCreated,this.skipIdentical=e.skipIdentical??process.env.FAST_CACHE_SKIP_IDENTICAL==="1",this.cloneHardlinks=e.cloneHardlinks??process.env.FAST_CACHE_CLONE_HARDLINKS==="1",this.fastParent=e.fastParent??process.env.FAST_CACHE_FAST_PARENT==="1";let i=process.platform==="win32"?4:process.platform==="darwin"?4:process.platform==="linux"?2:0,s=process.env.FAST_CACHE_WRITE_WORKERS;this.writeWorkersAuto=s===void 0||s==="auto";let a=Math.max(0,parseInt(s&&s!=="auto"?s:String(i),10));this.writeWorkers=a;let o=process.env.FAST_CACHE_SYNC_EXTRACT_LIMIT;this.syncLimit=o!==void 0?Math.max(0,parseInt(o,10)):a>0?262144:0}checkAllowedResolved(e,t){if(e.includes("\x00"))throw new y(`Tar entry contains a NUL byte: ${JSON.stringify(t)}`);if(de()){if(/^[a-zA-Z]:/.test(t)||t.startsWith("//")||t.startsWith("\\\\")){if(!this.allowedRoots.some((r)=>P(e,r)))throw new y(`Tar entry escapes allowed roots: ${t}`)}}if(!this.allowedRoots.some((r)=>P(e,r)))throw new y(`Tar entry escapes allowed roots: ${t}`)}resolveEntryTarget(e){if(!e)throw new y("Tar entry has an empty name");if(de()){let r=In(e);if(r)throw new y(`${r}: ${e}`)}let t;if(b.sep==="/"&&this.destination!=="/"&&!He.test(e))t=`${this.destination}/${e}`;else if(this.fastParent&&b.sep==="/"&&e.startsWith("/")&&!He.test(e)&&this.allowedRoots.some((r)=>e===r||e.startsWith(`${r}/`)))t=e;else if(this.fastParent&&b.sep==="\\"&&!e.includes("\\")&&!He.test(e)&&!/^[a-zA-Z]:/.test(e))t=`${this.destination}\\${e.replace(/\//g,"\\")}`;else if(this.fastParent&&b.sep==="\\"&&/^[a-zA-Z]:\//.test(e)&&!e.includes("\\")&&!He.test(e)){let r=e.replace(/\//g,"\\");if(this.allowedRoots.some((n)=>P(r,n)))t=r}if(t===void 0){let r=de()?e.replace(/\//g,"\\"):e;t=b.isAbsolute(r)?b.normalize(r):b.resolve(this.destination,r),this.checkAllowedResolved(t,e)}for(let r of this.blockedSymlinks)if(t!==r&&P(t,r))throw new y(`Tar entry is below an archive symlink: ${e}`);return t}isBoundaryOrAncestor(e){if(P(this.destination,e))return!0;for(let t of this.allowedRoots)if(P(t,e))return!0;return!1}get openFileHandles(){return this.openHandles}writePoolDiagnostics(){return this.writePool?.diagnostics()}setFastTar(e){this.fastTar=e,this.refreshWide()}setArchiveBytes(e){this.archiveBytes=e,this.refreshWide()}adaptiveLargeFramed(){return this.writeWorkersAuto&&this.fastTar&&this.archiveBytes!==void 0&&this.archiveBytes>=On&&process.platform==="linux"&&process.arch==="x64"&&typeof Bun<"u"&&Ln()>=4}refreshWide(){this.wide=this.adaptiveLargeFramed()}workerCount(){if(!this.adaptiveLargeFramed())return this.writeWorkers;return Math.max(this.writeWorkers,4)}canonicalRoots(){return this.canonicalRootsPromise??=(async()=>{let e=[];for(let t of this.allowedRoots)try{e.push(await ct(t))}catch{e.push(t)}return e})(),this.canonicalRootsPromise}canonicalRootsSync(){if(!this.canonicalRootsSyncCache){let e=[];for(let t of this.allowedRoots)try{e.push(hr(t))}catch{e.push(t)}this.canonicalRootsSyncCache=e}return this.canonicalRootsSyncCache}ensureParentSync(e){if(!this.wide||b.sep!=="/"){this.ensureDirSync(this.parentPath(e));return}let t=e.lastIndexOf("/");if(t<=0){this.ensureDirSync(b.dirname(e));return}let r=e.slice(0,t);if(this.hasSymlinkAncestor(r))throw new y(`Refusing to write through archive-created symlink: ${r}`);if(r===this.lastDirSync)return;if(this.dirSafe.has(r)){this.lastDirSync=r;return}this.ensureDirSync(r)}hasSymlinkAncestor(e){if(this.symlinkParents.size===0)return!1;for(let t of this.symlinkParents)if(P(e,t))return!0;return!1}invalidateDirectoryState(e){let t=b.resolve(e),r=(n)=>{let i=b.resolve(n);return i===t||P(i,t)};for(let n of[...this.dirSafe])if(r(n))this.dirSafe.delete(n);if(this.lastDirSync&&r(this.lastDirSync))this.lastDirSync="";if(this.lastDir&&r(this.lastDir))this.lastDir="";for(let n of[...this.dirPromises.keys()])if(r(n))this.dirPromises.delete(n);for(let n of[...this.dirMeta.keys()])if(r(n))this.dirMeta.delete(n)}async drainPendingFiles(){this.flushInline();while(this.pendingFiles>0)await new Promise((e)=>this.drainWaiters.push(e))}maybeApplyNoatime(e){if(!this.noatimeRoots?.has(e))return;if(this.noatimeCalls>=Pn)return;this.noatimeCalls++;let t;try{t=this.noatimeSpawn(Fn,["+A",e])}catch(r){t={status:null,error:r}}if(t.error||t.status!==0){if(!this.noatimeWarned){this.noatimeWarned=!0;let r=t.error?.message??`chattr exited with ${t.status}`;this.onWarning?.(`Could not set no-atime on ${e}: ${r}`)}return}this.stats.noatimeRoots++}notifyDirectoryCreated(e){if(!this.onDirectoryCreated)return;try{this.onDirectoryCreated(e)}catch{}}parentPath(e){if(!this.fastParent)return b.dirname(e);let t=e.lastIndexOf(b.sep);if(t<=0)return b.dirname(e);if(de()&&t===2&&e[1]===":")return e.slice(0,3);return e.slice(0,t)}ensureDirSync(e){if(e===this.lastDirSync&&(!this.fastParent||this.symlinkParents.size===0||!this.hasSymlinkAncestor(b.resolve(e))))return;let t=b.resolve(e);if(t===b.parse(t).root){this.dirSafe.add(t),this.lastDirSync=e;return}if(this.hasSymlinkAncestor(t))throw new y(`Refusing to write through archive-created symlink: ${t}`);if(this.dirSafe.has(t)){this.lastDirSync=e;return}let r=b.dirname(t);if(r!==t)this.ensureDirSync(r);try{bn(t),this.dirSafe.add(t),this.lastDirSync=e,this.maybeApplyNoatime(t),this.notifyDirectoryCreated(t);return}catch(i){if(i.code!=="EEXIST")throw i}let n=De(t);if(n.isSymbolicLink()){if(!this.isBoundaryOrAncestor(t)){let i=hr(t);if(!this.canonicalRootsSync().some((s)=>P(i,s)))throw new y(`Directory symlink points outside allowed roots: ${t}`)}}else if(!n.isDirectory())throw new y(`Expected a directory at ${t}`);this.dirSafe.add(t),this.lastDirSync=e}async ensureDir(e){if(e===this.lastDir&&(!this.fastParent||this.symlinkParents.size===0||!this.hasSymlinkAncestor(b.resolve(e))))return;let t=b.resolve(e);if(t===b.parse(t).root){this.dirSafe.add(t),this.lastDir=e;return}if(this.hasSymlinkAncestor(t))throw new y(`Refusing to write through archive-created symlink: ${t}`);if(this.dirSafe.has(t)){this.lastDir=e;return}let r=this.dirPromises.get(t);if(r)return r;let n=b.dirname(t),i=(async()=>{if(n!==t)await this.ensureDir(n);try{await xn(t),this.dirSafe.add(t),this.lastDir=e,this.maybeApplyNoatime(t),this.notifyDirectoryCreated(t);return}catch(a){if(a.code!=="EEXIST")throw a}let s=await ae(t);if(s.isSymbolicLink()){if(!this.isBoundaryOrAncestor(t)){let a=await ct(t);if(!(await this.canonicalRoots()).some((c)=>P(a,c)))throw new y(`Directory symlink points outside allowed roots: ${t}`)}}else if(!s.isDirectory())throw new y(`Expected a directory at ${t}`);this.dirSafe.add(t),this.lastDir=e})();this.dirPromises.set(t,i);try{await i}finally{this.dirPromises.delete(t)}}async acquireSlot(){while(this.activeFiles>=this.concurrency)await new Promise((e)=>this.slotWaiters.push(e));if(this.activeFiles++,this.activeFiles>this.stats.maxActiveFiles)this.stats.maxActiveFiles=this.activeFiles}releaseSlot(){this.activeFiles--,this.slotWaiters.shift()?.()}async throttle(){while(this.bufferedBytes>this.maxBuffered)await new Promise((e)=>this.bufferWaiters.push(e))}notifyWrite(e){if(this.bufferedBytes-=e,this.bufferedBytes>this.stats.maxBufferedBytes)this.stats.maxBufferedBytes=this.bufferedBytes;if(this.bufferedBytes<=this.maxBuffered){let t=this.bufferWaiters.splice(0);for(let r of t)r()}}fail(e){if(!this.firstError)this.firstError=e}pendingFileDone(){if(this.pendingFiles--,this.completedFiles++,this.gcEvery>0&&this.completedFiles%this.gcEvery===0&&typeof globalThis.Bun?.gc==="function")globalThis.Bun.gc(!0);if(this.pendingFiles===0){let e=this.drainWaiters.splice(0);for(let t of e)t()}}identicalExisting(e,t,r){if(!this.skipIdentical)return!1;try{let n=De(t);if(n.isSymbolicLink()||!n.isFile())return!1;if(n.size!==e.size)return!1;if((n.mode&4095)!==(r&4095))return!1;return Math.floor(n.mtimeMs/1e3)===Math.floor(e.mtime)}catch{return!1}}startFile(e,t){let r=(e.mode||420)&~this.umask,n={target:t,mode:r,mtime:e.mtime,size:e.size,chunks:[],buffered:0,written:0,needsChmod:!1,done:!1,sync:!1,ready:ze,flushing:ze};if(this.currentFile=n,this.fileWritten=0,this.remainingData=e.size,this.remainingPadding=(v-e.size%v)%v,this.pendingFiles++,this.identicalExisting(e,t,r)){n.skip=!0,this.stats.identicalSkipped++;return}let i=this.syncLimit>0&&e.size<=this.syncLimit;if(n.sync=i,i)return;let s=(async()=>{await this.ensureDir(this.parentPath(t)),await this.acquireSlot();let a=K.O_WRONLY|K.O_CREAT|K.O_EXCL|ut;try{try{n.handle=lt(await ot(t,a,r)),this.openHandles++}catch(o){let c=o.code;if(c==="EEXIST"||c==="ELOOP"){let l=await ae(t).catch(()=>{return});if(l?.isDirectory()&&!l.isSymbolicLink())throw new y(`Cannot replace directory with file: ${t}`);if(l)await oe(t),this.invalidateDirectoryState(t),n.handle=lt(await ot(t,a,r)),this.openHandles++;else n.handle=lt(await ot(t,a,r)),this.openHandles++}else throw o}if((r&3584)!==0)n.needsChmod=!0}catch(o){throw this.fail(o),this.releaseSlot(),this.pendingFileDone(),o}})();n.ready=s,s.catch(()=>{})}async flushJob(e){if(e.chunks.length===0)return;if(await e.ready,!e.handle)throw new y(`Failed to open ${e.target}`);let t=e.chunks;e.chunks=[];let r=e.buffered;e.buffered=0;try{if(t.length===1){let n=t[0];await e.handle.write(n,0,n.byteLength,null)}else{let n=e.handle;if(typeof n.writev==="function")await n.writev(t);else for(let i of t)await e.handle.write(i,0,i.byteLength,null)}}finally{this.notifyWrite(r)}}writeData(e){let t=this.currentFile;if(!t)throw new y("Tar data appeared without a file header");if(t.skip){t.written+=e.byteLength;return}if(t.sync){t.chunks.push(e),t.buffered+=e.byteLength,t.written+=e.byteLength;return}return this.writeDataAsync(t,e)}async writeDataAsync(e,t){if(e.chunks.push(t),e.buffered+=t.byteLength,e.written+=t.byteLength,this.bufferedBytes+=t.byteLength,this.bufferedBytes>this.stats.maxBufferedBytes)this.stats.maxBufferedBytes=this.bufferedBytes;if(e.buffered>=4194304)e.flushing=e.flushing.then(()=>this.flushJob(e)),await e.flushing;if(this.bufferedBytes>this.maxBuffered)await this.throttle()}endFileData(){let e=this.currentFile;if(!e)return;if(this.currentFile=void 0,e.skip){if(e.written!==e.size)this.fail(new y(`Truncated data for ${e.target}: expected ${e.size}, got ${e.written}`));this.pendingFileDone();return}if(e.sync){if(e.written!==e.size){this.fail(new y(`Truncated data for ${e.target}: expected ${e.size}, got ${e.written}`)),this.pendingFileDone();return}if(this.writePool?.available){e.done=!0;try{return this.ensureParentSync(e.target),this.writePool.enqueue({path:e.target,chunks:e.chunks,size:e.size,mode:e.mode,mtime:e.mtime},this.workerDone)?.catch(this.workerDone)}catch(r){this.fail(r),this.pendingFileDone()}return}try{this.finishSyncFile(e)}catch(r){this.fail(r)}finally{this.pendingFileDone()}return}let t=(async()=>{await e.ready;try{if(await e.flushing,await this.flushJob(e),e.written!==e.size)throw new y(`Truncated data for ${e.target}: expected ${e.size}, got ${e.written}`);if(e.handle){if(e.needsChmod)await e.handle.chmod(e.mode);let r=e.mtime<0?new Date(e.mtime*1e3):e.mtime;await e.handle.utimes(r,r)}}finally{if(e.handle){let r=e.handle;e.handle=void 0,await r.close().catch(()=>{return}),this.openHandles--}}})().catch((r)=>{this.fail(r)}).finally(()=>{this.releaseSlot(),this.pendingFileDone()})}workerDone=(e)=>{if(e)this.fail(e);this.pendingFileDone()};finishSyncFile(e){if(e.done)return;if(e.done=!0,e.written!==e.size)throw new y(`Truncated data for ${e.target}: expected ${e.size}, got ${e.written}`);this.ensureParentSync(e.target);let t=K.O_WRONLY|K.O_CREAT|K.O_EXCL|ut,r,n=!1;try{try{r=Ue(e.target,t,e.mode)}catch(i){let s=i.code;if(s!=="EEXIST"&&s!=="ELOOP")throw i;let a=(()=>{try{return De(e.target)}catch{return}})();if(a?.isDirectory()&&!a.isSymbolicLink())throw new y(`Cannot replace directory with file: ${e.target}`);if(a)kn(e.target),this.invalidateDirectoryState(e.target),r=Ue(e.target,t,e.mode);else r=Ue(e.target,t,e.mode)}if((e.mode&3584)!==0)n=!0;try{if(e.chunks.length===1)mr(r,e.chunks[0]);else if(e.chunks.length>1)try{En(r,e.chunks)}catch(s){let a=s.code;if(a!=="ENOSYS"&&a!=="EINVAL"&&a!=="ENOTSUP")throw s;for(let o of e.chunks)mr(r,o)}if(n)ur(r,e.mode);let i=e.mtime<0?new Date(e.mtime*1e3):e.mtime;fr(r,i,i)}finally{lr(r)}}catch(i){throw i}}inlineHost(){if(this.inlineHostCache===void 0)this.inlineHostCache=process.platform==="linux"&&process.arch==="x64"&&typeof Bun<"u"&&/intel/i.test(Mn()[0]?.model??"");return this.inlineHostCache}inlineEligible(){if(!this.fastTar||this.inlineFiles>=yr)return!1;let e=this.archiveBytes;if(e===void 0||e<=0||e>Nn)return!1;if(!this.writeWorkersAuto||this.syncLimit<=0)return!1;return this.inlineHost()}inlineNativeReady(){if(!this.inlineNativeChecked)this.inlineNativeChecked=!0,this.inlineNative=or();return this.inlineNative!==void 0}inlineEntry(e){return!this.skipIdentical&&!this.onEntry&&e<=We&&this.inlineEligible()&&this.inlineNativeReady()}enqueueInline(e){if(this.inlineBytes>0&&this.inlineBytes+e.size>We)this.flushInline();if(this.inlineJobs.push(e),this.inlineBytes+=e.size,this.inlineFiles++,this.inlineBytes>=We||this.inlineJobs.length>=Rn||this.inlineFiles>=yr)this.flushInline()}finishInlineJob(e,t){this.finishSyncFile({target:e.path,mode:e.mode,mtime:e.mtime,size:e.size,chunks:[t],buffered:t.byteLength,written:e.size,needsChmod:!1,done:!1,sync:!0,ready:ze,flushing:ze})}flushInline(){let e=this.inlineJobs;if(e.length===0)return;this.inlineJobs=[],this.inlineBytes=0;let t;try{t=cr(this.inlineNative,e)}catch(n){for(let i=0;i<e.length;i++)this.fail(n),this.pendingFileDone();return}if(t.status!==void 0&&t.status<0){let n=Error(`Invalid write batch layout (${t.status})`);for(let i=0;i<e.length;i++)this.fail(n),this.pendingFileDone();return}let r=t.dataOffset;for(let n=0;n<e.length;n++){let i=e[n],s=t.buffer.subarray(r,r+i.size);r+=i.size;let a=t.status===void 0?1:t.results[n];if(a===0){this.stats.inlineNativeFiles++,this.pendingFileDone();continue}if(a<0){this.fail(Error(`Cannot write ${i.path} (errno ${-a})`)),this.pendingFileDone();continue}try{this.finishInlineJob(i,s)}catch(o){this.fail(o)}this.pendingFileDone()}}async handleDirectory(e,t){if(this.syncLimit>0)this.ensureDirSync(t);else await this.ensureDir(t);if(this.stats.directories++,!this.deferDirectoryMetadata)this.dirMeta.set(t,{mode:e.mode,mtime:e.mtime})}async handleSymlink(e,t){if(await this.ensureDir(this.parentPath(t)),await this.drainPendingFiles(),this.isBoundaryOrAncestor(t))throw new y(`Cannot replace a trusted path boundary with symlink: ${t}`);try{let r=await ae(t);if(r.isDirectory()&&!r.isSymbolicLink())throw new y(`Cannot replace directory with symlink: ${t}`);await oe(t),this.invalidateDirectoryState(t)}catch(r){if(r.code!=="ENOENT")throw r}await An(e.linkname,t);try{await _n(t,e.mtime,e.mtime)}catch(r){let n=r.code;if(n!=="ENOSYS"&&n!=="EPERM"&&n!=="ENOTSUP")throw r}this.invalidateDirectoryState(t),this.symlinkParents.add(t),this.stats.symlinks++}async handleHardlink(e,t){let r=this.resolveEntryTarget(e.linkname);await this.ensureDir(this.parentPath(t)),this.pendingHardlinks.push({target:t,linkTarget:r}),this.stats.hardlinks++}async handleEntry(e){if(this.stats.entries++,this.onEntry?.(e),!this.fastTar&&e.sparse)throw new y(`Sparse tar entries are not supported: ${e.name}`);if(e.type==="pax"||e.type==="globalPax"||e.type==="longname"||e.type==="longlink")return;let t;try{t=this.resolveEntryTarget(e.name)}catch(r){throw r}switch(e.type){case"dir":await this.handleDirectory(e,t);return;case"symlink":await this.handleSymlink(e,t);return;case"hardlink":await this.handleHardlink(e,t);return;case"fifo":case"char":case"block":this.stats.skipped++,this.onWarning?.(`Skipping special file in cache archive: ${e.name}`);return;case"file":this.startFile(e,t),this.stats.files++;return}}beginMeta(e){if(e.size>Tn)throw new y(`Tar metadata entry is too large (${e.size} bytes)`);if(this.meta={entry:e,remaining:e.size,padding:(v-e.size%v)%v,chunks:[],collected:0},this.state=e.size===0?"header":"meta",e.size===0)this.applyMeta()}applyMeta(){let e=this.meta;if(!e)return;this.meta=void 0;let t=Buffer.concat(e.chunks,e.collected);switch(e.entry.type){case"globalPax":{for(let[r,n]of rt(t))this.globalPax.set(r,n);break}case"pax":{let r=new Map(this.globalPax);for(let[n,i]of rt(t))r.set(n,i);this.pendingPax=r;break}case"longname":this.pendingLongName=t.toString("utf8").replace(/\0.*$/s,"");break;case"longlink":this.pendingLongLink=t.toString("utf8").replace(/\0.*$/s,"");break}}consumeMeta(e){let t=this.meta,r=Math.min(t.remaining,e.byteLength);if(r>0)t.chunks.push(Buffer.from(e.subarray(0,r))),t.collected+=r,t.remaining-=r;if(t.remaining===0)this.applyMeta(),this.remainingPadding=(v-t.collected%v)%v,this.state=this.remainingPadding>0?"padding":"header"}beginEntryFromHeader(e,t){let n=er(e,this.parsedBytes-v,!this.fastTar).entry;if(this.fastTar){if(n.type==="globalPax"||n.type==="longname"||n.type==="longlink")throw new y(`Fast archive contains unsupported metadata entry: ${n.type}`)}if(n.type==="pax"||n.type==="globalPax"||n.type==="longname"||n.type==="longlink"){this.beginMeta(n);return}if(this.pendingLongName!==void 0)n.name=this.pendingLongName;if(this.pendingLongLink!==void 0)n.linkname=this.pendingLongLink;if(this.pendingPax)n=tr(n,this.pendingPax);if(this.pendingLongName=void 0,this.pendingLongLink=void 0,this.pendingPax=void 0,!this.fastTar&&n.type==="file"&&n.sparse)throw new y(`Sparse tar entries are not supported: ${n.name}`);if(this.remainingData=n.size,this.fileWritten=0,this.remainingPadding=(v-n.size%v)%v,n.type==="file"){this.startFile(n,this.resolveEntryTarget(n.name));let i=t-n.size-this.remainingPadding;if(!this.inlineEntry(n.size)&&!this.writePool&&this.writeWorkers>0&&this.currentFile?.sync&&(this.fastTar||++this.smallFiles>gr||i>gr*1024))this.writePool=new at(this.workerCount(),this.wide?{wide:!0}:void 0);if(this.stats.entries++,this.onEntry?.(n),this.stats.files++,this.state=n.size>0?"data":"padding",n.size===0)return this.endFileData()}else return this.state="padding",this.handleEntry(n)}async write(e){if(this.firstError)throw this.firstError;if(this.state==="done")return;this.signal?.throwIfAborted();try{let t=Buffer.isBuffer(e)?e:Buffer.from(e.buffer,e.byteOffset,e.byteLength),r=0;if(this.remainder.length>0){let n=v-this.remainder.length;if(t.length<n){this.remainder=Buffer.concat([this.remainder,t]);return}let i=Buffer.concat([this.remainder,t.subarray(0,n)]);if(this.remainder=Buffer.alloc(0),r=n,this.parsedBytes+=v,tt(i)){this.state="done";return}if(this.inlineJobs.length>0)this.flushInline();let s=this.beginEntryFromHeader(i,t.length-r);if(s)await s}while(r<t.length){if(this.firstError)throw this.firstError;switch(this.state){case"header":{if(t.length-r<v){this.remainder=Buffer.from(t.subarray(r)),r=t.length;break}let i=!this.onEntry&&this.inlineEligible()&&this.inlineNativeReady();if(this.fastTar&&!this.onEntry&&!this.pendingPax&&!this.skipIdentical&&(i||this.writePool?.available)&&t[r+156]===48&&!t[r+345]){let o=z(t,r+124,12),c=r+v+Math.ceil(o/v)*v,l=i&&o<=We;if(o>=0&&o<=this.syncLimit&&c<=t.length&&(l||this.writePool?.available)){let d=t.indexOf(0,r),u=t.toString("utf8",r,d<0?r+100:Math.min(r+100,d)),g=this.resolveEntryTarget(u);this.ensureParentSync(g);let h=z(t,r+100,8)&4095||420,S=z(t,r+136,12),C=t.subarray(r+v,r+v+o);if(this.stats.entries++,this.stats.files++,this.stats.fileBytes+=o,this.parsedBytes+=v,this.pendingFiles++,r=c,l){this.enqueueInline({path:g,chunks:[C],size:o,mode:h&~this.umask,mtime:S});break}let m=this.writePool.enqueue({path:g,chunks:[C],size:o,mode:h&~this.umask,mtime:S},this.workerDone);if(m)await m.catch(this.workerDone);break}}let s=t.subarray(r,r+v);if(r+=v,this.parsedBytes+=v,tt(s)){this.state="done";break}if(this.inlineJobs.length>0)this.flushInline();let a=this.beginEntryFromHeader(s,t.length-r);if(a)await a;break}case"meta":{let n=this.meta.remaining;this.consumeMeta(t.subarray(r));let i=n-(this.meta?.remaining??0);if(r+=i,i===0&&this.state==="meta")r=t.length;break}case"data":{let n=t.length-r,i=Math.min(n,this.remainingData);if(i>0){if(this.currentFile){let s=this.writeData(t.subarray(r,r+i));if(s)await s;this.stats.fileBytes+=i}this.remainingData-=i,this.fileWritten+=i,r+=i}if(this.bufferedBytes>this.maxBuffered)await this.throttle();if(this.remainingData===0){if(this.state=this.remainingPadding>0?"padding":"header",this.state==="header"){let s=this.endFileData();if(s)await s}}break}case"padding":{let n=Math.min(t.length-r,this.remainingPadding);if(r+=n,this.remainingPadding-=n,this.remainingPadding===0){if(this.state="header",this.currentFile){let i=this.endFileData();if(i)await i}}break}case"done":r=t.length;break}}if(this.remainder.length>0);}catch(t){throw await this.closeCurrentAndWait().catch(()=>{return}),t}}async closeCurrentAndWait(){if(this.flushInline(),this.currentFile)await this.endFileData();while(this.pendingFiles>0)await new Promise((e)=>this.drainWaiters.push(e));await this.writePool?.close()}async finish(){let e=this.remainder.length>0&&this.state!=="done",t=this.state==="data"&&this.remainingData>0,r=this.state==="padding"&&this.remainingPadding>0,n=this.state==="meta"&&this.meta&&this.meta.remaining>0;if(e||t||r||n){if(await this.closeCurrentAndWait(),e)throw new y(`Truncated tar header (${this.remainder.length} trailing bytes)`);if(t)throw new y(`Truncated tar data (${this.remainingData} bytes missing)`);if(r)throw new y(`Truncated tar padding (${this.remainingPadding} bytes missing)`);throw new y(`Truncated tar metadata (${this.meta?.remaining??0} bytes missing)`)}let i=performance.now();await this.closeCurrentAndWait(),this.finishWriterWaitMs=performance.now()-i;let s=performance.now();await this.resolveHardlinks(),this.finishHardlinkMs=performance.now()-s;let a=performance.now();if(this.applyDirectoryMetadata(),this.finishDirMetaMs=performance.now()-a,se())f("identicalSkipped",this.stats.identicalSkipped),f("skipIdentical",this.skipIdentical),f("cloneHardlinks",this.cloneHardlinks),f("fastParent",this.fastParent),f("finishWriterWaitMs",this.finishWriterWaitMs),f("finishHardlinkMs",this.finishHardlinkMs),f("finishDirMetaMs",this.finishDirMetaMs),f("hardlinkSourceMs",this.hardlinkSourceMs),f("hardlinkSafetyMs",this.hardlinkSafetyMs),f("hardlinkTargetPrepMs",this.hardlinkTargetPrepMs),f("hardlinkLinkMs",this.hardlinkLinkMs),f("hardlinkCount",this.pendingHardlinks.length),f("hardlinkConcurrency",this.hardlinkConcurrency);if(this.firstError)throw this.firstError;return this.stats}async checkHardlinkSource(e){let t=performance.now();for(let a of[...this.blockedSymlinks,...this.symlinkParents])if(P(e,a))throw new y(`Hardlink target is below an archive symlink: ${e}`);let r;try{r=await ct(e)}catch(a){if(a.code==="ENOENT")return this.hardlinkSafetyMs+=performance.now()-t,{status:"missing"};throw a}if(!(await this.canonicalRoots()).some((a)=>P(r,a)))throw new y(`Hardlink target escapes allowed roots: ${e}`);this.hardlinkSafetyMs+=performance.now()-t;let i=performance.now(),s;try{s=await ae(e,{bigint:!0})}catch(a){if(a.code==="ENOENT")return this.hardlinkSourceMs+=performance.now()-i,{status:"missing"};throw a}if(s.isSymbolicLink()||!s.isFile())throw new y(`Hardlink source is not a regular file: ${e}`);return this.hardlinkSourceMs+=performance.now()-i,{status:"ok",dev:s.dev,ino:s.ino,size:s.size}}hardlinkPathsConflict(e,t){return e===t||P(e,t)||P(t,e)}hardlinksConflict(e,t){return this.hardlinkPathsConflict(e.target,t.target)||this.hardlinkPathsConflict(e.target,t.linkTarget)||this.hardlinkPathsConflict(t.target,e.linkTarget)}async resolveOneHardlink(e){try{let t=await this.checkHardlinkSource(e.linkTarget);if(t.status==="missing")return{status:"missing"};let r=performance.now();await this.ensureDir(this.parentPath(e.target));try{let s=await ae(e.target);if(s.isDirectory()&&!s.isSymbolicLink())throw new y(`Cannot replace directory with hardlink: ${e.target}`);await oe(e.target),this.invalidateDirectoryState(e.target)}catch(s){if(s.code!=="ENOENT")throw s}this.hardlinkTargetPrepMs+=performance.now()-r;let n=performance.now();if(this.cloneHardlinks){await Sn(e.linkTarget,e.target,K.COPYFILE_FICLONE??2);let s;try{s=await ae(e.target,{bigint:!0})}catch(a){throw await oe(e.target).catch(()=>{return}),a}if(s.isSymbolicLink()||!s.isFile()||s.size!==t.size)throw await oe(e.target).catch(()=>{return}),new y(`Clone source changed while copying: ${e.linkTarget}`);return this.hardlinkLinkMs+=performance.now()-n,{status:"linked"}}await Cn(e.linkTarget,e.target);let i;try{i=await ae(e.target,{bigint:!0})}catch(s){throw await oe(e.target).catch(()=>{return}),s}if(i.isSymbolicLink()||!i.isFile()||i.dev!==t.dev||i.ino!==t.ino)throw await oe(e.target).catch(()=>{return}),new y(`Hardlink source changed while linking: ${e.linkTarget}`);return this.hardlinkLinkMs+=performance.now()-n,{status:"linked"}}catch(t){if(t.code==="ENOENT")return{status:"missing"};return{status:"error",error:t}}}async resolveHardlinks(){let e=this.pendingHardlinks,t=!0;while(e.length>0&&t){t=!1;let r=Array(e.length),n=[],i=0,s=-1,a,o=(l,d)=>{let u={index:l,item:d,promise:Promise.resolve()};u.promise=this.resolveOneHardlink(d).then((g)=>{if(r[l]=g,g.status==="error"){if(s<0||l<s)s=l,a=g.error}let h=n.indexOf(u);if(h>=0)n.splice(h,1)}),n.push(u)};try{while(i<e.length||n.length>0){while(i<e.length&&n.length<this.hardlinkConcurrency&&s<0){let l=e[i];if(n.some((d)=>this.hardlinksConflict(d.item,l)))break;o(i,l),i++}if(n.length===0)break;await Promise.race(n.map((l)=>l.promise))}}finally{if(n.length>0)await Promise.all(n.map((l)=>l.promise))}if(a)throw a;let c=[];for(let l=0;l<e.length;l++){let d=r[l];if(!d||d.status==="missing")c.push(e[l]);else if(d.status==="linked")t=!0}e=c}if(e.length>0){if(this.onDeferredHardlink){for(let r of e)this.onDeferredHardlink(r.target,r.linkTarget);return}throw new y(`Unresolved hardlink targets: ${e.map((r)=>r.target).join(", ")}`)}}applyDirectoryMetadata(){let e=[...this.dirMeta].sort((t,r)=>r[0].length-t[0].length);for(let[t,r]of e)try{let n=(r.mode||493)&~this.umask,i=new Date(r.mtime*1e3),s=De(t);if(s.isSymbolicLink())continue;if(b.sep!=="/"||!s.isDirectory()){if(b.sep!=="/"){wn(t,n),vn(t,i,i);continue}throw new y(`Expected a directory at ${t}`)}let a=Ue(t,K.O_RDONLY|(K.O_DIRECTORY??0)|ut);try{ur(a,n),fr(a,i,i)}finally{lr(a)}}catch(n){if(n.code!=="ENOENT")throw n}}}import{constants as ht}from"node:fs";import*as mt from"node:os";import*as T from"node:path";var Un=/[*?[]/;function $e(){let e=process.env.GITHUB_WORKSPACE;return e?T.resolve(e):process.cwd()}function zn(e){if(e==="~")return mt.homedir();if(e.startsWith("~/")||e.startsWith("~\\"))return T.join(mt.homedir(),e.slice(2));return e}function Wn(e){let t=e.trim();if(!t)return t;t=zn(t);let r=t.split(/[\\/]+/);for(let n=0;n<r.length;n++){if(r[n]==="..")throw new G(`Invalid pattern '${e}'. Relative pathing '.' and '..' is not allowed.`);if(r[n]==="."&&n!==0)throw new G(`Invalid pattern '${e}'. Relative pathing '.' and '..' is not allowed.`)}return t}function Hn(e){let t=e.trim(),r=!1;while(t.startsWith("!"))r=!r,t=t.slice(1).trim();return{negate:r,value:t}}function $n(e,t){return T.isAbsolute(e)?T.normalize(e):T.resolve(t,e)}function Gn(e){return Un.test(e)}function Kn(e,t){let r=$n(Wn(e),t),n=T.parse(r),s=r.slice(n.root.length).split(T.sep).filter(Boolean),a=[];for(let o of s){if(Gn(o))break;a.push(o)}return a.length>0?T.join(n.root,...a):n.root}function pt(e,t=$e()){let r=new Set([T.resolve(t)]);for(let n of e){let{negate:i,value:s}=Hn(n);if(i||!s||s.startsWith("#"))continue;try{r.add(T.resolve(Kn(s,t)))}catch{}}return[...r]}var zs=ht.S_IXUSR|ht.S_IXGRP|ht.S_IXOTH;import{closeSync as fa,constants as kr,createReadStream as ha,lstatSync as ma,mkdtempSync as pa,openSync as ga,opendirSync as ya,readFileSync as wa,readdirSync as ba,readlinkSync as ka,readSync as va,rmSync as Ea}from"node:fs";import{createRequire as Yn}from"node:module";var Vs=Yn(import.meta.url);import{closeSync as js,constants as wr,createReadStream as Xs,lstatSync as Zs,openSync as Qs,readdirSync as ea,readSync as ta,readlinkSync as ra}from"node:fs";var sa=wr.O_RDONLY|(wr.O_NOFOLLOW??0);var xa=process.platform==="darwin"?{2:"ENOENT",12:"ENOMEM",13:"EACCES",20:"ENOTDIR",22:"EINVAL",24:"EMFILE",55:"ENOBUFS",62:"ELOOP",63:"ENAMETOOLONG"}:{2:"ENOENT",12:"ENOMEM",13:"EACCES",20:"ENOTDIR",22:"EINVAL",24:"EMFILE",36:"ENAMETOOLONG",40:"ELOOP",105:"ENOBUFS"};var Aa=kr.O_RDONLY|(kr.O_NOFOLLOW??0);var gt=new Uint8Array([81,42,77,24,0,0,0,0]);function yt(e){return e.byteLength>=4&&e[0]===80&&e[1]===42&&e[2]===77&&e[3]===24}function vr(e){return yt(e)||e.byteLength>=4&&e[0]===81&&e[1]===42&&e[2]===77&&e[3]===24}class Ge{buffer=Buffer.alloc(0);iterator;constructor(e,t){this.iterator=async function*(){if(e.byteLength>0)yield e;yield*t}()[Symbol.asyncIterator]()}async read(e){while(this.buffer.byteLength<e){let r=await this.iterator.next();if(r.done)throw Error(`Framed archive ended ${e-this.buffer.byteLength} bytes early`);this.buffer=Buffer.concat([this.buffer,Buffer.from(r.value)])}let t=this.buffer.subarray(0,e);return this.buffer=this.buffer.subarray(e),t}async*take(e){let t=e;while(t>0){if(this.buffer.byteLength===0){let n=await this.iterator.next();if(n.done)throw Error(`Framed archive ended ${t} bytes early`);this.buffer=Buffer.from(n.value)}let r=Math.min(t,this.buffer.byteLength);yield this.buffer.subarray(0,r),this.buffer=this.buffer.subarray(r),t-=r}}async readExact(e){let t=Buffer.allocUnsafe(e),r=0;while(r<e){if(this.buffer.byteLength===0){let i=await this.iterator.next();if(i.done)throw Error(`Framed archive ended ${e-r} bytes early`);this.buffer=Buffer.from(i.value)}let n=Math.min(e-r,this.buffer.byteLength);this.buffer.copy(t,r,0,n),this.buffer=this.buffer.subarray(n),r+=n}return t}async drain(){this.buffer=Buffer.alloc(0);while(!(await this.iterator.next()).done);}}async function wt(e){let t=await e.read(8),r=t.readUInt32LE(0);if(r<407710288||r>407710303)throw Error(`Expected a skippable frame, got magic 0x${r.toString(16)}`);let n=t.readUInt32LE(4);if(n>16777216)throw Error(`Framed archive metadata is too large: ${n} bytes`);let i=await e.read(n);return JSON.parse(i.toString("utf8"))}async function Zn(e,t){let r=Be("zstd");if(!r)throw Error("Frame is not zstd compressed");let n=(async()=>{for await(let i of r)D("decompressed",i.byteLength),await t.write(i)})();n.catch((i)=>r.destroy(i));try{for await(let i of e)if(!r.write(i))await be(r);r.end(),await n}catch(i){throw r.destroy(i),await n.catch(()=>{return}),i}}async function Er(e,t,r){let n=new Ge(e,t);while(!0){let i=await wt(n);if(i.t==="f"){if(typeof i.n!=="number"||i.n<0)throw Error("Framed archive has an invalid frame length");await Zn(n.take(i.n),r);continue}if(i.t==="FCA")continue;await n.drain();return}}import{Worker as Qn}from"node:worker_threads";var ei=`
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
`;class bt{concurrency;workers=[];queue=[];nextId=1;closed=!1;constructor(e){this.concurrency=e;let t=Math.max(1,Math.floor(e));for(let r=0;r<t;r++){let n=new Qn(ei,{eval:!0}),i={worker:n,busy:!1,dead:!1};n.on("message",(s)=>this.onMessage(i,s)),n.on("error",(s)=>this.failWorker(i,s)),n.on("exit",(s)=>{if(!this.closed)this.failWorker(i,Error(`frame decode worker exited ${s}`))}),this.workers.push(i)}}get available(){return this.workers.filter((e)=>!e.dead).length}decode(e,t=!1){if(this.closed)return Promise.reject(Error("frame decoder pool is closed"));return new Promise((r,n)=>{this.queue.push({id:this.nextId++,input:e,discard:t,resolve:r,reject:n}),this.dispatch()})}dispatch(){if(this.closed)return;for(let e of this.workers){if(e.dead||e.busy)continue;let t=this.queue.shift();if(!t)return;e.busy=!0,e.job=t;try{let r=t.input;if(!(r.byteOffset===0&&r.byteLength===r.buffer.byteLength&&!(r.buffer instanceof SharedArrayBuffer))){let i=new Uint8Array(r.byteLength);i.set(r),r=i}e.worker.postMessage({id:t.id,input:r,discard:t.discard},[r.buffer])}catch(r){e.busy=!1,e.job=void 0,t.reject(r)}}}onMessage(e,t){let r=e.job;if(e.busy=!1,e.job=void 0,!r||t.id!==r.id)return;if(t.error!==void 0)r.reject(Error(String(t.error)));else r.resolve({output:t.output??null,bytes:Number(t.bytes)||0});this.dispatch()}failWorker(e,t){if(e.dead)return;e.dead=!0,e.busy=!1;let r=e.job;if(e.job=void 0,r?.reject(t),this.available===0)while(this.queue.length)this.queue.shift().reject(t);else this.dispatch()}async close(){if(this.closed)return;this.closed=!0;let e=Error("frame decoder pool closed");while(this.queue.length)this.queue.shift().reject(e);await Promise.all(this.workers.map(async(t)=>{t.dead=!0,t.job?.reject(e),t.job=void 0,await t.worker.terminate()}))}}async function Sr(e,t,r,n,i={}){let s=i.discard===!0;if(!s&&!r)throw Error("feedFramedStreamParallel needs a sink unless discard=true");let a=new Ge(e,t),o=Math.max(1,n.concurrency+1),c=[],l=!1,d=!1,u,g,h,S=0,C=()=>{let E=g;g=void 0,E?.()},m=()=>{let E=h;h=void 0,E?.()},w=(async()=>{try{for(;;){if(l)return;let E=await wt(a);if(E.t==="f"){if(typeof E.n!=="number"||E.n<0)throw Error("Framed archive has an invalid frame length");let F=await a.readExact(E.n);while(!l&&c.length>=o)await new Promise((L)=>{h=L});if(l)return;let W=S++,N=n.decode(F,s);N.catch(()=>{return}),c.push({index:W,promise:N}),C();continue}if(E.t==="FCA")continue;await a.drain();return}}catch(E){u=E}finally{d=!0,C()}})(),p=0,x=0;try{for(;;){if(c.length>0){let E=c.shift();if(c.length<o)m();let F=await E.promise;if(p++,x+=F.bytes,!s&&F.output)await r.write(F.output);continue}if(d){if(u)throw u;break}await new Promise((E)=>{g=E})}}finally{l=!0,m(),C(),await w.catch(()=>{return}),await Promise.allSettled(c.map((E)=>E.promise))}return{frames:p,decompressedBytes:x}}import{createHash as ti}from"node:crypto";import{accessSync as ri,constants as ni,statSync as ii}from"node:fs";import*as Cr from"node:path";function si(e){let t=globalThis.Bun?.CryptoHasher;if(t)try{return new t("sha256").update(e).digest("hex")}catch{}return ti("sha256").update(e).digest("hex")}function Ke(e,t,r=!1,n=process.platform){let i=e.slice();if(t)i.push(t);if(n==="win32"&&!r)i.push("windows-only");return i.push(qt),si(i.join("|"))}function ai(e){let t=process.env.PATH??"",r=process.platform==="win32"?";":":",n=process.platform==="win32"?(process.env.PATHEXT??".EXE;.CMD;.BAT;.COM").split(";"):[""];for(let i of t.split(r)){if(!i)continue;for(let s of n){let a=Cr.join(i,`${e}${s}`);try{if(!ii(a).isFile())continue;if(process.platform!=="win32")ri(a,ni.X_OK);return a}catch{}}}return}function kt(){let e=(process.env.FAST_CACHE_COMPRESSION??"").trim().toLowerCase();if(e==="gzip")return"gzip";if(e==="zstd"||e==="zstd-without-long")return"zstd-without-long";let t=globalThis.Bun?.which;if(typeof t==="function")try{if(t("zstd"))return"zstd-without-long";return"gzip"}catch{}return ai("zstd")?"zstd-without-long":"gzip"}var oi=[8,0,3,6,19,31,12,4,11,14,5,32,2,10,7,13,15,30,1,18,9,16,17],ja=oi.map((e)=>`productionresultssa${e}.blob.core.windows.net`);function _r(e){return new Promise((t)=>setTimeout(t,e))}function vt(e){return e===429||e===502||e===503||e===504||e>=500}var Ye={requests:0,retries:0,status429:0,status503:0};function ci(e,t){if(Ye.requests++,e===429)Ye.status429++;if(e===503)Ye.status503++;if(t)Ye.retries++}function xr(e,t){return`${e.endsWith("/")?e:`${e}/`}${t}`}async function Ve(e,t,r={}){let n=r.attempts??jt,i=r.delayMs??Xt,s;for(let a=1;a<=n;a++){let o=new Headers(t.headers);if(o.set("User-Agent",we),r.token)o.set("Authorization",`Bearer ${r.token}`);for(let[c,l]of Object.entries(r.headers??{}))o.set(c,l);try{let c=await fetch(e,{...t,headers:o,signal:r.signal});ci(c.status,!c.ok&&a<n&&vt(c.status));let l=await c.text(),d;try{d=l?JSON.parse(l):{}}catch{d={}}if(c.ok)return{status:c.status,headers:c.headers,body:d,text:l};let u=d.message??d.msg??l??`Cache service responded with ${c.status}`;if(a<n&&vt(c.status)){R(`HTTP ${c.status} from ${e}; retrying in ${i} ms`),await _r(i),s=new O(u,c.status);continue}throw new O(u,c.status)}catch(c){if(c instanceof O&&!vt(c.statusCode??0))throw c;if(s=c,a<n){R(`Request to ${e} failed: ${c.message}; retrying`),await _r(i);continue}throw c}}throw s instanceof Error?s:Error(String(s))}function di(e,t,r,n){return{async*[Symbol.asyncIterator](){let i=!1;try{while(!0){let s,a=new Promise((l,d)=>{s=setTimeout(()=>{r.abort(),d(Error(`Download made no progress for ${t} ms`))},t)}),o;try{o=await Promise.race([e.next(),a])}finally{if(s)clearTimeout(s)}if(o.done){i=!0;return}let c=o.value instanceof Uint8Array?o.value:new Uint8Array(o.value);if(c.byteLength===0)continue;n(c),yield c}}finally{if(!i){r.abort();try{await e.return?.()}catch{}}}}}}async function ve(e,t,r,n={}){let i=t.headers.get("content-length"),s=i?parseInt(i,10):void 0,a=t.body;if(!a)throw new O("Download response has no body",t.status);let o=a[Symbol.asyncIterator](),c=n.idleTimeoutMs??3e4,l=n.onChunk??(()=>{return}),d=0,u=new Uint8Array(0);while(u.byteLength<4){let h,S=new Promise((w,p)=>{h=setTimeout(()=>{r.abort(),p(Error(`Download made no progress for ${c} ms`))},c)}),C;try{C=await Promise.race([o.next(),S])}finally{if(h)clearTimeout(h)}if(C.done)break;let m=C.value instanceof Uint8Array?C.value:new Uint8Array(C.value);if(m.byteLength===0)continue;d+=m.byteLength,l(m),u=u.byteLength?Buffer.concat([u,m]):m}let g=di(o,c,r,(h)=>{d+=h.byteLength,l(h)});return{status:t.status,contentLength:s,first:u,rest:g,bytesRead:()=>d,url:e}}async function qe(e,t={}){let r=new AbortController,n=()=>r.abort();t.signal?.addEventListener("abort",n,{once:!0});let i=new Headers(t.headers);i.set("User-Agent",we);let s;try{s=await fetch(e,{method:"GET",headers:i,redirect:"follow",signal:r.signal})}catch(a){throw t.signal?.removeEventListener("abort",n),a}if(!s.ok){let a=await s.text().catch(()=>"");throw t.signal?.removeEventListener("abort",n),new O(a||`Download failed with ${s.status}`,s.status)}return ve(e,s,r,{idleTimeoutMs:t.idleTimeoutMs,onChunk:(a)=>D("download",a.byteLength)})}function li(e){let t=Ne();if(!t)throw Error("Cache Service Url not found, unable to restore cache.");return xr(t,`_apis/artifactcache/${e}`)}var ui="application/json;api-version=6.0-preview.1",Mr={version:"v1",async getCacheEntry(e,t,r,n,i){let s=[e,...t],a=Ke(r,n,i),o=`cache?keys=${encodeURIComponent(s.join(","))}&version=${a}`,c=await Ve(li(o),{method:"GET"},{token:ye(),headers:{Accept:ui},attempts:2});if(c.status===204)return null;let l=c.body.archiveLocation;if(!l){let d=`Cache service responded with ${c.status}`;if(c.status===403&&c.text.includes("cache read denied:"))throw new O(c.text,c.status);throw Error(d)}return Ae(l),{cacheKey:c.body.cacheKey??"",archiveLocation:l,version:a}}};function hi(e){let t=Ne();if(!t)throw Error("Cache Service Url not found, unable to restore cache.");return new URL(`/twirp/${Jt}/${e}`,t).href}async function mi(e,t){return(await Ve(hi(e),{method:"POST",headers:{"Content-Type":"application/json",Accept:"application/json"},body:JSON.stringify(t)},{token:ye(),attempts:5,delayMs:3e3})).body}var Tr={version:"v2",async getCacheEntry(e,t,r,n,i){let s=Ke(r,n,i),a={key:e,version:s};if(t.length>0)a.restore_keys=t;let o;try{o=await mi("GetCacheEntryDownloadURL",a)}catch(c){if(c instanceof O&&c.statusCode===403&&c.message.includes("cache read denied:"))throw c;throw c}if(!o.ok)return R(`Cache not found for version ${s} of keys: ${[e,...t].join(", ")}`),null;if(!o.signed_download_url)throw Error("Cache not found.");return Ae(o.signed_download_url),{cacheKey:o.matched_key||e,archiveLocation:o.signed_download_url,version:s}}};var Ee=1048576,pi=256*Ee,Or=32;function Rr(e){let t=e?/^bytes\s+(\d+)-(\d+)\/(\d+)$/.exec(e.trim()):null;if(!t)throw Error("Range response has a missing or malformed Content-Range header");let r=Number(t[1]),n=Number(t[2]),i=Number(t[3]);if(!Number.isSafeInteger(r)||!Number.isSafeInteger(n)||!Number.isSafeInteger(i))throw Error("Range response has a non-numeric Content-Range header");if(n<r||i<=n)throw Error(`Range response has an invalid Content-Range ${r}-${n}/${i}`);return{start:r,end:n,total:i}}function gi(e,t,r,n){if(n>50)return Math.min(t,e+1);if(r>100&&r>n*2)return Math.max(2,e-1);return e}function yi(e){let t=Number(process.env.FAST_CACHE_RANGE_BLOCK_BYTES);if(Number.isInteger(t)&&t>=65536&&t<=128*Ee)return t;return e>=8?8*Ee:4*Ee}function wi(e){if(e===void 0)return 1;let t=Number(e);return Number.isInteger(t)&&t>=1&&t<=Or?t:1}function Pr(e=process.env,t=process.platform,r=typeof Bun<"u"){if(!r)return 1;let n=e.FAST_CACHE_DOWNLOAD_CONCURRENCY;if(n!==void 0)return wi(n);if(Oe(e,t))return 16;if(Gt(e,t))return 8;if(Kt(e,t))return 8;return 1}function Fr(e){try{let t=new URL(e);return t.protocol==="https:"&&t.hostname.endsWith(".blob.core.windows.net")}catch{return!1}}function Nr(e,t,r,n,i,s){let a={Range:`bytes=${t}-${r}`,"Accept-Encoding":"identity","User-Agent":we};if(n)a["If-Match"]=n;let o=setTimeout(()=>i.abort(),s);return fetch(e,{method:"GET",headers:a,redirect:"follow",signal:i.signal}).finally(()=>clearTimeout(o))}async function Br(e,t={}){let r=t.idleTimeoutMs??3e4,n=Math.min(Or,Math.max(1,Math.floor(t.concurrency??1))),i=Math.max(1,Math.floor(t.blockBytes??yi(n))),s=(()=>{let k=Number(process.env.FAST_CACHE_RANGE_WINDOW_BYTES);if(Number.isInteger(k)&&k>=i&&k<=1024*Ee)return k;return Math.min(pi,Math.max(i,n*i))})(),a=new AbortController,o=()=>a.abort();t.signal?.throwIfAborted(),t.signal?.addEventListener("abort",o,{once:!0});let c=0,l=(k)=>{c+=k.byteLength,D("download",k.byteLength)},d=async()=>(t.signal?.removeEventListener("abort",o),a.abort(),qe(e,{idleTimeoutMs:r,signal:t.signal})),u=await Nr(e,0,i-1,void 0,a,r);if(u.status===200)return ve(e,u,a,{idleTimeoutMs:r,onChunk:l});if(u.status!==206)return d();let g;try{g=Rr(u.headers.get("content-range"))}catch(k){throw a.abort(),t.signal?.removeEventListener("abort",o),k}let h=g.total,S=Math.min(i,h)-1;if(g.start!==0||g.end!==S)throw a.abort(),t.signal?.removeEventListener("abort",o),Error(`Range response ${g.start}-${g.end} does not match 0-${S}/${h}`);let C=u.headers.get("content-length");if(C!==null&&Number(C)!==g.end-g.start+1)throw a.abort(),t.signal?.removeEventListener("abort",o),Error("Range response Content-Length does not match Content-Range");let m=u.headers.get("etag");if(!m||m.startsWith("W/"))return d();let w=Math.ceil(h/i),p=S+1,x=(()=>{let k=h-p;if(k<=0||w>=n)return i;let _=Math.ceil(k/n),M=65536;return Math.max(M,Math.min(i,Math.ceil(_/M)*M))})(),E=p>=h?0:Math.ceil((h-p)/x),F=Math.max(1,Math.min(n,E||1,Math.floor(s/x)||1)),W=new Map,N=1,L,Se=!1,ee=(k)=>{if(L!==void 0||Se)return;let _=k===1?p:p+(k-1)*x,M=Math.min(_+x,h)-1,A=M-_+1,V=(async()=>{let B=await Nr(e,_,M,m,a,r);if(B.status===412)throw Error("ETag changed while downloading; range request rejected");if(B.status===200)throw Error("Server ignored the Range header on a subsequent request");if(B.status!==206)throw new O(`Range request failed with ${B.status}`,B.status);let j=Rr(B.headers.get("content-range"));if(j.start!==_||j.end!==M)throw Error(`Range response ${j.start}-${j.end} does not match requested ${_}-${M}`);if(j.total!==h)throw Error(`Range response total ${j.total} does not match ${h}`);if(B.headers.get("etag")!==m)throw Error("ETag changed while downloading");let _e=B.headers.get("content-length");if(_e!==null&&Number(_e)!==A)throw Error("Range response Content-Length does not match Content-Range");let Xe=await ve(e,B,a,{idleTimeoutMs:r}),Mt=new Uint8Array(A),fe=0,Tt=(he)=>{if(fe+he.byteLength>A)throw Error(`Range ${k} exceeded the expected ${A} bytes`);Mt.set(he,fe),fe+=he.byteLength};if(Xe.first.byteLength>0)Tt(Xe.first);for await(let he of Xe.rest)Tt(he);if(fe!==A)throw Error(`Range ${k} ended after ${fe} of ${A} bytes`);return Mt})();V.catch((B)=>{if(L===void 0)L=B;a.abort()}),W.set(k,V)},H=(k)=>{while(L===void 0&&!Se&&N<=E&&W.size<k)ee(N++)},q;try{q=await ve(e,u,a,{idleTimeoutMs:r,onChunk:l})}catch(k){throw a.abort(),t.signal?.removeEventListener("abort",o),L??k}let le=g.end-g.start+1;if(q.first.byteLength>le)throw a.abort(),t.signal?.removeEventListener("abort",o),Error(`Initial range exceeded the expected ${le} bytes`);let J=process.env.FAST_CACHE_ADAPTIVE_DOWNLOAD!=="0",Y=F;H(Y-1);let Ce=async function*(k,_,M){let A=0;for await(let V of k){if(A+=V.byteLength,A>_)throw Error(`${M} exceeded the expected ${_} bytes`);yield V}if(A!==_)throw Error(`${M} ended after ${A} of ${_} bytes`)},ue={[Symbol.asyncIterator](){return async function*(){try{try{yield*Ce(q.rest,le-q.first.byteLength,"Initial range")}catch(_){throw L??_}H(Y);let k=performance.now();for(let _=1;_<=E;_++){let M=W.get(_);if(!M)throw L??Error("Range request was not started");let A=performance.now(),V;try{V=await M}catch(_e){throw L??_e}let B=performance.now()-A,j=A-k;if(J)Y=gi(Y,F,j,B);W.delete(_),H(Y),l(V),k=performance.now(),yield V}}finally{if(f("downloadWindowFinal",Y),Se=!0,t.signal?.removeEventListener("abort",o),W.size)a.abort(),await Promise.allSettled(W.values()),W.clear()}}()}};return{status:206,contentLength:h,first:q.first,rest:ue,bytesRead:()=>c,url:e,concurrency:F}}import{spawn as ki}from"node:child_process";import{lstatSync as vi,statSync as Ei}from"node:fs";import*as Je from"node:path";var Ir=`#!/usr/bin/env python3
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
`;var Si=8,Ci=4096,_i=117440512,xi=750,Ai={PATH:"/usr/sbin:/usr/bin:/sbin:/bin",LC_ALL:"C"},Li=(e,t,r)=>ki(e,t,r);function Mi(e){let t=e.trim();if(!/^\d+$/.test(t))return 0;let r=Number(t);return Number.isSafeInteger(r)&&r<=_i?r:0}function Dr(e,t={}){let r=t.env??process.env;if(r.FAST_CACHE_INODE_PREFETCH==="0"||r.GITHUB_ACTIONS!=="true"||r.RUNNER_ENVIRONMENT!=="github-hosted"||(t.platform??process.platform)!=="linux"||(t.arch??process.arch)!=="x64"||!(t.bun??typeof Bun<"u"))return;let n=new Set;for(let p of e){if(n.size>=Si)break;n.add(Je.resolve(p))}if(n.size===0)return;let i,s,a,o,c,l="",d=0,u=!1,g=!1,h=t.rootDev,S=(p,x=!1)=>{if(g)return;if(g=!0,c!==void 0)clearTimeout(c);if(x){try{i?.kill("SIGTERM")}catch{}try{i?.unref?.()}catch{}i?.stdin?.destroy(),i?.stdout?.destroy()}a?.(p)},C=()=>{if(i)return;let p;try{p=(t.spawn??Li)("/usr/bin/sudo",["-n","--","/usr/bin/python3","-I","-S","-c",Ir],{cwd:"/",env:Ai,shell:!1,stdio:["pipe","pipe","ignore"]})}catch{g=!0,s=Promise.resolve(0);return}i=p,s=new Promise((x)=>{a=x}),p.on("error",()=>S(0)),p.on("close",(x)=>S(x===0?Mi(l):0)),p.stdin?.on("error",()=>S(0,!0)),p.stdin?.on("drain",()=>{u=!1}),p.stdout?.on("error",()=>S(0,!0)),p.stdout?.on("data",(x)=>{if(l.length<32)l+=String(x)})};return{created:(p)=>{if(o||g||u||d>=Ci)return;let x=p;if(!n.has(x)&&!n.has(Je.dirname(x)))return;let E;try{E=vi(x),h??=Ei("/").dev}catch{return}if(E.isSymbolicLink()||!E.isDirectory())return;if(E.dev!==h||!Number.isSafeInteger(E.ino)||E.ino<=0)return;if(C(),!i?.stdin)return;try{u=!i.stdin.write(`${E.ino}
`),d++}catch{S(0,!0)}},stop:()=>{if(o)return o;if(!i||!s)return o=Promise.resolve(0);try{i.stdin?.end()}catch{S(0,!0)}if(!g)c=setTimeout(()=>S(0,!0),t.timeoutMs??xi);return o=s}}}function Ct(e){e.release?.()}function Ti(e){if(!e||e.length===0)throw new G("Path Validation Error: At least one directory or file path is required")}function Ri(e){if(e.length>512)throw new G(`Key Validation Error: ${e} cannot be larger than 512 characters.`);if(!/^[^,]*$/.test(e))throw new G(`Key Validation Error: ${e} cannot contain commas.`)}function Ur(e,t){let r=je.resolve(t),n=e.filter((i)=>!/[*?[]/.test(i));return pt(n,r).filter((i)=>i!==r&&i!==je.parse(i).root)}function Ni(e=process.env){let t=e.FAST_CACHE_PARALLEL_DECOMPRESS;if(!t)return 0;let r=Number(t);if(!Number.isFinite(r)||r<1)return 0;return Math.min(32,Math.floor(r))}function Oi(e,t,r=process.env,n=process.platform){if(n!=="linux")return[];let i=r.FAST_CACHE_NOATIME;if(!(i==="1"||i===void 0&&Oe(r,n)))return[];return Ur(e,t)}var Pi=16777216,Fi=67108864,Bi=100;function Ii(e){return e.bun&&e.platform==="linux"&&e.arch==="x64"&&e.concurrency===8&&e.contentLength!==void 0&&e.contentLength>=Pi&&e.contentLength<=Fi&&e.format==="zstd"&&e.framed&&e.connectMs<=Bi}function Di(e,t){let r={connectStart:t,waitMs:0,lastByteAt:performance.now()};return{rest:{[Symbol.asyncIterator](){let i=e[Symbol.asyncIterator]();return{async next(){let s=performance.now();try{let a=await i.next();if(a.done)r.eofAt=performance.now();else r.lastByteAt=performance.now();return a}finally{r.waitMs+=performance.now()-s}},async return(s){if(i.return)return i.return(s);return{value:void 0,done:!0}},async throw(s){if(i.throw)return i.throw(s);throw s}}}},timing:r}}function Ui(e){let t=gt.byteLength,r=e.contentLength===void 0?void 0:e.contentLength-t;if(e.first.byteLength>=t)return{...e,first:e.first.subarray(t),contentLength:r};let n=t-e.first.byteLength,i={[Symbol.asyncIterator](){return async function*(){for await(let s of e.rest){if(n>0){if(s.byteLength<=n){n-=s.byteLength,Ct(s);continue}let a=s.release,o=s.subarray(n);if(a)o.release=a;n=0,yield o;continue}yield s}}()}};return{...e,first:new Uint8Array(0),rest:i,contentLength:r}}function Et(e){if(f("bodyWaitMs",e.waitMs),e.lastByteAt!==void 0)f("bodyLastMs",e.lastByteAt-e.connectStart);if(e.eofAt!==void 0)f("finishAfterBodyMs",performance.now()-e.eofAt)}async function zi(e,t){let r=performance.now(),n=0,i=e.first.byteLength;if(e.first.byteLength>0){let o=performance.now();await t.write(e.first),n+=performance.now()-o,Ct(e.first)}for await(let o of e.rest){i+=o.byteLength;let c=performance.now();await t.write(o),n+=performance.now()-c,Ct(o)}if(e.contentLength!==void 0&&i!==e.contentLength)throw Error(`Incomplete download. Expected ${e.contentLength} bytes, got ${i}`);let a=performance.now()-r;return D("decompressed",i),{downloadMs:a,extractMs:n}}async function Wi(e,t,r,n,i=!1){let s=Be(t,i);if(!s)return{...await zi(e,r),decompressMs:0};let a=performance.now(),o=0,c=0,l=0,d=e.first.byteLength,u=(async()=>{for await(let h of s){l+=h.byteLength,D("decompressed",h.byteLength);let S=performance.now();await r.write(h),c+=performance.now()-S}})();u.catch((h)=>s.destroy(h));try{let h=e.first;if(h.byteLength>0){let S=performance.now(),C=h.release;if(!(C?s.write(h,C):s.write(h)))await be(s);o+=performance.now()-S}for await(let S of e.rest){n?.throwIfAborted(),d+=S.byteLength;let C=performance.now(),m=S.release;if(!(m?s.write(S,m):s.write(S)))await be(s);o+=performance.now()-C}if(s.end(),await u,e.contentLength!==void 0&&d!==e.contentLength)throw Error(`Incomplete download. Expected ${e.contentLength} bytes, got ${d}`)}catch(h){throw s.destroy(h),await u.catch(()=>{return}),h}let g=performance.now()-a;return f("decompressedBytes",l),{downloadMs:g,extractMs:c,decompressMs:o}}function St(e){let t=e;if(t.name==="HttpError"&&typeof t.statusCode==="number"&&t.statusCode>=500)Le(`Failed to restore: ${t.message}`);else te(`Failed to restore: ${t.message??String(e)}`)}async function zr(e,t,r=[],n={},i=!1){Ti(e);let s=Pe();if(!Vt(s)){I(`Cache restore skipped: the effective cache-mode '${s}' does not permit reads.`),R(`Skipped restore for paths [${e.join(", ")}] with primary key '${t}'.`);return}let a=[t,...r];if(a.length>10)throw new G("Key Validation Error: Keys are limited to a maximum of 10.");for(let p of a)Ri(p);let o=ge();R(`Cache service version: ${o}`);let c=kt(),l=o==="v2"?Tr:Mr,d;Z("restore.lookup");try{d=await l.getCacheEntry(t,r,e,c,i)}catch(p){let x=p.message??"";if(x.includes(Zt)){St(new et(x));return}St(p);return}finally{Q("restore.lookup")}if(!d){R(`Cache not found for version of keys: ${a.join(", ")}`);return}if(o==="v2")if(d.cacheKey!==t)I(`Cache hit for restore-key: ${d.cacheKey}`);else I(`Cache hit for: ${d.cacheKey}`);if(n.lookupOnly)return I("Lookup only - skipping download"),d.cacheKey;let u=$e(),g=pt(e,u),h=Oi(e,u),S=16777216,C,m=new ft({destination:u,allowedRoots:g,noatimeRoots:h,onDirectoryCreated:(p)=>C?.created(p),concurrency:parseInt(process.env.FAST_CACHE_EXTRACT_CONCURRENCY??"64",10),maxBufferedBytes:parseInt(process.env.FAST_CACHE_MAX_BUFFERED_BYTES??String(134217728),10),onWarning:(p)=>R(p)}),w;try{let p=performance.now();Z("restore.connect");let x=parseInt(process.env.FAST_CACHE_SOCKET_TIMEOUT_MS??"30000",10),E=Pr();w=E>1&&Fr(d.archiveLocation)?await Br(d.archiveLocation,{concurrency:E,idleTimeoutMs:x}):await qe(d.archiveLocation,{idleTimeoutMs:x}),Q("restore.connect");let W=performance.now()-p;f("downloadMode",w.concurrency!==void 0?"ranges":"single"),f("downloadConcurrency",w.concurrency??1);let N=se()?Di(w.rest,p):void 0,L=N?{...w,rest:N.rest}:w;if(f("downloadBytes",w.contentLength??0),w.contentLength!==void 0)I(`Cache Size: ~${Math.round(w.contentLength/1048576)} MB (${w.contentLength} B)`);if(w.first.byteLength===0)throw Error("Downloaded cache archive is empty");if(process.env.FAST_CACHE_INODE_PREFETCH==="1"||w.contentLength===void 0||w.contentLength>=S)C=Dr(Ur(e,u));let ee=Qt(w.first),H=yt(w.first),q=vr(w.first),le=q&&!H?Ui(L):L;if(q&&process.env.FAST_CACHE_FAST_TAR!=="0")m.setFastTar(!0);m.setArchiveBytes(w.contentLength);let J=H?Ni():0,Y=H&&typeof Bun>"u"&&J===0,Ce=!Y&&J===0&&Ii({bun:typeof Bun<"u",platform:process.platform,arch:process.arch,concurrency:w.concurrency,contentLength:w.contentLength,format:ee,framed:H,connectMs:W});if(f("pipelinedZstd",Ce),H&&J>0){Z("restore.extract");let _=new bt(J);try{let M=await Sr(L.first,L.rest,m,_),A=await m.finish();if(N)Et(N.timing);return Q("restore.extract",{meta:{format:ee,framed:!0,parallelDecompress:J}}),f("parallelDecompressConcurrency",J),f("parallelDecompressFrames",M.frames),f("parallelDecompressedBytes",M.decompressedBytes),f("entries",A.entries),f("files",A.files),f("directories",A.directories),f("symlinks",A.symlinks),f("hardlinks",A.hardlinks),f("peakExtractBuffer",A.maxBufferedBytes),f("inlineNativeFiles",A.inlineNativeFiles),f("noatimeRoots",A.noatimeRoots),I("Cache restored successfully"),d.cacheKey}finally{await _.close().catch(()=>{return})}}if(Y){Z("restore.extract"),await Er(L.first,L.rest,m);let _=await m.finish();if(N)Et(N.timing);return Q("restore.extract",{meta:{format:ee,framed:!0}}),f("entries",_.entries),f("files",_.files),f("directories",_.directories),f("symlinks",_.symlinks),f("hardlinks",_.hardlinks),f("peakExtractBuffer",_.maxBufferedBytes),f("inlineNativeFiles",_.inlineNativeFiles),f("noatimeRoots",_.noatimeRoots),I("Cache restored successfully"),d.cacheKey}Z("restore.extract");let ue=await Wi(le,ee,m,void 0,Ce),k=await m.finish();if(N)Et(N.timing);if(Q("restore.extract",{meta:{format:ee,downloadMs:ue.downloadMs,decompressMs:ue.decompressMs,extractorMs:ue.extractMs}}),f("entries",k.entries),f("files",k.files),f("directories",k.directories),f("symlinks",k.symlinks),f("hardlinks",k.hardlinks),f("peakExtractBuffer",k.maxBufferedBytes),H)f("inlineNativeFiles",k.inlineNativeFiles);if(f("noatimeRoots",k.noatimeRoots),f("openFileHandles",m.openFileHandles),m.openFileHandles>0)te(`${m.openFileHandles} file handle(s) were left open`);return I("Cache restored successfully"),d.cacheKey}catch(p){await m.finish().catch(()=>{return}),St(p);return}finally{if(C){let p=await C.stop().catch(()=>0);if(f("inodePrefetchBytes",p),!p)R("No inode table prefetch advice was issued")}}}var Wr=1048576,rc=16*Wr,nc=128*Wr;import{closeSync as ac,constants as Hi,lstatSync as oc,openSync as cc,readdirSync as dc,readSync as lc}from"node:fs";var uc=Hi.O_NOFOLLOW??0;var $i="path",Gi="key",Ki="restore-keys";var Yi="enableCrossOsArchive",Vi="fail-on-cache-miss",qi="lookup-only",Hr="cache-hit",Ji="cache-primary-key",ji="cache-matched-key",Gr="CACHE_KEY",Kr="CACHE_RESULT",Xi="GITHUB_REF";class xt{saveState(e,t){Ft(e,t)}getState(e){return Bt(e)}}class At{saveState(e,t){if(e===Gr)me(Ji,t);else if(e===Kr&&t)me(ji,t)}getState(){return""}}function $r(e,t){let r=[];for(let n of xe(e,t).split(`
`)){let i=n.startsWith("!")?"!"+n.slice(1).trim():n.trim();if(i)r.push(i)}return r}function _t(e){return xe(e).toLowerCase()==="true"}function Zi(e,t){return t.localeCompare(e,void 0,{sensitivity:"accent"})===0}function Qi(){if(process.env[Xi])return!0;return te("Caching requires a branch or tag ref."),!1}async function Yr(e,t=!1,r={}){try{return await es(e,r)}catch(n){if(Dt(n instanceof Error?n:String(n)),t)process.exit(1)}}async function es(e,t){let r=t.isCacheFeatureAvailable??Yt,n=t.restoreCache??zr;if(!await r()){te("Cache service is not available. Skipping restore."),me(Hr,"false");return}if(!Qi())return;let i=xe(Gi,{required:!0});e.saveState(Gr,i);let s=$r($i,{required:!0}),a=$r(Ki),o=_t(qi),c=_t(Vi),l=_t(Yi),d=await n(s,i,a,{lookupOnly:o},l);if(!d){if(c)throw Error(`No cache entry was found for key: ${i}`);else I(`Cache not found for key: ${i}`);return}e.saveState(Kr,d);let u=Zi(i,d);return me(Hr,u?"true":"false"),I(u?`Cache hit for: ${d}`:`Cache hit for restore-key: ${d}`),d}var ts=process.env.FAST_CACHE_STARTUP_TRACE==="1",Lt=(e)=>{if(ts)process.stderr.write(`[startup] cli ${e} t=${process.uptime().toFixed(3)}s
`)};Lt("entry");async function rs(){let e=process.argv[2]??process.env.FAST_CACHE_MODE??"restore";if(e!=="restore"&&e!=="restore-only")throw Error(`Unknown cache action mode: ${e}`);Lt("before runMain"),Ht();let t=0;try{await Yr(e==="restore-only"?new At:new xt,!1)}finally{$t(),t=Ut()?1:0}Lt("after runMain"),process.exit(t)}rs().catch((e)=>{console.error(e),process.exit(1)});
