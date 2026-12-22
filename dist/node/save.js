var q=(e,t,r)=>()=>{if(e)try{t=e(e=0)}catch(n){r=[n]}if(r)throw r[0];return t};import{appendFileSync as ur}from"node:fs";import{randomUUID as Un}from"node:crypto";function zn(e){return`INPUT_${e.replace(/ /g,"_").toUpperCase()}`}function Pe(e){return e.replace(/%/g,"%25").replace(/\r/g,"%0D").replace(/\n/g,"%0A")}function fr(e){return Pe(e).replace(/:/g,"%3A").replace(/,/g,"%2C")}function hr(e,t,r){if(!e)return!1;if(r.includes(`
`)||r.includes("\r")){let n=`ghadelimiter_${Un()}`;ur(e,`${t}<<${n}
${r}
${n}
`,"utf8")}else ur(e,`${t}=${r}
`,"utf8");return!0}function Je(e,t){let r=process.env[zn(e)]??"";if(t?.trimWhitespace!==!1)r=r.trim();if(t?.required&&!r)throw Error(`Input required and not supplied: ${e}`);return r}function mr(e){let t=parseInt(Je(e),10);return isNaN(t)||t<0?void 0:t}function Mt(e,t){if(!hr(process.env.GITHUB_OUTPUT,e,t))process.stdout.write(`::set-output name=${fr(e)}::${Pe(t)}
`)}function pr(e,t){if(!hr(process.env.GITHUB_STATE,e,t))process.stdout.write(`::save-state name=${fr(e)}::${Pe(t)}
`)}function gr(e){return process.env[`STATE_${e}`]??""}function Ot(e){if(e)process.stdout.write(`::add-mask::${Pe(e)}
`)}function Rt(){return process.env.RUNNER_DEBUG==="1"}function se(e){process.stdout.write(`${e}
`)}function Z(e){if(Rt())process.stdout.write(`${e}
`)}function de(e){process.stdout.write(`::warning::${Pe(e)}
`)}function Nt(e){process.stdout.write(`::error::${Pe(e)}
`)}function yr(){return Wn}var Wn=!1;var ue=()=>{};import{appendFileSync as Hn}from"node:fs";function ot(){try{return process.memoryUsage.rss()}catch{return 0}}function te(){return Ae}function br(){if(!Ae)return;wr=performance.now(),kr=process.cpuUsage(),_e=ot(),at.clear(),Ft.length=0;for(let e of Object.keys(Ce))delete Ce[e];qe??=setInterval(()=>{let e=ot();if(e>_e)_e=e},50),qe.unref?.()}function re(e){if(!Ae)return;at.set(e,performance.now())}function G(e,t){if(!Ae)return;let r=at.get(e);if(r===void 0)return;at.delete(e);let n=performance.now();if(Ft.push({name:e,startMs:r,endMs:n,bytes:t?.bytes,meta:t?.meta}),t?.bytes!==void 0)Ce[e]=(Ce[e]??0)+t.bytes;if(t?.meta)Object.assign(st,t.meta)}function ae(e,t){if(Ae)Ce[e]=(Ce[e]??0)+t}function l(e,t){if(Ae)st[e]=t}function Er(){if(!Ae)return;let e=ot();if(e>_e)_e=e;let t=process.cpuUsage(kr),r=performance.now()-wr;try{let a=process.memoryUsage();st.memoryEnd={heapUsed:a.heapUsed,heapTotal:a.heapTotal,external:a.external,arrayBuffers:a.arrayBuffers,rss:a.rss}}catch{}let n={};for(let a of Ft){let o=(a.endMs??performance.now())-a.startMs;n[a.name]=(n[a.name]??0)+o}let i={wallMs:r,cpuUserMs:t.user/1e3,cpuSystemMs:t.system/1e3,peakRssBytes:_e,spans:n,bytes:{...Ce},meta:{...st}};if(qe)clearInterval(qe),qe=void 0;let s=process.env.FAST_CACHE_METRICS_FILE;if(s)Hn(s,`${JSON.stringify(i)}
`,"utf8");Z(`[metrics] wall=${r.toFixed(1)}ms cpu=${(i.cpuUserMs+i.cpuSystemMs).toFixed(1)}ms rss=${Math.round(_e/1048576)}MiB`);for(let[a,o]of Object.entries(n).sort((c,d)=>d[1]-c[1]))Z(`[metrics] ${a}=${o.toFixed(1)}ms`);return i}var Ae,Ft,Ce,st,at,wr,kr,_e,qe;var j=q(()=>{ue();Ae=!!process.env.FAST_CACHE_METRICS_FILE||process.env.FAST_CACHE_METRICS==="1"||process.env.RUNNER_DEBUG==="1",Ft=[],Ce={},st={},at=new Map,wr=performance.now(),kr=process.cpuUsage(),_e=ot()});var _r="1.0",Cr=10737418240,Ar="github.actions.results.api.v1.CacheService",lt="@actions/cache-6.2.0",xr=2,Lr=5e3,Tr="cache write denied:";var oe=()=>{};var fe,Q,ge,Xe,Y;var ce=q(()=>{fe=class fe extends Error{name="ValidationError"};Q=class Q extends Error{name="ReserveCacheError"};ge=class ge extends Q{name="CacheWriteDeniedError"};Xe=class Xe extends Error{name="FinalizeCacheError"};Y=class Y extends Error{name="HttpError";statusCode;constructor(e,t){super(e),this.statusCode=t}}});import{constants as Bt,createGunzip as _a,createGzip as Vn,createZstdCompress as Mr,createZstdDecompress as Ca,zstdCompressSync as Yn}from"node:zlib";import{Transform as Gn}from"node:stream";import{spawn as Jn,spawnSync as qn}from"node:child_process";import{availableParallelism as Or,cpus as jn}from"node:os";function Nr(e,t){if(e==="gzip")return Vn({level:Qn(t)});let r=process.env.FAST_CACHE_ZSTD_WORKERS,n=r!==void 0?Math.max(0,parseInt(r,10)||0):0,i=process.env.FAST_CACHE_ZSTD_JOB_SIZE,s=i!==void 0?Math.max(0,parseInt(i,10)||0):0,a={level:t??3};if(n>0){let o={[Bt.ZSTD_c_nbWorkers]:n};if(s>0)o[Bt.ZSTD_c_jobSize]=s;a.params=o}try{return Mr(a)}catch{return Mr({level:t??3})}}function Xn(){if(process.env.FAST_CACHE_ZSTD_PROCESS==="0")return!1;if(typeof Bun<"u"&&typeof Bun.which==="function")return Bun.which("zstd",{PATH:process.env.PATH??""})!==null;try{return qn("zstd",["--version"],{stdio:"ignore",timeout:5e3}).status===0}catch{return!1}}function It(e){Dt=e&&e.enabled?e:null}function Pt(){let e=process.env.FAST_CACHE_ZSTD_LEVEL;if(e!==void 0){let t=parseInt(e,10);if(Number.isFinite(t))return Math.max(1,Math.min(22,t))}return Dt?.level??3}function Zn(){let e=typeof Or==="function"?Or():jn().length;if(process.platform==="darwin")return"0";return e>=3?String(e-1):"0"}function Rr(e){if(e!=="gzip"&&Xn()){let t=Pt(),r=process.env.FAST_CACHE_ZSTD_THREADS??(Dt?.threads==="all"?"0":Zn()),n=["-q",`-${t}`,`-T${r}`],i=t<=3?"1048576":"0",s=parseInt(process.env.FAST_CACHE_ZSTD_JOB_SIZE??i,10);if(Number.isSafeInteger(s)&&s>0)n.push(`-B${s}`);return new Fr(n)}return Nr(e,e==="gzip"?void 0:Pt())}function Qn(e){if(e===void 0)return 6;return Math.max(0,Math.min(9,e))}function Ut(e){return new Promise((t,r)=>{let n=!1,i=()=>{e.off("drain",a),e.off("error",o)},s=(c)=>{if(n)return;if(n=!0,i(),c)r(c);else t()},a=()=>s(),o=(c)=>s(c);if(e.once("drain",a),e.once("error",o),!e.writableNeedDrain){s();return}queueMicrotask(()=>{if(!e.writableNeedDrain)s()})})}async function*Br(e,t,r){if(t==="gzip"){yield*Le(e,t,r,Rr);return}let n=e[Symbol.asyncIterator](),i=[],s=0,a=!1,o=!1;try{while(s<ei){let d=await n.next();if(d.done){a=!0;break}i.push(d.value),s+=d.value.byteLength}if(a){o=!0;let d=Buffer.concat(i);i.length=0;let u=Yn(d,{params:{[Bt.ZSTD_c_compressionLevel]:Pt()}});if(r?.(d.byteLength),u.byteLength>0)yield u;return}async function*c(){for(let d=0;d<i.length;d++)yield i[d];i.length=0;for(;;){let d=await n.next();if(d.done){o=!0;return}yield d.value}}yield*Le(c(),t,r,Rr)}finally{if(!o)await n.return?.().catch(()=>{return})}}async function*Le(e,t,r,n=Nr){let i=n(t),s=8388608,a=[],o=0,c=!1,d,u,g=!1,m=!1,f;i.on("data",(p)=>{if(a.push(p),o+=p.byteLength,o>=8388608)c=!0;u?.()}),i.on("error",(p)=>{f=p,g=!0,c=!1,d?.(),d=void 0,u?.()}),i.on("end",()=>{if(!m&&!f)f=Error("compression stream ended before the input was fully written");g=!0,c=!1,d?.(),d=void 0,u?.()});let k=0,E=0,T=(async()=>{try{let p=e[Symbol.asyncIterator]();while(!0){let b=performance.now(),F=await p.next();if(k+=performance.now()-b,F.done)break;let S=F.value;r?.(S.byteLength);while(c)await new Promise((M)=>{d=M});let N=performance.now();if(!i.write(S))await Ut(i);E+=performance.now()-N}m=!0,i.end(),l("compressSourceWaitMs",k),l("compressWriteMs",E)}catch(p){i.destroy(p)}})();try{while(!0){while(a.length){let p=a.shift();if(o-=p.byteLength,c&&o<=4194304){c=!1;let b=d;d=void 0,b?.()}yield p}if(g)break;await new Promise((p)=>{u=p})}if(await T,f)throw f}finally{if(c=!1,d?.(),d=void 0,!g)i.destroy();await T.catch(()=>{return})}}var Fr,Dt=null,ei=3145728;var De=q(()=>{oe();j();Fr=class Fr extends Gn{child;childClosed=!1;childExitCode=null;childExitSignal=null;constructor(e){super(),this.child=Jn("zstd",e,{stdio:["pipe","pipe","ignore"]}),this.child.stdout.on("data",(t)=>{if(!this.push(t))this.child.stdout.pause()}),this.child.on("error",(t)=>this.destroy(t)),this.child.on("close",(t,r)=>{this.childClosed=!0,this.childExitCode=t,this.childExitSignal=r}),this.child.stdin.on("error",(t)=>this.destroy(t))}_read(){this.child.stdout?.resume()}_transform(e,t,r){if(this.child.stdin.write(e))r();else this.child.stdin.once("drain",()=>r())}_flush(e){this.child.stdin.end();let t=()=>{if(this.childExitCode===0){e();return}e(Error(this.childExitCode!==null?`zstd exited with code ${this.childExitCode}`:`zstd was terminated by signal ${this.childExitSignal}`))};if(this.childClosed)t();else this.child.once("close",t)}_destroy(e,t){try{this.child.kill("SIGTERM")}catch{}t(e)}}});function ft(e,t,r,n){if(n.length===0)return;e.write(n,t,r,"utf8")}function Te(e,t,r,n){let i=8**(r-1)-1,s=n;if(s<0)s=0;else if(s>i)s=i;if(Number.isSafeInteger(s)){let o=s;for(let c=t+r-2;c>=t;c--)e[c]=48+o%8,o=Math.floor(o/8);e[t+r-1]=0;return}let a=s.toString(8).padStart(r-1,"0");e.write(a,t,r-1,"ascii"),e[t+r-1]=0}function ri(e){let t=0;for(let r=0;r<148;r+=4)t+=e[r]+e[r+1]+e[r+2]+e[r+3];t+=256;for(let r=156;r<X;r+=4)t+=e[r]+e[r+1]+e[r+2]+e[r+3];return t}function ni(e){let t=ri(e);for(let r=153;r>=148;r--)e[r]=48+t%8,t=Math.floor(t/8);e[154]=0,e[155]=32}function Wt(e,t){ft(t,0,100,e.name),Te(t,100,8,e.mode&4095),Te(t,108,8,e.uid),Te(t,116,8,e.gid),Te(t,124,12,e.size),Te(t,136,12,Math.max(0,Math.floor(e.mtime))),t[156]=ii(e.type),ft(t,157,100,e.linkname),t.write("ustar",257,6,"ascii"),t[263]=48,t[264]=48,ft(t,265,32,e.uname),ft(t,297,32,e.gname),Te(t,329,8,e.devmajor),Te(t,337,8,e.devminor),ni(t)}function ht(e){let t=Buffer.alloc(X);return Wt(e,t),t}function ii(e){switch(e){case"file":return 48;case"hardlink":return 49;case"symlink":return 50;case"char":return 51;case"block":return 52;case"dir":return 53;case"fifo":return 54;case"pax":return 120;case"globalPax":return 103;case"longname":return 76;case"longlink":return 75}}function Ie(e,t){let r=Buffer.byteLength(e)+Buffer.byteLength(t)+3;while(!0){let n=Buffer.byteLength(String(r))+Buffer.byteLength(e)+Buffer.byteLength(t)+3;if(n===r)break;r=n}return Buffer.from(`${r} ${e}=${t}
`,"utf8")}function zt(e){return Buffer.byteLength(e.name)>100||Buffer.byteLength(e.linkname)>100||e.size>8589934591||e.mtime<0||e.mtime>8589934591||e.uid>2097151||e.gid>2097151}function ye(e,t={}){if(!zt(e))return{preamble:[],header:ht(e)};let r=[];if(Buffer.byteLength(e.name)>100)r.push(Ie("path",e.name));if(e.linkname.length>0&&Buffer.byteLength(e.linkname)>100)r.push(Ie("linkpath",e.linkname));if(e.size>8589934591)r.push(Ie("size",String(e.size)));if(e.mtime<0||e.mtime>8589934591)r.push(Ie("mtime",String(e.mtime)));if(e.uid>2097151)r.push(Ie("uid",String(e.uid)));if(e.gid>2097151)r.push(Ie("gid",String(e.gid)));if(r.length===0)return{preamble:[],header:ht(e)};let n={...e},i=[];if(r.length>0){let s=Buffer.concat(r),o={name:`PaxHeaders/${(t.paxPrefix??"entry").slice(0,80)}`,mode:420,uid:e.uid,gid:e.gid,size:s.length,mtime:e.mtime,type:"pax",linkname:"",uname:e.uname,gname:e.gname,devmajor:0,devminor:0};i.push(ht(o),s);let c=s.length%X;if(c)i.push(Buffer.alloc(X-c));if(n.name=e.name.slice(0,100),n.linkname=e.linkname.slice(0,100),n.size>8589934591)n.size=0;if(n.mtime<0)n.mtime=0;if(n.uid>2097151)n.uid=0;if(n.gid>2097151)n.gid=0}return{preamble:i,header:ht(n)}}var X=512,we;var Ue=q(()=>{ce();we=Buffer.alloc(X*2)});import{closeSync as zr,constants as Wr,createReadStream as wi,openSync as Hr,readFileSync as ki}from"node:fs";import{open as bi}from"node:fs/promises";import*as We from"node:path";class Kt{depth;items=[];getters=[];putters=[];closed=!1;error;constructor(e){this.depth=e}async push(e){if(this.closed)throw this.error??Error("queue closed");if(this.getters.length>0){this.getters.shift()(e);return}if(this.items.length<this.depth){this.items.push(e);return}await new Promise((t,r)=>{this.putters.push({item:e,resolve:t,reject:r})})}shift(){if(this.items.length>0){let e=this.items.shift(),t=this.putters.shift();if(t)this.items.push(t.item),t.resolve();return Promise.resolve(e)}if(this.closed)return this.error?Promise.reject(this.error):Promise.resolve(void 0);return new Promise((e)=>this.getters.push(e))}close(e){if(this.closed)return;this.closed=!0,this.error=e;for(let t of this.getters.splice(0))t(void 0);for(let t of this.putters.splice(0))t.reject(e??Error("queue closed"))}}function le(e,t){if(We.sep==="/"&&e.startsWith(t)&&e[t.length]==="/")return e.slice(t.length+1);let r=We.relative(t,e),n=r===""?".":r;if(n.startsWith(`..${We.sep}`)||n==="..")n=e;return n.split(We.sep).join("/")}function ee(e){return Math.floor(e.mtimeMs/1e3)}function Vr(e){return(e&Vt)===Ei}function pt(e){return(e&Vt)===vi}function Yr(e){return(e&Vt)===Si}function ze(e,t){let r=-e,n=_i[r]??"EWALK",i=Error(`Cannot access ${t}: ${n} (errno ${r})`);return i.code=n,i.errno=r,i.path=t,i}function Yt(e){let t=Hr(e,Ze);try{return ki(t)}finally{zr(t)}}async function Gr(e){let t=await bi(e,Ze);try{return new Uint8Array(await t.readFile())}finally{await t.close()}}function gt(e){let t=Hr(e,Ze);try{return wi(e,{fd:t,autoClose:!0,highWaterMark:262144})}catch(r){throw zr(t),r}}async function*yt(e,t=262144){let r=Buffer.allocUnsafe(t),n=0;for await(let i of e){if(n===0&&i.byteLength>=t){yield i;continue}let s=0;while(s<i.byteLength){let a=Math.min(i.byteLength-s,t-n);if(r.set(i.subarray(s,s+a),n),n+=a,s+=a,n===t)yield r,r=Buffer.allocUnsafe(t),n=0}}if(n>0)yield r.subarray(0,n)}function wt(){let e=process.env.FAST_CACHE_SYNC_READ;return e===void 0||e==="auto"?process.platform==="linux":e==="1"}var $r=1048576,Kr=64,Vt=61440,Ei=16384,vi=32768,Si=40960,_i,Ze;var Me=q(()=>{_i=process.platform==="darwin"?{2:"ENOENT",12:"ENOMEM",13:"EACCES",20:"ENOTDIR",22:"EINVAL",24:"EMFILE",55:"ENOBUFS",62:"ELOOP",63:"ENAMETOOLONG"}:{2:"ENOENT",12:"ENOMEM",13:"EACCES",20:"ENOTDIR",22:"EINVAL",24:"EMFILE",36:"ENAMETOOLONG",40:"ELOOP",105:"ENOBUFS"};Ze=Wr.O_RDONLY|(Wr.O_NOFOLLOW??0)});var qr=`// Native directory walker for the save path.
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
`;var Jr=()=>{};import{mkdtempSync as Ai,opendirSync as xi,rmSync as Li,writeFileSync as Ti}from"node:fs";import{createRequire as Mi}from"node:module";import{tmpdir as Oi}from"node:os";import{join as Gt}from"node:path";function Ni(){if(typeof Bun>"u")return!1;if(process.env.FAST_CACHE_NATIVE_WALK==="0")return!1;if(process.platform==="linux"&&(process.arch==="x64"||process.arch==="arm64"))return!0;return process.env.FAST_CACHE_NATIVE_WALK==="1"}function Fi(e){if(process.env.FAST_CACHE_NATIVE_WALK==="1")return!0;let t=0,r=[...e];while(r.length>0){let n=r.pop(),i;try{i=xi(n)}catch{continue}try{for(;;){let s=i.readSync();if(!s)break;if(t++,t>Xr)return!0;if(s.isDirectory())r.push(Gt(n,s.name))}}catch{}finally{try{i.closeSync()}catch{}}}return t>Xr}function Qr(e){if(!Ni())return;if(e&&e.length>0&&!Fi(e))return;if(Qe!==void 0)return Qe??void 0;let t;try{let{cc:r}=Ri("bun:ffi");t=Ai(Gt(Oi(),"fast-cache-"));let n=Gt(t,"walk.c");Ti(n,qr,{flag:"wx"});let i=r({source:n,symbols:Bi});return Qe=Pi(i),Qe}catch{Qe=null;return}finally{if(t)Li(t,{recursive:!0,force:!0})}}function Pi(e){return{symbols:{walkOpen:(t,r,n,i)=>{let s=e.symbols.walkOpen(Buffer.from(`${t}\x00`),(r?1:0)|(n?2:0)|(i?4:0));return s},walkWorkspace:(t,r)=>e.symbols.walkWorkspace(t,Buffer.from(`${r}\x00`)),walkNext:e.symbols.walkNext,walkClose:e.symbols.walkClose,walkCounter:(t,r)=>Number(e.symbols.walkCounter(t,r))}}}function Jt(e,t){let r=[],n=new DataView(e.buffer,e.byteOffset,t),i=0;while(i+jr<=t){let s=n.getUint8(i),a=n.getUint8(i+2),o=n.getUint32(i+4,!0),c=n.getUint32(i+8,!0),d=n.getUint32(i+12,!0),u=n.getUint32(i+16,!0),g=n.getUint32(i+20,!0),m=n.getUint32(i+24,!0),f=n.getUint32(i+32,!0)*4294967296+n.getUint32(i+28,!0),k=n.getUint32(i+40,!0)*4294967296+n.getUint32(i+36,!0),E=n.getUint32(i+48,!0)*4294967296+n.getUint32(i+44,!0),T=n.getInt32(i+56,!0)*4294967296+n.getUint32(i+52,!0),p=i+jr,b=p+o+1,F=b+m+1;if(F>t)throw Error("Truncated native walk record");let S=e.toString("utf8",p,p+o),N=m?e.toString("utf8",b,b+m):"";r.push({path:S,kind:Di(s),mode:c,uid:d,gid:u,nlink:g,size:f,ino:k,dev:E,mtime:T,linkname:N,reason:a,errno:s===255?c:0}),i=F}return r}function Di(e){switch(e){case 0:return"dir";case 1:return"file";case 2:return"symlink";case 3:return"other";case 255:return"error";default:throw Error(`Unknown native walk record kind ${e}`)}}var Ri,jr=64,Zr,Qe,Xr=2048,Bi;var en=q(()=>{Jr();Ri=Mi(import.meta.url),Zr={getdentsNs:0,statNs:1,sortNs:2,pathNs:3,openNs:4,readlinkNs:5,getdentsCalls:6,statCalls:7,openCalls:8,closeCalls:9,readlinkCalls:10,records:11,readNs:12,readWaitNs:13,readCalls:14,readBytes:15,encodeNs:16,summaryEntries:17,summaryFiles:18,summaryDirs:19,summarySymlinks:20,summaryHardlinks:21,summaryBytes:22,fstatNs:23,fstatCalls:24,pax:25,paxBytes:26};Bi={walkOpen:{args:["ptr","i32"],returns:"i32"},walkWorkspace:{args:["i32","ptr"],returns:"void"},walkNext:{args:["i32","ptr","i32"],returns:"i32"},walkClose:{args:["i32"],returns:"void"},walkCounter:{args:["i32","i32"],returns:"u64"}}});import{closeSync as Ii,lstatSync as tn,openSync as Ui,readdirSync as Wi,readlinkSync as zi,readSync as Hi}from"node:fs";import*as ke from"node:path";async function*be(e){let{workspace:t,roots:r,signal:n}=e,i=new Set,s=new Set,a=new Map,o={entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0},c=Math.max(0,parseInt(process.env.FAST_CACHE_GC_EVERY??"0",10)),d=0,u=te(),g=0,m=0,f=Math.max(0,parseInt(process.env.FAST_CACHE_SAVE_GC??"0",10))*1024*1024,k=0;function E(v){if(f<=0)return;if(k+=v,k>=f)k=0,globalThis.Bun?.gc?.(!0)}let T=262144,p=Buffer.alloc(T),b=0;function F(){let v=p.subarray(0,b);return E(v.length),p=Buffer.alloc(T),b=0,v}function*S(v){let y=ye(v,{paxPrefix:ke.basename(v.name)||"entry"});for(let h of[...y.preamble,y.header]){if(b&&b+h.length>T)yield F();if(h.length>T)yield h;else p.set(h,b),b+=h.length}}let N;function*M(v){if(!e.reemitParentDirs)return;let y=ke.dirname(v);if(y===N)return;N=y;let h;try{h=tn(y)}catch{return}if(!h.isDirectory())return;let _=le(y,t),x={name:_.endsWith("/")?_:`${_}/`,mode:h.mode&4095,uid:h.uid,gid:h.gid,size:0,mtime:ee(h),type:"dir",linkname:"",uname:"",gname:"",devmajor:0,devminor:0};o.entries++,o.directories++,e.onEntry?.(x),yield*S(x)}async function*O(v,y){let h=gt(v),_=h[Symbol.asyncIterator](),x=y;for(;;){let R=u?performance.now():0,w=await _.next();if(u)m+=performance.now()-R;if(w.done)break;let C=w.value;n?.throwIfAborted();let L=Math.min(C.length,x);if(L>0)x-=L,yield L===C.length?C:C.subarray(0,L);if(x<=0)break}if(h.destroy?.(),await h.cancel?.().catch(()=>{return}),x>0){let R=Buffer.alloc(Math.min(x,1048576));while(x>0){let w=Math.min(x,R.length);x-=w,yield R.subarray(0,w)}}}let z=r.length>1&&!e.disjointRoots,D=[],U,P=0;function H(v,y){if(D.length=0,U=void 0,P=0,e.linkedFilesOnly&&!pt(y.mode))throw Error(`Hardlinked file changed type during save: ${v}`);if(e.deferLinkedPath&&y.nlink>1&&pt(y.mode))return e.deferLinkedPath(v),!1;let h=le(v,t);if(z){if(i.has(h))return!1;i.add(h)}if(Vr(y.mode)){let w={name:h.endsWith("/")?h:`${h}/`,mode:y.mode&4095,uid:y.uid,gid:y.gid,size:0,mtime:y.mtime,type:"dir",linkname:"",uname:"",gname:"",devmajor:0,devminor:0};o.entries++,o.directories++,e.onEntry?.(w);for(let C of S(w))D.push(C);return!0}if(Yr(y.mode)){let w={name:h,mode:511,uid:y.uid,gid:y.gid,size:0,mtime:y.mtime,type:"symlink",linkname:y.linkname??zi(v),uname:"",gname:"",devmajor:0,devminor:0};o.entries++,o.symlinks++,e.onEntry?.(w);for(let C of S(w))D.push(C);return!1}if(!pt(y.mode))return!1;if(y.nlink>1){let w=`${y.dev}:${y.ino}`,C=a.get(w);if(C!==void 0&&C!==h){let L={name:h,mode:y.mode&4095,uid:y.uid,gid:y.gid,size:0,mtime:y.mtime,type:"hardlink",linkname:C,uname:"",gname:"",devmajor:0,devminor:0};for(let K of M(v))D.push(K);o.entries++,o.hardlinks++,e.onEntry?.(L);for(let K of S(L))D.push(K);return!1}a.set(w,h)}let _=y.size,x={name:h,mode:y.mode&4095,uid:y.uid,gid:y.gid,size:_,mtime:y.mtime,type:"file",linkname:"",uname:"",gname:"",devmajor:0,devminor:0};for(let w of M(v))D.push(w);o.entries++,o.files++,e.onEntry?.(x),e.onFileBytes?.(_),o.uncompressedBytes+=_;let R=Math.ceil(_/X)*X;if(!zt(x)){if(b+X>T)D.push(F());Wt(x,p.subarray(b,b+X)),b+=X}else for(let w of S(x))D.push(w);if(R<=T){if(b+R>T)D.push(F());if(_){let w=u?performance.now():0,C=Ui(v,Ze);try{let L=0;while(L<_){let K=Hi(C,p,b+L,_-L,null);if(!K)break;L+=K}}finally{Ii(C)}if(u)g+=performance.now()-w}b+=R}else{if(b)D.push(F());U=O(v,_),P=R-_}if(c>0&&++d%c===0){let w=globalThis.Bun;if(typeof w?.gc==="function")w.gc(!0)}return!1}let J=performance.now(),A=Qr(r);l("nativeWalk",A!==void 0);let B=0,me=0,I={},ve=Object.entries(Zr);if(A&&$i(e)){l("nativeWalkEncode",!0);let v=()=>Buffer.allocUnsafe(1048576),y={},h={},_={};for(let w of[...r].sort()){if(n?.throwIfAborted(),z){if(s.has(w))continue;s.add(w)}let C=A.symbols.walkOpen(w,u,!0,e.deferLinkedPath!==void 0);if(C<0){if(C===-2||C===-20)continue;throw ze(C,w)}A.symbols.walkWorkspace(C,t);try{for(;;){let L=v(),K=A.symbols.walkNext(C,L,L.length);if(K===0)break;if(K<0)throw ze(K,w);E(K);let V=0;while(V+8<=K){let nt=L[V],Ne=L.readUInt32LE(V+4),Fe=V+8;if(Fe+Ne>K)throw Error("Truncated native encode segment");if(nt===0){if(Ne)yield L.subarray(Fe,Fe+Ne)}else for(let it of Jt(L.subarray(Fe,Fe+Ne),Ne)){let Be=it.reason,In=u?performance.now():0;H(it.path,it);for(let xt of D)yield xt;if(U){for await(let xt of U)yield xt;if(P)yield Buffer.alloc(P)}if(b)yield F();if(y[Be]=(y[Be]??0)+1,h[Be]=(h[Be]??0)+it.size,u)_[Be]=(_[Be]??0)+performance.now()-In}V=Fe+Ne}}}finally{for(let[L,K]of ve){let V=A.symbols.walkCounter(C,K);I[L]=(I[L]??0)+V}A.symbols.walkClose(C)}}let x=I.summaryBytes??0;if(x)e.onFileBytes?.(x);o.entries+=I.summaryEntries??0,o.files+=I.summaryFiles??0,o.directories+=I.summaryDirs??0,o.symlinks+=I.summarySymlinks??0,o.hardlinks+=I.summaryHardlinks??0,o.uncompressedBytes+=x;let R=["none","error","type","hardlink","meta","fd"];for(let[w,C]of Object.entries(y)){let L=R[Number(w)]??`reason${w}`;l(`fallback.${L}.count`,C),l(`fallback.${L}.bytes`,h[Number(w)]??0),l(`fallback.${L}.ms`,_[Number(w)]??0)}}else if(A){let v=Buffer.allocUnsafe(262144);for(let y of[...r].sort()){if(n?.throwIfAborted(),z){if(s.has(y))continue;s.add(y)}let h=A.symbols.walkOpen(y,u);if(h<0){if(h===-2||h===-20)continue;throw ze(h,y)}try{for(;;){let _=u?performance.now():0,x=A.symbols.walkNext(h,v,v.length);if(u)B+=performance.now()-_;if(x===0)break;if(x<0)throw ze(x,y);let R=u?performance.now():0,w=Jt(v,x);if(u)me+=performance.now()-R;for(let C of w){if(n?.throwIfAborted(),C.kind==="error")throw ze(-C.errno,C.path);H(C.path,C);for(let L of D)yield L;if(U){if(yield*U,P)yield Buffer.alloc(P)}}}}finally{if(u)for(let[_,x]of ve)I[_]=(I[_]??0)+A.symbols.walkCounter(h,x);A.symbols.walkClose(h)}}}else{let v=[...r].sort().reverse();while(v.length>0){n?.throwIfAborted();let y=v.pop();if(z){if(s.has(y))continue;s.add(y)}let h;try{h=tn(y)}catch(R){let w=R.code;if(w==="ENOENT"||w==="ENOTDIR")continue;throw R}let _=H(y,{mode:h.mode,size:h.size,uid:h.uid,gid:h.gid,mtime:ee(h),nlink:h.nlink,ino:h.ino,dev:h.dev});for(let R of D)yield R;if(U){if(yield*U,P)yield Buffer.alloc(P)}if(!_)continue;let x;try{x=Wi(y)}catch(R){let w=R.code;if(w==="ENOENT"||w==="ENOTDIR"||w==="EACCES")continue;throw R}x.sort();for(let R=x.length-1;R>=0;R--)v.push(ke.sep==="/"&&y!=="/"?`${y}/${x[R]}`:ke.join(y,x[R]))}}if(u){l("nativeWalkFfiMs",B),l("nativeWalkDecodeMs",me),l("saveReadMs",g),l("saveLargeReadMs",m);for(let[v,y]of Object.entries(I))l(`nativeWalk.${v}`,y)}if(b)yield p.subarray(0,b);if(e.emitEnd!==!1)yield we;if(te())l("iterativeWalkMs",performance.now()-J);e.onStats?.(o)}function $i(e){return process.env.FAST_CACHE_NATIVE_ENCODE!=="0"&&!e.onEntry&&!e.linkedFilesOnly&&(!e.deferLinkedPath||e.disjointRoots===!0)&&!e.reemitParentDirs&&(e.roots.length===1||e.disjointRoots===!0)}var et=q(()=>{j();en();Ue();Me()});import{lstatSync as Ki,readdirSync as Vi,readlinkSync as Yi}from"node:fs";import*as He from"node:path";async function*Gi(e){let{workspace:t,roots:r,signal:n}=e,i=new Kt(Math.max(1,parseInt(process.env.FAST_CACHE_PREFETCH??String(Kr),10))),s={entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0},a=Math.max(0,parseInt(process.env.FAST_CACHE_GC_EVERY??"0",10)),o=wt(),c=te();if(o){yield*be(e);return}let d=0,u=performance.now(),g=0,m=(async()=>{let p=new Set,b=new Set,F=new Map,S=async(N)=>{n?.throwIfAborted();let M=He.resolve(N);if(b.has(M))return;b.add(M);let O;try{O=Ki(M)}catch(P){let H=P.code;if(H==="ENOENT"||H==="ENOTDIR")return;throw P}if(e.linkedFilesOnly&&!O.isFile())throw Error(`Hardlinked file changed type during save: ${M}`);if(e.deferLinkedPath&&O.nlink>1&&O.isFile()){e.deferLinkedPath(M);return}let z=le(M,t);if(p.has(z))return;if(p.add(z),O.isDirectory()){let H={name:z.endsWith("/")?z:`${z}/`,mode:O.mode&4095,uid:O.uid,gid:O.gid,size:0,mtime:ee(O),type:"dir",linkname:"",uname:"",gname:"",devmajor:0,devminor:0};s.entries++,s.directories++,e.onEntry?.(H),await i.push(H);let J;try{J=Vi(M)}catch(A){let B=A.code;if(B==="ENOENT"||B==="ENOTDIR"||B==="EACCES")return;throw A}J.sort();for(let A of J)await S(He.join(M,A));return}if(O.isSymbolicLink()){let P=Yi(M),H={name:z,mode:511,uid:O.uid,gid:O.gid,size:0,mtime:ee(O),type:"symlink",linkname:P,uname:"",gname:"",devmajor:0,devminor:0};s.entries++,s.symlinks++,e.onEntry?.(H),await i.push(H);return}if(!O.isFile())return;if(O.nlink>1){let P=`${O.dev}:${O.ino}`,H=F.get(P);if(H!==void 0){let J={name:z,mode:O.mode&4095,uid:O.uid,gid:O.gid,size:0,mtime:ee(O),type:"hardlink",linkname:H,uname:"",gname:"",devmajor:0,devminor:0};s.entries++,s.hardlinks++,e.onEntry?.(J),await i.push(J);return}F.set(P,z)}let D=O.size,U={name:z,mode:O.mode&4095,uid:O.uid,gid:O.gid,size:D,mtime:ee(O),type:"file",linkname:"",uname:"",gname:"",devmajor:0,devminor:0,absolute:M};if(D<=$r)if(o)if(c){let P=performance.now();U.data=Yt(M),g+=performance.now()-P}else U.data=Yt(M);else U.prefetch=Gr(M),U.prefetch.catch(()=>{return});s.entries++,s.files++,e.onEntry?.(U),await i.push(U)};try{let N=[...r].sort();for(let M of N)await S(M);i.close(),l("producerMs",performance.now()-u),l("producerReadMs",g)}catch(N){throw i.close(N),N}})();function*f(p){let b=ye(p,{paxPrefix:He.basename(p.name)||"entry"});for(let F of b.preamble)yield F;yield b.header}let k=async function*(p,b){if(b===0)return;let F=gt(p),S=b;for await(let N of F){n?.throwIfAborted();let M=N,O=Math.min(M.length,S);if(O>0)S-=O,yield O===M.length?M:M.subarray(0,O);if(S<=0)break}if(F.destroy?.(),await F.cancel?.().catch(()=>{return}),S>0){let N=Buffer.alloc(Math.min(S,1048576));while(S>0){let M=Math.min(S,N.length);S-=M,yield N.subarray(0,M)}}},E=0,T=performance.now();try{while(!0){let p=await i.shift();if(!p)break;n?.throwIfAborted();for(let S of f(p))yield S;if(p.type!=="file")continue;e.onFileBytes?.(p.size),s.uncompressedBytes+=p.size;let b=0;if(p.data){let S=p.data,N=Math.min(S.byteLength,p.size);if(N>0)b=N,yield N===S.byteLength?S:S.subarray(0,N)}else if(p.prefetch){let S=c?performance.now():0,N=await p.prefetch;if(c)E+=performance.now()-S;let M=Math.min(N.byteLength,p.size);if(M>0)b=M,yield M===N.byteLength?N:N.subarray(0,M)}else if(p.absolute)for await(let S of k(p.absolute,p.size))b+=S.byteLength,yield S;if(b<p.size){let S=p.size-b,N=Buffer.alloc(Math.min(S,1048576));while(S>0){let M=Math.min(S,N.length);S-=M,yield N.subarray(0,M)}}let F=p.size%X;if(F!==0)yield Buffer.alloc(X-F);if(a>0&&++d%a===0){let S=globalThis.Bun;if(typeof S?.gc==="function")S.gc(!0)}}if(e.emitEnd!==!1)yield we;l("consumerMs",performance.now()-T),l("consumerReadMs",E),e.onStats?.(s)}finally{i.close(),await m.catch(()=>{return})}}async function*qt(e){yield*yt(Gi(e))}var jt=q(()=>{j();Ue();et();Me()});import{opendirSync as Ji}from"node:fs";import*as rn from"node:path";function qi(e,t){let r=0,n=[...e];while(n.length>0){let i=n.pop(),s;try{s=Ji(i)}catch{continue}try{for(;;){let a=s.readSync();if(!a)break;if(r++,r>t)return!1;if(a.isDirectory())n.push(rn.join(i,a.name))}}catch{}finally{try{s.closeSync()}catch{}}}return!0}function Oe(e){if(e.linkedFilesOnly||e.reemitParentDirs)return be(e);if(!wt()&&process.platform==="darwin"&&(process.env.FAST_CACHE_SYNC_READ===void 0||process.env.FAST_CACHE_SYNC_READ==="auto")&&qi(e.roots,1024))return be(e);return qt(e)}var kt=q(()=>{Me();et();jt()});import{createReadStream as ji,lstatSync as Xi,mkdtempSync as Zi,readFileSync as Qi,readdirSync as es,rmSync as nn}from"node:fs";import{lstat as ts,readdir as rs}from"node:fs/promises";import{spawn as ns}from"node:child_process";import{cpus as is,tmpdir as ss}from"node:os";import*as Ee from"node:path";function bt(e,t,r){return be({workspace:e.workspace,roots:t,signal:e.signal,disjointRoots:!0,linkedFilesOnly:!0,reemitParentDirs:!0,emitEnd:!1,onEntry:e.onEntry,onStats:(n)=>tt(r,n)})}function as(){return{entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0}}function Et(e){try{let t=JSON.parse(Qi(e,"utf8"));if(!Array.isArray(t.linkedPaths)||!t.stats)throw Error("Invalid fragment sidecar");return t}catch(t){throw Error(`Cannot read fragment metadata: ${e}`,{cause:t})}}function tt(e,t){e.entries+=t.entries,e.files+=t.files,e.directories+=t.directories,e.symlinks+=t.symlinks,e.hardlinks+=t.hardlinks,e.uncompressedBytes+=t.uncompressedBytes}async function ds(e){let t=Array(e.length).fill(0),r=0,n=async()=>{while(r<e.length){let i=r++;t[i]=await ls(e[i])}};return await Promise.all(Array.from({length:Math.min(cs,e.length)},n)),t}async function ls(e){let t=0,r=[e];while(r.length>0){let n=r.splice(Math.max(0,r.length-os)),i=await Promise.all(n.map(async(s)=>{try{let a=await ts(s);if(a.isDirectory())try{return{current:s,children:await rs(s)}}catch{return}if(a.isFile())t+=a.size}catch{}return}));for(let s of i){if(!s)continue;for(let a of s.children)r.push(Ee.join(s.current,a))}}return t}function us(e,t,r,n){let i=[],s=0;for(let a=0;a<r;a++){let o=r-a;if(o===1){i.push(e.slice(s));break}let c=0;for(let k=s;k<e.length;k++)c+=t[k]??0;let d=c/o,u=a===0&&n>0?d*Math.min(1,n):d,g=[],m=0,f=e.length-(o-1);while(s<f)if(g.push(e[s]),m+=t[s]??0,s++,m>=u)break;i.push(g)}return i}async function $e(e){let t=e.roots[0];if(process.env.FAST_CACHE_FRAGMENT_READY!=="1")return null;if(process.env.FAST_CACHE_PARALLEL_SAVE==="0")return null;if(!t||process.platform!=="linux"&&process.platform!=="darwin"||e.roots.length!==1)return null;let r;try{r=Xi(t)}catch{return null}if(!r.isDirectory())return null;let n=es(t).sort(),i=Math.max(2,parseInt(process.env.FAST_CACHE_PARALLEL_MIN_CHILDREN??"64",10));if(n.length<i)return null;let s=parseInt(process.env.FAST_CACHE_PARALLEL_WORKERS??"0",10),a=Math.min(s>0?s:Math.min(4,Math.max(1,is().length-1)),n.length);if(a<2)return null;let o=n.map((m)=>Ee.join(t,m)),c=Math.max(0,parseFloat(process.env.FAST_CACHE_FIRST_FRAME_FRACTION??"0.5")||0),d=process.env.FAST_CACHE_PARALLEL_BALANCE!=="0",u,g=[];if(d){let m=performance.now(),f=await ds(o);l("parallelEstimateMs",Math.round((performance.now()-m)*10)/10),u=us(o,f,a,c);let k=new Map;o.forEach((E,T)=>k.set(E,f[T])),g=u.map((E)=>E.reduce((T,p)=>T+(k.get(p)??0),0))}else{let m=Math.ceil(n.length/a);u=[];for(let f=0;f<n.length;f+=m)u.push(o.slice(f,f+m))}return{root:t,rootStat:r,children:n,groups:u,estimatedBytes:g}}async function*Xt(e,t){let r=t===void 0?await $e(e):t;if(!r){yield*Oe(e);return}let{root:n,rootStat:i,groups:s}=r,a=Zi(Ee.join(ss(),"fast-cache-frag-")),o=process.env.FAST_CACHE_FRAGMENT_SCRIPT||"",c=o?[o,"--write-fragment"]:["--write-fragment"],d=s.map((u,g)=>{let m=Ee.join(a,`${g}.tar`),f=Ee.join(a,`${g}.hardlinks.json`),k=ns(process.execPath,[...c,m,e.workspace,...u],{env:{...process.env,FAST_CACHE_DEFERRED_HARDLINKS:f},stdio:["ignore","ignore","pipe"]}),E=[];k.stderr?.on("data",(p)=>E.push(p));let T=new Promise((p,b)=>{k.on("error",b),k.on("exit",(F)=>p(F??1))});return{child:k,output:m,sidecar:f,exited:T,stderr:E}});try{let u=le(n,e.workspace),g={name:u.endsWith("/")?u:`${u}/`,mode:i.mode&4095,uid:i.uid,gid:i.gid,size:0,mtime:ee(i),type:"dir",linkname:"",uname:"",gname:"",devmajor:0,devminor:0},m=ye(g,{paxPrefix:Ee.basename(g.name)||"entry"});for(let E of m.preamble)yield E;yield m.header;for(let E of d){let T=await E.exited;if(T!==0)throw Error(`Save fragment failed (${T}): ${Buffer.concat(E.stderr).toString("utf8").slice(-2e3)}`);let p=ji(E.output);for await(let b of p)yield b;nn(E.output,{force:!0})}let f=[],k=as();for(let E of d){let T=Et(E.sidecar);tt(k,T.stats);for(let p of T.linkedPaths)f.push(p)}if(f.length)yield*bt(e,f,k);if(k.entries++,k.directories+=1,e.emitEnd!==!1)yield we;l("parallelFragments",s.length),l("deferredHardlinks",k.hardlinks),e.onStats?.(k)}finally{for(let u of d)if(u.child.exitCode===null)u.child.kill("SIGKILL");nn(a,{recursive:!0,force:!0})}}var os=64,cs=8;var Zt=q(()=>{j();Ue();et();kt();Me()});function sn(e,t){if((process.platform==="linux"||process.platform==="darwin")&&e.roots.length===1&&process.env.FAST_CACHE_PARALLEL_SAVE!=="0")return yt(Xt(e,t));return Oe(e)}var vt=q(()=>{Me();Zt();kt();Me();et();jt();kt();Zt()});import{createWriteStream as la,writeFileSync as ua}from"node:fs";async function Pn(e,t,r){let n=performance.now(),i=process.cpuUsage(),s=la(e,{highWaterMark:1048576}),a=process.env.FAST_CACHE_DEFERRED_HARDLINKS,o=[],c,d={workspace:t,roots:r,disjointRoots:!0,deferLinkedPath:a?(f)=>o.push(f):void 0,emitEnd:!1,onStats:(f)=>{c=f}},u=process.env.FAST_CACHE_FRAGMENT_COMPRESSION,g=Oe(d),m=u==="zstd"||u==="gzip"?Le(g,u==="gzip"?"gzip":"zstd-without-long"):g;try{for await(let f of m)if(!s.write(f))await new Promise((k,E)=>{s.once("drain",k),s.once("error",E)})}finally{await new Promise((f,k)=>s.end((E)=>E?k(E):f()))}if(a){let f=process.cpuUsage(i);ua(a,JSON.stringify({linkedPaths:o,cpuUserMs:f.user/1e3,cpuSystemMs:f.system/1e3,wallMs:performance.now()-n,stats:c??{entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0}}))}}var Dn=q(()=>{vt();De();oe()});var Ge={timeOriginMs:performance.timeOrigin,firstModulePerfMs:performance.now(),firstModuleEpochMs:performance.timeOrigin+performance.now()};function Lt(e){let t=process.env[e];if(t===void 0||t==="")return;let r=Number(t);return Number.isFinite(r)&&r>0?r:void 0}function Se(e){return Math.round(e*10)/10}function lr(e,t){let r=Lt("FAST_CACHE_SPAWN_EPOCH_MS"),n=Lt("FAST_CACHE_BOOTSTRAP_LOADED_MS"),i=Lt("FAST_CACHE_BOOTSTRAP_HANDOFF_MS"),s=r??Ge.timeOriginMs,a=Ge.timeOriginMs+t,o={};if(n!==void 0)o.startupSpawnToBootstrapLoadedMs=Se(n-s),o.startupBootstrapLoadedToHandoffMs=i!==void 0?Se(i-n):0;else o.startupSpawnToBootstrapLoadedMs=0,o.startupBootstrapLoadedToHandoffMs=0;if(i!==void 0)o.startupHandoffToRuntimeMs=Se(Ge.timeOriginMs-i);else o.startupHandoffToRuntimeMs=0;return o.startupRuntimeToFirstModuleMs=Se(Ge.firstModulePerfMs),o.startupFirstModuleToEntryMs=Se(e-Ge.firstModulePerfMs),o.startupEntryToMetricsBeginMs=Se(t-e),o.startupSpawnToMetricsBeginMs=Se(a-s),o}var Tt=globalThis.fetch;if(process.platform!=="win32"&&process.env.FAST_CACHE_PRECONNECT!=="0"&&Tt&&typeof Tt.preconnect==="function")for(let e of["ACTIONS_RESULTS_URL","ACTIONS_CACHE_URL"]){let t=process.env[e];if(!t)continue;try{let r=Tt.preconnect(t);if(r&&typeof r.catch==="function")r.catch(()=>{return})}catch{}}ue();j();ue();j();function $n(){let e=process.env.GITHUB_SERVER_URL;if(!e)return!1;let t=new URL(e).hostname.toLowerCase();return t!=="github.com"&&![".ghe.com",".localhost"].some((r)=>t.endsWith(r))}function je(){if($n())return"v1";return process.env.ACTIONS_CACHE_SERVICE_V2?"v2":"v1"}function ct(){if(je()==="v2")return process.env.ACTIONS_RESULTS_URL||"";return process.env.ACTIONS_CACHE_URL||process.env.ACTIONS_RESULTS_URL||""}function vr(){if(je()==="v2")return!!process.env.ACTIONS_RESULTS_URL;return!!process.env.ACTIONS_CACHE_URL}var Kn=["none","read","write","write-only"];function dt(){return(process.env.ACTIONS_CACHE_MODE||"").trim().toLowerCase()}function Sr(e=dt()){if(!Kn.includes(e))return!0;return e==="write"||e==="write-only"}function xe(){let e=process.env.ACTIONS_RUNTIME_TOKEN;if(!e)throw Error("Unable to get the ACTIONS_RUNTIME_TOKEN env variable");return e}ue();oe();ce();j();De();import{chmodSync as Qa,closeSync as eo,constants as ai,fchmodSync as to,futimesSync as ro,lstatSync as no,mkdirSync as io,openSync as so,realpathSync as ao,unlinkSync as oo,utimesSync as co,writeSync as lo,writevSync as uo}from"node:fs";ce();j();Ue();import{createRequire as si}from"node:module";var Ha=si(import.meta.url);var po=Promise.resolve();var go=ai.O_NOFOLLOW??0;ce();import{readdir as oi,realpath as ci,stat as Pr}from"node:fs/promises";import*as $t from"node:os";import*as W from"node:path";var di=/[*?[]/;function mt(){let e=process.env.GITHUB_WORKSPACE;return e?W.resolve(e):process.cwd()}function li(e){if(e==="~")return $t.homedir();if(e.startsWith("~/")||e.startsWith("~\\"))return W.join($t.homedir(),e.slice(2));return e}function ui(e){let t=e.trim();if(!t)return t;t=li(t);let r=t.split(/[\\/]+/);for(let n=0;n<r.length;n++){if(r[n]==="..")throw new fe(`Invalid pattern '${e}'. Relative pathing '.' and '..' is not allowed.`);if(r[n]==="."&&n!==0)throw new fe(`Invalid pattern '${e}'. Relative pathing '.' and '..' is not allowed.`)}return t}function fi(e){let t=e.trim(),r=!1;while(t.startsWith("!"))r=!r,t=t.slice(1).trim();return{negate:r,value:t}}function hi(e,t){return W.isAbsolute(e)?W.normalize(e):W.resolve(t,e)}function mi(e){return di.test(e)}function pi(e){let t=e.replace(/\\/g,"/"),r="";for(let n=0;n<t.length;n++){let i=t[n];if(i==="*")if(t[n+1]==="*")if(n++,t[n+1]==="/")n++,r+="(?:.*/)?";else r+=".*";else r+="[^/]*";else if(i==="?")r+="[^/]";else if(i==="["){let s=n+1;if(t[s]==="!"||t[s]==="^")s++;if(t[s]==="]")s++;while(s<t.length&&t[s]!=="]")s++;if(s>=t.length)r+="\\[";else{let a=t.slice(n+1,s);if(a.startsWith("!"))a=`^${a.slice(1)}`;r+=`[${a}]`,n=s}}else if("\\^$+.|(){}".includes(i))r+=`\\${i}`;else r+=i}return new RegExp(`^${r}$`)}function Dr(e,t){let r=e.replace(/\\/g,"/"),n=t.replace(/\\/g,"/"),i=globalThis.Bun;if(i?.Glob)try{return new i.Glob(r).match(n)}catch{}return pi(r).test(n)}async function gi(e,t){let r=globalThis.Bun;if(!r?.Glob)return yi(e,t);let n=[],i=new r.Glob(e);for await(let s of i.scan({cwd:t,dot:!0,onlyFiles:!1,followSymlinks:!1,absolute:!1}))n.push(s);return n}async function Ir(e,t,r,n,i){i?.throwIfAborted();let s;try{s=await ci(e)}catch{s=e}if(n.has(s))return;n.add(s);let a;try{a=await oi(e,{withFileTypes:!0})}catch{return}for(let o of a){let c=W.join(e,o.name),d=W.relative(e,c).split(W.sep).join("/");if(Dr(t,d))r.push(c);if(o.isDirectory())await Ir(c,t,r,n,i)}}async function yi(e,t){let r=[];return await Ir(t,e.split(W.sep).join("/"),r,new Set),r}async function Ht(e){try{return await Pr(e),!0}catch{return!1}}async function Ur(e,t=mt(),r){let n=[],i=[];for(let c of e){if(!c)continue;let d=c.trim();if(!d||d.startsWith("#"))continue;let{negate:u,value:g}=fi(d);if(!g)continue;let m=ui(g),f=hi(m,t);if(u)i.push(f);else n.push(f)}let s=new Set;for(let c of n){r?.throwIfAborted();let d=W.parse(c),g=c.slice(d.root.length).split(W.sep).filter(Boolean),m=0;for(let p of g){if(mi(p))break;m++}let f=m>0?W.join(d.root,...g.slice(0,m)):d.root;if(m===g.length){if(await Ht(f))s.add(f);continue}let k=g.slice(m).join("/")||"**",E;try{E=await Pr(f)}catch{continue}if(!E.isDirectory())continue;let T=await gi(k,f);for(let p of T){let b=W.resolve(f,p);if(await Ht(b))s.add(b)}if(/(^|\/)\*\*$/.test(k)&&await Ht(f))s.add(f)}let a=[];for(let c of[...s].sort()){let d=!1;for(let u of i)if(Dr(u,c)){d=!0;break}if(!d)a.push(c)}let o=a.map((c)=>{let d=W.relative(t,c);return d===""?".":d.split(W.sep).join("/")});return{roots:a,names:o,workspace:t}}oe();j();De();Ue();vt();import{createReadStream as an,createWriteStream as fs,mkdtempSync as hs,rmSync as on,statSync as St}from"node:fs";import{pipeline as ms}from"node:stream/promises";import{spawn as ps}from"node:child_process";import*as Re from"node:path";import{tmpdir as gs}from"node:os";function ys(){return{entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0}}function ws(e){let t=Buffer.allocUnsafe(8+e.byteLength);return t.writeUInt32LE(407710288,0),t.writeUInt32LE(e.byteLength,4),Buffer.from(e).copy(t,8),t}function Ke(e){return ws(Buffer.from(JSON.stringify(e),"utf8"))}var Qt=new Uint8Array([81,42,77,24,0,0,0,0]);async function cn(e,t){async function*r(){yield*e}let n=[];for await(let i of Le(r(),t))n.push(Buffer.from(i));return Buffer.concat(n)}function ks(e,t){let r=le(t.root,e.workspace);return{name:r.endsWith("/")?r:`${r}/`,mode:t.rootStat.mode&4095,uid:t.rootStat.uid,gid:t.rootStat.gid,size:0,mtime:ee(t.rootStat),type:"dir",linkname:"",uname:"",gname:"",devmajor:0,devminor:0}}function bs(e){let t=ye(e,{paxPrefix:Re.basename(e.name)||"entry"});return[...t.preamble,t.header]}async function dn(e,t,r){if(t==="gzip")return;let n=r===void 0?await $e(e):r;if(!n)return;return Es(e,n)}async function*Es(e,t){let r=ks(e,t),n=hs(Re.join(gs(),"fast-cache-frame-")),i=process.env.FAST_CACHE_FRAGMENT_SCRIPT||"",s=i?[i,"--write-fragment"]:["--write-fragment"],a=t.groups.map((A,B)=>({index:B,group:A,output:Re.join(n,`${B}.zst`),sidecar:Re.join(n,`${B}.json`),stderr:[],settledBytes:0,readBytes:0,removed:!1,started:!1})),o=ys(),c=[],d=0,u=0,g=0,m=4194304,f=0,k=0,E=0,T=0,p=0,b=0,F=0,S=0,N=0,M=[];function O(){if(!te())return;let A=0;for(let B of a){if(B.removed)continue;try{A+=St(B.output).size}catch{}}if(T++,A<=E)return;E=A;try{let B=process.memoryUsage();p=B.heapUsed,b=B.arrayBuffers,F=B.external,S=B.rss}catch{}}let z=Math.max(1,Math.min(a.length,parseInt(process.env.FAST_CACHE_FRAGMENT_CONCURRENCY??"0",10)||a.length)),D=0,U=0,P=0,H=!1;function J(){while(!H&&P<a.length&&D<z){let A=a[P++];if(A.started=!0,D++,D>U)U=D;let B=ps(process.execPath,[...s,A.output,e.workspace,...A.group],{env:{...process.env,FAST_CACHE_FRAGMENT_COMPRESSION:"zstd",FAST_CACHE_ZSTD_WORKERS:"0",FAST_CACHE_DEFERRED_HARDLINKS:A.sidecar},stdio:["ignore","ignore","pipe"]});A.child=B,B.stderr?.on("data",(I)=>A.stderr.push(I));let me=new Promise((I,ve)=>{B.on("error",ve),B.on("exit",(v)=>I(v??1))});A.exited=me,me.then((I)=>{if(D--,I!==0)H=!0;else{try{A.settledBytes=St(A.output).size}catch{A.settledBytes=0}if(f+=A.settledBytes,M.push(A.settledBytes),u+=A.settledBytes,u>g)g=u;O()}J()}).catch(()=>{D--,H=!0,J()})}}J();try{yield Ke({t:"FCA",v:1});let B=await cn(bs(r),"zstd-without-long");yield Ke({t:"f",k:"root",n:B.byteLength}),yield B;for(let v of a){J();let y=v.exited;if(!y)throw Error(`Save fragment ${v.index} was never started`);let h=await y;if(h!==0)throw Error(`Save fragment failed (${h}): ${Buffer.concat(v.stderr).toString("utf8").slice(-2e3)}`);let _=Et(v.sidecar);tt(o,_.stats),d+=(_.cpuUserMs??0)+(_.cpuSystemMs??0);for(let L of _.linkedPaths)c.push(L);u-=v.settledBytes,v.settledBytes=0;let x=St(v.output).size;yield Ke({t:"f",k:"fragment",n:x}),O();let w=an(v.output),C=0;for await(let L of w){if(k+=L.byteLength,v.readBytes+=L.byteLength,L.byteLength>N)N=L.byteLength;if(C+=L.byteLength,C>=m)C=0,O();yield L}v.removed=!0,on(v.output,{force:!0}),O()}if(c.length){let v=bt(e,c,o),y=Re.join(n,"linked.zst");await ms(Le(v,"zstd-without-long"),fs(y)),yield Ke({t:"f",k:"links",n:St(y).size}),yield*an(y)}let I=await cn([we],"zstd-without-long");yield Ke({t:"f",k:"tail",n:I.byteLength}),yield I,o.entries++,o.directories+=1,ae("archive.uncompressed",o.uncompressedBytes),e.onFileBytes?.(o.uncompressedBytes),yield Ke({t:"end"}),l("parallelFragments",t.groups.length),l("frameEstimatedBytes",t.estimatedBytes),l("frameConcurrencyLimit",z),l("frameConcurrencyMax",U),l("deferredHardlinks",o.hardlinks),l("framedArchive",!0),l("frameWorkerCpuMs",d),l("frameOrderWaitMaxBytes",g),l("frameSpoolWrittenBytes",f),l("frameSpoolReadBytes",k),l("frameSpoolMaxBytes",E),l("frameSpoolSamples",T),l("frameSpoolMaxHeapUsedBytes",p),l("frameSpoolMaxArrayBuffersBytes",b),l("frameSpoolMaxExternalBytes",F),l("frameSpoolMaxRssBytes",S),l("frameSpoolMaxReadChunkBytes",N),l("frameSpoolFragmentBytes",M),e.onStats?.(o)}finally{for(let A of a)if(A.child&&A.child.exitCode===null)A.child.kill("SIGKILL");on(n,{recursive:!0,force:!0})}}j();De();oe();import{createHash as Ss}from"node:crypto";import{accessSync as _s,constants as Cs,statSync as As}from"node:fs";import*as ln from"node:path";function xs(e){let t=globalThis.Bun?.CryptoHasher;if(t)try{return new t("sha256").update(e).digest("hex")}catch{}return Ss("sha256").update(e).digest("hex")}function _t(e,t,r=!1,n=process.platform){let i=e.slice();if(t)i.push(t);if(n==="win32"&&!r)i.push("windows-only");return i.push(_r),xs(i.join("|"))}function Ls(e){let t=process.env.PATH??"",r=process.platform==="win32"?";":":",n=process.platform==="win32"?(process.env.PATHEXT??".EXE;.CMD;.BAT;.COM").split(";"):[""];for(let i of t.split(r)){if(!i)continue;for(let s of n){let a=ln.join(i,`${e}${s}`);try{if(!As(a).isFile())continue;if(process.platform!=="win32")_s(a,Cs.X_OK);return a}catch{}}}return}function er(){let e=(process.env.FAST_CACHE_COMPRESSION??"").trim().toLowerCase();if(e==="gzip")return"gzip";if(e==="zstd"||e==="zstd-without-long")return"zstd-without-long";let t=globalThis.Bun?.which;if(typeof t==="function")try{if(t("zstd"))return"zstd-without-long";return"gzip"}catch{}return Ls("zstd")?"zstd-without-long":"gzip"}oe();ce();ue();ue();oe();ce();j();function Ye(e){return new Promise((t)=>setTimeout(t,e))}function hn(e){if(process.platform==="win32"||process.env.FAST_CACHE_PRECONNECT==="0")return;let t=globalThis.fetch;if(!t||typeof t.preconnect!=="function")return;try{let r=t.preconnect(e);if(r&&typeof r.catch==="function")r.catch(()=>{return})}catch{}}function Ve(e){return e===429||e===502||e===503||e===504||e>=500}var ie={requests:0,retries:0,status429:0,status503:0};function mn(e,t){if(ie.requests++,e===429)ie.status429++;if(e===503)ie.status503++;if(t)ie.retries++}function pn(e,t){return`${e.endsWith("/")?e:`${e}/`}${t}`}async function rt(e,t,r={}){let n=r.attempts??xr,i=r.delayMs??Lr,s;for(let a=1;a<=n;a++){let o=new Headers(t.headers);if(o.set("User-Agent",lt),r.token)o.set("Authorization",`Bearer ${r.token}`);for(let[c,d]of Object.entries(r.headers??{}))o.set(c,d);try{let c=await fetch(e,{...t,headers:o,signal:r.signal});mn(c.status,!c.ok&&a<n&&Ve(c.status));let d=await c.text(),u;try{u=d?JSON.parse(d):{}}catch{u={}}if(c.ok)return{status:c.status,headers:c.headers,body:u,text:d};let g=u.message??u.msg??d??`Cache service responded with ${c.status}`;if(a<n&&Ve(c.status)){Z(`HTTP ${c.status} from ${e}; retrying in ${i} ms`),await Ye(i),s=new Y(g,c.status);continue}throw new Y(g,c.status)}catch(c){if(c instanceof Y&&!Ve(c.statusCode??0))throw c;if(s=c,a<n){Z(`Request to ${e} failed: ${c.message}; retrying`),await Ye(i);continue}throw c}}throw s instanceof Error?s:Error(String(s))}function Ts(e){let t=0;for(let r of e)t+=r.byteLength;return t}function Ms(e,t){let r=e.slice(),n=0;return new ReadableStream({pull(i){while(n<r.length){let s=r[n++];if(s.byteLength>0){i.enqueue(s);return}}if(t)t.settled=!0;i.close()},cancel(){if(t)t.settled=!0}})}function gn(e,t,r){if(t===0){if(r)r.settled=!0;return{body:new Uint8Array(0)}}return{body:Ms(e,r),duplex:"half"}}class yn{blockSize;capacity;free=[];allocated=0;constructor(e,t){this.blockSize=e;this.capacity=t}acquire(){let e=this.free.pop();if(e)return e;if(this.allocated>=this.capacity)throw Error(`Upload buffer pool exhausted (${this.capacity} blocks of ${this.blockSize} bytes)`);return this.allocated++,Buffer.allocUnsafe(this.blockSize)}release(e){this.free.push(e)}stats(){return{capacity:this.capacity,allocated:this.allocated,free:this.free.length}}}class rr{blockSize;parts=[];used=0;pooled;mode;pool;copiedBytes=0;ownedBytes=0;compactedBytes=0;quarantined=0;constructor(e,t){this.blockSize=e;this.pool=new yn(e,t+1)}get pending(){return this.used}append(e,t,r,n){if(this.used===0&&this.mode===void 0)this.mode=n?"owned":"pooled";let i=e.subarray(t,t+r);if(this.mode==="owned"){if(n)if(e.buffer.byteLength>r*2)i=Buffer.from(i),this.compactedBytes+=r;else this.ownedBytes+=r;else i=Buffer.from(i),this.copiedBytes+=r;this.parts.push(i)}else{let s=this.pooled;if(!s)s=this.pool.acquire(),this.pooled=s;s.set(i,this.used),this.copiedBytes+=r}this.used+=r}take(){if(this.used===0)return;if(this.pooled)this.parts.push(this.pooled.subarray(0,this.used));let e={parts:this.parts,size:this.used,pooled:this.pooled};return this.parts=[],this.used=0,this.pooled=void 0,e}release(e,t=!0){if(e.parts.length=0,e.pooled){if(t)this.pool.release(e.pooled);else this.quarantined++;e.pooled=void 0}}stats(){let e=this.pool.stats();return{uploadBufferPoolCapacity:e.capacity,uploadBufferPoolAllocated:e.allocated,uploadBufferPoolQuarantined:this.quarantined,uploadSinkCopiedBytes:this.copiedBytes,uploadSinkOwnedBytes:this.ownedBytes,uploadSinkCompactedBytes:this.compactedBytes}}}async function tr(e,t,r,n,i){let s=Array.isArray(t)?t:void 0,a=s?Ts(s):t.byteLength,o=4,c;for(let d=1;d<=4;d++){let u=s&&a>0?{settled:!1}:void 0;try{let g={method:"PUT",headers:{...r,"Content-Length":String(a)},signal:n.signal};if(s){let k=gn(s,a,u);if(g.body=k.body,k.duplex)g.duplex=k.duplex}else g.body=t;let m;try{m=await fetch(e,g)}finally{if(u&&!u.settled&&i)i.settled=!1}if(mn(m.status,!m.ok&&d<4&&Ve(m.status)),m.ok){ae("upload",a),n.onUploaded?.(a),await m.arrayBuffer().catch(()=>{return});return}let f=await m.text().catch(()=>"");if(d<4&&Ve(m.status)){await Ye(250*d),c=new Y(f||`Upload failed with ${m.status}`,m.status);continue}throw new Y(f||`Upload failed with ${m.status}`,m.status)}catch(g){if(c=g,n.signal?.aborted)throw g;if(d<4){await Ye(250*d);continue}throw g}}throw c instanceof Error?c:Error(String(c))}function Os(e){return Buffer.from(e.toString(16).padStart(16,"0"),"ascii").toString("base64")}function un(e,t){let r=new URL(e);for(let[n,i]of Object.entries(t))r.searchParams.set(n,i);return r.toString()}class nr{url;blockSize;concurrency;signal;startedAt;builder;index=0;ids=[];inflight=new Set;startedBlocks=!1;totalSize=0;uploadRequestMs=0;firstUploadAt;failure;constructor(e,t={}){this.url=e,this.blockSize=Math.max(4194304,t.blockSize??33554432),this.concurrency=Math.max(1,t.concurrency??6),this.signal=t.signal,this.startedAt=t.startedAt,this.builder=new rr(this.blockSize,this.concurrency);try{let r=new URL(e);l("uploadHost",r.hostname)}catch{}hn(this.url)}async write(e,t={}){this.totalSize+=e.byteLength;let r=t.owned===!0,n=0;while(n<e.byteLength){let i=Math.min(e.byteLength-n,this.blockSize-this.builder.pending);if(this.builder.append(e,n,i,r),n+=i,this.builder.pending===this.blockSize)await this.flushBlock()}}async flushBlock(){let e=this.builder.take();if(!e)return;this.startedBlocks=!0;let t=this.index++,r=Os(t);this.ids.push(r);let n=un(this.url,{comp:"block",blockid:r});if(this.firstUploadAt===void 0)this.firstUploadAt=performance.now();let i=performance.now(),s={settled:!0},a;if(a=tr(n,e.parts,{"x-ms-blob-type":"BlockBlob","x-ms-version":"2023-11-03","Content-Type":"application/octet-stream"},{signal:this.signal},s).then(()=>{this.builder.release(e,s.settled)},(o)=>{throw this.builder.release(e,!1),this.failure??=o,o}).finally(()=>{this.uploadRequestMs+=performance.now()-i,this.inflight.delete(a)}),a.catch(()=>{return}),this.inflight.add(a),this.inflight.size>=this.concurrency)await Promise.race(this.inflight)}async finish(){if(!this.startedBlocks){let e=this.builder.take(),t=e?.parts??[];if(this.firstUploadAt===void 0)this.firstUploadAt=performance.now();let r=performance.now(),n=Buffer.concat(t),i={"x-ms-blob-type":"BlockBlob","x-ms-version":"2023-11-03","Content-Type":"application/octet-stream"};try{await tr(this.url,n,i,{signal:this.signal})}finally{if(e)this.builder.release(e,!0)}this.uploadRequestMs+=performance.now()-r}else{await this.flushBlock();while(this.inflight.size>0){let n=(await Promise.allSettled([...this.inflight])).find((i)=>i.status==="rejected");if(n)throw n.reason}if(this.failure!==void 0)throw this.failure;let e='<?xml version="1.0" encoding="utf-8"?><BlockList>'+this.ids.map((r)=>`<Latest>${r}</Latest>`).join("")+"</BlockList>",t=un(this.url,{comp:"blocklist"});await tr(t,Buffer.from(e,"utf8"),{"x-ms-version":"2023-11-03","Content-Type":"application/xml"},{signal:this.signal})}l("uploadRequestMs",this.uploadRequestMs),l("uploadBytes",this.totalSize),l("httpRequests",ie.requests),l("httpRetries",ie.retries),l("http429",ie.status429),l("http503",ie.status503);for(let[e,t]of Object.entries(this.builder.stats()))l(e,t);if(this.startedAt!==void 0&&this.firstUploadAt!==void 0)l("firstUploadMs",this.firstUploadAt-this.startedAt);return{size:this.totalSize}}}class ir{url;chunkSize;concurrency;token;signal;builder;offset=0;inflight=new Set;totalSize=0;uploadRequestMs=0;failure;constructor(e,t={}){this.url=e,this.chunkSize=Math.max(1,t.uploadChunkSize??t.blockSize??33554432),this.concurrency=Math.max(1,t.concurrency??4),this.token=t.token,this.signal=t.signal,this.builder=new rr(this.chunkSize,this.concurrency),hn(this.url)}async write(e,t={}){this.totalSize+=e.byteLength;let r=t.owned===!0,n=0;while(n<e.byteLength){let i=Math.min(e.byteLength-n,this.chunkSize-this.builder.pending);if(this.builder.append(e,n,i,r),n+=i,this.builder.pending===this.chunkSize)await this.flush()}}async flush(){let e=this.builder.take();if(!e)return;let t=e.size,r=this.offset,n=r+t-1;this.offset+=t;let i={"Content-Type":"application/octet-stream","Content-Range":`bytes ${r}-${n}/*`,"Content-Length":String(t)};if(this.token)i.Authorization=`Bearer ${this.token}`;let s={settled:!0},a;if(a=(async()=>{let o=performance.now(),c;for(let d=1;d<=3;d++){let u={settled:!1},g=gn(e.parts,t,u),m={method:"PATCH",headers:{...i,"User-Agent":lt},body:g.body,signal:this.signal};if(g.duplex)m.duplex=g.duplex;let f;try{f=await fetch(this.url,m)}catch(E){if(!u.settled)s.settled=!1;if(c=E,this.signal?.aborted)throw E;if(d===3)throw E;await Ye(250*d);continue}if(!u.settled)s.settled=!1;if(f.ok){ae("upload",t),await f.arrayBuffer().catch(()=>{return}),this.uploadRequestMs+=performance.now()-o;return}let k=await f.text().catch(()=>"");if(c=new Y(k||`Cache service responded with ${f.status} during upload chunk`,f.status),this.signal?.aborted)throw c;if(!Ve(f.status)||d===3)throw c;await Ye(250*d)}throw c instanceof Error?c:Error(String(c))})().then(()=>{this.builder.release(e,s.settled)},(o)=>{throw this.builder.release(e,!1),this.failure??=o,o}).finally(()=>{this.inflight.delete(a)}),a.catch(()=>{return}),this.inflight.add(a),this.inflight.size>=this.concurrency)await Promise.race(this.inflight)}async finish(){await this.flush();while(this.inflight.size>0){let t=(await Promise.allSettled([...this.inflight])).find((r)=>r.status==="rejected");if(t)throw t.reason}if(this.failure!==void 0)throw this.failure;l("uploadRequestMs",this.uploadRequestMs),l("uploadBytes",this.totalSize),l("httpRequests",ie.requests),l("httpRetries",ie.retries),l("http429",ie.status429),l("http503",ie.status503);for(let[e,t]of Object.entries(this.builder.stats()))l(e,t);return{size:this.totalSize}}}function sr(e){let t=ct();if(!t)throw Error("Cache Service Url not found, unable to restore cache.");return pn(t,`_apis/artifactcache/${e}`)}var wn="application/json;api-version=6.0-preview.1";async function kn(e,t,r,n,i){let s=_t(t,r,n),a={key:e,version:s};if(i!==void 0)a.cacheSize=i;let o;try{o=await rt(sr("caches"),{method:"POST",headers:{"Content-Type":"application/json",Accept:wn},body:JSON.stringify(a)},{token:xe(),attempts:2})}catch(c){if(c instanceof Y&&c.message.includes(Tr))throw new ge(`Unable to reserve cache with key ${e}. More details: ${c.message}`);if(c instanceof Y&&c.statusCode===400)throw new Q(c.message);if(c instanceof Y&&c.statusCode!==void 0)throw new Q(`Unable to reserve cache with key ${e}, another job may be creating this cache.`);throw c}if(!o.body.cacheId)throw new Q(`Unable to reserve cache with key ${e}, another job may be creating this cache. More details: ${o.body.message??""}`);return{cacheId:o.body.cacheId,version:s}}async function bn(e,t){let r=await rt(sr(`caches/${e}`),{method:"POST",headers:{"Content-Type":"application/json",Accept:wn},body:JSON.stringify({size:t})},{token:xe(),attempts:2});if(r.status<200||r.status>=300)throw Error(`Cache service responded with ${r.status} during commit cache.`)}function En(e){return sr(`caches/${e}`)}oe();ce();ue();function Rs(e){let t=ct();if(!t)throw Error("Cache Service Url not found, unable to restore cache.");return new URL(`/twirp/${Ar}/${e}`,t).href}async function vn(e,t){return(await rt(Rs(e),{method:"POST",headers:{"Content-Type":"application/json",Accept:"application/json"},body:JSON.stringify(t)},{token:xe(),attempts:5,delayMs:3e3})).body}async function Sn(e,t,r,n){let i=_t(t,r,n),s;try{s=await vn("CreateCacheEntry",{key:e,version:i})}catch(a){let o=a.message??"";if(o.includes("cache write denied:"))throw new ge(`Unable to reserve cache with key ${e}. More details: ${o}`);if(a instanceof Y)throw new Q(`Unable to reserve cache with key ${e}, another job may be creating this cache.`);throw new Q(`Unable to reserve cache with key ${e}.`)}if(!s.ok){let a=s.message??"";if(a.startsWith("cache write denied:"))throw new ge(`Unable to reserve cache with key ${e}. More details: ${a}`);if(a)de(`Cache reservation failed: ${a}`);throw new Q(`Unable to reserve cache with key ${e}, another job may be creating this cache.`)}if(!s.signed_upload_url)throw new Q(`Unable to reserve cache with key ${e}.`);return Ot(s.signed_upload_url),{uploadUrl:s.signed_upload_url,version:i}}async function _n(e,t,r){let n=await vn("FinalizeCacheEntryUpload",{key:e,version:t,size_bytes:String(r)});if(!n.ok){if(n.message)throw new Xe(n.message);throw Error(`Unable to finalize cache with key ${e}, another job may be finalizing this cache.`)}let i=parseInt(n.entry_id??"0",10);return Number.isFinite(i)?i:0}oe();ce();j();var Bs=1048576,jc=256*Bs;ue();oe();ce();j();vt();j();import{closeSync as Ps,constants as An,lstatSync as Ds,openSync as Is,readdirSync as Us,readSync as Ws}from"node:fs";import*as xn from"node:path";import{constants as zs,zstdCompressSync as Hs}from"node:zlib";var $s=1048576,Ks=8388608,Vs=An.O_NOFOLLOW??0;function Ct(e,t){let r=process.env[e];if(r===void 0)return t;let n=Number(r);return Number.isFinite(n)&&n>0?n:t}function At(e,t={}){return{enabled:!1,level:3,threads:"default",skipped:e,entriesScanned:0,observedBytes:0,largeFileFraction:0,sampledFiles:0,sampleBytes:0,ratioL1:1,ratioL3:1,compressMsL1:0,compressMsL3:0,predictedMsL1:0,predictedMsL3:0,scanMs:0,readMs:0,compressMs:0,totalMs:0,truncated:!1,...t}}function Cn(e,t){if(e.length===0)return{bytes:0,ms:0};let r=e.length===1?e[0]:Buffer.concat(e),n=performance.now();return{bytes:Hs(r,{params:{[zs.ZSTD_c_compressionLevel]:t}}).byteLength,ms:performance.now()-n}}function Ln(e){if(process.env.FAST_CACHE_ADAPTIVE_COMPRESSION==="0")return At("disabled");if(e.length===0)return At("no-roots");let t=Math.floor(Ct("FAST_CACHE_ADAPTIVE_SCAN_LIMIT",1024)),r=Math.max(1,Math.floor(Ct("FAST_CACHE_ADAPTIVE_SAMPLE_FILES",8))),n=Math.max(4096,Math.floor(Ct("FAST_CACHE_ADAPTIVE_SAMPLE_BYTES",131072))),i=Ct("FAST_CACHE_ADAPTIVE_UPLOAD_MBPS",60),s=performance.now(),a=performance.now(),o=[],c=[...e].reverse(),d=0,u=0,g=0,m=!1;while(c.length>0&&d<t){let h=c.pop(),_;try{_=Us(h)}catch{continue}for(let x of _){if(d>=t){m=!0;break}let R=xn.join(h,x),w;try{w=Ds(R)}catch{continue}if(d++,w.isDirectory())c.push(R);else if(w.isFile()){if(o.push({path:R,size:w.size}),u+=w.size,w.size>=$s)g+=w.size}}}if(c.length>0)m=!0;let f=performance.now()-a;if(o.length===0||u<Ks)return At("small-or-empty",{entriesScanned:d,observedBytes:u,largeFileFraction:u?g/u:0,scanMs:f,totalMs:performance.now()-s,truncated:m});o.sort((h,_)=>_.size-h.size);let k=[];if(o.length<=r)k.push(...o);else{let h=Math.max(1,Math.ceil(r/2));for(let w=0;w<h;w++)k.push(o[w]);let _=r-k.length,x=h,R=o.length-x;for(let w=0;w<_&&R>0;w++){let C=x+Math.min(R-1,Math.floor((w+.5)*R/_));k.push(o[C])}}let E=performance.now(),T=[],p=0;for(let h of k){if(h.size<=0)continue;let _=[],x=h.size<=n?[0]:h.size<=n*3?[0,Math.max(0,h.size-n)]:[0,Math.floor(h.size/2-n/2),Math.max(0,h.size-n)],R=new Set,w=-1;try{w=Is(h.path,An.O_RDONLY|Vs);for(let C of x){if(R.has(C)||C<0||C>=h.size)continue;R.add(C);let L=Math.min(n,h.size-C);if(L<=0)continue;let K=Buffer.allocUnsafe(L),V=0;try{while(V<L){let nt=Ws(w,K,V,L-V,C+V);if(nt<=0)break;V+=nt}}catch{continue}if(V>0)_.push(V===K.length?K:K.subarray(0,V)),p+=V}}catch{}finally{if(w>=0)Ps(w)}if(_.length>0)T.push({size:h.size,chunks:_,bytes:_.reduce((C,L)=>C+L.byteLength,0)})}let b=performance.now()-E;if(p===0||T.length===0)return At("no-samples",{entriesScanned:d,observedBytes:u,largeFileFraction:u?g/u:0,scanMs:f,readMs:b,totalMs:performance.now()-s,truncated:m});let F=performance.now(),S=0,N=0,M=0,O=0,z=0;for(let h of T){let _=Cn(h.chunks,1),x=Cn(h.chunks,3);O+=_.ms,z+=x.ms;let R=Math.max(1,h.size);S+=_.bytes/h.bytes*R,N+=x.bytes/h.bytes*R,M+=R}let D=performance.now()-F,U=S/M,P=N/M,H=p/Math.max(O,.05),J=p/Math.max(z,.05),A=i*1024*1024/1e3,B=Math.max(u/H,u*U/A),me=Math.max(u/J,u*P/A),I=u?g/u:0,ve=I>=.7;return{enabled:!0,level:P>=.95?1:3,threads:ve?"all":"default",entriesScanned:d,observedBytes:u,largeFileFraction:I,sampledFiles:T.length,sampleBytes:p,ratioL1:U,ratioL3:P,compressMsL1:O,compressMsL3:z,predictedMsL1:B,predictedMsL3:me,scanMs:f,readMs:b,compressMs:D,totalMs:performance.now()-s,truncated:m}}function ar(e,t){if(!te())return;if(!e){l("adaptiveCompression","disabled");return}if(l("adaptiveCompression",e.enabled?"sampled":e.skipped??"skipped"),l("adaptiveSamplingMs",e.totalMs),l("adaptiveScanMs",e.scanMs),l("adaptiveReadMs",e.readMs),l("adaptiveCompressMs",e.compressMs),l("adaptiveEntriesScanned",e.entriesScanned),l("adaptiveTruncated",e.truncated),l("adaptiveObservedBytes",e.observedBytes),l("adaptiveLargeFileFraction",e.largeFileFraction),l("adaptiveSampledFiles",e.sampledFiles),l("adaptiveSampleBytes",e.sampleBytes),e.enabled)l("adaptiveRatioL1",e.ratioL1),l("adaptiveRatioL3",e.ratioL3),l("adaptiveCompressMsL1",e.compressMsL1),l("adaptiveCompressMsL3",e.compressMsL3),l("adaptivePredictedMsL1",e.predictedMsL1),l("adaptivePredictedMsL3",e.predictedMsL3),l("adaptiveChosenLevel",e.level),l("adaptiveChosenThreads",e.threads);if(t)l("adaptiveCompressionMethod",t)}De();var he=1048576;function Ys(e){if(!e||e.length===0)throw new fe("Path Validation Error: At least one directory or file path is required")}function Gs(e){if(e.length>512)throw new fe(`Key Validation Error: ${e} cannot be larger than 512 characters.`);if(!/^[^,]*$/.test(e))throw new fe(`Key Validation Error: ${e} cannot contain commas.`)}function Js(e){let t=Number(process.env.CACHE_UPLOAD_CHUNK_SIZE),r=e;if(Number.isFinite(t)&&t>0)r=Math.min(128*he,t*he);return Math.max(1,r??32*he)}function Tn(){let e=Number(process.env.CACHE_UPLOAD_CONCURRENCY);if(Number.isFinite(e)&&e>0)return Math.min(64,Math.floor(e));return 8}async function On(e,t,r={},n=!1){return await qs(e,t,r,n)}async function qs(e,t,r,n){re("save.setup"),Ys(e),Gs(t);let i=dt();if(!Sr(i))return se(`Cache save skipped: the effective cache-mode '${i}' does not permit writes.`),Z(`Skipped save for paths [${e.join(", ")}] with key '${t}'.`),-1;let s=je();Z(`Cache service version: ${s}`);let a=er(),o=mt();G("save.setup"),re("save.resolve");let c=await Ur(e,o);if(G("save.resolve"),Z("Cache Paths:"),Z(JSON.stringify(c.names)),c.roots.length===0)throw Error("Path Validation Error: Path(s) specified in the action for caching do(es) not exist, hence no cache is being saved.");let d=performance.now(),u=-1,g={entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0};if(s==="v2"){let m=parseInt(process.env.FAST_CACHE_UPLOAD_BLOCK_SIZE??String(4*he),10),f=Math.max(4*he,Number.isFinite(m)?m:4*he);re("save.reserve");let k=Sn(t,e,a,n),E=k.then((b)=>(G("save.reserve"),new nr(b.uploadUrl,{blockSize:f,concurrency:Tn(),startedAt:d}))),T=await Mn(c.roots,o,a,E,(b)=>{g=b}),p=await k;re("save.finalize"),u=await _n(t,p.version,T.size),G("save.finalize"),se(`Cache Size: ~${Math.round(T.size/he)} MB (${T.size} B)`)}else{re("save.reserve");let m=await kn(t,e,a,n);G("save.reserve");let f=new ir(En(m.cacheId),{token:xe(),uploadChunkSize:Js(r.uploadChunkSize),concurrency:Tn()}),k=await Mn(c.roots,o,a,f,(E)=>{g=E});re("save.commit"),await bn(m.cacheId,k.size),G("save.commit"),se(`Cache Size: ~${Math.round(k.size/he)} MB (${k.size} B)`),se("Cache saved successfully"),u=m.cacheId}return l("cacheId",u),l("compression",a),l("tarEntries",g.entries),l("tarFiles",g.files),l("tarSymlinks",g.symlinks),l("tarHardlinks",g.hardlinks),l("saveWallMs",performance.now()-d),u}async function Mn(e,t,r,n,i){let s={workspace:t,roots:e,onEntry:Rt()?(()=>{let f=0;return()=>{if(++f%1e4===0)Z(`Packing ${f} entries so far`)}})():void 0,onFileBytes:(f)=>ae("archive.read",f),onStats:i},a=null;if(r==="gzip")It(null),ar(null,r);else re("save.adaptiveSample"),a=Ln(e),G("save.adaptiveSample"),ar(a,r),It(a);let o;if(n instanceof Promise)n.catch(()=>{return});let c=r==="gzip"?null:await $e(s),d=r==="gzip"?void 0:await dn(s,r,c),u=d??Br(sn(s,c),r,(f)=>ae("archive.uncompressed",f)),g=d||r==="gzip"?u:async function*(){let f=u[Symbol.asyncIterator](),k=!1;try{let E=await f.next();if(k=E.done===!0,yield Qt,!E.done){yield E.value;for(;;){let T=await f.next();if(T.done){k=!0;break}yield T.value}}}finally{if(!k)await f.return?.().catch(()=>{return})}}();re("save.upload");let m=0;try{for await(let f of g){if(o??=await n,m+=f.byteLength,m>Cr)throw Error(`Cache size of ~${Math.round(m/he)} MB (${m} B) is over the 10GB limit, not saving cache.`);await o.write(f,{owned:!0})}return await(o??await n).finish()}finally{if(G("save.upload",{bytes:m}),m>0)l("uploadedBytes",m)}}ce();var js="path",Xs="key";var Zs="upload-chunk-size",Qs="enableCrossOsArchive";var ea="cache-primary-key",ta="cache-matched-key",Nn="CACHE_KEY",Fn="CACHE_RESULT",ra="GITHUB_REF";class or{saveState(e,t){pr(e,t)}getState(e){return gr(e)}}class cr{saveState(e,t){if(e===Nn)Mt(ea,t);else if(e===Fn&&t)Mt(ta,t)}getState(){return""}}function na(e,t){let r=[];for(let n of Je(e,t).split(`
`)){let i=n.startsWith("!")?"!"+n.slice(1).trim():n.trim();if(i)r.push(i)}return r}function ia(e){return Je(e).toLowerCase()==="true"}function sa(e,t){return t.localeCompare(e,void 0,{sensitivity:"accent"})===0}function aa(){if(process.env[ra])return!0;return de("Caching requires a branch or tag ref."),!1}function oa(e){let r=e?.message??String(e);if(e instanceof ge)de(`Failed to save cache: ${r}`);else if(e instanceof Q)se(`Cache save was not reserved: ${r}`);else if(e instanceof Xe)de(`Failed to finalize cache: ${r}`);else if(e instanceof Y&&(e.statusCode??0)>=500)Nt(`Failed to save cache: ${r}`);else de(`Failed to save cache: ${r}`)}var Rn=(e)=>{de(`Uncaught exception during cache save: ${e?.message??String(e)}`)};function ca(){if(!process.listeners("uncaughtException").includes(Rn))process.on("uncaughtException",Rn)}async function Bn(e,t={}){ca();try{return await da(e,t)}catch(r){return oa(r),-1}}async function da(e,t){let r=t.isCacheFeatureAvailable??vr,n=t.saveCache??On;if(re("save.lifecycle"),!await r()){G("save.lifecycle"),de("Cache service is not available. Skipping save.");return}if(!aa()){G("save.lifecycle");return}let i=e.getState(Nn)||Je(Xs);if(!i){G("save.lifecycle"),se("No cache key was found. Skipping save.");return}let s=e.getState(Fn);if(s&&sa(i,s)){G("save.lifecycle"),se(`Cache hit occurred on the primary key ${i}. Not saving cache.`);return}let a=na(js,{required:!0}),o=ia(Qs),c=mr(Zs);G("save.lifecycle");let d=await n(a,i,{uploadChunkSize:c},o);if(d!==-1)se(`Cache saved successfully (id ${d}).`);return d}var fa=performance.now(),ha=process.env.FAST_CACHE_STARTUP_TRACE==="1",dr=(e)=>{if(ha)process.stderr.write(`[startup] cli ${e} t=${process.uptime().toFixed(3)}s
`)};dr("entry");async function ma(){let e=process.argv.indexOf("--write-fragment");if(e>=0){let i=process.argv[e+1],s=process.argv[e+2],a=process.argv.slice(e+3);await Promise.resolve().then(() => Dn());await Pn(i,s,a);return}let t=process.argv[1];process.env.FAST_CACHE_FRAGMENT_SCRIPT=t&&/\.[cm]?[jt]s$/.test(t)?t:"",process.env.FAST_CACHE_FRAGMENT_READY="1";let r=process.argv[2]??process.env.FAST_CACHE_MODE??"save";if(r!=="save"&&r!=="save-only")throw Error(`Unknown cache action mode: ${r}`);dr("before runMain"),br();for(let[i,s]of Object.entries(lr(fa,performance.now())))l(i,s);let n=0;try{await Bn(r==="save-only"?new cr:new or)}finally{Er(),n=yr()?1:0}dr("after runMain"),process.exit(n)}ma().catch((e)=>{console.error(e),process.exit(1)});
