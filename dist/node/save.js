var de=(e,t,r)=>()=>{if(e)try{t=e(e=0)}catch(n){r=[n]}if(r)throw r[0];return t};import{appendFileSync as Tr}from"node:fs";import{randomUUID as ki}from"node:crypto";function Ei(e){return`INPUT_${e.replace(/ /g,"_").toUpperCase()}`}function Ue(e){return e.replace(/%/g,"%25").replace(/\r/g,"%0D").replace(/\n/g,"%0A")}function Rr(e){return Ue(e).replace(/:/g,"%3A").replace(/,/g,"%2C")}function Nr(e,t,r){if(!e)return!1;if(r.includes(`
`)||r.includes("\r")){let n=`ghadelimiter_${ki()}`;Tr(e,`${t}<<${n}
${r}
${n}
`,"utf8")}else Tr(e,`${t}=${r}
`,"utf8");return!0}function qe(e,t){let r=process.env[Ei(e)]??"";if(t?.trimWhitespace!==!1)r=r.trim();if(t?.required&&!r)throw Error(`Input required and not supplied: ${e}`);return r}function Or(e){let t=parseInt(qe(e),10);return isNaN(t)||t<0?void 0:t}function zt(e,t){if(!Nr(process.env.GITHUB_OUTPUT,e,t))process.stdout.write(`::set-output name=${Rr(e)}::${Ue(t)}
`)}function Fr(e,t){if(!Nr(process.env.GITHUB_STATE,e,t))process.stdout.write(`::save-state name=${Rr(e)}::${Ue(t)}
`)}function Pr(e){return process.env[`STATE_${e}`]??""}function Wt(e){if(e)process.stdout.write(`::add-mask::${Ue(e)}
`)}function Ht(){return process.env.RUNNER_DEBUG==="1"}function le(e){process.stdout.write(`${e}
`)}function ne(e){if(Ht())process.stdout.write(`${e}
`)}function me(e){process.stdout.write(`::warning::${Ue(e)}
`)}function $t(e){process.stdout.write(`::error::${Ue(e)}
`)}function Br(){return vi}var vi=!1;var we=()=>{};import{appendFileSync as Si}from"node:fs";function pt(){try{return process.memoryUsage.rss()}catch{return 0}}function he(){return Te}function Ur(){if(!Te)return;Dr=performance.now(),Ir=process.cpuUsage(),Le=pt(),ht.clear(),Gt.length=0;for(let e of Object.keys(Me))delete Me[e];Je??=setInterval(()=>{let e=pt();if(e>Le)Le=e},50),Je.unref?.()}function se(e){if(!Te)return;ht.set(e,performance.now())}function X(e,t){if(!Te)return;let r=ht.get(e);if(r===void 0)return;ht.delete(e);let n=performance.now();if(Gt.push({name:e,startMs:r,endMs:n,bytes:t?.bytes,meta:t?.meta}),t?.bytes!==void 0)Me[e]=(Me[e]??0)+t.bytes;if(t?.meta)Object.assign(mt,t.meta)}function ee(e,t){if(Te)Me[e]=(Me[e]??0)+t}function h(e,t){if(Te)mt[e]=t}function zr(){if(!Te)return;let e=pt();if(e>Le)Le=e;let t=process.cpuUsage(Ir),r=performance.now()-Dr;try{let a=process.memoryUsage();mt.memoryEnd={heapUsed:a.heapUsed,heapTotal:a.heapTotal,external:a.external,arrayBuffers:a.arrayBuffers,rss:a.rss}}catch{}let n={};for(let a of Gt){let c=(a.endMs??performance.now())-a.startMs;n[a.name]=(n[a.name]??0)+c}let i={wallMs:r,cpuUserMs:t.user/1e3,cpuSystemMs:t.system/1e3,peakRssBytes:Le,spans:n,bytes:{...Me},meta:{...mt}};if(Je)clearInterval(Je),Je=void 0;let s=process.env.FAST_CACHE_METRICS_FILE;if(s)Si(s,`${JSON.stringify(i)}
`,"utf8");ne(`[metrics] wall=${r.toFixed(1)}ms cpu=${(i.cpuUserMs+i.cpuSystemMs).toFixed(1)}ms rss=${Math.round(Le/1048576)}MiB`);for(let[a,c]of Object.entries(n).sort((o,d)=>d[1]-o[1]))ne(`[metrics] ${a}=${c.toFixed(1)}ms`);return i}var Te,Gt,Me,mt,ht,Dr,Ir,Le,Je;var Z=de(()=>{we();Te=!!process.env.FAST_CACHE_METRICS_FILE||process.env.FAST_CACHE_METRICS==="1"||process.env.RUNNER_DEBUG==="1",Gt=[],Me={},mt={},ht=new Map,Dr=performance.now(),Ir=process.cpuUsage(),Le=pt()});var $r="1.0",Gr=10737418240,Kr="github.actions.results.api.v1.CacheService",wt="@actions/cache-6.2.0",Yr=2,Vr=5e3,qr="cache write denied:";var oe=()=>{};var be,ie,Se,Xe,J;var ue=de(()=>{be=class be extends Error{name="ValidationError"};ie=class ie extends Error{name="ReserveCacheError"};Se=class Se extends ie{name="CacheWriteDeniedError"};Xe=class Xe extends Error{name="FinalizeCacheError"};J=class J extends Error{name="HttpError";statusCode;constructor(e,t){super(e),this.statusCode=t}}});import{constants as Kt,createGunzip as Oo,createGzip as xi,createZstdCompress as Jr,createZstdDecompress as Fo,zstdCompressSync as Ai}from"node:zlib";import{Transform as Li}from"node:stream";import{spawn as Mi,spawnSync as Ti}from"node:child_process";import{availableParallelism as jr,cpus as Ri}from"node:os";function Xr(e,t){if(e==="gzip")return xi({level:Pi(t)});let r=process.env.FAST_CACHE_ZSTD_WORKERS,n=r!==void 0?Math.max(0,parseInt(r,10)||0):0,i=process.env.FAST_CACHE_ZSTD_JOB_SIZE,s=i!==void 0?Math.max(0,parseInt(i,10)||0):0,a={level:t??3};if(n>0){let c={[Kt.ZSTD_c_nbWorkers]:n};if(s>0)c[Kt.ZSTD_c_jobSize]=s;a.params=c}try{return Jr(a)}catch{return Jr({level:t??3})}}function Ni(){if(process.env.FAST_CACHE_ZSTD_PROCESS==="0")return!1;if(typeof Bun<"u"&&typeof Bun.which==="function")return Bun.which("zstd")!==null;try{return Ti("zstd",["--version"],{stdio:"ignore",timeout:5e3}).status===0}catch{return!1}}function Vt(e){Yt=e&&e.enabled?e:null}function qt(){let e=process.env.FAST_CACHE_ZSTD_LEVEL;if(e!==void 0){let t=parseInt(e,10);if(Number.isFinite(t))return Math.max(1,Math.min(22,t))}return Yt?.level??3}function Oi(){let e=typeof jr==="function"?jr():Ri().length;if(process.platform==="darwin")return"0";return e>=3?String(e-1):"0"}function Fi(){let e=process.env.FAST_CACHE_ZSTD_LONG;if(e===void 0||e==="")return[];let t=Number(e);if(!Number.isFinite(t)||t<=0||t>31)return[];return[`--long=${Math.floor(t)}`]}function Jt(e,t={}){if(e==="gzip"||!Ni())return null;let r=t.level??qt(),n=t.threads??process.env.FAST_CACHE_ZSTD_THREADS;if(n===void 0)n=Yt?.threads==="all"?"0":Oi();return["-q",`-${r}`,`-T${n}`,...Fi()]}function bt(e,t={}){let r=Jt(e,t);if(r)return new Zr(r);let n=t.level??qt();return Xr(e,e==="gzip"?void 0:n)}function Pi(e){if(e===void 0)return 6;return Math.max(0,Math.min(9,e))}function jt(e){return new Promise((t,r)=>{let n=!1,i=()=>{e.off("drain",a),e.off("error",c)},s=(o)=>{if(n)return;if(n=!0,i(),o)r(o);else t()},a=()=>s(),c=(o)=>s(o);if(e.once("drain",a),e.once("error",c),!e.writableNeedDrain){s();return}queueMicrotask(()=>{if(!e.writableNeedDrain)s()})})}async function*Qr(e,t,r){if(t==="gzip"){yield*Ne(e,t,r,bt);return}let n=e[Symbol.asyncIterator](),i=[],s=0,a=!1,c=!1;try{while(s<Bi){let d=await n.next();if(d.done){a=!0;break}i.push(d.value),s+=d.value.byteLength}if(a){c=!0;let d=Buffer.concat(i);i.length=0;let l=Ai(d,{params:{[Kt.ZSTD_c_compressionLevel]:qt()}});if(r?.(d.byteLength),l.byteLength>0)yield l;return}async function*o(){for(let d=0;d<i.length;d++)yield i[d];i.length=0;for(;;){let d=await n.next();if(d.done){c=!0;return}yield d.value}}yield*Ne(o(),t,r,bt)}finally{if(!c)await n.return?.().catch(()=>{return})}}async function*Ne(e,t,r,n=Xr){let i=n(t),s=67108864,a=[],c=0,o=!1,d,l,u=!1,m=!1,g;i.on("data",(f)=>{if(a.push(f),c+=f.byteLength,c>=67108864)o=!0;l?.()}),i.on("error",(f)=>{g=f,u=!0,o=!1,d?.(),d=void 0,l?.()}),i.on("end",()=>{if(!m&&!g)g=Error("compression stream ended before the input was fully written");u=!0,o=!1,d?.(),d=void 0,l?.()});let w=0,p=0,y=(async()=>{try{let f=e[Symbol.asyncIterator]();while(!0){let b=performance.now(),T=await f.next();if(w+=performance.now()-b,T.done)break;let v=T.value;r?.(v.byteLength);while(o)await new Promise((S)=>{d=S});let E=performance.now();if(!i.write(v))await jt(i);p+=performance.now()-E}m=!0,i.end(),h("compressSourceWaitMs",w),h("compressWriteMs",p)}catch(f){i.destroy(f)}})();try{while(!0){while(a.length){let f=a.shift();if(c-=f.byteLength,o&&c<=33554432){o=!1;let b=d;d=void 0,b?.()}yield f}if(u)break;await new Promise((f)=>{l=f})}if(await y,g)throw g}finally{if(o=!1,d?.(),d=void 0,!u)i.destroy();await y.catch(()=>{return})}}var Zr,Yt=null,Bi=3145728;var Oe=de(()=>{oe();Z();Zr=class Zr extends Li{child;constructor(e){super(),this.child=Mi("zstd",e,{stdio:["pipe","pipe","ignore"]}),this.child.stdout.on("data",(t)=>{if(!this.push(t))this.child.stdout.pause()}),this.child.on("error",(t)=>this.destroy(t)),this.child.stdin.on("error",(t)=>this.destroy(t))}_read(){this.child.stdout?.resume()}_transform(e,t,r){if(this.child.stdin.write(e))r();else this.child.stdin.once("drain",()=>r())}_flush(e){this.child.stdin.end(),this.child.stdout.once("end",()=>e())}_destroy(e,t){try{this.child.kill("SIGTERM")}catch{}t(e)}}});function kt(e,t,r,n){if(n.length===0)return;e.write(n,t,r,"utf8")}function Fe(e,t,r,n){let i=8**(r-1)-1,s=n;if(s<0)s=0;else if(s>i)s=i;if(Number.isSafeInteger(s)){let c=s;for(let o=t+r-2;o>=t;o--)e[o]=48+c%8,c=Math.floor(c/8);e[t+r-1]=0;return}let a=s.toString(8).padStart(r-1,"0");e.write(a,t,r-1,"ascii"),e[t+r-1]=0}function Ii(e){let t=0;for(let r=0;r<148;r+=4)t+=e[r]+e[r+1]+e[r+2]+e[r+3];t+=256;for(let r=156;r<K;r+=4)t+=e[r]+e[r+1]+e[r+2]+e[r+3];return t}function Ui(e){let t=Ii(e);for(let r=153;r>=148;r--)e[r]=48+t%8,t=Math.floor(t/8);e[154]=0,e[155]=32}function Qe(e,t){kt(t,0,100,e.name),Fe(t,100,8,e.mode&4095),Fe(t,108,8,e.uid),Fe(t,116,8,e.gid),Fe(t,124,12,e.size),Fe(t,136,12,Math.max(0,Math.floor(e.mtime))),t[156]=zi(e.type),kt(t,157,100,e.linkname),t.write("ustar",257,6,"ascii"),t[263]=48,t[264]=48,kt(t,265,32,e.uname),kt(t,297,32,e.gname),Fe(t,329,8,e.devmajor),Fe(t,337,8,e.devminor),Ui(t)}function vt(e){let t=Buffer.alloc(K);return Qe(e,t),t}function zi(e){switch(e){case"file":return 48;case"hardlink":return 49;case"symlink":return 50;case"char":return 51;case"block":return 52;case"dir":return 53;case"fifo":return 54;case"pax":return 120;case"globalPax":return 103;case"longname":return 76;case"longlink":return 75}}function ze(e,t){let r=Buffer.byteLength(e)+Buffer.byteLength(t)+3;while(!0){let n=Buffer.byteLength(String(r))+Buffer.byteLength(e)+Buffer.byteLength(t)+3;if(n===r)break;r=n}return Buffer.from(`${r} ${e}=${t}
`,"utf8")}function et(e){return Buffer.byteLength(e.name)>100||Buffer.byteLength(e.linkname)>100||e.size>8589934591||e.mtime<0||e.mtime>8589934591||e.uid>2097151||e.gid>2097151}function Ce(e,t={}){if(!et(e))return{preamble:[],header:vt(e)};let r=[];if(Buffer.byteLength(e.name)>100)r.push(ze("path",e.name));if(e.linkname.length>0&&Buffer.byteLength(e.linkname)>100)r.push(ze("linkpath",e.linkname));if(e.size>8589934591)r.push(ze("size",String(e.size)));if(e.mtime<0||e.mtime>8589934591)r.push(ze("mtime",String(e.mtime)));if(e.uid>2097151)r.push(ze("uid",String(e.uid)));if(e.gid>2097151)r.push(ze("gid",String(e.gid)));if(r.length===0)return{preamble:[],header:vt(e)};let n={...e},i=[];if(r.length>0){let s=Buffer.concat(r),c={name:`PaxHeaders/${(t.paxPrefix??"entry").slice(0,80)}`,mode:420,uid:e.uid,gid:e.gid,size:s.length,mtime:e.mtime,type:"pax",linkname:"",uname:e.uname,gname:e.gname,devmajor:0,devminor:0};i.push(vt(c),s);let o=s.length%K;if(o)i.push(Buffer.alloc(K-o));if(n.name=e.name.slice(0,100),n.linkname=e.linkname.slice(0,100),n.size>8589934591)n.size=0;if(n.mtime<0)n.mtime=0;if(n.uid>2097151)n.uid=0;if(n.gid>2097151)n.gid=0}return{preamble:i,header:vt(n)}}var K=512,Wo,Ho,_e;var tt=de(()=>{ue();Wo=20*K,Ho=Buffer.alloc(K);_e=Buffer.alloc(K*2)});var an=`// Native directory walker for the save path.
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
`;var sn=()=>{};import{mkdtempSync as ts,opendirSync as rs,rmSync as ns,writeFileSync as is}from"node:fs";import{createRequire as ss}from"node:module";import{tmpdir as as}from"node:os";import{join as er}from"node:path";function cs(){if(typeof Bun>"u")return!1;if(process.env.FAST_CACHE_NATIVE_WALK==="0")return!1;if(process.platform==="linux"&&(process.arch==="x64"||process.arch==="arm64"))return!0;return process.env.FAST_CACHE_NATIVE_WALK==="1"}function ds(e){if(process.env.FAST_CACHE_NATIVE_WALK==="1")return!0;let t=0,r=[...e];while(r.length>0){let n=r.pop(),i;try{i=rs(n)}catch{continue}try{for(;;){let s=i.readSync();if(!s)break;if(t++,t>cn)return!0;if(s.isDirectory())r.push(er(n,s.name))}}catch{}finally{try{i.closeSync()}catch{}}}return t>cn}function St(e){if(!cs())return;if(e&&e.length>0&&!ds(e))return;if(rt!==void 0)return rt??void 0;let t;try{let{cc:r}=os("bun:ffi");t=ts(er(as(),"fast-cache-"));let n=er(t,"walk.c");is(n,an,{flag:"wx"});let i=r({source:n,symbols:ls});return rt=us(i),rt}catch{rt=null;return}finally{if(t)ns(t,{recursive:!0,force:!0})}}function us(e){return{symbols:{walkOpen:(t,r,n,i)=>{let s=e.symbols.walkOpen(Buffer.from(`${t}\x00`),(r?1:0)|(n?2:0)|(i?4:0));return s},walkWorkspace:(t,r)=>e.symbols.walkWorkspace(t,Buffer.from(`${r}\x00`)),walkNext:e.symbols.walkNext,walkClose:e.symbols.walkClose,walkCounter:(t,r)=>Number(e.symbols.walkCounter(t,r))}}}function nt(e,t){let r=[],n=new DataView(e.buffer,e.byteOffset,t),i=0;while(i+on<=t){let s=n.getUint8(i),a=n.getUint8(i+2),c=n.getUint32(i+4,!0),o=n.getUint32(i+8,!0),d=n.getUint32(i+12,!0),l=n.getUint32(i+16,!0),u=n.getUint32(i+20,!0),m=n.getUint32(i+24,!0),g=n.getUint32(i+32,!0)*4294967296+n.getUint32(i+28,!0),w=n.getUint32(i+40,!0)*4294967296+n.getUint32(i+36,!0),p=n.getUint32(i+48,!0)*4294967296+n.getUint32(i+44,!0),y=n.getInt32(i+56,!0)*4294967296+n.getUint32(i+52,!0),f=i+on,b=f+c+1,T=b+m+1;if(T>t)throw Error("Truncated native walk record");let v=e.toString("utf8",f,f+c),E=m?e.toString("utf8",b,b+m):"";r.push({path:v,kind:fs(s),mode:o,uid:d,gid:l,nlink:u,size:g,ino:w,dev:p,mtime:y,linkname:E,reason:a,errno:s===255?o:0}),i=T}return r}function fs(e){switch(e){case 0:return"dir";case 1:return"file";case 2:return"symlink";case 3:return"other";case 255:return"error";default:throw Error(`Unknown native walk record kind ${e}`)}}var os,on=64,dn,rt,cn=2048,ls;var tr=de(()=>{sn();os=ss(import.meta.url),dn={getdentsNs:0,statNs:1,sortNs:2,pathNs:3,openNs:4,readlinkNs:5,getdentsCalls:6,statCalls:7,openCalls:8,closeCalls:9,readlinkCalls:10,records:11,readNs:12,readWaitNs:13,readCalls:14,readBytes:15,encodeNs:16,summaryEntries:17,summaryFiles:18,summaryDirs:19,summarySymlinks:20,summaryHardlinks:21,summaryBytes:22,fstatNs:23,fstatCalls:24,pax:25,paxBytes:26};ls={walkOpen:{args:["ptr","i32"],returns:"i32"},walkWorkspace:{args:["i32","ptr"],returns:"void"},walkNext:{args:["i32","ptr","i32"],returns:"i32"},walkClose:{args:["i32"],returns:"void"},walkCounter:{args:["i32","i32"],returns:"u64"}}});import{closeSync as fn,constants as ln,createReadStream as ms,lstatSync as hs,openSync as rr,readdirSync as ps,readSync as mn,readlinkSync as gs}from"node:fs";import*as V from"node:path";function _t(){let e=process.env.FAST_CACHE_PLACEMENT?.trim().toLowerCase();if(!e||e==="0"||e==="off"||e==="none")return null;if(un.has(e))return e;throw Error(`Unknown FAST_CACHE_PLACEMENT=${e} (supported: ${[...un].join(", ")})`)}function hn(e){return e.roots.length===1&&!e.linkedFilesOnly&&!e.deferLinkedPath&&!e.reemitParentDirs&&e.emitEnd!==!1}function vs(e,t){if(V.sep==="/"&&e.startsWith(t)&&e[t.length]==="/")return e.slice(t.length+1);let r=V.relative(t,e),n=r===""?".":r;if(n.startsWith(`..${V.sep}`)||n==="..")n=e;return n.split(V.sep).join("/")}function pn(e){return e.endsWith("/")?e.replace(/\/+$/,""):e}function it(e){let t=V.posix.basename(pn(e)).toLowerCase();if(!t||t.startsWith(".")&&t.indexOf(".",1)<0)return"";if(t.endsWith(".d.ts"))return"d.ts";if(t.endsWith(".d.mts")||t.endsWith(".d.cts"))return t.slice(t.lastIndexOf(".",t.length-5)+1);let r=t.lastIndexOf(".");if(r<=0||r===t.length-1)return"";return t.slice(r+1)}function We(e){return V.posix.basename(pn(e)).toLowerCase()}function Ct(e){if(e<=0)return"000";return String(Math.floor(Math.log2(e))).padStart(3,"0")}function st(e,t=8){return String(e).padStart(t,"0")}function Es(e){let t=performance.now(),r=[],{roots:n,workspace:i}=e,s=(o)=>{r.push({index:r.length,absolute:o.path,name:vs(o.path,i),kind:o.kind,mode:o.mode,uid:o.uid,gid:o.gid,nlink:o.nlink,size:o.size,ino:o.ino,dev:o.dev,mtime:o.mtime,linkname:o.linkname})},a=St(n),c=!1;if(a){c=!0;let o=Buffer.allocUnsafe(262144);try{for(let d of[...n].sort()){let l=a.symbols.walkOpen(d,!1,!1,!1);if(l<0){if(l===-2||l===-20)continue;throw Error(`Cannot walk ${d} (native error ${l})`)}try{a.symbols.walkWorkspace(l,i);for(;;){let u=a.symbols.walkNext(l,o,o.length);if(u===0)break;if(u<0)throw Error(`Cannot walk ${d} (native error ${u})`);for(let m of nt(o,u)){if(m.kind==="error")throw Error(`Cannot access ${m.path}: errno ${-m.errno}`);s({path:m.path,kind:m.kind,mode:m.mode,uid:m.uid,gid:m.gid,nlink:m.nlink,size:m.size,ino:m.ino,dev:m.dev,mtime:m.mtime,linkname:m.linkname})}}}finally{a.symbols.walkClose(l)}}}finally{}}else{let o=[...n].sort().reverse();while(o.length>0){let d=o.pop(),l;try{l=hs(d)}catch(w){let p=w.code;if(p==="ENOENT"||p==="ENOTDIR")continue;throw w}let u=l.mode&ys,m=u===ws?"dir":u===bs?"file":u===ks?"symlink":"other",g="";if(m==="symlink")try{g=gs(d)}catch(w){let p=w.code;if(p==="ENOENT"||p==="ENOTDIR")continue;throw w}if(s({path:d,kind:m,mode:l.mode,uid:l.uid,gid:l.gid,nlink:l.nlink,size:l.size,ino:l.ino,dev:l.dev,mtime:Math.floor(l.mtimeMs/1e3),linkname:g}),m==="dir"){let w;try{w=ps(d)}catch(p){let y=p.code;if(y==="ENOENT"||y==="ENOTDIR"||y==="EACCES")continue;throw p}w.sort();for(let p=w.length-1;p>=0;p--)o.push(V.join(d,w[p]))}}}return{entries:r,metadataMs:performance.now()-t,usedNative:c}}function ir(e){let t=e.map(()=>[]),r=new Map;for(let n of e)if(n.kind==="dir"){let i=V.resolve(n.absolute);if(!r.has(i))r.set(i,n.index)}for(let n of e){let i=V.dirname(V.resolve(n.absolute)),s=new Set;while(i&&i!=="."&&i!=="/"&&!s.has(i)){s.add(i);let a=r.get(i);if(a!==void 0&&a!==n.index)t[n.index].push(a);let c=V.dirname(i);if(c===i)break;i=c}}return t}function sr(e,t,r){let n=e.length,i=new Int32Array(n),s=Array.from({length:n},()=>[]);for(let u=0;u<n;u++){i[u]=t[u].length;for(let m of t[u])s[m].push(u)}let a=[],c=(u,m)=>{if(r[u]!==r[m])return r[u]<r[m];return u<m},o=(u)=>{a.push(u);let m=a.length-1;while(m>0){let g=m-1>>1;if(!c(a[m],a[g]))break;[a[m],a[g]]=[a[g],a[m]],m=g}},d=()=>{let u=a[0],m=a.pop();if(a.length>0){a[0]=m;let g=0;for(;;){let w=g*2+1,p=w+1,y=g;if(w<a.length&&c(a[w],a[y]))y=w;if(p<a.length&&c(a[p],a[y]))y=p;if(y===g)break;[a[g],a[y]]=[a[y],a[g]],g=y}}return u};for(let u=0;u<n;u++)if(i[u]===0)o(u);let l=[];while(a.length>0){let u=d();l.push(u);for(let m of s[u])if(--i[m]===0)o(m)}if(l.length!==n){let u=new Set(l);for(let m=0;m<n;m++)if(!u.has(m))l.push(m)}return l}function Ss(e){let t=new Map,r=new Map;for(let c of e)r.set(V.resolve(c.absolute),c.index);for(let c of e){let o=V.dirname(V.resolve(c.absolute));if(!r.has(o))continue;let d=t.get(o);if(d)d.push(c.index);else t.set(o,[c.index])}let n=e.filter((c)=>!r.has(V.dirname(V.resolve(c.absolute)))).map((c)=>c.index),i=[],s=(c)=>{if(c.kind==="dir")return`1\x00${We(c.name)}`;return`0\x00${it(c.name)}\x00${We(c.name)}\x00${Ct(c.size)}\x00${c.name}`},a=(c)=>{let o=e[c];if(i.push(c),o.kind!=="dir")return;let d=t.get(V.resolve(o.absolute));if(!d)return;d.sort((l,u)=>{let m=s(e[l]),g=s(e[u]);if(m!==g)return m<g?-1:1;return l-u});for(let l of d)a(l)};for(let c of n)a(c);return i}function Cs(e){let t=globalThis.Bun;if(t?.hash?.xxHash32)return t.hash.xxHash32(e)>>>0;let r=2166136261;for(let n=0;n<e.length;n++)r^=e[n],r=Math.imul(r,16777619);return r>>>0}function _s(e,t){if(t<=0)return[];let r=4096,n=[0,Math.floor(t/3),Math.floor(t*2/3),Math.max(0,t-r)],i=[...new Set(n)],s=[],a=rr(e,nr);try{for(let c of i){let o=Math.min(r,t-c);if(o<=0)continue;let d=Buffer.allocUnsafe(o),l=mn(a,d,0,o,c);if(l>0)s.push(Cs(d.subarray(0,l)))}}finally{fn(a)}return s.sort((c,o)=>c-o)}function xs(e,t){let r=ir(e),n=Array(e.length),i=[],s=0,a=new Map,c=new Map;for(let p of e){if(p.kind!=="file"||p.size<t)continue;let y=`${p.dev}:${p.ino}`,f=c.get(y);if(f){a.set(p.index,f);continue}let b=_s(p.absolute,p.size);s+=Math.min(p.size,16384),c.set(y,b),a.set(p.index,b),i.push(p.index)}let o=Array.from({length:e.length},(p,y)=>y),d=(p)=>{let y=p;while(o[y]!==y)o[y]=o[o[y]],y=o[y];return y},l=(p,y)=>{let f=d(p),b=d(y);if(f!==b)o[b]=f};for(let p=0;p<4;p++){let y=p*2,f=new Map;for(let b of i){let T=a.get(b);if(T.length<y+2)continue;let v=`${T[y]},${T[y+1]}`,E=f.get(v);if(E===void 0)f.set(v,b);else l(E,b)}}let u=new Map;for(let p of i){let y=d(p),f=u.get(y);if(f)f.push(p);else u.set(y,[p])}let m=[...u.values()].sort((p,y)=>Math.min(...p)-Math.min(...y)),g=0,w=0;for(let p=0;p<m.length;p++){let y=m[p];if(y.length>1)g+=y.length,w++;y.sort((f,b)=>{let T=e[f],v=e[b];if(T.size!==v.size)return v.size-T.size;let E=We(T.name),S=We(v.name);if(E!==S)return E<S?-1:1;return f-b});for(let f=0;f<y.length;f++)n[y[f]]=`1\x00l\x00${st(p)}\x00${st(f,4)}\x00${e[y[f]].name}`}for(let p of e){if(n[p.index]!==void 0)continue;if(p.kind==="dir")n[p.index]=`0\x00${p.name}`;else n[p.index]=`1\x00s\x00${st(p.index)}\x00${p.name}`}return{order:sr(e,r,n),sampledBytes:s,similarFiles:g,similarityGroups:w}}function As(e,t){if(t==="pass")return{order:e.map((i)=>i.index)};if(t==="dir")return{order:Ss(e)};if(t==="window"){let i=Math.max(2,parseInt(process.env.FAST_CACHE_PLACEMENT_WINDOW??"128",10)||128),s=ir(e),a=e.map((c)=>{let o=Math.floor(c.index/i);if(c.kind==="dir")return`${st(o)}\x000\x00${c.name}`;return`${st(o)}\x001\x00${it(c.name)}\x00${Ct(c.size)}\x00${We(c.name)}\x00${c.name}`});return{order:sr(e,s,a)}}if(t==="large"){let i=Math.max(.25,parseFloat(process.env.FAST_CACHE_PLACEMENT_LARGE_MIB??"1")||1),s=xs(e,Math.floor(i*1024*1024));return{order:s.order,sampledBytes:s.sampledBytes,largeFiles:e.filter((a)=>a.kind==="file"&&a.size>=i*1024*1024).length,similarFiles:s.similarFiles,similarityGroups:s.similarityGroups}}let r=ir(e),n=Array(e.length);for(let i of e){if(i.kind==="dir"){n[i.index]=`0\x00${i.name}`;continue}let s=i.name;if(t==="path")n[i.index]=`1\x00${s}`;else if(t==="ext")n[i.index]=`1\x00${it(s)}\x00${s}`;else if(t==="sizeext")n[i.index]=`1\x00${Ct(i.size)}\x00${it(s)}\x00${s}`;else n[i.index]=`1\x00${We(s)}\x00${it(s)}\x00${Ct(i.size)}\x00${s}`}return{order:sr(e,r,n)}}async function*gn(e){let t=_t();if(!t)throw Error("createOrderedTarStream called without FAST_CACHE_PLACEMENT");let{entries:r,metadataMs:n,usedNative:i}=Es(e),s=performance.now(),a=As(r,t),c=performance.now()-s;if(h("orderedPlacement",t),h("orderedMetadataMs",Math.round(n)),h("orderedSortMs",Math.round(c)),h("orderedNativeMetadata",i),h("orderedEntries",r.length),a.sampledBytes!==void 0)h("orderedSampledBytes",a.sampledBytes);if(a.largeFiles!==void 0)h("orderedLargeFiles",a.largeFiles);if(a.similarFiles!==void 0)h("orderedSimilarFiles",a.similarFiles);if(a.similarityGroups!==void 0)h("orderedSimilarityGroups",a.similarityGroups);let o={entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0},d=262144,l=Buffer.alloc(d),u=0,m=function*(){if(u===0)return;let y=l.subarray(0,u);l=Buffer.alloc(d),u=0,yield y},g=function*(y){if(y.byteLength>=d){yield*m(),yield y;return}if(u+y.byteLength>d)yield*m();l.set(y,u),u+=y.byteLength},w=function*(y){if(!et(y)){if(u+K>d)yield*m();l.fill(0,u,u+K),Qe(y,l.subarray(u,u+K)),u+=K;return}let f=Ce(y,{paxPrefix:V.posix.basename(y.name)||"entry"});for(let b of f.preamble)yield*g(b);yield*g(f.header)},p=new Map;for(let y of a.order){e.signal?.throwIfAborted();let f=r[y],b={name:f.name,mode:f.mode&4095,uid:f.uid,gid:f.gid,size:0,mtime:f.mtime,type:"file",linkname:"",uname:"",gname:"",devmajor:0,devminor:0};if(f.kind==="dir"){let E={...b,name:f.name.endsWith("/")?f.name:`${f.name}/`,type:"dir"};o.entries++,o.directories++,e.onEntry?.(E),yield*w(E);continue}if(f.kind==="symlink"){let E={...b,mode:511,type:"symlink",linkname:f.linkname};o.entries++,o.symlinks++,e.onEntry?.(E),yield*w(E);continue}if(f.kind!=="file")continue;if(f.nlink>1){let E=`${f.dev}:${f.ino}`,S=p.get(E);if(S!==void 0&&S!==f.name){let _={...b,type:"hardlink",linkname:S};o.entries++,o.hardlinks++,e.onEntry?.(_),yield*w(_);continue}if(S===void 0)p.set(E,f.name)}let T={...b,size:f.size,type:"file"};o.entries++,o.files++,e.onEntry?.(T),e.onFileBytes?.(f.size),o.uncompressedBytes+=f.size,yield*w(T);let v=Math.ceil(f.size/K)*K;if(v<=d){if(u+v>d)yield*m();if(f.size>0){let E=rr(f.absolute,nr);try{let S=0;while(S<f.size){let _=mn(E,l,u+S,f.size-S,null);if(_<=0)break;S+=_}}finally{fn(E)}}u+=v}else{yield*m();let E=rr(f.absolute,nr),S=ms(f.absolute,{fd:E,autoClose:!0,highWaterMark:262144}),_=f.size;for await(let D of S){e.signal?.throwIfAborted();let I=D,U=Math.min(I.length,_);if(U>0)_-=U,yield U===I.length?I:I.subarray(0,U);if(_<=0)break}if(S.destroy(),await S.cancel?.().catch(()=>{return}),_>0){let D=Buffer.alloc(Math.min(_,1048576));while(_>0){let I=Math.min(_,D.length);_-=I,yield D.subarray(0,I)}}let H=f.size%K;if(H!==0)yield Buffer.alloc(K-H)}}if(u>0)yield*m();if(e.emitEnd!==!1)yield _e;e.onStats?.(o)}var un,ys=61440,ws=16384,bs=32768,ks=40960,nr;var yn=de(()=>{Z();tr();tt();un=new Set(["pass","dir","window","large","path","ext","sizeext","basename"]);nr=ln.O_RDONLY|(ln.O_NOFOLLOW??0)});import{closeSync as cr,constants as wn,createReadStream as vn,lstatSync as He,mkdtempSync as Ls,openSync as dr,opendirSync as Ms,readFileSync as En,readdirSync as ot,readlinkSync as Sn,readSync as Ts,rmSync as bn}from"node:fs";import{spawn as Rs}from"node:child_process";import{cpus as Ns,tmpdir as Os}from"node:os";import{open as Fs}from"node:fs/promises";import*as Y from"node:path";class Cn{depth;items=[];getters=[];putters=[];closed=!1;error;constructor(e){this.depth=e}async push(e){if(this.closed)throw this.error??Error("queue closed");if(this.getters.length>0){this.getters.shift()(e);return}if(this.items.length<this.depth){this.items.push(e);return}await new Promise((t,r)=>{this.putters.push({item:e,resolve:t,reject:r})})}shift(){if(this.items.length>0){let e=this.items.shift(),t=this.putters.shift();if(t)this.items.push(t.item),t.resolve();return Promise.resolve(e)}if(this.closed)return this.error?Promise.reject(this.error):Promise.resolve(void 0);return new Promise((e)=>this.getters.push(e))}close(e){if(this.closed)return;this.closed=!0,this.error=e;for(let t of this.getters.splice(0))t(void 0);for(let t of this.putters.splice(0))t.reject(e??Error("queue closed"))}}function $e(e,t){if(Y.sep==="/"&&e.startsWith(t)&&e[t.length]==="/")return e.slice(t.length+1);let r=Y.relative(t,e),n=r===""?".":r;if(n.startsWith(`..${Y.sep}`)||n==="..")n=e;return n.split(Y.sep).join("/")}function ke(e){return Math.floor(e.mtimeMs/1e3)}function zs(e){return(e&lr)===Ds}function ar(e){return(e&lr)===Is}function Ws(e){return(e&lr)===Us}function at(e,t){let r=-e,n=Hs[r]??"EWALK",i=Error(`Cannot access ${t}: ${n} (errno ${r})`);return i.code=n,i.errno=r,i.path=t,i}function kn(e){let t=dr(e,At);try{return En(t)}finally{cr(t)}}async function $s(e){let t=await Fs(e,At);try{return new Uint8Array(await t.readFile())}finally{await t.close()}}function _n(e){let t=dr(e,At);try{return vn(e,{fd:t,autoClose:!0,highWaterMark:262144})}catch(r){throw cr(t),r}}async function*or(e,t=262144){let r=Buffer.allocUnsafe(t),n=0;for await(let i of e){if(n===0&&i.byteLength>=t){yield i;continue}let s=0;while(s<i.byteLength){let a=Math.min(i.byteLength-s,t-n);if(r.set(i.subarray(s,s+a),n),n+=a,s+=a,n===t)yield r,r=Buffer.allocUnsafe(t),n=0}}if(n>0)yield r.subarray(0,n)}async function*Gs(e){yield*or(Vs(e))}function xn(){let e=process.env.FAST_CACHE_SYNC_READ;return e===void 0||e==="auto"?process.platform==="linux":e==="1"}function Ks(e,t){let r=0,n=[...e];while(n.length>0){let i=n.pop(),s;try{s=Ms(i)}catch{continue}try{for(;;){let a=s.readSync();if(!a)break;if(r++,r>t)return!1;if(a.isDirectory())n.push(Y.join(i,a.name))}}catch{}finally{try{s.closeSync()}catch{}}}return!0}function Lt(e){if(e.linkedFilesOnly||e.reemitParentDirs)return xt(e);if(!xn()&&process.platform==="darwin"&&(process.env.FAST_CACHE_SYNC_READ===void 0||process.env.FAST_CACHE_SYNC_READ==="auto")&&Ks(e.roots,1024))return xt(e);return Gs(e)}function Ys(e){return process.env.FAST_CACHE_NATIVE_ENCODE!=="0"&&!e.onEntry&&!e.linkedFilesOnly&&(!e.deferLinkedPath||e.disjointRoots===!0)&&!e.reemitParentDirs&&(e.roots.length===1||e.disjointRoots===!0)}async function*xt(e){let{workspace:t,roots:r,signal:n}=e,i=new Set,s=new Set,a=new Map,c={entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0},o=Math.max(0,parseInt(process.env.FAST_CACHE_GC_EVERY??"0",10)),d=0,l=he(),u=0,m=0,g=Math.max(0,parseInt(process.env.FAST_CACHE_SAVE_GC??"0",10))*1024*1024,w=0;function p(R){if(g<=0)return;if(w+=R,w>=g)w=0,globalThis.Bun?.gc?.(!0)}let y=262144,f=Buffer.alloc(y),b=0;function T(){let R=f.subarray(0,b);return p(R.length),f=Buffer.alloc(y),b=0,R}function*v(R){let k=Ce(R,{paxPrefix:Y.basename(R.name)||"entry"});for(let M of[...k.preamble,k.header]){if(b&&b+M.length>y)yield T();if(M.length>y)yield M;else f.set(M,b),b+=M.length}}let E;function*S(R){if(!e.reemitParentDirs)return;let k=Y.dirname(R);if(k===E)return;E=k;let M;try{M=He(k)}catch{return}if(!M.isDirectory())return;let z=$e(k,t),C={name:z.endsWith("/")?z:`${z}/`,mode:M.mode&4095,uid:M.uid,gid:M.gid,size:0,mtime:ke(M),type:"dir",linkname:"",uname:"",gname:"",devmajor:0,devminor:0};c.entries++,c.directories++,e.onEntry?.(C),yield*v(C)}async function*_(R,k){let M=_n(R),z=M[Symbol.asyncIterator](),C=k;for(;;){let F=l?performance.now():0,L=await z.next();if(l)m+=performance.now()-F;if(L.done)break;let N=L.value;n?.throwIfAborted();let A=Math.min(N.length,C);if(A>0)C-=A,yield A===N.length?N:N.subarray(0,A);if(C<=0)break}if(M.destroy?.(),await M.cancel?.().catch(()=>{return}),C>0){let F=Buffer.alloc(Math.min(C,1048576));while(C>0){let L=Math.min(C,F.length);C-=L,yield F.subarray(0,L)}}}let H=r.length>1&&!e.disjointRoots,D=[],I,U=0;function O(R,k){if(D.length=0,I=void 0,U=0,e.linkedFilesOnly&&!ar(k.mode))throw Error(`Hardlinked file changed type during save: ${R}`);if(e.deferLinkedPath&&k.nlink>1&&ar(k.mode))return e.deferLinkedPath(R),!1;let M=$e(R,t);if(H){if(i.has(M))return!1;i.add(M)}if(zs(k.mode)){let L={name:M.endsWith("/")?M:`${M}/`,mode:k.mode&4095,uid:k.uid,gid:k.gid,size:0,mtime:k.mtime,type:"dir",linkname:"",uname:"",gname:"",devmajor:0,devminor:0};c.entries++,c.directories++,e.onEntry?.(L);for(let N of v(L))D.push(N);return!0}if(Ws(k.mode)){let L={name:M,mode:511,uid:k.uid,gid:k.gid,size:0,mtime:k.mtime,type:"symlink",linkname:k.linkname??Sn(R),uname:"",gname:"",devmajor:0,devminor:0};c.entries++,c.symlinks++,e.onEntry?.(L);for(let N of v(L))D.push(N);return!1}if(!ar(k.mode))return!1;if(k.nlink>1){let L=`${k.dev}:${k.ino}`,N=a.get(L);if(N!==void 0&&N!==M){let A={name:M,mode:k.mode&4095,uid:k.uid,gid:k.gid,size:0,mtime:k.mtime,type:"hardlink",linkname:N,uname:"",gname:"",devmajor:0,devminor:0};for(let G of S(R))D.push(G);c.entries++,c.hardlinks++,e.onEntry?.(A);for(let G of v(A))D.push(G);return!1}a.set(L,M)}let z=k.size,C={name:M,mode:k.mode&4095,uid:k.uid,gid:k.gid,size:z,mtime:k.mtime,type:"file",linkname:"",uname:"",gname:"",devmajor:0,devminor:0};for(let L of S(R))D.push(L);c.entries++,c.files++,e.onEntry?.(C),e.onFileBytes?.(z),c.uncompressedBytes+=z;let F=Math.ceil(z/K)*K;if(!et(C)){if(b+K>y)D.push(T());Qe(C,f.subarray(b,b+K)),b+=K}else for(let L of v(C))D.push(L);if(F<=y){if(b+F>y)D.push(T());if(z){let L=l?performance.now():0,N=dr(R,At);try{let A=0;while(A<z){let G=Ts(N,f,b+A,z-A,null);if(!G)break;A+=G}}finally{cr(N)}if(l)u+=performance.now()-L}b+=F}else{if(b)D.push(T());I=_(R,z),U=F-z}if(o>0&&++d%o===0){let L=globalThis.Bun;if(typeof L?.gc==="function")L.gc(!0)}return!1}let B=performance.now(),x=St(r);h("nativeWalk",x!==void 0);let P=0,Q=0,W={},te=Object.entries(dn);if(x&&Ys(e)){h("nativeWalkEncode",!0);let R=()=>Buffer.allocUnsafe(1048576),k={},M={},z={};for(let L of[...r].sort()){if(n?.throwIfAborted(),H){if(s.has(L))continue;s.add(L)}let N=x.symbols.walkOpen(L,l,!0,e.deferLinkedPath!==void 0);if(N<0){if(N===-2||N===-20)continue;throw at(N,L)}x.symbols.walkWorkspace(N,t);try{for(;;){let A=R(),G=x.symbols.walkNext(N,A,A.length);if(G===0)break;if(G<0)throw at(G,L);p(G);let re=0;while(re+8<=G){let De=A[re],j=A.readUInt32LE(re+4),ye=re+8;if(ye+j>G)throw Error("Truncated native encode segment");if(De===0){if(j)yield A.subarray(ye,ye+j)}else for(let ft of nt(A.subarray(ye,ye+j),j)){let Ie=ft.reason,bi=l?performance.now():0;O(ft.path,ft);for(let It of D)yield It;if(I){for await(let It of I)yield It;if(U)yield Buffer.alloc(U)}if(b)yield T();if(k[Ie]=(k[Ie]??0)+1,M[Ie]=(M[Ie]??0)+ft.size,l)z[Ie]=(z[Ie]??0)+performance.now()-bi}re=ye+j}}}finally{for(let[A,G]of te){let re=x.symbols.walkCounter(N,G);W[A]=(W[A]??0)+re}x.symbols.walkClose(N)}}let C=W.summaryBytes??0;if(C)e.onFileBytes?.(C);c.entries+=W.summaryEntries??0,c.files+=W.summaryFiles??0,c.directories+=W.summaryDirs??0,c.symlinks+=W.summarySymlinks??0,c.hardlinks+=W.summaryHardlinks??0,c.uncompressedBytes+=C;let F=["none","error","type","hardlink","meta","fd"];for(let[L,N]of Object.entries(k)){let A=F[Number(L)]??`reason${L}`;h(`fallback.${A}.count`,N),h(`fallback.${A}.bytes`,M[Number(L)]??0),h(`fallback.${A}.ms`,z[Number(L)]??0)}}else if(x){let R=Buffer.allocUnsafe(262144);for(let k of[...r].sort()){if(n?.throwIfAborted(),H){if(s.has(k))continue;s.add(k)}let M=x.symbols.walkOpen(k,l);if(M<0){if(M===-2||M===-20)continue;throw at(M,k)}try{for(;;){let z=l?performance.now():0,C=x.symbols.walkNext(M,R,R.length);if(l)P+=performance.now()-z;if(C===0)break;if(C<0)throw at(C,k);let F=l?performance.now():0,L=nt(R,C);if(l)Q+=performance.now()-F;for(let N of L){if(n?.throwIfAborted(),N.kind==="error")throw at(-N.errno,N.path);O(N.path,N);for(let A of D)yield A;if(I){if(yield*I,U)yield Buffer.alloc(U)}}}}finally{if(l)for(let[z,C]of te)W[z]=(W[z]??0)+x.symbols.walkCounter(M,C);x.symbols.walkClose(M)}}}else{let R=[...r].sort().reverse();while(R.length>0){n?.throwIfAborted();let k=R.pop();if(H){if(s.has(k))continue;s.add(k)}let M;try{M=He(k)}catch(F){let L=F.code;if(L==="ENOENT"||L==="ENOTDIR")continue;throw F}let z=O(k,{mode:M.mode,size:M.size,uid:M.uid,gid:M.gid,mtime:ke(M),nlink:M.nlink,ino:M.ino,dev:M.dev});for(let F of D)yield F;if(I){if(yield*I,U)yield Buffer.alloc(U)}if(!z)continue;let C;try{C=ot(k)}catch(F){let L=F.code;if(L==="ENOENT"||L==="ENOTDIR"||L==="EACCES")continue;throw F}C.sort();for(let F=C.length-1;F>=0;F--)R.push(Y.sep==="/"&&k!=="/"?`${k}/${C[F]}`:Y.join(k,C[F]))}}if(l){h("nativeWalkFfiMs",P),h("nativeWalkDecodeMs",Q),h("saveReadMs",u),h("saveLargeReadMs",m);for(let[R,k]of Object.entries(W))h(`nativeWalk.${R}`,k)}if(b)yield f.subarray(0,b);if(e.emitEnd!==!1)yield _e;if(he())h("iterativeWalkMs",performance.now()-B);e.onStats?.(c)}async function*Vs(e){let{workspace:t,roots:r,signal:n}=e,i=new Cn(Math.max(1,parseInt(process.env.FAST_CACHE_PREFETCH??String(Bs),10))),s={entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0},a=Math.max(0,parseInt(process.env.FAST_CACHE_GC_EVERY??"0",10)),c=xn(),o=he();if(c){yield*xt(e);return}let d=0,l=performance.now(),u=0,m=(async()=>{let f=new Set,b=new Set,T=new Map,v=async(E)=>{n?.throwIfAborted();let S=Y.resolve(E);if(b.has(S))return;b.add(S);let _;try{_=He(S)}catch(U){let O=U.code;if(O==="ENOENT"||O==="ENOTDIR")return;throw U}if(e.linkedFilesOnly&&!_.isFile())throw Error(`Hardlinked file changed type during save: ${S}`);if(e.deferLinkedPath&&_.nlink>1&&_.isFile()){e.deferLinkedPath(S);return}let H=$e(S,t);if(f.has(H))return;if(f.add(H),_.isDirectory()){let O={name:H.endsWith("/")?H:`${H}/`,mode:_.mode&4095,uid:_.uid,gid:_.gid,size:0,mtime:ke(_),type:"dir",linkname:"",uname:"",gname:"",devmajor:0,devminor:0};s.entries++,s.directories++,e.onEntry?.(O),await i.push(O);let B;try{B=ot(S)}catch(x){let P=x.code;if(P==="ENOENT"||P==="ENOTDIR"||P==="EACCES")return;throw x}B.sort();for(let x of B)await v(Y.join(S,x));return}if(_.isSymbolicLink()){let U=Sn(S),O={name:H,mode:511,uid:_.uid,gid:_.gid,size:0,mtime:ke(_),type:"symlink",linkname:U,uname:"",gname:"",devmajor:0,devminor:0};s.entries++,s.symlinks++,e.onEntry?.(O),await i.push(O);return}if(!_.isFile())return;if(_.nlink>1){let U=`${_.dev}:${_.ino}`,O=T.get(U);if(O!==void 0){let B={name:H,mode:_.mode&4095,uid:_.uid,gid:_.gid,size:0,mtime:ke(_),type:"hardlink",linkname:O,uname:"",gname:"",devmajor:0,devminor:0};s.entries++,s.hardlinks++,e.onEntry?.(B),await i.push(B);return}T.set(U,H)}let D=_.size,I={name:H,mode:_.mode&4095,uid:_.uid,gid:_.gid,size:D,mtime:ke(_),type:"file",linkname:"",uname:"",gname:"",devmajor:0,devminor:0,absolute:S};if(D<=Ps)if(c)if(o){let U=performance.now();I.data=kn(S),u+=performance.now()-U}else I.data=kn(S);else I.prefetch=$s(S),I.prefetch.catch(()=>{return});s.entries++,s.files++,e.onEntry?.(I),await i.push(I)};try{let E=[...r].sort();for(let S of E)await v(S);i.close(),h("producerMs",performance.now()-l),h("producerReadMs",u)}catch(E){throw i.close(E),E}})();function*g(f){let b=Ce(f,{paxPrefix:Y.basename(f.name)||"entry"});for(let T of b.preamble)yield T;yield b.header}let w=async function*(f,b){if(b===0)return;let T=_n(f),v=b;for await(let E of T){n?.throwIfAborted();let S=E,_=Math.min(S.length,v);if(_>0)v-=_,yield _===S.length?S:S.subarray(0,_);if(v<=0)break}if(T.destroy?.(),await T.cancel?.().catch(()=>{return}),v>0){let E=Buffer.alloc(Math.min(v,1048576));while(v>0){let S=Math.min(v,E.length);v-=S,yield E.subarray(0,S)}}},p=0,y=performance.now();try{while(!0){let f=await i.shift();if(!f)break;n?.throwIfAborted();for(let v of g(f))yield v;if(f.type!=="file")continue;e.onFileBytes?.(f.size),s.uncompressedBytes+=f.size;let b=0;if(f.data){let v=f.data,E=Math.min(v.byteLength,f.size);if(E>0)b=E,yield E===v.byteLength?v:v.subarray(0,E)}else if(f.prefetch){let v=o?performance.now():0,E=await f.prefetch;if(o)p+=performance.now()-v;let S=Math.min(E.byteLength,f.size);if(S>0)b=S,yield S===E.byteLength?E:E.subarray(0,S)}else if(f.absolute)for await(let v of w(f.absolute,f.size))b+=v.byteLength,yield v;if(b<f.size){let v=f.size-b,E=Buffer.alloc(Math.min(v,1048576));while(v>0){let S=Math.min(v,E.length);v-=S,yield E.subarray(0,S)}}let T=f.size%K;if(T!==0)yield Buffer.alloc(K-T);if(a>0&&++d%a===0){let v=globalThis.Bun;if(typeof v?.gc==="function")v.gc(!0)}}if(e.emitEnd!==!1)yield _e;h("consumerMs",performance.now()-y),h("consumerReadMs",p),e.onStats?.(s)}finally{i.close(),await m.catch(()=>{return})}}function ur(e,t,r){return xt({workspace:e.workspace,roots:t,signal:e.signal,disjointRoots:!0,linkedFilesOnly:!0,reemitParentDirs:!0,emitEnd:!1,onEntry:e.onEntry,onStats:(n)=>Mt(r,n)})}function qs(){return{entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0}}function fr(e){try{let t=JSON.parse(En(e,"utf8"));if(!Array.isArray(t.linkedPaths)||!t.stats)throw Error("Invalid fragment sidecar");return t}catch(t){throw Error(`Cannot read fragment metadata: ${e}`,{cause:t})}}function Mt(e,t){e.entries+=t.entries,e.files+=t.files,e.directories+=t.directories,e.symlinks+=t.symlinks,e.hardlinks+=t.hardlinks,e.uncompressedBytes+=t.uncompressedBytes}function Js(e){let t=0,r=[e];while(r.length>0){let n=r.pop(),i;try{i=He(n)}catch{continue}if(i.isDirectory()){let s;try{s=ot(n)}catch{continue}for(let a of s)r.push(Y.join(n,a))}else if(i.isFile())t+=i.size}return t}function An(e,t){let r=0,n=[...e];while(n.length>0){let i=n.pop(),s;try{s=He(i)}catch{continue}if(r+=1024,r>t)return!1;if(s.isDirectory()){let a;try{a=ot(i)}catch{continue}for(let c of a)n.push(Y.join(i,c))}else if(s.isFile()){if(r+=s.size,r>t)return!1}}return!0}function js(e,t,r,n){let i=[],s=0;for(let a=0;a<r;a++){let c=r-a;if(c===1){i.push(e.slice(s));break}let o=0;for(let w=s;w<e.length;w++)o+=t[w]??0;let d=o/c,l=a===0&&n>0?d*Math.min(1,n):d,u=[],m=0,g=e.length-(c-1);while(s<g)if(u.push(e[s]),m+=t[s]??0,s++,m>=l)break;i.push(u)}return i}function ct(e){if(_t()!==null)return null;let t=e.roots[0];if(process.env.FAST_CACHE_FRAGMENT_READY!=="1")return null;if(process.env.FAST_CACHE_PARALLEL_SAVE==="0")return null;if(!t||process.platform!=="linux"&&process.platform!=="darwin"||e.roots.length!==1)return null;let r;try{r=He(t)}catch{return null}if(!r.isDirectory())return null;let n=ot(t).sort(),i=Math.max(2,parseInt(process.env.FAST_CACHE_PARALLEL_MIN_CHILDREN??"64",10));if(n.length<i)return null;let s=parseInt(process.env.FAST_CACHE_PARALLEL_WORKERS??"0",10),a=Math.min(s>0?s:Math.min(4,Math.max(1,Ns().length-1)),n.length);if(a<2)return null;let c=n.map((m)=>Y.join(t,m)),o=Math.max(0,parseFloat(process.env.FAST_CACHE_FIRST_FRAME_FRACTION??"0.5")||0),d=process.env.FAST_CACHE_PARALLEL_BALANCE!=="0",l,u=[];if(d){let m=c.map(Js);l=js(c,m,a,o);let g=new Map;c.forEach((w,p)=>g.set(w,m[p])),u=l.map((w)=>w.reduce((p,y)=>p+(g.get(y)??0),0))}else{let m=Math.ceil(n.length/a);l=[];for(let g=0;g<n.length;g+=m)l.push(c.slice(g,g+m))}return{root:t,rootStat:r,children:n,groups:l,estimatedBytes:u}}async function*Xs(e,t){let r=t===void 0?ct(e):t;if(!r){yield*Lt(e);return}let{root:n,rootStat:i,groups:s}=r,a=Ls(Y.join(Os(),"fast-cache-frag-")),c=process.env.FAST_CACHE_FRAGMENT_SCRIPT||"",o=c?[c,"--write-fragment"]:["--write-fragment"],d=s.map((l,u)=>{let m=Y.join(a,`${u}.tar`),g=Y.join(a,`${u}.hardlinks.json`),w=Rs(process.execPath,[...o,m,e.workspace,...l],{env:{...process.env,FAST_CACHE_DEFERRED_HARDLINKS:g},stdio:["ignore","ignore","pipe"]}),p=[];w.stderr?.on("data",(f)=>p.push(f));let y=new Promise((f,b)=>{w.on("error",b),w.on("exit",(T)=>f(T??1))});return{child:w,output:m,sidecar:g,exited:y,stderr:p}});try{let l=$e(n,e.workspace),u={name:l.endsWith("/")?l:`${l}/`,mode:i.mode&4095,uid:i.uid,gid:i.gid,size:0,mtime:ke(i),type:"dir",linkname:"",uname:"",gname:"",devmajor:0,devminor:0},m=Ce(u,{paxPrefix:Y.basename(u.name)||"entry"});for(let p of m.preamble)yield p;yield m.header;for(let p of d){let y=await p.exited;if(y!==0)throw Error(`Save fragment failed (${y}): ${Buffer.concat(p.stderr).toString("utf8").slice(-2e3)}`);let f=vn(p.output);for await(let b of f)yield b;bn(p.output,{force:!0})}let g=[],w=qs();for(let p of d){let y=fr(p.sidecar);Mt(w,y.stats);for(let f of y.linkedPaths)g.push(f)}if(g.length)yield*ur(e,g,w);if(w.entries++,w.directories+=1,e.emitEnd!==!1)yield _e;h("parallelFragments",s.length),h("deferredHardlinks",w.hardlinks),e.onStats?.(w)}finally{for(let l of d)if(l.child.exitCode===null)l.child.kill("SIGKILL");bn(a,{recursive:!0,force:!0})}}function mr(e,t){if(_t()!==null&&hn(e))return or(gn(e));if((process.platform==="linux"||process.platform==="darwin")&&e.roots.length===1&&process.env.FAST_CACHE_PARALLEL_SAVE!=="0")return or(Xs(e,t));return Lt(e)}var Ps=1048576,Bs=64,lr=61440,Ds=16384,Is=32768,Us=40960,Hs,At;var Tt=de(()=>{Z();tr();yn();tt();Hs=process.platform==="darwin"?{2:"ENOENT",12:"ENOMEM",13:"EACCES",20:"ENOTDIR",22:"EINVAL",24:"EMFILE",55:"ENOBUFS",62:"ELOOP",63:"ENAMETOOLONG"}:{2:"ENOENT",12:"ENOMEM",13:"EACCES",20:"ENOTDIR",22:"EINVAL",24:"EMFILE",36:"ENAMETOOLONG",40:"ELOOP",105:"ENOBUFS"};At=wn.O_RDONLY|(wn.O_NOFOLLOW??0)});import{createWriteStream as vo,writeFileSync as Eo}from"node:fs";async function yi(e,t,r){let n=performance.now(),i=process.cpuUsage(),s=vo(e,{highWaterMark:1048576}),a=process.env.FAST_CACHE_DEFERRED_HARDLINKS,c=[],o,d={workspace:t,roots:r,disjointRoots:!0,deferLinkedPath:a?(g)=>c.push(g):void 0,emitEnd:!1,onStats:(g)=>{o=g}},l=process.env.FAST_CACHE_FRAGMENT_COMPRESSION,u=Lt(d),m=l==="zstd"||l==="gzip"?Ne(u,l==="gzip"?"gzip":"zstd-without-long"):u;try{for await(let g of m)if(!s.write(g))await new Promise((w,p)=>{s.once("drain",w),s.once("error",p)})}finally{await new Promise((g,w)=>s.end((p)=>p?w(p):g()))}if(a){let g=process.cpuUsage(i);Eo(a,JSON.stringify({linkedPaths:c,cpuUserMs:g.user/1e3,cpuSystemMs:g.system/1e3,wallMs:performance.now()-n,stats:o??{entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0}}))}}var wi=de(()=>{Tt();Oe();oe()});var Ut=globalThis.fetch;if(process.platform!=="win32"&&process.env.FAST_CACHE_PRECONNECT!=="0"&&Ut&&typeof Ut.preconnect==="function")for(let e of["ACTIONS_RESULTS_URL","ACTIONS_CACHE_URL"]){let t=process.env[e];if(!t)continue;try{let r=Ut.preconnect(t);if(r&&typeof r.catch==="function")r.catch(()=>{return})}catch{}}we();Z();we();Z();function Ci(){let e=process.env.GITHUB_SERVER_URL;if(!e)return!1;let t=new URL(e).hostname.toLowerCase();return t!=="github.com"&&![".ghe.com",".localhost"].some((r)=>t.endsWith(r))}function je(){if(Ci())return"v1";return process.env.ACTIONS_CACHE_SERVICE_V2?"v2":"v1"}function gt(){if(je()==="v2")return process.env.ACTIONS_RESULTS_URL||"";return process.env.ACTIONS_CACHE_URL||process.env.ACTIONS_RESULTS_URL||""}function Wr(){if(je()==="v2")return!!process.env.ACTIONS_RESULTS_URL;return!!process.env.ACTIONS_CACHE_URL}var _i=["none","read","write","write-only"];function yt(){return(process.env.ACTIONS_CACHE_MODE||"").trim().toLowerCase()}function Hr(e=yt()){if(!_i.includes(e))return!0;return e==="write"||e==="write-only"}function Re(){let e=process.env.ACTIONS_RUNTIME_TOKEN;if(!e)throw Error("Unable to get the ACTIONS_RUNTIME_TOKEN env variable");return e}we();oe();ue();Z();Oe();import{chmodSync as lc,closeSync as uc,constants as Hi,fchmodSync as fc,futimesSync as mc,lstatSync as hc,mkdirSync as pc,openSync as gc,realpathSync as wc,unlinkSync as bc,utimesSync as kc,writeSync as vc,writevSync as Ec}from"node:fs";ue();Z();tt();import{createRequire as Wi}from"node:module";var Qo=Wi(import.meta.url);var xc=Promise.resolve();var Ac=Hi.O_NOFOLLOW??0;ue();import{constants as Xt}from"node:fs";import{readdir as $i,realpath as Gi,stat as en}from"node:fs/promises";import*as Qt from"node:os";import*as q from"node:path";var Ki=/[*?[]/;function Et(){let e=process.env.GITHUB_WORKSPACE;return e?q.resolve(e):process.cwd()}function Yi(e){if(e==="~")return Qt.homedir();if(e.startsWith("~/")||e.startsWith("~\\"))return q.join(Qt.homedir(),e.slice(2));return e}function Vi(e){let t=e.trim();if(!t)return t;t=Yi(t);let r=t.split(/[\\/]+/);for(let n=0;n<r.length;n++){if(r[n]==="..")throw new be(`Invalid pattern '${e}'. Relative pathing '.' and '..' is not allowed.`);if(r[n]==="."&&n!==0)throw new be(`Invalid pattern '${e}'. Relative pathing '.' and '..' is not allowed.`)}return t}function qi(e){let t=e.trim(),r=!1;while(t.startsWith("!"))r=!r,t=t.slice(1).trim();return{negate:r,value:t}}function Ji(e,t){return q.isAbsolute(e)?q.normalize(e):q.resolve(t,e)}function ji(e){return Ki.test(e)}function Xi(e){let t=e.replace(/\\/g,"/"),r="";for(let n=0;n<t.length;n++){let i=t[n];if(i==="*")if(t[n+1]==="*")if(n++,t[n+1]==="/")n++,r+="(?:.*/)?";else r+=".*";else r+="[^/]*";else if(i==="?")r+="[^/]";else if(i==="["){let s=n+1;if(t[s]==="!"||t[s]==="^")s++;if(t[s]==="]")s++;while(s<t.length&&t[s]!=="]")s++;if(s>=t.length)r+="\\[";else{let a=t.slice(n+1,s);if(a.startsWith("!"))a=`^${a.slice(1)}`;r+=`[${a}]`,n=s}}else if("\\^$+.|(){}".includes(i))r+=`\\${i}`;else r+=i}return new RegExp(`^${r}$`)}function tn(e,t){let r=e.replace(/\\/g,"/"),n=t.replace(/\\/g,"/"),i=globalThis.Bun;if(i?.Glob)try{return new i.Glob(r).match(n)}catch{}return Xi(r).test(n)}async function Zi(e,t){let r=globalThis.Bun;if(!r?.Glob)return Qi(e,t);let n=[],i=new r.Glob(e);for await(let s of i.scan({cwd:t,dot:!0,onlyFiles:!1,followSymlinks:!1,absolute:!1}))n.push(s);return n}async function rn(e,t,r,n,i){i?.throwIfAborted();let s;try{s=await Gi(e)}catch{s=e}if(n.has(s))return;n.add(s);let a;try{a=await $i(e,{withFileTypes:!0})}catch{return}for(let c of a){let o=q.join(e,c.name),d=q.relative(e,o).split(q.sep).join("/");if(tn(t,d))r.push(o);if(c.isDirectory())await rn(o,t,r,n,i)}}async function Qi(e,t){let r=[];return await rn(t,e.split(q.sep).join("/"),r,new Set),r}async function Zt(e){try{return await en(e),!0}catch{return!1}}async function nn(e,t=Et(),r){let n=[],i=[];for(let o of e){if(!o)continue;let d=o.trim();if(!d||d.startsWith("#"))continue;let{negate:l,value:u}=qi(d);if(!u)continue;let m=Vi(u),g=Ji(m,t);if(l)i.push(g);else n.push(g)}let s=new Set;for(let o of n){r?.throwIfAborted();let d=q.parse(o),u=o.slice(d.root.length).split(q.sep).filter(Boolean),m=0;for(let f of u){if(ji(f))break;m++}let g=m>0?q.join(d.root,...u.slice(0,m)):d.root;if(m===u.length){if(await Zt(g))s.add(g);continue}let w=u.slice(m).join("/")||"**",p;try{p=await en(g)}catch{continue}if(!p.isDirectory())continue;let y=await Zi(w,g);for(let f of y){let b=q.resolve(g,f);if(await Zt(b))s.add(b)}if(/(^|\/)\*\*$/.test(w)&&await Zt(g))s.add(g)}let a=[];for(let o of[...s].sort()){let d=!1;for(let l of i)if(tn(l,o)){d=!0;break}if(!d)a.push(o)}let c=a.map((o)=>{let d=q.relative(t,o);return d===""?".":d.split(q.sep).join("/")});return{roots:a,names:c,workspace:t}}var Oc=Xt.S_IXUSR|Xt.S_IXGRP|Xt.S_IXOTH;oe();Z();Oe();tt();Tt();import{createReadStream as Ln,createWriteStream as Zs,mkdtempSync as Qs,rmSync as Mn,statSync as Rt}from"node:fs";import{pipeline as ea}from"node:stream/promises";import{spawn as ta}from"node:child_process";import*as Pe from"node:path";import{tmpdir as ra}from"node:os";function na(){return{entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0}}function ia(e){let t=Buffer.allocUnsafe(8+e.byteLength);return t.writeUInt32LE(407710288,0),t.writeUInt32LE(e.byteLength,4),Buffer.from(e).copy(t,8),t}function pe(e){return ia(Buffer.from(JSON.stringify(e),"utf8"))}var hr=new Uint8Array([81,42,77,24,0,0,0,0]);async function Tn(e,t){async function*r(){yield*e}let n=[];for await(let i of Ne(r(),t))n.push(Buffer.from(i));return Buffer.concat(n)}function sa(e,t){let r=$e(t.root,e.workspace);return{name:r.endsWith("/")?r:`${r}/`,mode:t.rootStat.mode&4095,uid:t.rootStat.uid,gid:t.rootStat.gid,size:0,mtime:ke(t.rootStat),type:"dir",linkname:"",uname:"",gname:"",devmajor:0,devminor:0}}function aa(e){let t=Ce(e,{paxPrefix:Pe.basename(e.name)||"entry"});return[...t.preamble,t.header]}function Rn(e,t,r){if(t==="gzip")return;let n=r===void 0?ct(e):r;if(!n)return;return oa(e,n)}async function*oa(e,t){let r=sa(e,t),n=Qs(Pe.join(ra(),"fast-cache-frame-")),i=process.env.FAST_CACHE_FRAGMENT_SCRIPT||"",s=i?[i,"--write-fragment"]:["--write-fragment"],a=t.groups.map((x,P)=>({index:P,group:x,output:Pe.join(n,`${P}.zst`),sidecar:Pe.join(n,`${P}.json`),stderr:[],settledBytes:0,readBytes:0,removed:!1,started:!1})),c=na(),o=[],d=0,l=0,u=0,m=4194304,g=0,w=0,p=0,y=0,f=0,b=0,T=0,v=0,E=0,S=[];function _(){if(!he())return;let x=0;for(let P of a){if(P.removed)continue;try{x+=Rt(P.output).size}catch{}}if(y++,x<=p)return;p=x;try{let P=process.memoryUsage();f=P.heapUsed,b=P.arrayBuffers,T=P.external,v=P.rss}catch{}}let H=Math.max(1,Math.min(a.length,parseInt(process.env.FAST_CACHE_FRAGMENT_CONCURRENCY??"0",10)||a.length)),D=0,I=0,U=0,O=!1;function B(){while(!O&&U<a.length&&D<H){let x=a[U++];if(x.started=!0,D++,D>I)I=D;let P=ta(process.execPath,[...s,x.output,e.workspace,...x.group],{env:{...process.env,FAST_CACHE_FRAGMENT_COMPRESSION:"zstd",FAST_CACHE_ZSTD_WORKERS:"0",FAST_CACHE_DEFERRED_HARDLINKS:x.sidecar},stdio:["ignore","ignore","pipe"]});x.child=P,P.stderr?.on("data",(W)=>x.stderr.push(W));let Q=new Promise((W,te)=>{P.on("error",te),P.on("exit",(R)=>W(R??1))});x.exited=Q,Q.then((W)=>{if(D--,W!==0)O=!0;else{try{x.settledBytes=Rt(x.output).size}catch{x.settledBytes=0}if(g+=x.settledBytes,S.push(x.settledBytes),l+=x.settledBytes,l>u)u=l;_()}B()}).catch(()=>{D--,O=!0,B()})}}B();try{yield pe({t:"FCA",v:1});let P=await Tn(aa(r),"zstd-without-long");yield pe({t:"f",k:"root",n:P.byteLength}),yield P;for(let R of a){B();let k=R.exited;if(!k)throw Error(`Save fragment ${R.index} was never started`);let M=await k;if(M!==0)throw Error(`Save fragment failed (${M}): ${Buffer.concat(R.stderr).toString("utf8").slice(-2e3)}`);let z=fr(R.sidecar);Mt(c,z.stats),d+=(z.cpuUserMs??0)+(z.cpuSystemMs??0);for(let A of z.linkedPaths)o.push(A);l-=R.settledBytes,R.settledBytes=0;let C=Rt(R.output).size;yield pe({t:"f",k:"fragment",n:C}),_();let L=Ln(R.output),N=0;for await(let A of L){if(w+=A.byteLength,R.readBytes+=A.byteLength,A.byteLength>E)E=A.byteLength;if(N+=A.byteLength,N>=m)N=0,_();yield A}R.removed=!0,Mn(R.output,{force:!0}),_()}if(o.length){let R=ur(e,o,c),k=Pe.join(n,"linked.zst");await ea(Ne(R,"zstd-without-long"),Zs(k)),yield pe({t:"f",k:"links",n:Rt(k).size}),yield*Ln(k)}let W=await Tn([_e],"zstd-without-long");yield pe({t:"f",k:"tail",n:W.byteLength}),yield W,c.entries++,c.directories+=1,ee("archive.uncompressed",c.uncompressedBytes),e.onFileBytes?.(c.uncompressedBytes),yield pe({t:"end"}),h("parallelFragments",t.groups.length),h("frameEstimatedBytes",t.estimatedBytes),h("frameConcurrencyLimit",H),h("frameConcurrencyMax",I),h("deferredHardlinks",c.hardlinks),h("framedArchive",!0),h("frameWorkerCpuMs",d),h("frameOrderWaitMaxBytes",u),h("frameSpoolWrittenBytes",g),h("frameSpoolReadBytes",w),h("frameSpoolMaxBytes",p),h("frameSpoolSamples",y),h("frameSpoolMaxHeapUsedBytes",f),h("frameSpoolMaxArrayBuffersBytes",b),h("frameSpoolMaxExternalBytes",T),h("frameSpoolMaxRssBytes",v),h("frameSpoolMaxReadChunkBytes",E),h("frameSpoolFragmentBytes",S),e.onStats?.(c)}finally{for(let x of a)if(x.child&&x.child.exitCode===null)x.child.kill("SIGKILL");Mn(n,{recursive:!0,force:!0})}}Z();Oe();oe();import{createHash as da}from"node:crypto";import{accessSync as la,constants as ua,statSync as fa}from"node:fs";import*as Nn from"node:path";function ma(e){let t=globalThis.Bun?.CryptoHasher;if(t)try{return new t("sha256").update(e).digest("hex")}catch{}return da("sha256").update(e).digest("hex")}function Nt(e,t,r=!1,n=process.platform){let i=e.slice();if(t)i.push(t);if(n==="win32"&&!r)i.push("windows-only");return i.push($r),ma(i.join("|"))}function ha(e){let t=process.env.PATH??"",r=process.platform==="win32"?";":":",n=process.platform==="win32"?(process.env.PATHEXT??".EXE;.CMD;.BAT;.COM").split(";"):[""];for(let i of t.split(r)){if(!i)continue;for(let s of n){let a=Nn.join(i,`${e}${s}`);try{if(!fa(a).isFile())continue;if(process.platform!=="win32")la(a,ua.X_OK);return a}catch{}}}return}function pr(){let e=(process.env.FAST_CACHE_COMPRESSION??"").trim().toLowerCase();if(e==="gzip")return"gzip";if(e==="zstd"||e==="zstd-without-long")return"zstd-without-long";let t=globalThis.Bun?.which;if(typeof t==="function")try{if(t("zstd"))return"zstd-without-long";return"gzip"}catch{}return ha("zstd")?"zstd-without-long":"gzip"}oe();ue();we();we();oe();ue();Z();Z();import*as Ft from"node:https";import*as Bn from"node:tls";var pa=[8,0,3,6,19,31,12,4,11,14,5,32,2,10,7,13,15,30,1,18,9,16,17],gr=pa.map((e)=>`productionresultssa${e}.blob.core.windows.net`),On=0,ga=50,ya=120,wa=3e3,ba=3e4;function Fn(){let e=process.env.FAST_CACHE_PRECONNECT_COUNT,t=e===void 0?On:Number(e);if(!Number.isFinite(t))return gr.slice(0,On);return gr.slice(0,Math.max(0,Math.min(gr.length,Math.floor(t))))}function Dn(){let e=Number(process.env.FAST_CACHE_PRECONNECT_WAIT_MS);return Number.isFinite(e)&&e>=0?e:ya}var ge=!1,yr=0,Ge=0,fe,xe,Ke,Ot=[],dt=0,Pn=0;function ka(){if(process.platform==="win32")return!0;if(process.env.FAST_CACHE_PRECONNECT==="0")return!0;for(let e of["HTTPS_PROXY","https_proxy","HTTP_PROXY","http_proxy","ALL_PROXY","all_proxy"])if(process.env[e])return!0;if(typeof Bun>"u"||typeof Bun.connect!=="function")return!0;return!1}function va(){let e=Number(process.env.FAST_CACHE_PRECONNECT_THRESHOLD_MS);return Number.isFinite(e)&&e>=0?e:ga}function Ea(e,t){let r=performance.now();return new Promise((n,i)=>{let s=!1,a=setTimeout(()=>{if(s)return;s=!0,i(Error("TCP probe timed out"))},3e3);a.unref?.();let c=Bun.connect;c({hostname:e,port:t,socket:{open(o){if(s)return;s=!0,clearTimeout(a);let d=performance.now()-r;try{if(typeof o.end==="function")o.end();else o.terminate?.()}catch{}n(d)},data(){},close(){},error(){}}}).catch((o)=>{if(s)return;s=!0,clearTimeout(a),i(o)})})}function lt(e){if(e.timer)clearTimeout(e.timer),e.timer=void 0;try{e.socket.destroy()}catch{}}function wr(){if(Ke)clearTimeout(Ke),Ke=void 0;Ot=[]}function Sa(e,t,r){let n=Bn.connect({host:e,port:443,servername:e,rejectUnauthorized:!0,ALPNProtocols:["http/1.1"]}),i={host:e,socket:n,ready:Promise.resolve()};i.ready=new Promise((s,a)=>{i.timer=setTimeout(()=>{if(i.readyMs!==void 0||i.error)return;i.error="preconnect timed out",lt(i),a(Error(i.error))},wa),i.timer.unref?.(),n.once("secureConnect",()=>{if(i.error)return;if(i.timer)clearTimeout(i.timer),i.timer=void 0;i.readyMs=performance.now()-r,s()}),n.once("error",(c)=>{if(i.error)return;if(i.timer)clearTimeout(i.timer),i.timer=void 0;i.error=String(c),a(c)})}),i.ready.catch(()=>{return}),n.on("error",()=>{return}),t.set(e,i),dt++,h("uploadPreconnectLaunched",dt)}function Ca(e){let t=new Map,r=performance.now();Pn=e.length,dt=0,Ot=e.slice(),h("uploadPreconnectPlanned",Pn),h("uploadPreconnectLaunched",0);let n=Number(process.env.FAST_CACHE_PRECONNECT_BATCH),i=Number.isFinite(n)&&n>=1?Math.floor(n):4,s=Number(process.env.FAST_CACHE_PRECONNECT_STAGGER_MS),a=Number.isFinite(s)&&s>=0?Math.floor(s):10,c=()=>{Ke=void 0;let o=Ot.splice(0,i);for(let d of o)Sa(d,t,r);if(Ot.length>0)Ke=setTimeout(c,a),Ke.unref?.()};return c(),t}function In(){if(ge||ka())return;if(!process.env.ACTIONS_CACHE_SERVICE_V2)return;if(Fn().length===0)return;let e=process.env.ACTIONS_RESULTS_URL;if(!e)return;let t;try{t=new URL(e)}catch{return}if(t.protocol!=="https:"||t.port)return;ge=!0,yr=performance.now();let r=++Ge,n=va(),i=!1,s=!1,a=()=>{if(i)return;i=!0;let l=Fn();if(h("uploadPreconnectCandidateDelayMs",Math.round((performance.now()-yr)*10)/10),l.length===0){h("uploadPreconnectCandidates",0),h("uploadPreconnectPlanned",0),ge=!1;return}fe=Ca(l),h("uploadPreconnectCandidates",fe.size)},c=!1,o=()=>{if(r!==Ge||!ge||s)return;if(!c){c=!0,setTimeout(o,0).unref?.();return}a()},d=setTimeout(o,n);d.unref?.(),Ea(t.hostname,443).then((l)=>{if(s=!0,clearTimeout(d),r!==Ge||!ge)return;if(h("uploadPreconnectProbeMs",Math.round(l*10)/10),l>n)a();else{if(fe){wr();for(let u of fe.values())lt(u);fe=void 0}ge=!1}},()=>{if(s=!0,clearTimeout(d),r!==Ge)return;if(!fe)ge=!1})}function Un(e){if(xe)xe.release();wr();let t=fe;if(fe=void 0,Ge++,!t){ge=!1;return}let r=e.toLowerCase(),n=t.get(r);h("uploadPreconnectHost",r),h("uploadPreconnectCandidates",dt),h("uploadPreconnectLaunchedAtClaim",dt),h("uploadPreconnectClaimed",n!==void 0),h("uploadPreconnectClaimMs",Math.round((performance.now()-yr)*10)/10),h("uploadPreconnectReadyMs",n?.readyMs===void 0?null:Math.round(n.readyMs*10)/10);for(let a of t.values())if(a!==n)lt(a);if(ge=!1,!n)return;let i=!1,s={host:r,socket:n.socket,ready:n.ready,isReady:()=>n.readyMs!==void 0&&!n.error,isUsable:()=>!n.error&&!n.socket.destroyed,release:()=>{if(i)return;if(i=!0,lt(n),xe===s)xe=void 0}};return xe=s,s}function Pt(){if(Ge++,ge=!1,wr(),fe){for(let e of fe.values())lt(e);fe=void 0}if(xe)xe.release(),xe=void 0}class zn extends Ft.Agent{socket;constructor(e){super({keepAlive:!1,maxSockets:1}),this.socket=e}createConnection(e,t){let r=this.socket;if(this.socket=void 0,r)return r;return super.createConnection(e,t)}}function Wn(e,t,r,n,i){let s=new URL(e);if(s.protocol!=="https:")return Promise.reject(Error("preconnected upload requires https"));let a=Number(process.env.FAST_CACHE_SOCKET_TIMEOUT_MS),c=Number.isFinite(a)&&a>0?a:ba,o=new zn(n.socket),d=Buffer.isBuffer(t)?t:Buffer.from(t.buffer,t.byteOffset,t.byteLength);return new Promise((l,u)=>{let m=!1,g=(y,f)=>{if(m)return;if(m=!0,i?.removeEventListener("abort",p),y)u(y);else l(f)},w=Ft.request({protocol:"https:",hostname:s.hostname,port:s.port||443,path:`${s.pathname}${s.search}`,method:"PUT",agent:o,signal:i,headers:{...r,"Content-Length":String(d.byteLength)}},(y)=>{let f=[],b=0;y.on("data",(T)=>{if(b>=65536)return;let v=Buffer.from(T),E=Math.min(v.byteLength,65536-b);f.push(v.subarray(0,E)),b+=E}),y.on("error",(T)=>g(T)),y.on("aborted",()=>g(Error("upload response aborted"))),y.on("end",()=>{if(y.complete===!1){g(Error("upload response incomplete"));return}g(null,{status:y.statusCode??0,statusText:y.statusMessage??"",body:Buffer.concat(f).toString("utf8")})})});function p(){w.destroy(Error("upload aborted"))}if(i?.aborted)p();else i?.addEventListener("abort",p,{once:!0});w.setTimeout(c,()=>{w.destroy(Error("upload timed out"))}),w.on("error",(y)=>g(y)),w.end(d)}).finally(()=>{o.destroy(),n.release()})}function Ve(e){return new Promise((t)=>setTimeout(t,e))}function $n(e){if(process.platform==="win32"||process.env.FAST_CACHE_PRECONNECT==="0")return;let t=globalThis.fetch;if(!t||typeof t.preconnect!=="function")return;try{let r=t.preconnect(e);if(r&&typeof r.catch==="function")r.catch(()=>{return})}catch{}}function Ye(e){return e===429||e===502||e===503||e===504||e>=500}var ce={requests:0,retries:0,status429:0,status503:0};function br(e,t){if(ce.requests++,e===429)ce.status429++;if(e===503)ce.status503++;if(t)ce.retries++}function Gn(e,t){return`${e.endsWith("/")?e:`${e}/`}${t}`}async function ut(e,t,r={}){let n=r.attempts??Yr,i=r.delayMs??Vr,s;for(let a=1;a<=n;a++){let c=new Headers(t.headers);if(c.set("User-Agent",wt),r.token)c.set("Authorization",`Bearer ${r.token}`);for(let[o,d]of Object.entries(r.headers??{}))c.set(o,d);try{let o=await fetch(e,{...t,headers:c,signal:r.signal});br(o.status,!o.ok&&a<n&&Ye(o.status));let d=await o.text(),l;try{l=d?JSON.parse(d):{}}catch{l={}}if(o.ok)return{status:o.status,headers:o.headers,body:l,text:d};let u=l.message??l.msg??d??`Cache service responded with ${o.status}`;if(a<n&&Ye(o.status)){ne(`HTTP ${o.status} from ${e}; retrying in ${i} ms`),await Ve(i),s=new J(u,o.status);continue}throw new J(u,o.status)}catch(o){if(o instanceof J&&!Ye(o.statusCode??0))throw o;if(s=o,a<n){ne(`Request to ${e} failed: ${o.message}; retrying`),await Ve(i);continue}throw o}}throw s instanceof Error?s:Error(String(s))}function _a(e){let t=0;for(let r of e)t+=r.byteLength;return t}function xa(e,t){let r=e.slice(),n=0;return new ReadableStream({pull(i){while(n<r.length){let s=r[n++];if(s.byteLength>0){i.enqueue(s);return}}if(t)t.settled=!0;i.close()},cancel(){if(t)t.settled=!0}})}function Kn(e,t,r){if(t===0){if(r)r.settled=!0;return{body:new Uint8Array(0)}}return{body:xa(e,r),duplex:"half"}}class Yn{blockSize;capacity;free=[];allocated=0;constructor(e,t){this.blockSize=e;this.capacity=t}acquire(){let e=this.free.pop();if(e)return e;if(this.allocated>=this.capacity)throw Error(`Upload buffer pool exhausted (${this.capacity} blocks of ${this.blockSize} bytes)`);return this.allocated++,Buffer.allocUnsafe(this.blockSize)}release(e){this.free.push(e)}stats(){return{capacity:this.capacity,allocated:this.allocated,free:this.free.length}}}class kr{blockSize;parts=[];used=0;pooled;mode;pool;copiedBytes=0;ownedBytes=0;compactedBytes=0;quarantined=0;constructor(e,t){this.blockSize=e;this.pool=new Yn(e,t+1)}get pending(){return this.used}append(e,t,r,n){if(this.used===0&&this.mode===void 0)this.mode=n?"owned":"pooled";let i=e.subarray(t,t+r);if(this.mode==="owned"){if(n)if(e.buffer.byteLength>r*2)i=Buffer.from(i),this.compactedBytes+=r;else this.ownedBytes+=r;else i=Buffer.from(i),this.copiedBytes+=r;this.parts.push(i)}else{let s=this.pooled;if(!s)s=this.pool.acquire(),this.pooled=s;s.set(i,this.used),this.copiedBytes+=r}this.used+=r}take(){if(this.used===0)return;if(this.pooled)this.parts.push(this.pooled.subarray(0,this.used));let e={parts:this.parts,size:this.used,pooled:this.pooled};return this.parts=[],this.used=0,this.pooled=void 0,e}release(e,t=!0){if(e.parts.length=0,e.pooled){if(t)this.pool.release(e.pooled);else this.quarantined++;e.pooled=void 0}}stats(){let e=this.pool.stats();return{uploadBufferPoolCapacity:e.capacity,uploadBufferPoolAllocated:e.allocated,uploadBufferPoolQuarantined:this.quarantined,uploadSinkCopiedBytes:this.copiedBytes,uploadSinkOwnedBytes:this.ownedBytes,uploadSinkCompactedBytes:this.compactedBytes}}}function Aa(e){let t=e.status===429||e.status===502||e.status===503||e.status===504||e.status>=500;if(br(e.status,t),e.status<200||e.status>=300)throw new J(e.body||`Upload failed with ${e.status}`,e.status)}function La(e,t,r){if(e.isReady())return Promise.resolve(e.isUsable());if(!e.isUsable()||t<=0||r?.aborted)return Promise.resolve(!1);return new Promise((n)=>{let i=!1,s=(o)=>{if(i)return;i=!0,clearTimeout(c),r?.removeEventListener("abort",a),n(o)},a=()=>s(!1),c=setTimeout(()=>s(!1),t);c.unref?.(),r?.addEventListener("abort",a,{once:!0}),e.ready.then(()=>s(e.isUsable()),()=>s(!1))})}async function Ma(e,t,r,n,i){let s=()=>{ee("upload",t.byteLength),n.onUploaded?.(t.byteLength)};if(!i.isUsable()){h("uploadPreconnectUsed","unusable"),i.release(),await Be(e,t,r,n);return}if(n.signal?.aborted){i.release(),await Be(e,t,r,n);return}let a=i.isReady(),c=performance.now(),o=await La(i,Dn(),n.signal);if(h("uploadPreconnectWaitMs",Math.round((performance.now()-c)*10)/10),!o){h("uploadPreconnectUsed","timeout"),i.release(),await Be(e,t,r,n);return}try{let d=await Wn(e,t,r,i,n.signal);Aa(d),h("uploadPreconnectUsed",a?"ready":"waited"),s();return}catch(d){if(h("uploadPreconnectUsed","failed"),i.release(),n.signal?.aborted)throw d}await Be(e,t,r,n)}async function Be(e,t,r,n,i){let s=Array.isArray(t)?t:void 0,a=s?_a(s):t.byteLength,c=4,o;for(let d=1;d<=4;d++){let l=s&&a>0?{settled:!1}:void 0;try{let u={method:"PUT",headers:{...r,"Content-Length":String(a)},signal:n.signal};if(s){let w=Kn(s,a,l);if(u.body=w.body,w.duplex)u.duplex=w.duplex}else u.body=t;let m;try{m=await fetch(e,u)}finally{if(l&&!l.settled&&i)i.settled=!1}if(br(m.status,!m.ok&&d<4&&Ye(m.status)),m.ok){ee("upload",a),n.onUploaded?.(a),await m.arrayBuffer().catch(()=>{return});return}let g=await m.text().catch(()=>"");if(d<4&&Ye(m.status)){await Ve(250*d),o=new J(g||`Upload failed with ${m.status}`,m.status);continue}throw new J(g||`Upload failed with ${m.status}`,m.status)}catch(u){if(o=u,n.signal?.aborted)throw u;if(d<4){await Ve(250*d);continue}throw u}}throw o instanceof Error?o:Error(String(o))}function Ta(e){return Buffer.from(e.toString(16).padStart(16,"0"),"ascii").toString("base64")}function Hn(e,t){let r=new URL(e);for(let[n,i]of Object.entries(t))r.searchParams.set(n,i);return r.toString()}class vr{url;blockSize;concurrency;signal;startedAt;builder;index=0;ids=[];inflight=new Set;startedBlocks=!1;totalSize=0;uploadRequestMs=0;firstUploadAt;failure;preconnected;constructor(e,t={}){this.url=e,this.blockSize=Math.max(4194304,t.blockSize??33554432),this.concurrency=Math.max(1,t.concurrency??6),this.signal=t.signal,this.startedAt=t.startedAt,this.builder=new kr(this.blockSize,this.concurrency);try{let r=new URL(e);if(r.protocol==="https:")this.preconnected=Un(r.hostname)}catch{}if(!this.preconnected)$n(this.url)}async write(e,t={}){this.totalSize+=e.byteLength;let r=t.owned===!0,n=0;while(n<e.byteLength){let i=Math.min(e.byteLength-n,this.blockSize-this.builder.pending);if(this.builder.append(e,n,i,r),n+=i,this.builder.pending===this.blockSize)await this.flushBlock()}}async flushBlock(){let e=this.builder.take();if(!e)return;if(this.preconnected)this.preconnected.release(),this.preconnected=void 0;this.startedBlocks=!0;let t=this.index++,r=Ta(t);this.ids.push(r);let n=Hn(this.url,{comp:"block",blockid:r});if(this.firstUploadAt===void 0)this.firstUploadAt=performance.now();let i=performance.now(),s={settled:!0},a;if(a=Be(n,e.parts,{"x-ms-blob-type":"BlockBlob","x-ms-version":"2023-11-03","Content-Type":"application/octet-stream"},{signal:this.signal},s).then(()=>{this.builder.release(e,s.settled)},(c)=>{throw this.builder.release(e,!1),this.failure??=c,c}).finally(()=>{this.uploadRequestMs+=performance.now()-i,this.inflight.delete(a)}),a.catch(()=>{return}),this.inflight.add(a),this.inflight.size>=this.concurrency)await Promise.race(this.inflight)}async finish(){if(!this.startedBlocks){let e=this.builder.take(),t=e?.parts??[];if(this.firstUploadAt===void 0)this.firstUploadAt=performance.now();let r=performance.now(),n=Buffer.concat(t),i=this.preconnected;this.preconnected=void 0;let s={"x-ms-blob-type":"BlockBlob","x-ms-version":"2023-11-03","Content-Type":"application/octet-stream"};try{if(i)await Ma(this.url,n,s,{signal:this.signal},i);else await Be(this.url,n,s,{signal:this.signal})}finally{if(i?.release(),e)this.builder.release(e,!0)}this.uploadRequestMs+=performance.now()-r}else{await this.flushBlock();while(this.inflight.size>0){let n=(await Promise.allSettled([...this.inflight])).find((i)=>i.status==="rejected");if(n)throw n.reason}if(this.failure!==void 0)throw this.failure;let e='<?xml version="1.0" encoding="utf-8"?><BlockList>'+this.ids.map((r)=>`<Latest>${r}</Latest>`).join("")+"</BlockList>",t=Hn(this.url,{comp:"blocklist"});await Be(t,Buffer.from(e,"utf8"),{"x-ms-version":"2023-11-03","Content-Type":"application/xml"},{signal:this.signal})}if(this.preconnected)this.preconnected.release(),this.preconnected=void 0;h("uploadRequestMs",this.uploadRequestMs),h("uploadBytes",this.totalSize),h("httpRequests",ce.requests),h("httpRetries",ce.retries),h("http429",ce.status429),h("http503",ce.status503);for(let[e,t]of Object.entries(this.builder.stats()))h(e,t);if(this.startedAt!==void 0&&this.firstUploadAt!==void 0)h("firstUploadMs",this.firstUploadAt-this.startedAt);return{size:this.totalSize}}}class Er{url;chunkSize;concurrency;token;signal;builder;offset=0;inflight=new Set;totalSize=0;uploadRequestMs=0;failure;constructor(e,t={}){this.url=e,this.chunkSize=Math.max(1,t.uploadChunkSize??t.blockSize??33554432),this.concurrency=Math.max(1,t.concurrency??4),this.token=t.token,this.signal=t.signal,this.builder=new kr(this.chunkSize,this.concurrency),$n(this.url)}async write(e,t={}){this.totalSize+=e.byteLength;let r=t.owned===!0,n=0;while(n<e.byteLength){let i=Math.min(e.byteLength-n,this.chunkSize-this.builder.pending);if(this.builder.append(e,n,i,r),n+=i,this.builder.pending===this.chunkSize)await this.flush()}}async flush(){let e=this.builder.take();if(!e)return;let t=e.size,r=this.offset,n=r+t-1;this.offset+=t;let i={"Content-Type":"application/octet-stream","Content-Range":`bytes ${r}-${n}/*`,"Content-Length":String(t)};if(this.token)i.Authorization=`Bearer ${this.token}`;let s={settled:!0},a;if(a=(async()=>{let c=performance.now(),o;for(let d=1;d<=3;d++){let l={settled:!1},u=Kn(e.parts,t,l),m={method:"PATCH",headers:{...i,"User-Agent":wt},body:u.body,signal:this.signal};if(u.duplex)m.duplex=u.duplex;let g;try{g=await fetch(this.url,m)}catch(p){if(!l.settled)s.settled=!1;if(o=p,this.signal?.aborted)throw p;if(d===3)throw p;await Ve(250*d);continue}if(!l.settled)s.settled=!1;if(g.ok){ee("upload",t),await g.arrayBuffer().catch(()=>{return}),this.uploadRequestMs+=performance.now()-c;return}let w=await g.text().catch(()=>"");if(o=new J(w||`Cache service responded with ${g.status} during upload chunk`,g.status),this.signal?.aborted)throw o;if(!Ye(g.status)||d===3)throw o;await Ve(250*d)}throw o instanceof Error?o:Error(String(o))})().then(()=>{this.builder.release(e,s.settled)},(c)=>{throw this.builder.release(e,!1),this.failure??=c,c}).finally(()=>{this.inflight.delete(a)}),a.catch(()=>{return}),this.inflight.add(a),this.inflight.size>=this.concurrency)await Promise.race(this.inflight)}async finish(){await this.flush();while(this.inflight.size>0){let t=(await Promise.allSettled([...this.inflight])).find((r)=>r.status==="rejected");if(t)throw t.reason}if(this.failure!==void 0)throw this.failure;h("uploadRequestMs",this.uploadRequestMs),h("uploadBytes",this.totalSize),h("httpRequests",ce.requests),h("httpRetries",ce.retries),h("http429",ce.status429),h("http503",ce.status503);for(let[e,t]of Object.entries(this.builder.stats()))h(e,t);return{size:this.totalSize}}}function Sr(e){let t=gt();if(!t)throw Error("Cache Service Url not found, unable to restore cache.");return Gn(t,`_apis/artifactcache/${e}`)}var Vn="application/json;api-version=6.0-preview.1";async function qn(e,t,r,n,i){let s=Nt(t,r,n),a={key:e,version:s};if(i!==void 0)a.cacheSize=i;let c;try{c=await ut(Sr("caches"),{method:"POST",headers:{"Content-Type":"application/json",Accept:Vn},body:JSON.stringify(a)},{token:Re(),attempts:2})}catch(o){if(o instanceof J&&o.message.includes(qr))throw new Se(`Unable to reserve cache with key ${e}. More details: ${o.message}`);if(o instanceof J&&o.statusCode===400)throw new ie(o.message);if(o instanceof J&&o.statusCode!==void 0)throw new ie(`Unable to reserve cache with key ${e}, another job may be creating this cache.`);throw o}if(!c.body.cacheId)throw new ie(`Unable to reserve cache with key ${e}, another job may be creating this cache. More details: ${c.body.message??""}`);return{cacheId:c.body.cacheId,version:s}}async function Jn(e,t){let r=await ut(Sr(`caches/${e}`),{method:"POST",headers:{"Content-Type":"application/json",Accept:Vn},body:JSON.stringify({size:t})},{token:Re(),attempts:2});if(r.status<200||r.status>=300)throw Error(`Cache service responded with ${r.status} during commit cache.`)}function jn(e){return Sr(`caches/${e}`)}oe();ue();we();function Ra(e){let t=gt();if(!t)throw Error("Cache Service Url not found, unable to restore cache.");return new URL(`/twirp/${Kr}/${e}`,t).href}async function Xn(e,t){return(await ut(Ra(e),{method:"POST",headers:{"Content-Type":"application/json",Accept:"application/json"},body:JSON.stringify(t)},{token:Re(),attempts:5,delayMs:3e3})).body}async function Zn(e,t,r,n){let i=Nt(t,r,n),s;try{s=await Xn("CreateCacheEntry",{key:e,version:i})}catch(a){let c=a.message??"";if(c.includes("cache write denied:"))throw new Se(`Unable to reserve cache with key ${e}. More details: ${c}`);if(a instanceof J)throw new ie(`Unable to reserve cache with key ${e}, another job may be creating this cache.`);throw new ie(`Unable to reserve cache with key ${e}.`)}if(!s.ok){let a=s.message??"";if(a.startsWith("cache write denied:"))throw new Se(`Unable to reserve cache with key ${e}. More details: ${a}`);if(a)me(`Cache reservation failed: ${a}`);throw new ie(`Unable to reserve cache with key ${e}, another job may be creating this cache.`)}if(!s.signed_upload_url)throw new ie(`Unable to reserve cache with key ${e}.`);return Wt(s.signed_upload_url),{uploadUrl:s.signed_upload_url,version:i}}async function Qn(e,t,r){let n=await Xn("FinalizeCacheEntryUpload",{key:e,version:t,size_bytes:String(r)});if(!n.ok){if(n.message)throw new Xe(n.message);throw Error(`Unable to finalize cache with key ${e}, another job may be finalizing this cache.`)}let i=parseInt(n.entry_id??"0",10);return Number.isFinite(i)?i:0}oe();ue();Z();var Fa=1048576,Vd=256*Fa;we();oe();ue();Z();Tt();oe();Z();Oe();import{spawn as Pa}from"node:child_process";import{once as Ba}from"node:events";import{createReadStream as Da,createWriteStream as ei,mkdtempSync as Ia,rmSync as ti,statSync as Ua}from"node:fs";import{availableParallelism as ri,tmpdir as za}from"node:os";import*as _r from"node:path";import{Readable as Wa}from"node:stream";import{finished as Ha,pipeline as $a}from"node:stream/promises";var Ae=1048576,Cr=16*Ae,Ga=128*Ae;function ni(e,t){if(e==="gzip")return null;let r=process.env.FAST_CACHE_STREAM_FRAME_BYTES;if(r!==void 0&&r!==""){let a=Number(r);if(!Number.isFinite(a)||a<=0)return null;return Math.max(4096,Math.floor(a))}let n=process.env.FAST_CACHE_STREAM_FRAME_MIB;if(n===void 0||n==="")return null;let i=n.trim().toLowerCase();if(i==="0"||i==="off"||i==="false")return null;if(i==="dynamic"){if(!t||t.entriesScanned===0||t.observedBytes===0)return null;if(!t.truncated){if(t.observedBytes<Cr)return null;let a=Math.max(Cr,Math.min(Ga,t.observedBytes/8));return Math.max(Cr,Math.round(a/Ae)*Ae)}if(t.largeFileFraction>=.25)return 16*Ae;if(t.largeFileFraction<=.05)return 64*Ae;return 32*Ae}let s=Number(n);if(!Number.isFinite(s)||s<=0)return null;return Math.max(4096,Math.round(s*Ae))}function ii(){let e=Number(process.env.FAST_CACHE_STREAM_FRAME_CONCURRENCY);if(Number.isFinite(e)&&e>0)return Math.min(8,Math.floor(e));let t=typeof ri==="function"?ri():1;return Math.max(1,Math.min(4,t-1))}async function Ka(e,t,r,n){let i=Jt(r,{threads:n});if(i){let a=Pa("zstd",i,{stdio:["pipe","pipe","pipe"]}),c=ei(t,{highWaterMark:1048576});a.stdout.pipe(c);let o=[];a.stderr.on("data",(u)=>o.push(u)),a.stdin.on("error",()=>{return}),c.on("error",()=>{return});let d=new Promise((u,m)=>{a.on("error",m),a.on("exit",(g)=>{if(g===0)u();else m(Error(`stream frame zstd exited ${g??"signal"}: ${Buffer.concat(o).toString("utf8").slice(-500)}`))})}),l;try{for(let u of e)if(!a.stdin.write(u))await Ba(a.stdin,"drain");a.stdin.end()}catch(u){l=u,a.stdin.destroy(u)}try{await d,await Ha(c)}catch(u){throw c.destroy(),u}if(l)throw l;return}let s=bt(r,{threads:n});await $a(Wa.from(e,{objectMode:!1}),s,ei(t,{highWaterMark:1048576}))}async function*si(e,t,r,n){let i=Math.max(1,Math.floor(n)),s=Math.max(i+2,4),a=Ia(_r.join(za(),"fast-cache-streamframes-")),c=[],o=[],d=0,l=0,u=0,m=!1,g=!1,w,p,y,f,b=()=>{let O=p;p=void 0,O?.()},T=()=>{if(d<i)return Promise.resolve();return new Promise((O)=>{y=O})},v=()=>{d--;let O=y;y=void 0,O?.()},E=()=>{if(c.length<s)return Promise.resolve();return new Promise((O)=>{f=O})},S=()=>{if(c.length<s){let O=f;f=void 0,O?.()}},_=(O,B)=>{let x=u++,P=_r.join(a,`${x}.zst`);if(d++,d>l)l=d;let Q=process.env.FAST_CACHE_STREAM_FRAME_ZSTD_THREADS??"1",W=(async()=>{try{await Ka(O,P,t,Q);let te=Ua(P).size;if(te<=0)throw Error(`stream frame ${x} compressed to zero bytes`);return{index:x,file:P,bytes:te,uncompressedBytes:B}}finally{v()}})();W.catch(()=>{return}),o.push(W),c.push({index:x,promise:W}),b()},H=(async()=>{try{let O=[],B=0;for await(let x of e){if(m)break;if(x.byteLength===0)continue;let P=0;while(P<x.byteLength){if(m)break;if(B===0&&d>=i)await T();if(m)break;let Q=Math.min(x.byteLength-P,r-B);if(O.push(x.subarray(P,P+Q)),B+=Q,P+=Q,B>=r){if(c.length>=s)await E();if(m)break;let W=O,te=B;O=[],B=0,ee("archive.uncompressed",te),_(W,te)}}}if(!m&&B>0){if(c.length>=s)await E();if(!m){let x=O,P=B;O=[],B=0,ee("archive.uncompressed",P),_(x,P)}}}catch(O){w=O}finally{g=!0,b()}})(),D=0,I=0,U=0;try{yield pe({t:"FCA",v:1});while(!0){if(c.length>0){let O=c.shift();S();let B=await O.promise;if(process.env.TRACE_STREAM_FRAMES)console.error("consumer job",O.index,B.bytes);D++,I+=B.bytes,U+=B.uncompressedBytes,yield pe({t:"f",k:"chunk",n:B.bytes});let x=Da(B.file);for await(let P of x)yield P;ti(B.file,{force:!0});continue}if(g){if(w)throw w;break}await new Promise((O)=>{p=O})}yield pe({t:"end"})}finally{m=!0;let O=y;y=void 0,O?.();let B=f;if(f=void 0,B?.(),b(),await H.catch(()=>{return}),await Promise.allSettled(o),ti(a,{recursive:!0,force:!0}),h("streamFrames",D),h("streamFrameTargetBytes",r),h("streamFrameConcurrencyLimit",i),h("streamFrameConcurrencyMax",l),h("streamFrameSpoolBytes",I),h("streamFrameUncompressedBytes",U),D>0)h("framedArchive",!0)}}Z();import{closeSync as Ya,constants as oi,lstatSync as Va,openSync as qa,readdirSync as Ja,readSync as ja}from"node:fs";import*as ci from"node:path";import{constants as Xa,zstdCompressSync as Za}from"node:zlib";var Qa=1048576,eo=8388608,to=oi.O_NOFOLLOW??0;function Bt(e,t){let r=process.env[e];if(r===void 0)return t;let n=Number(r);return Number.isFinite(n)&&n>0?n:t}function Dt(e,t={}){return{enabled:!1,level:3,threads:"default",skipped:e,entriesScanned:0,observedBytes:0,largeFileFraction:0,sampledFiles:0,sampleBytes:0,ratioL1:1,ratioL3:1,compressMsL1:0,compressMsL3:0,predictedMsL1:0,predictedMsL3:0,scanMs:0,readMs:0,compressMs:0,totalMs:0,truncated:!1,...t}}function ai(e,t){if(e.length===0)return{bytes:0,ms:0};let r=e.length===1?e[0]:Buffer.concat(e),n=performance.now();return{bytes:Za(r,{params:{[Xa.ZSTD_c_compressionLevel]:t}}).byteLength,ms:performance.now()-n}}function di(e){if(process.env.FAST_CACHE_ADAPTIVE_COMPRESSION==="0")return Dt("disabled");if(e.length===0)return Dt("no-roots");let t=Math.floor(Bt("FAST_CACHE_ADAPTIVE_SCAN_LIMIT",1024)),r=Math.max(1,Math.floor(Bt("FAST_CACHE_ADAPTIVE_SAMPLE_FILES",8))),n=Math.max(4096,Math.floor(Bt("FAST_CACHE_ADAPTIVE_SAMPLE_BYTES",131072))),i=Bt("FAST_CACHE_ADAPTIVE_UPLOAD_MBPS",60),s=performance.now(),a=performance.now(),c=[],o=[...e].reverse(),d=0,l=0,u=0,m=!1;while(o.length>0&&d<t){let C=o.pop(),F;try{F=Ja(C)}catch{continue}for(let L of F){if(d>=t){m=!0;break}let N=ci.join(C,L),A;try{A=Va(N)}catch{continue}if(d++,A.isDirectory())o.push(N);else if(A.isFile()){if(c.push({path:N,size:A.size}),l+=A.size,A.size>=Qa)u+=A.size}}}if(o.length>0)m=!0;let g=performance.now()-a;if(c.length===0||l<eo)return Dt("small-or-empty",{entriesScanned:d,observedBytes:l,largeFileFraction:l?u/l:0,scanMs:g,totalMs:performance.now()-s,truncated:m});c.sort((C,F)=>F.size-C.size);let w=[];if(c.length<=r)w.push(...c);else{let C=Math.max(1,Math.ceil(r/2));for(let A=0;A<C;A++)w.push(c[A]);let F=r-w.length,L=C,N=c.length-L;for(let A=0;A<F&&N>0;A++){let G=L+Math.min(N-1,Math.floor((A+.5)*N/F));w.push(c[G])}}let p=performance.now(),y=[],f=0;for(let C of w){if(C.size<=0)continue;let F=[],L=C.size<=n?[0]:C.size<=n*3?[0,Math.max(0,C.size-n)]:[0,Math.floor(C.size/2-n/2),Math.max(0,C.size-n)],N=new Set,A=-1;try{A=qa(C.path,oi.O_RDONLY|to);for(let G of L){if(N.has(G)||G<0||G>=C.size)continue;N.add(G);let re=Math.min(n,C.size-G);if(re<=0)continue;let De=Buffer.allocUnsafe(re),j=0;try{while(j<re){let ye=ja(A,De,j,re-j,G+j);if(ye<=0)break;j+=ye}}catch{continue}if(j>0)F.push(j===De.length?De:De.subarray(0,j)),f+=j}}catch{}finally{if(A>=0)Ya(A)}if(F.length>0)y.push({size:C.size,chunks:F,bytes:F.reduce((G,re)=>G+re.byteLength,0)})}let b=performance.now()-p;if(f===0||y.length===0)return Dt("no-samples",{entriesScanned:d,observedBytes:l,largeFileFraction:l?u/l:0,scanMs:g,readMs:b,totalMs:performance.now()-s,truncated:m});let T=performance.now(),v=0,E=0,S=0,_=0,H=0,D=0,I=0;for(let C of y){let F=ai(C.chunks,1),L=ai(C.chunks,3);D+=F.ms,I+=L.ms,v+=F.bytes,E+=L.bytes;let N=Math.max(1,C.size);S+=F.bytes/C.bytes*N,_+=L.bytes/C.bytes*N,H+=N}let U=performance.now()-T,O=S/H,B=_/H,x=f/Math.max(D,.05),P=f/Math.max(I,.05),Q=i*1024*1024/1e3,W=Math.max(l/x,l*O/Q),te=Math.max(l/P,l*B/Q),R=l?u/l:0,k=R>=.7;return{enabled:!0,level:B>=.95||W<te?1:3,threads:k?"all":"default",entriesScanned:d,observedBytes:l,largeFileFraction:R,sampledFiles:y.length,sampleBytes:f,ratioL1:O,ratioL3:B,compressMsL1:D,compressMsL3:I,predictedMsL1:W,predictedMsL3:te,scanMs:g,readMs:b,compressMs:U,totalMs:performance.now()-s,truncated:m}}function xr(e,t){if(!he())return;if(!e){h("adaptiveCompression","disabled");return}if(h("adaptiveCompression",e.enabled?"sampled":e.skipped??"skipped"),h("adaptiveSamplingMs",e.totalMs),h("adaptiveScanMs",e.scanMs),h("adaptiveReadMs",e.readMs),h("adaptiveCompressMs",e.compressMs),h("adaptiveEntriesScanned",e.entriesScanned),h("adaptiveTruncated",e.truncated),h("adaptiveObservedBytes",e.observedBytes),h("adaptiveLargeFileFraction",e.largeFileFraction),h("adaptiveSampledFiles",e.sampledFiles),h("adaptiveSampleBytes",e.sampleBytes),e.enabled)h("adaptiveRatioL1",e.ratioL1),h("adaptiveRatioL3",e.ratioL3),h("adaptiveCompressMsL1",e.compressMsL1),h("adaptiveCompressMsL3",e.compressMsL3),h("adaptivePredictedMsL1",e.predictedMsL1),h("adaptivePredictedMsL3",e.predictedMsL3),h("adaptiveChosenLevel",e.level),h("adaptiveChosenThreads",e.threads);if(t)h("adaptiveCompressionMethod",t)}Oe();var ve=1048576;function ro(e){if(!e||e.length===0)throw new be("Path Validation Error: At least one directory or file path is required")}function no(e){if(e.length>512)throw new be(`Key Validation Error: ${e} cannot be larger than 512 characters.`);if(!/^[^,]*$/.test(e))throw new be(`Key Validation Error: ${e} cannot contain commas.`)}function io(e){let t=Number(process.env.CACHE_UPLOAD_CHUNK_SIZE),r=e;if(Number.isFinite(t)&&t>0)r=Math.min(128*ve,t*ve);return Math.max(1,r??32*ve)}function li(){let e=Number(process.env.CACHE_UPLOAD_CONCURRENCY);if(Number.isFinite(e)&&e>0)return Math.min(32,Math.floor(e));return 8}async function fi(e,t,r={},n=!1){try{return await so(e,t,r,n)}finally{Pt()}}async function so(e,t,r,n){se("save.setup"),ro(e),no(t);let i=yt();if(!Hr(i))return le(`Cache save skipped: the effective cache-mode '${i}' does not permit writes.`),ne(`Skipped save for paths [${e.join(", ")}] with key '${t}'.`),-1;let s=je();ne(`Cache service version: ${s}`);let a=pr(),c=Et();X("save.setup"),se("save.resolve");let o=await nn(e,c);if(X("save.resolve"),ne("Cache Paths:"),ne(JSON.stringify(o.names)),o.roots.length===0)throw Error("Path Validation Error: Path(s) specified in the action for caching do(es) not exist, hence no cache is being saved.");let d=performance.now(),l=-1,u={entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0};if(s==="v2"){let m=parseInt(process.env.FAST_CACHE_UPLOAD_BLOCK_SIZE??String(4*ve),10),g=Math.max(4*ve,Number.isFinite(m)?m:4*ve),w=!1;try{w=An(o.roots,Math.floor(g*.9))}catch{w=!1}if(h("uploadPreconnectEligible",w),w)In();se("save.reserve");let p=Zn(t,e,a,n),y=p.then((T)=>(X("save.reserve"),new vr(T.uploadUrl,{blockSize:g,concurrency:li(),startedAt:d}))),f=await ui(o.roots,c,a,y,(T)=>{u=T}),b=await p;se("save.finalize"),l=await Qn(t,b.version,f.size),X("save.finalize"),le(`Cache Size: ~${Math.round(f.size/ve)} MB (${f.size} B)`)}else{se("save.reserve");let m=await qn(t,e,a,n);X("save.reserve");let g=new Er(jn(m.cacheId),{token:Re(),uploadChunkSize:io(r.uploadChunkSize),concurrency:li()}),w=await ui(o.roots,c,a,g,(p)=>{u=p});se("save.commit"),await Jn(m.cacheId,w.size),X("save.commit"),le(`Cache Size: ~${Math.round(w.size/ve)} MB (${w.size} B)`),le("Cache saved successfully"),l=m.cacheId}return h("cacheId",l),h("compression",a),h("tarEntries",u.entries),h("tarFiles",u.files),h("tarSymlinks",u.symlinks),h("tarHardlinks",u.hardlinks),h("saveWallMs",performance.now()-d),l}async function ui(e,t,r,n,i){let s={workspace:t,roots:e,onEntry:Ht()?(()=>{let w=0;return()=>{if(++w%1e4===0)ne(`Packing ${w} entries so far`)}})():void 0,onFileBytes:(w)=>ee("archive.read",w),onStats:i},a=null;if(r==="gzip")Vt(null),xr(null,r);else se("save.adaptiveSample"),a=di(e),X("save.adaptiveSample"),xr(a,r),Vt(a);let c;if(n instanceof Promise)n.catch(()=>{return});let o=r==="gzip"?null:ni(r,a),d=null,l;if(o!==null)l=si(mr(s,null),r,o,ii());else d=r==="gzip"?null:ct(s),l=Rn(s,r,d);let u=l??Qr(mr(s,d),r,(w)=>ee("archive.uncompressed",w)),m=l||r==="gzip"?u:async function*(){let w=u[Symbol.asyncIterator](),p=!1;try{let y=await w.next();if(p=y.done===!0,yield hr,!y.done){yield y.value;for(;;){let f=await w.next();if(f.done){p=!0;break}yield f.value}}}finally{if(!p)await w.return?.().catch(()=>{return})}}();se("save.upload");let g=0;try{for await(let w of m){if(c??=await n,g+=w.byteLength,g>Gr)throw Error(`Cache size of ~${Math.round(g/ve)} MB (${g} B) is over the 10GB limit, not saving cache.`);await c.write(w,{owned:!0})}return await(c??await n).finish()}finally{if(X("save.upload",{bytes:g}),g>0)h("uploadedBytes",g)}}ue();var ao="path",oo="key";var co="upload-chunk-size",lo="enableCrossOsArchive";var uo="cache-primary-key",fo="cache-matched-key",hi="CACHE_KEY",pi="CACHE_RESULT",mo="GITHUB_REF";class Ar{saveState(e,t){Fr(e,t)}getState(e){return Pr(e)}}class Lr{saveState(e,t){if(e===hi)zt(uo,t);else if(e===pi&&t)zt(fo,t)}getState(){return""}}function ho(e,t){let r=[];for(let n of qe(e,t).split(`
`)){let i=n.startsWith("!")?"!"+n.slice(1).trim():n.trim();if(i)r.push(i)}return r}function po(e){return qe(e).toLowerCase()==="true"}function go(e,t){return t.localeCompare(e,void 0,{sensitivity:"accent"})===0}function yo(){if(process.env[mo])return!0;return me("Caching requires a branch or tag ref."),!1}function wo(e){let r=e?.message??String(e);if(e instanceof Se)me(`Failed to save cache: ${r}`);else if(e instanceof ie)le(`Cache save was not reserved: ${r}`);else if(e instanceof Xe)me(`Failed to finalize cache: ${r}`);else if(e instanceof J&&(e.statusCode??0)>=500)$t(`Failed to save cache: ${r}`);else me(`Failed to save cache: ${r}`)}var mi=(e)=>{me(`Uncaught exception during cache save: ${e?.message??String(e)}`)};function bo(){if(!process.listeners("uncaughtException").includes(mi))process.on("uncaughtException",mi)}async function gi(e,t={}){bo();try{return await ko(e,t)}catch(r){return wo(r),-1}}async function ko(e,t){let r=t.isCacheFeatureAvailable??Wr,n=t.saveCache??fi;if(se("save.lifecycle"),!await r()){X("save.lifecycle"),me("Cache service is not available. Skipping save.");return}if(!yo()){X("save.lifecycle");return}let i=e.getState(hi)||qe(oo);if(!i){X("save.lifecycle"),le("No cache key was found. Skipping save.");return}let s=e.getState(pi);if(s&&go(i,s)){X("save.lifecycle"),le(`Cache hit occurred on the primary key ${i}. Not saving cache.`);return}let a=ho(ao,{required:!0}),c=po(lo),o=Or(co);X("save.lifecycle");let d=await n(a,i,{uploadChunkSize:o},c);if(d!==-1)le(`Cache saved successfully (id ${d}).`);return d}var So=process.env.FAST_CACHE_STARTUP_TRACE==="1",Mr=(e)=>{if(So)process.stderr.write(`[startup] cli ${e} t=${process.uptime().toFixed(3)}s
`)};Mr("entry");async function Co(){let e=process.argv.indexOf("--write-fragment");if(e>=0){let i=process.argv[e+1],s=process.argv[e+2],a=process.argv.slice(e+3);await Promise.resolve().then(() => wi());await yi(i,s,a);return}let t=process.argv[1];process.env.FAST_CACHE_FRAGMENT_SCRIPT=t&&/\.[cm]?[jt]s$/.test(t)?t:"",process.env.FAST_CACHE_FRAGMENT_READY="1";let r=process.argv[2]??process.env.FAST_CACHE_MODE??"save";if(r!=="save"&&r!=="save-only")throw Error(`Unknown cache action mode: ${r}`);Mr("before runMain"),Ur();let n=0;try{await gi(r==="save-only"?new Lr:new Ar)}finally{Pt(),zr(),n=Br()?1:0}Mr("after runMain"),process.exit(n)}Co().catch((e)=>{console.error(e),process.exit(1)});
