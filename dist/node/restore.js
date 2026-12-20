var qe=globalThis.fetch;if(process.platform!=="win32"&&process.env.FAST_CACHE_PRECONNECT!=="0"&&qe&&typeof qe.preconnect==="function")for(let e of["ACTIONS_RESULTS_URL","ACTIONS_CACHE_URL"]){let t=process.env[e];if(!t)continue;try{let r=qe.preconnect(t);if(r&&typeof r.catch==="function")r.catch(()=>{return})}catch{}}import{appendFileSync as Ct}from"node:fs";import{randomUUID as Wr}from"node:crypto";var xt=!1;function zr(e){return`INPUT_${e.replace(/ /g,"_").toUpperCase()}`}function se(e){return e.replace(/%/g,"%25").replace(/\r/g,"%0D").replace(/\n/g,"%0A")}function At(e){return se(e).replace(/:/g,"%3A").replace(/,/g,"%2C")}function Lt(e,t,r){if(!e)return!1;if(r.includes(`
`)||r.includes("\r")){let n=`ghadelimiter_${Wr()}`;Ct(e,`${t}<<${n}
${r}
${n}
`,"utf8")}else Ct(e,`${t}=${r}
`,"utf8");return!0}function Ce(e,t){let r=process.env[zr(e)]??"";if(t?.trimWhitespace!==!1)r=r.trim();if(t?.required&&!r)throw Error(`Input required and not supplied: ${e}`);return r}function ue(e,t){if(!Lt(process.env.GITHUB_OUTPUT,e,t))process.stdout.write(`::set-output name=${At(e)}::${se(t)}
`)}function Tt(e,t){if(!Lt(process.env.GITHUB_STATE,e,t))process.stdout.write(`::save-state name=${At(e)}::${se(t)}
`)}function Rt(e){return process.env[`STATE_${e}`]??""}function xe(e){if(e)process.stdout.write(`::add-mask::${se(e)}
`)}function Nt(){return process.env.RUNNER_DEBUG==="1"}function F(e){process.stdout.write(`${e}
`)}function L(e){if(Nt())process.stdout.write(`${e}
`)}function Z(e){process.stdout.write(`::warning::${se(e)}
`)}function Ae(e){process.stdout.write(`::error::${se(e)}
`)}function Ot(e){xt=!0,Ae(e instanceof Error?e.message:e)}function Mt(){return xt}import{appendFileSync as Hr}from"node:fs";var te=!!process.env.FAST_CACHE_METRICS_FILE||process.env.FAST_CACHE_METRICS==="1"||process.env.RUNNER_DEBUG==="1",Je=[],ee={},Le={},Te=new Map,Ft=performance.now(),Bt=process.cpuUsage(),Q=Re(),fe;function Re(){try{return process.memoryUsage.rss()}catch{return 0}}function Ne(){return te}function Pt(){if(!te)return;Ft=performance.now(),Bt=process.cpuUsage(),Q=Re(),Te.clear(),Je.length=0;for(let e of Object.keys(ee))delete ee[e];fe??=setInterval(()=>{let e=Re();if(e>Q)Q=e},50),fe.unref?.()}function re(e){if(!te)return;Te.set(e,performance.now())}function ne(e,t){if(!te)return;let r=Te.get(e);if(r===void 0)return;Te.delete(e);let n=performance.now();if(Je.push({name:e,startMs:r,endMs:n,bytes:t?.bytes,meta:t?.meta}),t?.bytes!==void 0)ee[e]=(ee[e]??0)+t.bytes;if(t?.meta)Object.assign(Le,t.meta)}function P(e,t){if(te)ee[e]=(ee[e]??0)+t}function k(e,t){if(te)Le[e]=t}function Dt(){if(!te)return;let e=Re();if(e>Q)Q=e;let t=process.cpuUsage(Bt),r=performance.now()-Ft;try{let a=process.memoryUsage();Le.memoryEnd={heapUsed:a.heapUsed,heapTotal:a.heapTotal,external:a.external,arrayBuffers:a.arrayBuffers,rss:a.rss}}catch{}let n={};for(let a of Je){let o=(a.endMs??performance.now())-a.startMs;n[a.name]=(n[a.name]??0)+o}let i={wallMs:r,cpuUserMs:t.user/1e3,cpuSystemMs:t.system/1e3,peakRssBytes:Q,spans:n,bytes:{...ee},meta:{...Le}};if(fe)clearInterval(fe),fe=void 0;let s=process.env.FAST_CACHE_METRICS_FILE;if(s)Hr(s,`${JSON.stringify(i)}
`,"utf8");L(`[metrics] wall=${r.toFixed(1)}ms cpu=${(i.cpuUserMs+i.cpuSystemMs).toFixed(1)}ms rss=${Math.round(Q/1048576)}MiB`);for(let[a,o]of Object.entries(n).sort((c,u)=>u[1]-c[1]))L(`[metrics] ${a}=${o.toFixed(1)}ms`);return i}function $r(){let e=process.env.GITHUB_SERVER_URL;if(!e)return!1;let t=new URL(e).hostname.toLowerCase();return t!=="github.com"&&![".ghe.com",".localhost"].some((r)=>t.endsWith(r))}function he(){if($r())return"v1";return process.env.ACTIONS_CACHE_SERVICE_V2?"v2":"v1"}function Oe(){if(he()==="v2")return process.env.ACTIONS_RESULTS_URL||"";return process.env.ACTIONS_CACHE_URL||process.env.ACTIONS_RESULTS_URL||""}function Me(e=process.env,t=process.platform){return t==="linux"&&e.GITHUB_ACTIONS==="true"&&e.RUNNER_ENVIRONMENT==="github-hosted"}function It(e=process.env,t=process.platform){return t==="darwin"&&e.GITHUB_ACTIONS==="true"&&e.RUNNER_ENVIRONMENT==="github-hosted"}function Ut(e=process.env,t=process.platform){return t==="win32"&&e.GITHUB_ACTIONS==="true"&&e.RUNNER_ENVIRONMENT==="github-hosted"}function Wt(){if(he()==="v2")return!!process.env.ACTIONS_RESULTS_URL;return!!process.env.ACTIONS_CACHE_URL}var Vr=["none","read","write","write-only"];function Fe(){return(process.env.ACTIONS_CACHE_MODE||"").trim().toLowerCase()}function zt(e=Fe()){if(!Vr.includes(e))return!0;return e==="read"||e==="write"}function me(){let e=process.env.ACTIONS_RUNTIME_TOKEN;if(!e)throw Error("Unable to get the ACTIONS_RUNTIME_TOKEN env variable");return e}import*as Ye from"node:path";var Ht="1.0";var $t="github.actions.results.api.v1.CacheService",pe="@actions/cache-6.2.0",Vt=2,Kt=5e3,Yt="cache read denied:";class U extends Error{name="ValidationError"}class Xe extends Error{name="CacheReadDeniedError"}class N extends Error{name="HttpError";statusCode;constructor(e,t){super(e),this.statusCode=t}}class p extends Error{name="ArchiveError"}import{constants as Xi,createGunzip as Kr,createGzip as ji,createZstdCompress as Zi,createZstdDecompress as Yr,zstdCompressSync as Qi}from"node:zlib";function Gt(e){if(e.length>=4){if(e[0]===40&&e[1]===181&&e[2]===47&&e[3]===253)return"zstd";if(e[0]>=80&&e[0]<=95&&e[1]===42&&e[2]===77&&e[3]===24)return"zstd";if(e[0]===31&&e[1]===139)return"gzip"}return"tar"}function Be(e,t=!1){switch(e){case"zstd":return Yr({chunkSize:524288,readableHighWaterMark:524288,writableHighWaterMark:4194304});case"gzip":return Kr();case"tar":return}}function ge(e){return new Promise((t,r)=>{let n=!1,i=()=>{e.off("drain",a),e.off("error",o)},s=(c)=>{if(n)return;if(n=!0,i(),c)r(c);else t()},a=()=>s(),o=(c)=>s(c);if(e.once("drain",a),e.once("error",o),!e.writableNeedDrain){s();return}queueMicrotask(()=>{if(!e.writableNeedDrain)s()})})}import{spawnSync as dn}from"node:child_process";import{chmodSync as ln,closeSync as sr,constants as K,fchmodSync as ar,futimesSync as or,lstatSync as nt,mkdirSync as un,openSync as De,realpathSync as cr,unlinkSync as fn,utimesSync as hn,writeSync as dr,writevSync as mn}from"node:fs";import{link as pn,lstat as ae,lutimes as gn,mkdir as yn,open as it,realpath as st,symlink as wn,unlink as we}from"node:fs/promises";import{availableParallelism as bn,cpus as kn}from"node:os";import*as w from"node:path";var E=512,ns=20*E,is=Buffer.alloc(E);function ye(e,t,r){if(e[t]===0)return"";let n=t,i=t+r;while(n<i&&e[n]!==0)n++;return e.toString("utf8",t,n)}function B(e,t,r){if(e[t]&128){let a=(e[t]&64)!==0?-1:0;for(let o=t;o<t+r;o++){let c=o===t?e[o]&127:e[o];a=a*256+c}return a}let n=t+r;while(t<n&&(e[t]===0||e[t]===32))t++;while(n>t&&(e[n-1]===0||e[n-1]===32))n--;let i=0;for(let s=t;s<n;s++){let a=e[s]-48;if(a<0||a>7){let o=parseInt(e.toString("ascii",t,n),8);return Number.isNaN(o)?0:o}i=i*8+a}return i}function qt(e,t=0,r=!0){if(e.length<E)throw new p("Tar header is shorter than 512 bytes");if(r){let c=B(e,148,8),u=0,d=0;for(let l=0;l<E;l++){let g=l>=148&&l<156?32:e[l];u+=g,d+=g>127?g-256:g}if(c!==u&&c!==d)throw new p(`Tar header checksum mismatch at offset ${t}: expected ${c}, got ${u}`)}let n=ye(e,0,100),i=ye(e,345,155),s=i?`${i}/${n}`:n,a=String.fromCharCode(e[156]||48),o;switch(a){case"0":case"\x00":case"7":o="file";break;case"1":o="hardlink";break;case"2":o="symlink";break;case"3":o="char";break;case"4":o="block";break;case"5":o="dir";break;case"6":o="fifo";break;case"S":o="file";break;case"x":o="pax";break;case"g":o="globalPax";break;case"L":o="longname";break;case"K":o="longlink";break;default:throw new p(`Unsupported tar type flag '${a}' for entry ${s}`)}return{entry:{name:s,mode:B(e,100,8)&4095,uid:B(e,108,8),gid:B(e,116,8),size:B(e,124,12),mtime:B(e,136,12),type:o,linkname:ye(e,157,100),uname:ye(e,265,32),gname:ye(e,297,32),devmajor:B(e,329,8),devminor:B(e,337,8),sparse:a==="S"},headerOffset:t}}function Ze(e){if(e.length<E)return!1;for(let t=0;t<E;t++)if(e[t]!==0)return!1;return!0}function Qe(e){let t=new Map,r=0;while(r<e.length){let n=r;while(n<e.length&&e[n]!==32)n++;if(n>=e.length)break;let i=parseInt(e.toString("ascii",r,n),10);if(!Number.isFinite(i)||i<=0||r+i>e.length)throw new p("Malformed PAX extended header");let s=e.toString("utf8",n+1,r+i-1),a=s.indexOf("=");if(a>0)t.set(s.slice(0,a),s.slice(a+1));r+=i}return t}function Jt(e,t){let r=t.get("path");if(r!==void 0)e.name=r;let n=t.get("linkpath");if(n!==void 0)e.linkname=n;let i=t.get("size");if(i!==void 0){let d=Number(i);if(!Number.isFinite(d)||d<0)throw new p(`Invalid PAX size '${i}'`);e.size=d}let s=t.get("mtime");if(s!==void 0){let d=Number(s);if(Number.isFinite(d))e.mtime=d}let a=t.get("uid");if(a!==void 0)e.uid=Number(a)||0;let o=t.get("gid");if(o!==void 0)e.gid=Number(o)||0;let c=t.get("uname");if(c!==void 0)e.uname=c;let u=t.get("gname");if(u!==void 0)e.gname=u;if(t.has("GNU.sparse.size")||t.has("GNU.sparse.map")||t.has("GNU.sparse.major"))e.sparse=!0;return e}var Xt=Buffer.alloc(E*2);import{mkdtempSync as Jr,rmSync as Xr,writeFileSync as jr}from"node:fs";import{createRequire as Zr}from"node:module";import{tmpdir as Qr}from"node:os";import{join as Zt}from"node:path";import{Worker as en}from"node:worker_threads";var et=`// Linux x86-64 ABI. Compiled in memory by Bun's bundled TCC; no system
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
`;var tn=Zr(import.meta.url),rn=`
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
`,Qt=16,er=16,nn=1,sn=2,tt=2147483647;function Pe(e,t){if(!Number.isSafeInteger(e)||e<0||e>tt-(t-1))throw Error("write batch too large");return e+t-1&~(t-1)}function tr(e){return Number.isInteger(e)&&e>=0&&e<=4294967295}function rr(){if(process.platform!=="linux"||process.arch!=="x64"||typeof Bun>"u")return;let e;try{let{cc:t}=tn("bun:ffi");e=Jr(Zt(Qr(),"fast-cache-"));let r=Zt(e,"write.c");return jr(r,et,{flag:"wx"}),t({source:r,symbols:{writeBatch:{args:["ptr","i32"],returns:"i32"}}})}catch{return}finally{if(e)Xr(e,{recursive:!0,force:!0})}}function nr(e,t){let r=ir(t),n=Buffer.from(r),i=new DataView(r),s;try{s=e.symbols.writeBatch(n,r.byteLength)}catch{s=void 0}return{buffer:n,dataOffset:i.getUint32(4,!0),results:new Int32Array(r,i.getUint32(8,!0),t.length),status:s}}function ir(e){let t=e.length,r=0,n=0,i=0;for(let h of e){if(h.path.includes("\x00"))throw Error("write path contains NUL");if(!Number.isSafeInteger(h.size)||h.size<0||h.size>tt)throw Error("invalid write job size");if(!Number.isInteger(h.mode)||h.mode<0||h.mode>65535)throw Error("invalid write job mode");let y=0;for(let f of h.chunks)if(y+=f.length,!Number.isSafeInteger(y)||y>h.size)throw Error("write job chunk size mismatch");if(y!==h.size)throw Error("write job chunk size mismatch");if(r+=Buffer.byteLength(h.path)+1,n+=h.size,n>tt)throw Error("write batch too large");if(!tr(h.mtime))i++}let s=Qt+t*er,a=Pe(s+r,8),o=Pe(a+n,4),c=Pe(o+t*4,8),u=new ArrayBuffer(Pe(c+i*8,8)),d=new DataView(u),l=new Uint8Array(u),g=Buffer.from(u);d.setUint32(0,t,!0),d.setUint32(4,a,!0),d.setUint32(8,o,!0);let m=s,v=a,S=c;for(let h=0;h<t;h++){let y=e[h],f=Qt+h*er,_=Buffer.byteLength(y.path),A=tr(y.mtime);if(g.write(y.path,m,_,"utf8"),l[m+_]=0,d.setUint32(f,m,!0),d.setUint32(f+4,y.size,!0),d.setUint16(f+8,y.mode,!0),A)d.setUint16(f+10,y.size>0?nn:0,!0),d.setUint32(f+12,y.mtime,!0);else d.setUint16(f+10,sn,!0),d.setUint32(f+12,S,!0),d.setFloat64(S,y.mtime,!0),S+=8;m+=_+1;for(let j of y.chunks)l.set(j,v),v+=j.length;y.chunks.length=0}return u}var an=1048576,on=67108864,cn=256;class rt{workers=[];queue=[];batchSize;maxPending;maxPendingBytes;capacityWaiters=[];pending=0;pendingBytes=0;closed=!1;diag;constructor(e,t={}){let r=t.wide===!0,n=Math.max(1,e);if(this.diag=process.env.FAST_CACHE_WRITE_DIAG==="1"?{workers:n,batchSize:0,enqueuedJobs:0,queueDepthMax:0,pendingMax:0,capacityWaits:0,capacityWaitMs:0,dispatchBatches:0,workerBatchCount:0,workerBatchMs:0,workerBatchMaxMs:0,workerFiles:0,workerJsFiles:0,workerNativeFiles:0,workerOverwrites:0,workerUnlinks:0,workerChmods:0,workerFutimens:0,workerCreateMs:0,workerWriteMs:0,workerMetaMs:0,workerCloseMs:0,postMessageMs:0,closeWaitMs:0}:void 0,this.batchSize=Math.max(1,t.batchSize??(r?cn:process.platform==="linux"?64:32)),this.maxPending=Math.max(1,t.maxPending??(r?1024:256)),this.maxPendingBytes=r?on:Number.POSITIVE_INFINITY,this.diag)this.diag.batchSize=this.batchSize;for(let i=0;i<n;i++)try{let s=process.env.FAST_CACHE_NATIVE_WRITE,a=new en(rn,{eval:!0,workerData:typeof Bun>"u"?void 0:process.platform==="linux"&&process.arch==="x64"?s==="0"?void 0:et:process.platform==="darwin"&&s==="1"?jt:void 0}),o={worker:a,busy:!1,dead:!1,jobs:[]};a.on("message",(u)=>{if(this.diag){if(o.dispatchStartedAt!==void 0){let g=performance.now()-o.dispatchStartedAt;this.diag.workerBatchCount++,this.diag.workerBatchMs+=g,this.diag.workerBatchMaxMs=Math.max(this.diag.workerBatchMaxMs,g),o.dispatchStartedAt=void 0}let l=u.__diag;if(l)this.diag.workerFiles+=l.files??0,this.diag.workerJsFiles+=l.jsFiles??0,this.diag.workerNativeFiles+=l.nativeFiles??0,this.diag.workerOverwrites+=l.overwrites??0,this.diag.workerUnlinks+=l.unlinks??0,this.diag.workerChmods+=l.chmods??0,this.diag.workerFutimens+=l.futimens??0,this.diag.workerCreateMs+=l.createMs??0,this.diag.workerWriteMs+=l.writeMs??0,this.diag.workerMetaMs+=l.metaMs??0,this.diag.workerCloseMs+=l.closeMs??0}let d=o.jobs;o.jobs=[],o.busy=!1;for(let l=0;l<d.length;l++){let g=u[l];d[l].onDone(g===void 0?void 0:Error(g)),this.pending--,this.pendingBytes-=d[l].job.size}this.wakeCapacity(),this.dispatch()});let c=(u)=>{o.dead=!0;for(let d of o.jobs)d.onDone(u),this.pending--,this.pendingBytes-=d.job.size;if(o.jobs=[],o.busy=!1,!this.available)this.failQueued(u);this.wakeCapacity(),this.dispatch()};a.on("error",c),a.on("exit",()=>c(Error("write worker exited"))),this.workers.push(o)}catch{break}}get available(){return!this.closed&&this.workers.some((e)=>!e.dead)}enqueue(e,t){if(!this.available){t(Error("write pool unavailable"));return}if(!this.hasCapacity(e.size))return this.waitForCapacity(e,t);if(this.pending++,this.pendingBytes+=e.size,this.queue.push({job:e,onDone:t}),this.diag)this.diag.enqueuedJobs++,this.diag.queueDepthMax=Math.max(this.diag.queueDepthMax,this.queue.length),this.diag.pendingMax=Math.max(this.diag.pendingMax,this.pending);this.dispatch()}hasCapacity(e){if(this.pending>=this.maxPending)return!1;return this.pending===0||this.pendingBytes+e<=this.maxPendingBytes}async waitForCapacity(e,t){while(this.available&&!this.hasCapacity(e.size))if(this.diag){let r=performance.now();this.diag.capacityWaits++,await new Promise((n)=>this.capacityWaiters.push({size:e.size,resolve:n})),this.diag.capacityWaitMs+=performance.now()-r}else await new Promise((r)=>this.capacityWaiters.push({size:e.size,resolve:r}));return this.enqueue(e,t)}wakeCapacity(){while(this.capacityWaiters.length>0&&this.hasCapacity(this.capacityWaiters[0].size))this.capacityWaiters.shift().resolve()}dispatch(){if(this.closed)return;for(let e of this.workers){if(e.busy||e.dead)continue;if(this.queue.length===0)return;let t=Math.min(this.batchSize,this.queue.length),r=0;for(let i=0;i<t;i++){let s=this.queue[i].job.size;if(i&&r+s>an){t=i;break}r+=s}if(process.platform==="linux"&&t<this.queue.length){let i=this.queue[t].job.path,s=i.slice(0,i.lastIndexOf("/")+1),a=t;while(a>t/2&&this.queue[a-1].job.path.startsWith(s))a--;if(a>t/2)t=a}let n=this.queue.splice(0,t);if(e.busy=!0,e.jobs=n,this.diag)this.diag.dispatchBatches++,e.dispatchStartedAt=performance.now();try{let i=ir(n.map((s)=>s.job));if(this.diag){let s=performance.now();e.worker.postMessage(i,[i]),this.diag.postMessageMs+=performance.now()-s}else e.worker.postMessage(i,[i])}catch(i){if(this.diag)e.dispatchStartedAt=void 0;e.busy=!1,e.jobs=[];for(let s of n)s.onDone(i),this.pending--,this.pendingBytes-=s.job.size;this.wakeCapacity()}}}failQueued(e){for(let t of this.queue.splice(0))t.onDone(e),this.pending--,this.pendingBytes-=t.job.size}diagnostics(){return this.diag?{...this.diag}:void 0}async close(){let e=this.diag?performance.now():0;if(this.closed=!0,this.failQueued(Error("write pool closed")),this.wakeCapacity(),await Promise.allSettled(this.workers.map((t)=>t.worker.terminate())),this.diag)this.diag.closeWaitMs=performance.now()-e;this.workers.length=0}}var at=new Map,lr=!1;function ot(e){if(!lr)lr=!0,process.on("exit",()=>{for(let[n,i]of at)process.stderr.write(`leaked FileHandle fd=${n}
${i}
`)});let t=e.fd;at.set(t,Error(`opened fd ${t}`).stack??"");let r=e.close.bind(e);return e.close=async()=>(at.delete(t),r()),e}var En=16777216,Ie=Promise.resolve(),ur=64,vn=128,fr=4e4,Sn=1048576,Ue=4194304,_n=4194304,Cn=/(?:^|\/)\.{1,2}(?:\/|$)|^\/|\/\/|\/$|\0/,ct=K.O_NOFOLLOW??0,xn=8,An="/usr/bin/chattr";function Ln(e,t){if(process.platform!=="linux")return{status:null,error:Error("chattr is only available on Linux")};let r=dn(e,t,{stdio:"ignore",windowsHide:!0});return{status:r.status,error:r.error}}function be(){return process.platform==="win32"}function Tn(e){let t=e.replace(/\//g,"\\");if(/^(\\\\[?.]\\)/.test(t)||t.includes("\\\\.\\"))return"Unsafe Windows device path";let r=t.split("\\");for(let n=0;n<r.length;n++){let i=r[n];if(!i||i==="."||i==="..")continue;if(i.endsWith(".")||i.endsWith(" "))return"Unsafe Windows path component";let s=n===0&&/^[a-zA-Z]:$/.test(i);if(!s&&i.includes(":"))return"Unsafe Windows path component";if(s)continue;let a=i.split(".")[0].toLowerCase();if(/^(con|prn|aux|nul|com[1-9]|lpt[1-9])$/.test(a))return"Reserved Windows device name"}return}function Rn(e){let t=w.resolve(e);if(be())t=t.toLowerCase();return t}function D(e,t){let r=e,n=t;if(be())r=r.toLowerCase(),n=n.toLowerCase();if(r===n)return!0;let i=n.endsWith(w.sep)?n:`${n}${w.sep}`;return r.startsWith(i)}class dt{destination;allowedRoots;concurrency;maxBuffered;umask;signal;onEntry;onWarning;deferDirectoryMetadata;blockedSymlinks;fastTar;onDeferredHardlink;state="header";remainder=Buffer.alloc(0);parsedBytes=0;currentFile;remainingData=0;remainingPadding=0;fileWritten=0;meta;pendingPax;globalPax=new Map;pendingLongName;pendingLongLink;activeFiles=0;pendingFiles=0;completedFiles=0;gcEvery=Math.max(0,parseInt(process.env.FAST_CACHE_GC_EVERY??"10000",10));bufferedBytes=0;slotWaiters=[];bufferWaiters=[];drainWaiters=[];firstError;dirSafe=new Set;lastDir="";lastDirSync="";dirPromises=new Map;symlinkParents=new Set;canonicalRootsPromise;canonicalRootsSyncCache;syncLimit;writeWorkers;writeWorkersAuto;wide=!1;archiveBytes;smallFiles=0;writePool;pendingHardlinks=[];openHandles=0;dirMeta=new Map;inlineJobs=[];inlineNative;inlineNativeChecked=!1;inlineFiles=0;inlineBytes=0;inlineHostCache;noatimeRoots;noatimeSpawn;onDirectoryCreated;noatimeCalls=0;noatimeWarned=!1;stats={entries:0,files:0,directories:0,symlinks:0,hardlinks:0,skipped:0,fileBytes:0,maxBufferedBytes:0,maxActiveFiles:0,inlineNativeFiles:0,noatimeRoots:0};constructor(e){this.destination=w.resolve(e.destination);let t=[this.destination,...e.allowedRoots??[]].map(Rn);this.allowedRoots=[...new Set(t)],this.concurrency=Math.max(1,e.concurrency??64),this.maxBuffered=Math.max(1048576,e.maxBufferedBytes??134217728),this.umask=e.umask??process.umask(),this.signal=e.signal,this.onEntry=e.onEntry,this.onWarning=e.onWarning,this.deferDirectoryMetadata=e.deferDirectoryMetadata===!0,this.blockedSymlinks=(e.blockedSymlinks??[]).map((o)=>w.isAbsolute(o)?w.normalize(o):w.resolve(this.destination,o)),this.fastTar=e.fastTar===!0,this.onDeferredHardlink=e.onDeferredHardlink;let r=e.noatimeRoots;this.noatimeRoots=r&&r.length>0?new Set(r.map((o)=>w.resolve(o))):void 0,this.noatimeSpawn=e.noatimeSpawn??Ln,this.onDirectoryCreated=e.onDirectoryCreated;let n=process.platform==="win32"?4:process.platform==="darwin"?4:process.platform==="linux"?2:0,i=process.env.FAST_CACHE_WRITE_WORKERS;this.writeWorkersAuto=i===void 0||i==="auto";let s=Math.max(0,parseInt(i&&i!=="auto"?i:String(n),10));this.writeWorkers=s;let a=process.env.FAST_CACHE_SYNC_EXTRACT_LIMIT;this.syncLimit=a!==void 0?Math.max(0,parseInt(a,10)):s>0?262144:0}checkAllowedResolved(e,t){if(e.includes("\x00"))throw new p(`Tar entry contains a NUL byte: ${JSON.stringify(t)}`);if(be()){if(/^[a-zA-Z]:/.test(t)||t.startsWith("//")||t.startsWith("\\\\")){if(!this.allowedRoots.some((r)=>D(e,r)))throw new p(`Tar entry escapes allowed roots: ${t}`)}}if(!this.allowedRoots.some((r)=>D(e,r)))throw new p(`Tar entry escapes allowed roots: ${t}`)}resolveEntryTarget(e){if(!e)throw new p("Tar entry has an empty name");if(be()){let r=Tn(e);if(r)throw new p(`${r}: ${e}`)}let t;if(w.sep==="/"&&this.destination!=="/"&&!Cn.test(e))t=`${this.destination}/${e}`;else{let r=be()?e.replace(/\//g,"\\"):e;t=w.isAbsolute(r)?w.normalize(r):w.resolve(this.destination,r),this.checkAllowedResolved(t,e)}for(let r of this.blockedSymlinks)if(t!==r&&D(t,r))throw new p(`Tar entry is below an archive symlink: ${e}`);return t}isBoundaryOrAncestor(e){if(D(this.destination,e))return!0;for(let t of this.allowedRoots)if(D(t,e))return!0;return!1}get openFileHandles(){return this.openHandles}writePoolDiagnostics(){return this.writePool?.diagnostics()}setFastTar(e){this.fastTar=e,this.refreshWide()}setArchiveBytes(e){this.archiveBytes=e,this.refreshWide()}adaptiveLargeFramed(){return this.writeWorkersAuto&&this.fastTar&&this.archiveBytes!==void 0&&this.archiveBytes>=_n&&process.platform==="linux"&&process.arch==="x64"&&typeof Bun<"u"&&bn()>=4}refreshWide(){this.wide=this.adaptiveLargeFramed()}workerCount(){if(!this.adaptiveLargeFramed())return this.writeWorkers;return Math.max(this.writeWorkers,4)}canonicalRoots(){return this.canonicalRootsPromise??=(async()=>{let e=[];for(let t of this.allowedRoots)try{e.push(await st(t))}catch{e.push(t)}return e})(),this.canonicalRootsPromise}canonicalRootsSync(){if(!this.canonicalRootsSyncCache){let e=[];for(let t of this.allowedRoots)try{e.push(cr(t))}catch{e.push(t)}this.canonicalRootsSyncCache=e}return this.canonicalRootsSyncCache}ensureParentSync(e){if(!this.wide||w.sep!=="/"){this.ensureDirSync(w.dirname(e));return}let t=e.lastIndexOf("/");if(t<=0){this.ensureDirSync(w.dirname(e));return}let r=e.slice(0,t);if(this.hasSymlinkAncestor(r))throw new p(`Refusing to write through archive-created symlink: ${r}`);if(r===this.lastDirSync)return;if(this.dirSafe.has(r)){this.lastDirSync=r;return}this.ensureDirSync(r)}hasSymlinkAncestor(e){if(this.symlinkParents.size===0)return!1;for(let t of this.symlinkParents)if(D(e,t))return!0;return!1}invalidateDirectoryState(e){let t=w.resolve(e),r=(n)=>{let i=w.resolve(n);return i===t||D(i,t)};for(let n of[...this.dirSafe])if(r(n))this.dirSafe.delete(n);if(this.lastDirSync&&r(this.lastDirSync))this.lastDirSync="";if(this.lastDir&&r(this.lastDir))this.lastDir="";for(let n of[...this.dirPromises.keys()])if(r(n))this.dirPromises.delete(n);for(let n of[...this.dirMeta.keys()])if(r(n))this.dirMeta.delete(n)}async drainPendingFiles(){this.flushInline();while(this.pendingFiles>0)await new Promise((e)=>this.drainWaiters.push(e))}maybeApplyNoatime(e){if(!this.noatimeRoots?.has(e))return;if(this.noatimeCalls>=xn)return;this.noatimeCalls++;let t;try{t=this.noatimeSpawn(An,["+A",e])}catch(r){t={status:null,error:r}}if(t.error||t.status!==0){if(!this.noatimeWarned){this.noatimeWarned=!0;let r=t.error?.message??`chattr exited with ${t.status}`;this.onWarning?.(`Could not set no-atime on ${e}: ${r}`)}return}this.stats.noatimeRoots++}notifyDirectoryCreated(e){if(!this.onDirectoryCreated)return;try{this.onDirectoryCreated(e)}catch{}}ensureDirSync(e){if(e===this.lastDirSync&&!this.hasSymlinkAncestor(w.resolve(e)))return;let t=w.resolve(e);if(t===w.parse(t).root){this.dirSafe.add(t),this.lastDirSync=e;return}if(this.hasSymlinkAncestor(t))throw new p(`Refusing to write through archive-created symlink: ${t}`);if(this.dirSafe.has(t)){this.lastDirSync=e;return}let r=w.dirname(t);if(r!==t)this.ensureDirSync(r);try{un(t),this.dirSafe.add(t),this.lastDirSync=e,this.maybeApplyNoatime(t),this.notifyDirectoryCreated(t);return}catch(i){if(i.code!=="EEXIST")throw i}let n=nt(t);if(n.isSymbolicLink()){if(!this.isBoundaryOrAncestor(t)){let i=cr(t);if(!this.canonicalRootsSync().some((s)=>D(i,s)))throw new p(`Directory symlink points outside allowed roots: ${t}`)}}else if(!n.isDirectory())throw new p(`Expected a directory at ${t}`);this.dirSafe.add(t),this.lastDirSync=e}async ensureDir(e){if(e===this.lastDir&&!this.hasSymlinkAncestor(w.resolve(e)))return;let t=w.resolve(e);if(t===w.parse(t).root){this.dirSafe.add(t),this.lastDir=e;return}if(this.hasSymlinkAncestor(t))throw new p(`Refusing to write through archive-created symlink: ${t}`);if(this.dirSafe.has(t)){this.lastDir=e;return}let r=this.dirPromises.get(t);if(r)return r;let n=w.dirname(t),i=(async()=>{if(n!==t)await this.ensureDir(n);try{await yn(t),this.dirSafe.add(t),this.lastDir=e,this.maybeApplyNoatime(t),this.notifyDirectoryCreated(t);return}catch(a){if(a.code!=="EEXIST")throw a}let s=await ae(t);if(s.isSymbolicLink()){if(!this.isBoundaryOrAncestor(t)){let a=await st(t);if(!(await this.canonicalRoots()).some((c)=>D(a,c)))throw new p(`Directory symlink points outside allowed roots: ${t}`)}}else if(!s.isDirectory())throw new p(`Expected a directory at ${t}`);this.dirSafe.add(t),this.lastDir=e})();this.dirPromises.set(t,i);try{await i}finally{this.dirPromises.delete(t)}}async acquireSlot(){while(this.activeFiles>=this.concurrency)await new Promise((e)=>this.slotWaiters.push(e));if(this.activeFiles++,this.activeFiles>this.stats.maxActiveFiles)this.stats.maxActiveFiles=this.activeFiles}releaseSlot(){this.activeFiles--,this.slotWaiters.shift()?.()}async throttle(){while(this.bufferedBytes>this.maxBuffered)await new Promise((e)=>this.bufferWaiters.push(e))}notifyWrite(e){if(this.bufferedBytes-=e,this.bufferedBytes>this.stats.maxBufferedBytes)this.stats.maxBufferedBytes=this.bufferedBytes;if(this.bufferedBytes<=this.maxBuffered){let t=this.bufferWaiters.splice(0);for(let r of t)r()}}fail(e){if(!this.firstError)this.firstError=e}pendingFileDone(){if(this.pendingFiles--,this.completedFiles++,this.gcEvery>0&&this.completedFiles%this.gcEvery===0&&typeof globalThis.Bun?.gc==="function")globalThis.Bun.gc(!0);if(this.pendingFiles===0){let e=this.drainWaiters.splice(0);for(let t of e)t()}}startFile(e,t){let r=(e.mode||420)&~this.umask,n={target:t,mode:r,mtime:e.mtime,size:e.size,chunks:[],buffered:0,written:0,needsChmod:!1,done:!1,sync:!1,ready:Ie,flushing:Ie};this.currentFile=n,this.fileWritten=0,this.remainingData=e.size,this.remainingPadding=(E-e.size%E)%E,this.pendingFiles++;let i=this.syncLimit>0&&e.size<=this.syncLimit;if(n.sync=i,i)return;let s=(async()=>{await this.ensureDir(w.dirname(t)),await this.acquireSlot();let a=K.O_WRONLY|K.O_CREAT|K.O_EXCL|ct;try{try{n.handle=ot(await it(t,a,r)),this.openHandles++}catch(o){let c=o.code;if(c==="EEXIST"||c==="ELOOP"){let u=await ae(t).catch(()=>{return});if(u?.isDirectory()&&!u.isSymbolicLink())throw new p(`Cannot replace directory with file: ${t}`);if(u)await we(t),this.invalidateDirectoryState(t),n.handle=ot(await it(t,a,r)),this.openHandles++;else n.handle=ot(await it(t,a,r)),this.openHandles++}else throw o}if((r&3584)!==0)n.needsChmod=!0}catch(o){throw this.fail(o),this.releaseSlot(),this.pendingFileDone(),o}})();n.ready=s,s.catch(()=>{})}async flushJob(e){if(e.chunks.length===0)return;if(await e.ready,!e.handle)throw new p(`Failed to open ${e.target}`);let t=e.chunks;e.chunks=[];let r=e.buffered;e.buffered=0;try{if(t.length===1){let n=t[0];await e.handle.write(n,0,n.byteLength,null)}else{let n=e.handle;if(typeof n.writev==="function")await n.writev(t);else for(let i of t)await e.handle.write(i,0,i.byteLength,null)}}finally{this.notifyWrite(r)}}writeData(e){let t=this.currentFile;if(!t)throw new p("Tar data appeared without a file header");if(t.sync){t.chunks.push(e),t.buffered+=e.byteLength,t.written+=e.byteLength;return}return this.writeDataAsync(t,e)}async writeDataAsync(e,t){if(e.chunks.push(t),e.buffered+=t.byteLength,e.written+=t.byteLength,this.bufferedBytes+=t.byteLength,this.bufferedBytes>this.stats.maxBufferedBytes)this.stats.maxBufferedBytes=this.bufferedBytes;if(e.buffered>=4194304)e.flushing=e.flushing.then(()=>this.flushJob(e)),await e.flushing;if(this.bufferedBytes>this.maxBuffered)await this.throttle()}endFileData(){let e=this.currentFile;if(!e)return;if(this.currentFile=void 0,e.sync){if(e.written!==e.size){this.fail(new p(`Truncated data for ${e.target}: expected ${e.size}, got ${e.written}`)),this.pendingFileDone();return}if(this.writePool?.available){e.done=!0;try{return this.ensureParentSync(e.target),this.writePool.enqueue({path:e.target,chunks:e.chunks,size:e.size,mode:e.mode,mtime:e.mtime},this.workerDone)?.catch(this.workerDone)}catch(r){this.fail(r),this.pendingFileDone()}return}try{this.finishSyncFile(e)}catch(r){this.fail(r)}finally{this.pendingFileDone()}return}let t=(async()=>{await e.ready;try{if(await e.flushing,await this.flushJob(e),e.written!==e.size)throw new p(`Truncated data for ${e.target}: expected ${e.size}, got ${e.written}`);if(e.handle){if(e.needsChmod)await e.handle.chmod(e.mode);let r=e.mtime<0?new Date(e.mtime*1e3):e.mtime;await e.handle.utimes(r,r)}}finally{if(e.handle){let r=e.handle;e.handle=void 0,await r.close().catch(()=>{return}),this.openHandles--}}})().catch((r)=>{this.fail(r)}).finally(()=>{this.releaseSlot(),this.pendingFileDone()})}workerDone=(e)=>{if(e)this.fail(e);this.pendingFileDone()};finishSyncFile(e){if(e.done)return;if(e.done=!0,e.written!==e.size)throw new p(`Truncated data for ${e.target}: expected ${e.size}, got ${e.written}`);this.ensureParentSync(e.target);let t=K.O_WRONLY|K.O_CREAT|K.O_EXCL|ct,r,n=!1;try{try{r=De(e.target,t,e.mode)}catch(i){let s=i.code;if(s!=="EEXIST"&&s!=="ELOOP")throw i;let a=(()=>{try{return nt(e.target)}catch{return}})();if(a?.isDirectory()&&!a.isSymbolicLink())throw new p(`Cannot replace directory with file: ${e.target}`);if(a)fn(e.target),this.invalidateDirectoryState(e.target),r=De(e.target,t,e.mode);else r=De(e.target,t,e.mode)}if((e.mode&3584)!==0)n=!0;try{if(e.chunks.length===1)dr(r,e.chunks[0]);else if(e.chunks.length>1)try{mn(r,e.chunks)}catch(s){let a=s.code;if(a!=="ENOSYS"&&a!=="EINVAL"&&a!=="ENOTSUP")throw s;for(let o of e.chunks)dr(r,o)}if(n)ar(r,e.mode);let i=e.mtime<0?new Date(e.mtime*1e3):e.mtime;or(r,i,i)}finally{sr(r)}}catch(i){throw i}}inlineHost(){if(this.inlineHostCache===void 0)this.inlineHostCache=process.platform==="linux"&&process.arch==="x64"&&typeof Bun<"u"&&/intel/i.test(kn()[0]?.model??"");return this.inlineHostCache}inlineEligible(){if(!this.fastTar||this.inlineFiles>=fr)return!1;let e=this.archiveBytes;if(e===void 0||e<=0||e>Sn)return!1;if(!this.writeWorkersAuto||this.syncLimit<=0)return!1;return this.inlineHost()}inlineNativeReady(){if(!this.inlineNativeChecked)this.inlineNativeChecked=!0,this.inlineNative=rr();return this.inlineNative!==void 0}inlineEntry(e){return!this.onEntry&&e<=Ue&&this.inlineEligible()&&this.inlineNativeReady()}enqueueInline(e){if(this.inlineBytes>0&&this.inlineBytes+e.size>Ue)this.flushInline();if(this.inlineJobs.push(e),this.inlineBytes+=e.size,this.inlineFiles++,this.inlineBytes>=Ue||this.inlineJobs.length>=vn||this.inlineFiles>=fr)this.flushInline()}finishInlineJob(e,t){this.finishSyncFile({target:e.path,mode:e.mode,mtime:e.mtime,size:e.size,chunks:[t],buffered:t.byteLength,written:e.size,needsChmod:!1,done:!1,sync:!0,ready:Ie,flushing:Ie})}flushInline(){let e=this.inlineJobs;if(e.length===0)return;this.inlineJobs=[],this.inlineBytes=0;let t;try{t=nr(this.inlineNative,e)}catch(n){for(let i=0;i<e.length;i++)this.fail(n),this.pendingFileDone();return}if(t.status!==void 0&&t.status<0){let n=Error(`Invalid write batch layout (${t.status})`);for(let i=0;i<e.length;i++)this.fail(n),this.pendingFileDone();return}let r=t.dataOffset;for(let n=0;n<e.length;n++){let i=e[n],s=t.buffer.subarray(r,r+i.size);r+=i.size;let a=t.status===void 0?1:t.results[n];if(a===0){this.stats.inlineNativeFiles++,this.pendingFileDone();continue}if(a<0){this.fail(Error(`Cannot write ${i.path} (errno ${-a})`)),this.pendingFileDone();continue}try{this.finishInlineJob(i,s)}catch(o){this.fail(o)}this.pendingFileDone()}}async handleDirectory(e,t){if(this.syncLimit>0)this.ensureDirSync(t);else await this.ensureDir(t);if(this.stats.directories++,!this.deferDirectoryMetadata)this.dirMeta.set(t,{mode:e.mode,mtime:e.mtime})}async handleSymlink(e,t){if(await this.ensureDir(w.dirname(t)),await this.drainPendingFiles(),this.isBoundaryOrAncestor(t))throw new p(`Cannot replace a trusted path boundary with symlink: ${t}`);try{let r=await ae(t);if(r.isDirectory()&&!r.isSymbolicLink())throw new p(`Cannot replace directory with symlink: ${t}`);await we(t),this.invalidateDirectoryState(t)}catch(r){if(r.code!=="ENOENT")throw r}await wn(e.linkname,t);try{await gn(t,e.mtime,e.mtime)}catch(r){let n=r.code;if(n!=="ENOSYS"&&n!=="EPERM"&&n!=="ENOTSUP")throw r}this.invalidateDirectoryState(t),this.symlinkParents.add(t),this.stats.symlinks++}async handleHardlink(e,t){let r=this.resolveEntryTarget(e.linkname);await this.ensureDir(w.dirname(t)),this.pendingHardlinks.push({target:t,linkTarget:r}),this.stats.hardlinks++}async handleEntry(e){if(this.stats.entries++,this.onEntry?.(e),!this.fastTar&&e.sparse)throw new p(`Sparse tar entries are not supported: ${e.name}`);if(e.type==="pax"||e.type==="globalPax"||e.type==="longname"||e.type==="longlink")return;let t;try{t=this.resolveEntryTarget(e.name)}catch(r){throw r}switch(e.type){case"dir":await this.handleDirectory(e,t);return;case"symlink":await this.handleSymlink(e,t);return;case"hardlink":await this.handleHardlink(e,t);return;case"fifo":case"char":case"block":this.stats.skipped++,this.onWarning?.(`Skipping special file in cache archive: ${e.name}`);return;case"file":this.startFile(e,t),this.stats.files++;return}}beginMeta(e){if(e.size>En)throw new p(`Tar metadata entry is too large (${e.size} bytes)`);if(this.meta={entry:e,remaining:e.size,padding:(E-e.size%E)%E,chunks:[],collected:0},this.state=e.size===0?"header":"meta",e.size===0)this.applyMeta()}applyMeta(){let e=this.meta;if(!e)return;this.meta=void 0;let t=Buffer.concat(e.chunks,e.collected);switch(e.entry.type){case"globalPax":{for(let[r,n]of Qe(t))this.globalPax.set(r,n);break}case"pax":{let r=new Map(this.globalPax);for(let[n,i]of Qe(t))r.set(n,i);this.pendingPax=r;break}case"longname":this.pendingLongName=t.toString("utf8").replace(/\0.*$/s,"");break;case"longlink":this.pendingLongLink=t.toString("utf8").replace(/\0.*$/s,"");break}}consumeMeta(e){let t=this.meta,r=Math.min(t.remaining,e.byteLength);if(r>0)t.chunks.push(Buffer.from(e.subarray(0,r))),t.collected+=r,t.remaining-=r;if(t.remaining===0)this.applyMeta(),this.remainingPadding=(E-t.collected%E)%E,this.state=this.remainingPadding>0?"padding":"header"}beginEntryFromHeader(e,t){let n=qt(e,this.parsedBytes-E,!this.fastTar).entry;if(this.fastTar){if(n.type==="globalPax"||n.type==="longname"||n.type==="longlink")throw new p(`Fast archive contains unsupported metadata entry: ${n.type}`)}if(n.type==="pax"||n.type==="globalPax"||n.type==="longname"||n.type==="longlink"){this.beginMeta(n);return}if(this.pendingLongName!==void 0)n.name=this.pendingLongName;if(this.pendingLongLink!==void 0)n.linkname=this.pendingLongLink;if(this.pendingPax)n=Jt(n,this.pendingPax);if(this.pendingLongName=void 0,this.pendingLongLink=void 0,this.pendingPax=void 0,!this.fastTar&&n.type==="file"&&n.sparse)throw new p(`Sparse tar entries are not supported: ${n.name}`);if(this.remainingData=n.size,this.fileWritten=0,this.remainingPadding=(E-n.size%E)%E,n.type==="file"){this.startFile(n,this.resolveEntryTarget(n.name));let i=t-n.size-this.remainingPadding;if(!this.inlineEntry(n.size)&&!this.writePool&&this.writeWorkers>0&&this.currentFile?.sync&&(this.fastTar||++this.smallFiles>ur||i>ur*1024))this.writePool=new rt(this.workerCount(),this.wide?{wide:!0}:void 0);if(this.stats.entries++,this.onEntry?.(n),this.stats.files++,this.state=n.size>0?"data":"padding",n.size===0)return this.endFileData()}else return this.state="padding",this.handleEntry(n)}async write(e){if(this.firstError)throw this.firstError;if(this.state==="done")return;this.signal?.throwIfAborted();try{let t=Buffer.isBuffer(e)?e:Buffer.from(e.buffer,e.byteOffset,e.byteLength),r=0;if(this.remainder.length>0){let n=E-this.remainder.length;if(t.length<n){this.remainder=Buffer.concat([this.remainder,t]);return}let i=Buffer.concat([this.remainder,t.subarray(0,n)]);if(this.remainder=Buffer.alloc(0),r=n,this.parsedBytes+=E,Ze(i)){this.state="done";return}if(this.inlineJobs.length>0)this.flushInline();let s=this.beginEntryFromHeader(i,t.length-r);if(s)await s}while(r<t.length){if(this.firstError)throw this.firstError;switch(this.state){case"header":{if(t.length-r<E){this.remainder=Buffer.from(t.subarray(r)),r=t.length;break}let i=!this.onEntry&&this.inlineEligible()&&this.inlineNativeReady();if(this.fastTar&&!this.onEntry&&!this.pendingPax&&(i||this.writePool?.available)&&t[r+156]===48&&!t[r+345]){let o=B(t,r+124,12),c=r+E+Math.ceil(o/E)*E,u=i&&o<=Ue;if(o>=0&&o<=this.syncLimit&&c<=t.length&&(u||this.writePool?.available)){let d=t.indexOf(0,r),l=t.toString("utf8",r,d<0?r+100:Math.min(r+100,d)),g=this.resolveEntryTarget(l);this.ensureParentSync(g);let m=B(t,r+100,8)&4095||420,v=B(t,r+136,12),S=t.subarray(r+E,r+E+o);if(this.stats.entries++,this.stats.files++,this.stats.fileBytes+=o,this.parsedBytes+=E,this.pendingFiles++,r=c,u){this.enqueueInline({path:g,chunks:[S],size:o,mode:m&~this.umask,mtime:v});break}let h=this.writePool.enqueue({path:g,chunks:[S],size:o,mode:m&~this.umask,mtime:v},this.workerDone);if(h)await h.catch(this.workerDone);break}}let s=t.subarray(r,r+E);if(r+=E,this.parsedBytes+=E,Ze(s)){this.state="done";break}if(this.inlineJobs.length>0)this.flushInline();let a=this.beginEntryFromHeader(s,t.length-r);if(a)await a;break}case"meta":{let n=this.meta.remaining;this.consumeMeta(t.subarray(r));let i=n-(this.meta?.remaining??0);if(r+=i,i===0&&this.state==="meta")r=t.length;break}case"data":{let n=t.length-r,i=Math.min(n,this.remainingData);if(i>0){if(this.currentFile){let s=this.writeData(t.subarray(r,r+i));if(s)await s;this.stats.fileBytes+=i}this.remainingData-=i,this.fileWritten+=i,r+=i}if(this.bufferedBytes>this.maxBuffered)await this.throttle();if(this.remainingData===0){if(this.state=this.remainingPadding>0?"padding":"header",this.state==="header"){let s=this.endFileData();if(s)await s}}break}case"padding":{let n=Math.min(t.length-r,this.remainingPadding);if(r+=n,this.remainingPadding-=n,this.remainingPadding===0){if(this.state="header",this.currentFile){let i=this.endFileData();if(i)await i}}break}case"done":r=t.length;break}}if(this.remainder.length>0);}catch(t){throw await this.closeCurrentAndWait().catch(()=>{return}),t}}async closeCurrentAndWait(){if(this.flushInline(),this.currentFile)await this.endFileData();while(this.pendingFiles>0)await new Promise((e)=>this.drainWaiters.push(e));await this.writePool?.close()}async finish(){let e=this.remainder.length>0&&this.state!=="done",t=this.state==="data"&&this.remainingData>0,r=this.state==="padding"&&this.remainingPadding>0,n=this.state==="meta"&&this.meta&&this.meta.remaining>0;if(e||t||r||n){if(await this.closeCurrentAndWait(),e)throw new p(`Truncated tar header (${this.remainder.length} trailing bytes)`);if(t)throw new p(`Truncated tar data (${this.remainingData} bytes missing)`);if(r)throw new p(`Truncated tar padding (${this.remainingPadding} bytes missing)`);throw new p(`Truncated tar metadata (${this.meta?.remaining??0} bytes missing)`)}if(await this.closeCurrentAndWait(),await this.resolveHardlinks(),this.applyDirectoryMetadata(),this.firstError)throw this.firstError;return this.stats}async checkHardlinkSource(e){for(let i of[...this.blockedSymlinks,...this.symlinkParents])if(D(e,i))throw new p(`Hardlink target is below an archive symlink: ${e}`);let t;try{t=await st(e)}catch(i){if(i.code==="ENOENT")return{status:"missing"};throw i}if(!(await this.canonicalRoots()).some((i)=>D(t,i)))throw new p(`Hardlink target escapes allowed roots: ${e}`);let n;try{n=await ae(e,{bigint:!0})}catch(i){if(i.code==="ENOENT")return{status:"missing"};throw i}if(n.isSymbolicLink()||!n.isFile())throw new p(`Hardlink source is not a regular file: ${e}`);return{status:"ok",dev:n.dev,ino:n.ino}}async resolveHardlinks(){let e=this.pendingHardlinks,t=!0;while(e.length>0&&t){t=!1;let r=[];for(let n of e)try{let i=await this.checkHardlinkSource(n.linkTarget);if(i.status==="missing"){r.push(n);continue}await this.ensureDir(w.dirname(n.target));try{let a=await ae(n.target);if(a.isDirectory()&&!a.isSymbolicLink())throw new p(`Cannot replace directory with hardlink: ${n.target}`);await we(n.target),this.invalidateDirectoryState(n.target)}catch(a){if(a.code!=="ENOENT")throw a}await pn(n.linkTarget,n.target);let s;try{s=await ae(n.target,{bigint:!0})}catch(a){throw await we(n.target).catch(()=>{return}),a}if(s.isSymbolicLink()||!s.isFile()||s.dev!==i.dev||s.ino!==i.ino)throw await we(n.target).catch(()=>{return}),new p(`Hardlink source changed while linking: ${n.linkTarget}`);t=!0}catch(i){if(i.code==="ENOENT")r.push(n);else throw i}e=r}if(e.length>0){if(this.onDeferredHardlink){for(let r of e)this.onDeferredHardlink(r.target,r.linkTarget);return}throw new p(`Unresolved hardlink targets: ${e.map((r)=>r.target).join(", ")}`)}}applyDirectoryMetadata(){let e=[...this.dirMeta].sort((t,r)=>r[0].length-t[0].length);for(let[t,r]of e)try{let n=(r.mode||493)&~this.umask,i=new Date(r.mtime*1e3),s=nt(t);if(s.isSymbolicLink())continue;if(w.sep!=="/"||!s.isDirectory()){if(w.sep!=="/"){ln(t,n),hn(t,i,i);continue}throw new p(`Expected a directory at ${t}`)}let a=De(t,K.O_RDONLY|(K.O_DIRECTORY??0)|ct);try{ar(a,n),or(a,i,i)}finally{sr(a)}}catch(n){if(n.code!=="ENOENT")throw n}}}import{constants as lt}from"node:fs";import*as ut from"node:os";import*as x from"node:path";var Nn=/[*?[]/;function We(){let e=process.env.GITHUB_WORKSPACE;return e?x.resolve(e):process.cwd()}function On(e){if(e==="~")return ut.homedir();if(e.startsWith("~/")||e.startsWith("~\\"))return x.join(ut.homedir(),e.slice(2));return e}function Mn(e){let t=e.trim();if(!t)return t;t=On(t);let r=t.split(/[\\/]+/);for(let n=0;n<r.length;n++){if(r[n]==="..")throw new U(`Invalid pattern '${e}'. Relative pathing '.' and '..' is not allowed.`);if(r[n]==="."&&n!==0)throw new U(`Invalid pattern '${e}'. Relative pathing '.' and '..' is not allowed.`)}return t}function Fn(e){let t=e.trim(),r=!1;while(t.startsWith("!"))r=!r,t=t.slice(1).trim();return{negate:r,value:t}}function Bn(e,t){return x.isAbsolute(e)?x.normalize(e):x.resolve(t,e)}function Pn(e){return Nn.test(e)}function Dn(e,t){let r=Bn(Mn(e),t),n=x.parse(r),s=r.slice(n.root.length).split(x.sep).filter(Boolean),a=[];for(let o of s){if(Pn(o))break;a.push(o)}return a.length>0?x.join(n.root,...a):n.root}function ft(e,t=We()){let r=new Set([x.resolve(t)]);for(let n of e){let{negate:i,value:s}=Fn(n);if(i||!s||s.startsWith("#"))continue;try{r.add(x.resolve(Dn(s,t)))}catch{}}return[...r]}var As=lt.S_IXUSR|lt.S_IXGRP|lt.S_IXOTH;import{closeSync as Hs,constants as hr,createReadStream as $s,lstatSync as Vs,mkdtempSync as Ks,openSync as Ys,opendirSync as Gs,readFileSync as qs,readdirSync as Js,readlinkSync as Xs,readSync as js,rmSync as Zs}from"node:fs";import{createRequire as In}from"node:module";var Fs=In(import.meta.url);var ta=process.platform==="darwin"?{2:"ENOENT",12:"ENOMEM",13:"EACCES",20:"ENOTDIR",22:"EINVAL",24:"EMFILE",55:"ENOBUFS",62:"ELOOP",63:"ENAMETOOLONG"}:{2:"ENOENT",12:"ENOMEM",13:"EACCES",20:"ENOTDIR",22:"EINVAL",24:"EMFILE",36:"ENAMETOOLONG",40:"ELOOP",105:"ENOBUFS"};var ra=hr.O_RDONLY|(hr.O_NOFOLLOW??0);var ht=new Uint8Array([81,42,77,24,0,0,0,0]);function mt(e){return e.byteLength>=4&&e[0]===80&&e[1]===42&&e[2]===77&&e[3]===24}function mr(e){return mt(e)||e.byteLength>=4&&e[0]===81&&e[1]===42&&e[2]===77&&e[3]===24}class pr{buffer=Buffer.alloc(0);iterator;constructor(e,t){this.iterator=async function*(){if(e.byteLength>0)yield e;yield*t}()[Symbol.asyncIterator]()}async read(e){while(this.buffer.byteLength<e){let r=await this.iterator.next();if(r.done)throw Error(`Framed archive ended ${e-this.buffer.byteLength} bytes early`);this.buffer=Buffer.concat([this.buffer,Buffer.from(r.value)])}let t=this.buffer.subarray(0,e);return this.buffer=this.buffer.subarray(e),t}async*take(e){let t=e;while(t>0){if(this.buffer.byteLength===0){let n=await this.iterator.next();if(n.done)throw Error(`Framed archive ended ${t} bytes early`);this.buffer=Buffer.from(n.value)}let r=Math.min(t,this.buffer.byteLength);yield this.buffer.subarray(0,r),this.buffer=this.buffer.subarray(r),t-=r}}async drain(){this.buffer=Buffer.alloc(0);while(!(await this.iterator.next()).done);}}async function zn(e){let t=await e.read(8),r=t.readUInt32LE(0);if(r<407710288||r>407710303)throw Error(`Expected a skippable frame, got magic 0x${r.toString(16)}`);let n=t.readUInt32LE(4);if(n>16777216)throw Error(`Framed archive metadata is too large: ${n} bytes`);let i=await e.read(n);return JSON.parse(i.toString("utf8"))}async function Hn(e,t){let r=Be("zstd");if(!r)throw Error("Frame is not zstd compressed");let n=(async()=>{for await(let i of r)P("decompressed",i.byteLength),await t.write(i)})();n.catch((i)=>r.destroy(i));try{for await(let i of e)if(!r.write(i))await ge(r);r.end(),await n}catch(i){throw r.destroy(i),await n.catch(()=>{return}),i}}async function gr(e,t,r){let n=new pr(e,t);while(!0){let i=await zn(n);if(i.t==="f"){if(typeof i.n!=="number"||i.n<0)throw Error("Framed archive has an invalid frame length");await Hn(n.take(i.n),r);continue}if(i.t==="FCA")continue;await n.drain();return}}import{createHash as $n}from"node:crypto";import{accessSync as Vn,constants as Kn,statSync as Yn}from"node:fs";import*as yr from"node:path";function Gn(e){let t=globalThis.Bun?.CryptoHasher;if(t)try{return new t("sha256").update(e).digest("hex")}catch{}return $n("sha256").update(e).digest("hex")}function ze(e,t,r=!1,n=process.platform){let i=e.slice();if(t)i.push(t);if(n==="win32"&&!r)i.push("windows-only");return i.push(Ht),Gn(i.join("|"))}function qn(e){let t=process.env.PATH??"",r=process.platform==="win32"?";":":",n=process.platform==="win32"?(process.env.PATHEXT??".EXE;.CMD;.BAT;.COM").split(";"):[""];for(let i of t.split(r)){if(!i)continue;for(let s of n){let a=yr.join(i,`${e}${s}`);try{if(!Yn(a).isFile())continue;if(process.platform!=="win32")Vn(a,Kn.X_OK);return a}catch{}}}return}function pt(){let e=(process.env.FAST_CACHE_COMPRESSION??"").trim().toLowerCase();if(e==="gzip")return"gzip";if(e==="zstd"||e==="zstd-without-long")return"zstd-without-long";let t=globalThis.Bun?.which;if(typeof t==="function")try{if(t("zstd"))return"zstd-without-long";return"gzip"}catch{}return qn("zstd")?"zstd-without-long":"gzip"}var Jn=[8,0,3,6,19,31,12,4,11,14,5,32,2,10,7,13,15,30,1,18,9,16,17],va=Jn.map((e)=>`productionresultssa${e}.blob.core.windows.net`);function wr(e){return new Promise((t)=>setTimeout(t,e))}function gt(e){return e===429||e===502||e===503||e===504||e>=500}var He={requests:0,retries:0,status429:0,status503:0};function Xn(e,t){if(He.requests++,e===429)He.status429++;if(e===503)He.status503++;if(t)He.retries++}function br(e,t){return`${e.endsWith("/")?e:`${e}/`}${t}`}async function $e(e,t,r={}){let n=r.attempts??Vt,i=r.delayMs??Kt,s;for(let a=1;a<=n;a++){let o=new Headers(t.headers);if(o.set("User-Agent",pe),r.token)o.set("Authorization",`Bearer ${r.token}`);for(let[c,u]of Object.entries(r.headers??{}))o.set(c,u);try{let c=await fetch(e,{...t,headers:o,signal:r.signal});Xn(c.status,!c.ok&&a<n&&gt(c.status));let u=await c.text(),d;try{d=u?JSON.parse(u):{}}catch{d={}}if(c.ok)return{status:c.status,headers:c.headers,body:d,text:u};let l=d.message??d.msg??u??`Cache service responded with ${c.status}`;if(a<n&&gt(c.status)){L(`HTTP ${c.status} from ${e}; retrying in ${i} ms`),await wr(i),s=new N(l,c.status);continue}throw new N(l,c.status)}catch(c){if(c instanceof N&&!gt(c.statusCode??0))throw c;if(s=c,a<n){L(`Request to ${e} failed: ${c.message}; retrying`),await wr(i);continue}throw c}}throw s instanceof Error?s:Error(String(s))}function jn(e,t,r,n){return{async*[Symbol.asyncIterator](){let i=!1;try{while(!0){let s,a=new Promise((u,d)=>{s=setTimeout(()=>{r.abort(),d(Error(`Download made no progress for ${t} ms`))},t)}),o;try{o=await Promise.race([e.next(),a])}finally{if(s)clearTimeout(s)}if(o.done){i=!0;return}let c=o.value instanceof Uint8Array?o.value:new Uint8Array(o.value);if(c.byteLength===0)continue;n(c),yield c}}finally{if(!i){r.abort();try{await e.return?.()}catch{}}}}}}async function ke(e,t,r,n={}){let i=t.headers.get("content-length"),s=i?parseInt(i,10):void 0,a=t.body;if(!a)throw new N("Download response has no body",t.status);let o=a[Symbol.asyncIterator](),c=n.idleTimeoutMs??3e4,u=n.onChunk??(()=>{return}),d=0,l=new Uint8Array(0);while(l.byteLength<4){let m,v=new Promise((y,f)=>{m=setTimeout(()=>{r.abort(),f(Error(`Download made no progress for ${c} ms`))},c)}),S;try{S=await Promise.race([o.next(),v])}finally{if(m)clearTimeout(m)}if(S.done)break;let h=S.value instanceof Uint8Array?S.value:new Uint8Array(S.value);if(h.byteLength===0)continue;d+=h.byteLength,u(h),l=l.byteLength?Buffer.concat([l,h]):h}let g=jn(o,c,r,(m)=>{d+=m.byteLength,u(m)});return{status:t.status,contentLength:s,first:l,rest:g,bytesRead:()=>d,url:e}}async function Ve(e,t={}){let r=new AbortController,n=()=>r.abort();t.signal?.addEventListener("abort",n,{once:!0});let i=new Headers(t.headers);i.set("User-Agent",pe);let s;try{s=await fetch(e,{method:"GET",headers:i,redirect:"follow",signal:r.signal})}catch(a){throw t.signal?.removeEventListener("abort",n),a}if(!s.ok){let a=await s.text().catch(()=>"");throw t.signal?.removeEventListener("abort",n),new N(a||`Download failed with ${s.status}`,s.status)}return ke(e,s,r,{idleTimeoutMs:t.idleTimeoutMs,onChunk:(a)=>P("download",a.byteLength)})}function Zn(e){let t=Oe();if(!t)throw Error("Cache Service Url not found, unable to restore cache.");return br(t,`_apis/artifactcache/${e}`)}var Qn="application/json;api-version=6.0-preview.1",vr={version:"v1",async getCacheEntry(e,t,r,n,i){let s=[e,...t],a=ze(r,n,i),o=`cache?keys=${encodeURIComponent(s.join(","))}&version=${a}`,c=await $e(Zn(o),{method:"GET"},{token:me(),headers:{Accept:Qn},attempts:2});if(c.status===204)return null;let u=c.body.archiveLocation;if(!u){let d=`Cache service responded with ${c.status}`;if(c.status===403&&c.text.includes("cache read denied:"))throw new N(c.text,c.status);throw Error(d)}return xe(u),{cacheKey:c.body.cacheKey??"",archiveLocation:u,version:a}}};function ti(e){let t=Oe();if(!t)throw Error("Cache Service Url not found, unable to restore cache.");return new URL(`/twirp/${$t}/${e}`,t).href}async function ri(e,t){return(await $e(ti(e),{method:"POST",headers:{"Content-Type":"application/json",Accept:"application/json"},body:JSON.stringify(t)},{token:me(),attempts:5,delayMs:3e3})).body}var Sr={version:"v2",async getCacheEntry(e,t,r,n,i){let s=ze(r,n,i),a={key:e,version:s};if(t.length>0)a.restore_keys=t;let o;try{o=await ri("GetCacheEntryDownloadURL",a)}catch(c){if(c instanceof N&&c.statusCode===403&&c.message.includes("cache read denied:"))throw c;throw c}if(!o.ok)return L(`Cache not found for version ${s} of keys: ${[e,...t].join(", ")}`),null;if(!o.signed_download_url)throw Error("Cache not found.");return xe(o.signed_download_url),{cacheKey:o.matched_key||e,archiveLocation:o.signed_download_url,version:s}}};var Ee=1048576,ni=256*Ee,xr=32;function _r(e){let t=e?/^bytes\s+(\d+)-(\d+)\/(\d+)$/.exec(e.trim()):null;if(!t)throw Error("Range response has a missing or malformed Content-Range header");let r=Number(t[1]),n=Number(t[2]),i=Number(t[3]);if(!Number.isSafeInteger(r)||!Number.isSafeInteger(n)||!Number.isSafeInteger(i))throw Error("Range response has a non-numeric Content-Range header");if(n<r||i<=n)throw Error(`Range response has an invalid Content-Range ${r}-${n}/${i}`);return{start:r,end:n,total:i}}function ii(e,t,r,n){if(n>50)return Math.min(t,e+1);if(r>100&&r>n*2)return Math.max(2,e-1);return e}function si(e){let t=Number(process.env.FAST_CACHE_RANGE_BLOCK_BYTES);if(Number.isInteger(t)&&t>=65536&&t<=128*Ee)return t;return e>=8?8*Ee:4*Ee}function ai(e){if(e===void 0)return 1;let t=Number(e);return Number.isInteger(t)&&t>=1&&t<=xr?t:1}function Ar(e=process.env,t=process.platform,r=typeof Bun<"u"){if(!r)return 1;let n=e.FAST_CACHE_DOWNLOAD_CONCURRENCY;if(n!==void 0)return ai(n);if(Me(e,t))return 16;if(It(e,t))return 8;if(Ut(e,t))return 8;return 1}function Lr(e){try{let t=new URL(e);return t.protocol==="https:"&&t.hostname.endsWith(".blob.core.windows.net")}catch{return!1}}function Cr(e,t,r,n,i,s){let a={Range:`bytes=${t}-${r}`,"Accept-Encoding":"identity","User-Agent":pe};if(n)a["If-Match"]=n;let o=setTimeout(()=>i.abort(),s);return fetch(e,{method:"GET",headers:a,redirect:"follow",signal:i.signal}).finally(()=>clearTimeout(o))}async function Tr(e,t={}){let r=t.idleTimeoutMs??3e4,n=Math.min(xr,Math.max(1,Math.floor(t.concurrency??1))),i=Math.max(1,Math.floor(t.blockBytes??si(n))),s=(()=>{let b=Number(process.env.FAST_CACHE_RANGE_WINDOW_BYTES);if(Number.isInteger(b)&&b>=i&&b<=1024*Ee)return b;return Math.min(ni,Math.max(i,n*i))})(),a=new AbortController,o=()=>a.abort();t.signal?.throwIfAborted(),t.signal?.addEventListener("abort",o,{once:!0});let c=0,u=(b)=>{c+=b.byteLength,P("download",b.byteLength)},d=async()=>(t.signal?.removeEventListener("abort",o),a.abort(),Ve(e,{idleTimeoutMs:r,signal:t.signal})),l=await Cr(e,0,i-1,void 0,a,r);if(l.status===200)return ke(e,l,a,{idleTimeoutMs:r,onChunk:u});if(l.status!==206)return d();let g;try{g=_r(l.headers.get("content-range"))}catch(b){throw a.abort(),t.signal?.removeEventListener("abort",o),b}let m=g.total,v=Math.min(i,m)-1;if(g.start!==0||g.end!==v)throw a.abort(),t.signal?.removeEventListener("abort",o),Error(`Range response ${g.start}-${g.end} does not match 0-${v}/${m}`);let S=l.headers.get("content-length");if(S!==null&&Number(S)!==g.end-g.start+1)throw a.abort(),t.signal?.removeEventListener("abort",o),Error("Range response Content-Length does not match Content-Range");let h=l.headers.get("etag");if(!h||h.startsWith("W/"))return d();let y=Math.ceil(m/i),f=v+1,_=(()=>{let b=m-f;if(b<=0||y>=n)return i;let C=Math.ceil(b/n),T=65536;return Math.max(T,Math.min(i,Math.ceil(C/T)*T))})(),A=f>=m?0:Math.ceil((m-f)/_),j=Math.max(1,Math.min(n,A||1,Math.floor(s/_)||1)),W=new Map,z=1,O,ve=!1,ie=(b)=>{if(O!==void 0||ve)return;let C=b===1?f:f+(b-1)*_,T=Math.min(C+_,m)-1,R=T-C+1,V=(async()=>{let M=await Cr(e,C,T,h,a,r);if(M.status===412)throw Error("ETag changed while downloading; range request rejected");if(M.status===200)throw Error("Server ignored the Range header on a subsequent request");if(M.status!==206)throw new N(`Range request failed with ${M.status}`,M.status);let q=_r(M.headers.get("content-range"));if(q.start!==C||q.end!==T)throw Error(`Range response ${q.start}-${q.end} does not match requested ${C}-${T}`);if(q.total!==m)throw Error(`Range response total ${q.total} does not match ${m}`);if(M.headers.get("etag")!==h)throw Error("ETag changed while downloading");let _e=M.headers.get("content-length");if(_e!==null&&Number(_e)!==R)throw Error("Range response Content-Length does not match Content-Range");let Ge=await ke(e,M,a,{idleTimeoutMs:r}),St=new Uint8Array(R),de=0,_t=(le)=>{if(de+le.byteLength>R)throw Error(`Range ${b} exceeded the expected ${R} bytes`);St.set(le,de),de+=le.byteLength};if(Ge.first.byteLength>0)_t(Ge.first);for await(let le of Ge.rest)_t(le);if(de!==R)throw Error(`Range ${b} ended after ${de} of ${R} bytes`);return St})();V.catch((M)=>{if(O===void 0)O=M;a.abort()}),W.set(b,V)},Y=(b)=>{while(O===void 0&&!ve&&z<=A&&W.size<b)ie(z++)},G;try{G=await ke(e,l,a,{idleTimeoutMs:r,onChunk:u})}catch(b){throw a.abort(),t.signal?.removeEventListener("abort",o),O??b}let oe=g.end-g.start+1;if(G.first.byteLength>oe)throw a.abort(),t.signal?.removeEventListener("abort",o),Error(`Initial range exceeded the expected ${oe} bytes`);let Se=process.env.FAST_CACHE_ADAPTIVE_DOWNLOAD!=="0",H=j;Y(H-1);let ce=async function*(b,C,T){let R=0;for await(let V of b){if(R+=V.byteLength,R>C)throw Error(`${T} exceeded the expected ${C} bytes`);yield V}if(R!==C)throw Error(`${T} ended after ${R} of ${C} bytes`)},I={[Symbol.asyncIterator](){return async function*(){try{try{yield*ce(G.rest,oe-G.first.byteLength,"Initial range")}catch(C){throw O??C}Y(H);let b=performance.now();for(let C=1;C<=A;C++){let T=W.get(C);if(!T)throw O??Error("Range request was not started");let R=performance.now(),V;try{V=await T}catch(_e){throw O??_e}let M=performance.now()-R,q=R-b;if(Se)H=ii(H,j,q,M);W.delete(C),Y(H),u(V),b=performance.now(),yield V}}finally{if(k("downloadWindowFinal",H),ve=!0,t.signal?.removeEventListener("abort",o),W.size)a.abort(),await Promise.allSettled(W.values()),W.clear()}}()}};return{status:206,contentLength:m,first:G.first,rest:I,bytesRead:()=>c,url:e,concurrency:j}}import{spawn as ci}from"node:child_process";import{lstatSync as di,statSync as li}from"node:fs";import*as Ke from"node:path";var Rr=`#!/usr/bin/env python3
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
`;var ui=8,fi=4096,hi=117440512,mi=750,pi={PATH:"/usr/sbin:/usr/bin:/sbin:/bin",LC_ALL:"C"},gi=(e,t,r)=>ci(e,t,r);function yi(e){let t=e.trim();if(!/^\d+$/.test(t))return 0;let r=Number(t);return Number.isSafeInteger(r)&&r<=hi?r:0}function Nr(e,t={}){let r=t.env??process.env;if(r.FAST_CACHE_INODE_PREFETCH==="0"||r.GITHUB_ACTIONS!=="true"||r.RUNNER_ENVIRONMENT!=="github-hosted"||(t.platform??process.platform)!=="linux"||(t.arch??process.arch)!=="x64"||!(t.bun??typeof Bun<"u"))return;let n=new Set;for(let f of e){if(n.size>=ui)break;n.add(Ke.resolve(f))}if(n.size===0)return;let i,s,a,o,c,u="",d=0,l=!1,g=!1,m=t.rootDev,v=(f,_=!1)=>{if(g)return;if(g=!0,c!==void 0)clearTimeout(c);if(_){try{i?.kill("SIGTERM")}catch{}try{i?.unref?.()}catch{}i?.stdin?.destroy(),i?.stdout?.destroy()}a?.(f)},S=()=>{if(i)return;let f;try{f=(t.spawn??gi)("/usr/bin/sudo",["-n","--","/usr/bin/python3","-I","-S","-c",Rr],{cwd:"/",env:pi,shell:!1,stdio:["pipe","pipe","ignore"]})}catch{g=!0,s=Promise.resolve(0);return}i=f,s=new Promise((_)=>{a=_}),f.on("error",()=>v(0)),f.on("close",(_)=>v(_===0?yi(u):0)),f.stdin?.on("error",()=>v(0,!0)),f.stdin?.on("drain",()=>{l=!1}),f.stdout?.on("error",()=>v(0,!0)),f.stdout?.on("data",(_)=>{if(u.length<32)u+=String(_)})};return{created:(f)=>{if(o||g||l||d>=fi)return;let _=f;if(!n.has(_)&&!n.has(Ke.dirname(_)))return;let A;try{A=di(_),m??=li("/").dev}catch{return}if(A.isSymbolicLink()||!A.isDirectory())return;if(A.dev!==m||!Number.isSafeInteger(A.ino)||A.ino<=0)return;if(S(),!i?.stdin)return;try{l=!i.stdin.write(`${A.ino}
`),d++}catch{v(0,!0)}},stop:()=>{if(o)return o;if(!i||!s)return o=Promise.resolve(0);try{i.stdin?.end()}catch{v(0,!0)}if(!g)c=setTimeout(()=>v(0,!0),t.timeoutMs??mi);return o=s}}}function wt(e){e.release?.()}function wi(e){if(!e||e.length===0)throw new U("Path Validation Error: At least one directory or file path is required")}function bi(e){if(e.length>512)throw new U(`Key Validation Error: ${e} cannot be larger than 512 characters.`);if(!/^[^,]*$/.test(e))throw new U(`Key Validation Error: ${e} cannot contain commas.`)}function Mr(e,t){let r=Ye.resolve(t),n=e.filter((i)=>!/[*?[]/.test(i));return ft(n,r).filter((i)=>i!==r&&i!==Ye.parse(i).root)}function ki(e,t,r=process.env,n=process.platform){if(n!=="linux")return[];let i=r.FAST_CACHE_NOATIME;if(!(i==="1"||i===void 0&&Me(r,n)))return[];return Mr(e,t)}var Ei=16777216,vi=67108864,Si=100;function _i(e){return e.bun&&e.platform==="linux"&&e.arch==="x64"&&e.concurrency===8&&e.contentLength!==void 0&&e.contentLength>=Ei&&e.contentLength<=vi&&e.format==="zstd"&&e.framed&&e.connectMs<=Si}function Ci(e,t){let r={connectStart:t,waitMs:0,lastByteAt:performance.now()};return{rest:{[Symbol.asyncIterator](){let i=e[Symbol.asyncIterator]();return{async next(){let s=performance.now();try{let a=await i.next();if(a.done)r.eofAt=performance.now();else r.lastByteAt=performance.now();return a}finally{r.waitMs+=performance.now()-s}},async return(s){if(i.return)return i.return(s);return{value:void 0,done:!0}},async throw(s){if(i.throw)return i.throw(s);throw s}}}},timing:r}}function xi(e){let t=ht.byteLength,r=e.contentLength===void 0?void 0:e.contentLength-t;if(e.first.byteLength>=t)return{...e,first:e.first.subarray(t),contentLength:r};let n=t-e.first.byteLength,i={[Symbol.asyncIterator](){return async function*(){for await(let s of e.rest){if(n>0){if(s.byteLength<=n){n-=s.byteLength,wt(s);continue}let a=s.release,o=s.subarray(n);if(a)o.release=a;n=0,yield o;continue}yield s}}()}};return{...e,first:new Uint8Array(0),rest:i,contentLength:r}}function Or(e){if(k("bodyWaitMs",e.waitMs),e.lastByteAt!==void 0)k("bodyLastMs",e.lastByteAt-e.connectStart);if(e.eofAt!==void 0)k("finishAfterBodyMs",performance.now()-e.eofAt)}async function Ai(e,t){let r=performance.now(),n=0,i=e.first.byteLength;if(e.first.byteLength>0){let o=performance.now();await t.write(e.first),n+=performance.now()-o,wt(e.first)}for await(let o of e.rest){i+=o.byteLength;let c=performance.now();await t.write(o),n+=performance.now()-c,wt(o)}if(e.contentLength!==void 0&&i!==e.contentLength)throw Error(`Incomplete download. Expected ${e.contentLength} bytes, got ${i}`);let a=performance.now()-r;return P("decompressed",i),{downloadMs:a,extractMs:n}}async function Li(e,t,r,n,i=!1){let s=Be(t,i);if(!s)return{...await Ai(e,r),decompressMs:0};let a=performance.now(),o=0,c=0,u=0,d=e.first.byteLength,l=(async()=>{for await(let m of s){u+=m.byteLength,P("decompressed",m.byteLength);let v=performance.now();await r.write(m),c+=performance.now()-v}})();l.catch((m)=>s.destroy(m));try{let m=e.first;if(m.byteLength>0){let v=performance.now(),S=m.release;if(!(S?s.write(m,S):s.write(m)))await ge(s);o+=performance.now()-v}for await(let v of e.rest){n?.throwIfAborted(),d+=v.byteLength;let S=performance.now(),h=v.release;if(!(h?s.write(v,h):s.write(v)))await ge(s);o+=performance.now()-S}if(s.end(),await l,e.contentLength!==void 0&&d!==e.contentLength)throw Error(`Incomplete download. Expected ${e.contentLength} bytes, got ${d}`)}catch(m){throw s.destroy(m),await l.catch(()=>{return}),m}let g=performance.now()-a;return k("decompressedBytes",u),{downloadMs:g,extractMs:c,decompressMs:o}}function yt(e){let t=e;if(t.name==="HttpError"&&typeof t.statusCode==="number"&&t.statusCode>=500)Ae(`Failed to restore: ${t.message}`);else Z(`Failed to restore: ${t.message??String(e)}`)}async function Fr(e,t,r=[],n={},i=!1){wi(e);let s=Fe();if(!zt(s)){F(`Cache restore skipped: the effective cache-mode '${s}' does not permit reads.`),L(`Skipped restore for paths [${e.join(", ")}] with primary key '${t}'.`);return}let a=[t,...r];if(a.length>10)throw new U("Key Validation Error: Keys are limited to a maximum of 10.");for(let f of a)bi(f);let o=he();L(`Cache service version: ${o}`);let c=pt(),u=o==="v2"?Sr:vr,d;re("restore.lookup");try{d=await u.getCacheEntry(t,r,e,c,i)}catch(f){let _=f.message??"";if(_.includes(Yt)){yt(new Xe(_));return}yt(f);return}finally{ne("restore.lookup")}if(!d){L(`Cache not found for version of keys: ${a.join(", ")}`);return}if(o==="v2")if(d.cacheKey!==t)F(`Cache hit for restore-key: ${d.cacheKey}`);else F(`Cache hit for: ${d.cacheKey}`);if(n.lookupOnly)return F("Lookup only - skipping download"),d.cacheKey;let l=We(),g=ft(e,l),m=ki(e,l),v=16777216,S,h=new dt({destination:l,allowedRoots:g,noatimeRoots:m,onDirectoryCreated:(f)=>S?.created(f),concurrency:parseInt(process.env.FAST_CACHE_EXTRACT_CONCURRENCY??"64",10),maxBufferedBytes:parseInt(process.env.FAST_CACHE_MAX_BUFFERED_BYTES??String(134217728),10),onWarning:(f)=>L(f)}),y;try{let f=performance.now();re("restore.connect");let _=parseInt(process.env.FAST_CACHE_SOCKET_TIMEOUT_MS??"30000",10),A=Ar();y=A>1&&Lr(d.archiveLocation)?await Tr(d.archiveLocation,{concurrency:A,idleTimeoutMs:_}):await Ve(d.archiveLocation,{idleTimeoutMs:_}),ne("restore.connect");let W=performance.now()-f;k("downloadMode",y.concurrency!==void 0?"ranges":"single"),k("downloadConcurrency",y.concurrency??1);let z=Ne()?Ci(y.rest,f):void 0,O=z?{...y,rest:z.rest}:y;if(k("downloadBytes",y.contentLength??0),y.contentLength!==void 0)F(`Cache Size: ~${Math.round(y.contentLength/1048576)} MB (${y.contentLength} B)`);if(y.first.byteLength===0)throw Error("Downloaded cache archive is empty");if(process.env.FAST_CACHE_INODE_PREFETCH==="1"||y.contentLength===void 0||y.contentLength>=v)S=Nr(Mr(e,l));let ie=Gt(y.first),Y=mt(y.first),G=mr(y.first),oe=G&&!Y?xi(O):O;if(G&&process.env.FAST_CACHE_FAST_TAR!=="0")h.setFastTar(!0);h.setArchiveBytes(y.contentLength);let Se=Y&&typeof Bun>"u",H=!Se&&_i({bun:typeof Bun<"u",platform:process.platform,arch:process.arch,concurrency:y.concurrency,contentLength:y.contentLength,format:ie,framed:Y,connectMs:W});if(k("pipelinedZstd",H),Se){re("restore.extract"),await gr(O.first,O.rest,h);let b=await h.finish();if(z)Or(z.timing);return ne("restore.extract",{meta:{format:ie,framed:!0}}),k("entries",b.entries),k("files",b.files),k("directories",b.directories),k("symlinks",b.symlinks),k("hardlinks",b.hardlinks),k("peakExtractBuffer",b.maxBufferedBytes),k("inlineNativeFiles",b.inlineNativeFiles),k("noatimeRoots",b.noatimeRoots),F("Cache restored successfully"),d.cacheKey}re("restore.extract");let ce=await Li(oe,ie,h,void 0,H),I=await h.finish();if(z)Or(z.timing);if(ne("restore.extract",{meta:{format:ie,downloadMs:ce.downloadMs,decompressMs:ce.decompressMs,extractorMs:ce.extractMs}}),k("entries",I.entries),k("files",I.files),k("directories",I.directories),k("symlinks",I.symlinks),k("hardlinks",I.hardlinks),k("peakExtractBuffer",I.maxBufferedBytes),Y)k("inlineNativeFiles",I.inlineNativeFiles);if(k("noatimeRoots",I.noatimeRoots),k("openFileHandles",h.openFileHandles),h.openFileHandles>0)Z(`${h.openFileHandles} file handle(s) were left open`);return F("Cache restored successfully"),d.cacheKey}catch(f){await h.finish().catch(()=>{return}),yt(f);return}finally{if(S){let f=await S.stop().catch(()=>0);if(k("inodePrefetchBytes",f),!f)L("No inode table prefetch advice was issued")}}}var Ti="path",Ri="key",Ni="restore-keys";var Oi="enableCrossOsArchive",Mi="fail-on-cache-miss",Fi="lookup-only",Br="cache-hit",Bi="cache-primary-key",Pi="cache-matched-key",Dr="CACHE_KEY",Ir="CACHE_RESULT",Di="GITHUB_REF";class kt{saveState(e,t){Tt(e,t)}getState(e){return Rt(e)}}class Et{saveState(e,t){if(e===Dr)ue(Bi,t);else if(e===Ir&&t)ue(Pi,t)}getState(){return""}}function Pr(e,t){let r=[];for(let n of Ce(e,t).split(`
`)){let i=n.startsWith("!")?"!"+n.slice(1).trim():n.trim();if(i)r.push(i)}return r}function bt(e){return Ce(e).toLowerCase()==="true"}function Ii(e,t){return t.localeCompare(e,void 0,{sensitivity:"accent"})===0}function Ui(){if(process.env[Di])return!0;return Z("Caching requires a branch or tag ref."),!1}async function Ur(e,t=!1,r={}){try{return await Wi(e,r)}catch(n){if(Ot(n instanceof Error?n:String(n)),t)process.exit(1)}}async function Wi(e,t){let r=t.isCacheFeatureAvailable??Wt,n=t.restoreCache??Fr;if(!await r()){Z("Cache service is not available. Skipping restore."),ue(Br,"false");return}if(!Ui())return;let i=Ce(Ri,{required:!0});e.saveState(Dr,i);let s=Pr(Ti,{required:!0}),a=Pr(Ni),o=bt(Fi),c=bt(Mi),u=bt(Oi),d=await n(s,i,a,{lookupOnly:o},u);if(!d){if(c)throw Error(`No cache entry was found for key: ${i}`);else F(`Cache not found for key: ${i}`);return}e.saveState(Ir,d);let l=Ii(i,d);return ue(Br,l?"true":"false"),F(l?`Cache hit for: ${d}`:`Cache hit for restore-key: ${d}`),d}var zi=process.env.FAST_CACHE_STARTUP_TRACE==="1",vt=(e)=>{if(zi)process.stderr.write(`[startup] cli ${e} t=${process.uptime().toFixed(3)}s
`)};vt("entry");async function Hi(){let e=process.argv[2]??process.env.FAST_CACHE_MODE??"restore";if(e!=="restore"&&e!=="restore-only")throw Error(`Unknown cache action mode: ${e}`);vt("before runMain"),Pt();let t=0;try{await Ur(e==="restore-only"?new Et:new kt,!1)}finally{Dt(),t=Mt()?1:0}vt("after runMain"),process.exit(t)}Hi().catch((e)=>{console.error(e),process.exit(1)});
