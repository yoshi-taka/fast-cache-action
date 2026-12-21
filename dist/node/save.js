var de=(e,t,r)=>()=>{if(e)try{t=e(e=0)}catch(n){r=[n]}if(r)throw r[0];return t};import{appendFileSync as Fr}from"node:fs";import{randomUUID as Ai}from"node:crypto";function Li(e){return`INPUT_${e.replace(/ /g,"_").toUpperCase()}`}function ze(e){return e.replace(/%/g,"%25").replace(/\r/g,"%0D").replace(/\n/g,"%0A")}function Pr(e){return ze(e).replace(/:/g,"%3A").replace(/,/g,"%2C")}function Br(e,t,r){if(!e)return!1;if(r.includes(`
`)||r.includes("\r")){let n=`ghadelimiter_${Ai()}`;Fr(e,`${t}<<${n}
${r}
${n}
`,"utf8")}else Fr(e,`${t}=${r}
`,"utf8");return!0}function je(e,t){let r=process.env[Li(e)]??"";if(t?.trimWhitespace!==!1)r=r.trim();if(t?.required&&!r)throw Error(`Input required and not supplied: ${e}`);return r}function Dr(e){let t=parseInt(je(e),10);return isNaN(t)||t<0?void 0:t}function $t(e,t){if(!Br(process.env.GITHUB_OUTPUT,e,t))process.stdout.write(`::set-output name=${Pr(e)}::${ze(t)}
`)}function Ir(e,t){if(!Br(process.env.GITHUB_STATE,e,t))process.stdout.write(`::save-state name=${Pr(e)}::${ze(t)}
`)}function Ur(e){return process.env[`STATE_${e}`]??""}function Gt(e){if(e)process.stdout.write(`::add-mask::${ze(e)}
`)}function Kt(){return process.env.RUNNER_DEBUG==="1"}function le(e){process.stdout.write(`${e}
`)}function re(e){if(Kt())process.stdout.write(`${e}
`)}function he(e){process.stdout.write(`::warning::${ze(e)}
`)}function Yt(e){process.stdout.write(`::error::${ze(e)}
`)}function zr(){return xi}var xi=!1;var we=()=>{};import{appendFileSync as Mi}from"node:fs";function yt(){try{return process.memoryUsage.rss()}catch{return 0}}function me(){return Re}function $r(){if(!Re)return;Wr=performance.now(),Hr=process.cpuUsage(),Me=yt(),gt.clear(),Vt.length=0;for(let e of Object.keys(Te))delete Te[e];Xe??=setInterval(()=>{let e=yt();if(e>Me)Me=e},50),Xe.unref?.()}function se(e){if(!Re)return;gt.set(e,performance.now())}function X(e,t){if(!Re)return;let r=gt.get(e);if(r===void 0)return;gt.delete(e);let n=performance.now();if(Vt.push({name:e,startMs:r,endMs:n,bytes:t?.bytes,meta:t?.meta}),t?.bytes!==void 0)Te[e]=(Te[e]??0)+t.bytes;if(t?.meta)Object.assign(pt,t.meta)}function ee(e,t){if(Re)Te[e]=(Te[e]??0)+t}function m(e,t){if(Re)pt[e]=t}function Gr(){if(!Re)return;let e=yt();if(e>Me)Me=e;let t=process.cpuUsage(Hr),r=performance.now()-Wr;try{let a=process.memoryUsage();pt.memoryEnd={heapUsed:a.heapUsed,heapTotal:a.heapTotal,external:a.external,arrayBuffers:a.arrayBuffers,rss:a.rss}}catch{}let n={};for(let a of Vt){let o=(a.endMs??performance.now())-a.startMs;n[a.name]=(n[a.name]??0)+o}let i={wallMs:r,cpuUserMs:t.user/1e3,cpuSystemMs:t.system/1e3,peakRssBytes:Me,spans:n,bytes:{...Te},meta:{...pt}};if(Xe)clearInterval(Xe),Xe=void 0;let s=process.env.FAST_CACHE_METRICS_FILE;if(s)Mi(s,`${JSON.stringify(i)}
`,"utf8");re(`[metrics] wall=${r.toFixed(1)}ms cpu=${(i.cpuUserMs+i.cpuSystemMs).toFixed(1)}ms rss=${Math.round(Me/1048576)}MiB`);for(let[a,o]of Object.entries(n).sort((c,d)=>d[1]-c[1]))re(`[metrics] ${a}=${o.toFixed(1)}ms`);return i}var Re,Vt,Te,pt,gt,Wr,Hr,Me,Xe;var Z=de(()=>{we();Re=!!process.env.FAST_CACHE_METRICS_FILE||process.env.FAST_CACHE_METRICS==="1"||process.env.RUNNER_DEBUG==="1",Vt=[],Te={},pt={},gt=new Map,Wr=performance.now(),Hr=process.cpuUsage(),Me=yt()});var Vr="1.0",qr=10737418240,Jr="github.actions.results.api.v1.CacheService",kt="@actions/cache-6.2.0",jr=2,Xr=5e3,Zr="cache write denied:";var oe=()=>{};var be,ie,Se,Qe,J;var ue=de(()=>{be=class be extends Error{name="ValidationError"};ie=class ie extends Error{name="ReserveCacheError"};Se=class Se extends ie{name="CacheWriteDeniedError"};Qe=class Qe extends Error{name="FinalizeCacheError"};J=class J extends Error{name="HttpError";statusCode;constructor(e,t){super(e),this.statusCode=t}}});import{constants as qt,createGunzip as zo,createGzip as Oi,createZstdCompress as Qr,createZstdDecompress as Wo,zstdCompressSync as Ni}from"node:zlib";import{Transform as Fi}from"node:stream";import{spawn as Pi,spawnSync as Bi}from"node:child_process";import{availableParallelism as en,cpus as Di}from"node:os";function tn(e,t){if(e==="gzip")return Oi({level:Wi(t)});let r=process.env.FAST_CACHE_ZSTD_WORKERS,n=r!==void 0?Math.max(0,parseInt(r,10)||0):0,i=process.env.FAST_CACHE_ZSTD_JOB_SIZE,s=i!==void 0?Math.max(0,parseInt(i,10)||0):0,a={level:t??3};if(n>0){let o={[qt.ZSTD_c_nbWorkers]:n};if(s>0)o[qt.ZSTD_c_jobSize]=s;a.params=o}try{return Qr(a)}catch{return Qr({level:t??3})}}function Ii(){if(process.env.FAST_CACHE_ZSTD_PROCESS==="0")return!1;if(typeof Bun<"u"&&typeof Bun.which==="function")return Bun.which("zstd")!==null;try{return Bi("zstd",["--version"],{stdio:"ignore",timeout:5e3}).status===0}catch{return!1}}function jt(e){Jt=e&&e.enabled?e:null}function Xt(){let e=process.env.FAST_CACHE_ZSTD_LEVEL;if(e!==void 0){let t=parseInt(e,10);if(Number.isFinite(t))return Math.max(1,Math.min(22,t))}return Jt?.level??2}function Ui(){let e=typeof en==="function"?en():Di().length;if(process.platform==="darwin")return"0";return e>=3?String(e-1):"0"}function zi(){let e=process.env.FAST_CACHE_ZSTD_LONG;if(e===void 0||e==="")return[];let t=Number(e);if(!Number.isFinite(t)||t<=0||t>31)return[];return[`--long=${Math.floor(t)}`]}function Zt(e,t={}){if(e==="gzip"||!Ii())return null;let r=t.level??Xt(),n=t.threads??process.env.FAST_CACHE_ZSTD_THREADS;if(n===void 0)n=Jt?.threads==="all"?"0":Ui();return["-q",`-${r}`,`-T${n}`,...zi()]}function vt(e,t={}){let r=Zt(e,t);if(r)return new rn(r);let n=t.level??Xt();return tn(e,e==="gzip"?void 0:n)}function Wi(e){if(e===void 0)return 6;return Math.max(0,Math.min(9,e))}function Qt(e){return new Promise((t,r)=>{let n=!1,i=()=>{e.off("drain",a),e.off("error",o)},s=(c)=>{if(n)return;if(n=!0,i(),c)r(c);else t()},a=()=>s(),o=(c)=>s(c);if(e.once("drain",a),e.once("error",o),!e.writableNeedDrain){s();return}queueMicrotask(()=>{if(!e.writableNeedDrain)s()})})}async function*nn(e,t,r){if(t==="gzip"){yield*Ne(e,t,r,vt);return}let n=e[Symbol.asyncIterator](),i=[],s=0,a=!1,o=!1;try{while(s<Hi){let d=await n.next();if(d.done){a=!0;break}i.push(d.value),s+=d.value.byteLength}if(a){o=!0;let d=Buffer.concat(i);i.length=0;let l=Ni(d,{params:{[qt.ZSTD_c_compressionLevel]:Xt()}});if(r?.(d.byteLength),l.byteLength>0)yield l;return}async function*c(){for(let d=0;d<i.length;d++)yield i[d];i.length=0;for(;;){let d=await n.next();if(d.done){o=!0;return}yield d.value}}yield*Ne(c(),t,r,vt)}finally{if(!o)await n.return?.().catch(()=>{return})}}async function*Ne(e,t,r,n=tn){let i=n(t),s=67108864,a=[],o=0,c=!1,d,l,u=!1,h=!1,g;i.on("data",(f)=>{if(a.push(f),o+=f.byteLength,o>=67108864)c=!0;l?.()}),i.on("error",(f)=>{g=f,u=!0,c=!1,d?.(),d=void 0,l?.()}),i.on("end",()=>{if(!h&&!g)g=Error("compression stream ended before the input was fully written");u=!0,c=!1,d?.(),d=void 0,l?.()});let w=0,p=0,y=(async()=>{try{let f=e[Symbol.asyncIterator]();while(!0){let b=performance.now(),T=await f.next();if(w+=performance.now()-b,T.done)break;let v=T.value;r?.(v.byteLength);while(c)await new Promise((S)=>{d=S});let E=performance.now();if(!i.write(v))await Qt(i);p+=performance.now()-E}h=!0,i.end(),m("compressSourceWaitMs",w),m("compressWriteMs",p)}catch(f){i.destroy(f)}})();try{while(!0){while(a.length){let f=a.shift();if(o-=f.byteLength,c&&o<=33554432){c=!1;let b=d;d=void 0,b?.()}yield f}if(u)break;await new Promise((f)=>{l=f})}if(await y,g)throw g}finally{if(c=!1,d?.(),d=void 0,!u)i.destroy();await y.catch(()=>{return})}}var rn,Jt=null,Hi=3145728;var Fe=de(()=>{oe();Z();rn=class rn extends Fi{child;constructor(e){super(),this.child=Pi("zstd",e,{stdio:["pipe","pipe","ignore"]}),this.child.stdout.on("data",(t)=>{if(!this.push(t))this.child.stdout.pause()}),this.child.on("error",(t)=>this.destroy(t)),this.child.stdin.on("error",(t)=>this.destroy(t))}_read(){this.child.stdout?.resume()}_transform(e,t,r){if(this.child.stdin.write(e))r();else this.child.stdin.once("drain",()=>r())}_flush(e){this.child.stdin.end(),this.child.stdout.once("end",()=>e())}_destroy(e,t){try{this.child.kill("SIGTERM")}catch{}t(e)}}});function Et(e,t,r,n){if(n.length===0)return;e.write(n,t,r,"utf8")}function Pe(e,t,r,n){let i=8**(r-1)-1,s=n;if(s<0)s=0;else if(s>i)s=i;if(Number.isSafeInteger(s)){let o=s;for(let c=t+r-2;c>=t;c--)e[c]=48+o%8,o=Math.floor(o/8);e[t+r-1]=0;return}let a=s.toString(8).padStart(r-1,"0");e.write(a,t,r-1,"ascii"),e[t+r-1]=0}function Gi(e){let t=0;for(let r=0;r<148;r+=4)t+=e[r]+e[r+1]+e[r+2]+e[r+3];t+=256;for(let r=156;r<K;r+=4)t+=e[r]+e[r+1]+e[r+2]+e[r+3];return t}function Ki(e){let t=Gi(e);for(let r=153;r>=148;r--)e[r]=48+t%8,t=Math.floor(t/8);e[154]=0,e[155]=32}function tt(e,t){Et(t,0,100,e.name),Pe(t,100,8,e.mode&4095),Pe(t,108,8,e.uid),Pe(t,116,8,e.gid),Pe(t,124,12,e.size),Pe(t,136,12,Math.max(0,Math.floor(e.mtime))),t[156]=Yi(e.type),Et(t,157,100,e.linkname),t.write("ustar",257,6,"ascii"),t[263]=48,t[264]=48,Et(t,265,32,e.uname),Et(t,297,32,e.gname),Pe(t,329,8,e.devmajor),Pe(t,337,8,e.devminor),Ki(t)}function St(e){let t=Buffer.alloc(K);return tt(e,t),t}function Yi(e){switch(e){case"file":return 48;case"hardlink":return 49;case"symlink":return 50;case"char":return 51;case"block":return 52;case"dir":return 53;case"fifo":return 54;case"pax":return 120;case"globalPax":return 103;case"longname":return 76;case"longlink":return 75}}function We(e,t){let r=Buffer.byteLength(e)+Buffer.byteLength(t)+3;while(!0){let n=Buffer.byteLength(String(r))+Buffer.byteLength(e)+Buffer.byteLength(t)+3;if(n===r)break;r=n}return Buffer.from(`${r} ${e}=${t}
`,"utf8")}function rt(e){return Buffer.byteLength(e.name)>100||Buffer.byteLength(e.linkname)>100||e.size>8589934591||e.mtime<0||e.mtime>8589934591||e.uid>2097151||e.gid>2097151}function Ce(e,t={}){if(!rt(e))return{preamble:[],header:St(e)};let r=[];if(Buffer.byteLength(e.name)>100)r.push(We("path",e.name));if(e.linkname.length>0&&Buffer.byteLength(e.linkname)>100)r.push(We("linkpath",e.linkname));if(e.size>8589934591)r.push(We("size",String(e.size)));if(e.mtime<0||e.mtime>8589934591)r.push(We("mtime",String(e.mtime)));if(e.uid>2097151)r.push(We("uid",String(e.uid)));if(e.gid>2097151)r.push(We("gid",String(e.gid)));if(r.length===0)return{preamble:[],header:St(e)};let n={...e},i=[];if(r.length>0){let s=Buffer.concat(r),o={name:`PaxHeaders/${(t.paxPrefix??"entry").slice(0,80)}`,mode:420,uid:e.uid,gid:e.gid,size:s.length,mtime:e.mtime,type:"pax",linkname:"",uname:e.uname,gname:e.gname,devmajor:0,devminor:0};i.push(St(o),s);let c=s.length%K;if(c)i.push(Buffer.alloc(K-c));if(n.name=e.name.slice(0,100),n.linkname=e.linkname.slice(0,100),n.size>8589934591)n.size=0;if(n.mtime<0)n.mtime=0;if(n.uid>2097151)n.uid=0;if(n.gid>2097151)n.gid=0}return{preamble:i,header:St(n)}}var K=512,qo,Jo,_e;var nt=de(()=>{ue();qo=20*K,Jo=Buffer.alloc(K);_e=Buffer.alloc(K*2)});var ln=`// Native directory walker for the save path.
//
// The walker is depth first and returns children in the same order as the JS
// fallback (sorted by JS string order). It keeps one directory descriptor per
// open level and resolves children with openat/fstatat, so no absolute path is
// looked up again per entry.
//
// Linux x86-64 is the production target. There the file is compiled in memory
// by Bun's bundled TCC and no system development headers are required: libc
// entry points and the kernel structures used below are declared locally. On
// other POSIX hosts the same state machine compiles with the system headers;
// that path exists so the traversal and record protocol can be tested
// everywhere, and is only selected when explicitly requested.
//
// Record layout, little-endian, mirrored by nativeWalk.ts:
//   u8 kind, u8 flags, u16 reserved, u32 nameLen,
//   u32 mode, u32 uid, u32 gid, u32 nlink, u32 linkLen,
//   u32 sizeLo, u32 sizeHi, u32 inoLo, u32 inoHi,
//   u32 devLo, u32 devHi, u32 mtimeLo, u32 mtimeHi, u32 reserved,
//   name NUL, link NUL
// kind: 0 directory, 1 regular file, 2 symlink, 3 other, 255 error.
// An error record stores the errno in the mode field and the path in name.

#ifndef _GNU_SOURCE
#define _GNU_SOURCE
#endif

#if defined(__linux__) && defined(__x86_64__)
// x86-64 Linux ABI constants and libc entry points, declared locally because
// the runtime image may have no development headers.
extern void *malloc(unsigned long);
extern void *realloc(void *, unsigned long);
extern void free(void *);
extern int open(const char *, int, ...);
extern int openat(int, const char *, int, ...);
extern int close(int);
extern int fstatat(int, const char *, void *, int);
extern int fstat(int, void *);
extern void *memcpy(void *, const void *, unsigned long);
extern void *memset(void *, int, unsigned long);
extern long readlinkat(int, const char *, char *, unsigned long);
extern long syscall(long, ...);
extern int *__errno_location(void);
extern void qsort(void *, unsigned long, unsigned long, int (*)(const void *, const void *));
extern int clock_gettime(int, void *);
extern long read(int, void *, unsigned long);
#define AT_FDCWD (-100)
#define AT_SYMLINK_NOFOLLOW 0x100
#define O_RDONLY 0
#define O_DIRECTORY 0x10000
#define O_CLOEXEC 0x80000
#define O_NOFOLLOW 0x20000
#define O_NONBLOCK 0x800
#define EINTR 4
#define ENOENT 2
#define EINVAL 22
#define ENOMEM 12
#define EACCES 13
#define ENOTDIR 20
#define EMFILE 24
#define ENFILE 23
#define ENAMETOOLONG 36
#define ELOOP 40
#define ENOBUFS 105
#define ENOSYS 38
#define EIO 5
#define DT_UNKNOWN 0
#define DT_DIR 4
#define DT_REG 8
#define DT_LNK 10
#define lastError() (*__errno_location())
#else
#include <dirent.h>
#include <errno.h>
#include <fcntl.h>
#include <stdlib.h>
#include <string.h>
#include <sys/stat.h>
#include <time.h>
#include <unistd.h>
#define lastError() (errno)
#endif

enum {
    RECORD_HEADER = 64,
    KIND_DIR = 0,
    KIND_FILE = 1,
    KIND_LINK = 2,
    KIND_OTHER = 3,
    KIND_ERROR = 255,
#if defined(__aarch64__)
    SYS_GETDENTS64 = 61,
#else
    SYS_GETDENTS64 = 217,
#endif
    MAX_RECORDS = 1024,
    MAX_SLOTS = 4,
    MAX_LINK = 65536,
    READ_WINDOW = 64,
    // walkCounter indices. Timing counters are nanoseconds; the rest are calls.
    COUNTER_GETDENTS_NS = 0,
    COUNTER_STAT_NS = 1,
    COUNTER_SORT_NS = 2,
    COUNTER_PATH_NS = 3,
    COUNTER_OPEN_NS = 4,
    COUNTER_READLINK_NS = 5,
    COUNTER_GETDENTS_CALLS = 6,
    COUNTER_STAT_CALLS = 7,
    COUNTER_OPEN_CALLS = 8,
    COUNTER_CLOSE_CALLS = 9,
    COUNTER_READLINK_CALLS = 10,
    COUNTER_RECORDS = 11,
    COUNTER_READ_NS = 12,
    COUNTER_READ_WAIT_NS = 13,
    COUNTER_READ_CALLS = 14,
    COUNTER_READ_BYTES = 15,
    COUNTER_ENCODE_NS = 16,
    COUNTER_SUMMARY_ENTRIES = 17,
    COUNTER_SUMMARY_FILES = 18,
    COUNTER_SUMMARY_DIRS = 19,
    COUNTER_SUMMARY_SYMLINKS = 20,
    COUNTER_SUMMARY_HARDLINKS = 21,
    COUNTER_SUMMARY_BYTES = 22,
    COUNTER_FSTAT_NS = 23,
    COUNTER_FSTAT_CALLS = 24,
    COUNTER_PAX = 25,
    COUNTER_PAX_BYTES = 26,
    COUNTER_COUNT = 27
};

#define S_IFMT_ 0170000
#define S_IFDIR_ 0040000
#define S_IFREG_ 0100000
#define S_IFLNK_ 0120000

typedef struct {
    unsigned mode;
    unsigned uid;
    unsigned gid;
    unsigned long long nlink;
    unsigned long long ino;
    unsigned long long dev;
    unsigned long long size;
    long long mtime;
} EntryStat;

typedef struct {
    int fd;
    int loaded;
    unsigned parentLen;
    unsigned count;
    unsigned index;
    char *blob;
    char **names;
} Frame;

// One entry waiting to be written to the caller's buffer, in walk order.
typedef struct {
    char *path;
    unsigned pathCap;
    EntryStat info;
    char *link;
    unsigned linkCap;
    unsigned linkLen;
    int error;
    int fd;
    int headerWritten;
    unsigned long long remaining;
    unsigned long long padding;
    unsigned reason;
} Pending;

typedef struct {
    unsigned long long dev;
    unsigned long long ino;
    char *name;
} InodeName;

typedef struct {
    Frame *frames;
    unsigned depth;
    unsigned capacity;
    char *path;
    unsigned pathLen;
    unsigned pathCap;
    EntryStat rootStat;
    int rootPending;
    int pendingError;
    char *pendingPath;
    int timing;
    unsigned long long counters[COUNTER_COUNT];
    Pending *pending;
    unsigned pendingHead;
    unsigned pendingTail;
    int encode;
    char *workspace;
    unsigned workspaceLen;
    char *nameBuf;
    unsigned nameCap;
    InodeName *inodes;
    unsigned inodeCapacity;
    unsigned inodeCount;
    int deferHardlinks;
} Walker;

static Walker *walkers[MAX_SLOTS];

static int releaseFrameFd(Walker *walker, unsigned exclude);
static unsigned makeName(Walker *walker, const char *absolute, int directory);

#if defined(__linux__) && defined(__x86_64__)
// x86-64 Linux stat layout written by fstatat. Field offsets are part of the
// kernel ABI; only the fields used by the save path are named.
typedef struct {
    unsigned long long dev;      // 0
    unsigned long long ino;      // 8
    unsigned long long nlink;    // 16
    unsigned mode;               // 24
    unsigned uid;                // 28
    unsigned gid;                // 32
    unsigned pad0;               // 36
    unsigned long long rdev;     // 40
    long long size;              // 48
    long long blksize;           // 56
    long long blocks;            // 64
    long long atimeSec;          // 72
    long long atimeNsec;         // 80
    long long mtimeSec;          // 88
    long long mtimeNsec;         // 96
    long long ctimeSec;          // 104
    long long ctimeNsec;         // 112
    long long reserved[3];       // 120
} LinuxStat;
#endif

#if defined(__linux__) && (defined(__x86_64__) || defined(__aarch64__))
// linux_dirent64 is the same kernel ABI on x86-64 and arm64.
typedef struct {
    unsigned long long ino;
    long long off;
    unsigned short reclen;
    unsigned char type;
    char name[];
} LinuxDirent;
#endif

static unsigned strLen(const char *text) {
    unsigned length = 0;
    while (text[length]) length++;
    return length;
}

// Nanosecond clock for the optional walk breakdown. Timing is off unless the
// caller asks for it, so production walks pay no clock calls.
static unsigned long long nowNs(void) {
#if defined(__linux__) && defined(__x86_64__)
    struct {
        long seconds;
        long nanoseconds;
    } stamp;
    clock_gettime(1, &stamp); // CLOCK_MONOTONIC
    return (unsigned long long)stamp.seconds * 1000000000ULL + (unsigned long long)stamp.nanoseconds;
#else
    struct timespec stamp;
    clock_gettime(CLOCK_MONOTONIC, &stamp);
    return (unsigned long long)stamp.tv_sec * 1000000000ULL + (unsigned long long)stamp.tv_nsec;
#endif
}

static unsigned long long timeStart(Walker *walker) {
    return walker->timing ? nowNs() : 0;
}

static void timeAdd(Walker *walker, int counter, unsigned long long start) {
    if (walker->timing) walker->counters[counter] += nowNs() - start;
}

static char *dupString(const char *text) {
    unsigned length = strLen(text);
    char *copy = malloc(length + 1);
    if (!copy) return 0;
    memcpy(copy, text, length + 1);
    return copy;
}

static int skipError(int error) {
    return error == ENOENT || error == ENOTDIR || error == EACCES || error == ELOOP;
}

static int statEntry(int dirfd, const char *name, EntryStat *out) {
#if defined(__linux__) && defined(__x86_64__)
    LinuxStat info;
    if (fstatat(dirfd, name, &info, AT_SYMLINK_NOFOLLOW)) return -lastError();
    out->mode = info.mode;
    out->uid = info.uid;
    out->gid = info.gid;
    out->nlink = info.nlink;
    out->ino = info.ino;
    out->dev = info.dev;
    out->size = (unsigned long long)info.size;
    out->mtime = info.mtimeSec;
#else
    struct stat info;
    if (fstatat(dirfd, name, &info, AT_SYMLINK_NOFOLLOW)) return -errno;
    out->mode = (unsigned)info.st_mode;
    out->uid = (unsigned)info.st_uid;
    out->gid = (unsigned)info.st_gid;
    out->nlink = (unsigned long long)info.st_nlink;
    out->ino = (unsigned long long)info.st_ino;
    out->dev = (unsigned long long)info.st_dev;
    out->size = (unsigned long long)info.st_size;
    out->mtime = (long long)info.st_mtime;
#endif
    return 0;
}

static int isDir(unsigned mode) { return (mode & S_IFMT_) == S_IFDIR_; }
static int isFile(unsigned mode) { return (mode & S_IFMT_) == S_IFREG_; }
static int isLink(unsigned mode) { return (mode & S_IFMT_) == S_IFLNK_; }

static int openDirectory(const char *path) {
    return open(path, O_RDONLY | O_DIRECTORY | O_CLOEXEC);
}

static int openChildDirectory(int parent, const char *name) {
    return openat(parent, name, O_RDONLY | O_DIRECTORY | O_CLOEXEC | O_NOFOLLOW);
}

static int appendPath(Walker *walker, const char *name) {
    unsigned nameLen = strLen(name);
    int slash = !(walker->pathLen == 1 && walker->path[0] == '/');
    unsigned long need = (unsigned long)walker->pathLen + (slash ? 1 : 0) + nameLen + 1;
    if (need > walker->pathCap) {
        unsigned long cap = walker->pathCap ? walker->pathCap : 256;
        while (cap < need) cap *= 2;
        char *grown = realloc(walker->path, cap);
        if (!grown) return -1;
        walker->path = grown;
        walker->pathCap = (unsigned)cap;
    }
    unsigned at = walker->pathLen;
    if (slash) walker->path[at++] = '/';
    for (unsigned i = 0; i < nameLen; i++) walker->path[at++] = name[i];
    walker->path[at] = 0;
    walker->pathLen = at;
    return 0;
}

static void restorePath(Walker *walker, unsigned length) {
    walker->pathLen = length;
    walker->path[length] = 0;
}

static int appendBlob(char **blob, unsigned *length, unsigned *capacity, unsigned char type, const char *name) {
    unsigned nameLen = strLen(name) + 2;
    if (*length + nameLen > *capacity) {
        unsigned cap = *capacity ? *capacity : 4096;
        while (cap < *length + nameLen) cap *= 2;
        char *grown = realloc(*blob, cap);
        if (!grown) return -1;
        *blob = grown;
        *capacity = cap;
    }
    (*blob)[(*length)++] = (char)type;
    memcpy(*blob + *length, name, nameLen - 1);
    *length += nameLen - 1;
    return 0;
}

// JS receives directory names as UTF-8 decoded strings, so a name that is not
// valid UTF-8 cannot be addressed again from JS. The JS fallback lists it and
// then fails to lstat the replacement-character path; skip it up front so the
// native walk has the same effective entry set.
static int validUtf8(const char *text) {
    const unsigned char *p = (const unsigned char *)text;
    while (*p) {
        unsigned first = *p++;
        if (first < 0x80) continue;
        unsigned count;
        unsigned code;
        unsigned minimum;
        if ((first & 0xE0) == 0xC0) {
            count = 1;
            code = first & 0x1F;
            minimum = 0x80;
        } else if ((first & 0xF0) == 0xE0) {
            count = 2;
            code = first & 0x0F;
            minimum = 0x800;
        } else if ((first & 0xF8) == 0xF0) {
            count = 3;
            code = first & 0x07;
            minimum = 0x10000;
        } else {
            return 0;
        }
        for (unsigned i = 0; i < count; i++) {
            if ((*p & 0xC0) != 0x80) return 0;
            code = (code << 6) | (*p++ & 0x3F);
        }
        if (code < minimum || code > 0x10FFFF || (code >= 0xD800 && code <= 0xDFFF)) {
            return 0;
        }
    }
    return 1;
}

// Collect NUL-terminated child names, excluding "." and "..".
static int collectNames(Walker *walker, int fd, char **outBlob, unsigned *outCount) {
    char *blob = 0;
    unsigned length = 0;
    unsigned capacity = 0;
    unsigned count = 0;
#if defined(__linux__) && (defined(__x86_64__) || defined(__aarch64__))
    char buffer[64 * 1024];
    for (;;) {
        unsigned long long started = timeStart(walker);
        long bytes = syscall(SYS_GETDENTS64, fd, buffer, (unsigned long)sizeof(buffer));
        timeAdd(walker, COUNTER_GETDENTS_NS, started);
        if (walker->timing) walker->counters[COUNTER_GETDENTS_CALLS]++;
        if (bytes < 0) {
            int error = lastError();
            if (error == EINTR) continue;
            free(blob);
            return -error;
        }
        if (bytes == 0) break;
        long at = 0;
        while (at < bytes) {
            LinuxDirent *entry = (LinuxDirent *)(buffer + at);
            at += entry->reclen;
            if (entry->name[0] == '.' &&
                (entry->name[1] == 0 || (entry->name[1] == '.' && entry->name[2] == 0))) {
                continue;
            }
            if (!validUtf8(entry->name)) continue;
            if (appendBlob(&blob, &length, &capacity, entry->type, entry->name) < 0) {
                free(blob);
                return -ENOMEM;
            }
            count++;
        }
    }
#else
    unsigned long long started = timeStart(walker);
    if (walker->timing) walker->counters[COUNTER_GETDENTS_CALLS]++;
    int copy = dup(fd);
    if (copy < 0) {
        int error = errno;
        if ((error == EMFILE || error == ENFILE) &&
            releaseFrameFd(walker, walker->depth - 1)) {
            copy = dup(fd);
        }
        if (copy < 0) return -errno;
    }
    DIR *dir = fdopendir(copy);
    if (!dir) {
        close(copy);
        return -errno;
    }
    struct dirent *entry;
    while ((entry = readdir(dir))) {
        if (!strcmp(entry->d_name, ".") || !strcmp(entry->d_name, "..")) continue;
        if (!validUtf8(entry->d_name)) continue;
        if (appendBlob(&blob, &length, &capacity, entry->d_type, entry->d_name) < 0) {
            closedir(dir);
            free(blob);
            return -ENOMEM;
        }
        count++;
    }
    closedir(dir);
    timeAdd(walker, COUNTER_GETDENTS_NS, started);
#endif
    *outBlob = blob;
    *outCount = count;
    return 0;
}

// Decode one UTF-8 code point to a UTF-16 code unit. Invalid sequences become
// U+FFFD, matching the replacement characters JS produces when it decodes the
// same directory entry. A supplementary code point leaves its low surrogate
// pending for the next call.
static unsigned nextUnit(const unsigned char **cursor, unsigned *pendingLow) {
    if (*pendingLow) {
        unsigned unit = *pendingLow;
        *pendingLow = 0;
        return unit;
    }
    const unsigned char *p = *cursor;
    unsigned first = *p;
    unsigned code;
    if (first < 0x80) {
        p++;
        code = first;
    } else if ((first & 0xE0) == 0xC0) {
        if ((p[1] & 0xC0) != 0x80) {
            p++;
            code = 0xFFFD;
        } else {
            code = ((first & 0x1F) << 6) | (p[1] & 0x3F);
            p += 2;
            if (code < 0x80) code = 0xFFFD;
        }
    } else if ((first & 0xF0) == 0xE0) {
        if ((p[1] & 0xC0) != 0x80) {
            p++;
            code = 0xFFFD;
        } else if ((p[2] & 0xC0) != 0x80) {
            p += 2;
            code = 0xFFFD;
        } else {
            code = ((first & 0x0F) << 12) | ((p[1] & 0x3F) << 6) | (p[2] & 0x3F);
            p += 3;
            if (code < 0x800 || (code >= 0xD800 && code <= 0xDFFF)) code = 0xFFFD;
        }
    } else if ((first & 0xF8) == 0xF0) {
        if ((p[1] & 0xC0) != 0x80) {
            p++;
            code = 0xFFFD;
        } else if ((p[2] & 0xC0) != 0x80) {
            p += 2;
            code = 0xFFFD;
        } else if ((p[3] & 0xC0) != 0x80) {
            p += 3;
            code = 0xFFFD;
        } else {
            code = ((first & 0x07) << 18) | ((p[1] & 0x3F) << 12) |
                ((p[2] & 0x3F) << 6) | (p[3] & 0x3F);
            p += 4;
            if (code < 0x10000 || code > 0x10FFFF) code = 0xFFFD;
        }
    } else {
        p++;
        code = 0xFFFD;
    }
    if (code > 0xFFFF) {
        code -= 0x10000;
        *pendingLow = 0xDC00 + (code & 0x3FF);
        code = 0xD800 + (code >> 10);
    }
    *cursor = p;
    return code;
}

// JS Array#sort compares UTF-16 code units, not UTF-8 bytes. ASCII prefixes
// compare identically as bytes, and almost every path here is ASCII, so skip
// the decoder until the first differing or non-ASCII byte.
static int compareNames(const void *left, const void *right) {
    const unsigned char *a = (const unsigned char *)*(const char *const *)left;
    const unsigned char *b = (const unsigned char *)*(const char *const *)right;
    while (*a == *b && *a && *a < 0x80) {
        a++;
        b++;
    }
    if (*a < 0x80 && *b < 0x80) {
        return *a < *b ? -1 : *a > *b ? 1 : 0;
    }
    unsigned pendingA = 0;
    unsigned pendingB = 0;
    for (;;) {
        unsigned unitA = nextUnit(&a, &pendingA);
        unsigned unitB = nextUnit(&b, &pendingB);
        if (unitA != unitB) return unitA < unitB ? -1 : 1;
        if (!unitA) return 0;
    }
}

static void popFrame(Walker *walker) {
    Frame *frame = &walker->frames[--walker->depth];
    if (frame->fd >= 0) {
        close(frame->fd);
        if (walker->timing) walker->counters[COUNTER_CLOSE_CALLS]++;
    }
    free(frame->blob);
    free(frame->names);
    frame->fd = -1;
    frame->blob = 0;
    frame->names = 0;
    frame->count = 0;
    frame->index = 0;
    restorePath(walker, frame->parentLen);
}

static int pushFrame(Walker *walker, int fd, unsigned parentLen) {
    if (walker->depth == walker->capacity) {
        unsigned capacity = walker->capacity ? walker->capacity * 2 : 16;
        Frame *grown = realloc(walker->frames, capacity * sizeof(Frame));
        if (!grown) return -1;
        walker->frames = grown;
        walker->capacity = capacity;
    }
    Frame *frame = &walker->frames[walker->depth++];
    frame->fd = fd;
    frame->loaded = 0;
    frame->parentLen = parentLen;
    frame->count = 0;
    frame->index = 0;
    frame->blob = 0;
    frame->names = 0;
    return 0;
}

// Read and sort one directory. Errors on entries that the JS fallback skips
// are dropped; other errors surface as one error record after the children
// already returned.
static int loadFrame(Walker *walker, Frame *frame) {
    frame->loaded = 1;
    char *blob = 0;
    unsigned count = 0;
    int status = collectNames(walker, frame->fd, &blob, &count);
    if (status < 0) {
        int error = -status;
        if (!skipError(error)) {
            walker->pendingError = error;
            walker->pendingPath = dupString(walker->path);
        }
        return status == -ENOMEM ? -1 : 0;
    }
    char **names = 0;
    if (count) {
        names = malloc((unsigned long)count * sizeof(char *));
        if (!names) {
            free(blob);
            return -1;
        }
        char *at = blob;
        for (unsigned i = 0; i < count; i++) {
            names[i] = at + 1;
            at += strLen(at + 1) + 2;
        }
        unsigned long long started = timeStart(walker);
        qsort(names, count, sizeof(char *), compareNames);
        timeAdd(walker, COUNTER_SORT_NS, started);
    }
    frame->blob = blob;
    frame->names = names;
    frame->count = count;
    return 0;
}

static int readLink(int dirfd, const char *name, unsigned long long hint, char **out, unsigned *outLen) {
    unsigned long capacity = hint > 0 ? (unsigned long)hint + 1 : 256;
    if (capacity < 256) capacity = 256;
    if (capacity > MAX_LINK) capacity = MAX_LINK;
    for (;;) {
        char *buffer = malloc(capacity + 1);
        if (!buffer) return -ENOMEM;
        long length = readlinkat(dirfd, name, buffer, capacity);
        if (length < 0) {
            int error = lastError();
            free(buffer);
            return -error;
        }
        if ((unsigned long)length < capacity) {
            buffer[length] = 0;
            *out = buffer;
            *outLen = (unsigned)length;
            return 0;
        }
        free(buffer);
        if (capacity >= MAX_LINK) return -ENAMETOOLONG;
        capacity *= 2;
        if (capacity > MAX_LINK) capacity = MAX_LINK;
    }
}

static void put32(char *out, unsigned value) {
    out[0] = (char)(value & 0xff);
    out[1] = (char)((value >> 8) & 0xff);
    out[2] = (char)((value >> 16) & 0xff);
    out[3] = (char)((value >> 24) & 0xff);
}

static void put64(char *out, unsigned long long value) {
    put32(out, (unsigned)value);
    put32(out + 4, (unsigned)(value >> 32));
}

static int emitEntry(
    char *out,
    int capacity,
    const char *path,
    const EntryStat *info,
    const char *link,
    unsigned linkLen
) {
    unsigned pathLen = strLen(path);
    unsigned long long need = (unsigned long long)RECORD_HEADER + pathLen + 1 + linkLen + 1;
    if (need > (unsigned)capacity) return -ENOBUFS;
    unsigned kind = isDir(info->mode) ? KIND_DIR : isFile(info->mode) ? KIND_FILE :
        isLink(info->mode) ? KIND_LINK : KIND_OTHER;
    out[0] = (char)kind;
    out[1] = 0;
    out[2] = 0;
    out[3] = 0;
    put32(out + 4, pathLen);
    put32(out + 8, info->mode);
    put32(out + 12, info->uid);
    put32(out + 16, info->gid);
    put32(out + 20, (unsigned)info->nlink);
    put32(out + 24, linkLen);
    put64(out + 28, info->size);
    put64(out + 36, info->ino);
    put64(out + 44, info->dev);
    put32(out + 52, (unsigned)info->mtime);
    put32(out + 56, (unsigned)((unsigned long long)info->mtime >> 32));
    put32(out + 60, 0);
    char *at = out + RECORD_HEADER;
    memcpy(at, path, pathLen);
    at += pathLen;
    *at++ = 0;
    memcpy(at, link, linkLen);
    at += linkLen;
    *at++ = 0;
    return (int)need;
}

static int emitError(char *out, int capacity, const char *path, int error) {
    unsigned pathLen = strLen(path);
    unsigned long long need = (unsigned long long)RECORD_HEADER + pathLen + 2;
    if (need > (unsigned)capacity) return -ENOBUFS;
    out[0] = (char)KIND_ERROR;
    out[1] = 0;
    out[2] = 0;
    out[3] = 0;
    put32(out + 4, pathLen);
    put32(out + 8, (unsigned)error);
    put32(out + 12, 0);
    put32(out + 16, 0);
    put32(out + 20, 0);
    put32(out + 24, 0);
    put64(out + 28, 0);
    put64(out + 36, 0);
    put64(out + 44, 0);
    put32(out + 52, 0);
    put32(out + 56, 0);
    put32(out + 60, 0);
    char *at = out + RECORD_HEADER;
    memcpy(at, path, pathLen);
    at += pathLen;
    *at++ = 0;
    *at++ = 0;
    return (int)need;
}

static Walker *getWalker(int handle) {
    if (handle < 0 || handle >= MAX_SLOTS) return 0;
    return walkers[handle];
}

static unsigned long long inodeHash(unsigned long long dev, unsigned long long ino) {
    unsigned long long value = dev * 0x9e3779b97f4a7c15ULL ^ ino;
    value ^= value >> 33;
    value *= 0xff51afd7ed558ccdULL;
    value ^= value >> 33;
    return value;
}

static const char *inodeLookup(Walker *walker, unsigned long long dev, unsigned long long ino) {
    if (!walker->inodeCapacity) return 0;
    unsigned mask = walker->inodeCapacity - 1;
    unsigned index = (unsigned)inodeHash(dev, ino) & mask;
    for (;;) {
        InodeName *entry = &walker->inodes[index];
        if (!entry->name) return 0;
        if (entry->dev == dev && entry->ino == ino) return entry->name;
        index = (index + 1) & mask;
    }
}

static int inodeGrow(Walker *walker) {
    unsigned nextCapacity = walker->inodeCapacity ? walker->inodeCapacity * 2 : 1024;
    InodeName *next = malloc((unsigned long)nextCapacity * sizeof(InodeName));
    if (!next) return -1;
    memset(next, 0, (unsigned long)nextCapacity * sizeof(InodeName));
    if (walker->inodes) {
        unsigned mask = nextCapacity - 1;
        for (unsigned i = 0; i < walker->inodeCapacity; i++) {
            InodeName *entry = &walker->inodes[i];
            if (!entry->name) continue;
            unsigned index = (unsigned)inodeHash(entry->dev, entry->ino) & mask;
            while (next[index].name) index = (index + 1) & mask;
            next[index] = *entry;
        }
        free(walker->inodes);
    }
    walker->inodes = next;
    walker->inodeCapacity = nextCapacity;
    return 0;
}

static int inodeInsert(Walker *walker, unsigned long long dev, unsigned long long ino, const char *name) {
    if (walker->inodeCount * 10 >= walker->inodeCapacity * 7) {
        if (inodeGrow(walker) < 0) return -1;
    }
    unsigned mask = walker->inodeCapacity - 1;
    unsigned index = (unsigned)inodeHash(dev, ino) & mask;
    while (walker->inodes[index].name) {
        if (walker->inodes[index].dev == dev && walker->inodes[index].ino == ino) return 1;
        index = (index + 1) & mask;
    }
    char *copy = dupString(name);
    if (!copy) return -1;
    walker->inodes[index].dev = dev;
    walker->inodes[index].ino = ino;
    walker->inodes[index].name = copy;
    walker->inodeCount++;
    return 0;
}

static void destroyWalker(Walker *walker) {
    if (walker->inodes) {
        for (unsigned i = 0; i < walker->inodeCapacity; i++) {
            free(walker->inodes[i].name);
        }
        free(walker->inodes);
    }
    if (walker->pending) {
        for (unsigned i = 0; i < READ_WINDOW; i++) {
            Pending *entry = &walker->pending[i];
            if (entry->fd >= 0) close(entry->fd);
            free(entry->path);
            free(entry->link);
        }
        free(walker->pending);
    }
    for (unsigned i = 0; i < walker->depth; i++) {
        Frame *frame = &walker->frames[i];
        if (frame->fd >= 0) close(frame->fd);
        free(frame->blob);
        free(frame->names);
    }
    free(walker->frames);
    free(walker->path);
    free(walker->pendingPath);
    free(walker->workspace);
    free(walker->nameBuf);
    free(walker);
}

int walkOpen(const char *root, int flags) {
    int slot = -1;
    for (int i = 0; i < MAX_SLOTS; i++) {
        if (!walkers[i]) {
            slot = i;
            break;
        }
    }
    if (slot < 0) return -EMFILE;
    Walker *walker = malloc(sizeof(Walker));
    if (!walker) return -ENOMEM;
    walker->frames = 0;
    walker->depth = 0;
    walker->capacity = 0;
    walker->path = 0;
    walker->pathLen = 0;
    walker->pathCap = 0;
    walker->rootPending = 0;
    walker->pendingError = 0;
    walker->pendingPath = 0;
    walker->timing = flags & 1;
    walker->pending = 0;
    walker->pendingHead = 0;
    walker->pendingTail = 0;
    walker->encode = (flags >> 1) & 1;
    walker->workspace = 0;
    walker->workspaceLen = 0;
    walker->nameBuf = 0;
    walker->nameCap = 0;
    walker->inodes = 0;
    walker->inodeCapacity = 0;
    walker->inodeCount = 0;
    walker->deferHardlinks = (flags >> 2) & 1;
    for (int i = 0; i < COUNTER_COUNT; i++) walker->counters[i] = 0;


    walker->pending = malloc(READ_WINDOW * sizeof(Pending));
    if (!walker->pending) {
        free(walker);
        return -ENOMEM;
    }
    for (unsigned i = 0; i < READ_WINDOW; i++) {
        Pending *entry = &walker->pending[i];
        entry->path = 0;
        entry->pathCap = 0;
        entry->link = 0;
        entry->linkCap = 0;
        entry->linkLen = 0;
        entry->fd = -1;
    }

    unsigned length = strLen(root);
    while (length > 1 && root[length - 1] == '/') length--;
    walker->path = malloc(length + 1);
    if (!walker->path) {
        destroyWalker(walker);
        return -ENOMEM;
    }
    for (unsigned i = 0; i < length; i++) walker->path[i] = root[i];
    walker->path[length] = 0;
    walker->pathLen = length;
    walker->pathCap = length + 1;

    unsigned long long started = timeStart(walker);
    int status = statEntry(AT_FDCWD, walker->path, &walker->rootStat);
    timeAdd(walker, COUNTER_STAT_NS, started);
    if (walker->timing) walker->counters[COUNTER_STAT_CALLS]++;
    if (status < 0) {
        destroyWalker(walker);
        return status;
    }
    walker->rootPending = 1;
    if (isDir(walker->rootStat.mode)) {
        started = timeStart(walker);
        int fd = openDirectory(walker->path);
        timeAdd(walker, COUNTER_OPEN_NS, started);
        if (walker->timing) walker->counters[COUNTER_OPEN_CALLS]++;
        if (fd >= 0) {
            if (pushFrame(walker, fd, walker->pathLen) < 0) {
                close(fd);
                destroyWalker(walker);
                return -ENOMEM;
            }
        } else {
            int error = lastError();
            if (!skipError(error)) {
                walker->pendingError = error;
                walker->pendingPath = dupString(walker->path);
            }
        }
    }
    walkers[slot] = walker;
    return slot;
}

static int releaseFrameFd(Walker *walker, unsigned exclude) {
    for (unsigned i = 0; i < walker->depth; i++) {
        if (i == exclude) continue;
        Frame *candidate = &walker->frames[i];
        if (candidate->fd >= 0 && candidate->loaded) {
            close(candidate->fd);
            if (walker->timing) walker->counters[COUNTER_CLOSE_CALLS]++;
            candidate->fd = -1;
            return 1;
        }
    }
    return 0;
}

static int ensureFrameFd(Walker *walker, Frame *frame) {
    if (frame->fd >= 0) return 0;
    unsigned self = walker->depth - 1;
    for (;;) {
        unsigned long long started = timeStart(walker);
        int fd = openDirectory(walker->path);
        timeAdd(walker, COUNTER_OPEN_NS, started);
        if (walker->timing) walker->counters[COUNTER_OPEN_CALLS]++;
        if (fd >= 0) {
            frame->fd = fd;
            return 0;
        }
        int error = lastError();
        if ((error != EMFILE && error != ENFILE) || !releaseFrameFd(walker, self)) {
            return -error;
        }
    }
}

static int openChildWithFallback(Walker *walker, int parent, const char *name) {
    unsigned self = walker->depth - 1;
    for (;;) {
        unsigned long long started = timeStart(walker);
        int fd = openChildDirectory(parent, name);
        timeAdd(walker, COUNTER_OPEN_NS, started);
        if (walker->timing) walker->counters[COUNTER_OPEN_CALLS]++;
        if (fd >= 0) return fd;
        int error = lastError();
        if ((error != EMFILE && error != ENFILE) || !releaseFrameFd(walker, self)) {
            return fd;
        }
    }
}

static int walkerHasMore(Walker *walker) {
    return walker->rootPending || walker->pendingError || walker->depth > 0;
}

static int pendingRoom(Walker *walker) {
    return walker->pendingTail - walker->pendingHead < READ_WINDOW;
}

static int copyString(char **target, unsigned *capacity, const char *source, unsigned length) {
    if (length + 1 > *capacity) {
        unsigned cap = *capacity ? *capacity : 64;
        while (cap < length + 1) cap *= 2;
        char *grown = realloc(*target, cap);
        if (!grown) return -1;
        *target = grown;
        *capacity = cap;
    }
    memcpy(*target, source, length);
    (*target)[length] = 0;
    return 0;
}

static Pending *pendingPush(Walker *walker) {
    Pending *slot = &walker->pending[walker->pendingTail % READ_WINDOW];
    slot->error = 0;
    slot->fd = -1;
    slot->linkLen = 0;
    slot->headerWritten = 0;
    slot->remaining = 0;
    slot->padding = 0;
    slot->reason = 0;
    return slot;
}

static void pendingPublish(Walker *walker, int submitted) {
    (void)submitted;
    walker->pendingTail++;
}

static int pushEntry(
    Walker *walker,
    const char *path,
    unsigned pathLen,
    const EntryStat *info,
    const char *link,
    unsigned linkLen,
    int error,
    int dirfd,
    const char *openName,
    int openedFd
) {
    (void)dirfd;
    (void)openName;
    Pending *slot = pendingPush(walker);
    if (copyString(&slot->path, &slot->pathCap, path, pathLen) < 0) return -1;
    slot->info = *info;
    slot->error = error;
    if (link && linkLen) {
        if (copyString(&slot->link, &slot->linkCap, link, linkLen) < 0) return -1;
        slot->linkLen = linkLen;
    }
    if (!error && isFile(info->mode) && walker->encode && openedFd >= 0) {
        // The encoder already opened the file through the parent fd.
        slot->fd = openedFd;
    } else {
        if (openedFd >= 0) close(openedFd);
        slot->fd = -1;
    }
    pendingPublish(walker, 0);
    return 0;
}

static int emitFront(Walker *walker, char *out, int capacity) {
    Pending *slot = &walker->pending[walker->pendingHead % READ_WINDOW];
    int need;
    if (slot->error) {
        need = emitError(out, capacity, slot->path, slot->error);
    } else {
        need = emitEntry(out, capacity, slot->path, &slot->info, slot->link, slot->linkLen);
    }
    if (need < 0) return need;
    walker->pendingHead++;
    if (walker->timing) walker->counters[COUNTER_RECORDS]++;
    return need;
}

static int fstatEntry(Walker *walker, int fd, EntryStat *out) {
    unsigned long long started = timeStart(walker);
#if defined(__linux__) && defined(__x86_64__)
    LinuxStat info;
    int status = fstat(fd, &info);
    int error = status < 0 ? lastError() : 0;
    if (!status) {
        out->mode = info.mode;
        out->uid = info.uid;
        out->gid = info.gid;
        out->nlink = info.nlink;
        out->ino = info.ino;
        out->dev = info.dev;
        out->size = (unsigned long long)info.size;
        out->mtime = info.mtimeSec;
    }
#else
    struct stat info;
    int status = fstat(fd, &info);
    int error = status < 0 ? errno : 0;
    if (!status) {
        out->mode = (unsigned)info.st_mode;
        out->uid = (unsigned)info.st_uid;
        out->gid = (unsigned)info.st_gid;
        out->nlink = (unsigned long long)info.st_nlink;
        out->ino = (unsigned long long)info.st_ino;
        out->dev = (unsigned long long)info.st_dev;
        out->size = (unsigned long long)info.st_size;
        out->mtime = (long long)info.st_mtime;
    }
#endif
    timeAdd(walker, COUNTER_FSTAT_NS, started);
    if (walker->timing) walker->counters[COUNTER_FSTAT_CALLS]++;
    return status < 0 ? -error : 0;
}

// Encode-mode child: open once, take metadata from the open descriptor and
// keep the descriptor for the payload or the child frame.
static int walkEncodedChild(
    Walker *walker,
    unsigned top,
    const char *name,
    unsigned char type,
    unsigned parentLen
) {
    EntryStat info;
    int fd = -1;
    int status;
    if (type == DT_LNK) {
        status = statEntry(walker->frames[top].fd, name, &info);
        if (walker->timing) walker->counters[COUNTER_STAT_CALLS]++;
    } else if (type == DT_REG || type == DT_DIR || type == DT_UNKNOWN) {
        int flags = O_RDONLY | O_CLOEXEC | O_NOFOLLOW | O_NONBLOCK;
        if (type == DT_DIR) flags |= O_DIRECTORY;
        unsigned long long started = timeStart(walker);
        fd = openat(walker->frames[top].fd, name, flags);
        timeAdd(walker, COUNTER_OPEN_NS, started);
        if (walker->timing) walker->counters[COUNTER_OPEN_CALLS]++;
        if (fd >= 0) {
            status = fstatEntry(walker, fd, &info);
            if (status < 0) {
                close(fd);
                fd = -1;
            }
        } else {
            status = statEntry(walker->frames[top].fd, name, &info);
            if (walker->timing) walker->counters[COUNTER_STAT_CALLS]++;
        }
    } else {
        status = statEntry(walker->frames[top].fd, name, &info);
        if (walker->timing) walker->counters[COUNTER_STAT_CALLS]++;
    }
    if (status < 0) {
        int error = -status;
        if (error == ENOENT || error == ENOTDIR) {
            restorePath(walker, parentLen);
            walker->frames[top].index++;
            return 0;
        }
        int pushed = pushEntry(walker, walker->path, walker->pathLen, &info, 0, 0, error, AT_FDCWD, walker->path, -1);
        restorePath(walker, parentLen);
        walker->frames[top].index++;
        return pushed;
    }
    if (isLink(info.mode)) {
        char *link = 0;
        unsigned linkLen = 0;
        unsigned long long started = timeStart(walker);
        int linkStatus = readLink(walker->frames[top].fd, name, info.size, &link, &linkLen);
        timeAdd(walker, COUNTER_READLINK_NS, started);
        if (walker->timing) walker->counters[COUNTER_READLINK_CALLS]++;
        int pushed = linkStatus < 0
            ? pushEntry(walker, walker->path, walker->pathLen, &info, 0, 0, -linkStatus, AT_FDCWD, walker->path, -1)
            : pushEntry(walker, walker->path, walker->pathLen, &info, link, linkLen, 0, AT_FDCWD, walker->path, -1);
        free(link);
        restorePath(walker, parentLen);
        walker->frames[top].index++;
        return pushed;
    }
    if (isDir(info.mode)) {
        int pushed = pushEntry(walker, walker->path, walker->pathLen, &info, 0, 0, 0, AT_FDCWD, walker->path, -1);
        if (pushed < 0) {
            if (fd >= 0) close(fd);
            restorePath(walker, parentLen);
            return -1;
        }
        if (fd < 0) {
            fd = openChildWithFallback(walker, walker->frames[top].fd, name);
        }
        if (fd >= 0) {
            if (pushFrame(walker, fd, parentLen) < 0) {
                close(fd);
                restorePath(walker, parentLen);
                return -1;
            }
        } else {
            int error = lastError();
            if (!skipError(error)) {
                walker->pendingError = error;
                walker->pendingPath = dupString(walker->path);
            }
            restorePath(walker, parentLen);
        }
        walker->frames[top].index++;
        return 1;
    }
    if (isFile(info.mode)) {
        int pushed;
        const char *existing = 0;
        if (info.nlink > 1 && !walker->deferHardlinks) {
            existing = inodeLookup(walker, info.dev, info.ino);
            if (!existing) {
                unsigned archiveLen = makeName(walker, walker->path, 0);
                if (!archiveLen) {
                    if (fd >= 0) close(fd);
                    restorePath(walker, parentLen);
                    return -1;
                }
                if (inodeInsert(walker, info.dev, info.ino, walker->nameBuf) < 0) {
                    if (fd >= 0) close(fd);
                    restorePath(walker, parentLen);
                    return -1;
                }
            }
        }
        if (existing) {
            if (fd >= 0) {
                close(fd);
                fd = -1;
            }
            pushed = pushEntry(
                walker,
                walker->path,
                walker->pathLen,
                &info,
                existing,
                strLen(existing),
                0,
                AT_FDCWD,
                walker->path,
                -1
            );
        } else {
            pushed = pushEntry(walker, walker->path, walker->pathLen, &info, 0, 0, 0, walker->frames[top].fd, name, fd);
            if (pushed < 0 && fd >= 0) close(fd);
        }
        restorePath(walker, parentLen);
        walker->frames[top].index++;
        return pushed;
    }
    if (fd >= 0) close(fd);
    int pushed = pushEntry(walker, walker->path, walker->pathLen, &info, 0, 0, 0, AT_FDCWD, walker->path, -1);
    restorePath(walker, parentLen);
    walker->frames[top].index++;
    return pushed;
}

// Advance the walk by one entry into the pending ring.
static int walkOne(Walker *walker) {
    for (;;) {
        if (walker->pendingError) {
            EntryStat info = { 0, 0, 0, 0, 0, 0, 0, 0 };
            int error = walker->pendingError;
            const char *path = walker->pendingPath ? walker->pendingPath : walker->path;
            unsigned length = strLen(path);
            int status = pushEntry(walker, path, length, &info, 0, 0, error, AT_FDCWD, path, -1);
            free(walker->pendingPath);
            walker->pendingPath = 0;
            walker->pendingError = 0;
            return status;
        }
        if (walker->rootPending) {
            EntryStat info = walker->rootStat;
            char *link = 0;
            unsigned linkLen = 0;
            int error = 0;
            if (isLink(info.mode)) {
                error = -readLink(AT_FDCWD, walker->path, info.size, &link, &linkLen);
            }
            int status = pushEntry(walker, walker->path, walker->pathLen, &info, link, linkLen, error, AT_FDCWD, walker->path, -1);
            free(link);
            walker->rootPending = 0;
            return status;
        }
        if (walker->depth == 0) return 0;
        unsigned top = walker->depth - 1;
        Frame *frame = &walker->frames[top];
        int ensured = ensureFrameFd(walker, frame);
        if (ensured < 0) {
            int error = -ensured;
            if (!skipError(error)) {
                walker->pendingError = error;
                walker->pendingPath = dupString(walker->path);
            }
            popFrame(walker);
            continue;
        }
        if (!frame->loaded) {
            if (loadFrame(walker, frame) < 0) return -1;
            continue;
        }
        if (frame->index >= frame->count) {
            popFrame(walker);
            continue;
        }
        const char *name = frame->names[frame->index];
        unsigned parentLen = walker->pathLen;
        unsigned long long started = timeStart(walker);
        int appended = appendPath(walker, name);
        timeAdd(walker, COUNTER_PATH_NS, started);
        if (appended < 0) return -1;
        if (walker->encode) {
            return walkEncodedChild(walker, top, name, (unsigned char)name[-1], parentLen);
        }
        EntryStat info;
        started = timeStart(walker);
        int status = statEntry(frame->fd, name, &info);
        timeAdd(walker, COUNTER_STAT_NS, started);
        if (walker->timing) walker->counters[COUNTER_STAT_CALLS]++;
        if (status < 0) {
            int error = -status;
            if (error == ENOENT || error == ENOTDIR) {
                restorePath(walker, parentLen);
                walker->frames[top].index++;
                continue;
            }
            int pushed = pushEntry(walker, walker->path, walker->pathLen, &info, 0, 0, error, AT_FDCWD, walker->path, -1);
            restorePath(walker, parentLen);
            walker->frames[top].index++;
            return pushed;
        }
        char *link = 0;
        unsigned linkLen = 0;
        if (isLink(info.mode)) {
            started = timeStart(walker);
            int linkStatus = readLink(frame->fd, name, info.size, &link, &linkLen);
            timeAdd(walker, COUNTER_READLINK_NS, started);
            if (walker->timing) walker->counters[COUNTER_READLINK_CALLS]++;
            if (linkStatus < 0) {
                int pushed = pushEntry(walker, walker->path, walker->pathLen, &info, 0, 0, -linkStatus, AT_FDCWD, walker->path, -1);
                restorePath(walker, parentLen);
                walker->frames[top].index++;
                return pushed;
            }
        }
        int pushed = pushEntry(walker, walker->path, walker->pathLen, &info, link, linkLen, 0, frame->fd, name, -1);
        free(link);
        if (pushed < 0) {
            restorePath(walker, parentLen);
            return -1;
        }
        if (isFile(info.mode)) {
            restorePath(walker, parentLen);
            walker->frames[top].index++;
            return 1;
        }
        if (isDir(info.mode)) {
            int fd = openChildWithFallback(walker, frame->fd, name);
            if (fd >= 0) {
                if (pushFrame(walker, fd, parentLen) < 0) {
                    close(fd);
                    restorePath(walker, parentLen);
                    return -1;
                }
            } else {
                int error = lastError();
                if (!skipError(error)) {
                    walker->pendingError = error;
                    walker->pendingPath = dupString(walker->path);
                }
                restorePath(walker, parentLen);
            }
            walker->frames[top].index++;
            return 1;
        }
        restorePath(walker, parentLen);
        walker->frames[top].index++;
        return 1;
    }
}

static void writeOctalField(char *field, unsigned length, unsigned long long value) {
    unsigned long long max = 1;
    for (unsigned i = 1; i < length; i++) max *= 8;
    max -= 1;
    if (value > max) value = max;
    for (unsigned i = length - 1; i > 0; i--) {
        field[i - 1] = (char)('0' + (value & 7));
        value >>= 3;
    }
    field[length - 1] = 0;
}

#if defined(WALK_SUM_NEON) && defined(__aarch64__)
#include <arm_neon.h>
#elif defined(WALK_SUM_AVX2) && (defined(__x86_64__) || defined(__i386__))
#include <immintrin.h>
#elif defined(WALK_SUM_SSE2) && (defined(__x86_64__) || defined(__i386__))
#include <emmintrin.h>
#endif

static unsigned blockSum(const char *block) {
#if defined(WALK_SUM_NEON) && defined(__aarch64__)
    uint32x4_t acc = vdupq_n_u32(0);
    for (unsigned i = 0; i < 512; i += 16) {
        uint8x16_t value = vld1q_u8((const uint8_t *)(block + i));
        acc = vpadalq_u16(acc, vpaddlq_u8(value));
    }
    return vaddvq_u32(acc);
#elif defined(WALK_SUM_AVX2) && (defined(__x86_64__) || defined(__i386__))
    __m256i acc = _mm256_setzero_si256();
    for (unsigned i = 0; i < 512; i += 32) {
        __m256i value = _mm256_loadu_si256((const __m256i *)(block + i));
        acc = _mm256_add_epi64(acc, _mm256_sad_epu8(value, _mm256_setzero_si256()));
    }
    unsigned long long lanes[4];
    _mm256_storeu_si256((__m256i *)lanes, acc);
    return (unsigned)(lanes[0] + lanes[1] + lanes[2] + lanes[3]);
#elif defined(WALK_SUM_SSE2) && (defined(__x86_64__) || defined(__i386__))
    __m128i acc = _mm_setzero_si128();
    for (unsigned i = 0; i < 512; i += 16) {
        __m128i value = _mm_loadu_si128((const __m128i *)(block + i));
        acc = _mm_add_epi64(acc, _mm_sad_epu8(value, _mm_setzero_si128()));
    }
    unsigned long long low = (unsigned long long)_mm_cvtsi128_si64(acc);
    unsigned long long high = (unsigned long long)_mm_cvtsi128_si64(_mm_unpackhi_epi64(acc, acc));
    return (unsigned)(low + high);
#else
    // SWAR byte sum: cheaper under TinyCC on arm64 than a scalar byte loop.
    unsigned long long total = 0;
    for (unsigned i = 0; i < 512; i += 8) {
        unsigned long long word;
        memcpy(&word, block + i, sizeof(word));
        word = (word & 0x00ff00ff00ff00ffULL) + ((word >> 8) & 0x00ff00ff00ff00ffULL);
        word = (word & 0x0000ffff0000ffffULL) + ((word >> 16) & 0x0000ffff0000ffffULL);
        total += (word & 0xffffffffULL) + (word >> 32);
    }
    return (unsigned)total;
#endif
}

static void finishChecksum(char *block) {
    // The checksum field itself counts as eight spaces.
    unsigned special = 0;
    for (unsigned i = 148; i < 156; i++) special += (unsigned char)block[i];
    unsigned sum = blockSum(block) - special + 8 * 0x20;
    for (int i = 153; i >= 148; i--) {
        block[i] = (char)('0' + (sum & 7));
        sum >>= 3;
    }
    block[154] = 0;
    block[155] = ' ';
}

// Archive name with the same workspace-relative rule as toArchiveName in
// writer.ts. Returns the length, or 0 on allocation failure.
static unsigned makeName(Walker *walker, const char *absolute, int directory) {
    unsigned absoluteLen = strLen(absolute);
    const char *name = absolute;
    unsigned length = absoluteLen;
    if (walker->workspaceLen) {
        unsigned ws = walker->workspaceLen;
        int same = 1;
        unsigned compare = absoluteLen < ws ? absoluteLen : ws;
        for (unsigned i = 0; i < compare; i++) {
            if (absolute[i] != walker->workspace[i]) {
                same = 0;
                break;
            }
        }
        if (ws == 1 && walker->workspace[0] == '/' && absoluteLen && absolute[0] == '/') {
            name = absolute + 1;
            length = absoluteLen - 1;
        } else if (same && absoluteLen == ws) {
            name = ".";
            length = 1;
        } else if (same && absoluteLen > ws && absolute[ws] == '/') {
            name = absolute + ws + 1;
            length = absoluteLen - ws - 1;
        }
    }
    unsigned need = length + (directory ? 1 : 0) + 1;
    if (need > walker->nameCap) {
        unsigned cap = walker->nameCap ? walker->nameCap : 256;
        while (cap < need) cap *= 2;
        char *grown = realloc(walker->nameBuf, cap);
        if (!grown) return 0;
        walker->nameBuf = grown;
        walker->nameCap = cap;
    }
    memcpy(walker->nameBuf, name, length);
    unsigned at = length;
    if (directory && (at == 0 || walker->nameBuf[at - 1] != '/')) walker->nameBuf[at++] = '/';
    walker->nameBuf[at] = 0;
    return at;
}

// Entries that fit a plain ustar header are written natively. Everything the
// JS encoder owns (PAX extensions, hardlink identity) stays a record.
// Fallback reasons carried in the record's third byte for the bench.
enum { REASON_NONE = 0, REASON_ERROR = 1, REASON_TYPE = 2, REASON_HARDLINK = 3, REASON_META = 4, REASON_FD = 5 };

static int nativeEligible(Walker *walker, Pending *slot, unsigned *nameLen) {
    slot->reason = REASON_NONE;
    if (slot->error) {
        slot->reason = REASON_ERROR;
        return 0;
    }
    EntryStat *info = &slot->info;
    if (!isDir(info->mode) && !isFile(info->mode) && !isLink(info->mode)) {
        slot->reason = REASON_TYPE;
        return 0;
    }
    if (walker->deferHardlinks && isFile(info->mode) && info->nlink > 1) {
        slot->reason = REASON_HARDLINK;
        return 0;
    }
    if (info->size > 077777777777ULL || info->mtime < 0 || info->mtime > 077777777777LL ||
        info->uid > 07777777 || info->gid > 07777777) {
        slot->reason = REASON_META;
        return 0;
    }
    if (isFile(info->mode) && slot->fd < 0 && slot->linkLen == 0) {
        slot->reason = REASON_FD;
        return 0;
    }
    unsigned length = makeName(walker, slot->path, isDir(info->mode));
    if (!length) {
        slot->reason = REASON_FD;
        return 0;
    }
    *nameLen = length;
    return 1;
}

static void writeUstarMagic(char *block) {
    block[257] = 'u';
    block[258] = 's';
    block[259] = 't';
    block[260] = 'a';
    block[261] = 'r';
    block[263] = '0';
    block[264] = '0';
}

static unsigned decimalDigits(unsigned value) {
    unsigned digits = 1;
    while (value >= 10) {
        value /= 10;
        digits++;
    }
    return digits;
}

// Length of "N key=value\\n", where N counts itself. Mirrors paxRecord in
// writer.ts.
static unsigned paxRecordLength(const char *key, unsigned valueLen) {
    unsigned keyLen = strLen(key);
    unsigned length = keyLen + valueLen + 3;
    for (;;) {
        unsigned next = decimalDigits(length) + keyLen + valueLen + 3;
        if (next == length) return length;
        length = next;
    }
}

static unsigned paxRecord(char *out, const char *key, const char *value, unsigned valueLen) {
    unsigned keyLen = strLen(key);
    unsigned length = paxRecordLength(key, valueLen);
    unsigned at = 0;
    char digits[12];
    unsigned count = 0;
    unsigned rest = length;
    while (rest) {
        digits[count++] = (char)('0' + rest % 10);
        rest /= 10;
    }
    while (count) out[at++] = digits[--count];
    out[at++] = ' ';
    memcpy(out + at, key, keyLen);
    at += keyLen;
    out[at++] = '=';
    memcpy(out + at, value, valueLen);
    at += valueLen;
    out[at++] = '\\n';
    return at;
}

static unsigned baseNameLength(const char *name, unsigned length, const char **out) {
    unsigned end = length;
    while (end > 1 && name[end - 1] == '/') end--;
    unsigned start = end;
    while (start > 0 && name[start - 1] != '/') start--;
    *out = name + start;
    return end - start;
}

static void encodeNativeHeader(char *block, Walker *walker, Pending *slot, unsigned nameLen) {
    memset(block, 0, 512);
    memcpy(block, walker->nameBuf, nameLen < 100 ? nameLen : 100);
    unsigned mode = isLink(slot->info.mode) ? 0777 : (slot->info.mode & 07777);
    int hardlink = isFile(slot->info.mode) && slot->linkLen > 0;
    writeOctalField(block + 100, 8, mode);
    writeOctalField(block + 108, 8, slot->info.uid);
    writeOctalField(block + 116, 8, slot->info.gid);
    writeOctalField(block + 124, 12, isFile(slot->info.mode) && !hardlink ? slot->info.size : 0);
    writeOctalField(block + 136, 12, (unsigned long long)(slot->info.mtime < 0 ? 0 : slot->info.mtime));
    block[156] = isDir(slot->info.mode) ? '5' : isLink(slot->info.mode) ? '2' : hardlink ? '1' : '0';
    memcpy(block + 157, slot->link, slot->linkLen < 100 ? slot->linkLen : 100);
    writeUstarMagic(block);
    writeOctalField(block + 329, 8, 0);
    writeOctalField(block + 337, 8, 0);
    finishChecksum(block);
}

static void releasePending(Walker *walker) {
    Pending *slot = &walker->pending[walker->pendingHead % READ_WINDOW];
    if (slot->fd >= 0) {
        close(slot->fd);
        if (walker->timing) walker->counters[COUNTER_CLOSE_CALLS]++;
        slot->fd = -1;
    }
    walker->pendingHead++;
    if (walker->timing) walker->counters[COUNTER_RECORDS]++;
}

static int emitFallbackSegment(char *out, int capacity, Pending *slot) {
    if (capacity < 8) return -ENOBUFS;
    int need = slot->error
        ? emitError(out + 8, capacity - 8, slot->path, slot->error)
        : emitEntry(out + 8, capacity - 8, slot->path, &slot->info, slot->link, slot->linkLen);
    if (need < 0) return need;
    out[0] = 1;
    out[1] = 0;
    out[2] = (char)slot->reason;
    out[3] = 0;
    out[10] = (char)slot->reason;
    put32(out + 4, (unsigned)need);
    return need + 8;
}

// Close an open raw segment header: store its payload length, or drop the
// header when nothing follows it.
static void finishRawSegment(char *out, int *used, int *rawHeader, int rawStart) {
    if (*rawHeader < 0) return;
    unsigned length = (unsigned)(*used - rawStart);
    if (length) {
        out[*rawHeader] = 0;
        out[*rawHeader + 1] = 0;
        out[*rawHeader + 2] = 0;
        out[*rawHeader + 3] = 0;
        put32(out + *rawHeader + 4, length);
    } else {
        *used = *rawHeader;
    }
    *rawHeader = -1;
}

// Encode one native-eligible pending entry into dst. The header and its PAX
// records are written atomically or not at all; file payload and padding may
// be partial and continue on the next call. The pending slot is released once
// the whole entry has been written.
static int encodeNativeEntry(Walker *walker, Pending *slot, unsigned nameLen, char *dst, int capacity) {
    int used = 0;
    if (!slot->headerWritten) {
        int needsPax = nameLen > 100 || slot->linkLen > 100;
        unsigned paxLen = 0;
        if (needsPax) {
            if (nameLen > 100) paxLen += paxRecordLength("path", nameLen);
            if (slot->linkLen > 100) paxLen += paxRecordLength("linkpath", slot->linkLen);
        }
        unsigned paxPadded = (paxLen + 511) & ~511u;
        unsigned total = 512 + (needsPax ? 512 + paxPadded : 0);
        if (capacity < (int)total) return -ENOBUFS;
        unsigned long long started = timeStart(walker);
        if (needsPax) {
            char *header = dst;
            memset(header, 0, 512);
            const char *base = 0;
            unsigned baseLen = baseNameLength(walker->nameBuf, nameLen, &base);
            if (baseLen > 80) baseLen = 80;
            memcpy(header, "PaxHeaders/", 11);
            memcpy(header + 11, base, baseLen);
            writeOctalField(header + 100, 8, 0644);
            writeOctalField(header + 108, 8, slot->info.uid);
            writeOctalField(header + 116, 8, slot->info.gid);
            writeOctalField(header + 124, 12, paxLen);
            writeOctalField(header + 136, 12, (unsigned long long)slot->info.mtime);
            header[156] = 'x';
            writeUstarMagic(header);
            writeOctalField(header + 329, 8, 0);
            writeOctalField(header + 337, 8, 0);
            finishChecksum(header);
            used += 512;
            char *payload = dst + used;
            unsigned written = 0;
            if (nameLen > 100) {
                written += paxRecord(payload + written, "path", walker->nameBuf, nameLen);
            }
            if (slot->linkLen > 100) {
                written += paxRecord(payload + written, "linkpath", slot->link, slot->linkLen);
            }
            used += (int)paxLen;
            if (paxPadded > paxLen) {
                memset(dst + used, 0, paxPadded - paxLen);
                used += (int)(paxPadded - paxLen);
            }
            walker->counters[COUNTER_PAX]++;
            walker->counters[COUNTER_PAX_BYTES] += 512 + paxLen;
        }
        encodeNativeHeader(dst + used, walker, slot, nameLen);
        timeAdd(walker, COUNTER_ENCODE_NS, started);
        used += 512;
        slot->headerWritten = 1;
        int hardlink = isFile(slot->info.mode) && slot->linkLen > 0;
        if (isFile(slot->info.mode) && !hardlink) {
            slot->remaining = slot->info.size;
            slot->padding = (512 - (slot->info.size % 512)) % 512;
        }
        walker->counters[COUNTER_SUMMARY_ENTRIES]++;
        if (isDir(slot->info.mode)) {
            walker->counters[COUNTER_SUMMARY_DIRS]++;
        } else if (isFile(slot->info.mode)) {
            if (hardlink) walker->counters[COUNTER_SUMMARY_HARDLINKS]++;
            else walker->counters[COUNTER_SUMMARY_FILES]++;
        } else {
            walker->counters[COUNTER_SUMMARY_SYMLINKS]++;
        }
    }
    if (slot->remaining) {
        for (;;) {
            int room = capacity - used;
            if (room <= 0) return used;
            unsigned want = slot->remaining < (unsigned long long)room
                ? (unsigned)slot->remaining
                : (unsigned)room;
            unsigned long long started = timeStart(walker);
            long got = read(slot->fd, dst + used, want);
            int error = got < 0 ? lastError() : 0;
            timeAdd(walker, COUNTER_READ_NS, started);
            if (got < 0 && error == EINTR) continue;
            if (got <= 0) {
                // Match the JS writer: a short file leaves zero padding.
                slot->padding += slot->remaining;
                slot->remaining = 0;
            } else {
                used += (int)got;
                slot->remaining -= (unsigned long long)got;
                walker->counters[COUNTER_SUMMARY_BYTES] += (unsigned long long)got;
            }
            break;
        }
        if (slot->remaining) return used;
    }
    if (slot->padding) {
        unsigned room = (unsigned)(capacity - used);
        unsigned take = slot->padding < room ? (unsigned)slot->padding : room;
        if (take) memset(dst + used, 0, take);
        used += take;
        slot->padding -= take;
    }
    if (slot->padding) return used;
    releasePending(walker);
    return used;
}

// Raw tar bytes (tag 0) and fallback records (tag 1) share one segment stream:
//   u8 tag, u8 reserved, u16 reserved, u32 length, body
static int encodeStep(Walker *walker, char *out, int capacity) {
    int used = 0;
    int rawHeader = -1;
    int rawStart = 0;
    for (;;) {
        if (walker->pendingHead == walker->pendingTail) {
            if (pendingRoom(walker) && walkerHasMore(walker)) {
                if (walkOne(walker) < 0) break;
                continue;
            }
            break;
        }
        Pending *slot = &walker->pending[walker->pendingHead % READ_WINDOW];
        unsigned nameLen = 0;
        if (!nativeEligible(walker, slot, &nameLen)) {
            finishRawSegment(out, &used, &rawHeader, rawStart);
            int need = emitFallbackSegment(out + used, capacity - used, slot);
            if (need < 0) break;
            used += need;
            releasePending(walker);
            continue;
        }
        if (rawHeader < 0) {
            if (capacity - used < 8) break;
            rawHeader = used;
            used += 8;
            rawStart = used;
        }
        unsigned before = walker->pendingHead;
        int wrote = encodeNativeEntry(walker, slot, nameLen, out + used, capacity - used);
        if (wrote < 0) break;
        used += wrote;
        // The entry did not finish: the output buffer is full for it.
        if (walker->pendingHead == before) break;
    }
    finishRawSegment(out, &used, &rawHeader, rawStart);
    return used;
}

int walkNext(int handle, char *out, int capacity) {
    Walker *walker = getWalker(handle);
    if (!walker || capacity < 0 || (capacity > 0 && !out)) return -EINVAL;
    if (walker->encode) return encodeStep(walker, out, capacity);
    int used = 0;
    unsigned records = 0;
    while (records < MAX_RECORDS) {
        // Keep the pending window full while walking, then emit in order.
        if (pendingRoom(walker) && walkerHasMore(walker)) {
            int status = walkOne(walker);
            if (status < 0) return used ? used : -ENOMEM;
            continue;
        }
        if (walker->pendingTail == walker->pendingHead) break;
        int need = emitFront(walker, out + used, capacity - used);
        if (need < 0) {
            if (used) return used;
            return need;
        }
        used += need;
        records++;
    }
    return used;
}

unsigned long long walkCounter(int handle, int index) {
    Walker *walker = getWalker(handle);
    if (!walker || index < 0 || index >= COUNTER_COUNT) return 0;
    return walker->counters[index];
}

void walkWorkspace(int handle, const char *workspace) {
    Walker *walker = getWalker(handle);
    if (!walker) return;
    unsigned length = strLen(workspace);
    while (length > 1 && workspace[length - 1] == '/') length--;
    char *copy = malloc(length + 1);
    if (!copy) return;
    for (unsigned i = 0; i < length; i++) copy[i] = workspace[i];
    copy[length] = 0;
    free(walker->workspace);
    walker->workspace = copy;
    walker->workspaceLen = length;
}

void walkClose(int handle) {
    Walker *walker = getWalker(handle);
    if (!walker) return;
    destroyWalker(walker);
    walkers[handle] = 0;
}
`;var dn=()=>{};import{mkdtempSync as os,opendirSync as cs,rmSync as ds,writeFileSync as ls}from"node:fs";import{createRequire as us}from"node:module";import{tmpdir as fs}from"node:os";import{join as nr}from"node:path";function ms(){if(typeof Bun>"u")return!1;if(process.env.FAST_CACHE_NATIVE_WALK==="0")return!1;if(process.platform==="linux"&&(process.arch==="x64"||process.arch==="arm64"))return!0;return process.env.FAST_CACHE_NATIVE_WALK==="1"}function ps(e){if(process.env.FAST_CACHE_NATIVE_WALK==="1")return!0;let t=0,r=[...e];while(r.length>0){let n=r.pop(),i;try{i=cs(n)}catch{continue}try{for(;;){let s=i.readSync();if(!s)break;if(t++,t>fn)return!0;if(s.isDirectory())r.push(nr(n,s.name))}}catch{}finally{try{i.closeSync()}catch{}}}return t>fn}function _t(e){if(!ms())return;if(e&&e.length>0&&!ps(e))return;if(it!==void 0)return it??void 0;let t;try{let{cc:r}=hs("bun:ffi");t=os(nr(fs(),"fast-cache-"));let n=nr(t,"walk.c");ls(n,ln,{flag:"wx"});let i=r({source:n,symbols:gs});return it=ys(i),it}catch{it=null;return}finally{if(t)ds(t,{recursive:!0,force:!0})}}function ys(e){return{symbols:{walkOpen:(t,r,n,i)=>{let s=e.symbols.walkOpen(Buffer.from(`${t}\x00`),(r?1:0)|(n?2:0)|(i?4:0));return s},walkWorkspace:(t,r)=>e.symbols.walkWorkspace(t,Buffer.from(`${r}\x00`)),walkNext:e.symbols.walkNext,walkClose:e.symbols.walkClose,walkCounter:(t,r)=>Number(e.symbols.walkCounter(t,r))}}}function st(e,t){let r=[],n=new DataView(e.buffer,e.byteOffset,t),i=0;while(i+un<=t){let s=n.getUint8(i),a=n.getUint8(i+2),o=n.getUint32(i+4,!0),c=n.getUint32(i+8,!0),d=n.getUint32(i+12,!0),l=n.getUint32(i+16,!0),u=n.getUint32(i+20,!0),h=n.getUint32(i+24,!0),g=n.getUint32(i+32,!0)*4294967296+n.getUint32(i+28,!0),w=n.getUint32(i+40,!0)*4294967296+n.getUint32(i+36,!0),p=n.getUint32(i+48,!0)*4294967296+n.getUint32(i+44,!0),y=n.getInt32(i+56,!0)*4294967296+n.getUint32(i+52,!0),f=i+un,b=f+o+1,T=b+h+1;if(T>t)throw Error("Truncated native walk record");let v=e.toString("utf8",f,f+o),E=h?e.toString("utf8",b,b+h):"";r.push({path:v,kind:ws(s),mode:c,uid:d,gid:l,nlink:u,size:g,ino:w,dev:p,mtime:y,linkname:E,reason:a,errno:s===255?c:0}),i=T}return r}function ws(e){switch(e){case 0:return"dir";case 1:return"file";case 2:return"symlink";case 3:return"other";case 255:return"error";default:throw Error(`Unknown native walk record kind ${e}`)}}var hs,un=64,hn,it,fn=2048,gs;var ir=de(()=>{dn();hs=us(import.meta.url),hn={getdentsNs:0,statNs:1,sortNs:2,pathNs:3,openNs:4,readlinkNs:5,getdentsCalls:6,statCalls:7,openCalls:8,closeCalls:9,readlinkCalls:10,records:11,readNs:12,readWaitNs:13,readCalls:14,readBytes:15,encodeNs:16,summaryEntries:17,summaryFiles:18,summaryDirs:19,summarySymlinks:20,summaryHardlinks:21,summaryBytes:22,fstatNs:23,fstatCalls:24,pax:25,paxBytes:26};gs={walkOpen:{args:["ptr","i32"],returns:"i32"},walkWorkspace:{args:["i32","ptr"],returns:"void"},walkNext:{args:["i32","ptr","i32"],returns:"i32"},walkClose:{args:["i32"],returns:"void"},walkCounter:{args:["i32","i32"],returns:"u64"}}});import{closeSync as gn,constants as mn,createReadStream as bs,lstatSync as ks,openSync as sr,readdirSync as vs,readSync as yn,readlinkSync as Es}from"node:fs";import*as V from"node:path";function xt(){let e=process.env.FAST_CACHE_PLACEMENT?.trim().toLowerCase();if(!e||e==="0"||e==="off"||e==="none")return null;if(pn.has(e))return e;throw Error(`Unknown FAST_CACHE_PLACEMENT=${e} (supported: ${[...pn].join(", ")})`)}function wn(e){return e.roots.length===1&&!e.linkedFilesOnly&&!e.deferLinkedPath&&!e.reemitParentDirs&&e.emitEnd!==!1}function xs(e,t){if(V.sep==="/"&&e.startsWith(t)&&e[t.length]==="/")return e.slice(t.length+1);let r=V.relative(t,e),n=r===""?".":r;if(n.startsWith(`..${V.sep}`)||n==="..")n=e;return n.split(V.sep).join("/")}function bn(e){return e.endsWith("/")?e.replace(/\/+$/,""):e}function at(e){let t=V.posix.basename(bn(e)).toLowerCase();if(!t||t.startsWith(".")&&t.indexOf(".",1)<0)return"";if(t.endsWith(".d.ts"))return"d.ts";if(t.endsWith(".d.mts")||t.endsWith(".d.cts"))return t.slice(t.lastIndexOf(".",t.length-5)+1);let r=t.lastIndexOf(".");if(r<=0||r===t.length-1)return"";return t.slice(r+1)}function He(e){return V.posix.basename(bn(e)).toLowerCase()}function At(e){if(e<=0)return"000";return String(Math.floor(Math.log2(e))).padStart(3,"0")}function ot(e,t=8){return String(e).padStart(t,"0")}function Ls(e){let t=performance.now(),r=[],{roots:n,workspace:i}=e,s=(c)=>{r.push({index:r.length,absolute:c.path,name:xs(c.path,i),kind:c.kind,mode:c.mode,uid:c.uid,gid:c.gid,nlink:c.nlink,size:c.size,ino:c.ino,dev:c.dev,mtime:c.mtime,linkname:c.linkname})},a=_t(n),o=!1;if(a){o=!0;let c=Buffer.allocUnsafe(262144);try{for(let d of[...n].sort()){let l=a.symbols.walkOpen(d,!1,!1,!1);if(l<0){if(l===-2||l===-20)continue;throw Error(`Cannot walk ${d} (native error ${l})`)}try{a.symbols.walkWorkspace(l,i);for(;;){let u=a.symbols.walkNext(l,c,c.length);if(u===0)break;if(u<0)throw Error(`Cannot walk ${d} (native error ${u})`);for(let h of st(c,u)){if(h.kind==="error")throw Error(`Cannot access ${h.path}: errno ${-h.errno}`);s({path:h.path,kind:h.kind,mode:h.mode,uid:h.uid,gid:h.gid,nlink:h.nlink,size:h.size,ino:h.ino,dev:h.dev,mtime:h.mtime,linkname:h.linkname})}}}finally{a.symbols.walkClose(l)}}}finally{}}else{let c=[...n].sort().reverse();while(c.length>0){let d=c.pop(),l;try{l=ks(d)}catch(w){let p=w.code;if(p==="ENOENT"||p==="ENOTDIR")continue;throw w}let u=l.mode&Ss,h=u===Cs?"dir":u===_s?"file":u===As?"symlink":"other",g="";if(h==="symlink")try{g=Es(d)}catch(w){let p=w.code;if(p==="ENOENT"||p==="ENOTDIR")continue;throw w}if(s({path:d,kind:h,mode:l.mode,uid:l.uid,gid:l.gid,nlink:l.nlink,size:l.size,ino:l.ino,dev:l.dev,mtime:Math.floor(l.mtimeMs/1e3),linkname:g}),h==="dir"){let w;try{w=vs(d)}catch(p){let y=p.code;if(y==="ENOENT"||y==="ENOTDIR"||y==="EACCES")continue;throw p}w.sort();for(let p=w.length-1;p>=0;p--)c.push(V.join(d,w[p]))}}}return{entries:r,metadataMs:performance.now()-t,usedNative:o}}function or(e){let t=e.map(()=>[]),r=new Map;for(let n of e)if(n.kind==="dir"){let i=V.resolve(n.absolute);if(!r.has(i))r.set(i,n.index)}for(let n of e){let i=V.dirname(V.resolve(n.absolute)),s=new Set;while(i&&i!=="."&&i!=="/"&&!s.has(i)){s.add(i);let a=r.get(i);if(a!==void 0&&a!==n.index)t[n.index].push(a);let o=V.dirname(i);if(o===i)break;i=o}}return t}function cr(e,t,r){let n=e.length,i=new Int32Array(n),s=Array.from({length:n},()=>[]);for(let u=0;u<n;u++){i[u]=t[u].length;for(let h of t[u])s[h].push(u)}let a=[],o=(u,h)=>{if(r[u]!==r[h])return r[u]<r[h];return u<h},c=(u)=>{a.push(u);let h=a.length-1;while(h>0){let g=h-1>>1;if(!o(a[h],a[g]))break;[a[h],a[g]]=[a[g],a[h]],h=g}},d=()=>{let u=a[0],h=a.pop();if(a.length>0){a[0]=h;let g=0;for(;;){let w=g*2+1,p=w+1,y=g;if(w<a.length&&o(a[w],a[y]))y=w;if(p<a.length&&o(a[p],a[y]))y=p;if(y===g)break;[a[g],a[y]]=[a[y],a[g]],g=y}}return u};for(let u=0;u<n;u++)if(i[u]===0)c(u);let l=[];while(a.length>0){let u=d();l.push(u);for(let h of s[u])if(--i[h]===0)c(h)}if(l.length!==n){let u=new Set(l);for(let h=0;h<n;h++)if(!u.has(h))l.push(h)}return l}function Ms(e){let t=new Map,r=new Map;for(let o of e)r.set(V.resolve(o.absolute),o.index);for(let o of e){let c=V.dirname(V.resolve(o.absolute));if(!r.has(c))continue;let d=t.get(c);if(d)d.push(o.index);else t.set(c,[o.index])}let n=e.filter((o)=>!r.has(V.dirname(V.resolve(o.absolute)))).map((o)=>o.index),i=[],s=(o)=>{if(o.kind==="dir")return`1\x00${He(o.name)}`;return`0\x00${at(o.name)}\x00${He(o.name)}\x00${At(o.size)}\x00${o.name}`},a=(o)=>{let c=e[o];if(i.push(o),c.kind!=="dir")return;let d=t.get(V.resolve(c.absolute));if(!d)return;d.sort((l,u)=>{let h=s(e[l]),g=s(e[u]);if(h!==g)return h<g?-1:1;return l-u});for(let l of d)a(l)};for(let o of n)a(o);return i}function Ts(e){let t=globalThis.Bun;if(t?.hash?.xxHash32)return t.hash.xxHash32(e)>>>0;let r=2166136261;for(let n=0;n<e.length;n++)r^=e[n],r=Math.imul(r,16777619);return r>>>0}function Rs(e,t){if(t<=0)return[];let r=4096,n=[0,Math.floor(t/3),Math.floor(t*2/3),Math.max(0,t-r)],i=[...new Set(n)],s=[],a=sr(e,ar);try{for(let o of i){let c=Math.min(r,t-o);if(c<=0)continue;let d=Buffer.allocUnsafe(c),l=yn(a,d,0,c,o);if(l>0)s.push(Ts(d.subarray(0,l)))}}finally{gn(a)}return s.sort((o,c)=>o-c)}function Os(e,t){let r=or(e),n=Array(e.length),i=[],s=0,a=new Map,o=new Map;for(let p of e){if(p.kind!=="file"||p.size<t)continue;let y=`${p.dev}:${p.ino}`,f=o.get(y);if(f){a.set(p.index,f);continue}let b=Rs(p.absolute,p.size);s+=Math.min(p.size,16384),o.set(y,b),a.set(p.index,b),i.push(p.index)}let c=Array.from({length:e.length},(p,y)=>y),d=(p)=>{let y=p;while(c[y]!==y)c[y]=c[c[y]],y=c[y];return y},l=(p,y)=>{let f=d(p),b=d(y);if(f!==b)c[b]=f};for(let p=0;p<4;p++){let y=p*2,f=new Map;for(let b of i){let T=a.get(b);if(T.length<y+2)continue;let v=`${T[y]},${T[y+1]}`,E=f.get(v);if(E===void 0)f.set(v,b);else l(E,b)}}let u=new Map;for(let p of i){let y=d(p),f=u.get(y);if(f)f.push(p);else u.set(y,[p])}let h=[...u.values()].sort((p,y)=>Math.min(...p)-Math.min(...y)),g=0,w=0;for(let p=0;p<h.length;p++){let y=h[p];if(y.length>1)g+=y.length,w++;y.sort((f,b)=>{let T=e[f],v=e[b];if(T.size!==v.size)return v.size-T.size;let E=He(T.name),S=He(v.name);if(E!==S)return E<S?-1:1;return f-b});for(let f=0;f<y.length;f++)n[y[f]]=`1\x00l\x00${ot(p)}\x00${ot(f,4)}\x00${e[y[f]].name}`}for(let p of e){if(n[p.index]!==void 0)continue;if(p.kind==="dir")n[p.index]=`0\x00${p.name}`;else n[p.index]=`1\x00s\x00${ot(p.index)}\x00${p.name}`}return{order:cr(e,r,n),sampledBytes:s,similarFiles:g,similarityGroups:w}}function Ns(e,t){if(t==="pass")return{order:e.map((i)=>i.index)};if(t==="dir")return{order:Ms(e)};if(t==="window"){let i=Math.max(2,parseInt(process.env.FAST_CACHE_PLACEMENT_WINDOW??"128",10)||128),s=or(e),a=e.map((o)=>{let c=Math.floor(o.index/i);if(o.kind==="dir")return`${ot(c)}\x000\x00${o.name}`;return`${ot(c)}\x001\x00${at(o.name)}\x00${At(o.size)}\x00${He(o.name)}\x00${o.name}`});return{order:cr(e,s,a)}}if(t==="large"){let i=Math.max(.25,parseFloat(process.env.FAST_CACHE_PLACEMENT_LARGE_MIB??"1")||1),s=Os(e,Math.floor(i*1024*1024));return{order:s.order,sampledBytes:s.sampledBytes,largeFiles:e.filter((a)=>a.kind==="file"&&a.size>=i*1024*1024).length,similarFiles:s.similarFiles,similarityGroups:s.similarityGroups}}let r=or(e),n=Array(e.length);for(let i of e){if(i.kind==="dir"){n[i.index]=`0\x00${i.name}`;continue}let s=i.name;if(t==="path")n[i.index]=`1\x00${s}`;else if(t==="ext")n[i.index]=`1\x00${at(s)}\x00${s}`;else if(t==="sizeext")n[i.index]=`1\x00${At(i.size)}\x00${at(s)}\x00${s}`;else n[i.index]=`1\x00${He(s)}\x00${at(s)}\x00${At(i.size)}\x00${s}`}return{order:cr(e,r,n)}}async function*kn(e){let t=xt();if(!t)throw Error("createOrderedTarStream called without FAST_CACHE_PLACEMENT");let{entries:r,metadataMs:n,usedNative:i}=Ls(e),s=performance.now(),a=Ns(r,t),o=performance.now()-s;if(m("orderedPlacement",t),m("orderedMetadataMs",Math.round(n)),m("orderedSortMs",Math.round(o)),m("orderedNativeMetadata",i),m("orderedEntries",r.length),a.sampledBytes!==void 0)m("orderedSampledBytes",a.sampledBytes);if(a.largeFiles!==void 0)m("orderedLargeFiles",a.largeFiles);if(a.similarFiles!==void 0)m("orderedSimilarFiles",a.similarFiles);if(a.similarityGroups!==void 0)m("orderedSimilarityGroups",a.similarityGroups);let c={entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0},d=262144,l=Buffer.alloc(d),u=0,h=function*(){if(u===0)return;let y=l.subarray(0,u);l=Buffer.alloc(d),u=0,yield y},g=function*(y){if(y.byteLength>=d){yield*h(),yield y;return}if(u+y.byteLength>d)yield*h();l.set(y,u),u+=y.byteLength},w=function*(y){if(!rt(y)){if(u+K>d)yield*h();l.fill(0,u,u+K),tt(y,l.subarray(u,u+K)),u+=K;return}let f=Ce(y,{paxPrefix:V.posix.basename(y.name)||"entry"});for(let b of f.preamble)yield*g(b);yield*g(f.header)},p=new Map;for(let y of a.order){e.signal?.throwIfAborted();let f=r[y],b={name:f.name,mode:f.mode&4095,uid:f.uid,gid:f.gid,size:0,mtime:f.mtime,type:"file",linkname:"",uname:"",gname:"",devmajor:0,devminor:0};if(f.kind==="dir"){let E={...b,name:f.name.endsWith("/")?f.name:`${f.name}/`,type:"dir"};c.entries++,c.directories++,e.onEntry?.(E),yield*w(E);continue}if(f.kind==="symlink"){let E={...b,mode:511,type:"symlink",linkname:f.linkname};c.entries++,c.symlinks++,e.onEntry?.(E),yield*w(E);continue}if(f.kind!=="file")continue;if(f.nlink>1){let E=`${f.dev}:${f.ino}`,S=p.get(E);if(S!==void 0&&S!==f.name){let _={...b,type:"hardlink",linkname:S};c.entries++,c.hardlinks++,e.onEntry?.(_),yield*w(_);continue}if(S===void 0)p.set(E,f.name)}let T={...b,size:f.size,type:"file"};c.entries++,c.files++,e.onEntry?.(T),e.onFileBytes?.(f.size),c.uncompressedBytes+=f.size,yield*w(T);let v=Math.ceil(f.size/K)*K;if(v<=d){if(u+v>d)yield*h();if(f.size>0){let E=sr(f.absolute,ar);try{let S=0;while(S<f.size){let _=yn(E,l,u+S,f.size-S,null);if(_<=0)break;S+=_}}finally{gn(E)}}u+=v}else{yield*h();let E=sr(f.absolute,ar),S=bs(f.absolute,{fd:E,autoClose:!0,highWaterMark:262144}),_=f.size;for await(let D of S){e.signal?.throwIfAborted();let I=D,U=Math.min(I.length,_);if(U>0)_-=U,yield U===I.length?I:I.subarray(0,U);if(_<=0)break}if(S.destroy(),await S.cancel?.().catch(()=>{return}),_>0){let D=Buffer.alloc(Math.min(_,1048576));while(_>0){let I=Math.min(_,D.length);_-=I,yield D.subarray(0,I)}}let H=f.size%K;if(H!==0)yield Buffer.alloc(K-H)}}if(u>0)yield*h();if(e.emitEnd!==!1)yield _e;e.onStats?.(c)}var pn,Ss=61440,Cs=16384,_s=32768,As=40960,ar;var vn=de(()=>{Z();ir();nt();pn=new Set(["pass","dir","window","large","path","ext","sizeext","basename"]);ar=mn.O_RDONLY|(mn.O_NOFOLLOW??0)});import{closeSync as ur,constants as En,createReadStream as _n,lstatSync as $e,mkdtempSync as Fs,openSync as fr,opendirSync as Ps,readFileSync as An,readdirSync as dt,readlinkSync as xn,readSync as Bs,rmSync as Sn}from"node:fs";import{spawn as Ds}from"node:child_process";import{cpus as Is,tmpdir as Us}from"node:os";import{open as zs}from"node:fs/promises";import*as Y from"node:path";class Ln{depth;items=[];getters=[];putters=[];closed=!1;error;constructor(e){this.depth=e}async push(e){if(this.closed)throw this.error??Error("queue closed");if(this.getters.length>0){this.getters.shift()(e);return}if(this.items.length<this.depth){this.items.push(e);return}await new Promise((t,r)=>{this.putters.push({item:e,resolve:t,reject:r})})}shift(){if(this.items.length>0){let e=this.items.shift(),t=this.putters.shift();if(t)this.items.push(t.item),t.resolve();return Promise.resolve(e)}if(this.closed)return this.error?Promise.reject(this.error):Promise.resolve(void 0);return new Promise((e)=>this.getters.push(e))}close(e){if(this.closed)return;this.closed=!0,this.error=e;for(let t of this.getters.splice(0))t(void 0);for(let t of this.putters.splice(0))t.reject(e??Error("queue closed"))}}function Ge(e,t){if(Y.sep==="/"&&e.startsWith(t)&&e[t.length]==="/")return e.slice(t.length+1);let r=Y.relative(t,e),n=r===""?".":r;if(n.startsWith(`..${Y.sep}`)||n==="..")n=e;return n.split(Y.sep).join("/")}function ke(e){return Math.floor(e.mtimeMs/1e3)}function Ys(e){return(e&hr)===$s}function dr(e){return(e&hr)===Gs}function Vs(e){return(e&hr)===Ks}function ct(e,t){let r=-e,n=qs[r]??"EWALK",i=Error(`Cannot access ${t}: ${n} (errno ${r})`);return i.code=n,i.errno=r,i.path=t,i}function Cn(e){let t=fr(e,Mt);try{return An(t)}finally{ur(t)}}async function Js(e){let t=await zs(e,Mt);try{return new Uint8Array(await t.readFile())}finally{await t.close()}}function Mn(e){let t=fr(e,Mt);try{return _n(e,{fd:t,autoClose:!0,highWaterMark:262144})}catch(r){throw ur(t),r}}async function*lr(e,t=262144){let r=Buffer.allocUnsafe(t),n=0;for await(let i of e){if(n===0&&i.byteLength>=t){yield i;continue}let s=0;while(s<i.byteLength){let a=Math.min(i.byteLength-s,t-n);if(r.set(i.subarray(s,s+a),n),n+=a,s+=a,n===t)yield r,r=Buffer.allocUnsafe(t),n=0}}if(n>0)yield r.subarray(0,n)}async function*js(e){yield*lr(Qs(e))}function Tn(){let e=process.env.FAST_CACHE_SYNC_READ;return e===void 0||e==="auto"?process.platform==="linux":e==="1"}function Xs(e,t){let r=0,n=[...e];while(n.length>0){let i=n.pop(),s;try{s=Ps(i)}catch{continue}try{for(;;){let a=s.readSync();if(!a)break;if(r++,r>t)return!1;if(a.isDirectory())n.push(Y.join(i,a.name))}}catch{}finally{try{s.closeSync()}catch{}}}return!0}function Tt(e){if(e.linkedFilesOnly||e.reemitParentDirs)return Lt(e);if(!Tn()&&process.platform==="darwin"&&(process.env.FAST_CACHE_SYNC_READ===void 0||process.env.FAST_CACHE_SYNC_READ==="auto")&&Xs(e.roots,1024))return Lt(e);return js(e)}function Zs(e){return process.env.FAST_CACHE_NATIVE_ENCODE!=="0"&&!e.onEntry&&!e.linkedFilesOnly&&(!e.deferLinkedPath||e.disjointRoots===!0)&&!e.reemitParentDirs&&(e.roots.length===1||e.disjointRoots===!0)}async function*Lt(e){let{workspace:t,roots:r,signal:n}=e,i=new Set,s=new Set,a=new Map,o={entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0},c=Math.max(0,parseInt(process.env.FAST_CACHE_GC_EVERY??"0",10)),d=0,l=me(),u=0,h=0,g=Math.max(0,parseInt(process.env.FAST_CACHE_SAVE_GC??"0",10))*1024*1024,w=0;function p(R){if(g<=0)return;if(w+=R,w>=g)w=0,globalThis.Bun?.gc?.(!0)}let y=262144,f=Buffer.alloc(y),b=0;function T(){let R=f.subarray(0,b);return p(R.length),f=Buffer.alloc(y),b=0,R}function*v(R){let k=Ce(R,{paxPrefix:Y.basename(R.name)||"entry"});for(let M of[...k.preamble,k.header]){if(b&&b+M.length>y)yield T();if(M.length>y)yield M;else f.set(M,b),b+=M.length}}let E;function*S(R){if(!e.reemitParentDirs)return;let k=Y.dirname(R);if(k===E)return;E=k;let M;try{M=$e(k)}catch{return}if(!M.isDirectory())return;let z=Ge(k,t),C={name:z.endsWith("/")?z:`${z}/`,mode:M.mode&4095,uid:M.uid,gid:M.gid,size:0,mtime:ke(M),type:"dir",linkname:"",uname:"",gname:"",devmajor:0,devminor:0};o.entries++,o.directories++,e.onEntry?.(C),yield*v(C)}async function*_(R,k){let M=Mn(R),z=M[Symbol.asyncIterator](),C=k;for(;;){let F=l?performance.now():0,L=await z.next();if(l)h+=performance.now()-F;if(L.done)break;let O=L.value;n?.throwIfAborted();let x=Math.min(O.length,C);if(x>0)C-=x,yield x===O.length?O:O.subarray(0,x);if(C<=0)break}if(M.destroy?.(),await M.cancel?.().catch(()=>{return}),C>0){let F=Buffer.alloc(Math.min(C,1048576));while(C>0){let L=Math.min(C,F.length);C-=L,yield F.subarray(0,L)}}}let H=r.length>1&&!e.disjointRoots,D=[],I,U=0;function N(R,k){if(D.length=0,I=void 0,U=0,e.linkedFilesOnly&&!dr(k.mode))throw Error(`Hardlinked file changed type during save: ${R}`);if(e.deferLinkedPath&&k.nlink>1&&dr(k.mode))return e.deferLinkedPath(R),!1;let M=Ge(R,t);if(H){if(i.has(M))return!1;i.add(M)}if(Ys(k.mode)){let L={name:M.endsWith("/")?M:`${M}/`,mode:k.mode&4095,uid:k.uid,gid:k.gid,size:0,mtime:k.mtime,type:"dir",linkname:"",uname:"",gname:"",devmajor:0,devminor:0};o.entries++,o.directories++,e.onEntry?.(L);for(let O of v(L))D.push(O);return!0}if(Vs(k.mode)){let L={name:M,mode:511,uid:k.uid,gid:k.gid,size:0,mtime:k.mtime,type:"symlink",linkname:k.linkname??xn(R),uname:"",gname:"",devmajor:0,devminor:0};o.entries++,o.symlinks++,e.onEntry?.(L);for(let O of v(L))D.push(O);return!1}if(!dr(k.mode))return!1;if(k.nlink>1){let L=`${k.dev}:${k.ino}`,O=a.get(L);if(O!==void 0&&O!==M){let x={name:M,mode:k.mode&4095,uid:k.uid,gid:k.gid,size:0,mtime:k.mtime,type:"hardlink",linkname:O,uname:"",gname:"",devmajor:0,devminor:0};for(let G of S(R))D.push(G);o.entries++,o.hardlinks++,e.onEntry?.(x);for(let G of v(x))D.push(G);return!1}a.set(L,M)}let z=k.size,C={name:M,mode:k.mode&4095,uid:k.uid,gid:k.gid,size:z,mtime:k.mtime,type:"file",linkname:"",uname:"",gname:"",devmajor:0,devminor:0};for(let L of S(R))D.push(L);o.entries++,o.files++,e.onEntry?.(C),e.onFileBytes?.(z),o.uncompressedBytes+=z;let F=Math.ceil(z/K)*K;if(!rt(C)){if(b+K>y)D.push(T());tt(C,f.subarray(b,b+K)),b+=K}else for(let L of v(C))D.push(L);if(F<=y){if(b+F>y)D.push(T());if(z){let L=l?performance.now():0,O=fr(R,Mt);try{let x=0;while(x<z){let G=Bs(O,f,b+x,z-x,null);if(!G)break;x+=G}}finally{ur(O)}if(l)u+=performance.now()-L}b+=F}else{if(b)D.push(T());I=_(R,z),U=F-z}if(c>0&&++d%c===0){let L=globalThis.Bun;if(typeof L?.gc==="function")L.gc(!0)}return!1}let B=performance.now(),A=_t(r);m("nativeWalk",A!==void 0);let P=0,Q=0,W={},ne=Object.entries(hn);if(A&&Zs(e)){m("nativeWalkEncode",!0);let R=()=>Buffer.allocUnsafe(1048576),k={},M={},z={};for(let L of[...r].sort()){if(n?.throwIfAborted(),H){if(s.has(L))continue;s.add(L)}let O=A.symbols.walkOpen(L,l,!0,e.deferLinkedPath!==void 0);if(O<0){if(O===-2||O===-20)continue;throw ct(O,L)}A.symbols.walkWorkspace(O,t);try{for(;;){let x=R(),G=A.symbols.walkNext(O,x,x.length);if(G===0)break;if(G<0)throw ct(G,L);p(G);let te=0;while(te+8<=G){let Ie=x[te],j=x.readUInt32LE(te+4),ye=te+8;if(ye+j>G)throw Error("Truncated native encode segment");if(Ie===0){if(j)yield x.subarray(ye,ye+j)}else for(let mt of st(x.subarray(ye,ye+j),j)){let Ue=mt.reason,_i=l?performance.now():0;N(mt.path,mt);for(let zt of D)yield zt;if(I){for await(let zt of I)yield zt;if(U)yield Buffer.alloc(U)}if(b)yield T();if(k[Ue]=(k[Ue]??0)+1,M[Ue]=(M[Ue]??0)+mt.size,l)z[Ue]=(z[Ue]??0)+performance.now()-_i}te=ye+j}}}finally{for(let[x,G]of ne){let te=A.symbols.walkCounter(O,G);W[x]=(W[x]??0)+te}A.symbols.walkClose(O)}}let C=W.summaryBytes??0;if(C)e.onFileBytes?.(C);o.entries+=W.summaryEntries??0,o.files+=W.summaryFiles??0,o.directories+=W.summaryDirs??0,o.symlinks+=W.summarySymlinks??0,o.hardlinks+=W.summaryHardlinks??0,o.uncompressedBytes+=C;let F=["none","error","type","hardlink","meta","fd"];for(let[L,O]of Object.entries(k)){let x=F[Number(L)]??`reason${L}`;m(`fallback.${x}.count`,O),m(`fallback.${x}.bytes`,M[Number(L)]??0),m(`fallback.${x}.ms`,z[Number(L)]??0)}}else if(A){let R=Buffer.allocUnsafe(262144);for(let k of[...r].sort()){if(n?.throwIfAborted(),H){if(s.has(k))continue;s.add(k)}let M=A.symbols.walkOpen(k,l);if(M<0){if(M===-2||M===-20)continue;throw ct(M,k)}try{for(;;){let z=l?performance.now():0,C=A.symbols.walkNext(M,R,R.length);if(l)P+=performance.now()-z;if(C===0)break;if(C<0)throw ct(C,k);let F=l?performance.now():0,L=st(R,C);if(l)Q+=performance.now()-F;for(let O of L){if(n?.throwIfAborted(),O.kind==="error")throw ct(-O.errno,O.path);N(O.path,O);for(let x of D)yield x;if(I){if(yield*I,U)yield Buffer.alloc(U)}}}}finally{if(l)for(let[z,C]of ne)W[z]=(W[z]??0)+A.symbols.walkCounter(M,C);A.symbols.walkClose(M)}}}else{let R=[...r].sort().reverse();while(R.length>0){n?.throwIfAborted();let k=R.pop();if(H){if(s.has(k))continue;s.add(k)}let M;try{M=$e(k)}catch(F){let L=F.code;if(L==="ENOENT"||L==="ENOTDIR")continue;throw F}let z=N(k,{mode:M.mode,size:M.size,uid:M.uid,gid:M.gid,mtime:ke(M),nlink:M.nlink,ino:M.ino,dev:M.dev});for(let F of D)yield F;if(I){if(yield*I,U)yield Buffer.alloc(U)}if(!z)continue;let C;try{C=dt(k)}catch(F){let L=F.code;if(L==="ENOENT"||L==="ENOTDIR"||L==="EACCES")continue;throw F}C.sort();for(let F=C.length-1;F>=0;F--)R.push(Y.sep==="/"&&k!=="/"?`${k}/${C[F]}`:Y.join(k,C[F]))}}if(l){m("nativeWalkFfiMs",P),m("nativeWalkDecodeMs",Q),m("saveReadMs",u),m("saveLargeReadMs",h);for(let[R,k]of Object.entries(W))m(`nativeWalk.${R}`,k)}if(b)yield f.subarray(0,b);if(e.emitEnd!==!1)yield _e;if(me())m("iterativeWalkMs",performance.now()-B);e.onStats?.(o)}async function*Qs(e){let{workspace:t,roots:r,signal:n}=e,i=new Ln(Math.max(1,parseInt(process.env.FAST_CACHE_PREFETCH??String(Hs),10))),s={entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0},a=Math.max(0,parseInt(process.env.FAST_CACHE_GC_EVERY??"0",10)),o=Tn(),c=me();if(o){yield*Lt(e);return}let d=0,l=performance.now(),u=0,h=(async()=>{let f=new Set,b=new Set,T=new Map,v=async(E)=>{n?.throwIfAborted();let S=Y.resolve(E);if(b.has(S))return;b.add(S);let _;try{_=$e(S)}catch(U){let N=U.code;if(N==="ENOENT"||N==="ENOTDIR")return;throw U}if(e.linkedFilesOnly&&!_.isFile())throw Error(`Hardlinked file changed type during save: ${S}`);if(e.deferLinkedPath&&_.nlink>1&&_.isFile()){e.deferLinkedPath(S);return}let H=Ge(S,t);if(f.has(H))return;if(f.add(H),_.isDirectory()){let N={name:H.endsWith("/")?H:`${H}/`,mode:_.mode&4095,uid:_.uid,gid:_.gid,size:0,mtime:ke(_),type:"dir",linkname:"",uname:"",gname:"",devmajor:0,devminor:0};s.entries++,s.directories++,e.onEntry?.(N),await i.push(N);let B;try{B=dt(S)}catch(A){let P=A.code;if(P==="ENOENT"||P==="ENOTDIR"||P==="EACCES")return;throw A}B.sort();for(let A of B)await v(Y.join(S,A));return}if(_.isSymbolicLink()){let U=xn(S),N={name:H,mode:511,uid:_.uid,gid:_.gid,size:0,mtime:ke(_),type:"symlink",linkname:U,uname:"",gname:"",devmajor:0,devminor:0};s.entries++,s.symlinks++,e.onEntry?.(N),await i.push(N);return}if(!_.isFile())return;if(_.nlink>1){let U=`${_.dev}:${_.ino}`,N=T.get(U);if(N!==void 0){let B={name:H,mode:_.mode&4095,uid:_.uid,gid:_.gid,size:0,mtime:ke(_),type:"hardlink",linkname:N,uname:"",gname:"",devmajor:0,devminor:0};s.entries++,s.hardlinks++,e.onEntry?.(B),await i.push(B);return}T.set(U,H)}let D=_.size,I={name:H,mode:_.mode&4095,uid:_.uid,gid:_.gid,size:D,mtime:ke(_),type:"file",linkname:"",uname:"",gname:"",devmajor:0,devminor:0,absolute:S};if(D<=Ws)if(o)if(c){let U=performance.now();I.data=Cn(S),u+=performance.now()-U}else I.data=Cn(S);else I.prefetch=Js(S),I.prefetch.catch(()=>{return});s.entries++,s.files++,e.onEntry?.(I),await i.push(I)};try{let E=[...r].sort();for(let S of E)await v(S);i.close(),m("producerMs",performance.now()-l),m("producerReadMs",u)}catch(E){throw i.close(E),E}})();function*g(f){let b=Ce(f,{paxPrefix:Y.basename(f.name)||"entry"});for(let T of b.preamble)yield T;yield b.header}let w=async function*(f,b){if(b===0)return;let T=Mn(f),v=b;for await(let E of T){n?.throwIfAborted();let S=E,_=Math.min(S.length,v);if(_>0)v-=_,yield _===S.length?S:S.subarray(0,_);if(v<=0)break}if(T.destroy?.(),await T.cancel?.().catch(()=>{return}),v>0){let E=Buffer.alloc(Math.min(v,1048576));while(v>0){let S=Math.min(v,E.length);v-=S,yield E.subarray(0,S)}}},p=0,y=performance.now();try{while(!0){let f=await i.shift();if(!f)break;n?.throwIfAborted();for(let v of g(f))yield v;if(f.type!=="file")continue;e.onFileBytes?.(f.size),s.uncompressedBytes+=f.size;let b=0;if(f.data){let v=f.data,E=Math.min(v.byteLength,f.size);if(E>0)b=E,yield E===v.byteLength?v:v.subarray(0,E)}else if(f.prefetch){let v=c?performance.now():0,E=await f.prefetch;if(c)p+=performance.now()-v;let S=Math.min(E.byteLength,f.size);if(S>0)b=S,yield S===E.byteLength?E:E.subarray(0,S)}else if(f.absolute)for await(let v of w(f.absolute,f.size))b+=v.byteLength,yield v;if(b<f.size){let v=f.size-b,E=Buffer.alloc(Math.min(v,1048576));while(v>0){let S=Math.min(v,E.length);v-=S,yield E.subarray(0,S)}}let T=f.size%K;if(T!==0)yield Buffer.alloc(K-T);if(a>0&&++d%a===0){let v=globalThis.Bun;if(typeof v?.gc==="function")v.gc(!0)}}if(e.emitEnd!==!1)yield _e;m("consumerMs",performance.now()-y),m("consumerReadMs",p),e.onStats?.(s)}finally{i.close(),await h.catch(()=>{return})}}function mr(e,t,r){return Lt({workspace:e.workspace,roots:t,signal:e.signal,disjointRoots:!0,linkedFilesOnly:!0,reemitParentDirs:!0,emitEnd:!1,onEntry:e.onEntry,onStats:(n)=>Rt(r,n)})}function ea(){return{entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0}}function pr(e){try{let t=JSON.parse(An(e,"utf8"));if(!Array.isArray(t.linkedPaths)||!t.stats)throw Error("Invalid fragment sidecar");return t}catch(t){throw Error(`Cannot read fragment metadata: ${e}`,{cause:t})}}function Rt(e,t){e.entries+=t.entries,e.files+=t.files,e.directories+=t.directories,e.symlinks+=t.symlinks,e.hardlinks+=t.hardlinks,e.uncompressedBytes+=t.uncompressedBytes}function ta(e){let t=0,r=[e];while(r.length>0){let n=r.pop(),i;try{i=$e(n)}catch{continue}if(i.isDirectory()){let s;try{s=dt(n)}catch{continue}for(let a of s)r.push(Y.join(n,a))}else if(i.isFile())t+=i.size}return t}function Rn(e,t){let r=0,n=[...e];while(n.length>0){let i=n.pop(),s;try{s=$e(i)}catch{continue}if(r+=1024,r>t)return!1;if(s.isDirectory()){let a;try{a=dt(i)}catch{continue}for(let o of a)n.push(Y.join(i,o))}else if(s.isFile()){if(r+=s.size,r>t)return!1}}return!0}function ra(e,t,r,n){let i=[],s=0;for(let a=0;a<r;a++){let o=r-a;if(o===1){i.push(e.slice(s));break}let c=0;for(let w=s;w<e.length;w++)c+=t[w]??0;let d=c/o,l=a===0&&n>0?d*Math.min(1,n):d,u=[],h=0,g=e.length-(o-1);while(s<g)if(u.push(e[s]),h+=t[s]??0,s++,h>=l)break;i.push(u)}return i}function lt(e){if(xt()!==null)return null;let t=e.roots[0];if(process.env.FAST_CACHE_FRAGMENT_READY!=="1")return null;if(process.env.FAST_CACHE_PARALLEL_SAVE==="0")return null;if(!t||process.platform!=="linux"&&process.platform!=="darwin"||e.roots.length!==1)return null;let r;try{r=$e(t)}catch{return null}if(!r.isDirectory())return null;let n=dt(t).sort(),i=Math.max(2,parseInt(process.env.FAST_CACHE_PARALLEL_MIN_CHILDREN??"64",10));if(n.length<i)return null;let s=parseInt(process.env.FAST_CACHE_PARALLEL_WORKERS??"0",10),a=Math.min(s>0?s:Math.min(4,Math.max(1,Is().length-1)),n.length);if(a<2)return null;let o=n.map((h)=>Y.join(t,h)),c=Math.max(0,parseFloat(process.env.FAST_CACHE_FIRST_FRAME_FRACTION??"0.5")||0),d=process.env.FAST_CACHE_PARALLEL_BALANCE!=="0",l,u=[];if(d){let h=o.map(ta);l=ra(o,h,a,c);let g=new Map;o.forEach((w,p)=>g.set(w,h[p])),u=l.map((w)=>w.reduce((p,y)=>p+(g.get(y)??0),0))}else{let h=Math.ceil(n.length/a);l=[];for(let g=0;g<n.length;g+=h)l.push(o.slice(g,g+h))}return{root:t,rootStat:r,children:n,groups:l,estimatedBytes:u}}async function*na(e,t){let r=t===void 0?lt(e):t;if(!r){yield*Tt(e);return}let{root:n,rootStat:i,groups:s}=r,a=Fs(Y.join(Us(),"fast-cache-frag-")),o=process.env.FAST_CACHE_FRAGMENT_SCRIPT||"",c=o?[o,"--write-fragment"]:["--write-fragment"],d=s.map((l,u)=>{let h=Y.join(a,`${u}.tar`),g=Y.join(a,`${u}.hardlinks.json`),w=Ds(process.execPath,[...c,h,e.workspace,...l],{env:{...process.env,FAST_CACHE_DEFERRED_HARDLINKS:g},stdio:["ignore","ignore","pipe"]}),p=[];w.stderr?.on("data",(f)=>p.push(f));let y=new Promise((f,b)=>{w.on("error",b),w.on("exit",(T)=>f(T??1))});return{child:w,output:h,sidecar:g,exited:y,stderr:p}});try{let l=Ge(n,e.workspace),u={name:l.endsWith("/")?l:`${l}/`,mode:i.mode&4095,uid:i.uid,gid:i.gid,size:0,mtime:ke(i),type:"dir",linkname:"",uname:"",gname:"",devmajor:0,devminor:0},h=Ce(u,{paxPrefix:Y.basename(u.name)||"entry"});for(let p of h.preamble)yield p;yield h.header;for(let p of d){let y=await p.exited;if(y!==0)throw Error(`Save fragment failed (${y}): ${Buffer.concat(p.stderr).toString("utf8").slice(-2e3)}`);let f=_n(p.output);for await(let b of f)yield b;Sn(p.output,{force:!0})}let g=[],w=ea();for(let p of d){let y=pr(p.sidecar);Rt(w,y.stats);for(let f of y.linkedPaths)g.push(f)}if(g.length)yield*mr(e,g,w);if(w.entries++,w.directories+=1,e.emitEnd!==!1)yield _e;m("parallelFragments",s.length),m("deferredHardlinks",w.hardlinks),e.onStats?.(w)}finally{for(let l of d)if(l.child.exitCode===null)l.child.kill("SIGKILL");Sn(a,{recursive:!0,force:!0})}}function gr(e,t){if(xt()!==null&&wn(e))return lr(kn(e));if((process.platform==="linux"||process.platform==="darwin")&&e.roots.length===1&&process.env.FAST_CACHE_PARALLEL_SAVE!=="0")return lr(na(e,t));return Tt(e)}var Ws=1048576,Hs=64,hr=61440,$s=16384,Gs=32768,Ks=40960,qs,Mt;var Ot=de(()=>{Z();ir();vn();nt();qs=process.platform==="darwin"?{2:"ENOENT",12:"ENOMEM",13:"EACCES",20:"ENOTDIR",22:"EINVAL",24:"EMFILE",55:"ENOBUFS",62:"ELOOP",63:"ENAMETOOLONG"}:{2:"ENOENT",12:"ENOMEM",13:"EACCES",20:"ENOTDIR",22:"EINVAL",24:"EMFILE",36:"ENAMETOOLONG",40:"ELOOP",105:"ENOBUFS"};Mt=En.O_RDONLY|(En.O_NOFOLLOW??0)});import{createWriteStream as Ao,writeFileSync as xo}from"node:fs";async function Si(e,t,r){let n=performance.now(),i=process.cpuUsage(),s=Ao(e,{highWaterMark:1048576}),a=process.env.FAST_CACHE_DEFERRED_HARDLINKS,o=[],c,d={workspace:t,roots:r,disjointRoots:!0,deferLinkedPath:a?(g)=>o.push(g):void 0,emitEnd:!1,onStats:(g)=>{c=g}},l=process.env.FAST_CACHE_FRAGMENT_COMPRESSION,u=Tt(d),h=l==="zstd"||l==="gzip"?Ne(u,l==="gzip"?"gzip":"zstd-without-long"):u;try{for await(let g of h)if(!s.write(g))await new Promise((w,p)=>{s.once("drain",w),s.once("error",p)})}finally{await new Promise((g,w)=>s.end((p)=>p?w(p):g()))}if(a){let g=process.cpuUsage(i);xo(a,JSON.stringify({linkedPaths:o,cpuUserMs:g.user/1e3,cpuSystemMs:g.system/1e3,wallMs:performance.now()-n,stats:c??{entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0}}))}}var Ci=de(()=>{Ot();Fe();oe()});var Je={timeOriginMs:performance.timeOrigin,firstModulePerfMs:performance.now(),firstModuleEpochMs:performance.timeOrigin+performance.now()};function Wt(e){let t=process.env[e];if(t===void 0||t==="")return;let r=Number(t);return Number.isFinite(r)&&r>0?r:void 0}function Le(e){return Math.round(e*10)/10}function Nr(e,t){let r=Wt("FAST_CACHE_SPAWN_EPOCH_MS"),n=Wt("FAST_CACHE_BOOTSTRAP_LOADED_MS"),i=Wt("FAST_CACHE_BOOTSTRAP_HANDOFF_MS"),s=r??Je.timeOriginMs,a=Je.timeOriginMs+t,o={};if(n!==void 0)o.startupSpawnToBootstrapLoadedMs=Le(n-s),o.startupBootstrapLoadedToHandoffMs=i!==void 0?Le(i-n):0;else o.startupSpawnToBootstrapLoadedMs=0,o.startupBootstrapLoadedToHandoffMs=0;if(i!==void 0)o.startupHandoffToRuntimeMs=Le(Je.timeOriginMs-i);else o.startupHandoffToRuntimeMs=0;return o.startupRuntimeToFirstModuleMs=Le(Je.firstModulePerfMs),o.startupFirstModuleToEntryMs=Le(e-Je.firstModulePerfMs),o.startupEntryToMetricsBeginMs=Le(t-e),o.startupSpawnToMetricsBeginMs=Le(a-s),o}var Ht=globalThis.fetch;if(process.platform!=="win32"&&process.env.FAST_CACHE_PRECONNECT!=="0"&&Ht&&typeof Ht.preconnect==="function")for(let e of["ACTIONS_RESULTS_URL","ACTIONS_CACHE_URL"]){let t=process.env[e];if(!t)continue;try{let r=Ht.preconnect(t);if(r&&typeof r.catch==="function")r.catch(()=>{return})}catch{}}we();Z();we();Z();function Ti(){let e=process.env.GITHUB_SERVER_URL;if(!e)return!1;let t=new URL(e).hostname.toLowerCase();return t!=="github.com"&&![".ghe.com",".localhost"].some((r)=>t.endsWith(r))}function Ze(){if(Ti())return"v1";return process.env.ACTIONS_CACHE_SERVICE_V2?"v2":"v1"}function wt(){if(Ze()==="v2")return process.env.ACTIONS_RESULTS_URL||"";return process.env.ACTIONS_CACHE_URL||process.env.ACTIONS_RESULTS_URL||""}function Kr(){if(Ze()==="v2")return!!process.env.ACTIONS_RESULTS_URL;return!!process.env.ACTIONS_CACHE_URL}var Ri=["none","read","write","write-only"];function bt(){return(process.env.ACTIONS_CACHE_MODE||"").trim().toLowerCase()}function Yr(e=bt()){if(!Ri.includes(e))return!0;return e==="write"||e==="write-only"}function Oe(){let e=process.env.ACTIONS_RUNTIME_TOKEN;if(!e)throw Error("Unable to get the ACTIONS_RUNTIME_TOKEN env variable");return e}we();oe();ue();Z();Fe();import{chmodSync as yc,closeSync as wc,constants as qi,fchmodSync as bc,futimesSync as kc,lstatSync as vc,mkdirSync as Ec,openSync as Sc,realpathSync as _c,unlinkSync as Ac,utimesSync as xc,writeSync as Lc,writevSync as Mc}from"node:fs";ue();Z();nt();import{createRequire as Vi}from"node:module";var ac=Vi(import.meta.url);var Nc=Promise.resolve();var Fc=qi.O_NOFOLLOW??0;ue();import{constants as er}from"node:fs";import{readdir as Ji,realpath as ji,stat as sn}from"node:fs/promises";import*as rr from"node:os";import*as q from"node:path";var Xi=/[*?[]/;function Ct(){let e=process.env.GITHUB_WORKSPACE;return e?q.resolve(e):process.cwd()}function Zi(e){if(e==="~")return rr.homedir();if(e.startsWith("~/")||e.startsWith("~\\"))return q.join(rr.homedir(),e.slice(2));return e}function Qi(e){let t=e.trim();if(!t)return t;t=Zi(t);let r=t.split(/[\\/]+/);for(let n=0;n<r.length;n++){if(r[n]==="..")throw new be(`Invalid pattern '${e}'. Relative pathing '.' and '..' is not allowed.`);if(r[n]==="."&&n!==0)throw new be(`Invalid pattern '${e}'. Relative pathing '.' and '..' is not allowed.`)}return t}function es(e){let t=e.trim(),r=!1;while(t.startsWith("!"))r=!r,t=t.slice(1).trim();return{negate:r,value:t}}function ts(e,t){return q.isAbsolute(e)?q.normalize(e):q.resolve(t,e)}function rs(e){return Xi.test(e)}function ns(e){let t=e.replace(/\\/g,"/"),r="";for(let n=0;n<t.length;n++){let i=t[n];if(i==="*")if(t[n+1]==="*")if(n++,t[n+1]==="/")n++,r+="(?:.*/)?";else r+=".*";else r+="[^/]*";else if(i==="?")r+="[^/]";else if(i==="["){let s=n+1;if(t[s]==="!"||t[s]==="^")s++;if(t[s]==="]")s++;while(s<t.length&&t[s]!=="]")s++;if(s>=t.length)r+="\\[";else{let a=t.slice(n+1,s);if(a.startsWith("!"))a=`^${a.slice(1)}`;r+=`[${a}]`,n=s}}else if("\\^$+.|(){}".includes(i))r+=`\\${i}`;else r+=i}return new RegExp(`^${r}$`)}function an(e,t){let r=e.replace(/\\/g,"/"),n=t.replace(/\\/g,"/"),i=globalThis.Bun;if(i?.Glob)try{return new i.Glob(r).match(n)}catch{}return ns(r).test(n)}async function is(e,t){let r=globalThis.Bun;if(!r?.Glob)return ss(e,t);let n=[],i=new r.Glob(e);for await(let s of i.scan({cwd:t,dot:!0,onlyFiles:!1,followSymlinks:!1,absolute:!1}))n.push(s);return n}async function on(e,t,r,n,i){i?.throwIfAborted();let s;try{s=await ji(e)}catch{s=e}if(n.has(s))return;n.add(s);let a;try{a=await Ji(e,{withFileTypes:!0})}catch{return}for(let o of a){let c=q.join(e,o.name),d=q.relative(e,c).split(q.sep).join("/");if(an(t,d))r.push(c);if(o.isDirectory())await on(c,t,r,n,i)}}async function ss(e,t){let r=[];return await on(t,e.split(q.sep).join("/"),r,new Set),r}async function tr(e){try{return await sn(e),!0}catch{return!1}}async function cn(e,t=Ct(),r){let n=[],i=[];for(let c of e){if(!c)continue;let d=c.trim();if(!d||d.startsWith("#"))continue;let{negate:l,value:u}=es(d);if(!u)continue;let h=Qi(u),g=ts(h,t);if(l)i.push(g);else n.push(g)}let s=new Set;for(let c of n){r?.throwIfAborted();let d=q.parse(c),u=c.slice(d.root.length).split(q.sep).filter(Boolean),h=0;for(let f of u){if(rs(f))break;h++}let g=h>0?q.join(d.root,...u.slice(0,h)):d.root;if(h===u.length){if(await tr(g))s.add(g);continue}let w=u.slice(h).join("/")||"**",p;try{p=await sn(g)}catch{continue}if(!p.isDirectory())continue;let y=await is(w,g);for(let f of y){let b=q.resolve(g,f);if(await tr(b))s.add(b)}if(/(^|\/)\*\*$/.test(w)&&await tr(g))s.add(g)}let a=[];for(let c of[...s].sort()){let d=!1;for(let l of i)if(an(l,c)){d=!0;break}if(!d)a.push(c)}let o=a.map((c)=>{let d=q.relative(t,c);return d===""?".":d.split(q.sep).join("/")});return{roots:a,names:o,workspace:t}}var zc=er.S_IXUSR|er.S_IXGRP|er.S_IXOTH;oe();Z();Fe();nt();Ot();import{createReadStream as On,createWriteStream as ia,mkdtempSync as sa,rmSync as Nn,statSync as Nt}from"node:fs";import{pipeline as aa}from"node:stream/promises";import{spawn as oa}from"node:child_process";import*as Be from"node:path";import{tmpdir as ca}from"node:os";function da(){return{entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0}}function la(e){let t=Buffer.allocUnsafe(8+e.byteLength);return t.writeUInt32LE(407710288,0),t.writeUInt32LE(e.byteLength,4),Buffer.from(e).copy(t,8),t}function pe(e){return la(Buffer.from(JSON.stringify(e),"utf8"))}var yr=new Uint8Array([81,42,77,24,0,0,0,0]);async function Fn(e,t){async function*r(){yield*e}let n=[];for await(let i of Ne(r(),t))n.push(Buffer.from(i));return Buffer.concat(n)}function ua(e,t){let r=Ge(t.root,e.workspace);return{name:r.endsWith("/")?r:`${r}/`,mode:t.rootStat.mode&4095,uid:t.rootStat.uid,gid:t.rootStat.gid,size:0,mtime:ke(t.rootStat),type:"dir",linkname:"",uname:"",gname:"",devmajor:0,devminor:0}}function fa(e){let t=Ce(e,{paxPrefix:Be.basename(e.name)||"entry"});return[...t.preamble,t.header]}function Pn(e,t,r){if(t==="gzip")return;let n=r===void 0?lt(e):r;if(!n)return;return ha(e,n)}async function*ha(e,t){let r=ua(e,t),n=sa(Be.join(ca(),"fast-cache-frame-")),i=process.env.FAST_CACHE_FRAGMENT_SCRIPT||"",s=i?[i,"--write-fragment"]:["--write-fragment"],a=t.groups.map((A,P)=>({index:P,group:A,output:Be.join(n,`${P}.zst`),sidecar:Be.join(n,`${P}.json`),stderr:[],settledBytes:0,readBytes:0,removed:!1,started:!1})),o=da(),c=[],d=0,l=0,u=0,h=4194304,g=0,w=0,p=0,y=0,f=0,b=0,T=0,v=0,E=0,S=[];function _(){if(!me())return;let A=0;for(let P of a){if(P.removed)continue;try{A+=Nt(P.output).size}catch{}}if(y++,A<=p)return;p=A;try{let P=process.memoryUsage();f=P.heapUsed,b=P.arrayBuffers,T=P.external,v=P.rss}catch{}}let H=Math.max(1,Math.min(a.length,parseInt(process.env.FAST_CACHE_FRAGMENT_CONCURRENCY??"0",10)||a.length)),D=0,I=0,U=0,N=!1;function B(){while(!N&&U<a.length&&D<H){let A=a[U++];if(A.started=!0,D++,D>I)I=D;let P=oa(process.execPath,[...s,A.output,e.workspace,...A.group],{env:{...process.env,FAST_CACHE_FRAGMENT_COMPRESSION:"zstd",FAST_CACHE_ZSTD_WORKERS:"0",FAST_CACHE_DEFERRED_HARDLINKS:A.sidecar},stdio:["ignore","ignore","pipe"]});A.child=P,P.stderr?.on("data",(W)=>A.stderr.push(W));let Q=new Promise((W,ne)=>{P.on("error",ne),P.on("exit",(R)=>W(R??1))});A.exited=Q,Q.then((W)=>{if(D--,W!==0)N=!0;else{try{A.settledBytes=Nt(A.output).size}catch{A.settledBytes=0}if(g+=A.settledBytes,S.push(A.settledBytes),l+=A.settledBytes,l>u)u=l;_()}B()}).catch(()=>{D--,N=!0,B()})}}B();try{yield pe({t:"FCA",v:1});let P=await Fn(fa(r),"zstd-without-long");yield pe({t:"f",k:"root",n:P.byteLength}),yield P;for(let R of a){B();let k=R.exited;if(!k)throw Error(`Save fragment ${R.index} was never started`);let M=await k;if(M!==0)throw Error(`Save fragment failed (${M}): ${Buffer.concat(R.stderr).toString("utf8").slice(-2e3)}`);let z=pr(R.sidecar);Rt(o,z.stats),d+=(z.cpuUserMs??0)+(z.cpuSystemMs??0);for(let x of z.linkedPaths)c.push(x);l-=R.settledBytes,R.settledBytes=0;let C=Nt(R.output).size;yield pe({t:"f",k:"fragment",n:C}),_();let L=On(R.output),O=0;for await(let x of L){if(w+=x.byteLength,R.readBytes+=x.byteLength,x.byteLength>E)E=x.byteLength;if(O+=x.byteLength,O>=h)O=0,_();yield x}R.removed=!0,Nn(R.output,{force:!0}),_()}if(c.length){let R=mr(e,c,o),k=Be.join(n,"linked.zst");await aa(Ne(R,"zstd-without-long"),ia(k)),yield pe({t:"f",k:"links",n:Nt(k).size}),yield*On(k)}let W=await Fn([_e],"zstd-without-long");yield pe({t:"f",k:"tail",n:W.byteLength}),yield W,o.entries++,o.directories+=1,ee("archive.uncompressed",o.uncompressedBytes),e.onFileBytes?.(o.uncompressedBytes),yield pe({t:"end"}),m("parallelFragments",t.groups.length),m("frameEstimatedBytes",t.estimatedBytes),m("frameConcurrencyLimit",H),m("frameConcurrencyMax",I),m("deferredHardlinks",o.hardlinks),m("framedArchive",!0),m("frameWorkerCpuMs",d),m("frameOrderWaitMaxBytes",u),m("frameSpoolWrittenBytes",g),m("frameSpoolReadBytes",w),m("frameSpoolMaxBytes",p),m("frameSpoolSamples",y),m("frameSpoolMaxHeapUsedBytes",f),m("frameSpoolMaxArrayBuffersBytes",b),m("frameSpoolMaxExternalBytes",T),m("frameSpoolMaxRssBytes",v),m("frameSpoolMaxReadChunkBytes",E),m("frameSpoolFragmentBytes",S),e.onStats?.(o)}finally{for(let A of a)if(A.child&&A.child.exitCode===null)A.child.kill("SIGKILL");Nn(n,{recursive:!0,force:!0})}}Z();Fe();oe();import{createHash as pa}from"node:crypto";import{accessSync as ga,constants as ya,statSync as wa}from"node:fs";import*as Bn from"node:path";function ba(e){let t=globalThis.Bun?.CryptoHasher;if(t)try{return new t("sha256").update(e).digest("hex")}catch{}return pa("sha256").update(e).digest("hex")}function Ft(e,t,r=!1,n=process.platform){let i=e.slice();if(t)i.push(t);if(n==="win32"&&!r)i.push("windows-only");return i.push(Vr),ba(i.join("|"))}function ka(e){let t=process.env.PATH??"",r=process.platform==="win32"?";":":",n=process.platform==="win32"?(process.env.PATHEXT??".EXE;.CMD;.BAT;.COM").split(";"):[""];for(let i of t.split(r)){if(!i)continue;for(let s of n){let a=Bn.join(i,`${e}${s}`);try{if(!wa(a).isFile())continue;if(process.platform!=="win32")ga(a,ya.X_OK);return a}catch{}}}return}function wr(){let e=(process.env.FAST_CACHE_COMPRESSION??"").trim().toLowerCase();if(e==="gzip")return"gzip";if(e==="zstd"||e==="zstd-without-long")return"zstd-without-long";let t=globalThis.Bun?.which;if(typeof t==="function")try{if(t("zstd"))return"zstd-without-long";return"gzip"}catch{}return ka("zstd")?"zstd-without-long":"gzip"}oe();ue();we();we();oe();ue();Z();Z();import*as Bt from"node:https";import*as zn from"node:tls";var va=[8,0,3,6,19,31,12,4,11,14,5,32,2,10,7,13,15,30,1,18,9,16,17],br=va.map((e)=>`productionresultssa${e}.blob.core.windows.net`),Dn=0,Ea=50,Sa=120,Ca=3e3,_a=3e4;function In(){let e=process.env.FAST_CACHE_PRECONNECT_COUNT,t=e===void 0?Dn:Number(e);if(!Number.isFinite(t))return br.slice(0,Dn);return br.slice(0,Math.max(0,Math.min(br.length,Math.floor(t))))}function Wn(){let e=Number(process.env.FAST_CACHE_PRECONNECT_WAIT_MS);return Number.isFinite(e)&&e>=0?e:Sa}var ge=!1,kr=0,Ke=0,fe,Ae,Ye,Pt=[],ut=0,Un=0;function Aa(){if(process.platform==="win32")return!0;if(process.env.FAST_CACHE_PRECONNECT==="0")return!0;for(let e of["HTTPS_PROXY","https_proxy","HTTP_PROXY","http_proxy","ALL_PROXY","all_proxy"])if(process.env[e])return!0;if(typeof Bun>"u"||typeof Bun.connect!=="function")return!0;return!1}function xa(){let e=Number(process.env.FAST_CACHE_PRECONNECT_THRESHOLD_MS);return Number.isFinite(e)&&e>=0?e:Ea}function La(e,t){let r=performance.now();return new Promise((n,i)=>{let s=!1,a=setTimeout(()=>{if(s)return;s=!0,i(Error("TCP probe timed out"))},3e3);a.unref?.();let o=Bun.connect;o({hostname:e,port:t,socket:{open(c){if(s)return;s=!0,clearTimeout(a);let d=performance.now()-r;try{if(typeof c.end==="function")c.end();else c.terminate?.()}catch{}n(d)},data(){},close(){},error(){}}}).catch((c)=>{if(s)return;s=!0,clearTimeout(a),i(c)})})}function ft(e){if(e.timer)clearTimeout(e.timer),e.timer=void 0;try{e.socket.destroy()}catch{}}function vr(){if(Ye)clearTimeout(Ye),Ye=void 0;Pt=[]}function Ma(e,t,r){let n=zn.connect({host:e,port:443,servername:e,rejectUnauthorized:!0,ALPNProtocols:["http/1.1"]}),i={host:e,socket:n,ready:Promise.resolve()};i.ready=new Promise((s,a)=>{i.timer=setTimeout(()=>{if(i.readyMs!==void 0||i.error)return;i.error="preconnect timed out",ft(i),a(Error(i.error))},Ca),i.timer.unref?.(),n.once("secureConnect",()=>{if(i.error)return;if(i.timer)clearTimeout(i.timer),i.timer=void 0;i.readyMs=performance.now()-r,s()}),n.once("error",(o)=>{if(i.error)return;if(i.timer)clearTimeout(i.timer),i.timer=void 0;i.error=String(o),a(o)})}),i.ready.catch(()=>{return}),n.on("error",()=>{return}),t.set(e,i),ut++,m("uploadPreconnectLaunched",ut)}function Ta(e){let t=new Map,r=performance.now();Un=e.length,ut=0,Pt=e.slice(),m("uploadPreconnectPlanned",Un),m("uploadPreconnectLaunched",0);let n=Number(process.env.FAST_CACHE_PRECONNECT_BATCH),i=Number.isFinite(n)&&n>=1?Math.floor(n):4,s=Number(process.env.FAST_CACHE_PRECONNECT_STAGGER_MS),a=Number.isFinite(s)&&s>=0?Math.floor(s):10,o=()=>{Ye=void 0;let c=Pt.splice(0,i);for(let d of c)Ma(d,t,r);if(Pt.length>0)Ye=setTimeout(o,a),Ye.unref?.()};return o(),t}function Hn(){if(ge||Aa())return;if(!process.env.ACTIONS_CACHE_SERVICE_V2)return;if(In().length===0)return;let e=process.env.ACTIONS_RESULTS_URL;if(!e)return;let t;try{t=new URL(e)}catch{return}if(t.protocol!=="https:"||t.port)return;ge=!0,kr=performance.now();let r=++Ke,n=xa(),i=!1,s=!1,a=()=>{if(i)return;i=!0;let l=In();if(m("uploadPreconnectCandidateDelayMs",Math.round((performance.now()-kr)*10)/10),l.length===0){m("uploadPreconnectCandidates",0),m("uploadPreconnectPlanned",0),ge=!1;return}fe=Ta(l),m("uploadPreconnectCandidates",fe.size)},o=!1,c=()=>{if(r!==Ke||!ge||s)return;if(!o){o=!0,setTimeout(c,0).unref?.();return}a()},d=setTimeout(c,n);d.unref?.(),La(t.hostname,443).then((l)=>{if(s=!0,clearTimeout(d),r!==Ke||!ge)return;if(m("uploadPreconnectProbeMs",Math.round(l*10)/10),l>n)a();else{if(fe){vr();for(let u of fe.values())ft(u);fe=void 0}ge=!1}},()=>{if(s=!0,clearTimeout(d),r!==Ke)return;if(!fe)ge=!1})}function $n(e){if(Ae)Ae.release();vr();let t=fe;if(fe=void 0,Ke++,!t){ge=!1;return}let r=e.toLowerCase(),n=t.get(r);m("uploadPreconnectHost",r),m("uploadPreconnectCandidates",ut),m("uploadPreconnectLaunchedAtClaim",ut),m("uploadPreconnectClaimed",n!==void 0),m("uploadPreconnectClaimMs",Math.round((performance.now()-kr)*10)/10),m("uploadPreconnectReadyMs",n?.readyMs===void 0?null:Math.round(n.readyMs*10)/10);for(let a of t.values())if(a!==n)ft(a);if(ge=!1,!n)return;let i=!1,s={host:r,socket:n.socket,ready:n.ready,isReady:()=>n.readyMs!==void 0&&!n.error,isUsable:()=>!n.error&&!n.socket.destroyed,release:()=>{if(i)return;if(i=!0,ft(n),Ae===s)Ae=void 0}};return Ae=s,s}function Dt(){if(Ke++,ge=!1,vr(),fe){for(let e of fe.values())ft(e);fe=void 0}if(Ae)Ae.release(),Ae=void 0}class Gn extends Bt.Agent{socket;constructor(e){super({keepAlive:!1,maxSockets:1}),this.socket=e}createConnection(e,t){let r=this.socket;if(this.socket=void 0,r)return r;return super.createConnection(e,t)}}function Kn(e,t,r,n,i){let s=new URL(e);if(s.protocol!=="https:")return Promise.reject(Error("preconnected upload requires https"));let a=Number(process.env.FAST_CACHE_SOCKET_TIMEOUT_MS),o=Number.isFinite(a)&&a>0?a:_a,c=new Gn(n.socket),d=Buffer.isBuffer(t)?t:Buffer.from(t.buffer,t.byteOffset,t.byteLength);return new Promise((l,u)=>{let h=!1,g=(y,f)=>{if(h)return;if(h=!0,i?.removeEventListener("abort",p),y)u(y);else l(f)},w=Bt.request({protocol:"https:",hostname:s.hostname,port:s.port||443,path:`${s.pathname}${s.search}`,method:"PUT",agent:c,signal:i,headers:{...r,"Content-Length":String(d.byteLength)}},(y)=>{let f=[],b=0;y.on("data",(T)=>{if(b>=65536)return;let v=Buffer.from(T),E=Math.min(v.byteLength,65536-b);f.push(v.subarray(0,E)),b+=E}),y.on("error",(T)=>g(T)),y.on("aborted",()=>g(Error("upload response aborted"))),y.on("end",()=>{if(y.complete===!1){g(Error("upload response incomplete"));return}g(null,{status:y.statusCode??0,statusText:y.statusMessage??"",body:Buffer.concat(f).toString("utf8")})})});function p(){w.destroy(Error("upload aborted"))}if(i?.aborted)p();else i?.addEventListener("abort",p,{once:!0});w.setTimeout(o,()=>{w.destroy(Error("upload timed out"))}),w.on("error",(y)=>g(y)),w.end(d)}).finally(()=>{c.destroy(),n.release()})}function qe(e){return new Promise((t)=>setTimeout(t,e))}function Jn(e){if(process.platform==="win32"||process.env.FAST_CACHE_PRECONNECT==="0")return;let t=globalThis.fetch;if(!t||typeof t.preconnect!=="function")return;try{let r=t.preconnect(e);if(r&&typeof r.catch==="function")r.catch(()=>{return})}catch{}}function Ve(e){return e===429||e===502||e===503||e===504||e>=500}var ce={requests:0,retries:0,status429:0,status503:0};function Er(e,t){if(ce.requests++,e===429)ce.status429++;if(e===503)ce.status503++;if(t)ce.retries++}function jn(e,t){return`${e.endsWith("/")?e:`${e}/`}${t}`}async function ht(e,t,r={}){let n=r.attempts??jr,i=r.delayMs??Xr,s;for(let a=1;a<=n;a++){let o=new Headers(t.headers);if(o.set("User-Agent",kt),r.token)o.set("Authorization",`Bearer ${r.token}`);for(let[c,d]of Object.entries(r.headers??{}))o.set(c,d);try{let c=await fetch(e,{...t,headers:o,signal:r.signal});Er(c.status,!c.ok&&a<n&&Ve(c.status));let d=await c.text(),l;try{l=d?JSON.parse(d):{}}catch{l={}}if(c.ok)return{status:c.status,headers:c.headers,body:l,text:d};let u=l.message??l.msg??d??`Cache service responded with ${c.status}`;if(a<n&&Ve(c.status)){re(`HTTP ${c.status} from ${e}; retrying in ${i} ms`),await qe(i),s=new J(u,c.status);continue}throw new J(u,c.status)}catch(c){if(c instanceof J&&!Ve(c.statusCode??0))throw c;if(s=c,a<n){re(`Request to ${e} failed: ${c.message}; retrying`),await qe(i);continue}throw c}}throw s instanceof Error?s:Error(String(s))}function Ra(e){let t=0;for(let r of e)t+=r.byteLength;return t}function Oa(e,t){let r=e.slice(),n=0;return new ReadableStream({pull(i){while(n<r.length){let s=r[n++];if(s.byteLength>0){i.enqueue(s);return}}if(t)t.settled=!0;i.close()},cancel(){if(t)t.settled=!0}})}function Xn(e,t,r){if(t===0){if(r)r.settled=!0;return{body:new Uint8Array(0)}}return{body:Oa(e,r),duplex:"half"}}class Zn{blockSize;capacity;free=[];allocated=0;constructor(e,t){this.blockSize=e;this.capacity=t}acquire(){let e=this.free.pop();if(e)return e;if(this.allocated>=this.capacity)throw Error(`Upload buffer pool exhausted (${this.capacity} blocks of ${this.blockSize} bytes)`);return this.allocated++,Buffer.allocUnsafe(this.blockSize)}release(e){this.free.push(e)}stats(){return{capacity:this.capacity,allocated:this.allocated,free:this.free.length}}}class Sr{blockSize;parts=[];used=0;pooled;mode;pool;copiedBytes=0;ownedBytes=0;compactedBytes=0;quarantined=0;constructor(e,t){this.blockSize=e;this.pool=new Zn(e,t+1)}get pending(){return this.used}append(e,t,r,n){if(this.used===0&&this.mode===void 0)this.mode=n?"owned":"pooled";let i=e.subarray(t,t+r);if(this.mode==="owned"){if(n)if(e.buffer.byteLength>r*2)i=Buffer.from(i),this.compactedBytes+=r;else this.ownedBytes+=r;else i=Buffer.from(i),this.copiedBytes+=r;this.parts.push(i)}else{let s=this.pooled;if(!s)s=this.pool.acquire(),this.pooled=s;s.set(i,this.used),this.copiedBytes+=r}this.used+=r}take(){if(this.used===0)return;if(this.pooled)this.parts.push(this.pooled.subarray(0,this.used));let e={parts:this.parts,size:this.used,pooled:this.pooled};return this.parts=[],this.used=0,this.pooled=void 0,e}release(e,t=!0){if(e.parts.length=0,e.pooled){if(t)this.pool.release(e.pooled);else this.quarantined++;e.pooled=void 0}}stats(){let e=this.pool.stats();return{uploadBufferPoolCapacity:e.capacity,uploadBufferPoolAllocated:e.allocated,uploadBufferPoolQuarantined:this.quarantined,uploadSinkCopiedBytes:this.copiedBytes,uploadSinkOwnedBytes:this.ownedBytes,uploadSinkCompactedBytes:this.compactedBytes}}}function Na(e){let t=e.status===429||e.status===502||e.status===503||e.status===504||e.status>=500;if(Er(e.status,t),e.status<200||e.status>=300)throw new J(e.body||`Upload failed with ${e.status}`,e.status)}function Fa(e,t,r){if(e.isReady())return Promise.resolve(e.isUsable());if(!e.isUsable()||t<=0||r?.aborted)return Promise.resolve(!1);return new Promise((n)=>{let i=!1,s=(c)=>{if(i)return;i=!0,clearTimeout(o),r?.removeEventListener("abort",a),n(c)},a=()=>s(!1),o=setTimeout(()=>s(!1),t);o.unref?.(),r?.addEventListener("abort",a,{once:!0}),e.ready.then(()=>s(e.isUsable()),()=>s(!1))})}async function Yn(e,t,r,n,i){let s=()=>{ee("upload",t.byteLength),n.onUploaded?.(t.byteLength)};if(!i.isUsable()){m("uploadPreconnectUsed","unusable"),i.release(),await De(e,t,r,n);return}if(n.signal?.aborted){i.release(),await De(e,t,r,n);return}let a=i.isReady(),o=performance.now(),c=await Fa(i,Wn(),n.signal);if(m("uploadPreconnectWaitMs",Math.round((performance.now()-o)*10)/10),!c){m("uploadPreconnectUsed","timeout"),i.release(),await De(e,t,r,n);return}try{let d=await Kn(e,t,r,i,n.signal);Na(d),m("uploadPreconnectUsed",a?"ready":"waited"),s();return}catch(d){if(m("uploadPreconnectUsed","failed"),i.release(),n.signal?.aborted)throw d}await De(e,t,r,n)}async function De(e,t,r,n,i){let s=Array.isArray(t)?t:void 0,a=s?Ra(s):t.byteLength,o=4,c;for(let d=1;d<=4;d++){let l=s&&a>0?{settled:!1}:void 0;try{let u={method:"PUT",headers:{...r,"Content-Length":String(a)},signal:n.signal};if(s){let w=Xn(s,a,l);if(u.body=w.body,w.duplex)u.duplex=w.duplex}else u.body=t;let h;try{h=await fetch(e,u)}finally{if(l&&!l.settled&&i)i.settled=!1}if(Er(h.status,!h.ok&&d<4&&Ve(h.status)),h.ok){ee("upload",a),n.onUploaded?.(a),await h.arrayBuffer().catch(()=>{return});return}let g=await h.text().catch(()=>"");if(d<4&&Ve(h.status)){await qe(250*d),c=new J(g||`Upload failed with ${h.status}`,h.status);continue}throw new J(g||`Upload failed with ${h.status}`,h.status)}catch(u){if(c=u,n.signal?.aborted)throw u;if(d<4){await qe(250*d);continue}throw u}}throw c instanceof Error?c:Error(String(c))}function Pa(e){return Buffer.from(e.toString(16).padStart(16,"0"),"ascii").toString("base64")}function Vn(e,t){let r=new URL(e);for(let[n,i]of Object.entries(t))r.searchParams.set(n,i);return r.toString()}class Cr{url;blockSize;concurrency;signal;startedAt;builder;index=0;ids=[];inflight=new Set;startedBlocks=!1;totalSize=0;uploadRequestMs=0;firstUploadAt;failure;preconnected;constructor(e,t={}){this.url=e,this.blockSize=Math.max(4194304,t.blockSize??33554432),this.concurrency=Math.max(1,t.concurrency??6),this.signal=t.signal,this.startedAt=t.startedAt,this.builder=new Sr(this.blockSize,this.concurrency);try{let r=new URL(e);if(r.protocol==="https:")this.preconnected=$n(r.hostname)}catch{}if(!this.preconnected)Jn(this.url)}async write(e,t={}){this.totalSize+=e.byteLength;let r=t.owned===!0,n=0;while(n<e.byteLength){let i=Math.min(e.byteLength-n,this.blockSize-this.builder.pending);if(this.builder.append(e,n,i,r),n+=i,this.builder.pending===this.blockSize)await this.flushBlock()}}async flushBlock(){let e=this.builder.take();if(!e)return;let t=this.index++,r=t===0?this.preconnected:void 0;if(r)this.preconnected=void 0;else if(this.preconnected)this.preconnected.release(),this.preconnected=void 0;this.startedBlocks=!0;let n=Pa(t);this.ids.push(n);let i=Vn(this.url,{comp:"block",blockid:n});if(this.firstUploadAt===void 0)this.firstUploadAt=performance.now();let s=performance.now(),a={settled:!0},o={"x-ms-blob-type":"BlockBlob","x-ms-version":"2023-11-03","Content-Type":"application/octet-stream"},d=process.env.FAST_CACHE_UPLOAD_CONTIGUOUS==="1"||r?Buffer.concat(e.parts):e.parts,l;if(l=(r?Yn(i,d,o,{signal:this.signal},r):De(i,d,o,{signal:this.signal},a)).then(()=>{this.builder.release(e,a.settled)},(u)=>{throw this.builder.release(e,!1),this.failure??=u,u}).finally(()=>{this.uploadRequestMs+=performance.now()-s,this.inflight.delete(l)}),l.catch(()=>{return}),this.inflight.add(l),this.inflight.size>=this.concurrency)await Promise.race(this.inflight)}async finish(){if(!this.startedBlocks){let e=this.builder.take(),t=e?.parts??[];if(this.firstUploadAt===void 0)this.firstUploadAt=performance.now();let r=performance.now(),n=Buffer.concat(t),i=this.preconnected;this.preconnected=void 0;let s={"x-ms-blob-type":"BlockBlob","x-ms-version":"2023-11-03","Content-Type":"application/octet-stream"};try{if(i)await Yn(this.url,n,s,{signal:this.signal},i);else await De(this.url,n,s,{signal:this.signal})}finally{if(i?.release(),e)this.builder.release(e,!0)}this.uploadRequestMs+=performance.now()-r}else{await this.flushBlock();while(this.inflight.size>0){let n=(await Promise.allSettled([...this.inflight])).find((i)=>i.status==="rejected");if(n)throw n.reason}if(this.failure!==void 0)throw this.failure;let e='<?xml version="1.0" encoding="utf-8"?><BlockList>'+this.ids.map((r)=>`<Latest>${r}</Latest>`).join("")+"</BlockList>",t=Vn(this.url,{comp:"blocklist"});await De(t,Buffer.from(e,"utf8"),{"x-ms-version":"2023-11-03","Content-Type":"application/xml"},{signal:this.signal})}if(this.preconnected)this.preconnected.release(),this.preconnected=void 0;m("uploadRequestMs",this.uploadRequestMs),m("uploadBytes",this.totalSize),m("httpRequests",ce.requests),m("httpRetries",ce.retries),m("http429",ce.status429),m("http503",ce.status503);for(let[e,t]of Object.entries(this.builder.stats()))m(e,t);if(this.startedAt!==void 0&&this.firstUploadAt!==void 0)m("firstUploadMs",this.firstUploadAt-this.startedAt);return{size:this.totalSize}}}class _r{url;chunkSize;concurrency;token;signal;builder;offset=0;inflight=new Set;totalSize=0;uploadRequestMs=0;failure;constructor(e,t={}){this.url=e,this.chunkSize=Math.max(1,t.uploadChunkSize??t.blockSize??33554432),this.concurrency=Math.max(1,t.concurrency??4),this.token=t.token,this.signal=t.signal,this.builder=new Sr(this.chunkSize,this.concurrency),Jn(this.url)}async write(e,t={}){this.totalSize+=e.byteLength;let r=t.owned===!0,n=0;while(n<e.byteLength){let i=Math.min(e.byteLength-n,this.chunkSize-this.builder.pending);if(this.builder.append(e,n,i,r),n+=i,this.builder.pending===this.chunkSize)await this.flush()}}async flush(){let e=this.builder.take();if(!e)return;let t=e.size,r=this.offset,n=r+t-1;this.offset+=t;let i={"Content-Type":"application/octet-stream","Content-Range":`bytes ${r}-${n}/*`,"Content-Length":String(t)};if(this.token)i.Authorization=`Bearer ${this.token}`;let s={settled:!0},a;if(a=(async()=>{let o=performance.now(),c;for(let d=1;d<=3;d++){let l={settled:!1},u=Xn(e.parts,t,l),h={method:"PATCH",headers:{...i,"User-Agent":kt},body:u.body,signal:this.signal};if(u.duplex)h.duplex=u.duplex;let g;try{g=await fetch(this.url,h)}catch(p){if(!l.settled)s.settled=!1;if(c=p,this.signal?.aborted)throw p;if(d===3)throw p;await qe(250*d);continue}if(!l.settled)s.settled=!1;if(g.ok){ee("upload",t),await g.arrayBuffer().catch(()=>{return}),this.uploadRequestMs+=performance.now()-o;return}let w=await g.text().catch(()=>"");if(c=new J(w||`Cache service responded with ${g.status} during upload chunk`,g.status),this.signal?.aborted)throw c;if(!Ve(g.status)||d===3)throw c;await qe(250*d)}throw c instanceof Error?c:Error(String(c))})().then(()=>{this.builder.release(e,s.settled)},(o)=>{throw this.builder.release(e,!1),this.failure??=o,o}).finally(()=>{this.inflight.delete(a)}),a.catch(()=>{return}),this.inflight.add(a),this.inflight.size>=this.concurrency)await Promise.race(this.inflight)}async finish(){await this.flush();while(this.inflight.size>0){let t=(await Promise.allSettled([...this.inflight])).find((r)=>r.status==="rejected");if(t)throw t.reason}if(this.failure!==void 0)throw this.failure;m("uploadRequestMs",this.uploadRequestMs),m("uploadBytes",this.totalSize),m("httpRequests",ce.requests),m("httpRetries",ce.retries),m("http429",ce.status429),m("http503",ce.status503);for(let[e,t]of Object.entries(this.builder.stats()))m(e,t);return{size:this.totalSize}}}function Ar(e){let t=wt();if(!t)throw Error("Cache Service Url not found, unable to restore cache.");return jn(t,`_apis/artifactcache/${e}`)}var Qn="application/json;api-version=6.0-preview.1";async function ei(e,t,r,n,i){let s=Ft(t,r,n),a={key:e,version:s};if(i!==void 0)a.cacheSize=i;let o;try{o=await ht(Ar("caches"),{method:"POST",headers:{"Content-Type":"application/json",Accept:Qn},body:JSON.stringify(a)},{token:Oe(),attempts:2})}catch(c){if(c instanceof J&&c.message.includes(Zr))throw new Se(`Unable to reserve cache with key ${e}. More details: ${c.message}`);if(c instanceof J&&c.statusCode===400)throw new ie(c.message);if(c instanceof J&&c.statusCode!==void 0)throw new ie(`Unable to reserve cache with key ${e}, another job may be creating this cache.`);throw c}if(!o.body.cacheId)throw new ie(`Unable to reserve cache with key ${e}, another job may be creating this cache. More details: ${o.body.message??""}`);return{cacheId:o.body.cacheId,version:s}}async function ti(e,t){let r=await ht(Ar(`caches/${e}`),{method:"POST",headers:{"Content-Type":"application/json",Accept:Qn},body:JSON.stringify({size:t})},{token:Oe(),attempts:2});if(r.status<200||r.status>=300)throw Error(`Cache service responded with ${r.status} during commit cache.`)}function ri(e){return Ar(`caches/${e}`)}oe();ue();we();function Ba(e){let t=wt();if(!t)throw Error("Cache Service Url not found, unable to restore cache.");return new URL(`/twirp/${Jr}/${e}`,t).href}async function ni(e,t){return(await ht(Ba(e),{method:"POST",headers:{"Content-Type":"application/json",Accept:"application/json"},body:JSON.stringify(t)},{token:Oe(),attempts:5,delayMs:3e3})).body}async function ii(e,t,r,n){let i=Ft(t,r,n),s;try{s=await ni("CreateCacheEntry",{key:e,version:i})}catch(a){let o=a.message??"";if(o.includes("cache write denied:"))throw new Se(`Unable to reserve cache with key ${e}. More details: ${o}`);if(a instanceof J)throw new ie(`Unable to reserve cache with key ${e}, another job may be creating this cache.`);throw new ie(`Unable to reserve cache with key ${e}.`)}if(!s.ok){let a=s.message??"";if(a.startsWith("cache write denied:"))throw new Se(`Unable to reserve cache with key ${e}. More details: ${a}`);if(a)he(`Cache reservation failed: ${a}`);throw new ie(`Unable to reserve cache with key ${e}, another job may be creating this cache.`)}if(!s.signed_upload_url)throw new ie(`Unable to reserve cache with key ${e}.`);return Gt(s.signed_upload_url),{uploadUrl:s.signed_upload_url,version:i}}async function si(e,t,r){let n=await ni("FinalizeCacheEntryUpload",{key:e,version:t,size_bytes:String(r)});if(!n.ok){if(n.message)throw new Qe(n.message);throw Error(`Unable to finalize cache with key ${e}, another job may be finalizing this cache.`)}let i=parseInt(n.entry_id??"0",10);return Number.isFinite(i)?i:0}oe();ue();Z();var Ua=1048576,el=256*Ua;we();oe();ue();Z();Ot();oe();Z();Fe();import{spawn as za}from"node:child_process";import{once as Wa}from"node:events";import{createReadStream as Ha,createWriteStream as ai,mkdtempSync as $a,rmSync as oi,statSync as Ga}from"node:fs";import{availableParallelism as ci,tmpdir as Ka}from"node:os";import*as Lr from"node:path";import{Readable as Ya}from"node:stream";import{finished as Va,pipeline as qa}from"node:stream/promises";var xe=1048576,xr=16*xe,Ja=128*xe;function di(e,t){if(e==="gzip")return null;let r=process.env.FAST_CACHE_STREAM_FRAME_BYTES;if(r!==void 0&&r!==""){let a=Number(r);if(!Number.isFinite(a)||a<=0)return null;return Math.max(4096,Math.floor(a))}let n=process.env.FAST_CACHE_STREAM_FRAME_MIB;if(n===void 0||n==="")return null;let i=n.trim().toLowerCase();if(i==="0"||i==="off"||i==="false")return null;if(i==="dynamic"){if(!t||t.entriesScanned===0||t.observedBytes===0)return null;if(!t.truncated){if(t.observedBytes<xr)return null;let a=Math.max(xr,Math.min(Ja,t.observedBytes/8));return Math.max(xr,Math.round(a/xe)*xe)}if(t.largeFileFraction>=.25)return 16*xe;if(t.largeFileFraction<=.05)return 64*xe;return 32*xe}let s=Number(n);if(!Number.isFinite(s)||s<=0)return null;return Math.max(4096,Math.round(s*xe))}function li(){let e=Number(process.env.FAST_CACHE_STREAM_FRAME_CONCURRENCY);if(Number.isFinite(e)&&e>0)return Math.min(8,Math.floor(e));let t=typeof ci==="function"?ci():1;return Math.max(1,Math.min(4,t-1))}async function ja(e,t,r,n){let i=Zt(r,{threads:n});if(i){let a=za("zstd",i,{stdio:["pipe","pipe","pipe"]}),o=ai(t,{highWaterMark:1048576});a.stdout.pipe(o);let c=[];a.stderr.on("data",(u)=>c.push(u)),a.stdin.on("error",()=>{return}),o.on("error",()=>{return});let d=new Promise((u,h)=>{a.on("error",h),a.on("exit",(g)=>{if(g===0)u();else h(Error(`stream frame zstd exited ${g??"signal"}: ${Buffer.concat(c).toString("utf8").slice(-500)}`))})}),l;try{for(let u of e)if(!a.stdin.write(u))await Wa(a.stdin,"drain");a.stdin.end()}catch(u){l=u,a.stdin.destroy(u)}try{await d,await Va(o)}catch(u){throw o.destroy(),u}if(l)throw l;return}let s=vt(r,{threads:n});await qa(Ya.from(e,{objectMode:!1}),s,ai(t,{highWaterMark:1048576}))}async function*ui(e,t,r,n){let i=Math.max(1,Math.floor(n)),s=Math.max(i+2,4),a=$a(Lr.join(Ka(),"fast-cache-streamframes-")),o=[],c=[],d=0,l=0,u=0,h=!1,g=!1,w,p,y,f,b=()=>{let N=p;p=void 0,N?.()},T=()=>{if(d<i)return Promise.resolve();return new Promise((N)=>{y=N})},v=()=>{d--;let N=y;y=void 0,N?.()},E=()=>{if(o.length<s)return Promise.resolve();return new Promise((N)=>{f=N})},S=()=>{if(o.length<s){let N=f;f=void 0,N?.()}},_=(N,B)=>{let A=u++,P=Lr.join(a,`${A}.zst`);if(d++,d>l)l=d;let Q=process.env.FAST_CACHE_STREAM_FRAME_ZSTD_THREADS??"1",W=(async()=>{try{await ja(N,P,t,Q);let ne=Ga(P).size;if(ne<=0)throw Error(`stream frame ${A} compressed to zero bytes`);return{index:A,file:P,bytes:ne,uncompressedBytes:B}}finally{v()}})();W.catch(()=>{return}),c.push(W),o.push({index:A,promise:W}),b()},H=(async()=>{try{let N=[],B=0;for await(let A of e){if(h)break;if(A.byteLength===0)continue;let P=0;while(P<A.byteLength){if(h)break;if(B===0&&d>=i)await T();if(h)break;let Q=Math.min(A.byteLength-P,r-B);if(N.push(A.subarray(P,P+Q)),B+=Q,P+=Q,B>=r){if(o.length>=s)await E();if(h)break;let W=N,ne=B;N=[],B=0,ee("archive.uncompressed",ne),_(W,ne)}}}if(!h&&B>0){if(o.length>=s)await E();if(!h){let A=N,P=B;N=[],B=0,ee("archive.uncompressed",P),_(A,P)}}}catch(N){w=N}finally{g=!0,b()}})(),D=0,I=0,U=0;try{yield pe({t:"FCA",v:1});while(!0){if(o.length>0){let N=o.shift();S();let B=await N.promise;if(process.env.TRACE_STREAM_FRAMES)console.error("consumer job",N.index,B.bytes);D++,I+=B.bytes,U+=B.uncompressedBytes,yield pe({t:"f",k:"chunk",n:B.bytes});let A=Ha(B.file);for await(let P of A)yield P;oi(B.file,{force:!0});continue}if(g){if(w)throw w;break}await new Promise((N)=>{p=N})}yield pe({t:"end"})}finally{h=!0;let N=y;y=void 0,N?.();let B=f;if(f=void 0,B?.(),b(),await H.catch(()=>{return}),await Promise.allSettled(c),oi(a,{recursive:!0,force:!0}),m("streamFrames",D),m("streamFrameTargetBytes",r),m("streamFrameConcurrencyLimit",i),m("streamFrameConcurrencyMax",l),m("streamFrameSpoolBytes",I),m("streamFrameUncompressedBytes",U),D>0)m("framedArchive",!0)}}Z();import{closeSync as Xa,constants as hi,lstatSync as Za,openSync as Qa,readdirSync as eo,readSync as to}from"node:fs";import*as mi from"node:path";import{constants as ro,zstdCompressSync as no}from"node:zlib";var io=1048576,so=8388608,ao=hi.O_NOFOLLOW??0;function It(e,t){let r=process.env[e];if(r===void 0)return t;let n=Number(r);return Number.isFinite(n)&&n>0?n:t}function Ut(e,t={}){return{enabled:!1,level:3,threads:"default",skipped:e,entriesScanned:0,observedBytes:0,largeFileFraction:0,sampledFiles:0,sampleBytes:0,ratioL1:1,ratioL3:1,compressMsL1:0,compressMsL3:0,predictedMsL1:0,predictedMsL3:0,scanMs:0,readMs:0,compressMs:0,totalMs:0,truncated:!1,...t}}function fi(e,t){if(e.length===0)return{bytes:0,ms:0};let r=e.length===1?e[0]:Buffer.concat(e),n=performance.now();return{bytes:no(r,{params:{[ro.ZSTD_c_compressionLevel]:t}}).byteLength,ms:performance.now()-n}}function pi(e){if(process.env.FAST_CACHE_ADAPTIVE_COMPRESSION==="0")return Ut("disabled");if(e.length===0)return Ut("no-roots");let t=Math.floor(It("FAST_CACHE_ADAPTIVE_SCAN_LIMIT",1024)),r=Math.max(1,Math.floor(It("FAST_CACHE_ADAPTIVE_SAMPLE_FILES",8))),n=Math.max(4096,Math.floor(It("FAST_CACHE_ADAPTIVE_SAMPLE_BYTES",131072))),i=It("FAST_CACHE_ADAPTIVE_UPLOAD_MBPS",60),s=performance.now(),a=performance.now(),o=[],c=[...e].reverse(),d=0,l=0,u=0,h=!1;while(c.length>0&&d<t){let C=c.pop(),F;try{F=eo(C)}catch{continue}for(let L of F){if(d>=t){h=!0;break}let O=mi.join(C,L),x;try{x=Za(O)}catch{continue}if(d++,x.isDirectory())c.push(O);else if(x.isFile()){if(o.push({path:O,size:x.size}),l+=x.size,x.size>=io)u+=x.size}}}if(c.length>0)h=!0;let g=performance.now()-a;if(o.length===0||l<so)return Ut("small-or-empty",{entriesScanned:d,observedBytes:l,largeFileFraction:l?u/l:0,scanMs:g,totalMs:performance.now()-s,truncated:h});o.sort((C,F)=>F.size-C.size);let w=[];if(o.length<=r)w.push(...o);else{let C=Math.max(1,Math.ceil(r/2));for(let x=0;x<C;x++)w.push(o[x]);let F=r-w.length,L=C,O=o.length-L;for(let x=0;x<F&&O>0;x++){let G=L+Math.min(O-1,Math.floor((x+.5)*O/F));w.push(o[G])}}let p=performance.now(),y=[],f=0;for(let C of w){if(C.size<=0)continue;let F=[],L=C.size<=n?[0]:C.size<=n*3?[0,Math.max(0,C.size-n)]:[0,Math.floor(C.size/2-n/2),Math.max(0,C.size-n)],O=new Set,x=-1;try{x=Qa(C.path,hi.O_RDONLY|ao);for(let G of L){if(O.has(G)||G<0||G>=C.size)continue;O.add(G);let te=Math.min(n,C.size-G);if(te<=0)continue;let Ie=Buffer.allocUnsafe(te),j=0;try{while(j<te){let ye=to(x,Ie,j,te-j,G+j);if(ye<=0)break;j+=ye}}catch{continue}if(j>0)F.push(j===Ie.length?Ie:Ie.subarray(0,j)),f+=j}}catch{}finally{if(x>=0)Xa(x)}if(F.length>0)y.push({size:C.size,chunks:F,bytes:F.reduce((G,te)=>G+te.byteLength,0)})}let b=performance.now()-p;if(f===0||y.length===0)return Ut("no-samples",{entriesScanned:d,observedBytes:l,largeFileFraction:l?u/l:0,scanMs:g,readMs:b,totalMs:performance.now()-s,truncated:h});let T=performance.now(),v=0,E=0,S=0,_=0,H=0,D=0,I=0;for(let C of y){let F=fi(C.chunks,1),L=fi(C.chunks,3);D+=F.ms,I+=L.ms,v+=F.bytes,E+=L.bytes;let O=Math.max(1,C.size);S+=F.bytes/C.bytes*O,_+=L.bytes/C.bytes*O,H+=O}let U=performance.now()-T,N=S/H,B=_/H,A=f/Math.max(D,.05),P=f/Math.max(I,.05),Q=i*1024*1024/1e3,W=Math.max(l/A,l*N/Q),ne=Math.max(l/P,l*B/Q),R=l?u/l:0,k=R>=.7;return{enabled:!0,level:B>=.95?1:2,threads:k?"all":"default",entriesScanned:d,observedBytes:l,largeFileFraction:R,sampledFiles:y.length,sampleBytes:f,ratioL1:N,ratioL3:B,compressMsL1:D,compressMsL3:I,predictedMsL1:W,predictedMsL3:ne,scanMs:g,readMs:b,compressMs:U,totalMs:performance.now()-s,truncated:h}}function Mr(e,t){if(!me())return;if(!e){m("adaptiveCompression","disabled");return}if(m("adaptiveCompression",e.enabled?"sampled":e.skipped??"skipped"),m("adaptiveSamplingMs",e.totalMs),m("adaptiveScanMs",e.scanMs),m("adaptiveReadMs",e.readMs),m("adaptiveCompressMs",e.compressMs),m("adaptiveEntriesScanned",e.entriesScanned),m("adaptiveTruncated",e.truncated),m("adaptiveObservedBytes",e.observedBytes),m("adaptiveLargeFileFraction",e.largeFileFraction),m("adaptiveSampledFiles",e.sampledFiles),m("adaptiveSampleBytes",e.sampleBytes),e.enabled)m("adaptiveRatioL1",e.ratioL1),m("adaptiveRatioL3",e.ratioL3),m("adaptiveCompressMsL1",e.compressMsL1),m("adaptiveCompressMsL3",e.compressMsL3),m("adaptivePredictedMsL1",e.predictedMsL1),m("adaptivePredictedMsL3",e.predictedMsL3),m("adaptiveChosenLevel",e.level),m("adaptiveChosenThreads",e.threads);if(t)m("adaptiveCompressionMethod",t)}Fe();var ve=1048576;function oo(e){if(!e||e.length===0)throw new be("Path Validation Error: At least one directory or file path is required")}function co(e){if(e.length>512)throw new be(`Key Validation Error: ${e} cannot be larger than 512 characters.`);if(!/^[^,]*$/.test(e))throw new be(`Key Validation Error: ${e} cannot contain commas.`)}function lo(e){let t=Number(process.env.CACHE_UPLOAD_CHUNK_SIZE),r=e;if(Number.isFinite(t)&&t>0)r=Math.min(128*ve,t*ve);return Math.max(1,r??32*ve)}function gi(){let e=Number(process.env.CACHE_UPLOAD_CONCURRENCY);if(Number.isFinite(e)&&e>0)return Math.min(64,Math.floor(e));return process.platform==="win32"?8:16}async function wi(e,t,r={},n=!1){try{return await uo(e,t,r,n)}finally{Dt()}}async function uo(e,t,r,n){se("save.setup"),oo(e),co(t);let i=bt();if(!Yr(i))return le(`Cache save skipped: the effective cache-mode '${i}' does not permit writes.`),re(`Skipped save for paths [${e.join(", ")}] with key '${t}'.`),-1;let s=Ze();re(`Cache service version: ${s}`);let a=wr(),o=Ct();X("save.setup"),se("save.resolve");let c=await cn(e,o);if(X("save.resolve"),re("Cache Paths:"),re(JSON.stringify(c.names)),c.roots.length===0)throw Error("Path Validation Error: Path(s) specified in the action for caching do(es) not exist, hence no cache is being saved.");let d=performance.now(),l=-1,u={entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0};if(s==="v2"){let h=parseInt(process.env.FAST_CACHE_UPLOAD_BLOCK_SIZE??String(4*ve),10),g=Math.max(4*ve,Number.isFinite(h)?h:4*ve),w=!1;try{w=Rn(c.roots,Math.floor(g*.9))}catch{w=!1}if(m("uploadPreconnectEligible",w),w||process.env.FAST_CACHE_PRECONNECT_ALL==="1")Hn();se("save.reserve");let p=ii(t,e,a,n),y=p.then((T)=>(X("save.reserve"),new Cr(T.uploadUrl,{blockSize:g,concurrency:gi(),startedAt:d}))),f=await yi(c.roots,o,a,y,(T)=>{u=T}),b=await p;se("save.finalize"),l=await si(t,b.version,f.size),X("save.finalize"),le(`Cache Size: ~${Math.round(f.size/ve)} MB (${f.size} B)`)}else{se("save.reserve");let h=await ei(t,e,a,n);X("save.reserve");let g=new _r(ri(h.cacheId),{token:Oe(),uploadChunkSize:lo(r.uploadChunkSize),concurrency:gi()}),w=await yi(c.roots,o,a,g,(p)=>{u=p});se("save.commit"),await ti(h.cacheId,w.size),X("save.commit"),le(`Cache Size: ~${Math.round(w.size/ve)} MB (${w.size} B)`),le("Cache saved successfully"),l=h.cacheId}return m("cacheId",l),m("compression",a),m("tarEntries",u.entries),m("tarFiles",u.files),m("tarSymlinks",u.symlinks),m("tarHardlinks",u.hardlinks),m("saveWallMs",performance.now()-d),l}async function yi(e,t,r,n,i){let s={workspace:t,roots:e,onEntry:Kt()?(()=>{let w=0;return()=>{if(++w%1e4===0)re(`Packing ${w} entries so far`)}})():void 0,onFileBytes:(w)=>ee("archive.read",w),onStats:i},a=null;if(r==="gzip")jt(null),Mr(null,r);else se("save.adaptiveSample"),a=pi(e),X("save.adaptiveSample"),Mr(a,r),jt(a);let o;if(n instanceof Promise)n.catch(()=>{return});let c=r==="gzip"?null:di(r,a),d=null,l;if(c!==null)l=ui(gr(s,null),r,c,li());else d=r==="gzip"?null:lt(s),l=Pn(s,r,d);let u=l??nn(gr(s,d),r,(w)=>ee("archive.uncompressed",w)),h=l||r==="gzip"?u:async function*(){let w=u[Symbol.asyncIterator](),p=!1;try{let y=await w.next();if(p=y.done===!0,yield yr,!y.done){yield y.value;for(;;){let f=await w.next();if(f.done){p=!0;break}yield f.value}}}finally{if(!p)await w.return?.().catch(()=>{return})}}();se("save.upload");let g=0;try{for await(let w of h){if(o??=await n,g+=w.byteLength,g>qr)throw Error(`Cache size of ~${Math.round(g/ve)} MB (${g} B) is over the 10GB limit, not saving cache.`);await o.write(w,{owned:!0})}return await(o??await n).finish()}finally{if(X("save.upload",{bytes:g}),g>0)m("uploadedBytes",g)}}ue();var fo="path",ho="key";var mo="upload-chunk-size",po="enableCrossOsArchive";var go="cache-primary-key",yo="cache-matched-key",ki="CACHE_KEY",vi="CACHE_RESULT",wo="GITHUB_REF";class Tr{saveState(e,t){Ir(e,t)}getState(e){return Ur(e)}}class Rr{saveState(e,t){if(e===ki)$t(go,t);else if(e===vi&&t)$t(yo,t)}getState(){return""}}function bo(e,t){let r=[];for(let n of je(e,t).split(`
`)){let i=n.startsWith("!")?"!"+n.slice(1).trim():n.trim();if(i)r.push(i)}return r}function ko(e){return je(e).toLowerCase()==="true"}function vo(e,t){return t.localeCompare(e,void 0,{sensitivity:"accent"})===0}function Eo(){if(process.env[wo])return!0;return he("Caching requires a branch or tag ref."),!1}function So(e){let r=e?.message??String(e);if(e instanceof Se)he(`Failed to save cache: ${r}`);else if(e instanceof ie)le(`Cache save was not reserved: ${r}`);else if(e instanceof Qe)he(`Failed to finalize cache: ${r}`);else if(e instanceof J&&(e.statusCode??0)>=500)Yt(`Failed to save cache: ${r}`);else he(`Failed to save cache: ${r}`)}var bi=(e)=>{he(`Uncaught exception during cache save: ${e?.message??String(e)}`)};function Co(){if(!process.listeners("uncaughtException").includes(bi))process.on("uncaughtException",bi)}async function Ei(e,t={}){Co();try{return await _o(e,t)}catch(r){return So(r),-1}}async function _o(e,t){let r=t.isCacheFeatureAvailable??Kr,n=t.saveCache??wi;if(se("save.lifecycle"),!await r()){X("save.lifecycle"),he("Cache service is not available. Skipping save.");return}if(!Eo()){X("save.lifecycle");return}let i=e.getState(ki)||je(ho);if(!i){X("save.lifecycle"),le("No cache key was found. Skipping save.");return}let s=e.getState(vi);if(s&&vo(i,s)){X("save.lifecycle"),le(`Cache hit occurred on the primary key ${i}. Not saving cache.`);return}let a=bo(fo,{required:!0}),o=ko(po),c=Dr(mo);X("save.lifecycle");let d=await n(a,i,{uploadChunkSize:c},o);if(d!==-1)le(`Cache saved successfully (id ${d}).`);return d}var Lo=performance.now(),Mo=process.env.FAST_CACHE_STARTUP_TRACE==="1",Or=(e)=>{if(Mo)process.stderr.write(`[startup] cli ${e} t=${process.uptime().toFixed(3)}s
`)};Or("entry");async function To(){let e=process.argv.indexOf("--write-fragment");if(e>=0){let i=process.argv[e+1],s=process.argv[e+2],a=process.argv.slice(e+3);await Promise.resolve().then(() => Ci());await Si(i,s,a);return}let t=process.argv[1];process.env.FAST_CACHE_FRAGMENT_SCRIPT=t&&/\.[cm]?[jt]s$/.test(t)?t:"",process.env.FAST_CACHE_FRAGMENT_READY="1";let r=process.argv[2]??process.env.FAST_CACHE_MODE??"save";if(r!=="save"&&r!=="save-only")throw Error(`Unknown cache action mode: ${r}`);Or("before runMain"),$r();for(let[i,s]of Object.entries(Nr(Lo,performance.now())))m(i,s);let n=0;try{await Ei(r==="save-only"?new Rr:new Tr)}finally{Dt(),Gr(),n=zr()?1:0}Or("after runMain"),process.exit(n)}To().catch((e)=>{console.error(e),process.exit(1)});
