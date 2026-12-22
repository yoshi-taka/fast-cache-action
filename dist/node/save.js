var ce=(e,t,n)=>()=>{if(e)try{t=e(e=0)}catch(r){n=[r]}if(n)throw n[0];return t};import{appendFileSync as pn}from"node:fs";import{randomUUID as jr}from"node:crypto";function Zr(e){return`INPUT_${e.replace(/ /g,"_").toUpperCase()}`}function Oe(e){return e.replace(/%/g,"%25").replace(/\r/g,"%0D").replace(/\n/g,"%0A")}function gn(e){return Oe(e).replace(/:/g,"%3A").replace(/,/g,"%2C")}function yn(e,t,n){if(!e)return!1;if(n.includes(`
`)||n.includes("\r")){let r=`ghadelimiter_${jr()}`;pn(e,`${t}<<${r}
${n}
${r}
`,"utf8")}else pn(e,`${t}=${n}
`,"utf8");return!0}function Ye(e,t){let n=process.env[Zr(e)]??"";if(t?.trimWhitespace!==!1)n=n.trim();if(t?.required&&!n)throw Error(`Input required and not supplied: ${e}`);return n}function wn(e){let t=parseInt(Ye(e),10);return isNaN(t)||t<0?void 0:t}function Rt(e,t){if(!yn(process.env.GITHUB_OUTPUT,e,t))process.stdout.write(`::set-output name=${gn(e)}::${Oe(t)}
`)}function kn(e,t){if(!yn(process.env.GITHUB_STATE,e,t))process.stdout.write(`::save-state name=${gn(e)}::${Oe(t)}
`)}function bn(e){return process.env[`STATE_${e}`]??""}function Nt(e){if(e)process.stdout.write(`::add-mask::${Oe(e)}
`)}function Ot(){return process.env.RUNNER_DEBUG==="1"}function re(e){process.stdout.write(`${e}
`)}function j(e){if(Ot())process.stdout.write(`${e}
`)}function de(e){process.stdout.write(`::warning::${Oe(e)}
`)}function Ft(e){process.stdout.write(`::error::${Oe(e)}
`)}function vn(){return Xr}var Xr=!1;var fe=()=>{};import{appendFileSync as Qr}from"node:fs";function ot(){try{return process.memoryUsage.rss()}catch{return 0}}function ie(){return Ce}function Cn(){if(!Ce)return;En=performance.now(),Sn=process.cpuUsage(),Ee=ot(),at.clear(),Pt.length=0;for(let e of Object.keys(Se))delete Se[e];Ge??=setInterval(()=>{let e=ot();if(e>Ee)Ee=e},50),Ge.unref?.()}function ee(e){if(!Ce)return;at.set(e,performance.now())}function q(e,t){if(!Ce)return;let n=at.get(e);if(n===void 0)return;at.delete(e);let r=performance.now();if(Pt.push({name:e,startMs:n,endMs:r,bytes:t?.bytes,meta:t?.meta}),t?.bytes!==void 0)Se[e]=(Se[e]??0)+t.bytes;if(t?.meta)Object.assign(st,t.meta)}function te(e,t){if(Ce)Se[e]=(Se[e]??0)+t}function l(e,t){if(Ce)st[e]=t}function _n(){if(!Ce)return;let e=ot();if(e>Ee)Ee=e;let t=process.cpuUsage(Sn),n=performance.now()-En;try{let a=process.memoryUsage();st.memoryEnd={heapUsed:a.heapUsed,heapTotal:a.heapTotal,external:a.external,arrayBuffers:a.arrayBuffers,rss:a.rss}}catch{}let r={};for(let a of Pt){let o=(a.endMs??performance.now())-a.startMs;r[a.name]=(r[a.name]??0)+o}let i={wallMs:n,cpuUserMs:t.user/1e3,cpuSystemMs:t.system/1e3,peakRssBytes:Ee,spans:r,bytes:{...Se},meta:{...st}};if(Ge)clearInterval(Ge),Ge=void 0;let s=process.env.FAST_CACHE_METRICS_FILE;if(s)Qr(s,`${JSON.stringify(i)}
`,"utf8");j(`[metrics] wall=${n.toFixed(1)}ms cpu=${(i.cpuUserMs+i.cpuSystemMs).toFixed(1)}ms rss=${Math.round(Ee/1048576)}MiB`);for(let[a,o]of Object.entries(r).sort((c,d)=>d[1]-c[1]))j(`[metrics] ${a}=${o.toFixed(1)}ms`);return i}var Ce,Pt,Se,st,at,En,Sn,Ee,Ge;var X=ce(()=>{fe();Ce=!!process.env.FAST_CACHE_METRICS_FILE||process.env.FAST_CACHE_METRICS==="1"||process.env.RUNNER_DEBUG==="1",Pt=[],Se={},st={},at=new Map,En=performance.now(),Sn=process.cpuUsage(),Ee=ot()});var xn="1.0",Tn=10737418240,Mn="github.actions.results.api.v1.CacheService",lt="@actions/cache-6.2.0",Rn=2,Nn=5e3,On="cache write denied:";var se=()=>{};var he,Q,we,Je,Y;var ae=ce(()=>{he=class he extends Error{name="ValidationError"};Q=class Q extends Error{name="ReserveCacheError"};we=class we extends Q{name="CacheWriteDeniedError"};Je=class Je extends Error{name="FinalizeCacheError"};Y=class Y extends Error{name="HttpError";statusCode;constructor(e,t){super(e),this.statusCode=t}}});import{constants as Bt,createGunzip as Da,createGzip as ni,createZstdCompress as Fn,createZstdDecompress as Ia,zstdCompressSync as ri}from"node:zlib";import{Transform as ii}from"node:stream";import{spawn as si,spawnSync as ai}from"node:child_process";import{availableParallelism as Pn,cpus as oi}from"node:os";function Dn(e,t){if(e==="gzip")return ni({level:li(t)});let n=process.env.FAST_CACHE_ZSTD_WORKERS,r=n!==void 0?Math.max(0,parseInt(n,10)||0):0,i=process.env.FAST_CACHE_ZSTD_JOB_SIZE,s=i!==void 0?Math.max(0,parseInt(i,10)||0):0,a={level:t??3};if(r>0){let o={[Bt.ZSTD_c_nbWorkers]:r};if(s>0)o[Bt.ZSTD_c_jobSize]=s;a.params=o}try{return Fn(a)}catch{return Fn({level:t??3})}}function ci(){if(process.env.FAST_CACHE_ZSTD_PROCESS==="0")return!1;if(typeof Bun<"u"&&typeof Bun.which==="function")return Bun.which("zstd")!==null;try{return ai("zstd",["--version"],{stdio:"ignore",timeout:5e3}).status===0}catch{return!1}}function Ut(e){It=e&&e.enabled?e:null}function Dt(){let e=process.env.FAST_CACHE_ZSTD_LEVEL;if(e!==void 0){let t=parseInt(e,10);if(Number.isFinite(t))return Math.max(1,Math.min(22,t))}return It?.level??3}function di(){let e=typeof Pn==="function"?Pn():oi().length;if(process.platform==="darwin")return"0";return e>=3?String(e-1):"0"}function Bn(e){if(e!=="gzip"&&ci()){let t=Dt(),n=process.env.FAST_CACHE_ZSTD_THREADS??(It?.threads==="all"?"0":di()),r=["-q",`-${t}`,`-T${n}`],i=t<=3?"1048576":"0",s=parseInt(process.env.FAST_CACHE_ZSTD_JOB_SIZE??i,10);if(Number.isSafeInteger(s)&&s>0)r.push(`-B${s}`);return new In(r)}return Dn(e,e==="gzip"?void 0:Dt())}function li(e){if(e===void 0)return 6;return Math.max(0,Math.min(9,e))}function Wt(e){return new Promise((t,n)=>{let r=!1,i=()=>{e.off("drain",a),e.off("error",o)},s=(c)=>{if(r)return;if(r=!0,i(),c)n(c);else t()},a=()=>s(),o=(c)=>s(c);if(e.once("drain",a),e.once("error",o),!e.writableNeedDrain){s();return}queueMicrotask(()=>{if(!e.writableNeedDrain)s()})})}async function*Un(e,t,n){if(t==="gzip"){yield*Ae(e,t,n,Bn);return}let r=e[Symbol.asyncIterator](),i=[],s=0,a=!1,o=!1;try{while(s<ui){let d=await r.next();if(d.done){a=!0;break}i.push(d.value),s+=d.value.byteLength}if(a){o=!0;let d=Buffer.concat(i);i.length=0;let u=ri(d,{params:{[Bt.ZSTD_c_compressionLevel]:Dt()}});if(n?.(d.byteLength),u.byteLength>0)yield u;return}async function*c(){for(let d=0;d<i.length;d++)yield i[d];i.length=0;for(;;){let d=await r.next();if(d.done){o=!0;return}yield d.value}}yield*Ae(c(),t,n,Bn)}finally{if(!o)await r.return?.().catch(()=>{return})}}async function*Ae(e,t,n,r=Dn){let i=r(t),s=8388608,a=[],o=0,c=!1,d,u,g=!1,h=!1,f;i.on("data",(m)=>{if(a.push(m),o+=m.byteLength,o>=8388608)c=!0;u?.()}),i.on("error",(m)=>{f=m,g=!0,c=!1,d?.(),d=void 0,u?.()}),i.on("end",()=>{if(!h&&!f)f=Error("compression stream ended before the input was fully written");g=!0,c=!1,d?.(),d=void 0,u?.()});let y=0,v=0,E=(async()=>{try{let m=e[Symbol.asyncIterator]();while(!0){let b=performance.now(),F=await m.next();if(y+=performance.now()-b,F.done)break;let S=F.value;n?.(S.byteLength);while(c)await new Promise((M)=>{d=M});let O=performance.now();if(!i.write(S))await Wt(i);v+=performance.now()-O}h=!0,i.end(),l("compressSourceWaitMs",y),l("compressWriteMs",v)}catch(m){i.destroy(m)}})();try{while(!0){while(a.length){let m=a.shift();if(o-=m.byteLength,c&&o<=4194304){c=!1;let b=d;d=void 0,b?.()}yield m}if(g)break;await new Promise((m)=>{u=m})}if(await E,f)throw f}finally{if(c=!1,d?.(),d=void 0,!g)i.destroy();await E.catch(()=>{return})}}var In,It=null,ui=3145728;var Fe=ce(()=>{se();X();In=class In extends ii{child;childClosed=!1;childExitCode=null;childExitSignal=null;constructor(e){super(),this.child=si("zstd",e,{stdio:["pipe","pipe","ignore"]}),this.child.stdout.on("data",(t)=>{if(!this.push(t))this.child.stdout.pause()}),this.child.on("error",(t)=>this.destroy(t)),this.child.on("close",(t,n)=>{this.childClosed=!0,this.childExitCode=t,this.childExitSignal=n}),this.child.stdin.on("error",(t)=>this.destroy(t))}_read(){this.child.stdout?.resume()}_transform(e,t,n){if(this.child.stdin.write(e))n();else this.child.stdin.once("drain",()=>n())}_flush(e){this.child.stdin.end();let t=()=>{if(this.childExitCode===0){e();return}e(Error(this.childExitCode!==null?`zstd exited with code ${this.childExitCode}`:`zstd was terminated by signal ${this.childExitSignal}`))};if(this.childClosed)t();else this.child.once("close",t)}_destroy(e,t){try{this.child.kill("SIGTERM")}catch{}t(e)}}});function ft(e,t,n,r){if(r.length===0)return;e.write(r,t,n,"utf8")}function Le(e,t,n,r){let i=8**(n-1)-1,s=r;if(s<0)s=0;else if(s>i)s=i;if(Number.isSafeInteger(s)){let o=s;for(let c=t+n-2;c>=t;c--)e[c]=48+o%8,o=Math.floor(o/8);e[t+n-1]=0;return}let a=s.toString(8).padStart(n-1,"0");e.write(a,t,n-1,"ascii"),e[t+n-1]=0}function hi(e){let t=0;for(let n=0;n<148;n+=4)t+=e[n]+e[n+1]+e[n+2]+e[n+3];t+=256;for(let n=156;n<Z;n+=4)t+=e[n]+e[n+1]+e[n+2]+e[n+3];return t}function mi(e){let t=hi(e);for(let n=153;n>=148;n--)e[n]=48+t%8,t=Math.floor(t/8);e[154]=0,e[155]=32}function zt(e,t){ft(t,0,100,e.name),Le(t,100,8,e.mode&4095),Le(t,108,8,e.uid),Le(t,116,8,e.gid),Le(t,124,12,e.size),Le(t,136,12,Math.max(0,Math.floor(e.mtime))),t[156]=pi(e.type),ft(t,157,100,e.linkname),t.write("ustar",257,6,"ascii"),t[263]=48,t[264]=48,ft(t,265,32,e.uname),ft(t,297,32,e.gname),Le(t,329,8,e.devmajor),Le(t,337,8,e.devminor),mi(t)}function ht(e){let t=Buffer.alloc(Z);return zt(e,t),t}function pi(e){switch(e){case"file":return 48;case"hardlink":return 49;case"symlink":return 50;case"char":return 51;case"block":return 52;case"dir":return 53;case"fifo":return 54;case"pax":return 120;case"globalPax":return 103;case"longname":return 76;case"longlink":return 75}}function Pe(e,t){let n=Buffer.byteLength(e)+Buffer.byteLength(t)+3;while(!0){let r=Buffer.byteLength(String(n))+Buffer.byteLength(e)+Buffer.byteLength(t)+3;if(r===n)break;n=r}return Buffer.from(`${n} ${e}=${t}
`,"utf8")}function Ht(e){return Buffer.byteLength(e.name)>100||Buffer.byteLength(e.linkname)>100||e.size>8589934591||e.mtime<0||e.mtime>8589934591||e.uid>2097151||e.gid>2097151}function Be(e,t={}){if(!Ht(e))return{preamble:[],header:ht(e)};let n=[];if(Buffer.byteLength(e.name)>100)n.push(Pe("path",e.name));if(e.linkname.length>0&&Buffer.byteLength(e.linkname)>100)n.push(Pe("linkpath",e.linkname));if(e.size>8589934591)n.push(Pe("size",String(e.size)));if(e.mtime<0||e.mtime>8589934591)n.push(Pe("mtime",String(e.mtime)));if(e.uid>2097151)n.push(Pe("uid",String(e.uid)));if(e.gid>2097151)n.push(Pe("gid",String(e.gid)));if(n.length===0)return{preamble:[],header:ht(e)};let r={...e},i=[];if(n.length>0){let s=Buffer.concat(n),o={name:`PaxHeaders/${(t.paxPrefix??"entry").slice(0,80)}`,mode:420,uid:e.uid,gid:e.gid,size:s.length,mtime:e.mtime,type:"pax",linkname:"",uname:e.uname,gname:e.gname,devmajor:0,devminor:0};i.push(ht(o),s);let c=s.length%Z;if(c)i.push(Buffer.alloc(Z-c));if(r.name=e.name.slice(0,100),r.linkname=e.linkname.slice(0,100),r.size>8589934591)r.size=0;if(r.mtime<0)r.mtime=0;if(r.uid>2097151)r.uid=0;if(r.gid>2097151)r.gid=0}return{preamble:i,header:ht(r)}}var Z=512,De;var mt=ce(()=>{ae();De=Buffer.alloc(Z*2)});var Kn=`// Native directory walker for the save path.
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
`;var Vn=()=>{};import{mkdtempSync as Mi,opendirSync as Ri,rmSync as Ni,writeFileSync as Oi}from"node:fs";import{createRequire as Fi}from"node:module";import{tmpdir as Pi}from"node:os";import{join as Kt}from"node:path";function Di(){if(typeof Bun>"u")return!1;if(process.env.FAST_CACHE_NATIVE_WALK==="0")return!1;if(process.platform==="linux"&&(process.arch==="x64"||process.arch==="arm64"))return!0;return process.env.FAST_CACHE_NATIVE_WALK==="1"}function Ii(e){if(process.env.FAST_CACHE_NATIVE_WALK==="1")return!0;let t=0,n=[...e];while(n.length>0){let r=n.pop(),i;try{i=Ri(r)}catch{continue}try{for(;;){let s=i.readSync();if(!s)break;if(t++,t>Gn)return!0;if(s.isDirectory())n.push(Kt(r,s.name))}}catch{}finally{try{i.closeSync()}catch{}}}return t>Gn}function Jn(e){if(!Di())return;if(e&&e.length>0&&!Ii(e))return;if(je!==void 0)return je??void 0;let t;try{let{cc:n}=Bi("bun:ffi");t=Mi(Kt(Pi(),"fast-cache-"));let r=Kt(t,"walk.c");Oi(r,Kn,{flag:"wx"});let i=n({source:r,symbols:Ui});return je=Wi(i),je}catch{je=null;return}finally{if(t)Ni(t,{recursive:!0,force:!0})}}function Wi(e){return{symbols:{walkOpen:(t,n,r,i)=>{let s=e.symbols.walkOpen(Buffer.from(`${t}\x00`),(n?1:0)|(r?2:0)|(i?4:0));return s},walkWorkspace:(t,n)=>e.symbols.walkWorkspace(t,Buffer.from(`${n}\x00`)),walkNext:e.symbols.walkNext,walkClose:e.symbols.walkClose,walkCounter:(t,n)=>Number(e.symbols.walkCounter(t,n))}}}function Yt(e,t){let n=[],r=new DataView(e.buffer,e.byteOffset,t),i=0;while(i+Yn<=t){let s=r.getUint8(i),a=r.getUint8(i+2),o=r.getUint32(i+4,!0),c=r.getUint32(i+8,!0),d=r.getUint32(i+12,!0),u=r.getUint32(i+16,!0),g=r.getUint32(i+20,!0),h=r.getUint32(i+24,!0),f=r.getUint32(i+32,!0)*4294967296+r.getUint32(i+28,!0),y=r.getUint32(i+40,!0)*4294967296+r.getUint32(i+36,!0),v=r.getUint32(i+48,!0)*4294967296+r.getUint32(i+44,!0),E=r.getInt32(i+56,!0)*4294967296+r.getUint32(i+52,!0),m=i+Yn,b=m+o+1,F=b+h+1;if(F>t)throw Error("Truncated native walk record");let S=e.toString("utf8",m,m+o),O=h?e.toString("utf8",b,b+h):"";n.push({path:S,kind:zi(s),mode:c,uid:d,gid:u,nlink:g,size:f,ino:y,dev:v,mtime:E,linkname:O,reason:a,errno:s===255?c:0}),i=F}return n}function zi(e){switch(e){case 0:return"dir";case 1:return"file";case 2:return"symlink";case 3:return"other";case 255:return"error";default:throw Error(`Unknown native walk record kind ${e}`)}}var Bi,Yn=64,qn,je,Gn=2048,Ui;var jn=ce(()=>{Vn();Bi=Fi(import.meta.url),qn={getdentsNs:0,statNs:1,sortNs:2,pathNs:3,openNs:4,readlinkNs:5,getdentsCalls:6,statCalls:7,openCalls:8,closeCalls:9,readlinkCalls:10,records:11,readNs:12,readWaitNs:13,readCalls:14,readBytes:15,encodeNs:16,summaryEntries:17,summaryFiles:18,summaryDirs:19,summarySymlinks:20,summaryHardlinks:21,summaryBytes:22,fstatNs:23,fstatCalls:24,pax:25,paxBytes:26};Ui={walkOpen:{args:["ptr","i32"],returns:"i32"},walkWorkspace:{args:["i32","ptr"],returns:"void"},walkNext:{args:["i32","ptr","i32"],returns:"i32"},walkClose:{args:["i32"],returns:"void"},walkCounter:{args:["i32","i32"],returns:"u64"}}});import{closeSync as qt,constants as Xn,createReadStream as er,lstatSync as Ie,mkdtempSync as Hi,openSync as Jt,opendirSync as $i,readFileSync as tr,readdirSync as Ze,readlinkSync as nr,readSync as Vi,rmSync as Zn}from"node:fs";import{spawn as Ki}from"node:child_process";import{cpus as Yi,tmpdir as Gi}from"node:os";import{open as qi}from"node:fs/promises";import*as I from"node:path";class rr{depth;items=[];getters=[];putters=[];closed=!1;error;constructor(e){this.depth=e}async push(e){if(this.closed)throw this.error??Error("queue closed");if(this.getters.length>0){this.getters.shift()(e);return}if(this.items.length<this.depth){this.items.push(e);return}await new Promise((t,n)=>{this.putters.push({item:e,resolve:t,reject:n})})}shift(){if(this.items.length>0){let e=this.items.shift(),t=this.putters.shift();if(t)this.items.push(t.item),t.resolve();return Promise.resolve(e)}if(this.closed)return this.error?Promise.reject(this.error):Promise.resolve(void 0);return new Promise((e)=>this.getters.push(e))}close(e){if(this.closed)return;this.closed=!0,this.error=e;for(let t of this.getters.splice(0))t(void 0);for(let t of this.putters.splice(0))t.reject(e??Error("queue closed"))}}function Ue(e,t){if(I.sep==="/"&&e.startsWith(t)&&e[t.length]==="/")return e.slice(t.length+1);let n=I.relative(t,e),r=n===""?".":n;if(r.startsWith(`..${I.sep}`)||r==="..")r=e;return r.split(I.sep).join("/")}function me(e){return Math.floor(e.mtimeMs/1e3)}function es(e){return(e&jt)===Xi}function Gt(e){return(e&jt)===Zi}function ts(e){return(e&jt)===Qi}function Xe(e,t){let n=-e,r=ns[n]??"EWALK",i=Error(`Cannot access ${t}: ${r} (errno ${n})`);return i.code=r,i.errno=n,i.path=t,i}function Qn(e){let t=Jt(e,yt);try{return tr(t)}finally{qt(t)}}async function rs(e){let t=await qi(e,yt);try{return new Uint8Array(await t.readFile())}finally{await t.close()}}function ir(e){let t=Jt(e,yt);try{return er(e,{fd:t,autoClose:!0,highWaterMark:262144})}catch(n){throw qt(t),n}}async function*sr(e,t=262144){let n=Buffer.allocUnsafe(t),r=0;for await(let i of e){if(r===0&&i.byteLength>=t){yield i;continue}let s=0;while(s<i.byteLength){let a=Math.min(i.byteLength-s,t-r);if(n.set(i.subarray(s,s+a),r),r+=a,s+=a,r===t)yield n,n=Buffer.allocUnsafe(t),r=0}}if(r>0)yield n.subarray(0,r)}async function*is(e){yield*sr(os(e))}function ar(){let e=process.env.FAST_CACHE_SYNC_READ;return e===void 0||e==="auto"?process.platform==="linux":e==="1"}function ss(e,t){let n=0,r=[...e];while(r.length>0){let i=r.pop(),s;try{s=$i(i)}catch{continue}try{for(;;){let a=s.readSync();if(!a)break;if(n++,n>t)return!1;if(a.isDirectory())r.push(I.join(i,a.name))}}catch{}finally{try{s.closeSync()}catch{}}}return!0}function wt(e){if(e.linkedFilesOnly||e.reemitParentDirs)return gt(e);if(!ar()&&process.platform==="darwin"&&(process.env.FAST_CACHE_SYNC_READ===void 0||process.env.FAST_CACHE_SYNC_READ==="auto")&&ss(e.roots,1024))return gt(e);return is(e)}function as(e){return process.env.FAST_CACHE_NATIVE_ENCODE!=="0"&&!e.onEntry&&!e.linkedFilesOnly&&(!e.deferLinkedPath||e.disjointRoots===!0)&&!e.reemitParentDirs&&(e.roots.length===1||e.disjointRoots===!0)}async function*gt(e){let{workspace:t,roots:n,signal:r}=e,i=new Set,s=new Set,a=new Map,o={entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0},c=Math.max(0,parseInt(process.env.FAST_CACHE_GC_EVERY??"0",10)),d=0,u=ie(),g=0,h=0,f=Math.max(0,parseInt(process.env.FAST_CACHE_SAVE_GC??"0",10))*1024*1024,y=0;function v(C){if(f<=0)return;if(y+=C,y>=f)y=0,globalThis.Bun?.gc?.(!0)}let E=262144,m=Buffer.alloc(E),b=0;function F(){let C=m.subarray(0,b);return v(C.length),m=Buffer.alloc(E),b=0,C}function*S(C){let w=Be(C,{paxPrefix:I.basename(C.name)||"entry"});for(let p of[...w.preamble,w.header]){if(b&&b+p.length>E)yield F();if(p.length>E)yield p;else m.set(p,b),b+=p.length}}let O;function*M(C){if(!e.reemitParentDirs)return;let w=I.dirname(C);if(w===O)return;O=w;let p;try{p=Ie(w)}catch{return}if(!p.isDirectory())return;let _=Ue(w,t),x={name:_.endsWith("/")?_:`${_}/`,mode:p.mode&4095,uid:p.uid,gid:p.gid,size:0,mtime:me(p),type:"dir",linkname:"",uname:"",gname:"",devmajor:0,devminor:0};o.entries++,o.directories++,e.onEntry?.(x),yield*S(x)}async function*R(C,w){let p=ir(C),_=p[Symbol.asyncIterator](),x=w;for(;;){let N=u?performance.now():0,k=await _.next();if(u)h+=performance.now()-N;if(k.done)break;let A=k.value;r?.throwIfAborted();let T=Math.min(A.length,x);if(T>0)x-=T,yield T===A.length?A:A.subarray(0,T);if(x<=0)break}if(p.destroy?.(),await p.cancel?.().catch(()=>{return}),x>0){let N=Buffer.alloc(Math.min(x,1048576));while(x>0){let k=Math.min(x,N.length);x-=k,yield N.subarray(0,k)}}}let H=n.length>1&&!e.disjointRoots,D=[],W,B=0;function V(C,w){if(D.length=0,W=void 0,B=0,e.linkedFilesOnly&&!Gt(w.mode))throw Error(`Hardlinked file changed type during save: ${C}`);if(e.deferLinkedPath&&w.nlink>1&&Gt(w.mode))return e.deferLinkedPath(C),!1;let p=Ue(C,t);if(H){if(i.has(p))return!1;i.add(p)}if(es(w.mode)){let k={name:p.endsWith("/")?p:`${p}/`,mode:w.mode&4095,uid:w.uid,gid:w.gid,size:0,mtime:w.mtime,type:"dir",linkname:"",uname:"",gname:"",devmajor:0,devminor:0};o.entries++,o.directories++,e.onEntry?.(k);for(let A of S(k))D.push(A);return!0}if(ts(w.mode)){let k={name:p,mode:511,uid:w.uid,gid:w.gid,size:0,mtime:w.mtime,type:"symlink",linkname:w.linkname??nr(C),uname:"",gname:"",devmajor:0,devminor:0};o.entries++,o.symlinks++,e.onEntry?.(k);for(let A of S(k))D.push(A);return!1}if(!Gt(w.mode))return!1;if(w.nlink>1){let k=`${w.dev}:${w.ino}`,A=a.get(k);if(A!==void 0&&A!==p){let T={name:p,mode:w.mode&4095,uid:w.uid,gid:w.gid,size:0,mtime:w.mtime,type:"hardlink",linkname:A,uname:"",gname:"",devmajor:0,devminor:0};for(let K of M(C))D.push(K);o.entries++,o.hardlinks++,e.onEntry?.(T);for(let K of S(T))D.push(K);return!1}a.set(k,p)}let _=w.size,x={name:p,mode:w.mode&4095,uid:w.uid,gid:w.gid,size:_,mtime:w.mtime,type:"file",linkname:"",uname:"",gname:"",devmajor:0,devminor:0};for(let k of M(C))D.push(k);o.entries++,o.files++,e.onEntry?.(x),e.onFileBytes?.(_),o.uncompressedBytes+=_;let N=Math.ceil(_/Z)*Z;if(!Ht(x)){if(b+Z>E)D.push(F());zt(x,m.subarray(b,b+Z)),b+=Z}else for(let k of S(x))D.push(k);if(N<=E){if(b+N>E)D.push(F());if(_){let k=u?performance.now():0,A=Jt(C,yt);try{let T=0;while(T<_){let K=Vi(A,m,b+T,_-T,null);if(!K)break;T+=K}}finally{qt(A)}if(u)g+=performance.now()-k}b+=N}else{if(b)D.push(F());W=R(C,_),B=N-_}if(c>0&&++d%c===0){let k=globalThis.Bun;if(typeof k?.gc==="function")k.gc(!0)}return!1}let J=performance.now(),L=Jn(n);l("nativeWalk",L!==void 0);let P=0,ge=0,U={},be=Object.entries(qn);if(L&&as(e)){l("nativeWalkEncode",!0);let C=()=>Buffer.allocUnsafe(1048576),w={},p={},_={};for(let k of[...n].sort()){if(r?.throwIfAborted(),H){if(s.has(k))continue;s.add(k)}let A=L.symbols.walkOpen(k,u,!0,e.deferLinkedPath!==void 0);if(A<0){if(A===-2||A===-20)continue;throw Xe(A,k)}L.symbols.walkWorkspace(A,t);try{for(;;){let T=C(),K=L.symbols.walkNext(A,T,T.length);if(K===0)break;if(K<0)throw Xe(K,k);v(K);let G=0;while(G+8<=K){let rt=T[G],Me=T.readUInt32LE(G+4),Re=G+8;if(Re+Me>K)throw Error("Truncated native encode segment");if(rt===0){if(Me)yield T.subarray(Re,Re+Me)}else for(let it of Yt(T.subarray(Re,Re+Me),Me)){let Ne=it.reason,Jr=u?performance.now():0;V(it.path,it);for(let xt of D)yield xt;if(W){for await(let xt of W)yield xt;if(B)yield Buffer.alloc(B)}if(b)yield F();if(w[Ne]=(w[Ne]??0)+1,p[Ne]=(p[Ne]??0)+it.size,u)_[Ne]=(_[Ne]??0)+performance.now()-Jr}G=Re+Me}}}finally{for(let[T,K]of be){let G=L.symbols.walkCounter(A,K);U[T]=(U[T]??0)+G}L.symbols.walkClose(A)}}let x=U.summaryBytes??0;if(x)e.onFileBytes?.(x);o.entries+=U.summaryEntries??0,o.files+=U.summaryFiles??0,o.directories+=U.summaryDirs??0,o.symlinks+=U.summarySymlinks??0,o.hardlinks+=U.summaryHardlinks??0,o.uncompressedBytes+=x;let N=["none","error","type","hardlink","meta","fd"];for(let[k,A]of Object.entries(w)){let T=N[Number(k)]??`reason${k}`;l(`fallback.${T}.count`,A),l(`fallback.${T}.bytes`,p[Number(k)]??0),l(`fallback.${T}.ms`,_[Number(k)]??0)}}else if(L){let C=Buffer.allocUnsafe(262144);for(let w of[...n].sort()){if(r?.throwIfAborted(),H){if(s.has(w))continue;s.add(w)}let p=L.symbols.walkOpen(w,u);if(p<0){if(p===-2||p===-20)continue;throw Xe(p,w)}try{for(;;){let _=u?performance.now():0,x=L.symbols.walkNext(p,C,C.length);if(u)P+=performance.now()-_;if(x===0)break;if(x<0)throw Xe(x,w);let N=u?performance.now():0,k=Yt(C,x);if(u)ge+=performance.now()-N;for(let A of k){if(r?.throwIfAborted(),A.kind==="error")throw Xe(-A.errno,A.path);V(A.path,A);for(let T of D)yield T;if(W){if(yield*W,B)yield Buffer.alloc(B)}}}}finally{if(u)for(let[_,x]of be)U[_]=(U[_]??0)+L.symbols.walkCounter(p,x);L.symbols.walkClose(p)}}}else{let C=[...n].sort().reverse();while(C.length>0){r?.throwIfAborted();let w=C.pop();if(H){if(s.has(w))continue;s.add(w)}let p;try{p=Ie(w)}catch(N){let k=N.code;if(k==="ENOENT"||k==="ENOTDIR")continue;throw N}let _=V(w,{mode:p.mode,size:p.size,uid:p.uid,gid:p.gid,mtime:me(p),nlink:p.nlink,ino:p.ino,dev:p.dev});for(let N of D)yield N;if(W){if(yield*W,B)yield Buffer.alloc(B)}if(!_)continue;let x;try{x=Ze(w)}catch(N){let k=N.code;if(k==="ENOENT"||k==="ENOTDIR"||k==="EACCES")continue;throw N}x.sort();for(let N=x.length-1;N>=0;N--)C.push(I.sep==="/"&&w!=="/"?`${w}/${x[N]}`:I.join(w,x[N]))}}if(u){l("nativeWalkFfiMs",P),l("nativeWalkDecodeMs",ge),l("saveReadMs",g),l("saveLargeReadMs",h);for(let[C,w]of Object.entries(U))l(`nativeWalk.${C}`,w)}if(b)yield m.subarray(0,b);if(e.emitEnd!==!1)yield De;if(ie())l("iterativeWalkMs",performance.now()-J);e.onStats?.(o)}async function*os(e){let{workspace:t,roots:n,signal:r}=e,i=new rr(Math.max(1,parseInt(process.env.FAST_CACHE_PREFETCH??String(ji),10))),s={entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0},a=Math.max(0,parseInt(process.env.FAST_CACHE_GC_EVERY??"0",10)),o=ar(),c=ie();if(o){yield*gt(e);return}let d=0,u=performance.now(),g=0,h=(async()=>{let m=new Set,b=new Set,F=new Map,S=async(O)=>{r?.throwIfAborted();let M=I.resolve(O);if(b.has(M))return;b.add(M);let R;try{R=Ie(M)}catch(B){let V=B.code;if(V==="ENOENT"||V==="ENOTDIR")return;throw B}if(e.linkedFilesOnly&&!R.isFile())throw Error(`Hardlinked file changed type during save: ${M}`);if(e.deferLinkedPath&&R.nlink>1&&R.isFile()){e.deferLinkedPath(M);return}let H=Ue(M,t);if(m.has(H))return;if(m.add(H),R.isDirectory()){let V={name:H.endsWith("/")?H:`${H}/`,mode:R.mode&4095,uid:R.uid,gid:R.gid,size:0,mtime:me(R),type:"dir",linkname:"",uname:"",gname:"",devmajor:0,devminor:0};s.entries++,s.directories++,e.onEntry?.(V),await i.push(V);let J;try{J=Ze(M)}catch(L){let P=L.code;if(P==="ENOENT"||P==="ENOTDIR"||P==="EACCES")return;throw L}J.sort();for(let L of J)await S(I.join(M,L));return}if(R.isSymbolicLink()){let B=nr(M),V={name:H,mode:511,uid:R.uid,gid:R.gid,size:0,mtime:me(R),type:"symlink",linkname:B,uname:"",gname:"",devmajor:0,devminor:0};s.entries++,s.symlinks++,e.onEntry?.(V),await i.push(V);return}if(!R.isFile())return;if(R.nlink>1){let B=`${R.dev}:${R.ino}`,V=F.get(B);if(V!==void 0){let J={name:H,mode:R.mode&4095,uid:R.uid,gid:R.gid,size:0,mtime:me(R),type:"hardlink",linkname:V,uname:"",gname:"",devmajor:0,devminor:0};s.entries++,s.hardlinks++,e.onEntry?.(J),await i.push(J);return}F.set(B,H)}let D=R.size,W={name:H,mode:R.mode&4095,uid:R.uid,gid:R.gid,size:D,mtime:me(R),type:"file",linkname:"",uname:"",gname:"",devmajor:0,devminor:0,absolute:M};if(D<=Ji)if(o)if(c){let B=performance.now();W.data=Qn(M),g+=performance.now()-B}else W.data=Qn(M);else W.prefetch=rs(M),W.prefetch.catch(()=>{return});s.entries++,s.files++,e.onEntry?.(W),await i.push(W)};try{let O=[...n].sort();for(let M of O)await S(M);i.close(),l("producerMs",performance.now()-u),l("producerReadMs",g)}catch(O){throw i.close(O),O}})();function*f(m){let b=Be(m,{paxPrefix:I.basename(m.name)||"entry"});for(let F of b.preamble)yield F;yield b.header}let y=async function*(m,b){if(b===0)return;let F=ir(m),S=b;for await(let O of F){r?.throwIfAborted();let M=O,R=Math.min(M.length,S);if(R>0)S-=R,yield R===M.length?M:M.subarray(0,R);if(S<=0)break}if(F.destroy?.(),await F.cancel?.().catch(()=>{return}),S>0){let O=Buffer.alloc(Math.min(S,1048576));while(S>0){let M=Math.min(S,O.length);S-=M,yield O.subarray(0,M)}}},v=0,E=performance.now();try{while(!0){let m=await i.shift();if(!m)break;r?.throwIfAborted();for(let S of f(m))yield S;if(m.type!=="file")continue;e.onFileBytes?.(m.size),s.uncompressedBytes+=m.size;let b=0;if(m.data){let S=m.data,O=Math.min(S.byteLength,m.size);if(O>0)b=O,yield O===S.byteLength?S:S.subarray(0,O)}else if(m.prefetch){let S=c?performance.now():0,O=await m.prefetch;if(c)v+=performance.now()-S;let M=Math.min(O.byteLength,m.size);if(M>0)b=M,yield M===O.byteLength?O:O.subarray(0,M)}else if(m.absolute)for await(let S of y(m.absolute,m.size))b+=S.byteLength,yield S;if(b<m.size){let S=m.size-b,O=Buffer.alloc(Math.min(S,1048576));while(S>0){let M=Math.min(S,O.length);S-=M,yield O.subarray(0,M)}}let F=m.size%Z;if(F!==0)yield Buffer.alloc(Z-F);if(a>0&&++d%a===0){let S=globalThis.Bun;if(typeof S?.gc==="function")S.gc(!0)}}if(e.emitEnd!==!1)yield De;l("consumerMs",performance.now()-E),l("consumerReadMs",v),e.onStats?.(s)}finally{i.close(),await h.catch(()=>{return})}}function Xt(e,t,n){return gt({workspace:e.workspace,roots:t,signal:e.signal,disjointRoots:!0,linkedFilesOnly:!0,reemitParentDirs:!0,emitEnd:!1,onEntry:e.onEntry,onStats:(r)=>kt(n,r)})}function cs(){return{entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0}}function Zt(e){try{let t=JSON.parse(tr(e,"utf8"));if(!Array.isArray(t.linkedPaths)||!t.stats)throw Error("Invalid fragment sidecar");return t}catch(t){throw Error(`Cannot read fragment metadata: ${e}`,{cause:t})}}function kt(e,t){e.entries+=t.entries,e.files+=t.files,e.directories+=t.directories,e.symlinks+=t.symlinks,e.hardlinks+=t.hardlinks,e.uncompressedBytes+=t.uncompressedBytes}function ds(e){let t=0,n=[e];while(n.length>0){let r=n.pop(),i;try{i=Ie(r)}catch{continue}if(i.isDirectory()){let s;try{s=Ze(r)}catch{continue}for(let a of s)n.push(I.join(r,a))}else if(i.isFile())t+=i.size}return t}function or(e,t){let n=0,r=[...e];while(r.length>0){let i=r.pop(),s;try{s=Ie(i)}catch{continue}if(n+=1024,n>t)return!1;if(s.isDirectory()){let a;try{a=Ze(i)}catch{continue}for(let o of a)r.push(I.join(i,o))}else if(s.isFile()){if(n+=s.size,n>t)return!1}}return!0}function ls(e,t,n,r){let i=[],s=0;for(let a=0;a<n;a++){let o=n-a;if(o===1){i.push(e.slice(s));break}let c=0;for(let y=s;y<e.length;y++)c+=t[y]??0;let d=c/o,u=a===0&&r>0?d*Math.min(1,r):d,g=[],h=0,f=e.length-(o-1);while(s<f)if(g.push(e[s]),h+=t[s]??0,s++,h>=u)break;i.push(g)}return i}function Qe(e){let t=e.roots[0];if(process.env.FAST_CACHE_FRAGMENT_READY!=="1")return null;if(process.env.FAST_CACHE_PARALLEL_SAVE==="0")return null;if(!t||process.platform!=="linux"&&process.platform!=="darwin"||e.roots.length!==1)return null;let n;try{n=Ie(t)}catch{return null}if(!n.isDirectory())return null;let r=Ze(t).sort(),i=Math.max(2,parseInt(process.env.FAST_CACHE_PARALLEL_MIN_CHILDREN??"64",10));if(r.length<i)return null;let s=parseInt(process.env.FAST_CACHE_PARALLEL_WORKERS??"0",10),a=Math.min(s>0?s:Math.min(4,Math.max(1,Yi().length-1)),r.length);if(a<2)return null;let o=r.map((h)=>I.join(t,h)),c=Math.max(0,parseFloat(process.env.FAST_CACHE_FIRST_FRAME_FRACTION??"0.5")||0),d=process.env.FAST_CACHE_PARALLEL_BALANCE!=="0",u,g=[];if(d){let h=o.map(ds);u=ls(o,h,a,c);let f=new Map;o.forEach((y,v)=>f.set(y,h[v])),g=u.map((y)=>y.reduce((v,E)=>v+(f.get(E)??0),0))}else{let h=Math.ceil(r.length/a);u=[];for(let f=0;f<r.length;f+=h)u.push(o.slice(f,f+h))}return{root:t,rootStat:n,children:r,groups:u,estimatedBytes:g}}async function*us(e,t){let n=t===void 0?Qe(e):t;if(!n){yield*wt(e);return}let{root:r,rootStat:i,groups:s}=n,a=Hi(I.join(Gi(),"fast-cache-frag-")),o=process.env.FAST_CACHE_FRAGMENT_SCRIPT||"",c=o?[o,"--write-fragment"]:["--write-fragment"],d=s.map((u,g)=>{let h=I.join(a,`${g}.tar`),f=I.join(a,`${g}.hardlinks.json`),y=Ki(process.execPath,[...c,h,e.workspace,...u],{env:{...process.env,FAST_CACHE_DEFERRED_HARDLINKS:f},stdio:["ignore","ignore","pipe"]}),v=[];y.stderr?.on("data",(m)=>v.push(m));let E=new Promise((m,b)=>{y.on("error",b),y.on("exit",(F)=>m(F??1))});return{child:y,output:h,sidecar:f,exited:E,stderr:v}});try{let u=Ue(r,e.workspace),g={name:u.endsWith("/")?u:`${u}/`,mode:i.mode&4095,uid:i.uid,gid:i.gid,size:0,mtime:me(i),type:"dir",linkname:"",uname:"",gname:"",devmajor:0,devminor:0},h=Be(g,{paxPrefix:I.basename(g.name)||"entry"});for(let v of h.preamble)yield v;yield h.header;for(let v of d){let E=await v.exited;if(E!==0)throw Error(`Save fragment failed (${E}): ${Buffer.concat(v.stderr).toString("utf8").slice(-2e3)}`);let m=er(v.output);for await(let b of m)yield b;Zn(v.output,{force:!0})}let f=[],y=cs();for(let v of d){let E=Zt(v.sidecar);kt(y,E.stats);for(let m of E.linkedPaths)f.push(m)}if(f.length)yield*Xt(e,f,y);if(y.entries++,y.directories+=1,e.emitEnd!==!1)yield De;l("parallelFragments",s.length),l("deferredHardlinks",y.hardlinks),e.onStats?.(y)}finally{for(let u of d)if(u.child.exitCode===null)u.child.kill("SIGKILL");Zn(a,{recursive:!0,force:!0})}}function cr(e,t){if((process.platform==="linux"||process.platform==="darwin")&&e.roots.length===1&&process.env.FAST_CACHE_PARALLEL_SAVE!=="0")return sr(us(e,t));return wt(e)}var Ji=1048576,ji=64,jt=61440,Xi=16384,Zi=32768,Qi=40960,ns,yt;var bt=ce(()=>{X();jn();mt();ns=process.platform==="darwin"?{2:"ENOENT",12:"ENOMEM",13:"EACCES",20:"ENOTDIR",22:"EINVAL",24:"EMFILE",55:"ENOBUFS",62:"ELOOP",63:"ENAMETOOLONG"}:{2:"ENOENT",12:"ENOMEM",13:"EACCES",20:"ENOTDIR",22:"EINVAL",24:"EMFILE",36:"ENAMETOOLONG",40:"ELOOP",105:"ENOBUFS"};yt=Xn.O_RDONLY|(Xn.O_NOFOLLOW??0)});import{createWriteStream as Sa,writeFileSync as Ca}from"node:fs";async function Gr(e,t,n){let r=performance.now(),i=process.cpuUsage(),s=Sa(e,{highWaterMark:1048576}),a=process.env.FAST_CACHE_DEFERRED_HARDLINKS,o=[],c,d={workspace:t,roots:n,disjointRoots:!0,deferLinkedPath:a?(f)=>o.push(f):void 0,emitEnd:!1,onStats:(f)=>{c=f}},u=process.env.FAST_CACHE_FRAGMENT_COMPRESSION,g=wt(d),h=u==="zstd"||u==="gzip"?Ae(g,u==="gzip"?"gzip":"zstd-without-long"):g;try{for await(let f of h)if(!s.write(f))await new Promise((y,v)=>{s.once("drain",y),s.once("error",v)})}finally{await new Promise((f,y)=>s.end((v)=>v?y(v):f()))}if(a){let f=process.cpuUsage(i);Ca(a,JSON.stringify({linkedPaths:o,cpuUserMs:f.user/1e3,cpuSystemMs:f.system/1e3,wallMs:performance.now()-r,stats:c??{entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0}}))}}var qr=ce(()=>{bt();Fe();se()});var Ke={timeOriginMs:performance.timeOrigin,firstModulePerfMs:performance.now(),firstModuleEpochMs:performance.timeOrigin+performance.now()};function Tt(e){let t=process.env[e];if(t===void 0||t==="")return;let n=Number(t);return Number.isFinite(n)&&n>0?n:void 0}function ve(e){return Math.round(e*10)/10}function mn(e,t){let n=Tt("FAST_CACHE_SPAWN_EPOCH_MS"),r=Tt("FAST_CACHE_BOOTSTRAP_LOADED_MS"),i=Tt("FAST_CACHE_BOOTSTRAP_HANDOFF_MS"),s=n??Ke.timeOriginMs,a=Ke.timeOriginMs+t,o={};if(r!==void 0)o.startupSpawnToBootstrapLoadedMs=ve(r-s),o.startupBootstrapLoadedToHandoffMs=i!==void 0?ve(i-r):0;else o.startupSpawnToBootstrapLoadedMs=0,o.startupBootstrapLoadedToHandoffMs=0;if(i!==void 0)o.startupHandoffToRuntimeMs=ve(Ke.timeOriginMs-i);else o.startupHandoffToRuntimeMs=0;return o.startupRuntimeToFirstModuleMs=ve(Ke.firstModulePerfMs),o.startupFirstModuleToEntryMs=ve(e-Ke.firstModulePerfMs),o.startupEntryToMetricsBeginMs=ve(t-e),o.startupSpawnToMetricsBeginMs=ve(a-s),o}var Mt=globalThis.fetch;if(process.platform!=="win32"&&process.env.FAST_CACHE_PRECONNECT!=="0"&&Mt&&typeof Mt.preconnect==="function")for(let e of["ACTIONS_RESULTS_URL","ACTIONS_CACHE_URL"]){let t=process.env[e];if(!t)continue;try{let n=Mt.preconnect(t);if(n&&typeof n.catch==="function")n.catch(()=>{return})}catch{}}fe();X();fe();X();function ei(){let e=process.env.GITHUB_SERVER_URL;if(!e)return!1;let t=new URL(e).hostname.toLowerCase();return t!=="github.com"&&![".ghe.com",".localhost"].some((n)=>t.endsWith(n))}function qe(){if(ei())return"v1";return process.env.ACTIONS_CACHE_SERVICE_V2?"v2":"v1"}function ct(){if(qe()==="v2")return process.env.ACTIONS_RESULTS_URL||"";return process.env.ACTIONS_CACHE_URL||process.env.ACTIONS_RESULTS_URL||""}function An(){if(qe()==="v2")return!!process.env.ACTIONS_RESULTS_URL;return!!process.env.ACTIONS_CACHE_URL}var ti=["none","read","write","write-only"];function dt(){return(process.env.ACTIONS_CACHE_MODE||"").trim().toLowerCase()}function Ln(e=dt()){if(!ti.includes(e))return!0;return e==="write"||e==="write-only"}function _e(){let e=process.env.ACTIONS_RUNTIME_TOKEN;if(!e)throw Error("Unable to get the ACTIONS_RUNTIME_TOKEN env variable");return e}fe();se();ae();X();Fe();import{chmodSync as ho,closeSync as mo,constants as yi,fchmodSync as po,futimesSync as go,lstatSync as yo,mkdirSync as wo,openSync as ko,realpathSync as bo,unlinkSync as vo,utimesSync as Eo,writeSync as So,writevSync as Co}from"node:fs";ae();X();mt();import{createRequire as gi}from"node:module";var to=gi(import.meta.url);var xo=Promise.resolve();var To=yi.O_NOFOLLOW??0;ae();import{readdir as wi,realpath as ki,stat as Wn}from"node:fs/promises";import*as Vt from"node:os";import*as z from"node:path";var bi=/[*?[]/;function pt(){let e=process.env.GITHUB_WORKSPACE;return e?z.resolve(e):process.cwd()}function vi(e){if(e==="~")return Vt.homedir();if(e.startsWith("~/")||e.startsWith("~\\"))return z.join(Vt.homedir(),e.slice(2));return e}function Ei(e){let t=e.trim();if(!t)return t;t=vi(t);let n=t.split(/[\\/]+/);for(let r=0;r<n.length;r++){if(n[r]==="..")throw new he(`Invalid pattern '${e}'. Relative pathing '.' and '..' is not allowed.`);if(n[r]==="."&&r!==0)throw new he(`Invalid pattern '${e}'. Relative pathing '.' and '..' is not allowed.`)}return t}function Si(e){let t=e.trim(),n=!1;while(t.startsWith("!"))n=!n,t=t.slice(1).trim();return{negate:n,value:t}}function Ci(e,t){return z.isAbsolute(e)?z.normalize(e):z.resolve(t,e)}function _i(e){return bi.test(e)}function Ai(e){let t=e.replace(/\\/g,"/"),n="";for(let r=0;r<t.length;r++){let i=t[r];if(i==="*")if(t[r+1]==="*")if(r++,t[r+1]==="/")r++,n+="(?:.*/)?";else n+=".*";else n+="[^/]*";else if(i==="?")n+="[^/]";else if(i==="["){let s=r+1;if(t[s]==="!"||t[s]==="^")s++;if(t[s]==="]")s++;while(s<t.length&&t[s]!=="]")s++;if(s>=t.length)n+="\\[";else{let a=t.slice(r+1,s);if(a.startsWith("!"))a=`^${a.slice(1)}`;n+=`[${a}]`,r=s}}else if("\\^$+.|(){}".includes(i))n+=`\\${i}`;else n+=i}return new RegExp(`^${n}$`)}function zn(e,t){let n=e.replace(/\\/g,"/"),r=t.replace(/\\/g,"/"),i=globalThis.Bun;if(i?.Glob)try{return new i.Glob(n).match(r)}catch{}return Ai(n).test(r)}async function Li(e,t){let n=globalThis.Bun;if(!n?.Glob)return xi(e,t);let r=[],i=new n.Glob(e);for await(let s of i.scan({cwd:t,dot:!0,onlyFiles:!1,followSymlinks:!1,absolute:!1}))r.push(s);return r}async function Hn(e,t,n,r,i){i?.throwIfAborted();let s;try{s=await ki(e)}catch{s=e}if(r.has(s))return;r.add(s);let a;try{a=await wi(e,{withFileTypes:!0})}catch{return}for(let o of a){let c=z.join(e,o.name),d=z.relative(e,c).split(z.sep).join("/");if(zn(t,d))n.push(c);if(o.isDirectory())await Hn(c,t,n,r,i)}}async function xi(e,t){let n=[];return await Hn(t,e.split(z.sep).join("/"),n,new Set),n}async function $t(e){try{return await Wn(e),!0}catch{return!1}}async function $n(e,t=pt(),n){let r=[],i=[];for(let c of e){if(!c)continue;let d=c.trim();if(!d||d.startsWith("#"))continue;let{negate:u,value:g}=Si(d);if(!g)continue;let h=Ei(g),f=Ci(h,t);if(u)i.push(f);else r.push(f)}let s=new Set;for(let c of r){n?.throwIfAborted();let d=z.parse(c),g=c.slice(d.root.length).split(z.sep).filter(Boolean),h=0;for(let m of g){if(_i(m))break;h++}let f=h>0?z.join(d.root,...g.slice(0,h)):d.root;if(h===g.length){if(await $t(f))s.add(f);continue}let y=g.slice(h).join("/")||"**",v;try{v=await Wn(f)}catch{continue}if(!v.isDirectory())continue;let E=await Li(y,f);for(let m of E){let b=z.resolve(f,m);if(await $t(b))s.add(b)}if(/(^|\/)\*\*$/.test(y)&&await $t(f))s.add(f)}let a=[];for(let c of[...s].sort()){let d=!1;for(let u of i)if(zn(u,c)){d=!0;break}if(!d)a.push(c)}let o=a.map((c)=>{let d=z.relative(t,c);return d===""?".":d.split(z.sep).join("/")});return{roots:a,names:o,workspace:t}}se();X();Fe();mt();bt();import{createReadStream as dr,createWriteStream as fs,mkdtempSync as hs,rmSync as lr,statSync as vt}from"node:fs";import{pipeline as ms}from"node:stream/promises";import{spawn as ps}from"node:child_process";import*as xe from"node:path";import{tmpdir as gs}from"node:os";function ys(){return{entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0}}function ws(e){let t=Buffer.allocUnsafe(8+e.byteLength);return t.writeUInt32LE(407710288,0),t.writeUInt32LE(e.byteLength,4),Buffer.from(e).copy(t,8),t}function We(e){return ws(Buffer.from(JSON.stringify(e),"utf8"))}var Qt=new Uint8Array([81,42,77,24,0,0,0,0]);async function ur(e,t){async function*n(){yield*e}let r=[];for await(let i of Ae(n(),t))r.push(Buffer.from(i));return Buffer.concat(r)}function ks(e,t){let n=Ue(t.root,e.workspace);return{name:n.endsWith("/")?n:`${n}/`,mode:t.rootStat.mode&4095,uid:t.rootStat.uid,gid:t.rootStat.gid,size:0,mtime:me(t.rootStat),type:"dir",linkname:"",uname:"",gname:"",devmajor:0,devminor:0}}function bs(e){let t=Be(e,{paxPrefix:xe.basename(e.name)||"entry"});return[...t.preamble,t.header]}function fr(e,t,n){if(t==="gzip")return;let r=n===void 0?Qe(e):n;if(!r)return;return vs(e,r)}async function*vs(e,t){let n=ks(e,t),r=hs(xe.join(gs(),"fast-cache-frame-")),i=process.env.FAST_CACHE_FRAGMENT_SCRIPT||"",s=i?[i,"--write-fragment"]:["--write-fragment"],a=t.groups.map((L,P)=>({index:P,group:L,output:xe.join(r,`${P}.zst`),sidecar:xe.join(r,`${P}.json`),stderr:[],settledBytes:0,readBytes:0,removed:!1,started:!1})),o=ys(),c=[],d=0,u=0,g=0,h=4194304,f=0,y=0,v=0,E=0,m=0,b=0,F=0,S=0,O=0,M=[];function R(){if(!ie())return;let L=0;for(let P of a){if(P.removed)continue;try{L+=vt(P.output).size}catch{}}if(E++,L<=v)return;v=L;try{let P=process.memoryUsage();m=P.heapUsed,b=P.arrayBuffers,F=P.external,S=P.rss}catch{}}let H=Math.max(1,Math.min(a.length,parseInt(process.env.FAST_CACHE_FRAGMENT_CONCURRENCY??"0",10)||a.length)),D=0,W=0,B=0,V=!1;function J(){while(!V&&B<a.length&&D<H){let L=a[B++];if(L.started=!0,D++,D>W)W=D;let P=ps(process.execPath,[...s,L.output,e.workspace,...L.group],{env:{...process.env,FAST_CACHE_FRAGMENT_COMPRESSION:"zstd",FAST_CACHE_ZSTD_WORKERS:"0",FAST_CACHE_DEFERRED_HARDLINKS:L.sidecar},stdio:["ignore","ignore","pipe"]});L.child=P,P.stderr?.on("data",(U)=>L.stderr.push(U));let ge=new Promise((U,be)=>{P.on("error",be),P.on("exit",(C)=>U(C??1))});L.exited=ge,ge.then((U)=>{if(D--,U!==0)V=!0;else{try{L.settledBytes=vt(L.output).size}catch{L.settledBytes=0}if(f+=L.settledBytes,M.push(L.settledBytes),u+=L.settledBytes,u>g)g=u;R()}J()}).catch(()=>{D--,V=!0,J()})}}J();try{yield We({t:"FCA",v:1});let P=await ur(bs(n),"zstd-without-long");yield We({t:"f",k:"root",n:P.byteLength}),yield P;for(let C of a){J();let w=C.exited;if(!w)throw Error(`Save fragment ${C.index} was never started`);let p=await w;if(p!==0)throw Error(`Save fragment failed (${p}): ${Buffer.concat(C.stderr).toString("utf8").slice(-2e3)}`);let _=Zt(C.sidecar);kt(o,_.stats),d+=(_.cpuUserMs??0)+(_.cpuSystemMs??0);for(let T of _.linkedPaths)c.push(T);u-=C.settledBytes,C.settledBytes=0;let x=vt(C.output).size;yield We({t:"f",k:"fragment",n:x}),R();let k=dr(C.output),A=0;for await(let T of k){if(y+=T.byteLength,C.readBytes+=T.byteLength,T.byteLength>O)O=T.byteLength;if(A+=T.byteLength,A>=h)A=0,R();yield T}C.removed=!0,lr(C.output,{force:!0}),R()}if(c.length){let C=Xt(e,c,o),w=xe.join(r,"linked.zst");await ms(Ae(C,"zstd-without-long"),fs(w)),yield We({t:"f",k:"links",n:vt(w).size}),yield*dr(w)}let U=await ur([De],"zstd-without-long");yield We({t:"f",k:"tail",n:U.byteLength}),yield U,o.entries++,o.directories+=1,te("archive.uncompressed",o.uncompressedBytes),e.onFileBytes?.(o.uncompressedBytes),yield We({t:"end"}),l("parallelFragments",t.groups.length),l("frameEstimatedBytes",t.estimatedBytes),l("frameConcurrencyLimit",H),l("frameConcurrencyMax",W),l("deferredHardlinks",o.hardlinks),l("framedArchive",!0),l("frameWorkerCpuMs",d),l("frameOrderWaitMaxBytes",g),l("frameSpoolWrittenBytes",f),l("frameSpoolReadBytes",y),l("frameSpoolMaxBytes",v),l("frameSpoolSamples",E),l("frameSpoolMaxHeapUsedBytes",m),l("frameSpoolMaxArrayBuffersBytes",b),l("frameSpoolMaxExternalBytes",F),l("frameSpoolMaxRssBytes",S),l("frameSpoolMaxReadChunkBytes",O),l("frameSpoolFragmentBytes",M),e.onStats?.(o)}finally{for(let L of a)if(L.child&&L.child.exitCode===null)L.child.kill("SIGKILL");lr(r,{recursive:!0,force:!0})}}X();Fe();se();import{createHash as Ss}from"node:crypto";import{accessSync as Cs,constants as _s,statSync as As}from"node:fs";import*as hr from"node:path";function Ls(e){let t=globalThis.Bun?.CryptoHasher;if(t)try{return new t("sha256").update(e).digest("hex")}catch{}return Ss("sha256").update(e).digest("hex")}function Et(e,t,n=!1,r=process.platform){let i=e.slice();if(t)i.push(t);if(r==="win32"&&!n)i.push("windows-only");return i.push(xn),Ls(i.join("|"))}function xs(e){let t=process.env.PATH??"",n=process.platform==="win32"?";":":",r=process.platform==="win32"?(process.env.PATHEXT??".EXE;.CMD;.BAT;.COM").split(";"):[""];for(let i of t.split(n)){if(!i)continue;for(let s of r){let a=hr.join(i,`${e}${s}`);try{if(!As(a).isFile())continue;if(process.platform!=="win32")Cs(a,_s.X_OK);return a}catch{}}}return}function en(){let e=(process.env.FAST_CACHE_COMPRESSION??"").trim().toLowerCase();if(e==="gzip")return"gzip";if(e==="zstd"||e==="zstd-without-long")return"zstd-without-long";let t=globalThis.Bun?.which;if(typeof t==="function")try{if(t("zstd"))return"zstd-without-long";return"gzip"}catch{}return xs("zstd")?"zstd-without-long":"gzip"}se();ae();fe();fe();se();ae();X();X();import*as Ct from"node:https";import*as yr from"node:tls";var Ts=[8,0,3,6,19,31,12,4,11,14,5,32,2,10,7,13,15,30,1,18,9,16,17],tn=Ts.map((e)=>`productionresultssa${e}.blob.core.windows.net`),mr=0,Ms=50,Rs=120,Ns=3e3,Os=3e4;function pr(){let e=process.env.FAST_CACHE_PRECONNECT_COUNT,t=e===void 0?mr:Number(e);if(!Number.isFinite(t))return tn.slice(0,mr);return tn.slice(0,Math.max(0,Math.min(tn.length,Math.floor(t))))}function wr(){let e=Number(process.env.FAST_CACHE_PRECONNECT_WAIT_MS);return Number.isFinite(e)&&e>=0?e:Rs}var ue=!1,nn=0,ze=0,oe,ke,He,St=[],et=0,gr=0;function Fs(){if(process.platform==="win32")return!0;if(process.env.FAST_CACHE_PRECONNECT==="0")return!0;for(let e of["HTTPS_PROXY","https_proxy","HTTP_PROXY","http_proxy","ALL_PROXY","all_proxy"])if(process.env[e])return!0;if(typeof Bun>"u"||typeof Bun.connect!=="function")return!0;return!1}function Ps(){let e=Number(process.env.FAST_CACHE_PRECONNECT_THRESHOLD_MS);return Number.isFinite(e)&&e>=0?e:Ms}function Bs(e,t){let n=performance.now();return new Promise((r,i)=>{let s=!1,a=setTimeout(()=>{if(s)return;s=!0,i(Error("TCP probe timed out"))},3e3);a.unref?.();let o=Bun.connect;o({hostname:e,port:t,socket:{open(c){if(s)return;s=!0,clearTimeout(a);let d=performance.now()-n;try{if(typeof c.end==="function")c.end();else c.terminate?.()}catch{}r(d)},data(){},close(){},error(){}}}).catch((c)=>{if(s)return;s=!0,clearTimeout(a),i(c)})})}function tt(e){if(e.timer)clearTimeout(e.timer),e.timer=void 0;try{e.socket.destroy()}catch{}}function rn(){if(He)clearTimeout(He),He=void 0;St=[]}function Ds(e,t,n){let r=yr.connect({host:e,port:443,servername:e,rejectUnauthorized:!0,ALPNProtocols:["http/1.1"]}),i={host:e,socket:r,ready:Promise.resolve()};i.ready=new Promise((s,a)=>{i.timer=setTimeout(()=>{if(i.readyMs!==void 0||i.error)return;i.error="preconnect timed out",tt(i),a(Error(i.error))},Ns),i.timer.unref?.(),r.once("secureConnect",()=>{if(i.error)return;if(i.timer)clearTimeout(i.timer),i.timer=void 0;i.readyMs=performance.now()-n,s()}),r.once("error",(o)=>{if(i.error)return;if(i.timer)clearTimeout(i.timer),i.timer=void 0;i.error=String(o),a(o)})}),i.ready.catch(()=>{return}),r.on("error",()=>{return}),t.set(e,i),et++,l("uploadPreconnectLaunched",et)}function Is(e){let t=new Map,n=performance.now();gr=e.length,et=0,St=e.slice(),l("uploadPreconnectPlanned",gr),l("uploadPreconnectLaunched",0);let r=Number(process.env.FAST_CACHE_PRECONNECT_BATCH),i=Number.isFinite(r)&&r>=1?Math.floor(r):4,s=Number(process.env.FAST_CACHE_PRECONNECT_STAGGER_MS),a=Number.isFinite(s)&&s>=0?Math.floor(s):10,o=()=>{He=void 0;let c=St.splice(0,i);for(let d of c)Ds(d,t,n);if(St.length>0)He=setTimeout(o,a),He.unref?.()};return o(),t}function kr(){if(ue||Fs())return;if(!process.env.ACTIONS_CACHE_SERVICE_V2)return;if(pr().length===0)return;let e=process.env.ACTIONS_RESULTS_URL;if(!e)return;let t;try{t=new URL(e)}catch{return}if(t.protocol!=="https:"||t.port)return;ue=!0,nn=performance.now();let n=++ze,r=Ps(),i=!1,s=!1,a=()=>{if(i)return;i=!0;let u=pr();if(l("uploadPreconnectCandidateDelayMs",Math.round((performance.now()-nn)*10)/10),u.length===0){l("uploadPreconnectCandidates",0),l("uploadPreconnectPlanned",0),ue=!1;return}oe=Is(u),l("uploadPreconnectCandidates",oe.size)},o=!1,c=()=>{if(n!==ze||!ue||s)return;if(!o){o=!0,setTimeout(c,0).unref?.();return}a()},d=setTimeout(c,r);d.unref?.(),Bs(t.hostname,443).then((u)=>{if(s=!0,clearTimeout(d),n!==ze||!ue)return;if(l("uploadPreconnectProbeMs",Math.round(u*10)/10),u>r)a();else{if(oe){rn();for(let g of oe.values())tt(g);oe=void 0}ue=!1}},()=>{if(s=!0,clearTimeout(d),n!==ze)return;if(!oe)ue=!1})}function br(e){if(ke)ke.release();rn();let t=oe;if(oe=void 0,ze++,!t){ue=!1;return}let n=e.toLowerCase(),r=t.get(n);l("uploadPreconnectHost",n),l("uploadPreconnectCandidates",et),l("uploadPreconnectLaunchedAtClaim",et),l("uploadPreconnectClaimed",r!==void 0),l("uploadPreconnectClaimMs",Math.round((performance.now()-nn)*10)/10),l("uploadPreconnectReadyMs",r?.readyMs===void 0?null:Math.round(r.readyMs*10)/10);for(let a of t.values())if(a!==r)tt(a);if(ue=!1,!r)return;let i=!1,s={host:n,socket:r.socket,ready:r.ready,isReady:()=>r.readyMs!==void 0&&!r.error,isUsable:()=>!r.error&&!r.socket.destroyed,release:()=>{if(i)return;if(i=!0,tt(r),ke===s)ke=void 0}};return ke=s,s}function _t(){if(ze++,ue=!1,rn(),oe){for(let e of oe.values())tt(e);oe=void 0}if(ke)ke.release(),ke=void 0}class vr extends Ct.Agent{socket;constructor(e){super({keepAlive:!1,maxSockets:1}),this.socket=e}createConnection(e,t){let n=this.socket;if(this.socket=void 0,n)return n;return super.createConnection(e,t)}}function Er(e,t,n,r,i){let s=new URL(e);if(s.protocol!=="https:")return Promise.reject(Error("preconnected upload requires https"));let a=Number(process.env.FAST_CACHE_SOCKET_TIMEOUT_MS),o=Number.isFinite(a)&&a>0?a:Os,c=new vr(r.socket),d=Buffer.isBuffer(t)?t:Buffer.from(t.buffer,t.byteOffset,t.byteLength);return new Promise((u,g)=>{let h=!1,f=(E,m)=>{if(h)return;if(h=!0,i?.removeEventListener("abort",v),E)g(E);else u(m)},y=Ct.request({protocol:"https:",hostname:s.hostname,port:s.port||443,path:`${s.pathname}${s.search}`,method:"PUT",agent:c,signal:i,headers:{...n,"Content-Length":String(d.byteLength)}},(E)=>{let m=[],b=0;E.on("data",(F)=>{if(b>=65536)return;let S=Buffer.from(F),O=Math.min(S.byteLength,65536-b);m.push(S.subarray(0,O)),b+=O}),E.on("error",(F)=>f(F)),E.on("aborted",()=>f(Error("upload response aborted"))),E.on("end",()=>{if(E.complete===!1){f(Error("upload response incomplete"));return}f(null,{status:E.statusCode??0,statusText:E.statusMessage??"",body:Buffer.concat(m).toString("utf8")})})});function v(){y.destroy(Error("upload aborted"))}if(i?.aborted)v();else i?.addEventListener("abort",v,{once:!0});y.setTimeout(o,()=>{y.destroy(Error("upload timed out"))}),y.on("error",(E)=>f(E)),y.end(d)}).finally(()=>{c.destroy(),r.release()})}function Ve(e){return new Promise((t)=>setTimeout(t,e))}function _r(e){if(process.platform==="win32"||process.env.FAST_CACHE_PRECONNECT==="0")return;let t=globalThis.fetch;if(!t||typeof t.preconnect!=="function")return;try{let n=t.preconnect(e);if(n&&typeof n.catch==="function")n.catch(()=>{return})}catch{}}function $e(e){return e===429||e===502||e===503||e===504||e>=500}var ne={requests:0,retries:0,status429:0,status503:0};function sn(e,t){if(ne.requests++,e===429)ne.status429++;if(e===503)ne.status503++;if(t)ne.retries++}function Ar(e,t){return`${e.endsWith("/")?e:`${e}/`}${t}`}async function nt(e,t,n={}){let r=n.attempts??Rn,i=n.delayMs??Nn,s;for(let a=1;a<=r;a++){let o=new Headers(t.headers);if(o.set("User-Agent",lt),n.token)o.set("Authorization",`Bearer ${n.token}`);for(let[c,d]of Object.entries(n.headers??{}))o.set(c,d);try{let c=await fetch(e,{...t,headers:o,signal:n.signal});sn(c.status,!c.ok&&a<r&&$e(c.status));let d=await c.text(),u;try{u=d?JSON.parse(d):{}}catch{u={}}if(c.ok)return{status:c.status,headers:c.headers,body:u,text:d};let g=u.message??u.msg??d??`Cache service responded with ${c.status}`;if(a<r&&$e(c.status)){j(`HTTP ${c.status} from ${e}; retrying in ${i} ms`),await Ve(i),s=new Y(g,c.status);continue}throw new Y(g,c.status)}catch(c){if(c instanceof Y&&!$e(c.statusCode??0))throw c;if(s=c,a<r){j(`Request to ${e} failed: ${c.message}; retrying`),await Ve(i);continue}throw c}}throw s instanceof Error?s:Error(String(s))}function Us(e){let t=0;for(let n of e)t+=n.byteLength;return t}function Ws(e,t){let n=e.slice(),r=0;return new ReadableStream({pull(i){while(r<n.length){let s=n[r++];if(s.byteLength>0){i.enqueue(s);return}}if(t)t.settled=!0;i.close()},cancel(){if(t)t.settled=!0}})}function Lr(e,t,n){if(t===0){if(n)n.settled=!0;return{body:new Uint8Array(0)}}return{body:Ws(e,n),duplex:"half"}}class xr{blockSize;capacity;free=[];allocated=0;constructor(e,t){this.blockSize=e;this.capacity=t}acquire(){let e=this.free.pop();if(e)return e;if(this.allocated>=this.capacity)throw Error(`Upload buffer pool exhausted (${this.capacity} blocks of ${this.blockSize} bytes)`);return this.allocated++,Buffer.allocUnsafe(this.blockSize)}release(e){this.free.push(e)}stats(){return{capacity:this.capacity,allocated:this.allocated,free:this.free.length}}}class an{blockSize;parts=[];used=0;pooled;mode;pool;copiedBytes=0;ownedBytes=0;compactedBytes=0;quarantined=0;constructor(e,t){this.blockSize=e;this.pool=new xr(e,t+1)}get pending(){return this.used}append(e,t,n,r){if(this.used===0&&this.mode===void 0)this.mode=r?"owned":"pooled";let i=e.subarray(t,t+n);if(this.mode==="owned"){if(r)if(e.buffer.byteLength>n*2)i=Buffer.from(i),this.compactedBytes+=n;else this.ownedBytes+=n;else i=Buffer.from(i),this.copiedBytes+=n;this.parts.push(i)}else{let s=this.pooled;if(!s)s=this.pool.acquire(),this.pooled=s;s.set(i,this.used),this.copiedBytes+=n}this.used+=n}take(){if(this.used===0)return;if(this.pooled)this.parts.push(this.pooled.subarray(0,this.used));let e={parts:this.parts,size:this.used,pooled:this.pooled};return this.parts=[],this.used=0,this.pooled=void 0,e}release(e,t=!0){if(e.parts.length=0,e.pooled){if(t)this.pool.release(e.pooled);else this.quarantined++;e.pooled=void 0}}stats(){let e=this.pool.stats();return{uploadBufferPoolCapacity:e.capacity,uploadBufferPoolAllocated:e.allocated,uploadBufferPoolQuarantined:this.quarantined,uploadSinkCopiedBytes:this.copiedBytes,uploadSinkOwnedBytes:this.ownedBytes,uploadSinkCompactedBytes:this.compactedBytes}}}function zs(e){let t=e.status===429||e.status===502||e.status===503||e.status===504||e.status>=500;if(sn(e.status,t),e.status<200||e.status>=300)throw new Y(e.body||`Upload failed with ${e.status}`,e.status)}function Hs(e,t,n){if(e.isReady())return Promise.resolve(e.isUsable());if(!e.isUsable()||t<=0||n?.aborted)return Promise.resolve(!1);return new Promise((r)=>{let i=!1,s=(c)=>{if(i)return;i=!0,clearTimeout(o),n?.removeEventListener("abort",a),r(c)},a=()=>s(!1),o=setTimeout(()=>s(!1),t);o.unref?.(),n?.addEventListener("abort",a,{once:!0}),e.ready.then(()=>s(e.isUsable()),()=>s(!1))})}async function $s(e,t,n,r,i){let s=()=>{te("upload",t.byteLength),r.onUploaded?.(t.byteLength)};if(!i.isUsable()){l("uploadPreconnectUsed","unusable"),i.release(),await Te(e,t,n,r);return}if(r.signal?.aborted){i.release(),await Te(e,t,n,r);return}let a=i.isReady(),o=performance.now(),c=await Hs(i,wr(),r.signal);if(l("uploadPreconnectWaitMs",Math.round((performance.now()-o)*10)/10),!c){l("uploadPreconnectUsed","timeout"),i.release(),await Te(e,t,n,r);return}try{let d=await Er(e,t,n,i,r.signal);zs(d),l("uploadPreconnectUsed",a?"ready":"waited"),s();return}catch(d){if(l("uploadPreconnectUsed","failed"),i.release(),r.signal?.aborted)throw d}await Te(e,t,n,r)}async function Te(e,t,n,r,i){let s=Array.isArray(t)?t:void 0,a=s?Us(s):t.byteLength,o=4,c;for(let d=1;d<=4;d++){let u=s&&a>0?{settled:!1}:void 0;try{let g={method:"PUT",headers:{...n,"Content-Length":String(a)},signal:r.signal};if(s){let y=Lr(s,a,u);if(g.body=y.body,y.duplex)g.duplex=y.duplex}else g.body=t;let h;try{h=await fetch(e,g)}finally{if(u&&!u.settled&&i)i.settled=!1}if(sn(h.status,!h.ok&&d<4&&$e(h.status)),h.ok){te("upload",a),r.onUploaded?.(a),await h.arrayBuffer().catch(()=>{return});return}let f=await h.text().catch(()=>"");if(d<4&&$e(h.status)){await Ve(250*d),c=new Y(f||`Upload failed with ${h.status}`,h.status);continue}throw new Y(f||`Upload failed with ${h.status}`,h.status)}catch(g){if(c=g,r.signal?.aborted)throw g;if(d<4){await Ve(250*d);continue}throw g}}throw c instanceof Error?c:Error(String(c))}function Vs(e){return Buffer.from(e.toString(16).padStart(16,"0"),"ascii").toString("base64")}function Sr(e,t){let n=new URL(e);for(let[r,i]of Object.entries(t))n.searchParams.set(r,i);return n.toString()}class on{url;blockSize;concurrency;signal;startedAt;builder;index=0;ids=[];inflight=new Set;startedBlocks=!1;totalSize=0;uploadRequestMs=0;firstUploadAt;failure;preconnected;constructor(e,t={}){this.url=e,this.blockSize=Math.max(4194304,t.blockSize??33554432),this.concurrency=Math.max(1,t.concurrency??6),this.signal=t.signal,this.startedAt=t.startedAt,this.builder=new an(this.blockSize,this.concurrency);try{let n=new URL(e);if(l("uploadHost",n.hostname),n.protocol==="https:")this.preconnected=br(n.hostname)}catch{}if(!this.preconnected)_r(this.url)}async write(e,t={}){this.totalSize+=e.byteLength;let n=t.owned===!0,r=0;while(r<e.byteLength){let i=Math.min(e.byteLength-r,this.blockSize-this.builder.pending);if(this.builder.append(e,r,i,n),r+=i,this.builder.pending===this.blockSize)await this.flushBlock()}}async flushBlock(){let e=this.builder.take();if(!e)return;if(this.preconnected)this.preconnected.release(),this.preconnected=void 0;this.startedBlocks=!0;let t=this.index++,n=Vs(t);this.ids.push(n);let r=Sr(this.url,{comp:"block",blockid:n});if(this.firstUploadAt===void 0)this.firstUploadAt=performance.now();let i=performance.now(),s={settled:!0},a;if(a=Te(r,e.parts,{"x-ms-blob-type":"BlockBlob","x-ms-version":"2023-11-03","Content-Type":"application/octet-stream"},{signal:this.signal},s).then(()=>{this.builder.release(e,s.settled)},(o)=>{throw this.builder.release(e,!1),this.failure??=o,o}).finally(()=>{this.uploadRequestMs+=performance.now()-i,this.inflight.delete(a)}),a.catch(()=>{return}),this.inflight.add(a),this.inflight.size>=this.concurrency)await Promise.race(this.inflight)}async finish(){if(!this.startedBlocks){let e=this.builder.take(),t=e?.parts??[];if(this.firstUploadAt===void 0)this.firstUploadAt=performance.now();let n=performance.now(),r=Buffer.concat(t),i=this.preconnected;this.preconnected=void 0;let s={"x-ms-blob-type":"BlockBlob","x-ms-version":"2023-11-03","Content-Type":"application/octet-stream"};try{if(i)await $s(this.url,r,s,{signal:this.signal},i);else await Te(this.url,r,s,{signal:this.signal})}finally{if(i?.release(),e)this.builder.release(e,!0)}this.uploadRequestMs+=performance.now()-n}else{await this.flushBlock();while(this.inflight.size>0){let r=(await Promise.allSettled([...this.inflight])).find((i)=>i.status==="rejected");if(r)throw r.reason}if(this.failure!==void 0)throw this.failure;let e='<?xml version="1.0" encoding="utf-8"?><BlockList>'+this.ids.map((n)=>`<Latest>${n}</Latest>`).join("")+"</BlockList>",t=Sr(this.url,{comp:"blocklist"});await Te(t,Buffer.from(e,"utf8"),{"x-ms-version":"2023-11-03","Content-Type":"application/xml"},{signal:this.signal})}if(this.preconnected)this.preconnected.release(),this.preconnected=void 0;l("uploadRequestMs",this.uploadRequestMs),l("uploadBytes",this.totalSize),l("httpRequests",ne.requests),l("httpRetries",ne.retries),l("http429",ne.status429),l("http503",ne.status503);for(let[e,t]of Object.entries(this.builder.stats()))l(e,t);if(this.startedAt!==void 0&&this.firstUploadAt!==void 0)l("firstUploadMs",this.firstUploadAt-this.startedAt);return{size:this.totalSize}}}class cn{url;chunkSize;concurrency;token;signal;builder;offset=0;inflight=new Set;totalSize=0;uploadRequestMs=0;failure;constructor(e,t={}){this.url=e,this.chunkSize=Math.max(1,t.uploadChunkSize??t.blockSize??33554432),this.concurrency=Math.max(1,t.concurrency??4),this.token=t.token,this.signal=t.signal,this.builder=new an(this.chunkSize,this.concurrency),_r(this.url)}async write(e,t={}){this.totalSize+=e.byteLength;let n=t.owned===!0,r=0;while(r<e.byteLength){let i=Math.min(e.byteLength-r,this.chunkSize-this.builder.pending);if(this.builder.append(e,r,i,n),r+=i,this.builder.pending===this.chunkSize)await this.flush()}}async flush(){let e=this.builder.take();if(!e)return;let t=e.size,n=this.offset,r=n+t-1;this.offset+=t;let i={"Content-Type":"application/octet-stream","Content-Range":`bytes ${n}-${r}/*`,"Content-Length":String(t)};if(this.token)i.Authorization=`Bearer ${this.token}`;let s={settled:!0},a;if(a=(async()=>{let o=performance.now(),c;for(let d=1;d<=3;d++){let u={settled:!1},g=Lr(e.parts,t,u),h={method:"PATCH",headers:{...i,"User-Agent":lt},body:g.body,signal:this.signal};if(g.duplex)h.duplex=g.duplex;let f;try{f=await fetch(this.url,h)}catch(v){if(!u.settled)s.settled=!1;if(c=v,this.signal?.aborted)throw v;if(d===3)throw v;await Ve(250*d);continue}if(!u.settled)s.settled=!1;if(f.ok){te("upload",t),await f.arrayBuffer().catch(()=>{return}),this.uploadRequestMs+=performance.now()-o;return}let y=await f.text().catch(()=>"");if(c=new Y(y||`Cache service responded with ${f.status} during upload chunk`,f.status),this.signal?.aborted)throw c;if(!$e(f.status)||d===3)throw c;await Ve(250*d)}throw c instanceof Error?c:Error(String(c))})().then(()=>{this.builder.release(e,s.settled)},(o)=>{throw this.builder.release(e,!1),this.failure??=o,o}).finally(()=>{this.inflight.delete(a)}),a.catch(()=>{return}),this.inflight.add(a),this.inflight.size>=this.concurrency)await Promise.race(this.inflight)}async finish(){await this.flush();while(this.inflight.size>0){let t=(await Promise.allSettled([...this.inflight])).find((n)=>n.status==="rejected");if(t)throw t.reason}if(this.failure!==void 0)throw this.failure;l("uploadRequestMs",this.uploadRequestMs),l("uploadBytes",this.totalSize),l("httpRequests",ne.requests),l("httpRetries",ne.retries),l("http429",ne.status429),l("http503",ne.status503);for(let[e,t]of Object.entries(this.builder.stats()))l(e,t);return{size:this.totalSize}}}function dn(e){let t=ct();if(!t)throw Error("Cache Service Url not found, unable to restore cache.");return Ar(t,`_apis/artifactcache/${e}`)}var Tr="application/json;api-version=6.0-preview.1";async function Mr(e,t,n,r,i){let s=Et(t,n,r),a={key:e,version:s};if(i!==void 0)a.cacheSize=i;let o;try{o=await nt(dn("caches"),{method:"POST",headers:{"Content-Type":"application/json",Accept:Tr},body:JSON.stringify(a)},{token:_e(),attempts:2})}catch(c){if(c instanceof Y&&c.message.includes(On))throw new we(`Unable to reserve cache with key ${e}. More details: ${c.message}`);if(c instanceof Y&&c.statusCode===400)throw new Q(c.message);if(c instanceof Y&&c.statusCode!==void 0)throw new Q(`Unable to reserve cache with key ${e}, another job may be creating this cache.`);throw c}if(!o.body.cacheId)throw new Q(`Unable to reserve cache with key ${e}, another job may be creating this cache. More details: ${o.body.message??""}`);return{cacheId:o.body.cacheId,version:s}}async function Rr(e,t){let n=await nt(dn(`caches/${e}`),{method:"POST",headers:{"Content-Type":"application/json",Accept:Tr},body:JSON.stringify({size:t})},{token:_e(),attempts:2});if(n.status<200||n.status>=300)throw Error(`Cache service responded with ${n.status} during commit cache.`)}function Nr(e){return dn(`caches/${e}`)}se();ae();fe();function Ks(e){let t=ct();if(!t)throw Error("Cache Service Url not found, unable to restore cache.");return new URL(`/twirp/${Mn}/${e}`,t).href}async function Or(e,t){return(await nt(Ks(e),{method:"POST",headers:{"Content-Type":"application/json",Accept:"application/json"},body:JSON.stringify(t)},{token:_e(),attempts:5,delayMs:3e3})).body}async function Fr(e,t,n,r){let i=Et(t,n,r),s;try{s=await Or("CreateCacheEntry",{key:e,version:i})}catch(a){let o=a.message??"";if(o.includes("cache write denied:"))throw new we(`Unable to reserve cache with key ${e}. More details: ${o}`);if(a instanceof Y)throw new Q(`Unable to reserve cache with key ${e}, another job may be creating this cache.`);throw new Q(`Unable to reserve cache with key ${e}.`)}if(!s.ok){let a=s.message??"";if(a.startsWith("cache write denied:"))throw new we(`Unable to reserve cache with key ${e}. More details: ${a}`);if(a)de(`Cache reservation failed: ${a}`);throw new Q(`Unable to reserve cache with key ${e}, another job may be creating this cache.`)}if(!s.signed_upload_url)throw new Q(`Unable to reserve cache with key ${e}.`);return Nt(s.signed_upload_url),{uploadUrl:s.signed_upload_url,version:i}}async function Pr(e,t,n){let r=await Or("FinalizeCacheEntryUpload",{key:e,version:t,size_bytes:String(n)});if(!r.ok){if(r.message)throw new Je(r.message);throw Error(`Unable to finalize cache with key ${e}, another job may be finalizing this cache.`)}let i=parseInt(r.entry_id??"0",10);return Number.isFinite(i)?i:0}se();ae();X();var qs=1048576,Dc=256*qs;fe();se();ae();X();bt();X();import{closeSync as Js,constants as Dr,lstatSync as js,openSync as Xs,readdirSync as Zs,readSync as Qs}from"node:fs";import*as Ir from"node:path";import{constants as ea,zstdCompressSync as ta}from"node:zlib";var na=1048576,ra=8388608,ia=Dr.O_NOFOLLOW??0;function At(e,t){let n=process.env[e];if(n===void 0)return t;let r=Number(n);return Number.isFinite(r)&&r>0?r:t}function Lt(e,t={}){return{enabled:!1,level:3,threads:"default",skipped:e,entriesScanned:0,observedBytes:0,largeFileFraction:0,sampledFiles:0,sampleBytes:0,ratioL1:1,ratioL3:1,compressMsL1:0,compressMsL3:0,predictedMsL1:0,predictedMsL3:0,scanMs:0,readMs:0,compressMs:0,totalMs:0,truncated:!1,...t}}function Br(e,t){if(e.length===0)return{bytes:0,ms:0};let n=e.length===1?e[0]:Buffer.concat(e),r=performance.now();return{bytes:ta(n,{params:{[ea.ZSTD_c_compressionLevel]:t}}).byteLength,ms:performance.now()-r}}function Ur(e){if(process.env.FAST_CACHE_ADAPTIVE_COMPRESSION==="0")return Lt("disabled");if(e.length===0)return Lt("no-roots");let t=Math.floor(At("FAST_CACHE_ADAPTIVE_SCAN_LIMIT",1024)),n=Math.max(1,Math.floor(At("FAST_CACHE_ADAPTIVE_SAMPLE_FILES",8))),r=Math.max(4096,Math.floor(At("FAST_CACHE_ADAPTIVE_SAMPLE_BYTES",131072))),i=At("FAST_CACHE_ADAPTIVE_UPLOAD_MBPS",60),s=performance.now(),a=performance.now(),o=[],c=[...e].reverse(),d=0,u=0,g=0,h=!1;while(c.length>0&&d<t){let p=c.pop(),_;try{_=Zs(p)}catch{continue}for(let x of _){if(d>=t){h=!0;break}let N=Ir.join(p,x),k;try{k=js(N)}catch{continue}if(d++,k.isDirectory())c.push(N);else if(k.isFile()){if(o.push({path:N,size:k.size}),u+=k.size,k.size>=na)g+=k.size}}}if(c.length>0)h=!0;let f=performance.now()-a;if(o.length===0||u<ra)return Lt("small-or-empty",{entriesScanned:d,observedBytes:u,largeFileFraction:u?g/u:0,scanMs:f,totalMs:performance.now()-s,truncated:h});o.sort((p,_)=>_.size-p.size);let y=[];if(o.length<=n)y.push(...o);else{let p=Math.max(1,Math.ceil(n/2));for(let k=0;k<p;k++)y.push(o[k]);let _=n-y.length,x=p,N=o.length-x;for(let k=0;k<_&&N>0;k++){let A=x+Math.min(N-1,Math.floor((k+.5)*N/_));y.push(o[A])}}let v=performance.now(),E=[],m=0;for(let p of y){if(p.size<=0)continue;let _=[],x=p.size<=r?[0]:p.size<=r*3?[0,Math.max(0,p.size-r)]:[0,Math.floor(p.size/2-r/2),Math.max(0,p.size-r)],N=new Set,k=-1;try{k=Xs(p.path,Dr.O_RDONLY|ia);for(let A of x){if(N.has(A)||A<0||A>=p.size)continue;N.add(A);let T=Math.min(r,p.size-A);if(T<=0)continue;let K=Buffer.allocUnsafe(T),G=0;try{while(G<T){let rt=Qs(k,K,G,T-G,A+G);if(rt<=0)break;G+=rt}}catch{continue}if(G>0)_.push(G===K.length?K:K.subarray(0,G)),m+=G}}catch{}finally{if(k>=0)Js(k)}if(_.length>0)E.push({size:p.size,chunks:_,bytes:_.reduce((A,T)=>A+T.byteLength,0)})}let b=performance.now()-v;if(m===0||E.length===0)return Lt("no-samples",{entriesScanned:d,observedBytes:u,largeFileFraction:u?g/u:0,scanMs:f,readMs:b,totalMs:performance.now()-s,truncated:h});let F=performance.now(),S=0,O=0,M=0,R=0,H=0;for(let p of E){let _=Br(p.chunks,1),x=Br(p.chunks,3);R+=_.ms,H+=x.ms;let N=Math.max(1,p.size);S+=_.bytes/p.bytes*N,O+=x.bytes/p.bytes*N,M+=N}let D=performance.now()-F,W=S/M,B=O/M,V=m/Math.max(R,.05),J=m/Math.max(H,.05),L=i*1024*1024/1e3,P=Math.max(u/V,u*W/L),ge=Math.max(u/J,u*B/L),U=u?g/u:0,be=U>=.7;return{enabled:!0,level:B>=.95?1:3,threads:be?"all":"default",entriesScanned:d,observedBytes:u,largeFileFraction:U,sampledFiles:E.length,sampleBytes:m,ratioL1:W,ratioL3:B,compressMsL1:R,compressMsL3:H,predictedMsL1:P,predictedMsL3:ge,scanMs:f,readMs:b,compressMs:D,totalMs:performance.now()-s,truncated:h}}function ln(e,t){if(!ie())return;if(!e){l("adaptiveCompression","disabled");return}if(l("adaptiveCompression",e.enabled?"sampled":e.skipped??"skipped"),l("adaptiveSamplingMs",e.totalMs),l("adaptiveScanMs",e.scanMs),l("adaptiveReadMs",e.readMs),l("adaptiveCompressMs",e.compressMs),l("adaptiveEntriesScanned",e.entriesScanned),l("adaptiveTruncated",e.truncated),l("adaptiveObservedBytes",e.observedBytes),l("adaptiveLargeFileFraction",e.largeFileFraction),l("adaptiveSampledFiles",e.sampledFiles),l("adaptiveSampleBytes",e.sampleBytes),e.enabled)l("adaptiveRatioL1",e.ratioL1),l("adaptiveRatioL3",e.ratioL3),l("adaptiveCompressMsL1",e.compressMsL1),l("adaptiveCompressMsL3",e.compressMsL3),l("adaptivePredictedMsL1",e.predictedMsL1),l("adaptivePredictedMsL3",e.predictedMsL3),l("adaptiveChosenLevel",e.level),l("adaptiveChosenThreads",e.threads);if(t)l("adaptiveCompressionMethod",t)}Fe();var pe=1048576;function sa(e){if(!e||e.length===0)throw new he("Path Validation Error: At least one directory or file path is required")}function aa(e){if(e.length>512)throw new he(`Key Validation Error: ${e} cannot be larger than 512 characters.`);if(!/^[^,]*$/.test(e))throw new he(`Key Validation Error: ${e} cannot contain commas.`)}function oa(e){let t=Number(process.env.CACHE_UPLOAD_CHUNK_SIZE),n=e;if(Number.isFinite(t)&&t>0)n=Math.min(128*pe,t*pe);return Math.max(1,n??32*pe)}function Wr(){let e=Number(process.env.CACHE_UPLOAD_CONCURRENCY);if(Number.isFinite(e)&&e>0)return Math.min(64,Math.floor(e));return 8}async function Hr(e,t,n={},r=!1){try{return await ca(e,t,n,r)}finally{_t()}}async function ca(e,t,n,r){ee("save.setup"),sa(e),aa(t);let i=dt();if(!Ln(i))return re(`Cache save skipped: the effective cache-mode '${i}' does not permit writes.`),j(`Skipped save for paths [${e.join(", ")}] with key '${t}'.`),-1;let s=qe();j(`Cache service version: ${s}`);let a=en(),o=pt();q("save.setup"),ee("save.resolve");let c=await $n(e,o);if(q("save.resolve"),j("Cache Paths:"),j(JSON.stringify(c.names)),c.roots.length===0)throw Error("Path Validation Error: Path(s) specified in the action for caching do(es) not exist, hence no cache is being saved.");let d=performance.now(),u=-1,g={entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0};if(s==="v2"){let h=parseInt(process.env.FAST_CACHE_UPLOAD_BLOCK_SIZE??String(4*pe),10),f=Math.max(4*pe,Number.isFinite(h)?h:4*pe),y=!1;try{y=or(c.roots,Math.floor(f*.9))}catch{y=!1}if(l("uploadPreconnectEligible",y),y)kr();ee("save.reserve");let v=Fr(t,e,a,r),E=v.then((F)=>(q("save.reserve"),new on(F.uploadUrl,{blockSize:f,concurrency:Wr(),startedAt:d}))),m=await zr(c.roots,o,a,E,(F)=>{g=F}),b=await v;ee("save.finalize"),u=await Pr(t,b.version,m.size),q("save.finalize"),re(`Cache Size: ~${Math.round(m.size/pe)} MB (${m.size} B)`)}else{ee("save.reserve");let h=await Mr(t,e,a,r);q("save.reserve");let f=new cn(Nr(h.cacheId),{token:_e(),uploadChunkSize:oa(n.uploadChunkSize),concurrency:Wr()}),y=await zr(c.roots,o,a,f,(v)=>{g=v});ee("save.commit"),await Rr(h.cacheId,y.size),q("save.commit"),re(`Cache Size: ~${Math.round(y.size/pe)} MB (${y.size} B)`),re("Cache saved successfully"),u=h.cacheId}return l("cacheId",u),l("compression",a),l("tarEntries",g.entries),l("tarFiles",g.files),l("tarSymlinks",g.symlinks),l("tarHardlinks",g.hardlinks),l("saveWallMs",performance.now()-d),u}async function zr(e,t,n,r,i){let s={workspace:t,roots:e,onEntry:Ot()?(()=>{let f=0;return()=>{if(++f%1e4===0)j(`Packing ${f} entries so far`)}})():void 0,onFileBytes:(f)=>te("archive.read",f),onStats:i},a=null;if(n==="gzip")Ut(null),ln(null,n);else ee("save.adaptiveSample"),a=Ur(e),q("save.adaptiveSample"),ln(a,n),Ut(a);let o;if(r instanceof Promise)r.catch(()=>{return});let c=n==="gzip"?null:Qe(s),d=n==="gzip"?void 0:fr(s,n,c),u=d??Un(cr(s,c),n,(f)=>te("archive.uncompressed",f)),g=d||n==="gzip"?u:async function*(){let f=u[Symbol.asyncIterator](),y=!1;try{let v=await f.next();if(y=v.done===!0,yield Qt,!v.done){yield v.value;for(;;){let E=await f.next();if(E.done){y=!0;break}yield E.value}}}finally{if(!y)await f.return?.().catch(()=>{return})}}();ee("save.upload");let h=0;try{for await(let f of g){if(o??=await r,h+=f.byteLength,h>Tn)throw Error(`Cache size of ~${Math.round(h/pe)} MB (${h} B) is over the 10GB limit, not saving cache.`);await o.write(f,{owned:!0})}return await(o??await r).finish()}finally{if(q("save.upload",{bytes:h}),h>0)l("uploadedBytes",h)}}ae();var da="path",la="key";var ua="upload-chunk-size",fa="enableCrossOsArchive";var ha="cache-primary-key",ma="cache-matched-key",Vr="CACHE_KEY",Kr="CACHE_RESULT",pa="GITHUB_REF";class un{saveState(e,t){kn(e,t)}getState(e){return bn(e)}}class fn{saveState(e,t){if(e===Vr)Rt(ha,t);else if(e===Kr&&t)Rt(ma,t)}getState(){return""}}function ga(e,t){let n=[];for(let r of Ye(e,t).split(`
`)){let i=r.startsWith("!")?"!"+r.slice(1).trim():r.trim();if(i)n.push(i)}return n}function ya(e){return Ye(e).toLowerCase()==="true"}function wa(e,t){return t.localeCompare(e,void 0,{sensitivity:"accent"})===0}function ka(){if(process.env[pa])return!0;return de("Caching requires a branch or tag ref."),!1}function ba(e){let n=e?.message??String(e);if(e instanceof we)de(`Failed to save cache: ${n}`);else if(e instanceof Q)re(`Cache save was not reserved: ${n}`);else if(e instanceof Je)de(`Failed to finalize cache: ${n}`);else if(e instanceof Y&&(e.statusCode??0)>=500)Ft(`Failed to save cache: ${n}`);else de(`Failed to save cache: ${n}`)}var $r=(e)=>{de(`Uncaught exception during cache save: ${e?.message??String(e)}`)};function va(){if(!process.listeners("uncaughtException").includes($r))process.on("uncaughtException",$r)}async function Yr(e,t={}){va();try{return await Ea(e,t)}catch(n){return ba(n),-1}}async function Ea(e,t){let n=t.isCacheFeatureAvailable??An,r=t.saveCache??Hr;if(ee("save.lifecycle"),!await n()){q("save.lifecycle"),de("Cache service is not available. Skipping save.");return}if(!ka()){q("save.lifecycle");return}let i=e.getState(Vr)||Ye(la);if(!i){q("save.lifecycle"),re("No cache key was found. Skipping save.");return}let s=e.getState(Kr);if(s&&wa(i,s)){q("save.lifecycle"),re(`Cache hit occurred on the primary key ${i}. Not saving cache.`);return}let a=ga(da,{required:!0}),o=ya(fa),c=wn(ua);q("save.lifecycle");let d=await r(a,i,{uploadChunkSize:c},o);if(d!==-1)re(`Cache saved successfully (id ${d}).`);return d}var _a=performance.now(),Aa=process.env.FAST_CACHE_STARTUP_TRACE==="1",hn=(e)=>{if(Aa)process.stderr.write(`[startup] cli ${e} t=${process.uptime().toFixed(3)}s
`)};hn("entry");async function La(){let e=process.argv.indexOf("--write-fragment");if(e>=0){let i=process.argv[e+1],s=process.argv[e+2],a=process.argv.slice(e+3);await Promise.resolve().then(() => qr());await Gr(i,s,a);return}let t=process.argv[1];process.env.FAST_CACHE_FRAGMENT_SCRIPT=t&&/\.[cm]?[jt]s$/.test(t)?t:"",process.env.FAST_CACHE_FRAGMENT_READY="1";let n=process.argv[2]??process.env.FAST_CACHE_MODE??"save";if(n!=="save"&&n!=="save-only")throw Error(`Unknown cache action mode: ${n}`);hn("before runMain"),Cn();for(let[i,s]of Object.entries(mn(_a,performance.now())))l(i,s);let r=0;try{await Yr(n==="save-only"?new fn:new un)}finally{_t(),_n(),r=vn()?1:0}hn("after runMain"),process.exit(r)}La().catch((e)=>{console.error(e),process.exit(1)});
