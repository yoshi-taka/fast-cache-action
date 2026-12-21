var Re=(e,t,r)=>()=>{if(e)try{t=e(e=0)}catch(n){r=[n]}if(r)throw r[0];return t};import{appendFileSync as li}from"node:fs";import{randomUUID as Za}from"node:crypto";function Qa(e){return`INPUT_${e.replace(/ /g,"_").toUpperCase()}`}function mt(e){return e.replace(/%/g,"%25").replace(/\r/g,"%0D").replace(/\n/g,"%0A")}function fi(e){return mt(e).replace(/:/g,"%3A").replace(/,/g,"%2C")}function hi(e,t,r){if(!e)return!1;if(r.includes(`
`)||r.includes("\r")){let n=`ghadelimiter_${Za()}`;li(e,`${t}<<${n}
${r}
${n}
`,"utf8")}else li(e,`${t}=${r}
`,"utf8");return!0}function pt(e,t){let r=process.env[Qa(e)]??"";if(t?.trimWhitespace!==!1)r=r.trim();if(t?.required&&!r)throw Error(`Input required and not supplied: ${e}`);return r}function mi(e){let t=parseInt(pt(e),10);return isNaN(t)||t<0?void 0:t}function Bt(e,t){if(!hi(process.env.GITHUB_OUTPUT,e,t))process.stdout.write(`::set-output name=${fi(e)}::${mt(t)}
`)}function pi(e,t){if(!hi(process.env.GITHUB_STATE,e,t))process.stdout.write(`::save-state name=${fi(e)}::${mt(t)}
`)}function gi(e){return process.env[`STATE_${e}`]??""}function It(e){if(e)process.stdout.write(`::add-mask::${mt(e)}
`)}function Vr(){return process.env.RUNNER_DEBUG==="1"}function de(e){process.stdout.write(`${e}
`)}function fe(e){if(Vr())process.stdout.write(`${e}
`)}function Ee(e){process.stdout.write(`::warning::${mt(e)}
`)}function Dt(e){process.stdout.write(`::error::${mt(e)}
`)}function sr(e){ui=!0,Dt(e instanceof Error?e.message:e)}function yi(){return ui}var ui=!1;var Ge=()=>{};import{appendFileSync as eo}from"node:fs";function or(){try{return process.memoryUsage.rss()}catch{return 0}}function pe(){return Ye}function bi(){if(!Ye)return;Jr=performance.now(),wi=process.cpuUsage(),st=or(),ar.clear(),qr.length=0;for(let e of Object.keys(at))delete at[e];Ut??=setInterval(()=>{let e=or();if(e>st)st=e},50),Ut.unref?.()}function he(e){if(!Ye)return;ar.set(e,performance.now())}function le(e,t){if(!Ye)return;let r=ar.get(e);if(r===void 0)return;ar.delete(e);let n=performance.now();if(qr.push({name:e,startMs:r,endMs:n,bytes:t?.bytes,meta:t?.meta}),t?.bytes!==void 0)at[e]=(at[e]??0)+t.bytes;if(t?.meta)Object.assign(gt,t.meta)}function ue(e,t){if(Ye)at[e]=(at[e]??0)+t}function m(e,t){if(Ye)gt[e]=t}function Ne(e){if(Ye)gt[`mark.${e}Ms`]=Math.round((performance.now()-Jr)*10)/10}function ge(e){if(Ye&&gt[`mark.${e}Ms`]===void 0)Ne(e)}function ki(){if(!Ye)return;let e=or();if(e>st)st=e;let t=process.cpuUsage(wi),r=performance.now()-Jr;try{let a=process.memoryUsage();gt.memoryEnd={heapUsed:a.heapUsed,heapTotal:a.heapTotal,external:a.external,arrayBuffers:a.arrayBuffers,rss:a.rss}}catch{}let n={};for(let a of qr){let o=(a.endMs??performance.now())-a.startMs;n[a.name]=(n[a.name]??0)+o}let i={wallMs:r,cpuUserMs:t.user/1e3,cpuSystemMs:t.system/1e3,peakRssBytes:st,spans:n,bytes:{...at},meta:{...gt}};if(Ut)clearInterval(Ut),Ut=void 0;let s=process.env.FAST_CACHE_METRICS_FILE;if(s)eo(s,`${JSON.stringify(i)}
`,"utf8");fe(`[metrics] wall=${r.toFixed(1)}ms cpu=${(i.cpuUserMs+i.cpuSystemMs).toFixed(1)}ms rss=${Math.round(st/1048576)}MiB`);for(let[a,o]of Object.entries(n).sort((c,l)=>l[1]-c[1]))fe(`[metrics] ${a}=${o.toFixed(1)}ms`);return i}var Ye,qr,at,gt,ar,Jr,wi,st,Ut;var me=Re(()=>{Ge();Ye=!!process.env.FAST_CACHE_METRICS_FILE||process.env.FAST_CACHE_METRICS==="1"||process.env.RUNNER_DEBUG==="1",qr=[],at={},gt={},ar=new Map,Jr=performance.now(),wi=process.cpuUsage(),st=or()});var _i="1.0",xi=10737418240,Mi="github.actions.results.api.v1.CacheService",bt="@actions/cache-6.2.0",Li=2,Ti=5e3,Ri="cache read denied:",Ni="cache write denied:";var _e=()=>{};var Se,Ce,Qe,Xr,zt,ae,V;var Oe=Re(()=>{Se=class Se extends Error{name="ValidationError"};Ce=class Ce extends Error{name="ReserveCacheError"};Qe=class Qe extends Ce{name="CacheWriteDeniedError"};Xr=class Xr extends Error{name="CacheReadDeniedError"};zt=class zt extends Error{name="FinalizeCacheError"};ae=class ae extends Error{name="HttpError";statusCode;constructor(e,t){super(e),this.statusCode=t}};V=class V extends Error{name="ArchiveError"}});import{constants as lr,createGunzip as ro,createGzip as no,createZstdCompress as Oi,createZstdDecompress as io,zstdCompressSync as so}from"node:zlib";import{Transform as ao}from"node:stream";import{spawn as oo,spawnSync as co}from"node:child_process";import{availableParallelism as Fi,cpus as lo}from"node:os";function Pi(e){if(e.length>=4){if(e[0]===40&&e[1]===181&&e[2]===47&&e[3]===253)return"zstd";if(e[0]>=80&&e[0]<=95&&e[1]===42&&e[2]===77&&e[3]===24)return"zstd";if(e[0]===31&&e[1]===139)return"gzip"}return"tar"}function fr(e,t=!1){switch(e){case"zstd":{let r={chunkSize:524288,readableHighWaterMark:524288,writableHighWaterMark:4194304,params:{[lr.ZSTD_d_windowLogMax]:29}};return io(r)}case"gzip":return ro();case"tar":return}}function Bi(e,t){if(e==="gzip")return no({level:mo(t)});let r=process.env.FAST_CACHE_ZSTD_WORKERS,n=r!==void 0?Math.max(0,parseInt(r,10)||0):0,i=process.env.FAST_CACHE_ZSTD_JOB_SIZE,s=i!==void 0?Math.max(0,parseInt(i,10)||0):0,a={level:t??3};if(n>0){let o={[lr.ZSTD_c_nbWorkers]:n};if(s>0)o[lr.ZSTD_c_jobSize]=s;a.params=o}try{return Oi(a)}catch{return Oi({level:t??3})}}function uo(){if(process.env.FAST_CACHE_ZSTD_PROCESS==="0")return!1;if(typeof Bun<"u"&&typeof Bun.which==="function")return Bun.which("zstd")!==null;try{return co("zstd",["--version"],{stdio:"ignore",timeout:5e3}).status===0}catch{return!1}}function Qr(e){Zr=e&&e.enabled?e:null}function en(){let e=process.env.FAST_CACHE_ZSTD_LEVEL;if(e!==void 0){let t=parseInt(e,10);if(Number.isFinite(t))return Math.max(1,Math.min(22,t))}return Zr?.level??3}function fo(){let e=typeof Fi==="function"?Fi():lo().length;if(process.platform==="darwin")return"0";return e>=3?String(e-1):"0"}function ho(){let e=process.env.FAST_CACHE_ZSTD_LONG;if(e===void 0||e==="")return[];let t=Number(e);if(!Number.isFinite(t)||t<=0||t>31)return[];return[`--long=${Math.floor(t)}`]}function tn(e,t={}){if(e==="gzip"||!uo())return null;let r=t.level??en(),n=t.threads??process.env.FAST_CACHE_ZSTD_THREADS;if(n===void 0)n=Zr?.threads==="all"?"0":fo();return["-q",`-${r}`,`-T${n}`,...ho()]}function ur(e,t={}){let r=tn(e,t);if(r)return new Ii(r);let n=t.level??en();return Bi(e,e==="gzip"?void 0:n)}function mo(e){if(e===void 0)return 6;return Math.max(0,Math.min(9,e))}function kt(e){return new Promise((t,r)=>{let n=!1,i=()=>{e.off("drain",a),e.off("error",o)},s=(c)=>{if(n)return;if(n=!0,i(),c)r(c);else t()},a=()=>s(),o=(c)=>s(c);if(e.once("drain",a),e.once("error",o),!e.writableNeedDrain){s();return}queueMicrotask(()=>{if(!e.writableNeedDrain)s()})})}async function*Di(e,t,r){if(t==="gzip"){yield*ot(e,t,r,ur);return}let n=e[Symbol.asyncIterator](),i=[],s=0,a=!1,o=!1;try{while(s<po){let l=await n.next();if(l.done){a=!0;break}i.push(l.value),s+=l.value.byteLength}if(a){o=!0;let l=Buffer.concat(i);i.length=0;let d=so(l,{params:{[lr.ZSTD_c_compressionLevel]:en()}});if(r?.(l.byteLength),d.byteLength>0)yield d;return}async function*c(){for(let l=0;l<i.length;l++)yield i[l];i.length=0;for(;;){let l=await n.next();if(l.done){o=!0;return}yield l.value}}yield*ot(c(),t,r,ur)}finally{if(!o)await n.return?.().catch(()=>{return})}}async function*ot(e,t,r,n=Bi){let i=n(t),s=67108864,a=[],o=0,c=!1,l,d,u=!1,p=!1,f;i.on("data",(h)=>{if(a.push(h),o+=h.byteLength,o>=67108864)c=!0;d?.()}),i.on("error",(h)=>{f=h,u=!0,c=!1,l?.(),l=void 0,d?.()}),i.on("end",()=>{if(!p&&!f)f=Error("compression stream ended before the input was fully written");u=!0,c=!1,l?.(),l=void 0,d?.()});let b=0,y=0,g=(async()=>{try{let h=e[Symbol.asyncIterator]();while(!0){let k=performance.now(),A=await h.next();if(b+=performance.now()-k,A.done)break;let v=A.value;r?.(v.byteLength);while(c)await new Promise((L)=>{l=L});let C=performance.now();if(!i.write(v))await kt(i);y+=performance.now()-C}p=!0,i.end(),m("compressSourceWaitMs",b),m("compressWriteMs",y)}catch(h){i.destroy(h)}})();try{while(!0){while(a.length){let h=a.shift();if(o-=h.byteLength,c&&o<=33554432){c=!1;let k=l;l=void 0,k?.()}yield h}if(u)break;await new Promise((h)=>{d=h})}if(await g,f)throw f}finally{if(c=!1,l?.(),l=void 0,!u)i.destroy();await g.catch(()=>{return})}}var Ii,Zr=null,po=3145728;var ct=Re(()=>{_e();me();Ii=class Ii extends ao{child;constructor(e){super(),this.child=oo("zstd",e,{stdio:["pipe","pipe","ignore"]}),this.child.stdout.on("data",(t)=>{if(!this.push(t))this.child.stdout.pause()}),this.child.on("error",(t)=>this.destroy(t)),this.child.stdin.on("error",(t)=>this.destroy(t))}_read(){this.child.stdout?.resume()}_transform(e,t,r){if(this.child.stdin.write(e))r();else this.child.stdin.once("drain",()=>r())}_flush(e){this.child.stdin.end(),this.child.stdout.once("end",()=>e())}_destroy(e,t){try{this.child.kill("SIGTERM")}catch{}t(e)}}});function $t(e,t,r){if(e[t]===0)return"";let n=t,i=t+r;while(n<i&&e[n]!==0)n++;return e.toString("utf8",t,n)}function xe(e,t,r){if(e[t]&128){let a=(e[t]&64)!==0?-1:0;for(let o=t;o<t+r;o++){let c=o===t?e[o]&127:e[o];a=a*256+c}return a}let n=t+r;while(t<n&&(e[t]===0||e[t]===32))t++;while(n>t&&(e[n-1]===0||e[n-1]===32))n--;let i=0;for(let s=t;s<n;s++){let a=e[s]-48;if(a<0||a>7){let o=parseInt(e.toString("ascii",t,n),8);return Number.isNaN(o)?0:o}i=i*8+a}return i}function Ui(e,t=0,r=!0){if(e.length<z)throw new V("Tar header is shorter than 512 bytes");if(r){let c=xe(e,148,8),l=0,d=0;for(let u=0;u<z;u++){let p=u>=148&&u<156?32:e[u];l+=p,d+=p>127?p-256:p}if(c!==l&&c!==d)throw new V(`Tar header checksum mismatch at offset ${t}: expected ${c}, got ${l}`)}let n=$t(e,0,100),i=$t(e,345,155),s=i?`${i}/${n}`:n,a=String.fromCharCode(e[156]||48),o;switch(a){case"0":case"\x00":case"7":o="file";break;case"1":o="hardlink";break;case"2":o="symlink";break;case"3":o="char";break;case"4":o="block";break;case"5":o="dir";break;case"6":o="fifo";break;case"S":o="file";break;case"x":o="pax";break;case"g":o="globalPax";break;case"L":o="longname";break;case"K":o="longlink";break;default:throw new V(`Unsupported tar type flag '${a}' for entry ${s}`)}return{entry:{name:s,mode:xe(e,100,8)&4095,uid:xe(e,108,8),gid:xe(e,116,8),size:xe(e,124,12),mtime:xe(e,136,12),type:o,linkname:$t(e,157,100),uname:$t(e,265,32),gname:$t(e,297,32),devmajor:xe(e,329,8),devminor:xe(e,337,8),sparse:a==="S"},headerOffset:t}}function rn(e){if(e.length<z)return!1;for(let t=0;t<z;t++)if(e[t]!==0)return!1;return!0}function nn(e){let t=new Map,r=0;while(r<e.length){let n=r;while(n<e.length&&e[n]!==32)n++;if(n>=e.length)break;let i=parseInt(e.toString("ascii",r,n),10);if(!Number.isFinite(i)||i<=0||r+i>e.length)throw new V("Malformed PAX extended header");let s=e.toString("utf8",n+1,r+i-1),a=s.indexOf("=");if(a>0)t.set(s.slice(0,a),s.slice(a+1));r+=i}return t}function zi(e,t){let r=t.get("path");if(r!==void 0)e.name=r;let n=t.get("linkpath");if(n!==void 0)e.linkname=n;let i=t.get("size");if(i!==void 0){let d=Number(i);if(!Number.isFinite(d)||d<0)throw new V(`Invalid PAX size '${i}'`);e.size=d}let s=t.get("mtime");if(s!==void 0){let d=Number(s);if(Number.isFinite(d))e.mtime=d}let a=t.get("uid");if(a!==void 0)e.uid=Number(a)||0;let o=t.get("gid");if(o!==void 0)e.gid=Number(o)||0;let c=t.get("uname");if(c!==void 0)e.uname=c;let l=t.get("gname");if(l!==void 0)e.gname=l;if(t.has("GNU.sparse.size")||t.has("GNU.sparse.map")||t.has("GNU.sparse.major"))e.sparse=!0;return e}function hr(e,t,r,n){if(n.length===0)return;e.write(n,t,r,"utf8")}function dt(e,t,r,n){let i=8**(r-1)-1,s=n;if(s<0)s=0;else if(s>i)s=i;if(Number.isSafeInteger(s)){let o=s;for(let c=t+r-2;c>=t;c--)e[c]=48+o%8,o=Math.floor(o/8);e[t+r-1]=0;return}let a=s.toString(8).padStart(r-1,"0");e.write(a,t,r-1,"ascii"),e[t+r-1]=0}function go(e){let t=0;for(let r=0;r<148;r+=4)t+=e[r]+e[r+1]+e[r+2]+e[r+3];t+=256;for(let r=156;r<z;r+=4)t+=e[r]+e[r+1]+e[r+2]+e[r+3];return t}function yo(e){let t=go(e);for(let r=153;r>=148;r--)e[r]=48+t%8,t=Math.floor(t/8);e[154]=0,e[155]=32}function Ht(e,t){hr(t,0,100,e.name),dt(t,100,8,e.mode&4095),dt(t,108,8,e.uid),dt(t,116,8,e.gid),dt(t,124,12,e.size),dt(t,136,12,Math.max(0,Math.floor(e.mtime))),t[156]=wo(e.type),hr(t,157,100,e.linkname),t.write("ustar",257,6,"ascii"),t[263]=48,t[264]=48,hr(t,265,32,e.uname),hr(t,297,32,e.gname),dt(t,329,8,e.devmajor),dt(t,337,8,e.devminor),yo(t)}function mr(e){let t=Buffer.alloc(z);return Ht(e,t),t}function wo(e){switch(e){case"file":return 48;case"hardlink":return 49;case"symlink":return 50;case"char":return 51;case"block":return 52;case"dir":return 53;case"fifo":return 54;case"pax":return 120;case"globalPax":return 103;case"longname":return 76;case"longlink":return 75}}function vt(e,t){let r=Buffer.byteLength(e)+Buffer.byteLength(t)+3;while(!0){let n=Buffer.byteLength(String(r))+Buffer.byteLength(e)+Buffer.byteLength(t)+3;if(n===r)break;r=n}return Buffer.from(`${r} ${e}=${t}
`,"utf8")}function Gt(e){return Buffer.byteLength(e.name)>100||Buffer.byteLength(e.linkname)>100||e.size>8589934591||e.mtime<0||e.mtime>8589934591||e.uid>2097151||e.gid>2097151}function et(e,t={}){if(!Gt(e))return{preamble:[],header:mr(e)};let r=[];if(Buffer.byteLength(e.name)>100)r.push(vt("path",e.name));if(e.linkname.length>0&&Buffer.byteLength(e.linkname)>100)r.push(vt("linkpath",e.linkname));if(e.size>8589934591)r.push(vt("size",String(e.size)));if(e.mtime<0||e.mtime>8589934591)r.push(vt("mtime",String(e.mtime)));if(e.uid>2097151)r.push(vt("uid",String(e.uid)));if(e.gid>2097151)r.push(vt("gid",String(e.gid)));if(r.length===0)return{preamble:[],header:mr(e)};let n={...e},i=[];if(r.length>0){let s=Buffer.concat(r),o={name:`PaxHeaders/${(t.paxPrefix??"entry").slice(0,80)}`,mode:420,uid:e.uid,gid:e.gid,size:s.length,mtime:e.mtime,type:"pax",linkname:"",uname:e.uname,gname:e.gname,devmajor:0,devminor:0};i.push(mr(o),s);let c=s.length%z;if(c)i.push(Buffer.alloc(z-c));if(n.name=e.name.slice(0,100),n.linkname=e.linkname.slice(0,100),n.size>8589934591)n.size=0;if(n.mtime<0)n.mtime=0;if(n.uid>2097151)n.uid=0;if(n.gid>2097151)n.gid=0}return{preamble:i,header:mr(n)}}var z=512,yu,wu,tt;var Yt=Re(()=>{Oe();yu=20*z,wu=Buffer.alloc(z);tt=Buffer.alloc(z*2)});var fs=`// Native directory walker for the save path.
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
`;var us=()=>{};import{mkdtempSync as uc,opendirSync as fc,rmSync as hc,writeFileSync as mc}from"node:fs";import{createRequire as pc}from"node:module";import{tmpdir as gc}from"node:os";import{join as wn}from"node:path";function wc(){if(typeof Bun>"u")return!1;if(process.env.FAST_CACHE_NATIVE_WALK==="0")return!1;if(process.platform==="linux"&&(process.arch==="x64"||process.arch==="arm64"))return!0;return process.env.FAST_CACHE_NATIVE_WALK==="1"}function bc(e){if(process.env.FAST_CACHE_NATIVE_WALK==="1")return!0;let t=0,r=[...e];while(r.length>0){let n=r.pop(),i;try{i=fc(n)}catch{continue}try{for(;;){let s=i.readSync();if(!s)break;if(t++,t>ms)return!0;if(s.isDirectory())r.push(wn(n,s.name))}}catch{}finally{try{i.closeSync()}catch{}}}return t>ms}function vr(e){if(!wc())return;if(e&&e.length>0&&!bc(e))return;if(Kt!==void 0)return Kt??void 0;let t;try{let{cc:r}=yc("bun:ffi");t=uc(wn(gc(),"fast-cache-"));let n=wn(t,"walk.c");mc(n,fs,{flag:"wx"});let i=r({source:n,symbols:kc});return Kt=vc(i),Kt}catch{Kt=null;return}finally{if(t)hc(t,{recursive:!0,force:!0})}}function vc(e){return{symbols:{walkOpen:(t,r,n,i)=>{let s=e.symbols.walkOpen(Buffer.from(`${t}\x00`),(r?1:0)|(n?2:0)|(i?4:0));return s},walkWorkspace:(t,r)=>e.symbols.walkWorkspace(t,Buffer.from(`${r}\x00`)),walkNext:e.symbols.walkNext,walkClose:e.symbols.walkClose,walkCounter:(t,r)=>Number(e.symbols.walkCounter(t,r))}}}function Vt(e,t){let r=[],n=new DataView(e.buffer,e.byteOffset,t),i=0;while(i+hs<=t){let s=n.getUint8(i),a=n.getUint8(i+2),o=n.getUint32(i+4,!0),c=n.getUint32(i+8,!0),l=n.getUint32(i+12,!0),d=n.getUint32(i+16,!0),u=n.getUint32(i+20,!0),p=n.getUint32(i+24,!0),f=n.getUint32(i+32,!0)*4294967296+n.getUint32(i+28,!0),b=n.getUint32(i+40,!0)*4294967296+n.getUint32(i+36,!0),y=n.getUint32(i+48,!0)*4294967296+n.getUint32(i+44,!0),g=n.getInt32(i+56,!0)*4294967296+n.getUint32(i+52,!0),h=i+hs,k=h+o+1,A=k+p+1;if(A>t)throw Error("Truncated native walk record");let v=e.toString("utf8",h,h+o),C=p?e.toString("utf8",k,k+p):"";r.push({path:v,kind:Ec(s),mode:c,uid:l,gid:d,nlink:u,size:f,ino:b,dev:y,mtime:g,linkname:C,reason:a,errno:s===255?c:0}),i=A}return r}function Ec(e){switch(e){case 0:return"dir";case 1:return"file";case 2:return"symlink";case 3:return"other";case 255:return"error";default:throw Error(`Unknown native walk record kind ${e}`)}}var yc,hs=64,ps,Kt,ms=2048,kc;var bn=Re(()=>{us();yc=pc(import.meta.url),ps={getdentsNs:0,statNs:1,sortNs:2,pathNs:3,openNs:4,readlinkNs:5,getdentsCalls:6,statCalls:7,openCalls:8,closeCalls:9,readlinkCalls:10,records:11,readNs:12,readWaitNs:13,readCalls:14,readBytes:15,encodeNs:16,summaryEntries:17,summaryFiles:18,summaryDirs:19,summarySymlinks:20,summaryHardlinks:21,summaryBytes:22,fstatNs:23,fstatCalls:24,pax:25,paxBytes:26};kc={walkOpen:{args:["ptr","i32"],returns:"i32"},walkWorkspace:{args:["i32","ptr"],returns:"void"},walkNext:{args:["i32","ptr","i32"],returns:"i32"},walkClose:{args:["i32"],returns:"void"},walkCounter:{args:["i32","i32"],returns:"u64"}}});import{closeSync as ws,constants as gs,createReadStream as Sc,lstatSync as Cc,openSync as kn,readdirSync as Ac,readSync as bs,readlinkSync as _c}from"node:fs";import*as oe from"node:path";function Sr(){let e=process.env.FAST_CACHE_PLACEMENT?.trim().toLowerCase();if(!e||e==="0"||e==="off"||e==="none")return null;if(ys.has(e))return e;throw Error(`Unknown FAST_CACHE_PLACEMENT=${e} (supported: ${[...ys].join(", ")})`)}function ks(e){return e.roots.length===1&&!e.linkedFilesOnly&&!e.deferLinkedPath&&!e.reemitParentDirs&&e.emitEnd!==!1}function Rc(e,t){if(oe.sep==="/"&&e.startsWith(t)&&e[t.length]==="/")return e.slice(t.length+1);let r=oe.relative(t,e),n=r===""?".":r;if(n.startsWith(`..${oe.sep}`)||n==="..")n=e;return n.split(oe.sep).join("/")}function vs(e){return e.endsWith("/")?e.replace(/\/+$/,""):e}function qt(e){let t=oe.posix.basename(vs(e)).toLowerCase();if(!t||t.startsWith(".")&&t.indexOf(".",1)<0)return"";if(t.endsWith(".d.ts"))return"d.ts";if(t.endsWith(".d.mts")||t.endsWith(".d.cts"))return t.slice(t.lastIndexOf(".",t.length-5)+1);let r=t.lastIndexOf(".");if(r<=0||r===t.length-1)return"";return t.slice(r+1)}function Ct(e){return oe.posix.basename(vs(e)).toLowerCase()}function Er(e){if(e<=0)return"000";return String(Math.floor(Math.log2(e))).padStart(3,"0")}function Jt(e,t=8){return String(e).padStart(t,"0")}function Nc(e){let t=performance.now(),r=[],{roots:n,workspace:i}=e,s=(c)=>{r.push({index:r.length,absolute:c.path,name:Rc(c.path,i),kind:c.kind,mode:c.mode,uid:c.uid,gid:c.gid,nlink:c.nlink,size:c.size,ino:c.ino,dev:c.dev,mtime:c.mtime,linkname:c.linkname})},a=vr(n),o=!1;if(a){o=!0;let c=Buffer.allocUnsafe(262144);try{for(let l of[...n].sort()){let d=a.symbols.walkOpen(l,!1,!1,!1);if(d<0){if(d===-2||d===-20)continue;throw Error(`Cannot walk ${l} (native error ${d})`)}try{a.symbols.walkWorkspace(d,i);for(;;){let u=a.symbols.walkNext(d,c,c.length);if(u===0)break;if(u<0)throw Error(`Cannot walk ${l} (native error ${u})`);for(let p of Vt(c,u)){if(p.kind==="error")throw Error(`Cannot access ${p.path}: errno ${-p.errno}`);s({path:p.path,kind:p.kind,mode:p.mode,uid:p.uid,gid:p.gid,nlink:p.nlink,size:p.size,ino:p.ino,dev:p.dev,mtime:p.mtime,linkname:p.linkname})}}}finally{a.symbols.walkClose(d)}}}finally{}}else{let c=[...n].sort().reverse();while(c.length>0){let l=c.pop(),d;try{d=Cc(l)}catch(b){let y=b.code;if(y==="ENOENT"||y==="ENOTDIR")continue;throw b}let u=d.mode&xc,p=u===Mc?"dir":u===Lc?"file":u===Tc?"symlink":"other",f="";if(p==="symlink")try{f=_c(l)}catch(b){let y=b.code;if(y==="ENOENT"||y==="ENOTDIR")continue;throw b}if(s({path:l,kind:p,mode:d.mode,uid:d.uid,gid:d.gid,nlink:d.nlink,size:d.size,ino:d.ino,dev:d.dev,mtime:Math.floor(d.mtimeMs/1e3),linkname:f}),p==="dir"){let b;try{b=Ac(l)}catch(y){let g=y.code;if(g==="ENOENT"||g==="ENOTDIR"||g==="EACCES")continue;throw y}b.sort();for(let y=b.length-1;y>=0;y--)c.push(oe.join(l,b[y]))}}}return{entries:r,metadataMs:performance.now()-t,usedNative:o}}function En(e){let t=e.map(()=>[]),r=new Map;for(let n of e)if(n.kind==="dir"){let i=oe.resolve(n.absolute);if(!r.has(i))r.set(i,n.index)}for(let n of e){let i=oe.dirname(oe.resolve(n.absolute)),s=new Set;while(i&&i!=="."&&i!=="/"&&!s.has(i)){s.add(i);let a=r.get(i);if(a!==void 0&&a!==n.index)t[n.index].push(a);let o=oe.dirname(i);if(o===i)break;i=o}}return t}function Sn(e,t,r){let n=e.length,i=new Int32Array(n),s=Array.from({length:n},()=>[]);for(let u=0;u<n;u++){i[u]=t[u].length;for(let p of t[u])s[p].push(u)}let a=[],o=(u,p)=>{if(r[u]!==r[p])return r[u]<r[p];return u<p},c=(u)=>{a.push(u);let p=a.length-1;while(p>0){let f=p-1>>1;if(!o(a[p],a[f]))break;[a[p],a[f]]=[a[f],a[p]],p=f}},l=()=>{let u=a[0],p=a.pop();if(a.length>0){a[0]=p;let f=0;for(;;){let b=f*2+1,y=b+1,g=f;if(b<a.length&&o(a[b],a[g]))g=b;if(y<a.length&&o(a[y],a[g]))g=y;if(g===f)break;[a[f],a[g]]=[a[g],a[f]],f=g}}return u};for(let u=0;u<n;u++)if(i[u]===0)c(u);let d=[];while(a.length>0){let u=l();d.push(u);for(let p of s[u])if(--i[p]===0)c(p)}if(d.length!==n){let u=new Set(d);for(let p=0;p<n;p++)if(!u.has(p))d.push(p)}return d}function Oc(e){let t=new Map,r=new Map;for(let o of e)r.set(oe.resolve(o.absolute),o.index);for(let o of e){let c=oe.dirname(oe.resolve(o.absolute));if(!r.has(c))continue;let l=t.get(c);if(l)l.push(o.index);else t.set(c,[o.index])}let n=e.filter((o)=>!r.has(oe.dirname(oe.resolve(o.absolute)))).map((o)=>o.index),i=[],s=(o)=>{if(o.kind==="dir")return`1\x00${Ct(o.name)}`;return`0\x00${qt(o.name)}\x00${Ct(o.name)}\x00${Er(o.size)}\x00${o.name}`},a=(o)=>{let c=e[o];if(i.push(o),c.kind!=="dir")return;let l=t.get(oe.resolve(c.absolute));if(!l)return;l.sort((d,u)=>{let p=s(e[d]),f=s(e[u]);if(p!==f)return p<f?-1:1;return d-u});for(let d of l)a(d)};for(let o of n)a(o);return i}function Fc(e){let t=globalThis.Bun;if(t?.hash?.xxHash32)return t.hash.xxHash32(e)>>>0;let r=2166136261;for(let n=0;n<e.length;n++)r^=e[n],r=Math.imul(r,16777619);return r>>>0}function Pc(e,t){if(t<=0)return[];let r=4096,n=[0,Math.floor(t/3),Math.floor(t*2/3),Math.max(0,t-r)],i=[...new Set(n)],s=[],a=kn(e,vn);try{for(let o of i){let c=Math.min(r,t-o);if(c<=0)continue;let l=Buffer.allocUnsafe(c),d=bs(a,l,0,c,o);if(d>0)s.push(Fc(l.subarray(0,d)))}}finally{ws(a)}return s.sort((o,c)=>o-c)}function Bc(e,t){let r=En(e),n=Array(e.length),i=[],s=0,a=new Map,o=new Map;for(let y of e){if(y.kind!=="file"||y.size<t)continue;let g=`${y.dev}:${y.ino}`,h=o.get(g);if(h){a.set(y.index,h);continue}let k=Pc(y.absolute,y.size);s+=Math.min(y.size,16384),o.set(g,k),a.set(y.index,k),i.push(y.index)}let c=Array.from({length:e.length},(y,g)=>g),l=(y)=>{let g=y;while(c[g]!==g)c[g]=c[c[g]],g=c[g];return g},d=(y,g)=>{let h=l(y),k=l(g);if(h!==k)c[k]=h};for(let y=0;y<4;y++){let g=y*2,h=new Map;for(let k of i){let A=a.get(k);if(A.length<g+2)continue;let v=`${A[g]},${A[g+1]}`,C=h.get(v);if(C===void 0)h.set(v,k);else d(C,k)}}let u=new Map;for(let y of i){let g=l(y),h=u.get(g);if(h)h.push(y);else u.set(g,[y])}let p=[...u.values()].sort((y,g)=>Math.min(...y)-Math.min(...g)),f=0,b=0;for(let y=0;y<p.length;y++){let g=p[y];if(g.length>1)f+=g.length,b++;g.sort((h,k)=>{let A=e[h],v=e[k];if(A.size!==v.size)return v.size-A.size;let C=Ct(A.name),L=Ct(v.name);if(C!==L)return C<L?-1:1;return h-k});for(let h=0;h<g.length;h++)n[g[h]]=`1\x00l\x00${Jt(y)}\x00${Jt(h,4)}\x00${e[g[h]].name}`}for(let y of e){if(n[y.index]!==void 0)continue;if(y.kind==="dir")n[y.index]=`0\x00${y.name}`;else n[y.index]=`1\x00s\x00${Jt(y.index)}\x00${y.name}`}return{order:Sn(e,r,n),sampledBytes:s,similarFiles:f,similarityGroups:b}}function Ic(e,t){if(t==="pass")return{order:e.map((i)=>i.index)};if(t==="dir")return{order:Oc(e)};if(t==="window"){let i=Math.max(2,parseInt(process.env.FAST_CACHE_PLACEMENT_WINDOW??"128",10)||128),s=En(e),a=e.map((o)=>{let c=Math.floor(o.index/i);if(o.kind==="dir")return`${Jt(c)}\x000\x00${o.name}`;return`${Jt(c)}\x001\x00${qt(o.name)}\x00${Er(o.size)}\x00${Ct(o.name)}\x00${o.name}`});return{order:Sn(e,s,a)}}if(t==="large"){let i=Math.max(.25,parseFloat(process.env.FAST_CACHE_PLACEMENT_LARGE_MIB??"1")||1),s=Bc(e,Math.floor(i*1024*1024));return{order:s.order,sampledBytes:s.sampledBytes,largeFiles:e.filter((a)=>a.kind==="file"&&a.size>=i*1024*1024).length,similarFiles:s.similarFiles,similarityGroups:s.similarityGroups}}let r=En(e),n=Array(e.length);for(let i of e){if(i.kind==="dir"){n[i.index]=`0\x00${i.name}`;continue}let s=i.name;if(t==="path")n[i.index]=`1\x00${s}`;else if(t==="ext")n[i.index]=`1\x00${qt(s)}\x00${s}`;else if(t==="sizeext")n[i.index]=`1\x00${Er(i.size)}\x00${qt(s)}\x00${s}`;else n[i.index]=`1\x00${Ct(s)}\x00${qt(s)}\x00${Er(i.size)}\x00${s}`}return{order:Sn(e,r,n)}}async function*Es(e){let t=Sr();if(!t)throw Error("createOrderedTarStream called without FAST_CACHE_PLACEMENT");let{entries:r,metadataMs:n,usedNative:i}=Nc(e),s=performance.now(),a=Ic(r,t),o=performance.now()-s;if(m("orderedPlacement",t),m("orderedMetadataMs",Math.round(n)),m("orderedSortMs",Math.round(o)),m("orderedNativeMetadata",i),m("orderedEntries",r.length),a.sampledBytes!==void 0)m("orderedSampledBytes",a.sampledBytes);if(a.largeFiles!==void 0)m("orderedLargeFiles",a.largeFiles);if(a.similarFiles!==void 0)m("orderedSimilarFiles",a.similarFiles);if(a.similarityGroups!==void 0)m("orderedSimilarityGroups",a.similarityGroups);let c={entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0},l=262144,d=Buffer.alloc(l),u=0,p=function*(){if(u===0)return;let g=d.subarray(0,u);d=Buffer.alloc(l),u=0,yield g},f=function*(g){if(g.byteLength>=l){yield*p(),yield g;return}if(u+g.byteLength>l)yield*p();d.set(g,u),u+=g.byteLength},b=function*(g){if(!Gt(g)){if(u+z>l)yield*p();d.fill(0,u,u+z),Ht(g,d.subarray(u,u+z)),u+=z;return}let h=et(g,{paxPrefix:oe.posix.basename(g.name)||"entry"});for(let k of h.preamble)yield*f(k);yield*f(h.header)},y=new Map;for(let g of a.order){e.signal?.throwIfAborted();let h=r[g],k={name:h.name,mode:h.mode&4095,uid:h.uid,gid:h.gid,size:0,mtime:h.mtime,type:"file",linkname:"",uname:"",gname:"",devmajor:0,devminor:0};if(h.kind==="dir"){let C={...k,name:h.name.endsWith("/")?h.name:`${h.name}/`,type:"dir"};c.entries++,c.directories++,e.onEntry?.(C),yield*b(C);continue}if(h.kind==="symlink"){let C={...k,mode:511,type:"symlink",linkname:h.linkname};c.entries++,c.symlinks++,e.onEntry?.(C),yield*b(C);continue}if(h.kind!=="file")continue;if(h.nlink>1){let C=`${h.dev}:${h.ino}`,L=y.get(C);if(L!==void 0&&L!==h.name){let _={...k,type:"hardlink",linkname:L};c.entries++,c.hardlinks++,e.onEntry?.(_),yield*b(_);continue}if(L===void 0)y.set(C,h.name)}let A={...k,size:h.size,type:"file"};c.entries++,c.files++,e.onEntry?.(A),e.onFileBytes?.(h.size),c.uncompressedBytes+=h.size,yield*b(A);let v=Math.ceil(h.size/z)*z;if(v<=l){if(u+v>l)yield*p();if(h.size>0){let C=kn(h.absolute,vn);try{let L=0;while(L<h.size){let _=bs(C,d,u+L,h.size-L,null);if(_<=0)break;L+=_}}finally{ws(C)}}u+=v}else{yield*p();let C=kn(h.absolute,vn),L=Sc(h.absolute,{fd:C,autoClose:!0,highWaterMark:262144}),_=h.size;for await(let q of L){e.signal?.throwIfAborted();let D=q,G=Math.min(D.length,_);if(G>0)_-=G,yield G===D.length?D:D.subarray(0,G);if(_<=0)break}if(L.destroy(),await L.cancel?.().catch(()=>{return}),_>0){let q=Buffer.alloc(Math.min(_,1048576));while(_>0){let D=Math.min(_,q.length);_-=D,yield q.subarray(0,D)}}let B=h.size%z;if(B!==0)yield Buffer.alloc(z-B)}}if(u>0)yield*p();if(e.emitEnd!==!1)yield tt;e.onStats?.(c)}var ys,xc=61440,Mc=16384,Lc=32768,Tc=40960,vn;var Ss=Re(()=>{me();bn();Yt();ys=new Set(["pass","dir","window","large","path","ext","sizeext","basename"]);vn=gs.O_RDONLY|(gs.O_NOFOLLOW??0)});import{closeSync as _n,constants as Cs,createReadStream as xs,lstatSync as At,mkdtempSync as Dc,openSync as xn,opendirSync as Uc,readFileSync as Ms,readdirSync as Xt,readlinkSync as Ls,readSync as zc,rmSync as As}from"node:fs";import{spawn as Wc}from"node:child_process";import{cpus as $c,tmpdir as Hc}from"node:os";import{open as Gc}from"node:fs/promises";import*as se from"node:path";class Ts{depth;items=[];getters=[];putters=[];closed=!1;error;constructor(e){this.depth=e}async push(e){if(this.closed)throw this.error??Error("queue closed");if(this.getters.length>0){this.getters.shift()(e);return}if(this.items.length<this.depth){this.items.push(e);return}await new Promise((t,r)=>{this.putters.push({item:e,resolve:t,reject:r})})}shift(){if(this.items.length>0){let e=this.items.shift(),t=this.putters.shift();if(t)this.items.push(t.item),t.resolve();return Promise.resolve(e)}if(this.closed)return this.error?Promise.reject(this.error):Promise.resolve(void 0);return new Promise((e)=>this.getters.push(e))}close(e){if(this.closed)return;this.closed=!0,this.error=e;for(let t of this.getters.splice(0))t(void 0);for(let t of this.putters.splice(0))t.reject(e??Error("queue closed"))}}function _t(e,t){if(se.sep==="/"&&e.startsWith(t)&&e[t.length]==="/")return e.slice(t.length+1);let r=se.relative(t,e),n=r===""?".":r;if(n.startsWith(`..${se.sep}`)||n==="..")n=e;return n.split(se.sep).join("/")}function Ke(e){return Math.floor(e.mtimeMs/1e3)}function jc(e){return(e&Mn)===Vc}function Cn(e){return(e&Mn)===qc}function Xc(e){return(e&Mn)===Jc}function jt(e,t){let r=-e,n=Zc[r]??"EWALK",i=Error(`Cannot access ${t}: ${n} (errno ${r})`);return i.code=n,i.errno=r,i.path=t,i}function _s(e){let t=xn(e,Ar);try{return Ms(t)}finally{_n(t)}}async function Qc(e){let t=await Gc(e,Ar);try{return new Uint8Array(await t.readFile())}finally{await t.close()}}function Rs(e){let t=xn(e,Ar);try{return xs(e,{fd:t,autoClose:!0,highWaterMark:262144})}catch(r){throw _n(t),r}}async function*An(e,t=262144){let r=Buffer.allocUnsafe(t),n=0;for await(let i of e){if(n===0&&i.byteLength>=t){yield i;continue}let s=0;while(s<i.byteLength){let a=Math.min(i.byteLength-s,t-n);if(r.set(i.subarray(s,s+a),n),n+=a,s+=a,n===t)yield r,r=Buffer.allocUnsafe(t),n=0}}if(n>0)yield r.subarray(0,n)}async function*ed(e){yield*An(nd(e))}function Ns(){let e=process.env.FAST_CACHE_SYNC_READ;return e===void 0||e==="auto"?process.platform==="linux":e==="1"}function td(e,t){let r=0,n=[...e];while(n.length>0){let i=n.pop(),s;try{s=Uc(i)}catch{continue}try{for(;;){let a=s.readSync();if(!a)break;if(r++,r>t)return!1;if(a.isDirectory())n.push(se.join(i,a.name))}}catch{}finally{try{s.closeSync()}catch{}}}return!0}function _r(e){if(e.linkedFilesOnly||e.reemitParentDirs)return Cr(e);if(!Ns()&&process.platform==="darwin"&&(process.env.FAST_CACHE_SYNC_READ===void 0||process.env.FAST_CACHE_SYNC_READ==="auto")&&td(e.roots,1024))return Cr(e);return ed(e)}function rd(e){return process.env.FAST_CACHE_NATIVE_ENCODE!=="0"&&!e.onEntry&&!e.linkedFilesOnly&&(!e.deferLinkedPath||e.disjointRoots===!0)&&!e.reemitParentDirs&&(e.roots.length===1||e.disjointRoots===!0)}async function*Cr(e){let{workspace:t,roots:r,signal:n}=e,i=new Set,s=new Set,a=new Map,o={entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0},c=Math.max(0,parseInt(process.env.FAST_CACHE_GC_EVERY??"0",10)),l=0,d=pe(),u=0,p=0,f=Math.max(0,parseInt(process.env.FAST_CACHE_SAVE_GC??"0",10))*1024*1024,b=0;function y(F){if(f<=0)return;if(b+=F,b>=f)b=0,globalThis.Bun?.gc?.(!0)}let g=262144,h=Buffer.alloc(g),k=0;function A(){let F=h.subarray(0,k);return y(F.length),h=Buffer.alloc(g),k=0,F}function*v(F){let S=et(F,{paxPrefix:se.basename(F.name)||"entry"});for(let N of[...S.preamble,S.header]){if(k&&k+N.length>g)yield A();if(N.length>g)yield N;else h.set(N,k),k+=N.length}}let C;function*L(F){if(!e.reemitParentDirs)return;let S=se.dirname(F);if(S===C)return;C=S;let N;try{N=At(S)}catch{return}if(!N.isDirectory())return;let j=_t(S,t),E={name:j.endsWith("/")?j:`${j}/`,mode:N.mode&4095,uid:N.uid,gid:N.gid,size:0,mtime:Ke(N),type:"dir",linkname:"",uname:"",gname:"",devmajor:0,devminor:0};o.entries++,o.directories++,e.onEntry?.(E),yield*v(E)}async function*_(F,S){let N=Rs(F),j=N[Symbol.asyncIterator](),E=S;for(;;){let M=d?performance.now():0,T=await j.next();if(d)p+=performance.now()-M;if(T.done)break;let O=T.value;n?.throwIfAborted();let R=Math.min(O.length,E);if(R>0)E-=R,yield R===O.length?O:O.subarray(0,R);if(E<=0)break}if(N.destroy?.(),await N.cancel?.().catch(()=>{return}),E>0){let M=Buffer.alloc(Math.min(E,1048576));while(E>0){let T=Math.min(E,M.length);E-=T,yield M.subarray(0,T)}}}let B=r.length>1&&!e.disjointRoots,q=[],D,G=0;function I(F,S){if(q.length=0,D=void 0,G=0,e.linkedFilesOnly&&!Cn(S.mode))throw Error(`Hardlinked file changed type during save: ${F}`);if(e.deferLinkedPath&&S.nlink>1&&Cn(S.mode))return e.deferLinkedPath(F),!1;let N=_t(F,t);if(B){if(i.has(N))return!1;i.add(N)}if(jc(S.mode)){let T={name:N.endsWith("/")?N:`${N}/`,mode:S.mode&4095,uid:S.uid,gid:S.gid,size:0,mtime:S.mtime,type:"dir",linkname:"",uname:"",gname:"",devmajor:0,devminor:0};o.entries++,o.directories++,e.onEntry?.(T);for(let O of v(T))q.push(O);return!0}if(Xc(S.mode)){let T={name:N,mode:511,uid:S.uid,gid:S.gid,size:0,mtime:S.mtime,type:"symlink",linkname:S.linkname??Ls(F),uname:"",gname:"",devmajor:0,devminor:0};o.entries++,o.symlinks++,e.onEntry?.(T);for(let O of v(T))q.push(O);return!1}if(!Cn(S.mode))return!1;if(S.nlink>1){let T=`${S.dev}:${S.ino}`,O=a.get(T);if(O!==void 0&&O!==N){let R={name:N,mode:S.mode&4095,uid:S.uid,gid:S.gid,size:0,mtime:S.mtime,type:"hardlink",linkname:O,uname:"",gname:"",devmajor:0,devminor:0};for(let K of L(F))q.push(K);o.entries++,o.hardlinks++,e.onEntry?.(R);for(let K of v(R))q.push(K);return!1}a.set(T,N)}let j=S.size,E={name:N,mode:S.mode&4095,uid:S.uid,gid:S.gid,size:j,mtime:S.mtime,type:"file",linkname:"",uname:"",gname:"",devmajor:0,devminor:0};for(let T of L(F))q.push(T);o.entries++,o.files++,e.onEntry?.(E),e.onFileBytes?.(j),o.uncompressedBytes+=j;let M=Math.ceil(j/z)*z;if(!Gt(E)){if(k+z>g)q.push(A());Ht(E,h.subarray(k,k+z)),k+=z}else for(let T of v(E))q.push(T);if(M<=g){if(k+M>g)q.push(A());if(j){let T=d?performance.now():0,O=xn(F,Ar);try{let R=0;while(R<j){let K=zc(O,h,k+R,j-R,null);if(!K)break;R+=K}}finally{_n(O)}if(d)u+=performance.now()-T}k+=M}else{if(k)q.push(A());D=_(F,j),G=M-j}if(c>0&&++l%c===0){let T=globalThis.Bun;if(typeof T?.gc==="function")T.gc(!0)}return!1}let W=performance.now(),x=vr(r);m("nativeWalk",x!==void 0);let U=0,ie=0,H={},Z=Object.entries(ps);if(x&&rd(e)){m("nativeWalkEncode",!0);let F=()=>Buffer.allocUnsafe(1048576),S={},N={},j={};for(let T of[...r].sort()){if(n?.throwIfAborted(),B){if(s.has(T))continue;s.add(T)}let O=x.symbols.walkOpen(T,d,!0,e.deferLinkedPath!==void 0);if(O<0){if(O===-2||O===-20)continue;throw jt(O,T)}x.symbols.walkWorkspace(O,t);try{for(;;){let R=F(),K=x.symbols.walkNext(O,R,R.length);if(K===0)break;if(K<0)throw jt(K,T);y(K);let ne=0;while(ne+8<=K){let ye=R[ne],ce=R.readUInt32LE(ne+4),we=ne+8;if(we+ce>K)throw Error("Truncated native encode segment");if(ye===0){if(ce)yield R.subarray(we,we+ce)}else for(let ve of Vt(R.subarray(we,we+ce),ce)){let be=ve.reason,Le=d?performance.now():0;I(ve.path,ve);for(let it of q)yield it;if(D){for await(let it of D)yield it;if(G)yield Buffer.alloc(G)}if(k)yield A();if(S[be]=(S[be]??0)+1,N[be]=(N[be]??0)+ve.size,d)j[be]=(j[be]??0)+performance.now()-Le}ne=we+ce}}}finally{for(let[R,K]of Z){let ne=x.symbols.walkCounter(O,K);H[R]=(H[R]??0)+ne}x.symbols.walkClose(O)}}let E=H.summaryBytes??0;if(E)e.onFileBytes?.(E);o.entries+=H.summaryEntries??0,o.files+=H.summaryFiles??0,o.directories+=H.summaryDirs??0,o.symlinks+=H.summarySymlinks??0,o.hardlinks+=H.summaryHardlinks??0,o.uncompressedBytes+=E;let M=["none","error","type","hardlink","meta","fd"];for(let[T,O]of Object.entries(S)){let R=M[Number(T)]??`reason${T}`;m(`fallback.${R}.count`,O),m(`fallback.${R}.bytes`,N[Number(T)]??0),m(`fallback.${R}.ms`,j[Number(T)]??0)}}else if(x){let F=Buffer.allocUnsafe(262144);for(let S of[...r].sort()){if(n?.throwIfAborted(),B){if(s.has(S))continue;s.add(S)}let N=x.symbols.walkOpen(S,d);if(N<0){if(N===-2||N===-20)continue;throw jt(N,S)}try{for(;;){let j=d?performance.now():0,E=x.symbols.walkNext(N,F,F.length);if(d)U+=performance.now()-j;if(E===0)break;if(E<0)throw jt(E,S);let M=d?performance.now():0,T=Vt(F,E);if(d)ie+=performance.now()-M;for(let O of T){if(n?.throwIfAborted(),O.kind==="error")throw jt(-O.errno,O.path);I(O.path,O);for(let R of q)yield R;if(D){if(yield*D,G)yield Buffer.alloc(G)}}}}finally{if(d)for(let[j,E]of Z)H[j]=(H[j]??0)+x.symbols.walkCounter(N,E);x.symbols.walkClose(N)}}}else{let F=[...r].sort().reverse();while(F.length>0){n?.throwIfAborted();let S=F.pop();if(B){if(s.has(S))continue;s.add(S)}let N;try{N=At(S)}catch(M){let T=M.code;if(T==="ENOENT"||T==="ENOTDIR")continue;throw M}let j=I(S,{mode:N.mode,size:N.size,uid:N.uid,gid:N.gid,mtime:Ke(N),nlink:N.nlink,ino:N.ino,dev:N.dev});for(let M of q)yield M;if(D){if(yield*D,G)yield Buffer.alloc(G)}if(!j)continue;let E;try{E=Xt(S)}catch(M){let T=M.code;if(T==="ENOENT"||T==="ENOTDIR"||T==="EACCES")continue;throw M}E.sort();for(let M=E.length-1;M>=0;M--)F.push(se.sep==="/"&&S!=="/"?`${S}/${E[M]}`:se.join(S,E[M]))}}if(d){m("nativeWalkFfiMs",U),m("nativeWalkDecodeMs",ie),m("saveReadMs",u),m("saveLargeReadMs",p);for(let[F,S]of Object.entries(H))m(`nativeWalk.${F}`,S)}if(k)yield h.subarray(0,k);if(e.emitEnd!==!1)yield tt;if(pe())m("iterativeWalkMs",performance.now()-W);e.onStats?.(o)}async function*nd(e){let{workspace:t,roots:r,signal:n}=e,i=new Ts(Math.max(1,parseInt(process.env.FAST_CACHE_PREFETCH??String(Kc),10))),s={entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0},a=Math.max(0,parseInt(process.env.FAST_CACHE_GC_EVERY??"0",10)),o=Ns(),c=pe();if(o){yield*Cr(e);return}let l=0,d=performance.now(),u=0,p=(async()=>{let h=new Set,k=new Set,A=new Map,v=async(C)=>{n?.throwIfAborted();let L=se.resolve(C);if(k.has(L))return;k.add(L);let _;try{_=At(L)}catch(G){let I=G.code;if(I==="ENOENT"||I==="ENOTDIR")return;throw G}if(e.linkedFilesOnly&&!_.isFile())throw Error(`Hardlinked file changed type during save: ${L}`);if(e.deferLinkedPath&&_.nlink>1&&_.isFile()){e.deferLinkedPath(L);return}let B=_t(L,t);if(h.has(B))return;if(h.add(B),_.isDirectory()){let I={name:B.endsWith("/")?B:`${B}/`,mode:_.mode&4095,uid:_.uid,gid:_.gid,size:0,mtime:Ke(_),type:"dir",linkname:"",uname:"",gname:"",devmajor:0,devminor:0};s.entries++,s.directories++,e.onEntry?.(I),await i.push(I);let W;try{W=Xt(L)}catch(x){let U=x.code;if(U==="ENOENT"||U==="ENOTDIR"||U==="EACCES")return;throw x}W.sort();for(let x of W)await v(se.join(L,x));return}if(_.isSymbolicLink()){let G=Ls(L),I={name:B,mode:511,uid:_.uid,gid:_.gid,size:0,mtime:Ke(_),type:"symlink",linkname:G,uname:"",gname:"",devmajor:0,devminor:0};s.entries++,s.symlinks++,e.onEntry?.(I),await i.push(I);return}if(!_.isFile())return;if(_.nlink>1){let G=`${_.dev}:${_.ino}`,I=A.get(G);if(I!==void 0){let W={name:B,mode:_.mode&4095,uid:_.uid,gid:_.gid,size:0,mtime:Ke(_),type:"hardlink",linkname:I,uname:"",gname:"",devmajor:0,devminor:0};s.entries++,s.hardlinks++,e.onEntry?.(W),await i.push(W);return}A.set(G,B)}let q=_.size,D={name:B,mode:_.mode&4095,uid:_.uid,gid:_.gid,size:q,mtime:Ke(_),type:"file",linkname:"",uname:"",gname:"",devmajor:0,devminor:0,absolute:L};if(q<=Yc)if(o)if(c){let G=performance.now();D.data=_s(L),u+=performance.now()-G}else D.data=_s(L);else D.prefetch=Qc(L),D.prefetch.catch(()=>{return});s.entries++,s.files++,e.onEntry?.(D),await i.push(D)};try{let C=[...r].sort();for(let L of C)await v(L);i.close(),m("producerMs",performance.now()-d),m("producerReadMs",u)}catch(C){throw i.close(C),C}})();function*f(h){let k=et(h,{paxPrefix:se.basename(h.name)||"entry"});for(let A of k.preamble)yield A;yield k.header}let b=async function*(h,k){if(k===0)return;let A=Rs(h),v=k;for await(let C of A){n?.throwIfAborted();let L=C,_=Math.min(L.length,v);if(_>0)v-=_,yield _===L.length?L:L.subarray(0,_);if(v<=0)break}if(A.destroy?.(),await A.cancel?.().catch(()=>{return}),v>0){let C=Buffer.alloc(Math.min(v,1048576));while(v>0){let L=Math.min(v,C.length);v-=L,yield C.subarray(0,L)}}},y=0,g=performance.now();try{while(!0){let h=await i.shift();if(!h)break;n?.throwIfAborted();for(let v of f(h))yield v;if(h.type!=="file")continue;e.onFileBytes?.(h.size),s.uncompressedBytes+=h.size;let k=0;if(h.data){let v=h.data,C=Math.min(v.byteLength,h.size);if(C>0)k=C,yield C===v.byteLength?v:v.subarray(0,C)}else if(h.prefetch){let v=c?performance.now():0,C=await h.prefetch;if(c)y+=performance.now()-v;let L=Math.min(C.byteLength,h.size);if(L>0)k=L,yield L===C.byteLength?C:C.subarray(0,L)}else if(h.absolute)for await(let v of b(h.absolute,h.size))k+=v.byteLength,yield v;if(k<h.size){let v=h.size-k,C=Buffer.alloc(Math.min(v,1048576));while(v>0){let L=Math.min(v,C.length);v-=L,yield C.subarray(0,L)}}let A=h.size%z;if(A!==0)yield Buffer.alloc(z-A);if(a>0&&++l%a===0){let v=globalThis.Bun;if(typeof v?.gc==="function")v.gc(!0)}}if(e.emitEnd!==!1)yield tt;m("consumerMs",performance.now()-g),m("consumerReadMs",y),e.onStats?.(s)}finally{i.close(),await p.catch(()=>{return})}}function Ln(e,t,r){return Cr({workspace:e.workspace,roots:t,signal:e.signal,disjointRoots:!0,linkedFilesOnly:!0,reemitParentDirs:!0,emitEnd:!1,onEntry:e.onEntry,onStats:(n)=>xr(r,n)})}function id(){return{entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0}}function Tn(e){try{let t=JSON.parse(Ms(e,"utf8"));if(!Array.isArray(t.linkedPaths)||!t.stats)throw Error("Invalid fragment sidecar");return t}catch(t){throw Error(`Cannot read fragment metadata: ${e}`,{cause:t})}}function xr(e,t){e.entries+=t.entries,e.files+=t.files,e.directories+=t.directories,e.symlinks+=t.symlinks,e.hardlinks+=t.hardlinks,e.uncompressedBytes+=t.uncompressedBytes}function sd(e){let t=0,r=[e];while(r.length>0){let n=r.pop(),i;try{i=At(n)}catch{continue}if(i.isDirectory()){let s;try{s=Xt(n)}catch{continue}for(let a of s)r.push(se.join(n,a))}else if(i.isFile())t+=i.size}return t}function Os(e,t){let r=0,n=[...e];while(n.length>0){let i=n.pop(),s;try{s=At(i)}catch{continue}if(r+=1024,r>t)return!1;if(s.isDirectory()){let a;try{a=Xt(i)}catch{continue}for(let o of a)n.push(se.join(i,o))}else if(s.isFile()){if(r+=s.size,r>t)return!1}}return!0}function ad(e,t,r,n){let i=[],s=0;for(let a=0;a<r;a++){let o=r-a;if(o===1){i.push(e.slice(s));break}let c=0;for(let b=s;b<e.length;b++)c+=t[b]??0;let l=c/o,d=a===0&&n>0?l*Math.min(1,n):l,u=[],p=0,f=e.length-(o-1);while(s<f)if(u.push(e[s]),p+=t[s]??0,s++,p>=d)break;i.push(u)}return i}function Zt(e){if(Sr()!==null)return null;let t=e.roots[0];if(process.env.FAST_CACHE_FRAGMENT_READY!=="1")return null;if(process.env.FAST_CACHE_PARALLEL_SAVE==="0")return null;if(!t||process.platform!=="linux"&&process.platform!=="darwin"||e.roots.length!==1)return null;let r;try{r=At(t)}catch{return null}if(!r.isDirectory())return null;let n=Xt(t).sort(),i=Math.max(2,parseInt(process.env.FAST_CACHE_PARALLEL_MIN_CHILDREN??"64",10));if(n.length<i)return null;let s=parseInt(process.env.FAST_CACHE_PARALLEL_WORKERS??"0",10),a=Math.min(s>0?s:Math.min(4,Math.max(1,$c().length-1)),n.length);if(a<2)return null;let o=n.map((p)=>se.join(t,p)),c=Math.max(0,parseFloat(process.env.FAST_CACHE_FIRST_FRAME_FRACTION??"0.5")||0),l=process.env.FAST_CACHE_PARALLEL_BALANCE!=="0",d,u=[];if(l){let p=o.map(sd);d=ad(o,p,a,c);let f=new Map;o.forEach((b,y)=>f.set(b,p[y])),u=d.map((b)=>b.reduce((y,g)=>y+(f.get(g)??0),0))}else{let p=Math.ceil(n.length/a);d=[];for(let f=0;f<n.length;f+=p)d.push(o.slice(f,f+p))}return{root:t,rootStat:r,children:n,groups:d,estimatedBytes:u}}async function*od(e,t){let r=t===void 0?Zt(e):t;if(!r){yield*_r(e);return}let{root:n,rootStat:i,groups:s}=r,a=Dc(se.join(Hc(),"fast-cache-frag-")),o=process.env.FAST_CACHE_FRAGMENT_SCRIPT||"",c=o?[o,"--write-fragment"]:["--write-fragment"],l=s.map((d,u)=>{let p=se.join(a,`${u}.tar`),f=se.join(a,`${u}.hardlinks.json`),b=Wc(process.execPath,[...c,p,e.workspace,...d],{env:{...process.env,FAST_CACHE_DEFERRED_HARDLINKS:f},stdio:["ignore","ignore","pipe"]}),y=[];b.stderr?.on("data",(h)=>y.push(h));let g=new Promise((h,k)=>{b.on("error",k),b.on("exit",(A)=>h(A??1))});return{child:b,output:p,sidecar:f,exited:g,stderr:y}});try{let d=_t(n,e.workspace),u={name:d.endsWith("/")?d:`${d}/`,mode:i.mode&4095,uid:i.uid,gid:i.gid,size:0,mtime:Ke(i),type:"dir",linkname:"",uname:"",gname:"",devmajor:0,devminor:0},p=et(u,{paxPrefix:se.basename(u.name)||"entry"});for(let y of p.preamble)yield y;yield p.header;for(let y of l){let g=await y.exited;if(g!==0)throw Error(`Save fragment failed (${g}): ${Buffer.concat(y.stderr).toString("utf8").slice(-2e3)}`);let h=xs(y.output);for await(let k of h)yield k;As(y.output,{force:!0})}let f=[],b=id();for(let y of l){let g=Tn(y.sidecar);xr(b,g.stats);for(let h of g.linkedPaths)f.push(h)}if(f.length)yield*Ln(e,f,b);if(b.entries++,b.directories+=1,e.emitEnd!==!1)yield tt;m("parallelFragments",s.length),m("deferredHardlinks",b.hardlinks),e.onStats?.(b)}finally{for(let d of l)if(d.child.exitCode===null)d.child.kill("SIGKILL");As(a,{recursive:!0,force:!0})}}function Rn(e,t){if(Sr()!==null&&ks(e))return An(Es(e));if((process.platform==="linux"||process.platform==="darwin")&&e.roots.length===1&&process.env.FAST_CACHE_PARALLEL_SAVE!=="0")return An(od(e,t));return _r(e)}var Yc=1048576,Kc=64,Mn=61440,Vc=16384,qc=32768,Jc=40960,Zc,Ar;var Mr=Re(()=>{me();bn();Ss();Yt();Zc=process.platform==="darwin"?{2:"ENOENT",12:"ENOMEM",13:"EACCES",20:"ENOTDIR",22:"EINVAL",24:"EMFILE",55:"ENOBUFS",62:"ELOOP",63:"ENAMETOOLONG"}:{2:"ENOENT",12:"ENOMEM",13:"EACCES",20:"ENOTDIR",22:"EINVAL",24:"EMFILE",36:"ENAMETOOLONG",40:"ELOOP",105:"ENOBUFS"};Ar=Cs.O_RDONLY|(Cs.O_NOFOLLOW??0)});import{createWriteStream as Ql,writeFileSync as eu}from"node:fs";async function Wa(e,t,r){let n=performance.now(),i=process.cpuUsage(),s=Ql(e,{highWaterMark:1048576}),a=process.env.FAST_CACHE_DEFERRED_HARDLINKS,o=[],c,l={workspace:t,roots:r,disjointRoots:!0,deferLinkedPath:a?(f)=>o.push(f):void 0,emitEnd:!1,onStats:(f)=>{c=f}},d=process.env.FAST_CACHE_FRAGMENT_COMPRESSION,u=_r(l),p=d==="zstd"||d==="gzip"?ot(u,d==="gzip"?"gzip":"zstd-without-long"):u;try{for await(let f of p)if(!s.write(f))await new Promise((b,y)=>{s.once("drain",b),s.once("error",y)})}finally{await new Promise((f,b)=>s.end((y)=>y?b(y):f()))}if(a){let f=process.cpuUsage(i);eu(a,JSON.stringify({linkedPaths:o,cpuUserMs:f.user/1e3,cpuSystemMs:f.system/1e3,wallMs:performance.now()-n,stats:c??{entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0}}))}}var $a=Re(()=>{Mr();ct();_e()});Ge();me();Ge();me();function to(){let e=process.env.GITHUB_SERVER_URL;if(!e)return!1;let t=new URL(e).hostname.toLowerCase();return t!=="github.com"&&![".ghe.com",".localhost"].some((r)=>t.endsWith(r))}function yt(){if(to())return"v1";return process.env.ACTIONS_CACHE_SERVICE_V2?"v2":"v1"}function cr(){if(yt()==="v2")return process.env.ACTIONS_RESULTS_URL||"";return process.env.ACTIONS_CACHE_URL||process.env.ACTIONS_RESULTS_URL||""}function dr(e=process.env,t=process.platform){return t==="linux"&&e.GITHUB_ACTIONS==="true"&&e.RUNNER_ENVIRONMENT==="github-hosted"}function vi(e=process.env,t=process.platform){return t==="darwin"&&e.GITHUB_ACTIONS==="true"&&e.RUNNER_ENVIRONMENT==="github-hosted"}function Ei(e=process.env,t=process.platform){return t==="win32"&&e.GITHUB_ACTIONS==="true"&&e.RUNNER_ENVIRONMENT==="github-hosted"}function jr(){if(yt()==="v2")return!!process.env.ACTIONS_RESULTS_URL;return!!process.env.ACTIONS_CACHE_URL}var Si=["none","read","write","write-only"];function wt(){return(process.env.ACTIONS_CACHE_MODE||"").trim().toLowerCase()}function Ci(e=wt()){if(!Si.includes(e))return!0;return e==="read"||e==="write"}function Ai(e=wt()){if(!Si.includes(e))return!0;return e==="write"||e==="write-only"}function Ze(){let e=process.env.ACTIONS_RUNTIME_TOKEN;if(!e)throw Error("Unable to get the ACTIONS_RUNTIME_TOKEN env variable");return e}Ge();_e();Oe();me();ct();import*as Ur from"node:path";Oe();me();Yt();import{spawnSync as Fo}from"node:child_process";import{chmodSync as Po,closeSync as Ji,constants as Be,fchmodSync as ji,futimesSync as Xi,lstatSync as gr,mkdirSync as Bo,openSync as yr,realpathSync as Zi,unlinkSync as Io,utimesSync as Do,writeSync as Qi,writevSync as Uo}from"node:fs";import{copyFile as zo,link as Wo,lstat as lt,lutimes as $o,mkdir as Ho,open as cn,realpath as dn,symlink as Go,unlink as ut}from"node:fs/promises";import{availableParallelism as Yo,cpus as Ko}from"node:os";import*as X from"node:path";import{mkdtempSync as vo,rmSync as Eo,writeFileSync as So}from"node:fs";import{createRequire as Co}from"node:module";import{tmpdir as Ao}from"node:os";import{join as $i}from"node:path";import{Worker as _o}from"node:worker_threads";var sn=`// Linux x86-64 ABI. Compiled in memory by Bun's bundled TCC; no system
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
`;var Wi=`// macOS implementation of the batched small-file writer. The batch layout is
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
`;var xo=Co(import.meta.url),Mo=`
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
`,Hi=16,Gi=16,Lo=1,To=2,an=2147483647;function pr(e,t){if(!Number.isSafeInteger(e)||e<0||e>an-(t-1))throw Error("write batch too large");return e+t-1&~(t-1)}function Yi(e){return Number.isInteger(e)&&e>=0&&e<=4294967295}function Ki(){if(process.platform!=="linux"||process.arch!=="x64"||typeof Bun>"u")return;let e;try{let{cc:t}=xo("bun:ffi");e=vo($i(Ao(),"fast-cache-"));let r=$i(e,"write.c");return So(r,sn,{flag:"wx"}),t({source:r,symbols:{writeBatch:{args:["ptr","i32"],returns:"i32"}}})}catch{return}finally{if(e)Eo(e,{recursive:!0,force:!0})}}function Vi(e,t){let r=qi(t),n=Buffer.from(r),i=new DataView(r),s;try{s=e.symbols.writeBatch(n,r.byteLength)}catch{s=void 0}return{buffer:n,dataOffset:i.getUint32(4,!0),results:new Int32Array(r,i.getUint32(8,!0),t.length),status:s}}function qi(e){let t=e.length,r=0,n=0,i=0;for(let g of e){if(g.path.includes("\x00"))throw Error("write path contains NUL");if(!Number.isSafeInteger(g.size)||g.size<0||g.size>an)throw Error("invalid write job size");if(!Number.isInteger(g.mode)||g.mode<0||g.mode>65535)throw Error("invalid write job mode");let h=0;for(let k of g.chunks)if(h+=k.length,!Number.isSafeInteger(h)||h>g.size)throw Error("write job chunk size mismatch");if(h!==g.size)throw Error("write job chunk size mismatch");if(r+=Buffer.byteLength(g.path)+1,n+=g.size,n>an)throw Error("write batch too large");if(!Yi(g.mtime))i++}let s=Hi+t*Gi,a=pr(s+r,8),o=pr(a+n,4),c=pr(o+t*4,8),l=new ArrayBuffer(pr(c+i*8,8)),d=new DataView(l),u=new Uint8Array(l),p=Buffer.from(l);d.setUint32(0,t,!0),d.setUint32(4,a,!0),d.setUint32(8,o,!0);let f=s,b=a,y=c;for(let g=0;g<t;g++){let h=e[g],k=Hi+g*Gi,A=Buffer.byteLength(h.path),v=Yi(h.mtime);if(p.write(h.path,f,A,"utf8"),u[f+A]=0,d.setUint32(k,f,!0),d.setUint32(k+4,h.size,!0),d.setUint16(k+8,h.mode,!0),v)d.setUint16(k+10,h.size>0?Lo:0,!0),d.setUint32(k+12,h.mtime,!0);else d.setUint16(k+10,To,!0),d.setUint32(k+12,y,!0),d.setFloat64(y,h.mtime,!0),y+=8;f+=A+1;for(let C of h.chunks)u.set(C,b),b+=C.length;h.chunks.length=0}return l}var Ro=1048576,No=67108864,Oo=256;class on{workers=[];queue=[];batchSize;maxPending;maxPendingBytes;capacityWaiters=[];pending=0;pendingBytes=0;closed=!1;diag;constructor(e,t={}){let r=t.wide===!0,n=Math.max(1,e);if(this.diag=process.env.FAST_CACHE_WRITE_DIAG==="1"?{workers:n,batchSize:0,enqueuedJobs:0,queueDepthMax:0,pendingMax:0,capacityWaits:0,capacityWaitMs:0,dispatchBatches:0,workerBatchCount:0,workerBatchMs:0,workerBatchMaxMs:0,workerFiles:0,workerJsFiles:0,workerNativeFiles:0,workerOverwrites:0,workerUnlinks:0,workerChmods:0,workerFutimens:0,workerCreateMs:0,workerWriteMs:0,workerMetaMs:0,workerCloseMs:0,postMessageMs:0,closeWaitMs:0}:void 0,this.batchSize=Math.max(1,t.batchSize??(r?Oo:process.platform==="linux"?64:32)),this.maxPending=Math.max(1,t.maxPending??(r?1024:256)),this.maxPendingBytes=r?No:Number.POSITIVE_INFINITY,this.diag)this.diag.batchSize=this.batchSize;for(let i=0;i<n;i++)try{let s=process.env.FAST_CACHE_NATIVE_WRITE,a=new _o(Mo,{eval:!0,workerData:typeof Bun>"u"?void 0:process.platform==="linux"&&process.arch==="x64"?s==="0"?void 0:sn:process.platform==="darwin"&&s==="1"?Wi:void 0}),o={worker:a,busy:!1,dead:!1,jobs:[]};a.on("message",(l)=>{if(this.diag){if(o.dispatchStartedAt!==void 0){let p=performance.now()-o.dispatchStartedAt;this.diag.workerBatchCount++,this.diag.workerBatchMs+=p,this.diag.workerBatchMaxMs=Math.max(this.diag.workerBatchMaxMs,p),o.dispatchStartedAt=void 0}let u=l.__diag;if(u)this.diag.workerFiles+=u.files??0,this.diag.workerJsFiles+=u.jsFiles??0,this.diag.workerNativeFiles+=u.nativeFiles??0,this.diag.workerOverwrites+=u.overwrites??0,this.diag.workerUnlinks+=u.unlinks??0,this.diag.workerChmods+=u.chmods??0,this.diag.workerFutimens+=u.futimens??0,this.diag.workerCreateMs+=u.createMs??0,this.diag.workerWriteMs+=u.writeMs??0,this.diag.workerMetaMs+=u.metaMs??0,this.diag.workerCloseMs+=u.closeMs??0}let d=o.jobs;o.jobs=[],o.busy=!1;for(let u=0;u<d.length;u++){let p=l[u];d[u].onDone(p===void 0?void 0:Error(p)),this.pending--,this.pendingBytes-=d[u].job.size}this.wakeCapacity(),this.dispatch()});let c=(l)=>{o.dead=!0;for(let d of o.jobs)d.onDone(l),this.pending--,this.pendingBytes-=d.job.size;if(o.jobs=[],o.busy=!1,!this.available)this.failQueued(l);this.wakeCapacity(),this.dispatch()};a.on("error",c),a.on("exit",()=>c(Error("write worker exited"))),this.workers.push(o)}catch{break}}get available(){return!this.closed&&this.workers.some((e)=>!e.dead)}enqueue(e,t){if(!this.available){t(Error("write pool unavailable"));return}if(!this.hasCapacity(e.size))return this.waitForCapacity(e,t);if(this.pending++,this.pendingBytes+=e.size,this.queue.push({job:e,onDone:t}),this.diag)this.diag.enqueuedJobs++,this.diag.queueDepthMax=Math.max(this.diag.queueDepthMax,this.queue.length),this.diag.pendingMax=Math.max(this.diag.pendingMax,this.pending);this.dispatch()}hasCapacity(e){if(this.pending>=this.maxPending)return!1;return this.pending===0||this.pendingBytes+e<=this.maxPendingBytes}async waitForCapacity(e,t){while(this.available&&!this.hasCapacity(e.size))if(this.diag){let r=performance.now();this.diag.capacityWaits++,await new Promise((n)=>this.capacityWaiters.push({size:e.size,resolve:n})),this.diag.capacityWaitMs+=performance.now()-r}else await new Promise((r)=>this.capacityWaiters.push({size:e.size,resolve:r}));return this.enqueue(e,t)}wakeCapacity(){while(this.capacityWaiters.length>0&&this.hasCapacity(this.capacityWaiters[0].size))this.capacityWaiters.shift().resolve()}dispatch(){if(this.closed)return;for(let e of this.workers){if(e.busy||e.dead)continue;if(this.queue.length===0)return;let t=Math.min(this.batchSize,this.queue.length),r=0;for(let i=0;i<t;i++){let s=this.queue[i].job.size;if(i&&r+s>Ro){t=i;break}r+=s}if(process.platform==="linux"&&t<this.queue.length){let i=this.queue[t].job.path,s=i.slice(0,i.lastIndexOf("/")+1),a=t;while(a>t/2&&this.queue[a-1].job.path.startsWith(s))a--;if(a>t/2)t=a}let n=this.queue.splice(0,t);if(e.busy=!0,e.jobs=n,this.diag)this.diag.dispatchBatches++,e.dispatchStartedAt=performance.now();try{let i=qi(n.map((s)=>s.job));if(this.diag){let s=performance.now();e.worker.postMessage(i,[i]),this.diag.postMessageMs+=performance.now()-s}else e.worker.postMessage(i,[i])}catch(i){if(this.diag)e.dispatchStartedAt=void 0;e.busy=!1,e.jobs=[];for(let s of n)s.onDone(i),this.pending--,this.pendingBytes-=s.job.size;this.wakeCapacity()}}}failQueued(e){for(let t of this.queue.splice(0))t.onDone(e),this.pending--,this.pendingBytes-=t.job.size}diagnostics(){return this.diag?{...this.diag}:void 0}async close(){let e=this.diag?performance.now():0;if(this.closed=!0,this.failQueued(Error("write pool closed")),this.wakeCapacity(),await Promise.allSettled(this.workers.map((t)=>t.worker.terminate())),this.diag)this.diag.closeWaitMs=performance.now()-e;this.workers.length=0}}var ln=new Map,es=!1;function un(e){if(!es)es=!0,process.on("exit",()=>{for(let[n,i]of ln)process.stderr.write(`leaked FileHandle fd=${n}
${i}
`)});let t=e.fd;ln.set(t,Error(`opened fd ${t}`).stack??"");let r=e.close.bind(e);return e.close=async()=>(ln.delete(t),r()),e}var Vo=16777216,wr=Promise.resolve(),ts=64,qo=128,rs=4e4,Jo=1048576,br=4194304,jo=4194304,kr=/(?:^|\/)\.{1,2}(?:\/|$)|^\/|\/\/|\/$|\0/,fn=Be.O_NOFOLLOW??0,Xo=8,Zo="/usr/bin/chattr";function Qo(e,t){if(process.platform!=="linux")return{status:null,error:Error("chattr is only available on Linux")};let r=Fo(e,t,{stdio:"ignore",windowsHide:!0});return{status:r.status,error:r.error}}function Et(){return process.platform==="win32"}function ec(e){let t=e.replace(/\//g,"\\");if(/^(\\\\[?.]\\)/.test(t)||t.includes("\\\\.\\"))return"Unsafe Windows device path";let r=t.split("\\");for(let n=0;n<r.length;n++){let i=r[n];if(!i||i==="."||i==="..")continue;if(i.endsWith(".")||i.endsWith(" "))return"Unsafe Windows path component";let s=n===0&&/^[a-zA-Z]:$/.test(i);if(!s&&i.includes(":"))return"Unsafe Windows path component";if(s)continue;let a=i.split(".")[0].toLowerCase();if(/^(con|prn|aux|nul|com[1-9]|lpt[1-9])$/.test(a))return"Reserved Windows device name"}return}function tc(e){let t=X.resolve(e);if(Et())t=t.toLowerCase();return t}function ke(e,t){let r=e,n=t;if(Et())r=r.toLowerCase(),n=n.toLowerCase();if(r===n)return!0;let i=n.endsWith(X.sep)?n:`${n}${X.sep}`;return r.startsWith(i)}class hn{destination;allowedRoots;concurrency;maxBuffered;umask;signal;onEntry;onWarning;deferDirectoryMetadata;blockedSymlinks;fastTar;onDeferredHardlink;state="header";remainder=Buffer.alloc(0);parsedBytes=0;currentFile;remainingData=0;remainingPadding=0;fileWritten=0;meta;pendingPax;globalPax=new Map;pendingLongName;pendingLongLink;activeFiles=0;pendingFiles=0;completedFiles=0;gcEvery=Math.max(0,parseInt(process.env.FAST_CACHE_GC_EVERY??"10000",10));bufferedBytes=0;slotWaiters=[];bufferWaiters=[];drainWaiters=[];firstError;dirSafe=new Set;lastDir="";lastDirSync="";dirPromises=new Map;symlinkParents=new Set;canonicalRootsPromise;canonicalRootsSyncCache;syncLimit;writeWorkers;writeWorkersAuto;wide=!1;archiveBytes;smallFiles=0;writePool;pendingHardlinks=[];hardlinkConcurrency;hardlinkSourceMs=0;hardlinkSafetyMs=0;hardlinkTargetPrepMs=0;hardlinkLinkMs=0;finishWriterWaitMs=0;finishHardlinkMs=0;finishDirMetaMs=0;openHandles=0;dirMeta=new Map;inlineJobs=[];inlineNative;inlineNativeChecked=!1;inlineFiles=0;inlineBytes=0;inlineHostCache;noatimeRoots;noatimeSpawn;onDirectoryCreated;noatimeCalls=0;noatimeWarned=!1;skipIdentical;cloneHardlinks;fastParent;onFirstFileStart;onFirstFileOpen;firstFileStarted=!1;firstFileOpened=!1;stats={entries:0,files:0,directories:0,symlinks:0,hardlinks:0,skipped:0,identicalSkipped:0,fileBytes:0,maxBufferedBytes:0,maxActiveFiles:0,inlineNativeFiles:0,noatimeRoots:0};constructor(e){this.destination=X.resolve(e.destination);let t=[this.destination,...e.allowedRoots??[]].map(tc);this.allowedRoots=[...new Set(t)],this.concurrency=Math.max(1,e.concurrency??64),this.maxBuffered=Math.max(1048576,e.maxBufferedBytes??134217728),this.umask=e.umask??process.umask(),this.signal=e.signal,this.onEntry=e.onEntry,this.onWarning=e.onWarning,this.deferDirectoryMetadata=e.deferDirectoryMetadata===!0,this.blockedSymlinks=(e.blockedSymlinks??[]).map((c)=>X.isAbsolute(c)?X.normalize(c):X.resolve(this.destination,c)),this.fastTar=e.fastTar===!0,this.onDeferredHardlink=e.onDeferredHardlink;let r=parseInt(process.env.FAST_CACHE_HARDLINK_CONCURRENCY??"",10);this.hardlinkConcurrency=Number.isFinite(r)&&r>0?Math.min(64,Math.floor(r)):Math.min(32,this.concurrency);let n=e.noatimeRoots;this.noatimeRoots=n&&n.length>0?new Set(n.map((c)=>X.resolve(c))):void 0,this.noatimeSpawn=e.noatimeSpawn??Qo,this.onDirectoryCreated=e.onDirectoryCreated,this.skipIdentical=e.skipIdentical??process.env.FAST_CACHE_SKIP_IDENTICAL==="1",this.cloneHardlinks=e.cloneHardlinks??process.env.FAST_CACHE_CLONE_HARDLINKS==="1",this.fastParent=e.fastParent??process.env.FAST_CACHE_FAST_PARENT==="1",this.onFirstFileStart=e.onFirstFileStart,this.onFirstFileOpen=e.onFirstFileOpen;let i=process.platform==="win32"?4:process.platform==="darwin"?4:process.platform==="linux"?2:0,s=process.env.FAST_CACHE_WRITE_WORKERS;this.writeWorkersAuto=s===void 0||s==="auto";let a=Math.max(0,parseInt(s&&s!=="auto"?s:String(i),10));this.writeWorkers=a;let o=process.env.FAST_CACHE_SYNC_EXTRACT_LIMIT;this.syncLimit=o!==void 0?Math.max(0,parseInt(o,10)):a>0?262144:0}checkAllowedResolved(e,t){if(e.includes("\x00"))throw new V(`Tar entry contains a NUL byte: ${JSON.stringify(t)}`);if(Et()){if(/^[a-zA-Z]:/.test(t)||t.startsWith("//")||t.startsWith("\\\\")){if(!this.allowedRoots.some((r)=>ke(e,r)))throw new V(`Tar entry escapes allowed roots: ${t}`)}}if(!this.allowedRoots.some((r)=>ke(e,r)))throw new V(`Tar entry escapes allowed roots: ${t}`)}resolveEntryTarget(e){if(!e)throw new V("Tar entry has an empty name");if(Et()){let r=ec(e);if(r)throw new V(`${r}: ${e}`)}let t;if(X.sep==="/"&&this.destination!=="/"&&!kr.test(e))t=`${this.destination}/${e}`;else if(this.fastParent&&X.sep==="/"&&e.startsWith("/")&&!kr.test(e)&&this.allowedRoots.some((r)=>e===r||e.startsWith(`${r}/`)))t=e;else if(this.fastParent&&X.sep==="\\"&&!e.includes("\\")&&!kr.test(e)&&!/^[a-zA-Z]:/.test(e))t=`${this.destination}\\${e.replace(/\//g,"\\")}`;else if(this.fastParent&&X.sep==="\\"&&/^[a-zA-Z]:\//.test(e)&&!e.includes("\\")&&!kr.test(e)){let r=e.replace(/\//g,"\\");if(this.allowedRoots.some((n)=>ke(r,n)))t=r}if(t===void 0){let r=Et()?e.replace(/\//g,"\\"):e;t=X.isAbsolute(r)?X.normalize(r):X.resolve(this.destination,r),this.checkAllowedResolved(t,e)}for(let r of this.blockedSymlinks)if(t!==r&&ke(t,r))throw new V(`Tar entry is below an archive symlink: ${e}`);return t}isBoundaryOrAncestor(e){if(ke(this.destination,e))return!0;for(let t of this.allowedRoots)if(ke(t,e))return!0;return!1}get openFileHandles(){return this.openHandles}writePoolDiagnostics(){return this.writePool?.diagnostics()}setFastTar(e){this.fastTar=e,this.refreshWide()}setArchiveBytes(e){this.archiveBytes=e,this.refreshWide()}adaptiveLargeFramed(){return this.writeWorkersAuto&&this.fastTar&&this.archiveBytes!==void 0&&this.archiveBytes>=jo&&process.platform==="linux"&&process.arch==="x64"&&typeof Bun<"u"&&Yo()>=4}refreshWide(){this.wide=this.adaptiveLargeFramed()}workerCount(){if(!this.adaptiveLargeFramed())return this.writeWorkers;return Math.max(this.writeWorkers,4)}canonicalRoots(){return this.canonicalRootsPromise??=(async()=>{let e=[];for(let t of this.allowedRoots)try{e.push(await dn(t))}catch{e.push(t)}return e})(),this.canonicalRootsPromise}canonicalRootsSync(){if(!this.canonicalRootsSyncCache){let e=[];for(let t of this.allowedRoots)try{e.push(Zi(t))}catch{e.push(t)}this.canonicalRootsSyncCache=e}return this.canonicalRootsSyncCache}ensureParentSync(e){if(!this.wide||X.sep!=="/"){this.ensureDirSync(this.parentPath(e));return}let t=e.lastIndexOf("/");if(t<=0){this.ensureDirSync(X.dirname(e));return}let r=e.slice(0,t);if(this.hasSymlinkAncestor(r))throw new V(`Refusing to write through archive-created symlink: ${r}`);if(r===this.lastDirSync)return;if(this.dirSafe.has(r)){this.lastDirSync=r;return}this.ensureDirSync(r)}hasSymlinkAncestor(e){if(this.symlinkParents.size===0)return!1;for(let t of this.symlinkParents)if(ke(e,t))return!0;return!1}invalidateDirectoryState(e){let t=X.resolve(e),r=(n)=>{let i=X.resolve(n);return i===t||ke(i,t)};for(let n of[...this.dirSafe])if(r(n))this.dirSafe.delete(n);if(this.lastDirSync&&r(this.lastDirSync))this.lastDirSync="";if(this.lastDir&&r(this.lastDir))this.lastDir="";for(let n of[...this.dirPromises.keys()])if(r(n))this.dirPromises.delete(n);for(let n of[...this.dirMeta.keys()])if(r(n))this.dirMeta.delete(n)}async drainPendingFiles(){this.flushInline();while(this.pendingFiles>0)await new Promise((e)=>this.drainWaiters.push(e))}maybeApplyNoatime(e){if(!this.noatimeRoots?.has(e))return;if(this.noatimeCalls>=Xo)return;this.noatimeCalls++;let t;try{t=this.noatimeSpawn(Zo,["+A",e])}catch(r){t={status:null,error:r}}if(t.error||t.status!==0){if(!this.noatimeWarned){this.noatimeWarned=!0;let r=t.error?.message??`chattr exited with ${t.status}`;this.onWarning?.(`Could not set no-atime on ${e}: ${r}`)}return}this.stats.noatimeRoots++}notifyDirectoryCreated(e){if(!this.onDirectoryCreated)return;try{this.onDirectoryCreated(e)}catch{}}parentPath(e){if(!this.fastParent)return X.dirname(e);let t=e.lastIndexOf(X.sep);if(t<=0)return X.dirname(e);if(Et()&&t===2&&e[1]===":")return e.slice(0,3);return e.slice(0,t)}ensureDirSync(e){if(e===this.lastDirSync&&(!this.fastParent||this.symlinkParents.size===0||!this.hasSymlinkAncestor(X.resolve(e))))return;let t=X.resolve(e);if(t===X.parse(t).root){this.dirSafe.add(t),this.lastDirSync=e;return}if(this.hasSymlinkAncestor(t))throw new V(`Refusing to write through archive-created symlink: ${t}`);if(this.dirSafe.has(t)){this.lastDirSync=e;return}let r=X.dirname(t);if(r!==t)this.ensureDirSync(r);try{Bo(t),this.dirSafe.add(t),this.lastDirSync=e,this.maybeApplyNoatime(t),this.notifyDirectoryCreated(t);return}catch(i){if(i.code!=="EEXIST")throw i}let n=gr(t);if(n.isSymbolicLink()){if(!this.isBoundaryOrAncestor(t)){let i=Zi(t);if(!this.canonicalRootsSync().some((s)=>ke(i,s)))throw new V(`Directory symlink points outside allowed roots: ${t}`)}}else if(!n.isDirectory())throw new V(`Expected a directory at ${t}`);this.dirSafe.add(t),this.lastDirSync=e}async ensureDir(e){if(e===this.lastDir&&(!this.fastParent||this.symlinkParents.size===0||!this.hasSymlinkAncestor(X.resolve(e))))return;let t=X.resolve(e);if(t===X.parse(t).root){this.dirSafe.add(t),this.lastDir=e;return}if(this.hasSymlinkAncestor(t))throw new V(`Refusing to write through archive-created symlink: ${t}`);if(this.dirSafe.has(t)){this.lastDir=e;return}let r=this.dirPromises.get(t);if(r)return r;let n=X.dirname(t),i=(async()=>{if(n!==t)await this.ensureDir(n);try{await Ho(t),this.dirSafe.add(t),this.lastDir=e,this.maybeApplyNoatime(t),this.notifyDirectoryCreated(t);return}catch(a){if(a.code!=="EEXIST")throw a}let s=await lt(t);if(s.isSymbolicLink()){if(!this.isBoundaryOrAncestor(t)){let a=await dn(t);if(!(await this.canonicalRoots()).some((c)=>ke(a,c)))throw new V(`Directory symlink points outside allowed roots: ${t}`)}}else if(!s.isDirectory())throw new V(`Expected a directory at ${t}`);this.dirSafe.add(t),this.lastDir=e})();this.dirPromises.set(t,i);try{await i}finally{this.dirPromises.delete(t)}}async acquireSlot(){while(this.activeFiles>=this.concurrency)await new Promise((e)=>this.slotWaiters.push(e));if(this.activeFiles++,this.activeFiles>this.stats.maxActiveFiles)this.stats.maxActiveFiles=this.activeFiles}releaseSlot(){this.activeFiles--,this.slotWaiters.shift()?.()}async throttle(){while(this.bufferedBytes>this.maxBuffered)await new Promise((e)=>this.bufferWaiters.push(e))}notifyWrite(e){if(this.bufferedBytes-=e,this.bufferedBytes>this.stats.maxBufferedBytes)this.stats.maxBufferedBytes=this.bufferedBytes;if(this.bufferedBytes<=this.maxBuffered){let t=this.bufferWaiters.splice(0);for(let r of t)r()}}fail(e){if(!this.firstError)this.firstError=e}pendingFileDone(){if(this.pendingFiles--,this.completedFiles++,this.gcEvery>0&&this.completedFiles%this.gcEvery===0&&typeof globalThis.Bun?.gc==="function")globalThis.Bun.gc(!0);if(this.pendingFiles===0){let e=this.drainWaiters.splice(0);for(let t of e)t()}}identicalExisting(e,t,r){if(!this.skipIdentical)return!1;try{let n=gr(t);if(n.isSymbolicLink()||!n.isFile())return!1;if(n.size!==e.size)return!1;if((n.mode&4095)!==(r&4095))return!1;return Math.floor(n.mtimeMs/1e3)===Math.floor(e.mtime)}catch{return!1}}startFile(e,t){if(!this.firstFileStarted)this.firstFileStarted=!0,this.onFirstFileStart?.();let r=(e.mode||420)&~this.umask,n={target:t,mode:r,mtime:e.mtime,size:e.size,chunks:[],buffered:0,written:0,needsChmod:!1,done:!1,sync:!1,ready:wr,flushing:wr};if(this.currentFile=n,this.fileWritten=0,this.remainingData=e.size,this.remainingPadding=(z-e.size%z)%z,this.pendingFiles++,this.identicalExisting(e,t,r)){n.skip=!0,this.stats.identicalSkipped++;return}let i=this.syncLimit>0&&e.size<=this.syncLimit;if(n.sync=i,i)return;let s=(async()=>{await this.ensureDir(this.parentPath(t)),await this.acquireSlot();let a=Be.O_WRONLY|Be.O_CREAT|Be.O_EXCL|fn;try{try{if(n.handle=un(await cn(t,a,r)),this.openHandles++,!this.firstFileOpened)this.firstFileOpened=!0,this.onFirstFileOpen?.()}catch(o){let c=o.code;if(c==="EEXIST"||c==="ELOOP"){let l=await lt(t).catch(()=>{return});if(l?.isDirectory()&&!l.isSymbolicLink())throw new V(`Cannot replace directory with file: ${t}`);if(l){if(await ut(t),this.invalidateDirectoryState(t),n.handle=un(await cn(t,a,r)),this.openHandles++,!this.firstFileOpened)this.firstFileOpened=!0,this.onFirstFileOpen?.()}else if(n.handle=un(await cn(t,a,r)),this.openHandles++,!this.firstFileOpened)this.firstFileOpened=!0,this.onFirstFileOpen?.()}else throw o}if((r&3584)!==0)n.needsChmod=!0}catch(o){throw this.fail(o),this.releaseSlot(),this.pendingFileDone(),o}})();n.ready=s,s.catch(()=>{})}async flushJob(e){if(e.chunks.length===0)return;if(await e.ready,!e.handle)throw new V(`Failed to open ${e.target}`);let t=e.chunks;e.chunks=[];let r=e.buffered;e.buffered=0;try{if(t.length===1){let n=t[0];await e.handle.write(n,0,n.byteLength,null)}else{let n=e.handle;if(typeof n.writev==="function")await n.writev(t);else for(let i of t)await e.handle.write(i,0,i.byteLength,null)}}finally{this.notifyWrite(r)}}writeData(e){let t=this.currentFile;if(!t)throw new V("Tar data appeared without a file header");if(t.skip){t.written+=e.byteLength;return}if(t.sync){t.chunks.push(e),t.buffered+=e.byteLength,t.written+=e.byteLength;return}return this.writeDataAsync(t,e)}async writeDataAsync(e,t){if(e.chunks.push(t),e.buffered+=t.byteLength,e.written+=t.byteLength,this.bufferedBytes+=t.byteLength,this.bufferedBytes>this.stats.maxBufferedBytes)this.stats.maxBufferedBytes=this.bufferedBytes;if(e.buffered>=4194304)e.flushing=e.flushing.then(()=>this.flushJob(e)),await e.flushing;if(this.bufferedBytes>this.maxBuffered)await this.throttle()}endFileData(){let e=this.currentFile;if(!e)return;if(this.currentFile=void 0,e.skip){if(e.written!==e.size)this.fail(new V(`Truncated data for ${e.target}: expected ${e.size}, got ${e.written}`));this.pendingFileDone();return}if(e.sync){if(e.written!==e.size){this.fail(new V(`Truncated data for ${e.target}: expected ${e.size}, got ${e.written}`)),this.pendingFileDone();return}if(this.writePool?.available){e.done=!0;try{return this.ensureParentSync(e.target),this.writePool.enqueue({path:e.target,chunks:e.chunks,size:e.size,mode:e.mode,mtime:e.mtime},this.workerDone)?.catch(this.workerDone)}catch(r){this.fail(r),this.pendingFileDone()}return}try{this.finishSyncFile(e)}catch(r){this.fail(r)}finally{this.pendingFileDone()}return}let t=(async()=>{await e.ready;try{if(await e.flushing,await this.flushJob(e),e.written!==e.size)throw new V(`Truncated data for ${e.target}: expected ${e.size}, got ${e.written}`);if(e.handle){if(e.needsChmod)await e.handle.chmod(e.mode);let r=e.mtime<0?new Date(e.mtime*1e3):e.mtime;await e.handle.utimes(r,r)}}finally{if(e.handle){let r=e.handle;e.handle=void 0,await r.close().catch(()=>{return}),this.openHandles--}}})().catch((r)=>{this.fail(r)}).finally(()=>{this.releaseSlot(),this.pendingFileDone()})}workerDone=(e)=>{if(e)this.fail(e);this.pendingFileDone()};finishSyncFile(e){if(e.done)return;if(e.done=!0,e.written!==e.size)throw new V(`Truncated data for ${e.target}: expected ${e.size}, got ${e.written}`);this.ensureParentSync(e.target);let t=Be.O_WRONLY|Be.O_CREAT|Be.O_EXCL|fn,r,n=!1;try{try{r=yr(e.target,t,e.mode)}catch(i){let s=i.code;if(s!=="EEXIST"&&s!=="ELOOP")throw i;let a=(()=>{try{return gr(e.target)}catch{return}})();if(a?.isDirectory()&&!a.isSymbolicLink())throw new V(`Cannot replace directory with file: ${e.target}`);if(a)Io(e.target),this.invalidateDirectoryState(e.target),r=yr(e.target,t,e.mode);else r=yr(e.target,t,e.mode)}if(!this.firstFileOpened)this.firstFileOpened=!0,this.onFirstFileOpen?.();if((e.mode&3584)!==0)n=!0;try{if(e.chunks.length===1)Qi(r,e.chunks[0]);else if(e.chunks.length>1)try{Uo(r,e.chunks)}catch(s){let a=s.code;if(a!=="ENOSYS"&&a!=="EINVAL"&&a!=="ENOTSUP")throw s;for(let o of e.chunks)Qi(r,o)}if(n)ji(r,e.mode);let i=e.mtime<0?new Date(e.mtime*1e3):e.mtime;Xi(r,i,i)}finally{Ji(r)}}catch(i){throw i}}inlineHost(){if(this.inlineHostCache===void 0)this.inlineHostCache=process.platform==="linux"&&process.arch==="x64"&&typeof Bun<"u"&&/intel/i.test(Ko()[0]?.model??"");return this.inlineHostCache}inlineEligible(){if(!this.fastTar||this.inlineFiles>=rs)return!1;let e=this.archiveBytes;if(e===void 0||e<=0||e>Jo)return!1;if(!this.writeWorkersAuto||this.syncLimit<=0)return!1;return this.inlineHost()}inlineNativeReady(){if(!this.inlineNativeChecked)this.inlineNativeChecked=!0,this.inlineNative=Ki();return this.inlineNative!==void 0}inlineEntry(e){return!this.skipIdentical&&!this.onEntry&&e<=br&&this.inlineEligible()&&this.inlineNativeReady()}enqueueInline(e){if(this.inlineBytes>0&&this.inlineBytes+e.size>br)this.flushInline();if(this.inlineJobs.push(e),this.inlineBytes+=e.size,this.inlineFiles++,this.inlineBytes>=br||this.inlineJobs.length>=qo||this.inlineFiles>=rs)this.flushInline()}finishInlineJob(e,t){this.finishSyncFile({target:e.path,mode:e.mode,mtime:e.mtime,size:e.size,chunks:[t],buffered:t.byteLength,written:e.size,needsChmod:!1,done:!1,sync:!0,ready:wr,flushing:wr})}flushInline(){let e=this.inlineJobs;if(e.length===0)return;this.inlineJobs=[],this.inlineBytes=0;let t;try{t=Vi(this.inlineNative,e)}catch(n){for(let i=0;i<e.length;i++)this.fail(n),this.pendingFileDone();return}if(t.status!==void 0&&t.status<0){let n=Error(`Invalid write batch layout (${t.status})`);for(let i=0;i<e.length;i++)this.fail(n),this.pendingFileDone();return}let r=t.dataOffset;for(let n=0;n<e.length;n++){let i=e[n],s=t.buffer.subarray(r,r+i.size);r+=i.size;let a=t.status===void 0?1:t.results[n];if(a===0){this.stats.inlineNativeFiles++,this.pendingFileDone();continue}if(a<0){this.fail(Error(`Cannot write ${i.path} (errno ${-a})`)),this.pendingFileDone();continue}try{this.finishInlineJob(i,s)}catch(o){this.fail(o)}this.pendingFileDone()}}async handleDirectory(e,t){if(this.syncLimit>0)this.ensureDirSync(t);else await this.ensureDir(t);if(this.stats.directories++,!this.deferDirectoryMetadata)this.dirMeta.set(t,{mode:e.mode,mtime:e.mtime})}async handleSymlink(e,t){if(await this.ensureDir(this.parentPath(t)),await this.drainPendingFiles(),this.isBoundaryOrAncestor(t))throw new V(`Cannot replace a trusted path boundary with symlink: ${t}`);try{let r=await lt(t);if(r.isDirectory()&&!r.isSymbolicLink())throw new V(`Cannot replace directory with symlink: ${t}`);await ut(t),this.invalidateDirectoryState(t)}catch(r){if(r.code!=="ENOENT")throw r}await Go(e.linkname,t);try{await $o(t,e.mtime,e.mtime)}catch(r){let n=r.code;if(n!=="ENOSYS"&&n!=="EPERM"&&n!=="ENOTSUP")throw r}this.invalidateDirectoryState(t),this.symlinkParents.add(t),this.stats.symlinks++}async handleHardlink(e,t){let r=this.resolveEntryTarget(e.linkname);await this.ensureDir(this.parentPath(t)),this.pendingHardlinks.push({target:t,linkTarget:r}),this.stats.hardlinks++}async handleEntry(e){if(this.stats.entries++,this.onEntry?.(e),!this.fastTar&&e.sparse)throw new V(`Sparse tar entries are not supported: ${e.name}`);if(e.type==="pax"||e.type==="globalPax"||e.type==="longname"||e.type==="longlink")return;let t;try{t=this.resolveEntryTarget(e.name)}catch(r){throw r}switch(e.type){case"dir":await this.handleDirectory(e,t);return;case"symlink":await this.handleSymlink(e,t);return;case"hardlink":await this.handleHardlink(e,t);return;case"fifo":case"char":case"block":this.stats.skipped++,this.onWarning?.(`Skipping special file in cache archive: ${e.name}`);return;case"file":this.startFile(e,t),this.stats.files++;return}}beginMeta(e){if(e.size>Vo)throw new V(`Tar metadata entry is too large (${e.size} bytes)`);if(this.meta={entry:e,remaining:e.size,padding:(z-e.size%z)%z,chunks:[],collected:0},this.state=e.size===0?"header":"meta",e.size===0)this.applyMeta()}applyMeta(){let e=this.meta;if(!e)return;this.meta=void 0;let t=Buffer.concat(e.chunks,e.collected);switch(e.entry.type){case"globalPax":{for(let[r,n]of nn(t))this.globalPax.set(r,n);break}case"pax":{let r=new Map(this.globalPax);for(let[n,i]of nn(t))r.set(n,i);this.pendingPax=r;break}case"longname":this.pendingLongName=t.toString("utf8").replace(/\0.*$/s,"");break;case"longlink":this.pendingLongLink=t.toString("utf8").replace(/\0.*$/s,"");break}}consumeMeta(e){let t=this.meta,r=Math.min(t.remaining,e.byteLength);if(r>0)t.chunks.push(Buffer.from(e.subarray(0,r))),t.collected+=r,t.remaining-=r;if(t.remaining===0)this.applyMeta(),this.remainingPadding=(z-t.collected%z)%z,this.state=this.remainingPadding>0?"padding":"header"}beginEntryFromHeader(e,t){let n=Ui(e,this.parsedBytes-z,!this.fastTar).entry;if(this.fastTar){if(n.type==="globalPax"||n.type==="longname"||n.type==="longlink")throw new V(`Fast archive contains unsupported metadata entry: ${n.type}`)}if(n.type==="pax"||n.type==="globalPax"||n.type==="longname"||n.type==="longlink"){this.beginMeta(n);return}if(this.pendingLongName!==void 0)n.name=this.pendingLongName;if(this.pendingLongLink!==void 0)n.linkname=this.pendingLongLink;if(this.pendingPax)n=zi(n,this.pendingPax);if(this.pendingLongName=void 0,this.pendingLongLink=void 0,this.pendingPax=void 0,!this.fastTar&&n.type==="file"&&n.sparse)throw new V(`Sparse tar entries are not supported: ${n.name}`);if(this.remainingData=n.size,this.fileWritten=0,this.remainingPadding=(z-n.size%z)%z,n.type==="file"){this.startFile(n,this.resolveEntryTarget(n.name));let i=t-n.size-this.remainingPadding;if(!this.inlineEntry(n.size)&&!this.writePool&&this.writeWorkers>0&&this.currentFile?.sync&&(this.fastTar||++this.smallFiles>ts||i>ts*1024))this.writePool=new on(this.workerCount(),this.wide?{wide:!0}:void 0);if(this.stats.entries++,this.onEntry?.(n),this.stats.files++,this.state=n.size>0?"data":"padding",n.size===0)return this.endFileData()}else return this.state="padding",this.handleEntry(n)}async write(e){if(this.firstError)throw this.firstError;if(this.state==="done")return;this.signal?.throwIfAborted();try{let t=Buffer.isBuffer(e)?e:Buffer.from(e.buffer,e.byteOffset,e.byteLength),r=0;if(this.remainder.length>0){let n=z-this.remainder.length;if(t.length<n){this.remainder=Buffer.concat([this.remainder,t]);return}let i=Buffer.concat([this.remainder,t.subarray(0,n)]);if(this.remainder=Buffer.alloc(0),r=n,this.parsedBytes+=z,rn(i)){this.state="done";return}if(this.inlineJobs.length>0)this.flushInline();let s=this.beginEntryFromHeader(i,t.length-r);if(s)await s}while(r<t.length){if(this.firstError)throw this.firstError;switch(this.state){case"header":{if(t.length-r<z){this.remainder=Buffer.from(t.subarray(r)),r=t.length;break}let i=!this.onEntry&&this.inlineEligible()&&this.inlineNativeReady();if(this.fastTar&&!this.onEntry&&!this.pendingPax&&!this.skipIdentical&&(i||this.writePool?.available)&&t[r+156]===48&&!t[r+345]){let o=xe(t,r+124,12),c=r+z+Math.ceil(o/z)*z,l=i&&o<=br;if(o>=0&&o<=this.syncLimit&&c<=t.length&&(l||this.writePool?.available)){let d=t.indexOf(0,r),u=t.toString("utf8",r,d<0?r+100:Math.min(r+100,d)),p=this.resolveEntryTarget(u);this.ensureParentSync(p);let f=xe(t,r+100,8)&4095||420,b=xe(t,r+136,12),y=t.subarray(r+z,r+z+o);if(this.stats.entries++,this.stats.files++,this.stats.fileBytes+=o,this.parsedBytes+=z,this.pendingFiles++,r=c,l){this.enqueueInline({path:p,chunks:[y],size:o,mode:f&~this.umask,mtime:b});break}let g=this.writePool.enqueue({path:p,chunks:[y],size:o,mode:f&~this.umask,mtime:b},this.workerDone);if(g)await g.catch(this.workerDone);break}}let s=t.subarray(r,r+z);if(r+=z,this.parsedBytes+=z,rn(s)){this.state="done";break}if(this.inlineJobs.length>0)this.flushInline();let a=this.beginEntryFromHeader(s,t.length-r);if(a)await a;break}case"meta":{let n=this.meta.remaining;this.consumeMeta(t.subarray(r));let i=n-(this.meta?.remaining??0);if(r+=i,i===0&&this.state==="meta")r=t.length;break}case"data":{let n=t.length-r,i=Math.min(n,this.remainingData);if(i>0){if(this.currentFile){let s=this.writeData(t.subarray(r,r+i));if(s)await s;this.stats.fileBytes+=i}this.remainingData-=i,this.fileWritten+=i,r+=i}if(this.bufferedBytes>this.maxBuffered)await this.throttle();if(this.remainingData===0){if(this.state=this.remainingPadding>0?"padding":"header",this.state==="header"){let s=this.endFileData();if(s)await s}}break}case"padding":{let n=Math.min(t.length-r,this.remainingPadding);if(r+=n,this.remainingPadding-=n,this.remainingPadding===0){if(this.state="header",this.currentFile){let i=this.endFileData();if(i)await i}}break}case"done":r=t.length;break}}if(this.remainder.length>0);}catch(t){throw await this.closeCurrentAndWait().catch(()=>{return}),t}}async closeCurrentAndWait(){if(this.flushInline(),this.currentFile)await this.endFileData();while(this.pendingFiles>0)await new Promise((e)=>this.drainWaiters.push(e));await this.writePool?.close()}async finish(){let e=this.remainder.length>0&&this.state!=="done",t=this.state==="data"&&this.remainingData>0,r=this.state==="padding"&&this.remainingPadding>0,n=this.state==="meta"&&this.meta&&this.meta.remaining>0;if(e||t||r||n){if(await this.closeCurrentAndWait(),e)throw new V(`Truncated tar header (${this.remainder.length} trailing bytes)`);if(t)throw new V(`Truncated tar data (${this.remainingData} bytes missing)`);if(r)throw new V(`Truncated tar padding (${this.remainingPadding} bytes missing)`);throw new V(`Truncated tar metadata (${this.meta?.remaining??0} bytes missing)`)}let i=performance.now();await this.closeCurrentAndWait(),this.finishWriterWaitMs=performance.now()-i;let s=performance.now();await this.resolveHardlinks(),this.finishHardlinkMs=performance.now()-s;let a=performance.now();if(this.applyDirectoryMetadata(),this.finishDirMetaMs=performance.now()-a,pe())m("identicalSkipped",this.stats.identicalSkipped),m("skipIdentical",this.skipIdentical),m("cloneHardlinks",this.cloneHardlinks),m("fastParent",this.fastParent),m("finishWriterWaitMs",this.finishWriterWaitMs),m("finishHardlinkMs",this.finishHardlinkMs),m("finishDirMetaMs",this.finishDirMetaMs),m("hardlinkSourceMs",this.hardlinkSourceMs),m("hardlinkSafetyMs",this.hardlinkSafetyMs),m("hardlinkTargetPrepMs",this.hardlinkTargetPrepMs),m("hardlinkLinkMs",this.hardlinkLinkMs),m("hardlinkCount",this.pendingHardlinks.length),m("hardlinkConcurrency",this.hardlinkConcurrency);if(this.firstError)throw this.firstError;return this.stats}async checkHardlinkSource(e){let t=performance.now();for(let a of[...this.blockedSymlinks,...this.symlinkParents])if(ke(e,a))throw new V(`Hardlink target is below an archive symlink: ${e}`);let r;try{r=await dn(e)}catch(a){if(a.code==="ENOENT")return this.hardlinkSafetyMs+=performance.now()-t,{status:"missing"};throw a}if(!(await this.canonicalRoots()).some((a)=>ke(r,a)))throw new V(`Hardlink target escapes allowed roots: ${e}`);this.hardlinkSafetyMs+=performance.now()-t;let i=performance.now(),s;try{s=await lt(e,{bigint:!0})}catch(a){if(a.code==="ENOENT")return this.hardlinkSourceMs+=performance.now()-i,{status:"missing"};throw a}if(s.isSymbolicLink()||!s.isFile())throw new V(`Hardlink source is not a regular file: ${e}`);return this.hardlinkSourceMs+=performance.now()-i,{status:"ok",dev:s.dev,ino:s.ino,size:s.size}}hardlinkPathsConflict(e,t){return e===t||ke(e,t)||ke(t,e)}hardlinksConflict(e,t){return this.hardlinkPathsConflict(e.target,t.target)||this.hardlinkPathsConflict(e.target,t.linkTarget)||this.hardlinkPathsConflict(t.target,e.linkTarget)}async resolveOneHardlink(e){try{let t=await this.checkHardlinkSource(e.linkTarget);if(t.status==="missing")return{status:"missing"};let r=performance.now();await this.ensureDir(this.parentPath(e.target));try{let s=await lt(e.target);if(s.isDirectory()&&!s.isSymbolicLink())throw new V(`Cannot replace directory with hardlink: ${e.target}`);await ut(e.target),this.invalidateDirectoryState(e.target)}catch(s){if(s.code!=="ENOENT")throw s}this.hardlinkTargetPrepMs+=performance.now()-r;let n=performance.now();if(this.cloneHardlinks){await zo(e.linkTarget,e.target,Be.COPYFILE_FICLONE??2);let s;try{s=await lt(e.target,{bigint:!0})}catch(a){throw await ut(e.target).catch(()=>{return}),a}if(s.isSymbolicLink()||!s.isFile()||s.size!==t.size)throw await ut(e.target).catch(()=>{return}),new V(`Clone source changed while copying: ${e.linkTarget}`);return this.hardlinkLinkMs+=performance.now()-n,{status:"linked"}}await Wo(e.linkTarget,e.target);let i;try{i=await lt(e.target,{bigint:!0})}catch(s){throw await ut(e.target).catch(()=>{return}),s}if(i.isSymbolicLink()||!i.isFile()||i.dev!==t.dev||i.ino!==t.ino)throw await ut(e.target).catch(()=>{return}),new V(`Hardlink source changed while linking: ${e.linkTarget}`);return this.hardlinkLinkMs+=performance.now()-n,{status:"linked"}}catch(t){if(t.code==="ENOENT")return{status:"missing"};return{status:"error",error:t}}}async resolveHardlinks(){let e=this.pendingHardlinks,t=!0;while(e.length>0&&t){t=!1;let r=Array(e.length),n=[],i=0,s=-1,a,o=(l,d)=>{let u={index:l,item:d,promise:Promise.resolve()};u.promise=this.resolveOneHardlink(d).then((p)=>{if(r[l]=p,p.status==="error"){if(s<0||l<s)s=l,a=p.error}let f=n.indexOf(u);if(f>=0)n.splice(f,1)}),n.push(u)};try{while(i<e.length||n.length>0){while(i<e.length&&n.length<this.hardlinkConcurrency&&s<0){let l=e[i];if(n.some((d)=>this.hardlinksConflict(d.item,l)))break;o(i,l),i++}if(n.length===0)break;await Promise.race(n.map((l)=>l.promise))}}finally{if(n.length>0)await Promise.all(n.map((l)=>l.promise))}if(a)throw a;let c=[];for(let l=0;l<e.length;l++){let d=r[l];if(!d||d.status==="missing")c.push(e[l]);else if(d.status==="linked")t=!0}e=c}if(e.length>0){if(this.onDeferredHardlink){for(let r of e)this.onDeferredHardlink(r.target,r.linkTarget);return}throw new V(`Unresolved hardlink targets: ${e.map((r)=>r.target).join(", ")}`)}}applyDirectoryMetadata(){let e=[...this.dirMeta].sort((t,r)=>r[0].length-t[0].length);for(let[t,r]of e)try{let n=(r.mode||493)&~this.umask,i=new Date(r.mtime*1e3),s=gr(t);if(s.isSymbolicLink())continue;if(X.sep!=="/"||!s.isDirectory()){if(X.sep!=="/"){Po(t,n),Do(t,i,i);continue}throw new V(`Expected a directory at ${t}`)}let a=yr(t,Be.O_RDONLY|(Be.O_DIRECTORY??0)|fn);try{ji(a,n),Xi(a,i,i)}finally{Ji(a)}}catch(n){if(n.code!=="ENOENT")throw n}}}Oe();import{constants as mn}from"node:fs";import{readdir as rc,realpath as nc,stat as ns}from"node:fs/promises";import*as gn from"node:os";import*as re from"node:path";var ic=/[*?[]/;function St(){let e=process.env.GITHUB_WORKSPACE;return e?re.resolve(e):process.cwd()}function sc(e){if(e==="~")return gn.homedir();if(e.startsWith("~/")||e.startsWith("~\\"))return re.join(gn.homedir(),e.slice(2));return e}function is(e){let t=e.trim();if(!t)return t;t=sc(t);let r=t.split(/[\\/]+/);for(let n=0;n<r.length;n++){if(r[n]==="..")throw new Se(`Invalid pattern '${e}'. Relative pathing '.' and '..' is not allowed.`);if(r[n]==="."&&n!==0)throw new Se(`Invalid pattern '${e}'. Relative pathing '.' and '..' is not allowed.`)}return t}function ss(e){let t=e.trim(),r=!1;while(t.startsWith("!"))r=!r,t=t.slice(1).trim();return{negate:r,value:t}}function as(e,t){return re.isAbsolute(e)?re.normalize(e):re.resolve(t,e)}function os(e){return ic.test(e)}function ac(e,t){let r=as(is(e),t),n=re.parse(r),s=r.slice(n.root.length).split(re.sep).filter(Boolean),a=[];for(let o of s){if(os(o))break;a.push(o)}return a.length>0?re.join(n.root,...a):n.root}function yn(e,t=St()){let r=new Set([re.resolve(t)]);for(let n of e){let{negate:i,value:s}=ss(n);if(i||!s||s.startsWith("#"))continue;try{r.add(re.resolve(ac(s,t)))}catch{}}return[...r]}function oc(e){let t=e.replace(/\\/g,"/"),r="";for(let n=0;n<t.length;n++){let i=t[n];if(i==="*")if(t[n+1]==="*")if(n++,t[n+1]==="/")n++,r+="(?:.*/)?";else r+=".*";else r+="[^/]*";else if(i==="?")r+="[^/]";else if(i==="["){let s=n+1;if(t[s]==="!"||t[s]==="^")s++;if(t[s]==="]")s++;while(s<t.length&&t[s]!=="]")s++;if(s>=t.length)r+="\\[";else{let a=t.slice(n+1,s);if(a.startsWith("!"))a=`^${a.slice(1)}`;r+=`[${a}]`,n=s}}else if("\\^$+.|(){}".includes(i))r+=`\\${i}`;else r+=i}return new RegExp(`^${r}$`)}function cs(e,t){let r=e.replace(/\\/g,"/"),n=t.replace(/\\/g,"/"),i=globalThis.Bun;if(i?.Glob)try{return new i.Glob(r).match(n)}catch{}return oc(r).test(n)}async function cc(e,t){let r=globalThis.Bun;if(!r?.Glob)return dc(e,t);let n=[],i=new r.Glob(e);for await(let s of i.scan({cwd:t,dot:!0,onlyFiles:!1,followSymlinks:!1,absolute:!1}))n.push(s);return n}async function ds(e,t,r,n,i){i?.throwIfAborted();let s;try{s=await nc(e)}catch{s=e}if(n.has(s))return;n.add(s);let a;try{a=await rc(e,{withFileTypes:!0})}catch{return}for(let o of a){let c=re.join(e,o.name),l=re.relative(e,c).split(re.sep).join("/");if(cs(t,l))r.push(c);if(o.isDirectory())await ds(c,t,r,n,i)}}async function dc(e,t){let r=[];return await ds(t,e.split(re.sep).join("/"),r,new Set),r}async function pn(e){try{return await ns(e),!0}catch{return!1}}async function ls(e,t=St(),r){let n=[],i=[];for(let c of e){if(!c)continue;let l=c.trim();if(!l||l.startsWith("#"))continue;let{negate:d,value:u}=ss(l);if(!u)continue;let p=is(u),f=as(p,t);if(d)i.push(f);else n.push(f)}let s=new Set;for(let c of n){r?.throwIfAborted();let l=re.parse(c),u=c.slice(l.root.length).split(re.sep).filter(Boolean),p=0;for(let h of u){if(os(h))break;p++}let f=p>0?re.join(l.root,...u.slice(0,p)):l.root;if(p===u.length){if(await pn(f))s.add(f);continue}let b=u.slice(p).join("/")||"**",y;try{y=await ns(f)}catch{continue}if(!y.isDirectory())continue;let g=await cc(b,f);for(let h of g){let k=re.resolve(f,h);if(await pn(k))s.add(k)}if(/(^|\/)\*\*$/.test(b)&&await pn(f))s.add(f)}let a=[];for(let c of[...s].sort()){let l=!1;for(let d of i)if(cs(d,c)){l=!0;break}if(!l)a.push(c)}let o=a.map((c)=>{let l=re.relative(t,c);return l===""?".":l.split(re.sep).join("/")});return{roots:a,names:o,workspace:t}}var Hu=mn.S_IXUSR|mn.S_IXGRP|mn.S_IXOTH;_e();me();ct();Yt();Mr();import{createReadStream as Fs,createWriteStream as cd,mkdtempSync as dd,rmSync as Ps,statSync as Lr}from"node:fs";import{pipeline as ld}from"node:stream/promises";import{spawn as ud}from"node:child_process";import*as ft from"node:path";import{tmpdir as fd}from"node:os";function hd(){return{entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0}}function md(e){let t=Buffer.allocUnsafe(8+e.byteLength);return t.writeUInt32LE(407710288,0),t.writeUInt32LE(e.byteLength,4),Buffer.from(e).copy(t,8),t}function Ie(e){return md(Buffer.from(JSON.stringify(e),"utf8"))}var Tr=new Uint8Array([81,42,77,24,0,0,0,0]);function Nn(e){return e.byteLength>=4&&e[0]===80&&e[1]===42&&e[2]===77&&e[3]===24}function Is(e){return Nn(e)||e.byteLength>=4&&e[0]===81&&e[1]===42&&e[2]===77&&e[3]===24}async function Bs(e,t){async function*r(){yield*e}let n=[];for await(let i of ot(r(),t))n.push(Buffer.from(i));return Buffer.concat(n)}function pd(e,t){let r=_t(t.root,e.workspace);return{name:r.endsWith("/")?r:`${r}/`,mode:t.rootStat.mode&4095,uid:t.rootStat.uid,gid:t.rootStat.gid,size:0,mtime:Ke(t.rootStat),type:"dir",linkname:"",uname:"",gname:"",devmajor:0,devminor:0}}function gd(e){let t=et(e,{paxPrefix:ft.basename(e.name)||"entry"});return[...t.preamble,t.header]}function Ds(e,t,r){if(t==="gzip")return;let n=r===void 0?Zt(e):r;if(!n)return;return yd(e,n)}async function*yd(e,t){let r=pd(e,t),n=dd(ft.join(fd(),"fast-cache-frame-")),i=process.env.FAST_CACHE_FRAGMENT_SCRIPT||"",s=i?[i,"--write-fragment"]:["--write-fragment"],a=t.groups.map((x,U)=>({index:U,group:x,output:ft.join(n,`${U}.zst`),sidecar:ft.join(n,`${U}.json`),stderr:[],settledBytes:0,readBytes:0,removed:!1,started:!1})),o=hd(),c=[],l=0,d=0,u=0,p=4194304,f=0,b=0,y=0,g=0,h=0,k=0,A=0,v=0,C=0,L=[];function _(){if(!pe())return;let x=0;for(let U of a){if(U.removed)continue;try{x+=Lr(U.output).size}catch{}}if(g++,x<=y)return;y=x;try{let U=process.memoryUsage();h=U.heapUsed,k=U.arrayBuffers,A=U.external,v=U.rss}catch{}}let B=Math.max(1,Math.min(a.length,parseInt(process.env.FAST_CACHE_FRAGMENT_CONCURRENCY??"0",10)||a.length)),q=0,D=0,G=0,I=!1;function W(){while(!I&&G<a.length&&q<B){let x=a[G++];if(x.started=!0,q++,q>D)D=q;let U=ud(process.execPath,[...s,x.output,e.workspace,...x.group],{env:{...process.env,FAST_CACHE_FRAGMENT_COMPRESSION:"zstd",FAST_CACHE_ZSTD_WORKERS:"0",FAST_CACHE_DEFERRED_HARDLINKS:x.sidecar},stdio:["ignore","ignore","pipe"]});x.child=U,U.stderr?.on("data",(H)=>x.stderr.push(H));let ie=new Promise((H,Z)=>{U.on("error",Z),U.on("exit",(F)=>H(F??1))});x.exited=ie,ie.then((H)=>{if(q--,H!==0)I=!0;else{try{x.settledBytes=Lr(x.output).size}catch{x.settledBytes=0}if(f+=x.settledBytes,L.push(x.settledBytes),d+=x.settledBytes,d>u)u=d;_()}W()}).catch(()=>{q--,I=!0,W()})}}W();try{yield Ie({t:"FCA",v:1});let U=await Bs(gd(r),"zstd-without-long");yield Ie({t:"f",k:"root",n:U.byteLength}),yield U;for(let F of a){W();let S=F.exited;if(!S)throw Error(`Save fragment ${F.index} was never started`);let N=await S;if(N!==0)throw Error(`Save fragment failed (${N}): ${Buffer.concat(F.stderr).toString("utf8").slice(-2e3)}`);let j=Tn(F.sidecar);xr(o,j.stats),l+=(j.cpuUserMs??0)+(j.cpuSystemMs??0);for(let R of j.linkedPaths)c.push(R);d-=F.settledBytes,F.settledBytes=0;let E=Lr(F.output).size;yield Ie({t:"f",k:"fragment",n:E}),_();let T=Fs(F.output),O=0;for await(let R of T){if(b+=R.byteLength,F.readBytes+=R.byteLength,R.byteLength>C)C=R.byteLength;if(O+=R.byteLength,O>=p)O=0,_();yield R}F.removed=!0,Ps(F.output,{force:!0}),_()}if(c.length){let F=Ln(e,c,o),S=ft.join(n,"linked.zst");await ld(ot(F,"zstd-without-long"),cd(S)),yield Ie({t:"f",k:"links",n:Lr(S).size}),yield*Fs(S)}let H=await Bs([tt],"zstd-without-long");yield Ie({t:"f",k:"tail",n:H.byteLength}),yield H,o.entries++,o.directories+=1,ue("archive.uncompressed",o.uncompressedBytes),e.onFileBytes?.(o.uncompressedBytes),yield Ie({t:"end"}),m("parallelFragments",t.groups.length),m("frameEstimatedBytes",t.estimatedBytes),m("frameConcurrencyLimit",B),m("frameConcurrencyMax",D),m("deferredHardlinks",o.hardlinks),m("framedArchive",!0),m("frameWorkerCpuMs",l),m("frameOrderWaitMaxBytes",u),m("frameSpoolWrittenBytes",f),m("frameSpoolReadBytes",b),m("frameSpoolMaxBytes",y),m("frameSpoolSamples",g),m("frameSpoolMaxHeapUsedBytes",h),m("frameSpoolMaxArrayBuffersBytes",k),m("frameSpoolMaxExternalBytes",A),m("frameSpoolMaxRssBytes",v),m("frameSpoolMaxReadChunkBytes",C),m("frameSpoolFragmentBytes",L),e.onStats?.(o)}finally{for(let x of a)if(x.child&&x.child.exitCode===null)x.child.kill("SIGKILL");Ps(n,{recursive:!0,force:!0})}}me();ct();class Rr{buffer=Buffer.alloc(0);iterator;constructor(e,t){this.iterator=async function*(){if(e.byteLength>0)yield e;yield*t}()[Symbol.asyncIterator]()}async read(e){while(this.buffer.byteLength<e){let r=await this.iterator.next();if(r.done)throw Error(`Framed archive ended ${e-this.buffer.byteLength} bytes early`);this.buffer=Buffer.concat([this.buffer,Buffer.from(r.value)])}let t=this.buffer.subarray(0,e);return this.buffer=this.buffer.subarray(e),t}async*take(e){let t=e;while(t>0){if(this.buffer.byteLength===0){let n=await this.iterator.next();if(n.done)throw Error(`Framed archive ended ${t} bytes early`);this.buffer=Buffer.from(n.value)}let r=Math.min(t,this.buffer.byteLength);yield this.buffer.subarray(0,r),this.buffer=this.buffer.subarray(r),t-=r}}async readExact(e){let t=Buffer.allocUnsafe(e),r=0;while(r<e){if(this.buffer.byteLength===0){let i=await this.iterator.next();if(i.done)throw Error(`Framed archive ended ${e-r} bytes early`);this.buffer=Buffer.from(i.value)}let n=Math.min(e-r,this.buffer.byteLength);this.buffer.copy(t,r,0,n),this.buffer=this.buffer.subarray(n),r+=n}return t}async drain(){this.buffer=Buffer.alloc(0);while(!(await this.iterator.next()).done);}}async function On(e){let t=await e.read(8),r=t.readUInt32LE(0);if(r<407710288||r>407710303)throw Error(`Expected a skippable frame, got magic 0x${r.toString(16)}`);let n=t.readUInt32LE(4);if(n>16777216)throw Error(`Framed archive metadata is too large: ${n} bytes`);let i=await e.read(n);return JSON.parse(i.toString("utf8"))}async function wd(e,t){let r=fr("zstd");if(!r)throw Error("Frame is not zstd compressed");let n=(async()=>{for await(let i of r)ue("decompressed",i.byteLength),await t.write(i)})();n.catch((i)=>r.destroy(i));try{for await(let i of e)if(!r.write(i))await kt(r);r.end(),await n}catch(i){throw r.destroy(i),await n.catch(()=>{return}),i}}async function Us(e,t,r){let n=new Rr(e,t);while(!0){let i=await On(n);if(i.t==="f"){if(typeof i.n!=="number"||i.n<0)throw Error("Framed archive has an invalid frame length");await wd(n.take(i.n),r);continue}if(i.t==="FCA")continue;await n.drain();return}}import{Worker as bd}from"node:worker_threads";var kd=`
const { parentPort } = require("node:worker_threads");
const zlib = require("node:zlib");
const { zstdDecompressSync } = zlib;
const decodeOptions = {
    params: { [zlib.constants.ZSTD_d_windowLogMax]: 29 }
};
parentPort.on("message", (message) => {
    try {
        const input = message.input instanceof Uint8Array
            ? message.input
            : new Uint8Array(message.input);
        const decoded = zstdDecompressSync(input, decodeOptions);
        if (message.discard) {
            parentPort.postMessage({ id: message.id, bytes: decoded.byteLength });
            return;
        }
        let output;
        if (
            decoded.byteOffset === 0 &&
            decoded.byteLength === decoded.buffer.byteLength &&
            !(decoded.buffer instanceof SharedArrayBuffer)
        ) {
            output = new Uint8Array(decoded.buffer, 0, decoded.byteLength);
        } else {
            output = new Uint8Array(decoded.byteLength);
            output.set(decoded);
        }
        parentPort.postMessage(
            { id: message.id, output, bytes: decoded.byteLength },
            [output.buffer]
        );
    } catch (error) {
        parentPort.postMessage({
            id: message.id,
            error: String(error && error.message ? error.message : error)
        });
    }
});
`;class Fn{concurrency;workers=[];queue=[];nextId=1;closed=!1;constructor(e){this.concurrency=e;let t=Math.max(1,Math.floor(e));for(let r=0;r<t;r++){let n=new bd(kd,{eval:!0}),i={worker:n,busy:!1,dead:!1};n.on("message",(s)=>this.onMessage(i,s)),n.on("error",(s)=>this.failWorker(i,s)),n.on("exit",(s)=>{if(!this.closed)this.failWorker(i,Error(`frame decode worker exited ${s}`))}),this.workers.push(i)}}get available(){return this.workers.filter((e)=>!e.dead).length}decode(e,t=!1){if(this.closed)return Promise.reject(Error("frame decoder pool is closed"));return new Promise((r,n)=>{this.queue.push({id:this.nextId++,input:e,discard:t,resolve:r,reject:n}),this.dispatch()})}dispatch(){if(this.closed)return;for(let e of this.workers){if(e.dead||e.busy)continue;let t=this.queue.shift();if(!t)return;e.busy=!0,e.job=t;try{let r=t.input;if(!(r.byteOffset===0&&r.byteLength===r.buffer.byteLength&&!(r.buffer instanceof SharedArrayBuffer))){let i=new Uint8Array(r.byteLength);i.set(r),r=i}e.worker.postMessage({id:t.id,input:r,discard:t.discard},[r.buffer])}catch(r){e.busy=!1,e.job=void 0,t.reject(r)}}}onMessage(e,t){let r=e.job;if(e.busy=!1,e.job=void 0,!r||t.id!==r.id)return;if(t.error!==void 0)r.reject(Error(String(t.error)));else r.resolve({output:t.output??null,bytes:Number(t.bytes)||0});this.dispatch()}failWorker(e,t){if(e.dead)return;e.dead=!0,e.busy=!1;let r=e.job;if(e.job=void 0,r?.reject(t),this.available===0)while(this.queue.length)this.queue.shift().reject(t);else this.dispatch()}async close(){if(this.closed)return;this.closed=!0;let e=Error("frame decoder pool closed");while(this.queue.length)this.queue.shift().reject(e);await Promise.all(this.workers.map(async(t)=>{t.dead=!0,t.job?.reject(e),t.job=void 0,await t.worker.terminate()}))}}async function zs(e,t,r,n,i={}){let s=i.discard===!0;if(!s&&!r)throw Error("feedFramedStreamParallel needs a sink unless discard=true");let a=new Rr(e,t),o=Math.max(1,n.concurrency+1),c=[],l=!1,d=!1,u,p,f,b=0,y=()=>{let v=p;p=void 0,v?.()},g=()=>{let v=f;f=void 0,v?.()},h=(async()=>{try{for(;;){if(l)return;let v=await On(a);if(v.t==="f"){if(typeof v.n!=="number"||v.n<0)throw Error("Framed archive has an invalid frame length");let C=await a.readExact(v.n);while(!l&&c.length>=o)await new Promise((B)=>{f=B});if(l)return;let L=b++,_=n.decode(C,s);_.catch(()=>{return}),c.push({index:L,promise:_}),y();continue}if(v.t==="FCA")continue;await a.drain();return}}catch(v){u=v}finally{d=!0,y()}})(),k=0,A=0;try{for(;;){if(c.length>0){let v=c.shift();if(c.length<o)g();let C=await v.promise;if(k++,A+=C.bytes,!s&&C.output)await r.write(C.output);continue}if(d){if(u)throw u;break}await new Promise((v)=>{p=v})}}finally{l=!0,g(),y(),await h.catch(()=>{return}),await Promise.allSettled(c.map((v)=>v.promise))}return{frames:k,decompressedBytes:A}}_e();import{createHash as vd}from"node:crypto";import{accessSync as Ed,constants as Sd,statSync as Cd}from"node:fs";import*as Ws from"node:path";function Ad(e){let t=globalThis.Bun?.CryptoHasher;if(t)try{return new t("sha256").update(e).digest("hex")}catch{}return vd("sha256").update(e).digest("hex")}function xt(e,t,r=!1,n=process.platform){let i=e.slice();if(t)i.push(t);if(n==="win32"&&!r)i.push("windows-only");return i.push(_i),Ad(i.join("|"))}function _d(e){let t=process.env.PATH??"",r=process.platform==="win32"?";":":",n=process.platform==="win32"?(process.env.PATHEXT??".EXE;.CMD;.BAT;.COM").split(";"):[""];for(let i of t.split(r)){if(!i)continue;for(let s of n){let a=Ws.join(i,`${e}${s}`);try{if(!Cd(a).isFile())continue;if(process.platform!=="win32")Ed(a,Sd.X_OK);return a}catch{}}}return}function Nr(){let e=(process.env.FAST_CACHE_COMPRESSION??"").trim().toLowerCase();if(e==="gzip")return"gzip";if(e==="zstd"||e==="zstd-without-long")return"zstd-without-long";let t=globalThis.Bun?.which;if(typeof t==="function")try{if(t("zstd"))return"zstd-without-long";return"gzip"}catch{}return _d("zstd")?"zstd-without-long":"gzip"}_e();Oe();Ge();Ge();_e();Oe();me();me();import*as Fr from"node:https";import*as Ys from"node:tls";var xd=[8,0,3,6,19,31,12,4,11,14,5,32,2,10,7,13,15,30,1,18,9,16,17],Pn=xd.map((e)=>`productionresultssa${e}.blob.core.windows.net`),$s=0,Md=50,Ld=120,Td=3e3,Rd=3e4;function Hs(){let e=process.env.FAST_CACHE_PRECONNECT_COUNT,t=e===void 0?$s:Number(e);if(!Number.isFinite(t))return Pn.slice(0,$s);return Pn.slice(0,Math.max(0,Math.min(Pn.length,Math.floor(t))))}function Ks(){let e=Number(process.env.FAST_CACHE_PRECONNECT_WAIT_MS);return Number.isFinite(e)&&e>=0?e:Ld}var De=!1,Bn=0,Mt=0,Fe,rt,Lt,Or=[],Qt=0,Gs=0;function Nd(){if(process.platform==="win32")return!0;if(process.env.FAST_CACHE_PRECONNECT==="0")return!0;for(let e of["HTTPS_PROXY","https_proxy","HTTP_PROXY","http_proxy","ALL_PROXY","all_proxy"])if(process.env[e])return!0;if(typeof Bun>"u"||typeof Bun.connect!=="function")return!0;return!1}function Od(){let e=Number(process.env.FAST_CACHE_PRECONNECT_THRESHOLD_MS);return Number.isFinite(e)&&e>=0?e:Md}function Fd(e,t){let r=performance.now();return new Promise((n,i)=>{let s=!1,a=setTimeout(()=>{if(s)return;s=!0,i(Error("TCP probe timed out"))},3e3);a.unref?.();let o=Bun.connect;o({hostname:e,port:t,socket:{open(c){if(s)return;s=!0,clearTimeout(a);let l=performance.now()-r;try{if(typeof c.end==="function")c.end();else c.terminate?.()}catch{}n(l)},data(){},close(){},error(){}}}).catch((c)=>{if(s)return;s=!0,clearTimeout(a),i(c)})})}function er(e){if(e.timer)clearTimeout(e.timer),e.timer=void 0;try{e.socket.destroy()}catch{}}function In(){if(Lt)clearTimeout(Lt),Lt=void 0;Or=[]}function Pd(e,t,r){let n=Ys.connect({host:e,port:443,servername:e,rejectUnauthorized:!0,ALPNProtocols:["http/1.1"]}),i={host:e,socket:n,ready:Promise.resolve()};i.ready=new Promise((s,a)=>{i.timer=setTimeout(()=>{if(i.readyMs!==void 0||i.error)return;i.error="preconnect timed out",er(i),a(Error(i.error))},Td),i.timer.unref?.(),n.once("secureConnect",()=>{if(i.error)return;if(i.timer)clearTimeout(i.timer),i.timer=void 0;i.readyMs=performance.now()-r,s()}),n.once("error",(o)=>{if(i.error)return;if(i.timer)clearTimeout(i.timer),i.timer=void 0;i.error=String(o),a(o)})}),i.ready.catch(()=>{return}),n.on("error",()=>{return}),t.set(e,i),Qt++,m("uploadPreconnectLaunched",Qt)}function Bd(e){let t=new Map,r=performance.now();Gs=e.length,Qt=0,Or=e.slice(),m("uploadPreconnectPlanned",Gs),m("uploadPreconnectLaunched",0);let n=Number(process.env.FAST_CACHE_PRECONNECT_BATCH),i=Number.isFinite(n)&&n>=1?Math.floor(n):4,s=Number(process.env.FAST_CACHE_PRECONNECT_STAGGER_MS),a=Number.isFinite(s)&&s>=0?Math.floor(s):10,o=()=>{Lt=void 0;let c=Or.splice(0,i);for(let l of c)Pd(l,t,r);if(Or.length>0)Lt=setTimeout(o,a),Lt.unref?.()};return o(),t}function Vs(){if(De||Nd())return;if(!process.env.ACTIONS_CACHE_SERVICE_V2)return;if(Hs().length===0)return;let e=process.env.ACTIONS_RESULTS_URL;if(!e)return;let t;try{t=new URL(e)}catch{return}if(t.protocol!=="https:"||t.port)return;De=!0,Bn=performance.now();let r=++Mt,n=Od(),i=!1,s=!1,a=()=>{if(i)return;i=!0;let d=Hs();if(m("uploadPreconnectCandidateDelayMs",Math.round((performance.now()-Bn)*10)/10),d.length===0){m("uploadPreconnectCandidates",0),m("uploadPreconnectPlanned",0),De=!1;return}Fe=Bd(d),m("uploadPreconnectCandidates",Fe.size)},o=!1,c=()=>{if(r!==Mt||!De||s)return;if(!o){o=!0,setTimeout(c,0).unref?.();return}a()},l=setTimeout(c,n);l.unref?.(),Fd(t.hostname,443).then((d)=>{if(s=!0,clearTimeout(l),r!==Mt||!De)return;if(m("uploadPreconnectProbeMs",Math.round(d*10)/10),d>n)a();else{if(Fe){In();for(let u of Fe.values())er(u);Fe=void 0}De=!1}},()=>{if(s=!0,clearTimeout(l),r!==Mt)return;if(!Fe)De=!1})}function qs(e){if(rt)rt.release();In();let t=Fe;if(Fe=void 0,Mt++,!t){De=!1;return}let r=e.toLowerCase(),n=t.get(r);m("uploadPreconnectHost",r),m("uploadPreconnectCandidates",Qt),m("uploadPreconnectLaunchedAtClaim",Qt),m("uploadPreconnectClaimed",n!==void 0),m("uploadPreconnectClaimMs",Math.round((performance.now()-Bn)*10)/10),m("uploadPreconnectReadyMs",n?.readyMs===void 0?null:Math.round(n.readyMs*10)/10);for(let a of t.values())if(a!==n)er(a);if(De=!1,!n)return;let i=!1,s={host:r,socket:n.socket,ready:n.ready,isReady:()=>n.readyMs!==void 0&&!n.error,isUsable:()=>!n.error&&!n.socket.destroyed,release:()=>{if(i)return;if(i=!0,er(n),rt===s)rt=void 0}};return rt=s,s}function Js(){if(Mt++,De=!1,In(),Fe){for(let e of Fe.values())er(e);Fe=void 0}if(rt)rt.release(),rt=void 0}class js extends Fr.Agent{socket;constructor(e){super({keepAlive:!1,maxSockets:1}),this.socket=e}createConnection(e,t){let r=this.socket;if(this.socket=void 0,r)return r;return super.createConnection(e,t)}}function Xs(e,t,r,n,i){let s=new URL(e);if(s.protocol!=="https:")return Promise.reject(Error("preconnected upload requires https"));let a=Number(process.env.FAST_CACHE_SOCKET_TIMEOUT_MS),o=Number.isFinite(a)&&a>0?a:Rd,c=new js(n.socket),l=Buffer.isBuffer(t)?t:Buffer.from(t.buffer,t.byteOffset,t.byteLength);return new Promise((d,u)=>{let p=!1,f=(g,h)=>{if(p)return;if(p=!0,i?.removeEventListener("abort",y),g)u(g);else d(h)},b=Fr.request({protocol:"https:",hostname:s.hostname,port:s.port||443,path:`${s.pathname}${s.search}`,method:"PUT",agent:c,signal:i,headers:{...r,"Content-Length":String(l.byteLength)}},(g)=>{let h=[],k=0;g.on("data",(A)=>{if(k>=65536)return;let v=Buffer.from(A),C=Math.min(v.byteLength,65536-k);h.push(v.subarray(0,C)),k+=C}),g.on("error",(A)=>f(A)),g.on("aborted",()=>f(Error("upload response aborted"))),g.on("end",()=>{if(g.complete===!1){f(Error("upload response incomplete"));return}f(null,{status:g.statusCode??0,statusText:g.statusMessage??"",body:Buffer.concat(h).toString("utf8")})})});function y(){b.destroy(Error("upload aborted"))}if(i?.aborted)y();else i?.addEventListener("abort",y,{once:!0});b.setTimeout(o,()=>{b.destroy(Error("upload timed out"))}),b.on("error",(g)=>f(g)),b.end(l)}).finally(()=>{c.destroy(),n.release()})}function Rt(e){return new Promise((t)=>setTimeout(t,e))}function ea(e){if(process.platform==="win32"||process.env.FAST_CACHE_PRECONNECT==="0")return;let t=globalThis.fetch;if(!t||typeof t.preconnect!=="function")return;try{let r=t.preconnect(e);if(r&&typeof r.catch==="function")r.catch(()=>{return})}catch{}}function Tt(e){return e===429||e===502||e===503||e===504||e>=500}var Me={requests:0,retries:0,status429:0,status503:0};function Dn(e,t){if(Me.requests++,e===429)Me.status429++;if(e===503)Me.status503++;if(t)Me.retries++}function ta(e,t){return`${e.endsWith("/")?e:`${e}/`}${t}`}async function Nt(e,t,r={}){let n=r.attempts??Li,i=r.delayMs??Ti,s;for(let a=1;a<=n;a++){let o=new Headers(t.headers);if(o.set("User-Agent",bt),r.token)o.set("Authorization",`Bearer ${r.token}`);for(let[c,l]of Object.entries(r.headers??{}))o.set(c,l);try{let c=await fetch(e,{...t,headers:o,signal:r.signal});Dn(c.status,!c.ok&&a<n&&Tt(c.status));let l=await c.text(),d;try{d=l?JSON.parse(l):{}}catch{d={}}if(c.ok)return{status:c.status,headers:c.headers,body:d,text:l};let u=d.message??d.msg??l??`Cache service responded with ${c.status}`;if(a<n&&Tt(c.status)){fe(`HTTP ${c.status} from ${e}; retrying in ${i} ms`),await Rt(i),s=new ae(u,c.status);continue}throw new ae(u,c.status)}catch(c){if(c instanceof ae&&!Tt(c.statusCode??0))throw c;if(s=c,a<n){fe(`Request to ${e} failed: ${c.message}; retrying`),await Rt(i);continue}throw c}}throw s instanceof Error?s:Error(String(s))}function Id(e,t,r,n){return{async*[Symbol.asyncIterator](){let i=!1;try{while(!0){let s,a=new Promise((l,d)=>{s=setTimeout(()=>{r.abort(),d(Error(`Download made no progress for ${t} ms`))},t)}),o;try{o=await Promise.race([e.next(),a])}finally{if(s)clearTimeout(s)}if(o.done){i=!0;return}let c=o.value instanceof Uint8Array?o.value:new Uint8Array(o.value);if(c.byteLength===0)continue;n(c),yield c}}finally{if(!i){r.abort();try{await e.return?.()}catch{}}}}}}async function Ue(e,t,r,n={}){let i=t.headers.get("content-length"),s=i?parseInt(i,10):void 0,a=t.body;if(!a)throw new ae("Download response has no body",t.status);let o=a[Symbol.asyncIterator](),c=n.idleTimeoutMs??3e4,l=n.onChunk??(()=>{return}),d=0,u=new Uint8Array(0);while(u.byteLength<4){let f,b=new Promise((h,k)=>{f=setTimeout(()=>{r.abort(),k(Error(`Download made no progress for ${c} ms`))},c)}),y;try{y=await Promise.race([o.next(),b])}finally{if(f)clearTimeout(f)}if(y.done)break;let g=y.value instanceof Uint8Array?y.value:new Uint8Array(y.value);if(g.byteLength===0)continue;d+=g.byteLength,l(g),u=u.byteLength?Buffer.concat([u,g]):g}let p=Id(o,c,r,(f)=>{d+=f.byteLength,l(f)});if(u.byteLength>0)ge("downloadFirstChunk");return{status:t.status,contentLength:s,first:u,rest:p,bytesRead:()=>d,url:e}}async function tr(e,t={}){let r=new AbortController,n=()=>r.abort();t.signal?.addEventListener("abort",n,{once:!0});let i=new Headers(t.headers);i.set("User-Agent",bt);let s;ge("downloadRequestStart");try{s=await fetch(e,{method:"GET",headers:i,redirect:"follow",signal:r.signal})}catch(a){throw t.signal?.removeEventListener("abort",n),a}if(ge("downloadResponseHeaders"),!s.ok){let a=await s.text().catch(()=>"");throw t.signal?.removeEventListener("abort",n),new ae(a||`Download failed with ${s.status}`,s.status)}return Ue(e,s,r,{idleTimeoutMs:t.idleTimeoutMs,onChunk:(a)=>ue("download",a.byteLength)})}function Dd(e){let t=0;for(let r of e)t+=r.byteLength;return t}function Ud(e,t){let r=e.slice(),n=0;return new ReadableStream({pull(i){while(n<r.length){let s=r[n++];if(s.byteLength>0){i.enqueue(s);return}}if(t)t.settled=!0;i.close()},cancel(){if(t)t.settled=!0}})}function ra(e,t,r){if(t===0){if(r)r.settled=!0;return{body:new Uint8Array(0)}}return{body:Ud(e,r),duplex:"half"}}class na{blockSize;capacity;free=[];allocated=0;constructor(e,t){this.blockSize=e;this.capacity=t}acquire(){let e=this.free.pop();if(e)return e;if(this.allocated>=this.capacity)throw Error(`Upload buffer pool exhausted (${this.capacity} blocks of ${this.blockSize} bytes)`);return this.allocated++,Buffer.allocUnsafe(this.blockSize)}release(e){this.free.push(e)}stats(){return{capacity:this.capacity,allocated:this.allocated,free:this.free.length}}}class Un{blockSize;parts=[];used=0;pooled;mode;pool;copiedBytes=0;ownedBytes=0;compactedBytes=0;quarantined=0;constructor(e,t){this.blockSize=e;this.pool=new na(e,t+1)}get pending(){return this.used}append(e,t,r,n){if(this.used===0&&this.mode===void 0)this.mode=n?"owned":"pooled";let i=e.subarray(t,t+r);if(this.mode==="owned"){if(n)if(e.buffer.byteLength>r*2)i=Buffer.from(i),this.compactedBytes+=r;else this.ownedBytes+=r;else i=Buffer.from(i),this.copiedBytes+=r;this.parts.push(i)}else{let s=this.pooled;if(!s)s=this.pool.acquire(),this.pooled=s;s.set(i,this.used),this.copiedBytes+=r}this.used+=r}take(){if(this.used===0)return;if(this.pooled)this.parts.push(this.pooled.subarray(0,this.used));let e={parts:this.parts,size:this.used,pooled:this.pooled};return this.parts=[],this.used=0,this.pooled=void 0,e}release(e,t=!0){if(e.parts.length=0,e.pooled){if(t)this.pool.release(e.pooled);else this.quarantined++;e.pooled=void 0}}stats(){let e=this.pool.stats();return{uploadBufferPoolCapacity:e.capacity,uploadBufferPoolAllocated:e.allocated,uploadBufferPoolQuarantined:this.quarantined,uploadSinkCopiedBytes:this.copiedBytes,uploadSinkOwnedBytes:this.ownedBytes,uploadSinkCompactedBytes:this.compactedBytes}}}function zd(e){let t=e.status===429||e.status===502||e.status===503||e.status===504||e.status>=500;if(Dn(e.status,t),e.status<200||e.status>=300)throw new ae(e.body||`Upload failed with ${e.status}`,e.status)}function Wd(e,t,r){if(e.isReady())return Promise.resolve(e.isUsable());if(!e.isUsable()||t<=0||r?.aborted)return Promise.resolve(!1);return new Promise((n)=>{let i=!1,s=(c)=>{if(i)return;i=!0,clearTimeout(o),r?.removeEventListener("abort",a),n(c)},a=()=>s(!1),o=setTimeout(()=>s(!1),t);o.unref?.(),r?.addEventListener("abort",a,{once:!0}),e.ready.then(()=>s(e.isUsable()),()=>s(!1))})}async function Zs(e,t,r,n,i){let s=()=>{ue("upload",t.byteLength),n.onUploaded?.(t.byteLength)};if(!i.isUsable()){m("uploadPreconnectUsed","unusable"),i.release(),await ht(e,t,r,n);return}if(n.signal?.aborted){i.release(),await ht(e,t,r,n);return}let a=i.isReady(),o=performance.now(),c=await Wd(i,Ks(),n.signal);if(m("uploadPreconnectWaitMs",Math.round((performance.now()-o)*10)/10),!c){m("uploadPreconnectUsed","timeout"),i.release(),await ht(e,t,r,n);return}try{let l=await Xs(e,t,r,i,n.signal);zd(l),m("uploadPreconnectUsed",a?"ready":"waited"),s();return}catch(l){if(m("uploadPreconnectUsed","failed"),i.release(),n.signal?.aborted)throw l}await ht(e,t,r,n)}async function ht(e,t,r,n,i){let s=Array.isArray(t)?t:void 0,a=s?Dd(s):t.byteLength,o=4,c;for(let l=1;l<=4;l++){let d=s&&a>0?{settled:!1}:void 0;try{let u={method:"PUT",headers:{...r,"Content-Length":String(a)},signal:n.signal};if(s){let b=ra(s,a,d);if(u.body=b.body,b.duplex)u.duplex=b.duplex}else u.body=t;let p;try{p=await fetch(e,u)}finally{if(d&&!d.settled&&i)i.settled=!1}if(Dn(p.status,!p.ok&&l<4&&Tt(p.status)),p.ok){ue("upload",a),n.onUploaded?.(a),await p.arrayBuffer().catch(()=>{return});return}let f=await p.text().catch(()=>"");if(l<4&&Tt(p.status)){await Rt(250*l),c=new ae(f||`Upload failed with ${p.status}`,p.status);continue}throw new ae(f||`Upload failed with ${p.status}`,p.status)}catch(u){if(c=u,n.signal?.aborted)throw u;if(l<4){await Rt(250*l);continue}throw u}}throw c instanceof Error?c:Error(String(c))}function $d(e){return Buffer.from(e.toString(16).padStart(16,"0"),"ascii").toString("base64")}function Qs(e,t){let r=new URL(e);for(let[n,i]of Object.entries(t))r.searchParams.set(n,i);return r.toString()}class zn{url;blockSize;concurrency;signal;startedAt;builder;index=0;ids=[];inflight=new Set;startedBlocks=!1;totalSize=0;uploadRequestMs=0;firstUploadAt;failure;preconnected;constructor(e,t={}){this.url=e,this.blockSize=Math.max(4194304,t.blockSize??33554432),this.concurrency=Math.max(1,t.concurrency??6),this.signal=t.signal,this.startedAt=t.startedAt,this.builder=new Un(this.blockSize,this.concurrency);try{let r=new URL(e);if(m("uploadHost",r.hostname),r.protocol==="https:")this.preconnected=qs(r.hostname)}catch{}if(!this.preconnected)ea(this.url)}async write(e,t={}){this.totalSize+=e.byteLength;let r=t.owned===!0,n=0;while(n<e.byteLength){let i=Math.min(e.byteLength-n,this.blockSize-this.builder.pending);if(this.builder.append(e,n,i,r),n+=i,this.builder.pending===this.blockSize)await this.flushBlock()}}async flushBlock(){let e=this.builder.take();if(!e)return;let t=this.index++,r=t===0?this.preconnected:void 0;if(r)this.preconnected=void 0;else if(this.preconnected)this.preconnected.release(),this.preconnected=void 0;this.startedBlocks=!0;let n=$d(t);this.ids.push(n);let i=Qs(this.url,{comp:"block",blockid:n});if(this.firstUploadAt===void 0)this.firstUploadAt=performance.now();let s=performance.now(),a={settled:!0},o={"x-ms-blob-type":"BlockBlob","x-ms-version":"2023-11-03","Content-Type":"application/octet-stream"},l=process.env.FAST_CACHE_UPLOAD_CONTIGUOUS==="1"||r?Buffer.concat(e.parts):e.parts,d;if(d=(r?Zs(i,l,o,{signal:this.signal},r):ht(i,l,o,{signal:this.signal},a)).then(()=>{this.builder.release(e,a.settled)},(u)=>{throw this.builder.release(e,!1),this.failure??=u,u}).finally(()=>{this.uploadRequestMs+=performance.now()-s,this.inflight.delete(d)}),d.catch(()=>{return}),this.inflight.add(d),this.inflight.size>=this.concurrency)await Promise.race(this.inflight)}async finish(){if(!this.startedBlocks){let e=this.builder.take(),t=e?.parts??[];if(this.firstUploadAt===void 0)this.firstUploadAt=performance.now();let r=performance.now(),n=Buffer.concat(t),i=this.preconnected;this.preconnected=void 0;let s={"x-ms-blob-type":"BlockBlob","x-ms-version":"2023-11-03","Content-Type":"application/octet-stream"};try{if(i)await Zs(this.url,n,s,{signal:this.signal},i);else await ht(this.url,n,s,{signal:this.signal})}finally{if(i?.release(),e)this.builder.release(e,!0)}this.uploadRequestMs+=performance.now()-r}else{await this.flushBlock();while(this.inflight.size>0){let n=(await Promise.allSettled([...this.inflight])).find((i)=>i.status==="rejected");if(n)throw n.reason}if(this.failure!==void 0)throw this.failure;let e='<?xml version="1.0" encoding="utf-8"?><BlockList>'+this.ids.map((r)=>`<Latest>${r}</Latest>`).join("")+"</BlockList>",t=Qs(this.url,{comp:"blocklist"});await ht(t,Buffer.from(e,"utf8"),{"x-ms-version":"2023-11-03","Content-Type":"application/xml"},{signal:this.signal})}if(this.preconnected)this.preconnected.release(),this.preconnected=void 0;m("uploadRequestMs",this.uploadRequestMs),m("uploadBytes",this.totalSize),m("httpRequests",Me.requests),m("httpRetries",Me.retries),m("http429",Me.status429),m("http503",Me.status503);for(let[e,t]of Object.entries(this.builder.stats()))m(e,t);if(this.startedAt!==void 0&&this.firstUploadAt!==void 0)m("firstUploadMs",this.firstUploadAt-this.startedAt);return{size:this.totalSize}}}class Wn{url;chunkSize;concurrency;token;signal;builder;offset=0;inflight=new Set;totalSize=0;uploadRequestMs=0;failure;constructor(e,t={}){this.url=e,this.chunkSize=Math.max(1,t.uploadChunkSize??t.blockSize??33554432),this.concurrency=Math.max(1,t.concurrency??4),this.token=t.token,this.signal=t.signal,this.builder=new Un(this.chunkSize,this.concurrency),ea(this.url)}async write(e,t={}){this.totalSize+=e.byteLength;let r=t.owned===!0,n=0;while(n<e.byteLength){let i=Math.min(e.byteLength-n,this.chunkSize-this.builder.pending);if(this.builder.append(e,n,i,r),n+=i,this.builder.pending===this.chunkSize)await this.flush()}}async flush(){let e=this.builder.take();if(!e)return;let t=e.size,r=this.offset,n=r+t-1;this.offset+=t;let i={"Content-Type":"application/octet-stream","Content-Range":`bytes ${r}-${n}/*`,"Content-Length":String(t)};if(this.token)i.Authorization=`Bearer ${this.token}`;let s={settled:!0},a;if(a=(async()=>{let o=performance.now(),c;for(let l=1;l<=3;l++){let d={settled:!1},u=ra(e.parts,t,d),p={method:"PATCH",headers:{...i,"User-Agent":bt},body:u.body,signal:this.signal};if(u.duplex)p.duplex=u.duplex;let f;try{f=await fetch(this.url,p)}catch(y){if(!d.settled)s.settled=!1;if(c=y,this.signal?.aborted)throw y;if(l===3)throw y;await Rt(250*l);continue}if(!d.settled)s.settled=!1;if(f.ok){ue("upload",t),await f.arrayBuffer().catch(()=>{return}),this.uploadRequestMs+=performance.now()-o;return}let b=await f.text().catch(()=>"");if(c=new ae(b||`Cache service responded with ${f.status} during upload chunk`,f.status),this.signal?.aborted)throw c;if(!Tt(f.status)||l===3)throw c;await Rt(250*l)}throw c instanceof Error?c:Error(String(c))})().then(()=>{this.builder.release(e,s.settled)},(o)=>{throw this.builder.release(e,!1),this.failure??=o,o}).finally(()=>{this.inflight.delete(a)}),a.catch(()=>{return}),this.inflight.add(a),this.inflight.size>=this.concurrency)await Promise.race(this.inflight)}async finish(){await this.flush();while(this.inflight.size>0){let t=(await Promise.allSettled([...this.inflight])).find((r)=>r.status==="rejected");if(t)throw t.reason}if(this.failure!==void 0)throw this.failure;m("uploadRequestMs",this.uploadRequestMs),m("uploadBytes",this.totalSize),m("httpRequests",Me.requests),m("httpRetries",Me.retries),m("http429",Me.status429),m("http503",Me.status503);for(let[e,t]of Object.entries(this.builder.stats()))m(e,t);return{size:this.totalSize}}}function Pr(e){let t=cr();if(!t)throw Error("Cache Service Url not found, unable to restore cache.");return ta(t,`_apis/artifactcache/${e}`)}var $n="application/json;api-version=6.0-preview.1",ia={version:"v1",async getCacheEntry(e,t,r,n,i){let s=[e,...t],a=xt(r,n,i),o=`cache?keys=${encodeURIComponent(s.join(","))}&version=${a}`,c=await Nt(Pr(o),{method:"GET"},{token:Ze(),headers:{Accept:$n},attempts:2});if(c.status===204)return null;let l=c.body.archiveLocation;if(!l){let d=`Cache service responded with ${c.status}`;if(c.status===403&&c.text.includes("cache read denied:"))throw new ae(c.text,c.status);throw Error(d)}return It(l),{cacheKey:c.body.cacheKey??"",archiveLocation:l,version:a}}};async function sa(e,t,r,n,i){let s=xt(t,r,n),a={key:e,version:s};if(i!==void 0)a.cacheSize=i;let o;try{o=await Nt(Pr("caches"),{method:"POST",headers:{"Content-Type":"application/json",Accept:$n},body:JSON.stringify(a)},{token:Ze(),attempts:2})}catch(c){if(c instanceof ae&&c.message.includes(Ni))throw new Qe(`Unable to reserve cache with key ${e}. More details: ${c.message}`);if(c instanceof ae&&c.statusCode===400)throw new Ce(c.message);if(c instanceof ae&&c.statusCode!==void 0)throw new Ce(`Unable to reserve cache with key ${e}, another job may be creating this cache.`);throw c}if(!o.body.cacheId)throw new Ce(`Unable to reserve cache with key ${e}, another job may be creating this cache. More details: ${o.body.message??""}`);return{cacheId:o.body.cacheId,version:s}}async function aa(e,t){let r=await Nt(Pr(`caches/${e}`),{method:"POST",headers:{"Content-Type":"application/json",Accept:$n},body:JSON.stringify({size:t})},{token:Ze(),attempts:2});if(r.status<200||r.status>=300)throw Error(`Cache service responded with ${r.status} during commit cache.`)}function oa(e){return Pr(`caches/${e}`)}_e();Oe();Ge();function Hd(e){let t=cr();if(!t)throw Error("Cache Service Url not found, unable to restore cache.");return new URL(`/twirp/${Mi}/${e}`,t).href}async function Hn(e,t){return(await Nt(Hd(e),{method:"POST",headers:{"Content-Type":"application/json",Accept:"application/json"},body:JSON.stringify(t)},{token:Ze(),attempts:5,delayMs:3e3})).body}var ca={version:"v2",async getCacheEntry(e,t,r,n,i){let s=xt(r,n,i),a={key:e,version:s};if(t.length>0)a.restore_keys=t;let o;try{o=await Hn("GetCacheEntryDownloadURL",a)}catch(c){if(c instanceof ae&&c.statusCode===403&&c.message.includes("cache read denied:"))throw c;throw c}if(!o.ok)return fe(`Cache not found for version ${s} of keys: ${[e,...t].join(", ")}`),null;if(!o.signed_download_url)throw Error("Cache not found.");return It(o.signed_download_url),{cacheKey:o.matched_key||e,archiveLocation:o.signed_download_url,version:s}}};async function da(e,t,r,n){let i=xt(t,r,n),s;try{s=await Hn("CreateCacheEntry",{key:e,version:i})}catch(a){let o=a.message??"";if(o.includes("cache write denied:"))throw new Qe(`Unable to reserve cache with key ${e}. More details: ${o}`);if(a instanceof ae)throw new Ce(`Unable to reserve cache with key ${e}, another job may be creating this cache.`);throw new Ce(`Unable to reserve cache with key ${e}.`)}if(!s.ok){let a=s.message??"";if(a.startsWith("cache write denied:"))throw new Qe(`Unable to reserve cache with key ${e}. More details: ${a}`);if(a)Ee(`Cache reservation failed: ${a}`);throw new Ce(`Unable to reserve cache with key ${e}, another job may be creating this cache.`)}if(!s.signed_upload_url)throw new Ce(`Unable to reserve cache with key ${e}.`);return It(s.signed_upload_url),{uploadUrl:s.signed_upload_url,version:i}}async function la(e,t,r){let n=await Hn("FinalizeCacheEntryUpload",{key:e,version:t,size_bytes:String(r)});if(!n.ok){if(n.message)throw new zt(n.message);throw Error(`Unable to finalize cache with key ${e}, another job may be finalizing this cache.`)}let i=parseInt(n.entry_id??"0",10);return Number.isFinite(i)?i:0}_e();Oe();me();var rr=1048576,Gd=256*rr,Gn=32;function Ir(e){let t=e?/^bytes\s+(\d+)-(\d+)\/(\d+)$/.exec(e.trim()):null;if(!t)throw Error("Range response has a missing or malformed Content-Range header");let r=Number(t[1]),n=Number(t[2]),i=Number(t[3]);if(!Number.isSafeInteger(r)||!Number.isSafeInteger(n)||!Number.isSafeInteger(i))throw Error("Range response has a non-numeric Content-Range header");if(n<r||i<=n)throw Error(`Range response has an invalid Content-Range ${r}-${n}/${i}`);return{start:r,end:n,total:i}}function Yd(e,t,r,n){if(n>50)return Math.min(t,e+1);if(r>100&&r>n*2)return Math.max(2,e-1);return e}function ua(e){let t=Number(process.env.FAST_CACHE_RANGE_BLOCK_BYTES);if(Number.isInteger(t)&&t>=65536&&t<=128*rr)return t;return e>=8?8*rr:4*rr}function Kd(e){if(e===void 0)return 1;let t=Number(e);return Number.isInteger(t)&&t>=1&&t<=Gn?t:1}function fa(e=process.env,t=process.platform,r=typeof Bun<"u"){if(!r)return 1;let n=e.FAST_CACHE_DOWNLOAD_CONCURRENCY;if(n!==void 0)return Kd(n);if(dr(e,t))return 16;if(vi(e,t))return 8;if(Ei(e,t))return 8;return 1}function ha(e){try{let t=new URL(e);return t.protocol==="https:"&&t.hostname.endsWith(".blob.core.windows.net")}catch{return!1}}function Ot(e,t,r,n,i,s){let a={Range:`bytes=${t}-${r}`,"Accept-Encoding":"identity","User-Agent":bt};if(n)a["If-Match"]=n;let o=setTimeout(()=>i.abort(),s);return fetch(e,{method:"GET",headers:a,redirect:"follow",signal:i.signal}).finally(()=>clearTimeout(o))}function Ve(e,t){let r=process.env[e];if(r===void 0||r==="")return t;let n=Number(r);return Number.isFinite(n)&&n>0?n:t}function Br(e){let t=new AbortController;if(e.signal.aborted)t.abort();else e.signal.addEventListener("abort",()=>t.abort(),{once:!0});return t}async function Vd(e,t={}){let r=(process.env.FAST_CACHE_RANGE_VARIANT??"").trim().toUpperCase(),n=(w)=>r.includes(w),i=t.idleTimeoutMs??3e4,s=Math.min(Gn,Math.max(1,Math.floor(t.concurrency??1))),a=Math.max(1,Math.floor(t.blockBytes??ua(s))),o=Math.floor(Ve("FAST_CACHE_RANGE_INITIAL_BYTES",524288)),c=n("B")?Math.max(1,Math.min(a,o)):a,l=n("C")?Math.floor(Ve("FAST_CACHE_RANGE_PREFIX_RANGES",2)):0,d=n("C")?Math.max(1,Math.min(a,Math.floor(Ve("FAST_CACHE_RANGE_PREFIX_BYTES",1048576)))):a,u=n("D"),p=Math.max(1,Math.floor(Ve("FAST_CACHE_RANGE_PRIORITY_AHEAD",4))),f=n("E"),b=n("F"),y=Math.max(20,Math.floor(Ve("FAST_CACHE_RANGE_SLOW_MS",400))),g=b?Math.floor(Ve("FAST_CACHE_RANGE_MAX_HEDGES",2)):0,h=Math.max(2,Math.floor(Ve("FAST_CACHE_RANGE_SPLIT_PARTS",2))),k=Math.floor(Ve("FAST_CACHE_RANGE_RESERVE_CONNECTIONS",2)),A=(f||b)&&s>1?Math.min(s-1,Math.max(1,k)):0,v=A,C=Math.max(1,s-A),L=new AbortController,_=()=>L.abort();t.signal?.throwIfAborted(),t.signal?.addEventListener("abort",_,{once:!0});let B={wireBytes:0,logicalBytes:0,requests:0,hedges:0,splits:0,splitParts:0,hedgeReservedBytes:0},q=(w)=>{B.logicalBytes+=w.byteLength,ue("download",w.byteLength)},D=pe()?[]:null,G=performance.now(),I=()=>Math.round((performance.now()-G)*10)/10,W=(w,P)=>{if(!D)return;D[w]={index:w,...P}},x=(w,P,Y)=>{if(D&&D[w])D[w][P]=Y},U=()=>{t.signal?.removeEventListener("abort",_),L.abort()},ie=async()=>(U(),tr(e,{idleTimeoutMs:i,signal:t.signal}));ge("downloadRequestStart");let H=Br(L);B.requests++;let Z=await Ot(e,0,c-1,void 0,H,i);ge("downloadResponseHeaders"),W(0,{bytes:0,startMs:0,headersMs:I(),firstChunkMs:null,bodyDoneMs:null,yieldMs:null,consumerWaitMs:null});let F=(w)=>{B.wireBytes+=w.byteLength,q(w)};if(Z.status===200)return t.signal?.removeEventListener("abort",_),Ue(e,Z,H,{idleTimeoutMs:i,onChunk:F});if(Z.status!==206)return H.abort(),ie();let S;try{S=Ir(Z.headers.get("content-range"))}catch(w){throw H.abort(),U(),w}let N=S.total,j=Math.min(c,N)-1;if(S.start!==0||S.end!==j)throw H.abort(),U(),Error(`Range response ${S.start}-${S.end} does not match 0-${j}/${N}`);let E=Z.headers.get("content-length");if(E!==null&&Number(E)!==S.end-S.start+1)throw H.abort(),U(),Error("Range response Content-Length does not match Content-Range");let M=Z.headers.get("etag");if(!M||M.startsWith("W/"))return H.abort(),ie();let T=S.end-S.start+1;x(0,"bytes",T);let O;try{O=await Ue(e,Z,H,{idleTimeoutMs:i,onChunk:F}),x(0,"firstChunkMs",I())}catch(w){throw H.abort(),U(),w}if(O.first.byteLength>T)throw H.abort(),U(),Error("Initial range exceeded the expected bytes");let R=[],K=j+1,ne=0;while(K<N){let w=ne<l?d:a,P=Math.min(K+w,N)-1;R.push({start:K,end:P,size:P-K+1}),K=P+1,ne++}let ye=Number(process.env.FAST_CACHE_RANGE_MAX_DUPLICATE_PCT??"5"),ce=Number.isFinite(ye)?Math.max(0,Math.min(100,ye)):5,we=Math.floor(Ve("FAST_CACHE_RANGE_MAX_DUPLICATE_BYTES",16777216)),ve=Math.min(Math.floor(N*ce/100),we),be=[],Le=new Set,it=0,ni=-1,ii=0,ze,si=!1,Je=0,Ft=[],Ha=()=>new Promise((w)=>{if(L.signal.aborted||si){w(!1);return}if(Je<v){Je++,w(!0);return}Ft.push(w)}),ai=()=>{Je=Math.max(0,Je-1);while(Je<v&&Ft.length>0){let w=Ft.shift();Je++,w(!0)}},Ga=()=>{while(Ft.length>0)Ft.shift()(!1)},Yr=(w,P,Y)=>{if(w.status===412)throw Error("ETag changed while downloading; range request rejected");if(w.status===200)throw Error("Server ignored the Range header on a subsequent request");if(w.status!==206)throw new ae(`Range request failed with ${w.status}`,w.status);let Q=Ir(w.headers.get("content-range"));if(Q.start!==P||Q.end!==Y||Q.total!==N)throw Error(`Range response ${Q.start}-${Q.end}/${Q.total} does not match requested ${P}-${Y}/${N}`);if(w.headers.get("etag")!==M)throw Error("ETag changed while downloading");let ee=w.headers.get("content-length"),J=Y-P+1;if(ee!==null&&Number(ee)!==J)throw Error("Range response Content-Length does not match Content-Range")},oi=(w)=>{let P=D?.[w.index+1];if(P&&P.headersMs===null)P.headersMs=I()},ci=(w)=>{let P=D?.[w.index+1];if(P&&P.firstChunkMs===null)P.firstChunkMs=I()},nr=(w)=>{if(w.settled)return;w.settled=!0,x(w.index+1,"bodyDoneMs",I());for(let P of w.controllers)P.abort();if(w.controllers.clear(),ii++,ii===R.length)ge("downloadNetworkLastByte");w.resolve(w.buffer)},Kr=(w,P)=>{if(ze===void 0)ze=P;for(let Y of be){if(!Y||Y.settled)continue;Y.settled=!0;for(let Q of Y.controllers)Q.abort();Y.controllers.clear(),Y.reject(ze)}L.abort()},Ya=async(w)=>{let P=Br(L);w.controllers.add(P),B.requests++;try{let Y=await Ot(e,w.start,w.end,M,P,i);if(w.settled||P.signal.aborted)return;oi(w),Yr(Y,w.start,w.end);let Q=await Ue(e,Y,P,{idleTimeoutMs:i}),ee=0,J=(te)=>{if(w.settled||P.signal.aborted)return;if(ee+te.byteLength>w.size)throw Error(`Range ${w.index} exceeded the expected ${w.size} bytes`);w.buffer.set(te,ee),ee+=te.byteLength,w.received=ee,B.wireBytes+=te.byteLength,ci(w)};if(Q.first.byteLength>0)J(Q.first);for await(let te of Q.rest){if(w.settled||P.signal.aborted)break;J(te)}if(w.settled||P.signal.aborted)return;if(ee!==w.size)throw Error(`Range ${w.index} ended after ${ee} of ${w.size} bytes`);nr(w)}catch(Y){if(P.signal.aborted||w.settled)return;Kr(w,Y)}finally{if(w.controllers.delete(P),!P.signal.aborted)P.abort()}},Ka=async(w,P,Y,Q)=>{if(!await Ha())return!1;let J=Br(L);w.controllers.add(J),B.requests++;let te=!1;try{let Te=await Ot(e,P,Y,M,J,i);if(w.settled||J.signal.aborted)return!1;oi(w),Yr(Te,P,Y);let We=await Ue(e,Te,J,{idleTimeoutMs:i}),Pe=Y-P+1,je=0,Pt=($e)=>{if(w.settled||J.signal.aborted)return;if(je+$e.byteLength>Pe)throw Error(`Range ${w.index} split part exceeded the expected ${Pe} bytes`);w.buffer.set($e,Q+je),je+=$e.byteLength,B.wireBytes+=$e.byteLength,ci(w)};if(We.first.byteLength>0)Pt(We.first);for await(let $e of We.rest){if(w.settled||J.signal.aborted)break;Pt($e)}if(w.settled||J.signal.aborted)return!1;if(je!==Pe)throw Error(`Range ${w.index} split part ended after ${je} of ${Pe} bytes`);return te=!0,!0}catch(Te){if(J.signal.aborted||w.settled)return!1;return Kr(w,Te),!1}finally{if(w.controllers.delete(J),!J.signal.aborted)J.abort();ai()}},Va=(w)=>{if(!f||w.splitStarted||w.settled)return!1;w.splitStarted=!0,w.hedgeAttempts=g,B.splits++;let P=w.received;for(let te of[...w.controllers])te.abort();w.controllers.clear();let Y=w.size-P;if(Y<=0)return nr(w),!0;let Q=Math.min(h,Y),ee=Math.ceil(Y/Q),J=[];for(let te=P;te<w.size;te+=ee){let Te=Math.min(w.size,te+ee)-1;B.splitParts++,J.push(Ka(w,w.start+te,w.start+Te,te))}return Promise.all(J).then((te)=>{if(w.settled)return;if(te.every(Boolean))w.received=w.size,nr(w)}).catch((te)=>{if(!w.settled)Kr(w,te)}),!0},qa=(w)=>{if(!b||w.splitStarted||w.settled)return!1;if(w.hedgeAttempts>0||B.hedges>=g)return!1;if(Je>=v)return!1;let P=w.received,Y=w.size-P;if(Y<=0)return!1;if(B.hedgeReservedBytes+Y>ve)return!1;w.hedgeAttempts++,B.hedges++,B.hedgeReservedBytes+=Y,Je++;let Q=w.start+P,ee=w.end,J=Br(L);w.controllers.add(J),B.requests++;let te=new Uint8Array(Y);return(async()=>{try{let Te=await Ot(e,Q,ee,M,J,i);if(w.settled||J.signal.aborted)return;Yr(Te,Q,ee);let We=await Ue(e,Te,J,{idleTimeoutMs:i}),Pe=0,je=(He)=>{if(w.settled||J.signal.aborted)return;if(Pe+He.byteLength>Y)throw Error(`Range ${w.index} hedge exceeded the expected ${Y} bytes`);te.set(He,Pe),Pe+=He.byteLength,B.wireBytes+=He.byteLength};if(We.first.byteLength>0)je(We.first);for await(let He of We.rest){if(w.settled||J.signal.aborted)break;je(He)}if(w.settled||J.signal.aborted)return;if(Pe!==Y)throw Error(`Range ${w.index} hedge ended after ${Pe} of ${Y} bytes`);for(let He of[...w.controllers])if(He!==J)He.abort();let Pt=w.received,$e=Pt-P;if($e<Y)w.buffer.set(te.subarray($e),Pt);w.received=w.size,nr(w)}catch{}finally{if(w.controllers.delete(J),!J.signal.aborted)J.abort();ai()}})(),!0},di=(w)=>{let P=be[w];if(P)return P;let Y=R[w],Q,ee,J=new Promise((Te,We)=>{Q=Te,ee=We});J.catch(()=>{return});let te={index:w,start:Y.start,end:Y.end,size:Y.size,buffer:new Uint8Array(Y.size),received:0,settled:!1,hedgeAttempts:0,splitStarted:!1,controllers:new Set,promise:J,resolve:Q,reject:ee};return be[w]=te,Le.add(w),W(w+1,{bytes:Y.size,startMs:I(),headersMs:null,firstChunkMs:null,bodyDoneMs:null,yieldMs:null,consumerWaitMs:null,consumerWaitStartMs:null}),Ya(te),te},ir=(w)=>{while(ze===void 0&&it<R.length&&Le.size<w&&(!u||it<=ni+p))di(it++)},Ja=async function*(w,P,Y){let Q=0;for await(let ee of w){if(Q+=ee.byteLength,Q>P)throw Error(`${Y} exceeded the expected ${P} bytes`);yield ee}if(Q!==P)throw Error(`${Y} ended after ${Q} of ${P} bytes`)},ja=(w,P)=>new Promise((Y,Q)=>{let ee=!1,J=setTimeout(()=>{if(ee)return;ee=!0,Y(null)},P);J.unref?.(),w.then((te)=>{if(ee)return;ee=!0,clearTimeout(J),Y(te)},(te)=>{if(ee)return;ee=!0,clearTimeout(J),Q(te)})});ir(Math.max(1,C-1));let Xa={[Symbol.asyncIterator](){return async function*(){try{try{if(yield*Ja(O.rest,T-O.first.byteLength,"Initial range"),x(0,"bodyDoneMs",I()),x(0,"yieldMs",I()),x(0,"consumerWaitMs",0),R.length===0)ge("downloadNetworkLastByte")}catch(w){throw ze??w}ir(C);for(let w=0;w<R.length;w++){if(ze!==void 0)throw ze;ni=w,ir(C);let P=di(w),Y=performance.now();x(w+1,"consumerWaitStartMs",I());let Q=null;for(;;){if(Q=await ja(P.promise,y).catch((J)=>{throw ze??J}),Q!==null)break;let ee=!1;if(f&&!P.splitStarted&&!P.settled)ee=Va(P);else if(b&&!P.splitStarted&&P.hedgeAttempts===0&&!P.settled)ee=qa(P);if(!ee){Q=await P.promise.catch((J)=>{throw ze??J});break}}x(w+1,"consumerWaitMs",Math.round((performance.now()-Y)*10)/10),x(w+1,"yieldMs",I()),Le.delete(w),ir(C),q(Q),yield Q}}finally{si=!0,t.signal?.removeEventListener("abort",_);for(let w of be){if(!w)continue;for(let P of w.controllers)P.abort();w.controllers.clear()}if(Ga(),L.abort(),!H.signal.aborted)H.abort();if(m("rangeVariant",r),m("rangeLogicalBytes",B.logicalBytes),m("rangeWireBytes",B.wireBytes),m("rangeDuplicateBytes",Math.max(0,B.wireBytes-B.logicalBytes)),m("rangeHedgeReservedBytes",B.hedgeReservedBytes),m("rangeMaxDuplicateBytes",ve),m("rangeRequestCount",B.requests),m("rangeHedgeCount",B.hedges),m("rangeSplitCount",B.splits),m("rangeSplitParts",B.splitParts),D)m("downloadRangeEvents",D),m("downloadRangeCount",D.length)}}()}};return{status:206,contentLength:N,first:O.first,rest:Xa,bytesRead:()=>B.logicalBytes,url:e,concurrency:C}}async function ma(e,t={}){if(process.env.FAST_CACHE_RANGE_VARIANT)return Vd(e,t);let r=t.idleTimeoutMs??3e4,n=Math.min(Gn,Math.max(1,Math.floor(t.concurrency??1))),i=Math.max(1,Math.floor(t.blockBytes??ua(n))),s=(()=>{let E=Number(process.env.FAST_CACHE_RANGE_WINDOW_BYTES);if(Number.isInteger(E)&&E>=i&&E<=1024*rr)return E;return Math.min(Gd,Math.max(i,n*i))})(),a=new AbortController,o=()=>a.abort();t.signal?.throwIfAborted(),t.signal?.addEventListener("abort",o,{once:!0});let c=0,l=(E)=>{c+=E.byteLength,ue("download",E.byteLength)},d=async()=>(t.signal?.removeEventListener("abort",o),a.abort(),tr(e,{idleTimeoutMs:r,signal:t.signal})),u=pe(),p=performance.now(),f=u?[]:null,b=(E,M)=>{if(!f)return;f[E]={index:E,...M}},y=()=>Math.round((performance.now()-p)*10)/10;ge("downloadRequestStart");let g=await Ot(e,0,i-1,void 0,a,r);if(ge("downloadResponseHeaders"),f)b(0,{bytes:0,startMs:0,headersMs:y(),firstChunkMs:null,bodyDoneMs:null,yieldMs:null,consumerWaitMs:null});if(g.status===200)return Ue(e,g,a,{idleTimeoutMs:r,onChunk:l});if(g.status!==206)return d();let h;try{h=Ir(g.headers.get("content-range"))}catch(E){throw a.abort(),t.signal?.removeEventListener("abort",o),E}let k=h.total,A=Math.min(i,k)-1;if(h.start!==0||h.end!==A)throw a.abort(),t.signal?.removeEventListener("abort",o),Error(`Range response ${h.start}-${h.end} does not match 0-${A}/${k}`);let v=g.headers.get("content-length");if(v!==null&&Number(v)!==h.end-h.start+1)throw a.abort(),t.signal?.removeEventListener("abort",o),Error("Range response Content-Length does not match Content-Range");let C=g.headers.get("etag");if(!C||C.startsWith("W/"))return d();let L=Math.ceil(k/i),_=A+1,B=(()=>{let E=k-_;if(E<=0||L>=n)return i;let M=Math.ceil(E/n),T=65536;return Math.max(T,Math.min(i,Math.ceil(M/T)*T))})(),q=_>=k?0:Math.ceil((k-_)/B),D=Math.max(1,Math.min(n,q||1,Math.floor(s/B)||1)),G=new Map,I=1,W,x=!1,U=(E)=>{if(W!==void 0||x)return;let M=E===1?_:_+(E-1)*B,T=Math.min(M+B,k)-1,O=T-M+1;if(f)b(E,{bytes:O,startMs:y(),headersMs:null,bodyDoneMs:null,yieldMs:null,consumerWaitMs:null,consumerWaitStartMs:null});let R=(async()=>{let K=await Ot(e,M,T,C,a,r);if(f&&f[E])f[E].headersMs=y();if(K.status===412)throw Error("ETag changed while downloading; range request rejected");if(K.status===200)throw Error("Server ignored the Range header on a subsequent request");if(K.status!==206)throw new ae(`Range request failed with ${K.status}`,K.status);let ne=Ir(K.headers.get("content-range"));if(ne.start!==M||ne.end!==T)throw Error(`Range response ${ne.start}-${ne.end} does not match requested ${M}-${T}`);if(ne.total!==k)throw Error(`Range response total ${ne.total} does not match ${k}`);if(K.headers.get("etag")!==C)throw Error("ETag changed while downloading");let ye=K.headers.get("content-length");if(ye!==null&&Number(ye)!==O)throw Error("Range response Content-Length does not match Content-Range");let ce=await Ue(e,K,a,{idleTimeoutMs:r}),we=new Uint8Array(O),ve=0,be=(Le)=>{if(ve+Le.byteLength>O)throw Error(`Range ${E} exceeded the expected ${O} bytes`);we.set(Le,ve),ve+=Le.byteLength};if(ce.first.byteLength>0)be(ce.first);for await(let Le of ce.rest)be(Le);if(ve!==O)throw Error(`Range ${E} ended after ${ve} of ${O} bytes`);if(E===q)ge("downloadNetworkLastByte");if(f&&f[E])f[E].bodyDoneMs=y();return we})();R.catch((K)=>{if(W===void 0)W=K;a.abort()}),G.set(E,R)},ie=(E)=>{while(W===void 0&&!x&&I<=q&&G.size<E)U(I++)},H;try{if(H=await Ue(e,g,a,{idleTimeoutMs:r,onChunk:l}),f&&f[0])f[0].firstChunkMs=y()}catch(E){throw a.abort(),t.signal?.removeEventListener("abort",o),W??E}let Z=h.end-h.start+1;if(f&&f[0])f[0].bytes=Z;if(H.first.byteLength>Z)throw a.abort(),t.signal?.removeEventListener("abort",o),Error(`Initial range exceeded the expected ${Z} bytes`);let F=process.env.FAST_CACHE_ADAPTIVE_DOWNLOAD!=="0",S=D;ie(S-1);let N=async function*(E,M,T){let O=0;for await(let R of E){if(O+=R.byteLength,O>M)throw Error(`${T} exceeded the expected ${M} bytes`);yield R}if(O!==M)throw Error(`${T} ended after ${O} of ${M} bytes`)},j={[Symbol.asyncIterator](){return async function*(){try{try{if(yield*N(H.rest,Z-H.first.byteLength,"Initial range"),f&&f[0])f[0].bodyDoneMs=y(),f[0].yieldMs=y(),f[0].consumerWaitMs=0}catch(M){throw W??M}ie(S);let E=performance.now();for(let M=1;M<=q;M++){let T=G.get(M);if(!T)throw W??Error("Range request was not started");let O=performance.now();if(f&&f[M])f[M].consumerWaitStartMs=y();let R;try{R=await T}catch(ye){throw W??ye}let K=performance.now()-O;if(f&&f[M])f[M].consumerWaitMs=Math.round(K*10)/10,f[M].yieldMs=y();let ne=O-E;if(F)S=Yd(S,D,ne,K);G.delete(M),ie(S),l(R),E=performance.now(),yield R}}finally{if(m("downloadWindowFinal",S),f)m("downloadRangeEvents",f),m("downloadRangeCount",f.length);if(x=!0,t.signal?.removeEventListener("abort",o),G.size)a.abort(),await Promise.allSettled(G.values()),G.clear()}}()}};return{status:206,contentLength:k,first:H.first,rest:j,bytesRead:()=>c,url:e,concurrency:D}}import{spawn as Jd}from"node:child_process";import{lstatSync as jd,statSync as Xd}from"node:fs";import*as Dr from"node:path";var pa=`#!/usr/bin/env python3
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
`;var Zd=8,Qd=4096,el=117440512,tl=750,rl={PATH:"/usr/sbin:/usr/bin:/sbin:/bin",LC_ALL:"C"},nl=(e,t,r)=>Jd(e,t,r);function il(e){let t=e.trim();if(!/^\d+$/.test(t))return 0;let r=Number(t);return Number.isSafeInteger(r)&&r<=el?r:0}function ga(e,t={}){let r=t.env??process.env;if(r.FAST_CACHE_INODE_PREFETCH==="0"||r.GITHUB_ACTIONS!=="true"||r.RUNNER_ENVIRONMENT!=="github-hosted"||(t.platform??process.platform)!=="linux"||(t.arch??process.arch)!=="x64"||!(t.bun??typeof Bun<"u"))return;let n=new Set;for(let k of e){if(n.size>=Zd)break;n.add(Dr.resolve(k))}if(n.size===0)return;let i,s,a,o,c,l="",d=0,u=!1,p=!1,f=t.rootDev,b=(k,A=!1)=>{if(p)return;if(p=!0,c!==void 0)clearTimeout(c);if(A){try{i?.kill("SIGTERM")}catch{}try{i?.unref?.()}catch{}i?.stdin?.destroy(),i?.stdout?.destroy()}a?.(k)},y=()=>{if(i)return;let k;try{k=(t.spawn??nl)("/usr/bin/sudo",["-n","--","/usr/bin/python3","-I","-S","-c",pa],{cwd:"/",env:rl,shell:!1,stdio:["pipe","pipe","ignore"]})}catch{p=!0,s=Promise.resolve(0);return}i=k,s=new Promise((A)=>{a=A}),k.on("error",()=>b(0)),k.on("close",(A)=>b(A===0?il(l):0)),k.stdin?.on("error",()=>b(0,!0)),k.stdin?.on("drain",()=>{u=!1}),k.stdout?.on("error",()=>b(0,!0)),k.stdout?.on("data",(A)=>{if(l.length<32)l+=String(A)})};return{created:(k)=>{if(o||p||u||d>=Qd)return;let A=k;if(!n.has(A)&&!n.has(Dr.dirname(A)))return;let v;try{v=jd(A),f??=Xd("/").dev}catch{return}if(v.isSymbolicLink()||!v.isDirectory())return;if(v.dev!==f||!Number.isSafeInteger(v.ino)||v.ino<=0)return;if(y(),!i?.stdin)return;try{u=!i.stdin.write(`${v.ino}
`),d++}catch{b(0,!0)}},stop:()=>{if(o)return o;if(!i||!s)return o=Promise.resolve(0);try{i.stdin?.end()}catch{b(0,!0)}if(!p)c=setTimeout(()=>b(0,!0),t.timeoutMs??tl);return o=s}}}function Vn(e){e.release?.()}function sl(e){if(!e||e.length===0)throw new Se("Path Validation Error: At least one directory or file path is required")}function al(e){if(e.length>512)throw new Se(`Key Validation Error: ${e} cannot be larger than 512 characters.`);if(!/^[^,]*$/.test(e))throw new Se(`Key Validation Error: ${e} cannot contain commas.`)}function ya(e,t){let r=Ur.resolve(t),n=e.filter((i)=>!/[*?[]/.test(i));return yn(n,r).filter((i)=>i!==r&&i!==Ur.parse(i).root)}function ol(e=process.env){let t=e.FAST_CACHE_PARALLEL_DECOMPRESS;if(!t)return 0;let r=Number(t);if(!Number.isFinite(r)||r<1)return 0;return Math.min(32,Math.floor(r))}function cl(e,t,r=process.env,n=process.platform){if(n!=="linux")return[];let i=r.FAST_CACHE_NOATIME;if(!(i==="1"||i===void 0&&dr(r,n)))return[];return ya(e,t)}var dl=16777216,ll=67108864,ul=100;function fl(e){return e.bun&&e.platform==="linux"&&e.arch==="x64"&&e.concurrency===8&&e.contentLength!==void 0&&e.contentLength>=dl&&e.contentLength<=ll&&e.format==="zstd"&&e.framed&&e.connectMs<=ul}function hl(e,t){let r={connectStart:t,waitMs:0,lastByteAt:performance.now()};return{rest:{[Symbol.asyncIterator](){let i=e[Symbol.asyncIterator]();return{async next(){let s=performance.now();try{let a=await i.next();if(a.done)r.eofAt=performance.now(),Ne("downloadEof");else r.lastByteAt=performance.now();return a}finally{r.waitMs+=performance.now()-s}},async return(s){if(i.return)return i.return(s);return{value:void 0,done:!0}},async throw(s){if(i.throw)return i.throw(s);throw s}}}},timing:r}}function ml(e){let t=Tr.byteLength,r=e.contentLength===void 0?void 0:e.contentLength-t;if(e.first.byteLength>=t)return{...e,first:e.first.subarray(t),contentLength:r};let n=t-e.first.byteLength,i={[Symbol.asyncIterator](){return async function*(){for await(let s of e.rest){if(n>0){if(s.byteLength<=n){n-=s.byteLength,Vn(s);continue}let a=s.release,o=s.subarray(n);if(a)o.release=a;n=0,yield o;continue}yield s}}()}};return{...e,first:new Uint8Array(0),rest:i,contentLength:r}}function Yn(e){if(m("bodyWaitMs",e.waitMs),e.lastByteAt!==void 0)m("bodyLastMs",e.lastByteAt-e.connectStart);if(e.eofAt!==void 0)m("finishAfterBodyMs",performance.now()-e.eofAt)}async function pl(e,t){let r=performance.now(),n=0,i=e.first.byteLength;if(e.first.byteLength>0){let o=performance.now();await t.write(e.first),n+=performance.now()-o,Vn(e.first)}for await(let o of e.rest){i+=o.byteLength;let c=performance.now();await t.write(o),n+=performance.now()-c,Vn(o)}if(e.contentLength!==void 0&&i!==e.contentLength)throw Error(`Incomplete download. Expected ${e.contentLength} bytes, got ${i}`);let a=performance.now()-r;return ue("decompressed",i),{downloadMs:a,extractMs:n}}async function gl(e,t,r,n,i=!1){let s=fr(t,i);if(!s)return{...await pl(e,r),decompressMs:0};let a=performance.now(),o=0,c=0,l=0,d=e.first.byteLength,u=(async()=>{for await(let f of s){l+=f.byteLength,ue("decompressed",f.byteLength);let b=performance.now();await r.write(f),c+=performance.now()-b}})();u.catch((f)=>s.destroy(f));try{let f=e.first;if(f.byteLength>0){let b=performance.now(),y=f.release;if(!(y?s.write(f,y):s.write(f)))await kt(s);o+=performance.now()-b}for await(let b of e.rest){n?.throwIfAborted(),d+=b.byteLength;let y=performance.now(),g=b.release;if(!(g?s.write(b,g):s.write(b)))await kt(s);o+=performance.now()-y}if(s.end(),await u,e.contentLength!==void 0&&d!==e.contentLength)throw Error(`Incomplete download. Expected ${e.contentLength} bytes, got ${d}`)}catch(f){throw s.destroy(f),await u.catch(()=>{return}),f}let p=performance.now()-a;return m("decompressedBytes",l),{downloadMs:p,extractMs:c,decompressMs:o}}function Kn(e){let t=e;if(t.name==="HttpError"&&typeof t.statusCode==="number"&&t.statusCode>=500)Dt(`Failed to restore: ${t.message}`);else Ee(`Failed to restore: ${t.message??String(e)}`)}async function wa(e,t,r=[],n={},i=!1){Ne("restoreCacheStart"),sl(e);let s=wt();if(!Ci(s)){de(`Cache restore skipped: the effective cache-mode '${s}' does not permit reads.`),fe(`Skipped restore for paths [${e.join(", ")}] with primary key '${t}'.`);return}let a=[t,...r];if(a.length>10)throw new Se("Key Validation Error: Keys are limited to a maximum of 10.");for(let k of a)al(k);let o=yt();fe(`Cache service version: ${o}`);let c=Nr(),l=o==="v2"?ca:ia,d;Ne("lookupStart"),he("restore.lookup");try{d=await l.getCacheEntry(t,r,e,c,i)}catch(k){let A=k.message??"";if(A.includes(Ri)){Kn(new Xr(A));return}Kn(k);return}finally{le("restore.lookup"),Ne("lookupEnd")}if(!d){fe(`Cache not found for version of keys: ${a.join(", ")}`);return}try{m("downloadHost",new URL(d.archiveLocation).hostname)}catch{}if(o==="v2")if(d.cacheKey!==t)de(`Cache hit for restore-key: ${d.cacheKey}`);else de(`Cache hit for: ${d.cacheKey}`);if(n.lookupOnly)return de("Lookup only - skipping download"),d.cacheKey;let u=St(),p=yn(e,u),f=cl(e,u),b=16777216,y,g=new hn({destination:u,allowedRoots:p,noatimeRoots:f,onDirectoryCreated:(k)=>y?.created(k),onFirstFileStart:()=>ge("firstFileStart"),onFirstFileOpen:()=>ge("firstFileOpen"),concurrency:parseInt(process.env.FAST_CACHE_EXTRACT_CONCURRENCY??"64",10),maxBufferedBytes:parseInt(process.env.FAST_CACHE_MAX_BUFFERED_BYTES??String(134217728),10),onWarning:(k)=>fe(k)}),h;try{let k=performance.now();Ne("connectStart"),he("restore.connect");let A=parseInt(process.env.FAST_CACHE_SOCKET_TIMEOUT_MS??"30000",10),v=fa();h=v>1&&ha(d.archiveLocation)?await ma(d.archiveLocation,{concurrency:v,idleTimeoutMs:A}):await tr(d.archiveLocation,{idleTimeoutMs:A}),le("restore.connect"),Ne("connectEnd");let L=performance.now()-k;m("downloadMode",h.concurrency!==void 0?"ranges":"single"),m("downloadConcurrency",h.concurrency??1);let _=pe()?hl(h.rest,k):void 0,B=_?{...h,rest:_.rest}:h;if(m("downloadBytes",h.contentLength??0),h.contentLength!==void 0)de(`Cache Size: ~${Math.round(h.contentLength/1048576)} MB (${h.contentLength} B)`);if(h.first.byteLength===0)throw Error("Downloaded cache archive is empty");if(process.env.FAST_CACHE_INODE_PREFETCH==="1"||h.contentLength===void 0||h.contentLength>=b)y=ga(ya(e,u));let D=Pi(h.first),G=Nn(h.first),I=Is(h.first),W=I&&!G?ml(B):B;if(I&&process.env.FAST_CACHE_FAST_TAR!=="0")g.setFastTar(!0);g.setArchiveBytes(h.contentLength);let x=G?ol():0,U=G&&typeof Bun>"u"&&x===0,ie=!U&&x===0&&fl({bun:typeof Bun<"u",platform:process.platform,arch:process.arch,concurrency:h.concurrency,contentLength:h.contentLength,format:D,framed:G,connectMs:L});if(m("pipelinedZstd",ie),G&&x>0){Ne("extractStart"),he("restore.extract");let F=new Fn(x);try{let S=await zs(B.first,B.rest,g,F),N=await g.finish();if(_)Yn(_.timing);return le("restore.extract",{meta:{format:D,framed:!0,parallelDecompress:x}}),m("parallelDecompressConcurrency",x),m("parallelDecompressFrames",S.frames),m("parallelDecompressedBytes",S.decompressedBytes),m("entries",N.entries),m("files",N.files),m("directories",N.directories),m("symlinks",N.symlinks),m("hardlinks",N.hardlinks),m("peakExtractBuffer",N.maxBufferedBytes),m("inlineNativeFiles",N.inlineNativeFiles),m("noatimeRoots",N.noatimeRoots),de("Cache restored successfully"),d.cacheKey}finally{await F.close().catch(()=>{return})}}if(U){Ne("extractStart"),he("restore.extract"),await Us(B.first,B.rest,g);let F=await g.finish();if(_)Yn(_.timing);return le("restore.extract",{meta:{format:D,framed:!0}}),m("entries",F.entries),m("files",F.files),m("directories",F.directories),m("symlinks",F.symlinks),m("hardlinks",F.hardlinks),m("peakExtractBuffer",F.maxBufferedBytes),m("inlineNativeFiles",F.inlineNativeFiles),m("noatimeRoots",F.noatimeRoots),de("Cache restored successfully"),d.cacheKey}Ne("extractStart"),he("restore.extract");let H=await gl(W,D,g,void 0,ie),Z=await g.finish();if(_)Yn(_.timing);if(le("restore.extract",{meta:{format:D,downloadMs:H.downloadMs,decompressMs:H.decompressMs,extractorMs:H.extractMs}}),m("entries",Z.entries),m("files",Z.files),m("directories",Z.directories),m("symlinks",Z.symlinks),m("hardlinks",Z.hardlinks),m("peakExtractBuffer",Z.maxBufferedBytes),G)m("inlineNativeFiles",Z.inlineNativeFiles);if(m("noatimeRoots",Z.noatimeRoots),m("openFileHandles",g.openFileHandles),g.openFileHandles>0)Ee(`${g.openFileHandles} file handle(s) were left open`);return de("Cache restored successfully"),d.cacheKey}catch(k){await g.finish().catch(()=>{return}),Kn(k);return}finally{if(y){let k=await y.stop().catch(()=>0);if(m("inodePrefetchBytes",k),!k)fe("No inode table prefetch advice was issued")}}}Ge();_e();Oe();me();Mr();_e();me();ct();import{spawn as yl}from"node:child_process";import{once as wl}from"node:events";import{createReadStream as bl,createWriteStream as ba,mkdtempSync as kl,rmSync as ka,statSync as vl}from"node:fs";import{availableParallelism as va,tmpdir as El}from"node:os";import*as Jn from"node:path";import{Readable as Sl}from"node:stream";import{finished as Cl,pipeline as Al}from"node:stream/promises";var nt=1048576,qn=16*nt,_l=128*nt;function Ea(e,t){if(e==="gzip")return null;let r=process.env.FAST_CACHE_STREAM_FRAME_BYTES;if(r!==void 0&&r!==""){let a=Number(r);if(!Number.isFinite(a)||a<=0)return null;return Math.max(4096,Math.floor(a))}let n=process.env.FAST_CACHE_STREAM_FRAME_MIB;if(n===void 0||n==="")return null;let i=n.trim().toLowerCase();if(i==="0"||i==="off"||i==="false")return null;if(i==="dynamic"){if(!t||t.entriesScanned===0||t.observedBytes===0)return null;if(!t.truncated){if(t.observedBytes<qn)return null;let a=Math.max(qn,Math.min(_l,t.observedBytes/8));return Math.max(qn,Math.round(a/nt)*nt)}if(t.largeFileFraction>=.25)return 16*nt;if(t.largeFileFraction<=.05)return 64*nt;return 32*nt}let s=Number(n);if(!Number.isFinite(s)||s<=0)return null;return Math.max(4096,Math.round(s*nt))}function Sa(){let e=Number(process.env.FAST_CACHE_STREAM_FRAME_CONCURRENCY);if(Number.isFinite(e)&&e>0)return Math.min(8,Math.floor(e));let t=typeof va==="function"?va():1;return Math.max(1,Math.min(4,t-1))}async function xl(e,t,r,n){let i=tn(r,{threads:n});if(i){let a=yl("zstd",i,{stdio:["pipe","pipe","pipe"]}),o=ba(t,{highWaterMark:1048576});a.stdout.pipe(o);let c=[];a.stderr.on("data",(u)=>c.push(u)),a.stdin.on("error",()=>{return}),o.on("error",()=>{return});let l=new Promise((u,p)=>{a.on("error",p),a.on("exit",(f)=>{if(f===0)u();else p(Error(`stream frame zstd exited ${f??"signal"}: ${Buffer.concat(c).toString("utf8").slice(-500)}`))})}),d;try{for(let u of e)if(!a.stdin.write(u))await wl(a.stdin,"drain");a.stdin.end()}catch(u){d=u,a.stdin.destroy(u)}try{await l,await Cl(o)}catch(u){throw o.destroy(),u}if(d)throw d;return}let s=ur(r,{threads:n});await Al(Sl.from(e,{objectMode:!1}),s,ba(t,{highWaterMark:1048576}))}async function*Ca(e,t,r,n){let i=Math.max(1,Math.floor(n)),s=Math.max(i+2,4),a=kl(Jn.join(El(),"fast-cache-streamframes-")),o=[],c=[],l=0,d=0,u=0,p=!1,f=!1,b,y,g,h,k=()=>{let I=y;y=void 0,I?.()},A=()=>{if(l<i)return Promise.resolve();return new Promise((I)=>{g=I})},v=()=>{l--;let I=g;g=void 0,I?.()},C=()=>{if(o.length<s)return Promise.resolve();return new Promise((I)=>{h=I})},L=()=>{if(o.length<s){let I=h;h=void 0,I?.()}},_=(I,W)=>{let x=u++,U=Jn.join(a,`${x}.zst`);if(l++,l>d)d=l;let ie=process.env.FAST_CACHE_STREAM_FRAME_ZSTD_THREADS??"1",H=(async()=>{try{await xl(I,U,t,ie);let Z=vl(U).size;if(Z<=0)throw Error(`stream frame ${x} compressed to zero bytes`);return{index:x,file:U,bytes:Z,uncompressedBytes:W}}finally{v()}})();H.catch(()=>{return}),c.push(H),o.push({index:x,promise:H}),k()},B=(async()=>{try{let I=[],W=0;for await(let x of e){if(p)break;if(x.byteLength===0)continue;let U=0;while(U<x.byteLength){if(p)break;if(W===0&&l>=i)await A();if(p)break;let ie=Math.min(x.byteLength-U,r-W);if(I.push(x.subarray(U,U+ie)),W+=ie,U+=ie,W>=r){if(o.length>=s)await C();if(p)break;let H=I,Z=W;I=[],W=0,ue("archive.uncompressed",Z),_(H,Z)}}}if(!p&&W>0){if(o.length>=s)await C();if(!p){let x=I,U=W;I=[],W=0,ue("archive.uncompressed",U),_(x,U)}}}catch(I){b=I}finally{f=!0,k()}})(),q=0,D=0,G=0;try{yield Ie({t:"FCA",v:1});while(!0){if(o.length>0){let I=o.shift();L();let W=await I.promise;if(process.env.TRACE_STREAM_FRAMES)console.error("consumer job",I.index,W.bytes);q++,D+=W.bytes,G+=W.uncompressedBytes,yield Ie({t:"f",k:"chunk",n:W.bytes});let x=bl(W.file);for await(let U of x)yield U;ka(W.file,{force:!0});continue}if(f){if(b)throw b;break}await new Promise((I)=>{y=I})}yield Ie({t:"end"})}finally{p=!0;let I=g;g=void 0,I?.();let W=h;if(h=void 0,W?.(),k(),await B.catch(()=>{return}),await Promise.allSettled(c),ka(a,{recursive:!0,force:!0}),m("streamFrames",q),m("streamFrameTargetBytes",r),m("streamFrameConcurrencyLimit",i),m("streamFrameConcurrencyMax",d),m("streamFrameSpoolBytes",D),m("streamFrameUncompressedBytes",G),q>0)m("framedArchive",!0)}}me();import{closeSync as Ml,constants as _a,lstatSync as Ll,openSync as Tl,readdirSync as Rl,readSync as Nl}from"node:fs";import*as xa from"node:path";import{constants as Ol,zstdCompressSync as Fl}from"node:zlib";var Pl=1048576,Bl=8388608,Il=_a.O_NOFOLLOW??0;function zr(e,t){let r=process.env[e];if(r===void 0)return t;let n=Number(r);return Number.isFinite(n)&&n>0?n:t}function Wr(e,t={}){return{enabled:!1,level:3,threads:"default",skipped:e,entriesScanned:0,observedBytes:0,largeFileFraction:0,sampledFiles:0,sampleBytes:0,ratioL1:1,ratioL3:1,compressMsL1:0,compressMsL3:0,predictedMsL1:0,predictedMsL3:0,scanMs:0,readMs:0,compressMs:0,totalMs:0,truncated:!1,...t}}function Aa(e,t){if(e.length===0)return{bytes:0,ms:0};let r=e.length===1?e[0]:Buffer.concat(e),n=performance.now();return{bytes:Fl(r,{params:{[Ol.ZSTD_c_compressionLevel]:t}}).byteLength,ms:performance.now()-n}}function Ma(e){if(process.env.FAST_CACHE_ADAPTIVE_COMPRESSION==="0")return Wr("disabled");if(e.length===0)return Wr("no-roots");let t=Math.floor(zr("FAST_CACHE_ADAPTIVE_SCAN_LIMIT",1024)),r=Math.max(1,Math.floor(zr("FAST_CACHE_ADAPTIVE_SAMPLE_FILES",8))),n=Math.max(4096,Math.floor(zr("FAST_CACHE_ADAPTIVE_SAMPLE_BYTES",131072))),i=zr("FAST_CACHE_ADAPTIVE_UPLOAD_MBPS",60),s=performance.now(),a=performance.now(),o=[],c=[...e].reverse(),l=0,d=0,u=0,p=!1;while(c.length>0&&l<t){let E=c.pop(),M;try{M=Rl(E)}catch{continue}for(let T of M){if(l>=t){p=!0;break}let O=xa.join(E,T),R;try{R=Ll(O)}catch{continue}if(l++,R.isDirectory())c.push(O);else if(R.isFile()){if(o.push({path:O,size:R.size}),d+=R.size,R.size>=Pl)u+=R.size}}}if(c.length>0)p=!0;let f=performance.now()-a;if(o.length===0||d<Bl)return Wr("small-or-empty",{entriesScanned:l,observedBytes:d,largeFileFraction:d?u/d:0,scanMs:f,totalMs:performance.now()-s,truncated:p});o.sort((E,M)=>M.size-E.size);let b=[];if(o.length<=r)b.push(...o);else{let E=Math.max(1,Math.ceil(r/2));for(let R=0;R<E;R++)b.push(o[R]);let M=r-b.length,T=E,O=o.length-T;for(let R=0;R<M&&O>0;R++){let K=T+Math.min(O-1,Math.floor((R+.5)*O/M));b.push(o[K])}}let y=performance.now(),g=[],h=0;for(let E of b){if(E.size<=0)continue;let M=[],T=E.size<=n?[0]:E.size<=n*3?[0,Math.max(0,E.size-n)]:[0,Math.floor(E.size/2-n/2),Math.max(0,E.size-n)],O=new Set,R=-1;try{R=Tl(E.path,_a.O_RDONLY|Il);for(let K of T){if(O.has(K)||K<0||K>=E.size)continue;O.add(K);let ne=Math.min(n,E.size-K);if(ne<=0)continue;let ye=Buffer.allocUnsafe(ne),ce=0;try{while(ce<ne){let we=Nl(R,ye,ce,ne-ce,K+ce);if(we<=0)break;ce+=we}}catch{continue}if(ce>0)M.push(ce===ye.length?ye:ye.subarray(0,ce)),h+=ce}}catch{}finally{if(R>=0)Ml(R)}if(M.length>0)g.push({size:E.size,chunks:M,bytes:M.reduce((K,ne)=>K+ne.byteLength,0)})}let k=performance.now()-y;if(h===0||g.length===0)return Wr("no-samples",{entriesScanned:l,observedBytes:d,largeFileFraction:d?u/d:0,scanMs:f,readMs:k,totalMs:performance.now()-s,truncated:p});let A=performance.now(),v=0,C=0,L=0,_=0,B=0,q=0,D=0;for(let E of g){let M=Aa(E.chunks,1),T=Aa(E.chunks,3);q+=M.ms,D+=T.ms,v+=M.bytes,C+=T.bytes;let O=Math.max(1,E.size);L+=M.bytes/E.bytes*O,_+=T.bytes/E.bytes*O,B+=O}let G=performance.now()-A,I=L/B,W=_/B,x=h/Math.max(q,.05),U=h/Math.max(D,.05),ie=i*1024*1024/1e3,H=Math.max(d/x,d*I/ie),Z=Math.max(d/U,d*W/ie),F=d?u/d:0,S=F>=.7;return{enabled:!0,level:W>=.95?1:3,threads:S?"all":"default",entriesScanned:l,observedBytes:d,largeFileFraction:F,sampledFiles:g.length,sampleBytes:h,ratioL1:I,ratioL3:W,compressMsL1:q,compressMsL3:D,predictedMsL1:H,predictedMsL3:Z,scanMs:f,readMs:k,compressMs:G,totalMs:performance.now()-s,truncated:p}}function jn(e,t){if(!pe())return;if(!e){m("adaptiveCompression","disabled");return}if(m("adaptiveCompression",e.enabled?"sampled":e.skipped??"skipped"),m("adaptiveSamplingMs",e.totalMs),m("adaptiveScanMs",e.scanMs),m("adaptiveReadMs",e.readMs),m("adaptiveCompressMs",e.compressMs),m("adaptiveEntriesScanned",e.entriesScanned),m("adaptiveTruncated",e.truncated),m("adaptiveObservedBytes",e.observedBytes),m("adaptiveLargeFileFraction",e.largeFileFraction),m("adaptiveSampledFiles",e.sampledFiles),m("adaptiveSampleBytes",e.sampleBytes),e.enabled)m("adaptiveRatioL1",e.ratioL1),m("adaptiveRatioL3",e.ratioL3),m("adaptiveCompressMsL1",e.compressMsL1),m("adaptiveCompressMsL3",e.compressMsL3),m("adaptivePredictedMsL1",e.predictedMsL1),m("adaptivePredictedMsL3",e.predictedMsL3),m("adaptiveChosenLevel",e.level),m("adaptiveChosenThreads",e.threads);if(t)m("adaptiveCompressionMethod",t)}ct();var qe=1048576;function Dl(e){if(!e||e.length===0)throw new Se("Path Validation Error: At least one directory or file path is required")}function Ul(e){if(e.length>512)throw new Se(`Key Validation Error: ${e} cannot be larger than 512 characters.`);if(!/^[^,]*$/.test(e))throw new Se(`Key Validation Error: ${e} cannot contain commas.`)}function zl(e){let t=Number(process.env.CACHE_UPLOAD_CHUNK_SIZE),r=e;if(Number.isFinite(t)&&t>0)r=Math.min(128*qe,t*qe);return Math.max(1,r??32*qe)}function La(){let e=Number(process.env.CACHE_UPLOAD_CONCURRENCY);if(Number.isFinite(e)&&e>0)return Math.min(64,Math.floor(e));return 8}async function Ra(e,t,r={},n=!1){try{return await Wl(e,t,r,n)}finally{Js()}}async function Wl(e,t,r,n){he("save.setup"),Dl(e),Ul(t);let i=wt();if(!Ai(i))return de(`Cache save skipped: the effective cache-mode '${i}' does not permit writes.`),fe(`Skipped save for paths [${e.join(", ")}] with key '${t}'.`),-1;let s=yt();fe(`Cache service version: ${s}`);let a=Nr(),o=St();le("save.setup"),he("save.resolve");let c=await ls(e,o);if(le("save.resolve"),fe("Cache Paths:"),fe(JSON.stringify(c.names)),c.roots.length===0)throw Error("Path Validation Error: Path(s) specified in the action for caching do(es) not exist, hence no cache is being saved.");let l=performance.now(),d=-1,u={entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0};if(s==="v2"){let p=parseInt(process.env.FAST_CACHE_UPLOAD_BLOCK_SIZE??String(4*qe),10),f=Math.max(4*qe,Number.isFinite(p)?p:4*qe),b=!1;try{b=Os(c.roots,Math.floor(f*.9))}catch{b=!1}if(m("uploadPreconnectEligible",b),b||process.env.FAST_CACHE_PRECONNECT_ALL==="1")Vs();he("save.reserve");let y=da(t,e,a,n),g=y.then((A)=>(le("save.reserve"),new zn(A.uploadUrl,{blockSize:f,concurrency:La(),startedAt:l}))),h=await Ta(c.roots,o,a,g,(A)=>{u=A}),k=await y;he("save.finalize"),d=await la(t,k.version,h.size),le("save.finalize"),de(`Cache Size: ~${Math.round(h.size/qe)} MB (${h.size} B)`)}else{he("save.reserve");let p=await sa(t,e,a,n);le("save.reserve");let f=new Wn(oa(p.cacheId),{token:Ze(),uploadChunkSize:zl(r.uploadChunkSize),concurrency:La()}),b=await Ta(c.roots,o,a,f,(y)=>{u=y});he("save.commit"),await aa(p.cacheId,b.size),le("save.commit"),de(`Cache Size: ~${Math.round(b.size/qe)} MB (${b.size} B)`),de("Cache saved successfully"),d=p.cacheId}return m("cacheId",d),m("compression",a),m("tarEntries",u.entries),m("tarFiles",u.files),m("tarSymlinks",u.symlinks),m("tarHardlinks",u.hardlinks),m("saveWallMs",performance.now()-l),d}async function Ta(e,t,r,n,i){let s={workspace:t,roots:e,onEntry:Vr()?(()=>{let b=0;return()=>{if(++b%1e4===0)fe(`Packing ${b} entries so far`)}})():void 0,onFileBytes:(b)=>ue("archive.read",b),onStats:i},a=null;if(r==="gzip")Qr(null),jn(null,r);else he("save.adaptiveSample"),a=Ma(e),le("save.adaptiveSample"),jn(a,r),Qr(a);let o;if(n instanceof Promise)n.catch(()=>{return});let c=r==="gzip"?null:Ea(r,a),l=null,d;if(c!==null)d=Ca(Rn(s,null),r,c,Sa());else l=r==="gzip"?null:Zt(s),d=Ds(s,r,l);let u=d??Di(Rn(s,l),r,(b)=>ue("archive.uncompressed",b)),p=d||r==="gzip"?u:async function*(){let b=u[Symbol.asyncIterator](),y=!1;try{let g=await b.next();if(y=g.done===!0,yield Tr,!g.done){yield g.value;for(;;){let h=await b.next();if(h.done){y=!0;break}yield h.value}}}finally{if(!y)await b.return?.().catch(()=>{return})}}();he("save.upload");let f=0;try{for await(let b of p){if(o??=await n,f+=b.byteLength,f>xi)throw Error(`Cache size of ~${Math.round(f/qe)} MB (${f} B) is over the 10GB limit, not saving cache.`);await o.write(b,{owned:!0})}return await(o??await n).finish()}finally{if(le("save.upload",{bytes:f}),f>0)m("uploadedBytes",f)}}Oe();var Fa="path",Pa="key",$l="restore-keys",Hl="upload-chunk-size",Ba="enableCrossOsArchive",Gl="fail-on-cache-miss",Yl="lookup-only",Na="cache-hit",Kl="cache-primary-key",Vl="cache-matched-key",Zn="CACHE_KEY",Qn="CACHE_RESULT",ql="GITHUB_REF";class Hr{saveState(e,t){pi(e,t)}getState(e){return gi(e)}}class Gr{saveState(e,t){if(e===Zn)Bt(Kl,t);else if(e===Qn&&t)Bt(Vl,t)}getState(){return""}}function Xn(e,t){let r=[];for(let n of pt(e,t).split(`
`)){let i=n.startsWith("!")?"!"+n.slice(1).trim():n.trim();if(i)r.push(i)}return r}function $r(e){return pt(e).toLowerCase()==="true"}function Ia(e,t){return t.localeCompare(e,void 0,{sensitivity:"accent"})===0}function Da(){if(process.env[ql])return!0;return Ee("Caching requires a branch or tag ref."),!1}function Jl(e){let r=e?.message??String(e);if(e instanceof Qe)Ee(`Failed to save cache: ${r}`);else if(e instanceof Ce)de(`Cache save was not reserved: ${r}`);else if(e instanceof zt)Ee(`Failed to finalize cache: ${r}`);else if(e instanceof ae&&(e.statusCode??0)>=500)Dt(`Failed to save cache: ${r}`);else Ee(`Failed to save cache: ${r}`)}var Oa=(e)=>{Ee(`Uncaught exception during cache save: ${e?.message??String(e)}`)};function jl(){if(!process.listeners("uncaughtException").includes(Oa))process.on("uncaughtException",Oa)}async function ei(e,t=!1,r={}){try{return await Xl(e,r)}catch(n){if(sr(n instanceof Error?n:String(n)),t)process.exit(1)}}async function Xl(e,t){let r=t.isCacheFeatureAvailable??jr,n=t.restoreCache??wa;if(!await r()){Ee("Cache service is not available. Skipping restore."),Bt(Na,"false");return}if(!Da())return;let i=pt(Pa,{required:!0});e.saveState(Zn,i);let s=Xn(Fa,{required:!0}),a=Xn($l),o=$r(Yl),c=$r(Gl),l=$r(Ba),d=await n(s,i,a,{lookupOnly:o},l);if(!d){if(c)throw Error(`No cache entry was found for key: ${i}`);else de(`Cache not found for key: ${i}`);return}e.saveState(Qn,d);let u=Ia(i,d);return Bt(Na,u?"true":"false"),de(u?`Cache hit for: ${d}`:`Cache hit for restore-key: ${d}`),d}async function ti(e,t={}){jl();try{return await Zl(e,t)}catch(r){return Jl(r),-1}}async function Zl(e,t){let r=t.isCacheFeatureAvailable??jr,n=t.saveCache??Ra;if(he("save.lifecycle"),!await r()){le("save.lifecycle"),Ee("Cache service is not available. Skipping save.");return}if(!Da()){le("save.lifecycle");return}let i=e.getState(Zn)||pt(Pa);if(!i){le("save.lifecycle"),de("No cache key was found. Skipping save.");return}let s=e.getState(Qn);if(s&&Ia(i,s)){le("save.lifecycle"),de(`Cache hit occurred on the primary key ${i}. Not saving cache.`);return}let a=Xn(Fa,{required:!0}),o=$r(Ba),c=mi(Hl);le("save.lifecycle");let l=await n(a,i,{uploadChunkSize:c},o);if(l!==-1)de(`Cache saved successfully (id ${l}).`);return l}async function Ua(e){bi();try{switch(e){case"restore":await ei(new Hr,!1);break;case"restore-only":await ei(new Gr,!1);break;case"save":await ti(new Hr);break;case"save-only":await ti(new Gr);break;default:sr(`Unknown cache action mode: ${e}`)}}finally{ki()}return yi()?1:0}function za(e=process.argv){let t=e[2]??process.env.FAST_CACHE_MODE??"restore";if(t==="restore"||t==="save"||t==="restore-only"||t==="save-only")return t;throw Error(`Unknown cache action mode: ${t}`)}var tu=process.env.FAST_CACHE_STARTUP_TRACE==="1",ri=(e)=>{if(tu)process.stderr.write(`[startup] cli ${e} t=${process.uptime().toFixed(3)}s
`)};ri("entry");async function ru(){let e=process.argv.indexOf("--write-fragment");if(e>=0){let n=process.argv[e+1],i=process.argv[e+2],s=process.argv.slice(e+3);await Promise.resolve().then(() => $a());await Wa(n,i,s);return}let t=process.argv[1];process.env.FAST_CACHE_FRAGMENT_SCRIPT=t&&/\.[cm]?[jt]s$/.test(t)?t:"",process.env.FAST_CACHE_FRAGMENT_READY="1",ri("before runMain");let r=await Ua(za());ri("after runMain"),process.exit(r)}ru().catch((e)=>{console.error(e),process.exit(1)});
