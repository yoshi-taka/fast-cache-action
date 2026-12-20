var ae=(e,t,n)=>()=>{if(e)try{t=e(e=0)}catch(r){n=[r]}if(n)throw n[0];return t};import{appendFileSync as an}from"node:fs";import{randomUUID as Dr}from"node:crypto";function Ur(e){return`INPUT_${e.replace(/ /g,"_").toUpperCase()}`}function Ne(e){return e.replace(/%/g,"%25").replace(/\r/g,"%0D").replace(/\n/g,"%0A")}function on(e){return Ne(e).replace(/:/g,"%3A").replace(/,/g,"%2C")}function cn(e,t,n){if(!e)return!1;if(n.includes(`
`)||n.includes("\r")){let r=`ghadelimiter_${Dr()}`;an(e,`${t}<<${r}
${n}
${r}
`,"utf8")}else an(e,`${t}=${n}
`,"utf8");return!0}function Ke(e,t){let n=process.env[Ur(e)]??"";if(t?.trimWhitespace!==!1)n=n.trim();if(t?.required&&!n)throw Error(`Input required and not supplied: ${e}`);return n}function dn(e){let t=parseInt(Ke(e),10);return isNaN(t)||t<0?void 0:t}function Ct(e,t){if(!cn(process.env.GITHUB_OUTPUT,e,t))process.stdout.write(`::set-output name=${on(e)}::${Ne(t)}
`)}function ln(e,t){if(!cn(process.env.GITHUB_STATE,e,t))process.stdout.write(`::save-state name=${on(e)}::${Ne(t)}
`)}function un(e){return process.env[`STATE_${e}`]??""}function xt(e){if(e)process.stdout.write(`::add-mask::${Ne(e)}
`)}function At(){return process.env.RUNNER_DEBUG==="1"}function te(e){process.stdout.write(`${e}
`)}function J(e){if(At())process.stdout.write(`${e}
`)}function oe(e){process.stdout.write(`::warning::${Ne(e)}
`)}function Lt(e){process.stdout.write(`::error::${Ne(e)}
`)}function fn(){return Ir}var Ir=!1;var de=()=>{};import{appendFileSync as Wr}from"node:fs";function it(){try{return process.memoryUsage.rss()}catch{return 0}}function pe(){return Ee}function pn(){if(!Ee)return;hn=performance.now(),mn=process.cpuUsage(),ke=it(),rt.clear(),Tt.length=0;for(let e of Object.keys(be))delete be[e];Ve??=setInterval(()=>{let e=it();if(e>ke)ke=e},50),Ve.unref?.()}function ne(e){if(!Ee)return;rt.set(e,performance.now())}function q(e,t){if(!Ee)return;let n=rt.get(e);if(n===void 0)return;rt.delete(e);let r=performance.now();if(Tt.push({name:e,startMs:n,endMs:r,bytes:t?.bytes,meta:t?.meta}),t?.bytes!==void 0)be[e]=(be[e]??0)+t.bytes;if(t?.meta)Object.assign(nt,t.meta)}function Q(e,t){if(Ee)be[e]=(be[e]??0)+t}function l(e,t){if(Ee)nt[e]=t}function gn(){if(!Ee)return;let e=it();if(e>ke)ke=e;let t=process.cpuUsage(mn),n=performance.now()-hn;try{let a=process.memoryUsage();nt.memoryEnd={heapUsed:a.heapUsed,heapTotal:a.heapTotal,external:a.external,arrayBuffers:a.arrayBuffers,rss:a.rss}}catch{}let r={};for(let a of Tt){let c=(a.endMs??performance.now())-a.startMs;r[a.name]=(r[a.name]??0)+c}let i={wallMs:n,cpuUserMs:t.user/1e3,cpuSystemMs:t.system/1e3,peakRssBytes:ke,spans:r,bytes:{...be},meta:{...nt}};if(Ve)clearInterval(Ve),Ve=void 0;let s=process.env.FAST_CACHE_METRICS_FILE;if(s)Wr(s,`${JSON.stringify(i)}
`,"utf8");J(`[metrics] wall=${n.toFixed(1)}ms cpu=${(i.cpuUserMs+i.cpuSystemMs).toFixed(1)}ms rss=${Math.round(ke/1048576)}MiB`);for(let[a,c]of Object.entries(r).sort((o,d)=>d[1]-o[1]))J(`[metrics] ${a}=${c.toFixed(1)}ms`);return i}var Ee,Tt,be,nt,rt,hn,mn,ke,Ve;var j=ae(()=>{de();Ee=!!process.env.FAST_CACHE_METRICS_FILE||process.env.FAST_CACHE_METRICS==="1"||process.env.RUNNER_DEBUG==="1",Tt=[],be={},nt={},rt=new Map,hn=performance.now(),mn=process.cpuUsage(),ke=it()});var kn="1.0",bn=10737418240,En="github.actions.results.api.v1.CacheService",ot="@actions/cache-6.2.0",vn=2,Sn=5e3,_n="cache write denied:";var re=()=>{};var ue,Z,ge,Ye,K;var ie=ae(()=>{ue=class ue extends Error{name="ValidationError"};Z=class Z extends Error{name="ReserveCacheError"};ge=class ge extends Z{name="CacheWriteDeniedError"};Ye=class Ye extends Error{name="FinalizeCacheError"};K=class K extends Error{name="HttpError";statusCode;constructor(e,t){super(e),this.statusCode=t}}});import{constants as Rt,createGunzip as fa,createGzip as $r,createZstdCompress as Cn,createZstdDecompress as ha,zstdCompressSync as Kr}from"node:zlib";import{Transform as Vr}from"node:stream";import{spawn as Gr,spawnSync as Yr}from"node:child_process";import{availableParallelism as xn,cpus as qr}from"node:os";function Ln(e,t){if(e==="gzip")return $r({level:jr(t)});let n=process.env.FAST_CACHE_ZSTD_WORKERS,r=n!==void 0?Math.max(0,parseInt(n,10)||0):0,i=process.env.FAST_CACHE_ZSTD_JOB_SIZE,s=i!==void 0?Math.max(0,parseInt(i,10)||0):0,a={level:t??3};if(r>0){let c={[Rt.ZSTD_c_nbWorkers]:r};if(s>0)c[Rt.ZSTD_c_jobSize]=s;a.params=c}try{return Cn(a)}catch{return Cn({level:t??3})}}function Jr(){if(process.env.FAST_CACHE_ZSTD_PROCESS==="0")return!1;if(typeof Bun<"u"&&typeof Bun.which==="function")return Bun.which("zstd")!==null;try{return Yr("zstd",["--version"],{stdio:"ignore",timeout:5e3}).status===0}catch{return!1}}function Nt(){let t=process.env.FAST_CACHE_ZSTD_LEVEL,n=t!==void 0?parseInt(t,10):3;return Number.isFinite(n)?Math.max(1,Math.min(22,n)):3}function Xr(){let e=typeof xn==="function"?xn():qr().length;if(process.platform==="darwin")return"0";return e>=3?String(e-1):"0"}function An(e){if(e!=="gzip"&&Jr()){let t=Nt(),n=process.env.FAST_CACHE_ZSTD_THREADS??Xr();return new Tn(["-q",`-${t}`,`-T${n}`])}return Ln(e,e==="gzip"?void 0:Nt())}function jr(e){if(e===void 0)return 6;return Math.max(0,Math.min(9,e))}function Ot(e){return new Promise((t,n)=>{let r=!1,i=()=>{e.off("drain",a),e.off("error",c)},s=(o)=>{if(r)return;if(r=!0,i(),o)n(o);else t()},a=()=>s(),c=(o)=>s(o);if(e.once("drain",a),e.once("error",c),!e.writableNeedDrain){s();return}queueMicrotask(()=>{if(!e.writableNeedDrain)s()})})}async function*Rn(e,t,n){if(t==="gzip"){yield*Se(e,t,n,An);return}let r=e[Symbol.asyncIterator](),i=[],s=0,a=!1,c=!1;try{while(s<Zr){let d=await r.next();if(d.done){a=!0;break}i.push(d.value),s+=d.value.byteLength}if(a){c=!0;let d=Buffer.concat(i);i.length=0;let u=Kr(d,{params:{[Rt.ZSTD_c_compressionLevel]:Nt()}});if(n?.(d.byteLength),u.byteLength>0)yield u;return}async function*o(){for(let d=0;d<i.length;d++)yield i[d];i.length=0;for(;;){let d=await r.next();if(d.done){c=!0;return}yield d.value}}yield*Se(o(),t,n,An)}finally{if(!c)await r.return?.().catch(()=>{return})}}async function*Se(e,t,n,r=Ln){let i=r(t),s=67108864,a=[],c=0,o=!1,d,u,m=!1,f=!1,h;i.on("data",(p)=>{if(a.push(p),c+=p.byteLength,c>=67108864)o=!0;u?.()}),i.on("error",(p)=>{h=p,m=!0,o=!1,d?.(),d=void 0,u?.()}),i.on("end",()=>{if(!f&&!h)h=Error("compression stream ended before the input was fully written");m=!0,o=!1,d?.(),d=void 0,u?.()});let g=0,k=0,_=(async()=>{try{let p=e[Symbol.asyncIterator]();while(!0){let w=performance.now(),R=await p.next();if(g+=performance.now()-w,R.done)break;let E=R.value;n?.(E.byteLength);while(o)await new Promise((x)=>{d=x});let A=performance.now();if(!i.write(E))await Ot(i);k+=performance.now()-A}f=!0,i.end(),l("compressSourceWaitMs",g),l("compressWriteMs",k)}catch(p){i.destroy(p)}})();try{while(!0){while(a.length){let p=a.shift();if(c-=p.byteLength,o&&c<=33554432){o=!1;let w=d;d=void 0,w?.()}yield p}if(m)break;await new Promise((p)=>{u=p})}if(await _,h)throw h}finally{if(o=!1,d?.(),d=void 0,!m)i.destroy();await _.catch(()=>{return})}}var Tn,Zr=3145728;var Oe=ae(()=>{re();j();Tn=class Tn extends Vr{child;constructor(e){super(),this.child=Gr("zstd",e,{stdio:["pipe","pipe","ignore"]}),this.child.stdout.on("data",(t)=>{if(!this.push(t))this.child.stdout.pause()}),this.child.on("error",(t)=>this.destroy(t)),this.child.stdin.on("error",(t)=>this.destroy(t))}_read(){this.child.stdout?.resume()}_transform(e,t,n){if(this.child.stdin.write(e))n();else this.child.stdin.once("drain",()=>n())}_flush(e){this.child.stdin.end(),this.child.stdout.once("end",()=>e())}_destroy(e,t){try{this.child.kill("SIGTERM")}catch{}t(e)}}});function dt(e,t,n,r){if(r.length===0)return;e.write(r,t,n,"utf8")}function _e(e,t,n,r){let i=8**(n-1)-1,s=r;if(s<0)s=0;else if(s>i)s=i;if(Number.isSafeInteger(s)){let c=s;for(let o=t+n-2;o>=t;o--)e[o]=48+c%8,c=Math.floor(c/8);e[t+n-1]=0;return}let a=s.toString(8).padStart(n-1,"0");e.write(a,t,n-1,"ascii"),e[t+n-1]=0}function ei(e){let t=0;for(let n=0;n<148;n+=4)t+=e[n]+e[n+1]+e[n+2]+e[n+3];t+=256;for(let n=156;n<G;n+=4)t+=e[n]+e[n+1]+e[n+2]+e[n+3];return t}function ti(e){let t=ei(e);for(let n=153;n>=148;n--)e[n]=48+t%8,t=Math.floor(t/8);e[154]=0,e[155]=32}function Mt(e,t){dt(t,0,100,e.name),_e(t,100,8,e.mode&4095),_e(t,108,8,e.uid),_e(t,116,8,e.gid),_e(t,124,12,e.size),_e(t,136,12,Math.max(0,Math.floor(e.mtime))),t[156]=ni(e.type),dt(t,157,100,e.linkname),t.write("ustar",257,6,"ascii"),t[263]=48,t[264]=48,dt(t,265,32,e.uname),dt(t,297,32,e.gname),_e(t,329,8,e.devmajor),_e(t,337,8,e.devminor),ti(t)}function lt(e){let t=Buffer.alloc(G);return Mt(e,t),t}function ni(e){switch(e){case"file":return 48;case"hardlink":return 49;case"symlink":return 50;case"char":return 51;case"block":return 52;case"dir":return 53;case"fifo":return 54;case"pax":return 120;case"globalPax":return 103;case"longname":return 76;case"longlink":return 75}}function Me(e,t){let n=Buffer.byteLength(e)+Buffer.byteLength(t)+3;while(!0){let r=Buffer.byteLength(String(n))+Buffer.byteLength(e)+Buffer.byteLength(t)+3;if(r===n)break;n=r}return Buffer.from(`${n} ${e}=${t}
`,"utf8")}function Pt(e){return Buffer.byteLength(e.name)>100||Buffer.byteLength(e.linkname)>100||e.size>8589934591||e.mtime<0||e.mtime>8589934591||e.uid>2097151||e.gid>2097151}function Pe(e,t={}){if(!Pt(e))return{preamble:[],header:lt(e)};let n=[];if(Buffer.byteLength(e.name)>100)n.push(Me("path",e.name));if(e.linkname.length>0&&Buffer.byteLength(e.linkname)>100)n.push(Me("linkpath",e.linkname));if(e.size>8589934591)n.push(Me("size",String(e.size)));if(e.mtime<0||e.mtime>8589934591)n.push(Me("mtime",String(e.mtime)));if(e.uid>2097151)n.push(Me("uid",String(e.uid)));if(e.gid>2097151)n.push(Me("gid",String(e.gid)));if(n.length===0)return{preamble:[],header:lt(e)};let r={...e},i=[];if(n.length>0){let s=Buffer.concat(n),c={name:`PaxHeaders/${(t.paxPrefix??"entry").slice(0,80)}`,mode:420,uid:e.uid,gid:e.gid,size:s.length,mtime:e.mtime,type:"pax",linkname:"",uname:e.uname,gname:e.gname,devmajor:0,devminor:0};i.push(lt(c),s);let o=s.length%G;if(o)i.push(Buffer.alloc(G-o));if(r.name=e.name.slice(0,100),r.linkname=e.linkname.slice(0,100),r.size>8589934591)r.size=0;if(r.mtime<0)r.mtime=0;if(r.uid>2097151)r.uid=0;if(r.gid>2097151)r.gid=0}return{preamble:i,header:lt(r)}}var G=512,ba,Ea,Fe;var ut=ae(()=>{ie();ba=20*G,Ea=Buffer.alloc(G);Fe=Buffer.alloc(G*2)});var Bn=`// Native directory walker for the save path.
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
`;var Fn=()=>{};import{mkdtempSync as yi,opendirSync as wi,rmSync as ki,writeFileSync as bi}from"node:fs";import{createRequire as Ei}from"node:module";import{tmpdir as vi}from"node:os";import{join as It}from"node:path";function _i(){if(typeof Bun>"u")return!1;if(process.env.FAST_CACHE_NATIVE_WALK==="0")return!1;if(process.platform==="linux"&&(process.arch==="x64"||process.arch==="arm64"))return!0;return process.env.FAST_CACHE_NATIVE_WALK==="1"}function Ci(e){if(process.env.FAST_CACHE_NATIVE_WALK==="1")return!0;let t=0,n=[...e];while(n.length>0){let r=n.pop(),i;try{i=wi(r)}catch{continue}try{for(;;){let s=i.readSync();if(!s)break;if(t++,t>In)return!0;if(s.isDirectory())n.push(It(r,s.name))}}catch{}finally{try{i.closeSync()}catch{}}}return t>In}function Wn(e){if(!_i())return;if(e&&e.length>0&&!Ci(e))return;if(qe!==void 0)return qe??void 0;let t;try{let{cc:n}=Si("bun:ffi");t=yi(It(vi(),"fast-cache-"));let r=It(t,"walk.c");bi(r,Bn,{flag:"wx"});let i=n({source:r,symbols:xi});return qe=Ai(i),qe}catch{qe=null;return}finally{if(t)ki(t,{recursive:!0,force:!0})}}function Ai(e){return{symbols:{walkOpen:(t,n,r,i)=>{let s=e.symbols.walkOpen(Buffer.from(`${t}\x00`),(n?1:0)|(r?2:0)|(i?4:0));return s},walkWorkspace:(t,n)=>e.symbols.walkWorkspace(t,Buffer.from(`${n}\x00`)),walkNext:e.symbols.walkNext,walkClose:e.symbols.walkClose,walkCounter:(t,n)=>Number(e.symbols.walkCounter(t,n))}}}function Ut(e,t){let n=[],r=new DataView(e.buffer,e.byteOffset,t),i=0;while(i+Dn<=t){let s=r.getUint8(i),a=r.getUint8(i+2),c=r.getUint32(i+4,!0),o=r.getUint32(i+8,!0),d=r.getUint32(i+12,!0),u=r.getUint32(i+16,!0),m=r.getUint32(i+20,!0),f=r.getUint32(i+24,!0),h=r.getUint32(i+32,!0)*4294967296+r.getUint32(i+28,!0),g=r.getUint32(i+40,!0)*4294967296+r.getUint32(i+36,!0),k=r.getUint32(i+48,!0)*4294967296+r.getUint32(i+44,!0),_=r.getInt32(i+56,!0)*4294967296+r.getUint32(i+52,!0),p=i+Dn,w=p+c+1,R=w+f+1;if(R>t)throw Error("Truncated native walk record");let E=e.toString("utf8",p,p+c),A=f?e.toString("utf8",w,w+f):"";n.push({path:E,kind:Li(s),mode:o,uid:d,gid:u,nlink:m,size:h,ino:g,dev:k,mtime:_,linkname:A,reason:a,errno:s===255?o:0}),i=R}return n}function Li(e){switch(e){case 0:return"dir";case 1:return"file";case 2:return"symlink";case 3:return"other";case 255:return"error";default:throw Error(`Unknown native walk record kind ${e}`)}}var Si,Dn=64,Un,qe,In=2048,xi;var zn=ae(()=>{Fn();Si=Ei(import.meta.url),Un={getdentsNs:0,statNs:1,sortNs:2,pathNs:3,openNs:4,readlinkNs:5,getdentsCalls:6,statCalls:7,openCalls:8,closeCalls:9,readlinkCalls:10,records:11,readNs:12,readWaitNs:13,readCalls:14,readBytes:15,encodeNs:16,summaryEntries:17,summaryFiles:18,summaryDirs:19,summarySymlinks:20,summaryHardlinks:21,summaryBytes:22,fstatNs:23,fstatCalls:24,pax:25,paxBytes:26};xi={walkOpen:{args:["ptr","i32"],returns:"i32"},walkWorkspace:{args:["i32","ptr"],returns:"void"},walkNext:{args:["i32","ptr","i32"],returns:"i32"},walkClose:{args:["i32"],returns:"void"},walkCounter:{args:["i32","i32"],returns:"u64"}}});import{closeSync as zt,constants as Hn,createReadStream as Vn,lstatSync as Be,mkdtempSync as Ti,openSync as Ht,opendirSync as Ri,readFileSync as Gn,readdirSync as Xe,readlinkSync as Yn,readSync as Ni,rmSync as $n}from"node:fs";import{spawn as Oi}from"node:child_process";import{cpus as Mi,tmpdir as Pi}from"node:os";import{open as Fi}from"node:fs/promises";import*as B from"node:path";class qn{depth;items=[];getters=[];putters=[];closed=!1;error;constructor(e){this.depth=e}async push(e){if(this.closed)throw this.error??Error("queue closed");if(this.getters.length>0){this.getters.shift()(e);return}if(this.items.length<this.depth){this.items.push(e);return}await new Promise((t,n)=>{this.putters.push({item:e,resolve:t,reject:n})})}shift(){if(this.items.length>0){let e=this.items.shift(),t=this.putters.shift();if(t)this.items.push(t.item),t.resolve();return Promise.resolve(e)}if(this.closed)return this.error?Promise.reject(this.error):Promise.resolve(void 0);return new Promise((e)=>this.getters.push(e))}close(e){if(this.closed)return;this.closed=!0,this.error=e;for(let t of this.getters.splice(0))t(void 0);for(let t of this.putters.splice(0))t.reject(e??Error("queue closed"))}}function De(e,t){if(B.sep==="/"&&e.startsWith(t)&&e[t.length]==="/")return e.slice(t.length+1);let n=B.relative(t,e),r=n===""?".":n;if(r.startsWith(`..${B.sep}`)||r==="..")r=e;return r.split(B.sep).join("/")}function fe(e){return Math.floor(e.mtimeMs/1e3)}function zi(e){return(e&$t)===Ii}function Wt(e){return(e&$t)===Ui}function Hi(e){return(e&$t)===Wi}function Je(e,t){let n=-e,r=$i[n]??"EWALK",i=Error(`Cannot access ${t}: ${r} (errno ${n})`);return i.code=r,i.errno=n,i.path=t,i}function Kn(e){let t=Ht(e,mt);try{return Gn(t)}finally{zt(t)}}async function Ki(e){let t=await Fi(e,mt);try{return new Uint8Array(await t.readFile())}finally{await t.close()}}function Jn(e){let t=Ht(e,mt);try{return Vn(e,{fd:t,autoClose:!0,highWaterMark:262144})}catch(n){throw zt(t),n}}async function*Xn(e,t=262144){let n=Buffer.allocUnsafe(t),r=0;for await(let i of e){if(r===0&&i.byteLength>=t){yield i;continue}let s=0;while(s<i.byteLength){let a=Math.min(i.byteLength-s,t-r);if(n.set(i.subarray(s,s+a),r),r+=a,s+=a,r===t)yield n,n=Buffer.allocUnsafe(t),r=0}}if(r>0)yield n.subarray(0,r)}async function*Vi(e){yield*Xn(qi(e))}function jn(){let e=process.env.FAST_CACHE_SYNC_READ;return e===void 0||e==="auto"?process.platform==="linux":e==="1"}function Gi(e,t){let n=0,r=[...e];while(r.length>0){let i=r.pop(),s;try{s=Ri(i)}catch{continue}try{for(;;){let a=s.readSync();if(!a)break;if(n++,n>t)return!1;if(a.isDirectory())r.push(B.join(i,a.name))}}catch{}finally{try{s.closeSync()}catch{}}}return!0}function pt(e){if(e.linkedFilesOnly||e.reemitParentDirs)return ht(e);if(!jn()&&process.platform==="darwin"&&(process.env.FAST_CACHE_SYNC_READ===void 0||process.env.FAST_CACHE_SYNC_READ==="auto")&&Gi(e.roots,1024))return ht(e);return Vi(e)}function Yi(e){return process.env.FAST_CACHE_NATIVE_ENCODE!=="0"&&!e.onEntry&&!e.linkedFilesOnly&&(!e.deferLinkedPath||e.disjointRoots===!0)&&!e.reemitParentDirs&&(e.roots.length===1||e.disjointRoots===!0)}async function*ht(e){let{workspace:t,roots:n,signal:r}=e,i=new Set,s=new Set,a=new Map,c={entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0},o=Math.max(0,parseInt(process.env.FAST_CACHE_GC_EVERY??"0",10)),d=0,u=pe(),m=0,f=0,h=Math.max(0,parseInt(process.env.FAST_CACHE_SAVE_GC??"0",10))*1024*1024,g=0;function k(v){if(h<=0)return;if(g+=v,g>=h)g=0,globalThis.Bun?.gc?.(!0)}let _=262144,p=Buffer.alloc(_),w=0;function R(){let v=p.subarray(0,w);return k(v.length),p=Buffer.alloc(_),w=0,v}function*E(v){let y=Pe(v,{paxPrefix:B.basename(v.name)||"entry"});for(let b of[...y.preamble,y.header]){if(w&&w+b.length>_)yield R();if(b.length>_)yield b;else p.set(b,w),w+=b.length}}let A;function*x(v){if(!e.reemitParentDirs)return;let y=B.dirname(v);if(y===A)return;A=y;let b;try{b=Be(y)}catch{return}if(!b.isDirectory())return;let M=De(y,t),O={name:M.endsWith("/")?M:`${M}/`,mode:b.mode&4095,uid:b.uid,gid:b.gid,size:0,mtime:fe(b),type:"dir",linkname:"",uname:"",gname:"",devmajor:0,devminor:0};c.entries++,c.directories++,e.onEntry?.(O),yield*E(O)}async function*L(v,y){let b=Jn(v),M=b[Symbol.asyncIterator](),O=y;for(;;){let P=u?performance.now():0,S=await M.next();if(u)f+=performance.now()-P;if(S.done)break;let N=S.value;r?.throwIfAborted();let T=Math.min(N.length,O);if(T>0)O-=T,yield T===N.length?N:N.subarray(0,T);if(O<=0)break}if(b.destroy?.(),await b.cancel?.().catch(()=>{return}),O>0){let P=Buffer.alloc(Math.min(O,1048576));while(O>0){let S=Math.min(O,P.length);O-=S,yield P.subarray(0,S)}}}let V=n.length>1&&!e.disjointRoots,D=[],z,I=0;function H(v,y){if(D.length=0,z=void 0,I=0,e.linkedFilesOnly&&!Wt(y.mode))throw Error(`Hardlinked file changed type during save: ${v}`);if(e.deferLinkedPath&&y.nlink>1&&Wt(y.mode))return e.deferLinkedPath(v),!1;let b=De(v,t);if(V){if(i.has(b))return!1;i.add(b)}if(zi(y.mode)){let S={name:b.endsWith("/")?b:`${b}/`,mode:y.mode&4095,uid:y.uid,gid:y.gid,size:0,mtime:y.mtime,type:"dir",linkname:"",uname:"",gname:"",devmajor:0,devminor:0};c.entries++,c.directories++,e.onEntry?.(S);for(let N of E(S))D.push(N);return!0}if(Hi(y.mode)){let S={name:b,mode:511,uid:y.uid,gid:y.gid,size:0,mtime:y.mtime,type:"symlink",linkname:y.linkname??Yn(v),uname:"",gname:"",devmajor:0,devminor:0};c.entries++,c.symlinks++,e.onEntry?.(S);for(let N of E(S))D.push(N);return!1}if(!Wt(y.mode))return!1;if(y.nlink>1){let S=`${y.dev}:${y.ino}`,N=a.get(S);if(N!==void 0&&N!==b){let T={name:b,mode:y.mode&4095,uid:y.uid,gid:y.gid,size:0,mtime:y.mtime,type:"hardlink",linkname:N,uname:"",gname:"",devmajor:0,devminor:0};for(let Y of x(v))D.push(Y);c.entries++,c.hardlinks++,e.onEntry?.(T);for(let Y of E(T))D.push(Y);return!1}a.set(S,b)}let M=y.size,O={name:b,mode:y.mode&4095,uid:y.uid,gid:y.gid,size:M,mtime:y.mtime,type:"file",linkname:"",uname:"",gname:"",devmajor:0,devminor:0};for(let S of x(v))D.push(S);c.entries++,c.files++,e.onEntry?.(O),e.onFileBytes?.(M),c.uncompressedBytes+=M;let P=Math.ceil(M/G)*G;if(!Pt(O)){if(w+G>_)D.push(R());Mt(O,p.subarray(w,w+G)),w+=G}else for(let S of E(O))D.push(S);if(P<=_){if(w+P>_)D.push(R());if(M){let S=u?performance.now():0,N=Ht(v,mt);try{let T=0;while(T<M){let Y=Ni(N,p,w+T,M-T,null);if(!Y)break;T+=Y}}finally{zt(N)}if(u)m+=performance.now()-S}w+=P}else{if(w)D.push(R());z=L(v,M),I=P-M}if(o>0&&++d%o===0){let S=globalThis.Bun;if(typeof S?.gc==="function")S.gc(!0)}return!1}let X=performance.now(),C=Wn(n);l("nativeWalk",C!==void 0);let F=0,Ae=0,W={},$e=Object.entries(Un);if(C&&Yi(e)){l("nativeWalkEncode",!0);let v=()=>Buffer.allocUnsafe(1048576),y={},b={},M={};for(let S of[...n].sort()){if(r?.throwIfAborted(),V){if(s.has(S))continue;s.add(S)}let N=C.symbols.walkOpen(S,u,!0,e.deferLinkedPath!==void 0);if(N<0){if(N===-2||N===-20)continue;throw Je(N,S)}C.symbols.walkWorkspace(N,t);try{for(;;){let T=v(),Y=C.symbols.walkNext(N,T,T.length);if(Y===0)break;if(Y<0)throw Je(Y,S);k(Y);let we=0;while(we+8<=Y){let Fr=T[we],Le=T.readUInt32LE(we+4),Te=we+8;if(Te+Le>Y)throw Error("Truncated native encode segment");if(Fr===0){if(Le)yield T.subarray(Te,Te+Le)}else for(let tt of Ut(T.subarray(Te,Te+Le),Le)){let Re=tt.reason,Br=u?performance.now():0;H(tt.path,tt);for(let St of D)yield St;if(z){for await(let St of z)yield St;if(I)yield Buffer.alloc(I)}if(w)yield R();if(y[Re]=(y[Re]??0)+1,b[Re]=(b[Re]??0)+tt.size,u)M[Re]=(M[Re]??0)+performance.now()-Br}we=Te+Le}}}finally{for(let[T,Y]of $e){let we=C.symbols.walkCounter(N,Y);W[T]=(W[T]??0)+we}C.symbols.walkClose(N)}}let O=W.summaryBytes??0;if(O)e.onFileBytes?.(O);c.entries+=W.summaryEntries??0,c.files+=W.summaryFiles??0,c.directories+=W.summaryDirs??0,c.symlinks+=W.summarySymlinks??0,c.hardlinks+=W.summaryHardlinks??0,c.uncompressedBytes+=O;let P=["none","error","type","hardlink","meta","fd"];for(let[S,N]of Object.entries(y)){let T=P[Number(S)]??`reason${S}`;l(`fallback.${T}.count`,N),l(`fallback.${T}.bytes`,b[Number(S)]??0),l(`fallback.${T}.ms`,M[Number(S)]??0)}}else if(C){let v=Buffer.allocUnsafe(262144);for(let y of[...n].sort()){if(r?.throwIfAborted(),V){if(s.has(y))continue;s.add(y)}let b=C.symbols.walkOpen(y,u);if(b<0){if(b===-2||b===-20)continue;throw Je(b,y)}try{for(;;){let M=u?performance.now():0,O=C.symbols.walkNext(b,v,v.length);if(u)F+=performance.now()-M;if(O===0)break;if(O<0)throw Je(O,y);let P=u?performance.now():0,S=Ut(v,O);if(u)Ae+=performance.now()-P;for(let N of S){if(r?.throwIfAborted(),N.kind==="error")throw Je(-N.errno,N.path);H(N.path,N);for(let T of D)yield T;if(z){if(yield*z,I)yield Buffer.alloc(I)}}}}finally{if(u)for(let[M,O]of $e)W[M]=(W[M]??0)+C.symbols.walkCounter(b,O);C.symbols.walkClose(b)}}}else{let v=[...n].sort().reverse();while(v.length>0){r?.throwIfAborted();let y=v.pop();if(V){if(s.has(y))continue;s.add(y)}let b;try{b=Be(y)}catch(P){let S=P.code;if(S==="ENOENT"||S==="ENOTDIR")continue;throw P}let M=H(y,{mode:b.mode,size:b.size,uid:b.uid,gid:b.gid,mtime:fe(b),nlink:b.nlink,ino:b.ino,dev:b.dev});for(let P of D)yield P;if(z){if(yield*z,I)yield Buffer.alloc(I)}if(!M)continue;let O;try{O=Xe(y)}catch(P){let S=P.code;if(S==="ENOENT"||S==="ENOTDIR"||S==="EACCES")continue;throw P}O.sort();for(let P=O.length-1;P>=0;P--)v.push(B.sep==="/"&&y!=="/"?`${y}/${O[P]}`:B.join(y,O[P]))}}if(u){l("nativeWalkFfiMs",F),l("nativeWalkDecodeMs",Ae),l("saveReadMs",m),l("saveLargeReadMs",f);for(let[v,y]of Object.entries(W))l(`nativeWalk.${v}`,y)}if(w)yield p.subarray(0,w);if(e.emitEnd!==!1)yield Fe;if(pe())l("iterativeWalkMs",performance.now()-X);e.onStats?.(c)}async function*qi(e){let{workspace:t,roots:n,signal:r}=e,i=new qn(Math.max(1,parseInt(process.env.FAST_CACHE_PREFETCH??String(Di),10))),s={entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0},a=Math.max(0,parseInt(process.env.FAST_CACHE_GC_EVERY??"0",10)),c=jn(),o=pe();if(c){yield*ht(e);return}let d=0,u=performance.now(),m=0,f=(async()=>{let p=new Set,w=new Set,R=new Map,E=async(A)=>{r?.throwIfAborted();let x=B.resolve(A);if(w.has(x))return;w.add(x);let L;try{L=Be(x)}catch(I){let H=I.code;if(H==="ENOENT"||H==="ENOTDIR")return;throw I}if(e.linkedFilesOnly&&!L.isFile())throw Error(`Hardlinked file changed type during save: ${x}`);if(e.deferLinkedPath&&L.nlink>1&&L.isFile()){e.deferLinkedPath(x);return}let V=De(x,t);if(p.has(V))return;if(p.add(V),L.isDirectory()){let H={name:V.endsWith("/")?V:`${V}/`,mode:L.mode&4095,uid:L.uid,gid:L.gid,size:0,mtime:fe(L),type:"dir",linkname:"",uname:"",gname:"",devmajor:0,devminor:0};s.entries++,s.directories++,e.onEntry?.(H),await i.push(H);let X;try{X=Xe(x)}catch(C){let F=C.code;if(F==="ENOENT"||F==="ENOTDIR"||F==="EACCES")return;throw C}X.sort();for(let C of X)await E(B.join(x,C));return}if(L.isSymbolicLink()){let I=Yn(x),H={name:V,mode:511,uid:L.uid,gid:L.gid,size:0,mtime:fe(L),type:"symlink",linkname:I,uname:"",gname:"",devmajor:0,devminor:0};s.entries++,s.symlinks++,e.onEntry?.(H),await i.push(H);return}if(!L.isFile())return;if(L.nlink>1){let I=`${L.dev}:${L.ino}`,H=R.get(I);if(H!==void 0){let X={name:V,mode:L.mode&4095,uid:L.uid,gid:L.gid,size:0,mtime:fe(L),type:"hardlink",linkname:H,uname:"",gname:"",devmajor:0,devminor:0};s.entries++,s.hardlinks++,e.onEntry?.(X),await i.push(X);return}R.set(I,V)}let D=L.size,z={name:V,mode:L.mode&4095,uid:L.uid,gid:L.gid,size:D,mtime:fe(L),type:"file",linkname:"",uname:"",gname:"",devmajor:0,devminor:0,absolute:x};if(D<=Bi)if(c)if(o){let I=performance.now();z.data=Kn(x),m+=performance.now()-I}else z.data=Kn(x);else z.prefetch=Ki(x),z.prefetch.catch(()=>{return});s.entries++,s.files++,e.onEntry?.(z),await i.push(z)};try{let A=[...n].sort();for(let x of A)await E(x);i.close(),l("producerMs",performance.now()-u),l("producerReadMs",m)}catch(A){throw i.close(A),A}})();function*h(p){let w=Pe(p,{paxPrefix:B.basename(p.name)||"entry"});for(let R of w.preamble)yield R;yield w.header}let g=async function*(p,w){if(w===0)return;let R=Jn(p),E=w;for await(let A of R){r?.throwIfAborted();let x=A,L=Math.min(x.length,E);if(L>0)E-=L,yield L===x.length?x:x.subarray(0,L);if(E<=0)break}if(R.destroy?.(),await R.cancel?.().catch(()=>{return}),E>0){let A=Buffer.alloc(Math.min(E,1048576));while(E>0){let x=Math.min(E,A.length);E-=x,yield A.subarray(0,x)}}},k=0,_=performance.now();try{while(!0){let p=await i.shift();if(!p)break;r?.throwIfAborted();for(let E of h(p))yield E;if(p.type!=="file")continue;e.onFileBytes?.(p.size),s.uncompressedBytes+=p.size;let w=0;if(p.data){let E=p.data,A=Math.min(E.byteLength,p.size);if(A>0)w=A,yield A===E.byteLength?E:E.subarray(0,A)}else if(p.prefetch){let E=o?performance.now():0,A=await p.prefetch;if(o)k+=performance.now()-E;let x=Math.min(A.byteLength,p.size);if(x>0)w=x,yield x===A.byteLength?A:A.subarray(0,x)}else if(p.absolute)for await(let E of g(p.absolute,p.size))w+=E.byteLength,yield E;if(w<p.size){let E=p.size-w,A=Buffer.alloc(Math.min(E,1048576));while(E>0){let x=Math.min(E,A.length);E-=x,yield A.subarray(0,x)}}let R=p.size%G;if(R!==0)yield Buffer.alloc(G-R);if(a>0&&++d%a===0){let E=globalThis.Bun;if(typeof E?.gc==="function")E.gc(!0)}}if(e.emitEnd!==!1)yield Fe;l("consumerMs",performance.now()-_),l("consumerReadMs",k),e.onStats?.(s)}finally{i.close(),await f.catch(()=>{return})}}function Kt(e,t,n){return ht({workspace:e.workspace,roots:t,signal:e.signal,disjointRoots:!0,linkedFilesOnly:!0,reemitParentDirs:!0,emitEnd:!1,onEntry:e.onEntry,onStats:(r)=>gt(n,r)})}function Ji(){return{entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0}}function Vt(e){try{let t=JSON.parse(Gn(e,"utf8"));if(!Array.isArray(t.linkedPaths)||!t.stats)throw Error("Invalid fragment sidecar");return t}catch(t){throw Error(`Cannot read fragment metadata: ${e}`,{cause:t})}}function gt(e,t){e.entries+=t.entries,e.files+=t.files,e.directories+=t.directories,e.symlinks+=t.symlinks,e.hardlinks+=t.hardlinks,e.uncompressedBytes+=t.uncompressedBytes}function Xi(e){let t=0,n=[e];while(n.length>0){let r=n.pop(),i;try{i=Be(r)}catch{continue}if(i.isDirectory()){let s;try{s=Xe(r)}catch{continue}for(let a of s)n.push(B.join(r,a))}else if(i.isFile())t+=i.size}return t}function Zn(e,t){let n=0,r=[...e];while(r.length>0){let i=r.pop(),s;try{s=Be(i)}catch{continue}if(n+=1024,n>t)return!1;if(s.isDirectory()){let a;try{a=Xe(i)}catch{continue}for(let c of a)r.push(B.join(i,c))}else if(s.isFile()){if(n+=s.size,n>t)return!1}}return!0}function ji(e,t,n,r){let i=[],s=0;for(let a=0;a<n;a++){let c=n-a;if(c===1){i.push(e.slice(s));break}let o=0;for(let g=s;g<e.length;g++)o+=t[g]??0;let d=o/c,u=a===0&&r>0?d*Math.min(1,r):d,m=[],f=0,h=e.length-(c-1);while(s<h)if(m.push(e[s]),f+=t[s]??0,s++,f>=u)break;i.push(m)}return i}function je(e){let t=e.roots[0];if(process.env.FAST_CACHE_FRAGMENT_READY!=="1")return null;if(process.env.FAST_CACHE_PARALLEL_SAVE==="0")return null;if(!t||process.platform!=="linux"&&process.platform!=="darwin"||e.roots.length!==1)return null;let n;try{n=Be(t)}catch{return null}if(!n.isDirectory())return null;let r=Xe(t).sort(),i=Math.max(2,parseInt(process.env.FAST_CACHE_PARALLEL_MIN_CHILDREN??"64",10));if(r.length<i)return null;let s=parseInt(process.env.FAST_CACHE_PARALLEL_WORKERS??"0",10),a=Math.min(s>0?s:Math.min(4,Math.max(1,Mi().length-1)),r.length);if(a<2)return null;let c=r.map((f)=>B.join(t,f)),o=Math.max(0,parseFloat(process.env.FAST_CACHE_FIRST_FRAME_FRACTION??"0.5")||0),d=process.env.FAST_CACHE_PARALLEL_BALANCE!=="0",u,m=[];if(d){let f=c.map(Xi);u=ji(c,f,a,o);let h=new Map;c.forEach((g,k)=>h.set(g,f[k])),m=u.map((g)=>g.reduce((k,_)=>k+(h.get(_)??0),0))}else{let f=Math.ceil(r.length/a);u=[];for(let h=0;h<r.length;h+=f)u.push(c.slice(h,h+f))}return{root:t,rootStat:n,children:r,groups:u,estimatedBytes:m}}async function*Zi(e,t){let n=t===void 0?je(e):t;if(!n){yield*pt(e);return}let{root:r,rootStat:i,groups:s}=n,a=Ti(B.join(Pi(),"fast-cache-frag-")),c=process.env.FAST_CACHE_FRAGMENT_SCRIPT||"",o=c?[c,"--write-fragment"]:["--write-fragment"],d=s.map((u,m)=>{let f=B.join(a,`${m}.tar`),h=B.join(a,`${m}.hardlinks.json`),g=Oi(process.execPath,[...o,f,e.workspace,...u],{env:{...process.env,FAST_CACHE_DEFERRED_HARDLINKS:h},stdio:["ignore","ignore","pipe"]}),k=[];g.stderr?.on("data",(p)=>k.push(p));let _=new Promise((p,w)=>{g.on("error",w),g.on("exit",(R)=>p(R??1))});return{child:g,output:f,sidecar:h,exited:_,stderr:k}});try{let u=De(r,e.workspace),m={name:u.endsWith("/")?u:`${u}/`,mode:i.mode&4095,uid:i.uid,gid:i.gid,size:0,mtime:fe(i),type:"dir",linkname:"",uname:"",gname:"",devmajor:0,devminor:0},f=Pe(m,{paxPrefix:B.basename(m.name)||"entry"});for(let k of f.preamble)yield k;yield f.header;for(let k of d){let _=await k.exited;if(_!==0)throw Error(`Save fragment failed (${_}): ${Buffer.concat(k.stderr).toString("utf8").slice(-2e3)}`);let p=Vn(k.output);for await(let w of p)yield w;$n(k.output,{force:!0})}let h=[],g=Ji();for(let k of d){let _=Vt(k.sidecar);gt(g,_.stats);for(let p of _.linkedPaths)h.push(p)}if(h.length)yield*Kt(e,h,g);if(g.entries++,g.directories+=1,e.emitEnd!==!1)yield Fe;l("parallelFragments",s.length),l("deferredHardlinks",g.hardlinks),e.onStats?.(g)}finally{for(let u of d)if(u.child.exitCode===null)u.child.kill("SIGKILL");$n(a,{recursive:!0,force:!0})}}function Qn(e,t){if((process.platform==="linux"||process.platform==="darwin")&&e.roots.length===1&&process.env.FAST_CACHE_PARALLEL_SAVE!=="0")return Xn(Zi(e,t));return pt(e)}var Bi=1048576,Di=64,$t=61440,Ii=16384,Ui=32768,Wi=40960,$i,mt;var yt=ae(()=>{j();zn();ut();$i=process.platform==="darwin"?{2:"ENOENT",12:"ENOMEM",13:"EACCES",20:"ENOTDIR",22:"EINVAL",24:"EMFILE",55:"ENOBUFS",62:"ELOOP",63:"ENAMETOOLONG"}:{2:"ENOENT",12:"ENOMEM",13:"EACCES",20:"ENOTDIR",22:"EINVAL",24:"EMFILE",36:"ENAMETOOLONG",40:"ELOOP",105:"ENOBUFS"};mt=Hn.O_RDONLY|(Hn.O_NOFOLLOW??0)});import{createWriteStream as ea,writeFileSync as ta}from"node:fs";async function Mr(e,t,n){let r=performance.now(),i=process.cpuUsage(),s=ea(e,{highWaterMark:1048576}),a=process.env.FAST_CACHE_DEFERRED_HARDLINKS,c=[],o,d={workspace:t,roots:n,disjointRoots:!0,deferLinkedPath:a?(h)=>c.push(h):void 0,emitEnd:!1,onStats:(h)=>{o=h}},u=process.env.FAST_CACHE_FRAGMENT_COMPRESSION,m=pt(d),f=u==="zstd"||u==="gzip"?Se(m,u==="gzip"?"gzip":"zstd-without-long"):m;try{for await(let h of f)if(!s.write(h))await new Promise((g,k)=>{s.once("drain",g),s.once("error",k)})}finally{await new Promise((h,g)=>s.end((k)=>k?g(k):h()))}if(a){let h=process.cpuUsage(i);ta(a,JSON.stringify({linkedPaths:c,cpuUserMs:h.user/1e3,cpuSystemMs:h.system/1e3,wallMs:performance.now()-r,stats:o??{entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0}}))}}var Pr=ae(()=>{yt();Oe();re()});var _t=globalThis.fetch;if(process.platform!=="win32"&&process.env.FAST_CACHE_PRECONNECT!=="0"&&_t&&typeof _t.preconnect==="function")for(let e of["ACTIONS_RESULTS_URL","ACTIONS_CACHE_URL"]){let t=process.env[e];if(!t)continue;try{let n=_t.preconnect(t);if(n&&typeof n.catch==="function")n.catch(()=>{return})}catch{}}de();j();de();j();function zr(){let e=process.env.GITHUB_SERVER_URL;if(!e)return!1;let t=new URL(e).hostname.toLowerCase();return t!=="github.com"&&![".ghe.com",".localhost"].some((n)=>t.endsWith(n))}function Ge(){if(zr())return"v1";return process.env.ACTIONS_CACHE_SERVICE_V2?"v2":"v1"}function st(){if(Ge()==="v2")return process.env.ACTIONS_RESULTS_URL||"";return process.env.ACTIONS_CACHE_URL||process.env.ACTIONS_RESULTS_URL||""}function yn(){if(Ge()==="v2")return!!process.env.ACTIONS_RESULTS_URL;return!!process.env.ACTIONS_CACHE_URL}var Hr=["none","read","write","write-only"];function at(){return(process.env.ACTIONS_CACHE_MODE||"").trim().toLowerCase()}function wn(e=at()){if(!Hr.includes(e))return!0;return e==="write"||e==="write-only"}function ve(){let e=process.env.ACTIONS_RUNTIME_TOKEN;if(!e)throw Error("Unable to get the ACTIONS_RUNTIME_TOKEN env variable");return e}de();re();ie();j();Oe();import{chmodSync as $a,closeSync as Ka,constants as ii,fchmodSync as Va,futimesSync as Ga,lstatSync as Ya,mkdirSync as qa,openSync as Ja,realpathSync as ja,unlinkSync as Za,utimesSync as Qa,writeSync as eo,writevSync as to}from"node:fs";ie();j();ut();import{createRequire as ri}from"node:module";var Oa=ri(import.meta.url);var so=Promise.resolve();var ao=ii.O_NOFOLLOW??0;ie();import{constants as Ft}from"node:fs";import{readdir as si,realpath as ai,stat as Nn}from"node:fs/promises";import*as Dt from"node:os";import*as U from"node:path";var oi=/[*?[]/;function ft(){let e=process.env.GITHUB_WORKSPACE;return e?U.resolve(e):process.cwd()}function ci(e){if(e==="~")return Dt.homedir();if(e.startsWith("~/")||e.startsWith("~\\"))return U.join(Dt.homedir(),e.slice(2));return e}function di(e){let t=e.trim();if(!t)return t;t=ci(t);let n=t.split(/[\\/]+/);for(let r=0;r<n.length;r++){if(n[r]==="..")throw new ue(`Invalid pattern '${e}'. Relative pathing '.' and '..' is not allowed.`);if(n[r]==="."&&r!==0)throw new ue(`Invalid pattern '${e}'. Relative pathing '.' and '..' is not allowed.`)}return t}function li(e){let t=e.trim(),n=!1;while(t.startsWith("!"))n=!n,t=t.slice(1).trim();return{negate:n,value:t}}function ui(e,t){return U.isAbsolute(e)?U.normalize(e):U.resolve(t,e)}function fi(e){return oi.test(e)}function hi(e){let t=e.replace(/\\/g,"/"),n="";for(let r=0;r<t.length;r++){let i=t[r];if(i==="*")if(t[r+1]==="*")if(r++,t[r+1]==="/")r++,n+="(?:.*/)?";else n+=".*";else n+="[^/]*";else if(i==="?")n+="[^/]";else if(i==="["){let s=r+1;if(t[s]==="!"||t[s]==="^")s++;if(t[s]==="]")s++;while(s<t.length&&t[s]!=="]")s++;if(s>=t.length)n+="\\[";else{let a=t.slice(r+1,s);if(a.startsWith("!"))a=`^${a.slice(1)}`;n+=`[${a}]`,r=s}}else if("\\^$+.|(){}".includes(i))n+=`\\${i}`;else n+=i}return new RegExp(`^${n}$`)}function On(e,t){let n=e.replace(/\\/g,"/"),r=t.replace(/\\/g,"/"),i=globalThis.Bun;if(i?.Glob)try{return new i.Glob(n).match(r)}catch{}return hi(n).test(r)}async function mi(e,t){let n=globalThis.Bun;if(!n?.Glob)return pi(e,t);let r=[],i=new n.Glob(e);for await(let s of i.scan({cwd:t,dot:!0,onlyFiles:!1,followSymlinks:!1,absolute:!1}))r.push(s);return r}async function Mn(e,t,n,r,i){i?.throwIfAborted();let s;try{s=await ai(e)}catch{s=e}if(r.has(s))return;r.add(s);let a;try{a=await si(e,{withFileTypes:!0})}catch{return}for(let c of a){let o=U.join(e,c.name),d=U.relative(e,o).split(U.sep).join("/");if(On(t,d))n.push(o);if(c.isDirectory())await Mn(o,t,n,r,i)}}async function pi(e,t){let n=[];return await Mn(t,e.split(U.sep).join("/"),n,new Set),n}async function Bt(e){try{return await Nn(e),!0}catch{return!1}}async function Pn(e,t=ft(),n){let r=[],i=[];for(let o of e){if(!o)continue;let d=o.trim();if(!d||d.startsWith("#"))continue;let{negate:u,value:m}=li(d);if(!m)continue;let f=di(m),h=ui(f,t);if(u)i.push(h);else r.push(h)}let s=new Set;for(let o of r){n?.throwIfAborted();let d=U.parse(o),m=o.slice(d.root.length).split(U.sep).filter(Boolean),f=0;for(let p of m){if(fi(p))break;f++}let h=f>0?U.join(d.root,...m.slice(0,f)):d.root;if(f===m.length){if(await Bt(h))s.add(h);continue}let g=m.slice(f).join("/")||"**",k;try{k=await Nn(h)}catch{continue}if(!k.isDirectory())continue;let _=await mi(g,h);for(let p of _){let w=U.resolve(h,p);if(await Bt(w))s.add(w)}if(/(^|\/)\*\*$/.test(g)&&await Bt(h))s.add(h)}let a=[];for(let o of[...s].sort()){let d=!1;for(let u of i)if(On(u,o)){d=!0;break}if(!d)a.push(o)}let c=a.map((o)=>{let d=U.relative(t,o);return d===""?".":d.split(U.sep).join("/")});return{roots:a,names:c,workspace:t}}var ho=Ft.S_IXUSR|Ft.S_IXGRP|Ft.S_IXOTH;re();j();Oe();ut();yt();import{createReadStream as er,createWriteStream as Qi,mkdtempSync as es,rmSync as tr,statSync as wt}from"node:fs";import{pipeline as ts}from"node:stream/promises";import{spawn as ns}from"node:child_process";import*as Ce from"node:path";import{tmpdir as rs}from"node:os";function is(){return{entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0}}function ss(e){let t=Buffer.allocUnsafe(8+e.byteLength);return t.writeUInt32LE(407710288,0),t.writeUInt32LE(e.byteLength,4),Buffer.from(e).copy(t,8),t}function Ie(e){return ss(Buffer.from(JSON.stringify(e),"utf8"))}var Gt=new Uint8Array([81,42,77,24,0,0,0,0]);async function nr(e,t){async function*n(){yield*e}let r=[];for await(let i of Se(n(),t))r.push(Buffer.from(i));return Buffer.concat(r)}function as(e,t){let n=De(t.root,e.workspace);return{name:n.endsWith("/")?n:`${n}/`,mode:t.rootStat.mode&4095,uid:t.rootStat.uid,gid:t.rootStat.gid,size:0,mtime:fe(t.rootStat),type:"dir",linkname:"",uname:"",gname:"",devmajor:0,devminor:0}}function os(e){let t=Pe(e,{paxPrefix:Ce.basename(e.name)||"entry"});return[...t.preamble,t.header]}function rr(e,t,n){if(t==="gzip")return;let r=n===void 0?je(e):n;if(!r)return;return cs(e,r)}async function*cs(e,t){let n=as(e,t),r=es(Ce.join(rs(),"fast-cache-frame-")),i=process.env.FAST_CACHE_FRAGMENT_SCRIPT||"",s=i?[i,"--write-fragment"]:["--write-fragment"],a=t.groups.map((C,F)=>({index:F,group:C,output:Ce.join(r,`${F}.zst`),sidecar:Ce.join(r,`${F}.json`),stderr:[],settledBytes:0,readBytes:0,removed:!1,started:!1})),c=is(),o=[],d=0,u=0,m=0,f=4194304,h=0,g=0,k=0,_=0,p=0,w=0,R=0,E=0,A=0,x=[];function L(){if(!pe())return;let C=0;for(let F of a){if(F.removed)continue;try{C+=wt(F.output).size}catch{}}if(_++,C<=k)return;k=C;try{let F=process.memoryUsage();p=F.heapUsed,w=F.arrayBuffers,R=F.external,E=F.rss}catch{}}let V=Math.max(1,Math.min(a.length,parseInt(process.env.FAST_CACHE_FRAGMENT_CONCURRENCY??"0",10)||a.length)),D=0,z=0,I=0,H=!1;function X(){while(!H&&I<a.length&&D<V){let C=a[I++];if(C.started=!0,D++,D>z)z=D;let F=ns(process.execPath,[...s,C.output,e.workspace,...C.group],{env:{...process.env,FAST_CACHE_FRAGMENT_COMPRESSION:"zstd",FAST_CACHE_ZSTD_WORKERS:"0",FAST_CACHE_DEFERRED_HARDLINKS:C.sidecar},stdio:["ignore","ignore","pipe"]});C.child=F,F.stderr?.on("data",(W)=>C.stderr.push(W));let Ae=new Promise((W,$e)=>{F.on("error",$e),F.on("exit",(v)=>W(v??1))});C.exited=Ae,Ae.then((W)=>{if(D--,W!==0)H=!0;else{try{C.settledBytes=wt(C.output).size}catch{C.settledBytes=0}if(h+=C.settledBytes,x.push(C.settledBytes),u+=C.settledBytes,u>m)m=u;L()}X()}).catch(()=>{D--,H=!0,X()})}}X();try{yield Ie({t:"FCA",v:1});let F=await nr(os(n),"zstd-without-long");yield Ie({t:"f",k:"root",n:F.byteLength}),yield F;for(let v of a){X();let y=v.exited;if(!y)throw Error(`Save fragment ${v.index} was never started`);let b=await y;if(b!==0)throw Error(`Save fragment failed (${b}): ${Buffer.concat(v.stderr).toString("utf8").slice(-2e3)}`);let M=Vt(v.sidecar);gt(c,M.stats),d+=(M.cpuUserMs??0)+(M.cpuSystemMs??0);for(let T of M.linkedPaths)o.push(T);u-=v.settledBytes,v.settledBytes=0;let O=wt(v.output).size;yield Ie({t:"f",k:"fragment",n:O}),L();let S=er(v.output),N=0;for await(let T of S){if(g+=T.byteLength,v.readBytes+=T.byteLength,T.byteLength>A)A=T.byteLength;if(N+=T.byteLength,N>=f)N=0,L();yield T}v.removed=!0,tr(v.output,{force:!0}),L()}if(o.length){let v=Kt(e,o,c),y=Ce.join(r,"linked.zst");await ts(Se(v,"zstd-without-long"),Qi(y)),yield Ie({t:"f",k:"links",n:wt(y).size}),yield*er(y)}let W=await nr([Fe],"zstd-without-long");yield Ie({t:"f",k:"tail",n:W.byteLength}),yield W,c.entries++,c.directories+=1,Q("archive.uncompressed",c.uncompressedBytes),e.onFileBytes?.(c.uncompressedBytes),yield Ie({t:"end"}),l("parallelFragments",t.groups.length),l("frameEstimatedBytes",t.estimatedBytes),l("frameConcurrencyLimit",V),l("frameConcurrencyMax",z),l("deferredHardlinks",c.hardlinks),l("framedArchive",!0),l("frameWorkerCpuMs",d),l("frameOrderWaitMaxBytes",m),l("frameSpoolWrittenBytes",h),l("frameSpoolReadBytes",g),l("frameSpoolMaxBytes",k),l("frameSpoolSamples",_),l("frameSpoolMaxHeapUsedBytes",p),l("frameSpoolMaxArrayBuffersBytes",w),l("frameSpoolMaxExternalBytes",R),l("frameSpoolMaxRssBytes",E),l("frameSpoolMaxReadChunkBytes",A),l("frameSpoolFragmentBytes",x),e.onStats?.(c)}finally{for(let C of a)if(C.child&&C.child.exitCode===null)C.child.kill("SIGKILL");tr(r,{recursive:!0,force:!0})}}j();Oe();re();import{createHash as ls}from"node:crypto";import{accessSync as us,constants as fs,statSync as hs}from"node:fs";import*as ir from"node:path";function ms(e){let t=globalThis.Bun?.CryptoHasher;if(t)try{return new t("sha256").update(e).digest("hex")}catch{}return ls("sha256").update(e).digest("hex")}function kt(e,t,n=!1,r=process.platform){let i=e.slice();if(t)i.push(t);if(r==="win32"&&!n)i.push("windows-only");return i.push(kn),ms(i.join("|"))}function ps(e){let t=process.env.PATH??"",n=process.platform==="win32"?";":":",r=process.platform==="win32"?(process.env.PATHEXT??".EXE;.CMD;.BAT;.COM").split(";"):[""];for(let i of t.split(n)){if(!i)continue;for(let s of r){let a=ir.join(i,`${e}${s}`);try{if(!hs(a).isFile())continue;if(process.platform!=="win32")us(a,fs.X_OK);return a}catch{}}}return}function Yt(){let e=(process.env.FAST_CACHE_COMPRESSION??"").trim().toLowerCase();if(e==="gzip")return"gzip";if(e==="zstd"||e==="zstd-without-long")return"zstd-without-long";let t=globalThis.Bun?.which;if(typeof t==="function")try{if(t("zstd"))return"zstd-without-long";return"gzip"}catch{}return ps("zstd")?"zstd-without-long":"gzip"}re();ie();de();de();re();ie();j();j();import*as Et from"node:https";import*as cr from"node:tls";var gs=[8,0,3,6,19,31,12,4,11,14,5,32,2,10,7,13,15,30,1,18,9,16,17],qt=gs.map((e)=>`productionresultssa${e}.blob.core.windows.net`),sr=0,ys=50,ws=120,ks=3e3,bs=3e4;function ar(){let e=process.env.FAST_CACHE_PRECONNECT_COUNT,t=e===void 0?sr:Number(e);if(!Number.isFinite(t))return qt.slice(0,sr);return qt.slice(0,Math.max(0,Math.min(qt.length,Math.floor(t))))}function dr(){let e=Number(process.env.FAST_CACHE_PRECONNECT_WAIT_MS);return Number.isFinite(e)&&e>=0?e:ws}var ce=!1,Jt=0,Ue=0,se,ye,We,bt=[],Ze=0,or=0;function Es(){if(process.platform==="win32")return!0;if(process.env.FAST_CACHE_PRECONNECT==="0")return!0;for(let e of["HTTPS_PROXY","https_proxy","HTTP_PROXY","http_proxy","ALL_PROXY","all_proxy"])if(process.env[e])return!0;if(typeof Bun>"u"||typeof Bun.connect!=="function")return!0;return!1}function vs(){let e=Number(process.env.FAST_CACHE_PRECONNECT_THRESHOLD_MS);return Number.isFinite(e)&&e>=0?e:ys}function Ss(e,t){let n=performance.now();return new Promise((r,i)=>{let s=!1,a=setTimeout(()=>{if(s)return;s=!0,i(Error("TCP probe timed out"))},3e3);a.unref?.();let c=Bun.connect;c({hostname:e,port:t,socket:{open(o){if(s)return;s=!0,clearTimeout(a);let d=performance.now()-n;try{if(typeof o.end==="function")o.end();else o.terminate?.()}catch{}r(d)},data(){},close(){},error(){}}}).catch((o)=>{if(s)return;s=!0,clearTimeout(a),i(o)})})}function Qe(e){if(e.timer)clearTimeout(e.timer),e.timer=void 0;try{e.socket.destroy()}catch{}}function Xt(){if(We)clearTimeout(We),We=void 0;bt=[]}function _s(e,t,n){let r=cr.connect({host:e,port:443,servername:e,rejectUnauthorized:!0,ALPNProtocols:["http/1.1"]}),i={host:e,socket:r,ready:Promise.resolve()};i.ready=new Promise((s,a)=>{i.timer=setTimeout(()=>{if(i.readyMs!==void 0||i.error)return;i.error="preconnect timed out",Qe(i),a(Error(i.error))},ks),i.timer.unref?.(),r.once("secureConnect",()=>{if(i.error)return;if(i.timer)clearTimeout(i.timer),i.timer=void 0;i.readyMs=performance.now()-n,s()}),r.once("error",(c)=>{if(i.error)return;if(i.timer)clearTimeout(i.timer),i.timer=void 0;i.error=String(c),a(c)})}),i.ready.catch(()=>{return}),r.on("error",()=>{return}),t.set(e,i),Ze++,l("uploadPreconnectLaunched",Ze)}function Cs(e){let t=new Map,n=performance.now();or=e.length,Ze=0,bt=e.slice(),l("uploadPreconnectPlanned",or),l("uploadPreconnectLaunched",0);let r=Number(process.env.FAST_CACHE_PRECONNECT_BATCH),i=Number.isFinite(r)&&r>=1?Math.floor(r):4,s=Number(process.env.FAST_CACHE_PRECONNECT_STAGGER_MS),a=Number.isFinite(s)&&s>=0?Math.floor(s):10,c=()=>{We=void 0;let o=bt.splice(0,i);for(let d of o)_s(d,t,n);if(bt.length>0)We=setTimeout(c,a),We.unref?.()};return c(),t}function lr(){if(ce||Es())return;if(!process.env.ACTIONS_CACHE_SERVICE_V2)return;if(ar().length===0)return;let e=process.env.ACTIONS_RESULTS_URL;if(!e)return;let t;try{t=new URL(e)}catch{return}if(t.protocol!=="https:"||t.port)return;ce=!0,Jt=performance.now();let n=++Ue,r=vs(),i=!1,s=!1,a=()=>{if(i)return;i=!0;let u=ar();if(l("uploadPreconnectCandidateDelayMs",Math.round((performance.now()-Jt)*10)/10),u.length===0){l("uploadPreconnectCandidates",0),l("uploadPreconnectPlanned",0),ce=!1;return}se=Cs(u),l("uploadPreconnectCandidates",se.size)},c=!1,o=()=>{if(n!==Ue||!ce||s)return;if(!c){c=!0,setTimeout(o,0).unref?.();return}a()},d=setTimeout(o,r);d.unref?.(),Ss(t.hostname,443).then((u)=>{if(s=!0,clearTimeout(d),n!==Ue||!ce)return;if(l("uploadPreconnectProbeMs",Math.round(u*10)/10),u>r)a();else{if(se){Xt();for(let m of se.values())Qe(m);se=void 0}ce=!1}},()=>{if(s=!0,clearTimeout(d),n!==Ue)return;if(!se)ce=!1})}function ur(e){if(ye)ye.release();Xt();let t=se;if(se=void 0,Ue++,!t){ce=!1;return}let n=e.toLowerCase(),r=t.get(n);l("uploadPreconnectHost",n),l("uploadPreconnectCandidates",Ze),l("uploadPreconnectLaunchedAtClaim",Ze),l("uploadPreconnectClaimed",r!==void 0),l("uploadPreconnectClaimMs",Math.round((performance.now()-Jt)*10)/10),l("uploadPreconnectReadyMs",r?.readyMs===void 0?null:Math.round(r.readyMs*10)/10);for(let a of t.values())if(a!==r)Qe(a);if(ce=!1,!r)return;let i=!1,s={host:n,socket:r.socket,ready:r.ready,isReady:()=>r.readyMs!==void 0&&!r.error,isUsable:()=>!r.error&&!r.socket.destroyed,release:()=>{if(i)return;if(i=!0,Qe(r),ye===s)ye=void 0}};return ye=s,s}function vt(){if(Ue++,ce=!1,Xt(),se){for(let e of se.values())Qe(e);se=void 0}if(ye)ye.release(),ye=void 0}class fr extends Et.Agent{socket;constructor(e){super({keepAlive:!1,maxSockets:1}),this.socket=e}createConnection(e,t){let n=this.socket;if(this.socket=void 0,n)return n;return super.createConnection(e,t)}}function hr(e,t,n,r,i){let s=new URL(e);if(s.protocol!=="https:")return Promise.reject(Error("preconnected upload requires https"));let a=Number(process.env.FAST_CACHE_SOCKET_TIMEOUT_MS),c=Number.isFinite(a)&&a>0?a:bs,o=new fr(r.socket),d=Buffer.isBuffer(t)?t:Buffer.from(t.buffer,t.byteOffset,t.byteLength);return new Promise((u,m)=>{let f=!1,h=(_,p)=>{if(f)return;if(f=!0,i?.removeEventListener("abort",k),_)m(_);else u(p)},g=Et.request({protocol:"https:",hostname:s.hostname,port:s.port||443,path:`${s.pathname}${s.search}`,method:"PUT",agent:o,signal:i,headers:{...n,"Content-Length":String(d.byteLength)}},(_)=>{let p=[],w=0;_.on("data",(R)=>{if(w>=65536)return;let E=Buffer.from(R),A=Math.min(E.byteLength,65536-w);p.push(E.subarray(0,A)),w+=A}),_.on("error",(R)=>h(R)),_.on("aborted",()=>h(Error("upload response aborted"))),_.on("end",()=>{if(_.complete===!1){h(Error("upload response incomplete"));return}h(null,{status:_.statusCode??0,statusText:_.statusMessage??"",body:Buffer.concat(p).toString("utf8")})})});function k(){g.destroy(Error("upload aborted"))}if(i?.aborted)k();else i?.addEventListener("abort",k,{once:!0});g.setTimeout(c,()=>{g.destroy(Error("upload timed out"))}),g.on("error",(_)=>h(_)),g.end(d)}).finally(()=>{o.destroy(),r.release()})}function He(e){return new Promise((t)=>setTimeout(t,e))}function pr(e){if(process.platform==="win32"||process.env.FAST_CACHE_PRECONNECT==="0")return;let t=globalThis.fetch;if(!t||typeof t.preconnect!=="function")return;try{let n=t.preconnect(e);if(n&&typeof n.catch==="function")n.catch(()=>{return})}catch{}}function ze(e){return e===429||e===502||e===503||e===504||e>=500}var ee={requests:0,retries:0,status429:0,status503:0};function jt(e,t){if(ee.requests++,e===429)ee.status429++;if(e===503)ee.status503++;if(t)ee.retries++}function gr(e,t){return`${e.endsWith("/")?e:`${e}/`}${t}`}async function et(e,t,n={}){let r=n.attempts??vn,i=n.delayMs??Sn,s;for(let a=1;a<=r;a++){let c=new Headers(t.headers);if(c.set("User-Agent",ot),n.token)c.set("Authorization",`Bearer ${n.token}`);for(let[o,d]of Object.entries(n.headers??{}))c.set(o,d);try{let o=await fetch(e,{...t,headers:c,signal:n.signal});jt(o.status,!o.ok&&a<r&&ze(o.status));let d=await o.text(),u;try{u=d?JSON.parse(d):{}}catch{u={}}if(o.ok)return{status:o.status,headers:o.headers,body:u,text:d};let m=u.message??u.msg??d??`Cache service responded with ${o.status}`;if(a<r&&ze(o.status)){J(`HTTP ${o.status} from ${e}; retrying in ${i} ms`),await He(i),s=new K(m,o.status);continue}throw new K(m,o.status)}catch(o){if(o instanceof K&&!ze(o.statusCode??0))throw o;if(s=o,a<r){J(`Request to ${e} failed: ${o.message}; retrying`),await He(i);continue}throw o}}throw s instanceof Error?s:Error(String(s))}function xs(e){let t=0;for(let n of e)t+=n.byteLength;return t}function As(e,t){let n=e.slice(),r=0;return new ReadableStream({pull(i){while(r<n.length){let s=n[r++];if(s.byteLength>0){i.enqueue(s);return}}if(t)t.settled=!0;i.close()},cancel(){if(t)t.settled=!0}})}function yr(e,t,n){if(t===0){if(n)n.settled=!0;return{body:new Uint8Array(0)}}return{body:As(e,n),duplex:"half"}}class wr{blockSize;capacity;free=[];allocated=0;constructor(e,t){this.blockSize=e;this.capacity=t}acquire(){let e=this.free.pop();if(e)return e;if(this.allocated>=this.capacity)throw Error(`Upload buffer pool exhausted (${this.capacity} blocks of ${this.blockSize} bytes)`);return this.allocated++,Buffer.allocUnsafe(this.blockSize)}release(e){this.free.push(e)}stats(){return{capacity:this.capacity,allocated:this.allocated,free:this.free.length}}}class Zt{blockSize;parts=[];used=0;pooled;mode;pool;copiedBytes=0;ownedBytes=0;compactedBytes=0;quarantined=0;constructor(e,t){this.blockSize=e;this.pool=new wr(e,t+1)}get pending(){return this.used}append(e,t,n,r){if(this.used===0&&this.mode===void 0)this.mode=r?"owned":"pooled";let i=e.subarray(t,t+n);if(this.mode==="owned"){if(r)if(e.buffer.byteLength>n*2)i=Buffer.from(i),this.compactedBytes+=n;else this.ownedBytes+=n;else i=Buffer.from(i),this.copiedBytes+=n;this.parts.push(i)}else{let s=this.pooled;if(!s)s=this.pool.acquire(),this.pooled=s;s.set(i,this.used),this.copiedBytes+=n}this.used+=n}take(){if(this.used===0)return;if(this.pooled)this.parts.push(this.pooled.subarray(0,this.used));let e={parts:this.parts,size:this.used,pooled:this.pooled};return this.parts=[],this.used=0,this.pooled=void 0,e}release(e,t=!0){if(e.parts.length=0,e.pooled){if(t)this.pool.release(e.pooled);else this.quarantined++;e.pooled=void 0}}stats(){let e=this.pool.stats();return{uploadBufferPoolCapacity:e.capacity,uploadBufferPoolAllocated:e.allocated,uploadBufferPoolQuarantined:this.quarantined,uploadSinkCopiedBytes:this.copiedBytes,uploadSinkOwnedBytes:this.ownedBytes,uploadSinkCompactedBytes:this.compactedBytes}}}function Ls(e){let t=e.status===429||e.status===502||e.status===503||e.status===504||e.status>=500;if(jt(e.status,t),e.status<200||e.status>=300)throw new K(e.body||`Upload failed with ${e.status}`,e.status)}function Ts(e,t,n){if(e.isReady())return Promise.resolve(e.isUsable());if(!e.isUsable()||t<=0||n?.aborted)return Promise.resolve(!1);return new Promise((r)=>{let i=!1,s=(o)=>{if(i)return;i=!0,clearTimeout(c),n?.removeEventListener("abort",a),r(o)},a=()=>s(!1),c=setTimeout(()=>s(!1),t);c.unref?.(),n?.addEventListener("abort",a,{once:!0}),e.ready.then(()=>s(e.isUsable()),()=>s(!1))})}async function Rs(e,t,n,r,i){let s=()=>{Q("upload",t.byteLength),r.onUploaded?.(t.byteLength)};if(!i.isUsable()){l("uploadPreconnectUsed","unusable"),i.release(),await xe(e,t,n,r);return}if(r.signal?.aborted){i.release(),await xe(e,t,n,r);return}let a=i.isReady(),c=performance.now(),o=await Ts(i,dr(),r.signal);if(l("uploadPreconnectWaitMs",Math.round((performance.now()-c)*10)/10),!o){l("uploadPreconnectUsed","timeout"),i.release(),await xe(e,t,n,r);return}try{let d=await hr(e,t,n,i,r.signal);Ls(d),l("uploadPreconnectUsed",a?"ready":"waited"),s();return}catch(d){if(l("uploadPreconnectUsed","failed"),i.release(),r.signal?.aborted)throw d}await xe(e,t,n,r)}async function xe(e,t,n,r,i){let s=Array.isArray(t)?t:void 0,a=s?xs(s):t.byteLength,c=4,o;for(let d=1;d<=4;d++){let u=s&&a>0?{settled:!1}:void 0;try{let m={method:"PUT",headers:{...n,"Content-Length":String(a)},signal:r.signal};if(s){let g=yr(s,a,u);if(m.body=g.body,g.duplex)m.duplex=g.duplex}else m.body=t;let f;try{f=await fetch(e,m)}finally{if(u&&!u.settled&&i)i.settled=!1}if(jt(f.status,!f.ok&&d<4&&ze(f.status)),f.ok){Q("upload",a),r.onUploaded?.(a),await f.arrayBuffer().catch(()=>{return});return}let h=await f.text().catch(()=>"");if(d<4&&ze(f.status)){await He(250*d),o=new K(h||`Upload failed with ${f.status}`,f.status);continue}throw new K(h||`Upload failed with ${f.status}`,f.status)}catch(m){if(o=m,r.signal?.aborted)throw m;if(d<4){await He(250*d);continue}throw m}}throw o instanceof Error?o:Error(String(o))}function Ns(e){return Buffer.from(e.toString(16).padStart(16,"0"),"ascii").toString("base64")}function mr(e,t){let n=new URL(e);for(let[r,i]of Object.entries(t))n.searchParams.set(r,i);return n.toString()}class Qt{url;blockSize;concurrency;signal;startedAt;builder;index=0;ids=[];inflight=new Set;startedBlocks=!1;totalSize=0;uploadRequestMs=0;firstUploadAt;failure;preconnected;constructor(e,t={}){this.url=e,this.blockSize=Math.max(4194304,t.blockSize??33554432),this.concurrency=Math.max(1,t.concurrency??6),this.signal=t.signal,this.startedAt=t.startedAt,this.builder=new Zt(this.blockSize,this.concurrency);try{let n=new URL(e);if(n.protocol==="https:")this.preconnected=ur(n.hostname)}catch{}if(!this.preconnected)pr(this.url)}async write(e,t={}){this.totalSize+=e.byteLength;let n=t.owned===!0,r=0;while(r<e.byteLength){let i=Math.min(e.byteLength-r,this.blockSize-this.builder.pending);if(this.builder.append(e,r,i,n),r+=i,this.builder.pending===this.blockSize)await this.flushBlock()}}async flushBlock(){let e=this.builder.take();if(!e)return;if(this.preconnected)this.preconnected.release(),this.preconnected=void 0;this.startedBlocks=!0;let t=this.index++,n=Ns(t);this.ids.push(n);let r=mr(this.url,{comp:"block",blockid:n});if(this.firstUploadAt===void 0)this.firstUploadAt=performance.now();let i=performance.now(),s={settled:!0},a;if(a=xe(r,e.parts,{"x-ms-blob-type":"BlockBlob","x-ms-version":"2023-11-03","Content-Type":"application/octet-stream"},{signal:this.signal},s).then(()=>{this.builder.release(e,s.settled)},(c)=>{throw this.builder.release(e,!1),this.failure??=c,c}).finally(()=>{this.uploadRequestMs+=performance.now()-i,this.inflight.delete(a)}),a.catch(()=>{return}),this.inflight.add(a),this.inflight.size>=this.concurrency)await Promise.race(this.inflight)}async finish(){if(!this.startedBlocks){let e=this.builder.take(),t=e?.parts??[];if(this.firstUploadAt===void 0)this.firstUploadAt=performance.now();let n=performance.now(),r=Buffer.concat(t),i=this.preconnected;this.preconnected=void 0;let s={"x-ms-blob-type":"BlockBlob","x-ms-version":"2023-11-03","Content-Type":"application/octet-stream"};try{if(i)await Rs(this.url,r,s,{signal:this.signal},i);else await xe(this.url,r,s,{signal:this.signal})}finally{if(i?.release(),e)this.builder.release(e,!0)}this.uploadRequestMs+=performance.now()-n}else{await this.flushBlock();while(this.inflight.size>0){let r=(await Promise.allSettled([...this.inflight])).find((i)=>i.status==="rejected");if(r)throw r.reason}if(this.failure!==void 0)throw this.failure;let e='<?xml version="1.0" encoding="utf-8"?><BlockList>'+this.ids.map((n)=>`<Latest>${n}</Latest>`).join("")+"</BlockList>",t=mr(this.url,{comp:"blocklist"});await xe(t,Buffer.from(e,"utf8"),{"x-ms-version":"2023-11-03","Content-Type":"application/xml"},{signal:this.signal})}if(this.preconnected)this.preconnected.release(),this.preconnected=void 0;l("uploadRequestMs",this.uploadRequestMs),l("uploadBytes",this.totalSize),l("httpRequests",ee.requests),l("httpRetries",ee.retries),l("http429",ee.status429),l("http503",ee.status503);for(let[e,t]of Object.entries(this.builder.stats()))l(e,t);if(this.startedAt!==void 0&&this.firstUploadAt!==void 0)l("firstUploadMs",this.firstUploadAt-this.startedAt);return{size:this.totalSize}}}class en{url;chunkSize;concurrency;token;signal;builder;offset=0;inflight=new Set;totalSize=0;uploadRequestMs=0;failure;constructor(e,t={}){this.url=e,this.chunkSize=Math.max(1,t.uploadChunkSize??t.blockSize??33554432),this.concurrency=Math.max(1,t.concurrency??4),this.token=t.token,this.signal=t.signal,this.builder=new Zt(this.chunkSize,this.concurrency),pr(this.url)}async write(e,t={}){this.totalSize+=e.byteLength;let n=t.owned===!0,r=0;while(r<e.byteLength){let i=Math.min(e.byteLength-r,this.chunkSize-this.builder.pending);if(this.builder.append(e,r,i,n),r+=i,this.builder.pending===this.chunkSize)await this.flush()}}async flush(){let e=this.builder.take();if(!e)return;let t=e.size,n=this.offset,r=n+t-1;this.offset+=t;let i={"Content-Type":"application/octet-stream","Content-Range":`bytes ${n}-${r}/*`,"Content-Length":String(t)};if(this.token)i.Authorization=`Bearer ${this.token}`;let s={settled:!0},a;if(a=(async()=>{let c=performance.now(),o;for(let d=1;d<=3;d++){let u={settled:!1},m=yr(e.parts,t,u),f={method:"PATCH",headers:{...i,"User-Agent":ot},body:m.body,signal:this.signal};if(m.duplex)f.duplex=m.duplex;let h;try{h=await fetch(this.url,f)}catch(k){if(!u.settled)s.settled=!1;if(o=k,this.signal?.aborted)throw k;if(d===3)throw k;await He(250*d);continue}if(!u.settled)s.settled=!1;if(h.ok){Q("upload",t),await h.arrayBuffer().catch(()=>{return}),this.uploadRequestMs+=performance.now()-c;return}let g=await h.text().catch(()=>"");if(o=new K(g||`Cache service responded with ${h.status} during upload chunk`,h.status),this.signal?.aborted)throw o;if(!ze(h.status)||d===3)throw o;await He(250*d)}throw o instanceof Error?o:Error(String(o))})().then(()=>{this.builder.release(e,s.settled)},(c)=>{throw this.builder.release(e,!1),this.failure??=c,c}).finally(()=>{this.inflight.delete(a)}),a.catch(()=>{return}),this.inflight.add(a),this.inflight.size>=this.concurrency)await Promise.race(this.inflight)}async finish(){await this.flush();while(this.inflight.size>0){let t=(await Promise.allSettled([...this.inflight])).find((n)=>n.status==="rejected");if(t)throw t.reason}if(this.failure!==void 0)throw this.failure;l("uploadRequestMs",this.uploadRequestMs),l("uploadBytes",this.totalSize),l("httpRequests",ee.requests),l("httpRetries",ee.retries),l("http429",ee.status429),l("http503",ee.status503);for(let[e,t]of Object.entries(this.builder.stats()))l(e,t);return{size:this.totalSize}}}function tn(e){let t=st();if(!t)throw Error("Cache Service Url not found, unable to restore cache.");return gr(t,`_apis/artifactcache/${e}`)}var kr="application/json;api-version=6.0-preview.1";async function br(e,t,n,r,i){let s=kt(t,n,r),a={key:e,version:s};if(i!==void 0)a.cacheSize=i;let c;try{c=await et(tn("caches"),{method:"POST",headers:{"Content-Type":"application/json",Accept:kr},body:JSON.stringify(a)},{token:ve(),attempts:2})}catch(o){if(o instanceof K&&o.message.includes(_n))throw new ge(`Unable to reserve cache with key ${e}. More details: ${o.message}`);if(o instanceof K&&o.statusCode===400)throw new Z(o.message);if(o instanceof K&&o.statusCode!==void 0)throw new Z(`Unable to reserve cache with key ${e}, another job may be creating this cache.`);throw o}if(!c.body.cacheId)throw new Z(`Unable to reserve cache with key ${e}, another job may be creating this cache. More details: ${c.body.message??""}`);return{cacheId:c.body.cacheId,version:s}}async function Er(e,t){let n=await et(tn(`caches/${e}`),{method:"POST",headers:{"Content-Type":"application/json",Accept:kr},body:JSON.stringify({size:t})},{token:ve(),attempts:2});if(n.status<200||n.status>=300)throw Error(`Cache service responded with ${n.status} during commit cache.`)}function vr(e){return tn(`caches/${e}`)}re();ie();de();function Os(e){let t=st();if(!t)throw Error("Cache Service Url not found, unable to restore cache.");return new URL(`/twirp/${En}/${e}`,t).href}async function Sr(e,t){return(await et(Os(e),{method:"POST",headers:{"Content-Type":"application/json",Accept:"application/json"},body:JSON.stringify(t)},{token:ve(),attempts:5,delayMs:3e3})).body}async function _r(e,t,n,r){let i=kt(t,n,r),s;try{s=await Sr("CreateCacheEntry",{key:e,version:i})}catch(a){let c=a.message??"";if(c.includes("cache write denied:"))throw new ge(`Unable to reserve cache with key ${e}. More details: ${c}`);if(a instanceof K)throw new Z(`Unable to reserve cache with key ${e}, another job may be creating this cache.`);throw new Z(`Unable to reserve cache with key ${e}.`)}if(!s.ok){let a=s.message??"";if(a.startsWith("cache write denied:"))throw new ge(`Unable to reserve cache with key ${e}. More details: ${a}`);if(a)oe(`Cache reservation failed: ${a}`);throw new Z(`Unable to reserve cache with key ${e}, another job may be creating this cache.`)}if(!s.signed_upload_url)throw new Z(`Unable to reserve cache with key ${e}.`);return xt(s.signed_upload_url),{uploadUrl:s.signed_upload_url,version:i}}async function Cr(e,t,n){let r=await Sr("FinalizeCacheEntryUpload",{key:e,version:t,size_bytes:String(n)});if(!r.ok){if(r.message)throw new Ye(r.message);throw Error(`Unable to finalize cache with key ${e}, another job may be finalizing this cache.`)}let i=parseInt(r.entry_id??"0",10);return Number.isFinite(i)?i:0}re();ie();j();var Fs=1048576,wc=256*Fs;de();re();ie();j();yt();Oe();var he=1048576;function Bs(e){if(!e||e.length===0)throw new ue("Path Validation Error: At least one directory or file path is required")}function Ds(e){if(e.length>512)throw new ue(`Key Validation Error: ${e} cannot be larger than 512 characters.`);if(!/^[^,]*$/.test(e))throw new ue(`Key Validation Error: ${e} cannot contain commas.`)}function Is(e){let t=Number(process.env.CACHE_UPLOAD_CHUNK_SIZE),n=e;if(Number.isFinite(t)&&t>0)n=Math.min(128*he,t*he);return Math.max(1,n??32*he)}function xr(){let e=Number(process.env.CACHE_UPLOAD_CONCURRENCY);if(Number.isFinite(e)&&e>0)return Math.min(32,Math.floor(e));return 8}async function Lr(e,t,n={},r=!1){try{return await Us(e,t,n,r)}finally{vt()}}async function Us(e,t,n,r){ne("save.setup"),Bs(e),Ds(t);let i=at();if(!wn(i))return te(`Cache save skipped: the effective cache-mode '${i}' does not permit writes.`),J(`Skipped save for paths [${e.join(", ")}] with key '${t}'.`),-1;let s=Ge();J(`Cache service version: ${s}`);let a=Yt(),c=ft();q("save.setup"),ne("save.resolve");let o=await Pn(e,c);if(q("save.resolve"),J("Cache Paths:"),J(JSON.stringify(o.names)),o.roots.length===0)throw Error("Path Validation Error: Path(s) specified in the action for caching do(es) not exist, hence no cache is being saved.");let d=performance.now(),u=-1,m={entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0};if(s==="v2"){let f=parseInt(process.env.FAST_CACHE_UPLOAD_BLOCK_SIZE??String(4*he),10),h=Math.max(4*he,Number.isFinite(f)?f:4*he),g=!1;try{g=Zn(o.roots,Math.floor(h*.9))}catch{g=!1}if(l("uploadPreconnectEligible",g),g)lr();ne("save.reserve");let k=_r(t,e,a,r),_=k.then((R)=>(q("save.reserve"),new Qt(R.uploadUrl,{blockSize:h,concurrency:xr(),startedAt:d}))),p=await Ar(o.roots,c,a,_,(R)=>{m=R}),w=await k;ne("save.finalize"),u=await Cr(t,w.version,p.size),q("save.finalize"),te(`Cache Size: ~${Math.round(p.size/he)} MB (${p.size} B)`)}else{ne("save.reserve");let f=await br(t,e,a,r);q("save.reserve");let h=new en(vr(f.cacheId),{token:ve(),uploadChunkSize:Is(n.uploadChunkSize),concurrency:xr()}),g=await Ar(o.roots,c,a,h,(k)=>{m=k});ne("save.commit"),await Er(f.cacheId,g.size),q("save.commit"),te(`Cache Size: ~${Math.round(g.size/he)} MB (${g.size} B)`),te("Cache saved successfully"),u=f.cacheId}return l("cacheId",u),l("compression",a),l("tarEntries",m.entries),l("tarFiles",m.files),l("tarSymlinks",m.symlinks),l("tarHardlinks",m.hardlinks),l("saveWallMs",performance.now()-d),u}async function Ar(e,t,n,r,i){let s={workspace:t,roots:e,onEntry:At()?(()=>{let f=0;return()=>{if(++f%1e4===0)J(`Packing ${f} entries so far`)}})():void 0,onFileBytes:(f)=>Q("archive.read",f),onStats:i},a;if(r instanceof Promise)r.catch(()=>{return});let c=n==="gzip"?null:je(s),o=rr(s,n,c),d=o??Rn(Qn(s,c),n,(f)=>Q("archive.uncompressed",f)),u=o||n==="gzip"?d:async function*(){let f=d[Symbol.asyncIterator](),h=!1;try{let g=await f.next();if(h=g.done===!0,yield Gt,!g.done){yield g.value;for(;;){let k=await f.next();if(k.done){h=!0;break}yield k.value}}}finally{if(!h)await f.return?.().catch(()=>{return})}}();ne("save.upload");let m=0;try{for await(let f of u){if(a??=await r,m+=f.byteLength,m>bn)throw Error(`Cache size of ~${Math.round(m/he)} MB (${m} B) is over the 10GB limit, not saving cache.`);await a.write(f,{owned:!0})}return await(a??await r).finish()}finally{if(q("save.upload",{bytes:m}),m>0)l("uploadedBytes",m)}}ie();var Ws="path",zs="key";var Hs="upload-chunk-size",$s="enableCrossOsArchive";var Ks="cache-primary-key",Vs="cache-matched-key",Rr="CACHE_KEY",Nr="CACHE_RESULT",Gs="GITHUB_REF";class nn{saveState(e,t){ln(e,t)}getState(e){return un(e)}}class rn{saveState(e,t){if(e===Rr)Ct(Ks,t);else if(e===Nr&&t)Ct(Vs,t)}getState(){return""}}function Ys(e,t){let n=[];for(let r of Ke(e,t).split(`
`)){let i=r.startsWith("!")?"!"+r.slice(1).trim():r.trim();if(i)n.push(i)}return n}function qs(e){return Ke(e).toLowerCase()==="true"}function Js(e,t){return t.localeCompare(e,void 0,{sensitivity:"accent"})===0}function Xs(){if(process.env[Gs])return!0;return oe("Caching requires a branch or tag ref."),!1}function js(e){let n=e?.message??String(e);if(e instanceof ge)oe(`Failed to save cache: ${n}`);else if(e instanceof Z)te(`Cache save was not reserved: ${n}`);else if(e instanceof Ye)oe(`Failed to finalize cache: ${n}`);else if(e instanceof K&&(e.statusCode??0)>=500)Lt(`Failed to save cache: ${n}`);else oe(`Failed to save cache: ${n}`)}var Tr=(e)=>{oe(`Uncaught exception during cache save: ${e?.message??String(e)}`)};function Zs(){if(!process.listeners("uncaughtException").includes(Tr))process.on("uncaughtException",Tr)}async function Or(e,t={}){Zs();try{return await Qs(e,t)}catch(n){return js(n),-1}}async function Qs(e,t){let n=t.isCacheFeatureAvailable??yn,r=t.saveCache??Lr;if(ne("save.lifecycle"),!await n()){q("save.lifecycle"),oe("Cache service is not available. Skipping save.");return}if(!Xs()){q("save.lifecycle");return}let i=e.getState(Rr)||Ke(zs);if(!i){q("save.lifecycle"),te("No cache key was found. Skipping save.");return}let s=e.getState(Nr);if(s&&Js(i,s)){q("save.lifecycle"),te(`Cache hit occurred on the primary key ${i}. Not saving cache.`);return}let a=Ys(Ws,{required:!0}),c=qs($s),o=dn(Hs);q("save.lifecycle");let d=await r(a,i,{uploadChunkSize:o},c);if(d!==-1)te(`Cache saved successfully (id ${d}).`);return d}var na=process.env.FAST_CACHE_STARTUP_TRACE==="1",sn=(e)=>{if(na)process.stderr.write(`[startup] cli ${e} t=${process.uptime().toFixed(3)}s
`)};sn("entry");async function ra(){let e=process.argv.indexOf("--write-fragment");if(e>=0){let i=process.argv[e+1],s=process.argv[e+2],a=process.argv.slice(e+3);await Promise.resolve().then(() => Pr());await Mr(i,s,a);return}let t=process.argv[1];process.env.FAST_CACHE_FRAGMENT_SCRIPT=t&&/\.[cm]?[jt]s$/.test(t)?t:"",process.env.FAST_CACHE_FRAGMENT_READY="1";let n=process.argv[2]??process.env.FAST_CACHE_MODE??"save";if(n!=="save"&&n!=="save-only")throw Error(`Unknown cache action mode: ${n}`);sn("before runMain"),pn();let r=0;try{await Or(n==="save-only"?new rn:new nn)}finally{vt(),gn(),r=fn()?1:0}sn("after runMain"),process.exit(r)}ra().catch((e)=>{console.error(e),process.exit(1)});
