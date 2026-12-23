var Y=(e,t,r)=>()=>{if(e)try{t=e(e=0)}catch(n){r=[n]}if(r)throw r[0];return t};import{appendFileSync as fr}from"node:fs";import{randomUUID as Wn}from"node:crypto";function Hn(e){return`INPUT_${e.replace(/ /g,"_").toUpperCase()}`}function Be(e){return e.replace(/%/g,"%25").replace(/\r/g,"%0D").replace(/\n/g,"%0A")}function hr(e){return Be(e).replace(/:/g,"%3A").replace(/,/g,"%2C")}function mr(e,t,r){if(!e)return!1;if(r.includes(`
`)||r.includes("\r")){let n=`ghadelimiter_${Wn()}`;fr(e,`${t}<<${n}
${r}
${n}
`,"utf8")}else fr(e,`${t}=${r}
`,"utf8");return!0}function Ge(e,t){let r=process.env[Hn(e)]??"";if(t?.trimWhitespace!==!1)r=r.trim();if(t?.required&&!r)throw Error(`Input required and not supplied: ${e}`);return r}function pr(e){let t=parseInt(Ge(e),10);return isNaN(t)||t<0?void 0:t}function Tt(e,t){if(!mr(process.env.GITHUB_OUTPUT,e,t))process.stdout.write(`::set-output name=${hr(e)}::${Be(t)}
`)}function gr(e,t){if(!mr(process.env.GITHUB_STATE,e,t))process.stdout.write(`::save-state name=${hr(e)}::${Be(t)}
`)}function yr(e){return process.env[`STATE_${e}`]??""}function Mt(e){if(e)process.stdout.write(`::add-mask::${Be(e)}
`)}function Ot(){return process.env.RUNNER_DEBUG==="1"}function ie(e){process.stdout.write(`${e}
`)}function X(e){if(Ot())process.stdout.write(`${e}
`)}function de(e){process.stdout.write(`::warning::${Be(e)}
`)}function Nt(e){process.stdout.write(`::error::${Be(e)}
`)}function wr(){return zn}var zn=!1;var ue=()=>{};import{appendFileSync as $n}from"node:fs";function at(){try{return process.memoryUsage.rss()}catch{return 0}}function ee(){return Ce}function Er(){if(!Ce)return;kr=performance.now(),br=process.cpuUsage(),Se=at(),st.clear(),Rt.length=0;for(let e of Object.keys(_e))delete _e[e];qe??=setInterval(()=>{let e=at();if(e>Se)Se=e},50),qe.unref?.()}function te(e){if(!Ce)return;st.set(e,performance.now())}function G(e,t){if(!Ce)return;let r=st.get(e);if(r===void 0)return;st.delete(e);let n=performance.now();if(Rt.push({name:e,startMs:r,endMs:n,bytes:t?.bytes,meta:t?.meta}),t?.bytes!==void 0)_e[e]=(_e[e]??0)+t.bytes;if(t?.meta)Object.assign(it,t.meta)}function se(e,t){if(Ce)_e[e]=(_e[e]??0)+t}function u(e,t){if(Ce)it[e]=t}function vr(){if(!Ce)return;let e=at();if(e>Se)Se=e;let t=process.cpuUsage(br),r=performance.now()-kr;try{let a=process.memoryUsage();it.memoryEnd={heapUsed:a.heapUsed,heapTotal:a.heapTotal,external:a.external,arrayBuffers:a.arrayBuffers,rss:a.rss}}catch{}let n={};for(let a of Rt){let o=(a.endMs??performance.now())-a.startMs;n[a.name]=(n[a.name]??0)+o}let i={wallMs:r,cpuUserMs:t.user/1e3,cpuSystemMs:t.system/1e3,peakRssBytes:Se,spans:n,bytes:{..._e},meta:{...it}};if(qe)clearInterval(qe),qe=void 0;let s=process.env.FAST_CACHE_METRICS_FILE;if(s)$n(s,`${JSON.stringify(i)}
`,"utf8");X(`[metrics] wall=${r.toFixed(1)}ms cpu=${(i.cpuUserMs+i.cpuSystemMs).toFixed(1)}ms rss=${Math.round(Se/1048576)}MiB`);for(let[a,o]of Object.entries(n).sort((c,d)=>d[1]-c[1]))X(`[metrics] ${a}=${o.toFixed(1)}ms`);return i}var Ce,Rt,_e,it,st,kr,br,Se,qe;var J=Y(()=>{ue();Ce=!!process.env.FAST_CACHE_METRICS_FILE||process.env.FAST_CACHE_METRICS==="1"||process.env.RUNNER_DEBUG==="1",Rt=[],_e={},it={},st=new Map,kr=performance.now(),br=process.cpuUsage(),Se=at()});var Cr="1.0",Ar=10737418240,xr="github.actions.results.api.v1.CacheService",dt="@actions/cache-6.2.0",Lr=2,Tr=5e3,Mr="cache write denied:";var ae=()=>{};var fe,Z,ge,je,V;var oe=Y(()=>{fe=class fe extends Error{name="ValidationError"};Z=class Z extends Error{name="ReserveCacheError"};ge=class ge extends Z{name="CacheWriteDeniedError"};je=class je extends Error{name="FinalizeCacheError"};V=class V extends Error{name="HttpError";statusCode;constructor(e,t){super(e),this.statusCode=t}}});import{constants as Yn,createZstdCompress as Gn}from"node:zlib";function Ft(e){let t=Buffer.from(JSON.stringify(e),"utf8"),r=Buffer.allocUnsafe(8+t.byteLength);return r.writeUInt32LE(407710288,0),r.writeUInt32LE(t.byteLength,4),t.copy(r,8),r}function Jn(e,t){if(typeof Bun<"u"&&typeof Bun.zstdCompress==="function")return Bun.zstdCompress(e,{level:t});return new Promise((r,n)=>{let i=Gn({params:{[Yn.ZSTD_c_compressionLevel]:t}}),s=[];i.on("data",(a)=>s.push(a)),i.on("end",()=>r(Buffer.concat(s))),i.on("error",n),i.end(e)})}async function*lt(e,t,r,n={}){let i=n.segmentBytes??qn;yield Ft({t:"FCA",v:1});let s=Math.max(1,r),a=e[Symbol.asyncIterator](),o=[],c=[],d=0;async function*l(){let m=await o.shift();yield Ft({t:"f",k:"segment",n:m.length}),yield m}let p=()=>{if(d===0)return;let m=Buffer.concat(c,d);c=[],d=0,o.push(Jn(m,t))};try{for(;;){let m=await a.next();if(m.done)break;let f=m.value;n.onBytes?.(f.byteLength);let y=0;while(y<f.length){let b=Math.min(f.length-y,i-d);if(c.push(f.subarray(y,y+b)),d+=b,y+=b,d===i){if(p(),o.length>=s)yield*l()}}}p();while(o.length>0)yield*l();if(n.endMarker!==!1)yield Ft({t:"end"})}finally{await a.return?.()}}var qn=8388608;var Bt=()=>{};import{constants as Nr,createGunzip as Oa,createGzip as jn,createZstdCompress as Xn,createZstdDecompress as Na,zstdCompressSync as Zn}from"node:zlib";import{availableParallelism as Or,cpus as Qn}from"node:os";function Rr(e,t){if(e==="gzip")return jn({level:ti(t)});return Xn({params:{[Nr.ZSTD_c_compressionLevel]:t??3}})}function Dt(e){Fr=e&&e.enabled?e:null}function Pt(){let e=process.env.FAST_CACHE_ZSTD_LEVEL;if(e!==void 0){let t=parseInt(e,10);if(Number.isFinite(t))return Math.max(1,Math.min(22,t))}return Fr?.level??3}function ei(e){return Rr(e,e==="gzip"?void 0:Pt())}function ti(e){if(e===void 0)return 6;return Math.max(0,Math.min(9,e))}function It(e){return new Promise((t,r)=>{let n=!1,i=()=>{e.off("drain",a),e.off("error",o)},s=(c)=>{if(n)return;if(n=!0,i(),c)r(c);else t()},a=()=>s(),o=(c)=>s(c);if(e.once("drain",a),e.once("error",o),!e.writableNeedDrain){s();return}queueMicrotask(()=>{if(!e.writableNeedDrain)s()})})}function ni(){let e=process.env.FAST_CACHE_ZSTD_WORKERS,t=e===void 0?0:parseInt(e,10)||0;if(t>0)return Math.min(8,t);let r=typeof Or==="function"?Or():Qn().length;return Math.max(1,Math.min(4,r-1))}async function*Br(e,t,r){if(t==="gzip"){yield*Pe(e,t,r,ei);return}let n=e[Symbol.asyncIterator](),i=[],s=0,a=!1,o=!1;try{while(s<ri){let d=await n.next();if(d.done){a=!0;break}i.push(d.value),s+=d.value.byteLength}if(a){o=!0;let d=Buffer.concat(i);i.length=0;let l=Pt(),p=typeof Bun<"u"&&typeof Bun.zstdCompressSync==="function"?Bun.zstdCompressSync(d,{level:l}):Zn(d,{params:{[Nr.ZSTD_c_compressionLevel]:l}});if(r?.(d.byteLength),p.byteLength>0)yield p;return}async function*c(){for(let d=0;d<i.length;d++)yield i[d];i.length=0;for(;;){let d=await n.next();if(d.done){o=!0;return}yield d.value}}yield*lt(c(),Pt(),ni(),{onBytes:r})}finally{if(!o)await n.return?.().catch(()=>{return})}}async function*Pe(e,t,r,n=Rr){let i=n(t),s=8388608,a=[],o=0,c=!1,d,l,p=!1,m=!1,f;i.on("data",(g)=>{if(a.push(g),o+=g.byteLength,o>=8388608)c=!0;l?.()}),i.on("error",(g)=>{f=g,p=!0,c=!1,d?.(),d=void 0,l?.()}),i.on("end",()=>{if(!m&&!f)f=Error("compression stream ended before the input was fully written");p=!0,c=!1,d?.(),d=void 0,l?.()});let y=0,b=0,x=(async()=>{try{let g=e[Symbol.asyncIterator]();while(!0){let E=performance.now(),F=await g.next();if(y+=performance.now()-E,F.done)break;let _=F.value;r?.(_.byteLength);while(c)await new Promise((L)=>{d=L});let N=performance.now();if(!i.write(_))await It(i);b+=performance.now()-N}m=!0,i.end(),u("compressSourceWaitMs",y),u("compressWriteMs",b)}catch(g){i.destroy(g)}})();try{while(!0){while(a.length){let g=a.shift();if(o-=g.byteLength,c&&o<=4194304){c=!1;let E=d;d=void 0,E?.()}yield g}if(p)break;await new Promise((g)=>{l=g})}if(await x,f)throw f}finally{if(c=!1,d?.(),d=void 0,!p)i.destroy();await x.catch(()=>{return})}}var Fr=null,ri=3145728;var De=Y(()=>{ae();J();Bt()});function ft(e,t,r,n){if(n.length===0)return;e.write(n,t,r,"utf8")}function xe(e,t,r,n){let i=8**(r-1)-1,s=n;if(s<0)s=0;else if(s>i)s=i;if(Number.isSafeInteger(s)){let o=s;for(let c=t+r-2;c>=t;c--)e[c]=48+o%8,o=Math.floor(o/8);e[t+r-1]=0;return}let a=s.toString(8).padStart(r-1,"0");e.write(a,t,r-1,"ascii"),e[t+r-1]=0}function si(e){let t=0;for(let r=0;r<148;r+=4)t+=e[r]+e[r+1]+e[r+2]+e[r+3];t+=256;for(let r=156;r<j;r+=4)t+=e[r]+e[r+1]+e[r+2]+e[r+3];return t}function ai(e){let t=si(e);for(let r=153;r>=148;r--)e[r]=48+t%8,t=Math.floor(t/8);e[154]=0,e[155]=32}function Ut(e,t){ft(t,0,100,e.name),xe(t,100,8,e.mode&4095),xe(t,108,8,e.uid),xe(t,116,8,e.gid),xe(t,124,12,e.size),xe(t,136,12,Math.max(0,Math.floor(e.mtime))),t[156]=oi(e.type),ft(t,157,100,e.linkname),t.write("ustar",257,6,"ascii"),t[263]=48,t[264]=48,ft(t,265,32,e.uname),ft(t,297,32,e.gname),xe(t,329,8,e.devmajor),xe(t,337,8,e.devminor),ai(t)}function ht(e){let t=Buffer.alloc(j);return Ut(e,t),t}function oi(e){switch(e){case"file":return 48;case"hardlink":return 49;case"symlink":return 50;case"char":return 51;case"block":return 52;case"dir":return 53;case"fifo":return 54;case"pax":return 120;case"globalPax":return 103;case"longname":return 76;case"longlink":return 75}}function Ie(e,t){let r=Buffer.byteLength(e)+Buffer.byteLength(t)+3;while(!0){let n=Buffer.byteLength(String(r))+Buffer.byteLength(e)+Buffer.byteLength(t)+3;if(n===r)break;r=n}return Buffer.from(`${r} ${e}=${t}
`,"utf8")}function Wt(e){return Buffer.byteLength(e.name)>100||Buffer.byteLength(e.linkname)>100||e.size>8589934591||e.mtime<0||e.mtime>8589934591||e.uid>2097151||e.gid>2097151}function ye(e,t={}){if(!Wt(e))return{preamble:[],header:ht(e)};let r=[];if(Buffer.byteLength(e.name)>100)r.push(Ie("path",e.name));if(e.linkname.length>0&&Buffer.byteLength(e.linkname)>100)r.push(Ie("linkpath",e.linkname));if(e.size>8589934591)r.push(Ie("size",String(e.size)));if(e.mtime<0||e.mtime>8589934591)r.push(Ie("mtime",String(e.mtime)));if(e.uid>2097151)r.push(Ie("uid",String(e.uid)));if(e.gid>2097151)r.push(Ie("gid",String(e.gid)));if(r.length===0)return{preamble:[],header:ht(e)};let n={...e},i=[];if(r.length>0){let s=Buffer.concat(r),o={name:`PaxHeaders/${(t.paxPrefix??"entry").slice(0,80)}`,mode:420,uid:e.uid,gid:e.gid,size:s.length,mtime:e.mtime,type:"pax",linkname:"",uname:e.uname,gname:e.gname,devmajor:0,devminor:0};i.push(ht(o),s);let c=s.length%j;if(c)i.push(Buffer.alloc(j-c));if(n.name=e.name.slice(0,100),n.linkname=e.linkname.slice(0,100),n.size>8589934591)n.size=0;if(n.mtime<0)n.mtime=0;if(n.uid>2097151)n.uid=0;if(n.gid>2097151)n.gid=0}return{preamble:i,header:ht(n)}}var j=512,we;var Ue=Y(()=>{oe();we=Buffer.alloc(j*2)});import{closeSync as zr,constants as Wr,createReadStream as Ei,openSync as Hr,readFileSync as vi}from"node:fs";import{open as Si}from"node:fs/promises";import*as We from"node:path";class $t{depth;items=[];getters=[];putters=[];closed=!1;error;constructor(e){this.depth=e}async push(e){if(this.closed)throw this.error??Error("queue closed");if(this.getters.length>0){this.getters.shift()(e);return}if(this.items.length<this.depth){this.items.push(e);return}await new Promise((t,r)=>{this.putters.push({item:e,resolve:t,reject:r})})}shift(){if(this.items.length>0){let e=this.items.shift(),t=this.putters.shift();if(t)this.items.push(t.item),t.resolve();return Promise.resolve(e)}if(this.closed)return this.error?Promise.reject(this.error):Promise.resolve(void 0);return new Promise((e)=>this.getters.push(e))}close(e){if(this.closed)return;this.closed=!0,this.error=e;for(let t of this.getters.splice(0))t(void 0);for(let t of this.putters.splice(0))t.reject(e??Error("queue closed"))}}function le(e,t){if(We.sep==="/"&&e.startsWith(t)&&e[t.length]==="/")return e.slice(t.length+1);let r=We.relative(t,e),n=r===""?".":r;if(n.startsWith(`..${We.sep}`)||n==="..")n=e;return n.split(We.sep).join("/")}function Q(e){return Math.floor(e.mtimeMs/1e3)}function Vr(e){return(e&Kt)===_i}function pt(e){return(e&Kt)===Ci}function Yr(e){return(e&Kt)===Ai}function ze(e,t){let r=-e,n=xi[r]??"EWALK",i=Error(`Cannot access ${t}: ${n} (errno ${r})`);return i.code=n,i.errno=r,i.path=t,i}function Vt(e){let t=Hr(e,Xe);try{return vi(t)}finally{zr(t)}}async function Gr(e){let t=await Si(e,Xe);try{return new Uint8Array(await t.readFile())}finally{await t.close()}}function gt(e){let t=Hr(e,Xe);try{return Ei(e,{fd:t,autoClose:!0,highWaterMark:262144})}catch(r){throw zr(t),r}}async function*yt(e,t=262144){let r=Buffer.allocUnsafe(t),n=0;for await(let i of e){if(n===0&&i.byteLength>=t){yield i;continue}let s=0;while(s<i.byteLength){let a=Math.min(i.byteLength-s,t-n);if(r.set(i.subarray(s,s+a),n),n+=a,s+=a,n===t)yield r,r=Buffer.allocUnsafe(t),n=0}}if(n>0)yield r.subarray(0,n)}function wt(){let e=process.env.FAST_CACHE_SYNC_READ;return e===void 0||e==="auto"?process.platform==="linux":e==="1"}var $r=1048576,Kr=64,Kt=61440,_i=16384,Ci=32768,Ai=40960,xi,Xe;var Le=Y(()=>{xi=process.platform==="darwin"?{2:"ENOENT",12:"ENOMEM",13:"EACCES",20:"ENOTDIR",22:"EINVAL",24:"EMFILE",55:"ENOBUFS",62:"ELOOP",63:"ENAMETOOLONG"}:{2:"ENOENT",12:"ENOMEM",13:"EACCES",20:"ENOTDIR",22:"EINVAL",24:"EMFILE",36:"ENAMETOOLONG",40:"ELOOP",105:"ENOBUFS"};Xe=Wr.O_RDONLY|(Wr.O_NOFOLLOW??0)});var Jr=`// Native directory walker for the save path.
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
`;var qr=()=>{};import{mkdtempSync as Ti,opendirSync as Mi,rmSync as Oi,writeFileSync as Ni}from"node:fs";import{createRequire as Ri}from"node:module";import{tmpdir as Fi}from"node:os";import{join as Yt}from"node:path";function Pi(){if(typeof Bun>"u")return!1;if(process.env.FAST_CACHE_NATIVE_WALK==="0")return!1;if(process.platform==="linux"&&(process.arch==="x64"||process.arch==="arm64"))return!0;return process.env.FAST_CACHE_NATIVE_WALK==="1"}function Di(e){if(process.env.FAST_CACHE_NATIVE_WALK==="1")return!0;let t=0,r=[...e];while(r.length>0){let n=r.pop(),i;try{i=Mi(n)}catch{continue}try{for(;;){let s=i.readSync();if(!s)break;if(t++,t>Xr)return!0;if(s.isDirectory())r.push(Yt(n,s.name))}}catch{}finally{try{i.closeSync()}catch{}}}return t>Xr}function Qr(e){if(!Pi())return;if(e&&e.length>0&&!Di(e))return;if(Ze!==void 0)return Ze??void 0;let t;try{let{cc:r}=Bi("bun:ffi");t=Ti(Yt(Fi(),"fast-cache-"));let n=Yt(t,"walk.c");Ni(n,Jr,{flag:"wx"});let i=r({source:n,symbols:Ii});return Ze=Ui(i),Ze}catch{Ze=null;return}finally{if(t)Oi(t,{recursive:!0,force:!0})}}function Ui(e){return{symbols:{walkOpen:(t,r,n,i)=>{let s=e.symbols.walkOpen(Buffer.from(`${t}\x00`),(r?1:0)|(n?2:0)|(i?4:0));return s},walkWorkspace:(t,r)=>e.symbols.walkWorkspace(t,Buffer.from(`${r}\x00`)),walkNext:e.symbols.walkNext,walkClose:e.symbols.walkClose,walkCounter:(t,r)=>Number(e.symbols.walkCounter(t,r))}}}function Gt(e,t){let r=[],n=new DataView(e.buffer,e.byteOffset,t),i=0;while(i+jr<=t){let s=n.getUint8(i),a=n.getUint8(i+2),o=n.getUint32(i+4,!0),c=n.getUint32(i+8,!0),d=n.getUint32(i+12,!0),l=n.getUint32(i+16,!0),p=n.getUint32(i+20,!0),m=n.getUint32(i+24,!0),f=n.getUint32(i+32,!0)*4294967296+n.getUint32(i+28,!0),y=n.getUint32(i+40,!0)*4294967296+n.getUint32(i+36,!0),b=n.getUint32(i+48,!0)*4294967296+n.getUint32(i+44,!0),x=n.getInt32(i+56,!0)*4294967296+n.getUint32(i+52,!0),g=i+jr,E=g+o+1,F=E+m+1;if(F>t)throw Error("Truncated native walk record");let _=e.toString("utf8",g,g+o),N=m?e.toString("utf8",E,E+m):"";r.push({path:_,kind:Wi(s),mode:c,uid:d,gid:l,nlink:p,size:f,ino:y,dev:b,mtime:x,linkname:N,reason:a,errno:s===255?c:0}),i=F}return r}function Wi(e){switch(e){case 0:return"dir";case 1:return"file";case 2:return"symlink";case 3:return"other";case 255:return"error";default:throw Error(`Unknown native walk record kind ${e}`)}}var Bi,jr=64,Zr,Ze,Xr=2048,Ii;var en=Y(()=>{qr();Bi=Ri(import.meta.url),Zr={getdentsNs:0,statNs:1,sortNs:2,pathNs:3,openNs:4,readlinkNs:5,getdentsCalls:6,statCalls:7,openCalls:8,closeCalls:9,readlinkCalls:10,records:11,readNs:12,readWaitNs:13,readCalls:14,readBytes:15,encodeNs:16,summaryEntries:17,summaryFiles:18,summaryDirs:19,summarySymlinks:20,summaryHardlinks:21,summaryBytes:22,fstatNs:23,fstatCalls:24,pax:25,paxBytes:26};Ii={walkOpen:{args:["ptr","i32"],returns:"i32"},walkWorkspace:{args:["i32","ptr"],returns:"void"},walkNext:{args:["i32","ptr","i32"],returns:"i32"},walkClose:{args:["i32"],returns:"void"},walkCounter:{args:["i32","i32"],returns:"u64"}}});import{closeSync as zi,lstatSync as tn,openSync as Hi,readdirSync as $i,readlinkSync as Ki,readSync as Vi}from"node:fs";import*as ke from"node:path";async function*be(e){let{workspace:t,roots:r,signal:n}=e,i=new Set,s=new Set,a=new Map,o={entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0},c=Math.max(0,parseInt(process.env.FAST_CACHE_GC_EVERY??"0",10)),d=0,l=ee(),p=0,m=0,f=Math.max(0,parseInt(process.env.FAST_CACHE_SAVE_GC??"0",10))*1024*1024,y=0;function b(C){if(f<=0)return;if(y+=C,y>=f)y=0,globalThis.Bun?.gc?.(!0)}let x=262144,g=Buffer.alloc(x),E=0;function F(){let C=g.subarray(0,E);return b(C.length),g=Buffer.alloc(x),E=0,C}function*_(C){let h=ye(C,{paxPrefix:ke.basename(C.name)||"entry"});for(let w of[...h.preamble,h.header]){if(E&&E+w.length>x)yield F();if(w.length>x)yield w;else g.set(w,E),E+=w.length}}let N;function*L(C){if(!e.reemitParentDirs)return;let h=ke.dirname(C);if(h===N)return;N=h;let w;try{w=tn(h)}catch{return}if(!w.isDirectory())return;let M=le(h,t),S={name:M.endsWith("/")?M:`${M}/`,mode:w.mode&4095,uid:w.uid,gid:w.gid,size:0,mtime:Q(w),type:"dir",linkname:"",uname:"",gname:"",devmajor:0,devminor:0};o.entries++,o.directories++,e.onEntry?.(S),yield*_(S)}async function*T(C,h){let w=gt(C),M=w[Symbol.asyncIterator](),S=h;for(;;){let v=l?performance.now():0,k=await M.next();if(l)m+=performance.now()-v;if(k.done)break;let O=k.value;n?.throwIfAborted();let R=Math.min(O.length,S);if(R>0)S-=R,yield R===O.length?O:O.subarray(0,R);if(S<=0)break}if(w.destroy?.(),await w.cancel?.().catch(()=>{return}),S>0){let v=Buffer.alloc(Math.min(S,1048576));while(S>0){let k=Math.min(S,v.length);S-=k,yield v.subarray(0,k)}}}let H=r.length>1&&!e.disjointRoots,D=[],U,P=0;function K(C,h){if(D.length=0,U=void 0,P=0,e.linkedFilesOnly&&!pt(h.mode))throw Error(`Hardlinked file changed type during save: ${C}`);if(e.deferLinkedPath&&h.nlink>1&&pt(h.mode))return e.deferLinkedPath(C),!1;let w=le(C,t);if(H){if(i.has(w))return!1;i.add(w)}if(Vr(h.mode)){let k={name:w.endsWith("/")?w:`${w}/`,mode:h.mode&4095,uid:h.uid,gid:h.gid,size:0,mtime:h.mtime,type:"dir",linkname:"",uname:"",gname:"",devmajor:0,devminor:0};o.entries++,o.directories++,e.onEntry?.(k);for(let O of _(k))D.push(O);return!0}if(Yr(h.mode)){let k={name:w,mode:511,uid:h.uid,gid:h.gid,size:0,mtime:h.mtime,type:"symlink",linkname:h.linkname??Ki(C),uname:"",gname:"",devmajor:0,devminor:0};o.entries++,o.symlinks++,e.onEntry?.(k);for(let O of _(k))D.push(O);return!1}if(!pt(h.mode))return!1;if(h.nlink>1){let k=`${h.dev}:${h.ino}`,O=a.get(k);if(O!==void 0&&O!==w){let R={name:w,mode:h.mode&4095,uid:h.uid,gid:h.gid,size:0,mtime:h.mtime,type:"hardlink",linkname:O,uname:"",gname:"",devmajor:0,devminor:0};for(let I of L(C))D.push(I);o.entries++,o.hardlinks++,e.onEntry?.(R);for(let I of _(R))D.push(I);return!1}a.set(k,w)}let M=h.size,S={name:w,mode:h.mode&4095,uid:h.uid,gid:h.gid,size:M,mtime:h.mtime,type:"file",linkname:"",uname:"",gname:"",devmajor:0,devminor:0};for(let k of L(C))D.push(k);o.entries++,o.files++,e.onEntry?.(S),e.onFileBytes?.(M),o.uncompressedBytes+=M;let v=Math.ceil(M/j)*j;if(!Wt(S)){if(E+j>x)D.push(F());Ut(S,g.subarray(E,E+j)),E+=j}else for(let k of _(S))D.push(k);if(v<=x){if(E+v>x)D.push(F());if(M){let k=l?performance.now():0,O=Hi(C,Xe);try{let R=0;while(R<M){let I=Vi(O,g,E+R,M-R,null);if(!I)break;R+=I}}finally{zi(O)}if(l)p+=performance.now()-k}E+=v}else{if(E)D.push(F());U=T(C,M),P=v-M}if(c>0&&++d%c===0){let k=globalThis.Bun;if(typeof k?.gc==="function")k.gc(!0)}return!1}let q=performance.now(),A=Qr(r);u("nativeWalk",A!==void 0);let B=0,me=0,W={},Oe=Object.entries(Zr);if(A&&Yi(e)){u("nativeWalkEncode",!0);let C=()=>Buffer.allocUnsafe(1048576),h={},w={},M={};for(let k of[...r].sort()){if(n?.throwIfAborted(),H){if(s.has(k))continue;s.add(k)}let O=A.symbols.walkOpen(k,l,!0,e.deferLinkedPath!==void 0);if(O<0){if(O===-2||O===-20)continue;throw ze(O,k)}A.symbols.walkWorkspace(O,t);try{for(;;){let R=C(),I=A.symbols.walkNext(O,R,R.length);if(I===0)break;if(I<0)throw ze(I,k);b(I);let ce=0;while(ce+8<=I){let In=R[ce],Ne=R.readUInt32LE(ce+4),Re=ce+8;if(Re+Ne>I)throw Error("Truncated native encode segment");if(In===0){if(Ne)yield R.subarray(Re,Re+Ne)}else for(let nt of Gt(R.subarray(Re,Re+Ne),Ne)){let Fe=nt.reason,Un=l?performance.now():0;K(nt.path,nt);for(let At of D)yield At;if(U){for await(let At of U)yield At;if(P)yield Buffer.alloc(P)}if(E)yield F();if(h[Fe]=(h[Fe]??0)+1,w[Fe]=(w[Fe]??0)+nt.size,l)M[Fe]=(M[Fe]??0)+performance.now()-Un}ce=Re+Ne}}}finally{for(let[R,I]of Oe){let ce=A.symbols.walkCounter(O,I);W[R]=(W[R]??0)+ce}A.symbols.walkClose(O)}}let S=W.summaryBytes??0;if(S)e.onFileBytes?.(S);o.entries+=W.summaryEntries??0,o.files+=W.summaryFiles??0,o.directories+=W.summaryDirs??0,o.symlinks+=W.summarySymlinks??0,o.hardlinks+=W.summaryHardlinks??0,o.uncompressedBytes+=S;let v=["none","error","type","hardlink","meta","fd"];for(let[k,O]of Object.entries(h)){let R=v[Number(k)]??`reason${k}`;u(`fallback.${R}.count`,O),u(`fallback.${R}.bytes`,w[Number(k)]??0),u(`fallback.${R}.ms`,M[Number(k)]??0)}}else if(A){let C=Buffer.allocUnsafe(262144);for(let h of[...r].sort()){if(n?.throwIfAborted(),H){if(s.has(h))continue;s.add(h)}let w=A.symbols.walkOpen(h,l);if(w<0){if(w===-2||w===-20)continue;throw ze(w,h)}try{for(;;){let M=l?performance.now():0,S=A.symbols.walkNext(w,C,C.length);if(l)B+=performance.now()-M;if(S===0)break;if(S<0)throw ze(S,h);let v=l?performance.now():0,k=Gt(C,S);if(l)me+=performance.now()-v;for(let O of k){if(n?.throwIfAborted(),O.kind==="error")throw ze(-O.errno,O.path);K(O.path,O);for(let R of D)yield R;if(U){if(yield*U,P)yield Buffer.alloc(P)}}}}finally{if(l)for(let[M,S]of Oe)W[M]=(W[M]??0)+A.symbols.walkCounter(w,S);A.symbols.walkClose(w)}}}else{let C=[...r].sort().reverse();while(C.length>0){n?.throwIfAborted();let h=C.pop();if(H){if(s.has(h))continue;s.add(h)}let w;try{w=tn(h)}catch(v){let k=v.code;if(k==="ENOENT"||k==="ENOTDIR")continue;throw v}let M=K(h,{mode:w.mode,size:w.size,uid:w.uid,gid:w.gid,mtime:Q(w),nlink:w.nlink,ino:w.ino,dev:w.dev});for(let v of D)yield v;if(U){if(yield*U,P)yield Buffer.alloc(P)}if(!M)continue;let S;try{S=$i(h)}catch(v){let k=v.code;if(k==="ENOENT"||k==="ENOTDIR"||k==="EACCES")continue;throw v}S.sort();for(let v=S.length-1;v>=0;v--)C.push(ke.sep==="/"&&h!=="/"?`${h}/${S[v]}`:ke.join(h,S[v]))}}if(l){u("nativeWalkFfiMs",B),u("nativeWalkDecodeMs",me),u("saveReadMs",p),u("saveLargeReadMs",m);for(let[C,h]of Object.entries(W))u(`nativeWalk.${C}`,h)}if(E)yield g.subarray(0,E);if(e.emitEnd!==!1)yield we;if(ee())u("iterativeWalkMs",performance.now()-q);e.onStats?.(o)}function Yi(e){return process.env.FAST_CACHE_NATIVE_ENCODE!=="0"&&!e.onEntry&&!e.linkedFilesOnly&&(!e.deferLinkedPath||e.disjointRoots===!0)&&!e.reemitParentDirs&&(e.roots.length===1||e.disjointRoots===!0)}var Qe=Y(()=>{J();en();Ue();Le()});import{lstatSync as Gi,readdirSync as qi,readlinkSync as Ji}from"node:fs";import*as He from"node:path";async function*ji(e){let{workspace:t,roots:r,signal:n}=e,i=new $t(Math.max(1,parseInt(process.env.FAST_CACHE_PREFETCH??String(Kr),10))),s={entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0},a=Math.max(0,parseInt(process.env.FAST_CACHE_GC_EVERY??"0",10)),o=wt(),c=ee();if(o){yield*be(e);return}let d=0,l=performance.now(),p=0,m=(async()=>{let g=new Set,E=new Set,F=new Map,_=async(N)=>{n?.throwIfAborted();let L=He.resolve(N);if(E.has(L))return;E.add(L);let T;try{T=Gi(L)}catch(P){let K=P.code;if(K==="ENOENT"||K==="ENOTDIR")return;throw P}if(e.linkedFilesOnly&&!T.isFile())throw Error(`Hardlinked file changed type during save: ${L}`);if(e.deferLinkedPath&&T.nlink>1&&T.isFile()){e.deferLinkedPath(L);return}let H=le(L,t);if(g.has(H))return;if(g.add(H),T.isDirectory()){let K={name:H.endsWith("/")?H:`${H}/`,mode:T.mode&4095,uid:T.uid,gid:T.gid,size:0,mtime:Q(T),type:"dir",linkname:"",uname:"",gname:"",devmajor:0,devminor:0};s.entries++,s.directories++,e.onEntry?.(K),await i.push(K);let q;try{q=qi(L)}catch(A){let B=A.code;if(B==="ENOENT"||B==="ENOTDIR"||B==="EACCES")return;throw A}q.sort();for(let A of q)await _(He.join(L,A));return}if(T.isSymbolicLink()){let P=Ji(L),K={name:H,mode:511,uid:T.uid,gid:T.gid,size:0,mtime:Q(T),type:"symlink",linkname:P,uname:"",gname:"",devmajor:0,devminor:0};s.entries++,s.symlinks++,e.onEntry?.(K),await i.push(K);return}if(!T.isFile())return;if(T.nlink>1){let P=`${T.dev}:${T.ino}`,K=F.get(P);if(K!==void 0){let q={name:H,mode:T.mode&4095,uid:T.uid,gid:T.gid,size:0,mtime:Q(T),type:"hardlink",linkname:K,uname:"",gname:"",devmajor:0,devminor:0};s.entries++,s.hardlinks++,e.onEntry?.(q),await i.push(q);return}F.set(P,H)}let D=T.size,U={name:H,mode:T.mode&4095,uid:T.uid,gid:T.gid,size:D,mtime:Q(T),type:"file",linkname:"",uname:"",gname:"",devmajor:0,devminor:0,absolute:L};if(D<=$r)if(o)if(c){let P=performance.now();U.data=Vt(L),p+=performance.now()-P}else U.data=Vt(L);else U.prefetch=Gr(L),U.prefetch.catch(()=>{return});s.entries++,s.files++,e.onEntry?.(U),await i.push(U)};try{let N=[...r].sort();for(let L of N)await _(L);i.close(),u("producerMs",performance.now()-l),u("producerReadMs",p)}catch(N){throw i.close(N),N}})();function*f(g){let E=ye(g,{paxPrefix:He.basename(g.name)||"entry"});for(let F of E.preamble)yield F;yield E.header}let y=async function*(g,E){if(E===0)return;let F=gt(g),_=E;for await(let N of F){n?.throwIfAborted();let L=N,T=Math.min(L.length,_);if(T>0)_-=T,yield T===L.length?L:L.subarray(0,T);if(_<=0)break}if(F.destroy?.(),await F.cancel?.().catch(()=>{return}),_>0){let N=Buffer.alloc(Math.min(_,1048576));while(_>0){let L=Math.min(_,N.length);_-=L,yield N.subarray(0,L)}}},b=0,x=performance.now();try{while(!0){let g=await i.shift();if(!g)break;n?.throwIfAborted();for(let _ of f(g))yield _;if(g.type!=="file")continue;e.onFileBytes?.(g.size),s.uncompressedBytes+=g.size;let E=0;if(g.data){let _=g.data,N=Math.min(_.byteLength,g.size);if(N>0)E=N,yield N===_.byteLength?_:_.subarray(0,N)}else if(g.prefetch){let _=c?performance.now():0,N=await g.prefetch;if(c)b+=performance.now()-_;let L=Math.min(N.byteLength,g.size);if(L>0)E=L,yield L===N.byteLength?N:N.subarray(0,L)}else if(g.absolute)for await(let _ of y(g.absolute,g.size))E+=_.byteLength,yield _;if(E<g.size){let _=g.size-E,N=Buffer.alloc(Math.min(_,1048576));while(_>0){let L=Math.min(_,N.length);_-=L,yield N.subarray(0,L)}}let F=g.size%j;if(F!==0)yield Buffer.alloc(j-F);if(a>0&&++d%a===0){let _=globalThis.Bun;if(typeof _?.gc==="function")_.gc(!0)}}if(e.emitEnd!==!1)yield we;u("consumerMs",performance.now()-x),u("consumerReadMs",b),e.onStats?.(s)}finally{i.close(),await m.catch(()=>{return})}}async function*qt(e){yield*yt(ji(e))}var Jt=Y(()=>{J();Ue();Qe();Le()});import{opendirSync as Xi}from"node:fs";import*as rn from"node:path";function Zi(e,t){let r=0,n=[...e];while(n.length>0){let i=n.pop(),s;try{s=Xi(i)}catch{continue}try{for(;;){let a=s.readSync();if(!a)break;if(r++,r>t)return!1;if(a.isDirectory())n.push(rn.join(i,a.name))}}catch{}finally{try{s.closeSync()}catch{}}}return!0}function Te(e){if(e.linkedFilesOnly||e.reemitParentDirs)return be(e);if(!wt()&&process.platform==="darwin"&&(process.env.FAST_CACHE_SYNC_READ===void 0||process.env.FAST_CACHE_SYNC_READ==="auto")&&Zi(e.roots,1024))return be(e);return qt(e)}var kt=Y(()=>{Le();Qe();Jt()});import{createReadStream as Qi,lstatSync as es,mkdtempSync as ts,readFileSync as rs,readdirSync as ns,rmSync as nn}from"node:fs";import{lstat as is,readdir as ss}from"node:fs/promises";import{spawn as as}from"node:child_process";import{cpus as os,tmpdir as cs}from"node:os";import*as Ee from"node:path";function bt(e,t,r){return be({workspace:e.workspace,roots:t,signal:e.signal,disjointRoots:!0,linkedFilesOnly:!0,reemitParentDirs:!0,emitEnd:!1,onEntry:e.onEntry,onStats:(n)=>et(r,n)})}function ds(){return{entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0}}function Et(e){try{let t=JSON.parse(rs(e,"utf8"));if(!Array.isArray(t.linkedPaths)||!t.stats)throw Error("Invalid fragment sidecar");return t}catch(t){throw Error(`Cannot read fragment metadata: ${e}`,{cause:t})}}function et(e,t){e.entries+=t.entries,e.files+=t.files,e.directories+=t.directories,e.symlinks+=t.symlinks,e.hardlinks+=t.hardlinks,e.uncompressedBytes+=t.uncompressedBytes}async function fs(e){let t=Array(e.length).fill(0),r=0,n=async()=>{while(r<e.length){let i=r++;t[i]=await hs(e[i])}};return await Promise.all(Array.from({length:Math.min(us,e.length)},n)),t}async function hs(e){let t=0,r=[e];while(r.length>0){let n=r.splice(Math.max(0,r.length-ls)),i=await Promise.all(n.map(async(s)=>{try{let a=await is(s);if(a.isDirectory())try{return{current:s,children:await ss(s)}}catch{return}if(a.isFile())t+=a.size}catch{}return}));for(let s of i){if(!s)continue;for(let a of s.children)r.push(Ee.join(s.current,a))}}return t}function ms(e,t,r,n){let i=[],s=0;for(let a=0;a<r;a++){let o=r-a;if(o===1){i.push(e.slice(s));break}let c=0;for(let y=s;y<e.length;y++)c+=t[y]??0;let d=c/o,l=a===0&&n>0?d*Math.min(1,n):d,p=[],m=0,f=e.length-(o-1);while(s<f)if(p.push(e[s]),m+=t[s]??0,s++,m>=l)break;i.push(p)}return i}async function $e(e){let t=e.roots[0];if(process.env.FAST_CACHE_FRAGMENT_READY!=="1")return null;if(process.env.FAST_CACHE_PARALLEL_SAVE==="0")return null;if(!t||process.platform!=="linux"&&process.platform!=="darwin"||e.roots.length!==1)return null;let r;try{r=es(t)}catch{return null}if(!r.isDirectory())return null;let n=ns(t).sort(),i=Math.max(2,parseInt(process.env.FAST_CACHE_PARALLEL_MIN_CHILDREN??"64",10));if(n.length<i)return null;let s=parseInt(process.env.FAST_CACHE_PARALLEL_WORKERS??"0",10),a=Math.min(s>0?s:Math.min(4,Math.max(1,os().length-1)),n.length);if(a<2)return null;let o=n.map((m)=>Ee.join(t,m)),c=Math.max(0,parseFloat(process.env.FAST_CACHE_FIRST_FRAME_FRACTION??"0.5")||0),d=process.env.FAST_CACHE_PARALLEL_BALANCE!=="0",l,p=[];if(d){let m=performance.now(),f=await fs(o);u("parallelEstimateMs",Math.round((performance.now()-m)*10)/10),l=ms(o,f,a,c);let y=new Map;o.forEach((b,x)=>y.set(b,f[x])),p=l.map((b)=>b.reduce((x,g)=>x+(y.get(g)??0),0))}else{let m=Math.ceil(n.length/a);l=[];for(let f=0;f<n.length;f+=m)l.push(o.slice(f,f+m))}return{root:t,rootStat:r,children:n,groups:l,estimatedBytes:p}}async function*jt(e,t){let r=t===void 0?await $e(e):t;if(!r){yield*Te(e);return}let{root:n,rootStat:i,groups:s}=r,a=ts(Ee.join(cs(),"fast-cache-frag-")),o=process.env.FAST_CACHE_FRAGMENT_SCRIPT||"",c=o?[o,"--write-fragment"]:["--write-fragment"],d=s.map((l,p)=>{let m=Ee.join(a,`${p}.tar`),f=Ee.join(a,`${p}.hardlinks.json`),y=as(process.execPath,[...c,m,e.workspace,...l],{env:{...process.env,FAST_CACHE_DEFERRED_HARDLINKS:f},stdio:["ignore","ignore","pipe"]}),b=[];y.stderr?.on("data",(g)=>b.push(g));let x=new Promise((g,E)=>{y.on("error",E),y.on("exit",(F)=>g(F??1))});return{child:y,output:m,sidecar:f,exited:x,stderr:b}});try{let l=le(n,e.workspace),p={name:l.endsWith("/")?l:`${l}/`,mode:i.mode&4095,uid:i.uid,gid:i.gid,size:0,mtime:Q(i),type:"dir",linkname:"",uname:"",gname:"",devmajor:0,devminor:0},m=ye(p,{paxPrefix:Ee.basename(p.name)||"entry"});for(let b of m.preamble)yield b;yield m.header;for(let b of d){let x=await b.exited;if(x!==0)throw Error(`Save fragment failed (${x}): ${Buffer.concat(b.stderr).toString("utf8").slice(-2e3)}`);let g=Qi(b.output);for await(let E of g)yield E;nn(b.output,{force:!0})}let f=[],y=ds();for(let b of d){let x=Et(b.sidecar);et(y,x.stats);for(let g of x.linkedPaths)f.push(g)}if(f.length)yield*bt(e,f,y);if(y.entries++,y.directories+=1,e.emitEnd!==!1)yield we;u("parallelFragments",s.length),u("deferredHardlinks",y.hardlinks),e.onStats?.(y)}finally{for(let l of d)if(l.child.exitCode===null)l.child.kill("SIGKILL");nn(a,{recursive:!0,force:!0})}}var ls=64,us=8;var Xt=Y(()=>{J();Ue();Qe();kt();Le()});function sn(e,t){if((process.platform==="linux"||process.platform==="darwin")&&e.roots.length===1&&process.env.FAST_CACHE_PARALLEL_SAVE!=="0")return yt(jt(e,t));return Te(e)}var vt=Y(()=>{Le();Xt();kt();Le();Qe();Jt();kt();Xt()});import{createWriteStream as ha,writeFileSync as ma}from"node:fs";function pa(){let e=process.env.FAST_CACHE_ZSTD_LEVEL,t=e===void 0?NaN:parseInt(e,10);return Number.isFinite(t)?Math.max(1,Math.min(22,t)):3}function ga(){let e=process.env.FAST_CACHE_ZSTD_WORKERS,t=e===void 0?0:parseInt(e,10)||0;return t>0?Math.min(8,t):1}async function Pn(e,t,r){let n=performance.now(),i=process.cpuUsage(),s=ha(e,{highWaterMark:1048576}),a=process.env.FAST_CACHE_DEFERRED_HARDLINKS,o=[],c,d={workspace:t,roots:r,disjointRoots:!0,deferLinkedPath:a?(f)=>o.push(f):void 0,emitEnd:!1,onStats:(f)=>{c=f}},l=process.env.FAST_CACHE_FRAGMENT_COMPRESSION,p=Te(d),m=l==="zstd"?lt(p,pa(),ga(),{endMarker:!1}):l==="gzip"?Pe(p,"gzip"):p;try{for await(let f of m)if(!s.write(f))await new Promise((y,b)=>{s.once("drain",y),s.once("error",b)})}finally{await new Promise((f,y)=>s.end((b)=>b?y(b):f()))}if(a){let f=process.cpuUsage(i);ma(a,JSON.stringify({linkedPaths:o,cpuUserMs:f.user/1e3,cpuSystemMs:f.system/1e3,wallMs:performance.now()-n,stats:c??{entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0}}))}}var Dn=Y(()=>{vt();De();Bt();ae()});var Ye={timeOriginMs:performance.timeOrigin,firstModulePerfMs:performance.now(),firstModuleEpochMs:performance.timeOrigin+performance.now()};function xt(e){let t=process.env[e];if(t===void 0||t==="")return;let r=Number(t);return Number.isFinite(r)&&r>0?r:void 0}function ve(e){return Math.round(e*10)/10}function ur(e,t){let r=xt("FAST_CACHE_SPAWN_EPOCH_MS"),n=xt("FAST_CACHE_BOOTSTRAP_LOADED_MS"),i=xt("FAST_CACHE_BOOTSTRAP_HANDOFF_MS"),s=r??Ye.timeOriginMs,a=Ye.timeOriginMs+t,o={};if(n!==void 0)o.startupSpawnToBootstrapLoadedMs=ve(n-s),o.startupBootstrapLoadedToHandoffMs=i!==void 0?ve(i-n):0;else o.startupSpawnToBootstrapLoadedMs=0,o.startupBootstrapLoadedToHandoffMs=0;if(i!==void 0)o.startupHandoffToRuntimeMs=ve(Ye.timeOriginMs-i);else o.startupHandoffToRuntimeMs=0;return o.startupRuntimeToFirstModuleMs=ve(Ye.firstModulePerfMs),o.startupFirstModuleToEntryMs=ve(e-Ye.firstModulePerfMs),o.startupEntryToMetricsBeginMs=ve(t-e),o.startupSpawnToMetricsBeginMs=ve(a-s),o}var Lt=globalThis.fetch;if(process.platform!=="win32"&&process.env.FAST_CACHE_PRECONNECT!=="0"&&Lt&&typeof Lt.preconnect==="function")for(let e of["ACTIONS_RESULTS_URL","ACTIONS_CACHE_URL"]){let t=process.env[e];if(!t)continue;try{let r=Lt.preconnect(t);if(r&&typeof r.catch==="function")r.catch(()=>{return})}catch{}}ue();J();ue();J();function Kn(){let e=process.env.GITHUB_SERVER_URL;if(!e)return!1;let t=new URL(e).hostname.toLowerCase();return t!=="github.com"&&![".ghe.com",".localhost"].some((r)=>t.endsWith(r))}function Je(){if(Kn())return"v1";return process.env.ACTIONS_CACHE_SERVICE_V2?"v2":"v1"}function ot(){if(Je()==="v2")return process.env.ACTIONS_RESULTS_URL||"";return process.env.ACTIONS_CACHE_URL||process.env.ACTIONS_RESULTS_URL||""}function Sr(){if(Je()==="v2")return!!process.env.ACTIONS_RESULTS_URL;return!!process.env.ACTIONS_CACHE_URL}var Vn=["none","read","write","write-only"];function ct(){return(process.env.ACTIONS_CACHE_MODE||"").trim().toLowerCase()}function _r(e=ct()){if(!Vn.includes(e))return!0;return e==="write"||e==="write-only"}function Ae(){let e=process.env.ACTIONS_RUNTIME_TOKEN;if(!e)throw Error("Unable to get the ACTIONS_RUNTIME_TOKEN env variable");return e}ue();ae();oe();J();De();import{chmodSync as so,closeSync as ao,constants as di,fchmodSync as oo,futimesSync as co,lstatSync as lo,mkdirSync as uo,openSync as fo,realpathSync as ho,unlinkSync as mo,utimesSync as po,writeSync as go,writevSync as yo}from"node:fs";oe();J();Ue();import{createRequire as ci}from"node:module";var qa=ci(import.meta.url);var Eo=Promise.resolve();var vo=di.O_NOFOLLOW??0;oe();import{readdir as li,realpath as ui,stat as Pr}from"node:fs/promises";import*as Ht from"node:os";import*as z from"node:path";var fi=/[*?[]/;function mt(){let e=process.env.GITHUB_WORKSPACE;return e?z.resolve(e):process.cwd()}function hi(e){if(e==="~")return Ht.homedir();if(e.startsWith("~/")||e.startsWith("~\\"))return z.join(Ht.homedir(),e.slice(2));return e}function mi(e){let t=e.trim();if(!t)return t;t=hi(t);let r=t.split(/[\\/]+/);for(let n=0;n<r.length;n++){if(r[n]==="..")throw new fe(`Invalid pattern '${e}'. Relative pathing '.' and '..' is not allowed.`);if(r[n]==="."&&n!==0)throw new fe(`Invalid pattern '${e}'. Relative pathing '.' and '..' is not allowed.`)}return t}function pi(e){let t=e.trim(),r=!1;while(t.startsWith("!"))r=!r,t=t.slice(1).trim();return{negate:r,value:t}}function gi(e,t){return z.isAbsolute(e)?z.normalize(e):z.resolve(t,e)}function yi(e){return fi.test(e)}function wi(e){let t=e.replace(/\\/g,"/"),r="";for(let n=0;n<t.length;n++){let i=t[n];if(i==="*")if(t[n+1]==="*")if(n++,t[n+1]==="/")n++,r+="(?:.*/)?";else r+=".*";else r+="[^/]*";else if(i==="?")r+="[^/]";else if(i==="["){let s=n+1;if(t[s]==="!"||t[s]==="^")s++;if(t[s]==="]")s++;while(s<t.length&&t[s]!=="]")s++;if(s>=t.length)r+="\\[";else{let a=t.slice(n+1,s);if(a.startsWith("!"))a=`^${a.slice(1)}`;r+=`[${a}]`,n=s}}else if("\\^$+.|(){}".includes(i))r+=`\\${i}`;else r+=i}return new RegExp(`^${r}$`)}function Dr(e,t){let r=e.replace(/\\/g,"/"),n=t.replace(/\\/g,"/"),i=globalThis.Bun;if(i?.Glob)try{return new i.Glob(r).match(n)}catch{}return wi(r).test(n)}async function ki(e,t){let r=globalThis.Bun;if(!r?.Glob)return bi(e,t);let n=[],i=new r.Glob(e);for await(let s of i.scan({cwd:t,dot:!0,onlyFiles:!1,followSymlinks:!1,absolute:!1}))n.push(s);return n}async function Ir(e,t,r,n,i){i?.throwIfAborted();let s;try{s=await ui(e)}catch{s=e}if(n.has(s))return;n.add(s);let a;try{a=await li(e,{withFileTypes:!0})}catch{return}for(let o of a){let c=z.join(e,o.name),d=z.relative(e,c).split(z.sep).join("/");if(Dr(t,d))r.push(c);if(o.isDirectory())await Ir(c,t,r,n,i)}}async function bi(e,t){let r=[];return await Ir(t,e.split(z.sep).join("/"),r,new Set),r}async function zt(e){try{return await Pr(e),!0}catch{return!1}}async function Ur(e,t=mt(),r){let n=[],i=[];for(let c of e){if(!c)continue;let d=c.trim();if(!d||d.startsWith("#"))continue;let{negate:l,value:p}=pi(d);if(!p)continue;let m=mi(p),f=gi(m,t);if(l)i.push(f);else n.push(f)}let s=new Set;for(let c of n){r?.throwIfAborted();let d=z.parse(c),p=c.slice(d.root.length).split(z.sep).filter(Boolean),m=0;for(let g of p){if(yi(g))break;m++}let f=m>0?z.join(d.root,...p.slice(0,m)):d.root;if(m===p.length){if(await zt(f))s.add(f);continue}let y=p.slice(m).join("/")||"**",b;try{b=await Pr(f)}catch{continue}if(!b.isDirectory())continue;let x=await ki(y,f);for(let g of x){let E=z.resolve(f,g);if(await zt(E))s.add(E)}if(/(^|\/)\*\*$/.test(y)&&await zt(f))s.add(f)}let a=[];for(let c of[...s].sort()){let d=!1;for(let l of i)if(Dr(l,c)){d=!0;break}if(!d)a.push(c)}let o=a.map((c)=>{let d=z.relative(t,c);return d===""?".":d.split(z.sep).join("/")});return{roots:a,names:o,workspace:t}}ae();J();De();Ue();vt();import{createReadStream as an,createWriteStream as ps,mkdtempSync as gs,rmSync as on,statSync as Zt}from"node:fs";import{pipeline as ys}from"node:stream/promises";import{spawn as ws}from"node:child_process";import*as Me from"node:path";import{tmpdir as ks}from"node:os";function bs(){return{entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0}}function Es(e){let t=Buffer.allocUnsafe(8+e.byteLength);return t.writeUInt32LE(407710288,0),t.writeUInt32LE(e.byteLength,4),Buffer.from(e).copy(t,8),t}function tt(e){return Es(Buffer.from(JSON.stringify(e),"utf8"))}var Qt=new Uint8Array([81,42,77,24,0,0,0,0]);function er(e){return e.byteLength>=4&&e[0]===80&&e[1]===42&&e[2]===77&&e[3]===24}async function cn(e,t){async function*r(){yield*e}let n=[];for await(let i of Pe(r(),t))n.push(Buffer.from(i));return Buffer.concat(n)}function vs(e,t){let r=le(t.root,e.workspace);return{name:r.endsWith("/")?r:`${r}/`,mode:t.rootStat.mode&4095,uid:t.rootStat.uid,gid:t.rootStat.gid,size:0,mtime:Q(t.rootStat),type:"dir",linkname:"",uname:"",gname:"",devmajor:0,devminor:0}}function Ss(e){let t=ye(e,{paxPrefix:Me.basename(e.name)||"entry"});return[...t.preamble,t.header]}async function dn(e,t,r){if(t==="gzip")return;let n=r===void 0?await $e(e):r;if(!n)return;return _s(e,n)}async function*_s(e,t){let r=vs(e,t),n=gs(Me.join(ks(),"fast-cache-frame-")),i=process.env.FAST_CACHE_FRAGMENT_SCRIPT||"",s=i?[i,"--write-fragment"]:["--write-fragment"],a=t.groups.map((A,B)=>({index:B,group:A,output:Me.join(n,`${B}.zst`),sidecar:Me.join(n,`${B}.json`),stderr:[],settledBytes:0,readBytes:0,removed:!1,started:!1})),o=bs(),c=[],d=0,l=0,p=0,m=4194304,f=0,y=0,b=0,x=0,g=0,E=0,F=0,_=0,N=0,L=[];function T(){if(!ee())return;let A=0;for(let B of a){if(B.removed)continue;try{A+=Zt(B.output).size}catch{}}if(x++,A<=b)return;b=A;try{let B=process.memoryUsage();g=B.heapUsed,E=B.arrayBuffers,F=B.external,_=B.rss}catch{}}let H=Math.max(1,Math.min(a.length,parseInt(process.env.FAST_CACHE_FRAGMENT_CONCURRENCY??"0",10)||a.length)),D=0,U=0,P=0,K=!1;function q(){while(!K&&P<a.length&&D<H){let A=a[P++];if(A.started=!0,D++,D>U)U=D;let B=ws(process.execPath,[...s,A.output,e.workspace,...A.group],{env:{...process.env,FAST_CACHE_FRAGMENT_COMPRESSION:"zstd",FAST_CACHE_ZSTD_WORKERS:"0",FAST_CACHE_DEFERRED_HARDLINKS:A.sidecar},stdio:["ignore","ignore","pipe"]});A.child=B,B.stderr?.on("data",(W)=>A.stderr.push(W));let me=new Promise((W,Oe)=>{B.on("error",Oe),B.on("exit",(C)=>W(C??1))});A.exited=me,me.then((W)=>{if(D--,W!==0)K=!0;else{try{A.settledBytes=Zt(A.output).size}catch{A.settledBytes=0}if(f+=A.settledBytes,L.push(A.settledBytes),l+=A.settledBytes,l>p)p=l;T()}q()}).catch(()=>{D--,K=!0,q()})}}q();try{yield tt({t:"FCA",v:1});let B=await cn(Ss(r),"zstd-without-long");yield tt({t:"f",k:"root",n:B.byteLength}),yield B;for(let C of a){q();let h=C.exited;if(!h)throw Error(`Save fragment ${C.index} was never started`);let w=await h;if(w!==0)throw Error(`Save fragment failed (${w}): ${Buffer.concat(C.stderr).toString("utf8").slice(-2e3)}`);let M=Et(C.sidecar);et(o,M.stats),d+=(M.cpuUserMs??0)+(M.cpuSystemMs??0);for(let k of M.linkedPaths)c.push(k);l-=C.settledBytes,C.settledBytes=0,T();let S=an(C.output),v=0;for await(let k of S){if(y+=k.byteLength,C.readBytes+=k.byteLength,k.byteLength>N)N=k.byteLength;if(v+=k.byteLength,v>=m)v=0,T();yield k}C.removed=!0,on(C.output,{force:!0}),T()}if(c.length){let C=bt(e,c,o),h=Me.join(n,"linked.zst");await ys(Pe(C,"zstd-without-long"),ps(h)),yield tt({t:"f",k:"links",n:Zt(h).size}),yield*an(h)}let W=await cn([we],"zstd-without-long");yield tt({t:"f",k:"tail",n:W.byteLength}),yield W,o.entries++,o.directories+=1,se("archive.uncompressed",o.uncompressedBytes),e.onFileBytes?.(o.uncompressedBytes),yield tt({t:"end"}),u("parallelFragments",t.groups.length),u("frameEstimatedBytes",t.estimatedBytes),u("frameConcurrencyLimit",H),u("frameConcurrencyMax",U),u("deferredHardlinks",o.hardlinks),u("framedArchive",!0),u("frameWorkerCpuMs",d),u("frameOrderWaitMaxBytes",p),u("frameSpoolWrittenBytes",f),u("frameSpoolReadBytes",y),u("frameSpoolMaxBytes",b),u("frameSpoolSamples",x),u("frameSpoolMaxHeapUsedBytes",g),u("frameSpoolMaxArrayBuffersBytes",E),u("frameSpoolMaxExternalBytes",F),u("frameSpoolMaxRssBytes",_),u("frameSpoolMaxReadChunkBytes",N),u("frameSpoolFragmentBytes",L),e.onStats?.(o)}finally{for(let A of a)if(A.child&&A.child.exitCode===null)A.child.kill("SIGKILL");on(n,{recursive:!0,force:!0})}}J();De();ae();import{createHash as As}from"node:crypto";import{accessSync as xs,constants as Ls,statSync as Ts}from"node:fs";import*as ln from"node:path";function Ms(e){let t=globalThis.Bun?.CryptoHasher;if(t)try{return new t("sha256").update(e).digest("hex")}catch{}return As("sha256").update(e).digest("hex")}function St(e,t,r=!1,n=process.platform){let i=e.slice();if(t)i.push(t);if(n==="win32"&&!r)i.push("windows-only");return i.push(Cr),Ms(i.join("|"))}function Os(e){let t=process.env.PATH??"",r=process.platform==="win32"?";":":",n=process.platform==="win32"?(process.env.PATHEXT??".EXE;.CMD;.BAT;.COM").split(";"):[""];for(let i of t.split(r)){if(!i)continue;for(let s of n){let a=ln.join(i,`${e}${s}`);try{if(!Ts(a).isFile())continue;if(process.platform!=="win32")xs(a,Ls.X_OK);return a}catch{}}}return}function tr(){let e=(process.env.FAST_CACHE_COMPRESSION??"").trim().toLowerCase();if(e==="gzip")return"gzip";if(e==="zstd"||e==="zstd-without-long")return"zstd-without-long";let t=globalThis.Bun?.which;if(typeof t==="function")try{if(t("zstd"))return"zstd-without-long";return"gzip"}catch{}return Os("zstd")?"zstd-without-long":"gzip"}ae();oe();ue();ue();ae();oe();J();function Ve(e){return new Promise((t)=>setTimeout(t,e))}function hn(e){if(process.platform==="win32"||process.env.FAST_CACHE_PRECONNECT==="0")return;let t=globalThis.fetch;if(!t||typeof t.preconnect!=="function")return;try{let r=t.preconnect(e);if(r&&typeof r.catch==="function")r.catch(()=>{return})}catch{}}function Ke(e){return e===429||e===502||e===503||e===504||e>=500}var ne={requests:0,retries:0,status429:0,status503:0};function mn(e,t){if(ne.requests++,e===429)ne.status429++;if(e===503)ne.status503++;if(t)ne.retries++}function pn(e,t){return`${e.endsWith("/")?e:`${e}/`}${t}`}async function rt(e,t,r={}){let n=r.attempts??Lr,i=r.delayMs??Tr,s;for(let a=1;a<=n;a++){let o=new Headers(t.headers);if(o.set("User-Agent",dt),r.token)o.set("Authorization",`Bearer ${r.token}`);for(let[c,d]of Object.entries(r.headers??{}))o.set(c,d);try{let c=await fetch(e,{...t,headers:o,signal:r.signal});mn(c.status,!c.ok&&a<n&&Ke(c.status));let d=await c.text(),l;try{l=d?JSON.parse(d):{}}catch{l={}}if(c.ok)return{status:c.status,headers:c.headers,body:l,text:d};let p=l.message??l.msg??d??`Cache service responded with ${c.status}`;if(a<n&&Ke(c.status)){X(`HTTP ${c.status} from ${e}; retrying in ${i} ms`),await Ve(i),s=new V(p,c.status);continue}throw new V(p,c.status)}catch(c){if(c instanceof V&&!Ke(c.statusCode??0))throw c;if(s=c,a<n){X(`Request to ${e} failed: ${c.message}; retrying`),await Ve(i);continue}throw c}}throw s instanceof Error?s:Error(String(s))}function Ns(e){let t=0;for(let r of e)t+=r.byteLength;return t}function Rs(e,t){let r=e.slice(),n=0;return new ReadableStream({pull(i){while(n<r.length){let s=r[n++];if(s.byteLength>0){i.enqueue(s);return}}if(t)t.settled=!0;i.close()},cancel(){if(t)t.settled=!0}})}function gn(e,t,r){if(t===0){if(r)r.settled=!0;return{body:new Uint8Array(0)}}return{body:Rs(e,r),duplex:"half"}}class yn{blockSize;capacity;free=[];allocated=0;constructor(e,t){this.blockSize=e;this.capacity=t}acquire(){let e=this.free.pop();if(e)return e;if(this.allocated>=this.capacity)throw Error(`Upload buffer pool exhausted (${this.capacity} blocks of ${this.blockSize} bytes)`);return this.allocated++,Buffer.allocUnsafe(this.blockSize)}release(e){this.free.push(e)}stats(){return{capacity:this.capacity,allocated:this.allocated,free:this.free.length}}}class nr{blockSize;parts=[];used=0;pooled;mode;pool;copiedBytes=0;ownedBytes=0;compactedBytes=0;quarantined=0;constructor(e,t){this.blockSize=e;this.pool=new yn(e,t+1)}get pending(){return this.used}append(e,t,r,n){if(this.used===0&&this.mode===void 0)this.mode=n?"owned":"pooled";let i=e.subarray(t,t+r);if(this.mode==="owned"){if(n)if(e.buffer.byteLength>r*2)i=Buffer.from(i),this.compactedBytes+=r;else this.ownedBytes+=r;else i=Buffer.from(i),this.copiedBytes+=r;this.parts.push(i)}else{let s=this.pooled;if(!s)s=this.pool.acquire(),this.pooled=s;s.set(i,this.used),this.copiedBytes+=r}this.used+=r}take(){if(this.used===0)return;if(this.pooled)this.parts.push(this.pooled.subarray(0,this.used));let e={parts:this.parts,size:this.used,pooled:this.pooled};return this.parts=[],this.used=0,this.pooled=void 0,e}release(e,t=!0){if(e.parts.length=0,e.pooled){if(t)this.pool.release(e.pooled);else this.quarantined++;e.pooled=void 0}}stats(){let e=this.pool.stats();return{uploadBufferPoolCapacity:e.capacity,uploadBufferPoolAllocated:e.allocated,uploadBufferPoolQuarantined:this.quarantined,uploadSinkCopiedBytes:this.copiedBytes,uploadSinkOwnedBytes:this.ownedBytes,uploadSinkCompactedBytes:this.compactedBytes}}}async function rr(e,t,r,n,i){let s=Array.isArray(t)?t:void 0,a=s?Ns(s):t.byteLength,o=4,c;for(let d=1;d<=4;d++){let l=s&&a>0?{settled:!1}:void 0;try{let p={method:"PUT",headers:{...r,"Content-Length":String(a)},signal:n.signal};if(s){let y=gn(s,a,l);if(p.body=y.body,y.duplex)p.duplex=y.duplex}else p.body=t;let m;try{m=await fetch(e,p)}finally{if(l&&!l.settled&&i)i.settled=!1}if(mn(m.status,!m.ok&&d<4&&Ke(m.status)),m.ok){se("upload",a),n.onUploaded?.(a),await m.arrayBuffer().catch(()=>{return});return}let f=await m.text().catch(()=>"");if(d<4&&Ke(m.status)){await Ve(250*d),c=new V(f||`Upload failed with ${m.status}`,m.status);continue}throw new V(f||`Upload failed with ${m.status}`,m.status)}catch(p){if(c=p,n.signal?.aborted)throw p;if(d<4){await Ve(250*d);continue}throw p}}throw c instanceof Error?c:Error(String(c))}function Fs(e){return Buffer.from(e.toString(16).padStart(16,"0"),"ascii").toString("base64")}function un(e,t){let r=new URL(e);for(let[n,i]of Object.entries(t))r.searchParams.set(n,i);return r.toString()}class ir{url;blockSize;concurrency;signal;startedAt;builder;index=0;ids=[];inflight=new Set;startedBlocks=!1;totalSize=0;uploadRequestMs=0;firstUploadAt;failure;constructor(e,t={}){this.url=e,this.blockSize=Math.max(4194304,t.blockSize??33554432),this.concurrency=Math.max(1,t.concurrency??6),this.signal=t.signal,this.startedAt=t.startedAt,this.builder=new nr(this.blockSize,this.concurrency);try{let r=new URL(e);u("uploadHost",r.hostname)}catch{}hn(this.url)}async write(e,t={}){this.totalSize+=e.byteLength;let r=t.owned===!0,n=0;while(n<e.byteLength){let i=Math.min(e.byteLength-n,this.blockSize-this.builder.pending);if(this.builder.append(e,n,i,r),n+=i,this.builder.pending===this.blockSize)await this.flushBlock()}}async flushBlock(){let e=this.builder.take();if(!e)return;this.startedBlocks=!0;let t=this.index++,r=Fs(t);this.ids.push(r);let n=un(this.url,{comp:"block",blockid:r});if(this.firstUploadAt===void 0)this.firstUploadAt=performance.now();let i=performance.now(),s={settled:!0},a;if(a=rr(n,e.parts,{"x-ms-blob-type":"BlockBlob","x-ms-version":"2023-11-03","Content-Type":"application/octet-stream"},{signal:this.signal},s).then(()=>{this.builder.release(e,s.settled)},(o)=>{throw this.builder.release(e,!1),this.failure??=o,o}).finally(()=>{this.uploadRequestMs+=performance.now()-i,this.inflight.delete(a)}),a.catch(()=>{return}),this.inflight.add(a),this.inflight.size>=this.concurrency)await Promise.race(this.inflight)}async finish(){if(!this.startedBlocks){let e=this.builder.take(),t=e?.parts??[];if(this.firstUploadAt===void 0)this.firstUploadAt=performance.now();let r=performance.now(),n=Buffer.concat(t),i={"x-ms-blob-type":"BlockBlob","x-ms-version":"2023-11-03","Content-Type":"application/octet-stream"};try{await rr(this.url,n,i,{signal:this.signal})}finally{if(e)this.builder.release(e,!0)}this.uploadRequestMs+=performance.now()-r}else{await this.flushBlock();while(this.inflight.size>0){let n=(await Promise.allSettled([...this.inflight])).find((i)=>i.status==="rejected");if(n)throw n.reason}if(this.failure!==void 0)throw this.failure;let e='<?xml version="1.0" encoding="utf-8"?><BlockList>'+this.ids.map((r)=>`<Latest>${r}</Latest>`).join("")+"</BlockList>",t=un(this.url,{comp:"blocklist"});await rr(t,Buffer.from(e,"utf8"),{"x-ms-version":"2023-11-03","Content-Type":"application/xml"},{signal:this.signal})}u("uploadRequestMs",this.uploadRequestMs),u("uploadBytes",this.totalSize),u("httpRequests",ne.requests),u("httpRetries",ne.retries),u("http429",ne.status429),u("http503",ne.status503);for(let[e,t]of Object.entries(this.builder.stats()))u(e,t);if(this.startedAt!==void 0&&this.firstUploadAt!==void 0)u("firstUploadMs",this.firstUploadAt-this.startedAt);return{size:this.totalSize}}}class sr{url;chunkSize;concurrency;token;signal;builder;offset=0;inflight=new Set;totalSize=0;uploadRequestMs=0;failure;constructor(e,t={}){this.url=e,this.chunkSize=Math.max(1,t.uploadChunkSize??t.blockSize??33554432),this.concurrency=Math.max(1,t.concurrency??4),this.token=t.token,this.signal=t.signal,this.builder=new nr(this.chunkSize,this.concurrency),hn(this.url)}async write(e,t={}){this.totalSize+=e.byteLength;let r=t.owned===!0,n=0;while(n<e.byteLength){let i=Math.min(e.byteLength-n,this.chunkSize-this.builder.pending);if(this.builder.append(e,n,i,r),n+=i,this.builder.pending===this.chunkSize)await this.flush()}}async flush(){let e=this.builder.take();if(!e)return;let t=e.size,r=this.offset,n=r+t-1;this.offset+=t;let i={"Content-Type":"application/octet-stream","Content-Range":`bytes ${r}-${n}/*`,"Content-Length":String(t)};if(this.token)i.Authorization=`Bearer ${this.token}`;let s={settled:!0},a;if(a=(async()=>{let o=performance.now(),c;for(let d=1;d<=3;d++){let l={settled:!1},p=gn(e.parts,t,l),m={method:"PATCH",headers:{...i,"User-Agent":dt},body:p.body,signal:this.signal};if(p.duplex)m.duplex=p.duplex;let f;try{f=await fetch(this.url,m)}catch(b){if(!l.settled)s.settled=!1;if(c=b,this.signal?.aborted)throw b;if(d===3)throw b;await Ve(250*d);continue}if(!l.settled)s.settled=!1;if(f.ok){se("upload",t),await f.arrayBuffer().catch(()=>{return}),this.uploadRequestMs+=performance.now()-o;return}let y=await f.text().catch(()=>"");if(c=new V(y||`Cache service responded with ${f.status} during upload chunk`,f.status),this.signal?.aborted)throw c;if(!Ke(f.status)||d===3)throw c;await Ve(250*d)}throw c instanceof Error?c:Error(String(c))})().then(()=>{this.builder.release(e,s.settled)},(o)=>{throw this.builder.release(e,!1),this.failure??=o,o}).finally(()=>{this.inflight.delete(a)}),a.catch(()=>{return}),this.inflight.add(a),this.inflight.size>=this.concurrency)await Promise.race(this.inflight)}async finish(){await this.flush();while(this.inflight.size>0){let t=(await Promise.allSettled([...this.inflight])).find((r)=>r.status==="rejected");if(t)throw t.reason}if(this.failure!==void 0)throw this.failure;u("uploadRequestMs",this.uploadRequestMs),u("uploadBytes",this.totalSize),u("httpRequests",ne.requests),u("httpRetries",ne.retries),u("http429",ne.status429),u("http503",ne.status503);for(let[e,t]of Object.entries(this.builder.stats()))u(e,t);return{size:this.totalSize}}}function ar(e){let t=ot();if(!t)throw Error("Cache Service Url not found, unable to restore cache.");return pn(t,`_apis/artifactcache/${e}`)}var wn="application/json;api-version=6.0-preview.1";async function kn(e,t,r,n,i){let s=St(t,r,n),a={key:e,version:s};if(i!==void 0)a.cacheSize=i;let o;try{o=await rt(ar("caches"),{method:"POST",headers:{"Content-Type":"application/json",Accept:wn},body:JSON.stringify(a)},{token:Ae(),attempts:2})}catch(c){if(c instanceof V&&c.message.includes(Mr))throw new ge(`Unable to reserve cache with key ${e}. More details: ${c.message}`);if(c instanceof V&&c.statusCode===400)throw new Z(c.message);if(c instanceof V&&c.statusCode!==void 0)throw new Z(`Unable to reserve cache with key ${e}, another job may be creating this cache.`);throw c}if(!o.body.cacheId)throw new Z(`Unable to reserve cache with key ${e}, another job may be creating this cache. More details: ${o.body.message??""}`);return{cacheId:o.body.cacheId,version:s}}async function bn(e,t){let r=await rt(ar(`caches/${e}`),{method:"POST",headers:{"Content-Type":"application/json",Accept:wn},body:JSON.stringify({size:t})},{token:Ae(),attempts:2});if(r.status<200||r.status>=300)throw Error(`Cache service responded with ${r.status} during commit cache.`)}function En(e){return ar(`caches/${e}`)}ae();oe();ue();function Bs(e){let t=ot();if(!t)throw Error("Cache Service Url not found, unable to restore cache.");return new URL(`/twirp/${xr}/${e}`,t).href}async function vn(e,t){return(await rt(Bs(e),{method:"POST",headers:{"Content-Type":"application/json",Accept:"application/json"},body:JSON.stringify(t)},{token:Ae(),attempts:5,delayMs:3e3})).body}async function Sn(e,t,r,n){let i=St(t,r,n),s;try{s=await vn("CreateCacheEntry",{key:e,version:i})}catch(a){let o=a.message??"";if(o.includes("cache write denied:"))throw new ge(`Unable to reserve cache with key ${e}. More details: ${o}`);if(a instanceof V)throw new Z(`Unable to reserve cache with key ${e}, another job may be creating this cache.`);throw new Z(`Unable to reserve cache with key ${e}.`)}if(!s.ok){let a=s.message??"";if(a.startsWith("cache write denied:"))throw new ge(`Unable to reserve cache with key ${e}. More details: ${a}`);if(a)de(`Cache reservation failed: ${a}`);throw new Z(`Unable to reserve cache with key ${e}, another job may be creating this cache.`)}if(!s.signed_upload_url)throw new Z(`Unable to reserve cache with key ${e}.`);return Mt(s.signed_upload_url),{uploadUrl:s.signed_upload_url,version:i}}async function _n(e,t,r){let n=await vn("FinalizeCacheEntryUpload",{key:e,version:t,size_bytes:String(r)});if(!n.ok){if(n.message)throw new je(n.message);throw Error(`Unable to finalize cache with key ${e}, another job may be finalizing this cache.`)}let i=parseInt(n.entry_id??"0",10);return Number.isFinite(i)?i:0}ae();oe();J();var Is=1048576,rd=256*Is;ue();ae();oe();J();vt();J();import{closeSync as Us,constants as An,lstatSync as Ws,openSync as zs,readdirSync as Hs,readSync as $s}from"node:fs";import*as xn from"node:path";import{constants as Ks,zstdCompressSync as Vs}from"node:zlib";var Ys=1048576,Gs=8388608,qs=An.O_NOFOLLOW??0;function _t(e,t){let r=process.env[e];if(r===void 0)return t;let n=Number(r);return Number.isFinite(n)&&n>0?n:t}function Ct(e,t={}){return{enabled:!1,level:3,skipped:e,entriesScanned:0,observedBytes:0,largeFileFraction:0,sampledFiles:0,sampleBytes:0,ratioL1:1,ratioL3:1,compressMsL1:0,compressMsL3:0,predictedMsL1:0,predictedMsL3:0,scanMs:0,readMs:0,compressMs:0,totalMs:0,truncated:!1,...t}}function Cn(e,t){if(e.length===0)return{bytes:0,ms:0};let r=e.length===1?e[0]:Buffer.concat(e),n=performance.now();return{bytes:Vs(r,{params:{[Ks.ZSTD_c_compressionLevel]:t}}).byteLength,ms:performance.now()-n}}function Ln(e){if(process.env.FAST_CACHE_ADAPTIVE_COMPRESSION==="0")return Ct("disabled");if(e.length===0)return Ct("no-roots");let t=Math.floor(_t("FAST_CACHE_ADAPTIVE_SCAN_LIMIT",1024)),r=Math.max(1,Math.floor(_t("FAST_CACHE_ADAPTIVE_SAMPLE_FILES",8))),n=Math.max(4096,Math.floor(_t("FAST_CACHE_ADAPTIVE_SAMPLE_BYTES",131072))),i=_t("FAST_CACHE_ADAPTIVE_UPLOAD_MBPS",60),s=performance.now(),a=performance.now(),o=[],c=[...e].reverse(),d=0,l=0,p=0,m=!1;while(c.length>0&&d<t){let h=c.pop(),w;try{w=Hs(h)}catch{continue}for(let M of w){if(d>=t){m=!0;break}let S=xn.join(h,M),v;try{v=Ws(S)}catch{continue}if(d++,v.isDirectory())c.push(S);else if(v.isFile()){if(o.push({path:S,size:v.size}),l+=v.size,v.size>=Ys)p+=v.size}}}if(c.length>0)m=!0;let f=performance.now()-a;if(o.length===0||l<Gs)return Ct("small-or-empty",{entriesScanned:d,observedBytes:l,largeFileFraction:l?p/l:0,scanMs:f,totalMs:performance.now()-s,truncated:m});o.sort((h,w)=>w.size-h.size);let y=[];if(o.length<=r)y.push(...o);else{let h=Math.max(1,Math.ceil(r/2));for(let v=0;v<h;v++)y.push(o[v]);let w=r-y.length,M=h,S=o.length-M;for(let v=0;v<w&&S>0;v++){let k=M+Math.min(S-1,Math.floor((v+.5)*S/w));y.push(o[k])}}let b=performance.now(),x=[],g=0;for(let h of y){if(h.size<=0)continue;let w=[],M=h.size<=n?[0]:h.size<=n*3?[0,Math.max(0,h.size-n)]:[0,Math.floor(h.size/2-n/2),Math.max(0,h.size-n)],S=new Set,v=-1;try{v=zs(h.path,An.O_RDONLY|qs);for(let k of M){if(S.has(k)||k<0||k>=h.size)continue;S.add(k);let O=Math.min(n,h.size-k);if(O<=0)continue;let R=Buffer.allocUnsafe(O),I=0;try{while(I<O){let ce=$s(v,R,I,O-I,k+I);if(ce<=0)break;I+=ce}}catch{continue}if(I>0)w.push(I===R.length?R:R.subarray(0,I)),g+=I}}catch{}finally{if(v>=0)Us(v)}if(w.length>0)x.push({size:h.size,chunks:w,bytes:w.reduce((k,O)=>k+O.byteLength,0)})}let E=performance.now()-b;if(g===0||x.length===0)return Ct("no-samples",{entriesScanned:d,observedBytes:l,largeFileFraction:l?p/l:0,scanMs:f,readMs:E,totalMs:performance.now()-s,truncated:m});let F=performance.now(),_=0,N=0,L=0,T=0,H=0;for(let h of x){let w=Cn(h.chunks,1),M=Cn(h.chunks,3);T+=w.ms,H+=M.ms;let S=Math.max(1,h.size);_+=w.bytes/h.bytes*S,N+=M.bytes/h.bytes*S,L+=S}let D=performance.now()-F,U=_/L,P=N/L,K=g/Math.max(T,.05),q=g/Math.max(H,.05),A=i*1024*1024/1e3,B=Math.max(l/K,l*U/A),me=Math.max(l/q,l*P/A),W=l?p/l:0;return{enabled:!0,level:P>=.95?1:3,entriesScanned:d,observedBytes:l,largeFileFraction:W,sampledFiles:x.length,sampleBytes:g,ratioL1:U,ratioL3:P,compressMsL1:T,compressMsL3:H,predictedMsL1:B,predictedMsL3:me,scanMs:f,readMs:E,compressMs:D,totalMs:performance.now()-s,truncated:m}}function or(e,t){if(!ee())return;if(!e){u("adaptiveCompression","disabled");return}if(u("adaptiveCompression",e.enabled?"sampled":e.skipped??"skipped"),u("adaptiveSamplingMs",e.totalMs),u("adaptiveScanMs",e.scanMs),u("adaptiveReadMs",e.readMs),u("adaptiveCompressMs",e.compressMs),u("adaptiveEntriesScanned",e.entriesScanned),u("adaptiveTruncated",e.truncated),u("adaptiveObservedBytes",e.observedBytes),u("adaptiveLargeFileFraction",e.largeFileFraction),u("adaptiveSampledFiles",e.sampledFiles),u("adaptiveSampleBytes",e.sampleBytes),e.enabled)u("adaptiveRatioL1",e.ratioL1),u("adaptiveRatioL3",e.ratioL3),u("adaptiveCompressMsL1",e.compressMsL1),u("adaptiveCompressMsL3",e.compressMsL3),u("adaptivePredictedMsL1",e.predictedMsL1),u("adaptivePredictedMsL3",e.predictedMsL3),u("adaptiveChosenLevel",e.level);if(t)u("adaptiveCompressionMethod",t)}De();var he=1048576;function Js(e){if(!e||e.length===0)throw new fe("Path Validation Error: At least one directory or file path is required")}function js(e){if(e.length>512)throw new fe(`Key Validation Error: ${e} cannot be larger than 512 characters.`);if(!/^[^,]*$/.test(e))throw new fe(`Key Validation Error: ${e} cannot contain commas.`)}function Xs(e){let t=Number(process.env.CACHE_UPLOAD_CHUNK_SIZE),r=e;if(Number.isFinite(t)&&t>0)r=Math.min(128*he,t*he);return Math.max(1,r??32*he)}function Tn(){let e=Number(process.env.CACHE_UPLOAD_CONCURRENCY);if(Number.isFinite(e)&&e>0)return Math.min(64,Math.floor(e));return 8}async function On(e,t,r={},n=!1){return await Zs(e,t,r,n)}async function Zs(e,t,r,n){te("save.setup"),Js(e),js(t);let i=ct();if(!_r(i))return ie(`Cache save skipped: the effective cache-mode '${i}' does not permit writes.`),X(`Skipped save for paths [${e.join(", ")}] with key '${t}'.`),-1;let s=Je();X(`Cache service version: ${s}`);let a=tr(),o=mt();G("save.setup"),te("save.resolve");let c=await Ur(e,o);if(G("save.resolve"),X("Cache Paths:"),X(JSON.stringify(c.names)),c.roots.length===0)throw Error("Path Validation Error: Path(s) specified in the action for caching do(es) not exist, hence no cache is being saved.");let d=performance.now(),l=-1,p={entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0};if(s==="v2"){let m=parseInt(process.env.FAST_CACHE_UPLOAD_BLOCK_SIZE??String(4*he),10),f=Math.max(4*he,Number.isFinite(m)?m:4*he);te("save.reserve");let y=Sn(t,e,a,n),b=y.then((E)=>(G("save.reserve"),new ir(E.uploadUrl,{blockSize:f,concurrency:Tn(),startedAt:d}))),x=await Mn(c.roots,o,a,b,(E)=>{p=E}),g=await y;te("save.finalize"),l=await _n(t,g.version,x.size),G("save.finalize"),ie(`Cache Size: ~${Math.round(x.size/he)} MB (${x.size} B)`)}else{te("save.reserve");let m=await kn(t,e,a,n);G("save.reserve");let f=new sr(En(m.cacheId),{token:Ae(),uploadChunkSize:Xs(r.uploadChunkSize),concurrency:Tn()}),y=await Mn(c.roots,o,a,f,(b)=>{p=b});te("save.commit"),await bn(m.cacheId,y.size),G("save.commit"),ie(`Cache Size: ~${Math.round(y.size/he)} MB (${y.size} B)`),ie("Cache saved successfully"),l=m.cacheId}return u("cacheId",l),u("compression",a),u("tarEntries",p.entries),u("tarFiles",p.files),u("tarSymlinks",p.symlinks),u("tarHardlinks",p.hardlinks),u("saveWallMs",performance.now()-d),l}async function Mn(e,t,r,n,i){let s={workspace:t,roots:e,onEntry:Ot()?(()=>{let f=0;return()=>{if(++f%1e4===0)X(`Packing ${f} entries so far`)}})():void 0,onFileBytes:(f)=>se("archive.read",f),onStats:i},a=null;if(r==="gzip")Dt(null),or(null,r);else te("save.adaptiveSample"),a=Ln(e),G("save.adaptiveSample"),or(a,r),Dt(a);let o;if(n instanceof Promise)n.catch(()=>{return});let c=r==="gzip"?null:await $e(s),d=r==="gzip"?void 0:await dn(s,r,c),l=d??Br(sn(s,c),r,(f)=>se("archive.uncompressed",f)),p=d||r==="gzip"?l:async function*(){let f=l[Symbol.asyncIterator](),y=!1;try{let b=await f.next();if(y=b.done===!0,b.done||!er(b.value))yield Qt;if(!b.done){yield b.value;for(;;){let x=await f.next();if(x.done){y=!0;break}yield x.value}}}finally{if(!y)await f.return?.().catch(()=>{return})}}();te("save.upload");let m=0;try{for await(let f of p){if(o??=await n,m+=f.byteLength,m>Ar)throw Error(`Cache size of ~${Math.round(m/he)} MB (${m} B) is over the 10GB limit, not saving cache.`);await o.write(f,{owned:!0})}return await(o??await n).finish()}finally{if(G("save.upload",{bytes:m}),m>0)u("uploadedBytes",m)}}oe();var Qs="path",ea="key";var ta="upload-chunk-size",ra="enableCrossOsArchive";var na="cache-primary-key",ia="cache-matched-key",Rn="CACHE_KEY",Fn="CACHE_RESULT",sa="GITHUB_REF";class cr{saveState(e,t){gr(e,t)}getState(e){return yr(e)}}class dr{saveState(e,t){if(e===Rn)Tt(na,t);else if(e===Fn&&t)Tt(ia,t)}getState(){return""}}function aa(e,t){let r=[];for(let n of Ge(e,t).split(`
`)){let i=n.startsWith("!")?"!"+n.slice(1).trim():n.trim();if(i)r.push(i)}return r}function oa(e){return Ge(e).toLowerCase()==="true"}function ca(e,t){return t.localeCompare(e,void 0,{sensitivity:"accent"})===0}function da(){if(process.env[sa])return!0;return de("Caching requires a branch or tag ref."),!1}function la(e){let r=e?.message??String(e);if(e instanceof ge)de(`Failed to save cache: ${r}`);else if(e instanceof Z)ie(`Cache save was not reserved: ${r}`);else if(e instanceof je)de(`Failed to finalize cache: ${r}`);else if(e instanceof V&&(e.statusCode??0)>=500)Nt(`Failed to save cache: ${r}`);else de(`Failed to save cache: ${r}`)}var Nn=(e)=>{de(`Uncaught exception during cache save: ${e?.message??String(e)}`)};function ua(){if(!process.listeners("uncaughtException").includes(Nn))process.on("uncaughtException",Nn)}async function Bn(e,t={}){ua();try{return await fa(e,t)}catch(r){return la(r),-1}finally{t.releaseTmpdskfs?.()}}async function fa(e,t){let r=t.isCacheFeatureAvailable??Sr,n=t.saveCache??On;if(te("save.lifecycle"),!await r()){G("save.lifecycle"),de("Cache service is not available. Skipping save.");return}if(!da()){G("save.lifecycle");return}let i=e.getState(Rn)||Ge(ea);if(!i){G("save.lifecycle"),ie("No cache key was found. Skipping save.");return}let s=e.getState(Fn);if(s&&ca(i,s)){G("save.lifecycle"),ie(`Cache hit occurred on the primary key ${i}. Not saving cache.`);return}let a=aa(Qs,{required:!0}),o=oa(ra),c=pr(ta);G("save.lifecycle");let d=await n(a,i,{uploadChunkSize:c},o);if(d!==-1)ie(`Cache saved successfully (id ${d}).`);return d}var ya=performance.now(),wa=process.env.FAST_CACHE_STARTUP_TRACE==="1",lr=(e)=>{if(wa)process.stderr.write(`[startup] cli ${e} t=${process.uptime().toFixed(3)}s
`)};lr("entry");async function ka(){let e=process.argv.indexOf("--write-fragment");if(e>=0){let i=process.argv[e+1],s=process.argv[e+2],a=process.argv.slice(e+3);await Promise.resolve().then(() => Dn());await Pn(i,s,a);return}let t=process.argv[1];process.env.FAST_CACHE_FRAGMENT_SCRIPT=t&&/\.[cm]?[jt]s$/.test(t)?t:"",process.env.FAST_CACHE_FRAGMENT_READY="1";let r=process.argv[2]??process.env.FAST_CACHE_MODE??"save";if(r!=="save"&&r!=="save-only")throw Error(`Unknown cache action mode: ${r}`);lr("before runMain"),Er();for(let[i,s]of Object.entries(ur(ya,performance.now())))u(i,s);let n=0;try{await Bn(r==="save-only"?new dr:new cr)}finally{vr(),n=wr()?1:0}lr("after runMain"),process.exit(n)}ka().catch((e)=>{console.error(e),process.exit(1)});
