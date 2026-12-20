var we=(e,t,n)=>()=>{if(e)try{t=e(e=0)}catch(r){n=[r]}if(n)throw n[0];return t};import{appendFileSync as rr}from"node:fs";import{randomUUID as Rs}from"node:crypto";function Ns(e){return`INPUT_${e.replace(/ /g,"_").toUpperCase()}`}function Ie(e){return e.replace(/%/g,"%25").replace(/\r/g,"%0D").replace(/\n/g,"%0A")}function sr(e){return Ie(e).replace(/:/g,"%3A").replace(/,/g,"%2C")}function ar(e,t,n){if(!e)return!1;if(n.includes(`
`)||n.includes("\r")){let r=`ghadelimiter_${Rs()}`;rr(e,`${t}<<${r}
${n}
${r}
`,"utf8")}else rr(e,`${t}=${n}
`,"utf8");return!0}function Ue(e,t){let n=process.env[Ns(e)]??"";if(t?.trimWhitespace!==!1)n=n.trim();if(t?.required&&!n)throw Error(`Input required and not supplied: ${e}`);return n}function or(e){let t=parseInt(Ue(e),10);return isNaN(t)||t<0?void 0:t}function st(e,t){if(!ar(process.env.GITHUB_OUTPUT,e,t))process.stdout.write(`::set-output name=${sr(e)}::${Ie(t)}
`)}function cr(e,t){if(!ar(process.env.GITHUB_STATE,e,t))process.stdout.write(`::save-state name=${sr(e)}::${Ie(t)}
`)}function dr(e){return process.env[`STATE_${e}`]??""}function at(e){if(e)process.stdout.write(`::add-mask::${Ie(e)}
`)}function rn(){return process.env.RUNNER_DEBUG==="1"}function Z(e){process.stdout.write(`${e}
`)}function Q(e){if(rn())process.stdout.write(`${e}
`)}function oe(e){process.stdout.write(`::warning::${Ie(e)}
`)}function ot(e){process.stdout.write(`::error::${Ie(e)}
`)}function Et(e){ir=!0,ot(e instanceof Error?e.message:e)}function lr(){return ir}var ir=!1;var Ee=()=>{};import{appendFileSync as Os}from"node:fs";function _t(){try{return process.memoryUsage.rss()}catch{return 0}}function fe(){return Ne}function hr(){if(!Ne)return;ur=performance.now(),fr=process.cpuUsage(),Me=_t(),Ct.clear(),sn.length=0;for(let e of Object.keys(Re))delete Re[e];ct??=setInterval(()=>{let e=_t();if(e>Me)Me=e},50),ct.unref?.()}function ie(e){if(!Ne)return;Ct.set(e,performance.now())}function ee(e,t){if(!Ne)return;let n=Ct.get(e);if(n===void 0)return;Ct.delete(e);let r=performance.now();if(sn.push({name:e,startMs:n,endMs:r,bytes:t?.bytes,meta:t?.meta}),t?.bytes!==void 0)Re[e]=(Re[e]??0)+t.bytes;if(t?.meta)Object.assign(St,t.meta)}function ne(e,t){if(Ne)Re[e]=(Re[e]??0)+t}function u(e,t){if(Ne)St[e]=t}function mr(){if(!Ne)return;let e=_t();if(e>Me)Me=e;let t=process.cpuUsage(fr),n=performance.now()-ur;try{let a=process.memoryUsage();St.memoryEnd={heapUsed:a.heapUsed,heapTotal:a.heapTotal,external:a.external,arrayBuffers:a.arrayBuffers,rss:a.rss}}catch{}let r={};for(let a of sn){let o=(a.endMs??performance.now())-a.startMs;r[a.name]=(r[a.name]??0)+o}let i={wallMs:n,cpuUserMs:t.user/1e3,cpuSystemMs:t.system/1e3,peakRssBytes:Me,spans:r,bytes:{...Re},meta:{...St}};if(ct)clearInterval(ct),ct=void 0;let s=process.env.FAST_CACHE_METRICS_FILE;if(s)Os(s,`${JSON.stringify(i)}
`,"utf8");Q(`[metrics] wall=${n.toFixed(1)}ms cpu=${(i.cpuUserMs+i.cpuSystemMs).toFixed(1)}ms rss=${Math.round(Me/1048576)}MiB`);for(let[a,o]of Object.entries(r).sort((c,l)=>l[1]-c[1]))Q(`[metrics] ${a}=${o.toFixed(1)}ms`);return i}var Ne,sn,Re,St,Ct,ur,fr,Me,ct;var ae=we(()=>{Ee();Ne=!!process.env.FAST_CACHE_METRICS_FILE||process.env.FAST_CACHE_METRICS==="1"||process.env.RUNNER_DEBUG==="1",sn=[],Re={},St={},Ct=new Map,ur=performance.now(),fr=process.cpuUsage(),Me=_t()});var kr="1.0",vr=10737418240,Er="github.actions.results.api.v1.CacheService",He="@actions/cache-6.2.0",Sr=2,Cr=5e3,_r="cache read denied:",xr="cache write denied:";var pe=()=>{};var ce,de,Le,on,dt,j,F;var ge=we(()=>{ce=class ce extends Error{name="ValidationError"};de=class de extends Error{name="ReserveCacheError"};Le=class Le extends de{name="CacheWriteDeniedError"};on=class on extends Error{name="CacheReadDeniedError"};dt=class dt extends Error{name="FinalizeCacheError"};j=class j extends Error{name="HttpError";statusCode;constructor(e,t){super(e),this.statusCode=t}};F=class F extends Error{name="ArchiveError"}});import{constants as cn,createGunzip as Fs,createGzip as Bs,createZstdCompress as Ar,createZstdDecompress as Ds,zstdCompressSync as Is}from"node:zlib";import{Transform as Us}from"node:stream";import{spawn as Ws,spawnSync as zs}from"node:child_process";import{availableParallelism as Lr,cpus as Hs}from"node:os";function Mr(e){if(e.length>=4){if(e[0]===40&&e[1]===181&&e[2]===47&&e[3]===253)return"zstd";if(e[0]>=80&&e[0]<=95&&e[1]===42&&e[2]===77&&e[3]===24)return"zstd";if(e[0]===31&&e[1]===139)return"gzip"}return"tar"}function Tt(e,t=!1){switch(e){case"zstd":return Ds({chunkSize:524288,readableHighWaterMark:524288,writableHighWaterMark:4194304});case"gzip":return Fs();case"tar":return}}function Rr(e,t){if(e==="gzip")return Bs({level:Ks(t)});let n=process.env.FAST_CACHE_ZSTD_WORKERS,r=n!==void 0?Math.max(0,parseInt(n,10)||0):0,i=process.env.FAST_CACHE_ZSTD_JOB_SIZE,s=i!==void 0?Math.max(0,parseInt(i,10)||0):0,a={level:t??3};if(r>0){let o={[cn.ZSTD_c_nbWorkers]:r};if(s>0)o[cn.ZSTD_c_jobSize]=s;a.params=o}try{return Ar(a)}catch{return Ar({level:t??3})}}function $s(){if(process.env.FAST_CACHE_ZSTD_PROCESS==="0")return!1;if(typeof Bun<"u"&&typeof Bun.which==="function")return Bun.which("zstd")!==null;try{return zs("zstd",["--version"],{stdio:"ignore",timeout:5e3}).status===0}catch{return!1}}function un(e){ln=e&&e.enabled?e:null}function dn(){let e=process.env.FAST_CACHE_ZSTD_LEVEL;if(e!==void 0){let t=parseInt(e,10);if(Number.isFinite(t))return Math.max(1,Math.min(22,t))}return ln?.level??3}function Vs(){let e=typeof Lr==="function"?Lr():Hs().length;if(process.platform==="darwin")return"0";return e>=3?String(e-1):"0"}function Tr(e){if(e!=="gzip"&&$s()){let t=dn(),n=process.env.FAST_CACHE_ZSTD_THREADS;if(n===void 0)n=ln?.threads==="all"?"0":Vs();return new Nr(["-q",`-${t}`,`-T${n}`])}return Rr(e,e==="gzip"?void 0:dn())}function Ks(e){if(e===void 0)return 6;return Math.max(0,Math.min(9,e))}function $e(e){return new Promise((t,n)=>{let r=!1,i=()=>{e.off("drain",a),e.off("error",o)},s=(c)=>{if(r)return;if(r=!0,i(),c)n(c);else t()},a=()=>s(),o=(c)=>s(c);if(e.once("drain",a),e.once("error",o),!e.writableNeedDrain){s();return}queueMicrotask(()=>{if(!e.writableNeedDrain)s()})})}async function*Or(e,t,n){if(t==="gzip"){yield*Oe(e,t,n,Tr);return}let r=e[Symbol.asyncIterator](),i=[],s=0,a=!1,o=!1;try{while(s<Gs){let l=await r.next();if(l.done){a=!0;break}i.push(l.value),s+=l.value.byteLength}if(a){o=!0;let l=Buffer.concat(i);i.length=0;let d=Is(l,{params:{[cn.ZSTD_c_compressionLevel]:dn()}});if(n?.(l.byteLength),d.byteLength>0)yield d;return}async function*c(){for(let l=0;l<i.length;l++)yield i[l];i.length=0;for(;;){let l=await r.next();if(l.done){o=!0;return}yield l.value}}yield*Oe(c(),t,n,Tr)}finally{if(!o)await r.return?.().catch(()=>{return})}}async function*Oe(e,t,n,r=Rr){let i=r(t),s=67108864,a=[],o=0,c=!1,l,d,h=!1,m=!1,f;i.on("data",(p)=>{if(a.push(p),o+=p.byteLength,o>=67108864)c=!0;d?.()}),i.on("error",(p)=>{f=p,h=!0,c=!1,l?.(),l=void 0,d?.()}),i.on("end",()=>{if(!m&&!f)f=Error("compression stream ended before the input was fully written");h=!0,c=!1,l?.(),l=void 0,d?.()});let y=0,b=0,w=(async()=>{try{let p=e[Symbol.asyncIterator]();while(!0){let g=performance.now(),_=await p.next();if(y+=performance.now()-g,_.done)break;let C=_.value;n?.(C.byteLength);while(c)await new Promise((M)=>{l=M});let O=performance.now();if(!i.write(C))await $e(i);b+=performance.now()-O}m=!0,i.end(),u("compressSourceWaitMs",y),u("compressWriteMs",b)}catch(p){i.destroy(p)}})();try{while(!0){while(a.length){let p=a.shift();if(o-=p.byteLength,c&&o<=33554432){c=!1;let g=l;l=void 0,g?.()}yield p}if(h)break;await new Promise((p)=>{d=p})}if(await w,f)throw f}finally{if(c=!1,l?.(),l=void 0,!h)i.destroy();await w.catch(()=>{return})}}var Nr,ln=null,Gs=3145728;var Ve=we(()=>{pe();ae();Nr=class Nr extends Us{child;constructor(e){super(),this.child=Ws("zstd",e,{stdio:["pipe","pipe","ignore"]}),this.child.stdout.on("data",(t)=>{if(!this.push(t))this.child.stdout.pause()}),this.child.on("error",(t)=>this.destroy(t)),this.child.stdin.on("error",(t)=>this.destroy(t))}_read(){this.child.stdout?.resume()}_transform(e,t,n){if(this.child.stdin.write(e))n();else this.child.stdin.once("drain",()=>n())}_flush(e){this.child.stdin.end(),this.child.stdout.once("end",()=>e())}_destroy(e,t){try{this.child.kill("SIGTERM")}catch{}t(e)}}});function lt(e,t,n){if(e[t]===0)return"";let r=t,i=t+n;while(r<i&&e[r]!==0)r++;return e.toString("utf8",t,r)}function he(e,t,n){if(e[t]&128){let a=(e[t]&64)!==0?-1:0;for(let o=t;o<t+n;o++){let c=o===t?e[o]&127:e[o];a=a*256+c}return a}let r=t+n;while(t<r&&(e[t]===0||e[t]===32))t++;while(r>t&&(e[r-1]===0||e[r-1]===32))r--;let i=0;for(let s=t;s<r;s++){let a=e[s]-48;if(a<0||a>7){let o=parseInt(e.toString("ascii",t,r),8);return Number.isNaN(o)?0:o}i=i*8+a}return i}function Pr(e,t=0,n=!0){if(e.length<B)throw new F("Tar header is shorter than 512 bytes");if(n){let c=he(e,148,8),l=0,d=0;for(let h=0;h<B;h++){let m=h>=148&&h<156?32:e[h];l+=m,d+=m>127?m-256:m}if(c!==l&&c!==d)throw new F(`Tar header checksum mismatch at offset ${t}: expected ${c}, got ${l}`)}let r=lt(e,0,100),i=lt(e,345,155),s=i?`${i}/${r}`:r,a=String.fromCharCode(e[156]||48),o;switch(a){case"0":case"\x00":case"7":o="file";break;case"1":o="hardlink";break;case"2":o="symlink";break;case"3":o="char";break;case"4":o="block";break;case"5":o="dir";break;case"6":o="fifo";break;case"S":o="file";break;case"x":o="pax";break;case"g":o="globalPax";break;case"L":o="longname";break;case"K":o="longlink";break;default:throw new F(`Unsupported tar type flag '${a}' for entry ${s}`)}return{entry:{name:s,mode:he(e,100,8)&4095,uid:he(e,108,8),gid:he(e,116,8),size:he(e,124,12),mtime:he(e,136,12),type:o,linkname:lt(e,157,100),uname:lt(e,265,32),gname:lt(e,297,32),devmajor:he(e,329,8),devminor:he(e,337,8),sparse:a==="S"},headerOffset:t}}function fn(e){if(e.length<B)return!1;for(let t=0;t<B;t++)if(e[t]!==0)return!1;return!0}function hn(e){let t=new Map,n=0;while(n<e.length){let r=n;while(r<e.length&&e[r]!==32)r++;if(r>=e.length)break;let i=parseInt(e.toString("ascii",n,r),10);if(!Number.isFinite(i)||i<=0||n+i>e.length)throw new F("Malformed PAX extended header");let s=e.toString("utf8",r+1,n+i-1),a=s.indexOf("=");if(a>0)t.set(s.slice(0,a),s.slice(a+1));n+=i}return t}function Fr(e,t){let n=t.get("path");if(n!==void 0)e.name=n;let r=t.get("linkpath");if(r!==void 0)e.linkname=r;let i=t.get("size");if(i!==void 0){let d=Number(i);if(!Number.isFinite(d)||d<0)throw new F(`Invalid PAX size '${i}'`);e.size=d}let s=t.get("mtime");if(s!==void 0){let d=Number(s);if(Number.isFinite(d))e.mtime=d}let a=t.get("uid");if(a!==void 0)e.uid=Number(a)||0;let o=t.get("gid");if(o!==void 0)e.gid=Number(o)||0;let c=t.get("uname");if(c!==void 0)e.uname=c;let l=t.get("gname");if(l!==void 0)e.gname=l;if(t.has("GNU.sparse.size")||t.has("GNU.sparse.map")||t.has("GNU.sparse.major"))e.sparse=!0;return e}function Mt(e,t,n,r){if(r.length===0)return;e.write(r,t,n,"utf8")}function Pe(e,t,n,r){let i=8**(n-1)-1,s=r;if(s<0)s=0;else if(s>i)s=i;if(Number.isSafeInteger(s)){let o=s;for(let c=t+n-2;c>=t;c--)e[c]=48+o%8,o=Math.floor(o/8);e[t+n-1]=0;return}let a=s.toString(8).padStart(n-1,"0");e.write(a,t,n-1,"ascii"),e[t+n-1]=0}function Ys(e){let t=0;for(let n=0;n<148;n+=4)t+=e[n]+e[n+1]+e[n+2]+e[n+3];t+=256;for(let n=156;n<B;n+=4)t+=e[n]+e[n+1]+e[n+2]+e[n+3];return t}function qs(e){let t=Ys(e);for(let n=153;n>=148;n--)e[n]=48+t%8,t=Math.floor(t/8);e[154]=0,e[155]=32}function mn(e,t){Mt(t,0,100,e.name),Pe(t,100,8,e.mode&4095),Pe(t,108,8,e.uid),Pe(t,116,8,e.gid),Pe(t,124,12,e.size),Pe(t,136,12,Math.max(0,Math.floor(e.mtime))),t[156]=Js(e.type),Mt(t,157,100,e.linkname),t.write("ustar",257,6,"ascii"),t[263]=48,t[264]=48,Mt(t,265,32,e.uname),Mt(t,297,32,e.gname),Pe(t,329,8,e.devmajor),Pe(t,337,8,e.devminor),qs(t)}function Rt(e){let t=Buffer.alloc(B);return mn(e,t),t}function Js(e){switch(e){case"file":return 48;case"hardlink":return 49;case"symlink":return 50;case"char":return 51;case"block":return 52;case"dir":return 53;case"fifo":return 54;case"pax":return 120;case"globalPax":return 103;case"longname":return 76;case"longlink":return 75}}function Ke(e,t){let n=Buffer.byteLength(e)+Buffer.byteLength(t)+3;while(!0){let r=Buffer.byteLength(String(n))+Buffer.byteLength(e)+Buffer.byteLength(t)+3;if(r===n)break;n=r}return Buffer.from(`${n} ${e}=${t}
`,"utf8")}function pn(e){return Buffer.byteLength(e.name)>100||Buffer.byteLength(e.linkname)>100||e.size>8589934591||e.mtime<0||e.mtime>8589934591||e.uid>2097151||e.gid>2097151}function Ge(e,t={}){if(!pn(e))return{preamble:[],header:Rt(e)};let n=[];if(Buffer.byteLength(e.name)>100)n.push(Ke("path",e.name));if(e.linkname.length>0&&Buffer.byteLength(e.linkname)>100)n.push(Ke("linkpath",e.linkname));if(e.size>8589934591)n.push(Ke("size",String(e.size)));if(e.mtime<0||e.mtime>8589934591)n.push(Ke("mtime",String(e.mtime)));if(e.uid>2097151)n.push(Ke("uid",String(e.uid)));if(e.gid>2097151)n.push(Ke("gid",String(e.gid)));if(n.length===0)return{preamble:[],header:Rt(e)};let r={...e},i=[];if(n.length>0){let s=Buffer.concat(n),o={name:`PaxHeaders/${(t.paxPrefix??"entry").slice(0,80)}`,mode:420,uid:e.uid,gid:e.gid,size:s.length,mtime:e.mtime,type:"pax",linkname:"",uname:e.uname,gname:e.gname,devmajor:0,devminor:0};i.push(Rt(o),s);let c=s.length%B;if(c)i.push(Buffer.alloc(B-c));if(r.name=e.name.slice(0,100),r.linkname=e.linkname.slice(0,100),r.size>8589934591)r.size=0;if(r.mtime<0)r.mtime=0;if(r.uid>2097151)r.uid=0;if(r.gid>2097151)r.gid=0}return{preamble:i,header:Rt(r)}}var B=512,Ed,Sd,Ye;var Nt=we(()=>{ge();Ed=20*B,Sd=Buffer.alloc(B);Ye=Buffer.alloc(B*2)});var oi=`// Native directory walker for the save path.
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
`;var ai=()=>{};import{mkdtempSync as Ha,opendirSync as $a,rmSync as Va,writeFileSync as Ka}from"node:fs";import{createRequire as Ga}from"node:module";import{tmpdir as Ya}from"node:os";import{join as Mn}from"node:path";function Ja(){if(typeof Bun>"u")return!1;if(process.env.FAST_CACHE_NATIVE_WALK==="0")return!1;if(process.platform==="linux"&&(process.arch==="x64"||process.arch==="arm64"))return!0;return process.env.FAST_CACHE_NATIVE_WALK==="1"}function Xa(e){if(process.env.FAST_CACHE_NATIVE_WALK==="1")return!0;let t=0,n=[...e];while(n.length>0){let r=n.pop(),i;try{i=$a(r)}catch{continue}try{for(;;){let s=i.readSync();if(!s)break;if(t++,t>di)return!0;if(s.isDirectory())n.push(Mn(r,s.name))}}catch{}finally{try{i.closeSync()}catch{}}}return t>di}function ui(e){if(!Ja())return;if(e&&e.length>0&&!Xa(e))return;if(ht!==void 0)return ht??void 0;let t;try{let{cc:n}=qa("bun:ffi");t=Ha(Mn(Ya(),"fast-cache-"));let r=Mn(t,"walk.c");Ka(r,oi,{flag:"wx"});let i=n({source:r,symbols:ja});return ht=Za(i),ht}catch{ht=null;return}finally{if(t)Va(t,{recursive:!0,force:!0})}}function Za(e){return{symbols:{walkOpen:(t,n,r,i)=>{let s=e.symbols.walkOpen(Buffer.from(`${t}\x00`),(n?1:0)|(r?2:0)|(i?4:0));return s},walkWorkspace:(t,n)=>e.symbols.walkWorkspace(t,Buffer.from(`${n}\x00`)),walkNext:e.symbols.walkNext,walkClose:e.symbols.walkClose,walkCounter:(t,n)=>Number(e.symbols.walkCounter(t,n))}}}function Rn(e,t){let n=[],r=new DataView(e.buffer,e.byteOffset,t),i=0;while(i+ci<=t){let s=r.getUint8(i),a=r.getUint8(i+2),o=r.getUint32(i+4,!0),c=r.getUint32(i+8,!0),l=r.getUint32(i+12,!0),d=r.getUint32(i+16,!0),h=r.getUint32(i+20,!0),m=r.getUint32(i+24,!0),f=r.getUint32(i+32,!0)*4294967296+r.getUint32(i+28,!0),y=r.getUint32(i+40,!0)*4294967296+r.getUint32(i+36,!0),b=r.getUint32(i+48,!0)*4294967296+r.getUint32(i+44,!0),w=r.getInt32(i+56,!0)*4294967296+r.getUint32(i+52,!0),p=i+ci,g=p+o+1,_=g+m+1;if(_>t)throw Error("Truncated native walk record");let C=e.toString("utf8",p,p+o),O=m?e.toString("utf8",g,g+m):"";n.push({path:C,kind:Qa(s),mode:c,uid:l,gid:d,nlink:h,size:f,ino:y,dev:b,mtime:w,linkname:O,reason:a,errno:s===255?c:0}),i=_}return n}function Qa(e){switch(e){case 0:return"dir";case 1:return"file";case 2:return"symlink";case 3:return"other";case 255:return"error";default:throw Error(`Unknown native walk record kind ${e}`)}}var qa,ci=64,li,ht,di=2048,ja;var fi=we(()=>{ai();qa=Ga(import.meta.url),li={getdentsNs:0,statNs:1,sortNs:2,pathNs:3,openNs:4,readlinkNs:5,getdentsCalls:6,statCalls:7,openCalls:8,closeCalls:9,readlinkCalls:10,records:11,readNs:12,readWaitNs:13,readCalls:14,readBytes:15,encodeNs:16,summaryEntries:17,summaryFiles:18,summaryDirs:19,summarySymlinks:20,summaryHardlinks:21,summaryBytes:22,fstatNs:23,fstatCalls:24,pax:25,paxBytes:26};ja={walkOpen:{args:["ptr","i32"],returns:"i32"},walkWorkspace:{args:["i32","ptr"],returns:"void"},walkNext:{args:["i32","ptr","i32"],returns:"i32"},walkClose:{args:["i32"],returns:"void"},walkCounter:{args:["i32","i32"],returns:"u64"}}});import{closeSync as On,constants as hi,createReadStream as gi,lstatSync as Xe,mkdtempSync as eo,openSync as Pn,opendirSync as to,readFileSync as yi,readdirSync as pt,readlinkSync as wi,readSync as no,rmSync as mi}from"node:fs";import{spawn as ro}from"node:child_process";import{cpus as io,tmpdir as so}from"node:os";import{open as ao}from"node:fs/promises";import*as J from"node:path";class bi{depth;items=[];getters=[];putters=[];closed=!1;error;constructor(e){this.depth=e}async push(e){if(this.closed)throw this.error??Error("queue closed");if(this.getters.length>0){this.getters.shift()(e);return}if(this.items.length<this.depth){this.items.push(e);return}await new Promise((t,n)=>{this.putters.push({item:e,resolve:t,reject:n})})}shift(){if(this.items.length>0){let e=this.items.shift(),t=this.putters.shift();if(t)this.items.push(t.item),t.resolve();return Promise.resolve(e)}if(this.closed)return this.error?Promise.reject(this.error):Promise.resolve(void 0);return new Promise((e)=>this.getters.push(e))}close(e){if(this.closed)return;this.closed=!0,this.error=e;for(let t of this.getters.splice(0))t(void 0);for(let t of this.putters.splice(0))t.reject(e??Error("queue closed"))}}function je(e,t){if(J.sep==="/"&&e.startsWith(t)&&e[t.length]==="/")return e.slice(t.length+1);let n=J.relative(t,e),r=n===""?".":n;if(r.startsWith(`..${J.sep}`)||r==="..")r=e;return r.split(J.sep).join("/")}function Ce(e){return Math.floor(e.mtimeMs/1e3)}function ho(e){return(e&Fn)===lo}function Nn(e){return(e&Fn)===uo}function mo(e){return(e&Fn)===fo}function mt(e,t){let n=-e,r=po[n]??"EWALK",i=Error(`Cannot access ${t}: ${r} (errno ${n})`);return i.code=r,i.errno=n,i.path=t,i}function pi(e){let t=Pn(e,It);try{return yi(t)}finally{On(t)}}async function go(e){let t=await ao(e,It);try{return new Uint8Array(await t.readFile())}finally{await t.close()}}function ki(e){let t=Pn(e,It);try{return gi(e,{fd:t,autoClose:!0,highWaterMark:262144})}catch(n){throw On(t),n}}async function*vi(e,t=262144){let n=Buffer.allocUnsafe(t),r=0;for await(let i of e){if(r===0&&i.byteLength>=t){yield i;continue}let s=0;while(s<i.byteLength){let a=Math.min(i.byteLength-s,t-r);if(n.set(i.subarray(s,s+a),r),r+=a,s+=a,r===t)yield n,n=Buffer.allocUnsafe(t),r=0}}if(r>0)yield n.subarray(0,r)}async function*yo(e){yield*vi(ko(e))}function Ei(){let e=process.env.FAST_CACHE_SYNC_READ;return e===void 0||e==="auto"?process.platform==="linux":e==="1"}function wo(e,t){let n=0,r=[...e];while(r.length>0){let i=r.pop(),s;try{s=to(i)}catch{continue}try{for(;;){let a=s.readSync();if(!a)break;if(n++,n>t)return!1;if(a.isDirectory())r.push(J.join(i,a.name))}}catch{}finally{try{s.closeSync()}catch{}}}return!0}function Ut(e){if(e.linkedFilesOnly||e.reemitParentDirs)return Dt(e);if(!Ei()&&process.platform==="darwin"&&(process.env.FAST_CACHE_SYNC_READ===void 0||process.env.FAST_CACHE_SYNC_READ==="auto")&&wo(e.roots,1024))return Dt(e);return yo(e)}function bo(e){return process.env.FAST_CACHE_NATIVE_ENCODE!=="0"&&!e.onEntry&&!e.linkedFilesOnly&&(!e.deferLinkedPath||e.disjointRoots===!0)&&!e.reemitParentDirs&&(e.roots.length===1||e.disjointRoots===!0)}async function*Dt(e){let{workspace:t,roots:n,signal:r}=e,i=new Set,s=new Set,a=new Map,o={entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0},c=Math.max(0,parseInt(process.env.FAST_CACHE_GC_EVERY??"0",10)),l=0,d=fe(),h=0,m=0,f=Math.max(0,parseInt(process.env.FAST_CACHE_SAVE_GC??"0",10))*1024*1024,y=0;function b(E){if(f<=0)return;if(y+=E,y>=f)y=0,globalThis.Bun?.gc?.(!0)}let w=262144,p=Buffer.alloc(w),g=0;function _(){let E=p.subarray(0,g);return b(E.length),p=Buffer.alloc(w),g=0,E}function*C(E){let k=Ge(E,{paxPrefix:J.basename(E.name)||"entry"});for(let S of[...k.preamble,k.header]){if(g&&g+S.length>w)yield _();if(S.length>w)yield S;else p.set(S,g),g+=S.length}}let O;function*M(E){if(!e.reemitParentDirs)return;let k=J.dirname(E);if(k===O)return;O=k;let S;try{S=Xe(k)}catch{return}if(!S.isDirectory())return;let D=je(k,t),v={name:D.endsWith("/")?D:`${D}/`,mode:S.mode&4095,uid:S.uid,gid:S.gid,size:0,mtime:Ce(S),type:"dir",linkname:"",uname:"",gname:"",devmajor:0,devminor:0};o.entries++,o.directories++,e.onEntry?.(v),yield*C(v)}async function*R(E,k){let S=ki(E),D=S[Symbol.asyncIterator](),v=k;for(;;){let T=d?performance.now():0,x=await D.next();if(d)m+=performance.now()-T;if(x.done)break;let L=x.value;r?.throwIfAborted();let A=Math.min(L.length,v);if(A>0)v-=A,yield A===L.length?L:L.subarray(0,A);if(v<=0)break}if(S.destroy?.(),await S.cancel?.().catch(()=>{return}),v>0){let T=Buffer.alloc(Math.min(v,1048576));while(v>0){let x=Math.min(v,T.length);v-=x,yield T.subarray(0,x)}}}let W=n.length>1&&!e.disjointRoots,V=[],Y,H=0;function G(E,k){if(V.length=0,Y=void 0,H=0,e.linkedFilesOnly&&!Nn(k.mode))throw Error(`Hardlinked file changed type during save: ${E}`);if(e.deferLinkedPath&&k.nlink>1&&Nn(k.mode))return e.deferLinkedPath(E),!1;let S=je(E,t);if(W){if(i.has(S))return!1;i.add(S)}if(ho(k.mode)){let x={name:S.endsWith("/")?S:`${S}/`,mode:k.mode&4095,uid:k.uid,gid:k.gid,size:0,mtime:k.mtime,type:"dir",linkname:"",uname:"",gname:"",devmajor:0,devminor:0};o.entries++,o.directories++,e.onEntry?.(x);for(let L of C(x))V.push(L);return!0}if(mo(k.mode)){let x={name:S,mode:511,uid:k.uid,gid:k.gid,size:0,mtime:k.mtime,type:"symlink",linkname:k.linkname??wi(E),uname:"",gname:"",devmajor:0,devminor:0};o.entries++,o.symlinks++,e.onEntry?.(x);for(let L of C(x))V.push(L);return!1}if(!Nn(k.mode))return!1;if(k.nlink>1){let x=`${k.dev}:${k.ino}`,L=a.get(x);if(L!==void 0&&L!==S){let A={name:S,mode:k.mode&4095,uid:k.uid,gid:k.gid,size:0,mtime:k.mtime,type:"hardlink",linkname:L,uname:"",gname:"",devmajor:0,devminor:0};for(let K of M(E))V.push(K);o.entries++,o.hardlinks++,e.onEntry?.(A);for(let K of C(A))V.push(K);return!1}a.set(x,S)}let D=k.size,v={name:S,mode:k.mode&4095,uid:k.uid,gid:k.gid,size:D,mtime:k.mtime,type:"file",linkname:"",uname:"",gname:"",devmajor:0,devminor:0};for(let x of M(E))V.push(x);o.entries++,o.files++,e.onEntry?.(v),e.onFileBytes?.(D),o.uncompressedBytes+=D;let T=Math.ceil(D/B)*B;if(!pn(v)){if(g+B>w)V.push(_());mn(v,p.subarray(g,g+B)),g+=B}else for(let x of C(v))V.push(x);if(T<=w){if(g+T>w)V.push(_());if(D){let x=d?performance.now():0,L=Pn(E,It);try{let A=0;while(A<D){let K=no(L,p,g+A,D-A,null);if(!K)break;A+=K}}finally{On(L)}if(d)h+=performance.now()-x}g+=T}else{if(g)V.push(_());Y=R(E,D),H=T-D}if(c>0&&++l%c===0){let x=globalThis.Bun;if(typeof x?.gc==="function")x.gc(!0)}return!1}let X=performance.now(),N=ui(n);u("nativeWalk",N!==void 0);let I=0,se=0,z={},P=Object.entries(li);if(N&&bo(e)){u("nativeWalkEncode",!0);let E=()=>Buffer.allocUnsafe(1048576),k={},S={},D={};for(let x of[...n].sort()){if(r?.throwIfAborted(),W){if(s.has(x))continue;s.add(x)}let L=N.symbols.walkOpen(x,d,!0,e.deferLinkedPath!==void 0);if(L<0){if(L===-2||L===-20)continue;throw mt(L,x)}N.symbols.walkWorkspace(L,t);try{for(;;){let A=E(),K=N.symbols.walkNext(L,A,A.length);if(K===0)break;if(K<0)throw mt(K,x);b(K);let te=0;while(te+8<=K){let ue=A[te],re=A.readUInt32LE(te+4),ve=te+8;if(ve+re>K)throw Error("Truncated native encode segment");if(ue===0){if(re)yield A.subarray(ve,ve+re)}else for(let vt of Rn(A.subarray(ve,ve+re),re)){let De=vt.reason,Ms=d?performance.now():0;G(vt.path,vt);for(let nn of V)yield nn;if(Y){for await(let nn of Y)yield nn;if(H)yield Buffer.alloc(H)}if(g)yield _();if(k[De]=(k[De]??0)+1,S[De]=(S[De]??0)+vt.size,d)D[De]=(D[De]??0)+performance.now()-Ms}te=ve+re}}}finally{for(let[A,K]of P){let te=N.symbols.walkCounter(L,K);z[A]=(z[A]??0)+te}N.symbols.walkClose(L)}}let v=z.summaryBytes??0;if(v)e.onFileBytes?.(v);o.entries+=z.summaryEntries??0,o.files+=z.summaryFiles??0,o.directories+=z.summaryDirs??0,o.symlinks+=z.summarySymlinks??0,o.hardlinks+=z.summaryHardlinks??0,o.uncompressedBytes+=v;let T=["none","error","type","hardlink","meta","fd"];for(let[x,L]of Object.entries(k)){let A=T[Number(x)]??`reason${x}`;u(`fallback.${A}.count`,L),u(`fallback.${A}.bytes`,S[Number(x)]??0),u(`fallback.${A}.ms`,D[Number(x)]??0)}}else if(N){let E=Buffer.allocUnsafe(262144);for(let k of[...n].sort()){if(r?.throwIfAborted(),W){if(s.has(k))continue;s.add(k)}let S=N.symbols.walkOpen(k,d);if(S<0){if(S===-2||S===-20)continue;throw mt(S,k)}try{for(;;){let D=d?performance.now():0,v=N.symbols.walkNext(S,E,E.length);if(d)I+=performance.now()-D;if(v===0)break;if(v<0)throw mt(v,k);let T=d?performance.now():0,x=Rn(E,v);if(d)se+=performance.now()-T;for(let L of x){if(r?.throwIfAborted(),L.kind==="error")throw mt(-L.errno,L.path);G(L.path,L);for(let A of V)yield A;if(Y){if(yield*Y,H)yield Buffer.alloc(H)}}}}finally{if(d)for(let[D,v]of P)z[D]=(z[D]??0)+N.symbols.walkCounter(S,v);N.symbols.walkClose(S)}}}else{let E=[...n].sort().reverse();while(E.length>0){r?.throwIfAborted();let k=E.pop();if(W){if(s.has(k))continue;s.add(k)}let S;try{S=Xe(k)}catch(T){let x=T.code;if(x==="ENOENT"||x==="ENOTDIR")continue;throw T}let D=G(k,{mode:S.mode,size:S.size,uid:S.uid,gid:S.gid,mtime:Ce(S),nlink:S.nlink,ino:S.ino,dev:S.dev});for(let T of V)yield T;if(Y){if(yield*Y,H)yield Buffer.alloc(H)}if(!D)continue;let v;try{v=pt(k)}catch(T){let x=T.code;if(x==="ENOENT"||x==="ENOTDIR"||x==="EACCES")continue;throw T}v.sort();for(let T=v.length-1;T>=0;T--)E.push(J.sep==="/"&&k!=="/"?`${k}/${v[T]}`:J.join(k,v[T]))}}if(d){u("nativeWalkFfiMs",I),u("nativeWalkDecodeMs",se),u("saveReadMs",h),u("saveLargeReadMs",m);for(let[E,k]of Object.entries(z))u(`nativeWalk.${E}`,k)}if(g)yield p.subarray(0,g);if(e.emitEnd!==!1)yield Ye;if(fe())u("iterativeWalkMs",performance.now()-X);e.onStats?.(o)}async function*ko(e){let{workspace:t,roots:n,signal:r}=e,i=new bi(Math.max(1,parseInt(process.env.FAST_CACHE_PREFETCH??String(co),10))),s={entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0},a=Math.max(0,parseInt(process.env.FAST_CACHE_GC_EVERY??"0",10)),o=Ei(),c=fe();if(o){yield*Dt(e);return}let l=0,d=performance.now(),h=0,m=(async()=>{let p=new Set,g=new Set,_=new Map,C=async(O)=>{r?.throwIfAborted();let M=J.resolve(O);if(g.has(M))return;g.add(M);let R;try{R=Xe(M)}catch(H){let G=H.code;if(G==="ENOENT"||G==="ENOTDIR")return;throw H}if(e.linkedFilesOnly&&!R.isFile())throw Error(`Hardlinked file changed type during save: ${M}`);if(e.deferLinkedPath&&R.nlink>1&&R.isFile()){e.deferLinkedPath(M);return}let W=je(M,t);if(p.has(W))return;if(p.add(W),R.isDirectory()){let G={name:W.endsWith("/")?W:`${W}/`,mode:R.mode&4095,uid:R.uid,gid:R.gid,size:0,mtime:Ce(R),type:"dir",linkname:"",uname:"",gname:"",devmajor:0,devminor:0};s.entries++,s.directories++,e.onEntry?.(G),await i.push(G);let X;try{X=pt(M)}catch(N){let I=N.code;if(I==="ENOENT"||I==="ENOTDIR"||I==="EACCES")return;throw N}X.sort();for(let N of X)await C(J.join(M,N));return}if(R.isSymbolicLink()){let H=wi(M),G={name:W,mode:511,uid:R.uid,gid:R.gid,size:0,mtime:Ce(R),type:"symlink",linkname:H,uname:"",gname:"",devmajor:0,devminor:0};s.entries++,s.symlinks++,e.onEntry?.(G),await i.push(G);return}if(!R.isFile())return;if(R.nlink>1){let H=`${R.dev}:${R.ino}`,G=_.get(H);if(G!==void 0){let X={name:W,mode:R.mode&4095,uid:R.uid,gid:R.gid,size:0,mtime:Ce(R),type:"hardlink",linkname:G,uname:"",gname:"",devmajor:0,devminor:0};s.entries++,s.hardlinks++,e.onEntry?.(X),await i.push(X);return}_.set(H,W)}let V=R.size,Y={name:W,mode:R.mode&4095,uid:R.uid,gid:R.gid,size:V,mtime:Ce(R),type:"file",linkname:"",uname:"",gname:"",devmajor:0,devminor:0,absolute:M};if(V<=oo)if(o)if(c){let H=performance.now();Y.data=pi(M),h+=performance.now()-H}else Y.data=pi(M);else Y.prefetch=go(M),Y.prefetch.catch(()=>{return});s.entries++,s.files++,e.onEntry?.(Y),await i.push(Y)};try{let O=[...n].sort();for(let M of O)await C(M);i.close(),u("producerMs",performance.now()-d),u("producerReadMs",h)}catch(O){throw i.close(O),O}})();function*f(p){let g=Ge(p,{paxPrefix:J.basename(p.name)||"entry"});for(let _ of g.preamble)yield _;yield g.header}let y=async function*(p,g){if(g===0)return;let _=ki(p),C=g;for await(let O of _){r?.throwIfAborted();let M=O,R=Math.min(M.length,C);if(R>0)C-=R,yield R===M.length?M:M.subarray(0,R);if(C<=0)break}if(_.destroy?.(),await _.cancel?.().catch(()=>{return}),C>0){let O=Buffer.alloc(Math.min(C,1048576));while(C>0){let M=Math.min(C,O.length);C-=M,yield O.subarray(0,M)}}},b=0,w=performance.now();try{while(!0){let p=await i.shift();if(!p)break;r?.throwIfAborted();for(let C of f(p))yield C;if(p.type!=="file")continue;e.onFileBytes?.(p.size),s.uncompressedBytes+=p.size;let g=0;if(p.data){let C=p.data,O=Math.min(C.byteLength,p.size);if(O>0)g=O,yield O===C.byteLength?C:C.subarray(0,O)}else if(p.prefetch){let C=c?performance.now():0,O=await p.prefetch;if(c)b+=performance.now()-C;let M=Math.min(O.byteLength,p.size);if(M>0)g=M,yield M===O.byteLength?O:O.subarray(0,M)}else if(p.absolute)for await(let C of y(p.absolute,p.size))g+=C.byteLength,yield C;if(g<p.size){let C=p.size-g,O=Buffer.alloc(Math.min(C,1048576));while(C>0){let M=Math.min(C,O.length);C-=M,yield O.subarray(0,M)}}let _=p.size%B;if(_!==0)yield Buffer.alloc(B-_);if(a>0&&++l%a===0){let C=globalThis.Bun;if(typeof C?.gc==="function")C.gc(!0)}}if(e.emitEnd!==!1)yield Ye;u("consumerMs",performance.now()-w),u("consumerReadMs",b),e.onStats?.(s)}finally{i.close(),await m.catch(()=>{return})}}function Bn(e,t,n){return Dt({workspace:e.workspace,roots:t,signal:e.signal,disjointRoots:!0,linkedFilesOnly:!0,reemitParentDirs:!0,emitEnd:!1,onEntry:e.onEntry,onStats:(r)=>Wt(n,r)})}function vo(){return{entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0}}function Dn(e){try{let t=JSON.parse(yi(e,"utf8"));if(!Array.isArray(t.linkedPaths)||!t.stats)throw Error("Invalid fragment sidecar");return t}catch(t){throw Error(`Cannot read fragment metadata: ${e}`,{cause:t})}}function Wt(e,t){e.entries+=t.entries,e.files+=t.files,e.directories+=t.directories,e.symlinks+=t.symlinks,e.hardlinks+=t.hardlinks,e.uncompressedBytes+=t.uncompressedBytes}function Eo(e){let t=0,n=[e];while(n.length>0){let r=n.pop(),i;try{i=Xe(r)}catch{continue}if(i.isDirectory()){let s;try{s=pt(r)}catch{continue}for(let a of s)n.push(J.join(r,a))}else if(i.isFile())t+=i.size}return t}function Si(e,t){let n=0,r=[...e];while(r.length>0){let i=r.pop(),s;try{s=Xe(i)}catch{continue}if(n+=1024,n>t)return!1;if(s.isDirectory()){let a;try{a=pt(i)}catch{continue}for(let o of a)r.push(J.join(i,o))}else if(s.isFile()){if(n+=s.size,n>t)return!1}}return!0}function So(e,t,n,r){let i=[],s=0;for(let a=0;a<n;a++){let o=n-a;if(o===1){i.push(e.slice(s));break}let c=0;for(let y=s;y<e.length;y++)c+=t[y]??0;let l=c/o,d=a===0&&r>0?l*Math.min(1,r):l,h=[],m=0,f=e.length-(o-1);while(s<f)if(h.push(e[s]),m+=t[s]??0,s++,m>=d)break;i.push(h)}return i}function gt(e){let t=e.roots[0];if(process.env.FAST_CACHE_FRAGMENT_READY!=="1")return null;if(process.env.FAST_CACHE_PARALLEL_SAVE==="0")return null;if(!t||process.platform!=="linux"&&process.platform!=="darwin"||e.roots.length!==1)return null;let n;try{n=Xe(t)}catch{return null}if(!n.isDirectory())return null;let r=pt(t).sort(),i=Math.max(2,parseInt(process.env.FAST_CACHE_PARALLEL_MIN_CHILDREN??"64",10));if(r.length<i)return null;let s=parseInt(process.env.FAST_CACHE_PARALLEL_WORKERS??"0",10),a=Math.min(s>0?s:Math.min(4,Math.max(1,io().length-1)),r.length);if(a<2)return null;let o=r.map((m)=>J.join(t,m)),c=Math.max(0,parseFloat(process.env.FAST_CACHE_FIRST_FRAME_FRACTION??"0.5")||0),l=process.env.FAST_CACHE_PARALLEL_BALANCE!=="0",d,h=[];if(l){let m=o.map(Eo);d=So(o,m,a,c);let f=new Map;o.forEach((y,b)=>f.set(y,m[b])),h=d.map((y)=>y.reduce((b,w)=>b+(f.get(w)??0),0))}else{let m=Math.ceil(r.length/a);d=[];for(let f=0;f<r.length;f+=m)d.push(o.slice(f,f+m))}return{root:t,rootStat:n,children:r,groups:d,estimatedBytes:h}}async function*Co(e,t){let n=t===void 0?gt(e):t;if(!n){yield*Ut(e);return}let{root:r,rootStat:i,groups:s}=n,a=eo(J.join(so(),"fast-cache-frag-")),o=process.env.FAST_CACHE_FRAGMENT_SCRIPT||"",c=o?[o,"--write-fragment"]:["--write-fragment"],l=s.map((d,h)=>{let m=J.join(a,`${h}.tar`),f=J.join(a,`${h}.hardlinks.json`),y=ro(process.execPath,[...c,m,e.workspace,...d],{env:{...process.env,FAST_CACHE_DEFERRED_HARDLINKS:f},stdio:["ignore","ignore","pipe"]}),b=[];y.stderr?.on("data",(p)=>b.push(p));let w=new Promise((p,g)=>{y.on("error",g),y.on("exit",(_)=>p(_??1))});return{child:y,output:m,sidecar:f,exited:w,stderr:b}});try{let d=je(r,e.workspace),h={name:d.endsWith("/")?d:`${d}/`,mode:i.mode&4095,uid:i.uid,gid:i.gid,size:0,mtime:Ce(i),type:"dir",linkname:"",uname:"",gname:"",devmajor:0,devminor:0},m=Ge(h,{paxPrefix:J.basename(h.name)||"entry"});for(let b of m.preamble)yield b;yield m.header;for(let b of l){let w=await b.exited;if(w!==0)throw Error(`Save fragment failed (${w}): ${Buffer.concat(b.stderr).toString("utf8").slice(-2e3)}`);let p=gi(b.output);for await(let g of p)yield g;mi(b.output,{force:!0})}let f=[],y=vo();for(let b of l){let w=Dn(b.sidecar);Wt(y,w.stats);for(let p of w.linkedPaths)f.push(p)}if(f.length)yield*Bn(e,f,y);if(y.entries++,y.directories+=1,e.emitEnd!==!1)yield Ye;u("parallelFragments",s.length),u("deferredHardlinks",y.hardlinks),e.onStats?.(y)}finally{for(let d of l)if(d.child.exitCode===null)d.child.kill("SIGKILL");mi(a,{recursive:!0,force:!0})}}function Ci(e,t){if((process.platform==="linux"||process.platform==="darwin")&&e.roots.length===1&&process.env.FAST_CACHE_PARALLEL_SAVE!=="0")return vi(Co(e,t));return Ut(e)}var oo=1048576,co=64,Fn=61440,lo=16384,uo=32768,fo=40960,po,It;var zt=we(()=>{ae();fi();Nt();po=process.platform==="darwin"?{2:"ENOENT",12:"ENOMEM",13:"EACCES",20:"ENOTDIR",22:"EINVAL",24:"EMFILE",55:"ENOBUFS",62:"ELOOP",63:"ENAMETOOLONG"}:{2:"ENOENT",12:"ENOMEM",13:"EACCES",20:"ENOTDIR",22:"EINVAL",24:"EMFILE",36:"ENAMETOOLONG",40:"ELOOP",105:"ENOBUFS"};It=hi.O_RDONLY|(hi.O_NOFOLLOW??0)});import{createWriteStream as id,writeFileSync as sd}from"node:fs";async function Ls(e,t,n){let r=performance.now(),i=process.cpuUsage(),s=id(e,{highWaterMark:1048576}),a=process.env.FAST_CACHE_DEFERRED_HARDLINKS,o=[],c,l={workspace:t,roots:n,disjointRoots:!0,deferLinkedPath:a?(f)=>o.push(f):void 0,emitEnd:!1,onStats:(f)=>{c=f}},d=process.env.FAST_CACHE_FRAGMENT_COMPRESSION,h=Ut(l),m=d==="zstd"||d==="gzip"?Oe(h,d==="gzip"?"gzip":"zstd-without-long"):h;try{for await(let f of m)if(!s.write(f))await new Promise((y,b)=>{s.once("drain",y),s.once("error",b)})}finally{await new Promise((f,y)=>s.end((b)=>b?y(b):f()))}if(a){let f=process.cpuUsage(i);sd(a,JSON.stringify({linkedPaths:o,cpuUserMs:f.user/1e3,cpuSystemMs:f.system/1e3,wallMs:performance.now()-r,stats:c??{entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0}}))}}var Ts=we(()=>{zt();Ve();pe()});Ee();ae();Ee();ae();function Ps(){let e=process.env.GITHUB_SERVER_URL;if(!e)return!1;let t=new URL(e).hostname.toLowerCase();return t!=="github.com"&&![".ghe.com",".localhost"].some((n)=>t.endsWith(n))}function We(){if(Ps())return"v1";return process.env.ACTIONS_CACHE_SERVICE_V2?"v2":"v1"}function xt(){if(We()==="v2")return process.env.ACTIONS_RESULTS_URL||"";return process.env.ACTIONS_CACHE_URL||process.env.ACTIONS_RESULTS_URL||""}function At(e=process.env,t=process.platform){return t==="linux"&&e.GITHUB_ACTIONS==="true"&&e.RUNNER_ENVIRONMENT==="github-hosted"}function pr(e=process.env,t=process.platform){return t==="darwin"&&e.GITHUB_ACTIONS==="true"&&e.RUNNER_ENVIRONMENT==="github-hosted"}function gr(e=process.env,t=process.platform){return t==="win32"&&e.GITHUB_ACTIONS==="true"&&e.RUNNER_ENVIRONMENT==="github-hosted"}function an(){if(We()==="v2")return!!process.env.ACTIONS_RESULTS_URL;return!!process.env.ACTIONS_CACHE_URL}var yr=["none","read","write","write-only"];function ze(){return(process.env.ACTIONS_CACHE_MODE||"").trim().toLowerCase()}function wr(e=ze()){if(!yr.includes(e))return!0;return e==="read"||e==="write"}function br(e=ze()){if(!yr.includes(e))return!0;return e==="write"||e==="write-only"}function Ae(){let e=process.env.ACTIONS_RUNTIME_TOKEN;if(!e)throw Error("Unable to get the ACTIONS_RUNTIME_TOKEN env variable");return e}Ee();pe();ge();ae();Ve();import*as Xt from"node:path";ge();ae();Nt();import{spawnSync as ua}from"node:child_process";import{chmodSync as fa,closeSync as Vr,constants as Se,fchmodSync as Kr,futimesSync as Gr,lstatSync as bn,mkdirSync as ha,openSync as Pt,realpathSync as Yr,unlinkSync as ma,utimesSync as pa,writeSync as qr,writevSync as ga}from"node:fs";import{link as ya,lstat as qe,lutimes as wa,mkdir as ba,open as kn,realpath as vn,symlink as ka,unlink as ut}from"node:fs/promises";import{availableParallelism as va,cpus as Ea}from"node:os";import*as U from"node:path";import{mkdtempSync as Zs,rmSync as Qs,writeFileSync as ea}from"node:fs";import{createRequire as ta}from"node:module";import{tmpdir as na}from"node:os";import{join as Dr}from"node:path";import{Worker as ra}from"node:worker_threads";var gn=`// Linux x86-64 ABI. Compiled in memory by Bun's bundled TCC; no system
// development headers required. Only exclusive creation is handled here.
extern int open(const char *, int, ...);
extern long write(int, const void *, unsigned long);
extern int futimens(int, const long *);
extern int fchmod(int, unsigned);
extern int close(int);
extern int *__errno_location(void);

enum { WRONLY = 1, CREAT = 64, EXCL = 128, CLOEXEC = 524288, NOFOLLOW = 0x20000, INTERRUPTED = 4 };

// Batch layout, little-endian, mirrored by writePool.ts:
//   u32 count, u32 dataOffset, u32 resultOffset, u32 reserved
//   record[count]: u32 pathOffset, u32 size, u16 mode, u16 flags, u32 mtime
//   NUL-terminated paths, payload bytes, i32 results, f64 extended mtimes
// A record with EXTENDED set stores a byte offset to an f64 mtime instead of
// a native stamp, so this loop never treats it as a NATIVE_JOB.
// Paths are validated on the main thread; this loop only performs the
// per-file open/write/metadata sequence.
enum {
    HEADER_BYTES = 16,
    RECORD_BYTES = 16,
    NATIVE_JOB = 1,
    EXTENDED = 2,
    FALLBACK = 1,
    INVALID_LAYOUT = -1000000
};

static unsigned load16(const char *p) {
    const unsigned char *b = (const unsigned char *)p;
    return (unsigned)b[0] | ((unsigned)b[1] << 8);
}

static unsigned load32(const char *p) {
    const unsigned char *b = (const unsigned char *)p;
    return (unsigned)b[0] | ((unsigned)b[1] << 8) |
        ((unsigned)b[2] << 16) | ((unsigned)b[3] << 24);
}

// Return 1 to use the normal existing-path/error handling. Once created,
// never retry via the path: report errors on this descriptor to the caller.
static int writeNew(const char *name, const char *data, int len, int mode, double stamp) {
    int fd = open(name, WRONLY | CREAT | EXCL | CLOEXEC | NOFOLLOW, mode);
    if (fd < 0) return 1;
    int error = 0;
    while (len) {
        long n = write(fd, data, len);
        if (n < 0 && *__errno_location() == INTERRUPTED) continue;
        if (n <= 0) {
            error = n ? *__errno_location() : 5; // EIO on no progress
            break;
        }
        data += n;
        len -= n;
    }
    long ts[4] = { (long)stamp, 0, (long)stamp, 0 };
    if (!error && (mode & 07000) && fchmod(fd, mode)) error = *__errno_location();
    if (!error && futimens(fd, ts)) error = *__errno_location();
    if (close(fd) && !error) error = *__errno_location();
    return -error;
}

// One FFI call and one packed buffer per batch. Records marked FALLBACK, and
// files whose exclusive create lost a race, are finished by the JS path.
// The whole layout is validated before any file is touched, so a negative
// return is fatal and must not be replayed through the JS writer.
int writeBatch(const char *packed, int length) {
    if (length < HEADER_BYTES) return INVALID_LAYOUT;
    unsigned limit = (unsigned)length;
    unsigned count = load32(packed);
    unsigned dataOffset = load32(packed + 4);
    unsigned resultOffset = load32(packed + 8);
    if (count > (limit - HEADER_BYTES) / RECORD_BYTES) return INVALID_LAYOUT;
    unsigned pathsOffset = HEADER_BYTES + count * RECORD_BYTES;
    if (dataOffset < pathsOffset || dataOffset > limit) return INVALID_LAYOUT;
    if (resultOffset < dataOffset || resultOffset > limit) return INVALID_LAYOUT;
    if ((resultOffset & 3) || count > (limit - resultOffset) / 4) return INVALID_LAYOUT;

    // Validate every path, payload range and record flag before writing.
    unsigned payload = resultOffset - dataOffset;
    unsigned extendedStart = (resultOffset + count * 4 + 7) & ~7u;
    unsigned offset = 0;
    for (unsigned i = 0; i < count; i++) {
        const char *record = packed + HEADER_BYTES + i * RECORD_BYTES;
        unsigned pathOffset = load32(record);
        unsigned size = load32(record + 4);
        unsigned flags = load16(record + 10);
        if (pathOffset < pathsOffset || pathOffset >= dataOffset) return INVALID_LAYOUT;
        unsigned end = pathOffset;
        while (end < dataOffset && packed[end]) end++;
        if (end >= dataOffset) return INVALID_LAYOUT;
        if (offset > payload || size > payload - offset) return INVALID_LAYOUT;
        offset += size;
        // Native and extended records are mutually exclusive. Extended
        // stamps point at aligned f64 side data after the results.
        if (flags != 0 && flags != NATIVE_JOB && flags != EXTENDED) {
            return INVALID_LAYOUT;
        }
        if (flags & EXTENDED) {
            unsigned stamp = load32(record + 12);
            if ((stamp & 7) || stamp < extendedStart || stamp > limit - 8) {
                return INVALID_LAYOUT;
            }
        }
    }

    const char *data = packed + dataOffset;
    int *results = (int *)(packed + resultOffset);
    offset = 0;
    int failures = 0;
    for (unsigned i = 0; i < count; i++) {
        const char *record = packed + HEADER_BYTES + i * RECORD_BYTES;
        unsigned size = load32(record + 4);
        int result = FALLBACK;
        if (load16(record + 10) & NATIVE_JOB) {
            result = writeNew(packed + load32(record), data + offset, (int)size,
                              (int)load16(record + 8), (double)load32(record + 12));
            if (result < 0) failures++;
        }
        results[i] = result;
        offset += size;
    }
    return failures;
}
`;var Br=`// macOS implementation of the batched small-file writer. The batch layout is
// shared with write-linux.c and writePool.ts; only the syscall surface differs.
#include <errno.h>
#include <fcntl.h>
#include <string.h>
#include <sys/stat.h>
#include <unistd.h>

enum {
    HEADER_BYTES = 16,
    RECORD_BYTES = 16,
    NATIVE_JOB = 1,
    EXTENDED = 2,
    FALLBACK = 1,
    INVALID_LAYOUT = -1000000
};

static unsigned load16(const char *p) {
    const unsigned char *b = (const unsigned char *)p;
    return (unsigned)b[0] | ((unsigned)b[1] << 8);
}

static unsigned load32(const char *p) {
    const unsigned char *b = (const unsigned char *)p;
    return (unsigned)b[0] | ((unsigned)b[1] << 8) |
        ((unsigned)b[2] << 16) | ((unsigned)b[3] << 24);
}

// Return 1 to use the normal existing-path/error handling. Once created,
// never retry via the path: report errors on this descriptor to the caller.
static int writeNew(const char *name, const char *data, int len, int mode, double stamp) {
    int fd = open(name, O_WRONLY | O_CREAT | O_EXCL | O_CLOEXEC | O_NOFOLLOW, mode);
    if (fd < 0) return 1;
    int error = 0;
    while (len) {
        ssize_t n = write(fd, data, (size_t)len);
        if (n < 0 && errno == EINTR) continue;
        if (n <= 0) {
            error = n ? errno : 5; // EIO on no progress
            break;
        }
        data += n;
        len -= (int)n;
    }
    struct timespec ts[2];
    ts[0].tv_sec = (time_t)stamp;
    ts[0].tv_nsec = 0;
    ts[1] = ts[0];
    if (!error && (mode & 07000) && fchmod(fd, (mode_t)mode)) error = errno;
    if (!error && futimens(fd, ts)) error = errno;
    if (close(fd) && !error) error = errno;
    return -error;
}

// One FFI call and one packed buffer per batch. Records marked FALLBACK, and
// files whose exclusive create lost a race, are finished by the JS path.
// The whole layout is validated before any file is touched, so a negative
// return is fatal and must not be replayed through the JS writer.
int writeBatch(const char *packed, int length) {
    if (length < HEADER_BYTES) return INVALID_LAYOUT;
    unsigned limit = (unsigned)length;
    unsigned count = load32(packed);
    unsigned dataOffset = load32(packed + 4);
    unsigned resultOffset = load32(packed + 8);
    if (count > (limit - HEADER_BYTES) / RECORD_BYTES) return INVALID_LAYOUT;
    unsigned pathsOffset = HEADER_BYTES + count * RECORD_BYTES;
    if (dataOffset < pathsOffset || dataOffset > limit) return INVALID_LAYOUT;
    if (resultOffset < dataOffset || resultOffset > limit) return INVALID_LAYOUT;
    if ((resultOffset & 3) || count > (limit - resultOffset) / 4) return INVALID_LAYOUT;

    // Validate every path, payload range and record flag before writing.
    unsigned payload = resultOffset - dataOffset;
    unsigned extendedStart = (resultOffset + count * 4 + 7) & ~7u;
    unsigned offset = 0;
    for (unsigned i = 0; i < count; i++) {
        const char *record = packed + HEADER_BYTES + i * RECORD_BYTES;
        unsigned pathOffset = load32(record);
        unsigned size = load32(record + 4);
        unsigned flags = load16(record + 10);
        if (pathOffset < pathsOffset || pathOffset >= dataOffset) return INVALID_LAYOUT;
        unsigned end = pathOffset;
        while (end < dataOffset && packed[end]) end++;
        if (end >= dataOffset) return INVALID_LAYOUT;
        if (offset > payload || size > payload - offset) return INVALID_LAYOUT;
        offset += size;
        // Native and extended records are mutually exclusive. Extended
        // stamps point at aligned f64 side data after the results.
        if (flags != 0 && flags != NATIVE_JOB && flags != EXTENDED) {
            return INVALID_LAYOUT;
        }
        if (flags & EXTENDED) {
            unsigned stamp = load32(record + 12);
            if ((stamp & 7) || stamp < extendedStart || stamp > limit - 8) {
                return INVALID_LAYOUT;
            }
        }
    }

    const char *data = packed + dataOffset;
    int *results = (int *)(packed + resultOffset);
    offset = 0;
    int failures = 0;
    for (unsigned i = 0; i < count; i++) {
        const char *record = packed + HEADER_BYTES + i * RECORD_BYTES;
        unsigned size = load32(record + 4);
        int result = FALLBACK;
        if (load16(record + 10) & NATIVE_JOB) {
            result = writeNew(packed + load32(record), data + offset, (int)size,
                              (int)load16(record + 8), (double)load32(record + 12));
            if (result < 0) failures++;
        }
        results[i] = result;
        offset += size;
    }
    return failures;
}
`;var ia=ta(import.meta.url),sa=`
const { parentPort, workerData } = require("node:worker_threads");
const fs = require("node:fs");
const diagOn = process.env.FAST_CACHE_WRITE_DIAG === "1";
let batchDiag = null;
const now = () => performance.now();

function loadNative() {
    if (!workerData) return;
    let dir;
    try {
        const { cc } = require("bun:ffi");
        dir = fs.mkdtempSync(require("node:path").join(require("node:os").tmpdir(), "fast-cache-"));
        const source = dir + "/write.c";
        fs.writeFileSync(source, workerData, {flag: "wx"});
        return cc({ source, symbols: {
            writeBatch: {args: ["ptr", "i32"], returns: "i32"}
        }});
    } catch {
        // Bun versions without cc and restricted temporary directories.
        return undefined;
    } finally {
        if (dir) fs.rmSync(dir, {recursive: true, force: true});
    }
}
const native = loadNative();

function create(target, mode) {
    return fs.openSync(target, "wx", mode);
}

function writeJs(job, data) {
    const target = job.path;
    // A negative numeric timestamp means "now" to fs.utimes.
    const stamp = job.mtime < 0 ? new Date(job.mtime * 1000) : job.mtime;
    let fd;
    const tCreate = diagOn ? now() : 0;
    try {
        fd = create(target, job.mode);
    } catch (error) {
        if (error.code !== "EEXIST" && error.code !== "ELOOP") {
            throw error;
        }
        const existing = fs.lstatSync(target);
        if (existing.isDirectory() && !existing.isSymbolicLink()) {
            throw error;
        }
        // Do not follow an existing symlink or keep an unrelated hardlink.
        fs.unlinkSync(target);
        fd = create(target, job.mode);
        if (diagOn) { batchDiag.overwrites++; batchDiag.unlinks++; }
    }
    if (diagOn) batchDiag.createMs += now() - tCreate;
    try {
        const tWrite = diagOn ? now() : 0;
        fs.writeFileSync(fd, data);
        if (diagOn) batchDiag.writeMs += now() - tWrite;
        const tMeta = diagOn ? now() : 0;
        if ((job.mode & 0o7000) !== 0) {
            fs.fchmodSync(fd, job.mode);
            if (diagOn) batchDiag.chmods++;
        }
        fs.futimesSync(fd, stamp, stamp);
        if (diagOn) { batchDiag.futimens++; batchDiag.metaMs += now() - tMeta; }
    } finally {
        const tClose = diagOn ? now() : 0;
        fs.closeSync(fd);
        if (diagOn) batchDiag.closeMs += now() - tClose;
    }
    if (diagOn) batchDiag.jsFiles++;
}

parentPort.on("message", packed => {
    const batchStart = diagOn ? now() : 0;
    if (diagOn) {
        batchDiag = { files: 0, jsFiles: 0, nativeFiles: 0, overwrites: 0, unlinks: 0, chmods: 0, futimens: 0, createMs: 0, writeMs: 0, metaMs: 0, closeMs: 0, batchMs: 0 };
    }
    const errors = {};
    const buffer = Buffer.from(packed);
    const view = new DataView(packed);
    const count = view.getUint32(0, true);
    const dataOffset = view.getUint32(4, true);
    const resultOffset = view.getUint32(8, true);
    let nativeFailed = !native;
    let fatal = 0;
    if (native) {
        try {
            const status = native.symbols.writeBatch(buffer, packed.byteLength);
            // The native side validates the whole layout before touching a
            // file, so a negative status must not be replayed in JS.
            if (status < 0) fatal = status;
        } catch {
            nativeFailed = true;
        }
    }
    if (fatal < 0) {
        for (let i = 0; i < count; i++) {
            errors[i] = "Invalid write batch layout (" + fatal + ")";
        }
        parentPort.postMessage(errors);
        return;
    }
    const results = new Int32Array(packed, resultOffset, count);
    function pathAt(offset) {
        const end = buffer.indexOf(0, offset);
        return buffer.toString("utf8", offset, end < 0 || end > dataOffset ? dataOffset : end);
    }
    let offset = 0;
    for (let i = 0; i < count; i++) {
        const record = 16 + i * 16;
        const size = view.getUint32(record + 4, true);
        const flags = view.getUint16(record + 10, true);
        const start = dataOffset + offset;
        offset += size;
        if (diagOn) batchDiag.files++;
        const result = results[i];
        if (!nativeFailed && (flags & 1)) {
            if (result === 0) {
                if (diagOn) batchDiag.nativeFiles++;
                continue;
            }
            if (result < 0) {
                errors[i] = "Cannot write " + pathAt(view.getUint32(record, true)) +
                    " (errno " + -result + ")";
                continue;
            }
        }
        const stamp = view.getUint32(record + 12, true);
        try {
            writeJs(
                {
                    path: pathAt(view.getUint32(record, true)),
                    mode: view.getUint16(record + 8, true),
                    mtime: (flags & 2) ? view.getFloat64(stamp, true) : stamp
                },
                buffer.subarray(start, start + size)
            );
        } catch (error) {
            errors[i] = String(error && error.message ? error.message : error);
        }
    }
    if (diagOn) {
        batchDiag.batchMs = now() - batchStart;
        errors.__diag = batchDiag;
    }
    parentPort.postMessage(errors);
});
`,Ir=16,Ur=16,aa=1,oa=2,yn=2147483647;function Ot(e,t){if(!Number.isSafeInteger(e)||e<0||e>yn-(t-1))throw Error("write batch too large");return e+t-1&~(t-1)}function Wr(e){return Number.isInteger(e)&&e>=0&&e<=4294967295}function zr(){if(process.platform!=="linux"||process.arch!=="x64"||typeof Bun>"u")return;let e;try{let{cc:t}=ia("bun:ffi");e=Zs(Dr(na(),"fast-cache-"));let n=Dr(e,"write.c");return ea(n,gn,{flag:"wx"}),t({source:n,symbols:{writeBatch:{args:["ptr","i32"],returns:"i32"}}})}catch{return}finally{if(e)Qs(e,{recursive:!0,force:!0})}}function Hr(e,t){let n=$r(t),r=Buffer.from(n),i=new DataView(n),s;try{s=e.symbols.writeBatch(r,n.byteLength)}catch{s=void 0}return{buffer:r,dataOffset:i.getUint32(4,!0),results:new Int32Array(n,i.getUint32(8,!0),t.length),status:s}}function $r(e){let t=e.length,n=0,r=0,i=0;for(let w of e){if(w.path.includes("\x00"))throw Error("write path contains NUL");if(!Number.isSafeInteger(w.size)||w.size<0||w.size>yn)throw Error("invalid write job size");if(!Number.isInteger(w.mode)||w.mode<0||w.mode>65535)throw Error("invalid write job mode");let p=0;for(let g of w.chunks)if(p+=g.length,!Number.isSafeInteger(p)||p>w.size)throw Error("write job chunk size mismatch");if(p!==w.size)throw Error("write job chunk size mismatch");if(n+=Buffer.byteLength(w.path)+1,r+=w.size,r>yn)throw Error("write batch too large");if(!Wr(w.mtime))i++}let s=Ir+t*Ur,a=Ot(s+n,8),o=Ot(a+r,4),c=Ot(o+t*4,8),l=new ArrayBuffer(Ot(c+i*8,8)),d=new DataView(l),h=new Uint8Array(l),m=Buffer.from(l);d.setUint32(0,t,!0),d.setUint32(4,a,!0),d.setUint32(8,o,!0);let f=s,y=a,b=c;for(let w=0;w<t;w++){let p=e[w],g=Ir+w*Ur,_=Buffer.byteLength(p.path),C=Wr(p.mtime);if(m.write(p.path,f,_,"utf8"),h[f+_]=0,d.setUint32(g,f,!0),d.setUint32(g+4,p.size,!0),d.setUint16(g+8,p.mode,!0),C)d.setUint16(g+10,p.size>0?aa:0,!0),d.setUint32(g+12,p.mtime,!0);else d.setUint16(g+10,oa,!0),d.setUint32(g+12,b,!0),d.setFloat64(b,p.mtime,!0),b+=8;f+=_+1;for(let O of p.chunks)h.set(O,y),y+=O.length;p.chunks.length=0}return l}var ca=1048576,da=67108864,la=256;class wn{workers=[];queue=[];batchSize;maxPending;maxPendingBytes;capacityWaiters=[];pending=0;pendingBytes=0;closed=!1;diag;constructor(e,t={}){let n=t.wide===!0,r=Math.max(1,e);if(this.diag=process.env.FAST_CACHE_WRITE_DIAG==="1"?{workers:r,batchSize:0,enqueuedJobs:0,queueDepthMax:0,pendingMax:0,capacityWaits:0,capacityWaitMs:0,dispatchBatches:0,workerBatchCount:0,workerBatchMs:0,workerBatchMaxMs:0,workerFiles:0,workerJsFiles:0,workerNativeFiles:0,workerOverwrites:0,workerUnlinks:0,workerChmods:0,workerFutimens:0,workerCreateMs:0,workerWriteMs:0,workerMetaMs:0,workerCloseMs:0,postMessageMs:0,closeWaitMs:0}:void 0,this.batchSize=Math.max(1,t.batchSize??(n?la:process.platform==="linux"?64:32)),this.maxPending=Math.max(1,t.maxPending??(n?1024:256)),this.maxPendingBytes=n?da:Number.POSITIVE_INFINITY,this.diag)this.diag.batchSize=this.batchSize;for(let i=0;i<r;i++)try{let s=process.env.FAST_CACHE_NATIVE_WRITE,a=new ra(sa,{eval:!0,workerData:typeof Bun>"u"?void 0:process.platform==="linux"&&process.arch==="x64"?s==="0"?void 0:gn:process.platform==="darwin"&&s==="1"?Br:void 0}),o={worker:a,busy:!1,dead:!1,jobs:[]};a.on("message",(l)=>{if(this.diag){if(o.dispatchStartedAt!==void 0){let m=performance.now()-o.dispatchStartedAt;this.diag.workerBatchCount++,this.diag.workerBatchMs+=m,this.diag.workerBatchMaxMs=Math.max(this.diag.workerBatchMaxMs,m),o.dispatchStartedAt=void 0}let h=l.__diag;if(h)this.diag.workerFiles+=h.files??0,this.diag.workerJsFiles+=h.jsFiles??0,this.diag.workerNativeFiles+=h.nativeFiles??0,this.diag.workerOverwrites+=h.overwrites??0,this.diag.workerUnlinks+=h.unlinks??0,this.diag.workerChmods+=h.chmods??0,this.diag.workerFutimens+=h.futimens??0,this.diag.workerCreateMs+=h.createMs??0,this.diag.workerWriteMs+=h.writeMs??0,this.diag.workerMetaMs+=h.metaMs??0,this.diag.workerCloseMs+=h.closeMs??0}let d=o.jobs;o.jobs=[],o.busy=!1;for(let h=0;h<d.length;h++){let m=l[h];d[h].onDone(m===void 0?void 0:Error(m)),this.pending--,this.pendingBytes-=d[h].job.size}this.wakeCapacity(),this.dispatch()});let c=(l)=>{o.dead=!0;for(let d of o.jobs)d.onDone(l),this.pending--,this.pendingBytes-=d.job.size;if(o.jobs=[],o.busy=!1,!this.available)this.failQueued(l);this.wakeCapacity(),this.dispatch()};a.on("error",c),a.on("exit",()=>c(Error("write worker exited"))),this.workers.push(o)}catch{break}}get available(){return!this.closed&&this.workers.some((e)=>!e.dead)}enqueue(e,t){if(!this.available){t(Error("write pool unavailable"));return}if(!this.hasCapacity(e.size))return this.waitForCapacity(e,t);if(this.pending++,this.pendingBytes+=e.size,this.queue.push({job:e,onDone:t}),this.diag)this.diag.enqueuedJobs++,this.diag.queueDepthMax=Math.max(this.diag.queueDepthMax,this.queue.length),this.diag.pendingMax=Math.max(this.diag.pendingMax,this.pending);this.dispatch()}hasCapacity(e){if(this.pending>=this.maxPending)return!1;return this.pending===0||this.pendingBytes+e<=this.maxPendingBytes}async waitForCapacity(e,t){while(this.available&&!this.hasCapacity(e.size))if(this.diag){let n=performance.now();this.diag.capacityWaits++,await new Promise((r)=>this.capacityWaiters.push({size:e.size,resolve:r})),this.diag.capacityWaitMs+=performance.now()-n}else await new Promise((n)=>this.capacityWaiters.push({size:e.size,resolve:n}));return this.enqueue(e,t)}wakeCapacity(){while(this.capacityWaiters.length>0&&this.hasCapacity(this.capacityWaiters[0].size))this.capacityWaiters.shift().resolve()}dispatch(){if(this.closed)return;for(let e of this.workers){if(e.busy||e.dead)continue;if(this.queue.length===0)return;let t=Math.min(this.batchSize,this.queue.length),n=0;for(let i=0;i<t;i++){let s=this.queue[i].job.size;if(i&&n+s>ca){t=i;break}n+=s}if(process.platform==="linux"&&t<this.queue.length){let i=this.queue[t].job.path,s=i.slice(0,i.lastIndexOf("/")+1),a=t;while(a>t/2&&this.queue[a-1].job.path.startsWith(s))a--;if(a>t/2)t=a}let r=this.queue.splice(0,t);if(e.busy=!0,e.jobs=r,this.diag)this.diag.dispatchBatches++,e.dispatchStartedAt=performance.now();try{let i=$r(r.map((s)=>s.job));if(this.diag){let s=performance.now();e.worker.postMessage(i,[i]),this.diag.postMessageMs+=performance.now()-s}else e.worker.postMessage(i,[i])}catch(i){if(this.diag)e.dispatchStartedAt=void 0;e.busy=!1,e.jobs=[];for(let s of r)s.onDone(i),this.pending--,this.pendingBytes-=s.job.size;this.wakeCapacity()}}}failQueued(e){for(let t of this.queue.splice(0))t.onDone(e),this.pending--,this.pendingBytes-=t.job.size}diagnostics(){return this.diag?{...this.diag}:void 0}async close(){let e=this.diag?performance.now():0;if(this.closed=!0,this.failQueued(Error("write pool closed")),this.wakeCapacity(),await Promise.allSettled(this.workers.map((t)=>t.worker.terminate())),this.diag)this.diag.closeWaitMs=performance.now()-e;this.workers.length=0}}var En=new Map,Jr=!1;function Sn(e){if(!Jr)Jr=!0,process.on("exit",()=>{for(let[r,i]of En)process.stderr.write(`leaked FileHandle fd=${r}
${i}
`)});let t=e.fd;En.set(t,Error(`opened fd ${t}`).stack??"");let n=e.close.bind(e);return e.close=async()=>(En.delete(t),n()),e}var Sa=16777216,Ft=Promise.resolve(),Xr=64,Ca=128,jr=4e4,_a=1048576,Bt=4194304,xa=4194304,Aa=/(?:^|\/)\.{1,2}(?:\/|$)|^\/|\/\/|\/$|\0/,Cn=Se.O_NOFOLLOW??0,La=8,Ta="/usr/bin/chattr";function Ma(e,t){if(process.platform!=="linux")return{status:null,error:Error("chattr is only available on Linux")};let n=ua(e,t,{stdio:"ignore",windowsHide:!0});return{status:n.status,error:n.error}}function ft(){return process.platform==="win32"}function Ra(e){let t=e.replace(/\//g,"\\");if(/^(\\\\[?.]\\)/.test(t)||t.includes("\\\\.\\"))return"Unsafe Windows device path";let n=t.split("\\");for(let r=0;r<n.length;r++){let i=n[r];if(!i||i==="."||i==="..")continue;if(i.endsWith(".")||i.endsWith(" "))return"Unsafe Windows path component";let s=r===0&&/^[a-zA-Z]:$/.test(i);if(!s&&i.includes(":"))return"Unsafe Windows path component";if(s)continue;let a=i.split(".")[0].toLowerCase();if(/^(con|prn|aux|nul|com[1-9]|lpt[1-9])$/.test(a))return"Reserved Windows device name"}return}function Na(e){let t=U.resolve(e);if(ft())t=t.toLowerCase();return t}function le(e,t){let n=e,r=t;if(ft())n=n.toLowerCase(),r=r.toLowerCase();if(n===r)return!0;let i=r.endsWith(U.sep)?r:`${r}${U.sep}`;return n.startsWith(i)}class _n{destination;allowedRoots;concurrency;maxBuffered;umask;signal;onEntry;onWarning;deferDirectoryMetadata;blockedSymlinks;fastTar;onDeferredHardlink;state="header";remainder=Buffer.alloc(0);parsedBytes=0;currentFile;remainingData=0;remainingPadding=0;fileWritten=0;meta;pendingPax;globalPax=new Map;pendingLongName;pendingLongLink;activeFiles=0;pendingFiles=0;completedFiles=0;gcEvery=Math.max(0,parseInt(process.env.FAST_CACHE_GC_EVERY??"10000",10));bufferedBytes=0;slotWaiters=[];bufferWaiters=[];drainWaiters=[];firstError;dirSafe=new Set;lastDir="";lastDirSync="";dirPromises=new Map;symlinkParents=new Set;canonicalRootsPromise;canonicalRootsSyncCache;syncLimit;writeWorkers;writeWorkersAuto;wide=!1;archiveBytes;smallFiles=0;writePool;pendingHardlinks=[];hardlinkConcurrency;hardlinkSourceMs=0;hardlinkSafetyMs=0;hardlinkTargetPrepMs=0;hardlinkLinkMs=0;finishWriterWaitMs=0;finishHardlinkMs=0;finishDirMetaMs=0;openHandles=0;dirMeta=new Map;inlineJobs=[];inlineNative;inlineNativeChecked=!1;inlineFiles=0;inlineBytes=0;inlineHostCache;noatimeRoots;noatimeSpawn;onDirectoryCreated;noatimeCalls=0;noatimeWarned=!1;stats={entries:0,files:0,directories:0,symlinks:0,hardlinks:0,skipped:0,fileBytes:0,maxBufferedBytes:0,maxActiveFiles:0,inlineNativeFiles:0,noatimeRoots:0};constructor(e){this.destination=U.resolve(e.destination);let t=[this.destination,...e.allowedRoots??[]].map(Na);this.allowedRoots=[...new Set(t)],this.concurrency=Math.max(1,e.concurrency??64),this.maxBuffered=Math.max(1048576,e.maxBufferedBytes??134217728),this.umask=e.umask??process.umask(),this.signal=e.signal,this.onEntry=e.onEntry,this.onWarning=e.onWarning,this.deferDirectoryMetadata=e.deferDirectoryMetadata===!0,this.blockedSymlinks=(e.blockedSymlinks??[]).map((c)=>U.isAbsolute(c)?U.normalize(c):U.resolve(this.destination,c)),this.fastTar=e.fastTar===!0,this.onDeferredHardlink=e.onDeferredHardlink;let n=parseInt(process.env.FAST_CACHE_HARDLINK_CONCURRENCY??"",10);this.hardlinkConcurrency=Number.isFinite(n)&&n>0?Math.min(64,Math.floor(n)):Math.min(32,this.concurrency);let r=e.noatimeRoots;this.noatimeRoots=r&&r.length>0?new Set(r.map((c)=>U.resolve(c))):void 0,this.noatimeSpawn=e.noatimeSpawn??Ma,this.onDirectoryCreated=e.onDirectoryCreated;let i=process.platform==="win32"?4:process.platform==="darwin"?4:process.platform==="linux"?2:0,s=process.env.FAST_CACHE_WRITE_WORKERS;this.writeWorkersAuto=s===void 0||s==="auto";let a=Math.max(0,parseInt(s&&s!=="auto"?s:String(i),10));this.writeWorkers=a;let o=process.env.FAST_CACHE_SYNC_EXTRACT_LIMIT;this.syncLimit=o!==void 0?Math.max(0,parseInt(o,10)):a>0?262144:0}checkAllowedResolved(e,t){if(e.includes("\x00"))throw new F(`Tar entry contains a NUL byte: ${JSON.stringify(t)}`);if(ft()){if(/^[a-zA-Z]:/.test(t)||t.startsWith("//")||t.startsWith("\\\\")){if(!this.allowedRoots.some((n)=>le(e,n)))throw new F(`Tar entry escapes allowed roots: ${t}`)}}if(!this.allowedRoots.some((n)=>le(e,n)))throw new F(`Tar entry escapes allowed roots: ${t}`)}resolveEntryTarget(e){if(!e)throw new F("Tar entry has an empty name");if(ft()){let n=Ra(e);if(n)throw new F(`${n}: ${e}`)}let t;if(U.sep==="/"&&this.destination!=="/"&&!Aa.test(e))t=`${this.destination}/${e}`;else{let n=ft()?e.replace(/\//g,"\\"):e;t=U.isAbsolute(n)?U.normalize(n):U.resolve(this.destination,n),this.checkAllowedResolved(t,e)}for(let n of this.blockedSymlinks)if(t!==n&&le(t,n))throw new F(`Tar entry is below an archive symlink: ${e}`);return t}isBoundaryOrAncestor(e){if(le(this.destination,e))return!0;for(let t of this.allowedRoots)if(le(t,e))return!0;return!1}get openFileHandles(){return this.openHandles}writePoolDiagnostics(){return this.writePool?.diagnostics()}setFastTar(e){this.fastTar=e,this.refreshWide()}setArchiveBytes(e){this.archiveBytes=e,this.refreshWide()}adaptiveLargeFramed(){return this.writeWorkersAuto&&this.fastTar&&this.archiveBytes!==void 0&&this.archiveBytes>=xa&&process.platform==="linux"&&process.arch==="x64"&&typeof Bun<"u"&&va()>=4}refreshWide(){this.wide=this.adaptiveLargeFramed()}workerCount(){if(!this.adaptiveLargeFramed())return this.writeWorkers;return Math.max(this.writeWorkers,4)}canonicalRoots(){return this.canonicalRootsPromise??=(async()=>{let e=[];for(let t of this.allowedRoots)try{e.push(await vn(t))}catch{e.push(t)}return e})(),this.canonicalRootsPromise}canonicalRootsSync(){if(!this.canonicalRootsSyncCache){let e=[];for(let t of this.allowedRoots)try{e.push(Yr(t))}catch{e.push(t)}this.canonicalRootsSyncCache=e}return this.canonicalRootsSyncCache}ensureParentSync(e){if(!this.wide||U.sep!=="/"){this.ensureDirSync(U.dirname(e));return}let t=e.lastIndexOf("/");if(t<=0){this.ensureDirSync(U.dirname(e));return}let n=e.slice(0,t);if(this.hasSymlinkAncestor(n))throw new F(`Refusing to write through archive-created symlink: ${n}`);if(n===this.lastDirSync)return;if(this.dirSafe.has(n)){this.lastDirSync=n;return}this.ensureDirSync(n)}hasSymlinkAncestor(e){if(this.symlinkParents.size===0)return!1;for(let t of this.symlinkParents)if(le(e,t))return!0;return!1}invalidateDirectoryState(e){let t=U.resolve(e),n=(r)=>{let i=U.resolve(r);return i===t||le(i,t)};for(let r of[...this.dirSafe])if(n(r))this.dirSafe.delete(r);if(this.lastDirSync&&n(this.lastDirSync))this.lastDirSync="";if(this.lastDir&&n(this.lastDir))this.lastDir="";for(let r of[...this.dirPromises.keys()])if(n(r))this.dirPromises.delete(r);for(let r of[...this.dirMeta.keys()])if(n(r))this.dirMeta.delete(r)}async drainPendingFiles(){this.flushInline();while(this.pendingFiles>0)await new Promise((e)=>this.drainWaiters.push(e))}maybeApplyNoatime(e){if(!this.noatimeRoots?.has(e))return;if(this.noatimeCalls>=La)return;this.noatimeCalls++;let t;try{t=this.noatimeSpawn(Ta,["+A",e])}catch(n){t={status:null,error:n}}if(t.error||t.status!==0){if(!this.noatimeWarned){this.noatimeWarned=!0;let n=t.error?.message??`chattr exited with ${t.status}`;this.onWarning?.(`Could not set no-atime on ${e}: ${n}`)}return}this.stats.noatimeRoots++}notifyDirectoryCreated(e){if(!this.onDirectoryCreated)return;try{this.onDirectoryCreated(e)}catch{}}ensureDirSync(e){if(e===this.lastDirSync&&!this.hasSymlinkAncestor(U.resolve(e)))return;let t=U.resolve(e);if(t===U.parse(t).root){this.dirSafe.add(t),this.lastDirSync=e;return}if(this.hasSymlinkAncestor(t))throw new F(`Refusing to write through archive-created symlink: ${t}`);if(this.dirSafe.has(t)){this.lastDirSync=e;return}let n=U.dirname(t);if(n!==t)this.ensureDirSync(n);try{ha(t),this.dirSafe.add(t),this.lastDirSync=e,this.maybeApplyNoatime(t),this.notifyDirectoryCreated(t);return}catch(i){if(i.code!=="EEXIST")throw i}let r=bn(t);if(r.isSymbolicLink()){if(!this.isBoundaryOrAncestor(t)){let i=Yr(t);if(!this.canonicalRootsSync().some((s)=>le(i,s)))throw new F(`Directory symlink points outside allowed roots: ${t}`)}}else if(!r.isDirectory())throw new F(`Expected a directory at ${t}`);this.dirSafe.add(t),this.lastDirSync=e}async ensureDir(e){if(e===this.lastDir&&!this.hasSymlinkAncestor(U.resolve(e)))return;let t=U.resolve(e);if(t===U.parse(t).root){this.dirSafe.add(t),this.lastDir=e;return}if(this.hasSymlinkAncestor(t))throw new F(`Refusing to write through archive-created symlink: ${t}`);if(this.dirSafe.has(t)){this.lastDir=e;return}let n=this.dirPromises.get(t);if(n)return n;let r=U.dirname(t),i=(async()=>{if(r!==t)await this.ensureDir(r);try{await ba(t),this.dirSafe.add(t),this.lastDir=e,this.maybeApplyNoatime(t),this.notifyDirectoryCreated(t);return}catch(a){if(a.code!=="EEXIST")throw a}let s=await qe(t);if(s.isSymbolicLink()){if(!this.isBoundaryOrAncestor(t)){let a=await vn(t);if(!(await this.canonicalRoots()).some((c)=>le(a,c)))throw new F(`Directory symlink points outside allowed roots: ${t}`)}}else if(!s.isDirectory())throw new F(`Expected a directory at ${t}`);this.dirSafe.add(t),this.lastDir=e})();this.dirPromises.set(t,i);try{await i}finally{this.dirPromises.delete(t)}}async acquireSlot(){while(this.activeFiles>=this.concurrency)await new Promise((e)=>this.slotWaiters.push(e));if(this.activeFiles++,this.activeFiles>this.stats.maxActiveFiles)this.stats.maxActiveFiles=this.activeFiles}releaseSlot(){this.activeFiles--,this.slotWaiters.shift()?.()}async throttle(){while(this.bufferedBytes>this.maxBuffered)await new Promise((e)=>this.bufferWaiters.push(e))}notifyWrite(e){if(this.bufferedBytes-=e,this.bufferedBytes>this.stats.maxBufferedBytes)this.stats.maxBufferedBytes=this.bufferedBytes;if(this.bufferedBytes<=this.maxBuffered){let t=this.bufferWaiters.splice(0);for(let n of t)n()}}fail(e){if(!this.firstError)this.firstError=e}pendingFileDone(){if(this.pendingFiles--,this.completedFiles++,this.gcEvery>0&&this.completedFiles%this.gcEvery===0&&typeof globalThis.Bun?.gc==="function")globalThis.Bun.gc(!0);if(this.pendingFiles===0){let e=this.drainWaiters.splice(0);for(let t of e)t()}}startFile(e,t){let n=(e.mode||420)&~this.umask,r={target:t,mode:n,mtime:e.mtime,size:e.size,chunks:[],buffered:0,written:0,needsChmod:!1,done:!1,sync:!1,ready:Ft,flushing:Ft};this.currentFile=r,this.fileWritten=0,this.remainingData=e.size,this.remainingPadding=(B-e.size%B)%B,this.pendingFiles++;let i=this.syncLimit>0&&e.size<=this.syncLimit;if(r.sync=i,i)return;let s=(async()=>{await this.ensureDir(U.dirname(t)),await this.acquireSlot();let a=Se.O_WRONLY|Se.O_CREAT|Se.O_EXCL|Cn;try{try{r.handle=Sn(await kn(t,a,n)),this.openHandles++}catch(o){let c=o.code;if(c==="EEXIST"||c==="ELOOP"){let l=await qe(t).catch(()=>{return});if(l?.isDirectory()&&!l.isSymbolicLink())throw new F(`Cannot replace directory with file: ${t}`);if(l)await ut(t),this.invalidateDirectoryState(t),r.handle=Sn(await kn(t,a,n)),this.openHandles++;else r.handle=Sn(await kn(t,a,n)),this.openHandles++}else throw o}if((n&3584)!==0)r.needsChmod=!0}catch(o){throw this.fail(o),this.releaseSlot(),this.pendingFileDone(),o}})();r.ready=s,s.catch(()=>{})}async flushJob(e){if(e.chunks.length===0)return;if(await e.ready,!e.handle)throw new F(`Failed to open ${e.target}`);let t=e.chunks;e.chunks=[];let n=e.buffered;e.buffered=0;try{if(t.length===1){let r=t[0];await e.handle.write(r,0,r.byteLength,null)}else{let r=e.handle;if(typeof r.writev==="function")await r.writev(t);else for(let i of t)await e.handle.write(i,0,i.byteLength,null)}}finally{this.notifyWrite(n)}}writeData(e){let t=this.currentFile;if(!t)throw new F("Tar data appeared without a file header");if(t.sync){t.chunks.push(e),t.buffered+=e.byteLength,t.written+=e.byteLength;return}return this.writeDataAsync(t,e)}async writeDataAsync(e,t){if(e.chunks.push(t),e.buffered+=t.byteLength,e.written+=t.byteLength,this.bufferedBytes+=t.byteLength,this.bufferedBytes>this.stats.maxBufferedBytes)this.stats.maxBufferedBytes=this.bufferedBytes;if(e.buffered>=4194304)e.flushing=e.flushing.then(()=>this.flushJob(e)),await e.flushing;if(this.bufferedBytes>this.maxBuffered)await this.throttle()}endFileData(){let e=this.currentFile;if(!e)return;if(this.currentFile=void 0,e.sync){if(e.written!==e.size){this.fail(new F(`Truncated data for ${e.target}: expected ${e.size}, got ${e.written}`)),this.pendingFileDone();return}if(this.writePool?.available){e.done=!0;try{return this.ensureParentSync(e.target),this.writePool.enqueue({path:e.target,chunks:e.chunks,size:e.size,mode:e.mode,mtime:e.mtime},this.workerDone)?.catch(this.workerDone)}catch(n){this.fail(n),this.pendingFileDone()}return}try{this.finishSyncFile(e)}catch(n){this.fail(n)}finally{this.pendingFileDone()}return}let t=(async()=>{await e.ready;try{if(await e.flushing,await this.flushJob(e),e.written!==e.size)throw new F(`Truncated data for ${e.target}: expected ${e.size}, got ${e.written}`);if(e.handle){if(e.needsChmod)await e.handle.chmod(e.mode);let n=e.mtime<0?new Date(e.mtime*1e3):e.mtime;await e.handle.utimes(n,n)}}finally{if(e.handle){let n=e.handle;e.handle=void 0,await n.close().catch(()=>{return}),this.openHandles--}}})().catch((n)=>{this.fail(n)}).finally(()=>{this.releaseSlot(),this.pendingFileDone()})}workerDone=(e)=>{if(e)this.fail(e);this.pendingFileDone()};finishSyncFile(e){if(e.done)return;if(e.done=!0,e.written!==e.size)throw new F(`Truncated data for ${e.target}: expected ${e.size}, got ${e.written}`);this.ensureParentSync(e.target);let t=Se.O_WRONLY|Se.O_CREAT|Se.O_EXCL|Cn,n,r=!1;try{try{n=Pt(e.target,t,e.mode)}catch(i){let s=i.code;if(s!=="EEXIST"&&s!=="ELOOP")throw i;let a=(()=>{try{return bn(e.target)}catch{return}})();if(a?.isDirectory()&&!a.isSymbolicLink())throw new F(`Cannot replace directory with file: ${e.target}`);if(a)ma(e.target),this.invalidateDirectoryState(e.target),n=Pt(e.target,t,e.mode);else n=Pt(e.target,t,e.mode)}if((e.mode&3584)!==0)r=!0;try{if(e.chunks.length===1)qr(n,e.chunks[0]);else if(e.chunks.length>1)try{ga(n,e.chunks)}catch(s){let a=s.code;if(a!=="ENOSYS"&&a!=="EINVAL"&&a!=="ENOTSUP")throw s;for(let o of e.chunks)qr(n,o)}if(r)Kr(n,e.mode);let i=e.mtime<0?new Date(e.mtime*1e3):e.mtime;Gr(n,i,i)}finally{Vr(n)}}catch(i){throw i}}inlineHost(){if(this.inlineHostCache===void 0)this.inlineHostCache=process.platform==="linux"&&process.arch==="x64"&&typeof Bun<"u"&&/intel/i.test(Ea()[0]?.model??"");return this.inlineHostCache}inlineEligible(){if(!this.fastTar||this.inlineFiles>=jr)return!1;let e=this.archiveBytes;if(e===void 0||e<=0||e>_a)return!1;if(!this.writeWorkersAuto||this.syncLimit<=0)return!1;return this.inlineHost()}inlineNativeReady(){if(!this.inlineNativeChecked)this.inlineNativeChecked=!0,this.inlineNative=zr();return this.inlineNative!==void 0}inlineEntry(e){return!this.onEntry&&e<=Bt&&this.inlineEligible()&&this.inlineNativeReady()}enqueueInline(e){if(this.inlineBytes>0&&this.inlineBytes+e.size>Bt)this.flushInline();if(this.inlineJobs.push(e),this.inlineBytes+=e.size,this.inlineFiles++,this.inlineBytes>=Bt||this.inlineJobs.length>=Ca||this.inlineFiles>=jr)this.flushInline()}finishInlineJob(e,t){this.finishSyncFile({target:e.path,mode:e.mode,mtime:e.mtime,size:e.size,chunks:[t],buffered:t.byteLength,written:e.size,needsChmod:!1,done:!1,sync:!0,ready:Ft,flushing:Ft})}flushInline(){let e=this.inlineJobs;if(e.length===0)return;this.inlineJobs=[],this.inlineBytes=0;let t;try{t=Hr(this.inlineNative,e)}catch(r){for(let i=0;i<e.length;i++)this.fail(r),this.pendingFileDone();return}if(t.status!==void 0&&t.status<0){let r=Error(`Invalid write batch layout (${t.status})`);for(let i=0;i<e.length;i++)this.fail(r),this.pendingFileDone();return}let n=t.dataOffset;for(let r=0;r<e.length;r++){let i=e[r],s=t.buffer.subarray(n,n+i.size);n+=i.size;let a=t.status===void 0?1:t.results[r];if(a===0){this.stats.inlineNativeFiles++,this.pendingFileDone();continue}if(a<0){this.fail(Error(`Cannot write ${i.path} (errno ${-a})`)),this.pendingFileDone();continue}try{this.finishInlineJob(i,s)}catch(o){this.fail(o)}this.pendingFileDone()}}async handleDirectory(e,t){if(this.syncLimit>0)this.ensureDirSync(t);else await this.ensureDir(t);if(this.stats.directories++,!this.deferDirectoryMetadata)this.dirMeta.set(t,{mode:e.mode,mtime:e.mtime})}async handleSymlink(e,t){if(await this.ensureDir(U.dirname(t)),await this.drainPendingFiles(),this.isBoundaryOrAncestor(t))throw new F(`Cannot replace a trusted path boundary with symlink: ${t}`);try{let n=await qe(t);if(n.isDirectory()&&!n.isSymbolicLink())throw new F(`Cannot replace directory with symlink: ${t}`);await ut(t),this.invalidateDirectoryState(t)}catch(n){if(n.code!=="ENOENT")throw n}await ka(e.linkname,t);try{await wa(t,e.mtime,e.mtime)}catch(n){let r=n.code;if(r!=="ENOSYS"&&r!=="EPERM"&&r!=="ENOTSUP")throw n}this.invalidateDirectoryState(t),this.symlinkParents.add(t),this.stats.symlinks++}async handleHardlink(e,t){let n=this.resolveEntryTarget(e.linkname);await this.ensureDir(U.dirname(t)),this.pendingHardlinks.push({target:t,linkTarget:n}),this.stats.hardlinks++}async handleEntry(e){if(this.stats.entries++,this.onEntry?.(e),!this.fastTar&&e.sparse)throw new F(`Sparse tar entries are not supported: ${e.name}`);if(e.type==="pax"||e.type==="globalPax"||e.type==="longname"||e.type==="longlink")return;let t;try{t=this.resolveEntryTarget(e.name)}catch(n){throw n}switch(e.type){case"dir":await this.handleDirectory(e,t);return;case"symlink":await this.handleSymlink(e,t);return;case"hardlink":await this.handleHardlink(e,t);return;case"fifo":case"char":case"block":this.stats.skipped++,this.onWarning?.(`Skipping special file in cache archive: ${e.name}`);return;case"file":this.startFile(e,t),this.stats.files++;return}}beginMeta(e){if(e.size>Sa)throw new F(`Tar metadata entry is too large (${e.size} bytes)`);if(this.meta={entry:e,remaining:e.size,padding:(B-e.size%B)%B,chunks:[],collected:0},this.state=e.size===0?"header":"meta",e.size===0)this.applyMeta()}applyMeta(){let e=this.meta;if(!e)return;this.meta=void 0;let t=Buffer.concat(e.chunks,e.collected);switch(e.entry.type){case"globalPax":{for(let[n,r]of hn(t))this.globalPax.set(n,r);break}case"pax":{let n=new Map(this.globalPax);for(let[r,i]of hn(t))n.set(r,i);this.pendingPax=n;break}case"longname":this.pendingLongName=t.toString("utf8").replace(/\0.*$/s,"");break;case"longlink":this.pendingLongLink=t.toString("utf8").replace(/\0.*$/s,"");break}}consumeMeta(e){let t=this.meta,n=Math.min(t.remaining,e.byteLength);if(n>0)t.chunks.push(Buffer.from(e.subarray(0,n))),t.collected+=n,t.remaining-=n;if(t.remaining===0)this.applyMeta(),this.remainingPadding=(B-t.collected%B)%B,this.state=this.remainingPadding>0?"padding":"header"}beginEntryFromHeader(e,t){let r=Pr(e,this.parsedBytes-B,!this.fastTar).entry;if(this.fastTar){if(r.type==="globalPax"||r.type==="longname"||r.type==="longlink")throw new F(`Fast archive contains unsupported metadata entry: ${r.type}`)}if(r.type==="pax"||r.type==="globalPax"||r.type==="longname"||r.type==="longlink"){this.beginMeta(r);return}if(this.pendingLongName!==void 0)r.name=this.pendingLongName;if(this.pendingLongLink!==void 0)r.linkname=this.pendingLongLink;if(this.pendingPax)r=Fr(r,this.pendingPax);if(this.pendingLongName=void 0,this.pendingLongLink=void 0,this.pendingPax=void 0,!this.fastTar&&r.type==="file"&&r.sparse)throw new F(`Sparse tar entries are not supported: ${r.name}`);if(this.remainingData=r.size,this.fileWritten=0,this.remainingPadding=(B-r.size%B)%B,r.type==="file"){this.startFile(r,this.resolveEntryTarget(r.name));let i=t-r.size-this.remainingPadding;if(!this.inlineEntry(r.size)&&!this.writePool&&this.writeWorkers>0&&this.currentFile?.sync&&(this.fastTar||++this.smallFiles>Xr||i>Xr*1024))this.writePool=new wn(this.workerCount(),this.wide?{wide:!0}:void 0);if(this.stats.entries++,this.onEntry?.(r),this.stats.files++,this.state=r.size>0?"data":"padding",r.size===0)return this.endFileData()}else return this.state="padding",this.handleEntry(r)}async write(e){if(this.firstError)throw this.firstError;if(this.state==="done")return;this.signal?.throwIfAborted();try{let t=Buffer.isBuffer(e)?e:Buffer.from(e.buffer,e.byteOffset,e.byteLength),n=0;if(this.remainder.length>0){let r=B-this.remainder.length;if(t.length<r){this.remainder=Buffer.concat([this.remainder,t]);return}let i=Buffer.concat([this.remainder,t.subarray(0,r)]);if(this.remainder=Buffer.alloc(0),n=r,this.parsedBytes+=B,fn(i)){this.state="done";return}if(this.inlineJobs.length>0)this.flushInline();let s=this.beginEntryFromHeader(i,t.length-n);if(s)await s}while(n<t.length){if(this.firstError)throw this.firstError;switch(this.state){case"header":{if(t.length-n<B){this.remainder=Buffer.from(t.subarray(n)),n=t.length;break}let i=!this.onEntry&&this.inlineEligible()&&this.inlineNativeReady();if(this.fastTar&&!this.onEntry&&!this.pendingPax&&(i||this.writePool?.available)&&t[n+156]===48&&!t[n+345]){let o=he(t,n+124,12),c=n+B+Math.ceil(o/B)*B,l=i&&o<=Bt;if(o>=0&&o<=this.syncLimit&&c<=t.length&&(l||this.writePool?.available)){let d=t.indexOf(0,n),h=t.toString("utf8",n,d<0?n+100:Math.min(n+100,d)),m=this.resolveEntryTarget(h);this.ensureParentSync(m);let f=he(t,n+100,8)&4095||420,y=he(t,n+136,12),b=t.subarray(n+B,n+B+o);if(this.stats.entries++,this.stats.files++,this.stats.fileBytes+=o,this.parsedBytes+=B,this.pendingFiles++,n=c,l){this.enqueueInline({path:m,chunks:[b],size:o,mode:f&~this.umask,mtime:y});break}let w=this.writePool.enqueue({path:m,chunks:[b],size:o,mode:f&~this.umask,mtime:y},this.workerDone);if(w)await w.catch(this.workerDone);break}}let s=t.subarray(n,n+B);if(n+=B,this.parsedBytes+=B,fn(s)){this.state="done";break}if(this.inlineJobs.length>0)this.flushInline();let a=this.beginEntryFromHeader(s,t.length-n);if(a)await a;break}case"meta":{let r=this.meta.remaining;this.consumeMeta(t.subarray(n));let i=r-(this.meta?.remaining??0);if(n+=i,i===0&&this.state==="meta")n=t.length;break}case"data":{let r=t.length-n,i=Math.min(r,this.remainingData);if(i>0){if(this.currentFile){let s=this.writeData(t.subarray(n,n+i));if(s)await s;this.stats.fileBytes+=i}this.remainingData-=i,this.fileWritten+=i,n+=i}if(this.bufferedBytes>this.maxBuffered)await this.throttle();if(this.remainingData===0){if(this.state=this.remainingPadding>0?"padding":"header",this.state==="header"){let s=this.endFileData();if(s)await s}}break}case"padding":{let r=Math.min(t.length-n,this.remainingPadding);if(n+=r,this.remainingPadding-=r,this.remainingPadding===0){if(this.state="header",this.currentFile){let i=this.endFileData();if(i)await i}}break}case"done":n=t.length;break}}if(this.remainder.length>0);}catch(t){throw await this.closeCurrentAndWait().catch(()=>{return}),t}}async closeCurrentAndWait(){if(this.flushInline(),this.currentFile)await this.endFileData();while(this.pendingFiles>0)await new Promise((e)=>this.drainWaiters.push(e));await this.writePool?.close()}async finish(){let e=this.remainder.length>0&&this.state!=="done",t=this.state==="data"&&this.remainingData>0,n=this.state==="padding"&&this.remainingPadding>0,r=this.state==="meta"&&this.meta&&this.meta.remaining>0;if(e||t||n||r){if(await this.closeCurrentAndWait(),e)throw new F(`Truncated tar header (${this.remainder.length} trailing bytes)`);if(t)throw new F(`Truncated tar data (${this.remainingData} bytes missing)`);if(n)throw new F(`Truncated tar padding (${this.remainingPadding} bytes missing)`);throw new F(`Truncated tar metadata (${this.meta?.remaining??0} bytes missing)`)}let i=performance.now();await this.closeCurrentAndWait(),this.finishWriterWaitMs=performance.now()-i;let s=performance.now();await this.resolveHardlinks(),this.finishHardlinkMs=performance.now()-s;let a=performance.now();if(this.applyDirectoryMetadata(),this.finishDirMetaMs=performance.now()-a,fe())u("finishWriterWaitMs",this.finishWriterWaitMs),u("finishHardlinkMs",this.finishHardlinkMs),u("finishDirMetaMs",this.finishDirMetaMs),u("hardlinkSourceMs",this.hardlinkSourceMs),u("hardlinkSafetyMs",this.hardlinkSafetyMs),u("hardlinkTargetPrepMs",this.hardlinkTargetPrepMs),u("hardlinkLinkMs",this.hardlinkLinkMs),u("hardlinkCount",this.pendingHardlinks.length),u("hardlinkConcurrency",this.hardlinkConcurrency);if(this.firstError)throw this.firstError;return this.stats}async checkHardlinkSource(e){let t=performance.now();for(let a of[...this.blockedSymlinks,...this.symlinkParents])if(le(e,a))throw new F(`Hardlink target is below an archive symlink: ${e}`);let n;try{n=await vn(e)}catch(a){if(a.code==="ENOENT")return this.hardlinkSafetyMs+=performance.now()-t,{status:"missing"};throw a}if(!(await this.canonicalRoots()).some((a)=>le(n,a)))throw new F(`Hardlink target escapes allowed roots: ${e}`);this.hardlinkSafetyMs+=performance.now()-t;let i=performance.now(),s;try{s=await qe(e,{bigint:!0})}catch(a){if(a.code==="ENOENT")return this.hardlinkSourceMs+=performance.now()-i,{status:"missing"};throw a}if(s.isSymbolicLink()||!s.isFile())throw new F(`Hardlink source is not a regular file: ${e}`);return this.hardlinkSourceMs+=performance.now()-i,{status:"ok",dev:s.dev,ino:s.ino}}hardlinkPathsConflict(e,t){return e===t||le(e,t)||le(t,e)}hardlinksConflict(e,t){return this.hardlinkPathsConflict(e.target,t.target)||this.hardlinkPathsConflict(e.target,t.linkTarget)||this.hardlinkPathsConflict(t.target,e.linkTarget)}async resolveOneHardlink(e){try{let t=await this.checkHardlinkSource(e.linkTarget);if(t.status==="missing")return{status:"missing"};let n=performance.now();await this.ensureDir(U.dirname(e.target));try{let s=await qe(e.target);if(s.isDirectory()&&!s.isSymbolicLink())throw new F(`Cannot replace directory with hardlink: ${e.target}`);await ut(e.target),this.invalidateDirectoryState(e.target)}catch(s){if(s.code!=="ENOENT")throw s}this.hardlinkTargetPrepMs+=performance.now()-n;let r=performance.now();await ya(e.linkTarget,e.target);let i;try{i=await qe(e.target,{bigint:!0})}catch(s){throw await ut(e.target).catch(()=>{return}),s}if(i.isSymbolicLink()||!i.isFile()||i.dev!==t.dev||i.ino!==t.ino)throw await ut(e.target).catch(()=>{return}),new F(`Hardlink source changed while linking: ${e.linkTarget}`);return this.hardlinkLinkMs+=performance.now()-r,{status:"linked"}}catch(t){if(t.code==="ENOENT")return{status:"missing"};return{status:"error",error:t}}}async resolveHardlinks(){let e=this.pendingHardlinks,t=!0;while(e.length>0&&t){t=!1;let n=Array(e.length),r=[],i=0,s=-1,a,o=(l,d)=>{let h={index:l,item:d,promise:Promise.resolve()};h.promise=this.resolveOneHardlink(d).then((m)=>{if(n[l]=m,m.status==="error"){if(s<0||l<s)s=l,a=m.error}let f=r.indexOf(h);if(f>=0)r.splice(f,1)}),r.push(h)};try{while(i<e.length||r.length>0){while(i<e.length&&r.length<this.hardlinkConcurrency&&s<0){let l=e[i];if(r.some((d)=>this.hardlinksConflict(d.item,l)))break;o(i,l),i++}if(r.length===0)break;await Promise.race(r.map((l)=>l.promise))}}finally{if(r.length>0)await Promise.all(r.map((l)=>l.promise))}if(a)throw a;let c=[];for(let l=0;l<e.length;l++){let d=n[l];if(!d||d.status==="missing")c.push(e[l]);else if(d.status==="linked")t=!0}e=c}if(e.length>0){if(this.onDeferredHardlink){for(let n of e)this.onDeferredHardlink(n.target,n.linkTarget);return}throw new F(`Unresolved hardlink targets: ${e.map((n)=>n.target).join(", ")}`)}}applyDirectoryMetadata(){let e=[...this.dirMeta].sort((t,n)=>n[0].length-t[0].length);for(let[t,n]of e)try{let r=(n.mode||493)&~this.umask,i=new Date(n.mtime*1e3),s=bn(t);if(s.isSymbolicLink())continue;if(U.sep!=="/"||!s.isDirectory()){if(U.sep!=="/"){fa(t,r),pa(t,i,i);continue}throw new F(`Expected a directory at ${t}`)}let a=Pt(t,Se.O_RDONLY|(Se.O_DIRECTORY??0)|Cn);try{Kr(a,r),Gr(a,i,i)}finally{Vr(a)}}catch(r){if(r.code!=="ENOENT")throw r}}}ge();import{constants as xn}from"node:fs";import{readdir as Oa,realpath as Pa,stat as Zr}from"node:fs/promises";import*as Ln from"node:os";import*as q from"node:path";var Fa=/[*?[]/;function Je(){let e=process.env.GITHUB_WORKSPACE;return e?q.resolve(e):process.cwd()}function Ba(e){if(e==="~")return Ln.homedir();if(e.startsWith("~/")||e.startsWith("~\\"))return q.join(Ln.homedir(),e.slice(2));return e}function Qr(e){let t=e.trim();if(!t)return t;t=Ba(t);let n=t.split(/[\\/]+/);for(let r=0;r<n.length;r++){if(n[r]==="..")throw new ce(`Invalid pattern '${e}'. Relative pathing '.' and '..' is not allowed.`);if(n[r]==="."&&r!==0)throw new ce(`Invalid pattern '${e}'. Relative pathing '.' and '..' is not allowed.`)}return t}function ei(e){let t=e.trim(),n=!1;while(t.startsWith("!"))n=!n,t=t.slice(1).trim();return{negate:n,value:t}}function ti(e,t){return q.isAbsolute(e)?q.normalize(e):q.resolve(t,e)}function ni(e){return Fa.test(e)}function Da(e,t){let n=ti(Qr(e),t),r=q.parse(n),s=n.slice(r.root.length).split(q.sep).filter(Boolean),a=[];for(let o of s){if(ni(o))break;a.push(o)}return a.length>0?q.join(r.root,...a):r.root}function Tn(e,t=Je()){let n=new Set([q.resolve(t)]);for(let r of e){let{negate:i,value:s}=ei(r);if(i||!s||s.startsWith("#"))continue;try{n.add(q.resolve(Da(s,t)))}catch{}}return[...n]}function Ia(e){let t=e.replace(/\\/g,"/"),n="";for(let r=0;r<t.length;r++){let i=t[r];if(i==="*")if(t[r+1]==="*")if(r++,t[r+1]==="/")r++,n+="(?:.*/)?";else n+=".*";else n+="[^/]*";else if(i==="?")n+="[^/]";else if(i==="["){let s=r+1;if(t[s]==="!"||t[s]==="^")s++;if(t[s]==="]")s++;while(s<t.length&&t[s]!=="]")s++;if(s>=t.length)n+="\\[";else{let a=t.slice(r+1,s);if(a.startsWith("!"))a=`^${a.slice(1)}`;n+=`[${a}]`,r=s}}else if("\\^$+.|(){}".includes(i))n+=`\\${i}`;else n+=i}return new RegExp(`^${n}$`)}function ri(e,t){let n=e.replace(/\\/g,"/"),r=t.replace(/\\/g,"/"),i=globalThis.Bun;if(i?.Glob)try{return new i.Glob(n).match(r)}catch{}return Ia(n).test(r)}async function Ua(e,t){let n=globalThis.Bun;if(!n?.Glob)return Wa(e,t);let r=[],i=new n.Glob(e);for await(let s of i.scan({cwd:t,dot:!0,onlyFiles:!1,followSymlinks:!1,absolute:!1}))r.push(s);return r}async function ii(e,t,n,r,i){i?.throwIfAborted();let s;try{s=await Pa(e)}catch{s=e}if(r.has(s))return;r.add(s);let a;try{a=await Oa(e,{withFileTypes:!0})}catch{return}for(let o of a){let c=q.join(e,o.name),l=q.relative(e,c).split(q.sep).join("/");if(ri(t,l))n.push(c);if(o.isDirectory())await ii(c,t,n,r,i)}}async function Wa(e,t){let n=[];return await ii(t,e.split(q.sep).join("/"),n,new Set),n}async function An(e){try{return await Zr(e),!0}catch{return!1}}async function si(e,t=Je(),n){let r=[],i=[];for(let c of e){if(!c)continue;let l=c.trim();if(!l||l.startsWith("#"))continue;let{negate:d,value:h}=ei(l);if(!h)continue;let m=Qr(h),f=ti(m,t);if(d)i.push(f);else r.push(f)}let s=new Set;for(let c of r){n?.throwIfAborted();let l=q.parse(c),h=c.slice(l.root.length).split(q.sep).filter(Boolean),m=0;for(let p of h){if(ni(p))break;m++}let f=m>0?q.join(l.root,...h.slice(0,m)):l.root;if(m===h.length){if(await An(f))s.add(f);continue}let y=h.slice(m).join("/")||"**",b;try{b=await Zr(f)}catch{continue}if(!b.isDirectory())continue;let w=await Ua(y,f);for(let p of w){let g=q.resolve(f,p);if(await An(g))s.add(g)}if(/(^|\/)\*\*$/.test(y)&&await An(f))s.add(f)}let a=[];for(let c of[...s].sort()){let l=!1;for(let d of i)if(ri(d,c)){l=!0;break}if(!l)a.push(c)}let o=a.map((c)=>{let l=q.relative(t,c);return l===""?".":l.split(q.sep).join("/")});return{roots:a,names:o,workspace:t}}var qd=xn.S_IXUSR|xn.S_IXGRP|xn.S_IXOTH;pe();ae();Ve();Nt();zt();import{createReadStream as _i,createWriteStream as _o,mkdtempSync as xo,rmSync as xi,statSync as Ht}from"node:fs";import{pipeline as Ao}from"node:stream/promises";import{spawn as Lo}from"node:child_process";import*as Fe from"node:path";import{tmpdir as To}from"node:os";function Mo(){return{entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0}}function Ro(e){let t=Buffer.allocUnsafe(8+e.byteLength);return t.writeUInt32LE(407710288,0),t.writeUInt32LE(e.byteLength,4),Buffer.from(e).copy(t,8),t}function Ze(e){return Ro(Buffer.from(JSON.stringify(e),"utf8"))}var $t=new Uint8Array([81,42,77,24,0,0,0,0]);function In(e){return e.byteLength>=4&&e[0]===80&&e[1]===42&&e[2]===77&&e[3]===24}function Li(e){return In(e)||e.byteLength>=4&&e[0]===81&&e[1]===42&&e[2]===77&&e[3]===24}async function Ai(e,t){async function*n(){yield*e}let r=[];for await(let i of Oe(n(),t))r.push(Buffer.from(i));return Buffer.concat(r)}function No(e,t){let n=je(t.root,e.workspace);return{name:n.endsWith("/")?n:`${n}/`,mode:t.rootStat.mode&4095,uid:t.rootStat.uid,gid:t.rootStat.gid,size:0,mtime:Ce(t.rootStat),type:"dir",linkname:"",uname:"",gname:"",devmajor:0,devminor:0}}function Oo(e){let t=Ge(e,{paxPrefix:Fe.basename(e.name)||"entry"});return[...t.preamble,t.header]}function Ti(e,t,n){if(t==="gzip")return;let r=n===void 0?gt(e):n;if(!r)return;return Po(e,r)}async function*Po(e,t){let n=No(e,t),r=xo(Fe.join(To(),"fast-cache-frame-")),i=process.env.FAST_CACHE_FRAGMENT_SCRIPT||"",s=i?[i,"--write-fragment"]:["--write-fragment"],a=t.groups.map((N,I)=>({index:I,group:N,output:Fe.join(r,`${I}.zst`),sidecar:Fe.join(r,`${I}.json`),stderr:[],settledBytes:0,readBytes:0,removed:!1,started:!1})),o=Mo(),c=[],l=0,d=0,h=0,m=4194304,f=0,y=0,b=0,w=0,p=0,g=0,_=0,C=0,O=0,M=[];function R(){if(!fe())return;let N=0;for(let I of a){if(I.removed)continue;try{N+=Ht(I.output).size}catch{}}if(w++,N<=b)return;b=N;try{let I=process.memoryUsage();p=I.heapUsed,g=I.arrayBuffers,_=I.external,C=I.rss}catch{}}let W=Math.max(1,Math.min(a.length,parseInt(process.env.FAST_CACHE_FRAGMENT_CONCURRENCY??"0",10)||a.length)),V=0,Y=0,H=0,G=!1;function X(){while(!G&&H<a.length&&V<W){let N=a[H++];if(N.started=!0,V++,V>Y)Y=V;let I=Lo(process.execPath,[...s,N.output,e.workspace,...N.group],{env:{...process.env,FAST_CACHE_FRAGMENT_COMPRESSION:"zstd",FAST_CACHE_ZSTD_WORKERS:"0",FAST_CACHE_DEFERRED_HARDLINKS:N.sidecar},stdio:["ignore","ignore","pipe"]});N.child=I,I.stderr?.on("data",(z)=>N.stderr.push(z));let se=new Promise((z,P)=>{I.on("error",P),I.on("exit",(E)=>z(E??1))});N.exited=se,se.then((z)=>{if(V--,z!==0)G=!0;else{try{N.settledBytes=Ht(N.output).size}catch{N.settledBytes=0}if(f+=N.settledBytes,M.push(N.settledBytes),d+=N.settledBytes,d>h)h=d;R()}X()}).catch(()=>{V--,G=!0,X()})}}X();try{yield Ze({t:"FCA",v:1});let I=await Ai(Oo(n),"zstd-without-long");yield Ze({t:"f",k:"root",n:I.byteLength}),yield I;for(let E of a){X();let k=E.exited;if(!k)throw Error(`Save fragment ${E.index} was never started`);let S=await k;if(S!==0)throw Error(`Save fragment failed (${S}): ${Buffer.concat(E.stderr).toString("utf8").slice(-2e3)}`);let D=Dn(E.sidecar);Wt(o,D.stats),l+=(D.cpuUserMs??0)+(D.cpuSystemMs??0);for(let A of D.linkedPaths)c.push(A);d-=E.settledBytes,E.settledBytes=0;let v=Ht(E.output).size;yield Ze({t:"f",k:"fragment",n:v}),R();let x=_i(E.output),L=0;for await(let A of x){if(y+=A.byteLength,E.readBytes+=A.byteLength,A.byteLength>O)O=A.byteLength;if(L+=A.byteLength,L>=m)L=0,R();yield A}E.removed=!0,xi(E.output,{force:!0}),R()}if(c.length){let E=Bn(e,c,o),k=Fe.join(r,"linked.zst");await Ao(Oe(E,"zstd-without-long"),_o(k)),yield Ze({t:"f",k:"links",n:Ht(k).size}),yield*_i(k)}let z=await Ai([Ye],"zstd-without-long");yield Ze({t:"f",k:"tail",n:z.byteLength}),yield z,o.entries++,o.directories+=1,ne("archive.uncompressed",o.uncompressedBytes),e.onFileBytes?.(o.uncompressedBytes),yield Ze({t:"end"}),u("parallelFragments",t.groups.length),u("frameEstimatedBytes",t.estimatedBytes),u("frameConcurrencyLimit",W),u("frameConcurrencyMax",Y),u("deferredHardlinks",o.hardlinks),u("framedArchive",!0),u("frameWorkerCpuMs",l),u("frameOrderWaitMaxBytes",h),u("frameSpoolWrittenBytes",f),u("frameSpoolReadBytes",y),u("frameSpoolMaxBytes",b),u("frameSpoolSamples",w),u("frameSpoolMaxHeapUsedBytes",p),u("frameSpoolMaxArrayBuffersBytes",g),u("frameSpoolMaxExternalBytes",_),u("frameSpoolMaxRssBytes",C),u("frameSpoolMaxReadChunkBytes",O),u("frameSpoolFragmentBytes",M),e.onStats?.(o)}finally{for(let N of a)if(N.child&&N.child.exitCode===null)N.child.kill("SIGKILL");xi(r,{recursive:!0,force:!0})}}ae();Ve();class Mi{buffer=Buffer.alloc(0);iterator;constructor(e,t){this.iterator=async function*(){if(e.byteLength>0)yield e;yield*t}()[Symbol.asyncIterator]()}async read(e){while(this.buffer.byteLength<e){let n=await this.iterator.next();if(n.done)throw Error(`Framed archive ended ${e-this.buffer.byteLength} bytes early`);this.buffer=Buffer.concat([this.buffer,Buffer.from(n.value)])}let t=this.buffer.subarray(0,e);return this.buffer=this.buffer.subarray(e),t}async*take(e){let t=e;while(t>0){if(this.buffer.byteLength===0){let r=await this.iterator.next();if(r.done)throw Error(`Framed archive ended ${t} bytes early`);this.buffer=Buffer.from(r.value)}let n=Math.min(t,this.buffer.byteLength);yield this.buffer.subarray(0,n),this.buffer=this.buffer.subarray(n),t-=n}}async drain(){this.buffer=Buffer.alloc(0);while(!(await this.iterator.next()).done);}}async function Fo(e){let t=await e.read(8),n=t.readUInt32LE(0);if(n<407710288||n>407710303)throw Error(`Expected a skippable frame, got magic 0x${n.toString(16)}`);let r=t.readUInt32LE(4);if(r>16777216)throw Error(`Framed archive metadata is too large: ${r} bytes`);let i=await e.read(r);return JSON.parse(i.toString("utf8"))}async function Bo(e,t){let n=Tt("zstd");if(!n)throw Error("Frame is not zstd compressed");let r=(async()=>{for await(let i of n)ne("decompressed",i.byteLength),await t.write(i)})();r.catch((i)=>n.destroy(i));try{for await(let i of e)if(!n.write(i))await $e(n);n.end(),await r}catch(i){throw n.destroy(i),await r.catch(()=>{return}),i}}async function Ri(e,t,n){let r=new Mi(e,t);while(!0){let i=await Fo(r);if(i.t==="f"){if(typeof i.n!=="number"||i.n<0)throw Error("Framed archive has an invalid frame length");await Bo(r.take(i.n),n);continue}if(i.t==="FCA")continue;await r.drain();return}}pe();import{createHash as Do}from"node:crypto";import{accessSync as Io,constants as Uo,statSync as Wo}from"node:fs";import*as Ni from"node:path";function zo(e){let t=globalThis.Bun?.CryptoHasher;if(t)try{return new t("sha256").update(e).digest("hex")}catch{}return Do("sha256").update(e).digest("hex")}function Qe(e,t,n=!1,r=process.platform){let i=e.slice();if(t)i.push(t);if(r==="win32"&&!n)i.push("windows-only");return i.push(kr),zo(i.join("|"))}function Ho(e){let t=process.env.PATH??"",n=process.platform==="win32"?";":":",r=process.platform==="win32"?(process.env.PATHEXT??".EXE;.CMD;.BAT;.COM").split(";"):[""];for(let i of t.split(n)){if(!i)continue;for(let s of r){let a=Ni.join(i,`${e}${s}`);try{if(!Wo(a).isFile())continue;if(process.platform!=="win32")Io(a,Uo.X_OK);return a}catch{}}}return}function Vt(){let e=(process.env.FAST_CACHE_COMPRESSION??"").trim().toLowerCase();if(e==="gzip")return"gzip";if(e==="zstd"||e==="zstd-without-long")return"zstd-without-long";let t=globalThis.Bun?.which;if(typeof t==="function")try{if(t("zstd"))return"zstd-without-long";return"gzip"}catch{}return Ho("zstd")?"zstd-without-long":"gzip"}pe();ge();Ee();Ee();pe();ge();ae();ae();import*as Gt from"node:https";import*as Bi from"node:tls";var $o=[8,0,3,6,19,31,12,4,11,14,5,32,2,10,7,13,15,30,1,18,9,16,17],Un=$o.map((e)=>`productionresultssa${e}.blob.core.windows.net`),Oi=0,Vo=50,Ko=120,Go=3e3,Yo=3e4;function Pi(){let e=process.env.FAST_CACHE_PRECONNECT_COUNT,t=e===void 0?Oi:Number(e);if(!Number.isFinite(t))return Un.slice(0,Oi);return Un.slice(0,Math.max(0,Math.min(Un.length,Math.floor(t))))}function Di(){let e=Number(process.env.FAST_CACHE_PRECONNECT_WAIT_MS);return Number.isFinite(e)&&e>=0?e:Ko}var ke=!1,Wn=0,et=0,ye,Te,tt,Kt=[],yt=0,Fi=0;function qo(){if(process.platform==="win32")return!0;if(process.env.FAST_CACHE_PRECONNECT==="0")return!0;for(let e of["HTTPS_PROXY","https_proxy","HTTP_PROXY","http_proxy","ALL_PROXY","all_proxy"])if(process.env[e])return!0;if(typeof Bun>"u"||typeof Bun.connect!=="function")return!0;return!1}function Jo(){let e=Number(process.env.FAST_CACHE_PRECONNECT_THRESHOLD_MS);return Number.isFinite(e)&&e>=0?e:Vo}function Xo(e,t){let n=performance.now();return new Promise((r,i)=>{let s=!1,a=setTimeout(()=>{if(s)return;s=!0,i(Error("TCP probe timed out"))},3e3);a.unref?.();let o=Bun.connect;o({hostname:e,port:t,socket:{open(c){if(s)return;s=!0,clearTimeout(a);let l=performance.now()-n;try{if(typeof c.end==="function")c.end();else c.terminate?.()}catch{}r(l)},data(){},close(){},error(){}}}).catch((c)=>{if(s)return;s=!0,clearTimeout(a),i(c)})})}function wt(e){if(e.timer)clearTimeout(e.timer),e.timer=void 0;try{e.socket.destroy()}catch{}}function zn(){if(tt)clearTimeout(tt),tt=void 0;Kt=[]}function jo(e,t,n){let r=Bi.connect({host:e,port:443,servername:e,rejectUnauthorized:!0,ALPNProtocols:["http/1.1"]}),i={host:e,socket:r,ready:Promise.resolve()};i.ready=new Promise((s,a)=>{i.timer=setTimeout(()=>{if(i.readyMs!==void 0||i.error)return;i.error="preconnect timed out",wt(i),a(Error(i.error))},Go),i.timer.unref?.(),r.once("secureConnect",()=>{if(i.error)return;if(i.timer)clearTimeout(i.timer),i.timer=void 0;i.readyMs=performance.now()-n,s()}),r.once("error",(o)=>{if(i.error)return;if(i.timer)clearTimeout(i.timer),i.timer=void 0;i.error=String(o),a(o)})}),i.ready.catch(()=>{return}),r.on("error",()=>{return}),t.set(e,i),yt++,u("uploadPreconnectLaunched",yt)}function Zo(e){let t=new Map,n=performance.now();Fi=e.length,yt=0,Kt=e.slice(),u("uploadPreconnectPlanned",Fi),u("uploadPreconnectLaunched",0);let r=Number(process.env.FAST_CACHE_PRECONNECT_BATCH),i=Number.isFinite(r)&&r>=1?Math.floor(r):4,s=Number(process.env.FAST_CACHE_PRECONNECT_STAGGER_MS),a=Number.isFinite(s)&&s>=0?Math.floor(s):10,o=()=>{tt=void 0;let c=Kt.splice(0,i);for(let l of c)jo(l,t,n);if(Kt.length>0)tt=setTimeout(o,a),tt.unref?.()};return o(),t}function Ii(){if(ke||qo())return;if(!process.env.ACTIONS_CACHE_SERVICE_V2)return;if(Pi().length===0)return;let e=process.env.ACTIONS_RESULTS_URL;if(!e)return;let t;try{t=new URL(e)}catch{return}if(t.protocol!=="https:"||t.port)return;ke=!0,Wn=performance.now();let n=++et,r=Jo(),i=!1,s=!1,a=()=>{if(i)return;i=!0;let d=Pi();if(u("uploadPreconnectCandidateDelayMs",Math.round((performance.now()-Wn)*10)/10),d.length===0){u("uploadPreconnectCandidates",0),u("uploadPreconnectPlanned",0),ke=!1;return}ye=Zo(d),u("uploadPreconnectCandidates",ye.size)},o=!1,c=()=>{if(n!==et||!ke||s)return;if(!o){o=!0,setTimeout(c,0).unref?.();return}a()},l=setTimeout(c,r);l.unref?.(),Xo(t.hostname,443).then((d)=>{if(s=!0,clearTimeout(l),n!==et||!ke)return;if(u("uploadPreconnectProbeMs",Math.round(d*10)/10),d>r)a();else{if(ye){zn();for(let h of ye.values())wt(h);ye=void 0}ke=!1}},()=>{if(s=!0,clearTimeout(l),n!==et)return;if(!ye)ke=!1})}function Ui(e){if(Te)Te.release();zn();let t=ye;if(ye=void 0,et++,!t){ke=!1;return}let n=e.toLowerCase(),r=t.get(n);u("uploadPreconnectHost",n),u("uploadPreconnectCandidates",yt),u("uploadPreconnectLaunchedAtClaim",yt),u("uploadPreconnectClaimed",r!==void 0),u("uploadPreconnectClaimMs",Math.round((performance.now()-Wn)*10)/10),u("uploadPreconnectReadyMs",r?.readyMs===void 0?null:Math.round(r.readyMs*10)/10);for(let a of t.values())if(a!==r)wt(a);if(ke=!1,!r)return;let i=!1,s={host:n,socket:r.socket,ready:r.ready,isReady:()=>r.readyMs!==void 0&&!r.error,isUsable:()=>!r.error&&!r.socket.destroyed,release:()=>{if(i)return;if(i=!0,wt(r),Te===s)Te=void 0}};return Te=s,s}function Wi(){if(et++,ke=!1,zn(),ye){for(let e of ye.values())wt(e);ye=void 0}if(Te)Te.release(),Te=void 0}class zi extends Gt.Agent{socket;constructor(e){super({keepAlive:!1,maxSockets:1}),this.socket=e}createConnection(e,t){let n=this.socket;if(this.socket=void 0,n)return n;return super.createConnection(e,t)}}function Hi(e,t,n,r,i){let s=new URL(e);if(s.protocol!=="https:")return Promise.reject(Error("preconnected upload requires https"));let a=Number(process.env.FAST_CACHE_SOCKET_TIMEOUT_MS),o=Number.isFinite(a)&&a>0?a:Yo,c=new zi(r.socket),l=Buffer.isBuffer(t)?t:Buffer.from(t.buffer,t.byteOffset,t.byteLength);return new Promise((d,h)=>{let m=!1,f=(w,p)=>{if(m)return;if(m=!0,i?.removeEventListener("abort",b),w)h(w);else d(p)},y=Gt.request({protocol:"https:",hostname:s.hostname,port:s.port||443,path:`${s.pathname}${s.search}`,method:"PUT",agent:c,signal:i,headers:{...n,"Content-Length":String(l.byteLength)}},(w)=>{let p=[],g=0;w.on("data",(_)=>{if(g>=65536)return;let C=Buffer.from(_),O=Math.min(C.byteLength,65536-g);p.push(C.subarray(0,O)),g+=O}),w.on("error",(_)=>f(_)),w.on("aborted",()=>f(Error("upload response aborted"))),w.on("end",()=>{if(w.complete===!1){f(Error("upload response incomplete"));return}f(null,{status:w.statusCode??0,statusText:w.statusMessage??"",body:Buffer.concat(p).toString("utf8")})})});function b(){y.destroy(Error("upload aborted"))}if(i?.aborted)b();else i?.addEventListener("abort",b,{once:!0});y.setTimeout(o,()=>{y.destroy(Error("upload timed out"))}),y.on("error",(w)=>f(w)),y.end(l)}).finally(()=>{c.destroy(),r.release()})}function rt(e){return new Promise((t)=>setTimeout(t,e))}function Vi(e){if(process.platform==="win32"||process.env.FAST_CACHE_PRECONNECT==="0")return;let t=globalThis.fetch;if(!t||typeof t.preconnect!=="function")return;try{let n=t.preconnect(e);if(n&&typeof n.catch==="function")n.catch(()=>{return})}catch{}}function nt(e){return e===429||e===502||e===503||e===504||e>=500}var me={requests:0,retries:0,status429:0,status503:0};function Hn(e,t){if(me.requests++,e===429)me.status429++;if(e===503)me.status503++;if(t)me.retries++}function Ki(e,t){return`${e.endsWith("/")?e:`${e}/`}${t}`}async function it(e,t,n={}){let r=n.attempts??Sr,i=n.delayMs??Cr,s;for(let a=1;a<=r;a++){let o=new Headers(t.headers);if(o.set("User-Agent",He),n.token)o.set("Authorization",`Bearer ${n.token}`);for(let[c,l]of Object.entries(n.headers??{}))o.set(c,l);try{let c=await fetch(e,{...t,headers:o,signal:n.signal});Hn(c.status,!c.ok&&a<r&&nt(c.status));let l=await c.text(),d;try{d=l?JSON.parse(l):{}}catch{d={}}if(c.ok)return{status:c.status,headers:c.headers,body:d,text:l};let h=d.message??d.msg??l??`Cache service responded with ${c.status}`;if(a<r&&nt(c.status)){Q(`HTTP ${c.status} from ${e}; retrying in ${i} ms`),await rt(i),s=new j(h,c.status);continue}throw new j(h,c.status)}catch(c){if(c instanceof j&&!nt(c.statusCode??0))throw c;if(s=c,a<r){Q(`Request to ${e} failed: ${c.message}; retrying`),await rt(i);continue}throw c}}throw s instanceof Error?s:Error(String(s))}function Qo(e,t,n,r){return{async*[Symbol.asyncIterator](){let i=!1;try{while(!0){let s,a=new Promise((l,d)=>{s=setTimeout(()=>{n.abort(),d(Error(`Download made no progress for ${t} ms`))},t)}),o;try{o=await Promise.race([e.next(),a])}finally{if(s)clearTimeout(s)}if(o.done){i=!0;return}let c=o.value instanceof Uint8Array?o.value:new Uint8Array(o.value);if(c.byteLength===0)continue;r(c),yield c}}finally{if(!i){n.abort();try{await e.return?.()}catch{}}}}}}async function bt(e,t,n,r={}){let i=t.headers.get("content-length"),s=i?parseInt(i,10):void 0,a=t.body;if(!a)throw new j("Download response has no body",t.status);let o=a[Symbol.asyncIterator](),c=r.idleTimeoutMs??3e4,l=r.onChunk??(()=>{return}),d=0,h=new Uint8Array(0);while(h.byteLength<4){let f,y=new Promise((p,g)=>{f=setTimeout(()=>{n.abort(),g(Error(`Download made no progress for ${c} ms`))},c)}),b;try{b=await Promise.race([o.next(),y])}finally{if(f)clearTimeout(f)}if(b.done)break;let w=b.value instanceof Uint8Array?b.value:new Uint8Array(b.value);if(w.byteLength===0)continue;d+=w.byteLength,l(w),h=h.byteLength?Buffer.concat([h,w]):w}let m=Qo(o,c,n,(f)=>{d+=f.byteLength,l(f)});return{status:t.status,contentLength:s,first:h,rest:m,bytesRead:()=>d,url:e}}async function Yt(e,t={}){let n=new AbortController,r=()=>n.abort();t.signal?.addEventListener("abort",r,{once:!0});let i=new Headers(t.headers);i.set("User-Agent",He);let s;try{s=await fetch(e,{method:"GET",headers:i,redirect:"follow",signal:n.signal})}catch(a){throw t.signal?.removeEventListener("abort",r),a}if(!s.ok){let a=await s.text().catch(()=>"");throw t.signal?.removeEventListener("abort",r),new j(a||`Download failed with ${s.status}`,s.status)}return bt(e,s,n,{idleTimeoutMs:t.idleTimeoutMs,onChunk:(a)=>ne("download",a.byteLength)})}function ec(e){let t=0;for(let n of e)t+=n.byteLength;return t}function tc(e,t){let n=e.slice(),r=0;return new ReadableStream({pull(i){while(r<n.length){let s=n[r++];if(s.byteLength>0){i.enqueue(s);return}}if(t)t.settled=!0;i.close()},cancel(){if(t)t.settled=!0}})}function Gi(e,t,n){if(t===0){if(n)n.settled=!0;return{body:new Uint8Array(0)}}return{body:tc(e,n),duplex:"half"}}class Yi{blockSize;capacity;free=[];allocated=0;constructor(e,t){this.blockSize=e;this.capacity=t}acquire(){let e=this.free.pop();if(e)return e;if(this.allocated>=this.capacity)throw Error(`Upload buffer pool exhausted (${this.capacity} blocks of ${this.blockSize} bytes)`);return this.allocated++,Buffer.allocUnsafe(this.blockSize)}release(e){this.free.push(e)}stats(){return{capacity:this.capacity,allocated:this.allocated,free:this.free.length}}}class $n{blockSize;parts=[];used=0;pooled;mode;pool;copiedBytes=0;ownedBytes=0;compactedBytes=0;quarantined=0;constructor(e,t){this.blockSize=e;this.pool=new Yi(e,t+1)}get pending(){return this.used}append(e,t,n,r){if(this.used===0&&this.mode===void 0)this.mode=r?"owned":"pooled";let i=e.subarray(t,t+n);if(this.mode==="owned"){if(r)if(e.buffer.byteLength>n*2)i=Buffer.from(i),this.compactedBytes+=n;else this.ownedBytes+=n;else i=Buffer.from(i),this.copiedBytes+=n;this.parts.push(i)}else{let s=this.pooled;if(!s)s=this.pool.acquire(),this.pooled=s;s.set(i,this.used),this.copiedBytes+=n}this.used+=n}take(){if(this.used===0)return;if(this.pooled)this.parts.push(this.pooled.subarray(0,this.used));let e={parts:this.parts,size:this.used,pooled:this.pooled};return this.parts=[],this.used=0,this.pooled=void 0,e}release(e,t=!0){if(e.parts.length=0,e.pooled){if(t)this.pool.release(e.pooled);else this.quarantined++;e.pooled=void 0}}stats(){let e=this.pool.stats();return{uploadBufferPoolCapacity:e.capacity,uploadBufferPoolAllocated:e.allocated,uploadBufferPoolQuarantined:this.quarantined,uploadSinkCopiedBytes:this.copiedBytes,uploadSinkOwnedBytes:this.ownedBytes,uploadSinkCompactedBytes:this.compactedBytes}}}function nc(e){let t=e.status===429||e.status===502||e.status===503||e.status===504||e.status>=500;if(Hn(e.status,t),e.status<200||e.status>=300)throw new j(e.body||`Upload failed with ${e.status}`,e.status)}function rc(e,t,n){if(e.isReady())return Promise.resolve(e.isUsable());if(!e.isUsable()||t<=0||n?.aborted)return Promise.resolve(!1);return new Promise((r)=>{let i=!1,s=(c)=>{if(i)return;i=!0,clearTimeout(o),n?.removeEventListener("abort",a),r(c)},a=()=>s(!1),o=setTimeout(()=>s(!1),t);o.unref?.(),n?.addEventListener("abort",a,{once:!0}),e.ready.then(()=>s(e.isUsable()),()=>s(!1))})}async function ic(e,t,n,r,i){let s=()=>{ne("upload",t.byteLength),r.onUploaded?.(t.byteLength)};if(!i.isUsable()){u("uploadPreconnectUsed","unusable"),i.release(),await Be(e,t,n,r);return}if(r.signal?.aborted){i.release(),await Be(e,t,n,r);return}let a=i.isReady(),o=performance.now(),c=await rc(i,Di(),r.signal);if(u("uploadPreconnectWaitMs",Math.round((performance.now()-o)*10)/10),!c){u("uploadPreconnectUsed","timeout"),i.release(),await Be(e,t,n,r);return}try{let l=await Hi(e,t,n,i,r.signal);nc(l),u("uploadPreconnectUsed",a?"ready":"waited"),s();return}catch(l){if(u("uploadPreconnectUsed","failed"),i.release(),r.signal?.aborted)throw l}await Be(e,t,n,r)}async function Be(e,t,n,r,i){let s=Array.isArray(t)?t:void 0,a=s?ec(s):t.byteLength,o=4,c;for(let l=1;l<=4;l++){let d=s&&a>0?{settled:!1}:void 0;try{let h={method:"PUT",headers:{...n,"Content-Length":String(a)},signal:r.signal};if(s){let y=Gi(s,a,d);if(h.body=y.body,y.duplex)h.duplex=y.duplex}else h.body=t;let m;try{m=await fetch(e,h)}finally{if(d&&!d.settled&&i)i.settled=!1}if(Hn(m.status,!m.ok&&l<4&&nt(m.status)),m.ok){ne("upload",a),r.onUploaded?.(a),await m.arrayBuffer().catch(()=>{return});return}let f=await m.text().catch(()=>"");if(l<4&&nt(m.status)){await rt(250*l),c=new j(f||`Upload failed with ${m.status}`,m.status);continue}throw new j(f||`Upload failed with ${m.status}`,m.status)}catch(h){if(c=h,r.signal?.aborted)throw h;if(l<4){await rt(250*l);continue}throw h}}throw c instanceof Error?c:Error(String(c))}function sc(e){return Buffer.from(e.toString(16).padStart(16,"0"),"ascii").toString("base64")}function $i(e,t){let n=new URL(e);for(let[r,i]of Object.entries(t))n.searchParams.set(r,i);return n.toString()}class Vn{url;blockSize;concurrency;signal;startedAt;builder;index=0;ids=[];inflight=new Set;startedBlocks=!1;totalSize=0;uploadRequestMs=0;firstUploadAt;failure;preconnected;constructor(e,t={}){this.url=e,this.blockSize=Math.max(4194304,t.blockSize??33554432),this.concurrency=Math.max(1,t.concurrency??6),this.signal=t.signal,this.startedAt=t.startedAt,this.builder=new $n(this.blockSize,this.concurrency);try{let n=new URL(e);if(n.protocol==="https:")this.preconnected=Ui(n.hostname)}catch{}if(!this.preconnected)Vi(this.url)}async write(e,t={}){this.totalSize+=e.byteLength;let n=t.owned===!0,r=0;while(r<e.byteLength){let i=Math.min(e.byteLength-r,this.blockSize-this.builder.pending);if(this.builder.append(e,r,i,n),r+=i,this.builder.pending===this.blockSize)await this.flushBlock()}}async flushBlock(){let e=this.builder.take();if(!e)return;if(this.preconnected)this.preconnected.release(),this.preconnected=void 0;this.startedBlocks=!0;let t=this.index++,n=sc(t);this.ids.push(n);let r=$i(this.url,{comp:"block",blockid:n});if(this.firstUploadAt===void 0)this.firstUploadAt=performance.now();let i=performance.now(),s={settled:!0},a;if(a=Be(r,e.parts,{"x-ms-blob-type":"BlockBlob","x-ms-version":"2023-11-03","Content-Type":"application/octet-stream"},{signal:this.signal},s).then(()=>{this.builder.release(e,s.settled)},(o)=>{throw this.builder.release(e,!1),this.failure??=o,o}).finally(()=>{this.uploadRequestMs+=performance.now()-i,this.inflight.delete(a)}),a.catch(()=>{return}),this.inflight.add(a),this.inflight.size>=this.concurrency)await Promise.race(this.inflight)}async finish(){if(!this.startedBlocks){let e=this.builder.take(),t=e?.parts??[];if(this.firstUploadAt===void 0)this.firstUploadAt=performance.now();let n=performance.now(),r=Buffer.concat(t),i=this.preconnected;this.preconnected=void 0;let s={"x-ms-blob-type":"BlockBlob","x-ms-version":"2023-11-03","Content-Type":"application/octet-stream"};try{if(i)await ic(this.url,r,s,{signal:this.signal},i);else await Be(this.url,r,s,{signal:this.signal})}finally{if(i?.release(),e)this.builder.release(e,!0)}this.uploadRequestMs+=performance.now()-n}else{await this.flushBlock();while(this.inflight.size>0){let r=(await Promise.allSettled([...this.inflight])).find((i)=>i.status==="rejected");if(r)throw r.reason}if(this.failure!==void 0)throw this.failure;let e='<?xml version="1.0" encoding="utf-8"?><BlockList>'+this.ids.map((n)=>`<Latest>${n}</Latest>`).join("")+"</BlockList>",t=$i(this.url,{comp:"blocklist"});await Be(t,Buffer.from(e,"utf8"),{"x-ms-version":"2023-11-03","Content-Type":"application/xml"},{signal:this.signal})}if(this.preconnected)this.preconnected.release(),this.preconnected=void 0;u("uploadRequestMs",this.uploadRequestMs),u("uploadBytes",this.totalSize),u("httpRequests",me.requests),u("httpRetries",me.retries),u("http429",me.status429),u("http503",me.status503);for(let[e,t]of Object.entries(this.builder.stats()))u(e,t);if(this.startedAt!==void 0&&this.firstUploadAt!==void 0)u("firstUploadMs",this.firstUploadAt-this.startedAt);return{size:this.totalSize}}}class Kn{url;chunkSize;concurrency;token;signal;builder;offset=0;inflight=new Set;totalSize=0;uploadRequestMs=0;failure;constructor(e,t={}){this.url=e,this.chunkSize=Math.max(1,t.uploadChunkSize??t.blockSize??33554432),this.concurrency=Math.max(1,t.concurrency??4),this.token=t.token,this.signal=t.signal,this.builder=new $n(this.chunkSize,this.concurrency),Vi(this.url)}async write(e,t={}){this.totalSize+=e.byteLength;let n=t.owned===!0,r=0;while(r<e.byteLength){let i=Math.min(e.byteLength-r,this.chunkSize-this.builder.pending);if(this.builder.append(e,r,i,n),r+=i,this.builder.pending===this.chunkSize)await this.flush()}}async flush(){let e=this.builder.take();if(!e)return;let t=e.size,n=this.offset,r=n+t-1;this.offset+=t;let i={"Content-Type":"application/octet-stream","Content-Range":`bytes ${n}-${r}/*`,"Content-Length":String(t)};if(this.token)i.Authorization=`Bearer ${this.token}`;let s={settled:!0},a;if(a=(async()=>{let o=performance.now(),c;for(let l=1;l<=3;l++){let d={settled:!1},h=Gi(e.parts,t,d),m={method:"PATCH",headers:{...i,"User-Agent":He},body:h.body,signal:this.signal};if(h.duplex)m.duplex=h.duplex;let f;try{f=await fetch(this.url,m)}catch(b){if(!d.settled)s.settled=!1;if(c=b,this.signal?.aborted)throw b;if(l===3)throw b;await rt(250*l);continue}if(!d.settled)s.settled=!1;if(f.ok){ne("upload",t),await f.arrayBuffer().catch(()=>{return}),this.uploadRequestMs+=performance.now()-o;return}let y=await f.text().catch(()=>"");if(c=new j(y||`Cache service responded with ${f.status} during upload chunk`,f.status),this.signal?.aborted)throw c;if(!nt(f.status)||l===3)throw c;await rt(250*l)}throw c instanceof Error?c:Error(String(c))})().then(()=>{this.builder.release(e,s.settled)},(o)=>{throw this.builder.release(e,!1),this.failure??=o,o}).finally(()=>{this.inflight.delete(a)}),a.catch(()=>{return}),this.inflight.add(a),this.inflight.size>=this.concurrency)await Promise.race(this.inflight)}async finish(){await this.flush();while(this.inflight.size>0){let t=(await Promise.allSettled([...this.inflight])).find((n)=>n.status==="rejected");if(t)throw t.reason}if(this.failure!==void 0)throw this.failure;u("uploadRequestMs",this.uploadRequestMs),u("uploadBytes",this.totalSize),u("httpRequests",me.requests),u("httpRetries",me.retries),u("http429",me.status429),u("http503",me.status503);for(let[e,t]of Object.entries(this.builder.stats()))u(e,t);return{size:this.totalSize}}}function qt(e){let t=xt();if(!t)throw Error("Cache Service Url not found, unable to restore cache.");return Ki(t,`_apis/artifactcache/${e}`)}var Gn="application/json;api-version=6.0-preview.1",qi={version:"v1",async getCacheEntry(e,t,n,r,i){let s=[e,...t],a=Qe(n,r,i),o=`cache?keys=${encodeURIComponent(s.join(","))}&version=${a}`,c=await it(qt(o),{method:"GET"},{token:Ae(),headers:{Accept:Gn},attempts:2});if(c.status===204)return null;let l=c.body.archiveLocation;if(!l){let d=`Cache service responded with ${c.status}`;if(c.status===403&&c.text.includes("cache read denied:"))throw new j(c.text,c.status);throw Error(d)}return at(l),{cacheKey:c.body.cacheKey??"",archiveLocation:l,version:a}}};async function Ji(e,t,n,r,i){let s=Qe(t,n,r),a={key:e,version:s};if(i!==void 0)a.cacheSize=i;let o;try{o=await it(qt("caches"),{method:"POST",headers:{"Content-Type":"application/json",Accept:Gn},body:JSON.stringify(a)},{token:Ae(),attempts:2})}catch(c){if(c instanceof j&&c.message.includes(xr))throw new Le(`Unable to reserve cache with key ${e}. More details: ${c.message}`);if(c instanceof j&&c.statusCode===400)throw new de(c.message);if(c instanceof j&&c.statusCode!==void 0)throw new de(`Unable to reserve cache with key ${e}, another job may be creating this cache.`);throw c}if(!o.body.cacheId)throw new de(`Unable to reserve cache with key ${e}, another job may be creating this cache. More details: ${o.body.message??""}`);return{cacheId:o.body.cacheId,version:s}}async function Xi(e,t){let n=await it(qt(`caches/${e}`),{method:"POST",headers:{"Content-Type":"application/json",Accept:Gn},body:JSON.stringify({size:t})},{token:Ae(),attempts:2});if(n.status<200||n.status>=300)throw Error(`Cache service responded with ${n.status} during commit cache.`)}function ji(e){return qt(`caches/${e}`)}pe();ge();Ee();function ac(e){let t=xt();if(!t)throw Error("Cache Service Url not found, unable to restore cache.");return new URL(`/twirp/${Er}/${e}`,t).href}async function Yn(e,t){return(await it(ac(e),{method:"POST",headers:{"Content-Type":"application/json",Accept:"application/json"},body:JSON.stringify(t)},{token:Ae(),attempts:5,delayMs:3e3})).body}var Zi={version:"v2",async getCacheEntry(e,t,n,r,i){let s=Qe(n,r,i),a={key:e,version:s};if(t.length>0)a.restore_keys=t;let o;try{o=await Yn("GetCacheEntryDownloadURL",a)}catch(c){if(c instanceof j&&c.statusCode===403&&c.message.includes("cache read denied:"))throw c;throw c}if(!o.ok)return Q(`Cache not found for version ${s} of keys: ${[e,...t].join(", ")}`),null;if(!o.signed_download_url)throw Error("Cache not found.");return at(o.signed_download_url),{cacheKey:o.matched_key||e,archiveLocation:o.signed_download_url,version:s}}};async function Qi(e,t,n,r){let i=Qe(t,n,r),s;try{s=await Yn("CreateCacheEntry",{key:e,version:i})}catch(a){let o=a.message??"";if(o.includes("cache write denied:"))throw new Le(`Unable to reserve cache with key ${e}. More details: ${o}`);if(a instanceof j)throw new de(`Unable to reserve cache with key ${e}, another job may be creating this cache.`);throw new de(`Unable to reserve cache with key ${e}.`)}if(!s.ok){let a=s.message??"";if(a.startsWith("cache write denied:"))throw new Le(`Unable to reserve cache with key ${e}. More details: ${a}`);if(a)oe(`Cache reservation failed: ${a}`);throw new de(`Unable to reserve cache with key ${e}, another job may be creating this cache.`)}if(!s.signed_upload_url)throw new de(`Unable to reserve cache with key ${e}.`);return at(s.signed_upload_url),{uploadUrl:s.signed_upload_url,version:i}}async function es(e,t,n){let r=await Yn("FinalizeCacheEntryUpload",{key:e,version:t,size_bytes:String(n)});if(!r.ok){if(r.message)throw new dt(r.message);throw Error(`Unable to finalize cache with key ${e}, another job may be finalizing this cache.`)}let i=parseInt(r.entry_id??"0",10);return Number.isFinite(i)?i:0}pe();ge();ae();var kt=1048576,oc=256*kt,rs=32;function ts(e){let t=e?/^bytes\s+(\d+)-(\d+)\/(\d+)$/.exec(e.trim()):null;if(!t)throw Error("Range response has a missing or malformed Content-Range header");let n=Number(t[1]),r=Number(t[2]),i=Number(t[3]);if(!Number.isSafeInteger(n)||!Number.isSafeInteger(r)||!Number.isSafeInteger(i))throw Error("Range response has a non-numeric Content-Range header");if(r<n||i<=r)throw Error(`Range response has an invalid Content-Range ${n}-${r}/${i}`);return{start:n,end:r,total:i}}function cc(e,t,n,r){if(r>50)return Math.min(t,e+1);if(n>100&&n>r*2)return Math.max(2,e-1);return e}function dc(e){let t=Number(process.env.FAST_CACHE_RANGE_BLOCK_BYTES);if(Number.isInteger(t)&&t>=65536&&t<=128*kt)return t;return e>=8?8*kt:4*kt}function lc(e){if(e===void 0)return 1;let t=Number(e);return Number.isInteger(t)&&t>=1&&t<=rs?t:1}function is(e=process.env,t=process.platform,n=typeof Bun<"u"){if(!n)return 1;let r=e.FAST_CACHE_DOWNLOAD_CONCURRENCY;if(r!==void 0)return lc(r);if(At(e,t))return 16;if(pr(e,t))return 8;if(gr(e,t))return 8;return 1}function ss(e){try{let t=new URL(e);return t.protocol==="https:"&&t.hostname.endsWith(".blob.core.windows.net")}catch{return!1}}function ns(e,t,n,r,i,s){let a={Range:`bytes=${t}-${n}`,"Accept-Encoding":"identity","User-Agent":He};if(r)a["If-Match"]=r;let o=setTimeout(()=>i.abort(),s);return fetch(e,{method:"GET",headers:a,redirect:"follow",signal:i.signal}).finally(()=>clearTimeout(o))}async function as(e,t={}){let n=t.idleTimeoutMs??3e4,r=Math.min(rs,Math.max(1,Math.floor(t.concurrency??1))),i=Math.max(1,Math.floor(t.blockBytes??dc(r))),s=(()=>{let P=Number(process.env.FAST_CACHE_RANGE_WINDOW_BYTES);if(Number.isInteger(P)&&P>=i&&P<=1024*kt)return P;return Math.min(oc,Math.max(i,r*i))})(),a=new AbortController,o=()=>a.abort();t.signal?.throwIfAborted(),t.signal?.addEventListener("abort",o,{once:!0});let c=0,l=(P)=>{c+=P.byteLength,ne("download",P.byteLength)},d=async()=>(t.signal?.removeEventListener("abort",o),a.abort(),Yt(e,{idleTimeoutMs:n,signal:t.signal})),h=await ns(e,0,i-1,void 0,a,n);if(h.status===200)return bt(e,h,a,{idleTimeoutMs:n,onChunk:l});if(h.status!==206)return d();let m;try{m=ts(h.headers.get("content-range"))}catch(P){throw a.abort(),t.signal?.removeEventListener("abort",o),P}let f=m.total,y=Math.min(i,f)-1;if(m.start!==0||m.end!==y)throw a.abort(),t.signal?.removeEventListener("abort",o),Error(`Range response ${m.start}-${m.end} does not match 0-${y}/${f}`);let b=h.headers.get("content-length");if(b!==null&&Number(b)!==m.end-m.start+1)throw a.abort(),t.signal?.removeEventListener("abort",o),Error("Range response Content-Length does not match Content-Range");let w=h.headers.get("etag");if(!w||w.startsWith("W/"))return d();let p=Math.ceil(f/i),g=y+1,_=(()=>{let P=f-g;if(P<=0||p>=r)return i;let E=Math.ceil(P/r),k=65536;return Math.max(k,Math.min(i,Math.ceil(E/k)*k))})(),C=g>=f?0:Math.ceil((f-g)/_),O=Math.max(1,Math.min(r,C||1,Math.floor(s/_)||1)),M=new Map,R=1,W,V=!1,Y=(P)=>{if(W!==void 0||V)return;let E=P===1?g:g+(P-1)*_,k=Math.min(E+_,f)-1,S=k-E+1,D=(async()=>{let v=await ns(e,E,k,w,a,n);if(v.status===412)throw Error("ETag changed while downloading; range request rejected");if(v.status===200)throw Error("Server ignored the Range header on a subsequent request");if(v.status!==206)throw new j(`Range request failed with ${v.status}`,v.status);let T=ts(v.headers.get("content-range"));if(T.start!==E||T.end!==k)throw Error(`Range response ${T.start}-${T.end} does not match requested ${E}-${k}`);if(T.total!==f)throw Error(`Range response total ${T.total} does not match ${f}`);if(v.headers.get("etag")!==w)throw Error("ETag changed while downloading");let x=v.headers.get("content-length");if(x!==null&&Number(x)!==S)throw Error("Range response Content-Length does not match Content-Range");let L=await bt(e,v,a,{idleTimeoutMs:n}),A=new Uint8Array(S),K=0,te=(ue)=>{if(K+ue.byteLength>S)throw Error(`Range ${P} exceeded the expected ${S} bytes`);A.set(ue,K),K+=ue.byteLength};if(L.first.byteLength>0)te(L.first);for await(let ue of L.rest)te(ue);if(K!==S)throw Error(`Range ${P} ended after ${K} of ${S} bytes`);return A})();D.catch((v)=>{if(W===void 0)W=v;a.abort()}),M.set(P,D)},H=(P)=>{while(W===void 0&&!V&&R<=C&&M.size<P)Y(R++)},G;try{G=await bt(e,h,a,{idleTimeoutMs:n,onChunk:l})}catch(P){throw a.abort(),t.signal?.removeEventListener("abort",o),W??P}let X=m.end-m.start+1;if(G.first.byteLength>X)throw a.abort(),t.signal?.removeEventListener("abort",o),Error(`Initial range exceeded the expected ${X} bytes`);let N=process.env.FAST_CACHE_ADAPTIVE_DOWNLOAD!=="0",I=O;H(I-1);let se=async function*(P,E,k){let S=0;for await(let D of P){if(S+=D.byteLength,S>E)throw Error(`${k} exceeded the expected ${E} bytes`);yield D}if(S!==E)throw Error(`${k} ended after ${S} of ${E} bytes`)},z={[Symbol.asyncIterator](){return async function*(){try{try{yield*se(G.rest,X-G.first.byteLength,"Initial range")}catch(E){throw W??E}H(I);let P=performance.now();for(let E=1;E<=C;E++){let k=M.get(E);if(!k)throw W??Error("Range request was not started");let S=performance.now(),D;try{D=await k}catch(x){throw W??x}let v=performance.now()-S,T=S-P;if(N)I=cc(I,O,T,v);M.delete(E),H(I),l(D),P=performance.now(),yield D}}finally{if(u("downloadWindowFinal",I),V=!0,t.signal?.removeEventListener("abort",o),M.size)a.abort(),await Promise.allSettled(M.values()),M.clear()}}()}};return{status:206,contentLength:f,first:G.first,rest:z,bytesRead:()=>c,url:e,concurrency:O}}import{spawn as fc}from"node:child_process";import{lstatSync as hc,statSync as mc}from"node:fs";import*as Jt from"node:path";var os=`#!/usr/bin/env python3
"""WILLNEED inode-table advisor for the root ext4 filesystem (Linux, root).

Inode numbers arrive on stdin.  The root block device is only ever given
posix_fadvise(WILLNEED) for validated inode-table ranges.  Success prints the
bytes advised; failure exits 1 silently.
"""

import os
import re
import signal
import stat
import subprocess
import sys

MOUNTINFO = "/proc/self/mountinfo"
BLOCK_DIR = "/dev/block"
DUMPE2FS = "/usr/sbin/dumpe2fs"
CHUNK = 256 * 1024
CAP = 112 * 1024 * 1024
MAX_LINES = 4096
MAX_LINE = 32
TIMEOUT = 10
RUNTIME = 40


def _number(text):
    match = re.match(r"\\d+", text or "")
    return int(match.group()) if match else None


def _header(text):
    values = {}
    for line in text.splitlines():
        key, sep, value = line.partition(":")
        if sep:
            values[key.strip()] = value.strip()

    def get(key):
        return _number(values.get(key))

    size = get("Block size")
    count = get("Block count")
    bpg = get("Blocks per group")
    ipg = get("Inodes per group")
    isize = get("Inode size")
    itb = get("Inode blocks per group")
    flex = get("Flex block group size")

    if not size or size & (size - 1) or size > 65536:
        raise ValueError
    if not count or not bpg or not ipg or not isize or isize > size:
        raise ValueError
    if itb is None:
        itb = (ipg * isize + size - 1) // size
    if not 0 < itb <= min(bpg, count):
        raise ValueError
    return {"size": size, "count": count, "bpg": bpg, "ipg": ipg,
            "itb": itb, "flex": flex or None}


def _groups(text, fs):
    total = (fs["count"] + fs["bpg"] - 1) // fs["bpg"]
    tables = {}
    for line in text.splitlines():
        fields = line.strip().split(":")
        if not fields[0].isdigit():
            continue
        if len(fields) != 7:
            raise ValueError
        # Only group, first block and inode table are plain integers; the
        # superblock, GDT and bitmap columns may be ranges or -1.
        try:
            gid = int(fields[0])
            first = int(fields[1])
            table = int(fields[6])
        except ValueError:
            raise ValueError
        if not 0 <= gid < total or gid in tables:
            raise ValueError
        if not 0 <= first < fs["count"]:
            raise ValueError
        if not 0 <= table <= fs["count"] - fs["itb"]:
            raise ValueError
        tables[gid] = table
    if not tables:
        raise ValueError
    return tables


def _root_ext4(text):
    for line in text.splitlines():
        left, sep, right = line.partition(" - ")
        fields = left.split()
        if sep and len(fields) >= 5 and fields[4] == "/":
            return right.split()[:1] == ["ext4"]
    return False


def _device():
    dev = os.stat("/").st_dev
    node = "%s/%d:%d" % (BLOCK_DIR, os.major(dev), os.minor(dev))
    info = os.stat(node)
    if not stat.S_ISBLK(info.st_mode) or info.st_rdev != dev:
        raise ValueError
    return node


def _dumpe2fs(flag, node):
    proc = subprocess.run(
        [DUMPE2FS, flag, node],
        stdin=subprocess.DEVNULL,
        stdout=subprocess.PIPE,
        stderr=subprocess.DEVNULL,
        timeout=TIMEOUT,
        check=False,
        env={"LC_ALL": "C"},
    )
    if proc.returncode != 0:
        raise ValueError
    return proc.stdout.decode("ascii", "replace")


def _stdin_groups(stream, fs, tables):
    """Yield each newly seen block group as soon as its inode line arrives."""
    seen = set()
    lines = 0
    while lines < MAX_LINES:
        raw = stream.readline(MAX_LINE + 1)
        if not raw:
            break
        lines += 1
        if len(raw) > MAX_LINE and not raw.endswith(b"\\n"):
            break
        line = raw.strip()
        if not line or not line.isdigit():
            continue
        group = (int(line) - 1) // fs["ipg"]
        if group in tables and group not in seen:
            seen.add(group)
            yield group


def _willneed(fd, offset, length):
    os.posix_fadvise(fd, offset, length, os.POSIX_FADV_WILLNEED)


def _advise(fd, groups, tables, fs, advise=_willneed):
    total = 0
    done = set()
    for group in groups:
        flex = fs["flex"]
        related = [group]
        if flex and (group + 1) // flex == group // flex:
            related.append(group + 1)
        for gid in related:
            if gid in done or gid not in tables:
                continue
            done.add(gid)
            start = tables[gid] * fs["size"]
            end = start + fs["itb"] * fs["size"]
            while start < end:
                length = min(CHUNK, end - start)
                if total + length > CAP:
                    return total
                advise(fd, start, length)
                total += length
                start += length
    return total


def _run():
    with open(MOUNTINFO, encoding="ascii", errors="replace") as handle:
        if not _root_ext4(handle.read()):
            raise ValueError
    node = _device()
    fs = _header(_dumpe2fs("-h", node))
    tables = _groups(_dumpe2fs("-g", node), fs)
    groups = _stdin_groups(sys.stdin.buffer, fs, tables)
    fd = os.open(node, os.O_RDONLY | getattr(os, "O_CLOEXEC", 0))
    try:
        return _advise(fd, groups, tables, fs)
    finally:
        os.close(fd)


def main():
    signal.signal(signal.SIGALRM, lambda *_: os._exit(1))
    signal.alarm(RUNTIME)
    try:
        total = _run()
    except Exception:
        return 1
    print(total)
    return 0


if __name__ == "__main__":
    sys.exit(main())
`;var pc=8,gc=4096,yc=117440512,wc=750,bc={PATH:"/usr/sbin:/usr/bin:/sbin:/bin",LC_ALL:"C"},kc=(e,t,n)=>fc(e,t,n);function vc(e){let t=e.trim();if(!/^\d+$/.test(t))return 0;let n=Number(t);return Number.isSafeInteger(n)&&n<=yc?n:0}function cs(e,t={}){let n=t.env??process.env;if(n.FAST_CACHE_INODE_PREFETCH==="0"||n.GITHUB_ACTIONS!=="true"||n.RUNNER_ENVIRONMENT!=="github-hosted"||(t.platform??process.platform)!=="linux"||(t.arch??process.arch)!=="x64"||!(t.bun??typeof Bun<"u"))return;let r=new Set;for(let g of e){if(r.size>=pc)break;r.add(Jt.resolve(g))}if(r.size===0)return;let i,s,a,o,c,l="",d=0,h=!1,m=!1,f=t.rootDev,y=(g,_=!1)=>{if(m)return;if(m=!0,c!==void 0)clearTimeout(c);if(_){try{i?.kill("SIGTERM")}catch{}try{i?.unref?.()}catch{}i?.stdin?.destroy(),i?.stdout?.destroy()}a?.(g)},b=()=>{if(i)return;let g;try{g=(t.spawn??kc)("/usr/bin/sudo",["-n","--","/usr/bin/python3","-I","-S","-c",os],{cwd:"/",env:bc,shell:!1,stdio:["pipe","pipe","ignore"]})}catch{m=!0,s=Promise.resolve(0);return}i=g,s=new Promise((_)=>{a=_}),g.on("error",()=>y(0)),g.on("close",(_)=>y(_===0?vc(l):0)),g.stdin?.on("error",()=>y(0,!0)),g.stdin?.on("drain",()=>{h=!1}),g.stdout?.on("error",()=>y(0,!0)),g.stdout?.on("data",(_)=>{if(l.length<32)l+=String(_)})};return{created:(g)=>{if(o||m||h||d>=gc)return;let _=g;if(!r.has(_)&&!r.has(Jt.dirname(_)))return;let C;try{C=hc(_),f??=mc("/").dev}catch{return}if(C.isSymbolicLink()||!C.isDirectory())return;if(C.dev!==f||!Number.isSafeInteger(C.ino)||C.ino<=0)return;if(b(),!i?.stdin)return;try{h=!i.stdin.write(`${C.ino}
`),d++}catch{y(0,!0)}},stop:()=>{if(o)return o;if(!i||!s)return o=Promise.resolve(0);try{i.stdin?.end()}catch{y(0,!0)}if(!m)c=setTimeout(()=>y(0,!0),t.timeoutMs??wc);return o=s}}}function Jn(e){e.release?.()}function Ec(e){if(!e||e.length===0)throw new ce("Path Validation Error: At least one directory or file path is required")}function Sc(e){if(e.length>512)throw new ce(`Key Validation Error: ${e} cannot be larger than 512 characters.`);if(!/^[^,]*$/.test(e))throw new ce(`Key Validation Error: ${e} cannot contain commas.`)}function ls(e,t){let n=Xt.resolve(t),r=e.filter((i)=>!/[*?[]/.test(i));return Tn(r,n).filter((i)=>i!==n&&i!==Xt.parse(i).root)}function Cc(e,t,n=process.env,r=process.platform){if(r!=="linux")return[];let i=n.FAST_CACHE_NOATIME;if(!(i==="1"||i===void 0&&At(n,r)))return[];return ls(e,t)}var _c=16777216,xc=67108864,Ac=100;function Lc(e){return e.bun&&e.platform==="linux"&&e.arch==="x64"&&e.concurrency===8&&e.contentLength!==void 0&&e.contentLength>=_c&&e.contentLength<=xc&&e.format==="zstd"&&e.framed&&e.connectMs<=Ac}function Tc(e,t){let n={connectStart:t,waitMs:0,lastByteAt:performance.now()};return{rest:{[Symbol.asyncIterator](){let i=e[Symbol.asyncIterator]();return{async next(){let s=performance.now();try{let a=await i.next();if(a.done)n.eofAt=performance.now();else n.lastByteAt=performance.now();return a}finally{n.waitMs+=performance.now()-s}},async return(s){if(i.return)return i.return(s);return{value:void 0,done:!0}},async throw(s){if(i.throw)return i.throw(s);throw s}}}},timing:n}}function Mc(e){let t=$t.byteLength,n=e.contentLength===void 0?void 0:e.contentLength-t;if(e.first.byteLength>=t)return{...e,first:e.first.subarray(t),contentLength:n};let r=t-e.first.byteLength,i={[Symbol.asyncIterator](){return async function*(){for await(let s of e.rest){if(r>0){if(s.byteLength<=r){r-=s.byteLength,Jn(s);continue}let a=s.release,o=s.subarray(r);if(a)o.release=a;r=0,yield o;continue}yield s}}()}};return{...e,first:new Uint8Array(0),rest:i,contentLength:n}}function ds(e){if(u("bodyWaitMs",e.waitMs),e.lastByteAt!==void 0)u("bodyLastMs",e.lastByteAt-e.connectStart);if(e.eofAt!==void 0)u("finishAfterBodyMs",performance.now()-e.eofAt)}async function Rc(e,t){let n=performance.now(),r=0,i=e.first.byteLength;if(e.first.byteLength>0){let o=performance.now();await t.write(e.first),r+=performance.now()-o,Jn(e.first)}for await(let o of e.rest){i+=o.byteLength;let c=performance.now();await t.write(o),r+=performance.now()-c,Jn(o)}if(e.contentLength!==void 0&&i!==e.contentLength)throw Error(`Incomplete download. Expected ${e.contentLength} bytes, got ${i}`);let a=performance.now()-n;return ne("decompressed",i),{downloadMs:a,extractMs:r}}async function Nc(e,t,n,r,i=!1){let s=Tt(t,i);if(!s)return{...await Rc(e,n),decompressMs:0};let a=performance.now(),o=0,c=0,l=0,d=e.first.byteLength,h=(async()=>{for await(let f of s){l+=f.byteLength,ne("decompressed",f.byteLength);let y=performance.now();await n.write(f),c+=performance.now()-y}})();h.catch((f)=>s.destroy(f));try{let f=e.first;if(f.byteLength>0){let y=performance.now(),b=f.release;if(!(b?s.write(f,b):s.write(f)))await $e(s);o+=performance.now()-y}for await(let y of e.rest){r?.throwIfAborted(),d+=y.byteLength;let b=performance.now(),w=y.release;if(!(w?s.write(y,w):s.write(y)))await $e(s);o+=performance.now()-b}if(s.end(),await h,e.contentLength!==void 0&&d!==e.contentLength)throw Error(`Incomplete download. Expected ${e.contentLength} bytes, got ${d}`)}catch(f){throw s.destroy(f),await h.catch(()=>{return}),f}let m=performance.now()-a;return u("decompressedBytes",l),{downloadMs:m,extractMs:c,decompressMs:o}}function qn(e){let t=e;if(t.name==="HttpError"&&typeof t.statusCode==="number"&&t.statusCode>=500)ot(`Failed to restore: ${t.message}`);else oe(`Failed to restore: ${t.message??String(e)}`)}async function us(e,t,n=[],r={},i=!1){Ec(e);let s=ze();if(!wr(s)){Z(`Cache restore skipped: the effective cache-mode '${s}' does not permit reads.`),Q(`Skipped restore for paths [${e.join(", ")}] with primary key '${t}'.`);return}let a=[t,...n];if(a.length>10)throw new ce("Key Validation Error: Keys are limited to a maximum of 10.");for(let g of a)Sc(g);let o=We();Q(`Cache service version: ${o}`);let c=Vt(),l=o==="v2"?Zi:qi,d;ie("restore.lookup");try{d=await l.getCacheEntry(t,n,e,c,i)}catch(g){let _=g.message??"";if(_.includes(_r)){qn(new on(_));return}qn(g);return}finally{ee("restore.lookup")}if(!d){Q(`Cache not found for version of keys: ${a.join(", ")}`);return}if(o==="v2")if(d.cacheKey!==t)Z(`Cache hit for restore-key: ${d.cacheKey}`);else Z(`Cache hit for: ${d.cacheKey}`);if(r.lookupOnly)return Z("Lookup only - skipping download"),d.cacheKey;let h=Je(),m=Tn(e,h),f=Cc(e,h),y=16777216,b,w=new _n({destination:h,allowedRoots:m,noatimeRoots:f,onDirectoryCreated:(g)=>b?.created(g),concurrency:parseInt(process.env.FAST_CACHE_EXTRACT_CONCURRENCY??"64",10),maxBufferedBytes:parseInt(process.env.FAST_CACHE_MAX_BUFFERED_BYTES??String(134217728),10),onWarning:(g)=>Q(g)}),p;try{let g=performance.now();ie("restore.connect");let _=parseInt(process.env.FAST_CACHE_SOCKET_TIMEOUT_MS??"30000",10),C=is();p=C>1&&ss(d.archiveLocation)?await as(d.archiveLocation,{concurrency:C,idleTimeoutMs:_}):await Yt(d.archiveLocation,{idleTimeoutMs:_}),ee("restore.connect");let M=performance.now()-g;u("downloadMode",p.concurrency!==void 0?"ranges":"single"),u("downloadConcurrency",p.concurrency??1);let R=fe()?Tc(p.rest,g):void 0,W=R?{...p,rest:R.rest}:p;if(u("downloadBytes",p.contentLength??0),p.contentLength!==void 0)Z(`Cache Size: ~${Math.round(p.contentLength/1048576)} MB (${p.contentLength} B)`);if(p.first.byteLength===0)throw Error("Downloaded cache archive is empty");if(process.env.FAST_CACHE_INODE_PREFETCH==="1"||p.contentLength===void 0||p.contentLength>=y)b=cs(ls(e,h));let Y=Mr(p.first),H=In(p.first),G=Li(p.first),X=G&&!H?Mc(W):W;if(G&&process.env.FAST_CACHE_FAST_TAR!=="0")w.setFastTar(!0);w.setArchiveBytes(p.contentLength);let N=H&&typeof Bun>"u",I=!N&&Lc({bun:typeof Bun<"u",platform:process.platform,arch:process.arch,concurrency:p.concurrency,contentLength:p.contentLength,format:Y,framed:H,connectMs:M});if(u("pipelinedZstd",I),N){ie("restore.extract"),await Ri(W.first,W.rest,w);let P=await w.finish();if(R)ds(R.timing);return ee("restore.extract",{meta:{format:Y,framed:!0}}),u("entries",P.entries),u("files",P.files),u("directories",P.directories),u("symlinks",P.symlinks),u("hardlinks",P.hardlinks),u("peakExtractBuffer",P.maxBufferedBytes),u("inlineNativeFiles",P.inlineNativeFiles),u("noatimeRoots",P.noatimeRoots),Z("Cache restored successfully"),d.cacheKey}ie("restore.extract");let se=await Nc(X,Y,w,void 0,I),z=await w.finish();if(R)ds(R.timing);if(ee("restore.extract",{meta:{format:Y,downloadMs:se.downloadMs,decompressMs:se.decompressMs,extractorMs:se.extractMs}}),u("entries",z.entries),u("files",z.files),u("directories",z.directories),u("symlinks",z.symlinks),u("hardlinks",z.hardlinks),u("peakExtractBuffer",z.maxBufferedBytes),H)u("inlineNativeFiles",z.inlineNativeFiles);if(u("noatimeRoots",z.noatimeRoots),u("openFileHandles",w.openFileHandles),w.openFileHandles>0)oe(`${w.openFileHandles} file handle(s) were left open`);return Z("Cache restored successfully"),d.cacheKey}catch(g){await w.finish().catch(()=>{return}),qn(g);return}finally{if(b){let g=await b.stop().catch(()=>0);if(u("inodePrefetchBytes",g),!g)Q("No inode table prefetch advice was issued")}}}Ee();pe();ge();ae();zt();ae();import{closeSync as Oc,constants as hs,lstatSync as Pc,openSync as Fc,readdirSync as Bc,readSync as Dc}from"node:fs";import*as ms from"node:path";import{constants as Ic,zstdCompressSync as Uc}from"node:zlib";var Wc=1048576,zc=8388608,Hc=hs.O_NOFOLLOW??0;function jt(e,t){let n=process.env[e];if(n===void 0)return t;let r=Number(n);return Number.isFinite(r)&&r>0?r:t}function Zt(e,t={}){return{enabled:!1,level:3,threads:"default",skipped:e,entriesScanned:0,observedBytes:0,largeFileFraction:0,sampledFiles:0,sampleBytes:0,ratioL1:1,ratioL3:1,compressMsL1:0,compressMsL3:0,predictedMsL1:0,predictedMsL3:0,scanMs:0,readMs:0,compressMs:0,totalMs:0,truncated:!1,...t}}function fs(e,t){if(e.length===0)return{bytes:0,ms:0};let n=e.length===1?e[0]:Buffer.concat(e),r=performance.now();return{bytes:Uc(n,{params:{[Ic.ZSTD_c_compressionLevel]:t}}).byteLength,ms:performance.now()-r}}function ps(e){if(process.env.FAST_CACHE_ADAPTIVE_COMPRESSION==="0")return Zt("disabled");if(e.length===0)return Zt("no-roots");let t=Math.floor(jt("FAST_CACHE_ADAPTIVE_SCAN_LIMIT",1024)),n=Math.max(1,Math.floor(jt("FAST_CACHE_ADAPTIVE_SAMPLE_FILES",8))),r=Math.max(4096,Math.floor(jt("FAST_CACHE_ADAPTIVE_SAMPLE_BYTES",131072))),i=jt("FAST_CACHE_ADAPTIVE_UPLOAD_MBPS",60),s=performance.now(),a=performance.now(),o=[],c=[...e].reverse(),l=0,d=0,h=0,m=!1;while(c.length>0&&l<t){let v=c.pop(),T;try{T=Bc(v)}catch{continue}for(let x of T){if(l>=t){m=!0;break}let L=ms.join(v,x),A;try{A=Pc(L)}catch{continue}if(l++,A.isDirectory())c.push(L);else if(A.isFile()){if(o.push({path:L,size:A.size}),d+=A.size,A.size>=Wc)h+=A.size}}}if(c.length>0)m=!0;let f=performance.now()-a;if(o.length===0||d<zc)return Zt("small-or-empty",{entriesScanned:l,observedBytes:d,largeFileFraction:d?h/d:0,scanMs:f,totalMs:performance.now()-s,truncated:m});o.sort((v,T)=>T.size-v.size);let y=[];if(o.length<=n)y.push(...o);else{let v=Math.max(1,Math.ceil(n/2));for(let A=0;A<v;A++)y.push(o[A]);let T=n-y.length,x=v,L=o.length-x;for(let A=0;A<T&&L>0;A++){let K=x+Math.min(L-1,Math.floor((A+.5)*L/T));y.push(o[K])}}let b=performance.now(),w=[],p=0;for(let v of y){if(v.size<=0)continue;let T=[],x=v.size<=r?[0]:v.size<=r*3?[0,Math.max(0,v.size-r)]:[0,Math.floor(v.size/2-r/2),Math.max(0,v.size-r)],L=new Set,A=-1;try{A=Fc(v.path,hs.O_RDONLY|Hc);for(let K of x){if(L.has(K)||K<0||K>=v.size)continue;L.add(K);let te=Math.min(r,v.size-K);if(te<=0)continue;let ue=Buffer.allocUnsafe(te),re=0;try{while(re<te){let ve=Dc(A,ue,re,te-re,K+re);if(ve<=0)break;re+=ve}}catch{continue}if(re>0)T.push(re===ue.length?ue:ue.subarray(0,re)),p+=re}}catch{}finally{if(A>=0)Oc(A)}if(T.length>0)w.push({size:v.size,chunks:T,bytes:T.reduce((K,te)=>K+te.byteLength,0)})}let g=performance.now()-b;if(p===0||w.length===0)return Zt("no-samples",{entriesScanned:l,observedBytes:d,largeFileFraction:d?h/d:0,scanMs:f,readMs:g,totalMs:performance.now()-s,truncated:m});let _=performance.now(),C=0,O=0,M=0,R=0,W=0,V=0,Y=0;for(let v of w){let T=fs(v.chunks,1),x=fs(v.chunks,3);V+=T.ms,Y+=x.ms,C+=T.bytes,O+=x.bytes;let L=Math.max(1,v.size);M+=T.bytes/v.bytes*L,R+=x.bytes/v.bytes*L,W+=L}let H=performance.now()-_,G=M/W,X=R/W,N=p/Math.max(V,.05),I=p/Math.max(Y,.05),se=i*1024*1024/1e3,z=Math.max(d/N,d*G/se),P=Math.max(d/I,d*X/se),E=d?h/d:0,k=E>=.7;return{enabled:!0,level:X>=.95||z<P?1:3,threads:k?"all":"default",entriesScanned:l,observedBytes:d,largeFileFraction:E,sampledFiles:w.length,sampleBytes:p,ratioL1:G,ratioL3:X,compressMsL1:V,compressMsL3:Y,predictedMsL1:z,predictedMsL3:P,scanMs:f,readMs:g,compressMs:H,totalMs:performance.now()-s,truncated:m}}function Xn(e,t){if(!fe())return;if(!e){u("adaptiveCompression","disabled");return}if(u("adaptiveCompression",e.enabled?"sampled":e.skipped??"skipped"),u("adaptiveSamplingMs",e.totalMs),u("adaptiveScanMs",e.scanMs),u("adaptiveReadMs",e.readMs),u("adaptiveCompressMs",e.compressMs),u("adaptiveEntriesScanned",e.entriesScanned),u("adaptiveTruncated",e.truncated),u("adaptiveObservedBytes",e.observedBytes),u("adaptiveLargeFileFraction",e.largeFileFraction),u("adaptiveSampledFiles",e.sampledFiles),u("adaptiveSampleBytes",e.sampleBytes),e.enabled)u("adaptiveRatioL1",e.ratioL1),u("adaptiveRatioL3",e.ratioL3),u("adaptiveCompressMsL1",e.compressMsL1),u("adaptiveCompressMsL3",e.compressMsL3),u("adaptivePredictedMsL1",e.predictedMsL1),u("adaptivePredictedMsL3",e.predictedMsL3),u("adaptiveChosenLevel",e.level),u("adaptiveChosenThreads",e.threads);if(t)u("adaptiveCompressionMethod",t)}Ve();var _e=1048576;function $c(e){if(!e||e.length===0)throw new ce("Path Validation Error: At least one directory or file path is required")}function Vc(e){if(e.length>512)throw new ce(`Key Validation Error: ${e} cannot be larger than 512 characters.`);if(!/^[^,]*$/.test(e))throw new ce(`Key Validation Error: ${e} cannot contain commas.`)}function Kc(e){let t=Number(process.env.CACHE_UPLOAD_CHUNK_SIZE),n=e;if(Number.isFinite(t)&&t>0)n=Math.min(128*_e,t*_e);return Math.max(1,n??32*_e)}function gs(){let e=Number(process.env.CACHE_UPLOAD_CONCURRENCY);if(Number.isFinite(e)&&e>0)return Math.min(32,Math.floor(e));return 8}async function ws(e,t,n={},r=!1){try{return await Gc(e,t,n,r)}finally{Wi()}}async function Gc(e,t,n,r){ie("save.setup"),$c(e),Vc(t);let i=ze();if(!br(i))return Z(`Cache save skipped: the effective cache-mode '${i}' does not permit writes.`),Q(`Skipped save for paths [${e.join(", ")}] with key '${t}'.`),-1;let s=We();Q(`Cache service version: ${s}`);let a=Vt(),o=Je();ee("save.setup"),ie("save.resolve");let c=await si(e,o);if(ee("save.resolve"),Q("Cache Paths:"),Q(JSON.stringify(c.names)),c.roots.length===0)throw Error("Path Validation Error: Path(s) specified in the action for caching do(es) not exist, hence no cache is being saved.");let l=performance.now(),d=-1,h={entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0};if(s==="v2"){let m=parseInt(process.env.FAST_CACHE_UPLOAD_BLOCK_SIZE??String(4*_e),10),f=Math.max(4*_e,Number.isFinite(m)?m:4*_e),y=!1;try{y=Si(c.roots,Math.floor(f*.9))}catch{y=!1}if(u("uploadPreconnectEligible",y),y)Ii();ie("save.reserve");let b=Qi(t,e,a,r),w=b.then((_)=>(ee("save.reserve"),new Vn(_.uploadUrl,{blockSize:f,concurrency:gs(),startedAt:l}))),p=await ys(c.roots,o,a,w,(_)=>{h=_}),g=await b;ie("save.finalize"),d=await es(t,g.version,p.size),ee("save.finalize"),Z(`Cache Size: ~${Math.round(p.size/_e)} MB (${p.size} B)`)}else{ie("save.reserve");let m=await Ji(t,e,a,r);ee("save.reserve");let f=new Kn(ji(m.cacheId),{token:Ae(),uploadChunkSize:Kc(n.uploadChunkSize),concurrency:gs()}),y=await ys(c.roots,o,a,f,(b)=>{h=b});ie("save.commit"),await Xi(m.cacheId,y.size),ee("save.commit"),Z(`Cache Size: ~${Math.round(y.size/_e)} MB (${y.size} B)`),Z("Cache saved successfully"),d=m.cacheId}return u("cacheId",d),u("compression",a),u("tarEntries",h.entries),u("tarFiles",h.files),u("tarSymlinks",h.symlinks),u("tarHardlinks",h.hardlinks),u("saveWallMs",performance.now()-l),d}async function ys(e,t,n,r,i){let s={workspace:t,roots:e,onEntry:rn()?(()=>{let f=0;return()=>{if(++f%1e4===0)Q(`Packing ${f} entries so far`)}})():void 0,onFileBytes:(f)=>ne("archive.read",f),onStats:i},a=null;if(n==="gzip")un(null),Xn(null,n);else ie("save.adaptiveSample"),a=ps(e),ee("save.adaptiveSample"),Xn(a,n),un(a);let o;if(r instanceof Promise)r.catch(()=>{return});let c=n==="gzip"?null:gt(s),l=Ti(s,n,c),d=l??Or(Ci(s,c),n,(f)=>ne("archive.uncompressed",f)),h=l||n==="gzip"?d:async function*(){let f=d[Symbol.asyncIterator](),y=!1;try{let b=await f.next();if(y=b.done===!0,yield $t,!b.done){yield b.value;for(;;){let w=await f.next();if(w.done){y=!0;break}yield w.value}}}finally{if(!y)await f.return?.().catch(()=>{return})}}();ie("save.upload");let m=0;try{for await(let f of h){if(o??=await r,m+=f.byteLength,m>vr)throw Error(`Cache size of ~${Math.round(m/_e)} MB (${m} B) is over the 10GB limit, not saving cache.`);await o.write(f,{owned:!0})}return await(o??await r).finish()}finally{if(ee("save.upload",{bytes:m}),m>0)u("uploadedBytes",m)}}ge();var vs="path",Es="key",Yc="restore-keys",qc="upload-chunk-size",Ss="enableCrossOsArchive",Jc="fail-on-cache-miss",Xc="lookup-only",bs="cache-hit",jc="cache-primary-key",Zc="cache-matched-key",Zn="CACHE_KEY",Qn="CACHE_RESULT",Qc="GITHUB_REF";class en{saveState(e,t){cr(e,t)}getState(e){return dr(e)}}class tn{saveState(e,t){if(e===Zn)st(jc,t);else if(e===Qn&&t)st(Zc,t)}getState(){return""}}function jn(e,t){let n=[];for(let r of Ue(e,t).split(`
`)){let i=r.startsWith("!")?"!"+r.slice(1).trim():r.trim();if(i)n.push(i)}return n}function Qt(e){return Ue(e).toLowerCase()==="true"}function Cs(e,t){return t.localeCompare(e,void 0,{sensitivity:"accent"})===0}function _s(){if(process.env[Qc])return!0;return oe("Caching requires a branch or tag ref."),!1}function ed(e){let n=e?.message??String(e);if(e instanceof Le)oe(`Failed to save cache: ${n}`);else if(e instanceof de)Z(`Cache save was not reserved: ${n}`);else if(e instanceof dt)oe(`Failed to finalize cache: ${n}`);else if(e instanceof j&&(e.statusCode??0)>=500)ot(`Failed to save cache: ${n}`);else oe(`Failed to save cache: ${n}`)}var ks=(e)=>{oe(`Uncaught exception during cache save: ${e?.message??String(e)}`)};function td(){if(!process.listeners("uncaughtException").includes(ks))process.on("uncaughtException",ks)}async function er(e,t=!1,n={}){try{return await nd(e,n)}catch(r){if(Et(r instanceof Error?r:String(r)),t)process.exit(1)}}async function nd(e,t){let n=t.isCacheFeatureAvailable??an,r=t.restoreCache??us;if(!await n()){oe("Cache service is not available. Skipping restore."),st(bs,"false");return}if(!_s())return;let i=Ue(Es,{required:!0});e.saveState(Zn,i);let s=jn(vs,{required:!0}),a=jn(Yc),o=Qt(Xc),c=Qt(Jc),l=Qt(Ss),d=await r(s,i,a,{lookupOnly:o},l);if(!d){if(c)throw Error(`No cache entry was found for key: ${i}`);else Z(`Cache not found for key: ${i}`);return}e.saveState(Qn,d);let h=Cs(i,d);return st(bs,h?"true":"false"),Z(h?`Cache hit for: ${d}`:`Cache hit for restore-key: ${d}`),d}async function tr(e,t={}){td();try{return await rd(e,t)}catch(n){return ed(n),-1}}async function rd(e,t){let n=t.isCacheFeatureAvailable??an,r=t.saveCache??ws;if(ie("save.lifecycle"),!await n()){ee("save.lifecycle"),oe("Cache service is not available. Skipping save.");return}if(!_s()){ee("save.lifecycle");return}let i=e.getState(Zn)||Ue(Es);if(!i){ee("save.lifecycle"),Z("No cache key was found. Skipping save.");return}let s=e.getState(Qn);if(s&&Cs(i,s)){ee("save.lifecycle"),Z(`Cache hit occurred on the primary key ${i}. Not saving cache.`);return}let a=jn(vs,{required:!0}),o=Qt(Ss),c=or(qc);ee("save.lifecycle");let l=await r(a,i,{uploadChunkSize:c},o);if(l!==-1)Z(`Cache saved successfully (id ${l}).`);return l}async function xs(e){hr();try{switch(e){case"restore":await er(new en,!1);break;case"restore-only":await er(new tn,!1);break;case"save":await tr(new en);break;case"save-only":await tr(new tn);break;default:Et(`Unknown cache action mode: ${e}`)}}finally{mr()}return lr()?1:0}function As(e=process.argv){let t=e[2]??process.env.FAST_CACHE_MODE??"restore";if(t==="restore"||t==="save"||t==="restore-only"||t==="save-only")return t;throw Error(`Unknown cache action mode: ${t}`)}var ad=process.env.FAST_CACHE_STARTUP_TRACE==="1",nr=(e)=>{if(ad)process.stderr.write(`[startup] cli ${e} t=${process.uptime().toFixed(3)}s
`)};nr("entry");async function od(){let e=process.argv.indexOf("--write-fragment");if(e>=0){let r=process.argv[e+1],i=process.argv[e+2],s=process.argv.slice(e+3);await Promise.resolve().then(() => Ts());await Ls(r,i,s);return}let t=process.argv[1];process.env.FAST_CACHE_FRAGMENT_SCRIPT=t&&/\.[cm]?[jt]s$/.test(t)?t:"",process.env.FAST_CACHE_FRAGMENT_READY="1",nr("before runMain");let n=await xs(As());nr("after runMain"),process.exit(n)}od().catch((e)=>{console.error(e),process.exit(1)});
