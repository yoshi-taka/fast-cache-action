var vt={timeOriginMs:performance.timeOrigin,firstModulePerfMs:performance.now(),firstModuleEpochMs:performance.timeOrigin+performance.now()};function or(e){let t=process.env[e];if(t===void 0||t==="")return;let r=Number(t);return Number.isFinite(r)&&r>0?r:void 0}function rt(e){return Math.round(e*10)/10}function qr(e,t){let r=or("FAST_CACHE_SPAWN_EPOCH_MS"),n=or("FAST_CACHE_BOOTSTRAP_LOADED_MS"),i=or("FAST_CACHE_BOOTSTRAP_HANDOFF_MS"),s=r??vt.timeOriginMs,c=vt.timeOriginMs+t,d={};if(n!==void 0)d.startupSpawnToBootstrapLoadedMs=rt(n-s),d.startupBootstrapLoadedToHandoffMs=i!==void 0?rt(i-n):0;else d.startupSpawnToBootstrapLoadedMs=0,d.startupBootstrapLoadedToHandoffMs=0;if(i!==void 0)d.startupHandoffToRuntimeMs=rt(vt.timeOriginMs-i);else d.startupHandoffToRuntimeMs=0;return d.startupRuntimeToFirstModuleMs=rt(vt.firstModulePerfMs),d.startupFirstModuleToEntryMs=rt(e-vt.firstModulePerfMs),d.startupEntryToMetricsBeginMs=rt(t-e),d.startupSpawnToMetricsBeginMs=rt(c-s),d}var cr=globalThis.fetch;if(process.platform!=="win32"&&process.env.FAST_CACHE_PRECONNECT!=="0"&&cr&&typeof cr.preconnect==="function")for(let e of["ACTIONS_RESULTS_URL","ACTIONS_CACHE_URL"]){let t=process.env[e];if(!t)continue;try{let r=cr.preconnect(t);if(r&&typeof r.catch==="function")r.catch(()=>{return})}catch{}}import{appendFileSync as Vr}from"node:fs";import{randomUUID as li}from"node:crypto";var Yr=!1;function ui(e){return`INPUT_${e.replace(/ /g,"_").toUpperCase()}`}function ht(e){return e.replace(/%/g,"%25").replace(/\r/g,"%0D").replace(/\n/g,"%0A")}function Kr(e){return ht(e).replace(/:/g,"%3A").replace(/,/g,"%2C")}function Jr(e,t,r){if(!e)return!1;if(r.includes(`
`)||r.includes("\r")){let n=`ghadelimiter_${li()}`;Vr(e,`${t}<<${n}
${r}
${n}
`,"utf8")}else Vr(e,`${t}=${r}
`,"utf8");return!0}function Ft(e,t){let r=process.env[ui(e)]??"";if(t?.trimWhitespace!==!1)r=r.trim();if(t?.required&&!r)throw Error(`Input required and not supplied: ${e}`);return r}function St(e,t){if(!Jr(process.env.GITHUB_OUTPUT,e,t))process.stdout.write(`::set-output name=${Kr(e)}::${ht(t)}
`)}function jr(e,t){if(!Jr(process.env.GITHUB_STATE,e,t))process.stdout.write(`::save-state name=${Kr(e)}::${ht(t)}
`)}function Xr(e){return process.env[`STATE_${e}`]??""}function Pt(e){if(e)process.stdout.write(`::add-mask::${ht(e)}
`)}function Zr(){return process.env.RUNNER_DEBUG==="1"}function Me(e){process.stdout.write(`${e}
`)}function he(e){if(Zr())process.stdout.write(`${e}
`)}function nt(e){process.stdout.write(`::warning::${ht(e)}
`)}function Bt(e){process.stdout.write(`::error::${ht(e)}
`)}function Qr(e){Yr=!0,Bt(e instanceof Error?e.message:e)}function en(){return Yr}import{appendFileSync as fi}from"node:fs";var Ge=!!process.env.FAST_CACHE_METRICS_FILE||process.env.FAST_CACHE_METRICS==="1"||process.env.RUNNER_DEBUG==="1",dr=[],st={},mt={},Dt=new Map,lr=performance.now(),tn=process.cpuUsage(),it=It(),At;function It(){try{return process.memoryUsage.rss()}catch{return 0}}function Pe(){return Ge}function rn(){if(!Ge)return;lr=performance.now(),tn=process.cpuUsage(),it=It(),Dt.clear(),dr.length=0;for(let e of Object.keys(st))delete st[e];At??=setInterval(()=>{let e=It();if(e>it)it=e},50),At.unref?.()}function je(e){if(!Ge)return;Dt.set(e,performance.now())}function Xe(e,t){if(!Ge)return;let r=Dt.get(e);if(r===void 0)return;Dt.delete(e);let n=performance.now();if(dr.push({name:e,startMs:r,endMs:n,bytes:t?.bytes,meta:t?.meta}),t?.bytes!==void 0)st[e]=(st[e]??0)+t.bytes;if(t?.meta)Object.assign(mt,t.meta)}function we(e,t){if(Ge)st[e]=(st[e]??0)+t}function u(e,t){if(Ge)mt[e]=t}function xe(e){if(Ge)mt[`mark.${e}Ms`]=Math.round((performance.now()-lr)*10)/10}function ae(e){if(Ge&&mt[`mark.${e}Ms`]===void 0)xe(e)}function nn(){if(!Ge)return;let e=It();if(e>it)it=e;let t=process.cpuUsage(tn),r=performance.now()-lr;try{let c=process.memoryUsage();mt.memoryEnd={heapUsed:c.heapUsed,heapTotal:c.heapTotal,external:c.external,arrayBuffers:c.arrayBuffers,rss:c.rss}}catch{}let n={};for(let c of dr){let d=(c.endMs??performance.now())-c.startMs;n[c.name]=(n[c.name]??0)+d}let i={wallMs:r,cpuUserMs:t.user/1e3,cpuSystemMs:t.system/1e3,peakRssBytes:it,spans:n,bytes:{...st},meta:{...mt}};if(At)clearInterval(At),At=void 0;let s=process.env.FAST_CACHE_METRICS_FILE;if(s)fi(s,`${JSON.stringify(i)}
`,"utf8");he(`[metrics] wall=${r.toFixed(1)}ms cpu=${(i.cpuUserMs+i.cpuSystemMs).toFixed(1)}ms rss=${Math.round(it/1048576)}MiB`);for(let[c,d]of Object.entries(n).sort((l,m)=>m[1]-l[1]))he(`[metrics] ${c}=${d.toFixed(1)}ms`);return i}function hi(){let e=process.env.GITHUB_SERVER_URL;if(!e)return!1;let t=new URL(e).hostname.toLowerCase();return t!=="github.com"&&![".ghe.com",".localhost"].some((r)=>t.endsWith(r))}function Ct(){if(hi())return"v1";return process.env.ACTIONS_CACHE_SERVICE_V2?"v2":"v1"}function Ut(){if(Ct()==="v2")return process.env.ACTIONS_RESULTS_URL||"";return process.env.ACTIONS_CACHE_URL||process.env.ACTIONS_RESULTS_URL||""}function Wt(e=process.env,t=process.platform){return t==="linux"&&e.GITHUB_ACTIONS==="true"&&e.RUNNER_ENVIRONMENT==="github-hosted"}function sn(e=process.env,t=process.platform){return t==="darwin"&&e.GITHUB_ACTIONS==="true"&&e.RUNNER_ENVIRONMENT==="github-hosted"}function an(e=process.env,t=process.platform){return t==="win32"&&e.GITHUB_ACTIONS==="true"&&e.RUNNER_ENVIRONMENT==="github-hosted"}function on(){if(Ct()==="v2")return!!process.env.ACTIONS_RESULTS_URL;return!!process.env.ACTIONS_CACHE_URL}var mi=["none","read","write","write-only"];function zt(){return(process.env.ACTIONS_CACHE_MODE||"").trim().toLowerCase()}function cn(e=zt()){if(!mi.includes(e))return!0;return e==="read"||e==="write"}function _t(){let e=process.env.ACTIONS_RUNTIME_TOKEN;if(!e)throw Error("Unable to get the ACTIONS_RUNTIME_TOKEN env variable");return e}import*as nr from"node:path";var dn="1.0";var ln="github.actions.results.api.v1.CacheService",Mt="@actions/cache-6.2.0",un=2,fn=5e3,hn="cache read denied:";class ze extends Error{name="ValidationError"}class ur extends Error{name="CacheReadDeniedError"}class oe extends Error{name="HttpError";statusCode;constructor(e,t){super(e),this.statusCode=t}}class x extends Error{name="ArchiveError"}import{constants as pi,createGunzip as gi,createGzip as Ta,createZstdCompress as Ra,createZstdDecompress as yi,zstdCompressSync as Na}from"node:zlib";function mn(e){if(e.length>=4){if(e[0]===40&&e[1]===181&&e[2]===47&&e[3]===253)return"zstd";if(e[0]>=80&&e[0]<=95&&e[1]===42&&e[2]===77&&e[3]===24)return"zstd";if(e[0]===31&&e[1]===139)return"gzip"}return"tar"}function $t(e,t=!1){switch(e){case"zstd":{let r={chunkSize:524288,readableHighWaterMark:524288,writableHighWaterMark:4194304,params:{[pi.ZSTD_d_windowLogMax]:29}};return yi(r)}case"gzip":return gi();case"tar":return}}function xt(e){return new Promise((t,r)=>{let n=!1,i=()=>{e.off("drain",c),e.off("error",d)},s=(l)=>{if(n)return;if(n=!0,i(),l)r(l);else t()},c=()=>s(),d=(l)=>s(l);if(e.once("drain",c),e.once("error",d),!e.writableNeedDrain){s();return}queueMicrotask(()=>{if(!e.writableNeedDrain)s()})})}import{spawnSync as Oi}from"node:child_process";import{chmodSync as Fi,closeSync as Cn,constants as He,fchmodSync as _n,futimesSync as Mn,lstatSync as qt,mkdirSync as Pi,openSync as Vt,realpathSync as xn,unlinkSync as Bi,utimesSync as Di,writeSync as Ln,writevSync as Ii}from"node:fs";import{copyFile as Ui,link as Wi,lstat as at,lutimes as zi,mkdir as Hi,open as wr,realpath as br,symlink as $i,unlink as ot}from"node:fs/promises";import{availableParallelism as Gi,cpus as qi}from"node:os";import*as F from"node:path";var W=512,Ba=20*W,Da=Buffer.alloc(W);function Lt(e,t,r){if(e[t]===0)return"";let n=t,i=t+r;while(n<i&&e[n]!==0)n++;return e.toString("utf8",t,n)}function Te(e,t,r){if(e[t]&128){let c=(e[t]&64)!==0?-1:0;for(let d=t;d<t+r;d++){let l=d===t?e[d]&127:e[d];c=c*256+l}return c}let n=t+r;while(t<n&&(e[t]===0||e[t]===32))t++;while(n>t&&(e[n-1]===0||e[n-1]===32))n--;let i=0;for(let s=t;s<n;s++){let c=e[s]-48;if(c<0||c>7){let d=parseInt(e.toString("ascii",t,n),8);return Number.isNaN(d)?0:d}i=i*8+c}return i}function pn(e,t=0,r=!0){if(e.length<W)throw new x("Tar header is shorter than 512 bytes");if(r){let l=Te(e,148,8),m=0,f=0;for(let y=0;y<W;y++){let T=y>=148&&y<156?32:e[y];m+=T,f+=T>127?T-256:T}if(l!==m&&l!==f)throw new x(`Tar header checksum mismatch at offset ${t}: expected ${l}, got ${m}`)}let n=Lt(e,0,100),i=Lt(e,345,155),s=i?`${i}/${n}`:n,c=String.fromCharCode(e[156]||48),d;switch(c){case"0":case"\x00":case"7":d="file";break;case"1":d="hardlink";break;case"2":d="symlink";break;case"3":d="char";break;case"4":d="block";break;case"5":d="dir";break;case"6":d="fifo";break;case"S":d="file";break;case"x":d="pax";break;case"g":d="globalPax";break;case"L":d="longname";break;case"K":d="longlink";break;default:throw new x(`Unsupported tar type flag '${c}' for entry ${s}`)}return{entry:{name:s,mode:Te(e,100,8)&4095,uid:Te(e,108,8),gid:Te(e,116,8),size:Te(e,124,12),mtime:Te(e,136,12),type:d,linkname:Lt(e,157,100),uname:Lt(e,265,32),gname:Lt(e,297,32),devmajor:Te(e,329,8),devminor:Te(e,337,8),sparse:c==="S"},headerOffset:t}}function fr(e){if(e.length<W)return!1;for(let t=0;t<W;t++)if(e[t]!==0)return!1;return!0}function hr(e){let t=new Map,r=0;while(r<e.length){let n=r;while(n<e.length&&e[n]!==32)n++;if(n>=e.length)break;let i=parseInt(e.toString("ascii",r,n),10);if(!Number.isFinite(i)||i<=0||r+i>e.length)throw new x("Malformed PAX extended header");let s=e.toString("utf8",n+1,r+i-1),c=s.indexOf("=");if(c>0)t.set(s.slice(0,c),s.slice(c+1));r+=i}return t}function gn(e,t){let r=t.get("path");if(r!==void 0)e.name=r;let n=t.get("linkpath");if(n!==void 0)e.linkname=n;let i=t.get("size");if(i!==void 0){let f=Number(i);if(!Number.isFinite(f)||f<0)throw new x(`Invalid PAX size '${i}'`);e.size=f}let s=t.get("mtime");if(s!==void 0){let f=Number(s);if(Number.isFinite(f))e.mtime=f}let c=t.get("uid");if(c!==void 0)e.uid=Number(c)||0;let d=t.get("gid");if(d!==void 0)e.gid=Number(d)||0;let l=t.get("uname");if(l!==void 0)e.uname=l;let m=t.get("gname");if(m!==void 0)e.gname=m;if(t.has("GNU.sparse.size")||t.has("GNU.sparse.map")||t.has("GNU.sparse.major"))e.sparse=!0;return e}var mr=Buffer.alloc(W*2);import{mkdtempSync as ki,rmSync as Ei,writeFileSync as vi}from"node:fs";import{createRequire as Si}from"node:module";import{tmpdir as Ai}from"node:os";import{join as wn}from"node:path";import{Worker as Ci}from"node:worker_threads";var pr=`// Linux x86-64 ABI. Compiled in memory by Bun's bundled TCC; no system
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
`;var yn=`// macOS implementation of the batched small-file writer. The batch layout is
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
`;var _i=Si(import.meta.url),Mi=`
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
`,bn=16,kn=16,xi=1,Li=2,gr=2147483647;function Gt(e,t){if(!Number.isSafeInteger(e)||e<0||e>gr-(t-1))throw Error("write batch too large");return e+t-1&~(t-1)}function En(e){return Number.isInteger(e)&&e>=0&&e<=4294967295}function vn(){if(process.platform!=="linux"||process.arch!=="x64"||typeof Bun>"u")return;let e;try{let{cc:t}=_i("bun:ffi");e=ki(wn(Ai(),"fast-cache-"));let r=wn(e,"write.c");return vi(r,pr,{flag:"wx"}),t({source:r,symbols:{writeBatch:{args:["ptr","i32"],returns:"i32"}}})}catch{return}finally{if(e)Ei(e,{recursive:!0,force:!0})}}function Sn(e,t){let r=An(t),n=Buffer.from(r),i=new DataView(r),s;try{s=e.symbols.writeBatch(n,r.byteLength)}catch{s=void 0}return{buffer:n,dataOffset:i.getUint32(4,!0),results:new Int32Array(r,i.getUint32(8,!0),t.length),status:s}}function An(e){let t=e.length,r=0,n=0,i=0;for(let b of e){if(b.path.includes("\x00"))throw Error("write path contains NUL");if(!Number.isSafeInteger(b.size)||b.size<0||b.size>gr)throw Error("invalid write job size");if(!Number.isInteger(b.mode)||b.mode<0||b.mode>65535)throw Error("invalid write job mode");let S=0;for(let k of b.chunks)if(S+=k.length,!Number.isSafeInteger(S)||S>b.size)throw Error("write job chunk size mismatch");if(S!==b.size)throw Error("write job chunk size mismatch");if(r+=Buffer.byteLength(b.path)+1,n+=b.size,n>gr)throw Error("write batch too large");if(!En(b.mtime))i++}let s=bn+t*kn,c=Gt(s+r,8),d=Gt(c+n,4),l=Gt(d+t*4,8),m=new ArrayBuffer(Gt(l+i*8,8)),f=new DataView(m),y=new Uint8Array(m),T=Buffer.from(m);f.setUint32(0,t,!0),f.setUint32(4,c,!0),f.setUint32(8,d,!0);let C=s,w=c,I=l;for(let b=0;b<t;b++){let S=e[b],k=bn+b*kn,M=Buffer.byteLength(S.path),L=En(S.mtime);if(T.write(S.path,C,M,"utf8"),y[C+M]=0,f.setUint32(k,C,!0),f.setUint32(k+4,S.size,!0),f.setUint16(k+8,S.mode,!0),L)f.setUint16(k+10,S.size>0?xi:0,!0),f.setUint32(k+12,S.mtime,!0);else f.setUint16(k+10,Li,!0),f.setUint32(k+12,I,!0),f.setFloat64(I,S.mtime,!0),I+=8;C+=M+1;for(let Z of S.chunks)y.set(Z,w),w+=Z.length;S.chunks.length=0}return m}var Ti=1048576,Ri=67108864,Ni=256;class yr{workers=[];queue=[];batchSize;maxPending;maxPendingBytes;capacityWaiters=[];pending=0;pendingBytes=0;closed=!1;diag;constructor(e,t={}){let r=t.wide===!0,n=Math.max(1,e);if(this.diag=process.env.FAST_CACHE_WRITE_DIAG==="1"?{workers:n,batchSize:0,enqueuedJobs:0,queueDepthMax:0,pendingMax:0,capacityWaits:0,capacityWaitMs:0,dispatchBatches:0,workerBatchCount:0,workerBatchMs:0,workerBatchMaxMs:0,workerFiles:0,workerJsFiles:0,workerNativeFiles:0,workerOverwrites:0,workerUnlinks:0,workerChmods:0,workerFutimens:0,workerCreateMs:0,workerWriteMs:0,workerMetaMs:0,workerCloseMs:0,postMessageMs:0,closeWaitMs:0}:void 0,this.batchSize=Math.max(1,t.batchSize??(r?Ni:process.platform==="linux"?64:32)),this.maxPending=Math.max(1,t.maxPending??(r?1024:256)),this.maxPendingBytes=r?Ri:Number.POSITIVE_INFINITY,this.diag)this.diag.batchSize=this.batchSize;for(let i=0;i<n;i++)try{let s=process.env.FAST_CACHE_NATIVE_WRITE,c=new Ci(Mi,{eval:!0,workerData:typeof Bun>"u"?void 0:process.platform==="linux"&&process.arch==="x64"?s==="0"?void 0:pr:process.platform==="darwin"&&s==="1"?yn:void 0}),d={worker:c,busy:!1,dead:!1,jobs:[]};c.on("message",(m)=>{if(this.diag){if(d.dispatchStartedAt!==void 0){let T=performance.now()-d.dispatchStartedAt;this.diag.workerBatchCount++,this.diag.workerBatchMs+=T,this.diag.workerBatchMaxMs=Math.max(this.diag.workerBatchMaxMs,T),d.dispatchStartedAt=void 0}let y=m.__diag;if(y)this.diag.workerFiles+=y.files??0,this.diag.workerJsFiles+=y.jsFiles??0,this.diag.workerNativeFiles+=y.nativeFiles??0,this.diag.workerOverwrites+=y.overwrites??0,this.diag.workerUnlinks+=y.unlinks??0,this.diag.workerChmods+=y.chmods??0,this.diag.workerFutimens+=y.futimens??0,this.diag.workerCreateMs+=y.createMs??0,this.diag.workerWriteMs+=y.writeMs??0,this.diag.workerMetaMs+=y.metaMs??0,this.diag.workerCloseMs+=y.closeMs??0}let f=d.jobs;d.jobs=[],d.busy=!1;for(let y=0;y<f.length;y++){let T=m[y];f[y].onDone(T===void 0?void 0:Error(T)),this.pending--,this.pendingBytes-=f[y].job.size}this.wakeCapacity(),this.dispatch()});let l=(m)=>{d.dead=!0;for(let f of d.jobs)f.onDone(m),this.pending--,this.pendingBytes-=f.job.size;if(d.jobs=[],d.busy=!1,!this.available)this.failQueued(m);this.wakeCapacity(),this.dispatch()};c.on("error",l),c.on("exit",()=>l(Error("write worker exited"))),this.workers.push(d)}catch{break}}get available(){return!this.closed&&this.workers.some((e)=>!e.dead)}enqueue(e,t){if(!this.available){t(Error("write pool unavailable"));return}if(!this.hasCapacity(e.size))return this.waitForCapacity(e,t);if(this.pending++,this.pendingBytes+=e.size,this.queue.push({job:e,onDone:t}),this.diag)this.diag.enqueuedJobs++,this.diag.queueDepthMax=Math.max(this.diag.queueDepthMax,this.queue.length),this.diag.pendingMax=Math.max(this.diag.pendingMax,this.pending);this.dispatch()}hasCapacity(e){if(this.pending>=this.maxPending)return!1;return this.pending===0||this.pendingBytes+e<=this.maxPendingBytes}async waitForCapacity(e,t){while(this.available&&!this.hasCapacity(e.size))if(this.diag){let r=performance.now();this.diag.capacityWaits++,await new Promise((n)=>this.capacityWaiters.push({size:e.size,resolve:n})),this.diag.capacityWaitMs+=performance.now()-r}else await new Promise((r)=>this.capacityWaiters.push({size:e.size,resolve:r}));return this.enqueue(e,t)}wakeCapacity(){while(this.capacityWaiters.length>0&&this.hasCapacity(this.capacityWaiters[0].size))this.capacityWaiters.shift().resolve()}dispatch(){if(this.closed)return;for(let e of this.workers){if(e.busy||e.dead)continue;if(this.queue.length===0)return;let t=Math.min(this.batchSize,this.queue.length),r=0;for(let i=0;i<t;i++){let s=this.queue[i].job.size;if(i&&r+s>Ti){t=i;break}r+=s}if(process.platform==="linux"&&t<this.queue.length){let i=this.queue[t].job.path,s=i.slice(0,i.lastIndexOf("/")+1),c=t;while(c>t/2&&this.queue[c-1].job.path.startsWith(s))c--;if(c>t/2)t=c}let n=this.queue.splice(0,t);if(e.busy=!0,e.jobs=n,this.diag)this.diag.dispatchBatches++,e.dispatchStartedAt=performance.now();try{let i=An(n.map((s)=>s.job));if(this.diag){let s=performance.now();e.worker.postMessage(i,[i]),this.diag.postMessageMs+=performance.now()-s}else e.worker.postMessage(i,[i])}catch(i){if(this.diag)e.dispatchStartedAt=void 0;e.busy=!1,e.jobs=[];for(let s of n)s.onDone(i),this.pending--,this.pendingBytes-=s.job.size;this.wakeCapacity()}}}failQueued(e){for(let t of this.queue.splice(0))t.onDone(e),this.pending--,this.pendingBytes-=t.job.size}diagnostics(){return this.diag?{...this.diag}:void 0}async close(){let e=this.diag?performance.now():0;if(this.closed=!0,this.failQueued(Error("write pool closed")),this.wakeCapacity(),await Promise.allSettled(this.workers.map((t)=>t.worker.terminate())),this.diag)this.diag.closeWaitMs=performance.now()-e;this.workers.length=0}}var kr=new Map,Tn=!1;function Er(e){if(!Tn)Tn=!0,process.on("exit",()=>{for(let[n,i]of kr)process.stderr.write(`leaked FileHandle fd=${n}
${i}
`)});let t=e.fd;kr.set(t,Error(`opened fd ${t}`).stack??"");let r=e.close.bind(e);return e.close=async()=>(kr.delete(t),r()),e}var Vi=16777216,Yt=Promise.resolve(),Rn=64,Yi=128,Nn=4e4,Ki=1048576,Kt=4194304,Ji=4194304,Jt=/(?:^|\/)\.{1,2}(?:\/|$)|^\/|\/\/|\/$|\0/,vr=He.O_NOFOLLOW??0,ji=8,Xi="/usr/bin/chattr";function Zi(e,t){if(process.platform!=="linux")return{status:null,error:Error("chattr is only available on Linux")};let r=Oi(e,t,{stdio:"ignore",windowsHide:!0});return{status:r.status,error:r.error}}function pt(){return process.platform==="win32"}function Qi(e){let t=e.replace(/\//g,"\\");if(/^(\\\\[?.]\\)/.test(t)||t.includes("\\\\.\\"))return"Unsafe Windows device path";let r=t.split("\\");for(let n=0;n<r.length;n++){let i=r[n];if(!i||i==="."||i==="..")continue;if(i.endsWith(".")||i.endsWith(" "))return"Unsafe Windows path component";let s=n===0&&/^[a-zA-Z]:$/.test(i);if(!s&&i.includes(":"))return"Unsafe Windows path component";if(s)continue;let c=i.split(".")[0].toLowerCase();if(/^(con|prn|aux|nul|com[1-9]|lpt[1-9])$/.test(c))return"Reserved Windows device name"}return}function es(e){let t=F.resolve(e);if(pt())t=t.toLowerCase();return t}function be(e,t){let r=e,n=t;if(pt())r=r.toLowerCase(),n=n.toLowerCase();if(r===n)return!0;let i=n.endsWith(F.sep)?n:`${n}${F.sep}`;return r.startsWith(i)}class Sr{destination;allowedRoots;concurrency;maxBuffered;umask;signal;onEntry;onWarning;deferDirectoryMetadata;blockedSymlinks;fastTar;onDeferredHardlink;state="header";remainder=Buffer.alloc(0);parsedBytes=0;currentFile;remainingData=0;remainingPadding=0;fileWritten=0;meta;pendingPax;globalPax=new Map;pendingLongName;pendingLongLink;activeFiles=0;pendingFiles=0;completedFiles=0;gcEvery=Math.max(0,parseInt(process.env.FAST_CACHE_GC_EVERY??"10000",10));bufferedBytes=0;slotWaiters=[];bufferWaiters=[];drainWaiters=[];firstError;dirSafe=new Set;lastDir="";lastDirSync="";dirPromises=new Map;symlinkParents=new Set;canonicalRootsPromise;canonicalRootsSyncCache;syncLimit;writeWorkers;writeWorkersAuto;wide=!1;archiveBytes;smallFiles=0;writePool;pendingHardlinks=[];hardlinkConcurrency;hardlinkSourceMs=0;hardlinkSafetyMs=0;hardlinkTargetPrepMs=0;hardlinkLinkMs=0;finishWriterWaitMs=0;finishHardlinkMs=0;finishDirMetaMs=0;openHandles=0;dirMeta=new Map;inlineJobs=[];inlineNative;inlineNativeChecked=!1;inlineFiles=0;inlineBytes=0;inlineHostCache;noatimeRoots;noatimeSpawn;onDirectoryCreated;noatimeCalls=0;noatimeWarned=!1;skipIdentical;cloneHardlinks;fastParent;onFirstFileStart;onFirstFileOpen;firstFileStarted=!1;firstFileOpened=!1;stats={entries:0,files:0,directories:0,symlinks:0,hardlinks:0,skipped:0,identicalSkipped:0,fileBytes:0,maxBufferedBytes:0,maxActiveFiles:0,inlineNativeFiles:0,noatimeRoots:0};constructor(e){this.destination=F.resolve(e.destination);let t=[this.destination,...e.allowedRoots??[]].map(es);this.allowedRoots=[...new Set(t)],this.concurrency=Math.max(1,e.concurrency??64),this.maxBuffered=Math.max(1048576,e.maxBufferedBytes??134217728),this.umask=e.umask??process.umask(),this.signal=e.signal,this.onEntry=e.onEntry,this.onWarning=e.onWarning,this.deferDirectoryMetadata=e.deferDirectoryMetadata===!0,this.blockedSymlinks=(e.blockedSymlinks??[]).map((l)=>F.isAbsolute(l)?F.normalize(l):F.resolve(this.destination,l)),this.fastTar=e.fastTar===!0,this.onDeferredHardlink=e.onDeferredHardlink;let r=parseInt(process.env.FAST_CACHE_HARDLINK_CONCURRENCY??"",10);this.hardlinkConcurrency=Number.isFinite(r)&&r>0?Math.min(64,Math.floor(r)):Math.min(32,this.concurrency);let n=e.noatimeRoots;this.noatimeRoots=n&&n.length>0?new Set(n.map((l)=>F.resolve(l))):void 0,this.noatimeSpawn=e.noatimeSpawn??Zi,this.onDirectoryCreated=e.onDirectoryCreated,this.skipIdentical=e.skipIdentical??process.env.FAST_CACHE_SKIP_IDENTICAL==="1",this.cloneHardlinks=e.cloneHardlinks??process.env.FAST_CACHE_CLONE_HARDLINKS==="1",this.fastParent=e.fastParent??process.env.FAST_CACHE_FAST_PARENT==="1",this.onFirstFileStart=e.onFirstFileStart,this.onFirstFileOpen=e.onFirstFileOpen;let i=process.platform==="win32"?4:process.platform==="darwin"?4:process.platform==="linux"?2:0,s=process.env.FAST_CACHE_WRITE_WORKERS;this.writeWorkersAuto=s===void 0||s==="auto";let c=Math.max(0,parseInt(s&&s!=="auto"?s:String(i),10));this.writeWorkers=c;let d=process.env.FAST_CACHE_SYNC_EXTRACT_LIMIT;this.syncLimit=d!==void 0?Math.max(0,parseInt(d,10)):c>0?262144:0}checkAllowedResolved(e,t){if(e.includes("\x00"))throw new x(`Tar entry contains a NUL byte: ${JSON.stringify(t)}`);if(pt()){if(/^[a-zA-Z]:/.test(t)||t.startsWith("//")||t.startsWith("\\\\")){if(!this.allowedRoots.some((r)=>be(e,r)))throw new x(`Tar entry escapes allowed roots: ${t}`)}}if(!this.allowedRoots.some((r)=>be(e,r)))throw new x(`Tar entry escapes allowed roots: ${t}`)}resolveEntryTarget(e){if(!e)throw new x("Tar entry has an empty name");if(pt()){let r=Qi(e);if(r)throw new x(`${r}: ${e}`)}let t;if(F.sep==="/"&&this.destination!=="/"&&!Jt.test(e))t=`${this.destination}/${e}`;else if(this.fastParent&&F.sep==="/"&&e.startsWith("/")&&!Jt.test(e)&&this.allowedRoots.some((r)=>e===r||e.startsWith(`${r}/`)))t=e;else if(this.fastParent&&F.sep==="\\"&&!e.includes("\\")&&!Jt.test(e)&&!/^[a-zA-Z]:/.test(e))t=`${this.destination}\\${e.replace(/\//g,"\\")}`;else if(this.fastParent&&F.sep==="\\"&&/^[a-zA-Z]:\//.test(e)&&!e.includes("\\")&&!Jt.test(e)){let r=e.replace(/\//g,"\\");if(this.allowedRoots.some((n)=>be(r,n)))t=r}if(t===void 0){let r=pt()?e.replace(/\//g,"\\"):e;t=F.isAbsolute(r)?F.normalize(r):F.resolve(this.destination,r),this.checkAllowedResolved(t,e)}for(let r of this.blockedSymlinks)if(t!==r&&be(t,r))throw new x(`Tar entry is below an archive symlink: ${e}`);return t}isBoundaryOrAncestor(e){if(be(this.destination,e))return!0;for(let t of this.allowedRoots)if(be(t,e))return!0;return!1}get openFileHandles(){return this.openHandles}writePoolDiagnostics(){return this.writePool?.diagnostics()}setFastTar(e){this.fastTar=e,this.refreshWide()}setArchiveBytes(e){this.archiveBytes=e,this.refreshWide()}adaptiveLargeFramed(){return this.writeWorkersAuto&&this.fastTar&&this.archiveBytes!==void 0&&this.archiveBytes>=Ji&&process.platform==="linux"&&process.arch==="x64"&&typeof Bun<"u"&&Gi()>=4}refreshWide(){this.wide=this.adaptiveLargeFramed()}workerCount(){if(!this.adaptiveLargeFramed())return this.writeWorkers;return Math.max(this.writeWorkers,4)}canonicalRoots(){return this.canonicalRootsPromise??=(async()=>{let e=[];for(let t of this.allowedRoots)try{e.push(await br(t))}catch{e.push(t)}return e})(),this.canonicalRootsPromise}canonicalRootsSync(){if(!this.canonicalRootsSyncCache){let e=[];for(let t of this.allowedRoots)try{e.push(xn(t))}catch{e.push(t)}this.canonicalRootsSyncCache=e}return this.canonicalRootsSyncCache}ensureParentSync(e){if(!this.wide||F.sep!=="/"){this.ensureDirSync(this.parentPath(e));return}let t=e.lastIndexOf("/");if(t<=0){this.ensureDirSync(F.dirname(e));return}let r=e.slice(0,t);if(this.hasSymlinkAncestor(r))throw new x(`Refusing to write through archive-created symlink: ${r}`);if(r===this.lastDirSync)return;if(this.dirSafe.has(r)){this.lastDirSync=r;return}this.ensureDirSync(r)}hasSymlinkAncestor(e){if(this.symlinkParents.size===0)return!1;for(let t of this.symlinkParents)if(be(e,t))return!0;return!1}invalidateDirectoryState(e){let t=F.resolve(e),r=(n)=>{let i=F.resolve(n);return i===t||be(i,t)};for(let n of[...this.dirSafe])if(r(n))this.dirSafe.delete(n);if(this.lastDirSync&&r(this.lastDirSync))this.lastDirSync="";if(this.lastDir&&r(this.lastDir))this.lastDir="";for(let n of[...this.dirPromises.keys()])if(r(n))this.dirPromises.delete(n);for(let n of[...this.dirMeta.keys()])if(r(n))this.dirMeta.delete(n)}async drainPendingFiles(){this.flushInline();while(this.pendingFiles>0)await new Promise((e)=>this.drainWaiters.push(e))}maybeApplyNoatime(e){if(!this.noatimeRoots?.has(e))return;if(this.noatimeCalls>=ji)return;this.noatimeCalls++;let t;try{t=this.noatimeSpawn(Xi,["+A",e])}catch(r){t={status:null,error:r}}if(t.error||t.status!==0){if(!this.noatimeWarned){this.noatimeWarned=!0;let r=t.error?.message??`chattr exited with ${t.status}`;this.onWarning?.(`Could not set no-atime on ${e}: ${r}`)}return}this.stats.noatimeRoots++}notifyDirectoryCreated(e){if(!this.onDirectoryCreated)return;try{this.onDirectoryCreated(e)}catch{}}parentPath(e){if(!this.fastParent)return F.dirname(e);let t=e.lastIndexOf(F.sep);if(t<=0)return F.dirname(e);if(pt()&&t===2&&e[1]===":")return e.slice(0,3);return e.slice(0,t)}ensureDirSync(e){if(e===this.lastDirSync&&(!this.fastParent||this.symlinkParents.size===0||!this.hasSymlinkAncestor(F.resolve(e))))return;let t=F.resolve(e);if(t===F.parse(t).root){this.dirSafe.add(t),this.lastDirSync=e;return}if(this.hasSymlinkAncestor(t))throw new x(`Refusing to write through archive-created symlink: ${t}`);if(this.dirSafe.has(t)){this.lastDirSync=e;return}let r=F.dirname(t);if(r!==t)this.ensureDirSync(r);try{Pi(t),this.dirSafe.add(t),this.lastDirSync=e,this.maybeApplyNoatime(t),this.notifyDirectoryCreated(t);return}catch(i){if(i.code!=="EEXIST")throw i}let n=qt(t);if(n.isSymbolicLink()){if(!this.isBoundaryOrAncestor(t)){let i=xn(t);if(!this.canonicalRootsSync().some((s)=>be(i,s)))throw new x(`Directory symlink points outside allowed roots: ${t}`)}}else if(!n.isDirectory())throw new x(`Expected a directory at ${t}`);this.dirSafe.add(t),this.lastDirSync=e}async ensureDir(e){if(e===this.lastDir&&(!this.fastParent||this.symlinkParents.size===0||!this.hasSymlinkAncestor(F.resolve(e))))return;let t=F.resolve(e);if(t===F.parse(t).root){this.dirSafe.add(t),this.lastDir=e;return}if(this.hasSymlinkAncestor(t))throw new x(`Refusing to write through archive-created symlink: ${t}`);if(this.dirSafe.has(t)){this.lastDir=e;return}let r=this.dirPromises.get(t);if(r)return r;let n=F.dirname(t),i=(async()=>{if(n!==t)await this.ensureDir(n);try{await Hi(t),this.dirSafe.add(t),this.lastDir=e,this.maybeApplyNoatime(t),this.notifyDirectoryCreated(t);return}catch(c){if(c.code!=="EEXIST")throw c}let s=await at(t);if(s.isSymbolicLink()){if(!this.isBoundaryOrAncestor(t)){let c=await br(t);if(!(await this.canonicalRoots()).some((l)=>be(c,l)))throw new x(`Directory symlink points outside allowed roots: ${t}`)}}else if(!s.isDirectory())throw new x(`Expected a directory at ${t}`);this.dirSafe.add(t),this.lastDir=e})();this.dirPromises.set(t,i);try{await i}finally{this.dirPromises.delete(t)}}async acquireSlot(){while(this.activeFiles>=this.concurrency)await new Promise((e)=>this.slotWaiters.push(e));if(this.activeFiles++,this.activeFiles>this.stats.maxActiveFiles)this.stats.maxActiveFiles=this.activeFiles}releaseSlot(){this.activeFiles--,this.slotWaiters.shift()?.()}async throttle(){while(this.bufferedBytes>this.maxBuffered)await new Promise((e)=>this.bufferWaiters.push(e))}notifyWrite(e){if(this.bufferedBytes-=e,this.bufferedBytes>this.stats.maxBufferedBytes)this.stats.maxBufferedBytes=this.bufferedBytes;if(this.bufferedBytes<=this.maxBuffered){let t=this.bufferWaiters.splice(0);for(let r of t)r()}}fail(e){if(!this.firstError)this.firstError=e}pendingFileDone(){if(this.pendingFiles--,this.completedFiles++,this.gcEvery>0&&this.completedFiles%this.gcEvery===0&&typeof globalThis.Bun?.gc==="function")globalThis.Bun.gc(!0);if(this.pendingFiles===0){let e=this.drainWaiters.splice(0);for(let t of e)t()}}identicalExisting(e,t,r){if(!this.skipIdentical)return!1;try{let n=qt(t);if(n.isSymbolicLink()||!n.isFile())return!1;if(n.size!==e.size)return!1;if((n.mode&4095)!==(r&4095))return!1;return Math.floor(n.mtimeMs/1e3)===Math.floor(e.mtime)}catch{return!1}}startFile(e,t){if(!this.firstFileStarted)this.firstFileStarted=!0,this.onFirstFileStart?.();let r=(e.mode||420)&~this.umask,n={target:t,mode:r,mtime:e.mtime,size:e.size,chunks:[],buffered:0,written:0,needsChmod:!1,done:!1,sync:!1,ready:Yt,flushing:Yt};if(this.currentFile=n,this.fileWritten=0,this.remainingData=e.size,this.remainingPadding=(W-e.size%W)%W,this.pendingFiles++,this.identicalExisting(e,t,r)){n.skip=!0,this.stats.identicalSkipped++;return}let i=this.syncLimit>0&&e.size<=this.syncLimit;if(n.sync=i,i)return;let s=(async()=>{await this.ensureDir(this.parentPath(t)),await this.acquireSlot();let c=He.O_WRONLY|He.O_CREAT|He.O_EXCL|vr;try{try{if(n.handle=Er(await wr(t,c,r)),this.openHandles++,!this.firstFileOpened)this.firstFileOpened=!0,this.onFirstFileOpen?.()}catch(d){let l=d.code;if(l==="EEXIST"||l==="ELOOP"){let m=await at(t).catch(()=>{return});if(m?.isDirectory()&&!m.isSymbolicLink())throw new x(`Cannot replace directory with file: ${t}`);if(m){if(await ot(t),this.invalidateDirectoryState(t),n.handle=Er(await wr(t,c,r)),this.openHandles++,!this.firstFileOpened)this.firstFileOpened=!0,this.onFirstFileOpen?.()}else if(n.handle=Er(await wr(t,c,r)),this.openHandles++,!this.firstFileOpened)this.firstFileOpened=!0,this.onFirstFileOpen?.()}else throw d}if((r&3584)!==0)n.needsChmod=!0}catch(d){throw this.fail(d),this.releaseSlot(),this.pendingFileDone(),d}})();n.ready=s,s.catch(()=>{})}async flushJob(e){if(e.chunks.length===0)return;if(await e.ready,!e.handle)throw new x(`Failed to open ${e.target}`);let t=e.chunks;e.chunks=[];let r=e.buffered;e.buffered=0;try{if(t.length===1){let n=t[0];await e.handle.write(n,0,n.byteLength,null)}else{let n=e.handle;if(typeof n.writev==="function")await n.writev(t);else for(let i of t)await e.handle.write(i,0,i.byteLength,null)}}finally{this.notifyWrite(r)}}writeData(e){let t=this.currentFile;if(!t)throw new x("Tar data appeared without a file header");if(t.skip){t.written+=e.byteLength;return}if(t.sync){t.chunks.push(e),t.buffered+=e.byteLength,t.written+=e.byteLength;return}return this.writeDataAsync(t,e)}async writeDataAsync(e,t){if(e.chunks.push(t),e.buffered+=t.byteLength,e.written+=t.byteLength,this.bufferedBytes+=t.byteLength,this.bufferedBytes>this.stats.maxBufferedBytes)this.stats.maxBufferedBytes=this.bufferedBytes;if(e.buffered>=4194304)e.flushing=e.flushing.then(()=>this.flushJob(e)),await e.flushing;if(this.bufferedBytes>this.maxBuffered)await this.throttle()}endFileData(){let e=this.currentFile;if(!e)return;if(this.currentFile=void 0,e.skip){if(e.written!==e.size)this.fail(new x(`Truncated data for ${e.target}: expected ${e.size}, got ${e.written}`));this.pendingFileDone();return}if(e.sync){if(e.written!==e.size){this.fail(new x(`Truncated data for ${e.target}: expected ${e.size}, got ${e.written}`)),this.pendingFileDone();return}if(this.writePool?.available){e.done=!0;try{return this.ensureParentSync(e.target),this.writePool.enqueue({path:e.target,chunks:e.chunks,size:e.size,mode:e.mode,mtime:e.mtime},this.workerDone)?.catch(this.workerDone)}catch(r){this.fail(r),this.pendingFileDone()}return}try{this.finishSyncFile(e)}catch(r){this.fail(r)}finally{this.pendingFileDone()}return}let t=(async()=>{await e.ready;try{if(await e.flushing,await this.flushJob(e),e.written!==e.size)throw new x(`Truncated data for ${e.target}: expected ${e.size}, got ${e.written}`);if(e.handle){if(e.needsChmod)await e.handle.chmod(e.mode);let r=e.mtime<0?new Date(e.mtime*1e3):e.mtime;await e.handle.utimes(r,r)}}finally{if(e.handle){let r=e.handle;e.handle=void 0,await r.close().catch(()=>{return}),this.openHandles--}}})().catch((r)=>{this.fail(r)}).finally(()=>{this.releaseSlot(),this.pendingFileDone()})}workerDone=(e)=>{if(e)this.fail(e);this.pendingFileDone()};finishSyncFile(e){if(e.done)return;if(e.done=!0,e.written!==e.size)throw new x(`Truncated data for ${e.target}: expected ${e.size}, got ${e.written}`);this.ensureParentSync(e.target);let t=He.O_WRONLY|He.O_CREAT|He.O_EXCL|vr,r,n=!1;try{try{r=Vt(e.target,t,e.mode)}catch(i){let s=i.code;if(s!=="EEXIST"&&s!=="ELOOP")throw i;let c=(()=>{try{return qt(e.target)}catch{return}})();if(c?.isDirectory()&&!c.isSymbolicLink())throw new x(`Cannot replace directory with file: ${e.target}`);if(c)Bi(e.target),this.invalidateDirectoryState(e.target),r=Vt(e.target,t,e.mode);else r=Vt(e.target,t,e.mode)}if(!this.firstFileOpened)this.firstFileOpened=!0,this.onFirstFileOpen?.();if((e.mode&3584)!==0)n=!0;try{if(e.chunks.length===1)Ln(r,e.chunks[0]);else if(e.chunks.length>1)try{Ii(r,e.chunks)}catch(s){let c=s.code;if(c!=="ENOSYS"&&c!=="EINVAL"&&c!=="ENOTSUP")throw s;for(let d of e.chunks)Ln(r,d)}if(n)_n(r,e.mode);let i=e.mtime<0?new Date(e.mtime*1e3):e.mtime;Mn(r,i,i)}finally{Cn(r)}}catch(i){throw i}}inlineHost(){if(this.inlineHostCache===void 0)this.inlineHostCache=process.platform==="linux"&&process.arch==="x64"&&typeof Bun<"u"&&/intel/i.test(qi()[0]?.model??"");return this.inlineHostCache}inlineEligible(){if(!this.fastTar||this.inlineFiles>=Nn)return!1;let e=this.archiveBytes;if(e===void 0||e<=0||e>Ki)return!1;if(!this.writeWorkersAuto||this.syncLimit<=0)return!1;return this.inlineHost()}inlineNativeReady(){if(!this.inlineNativeChecked)this.inlineNativeChecked=!0,this.inlineNative=vn();return this.inlineNative!==void 0}inlineEntry(e){return!this.skipIdentical&&!this.onEntry&&e<=Kt&&this.inlineEligible()&&this.inlineNativeReady()}enqueueInline(e){if(this.inlineBytes>0&&this.inlineBytes+e.size>Kt)this.flushInline();if(this.inlineJobs.push(e),this.inlineBytes+=e.size,this.inlineFiles++,this.inlineBytes>=Kt||this.inlineJobs.length>=Yi||this.inlineFiles>=Nn)this.flushInline()}finishInlineJob(e,t){this.finishSyncFile({target:e.path,mode:e.mode,mtime:e.mtime,size:e.size,chunks:[t],buffered:t.byteLength,written:e.size,needsChmod:!1,done:!1,sync:!0,ready:Yt,flushing:Yt})}flushInline(){let e=this.inlineJobs;if(e.length===0)return;this.inlineJobs=[],this.inlineBytes=0;let t;try{t=Sn(this.inlineNative,e)}catch(n){for(let i=0;i<e.length;i++)this.fail(n),this.pendingFileDone();return}if(t.status!==void 0&&t.status<0){let n=Error(`Invalid write batch layout (${t.status})`);for(let i=0;i<e.length;i++)this.fail(n),this.pendingFileDone();return}let r=t.dataOffset;for(let n=0;n<e.length;n++){let i=e[n],s=t.buffer.subarray(r,r+i.size);r+=i.size;let c=t.status===void 0?1:t.results[n];if(c===0){this.stats.inlineNativeFiles++,this.pendingFileDone();continue}if(c<0){this.fail(Error(`Cannot write ${i.path} (errno ${-c})`)),this.pendingFileDone();continue}try{this.finishInlineJob(i,s)}catch(d){this.fail(d)}this.pendingFileDone()}}async handleDirectory(e,t){if(this.syncLimit>0)this.ensureDirSync(t);else await this.ensureDir(t);if(this.stats.directories++,!this.deferDirectoryMetadata)this.dirMeta.set(t,{mode:e.mode,mtime:e.mtime})}async handleSymlink(e,t){if(await this.ensureDir(this.parentPath(t)),await this.drainPendingFiles(),this.isBoundaryOrAncestor(t))throw new x(`Cannot replace a trusted path boundary with symlink: ${t}`);try{let r=await at(t);if(r.isDirectory()&&!r.isSymbolicLink())throw new x(`Cannot replace directory with symlink: ${t}`);await ot(t),this.invalidateDirectoryState(t)}catch(r){if(r.code!=="ENOENT")throw r}await $i(e.linkname,t);try{await zi(t,e.mtime,e.mtime)}catch(r){let n=r.code;if(n!=="ENOSYS"&&n!=="EPERM"&&n!=="ENOTSUP")throw r}this.invalidateDirectoryState(t),this.symlinkParents.add(t),this.stats.symlinks++}async handleHardlink(e,t){let r=this.resolveEntryTarget(e.linkname);await this.ensureDir(this.parentPath(t)),this.pendingHardlinks.push({target:t,linkTarget:r}),this.stats.hardlinks++}async handleEntry(e){if(this.stats.entries++,this.onEntry?.(e),!this.fastTar&&e.sparse)throw new x(`Sparse tar entries are not supported: ${e.name}`);if(e.type==="pax"||e.type==="globalPax"||e.type==="longname"||e.type==="longlink")return;let t;try{t=this.resolveEntryTarget(e.name)}catch(r){throw r}switch(e.type){case"dir":await this.handleDirectory(e,t);return;case"symlink":await this.handleSymlink(e,t);return;case"hardlink":await this.handleHardlink(e,t);return;case"fifo":case"char":case"block":this.stats.skipped++,this.onWarning?.(`Skipping special file in cache archive: ${e.name}`);return;case"file":this.startFile(e,t),this.stats.files++;return}}beginMeta(e){if(e.size>Vi)throw new x(`Tar metadata entry is too large (${e.size} bytes)`);if(this.meta={entry:e,remaining:e.size,padding:(W-e.size%W)%W,chunks:[],collected:0},this.state=e.size===0?"header":"meta",e.size===0)this.applyMeta()}applyMeta(){let e=this.meta;if(!e)return;this.meta=void 0;let t=Buffer.concat(e.chunks,e.collected);switch(e.entry.type){case"globalPax":{for(let[r,n]of hr(t))this.globalPax.set(r,n);break}case"pax":{let r=new Map(this.globalPax);for(let[n,i]of hr(t))r.set(n,i);this.pendingPax=r;break}case"longname":this.pendingLongName=t.toString("utf8").replace(/\0.*$/s,"");break;case"longlink":this.pendingLongLink=t.toString("utf8").replace(/\0.*$/s,"");break}}consumeMeta(e){let t=this.meta,r=Math.min(t.remaining,e.byteLength);if(r>0)t.chunks.push(Buffer.from(e.subarray(0,r))),t.collected+=r,t.remaining-=r;if(t.remaining===0)this.applyMeta(),this.remainingPadding=(W-t.collected%W)%W,this.state=this.remainingPadding>0?"padding":"header"}beginEntryFromHeader(e,t){let n=pn(e,this.parsedBytes-W,!this.fastTar).entry;if(this.fastTar){if(n.type==="globalPax"||n.type==="longname"||n.type==="longlink")throw new x(`Fast archive contains unsupported metadata entry: ${n.type}`)}if(n.type==="pax"||n.type==="globalPax"||n.type==="longname"||n.type==="longlink"){this.beginMeta(n);return}if(this.pendingLongName!==void 0)n.name=this.pendingLongName;if(this.pendingLongLink!==void 0)n.linkname=this.pendingLongLink;if(this.pendingPax)n=gn(n,this.pendingPax);if(this.pendingLongName=void 0,this.pendingLongLink=void 0,this.pendingPax=void 0,!this.fastTar&&n.type==="file"&&n.sparse)throw new x(`Sparse tar entries are not supported: ${n.name}`);if(this.remainingData=n.size,this.fileWritten=0,this.remainingPadding=(W-n.size%W)%W,n.type==="file"){this.startFile(n,this.resolveEntryTarget(n.name));let i=t-n.size-this.remainingPadding;if(!this.inlineEntry(n.size)&&!this.writePool&&this.writeWorkers>0&&this.currentFile?.sync&&(this.fastTar||++this.smallFiles>Rn||i>Rn*1024))this.writePool=new yr(this.workerCount(),this.wide?{wide:!0}:void 0);if(this.stats.entries++,this.onEntry?.(n),this.stats.files++,this.state=n.size>0?"data":"padding",n.size===0)return this.endFileData()}else return this.state="padding",this.handleEntry(n)}async write(e){if(this.firstError)throw this.firstError;if(this.state==="done")return;this.signal?.throwIfAborted();try{let t=Buffer.isBuffer(e)?e:Buffer.from(e.buffer,e.byteOffset,e.byteLength),r=0;if(this.remainder.length>0){let n=W-this.remainder.length;if(t.length<n){this.remainder=Buffer.concat([this.remainder,t]);return}let i=Buffer.concat([this.remainder,t.subarray(0,n)]);if(this.remainder=Buffer.alloc(0),r=n,this.parsedBytes+=W,fr(i)){this.state="done";return}if(this.inlineJobs.length>0)this.flushInline();let s=this.beginEntryFromHeader(i,t.length-r);if(s)await s}while(r<t.length){if(this.firstError)throw this.firstError;switch(this.state){case"header":{if(t.length-r<W){this.remainder=Buffer.from(t.subarray(r)),r=t.length;break}let i=!this.onEntry&&this.inlineEligible()&&this.inlineNativeReady();if(this.fastTar&&!this.onEntry&&!this.pendingPax&&!this.skipIdentical&&(i||this.writePool?.available)&&t[r+156]===48&&!t[r+345]){let d=Te(t,r+124,12),l=r+W+Math.ceil(d/W)*W,m=i&&d<=Kt;if(d>=0&&d<=this.syncLimit&&l<=t.length&&(m||this.writePool?.available)){let f=t.indexOf(0,r),y=t.toString("utf8",r,f<0?r+100:Math.min(r+100,f)),T=this.resolveEntryTarget(y);this.ensureParentSync(T);let C=Te(t,r+100,8)&4095||420,w=Te(t,r+136,12),I=t.subarray(r+W,r+W+d);if(this.stats.entries++,this.stats.files++,this.stats.fileBytes+=d,this.parsedBytes+=W,this.pendingFiles++,r=l,m){this.enqueueInline({path:T,chunks:[I],size:d,mode:C&~this.umask,mtime:w});break}let b=this.writePool.enqueue({path:T,chunks:[I],size:d,mode:C&~this.umask,mtime:w},this.workerDone);if(b)await b.catch(this.workerDone);break}}let s=t.subarray(r,r+W);if(r+=W,this.parsedBytes+=W,fr(s)){this.state="done";break}if(this.inlineJobs.length>0)this.flushInline();let c=this.beginEntryFromHeader(s,t.length-r);if(c)await c;break}case"meta":{let n=this.meta.remaining;this.consumeMeta(t.subarray(r));let i=n-(this.meta?.remaining??0);if(r+=i,i===0&&this.state==="meta")r=t.length;break}case"data":{let n=t.length-r,i=Math.min(n,this.remainingData);if(i>0){if(this.currentFile){let s=this.writeData(t.subarray(r,r+i));if(s)await s;this.stats.fileBytes+=i}this.remainingData-=i,this.fileWritten+=i,r+=i}if(this.bufferedBytes>this.maxBuffered)await this.throttle();if(this.remainingData===0){if(this.state=this.remainingPadding>0?"padding":"header",this.state==="header"){let s=this.endFileData();if(s)await s}}break}case"padding":{let n=Math.min(t.length-r,this.remainingPadding);if(r+=n,this.remainingPadding-=n,this.remainingPadding===0){if(this.state="header",this.currentFile){let i=this.endFileData();if(i)await i}}break}case"done":r=t.length;break}}if(this.remainder.length>0);}catch(t){throw await this.closeCurrentAndWait().catch(()=>{return}),t}}async closeCurrentAndWait(){if(this.flushInline(),this.currentFile)await this.endFileData();while(this.pendingFiles>0)await new Promise((e)=>this.drainWaiters.push(e));await this.writePool?.close()}async finish(){let e=this.remainder.length>0&&this.state!=="done",t=this.state==="data"&&this.remainingData>0,r=this.state==="padding"&&this.remainingPadding>0,n=this.state==="meta"&&this.meta&&this.meta.remaining>0;if(e||t||r||n){if(await this.closeCurrentAndWait(),e)throw new x(`Truncated tar header (${this.remainder.length} trailing bytes)`);if(t)throw new x(`Truncated tar data (${this.remainingData} bytes missing)`);if(r)throw new x(`Truncated tar padding (${this.remainingPadding} bytes missing)`);throw new x(`Truncated tar metadata (${this.meta?.remaining??0} bytes missing)`)}let i=performance.now();await this.closeCurrentAndWait(),this.finishWriterWaitMs=performance.now()-i;let s=performance.now();await this.resolveHardlinks(),this.finishHardlinkMs=performance.now()-s;let c=performance.now();if(this.applyDirectoryMetadata(),this.finishDirMetaMs=performance.now()-c,Pe())u("identicalSkipped",this.stats.identicalSkipped),u("skipIdentical",this.skipIdentical),u("cloneHardlinks",this.cloneHardlinks),u("fastParent",this.fastParent),u("finishWriterWaitMs",this.finishWriterWaitMs),u("finishHardlinkMs",this.finishHardlinkMs),u("finishDirMetaMs",this.finishDirMetaMs),u("hardlinkSourceMs",this.hardlinkSourceMs),u("hardlinkSafetyMs",this.hardlinkSafetyMs),u("hardlinkTargetPrepMs",this.hardlinkTargetPrepMs),u("hardlinkLinkMs",this.hardlinkLinkMs),u("hardlinkCount",this.pendingHardlinks.length),u("hardlinkConcurrency",this.hardlinkConcurrency);if(this.firstError)throw this.firstError;return this.stats}async checkHardlinkSource(e){let t=performance.now();for(let c of[...this.blockedSymlinks,...this.symlinkParents])if(be(e,c))throw new x(`Hardlink target is below an archive symlink: ${e}`);let r;try{r=await br(e)}catch(c){if(c.code==="ENOENT")return this.hardlinkSafetyMs+=performance.now()-t,{status:"missing"};throw c}if(!(await this.canonicalRoots()).some((c)=>be(r,c)))throw new x(`Hardlink target escapes allowed roots: ${e}`);this.hardlinkSafetyMs+=performance.now()-t;let i=performance.now(),s;try{s=await at(e,{bigint:!0})}catch(c){if(c.code==="ENOENT")return this.hardlinkSourceMs+=performance.now()-i,{status:"missing"};throw c}if(s.isSymbolicLink()||!s.isFile())throw new x(`Hardlink source is not a regular file: ${e}`);return this.hardlinkSourceMs+=performance.now()-i,{status:"ok",dev:s.dev,ino:s.ino,size:s.size}}hardlinkPathsConflict(e,t){return e===t||be(e,t)||be(t,e)}hardlinksConflict(e,t){return this.hardlinkPathsConflict(e.target,t.target)||this.hardlinkPathsConflict(e.target,t.linkTarget)||this.hardlinkPathsConflict(t.target,e.linkTarget)}async resolveOneHardlink(e){try{let t=await this.checkHardlinkSource(e.linkTarget);if(t.status==="missing")return{status:"missing"};let r=performance.now();await this.ensureDir(this.parentPath(e.target));try{let s=await at(e.target);if(s.isDirectory()&&!s.isSymbolicLink())throw new x(`Cannot replace directory with hardlink: ${e.target}`);await ot(e.target),this.invalidateDirectoryState(e.target)}catch(s){if(s.code!=="ENOENT")throw s}this.hardlinkTargetPrepMs+=performance.now()-r;let n=performance.now();if(this.cloneHardlinks){await Ui(e.linkTarget,e.target,He.COPYFILE_FICLONE??2);let s;try{s=await at(e.target,{bigint:!0})}catch(c){throw await ot(e.target).catch(()=>{return}),c}if(s.isSymbolicLink()||!s.isFile()||s.size!==t.size)throw await ot(e.target).catch(()=>{return}),new x(`Clone source changed while copying: ${e.linkTarget}`);return this.hardlinkLinkMs+=performance.now()-n,{status:"linked"}}await Wi(e.linkTarget,e.target);let i;try{i=await at(e.target,{bigint:!0})}catch(s){throw await ot(e.target).catch(()=>{return}),s}if(i.isSymbolicLink()||!i.isFile()||i.dev!==t.dev||i.ino!==t.ino)throw await ot(e.target).catch(()=>{return}),new x(`Hardlink source changed while linking: ${e.linkTarget}`);return this.hardlinkLinkMs+=performance.now()-n,{status:"linked"}}catch(t){if(t.code==="ENOENT")return{status:"missing"};return{status:"error",error:t}}}async resolveHardlinks(){let e=this.pendingHardlinks,t=!0;while(e.length>0&&t){t=!1;let r=Array(e.length),n=[],i=0,s=-1,c,d=(m,f)=>{let y={index:m,item:f,promise:Promise.resolve()};y.promise=this.resolveOneHardlink(f).then((T)=>{if(r[m]=T,T.status==="error"){if(s<0||m<s)s=m,c=T.error}let C=n.indexOf(y);if(C>=0)n.splice(C,1)}),n.push(y)};try{while(i<e.length||n.length>0){while(i<e.length&&n.length<this.hardlinkConcurrency&&s<0){let m=e[i];if(n.some((f)=>this.hardlinksConflict(f.item,m)))break;d(i,m),i++}if(n.length===0)break;await Promise.race(n.map((m)=>m.promise))}}finally{if(n.length>0)await Promise.all(n.map((m)=>m.promise))}if(c)throw c;let l=[];for(let m=0;m<e.length;m++){let f=r[m];if(!f||f.status==="missing")l.push(e[m]);else if(f.status==="linked")t=!0}e=l}if(e.length>0){if(this.onDeferredHardlink){for(let r of e)this.onDeferredHardlink(r.target,r.linkTarget);return}throw new x(`Unresolved hardlink targets: ${e.map((r)=>r.target).join(", ")}`)}}applyDirectoryMetadata(){let e=[...this.dirMeta].sort((t,r)=>r[0].length-t[0].length);for(let[t,r]of e)try{let n=(r.mode||493)&~this.umask,i=new Date(r.mtime*1e3),s=qt(t);if(s.isSymbolicLink())continue;if(F.sep!=="/"||!s.isDirectory()){if(F.sep!=="/"){Fi(t,n),Di(t,i,i);continue}throw new x(`Expected a directory at ${t}`)}let c=Vt(t,He.O_RDONLY|(He.O_DIRECTORY??0)|vr);try{_n(c,n),Mn(c,i,i)}finally{Cn(c)}}catch(n){if(n.code!=="ENOENT")throw n}}}import{constants as Ar}from"node:fs";import*as Cr from"node:os";import*as ce from"node:path";var ts=/[*?[]/;function jt(){let e=process.env.GITHUB_WORKSPACE;return e?ce.resolve(e):process.cwd()}function rs(e){if(e==="~")return Cr.homedir();if(e.startsWith("~/")||e.startsWith("~\\"))return ce.join(Cr.homedir(),e.slice(2));return e}function ns(e){let t=e.trim();if(!t)return t;t=rs(t);let r=t.split(/[\\/]+/);for(let n=0;n<r.length;n++){if(r[n]==="..")throw new ze(`Invalid pattern '${e}'. Relative pathing '.' and '..' is not allowed.`);if(r[n]==="."&&n!==0)throw new ze(`Invalid pattern '${e}'. Relative pathing '.' and '..' is not allowed.`)}return t}function is(e){let t=e.trim(),r=!1;while(t.startsWith("!"))r=!r,t=t.slice(1).trim();return{negate:r,value:t}}function ss(e,t){return ce.isAbsolute(e)?ce.normalize(e):ce.resolve(t,e)}function as(e){return ts.test(e)}function os(e,t){let r=ss(ns(e),t),n=ce.parse(r),s=r.slice(n.root.length).split(ce.sep).filter(Boolean),c=[];for(let d of s){if(as(d))break;c.push(d)}return c.length>0?ce.join(n.root,...c):n.root}function _r(e,t=jt()){let r=new Set([ce.resolve(t)]);for(let n of e){let{negate:i,value:s}=is(n);if(i||!s||s.startsWith("#"))continue;try{r.add(ce.resolve(os(s,t)))}catch{}}return[...r]}var ao=Ar.S_IXUSR|Ar.S_IXGRP|Ar.S_IXOTH;import{closeSync as Oo,constants as Pn,createReadStream as Fo,lstatSync as Po,mkdtempSync as Bo,openSync as Do,opendirSync as Io,readFileSync as Uo,readdirSync as Wo,readlinkSync as zo,readSync as Ho,rmSync as $o}from"node:fs";import{createRequire as cs}from"node:module";var mo=cs(import.meta.url);import{closeSync as yo,constants as On,createReadStream as wo,lstatSync as bo,openSync as ko,readdirSync as Eo,readSync as vo,readlinkSync as So}from"node:fs";var _o=On.O_RDONLY|(On.O_NOFOLLOW??0);var Yo=process.platform==="darwin"?{2:"ENOENT",12:"ENOMEM",13:"EACCES",20:"ENOTDIR",22:"EINVAL",24:"EMFILE",55:"ENOBUFS",62:"ELOOP",63:"ENAMETOOLONG"}:{2:"ENOENT",12:"ENOMEM",13:"EACCES",20:"ENOTDIR",22:"EINVAL",24:"EMFILE",36:"ENAMETOOLONG",40:"ELOOP",105:"ENOBUFS"};var Ko=Pn.O_RDONLY|(Pn.O_NOFOLLOW??0);var Mr=new Uint8Array([81,42,77,24,0,0,0,0]);function xr(e){return e.byteLength>=4&&e[0]===80&&e[1]===42&&e[2]===77&&e[3]===24}function Bn(e){return xr(e)||e.byteLength>=4&&e[0]===81&&e[1]===42&&e[2]===77&&e[3]===24}class Xt{buffer=Buffer.alloc(0);iterator;constructor(e,t){this.iterator=async function*(){if(e.byteLength>0)yield e;yield*t}()[Symbol.asyncIterator]()}async read(e){while(this.buffer.byteLength<e){let r=await this.iterator.next();if(r.done)throw Error(`Framed archive ended ${e-this.buffer.byteLength} bytes early`);this.buffer=Buffer.concat([this.buffer,Buffer.from(r.value)])}let t=this.buffer.subarray(0,e);return this.buffer=this.buffer.subarray(e),t}async*take(e){let t=e;while(t>0){if(this.buffer.byteLength===0){let n=await this.iterator.next();if(n.done)throw Error(`Framed archive ended ${t} bytes early`);this.buffer=Buffer.from(n.value)}let r=Math.min(t,this.buffer.byteLength);yield this.buffer.subarray(0,r),this.buffer=this.buffer.subarray(r),t-=r}}async readExact(e){let t=Buffer.allocUnsafe(e),r=0;while(r<e){if(this.buffer.byteLength===0){let i=await this.iterator.next();if(i.done)throw Error(`Framed archive ended ${e-r} bytes early`);this.buffer=Buffer.from(i.value)}let n=Math.min(e-r,this.buffer.byteLength);this.buffer.copy(t,r,0,n),this.buffer=this.buffer.subarray(n),r+=n}return t}async drain(){this.buffer=Buffer.alloc(0);while(!(await this.iterator.next()).done);}}async function Lr(e){let t=await e.read(8),r=t.readUInt32LE(0);if(r<407710288||r>407710303)throw Error(`Expected a skippable frame, got magic 0x${r.toString(16)}`);let n=t.readUInt32LE(4);if(n>16777216)throw Error(`Framed archive metadata is too large: ${n} bytes`);let i=await e.read(n);return JSON.parse(i.toString("utf8"))}async function ms(e,t){let r=$t("zstd");if(!r)throw Error("Frame is not zstd compressed");let n=(async()=>{for await(let i of r)we("decompressed",i.byteLength),await t.write(i)})();n.catch((i)=>r.destroy(i));try{for await(let i of e)if(!r.write(i))await xt(r);r.end(),await n}catch(i){throw r.destroy(i),await n.catch(()=>{return}),i}}async function Dn(e,t,r){let n=new Xt(e,t);while(!0){let i=await Lr(n);if(i.t==="f"){if(typeof i.n!=="number"||i.n<0)throw Error("Framed archive has an invalid frame length");await ms(n.take(i.n),r);continue}if(i.t==="FCA")continue;await n.drain();return}}import{Worker as ps}from"node:worker_threads";var gs=`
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
`;class Tr{concurrency;workers=[];queue=[];nextId=1;closed=!1;constructor(e){this.concurrency=e;let t=Math.max(1,Math.floor(e));for(let r=0;r<t;r++){let n=new ps(gs,{eval:!0}),i={worker:n,busy:!1,dead:!1};n.on("message",(s)=>this.onMessage(i,s)),n.on("error",(s)=>this.failWorker(i,s)),n.on("exit",(s)=>{if(!this.closed)this.failWorker(i,Error(`frame decode worker exited ${s}`))}),this.workers.push(i)}}get available(){return this.workers.filter((e)=>!e.dead).length}decode(e,t=!1){if(this.closed)return Promise.reject(Error("frame decoder pool is closed"));return new Promise((r,n)=>{this.queue.push({id:this.nextId++,input:e,discard:t,resolve:r,reject:n}),this.dispatch()})}dispatch(){if(this.closed)return;for(let e of this.workers){if(e.dead||e.busy)continue;let t=this.queue.shift();if(!t)return;e.busy=!0,e.job=t;try{let r=t.input;if(!(r.byteOffset===0&&r.byteLength===r.buffer.byteLength&&!(r.buffer instanceof SharedArrayBuffer))){let i=new Uint8Array(r.byteLength);i.set(r),r=i}e.worker.postMessage({id:t.id,input:r,discard:t.discard},[r.buffer])}catch(r){e.busy=!1,e.job=void 0,t.reject(r)}}}onMessage(e,t){let r=e.job;if(e.busy=!1,e.job=void 0,!r||t.id!==r.id)return;if(t.error!==void 0)r.reject(Error(String(t.error)));else r.resolve({output:t.output??null,bytes:Number(t.bytes)||0});this.dispatch()}failWorker(e,t){if(e.dead)return;e.dead=!0,e.busy=!1;let r=e.job;if(e.job=void 0,r?.reject(t),this.available===0)while(this.queue.length)this.queue.shift().reject(t);else this.dispatch()}async close(){if(this.closed)return;this.closed=!0;let e=Error("frame decoder pool closed");while(this.queue.length)this.queue.shift().reject(e);await Promise.all(this.workers.map(async(t)=>{t.dead=!0,t.job?.reject(e),t.job=void 0,await t.worker.terminate()}))}}async function In(e,t,r,n,i={}){let s=i.discard===!0;if(!s&&!r)throw Error("feedFramedStreamParallel needs a sink unless discard=true");let c=new Xt(e,t),d=Math.max(1,n.concurrency+1),l=[],m=!1,f=!1,y,T,C,w=0,I=()=>{let L=T;T=void 0,L?.()},b=()=>{let L=C;C=void 0,L?.()},S=(async()=>{try{for(;;){if(m)return;let L=await Lr(c);if(L.t==="f"){if(typeof L.n!=="number"||L.n<0)throw Error("Framed archive has an invalid frame length");let Z=await c.readExact(L.n);while(!m&&l.length>=d)await new Promise((q)=>{C=q});if(m)return;let U=w++,P=n.decode(Z,s);P.catch(()=>{return}),l.push({index:U,promise:P}),I();continue}if(L.t==="FCA")continue;await c.drain();return}}catch(L){y=L}finally{f=!0,I()}})(),k=0,M=0;try{for(;;){if(l.length>0){let L=l.shift();if(l.length<d)b();let Z=await L.promise;if(k++,M+=Z.bytes,!s&&Z.output)await r.write(Z.output);continue}if(f){if(y)throw y;break}await new Promise((L)=>{T=L})}}finally{m=!0,b(),I(),await S.catch(()=>{return}),await Promise.allSettled(l.map((L)=>L.promise))}return{frames:k,decompressedBytes:M}}import{createHash as ys}from"node:crypto";import{accessSync as ws,constants as bs,statSync as ks}from"node:fs";import*as Un from"node:path";function Es(e){let t=globalThis.Bun?.CryptoHasher;if(t)try{return new t("sha256").update(e).digest("hex")}catch{}return ys("sha256").update(e).digest("hex")}function Zt(e,t,r=!1,n=process.platform){let i=e.slice();if(t)i.push(t);if(n==="win32"&&!r)i.push("windows-only");return i.push(dn),Es(i.join("|"))}function vs(e){let t=process.env.PATH??"",r=process.platform==="win32"?";":":",n=process.platform==="win32"?(process.env.PATHEXT??".EXE;.CMD;.BAT;.COM").split(";"):[""];for(let i of t.split(r)){if(!i)continue;for(let s of n){let c=Un.join(i,`${e}${s}`);try{if(!ks(c).isFile())continue;if(process.platform!=="win32")ws(c,bs.X_OK);return c}catch{}}}return}function Rr(){let e=(process.env.FAST_CACHE_COMPRESSION??"").trim().toLowerCase();if(e==="gzip")return"gzip";if(e==="zstd"||e==="zstd-without-long")return"zstd-without-long";let t=globalThis.Bun?.which;if(typeof t==="function")try{if(t("zstd"))return"zstd-without-long";return"gzip"}catch{}return vs("zstd")?"zstd-without-long":"gzip"}var Ss=[8,0,3,6,19,31,12,4,11,14,5,32,2,10,7,13,15,30,1,18,9,16,17],yc=Ss.map((e)=>`productionresultssa${e}.blob.core.windows.net`);function Wn(e){return new Promise((t)=>setTimeout(t,e))}function Nr(e){return e===429||e===502||e===503||e===504||e>=500}var Qt={requests:0,retries:0,status429:0,status503:0};function As(e,t){if(Qt.requests++,e===429)Qt.status429++;if(e===503)Qt.status503++;if(t)Qt.retries++}function zn(e,t){return`${e.endsWith("/")?e:`${e}/`}${t}`}async function er(e,t,r={}){let n=r.attempts??un,i=r.delayMs??fn,s;for(let c=1;c<=n;c++){let d=new Headers(t.headers);if(d.set("User-Agent",Mt),r.token)d.set("Authorization",`Bearer ${r.token}`);for(let[l,m]of Object.entries(r.headers??{}))d.set(l,m);try{let l=await fetch(e,{...t,headers:d,signal:r.signal});As(l.status,!l.ok&&c<n&&Nr(l.status));let m=await l.text(),f;try{f=m?JSON.parse(m):{}}catch{f={}}if(l.ok)return{status:l.status,headers:l.headers,body:f,text:m};let y=f.message??f.msg??m??`Cache service responded with ${l.status}`;if(c<n&&Nr(l.status)){he(`HTTP ${l.status} from ${e}; retrying in ${i} ms`),await Wn(i),s=new oe(y,l.status);continue}throw new oe(y,l.status)}catch(l){if(l instanceof oe&&!Nr(l.statusCode??0))throw l;if(s=l,c<n){he(`Request to ${e} failed: ${l.message}; retrying`),await Wn(i);continue}throw l}}throw s instanceof Error?s:Error(String(s))}function Cs(e,t,r,n){return{async*[Symbol.asyncIterator](){let i=!1;try{while(!0){let s,c=new Promise((m,f)=>{s=setTimeout(()=>{r.abort(),f(Error(`Download made no progress for ${t} ms`))},t)}),d;try{d=await Promise.race([e.next(),c])}finally{if(s)clearTimeout(s)}if(d.done){i=!0;return}let l=d.value instanceof Uint8Array?d.value:new Uint8Array(d.value);if(l.byteLength===0)continue;n(l),yield l}}finally{if(!i){r.abort();try{await e.return?.()}catch{}}}}}}async function ke(e,t,r,n={}){let i=t.headers.get("content-length"),s=i?parseInt(i,10):void 0,c=t.body;if(!c)throw new oe("Download response has no body",t.status);let d=c[Symbol.asyncIterator](),l=n.idleTimeoutMs??3e4,m=n.onChunk??(()=>{return}),f=0,y=new Uint8Array(0);while(y.byteLength<4){let C,w=new Promise((S,k)=>{C=setTimeout(()=>{r.abort(),k(Error(`Download made no progress for ${l} ms`))},l)}),I;try{I=await Promise.race([d.next(),w])}finally{if(C)clearTimeout(C)}if(I.done)break;let b=I.value instanceof Uint8Array?I.value:new Uint8Array(I.value);if(b.byteLength===0)continue;f+=b.byteLength,m(b),y=y.byteLength?Buffer.concat([y,b]):b}let T=Cs(d,l,r,(C)=>{f+=C.byteLength,m(C)});if(y.byteLength>0)ae("downloadFirstChunk");return{status:t.status,contentLength:s,first:y,rest:T,bytesRead:()=>f,url:e}}async function ct(e,t={}){let r=new AbortController,n=()=>r.abort();t.signal?.addEventListener("abort",n,{once:!0});let i=new Headers(t.headers);i.set("User-Agent",Mt);let s;ae("downloadRequestStart");try{s=await fetch(e,{method:"GET",headers:i,redirect:"follow",signal:r.signal})}catch(c){throw t.signal?.removeEventListener("abort",n),c}if(ae("downloadResponseHeaders"),!s.ok){let c=await s.text().catch(()=>"");throw t.signal?.removeEventListener("abort",n),new oe(c||`Download failed with ${s.status}`,s.status)}return ke(e,s,r,{idleTimeoutMs:t.idleTimeoutMs,onChunk:(c)=>we("download",c.byteLength)})}function _s(e){let t=Ut();if(!t)throw Error("Cache Service Url not found, unable to restore cache.");return zn(t,`_apis/artifactcache/${e}`)}var Ms="application/json;api-version=6.0-preview.1",Gn={version:"v1",async getCacheEntry(e,t,r,n,i){let s=[e,...t],c=Zt(r,n,i),d=`cache?keys=${encodeURIComponent(s.join(","))}&version=${c}`,l=await er(_s(d),{method:"GET"},{token:_t(),headers:{Accept:Ms},attempts:2});if(l.status===204)return null;let m=l.body.archiveLocation;if(!m){let f=`Cache service responded with ${l.status}`;if(l.status===403&&l.text.includes("cache read denied:"))throw new oe(l.text,l.status);throw Error(f)}return Pt(m),{cacheKey:l.body.cacheKey??"",archiveLocation:m,version:c}}};function Ls(e){let t=Ut();if(!t)throw Error("Cache Service Url not found, unable to restore cache.");return new URL(`/twirp/${ln}/${e}`,t).href}async function Ts(e,t){return(await er(Ls(e),{method:"POST",headers:{"Content-Type":"application/json",Accept:"application/json"},body:JSON.stringify(t)},{token:_t(),attempts:5,delayMs:3e3})).body}var qn={version:"v2",async getCacheEntry(e,t,r,n,i){let s=Zt(r,n,i),c={key:e,version:s};if(t.length>0)c.restore_keys=t;let d;try{d=await Ts("GetCacheEntryDownloadURL",c)}catch(l){if(l instanceof oe&&l.statusCode===403&&l.message.includes("cache read denied:"))throw l;throw l}if(!d.ok)return he(`Cache not found for version ${s} of keys: ${[e,...t].join(", ")}`),null;if(!d.signed_download_url)throw Error("Cache not found.");return Pt(d.signed_download_url),{cacheKey:d.matched_key||e,archiveLocation:d.signed_download_url,version:s}}};var gt=1048576,Yn=256*gt,tr=32;function yt(e){let t=e?/^bytes\s+(\d+)-(\d+)\/(\d+)$/.exec(e.trim()):null;if(!t)throw Error("Range response has a missing or malformed Content-Range header");let r=Number(t[1]),n=Number(t[2]),i=Number(t[3]);if(!Number.isSafeInteger(r)||!Number.isSafeInteger(n)||!Number.isSafeInteger(i))throw Error("Range response has a non-numeric Content-Range header");if(n<r||i<=n)throw Error(`Range response has an invalid Content-Range ${r}-${n}/${i}`);return{start:r,end:n,total:i}}function Kn(e,t,r,n){if(n>50)return Math.min(t,e+1);if(r>100&&r>n*2)return Math.max(2,e-1);return e}function Fr(e){let t=Number(process.env.FAST_CACHE_RANGE_BLOCK_BYTES);if(Number.isInteger(t)&&t>=65536&&t<=128*gt)return t;return e>=8?8*gt:4*gt}function Rs(e){if(e===void 0)return 1;let t=Number(e);return Number.isInteger(t)&&t>=1&&t<=tr?t:1}function Jn(e=process.env,t=process.platform,r=typeof Bun<"u"){if(!r)return 1;let n=e.FAST_CACHE_DOWNLOAD_CONCURRENCY;if(n!==void 0)return Rs(n);if(Wt(e,t))return 16;if(sn(e,t))return 8;if(an(e,t))return 8;return 1}function jn(e){try{let t=new URL(e);return t.protocol==="https:"&&t.hostname.endsWith(".blob.core.windows.net")}catch{return!1}}function qe(e,t,r,n,i,s){let c={Range:`bytes=${t}-${r}`,"Accept-Encoding":"identity","User-Agent":Mt};if(n)c["If-Match"]=n;let d=setTimeout(()=>i.abort(),s);return fetch(e,{method:"GET",headers:c,redirect:"follow",signal:i.signal}).finally(()=>clearTimeout(d))}function se(e,t){let r=process.env[e];if(r===void 0||r==="")return t;let n=Number(r);return Number.isFinite(n)&&n>0?n:t}function dt(e){let t=new AbortController;if(e.signal.aborted)t.abort();else e.signal.addEventListener("abort",()=>t.abort(),{once:!0});return t}async function Ns(e,t={}){let r=(process.env.FAST_CACHE_RANGE_VARIANT??"").trim().toUpperCase(),n=(o)=>r.includes(o),i=t.idleTimeoutMs??3e4,s=Math.min(tr,Math.max(1,Math.floor(t.concurrency??1))),c=Math.max(1,Math.floor(t.blockBytes??Fr(s))),d=Math.floor(se("FAST_CACHE_RANGE_INITIAL_BYTES",524288)),l=n("B")?Math.max(1,Math.min(c,d)):c,m=n("C")?Math.floor(se("FAST_CACHE_RANGE_PREFIX_RANGES",2)):0,f=n("C")?Math.max(1,Math.min(c,Math.floor(se("FAST_CACHE_RANGE_PREFIX_BYTES",1048576)))):c,y=n("D"),T=Math.max(1,Math.floor(se("FAST_CACHE_RANGE_PRIORITY_AHEAD",4))),C=n("E"),w=n("F"),I=Math.max(20,Math.floor(se("FAST_CACHE_RANGE_SLOW_MS",400))),b=w?Math.floor(se("FAST_CACHE_RANGE_MAX_HEDGES",4)):0,S=w?Math.max(1,Math.floor(se("FAST_CACHE_RANGE_MAX_CONCURRENT_HEDGES",2))):0,k=Math.max(2,Math.floor(se("FAST_CACHE_RANGE_SPLIT_PARTS",2))),M=Math.floor(se("FAST_CACHE_RANGE_RESERVE_CONNECTIONS",2)),L=(C||w)&&s>1?Math.min(s-1,Math.max(1,M)):0,Z=L,U=Math.max(1,s-L),P=new AbortController,q=()=>P.abort();t.signal?.throwIfAborted(),t.signal?.addEventListener("abort",q,{once:!0});let D={wireBytes:0,logicalBytes:0,requests:0,hedges:0,splits:0,splitParts:0,hedgeReservedBytes:0,duplicateBytes:0},z=(o)=>{D.logicalBytes+=o.byteLength,we("download",o.byteLength)},Q=Pe()?[]:null,me=performance.now(),X=()=>Math.round((performance.now()-me)*10)/10,re=(o,h)=>{if(!Q)return;Q[o]={index:o,...h}},V=(o,h,g)=>{if(Q&&Q[o])Q[o][h]=g},ee=()=>{t.signal?.removeEventListener("abort",q),P.abort()},Ee=async()=>(ee(),ct(e,{idleTimeoutMs:i,signal:t.signal}));ae("downloadRequestStart");let N=dt(P);D.requests++;let J=await qe(e,0,l-1,void 0,N,i);ae("downloadResponseHeaders"),re(0,{bytes:0,startMs:0,headersMs:X(),firstChunkMs:null,bodyDoneMs:null,yieldMs:null,consumerWaitMs:null});let ue=(o)=>{D.wireBytes+=o.byteLength,z(o)};if(J.status===200)return t.signal?.removeEventListener("abort",q),ke(e,J,N,{idleTimeoutMs:i,onChunk:ue});if(J.status!==206)return N.abort(),Ee();let H;try{H=yt(J.headers.get("content-range"))}catch(o){throw N.abort(),ee(),o}let ve=H.total,de=Math.min(l,ve)-1;if(H.start!==0||H.end!==de)throw N.abort(),ee(),Error(`Range response ${H.start}-${H.end} does not match 0-${de}/${ve}`);let A=J.headers.get("content-length");if(A!==null&&Number(A)!==H.end-H.start+1)throw N.abort(),ee(),Error("Range response Content-Length does not match Content-Range");let B=J.headers.get("etag");if(!B||B.startsWith("W/"))return N.abort(),Ee();let ne=H.end-H.start+1;V(0,"bytes",ne);let Y;try{Y=await ke(e,J,N,{idleTimeoutMs:i,onChunk:ue}),V(0,"firstChunkMs",X())}catch(o){throw N.abort(),ee(),o}if(Y.first.byteLength>ne)throw N.abort(),ee(),Error("Initial range exceeded the expected bytes");let ie=[],j=de+1,Se=0;while(j<ve){let o=Se<m?f:c,h=Math.min(j+o,ve)-1;ie.push({start:j,end:h,size:h-j+1}),j=h+1,Se++}let Ae=Number(process.env.FAST_CACHE_RANGE_MAX_DUPLICATE_PCT??"5"),Be=Number.isFinite(Ae)?Math.max(0,Math.min(100,Ae)):5,De=Math.floor(se("FAST_CACHE_RANGE_MAX_DUPLICATE_BYTES",16777216)),Ce=Math.min(Math.floor(ve*Be/100),De),Re=[],pe=new Set,lt=0,K=-1,Ve=0,ge,Ze=!1,Ne=0,Qe=0,et=0,tt=[],Tt=()=>new Promise((o)=>{if(P.signal.aborted||Ze){o(!1);return}if(Ne<Z){Ne++,o(!0);return}tt.push(o)}),wt=()=>{Ne=Math.max(0,Ne-1);while(Ne<Z&&tt.length>0){let o=tt.shift();Ne++,o(!0)}},Rt=()=>{while(tt.length>0)tt.shift()(!1)},ut=(o,h,g)=>{if(o.status===412)throw Error("ETag changed while downloading; range request rejected");if(o.status===200)throw Error("Server ignored the Range header on a subsequent request");if(o.status!==206)throw new oe(`Range request failed with ${o.status}`,o.status);let _=yt(o.headers.get("content-range"));if(_.start!==h||_.end!==g||_.total!==ve)throw Error(`Range response ${_.start}-${_.end}/${_.total} does not match requested ${h}-${g}/${ve}`);if(o.headers.get("etag")!==B)throw Error("ETag changed while downloading");let R=o.headers.get("content-length"),v=g-h+1;if(R!==null&&Number(R)!==v)throw Error("Range response Content-Length does not match Content-Range")},Nt=(o)=>{let h=Q?.[o.index+1];if(h&&h.headersMs===null)h.headersMs=X()},bt=(o)=>{let h=Q?.[o.index+1];if(h&&h.firstChunkMs===null)h.firstChunkMs=X()},Ye=(o)=>{if(o.settled)return;o.settled=!0,V(o.index+1,"bodyDoneMs",X());for(let h of o.controllers)h.abort();if(o.controllers.clear(),Ve++,Ve===ie.length)ae("downloadNetworkLastByte");o.resolve(o.buffer)},kt=(o,h)=>{if(ge===void 0)ge=h;for(let g of Re){if(!g||g.settled)continue;g.settled=!0;for(let _ of g.controllers)_.abort();g.controllers.clear(),g.reject(ge)}P.abort()},ir=async(o)=>{let h=dt(P);o.controllers.add(h),D.requests++;try{let g=await qe(e,o.start,o.end,B,h,i);if(o.settled||h.signal.aborted)return;Nt(o),ut(g,o.start,o.end);let _=await ke(e,g,h,{idleTimeoutMs:i}),R=0,v=(O)=>{if(o.settled||h.signal.aborted)return;if(R+O.byteLength>o.size)throw Error(`Range ${o.index} exceeded the expected ${o.size} bytes`);o.buffer.set(O,R),R+=O.byteLength,o.received=R,D.wireBytes+=O.byteLength,bt(o)};if(_.first.byteLength>0)v(_.first);for await(let O of _.rest){if(o.settled||h.signal.aborted)break;v(O)}if(o.settled||h.signal.aborted)return;if(R!==o.size)throw Error(`Range ${o.index} ended after ${R} of ${o.size} bytes`);Ye(o)}catch(g){if(h.signal.aborted||o.settled)return;kt(o,g)}finally{if(o.controllers.delete(h),!h.signal.aborted)h.abort()}},sr=async(o,h,g,_)=>{if(!await Tt())return!1;let v=dt(P);o.controllers.add(v),D.requests++;let O=!1;try{let te=await qe(e,h,g,B,v,i);if(o.settled||v.signal.aborted)return!1;Nt(o),ut(te,h,g);let Oe=await ke(e,te,v,{idleTimeoutMs:i}),Ie=g-h+1,Fe=0,Ue=(_e)=>{if(o.settled||v.signal.aborted)return;if(Fe+_e.byteLength>Ie)throw Error(`Range ${o.index} split part exceeded the expected ${Ie} bytes`);o.buffer.set(_e,_+Fe),Fe+=_e.byteLength,D.wireBytes+=_e.byteLength,bt(o)};if(Oe.first.byteLength>0)Ue(Oe.first);for await(let _e of Oe.rest){if(o.settled||v.signal.aborted)break;Ue(_e)}if(o.settled||v.signal.aborted)return!1;if(Fe!==Ie)throw Error(`Range ${o.index} split part ended after ${Fe} of ${Ie} bytes`);return O=!0,!0}catch(te){if(v.signal.aborted||o.settled)return!1;return kt(o,te),!1}finally{if(o.controllers.delete(v),!v.signal.aborted)v.abort();wt()}},ar=(o)=>{if(!C||o.splitStarted||o.settled)return!1;o.splitStarted=!0,o.hedgeAttempts=b,D.splits++;let h=o.received;for(let O of[...o.controllers])O.abort();o.controllers.clear();let g=o.size-h;if(g<=0)return Ye(o),!0;let _=Math.min(k,g),R=Math.ceil(g/_),v=[];for(let O=h;O<o.size;O+=R){let te=Math.min(o.size,O+R)-1;D.splitParts++,v.push(sr(o,o.start+O,o.start+te,O))}return Promise.all(v).then((O)=>{if(o.settled)return;if(O.every(Boolean))o.received=o.size,Ye(o)}).catch((O)=>{if(!o.settled)kt(o,O)}),!0},Ke=(o)=>{if(!w||o.splitStarted||o.settled)return!1;if(o.hedgeAttempts>0||D.hedges>=b)return!1;if(Qe>=S)return!1;if(Ne>=Z)return!1;let h=o.received,g=o.size-h;if(g<=0)return!1;if(D.duplicateBytes+et+g>Ce)return!1;o.hedgeAttempts++,D.hedges++,D.hedgeReservedBytes+=g,et+=g,Qe++,Ne++;let _=o.start+h,R=o.end,v=dt(P);o.controllers.add(v),D.requests++;let O=new Uint8Array(g),te=0,Oe=!1,Ie=!1,Fe=(Ue)=>{if(Oe)return;Oe=!0,et=Math.max(0,et-g),Qe=Math.max(0,Qe-1),D.duplicateBytes+=Math.max(0,Ue)};return(async()=>{try{let Ue=await qe(e,_,R,B,v,i);if(o.settled||v.signal.aborted)return;ut(Ue,_,R);let _e=await ke(e,Ue,v,{idleTimeoutMs:i}),We=0,ye=(fe)=>{if(o.settled||v.signal.aborted)return;if(We+fe.byteLength>g)throw Error(`Range ${o.index} hedge exceeded the expected ${g} bytes`);O.set(fe,We),We+=fe.byteLength,te+=fe.byteLength,D.wireBytes+=fe.byteLength};if(_e.first.byteLength>0)ye(_e.first);for await(let fe of _e.rest){if(o.settled||v.signal.aborted)break;ye(fe)}if(o.settled||v.signal.aborted)return;if(We!==g)throw Error(`Range ${o.index} hedge ended after ${We} of ${g} bytes`);for(let fe of[...o.controllers])if(fe!==v)fe.abort();let $e=o.received,ft=$e-h;if(ft<g)o.buffer.set(O.subarray(ft),$e);o.received=o.size,Ie=!0,Fe(Math.max(0,$e-h)),Ye(o)}catch{}finally{if(!Ie)Fe(te);if(o.controllers.delete(v),!v.signal.aborted)v.abort();wt()}})(),!0},Ot=(o)=>{let h=Re[o];if(h)return h;let g=ie[o],_,R,v=new Promise((te,Oe)=>{_=te,R=Oe});v.catch(()=>{return});let O={index:o,start:g.start,end:g.end,size:g.size,buffer:new Uint8Array(g.size),received:0,settled:!1,hedgeAttempts:0,splitStarted:!1,controllers:new Set,promise:v,resolve:_,reject:R};return Re[o]=O,pe.add(o),re(o+1,{bytes:g.size,startMs:X(),headersMs:null,firstChunkMs:null,bodyDoneMs:null,yieldMs:null,consumerWaitMs:null,consumerWaitStartMs:null}),ir(O),O},a=(o)=>{while(ge===void 0&&lt<ie.length&&pe.size<o&&(!y||lt<=K+T))Ot(lt++)},p=async function*(o,h,g){let _=0;for await(let R of o){if(_+=R.byteLength,_>h)throw Error(`${g} exceeded the expected ${h} bytes`);yield R}if(_!==h)throw Error(`${g} ended after ${_} of ${h} bytes`)},E=(o,h)=>new Promise((g,_)=>{let R=!1,v=setTimeout(()=>{if(R)return;R=!0,g(null)},h);v.unref?.(),o.then((O)=>{if(R)return;R=!0,clearTimeout(v),g(O)},(O)=>{if(R)return;R=!0,clearTimeout(v),_(O)})});a(Math.max(1,U-1));let G={[Symbol.asyncIterator](){return async function*(){try{try{if(yield*p(Y.rest,ne-Y.first.byteLength,"Initial range"),V(0,"bodyDoneMs",X()),V(0,"yieldMs",X()),V(0,"consumerWaitMs",0),ie.length===0)ae("downloadNetworkLastByte")}catch(o){throw ge??o}a(U);for(let o=0;o<ie.length;o++){if(ge!==void 0)throw ge;K=o,a(U);let h=Ot(o),g=performance.now();V(o+1,"consumerWaitStartMs",X());let _=null;for(;;){if(_=await E(h.promise,I).catch((v)=>{throw ge??v}),_!==null)break;let R=!1;if(C&&!h.splitStarted&&!h.settled)R=ar(h);else if(w&&!h.splitStarted&&h.hedgeAttempts===0&&!h.settled)R=Ke(h);if(!R){_=await h.promise.catch((v)=>{throw ge??v});break}}V(o+1,"consumerWaitMs",Math.round((performance.now()-g)*10)/10),V(o+1,"yieldMs",X()),pe.delete(o),Re[o]=void 0,a(U),z(_),yield _}}finally{Ze=!0,t.signal?.removeEventListener("abort",q);for(let o of Re){if(!o)continue;for(let h of o.controllers)h.abort();o.controllers.clear()}if(Rt(),P.abort(),!N.signal.aborted)N.abort();if(u("rangeVariant",r),u("rangeLogicalBytes",D.logicalBytes),u("rangeWireBytes",D.wireBytes),u("rangeDuplicateBytes",Math.max(0,D.wireBytes-D.logicalBytes)),u("rangeHedgeDuplicateBytes",D.duplicateBytes),u("rangeHedgeReservedBytes",D.hedgeReservedBytes),u("rangeMaxDuplicateBytes",Ce),u("rangeRequestCount",D.requests),u("rangeHedgeCount",D.hedges),u("rangeSplitCount",D.splits),u("rangeSplitParts",D.splitParts),Q)u("downloadRangeEvents",Q),u("downloadRangeCount",Q.length)}}()}};return{status:206,contentLength:ve,first:Y.first,rest:G,bytesRead:()=>D.logicalBytes,url:e,concurrency:U}}function Os(e){if(!e.isBlocking)return!1;if(e.remainingBytes<=0||e.remainingBytes<e.minRemainingBytes)return!1;if(e.activePumps>=e.concurrency)return!1;if(e.activeHedges>=e.maxConcurrentHedges)return!1;if(e.totalHedges>=e.maxHedges)return!1;if(e.duplicateSoFarBytes+e.activeHedgeReservedBytes+e.remainingBytes>e.maxDuplicateBytes)return!1;if(!(e.normalBytesPerMs>0))return!1;let t=e.targetBytesPerMs>0?e.remainingBytes/e.targetBytesPerMs:Number.POSITIVE_INFINITY,r=Math.max(0,e.headerCostMs)+e.remainingBytes/e.normalBytesPerMs;return t>r*e.margin}function Vn(e){if(e.length===0)return 0;let t=[...e].sort((r,n)=>r-n);return t.length%2?t[(t.length-1)/2]:(t[t.length/2-1]+t[t.length/2])/2}function Fs(e){if(e instanceof oe&&typeof e.statusCode==="number")return e.statusCode===408||e.statusCode===429||e.statusCode>=500;let t=e instanceof Error?e.message:String(e);if(/ETag|Content-Range|Content-Length|Range response|Server ignored|exceeded|does not match|changed while downloading/.test(t))return!1;return!0}function Or(e){let t=e.reason;return t instanceof Error?t:new Error("Download aborted")}function Ps(e,t){if(e<=0||t.aborted)return Promise.resolve();return new Promise((r)=>{let n=!1,i=()=>{if(n)return;n=!0,clearTimeout(s),t.removeEventListener("abort",i),r()},s=setTimeout(i,e);s.unref?.(),t.addEventListener("abort",i,{once:!0})})}async function Bs(e,t,r){let n=t.idleTimeoutMs??3e4,i=Math.min(tr,Math.max(1,Math.floor(t.concurrency??1))),s=Math.max(1,Math.floor(t.blockBytes??Fr(i))),c=(()=>{let a=Number(process.env.FAST_CACHE_RANGE_WINDOW_BYTES);if(Number.isInteger(a)&&a>=s&&a<=1024*gt)return a;return Math.min(Yn,Math.max(s,i*s))})(),d=Math.floor(se("FAST_CACHE_RANGE_MAX_RETRIES",1)),l=Math.max(1,Math.floor(se("FAST_CACHE_RANGE_STREAM_CHUNK_BYTES",262144))),m=Math.floor(se("FAST_CACHE_RANGE_RETRY_DELAY_MS",50)),f=se("FAST_CACHE_ADAPTIVE_HEDGE_MARGIN",1.5),y=Math.floor(se("FAST_CACHE_ADAPTIVE_HEDGE_MIN_REMAINING_BYTES",1048576)),T=Math.max(10,se("FAST_CACHE_ADAPTIVE_HEDGE_RATE_WINDOW_MS",500)),C=Math.max(5,se("FAST_CACHE_ADAPTIVE_HEDGE_POLL_MS",50)),w=r?Math.floor(se("FAST_CACHE_ADAPTIVE_HEDGE_MAX_HEDGES",4)):0,I=r?Math.max(1,Math.floor(se("FAST_CACHE_ADAPTIVE_HEDGE_MAX_CONCURRENT",1))):0,b=Number(process.env.FAST_CACHE_RANGE_MAX_DUPLICATE_PCT??"5"),S=Number.isFinite(b)?Math.max(0,Math.min(100,b)):5,k=Math.floor(se("FAST_CACHE_RANGE_MAX_DUPLICATE_BYTES",16777216)),M=new Map,L=new Set,Z=(a)=>{if(a.waiters.length===0)return;let p=a.waiters.splice(0);for(let E of p)E()},U=new AbortController,P=!1,q=()=>{U.abort();for(let a of M.values()){a.cancelled=!0;for(let p of a.controllers)p.abort();Z(a)}};t.signal?.throwIfAborted(),t.signal?.addEventListener("abort",q,{once:!0});let D=0,z={wireBytes:0,logicalBytes:0,requests:0,retries:0,hedges:0,duplicateBytes:0},Q=Pe(),me=performance.now(),X=Q?[]:null,re=(a,p)=>{if(!X)return;X[a]={index:a,...p}},V=(a,p,E)=>{if(X&&X[a])X[a][p]=E},ee=()=>Math.round((performance.now()-me)*10)/10,Ee=(a)=>{D+=a.byteLength,z.logicalBytes+=a.byteLength,we("download",a.byteLength)};ae("downloadRequestStart");let N=dt(U);z.requests++;let J=performance.now(),ue=await qe(e,0,s-1,void 0,N,n);ae("downloadResponseHeaders");let H=[Math.max(.1,performance.now()-J)];re(0,{bytes:0,startMs:0,headersMs:ee(),firstChunkMs:null,bodyDoneMs:null,yieldMs:null,consumerWaitMs:null,streamed:!0});let ve=(a)=>{z.wireBytes+=a.byteLength,Ee(a)};if(ue.status===200)return ke(e,ue,N,{idleTimeoutMs:n,onChunk:ve});if(ue.status!==206)return N.abort(),U.abort(),t.signal?.removeEventListener("abort",q),ct(e,{idleTimeoutMs:n,signal:t.signal});let de;try{de=yt(ue.headers.get("content-range"))}catch(a){throw N.abort(),U.abort(),t.signal?.removeEventListener("abort",q),a}let A=de.total,B=Math.min(s,A)-1;if(de.start!==0||de.end!==B)throw N.abort(),U.abort(),t.signal?.removeEventListener("abort",q),Error(`Range response ${de.start}-${de.end} does not match 0-${B}/${A}`);let ne=ue.headers.get("content-length");if(ne!==null&&Number(ne)!==de.end-de.start+1)throw N.abort(),U.abort(),t.signal?.removeEventListener("abort",q),Error("Range response Content-Length does not match Content-Range");let Y=ue.headers.get("etag");if(!Y||Y.startsWith("W/"))return N.abort(),U.abort(),t.signal?.removeEventListener("abort",q),ct(e,{idleTimeoutMs:n,signal:t.signal});let ie=de.end-de.start+1;V(0,"bytes",ie);let j;try{j=await ke(e,ue,N,{idleTimeoutMs:n,onChunk:ve}),V(0,"firstChunkMs",ee())}catch(a){throw N.abort(),U.abort(),t.signal?.removeEventListener("abort",q),a}if(j.first.byteLength>ie)throw N.abort(),U.abort(),t.signal?.removeEventListener("abort",q),Error(`Initial range exceeded the expected ${ie} bytes`);let Se=Math.ceil(A/s),Ae=B+1,Be=(()=>{let a=A-Ae;if(a<=0||Se>=i)return s;let p=Math.ceil(a/i),E=65536;return Math.max(E,Math.min(s,Math.ceil(p/E)*E))})(),De=Ae>=A?0:Math.ceil((A-Ae)/Be),Ce=Math.max(1,Math.min(i,De||1,Math.floor(c/Be)||1)),Re=Math.min(Math.floor(A*S/100),k),pe=[],lt=1,K,Ve=0,ge=0,Ze=0,Ne=0,Qe=(a,p)=>{let E=0;while(E<p.byteLength){if(a.pending===null)a.pending=new Uint8Array(l),a.pendingUsed=0;let G=Math.min(p.byteLength-E,a.pending.byteLength-a.pendingUsed);if(a.pending.set(p.subarray(E,E+G),a.pendingUsed),a.pendingUsed+=G,E+=G,a.pendingUsed===a.pending.byteLength)a.chunks.push(a.pending),a.pending=null,a.pendingUsed=0,Z(a)}},et=(a)=>{if(a.pending!==null&&a.pendingUsed>0)a.chunks.push(a.pending.subarray(0,a.pendingUsed)),Z(a);a.pending=null,a.pendingUsed=0},tt=(a)=>{if(K===void 0)K=a;U.abort();for(let p of M.values()){p.error=K;for(let E of p.controllers)E.abort();Z(p)}},Tt=(a,p)=>{if(a.progress.length===0)return 0;let E=a.progress[a.progress.length-1];if(p-E.t>T)return 0;let G=a.progress[0];for(let h of a.progress)if(h.t<=p-T)G=h;else break;let o=p-G.t;if(o<1)return 0;return Math.max(0,(a.received-G.bytes)/o)},wt=(a)=>{if(!(a>0)||!Number.isFinite(a))return;if(pe.push(a),pe.length>16)pe.shift()},Rt=(a,p)=>{if(a.done)return;if(et(a),a.done=!0,a.completedAt=performance.now(),V(a.index+1,"bodyDoneMs",ee()),p!==void 0)wt(p);else{let E=a.firstByteAt??a.headersAt??a.startedAt;wt(a.received/Math.max(1,a.completedAt-E))}if(Ne++,Ne===De)ae("downloadNetworkLastByte");for(let E of a.controllers)E.abort();a.controllers.clear(),Z(a)},ut=(a,p,E)=>{if(a.status===412)throw Error("ETag changed while downloading; range request rejected");if(a.status===200)throw Error("Server ignored the Range header on a subsequent request");if(a.status!==206)throw new oe(`Range request failed with ${a.status}`,a.status);let G=yt(a.headers.get("content-range"));if(G.start!==p||G.end!==E||G.total!==A)throw Error(`Range response ${G.start}-${G.end}/${G.total} does not match requested ${p}-${E}/${A}`);if(a.headers.get("etag")!==Y)throw Error("ETag changed while downloading");let o=a.headers.get("content-length"),h=E-p+1;if(o!==null&&Number(o)!==h)throw Error("Range response Content-Length does not match Content-Range")},Nt=async(a)=>{let p=0;while(a.received<a.size){if(P||a.cancelled||a.hedgeWon||K!==void 0)return;if(t.signal?.aborted){q();return}let E=dt(U);a.controllers.add(E),Ve++,z.requests++;let G=performance.now(),{received:o,received:h}=a;try{let g=await qe(e,a.start+h,a.end,Y,E,n);if(P||a.cancelled||a.hedgeWon||K!==void 0||U.signal.aborted)return;if(H.push(Math.max(.1,performance.now()-G)),H.length>16)H.shift();if(a.headersAt===null)a.headersAt=performance.now(),V(a.index+1,"headersMs",ee());ut(g,a.start+h,a.end);let _=await ke(e,g,E,{idleTimeoutMs:n}),R=(v)=>{if(P||a.cancelled||a.hedgeWon||K!==void 0)return;if(v.byteLength===0)return;if(o+v.byteLength>a.size)throw Error(`Range ${a.index} exceeded the expected ${a.size} bytes`);let O=performance.now();if(a.firstByteAt===null)a.firstByteAt=O,a.progress.push({t:O,bytes:o}),V(a.index+1,"firstChunkMs",ee());if(o+=v.byteLength,a.received=o,z.wireBytes+=v.byteLength,a.lastProgressAt=O,a.progress.push({t:O,bytes:o}),a.progress.length>128)a.progress.shift();Qe(a,v)};if(_.first.byteLength>0)R(_.first);for await(let v of _.rest){if(P||a.cancelled||a.hedgeWon||K!==void 0)break;R(v)}if(P||a.cancelled||a.hedgeWon||K!==void 0)return;if(o!==a.size)throw Error(`Range ${a.index} ended after ${o} of ${a.size} bytes`);Rt(a);return}catch(g){if(P||a.cancelled||a.hedgeWon||K!==void 0||U.signal.aborted)return;if(Fs(g)&&p<d){if(p++,a.retries=p,z.retries++,m>0)await Ps(m,U.signal);if(P||a.cancelled||a.hedgeWon||K!==void 0||U.signal.aborted)return;continue}tt(g);return}finally{if(a.controllers.delete(E),Ve--,!E.signal.aborted)E.abort()}}},bt=(a)=>{let p=M.get(a);if(p)return p;let E=a===1?Ae:Ae+(a-1)*Be,G=Math.min(E+Be,A)-1,o=G-E+1,h={index:a,start:E,end:G,size:o,chunks:[],chunkHead:0,received:0,delivered:0,done:!1,error:void 0,cancelled:!1,hedgeWon:!1,controllers:new Set,waiters:[],startedAt:performance.now(),headersAt:null,firstByteAt:null,lastProgressAt:null,completedAt:null,progress:[],retries:0,hedgeAttempts:0,pending:null,pendingUsed:0};M.set(a,h),re(a+1,{bytes:o,startMs:ee(),headersMs:null,firstChunkMs:null,bodyDoneMs:null,yieldMs:null,consumerWaitMs:null,consumerWaitStartMs:null,streamed:!0});let g=Nt(h);return L.add(g),g.then(()=>L.delete(g),()=>L.delete(g)),h},Ye=(a)=>{while(K===void 0&&!P&&lt<=De&&M.size<a)bt(lt++)},kt=(a)=>{if(!r||a.hedgeAttempts>0||a.hedgeWon||a.done)return!1;let p=a.received,E=a.size-p;if(E<=0)return!1;let G=Vn(H),o=performance.now(),h=Tt(a,o),g=[];for(let ye of M.values()){if(ye===a||ye.received===0)continue;let $e=Tt(ye,o);if($e>0)g.push($e)}for(let ye of pe.slice(-8))if(ye>0)g.push(ye);let _=Vn(g);if(!Os({isBlocking:!0,remainingBytes:E,minRemainingBytes:y,targetBytesPerMs:h,normalBytesPerMs:_,headerCostMs:G,margin:f,activePumps:Ve,concurrency:Ce,activeHedges:ge,maxConcurrentHedges:I,totalHedges:z.hedges,maxHedges:w,duplicateSoFarBytes:z.duplicateBytes,activeHedgeReservedBytes:Ze,maxDuplicateBytes:Re}))return!1;a.hedgeAttempts++,z.hedges++,Ze+=E,ge++,Ve++;let v=a.start+p,O=a.end,te=dt(U);a.controllers.add(te),z.requests++;let Oe=[],Ie=0,Fe=!1,Ue=!1,_e=(ye)=>{if(Fe)return;Fe=!0,Ze=Math.max(0,Ze-E),ge=Math.max(0,ge-1),z.duplicateBytes+=Math.max(0,ye)},We=(async()=>{let ye=performance.now();try{let $e=await qe(e,v,O,Y,te,n);if(P||a.cancelled||a.done||a.hedgeWon||K!==void 0||U.signal.aborted)return;if(H.push(Math.max(.1,performance.now()-ye)),H.length>16)H.shift();ut($e,v,O);let ft=await ke(e,$e,te,{idleTimeoutMs:n}),fe=0,Hr=(le)=>{if(P||a.cancelled||a.done||a.hedgeWon||K!==void 0||te.signal.aborted)return;if(le.byteLength===0)return;if(fe+le.byteLength>E)throw Error(`Range ${a.index} hedge exceeded the expected ${E} bytes`);Oe.push(le),fe+=le.byteLength,Ie+=le.byteLength,z.wireBytes+=le.byteLength};if(ft.first.byteLength>0)Hr(ft.first);for await(let le of ft.rest){if(P||a.cancelled||a.done||a.hedgeWon||K!==void 0||te.signal.aborted)break;Hr(le)}if(P||a.cancelled||a.done||a.hedgeWon||K!==void 0||te.signal.aborted)return;if(fe!==E)throw Error(`Range ${a.index} hedge ended after ${fe} of ${E} bytes`);let ci=a.received,$r=Math.max(0,ci-p);for(let le of[...a.controllers])if(le!==te)le.abort();et(a);let Et=Math.min($r,E);for(let le of Oe){if(Et>=le.byteLength){Et-=le.byteLength;continue}let Gr=Et>0?le.subarray(Et):le;if(Et=0,Gr.byteLength>0)Qe(a,Gr)}a.received=a.size,a.hedgeWon=!0,Ue=!0,_e($r);let di=Math.max(1,performance.now()-ye);Rt(a,E/di)}catch{}finally{if(!Ue)_e(Ie);if(a.controllers.delete(te),!te.signal.aborted)te.abort();Ve--}})();return L.add(We),We.then(()=>L.delete(We),()=>L.delete(We)),!0},ir=async function*(a,p,E){let G=0;for await(let o of a){if(G+=o.byteLength,G>p)throw Error(`${E} exceeded the expected ${p} bytes`);yield o}if(G!==p)throw Error(`${E} ended after ${G} of ${p} bytes`)},sr=(a,p)=>new Promise((E)=>{let G=!1,o,h=(_)=>{if(G)return;if(G=!0,o)clearTimeout(o);E(_)},g=()=>h("signal");if(a.waiters.push(g),p!==void 0)o=setTimeout(()=>{let _=a.waiters.indexOf(g);if(_>=0)a.waiters.splice(_,1);h("timeout")},p),o.unref?.()}),ar=process.env.FAST_CACHE_ADAPTIVE_DOWNLOAD!=="0",Ke=Ce;Ye(Ke-1);let Ot={[Symbol.asyncIterator](){return async function*(){try{try{if(yield*ir(j.rest,ie-j.first.byteLength,"Initial range"),V(0,"bodyDoneMs",ee()),V(0,"yieldMs",ee()),V(0,"consumerWaitMs",0),De===0)ae("downloadNetworkLastByte")}catch(a){if(K===void 0)K=a;throw U.abort(),K??a}Ye(Ke);for(let a=1;a<=De;a++){if(K!==void 0)throw K;if(t.signal?.aborted)throw Or(t.signal);let p=M.get(a)??bt(a),E=0,G=0,o=!1,h=performance.now();while(p.delivered<p.size){if(K!==void 0)throw K;if(t.signal?.aborted)throw Or(t.signal);if(p.chunkHead<p.chunks.length){let R=p.chunks[p.chunkHead++];if(p.chunkHead>=p.chunks.length)p.chunks=[],p.chunkHead=0;p.delivered+=R.byteLength,V(a+1,"yieldMs",ee()),G+=Math.max(0,performance.now()-h);try{Ee(R),yield R}finally{h=performance.now()}continue}if(p.done){if(p.delivered!==p.size)throw Error(`Range ${a} ended after ${p.delivered} of ${p.size} bytes`);break}if(p.error!==void 0)throw p.error;let g=performance.now();if(!o)o=!0,V(a+1,"consumerWaitStartMs",ee());let _=await sr(p,r?C:void 0);if(E+=performance.now()-g,_==="timeout"){if(p.chunkHead<p.chunks.length||p.done)continue;if(K!==void 0)throw K;if(t.signal?.aborted)throw Or(t.signal);kt(p);continue}if(p.chunkHead<p.chunks.length||p.done)continue}if(V(a+1,"consumerWaitMs",Math.round(E*10)/10),V(a+1,"yieldMs",ee()),ar)Ke=Kn(Ke,Ce,G,E);M.delete(a),Ye(Ke),h=performance.now()}}finally{P=!0,t.signal?.removeEventListener("abort",q);for(let a of M.values()){a.cancelled=!0;for(let p of a.controllers)p.abort();Z(a)}if(!N.signal.aborted)N.abort();if(!U.signal.aborted)U.abort();if(await Promise.allSettled([...L]),u("rangeVariant",(process.env.FAST_CACHE_RANGE_VARIANT??"").toUpperCase()),u("rangeStreaming",1),u("rangeLogicalBytes",z.logicalBytes),u("rangeWireBytes",z.wireBytes),u("rangeDuplicateBytes",Math.max(0,z.wireBytes-z.logicalBytes)),u("rangeHedgeDuplicateBytes",z.duplicateBytes),u("rangeMaxDuplicateBytes",Re),u("rangeRequestCount",z.requests),u("rangeRetryCount",z.retries),u("rangeHedgeCount",z.hedges),u("downloadWindowFinal",Ke),X)u("downloadRangeEvents",X),u("downloadRangeCount",X.length)}}()}};return{status:206,contentLength:A,first:j.first,rest:Ot,bytesRead:()=>D,url:e,concurrency:Ce}}async function Xn(e,t={}){let r=(process.env.FAST_CACHE_RANGE_VARIANT??"").trim().toUpperCase();if(r.includes("H"))return Bs(e,t,r.includes("F"));if(r)return Ns(e,t);let n=t.idleTimeoutMs??3e4,i=Math.min(tr,Math.max(1,Math.floor(t.concurrency??1))),s=Math.max(1,Math.floor(t.blockBytes??Fr(i))),c=(()=>{let A=Number(process.env.FAST_CACHE_RANGE_WINDOW_BYTES);if(Number.isInteger(A)&&A>=s&&A<=1024*gt)return A;return Math.min(Yn,Math.max(s,i*s))})(),d=new AbortController,l=()=>d.abort();t.signal?.throwIfAborted(),t.signal?.addEventListener("abort",l,{once:!0});let m=0,f=(A)=>{m+=A.byteLength,we("download",A.byteLength)},y=async()=>(t.signal?.removeEventListener("abort",l),d.abort(),ct(e,{idleTimeoutMs:n,signal:t.signal})),T=Pe(),C=performance.now(),w=T?[]:null,I=(A,B)=>{if(!w)return;w[A]={index:A,...B}},b=()=>Math.round((performance.now()-C)*10)/10;ae("downloadRequestStart");let S=await qe(e,0,s-1,void 0,d,n);if(ae("downloadResponseHeaders"),w)I(0,{bytes:0,startMs:0,headersMs:b(),firstChunkMs:null,bodyDoneMs:null,yieldMs:null,consumerWaitMs:null});if(S.status===200)return ke(e,S,d,{idleTimeoutMs:n,onChunk:f});if(S.status!==206)return y();let k;try{k=yt(S.headers.get("content-range"))}catch(A){throw d.abort(),t.signal?.removeEventListener("abort",l),A}let M=k.total,L=Math.min(s,M)-1;if(k.start!==0||k.end!==L)throw d.abort(),t.signal?.removeEventListener("abort",l),Error(`Range response ${k.start}-${k.end} does not match 0-${L}/${M}`);let Z=S.headers.get("content-length");if(Z!==null&&Number(Z)!==k.end-k.start+1)throw d.abort(),t.signal?.removeEventListener("abort",l),Error("Range response Content-Length does not match Content-Range");let U=S.headers.get("etag");if(!U||U.startsWith("W/"))return y();let P=Math.ceil(M/s),q=L+1,D=(()=>{let A=M-q;if(A<=0||P>=i)return s;let B=Math.ceil(A/i),ne=65536;return Math.max(ne,Math.min(s,Math.ceil(B/ne)*ne))})(),z=q>=M?0:Math.ceil((M-q)/D),Q=Math.max(1,Math.min(i,z||1,Math.floor(c/D)||1)),me=new Map,X=1,re,V=!1,ee=(A)=>{if(re!==void 0||V)return;let B=A===1?q:q+(A-1)*D,ne=Math.min(B+D,M)-1,Y=ne-B+1;if(w)I(A,{bytes:Y,startMs:b(),headersMs:null,bodyDoneMs:null,yieldMs:null,consumerWaitMs:null,consumerWaitStartMs:null});let ie=(async()=>{let j=await qe(e,B,ne,U,d,n);if(w&&w[A])w[A].headersMs=b();if(j.status===412)throw Error("ETag changed while downloading; range request rejected");if(j.status===200)throw Error("Server ignored the Range header on a subsequent request");if(j.status!==206)throw new oe(`Range request failed with ${j.status}`,j.status);let Se=yt(j.headers.get("content-range"));if(Se.start!==B||Se.end!==ne)throw Error(`Range response ${Se.start}-${Se.end} does not match requested ${B}-${ne}`);if(Se.total!==M)throw Error(`Range response total ${Se.total} does not match ${M}`);if(j.headers.get("etag")!==U)throw Error("ETag changed while downloading");let Ae=j.headers.get("content-length");if(Ae!==null&&Number(Ae)!==Y)throw Error("Range response Content-Length does not match Content-Range");let Be=await ke(e,j,d,{idleTimeoutMs:n}),De=new Uint8Array(Y),Ce=0,Re=(pe)=>{if(Ce+pe.byteLength>Y)throw Error(`Range ${A} exceeded the expected ${Y} bytes`);De.set(pe,Ce),Ce+=pe.byteLength};if(Be.first.byteLength>0)Re(Be.first);for await(let pe of Be.rest)Re(pe);if(Ce!==Y)throw Error(`Range ${A} ended after ${Ce} of ${Y} bytes`);if(A===z)ae("downloadNetworkLastByte");if(w&&w[A])w[A].bodyDoneMs=b();return De})();ie.catch((j)=>{if(re===void 0)re=j;d.abort()}),me.set(A,ie)},Ee=(A)=>{while(re===void 0&&!V&&X<=z&&me.size<A)ee(X++)},N;try{if(N=await ke(e,S,d,{idleTimeoutMs:n,onChunk:f}),w&&w[0])w[0].firstChunkMs=b()}catch(A){throw d.abort(),t.signal?.removeEventListener("abort",l),re??A}let J=k.end-k.start+1;if(w&&w[0])w[0].bytes=J;if(N.first.byteLength>J)throw d.abort(),t.signal?.removeEventListener("abort",l),Error(`Initial range exceeded the expected ${J} bytes`);let ue=process.env.FAST_CACHE_ADAPTIVE_DOWNLOAD!=="0",H=Q;Ee(H-1);let ve=async function*(A,B,ne){let Y=0;for await(let ie of A){if(Y+=ie.byteLength,Y>B)throw Error(`${ne} exceeded the expected ${B} bytes`);yield ie}if(Y!==B)throw Error(`${ne} ended after ${Y} of ${B} bytes`)},de={[Symbol.asyncIterator](){return async function*(){try{try{if(yield*ve(N.rest,J-N.first.byteLength,"Initial range"),w&&w[0])w[0].bodyDoneMs=b(),w[0].yieldMs=b(),w[0].consumerWaitMs=0}catch(B){throw re??B}Ee(H);let A=performance.now();for(let B=1;B<=z;B++){let ne=me.get(B);if(!ne)throw re??Error("Range request was not started");let Y=performance.now();if(w&&w[B])w[B].consumerWaitStartMs=b();let ie;try{ie=await ne}catch(Ae){throw re??Ae}let j=performance.now()-Y;if(w&&w[B])w[B].consumerWaitMs=Math.round(j*10)/10,w[B].yieldMs=b();let Se=Y-A;if(ue)H=Kn(H,Q,Se,j);me.delete(B),Ee(H),f(ie),A=performance.now(),yield ie}}finally{if(u("downloadWindowFinal",H),w)u("downloadRangeEvents",w),u("downloadRangeCount",w.length);if(V=!0,t.signal?.removeEventListener("abort",l),me.size)d.abort(),await Promise.allSettled(me.values()),me.clear()}}()}};return{status:206,contentLength:M,first:N.first,rest:de,bytesRead:()=>m,url:e,concurrency:Q}}import{spawn as Is}from"node:child_process";import{lstatSync as Us,statSync as Ws}from"node:fs";import*as rr from"node:path";var Zn=`#!/usr/bin/env python3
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
`;var zs=8,Hs=4096,$s=117440512,Gs=750,qs={PATH:"/usr/sbin:/usr/bin:/sbin:/bin",LC_ALL:"C"},Vs=(e,t,r)=>Is(e,t,r);function Ys(e){let t=e.trim();if(!/^\d+$/.test(t))return 0;let r=Number(t);return Number.isSafeInteger(r)&&r<=$s?r:0}function Qn(e,t={}){let r=t.env??process.env;if(r.FAST_CACHE_INODE_PREFETCH==="0"||r.GITHUB_ACTIONS!=="true"||r.RUNNER_ENVIRONMENT!=="github-hosted"||(t.platform??process.platform)!=="linux"||(t.arch??process.arch)!=="x64"||!(t.bun??typeof Bun<"u"))return;let n=new Set;for(let k of e){if(n.size>=zs)break;n.add(rr.resolve(k))}if(n.size===0)return;let i,s,c,d,l,m="",f=0,y=!1,T=!1,C=t.rootDev,w=(k,M=!1)=>{if(T)return;if(T=!0,l!==void 0)clearTimeout(l);if(M){try{i?.kill("SIGTERM")}catch{}try{i?.unref?.()}catch{}i?.stdin?.destroy(),i?.stdout?.destroy()}c?.(k)},I=()=>{if(i)return;let k;try{k=(t.spawn??Vs)("/usr/bin/sudo",["-n","--","/usr/bin/python3","-I","-S","-c",Zn],{cwd:"/",env:qs,shell:!1,stdio:["pipe","pipe","ignore"]})}catch{T=!0,s=Promise.resolve(0);return}i=k,s=new Promise((M)=>{c=M}),k.on("error",()=>w(0)),k.on("close",(M)=>w(M===0?Ys(m):0)),k.stdin?.on("error",()=>w(0,!0)),k.stdin?.on("drain",()=>{y=!1}),k.stdout?.on("error",()=>w(0,!0)),k.stdout?.on("data",(M)=>{if(m.length<32)m+=String(M)})};return{created:(k)=>{if(d||T||y||f>=Hs)return;let M=k;if(!n.has(M)&&!n.has(rr.dirname(M)))return;let L;try{L=Us(M),C??=Ws("/").dev}catch{return}if(L.isSymbolicLink()||!L.isDirectory())return;if(L.dev!==C||!Number.isSafeInteger(L.ino)||L.ino<=0)return;if(I(),!i?.stdin)return;try{y=!i.stdin.write(`${L.ino}
`),f++}catch{w(0,!0)}},stop:()=>{if(d)return d;if(!i||!s)return d=Promise.resolve(0);try{i.stdin?.end()}catch{w(0,!0)}if(!T)l=setTimeout(()=>w(0,!0),t.timeoutMs??Gs);return d=s}}}function Dr(e){e.release?.()}function Ks(e){if(!e||e.length===0)throw new ze("Path Validation Error: At least one directory or file path is required")}function Js(e){if(e.length>512)throw new ze(`Key Validation Error: ${e} cannot be larger than 512 characters.`);if(!/^[^,]*$/.test(e))throw new ze(`Key Validation Error: ${e} cannot contain commas.`)}function ei(e,t){let r=nr.resolve(t),n=e.filter((i)=>!/[*?[]/.test(i));return _r(n,r).filter((i)=>i!==r&&i!==nr.parse(i).root)}function js(e=process.env){let t=e.FAST_CACHE_PARALLEL_DECOMPRESS;if(!t)return 0;let r=Number(t);if(!Number.isFinite(r)||r<1)return 0;return Math.min(32,Math.floor(r))}function Xs(e,t,r=process.env,n=process.platform){if(n!=="linux")return[];let i=r.FAST_CACHE_NOATIME;if(!(i==="1"||i===void 0&&Wt(r,n)))return[];return ei(e,t)}var Zs=16777216,Qs=67108864,ea=100;function ta(e){return e.bun&&e.platform==="linux"&&e.arch==="x64"&&e.concurrency===8&&e.contentLength!==void 0&&e.contentLength>=Zs&&e.contentLength<=Qs&&e.format==="zstd"&&e.framed&&e.connectMs<=ea}function ra(e,t){let r={connectStart:t,waitMs:0,lastByteAt:performance.now()};return{rest:{[Symbol.asyncIterator](){let i=e[Symbol.asyncIterator]();return{async next(){let s=performance.now();try{let c=await i.next();if(c.done)r.eofAt=performance.now(),xe("downloadEof");else r.lastByteAt=performance.now();return c}finally{r.waitMs+=performance.now()-s}},async return(s){if(i.return)return i.return(s);return{value:void 0,done:!0}},async throw(s){if(i.throw)return i.throw(s);throw s}}}},timing:r}}function na(e){let t=Mr.byteLength,r=e.contentLength===void 0?void 0:e.contentLength-t;if(e.first.byteLength>=t)return{...e,first:e.first.subarray(t),contentLength:r};let n=t-e.first.byteLength,i={[Symbol.asyncIterator](){return async function*(){for await(let s of e.rest){if(n>0){if(s.byteLength<=n){n-=s.byteLength,Dr(s);continue}let c=s.release,d=s.subarray(n);if(c)d.release=c;n=0,yield d;continue}yield s}}()}};return{...e,first:new Uint8Array(0),rest:i,contentLength:r}}function Pr(e){if(u("bodyWaitMs",e.waitMs),e.lastByteAt!==void 0)u("bodyLastMs",e.lastByteAt-e.connectStart);if(e.eofAt!==void 0)u("finishAfterBodyMs",performance.now()-e.eofAt)}async function ia(e,t){let r=performance.now(),n=0,i=e.first.byteLength;if(e.first.byteLength>0){let d=performance.now();await t.write(e.first),n+=performance.now()-d,Dr(e.first)}for await(let d of e.rest){i+=d.byteLength;let l=performance.now();await t.write(d),n+=performance.now()-l,Dr(d)}if(e.contentLength!==void 0&&i!==e.contentLength)throw Error(`Incomplete download. Expected ${e.contentLength} bytes, got ${i}`);let c=performance.now()-r;return we("decompressed",i),{downloadMs:c,extractMs:n}}async function sa(e,t,r,n,i=!1){let s=$t(t,i);if(!s)return{...await ia(e,r),decompressMs:0};let c=performance.now(),d=0,l=0,m=0,f=e.first.byteLength,y=(async()=>{for await(let C of s){m+=C.byteLength,we("decompressed",C.byteLength);let w=performance.now();await r.write(C),l+=performance.now()-w}})();y.catch((C)=>s.destroy(C));try{let C=e.first;if(C.byteLength>0){let w=performance.now(),I=C.release;if(!(I?s.write(C,I):s.write(C)))await xt(s);d+=performance.now()-w}for await(let w of e.rest){n?.throwIfAborted(),f+=w.byteLength;let I=performance.now(),b=w.release;if(!(b?s.write(w,b):s.write(w)))await xt(s);d+=performance.now()-I}if(s.end(),await y,e.contentLength!==void 0&&f!==e.contentLength)throw Error(`Incomplete download. Expected ${e.contentLength} bytes, got ${f}`)}catch(C){throw s.destroy(C),await y.catch(()=>{return}),C}let T=performance.now()-c;return u("decompressedBytes",m),{downloadMs:T,extractMs:l,decompressMs:d}}function Br(e){let t=e;if(t.name==="HttpError"&&typeof t.statusCode==="number"&&t.statusCode>=500)Bt(`Failed to restore: ${t.message}`);else nt(`Failed to restore: ${t.message??String(e)}`)}async function ti(e,t,r=[],n={},i=!1){xe("restoreCacheStart"),Ks(e);let s=zt();if(!cn(s)){Me(`Cache restore skipped: the effective cache-mode '${s}' does not permit reads.`),he(`Skipped restore for paths [${e.join(", ")}] with primary key '${t}'.`);return}let c=[t,...r];if(c.length>10)throw new ze("Key Validation Error: Keys are limited to a maximum of 10.");for(let k of c)Js(k);let d=Ct();he(`Cache service version: ${d}`);let l=Rr(),m=d==="v2"?qn:Gn,f;xe("lookupStart"),je("restore.lookup");try{f=await m.getCacheEntry(t,r,e,l,i)}catch(k){let M=k.message??"";if(M.includes(hn)){Br(new ur(M));return}Br(k);return}finally{Xe("restore.lookup"),xe("lookupEnd")}if(!f){he(`Cache not found for version of keys: ${c.join(", ")}`);return}try{u("downloadHost",new URL(f.archiveLocation).hostname)}catch{}if(d==="v2")if(f.cacheKey!==t)Me(`Cache hit for restore-key: ${f.cacheKey}`);else Me(`Cache hit for: ${f.cacheKey}`);if(n.lookupOnly)return Me("Lookup only - skipping download"),f.cacheKey;let y=jt(),T=_r(e,y),C=Xs(e,y),w=16777216,I,b=new Sr({destination:y,allowedRoots:T,noatimeRoots:C,onDirectoryCreated:(k)=>I?.created(k),onFirstFileStart:()=>ae("firstFileStart"),onFirstFileOpen:()=>ae("firstFileOpen"),concurrency:parseInt(process.env.FAST_CACHE_EXTRACT_CONCURRENCY??"64",10),maxBufferedBytes:parseInt(process.env.FAST_CACHE_MAX_BUFFERED_BYTES??String(134217728),10),onWarning:(k)=>he(k)}),S;try{let k=performance.now();xe("connectStart"),je("restore.connect");let M=parseInt(process.env.FAST_CACHE_SOCKET_TIMEOUT_MS??"30000",10),L=Jn();S=L>1&&jn(f.archiveLocation)?await Xn(f.archiveLocation,{concurrency:L,idleTimeoutMs:M}):await ct(f.archiveLocation,{idleTimeoutMs:M}),Xe("restore.connect"),xe("connectEnd");let U=performance.now()-k;u("downloadMode",S.concurrency!==void 0?"ranges":"single"),u("downloadConcurrency",S.concurrency??1);let P=Pe()?ra(S.rest,k):void 0,q=P?{...S,rest:P.rest}:S;if(u("downloadBytes",S.contentLength??0),S.contentLength!==void 0)Me(`Cache Size: ~${Math.round(S.contentLength/1048576)} MB (${S.contentLength} B)`);if(S.first.byteLength===0)throw Error("Downloaded cache archive is empty");if(process.env.FAST_CACHE_INODE_PREFETCH==="1"||S.contentLength===void 0||S.contentLength>=w)I=Qn(ei(e,y));let z=mn(S.first),Q=xr(S.first),me=Bn(S.first),X=me&&!Q?na(q):q;if(me&&process.env.FAST_CACHE_FAST_TAR!=="0")b.setFastTar(!0);b.setArchiveBytes(S.contentLength);let re=Q?js():0,V=Q&&typeof Bun>"u"&&re===0,ee=!V&&re===0&&ta({bun:typeof Bun<"u",platform:process.platform,arch:process.arch,concurrency:S.concurrency,contentLength:S.contentLength,format:z,framed:Q,connectMs:U});if(u("pipelinedZstd",ee),Q&&re>0){xe("extractStart"),je("restore.extract");let J=new Tr(re);try{let ue=await In(q.first,q.rest,b,J),H=await b.finish();if(P)Pr(P.timing);return Xe("restore.extract",{meta:{format:z,framed:!0,parallelDecompress:re}}),u("parallelDecompressConcurrency",re),u("parallelDecompressFrames",ue.frames),u("parallelDecompressedBytes",ue.decompressedBytes),u("entries",H.entries),u("files",H.files),u("directories",H.directories),u("symlinks",H.symlinks),u("hardlinks",H.hardlinks),u("peakExtractBuffer",H.maxBufferedBytes),u("inlineNativeFiles",H.inlineNativeFiles),u("noatimeRoots",H.noatimeRoots),Me("Cache restored successfully"),f.cacheKey}finally{await J.close().catch(()=>{return})}}if(V){xe("extractStart"),je("restore.extract"),await Dn(q.first,q.rest,b);let J=await b.finish();if(P)Pr(P.timing);return Xe("restore.extract",{meta:{format:z,framed:!0}}),u("entries",J.entries),u("files",J.files),u("directories",J.directories),u("symlinks",J.symlinks),u("hardlinks",J.hardlinks),u("peakExtractBuffer",J.maxBufferedBytes),u("inlineNativeFiles",J.inlineNativeFiles),u("noatimeRoots",J.noatimeRoots),Me("Cache restored successfully"),f.cacheKey}xe("extractStart"),je("restore.extract");let Ee=await sa(X,z,b,void 0,ee),N=await b.finish();if(P)Pr(P.timing);if(Xe("restore.extract",{meta:{format:z,downloadMs:Ee.downloadMs,decompressMs:Ee.decompressMs,extractorMs:Ee.extractMs}}),u("entries",N.entries),u("files",N.files),u("directories",N.directories),u("symlinks",N.symlinks),u("hardlinks",N.hardlinks),u("peakExtractBuffer",N.maxBufferedBytes),Q)u("inlineNativeFiles",N.inlineNativeFiles);if(u("noatimeRoots",N.noatimeRoots),u("openFileHandles",b.openFileHandles),b.openFileHandles>0)nt(`${b.openFileHandles} file handle(s) were left open`);return Me("Cache restored successfully"),f.cacheKey}catch(k){await b.finish().catch(()=>{return}),Br(k);return}finally{if(I){let k=await I.stop().catch(()=>0);if(u("inodePrefetchBytes",k),!k)he("No inode table prefetch advice was issued")}}}var ri=1048576,vd=16*ri,Sd=128*ri;import{closeSync as _d,constants as aa,lstatSync as Md,openSync as xd,readdirSync as Ld,readSync as Td}from"node:fs";var Rd=aa.O_NOFOLLOW??0;var oa="path",ca="key",da="restore-keys";var la="enableCrossOsArchive",ua="fail-on-cache-miss",fa="lookup-only",ni="cache-hit",ha="cache-primary-key",ma="cache-matched-key",si="CACHE_KEY",ai="CACHE_RESULT",pa="GITHUB_REF";class Ur{saveState(e,t){jr(e,t)}getState(e){return Xr(e)}}class Wr{saveState(e,t){if(e===si)St(ha,t);else if(e===ai&&t)St(ma,t)}getState(){return""}}function ii(e,t){let r=[];for(let n of Ft(e,t).split(`
`)){let i=n.startsWith("!")?"!"+n.slice(1).trim():n.trim();if(i)r.push(i)}return r}function Ir(e){return Ft(e).toLowerCase()==="true"}function ga(e,t){return t.localeCompare(e,void 0,{sensitivity:"accent"})===0}function ya(){if(process.env[pa])return!0;return nt("Caching requires a branch or tag ref."),!1}async function oi(e,t=!1,r={}){try{return await wa(e,r)}catch(n){if(Qr(n instanceof Error?n:String(n)),t)process.exit(1)}}async function wa(e,t){let r=t.isCacheFeatureAvailable??on,n=t.restoreCache??ti;if(!await r()){nt("Cache service is not available. Skipping restore."),St(ni,"false");return}if(!ya())return;let i=Ft(ca,{required:!0});e.saveState(si,i);let s=ii(oa,{required:!0}),c=ii(da),d=Ir(fa),l=Ir(ua),m=Ir(la),f=await n(s,i,c,{lookupOnly:d},m);if(!f){if(l)throw Error(`No cache entry was found for key: ${i}`);else Me(`Cache not found for key: ${i}`);return}e.saveState(ai,f);let y=ga(i,f);return St(ni,y?"true":"false"),Me(y?`Cache hit for: ${f}`:`Cache hit for restore-key: ${f}`),f}var ba=performance.now(),ka=process.env.FAST_CACHE_STARTUP_TRACE==="1",zr=(e)=>{if(ka)process.stderr.write(`[startup] cli ${e} t=${process.uptime().toFixed(3)}s
`)};zr("entry");async function Ea(){let e=process.argv[2]??process.env.FAST_CACHE_MODE??"restore";if(e!=="restore"&&e!=="restore-only")throw Error(`Unknown cache action mode: ${e}`);zr("before runMain"),rn();for(let[r,n]of Object.entries(qr(ba,performance.now())))u(r,n);let t=0;try{await oi(e==="restore-only"?new Wr:new Ur,!1)}finally{xe("actionWorkDone"),nn(),t=en()?1:0}zr("after runMain"),process.exit(t)}Ea().catch((e)=>{console.error(e),process.exit(1)});
