var vt={timeOriginMs:performance.timeOrigin,firstModulePerfMs:performance.now(),firstModuleEpochMs:performance.timeOrigin+performance.now()};function or(e){let t=process.env[e];if(t===void 0||t==="")return;let r=Number(t);return Number.isFinite(r)&&r>0?r:void 0}function it(e){return Math.round(e*10)/10}function $r(e,t){let r=or("FAST_CACHE_SPAWN_EPOCH_MS"),n=or("FAST_CACHE_BOOTSTRAP_LOADED_MS"),i=or("FAST_CACHE_BOOTSTRAP_HANDOFF_MS"),s=r??vt.timeOriginMs,c=vt.timeOriginMs+t,d={};if(n!==void 0)d.startupSpawnToBootstrapLoadedMs=it(n-s),d.startupBootstrapLoadedToHandoffMs=i!==void 0?it(i-n):0;else d.startupSpawnToBootstrapLoadedMs=0,d.startupBootstrapLoadedToHandoffMs=0;if(i!==void 0)d.startupHandoffToRuntimeMs=it(vt.timeOriginMs-i);else d.startupHandoffToRuntimeMs=0;return d.startupRuntimeToFirstModuleMs=it(vt.firstModulePerfMs),d.startupFirstModuleToEntryMs=it(e-vt.firstModulePerfMs),d.startupEntryToMetricsBeginMs=it(t-e),d.startupSpawnToMetricsBeginMs=it(c-s),d}var cr=globalThis.fetch;if(process.platform!=="win32"&&process.env.FAST_CACHE_PRECONNECT!=="0"&&cr&&typeof cr.preconnect==="function")for(let e of["ACTIONS_RESULTS_URL","ACTIONS_CACHE_URL"]){let t=process.env[e];if(!t)continue;try{let r=cr.preconnect(t);if(r&&typeof r.catch==="function")r.catch(()=>{return})}catch{}}import{appendFileSync as Gr}from"node:fs";import{randomUUID as oi}from"node:crypto";var qr=!1;function ci(e){return`INPUT_${e.replace(/ /g,"_").toUpperCase()}`}function mt(e){return e.replace(/%/g,"%25").replace(/\r/g,"%0D").replace(/\n/g,"%0A")}function Vr(e){return mt(e).replace(/:/g,"%3A").replace(/,/g,"%2C")}function Yr(e,t,r){if(!e)return!1;if(r.includes(`
`)||r.includes("\r")){let n=`ghadelimiter_${oi()}`;Gr(e,`${t}<<${n}
${r}
${n}
`,"utf8")}else Gr(e,`${t}=${r}
`,"utf8");return!0}function Bt(e,t){let r=process.env[ci(e)]??"";if(t?.trimWhitespace!==!1)r=r.trim();if(t?.required&&!r)throw Error(`Input required and not supplied: ${e}`);return r}function St(e,t){if(!Yr(process.env.GITHUB_OUTPUT,e,t))process.stdout.write(`::set-output name=${Vr(e)}::${mt(t)}
`)}function Kr(e,t){if(!Yr(process.env.GITHUB_STATE,e,t))process.stdout.write(`::save-state name=${Vr(e)}::${mt(t)}
`)}function Jr(e){return process.env[`STATE_${e}`]??""}function Dt(e){if(e)process.stdout.write(`::add-mask::${mt(e)}
`)}function jr(){return process.env.RUNNER_DEBUG==="1"}function Le(e){process.stdout.write(`${e}
`)}function be(e){if(jr())process.stdout.write(`${e}
`)}function st(e){process.stdout.write(`::warning::${mt(e)}
`)}function It(e){process.stdout.write(`::error::${mt(e)}
`)}function Xr(e){qr=!0,It(e instanceof Error?e.message:e)}function Zr(){return qr}import{appendFileSync as di}from"node:fs";var qe=!!process.env.FAST_CACHE_METRICS_FILE||process.env.FAST_CACHE_METRICS==="1"||process.env.RUNNER_DEBUG==="1",dr=[],ot={},pt={},Ut=new Map,lr=performance.now(),Qr=process.cpuUsage(),at=Wt(),At;function Wt(){try{return process.memoryUsage.rss()}catch{return 0}}function Ie(){return qe}function en(){if(!qe)return;lr=performance.now(),Qr=process.cpuUsage(),at=Wt(),Ut.clear(),dr.length=0;for(let e of Object.keys(ot))delete ot[e];At??=setInterval(()=>{let e=Wt();if(e>at)at=e},50),At.unref?.()}function Xe(e){if(!qe)return;Ut.set(e,performance.now())}function Ze(e,t){if(!qe)return;let r=Ut.get(e);if(r===void 0)return;Ut.delete(e);let n=performance.now();if(dr.push({name:e,startMs:r,endMs:n,bytes:t?.bytes,meta:t?.meta}),t?.bytes!==void 0)ot[e]=(ot[e]??0)+t.bytes;if(t?.meta)Object.assign(pt,t.meta)}function Se(e,t){if(qe)ot[e]=(ot[e]??0)+t}function u(e,t){if(qe)pt[e]=t}function Te(e){if(qe)pt[`mark.${e}Ms`]=Math.round((performance.now()-lr)*10)/10}function ce(e){if(qe&&pt[`mark.${e}Ms`]===void 0)Te(e)}function tn(){if(!qe)return;let e=Wt();if(e>at)at=e;let t=process.cpuUsage(Qr),r=performance.now()-lr;try{let c=process.memoryUsage();pt.memoryEnd={heapUsed:c.heapUsed,heapTotal:c.heapTotal,external:c.external,arrayBuffers:c.arrayBuffers,rss:c.rss}}catch{}let n={};for(let c of dr){let d=(c.endMs??performance.now())-c.startMs;n[c.name]=(n[c.name]??0)+d}let i={wallMs:r,cpuUserMs:t.user/1e3,cpuSystemMs:t.system/1e3,peakRssBytes:at,spans:n,bytes:{...ot},meta:{...pt}};if(At)clearInterval(At),At=void 0;let s=process.env.FAST_CACHE_METRICS_FILE;if(s)di(s,`${JSON.stringify(i)}
`,"utf8");be(`[metrics] wall=${r.toFixed(1)}ms cpu=${(i.cpuUserMs+i.cpuSystemMs).toFixed(1)}ms rss=${Math.round(at/1048576)}MiB`);for(let[c,d]of Object.entries(n).sort((l,h)=>h[1]-l[1]))be(`[metrics] ${c}=${d.toFixed(1)}ms`);return i}function li(){let e=process.env.GITHUB_SERVER_URL;if(!e)return!1;let t=new URL(e).hostname.toLowerCase();return t!=="github.com"&&![".ghe.com",".localhost"].some((r)=>t.endsWith(r))}function Ct(){if(li())return"v1";return process.env.ACTIONS_CACHE_SERVICE_V2?"v2":"v1"}function zt(){if(Ct()==="v2")return process.env.ACTIONS_RESULTS_URL||"";return process.env.ACTIONS_CACHE_URL||process.env.ACTIONS_RESULTS_URL||""}function Ht(e=process.env,t=process.platform){return t==="linux"&&e.GITHUB_ACTIONS==="true"&&e.RUNNER_ENVIRONMENT==="github-hosted"}function rn(e=process.env,t=process.platform){return t==="darwin"&&e.GITHUB_ACTIONS==="true"&&e.RUNNER_ENVIRONMENT==="github-hosted"}function nn(e=process.env,t=process.platform){return t==="win32"&&e.GITHUB_ACTIONS==="true"&&e.RUNNER_ENVIRONMENT==="github-hosted"}function sn(){if(Ct()==="v2")return!!process.env.ACTIONS_RESULTS_URL;return!!process.env.ACTIONS_CACHE_URL}var ui=["none","read","write","write-only"];function $t(){return(process.env.ACTIONS_CACHE_MODE||"").trim().toLowerCase()}function an(e=$t()){if(!ui.includes(e))return!0;return e==="read"||e==="write"}function _t(){let e=process.env.ACTIONS_RUNTIME_TOKEN;if(!e)throw Error("Unable to get the ACTIONS_RUNTIME_TOKEN env variable");return e}import*as sr from"node:path";var on="1.0";var cn="github.actions.results.api.v1.CacheService",Mt="@actions/cache-6.2.0",dn=2,ln=5e3,un="cache read denied:";class ze extends Error{name="ValidationError"}class ur extends Error{name="CacheReadDeniedError"}class he extends Error{name="HttpError";statusCode;constructor(e,t){super(e),this.statusCode=t}}class C extends Error{name="ArchiveError"}import{constants as fi,createGunzip as hi,createGzip as Ma,createZstdCompress as xa,createZstdDecompress as mi,zstdCompressSync as La}from"node:zlib";function fn(e){if(e.length>=4){if(e[0]===40&&e[1]===181&&e[2]===47&&e[3]===253)return"zstd";if(e[0]>=80&&e[0]<=95&&e[1]===42&&e[2]===77&&e[3]===24)return"zstd";if(e[0]===31&&e[1]===139)return"gzip"}return"tar"}function qt(e,t=!1){switch(e){case"zstd":{let r={chunkSize:524288,readableHighWaterMark:524288,writableHighWaterMark:4194304,params:{[fi.ZSTD_d_windowLogMax]:29}};return mi(r)}case"gzip":return hi();case"tar":return}}function xt(e){return new Promise((t,r)=>{let n=!1,i=()=>{e.off("drain",c),e.off("error",d)},s=(l)=>{if(n)return;if(n=!0,i(),l)r(l);else t()},c=()=>s(),d=(l)=>s(l);if(e.once("drain",c),e.once("error",d),!e.writableNeedDrain){s();return}queueMicrotask(()=>{if(!e.writableNeedDrain)s()})})}import{spawnSync as Ti}from"node:child_process";import{chmodSync as Ri,closeSync as Sn,constants as He,fchmodSync as An,futimesSync as Cn,lstatSync as Yt,mkdirSync as Ni,openSync as Kt,realpathSync as _n,unlinkSync as Oi,utimesSync as Fi,writeSync as Mn,writevSync as Pi}from"node:fs";import{copyFile as Bi,link as Di,lstat as ct,lutimes as Ii,mkdir as Ui,open as wr,realpath as br,symlink as Wi,unlink as dt}from"node:fs/promises";import{availableParallelism as zi,cpus as Hi}from"node:os";import*as O from"node:path";var D=512,Oa=20*D,Fa=Buffer.alloc(D);function Lt(e,t,r){if(e[t]===0)return"";let n=t,i=t+r;while(n<i&&e[n]!==0)n++;return e.toString("utf8",t,n)}function Fe(e,t,r){if(e[t]&128){let c=(e[t]&64)!==0?-1:0;for(let d=t;d<t+r;d++){let l=d===t?e[d]&127:e[d];c=c*256+l}return c}let n=t+r;while(t<n&&(e[t]===0||e[t]===32))t++;while(n>t&&(e[n-1]===0||e[n-1]===32))n--;let i=0;for(let s=t;s<n;s++){let c=e[s]-48;if(c<0||c>7){let d=parseInt(e.toString("ascii",t,n),8);return Number.isNaN(d)?0:d}i=i*8+c}return i}function hn(e,t=0,r=!0){if(e.length<D)throw new C("Tar header is shorter than 512 bytes");if(r){let l=Fe(e,148,8),h=0,f=0;for(let g=0;g<D;g++){let N=g>=148&&g<156?32:e[g];h+=N,f+=N>127?N-256:N}if(l!==h&&l!==f)throw new C(`Tar header checksum mismatch at offset ${t}: expected ${l}, got ${h}`)}let n=Lt(e,0,100),i=Lt(e,345,155),s=i?`${i}/${n}`:n,c=String.fromCharCode(e[156]||48),d;switch(c){case"0":case"\x00":case"7":d="file";break;case"1":d="hardlink";break;case"2":d="symlink";break;case"3":d="char";break;case"4":d="block";break;case"5":d="dir";break;case"6":d="fifo";break;case"S":d="file";break;case"x":d="pax";break;case"g":d="globalPax";break;case"L":d="longname";break;case"K":d="longlink";break;default:throw new C(`Unsupported tar type flag '${c}' for entry ${s}`)}return{entry:{name:s,mode:Fe(e,100,8)&4095,uid:Fe(e,108,8),gid:Fe(e,116,8),size:Fe(e,124,12),mtime:Fe(e,136,12),type:d,linkname:Lt(e,157,100),uname:Lt(e,265,32),gname:Lt(e,297,32),devmajor:Fe(e,329,8),devminor:Fe(e,337,8),sparse:c==="S"},headerOffset:t}}function fr(e){if(e.length<D)return!1;for(let t=0;t<D;t++)if(e[t]!==0)return!1;return!0}function hr(e){let t=new Map,r=0;while(r<e.length){let n=r;while(n<e.length&&e[n]!==32)n++;if(n>=e.length)break;let i=parseInt(e.toString("ascii",r,n),10);if(!Number.isFinite(i)||i<=0||r+i>e.length)throw new C("Malformed PAX extended header");let s=e.toString("utf8",n+1,r+i-1),c=s.indexOf("=");if(c>0)t.set(s.slice(0,c),s.slice(c+1));r+=i}return t}function mn(e,t){let r=t.get("path");if(r!==void 0)e.name=r;let n=t.get("linkpath");if(n!==void 0)e.linkname=n;let i=t.get("size");if(i!==void 0){let f=Number(i);if(!Number.isFinite(f)||f<0)throw new C(`Invalid PAX size '${i}'`);e.size=f}let s=t.get("mtime");if(s!==void 0){let f=Number(s);if(Number.isFinite(f))e.mtime=f}let c=t.get("uid");if(c!==void 0)e.uid=Number(c)||0;let d=t.get("gid");if(d!==void 0)e.gid=Number(d)||0;let l=t.get("uname");if(l!==void 0)e.uname=l;let h=t.get("gname");if(h!==void 0)e.gname=h;if(t.has("GNU.sparse.size")||t.has("GNU.sparse.map")||t.has("GNU.sparse.major"))e.sparse=!0;return e}var mr=Buffer.alloc(D*2);import{mkdtempSync as yi,rmSync as wi,writeFileSync as bi}from"node:fs";import{createRequire as ki}from"node:module";import{tmpdir as Ei}from"node:os";import{join as gn}from"node:path";import{Worker as vi}from"node:worker_threads";var pr=`// Linux x86-64 ABI. Compiled in memory by Bun's bundled TCC; no system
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
`;var pn=`// macOS implementation of the batched small-file writer. The batch layout is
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
`;var Si=ki(import.meta.url),Ai=`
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
`,yn=16,wn=16,Ci=1,_i=2,gr=2147483647;function Vt(e,t){if(!Number.isSafeInteger(e)||e<0||e>gr-(t-1))throw Error("write batch too large");return e+t-1&~(t-1)}function bn(e){return Number.isInteger(e)&&e>=0&&e<=4294967295}function kn(){if(process.platform!=="linux"||process.arch!=="x64"||typeof Bun>"u")return;let e;try{let{cc:t}=Si("bun:ffi");e=yi(gn(Ei(),"fast-cache-"));let r=gn(e,"write.c");return bi(r,pr,{flag:"wx"}),t({source:r,symbols:{writeBatch:{args:["ptr","i32"],returns:"i32"}}})}catch{return}finally{if(e)wi(e,{recursive:!0,force:!0})}}function En(e,t){let r=vn(t),n=Buffer.from(r),i=new DataView(r),s;try{s=e.symbols.writeBatch(n,r.byteLength)}catch{s=void 0}return{buffer:n,dataOffset:i.getUint32(4,!0),results:new Int32Array(r,i.getUint32(8,!0),t.length),status:s}}function vn(e){let t=e.length,r=0,n=0,i=0;for(let b of e){if(b.path.includes("\x00"))throw Error("write path contains NUL");if(!Number.isSafeInteger(b.size)||b.size<0||b.size>gr)throw Error("invalid write job size");if(!Number.isInteger(b.mode)||b.mode<0||b.mode>65535)throw Error("invalid write job mode");let S=0;for(let y of b.chunks)if(S+=y.length,!Number.isSafeInteger(S)||S>b.size)throw Error("write job chunk size mismatch");if(S!==b.size)throw Error("write job chunk size mismatch");if(r+=Buffer.byteLength(b.path)+1,n+=b.size,n>gr)throw Error("write batch too large");if(!bn(b.mtime))i++}let s=yn+t*wn,c=Vt(s+r,8),d=Vt(c+n,4),l=Vt(d+t*4,8),h=new ArrayBuffer(Vt(l+i*8,8)),f=new DataView(h),g=new Uint8Array(h),N=Buffer.from(h);f.setUint32(0,t,!0),f.setUint32(4,c,!0),f.setUint32(8,d,!0);let A=s,w=c,P=l;for(let b=0;b<t;b++){let S=e[b],y=yn+b*wn,_=Buffer.byteLength(S.path),L=bn(S.mtime);if(N.write(S.path,A,_,"utf8"),g[A+_]=0,f.setUint32(y,A,!0),f.setUint32(y+4,S.size,!0),f.setUint16(y+8,S.mode,!0),L)f.setUint16(y+10,S.size>0?Ci:0,!0),f.setUint32(y+12,S.mtime,!0);else f.setUint16(y+10,_i,!0),f.setUint32(y+12,P,!0),f.setFloat64(P,S.mtime,!0),P+=8;A+=_+1;for(let F of S.chunks)g.set(F,w),w+=F.length;S.chunks.length=0}return h}var Mi=1048576,xi=67108864,Li=256;class yr{workers=[];queue=[];batchSize;maxPending;maxPendingBytes;capacityWaiters=[];pending=0;pendingBytes=0;closed=!1;diag;constructor(e,t={}){let r=t.wide===!0,n=Math.max(1,e);if(this.diag=process.env.FAST_CACHE_WRITE_DIAG==="1"?{workers:n,batchSize:0,enqueuedJobs:0,queueDepthMax:0,pendingMax:0,capacityWaits:0,capacityWaitMs:0,dispatchBatches:0,workerBatchCount:0,workerBatchMs:0,workerBatchMaxMs:0,workerFiles:0,workerJsFiles:0,workerNativeFiles:0,workerOverwrites:0,workerUnlinks:0,workerChmods:0,workerFutimens:0,workerCreateMs:0,workerWriteMs:0,workerMetaMs:0,workerCloseMs:0,postMessageMs:0,closeWaitMs:0}:void 0,this.batchSize=Math.max(1,t.batchSize??(r?Li:process.platform==="linux"?64:32)),this.maxPending=Math.max(1,t.maxPending??(r?1024:256)),this.maxPendingBytes=r?xi:Number.POSITIVE_INFINITY,this.diag)this.diag.batchSize=this.batchSize;for(let i=0;i<n;i++)try{let s=process.env.FAST_CACHE_NATIVE_WRITE,c=new vi(Ai,{eval:!0,workerData:typeof Bun>"u"?void 0:process.platform==="linux"&&process.arch==="x64"?s==="0"?void 0:pr:process.platform==="darwin"&&s==="1"?pn:void 0}),d={worker:c,busy:!1,dead:!1,jobs:[]};c.on("message",(h)=>{if(this.diag){if(d.dispatchStartedAt!==void 0){let N=performance.now()-d.dispatchStartedAt;this.diag.workerBatchCount++,this.diag.workerBatchMs+=N,this.diag.workerBatchMaxMs=Math.max(this.diag.workerBatchMaxMs,N),d.dispatchStartedAt=void 0}let g=h.__diag;if(g)this.diag.workerFiles+=g.files??0,this.diag.workerJsFiles+=g.jsFiles??0,this.diag.workerNativeFiles+=g.nativeFiles??0,this.diag.workerOverwrites+=g.overwrites??0,this.diag.workerUnlinks+=g.unlinks??0,this.diag.workerChmods+=g.chmods??0,this.diag.workerFutimens+=g.futimens??0,this.diag.workerCreateMs+=g.createMs??0,this.diag.workerWriteMs+=g.writeMs??0,this.diag.workerMetaMs+=g.metaMs??0,this.diag.workerCloseMs+=g.closeMs??0}let f=d.jobs;d.jobs=[],d.busy=!1;for(let g=0;g<f.length;g++){let N=h[g];f[g].onDone(N===void 0?void 0:Error(N)),this.pending--,this.pendingBytes-=f[g].job.size}this.wakeCapacity(),this.dispatch()});let l=(h)=>{d.dead=!0;for(let f of d.jobs)f.onDone(h),this.pending--,this.pendingBytes-=f.job.size;if(d.jobs=[],d.busy=!1,!this.available)this.failQueued(h);this.wakeCapacity(),this.dispatch()};c.on("error",l),c.on("exit",()=>l(Error("write worker exited"))),this.workers.push(d)}catch{break}}get available(){return!this.closed&&this.workers.some((e)=>!e.dead)}enqueue(e,t){if(!this.available){t(Error("write pool unavailable"));return}if(!this.hasCapacity(e.size))return this.waitForCapacity(e,t);if(this.pending++,this.pendingBytes+=e.size,this.queue.push({job:e,onDone:t}),this.diag)this.diag.enqueuedJobs++,this.diag.queueDepthMax=Math.max(this.diag.queueDepthMax,this.queue.length),this.diag.pendingMax=Math.max(this.diag.pendingMax,this.pending);this.dispatch()}hasCapacity(e){if(this.pending>=this.maxPending)return!1;return this.pending===0||this.pendingBytes+e<=this.maxPendingBytes}async waitForCapacity(e,t){while(this.available&&!this.hasCapacity(e.size))if(this.diag){let r=performance.now();this.diag.capacityWaits++,await new Promise((n)=>this.capacityWaiters.push({size:e.size,resolve:n})),this.diag.capacityWaitMs+=performance.now()-r}else await new Promise((r)=>this.capacityWaiters.push({size:e.size,resolve:r}));return this.enqueue(e,t)}wakeCapacity(){while(this.capacityWaiters.length>0&&this.hasCapacity(this.capacityWaiters[0].size))this.capacityWaiters.shift().resolve()}dispatch(){if(this.closed)return;for(let e of this.workers){if(e.busy||e.dead)continue;if(this.queue.length===0)return;let t=Math.min(this.batchSize,this.queue.length),r=0;for(let i=0;i<t;i++){let s=this.queue[i].job.size;if(i&&r+s>Mi){t=i;break}r+=s}if(process.platform==="linux"&&t<this.queue.length){let i=this.queue[t].job.path,s=i.slice(0,i.lastIndexOf("/")+1),c=t;while(c>t/2&&this.queue[c-1].job.path.startsWith(s))c--;if(c>t/2)t=c}let n=this.queue.splice(0,t);if(e.busy=!0,e.jobs=n,this.diag)this.diag.dispatchBatches++,e.dispatchStartedAt=performance.now();try{let i=vn(n.map((s)=>s.job));if(this.diag){let s=performance.now();e.worker.postMessage(i,[i]),this.diag.postMessageMs+=performance.now()-s}else e.worker.postMessage(i,[i])}catch(i){if(this.diag)e.dispatchStartedAt=void 0;e.busy=!1,e.jobs=[];for(let s of n)s.onDone(i),this.pending--,this.pendingBytes-=s.job.size;this.wakeCapacity()}}}failQueued(e){for(let t of this.queue.splice(0))t.onDone(e),this.pending--,this.pendingBytes-=t.job.size}diagnostics(){return this.diag?{...this.diag}:void 0}async close(){let e=this.diag?performance.now():0;if(this.closed=!0,this.failQueued(Error("write pool closed")),this.wakeCapacity(),await Promise.allSettled(this.workers.map((t)=>t.worker.terminate())),this.diag)this.diag.closeWaitMs=performance.now()-e;this.workers.length=0}}var kr=new Map,xn=!1;function Er(e){if(!xn)xn=!0,process.on("exit",()=>{for(let[n,i]of kr)process.stderr.write(`leaked FileHandle fd=${n}
${i}
`)});let t=e.fd;kr.set(t,Error(`opened fd ${t}`).stack??"");let r=e.close.bind(e);return e.close=async()=>(kr.delete(t),r()),e}var $i=16777216,Jt=Promise.resolve(),Ln=64,Gi=128,Tn=4e4,qi=1048576,jt=4194304,Vi=4194304,Xt=/(?:^|\/)\.{1,2}(?:\/|$)|^\/|\/\/|\/$|\0/,vr=He.O_NOFOLLOW??0,Yi=8,Ki="/usr/bin/chattr";function Ji(e,t){if(process.platform!=="linux")return{status:null,error:Error("chattr is only available on Linux")};let r=Ti(e,t,{stdio:"ignore",windowsHide:!0});return{status:r.status,error:r.error}}function gt(){return process.platform==="win32"}function ji(e){let t=e.replace(/\//g,"\\");if(/^(\\\\[?.]\\)/.test(t)||t.includes("\\\\.\\"))return"Unsafe Windows device path";let r=t.split("\\");for(let n=0;n<r.length;n++){let i=r[n];if(!i||i==="."||i==="..")continue;if(i.endsWith(".")||i.endsWith(" "))return"Unsafe Windows path component";let s=n===0&&/^[a-zA-Z]:$/.test(i);if(!s&&i.includes(":"))return"Unsafe Windows path component";if(s)continue;let c=i.split(".")[0].toLowerCase();if(/^(con|prn|aux|nul|com[1-9]|lpt[1-9])$/.test(c))return"Reserved Windows device name"}return}function Xi(e){let t=O.resolve(e);if(gt())t=t.toLowerCase();return t}function Ae(e,t){let r=e,n=t;if(gt())r=r.toLowerCase(),n=n.toLowerCase();if(r===n)return!0;let i=n.endsWith(O.sep)?n:`${n}${O.sep}`;return r.startsWith(i)}class Sr{destination;allowedRoots;concurrency;maxBuffered;umask;signal;onEntry;onWarning;deferDirectoryMetadata;blockedSymlinks;fastTar;onDeferredHardlink;state="header";remainder=Buffer.alloc(0);parsedBytes=0;currentFile;remainingData=0;remainingPadding=0;fileWritten=0;meta;pendingPax;globalPax=new Map;pendingLongName;pendingLongLink;activeFiles=0;pendingFiles=0;completedFiles=0;gcEvery=Math.max(0,parseInt(process.env.FAST_CACHE_GC_EVERY??"10000",10));bufferedBytes=0;slotWaiters=[];bufferWaiters=[];drainWaiters=[];firstError;dirSafe=new Set;lastDir="";lastDirSync="";dirPromises=new Map;symlinkParents=new Set;canonicalRootsPromise;canonicalRootsSyncCache;syncLimit;writeWorkers;writeWorkersAuto;wide=!1;archiveBytes;smallFiles=0;writePool;pendingHardlinks=[];hardlinkConcurrency;hardlinkSourceMs=0;hardlinkSafetyMs=0;hardlinkTargetPrepMs=0;hardlinkLinkMs=0;finishWriterWaitMs=0;finishHardlinkMs=0;finishDirMetaMs=0;openHandles=0;dirMeta=new Map;inlineJobs=[];inlineNative;inlineNativeChecked=!1;inlineFiles=0;inlineBytes=0;inlineHostCache;noatimeRoots;noatimeSpawn;onDirectoryCreated;noatimeCalls=0;noatimeWarned=!1;skipIdentical;cloneHardlinks;fastParent;onFirstFileStart;onFirstFileOpen;firstFileStarted=!1;firstFileOpened=!1;stats={entries:0,files:0,directories:0,symlinks:0,hardlinks:0,skipped:0,identicalSkipped:0,fileBytes:0,maxBufferedBytes:0,maxActiveFiles:0,inlineNativeFiles:0,noatimeRoots:0};constructor(e){this.destination=O.resolve(e.destination);let t=[this.destination,...e.allowedRoots??[]].map(Xi);this.allowedRoots=[...new Set(t)],this.concurrency=Math.max(1,e.concurrency??64),this.maxBuffered=Math.max(1048576,e.maxBufferedBytes??134217728),this.umask=e.umask??process.umask(),this.signal=e.signal,this.onEntry=e.onEntry,this.onWarning=e.onWarning,this.deferDirectoryMetadata=e.deferDirectoryMetadata===!0,this.blockedSymlinks=(e.blockedSymlinks??[]).map((l)=>O.isAbsolute(l)?O.normalize(l):O.resolve(this.destination,l)),this.fastTar=e.fastTar===!0,this.onDeferredHardlink=e.onDeferredHardlink;let r=parseInt(process.env.FAST_CACHE_HARDLINK_CONCURRENCY??"",10);this.hardlinkConcurrency=Number.isFinite(r)&&r>0?Math.min(64,Math.floor(r)):Math.min(32,this.concurrency);let n=e.noatimeRoots;this.noatimeRoots=n&&n.length>0?new Set(n.map((l)=>O.resolve(l))):void 0,this.noatimeSpawn=e.noatimeSpawn??Ji,this.onDirectoryCreated=e.onDirectoryCreated,this.skipIdentical=e.skipIdentical??process.env.FAST_CACHE_SKIP_IDENTICAL==="1",this.cloneHardlinks=e.cloneHardlinks??process.env.FAST_CACHE_CLONE_HARDLINKS==="1",this.fastParent=e.fastParent??process.env.FAST_CACHE_FAST_PARENT==="1",this.onFirstFileStart=e.onFirstFileStart,this.onFirstFileOpen=e.onFirstFileOpen;let i=process.platform==="win32"?4:process.platform==="darwin"?4:process.platform==="linux"?2:0,s=process.env.FAST_CACHE_WRITE_WORKERS;this.writeWorkersAuto=s===void 0||s==="auto";let c=Math.max(0,parseInt(s&&s!=="auto"?s:String(i),10));this.writeWorkers=c;let d=process.env.FAST_CACHE_SYNC_EXTRACT_LIMIT;this.syncLimit=d!==void 0?Math.max(0,parseInt(d,10)):c>0?262144:0}checkAllowedResolved(e,t){if(e.includes("\x00"))throw new C(`Tar entry contains a NUL byte: ${JSON.stringify(t)}`);if(gt()){if(/^[a-zA-Z]:/.test(t)||t.startsWith("//")||t.startsWith("\\\\")){if(!this.allowedRoots.some((r)=>Ae(e,r)))throw new C(`Tar entry escapes allowed roots: ${t}`)}}if(!this.allowedRoots.some((r)=>Ae(e,r)))throw new C(`Tar entry escapes allowed roots: ${t}`)}resolveEntryTarget(e){if(!e)throw new C("Tar entry has an empty name");if(gt()){let r=ji(e);if(r)throw new C(`${r}: ${e}`)}let t;if(O.sep==="/"&&this.destination!=="/"&&!Xt.test(e))t=`${this.destination}/${e}`;else if(this.fastParent&&O.sep==="/"&&e.startsWith("/")&&!Xt.test(e)&&this.allowedRoots.some((r)=>e===r||e.startsWith(`${r}/`)))t=e;else if(this.fastParent&&O.sep==="\\"&&!e.includes("\\")&&!Xt.test(e)&&!/^[a-zA-Z]:/.test(e))t=`${this.destination}\\${e.replace(/\//g,"\\")}`;else if(this.fastParent&&O.sep==="\\"&&/^[a-zA-Z]:\//.test(e)&&!e.includes("\\")&&!Xt.test(e)){let r=e.replace(/\//g,"\\");if(this.allowedRoots.some((n)=>Ae(r,n)))t=r}if(t===void 0){let r=gt()?e.replace(/\//g,"\\"):e;t=O.isAbsolute(r)?O.normalize(r):O.resolve(this.destination,r),this.checkAllowedResolved(t,e)}for(let r of this.blockedSymlinks)if(t!==r&&Ae(t,r))throw new C(`Tar entry is below an archive symlink: ${e}`);return t}isBoundaryOrAncestor(e){if(Ae(this.destination,e))return!0;for(let t of this.allowedRoots)if(Ae(t,e))return!0;return!1}get openFileHandles(){return this.openHandles}writePoolDiagnostics(){return this.writePool?.diagnostics()}setFastTar(e){this.fastTar=e,this.refreshWide()}setArchiveBytes(e){this.archiveBytes=e,this.refreshWide()}adaptiveLargeFramed(){return this.writeWorkersAuto&&this.fastTar&&this.archiveBytes!==void 0&&this.archiveBytes>=Vi&&process.platform==="linux"&&process.arch==="x64"&&typeof Bun<"u"&&zi()>=4}refreshWide(){this.wide=this.adaptiveLargeFramed()}workerCount(){if(!this.adaptiveLargeFramed())return this.writeWorkers;return Math.max(this.writeWorkers,4)}canonicalRoots(){return this.canonicalRootsPromise??=(async()=>{let e=[];for(let t of this.allowedRoots)try{e.push(await br(t))}catch{e.push(t)}return e})(),this.canonicalRootsPromise}canonicalRootsSync(){if(!this.canonicalRootsSyncCache){let e=[];for(let t of this.allowedRoots)try{e.push(_n(t))}catch{e.push(t)}this.canonicalRootsSyncCache=e}return this.canonicalRootsSyncCache}ensureParentSync(e){if(!this.wide||O.sep!=="/"){this.ensureDirSync(this.parentPath(e));return}let t=e.lastIndexOf("/");if(t<=0){this.ensureDirSync(O.dirname(e));return}let r=e.slice(0,t);if(this.hasSymlinkAncestor(r))throw new C(`Refusing to write through archive-created symlink: ${r}`);if(r===this.lastDirSync)return;if(this.dirSafe.has(r)){this.lastDirSync=r;return}this.ensureDirSync(r)}hasSymlinkAncestor(e){if(this.symlinkParents.size===0)return!1;for(let t of this.symlinkParents)if(Ae(e,t))return!0;return!1}invalidateDirectoryState(e){let t=O.resolve(e),r=(n)=>{let i=O.resolve(n);return i===t||Ae(i,t)};for(let n of[...this.dirSafe])if(r(n))this.dirSafe.delete(n);if(this.lastDirSync&&r(this.lastDirSync))this.lastDirSync="";if(this.lastDir&&r(this.lastDir))this.lastDir="";for(let n of[...this.dirPromises.keys()])if(r(n))this.dirPromises.delete(n);for(let n of[...this.dirMeta.keys()])if(r(n))this.dirMeta.delete(n)}async drainPendingFiles(){this.flushInline();while(this.pendingFiles>0)await new Promise((e)=>this.drainWaiters.push(e))}maybeApplyNoatime(e){if(!this.noatimeRoots?.has(e))return;if(this.noatimeCalls>=Yi)return;this.noatimeCalls++;let t;try{t=this.noatimeSpawn(Ki,["+A",e])}catch(r){t={status:null,error:r}}if(t.error||t.status!==0){if(!this.noatimeWarned){this.noatimeWarned=!0;let r=t.error?.message??`chattr exited with ${t.status}`;this.onWarning?.(`Could not set no-atime on ${e}: ${r}`)}return}this.stats.noatimeRoots++}notifyDirectoryCreated(e){if(!this.onDirectoryCreated)return;try{this.onDirectoryCreated(e)}catch{}}parentPath(e){if(!this.fastParent)return O.dirname(e);let t=e.lastIndexOf(O.sep);if(t<=0)return O.dirname(e);if(gt()&&t===2&&e[1]===":")return e.slice(0,3);return e.slice(0,t)}ensureDirSync(e){if(e===this.lastDirSync&&(!this.fastParent||this.symlinkParents.size===0||!this.hasSymlinkAncestor(O.resolve(e))))return;let t=O.resolve(e);if(t===O.parse(t).root){this.dirSafe.add(t),this.lastDirSync=e;return}if(this.hasSymlinkAncestor(t))throw new C(`Refusing to write through archive-created symlink: ${t}`);if(this.dirSafe.has(t)){this.lastDirSync=e;return}let r=O.dirname(t);if(r!==t)this.ensureDirSync(r);try{Ni(t),this.dirSafe.add(t),this.lastDirSync=e,this.maybeApplyNoatime(t),this.notifyDirectoryCreated(t);return}catch(i){if(i.code!=="EEXIST")throw i}let n=Yt(t);if(n.isSymbolicLink()){if(!this.isBoundaryOrAncestor(t)){let i=_n(t);if(!this.canonicalRootsSync().some((s)=>Ae(i,s)))throw new C(`Directory symlink points outside allowed roots: ${t}`)}}else if(!n.isDirectory())throw new C(`Expected a directory at ${t}`);this.dirSafe.add(t),this.lastDirSync=e}async ensureDir(e){if(e===this.lastDir&&(!this.fastParent||this.symlinkParents.size===0||!this.hasSymlinkAncestor(O.resolve(e))))return;let t=O.resolve(e);if(t===O.parse(t).root){this.dirSafe.add(t),this.lastDir=e;return}if(this.hasSymlinkAncestor(t))throw new C(`Refusing to write through archive-created symlink: ${t}`);if(this.dirSafe.has(t)){this.lastDir=e;return}let r=this.dirPromises.get(t);if(r)return r;let n=O.dirname(t),i=(async()=>{if(n!==t)await this.ensureDir(n);try{await Ui(t),this.dirSafe.add(t),this.lastDir=e,this.maybeApplyNoatime(t),this.notifyDirectoryCreated(t);return}catch(c){if(c.code!=="EEXIST")throw c}let s=await ct(t);if(s.isSymbolicLink()){if(!this.isBoundaryOrAncestor(t)){let c=await br(t);if(!(await this.canonicalRoots()).some((l)=>Ae(c,l)))throw new C(`Directory symlink points outside allowed roots: ${t}`)}}else if(!s.isDirectory())throw new C(`Expected a directory at ${t}`);this.dirSafe.add(t),this.lastDir=e})();this.dirPromises.set(t,i);try{await i}finally{this.dirPromises.delete(t)}}async acquireSlot(){while(this.activeFiles>=this.concurrency)await new Promise((e)=>this.slotWaiters.push(e));if(this.activeFiles++,this.activeFiles>this.stats.maxActiveFiles)this.stats.maxActiveFiles=this.activeFiles}releaseSlot(){this.activeFiles--,this.slotWaiters.shift()?.()}async throttle(){while(this.bufferedBytes>this.maxBuffered)await new Promise((e)=>this.bufferWaiters.push(e))}notifyWrite(e){if(this.bufferedBytes-=e,this.bufferedBytes>this.stats.maxBufferedBytes)this.stats.maxBufferedBytes=this.bufferedBytes;if(this.bufferedBytes<=this.maxBuffered){let t=this.bufferWaiters.splice(0);for(let r of t)r()}}fail(e){if(!this.firstError)this.firstError=e}pendingFileDone(){if(this.pendingFiles--,this.completedFiles++,this.gcEvery>0&&this.completedFiles%this.gcEvery===0&&typeof globalThis.Bun?.gc==="function")globalThis.Bun.gc(!0);if(this.pendingFiles===0){let e=this.drainWaiters.splice(0);for(let t of e)t()}}identicalExisting(e,t,r){if(!this.skipIdentical)return!1;try{let n=Yt(t);if(n.isSymbolicLink()||!n.isFile())return!1;if(n.size!==e.size)return!1;if((n.mode&4095)!==(r&4095))return!1;return Math.floor(n.mtimeMs/1e3)===Math.floor(e.mtime)}catch{return!1}}startFile(e,t){if(!this.firstFileStarted)this.firstFileStarted=!0,this.onFirstFileStart?.();let r=(e.mode||420)&~this.umask,n={target:t,mode:r,mtime:e.mtime,size:e.size,chunks:[],buffered:0,written:0,needsChmod:!1,done:!1,sync:!1,ready:Jt,flushing:Jt};if(this.currentFile=n,this.fileWritten=0,this.remainingData=e.size,this.remainingPadding=(D-e.size%D)%D,this.pendingFiles++,this.identicalExisting(e,t,r)){n.skip=!0,this.stats.identicalSkipped++;return}let i=this.syncLimit>0&&e.size<=this.syncLimit;if(n.sync=i,i)return;let s=(async()=>{await this.ensureDir(this.parentPath(t)),await this.acquireSlot();let c=He.O_WRONLY|He.O_CREAT|He.O_EXCL|vr;try{try{if(n.handle=Er(await wr(t,c,r)),this.openHandles++,!this.firstFileOpened)this.firstFileOpened=!0,this.onFirstFileOpen?.()}catch(d){let l=d.code;if(l==="EEXIST"||l==="ELOOP"){let h=await ct(t).catch(()=>{return});if(h?.isDirectory()&&!h.isSymbolicLink())throw new C(`Cannot replace directory with file: ${t}`);if(h){if(await dt(t),this.invalidateDirectoryState(t),n.handle=Er(await wr(t,c,r)),this.openHandles++,!this.firstFileOpened)this.firstFileOpened=!0,this.onFirstFileOpen?.()}else if(n.handle=Er(await wr(t,c,r)),this.openHandles++,!this.firstFileOpened)this.firstFileOpened=!0,this.onFirstFileOpen?.()}else throw d}if((r&3584)!==0)n.needsChmod=!0}catch(d){throw this.fail(d),this.releaseSlot(),this.pendingFileDone(),d}})();n.ready=s,s.catch(()=>{})}async flushJob(e){if(e.chunks.length===0)return;if(await e.ready,!e.handle)throw new C(`Failed to open ${e.target}`);let t=e.chunks;e.chunks=[];let r=e.buffered;e.buffered=0;try{if(t.length===1){let n=t[0];await e.handle.write(n,0,n.byteLength,null)}else{let n=e.handle;if(typeof n.writev==="function")await n.writev(t);else for(let i of t)await e.handle.write(i,0,i.byteLength,null)}}finally{this.notifyWrite(r)}}writeData(e){let t=this.currentFile;if(!t)throw new C("Tar data appeared without a file header");if(t.skip){t.written+=e.byteLength;return}if(t.sync){t.chunks.push(e),t.buffered+=e.byteLength,t.written+=e.byteLength;return}return this.writeDataAsync(t,e)}async writeDataAsync(e,t){if(e.chunks.push(t),e.buffered+=t.byteLength,e.written+=t.byteLength,this.bufferedBytes+=t.byteLength,this.bufferedBytes>this.stats.maxBufferedBytes)this.stats.maxBufferedBytes=this.bufferedBytes;if(e.buffered>=4194304)e.flushing=e.flushing.then(()=>this.flushJob(e)),await e.flushing;if(this.bufferedBytes>this.maxBuffered)await this.throttle()}endFileData(){let e=this.currentFile;if(!e)return;if(this.currentFile=void 0,e.skip){if(e.written!==e.size)this.fail(new C(`Truncated data for ${e.target}: expected ${e.size}, got ${e.written}`));this.pendingFileDone();return}if(e.sync){if(e.written!==e.size){this.fail(new C(`Truncated data for ${e.target}: expected ${e.size}, got ${e.written}`)),this.pendingFileDone();return}if(this.writePool?.available){e.done=!0;try{return this.ensureParentSync(e.target),this.writePool.enqueue({path:e.target,chunks:e.chunks,size:e.size,mode:e.mode,mtime:e.mtime},this.workerDone)?.catch(this.workerDone)}catch(r){this.fail(r),this.pendingFileDone()}return}try{this.finishSyncFile(e)}catch(r){this.fail(r)}finally{this.pendingFileDone()}return}let t=(async()=>{await e.ready;try{if(await e.flushing,await this.flushJob(e),e.written!==e.size)throw new C(`Truncated data for ${e.target}: expected ${e.size}, got ${e.written}`);if(e.handle){if(e.needsChmod)await e.handle.chmod(e.mode);let r=e.mtime<0?new Date(e.mtime*1e3):e.mtime;await e.handle.utimes(r,r)}}finally{if(e.handle){let r=e.handle;e.handle=void 0,await r.close().catch(()=>{return}),this.openHandles--}}})().catch((r)=>{this.fail(r)}).finally(()=>{this.releaseSlot(),this.pendingFileDone()})}workerDone=(e)=>{if(e)this.fail(e);this.pendingFileDone()};finishSyncFile(e){if(e.done)return;if(e.done=!0,e.written!==e.size)throw new C(`Truncated data for ${e.target}: expected ${e.size}, got ${e.written}`);this.ensureParentSync(e.target);let t=He.O_WRONLY|He.O_CREAT|He.O_EXCL|vr,r,n=!1;try{try{r=Kt(e.target,t,e.mode)}catch(i){let s=i.code;if(s!=="EEXIST"&&s!=="ELOOP")throw i;let c=(()=>{try{return Yt(e.target)}catch{return}})();if(c?.isDirectory()&&!c.isSymbolicLink())throw new C(`Cannot replace directory with file: ${e.target}`);if(c)Oi(e.target),this.invalidateDirectoryState(e.target),r=Kt(e.target,t,e.mode);else r=Kt(e.target,t,e.mode)}if(!this.firstFileOpened)this.firstFileOpened=!0,this.onFirstFileOpen?.();if((e.mode&3584)!==0)n=!0;try{if(e.chunks.length===1)Mn(r,e.chunks[0]);else if(e.chunks.length>1)try{Pi(r,e.chunks)}catch(s){let c=s.code;if(c!=="ENOSYS"&&c!=="EINVAL"&&c!=="ENOTSUP")throw s;for(let d of e.chunks)Mn(r,d)}if(n)An(r,e.mode);let i=e.mtime<0?new Date(e.mtime*1e3):e.mtime;Cn(r,i,i)}finally{Sn(r)}}catch(i){throw i}}inlineHost(){if(this.inlineHostCache===void 0)this.inlineHostCache=process.platform==="linux"&&process.arch==="x64"&&typeof Bun<"u"&&/intel/i.test(Hi()[0]?.model??"");return this.inlineHostCache}inlineEligible(){if(!this.fastTar||this.inlineFiles>=Tn)return!1;let e=this.archiveBytes;if(e===void 0||e<=0||e>qi)return!1;if(!this.writeWorkersAuto||this.syncLimit<=0)return!1;return this.inlineHost()}inlineNativeReady(){if(!this.inlineNativeChecked)this.inlineNativeChecked=!0,this.inlineNative=kn();return this.inlineNative!==void 0}inlineEntry(e){return!this.skipIdentical&&!this.onEntry&&e<=jt&&this.inlineEligible()&&this.inlineNativeReady()}enqueueInline(e){if(this.inlineBytes>0&&this.inlineBytes+e.size>jt)this.flushInline();if(this.inlineJobs.push(e),this.inlineBytes+=e.size,this.inlineFiles++,this.inlineBytes>=jt||this.inlineJobs.length>=Gi||this.inlineFiles>=Tn)this.flushInline()}finishInlineJob(e,t){this.finishSyncFile({target:e.path,mode:e.mode,mtime:e.mtime,size:e.size,chunks:[t],buffered:t.byteLength,written:e.size,needsChmod:!1,done:!1,sync:!0,ready:Jt,flushing:Jt})}flushInline(){let e=this.inlineJobs;if(e.length===0)return;this.inlineJobs=[],this.inlineBytes=0;let t;try{t=En(this.inlineNative,e)}catch(n){for(let i=0;i<e.length;i++)this.fail(n),this.pendingFileDone();return}if(t.status!==void 0&&t.status<0){let n=Error(`Invalid write batch layout (${t.status})`);for(let i=0;i<e.length;i++)this.fail(n),this.pendingFileDone();return}let r=t.dataOffset;for(let n=0;n<e.length;n++){let i=e[n],s=t.buffer.subarray(r,r+i.size);r+=i.size;let c=t.status===void 0?1:t.results[n];if(c===0){this.stats.inlineNativeFiles++,this.pendingFileDone();continue}if(c<0){this.fail(Error(`Cannot write ${i.path} (errno ${-c})`)),this.pendingFileDone();continue}try{this.finishInlineJob(i,s)}catch(d){this.fail(d)}this.pendingFileDone()}}async handleDirectory(e,t){if(this.syncLimit>0)this.ensureDirSync(t);else await this.ensureDir(t);if(this.stats.directories++,!this.deferDirectoryMetadata)this.dirMeta.set(t,{mode:e.mode,mtime:e.mtime})}async handleSymlink(e,t){if(await this.ensureDir(this.parentPath(t)),await this.drainPendingFiles(),this.isBoundaryOrAncestor(t))throw new C(`Cannot replace a trusted path boundary with symlink: ${t}`);try{let r=await ct(t);if(r.isDirectory()&&!r.isSymbolicLink())throw new C(`Cannot replace directory with symlink: ${t}`);await dt(t),this.invalidateDirectoryState(t)}catch(r){if(r.code!=="ENOENT")throw r}await Wi(e.linkname,t);try{await Ii(t,e.mtime,e.mtime)}catch(r){let n=r.code;if(n!=="ENOSYS"&&n!=="EPERM"&&n!=="ENOTSUP")throw r}this.invalidateDirectoryState(t),this.symlinkParents.add(t),this.stats.symlinks++}async handleHardlink(e,t){let r=this.resolveEntryTarget(e.linkname);await this.ensureDir(this.parentPath(t)),this.pendingHardlinks.push({target:t,linkTarget:r}),this.stats.hardlinks++}async handleEntry(e){if(this.stats.entries++,this.onEntry?.(e),!this.fastTar&&e.sparse)throw new C(`Sparse tar entries are not supported: ${e.name}`);if(e.type==="pax"||e.type==="globalPax"||e.type==="longname"||e.type==="longlink")return;let t;try{t=this.resolveEntryTarget(e.name)}catch(r){throw r}switch(e.type){case"dir":await this.handleDirectory(e,t);return;case"symlink":await this.handleSymlink(e,t);return;case"hardlink":await this.handleHardlink(e,t);return;case"fifo":case"char":case"block":this.stats.skipped++,this.onWarning?.(`Skipping special file in cache archive: ${e.name}`);return;case"file":this.startFile(e,t),this.stats.files++;return}}beginMeta(e){if(e.size>$i)throw new C(`Tar metadata entry is too large (${e.size} bytes)`);if(this.meta={entry:e,remaining:e.size,padding:(D-e.size%D)%D,chunks:[],collected:0},this.state=e.size===0?"header":"meta",e.size===0)this.applyMeta()}applyMeta(){let e=this.meta;if(!e)return;this.meta=void 0;let t=Buffer.concat(e.chunks,e.collected);switch(e.entry.type){case"globalPax":{for(let[r,n]of hr(t))this.globalPax.set(r,n);break}case"pax":{let r=new Map(this.globalPax);for(let[n,i]of hr(t))r.set(n,i);this.pendingPax=r;break}case"longname":this.pendingLongName=t.toString("utf8").replace(/\0.*$/s,"");break;case"longlink":this.pendingLongLink=t.toString("utf8").replace(/\0.*$/s,"");break}}consumeMeta(e){let t=this.meta,r=Math.min(t.remaining,e.byteLength);if(r>0)t.chunks.push(Buffer.from(e.subarray(0,r))),t.collected+=r,t.remaining-=r;if(t.remaining===0)this.applyMeta(),this.remainingPadding=(D-t.collected%D)%D,this.state=this.remainingPadding>0?"padding":"header"}beginEntryFromHeader(e,t){let n=hn(e,this.parsedBytes-D,!this.fastTar).entry;if(this.fastTar){if(n.type==="globalPax"||n.type==="longname"||n.type==="longlink")throw new C(`Fast archive contains unsupported metadata entry: ${n.type}`)}if(n.type==="pax"||n.type==="globalPax"||n.type==="longname"||n.type==="longlink"){this.beginMeta(n);return}if(this.pendingLongName!==void 0)n.name=this.pendingLongName;if(this.pendingLongLink!==void 0)n.linkname=this.pendingLongLink;if(this.pendingPax)n=mn(n,this.pendingPax);if(this.pendingLongName=void 0,this.pendingLongLink=void 0,this.pendingPax=void 0,!this.fastTar&&n.type==="file"&&n.sparse)throw new C(`Sparse tar entries are not supported: ${n.name}`);if(this.remainingData=n.size,this.fileWritten=0,this.remainingPadding=(D-n.size%D)%D,n.type==="file"){this.startFile(n,this.resolveEntryTarget(n.name));let i=t-n.size-this.remainingPadding;if(!this.inlineEntry(n.size)&&!this.writePool&&this.writeWorkers>0&&this.currentFile?.sync&&(this.fastTar||++this.smallFiles>Ln||i>Ln*1024))this.writePool=new yr(this.workerCount(),this.wide?{wide:!0}:void 0);if(this.stats.entries++,this.onEntry?.(n),this.stats.files++,this.state=n.size>0?"data":"padding",n.size===0)return this.endFileData()}else return this.state="padding",this.handleEntry(n)}async write(e){if(this.firstError)throw this.firstError;if(this.state==="done")return;this.signal?.throwIfAborted();try{let t=Buffer.isBuffer(e)?e:Buffer.from(e.buffer,e.byteOffset,e.byteLength),r=0;if(this.remainder.length>0){let n=D-this.remainder.length;if(t.length<n){this.remainder=Buffer.concat([this.remainder,t]);return}let i=Buffer.concat([this.remainder,t.subarray(0,n)]);if(this.remainder=Buffer.alloc(0),r=n,this.parsedBytes+=D,fr(i)){this.state="done";return}if(this.inlineJobs.length>0)this.flushInline();let s=this.beginEntryFromHeader(i,t.length-r);if(s)await s}while(r<t.length){if(this.firstError)throw this.firstError;switch(this.state){case"header":{if(t.length-r<D){this.remainder=Buffer.from(t.subarray(r)),r=t.length;break}let i=!this.onEntry&&this.inlineEligible()&&this.inlineNativeReady();if(this.fastTar&&!this.onEntry&&!this.pendingPax&&!this.skipIdentical&&(i||this.writePool?.available)&&t[r+156]===48&&!t[r+345]){let d=Fe(t,r+124,12),l=r+D+Math.ceil(d/D)*D,h=i&&d<=jt;if(d>=0&&d<=this.syncLimit&&l<=t.length&&(h||this.writePool?.available)){let f=t.indexOf(0,r),g=t.toString("utf8",r,f<0?r+100:Math.min(r+100,f)),N=this.resolveEntryTarget(g);this.ensureParentSync(N);let A=Fe(t,r+100,8)&4095||420,w=Fe(t,r+136,12),P=t.subarray(r+D,r+D+d);if(this.stats.entries++,this.stats.files++,this.stats.fileBytes+=d,this.parsedBytes+=D,this.pendingFiles++,r=l,h){this.enqueueInline({path:N,chunks:[P],size:d,mode:A&~this.umask,mtime:w});break}let b=this.writePool.enqueue({path:N,chunks:[P],size:d,mode:A&~this.umask,mtime:w},this.workerDone);if(b)await b.catch(this.workerDone);break}}let s=t.subarray(r,r+D);if(r+=D,this.parsedBytes+=D,fr(s)){this.state="done";break}if(this.inlineJobs.length>0)this.flushInline();let c=this.beginEntryFromHeader(s,t.length-r);if(c)await c;break}case"meta":{let n=this.meta.remaining;this.consumeMeta(t.subarray(r));let i=n-(this.meta?.remaining??0);if(r+=i,i===0&&this.state==="meta")r=t.length;break}case"data":{let n=t.length-r,i=Math.min(n,this.remainingData);if(i>0){if(this.currentFile){let s=this.writeData(t.subarray(r,r+i));if(s)await s;this.stats.fileBytes+=i}this.remainingData-=i,this.fileWritten+=i,r+=i}if(this.bufferedBytes>this.maxBuffered)await this.throttle();if(this.remainingData===0){if(this.state=this.remainingPadding>0?"padding":"header",this.state==="header"){let s=this.endFileData();if(s)await s}}break}case"padding":{let n=Math.min(t.length-r,this.remainingPadding);if(r+=n,this.remainingPadding-=n,this.remainingPadding===0){if(this.state="header",this.currentFile){let i=this.endFileData();if(i)await i}}break}case"done":r=t.length;break}}if(this.remainder.length>0);}catch(t){throw await this.closeCurrentAndWait().catch(()=>{return}),t}}async closeCurrentAndWait(){if(this.flushInline(),this.currentFile)await this.endFileData();while(this.pendingFiles>0)await new Promise((e)=>this.drainWaiters.push(e));await this.writePool?.close()}async finish(){let e=this.remainder.length>0&&this.state!=="done",t=this.state==="data"&&this.remainingData>0,r=this.state==="padding"&&this.remainingPadding>0,n=this.state==="meta"&&this.meta&&this.meta.remaining>0;if(e||t||r||n){if(await this.closeCurrentAndWait(),e)throw new C(`Truncated tar header (${this.remainder.length} trailing bytes)`);if(t)throw new C(`Truncated tar data (${this.remainingData} bytes missing)`);if(r)throw new C(`Truncated tar padding (${this.remainingPadding} bytes missing)`);throw new C(`Truncated tar metadata (${this.meta?.remaining??0} bytes missing)`)}let i=performance.now();await this.closeCurrentAndWait(),this.finishWriterWaitMs=performance.now()-i;let s=performance.now();await this.resolveHardlinks(),this.finishHardlinkMs=performance.now()-s;let c=performance.now();if(this.applyDirectoryMetadata(),this.finishDirMetaMs=performance.now()-c,Ie())u("identicalSkipped",this.stats.identicalSkipped),u("skipIdentical",this.skipIdentical),u("cloneHardlinks",this.cloneHardlinks),u("fastParent",this.fastParent),u("finishWriterWaitMs",this.finishWriterWaitMs),u("finishHardlinkMs",this.finishHardlinkMs),u("finishDirMetaMs",this.finishDirMetaMs),u("hardlinkSourceMs",this.hardlinkSourceMs),u("hardlinkSafetyMs",this.hardlinkSafetyMs),u("hardlinkTargetPrepMs",this.hardlinkTargetPrepMs),u("hardlinkLinkMs",this.hardlinkLinkMs),u("hardlinkCount",this.pendingHardlinks.length),u("hardlinkConcurrency",this.hardlinkConcurrency);if(this.firstError)throw this.firstError;return this.stats}async checkHardlinkSource(e){let t=performance.now();for(let c of[...this.blockedSymlinks,...this.symlinkParents])if(Ae(e,c))throw new C(`Hardlink target is below an archive symlink: ${e}`);let r;try{r=await br(e)}catch(c){if(c.code==="ENOENT")return this.hardlinkSafetyMs+=performance.now()-t,{status:"missing"};throw c}if(!(await this.canonicalRoots()).some((c)=>Ae(r,c)))throw new C(`Hardlink target escapes allowed roots: ${e}`);this.hardlinkSafetyMs+=performance.now()-t;let i=performance.now(),s;try{s=await ct(e,{bigint:!0})}catch(c){if(c.code==="ENOENT")return this.hardlinkSourceMs+=performance.now()-i,{status:"missing"};throw c}if(s.isSymbolicLink()||!s.isFile())throw new C(`Hardlink source is not a regular file: ${e}`);return this.hardlinkSourceMs+=performance.now()-i,{status:"ok",dev:s.dev,ino:s.ino,size:s.size}}hardlinkPathsConflict(e,t){return e===t||Ae(e,t)||Ae(t,e)}hardlinksConflict(e,t){return this.hardlinkPathsConflict(e.target,t.target)||this.hardlinkPathsConflict(e.target,t.linkTarget)||this.hardlinkPathsConflict(t.target,e.linkTarget)}async resolveOneHardlink(e){try{let t=await this.checkHardlinkSource(e.linkTarget);if(t.status==="missing")return{status:"missing"};let r=performance.now();await this.ensureDir(this.parentPath(e.target));try{let s=await ct(e.target);if(s.isDirectory()&&!s.isSymbolicLink())throw new C(`Cannot replace directory with hardlink: ${e.target}`);await dt(e.target),this.invalidateDirectoryState(e.target)}catch(s){if(s.code!=="ENOENT")throw s}this.hardlinkTargetPrepMs+=performance.now()-r;let n=performance.now();if(this.cloneHardlinks){await Bi(e.linkTarget,e.target,He.COPYFILE_FICLONE??2);let s;try{s=await ct(e.target,{bigint:!0})}catch(c){throw await dt(e.target).catch(()=>{return}),c}if(s.isSymbolicLink()||!s.isFile()||s.size!==t.size)throw await dt(e.target).catch(()=>{return}),new C(`Clone source changed while copying: ${e.linkTarget}`);return this.hardlinkLinkMs+=performance.now()-n,{status:"linked"}}await Di(e.linkTarget,e.target);let i;try{i=await ct(e.target,{bigint:!0})}catch(s){throw await dt(e.target).catch(()=>{return}),s}if(i.isSymbolicLink()||!i.isFile()||i.dev!==t.dev||i.ino!==t.ino)throw await dt(e.target).catch(()=>{return}),new C(`Hardlink source changed while linking: ${e.linkTarget}`);return this.hardlinkLinkMs+=performance.now()-n,{status:"linked"}}catch(t){if(t.code==="ENOENT")return{status:"missing"};return{status:"error",error:t}}}async resolveHardlinks(){let e=this.pendingHardlinks,t=!0;while(e.length>0&&t){t=!1;let r=Array(e.length),n=[],i=0,s=-1,c,d=(h,f)=>{let g={index:h,item:f,promise:Promise.resolve()};g.promise=this.resolveOneHardlink(f).then((N)=>{if(r[h]=N,N.status==="error"){if(s<0||h<s)s=h,c=N.error}let A=n.indexOf(g);if(A>=0)n.splice(A,1)}),n.push(g)};try{while(i<e.length||n.length>0){while(i<e.length&&n.length<this.hardlinkConcurrency&&s<0){let h=e[i];if(n.some((f)=>this.hardlinksConflict(f.item,h)))break;d(i,h),i++}if(n.length===0)break;await Promise.race(n.map((h)=>h.promise))}}finally{if(n.length>0)await Promise.all(n.map((h)=>h.promise))}if(c)throw c;let l=[];for(let h=0;h<e.length;h++){let f=r[h];if(!f||f.status==="missing")l.push(e[h]);else if(f.status==="linked")t=!0}e=l}if(e.length>0){if(this.onDeferredHardlink){for(let r of e)this.onDeferredHardlink(r.target,r.linkTarget);return}throw new C(`Unresolved hardlink targets: ${e.map((r)=>r.target).join(", ")}`)}}applyDirectoryMetadata(){let e=[...this.dirMeta].sort((t,r)=>r[0].length-t[0].length);for(let[t,r]of e)try{let n=(r.mode||493)&~this.umask,i=new Date(r.mtime*1e3),s=Yt(t);if(s.isSymbolicLink())continue;if(O.sep!=="/"||!s.isDirectory()){if(O.sep!=="/"){Ri(t,n),Fi(t,i,i);continue}throw new C(`Expected a directory at ${t}`)}let c=Kt(t,He.O_RDONLY|(He.O_DIRECTORY??0)|vr);try{An(c,n),Cn(c,i,i)}finally{Sn(c)}}catch(n){if(n.code!=="ENOENT")throw n}}}import{constants as Ar}from"node:fs";import*as Cr from"node:os";import*as me from"node:path";var Zi=/[*?[]/;function Zt(){let e=process.env.GITHUB_WORKSPACE;return e?me.resolve(e):process.cwd()}function Qi(e){if(e==="~")return Cr.homedir();if(e.startsWith("~/")||e.startsWith("~\\"))return me.join(Cr.homedir(),e.slice(2));return e}function es(e){let t=e.trim();if(!t)return t;t=Qi(t);let r=t.split(/[\\/]+/);for(let n=0;n<r.length;n++){if(r[n]==="..")throw new ze(`Invalid pattern '${e}'. Relative pathing '.' and '..' is not allowed.`);if(r[n]==="."&&n!==0)throw new ze(`Invalid pattern '${e}'. Relative pathing '.' and '..' is not allowed.`)}return t}function ts(e){let t=e.trim(),r=!1;while(t.startsWith("!"))r=!r,t=t.slice(1).trim();return{negate:r,value:t}}function rs(e,t){return me.isAbsolute(e)?me.normalize(e):me.resolve(t,e)}function ns(e){return Zi.test(e)}function is(e,t){let r=rs(es(e),t),n=me.parse(r),s=r.slice(n.root.length).split(me.sep).filter(Boolean),c=[];for(let d of s){if(ns(d))break;c.push(d)}return c.length>0?me.join(n.root,...c):n.root}function _r(e,t=Zt()){let r=new Set([me.resolve(t)]);for(let n of e){let{negate:i,value:s}=ts(n);if(i||!s||s.startsWith("#"))continue;try{r.add(me.resolve(is(s,t)))}catch{}}return[...r]}var no=Ar.S_IXUSR|Ar.S_IXGRP|Ar.S_IXOTH;import{closeSync as To,constants as On,createReadStream as Ro,lstatSync as No,mkdtempSync as Oo,openSync as Fo,opendirSync as Po,readFileSync as Bo,readdirSync as Do,readlinkSync as Io,readSync as Uo,rmSync as Wo}from"node:fs";import{createRequire as ss}from"node:module";var uo=ss(import.meta.url);import{closeSync as mo,constants as Rn,createReadStream as po,lstatSync as go,openSync as yo,readdirSync as wo,readSync as bo,readlinkSync as ko}from"node:fs";var So=Rn.O_RDONLY|(Rn.O_NOFOLLOW??0);var Go=process.platform==="darwin"?{2:"ENOENT",12:"ENOMEM",13:"EACCES",20:"ENOTDIR",22:"EINVAL",24:"EMFILE",55:"ENOBUFS",62:"ELOOP",63:"ENAMETOOLONG"}:{2:"ENOENT",12:"ENOMEM",13:"EACCES",20:"ENOTDIR",22:"EINVAL",24:"EMFILE",36:"ENAMETOOLONG",40:"ELOOP",105:"ENOBUFS"};var qo=On.O_RDONLY|(On.O_NOFOLLOW??0);var Mr=new Uint8Array([81,42,77,24,0,0,0,0]);function xr(e){return e.byteLength>=4&&e[0]===80&&e[1]===42&&e[2]===77&&e[3]===24}function Fn(e){return xr(e)||e.byteLength>=4&&e[0]===81&&e[1]===42&&e[2]===77&&e[3]===24}class Qt{buffer=Buffer.alloc(0);iterator;constructor(e,t){this.iterator=async function*(){if(e.byteLength>0)yield e;yield*t}()[Symbol.asyncIterator]()}async read(e){while(this.buffer.byteLength<e){let r=await this.iterator.next();if(r.done)throw Error(`Framed archive ended ${e-this.buffer.byteLength} bytes early`);this.buffer=Buffer.concat([this.buffer,Buffer.from(r.value)])}let t=this.buffer.subarray(0,e);return this.buffer=this.buffer.subarray(e),t}async*take(e){let t=e;while(t>0){if(this.buffer.byteLength===0){let n=await this.iterator.next();if(n.done)throw Error(`Framed archive ended ${t} bytes early`);this.buffer=Buffer.from(n.value)}let r=Math.min(t,this.buffer.byteLength);yield this.buffer.subarray(0,r),this.buffer=this.buffer.subarray(r),t-=r}}async readExact(e){let t=Buffer.allocUnsafe(e),r=0;while(r<e){if(this.buffer.byteLength===0){let i=await this.iterator.next();if(i.done)throw Error(`Framed archive ended ${e-r} bytes early`);this.buffer=Buffer.from(i.value)}let n=Math.min(e-r,this.buffer.byteLength);this.buffer.copy(t,r,0,n),this.buffer=this.buffer.subarray(n),r+=n}return t}async drain(){this.buffer=Buffer.alloc(0);while(!(await this.iterator.next()).done);}}async function Lr(e){let t=await e.read(8),r=t.readUInt32LE(0);if(r<407710288||r>407710303)throw Error(`Expected a skippable frame, got magic 0x${r.toString(16)}`);let n=t.readUInt32LE(4);if(n>16777216)throw Error(`Framed archive metadata is too large: ${n} bytes`);let i=await e.read(n);return JSON.parse(i.toString("utf8"))}async function us(e,t){let r=qt("zstd");if(!r)throw Error("Frame is not zstd compressed");let n=(async()=>{for await(let i of r)Se("decompressed",i.byteLength),await t.write(i)})();n.catch((i)=>r.destroy(i));try{for await(let i of e)if(!r.write(i))await xt(r);r.end(),await n}catch(i){throw r.destroy(i),await n.catch(()=>{return}),i}}async function Pn(e,t,r){let n=new Qt(e,t);while(!0){let i=await Lr(n);if(i.t==="f"){if(typeof i.n!=="number"||i.n<0)throw Error("Framed archive has an invalid frame length");await us(n.take(i.n),r);continue}if(i.t==="FCA")continue;await n.drain();return}}import{Worker as fs}from"node:worker_threads";var hs=`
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
`;class Tr{concurrency;workers=[];queue=[];nextId=1;closed=!1;constructor(e){this.concurrency=e;let t=Math.max(1,Math.floor(e));for(let r=0;r<t;r++){let n=new fs(hs,{eval:!0}),i={worker:n,busy:!1,dead:!1};n.on("message",(s)=>this.onMessage(i,s)),n.on("error",(s)=>this.failWorker(i,s)),n.on("exit",(s)=>{if(!this.closed)this.failWorker(i,Error(`frame decode worker exited ${s}`))}),this.workers.push(i)}}get available(){return this.workers.filter((e)=>!e.dead).length}decode(e,t=!1){if(this.closed)return Promise.reject(Error("frame decoder pool is closed"));return new Promise((r,n)=>{this.queue.push({id:this.nextId++,input:e,discard:t,resolve:r,reject:n}),this.dispatch()})}dispatch(){if(this.closed)return;for(let e of this.workers){if(e.dead||e.busy)continue;let t=this.queue.shift();if(!t)return;e.busy=!0,e.job=t;try{let r=t.input;if(!(r.byteOffset===0&&r.byteLength===r.buffer.byteLength&&!(r.buffer instanceof SharedArrayBuffer))){let i=new Uint8Array(r.byteLength);i.set(r),r=i}e.worker.postMessage({id:t.id,input:r,discard:t.discard},[r.buffer])}catch(r){e.busy=!1,e.job=void 0,t.reject(r)}}}onMessage(e,t){let r=e.job;if(e.busy=!1,e.job=void 0,!r||t.id!==r.id)return;if(t.error!==void 0)r.reject(Error(String(t.error)));else r.resolve({output:t.output??null,bytes:Number(t.bytes)||0});this.dispatch()}failWorker(e,t){if(e.dead)return;e.dead=!0,e.busy=!1;let r=e.job;if(e.job=void 0,r?.reject(t),this.available===0)while(this.queue.length)this.queue.shift().reject(t);else this.dispatch()}async close(){if(this.closed)return;this.closed=!0;let e=Error("frame decoder pool closed");while(this.queue.length)this.queue.shift().reject(e);await Promise.all(this.workers.map(async(t)=>{t.dead=!0,t.job?.reject(e),t.job=void 0,await t.worker.terminate()}))}}async function Bn(e,t,r,n,i={}){let s=i.discard===!0;if(!s&&!r)throw Error("feedFramedStreamParallel needs a sink unless discard=true");let c=new Qt(e,t),d=Math.max(1,n.concurrency+1),l=[],h=!1,f=!1,g,N,A,w=0,P=()=>{let L=N;N=void 0,L?.()},b=()=>{let L=A;A=void 0,L?.()},S=(async()=>{try{for(;;){if(h)return;let L=await Lr(c);if(L.t==="f"){if(typeof L.n!=="number"||L.n<0)throw Error("Framed archive has an invalid frame length");let F=await c.readExact(L.n);while(!h&&l.length>=d)await new Promise((ee)=>{A=ee});if(h)return;let Y=w++,I=n.decode(F,s);I.catch(()=>{return}),l.push({index:Y,promise:I}),P();continue}if(L.t==="FCA")continue;await c.drain();return}}catch(L){g=L}finally{f=!0,P()}})(),y=0,_=0;try{for(;;){if(l.length>0){let L=l.shift();if(l.length<d)b();let F=await L.promise;if(y++,_+=F.bytes,!s&&F.output)await r.write(F.output);continue}if(f){if(g)throw g;break}await new Promise((L)=>{N=L})}}finally{h=!0,b(),P(),await S.catch(()=>{return}),await Promise.allSettled(l.map((L)=>L.promise))}return{frames:y,decompressedBytes:_}}import{createHash as ms}from"node:crypto";import{accessSync as ps,constants as gs,statSync as ys}from"node:fs";import*as Dn from"node:path";function ws(e){let t=globalThis.Bun?.CryptoHasher;if(t)try{return new t("sha256").update(e).digest("hex")}catch{}return ms("sha256").update(e).digest("hex")}function er(e,t,r=!1,n=process.platform){let i=e.slice();if(t)i.push(t);if(n==="win32"&&!r)i.push("windows-only");return i.push(on),ws(i.join("|"))}function bs(e){let t=process.env.PATH??"",r=process.platform==="win32"?";":":",n=process.platform==="win32"?(process.env.PATHEXT??".EXE;.CMD;.BAT;.COM").split(";"):[""];for(let i of t.split(r)){if(!i)continue;for(let s of n){let c=Dn.join(i,`${e}${s}`);try{if(!ys(c).isFile())continue;if(process.platform!=="win32")ps(c,gs.X_OK);return c}catch{}}}return}function Rr(){let e=(process.env.FAST_CACHE_COMPRESSION??"").trim().toLowerCase();if(e==="gzip")return"gzip";if(e==="zstd"||e==="zstd-without-long")return"zstd-without-long";let t=globalThis.Bun?.which;if(typeof t==="function")try{if(t("zstd"))return"zstd-without-long";return"gzip"}catch{}return bs("zstd")?"zstd-without-long":"gzip"}var ks=[8,0,3,6,19,31,12,4,11,14,5,32,2,10,7,13,15,30,1,18,9,16,17],mc=ks.map((e)=>`productionresultssa${e}.blob.core.windows.net`);function In(e){return new Promise((t)=>setTimeout(t,e))}function Nr(e){return e===429||e===502||e===503||e===504||e>=500}var tr={requests:0,retries:0,status429:0,status503:0};function Es(e,t){if(tr.requests++,e===429)tr.status429++;if(e===503)tr.status503++;if(t)tr.retries++}function Un(e,t){return`${e.endsWith("/")?e:`${e}/`}${t}`}async function rr(e,t,r={}){let n=r.attempts??dn,i=r.delayMs??ln,s;for(let c=1;c<=n;c++){let d=new Headers(t.headers);if(d.set("User-Agent",Mt),r.token)d.set("Authorization",`Bearer ${r.token}`);for(let[l,h]of Object.entries(r.headers??{}))d.set(l,h);try{let l=await fetch(e,{...t,headers:d,signal:r.signal});Es(l.status,!l.ok&&c<n&&Nr(l.status));let h=await l.text(),f;try{f=h?JSON.parse(h):{}}catch{f={}}if(l.ok)return{status:l.status,headers:l.headers,body:f,text:h};let g=f.message??f.msg??h??`Cache service responded with ${l.status}`;if(c<n&&Nr(l.status)){be(`HTTP ${l.status} from ${e}; retrying in ${i} ms`),await In(i),s=new he(g,l.status);continue}throw new he(g,l.status)}catch(l){if(l instanceof he&&!Nr(l.statusCode??0))throw l;if(s=l,c<n){be(`Request to ${e} failed: ${l.message}; retrying`),await In(i);continue}throw l}}throw s instanceof Error?s:Error(String(s))}function vs(e,t,r,n){return{async*[Symbol.asyncIterator](){let i=!1;try{while(!0){let s,c=new Promise((h,f)=>{s=setTimeout(()=>{r.abort(),f(Error(`Download made no progress for ${t} ms`))},t)}),d;try{d=await Promise.race([e.next(),c])}finally{if(s)clearTimeout(s)}if(d.done){i=!0;return}let l=d.value instanceof Uint8Array?d.value:new Uint8Array(d.value);if(l.byteLength===0)continue;n(l),yield l}}finally{if(!i){r.abort();try{await e.return?.()}catch{}}}}}}async function Ce(e,t,r,n={}){let i=t.headers.get("content-length"),s=i?parseInt(i,10):void 0,c=t.body;if(!c)throw new he("Download response has no body",t.status);let d=c[Symbol.asyncIterator](),l=n.idleTimeoutMs??3e4,h=n.onChunk??(()=>{return}),f=0,g=new Uint8Array(0);while(g.byteLength<4){let A,w=new Promise((S,y)=>{A=setTimeout(()=>{r.abort(),y(Error(`Download made no progress for ${l} ms`))},l)}),P;try{P=await Promise.race([d.next(),w])}finally{if(A)clearTimeout(A)}if(P.done)break;let b=P.value instanceof Uint8Array?P.value:new Uint8Array(P.value);if(b.byteLength===0)continue;f+=b.byteLength,h(b),g=g.byteLength?Buffer.concat([g,b]):b}let N=vs(d,l,r,(A)=>{f+=A.byteLength,h(A)});if(g.byteLength>0)ce("downloadFirstChunk");return{status:t.status,contentLength:s,first:g,rest:N,bytesRead:()=>f,url:e}}async function lt(e,t={}){let r=new AbortController,n=()=>r.abort();t.signal?.addEventListener("abort",n,{once:!0});let i=new Headers(t.headers);i.set("User-Agent",Mt);let s;ce("downloadRequestStart");try{s=await fetch(e,{method:"GET",headers:i,redirect:"follow",signal:r.signal})}catch(c){throw t.signal?.removeEventListener("abort",n),c}if(ce("downloadResponseHeaders"),!s.ok){let c=await s.text().catch(()=>"");throw t.signal?.removeEventListener("abort",n),new he(c||`Download failed with ${s.status}`,s.status)}return Ce(e,s,r,{idleTimeoutMs:t.idleTimeoutMs,onChunk:(c)=>Se("download",c.byteLength)})}function Ss(e){let t=zt();if(!t)throw Error("Cache Service Url not found, unable to restore cache.");return Un(t,`_apis/artifactcache/${e}`)}var As="application/json;api-version=6.0-preview.1",Hn={version:"v1",async getCacheEntry(e,t,r,n,i){let s=[e,...t],c=er(r,n,i),d=`cache?keys=${encodeURIComponent(s.join(","))}&version=${c}`,l=await rr(Ss(d),{method:"GET"},{token:_t(),headers:{Accept:As},attempts:2});if(l.status===204)return null;let h=l.body.archiveLocation;if(!h){let f=`Cache service responded with ${l.status}`;if(l.status===403&&l.text.includes("cache read denied:"))throw new he(l.text,l.status);throw Error(f)}return Dt(h),{cacheKey:l.body.cacheKey??"",archiveLocation:h,version:c}}};function _s(e){let t=zt();if(!t)throw Error("Cache Service Url not found, unable to restore cache.");return new URL(`/twirp/${cn}/${e}`,t).href}async function Ms(e,t){return(await rr(_s(e),{method:"POST",headers:{"Content-Type":"application/json",Accept:"application/json"},body:JSON.stringify(t)},{token:_t(),attempts:5,delayMs:3e3})).body}var $n={version:"v2",async getCacheEntry(e,t,r,n,i){let s=er(r,n,i),c={key:e,version:s};if(t.length>0)c.restore_keys=t;let d;try{d=await Ms("GetCacheEntryDownloadURL",c)}catch(l){if(l instanceof he&&l.statusCode===403&&l.message.includes("cache read denied:"))throw l;throw l}if(!d.ok)return be(`Cache not found for version ${s} of keys: ${[e,...t].join(", ")}`),null;if(!d.signed_download_url)throw Error("Cache not found.");return Dt(d.signed_download_url),{cacheKey:d.matched_key||e,archiveLocation:d.signed_download_url,version:s}}};var yt=1048576,qn=256*yt,nr=32;function wt(e){let t=e?/^bytes\s+(\d+)-(\d+)\/(\d+)$/.exec(e.trim()):null;if(!t)throw Error("Range response has a missing or malformed Content-Range header");let r=Number(t[1]),n=Number(t[2]),i=Number(t[3]);if(!Number.isSafeInteger(r)||!Number.isSafeInteger(n)||!Number.isSafeInteger(i))throw Error("Range response has a non-numeric Content-Range header");if(n<r||i<=n)throw Error(`Range response has an invalid Content-Range ${r}-${n}/${i}`);return{start:r,end:n,total:i}}function Vn(e,t,r,n){if(n>50)return Math.min(t,e+1);if(r>100&&r>n*2)return Math.max(2,e-1);return e}function Fr(e){let t=Number(process.env.FAST_CACHE_RANGE_BLOCK_BYTES);if(Number.isInteger(t)&&t>=65536&&t<=128*yt)return t;return e>=8?8*yt:4*yt}function xs(e){if(e===void 0)return 1;let t=Number(e);return Number.isInteger(t)&&t>=1&&t<=nr?t:1}function Yn(e=process.env,t=process.platform,r=typeof Bun<"u"){if(!r)return 1;let n=e.FAST_CACHE_DOWNLOAD_CONCURRENCY;if(n!==void 0)return xs(n);if(Ht(e,t))return 16;if(rn(e,t))return 8;if(nn(e,t))return 8;return 1}function Kn(e){try{let t=new URL(e);return t.protocol==="https:"&&t.hostname.endsWith(".blob.core.windows.net")}catch{return!1}}function Ve(e,t,r,n,i,s){let c={Range:`bytes=${t}-${r}`,"Accept-Encoding":"identity","User-Agent":Mt};if(n)c["If-Match"]=n;let d=setTimeout(()=>i.abort(),s);return fetch(e,{method:"GET",headers:c,redirect:"follow",signal:i.signal}).finally(()=>clearTimeout(d))}function de(e,t){let r=process.env[e];if(r===void 0||r==="")return t;let n=Number(r);return Number.isFinite(n)&&n>0?n:t}function ut(e){let t=new AbortController;if(e.signal.aborted)t.abort();else e.signal.addEventListener("abort",()=>t.abort(),{once:!0});return t}async function Ls(e,t={}){let r=(process.env.FAST_CACHE_RANGE_VARIANT??"").trim().toUpperCase(),n=(o)=>r.includes(o),i=t.idleTimeoutMs??3e4,s=Math.min(nr,Math.max(1,Math.floor(t.concurrency??1))),c=Math.max(1,Math.floor(t.blockBytes??Fr(s))),d=Math.floor(de("FAST_CACHE_RANGE_INITIAL_BYTES",524288)),l=n("B")?Math.max(1,Math.min(c,d)):c,h=n("C")?Math.floor(de("FAST_CACHE_RANGE_PREFIX_RANGES",2)):0,f=n("C")?Math.max(1,Math.min(c,Math.floor(de("FAST_CACHE_RANGE_PREFIX_BYTES",1048576)))):c,g=n("D"),N=Math.max(1,Math.floor(de("FAST_CACHE_RANGE_PRIORITY_AHEAD",4))),A=n("E"),w=n("F"),P=Math.max(20,Math.floor(de("FAST_CACHE_RANGE_SLOW_MS",400))),b=w?Math.floor(de("FAST_CACHE_RANGE_MAX_HEDGES",4)):0,S=w?Math.max(1,Math.floor(de("FAST_CACHE_RANGE_MAX_CONCURRENT_HEDGES",2))):0,y=Math.max(2,Math.floor(de("FAST_CACHE_RANGE_SPLIT_PARTS",2))),_=Math.floor(de("FAST_CACHE_RANGE_RESERVE_CONNECTIONS",2)),L=(A||w)&&s>1?Math.min(s-1,Math.max(1,_)):0,F=L,Y=Math.max(1,s-L),I=new AbortController,ee=()=>I.abort();t.signal?.throwIfAborted(),t.signal?.addEventListener("abort",ee,{once:!0});let E={wireBytes:0,logicalBytes:0,requests:0,hedges:0,splits:0,splitParts:0,hedgeReservedBytes:0,duplicateBytes:0},ye=(o)=>{E.logicalBytes+=o.byteLength,Se("download",o.byteLength)},Z=Ie()?[]:null,ie=performance.now(),le=()=>Math.round((performance.now()-ie)*10)/10,G=(o,m)=>{if(!Z)return;Z[o]={index:o,...m}},K=(o,m,k)=>{if(Z&&Z[o])Z[o][m]=k},ke=()=>{t.signal?.removeEventListener("abort",ee),I.abort()},Q=async()=>(ke(),lt(e,{idleTimeoutMs:i,signal:t.signal}));ce("downloadRequestStart");let q=ut(I);E.requests++;let z=await Ve(e,0,l-1,void 0,q,i);ce("downloadResponseHeaders"),G(0,{bytes:0,startMs:0,headersMs:le(),firstChunkMs:null,bodyDoneMs:null,yieldMs:null,consumerWaitMs:null});let we=(o)=>{E.wireBytes+=o.byteLength,ye(o)};if(z.status===200)return t.signal?.removeEventListener("abort",ee),Ce(e,z,q,{idleTimeoutMs:i,onChunk:we});if(z.status!==206)return q.abort(),Q();let V;try{V=wt(z.headers.get("content-range"))}catch(o){throw q.abort(),ke(),o}let se=V.total,ue=Math.min(l,se)-1;if(V.start!==0||V.end!==ue)throw q.abort(),ke(),Error(`Range response ${V.start}-${V.end} does not match 0-${ue}/${se}`);let T=z.headers.get("content-length");if(T!==null&&Number(T)!==V.end-V.start+1)throw q.abort(),ke(),Error("Range response Content-Length does not match Content-Range");let B=z.headers.get("etag");if(!B||B.startsWith("W/"))return q.abort(),Q();let X=V.end-V.start+1;K(0,"bytes",X);let j;try{j=await Ce(e,z,q,{idleTimeoutMs:i,onChunk:we}),K(0,"firstChunkMs",le())}catch(o){throw q.abort(),ke(),o}if(j.first.byteLength>X)throw q.abort(),ke(),Error("Initial range exceeded the expected bytes");let te=[],re=ue+1,fe=0;while(re<se){let o=fe<h?f:c,m=Math.min(re+o,se)-1;te.push({start:re,end:m,size:m-re+1}),re=m+1,fe++}let Re=Number(process.env.FAST_CACHE_RANGE_MAX_DUPLICATE_PCT??"5"),Pe=Number.isFinite(Re)?Math.max(0,Math.min(100,Re)):5,$e=Math.floor(de("FAST_CACHE_RANGE_MAX_DUPLICATE_BYTES",16777216)),Be=Math.min(Math.floor(se*Pe/100),$e),_e=[],Ne=new Set,J=0,Ye=-1,Qe=0,Ee,bt=!1,Ue=0,et=0,tt=0,Ke=[],Tt=()=>new Promise((o)=>{if(I.signal.aborted||bt){o(!1);return}if(Ue<F){Ue++,o(!0);return}Ke.push(o)}),Rt=()=>{Ue=Math.max(0,Ue-1);while(Ue<F&&Ke.length>0){let o=Ke.shift();Ue++,o(!0)}},Nt=()=>{while(Ke.length>0)Ke.shift()(!1)},rt=(o,m,k)=>{if(o.status===412)throw Error("ETag changed while downloading; range request rejected");if(o.status===200)throw Error("Server ignored the Range header on a subsequent request");if(o.status!==206)throw new he(`Range request failed with ${o.status}`,o.status);let R=wt(o.headers.get("content-range"));if(R.start!==m||R.end!==k||R.total!==se)throw Error(`Range response ${R.start}-${R.end}/${R.total} does not match requested ${m}-${k}/${se}`);if(o.headers.get("etag")!==B)throw Error("ETag changed while downloading");let x=o.headers.get("content-length"),M=k-m+1;if(x!==null&&Number(x)!==M)throw Error("Range response Content-Length does not match Content-Range")},Ot=(o)=>{let m=Z?.[o.index+1];if(m&&m.headersMs===null)m.headersMs=le()},Ft=(o)=>{let m=Z?.[o.index+1];if(m&&m.firstChunkMs===null)m.firstChunkMs=le()},ft=(o)=>{if(o.settled)return;o.settled=!0,K(o.index+1,"bodyDoneMs",le());for(let m of o.controllers)m.abort();if(o.controllers.clear(),Qe++,Qe===te.length)ce("downloadNetworkLastByte");o.resolve(o.buffer)},kt=(o,m)=>{if(Ee===void 0)Ee=m;for(let k of _e){if(!k||k.settled)continue;k.settled=!0;for(let R of k.controllers)R.abort();k.controllers.clear(),k.reject(Ee)}I.abort()},Je=async(o)=>{let m=ut(I);o.controllers.add(m),E.requests++;try{let k=await Ve(e,o.start,o.end,B,m,i);if(o.settled||m.signal.aborted)return;Ot(o),rt(k,o.start,o.end);let R=await Ce(e,k,m,{idleTimeoutMs:i}),x=0,M=(U)=>{if(o.settled||m.signal.aborted)return;if(x+U.byteLength>o.size)throw Error(`Range ${o.index} exceeded the expected ${o.size} bytes`);o.buffer.set(U,x),x+=U.byteLength,o.received=x,E.wireBytes+=U.byteLength,Ft(o)};if(R.first.byteLength>0)M(R.first);for await(let U of R.rest){if(o.settled||m.signal.aborted)break;M(U)}if(o.settled||m.signal.aborted)return;if(x!==o.size)throw Error(`Range ${o.index} ended after ${x} of ${o.size} bytes`);ft(o)}catch(k){if(m.signal.aborted||o.settled)return;kt(o,k)}finally{if(o.controllers.delete(m),!m.signal.aborted)m.abort()}},ar=async(o,m,k,R)=>{if(!await Tt())return!1;let M=ut(I);o.controllers.add(M),E.requests++;let U=!1;try{let ve=await Ve(e,m,k,B,M,i);if(o.settled||M.signal.aborted)return!1;Ot(o),rt(ve,m,k);let De=await Ce(e,ve,M,{idleTimeoutMs:i}),We=k-m+1,Me=0,oe=(pe)=>{if(o.settled||M.signal.aborted)return;if(Me+pe.byteLength>We)throw Error(`Range ${o.index} split part exceeded the expected ${We} bytes`);o.buffer.set(pe,R+Me),Me+=pe.byteLength,E.wireBytes+=pe.byteLength,Ft(o)};if(De.first.byteLength>0)oe(De.first);for await(let pe of De.rest){if(o.settled||M.signal.aborted)break;oe(pe)}if(o.settled||M.signal.aborted)return!1;if(Me!==We)throw Error(`Range ${o.index} split part ended after ${Me} of ${We} bytes`);return U=!0,!0}catch(ve){if(M.signal.aborted||o.settled)return!1;return kt(o,ve),!1}finally{if(o.controllers.delete(M),!M.signal.aborted)M.abort();Rt()}},a=(o)=>{if(!A||o.splitStarted||o.settled)return!1;o.splitStarted=!0,o.hedgeAttempts=b,E.splits++;let m=o.received;for(let U of[...o.controllers])U.abort();o.controllers.clear();let k=o.size-m;if(k<=0)return ft(o),!0;let R=Math.min(y,k),x=Math.ceil(k/R),M=[];for(let U=m;U<o.size;U+=x){let ve=Math.min(o.size,U+x)-1;E.splitParts++,M.push(ar(o,o.start+U,o.start+ve,U))}return Promise.all(M).then((U)=>{if(o.settled)return;if(U.every(Boolean))o.received=o.size,ft(o)}).catch((U)=>{if(!o.settled)kt(o,U)}),!0},p=(o)=>{if(!w||o.splitStarted||o.settled)return!1;if(o.hedgeAttempts>0||E.hedges>=b)return!1;if(et>=S)return!1;if(Ue>=F)return!1;let m=o.received,k=o.size-m;if(k<=0)return!1;if(E.duplicateBytes+tt+k>Be)return!1;o.hedgeAttempts++,E.hedges++,E.hedgeReservedBytes+=k,tt+=k,et++,Ue++;let R=o.start+m,x=o.end,M=ut(I);o.controllers.add(M),E.requests++;let U=new Uint8Array(k),ve=0,De=!1,We=!1,Me=(oe)=>{if(De)return;De=!0,tt=Math.max(0,tt-k),et=Math.max(0,et-1),E.duplicateBytes+=Math.max(0,oe)};return(async()=>{try{let oe=await Ve(e,R,x,B,M,i);if(o.settled||M.signal.aborted)return;rt(oe,R,x);let pe=await Ce(e,oe,M,{idleTimeoutMs:i}),Ge=0,nt=(xe)=>{if(o.settled||M.signal.aborted)return;if(Ge+xe.byteLength>k)throw Error(`Range ${o.index} hedge exceeded the expected ${k} bytes`);U.set(xe,Ge),Ge+=xe.byteLength,ve+=xe.byteLength,E.wireBytes+=xe.byteLength};if(pe.first.byteLength>0)nt(pe.first);for await(let xe of pe.rest){if(o.settled||M.signal.aborted)break;nt(xe)}if(o.settled||M.signal.aborted)return;if(Ge!==k)throw Error(`Range ${o.index} hedge ended after ${Ge} of ${k} bytes`);for(let xe of[...o.controllers])if(xe!==M)xe.abort();let ht=o.received,Pt=ht-m;if(Pt<k)o.buffer.set(U.subarray(Pt),ht);o.received=o.size,We=!0,Me(Math.max(0,ht-m)),ft(o)}catch{}finally{if(!We)Me(ve);if(o.controllers.delete(M),!M.signal.aborted)M.abort();Rt()}})(),!0},v=(o)=>{let m=_e[o];if(m)return m;let k=te[o],R,x,M=new Promise((ve,De)=>{R=ve,x=De});M.catch(()=>{return});let U={index:o,start:k.start,end:k.end,size:k.size,buffer:new Uint8Array(k.size),received:0,settled:!1,hedgeAttempts:0,splitStarted:!1,controllers:new Set,promise:M,resolve:R,reject:x};return _e[o]=U,Ne.add(o),G(o+1,{bytes:k.size,startMs:le(),headersMs:null,firstChunkMs:null,bodyDoneMs:null,yieldMs:null,consumerWaitMs:null,consumerWaitStartMs:null}),Je(U),U},W=(o)=>{while(Ee===void 0&&J<te.length&&Ne.size<o&&(!g||J<=Ye+N))v(J++)},H=async function*(o,m,k){let R=0;for await(let x of o){if(R+=x.byteLength,R>m)throw Error(`${k} exceeded the expected ${m} bytes`);yield x}if(R!==m)throw Error(`${k} ended after ${R} of ${m} bytes`)},ne=(o,m)=>new Promise((k,R)=>{let x=!1,M=setTimeout(()=>{if(x)return;x=!0,k(null)},m);M.unref?.(),o.then((U)=>{if(x)return;x=!0,clearTimeout(M),k(U)},(U)=>{if(x)return;x=!0,clearTimeout(M),R(U)})});W(Math.max(1,Y-1));let ae={[Symbol.asyncIterator](){return async function*(){try{try{if(yield*H(j.rest,X-j.first.byteLength,"Initial range"),K(0,"bodyDoneMs",le()),K(0,"yieldMs",le()),K(0,"consumerWaitMs",0),te.length===0)ce("downloadNetworkLastByte")}catch(o){throw Ee??o}W(Y);for(let o=0;o<te.length;o++){if(Ee!==void 0)throw Ee;Ye=o,W(Y);let m=v(o),k=performance.now();K(o+1,"consumerWaitStartMs",le());let R=null;for(;;){if(R=await ne(m.promise,P).catch((M)=>{throw Ee??M}),R!==null)break;let x=!1;if(A&&!m.splitStarted&&!m.settled)x=a(m);else if(w&&!m.splitStarted&&m.hedgeAttempts===0&&!m.settled)x=p(m);if(!x){R=await m.promise.catch((M)=>{throw Ee??M});break}}K(o+1,"consumerWaitMs",Math.round((performance.now()-k)*10)/10),K(o+1,"yieldMs",le()),Ne.delete(o),_e[o]=void 0,W(Y),ye(R),yield R}}finally{bt=!0,t.signal?.removeEventListener("abort",ee);for(let o of _e){if(!o)continue;for(let m of o.controllers)m.abort();o.controllers.clear()}if(Nt(),I.abort(),!q.signal.aborted)q.abort();if(u("rangeVariant",r),u("rangeLogicalBytes",E.logicalBytes),u("rangeWireBytes",E.wireBytes),u("rangeDuplicateBytes",Math.max(0,E.wireBytes-E.logicalBytes)),u("rangeHedgeDuplicateBytes",E.duplicateBytes),u("rangeHedgeReservedBytes",E.hedgeReservedBytes),u("rangeMaxDuplicateBytes",Be),u("rangeRequestCount",E.requests),u("rangeHedgeCount",E.hedges),u("rangeSplitCount",E.splits),u("rangeSplitParts",E.splitParts),Z)u("downloadRangeEvents",Z),u("downloadRangeCount",Z.length)}}()}};return{status:206,contentLength:se,first:j.first,rest:ae,bytesRead:()=>E.logicalBytes,url:e,concurrency:Y}}function Ts(e){if(!e.isBlocking)return!1;if(e.remainingBytes<=0||e.remainingBytes<e.minRemainingBytes)return!1;if(e.activePumps>=e.concurrency)return!1;if(e.activeHedges>=e.maxConcurrentHedges)return!1;if(e.totalHedges>=e.maxHedges)return!1;if(e.duplicateSoFarBytes+e.activeHedgeReservedBytes+e.remainingBytes>e.maxDuplicateBytes)return!1;if(!(e.normalBytesPerMs>0))return!1;let t=e.targetBytesPerMs>0?e.remainingBytes/e.targetBytesPerMs:Number.POSITIVE_INFINITY,r=Math.max(0,e.headerCostMs)+e.remainingBytes/e.normalBytesPerMs;return t>r*e.margin}function Gn(e){if(e.length===0)return 0;let t=[...e].sort((r,n)=>r-n);return t.length%2?t[(t.length-1)/2]:(t[t.length/2-1]+t[t.length/2])/2}function Rs(e){if(e instanceof he&&typeof e.statusCode==="number")return e.statusCode===408||e.statusCode===429||e.statusCode>=500;let t=e instanceof Error?e.message:String(e);if(/ETag|Content-Range|Content-Length|Range response|Server ignored|exceeded|does not match|changed while downloading/.test(t))return!1;return!0}function Or(e){let t=e.reason;return t instanceof Error?t:new Error("Download aborted")}function Ns(e,t){if(e<=0||t.aborted)return Promise.resolve();return new Promise((r)=>{let n=!1,i=()=>{if(n)return;n=!0,clearTimeout(s),t.removeEventListener("abort",i),r()},s=setTimeout(i,e);s.unref?.(),t.addEventListener("abort",i,{once:!0})})}async function Os(e,t,r){let n=t.idleTimeoutMs??3e4,i=Math.min(nr,Math.max(1,Math.floor(t.concurrency??1))),s=Math.max(1,Math.floor(t.blockBytes??Fr(i))),c=(()=>{let a=Number(process.env.FAST_CACHE_RANGE_WINDOW_BYTES);if(Number.isInteger(a)&&a>=s&&a<=1024*yt)return a;return Math.min(qn,Math.max(s,i*s))})(),d=Math.floor(de("FAST_CACHE_RANGE_MAX_RETRIES",1)),l=Math.floor(de("FAST_CACHE_RANGE_RETRY_DELAY_MS",50)),h=de("FAST_CACHE_ADAPTIVE_HEDGE_MARGIN",1.5),f=Math.floor(de("FAST_CACHE_ADAPTIVE_HEDGE_MIN_REMAINING_BYTES",1048576)),g=Math.max(10,de("FAST_CACHE_ADAPTIVE_HEDGE_RATE_WINDOW_MS",500)),N=Math.max(5,de("FAST_CACHE_ADAPTIVE_HEDGE_POLL_MS",50)),A=r?Math.floor(de("FAST_CACHE_ADAPTIVE_HEDGE_MAX_HEDGES",4)):0,w=r?Math.max(1,Math.floor(de("FAST_CACHE_ADAPTIVE_HEDGE_MAX_CONCURRENT",1))):0,P=Number(process.env.FAST_CACHE_RANGE_MAX_DUPLICATE_PCT??"5"),b=Number.isFinite(P)?Math.max(0,Math.min(100,P)):5,S=Math.floor(de("FAST_CACHE_RANGE_MAX_DUPLICATE_BYTES",16777216)),y=new Map,_=new Set,L=(a)=>{if(a.waiters.length===0)return;let p=a.waiters.splice(0);for(let v of p)v()},F=new AbortController,Y=!1,I=()=>{F.abort();for(let a of y.values()){a.cancelled=!0;for(let p of a.controllers)p.abort();L(a)}};t.signal?.throwIfAborted(),t.signal?.addEventListener("abort",I,{once:!0});let ee=0,E={wireBytes:0,logicalBytes:0,requests:0,retries:0,hedges:0,duplicateBytes:0},ye=Ie(),Z=performance.now(),ie=ye?[]:null,le=(a,p)=>{if(!ie)return;ie[a]={index:a,...p}},G=(a,p,v)=>{if(ie&&ie[a])ie[a][p]=v},K=()=>Math.round((performance.now()-Z)*10)/10,ke=(a)=>{ee+=a.byteLength,E.logicalBytes+=a.byteLength,Se("download",a.byteLength)};ce("downloadRequestStart");let Q=ut(F);E.requests++;let q=performance.now(),z=await Ve(e,0,s-1,void 0,Q,n);ce("downloadResponseHeaders");let we=[Math.max(.1,performance.now()-q)];le(0,{bytes:0,startMs:0,headersMs:K(),firstChunkMs:null,bodyDoneMs:null,yieldMs:null,consumerWaitMs:null,streamed:!0});let V=(a)=>{E.wireBytes+=a.byteLength,ke(a)};if(z.status===200)return Ce(e,z,Q,{idleTimeoutMs:n,onChunk:V});if(z.status!==206)return Q.abort(),F.abort(),t.signal?.removeEventListener("abort",I),lt(e,{idleTimeoutMs:n,signal:t.signal});let se;try{se=wt(z.headers.get("content-range"))}catch(a){throw Q.abort(),F.abort(),t.signal?.removeEventListener("abort",I),a}let ue=se.total,T=Math.min(s,ue)-1;if(se.start!==0||se.end!==T)throw Q.abort(),F.abort(),t.signal?.removeEventListener("abort",I),Error(`Range response ${se.start}-${se.end} does not match 0-${T}/${ue}`);let B=z.headers.get("content-length");if(B!==null&&Number(B)!==se.end-se.start+1)throw Q.abort(),F.abort(),t.signal?.removeEventListener("abort",I),Error("Range response Content-Length does not match Content-Range");let X=z.headers.get("etag");if(!X||X.startsWith("W/"))return Q.abort(),F.abort(),t.signal?.removeEventListener("abort",I),lt(e,{idleTimeoutMs:n,signal:t.signal});let j=se.end-se.start+1;G(0,"bytes",j);let te;try{te=await Ce(e,z,Q,{idleTimeoutMs:n,onChunk:V}),G(0,"firstChunkMs",K())}catch(a){throw Q.abort(),F.abort(),t.signal?.removeEventListener("abort",I),a}if(te.first.byteLength>j)throw Q.abort(),F.abort(),t.signal?.removeEventListener("abort",I),Error(`Initial range exceeded the expected ${j} bytes`);let re=Math.ceil(ue/s),fe=T+1,Re=(()=>{let a=ue-fe;if(a<=0||re>=i)return s;let p=Math.ceil(a/i),v=65536;return Math.max(v,Math.min(s,Math.ceil(p/v)*v))})(),Pe=fe>=ue?0:Math.ceil((ue-fe)/Re),$e=Math.max(1,Math.min(i,Pe||1,Math.floor(c/Re)||1)),Be=Math.min(Math.floor(ue*b/100),S),_e=[],Ne=1,J,Ye=0,Qe=0,Ee=0,bt=0,Ue=(a)=>{if(J===void 0)J=a;F.abort();for(let p of y.values()){p.error=J;for(let v of p.controllers)v.abort();L(p)}},et=(a,p)=>{if(a.progress.length===0)return 0;let v=a.progress[a.progress.length-1];if(p-v.t>g)return 0;let W=a.progress[0];for(let ne of a.progress)if(ne.t<=p-g)W=ne;else break;let H=p-W.t;if(H<1)return 0;return Math.max(0,(a.received-W.bytes)/H)},tt=(a)=>{if(!(a>0)||!Number.isFinite(a))return;if(_e.push(a),_e.length>16)_e.shift()},Ke=(a,p)=>{if(a.done)return;if(a.done=!0,a.completedAt=performance.now(),G(a.index+1,"bodyDoneMs",K()),p!==void 0)tt(p);else{let v=a.firstByteAt??a.headersAt??a.startedAt;tt(a.received/Math.max(1,a.completedAt-v))}if(bt++,bt===Pe)ce("downloadNetworkLastByte");for(let v of a.controllers)v.abort();a.controllers.clear(),L(a)},Tt=(a,p,v)=>{if(a.status===412)throw Error("ETag changed while downloading; range request rejected");if(a.status===200)throw Error("Server ignored the Range header on a subsequent request");if(a.status!==206)throw new he(`Range request failed with ${a.status}`,a.status);let W=wt(a.headers.get("content-range"));if(W.start!==p||W.end!==v||W.total!==ue)throw Error(`Range response ${W.start}-${W.end}/${W.total} does not match requested ${p}-${v}/${ue}`);if(a.headers.get("etag")!==X)throw Error("ETag changed while downloading");let H=a.headers.get("content-length"),ne=v-p+1;if(H!==null&&Number(H)!==ne)throw Error("Range response Content-Length does not match Content-Range")},Rt=async(a)=>{let p=0;while(a.received<a.size){if(Y||a.cancelled||a.hedgeWon||J!==void 0)return;if(t.signal?.aborted){I();return}let v=ut(F);a.controllers.add(v),Ye++,E.requests++;let W=performance.now(),{received:H,received:ne}=a;try{let ae=await Ve(e,a.start+ne,a.end,X,v,n);if(Y||a.cancelled||a.hedgeWon||J!==void 0||F.signal.aborted)return;if(we.push(Math.max(.1,performance.now()-W)),we.length>16)we.shift();if(a.headersAt===null)a.headersAt=performance.now(),G(a.index+1,"headersMs",K());Tt(ae,a.start+ne,a.end);let o=await Ce(e,ae,v,{idleTimeoutMs:n}),m=(k)=>{if(Y||a.cancelled||a.hedgeWon||J!==void 0)return;if(k.byteLength===0)return;if(H+k.byteLength>a.size)throw Error(`Range ${a.index} exceeded the expected ${a.size} bytes`);let R=performance.now();if(a.firstByteAt===null)a.firstByteAt=R,a.progress.push({t:R,bytes:H}),G(a.index+1,"firstChunkMs",K());if(a.chunks.push(k),H+=k.byteLength,a.received=H,E.wireBytes+=k.byteLength,a.lastProgressAt=R,a.progress.push({t:R,bytes:H}),a.progress.length>128)a.progress.shift();L(a)};if(o.first.byteLength>0)m(o.first);for await(let k of o.rest){if(Y||a.cancelled||a.hedgeWon||J!==void 0)break;m(k)}if(Y||a.cancelled||a.hedgeWon||J!==void 0)return;if(H!==a.size)throw Error(`Range ${a.index} ended after ${H} of ${a.size} bytes`);Ke(a);return}catch(ae){if(Y||a.cancelled||a.hedgeWon||J!==void 0||F.signal.aborted)return;if(Rs(ae)&&p<d){if(p++,a.retries=p,E.retries++,l>0)await Ns(l,F.signal);if(Y||a.cancelled||a.hedgeWon||J!==void 0||F.signal.aborted)return;continue}Ue(ae);return}finally{if(a.controllers.delete(v),Ye--,!v.signal.aborted)v.abort()}}},Nt=(a)=>{let p=y.get(a);if(p)return p;let v=a===1?fe:fe+(a-1)*Re,W=Math.min(v+Re,ue)-1,H=W-v+1,ne={index:a,start:v,end:W,size:H,chunks:[],chunkHead:0,received:0,delivered:0,done:!1,error:void 0,cancelled:!1,hedgeWon:!1,controllers:new Set,waiters:[],startedAt:performance.now(),headersAt:null,firstByteAt:null,lastProgressAt:null,completedAt:null,progress:[],retries:0,hedgeAttempts:0};y.set(a,ne),le(a+1,{bytes:H,startMs:K(),headersMs:null,firstChunkMs:null,bodyDoneMs:null,yieldMs:null,consumerWaitMs:null,consumerWaitStartMs:null,streamed:!0});let ae=Rt(ne);return _.add(ae),ae.then(()=>_.delete(ae),()=>_.delete(ae)),ne},rt=(a)=>{while(J===void 0&&!Y&&Ne<=Pe&&y.size<a)Nt(Ne++)},Ot=(a)=>{if(!r||a.hedgeAttempts>0||a.hedgeWon||a.done)return!1;let p=a.received,v=a.size-p;if(v<=0)return!1;let W=Gn(we),H=performance.now(),ne=et(a,H),ae=[];for(let oe of y.values()){if(oe===a||oe.received===0)continue;let pe=et(oe,H);if(pe>0)ae.push(pe)}for(let oe of _e.slice(-8))if(oe>0)ae.push(oe);let o=Gn(ae);if(!Ts({isBlocking:!0,remainingBytes:v,minRemainingBytes:f,targetBytesPerMs:ne,normalBytesPerMs:o,headerCostMs:W,margin:h,activePumps:Ye,concurrency:$e,activeHedges:Qe,maxConcurrentHedges:w,totalHedges:E.hedges,maxHedges:A,duplicateSoFarBytes:E.duplicateBytes,activeHedgeReservedBytes:Ee,maxDuplicateBytes:Be}))return!1;a.hedgeAttempts++,E.hedges++,Ee+=v,Qe++,Ye++;let k=a.start+p,R=a.end,x=ut(F);a.controllers.add(x),E.requests++;let M=[],U=0,ve=!1,De=!1,We=(oe)=>{if(ve)return;ve=!0,Ee=Math.max(0,Ee-v),Qe=Math.max(0,Qe-1),E.duplicateBytes+=Math.max(0,oe)},Me=(async()=>{let oe=performance.now();try{let pe=await Ve(e,k,R,X,x,n);if(Y||a.cancelled||a.done||a.hedgeWon||J!==void 0||F.signal.aborted)return;if(we.push(Math.max(.1,performance.now()-oe)),we.length>16)we.shift();Tt(pe,k,R);let Ge=await Ce(e,pe,x,{idleTimeoutMs:n}),nt=0,ht=(ge)=>{if(Y||a.cancelled||a.done||a.hedgeWon||J!==void 0||x.signal.aborted)return;if(ge.byteLength===0)return;if(nt+ge.byteLength>v)throw Error(`Range ${a.index} hedge exceeded the expected ${v} bytes`);M.push(ge),nt+=ge.byteLength,U+=ge.byteLength,E.wireBytes+=ge.byteLength};if(Ge.first.byteLength>0)ht(Ge.first);for await(let ge of Ge.rest){if(Y||a.cancelled||a.done||a.hedgeWon||J!==void 0||x.signal.aborted)break;ht(ge)}if(Y||a.cancelled||a.done||a.hedgeWon||J!==void 0||x.signal.aborted)return;if(nt!==v)throw Error(`Range ${a.index} hedge ended after ${nt} of ${v} bytes`);let Pt=a.received,xe=Math.max(0,Pt-p);for(let ge of[...a.controllers])if(ge!==x)ge.abort();let Et=Math.min(xe,v);for(let ge of M){if(Et>=ge.byteLength){Et-=ge.byteLength;continue}let Hr=Et>0?ge.subarray(Et):ge;if(Et=0,Hr.byteLength>0)a.chunks.push(Hr)}a.received=a.size,a.hedgeWon=!0,De=!0,We(xe);let ai=Math.max(1,performance.now()-oe);Ke(a,v/ai)}catch{}finally{if(!De)We(U);if(a.controllers.delete(x),!x.signal.aborted)x.abort();Ye--}})();return _.add(Me),Me.then(()=>_.delete(Me),()=>_.delete(Me)),!0},Ft=async function*(a,p,v){let W=0;for await(let H of a){if(W+=H.byteLength,W>p)throw Error(`${v} exceeded the expected ${p} bytes`);yield H}if(W!==p)throw Error(`${v} ended after ${W} of ${p} bytes`)},ft=(a,p)=>new Promise((v)=>{let W=!1,H,ne=(o)=>{if(W)return;if(W=!0,H)clearTimeout(H);v(o)},ae=()=>ne("signal");if(a.waiters.push(ae),p!==void 0)H=setTimeout(()=>{let o=a.waiters.indexOf(ae);if(o>=0)a.waiters.splice(o,1);ne("timeout")},p),H.unref?.()}),kt=process.env.FAST_CACHE_ADAPTIVE_DOWNLOAD!=="0",Je=$e;rt(Je-1);let ar={[Symbol.asyncIterator](){return async function*(){try{try{if(yield*Ft(te.rest,j-te.first.byteLength,"Initial range"),G(0,"bodyDoneMs",K()),G(0,"yieldMs",K()),G(0,"consumerWaitMs",0),Pe===0)ce("downloadNetworkLastByte")}catch(a){if(J===void 0)J=a;throw F.abort(),J??a}rt(Je);for(let a=1;a<=Pe;a++){if(J!==void 0)throw J;if(t.signal?.aborted)throw Or(t.signal);let p=y.get(a)??Nt(a),v=0,W=0,H=!1,ne=performance.now();while(p.delivered<p.size){if(J!==void 0)throw J;if(t.signal?.aborted)throw Or(t.signal);if(p.chunkHead<p.chunks.length){let m=p.chunks[p.chunkHead++];if(p.chunkHead>=p.chunks.length)p.chunks=[],p.chunkHead=0;p.delivered+=m.byteLength,G(a+1,"yieldMs",K()),W+=Math.max(0,performance.now()-ne);try{ke(m),yield m}finally{ne=performance.now()}continue}if(p.done){if(p.delivered!==p.size)throw Error(`Range ${a} ended after ${p.delivered} of ${p.size} bytes`);break}if(p.error!==void 0)throw p.error;let ae=performance.now();if(!H)H=!0,G(a+1,"consumerWaitStartMs",K());let o=await ft(p,r?N:void 0);if(v+=performance.now()-ae,o==="timeout"){if(p.chunkHead<p.chunks.length||p.done)continue;if(J!==void 0)throw J;if(t.signal?.aborted)throw Or(t.signal);Ot(p);continue}if(p.chunkHead<p.chunks.length||p.done)continue}if(G(a+1,"consumerWaitMs",Math.round(v*10)/10),G(a+1,"yieldMs",K()),kt)Je=Vn(Je,$e,W,v);y.delete(a),rt(Je),ne=performance.now()}}finally{Y=!0,t.signal?.removeEventListener("abort",I);for(let a of y.values()){a.cancelled=!0;for(let p of a.controllers)p.abort();L(a)}if(!Q.signal.aborted)Q.abort();if(!F.signal.aborted)F.abort();if(await Promise.allSettled([..._]),u("rangeVariant",(process.env.FAST_CACHE_RANGE_VARIANT??"").toUpperCase()),u("rangeStreaming",1),u("rangeLogicalBytes",E.logicalBytes),u("rangeWireBytes",E.wireBytes),u("rangeDuplicateBytes",Math.max(0,E.wireBytes-E.logicalBytes)),u("rangeHedgeDuplicateBytes",E.duplicateBytes),u("rangeMaxDuplicateBytes",Be),u("rangeRequestCount",E.requests),u("rangeRetryCount",E.retries),u("rangeHedgeCount",E.hedges),u("downloadWindowFinal",Je),ie)u("downloadRangeEvents",ie),u("downloadRangeCount",ie.length)}}()}};return{status:206,contentLength:ue,first:te.first,rest:ar,bytesRead:()=>ee,url:e,concurrency:$e}}async function Jn(e,t={}){let r=(process.env.FAST_CACHE_RANGE_VARIANT??"").trim().toUpperCase();if(r.includes("H"))return Os(e,t,r.includes("F"));if(r)return Ls(e,t);let n=t.idleTimeoutMs??3e4,i=Math.min(nr,Math.max(1,Math.floor(t.concurrency??1))),s=Math.max(1,Math.floor(t.blockBytes??Fr(i))),c=(()=>{let T=Number(process.env.FAST_CACHE_RANGE_WINDOW_BYTES);if(Number.isInteger(T)&&T>=s&&T<=1024*yt)return T;return Math.min(qn,Math.max(s,i*s))})(),d=new AbortController,l=()=>d.abort();t.signal?.throwIfAborted(),t.signal?.addEventListener("abort",l,{once:!0});let h=0,f=(T)=>{h+=T.byteLength,Se("download",T.byteLength)},g=async()=>(t.signal?.removeEventListener("abort",l),d.abort(),lt(e,{idleTimeoutMs:n,signal:t.signal})),N=Ie(),A=performance.now(),w=N?[]:null,P=(T,B)=>{if(!w)return;w[T]={index:T,...B}},b=()=>Math.round((performance.now()-A)*10)/10;ce("downloadRequestStart");let S=await Ve(e,0,s-1,void 0,d,n);if(ce("downloadResponseHeaders"),w)P(0,{bytes:0,startMs:0,headersMs:b(),firstChunkMs:null,bodyDoneMs:null,yieldMs:null,consumerWaitMs:null});if(S.status===200)return Ce(e,S,d,{idleTimeoutMs:n,onChunk:f});if(S.status!==206)return g();let y;try{y=wt(S.headers.get("content-range"))}catch(T){throw d.abort(),t.signal?.removeEventListener("abort",l),T}let _=y.total,L=Math.min(s,_)-1;if(y.start!==0||y.end!==L)throw d.abort(),t.signal?.removeEventListener("abort",l),Error(`Range response ${y.start}-${y.end} does not match 0-${L}/${_}`);let F=S.headers.get("content-length");if(F!==null&&Number(F)!==y.end-y.start+1)throw d.abort(),t.signal?.removeEventListener("abort",l),Error("Range response Content-Length does not match Content-Range");let Y=S.headers.get("etag");if(!Y||Y.startsWith("W/"))return g();let I=Math.ceil(_/s),ee=L+1,E=(()=>{let T=_-ee;if(T<=0||I>=i)return s;let B=Math.ceil(T/i),X=65536;return Math.max(X,Math.min(s,Math.ceil(B/X)*X))})(),ye=ee>=_?0:Math.ceil((_-ee)/E),Z=Math.max(1,Math.min(i,ye||1,Math.floor(c/E)||1)),ie=new Map,le=1,G,K=!1,ke=(T)=>{if(G!==void 0||K)return;let B=T===1?ee:ee+(T-1)*E,X=Math.min(B+E,_)-1,j=X-B+1;if(w)P(T,{bytes:j,startMs:b(),headersMs:null,bodyDoneMs:null,yieldMs:null,consumerWaitMs:null,consumerWaitStartMs:null});let te=(async()=>{let re=await Ve(e,B,X,Y,d,n);if(w&&w[T])w[T].headersMs=b();if(re.status===412)throw Error("ETag changed while downloading; range request rejected");if(re.status===200)throw Error("Server ignored the Range header on a subsequent request");if(re.status!==206)throw new he(`Range request failed with ${re.status}`,re.status);let fe=wt(re.headers.get("content-range"));if(fe.start!==B||fe.end!==X)throw Error(`Range response ${fe.start}-${fe.end} does not match requested ${B}-${X}`);if(fe.total!==_)throw Error(`Range response total ${fe.total} does not match ${_}`);if(re.headers.get("etag")!==Y)throw Error("ETag changed while downloading");let Re=re.headers.get("content-length");if(Re!==null&&Number(Re)!==j)throw Error("Range response Content-Length does not match Content-Range");let Pe=await Ce(e,re,d,{idleTimeoutMs:n}),$e=new Uint8Array(j),Be=0,_e=(Ne)=>{if(Be+Ne.byteLength>j)throw Error(`Range ${T} exceeded the expected ${j} bytes`);$e.set(Ne,Be),Be+=Ne.byteLength};if(Pe.first.byteLength>0)_e(Pe.first);for await(let Ne of Pe.rest)_e(Ne);if(Be!==j)throw Error(`Range ${T} ended after ${Be} of ${j} bytes`);if(T===ye)ce("downloadNetworkLastByte");if(w&&w[T])w[T].bodyDoneMs=b();return $e})();te.catch((re)=>{if(G===void 0)G=re;d.abort()}),ie.set(T,te)},Q=(T)=>{while(G===void 0&&!K&&le<=ye&&ie.size<T)ke(le++)},q;try{if(q=await Ce(e,S,d,{idleTimeoutMs:n,onChunk:f}),w&&w[0])w[0].firstChunkMs=b()}catch(T){throw d.abort(),t.signal?.removeEventListener("abort",l),G??T}let z=y.end-y.start+1;if(w&&w[0])w[0].bytes=z;if(q.first.byteLength>z)throw d.abort(),t.signal?.removeEventListener("abort",l),Error(`Initial range exceeded the expected ${z} bytes`);let we=process.env.FAST_CACHE_ADAPTIVE_DOWNLOAD!=="0",V=Z;Q(V-1);let se=async function*(T,B,X){let j=0;for await(let te of T){if(j+=te.byteLength,j>B)throw Error(`${X} exceeded the expected ${B} bytes`);yield te}if(j!==B)throw Error(`${X} ended after ${j} of ${B} bytes`)},ue={[Symbol.asyncIterator](){return async function*(){try{try{if(yield*se(q.rest,z-q.first.byteLength,"Initial range"),w&&w[0])w[0].bodyDoneMs=b(),w[0].yieldMs=b(),w[0].consumerWaitMs=0}catch(B){throw G??B}Q(V);let T=performance.now();for(let B=1;B<=ye;B++){let X=ie.get(B);if(!X)throw G??Error("Range request was not started");let j=performance.now();if(w&&w[B])w[B].consumerWaitStartMs=b();let te;try{te=await X}catch(Re){throw G??Re}let re=performance.now()-j;if(w&&w[B])w[B].consumerWaitMs=Math.round(re*10)/10,w[B].yieldMs=b();let fe=j-T;if(we)V=Vn(V,Z,fe,re);ie.delete(B),Q(V),f(te),T=performance.now(),yield te}}finally{if(u("downloadWindowFinal",V),w)u("downloadRangeEvents",w),u("downloadRangeCount",w.length);if(K=!0,t.signal?.removeEventListener("abort",l),ie.size)d.abort(),await Promise.allSettled(ie.values()),ie.clear()}}()}};return{status:206,contentLength:_,first:q.first,rest:ue,bytesRead:()=>h,url:e,concurrency:Z}}import{spawn as Ps}from"node:child_process";import{lstatSync as Bs,statSync as Ds}from"node:fs";import*as ir from"node:path";var jn=`#!/usr/bin/env python3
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
`;var Is=8,Us=4096,Ws=117440512,zs=750,Hs={PATH:"/usr/sbin:/usr/bin:/sbin:/bin",LC_ALL:"C"},$s=(e,t,r)=>Ps(e,t,r);function Gs(e){let t=e.trim();if(!/^\d+$/.test(t))return 0;let r=Number(t);return Number.isSafeInteger(r)&&r<=Ws?r:0}function Xn(e,t={}){let r=t.env??process.env;if(r.FAST_CACHE_INODE_PREFETCH==="0"||r.GITHUB_ACTIONS!=="true"||r.RUNNER_ENVIRONMENT!=="github-hosted"||(t.platform??process.platform)!=="linux"||(t.arch??process.arch)!=="x64"||!(t.bun??typeof Bun<"u"))return;let n=new Set;for(let y of e){if(n.size>=Is)break;n.add(ir.resolve(y))}if(n.size===0)return;let i,s,c,d,l,h="",f=0,g=!1,N=!1,A=t.rootDev,w=(y,_=!1)=>{if(N)return;if(N=!0,l!==void 0)clearTimeout(l);if(_){try{i?.kill("SIGTERM")}catch{}try{i?.unref?.()}catch{}i?.stdin?.destroy(),i?.stdout?.destroy()}c?.(y)},P=()=>{if(i)return;let y;try{y=(t.spawn??$s)("/usr/bin/sudo",["-n","--","/usr/bin/python3","-I","-S","-c",jn],{cwd:"/",env:Hs,shell:!1,stdio:["pipe","pipe","ignore"]})}catch{N=!0,s=Promise.resolve(0);return}i=y,s=new Promise((_)=>{c=_}),y.on("error",()=>w(0)),y.on("close",(_)=>w(_===0?Gs(h):0)),y.stdin?.on("error",()=>w(0,!0)),y.stdin?.on("drain",()=>{g=!1}),y.stdout?.on("error",()=>w(0,!0)),y.stdout?.on("data",(_)=>{if(h.length<32)h+=String(_)})};return{created:(y)=>{if(d||N||g||f>=Us)return;let _=y;if(!n.has(_)&&!n.has(ir.dirname(_)))return;let L;try{L=Bs(_),A??=Ds("/").dev}catch{return}if(L.isSymbolicLink()||!L.isDirectory())return;if(L.dev!==A||!Number.isSafeInteger(L.ino)||L.ino<=0)return;if(P(),!i?.stdin)return;try{g=!i.stdin.write(`${L.ino}
`),f++}catch{w(0,!0)}},stop:()=>{if(d)return d;if(!i||!s)return d=Promise.resolve(0);try{i.stdin?.end()}catch{w(0,!0)}if(!N)l=setTimeout(()=>w(0,!0),t.timeoutMs??zs);return d=s}}}function Dr(e){e.release?.()}function qs(e){if(!e||e.length===0)throw new ze("Path Validation Error: At least one directory or file path is required")}function Vs(e){if(e.length>512)throw new ze(`Key Validation Error: ${e} cannot be larger than 512 characters.`);if(!/^[^,]*$/.test(e))throw new ze(`Key Validation Error: ${e} cannot contain commas.`)}function Zn(e,t){let r=sr.resolve(t),n=e.filter((i)=>!/[*?[]/.test(i));return _r(n,r).filter((i)=>i!==r&&i!==sr.parse(i).root)}function Ys(e=process.env){let t=e.FAST_CACHE_PARALLEL_DECOMPRESS;if(!t)return 0;let r=Number(t);if(!Number.isFinite(r)||r<1)return 0;return Math.min(32,Math.floor(r))}function Ks(e,t,r=process.env,n=process.platform){if(n!=="linux")return[];let i=r.FAST_CACHE_NOATIME;if(!(i==="1"||i===void 0&&Ht(r,n)))return[];return Zn(e,t)}var Js=16777216,js=67108864,Xs=100;function Zs(e){return e.bun&&e.platform==="linux"&&e.arch==="x64"&&e.concurrency===8&&e.contentLength!==void 0&&e.contentLength>=Js&&e.contentLength<=js&&e.format==="zstd"&&e.framed&&e.connectMs<=Xs}function Qs(e,t){let r={connectStart:t,waitMs:0,lastByteAt:performance.now()};return{rest:{[Symbol.asyncIterator](){let i=e[Symbol.asyncIterator]();return{async next(){let s=performance.now();try{let c=await i.next();if(c.done)r.eofAt=performance.now(),Te("downloadEof");else r.lastByteAt=performance.now();return c}finally{r.waitMs+=performance.now()-s}},async return(s){if(i.return)return i.return(s);return{value:void 0,done:!0}},async throw(s){if(i.throw)return i.throw(s);throw s}}}},timing:r}}function ea(e){let t=Mr.byteLength,r=e.contentLength===void 0?void 0:e.contentLength-t;if(e.first.byteLength>=t)return{...e,first:e.first.subarray(t),contentLength:r};let n=t-e.first.byteLength,i={[Symbol.asyncIterator](){return async function*(){for await(let s of e.rest){if(n>0){if(s.byteLength<=n){n-=s.byteLength,Dr(s);continue}let c=s.release,d=s.subarray(n);if(c)d.release=c;n=0,yield d;continue}yield s}}()}};return{...e,first:new Uint8Array(0),rest:i,contentLength:r}}function Pr(e){if(u("bodyWaitMs",e.waitMs),e.lastByteAt!==void 0)u("bodyLastMs",e.lastByteAt-e.connectStart);if(e.eofAt!==void 0)u("finishAfterBodyMs",performance.now()-e.eofAt)}async function ta(e,t){let r=performance.now(),n=0,i=e.first.byteLength;if(e.first.byteLength>0){let d=performance.now();await t.write(e.first),n+=performance.now()-d,Dr(e.first)}for await(let d of e.rest){i+=d.byteLength;let l=performance.now();await t.write(d),n+=performance.now()-l,Dr(d)}if(e.contentLength!==void 0&&i!==e.contentLength)throw Error(`Incomplete download. Expected ${e.contentLength} bytes, got ${i}`);let c=performance.now()-r;return Se("decompressed",i),{downloadMs:c,extractMs:n}}async function ra(e,t,r,n,i=!1){let s=qt(t,i);if(!s)return{...await ta(e,r),decompressMs:0};let c=performance.now(),d=0,l=0,h=0,f=e.first.byteLength,g=(async()=>{for await(let A of s){h+=A.byteLength,Se("decompressed",A.byteLength);let w=performance.now();await r.write(A),l+=performance.now()-w}})();g.catch((A)=>s.destroy(A));try{let A=e.first;if(A.byteLength>0){let w=performance.now(),P=A.release;if(!(P?s.write(A,P):s.write(A)))await xt(s);d+=performance.now()-w}for await(let w of e.rest){n?.throwIfAborted(),f+=w.byteLength;let P=performance.now(),b=w.release;if(!(b?s.write(w,b):s.write(w)))await xt(s);d+=performance.now()-P}if(s.end(),await g,e.contentLength!==void 0&&f!==e.contentLength)throw Error(`Incomplete download. Expected ${e.contentLength} bytes, got ${f}`)}catch(A){throw s.destroy(A),await g.catch(()=>{return}),A}let N=performance.now()-c;return u("decompressedBytes",h),{downloadMs:N,extractMs:l,decompressMs:d}}function Br(e){let t=e;if(t.name==="HttpError"&&typeof t.statusCode==="number"&&t.statusCode>=500)It(`Failed to restore: ${t.message}`);else st(`Failed to restore: ${t.message??String(e)}`)}async function Qn(e,t,r=[],n={},i=!1){Te("restoreCacheStart"),qs(e);let s=$t();if(!an(s)){Le(`Cache restore skipped: the effective cache-mode '${s}' does not permit reads.`),be(`Skipped restore for paths [${e.join(", ")}] with primary key '${t}'.`);return}let c=[t,...r];if(c.length>10)throw new ze("Key Validation Error: Keys are limited to a maximum of 10.");for(let y of c)Vs(y);let d=Ct();be(`Cache service version: ${d}`);let l=Rr(),h=d==="v2"?$n:Hn,f;Te("lookupStart"),Xe("restore.lookup");try{f=await h.getCacheEntry(t,r,e,l,i)}catch(y){let _=y.message??"";if(_.includes(un)){Br(new ur(_));return}Br(y);return}finally{Ze("restore.lookup"),Te("lookupEnd")}if(!f){be(`Cache not found for version of keys: ${c.join(", ")}`);return}try{u("downloadHost",new URL(f.archiveLocation).hostname)}catch{}if(d==="v2")if(f.cacheKey!==t)Le(`Cache hit for restore-key: ${f.cacheKey}`);else Le(`Cache hit for: ${f.cacheKey}`);if(n.lookupOnly)return Le("Lookup only - skipping download"),f.cacheKey;let g=Zt(),N=_r(e,g),A=Ks(e,g),w=16777216,P,b=new Sr({destination:g,allowedRoots:N,noatimeRoots:A,onDirectoryCreated:(y)=>P?.created(y),onFirstFileStart:()=>ce("firstFileStart"),onFirstFileOpen:()=>ce("firstFileOpen"),concurrency:parseInt(process.env.FAST_CACHE_EXTRACT_CONCURRENCY??"64",10),maxBufferedBytes:parseInt(process.env.FAST_CACHE_MAX_BUFFERED_BYTES??String(134217728),10),onWarning:(y)=>be(y)}),S;try{let y=performance.now();Te("connectStart"),Xe("restore.connect");let _=parseInt(process.env.FAST_CACHE_SOCKET_TIMEOUT_MS??"30000",10),L=Yn();S=L>1&&Kn(f.archiveLocation)?await Jn(f.archiveLocation,{concurrency:L,idleTimeoutMs:_}):await lt(f.archiveLocation,{idleTimeoutMs:_}),Ze("restore.connect"),Te("connectEnd");let Y=performance.now()-y;u("downloadMode",S.concurrency!==void 0?"ranges":"single"),u("downloadConcurrency",S.concurrency??1);let I=Ie()?Qs(S.rest,y):void 0,ee=I?{...S,rest:I.rest}:S;if(u("downloadBytes",S.contentLength??0),S.contentLength!==void 0)Le(`Cache Size: ~${Math.round(S.contentLength/1048576)} MB (${S.contentLength} B)`);if(S.first.byteLength===0)throw Error("Downloaded cache archive is empty");if(process.env.FAST_CACHE_INODE_PREFETCH==="1"||S.contentLength===void 0||S.contentLength>=w)P=Xn(Zn(e,g));let ye=fn(S.first),Z=xr(S.first),ie=Fn(S.first),le=ie&&!Z?ea(ee):ee;if(ie&&process.env.FAST_CACHE_FAST_TAR!=="0")b.setFastTar(!0);b.setArchiveBytes(S.contentLength);let G=Z?Ys():0,K=Z&&typeof Bun>"u"&&G===0,ke=!K&&G===0&&Zs({bun:typeof Bun<"u",platform:process.platform,arch:process.arch,concurrency:S.concurrency,contentLength:S.contentLength,format:ye,framed:Z,connectMs:Y});if(u("pipelinedZstd",ke),Z&&G>0){Te("extractStart"),Xe("restore.extract");let z=new Tr(G);try{let we=await Bn(ee.first,ee.rest,b,z),V=await b.finish();if(I)Pr(I.timing);return Ze("restore.extract",{meta:{format:ye,framed:!0,parallelDecompress:G}}),u("parallelDecompressConcurrency",G),u("parallelDecompressFrames",we.frames),u("parallelDecompressedBytes",we.decompressedBytes),u("entries",V.entries),u("files",V.files),u("directories",V.directories),u("symlinks",V.symlinks),u("hardlinks",V.hardlinks),u("peakExtractBuffer",V.maxBufferedBytes),u("inlineNativeFiles",V.inlineNativeFiles),u("noatimeRoots",V.noatimeRoots),Le("Cache restored successfully"),f.cacheKey}finally{await z.close().catch(()=>{return})}}if(K){Te("extractStart"),Xe("restore.extract"),await Pn(ee.first,ee.rest,b);let z=await b.finish();if(I)Pr(I.timing);return Ze("restore.extract",{meta:{format:ye,framed:!0}}),u("entries",z.entries),u("files",z.files),u("directories",z.directories),u("symlinks",z.symlinks),u("hardlinks",z.hardlinks),u("peakExtractBuffer",z.maxBufferedBytes),u("inlineNativeFiles",z.inlineNativeFiles),u("noatimeRoots",z.noatimeRoots),Le("Cache restored successfully"),f.cacheKey}Te("extractStart"),Xe("restore.extract");let Q=await ra(le,ye,b,void 0,ke),q=await b.finish();if(I)Pr(I.timing);if(Ze("restore.extract",{meta:{format:ye,downloadMs:Q.downloadMs,decompressMs:Q.decompressMs,extractorMs:Q.extractMs}}),u("entries",q.entries),u("files",q.files),u("directories",q.directories),u("symlinks",q.symlinks),u("hardlinks",q.hardlinks),u("peakExtractBuffer",q.maxBufferedBytes),Z)u("inlineNativeFiles",q.inlineNativeFiles);if(u("noatimeRoots",q.noatimeRoots),u("openFileHandles",b.openFileHandles),b.openFileHandles>0)st(`${b.openFileHandles} file handle(s) were left open`);return Le("Cache restored successfully"),f.cacheKey}catch(y){await b.finish().catch(()=>{return}),Br(y);return}finally{if(P){let y=await P.stop().catch(()=>0);if(u("inodePrefetchBytes",y),!y)be("No inode table prefetch advice was issued")}}}var ei=1048576,bd=16*ei,kd=128*ei;import{closeSync as Sd,constants as na,lstatSync as Ad,openSync as Cd,readdirSync as _d,readSync as Md}from"node:fs";var xd=na.O_NOFOLLOW??0;var ia="path",sa="key",aa="restore-keys";var oa="enableCrossOsArchive",ca="fail-on-cache-miss",da="lookup-only",ti="cache-hit",la="cache-primary-key",ua="cache-matched-key",ni="CACHE_KEY",ii="CACHE_RESULT",fa="GITHUB_REF";class Ur{saveState(e,t){Kr(e,t)}getState(e){return Jr(e)}}class Wr{saveState(e,t){if(e===ni)St(la,t);else if(e===ii&&t)St(ua,t)}getState(){return""}}function ri(e,t){let r=[];for(let n of Bt(e,t).split(`
`)){let i=n.startsWith("!")?"!"+n.slice(1).trim():n.trim();if(i)r.push(i)}return r}function Ir(e){return Bt(e).toLowerCase()==="true"}function ha(e,t){return t.localeCompare(e,void 0,{sensitivity:"accent"})===0}function ma(){if(process.env[fa])return!0;return st("Caching requires a branch or tag ref."),!1}async function si(e,t=!1,r={}){try{return await pa(e,r)}catch(n){if(Xr(n instanceof Error?n:String(n)),t)process.exit(1)}}async function pa(e,t){let r=t.isCacheFeatureAvailable??sn,n=t.restoreCache??Qn;if(!await r()){st("Cache service is not available. Skipping restore."),St(ti,"false");return}if(!ma())return;let i=Bt(sa,{required:!0});e.saveState(ni,i);let s=ri(ia,{required:!0}),c=ri(aa),d=Ir(da),l=Ir(ca),h=Ir(oa),f=await n(s,i,c,{lookupOnly:d},h);if(!f){if(l)throw Error(`No cache entry was found for key: ${i}`);else Le(`Cache not found for key: ${i}`);return}e.saveState(ii,f);let g=ha(i,f);return St(ti,g?"true":"false"),Le(g?`Cache hit for: ${f}`:`Cache hit for restore-key: ${f}`),f}var ga=performance.now(),ya=process.env.FAST_CACHE_STARTUP_TRACE==="1",zr=(e)=>{if(ya)process.stderr.write(`[startup] cli ${e} t=${process.uptime().toFixed(3)}s
`)};zr("entry");async function wa(){let e=process.argv[2]??process.env.FAST_CACHE_MODE??"restore";if(e!=="restore"&&e!=="restore-only")throw Error(`Unknown cache action mode: ${e}`);zr("before runMain"),en();for(let[r,n]of Object.entries($r(ga,performance.now())))u(r,n);let t=0;try{await si(e==="restore-only"?new Wr:new Ur,!1)}finally{Te("actionWorkDone"),tn(),t=Zr()?1:0}zr("after runMain"),process.exit(t)}wa().catch((e)=>{console.error(e),process.exit(1)});
