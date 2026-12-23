var j=(e,t,r)=>()=>{if(e)try{t=e(e=0)}catch(n){r=[n]}if(r)throw r[0];return t};import{appendFileSync as yr}from"node:fs";import{randomUUID as Gn}from"node:crypto";function qn(e){return`INPUT_${e.replace(/ /g,"_").toUpperCase()}`}function ze(e){return e.replace(/%/g,"%25").replace(/\r/g,"%0D").replace(/\n/g,"%0A")}function wr(e){return ze(e).replace(/:/g,"%3A").replace(/,/g,"%2C")}function kr(e,t,r){if(!e)return!1;if(r.includes(`
`)||r.includes("\r")){let n=`ghadelimiter_${Gn()}`;yr(e,`${t}<<${n}
${r}
${n}
`,"utf8")}else yr(e,`${t}=${r}
`,"utf8");return!0}function Qe(e,t){let r=process.env[qn(e)]??"";if(t?.trimWhitespace!==!1)r=r.trim();if(t?.required&&!r)throw Error(`Input required and not supplied: ${e}`);return r}function br(e){let t=parseInt(Qe(e),10);return isNaN(t)||t<0?void 0:t}function Ft(e,t){if(!kr(process.env.GITHUB_OUTPUT,e,t))process.stdout.write(`::set-output name=${wr(e)}::${ze(t)}
`)}function vr(e,t){if(!kr(process.env.GITHUB_STATE,e,t))process.stdout.write(`::save-state name=${wr(e)}::${ze(t)}
`)}function Er(e){return process.env[`STATE_${e}`]??""}function Bt(e){if(e)process.stdout.write(`::add-mask::${ze(e)}
`)}function Pt(){return process.env.RUNNER_DEBUG==="1"}function le(e){process.stdout.write(`${e}
`)}function re(e){if(Pt())process.stdout.write(`${e}
`)}function me(e){process.stdout.write(`::warning::${ze(e)}
`)}function It(e){process.stdout.write(`::error::${ze(e)}
`)}function Sr(){return Yn}var Yn=!1;var ge=()=>{};import{appendFileSync as Jn}from"node:fs";function ft(){try{return process.memoryUsage.rss()}catch{return 0}}function ae(){return Oe}function Ar(){if(!Oe)return;_r=performance.now(),Cr=process.cpuUsage(),Te=ft(),ut.clear(),Dt.length=0;for(let e of Object.keys(Me))delete Me[e];et??=setInterval(()=>{let e=ft();if(e>Te)Te=e},50),et.unref?.()}function oe(e){if(!Oe)return;ut.set(e,performance.now())}function X(e,t){if(!Oe)return;let r=ut.get(e);if(r===void 0)return;ut.delete(e);let n=performance.now();if(Dt.push({name:e,startMs:r,endMs:n,bytes:t?.bytes,meta:t?.meta}),t?.bytes!==void 0)Me[e]=(Me[e]??0)+t.bytes;if(t?.meta)Object.assign(lt,t.meta)}function ue(e,t){if(Oe)Me[e]=(Me[e]??0)+t}function u(e,t){if(Oe)lt[e]=t}function xr(){if(!Oe)return;let e=ft();if(e>Te)Te=e;let t=process.cpuUsage(Cr),r=performance.now()-_r;try{let a=process.memoryUsage();lt.memoryEnd={heapUsed:a.heapUsed,heapTotal:a.heapTotal,external:a.external,arrayBuffers:a.arrayBuffers,rss:a.rss}}catch{}let n={};for(let a of Dt){let o=(a.endMs??performance.now())-a.startMs;n[a.name]=(n[a.name]??0)+o}let i={wallMs:r,cpuUserMs:t.user/1e3,cpuSystemMs:t.system/1e3,peakRssBytes:Te,spans:n,bytes:{...Me},meta:{...lt}};if(et)clearInterval(et),et=void 0;let s=process.env.FAST_CACHE_METRICS_FILE;if(s)Jn(s,`${JSON.stringify(i)}
`,"utf8");re(`[metrics] wall=${r.toFixed(1)}ms cpu=${(i.cpuUserMs+i.cpuSystemMs).toFixed(1)}ms rss=${Math.round(Te/1048576)}MiB`);for(let[a,o]of Object.entries(n).sort((c,d)=>d[1]-c[1]))re(`[metrics] ${a}=${o.toFixed(1)}ms`);return i}var Oe,Dt,Me,lt,ut,_r,Cr,Te,et;var ee=j(()=>{ge();Oe=!!process.env.FAST_CACHE_METRICS_FILE||process.env.FAST_CACHE_METRICS==="1"||process.env.RUNNER_DEBUG==="1",Dt=[],Me={},lt={},ut=new Map,_r=performance.now(),Cr=process.cpuUsage(),Te=ft()});var Mr="1.0",Or=10737418240,Nr="github.actions.results.api.v1.CacheService",pt="@actions/cache-6.2.0",Rr=2,Fr=5e3,Br="cache write denied:";var fe=()=>{};var ye,ie,ve,rt,J;var he=j(()=>{ye=class ye extends Error{name="ValidationError"};ie=class ie extends Error{name="ReserveCacheError"};ve=class ve extends ie{name="CacheWriteDeniedError"};rt=class rt extends Error{name="FinalizeCacheError"};J=class J extends Error{name="HttpError";statusCode;constructor(e,t){super(e),this.statusCode=t}}});import{constants as Zn,createZstdCompress as Qn}from"node:zlib";function Ut(e){let t=Buffer.from(JSON.stringify(e),"utf8"),r=Buffer.allocUnsafe(8+t.byteLength);return r.writeUInt32LE(407710288,0),r.writeUInt32LE(t.byteLength,4),t.copy(r,8),r}function ti(e,t){if(typeof Bun<"u"&&typeof Bun.zstdCompress==="function")return Bun.zstdCompress(e,{level:t});return new Promise((r,n)=>{let i=Qn({params:{[Zn.ZSTD_c_compressionLevel]:t}}),s=[];i.on("data",(a)=>s.push(a)),i.on("end",()=>r(Buffer.concat(s))),i.on("error",n),i.end(e)})}async function*gt(e,t,r,n={}){let i=n.segmentBytes??ei;yield Ut({t:"FCA",v:1});let s=Math.max(1,r),a=e[Symbol.asyncIterator](),o=[],c=[],d=0;async function*l(){let m=await o.shift();yield Ut({t:"f",k:"segment",n:m.length}),yield m}let h=()=>{if(d===0)return;let m=Buffer.concat(c,d);c=[],d=0,o.push(ti(m,t))};try{for(;;){let m=await a.next();if(m.done)break;let f=m.value;n.onBytes?.(f.byteLength);let y=0;while(y<f.length){let k=Math.min(f.length-y,i-d);if(c.push(f.subarray(y,y+k)),d+=k,y+=k,d===i){if(h(),o.length>=s)yield*l()}}}h();while(o.length>0)yield*l();if(n.endMarker!==!1)yield Ut({t:"end"})}finally{await a.return?.()}}var ei=8388608;var Wt=()=>{};import{constants as Ir,createGunzip as Ia,createGzip as ri,createZstdCompress as ni,createZstdDecompress as Da,zstdCompressSync as ii}from"node:zlib";import{availableParallelism as Pr,cpus as si}from"node:os";function Dr(e,t){if(e==="gzip")return ri({level:oi(t)});return ni({params:{[Ir.ZSTD_c_compressionLevel]:t??3}})}function Ht(e){Ur=e&&e.enabled?e:null}function zt(){let e=process.env.FAST_CACHE_ZSTD_LEVEL;if(e!==void 0){let t=parseInt(e,10);if(Number.isFinite(t))return Math.max(1,Math.min(22,t))}return Ur?.level??3}function ai(e){return Dr(e,e==="gzip"?void 0:zt())}function oi(e){if(e===void 0)return 6;return Math.max(0,Math.min(9,e))}function $t(e){return new Promise((t,r)=>{let n=!1,i=()=>{e.off("drain",a),e.off("error",o)},s=(c)=>{if(n)return;if(n=!0,i(),c)r(c);else t()},a=()=>s(),o=(c)=>s(c);if(e.once("drain",a),e.once("error",o),!e.writableNeedDrain){s();return}queueMicrotask(()=>{if(!e.writableNeedDrain)s()})})}function di(){let e=process.env.FAST_CACHE_ZSTD_WORKERS,t=e===void 0?0:parseInt(e,10)||0;if(t>0)return Math.min(8,t);let r=typeof Pr==="function"?Pr():si().length;return Math.max(1,Math.min(4,r-1))}async function*Wr(e,t,r){if(t==="gzip"){yield*He(e,t,r,ai);return}let n=e[Symbol.asyncIterator](),i=[],s=0,a=!1,o=!1;try{while(s<ci){let d=await n.next();if(d.done){a=!0;break}i.push(d.value),s+=d.value.byteLength}if(a){o=!0;let d=Buffer.concat(i);i.length=0;let l=zt(),h=typeof Bun<"u"&&typeof Bun.zstdCompressSync==="function"?Bun.zstdCompressSync(d,{level:l}):ii(d,{params:{[Ir.ZSTD_c_compressionLevel]:l}});if(r?.(d.byteLength),h.byteLength>0)yield h;return}async function*c(){for(let d=0;d<i.length;d++)yield i[d];i.length=0;for(;;){let d=await n.next();if(d.done){o=!0;return}yield d.value}}yield*gt(c(),zt(),di(),{onBytes:r})}finally{if(!o)await n.return?.().catch(()=>{return})}}async function*He(e,t,r,n=Dr){let i=n(t),s=8388608,a=[],o=0,c=!1,d,l,h=!1,m=!1,f;i.on("data",(p)=>{if(a.push(p),o+=p.byteLength,o>=8388608)c=!0;l?.()}),i.on("error",(p)=>{f=p,h=!0,c=!1,d?.(),d=void 0,l?.()}),i.on("end",()=>{if(!m&&!f)f=Error("compression stream ended before the input was fully written");h=!0,c=!1,d?.(),d=void 0,l?.()});let y=0,k=0,_=(async()=>{try{let p=e[Symbol.asyncIterator]();while(!0){let b=performance.now(),R=await p.next();if(y+=performance.now()-b,R.done)break;let E=R.value;r?.(E.byteLength);while(c)await new Promise((C)=>{d=C});let T=performance.now();if(!i.write(E))await $t(i);k+=performance.now()-T}m=!0,i.end(),u("compressSourceWaitMs",y),u("compressWriteMs",k)}catch(p){i.destroy(p)}})();try{while(!0){while(a.length){let p=a.shift();if(o-=p.byteLength,c&&o<=4194304){c=!1;let b=d;d=void 0,b?.()}yield p}if(h)break;await new Promise((p)=>{l=p})}if(await _,f)throw f}finally{if(c=!1,d?.(),d=void 0,!h)i.destroy();await _.catch(()=>{return})}}var Ur=null,ci=3145728;var $e=j(()=>{fe();ee();Wt()});function wt(e,t,r,n){if(n.length===0)return;e.write(n,t,r,"utf8")}function Re(e,t,r,n){let i=8**(r-1)-1,s=n;if(s<0)s=0;else if(s>i)s=i;if(Number.isSafeInteger(s)){let o=s;for(let c=t+r-2;c>=t;c--)e[c]=48+o%8,o=Math.floor(o/8);e[t+r-1]=0;return}let a=s.toString(8).padStart(r-1,"0");e.write(a,t,r-1,"ascii"),e[t+r-1]=0}function ui(e){let t=0;for(let r=0;r<148;r+=4)t+=e[r]+e[r+1]+e[r+2]+e[r+3];t+=256;for(let r=156;r<te;r+=4)t+=e[r]+e[r+1]+e[r+2]+e[r+3];return t}function fi(e){let t=ui(e);for(let r=153;r>=148;r--)e[r]=48+t%8,t=Math.floor(t/8);e[154]=0,e[155]=32}function Kt(e,t){wt(t,0,100,e.name),Re(t,100,8,e.mode&4095),Re(t,108,8,e.uid),Re(t,116,8,e.gid),Re(t,124,12,e.size),Re(t,136,12,Math.max(0,Math.floor(e.mtime))),t[156]=hi(e.type),wt(t,157,100,e.linkname),t.write("ustar",257,6,"ascii"),t[263]=48,t[264]=48,wt(t,265,32,e.uname),wt(t,297,32,e.gname),Re(t,329,8,e.devmajor),Re(t,337,8,e.devminor),fi(t)}function kt(e){let t=Buffer.alloc(te);return Kt(e,t),t}function hi(e){switch(e){case"file":return 48;case"hardlink":return 49;case"symlink":return 50;case"char":return 51;case"block":return 52;case"dir":return 53;case"fifo":return 54;case"pax":return 120;case"globalPax":return 103;case"longname":return 76;case"longlink":return 75}}function Ke(e,t){let r=Buffer.byteLength(e)+Buffer.byteLength(t)+3;while(!0){let n=Buffer.byteLength(String(r))+Buffer.byteLength(e)+Buffer.byteLength(t)+3;if(n===r)break;r=n}return Buffer.from(`${r} ${e}=${t}
`,"utf8")}function Vt(e){return Buffer.byteLength(e.name)>100||Buffer.byteLength(e.linkname)>100||e.size>8589934591||e.mtime<0||e.mtime>8589934591||e.uid>2097151||e.gid>2097151}function Ee(e,t={}){if(!Vt(e))return{preamble:[],header:kt(e)};let r=[];if(Buffer.byteLength(e.name)>100)r.push(Ke("path",e.name));if(e.linkname.length>0&&Buffer.byteLength(e.linkname)>100)r.push(Ke("linkpath",e.linkname));if(e.size>8589934591)r.push(Ke("size",String(e.size)));if(e.mtime<0||e.mtime>8589934591)r.push(Ke("mtime",String(e.mtime)));if(e.uid>2097151)r.push(Ke("uid",String(e.uid)));if(e.gid>2097151)r.push(Ke("gid",String(e.gid)));if(r.length===0)return{preamble:[],header:kt(e)};let n={...e},i=[];if(r.length>0){let s=Buffer.concat(r),o={name:`PaxHeaders/${(t.paxPrefix??"entry").slice(0,80)}`,mode:420,uid:e.uid,gid:e.gid,size:s.length,mtime:e.mtime,type:"pax",linkname:"",uname:e.uname,gname:e.gname,devmajor:0,devminor:0};i.push(kt(o),s);let c=s.length%te;if(c)i.push(Buffer.alloc(te-c));if(n.name=e.name.slice(0,100),n.linkname=e.linkname.slice(0,100),n.size>8589934591)n.size=0;if(n.mtime<0)n.mtime=0;if(n.uid>2097151)n.uid=0;if(n.gid>2097151)n.gid=0}return{preamble:i,header:kt(n)}}var te=512,Se;var Ve=j(()=>{he();Se=Buffer.alloc(te*2)});import{closeSync as Gr,constants as Vr,createReadStream as xi,openSync as Yr,readFileSync as Li}from"node:fs";import{open as Ti}from"node:fs/promises";import*as Ge from"node:path";class qt{depth;items=[];getters=[];putters=[];closed=!1;error;constructor(e){this.depth=e}async push(e){if(this.closed)throw this.error??Error("queue closed");if(this.getters.length>0){this.getters.shift()(e);return}if(this.items.length<this.depth){this.items.push(e);return}await new Promise((t,r)=>{this.putters.push({item:e,resolve:t,reject:r})})}shift(){if(this.items.length>0){let e=this.items.shift(),t=this.putters.shift();if(t)this.items.push(t.item),t.resolve();return Promise.resolve(e)}if(this.closed)return this.error?Promise.reject(this.error):Promise.resolve(void 0);return new Promise((e)=>this.getters.push(e))}close(e){if(this.closed)return;this.closed=!0,this.error=e;for(let t of this.getters.splice(0))t(void 0);for(let t of this.putters.splice(0))t.reject(e??Error("queue closed"))}}function pe(e,t){if(Ge.sep==="/"&&e.startsWith(t)&&e[t.length]==="/")return e.slice(t.length+1);let r=Ge.relative(t,e),n=r===""?".":r;if(n.startsWith(`..${Ge.sep}`)||n==="..")n=e;return n.split(Ge.sep).join("/")}function se(e){return Math.floor(e.mtimeMs/1e3)}function jr(e){return(e&Jt)===Mi}function vt(e){return(e&Jt)===Oi}function Xr(e){return(e&Jt)===Ni}function Ye(e,t){let r=-e,n=Ri[r]??"EWALK",i=Error(`Cannot access ${t}: ${n} (errno ${r})`);return i.code=n,i.errno=r,i.path=t,i}function jt(e){let t=Yr(e,nt);try{return Li(t)}finally{Gr(t)}}async function Zr(e){let t=await Ti(e,nt);try{return new Uint8Array(await t.readFile())}finally{await t.close()}}function Et(e){let t=Yr(e,nt);try{return xi(e,{fd:t,autoClose:!0,highWaterMark:262144})}catch(r){throw Gr(t),r}}function Qr(e,t=2097152){let r=e[Symbol.asyncIterator](),n=[],i=0,s=!1,a,o,c=!1,d=()=>{let h=o;o=void 0,h?.()},l=()=>{if(c||s||a)return;c=!0,(async()=>{try{while(i<t){let h=await r.next();if(h.done){s=!0;break}n.push(h.value),i+=h.value.byteLength,d()}}catch(h){a=h}finally{c=!1,d()}})()};return l(),{async*[Symbol.asyncIterator](){try{for(;;){let h=n.shift();if(h){i-=h.byteLength,l(),yield h;continue}if(a)throw a;if(s)return;await new Promise((m)=>{o=m})}}finally{s=!0,await r.return?.()}},destroy:()=>{s=!0,n.length=0,r.return?.()}}}async function*St(e,t=262144){let r=Buffer.allocUnsafe(t),n=0;for await(let i of e){if(n===0&&i.byteLength>=t){yield i;continue}let s=0;while(s<i.byteLength){let a=Math.min(i.byteLength-s,t-n);if(r.set(i.subarray(s,s+a),n),n+=a,s+=a,n===t)yield r,r=Buffer.allocUnsafe(t),n=0}}if(n>0)yield r.subarray(0,n)}function _t(){let e=process.env.FAST_CACHE_SYNC_READ;return e===void 0||e==="auto"?process.platform==="linux":e==="1"}var qr=1048576,Jr=64,Jt=61440,Mi=16384,Oi=32768,Ni=40960,Ri,nt;var Fe=j(()=>{Ri=process.platform==="darwin"?{2:"ENOENT",12:"ENOMEM",13:"EACCES",20:"ENOTDIR",22:"EINVAL",24:"EMFILE",55:"ENOBUFS",62:"ELOOP",63:"ENAMETOOLONG"}:{2:"ENOENT",12:"ENOMEM",13:"EACCES",20:"ENOTDIR",22:"EINVAL",24:"EMFILE",36:"ENAMETOOLONG",40:"ELOOP",105:"ENOBUFS"};nt=Vr.O_RDONLY|(Vr.O_NOFOLLOW??0)});var tn=`// Native directory walker for the save path.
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
`;var en=()=>{};import{mkdtempSync as Bi,opendirSync as Pi,rmSync as Ii,writeFileSync as Di}from"node:fs";import{createRequire as Ui}from"node:module";import{tmpdir as Wi}from"node:os";import{join as Xt}from"node:path";function Hi(){if(typeof Bun>"u")return!1;if(process.env.FAST_CACHE_NATIVE_WALK==="0")return!1;if(process.platform==="linux"&&(process.arch==="x64"||process.arch==="arm64"))return!0;return process.env.FAST_CACHE_NATIVE_WALK==="1"}function $i(e){if(process.env.FAST_CACHE_NATIVE_WALK==="1")return!0;let t=0,r=[...e];while(r.length>0){let n=r.pop(),i;try{i=Pi(n)}catch{continue}try{for(;;){let s=i.readSync();if(!s)break;if(t++,t>nn)return!0;if(s.isDirectory())r.push(Xt(n,s.name))}}catch{}finally{try{i.closeSync()}catch{}}}return t>nn}function an(e){if(!Hi())return;if(e&&e.length>0&&!$i(e))return;if(it!==void 0)return it??void 0;let t;try{let{cc:r}=zi("bun:ffi");t=Bi(Xt(Wi(),"fast-cache-"));let n=Xt(t,"walk.c");Di(n,tn,{flag:"wx"});let i=r({source:n,symbols:Ki});return it=Vi(i),it}catch{it=null;return}finally{if(t)Ii(t,{recursive:!0,force:!0})}}function Vi(e){return{symbols:{walkOpen:(t,r,n,i)=>{let s=e.symbols.walkOpen(Buffer.from(`${t}\x00`),(r?1:0)|(n?2:0)|(i?4:0));return s},walkWorkspace:(t,r)=>e.symbols.walkWorkspace(t,Buffer.from(`${r}\x00`)),walkNext:e.symbols.walkNext,walkClose:e.symbols.walkClose,walkCounter:(t,r)=>Number(e.symbols.walkCounter(t,r))}}}function Zt(e,t){let r=[],n=new DataView(e.buffer,e.byteOffset,t),i=0;while(i+rn<=t){let s=n.getUint8(i),a=n.getUint8(i+2),o=n.getUint32(i+4,!0),c=n.getUint32(i+8,!0),d=n.getUint32(i+12,!0),l=n.getUint32(i+16,!0),h=n.getUint32(i+20,!0),m=n.getUint32(i+24,!0),f=n.getUint32(i+32,!0)*4294967296+n.getUint32(i+28,!0),y=n.getUint32(i+40,!0)*4294967296+n.getUint32(i+36,!0),k=n.getUint32(i+48,!0)*4294967296+n.getUint32(i+44,!0),_=n.getInt32(i+56,!0)*4294967296+n.getUint32(i+52,!0),p=i+rn,b=p+o+1,R=b+m+1;if(R>t)throw Error("Truncated native walk record");let E=e.toString("utf8",p,p+o),T=m?e.toString("utf8",b,b+m):"";r.push({path:E,kind:Gi(s),mode:c,uid:d,gid:l,nlink:h,size:f,ino:y,dev:k,mtime:_,linkname:T,reason:a,errno:s===255?c:0}),i=R}return r}function Gi(e){switch(e){case 0:return"dir";case 1:return"file";case 2:return"symlink";case 3:return"other";case 255:return"error";default:throw Error(`Unknown native walk record kind ${e}`)}}var zi,rn=64,sn,it,nn=2048,Ki;var on=j(()=>{en();zi=Ui(import.meta.url),sn={getdentsNs:0,statNs:1,sortNs:2,pathNs:3,openNs:4,readlinkNs:5,getdentsCalls:6,statCalls:7,openCalls:8,closeCalls:9,readlinkCalls:10,records:11,readNs:12,readWaitNs:13,readCalls:14,readBytes:15,encodeNs:16,summaryEntries:17,summaryFiles:18,summaryDirs:19,summarySymlinks:20,summaryHardlinks:21,summaryBytes:22,fstatNs:23,fstatCalls:24,pax:25,paxBytes:26};Ki={walkOpen:{args:["ptr","i32"],returns:"i32"},walkWorkspace:{args:["i32","ptr"],returns:"void"},walkNext:{args:["i32","ptr","i32"],returns:"i32"},walkClose:{args:["i32"],returns:"void"},walkCounter:{args:["i32","i32"],returns:"u64"}}});import{closeSync as Yi,lstatSync as cn,openSync as qi,readdirSync as Ji,readlinkSync as ji,readSync as Xi}from"node:fs";import*as _e from"node:path";async function*Ce(e){let{workspace:t,roots:r,signal:n}=e,i=new Set,s=new Set,a=new Map,o={entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0},c=Math.max(0,parseInt(process.env.FAST_CACHE_GC_EVERY??"0",10)),d=0,l=ae(),h=0,m=0,f=Math.max(0,parseInt(process.env.FAST_CACHE_SAVE_GC??"0",10))*1024*1024,y=0;function k(w){if(f<=0)return;if(y+=w,y>=f)y=0,globalThis.Bun?.gc?.(!0)}let _=262144,p=Buffer.alloc(_),b=0;function R(){let w=p.subarray(0,b);return k(w.length),p=Buffer.alloc(_),b=0,w}function*E(w){let g=Ee(w,{paxPrefix:_e.basename(w.name)||"entry"});for(let v of[...g.preamble,g.header]){if(b&&b+v.length>_)yield R();if(v.length>_)yield v;else p.set(v,b),b+=v.length}}let T;function*C(w){if(!e.reemitParentDirs)return;let g=_e.dirname(w);if(g===T)return;T=g;let v;try{v=cn(g)}catch{return}if(!v.isDirectory())return;let M=pe(g,t),O={name:M.endsWith("/")?M:`${M}/`,mode:v.mode&4095,uid:v.uid,gid:v.gid,size:0,mtime:se(v),type:"dir",linkname:"",uname:"",gname:"",devmajor:0,devminor:0};o.entries++,o.directories++,e.onEntry?.(O),yield*E(O)}async function*x(w,g){let v=Et(w),M=v[Symbol.asyncIterator](),O=g;for(;;){let W=l?performance.now():0,A=await M.next();if(l)m+=performance.now()-W;if(A.done)break;let N=A.value;n?.throwIfAborted();let P=Math.min(N.length,O);if(P>0)O-=P,yield P===N.length?N:N.subarray(0,P);if(O<=0)break}if(v.destroy?.(),await v.cancel?.().catch(()=>{return}),O>0){let W=Buffer.alloc(Math.min(O,1048576));while(O>0){let A=Math.min(O,W.length);O-=A,yield W.subarray(0,A)}}}let H=r.length>1&&!e.disjointRoots,D=[],K,U=0;function V(w,g){if(D.length=0,K=void 0,U=0,e.linkedFilesOnly&&!vt(g.mode))throw Error(`Hardlinked file changed type during save: ${w}`);if(e.deferLinkedPath&&g.nlink>1&&vt(g.mode))return e.deferLinkedPath(w),!1;let v=pe(w,t);if(H){if(i.has(v))return!1;i.add(v)}if(jr(g.mode)){let A={name:v.endsWith("/")?v:`${v}/`,mode:g.mode&4095,uid:g.uid,gid:g.gid,size:0,mtime:g.mtime,type:"dir",linkname:"",uname:"",gname:"",devmajor:0,devminor:0};o.entries++,o.directories++,e.onEntry?.(A);for(let N of E(A))D.push(N);return!0}if(Xr(g.mode)){let A={name:v,mode:511,uid:g.uid,gid:g.gid,size:0,mtime:g.mtime,type:"symlink",linkname:g.linkname??ji(w),uname:"",gname:"",devmajor:0,devminor:0};o.entries++,o.symlinks++,e.onEntry?.(A);for(let N of E(A))D.push(N);return!1}if(!vt(g.mode))return!1;if(g.nlink>1){let A=`${g.dev}:${g.ino}`,N=a.get(A);if(N!==void 0&&N!==v){let P={name:v,mode:g.mode&4095,uid:g.uid,gid:g.gid,size:0,mtime:g.mtime,type:"hardlink",linkname:N,uname:"",gname:"",devmajor:0,devminor:0};for(let Q of C(w))D.push(Q);o.entries++,o.hardlinks++,e.onEntry?.(P);for(let Q of E(P))D.push(Q);return!1}a.set(A,v)}let M=g.size,O={name:v,mode:g.mode&4095,uid:g.uid,gid:g.gid,size:M,mtime:g.mtime,type:"file",linkname:"",uname:"",gname:"",devmajor:0,devminor:0};for(let A of C(w))D.push(A);o.entries++,o.files++,e.onEntry?.(O),e.onFileBytes?.(M),o.uncompressedBytes+=M;let W=Math.ceil(M/te)*te;if(!Vt(O)){if(b+te>_)D.push(R());Kt(O,p.subarray(b,b+te)),b+=te}else for(let A of E(O))D.push(A);if(W<=_){if(b+W>_)D.push(R());if(M){let A=l?performance.now():0,N=qi(w,nt);try{let P=0;while(P<M){let Q=Xi(N,p,b+P,M-P,null);if(!Q)break;P+=Q}}finally{Yi(N)}if(l)h+=performance.now()-A}b+=W}else{if(b)D.push(R());K=x(w,M),U=W-M}if(c>0&&++d%c===0){let A=globalThis.Bun;if(typeof A?.gc==="function")A.gc(!0)}return!1}let Z=2,L=[];function F(w){L.push({chunks:D.slice(),large:K?Qr(K):void 0,pad:U,tail:w}),D.length=0,K=void 0,U=0}async function*ke(w){for(let g of w.chunks)yield g;if(w.large)for await(let g of w.large)n?.throwIfAborted(),yield g;if(w.pad)yield Buffer.alloc(w.pad);if(w.tail)yield w.tail}async function*ne(){let w=!1;try{while(L.length>=Z)yield*ke(L.shift());w=!0}finally{if(!w)for(let g of L.splice(0))g.large?.destroy()}}async function*Ie(){while(L.length>0)yield*ke(L.shift())}let Y=performance.now(),S=an(r);u("nativeWalk",S!==void 0);let G=0,q=0,B={},I=Object.entries(sn);if(S&&Zi(e)){u("nativeWalkEncode",!0);let w=()=>Buffer.allocUnsafe(1048576),g={},v={},M={};for(let A of[...r].sort()){if(n?.throwIfAborted(),H){if(s.has(A))continue;s.add(A)}let N=S.symbols.walkOpen(A,l,!0,e.deferLinkedPath!==void 0);if(N<0){if(N===-2||N===-20)continue;throw Ye(N,A)}S.symbols.walkWorkspace(N,t);try{for(;;){let P=w(),Q=S.symbols.walkNext(N,P,P.length);if(Q===0)break;if(Q<0)throw Ye(Q,A);k(Q);let xe=0;while(xe+8<=Q){let Kn=P[xe],De=P.readUInt32LE(xe+4),Ue=xe+8;if(Ue+De>Q)throw Error("Truncated native encode segment");if(Kn===0){if(yield*Ie(),De)yield P.subarray(Ue,Ue+De)}else for(let dt of Zt(P.subarray(Ue,Ue+De),De)){let We=dt.reason,Vn=l?performance.now():0;if(V(dt.path,dt),F(b?R():void 0),yield*ne(),g[We]=(g[We]??0)+1,v[We]=(v[We]??0)+dt.size,l)M[We]=(M[We]??0)+performance.now()-Vn}xe=Ue+De}}}finally{for(let[P,Q]of I){let xe=S.symbols.walkCounter(N,Q);B[P]=(B[P]??0)+xe}S.symbols.walkClose(N)}}let O=B.summaryBytes??0;if(O)e.onFileBytes?.(O);o.entries+=B.summaryEntries??0,o.files+=B.summaryFiles??0,o.directories+=B.summaryDirs??0,o.symlinks+=B.summarySymlinks??0,o.hardlinks+=B.summaryHardlinks??0,o.uncompressedBytes+=O;let W=["none","error","type","hardlink","meta","fd"];for(let[A,N]of Object.entries(g)){let P=W[Number(A)]??`reason${A}`;u(`fallback.${P}.count`,N),u(`fallback.${P}.bytes`,v[Number(A)]??0),u(`fallback.${P}.ms`,M[Number(A)]??0)}}else if(S){let w=Buffer.allocUnsafe(262144);for(let g of[...r].sort()){if(n?.throwIfAborted(),H){if(s.has(g))continue;s.add(g)}let v=S.symbols.walkOpen(g,l);if(v<0){if(v===-2||v===-20)continue;throw Ye(v,g)}try{for(;;){let M=l?performance.now():0,O=S.symbols.walkNext(v,w,w.length);if(l)G+=performance.now()-M;if(O===0)break;if(O<0)throw Ye(O,g);let W=l?performance.now():0,A=Zt(w,O);if(l)q+=performance.now()-W;for(let N of A){if(n?.throwIfAborted(),N.kind==="error")throw Ye(-N.errno,N.path);V(N.path,N);for(let P of D)yield P;if(K){if(yield*K,U)yield Buffer.alloc(U)}}}}finally{if(l)for(let[M,O]of I)B[M]=(B[M]??0)+S.symbols.walkCounter(v,O);S.symbols.walkClose(v)}}}else{let w=[...r].sort().reverse();while(w.length>0){n?.throwIfAborted();let g=w.pop();if(H){if(s.has(g))continue;s.add(g)}let v;try{v=cn(g)}catch(W){let A=W.code;if(A==="ENOENT"||A==="ENOTDIR")continue;throw W}let M=V(g,{mode:v.mode,size:v.size,uid:v.uid,gid:v.gid,mtime:se(v),nlink:v.nlink,ino:v.ino,dev:v.dev});if(F(),yield*ne(),!M)continue;let O;try{O=Ji(g)}catch(W){let A=W.code;if(A==="ENOENT"||A==="ENOTDIR"||A==="EACCES")continue;throw W}O.sort();for(let W=O.length-1;W>=0;W--)w.push(_e.sep==="/"&&g!=="/"?`${g}/${O[W]}`:_e.join(g,O[W]))}}if(yield*Ie(),l){u("nativeWalkFfiMs",G),u("nativeWalkDecodeMs",q),u("saveReadMs",h),u("saveLargeReadMs",m);for(let[w,g]of Object.entries(B))u(`nativeWalk.${w}`,g)}if(b)yield p.subarray(0,b);if(e.emitEnd!==!1)yield Se;if(ae())u("iterativeWalkMs",performance.now()-Y);e.onStats?.(o)}function Zi(e){return process.env.FAST_CACHE_NATIVE_ENCODE!=="0"&&!e.onEntry&&!e.linkedFilesOnly&&(!e.deferLinkedPath||e.disjointRoots===!0)&&!e.reemitParentDirs&&(e.roots.length===1||e.disjointRoots===!0)}var st=j(()=>{ee();on();Ve();Fe()});import{lstatSync as Qi,readdirSync as es,readlinkSync as ts}from"node:fs";import*as qe from"node:path";async function*rs(e){let{workspace:t,roots:r,signal:n}=e,i=new qt(Math.max(1,parseInt(process.env.FAST_CACHE_PREFETCH??String(Jr),10))),s={entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0},a=Math.max(0,parseInt(process.env.FAST_CACHE_GC_EVERY??"0",10)),o=_t(),c=ae();if(o){yield*Ce(e);return}let d=0,l=performance.now(),h=0,m=(async()=>{let p=new Set,b=new Set,R=new Map,E=async(T)=>{n?.throwIfAborted();let C=qe.resolve(T);if(b.has(C))return;b.add(C);let x;try{x=Qi(C)}catch(U){let V=U.code;if(V==="ENOENT"||V==="ENOTDIR")return;throw U}if(e.linkedFilesOnly&&!x.isFile())throw Error(`Hardlinked file changed type during save: ${C}`);if(e.deferLinkedPath&&x.nlink>1&&x.isFile()){e.deferLinkedPath(C);return}let H=pe(C,t);if(p.has(H))return;if(p.add(H),x.isDirectory()){let V={name:H.endsWith("/")?H:`${H}/`,mode:x.mode&4095,uid:x.uid,gid:x.gid,size:0,mtime:se(x),type:"dir",linkname:"",uname:"",gname:"",devmajor:0,devminor:0};s.entries++,s.directories++,e.onEntry?.(V),await i.push(V);let Z;try{Z=es(C)}catch(L){let F=L.code;if(F==="ENOENT"||F==="ENOTDIR"||F==="EACCES")return;throw L}Z.sort();for(let L of Z)await E(qe.join(C,L));return}if(x.isSymbolicLink()){let U=ts(C),V={name:H,mode:511,uid:x.uid,gid:x.gid,size:0,mtime:se(x),type:"symlink",linkname:U,uname:"",gname:"",devmajor:0,devminor:0};s.entries++,s.symlinks++,e.onEntry?.(V),await i.push(V);return}if(!x.isFile())return;if(x.nlink>1){let U=`${x.dev}:${x.ino}`,V=R.get(U);if(V!==void 0){let Z={name:H,mode:x.mode&4095,uid:x.uid,gid:x.gid,size:0,mtime:se(x),type:"hardlink",linkname:V,uname:"",gname:"",devmajor:0,devminor:0};s.entries++,s.hardlinks++,e.onEntry?.(Z),await i.push(Z);return}R.set(U,H)}let D=x.size,K={name:H,mode:x.mode&4095,uid:x.uid,gid:x.gid,size:D,mtime:se(x),type:"file",linkname:"",uname:"",gname:"",devmajor:0,devminor:0,absolute:C};if(D<=qr)if(o)if(c){let U=performance.now();K.data=jt(C),h+=performance.now()-U}else K.data=jt(C);else K.prefetch=Zr(C),K.prefetch.catch(()=>{return});s.entries++,s.files++,e.onEntry?.(K),await i.push(K)};try{let T=[...r].sort();for(let C of T)await E(C);i.close(),u("producerMs",performance.now()-l),u("producerReadMs",h)}catch(T){throw i.close(T),T}})();function*f(p){let b=Ee(p,{paxPrefix:qe.basename(p.name)||"entry"});for(let R of b.preamble)yield R;yield b.header}let y=async function*(p,b){if(b===0)return;let R=Et(p),E=b;for await(let T of R){n?.throwIfAborted();let C=T,x=Math.min(C.length,E);if(x>0)E-=x,yield x===C.length?C:C.subarray(0,x);if(E<=0)break}if(R.destroy?.(),await R.cancel?.().catch(()=>{return}),E>0){let T=Buffer.alloc(Math.min(E,1048576));while(E>0){let C=Math.min(E,T.length);E-=C,yield T.subarray(0,C)}}},k=0,_=performance.now();try{while(!0){let p=await i.shift();if(!p)break;n?.throwIfAborted();for(let E of f(p))yield E;if(p.type!=="file")continue;e.onFileBytes?.(p.size),s.uncompressedBytes+=p.size;let b=0;if(p.data){let E=p.data,T=Math.min(E.byteLength,p.size);if(T>0)b=T,yield T===E.byteLength?E:E.subarray(0,T)}else if(p.prefetch){let E=c?performance.now():0,T=await p.prefetch;if(c)k+=performance.now()-E;let C=Math.min(T.byteLength,p.size);if(C>0)b=C,yield C===T.byteLength?T:T.subarray(0,C)}else if(p.absolute)for await(let E of y(p.absolute,p.size))b+=E.byteLength,yield E;if(b<p.size){let E=p.size-b,T=Buffer.alloc(Math.min(E,1048576));while(E>0){let C=Math.min(E,T.length);E-=C,yield T.subarray(0,C)}}let R=p.size%te;if(R!==0)yield Buffer.alloc(te-R);if(a>0&&++d%a===0){let E=globalThis.Bun;if(typeof E?.gc==="function")E.gc(!0)}}if(e.emitEnd!==!1)yield Se;u("consumerMs",performance.now()-_),u("consumerReadMs",k),e.onStats?.(s)}finally{i.close(),await m.catch(()=>{return})}}async function*Qt(e){yield*St(rs(e))}var er=j(()=>{ee();Ve();st();Fe()});import{opendirSync as ns}from"node:fs";import*as dn from"node:path";function is(e,t){let r=0,n=[...e];while(n.length>0){let i=n.pop(),s;try{s=ns(i)}catch{continue}try{for(;;){let a=s.readSync();if(!a)break;if(r++,r>t)return!1;if(a.isDirectory())n.push(dn.join(i,a.name))}}catch{}finally{try{s.closeSync()}catch{}}}return!0}function Be(e){if(e.linkedFilesOnly||e.reemitParentDirs)return Ce(e);if(!_t()&&process.platform==="darwin"&&(process.env.FAST_CACHE_SYNC_READ===void 0||process.env.FAST_CACHE_SYNC_READ==="auto")&&is(e.roots,1024))return Ce(e);return Qt(e)}var Ct=j(()=>{Fe();st();er()});import{createReadStream as ss,lstatSync as as,mkdtempSync as os,readFileSync as cs,readdirSync as ds,rmSync as ln}from"node:fs";import{lstat as ls,readdir as us}from"node:fs/promises";import{spawn as fs}from"node:child_process";import{cpus as hs,tmpdir as ms}from"node:os";import*as Ae from"node:path";function At(e,t,r){return Ce({workspace:e.workspace,roots:t,signal:e.signal,disjointRoots:!0,linkedFilesOnly:!0,reemitParentDirs:!0,emitEnd:!1,onEntry:e.onEntry,onStats:(n)=>at(r,n)})}function ps(){return{entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0}}function xt(e){try{let t=JSON.parse(cs(e,"utf8"));if(!Array.isArray(t.linkedPaths)||!t.stats)throw Error("Invalid fragment sidecar");return t}catch(t){throw Error(`Cannot read fragment metadata: ${e}`,{cause:t})}}function at(e,t){e.entries+=t.entries,e.files+=t.files,e.directories+=t.directories,e.symlinks+=t.symlinks,e.hardlinks+=t.hardlinks,e.uncompressedBytes+=t.uncompressedBytes}async function ws(e){let t=Array(e.length).fill(0),r=0,n=async()=>{while(r<e.length){let i=r++;t[i]=await ks(e[i])}};return await Promise.all(Array.from({length:Math.min(ys,e.length)},n)),t}async function ks(e){let t=0,r=[e];while(r.length>0){let n=r.splice(Math.max(0,r.length-gs)),i=await Promise.all(n.map(async(s)=>{try{let a=await ls(s);if(a.isDirectory())try{return{current:s,children:await us(s)}}catch{return}if(a.isFile())t+=a.size}catch{}return}));for(let s of i){if(!s)continue;for(let a of s.children)r.push(Ae.join(s.current,a))}}return t}function bs(e,t,r,n){let i=[],s=0;for(let a=0;a<r;a++){let o=r-a;if(o===1){i.push(e.slice(s));break}let c=0;for(let y=s;y<e.length;y++)c+=t[y]??0;let d=c/o,l=a===0&&n>0?d*Math.min(1,n):d,h=[],m=0,f=e.length-(o-1);while(s<f)if(h.push(e[s]),m+=t[s]??0,s++,m>=l)break;i.push(h)}return i}async function Je(e){let t=e.roots[0];if(process.env.FAST_CACHE_FRAGMENT_READY!=="1")return null;if(process.env.FAST_CACHE_PARALLEL_SAVE==="0")return null;if(!t||process.platform!=="linux"&&process.platform!=="darwin"||e.roots.length!==1)return null;let r;try{r=as(t)}catch{return null}if(!r.isDirectory())return null;let n=ds(t).sort(),i=Math.max(2,parseInt(process.env.FAST_CACHE_PARALLEL_MIN_CHILDREN??"64",10));if(n.length<i)return null;let s=parseInt(process.env.FAST_CACHE_PARALLEL_WORKERS??"0",10),a=Math.min(s>0?s:Math.min(4,Math.max(1,hs().length-1)),n.length);if(a<2)return null;let o=n.map((m)=>Ae.join(t,m)),c=Math.max(0,parseFloat(process.env.FAST_CACHE_FIRST_FRAME_FRACTION??"0.5")||0),d=process.env.FAST_CACHE_PARALLEL_BALANCE!=="0",l,h=[];if(d){let m=performance.now(),f=await ws(o);u("parallelEstimateMs",Math.round((performance.now()-m)*10)/10),l=bs(o,f,a,c);let y=new Map;o.forEach((k,_)=>y.set(k,f[_])),h=l.map((k)=>k.reduce((_,p)=>_+(y.get(p)??0),0))}else{let m=Math.ceil(n.length/a);l=[];for(let f=0;f<n.length;f+=m)l.push(o.slice(f,f+m))}return{root:t,rootStat:r,children:n,groups:l,estimatedBytes:h}}async function*tr(e,t){let r=t===void 0?await Je(e):t;if(!r){yield*Be(e);return}let{root:n,rootStat:i,groups:s}=r,a=os(Ae.join(ms(),"fast-cache-frag-")),o=process.env.FAST_CACHE_FRAGMENT_SCRIPT||"",c=o?[o,"--write-fragment"]:["--write-fragment"],d=s.map((l,h)=>{let m=Ae.join(a,`${h}.tar`),f=Ae.join(a,`${h}.hardlinks.json`),y=fs(process.execPath,[...c,m,e.workspace,...l],{env:{...process.env,FAST_CACHE_DEFERRED_HARDLINKS:f},stdio:["ignore","ignore","pipe"]}),k=[];y.stderr?.on("data",(p)=>k.push(p));let _=new Promise((p,b)=>{y.on("error",b),y.on("exit",(R)=>p(R??1))});return{child:y,output:m,sidecar:f,exited:_,stderr:k}});try{let l=pe(n,e.workspace),h={name:l.endsWith("/")?l:`${l}/`,mode:i.mode&4095,uid:i.uid,gid:i.gid,size:0,mtime:se(i),type:"dir",linkname:"",uname:"",gname:"",devmajor:0,devminor:0},m=Ee(h,{paxPrefix:Ae.basename(h.name)||"entry"});for(let k of m.preamble)yield k;yield m.header;for(let k of d){let _=await k.exited;if(_!==0)throw Error(`Save fragment failed (${_}): ${Buffer.concat(k.stderr).toString("utf8").slice(-2e3)}`);let p=ss(k.output);for await(let b of p)yield b;ln(k.output,{force:!0})}let f=[],y=ps();for(let k of d){let _=xt(k.sidecar);at(y,_.stats);for(let p of _.linkedPaths)f.push(p)}if(f.length)yield*At(e,f,y);if(y.entries++,y.directories+=1,e.emitEnd!==!1)yield Se;u("parallelFragments",s.length),u("deferredHardlinks",y.hardlinks),e.onStats?.(y)}finally{for(let l of d)if(l.child.exitCode===null)l.child.kill("SIGKILL");ln(a,{recursive:!0,force:!0})}}var gs=64,ys=8;var rr=j(()=>{ee();Ve();st();Ct();Fe()});function un(e,t){if((process.platform==="linux"||process.platform==="darwin")&&e.roots.length===1&&process.env.FAST_CACHE_PARALLEL_SAVE!=="0")return St(tr(e,t));return Be(e)}var Lt=j(()=>{Fe();rr();Ct();Fe();st();er();Ct();rr()});import{createWriteStream as ka,writeFileSync as ba}from"node:fs";function va(){let e=process.env.FAST_CACHE_ZSTD_LEVEL,t=e===void 0?NaN:parseInt(e,10);return Number.isFinite(t)?Math.max(1,Math.min(22,t)):3}function Ea(){let e=process.env.FAST_CACHE_ZSTD_WORKERS,t=e===void 0?0:parseInt(e,10)||0;return t>0?Math.min(8,t):1}async function Hn(e,t,r){let n=performance.now(),i=process.cpuUsage(),s=ka(e,{highWaterMark:1048576}),a=process.env.FAST_CACHE_DEFERRED_HARDLINKS,o=[],c,d={workspace:t,roots:r,disjointRoots:!0,deferLinkedPath:a?(f)=>o.push(f):void 0,emitEnd:!1,onStats:(f)=>{c=f}},l=process.env.FAST_CACHE_FRAGMENT_COMPRESSION,h=Be(d),m=l==="zstd"?gt(h,va(),Ea(),{endMarker:!1}):l==="gzip"?He(h,"gzip"):h;try{for await(let f of m)if(!s.write(f))await new Promise((y,k)=>{s.once("drain",y),s.once("error",k)})}finally{await new Promise((f,y)=>s.end((k)=>k?y(k):f()))}if(a){let f=process.cpuUsage(i);ba(a,JSON.stringify({linkedPaths:o,cpuUserMs:f.user/1e3,cpuSystemMs:f.system/1e3,wallMs:performance.now()-n,stats:c??{entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0}}))}}var $n=j(()=>{Lt();$e();Wt();fe()});var Ze={timeOriginMs:performance.timeOrigin,firstModulePerfMs:performance.now(),firstModuleEpochMs:performance.timeOrigin+performance.now()};function Nt(e){let t=process.env[e];if(t===void 0||t==="")return;let r=Number(t);return Number.isFinite(r)&&r>0?r:void 0}function Le(e){return Math.round(e*10)/10}function gr(e,t){let r=Nt("FAST_CACHE_SPAWN_EPOCH_MS"),n=Nt("FAST_CACHE_BOOTSTRAP_LOADED_MS"),i=Nt("FAST_CACHE_BOOTSTRAP_HANDOFF_MS"),s=r??Ze.timeOriginMs,a=Ze.timeOriginMs+t,o={};if(n!==void 0)o.startupSpawnToBootstrapLoadedMs=Le(n-s),o.startupBootstrapLoadedToHandoffMs=i!==void 0?Le(i-n):0;else o.startupSpawnToBootstrapLoadedMs=0,o.startupBootstrapLoadedToHandoffMs=0;if(i!==void 0)o.startupHandoffToRuntimeMs=Le(Ze.timeOriginMs-i);else o.startupHandoffToRuntimeMs=0;return o.startupRuntimeToFirstModuleMs=Le(Ze.firstModulePerfMs),o.startupFirstModuleToEntryMs=Le(e-Ze.firstModulePerfMs),o.startupEntryToMetricsBeginMs=Le(t-e),o.startupSpawnToMetricsBeginMs=Le(a-s),o}var Rt=globalThis.fetch;if(process.platform!=="win32"&&process.env.FAST_CACHE_PRECONNECT!=="0"&&Rt&&typeof Rt.preconnect==="function")for(let e of["ACTIONS_RESULTS_URL","ACTIONS_CACHE_URL"]){let t=process.env[e];if(!t)continue;try{let r=Rt.preconnect(t);if(r&&typeof r.catch==="function")r.catch(()=>{return})}catch{}}ge();ee();ge();ee();function jn(){let e=process.env.GITHUB_SERVER_URL;if(!e)return!1;let t=new URL(e).hostname.toLowerCase();return t!=="github.com"&&![".ghe.com",".localhost"].some((r)=>t.endsWith(r))}function tt(){if(jn())return"v1";return process.env.ACTIONS_CACHE_SERVICE_V2?"v2":"v1"}function ht(){if(tt()==="v2")return process.env.ACTIONS_RESULTS_URL||"";return process.env.ACTIONS_CACHE_URL||process.env.ACTIONS_RESULTS_URL||""}function Lr(){if(tt()==="v2")return!!process.env.ACTIONS_RESULTS_URL;return!!process.env.ACTIONS_CACHE_URL}var Xn=["none","read","write","write-only"];function mt(){return(process.env.ACTIONS_CACHE_MODE||"").trim().toLowerCase()}function Tr(e=mt()){if(!Xn.includes(e))return!0;return e==="write"||e==="write-only"}function Ne(){let e=process.env.ACTIONS_RUNTIME_TOKEN;if(!e)throw Error("Unable to get the ACTIONS_RUNTIME_TOKEN env variable");return e}ge();fe();he();ee();$e();import{chmodSync as fo,closeSync as ho,constants as pi,fchmodSync as mo,futimesSync as po,lstatSync as go,mkdirSync as yo,openSync as wo,realpathSync as ko,unlinkSync as bo,utimesSync as vo,writeSync as Eo,writevSync as So}from"node:fs";he();ee();Ve();import{createRequire as mi}from"node:module";var eo=mi(import.meta.url);var xo=Promise.resolve();var Lo=pi.O_NOFOLLOW??0;he();import{readdir as gi,realpath as yi,stat as zr}from"node:fs/promises";import*as Yt from"node:os";import*as z from"node:path";var wi=/[*?[]/;function bt(){let e=process.env.GITHUB_WORKSPACE;return e?z.resolve(e):process.cwd()}function ki(e){if(e==="~")return Yt.homedir();if(e.startsWith("~/")||e.startsWith("~\\"))return z.join(Yt.homedir(),e.slice(2));return e}function bi(e){let t=e.trim();if(!t)return t;t=ki(t);let r=t.split(/[\\/]+/);for(let n=0;n<r.length;n++){if(r[n]==="..")throw new ye(`Invalid pattern '${e}'. Relative pathing '.' and '..' is not allowed.`);if(r[n]==="."&&n!==0)throw new ye(`Invalid pattern '${e}'. Relative pathing '.' and '..' is not allowed.`)}return t}function vi(e){let t=e.trim(),r=!1;while(t.startsWith("!"))r=!r,t=t.slice(1).trim();return{negate:r,value:t}}function Ei(e,t){return z.isAbsolute(e)?z.normalize(e):z.resolve(t,e)}function Si(e){return wi.test(e)}function _i(e){let t=e.replace(/\\/g,"/"),r="";for(let n=0;n<t.length;n++){let i=t[n];if(i==="*")if(t[n+1]==="*")if(n++,t[n+1]==="/")n++,r+="(?:.*/)?";else r+=".*";else r+="[^/]*";else if(i==="?")r+="[^/]";else if(i==="["){let s=n+1;if(t[s]==="!"||t[s]==="^")s++;if(t[s]==="]")s++;while(s<t.length&&t[s]!=="]")s++;if(s>=t.length)r+="\\[";else{let a=t.slice(n+1,s);if(a.startsWith("!"))a=`^${a.slice(1)}`;r+=`[${a}]`,n=s}}else if("\\^$+.|(){}".includes(i))r+=`\\${i}`;else r+=i}return new RegExp(`^${r}$`)}function Hr(e,t){let r=e.replace(/\\/g,"/"),n=t.replace(/\\/g,"/"),i=globalThis.Bun;if(i?.Glob)try{return new i.Glob(r).match(n)}catch{}return _i(r).test(n)}async function Ci(e,t){let r=globalThis.Bun;if(!r?.Glob)return Ai(e,t);let n=[],i=new r.Glob(e);for await(let s of i.scan({cwd:t,dot:!0,onlyFiles:!1,followSymlinks:!1,absolute:!1}))n.push(s);return n}async function $r(e,t,r,n,i){i?.throwIfAborted();let s;try{s=await yi(e)}catch{s=e}if(n.has(s))return;n.add(s);let a;try{a=await gi(e,{withFileTypes:!0})}catch{return}for(let o of a){let c=z.join(e,o.name),d=z.relative(e,c).split(z.sep).join("/");if(Hr(t,d))r.push(c);if(o.isDirectory())await $r(c,t,r,n,i)}}async function Ai(e,t){let r=[];return await $r(t,e.split(z.sep).join("/"),r,new Set),r}async function Gt(e){try{return await zr(e),!0}catch{return!1}}async function Kr(e,t=bt(),r){let n=[],i=[];for(let c of e){if(!c)continue;let d=c.trim();if(!d||d.startsWith("#"))continue;let{negate:l,value:h}=vi(d);if(!h)continue;let m=bi(h),f=Ei(m,t);if(l)i.push(f);else n.push(f)}let s=new Set;for(let c of n){r?.throwIfAborted();let d=z.parse(c),h=c.slice(d.root.length).split(z.sep).filter(Boolean),m=0;for(let p of h){if(Si(p))break;m++}let f=m>0?z.join(d.root,...h.slice(0,m)):d.root;if(m===h.length){if(await Gt(f))s.add(f);continue}let y=h.slice(m).join("/")||"**",k;try{k=await zr(f)}catch{continue}if(!k.isDirectory())continue;let _=await Ci(y,f);for(let p of _){let b=z.resolve(f,p);if(await Gt(b))s.add(b)}if(/(^|\/)\*\*$/.test(y)&&await Gt(f))s.add(f)}let a=[];for(let c of[...s].sort()){let d=!1;for(let l of i)if(Hr(l,c)){d=!0;break}if(!d)a.push(c)}let o=a.map((c)=>{let d=z.relative(t,c);return d===""?".":d.split(z.sep).join("/")});return{roots:a,names:o,workspace:t}}fe();ee();$e();Ve();Lt();import{createReadStream as fn,createWriteStream as vs,mkdtempSync as Es,rmSync as hn,statSync as nr}from"node:fs";import{pipeline as Ss}from"node:stream/promises";import{spawn as _s}from"node:child_process";import*as Pe from"node:path";import{tmpdir as Cs}from"node:os";function As(){return{entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0}}function xs(e){let t=Buffer.allocUnsafe(8+e.byteLength);return t.writeUInt32LE(407710288,0),t.writeUInt32LE(e.byteLength,4),Buffer.from(e).copy(t,8),t}function ot(e){return xs(Buffer.from(JSON.stringify(e),"utf8"))}var ir=new Uint8Array([81,42,77,24,0,0,0,0]);function sr(e){return e.byteLength>=4&&e[0]===80&&e[1]===42&&e[2]===77&&e[3]===24}async function mn(e,t){async function*r(){yield*e}let n=[];for await(let i of He(r(),t))n.push(Buffer.from(i));return Buffer.concat(n)}function Ls(e,t){let r=pe(t.root,e.workspace);return{name:r.endsWith("/")?r:`${r}/`,mode:t.rootStat.mode&4095,uid:t.rootStat.uid,gid:t.rootStat.gid,size:0,mtime:se(t.rootStat),type:"dir",linkname:"",uname:"",gname:"",devmajor:0,devminor:0}}function Ts(e){let t=Ee(e,{paxPrefix:Pe.basename(e.name)||"entry"});return[...t.preamble,t.header]}async function pn(e,t,r){if(t==="gzip")return;let n=r===void 0?await Je(e):r;if(!n)return;return Ms(e,n)}async function*Ms(e,t){let r=Ls(e,t),n=Es(Pe.join(Cs(),"fast-cache-frame-")),i=process.env.FAST_CACHE_FRAGMENT_SCRIPT||"",s=i?[i,"--write-fragment"]:["--write-fragment"],a=t.groups.map((L,F)=>({index:F,group:L,output:Pe.join(n,`${F}.zst`),sidecar:Pe.join(n,`${F}.json`),stderr:[],settledBytes:0,readBytes:0,removed:!1,started:!1})),o=As(),c=[],d=0,l=0,h=0,m=4194304,f=0,y=0,k=0,_=0,p=0,b=0,R=0,E=0,T=0,C=[];function x(){if(!ae())return;let L=0;for(let F of a){if(F.removed)continue;try{L+=nr(F.output).size}catch{}}if(_++,L<=k)return;k=L;try{let F=process.memoryUsage();p=F.heapUsed,b=F.arrayBuffers,R=F.external,E=F.rss}catch{}}let H=Math.max(1,Math.min(a.length,parseInt(process.env.FAST_CACHE_FRAGMENT_CONCURRENCY??"0",10)||a.length)),D=0,K=0,U=0,V=!1;function Z(){while(!V&&U<a.length&&D<H){let L=a[U++];if(L.started=!0,D++,D>K)K=D;let F=_s(process.execPath,[...s,L.output,e.workspace,...L.group],{env:{...process.env,FAST_CACHE_FRAGMENT_COMPRESSION:"zstd",FAST_CACHE_ZSTD_WORKERS:"0",FAST_CACHE_DEFERRED_HARDLINKS:L.sidecar},stdio:["ignore","ignore","pipe"]});L.child=F,F.stderr?.on("data",(ne)=>L.stderr.push(ne));let ke=new Promise((ne,Ie)=>{F.on("error",Ie),F.on("exit",(Y)=>ne(Y??1))});L.exited=ke,ke.then((ne)=>{if(D--,ne!==0)V=!0;else{try{L.settledBytes=nr(L.output).size}catch{L.settledBytes=0}if(f+=L.settledBytes,C.push(L.settledBytes),l+=L.settledBytes,l>h)h=l;x()}Z()}).catch(()=>{D--,V=!0,Z()})}}Z();try{yield ot({t:"FCA",v:1});let F=await mn(Ts(r),"zstd-without-long");yield ot({t:"f",k:"root",n:F.byteLength}),yield F;for(let Y of a){Z();let S=Y.exited;if(!S)throw Error(`Save fragment ${Y.index} was never started`);let G=await S;if(G!==0)throw Error(`Save fragment failed (${G}): ${Buffer.concat(Y.stderr).toString("utf8").slice(-2e3)}`);let q=xt(Y.sidecar);at(o,q.stats),d+=(q.cpuUserMs??0)+(q.cpuSystemMs??0);for(let w of q.linkedPaths)c.push(w);l-=Y.settledBytes,Y.settledBytes=0,x();let B=fn(Y.output),I=0;for await(let w of B){if(y+=w.byteLength,Y.readBytes+=w.byteLength,w.byteLength>T)T=w.byteLength;if(I+=w.byteLength,I>=m)I=0,x();yield w}Y.removed=!0,hn(Y.output,{force:!0}),x()}if(c.length){let Y=At(e,c,o),S=Pe.join(n,"linked.zst");await Ss(He(Y,"zstd-without-long"),vs(S)),yield ot({t:"f",k:"links",n:nr(S).size}),yield*fn(S)}let ne=await mn([Se],"zstd-without-long");yield ot({t:"f",k:"tail",n:ne.byteLength}),yield ne,o.entries++,o.directories+=1,ue("archive.uncompressed",o.uncompressedBytes),e.onFileBytes?.(o.uncompressedBytes),yield ot({t:"end"}),u("parallelFragments",t.groups.length),u("frameEstimatedBytes",t.estimatedBytes),u("frameConcurrencyLimit",H),u("frameConcurrencyMax",K),u("deferredHardlinks",o.hardlinks),u("framedArchive",!0),u("frameWorkerCpuMs",d),u("frameOrderWaitMaxBytes",h),u("frameSpoolWrittenBytes",f),u("frameSpoolReadBytes",y),u("frameSpoolMaxBytes",k),u("frameSpoolSamples",_),u("frameSpoolMaxHeapUsedBytes",p),u("frameSpoolMaxArrayBuffersBytes",b),u("frameSpoolMaxExternalBytes",R),u("frameSpoolMaxRssBytes",E),u("frameSpoolMaxReadChunkBytes",T),u("frameSpoolFragmentBytes",C),e.onStats?.(o)}finally{for(let L of a)if(L.child&&L.child.exitCode===null)L.child.kill("SIGKILL");hn(n,{recursive:!0,force:!0})}}ee();$e();fe();import{createHash as Ns}from"node:crypto";import{accessSync as Rs,constants as Fs,statSync as Bs}from"node:fs";import*as gn from"node:path";function Ps(e){let t=globalThis.Bun?.CryptoHasher;if(t)try{return new t("sha256").update(e).digest("hex")}catch{}return Ns("sha256").update(e).digest("hex")}function Tt(e,t,r=!1,n=process.platform){let i=e.slice();if(t)i.push(t);if(n==="win32"&&!r)i.push("windows-only");return i.push(Mr),Ps(i.join("|"))}function Is(e){let t=process.env.PATH??"",r=process.platform==="win32"?";":":",n=process.platform==="win32"?(process.env.PATHEXT??".EXE;.CMD;.BAT;.COM").split(";"):[""];for(let i of t.split(r)){if(!i)continue;for(let s of n){let a=gn.join(i,`${e}${s}`);try{if(!Bs(a).isFile())continue;if(process.platform!=="win32")Rs(a,Fs.X_OK);return a}catch{}}}return}function ar(){let e=(process.env.FAST_CACHE_COMPRESSION??"").trim().toLowerCase();if(e==="gzip")return"gzip";if(e==="zstd"||e==="zstd-without-long")return"zstd-without-long";let t=globalThis.Bun?.which;if(typeof t==="function")try{if(t("zstd"))return"zstd-without-long";return"gzip"}catch{}return Is("zstd")?"zstd-without-long":"gzip"}fe();he();ge();ge();fe();he();ee();function Xe(e){return new Promise((t)=>setTimeout(t,e))}function kn(e){if(process.platform==="win32"||process.env.FAST_CACHE_PRECONNECT==="0")return;let t=globalThis.fetch;if(!t||typeof t.preconnect!=="function")return;try{let r=t.preconnect(e);if(r&&typeof r.catch==="function")r.catch(()=>{return})}catch{}}function je(e){return e===429||e===502||e===503||e===504||e>=500}var de={requests:0,retries:0,status429:0,status503:0};function bn(e,t){if(de.requests++,e===429)de.status429++;if(e===503)de.status503++;if(t)de.retries++}function vn(e,t){return`${e.endsWith("/")?e:`${e}/`}${t}`}async function ct(e,t,r={}){let n=r.attempts??Rr,i=r.delayMs??Fr,s;for(let a=1;a<=n;a++){let o=new Headers(t.headers);if(o.set("User-Agent",pt),r.token)o.set("Authorization",`Bearer ${r.token}`);for(let[c,d]of Object.entries(r.headers??{}))o.set(c,d);try{let c=await fetch(e,{...t,headers:o,signal:r.signal});bn(c.status,!c.ok&&a<n&&je(c.status));let d=await c.text(),l;try{l=d?JSON.parse(d):{}}catch{l={}}if(c.ok)return{status:c.status,headers:c.headers,body:l,text:d};let h=l.message??l.msg??d??`Cache service responded with ${c.status}`;if(a<n&&je(c.status)){re(`HTTP ${c.status} from ${e}; retrying in ${i} ms`),await Xe(i),s=new J(h,c.status);continue}throw new J(h,c.status)}catch(c){if(c instanceof J&&!je(c.statusCode??0))throw c;if(s=c,a<n){re(`Request to ${e} failed: ${c.message}; retrying`),await Xe(i);continue}throw c}}throw s instanceof Error?s:Error(String(s))}function Ds(e){let t=0;for(let r of e)t+=r.byteLength;return t}function Us(e,t){let r=e.slice(),n=0;return new ReadableStream({pull(i){while(n<r.length){let s=r[n++];if(s.byteLength>0){i.enqueue(s);return}}if(t)t.settled=!0;i.close()},cancel(){if(t)t.settled=!0}})}function En(e,t,r){if(t===0){if(r)r.settled=!0;return{body:new Uint8Array(0)}}return{body:Us(e,r),duplex:"half"}}class Sn{blockSize;capacity;free=[];allocated=0;constructor(e,t){this.blockSize=e;this.capacity=t}acquire(){let e=this.free.pop();if(e)return e;if(this.allocated>=this.capacity)throw Error(`Upload buffer pool exhausted (${this.capacity} blocks of ${this.blockSize} bytes)`);return this.allocated++,Buffer.allocUnsafe(this.blockSize)}release(e){this.free.push(e)}stats(){return{capacity:this.capacity,allocated:this.allocated,free:this.free.length}}}class cr{blockSize;parts=[];used=0;pooled;mode;pool;copiedBytes=0;ownedBytes=0;compactedBytes=0;quarantined=0;constructor(e,t){this.blockSize=e;this.pool=new Sn(e,t+1)}get pending(){return this.used}append(e,t,r,n){if(this.used===0&&this.mode===void 0)this.mode=n?"owned":"pooled";let i=e.subarray(t,t+r);if(this.mode==="owned"){if(n)if(e.buffer.byteLength>r*2)i=Buffer.from(i),this.compactedBytes+=r;else this.ownedBytes+=r;else i=Buffer.from(i),this.copiedBytes+=r;this.parts.push(i)}else{let s=this.pooled;if(!s)s=this.pool.acquire(),this.pooled=s;s.set(i,this.used),this.copiedBytes+=r}this.used+=r}take(){if(this.used===0)return;if(this.pooled)this.parts.push(this.pooled.subarray(0,this.used));let e={parts:this.parts,size:this.used,pooled:this.pooled};return this.parts=[],this.used=0,this.pooled=void 0,e}release(e,t=!0){if(e.parts.length=0,e.pooled){if(t)this.pool.release(e.pooled);else this.quarantined++;e.pooled=void 0}}stats(){let e=this.pool.stats();return{uploadBufferPoolCapacity:e.capacity,uploadBufferPoolAllocated:e.allocated,uploadBufferPoolQuarantined:this.quarantined,uploadSinkCopiedBytes:this.copiedBytes,uploadSinkOwnedBytes:this.ownedBytes,uploadSinkCompactedBytes:this.compactedBytes}}}async function or(e,t,r,n,i){let s=Array.isArray(t)?t:void 0,a=s?Ds(s):t.byteLength,o=4,c;for(let d=1;d<=4;d++){let l=s&&a>0?{settled:!1}:void 0;try{let h={method:"PUT",headers:{...r,"Content-Length":String(a)},signal:n.signal};if(s){let y=En(s,a,l);if(h.body=y.body,y.duplex)h.duplex=y.duplex}else h.body=t;let m;try{m=await fetch(e,h)}finally{if(l&&!l.settled&&i)i.settled=!1}if(bn(m.status,!m.ok&&d<4&&je(m.status)),m.ok){ue("upload",a),n.onUploaded?.(a),await m.arrayBuffer().catch(()=>{return});return}let f=await m.text().catch(()=>"");if(d<4&&je(m.status)){await Xe(250*d),c=new J(f||`Upload failed with ${m.status}`,m.status);continue}throw new J(f||`Upload failed with ${m.status}`,m.status)}catch(h){if(c=h,n.signal?.aborted)throw h;if(d<4){await Xe(250*d);continue}throw h}}throw c instanceof Error?c:Error(String(c))}function Ws(e){return Buffer.from(e.toString(16).padStart(16,"0"),"ascii").toString("base64")}function yn(e,t){let r=new URL(e);for(let[n,i]of Object.entries(t))r.searchParams.set(n,i);return r.toString()}class dr{url;blockSize;concurrency;signal;startedAt;builder;index=0;ids=[];inflight=new Set;startedBlocks=!1;totalSize=0;uploadRequestMs=0;firstUploadAt;failure;constructor(e,t={}){this.url=e,this.blockSize=Math.max(4194304,t.blockSize??33554432),this.concurrency=Math.max(1,t.concurrency??6),this.signal=t.signal,this.startedAt=t.startedAt,this.builder=new cr(this.blockSize,this.concurrency);try{let r=new URL(e);u("uploadHost",r.hostname)}catch{}kn(this.url)}async write(e,t={}){this.totalSize+=e.byteLength;let r=t.owned===!0,n=0;while(n<e.byteLength){let i=Math.min(e.byteLength-n,this.blockSize-this.builder.pending);if(this.builder.append(e,n,i,r),n+=i,this.builder.pending===this.blockSize)await this.flushBlock()}}async flushBlock(){let e=this.builder.take();if(!e)return;this.startedBlocks=!0;let t=this.index++,r=Ws(t);this.ids.push(r);let n=yn(this.url,{comp:"block",blockid:r});if(this.firstUploadAt===void 0)this.firstUploadAt=performance.now();let i=performance.now(),s={settled:!0},a;if(a=or(n,e.parts,{"x-ms-blob-type":"BlockBlob","x-ms-version":"2023-11-03","Content-Type":"application/octet-stream"},{signal:this.signal},s).then(()=>{this.builder.release(e,s.settled)},(o)=>{throw this.builder.release(e,!1),this.failure??=o,o}).finally(()=>{this.uploadRequestMs+=performance.now()-i,this.inflight.delete(a)}),a.catch(()=>{return}),this.inflight.add(a),this.inflight.size>=this.concurrency)await Promise.race(this.inflight)}async finish(){if(!this.startedBlocks){let e=this.builder.take(),t=e?.parts??[];if(this.firstUploadAt===void 0)this.firstUploadAt=performance.now();let r=performance.now(),n=Buffer.concat(t),i={"x-ms-blob-type":"BlockBlob","x-ms-version":"2023-11-03","Content-Type":"application/octet-stream"};try{await or(this.url,n,i,{signal:this.signal})}finally{if(e)this.builder.release(e,!0)}this.uploadRequestMs+=performance.now()-r}else{await this.flushBlock();while(this.inflight.size>0){let n=(await Promise.allSettled([...this.inflight])).find((i)=>i.status==="rejected");if(n)throw n.reason}if(this.failure!==void 0)throw this.failure;let e='<?xml version="1.0" encoding="utf-8"?><BlockList>'+this.ids.map((r)=>`<Latest>${r}</Latest>`).join("")+"</BlockList>",t=yn(this.url,{comp:"blocklist"});await or(t,Buffer.from(e,"utf8"),{"x-ms-version":"2023-11-03","Content-Type":"application/xml"},{signal:this.signal})}u("uploadRequestMs",this.uploadRequestMs),u("uploadBytes",this.totalSize),u("httpRequests",de.requests),u("httpRetries",de.retries),u("http429",de.status429),u("http503",de.status503);for(let[e,t]of Object.entries(this.builder.stats()))u(e,t);if(this.startedAt!==void 0&&this.firstUploadAt!==void 0)u("firstUploadMs",this.firstUploadAt-this.startedAt);return{size:this.totalSize}}}class lr{url;chunkSize;concurrency;token;signal;builder;offset=0;inflight=new Set;totalSize=0;uploadRequestMs=0;failure;constructor(e,t={}){this.url=e,this.chunkSize=Math.max(1,t.uploadChunkSize??t.blockSize??33554432),this.concurrency=Math.max(1,t.concurrency??4),this.token=t.token,this.signal=t.signal,this.builder=new cr(this.chunkSize,this.concurrency),kn(this.url)}async write(e,t={}){this.totalSize+=e.byteLength;let r=t.owned===!0,n=0;while(n<e.byteLength){let i=Math.min(e.byteLength-n,this.chunkSize-this.builder.pending);if(this.builder.append(e,n,i,r),n+=i,this.builder.pending===this.chunkSize)await this.flush()}}async flush(){let e=this.builder.take();if(!e)return;let t=e.size,r=this.offset,n=r+t-1;this.offset+=t;let i={"Content-Type":"application/octet-stream","Content-Range":`bytes ${r}-${n}/*`,"Content-Length":String(t)};if(this.token)i.Authorization=`Bearer ${this.token}`;let s={settled:!0},a;if(a=(async()=>{let o=performance.now(),c;for(let d=1;d<=3;d++){let l={settled:!1},h=En(e.parts,t,l),m={method:"PATCH",headers:{...i,"User-Agent":pt},body:h.body,signal:this.signal};if(h.duplex)m.duplex=h.duplex;let f;try{f=await fetch(this.url,m)}catch(k){if(!l.settled)s.settled=!1;if(c=k,this.signal?.aborted)throw k;if(d===3)throw k;await Xe(250*d);continue}if(!l.settled)s.settled=!1;if(f.ok){ue("upload",t),await f.arrayBuffer().catch(()=>{return}),this.uploadRequestMs+=performance.now()-o;return}let y=await f.text().catch(()=>"");if(c=new J(y||`Cache service responded with ${f.status} during upload chunk`,f.status),this.signal?.aborted)throw c;if(!je(f.status)||d===3)throw c;await Xe(250*d)}throw c instanceof Error?c:Error(String(c))})().then(()=>{this.builder.release(e,s.settled)},(o)=>{throw this.builder.release(e,!1),this.failure??=o,o}).finally(()=>{this.inflight.delete(a)}),a.catch(()=>{return}),this.inflight.add(a),this.inflight.size>=this.concurrency)await Promise.race(this.inflight)}async finish(){await this.flush();while(this.inflight.size>0){let t=(await Promise.allSettled([...this.inflight])).find((r)=>r.status==="rejected");if(t)throw t.reason}if(this.failure!==void 0)throw this.failure;u("uploadRequestMs",this.uploadRequestMs),u("uploadBytes",this.totalSize),u("httpRequests",de.requests),u("httpRetries",de.retries),u("http429",de.status429),u("http503",de.status503);for(let[e,t]of Object.entries(this.builder.stats()))u(e,t);return{size:this.totalSize}}}function ur(e){let t=ht();if(!t)throw Error("Cache Service Url not found, unable to restore cache.");return vn(t,`_apis/artifactcache/${e}`)}var _n="application/json;api-version=6.0-preview.1";async function Cn(e,t,r,n,i){let s=Tt(t,r,n),a={key:e,version:s};if(i!==void 0)a.cacheSize=i;let o;try{o=await ct(ur("caches"),{method:"POST",headers:{"Content-Type":"application/json",Accept:_n},body:JSON.stringify(a)},{token:Ne(),attempts:2})}catch(c){if(c instanceof J&&c.message.includes(Br))throw new ve(`Unable to reserve cache with key ${e}. More details: ${c.message}`);if(c instanceof J&&c.statusCode===400)throw new ie(c.message);if(c instanceof J&&c.statusCode!==void 0)throw new ie(`Unable to reserve cache with key ${e}, another job may be creating this cache.`);throw c}if(!o.body.cacheId)throw new ie(`Unable to reserve cache with key ${e}, another job may be creating this cache. More details: ${o.body.message??""}`);return{cacheId:o.body.cacheId,version:s}}async function An(e,t){let r=await ct(ur(`caches/${e}`),{method:"POST",headers:{"Content-Type":"application/json",Accept:_n},body:JSON.stringify({size:t})},{token:Ne(),attempts:2});if(r.status<200||r.status>=300)throw Error(`Cache service responded with ${r.status} during commit cache.`)}function xn(e){return ur(`caches/${e}`)}fe();he();ge();function zs(e){let t=ht();if(!t)throw Error("Cache Service Url not found, unable to restore cache.");return new URL(`/twirp/${Nr}/${e}`,t).href}async function Ln(e,t){return(await ct(zs(e),{method:"POST",headers:{"Content-Type":"application/json",Accept:"application/json"},body:JSON.stringify(t)},{token:Ne(),attempts:5,delayMs:3e3})).body}async function Tn(e,t,r,n){let i=Tt(t,r,n),s;try{s=await Ln("CreateCacheEntry",{key:e,version:i})}catch(a){let o=a.message??"";if(o.includes("cache write denied:"))throw new ve(`Unable to reserve cache with key ${e}. More details: ${o}`);if(a instanceof J)throw new ie(`Unable to reserve cache with key ${e}, another job may be creating this cache.`);throw new ie(`Unable to reserve cache with key ${e}.`)}if(!s.ok){let a=s.message??"";if(a.startsWith("cache write denied:"))throw new ve(`Unable to reserve cache with key ${e}. More details: ${a}`);if(a)me(`Cache reservation failed: ${a}`);throw new ie(`Unable to reserve cache with key ${e}, another job may be creating this cache.`)}if(!s.signed_upload_url)throw new ie(`Unable to reserve cache with key ${e}.`);return Bt(s.signed_upload_url),{uploadUrl:s.signed_upload_url,version:i}}async function Mn(e,t,r){let n=await Ln("FinalizeCacheEntryUpload",{key:e,version:t,size_bytes:String(r)});if(!n.ok){if(n.message)throw new rt(n.message);throw Error(`Unable to finalize cache with key ${e}, another job may be finalizing this cache.`)}let i=parseInt(n.entry_id??"0",10);return Number.isFinite(i)?i:0}fe();he();ee();var Ks=1048576,cd=256*Ks;ge();fe();he();ee();Lt();ee();import{closeSync as Vs,constants as Nn,lstatSync as Gs,openSync as Ys,readdirSync as qs,readSync as Js}from"node:fs";import*as Rn from"node:path";import{constants as js,zstdCompressSync as Xs}from"node:zlib";var Zs=1048576,Qs=8388608,ea=Nn.O_NOFOLLOW??0;function Mt(e,t){let r=process.env[e];if(r===void 0)return t;let n=Number(r);return Number.isFinite(n)&&n>0?n:t}function Ot(e,t={}){return{enabled:!1,level:3,skipped:e,entriesScanned:0,observedBytes:0,largeFileFraction:0,sampledFiles:0,sampleBytes:0,ratioL1:1,ratioL3:1,compressMsL1:0,compressMsL3:0,predictedMsL1:0,predictedMsL3:0,scanMs:0,readMs:0,compressMs:0,totalMs:0,truncated:!1,...t}}function On(e,t){if(e.length===0)return{bytes:0,ms:0};let r=e.length===1?e[0]:Buffer.concat(e),n=performance.now();return{bytes:Xs(r,{params:{[js.ZSTD_c_compressionLevel]:t}}).byteLength,ms:performance.now()-n}}function Fn(e){if(process.env.FAST_CACHE_ADAPTIVE_COMPRESSION==="0")return Ot("disabled");if(e.length===0)return Ot("no-roots");let t=Math.floor(Mt("FAST_CACHE_ADAPTIVE_SCAN_LIMIT",1024)),r=Math.max(1,Math.floor(Mt("FAST_CACHE_ADAPTIVE_SAMPLE_FILES",8))),n=Math.max(4096,Math.floor(Mt("FAST_CACHE_ADAPTIVE_SAMPLE_BYTES",131072))),i=Mt("FAST_CACHE_ADAPTIVE_UPLOAD_MBPS",60),s=performance.now(),a=performance.now(),o=[],c=[...e].reverse(),d=0,l=0,h=0,m=!1;while(c.length>0&&d<t){let S=c.pop(),G;try{G=qs(S)}catch{continue}for(let q of G){if(d>=t){m=!0;break}let B=Rn.join(S,q),I;try{I=Gs(B)}catch{continue}if(d++,I.isDirectory())c.push(B);else if(I.isFile()){if(o.push({path:B,size:I.size}),l+=I.size,I.size>=Zs)h+=I.size}}}if(c.length>0)m=!0;let f=performance.now()-a;if(o.length===0||l<Qs)return Ot("small-or-empty",{entriesScanned:d,observedBytes:l,largeFileFraction:l?h/l:0,scanMs:f,totalMs:performance.now()-s,truncated:m});o.sort((S,G)=>G.size-S.size);let y=[];if(o.length<=r)y.push(...o);else{let S=Math.max(1,Math.ceil(r/2));for(let I=0;I<S;I++)y.push(o[I]);let G=r-y.length,q=S,B=o.length-q;for(let I=0;I<G&&B>0;I++){let w=q+Math.min(B-1,Math.floor((I+.5)*B/G));y.push(o[w])}}let k=performance.now(),_=[],p=0;for(let S of y){if(S.size<=0)continue;let G=[],q=S.size<=n?[0]:S.size<=n*3?[0,Math.max(0,S.size-n)]:[0,Math.floor(S.size/2-n/2),Math.max(0,S.size-n)],B=new Set,I=-1;try{I=Ys(S.path,Nn.O_RDONLY|ea);for(let w of q){if(B.has(w)||w<0||w>=S.size)continue;B.add(w);let g=Math.min(n,S.size-w);if(g<=0)continue;let v=Buffer.allocUnsafe(g),M=0;try{while(M<g){let O=Js(I,v,M,g-M,w+M);if(O<=0)break;M+=O}}catch{continue}if(M>0)G.push(M===v.length?v:v.subarray(0,M)),p+=M}}catch{}finally{if(I>=0)Vs(I)}if(G.length>0)_.push({size:S.size,chunks:G,bytes:G.reduce((w,g)=>w+g.byteLength,0)})}let b=performance.now()-k;if(p===0||_.length===0)return Ot("no-samples",{entriesScanned:d,observedBytes:l,largeFileFraction:l?h/l:0,scanMs:f,readMs:b,totalMs:performance.now()-s,truncated:m});let R=performance.now(),E=0,T=0,C=0,x=0,H=0;for(let S of _){let G=On(S.chunks,1),q=On(S.chunks,3);x+=G.ms,H+=q.ms;let B=Math.max(1,S.size);E+=G.bytes/S.bytes*B,T+=q.bytes/S.bytes*B,C+=B}let D=performance.now()-R,K=E/C,U=T/C,V=p/Math.max(x,.05),Z=p/Math.max(H,.05),L=i*1024*1024/1e3,F=Math.max(l/V,l*K/L),ke=Math.max(l/Z,l*U/L),ne=l?h/l:0;return{enabled:!0,level:U>=.95?1:3,entriesScanned:d,observedBytes:l,largeFileFraction:ne,sampledFiles:_.length,sampleBytes:p,ratioL1:K,ratioL3:U,compressMsL1:x,compressMsL3:H,predictedMsL1:F,predictedMsL3:ke,scanMs:f,readMs:b,compressMs:D,totalMs:performance.now()-s,truncated:m}}function fr(e,t){if(!ae())return;if(!e){u("adaptiveCompression","disabled");return}if(u("adaptiveCompression",e.enabled?"sampled":e.skipped??"skipped"),u("adaptiveSamplingMs",e.totalMs),u("adaptiveScanMs",e.scanMs),u("adaptiveReadMs",e.readMs),u("adaptiveCompressMs",e.compressMs),u("adaptiveEntriesScanned",e.entriesScanned),u("adaptiveTruncated",e.truncated),u("adaptiveObservedBytes",e.observedBytes),u("adaptiveLargeFileFraction",e.largeFileFraction),u("adaptiveSampledFiles",e.sampledFiles),u("adaptiveSampleBytes",e.sampleBytes),e.enabled)u("adaptiveRatioL1",e.ratioL1),u("adaptiveRatioL3",e.ratioL3),u("adaptiveCompressMsL1",e.compressMsL1),u("adaptiveCompressMsL3",e.compressMsL3),u("adaptivePredictedMsL1",e.predictedMsL1),u("adaptivePredictedMsL3",e.predictedMsL3),u("adaptiveChosenLevel",e.level);if(t)u("adaptiveCompressionMethod",t)}$e();var we=1048576;function ta(e){if(!e||e.length===0)throw new ye("Path Validation Error: At least one directory or file path is required")}function ra(e){if(e.length>512)throw new ye(`Key Validation Error: ${e} cannot be larger than 512 characters.`);if(!/^[^,]*$/.test(e))throw new ye(`Key Validation Error: ${e} cannot contain commas.`)}function na(e){let t=Number(process.env.CACHE_UPLOAD_CHUNK_SIZE),r=e;if(Number.isFinite(t)&&t>0)r=Math.min(128*we,t*we);return Math.max(1,r??32*we)}function Bn(){let e=Number(process.env.CACHE_UPLOAD_CONCURRENCY);if(Number.isFinite(e)&&e>0)return Math.min(64,Math.floor(e));return 8}async function In(e,t,r={},n=!1){return await ia(e,t,r,n)}async function ia(e,t,r,n){oe("save.setup"),ta(e),ra(t);let i=mt();if(!Tr(i))return le(`Cache save skipped: the effective cache-mode '${i}' does not permit writes.`),re(`Skipped save for paths [${e.join(", ")}] with key '${t}'.`),-1;let s=tt();re(`Cache service version: ${s}`);let a=ar(),o=bt();X("save.setup"),oe("save.resolve");let c=await Kr(e,o);if(X("save.resolve"),re("Cache Paths:"),re(JSON.stringify(c.names)),c.roots.length===0)throw Error("Path Validation Error: Path(s) specified in the action for caching do(es) not exist, hence no cache is being saved.");let d=performance.now(),l=-1,h={entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0};if(s==="v2"){let m=parseInt(process.env.FAST_CACHE_UPLOAD_BLOCK_SIZE??String(4*we),10),f=Math.max(4*we,Number.isFinite(m)?m:4*we);oe("save.reserve");let y=Tn(t,e,a,n),k=y.then((b)=>(X("save.reserve"),new dr(b.uploadUrl,{blockSize:f,concurrency:Bn(),startedAt:d}))),_=await Pn(c.roots,o,a,k,(b)=>{h=b}),p=await y;oe("save.finalize"),l=await Mn(t,p.version,_.size),X("save.finalize"),le(`Cache Size: ~${Math.round(_.size/we)} MB (${_.size} B)`)}else{oe("save.reserve");let m=await Cn(t,e,a,n);X("save.reserve");let f=new lr(xn(m.cacheId),{token:Ne(),uploadChunkSize:na(r.uploadChunkSize),concurrency:Bn()}),y=await Pn(c.roots,o,a,f,(k)=>{h=k});oe("save.commit"),await An(m.cacheId,y.size),X("save.commit"),le(`Cache Size: ~${Math.round(y.size/we)} MB (${y.size} B)`),le("Cache saved successfully"),l=m.cacheId}return u("cacheId",l),u("compression",a),u("tarEntries",h.entries),u("tarFiles",h.files),u("tarSymlinks",h.symlinks),u("tarHardlinks",h.hardlinks),u("saveWallMs",performance.now()-d),l}async function Pn(e,t,r,n,i){let s={workspace:t,roots:e,onEntry:Pt()?(()=>{let f=0;return()=>{if(++f%1e4===0)re(`Packing ${f} entries so far`)}})():void 0,onFileBytes:(f)=>ue("archive.read",f),onStats:i},a=null;if(r==="gzip")Ht(null),fr(null,r);else oe("save.adaptiveSample"),a=Fn(e),X("save.adaptiveSample"),fr(a,r),Ht(a);let o;if(n instanceof Promise)n.catch(()=>{return});let c=r==="gzip"?null:await Je(s),d=r==="gzip"?void 0:await pn(s,r,c),l=d??Wr(un(s,c),r,(f)=>ue("archive.uncompressed",f)),h=d||r==="gzip"?l:async function*(){let f=l[Symbol.asyncIterator](),y=!1;try{let k=await f.next();if(y=k.done===!0,k.done||!sr(k.value))yield ir;if(!k.done){yield k.value;for(;;){let _=await f.next();if(_.done){y=!0;break}yield _.value}}}finally{if(!y)await f.return?.().catch(()=>{return})}}();oe("save.upload");let m=0;try{for await(let f of h){if(o??=await n,m+=f.byteLength,m>Or)throw Error(`Cache size of ~${Math.round(m/we)} MB (${m} B) is over the 10GB limit, not saving cache.`);await o.write(f,{owned:!0})}return await(o??await n).finish()}finally{if(X("save.upload",{bytes:m}),m>0)u("uploadedBytes",m)}}he();var sa="path",aa="key";var oa="upload-chunk-size",ca="enableCrossOsArchive";var da="cache-primary-key",la="cache-matched-key",Un="CACHE_KEY",Wn="CACHE_RESULT",ua="GITHUB_REF";class hr{saveState(e,t){vr(e,t)}getState(e){return Er(e)}}class mr{saveState(e,t){if(e===Un)Ft(da,t);else if(e===Wn&&t)Ft(la,t)}getState(){return""}}function fa(e,t){let r=[];for(let n of Qe(e,t).split(`
`)){let i=n.startsWith("!")?"!"+n.slice(1).trim():n.trim();if(i)r.push(i)}return r}function ha(e){return Qe(e).toLowerCase()==="true"}function ma(e,t){return t.localeCompare(e,void 0,{sensitivity:"accent"})===0}function pa(){if(process.env[ua])return!0;return me("Caching requires a branch or tag ref."),!1}function ga(e){let r=e?.message??String(e);if(e instanceof ve)me(`Failed to save cache: ${r}`);else if(e instanceof ie)le(`Cache save was not reserved: ${r}`);else if(e instanceof rt)me(`Failed to finalize cache: ${r}`);else if(e instanceof J&&(e.statusCode??0)>=500)It(`Failed to save cache: ${r}`);else me(`Failed to save cache: ${r}`)}var Dn=(e)=>{me(`Uncaught exception during cache save: ${e?.message??String(e)}`)};function ya(){if(!process.listeners("uncaughtException").includes(Dn))process.on("uncaughtException",Dn)}async function zn(e,t={}){ya();try{return await wa(e,t)}catch(r){return ga(r),-1}}async function wa(e,t){let r=t.isCacheFeatureAvailable??Lr,n=t.saveCache??In;if(oe("save.lifecycle"),!await r()){X("save.lifecycle"),me("Cache service is not available. Skipping save.");return}if(!pa()){X("save.lifecycle");return}let i=e.getState(Un)||Qe(aa);if(!i){X("save.lifecycle"),le("No cache key was found. Skipping save.");return}let s=e.getState(Wn);if(s&&ma(i,s)){X("save.lifecycle"),le(`Cache hit occurred on the primary key ${i}. Not saving cache.`);return}let a=fa(sa,{required:!0}),o=ha(ca),c=br(oa);X("save.lifecycle");let d=await n(a,i,{uploadChunkSize:c},o);if(d!==-1)le(`Cache saved successfully (id ${d}).`);return d}var Sa=performance.now(),_a=process.env.FAST_CACHE_STARTUP_TRACE==="1",pr=(e)=>{if(_a)process.stderr.write(`[startup] cli ${e} t=${process.uptime().toFixed(3)}s
`)};pr("entry");async function Ca(){let e=process.argv.indexOf("--write-fragment");if(e>=0){let i=process.argv[e+1],s=process.argv[e+2],a=process.argv.slice(e+3);await Promise.resolve().then(() => $n());await Hn(i,s,a);return}let t=process.argv[1];process.env.FAST_CACHE_FRAGMENT_SCRIPT=t&&/\.[cm]?[jt]s$/.test(t)?t:"",process.env.FAST_CACHE_FRAGMENT_READY="1";let r=process.argv[2]??process.env.FAST_CACHE_MODE??"save";if(r!=="save"&&r!=="save-only")throw Error(`Unknown cache action mode: ${r}`);pr("before runMain"),Ar();for(let[i,s]of Object.entries(gr(Sa,performance.now())))u(i,s);let n=0;try{await zn(r==="save-only"?new mr:new hr)}finally{xr(),n=Sr()?1:0}pr("after runMain"),process.exit(n)}Ca().catch((e)=>{console.error(e),process.exit(1)});
