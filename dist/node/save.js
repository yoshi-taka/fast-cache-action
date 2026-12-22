var de=(e,t,n)=>()=>{if(e)try{t=e(e=0)}catch(r){n=[r]}if(n)throw n[0];return t};import{appendFileSync as gn}from"node:fs";import{randomUUID as Xr}from"node:crypto";function Qr(e){return`INPUT_${e.replace(/ /g,"_").toUpperCase()}`}function Fe(e){return e.replace(/%/g,"%25").replace(/\r/g,"%0D").replace(/\n/g,"%0A")}function yn(e){return Fe(e).replace(/:/g,"%3A").replace(/,/g,"%2C")}function wn(e,t,n){if(!e)return!1;if(n.includes(`
`)||n.includes("\r")){let r=`ghadelimiter_${Xr()}`;gn(e,`${t}<<${r}
${n}
${r}
`,"utf8")}else gn(e,`${t}=${n}
`,"utf8");return!0}function Ye(e,t){let n=process.env[Qr(e)]??"";if(t?.trimWhitespace!==!1)n=n.trim();if(t?.required&&!n)throw Error(`Input required and not supplied: ${e}`);return n}function kn(e){let t=parseInt(Ye(e),10);return isNaN(t)||t<0?void 0:t}function Rt(e,t){if(!wn(process.env.GITHUB_OUTPUT,e,t))process.stdout.write(`::set-output name=${yn(e)}::${Fe(t)}
`)}function bn(e,t){if(!wn(process.env.GITHUB_STATE,e,t))process.stdout.write(`::save-state name=${yn(e)}::${Fe(t)}
`)}function vn(e){return process.env[`STATE_${e}`]??""}function Ot(e){if(e)process.stdout.write(`::add-mask::${Fe(e)}
`)}function Nt(){return process.env.RUNNER_DEBUG==="1"}function ie(e){process.stdout.write(`${e}
`)}function Z(e){if(Nt())process.stdout.write(`${e}
`)}function le(e){process.stdout.write(`::warning::${Fe(e)}
`)}function Ft(e){process.stdout.write(`::error::${Fe(e)}
`)}function En(){return Zr}var Zr=!1;var pe=()=>{};import{appendFileSync as ei}from"node:fs";function ot(){try{return process.memoryUsage.rss()}catch{return 0}}function se(){return Ae}function _n(){if(!Ae)return;Sn=performance.now(),Cn=process.cpuUsage(),Ce=ot(),at.clear(),Pt.length=0;for(let e of Object.keys(_e))delete _e[e];qe??=setInterval(()=>{let e=ot();if(e>Ce)Ce=e},50),qe.unref?.()}function te(e){if(!Ae)return;at.set(e,performance.now())}function J(e,t){if(!Ae)return;let n=at.get(e);if(n===void 0)return;at.delete(e);let r=performance.now();if(Pt.push({name:e,startMs:n,endMs:r,bytes:t?.bytes,meta:t?.meta}),t?.bytes!==void 0)_e[e]=(_e[e]??0)+t.bytes;if(t?.meta)Object.assign(st,t.meta)}function ne(e,t){if(Ae)_e[e]=(_e[e]??0)+t}function l(e,t){if(Ae)st[e]=t}function An(){if(!Ae)return;let e=ot();if(e>Ce)Ce=e;let t=process.cpuUsage(Cn),n=performance.now()-Sn;try{let a=process.memoryUsage();st.memoryEnd={heapUsed:a.heapUsed,heapTotal:a.heapTotal,external:a.external,arrayBuffers:a.arrayBuffers,rss:a.rss}}catch{}let r={};for(let a of Pt){let o=(a.endMs??performance.now())-a.startMs;r[a.name]=(r[a.name]??0)+o}let i={wallMs:n,cpuUserMs:t.user/1e3,cpuSystemMs:t.system/1e3,peakRssBytes:Ce,spans:r,bytes:{..._e},meta:{...st}};if(qe)clearInterval(qe),qe=void 0;let s=process.env.FAST_CACHE_METRICS_FILE;if(s)ei(s,`${JSON.stringify(i)}
`,"utf8");Z(`[metrics] wall=${n.toFixed(1)}ms cpu=${(i.cpuUserMs+i.cpuSystemMs).toFixed(1)}ms rss=${Math.round(Ce/1048576)}MiB`);for(let[a,o]of Object.entries(r).sort((c,d)=>d[1]-c[1]))Z(`[metrics] ${a}=${o.toFixed(1)}ms`);return i}var Ae,Pt,_e,st,at,Sn,Cn,Ce,qe;var Q=de(()=>{pe();Ae=!!process.env.FAST_CACHE_METRICS_FILE||process.env.FAST_CACHE_METRICS==="1"||process.env.RUNNER_DEBUG==="1",Pt=[],_e={},st={},at=new Map,Sn=performance.now(),Cn=process.cpuUsage(),Ce=ot()});var Tn="1.0",Mn=10737418240,Rn="github.actions.results.api.v1.CacheService",lt="@actions/cache-6.2.0",On=2,Nn=5e3,Fn="cache write denied:";var ae=()=>{};var ge,ee,be,je,K;var oe=de(()=>{ge=class ge extends Error{name="ValidationError"};ee=class ee extends Error{name="ReserveCacheError"};be=class be extends ee{name="CacheWriteDeniedError"};je=class je extends Error{name="FinalizeCacheError"};K=class K extends Error{name="HttpError";statusCode;constructor(e,t){super(e),this.statusCode=t}}});import{constants as Bt,createGunzip as Ia,createGzip as ri,createZstdCompress as Pn,createZstdDecompress as Ua,zstdCompressSync as ii}from"node:zlib";import{Transform as si}from"node:stream";import{spawn as ai,spawnSync as oi}from"node:child_process";import{availableParallelism as Bn,cpus as ci}from"node:os";function In(e,t){if(e==="gzip")return ri({level:ui(t)});let n=process.env.FAST_CACHE_ZSTD_WORKERS,r=n!==void 0?Math.max(0,parseInt(n,10)||0):0,i=process.env.FAST_CACHE_ZSTD_JOB_SIZE,s=i!==void 0?Math.max(0,parseInt(i,10)||0):0,a={level:t??3};if(r>0){let o={[Bt.ZSTD_c_nbWorkers]:r};if(s>0)o[Bt.ZSTD_c_jobSize]=s;a.params=o}try{return Pn(a)}catch{return Pn({level:t??3})}}function di(){if(process.env.FAST_CACHE_ZSTD_PROCESS==="0")return!1;if(typeof Bun<"u"&&typeof Bun.which==="function")return Bun.which("zstd")!==null;try{return oi("zstd",["--version"],{stdio:"ignore",timeout:5e3}).status===0}catch{return!1}}function Ut(e){It=e&&e.enabled?e:null}function Dt(){let e=process.env.FAST_CACHE_ZSTD_LEVEL;if(e!==void 0){let t=parseInt(e,10);if(Number.isFinite(t))return Math.max(1,Math.min(22,t))}return It?.level??3}function li(){let e=typeof Bn==="function"?Bn():ci().length;if(process.platform==="darwin")return"0";return e>=3?String(e-1):"0"}function Dn(e){if(e!=="gzip"&&di()){let t=Dt(),n=process.env.FAST_CACHE_ZSTD_THREADS??(It?.threads==="all"?"0":li()),r=["-q",`-${t}`,`-T${n}`],i=t<=3?"1048576":"0",s=parseInt(process.env.FAST_CACHE_ZSTD_JOB_SIZE??i,10);if(Number.isSafeInteger(s)&&s>0)r.push(`-B${s}`);return new Un(r)}return In(e,e==="gzip"?void 0:Dt())}function ui(e){if(e===void 0)return 6;return Math.max(0,Math.min(9,e))}function Wt(e){return new Promise((t,n)=>{let r=!1,i=()=>{e.off("drain",a),e.off("error",o)},s=(c)=>{if(r)return;if(r=!0,i(),c)n(c);else t()},a=()=>s(),o=(c)=>s(c);if(e.once("drain",a),e.once("error",o),!e.writableNeedDrain){s();return}queueMicrotask(()=>{if(!e.writableNeedDrain)s()})})}async function*Wn(e,t,n){if(t==="gzip"){yield*Le(e,t,n,Dn);return}let r=e[Symbol.asyncIterator](),i=[],s=0,a=!1,o=!1;try{while(s<fi){let d=await r.next();if(d.done){a=!0;break}i.push(d.value),s+=d.value.byteLength}if(a){o=!0;let d=Buffer.concat(i);i.length=0;let u=ii(d,{params:{[Bt.ZSTD_c_compressionLevel]:Dt()}});if(n?.(d.byteLength),u.byteLength>0)yield u;return}async function*c(){for(let d=0;d<i.length;d++)yield i[d];i.length=0;for(;;){let d=await r.next();if(d.done){o=!0;return}yield d.value}}yield*Le(c(),t,n,Dn)}finally{if(!o)await r.return?.().catch(()=>{return})}}async function*Le(e,t,n,r=In){let i=r(t),s=8388608,a=[],o=0,c=!1,d,u,p=!1,h=!1,f;i.on("data",(m)=>{if(a.push(m),o+=m.byteLength,o>=8388608)c=!0;u?.()}),i.on("error",(m)=>{f=m,p=!0,c=!1,d?.(),d=void 0,u?.()}),i.on("end",()=>{if(!h&&!f)f=Error("compression stream ended before the input was fully written");p=!0,c=!1,d?.(),d=void 0,u?.()});let g=0,v=0,C=(async()=>{try{let m=e[Symbol.asyncIterator]();while(!0){let k=performance.now(),N=await m.next();if(g+=performance.now()-k,N.done)break;let x=N.value;n?.(x.byteLength);while(c)await new Promise((M)=>{d=M});let O=performance.now();if(!i.write(x))await Wt(i);v+=performance.now()-O}h=!0,i.end(),l("compressSourceWaitMs",g),l("compressWriteMs",v)}catch(m){i.destroy(m)}})();try{while(!0){while(a.length){let m=a.shift();if(o-=m.byteLength,c&&o<=4194304){c=!1;let k=d;d=void 0,k?.()}yield m}if(p)break;await new Promise((m)=>{u=m})}if(await C,f)throw f}finally{if(c=!1,d?.(),d=void 0,!p)i.destroy();await C.catch(()=>{return})}}var Un,It=null,fi=3145728;var Pe=de(()=>{ae();Q();Un=class Un extends si{child;constructor(e){super(),this.child=ai("zstd",e,{stdio:["pipe","pipe","ignore"]}),this.child.stdout.on("data",(t)=>{if(!this.push(t))this.child.stdout.pause()}),this.child.on("error",(t)=>this.destroy(t)),this.child.stdin.on("error",(t)=>this.destroy(t))}_read(){this.child.stdout?.resume()}_transform(e,t,n){if(this.child.stdin.write(e))n();else this.child.stdin.once("drain",()=>n())}_flush(e){this.child.stdin.end(),this.child.stdout.once("end",()=>e())}_destroy(e,t){try{this.child.kill("SIGTERM")}catch{}t(e)}}});function ft(e,t,n,r){if(r.length===0)return;e.write(r,t,n,"utf8")}function Te(e,t,n,r){let i=8**(n-1)-1,s=r;if(s<0)s=0;else if(s>i)s=i;if(Number.isSafeInteger(s)){let o=s;for(let c=t+n-2;c>=t;c--)e[c]=48+o%8,o=Math.floor(o/8);e[t+n-1]=0;return}let a=s.toString(8).padStart(n-1,"0");e.write(a,t,n-1,"ascii"),e[t+n-1]=0}function mi(e){let t=0;for(let n=0;n<148;n+=4)t+=e[n]+e[n+1]+e[n+2]+e[n+3];t+=256;for(let n=156;n<j;n+=4)t+=e[n]+e[n+1]+e[n+2]+e[n+3];return t}function pi(e){let t=mi(e);for(let n=153;n>=148;n--)e[n]=48+t%8,t=Math.floor(t/8);e[154]=0,e[155]=32}function zt(e,t){ft(t,0,100,e.name),Te(t,100,8,e.mode&4095),Te(t,108,8,e.uid),Te(t,116,8,e.gid),Te(t,124,12,e.size),Te(t,136,12,Math.max(0,Math.floor(e.mtime))),t[156]=gi(e.type),ft(t,157,100,e.linkname),t.write("ustar",257,6,"ascii"),t[263]=48,t[264]=48,ft(t,265,32,e.uname),ft(t,297,32,e.gname),Te(t,329,8,e.devmajor),Te(t,337,8,e.devminor),pi(t)}function ht(e){let t=Buffer.alloc(j);return zt(e,t),t}function gi(e){switch(e){case"file":return 48;case"hardlink":return 49;case"symlink":return 50;case"char":return 51;case"block":return 52;case"dir":return 53;case"fifo":return 54;case"pax":return 120;case"globalPax":return 103;case"longname":return 76;case"longlink":return 75}}function Be(e,t){let n=Buffer.byteLength(e)+Buffer.byteLength(t)+3;while(!0){let r=Buffer.byteLength(String(n))+Buffer.byteLength(e)+Buffer.byteLength(t)+3;if(r===n)break;n=r}return Buffer.from(`${n} ${e}=${t}
`,"utf8")}function Ht(e){return Buffer.byteLength(e.name)>100||Buffer.byteLength(e.linkname)>100||e.size>8589934591||e.mtime<0||e.mtime>8589934591||e.uid>2097151||e.gid>2097151}function De(e,t={}){if(!Ht(e))return{preamble:[],header:ht(e)};let n=[];if(Buffer.byteLength(e.name)>100)n.push(Be("path",e.name));if(e.linkname.length>0&&Buffer.byteLength(e.linkname)>100)n.push(Be("linkpath",e.linkname));if(e.size>8589934591)n.push(Be("size",String(e.size)));if(e.mtime<0||e.mtime>8589934591)n.push(Be("mtime",String(e.mtime)));if(e.uid>2097151)n.push(Be("uid",String(e.uid)));if(e.gid>2097151)n.push(Be("gid",String(e.gid)));if(n.length===0)return{preamble:[],header:ht(e)};let r={...e},i=[];if(n.length>0){let s=Buffer.concat(n),o={name:`PaxHeaders/${(t.paxPrefix??"entry").slice(0,80)}`,mode:420,uid:e.uid,gid:e.gid,size:s.length,mtime:e.mtime,type:"pax",linkname:"",uname:e.uname,gname:e.gname,devmajor:0,devminor:0};i.push(ht(o),s);let c=s.length%j;if(c)i.push(Buffer.alloc(j-c));if(r.name=e.name.slice(0,100),r.linkname=e.linkname.slice(0,100),r.size>8589934591)r.size=0;if(r.mtime<0)r.mtime=0;if(r.uid>2097151)r.uid=0;if(r.gid>2097151)r.gid=0}return{preamble:i,header:ht(r)}}var j=512,Ka,Ya,Ie;var mt=de(()=>{oe();Ka=20*j,Ya=Buffer.alloc(j);Ie=Buffer.alloc(j*2)});var Kn=`// Native directory walker for the save path.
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
`;var Gn=()=>{};import{mkdtempSync as Ri,opendirSync as Oi,rmSync as Ni,writeFileSync as Fi}from"node:fs";import{createRequire as Pi}from"node:module";import{tmpdir as Bi}from"node:os";import{join as Kt}from"node:path";function Ii(){if(typeof Bun>"u")return!1;if(process.env.FAST_CACHE_NATIVE_WALK==="0")return!1;if(process.platform==="linux"&&(process.arch==="x64"||process.arch==="arm64"))return!0;return process.env.FAST_CACHE_NATIVE_WALK==="1"}function Ui(e){if(process.env.FAST_CACHE_NATIVE_WALK==="1")return!0;let t=0,n=[...e];while(n.length>0){let r=n.pop(),i;try{i=Oi(r)}catch{continue}try{for(;;){let s=i.readSync();if(!s)break;if(t++,t>qn)return!0;if(s.isDirectory())n.push(Kt(r,s.name))}}catch{}finally{try{i.closeSync()}catch{}}}return t>qn}function jn(e){if(!Ii())return;if(e&&e.length>0&&!Ui(e))return;if(Xe!==void 0)return Xe??void 0;let t;try{let{cc:n}=Di("bun:ffi");t=Ri(Kt(Bi(),"fast-cache-"));let r=Kt(t,"walk.c");Fi(r,Kn,{flag:"wx"});let i=n({source:r,symbols:Wi});return Xe=zi(i),Xe}catch{Xe=null;return}finally{if(t)Ni(t,{recursive:!0,force:!0})}}function zi(e){return{symbols:{walkOpen:(t,n,r,i)=>{let s=e.symbols.walkOpen(Buffer.from(`${t}\x00`),(n?1:0)|(r?2:0)|(i?4:0));return s},walkWorkspace:(t,n)=>e.symbols.walkWorkspace(t,Buffer.from(`${n}\x00`)),walkNext:e.symbols.walkNext,walkClose:e.symbols.walkClose,walkCounter:(t,n)=>Number(e.symbols.walkCounter(t,n))}}}function Yt(e,t){let n=[],r=new DataView(e.buffer,e.byteOffset,t),i=0;while(i+Yn<=t){let s=r.getUint8(i),a=r.getUint8(i+2),o=r.getUint32(i+4,!0),c=r.getUint32(i+8,!0),d=r.getUint32(i+12,!0),u=r.getUint32(i+16,!0),p=r.getUint32(i+20,!0),h=r.getUint32(i+24,!0),f=r.getUint32(i+32,!0)*4294967296+r.getUint32(i+28,!0),g=r.getUint32(i+40,!0)*4294967296+r.getUint32(i+36,!0),v=r.getUint32(i+48,!0)*4294967296+r.getUint32(i+44,!0),C=r.getInt32(i+56,!0)*4294967296+r.getUint32(i+52,!0),m=i+Yn,k=m+o+1,N=k+h+1;if(N>t)throw Error("Truncated native walk record");let x=e.toString("utf8",m,m+o),O=h?e.toString("utf8",k,k+h):"";n.push({path:x,kind:Hi(s),mode:c,uid:d,gid:u,nlink:p,size:f,ino:g,dev:v,mtime:C,linkname:O,reason:a,errno:s===255?c:0}),i=N}return n}function Hi(e){switch(e){case 0:return"dir";case 1:return"file";case 2:return"symlink";case 3:return"other";case 255:return"error";default:throw Error(`Unknown native walk record kind ${e}`)}}var Di,Yn=64,Jn,Xe,qn=2048,Wi;var Xn=de(()=>{Gn();Di=Pi(import.meta.url),Jn={getdentsNs:0,statNs:1,sortNs:2,pathNs:3,openNs:4,readlinkNs:5,getdentsCalls:6,statCalls:7,openCalls:8,closeCalls:9,readlinkCalls:10,records:11,readNs:12,readWaitNs:13,readCalls:14,readBytes:15,encodeNs:16,summaryEntries:17,summaryFiles:18,summaryDirs:19,summarySymlinks:20,summaryHardlinks:21,summaryBytes:22,fstatNs:23,fstatCalls:24,pax:25,paxBytes:26};Wi={walkOpen:{args:["ptr","i32"],returns:"i32"},walkWorkspace:{args:["i32","ptr"],returns:"void"},walkNext:{args:["i32","ptr","i32"],returns:"i32"},walkClose:{args:["i32"],returns:"void"},walkCounter:{args:["i32","i32"],returns:"u64"}}});import{closeSync as Jt,constants as Zn,createReadStream as tr,lstatSync as Ue,mkdtempSync as $i,openSync as jt,opendirSync as Vi,readFileSync as nr,readdirSync as Qe,readlinkSync as rr,readSync as Gi,rmSync as Qn}from"node:fs";import{spawn as Ki}from"node:child_process";import{cpus as Yi,tmpdir as qi}from"node:os";import{open as Ji}from"node:fs/promises";import*as I from"node:path";class ir{depth;items=[];getters=[];putters=[];closed=!1;error;constructor(e){this.depth=e}async push(e){if(this.closed)throw this.error??Error("queue closed");if(this.getters.length>0){this.getters.shift()(e);return}if(this.items.length<this.depth){this.items.push(e);return}await new Promise((t,n)=>{this.putters.push({item:e,resolve:t,reject:n})})}shift(){if(this.items.length>0){let e=this.items.shift(),t=this.putters.shift();if(t)this.items.push(t.item),t.resolve();return Promise.resolve(e)}if(this.closed)return this.error?Promise.reject(this.error):Promise.resolve(void 0);return new Promise((e)=>this.getters.push(e))}close(e){if(this.closed)return;this.closed=!0,this.error=e;for(let t of this.getters.splice(0))t(void 0);for(let t of this.putters.splice(0))t.reject(e??Error("queue closed"))}}function We(e,t){if(I.sep==="/"&&e.startsWith(t)&&e[t.length]==="/")return e.slice(t.length+1);let n=I.relative(t,e),r=n===""?".":n;if(r.startsWith(`..${I.sep}`)||r==="..")r=e;return r.split(I.sep).join("/")}function ye(e){return Math.floor(e.mtimeMs/1e3)}function ts(e){return(e&Xt)===Zi}function qt(e){return(e&Xt)===Qi}function ns(e){return(e&Xt)===es}function Ze(e,t){let n=-e,r=rs[n]??"EWALK",i=Error(`Cannot access ${t}: ${r} (errno ${n})`);return i.code=r,i.errno=n,i.path=t,i}function er(e){let t=jt(e,yt);try{return nr(t)}finally{Jt(t)}}async function is(e){let t=await Ji(e,yt);try{return new Uint8Array(await t.readFile())}finally{await t.close()}}function sr(e){let t=jt(e,yt);try{return tr(e,{fd:t,autoClose:!0,highWaterMark:262144})}catch(n){throw Jt(t),n}}async function*ar(e,t=262144){let n=Buffer.allocUnsafe(t),r=0;for await(let i of e){if(r===0&&i.byteLength>=t){yield i;continue}let s=0;while(s<i.byteLength){let a=Math.min(i.byteLength-s,t-r);if(n.set(i.subarray(s,s+a),r),r+=a,s+=a,r===t)yield n,n=Buffer.allocUnsafe(t),r=0}}if(r>0)yield n.subarray(0,r)}async function*ss(e){yield*ar(cs(e))}function or(){let e=process.env.FAST_CACHE_SYNC_READ;return e===void 0||e==="auto"?process.platform==="linux":e==="1"}function as(e,t){let n=0,r=[...e];while(r.length>0){let i=r.pop(),s;try{s=Vi(i)}catch{continue}try{for(;;){let a=s.readSync();if(!a)break;if(n++,n>t)return!1;if(a.isDirectory())r.push(I.join(i,a.name))}}catch{}finally{try{s.closeSync()}catch{}}}return!0}function wt(e){if(e.linkedFilesOnly||e.reemitParentDirs)return gt(e);if(!or()&&process.platform==="darwin"&&(process.env.FAST_CACHE_SYNC_READ===void 0||process.env.FAST_CACHE_SYNC_READ==="auto")&&as(e.roots,1024))return gt(e);return ss(e)}function os(e){return process.env.FAST_CACHE_NATIVE_ENCODE!=="0"&&!e.onEntry&&!e.linkedFilesOnly&&(!e.deferLinkedPath||e.disjointRoots===!0)&&!e.reemitParentDirs&&(e.roots.length===1||e.disjointRoots===!0)}async function*gt(e){let{workspace:t,roots:n,signal:r}=e,i=new Set,s=new Set,a=new Map,o={entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0},c=Math.max(0,parseInt(process.env.FAST_CACHE_GC_EVERY??"0",10)),d=0,u=se(),p=0,h=0,f=Math.max(0,parseInt(process.env.FAST_CACHE_SAVE_GC??"0",10))*1024*1024,g=0;function v(_){if(f<=0)return;if(g+=_,g>=f)g=0,globalThis.Bun?.gc?.(!0)}let C=262144,m=Buffer.alloc(C),k=0;function N(){let _=m.subarray(0,k);return v(_.length),m=Buffer.alloc(C),k=0,_}function*x(_){let y=De(_,{paxPrefix:I.basename(_.name)||"entry"});for(let S of[...y.preamble,y.header]){if(k&&k+S.length>C)yield N();if(S.length>C)yield S;else m.set(S,k),k+=S.length}}let O;function*M(_){if(!e.reemitParentDirs)return;let y=I.dirname(_);if(y===O)return;O=y;let S;try{S=Ue(y)}catch{return}if(!S.isDirectory())return;let F=We(y,t),w={name:F.endsWith("/")?F:`${F}/`,mode:S.mode&4095,uid:S.uid,gid:S.gid,size:0,mtime:ye(S),type:"dir",linkname:"",uname:"",gname:"",devmajor:0,devminor:0};o.entries++,o.directories++,e.onEntry?.(w),yield*x(w)}async function*R(_,y){let S=sr(_),F=S[Symbol.asyncIterator](),w=y;for(;;){let T=u?performance.now():0,E=await F.next();if(u)h+=performance.now()-T;if(E.done)break;let A=E.value;r?.throwIfAborted();let b=Math.min(A.length,w);if(b>0)w-=b,yield b===A.length?A:A.subarray(0,b);if(w<=0)break}if(S.destroy?.(),await S.cancel?.().catch(()=>{return}),w>0){let T=Buffer.alloc(Math.min(w,1048576));while(w>0){let E=Math.min(w,T.length);w-=E,yield T.subarray(0,E)}}}let G=n.length>1&&!e.disjointRoots,B=[],W,U=0;function z(_,y){if(B.length=0,W=void 0,U=0,e.linkedFilesOnly&&!qt(y.mode))throw Error(`Hardlinked file changed type during save: ${_}`);if(e.deferLinkedPath&&y.nlink>1&&qt(y.mode))return e.deferLinkedPath(_),!1;let S=We(_,t);if(G){if(i.has(S))return!1;i.add(S)}if(ts(y.mode)){let E={name:S.endsWith("/")?S:`${S}/`,mode:y.mode&4095,uid:y.uid,gid:y.gid,size:0,mtime:y.mtime,type:"dir",linkname:"",uname:"",gname:"",devmajor:0,devminor:0};o.entries++,o.directories++,e.onEntry?.(E);for(let A of x(E))B.push(A);return!0}if(ns(y.mode)){let E={name:S,mode:511,uid:y.uid,gid:y.gid,size:0,mtime:y.mtime,type:"symlink",linkname:y.linkname??rr(_),uname:"",gname:"",devmajor:0,devminor:0};o.entries++,o.symlinks++,e.onEntry?.(E);for(let A of x(E))B.push(A);return!1}if(!qt(y.mode))return!1;if(y.nlink>1){let E=`${y.dev}:${y.ino}`,A=a.get(E);if(A!==void 0&&A!==S){let b={name:S,mode:y.mode&4095,uid:y.uid,gid:y.gid,size:0,mtime:y.mtime,type:"hardlink",linkname:A,uname:"",gname:"",devmajor:0,devminor:0};for(let D of M(_))B.push(D);o.entries++,o.hardlinks++,e.onEntry?.(b);for(let D of x(b))B.push(D);return!1}a.set(E,S)}let F=y.size,w={name:S,mode:y.mode&4095,uid:y.uid,gid:y.gid,size:F,mtime:y.mtime,type:"file",linkname:"",uname:"",gname:"",devmajor:0,devminor:0};for(let E of M(_))B.push(E);o.entries++,o.files++,e.onEntry?.(w),e.onFileBytes?.(F),o.uncompressedBytes+=F;let T=Math.ceil(F/j)*j;if(!Ht(w)){if(k+j>C)B.push(N());zt(w,m.subarray(k,k+j)),k+=j}else for(let E of x(w))B.push(E);if(T<=C){if(k+T>C)B.push(N());if(F){let E=u?performance.now():0,A=jt(_,yt);try{let b=0;while(b<F){let D=Gi(A,m,k+b,F-b,null);if(!D)break;b+=D}}finally{Jt(A)}if(u)p+=performance.now()-E}k+=T}else{if(k)B.push(N());W=R(_,F),U=T-F}if(c>0&&++d%c===0){let E=globalThis.Bun;if(typeof E?.gc==="function")E.gc(!0)}return!1}let Y=performance.now(),L=jn(n);l("nativeWalk",L!==void 0);let P=0,he=0,H={},Ee=Object.entries(Jn);if(L&&os(e)){l("nativeWalkEncode",!0);let _=()=>Buffer.allocUnsafe(1048576),y={},S={},F={};for(let E of[...n].sort()){if(r?.throwIfAborted(),G){if(s.has(E))continue;s.add(E)}let A=L.symbols.walkOpen(E,u,!0,e.deferLinkedPath!==void 0);if(A<0){if(A===-2||A===-20)continue;throw Ze(A,E)}L.symbols.walkWorkspace(A,t);try{for(;;){let b=_(),D=L.symbols.walkNext(A,b,b.length);if(D===0)break;if(D<0)throw Ze(D,E);v(D);let X=0;while(X+8<=D){let Oe=b[X],q=b.readUInt32LE(X+4),me=X+8;if(me+q>D)throw Error("Truncated native encode segment");if(Oe===0){if(q)yield b.subarray(me,me+q)}else for(let it of Yt(b.subarray(me,me+q),q)){let Ne=it.reason,jr=u?performance.now():0;z(it.path,it);for(let Lt of B)yield Lt;if(W){for await(let Lt of W)yield Lt;if(U)yield Buffer.alloc(U)}if(k)yield N();if(y[Ne]=(y[Ne]??0)+1,S[Ne]=(S[Ne]??0)+it.size,u)F[Ne]=(F[Ne]??0)+performance.now()-jr}X=me+q}}}finally{for(let[b,D]of Ee){let X=L.symbols.walkCounter(A,D);H[b]=(H[b]??0)+X}L.symbols.walkClose(A)}}let w=H.summaryBytes??0;if(w)e.onFileBytes?.(w);o.entries+=H.summaryEntries??0,o.files+=H.summaryFiles??0,o.directories+=H.summaryDirs??0,o.symlinks+=H.summarySymlinks??0,o.hardlinks+=H.summaryHardlinks??0,o.uncompressedBytes+=w;let T=["none","error","type","hardlink","meta","fd"];for(let[E,A]of Object.entries(y)){let b=T[Number(E)]??`reason${E}`;l(`fallback.${b}.count`,A),l(`fallback.${b}.bytes`,S[Number(E)]??0),l(`fallback.${b}.ms`,F[Number(E)]??0)}}else if(L){let _=Buffer.allocUnsafe(262144);for(let y of[...n].sort()){if(r?.throwIfAborted(),G){if(s.has(y))continue;s.add(y)}let S=L.symbols.walkOpen(y,u);if(S<0){if(S===-2||S===-20)continue;throw Ze(S,y)}try{for(;;){let F=u?performance.now():0,w=L.symbols.walkNext(S,_,_.length);if(u)P+=performance.now()-F;if(w===0)break;if(w<0)throw Ze(w,y);let T=u?performance.now():0,E=Yt(_,w);if(u)he+=performance.now()-T;for(let A of E){if(r?.throwIfAborted(),A.kind==="error")throw Ze(-A.errno,A.path);z(A.path,A);for(let b of B)yield b;if(W){if(yield*W,U)yield Buffer.alloc(U)}}}}finally{if(u)for(let[F,w]of Ee)H[F]=(H[F]??0)+L.symbols.walkCounter(S,w);L.symbols.walkClose(S)}}}else{let _=[...n].sort().reverse();while(_.length>0){r?.throwIfAborted();let y=_.pop();if(G){if(s.has(y))continue;s.add(y)}let S;try{S=Ue(y)}catch(T){let E=T.code;if(E==="ENOENT"||E==="ENOTDIR")continue;throw T}let F=z(y,{mode:S.mode,size:S.size,uid:S.uid,gid:S.gid,mtime:ye(S),nlink:S.nlink,ino:S.ino,dev:S.dev});for(let T of B)yield T;if(W){if(yield*W,U)yield Buffer.alloc(U)}if(!F)continue;let w;try{w=Qe(y)}catch(T){let E=T.code;if(E==="ENOENT"||E==="ENOTDIR"||E==="EACCES")continue;throw T}w.sort();for(let T=w.length-1;T>=0;T--)_.push(I.sep==="/"&&y!=="/"?`${y}/${w[T]}`:I.join(y,w[T]))}}if(u){l("nativeWalkFfiMs",P),l("nativeWalkDecodeMs",he),l("saveReadMs",p),l("saveLargeReadMs",h);for(let[_,y]of Object.entries(H))l(`nativeWalk.${_}`,y)}if(k)yield m.subarray(0,k);if(e.emitEnd!==!1)yield Ie;if(se())l("iterativeWalkMs",performance.now()-Y);e.onStats?.(o)}async function*cs(e){let{workspace:t,roots:n,signal:r}=e,i=new ir(Math.max(1,parseInt(process.env.FAST_CACHE_PREFETCH??String(Xi),10))),s={entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0},a=Math.max(0,parseInt(process.env.FAST_CACHE_GC_EVERY??"0",10)),o=or(),c=se();if(o){yield*gt(e);return}let d=0,u=performance.now(),p=0,h=(async()=>{let m=new Set,k=new Set,N=new Map,x=async(O)=>{r?.throwIfAborted();let M=I.resolve(O);if(k.has(M))return;k.add(M);let R;try{R=Ue(M)}catch(U){let z=U.code;if(z==="ENOENT"||z==="ENOTDIR")return;throw U}if(e.linkedFilesOnly&&!R.isFile())throw Error(`Hardlinked file changed type during save: ${M}`);if(e.deferLinkedPath&&R.nlink>1&&R.isFile()){e.deferLinkedPath(M);return}let G=We(M,t);if(m.has(G))return;if(m.add(G),R.isDirectory()){let z={name:G.endsWith("/")?G:`${G}/`,mode:R.mode&4095,uid:R.uid,gid:R.gid,size:0,mtime:ye(R),type:"dir",linkname:"",uname:"",gname:"",devmajor:0,devminor:0};s.entries++,s.directories++,e.onEntry?.(z),await i.push(z);let Y;try{Y=Qe(M)}catch(L){let P=L.code;if(P==="ENOENT"||P==="ENOTDIR"||P==="EACCES")return;throw L}Y.sort();for(let L of Y)await x(I.join(M,L));return}if(R.isSymbolicLink()){let U=rr(M),z={name:G,mode:511,uid:R.uid,gid:R.gid,size:0,mtime:ye(R),type:"symlink",linkname:U,uname:"",gname:"",devmajor:0,devminor:0};s.entries++,s.symlinks++,e.onEntry?.(z),await i.push(z);return}if(!R.isFile())return;if(R.nlink>1){let U=`${R.dev}:${R.ino}`,z=N.get(U);if(z!==void 0){let Y={name:G,mode:R.mode&4095,uid:R.uid,gid:R.gid,size:0,mtime:ye(R),type:"hardlink",linkname:z,uname:"",gname:"",devmajor:0,devminor:0};s.entries++,s.hardlinks++,e.onEntry?.(Y),await i.push(Y);return}N.set(U,G)}let B=R.size,W={name:G,mode:R.mode&4095,uid:R.uid,gid:R.gid,size:B,mtime:ye(R),type:"file",linkname:"",uname:"",gname:"",devmajor:0,devminor:0,absolute:M};if(B<=ji)if(o)if(c){let U=performance.now();W.data=er(M),p+=performance.now()-U}else W.data=er(M);else W.prefetch=is(M),W.prefetch.catch(()=>{return});s.entries++,s.files++,e.onEntry?.(W),await i.push(W)};try{let O=[...n].sort();for(let M of O)await x(M);i.close(),l("producerMs",performance.now()-u),l("producerReadMs",p)}catch(O){throw i.close(O),O}})();function*f(m){let k=De(m,{paxPrefix:I.basename(m.name)||"entry"});for(let N of k.preamble)yield N;yield k.header}let g=async function*(m,k){if(k===0)return;let N=sr(m),x=k;for await(let O of N){r?.throwIfAborted();let M=O,R=Math.min(M.length,x);if(R>0)x-=R,yield R===M.length?M:M.subarray(0,R);if(x<=0)break}if(N.destroy?.(),await N.cancel?.().catch(()=>{return}),x>0){let O=Buffer.alloc(Math.min(x,1048576));while(x>0){let M=Math.min(x,O.length);x-=M,yield O.subarray(0,M)}}},v=0,C=performance.now();try{while(!0){let m=await i.shift();if(!m)break;r?.throwIfAborted();for(let x of f(m))yield x;if(m.type!=="file")continue;e.onFileBytes?.(m.size),s.uncompressedBytes+=m.size;let k=0;if(m.data){let x=m.data,O=Math.min(x.byteLength,m.size);if(O>0)k=O,yield O===x.byteLength?x:x.subarray(0,O)}else if(m.prefetch){let x=c?performance.now():0,O=await m.prefetch;if(c)v+=performance.now()-x;let M=Math.min(O.byteLength,m.size);if(M>0)k=M,yield M===O.byteLength?O:O.subarray(0,M)}else if(m.absolute)for await(let x of g(m.absolute,m.size))k+=x.byteLength,yield x;if(k<m.size){let x=m.size-k,O=Buffer.alloc(Math.min(x,1048576));while(x>0){let M=Math.min(x,O.length);x-=M,yield O.subarray(0,M)}}let N=m.size%j;if(N!==0)yield Buffer.alloc(j-N);if(a>0&&++d%a===0){let x=globalThis.Bun;if(typeof x?.gc==="function")x.gc(!0)}}if(e.emitEnd!==!1)yield Ie;l("consumerMs",performance.now()-C),l("consumerReadMs",v),e.onStats?.(s)}finally{i.close(),await h.catch(()=>{return})}}function Zt(e,t,n){return gt({workspace:e.workspace,roots:t,signal:e.signal,disjointRoots:!0,linkedFilesOnly:!0,reemitParentDirs:!0,emitEnd:!1,onEntry:e.onEntry,onStats:(r)=>kt(n,r)})}function ds(){return{entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0}}function Qt(e){try{let t=JSON.parse(nr(e,"utf8"));if(!Array.isArray(t.linkedPaths)||!t.stats)throw Error("Invalid fragment sidecar");return t}catch(t){throw Error(`Cannot read fragment metadata: ${e}`,{cause:t})}}function kt(e,t){e.entries+=t.entries,e.files+=t.files,e.directories+=t.directories,e.symlinks+=t.symlinks,e.hardlinks+=t.hardlinks,e.uncompressedBytes+=t.uncompressedBytes}function ls(e){let t=0,n=[e];while(n.length>0){let r=n.pop(),i;try{i=Ue(r)}catch{continue}if(i.isDirectory()){let s;try{s=Qe(r)}catch{continue}for(let a of s)n.push(I.join(r,a))}else if(i.isFile())t+=i.size}return t}function cr(e,t){let n=0,r=[...e];while(r.length>0){let i=r.pop(),s;try{s=Ue(i)}catch{continue}if(n+=1024,n>t)return!1;if(s.isDirectory()){let a;try{a=Qe(i)}catch{continue}for(let o of a)r.push(I.join(i,o))}else if(s.isFile()){if(n+=s.size,n>t)return!1}}return!0}function us(e,t,n,r){let i=[],s=0;for(let a=0;a<n;a++){let o=n-a;if(o===1){i.push(e.slice(s));break}let c=0;for(let g=s;g<e.length;g++)c+=t[g]??0;let d=c/o,u=a===0&&r>0?d*Math.min(1,r):d,p=[],h=0,f=e.length-(o-1);while(s<f)if(p.push(e[s]),h+=t[s]??0,s++,h>=u)break;i.push(p)}return i}function et(e){let t=e.roots[0];if(process.env.FAST_CACHE_FRAGMENT_READY!=="1")return null;if(process.env.FAST_CACHE_PARALLEL_SAVE==="0")return null;if(!t||process.platform!=="linux"&&process.platform!=="darwin"||e.roots.length!==1)return null;let n;try{n=Ue(t)}catch{return null}if(!n.isDirectory())return null;let r=Qe(t).sort(),i=Math.max(2,parseInt(process.env.FAST_CACHE_PARALLEL_MIN_CHILDREN??"64",10));if(r.length<i)return null;let s=parseInt(process.env.FAST_CACHE_PARALLEL_WORKERS??"0",10),a=Math.min(s>0?s:Math.min(4,Math.max(1,Yi().length-1)),r.length);if(a<2)return null;let o=r.map((h)=>I.join(t,h)),c=Math.max(0,parseFloat(process.env.FAST_CACHE_FIRST_FRAME_FRACTION??"0.5")||0),d=process.env.FAST_CACHE_PARALLEL_BALANCE!=="0",u,p=[];if(d){let h=o.map(ls);u=us(o,h,a,c);let f=new Map;o.forEach((g,v)=>f.set(g,h[v])),p=u.map((g)=>g.reduce((v,C)=>v+(f.get(C)??0),0))}else{let h=Math.ceil(r.length/a);u=[];for(let f=0;f<r.length;f+=h)u.push(o.slice(f,f+h))}return{root:t,rootStat:n,children:r,groups:u,estimatedBytes:p}}async function*fs(e,t){let n=t===void 0?et(e):t;if(!n){yield*wt(e);return}let{root:r,rootStat:i,groups:s}=n,a=$i(I.join(qi(),"fast-cache-frag-")),o=process.env.FAST_CACHE_FRAGMENT_SCRIPT||"",c=o?[o,"--write-fragment"]:["--write-fragment"],d=s.map((u,p)=>{let h=I.join(a,`${p}.tar`),f=I.join(a,`${p}.hardlinks.json`),g=Ki(process.execPath,[...c,h,e.workspace,...u],{env:{...process.env,FAST_CACHE_DEFERRED_HARDLINKS:f},stdio:["ignore","ignore","pipe"]}),v=[];g.stderr?.on("data",(m)=>v.push(m));let C=new Promise((m,k)=>{g.on("error",k),g.on("exit",(N)=>m(N??1))});return{child:g,output:h,sidecar:f,exited:C,stderr:v}});try{let u=We(r,e.workspace),p={name:u.endsWith("/")?u:`${u}/`,mode:i.mode&4095,uid:i.uid,gid:i.gid,size:0,mtime:ye(i),type:"dir",linkname:"",uname:"",gname:"",devmajor:0,devminor:0},h=De(p,{paxPrefix:I.basename(p.name)||"entry"});for(let v of h.preamble)yield v;yield h.header;for(let v of d){let C=await v.exited;if(C!==0)throw Error(`Save fragment failed (${C}): ${Buffer.concat(v.stderr).toString("utf8").slice(-2e3)}`);let m=tr(v.output);for await(let k of m)yield k;Qn(v.output,{force:!0})}let f=[],g=ds();for(let v of d){let C=Qt(v.sidecar);kt(g,C.stats);for(let m of C.linkedPaths)f.push(m)}if(f.length)yield*Zt(e,f,g);if(g.entries++,g.directories+=1,e.emitEnd!==!1)yield Ie;l("parallelFragments",s.length),l("deferredHardlinks",g.hardlinks),e.onStats?.(g)}finally{for(let u of d)if(u.child.exitCode===null)u.child.kill("SIGKILL");Qn(a,{recursive:!0,force:!0})}}function dr(e,t){if((process.platform==="linux"||process.platform==="darwin")&&e.roots.length===1&&process.env.FAST_CACHE_PARALLEL_SAVE!=="0")return ar(fs(e,t));return wt(e)}var ji=1048576,Xi=64,Xt=61440,Zi=16384,Qi=32768,es=40960,rs,yt;var bt=de(()=>{Q();Xn();mt();rs=process.platform==="darwin"?{2:"ENOENT",12:"ENOMEM",13:"EACCES",20:"ENOTDIR",22:"EINVAL",24:"EMFILE",55:"ENOBUFS",62:"ELOOP",63:"ENAMETOOLONG"}:{2:"ENOENT",12:"ENOMEM",13:"EACCES",20:"ENOTDIR",22:"EINVAL",24:"EMFILE",36:"ENAMETOOLONG",40:"ELOOP",105:"ENOBUFS"};yt=Zn.O_RDONLY|(Zn.O_NOFOLLOW??0)});import{createWriteStream as Ca,writeFileSync as _a}from"node:fs";async function qr(e,t,n){let r=performance.now(),i=process.cpuUsage(),s=Ca(e,{highWaterMark:1048576}),a=process.env.FAST_CACHE_DEFERRED_HARDLINKS,o=[],c,d={workspace:t,roots:n,disjointRoots:!0,deferLinkedPath:a?(f)=>o.push(f):void 0,emitEnd:!1,onStats:(f)=>{c=f}},u=process.env.FAST_CACHE_FRAGMENT_COMPRESSION,p=wt(d),h=u==="zstd"||u==="gzip"?Le(p,u==="gzip"?"gzip":"zstd-without-long"):p;try{for await(let f of h)if(!s.write(f))await new Promise((g,v)=>{s.once("drain",g),s.once("error",v)})}finally{await new Promise((f,g)=>s.end((v)=>v?g(v):f()))}if(a){let f=process.cpuUsage(i);_a(a,JSON.stringify({linkedPaths:o,cpuUserMs:f.user/1e3,cpuSystemMs:f.system/1e3,wallMs:performance.now()-r,stats:c??{entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0}}))}}var Jr=de(()=>{bt();Pe();ae()});var Ke={timeOriginMs:performance.timeOrigin,firstModulePerfMs:performance.now(),firstModuleEpochMs:performance.timeOrigin+performance.now()};function Tt(e){let t=process.env[e];if(t===void 0||t==="")return;let n=Number(t);return Number.isFinite(n)&&n>0?n:void 0}function Se(e){return Math.round(e*10)/10}function pn(e,t){let n=Tt("FAST_CACHE_SPAWN_EPOCH_MS"),r=Tt("FAST_CACHE_BOOTSTRAP_LOADED_MS"),i=Tt("FAST_CACHE_BOOTSTRAP_HANDOFF_MS"),s=n??Ke.timeOriginMs,a=Ke.timeOriginMs+t,o={};if(r!==void 0)o.startupSpawnToBootstrapLoadedMs=Se(r-s),o.startupBootstrapLoadedToHandoffMs=i!==void 0?Se(i-r):0;else o.startupSpawnToBootstrapLoadedMs=0,o.startupBootstrapLoadedToHandoffMs=0;if(i!==void 0)o.startupHandoffToRuntimeMs=Se(Ke.timeOriginMs-i);else o.startupHandoffToRuntimeMs=0;return o.startupRuntimeToFirstModuleMs=Se(Ke.firstModulePerfMs),o.startupFirstModuleToEntryMs=Se(e-Ke.firstModulePerfMs),o.startupEntryToMetricsBeginMs=Se(t-e),o.startupSpawnToMetricsBeginMs=Se(a-s),o}var Mt=globalThis.fetch;if(process.platform!=="win32"&&process.env.FAST_CACHE_PRECONNECT!=="0"&&Mt&&typeof Mt.preconnect==="function")for(let e of["ACTIONS_RESULTS_URL","ACTIONS_CACHE_URL"]){let t=process.env[e];if(!t)continue;try{let n=Mt.preconnect(t);if(n&&typeof n.catch==="function")n.catch(()=>{return})}catch{}}pe();Q();pe();Q();function ti(){let e=process.env.GITHUB_SERVER_URL;if(!e)return!1;let t=new URL(e).hostname.toLowerCase();return t!=="github.com"&&![".ghe.com",".localhost"].some((n)=>t.endsWith(n))}function Je(){if(ti())return"v1";return process.env.ACTIONS_CACHE_SERVICE_V2?"v2":"v1"}function ct(){if(Je()==="v2")return process.env.ACTIONS_RESULTS_URL||"";return process.env.ACTIONS_CACHE_URL||process.env.ACTIONS_RESULTS_URL||""}function xn(){if(Je()==="v2")return!!process.env.ACTIONS_RESULTS_URL;return!!process.env.ACTIONS_CACHE_URL}var ni=["none","read","write","write-only"];function dt(){return(process.env.ACTIONS_CACHE_MODE||"").trim().toLowerCase()}function Ln(e=dt()){if(!ni.includes(e))return!0;return e==="write"||e==="write-only"}function xe(){let e=process.env.ACTIONS_RUNTIME_TOKEN;if(!e)throw Error("Unable to get the ACTIONS_RUNTIME_TOKEN env variable");return e}pe();ae();oe();Q();Pe();import{chmodSync as go,closeSync as yo,constants as wi,fchmodSync as wo,futimesSync as ko,lstatSync as bo,mkdirSync as vo,openSync as Eo,realpathSync as Co,unlinkSync as _o,utimesSync as Ao,writeSync as xo,writevSync as Lo}from"node:fs";oe();Q();mt();import{createRequire as yi}from"node:module";var io=yi(import.meta.url);var Oo=Promise.resolve();var No=wi.O_NOFOLLOW??0;oe();import{constants as $t}from"node:fs";import{readdir as ki,realpath as bi,stat as zn}from"node:fs/promises";import*as Gt from"node:os";import*as V from"node:path";var vi=/[*?[]/;function pt(){let e=process.env.GITHUB_WORKSPACE;return e?V.resolve(e):process.cwd()}function Ei(e){if(e==="~")return Gt.homedir();if(e.startsWith("~/")||e.startsWith("~\\"))return V.join(Gt.homedir(),e.slice(2));return e}function Si(e){let t=e.trim();if(!t)return t;t=Ei(t);let n=t.split(/[\\/]+/);for(let r=0;r<n.length;r++){if(n[r]==="..")throw new ge(`Invalid pattern '${e}'. Relative pathing '.' and '..' is not allowed.`);if(n[r]==="."&&r!==0)throw new ge(`Invalid pattern '${e}'. Relative pathing '.' and '..' is not allowed.`)}return t}function Ci(e){let t=e.trim(),n=!1;while(t.startsWith("!"))n=!n,t=t.slice(1).trim();return{negate:n,value:t}}function _i(e,t){return V.isAbsolute(e)?V.normalize(e):V.resolve(t,e)}function Ai(e){return vi.test(e)}function xi(e){let t=e.replace(/\\/g,"/"),n="";for(let r=0;r<t.length;r++){let i=t[r];if(i==="*")if(t[r+1]==="*")if(r++,t[r+1]==="/")r++,n+="(?:.*/)?";else n+=".*";else n+="[^/]*";else if(i==="?")n+="[^/]";else if(i==="["){let s=r+1;if(t[s]==="!"||t[s]==="^")s++;if(t[s]==="]")s++;while(s<t.length&&t[s]!=="]")s++;if(s>=t.length)n+="\\[";else{let a=t.slice(r+1,s);if(a.startsWith("!"))a=`^${a.slice(1)}`;n+=`[${a}]`,r=s}}else if("\\^$+.|(){}".includes(i))n+=`\\${i}`;else n+=i}return new RegExp(`^${n}$`)}function Hn(e,t){let n=e.replace(/\\/g,"/"),r=t.replace(/\\/g,"/"),i=globalThis.Bun;if(i?.Glob)try{return new i.Glob(n).match(r)}catch{}return xi(n).test(r)}async function Li(e,t){let n=globalThis.Bun;if(!n?.Glob)return Ti(e,t);let r=[],i=new n.Glob(e);for await(let s of i.scan({cwd:t,dot:!0,onlyFiles:!1,followSymlinks:!1,absolute:!1}))r.push(s);return r}async function $n(e,t,n,r,i){i?.throwIfAborted();let s;try{s=await bi(e)}catch{s=e}if(r.has(s))return;r.add(s);let a;try{a=await ki(e,{withFileTypes:!0})}catch{return}for(let o of a){let c=V.join(e,o.name),d=V.relative(e,c).split(V.sep).join("/");if(Hn(t,d))n.push(c);if(o.isDirectory())await $n(c,t,n,r,i)}}async function Ti(e,t){let n=[];return await $n(t,e.split(V.sep).join("/"),n,new Set),n}async function Vt(e){try{return await zn(e),!0}catch{return!1}}async function Vn(e,t=pt(),n){let r=[],i=[];for(let c of e){if(!c)continue;let d=c.trim();if(!d||d.startsWith("#"))continue;let{negate:u,value:p}=Ci(d);if(!p)continue;let h=Si(p),f=_i(h,t);if(u)i.push(f);else r.push(f)}let s=new Set;for(let c of r){n?.throwIfAborted();let d=V.parse(c),p=c.slice(d.root.length).split(V.sep).filter(Boolean),h=0;for(let m of p){if(Ai(m))break;h++}let f=h>0?V.join(d.root,...p.slice(0,h)):d.root;if(h===p.length){if(await Vt(f))s.add(f);continue}let g=p.slice(h).join("/")||"**",v;try{v=await zn(f)}catch{continue}if(!v.isDirectory())continue;let C=await Li(g,f);for(let m of C){let k=V.resolve(f,m);if(await Vt(k))s.add(k)}if(/(^|\/)\*\*$/.test(g)&&await Vt(f))s.add(f)}let a=[];for(let c of[...s].sort()){let d=!1;for(let u of i)if(Hn(u,c)){d=!0;break}if(!d)a.push(c)}let o=a.map((c)=>{let d=V.relative(t,c);return d===""?".":d.split(V.sep).join("/")});return{roots:a,names:o,workspace:t}}var Uo=$t.S_IXUSR|$t.S_IXGRP|$t.S_IXOTH;ae();Q();Pe();mt();bt();import{createReadStream as lr,createWriteStream as hs,mkdtempSync as ms,rmSync as ur,statSync as vt}from"node:fs";import{pipeline as ps}from"node:stream/promises";import{spawn as gs}from"node:child_process";import*as Me from"node:path";import{tmpdir as ys}from"node:os";function ws(){return{entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0}}function ks(e){let t=Buffer.allocUnsafe(8+e.byteLength);return t.writeUInt32LE(407710288,0),t.writeUInt32LE(e.byteLength,4),Buffer.from(e).copy(t,8),t}function ze(e){return ks(Buffer.from(JSON.stringify(e),"utf8"))}var en=new Uint8Array([81,42,77,24,0,0,0,0]);async function fr(e,t){async function*n(){yield*e}let r=[];for await(let i of Le(n(),t))r.push(Buffer.from(i));return Buffer.concat(r)}function bs(e,t){let n=We(t.root,e.workspace);return{name:n.endsWith("/")?n:`${n}/`,mode:t.rootStat.mode&4095,uid:t.rootStat.uid,gid:t.rootStat.gid,size:0,mtime:ye(t.rootStat),type:"dir",linkname:"",uname:"",gname:"",devmajor:0,devminor:0}}function vs(e){let t=De(e,{paxPrefix:Me.basename(e.name)||"entry"});return[...t.preamble,t.header]}function hr(e,t,n){if(t==="gzip")return;let r=n===void 0?et(e):n;if(!r)return;return Es(e,r)}async function*Es(e,t){let n=bs(e,t),r=ms(Me.join(ys(),"fast-cache-frame-")),i=process.env.FAST_CACHE_FRAGMENT_SCRIPT||"",s=i?[i,"--write-fragment"]:["--write-fragment"],a=t.groups.map((L,P)=>({index:P,group:L,output:Me.join(r,`${P}.zst`),sidecar:Me.join(r,`${P}.json`),stderr:[],settledBytes:0,readBytes:0,removed:!1,started:!1})),o=ws(),c=[],d=0,u=0,p=0,h=4194304,f=0,g=0,v=0,C=0,m=0,k=0,N=0,x=0,O=0,M=[];function R(){if(!se())return;let L=0;for(let P of a){if(P.removed)continue;try{L+=vt(P.output).size}catch{}}if(C++,L<=v)return;v=L;try{let P=process.memoryUsage();m=P.heapUsed,k=P.arrayBuffers,N=P.external,x=P.rss}catch{}}let G=Math.max(1,Math.min(a.length,parseInt(process.env.FAST_CACHE_FRAGMENT_CONCURRENCY??"0",10)||a.length)),B=0,W=0,U=0,z=!1;function Y(){while(!z&&U<a.length&&B<G){let L=a[U++];if(L.started=!0,B++,B>W)W=B;let P=gs(process.execPath,[...s,L.output,e.workspace,...L.group],{env:{...process.env,FAST_CACHE_FRAGMENT_COMPRESSION:"zstd",FAST_CACHE_ZSTD_WORKERS:"0",FAST_CACHE_DEFERRED_HARDLINKS:L.sidecar},stdio:["ignore","ignore","pipe"]});L.child=P,P.stderr?.on("data",(H)=>L.stderr.push(H));let he=new Promise((H,Ee)=>{P.on("error",Ee),P.on("exit",(_)=>H(_??1))});L.exited=he,he.then((H)=>{if(B--,H!==0)z=!0;else{try{L.settledBytes=vt(L.output).size}catch{L.settledBytes=0}if(f+=L.settledBytes,M.push(L.settledBytes),u+=L.settledBytes,u>p)p=u;R()}Y()}).catch(()=>{B--,z=!0,Y()})}}Y();try{yield ze({t:"FCA",v:1});let P=await fr(vs(n),"zstd-without-long");yield ze({t:"f",k:"root",n:P.byteLength}),yield P;for(let _ of a){Y();let y=_.exited;if(!y)throw Error(`Save fragment ${_.index} was never started`);let S=await y;if(S!==0)throw Error(`Save fragment failed (${S}): ${Buffer.concat(_.stderr).toString("utf8").slice(-2e3)}`);let F=Qt(_.sidecar);kt(o,F.stats),d+=(F.cpuUserMs??0)+(F.cpuSystemMs??0);for(let b of F.linkedPaths)c.push(b);u-=_.settledBytes,_.settledBytes=0;let w=vt(_.output).size;yield ze({t:"f",k:"fragment",n:w}),R();let E=lr(_.output),A=0;for await(let b of E){if(g+=b.byteLength,_.readBytes+=b.byteLength,b.byteLength>O)O=b.byteLength;if(A+=b.byteLength,A>=h)A=0,R();yield b}_.removed=!0,ur(_.output,{force:!0}),R()}if(c.length){let _=Zt(e,c,o),y=Me.join(r,"linked.zst");await ps(Le(_,"zstd-without-long"),hs(y)),yield ze({t:"f",k:"links",n:vt(y).size}),yield*lr(y)}let H=await fr([Ie],"zstd-without-long");yield ze({t:"f",k:"tail",n:H.byteLength}),yield H,o.entries++,o.directories+=1,ne("archive.uncompressed",o.uncompressedBytes),e.onFileBytes?.(o.uncompressedBytes),yield ze({t:"end"}),l("parallelFragments",t.groups.length),l("frameEstimatedBytes",t.estimatedBytes),l("frameConcurrencyLimit",G),l("frameConcurrencyMax",W),l("deferredHardlinks",o.hardlinks),l("framedArchive",!0),l("frameWorkerCpuMs",d),l("frameOrderWaitMaxBytes",p),l("frameSpoolWrittenBytes",f),l("frameSpoolReadBytes",g),l("frameSpoolMaxBytes",v),l("frameSpoolSamples",C),l("frameSpoolMaxHeapUsedBytes",m),l("frameSpoolMaxArrayBuffersBytes",k),l("frameSpoolMaxExternalBytes",N),l("frameSpoolMaxRssBytes",x),l("frameSpoolMaxReadChunkBytes",O),l("frameSpoolFragmentBytes",M),e.onStats?.(o)}finally{for(let L of a)if(L.child&&L.child.exitCode===null)L.child.kill("SIGKILL");ur(r,{recursive:!0,force:!0})}}Q();Pe();ae();import{createHash as Cs}from"node:crypto";import{accessSync as _s,constants as As,statSync as xs}from"node:fs";import*as mr from"node:path";function Ls(e){let t=globalThis.Bun?.CryptoHasher;if(t)try{return new t("sha256").update(e).digest("hex")}catch{}return Cs("sha256").update(e).digest("hex")}function Et(e,t,n=!1,r=process.platform){let i=e.slice();if(t)i.push(t);if(r==="win32"&&!n)i.push("windows-only");return i.push(Tn),Ls(i.join("|"))}function Ts(e){let t=process.env.PATH??"",n=process.platform==="win32"?";":":",r=process.platform==="win32"?(process.env.PATHEXT??".EXE;.CMD;.BAT;.COM").split(";"):[""];for(let i of t.split(n)){if(!i)continue;for(let s of r){let a=mr.join(i,`${e}${s}`);try{if(!xs(a).isFile())continue;if(process.platform!=="win32")_s(a,As.X_OK);return a}catch{}}}return}function tn(){let e=(process.env.FAST_CACHE_COMPRESSION??"").trim().toLowerCase();if(e==="gzip")return"gzip";if(e==="zstd"||e==="zstd-without-long")return"zstd-without-long";let t=globalThis.Bun?.which;if(typeof t==="function")try{if(t("zstd"))return"zstd-without-long";return"gzip"}catch{}return Ts("zstd")?"zstd-without-long":"gzip"}ae();oe();pe();pe();ae();oe();Q();Q();import*as Ct from"node:https";import*as wr from"node:tls";var Ms=[8,0,3,6,19,31,12,4,11,14,5,32,2,10,7,13,15,30,1,18,9,16,17],nn=Ms.map((e)=>`productionresultssa${e}.blob.core.windows.net`),pr=0,Rs=50,Os=120,Ns=3e3,Fs=3e4;function gr(){let e=process.env.FAST_CACHE_PRECONNECT_COUNT,t=e===void 0?pr:Number(e);if(!Number.isFinite(t))return nn.slice(0,pr);return nn.slice(0,Math.max(0,Math.min(nn.length,Math.floor(t))))}function kr(){let e=Number(process.env.FAST_CACHE_PRECONNECT_WAIT_MS);return Number.isFinite(e)&&e>=0?e:Os}var fe=!1,rn=0,He=0,ce,ve,$e,St=[],tt=0,yr=0;function Ps(){if(process.platform==="win32")return!0;if(process.env.FAST_CACHE_PRECONNECT==="0")return!0;for(let e of["HTTPS_PROXY","https_proxy","HTTP_PROXY","http_proxy","ALL_PROXY","all_proxy"])if(process.env[e])return!0;if(typeof Bun>"u"||typeof Bun.connect!=="function")return!0;return!1}function Bs(){let e=Number(process.env.FAST_CACHE_PRECONNECT_THRESHOLD_MS);return Number.isFinite(e)&&e>=0?e:Rs}function Ds(e,t){let n=performance.now();return new Promise((r,i)=>{let s=!1,a=setTimeout(()=>{if(s)return;s=!0,i(Error("TCP probe timed out"))},3e3);a.unref?.();let o=Bun.connect;o({hostname:e,port:t,socket:{open(c){if(s)return;s=!0,clearTimeout(a);let d=performance.now()-n;try{if(typeof c.end==="function")c.end();else c.terminate?.()}catch{}r(d)},data(){},close(){},error(){}}}).catch((c)=>{if(s)return;s=!0,clearTimeout(a),i(c)})})}function nt(e){if(e.timer)clearTimeout(e.timer),e.timer=void 0;try{e.socket.destroy()}catch{}}function sn(){if($e)clearTimeout($e),$e=void 0;St=[]}function Is(e,t,n){let r=wr.connect({host:e,port:443,servername:e,rejectUnauthorized:!0,ALPNProtocols:["http/1.1"]}),i={host:e,socket:r,ready:Promise.resolve()};i.ready=new Promise((s,a)=>{i.timer=setTimeout(()=>{if(i.readyMs!==void 0||i.error)return;i.error="preconnect timed out",nt(i),a(Error(i.error))},Ns),i.timer.unref?.(),r.once("secureConnect",()=>{if(i.error)return;if(i.timer)clearTimeout(i.timer),i.timer=void 0;i.readyMs=performance.now()-n,s()}),r.once("error",(o)=>{if(i.error)return;if(i.timer)clearTimeout(i.timer),i.timer=void 0;i.error=String(o),a(o)})}),i.ready.catch(()=>{return}),r.on("error",()=>{return}),t.set(e,i),tt++,l("uploadPreconnectLaunched",tt)}function Us(e){let t=new Map,n=performance.now();yr=e.length,tt=0,St=e.slice(),l("uploadPreconnectPlanned",yr),l("uploadPreconnectLaunched",0);let r=Number(process.env.FAST_CACHE_PRECONNECT_BATCH),i=Number.isFinite(r)&&r>=1?Math.floor(r):4,s=Number(process.env.FAST_CACHE_PRECONNECT_STAGGER_MS),a=Number.isFinite(s)&&s>=0?Math.floor(s):10,o=()=>{$e=void 0;let c=St.splice(0,i);for(let d of c)Is(d,t,n);if(St.length>0)$e=setTimeout(o,a),$e.unref?.()};return o(),t}function br(){if(fe||Ps())return;if(!process.env.ACTIONS_CACHE_SERVICE_V2)return;if(gr().length===0)return;let e=process.env.ACTIONS_RESULTS_URL;if(!e)return;let t;try{t=new URL(e)}catch{return}if(t.protocol!=="https:"||t.port)return;fe=!0,rn=performance.now();let n=++He,r=Bs(),i=!1,s=!1,a=()=>{if(i)return;i=!0;let u=gr();if(l("uploadPreconnectCandidateDelayMs",Math.round((performance.now()-rn)*10)/10),u.length===0){l("uploadPreconnectCandidates",0),l("uploadPreconnectPlanned",0),fe=!1;return}ce=Us(u),l("uploadPreconnectCandidates",ce.size)},o=!1,c=()=>{if(n!==He||!fe||s)return;if(!o){o=!0,setTimeout(c,0).unref?.();return}a()},d=setTimeout(c,r);d.unref?.(),Ds(t.hostname,443).then((u)=>{if(s=!0,clearTimeout(d),n!==He||!fe)return;if(l("uploadPreconnectProbeMs",Math.round(u*10)/10),u>r)a();else{if(ce){sn();for(let p of ce.values())nt(p);ce=void 0}fe=!1}},()=>{if(s=!0,clearTimeout(d),n!==He)return;if(!ce)fe=!1})}function vr(e){if(ve)ve.release();sn();let t=ce;if(ce=void 0,He++,!t){fe=!1;return}let n=e.toLowerCase(),r=t.get(n);l("uploadPreconnectHost",n),l("uploadPreconnectCandidates",tt),l("uploadPreconnectLaunchedAtClaim",tt),l("uploadPreconnectClaimed",r!==void 0),l("uploadPreconnectClaimMs",Math.round((performance.now()-rn)*10)/10),l("uploadPreconnectReadyMs",r?.readyMs===void 0?null:Math.round(r.readyMs*10)/10);for(let a of t.values())if(a!==r)nt(a);if(fe=!1,!r)return;let i=!1,s={host:n,socket:r.socket,ready:r.ready,isReady:()=>r.readyMs!==void 0&&!r.error,isUsable:()=>!r.error&&!r.socket.destroyed,release:()=>{if(i)return;if(i=!0,nt(r),ve===s)ve=void 0}};return ve=s,s}function _t(){if(He++,fe=!1,sn(),ce){for(let e of ce.values())nt(e);ce=void 0}if(ve)ve.release(),ve=void 0}class Er extends Ct.Agent{socket;constructor(e){super({keepAlive:!1,maxSockets:1}),this.socket=e}createConnection(e,t){let n=this.socket;if(this.socket=void 0,n)return n;return super.createConnection(e,t)}}function Sr(e,t,n,r,i){let s=new URL(e);if(s.protocol!=="https:")return Promise.reject(Error("preconnected upload requires https"));let a=Number(process.env.FAST_CACHE_SOCKET_TIMEOUT_MS),o=Number.isFinite(a)&&a>0?a:Fs,c=new Er(r.socket),d=Buffer.isBuffer(t)?t:Buffer.from(t.buffer,t.byteOffset,t.byteLength);return new Promise((u,p)=>{let h=!1,f=(C,m)=>{if(h)return;if(h=!0,i?.removeEventListener("abort",v),C)p(C);else u(m)},g=Ct.request({protocol:"https:",hostname:s.hostname,port:s.port||443,path:`${s.pathname}${s.search}`,method:"PUT",agent:c,signal:i,headers:{...n,"Content-Length":String(d.byteLength)}},(C)=>{let m=[],k=0;C.on("data",(N)=>{if(k>=65536)return;let x=Buffer.from(N),O=Math.min(x.byteLength,65536-k);m.push(x.subarray(0,O)),k+=O}),C.on("error",(N)=>f(N)),C.on("aborted",()=>f(Error("upload response aborted"))),C.on("end",()=>{if(C.complete===!1){f(Error("upload response incomplete"));return}f(null,{status:C.statusCode??0,statusText:C.statusMessage??"",body:Buffer.concat(m).toString("utf8")})})});function v(){g.destroy(Error("upload aborted"))}if(i?.aborted)v();else i?.addEventListener("abort",v,{once:!0});g.setTimeout(o,()=>{g.destroy(Error("upload timed out"))}),g.on("error",(C)=>f(C)),g.end(d)}).finally(()=>{c.destroy(),r.release()})}function Ge(e){return new Promise((t)=>setTimeout(t,e))}function Ar(e){if(process.platform==="win32"||process.env.FAST_CACHE_PRECONNECT==="0")return;let t=globalThis.fetch;if(!t||typeof t.preconnect!=="function")return;try{let n=t.preconnect(e);if(n&&typeof n.catch==="function")n.catch(()=>{return})}catch{}}function Ve(e){return e===429||e===502||e===503||e===504||e>=500}var re={requests:0,retries:0,status429:0,status503:0};function an(e,t){if(re.requests++,e===429)re.status429++;if(e===503)re.status503++;if(t)re.retries++}function xr(e,t){return`${e.endsWith("/")?e:`${e}/`}${t}`}async function rt(e,t,n={}){let r=n.attempts??On,i=n.delayMs??Nn,s;for(let a=1;a<=r;a++){let o=new Headers(t.headers);if(o.set("User-Agent",lt),n.token)o.set("Authorization",`Bearer ${n.token}`);for(let[c,d]of Object.entries(n.headers??{}))o.set(c,d);try{let c=await fetch(e,{...t,headers:o,signal:n.signal});an(c.status,!c.ok&&a<r&&Ve(c.status));let d=await c.text(),u;try{u=d?JSON.parse(d):{}}catch{u={}}if(c.ok)return{status:c.status,headers:c.headers,body:u,text:d};let p=u.message??u.msg??d??`Cache service responded with ${c.status}`;if(a<r&&Ve(c.status)){Z(`HTTP ${c.status} from ${e}; retrying in ${i} ms`),await Ge(i),s=new K(p,c.status);continue}throw new K(p,c.status)}catch(c){if(c instanceof K&&!Ve(c.statusCode??0))throw c;if(s=c,a<r){Z(`Request to ${e} failed: ${c.message}; retrying`),await Ge(i);continue}throw c}}throw s instanceof Error?s:Error(String(s))}function Ws(e){let t=0;for(let n of e)t+=n.byteLength;return t}function zs(e,t){let n=e.slice(),r=0;return new ReadableStream({pull(i){while(r<n.length){let s=n[r++];if(s.byteLength>0){i.enqueue(s);return}}if(t)t.settled=!0;i.close()},cancel(){if(t)t.settled=!0}})}function Lr(e,t,n){if(t===0){if(n)n.settled=!0;return{body:new Uint8Array(0)}}return{body:zs(e,n),duplex:"half"}}class Tr{blockSize;capacity;free=[];allocated=0;constructor(e,t){this.blockSize=e;this.capacity=t}acquire(){let e=this.free.pop();if(e)return e;if(this.allocated>=this.capacity)throw Error(`Upload buffer pool exhausted (${this.capacity} blocks of ${this.blockSize} bytes)`);return this.allocated++,Buffer.allocUnsafe(this.blockSize)}release(e){this.free.push(e)}stats(){return{capacity:this.capacity,allocated:this.allocated,free:this.free.length}}}class on{blockSize;parts=[];used=0;pooled;mode;pool;copiedBytes=0;ownedBytes=0;compactedBytes=0;quarantined=0;constructor(e,t){this.blockSize=e;this.pool=new Tr(e,t+1)}get pending(){return this.used}append(e,t,n,r){if(this.used===0&&this.mode===void 0)this.mode=r?"owned":"pooled";let i=e.subarray(t,t+n);if(this.mode==="owned"){if(r)if(e.buffer.byteLength>n*2)i=Buffer.from(i),this.compactedBytes+=n;else this.ownedBytes+=n;else i=Buffer.from(i),this.copiedBytes+=n;this.parts.push(i)}else{let s=this.pooled;if(!s)s=this.pool.acquire(),this.pooled=s;s.set(i,this.used),this.copiedBytes+=n}this.used+=n}take(){if(this.used===0)return;if(this.pooled)this.parts.push(this.pooled.subarray(0,this.used));let e={parts:this.parts,size:this.used,pooled:this.pooled};return this.parts=[],this.used=0,this.pooled=void 0,e}release(e,t=!0){if(e.parts.length=0,e.pooled){if(t)this.pool.release(e.pooled);else this.quarantined++;e.pooled=void 0}}stats(){let e=this.pool.stats();return{uploadBufferPoolCapacity:e.capacity,uploadBufferPoolAllocated:e.allocated,uploadBufferPoolQuarantined:this.quarantined,uploadSinkCopiedBytes:this.copiedBytes,uploadSinkOwnedBytes:this.ownedBytes,uploadSinkCompactedBytes:this.compactedBytes}}}function Hs(e){let t=e.status===429||e.status===502||e.status===503||e.status===504||e.status>=500;if(an(e.status,t),e.status<200||e.status>=300)throw new K(e.body||`Upload failed with ${e.status}`,e.status)}function $s(e,t,n){if(e.isReady())return Promise.resolve(e.isUsable());if(!e.isUsable()||t<=0||n?.aborted)return Promise.resolve(!1);return new Promise((r)=>{let i=!1,s=(c)=>{if(i)return;i=!0,clearTimeout(o),n?.removeEventListener("abort",a),r(c)},a=()=>s(!1),o=setTimeout(()=>s(!1),t);o.unref?.(),n?.addEventListener("abort",a,{once:!0}),e.ready.then(()=>s(e.isUsable()),()=>s(!1))})}async function Vs(e,t,n,r,i){let s=()=>{ne("upload",t.byteLength),r.onUploaded?.(t.byteLength)};if(!i.isUsable()){l("uploadPreconnectUsed","unusable"),i.release(),await Re(e,t,n,r);return}if(r.signal?.aborted){i.release(),await Re(e,t,n,r);return}let a=i.isReady(),o=performance.now(),c=await $s(i,kr(),r.signal);if(l("uploadPreconnectWaitMs",Math.round((performance.now()-o)*10)/10),!c){l("uploadPreconnectUsed","timeout"),i.release(),await Re(e,t,n,r);return}try{let d=await Sr(e,t,n,i,r.signal);Hs(d),l("uploadPreconnectUsed",a?"ready":"waited"),s();return}catch(d){if(l("uploadPreconnectUsed","failed"),i.release(),r.signal?.aborted)throw d}await Re(e,t,n,r)}async function Re(e,t,n,r,i){let s=Array.isArray(t)?t:void 0,a=s?Ws(s):t.byteLength,o=4,c;for(let d=1;d<=4;d++){let u=s&&a>0?{settled:!1}:void 0;try{let p={method:"PUT",headers:{...n,"Content-Length":String(a)},signal:r.signal};if(s){let g=Lr(s,a,u);if(p.body=g.body,g.duplex)p.duplex=g.duplex}else p.body=t;let h;try{h=await fetch(e,p)}finally{if(u&&!u.settled&&i)i.settled=!1}if(an(h.status,!h.ok&&d<4&&Ve(h.status)),h.ok){ne("upload",a),r.onUploaded?.(a),await h.arrayBuffer().catch(()=>{return});return}let f=await h.text().catch(()=>"");if(d<4&&Ve(h.status)){await Ge(250*d),c=new K(f||`Upload failed with ${h.status}`,h.status);continue}throw new K(f||`Upload failed with ${h.status}`,h.status)}catch(p){if(c=p,r.signal?.aborted)throw p;if(d<4){await Ge(250*d);continue}throw p}}throw c instanceof Error?c:Error(String(c))}function Gs(e){return Buffer.from(e.toString(16).padStart(16,"0"),"ascii").toString("base64")}function Cr(e,t){let n=new URL(e);for(let[r,i]of Object.entries(t))n.searchParams.set(r,i);return n.toString()}class cn{url;blockSize;concurrency;signal;startedAt;builder;index=0;ids=[];inflight=new Set;startedBlocks=!1;totalSize=0;uploadRequestMs=0;firstUploadAt;failure;preconnected;constructor(e,t={}){this.url=e,this.blockSize=Math.max(4194304,t.blockSize??33554432),this.concurrency=Math.max(1,t.concurrency??6),this.signal=t.signal,this.startedAt=t.startedAt,this.builder=new on(this.blockSize,this.concurrency);try{let n=new URL(e);if(l("uploadHost",n.hostname),n.protocol==="https:")this.preconnected=vr(n.hostname)}catch{}if(!this.preconnected)Ar(this.url)}async write(e,t={}){this.totalSize+=e.byteLength;let n=t.owned===!0,r=0;while(r<e.byteLength){let i=Math.min(e.byteLength-r,this.blockSize-this.builder.pending);if(this.builder.append(e,r,i,n),r+=i,this.builder.pending===this.blockSize)await this.flushBlock()}}async flushBlock(){let e=this.builder.take();if(!e)return;if(this.preconnected)this.preconnected.release(),this.preconnected=void 0;this.startedBlocks=!0;let t=this.index++,n=Gs(t);this.ids.push(n);let r=Cr(this.url,{comp:"block",blockid:n});if(this.firstUploadAt===void 0)this.firstUploadAt=performance.now();let i=performance.now(),s={settled:!0},a;if(a=Re(r,e.parts,{"x-ms-blob-type":"BlockBlob","x-ms-version":"2023-11-03","Content-Type":"application/octet-stream"},{signal:this.signal},s).then(()=>{this.builder.release(e,s.settled)},(o)=>{throw this.builder.release(e,!1),this.failure??=o,o}).finally(()=>{this.uploadRequestMs+=performance.now()-i,this.inflight.delete(a)}),a.catch(()=>{return}),this.inflight.add(a),this.inflight.size>=this.concurrency)await Promise.race(this.inflight)}async finish(){if(!this.startedBlocks){let e=this.builder.take(),t=e?.parts??[];if(this.firstUploadAt===void 0)this.firstUploadAt=performance.now();let n=performance.now(),r=Buffer.concat(t),i=this.preconnected;this.preconnected=void 0;let s={"x-ms-blob-type":"BlockBlob","x-ms-version":"2023-11-03","Content-Type":"application/octet-stream"};try{if(i)await Vs(this.url,r,s,{signal:this.signal},i);else await Re(this.url,r,s,{signal:this.signal})}finally{if(i?.release(),e)this.builder.release(e,!0)}this.uploadRequestMs+=performance.now()-n}else{await this.flushBlock();while(this.inflight.size>0){let r=(await Promise.allSettled([...this.inflight])).find((i)=>i.status==="rejected");if(r)throw r.reason}if(this.failure!==void 0)throw this.failure;let e='<?xml version="1.0" encoding="utf-8"?><BlockList>'+this.ids.map((n)=>`<Latest>${n}</Latest>`).join("")+"</BlockList>",t=Cr(this.url,{comp:"blocklist"});await Re(t,Buffer.from(e,"utf8"),{"x-ms-version":"2023-11-03","Content-Type":"application/xml"},{signal:this.signal})}if(this.preconnected)this.preconnected.release(),this.preconnected=void 0;l("uploadRequestMs",this.uploadRequestMs),l("uploadBytes",this.totalSize),l("httpRequests",re.requests),l("httpRetries",re.retries),l("http429",re.status429),l("http503",re.status503);for(let[e,t]of Object.entries(this.builder.stats()))l(e,t);if(this.startedAt!==void 0&&this.firstUploadAt!==void 0)l("firstUploadMs",this.firstUploadAt-this.startedAt);return{size:this.totalSize}}}class dn{url;chunkSize;concurrency;token;signal;builder;offset=0;inflight=new Set;totalSize=0;uploadRequestMs=0;failure;constructor(e,t={}){this.url=e,this.chunkSize=Math.max(1,t.uploadChunkSize??t.blockSize??33554432),this.concurrency=Math.max(1,t.concurrency??4),this.token=t.token,this.signal=t.signal,this.builder=new on(this.chunkSize,this.concurrency),Ar(this.url)}async write(e,t={}){this.totalSize+=e.byteLength;let n=t.owned===!0,r=0;while(r<e.byteLength){let i=Math.min(e.byteLength-r,this.chunkSize-this.builder.pending);if(this.builder.append(e,r,i,n),r+=i,this.builder.pending===this.chunkSize)await this.flush()}}async flush(){let e=this.builder.take();if(!e)return;let t=e.size,n=this.offset,r=n+t-1;this.offset+=t;let i={"Content-Type":"application/octet-stream","Content-Range":`bytes ${n}-${r}/*`,"Content-Length":String(t)};if(this.token)i.Authorization=`Bearer ${this.token}`;let s={settled:!0},a;if(a=(async()=>{let o=performance.now(),c;for(let d=1;d<=3;d++){let u={settled:!1},p=Lr(e.parts,t,u),h={method:"PATCH",headers:{...i,"User-Agent":lt},body:p.body,signal:this.signal};if(p.duplex)h.duplex=p.duplex;let f;try{f=await fetch(this.url,h)}catch(v){if(!u.settled)s.settled=!1;if(c=v,this.signal?.aborted)throw v;if(d===3)throw v;await Ge(250*d);continue}if(!u.settled)s.settled=!1;if(f.ok){ne("upload",t),await f.arrayBuffer().catch(()=>{return}),this.uploadRequestMs+=performance.now()-o;return}let g=await f.text().catch(()=>"");if(c=new K(g||`Cache service responded with ${f.status} during upload chunk`,f.status),this.signal?.aborted)throw c;if(!Ve(f.status)||d===3)throw c;await Ge(250*d)}throw c instanceof Error?c:Error(String(c))})().then(()=>{this.builder.release(e,s.settled)},(o)=>{throw this.builder.release(e,!1),this.failure??=o,o}).finally(()=>{this.inflight.delete(a)}),a.catch(()=>{return}),this.inflight.add(a),this.inflight.size>=this.concurrency)await Promise.race(this.inflight)}async finish(){await this.flush();while(this.inflight.size>0){let t=(await Promise.allSettled([...this.inflight])).find((n)=>n.status==="rejected");if(t)throw t.reason}if(this.failure!==void 0)throw this.failure;l("uploadRequestMs",this.uploadRequestMs),l("uploadBytes",this.totalSize),l("httpRequests",re.requests),l("httpRetries",re.retries),l("http429",re.status429),l("http503",re.status503);for(let[e,t]of Object.entries(this.builder.stats()))l(e,t);return{size:this.totalSize}}}function ln(e){let t=ct();if(!t)throw Error("Cache Service Url not found, unable to restore cache.");return xr(t,`_apis/artifactcache/${e}`)}var Mr="application/json;api-version=6.0-preview.1";async function Rr(e,t,n,r,i){let s=Et(t,n,r),a={key:e,version:s};if(i!==void 0)a.cacheSize=i;let o;try{o=await rt(ln("caches"),{method:"POST",headers:{"Content-Type":"application/json",Accept:Mr},body:JSON.stringify(a)},{token:xe(),attempts:2})}catch(c){if(c instanceof K&&c.message.includes(Fn))throw new be(`Unable to reserve cache with key ${e}. More details: ${c.message}`);if(c instanceof K&&c.statusCode===400)throw new ee(c.message);if(c instanceof K&&c.statusCode!==void 0)throw new ee(`Unable to reserve cache with key ${e}, another job may be creating this cache.`);throw c}if(!o.body.cacheId)throw new ee(`Unable to reserve cache with key ${e}, another job may be creating this cache. More details: ${o.body.message??""}`);return{cacheId:o.body.cacheId,version:s}}async function Or(e,t){let n=await rt(ln(`caches/${e}`),{method:"POST",headers:{"Content-Type":"application/json",Accept:Mr},body:JSON.stringify({size:t})},{token:xe(),attempts:2});if(n.status<200||n.status>=300)throw Error(`Cache service responded with ${n.status} during commit cache.`)}function Nr(e){return ln(`caches/${e}`)}ae();oe();pe();function Ks(e){let t=ct();if(!t)throw Error("Cache Service Url not found, unable to restore cache.");return new URL(`/twirp/${Rn}/${e}`,t).href}async function Fr(e,t){return(await rt(Ks(e),{method:"POST",headers:{"Content-Type":"application/json",Accept:"application/json"},body:JSON.stringify(t)},{token:xe(),attempts:5,delayMs:3e3})).body}async function Pr(e,t,n,r){let i=Et(t,n,r),s;try{s=await Fr("CreateCacheEntry",{key:e,version:i})}catch(a){let o=a.message??"";if(o.includes("cache write denied:"))throw new be(`Unable to reserve cache with key ${e}. More details: ${o}`);if(a instanceof K)throw new ee(`Unable to reserve cache with key ${e}, another job may be creating this cache.`);throw new ee(`Unable to reserve cache with key ${e}.`)}if(!s.ok){let a=s.message??"";if(a.startsWith("cache write denied:"))throw new be(`Unable to reserve cache with key ${e}. More details: ${a}`);if(a)le(`Cache reservation failed: ${a}`);throw new ee(`Unable to reserve cache with key ${e}, another job may be creating this cache.`)}if(!s.signed_upload_url)throw new ee(`Unable to reserve cache with key ${e}.`);return Ot(s.signed_upload_url),{uploadUrl:s.signed_upload_url,version:i}}async function Br(e,t,n){let r=await Fr("FinalizeCacheEntryUpload",{key:e,version:t,size_bytes:String(n)});if(!r.ok){if(r.message)throw new je(r.message);throw Error(`Unable to finalize cache with key ${e}, another job may be finalizing this cache.`)}let i=parseInt(r.entry_id??"0",10);return Number.isFinite(i)?i:0}ae();oe();Q();var Js=1048576,Vc=256*Js;pe();ae();oe();Q();bt();Q();import{closeSync as js,constants as Ir,lstatSync as Xs,openSync as Zs,readdirSync as Qs,readSync as ea}from"node:fs";import*as Ur from"node:path";import{constants as ta,zstdCompressSync as na}from"node:zlib";var ra=1048576,ia=8388608,sa=Ir.O_NOFOLLOW??0;function At(e,t){let n=process.env[e];if(n===void 0)return t;let r=Number(n);return Number.isFinite(r)&&r>0?r:t}function xt(e,t={}){return{enabled:!1,level:3,threads:"default",skipped:e,entriesScanned:0,observedBytes:0,largeFileFraction:0,sampledFiles:0,sampleBytes:0,ratioL1:1,ratioL3:1,compressMsL1:0,compressMsL3:0,predictedMsL1:0,predictedMsL3:0,scanMs:0,readMs:0,compressMs:0,totalMs:0,truncated:!1,...t}}function Dr(e,t){if(e.length===0)return{bytes:0,ms:0};let n=e.length===1?e[0]:Buffer.concat(e),r=performance.now();return{bytes:na(n,{params:{[ta.ZSTD_c_compressionLevel]:t}}).byteLength,ms:performance.now()-r}}function Wr(e){if(process.env.FAST_CACHE_ADAPTIVE_COMPRESSION==="0")return xt("disabled");if(e.length===0)return xt("no-roots");let t=Math.floor(At("FAST_CACHE_ADAPTIVE_SCAN_LIMIT",1024)),n=Math.max(1,Math.floor(At("FAST_CACHE_ADAPTIVE_SAMPLE_FILES",8))),r=Math.max(4096,Math.floor(At("FAST_CACHE_ADAPTIVE_SAMPLE_BYTES",131072))),i=At("FAST_CACHE_ADAPTIVE_UPLOAD_MBPS",60),s=performance.now(),a=performance.now(),o=[],c=[...e].reverse(),d=0,u=0,p=0,h=!1;while(c.length>0&&d<t){let w=c.pop(),T;try{T=Qs(w)}catch{continue}for(let E of T){if(d>=t){h=!0;break}let A=Ur.join(w,E),b;try{b=Xs(A)}catch{continue}if(d++,b.isDirectory())c.push(A);else if(b.isFile()){if(o.push({path:A,size:b.size}),u+=b.size,b.size>=ra)p+=b.size}}}if(c.length>0)h=!0;let f=performance.now()-a;if(o.length===0||u<ia)return xt("small-or-empty",{entriesScanned:d,observedBytes:u,largeFileFraction:u?p/u:0,scanMs:f,totalMs:performance.now()-s,truncated:h});o.sort((w,T)=>T.size-w.size);let g=[];if(o.length<=n)g.push(...o);else{let w=Math.max(1,Math.ceil(n/2));for(let b=0;b<w;b++)g.push(o[b]);let T=n-g.length,E=w,A=o.length-E;for(let b=0;b<T&&A>0;b++){let D=E+Math.min(A-1,Math.floor((b+.5)*A/T));g.push(o[D])}}let v=performance.now(),C=[],m=0;for(let w of g){if(w.size<=0)continue;let T=[],E=w.size<=r?[0]:w.size<=r*3?[0,Math.max(0,w.size-r)]:[0,Math.floor(w.size/2-r/2),Math.max(0,w.size-r)],A=new Set,b=-1;try{b=Zs(w.path,Ir.O_RDONLY|sa);for(let D of E){if(A.has(D)||D<0||D>=w.size)continue;A.add(D);let X=Math.min(r,w.size-D);if(X<=0)continue;let Oe=Buffer.allocUnsafe(X),q=0;try{while(q<X){let me=ea(b,Oe,q,X-q,D+q);if(me<=0)break;q+=me}}catch{continue}if(q>0)T.push(q===Oe.length?Oe:Oe.subarray(0,q)),m+=q}}catch{}finally{if(b>=0)js(b)}if(T.length>0)C.push({size:w.size,chunks:T,bytes:T.reduce((D,X)=>D+X.byteLength,0)})}let k=performance.now()-v;if(m===0||C.length===0)return xt("no-samples",{entriesScanned:d,observedBytes:u,largeFileFraction:u?p/u:0,scanMs:f,readMs:k,totalMs:performance.now()-s,truncated:h});let N=performance.now(),x=0,O=0,M=0,R=0,G=0,B=0,W=0;for(let w of C){let T=Dr(w.chunks,1),E=Dr(w.chunks,3);B+=T.ms,W+=E.ms,x+=T.bytes,O+=E.bytes;let A=Math.max(1,w.size);M+=T.bytes/w.bytes*A,R+=E.bytes/w.bytes*A,G+=A}let U=performance.now()-N,z=M/G,Y=R/G,L=m/Math.max(B,.05),P=m/Math.max(W,.05),he=i*1024*1024/1e3,H=Math.max(u/L,u*z/he),Ee=Math.max(u/P,u*Y/he),_=u?p/u:0,y=_>=.7;return{enabled:!0,level:Y>=.95?1:3,threads:y?"all":"default",entriesScanned:d,observedBytes:u,largeFileFraction:_,sampledFiles:C.length,sampleBytes:m,ratioL1:z,ratioL3:Y,compressMsL1:B,compressMsL3:W,predictedMsL1:H,predictedMsL3:Ee,scanMs:f,readMs:k,compressMs:U,totalMs:performance.now()-s,truncated:h}}function un(e,t){if(!se())return;if(!e){l("adaptiveCompression","disabled");return}if(l("adaptiveCompression",e.enabled?"sampled":e.skipped??"skipped"),l("adaptiveSamplingMs",e.totalMs),l("adaptiveScanMs",e.scanMs),l("adaptiveReadMs",e.readMs),l("adaptiveCompressMs",e.compressMs),l("adaptiveEntriesScanned",e.entriesScanned),l("adaptiveTruncated",e.truncated),l("adaptiveObservedBytes",e.observedBytes),l("adaptiveLargeFileFraction",e.largeFileFraction),l("adaptiveSampledFiles",e.sampledFiles),l("adaptiveSampleBytes",e.sampleBytes),e.enabled)l("adaptiveRatioL1",e.ratioL1),l("adaptiveRatioL3",e.ratioL3),l("adaptiveCompressMsL1",e.compressMsL1),l("adaptiveCompressMsL3",e.compressMsL3),l("adaptivePredictedMsL1",e.predictedMsL1),l("adaptivePredictedMsL3",e.predictedMsL3),l("adaptiveChosenLevel",e.level),l("adaptiveChosenThreads",e.threads);if(t)l("adaptiveCompressionMethod",t)}Pe();var we=1048576;function aa(e){if(!e||e.length===0)throw new ge("Path Validation Error: At least one directory or file path is required")}function oa(e){if(e.length>512)throw new ge(`Key Validation Error: ${e} cannot be larger than 512 characters.`);if(!/^[^,]*$/.test(e))throw new ge(`Key Validation Error: ${e} cannot contain commas.`)}function ca(e){let t=Number(process.env.CACHE_UPLOAD_CHUNK_SIZE),n=e;if(Number.isFinite(t)&&t>0)n=Math.min(128*we,t*we);return Math.max(1,n??32*we)}function zr(){let e=Number(process.env.CACHE_UPLOAD_CONCURRENCY);if(Number.isFinite(e)&&e>0)return Math.min(64,Math.floor(e));return 8}async function $r(e,t,n={},r=!1){try{return await da(e,t,n,r)}finally{_t()}}async function da(e,t,n,r){te("save.setup"),aa(e),oa(t);let i=dt();if(!Ln(i))return ie(`Cache save skipped: the effective cache-mode '${i}' does not permit writes.`),Z(`Skipped save for paths [${e.join(", ")}] with key '${t}'.`),-1;let s=Je();Z(`Cache service version: ${s}`);let a=tn(),o=pt();J("save.setup"),te("save.resolve");let c=await Vn(e,o);if(J("save.resolve"),Z("Cache Paths:"),Z(JSON.stringify(c.names)),c.roots.length===0)throw Error("Path Validation Error: Path(s) specified in the action for caching do(es) not exist, hence no cache is being saved.");let d=performance.now(),u=-1,p={entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0};if(s==="v2"){let h=parseInt(process.env.FAST_CACHE_UPLOAD_BLOCK_SIZE??String(4*we),10),f=Math.max(4*we,Number.isFinite(h)?h:4*we),g=!1;try{g=cr(c.roots,Math.floor(f*.9))}catch{g=!1}if(l("uploadPreconnectEligible",g),g)br();te("save.reserve");let v=Pr(t,e,a,r),C=v.then((N)=>(J("save.reserve"),new cn(N.uploadUrl,{blockSize:f,concurrency:zr(),startedAt:d}))),m=await Hr(c.roots,o,a,C,(N)=>{p=N}),k=await v;te("save.finalize"),u=await Br(t,k.version,m.size),J("save.finalize"),ie(`Cache Size: ~${Math.round(m.size/we)} MB (${m.size} B)`)}else{te("save.reserve");let h=await Rr(t,e,a,r);J("save.reserve");let f=new dn(Nr(h.cacheId),{token:xe(),uploadChunkSize:ca(n.uploadChunkSize),concurrency:zr()}),g=await Hr(c.roots,o,a,f,(v)=>{p=v});te("save.commit"),await Or(h.cacheId,g.size),J("save.commit"),ie(`Cache Size: ~${Math.round(g.size/we)} MB (${g.size} B)`),ie("Cache saved successfully"),u=h.cacheId}return l("cacheId",u),l("compression",a),l("tarEntries",p.entries),l("tarFiles",p.files),l("tarSymlinks",p.symlinks),l("tarHardlinks",p.hardlinks),l("saveWallMs",performance.now()-d),u}async function Hr(e,t,n,r,i){let s={workspace:t,roots:e,onEntry:Nt()?(()=>{let f=0;return()=>{if(++f%1e4===0)Z(`Packing ${f} entries so far`)}})():void 0,onFileBytes:(f)=>ne("archive.read",f),onStats:i},a=null;if(n==="gzip")Ut(null),un(null,n);else te("save.adaptiveSample"),a=Wr(e),J("save.adaptiveSample"),un(a,n),Ut(a);let o;if(r instanceof Promise)r.catch(()=>{return});let c=n==="gzip"?null:et(s),d=n==="gzip"?void 0:hr(s,n,c),u=d??Wn(dr(s,c),n,(f)=>ne("archive.uncompressed",f)),p=d||n==="gzip"?u:async function*(){let f=u[Symbol.asyncIterator](),g=!1;try{let v=await f.next();if(g=v.done===!0,yield en,!v.done){yield v.value;for(;;){let C=await f.next();if(C.done){g=!0;break}yield C.value}}}finally{if(!g)await f.return?.().catch(()=>{return})}}();te("save.upload");let h=0;try{for await(let f of p){if(o??=await r,h+=f.byteLength,h>Mn)throw Error(`Cache size of ~${Math.round(h/we)} MB (${h} B) is over the 10GB limit, not saving cache.`);await o.write(f,{owned:!0})}return await(o??await r).finish()}finally{if(J("save.upload",{bytes:h}),h>0)l("uploadedBytes",h)}}oe();var la="path",ua="key";var fa="upload-chunk-size",ha="enableCrossOsArchive";var ma="cache-primary-key",pa="cache-matched-key",Gr="CACHE_KEY",Kr="CACHE_RESULT",ga="GITHUB_REF";class fn{saveState(e,t){bn(e,t)}getState(e){return vn(e)}}class hn{saveState(e,t){if(e===Gr)Rt(ma,t);else if(e===Kr&&t)Rt(pa,t)}getState(){return""}}function ya(e,t){let n=[];for(let r of Ye(e,t).split(`
`)){let i=r.startsWith("!")?"!"+r.slice(1).trim():r.trim();if(i)n.push(i)}return n}function wa(e){return Ye(e).toLowerCase()==="true"}function ka(e,t){return t.localeCompare(e,void 0,{sensitivity:"accent"})===0}function ba(){if(process.env[ga])return!0;return le("Caching requires a branch or tag ref."),!1}function va(e){let n=e?.message??String(e);if(e instanceof be)le(`Failed to save cache: ${n}`);else if(e instanceof ee)ie(`Cache save was not reserved: ${n}`);else if(e instanceof je)le(`Failed to finalize cache: ${n}`);else if(e instanceof K&&(e.statusCode??0)>=500)Ft(`Failed to save cache: ${n}`);else le(`Failed to save cache: ${n}`)}var Vr=(e)=>{le(`Uncaught exception during cache save: ${e?.message??String(e)}`)};function Ea(){if(!process.listeners("uncaughtException").includes(Vr))process.on("uncaughtException",Vr)}async function Yr(e,t={}){Ea();try{return await Sa(e,t)}catch(n){return va(n),-1}}async function Sa(e,t){let n=t.isCacheFeatureAvailable??xn,r=t.saveCache??$r;if(te("save.lifecycle"),!await n()){J("save.lifecycle"),le("Cache service is not available. Skipping save.");return}if(!ba()){J("save.lifecycle");return}let i=e.getState(Gr)||Ye(ua);if(!i){J("save.lifecycle"),ie("No cache key was found. Skipping save.");return}let s=e.getState(Kr);if(s&&ka(i,s)){J("save.lifecycle"),ie(`Cache hit occurred on the primary key ${i}. Not saving cache.`);return}let a=ya(la,{required:!0}),o=wa(ha),c=kn(fa);J("save.lifecycle");let d=await r(a,i,{uploadChunkSize:c},o);if(d!==-1)ie(`Cache saved successfully (id ${d}).`);return d}var Aa=performance.now(),xa=process.env.FAST_CACHE_STARTUP_TRACE==="1",mn=(e)=>{if(xa)process.stderr.write(`[startup] cli ${e} t=${process.uptime().toFixed(3)}s
`)};mn("entry");async function La(){let e=process.argv.indexOf("--write-fragment");if(e>=0){let i=process.argv[e+1],s=process.argv[e+2],a=process.argv.slice(e+3);await Promise.resolve().then(() => Jr());await qr(i,s,a);return}let t=process.argv[1];process.env.FAST_CACHE_FRAGMENT_SCRIPT=t&&/\.[cm]?[jt]s$/.test(t)?t:"",process.env.FAST_CACHE_FRAGMENT_READY="1";let n=process.argv[2]??process.env.FAST_CACHE_MODE??"save";if(n!=="save"&&n!=="save-only")throw Error(`Unknown cache action mode: ${n}`);mn("before runMain"),_n();for(let[i,s]of Object.entries(pn(Aa,performance.now())))l(i,s);let r=0;try{await Yr(n==="save-only"?new hn:new fn)}finally{_t(),An(),r=En()?1:0}mn("after runMain"),process.exit(r)}La().catch((e)=>{console.error(e),process.exit(1)});
