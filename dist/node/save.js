var j=(e,t,r)=>()=>{if(e)try{t=e(e=0)}catch(n){r=[n]}if(r)throw r[0];return t};import{appendFileSync as Lr}from"node:fs";import{randomUUID as li}from"node:crypto";function fi(e){return`INPUT_${e.replace(/ /g,"_").toUpperCase()}`}function We(e){return e.replace(/%/g,"%25").replace(/\r/g,"%0D").replace(/\n/g,"%0A")}function Tr(e){return We(e).replace(/:/g,"%3A").replace(/,/g,"%2C")}function Mr(e,t,r){if(!e)return!1;if(r.includes(`
`)||r.includes("\r")){let n=`ghadelimiter_${li()}`;Lr(e,`${t}<<${n}
${r}
${n}
`,"utf8")}else Lr(e,`${t}=${r}
`,"utf8");return!0}function et(e,t){let r=process.env[fi(e)]??"";if(t?.trimWhitespace!==!1)r=r.trim();if(t?.required&&!r)throw Error(`Input required and not supplied: ${e}`);return r}function Rr(e){let t=parseInt(et(e),10);return isNaN(t)||t<0?void 0:t}function zt(e,t){if(!Mr(process.env.GITHUB_OUTPUT,e,t))process.stdout.write(`::set-output name=${Tr(e)}::${We(t)}
`)}function Or(e,t){if(!Mr(process.env.GITHUB_STATE,e,t))process.stdout.write(`::save-state name=${Tr(e)}::${We(t)}
`)}function Nr(e){return process.env[`STATE_${e}`]??""}function Ht(e){if(e)process.stdout.write(`::add-mask::${We(e)}
`)}function $t(){return process.env.RUNNER_DEBUG==="1"}function ae(e){process.stdout.write(`${e}
`)}function Z(e){if($t())process.stdout.write(`${e}
`)}function le(e){process.stdout.write(`::warning::${We(e)}
`)}function Vt(e){process.stdout.write(`::error::${We(e)}
`)}function Fr(){return ui}var ui=!1;var he=()=>{};import{appendFileSync as hi}from"node:fs";function pt(){try{return process.memoryUsage.rss()}catch{return 0}}function te(){return Te}function Dr(){if(!Te)return;Pr=performance.now(),Br=process.cpuUsage(),xe=pt(),mt.clear(),Kt.length=0;for(let e of Object.keys(Le))delete Le[e];tt??=setInterval(()=>{let e=pt();if(e>xe)xe=e},50),tt.unref?.()}function re(e){if(!Te)return;mt.set(e,performance.now())}function G(e,t){if(!Te)return;let r=mt.get(e);if(r===void 0)return;mt.delete(e);let n=performance.now();if(Kt.push({name:e,startMs:r,endMs:n,bytes:t?.bytes,meta:t?.meta}),t?.bytes!==void 0)Le[e]=(Le[e]??0)+t.bytes;if(t?.meta)Object.assign(ht,t.meta)}function ne(e,t){if(Te)Le[e]=(Le[e]??0)+t}function d(e,t){if(Te)ht[e]=t}function Ir(){if(!Te)return;let e=pt();if(e>xe)xe=e;let t=process.cpuUsage(Br),r=performance.now()-Pr;try{let a=process.memoryUsage();ht.memoryEnd={heapUsed:a.heapUsed,heapTotal:a.heapTotal,external:a.external,arrayBuffers:a.arrayBuffers,rss:a.rss}}catch{}let n={};for(let a of Kt){let o=(a.endMs??performance.now())-a.startMs;n[a.name]=(n[a.name]??0)+o}let i={wallMs:r,cpuUserMs:t.user/1e3,cpuSystemMs:t.system/1e3,peakRssBytes:xe,spans:n,bytes:{...Le},meta:{...ht}};if(tt)clearInterval(tt),tt=void 0;let s=process.env.FAST_CACHE_METRICS_FILE;if(s)hi(s,`${JSON.stringify(i)}
`,"utf8");Z(`[metrics] wall=${r.toFixed(1)}ms cpu=${(i.cpuUserMs+i.cpuSystemMs).toFixed(1)}ms rss=${Math.round(xe/1048576)}MiB`);for(let[a,o]of Object.entries(n).sort((c,l)=>l[1]-c[1]))Z(`[metrics] ${a}=${o.toFixed(1)}ms`);return i}var Te,Kt,Le,ht,mt,Pr,Br,xe,tt;var q=j(()=>{he();Te=!!process.env.FAST_CACHE_METRICS_FILE||process.env.FAST_CACHE_METRICS==="1"||process.env.RUNNER_DEBUG==="1",Kt=[],Le={},ht={},mt=new Map,Pr=performance.now(),Br=process.cpuUsage(),xe=pt()});var zr="1.0",Hr=10737418240,$r="github.actions.results.api.v1.CacheService",wt="@actions/cache-6.2.0",Vr=2,Kr=5e3,Yr="cache write denied:";var oe=()=>{};var me,Q,ke,nt,K;var ce=j(()=>{me=class me extends Error{name="ValidationError"};Q=class Q extends Error{name="ReserveCacheError"};ke=class ke extends Q{name="CacheWriteDeniedError"};nt=class nt extends Error{name="FinalizeCacheError"};K=class K extends Error{name="HttpError";statusCode;constructor(e,t){super(e),this.statusCode=t}}});import{constants as Yt,createGunzip as to,createGzip as gi,createZstdCompress as Gr,createZstdDecompress as ro,zstdCompressSync as yi}from"node:zlib";import{Transform as wi}from"node:stream";import{spawn as ki,spawnSync as bi}from"node:child_process";import{availableParallelism as qr,cpus as vi}from"node:os";function jr(e,t){if(e==="gzip")return gi({level:Ci(t)});let r=process.env.FAST_CACHE_ZSTD_WORKERS,n=r!==void 0?Math.max(0,parseInt(r,10)||0):0,i=process.env.FAST_CACHE_ZSTD_JOB_SIZE,s=i!==void 0?Math.max(0,parseInt(i,10)||0):0,a={level:t??3};if(n>0){let o={[Yt.ZSTD_c_nbWorkers]:n};if(s>0)o[Yt.ZSTD_c_jobSize]=s;a.params=o}try{return Gr(a)}catch{return Gr({level:t??3})}}function Ei(){if(process.env.FAST_CACHE_ZSTD_PROCESS==="0")return!1;if(typeof Bun<"u"&&typeof Bun.which==="function")return Bun.which("zstd")!==null;try{return bi("zstd",["--version"],{stdio:"ignore",timeout:5e3}).status===0}catch{return!1}}function Jt(e){qt=e&&e.enabled?e:null}function Gt(){let e=process.env.FAST_CACHE_ZSTD_LEVEL;if(e!==void 0){let t=parseInt(e,10);if(Number.isFinite(t))return Math.max(1,Math.min(22,t))}return qt?.level??3}function Si(){let e=typeof qr==="function"?qr():vi().length;if(process.platform==="darwin")return"0";return e>=3?String(e-1):"0"}function Jr(e){if(e!=="gzip"&&Ei()){let t=Gt(),r=process.env.FAST_CACHE_ZSTD_THREADS??(qt?.threads==="all"?"0":Si()),n=["-q",`-${t}`,`-T${r}`],i=t<=3?"1048576":"0",s=parseInt(process.env.FAST_CACHE_ZSTD_JOB_SIZE??i,10);if(Number.isSafeInteger(s)&&s>0)n.push(`-B${s}`);return new Xr(n)}return jr(e,e==="gzip"?void 0:Gt())}function Ci(e){if(e===void 0)return 6;return Math.max(0,Math.min(9,e))}function jt(e){return new Promise((t,r)=>{let n=!1,i=()=>{e.off("drain",a),e.off("error",o)},s=(c)=>{if(n)return;if(n=!0,i(),c)r(c);else t()},a=()=>s(),o=(c)=>s(c);if(e.once("drain",a),e.once("error",o),!e.writableNeedDrain){s();return}queueMicrotask(()=>{if(!e.writableNeedDrain)s()})})}async function*Zr(e,t,r){if(t==="gzip"){yield*Re(e,t,r,Jr);return}let n=e[Symbol.asyncIterator](),i=[],s=0,a=!1,o=!1;try{while(s<_i){let l=await n.next();if(l.done){a=!0;break}i.push(l.value),s+=l.value.byteLength}if(a){o=!0;let l=Buffer.concat(i);i.length=0;let u=yi(l,{params:{[Yt.ZSTD_c_compressionLevel]:Gt()}});if(r?.(l.byteLength),u.byteLength>0)yield u;return}async function*c(){for(let l=0;l<i.length;l++)yield i[l];i.length=0;for(;;){let l=await n.next();if(l.done){o=!0;return}yield l.value}}yield*Re(c(),t,r,Jr)}finally{if(!o)await n.return?.().catch(()=>{return})}}async function*Re(e,t,r,n=jr){let i=n(t),s=8388608,a=[],o=0,c=!1,l,u,g=!1,h=!1,f;i.on("data",(m)=>{if(a.push(m),o+=m.byteLength,o>=8388608)c=!0;u?.()}),i.on("error",(m)=>{f=m,g=!0,c=!1,l?.(),l=void 0,u?.()}),i.on("end",()=>{if(!h&&!f)f=Error("compression stream ended before the input was fully written");g=!0,c=!1,l?.(),l=void 0,u?.()});let y=0,v=0,E=(async()=>{try{let m=e[Symbol.asyncIterator]();while(!0){let b=performance.now(),F=await m.next();if(y+=performance.now()-b,F.done)break;let S=F.value;r?.(S.byteLength);while(c)await new Promise((M)=>{l=M});let N=performance.now();if(!i.write(S))await jt(i);v+=performance.now()-N}h=!0,i.end(),d("compressSourceWaitMs",y),d("compressWriteMs",v)}catch(m){i.destroy(m)}})();try{while(!0){while(a.length){let m=a.shift();if(o-=m.byteLength,c&&o<=4194304){c=!1;let b=l;l=void 0,b?.()}yield m}if(g)break;await new Promise((m)=>{u=m})}if(await E,f)throw f}finally{if(c=!1,l?.(),l=void 0,!g)i.destroy();await E.catch(()=>{return})}}var Xr,qt=null,_i=3145728;var ze=j(()=>{oe();q();Xr=class Xr extends wi{child;childClosed=!1;childExitCode=null;childExitSignal=null;constructor(e){super(),this.child=ki("zstd",e,{stdio:["pipe","pipe","ignore"]}),this.child.stdout.on("data",(t)=>{if(!this.push(t))this.child.stdout.pause()}),this.child.on("error",(t)=>this.destroy(t)),this.child.on("close",(t,r)=>{this.childClosed=!0,this.childExitCode=t,this.childExitSignal=r}),this.child.stdin.on("error",(t)=>this.destroy(t))}_read(){this.child.stdout?.resume()}_transform(e,t,r){if(this.child.stdin.write(e))r();else this.child.stdin.once("drain",()=>r())}_flush(e){this.child.stdin.end();let t=()=>{if(this.childExitCode===0){e();return}e(Error(this.childExitCode!==null?`zstd exited with code ${this.childExitCode}`:`zstd was terminated by signal ${this.childExitSignal}`))};if(this.childClosed)t();else this.child.once("close",t)}_destroy(e,t){try{this.child.kill("SIGTERM")}catch{}t(e)}}});function bt(e,t,r,n){if(n.length===0)return;e.write(n,t,r,"utf8")}function Oe(e,t,r,n){let i=8**(r-1)-1,s=n;if(s<0)s=0;else if(s>i)s=i;if(Number.isSafeInteger(s)){let o=s;for(let c=t+r-2;c>=t;c--)e[c]=48+o%8,o=Math.floor(o/8);e[t+r-1]=0;return}let a=s.toString(8).padStart(r-1,"0");e.write(a,t,r-1,"ascii"),e[t+r-1]=0}function xi(e){let t=0;for(let r=0;r<148;r+=4)t+=e[r]+e[r+1]+e[r+2]+e[r+3];t+=256;for(let r=156;r<X;r+=4)t+=e[r]+e[r+1]+e[r+2]+e[r+3];return t}function Li(e){let t=xi(e);for(let r=153;r>=148;r--)e[r]=48+t%8,t=Math.floor(t/8);e[154]=0,e[155]=32}function Xt(e,t){bt(t,0,100,e.name),Oe(t,100,8,e.mode&4095),Oe(t,108,8,e.uid),Oe(t,116,8,e.gid),Oe(t,124,12,e.size),Oe(t,136,12,Math.max(0,Math.floor(e.mtime))),t[156]=Ti(e.type),bt(t,157,100,e.linkname),t.write("ustar",257,6,"ascii"),t[263]=48,t[264]=48,bt(t,265,32,e.uname),bt(t,297,32,e.gname),Oe(t,329,8,e.devmajor),Oe(t,337,8,e.devminor),Li(t)}function vt(e){let t=Buffer.alloc(X);return Xt(e,t),t}function Ti(e){switch(e){case"file":return 48;case"hardlink":return 49;case"symlink":return 50;case"char":return 51;case"block":return 52;case"dir":return 53;case"fifo":return 54;case"pax":return 120;case"globalPax":return 103;case"longname":return 76;case"longlink":return 75}}function He(e,t){let r=Buffer.byteLength(e)+Buffer.byteLength(t)+3;while(!0){let n=Buffer.byteLength(String(r))+Buffer.byteLength(e)+Buffer.byteLength(t)+3;if(n===r)break;r=n}return Buffer.from(`${r} ${e}=${t}
`,"utf8")}function Zt(e){return Buffer.byteLength(e.name)>100||Buffer.byteLength(e.linkname)>100||e.size>8589934591||e.mtime<0||e.mtime>8589934591||e.uid>2097151||e.gid>2097151}function be(e,t={}){if(!Zt(e))return{preamble:[],header:vt(e)};let r=[];if(Buffer.byteLength(e.name)>100)r.push(He("path",e.name));if(e.linkname.length>0&&Buffer.byteLength(e.linkname)>100)r.push(He("linkpath",e.linkname));if(e.size>8589934591)r.push(He("size",String(e.size)));if(e.mtime<0||e.mtime>8589934591)r.push(He("mtime",String(e.mtime)));if(e.uid>2097151)r.push(He("uid",String(e.uid)));if(e.gid>2097151)r.push(He("gid",String(e.gid)));if(r.length===0)return{preamble:[],header:vt(e)};let n={...e},i=[];if(r.length>0){let s=Buffer.concat(r),o={name:`PaxHeaders/${(t.paxPrefix??"entry").slice(0,80)}`,mode:420,uid:e.uid,gid:e.gid,size:s.length,mtime:e.mtime,type:"pax",linkname:"",uname:e.uname,gname:e.gname,devmajor:0,devminor:0};i.push(vt(o),s);let c=s.length%X;if(c)i.push(Buffer.alloc(X-c));if(n.name=e.name.slice(0,100),n.linkname=e.linkname.slice(0,100),n.size>8589934591)n.size=0;if(n.mtime<0)n.mtime=0;if(n.uid>2097151)n.uid=0;if(n.gid>2097151)n.gid=0}return{preamble:i,header:vt(n)}}var X=512,ve;var $e=j(()=>{ce();ve=Buffer.alloc(X*2)});import{closeSync as sn,constants as nn,createReadStream as $i,openSync as an,readFileSync as Vi}from"node:fs";import{open as Ki}from"node:fs/promises";import*as Ve from"node:path";class tr{depth;items=[];getters=[];putters=[];closed=!1;error;constructor(e){this.depth=e}async push(e){if(this.closed)throw this.error??Error("queue closed");if(this.getters.length>0){this.getters.shift()(e);return}if(this.items.length<this.depth){this.items.push(e);return}await new Promise((t,r)=>{this.putters.push({item:e,resolve:t,reject:r})})}shift(){if(this.items.length>0){let e=this.items.shift(),t=this.putters.shift();if(t)this.items.push(t.item),t.resolve();return Promise.resolve(e)}if(this.closed)return this.error?Promise.reject(this.error):Promise.resolve(void 0);return new Promise((e)=>this.getters.push(e))}close(e){if(this.closed)return;this.closed=!0,this.error=e;for(let t of this.getters.splice(0))t(void 0);for(let t of this.putters.splice(0))t.reject(e??Error("queue closed"))}}function ue(e,t){if(Ve.sep==="/"&&e.startsWith(t)&&e[t.length]==="/")return e.slice(t.length+1);let r=Ve.relative(t,e),n=r===""?".":r;if(n.startsWith(`..${Ve.sep}`)||n==="..")n=e;return n.split(Ve.sep).join("/")}function ee(e){return Math.floor(e.mtimeMs/1e3)}function dn(e){return(e&rr)===Yi}function St(e){return(e&rr)===Gi}function ln(e){return(e&rr)===qi}function Ke(e,t){let r=-e,n=Ji[r]??"EWALK",i=Error(`Cannot access ${t}: ${n} (errno ${r})`);return i.code=n,i.errno=r,i.path=t,i}function nr(e){let t=an(e,it);try{return Vi(t)}finally{sn(t)}}async function un(e){let t=await Ki(e,it);try{return new Uint8Array(await t.readFile())}finally{await t.close()}}function Ct(e){let t=an(e,it);try{return $i(e,{fd:t,autoClose:!0,highWaterMark:262144})}catch(r){throw sn(t),r}}async function*_t(e,t=262144){let r=Buffer.allocUnsafe(t),n=0;for await(let i of e){if(n===0&&i.byteLength>=t){yield i;continue}let s=0;while(s<i.byteLength){let a=Math.min(i.byteLength-s,t-n);if(r.set(i.subarray(s,s+a),n),n+=a,s+=a,n===t)yield r,r=Buffer.allocUnsafe(t),n=0}}if(n>0)yield r.subarray(0,n)}function At(){let e=process.env.FAST_CACHE_SYNC_READ;return e===void 0||e==="auto"?process.platform==="linux":e==="1"}var on=1048576,cn=64,rr=61440,Yi=16384,Gi=32768,qi=40960,Ji,it;var Ne=j(()=>{Ji=process.platform==="darwin"?{2:"ENOENT",12:"ENOMEM",13:"EACCES",20:"ENOTDIR",22:"EINVAL",24:"EMFILE",55:"ENOBUFS",62:"ELOOP",63:"ENAMETOOLONG"}:{2:"ENOENT",12:"ENOMEM",13:"EACCES",20:"ENOTDIR",22:"EINVAL",24:"EMFILE",36:"ENAMETOOLONG",40:"ELOOP",105:"ENOBUFS"};it=nn.O_RDONLY|(nn.O_NOFOLLOW??0)});var hn=`// Native directory walker for the save path.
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
`;var fn=()=>{};import{mkdtempSync as Xi,opendirSync as Zi,rmSync as Qi,writeFileSync as es}from"node:fs";import{createRequire as ts}from"node:module";import{tmpdir as rs}from"node:os";import{join as ir}from"node:path";function is(){if(typeof Bun>"u")return!1;if(process.env.FAST_CACHE_NATIVE_WALK==="0")return!1;if(process.platform==="linux"&&(process.arch==="x64"||process.arch==="arm64"))return!0;return process.env.FAST_CACHE_NATIVE_WALK==="1"}function ss(e){if(process.env.FAST_CACHE_NATIVE_WALK==="1")return!0;let t=0,r=[...e];while(r.length>0){let n=r.pop(),i;try{i=Zi(n)}catch{continue}try{for(;;){let s=i.readSync();if(!s)break;if(t++,t>pn)return!0;if(s.isDirectory())r.push(ir(n,s.name))}}catch{}finally{try{i.closeSync()}catch{}}}return t>pn}function yn(e){if(!is())return;if(e&&e.length>0&&!ss(e))return;if(st!==void 0)return st??void 0;let t;try{let{cc:r}=ns("bun:ffi");t=Xi(ir(rs(),"fast-cache-"));let n=ir(t,"walk.c");es(n,hn,{flag:"wx"});let i=r({source:n,symbols:as});return st=os(i),st}catch{st=null;return}finally{if(t)Qi(t,{recursive:!0,force:!0})}}function os(e){return{symbols:{walkOpen:(t,r,n,i)=>{let s=e.symbols.walkOpen(Buffer.from(`${t}\x00`),(r?1:0)|(n?2:0)|(i?4:0));return s},walkWorkspace:(t,r)=>e.symbols.walkWorkspace(t,Buffer.from(`${r}\x00`)),walkNext:e.symbols.walkNext,walkClose:e.symbols.walkClose,walkCounter:(t,r)=>Number(e.symbols.walkCounter(t,r))}}}function sr(e,t){let r=[],n=new DataView(e.buffer,e.byteOffset,t),i=0;while(i+mn<=t){let s=n.getUint8(i),a=n.getUint8(i+2),o=n.getUint32(i+4,!0),c=n.getUint32(i+8,!0),l=n.getUint32(i+12,!0),u=n.getUint32(i+16,!0),g=n.getUint32(i+20,!0),h=n.getUint32(i+24,!0),f=n.getUint32(i+32,!0)*4294967296+n.getUint32(i+28,!0),y=n.getUint32(i+40,!0)*4294967296+n.getUint32(i+36,!0),v=n.getUint32(i+48,!0)*4294967296+n.getUint32(i+44,!0),E=n.getInt32(i+56,!0)*4294967296+n.getUint32(i+52,!0),m=i+mn,b=m+o+1,F=b+h+1;if(F>t)throw Error("Truncated native walk record");let S=e.toString("utf8",m,m+o),N=h?e.toString("utf8",b,b+h):"";r.push({path:S,kind:cs(s),mode:c,uid:l,gid:u,nlink:g,size:f,ino:y,dev:v,mtime:E,linkname:N,reason:a,errno:s===255?c:0}),i=F}return r}function cs(e){switch(e){case 0:return"dir";case 1:return"file";case 2:return"symlink";case 3:return"other";case 255:return"error";default:throw Error(`Unknown native walk record kind ${e}`)}}var ns,mn=64,gn,st,pn=2048,as;var wn=j(()=>{fn();ns=ts(import.meta.url),gn={getdentsNs:0,statNs:1,sortNs:2,pathNs:3,openNs:4,readlinkNs:5,getdentsCalls:6,statCalls:7,openCalls:8,closeCalls:9,readlinkCalls:10,records:11,readNs:12,readWaitNs:13,readCalls:14,readBytes:15,encodeNs:16,summaryEntries:17,summaryFiles:18,summaryDirs:19,summarySymlinks:20,summaryHardlinks:21,summaryBytes:22,fstatNs:23,fstatCalls:24,pax:25,paxBytes:26};as={walkOpen:{args:["ptr","i32"],returns:"i32"},walkWorkspace:{args:["i32","ptr"],returns:"void"},walkNext:{args:["i32","ptr","i32"],returns:"i32"},walkClose:{args:["i32"],returns:"void"},walkCounter:{args:["i32","i32"],returns:"u64"}}});import{closeSync as ds,lstatSync as kn,openSync as ls,readdirSync as us,readlinkSync as fs,readSync as hs}from"node:fs";import*as Ee from"node:path";async function*Se(e){let{workspace:t,roots:r,signal:n}=e,i=new Set,s=new Set,a=new Map,o={entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0},c=Math.max(0,parseInt(process.env.FAST_CACHE_GC_EVERY??"0",10)),l=0,u=te(),g=0,h=0,f=Math.max(0,parseInt(process.env.FAST_CACHE_SAVE_GC??"0",10))*1024*1024,y=0;function v(C){if(f<=0)return;if(y+=C,y>=f)y=0,globalThis.Bun?.gc?.(!0)}let E=262144,m=Buffer.alloc(E),b=0;function F(){let C=m.subarray(0,b);return v(C.length),m=Buffer.alloc(E),b=0,C}function*S(C){let w=be(C,{paxPrefix:Ee.basename(C.name)||"entry"});for(let p of[...w.preamble,w.header]){if(b&&b+p.length>E)yield F();if(p.length>E)yield p;else m.set(p,b),b+=p.length}}let N;function*M(C){if(!e.reemitParentDirs)return;let w=Ee.dirname(C);if(w===N)return;N=w;let p;try{p=kn(w)}catch{return}if(!p.isDirectory())return;let _=ue(w,t),L={name:_.endsWith("/")?_:`${_}/`,mode:p.mode&4095,uid:p.uid,gid:p.gid,size:0,mtime:ee(p),type:"dir",linkname:"",uname:"",gname:"",devmajor:0,devminor:0};o.entries++,o.directories++,e.onEntry?.(L),yield*S(L)}async function*R(C,w){let p=Ct(C),_=p[Symbol.asyncIterator](),L=w;for(;;){let O=u?performance.now():0,k=await _.next();if(u)h+=performance.now()-O;if(k.done)break;let A=k.value;n?.throwIfAborted();let T=Math.min(A.length,L);if(T>0)L-=T,yield T===A.length?A:A.subarray(0,T);if(L<=0)break}if(p.destroy?.(),await p.cancel?.().catch(()=>{return}),L>0){let O=Buffer.alloc(Math.min(L,1048576));while(L>0){let k=Math.min(L,O.length);L-=k,yield O.subarray(0,k)}}}let z=r.length>1&&!e.disjointRoots,D=[],U,B=0;function H(C,w){if(D.length=0,U=void 0,B=0,e.linkedFilesOnly&&!St(w.mode))throw Error(`Hardlinked file changed type during save: ${C}`);if(e.deferLinkedPath&&w.nlink>1&&St(w.mode))return e.deferLinkedPath(C),!1;let p=ue(C,t);if(z){if(i.has(p))return!1;i.add(p)}if(dn(w.mode)){let k={name:p.endsWith("/")?p:`${p}/`,mode:w.mode&4095,uid:w.uid,gid:w.gid,size:0,mtime:w.mtime,type:"dir",linkname:"",uname:"",gname:"",devmajor:0,devminor:0};o.entries++,o.directories++,e.onEntry?.(k);for(let A of S(k))D.push(A);return!0}if(ln(w.mode)){let k={name:p,mode:511,uid:w.uid,gid:w.gid,size:0,mtime:w.mtime,type:"symlink",linkname:w.linkname??fs(C),uname:"",gname:"",devmajor:0,devminor:0};o.entries++,o.symlinks++,e.onEntry?.(k);for(let A of S(k))D.push(A);return!1}if(!St(w.mode))return!1;if(w.nlink>1){let k=`${w.dev}:${w.ino}`,A=a.get(k);if(A!==void 0&&A!==p){let T={name:p,mode:w.mode&4095,uid:w.uid,gid:w.gid,size:0,mtime:w.mtime,type:"hardlink",linkname:A,uname:"",gname:"",devmajor:0,devminor:0};for(let V of M(C))D.push(V);o.entries++,o.hardlinks++,e.onEntry?.(T);for(let V of S(T))D.push(V);return!1}a.set(k,p)}let _=w.size,L={name:p,mode:w.mode&4095,uid:w.uid,gid:w.gid,size:_,mtime:w.mtime,type:"file",linkname:"",uname:"",gname:"",devmajor:0,devminor:0};for(let k of M(C))D.push(k);o.entries++,o.files++,e.onEntry?.(L),e.onFileBytes?.(_),o.uncompressedBytes+=_;let O=Math.ceil(_/X)*X;if(!Zt(L)){if(b+X>E)D.push(F());Xt(L,m.subarray(b,b+X)),b+=X}else for(let k of S(L))D.push(k);if(O<=E){if(b+O>E)D.push(F());if(_){let k=u?performance.now():0,A=ls(C,it);try{let T=0;while(T<_){let V=hs(A,m,b+T,_-T,null);if(!V)break;T+=V}}finally{ds(A)}if(u)g+=performance.now()-k}b+=O}else{if(b)D.push(F());U=R(C,_),B=O-_}if(c>0&&++l%c===0){let k=globalThis.Bun;if(typeof k?.gc==="function")k.gc(!0)}return!1}let J=performance.now(),x=yn(r);d("nativeWalk",x!==void 0);let P=0,ye=0,I={},_e=Object.entries(gn);if(x&&ms(e)){d("nativeWalkEncode",!0);let C=()=>Buffer.allocUnsafe(1048576),w={},p={},_={};for(let k of[...r].sort()){if(n?.throwIfAborted(),z){if(s.has(k))continue;s.add(k)}let A=x.symbols.walkOpen(k,u,!0,e.deferLinkedPath!==void 0);if(A<0){if(A===-2||A===-20)continue;throw Ke(A,k)}x.symbols.walkWorkspace(A,t);try{for(;;){let T=C(),V=x.symbols.walkNext(A,T,T.length);if(V===0)break;if(V<0)throw Ke(V,k);v(V);let Y=0;while(Y+8<=V){let ut=T[Y],De=T.readUInt32LE(Y+4),Ie=Y+8;if(Ie+De>V)throw Error("Truncated native encode segment");if(ut===0){if(De)yield T.subarray(Ie,Ie+De)}else for(let ft of sr(T.subarray(Ie,Ie+De),De)){let Ue=ft.reason,di=u?performance.now():0;H(ft.path,ft);for(let It of D)yield It;if(U){for await(let It of U)yield It;if(B)yield Buffer.alloc(B)}if(b)yield F();if(w[Ue]=(w[Ue]??0)+1,p[Ue]=(p[Ue]??0)+ft.size,u)_[Ue]=(_[Ue]??0)+performance.now()-di}Y=Ie+De}}}finally{for(let[T,V]of _e){let Y=x.symbols.walkCounter(A,V);I[T]=(I[T]??0)+Y}x.symbols.walkClose(A)}}let L=I.summaryBytes??0;if(L)e.onFileBytes?.(L);o.entries+=I.summaryEntries??0,o.files+=I.summaryFiles??0,o.directories+=I.summaryDirs??0,o.symlinks+=I.summarySymlinks??0,o.hardlinks+=I.summaryHardlinks??0,o.uncompressedBytes+=L;let O=["none","error","type","hardlink","meta","fd"];for(let[k,A]of Object.entries(w)){let T=O[Number(k)]??`reason${k}`;d(`fallback.${T}.count`,A),d(`fallback.${T}.bytes`,p[Number(k)]??0),d(`fallback.${T}.ms`,_[Number(k)]??0)}}else if(x){let C=Buffer.allocUnsafe(262144);for(let w of[...r].sort()){if(n?.throwIfAborted(),z){if(s.has(w))continue;s.add(w)}let p=x.symbols.walkOpen(w,u);if(p<0){if(p===-2||p===-20)continue;throw Ke(p,w)}try{for(;;){let _=u?performance.now():0,L=x.symbols.walkNext(p,C,C.length);if(u)P+=performance.now()-_;if(L===0)break;if(L<0)throw Ke(L,w);let O=u?performance.now():0,k=sr(C,L);if(u)ye+=performance.now()-O;for(let A of k){if(n?.throwIfAborted(),A.kind==="error")throw Ke(-A.errno,A.path);H(A.path,A);for(let T of D)yield T;if(U){if(yield*U,B)yield Buffer.alloc(B)}}}}finally{if(u)for(let[_,L]of _e)I[_]=(I[_]??0)+x.symbols.walkCounter(p,L);x.symbols.walkClose(p)}}}else{let C=[...r].sort().reverse();while(C.length>0){n?.throwIfAborted();let w=C.pop();if(z){if(s.has(w))continue;s.add(w)}let p;try{p=kn(w)}catch(O){let k=O.code;if(k==="ENOENT"||k==="ENOTDIR")continue;throw O}let _=H(w,{mode:p.mode,size:p.size,uid:p.uid,gid:p.gid,mtime:ee(p),nlink:p.nlink,ino:p.ino,dev:p.dev});for(let O of D)yield O;if(U){if(yield*U,B)yield Buffer.alloc(B)}if(!_)continue;let L;try{L=us(w)}catch(O){let k=O.code;if(k==="ENOENT"||k==="ENOTDIR"||k==="EACCES")continue;throw O}L.sort();for(let O=L.length-1;O>=0;O--)C.push(Ee.sep==="/"&&w!=="/"?`${w}/${L[O]}`:Ee.join(w,L[O]))}}if(u){d("nativeWalkFfiMs",P),d("nativeWalkDecodeMs",ye),d("saveReadMs",g),d("saveLargeReadMs",h);for(let[C,w]of Object.entries(I))d(`nativeWalk.${C}`,w)}if(b)yield m.subarray(0,b);if(e.emitEnd!==!1)yield ve;if(te())d("iterativeWalkMs",performance.now()-J);e.onStats?.(o)}function ms(e){return process.env.FAST_CACHE_NATIVE_ENCODE!=="0"&&!e.onEntry&&!e.linkedFilesOnly&&(!e.deferLinkedPath||e.disjointRoots===!0)&&!e.reemitParentDirs&&(e.roots.length===1||e.disjointRoots===!0)}var at=j(()=>{q();wn();$e();Ne()});import{lstatSync as ps,readdirSync as gs,readlinkSync as ys}from"node:fs";import*as Ye from"node:path";async function*ws(e){let{workspace:t,roots:r,signal:n}=e,i=new tr(Math.max(1,parseInt(process.env.FAST_CACHE_PREFETCH??String(cn),10))),s={entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0},a=Math.max(0,parseInt(process.env.FAST_CACHE_GC_EVERY??"0",10)),o=At(),c=te();if(o){yield*Se(e);return}let l=0,u=performance.now(),g=0,h=(async()=>{let m=new Set,b=new Set,F=new Map,S=async(N)=>{n?.throwIfAborted();let M=Ye.resolve(N);if(b.has(M))return;b.add(M);let R;try{R=ps(M)}catch(B){let H=B.code;if(H==="ENOENT"||H==="ENOTDIR")return;throw B}if(e.linkedFilesOnly&&!R.isFile())throw Error(`Hardlinked file changed type during save: ${M}`);if(e.deferLinkedPath&&R.nlink>1&&R.isFile()){e.deferLinkedPath(M);return}let z=ue(M,t);if(m.has(z))return;if(m.add(z),R.isDirectory()){let H={name:z.endsWith("/")?z:`${z}/`,mode:R.mode&4095,uid:R.uid,gid:R.gid,size:0,mtime:ee(R),type:"dir",linkname:"",uname:"",gname:"",devmajor:0,devminor:0};s.entries++,s.directories++,e.onEntry?.(H),await i.push(H);let J;try{J=gs(M)}catch(x){let P=x.code;if(P==="ENOENT"||P==="ENOTDIR"||P==="EACCES")return;throw x}J.sort();for(let x of J)await S(Ye.join(M,x));return}if(R.isSymbolicLink()){let B=ys(M),H={name:z,mode:511,uid:R.uid,gid:R.gid,size:0,mtime:ee(R),type:"symlink",linkname:B,uname:"",gname:"",devmajor:0,devminor:0};s.entries++,s.symlinks++,e.onEntry?.(H),await i.push(H);return}if(!R.isFile())return;if(R.nlink>1){let B=`${R.dev}:${R.ino}`,H=F.get(B);if(H!==void 0){let J={name:z,mode:R.mode&4095,uid:R.uid,gid:R.gid,size:0,mtime:ee(R),type:"hardlink",linkname:H,uname:"",gname:"",devmajor:0,devminor:0};s.entries++,s.hardlinks++,e.onEntry?.(J),await i.push(J);return}F.set(B,z)}let D=R.size,U={name:z,mode:R.mode&4095,uid:R.uid,gid:R.gid,size:D,mtime:ee(R),type:"file",linkname:"",uname:"",gname:"",devmajor:0,devminor:0,absolute:M};if(D<=on)if(o)if(c){let B=performance.now();U.data=nr(M),g+=performance.now()-B}else U.data=nr(M);else U.prefetch=un(M),U.prefetch.catch(()=>{return});s.entries++,s.files++,e.onEntry?.(U),await i.push(U)};try{let N=[...r].sort();for(let M of N)await S(M);i.close(),d("producerMs",performance.now()-u),d("producerReadMs",g)}catch(N){throw i.close(N),N}})();function*f(m){let b=be(m,{paxPrefix:Ye.basename(m.name)||"entry"});for(let F of b.preamble)yield F;yield b.header}let y=async function*(m,b){if(b===0)return;let F=Ct(m),S=b;for await(let N of F){n?.throwIfAborted();let M=N,R=Math.min(M.length,S);if(R>0)S-=R,yield R===M.length?M:M.subarray(0,R);if(S<=0)break}if(F.destroy?.(),await F.cancel?.().catch(()=>{return}),S>0){let N=Buffer.alloc(Math.min(S,1048576));while(S>0){let M=Math.min(S,N.length);S-=M,yield N.subarray(0,M)}}},v=0,E=performance.now();try{while(!0){let m=await i.shift();if(!m)break;n?.throwIfAborted();for(let S of f(m))yield S;if(m.type!=="file")continue;e.onFileBytes?.(m.size),s.uncompressedBytes+=m.size;let b=0;if(m.data){let S=m.data,N=Math.min(S.byteLength,m.size);if(N>0)b=N,yield N===S.byteLength?S:S.subarray(0,N)}else if(m.prefetch){let S=c?performance.now():0,N=await m.prefetch;if(c)v+=performance.now()-S;let M=Math.min(N.byteLength,m.size);if(M>0)b=M,yield M===N.byteLength?N:N.subarray(0,M)}else if(m.absolute)for await(let S of y(m.absolute,m.size))b+=S.byteLength,yield S;if(b<m.size){let S=m.size-b,N=Buffer.alloc(Math.min(S,1048576));while(S>0){let M=Math.min(S,N.length);S-=M,yield N.subarray(0,M)}}let F=m.size%X;if(F!==0)yield Buffer.alloc(X-F);if(a>0&&++l%a===0){let S=globalThis.Bun;if(typeof S?.gc==="function")S.gc(!0)}}if(e.emitEnd!==!1)yield ve;d("consumerMs",performance.now()-E),d("consumerReadMs",v),e.onStats?.(s)}finally{i.close(),await h.catch(()=>{return})}}async function*ar(e){yield*_t(ws(e))}var or=j(()=>{q();$e();at();Ne()});import{opendirSync as ks}from"node:fs";import*as bn from"node:path";function bs(e,t){let r=0,n=[...e];while(n.length>0){let i=n.pop(),s;try{s=ks(i)}catch{continue}try{for(;;){let a=s.readSync();if(!a)break;if(r++,r>t)return!1;if(a.isDirectory())n.push(bn.join(i,a.name))}}catch{}finally{try{s.closeSync()}catch{}}}return!0}function Fe(e){if(e.linkedFilesOnly||e.reemitParentDirs)return Se(e);if(!At()&&process.platform==="darwin"&&(process.env.FAST_CACHE_SYNC_READ===void 0||process.env.FAST_CACHE_SYNC_READ==="auto")&&bs(e.roots,1024))return Se(e);return ar(e)}var xt=j(()=>{Ne();at();or()});import{createReadStream as vs,lstatSync as cr,mkdtempSync as Es,readFileSync as Ss,readdirSync as dr,rmSync as vn}from"node:fs";import{spawn as Cs}from"node:child_process";import{cpus as _s,tmpdir as As}from"node:os";import*as pe from"node:path";function Lt(e,t,r){return Se({workspace:e.workspace,roots:t,signal:e.signal,disjointRoots:!0,linkedFilesOnly:!0,reemitParentDirs:!0,emitEnd:!1,onEntry:e.onEntry,onStats:(n)=>ot(r,n)})}function xs(){return{entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0}}function Tt(e){try{let t=JSON.parse(Ss(e,"utf8"));if(!Array.isArray(t.linkedPaths)||!t.stats)throw Error("Invalid fragment sidecar");return t}catch(t){throw Error(`Cannot read fragment metadata: ${e}`,{cause:t})}}function ot(e,t){e.entries+=t.entries,e.files+=t.files,e.directories+=t.directories,e.symlinks+=t.symlinks,e.hardlinks+=t.hardlinks,e.uncompressedBytes+=t.uncompressedBytes}function Ls(e){let t=0,r=[e];while(r.length>0){let n=r.pop(),i;try{i=cr(n)}catch{continue}if(i.isDirectory()){let s;try{s=dr(n)}catch{continue}for(let a of s)r.push(pe.join(n,a))}else if(i.isFile())t+=i.size}return t}function lr(e,t){let r=0,n=[...e];while(n.length>0){let i=n.pop(),s;try{s=cr(i)}catch{continue}if(r+=1024,r>t)return!1;if(s.isDirectory()){let a;try{a=dr(i)}catch{continue}for(let o of a)n.push(pe.join(i,o))}else if(s.isFile()){if(r+=s.size,r>t)return!1}}return!0}function Ts(e,t,r,n){let i=[],s=0;for(let a=0;a<r;a++){let o=r-a;if(o===1){i.push(e.slice(s));break}let c=0;for(let y=s;y<e.length;y++)c+=t[y]??0;let l=c/o,u=a===0&&n>0?l*Math.min(1,n):l,g=[],h=0,f=e.length-(o-1);while(s<f)if(g.push(e[s]),h+=t[s]??0,s++,h>=u)break;i.push(g)}return i}function Ge(e){let t=e.roots[0];if(process.env.FAST_CACHE_FRAGMENT_READY!=="1")return null;if(process.env.FAST_CACHE_PARALLEL_SAVE==="0")return null;if(!t||process.platform!=="linux"&&process.platform!=="darwin"||e.roots.length!==1)return null;let r;try{r=cr(t)}catch{return null}if(!r.isDirectory())return null;let n=dr(t).sort(),i=Math.max(2,parseInt(process.env.FAST_CACHE_PARALLEL_MIN_CHILDREN??"64",10));if(n.length<i)return null;let s=parseInt(process.env.FAST_CACHE_PARALLEL_WORKERS??"0",10),a=Math.min(s>0?s:Math.min(4,Math.max(1,_s().length-1)),n.length);if(a<2)return null;let o=n.map((h)=>pe.join(t,h)),c=Math.max(0,parseFloat(process.env.FAST_CACHE_FIRST_FRAME_FRACTION??"0.5")||0),l=process.env.FAST_CACHE_PARALLEL_BALANCE!=="0",u,g=[];if(l){let h=o.map(Ls);u=Ts(o,h,a,c);let f=new Map;o.forEach((y,v)=>f.set(y,h[v])),g=u.map((y)=>y.reduce((v,E)=>v+(f.get(E)??0),0))}else{let h=Math.ceil(n.length/a);u=[];for(let f=0;f<n.length;f+=h)u.push(o.slice(f,f+h))}return{root:t,rootStat:r,children:n,groups:u,estimatedBytes:g}}async function*ur(e,t){let r=t===void 0?Ge(e):t;if(!r){yield*Fe(e);return}let{root:n,rootStat:i,groups:s}=r,a=Es(pe.join(As(),"fast-cache-frag-")),o=process.env.FAST_CACHE_FRAGMENT_SCRIPT||"",c=o?[o,"--write-fragment"]:["--write-fragment"],l=s.map((u,g)=>{let h=pe.join(a,`${g}.tar`),f=pe.join(a,`${g}.hardlinks.json`),y=Cs(process.execPath,[...c,h,e.workspace,...u],{env:{...process.env,FAST_CACHE_DEFERRED_HARDLINKS:f},stdio:["ignore","ignore","pipe"]}),v=[];y.stderr?.on("data",(m)=>v.push(m));let E=new Promise((m,b)=>{y.on("error",b),y.on("exit",(F)=>m(F??1))});return{child:y,output:h,sidecar:f,exited:E,stderr:v}});try{let u=ue(n,e.workspace),g={name:u.endsWith("/")?u:`${u}/`,mode:i.mode&4095,uid:i.uid,gid:i.gid,size:0,mtime:ee(i),type:"dir",linkname:"",uname:"",gname:"",devmajor:0,devminor:0},h=be(g,{paxPrefix:pe.basename(g.name)||"entry"});for(let v of h.preamble)yield v;yield h.header;for(let v of l){let E=await v.exited;if(E!==0)throw Error(`Save fragment failed (${E}): ${Buffer.concat(v.stderr).toString("utf8").slice(-2e3)}`);let m=vs(v.output);for await(let b of m)yield b;vn(v.output,{force:!0})}let f=[],y=xs();for(let v of l){let E=Tt(v.sidecar);ot(y,E.stats);for(let m of E.linkedPaths)f.push(m)}if(f.length)yield*Lt(e,f,y);if(y.entries++,y.directories+=1,e.emitEnd!==!1)yield ve;d("parallelFragments",s.length),d("deferredHardlinks",y.hardlinks),e.onStats?.(y)}finally{for(let u of l)if(u.child.exitCode===null)u.child.kill("SIGKILL");vn(a,{recursive:!0,force:!0})}}var fr=j(()=>{q();$e();at();xt();Ne()});function En(e,t){if((process.platform==="linux"||process.platform==="darwin")&&e.roots.length===1&&process.env.FAST_CACHE_PARALLEL_SAVE!=="0")return _t(ur(e,t));return Fe(e)}var Mt=j(()=>{Ne();fr();xt();Ne();at();or();xt();fr()});import{createWriteStream as za,writeFileSync as Ha}from"node:fs";async function oi(e,t,r){let n=performance.now(),i=process.cpuUsage(),s=za(e,{highWaterMark:1048576}),a=process.env.FAST_CACHE_DEFERRED_HARDLINKS,o=[],c,l={workspace:t,roots:r,disjointRoots:!0,deferLinkedPath:a?(f)=>o.push(f):void 0,emitEnd:!1,onStats:(f)=>{c=f}},u=process.env.FAST_CACHE_FRAGMENT_COMPRESSION,g=Fe(l),h=u==="zstd"||u==="gzip"?Re(g,u==="gzip"?"gzip":"zstd-without-long"):g;try{for await(let f of h)if(!s.write(f))await new Promise((y,v)=>{s.once("drain",y),s.once("error",v)})}finally{await new Promise((f,y)=>s.end((v)=>v?y(v):f()))}if(a){let f=process.cpuUsage(i);Ha(a,JSON.stringify({linkedPaths:o,cpuUserMs:f.user/1e3,cpuSystemMs:f.system/1e3,wallMs:performance.now()-n,stats:c??{entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0}}))}}var ci=j(()=>{Mt();ze();oe()});var Qe={timeOriginMs:performance.timeOrigin,firstModulePerfMs:performance.now(),firstModuleEpochMs:performance.timeOrigin+performance.now()};function Ut(e){let t=process.env[e];if(t===void 0||t==="")return;let r=Number(t);return Number.isFinite(r)&&r>0?r:void 0}function Ae(e){return Math.round(e*10)/10}function xr(e,t){let r=Ut("FAST_CACHE_SPAWN_EPOCH_MS"),n=Ut("FAST_CACHE_BOOTSTRAP_LOADED_MS"),i=Ut("FAST_CACHE_BOOTSTRAP_HANDOFF_MS"),s=r??Qe.timeOriginMs,a=Qe.timeOriginMs+t,o={};if(n!==void 0)o.startupSpawnToBootstrapLoadedMs=Ae(n-s),o.startupBootstrapLoadedToHandoffMs=i!==void 0?Ae(i-n):0;else o.startupSpawnToBootstrapLoadedMs=0,o.startupBootstrapLoadedToHandoffMs=0;if(i!==void 0)o.startupHandoffToRuntimeMs=Ae(Qe.timeOriginMs-i);else o.startupHandoffToRuntimeMs=0;return o.startupRuntimeToFirstModuleMs=Ae(Qe.firstModulePerfMs),o.startupFirstModuleToEntryMs=Ae(e-Qe.firstModulePerfMs),o.startupEntryToMetricsBeginMs=Ae(t-e),o.startupSpawnToMetricsBeginMs=Ae(a-s),o}var Wt=globalThis.fetch;if(process.platform!=="win32"&&process.env.FAST_CACHE_PRECONNECT!=="0"&&Wt&&typeof Wt.preconnect==="function")for(let e of["ACTIONS_RESULTS_URL","ACTIONS_CACHE_URL"]){let t=process.env[e];if(!t)continue;try{let r=Wt.preconnect(t);if(r&&typeof r.catch==="function")r.catch(()=>{return})}catch{}}he();q();he();q();function mi(){let e=process.env.GITHUB_SERVER_URL;if(!e)return!1;let t=new URL(e).hostname.toLowerCase();return t!=="github.com"&&![".ghe.com",".localhost"].some((r)=>t.endsWith(r))}function rt(){if(mi())return"v1";return process.env.ACTIONS_CACHE_SERVICE_V2?"v2":"v1"}function gt(){if(rt()==="v2")return process.env.ACTIONS_RESULTS_URL||"";return process.env.ACTIONS_CACHE_URL||process.env.ACTIONS_RESULTS_URL||""}function Ur(){if(rt()==="v2")return!!process.env.ACTIONS_RESULTS_URL;return!!process.env.ACTIONS_CACHE_URL}var pi=["none","read","write","write-only"];function yt(){return(process.env.ACTIONS_CACHE_MODE||"").trim().toLowerCase()}function Wr(e=yt()){if(!pi.includes(e))return!0;return e==="write"||e==="write-only"}function Me(){let e=process.env.ACTIONS_RUNTIME_TOKEN;if(!e)throw Error("Unable to get the ACTIONS_RUNTIME_TOKEN env variable");return e}he();oe();ce();q();ze();import{chmodSync as Ro,closeSync as Oo,constants as Ri,fchmodSync as No,futimesSync as Fo,lstatSync as Po,mkdirSync as Bo,openSync as Do,realpathSync as Io,unlinkSync as Uo,utimesSync as Wo,writeSync as zo,writevSync as Ho}from"node:fs";ce();q();$e();import{createRequire as Mi}from"node:module";var bo=Mi(import.meta.url);var Yo=Promise.resolve();var Go=Ri.O_NOFOLLOW??0;ce();import{readdir as Oi,realpath as Ni,stat as Qr}from"node:fs/promises";import*as er from"node:os";import*as W from"node:path";var Fi=/[*?[]/;function Et(){let e=process.env.GITHUB_WORKSPACE;return e?W.resolve(e):process.cwd()}function Pi(e){if(e==="~")return er.homedir();if(e.startsWith("~/")||e.startsWith("~\\"))return W.join(er.homedir(),e.slice(2));return e}function Bi(e){let t=e.trim();if(!t)return t;t=Pi(t);let r=t.split(/[\\/]+/);for(let n=0;n<r.length;n++){if(r[n]==="..")throw new me(`Invalid pattern '${e}'. Relative pathing '.' and '..' is not allowed.`);if(r[n]==="."&&n!==0)throw new me(`Invalid pattern '${e}'. Relative pathing '.' and '..' is not allowed.`)}return t}function Di(e){let t=e.trim(),r=!1;while(t.startsWith("!"))r=!r,t=t.slice(1).trim();return{negate:r,value:t}}function Ii(e,t){return W.isAbsolute(e)?W.normalize(e):W.resolve(t,e)}function Ui(e){return Fi.test(e)}function Wi(e){let t=e.replace(/\\/g,"/"),r="";for(let n=0;n<t.length;n++){let i=t[n];if(i==="*")if(t[n+1]==="*")if(n++,t[n+1]==="/")n++,r+="(?:.*/)?";else r+=".*";else r+="[^/]*";else if(i==="?")r+="[^/]";else if(i==="["){let s=n+1;if(t[s]==="!"||t[s]==="^")s++;if(t[s]==="]")s++;while(s<t.length&&t[s]!=="]")s++;if(s>=t.length)r+="\\[";else{let a=t.slice(n+1,s);if(a.startsWith("!"))a=`^${a.slice(1)}`;r+=`[${a}]`,n=s}}else if("\\^$+.|(){}".includes(i))r+=`\\${i}`;else r+=i}return new RegExp(`^${r}$`)}function en(e,t){let r=e.replace(/\\/g,"/"),n=t.replace(/\\/g,"/"),i=globalThis.Bun;if(i?.Glob)try{return new i.Glob(r).match(n)}catch{}return Wi(r).test(n)}async function zi(e,t){let r=globalThis.Bun;if(!r?.Glob)return Hi(e,t);let n=[],i=new r.Glob(e);for await(let s of i.scan({cwd:t,dot:!0,onlyFiles:!1,followSymlinks:!1,absolute:!1}))n.push(s);return n}async function tn(e,t,r,n,i){i?.throwIfAborted();let s;try{s=await Ni(e)}catch{s=e}if(n.has(s))return;n.add(s);let a;try{a=await Oi(e,{withFileTypes:!0})}catch{return}for(let o of a){let c=W.join(e,o.name),l=W.relative(e,c).split(W.sep).join("/");if(en(t,l))r.push(c);if(o.isDirectory())await tn(c,t,r,n,i)}}async function Hi(e,t){let r=[];return await tn(t,e.split(W.sep).join("/"),r,new Set),r}async function Qt(e){try{return await Qr(e),!0}catch{return!1}}async function rn(e,t=Et(),r){let n=[],i=[];for(let c of e){if(!c)continue;let l=c.trim();if(!l||l.startsWith("#"))continue;let{negate:u,value:g}=Di(l);if(!g)continue;let h=Bi(g),f=Ii(h,t);if(u)i.push(f);else n.push(f)}let s=new Set;for(let c of n){r?.throwIfAborted();let l=W.parse(c),g=c.slice(l.root.length).split(W.sep).filter(Boolean),h=0;for(let m of g){if(Ui(m))break;h++}let f=h>0?W.join(l.root,...g.slice(0,h)):l.root;if(h===g.length){if(await Qt(f))s.add(f);continue}let y=g.slice(h).join("/")||"**",v;try{v=await Qr(f)}catch{continue}if(!v.isDirectory())continue;let E=await zi(y,f);for(let m of E){let b=W.resolve(f,m);if(await Qt(b))s.add(b)}if(/(^|\/)\*\*$/.test(y)&&await Qt(f))s.add(f)}let a=[];for(let c of[...s].sort()){let l=!1;for(let u of i)if(en(u,c)){l=!0;break}if(!l)a.push(c)}let o=a.map((c)=>{let l=W.relative(t,c);return l===""?".":l.split(W.sep).join("/")});return{roots:a,names:o,workspace:t}}oe();q();ze();$e();Mt();import{createReadStream as Sn,createWriteStream as Ms,mkdtempSync as Rs,rmSync as Cn,statSync as Rt}from"node:fs";import{pipeline as Os}from"node:stream/promises";import{spawn as Ns}from"node:child_process";import*as Pe from"node:path";import{tmpdir as Fs}from"node:os";function Ps(){return{entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0}}function Bs(e){let t=Buffer.allocUnsafe(8+e.byteLength);return t.writeUInt32LE(407710288,0),t.writeUInt32LE(e.byteLength,4),Buffer.from(e).copy(t,8),t}function qe(e){return Bs(Buffer.from(JSON.stringify(e),"utf8"))}var hr=new Uint8Array([81,42,77,24,0,0,0,0]);async function _n(e,t){async function*r(){yield*e}let n=[];for await(let i of Re(r(),t))n.push(Buffer.from(i));return Buffer.concat(n)}function Ds(e,t){let r=ue(t.root,e.workspace);return{name:r.endsWith("/")?r:`${r}/`,mode:t.rootStat.mode&4095,uid:t.rootStat.uid,gid:t.rootStat.gid,size:0,mtime:ee(t.rootStat),type:"dir",linkname:"",uname:"",gname:"",devmajor:0,devminor:0}}function Is(e){let t=be(e,{paxPrefix:Pe.basename(e.name)||"entry"});return[...t.preamble,t.header]}function An(e,t,r){if(t==="gzip")return;let n=r===void 0?Ge(e):r;if(!n)return;return Us(e,n)}async function*Us(e,t){let r=Ds(e,t),n=Rs(Pe.join(Fs(),"fast-cache-frame-")),i=process.env.FAST_CACHE_FRAGMENT_SCRIPT||"",s=i?[i,"--write-fragment"]:["--write-fragment"],a=t.groups.map((x,P)=>({index:P,group:x,output:Pe.join(n,`${P}.zst`),sidecar:Pe.join(n,`${P}.json`),stderr:[],settledBytes:0,readBytes:0,removed:!1,started:!1})),o=Ps(),c=[],l=0,u=0,g=0,h=4194304,f=0,y=0,v=0,E=0,m=0,b=0,F=0,S=0,N=0,M=[];function R(){if(!te())return;let x=0;for(let P of a){if(P.removed)continue;try{x+=Rt(P.output).size}catch{}}if(E++,x<=v)return;v=x;try{let P=process.memoryUsage();m=P.heapUsed,b=P.arrayBuffers,F=P.external,S=P.rss}catch{}}let z=Math.max(1,Math.min(a.length,parseInt(process.env.FAST_CACHE_FRAGMENT_CONCURRENCY??"0",10)||a.length)),D=0,U=0,B=0,H=!1;function J(){while(!H&&B<a.length&&D<z){let x=a[B++];if(x.started=!0,D++,D>U)U=D;let P=Ns(process.execPath,[...s,x.output,e.workspace,...x.group],{env:{...process.env,FAST_CACHE_FRAGMENT_COMPRESSION:"zstd",FAST_CACHE_ZSTD_WORKERS:"0",FAST_CACHE_DEFERRED_HARDLINKS:x.sidecar},stdio:["ignore","ignore","pipe"]});x.child=P,P.stderr?.on("data",(I)=>x.stderr.push(I));let ye=new Promise((I,_e)=>{P.on("error",_e),P.on("exit",(C)=>I(C??1))});x.exited=ye,ye.then((I)=>{if(D--,I!==0)H=!0;else{try{x.settledBytes=Rt(x.output).size}catch{x.settledBytes=0}if(f+=x.settledBytes,M.push(x.settledBytes),u+=x.settledBytes,u>g)g=u;R()}J()}).catch(()=>{D--,H=!0,J()})}}J();try{yield qe({t:"FCA",v:1});let P=await _n(Is(r),"zstd-without-long");yield qe({t:"f",k:"root",n:P.byteLength}),yield P;for(let C of a){J();let w=C.exited;if(!w)throw Error(`Save fragment ${C.index} was never started`);let p=await w;if(p!==0)throw Error(`Save fragment failed (${p}): ${Buffer.concat(C.stderr).toString("utf8").slice(-2e3)}`);let _=Tt(C.sidecar);ot(o,_.stats),l+=(_.cpuUserMs??0)+(_.cpuSystemMs??0);for(let T of _.linkedPaths)c.push(T);u-=C.settledBytes,C.settledBytes=0;let L=Rt(C.output).size;yield qe({t:"f",k:"fragment",n:L}),R();let k=Sn(C.output),A=0;for await(let T of k){if(y+=T.byteLength,C.readBytes+=T.byteLength,T.byteLength>N)N=T.byteLength;if(A+=T.byteLength,A>=h)A=0,R();yield T}C.removed=!0,Cn(C.output,{force:!0}),R()}if(c.length){let C=Lt(e,c,o),w=Pe.join(n,"linked.zst");await Os(Re(C,"zstd-without-long"),Ms(w)),yield qe({t:"f",k:"links",n:Rt(w).size}),yield*Sn(w)}let I=await _n([ve],"zstd-without-long");yield qe({t:"f",k:"tail",n:I.byteLength}),yield I,o.entries++,o.directories+=1,ne("archive.uncompressed",o.uncompressedBytes),e.onFileBytes?.(o.uncompressedBytes),yield qe({t:"end"}),d("parallelFragments",t.groups.length),d("frameEstimatedBytes",t.estimatedBytes),d("frameConcurrencyLimit",z),d("frameConcurrencyMax",U),d("deferredHardlinks",o.hardlinks),d("framedArchive",!0),d("frameWorkerCpuMs",l),d("frameOrderWaitMaxBytes",g),d("frameSpoolWrittenBytes",f),d("frameSpoolReadBytes",y),d("frameSpoolMaxBytes",v),d("frameSpoolSamples",E),d("frameSpoolMaxHeapUsedBytes",m),d("frameSpoolMaxArrayBuffersBytes",b),d("frameSpoolMaxExternalBytes",F),d("frameSpoolMaxRssBytes",S),d("frameSpoolMaxReadChunkBytes",N),d("frameSpoolFragmentBytes",M),e.onStats?.(o)}finally{for(let x of a)if(x.child&&x.child.exitCode===null)x.child.kill("SIGKILL");Cn(n,{recursive:!0,force:!0})}}q();ze();oe();import{createHash as zs}from"node:crypto";import{accessSync as Hs,constants as $s,statSync as Vs}from"node:fs";import*as xn from"node:path";function Ks(e){let t=globalThis.Bun?.CryptoHasher;if(t)try{return new t("sha256").update(e).digest("hex")}catch{}return zs("sha256").update(e).digest("hex")}function Ot(e,t,r=!1,n=process.platform){let i=e.slice();if(t)i.push(t);if(n==="win32"&&!r)i.push("windows-only");return i.push(zr),Ks(i.join("|"))}function Ys(e){let t=process.env.PATH??"",r=process.platform==="win32"?";":":",n=process.platform==="win32"?(process.env.PATHEXT??".EXE;.CMD;.BAT;.COM").split(";"):[""];for(let i of t.split(r)){if(!i)continue;for(let s of n){let a=xn.join(i,`${e}${s}`);try{if(!Vs(a).isFile())continue;if(process.platform!=="win32")Hs(a,$s.X_OK);return a}catch{}}}return}function mr(){let e=(process.env.FAST_CACHE_COMPRESSION??"").trim().toLowerCase();if(e==="gzip")return"gzip";if(e==="zstd"||e==="zstd-without-long")return"zstd-without-long";let t=globalThis.Bun?.which;if(typeof t==="function")try{if(t("zstd"))return"zstd-without-long";return"gzip"}catch{}return Ys("zstd")?"zstd-without-long":"gzip"}oe();ce();he();he();oe();ce();q();q();import*as Ft from"node:https";import*as Rn from"node:tls";var Gs=[8,0,3,6,19,31,12,4,11,14,5,32,2,10,7,13,15,30,1,18,9,16,17],pr=Gs.map((e)=>`productionresultssa${e}.blob.core.windows.net`),Ln=0,qs=50,Js=120,js=3e3,Xs=3e4;function Tn(){let e=process.env.FAST_CACHE_PRECONNECT_COUNT,t=e===void 0?Ln:Number(e);if(!Number.isFinite(t))return pr.slice(0,Ln);return pr.slice(0,Math.max(0,Math.min(pr.length,Math.floor(t))))}function On(){let e=Number(process.env.FAST_CACHE_PRECONNECT_WAIT_MS);return Number.isFinite(e)&&e>=0?e:Js}var fe=!1,gr=0,Je=0,de,Ce,je,Nt=[],ct=0,Mn=0;function Zs(){if(process.platform==="win32")return!0;if(process.env.FAST_CACHE_PRECONNECT==="0")return!0;for(let e of["HTTPS_PROXY","https_proxy","HTTP_PROXY","http_proxy","ALL_PROXY","all_proxy"])if(process.env[e])return!0;if(typeof Bun>"u"||typeof Bun.connect!=="function")return!0;return!1}function Qs(){let e=Number(process.env.FAST_CACHE_PRECONNECT_THRESHOLD_MS);return Number.isFinite(e)&&e>=0?e:qs}function ea(e,t){let r=performance.now();return new Promise((n,i)=>{let s=!1,a=setTimeout(()=>{if(s)return;s=!0,i(Error("TCP probe timed out"))},3e3);a.unref?.();let o=Bun.connect;o({hostname:e,port:t,socket:{open(c){if(s)return;s=!0,clearTimeout(a);let l=performance.now()-r;try{if(typeof c.end==="function")c.end();else c.terminate?.()}catch{}n(l)},data(){},close(){},error(){}}}).catch((c)=>{if(s)return;s=!0,clearTimeout(a),i(c)})})}function dt(e){if(e.timer)clearTimeout(e.timer),e.timer=void 0;try{e.socket.destroy()}catch{}}function yr(){if(je)clearTimeout(je),je=void 0;Nt=[]}function ta(e,t,r){let n=Rn.connect({host:e,port:443,servername:e,rejectUnauthorized:!0,ALPNProtocols:["http/1.1"]}),i={host:e,socket:n,ready:Promise.resolve()};i.ready=new Promise((s,a)=>{i.timer=setTimeout(()=>{if(i.readyMs!==void 0||i.error)return;i.error="preconnect timed out",dt(i),a(Error(i.error))},js),i.timer.unref?.(),n.once("secureConnect",()=>{if(i.error)return;if(i.timer)clearTimeout(i.timer),i.timer=void 0;i.readyMs=performance.now()-r,s()}),n.once("error",(o)=>{if(i.error)return;if(i.timer)clearTimeout(i.timer),i.timer=void 0;i.error=String(o),a(o)})}),i.ready.catch(()=>{return}),n.on("error",()=>{return}),t.set(e,i),ct++,d("uploadPreconnectLaunched",ct)}function ra(e){let t=new Map,r=performance.now();Mn=e.length,ct=0,Nt=e.slice(),d("uploadPreconnectPlanned",Mn),d("uploadPreconnectLaunched",0);let n=Number(process.env.FAST_CACHE_PRECONNECT_BATCH),i=Number.isFinite(n)&&n>=1?Math.floor(n):4,s=Number(process.env.FAST_CACHE_PRECONNECT_STAGGER_MS),a=Number.isFinite(s)&&s>=0?Math.floor(s):10,o=()=>{je=void 0;let c=Nt.splice(0,i);for(let l of c)ta(l,t,r);if(Nt.length>0)je=setTimeout(o,a),je.unref?.()};return o(),t}function Nn(){if(fe||Zs())return;if(!process.env.ACTIONS_CACHE_SERVICE_V2)return;if(Tn().length===0)return;let e=process.env.ACTIONS_RESULTS_URL;if(!e)return;let t;try{t=new URL(e)}catch{return}if(t.protocol!=="https:"||t.port)return;fe=!0,gr=performance.now();let r=++Je,n=Qs(),i=!1,s=!1,a=()=>{if(i)return;i=!0;let u=Tn();if(d("uploadPreconnectCandidateDelayMs",Math.round((performance.now()-gr)*10)/10),u.length===0){d("uploadPreconnectCandidates",0),d("uploadPreconnectPlanned",0),fe=!1;return}de=ra(u),d("uploadPreconnectCandidates",de.size)},o=!1,c=()=>{if(r!==Je||!fe||s)return;if(!o){o=!0,setTimeout(c,0).unref?.();return}a()},l=setTimeout(c,n);l.unref?.(),ea(t.hostname,443).then((u)=>{if(s=!0,clearTimeout(l),r!==Je||!fe)return;if(d("uploadPreconnectProbeMs",Math.round(u*10)/10),u>n)a();else{if(de){yr();for(let g of de.values())dt(g);de=void 0}fe=!1}},()=>{if(s=!0,clearTimeout(l),r!==Je)return;if(!de)fe=!1})}function Fn(e){if(Ce)Ce.release();yr();let t=de;if(de=void 0,Je++,!t){fe=!1;return}let r=e.toLowerCase(),n=t.get(r);d("uploadPreconnectHost",r),d("uploadPreconnectCandidates",ct),d("uploadPreconnectLaunchedAtClaim",ct),d("uploadPreconnectClaimed",n!==void 0),d("uploadPreconnectClaimMs",Math.round((performance.now()-gr)*10)/10),d("uploadPreconnectReadyMs",n?.readyMs===void 0?null:Math.round(n.readyMs*10)/10);for(let a of t.values())if(a!==n)dt(a);if(fe=!1,!n)return;let i=!1,s={host:r,socket:n.socket,ready:n.ready,isReady:()=>n.readyMs!==void 0&&!n.error,isUsable:()=>!n.error&&!n.socket.destroyed,release:()=>{if(i)return;if(i=!0,dt(n),Ce===s)Ce=void 0}};return Ce=s,s}function Pt(){if(Je++,fe=!1,yr(),de){for(let e of de.values())dt(e);de=void 0}if(Ce)Ce.release(),Ce=void 0}class Pn extends Ft.Agent{socket;constructor(e){super({keepAlive:!1,maxSockets:1}),this.socket=e}createConnection(e,t){let r=this.socket;if(this.socket=void 0,r)return r;return super.createConnection(e,t)}}function Bn(e,t,r,n,i){let s=new URL(e);if(s.protocol!=="https:")return Promise.reject(Error("preconnected upload requires https"));let a=Number(process.env.FAST_CACHE_SOCKET_TIMEOUT_MS),o=Number.isFinite(a)&&a>0?a:Xs,c=new Pn(n.socket),l=Buffer.isBuffer(t)?t:Buffer.from(t.buffer,t.byteOffset,t.byteLength);return new Promise((u,g)=>{let h=!1,f=(E,m)=>{if(h)return;if(h=!0,i?.removeEventListener("abort",v),E)g(E);else u(m)},y=Ft.request({protocol:"https:",hostname:s.hostname,port:s.port||443,path:`${s.pathname}${s.search}`,method:"PUT",agent:c,signal:i,headers:{...r,"Content-Length":String(l.byteLength)}},(E)=>{let m=[],b=0;E.on("data",(F)=>{if(b>=65536)return;let S=Buffer.from(F),N=Math.min(S.byteLength,65536-b);m.push(S.subarray(0,N)),b+=N}),E.on("error",(F)=>f(F)),E.on("aborted",()=>f(Error("upload response aborted"))),E.on("end",()=>{if(E.complete===!1){f(Error("upload response incomplete"));return}f(null,{status:E.statusCode??0,statusText:E.statusMessage??"",body:Buffer.concat(m).toString("utf8")})})});function v(){y.destroy(Error("upload aborted"))}if(i?.aborted)v();else i?.addEventListener("abort",v,{once:!0});y.setTimeout(o,()=>{y.destroy(Error("upload timed out"))}),y.on("error",(E)=>f(E)),y.end(l)}).finally(()=>{c.destroy(),n.release()})}function Ze(e){return new Promise((t)=>setTimeout(t,e))}function Un(e){if(process.platform==="win32"||process.env.FAST_CACHE_PRECONNECT==="0")return;let t=globalThis.fetch;if(!t||typeof t.preconnect!=="function")return;try{let r=t.preconnect(e);if(r&&typeof r.catch==="function")r.catch(()=>{return})}catch{}}function Xe(e){return e===429||e===502||e===503||e===504||e>=500}var se={requests:0,retries:0,status429:0,status503:0};function wr(e,t){if(se.requests++,e===429)se.status429++;if(e===503)se.status503++;if(t)se.retries++}function Wn(e,t){return`${e.endsWith("/")?e:`${e}/`}${t}`}async function lt(e,t,r={}){let n=r.attempts??Vr,i=r.delayMs??Kr,s;for(let a=1;a<=n;a++){let o=new Headers(t.headers);if(o.set("User-Agent",wt),r.token)o.set("Authorization",`Bearer ${r.token}`);for(let[c,l]of Object.entries(r.headers??{}))o.set(c,l);try{let c=await fetch(e,{...t,headers:o,signal:r.signal});wr(c.status,!c.ok&&a<n&&Xe(c.status));let l=await c.text(),u;try{u=l?JSON.parse(l):{}}catch{u={}}if(c.ok)return{status:c.status,headers:c.headers,body:u,text:l};let g=u.message??u.msg??l??`Cache service responded with ${c.status}`;if(a<n&&Xe(c.status)){Z(`HTTP ${c.status} from ${e}; retrying in ${i} ms`),await Ze(i),s=new K(g,c.status);continue}throw new K(g,c.status)}catch(c){if(c instanceof K&&!Xe(c.statusCode??0))throw c;if(s=c,a<n){Z(`Request to ${e} failed: ${c.message}; retrying`),await Ze(i);continue}throw c}}throw s instanceof Error?s:Error(String(s))}function na(e){let t=0;for(let r of e)t+=r.byteLength;return t}function ia(e,t){let r=e.slice(),n=0;return new ReadableStream({pull(i){while(n<r.length){let s=r[n++];if(s.byteLength>0){i.enqueue(s);return}}if(t)t.settled=!0;i.close()},cancel(){if(t)t.settled=!0}})}function zn(e,t,r){if(t===0){if(r)r.settled=!0;return{body:new Uint8Array(0)}}return{body:ia(e,r),duplex:"half"}}class Hn{blockSize;capacity;free=[];allocated=0;constructor(e,t){this.blockSize=e;this.capacity=t}acquire(){let e=this.free.pop();if(e)return e;if(this.allocated>=this.capacity)throw Error(`Upload buffer pool exhausted (${this.capacity} blocks of ${this.blockSize} bytes)`);return this.allocated++,Buffer.allocUnsafe(this.blockSize)}release(e){this.free.push(e)}stats(){return{capacity:this.capacity,allocated:this.allocated,free:this.free.length}}}class kr{blockSize;parts=[];used=0;pooled;mode;pool;copiedBytes=0;ownedBytes=0;compactedBytes=0;quarantined=0;constructor(e,t){this.blockSize=e;this.pool=new Hn(e,t+1)}get pending(){return this.used}append(e,t,r,n){if(this.used===0&&this.mode===void 0)this.mode=n?"owned":"pooled";let i=e.subarray(t,t+r);if(this.mode==="owned"){if(n)if(e.buffer.byteLength>r*2)i=Buffer.from(i),this.compactedBytes+=r;else this.ownedBytes+=r;else i=Buffer.from(i),this.copiedBytes+=r;this.parts.push(i)}else{let s=this.pooled;if(!s)s=this.pool.acquire(),this.pooled=s;s.set(i,this.used),this.copiedBytes+=r}this.used+=r}take(){if(this.used===0)return;if(this.pooled)this.parts.push(this.pooled.subarray(0,this.used));let e={parts:this.parts,size:this.used,pooled:this.pooled};return this.parts=[],this.used=0,this.pooled=void 0,e}release(e,t=!0){if(e.parts.length=0,e.pooled){if(t)this.pool.release(e.pooled);else this.quarantined++;e.pooled=void 0}}stats(){let e=this.pool.stats();return{uploadBufferPoolCapacity:e.capacity,uploadBufferPoolAllocated:e.allocated,uploadBufferPoolQuarantined:this.quarantined,uploadSinkCopiedBytes:this.copiedBytes,uploadSinkOwnedBytes:this.ownedBytes,uploadSinkCompactedBytes:this.compactedBytes}}}function sa(e){let t=e.status===429||e.status===502||e.status===503||e.status===504||e.status>=500;if(wr(e.status,t),e.status<200||e.status>=300)throw new K(e.body||`Upload failed with ${e.status}`,e.status)}function aa(e,t,r){if(e.isReady())return Promise.resolve(e.isUsable());if(!e.isUsable()||t<=0||r?.aborted)return Promise.resolve(!1);return new Promise((n)=>{let i=!1,s=(c)=>{if(i)return;i=!0,clearTimeout(o),r?.removeEventListener("abort",a),n(c)},a=()=>s(!1),o=setTimeout(()=>s(!1),t);o.unref?.(),r?.addEventListener("abort",a,{once:!0}),e.ready.then(()=>s(e.isUsable()),()=>s(!1))})}async function oa(e,t,r,n,i){let s=()=>{ne("upload",t.byteLength),n.onUploaded?.(t.byteLength)};if(!i.isUsable()){d("uploadPreconnectUsed","unusable"),i.release(),await Be(e,t,r,n);return}if(n.signal?.aborted){i.release(),await Be(e,t,r,n);return}let a=i.isReady(),o=performance.now(),c=await aa(i,On(),n.signal);if(d("uploadPreconnectWaitMs",Math.round((performance.now()-o)*10)/10),!c){d("uploadPreconnectUsed","timeout"),i.release(),await Be(e,t,r,n);return}try{let l=await Bn(e,t,r,i,n.signal);sa(l),d("uploadPreconnectUsed",a?"ready":"waited"),s();return}catch(l){if(d("uploadPreconnectUsed","failed"),i.release(),n.signal?.aborted)throw l}await Be(e,t,r,n)}async function Be(e,t,r,n,i){let s=Array.isArray(t)?t:void 0,a=s?na(s):t.byteLength,o=4,c;for(let l=1;l<=4;l++){let u=s&&a>0?{settled:!1}:void 0;try{let g={method:"PUT",headers:{...r,"Content-Length":String(a)},signal:n.signal};if(s){let y=zn(s,a,u);if(g.body=y.body,y.duplex)g.duplex=y.duplex}else g.body=t;let h;try{h=await fetch(e,g)}finally{if(u&&!u.settled&&i)i.settled=!1}if(wr(h.status,!h.ok&&l<4&&Xe(h.status)),h.ok){ne("upload",a),n.onUploaded?.(a),await h.arrayBuffer().catch(()=>{return});return}let f=await h.text().catch(()=>"");if(l<4&&Xe(h.status)){await Ze(250*l),c=new K(f||`Upload failed with ${h.status}`,h.status);continue}throw new K(f||`Upload failed with ${h.status}`,h.status)}catch(g){if(c=g,n.signal?.aborted)throw g;if(l<4){await Ze(250*l);continue}throw g}}throw c instanceof Error?c:Error(String(c))}function ca(e){return Buffer.from(e.toString(16).padStart(16,"0"),"ascii").toString("base64")}function Dn(e,t){let r=new URL(e);for(let[n,i]of Object.entries(t))r.searchParams.set(n,i);return r.toString()}class br{url;blockSize;concurrency;signal;startedAt;builder;index=0;ids=[];inflight=new Set;startedBlocks=!1;totalSize=0;uploadRequestMs=0;firstUploadAt;failure;preconnected;constructor(e,t={}){this.url=e,this.blockSize=Math.max(4194304,t.blockSize??33554432),this.concurrency=Math.max(1,t.concurrency??6),this.signal=t.signal,this.startedAt=t.startedAt,this.builder=new kr(this.blockSize,this.concurrency);try{let r=new URL(e);if(d("uploadHost",r.hostname),r.protocol==="https:")this.preconnected=Fn(r.hostname)}catch{}if(!this.preconnected)Un(this.url)}async write(e,t={}){this.totalSize+=e.byteLength;let r=t.owned===!0,n=0;while(n<e.byteLength){let i=Math.min(e.byteLength-n,this.blockSize-this.builder.pending);if(this.builder.append(e,n,i,r),n+=i,this.builder.pending===this.blockSize)await this.flushBlock()}}async flushBlock(){let e=this.builder.take();if(!e)return;if(this.preconnected)this.preconnected.release(),this.preconnected=void 0;this.startedBlocks=!0;let t=this.index++,r=ca(t);this.ids.push(r);let n=Dn(this.url,{comp:"block",blockid:r});if(this.firstUploadAt===void 0)this.firstUploadAt=performance.now();let i=performance.now(),s={settled:!0},a;if(a=Be(n,e.parts,{"x-ms-blob-type":"BlockBlob","x-ms-version":"2023-11-03","Content-Type":"application/octet-stream"},{signal:this.signal},s).then(()=>{this.builder.release(e,s.settled)},(o)=>{throw this.builder.release(e,!1),this.failure??=o,o}).finally(()=>{this.uploadRequestMs+=performance.now()-i,this.inflight.delete(a)}),a.catch(()=>{return}),this.inflight.add(a),this.inflight.size>=this.concurrency)await Promise.race(this.inflight)}async finish(){if(!this.startedBlocks){let e=this.builder.take(),t=e?.parts??[];if(this.firstUploadAt===void 0)this.firstUploadAt=performance.now();let r=performance.now(),n=Buffer.concat(t),i=this.preconnected;this.preconnected=void 0;let s={"x-ms-blob-type":"BlockBlob","x-ms-version":"2023-11-03","Content-Type":"application/octet-stream"};try{if(i)await oa(this.url,n,s,{signal:this.signal},i);else await Be(this.url,n,s,{signal:this.signal})}finally{if(i?.release(),e)this.builder.release(e,!0)}this.uploadRequestMs+=performance.now()-r}else{await this.flushBlock();while(this.inflight.size>0){let n=(await Promise.allSettled([...this.inflight])).find((i)=>i.status==="rejected");if(n)throw n.reason}if(this.failure!==void 0)throw this.failure;let e='<?xml version="1.0" encoding="utf-8"?><BlockList>'+this.ids.map((r)=>`<Latest>${r}</Latest>`).join("")+"</BlockList>",t=Dn(this.url,{comp:"blocklist"});await Be(t,Buffer.from(e,"utf8"),{"x-ms-version":"2023-11-03","Content-Type":"application/xml"},{signal:this.signal})}if(this.preconnected)this.preconnected.release(),this.preconnected=void 0;d("uploadRequestMs",this.uploadRequestMs),d("uploadBytes",this.totalSize),d("httpRequests",se.requests),d("httpRetries",se.retries),d("http429",se.status429),d("http503",se.status503);for(let[e,t]of Object.entries(this.builder.stats()))d(e,t);if(this.startedAt!==void 0&&this.firstUploadAt!==void 0)d("firstUploadMs",this.firstUploadAt-this.startedAt);return{size:this.totalSize}}}class vr{url;chunkSize;concurrency;token;signal;builder;offset=0;inflight=new Set;totalSize=0;uploadRequestMs=0;failure;constructor(e,t={}){this.url=e,this.chunkSize=Math.max(1,t.uploadChunkSize??t.blockSize??33554432),this.concurrency=Math.max(1,t.concurrency??4),this.token=t.token,this.signal=t.signal,this.builder=new kr(this.chunkSize,this.concurrency),Un(this.url)}async write(e,t={}){this.totalSize+=e.byteLength;let r=t.owned===!0,n=0;while(n<e.byteLength){let i=Math.min(e.byteLength-n,this.chunkSize-this.builder.pending);if(this.builder.append(e,n,i,r),n+=i,this.builder.pending===this.chunkSize)await this.flush()}}async flush(){let e=this.builder.take();if(!e)return;let t=e.size,r=this.offset,n=r+t-1;this.offset+=t;let i={"Content-Type":"application/octet-stream","Content-Range":`bytes ${r}-${n}/*`,"Content-Length":String(t)};if(this.token)i.Authorization=`Bearer ${this.token}`;let s={settled:!0},a;if(a=(async()=>{let o=performance.now(),c;for(let l=1;l<=3;l++){let u={settled:!1},g=zn(e.parts,t,u),h={method:"PATCH",headers:{...i,"User-Agent":wt},body:g.body,signal:this.signal};if(g.duplex)h.duplex=g.duplex;let f;try{f=await fetch(this.url,h)}catch(v){if(!u.settled)s.settled=!1;if(c=v,this.signal?.aborted)throw v;if(l===3)throw v;await Ze(250*l);continue}if(!u.settled)s.settled=!1;if(f.ok){ne("upload",t),await f.arrayBuffer().catch(()=>{return}),this.uploadRequestMs+=performance.now()-o;return}let y=await f.text().catch(()=>"");if(c=new K(y||`Cache service responded with ${f.status} during upload chunk`,f.status),this.signal?.aborted)throw c;if(!Xe(f.status)||l===3)throw c;await Ze(250*l)}throw c instanceof Error?c:Error(String(c))})().then(()=>{this.builder.release(e,s.settled)},(o)=>{throw this.builder.release(e,!1),this.failure??=o,o}).finally(()=>{this.inflight.delete(a)}),a.catch(()=>{return}),this.inflight.add(a),this.inflight.size>=this.concurrency)await Promise.race(this.inflight)}async finish(){await this.flush();while(this.inflight.size>0){let t=(await Promise.allSettled([...this.inflight])).find((r)=>r.status==="rejected");if(t)throw t.reason}if(this.failure!==void 0)throw this.failure;d("uploadRequestMs",this.uploadRequestMs),d("uploadBytes",this.totalSize),d("httpRequests",se.requests),d("httpRetries",se.retries),d("http429",se.status429),d("http503",se.status503);for(let[e,t]of Object.entries(this.builder.stats()))d(e,t);return{size:this.totalSize}}}function Er(e){let t=gt();if(!t)throw Error("Cache Service Url not found, unable to restore cache.");return Wn(t,`_apis/artifactcache/${e}`)}var $n="application/json;api-version=6.0-preview.1";async function Vn(e,t,r,n,i){let s=Ot(t,r,n),a={key:e,version:s};if(i!==void 0)a.cacheSize=i;let o;try{o=await lt(Er("caches"),{method:"POST",headers:{"Content-Type":"application/json",Accept:$n},body:JSON.stringify(a)},{token:Me(),attempts:2})}catch(c){if(c instanceof K&&c.message.includes(Yr))throw new ke(`Unable to reserve cache with key ${e}. More details: ${c.message}`);if(c instanceof K&&c.statusCode===400)throw new Q(c.message);if(c instanceof K&&c.statusCode!==void 0)throw new Q(`Unable to reserve cache with key ${e}, another job may be creating this cache.`);throw c}if(!o.body.cacheId)throw new Q(`Unable to reserve cache with key ${e}, another job may be creating this cache. More details: ${o.body.message??""}`);return{cacheId:o.body.cacheId,version:s}}async function Kn(e,t){let r=await lt(Er(`caches/${e}`),{method:"POST",headers:{"Content-Type":"application/json",Accept:$n},body:JSON.stringify({size:t})},{token:Me(),attempts:2});if(r.status<200||r.status>=300)throw Error(`Cache service responded with ${r.status} during commit cache.`)}function Yn(e){return Er(`caches/${e}`)}oe();ce();he();function da(e){let t=gt();if(!t)throw Error("Cache Service Url not found, unable to restore cache.");return new URL(`/twirp/${$r}/${e}`,t).href}async function Gn(e,t){return(await lt(da(e),{method:"POST",headers:{"Content-Type":"application/json",Accept:"application/json"},body:JSON.stringify(t)},{token:Me(),attempts:5,delayMs:3e3})).body}async function qn(e,t,r,n){let i=Ot(t,r,n),s;try{s=await Gn("CreateCacheEntry",{key:e,version:i})}catch(a){let o=a.message??"";if(o.includes("cache write denied:"))throw new ke(`Unable to reserve cache with key ${e}. More details: ${o}`);if(a instanceof K)throw new Q(`Unable to reserve cache with key ${e}, another job may be creating this cache.`);throw new Q(`Unable to reserve cache with key ${e}.`)}if(!s.ok){let a=s.message??"";if(a.startsWith("cache write denied:"))throw new ke(`Unable to reserve cache with key ${e}. More details: ${a}`);if(a)le(`Cache reservation failed: ${a}`);throw new Q(`Unable to reserve cache with key ${e}, another job may be creating this cache.`)}if(!s.signed_upload_url)throw new Q(`Unable to reserve cache with key ${e}.`);return Ht(s.signed_upload_url),{uploadUrl:s.signed_upload_url,version:i}}async function Jn(e,t,r){let n=await Gn("FinalizeCacheEntryUpload",{key:e,version:t,size_bytes:String(r)});if(!n.ok){if(n.message)throw new nt(n.message);throw Error(`Unable to finalize cache with key ${e}, another job may be finalizing this cache.`)}let i=parseInt(n.entry_id??"0",10);return Number.isFinite(i)?i:0}oe();ce();q();var fa=1048576,Td=256*fa;he();oe();ce();q();Mt();q();import{closeSync as ha,constants as Xn,lstatSync as ma,openSync as pa,readdirSync as ga,readSync as ya}from"node:fs";import*as Zn from"node:path";import{constants as wa,zstdCompressSync as ka}from"node:zlib";var ba=1048576,va=8388608,Ea=Xn.O_NOFOLLOW??0;function Bt(e,t){let r=process.env[e];if(r===void 0)return t;let n=Number(r);return Number.isFinite(n)&&n>0?n:t}function Dt(e,t={}){return{enabled:!1,level:3,threads:"default",skipped:e,entriesScanned:0,observedBytes:0,largeFileFraction:0,sampledFiles:0,sampleBytes:0,ratioL1:1,ratioL3:1,compressMsL1:0,compressMsL3:0,predictedMsL1:0,predictedMsL3:0,scanMs:0,readMs:0,compressMs:0,totalMs:0,truncated:!1,...t}}function jn(e,t){if(e.length===0)return{bytes:0,ms:0};let r=e.length===1?e[0]:Buffer.concat(e),n=performance.now();return{bytes:ka(r,{params:{[wa.ZSTD_c_compressionLevel]:t}}).byteLength,ms:performance.now()-n}}function Qn(e){if(process.env.FAST_CACHE_ADAPTIVE_COMPRESSION==="0")return Dt("disabled");if(e.length===0)return Dt("no-roots");let t=Math.floor(Bt("FAST_CACHE_ADAPTIVE_SCAN_LIMIT",1024)),r=Math.max(1,Math.floor(Bt("FAST_CACHE_ADAPTIVE_SAMPLE_FILES",8))),n=Math.max(4096,Math.floor(Bt("FAST_CACHE_ADAPTIVE_SAMPLE_BYTES",131072))),i=Bt("FAST_CACHE_ADAPTIVE_UPLOAD_MBPS",60),s=performance.now(),a=performance.now(),o=[],c=[...e].reverse(),l=0,u=0,g=0,h=!1;while(c.length>0&&l<t){let p=c.pop(),_;try{_=ga(p)}catch{continue}for(let L of _){if(l>=t){h=!0;break}let O=Zn.join(p,L),k;try{k=ma(O)}catch{continue}if(l++,k.isDirectory())c.push(O);else if(k.isFile()){if(o.push({path:O,size:k.size}),u+=k.size,k.size>=ba)g+=k.size}}}if(c.length>0)h=!0;let f=performance.now()-a;if(o.length===0||u<va)return Dt("small-or-empty",{entriesScanned:l,observedBytes:u,largeFileFraction:u?g/u:0,scanMs:f,totalMs:performance.now()-s,truncated:h});o.sort((p,_)=>_.size-p.size);let y=[];if(o.length<=r)y.push(...o);else{let p=Math.max(1,Math.ceil(r/2));for(let k=0;k<p;k++)y.push(o[k]);let _=r-y.length,L=p,O=o.length-L;for(let k=0;k<_&&O>0;k++){let A=L+Math.min(O-1,Math.floor((k+.5)*O/_));y.push(o[A])}}let v=performance.now(),E=[],m=0;for(let p of y){if(p.size<=0)continue;let _=[],L=p.size<=n?[0]:p.size<=n*3?[0,Math.max(0,p.size-n)]:[0,Math.floor(p.size/2-n/2),Math.max(0,p.size-n)],O=new Set,k=-1;try{k=pa(p.path,Xn.O_RDONLY|Ea);for(let A of L){if(O.has(A)||A<0||A>=p.size)continue;O.add(A);let T=Math.min(n,p.size-A);if(T<=0)continue;let V=Buffer.allocUnsafe(T),Y=0;try{while(Y<T){let ut=ya(k,V,Y,T-Y,A+Y);if(ut<=0)break;Y+=ut}}catch{continue}if(Y>0)_.push(Y===V.length?V:V.subarray(0,Y)),m+=Y}}catch{}finally{if(k>=0)ha(k)}if(_.length>0)E.push({size:p.size,chunks:_,bytes:_.reduce((A,T)=>A+T.byteLength,0)})}let b=performance.now()-v;if(m===0||E.length===0)return Dt("no-samples",{entriesScanned:l,observedBytes:u,largeFileFraction:u?g/u:0,scanMs:f,readMs:b,totalMs:performance.now()-s,truncated:h});let F=performance.now(),S=0,N=0,M=0,R=0,z=0;for(let p of E){let _=jn(p.chunks,1),L=jn(p.chunks,3);R+=_.ms,z+=L.ms;let O=Math.max(1,p.size);S+=_.bytes/p.bytes*O,N+=L.bytes/p.bytes*O,M+=O}let D=performance.now()-F,U=S/M,B=N/M,H=m/Math.max(R,.05),J=m/Math.max(z,.05),x=i*1024*1024/1e3,P=Math.max(u/H,u*U/x),ye=Math.max(u/J,u*B/x),I=u?g/u:0,_e=I>=.7;return{enabled:!0,level:B>=.95?1:3,threads:_e?"all":"default",entriesScanned:l,observedBytes:u,largeFileFraction:I,sampledFiles:E.length,sampleBytes:m,ratioL1:U,ratioL3:B,compressMsL1:R,compressMsL3:z,predictedMsL1:P,predictedMsL3:ye,scanMs:f,readMs:b,compressMs:D,totalMs:performance.now()-s,truncated:h}}function Sr(e,t){if(!te())return;if(!e){d("adaptiveCompression","disabled");return}if(d("adaptiveCompression",e.enabled?"sampled":e.skipped??"skipped"),d("adaptiveSamplingMs",e.totalMs),d("adaptiveScanMs",e.scanMs),d("adaptiveReadMs",e.readMs),d("adaptiveCompressMs",e.compressMs),d("adaptiveEntriesScanned",e.entriesScanned),d("adaptiveTruncated",e.truncated),d("adaptiveObservedBytes",e.observedBytes),d("adaptiveLargeFileFraction",e.largeFileFraction),d("adaptiveSampledFiles",e.sampledFiles),d("adaptiveSampleBytes",e.sampleBytes),e.enabled)d("adaptiveRatioL1",e.ratioL1),d("adaptiveRatioL3",e.ratioL3),d("adaptiveCompressMsL1",e.compressMsL1),d("adaptiveCompressMsL3",e.compressMsL3),d("adaptivePredictedMsL1",e.predictedMsL1),d("adaptivePredictedMsL3",e.predictedMsL3),d("adaptiveChosenLevel",e.level),d("adaptiveChosenThreads",e.threads);if(t)d("adaptiveCompressionMethod",t)}ze();var ge=1048576;function Sa(e){if(!e||e.length===0)throw new me("Path Validation Error: At least one directory or file path is required")}function Ca(e){if(e.length>512)throw new me(`Key Validation Error: ${e} cannot be larger than 512 characters.`);if(!/^[^,]*$/.test(e))throw new me(`Key Validation Error: ${e} cannot contain commas.`)}function _a(e){let t=Number(process.env.CACHE_UPLOAD_CHUNK_SIZE),r=e;if(Number.isFinite(t)&&t>0)r=Math.min(128*ge,t*ge);return Math.max(1,r??32*ge)}function ei(){let e=Number(process.env.CACHE_UPLOAD_CONCURRENCY);if(Number.isFinite(e)&&e>0)return Math.min(64,Math.floor(e));return 8}async function ri(e,t,r={},n=!1){try{return await Aa(e,t,r,n)}finally{Pt()}}async function Aa(e,t,r,n){re("save.setup"),Sa(e),Ca(t);let i=yt();if(!Wr(i))return ae(`Cache save skipped: the effective cache-mode '${i}' does not permit writes.`),Z(`Skipped save for paths [${e.join(", ")}] with key '${t}'.`),-1;let s=rt();Z(`Cache service version: ${s}`);let a=mr(),o=Et();G("save.setup"),re("save.resolve");let c=await rn(e,o);if(G("save.resolve"),Z("Cache Paths:"),Z(JSON.stringify(c.names)),c.roots.length===0)throw Error("Path Validation Error: Path(s) specified in the action for caching do(es) not exist, hence no cache is being saved.");let l=performance.now(),u=-1,g={entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0};if(s==="v2"){let h=parseInt(process.env.FAST_CACHE_UPLOAD_BLOCK_SIZE??String(4*ge),10),f=Math.max(4*ge,Number.isFinite(h)?h:4*ge),y=!1;try{y=lr(c.roots,Math.floor(f*.9))}catch{y=!1}if(d("uploadPreconnectEligible",y),y)Nn();re("save.reserve");let v=qn(t,e,a,n),E=v.then((F)=>(G("save.reserve"),new br(F.uploadUrl,{blockSize:f,concurrency:ei(),startedAt:l}))),m=await ti(c.roots,o,a,E,(F)=>{g=F}),b=await v;re("save.finalize"),u=await Jn(t,b.version,m.size),G("save.finalize"),ae(`Cache Size: ~${Math.round(m.size/ge)} MB (${m.size} B)`)}else{re("save.reserve");let h=await Vn(t,e,a,n);G("save.reserve");let f=new vr(Yn(h.cacheId),{token:Me(),uploadChunkSize:_a(r.uploadChunkSize),concurrency:ei()}),y=await ti(c.roots,o,a,f,(v)=>{g=v});re("save.commit"),await Kn(h.cacheId,y.size),G("save.commit"),ae(`Cache Size: ~${Math.round(y.size/ge)} MB (${y.size} B)`),ae("Cache saved successfully"),u=h.cacheId}return d("cacheId",u),d("compression",a),d("tarEntries",g.entries),d("tarFiles",g.files),d("tarSymlinks",g.symlinks),d("tarHardlinks",g.hardlinks),d("saveWallMs",performance.now()-l),u}async function ti(e,t,r,n,i){let s={workspace:t,roots:e,onEntry:$t()?(()=>{let f=0;return()=>{if(++f%1e4===0)Z(`Packing ${f} entries so far`)}})():void 0,onFileBytes:(f)=>ne("archive.read",f),onStats:i},a=null;if(r==="gzip")Jt(null),Sr(null,r);else re("save.adaptiveSample"),a=Qn(e),G("save.adaptiveSample"),Sr(a,r),Jt(a);let o;if(n instanceof Promise)n.catch(()=>{return});let c=r==="gzip"?null:Ge(s),l=r==="gzip"?void 0:An(s,r,c),u=l??Zr(En(s,c),r,(f)=>ne("archive.uncompressed",f)),g=l||r==="gzip"?u:async function*(){let f=u[Symbol.asyncIterator](),y=!1;try{let v=await f.next();if(y=v.done===!0,yield hr,!v.done){yield v.value;for(;;){let E=await f.next();if(E.done){y=!0;break}yield E.value}}}finally{if(!y)await f.return?.().catch(()=>{return})}}();re("save.upload");let h=0;try{for await(let f of g){if(o??=await n,h+=f.byteLength,h>Hr)throw Error(`Cache size of ~${Math.round(h/ge)} MB (${h} B) is over the 10GB limit, not saving cache.`);await o.write(f,{owned:!0})}return await(o??await n).finish()}finally{if(G("save.upload",{bytes:h}),h>0)d("uploadedBytes",h)}}ce();var xa="path",La="key";var Ta="upload-chunk-size",Ma="enableCrossOsArchive";var Ra="cache-primary-key",Oa="cache-matched-key",ii="CACHE_KEY",si="CACHE_RESULT",Na="GITHUB_REF";class Cr{saveState(e,t){Or(e,t)}getState(e){return Nr(e)}}class _r{saveState(e,t){if(e===ii)zt(Ra,t);else if(e===si&&t)zt(Oa,t)}getState(){return""}}function Fa(e,t){let r=[];for(let n of et(e,t).split(`
`)){let i=n.startsWith("!")?"!"+n.slice(1).trim():n.trim();if(i)r.push(i)}return r}function Pa(e){return et(e).toLowerCase()==="true"}function Ba(e,t){return t.localeCompare(e,void 0,{sensitivity:"accent"})===0}function Da(){if(process.env[Na])return!0;return le("Caching requires a branch or tag ref."),!1}function Ia(e){let r=e?.message??String(e);if(e instanceof ke)le(`Failed to save cache: ${r}`);else if(e instanceof Q)ae(`Cache save was not reserved: ${r}`);else if(e instanceof nt)le(`Failed to finalize cache: ${r}`);else if(e instanceof K&&(e.statusCode??0)>=500)Vt(`Failed to save cache: ${r}`);else le(`Failed to save cache: ${r}`)}var ni=(e)=>{le(`Uncaught exception during cache save: ${e?.message??String(e)}`)};function Ua(){if(!process.listeners("uncaughtException").includes(ni))process.on("uncaughtException",ni)}async function ai(e,t={}){Ua();try{return await Wa(e,t)}catch(r){return Ia(r),-1}}async function Wa(e,t){let r=t.isCacheFeatureAvailable??Ur,n=t.saveCache??ri;if(re("save.lifecycle"),!await r()){G("save.lifecycle"),le("Cache service is not available. Skipping save.");return}if(!Da()){G("save.lifecycle");return}let i=e.getState(ii)||et(La);if(!i){G("save.lifecycle"),ae("No cache key was found. Skipping save.");return}let s=e.getState(si);if(s&&Ba(i,s)){G("save.lifecycle"),ae(`Cache hit occurred on the primary key ${i}. Not saving cache.`);return}let a=Fa(xa,{required:!0}),o=Pa(Ma),c=Rr(Ta);G("save.lifecycle");let l=await n(a,i,{uploadChunkSize:c},o);if(l!==-1)ae(`Cache saved successfully (id ${l}).`);return l}var $a=performance.now(),Va=process.env.FAST_CACHE_STARTUP_TRACE==="1",Ar=(e)=>{if(Va)process.stderr.write(`[startup] cli ${e} t=${process.uptime().toFixed(3)}s
`)};Ar("entry");async function Ka(){let e=process.argv.indexOf("--write-fragment");if(e>=0){let i=process.argv[e+1],s=process.argv[e+2],a=process.argv.slice(e+3);await Promise.resolve().then(() => ci());await oi(i,s,a);return}let t=process.argv[1];process.env.FAST_CACHE_FRAGMENT_SCRIPT=t&&/\.[cm]?[jt]s$/.test(t)?t:"",process.env.FAST_CACHE_FRAGMENT_READY="1";let r=process.argv[2]??process.env.FAST_CACHE_MODE??"save";if(r!=="save"&&r!=="save-only")throw Error(`Unknown cache action mode: ${r}`);Ar("before runMain"),Dr();for(let[i,s]of Object.entries(xr($a,performance.now())))d(i,s);let n=0;try{await ai(r==="save-only"?new _r:new Cr)}finally{Pt(),Ir(),n=Fr()?1:0}Ar("after runMain"),process.exit(n)}Ka().catch((e)=>{console.error(e),process.exit(1)});
