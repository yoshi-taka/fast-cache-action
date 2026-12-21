var ue=(e,t,r)=>()=>{if(e)try{t=e(e=0)}catch(n){r=[n]}if(r)throw r[0];return t};import{appendFileSync as yr}from"node:fs";import{randomUUID as ri}from"node:crypto";function ii(e){return`INPUT_${e.replace(/ /g,"_").toUpperCase()}`}function Be(e){return e.replace(/%/g,"%25").replace(/\r/g,"%0D").replace(/\n/g,"%0A")}function wr(e){return Be(e).replace(/:/g,"%3A").replace(/,/g,"%2C")}function br(e,t,r){if(!e)return!1;if(r.includes(`
`)||r.includes("\r")){let n=`ghadelimiter_${ri()}`;yr(e,`${t}<<${n}
${r}
${n}
`,"utf8")}else yr(e,`${t}=${r}
`,"utf8");return!0}function Ve(e,t){let r=process.env[ii(e)]??"";if(t?.trimWhitespace!==!1)r=r.trim();if(t?.required&&!r)throw Error(`Input required and not supplied: ${e}`);return r}function kr(e){let t=parseInt(Ve(e),10);return isNaN(t)||t<0?void 0:t}function Mt(e,t){if(!br(process.env.GITHUB_OUTPUT,e,t))process.stdout.write(`::set-output name=${wr(e)}::${Be(t)}
`)}function vr(e,t){if(!br(process.env.GITHUB_STATE,e,t))process.stdout.write(`::save-state name=${wr(e)}::${Be(t)}
`)}function Er(e){return process.env[`STATE_${e}`]??""}function Rt(e){if(e)process.stdout.write(`::add-mask::${Be(e)}
`)}function Nt(){return process.env.RUNNER_DEBUG==="1"}function oe(e){process.stdout.write(`${e}
`)}function re(e){if(Nt())process.stdout.write(`${e}
`)}function fe(e){process.stdout.write(`::warning::${Be(e)}
`)}function Ot(e){process.stdout.write(`::error::${Be(e)}
`)}function Sr(){return ni}var ni=!1;var ye=()=>{};import{appendFileSync as si}from"node:fs";function ot(){try{return process.memoryUsage.rss()}catch{return 0}}function he(){return xe}function Ar(){if(!xe)return;Cr=performance.now(),_r=process.cpuUsage(),_e=ot(),at.clear(),Ft.length=0;for(let e of Object.keys(Ae))delete Ae[e];Ke??=setInterval(()=>{let e=ot();if(e>_e)_e=e},50),Ke.unref?.()}function ie(e){if(!xe)return;at.set(e,performance.now())}function J(e,t){if(!xe)return;let r=at.get(e);if(r===void 0)return;at.delete(e);let n=performance.now();if(Ft.push({name:e,startMs:r,endMs:n,bytes:t?.bytes,meta:t?.meta}),t?.bytes!==void 0)Ae[e]=(Ae[e]??0)+t.bytes;if(t?.meta)Object.assign(st,t.meta)}function Z(e,t){if(xe)Ae[e]=(Ae[e]??0)+t}function l(e,t){if(xe)st[e]=t}function xr(){if(!xe)return;let e=ot();if(e>_e)_e=e;let t=process.cpuUsage(_r),r=performance.now()-Cr;try{let a=process.memoryUsage();st.memoryEnd={heapUsed:a.heapUsed,heapTotal:a.heapTotal,external:a.external,arrayBuffers:a.arrayBuffers,rss:a.rss}}catch{}let n={};for(let a of Ft){let o=(a.endMs??performance.now())-a.startMs;n[a.name]=(n[a.name]??0)+o}let i={wallMs:r,cpuUserMs:t.user/1e3,cpuSystemMs:t.system/1e3,peakRssBytes:_e,spans:n,bytes:{...Ae},meta:{...st}};if(Ke)clearInterval(Ke),Ke=void 0;let s=process.env.FAST_CACHE_METRICS_FILE;if(s)si(s,`${JSON.stringify(i)}
`,"utf8");re(`[metrics] wall=${r.toFixed(1)}ms cpu=${(i.cpuUserMs+i.cpuSystemMs).toFixed(1)}ms rss=${Math.round(_e/1048576)}MiB`);for(let[a,o]of Object.entries(n).sort((c,d)=>d[1]-c[1]))re(`[metrics] ${a}=${o.toFixed(1)}ms`);return i}var xe,Ft,Ae,st,at,Cr,_r,_e,Ke;var Q=ue(()=>{ye();xe=!!process.env.FAST_CACHE_METRICS_FILE||process.env.FAST_CACHE_METRICS==="1"||process.env.RUNNER_DEBUG==="1",Ft=[],Ae={},st={},at=new Map,Cr=performance.now(),_r=process.cpuUsage(),_e=ot()});var Mr="1.0",Rr=10737418240,Nr="github.actions.results.api.v1.CacheService",lt="@actions/cache-6.2.0",Or=2,Fr=5e3,Pr="cache write denied:";var se=()=>{};var we,ne,Ee,Je,K;var de=ue(()=>{we=class we extends Error{name="ValidationError"};ne=class ne extends Error{name="ReserveCacheError"};Ee=class Ee extends ne{name="CacheWriteDeniedError"};Je=class Je extends Error{name="FinalizeCacheError"};K=class K extends Error{name="HttpError";statusCode;constructor(e,t){super(e),this.statusCode=t}}});import{constants as Pt,createGunzip as Qa,createGzip as ci,createZstdCompress as Br,createZstdDecompress as eo,zstdCompressSync as di}from"node:zlib";import{Transform as li}from"node:stream";import{spawn as ui,spawnSync as fi}from"node:child_process";import{availableParallelism as Dr,cpus as hi}from"node:os";function Ir(e,t){if(e==="gzip")return ci({level:yi(t)});let r=process.env.FAST_CACHE_ZSTD_WORKERS,n=r!==void 0?Math.max(0,parseInt(r,10)||0):0,i=process.env.FAST_CACHE_ZSTD_JOB_SIZE,s=i!==void 0?Math.max(0,parseInt(i,10)||0):0,a={level:t??3};if(n>0){let o={[Pt.ZSTD_c_nbWorkers]:n};if(s>0)o[Pt.ZSTD_c_jobSize]=s;a.params=o}try{return Br(a)}catch{return Br({level:t??3})}}function mi(){if(process.env.FAST_CACHE_ZSTD_PROCESS==="0")return!1;if(typeof Bun<"u"&&typeof Bun.which==="function")return Bun.which("zstd")!==null;try{return fi("zstd",["--version"],{stdio:"ignore",timeout:5e3}).status===0}catch{return!1}}function Dt(e){Bt=e&&e.enabled?e:null}function It(){let e=process.env.FAST_CACHE_ZSTD_LEVEL;if(e!==void 0){let t=parseInt(e,10);if(Number.isFinite(t))return Math.max(1,Math.min(22,t))}return Bt?.level??3}function pi(){let e=typeof Dr==="function"?Dr():hi().length;if(process.platform==="darwin")return"0";return e>=3?String(e-1):"0"}function gi(){let e=process.env.FAST_CACHE_ZSTD_LONG;if(e===void 0||e==="")return[];let t=Number(e);if(!Number.isFinite(t)||t<=0||t>31)return[];return[`--long=${Math.floor(t)}`]}function Ut(e,t={}){if(e==="gzip"||!mi())return null;let r=t.level??It(),n=t.threads??process.env.FAST_CACHE_ZSTD_THREADS;if(n===void 0)n=Bt?.threads==="all"?"0":pi();return["-q",`-${r}`,`-T${n}`,...gi()]}function ut(e,t={}){let r=Ut(e,t);if(r)return new Ur(r);let n=t.level??It();return Ir(e,e==="gzip"?void 0:n)}function yi(e){if(e===void 0)return 6;return Math.max(0,Math.min(9,e))}function Wt(e){return new Promise((t,r)=>{let n=!1,i=()=>{e.off("drain",a),e.off("error",o)},s=(c)=>{if(n)return;if(n=!0,i(),c)r(c);else t()},a=()=>s(),o=(c)=>s(c);if(e.once("drain",a),e.once("error",o),!e.writableNeedDrain){s();return}queueMicrotask(()=>{if(!e.writableNeedDrain)s()})})}async function*Wr(e,t,r){if(t==="gzip"){yield*Te(e,t,r,ut);return}let n=e[Symbol.asyncIterator](),i=[],s=0,a=!1,o=!1;try{while(s<wi){let d=await n.next();if(d.done){a=!0;break}i.push(d.value),s+=d.value.byteLength}if(a){o=!0;let d=Buffer.concat(i);i.length=0;let u=di(d,{params:{[Pt.ZSTD_c_compressionLevel]:It()}});if(r?.(d.byteLength),u.byteLength>0)yield u;return}async function*c(){for(let d=0;d<i.length;d++)yield i[d];i.length=0;for(;;){let d=await n.next();if(d.done){o=!0;return}yield d.value}}yield*Te(c(),t,r,ut)}finally{if(!o)await n.return?.().catch(()=>{return})}}async function*Te(e,t,r,n=Ir){let i=n(t),s=67108864,a=[],o=0,c=!1,d,u,m=!1,p=!1,f;i.on("data",(h)=>{if(a.push(h),o+=h.byteLength,o>=67108864)c=!0;u?.()}),i.on("error",(h)=>{f=h,m=!0,c=!1,d?.(),d=void 0,u?.()}),i.on("end",()=>{if(!p&&!f)f=Error("compression stream ended before the input was fully written");m=!0,c=!1,d?.(),d=void 0,u?.()});let g=0,b=0,v=(async()=>{try{let h=e[Symbol.asyncIterator]();while(!0){let w=performance.now(),P=await h.next();if(g+=performance.now()-w,P.done)break;let A=P.value;r?.(A.byteLength);while(c)await new Promise((M)=>{d=M});let O=performance.now();if(!i.write(A))await Wt(i);b+=performance.now()-O}p=!0,i.end(),l("compressSourceWaitMs",g),l("compressWriteMs",b)}catch(h){i.destroy(h)}})();try{while(!0){while(a.length){let h=a.shift();if(o-=h.byteLength,c&&o<=33554432){c=!1;let w=d;d=void 0,w?.()}yield h}if(m)break;await new Promise((h)=>{u=h})}if(await v,f)throw f}finally{if(c=!1,d?.(),d=void 0,!m)i.destroy();await v.catch(()=>{return})}}var Ur,Bt=null,wi=3145728;var Me=ue(()=>{se();Q();Ur=class Ur extends li{child;constructor(e){super(),this.child=ui("zstd",e,{stdio:["pipe","pipe","ignore"]}),this.child.stdout.on("data",(t)=>{if(!this.push(t))this.child.stdout.pause()}),this.child.on("error",(t)=>this.destroy(t)),this.child.stdin.on("error",(t)=>this.destroy(t))}_read(){this.child.stdout?.resume()}_transform(e,t,r){if(this.child.stdin.write(e))r();else this.child.stdin.once("drain",()=>r())}_flush(e){this.child.stdin.end(),this.child.stdout.once("end",()=>e())}_destroy(e,t){try{this.child.kill("SIGTERM")}catch{}t(e)}}});function ft(e,t,r,n){if(n.length===0)return;e.write(n,t,r,"utf8")}function Re(e,t,r,n){let i=8**(r-1)-1,s=n;if(s<0)s=0;else if(s>i)s=i;if(Number.isSafeInteger(s)){let o=s;for(let c=t+r-2;c>=t;c--)e[c]=48+o%8,o=Math.floor(o/8);e[t+r-1]=0;return}let a=s.toString(8).padStart(r-1,"0");e.write(a,t,r-1,"ascii"),e[t+r-1]=0}function ki(e){let t=0;for(let r=0;r<148;r+=4)t+=e[r]+e[r+1]+e[r+2]+e[r+3];t+=256;for(let r=156;r<j;r+=4)t+=e[r]+e[r+1]+e[r+2]+e[r+3];return t}function vi(e){let t=ki(e);for(let r=153;r>=148;r--)e[r]=48+t%8,t=Math.floor(t/8);e[154]=0,e[155]=32}function zt(e,t){ft(t,0,100,e.name),Re(t,100,8,e.mode&4095),Re(t,108,8,e.uid),Re(t,116,8,e.gid),Re(t,124,12,e.size),Re(t,136,12,Math.max(0,Math.floor(e.mtime))),t[156]=Ei(e.type),ft(t,157,100,e.linkname),t.write("ustar",257,6,"ascii"),t[263]=48,t[264]=48,ft(t,265,32,e.uname),ft(t,297,32,e.gname),Re(t,329,8,e.devmajor),Re(t,337,8,e.devminor),vi(t)}function ht(e){let t=Buffer.alloc(j);return zt(e,t),t}function Ei(e){switch(e){case"file":return 48;case"hardlink":return 49;case"symlink":return 50;case"char":return 51;case"block":return 52;case"dir":return 53;case"fifo":return 54;case"pax":return 120;case"globalPax":return 103;case"longname":return 76;case"longlink":return 75}}function De(e,t){let r=Buffer.byteLength(e)+Buffer.byteLength(t)+3;while(!0){let n=Buffer.byteLength(String(r))+Buffer.byteLength(e)+Buffer.byteLength(t)+3;if(n===r)break;r=n}return Buffer.from(`${r} ${e}=${t}
`,"utf8")}function Ht(e){return Buffer.byteLength(e.name)>100||Buffer.byteLength(e.linkname)>100||e.size>8589934591||e.mtime<0||e.mtime>8589934591||e.uid>2097151||e.gid>2097151}function Ie(e,t={}){if(!Ht(e))return{preamble:[],header:ht(e)};let r=[];if(Buffer.byteLength(e.name)>100)r.push(De("path",e.name));if(e.linkname.length>0&&Buffer.byteLength(e.linkname)>100)r.push(De("linkpath",e.linkname));if(e.size>8589934591)r.push(De("size",String(e.size)));if(e.mtime<0||e.mtime>8589934591)r.push(De("mtime",String(e.mtime)));if(e.uid>2097151)r.push(De("uid",String(e.uid)));if(e.gid>2097151)r.push(De("gid",String(e.gid)));if(r.length===0)return{preamble:[],header:ht(e)};let n={...e},i=[];if(r.length>0){let s=Buffer.concat(r),o={name:`PaxHeaders/${(t.paxPrefix??"entry").slice(0,80)}`,mode:420,uid:e.uid,gid:e.gid,size:s.length,mtime:e.mtime,type:"pax",linkname:"",uname:e.uname,gname:e.gname,devmajor:0,devminor:0};i.push(ht(o),s);let c=s.length%j;if(c)i.push(Buffer.alloc(j-c));if(n.name=e.name.slice(0,100),n.linkname=e.linkname.slice(0,100),n.size>8589934591)n.size=0;if(n.mtime<0)n.mtime=0;if(n.uid>2097151)n.uid=0;if(n.gid>2097151)n.gid=0}return{preamble:i,header:ht(n)}}var j=512,oo,co,Ue;var mt=ue(()=>{de();oo=20*j,co=Buffer.alloc(j);Ue=Buffer.alloc(j*2)});var Vr=`// Native directory walker for the save path.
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
`;var Gr=()=>{};import{mkdtempSync as Di,opendirSync as Ii,rmSync as Ui,writeFileSync as Wi}from"node:fs";import{createRequire as zi}from"node:module";import{tmpdir as Hi}from"node:os";import{join as Vt}from"node:path";function Yi(){if(typeof Bun>"u")return!1;if(process.env.FAST_CACHE_NATIVE_WALK==="0")return!1;if(process.platform==="linux"&&(process.arch==="x64"||process.arch==="arm64"))return!0;return process.env.FAST_CACHE_NATIVE_WALK==="1"}function Gi(e){if(process.env.FAST_CACHE_NATIVE_WALK==="1")return!0;let t=0,r=[...e];while(r.length>0){let n=r.pop(),i;try{i=Ii(n)}catch{continue}try{for(;;){let s=i.readSync();if(!s)break;if(t++,t>qr)return!0;if(s.isDirectory())r.push(Vt(n,s.name))}}catch{}finally{try{i.closeSync()}catch{}}}return t>qr}function jr(e){if(!Yi())return;if(e&&e.length>0&&!Gi(e))return;if(Xe!==void 0)return Xe??void 0;let t;try{let{cc:r}=$i("bun:ffi");t=Di(Vt(Hi(),"fast-cache-"));let n=Vt(t,"walk.c");Wi(n,Vr,{flag:"wx"});let i=r({source:n,symbols:Vi});return Xe=Ki(i),Xe}catch{Xe=null;return}finally{if(t)Ui(t,{recursive:!0,force:!0})}}function Ki(e){return{symbols:{walkOpen:(t,r,n,i)=>{let s=e.symbols.walkOpen(Buffer.from(`${t}\x00`),(r?1:0)|(n?2:0)|(i?4:0));return s},walkWorkspace:(t,r)=>e.symbols.walkWorkspace(t,Buffer.from(`${r}\x00`)),walkNext:e.symbols.walkNext,walkClose:e.symbols.walkClose,walkCounter:(t,r)=>Number(e.symbols.walkCounter(t,r))}}}function Kt(e,t){let r=[],n=new DataView(e.buffer,e.byteOffset,t),i=0;while(i+Kr<=t){let s=n.getUint8(i),a=n.getUint8(i+2),o=n.getUint32(i+4,!0),c=n.getUint32(i+8,!0),d=n.getUint32(i+12,!0),u=n.getUint32(i+16,!0),m=n.getUint32(i+20,!0),p=n.getUint32(i+24,!0),f=n.getUint32(i+32,!0)*4294967296+n.getUint32(i+28,!0),g=n.getUint32(i+40,!0)*4294967296+n.getUint32(i+36,!0),b=n.getUint32(i+48,!0)*4294967296+n.getUint32(i+44,!0),v=n.getInt32(i+56,!0)*4294967296+n.getUint32(i+52,!0),h=i+Kr,w=h+o+1,P=w+p+1;if(P>t)throw Error("Truncated native walk record");let A=e.toString("utf8",h,h+o),O=p?e.toString("utf8",w,w+p):"";r.push({path:A,kind:qi(s),mode:c,uid:d,gid:u,nlink:m,size:f,ino:g,dev:b,mtime:v,linkname:O,reason:a,errno:s===255?c:0}),i=P}return r}function qi(e){switch(e){case 0:return"dir";case 1:return"file";case 2:return"symlink";case 3:return"other";case 255:return"error";default:throw Error(`Unknown native walk record kind ${e}`)}}var $i,Kr=64,Jr,Xe,qr=2048,Vi;var Xr=ue(()=>{Gr();$i=zi(import.meta.url),Jr={getdentsNs:0,statNs:1,sortNs:2,pathNs:3,openNs:4,readlinkNs:5,getdentsCalls:6,statCalls:7,openCalls:8,closeCalls:9,readlinkCalls:10,records:11,readNs:12,readWaitNs:13,readCalls:14,readBytes:15,encodeNs:16,summaryEntries:17,summaryFiles:18,summaryDirs:19,summarySymlinks:20,summaryHardlinks:21,summaryBytes:22,fstatNs:23,fstatCalls:24,pax:25,paxBytes:26};Vi={walkOpen:{args:["ptr","i32"],returns:"i32"},walkWorkspace:{args:["i32","ptr"],returns:"void"},walkNext:{args:["i32","ptr","i32"],returns:"i32"},walkClose:{args:["i32"],returns:"void"},walkCounter:{args:["i32","i32"],returns:"u64"}}});import{closeSync as Jt,constants as Zr,createReadStream as tn,lstatSync as We,mkdtempSync as Ji,openSync as jt,opendirSync as ji,readFileSync as rn,readdirSync as Qe,readlinkSync as nn,readSync as Xi,rmSync as Qr}from"node:fs";import{spawn as Zi}from"node:child_process";import{cpus as Qi,tmpdir as es}from"node:os";import{open as ts}from"node:fs/promises";import*as Y from"node:path";class sn{depth;items=[];getters=[];putters=[];closed=!1;error;constructor(e){this.depth=e}async push(e){if(this.closed)throw this.error??Error("queue closed");if(this.getters.length>0){this.getters.shift()(e);return}if(this.items.length<this.depth){this.items.push(e);return}await new Promise((t,r)=>{this.putters.push({item:e,resolve:t,reject:r})})}shift(){if(this.items.length>0){let e=this.items.shift(),t=this.putters.shift();if(t)this.items.push(t.item),t.resolve();return Promise.resolve(e)}if(this.closed)return this.error?Promise.reject(this.error):Promise.resolve(void 0);return new Promise((e)=>this.getters.push(e))}close(e){if(this.closed)return;this.closed=!0,this.error=e;for(let t of this.getters.splice(0))t(void 0);for(let t of this.putters.splice(0))t.reject(e??Error("queue closed"))}}function ze(e,t){if(Y.sep==="/"&&e.startsWith(t)&&e[t.length]==="/")return e.slice(t.length+1);let r=Y.relative(t,e),n=r===""?".":r;if(n.startsWith(`..${Y.sep}`)||n==="..")n=e;return n.split(Y.sep).join("/")}function be(e){return Math.floor(e.mtimeMs/1e3)}function os(e){return(e&Xt)===is}function qt(e){return(e&Xt)===ss}function cs(e){return(e&Xt)===as}function Ze(e,t){let r=-e,n=ds[r]??"EWALK",i=Error(`Cannot access ${t}: ${n} (errno ${r})`);return i.code=n,i.errno=r,i.path=t,i}function en(e){let t=jt(e,yt);try{return rn(t)}finally{Jt(t)}}async function ls(e){let t=await ts(e,yt);try{return new Uint8Array(await t.readFile())}finally{await t.close()}}function an(e){let t=jt(e,yt);try{return tn(e,{fd:t,autoClose:!0,highWaterMark:262144})}catch(r){throw Jt(t),r}}async function*on(e,t=262144){let r=Buffer.allocUnsafe(t),n=0;for await(let i of e){if(n===0&&i.byteLength>=t){yield i;continue}let s=0;while(s<i.byteLength){let a=Math.min(i.byteLength-s,t-n);if(r.set(i.subarray(s,s+a),n),n+=a,s+=a,n===t)yield r,r=Buffer.allocUnsafe(t),n=0}}if(n>0)yield r.subarray(0,n)}async function*us(e){yield*on(ms(e))}function cn(){let e=process.env.FAST_CACHE_SYNC_READ;return e===void 0||e==="auto"?process.platform==="linux":e==="1"}function fs(e,t){let r=0,n=[...e];while(n.length>0){let i=n.pop(),s;try{s=ji(i)}catch{continue}try{for(;;){let a=s.readSync();if(!a)break;if(r++,r>t)return!1;if(a.isDirectory())n.push(Y.join(i,a.name))}}catch{}finally{try{s.closeSync()}catch{}}}return!0}function wt(e){if(e.linkedFilesOnly||e.reemitParentDirs)return gt(e);if(!cn()&&process.platform==="darwin"&&(process.env.FAST_CACHE_SYNC_READ===void 0||process.env.FAST_CACHE_SYNC_READ==="auto")&&fs(e.roots,1024))return gt(e);return us(e)}function hs(e){return process.env.FAST_CACHE_NATIVE_ENCODE!=="0"&&!e.onEntry&&!e.linkedFilesOnly&&(!e.deferLinkedPath||e.disjointRoots===!0)&&!e.reemitParentDirs&&(e.roots.length===1||e.disjointRoots===!0)}async function*gt(e){let{workspace:t,roots:r,signal:n}=e,i=new Set,s=new Set,a=new Map,o={entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0},c=Math.max(0,parseInt(process.env.FAST_CACHE_GC_EVERY??"0",10)),d=0,u=he(),m=0,p=0,f=Math.max(0,parseInt(process.env.FAST_CACHE_SAVE_GC??"0",10))*1024*1024,g=0;function b(x){if(f<=0)return;if(g+=x,g>=f)g=0,globalThis.Bun?.gc?.(!0)}let v=262144,h=Buffer.alloc(v),w=0;function P(){let x=h.subarray(0,w);return b(x.length),h=Buffer.alloc(v),w=0,x}function*A(x){let y=Ie(x,{paxPrefix:Y.basename(x.name)||"entry"});for(let _ of[...y.preamble,y.header]){if(w&&w+_.length>v)yield P();if(_.length>v)yield _;else h.set(_,w),w+=_.length}}let O;function*M(x){if(!e.reemitParentDirs)return;let y=Y.dirname(x);if(y===O)return;O=y;let _;try{_=We(y)}catch{return}if(!_.isDirectory())return;let D=ze(y,t),k={name:D.endsWith("/")?D:`${D}/`,mode:_.mode&4095,uid:_.uid,gid:_.gid,size:0,mtime:be(_),type:"dir",linkname:"",uname:"",gname:"",devmajor:0,devminor:0};o.entries++,o.directories++,e.onEntry?.(k),yield*A(k)}async function*R(x,y){let _=an(x),D=_[Symbol.asyncIterator](),k=y;for(;;){let N=u?performance.now():0,C=await D.next();if(u)p+=performance.now()-N;if(C.done)break;let L=C.value;n?.throwIfAborted();let S=Math.min(L.length,k);if(S>0)k-=S,yield S===L.length?L:L.subarray(0,S);if(k<=0)break}if(_.destroy?.(),await _.cancel?.().catch(()=>{return}),k>0){let N=Buffer.alloc(Math.min(k,1048576));while(k>0){let C=Math.min(k,N.length);k-=C,yield N.subarray(0,C)}}}let G=r.length>1&&!e.disjointRoots,I=[],z,W=0;function T(x,y){if(I.length=0,z=void 0,W=0,e.linkedFilesOnly&&!qt(y.mode))throw Error(`Hardlinked file changed type during save: ${x}`);if(e.deferLinkedPath&&y.nlink>1&&qt(y.mode))return e.deferLinkedPath(x),!1;let _=ze(x,t);if(G){if(i.has(_))return!1;i.add(_)}if(os(y.mode)){let C={name:_.endsWith("/")?_:`${_}/`,mode:y.mode&4095,uid:y.uid,gid:y.gid,size:0,mtime:y.mtime,type:"dir",linkname:"",uname:"",gname:"",devmajor:0,devminor:0};o.entries++,o.directories++,e.onEntry?.(C);for(let L of A(C))I.push(L);return!0}if(cs(y.mode)){let C={name:_,mode:511,uid:y.uid,gid:y.gid,size:0,mtime:y.mtime,type:"symlink",linkname:y.linkname??nn(x),uname:"",gname:"",devmajor:0,devminor:0};o.entries++,o.symlinks++,e.onEntry?.(C);for(let L of A(C))I.push(L);return!1}if(!qt(y.mode))return!1;if(y.nlink>1){let C=`${y.dev}:${y.ino}`,L=a.get(C);if(L!==void 0&&L!==_){let S={name:_,mode:y.mode&4095,uid:y.uid,gid:y.gid,size:0,mtime:y.mtime,type:"hardlink",linkname:L,uname:"",gname:"",devmajor:0,devminor:0};for(let H of M(x))I.push(H);o.entries++,o.hardlinks++,e.onEntry?.(S);for(let H of A(S))I.push(H);return!1}a.set(C,_)}let D=y.size,k={name:_,mode:y.mode&4095,uid:y.uid,gid:y.gid,size:D,mtime:y.mtime,type:"file",linkname:"",uname:"",gname:"",devmajor:0,devminor:0};for(let C of M(x))I.push(C);o.entries++,o.files++,e.onEntry?.(k),e.onFileBytes?.(D),o.uncompressedBytes+=D;let N=Math.ceil(D/j)*j;if(!Ht(k)){if(w+j>v)I.push(P());zt(k,h.subarray(w,w+j)),w+=j}else for(let C of A(k))I.push(C);if(N<=v){if(w+N>v)I.push(P());if(D){let C=u?performance.now():0,L=jt(x,yt);try{let S=0;while(S<D){let H=Xi(L,h,w+S,D-S,null);if(!H)break;S+=H}}finally{Jt(L)}if(u)m+=performance.now()-C}w+=N}else{if(w)I.push(P());z=R(x,D),W=N-D}if(c>0&&++d%c===0){let C=globalThis.Bun;if(typeof C?.gc==="function")C.gc(!0)}return!1}let B=performance.now(),E=jr(r);l("nativeWalk",E!==void 0);let F=0,X=0,U={},ee=Object.entries(Jr);if(E&&hs(e)){l("nativeWalkEncode",!0);let x=()=>Buffer.allocUnsafe(1048576),y={},_={},D={};for(let C of[...r].sort()){if(n?.throwIfAborted(),G){if(s.has(C))continue;s.add(C)}let L=E.symbols.walkOpen(C,u,!0,e.deferLinkedPath!==void 0);if(L<0){if(L===-2||L===-20)continue;throw Ze(L,C)}E.symbols.walkWorkspace(L,t);try{for(;;){let S=x(),H=E.symbols.walkNext(L,S,S.length);if(H===0)break;if(H<0)throw Ze(H,C);b(H);let te=0;while(te+8<=H){let Fe=S[te],q=S.readUInt32LE(te+4),ge=te+8;if(ge+q>H)throw Error("Truncated native encode segment");if(Fe===0){if(q)yield S.subarray(ge,ge+q)}else for(let it of Kt(S.subarray(ge,ge+q),q)){let Pe=it.reason,ti=u?performance.now():0;T(it.path,it);for(let Lt of I)yield Lt;if(z){for await(let Lt of z)yield Lt;if(W)yield Buffer.alloc(W)}if(w)yield P();if(y[Pe]=(y[Pe]??0)+1,_[Pe]=(_[Pe]??0)+it.size,u)D[Pe]=(D[Pe]??0)+performance.now()-ti}te=ge+q}}}finally{for(let[S,H]of ee){let te=E.symbols.walkCounter(L,H);U[S]=(U[S]??0)+te}E.symbols.walkClose(L)}}let k=U.summaryBytes??0;if(k)e.onFileBytes?.(k);o.entries+=U.summaryEntries??0,o.files+=U.summaryFiles??0,o.directories+=U.summaryDirs??0,o.symlinks+=U.summarySymlinks??0,o.hardlinks+=U.summaryHardlinks??0,o.uncompressedBytes+=k;let N=["none","error","type","hardlink","meta","fd"];for(let[C,L]of Object.entries(y)){let S=N[Number(C)]??`reason${C}`;l(`fallback.${S}.count`,L),l(`fallback.${S}.bytes`,_[Number(C)]??0),l(`fallback.${S}.ms`,D[Number(C)]??0)}}else if(E){let x=Buffer.allocUnsafe(262144);for(let y of[...r].sort()){if(n?.throwIfAborted(),G){if(s.has(y))continue;s.add(y)}let _=E.symbols.walkOpen(y,u);if(_<0){if(_===-2||_===-20)continue;throw Ze(_,y)}try{for(;;){let D=u?performance.now():0,k=E.symbols.walkNext(_,x,x.length);if(u)F+=performance.now()-D;if(k===0)break;if(k<0)throw Ze(k,y);let N=u?performance.now():0,C=Kt(x,k);if(u)X+=performance.now()-N;for(let L of C){if(n?.throwIfAborted(),L.kind==="error")throw Ze(-L.errno,L.path);T(L.path,L);for(let S of I)yield S;if(z){if(yield*z,W)yield Buffer.alloc(W)}}}}finally{if(u)for(let[D,k]of ee)U[D]=(U[D]??0)+E.symbols.walkCounter(_,k);E.symbols.walkClose(_)}}}else{let x=[...r].sort().reverse();while(x.length>0){n?.throwIfAborted();let y=x.pop();if(G){if(s.has(y))continue;s.add(y)}let _;try{_=We(y)}catch(N){let C=N.code;if(C==="ENOENT"||C==="ENOTDIR")continue;throw N}let D=T(y,{mode:_.mode,size:_.size,uid:_.uid,gid:_.gid,mtime:be(_),nlink:_.nlink,ino:_.ino,dev:_.dev});for(let N of I)yield N;if(z){if(yield*z,W)yield Buffer.alloc(W)}if(!D)continue;let k;try{k=Qe(y)}catch(N){let C=N.code;if(C==="ENOENT"||C==="ENOTDIR"||C==="EACCES")continue;throw N}k.sort();for(let N=k.length-1;N>=0;N--)x.push(Y.sep==="/"&&y!=="/"?`${y}/${k[N]}`:Y.join(y,k[N]))}}if(u){l("nativeWalkFfiMs",F),l("nativeWalkDecodeMs",X),l("saveReadMs",m),l("saveLargeReadMs",p);for(let[x,y]of Object.entries(U))l(`nativeWalk.${x}`,y)}if(w)yield h.subarray(0,w);if(e.emitEnd!==!1)yield Ue;if(he())l("iterativeWalkMs",performance.now()-B);e.onStats?.(o)}async function*ms(e){let{workspace:t,roots:r,signal:n}=e,i=new sn(Math.max(1,parseInt(process.env.FAST_CACHE_PREFETCH??String(ns),10))),s={entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0},a=Math.max(0,parseInt(process.env.FAST_CACHE_GC_EVERY??"0",10)),o=cn(),c=he();if(o){yield*gt(e);return}let d=0,u=performance.now(),m=0,p=(async()=>{let h=new Set,w=new Set,P=new Map,A=async(O)=>{n?.throwIfAborted();let M=Y.resolve(O);if(w.has(M))return;w.add(M);let R;try{R=We(M)}catch(W){let T=W.code;if(T==="ENOENT"||T==="ENOTDIR")return;throw W}if(e.linkedFilesOnly&&!R.isFile())throw Error(`Hardlinked file changed type during save: ${M}`);if(e.deferLinkedPath&&R.nlink>1&&R.isFile()){e.deferLinkedPath(M);return}let G=ze(M,t);if(h.has(G))return;if(h.add(G),R.isDirectory()){let T={name:G.endsWith("/")?G:`${G}/`,mode:R.mode&4095,uid:R.uid,gid:R.gid,size:0,mtime:be(R),type:"dir",linkname:"",uname:"",gname:"",devmajor:0,devminor:0};s.entries++,s.directories++,e.onEntry?.(T),await i.push(T);let B;try{B=Qe(M)}catch(E){let F=E.code;if(F==="ENOENT"||F==="ENOTDIR"||F==="EACCES")return;throw E}B.sort();for(let E of B)await A(Y.join(M,E));return}if(R.isSymbolicLink()){let W=nn(M),T={name:G,mode:511,uid:R.uid,gid:R.gid,size:0,mtime:be(R),type:"symlink",linkname:W,uname:"",gname:"",devmajor:0,devminor:0};s.entries++,s.symlinks++,e.onEntry?.(T),await i.push(T);return}if(!R.isFile())return;if(R.nlink>1){let W=`${R.dev}:${R.ino}`,T=P.get(W);if(T!==void 0){let B={name:G,mode:R.mode&4095,uid:R.uid,gid:R.gid,size:0,mtime:be(R),type:"hardlink",linkname:T,uname:"",gname:"",devmajor:0,devminor:0};s.entries++,s.hardlinks++,e.onEntry?.(B),await i.push(B);return}P.set(W,G)}let I=R.size,z={name:G,mode:R.mode&4095,uid:R.uid,gid:R.gid,size:I,mtime:be(R),type:"file",linkname:"",uname:"",gname:"",devmajor:0,devminor:0,absolute:M};if(I<=rs)if(o)if(c){let W=performance.now();z.data=en(M),m+=performance.now()-W}else z.data=en(M);else z.prefetch=ls(M),z.prefetch.catch(()=>{return});s.entries++,s.files++,e.onEntry?.(z),await i.push(z)};try{let O=[...r].sort();for(let M of O)await A(M);i.close(),l("producerMs",performance.now()-u),l("producerReadMs",m)}catch(O){throw i.close(O),O}})();function*f(h){let w=Ie(h,{paxPrefix:Y.basename(h.name)||"entry"});for(let P of w.preamble)yield P;yield w.header}let g=async function*(h,w){if(w===0)return;let P=an(h),A=w;for await(let O of P){n?.throwIfAborted();let M=O,R=Math.min(M.length,A);if(R>0)A-=R,yield R===M.length?M:M.subarray(0,R);if(A<=0)break}if(P.destroy?.(),await P.cancel?.().catch(()=>{return}),A>0){let O=Buffer.alloc(Math.min(A,1048576));while(A>0){let M=Math.min(A,O.length);A-=M,yield O.subarray(0,M)}}},b=0,v=performance.now();try{while(!0){let h=await i.shift();if(!h)break;n?.throwIfAborted();for(let A of f(h))yield A;if(h.type!=="file")continue;e.onFileBytes?.(h.size),s.uncompressedBytes+=h.size;let w=0;if(h.data){let A=h.data,O=Math.min(A.byteLength,h.size);if(O>0)w=O,yield O===A.byteLength?A:A.subarray(0,O)}else if(h.prefetch){let A=c?performance.now():0,O=await h.prefetch;if(c)b+=performance.now()-A;let M=Math.min(O.byteLength,h.size);if(M>0)w=M,yield M===O.byteLength?O:O.subarray(0,M)}else if(h.absolute)for await(let A of g(h.absolute,h.size))w+=A.byteLength,yield A;if(w<h.size){let A=h.size-w,O=Buffer.alloc(Math.min(A,1048576));while(A>0){let M=Math.min(A,O.length);A-=M,yield O.subarray(0,M)}}let P=h.size%j;if(P!==0)yield Buffer.alloc(j-P);if(a>0&&++d%a===0){let A=globalThis.Bun;if(typeof A?.gc==="function")A.gc(!0)}}if(e.emitEnd!==!1)yield Ue;l("consumerMs",performance.now()-v),l("consumerReadMs",b),e.onStats?.(s)}finally{i.close(),await p.catch(()=>{return})}}function Zt(e,t,r){return gt({workspace:e.workspace,roots:t,signal:e.signal,disjointRoots:!0,linkedFilesOnly:!0,reemitParentDirs:!0,emitEnd:!1,onEntry:e.onEntry,onStats:(n)=>bt(r,n)})}function ps(){return{entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0}}function Qt(e){try{let t=JSON.parse(rn(e,"utf8"));if(!Array.isArray(t.linkedPaths)||!t.stats)throw Error("Invalid fragment sidecar");return t}catch(t){throw Error(`Cannot read fragment metadata: ${e}`,{cause:t})}}function bt(e,t){e.entries+=t.entries,e.files+=t.files,e.directories+=t.directories,e.symlinks+=t.symlinks,e.hardlinks+=t.hardlinks,e.uncompressedBytes+=t.uncompressedBytes}function gs(e){let t=0,r=[e];while(r.length>0){let n=r.pop(),i;try{i=We(n)}catch{continue}if(i.isDirectory()){let s;try{s=Qe(n)}catch{continue}for(let a of s)r.push(Y.join(n,a))}else if(i.isFile())t+=i.size}return t}function dn(e,t){let r=0,n=[...e];while(n.length>0){let i=n.pop(),s;try{s=We(i)}catch{continue}if(r+=1024,r>t)return!1;if(s.isDirectory()){let a;try{a=Qe(i)}catch{continue}for(let o of a)n.push(Y.join(i,o))}else if(s.isFile()){if(r+=s.size,r>t)return!1}}return!0}function ys(e,t,r,n){let i=[],s=0;for(let a=0;a<r;a++){let o=r-a;if(o===1){i.push(e.slice(s));break}let c=0;for(let g=s;g<e.length;g++)c+=t[g]??0;let d=c/o,u=a===0&&n>0?d*Math.min(1,n):d,m=[],p=0,f=e.length-(o-1);while(s<f)if(m.push(e[s]),p+=t[s]??0,s++,p>=u)break;i.push(m)}return i}function et(e){let t=e.roots[0];if(process.env.FAST_CACHE_FRAGMENT_READY!=="1")return null;if(process.env.FAST_CACHE_PARALLEL_SAVE==="0")return null;if(!t||process.platform!=="linux"&&process.platform!=="darwin"||e.roots.length!==1)return null;let r;try{r=We(t)}catch{return null}if(!r.isDirectory())return null;let n=Qe(t).sort(),i=Math.max(2,parseInt(process.env.FAST_CACHE_PARALLEL_MIN_CHILDREN??"64",10));if(n.length<i)return null;let s=parseInt(process.env.FAST_CACHE_PARALLEL_WORKERS??"0",10),a=Math.min(s>0?s:Math.min(4,Math.max(1,Qi().length-1)),n.length);if(a<2)return null;let o=n.map((p)=>Y.join(t,p)),c=Math.max(0,parseFloat(process.env.FAST_CACHE_FIRST_FRAME_FRACTION??"0.5")||0),d=process.env.FAST_CACHE_PARALLEL_BALANCE!=="0",u,m=[];if(d){let p=o.map(gs);u=ys(o,p,a,c);let f=new Map;o.forEach((g,b)=>f.set(g,p[b])),m=u.map((g)=>g.reduce((b,v)=>b+(f.get(v)??0),0))}else{let p=Math.ceil(n.length/a);u=[];for(let f=0;f<n.length;f+=p)u.push(o.slice(f,f+p))}return{root:t,rootStat:r,children:n,groups:u,estimatedBytes:m}}async function*ws(e,t){let r=t===void 0?et(e):t;if(!r){yield*wt(e);return}let{root:n,rootStat:i,groups:s}=r,a=Ji(Y.join(es(),"fast-cache-frag-")),o=process.env.FAST_CACHE_FRAGMENT_SCRIPT||"",c=o?[o,"--write-fragment"]:["--write-fragment"],d=s.map((u,m)=>{let p=Y.join(a,`${m}.tar`),f=Y.join(a,`${m}.hardlinks.json`),g=Zi(process.execPath,[...c,p,e.workspace,...u],{env:{...process.env,FAST_CACHE_DEFERRED_HARDLINKS:f},stdio:["ignore","ignore","pipe"]}),b=[];g.stderr?.on("data",(h)=>b.push(h));let v=new Promise((h,w)=>{g.on("error",w),g.on("exit",(P)=>h(P??1))});return{child:g,output:p,sidecar:f,exited:v,stderr:b}});try{let u=ze(n,e.workspace),m={name:u.endsWith("/")?u:`${u}/`,mode:i.mode&4095,uid:i.uid,gid:i.gid,size:0,mtime:be(i),type:"dir",linkname:"",uname:"",gname:"",devmajor:0,devminor:0},p=Ie(m,{paxPrefix:Y.basename(m.name)||"entry"});for(let b of p.preamble)yield b;yield p.header;for(let b of d){let v=await b.exited;if(v!==0)throw Error(`Save fragment failed (${v}): ${Buffer.concat(b.stderr).toString("utf8").slice(-2e3)}`);let h=tn(b.output);for await(let w of h)yield w;Qr(b.output,{force:!0})}let f=[],g=ps();for(let b of d){let v=Qt(b.sidecar);bt(g,v.stats);for(let h of v.linkedPaths)f.push(h)}if(f.length)yield*Zt(e,f,g);if(g.entries++,g.directories+=1,e.emitEnd!==!1)yield Ue;l("parallelFragments",s.length),l("deferredHardlinks",g.hardlinks),e.onStats?.(g)}finally{for(let u of d)if(u.child.exitCode===null)u.child.kill("SIGKILL");Qr(a,{recursive:!0,force:!0})}}function er(e,t){if((process.platform==="linux"||process.platform==="darwin")&&e.roots.length===1&&process.env.FAST_CACHE_PARALLEL_SAVE!=="0")return on(ws(e,t));return wt(e)}var rs=1048576,ns=64,Xt=61440,is=16384,ss=32768,as=40960,ds,yt;var kt=ue(()=>{Q();Xr();mt();ds=process.platform==="darwin"?{2:"ENOENT",12:"ENOMEM",13:"EACCES",20:"ENOTDIR",22:"EINVAL",24:"EMFILE",55:"ENOBUFS",62:"ELOOP",63:"ENAMETOOLONG"}:{2:"ENOENT",12:"ENOMEM",13:"EACCES",20:"ENOTDIR",22:"EINVAL",24:"EMFILE",36:"ENAMETOOLONG",40:"ELOOP",105:"ENOBUFS"};yt=Zr.O_RDONLY|(Zr.O_NOFOLLOW??0)});import{createWriteStream as za,writeFileSync as Ha}from"node:fs";async function Qn(e,t,r){let n=performance.now(),i=process.cpuUsage(),s=za(e,{highWaterMark:1048576}),a=process.env.FAST_CACHE_DEFERRED_HARDLINKS,o=[],c,d={workspace:t,roots:r,disjointRoots:!0,deferLinkedPath:a?(f)=>o.push(f):void 0,emitEnd:!1,onStats:(f)=>{c=f}},u=process.env.FAST_CACHE_FRAGMENT_COMPRESSION,m=wt(d),p=u==="zstd"||u==="gzip"?Te(m,u==="gzip"?"gzip":"zstd-without-long"):m;try{for await(let f of p)if(!s.write(f))await new Promise((g,b)=>{s.once("drain",g),s.once("error",b)})}finally{await new Promise((f,g)=>s.end((b)=>b?g(b):f()))}if(a){let f=process.cpuUsage(i);Ha(a,JSON.stringify({linkedPaths:o,cpuUserMs:f.user/1e3,cpuSystemMs:f.system/1e3,wallMs:performance.now()-n,stats:c??{entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0}}))}}var ei=ue(()=>{kt();Me();se()});var Tt=globalThis.fetch;if(process.platform!=="win32"&&process.env.FAST_CACHE_PRECONNECT!=="0"&&Tt&&typeof Tt.preconnect==="function")for(let e of["ACTIONS_RESULTS_URL","ACTIONS_CACHE_URL"]){let t=process.env[e];if(!t)continue;try{let r=Tt.preconnect(t);if(r&&typeof r.catch==="function")r.catch(()=>{return})}catch{}}ye();Q();ye();Q();function ai(){let e=process.env.GITHUB_SERVER_URL;if(!e)return!1;let t=new URL(e).hostname.toLowerCase();return t!=="github.com"&&![".ghe.com",".localhost"].some((r)=>t.endsWith(r))}function qe(){if(ai())return"v1";return process.env.ACTIONS_CACHE_SERVICE_V2?"v2":"v1"}function ct(){if(qe()==="v2")return process.env.ACTIONS_RESULTS_URL||"";return process.env.ACTIONS_CACHE_URL||process.env.ACTIONS_RESULTS_URL||""}function Lr(){if(qe()==="v2")return!!process.env.ACTIONS_RESULTS_URL;return!!process.env.ACTIONS_CACHE_URL}var oi=["none","read","write","write-only"];function dt(){return(process.env.ACTIONS_CACHE_MODE||"").trim().toLowerCase()}function Tr(e=dt()){if(!oi.includes(e))return!0;return e==="write"||e==="write-only"}function Le(){let e=process.env.ACTIONS_RUNTIME_TOKEN;if(!e)throw Error("Unable to get the ACTIONS_RUNTIME_TOKEN env variable");return e}ye();se();de();Q();Me();import{chmodSync as Ro,closeSync as No,constants as Ci,fchmodSync as Oo,futimesSync as Fo,lstatSync as Po,mkdirSync as Bo,openSync as Do,realpathSync as Uo,unlinkSync as Wo,utimesSync as zo,writeSync as Ho,writevSync as $o}from"node:fs";de();Q();mt();import{createRequire as Si}from"node:module";var ko=Si(import.meta.url);var Ko=Promise.resolve();var qo=Ci.O_NOFOLLOW??0;de();import{constants as $t}from"node:fs";import{readdir as _i,realpath as Ai,stat as zr}from"node:fs/promises";import*as Gt from"node:os";import*as V from"node:path";var xi=/[*?[]/;function pt(){let e=process.env.GITHUB_WORKSPACE;return e?V.resolve(e):process.cwd()}function Li(e){if(e==="~")return Gt.homedir();if(e.startsWith("~/")||e.startsWith("~\\"))return V.join(Gt.homedir(),e.slice(2));return e}function Ti(e){let t=e.trim();if(!t)return t;t=Li(t);let r=t.split(/[\\/]+/);for(let n=0;n<r.length;n++){if(r[n]==="..")throw new we(`Invalid pattern '${e}'. Relative pathing '.' and '..' is not allowed.`);if(r[n]==="."&&n!==0)throw new we(`Invalid pattern '${e}'. Relative pathing '.' and '..' is not allowed.`)}return t}function Mi(e){let t=e.trim(),r=!1;while(t.startsWith("!"))r=!r,t=t.slice(1).trim();return{negate:r,value:t}}function Ri(e,t){return V.isAbsolute(e)?V.normalize(e):V.resolve(t,e)}function Ni(e){return xi.test(e)}function Oi(e){let t=e.replace(/\\/g,"/"),r="";for(let n=0;n<t.length;n++){let i=t[n];if(i==="*")if(t[n+1]==="*")if(n++,t[n+1]==="/")n++,r+="(?:.*/)?";else r+=".*";else r+="[^/]*";else if(i==="?")r+="[^/]";else if(i==="["){let s=n+1;if(t[s]==="!"||t[s]==="^")s++;if(t[s]==="]")s++;while(s<t.length&&t[s]!=="]")s++;if(s>=t.length)r+="\\[";else{let a=t.slice(n+1,s);if(a.startsWith("!"))a=`^${a.slice(1)}`;r+=`[${a}]`,n=s}}else if("\\^$+.|(){}".includes(i))r+=`\\${i}`;else r+=i}return new RegExp(`^${r}$`)}function Hr(e,t){let r=e.replace(/\\/g,"/"),n=t.replace(/\\/g,"/"),i=globalThis.Bun;if(i?.Glob)try{return new i.Glob(r).match(n)}catch{}return Oi(r).test(n)}async function Fi(e,t){let r=globalThis.Bun;if(!r?.Glob)return Pi(e,t);let n=[],i=new r.Glob(e);for await(let s of i.scan({cwd:t,dot:!0,onlyFiles:!1,followSymlinks:!1,absolute:!1}))n.push(s);return n}async function $r(e,t,r,n,i){i?.throwIfAborted();let s;try{s=await Ai(e)}catch{s=e}if(n.has(s))return;n.add(s);let a;try{a=await _i(e,{withFileTypes:!0})}catch{return}for(let o of a){let c=V.join(e,o.name),d=V.relative(e,c).split(V.sep).join("/");if(Hr(t,d))r.push(c);if(o.isDirectory())await $r(c,t,r,n,i)}}async function Pi(e,t){let r=[];return await $r(t,e.split(V.sep).join("/"),r,new Set),r}async function Yt(e){try{return await zr(e),!0}catch{return!1}}async function Yr(e,t=pt(),r){let n=[],i=[];for(let c of e){if(!c)continue;let d=c.trim();if(!d||d.startsWith("#"))continue;let{negate:u,value:m}=Mi(d);if(!m)continue;let p=Ti(m),f=Ri(p,t);if(u)i.push(f);else n.push(f)}let s=new Set;for(let c of n){r?.throwIfAborted();let d=V.parse(c),m=c.slice(d.root.length).split(V.sep).filter(Boolean),p=0;for(let h of m){if(Ni(h))break;p++}let f=p>0?V.join(d.root,...m.slice(0,p)):d.root;if(p===m.length){if(await Yt(f))s.add(f);continue}let g=m.slice(p).join("/")||"**",b;try{b=await zr(f)}catch{continue}if(!b.isDirectory())continue;let v=await Fi(g,f);for(let h of v){let w=V.resolve(f,h);if(await Yt(w))s.add(w)}if(/(^|\/)\*\*$/.test(g)&&await Yt(f))s.add(f)}let a=[];for(let c of[...s].sort()){let d=!1;for(let u of i)if(Hr(u,c)){d=!0;break}if(!d)a.push(c)}let o=a.map((c)=>{let d=V.relative(t,c);return d===""?".":d.split(V.sep).join("/")});return{roots:a,names:o,workspace:t}}var ec=$t.S_IXUSR|$t.S_IXGRP|$t.S_IXOTH;se();Q();Me();mt();kt();import{createReadStream as ln,createWriteStream as bs,mkdtempSync as ks,rmSync as un,statSync as vt}from"node:fs";import{pipeline as vs}from"node:stream/promises";import{spawn as Es}from"node:child_process";import*as Ne from"node:path";import{tmpdir as Ss}from"node:os";function Cs(){return{entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0}}function _s(e){let t=Buffer.allocUnsafe(8+e.byteLength);return t.writeUInt32LE(407710288,0),t.writeUInt32LE(e.byteLength,4),Buffer.from(e).copy(t,8),t}function me(e){return _s(Buffer.from(JSON.stringify(e),"utf8"))}var tr=new Uint8Array([81,42,77,24,0,0,0,0]);async function fn(e,t){async function*r(){yield*e}let n=[];for await(let i of Te(r(),t))n.push(Buffer.from(i));return Buffer.concat(n)}function As(e,t){let r=ze(t.root,e.workspace);return{name:r.endsWith("/")?r:`${r}/`,mode:t.rootStat.mode&4095,uid:t.rootStat.uid,gid:t.rootStat.gid,size:0,mtime:be(t.rootStat),type:"dir",linkname:"",uname:"",gname:"",devmajor:0,devminor:0}}function xs(e){let t=Ie(e,{paxPrefix:Ne.basename(e.name)||"entry"});return[...t.preamble,t.header]}function hn(e,t,r){if(t==="gzip")return;let n=r===void 0?et(e):r;if(!n)return;return Ls(e,n)}async function*Ls(e,t){let r=As(e,t),n=ks(Ne.join(Ss(),"fast-cache-frame-")),i=process.env.FAST_CACHE_FRAGMENT_SCRIPT||"",s=i?[i,"--write-fragment"]:["--write-fragment"],a=t.groups.map((E,F)=>({index:F,group:E,output:Ne.join(n,`${F}.zst`),sidecar:Ne.join(n,`${F}.json`),stderr:[],settledBytes:0,readBytes:0,removed:!1,started:!1})),o=Cs(),c=[],d=0,u=0,m=0,p=4194304,f=0,g=0,b=0,v=0,h=0,w=0,P=0,A=0,O=0,M=[];function R(){if(!he())return;let E=0;for(let F of a){if(F.removed)continue;try{E+=vt(F.output).size}catch{}}if(v++,E<=b)return;b=E;try{let F=process.memoryUsage();h=F.heapUsed,w=F.arrayBuffers,P=F.external,A=F.rss}catch{}}let G=Math.max(1,Math.min(a.length,parseInt(process.env.FAST_CACHE_FRAGMENT_CONCURRENCY??"0",10)||a.length)),I=0,z=0,W=0,T=!1;function B(){while(!T&&W<a.length&&I<G){let E=a[W++];if(E.started=!0,I++,I>z)z=I;let F=Es(process.execPath,[...s,E.output,e.workspace,...E.group],{env:{...process.env,FAST_CACHE_FRAGMENT_COMPRESSION:"zstd",FAST_CACHE_ZSTD_WORKERS:"0",FAST_CACHE_DEFERRED_HARDLINKS:E.sidecar},stdio:["ignore","ignore","pipe"]});E.child=F,F.stderr?.on("data",(U)=>E.stderr.push(U));let X=new Promise((U,ee)=>{F.on("error",ee),F.on("exit",(x)=>U(x??1))});E.exited=X,X.then((U)=>{if(I--,U!==0)T=!0;else{try{E.settledBytes=vt(E.output).size}catch{E.settledBytes=0}if(f+=E.settledBytes,M.push(E.settledBytes),u+=E.settledBytes,u>m)m=u;R()}B()}).catch(()=>{I--,T=!0,B()})}}B();try{yield me({t:"FCA",v:1});let F=await fn(xs(r),"zstd-without-long");yield me({t:"f",k:"root",n:F.byteLength}),yield F;for(let x of a){B();let y=x.exited;if(!y)throw Error(`Save fragment ${x.index} was never started`);let _=await y;if(_!==0)throw Error(`Save fragment failed (${_}): ${Buffer.concat(x.stderr).toString("utf8").slice(-2e3)}`);let D=Qt(x.sidecar);bt(o,D.stats),d+=(D.cpuUserMs??0)+(D.cpuSystemMs??0);for(let S of D.linkedPaths)c.push(S);u-=x.settledBytes,x.settledBytes=0;let k=vt(x.output).size;yield me({t:"f",k:"fragment",n:k}),R();let C=ln(x.output),L=0;for await(let S of C){if(g+=S.byteLength,x.readBytes+=S.byteLength,S.byteLength>O)O=S.byteLength;if(L+=S.byteLength,L>=p)L=0,R();yield S}x.removed=!0,un(x.output,{force:!0}),R()}if(c.length){let x=Zt(e,c,o),y=Ne.join(n,"linked.zst");await vs(Te(x,"zstd-without-long"),bs(y)),yield me({t:"f",k:"links",n:vt(y).size}),yield*ln(y)}let U=await fn([Ue],"zstd-without-long");yield me({t:"f",k:"tail",n:U.byteLength}),yield U,o.entries++,o.directories+=1,Z("archive.uncompressed",o.uncompressedBytes),e.onFileBytes?.(o.uncompressedBytes),yield me({t:"end"}),l("parallelFragments",t.groups.length),l("frameEstimatedBytes",t.estimatedBytes),l("frameConcurrencyLimit",G),l("frameConcurrencyMax",z),l("deferredHardlinks",o.hardlinks),l("framedArchive",!0),l("frameWorkerCpuMs",d),l("frameOrderWaitMaxBytes",m),l("frameSpoolWrittenBytes",f),l("frameSpoolReadBytes",g),l("frameSpoolMaxBytes",b),l("frameSpoolSamples",v),l("frameSpoolMaxHeapUsedBytes",h),l("frameSpoolMaxArrayBuffersBytes",w),l("frameSpoolMaxExternalBytes",P),l("frameSpoolMaxRssBytes",A),l("frameSpoolMaxReadChunkBytes",O),l("frameSpoolFragmentBytes",M),e.onStats?.(o)}finally{for(let E of a)if(E.child&&E.child.exitCode===null)E.child.kill("SIGKILL");un(n,{recursive:!0,force:!0})}}Q();Me();se();import{createHash as Ms}from"node:crypto";import{accessSync as Rs,constants as Ns,statSync as Os}from"node:fs";import*as mn from"node:path";function Fs(e){let t=globalThis.Bun?.CryptoHasher;if(t)try{return new t("sha256").update(e).digest("hex")}catch{}return Ms("sha256").update(e).digest("hex")}function Et(e,t,r=!1,n=process.platform){let i=e.slice();if(t)i.push(t);if(n==="win32"&&!r)i.push("windows-only");return i.push(Mr),Fs(i.join("|"))}function Ps(e){let t=process.env.PATH??"",r=process.platform==="win32"?";":":",n=process.platform==="win32"?(process.env.PATHEXT??".EXE;.CMD;.BAT;.COM").split(";"):[""];for(let i of t.split(r)){if(!i)continue;for(let s of n){let a=mn.join(i,`${e}${s}`);try{if(!Os(a).isFile())continue;if(process.platform!=="win32")Rs(a,Ns.X_OK);return a}catch{}}}return}function rr(){let e=(process.env.FAST_CACHE_COMPRESSION??"").trim().toLowerCase();if(e==="gzip")return"gzip";if(e==="zstd"||e==="zstd-without-long")return"zstd-without-long";let t=globalThis.Bun?.which;if(typeof t==="function")try{if(t("zstd"))return"zstd-without-long";return"gzip"}catch{}return Ps("zstd")?"zstd-without-long":"gzip"}se();de();ye();ye();se();de();Q();Q();import*as Ct from"node:https";import*as wn from"node:tls";var Bs=[8,0,3,6,19,31,12,4,11,14,5,32,2,10,7,13,15,30,1,18,9,16,17],nr=Bs.map((e)=>`productionresultssa${e}.blob.core.windows.net`),pn=0,Ds=50,Is=120,Us=3e3,Ws=3e4;function gn(){let e=process.env.FAST_CACHE_PRECONNECT_COUNT,t=e===void 0?pn:Number(e);if(!Number.isFinite(t))return nr.slice(0,pn);return nr.slice(0,Math.max(0,Math.min(nr.length,Math.floor(t))))}function bn(){let e=Number(process.env.FAST_CACHE_PRECONNECT_WAIT_MS);return Number.isFinite(e)&&e>=0?e:Is}var pe=!1,ir=0,He=0,le,Se,$e,St=[],tt=0,yn=0;function zs(){if(process.platform==="win32")return!0;if(process.env.FAST_CACHE_PRECONNECT==="0")return!0;for(let e of["HTTPS_PROXY","https_proxy","HTTP_PROXY","http_proxy","ALL_PROXY","all_proxy"])if(process.env[e])return!0;if(typeof Bun>"u"||typeof Bun.connect!=="function")return!0;return!1}function Hs(){let e=Number(process.env.FAST_CACHE_PRECONNECT_THRESHOLD_MS);return Number.isFinite(e)&&e>=0?e:Ds}function $s(e,t){let r=performance.now();return new Promise((n,i)=>{let s=!1,a=setTimeout(()=>{if(s)return;s=!0,i(Error("TCP probe timed out"))},3e3);a.unref?.();let o=Bun.connect;o({hostname:e,port:t,socket:{open(c){if(s)return;s=!0,clearTimeout(a);let d=performance.now()-r;try{if(typeof c.end==="function")c.end();else c.terminate?.()}catch{}n(d)},data(){},close(){},error(){}}}).catch((c)=>{if(s)return;s=!0,clearTimeout(a),i(c)})})}function rt(e){if(e.timer)clearTimeout(e.timer),e.timer=void 0;try{e.socket.destroy()}catch{}}function sr(){if($e)clearTimeout($e),$e=void 0;St=[]}function Ys(e,t,r){let n=wn.connect({host:e,port:443,servername:e,rejectUnauthorized:!0,ALPNProtocols:["http/1.1"]}),i={host:e,socket:n,ready:Promise.resolve()};i.ready=new Promise((s,a)=>{i.timer=setTimeout(()=>{if(i.readyMs!==void 0||i.error)return;i.error="preconnect timed out",rt(i),a(Error(i.error))},Us),i.timer.unref?.(),n.once("secureConnect",()=>{if(i.error)return;if(i.timer)clearTimeout(i.timer),i.timer=void 0;i.readyMs=performance.now()-r,s()}),n.once("error",(o)=>{if(i.error)return;if(i.timer)clearTimeout(i.timer),i.timer=void 0;i.error=String(o),a(o)})}),i.ready.catch(()=>{return}),n.on("error",()=>{return}),t.set(e,i),tt++,l("uploadPreconnectLaunched",tt)}function Gs(e){let t=new Map,r=performance.now();yn=e.length,tt=0,St=e.slice(),l("uploadPreconnectPlanned",yn),l("uploadPreconnectLaunched",0);let n=Number(process.env.FAST_CACHE_PRECONNECT_BATCH),i=Number.isFinite(n)&&n>=1?Math.floor(n):4,s=Number(process.env.FAST_CACHE_PRECONNECT_STAGGER_MS),a=Number.isFinite(s)&&s>=0?Math.floor(s):10,o=()=>{$e=void 0;let c=St.splice(0,i);for(let d of c)Ys(d,t,r);if(St.length>0)$e=setTimeout(o,a),$e.unref?.()};return o(),t}function kn(){if(pe||zs())return;if(!process.env.ACTIONS_CACHE_SERVICE_V2)return;if(gn().length===0)return;let e=process.env.ACTIONS_RESULTS_URL;if(!e)return;let t;try{t=new URL(e)}catch{return}if(t.protocol!=="https:"||t.port)return;pe=!0,ir=performance.now();let r=++He,n=Hs(),i=!1,s=!1,a=()=>{if(i)return;i=!0;let u=gn();if(l("uploadPreconnectCandidateDelayMs",Math.round((performance.now()-ir)*10)/10),u.length===0){l("uploadPreconnectCandidates",0),l("uploadPreconnectPlanned",0),pe=!1;return}le=Gs(u),l("uploadPreconnectCandidates",le.size)},o=!1,c=()=>{if(r!==He||!pe||s)return;if(!o){o=!0,setTimeout(c,0).unref?.();return}a()},d=setTimeout(c,n);d.unref?.(),$s(t.hostname,443).then((u)=>{if(s=!0,clearTimeout(d),r!==He||!pe)return;if(l("uploadPreconnectProbeMs",Math.round(u*10)/10),u>n)a();else{if(le){sr();for(let m of le.values())rt(m);le=void 0}pe=!1}},()=>{if(s=!0,clearTimeout(d),r!==He)return;if(!le)pe=!1})}function vn(e){if(Se)Se.release();sr();let t=le;if(le=void 0,He++,!t){pe=!1;return}let r=e.toLowerCase(),n=t.get(r);l("uploadPreconnectHost",r),l("uploadPreconnectCandidates",tt),l("uploadPreconnectLaunchedAtClaim",tt),l("uploadPreconnectClaimed",n!==void 0),l("uploadPreconnectClaimMs",Math.round((performance.now()-ir)*10)/10),l("uploadPreconnectReadyMs",n?.readyMs===void 0?null:Math.round(n.readyMs*10)/10);for(let a of t.values())if(a!==n)rt(a);if(pe=!1,!n)return;let i=!1,s={host:r,socket:n.socket,ready:n.ready,isReady:()=>n.readyMs!==void 0&&!n.error,isUsable:()=>!n.error&&!n.socket.destroyed,release:()=>{if(i)return;if(i=!0,rt(n),Se===s)Se=void 0}};return Se=s,s}function _t(){if(He++,pe=!1,sr(),le){for(let e of le.values())rt(e);le=void 0}if(Se)Se.release(),Se=void 0}class En extends Ct.Agent{socket;constructor(e){super({keepAlive:!1,maxSockets:1}),this.socket=e}createConnection(e,t){let r=this.socket;if(this.socket=void 0,r)return r;return super.createConnection(e,t)}}function Sn(e,t,r,n,i){let s=new URL(e);if(s.protocol!=="https:")return Promise.reject(Error("preconnected upload requires https"));let a=Number(process.env.FAST_CACHE_SOCKET_TIMEOUT_MS),o=Number.isFinite(a)&&a>0?a:Ws,c=new En(n.socket),d=Buffer.isBuffer(t)?t:Buffer.from(t.buffer,t.byteOffset,t.byteLength);return new Promise((u,m)=>{let p=!1,f=(v,h)=>{if(p)return;if(p=!0,i?.removeEventListener("abort",b),v)m(v);else u(h)},g=Ct.request({protocol:"https:",hostname:s.hostname,port:s.port||443,path:`${s.pathname}${s.search}`,method:"PUT",agent:c,signal:i,headers:{...r,"Content-Length":String(d.byteLength)}},(v)=>{let h=[],w=0;v.on("data",(P)=>{if(w>=65536)return;let A=Buffer.from(P),O=Math.min(A.byteLength,65536-w);h.push(A.subarray(0,O)),w+=O}),v.on("error",(P)=>f(P)),v.on("aborted",()=>f(Error("upload response aborted"))),v.on("end",()=>{if(v.complete===!1){f(Error("upload response incomplete"));return}f(null,{status:v.statusCode??0,statusText:v.statusMessage??"",body:Buffer.concat(h).toString("utf8")})})});function b(){g.destroy(Error("upload aborted"))}if(i?.aborted)b();else i?.addEventListener("abort",b,{once:!0});g.setTimeout(o,()=>{g.destroy(Error("upload timed out"))}),g.on("error",(v)=>f(v)),g.end(d)}).finally(()=>{c.destroy(),n.release()})}function Ge(e){return new Promise((t)=>setTimeout(t,e))}function _n(e){if(process.platform==="win32"||process.env.FAST_CACHE_PRECONNECT==="0")return;let t=globalThis.fetch;if(!t||typeof t.preconnect!=="function")return;try{let r=t.preconnect(e);if(r&&typeof r.catch==="function")r.catch(()=>{return})}catch{}}function Ye(e){return e===429||e===502||e===503||e===504||e>=500}var ae={requests:0,retries:0,status429:0,status503:0};function ar(e,t){if(ae.requests++,e===429)ae.status429++;if(e===503)ae.status503++;if(t)ae.retries++}function An(e,t){return`${e.endsWith("/")?e:`${e}/`}${t}`}async function nt(e,t,r={}){let n=r.attempts??Or,i=r.delayMs??Fr,s;for(let a=1;a<=n;a++){let o=new Headers(t.headers);if(o.set("User-Agent",lt),r.token)o.set("Authorization",`Bearer ${r.token}`);for(let[c,d]of Object.entries(r.headers??{}))o.set(c,d);try{let c=await fetch(e,{...t,headers:o,signal:r.signal});ar(c.status,!c.ok&&a<n&&Ye(c.status));let d=await c.text(),u;try{u=d?JSON.parse(d):{}}catch{u={}}if(c.ok)return{status:c.status,headers:c.headers,body:u,text:d};let m=u.message??u.msg??d??`Cache service responded with ${c.status}`;if(a<n&&Ye(c.status)){re(`HTTP ${c.status} from ${e}; retrying in ${i} ms`),await Ge(i),s=new K(m,c.status);continue}throw new K(m,c.status)}catch(c){if(c instanceof K&&!Ye(c.statusCode??0))throw c;if(s=c,a<n){re(`Request to ${e} failed: ${c.message}; retrying`),await Ge(i);continue}throw c}}throw s instanceof Error?s:Error(String(s))}function Vs(e){let t=0;for(let r of e)t+=r.byteLength;return t}function Ks(e,t){let r=e.slice(),n=0;return new ReadableStream({pull(i){while(n<r.length){let s=r[n++];if(s.byteLength>0){i.enqueue(s);return}}if(t)t.settled=!0;i.close()},cancel(){if(t)t.settled=!0}})}function xn(e,t,r){if(t===0){if(r)r.settled=!0;return{body:new Uint8Array(0)}}return{body:Ks(e,r),duplex:"half"}}class Ln{blockSize;capacity;free=[];allocated=0;constructor(e,t){this.blockSize=e;this.capacity=t}acquire(){let e=this.free.pop();if(e)return e;if(this.allocated>=this.capacity)throw Error(`Upload buffer pool exhausted (${this.capacity} blocks of ${this.blockSize} bytes)`);return this.allocated++,Buffer.allocUnsafe(this.blockSize)}release(e){this.free.push(e)}stats(){return{capacity:this.capacity,allocated:this.allocated,free:this.free.length}}}class or{blockSize;parts=[];used=0;pooled;mode;pool;copiedBytes=0;ownedBytes=0;compactedBytes=0;quarantined=0;constructor(e,t){this.blockSize=e;this.pool=new Ln(e,t+1)}get pending(){return this.used}append(e,t,r,n){if(this.used===0&&this.mode===void 0)this.mode=n?"owned":"pooled";let i=e.subarray(t,t+r);if(this.mode==="owned"){if(n)if(e.buffer.byteLength>r*2)i=Buffer.from(i),this.compactedBytes+=r;else this.ownedBytes+=r;else i=Buffer.from(i),this.copiedBytes+=r;this.parts.push(i)}else{let s=this.pooled;if(!s)s=this.pool.acquire(),this.pooled=s;s.set(i,this.used),this.copiedBytes+=r}this.used+=r}take(){if(this.used===0)return;if(this.pooled)this.parts.push(this.pooled.subarray(0,this.used));let e={parts:this.parts,size:this.used,pooled:this.pooled};return this.parts=[],this.used=0,this.pooled=void 0,e}release(e,t=!0){if(e.parts.length=0,e.pooled){if(t)this.pool.release(e.pooled);else this.quarantined++;e.pooled=void 0}}stats(){let e=this.pool.stats();return{uploadBufferPoolCapacity:e.capacity,uploadBufferPoolAllocated:e.allocated,uploadBufferPoolQuarantined:this.quarantined,uploadSinkCopiedBytes:this.copiedBytes,uploadSinkOwnedBytes:this.ownedBytes,uploadSinkCompactedBytes:this.compactedBytes}}}function qs(e){let t=e.status===429||e.status===502||e.status===503||e.status===504||e.status>=500;if(ar(e.status,t),e.status<200||e.status>=300)throw new K(e.body||`Upload failed with ${e.status}`,e.status)}function Js(e,t,r){if(e.isReady())return Promise.resolve(e.isUsable());if(!e.isUsable()||t<=0||r?.aborted)return Promise.resolve(!1);return new Promise((n)=>{let i=!1,s=(c)=>{if(i)return;i=!0,clearTimeout(o),r?.removeEventListener("abort",a),n(c)},a=()=>s(!1),o=setTimeout(()=>s(!1),t);o.unref?.(),r?.addEventListener("abort",a,{once:!0}),e.ready.then(()=>s(e.isUsable()),()=>s(!1))})}async function js(e,t,r,n,i){let s=()=>{Z("upload",t.byteLength),n.onUploaded?.(t.byteLength)};if(!i.isUsable()){l("uploadPreconnectUsed","unusable"),i.release(),await Oe(e,t,r,n);return}if(n.signal?.aborted){i.release(),await Oe(e,t,r,n);return}let a=i.isReady(),o=performance.now(),c=await Js(i,bn(),n.signal);if(l("uploadPreconnectWaitMs",Math.round((performance.now()-o)*10)/10),!c){l("uploadPreconnectUsed","timeout"),i.release(),await Oe(e,t,r,n);return}try{let d=await Sn(e,t,r,i,n.signal);qs(d),l("uploadPreconnectUsed",a?"ready":"waited"),s();return}catch(d){if(l("uploadPreconnectUsed","failed"),i.release(),n.signal?.aborted)throw d}await Oe(e,t,r,n)}async function Oe(e,t,r,n,i){let s=Array.isArray(t)?t:void 0,a=s?Vs(s):t.byteLength,o=4,c;for(let d=1;d<=4;d++){let u=s&&a>0?{settled:!1}:void 0;try{let m={method:"PUT",headers:{...r,"Content-Length":String(a)},signal:n.signal};if(s){let g=xn(s,a,u);if(m.body=g.body,g.duplex)m.duplex=g.duplex}else m.body=t;let p;try{p=await fetch(e,m)}finally{if(u&&!u.settled&&i)i.settled=!1}if(ar(p.status,!p.ok&&d<4&&Ye(p.status)),p.ok){Z("upload",a),n.onUploaded?.(a),await p.arrayBuffer().catch(()=>{return});return}let f=await p.text().catch(()=>"");if(d<4&&Ye(p.status)){await Ge(250*d),c=new K(f||`Upload failed with ${p.status}`,p.status);continue}throw new K(f||`Upload failed with ${p.status}`,p.status)}catch(m){if(c=m,n.signal?.aborted)throw m;if(d<4){await Ge(250*d);continue}throw m}}throw c instanceof Error?c:Error(String(c))}function Xs(e){return Buffer.from(e.toString(16).padStart(16,"0"),"ascii").toString("base64")}function Cn(e,t){let r=new URL(e);for(let[n,i]of Object.entries(t))r.searchParams.set(n,i);return r.toString()}class cr{url;blockSize;concurrency;signal;startedAt;builder;index=0;ids=[];inflight=new Set;startedBlocks=!1;totalSize=0;uploadRequestMs=0;firstUploadAt;failure;preconnected;constructor(e,t={}){this.url=e,this.blockSize=Math.max(4194304,t.blockSize??33554432),this.concurrency=Math.max(1,t.concurrency??6),this.signal=t.signal,this.startedAt=t.startedAt,this.builder=new or(this.blockSize,this.concurrency);try{let r=new URL(e);if(r.protocol==="https:")this.preconnected=vn(r.hostname)}catch{}if(!this.preconnected)_n(this.url)}async write(e,t={}){this.totalSize+=e.byteLength;let r=t.owned===!0,n=0;while(n<e.byteLength){let i=Math.min(e.byteLength-n,this.blockSize-this.builder.pending);if(this.builder.append(e,n,i,r),n+=i,this.builder.pending===this.blockSize)await this.flushBlock()}}async flushBlock(){let e=this.builder.take();if(!e)return;if(this.preconnected)this.preconnected.release(),this.preconnected=void 0;this.startedBlocks=!0;let t=this.index++,r=Xs(t);this.ids.push(r);let n=Cn(this.url,{comp:"block",blockid:r});if(this.firstUploadAt===void 0)this.firstUploadAt=performance.now();let i=performance.now(),s={settled:!0},a;if(a=Oe(n,e.parts,{"x-ms-blob-type":"BlockBlob","x-ms-version":"2023-11-03","Content-Type":"application/octet-stream"},{signal:this.signal},s).then(()=>{this.builder.release(e,s.settled)},(o)=>{throw this.builder.release(e,!1),this.failure??=o,o}).finally(()=>{this.uploadRequestMs+=performance.now()-i,this.inflight.delete(a)}),a.catch(()=>{return}),this.inflight.add(a),this.inflight.size>=this.concurrency)await Promise.race(this.inflight)}async finish(){if(!this.startedBlocks){let e=this.builder.take(),t=e?.parts??[];if(this.firstUploadAt===void 0)this.firstUploadAt=performance.now();let r=performance.now(),n=Buffer.concat(t),i=this.preconnected;this.preconnected=void 0;let s={"x-ms-blob-type":"BlockBlob","x-ms-version":"2023-11-03","Content-Type":"application/octet-stream"};try{if(i)await js(this.url,n,s,{signal:this.signal},i);else await Oe(this.url,n,s,{signal:this.signal})}finally{if(i?.release(),e)this.builder.release(e,!0)}this.uploadRequestMs+=performance.now()-r}else{await this.flushBlock();while(this.inflight.size>0){let n=(await Promise.allSettled([...this.inflight])).find((i)=>i.status==="rejected");if(n)throw n.reason}if(this.failure!==void 0)throw this.failure;let e='<?xml version="1.0" encoding="utf-8"?><BlockList>'+this.ids.map((r)=>`<Latest>${r}</Latest>`).join("")+"</BlockList>",t=Cn(this.url,{comp:"blocklist"});await Oe(t,Buffer.from(e,"utf8"),{"x-ms-version":"2023-11-03","Content-Type":"application/xml"},{signal:this.signal})}if(this.preconnected)this.preconnected.release(),this.preconnected=void 0;l("uploadRequestMs",this.uploadRequestMs),l("uploadBytes",this.totalSize),l("httpRequests",ae.requests),l("httpRetries",ae.retries),l("http429",ae.status429),l("http503",ae.status503);for(let[e,t]of Object.entries(this.builder.stats()))l(e,t);if(this.startedAt!==void 0&&this.firstUploadAt!==void 0)l("firstUploadMs",this.firstUploadAt-this.startedAt);return{size:this.totalSize}}}class dr{url;chunkSize;concurrency;token;signal;builder;offset=0;inflight=new Set;totalSize=0;uploadRequestMs=0;failure;constructor(e,t={}){this.url=e,this.chunkSize=Math.max(1,t.uploadChunkSize??t.blockSize??33554432),this.concurrency=Math.max(1,t.concurrency??4),this.token=t.token,this.signal=t.signal,this.builder=new or(this.chunkSize,this.concurrency),_n(this.url)}async write(e,t={}){this.totalSize+=e.byteLength;let r=t.owned===!0,n=0;while(n<e.byteLength){let i=Math.min(e.byteLength-n,this.chunkSize-this.builder.pending);if(this.builder.append(e,n,i,r),n+=i,this.builder.pending===this.chunkSize)await this.flush()}}async flush(){let e=this.builder.take();if(!e)return;let t=e.size,r=this.offset,n=r+t-1;this.offset+=t;let i={"Content-Type":"application/octet-stream","Content-Range":`bytes ${r}-${n}/*`,"Content-Length":String(t)};if(this.token)i.Authorization=`Bearer ${this.token}`;let s={settled:!0},a;if(a=(async()=>{let o=performance.now(),c;for(let d=1;d<=3;d++){let u={settled:!1},m=xn(e.parts,t,u),p={method:"PATCH",headers:{...i,"User-Agent":lt},body:m.body,signal:this.signal};if(m.duplex)p.duplex=m.duplex;let f;try{f=await fetch(this.url,p)}catch(b){if(!u.settled)s.settled=!1;if(c=b,this.signal?.aborted)throw b;if(d===3)throw b;await Ge(250*d);continue}if(!u.settled)s.settled=!1;if(f.ok){Z("upload",t),await f.arrayBuffer().catch(()=>{return}),this.uploadRequestMs+=performance.now()-o;return}let g=await f.text().catch(()=>"");if(c=new K(g||`Cache service responded with ${f.status} during upload chunk`,f.status),this.signal?.aborted)throw c;if(!Ye(f.status)||d===3)throw c;await Ge(250*d)}throw c instanceof Error?c:Error(String(c))})().then(()=>{this.builder.release(e,s.settled)},(o)=>{throw this.builder.release(e,!1),this.failure??=o,o}).finally(()=>{this.inflight.delete(a)}),a.catch(()=>{return}),this.inflight.add(a),this.inflight.size>=this.concurrency)await Promise.race(this.inflight)}async finish(){await this.flush();while(this.inflight.size>0){let t=(await Promise.allSettled([...this.inflight])).find((r)=>r.status==="rejected");if(t)throw t.reason}if(this.failure!==void 0)throw this.failure;l("uploadRequestMs",this.uploadRequestMs),l("uploadBytes",this.totalSize),l("httpRequests",ae.requests),l("httpRetries",ae.retries),l("http429",ae.status429),l("http503",ae.status503);for(let[e,t]of Object.entries(this.builder.stats()))l(e,t);return{size:this.totalSize}}}function lr(e){let t=ct();if(!t)throw Error("Cache Service Url not found, unable to restore cache.");return An(t,`_apis/artifactcache/${e}`)}var Tn="application/json;api-version=6.0-preview.1";async function Mn(e,t,r,n,i){let s=Et(t,r,n),a={key:e,version:s};if(i!==void 0)a.cacheSize=i;let o;try{o=await nt(lr("caches"),{method:"POST",headers:{"Content-Type":"application/json",Accept:Tn},body:JSON.stringify(a)},{token:Le(),attempts:2})}catch(c){if(c instanceof K&&c.message.includes(Pr))throw new Ee(`Unable to reserve cache with key ${e}. More details: ${c.message}`);if(c instanceof K&&c.statusCode===400)throw new ne(c.message);if(c instanceof K&&c.statusCode!==void 0)throw new ne(`Unable to reserve cache with key ${e}, another job may be creating this cache.`);throw c}if(!o.body.cacheId)throw new ne(`Unable to reserve cache with key ${e}, another job may be creating this cache. More details: ${o.body.message??""}`);return{cacheId:o.body.cacheId,version:s}}async function Rn(e,t){let r=await nt(lr(`caches/${e}`),{method:"POST",headers:{"Content-Type":"application/json",Accept:Tn},body:JSON.stringify({size:t})},{token:Le(),attempts:2});if(r.status<200||r.status>=300)throw Error(`Cache service responded with ${r.status} during commit cache.`)}function Nn(e){return lr(`caches/${e}`)}se();de();ye();function Zs(e){let t=ct();if(!t)throw Error("Cache Service Url not found, unable to restore cache.");return new URL(`/twirp/${Nr}/${e}`,t).href}async function On(e,t){return(await nt(Zs(e),{method:"POST",headers:{"Content-Type":"application/json",Accept:"application/json"},body:JSON.stringify(t)},{token:Le(),attempts:5,delayMs:3e3})).body}async function Fn(e,t,r,n){let i=Et(t,r,n),s;try{s=await On("CreateCacheEntry",{key:e,version:i})}catch(a){let o=a.message??"";if(o.includes("cache write denied:"))throw new Ee(`Unable to reserve cache with key ${e}. More details: ${o}`);if(a instanceof K)throw new ne(`Unable to reserve cache with key ${e}, another job may be creating this cache.`);throw new ne(`Unable to reserve cache with key ${e}.`)}if(!s.ok){let a=s.message??"";if(a.startsWith("cache write denied:"))throw new Ee(`Unable to reserve cache with key ${e}. More details: ${a}`);if(a)fe(`Cache reservation failed: ${a}`);throw new ne(`Unable to reserve cache with key ${e}, another job may be creating this cache.`)}if(!s.signed_upload_url)throw new ne(`Unable to reserve cache with key ${e}.`);return Rt(s.signed_upload_url),{uploadUrl:s.signed_upload_url,version:i}}async function Pn(e,t,r){let n=await On("FinalizeCacheEntryUpload",{key:e,version:t,size_bytes:String(r)});if(!n.ok){if(n.message)throw new Je(n.message);throw Error(`Unable to finalize cache with key ${e}, another job may be finalizing this cache.`)}let i=parseInt(n.entry_id??"0",10);return Number.isFinite(i)?i:0}se();de();Q();var ta=1048576,sd=256*ta;ye();se();de();Q();kt();se();Q();Me();import{spawn as ra}from"node:child_process";import{once as na}from"node:events";import{createReadStream as ia,createWriteStream as Bn,mkdtempSync as sa,rmSync as Dn,statSync as aa}from"node:fs";import{availableParallelism as In,tmpdir as oa}from"node:os";import*as fr from"node:path";import{Readable as ca}from"node:stream";import{finished as da,pipeline as la}from"node:stream/promises";var Ce=1048576,ur=16*Ce,ua=128*Ce;function Un(e,t){if(e==="gzip")return null;let r=process.env.FAST_CACHE_STREAM_FRAME_BYTES;if(r!==void 0&&r!==""){let a=Number(r);if(!Number.isFinite(a)||a<=0)return null;return Math.max(4096,Math.floor(a))}let n=process.env.FAST_CACHE_STREAM_FRAME_MIB;if(n===void 0||n==="")return null;let i=n.trim().toLowerCase();if(i==="0"||i==="off"||i==="false")return null;if(i==="dynamic"){if(!t||t.entriesScanned===0||t.observedBytes===0)return null;if(!t.truncated){if(t.observedBytes<ur)return null;let a=Math.max(ur,Math.min(ua,t.observedBytes/8));return Math.max(ur,Math.round(a/Ce)*Ce)}if(t.largeFileFraction>=.25)return 16*Ce;if(t.largeFileFraction<=.05)return 64*Ce;return 32*Ce}let s=Number(n);if(!Number.isFinite(s)||s<=0)return null;return Math.max(4096,Math.round(s*Ce))}function Wn(){let e=Number(process.env.FAST_CACHE_STREAM_FRAME_CONCURRENCY);if(Number.isFinite(e)&&e>0)return Math.min(8,Math.floor(e));let t=typeof In==="function"?In():1;return Math.max(1,Math.min(4,t-1))}async function fa(e,t,r,n){let i=Ut(r,{threads:n});if(i){let a=ra("zstd",i,{stdio:["pipe","pipe","pipe"]}),o=Bn(t,{highWaterMark:1048576});a.stdout.pipe(o);let c=[];a.stderr.on("data",(m)=>c.push(m)),a.stdin.on("error",()=>{return}),o.on("error",()=>{return});let d=new Promise((m,p)=>{a.on("error",p),a.on("exit",(f)=>{if(f===0)m();else p(Error(`stream frame zstd exited ${f??"signal"}: ${Buffer.concat(c).toString("utf8").slice(-500)}`))})}),u;try{for(let m of e)if(!a.stdin.write(m))await na(a.stdin,"drain");a.stdin.end()}catch(m){u=m,a.stdin.destroy(m)}try{await d,await da(o)}catch(m){throw o.destroy(),m}if(u)throw u;return}let s=ut(r,{threads:n});await la(ca.from(e,{objectMode:!1}),s,Bn(t,{highWaterMark:1048576}))}async function*zn(e,t,r,n){let i=Math.max(1,Math.floor(n)),s=Math.max(i+2,4),a=sa(fr.join(oa(),"fast-cache-streamframes-")),o=[],c=[],d=0,u=0,m=0,p=!1,f=!1,g,b,v,h,w=()=>{let T=b;b=void 0,T?.()},P=()=>{if(d<i)return Promise.resolve();return new Promise((T)=>{v=T})},A=()=>{d--;let T=v;v=void 0,T?.()},O=()=>{if(o.length<s)return Promise.resolve();return new Promise((T)=>{h=T})},M=()=>{if(o.length<s){let T=h;h=void 0,T?.()}},R=(T,B)=>{let E=m++,F=fr.join(a,`${E}.zst`);if(d++,d>u)u=d;let X=process.env.FAST_CACHE_STREAM_FRAME_ZSTD_THREADS??"1",U=(async()=>{try{await fa(T,F,t,X);let ee=aa(F).size;if(ee<=0)throw Error(`stream frame ${E} compressed to zero bytes`);return{index:E,file:F,bytes:ee,uncompressedBytes:B}}finally{A()}})();U.catch(()=>{return}),c.push(U),o.push({index:E,promise:U}),w()},G=(async()=>{try{let T=[],B=0;for await(let E of e){if(p)break;if(E.byteLength===0)continue;let F=0;while(F<E.byteLength){if(p)break;if(B===0&&d>=i)await P();if(p)break;let X=Math.min(E.byteLength-F,r-B);if(T.push(E.subarray(F,F+X)),B+=X,F+=X,B>=r){if(o.length>=s)await O();if(p)break;let U=T,ee=B;T=[],B=0,Z("archive.uncompressed",ee),R(U,ee)}}}if(!p&&B>0){if(o.length>=s)await O();if(!p){let E=T,F=B;T=[],B=0,Z("archive.uncompressed",F),R(E,F)}}}catch(T){g=T}finally{f=!0,w()}})(),I=0,z=0,W=0;try{yield me({t:"FCA",v:1});while(!0){if(o.length>0){let T=o.shift();M();let B=await T.promise;if(process.env.TRACE_STREAM_FRAMES)console.error("consumer job",T.index,B.bytes);I++,z+=B.bytes,W+=B.uncompressedBytes,yield me({t:"f",k:"chunk",n:B.bytes});let E=ia(B.file);for await(let F of E)yield F;Dn(B.file,{force:!0});continue}if(f){if(g)throw g;break}await new Promise((T)=>{b=T})}yield me({t:"end"})}finally{p=!0;let T=v;v=void 0,T?.();let B=h;if(h=void 0,B?.(),w(),await G.catch(()=>{return}),await Promise.allSettled(c),Dn(a,{recursive:!0,force:!0}),l("streamFrames",I),l("streamFrameTargetBytes",r),l("streamFrameConcurrencyLimit",i),l("streamFrameConcurrencyMax",u),l("streamFrameSpoolBytes",z),l("streamFrameUncompressedBytes",W),I>0)l("framedArchive",!0)}}Q();import{closeSync as ha,constants as $n,lstatSync as ma,openSync as pa,readdirSync as ga,readSync as ya}from"node:fs";import*as Yn from"node:path";import{constants as wa,zstdCompressSync as ba}from"node:zlib";var ka=1048576,va=8388608,Ea=$n.O_NOFOLLOW??0;function At(e,t){let r=process.env[e];if(r===void 0)return t;let n=Number(r);return Number.isFinite(n)&&n>0?n:t}function xt(e,t={}){return{enabled:!1,level:3,threads:"default",skipped:e,entriesScanned:0,observedBytes:0,largeFileFraction:0,sampledFiles:0,sampleBytes:0,ratioL1:1,ratioL3:1,compressMsL1:0,compressMsL3:0,predictedMsL1:0,predictedMsL3:0,scanMs:0,readMs:0,compressMs:0,totalMs:0,truncated:!1,...t}}function Hn(e,t){if(e.length===0)return{bytes:0,ms:0};let r=e.length===1?e[0]:Buffer.concat(e),n=performance.now();return{bytes:ba(r,{params:{[wa.ZSTD_c_compressionLevel]:t}}).byteLength,ms:performance.now()-n}}function Gn(e){if(process.env.FAST_CACHE_ADAPTIVE_COMPRESSION==="0")return xt("disabled");if(e.length===0)return xt("no-roots");let t=Math.floor(At("FAST_CACHE_ADAPTIVE_SCAN_LIMIT",1024)),r=Math.max(1,Math.floor(At("FAST_CACHE_ADAPTIVE_SAMPLE_FILES",8))),n=Math.max(4096,Math.floor(At("FAST_CACHE_ADAPTIVE_SAMPLE_BYTES",131072))),i=At("FAST_CACHE_ADAPTIVE_UPLOAD_MBPS",60),s=performance.now(),a=performance.now(),o=[],c=[...e].reverse(),d=0,u=0,m=0,p=!1;while(c.length>0&&d<t){let k=c.pop(),N;try{N=ga(k)}catch{continue}for(let C of N){if(d>=t){p=!0;break}let L=Yn.join(k,C),S;try{S=ma(L)}catch{continue}if(d++,S.isDirectory())c.push(L);else if(S.isFile()){if(o.push({path:L,size:S.size}),u+=S.size,S.size>=ka)m+=S.size}}}if(c.length>0)p=!0;let f=performance.now()-a;if(o.length===0||u<va)return xt("small-or-empty",{entriesScanned:d,observedBytes:u,largeFileFraction:u?m/u:0,scanMs:f,totalMs:performance.now()-s,truncated:p});o.sort((k,N)=>N.size-k.size);let g=[];if(o.length<=r)g.push(...o);else{let k=Math.max(1,Math.ceil(r/2));for(let S=0;S<k;S++)g.push(o[S]);let N=r-g.length,C=k,L=o.length-C;for(let S=0;S<N&&L>0;S++){let H=C+Math.min(L-1,Math.floor((S+.5)*L/N));g.push(o[H])}}let b=performance.now(),v=[],h=0;for(let k of g){if(k.size<=0)continue;let N=[],C=k.size<=n?[0]:k.size<=n*3?[0,Math.max(0,k.size-n)]:[0,Math.floor(k.size/2-n/2),Math.max(0,k.size-n)],L=new Set,S=-1;try{S=pa(k.path,$n.O_RDONLY|Ea);for(let H of C){if(L.has(H)||H<0||H>=k.size)continue;L.add(H);let te=Math.min(n,k.size-H);if(te<=0)continue;let Fe=Buffer.allocUnsafe(te),q=0;try{while(q<te){let ge=ya(S,Fe,q,te-q,H+q);if(ge<=0)break;q+=ge}}catch{continue}if(q>0)N.push(q===Fe.length?Fe:Fe.subarray(0,q)),h+=q}}catch{}finally{if(S>=0)ha(S)}if(N.length>0)v.push({size:k.size,chunks:N,bytes:N.reduce((H,te)=>H+te.byteLength,0)})}let w=performance.now()-b;if(h===0||v.length===0)return xt("no-samples",{entriesScanned:d,observedBytes:u,largeFileFraction:u?m/u:0,scanMs:f,readMs:w,totalMs:performance.now()-s,truncated:p});let P=performance.now(),A=0,O=0,M=0,R=0,G=0,I=0,z=0;for(let k of v){let N=Hn(k.chunks,1),C=Hn(k.chunks,3);I+=N.ms,z+=C.ms,A+=N.bytes,O+=C.bytes;let L=Math.max(1,k.size);M+=N.bytes/k.bytes*L,R+=C.bytes/k.bytes*L,G+=L}let W=performance.now()-P,T=M/G,B=R/G,E=h/Math.max(I,.05),F=h/Math.max(z,.05),X=i*1024*1024/1e3,U=Math.max(u/E,u*T/X),ee=Math.max(u/F,u*B/X),x=u?m/u:0,y=x>=.7;return{enabled:!0,level:B>=.95||U<ee?1:3,threads:y?"all":"default",entriesScanned:d,observedBytes:u,largeFileFraction:x,sampledFiles:v.length,sampleBytes:h,ratioL1:T,ratioL3:B,compressMsL1:I,compressMsL3:z,predictedMsL1:U,predictedMsL3:ee,scanMs:f,readMs:w,compressMs:W,totalMs:performance.now()-s,truncated:p}}function hr(e,t){if(!he())return;if(!e){l("adaptiveCompression","disabled");return}if(l("adaptiveCompression",e.enabled?"sampled":e.skipped??"skipped"),l("adaptiveSamplingMs",e.totalMs),l("adaptiveScanMs",e.scanMs),l("adaptiveReadMs",e.readMs),l("adaptiveCompressMs",e.compressMs),l("adaptiveEntriesScanned",e.entriesScanned),l("adaptiveTruncated",e.truncated),l("adaptiveObservedBytes",e.observedBytes),l("adaptiveLargeFileFraction",e.largeFileFraction),l("adaptiveSampledFiles",e.sampledFiles),l("adaptiveSampleBytes",e.sampleBytes),e.enabled)l("adaptiveRatioL1",e.ratioL1),l("adaptiveRatioL3",e.ratioL3),l("adaptiveCompressMsL1",e.compressMsL1),l("adaptiveCompressMsL3",e.compressMsL3),l("adaptivePredictedMsL1",e.predictedMsL1),l("adaptivePredictedMsL3",e.predictedMsL3),l("adaptiveChosenLevel",e.level),l("adaptiveChosenThreads",e.threads);if(t)l("adaptiveCompressionMethod",t)}Me();var ke=1048576;function Sa(e){if(!e||e.length===0)throw new we("Path Validation Error: At least one directory or file path is required")}function Ca(e){if(e.length>512)throw new we(`Key Validation Error: ${e} cannot be larger than 512 characters.`);if(!/^[^,]*$/.test(e))throw new we(`Key Validation Error: ${e} cannot contain commas.`)}function _a(e){let t=Number(process.env.CACHE_UPLOAD_CHUNK_SIZE),r=e;if(Number.isFinite(t)&&t>0)r=Math.min(128*ke,t*ke);return Math.max(1,r??32*ke)}function Vn(){let e=Number(process.env.CACHE_UPLOAD_CONCURRENCY);if(Number.isFinite(e)&&e>0)return Math.min(32,Math.floor(e));return 8}async function qn(e,t,r={},n=!1){try{return await Aa(e,t,r,n)}finally{_t()}}async function Aa(e,t,r,n){ie("save.setup"),Sa(e),Ca(t);let i=dt();if(!Tr(i))return oe(`Cache save skipped: the effective cache-mode '${i}' does not permit writes.`),re(`Skipped save for paths [${e.join(", ")}] with key '${t}'.`),-1;let s=qe();re(`Cache service version: ${s}`);let a=rr(),o=pt();J("save.setup"),ie("save.resolve");let c=await Yr(e,o);if(J("save.resolve"),re("Cache Paths:"),re(JSON.stringify(c.names)),c.roots.length===0)throw Error("Path Validation Error: Path(s) specified in the action for caching do(es) not exist, hence no cache is being saved.");let d=performance.now(),u=-1,m={entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0};if(s==="v2"){let p=parseInt(process.env.FAST_CACHE_UPLOAD_BLOCK_SIZE??String(4*ke),10),f=Math.max(4*ke,Number.isFinite(p)?p:4*ke),g=!1;try{g=dn(c.roots,Math.floor(f*.9))}catch{g=!1}if(l("uploadPreconnectEligible",g),g)kn();ie("save.reserve");let b=Fn(t,e,a,n),v=b.then((P)=>(J("save.reserve"),new cr(P.uploadUrl,{blockSize:f,concurrency:Vn(),startedAt:d}))),h=await Kn(c.roots,o,a,v,(P)=>{m=P}),w=await b;ie("save.finalize"),u=await Pn(t,w.version,h.size),J("save.finalize"),oe(`Cache Size: ~${Math.round(h.size/ke)} MB (${h.size} B)`)}else{ie("save.reserve");let p=await Mn(t,e,a,n);J("save.reserve");let f=new dr(Nn(p.cacheId),{token:Le(),uploadChunkSize:_a(r.uploadChunkSize),concurrency:Vn()}),g=await Kn(c.roots,o,a,f,(b)=>{m=b});ie("save.commit"),await Rn(p.cacheId,g.size),J("save.commit"),oe(`Cache Size: ~${Math.round(g.size/ke)} MB (${g.size} B)`),oe("Cache saved successfully"),u=p.cacheId}return l("cacheId",u),l("compression",a),l("tarEntries",m.entries),l("tarFiles",m.files),l("tarSymlinks",m.symlinks),l("tarHardlinks",m.hardlinks),l("saveWallMs",performance.now()-d),u}async function Kn(e,t,r,n,i){let s={workspace:t,roots:e,onEntry:Nt()?(()=>{let g=0;return()=>{if(++g%1e4===0)re(`Packing ${g} entries so far`)}})():void 0,onFileBytes:(g)=>Z("archive.read",g),onStats:i},a=null;if(r==="gzip")Dt(null),hr(null,r);else ie("save.adaptiveSample"),a=Gn(e),J("save.adaptiveSample"),hr(a,r),Dt(a);let o;if(n instanceof Promise)n.catch(()=>{return});let c=r==="gzip"?null:Un(r,a),d=null,u;if(c!==null)u=zn(er(s,null),r,c,Wn());else d=r==="gzip"?null:et(s),u=hn(s,r,d);let m=u??Wr(er(s,d),r,(g)=>Z("archive.uncompressed",g)),p=u||r==="gzip"?m:async function*(){let g=m[Symbol.asyncIterator](),b=!1;try{let v=await g.next();if(b=v.done===!0,yield tr,!v.done){yield v.value;for(;;){let h=await g.next();if(h.done){b=!0;break}yield h.value}}}finally{if(!b)await g.return?.().catch(()=>{return})}}();ie("save.upload");let f=0;try{for await(let g of p){if(o??=await n,f+=g.byteLength,f>Rr)throw Error(`Cache size of ~${Math.round(f/ke)} MB (${f} B) is over the 10GB limit, not saving cache.`);await o.write(g,{owned:!0})}return await(o??await n).finish()}finally{if(J("save.upload",{bytes:f}),f>0)l("uploadedBytes",f)}}de();var xa="path",La="key";var Ta="upload-chunk-size",Ma="enableCrossOsArchive";var Ra="cache-primary-key",Na="cache-matched-key",jn="CACHE_KEY",Xn="CACHE_RESULT",Oa="GITHUB_REF";class mr{saveState(e,t){vr(e,t)}getState(e){return Er(e)}}class pr{saveState(e,t){if(e===jn)Mt(Ra,t);else if(e===Xn&&t)Mt(Na,t)}getState(){return""}}function Fa(e,t){let r=[];for(let n of Ve(e,t).split(`
`)){let i=n.startsWith("!")?"!"+n.slice(1).trim():n.trim();if(i)r.push(i)}return r}function Pa(e){return Ve(e).toLowerCase()==="true"}function Ba(e,t){return t.localeCompare(e,void 0,{sensitivity:"accent"})===0}function Da(){if(process.env[Oa])return!0;return fe("Caching requires a branch or tag ref."),!1}function Ia(e){let r=e?.message??String(e);if(e instanceof Ee)fe(`Failed to save cache: ${r}`);else if(e instanceof ne)oe(`Cache save was not reserved: ${r}`);else if(e instanceof Je)fe(`Failed to finalize cache: ${r}`);else if(e instanceof K&&(e.statusCode??0)>=500)Ot(`Failed to save cache: ${r}`);else fe(`Failed to save cache: ${r}`)}var Jn=(e)=>{fe(`Uncaught exception during cache save: ${e?.message??String(e)}`)};function Ua(){if(!process.listeners("uncaughtException").includes(Jn))process.on("uncaughtException",Jn)}async function Zn(e,t={}){Ua();try{return await Wa(e,t)}catch(r){return Ia(r),-1}}async function Wa(e,t){let r=t.isCacheFeatureAvailable??Lr,n=t.saveCache??qn;if(ie("save.lifecycle"),!await r()){J("save.lifecycle"),fe("Cache service is not available. Skipping save.");return}if(!Da()){J("save.lifecycle");return}let i=e.getState(jn)||Ve(La);if(!i){J("save.lifecycle"),oe("No cache key was found. Skipping save.");return}let s=e.getState(Xn);if(s&&Ba(i,s)){J("save.lifecycle"),oe(`Cache hit occurred on the primary key ${i}. Not saving cache.`);return}let a=Fa(xa,{required:!0}),o=Pa(Ma),c=kr(Ta);J("save.lifecycle");let d=await n(a,i,{uploadChunkSize:c},o);if(d!==-1)oe(`Cache saved successfully (id ${d}).`);return d}var $a=process.env.FAST_CACHE_STARTUP_TRACE==="1",gr=(e)=>{if($a)process.stderr.write(`[startup] cli ${e} t=${process.uptime().toFixed(3)}s
`)};gr("entry");async function Ya(){let e=process.argv.indexOf("--write-fragment");if(e>=0){let i=process.argv[e+1],s=process.argv[e+2],a=process.argv.slice(e+3);await Promise.resolve().then(() => ei());await Qn(i,s,a);return}let t=process.argv[1];process.env.FAST_CACHE_FRAGMENT_SCRIPT=t&&/\.[cm]?[jt]s$/.test(t)?t:"",process.env.FAST_CACHE_FRAGMENT_READY="1";let r=process.argv[2]??process.env.FAST_CACHE_MODE??"save";if(r!=="save"&&r!=="save-only")throw Error(`Unknown cache action mode: ${r}`);gr("before runMain"),Ar();let n=0;try{await Zn(r==="save-only"?new pr:new mr)}finally{_t(),xr(),n=Sr()?1:0}gr("after runMain"),process.exit(n)}Ya().catch((e)=>{console.error(e),process.exit(1)});
