var ve=(e,t,n)=>()=>{if(e)try{t=e(e=0)}catch(r){n=[r]}if(n)throw n[0];return t};import{appendFileSync as or}from"node:fs";import{randomUUID as Os}from"node:crypto";function Fs(e){return`INPUT_${e.replace(/ /g,"_").toUpperCase()}`}function He(e){return e.replace(/%/g,"%25").replace(/\r/g,"%0D").replace(/\n/g,"%0A")}function dr(e){return He(e).replace(/:/g,"%3A").replace(/,/g,"%2C")}function lr(e,t,n){if(!e)return!1;if(n.includes(`
`)||n.includes("\r")){let r=`ghadelimiter_${Os()}`;or(e,`${t}<<${r}
${n}
${r}
`,"utf8")}else or(e,`${t}=${n}
`,"utf8");return!0}function $e(e,t){let n=process.env[Fs(e)]??"";if(t?.trimWhitespace!==!1)n=n.trim();if(t?.required&&!n)throw Error(`Input required and not supplied: ${e}`);return n}function ur(e){let t=parseInt($e(e),10);return isNaN(t)||t<0?void 0:t}function lt(e,t){if(!lr(process.env.GITHUB_OUTPUT,e,t))process.stdout.write(`::set-output name=${dr(e)}::${He(t)}
`)}function fr(e,t){if(!lr(process.env.GITHUB_STATE,e,t))process.stdout.write(`::save-state name=${dr(e)}::${He(t)}
`)}function hr(e){return process.env[`STATE_${e}`]??""}function ut(e){if(e)process.stdout.write(`::add-mask::${He(e)}
`)}function on(){return process.env.RUNNER_DEBUG==="1"}function ee(e){process.stdout.write(`${e}
`)}function te(e){if(on())process.stdout.write(`${e}
`)}function ce(e){process.stdout.write(`::warning::${He(e)}
`)}function ft(e){process.stdout.write(`::error::${He(e)}
`)}function xt(e){cr=!0,ft(e instanceof Error?e.message:e)}function mr(){return cr}var cr=!1;var xe=()=>{};import{appendFileSync as Ps}from"node:fs";function Lt(){try{return process.memoryUsage.rss()}catch{return 0}}function ae(){return Ae}function gr(){if(!Ae)return;dn=performance.now(),pr=process.cpuUsage(),Be=Lt(),At.clear(),cn.length=0;for(let e of Object.keys(De))delete De[e];ht??=setInterval(()=>{let e=Lt();if(e>Be)Be=e},50),ht.unref?.()}function se(e){if(!Ae)return;At.set(e,performance.now())}function ne(e,t){if(!Ae)return;let n=At.get(e);if(n===void 0)return;At.delete(e);let r=performance.now();if(cn.push({name:e,startMs:n,endMs:r,bytes:t?.bytes,meta:t?.meta}),t?.bytes!==void 0)De[e]=(De[e]??0)+t.bytes;if(t?.meta)Object.assign(Ve,t.meta)}function ie(e,t){if(Ae)De[e]=(De[e]??0)+t}function f(e,t){if(Ae)Ve[e]=t}function Ee(e){if(Ae)Ve[`mark.${e}Ms`]=Math.round((performance.now()-dn)*10)/10}function ge(e){if(Ae&&Ve[`mark.${e}Ms`]===void 0)Ee(e)}function yr(){if(!Ae)return;let e=Lt();if(e>Be)Be=e;let t=process.cpuUsage(pr),n=performance.now()-dn;try{let a=process.memoryUsage();Ve.memoryEnd={heapUsed:a.heapUsed,heapTotal:a.heapTotal,external:a.external,arrayBuffers:a.arrayBuffers,rss:a.rss}}catch{}let r={};for(let a of cn){let o=(a.endMs??performance.now())-a.startMs;r[a.name]=(r[a.name]??0)+o}let i={wallMs:n,cpuUserMs:t.user/1e3,cpuSystemMs:t.system/1e3,peakRssBytes:Be,spans:r,bytes:{...De},meta:{...Ve}};if(ht)clearInterval(ht),ht=void 0;let s=process.env.FAST_CACHE_METRICS_FILE;if(s)Ps(s,`${JSON.stringify(i)}
`,"utf8");te(`[metrics] wall=${n.toFixed(1)}ms cpu=${(i.cpuUserMs+i.cpuSystemMs).toFixed(1)}ms rss=${Math.round(Be/1048576)}MiB`);for(let[a,o]of Object.entries(r).sort((c,l)=>l[1]-c[1]))te(`[metrics] ${a}=${o.toFixed(1)}ms`);return i}var Ae,cn,De,Ve,At,dn,pr,Be,ht;var oe=ve(()=>{xe();Ae=!!process.env.FAST_CACHE_METRICS_FILE||process.env.FAST_CACHE_METRICS==="1"||process.env.RUNNER_DEBUG==="1",cn=[],De={},Ve={},At=new Map,dn=performance.now(),pr=process.cpuUsage(),Be=Lt()});var Sr="1.0",Cr=10737418240,_r="github.actions.results.api.v1.CacheService",Ye="@actions/cache-6.2.0",xr=2,Ar=5e3,Lr="cache read denied:",Tr="cache write denied:";var ye=()=>{};var de,le,Oe,un,mt,j,F;var we=ve(()=>{de=class de extends Error{name="ValidationError"};le=class le extends Error{name="ReserveCacheError"};Oe=class Oe extends le{name="CacheWriteDeniedError"};un=class un extends Error{name="CacheReadDeniedError"};mt=class mt extends Error{name="FinalizeCacheError"};j=class j extends Error{name="HttpError";statusCode;constructor(e,t){super(e),this.statusCode=t}};F=class F extends Error{name="ArchiveError"}});import{constants as fn,createGunzip as Ds,createGzip as Is,createZstdCompress as Mr,createZstdDecompress as Us,zstdCompressSync as Ws}from"node:zlib";import{Transform as zs}from"node:stream";import{spawn as Hs,spawnSync as $s}from"node:child_process";import{availableParallelism as Rr,cpus as Vs}from"node:os";function Or(e){if(e.length>=4){if(e[0]===40&&e[1]===181&&e[2]===47&&e[3]===253)return"zstd";if(e[0]>=80&&e[0]<=95&&e[1]===42&&e[2]===77&&e[3]===24)return"zstd";if(e[0]===31&&e[1]===139)return"gzip"}return"tar"}function Nt(e,t=!1){switch(e){case"zstd":return Us({chunkSize:524288,readableHighWaterMark:524288,writableHighWaterMark:4194304});case"gzip":return Ds();case"tar":return}}function Fr(e,t){if(e==="gzip")return Is({level:Ys(t)});let n=process.env.FAST_CACHE_ZSTD_WORKERS,r=n!==void 0?Math.max(0,parseInt(n,10)||0):0,i=process.env.FAST_CACHE_ZSTD_JOB_SIZE,s=i!==void 0?Math.max(0,parseInt(i,10)||0):0,a={level:t??3};if(r>0){let o={[fn.ZSTD_c_nbWorkers]:r};if(s>0)o[fn.ZSTD_c_jobSize]=s;a.params=o}try{return Mr(a)}catch{return Mr({level:t??3})}}function Gs(){if(process.env.FAST_CACHE_ZSTD_PROCESS==="0")return!1;if(typeof Bun<"u"&&typeof Bun.which==="function")return Bun.which("zstd")!==null;try{return $s("zstd",["--version"],{stdio:"ignore",timeout:5e3}).status===0}catch{return!1}}function pn(e){mn=e&&e.enabled?e:null}function hn(){let e=process.env.FAST_CACHE_ZSTD_LEVEL;if(e!==void 0){let t=parseInt(e,10);if(Number.isFinite(t))return Math.max(1,Math.min(22,t))}return mn?.level??3}function Ks(){let e=typeof Rr==="function"?Rr():Vs().length;if(process.platform==="darwin")return"0";return e>=3?String(e-1):"0"}function Nr(e){if(e!=="gzip"&&Gs()){let t=hn(),n=process.env.FAST_CACHE_ZSTD_THREADS??(mn?.threads==="all"?"0":Ks()),r=["-q",`-${t}`,`-T${n}`],i=t<=3?"1048576":"0",s=parseInt(process.env.FAST_CACHE_ZSTD_JOB_SIZE??i,10);if(Number.isSafeInteger(s)&&s>0)r.push(`-B${s}`);return new Pr(r)}return Fr(e,e==="gzip"?void 0:hn())}function Ys(e){if(e===void 0)return 6;return Math.max(0,Math.min(9,e))}function qe(e){return new Promise((t,n)=>{let r=!1,i=()=>{e.off("drain",a),e.off("error",o)},s=(c)=>{if(r)return;if(r=!0,i(),c)n(c);else t()},a=()=>s(),o=(c)=>s(c);if(e.once("drain",a),e.once("error",o),!e.writableNeedDrain){s();return}queueMicrotask(()=>{if(!e.writableNeedDrain)s()})})}async function*Br(e,t,n){if(t==="gzip"){yield*Ie(e,t,n,Nr);return}let r=e[Symbol.asyncIterator](),i=[],s=0,a=!1,o=!1;try{while(s<qs){let l=await r.next();if(l.done){a=!0;break}i.push(l.value),s+=l.value.byteLength}if(a){o=!0;let l=Buffer.concat(i);i.length=0;let d=Ws(l,{params:{[fn.ZSTD_c_compressionLevel]:hn()}});if(n?.(l.byteLength),d.byteLength>0)yield d;return}async function*c(){for(let l=0;l<i.length;l++)yield i[l];i.length=0;for(;;){let l=await r.next();if(l.done){o=!0;return}yield l.value}}yield*Ie(c(),t,n,Nr)}finally{if(!o)await r.return?.().catch(()=>{return})}}async function*Ie(e,t,n,r=Fr){let i=r(t),s=8388608,a=[],o=0,c=!1,l,d,h=!1,p=!1,u;i.on("data",(m)=>{if(a.push(m),o+=m.byteLength,o>=8388608)c=!0;d?.()}),i.on("error",(m)=>{u=m,h=!0,c=!1,l?.(),l=void 0,d?.()}),i.on("end",()=>{if(!p&&!u)u=Error("compression stream ended before the input was fully written");h=!0,c=!1,l?.(),l=void 0,d?.()});let y=0,b=0,w=(async()=>{try{let m=e[Symbol.asyncIterator]();while(!0){let g=performance.now(),A=await m.next();if(y+=performance.now()-g,A.done)break;let x=A.value;n?.(x.byteLength);while(c)await new Promise((O)=>{l=O});let N=performance.now();if(!i.write(x))await qe(i);b+=performance.now()-N}p=!0,i.end(),f("compressSourceWaitMs",y),f("compressWriteMs",b)}catch(m){i.destroy(m)}})();try{while(!0){while(a.length){let m=a.shift();if(o-=m.byteLength,c&&o<=4194304){c=!1;let g=l;l=void 0,g?.()}yield m}if(h)break;await new Promise((m)=>{d=m})}if(await w,u)throw u}finally{if(c=!1,l?.(),l=void 0,!h)i.destroy();await w.catch(()=>{return})}}var Pr,mn=null,qs=3145728;var Je=ve(()=>{ye();oe();Pr=class Pr extends zs{child;constructor(e){super(),this.child=Hs("zstd",e,{stdio:["pipe","pipe","ignore"]}),this.child.stdout.on("data",(t)=>{if(!this.push(t))this.child.stdout.pause()}),this.child.on("error",(t)=>this.destroy(t)),this.child.stdin.on("error",(t)=>this.destroy(t))}_read(){this.child.stdout?.resume()}_transform(e,t,n){if(this.child.stdin.write(e))n();else this.child.stdin.once("drain",()=>n())}_flush(e){this.child.stdin.end(),this.child.stdout.once("end",()=>e())}_destroy(e,t){try{this.child.kill("SIGTERM")}catch{}t(e)}}});function pt(e,t,n){if(e[t]===0)return"";let r=t,i=t+n;while(r<i&&e[r]!==0)r++;return e.toString("utf8",t,r)}function he(e,t,n){if(e[t]&128){let a=(e[t]&64)!==0?-1:0;for(let o=t;o<t+n;o++){let c=o===t?e[o]&127:e[o];a=a*256+c}return a}let r=t+n;while(t<r&&(e[t]===0||e[t]===32))t++;while(r>t&&(e[r-1]===0||e[r-1]===32))r--;let i=0;for(let s=t;s<r;s++){let a=e[s]-48;if(a<0||a>7){let o=parseInt(e.toString("ascii",t,r),8);return Number.isNaN(o)?0:o}i=i*8+a}return i}function Dr(e,t=0,n=!0){if(e.length<P)throw new F("Tar header is shorter than 512 bytes");if(n){let c=he(e,148,8),l=0,d=0;for(let h=0;h<P;h++){let p=h>=148&&h<156?32:e[h];l+=p,d+=p>127?p-256:p}if(c!==l&&c!==d)throw new F(`Tar header checksum mismatch at offset ${t}: expected ${c}, got ${l}`)}let r=pt(e,0,100),i=pt(e,345,155),s=i?`${i}/${r}`:r,a=String.fromCharCode(e[156]||48),o;switch(a){case"0":case"\x00":case"7":o="file";break;case"1":o="hardlink";break;case"2":o="symlink";break;case"3":o="char";break;case"4":o="block";break;case"5":o="dir";break;case"6":o="fifo";break;case"S":o="file";break;case"x":o="pax";break;case"g":o="globalPax";break;case"L":o="longname";break;case"K":o="longlink";break;default:throw new F(`Unsupported tar type flag '${a}' for entry ${s}`)}return{entry:{name:s,mode:he(e,100,8)&4095,uid:he(e,108,8),gid:he(e,116,8),size:he(e,124,12),mtime:he(e,136,12),type:o,linkname:pt(e,157,100),uname:pt(e,265,32),gname:pt(e,297,32),devmajor:he(e,329,8),devminor:he(e,337,8),sparse:a==="S"},headerOffset:t}}function gn(e){if(e.length<P)return!1;for(let t=0;t<P;t++)if(e[t]!==0)return!1;return!0}function yn(e){let t=new Map,n=0;while(n<e.length){let r=n;while(r<e.length&&e[r]!==32)r++;if(r>=e.length)break;let i=parseInt(e.toString("ascii",n,r),10);if(!Number.isFinite(i)||i<=0||n+i>e.length)throw new F("Malformed PAX extended header");let s=e.toString("utf8",r+1,n+i-1),a=s.indexOf("=");if(a>0)t.set(s.slice(0,a),s.slice(a+1));n+=i}return t}function Ir(e,t){let n=t.get("path");if(n!==void 0)e.name=n;let r=t.get("linkpath");if(r!==void 0)e.linkname=r;let i=t.get("size");if(i!==void 0){let d=Number(i);if(!Number.isFinite(d)||d<0)throw new F(`Invalid PAX size '${i}'`);e.size=d}let s=t.get("mtime");if(s!==void 0){let d=Number(s);if(Number.isFinite(d))e.mtime=d}let a=t.get("uid");if(a!==void 0)e.uid=Number(a)||0;let o=t.get("gid");if(o!==void 0)e.gid=Number(o)||0;let c=t.get("uname");if(c!==void 0)e.uname=c;let l=t.get("gname");if(l!==void 0)e.gname=l;if(t.has("GNU.sparse.size")||t.has("GNU.sparse.map")||t.has("GNU.sparse.major"))e.sparse=!0;return e}function Ot(e,t,n,r){if(r.length===0)return;e.write(r,t,n,"utf8")}function Ue(e,t,n,r){let i=8**(n-1)-1,s=r;if(s<0)s=0;else if(s>i)s=i;if(Number.isSafeInteger(s)){let o=s;for(let c=t+n-2;c>=t;c--)e[c]=48+o%8,o=Math.floor(o/8);e[t+n-1]=0;return}let a=s.toString(8).padStart(n-1,"0");e.write(a,t,n-1,"ascii"),e[t+n-1]=0}function Js(e){let t=0;for(let n=0;n<148;n+=4)t+=e[n]+e[n+1]+e[n+2]+e[n+3];t+=256;for(let n=156;n<P;n+=4)t+=e[n]+e[n+1]+e[n+2]+e[n+3];return t}function Xs(e){let t=Js(e);for(let n=153;n>=148;n--)e[n]=48+t%8,t=Math.floor(t/8);e[154]=0,e[155]=32}function wn(e,t){Ot(t,0,100,e.name),Ue(t,100,8,e.mode&4095),Ue(t,108,8,e.uid),Ue(t,116,8,e.gid),Ue(t,124,12,e.size),Ue(t,136,12,Math.max(0,Math.floor(e.mtime))),t[156]=js(e.type),Ot(t,157,100,e.linkname),t.write("ustar",257,6,"ascii"),t[263]=48,t[264]=48,Ot(t,265,32,e.uname),Ot(t,297,32,e.gname),Ue(t,329,8,e.devmajor),Ue(t,337,8,e.devminor),Xs(t)}function Ft(e){let t=Buffer.alloc(P);return wn(e,t),t}function js(e){switch(e){case"file":return 48;case"hardlink":return 49;case"symlink":return 50;case"char":return 51;case"block":return 52;case"dir":return 53;case"fifo":return 54;case"pax":return 120;case"globalPax":return 103;case"longname":return 76;case"longlink":return 75}}function Xe(e,t){let n=Buffer.byteLength(e)+Buffer.byteLength(t)+3;while(!0){let r=Buffer.byteLength(String(n))+Buffer.byteLength(e)+Buffer.byteLength(t)+3;if(r===n)break;n=r}return Buffer.from(`${n} ${e}=${t}
`,"utf8")}function kn(e){return Buffer.byteLength(e.name)>100||Buffer.byteLength(e.linkname)>100||e.size>8589934591||e.mtime<0||e.mtime>8589934591||e.uid>2097151||e.gid>2097151}function je(e,t={}){if(!kn(e))return{preamble:[],header:Ft(e)};let n=[];if(Buffer.byteLength(e.name)>100)n.push(Xe("path",e.name));if(e.linkname.length>0&&Buffer.byteLength(e.linkname)>100)n.push(Xe("linkpath",e.linkname));if(e.size>8589934591)n.push(Xe("size",String(e.size)));if(e.mtime<0||e.mtime>8589934591)n.push(Xe("mtime",String(e.mtime)));if(e.uid>2097151)n.push(Xe("uid",String(e.uid)));if(e.gid>2097151)n.push(Xe("gid",String(e.gid)));if(n.length===0)return{preamble:[],header:Ft(e)};let r={...e},i=[];if(n.length>0){let s=Buffer.concat(n),o={name:`PaxHeaders/${(t.paxPrefix??"entry").slice(0,80)}`,mode:420,uid:e.uid,gid:e.gid,size:s.length,mtime:e.mtime,type:"pax",linkname:"",uname:e.uname,gname:e.gname,devmajor:0,devminor:0};i.push(Ft(o),s);let c=s.length%P;if(c)i.push(Buffer.alloc(P-c));if(r.name=e.name.slice(0,100),r.linkname=e.linkname.slice(0,100),r.size>8589934591)r.size=0;if(r.mtime<0)r.mtime=0;if(r.uid>2097151)r.uid=0;if(r.gid>2097151)r.gid=0}return{preamble:i,header:Ft(r)}}var P=512,Cd,_d,Ze;var Pt=ve(()=>{we();Cd=20*P,_d=Buffer.alloc(P);Ze=Buffer.alloc(P*2)});var li=`// Native directory walker for the save path.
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
`;var di=()=>{};import{mkdtempSync as Va,opendirSync as Ga,rmSync as Ka,writeFileSync as Ya}from"node:fs";import{createRequire as qa}from"node:module";import{tmpdir as Ja}from"node:os";import{join as Fn}from"node:path";function ja(){if(typeof Bun>"u")return!1;if(process.env.FAST_CACHE_NATIVE_WALK==="0")return!1;if(process.platform==="linux"&&(process.arch==="x64"||process.arch==="arm64"))return!0;return process.env.FAST_CACHE_NATIVE_WALK==="1"}function Za(e){if(process.env.FAST_CACHE_NATIVE_WALK==="1")return!0;let t=0,n=[...e];while(n.length>0){let r=n.pop(),i;try{i=Ga(r)}catch{continue}try{for(;;){let s=i.readSync();if(!s)break;if(t++,t>fi)return!0;if(s.isDirectory())n.push(Fn(r,s.name))}}catch{}finally{try{i.closeSync()}catch{}}}return t>fi}function mi(e){if(!ja())return;if(e&&e.length>0&&!Za(e))return;if(wt!==void 0)return wt??void 0;let t;try{let{cc:n}=Xa("bun:ffi");t=Va(Fn(Ja(),"fast-cache-"));let r=Fn(t,"walk.c");Ya(r,li,{flag:"wx"});let i=n({source:r,symbols:Qa});return wt=eo(i),wt}catch{wt=null;return}finally{if(t)Ka(t,{recursive:!0,force:!0})}}function eo(e){return{symbols:{walkOpen:(t,n,r,i)=>{let s=e.symbols.walkOpen(Buffer.from(`${t}\x00`),(n?1:0)|(r?2:0)|(i?4:0));return s},walkWorkspace:(t,n)=>e.symbols.walkWorkspace(t,Buffer.from(`${n}\x00`)),walkNext:e.symbols.walkNext,walkClose:e.symbols.walkClose,walkCounter:(t,n)=>Number(e.symbols.walkCounter(t,n))}}}function Pn(e,t){let n=[],r=new DataView(e.buffer,e.byteOffset,t),i=0;while(i+ui<=t){let s=r.getUint8(i),a=r.getUint8(i+2),o=r.getUint32(i+4,!0),c=r.getUint32(i+8,!0),l=r.getUint32(i+12,!0),d=r.getUint32(i+16,!0),h=r.getUint32(i+20,!0),p=r.getUint32(i+24,!0),u=r.getUint32(i+32,!0)*4294967296+r.getUint32(i+28,!0),y=r.getUint32(i+40,!0)*4294967296+r.getUint32(i+36,!0),b=r.getUint32(i+48,!0)*4294967296+r.getUint32(i+44,!0),w=r.getInt32(i+56,!0)*4294967296+r.getUint32(i+52,!0),m=i+ui,g=m+o+1,A=g+p+1;if(A>t)throw Error("Truncated native walk record");let x=e.toString("utf8",m,m+o),N=p?e.toString("utf8",g,g+p):"";n.push({path:x,kind:to(s),mode:c,uid:l,gid:d,nlink:h,size:u,ino:y,dev:b,mtime:w,linkname:N,reason:a,errno:s===255?c:0}),i=A}return n}function to(e){switch(e){case 0:return"dir";case 1:return"file";case 2:return"symlink";case 3:return"other";case 255:return"error";default:throw Error(`Unknown native walk record kind ${e}`)}}var Xa,ui=64,hi,wt,fi=2048,Qa;var pi=ve(()=>{di();Xa=qa(import.meta.url),hi={getdentsNs:0,statNs:1,sortNs:2,pathNs:3,openNs:4,readlinkNs:5,getdentsCalls:6,statCalls:7,openCalls:8,closeCalls:9,readlinkCalls:10,records:11,readNs:12,readWaitNs:13,readCalls:14,readBytes:15,encodeNs:16,summaryEntries:17,summaryFiles:18,summaryDirs:19,summarySymlinks:20,summaryHardlinks:21,summaryBytes:22,fstatNs:23,fstatCalls:24,pax:25,paxBytes:26};Qa={walkOpen:{args:["ptr","i32"],returns:"i32"},walkWorkspace:{args:["i32","ptr"],returns:"void"},walkNext:{args:["i32","ptr","i32"],returns:"i32"},walkClose:{args:["i32"],returns:"void"},walkCounter:{args:["i32","i32"],returns:"u64"}}});import{closeSync as Dn,constants as gi,createReadStream as ki,lstatSync as tt,mkdtempSync as no,openSync as In,opendirSync as ro,readFileSync as bi,readdirSync as bt,readlinkSync as vi,readSync as io,rmSync as yi}from"node:fs";import{spawn as so}from"node:child_process";import{cpus as ao,tmpdir as oo}from"node:os";import{open as co}from"node:fs/promises";import*as J from"node:path";class Ei{depth;items=[];getters=[];putters=[];closed=!1;error;constructor(e){this.depth=e}async push(e){if(this.closed)throw this.error??Error("queue closed");if(this.getters.length>0){this.getters.shift()(e);return}if(this.items.length<this.depth){this.items.push(e);return}await new Promise((t,n)=>{this.putters.push({item:e,resolve:t,reject:n})})}shift(){if(this.items.length>0){let e=this.items.shift(),t=this.putters.shift();if(t)this.items.push(t.item),t.resolve();return Promise.resolve(e)}if(this.closed)return this.error?Promise.reject(this.error):Promise.resolve(void 0);return new Promise((e)=>this.getters.push(e))}close(e){if(this.closed)return;this.closed=!0,this.error=e;for(let t of this.getters.splice(0))t(void 0);for(let t of this.putters.splice(0))t.reject(e??Error("queue closed"))}}function nt(e,t){if(J.sep==="/"&&e.startsWith(t)&&e[t.length]==="/")return e.slice(t.length+1);let n=J.relative(t,e),r=n===""?".":n;if(r.startsWith(`..${J.sep}`)||r==="..")r=e;return r.split(J.sep).join("/")}function Te(e){return Math.floor(e.mtimeMs/1e3)}function po(e){return(e&Un)===fo}function Bn(e){return(e&Un)===ho}function go(e){return(e&Un)===mo}function kt(e,t){let n=-e,r=yo[n]??"EWALK",i=Error(`Cannot access ${t}: ${r} (errno ${n})`);return i.code=r,i.errno=n,i.path=t,i}function wi(e){let t=In(e,zt);try{return bi(t)}finally{Dn(t)}}async function wo(e){let t=await co(e,zt);try{return new Uint8Array(await t.readFile())}finally{await t.close()}}function Si(e){let t=In(e,zt);try{return ki(e,{fd:t,autoClose:!0,highWaterMark:262144})}catch(n){throw Dn(t),n}}async function*Ci(e,t=262144){let n=Buffer.allocUnsafe(t),r=0;for await(let i of e){if(r===0&&i.byteLength>=t){yield i;continue}let s=0;while(s<i.byteLength){let a=Math.min(i.byteLength-s,t-r);if(n.set(i.subarray(s,s+a),r),r+=a,s+=a,r===t)yield n,n=Buffer.allocUnsafe(t),r=0}}if(r>0)yield n.subarray(0,r)}async function*ko(e){yield*Ci(Eo(e))}function _i(){let e=process.env.FAST_CACHE_SYNC_READ;return e===void 0||e==="auto"?process.platform==="linux":e==="1"}function bo(e,t){let n=0,r=[...e];while(r.length>0){let i=r.pop(),s;try{s=ro(i)}catch{continue}try{for(;;){let a=s.readSync();if(!a)break;if(n++,n>t)return!1;if(a.isDirectory())r.push(J.join(i,a.name))}}catch{}finally{try{s.closeSync()}catch{}}}return!0}function Ht(e){if(e.linkedFilesOnly||e.reemitParentDirs)return Wt(e);if(!_i()&&process.platform==="darwin"&&(process.env.FAST_CACHE_SYNC_READ===void 0||process.env.FAST_CACHE_SYNC_READ==="auto")&&bo(e.roots,1024))return Wt(e);return ko(e)}function vo(e){return process.env.FAST_CACHE_NATIVE_ENCODE!=="0"&&!e.onEntry&&!e.linkedFilesOnly&&(!e.deferLinkedPath||e.disjointRoots===!0)&&!e.reemitParentDirs&&(e.roots.length===1||e.disjointRoots===!0)}async function*Wt(e){let{workspace:t,roots:n,signal:r}=e,i=new Set,s=new Set,a=new Map,o={entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0},c=Math.max(0,parseInt(process.env.FAST_CACHE_GC_EVERY??"0",10)),l=0,d=ae(),h=0,p=0,u=Math.max(0,parseInt(process.env.FAST_CACHE_SAVE_GC??"0",10))*1024*1024,y=0;function b(M){if(u<=0)return;if(y+=M,y>=u)y=0,globalThis.Bun?.gc?.(!0)}let w=262144,m=Buffer.alloc(w),g=0;function A(){let M=m.subarray(0,g);return b(M.length),m=Buffer.alloc(w),g=0,M}function*x(M){let v=je(M,{paxPrefix:J.basename(M.name)||"entry"});for(let L of[...v.preamble,v.header]){if(g&&g+L.length>w)yield A();if(L.length>w)yield L;else m.set(L,g),g+=L.length}}let N;function*O(M){if(!e.reemitParentDirs)return;let v=J.dirname(M);if(v===N)return;N=v;let L;try{L=tt(v)}catch{return}if(!L.isDirectory())return;let W=nt(v,t),k={name:W.endsWith("/")?W:`${W}/`,mode:L.mode&4095,uid:L.uid,gid:L.gid,size:0,mtime:Te(L),type:"dir",linkname:"",uname:"",gname:"",devmajor:0,devminor:0};o.entries++,o.directories++,e.onEntry?.(k),yield*x(k)}async function*T(M,v){let L=Si(M),W=L[Symbol.asyncIterator](),k=v;for(;;){let E=d?performance.now():0,S=await W.next();if(d)p+=performance.now()-E;if(S.done)break;let _=S.value;r?.throwIfAborted();let C=Math.min(_.length,k);if(C>0)k-=C,yield C===_.length?_:_.subarray(0,C);if(k<=0)break}if(L.destroy?.(),await L.cancel?.().catch(()=>{return}),k>0){let E=Buffer.alloc(Math.min(k,1048576));while(k>0){let S=Math.min(k,E.length);k-=S,yield E.subarray(0,S)}}}let G=n.length>1&&!e.disjointRoots,z=[],V,D=0;function K(M,v){if(z.length=0,V=void 0,D=0,e.linkedFilesOnly&&!Bn(v.mode))throw Error(`Hardlinked file changed type during save: ${M}`);if(e.deferLinkedPath&&v.nlink>1&&Bn(v.mode))return e.deferLinkedPath(M),!1;let L=nt(M,t);if(G){if(i.has(L))return!1;i.add(L)}if(po(v.mode)){let S={name:L.endsWith("/")?L:`${L}/`,mode:v.mode&4095,uid:v.uid,gid:v.gid,size:0,mtime:v.mtime,type:"dir",linkname:"",uname:"",gname:"",devmajor:0,devminor:0};o.entries++,o.directories++,e.onEntry?.(S);for(let _ of x(S))z.push(_);return!0}if(go(v.mode)){let S={name:L,mode:511,uid:v.uid,gid:v.gid,size:0,mtime:v.mtime,type:"symlink",linkname:v.linkname??vi(M),uname:"",gname:"",devmajor:0,devminor:0};o.entries++,o.symlinks++,e.onEntry?.(S);for(let _ of x(S))z.push(_);return!1}if(!Bn(v.mode))return!1;if(v.nlink>1){let S=`${v.dev}:${v.ino}`,_=a.get(S);if(_!==void 0&&_!==L){let C={name:L,mode:v.mode&4095,uid:v.uid,gid:v.gid,size:0,mtime:v.mtime,type:"hardlink",linkname:_,uname:"",gname:"",devmajor:0,devminor:0};for(let B of O(M))z.push(B);o.entries++,o.hardlinks++,e.onEntry?.(C);for(let B of x(C))z.push(B);return!1}a.set(S,L)}let W=v.size,k={name:L,mode:v.mode&4095,uid:v.uid,gid:v.gid,size:W,mtime:v.mtime,type:"file",linkname:"",uname:"",gname:"",devmajor:0,devminor:0};for(let S of O(M))z.push(S);o.entries++,o.files++,e.onEntry?.(k),e.onFileBytes?.(W),o.uncompressedBytes+=W;let E=Math.ceil(W/P)*P;if(!kn(k)){if(g+P>w)z.push(A());wn(k,m.subarray(g,g+P)),g+=P}else for(let S of x(k))z.push(S);if(E<=w){if(g+E>w)z.push(A());if(W){let S=d?performance.now():0,_=In(M,zt);try{let C=0;while(C<W){let B=io(_,m,g+C,W-C,null);if(!B)break;C+=B}}finally{Dn(_)}if(d)h+=performance.now()-S}g+=E}else{if(g)z.push(A());V=T(M,W),D=E-W}if(c>0&&++l%c===0){let S=globalThis.Bun;if(typeof S?.gc==="function")S.gc(!0)}return!1}let Y=performance.now(),R=mi(n);f("nativeWalk",R!==void 0);let H=0,re=0,I={},Z=Object.entries(hi);if(R&&vo(e)){f("nativeWalkEncode",!0);let M=()=>Buffer.allocUnsafe(1048576),v={},L={},W={};for(let S of[...n].sort()){if(r?.throwIfAborted(),G){if(s.has(S))continue;s.add(S)}let _=R.symbols.walkOpen(S,d,!0,e.deferLinkedPath!==void 0);if(_<0){if(_===-2||_===-20)continue;throw kt(_,S)}R.symbols.walkWorkspace(_,t);try{for(;;){let C=M(),B=R.symbols.walkNext(_,C,C.length);if(B===0)break;if(B<0)throw kt(B,S);b(B);let X=0;while(X+8<=B){let pe=C[X],Q=C.readUInt32LE(X+4),fe=X+8;if(fe+Q>B)throw Error("Truncated native encode segment");if(pe===0){if(Q)yield C.subarray(fe,fe+Q)}else for(let be of Pn(C.subarray(fe,fe+Q),Q)){let _e=be.reason,Pe=d?performance.now():0;K(be.path,be);for(let an of z)yield an;if(V){for await(let an of V)yield an;if(D)yield Buffer.alloc(D)}if(g)yield A();if(v[_e]=(v[_e]??0)+1,L[_e]=(L[_e]??0)+be.size,d)W[_e]=(W[_e]??0)+performance.now()-Pe}X=fe+Q}}}finally{for(let[C,B]of Z){let X=R.symbols.walkCounter(_,B);I[C]=(I[C]??0)+X}R.symbols.walkClose(_)}}let k=I.summaryBytes??0;if(k)e.onFileBytes?.(k);o.entries+=I.summaryEntries??0,o.files+=I.summaryFiles??0,o.directories+=I.summaryDirs??0,o.symlinks+=I.summarySymlinks??0,o.hardlinks+=I.summaryHardlinks??0,o.uncompressedBytes+=k;let E=["none","error","type","hardlink","meta","fd"];for(let[S,_]of Object.entries(v)){let C=E[Number(S)]??`reason${S}`;f(`fallback.${C}.count`,_),f(`fallback.${C}.bytes`,L[Number(S)]??0),f(`fallback.${C}.ms`,W[Number(S)]??0)}}else if(R){let M=Buffer.allocUnsafe(262144);for(let v of[...n].sort()){if(r?.throwIfAborted(),G){if(s.has(v))continue;s.add(v)}let L=R.symbols.walkOpen(v,d);if(L<0){if(L===-2||L===-20)continue;throw kt(L,v)}try{for(;;){let W=d?performance.now():0,k=R.symbols.walkNext(L,M,M.length);if(d)H+=performance.now()-W;if(k===0)break;if(k<0)throw kt(k,v);let E=d?performance.now():0,S=Pn(M,k);if(d)re+=performance.now()-E;for(let _ of S){if(r?.throwIfAborted(),_.kind==="error")throw kt(-_.errno,_.path);K(_.path,_);for(let C of z)yield C;if(V){if(yield*V,D)yield Buffer.alloc(D)}}}}finally{if(d)for(let[W,k]of Z)I[W]=(I[W]??0)+R.symbols.walkCounter(L,k);R.symbols.walkClose(L)}}}else{let M=[...n].sort().reverse();while(M.length>0){r?.throwIfAborted();let v=M.pop();if(G){if(s.has(v))continue;s.add(v)}let L;try{L=tt(v)}catch(E){let S=E.code;if(S==="ENOENT"||S==="ENOTDIR")continue;throw E}let W=K(v,{mode:L.mode,size:L.size,uid:L.uid,gid:L.gid,mtime:Te(L),nlink:L.nlink,ino:L.ino,dev:L.dev});for(let E of z)yield E;if(V){if(yield*V,D)yield Buffer.alloc(D)}if(!W)continue;let k;try{k=bt(v)}catch(E){let S=E.code;if(S==="ENOENT"||S==="ENOTDIR"||S==="EACCES")continue;throw E}k.sort();for(let E=k.length-1;E>=0;E--)M.push(J.sep==="/"&&v!=="/"?`${v}/${k[E]}`:J.join(v,k[E]))}}if(d){f("nativeWalkFfiMs",H),f("nativeWalkDecodeMs",re),f("saveReadMs",h),f("saveLargeReadMs",p);for(let[M,v]of Object.entries(I))f(`nativeWalk.${M}`,v)}if(g)yield m.subarray(0,g);if(e.emitEnd!==!1)yield Ze;if(ae())f("iterativeWalkMs",performance.now()-Y);e.onStats?.(o)}async function*Eo(e){let{workspace:t,roots:n,signal:r}=e,i=new Ei(Math.max(1,parseInt(process.env.FAST_CACHE_PREFETCH??String(uo),10))),s={entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0},a=Math.max(0,parseInt(process.env.FAST_CACHE_GC_EVERY??"0",10)),o=_i(),c=ae();if(o){yield*Wt(e);return}let l=0,d=performance.now(),h=0,p=(async()=>{let m=new Set,g=new Set,A=new Map,x=async(N)=>{r?.throwIfAborted();let O=J.resolve(N);if(g.has(O))return;g.add(O);let T;try{T=tt(O)}catch(D){let K=D.code;if(K==="ENOENT"||K==="ENOTDIR")return;throw D}if(e.linkedFilesOnly&&!T.isFile())throw Error(`Hardlinked file changed type during save: ${O}`);if(e.deferLinkedPath&&T.nlink>1&&T.isFile()){e.deferLinkedPath(O);return}let G=nt(O,t);if(m.has(G))return;if(m.add(G),T.isDirectory()){let K={name:G.endsWith("/")?G:`${G}/`,mode:T.mode&4095,uid:T.uid,gid:T.gid,size:0,mtime:Te(T),type:"dir",linkname:"",uname:"",gname:"",devmajor:0,devminor:0};s.entries++,s.directories++,e.onEntry?.(K),await i.push(K);let Y;try{Y=bt(O)}catch(R){let H=R.code;if(H==="ENOENT"||H==="ENOTDIR"||H==="EACCES")return;throw R}Y.sort();for(let R of Y)await x(J.join(O,R));return}if(T.isSymbolicLink()){let D=vi(O),K={name:G,mode:511,uid:T.uid,gid:T.gid,size:0,mtime:Te(T),type:"symlink",linkname:D,uname:"",gname:"",devmajor:0,devminor:0};s.entries++,s.symlinks++,e.onEntry?.(K),await i.push(K);return}if(!T.isFile())return;if(T.nlink>1){let D=`${T.dev}:${T.ino}`,K=A.get(D);if(K!==void 0){let Y={name:G,mode:T.mode&4095,uid:T.uid,gid:T.gid,size:0,mtime:Te(T),type:"hardlink",linkname:K,uname:"",gname:"",devmajor:0,devminor:0};s.entries++,s.hardlinks++,e.onEntry?.(Y),await i.push(Y);return}A.set(D,G)}let z=T.size,V={name:G,mode:T.mode&4095,uid:T.uid,gid:T.gid,size:z,mtime:Te(T),type:"file",linkname:"",uname:"",gname:"",devmajor:0,devminor:0,absolute:O};if(z<=lo)if(o)if(c){let D=performance.now();V.data=wi(O),h+=performance.now()-D}else V.data=wi(O);else V.prefetch=wo(O),V.prefetch.catch(()=>{return});s.entries++,s.files++,e.onEntry?.(V),await i.push(V)};try{let N=[...n].sort();for(let O of N)await x(O);i.close(),f("producerMs",performance.now()-d),f("producerReadMs",h)}catch(N){throw i.close(N),N}})();function*u(m){let g=je(m,{paxPrefix:J.basename(m.name)||"entry"});for(let A of g.preamble)yield A;yield g.header}let y=async function*(m,g){if(g===0)return;let A=Si(m),x=g;for await(let N of A){r?.throwIfAborted();let O=N,T=Math.min(O.length,x);if(T>0)x-=T,yield T===O.length?O:O.subarray(0,T);if(x<=0)break}if(A.destroy?.(),await A.cancel?.().catch(()=>{return}),x>0){let N=Buffer.alloc(Math.min(x,1048576));while(x>0){let O=Math.min(x,N.length);x-=O,yield N.subarray(0,O)}}},b=0,w=performance.now();try{while(!0){let m=await i.shift();if(!m)break;r?.throwIfAborted();for(let x of u(m))yield x;if(m.type!=="file")continue;e.onFileBytes?.(m.size),s.uncompressedBytes+=m.size;let g=0;if(m.data){let x=m.data,N=Math.min(x.byteLength,m.size);if(N>0)g=N,yield N===x.byteLength?x:x.subarray(0,N)}else if(m.prefetch){let x=c?performance.now():0,N=await m.prefetch;if(c)b+=performance.now()-x;let O=Math.min(N.byteLength,m.size);if(O>0)g=O,yield O===N.byteLength?N:N.subarray(0,O)}else if(m.absolute)for await(let x of y(m.absolute,m.size))g+=x.byteLength,yield x;if(g<m.size){let x=m.size-g,N=Buffer.alloc(Math.min(x,1048576));while(x>0){let O=Math.min(x,N.length);x-=O,yield N.subarray(0,O)}}let A=m.size%P;if(A!==0)yield Buffer.alloc(P-A);if(a>0&&++l%a===0){let x=globalThis.Bun;if(typeof x?.gc==="function")x.gc(!0)}}if(e.emitEnd!==!1)yield Ze;f("consumerMs",performance.now()-w),f("consumerReadMs",b),e.onStats?.(s)}finally{i.close(),await p.catch(()=>{return})}}function Wn(e,t,n){return Wt({workspace:e.workspace,roots:t,signal:e.signal,disjointRoots:!0,linkedFilesOnly:!0,reemitParentDirs:!0,emitEnd:!1,onEntry:e.onEntry,onStats:(r)=>$t(n,r)})}function So(){return{entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0}}function zn(e){try{let t=JSON.parse(bi(e,"utf8"));if(!Array.isArray(t.linkedPaths)||!t.stats)throw Error("Invalid fragment sidecar");return t}catch(t){throw Error(`Cannot read fragment metadata: ${e}`,{cause:t})}}function $t(e,t){e.entries+=t.entries,e.files+=t.files,e.directories+=t.directories,e.symlinks+=t.symlinks,e.hardlinks+=t.hardlinks,e.uncompressedBytes+=t.uncompressedBytes}function Co(e){let t=0,n=[e];while(n.length>0){let r=n.pop(),i;try{i=tt(r)}catch{continue}if(i.isDirectory()){let s;try{s=bt(r)}catch{continue}for(let a of s)n.push(J.join(r,a))}else if(i.isFile())t+=i.size}return t}function xi(e,t){let n=0,r=[...e];while(r.length>0){let i=r.pop(),s;try{s=tt(i)}catch{continue}if(n+=1024,n>t)return!1;if(s.isDirectory()){let a;try{a=bt(i)}catch{continue}for(let o of a)r.push(J.join(i,o))}else if(s.isFile()){if(n+=s.size,n>t)return!1}}return!0}function _o(e,t,n,r){let i=[],s=0;for(let a=0;a<n;a++){let o=n-a;if(o===1){i.push(e.slice(s));break}let c=0;for(let y=s;y<e.length;y++)c+=t[y]??0;let l=c/o,d=a===0&&r>0?l*Math.min(1,r):l,h=[],p=0,u=e.length-(o-1);while(s<u)if(h.push(e[s]),p+=t[s]??0,s++,p>=d)break;i.push(h)}return i}function vt(e){let t=e.roots[0];if(process.env.FAST_CACHE_FRAGMENT_READY!=="1")return null;if(process.env.FAST_CACHE_PARALLEL_SAVE==="0")return null;if(!t||process.platform!=="linux"&&process.platform!=="darwin"||e.roots.length!==1)return null;let n;try{n=tt(t)}catch{return null}if(!n.isDirectory())return null;let r=bt(t).sort(),i=Math.max(2,parseInt(process.env.FAST_CACHE_PARALLEL_MIN_CHILDREN??"64",10));if(r.length<i)return null;let s=parseInt(process.env.FAST_CACHE_PARALLEL_WORKERS??"0",10),a=Math.min(s>0?s:Math.min(4,Math.max(1,ao().length-1)),r.length);if(a<2)return null;let o=r.map((p)=>J.join(t,p)),c=Math.max(0,parseFloat(process.env.FAST_CACHE_FIRST_FRAME_FRACTION??"0.5")||0),l=process.env.FAST_CACHE_PARALLEL_BALANCE!=="0",d,h=[];if(l){let p=o.map(Co);d=_o(o,p,a,c);let u=new Map;o.forEach((y,b)=>u.set(y,p[b])),h=d.map((y)=>y.reduce((b,w)=>b+(u.get(w)??0),0))}else{let p=Math.ceil(r.length/a);d=[];for(let u=0;u<r.length;u+=p)d.push(o.slice(u,u+p))}return{root:t,rootStat:n,children:r,groups:d,estimatedBytes:h}}async function*xo(e,t){let n=t===void 0?vt(e):t;if(!n){yield*Ht(e);return}let{root:r,rootStat:i,groups:s}=n,a=no(J.join(oo(),"fast-cache-frag-")),o=process.env.FAST_CACHE_FRAGMENT_SCRIPT||"",c=o?[o,"--write-fragment"]:["--write-fragment"],l=s.map((d,h)=>{let p=J.join(a,`${h}.tar`),u=J.join(a,`${h}.hardlinks.json`),y=so(process.execPath,[...c,p,e.workspace,...d],{env:{...process.env,FAST_CACHE_DEFERRED_HARDLINKS:u},stdio:["ignore","ignore","pipe"]}),b=[];y.stderr?.on("data",(m)=>b.push(m));let w=new Promise((m,g)=>{y.on("error",g),y.on("exit",(A)=>m(A??1))});return{child:y,output:p,sidecar:u,exited:w,stderr:b}});try{let d=nt(r,e.workspace),h={name:d.endsWith("/")?d:`${d}/`,mode:i.mode&4095,uid:i.uid,gid:i.gid,size:0,mtime:Te(i),type:"dir",linkname:"",uname:"",gname:"",devmajor:0,devminor:0},p=je(h,{paxPrefix:J.basename(h.name)||"entry"});for(let b of p.preamble)yield b;yield p.header;for(let b of l){let w=await b.exited;if(w!==0)throw Error(`Save fragment failed (${w}): ${Buffer.concat(b.stderr).toString("utf8").slice(-2e3)}`);let m=ki(b.output);for await(let g of m)yield g;yi(b.output,{force:!0})}let u=[],y=So();for(let b of l){let w=zn(b.sidecar);$t(y,w.stats);for(let m of w.linkedPaths)u.push(m)}if(u.length)yield*Wn(e,u,y);if(y.entries++,y.directories+=1,e.emitEnd!==!1)yield Ze;f("parallelFragments",s.length),f("deferredHardlinks",y.hardlinks),e.onStats?.(y)}finally{for(let d of l)if(d.child.exitCode===null)d.child.kill("SIGKILL");yi(a,{recursive:!0,force:!0})}}function Ai(e,t){if((process.platform==="linux"||process.platform==="darwin")&&e.roots.length===1&&process.env.FAST_CACHE_PARALLEL_SAVE!=="0")return Ci(xo(e,t));return Ht(e)}var lo=1048576,uo=64,Un=61440,fo=16384,ho=32768,mo=40960,yo,zt;var Vt=ve(()=>{oe();pi();Pt();yo=process.platform==="darwin"?{2:"ENOENT",12:"ENOMEM",13:"EACCES",20:"ENOTDIR",22:"EINVAL",24:"EMFILE",55:"ENOBUFS",62:"ELOOP",63:"ENAMETOOLONG"}:{2:"ENOENT",12:"ENOMEM",13:"EACCES",20:"ENOTDIR",22:"EINVAL",24:"EMFILE",36:"ENAMETOOLONG",40:"ELOOP",105:"ENOBUFS"};zt=gi.O_RDONLY|(gi.O_NOFOLLOW??0)});import{createWriteStream as ad,writeFileSync as od}from"node:fs";async function Rs(e,t,n){let r=performance.now(),i=process.cpuUsage(),s=ad(e,{highWaterMark:1048576}),a=process.env.FAST_CACHE_DEFERRED_HARDLINKS,o=[],c,l={workspace:t,roots:n,disjointRoots:!0,deferLinkedPath:a?(u)=>o.push(u):void 0,emitEnd:!1,onStats:(u)=>{c=u}},d=process.env.FAST_CACHE_FRAGMENT_COMPRESSION,h=Ht(l),p=d==="zstd"||d==="gzip"?Ie(h,d==="gzip"?"gzip":"zstd-without-long"):h;try{for await(let u of p)if(!s.write(u))await new Promise((y,b)=>{s.once("drain",y),s.once("error",b)})}finally{await new Promise((u,y)=>s.end((b)=>b?y(b):u()))}if(a){let u=process.cpuUsage(i);od(a,JSON.stringify({linkedPaths:o,cpuUserMs:u.user/1e3,cpuSystemMs:u.system/1e3,wallMs:performance.now()-r,stats:c??{entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0}}))}}var Ns=ve(()=>{Vt();Je();ye()});xe();oe();xe();oe();function Bs(){let e=process.env.GITHUB_SERVER_URL;if(!e)return!1;let t=new URL(e).hostname.toLowerCase();return t!=="github.com"&&![".ghe.com",".localhost"].some((n)=>t.endsWith(n))}function Ge(){if(Bs())return"v1";return process.env.ACTIONS_CACHE_SERVICE_V2?"v2":"v1"}function Tt(){if(Ge()==="v2")return process.env.ACTIONS_RESULTS_URL||"";return process.env.ACTIONS_CACHE_URL||process.env.ACTIONS_RESULTS_URL||""}function Mt(e=process.env,t=process.platform){return t==="linux"&&e.GITHUB_ACTIONS==="true"&&e.RUNNER_ENVIRONMENT==="github-hosted"}function wr(e=process.env,t=process.platform){return t==="darwin"&&e.GITHUB_ACTIONS==="true"&&e.RUNNER_ENVIRONMENT==="github-hosted"}function kr(e=process.env,t=process.platform){return t==="win32"&&e.GITHUB_ACTIONS==="true"&&e.RUNNER_ENVIRONMENT==="github-hosted"}function ln(){if(Ge()==="v2")return!!process.env.ACTIONS_RESULTS_URL;return!!process.env.ACTIONS_CACHE_URL}var br=["none","read","write","write-only"];function Ke(){return(process.env.ACTIONS_CACHE_MODE||"").trim().toLowerCase()}function vr(e=Ke()){if(!br.includes(e))return!0;return e==="read"||e==="write"}function Er(e=Ke()){if(!br.includes(e))return!0;return e==="write"||e==="write-only"}function Ne(){let e=process.env.ACTIONS_RUNTIME_TOKEN;if(!e)throw Error("Unable to get the ACTIONS_RUNTIME_TOKEN env variable");return e}xe();ye();we();oe();Je();import*as Qt from"node:path";we();oe();Pt();import{spawnSync as ha}from"node:child_process";import{chmodSync as ma,closeSync as Yr,constants as Le,fchmodSync as qr,futimesSync as Jr,lstatSync as Sn,mkdirSync as pa,openSync as Dt,realpathSync as Xr,unlinkSync as ga,utimesSync as ya,writeSync as jr,writevSync as wa}from"node:fs";import{link as ka,lstat as Qe,lutimes as ba,mkdir as va,open as Cn,realpath as _n,symlink as Ea,unlink as gt}from"node:fs/promises";import{availableParallelism as Sa,cpus as Ca}from"node:os";import*as U from"node:path";import{mkdtempSync as ea,rmSync as ta,writeFileSync as na}from"node:fs";import{createRequire as ra}from"node:module";import{tmpdir as ia}from"node:os";import{join as Wr}from"node:path";import{Worker as sa}from"node:worker_threads";var bn=`// Linux x86-64 ABI. Compiled in memory by Bun's bundled TCC; no system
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
`;var Ur=`// macOS implementation of the batched small-file writer. The batch layout is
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
`;var aa=ra(import.meta.url),oa=`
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
`,zr=16,Hr=16,ca=1,da=2,vn=2147483647;function Bt(e,t){if(!Number.isSafeInteger(e)||e<0||e>vn-(t-1))throw Error("write batch too large");return e+t-1&~(t-1)}function $r(e){return Number.isInteger(e)&&e>=0&&e<=4294967295}function Vr(){if(process.platform!=="linux"||process.arch!=="x64"||typeof Bun>"u")return;let e;try{let{cc:t}=aa("bun:ffi");e=ea(Wr(ia(),"fast-cache-"));let n=Wr(e,"write.c");return na(n,bn,{flag:"wx"}),t({source:n,symbols:{writeBatch:{args:["ptr","i32"],returns:"i32"}}})}catch{return}finally{if(e)ta(e,{recursive:!0,force:!0})}}function Gr(e,t){let n=Kr(t),r=Buffer.from(n),i=new DataView(n),s;try{s=e.symbols.writeBatch(r,n.byteLength)}catch{s=void 0}return{buffer:r,dataOffset:i.getUint32(4,!0),results:new Int32Array(n,i.getUint32(8,!0),t.length),status:s}}function Kr(e){let t=e.length,n=0,r=0,i=0;for(let w of e){if(w.path.includes("\x00"))throw Error("write path contains NUL");if(!Number.isSafeInteger(w.size)||w.size<0||w.size>vn)throw Error("invalid write job size");if(!Number.isInteger(w.mode)||w.mode<0||w.mode>65535)throw Error("invalid write job mode");let m=0;for(let g of w.chunks)if(m+=g.length,!Number.isSafeInteger(m)||m>w.size)throw Error("write job chunk size mismatch");if(m!==w.size)throw Error("write job chunk size mismatch");if(n+=Buffer.byteLength(w.path)+1,r+=w.size,r>vn)throw Error("write batch too large");if(!$r(w.mtime))i++}let s=zr+t*Hr,a=Bt(s+n,8),o=Bt(a+r,4),c=Bt(o+t*4,8),l=new ArrayBuffer(Bt(c+i*8,8)),d=new DataView(l),h=new Uint8Array(l),p=Buffer.from(l);d.setUint32(0,t,!0),d.setUint32(4,a,!0),d.setUint32(8,o,!0);let u=s,y=a,b=c;for(let w=0;w<t;w++){let m=e[w],g=zr+w*Hr,A=Buffer.byteLength(m.path),x=$r(m.mtime);if(p.write(m.path,u,A,"utf8"),h[u+A]=0,d.setUint32(g,u,!0),d.setUint32(g+4,m.size,!0),d.setUint16(g+8,m.mode,!0),x)d.setUint16(g+10,m.size>0?ca:0,!0),d.setUint32(g+12,m.mtime,!0);else d.setUint16(g+10,da,!0),d.setUint32(g+12,b,!0),d.setFloat64(b,m.mtime,!0),b+=8;u+=A+1;for(let N of m.chunks)h.set(N,y),y+=N.length;m.chunks.length=0}return l}var la=1048576,ua=67108864,fa=256;class En{workers=[];queue=[];batchSize;maxPending;maxPendingBytes;capacityWaiters=[];pending=0;pendingBytes=0;closed=!1;diag;constructor(e,t={}){let n=t.wide===!0,r=Math.max(1,e);if(this.diag=process.env.FAST_CACHE_WRITE_DIAG==="1"?{workers:r,batchSize:0,enqueuedJobs:0,queueDepthMax:0,pendingMax:0,capacityWaits:0,capacityWaitMs:0,dispatchBatches:0,workerBatchCount:0,workerBatchMs:0,workerBatchMaxMs:0,workerFiles:0,workerJsFiles:0,workerNativeFiles:0,workerOverwrites:0,workerUnlinks:0,workerChmods:0,workerFutimens:0,workerCreateMs:0,workerWriteMs:0,workerMetaMs:0,workerCloseMs:0,postMessageMs:0,closeWaitMs:0}:void 0,this.batchSize=Math.max(1,t.batchSize??(n?fa:process.platform==="linux"?64:32)),this.maxPending=Math.max(1,t.maxPending??(n?1024:256)),this.maxPendingBytes=n?ua:Number.POSITIVE_INFINITY,this.diag)this.diag.batchSize=this.batchSize;for(let i=0;i<r;i++)try{let s=process.env.FAST_CACHE_NATIVE_WRITE,a=new sa(oa,{eval:!0,workerData:typeof Bun>"u"?void 0:process.platform==="linux"&&process.arch==="x64"?s==="0"?void 0:bn:process.platform==="darwin"&&s==="1"?Ur:void 0}),o={worker:a,busy:!1,dead:!1,jobs:[]};a.on("message",(l)=>{if(this.diag){if(o.dispatchStartedAt!==void 0){let p=performance.now()-o.dispatchStartedAt;this.diag.workerBatchCount++,this.diag.workerBatchMs+=p,this.diag.workerBatchMaxMs=Math.max(this.diag.workerBatchMaxMs,p),o.dispatchStartedAt=void 0}let h=l.__diag;if(h)this.diag.workerFiles+=h.files??0,this.diag.workerJsFiles+=h.jsFiles??0,this.diag.workerNativeFiles+=h.nativeFiles??0,this.diag.workerOverwrites+=h.overwrites??0,this.diag.workerUnlinks+=h.unlinks??0,this.diag.workerChmods+=h.chmods??0,this.diag.workerFutimens+=h.futimens??0,this.diag.workerCreateMs+=h.createMs??0,this.diag.workerWriteMs+=h.writeMs??0,this.diag.workerMetaMs+=h.metaMs??0,this.diag.workerCloseMs+=h.closeMs??0}let d=o.jobs;o.jobs=[],o.busy=!1;for(let h=0;h<d.length;h++){let p=l[h];d[h].onDone(p===void 0?void 0:Error(p)),this.pending--,this.pendingBytes-=d[h].job.size}this.wakeCapacity(),this.dispatch()});let c=(l)=>{o.dead=!0;for(let d of o.jobs)d.onDone(l),this.pending--,this.pendingBytes-=d.job.size;if(o.jobs=[],o.busy=!1,!this.available)this.failQueued(l);this.wakeCapacity(),this.dispatch()};a.on("error",c),a.on("exit",()=>c(Error("write worker exited"))),this.workers.push(o)}catch{break}}get available(){return!this.closed&&this.workers.some((e)=>!e.dead)}enqueue(e,t){if(!this.available){t(Error("write pool unavailable"));return}if(!this.hasCapacity(e.size))return this.waitForCapacity(e,t);if(this.pending++,this.pendingBytes+=e.size,this.queue.push({job:e,onDone:t}),this.diag)this.diag.enqueuedJobs++,this.diag.queueDepthMax=Math.max(this.diag.queueDepthMax,this.queue.length),this.diag.pendingMax=Math.max(this.diag.pendingMax,this.pending);this.dispatch()}hasCapacity(e){if(this.pending>=this.maxPending)return!1;return this.pending===0||this.pendingBytes+e<=this.maxPendingBytes}async waitForCapacity(e,t){while(this.available&&!this.hasCapacity(e.size))if(this.diag){let n=performance.now();this.diag.capacityWaits++,await new Promise((r)=>this.capacityWaiters.push({size:e.size,resolve:r})),this.diag.capacityWaitMs+=performance.now()-n}else await new Promise((n)=>this.capacityWaiters.push({size:e.size,resolve:n}));return this.enqueue(e,t)}wakeCapacity(){while(this.capacityWaiters.length>0&&this.hasCapacity(this.capacityWaiters[0].size))this.capacityWaiters.shift().resolve()}dispatch(){if(this.closed)return;for(let e of this.workers){if(e.busy||e.dead)continue;if(this.queue.length===0)return;let t=Math.min(this.batchSize,this.queue.length),n=0;for(let i=0;i<t;i++){let s=this.queue[i].job.size;if(i&&n+s>la){t=i;break}n+=s}if(process.platform==="linux"&&t<this.queue.length){let i=this.queue[t].job.path,s=i.slice(0,i.lastIndexOf("/")+1),a=t;while(a>t/2&&this.queue[a-1].job.path.startsWith(s))a--;if(a>t/2)t=a}let r=this.queue.splice(0,t);if(e.busy=!0,e.jobs=r,this.diag)this.diag.dispatchBatches++,e.dispatchStartedAt=performance.now();try{let i=Kr(r.map((s)=>s.job));if(this.diag){let s=performance.now();e.worker.postMessage(i,[i]),this.diag.postMessageMs+=performance.now()-s}else e.worker.postMessage(i,[i])}catch(i){if(this.diag)e.dispatchStartedAt=void 0;e.busy=!1,e.jobs=[];for(let s of r)s.onDone(i),this.pending--,this.pendingBytes-=s.job.size;this.wakeCapacity()}}}failQueued(e){for(let t of this.queue.splice(0))t.onDone(e),this.pending--,this.pendingBytes-=t.job.size}diagnostics(){return this.diag?{...this.diag}:void 0}async close(){let e=this.diag?performance.now():0;if(this.closed=!0,this.failQueued(Error("write pool closed")),this.wakeCapacity(),await Promise.allSettled(this.workers.map((t)=>t.worker.terminate())),this.diag)this.diag.closeWaitMs=performance.now()-e;this.workers.length=0}}var xn=new Map,Zr=!1;function An(e){if(!Zr)Zr=!0,process.on("exit",()=>{for(let[r,i]of xn)process.stderr.write(`leaked FileHandle fd=${r}
${i}
`)});let t=e.fd;xn.set(t,Error(`opened fd ${t}`).stack??"");let n=e.close.bind(e);return e.close=async()=>(xn.delete(t),n()),e}var _a=16777216,It=Promise.resolve(),Qr=64,xa=128,ei=4e4,Aa=1048576,Ut=4194304,La=4194304,Ta=/(?:^|\/)\.{1,2}(?:\/|$)|^\/|\/\/|\/$|\0/,Ln=Le.O_NOFOLLOW??0,Ma=8,Ra="/usr/bin/chattr";function Na(e,t){if(process.platform!=="linux")return{status:null,error:Error("chattr is only available on Linux")};let n=ha(e,t,{stdio:"ignore",windowsHide:!0});return{status:n.status,error:n.error}}function yt(){return process.platform==="win32"}function Oa(e){let t=e.replace(/\//g,"\\");if(/^(\\\\[?.]\\)/.test(t)||t.includes("\\\\.\\"))return"Unsafe Windows device path";let n=t.split("\\");for(let r=0;r<n.length;r++){let i=n[r];if(!i||i==="."||i==="..")continue;if(i.endsWith(".")||i.endsWith(" "))return"Unsafe Windows path component";let s=r===0&&/^[a-zA-Z]:$/.test(i);if(!s&&i.includes(":"))return"Unsafe Windows path component";if(s)continue;let a=i.split(".")[0].toLowerCase();if(/^(con|prn|aux|nul|com[1-9]|lpt[1-9])$/.test(a))return"Reserved Windows device name"}return}function Fa(e){let t=U.resolve(e);if(yt())t=t.toLowerCase();return t}function ue(e,t){let n=e,r=t;if(yt())n=n.toLowerCase(),r=r.toLowerCase();if(n===r)return!0;let i=r.endsWith(U.sep)?r:`${r}${U.sep}`;return n.startsWith(i)}class Tn{destination;allowedRoots;concurrency;maxBuffered;umask;signal;onEntry;onWarning;deferDirectoryMetadata;blockedSymlinks;fastTar;onDeferredHardlink;state="header";remainder=Buffer.alloc(0);parsedBytes=0;currentFile;remainingData=0;remainingPadding=0;fileWritten=0;meta;pendingPax;globalPax=new Map;pendingLongName;pendingLongLink;activeFiles=0;pendingFiles=0;completedFiles=0;gcEvery=Math.max(0,parseInt(process.env.FAST_CACHE_GC_EVERY??"10000",10));bufferedBytes=0;slotWaiters=[];bufferWaiters=[];drainWaiters=[];firstError;dirSafe=new Set;lastDir="";lastDirSync="";dirPromises=new Map;symlinkParents=new Set;canonicalRootsPromise;canonicalRootsSyncCache;syncLimit;writeWorkers;writeWorkersAuto;wide=!1;archiveBytes;smallFiles=0;writePool;pendingHardlinks=[];pendingHardlinkTargets=new Map;hardlinkConcurrency;hardlinkSourceMs=0;hardlinkSafetyMs=0;hardlinkTargetPrepMs=0;hardlinkLinkMs=0;finishWriterWaitMs=0;finishHardlinkMs=0;finishDirMetaMs=0;openHandles=0;dirMeta=new Map;inlineJobs=[];inlineNative;inlineNativeChecked=!1;inlineFiles=0;inlineBytes=0;inlineHostCache;noatimeRoots;noatimeSpawn;onDirectoryCreated;noatimeCalls=0;noatimeWarned=!1;onFirstFileStart;onFirstFileOpen;firstFileStarted=!1;firstFileOpened=!1;stats={entries:0,files:0,directories:0,symlinks:0,hardlinks:0,skipped:0,fileBytes:0,maxBufferedBytes:0,maxActiveFiles:0,inlineNativeFiles:0,noatimeRoots:0};constructor(e){this.destination=U.resolve(e.destination);let t=[this.destination,...e.allowedRoots??[]].map(Fa);this.allowedRoots=[...new Set(t)],this.concurrency=Math.max(1,e.concurrency??64),this.maxBuffered=Math.max(1048576,e.maxBufferedBytes??134217728),this.umask=e.umask??process.umask(),this.signal=e.signal,this.onEntry=e.onEntry,this.onWarning=e.onWarning,this.deferDirectoryMetadata=e.deferDirectoryMetadata===!0,this.blockedSymlinks=(e.blockedSymlinks??[]).map((c)=>U.isAbsolute(c)?U.normalize(c):U.resolve(this.destination,c)),this.fastTar=e.fastTar===!0,this.onDeferredHardlink=e.onDeferredHardlink;let n=parseInt(process.env.FAST_CACHE_HARDLINK_CONCURRENCY??"",10);this.hardlinkConcurrency=Number.isFinite(n)&&n>0?Math.min(64,Math.floor(n)):Math.min(32,this.concurrency);let r=e.noatimeRoots;this.noatimeRoots=r&&r.length>0?new Set(r.map((c)=>U.resolve(c))):void 0,this.noatimeSpawn=e.noatimeSpawn??Na,this.onDirectoryCreated=e.onDirectoryCreated,this.onFirstFileStart=e.onFirstFileStart,this.onFirstFileOpen=e.onFirstFileOpen;let i=process.platform==="win32"?4:process.platform==="darwin"?4:process.platform==="linux"?2:0,s=process.env.FAST_CACHE_WRITE_WORKERS;this.writeWorkersAuto=s===void 0||s==="auto";let a=Math.max(0,parseInt(s&&s!=="auto"?s:String(i),10));this.writeWorkers=a;let o=process.env.FAST_CACHE_SYNC_EXTRACT_LIMIT;this.syncLimit=o!==void 0?Math.max(0,parseInt(o,10)):a>0?262144:0}checkAllowedResolved(e,t){if(e.includes("\x00"))throw new F(`Tar entry contains a NUL byte: ${JSON.stringify(t)}`);if(yt()){if(/^[a-zA-Z]:/.test(t)||t.startsWith("//")||t.startsWith("\\\\")){if(!this.allowedRoots.some((n)=>ue(e,n)))throw new F(`Tar entry escapes allowed roots: ${t}`)}}if(!this.allowedRoots.some((n)=>ue(e,n)))throw new F(`Tar entry escapes allowed roots: ${t}`)}resolveEntryTarget(e){if(!e)throw new F("Tar entry has an empty name");if(yt()){let n=Oa(e);if(n)throw new F(`${n}: ${e}`)}let t;if(U.sep==="/"&&this.destination!=="/"&&!Ta.test(e))t=`${this.destination}/${e}`;else{let n=yt()?e.replace(/\//g,"\\"):e;t=U.isAbsolute(n)?U.normalize(n):U.resolve(this.destination,n),this.checkAllowedResolved(t,e)}for(let n of this.blockedSymlinks)if(t!==n&&ue(t,n))throw new F(`Tar entry is below an archive symlink: ${e}`);return t}isBoundaryOrAncestor(e){if(ue(this.destination,e))return!0;for(let t of this.allowedRoots)if(ue(t,e))return!0;return!1}get openFileHandles(){return this.openHandles}writePoolDiagnostics(){return this.writePool?.diagnostics()}setFastTar(e){this.fastTar=e,this.refreshWide()}setArchiveBytes(e){this.archiveBytes=e,this.refreshWide()}adaptiveLargeFramed(){return this.writeWorkersAuto&&this.fastTar&&this.archiveBytes!==void 0&&this.archiveBytes>=La&&process.platform==="linux"&&process.arch==="x64"&&typeof Bun<"u"&&Sa()>=4}refreshWide(){this.wide=this.adaptiveLargeFramed()}workerCount(){if(!this.adaptiveLargeFramed())return this.writeWorkers;return Math.max(this.writeWorkers,4)}canonicalRoots(){return this.canonicalRootsPromise??=(async()=>{let e=[];for(let t of this.allowedRoots)try{e.push(await _n(t))}catch{e.push(t)}return e})(),this.canonicalRootsPromise}canonicalRootsSync(){if(!this.canonicalRootsSyncCache){let e=[];for(let t of this.allowedRoots)try{e.push(Xr(t))}catch{e.push(t)}this.canonicalRootsSyncCache=e}return this.canonicalRootsSyncCache}ensureParentSync(e){if(!this.wide||U.sep!=="/"){this.ensureDirSync(U.dirname(e));return}let t=e.lastIndexOf("/");if(t<=0){this.ensureDirSync(U.dirname(e));return}let n=e.slice(0,t);if(this.hasSymlinkAncestor(n))throw new F(`Refusing to write through archive-created symlink: ${n}`);if(n===this.lastDirSync)return;if(this.dirSafe.has(n)){this.lastDirSync=n;return}this.ensureDirSync(n)}hasSymlinkAncestor(e){if(this.symlinkParents.size===0)return!1;for(let t of this.symlinkParents)if(ue(e,t))return!0;return!1}invalidateDirectoryState(e){let t=U.resolve(e),n=(r)=>{let i=U.resolve(r);return i===t||ue(i,t)};for(let r of[...this.dirSafe])if(n(r))this.dirSafe.delete(r);if(this.lastDirSync&&n(this.lastDirSync))this.lastDirSync="";if(this.lastDir&&n(this.lastDir))this.lastDir="";for(let r of[...this.dirPromises.keys()])if(n(r))this.dirPromises.delete(r);for(let r of[...this.dirMeta.keys()])if(n(r))this.dirMeta.delete(r)}async drainPendingFiles(){this.flushInline();while(this.pendingFiles>0)await new Promise((e)=>this.drainWaiters.push(e))}maybeApplyNoatime(e){if(!this.noatimeRoots?.has(e))return;if(this.noatimeCalls>=Ma)return;this.noatimeCalls++;let t;try{t=this.noatimeSpawn(Ra,["+A",e])}catch(n){t={status:null,error:n}}if(t.error||t.status!==0){if(!this.noatimeWarned){this.noatimeWarned=!0;let n=t.error?.message??`chattr exited with ${t.status}`;this.onWarning?.(`Could not set no-atime on ${e}: ${n}`)}return}this.stats.noatimeRoots++}notifyDirectoryCreated(e){if(!this.onDirectoryCreated)return;try{this.onDirectoryCreated(e)}catch{}}ensureDirSync(e){if(e===this.lastDirSync&&!this.hasSymlinkAncestor(U.resolve(e)))return;let t=U.resolve(e);if(t===U.parse(t).root){this.dirSafe.add(t),this.lastDirSync=e;return}if(this.hasSymlinkAncestor(t))throw new F(`Refusing to write through archive-created symlink: ${t}`);if(this.dirSafe.has(t)){this.lastDirSync=e;return}let n=U.dirname(t);if(n!==t)this.ensureDirSync(n);try{pa(t),this.dirSafe.add(t),this.lastDirSync=e,this.maybeApplyNoatime(t),this.notifyDirectoryCreated(t);return}catch(i){if(i.code!=="EEXIST")throw i}let r=Sn(t);if(r.isSymbolicLink()){if(!this.isBoundaryOrAncestor(t)){let i=Xr(t);if(!this.canonicalRootsSync().some((s)=>ue(i,s)))throw new F(`Directory symlink points outside allowed roots: ${t}`)}}else if(!r.isDirectory())throw new F(`Expected a directory at ${t}`);this.dirSafe.add(t),this.lastDirSync=e}async ensureDir(e){if(e===this.lastDir&&!this.hasSymlinkAncestor(U.resolve(e)))return;let t=U.resolve(e);if(t===U.parse(t).root){this.dirSafe.add(t),this.lastDir=e;return}if(this.hasSymlinkAncestor(t))throw new F(`Refusing to write through archive-created symlink: ${t}`);if(this.dirSafe.has(t)){this.lastDir=e;return}let n=this.dirPromises.get(t);if(n)return n;let r=U.dirname(t),i=(async()=>{if(r!==t)await this.ensureDir(r);try{await va(t),this.dirSafe.add(t),this.lastDir=e,this.maybeApplyNoatime(t),this.notifyDirectoryCreated(t);return}catch(a){if(a.code!=="EEXIST")throw a}let s=await Qe(t);if(s.isSymbolicLink()){if(!this.isBoundaryOrAncestor(t)){let a=await _n(t);if(!(await this.canonicalRoots()).some((c)=>ue(a,c)))throw new F(`Directory symlink points outside allowed roots: ${t}`)}}else if(!s.isDirectory())throw new F(`Expected a directory at ${t}`);this.dirSafe.add(t),this.lastDir=e})();this.dirPromises.set(t,i);try{await i}finally{this.dirPromises.delete(t)}}async acquireSlot(){while(this.activeFiles>=this.concurrency)await new Promise((e)=>this.slotWaiters.push(e));if(this.activeFiles++,this.activeFiles>this.stats.maxActiveFiles)this.stats.maxActiveFiles=this.activeFiles}releaseSlot(){this.activeFiles--,this.slotWaiters.shift()?.()}async throttle(){while(this.bufferedBytes>this.maxBuffered)await new Promise((e)=>this.bufferWaiters.push(e))}notifyWrite(e){if(this.bufferedBytes-=e,this.bufferedBytes>this.stats.maxBufferedBytes)this.stats.maxBufferedBytes=this.bufferedBytes;if(this.bufferedBytes<=this.maxBuffered){let t=this.bufferWaiters.splice(0);for(let n of t)n()}}fail(e){if(!this.firstError)this.firstError=e}pendingFileDone(){if(this.pendingFiles--,this.completedFiles++,this.gcEvery>0&&this.completedFiles%this.gcEvery===0&&typeof globalThis.Bun?.gc==="function")globalThis.Bun.gc(!0);if(this.pendingFiles===0){let e=this.drainWaiters.splice(0);for(let t of e)t()}}startFile(e,t){if(this.supersedePendingHardlinks(t),!this.firstFileStarted)this.firstFileStarted=!0,this.onFirstFileStart?.();let n=(e.mode||420)&~this.umask,r={target:t,mode:n,mtime:e.mtime,size:e.size,chunks:[],buffered:0,written:0,needsChmod:!1,done:!1,sync:!1,ready:It,flushing:It};this.currentFile=r,this.fileWritten=0,this.remainingData=e.size,this.remainingPadding=(P-e.size%P)%P,this.pendingFiles++;let i=this.syncLimit>0&&e.size<=this.syncLimit;if(r.sync=i,i)return;let s=(async()=>{await this.ensureDir(U.dirname(t)),await this.acquireSlot();let a=Le.O_WRONLY|Le.O_CREAT|Le.O_EXCL|Ln;try{try{if(r.handle=An(await Cn(t,a,n)),this.openHandles++,!this.firstFileOpened)this.firstFileOpened=!0,this.onFirstFileOpen?.()}catch(o){let c=o.code;if(c==="EEXIST"||c==="ELOOP"){let l=await Qe(t).catch(()=>{return});if(l?.isDirectory()&&!l.isSymbolicLink())throw new F(`Cannot replace directory with file: ${t}`);if(l){if(await gt(t),this.invalidateDirectoryState(t),r.handle=An(await Cn(t,a,n)),this.openHandles++,!this.firstFileOpened)this.firstFileOpened=!0,this.onFirstFileOpen?.()}else if(r.handle=An(await Cn(t,a,n)),this.openHandles++,!this.firstFileOpened)this.firstFileOpened=!0,this.onFirstFileOpen?.()}else throw o}if((n&3584)!==0)r.needsChmod=!0}catch(o){throw this.fail(o),this.releaseSlot(),this.pendingFileDone(),o}})();r.ready=s,s.catch(()=>{})}async flushJob(e){if(e.chunks.length===0)return;if(await e.ready,!e.handle)throw new F(`Failed to open ${e.target}`);let t=e.chunks;e.chunks=[];let n=e.buffered;e.buffered=0;try{if(t.length===1){let r=t[0];await e.handle.write(r,0,r.byteLength,null)}else{let r=e.handle;if(typeof r.writev==="function")await r.writev(t);else for(let i of t)await e.handle.write(i,0,i.byteLength,null)}}finally{this.notifyWrite(n)}}writeData(e){let t=this.currentFile;if(!t)throw new F("Tar data appeared without a file header");if(t.sync){t.chunks.push(e),t.buffered+=e.byteLength,t.written+=e.byteLength;return}return this.writeDataAsync(t,e)}async writeDataAsync(e,t){if(e.chunks.push(t),e.buffered+=t.byteLength,e.written+=t.byteLength,this.bufferedBytes+=t.byteLength,this.bufferedBytes>this.stats.maxBufferedBytes)this.stats.maxBufferedBytes=this.bufferedBytes;if(e.buffered>=4194304)e.flushing=e.flushing.then(()=>this.flushJob(e)),await e.flushing;if(this.bufferedBytes>this.maxBuffered)await this.throttle()}endFileData(){let e=this.currentFile;if(!e)return;if(this.currentFile=void 0,e.sync){if(e.written!==e.size){this.fail(new F(`Truncated data for ${e.target}: expected ${e.size}, got ${e.written}`)),this.pendingFileDone();return}if(this.writePool?.available){e.done=!0;try{return this.ensureParentSync(e.target),this.writePool.enqueue({path:e.target,chunks:e.chunks,size:e.size,mode:e.mode,mtime:e.mtime},this.workerDone)?.catch(this.workerDone)}catch(n){this.fail(n),this.pendingFileDone()}return}try{this.finishSyncFile(e)}catch(n){this.fail(n)}finally{this.pendingFileDone()}return}let t=(async()=>{await e.ready;try{if(await e.flushing,await this.flushJob(e),e.written!==e.size)throw new F(`Truncated data for ${e.target}: expected ${e.size}, got ${e.written}`);if(e.handle){if(e.needsChmod)await e.handle.chmod(e.mode);let n=e.mtime<0?new Date(e.mtime*1e3):e.mtime;await e.handle.utimes(n,n)}}finally{if(e.handle){let n=e.handle;e.handle=void 0,await n.close().catch(()=>{return}),this.openHandles--}}})().catch((n)=>{this.fail(n)}).finally(()=>{this.releaseSlot(),this.pendingFileDone()})}workerDone=(e)=>{if(e)this.fail(e);this.pendingFileDone()};finishSyncFile(e){if(e.done)return;if(e.done=!0,e.written!==e.size)throw new F(`Truncated data for ${e.target}: expected ${e.size}, got ${e.written}`);this.ensureParentSync(e.target);let t=Le.O_WRONLY|Le.O_CREAT|Le.O_EXCL|Ln,n,r=!1;try{try{n=Dt(e.target,t,e.mode)}catch(i){let s=i.code;if(s!=="EEXIST"&&s!=="ELOOP")throw i;let a=(()=>{try{return Sn(e.target)}catch{return}})();if(a?.isDirectory()&&!a.isSymbolicLink())throw new F(`Cannot replace directory with file: ${e.target}`);if(a)ga(e.target),this.invalidateDirectoryState(e.target),n=Dt(e.target,t,e.mode);else n=Dt(e.target,t,e.mode)}if(!this.firstFileOpened)this.firstFileOpened=!0,this.onFirstFileOpen?.();if((e.mode&3584)!==0)r=!0;try{if(e.chunks.length===1)jr(n,e.chunks[0]);else if(e.chunks.length>1)try{wa(n,e.chunks)}catch(s){let a=s.code;if(a!=="ENOSYS"&&a!=="EINVAL"&&a!=="ENOTSUP")throw s;for(let o of e.chunks)jr(n,o)}if(r)qr(n,e.mode);let i=e.mtime<0?new Date(e.mtime*1e3):e.mtime;Jr(n,i,i)}finally{Yr(n)}}catch(i){throw i}}inlineHost(){if(this.inlineHostCache===void 0)this.inlineHostCache=process.platform==="linux"&&process.arch==="x64"&&typeof Bun<"u"&&/intel/i.test(Ca()[0]?.model??"");return this.inlineHostCache}inlineEligible(){if(!this.fastTar||this.inlineFiles>=ei)return!1;let e=this.archiveBytes;if(e===void 0||e<=0||e>Aa)return!1;if(!this.writeWorkersAuto||this.syncLimit<=0)return!1;return this.inlineHost()}inlineNativeReady(){if(!this.inlineNativeChecked)this.inlineNativeChecked=!0,this.inlineNative=Vr();return this.inlineNative!==void 0}inlineEntry(e){return!this.onEntry&&e<=Ut&&this.inlineEligible()&&this.inlineNativeReady()}enqueueInline(e){if(this.inlineBytes>0&&this.inlineBytes+e.size>Ut)this.flushInline();if(this.inlineJobs.push(e),this.inlineBytes+=e.size,this.inlineFiles++,this.inlineBytes>=Ut||this.inlineJobs.length>=xa||this.inlineFiles>=ei)this.flushInline()}finishInlineJob(e,t){this.finishSyncFile({target:e.path,mode:e.mode,mtime:e.mtime,size:e.size,chunks:[t],buffered:t.byteLength,written:e.size,needsChmod:!1,done:!1,sync:!0,ready:It,flushing:It})}flushInline(){let e=this.inlineJobs;if(e.length===0)return;this.inlineJobs=[],this.inlineBytes=0;let t;try{t=Gr(this.inlineNative,e)}catch(r){for(let i=0;i<e.length;i++)this.fail(r),this.pendingFileDone();return}if(t.status!==void 0&&t.status<0){let r=Error(`Invalid write batch layout (${t.status})`);for(let i=0;i<e.length;i++)this.fail(r),this.pendingFileDone();return}let n=t.dataOffset;for(let r=0;r<e.length;r++){let i=e[r],s=t.buffer.subarray(n,n+i.size);n+=i.size;let a=t.status===void 0?1:t.results[r];if(a===0){this.stats.inlineNativeFiles++,this.pendingFileDone();continue}if(a<0){this.fail(Error(`Cannot write ${i.path} (errno ${-a})`)),this.pendingFileDone();continue}try{this.finishInlineJob(i,s)}catch(o){this.fail(o)}this.pendingFileDone()}}async handleDirectory(e,t){if(this.supersedePendingHardlinks(t),this.syncLimit>0)this.ensureDirSync(t);else await this.ensureDir(t);if(this.stats.directories++,!this.deferDirectoryMetadata)this.dirMeta.set(t,{mode:e.mode,mtime:e.mtime})}async handleSymlink(e,t){if(this.supersedePendingHardlinks(t),await this.ensureDir(U.dirname(t)),await this.drainPendingFiles(),this.isBoundaryOrAncestor(t))throw new F(`Cannot replace a trusted path boundary with symlink: ${t}`);try{let n=await Qe(t);if(n.isDirectory()&&!n.isSymbolicLink())throw new F(`Cannot replace directory with symlink: ${t}`);await gt(t),this.invalidateDirectoryState(t)}catch(n){if(n.code!=="ENOENT")throw n}await Ea(e.linkname,t);try{await ba(t,e.mtime,e.mtime)}catch(n){let r=n.code;if(r!=="ENOSYS"&&r!=="EPERM"&&r!=="ENOTSUP")throw n}this.invalidateDirectoryState(t),this.symlinkParents.add(t),this.stats.symlinks++}async handleHardlink(e,t){let n=this.resolveEntryTarget(e.linkname);await this.ensureDir(U.dirname(t));let r={target:t,linkTarget:n,rank:this.pendingHardlinks.length,superseded:!1};this.pendingHardlinks.push(r);let i=this.pendingHardlinkTargets.get(t);if(i)i.push(r);else this.pendingHardlinkTargets.set(t,[r]);this.stats.hardlinks++}supersedePendingHardlinks(e){let t=this.pendingHardlinkTargets.get(e);if(!t)return;for(let n of t)n.superseded=!0;this.pendingHardlinkTargets.delete(e)}async handleEntry(e){if(this.stats.entries++,this.onEntry?.(e),!this.fastTar&&e.sparse)throw new F(`Sparse tar entries are not supported: ${e.name}`);if(e.type==="pax"||e.type==="globalPax"||e.type==="longname"||e.type==="longlink")return;let t;try{t=this.resolveEntryTarget(e.name)}catch(n){throw n}switch(e.type){case"dir":await this.handleDirectory(e,t);return;case"symlink":await this.handleSymlink(e,t);return;case"hardlink":await this.handleHardlink(e,t);return;case"fifo":case"char":case"block":this.stats.skipped++,this.onWarning?.(`Skipping special file in cache archive: ${e.name}`);return;case"file":this.startFile(e,t),this.stats.files++;return}}beginMeta(e){if(e.size>_a)throw new F(`Tar metadata entry is too large (${e.size} bytes)`);if(this.meta={entry:e,remaining:e.size,padding:(P-e.size%P)%P,chunks:[],collected:0},this.state=e.size===0?"header":"meta",e.size===0)this.applyMeta()}applyMeta(){let e=this.meta;if(!e)return;this.meta=void 0;let t=Buffer.concat(e.chunks,e.collected);switch(e.entry.type){case"globalPax":{for(let[n,r]of yn(t))this.globalPax.set(n,r);break}case"pax":{let n=new Map(this.globalPax);for(let[r,i]of yn(t))n.set(r,i);this.pendingPax=n;break}case"longname":this.pendingLongName=t.toString("utf8").replace(/\0.*$/s,"");break;case"longlink":this.pendingLongLink=t.toString("utf8").replace(/\0.*$/s,"");break}}consumeMeta(e){let t=this.meta,n=Math.min(t.remaining,e.byteLength);if(n>0)t.chunks.push(Buffer.from(e.subarray(0,n))),t.collected+=n,t.remaining-=n;if(t.remaining===0)this.applyMeta(),this.remainingPadding=(P-t.collected%P)%P,this.state=this.remainingPadding>0?"padding":"header"}beginEntryFromHeader(e,t){let r=Dr(e,this.parsedBytes-P,!this.fastTar).entry;if(this.fastTar){if(r.type==="globalPax"||r.type==="longname"||r.type==="longlink")throw new F(`Fast archive contains unsupported metadata entry: ${r.type}`)}if(r.type==="pax"||r.type==="globalPax"||r.type==="longname"||r.type==="longlink"){this.beginMeta(r);return}if(this.pendingLongName!==void 0)r.name=this.pendingLongName;if(this.pendingLongLink!==void 0)r.linkname=this.pendingLongLink;if(this.pendingPax)r=Ir(r,this.pendingPax);if(this.pendingLongName=void 0,this.pendingLongLink=void 0,this.pendingPax=void 0,!this.fastTar&&r.type==="file"&&r.sparse)throw new F(`Sparse tar entries are not supported: ${r.name}`);if(this.remainingData=r.size,this.fileWritten=0,this.remainingPadding=(P-r.size%P)%P,r.type==="file"){this.startFile(r,this.resolveEntryTarget(r.name));let i=t-r.size-this.remainingPadding;if(!this.inlineEntry(r.size)&&!this.writePool&&this.writeWorkers>0&&this.currentFile?.sync&&(this.fastTar||++this.smallFiles>Qr||i>Qr*1024))this.writePool=new En(this.workerCount(),this.wide?{wide:!0}:void 0);if(this.stats.entries++,this.onEntry?.(r),this.stats.files++,this.state=r.size>0?"data":"padding",r.size===0)return this.endFileData()}else return this.state="padding",this.handleEntry(r)}async write(e){if(this.firstError)throw this.firstError;if(this.state==="done")return;this.signal?.throwIfAborted();try{let t=Buffer.isBuffer(e)?e:Buffer.from(e.buffer,e.byteOffset,e.byteLength),n=0;if(this.remainder.length>0){let r=P-this.remainder.length;if(t.length<r){this.remainder=Buffer.concat([this.remainder,t]);return}let i=Buffer.concat([this.remainder,t.subarray(0,r)]);if(this.remainder=Buffer.alloc(0),n=r,this.parsedBytes+=P,gn(i)){this.state="done";return}if(this.inlineJobs.length>0)this.flushInline();let s=this.beginEntryFromHeader(i,t.length-n);if(s)await s}while(n<t.length){if(this.firstError)throw this.firstError;switch(this.state){case"header":{if(t.length-n<P){this.remainder=Buffer.from(t.subarray(n)),n=t.length;break}let i=!this.onEntry&&this.inlineEligible()&&this.inlineNativeReady();if(this.fastTar&&!this.onEntry&&!this.pendingPax&&(i||this.writePool?.available)&&t[n+156]===48&&!t[n+345]){let o=he(t,n+124,12),c=n+P+Math.ceil(o/P)*P,l=i&&o<=Ut;if(o>=0&&o<=this.syncLimit&&c<=t.length&&(l||this.writePool?.available)){let d=t.indexOf(0,n),h=t.toString("utf8",n,d<0?n+100:Math.min(n+100,d)),p=this.resolveEntryTarget(h);this.ensureParentSync(p);let u=he(t,n+100,8)&4095||420,y=he(t,n+136,12),b=t.subarray(n+P,n+P+o);if(this.stats.entries++,this.stats.files++,this.stats.fileBytes+=o,this.parsedBytes+=P,this.pendingFiles++,n=c,l){this.enqueueInline({path:p,chunks:[b],size:o,mode:u&~this.umask,mtime:y});break}let w=this.writePool.enqueue({path:p,chunks:[b],size:o,mode:u&~this.umask,mtime:y},this.workerDone);if(w)await w.catch(this.workerDone);break}}let s=t.subarray(n,n+P);if(n+=P,this.parsedBytes+=P,gn(s)){this.state="done";break}if(this.inlineJobs.length>0)this.flushInline();let a=this.beginEntryFromHeader(s,t.length-n);if(a)await a;break}case"meta":{let r=this.meta.remaining;this.consumeMeta(t.subarray(n));let i=r-(this.meta?.remaining??0);if(n+=i,i===0&&this.state==="meta")n=t.length;break}case"data":{let r=t.length-n,i=Math.min(r,this.remainingData);if(i>0){if(this.currentFile){let s=this.writeData(t.subarray(n,n+i));if(s)await s;this.stats.fileBytes+=i}this.remainingData-=i,this.fileWritten+=i,n+=i}if(this.bufferedBytes>this.maxBuffered)await this.throttle();if(this.remainingData===0){if(this.state=this.remainingPadding>0?"padding":"header",this.state==="header"){let s=this.endFileData();if(s)await s}}break}case"padding":{let r=Math.min(t.length-n,this.remainingPadding);if(n+=r,this.remainingPadding-=r,this.remainingPadding===0){if(this.state="header",this.currentFile){let i=this.endFileData();if(i)await i}}break}case"done":n=t.length;break}}if(this.remainder.length>0);}catch(t){throw await this.closeCurrentAndWait().catch(()=>{return}),t}}async closeCurrentAndWait(){if(this.flushInline(),this.currentFile)await this.endFileData();while(this.pendingFiles>0)await new Promise((e)=>this.drainWaiters.push(e));await this.writePool?.close()}async finish(){let e=this.remainder.length>0&&this.state!=="done",t=this.state==="data"&&this.remainingData>0,n=this.state==="padding"&&this.remainingPadding>0,r=this.state==="meta"&&this.meta&&this.meta.remaining>0;if(e||t||n||r){if(await this.closeCurrentAndWait(),e)throw new F(`Truncated tar header (${this.remainder.length} trailing bytes)`);if(t)throw new F(`Truncated tar data (${this.remainingData} bytes missing)`);if(n)throw new F(`Truncated tar padding (${this.remainingPadding} bytes missing)`);throw new F(`Truncated tar metadata (${this.meta?.remaining??0} bytes missing)`)}let i=performance.now();await this.closeCurrentAndWait(),this.finishWriterWaitMs=performance.now()-i;let s=performance.now();await this.resolveHardlinks(),this.finishHardlinkMs=performance.now()-s;let a=performance.now();if(this.applyDirectoryMetadata(),this.finishDirMetaMs=performance.now()-a,ae())f("finishWriterWaitMs",this.finishWriterWaitMs),f("finishHardlinkMs",this.finishHardlinkMs),f("finishDirMetaMs",this.finishDirMetaMs),f("hardlinkSourceMs",this.hardlinkSourceMs),f("hardlinkSafetyMs",this.hardlinkSafetyMs),f("hardlinkTargetPrepMs",this.hardlinkTargetPrepMs),f("hardlinkLinkMs",this.hardlinkLinkMs),f("hardlinkCount",this.pendingHardlinks.length),f("hardlinkConcurrency",this.hardlinkConcurrency);if(this.firstError)throw this.firstError;return this.stats}async checkHardlinkSource(e){let t=performance.now();for(let a of[...this.blockedSymlinks,...this.symlinkParents])if(ue(e,a))throw new F(`Hardlink target is below an archive symlink: ${e}`);let n;try{n=await _n(e)}catch(a){if(a.code==="ENOENT")return this.hardlinkSafetyMs+=performance.now()-t,{status:"missing"};throw a}if(!(await this.canonicalRoots()).some((a)=>ue(n,a)))throw new F(`Hardlink target escapes allowed roots: ${e}`);this.hardlinkSafetyMs+=performance.now()-t;let i=performance.now(),s;try{s=await Qe(e,{bigint:!0})}catch(a){if(a.code==="ENOENT")return this.hardlinkSourceMs+=performance.now()-i,{status:"missing"};throw a}if(s.isSymbolicLink()||!s.isFile())throw new F(`Hardlink source is not a regular file: ${e}`);return this.hardlinkSourceMs+=performance.now()-i,{status:"ok",dev:s.dev,ino:s.ino,size:s.size}}hardlinkPathsConflict(e,t){return e===t||ue(e,t)||ue(t,e)}hardlinksConflict(e,t){return this.hardlinkPathsConflict(e.target,t.target)||this.hardlinkPathsConflict(e.target,t.linkTarget)||this.hardlinkPathsConflict(t.target,e.linkTarget)}async resolveOneHardlink(e,t){try{let n=t.get(e.target);if(n!==void 0&&n>e.rank)return{status:"superseded"};let r=await this.checkHardlinkSource(e.linkTarget);if(r.status==="missing")return{status:"missing"};let i=performance.now();await this.ensureDir(U.dirname(e.target));try{let o=await Qe(e.target);if(o.isDirectory()&&!o.isSymbolicLink())throw new F(`Cannot replace directory with hardlink: ${e.target}`);await gt(e.target),this.invalidateDirectoryState(e.target)}catch(o){if(o.code!=="ENOENT")throw o}this.hardlinkTargetPrepMs+=performance.now()-i;let s=performance.now();await ka(e.linkTarget,e.target);let a;try{a=await Qe(e.target,{bigint:!0})}catch(o){throw await gt(e.target).catch(()=>{return}),o}if(a.isSymbolicLink()||!a.isFile()||a.dev!==r.dev||a.ino!==r.ino)throw await gt(e.target).catch(()=>{return}),new F(`Hardlink source changed while linking: ${e.linkTarget}`);return this.hardlinkLinkMs+=performance.now()-s,t.set(e.target,e.rank),{status:"linked"}}catch(n){if(n.code==="ENOENT")return{status:"missing"};return{status:"error",error:n}}}async resolveHardlinks(){let e=new Map,t=this.pendingHardlinks.filter((r)=>!r.superseded),n=!0;while(t.length>0&&n){n=!1;let r=Array(t.length),i=[],s=0,a=-1,o,c=(d,h)=>{let p={index:d,item:h,promise:Promise.resolve()};p.promise=this.resolveOneHardlink(h,e).then((u)=>{if(r[d]=u,u.status==="error"){if(a<0||d<a)a=d,o=u.error}let y=i.indexOf(p);if(y>=0)i.splice(y,1)}),i.push(p)};try{while(s<t.length||i.length>0){while(s<t.length&&i.length<this.hardlinkConcurrency&&a<0){let d=t[s];if(i.some((h)=>this.hardlinksConflict(h.item,d)))break;c(s,d),s++}if(i.length===0)break;await Promise.race(i.map((d)=>d.promise))}}finally{if(i.length>0)await Promise.all(i.map((d)=>d.promise))}if(o)throw o;let l=[];for(let d=0;d<t.length;d++){let h=r[d];if(!h||h.status==="missing")l.push(t[d]);else if(h.status==="linked")n=!0}t=l}if(t.length>0){if(this.onDeferredHardlink){for(let r of t)this.onDeferredHardlink(r.target,r.linkTarget);return}throw new F(`Unresolved hardlink targets: ${t.map((r)=>r.target).join(", ")}`)}}applyDirectoryMetadata(){let e=[...this.dirMeta].sort((t,n)=>n[0].length-t[0].length);for(let[t,n]of e)try{let r=(n.mode||493)&~this.umask,i=new Date(n.mtime*1e3),s=Sn(t);if(s.isSymbolicLink())continue;if(U.sep!=="/"||!s.isDirectory()){if(U.sep!=="/"){ma(t,r),ya(t,i,i);continue}throw new F(`Expected a directory at ${t}`)}let a=Dt(t,Le.O_RDONLY|(Le.O_DIRECTORY??0)|Ln);try{qr(a,r),Jr(a,i,i)}finally{Yr(a)}}catch(r){if(r.code!=="ENOENT")throw r}}}we();import{constants as Mn}from"node:fs";import{readdir as Pa,realpath as Ba,stat as ti}from"node:fs/promises";import*as Nn from"node:os";import*as q from"node:path";var Da=/[*?[]/;function et(){let e=process.env.GITHUB_WORKSPACE;return e?q.resolve(e):process.cwd()}function Ia(e){if(e==="~")return Nn.homedir();if(e.startsWith("~/")||e.startsWith("~\\"))return q.join(Nn.homedir(),e.slice(2));return e}function ni(e){let t=e.trim();if(!t)return t;t=Ia(t);let n=t.split(/[\\/]+/);for(let r=0;r<n.length;r++){if(n[r]==="..")throw new de(`Invalid pattern '${e}'. Relative pathing '.' and '..' is not allowed.`);if(n[r]==="."&&r!==0)throw new de(`Invalid pattern '${e}'. Relative pathing '.' and '..' is not allowed.`)}return t}function ri(e){let t=e.trim(),n=!1;while(t.startsWith("!"))n=!n,t=t.slice(1).trim();return{negate:n,value:t}}function ii(e,t){return q.isAbsolute(e)?q.normalize(e):q.resolve(t,e)}function si(e){return Da.test(e)}function Ua(e,t){let n=ii(ni(e),t),r=q.parse(n),s=n.slice(r.root.length).split(q.sep).filter(Boolean),a=[];for(let o of s){if(si(o))break;a.push(o)}return a.length>0?q.join(r.root,...a):r.root}function On(e,t=et()){let n=new Set([q.resolve(t)]);for(let r of e){let{negate:i,value:s}=ri(r);if(i||!s||s.startsWith("#"))continue;try{n.add(q.resolve(Ua(s,t)))}catch{}}return[...n]}function Wa(e){let t=e.replace(/\\/g,"/"),n="";for(let r=0;r<t.length;r++){let i=t[r];if(i==="*")if(t[r+1]==="*")if(r++,t[r+1]==="/")r++,n+="(?:.*/)?";else n+=".*";else n+="[^/]*";else if(i==="?")n+="[^/]";else if(i==="["){let s=r+1;if(t[s]==="!"||t[s]==="^")s++;if(t[s]==="]")s++;while(s<t.length&&t[s]!=="]")s++;if(s>=t.length)n+="\\[";else{let a=t.slice(r+1,s);if(a.startsWith("!"))a=`^${a.slice(1)}`;n+=`[${a}]`,r=s}}else if("\\^$+.|(){}".includes(i))n+=`\\${i}`;else n+=i}return new RegExp(`^${n}$`)}function ai(e,t){let n=e.replace(/\\/g,"/"),r=t.replace(/\\/g,"/"),i=globalThis.Bun;if(i?.Glob)try{return new i.Glob(n).match(r)}catch{}return Wa(n).test(r)}async function za(e,t){let n=globalThis.Bun;if(!n?.Glob)return Ha(e,t);let r=[],i=new n.Glob(e);for await(let s of i.scan({cwd:t,dot:!0,onlyFiles:!1,followSymlinks:!1,absolute:!1}))r.push(s);return r}async function oi(e,t,n,r,i){i?.throwIfAborted();let s;try{s=await Ba(e)}catch{s=e}if(r.has(s))return;r.add(s);let a;try{a=await Pa(e,{withFileTypes:!0})}catch{return}for(let o of a){let c=q.join(e,o.name),l=q.relative(e,c).split(q.sep).join("/");if(ai(t,l))n.push(c);if(o.isDirectory())await oi(c,t,n,r,i)}}async function Ha(e,t){let n=[];return await oi(t,e.split(q.sep).join("/"),n,new Set),n}async function Rn(e){try{return await ti(e),!0}catch{return!1}}async function ci(e,t=et(),n){let r=[],i=[];for(let c of e){if(!c)continue;let l=c.trim();if(!l||l.startsWith("#"))continue;let{negate:d,value:h}=ri(l);if(!h)continue;let p=ni(h),u=ii(p,t);if(d)i.push(u);else r.push(u)}let s=new Set;for(let c of r){n?.throwIfAborted();let l=q.parse(c),h=c.slice(l.root.length).split(q.sep).filter(Boolean),p=0;for(let m of h){if(si(m))break;p++}let u=p>0?q.join(l.root,...h.slice(0,p)):l.root;if(p===h.length){if(await Rn(u))s.add(u);continue}let y=h.slice(p).join("/")||"**",b;try{b=await ti(u)}catch{continue}if(!b.isDirectory())continue;let w=await za(y,u);for(let m of w){let g=q.resolve(u,m);if(await Rn(g))s.add(g)}if(/(^|\/)\*\*$/.test(y)&&await Rn(u))s.add(u)}let a=[];for(let c of[...s].sort()){let l=!1;for(let d of i)if(ai(d,c)){l=!0;break}if(!l)a.push(c)}let o=a.map((c)=>{let l=q.relative(t,c);return l===""?".":l.split(q.sep).join("/")});return{roots:a,names:o,workspace:t}}var Xd=Mn.S_IXUSR|Mn.S_IXGRP|Mn.S_IXOTH;ye();oe();Je();Pt();Vt();import{createReadStream as Li,createWriteStream as Ao,mkdtempSync as Lo,rmSync as Ti,statSync as Gt}from"node:fs";import{pipeline as To}from"node:stream/promises";import{spawn as Mo}from"node:child_process";import*as We from"node:path";import{tmpdir as Ro}from"node:os";function No(){return{entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0}}function Oo(e){let t=Buffer.allocUnsafe(8+e.byteLength);return t.writeUInt32LE(407710288,0),t.writeUInt32LE(e.byteLength,4),Buffer.from(e).copy(t,8),t}function rt(e){return Oo(Buffer.from(JSON.stringify(e),"utf8"))}var Kt=new Uint8Array([81,42,77,24,0,0,0,0]);function Hn(e){return e.byteLength>=4&&e[0]===80&&e[1]===42&&e[2]===77&&e[3]===24}function Ri(e){return Hn(e)||e.byteLength>=4&&e[0]===81&&e[1]===42&&e[2]===77&&e[3]===24}async function Mi(e,t){async function*n(){yield*e}let r=[];for await(let i of Ie(n(),t))r.push(Buffer.from(i));return Buffer.concat(r)}function Fo(e,t){let n=nt(t.root,e.workspace);return{name:n.endsWith("/")?n:`${n}/`,mode:t.rootStat.mode&4095,uid:t.rootStat.uid,gid:t.rootStat.gid,size:0,mtime:Te(t.rootStat),type:"dir",linkname:"",uname:"",gname:"",devmajor:0,devminor:0}}function Po(e){let t=je(e,{paxPrefix:We.basename(e.name)||"entry"});return[...t.preamble,t.header]}function Ni(e,t,n){if(t==="gzip")return;let r=n===void 0?vt(e):n;if(!r)return;return Bo(e,r)}async function*Bo(e,t){let n=Fo(e,t),r=Lo(We.join(Ro(),"fast-cache-frame-")),i=process.env.FAST_CACHE_FRAGMENT_SCRIPT||"",s=i?[i,"--write-fragment"]:["--write-fragment"],a=t.groups.map((R,H)=>({index:H,group:R,output:We.join(r,`${H}.zst`),sidecar:We.join(r,`${H}.json`),stderr:[],settledBytes:0,readBytes:0,removed:!1,started:!1})),o=No(),c=[],l=0,d=0,h=0,p=4194304,u=0,y=0,b=0,w=0,m=0,g=0,A=0,x=0,N=0,O=[];function T(){if(!ae())return;let R=0;for(let H of a){if(H.removed)continue;try{R+=Gt(H.output).size}catch{}}if(w++,R<=b)return;b=R;try{let H=process.memoryUsage();m=H.heapUsed,g=H.arrayBuffers,A=H.external,x=H.rss}catch{}}let G=Math.max(1,Math.min(a.length,parseInt(process.env.FAST_CACHE_FRAGMENT_CONCURRENCY??"0",10)||a.length)),z=0,V=0,D=0,K=!1;function Y(){while(!K&&D<a.length&&z<G){let R=a[D++];if(R.started=!0,z++,z>V)V=z;let H=Mo(process.execPath,[...s,R.output,e.workspace,...R.group],{env:{...process.env,FAST_CACHE_FRAGMENT_COMPRESSION:"zstd",FAST_CACHE_ZSTD_WORKERS:"0",FAST_CACHE_DEFERRED_HARDLINKS:R.sidecar},stdio:["ignore","ignore","pipe"]});R.child=H,H.stderr?.on("data",(I)=>R.stderr.push(I));let re=new Promise((I,Z)=>{H.on("error",Z),H.on("exit",(M)=>I(M??1))});R.exited=re,re.then((I)=>{if(z--,I!==0)K=!0;else{try{R.settledBytes=Gt(R.output).size}catch{R.settledBytes=0}if(u+=R.settledBytes,O.push(R.settledBytes),d+=R.settledBytes,d>h)h=d;T()}Y()}).catch(()=>{z--,K=!0,Y()})}}Y();try{yield rt({t:"FCA",v:1});let H=await Mi(Po(n),"zstd-without-long");yield rt({t:"f",k:"root",n:H.byteLength}),yield H;for(let M of a){Y();let v=M.exited;if(!v)throw Error(`Save fragment ${M.index} was never started`);let L=await v;if(L!==0)throw Error(`Save fragment failed (${L}): ${Buffer.concat(M.stderr).toString("utf8").slice(-2e3)}`);let W=zn(M.sidecar);$t(o,W.stats),l+=(W.cpuUserMs??0)+(W.cpuSystemMs??0);for(let C of W.linkedPaths)c.push(C);d-=M.settledBytes,M.settledBytes=0;let k=Gt(M.output).size;yield rt({t:"f",k:"fragment",n:k}),T();let S=Li(M.output),_=0;for await(let C of S){if(y+=C.byteLength,M.readBytes+=C.byteLength,C.byteLength>N)N=C.byteLength;if(_+=C.byteLength,_>=p)_=0,T();yield C}M.removed=!0,Ti(M.output,{force:!0}),T()}if(c.length){let M=Wn(e,c,o),v=We.join(r,"linked.zst");await To(Ie(M,"zstd-without-long"),Ao(v)),yield rt({t:"f",k:"links",n:Gt(v).size}),yield*Li(v)}let I=await Mi([Ze],"zstd-without-long");yield rt({t:"f",k:"tail",n:I.byteLength}),yield I,o.entries++,o.directories+=1,ie("archive.uncompressed",o.uncompressedBytes),e.onFileBytes?.(o.uncompressedBytes),yield rt({t:"end"}),f("parallelFragments",t.groups.length),f("frameEstimatedBytes",t.estimatedBytes),f("frameConcurrencyLimit",G),f("frameConcurrencyMax",V),f("deferredHardlinks",o.hardlinks),f("framedArchive",!0),f("frameWorkerCpuMs",l),f("frameOrderWaitMaxBytes",h),f("frameSpoolWrittenBytes",u),f("frameSpoolReadBytes",y),f("frameSpoolMaxBytes",b),f("frameSpoolSamples",w),f("frameSpoolMaxHeapUsedBytes",m),f("frameSpoolMaxArrayBuffersBytes",g),f("frameSpoolMaxExternalBytes",A),f("frameSpoolMaxRssBytes",x),f("frameSpoolMaxReadChunkBytes",N),f("frameSpoolFragmentBytes",O),e.onStats?.(o)}finally{for(let R of a)if(R.child&&R.child.exitCode===null)R.child.kill("SIGKILL");Ti(r,{recursive:!0,force:!0})}}oe();Je();class Oi{buffer=Buffer.alloc(0);iterator;constructor(e,t){this.iterator=async function*(){if(e.byteLength>0)yield e;yield*t}()[Symbol.asyncIterator]()}async read(e){while(this.buffer.byteLength<e){let n=await this.iterator.next();if(n.done)throw Error(`Framed archive ended ${e-this.buffer.byteLength} bytes early`);this.buffer=Buffer.concat([this.buffer,Buffer.from(n.value)])}let t=this.buffer.subarray(0,e);return this.buffer=this.buffer.subarray(e),t}async*take(e){let t=e;while(t>0){if(this.buffer.byteLength===0){let r=await this.iterator.next();if(r.done)throw Error(`Framed archive ended ${t} bytes early`);this.buffer=Buffer.from(r.value)}let n=Math.min(t,this.buffer.byteLength);yield this.buffer.subarray(0,n),this.buffer=this.buffer.subarray(n),t-=n}}async drain(){this.buffer=Buffer.alloc(0);while(!(await this.iterator.next()).done);}}async function Do(e){let t=await e.read(8),n=t.readUInt32LE(0);if(n<407710288||n>407710303)throw Error(`Expected a skippable frame, got magic 0x${n.toString(16)}`);let r=t.readUInt32LE(4);if(r>16777216)throw Error(`Framed archive metadata is too large: ${r} bytes`);let i=await e.read(r);return JSON.parse(i.toString("utf8"))}async function Io(e,t){let n=Nt("zstd");if(!n)throw Error("Frame is not zstd compressed");let r=(async()=>{for await(let i of n)ie("decompressed",i.byteLength),await t.write(i)})();r.catch((i)=>n.destroy(i));try{for await(let i of e)if(!n.write(i))await qe(n);n.end(),await r}catch(i){throw n.destroy(i),await r.catch(()=>{return}),i}}async function Fi(e,t,n){let r=new Oi(e,t);while(!0){let i=await Do(r);if(i.t==="f"){if(typeof i.n!=="number"||i.n<0)throw Error("Framed archive has an invalid frame length");await Io(r.take(i.n),n);continue}if(i.t==="FCA")continue;await r.drain();return}}ye();import{createHash as Uo}from"node:crypto";import{accessSync as Wo,constants as zo,statSync as Ho}from"node:fs";import*as Pi from"node:path";function $o(e){let t=globalThis.Bun?.CryptoHasher;if(t)try{return new t("sha256").update(e).digest("hex")}catch{}return Uo("sha256").update(e).digest("hex")}function it(e,t,n=!1,r=process.platform){let i=e.slice();if(t)i.push(t);if(r==="win32"&&!n)i.push("windows-only");return i.push(Sr),$o(i.join("|"))}function Vo(e){let t=process.env.PATH??"",n=process.platform==="win32"?";":":",r=process.platform==="win32"?(process.env.PATHEXT??".EXE;.CMD;.BAT;.COM").split(";"):[""];for(let i of t.split(n)){if(!i)continue;for(let s of r){let a=Pi.join(i,`${e}${s}`);try{if(!Ho(a).isFile())continue;if(process.platform!=="win32")Wo(a,zo.X_OK);return a}catch{}}}return}function Yt(){let e=(process.env.FAST_CACHE_COMPRESSION??"").trim().toLowerCase();if(e==="gzip")return"gzip";if(e==="zstd"||e==="zstd-without-long")return"zstd-without-long";let t=globalThis.Bun?.which;if(typeof t==="function")try{if(t("zstd"))return"zstd-without-long";return"gzip"}catch{}return Vo("zstd")?"zstd-without-long":"gzip"}ye();we();xe();xe();ye();we();oe();oe();import*as Jt from"node:https";import*as Ui from"node:tls";var Go=[8,0,3,6,19,31,12,4,11,14,5,32,2,10,7,13,15,30,1,18,9,16,17],$n=Go.map((e)=>`productionresultssa${e}.blob.core.windows.net`),Bi=0,Ko=50,Yo=120,qo=3e3,Jo=3e4;function Di(){let e=process.env.FAST_CACHE_PRECONNECT_COUNT,t=e===void 0?Bi:Number(e);if(!Number.isFinite(t))return $n.slice(0,Bi);return $n.slice(0,Math.max(0,Math.min($n.length,Math.floor(t))))}function Wi(){let e=Number(process.env.FAST_CACHE_PRECONNECT_WAIT_MS);return Number.isFinite(e)&&e>=0?e:Yo}var Ce=!1,Vn=0,st=0,ke,Fe,at,qt=[],Et=0,Ii=0;function Xo(){if(process.platform==="win32")return!0;if(process.env.FAST_CACHE_PRECONNECT==="0")return!0;for(let e of["HTTPS_PROXY","https_proxy","HTTP_PROXY","http_proxy","ALL_PROXY","all_proxy"])if(process.env[e])return!0;if(typeof Bun>"u"||typeof Bun.connect!=="function")return!0;return!1}function jo(){let e=Number(process.env.FAST_CACHE_PRECONNECT_THRESHOLD_MS);return Number.isFinite(e)&&e>=0?e:Ko}function Zo(e,t){let n=performance.now();return new Promise((r,i)=>{let s=!1,a=setTimeout(()=>{if(s)return;s=!0,i(Error("TCP probe timed out"))},3e3);a.unref?.();let o=Bun.connect;o({hostname:e,port:t,socket:{open(c){if(s)return;s=!0,clearTimeout(a);let l=performance.now()-n;try{if(typeof c.end==="function")c.end();else c.terminate?.()}catch{}r(l)},data(){},close(){},error(){}}}).catch((c)=>{if(s)return;s=!0,clearTimeout(a),i(c)})})}function St(e){if(e.timer)clearTimeout(e.timer),e.timer=void 0;try{e.socket.destroy()}catch{}}function Gn(){if(at)clearTimeout(at),at=void 0;qt=[]}function Qo(e,t,n){let r=Ui.connect({host:e,port:443,servername:e,rejectUnauthorized:!0,ALPNProtocols:["http/1.1"]}),i={host:e,socket:r,ready:Promise.resolve()};i.ready=new Promise((s,a)=>{i.timer=setTimeout(()=>{if(i.readyMs!==void 0||i.error)return;i.error="preconnect timed out",St(i),a(Error(i.error))},qo),i.timer.unref?.(),r.once("secureConnect",()=>{if(i.error)return;if(i.timer)clearTimeout(i.timer),i.timer=void 0;i.readyMs=performance.now()-n,s()}),r.once("error",(o)=>{if(i.error)return;if(i.timer)clearTimeout(i.timer),i.timer=void 0;i.error=String(o),a(o)})}),i.ready.catch(()=>{return}),r.on("error",()=>{return}),t.set(e,i),Et++,f("uploadPreconnectLaunched",Et)}function ec(e){let t=new Map,n=performance.now();Ii=e.length,Et=0,qt=e.slice(),f("uploadPreconnectPlanned",Ii),f("uploadPreconnectLaunched",0);let r=Number(process.env.FAST_CACHE_PRECONNECT_BATCH),i=Number.isFinite(r)&&r>=1?Math.floor(r):4,s=Number(process.env.FAST_CACHE_PRECONNECT_STAGGER_MS),a=Number.isFinite(s)&&s>=0?Math.floor(s):10,o=()=>{at=void 0;let c=qt.splice(0,i);for(let l of c)Qo(l,t,n);if(qt.length>0)at=setTimeout(o,a),at.unref?.()};return o(),t}function zi(){if(Ce||Xo())return;if(!process.env.ACTIONS_CACHE_SERVICE_V2)return;if(Di().length===0)return;let e=process.env.ACTIONS_RESULTS_URL;if(!e)return;let t;try{t=new URL(e)}catch{return}if(t.protocol!=="https:"||t.port)return;Ce=!0,Vn=performance.now();let n=++st,r=jo(),i=!1,s=!1,a=()=>{if(i)return;i=!0;let d=Di();if(f("uploadPreconnectCandidateDelayMs",Math.round((performance.now()-Vn)*10)/10),d.length===0){f("uploadPreconnectCandidates",0),f("uploadPreconnectPlanned",0),Ce=!1;return}ke=ec(d),f("uploadPreconnectCandidates",ke.size)},o=!1,c=()=>{if(n!==st||!Ce||s)return;if(!o){o=!0,setTimeout(c,0).unref?.();return}a()},l=setTimeout(c,r);l.unref?.(),Zo(t.hostname,443).then((d)=>{if(s=!0,clearTimeout(l),n!==st||!Ce)return;if(f("uploadPreconnectProbeMs",Math.round(d*10)/10),d>r)a();else{if(ke){Gn();for(let h of ke.values())St(h);ke=void 0}Ce=!1}},()=>{if(s=!0,clearTimeout(l),n!==st)return;if(!ke)Ce=!1})}function Hi(e){if(Fe)Fe.release();Gn();let t=ke;if(ke=void 0,st++,!t){Ce=!1;return}let n=e.toLowerCase(),r=t.get(n);f("uploadPreconnectHost",n),f("uploadPreconnectCandidates",Et),f("uploadPreconnectLaunchedAtClaim",Et),f("uploadPreconnectClaimed",r!==void 0),f("uploadPreconnectClaimMs",Math.round((performance.now()-Vn)*10)/10),f("uploadPreconnectReadyMs",r?.readyMs===void 0?null:Math.round(r.readyMs*10)/10);for(let a of t.values())if(a!==r)St(a);if(Ce=!1,!r)return;let i=!1,s={host:n,socket:r.socket,ready:r.ready,isReady:()=>r.readyMs!==void 0&&!r.error,isUsable:()=>!r.error&&!r.socket.destroyed,release:()=>{if(i)return;if(i=!0,St(r),Fe===s)Fe=void 0}};return Fe=s,s}function $i(){if(st++,Ce=!1,Gn(),ke){for(let e of ke.values())St(e);ke=void 0}if(Fe)Fe.release(),Fe=void 0}class Vi extends Jt.Agent{socket;constructor(e){super({keepAlive:!1,maxSockets:1}),this.socket=e}createConnection(e,t){let n=this.socket;if(this.socket=void 0,n)return n;return super.createConnection(e,t)}}function Gi(e,t,n,r,i){let s=new URL(e);if(s.protocol!=="https:")return Promise.reject(Error("preconnected upload requires https"));let a=Number(process.env.FAST_CACHE_SOCKET_TIMEOUT_MS),o=Number.isFinite(a)&&a>0?a:Jo,c=new Vi(r.socket),l=Buffer.isBuffer(t)?t:Buffer.from(t.buffer,t.byteOffset,t.byteLength);return new Promise((d,h)=>{let p=!1,u=(w,m)=>{if(p)return;if(p=!0,i?.removeEventListener("abort",b),w)h(w);else d(m)},y=Jt.request({protocol:"https:",hostname:s.hostname,port:s.port||443,path:`${s.pathname}${s.search}`,method:"PUT",agent:c,signal:i,headers:{...n,"Content-Length":String(l.byteLength)}},(w)=>{let m=[],g=0;w.on("data",(A)=>{if(g>=65536)return;let x=Buffer.from(A),N=Math.min(x.byteLength,65536-g);m.push(x.subarray(0,N)),g+=N}),w.on("error",(A)=>u(A)),w.on("aborted",()=>u(Error("upload response aborted"))),w.on("end",()=>{if(w.complete===!1){u(Error("upload response incomplete"));return}u(null,{status:w.statusCode??0,statusText:w.statusMessage??"",body:Buffer.concat(m).toString("utf8")})})});function b(){y.destroy(Error("upload aborted"))}if(i?.aborted)b();else i?.addEventListener("abort",b,{once:!0});y.setTimeout(o,()=>{y.destroy(Error("upload timed out"))}),y.on("error",(w)=>u(w)),y.end(l)}).finally(()=>{c.destroy(),r.release()})}function ct(e){return new Promise((t)=>setTimeout(t,e))}function Yi(e){if(process.platform==="win32"||process.env.FAST_CACHE_PRECONNECT==="0")return;let t=globalThis.fetch;if(!t||typeof t.preconnect!=="function")return;try{let n=t.preconnect(e);if(n&&typeof n.catch==="function")n.catch(()=>{return})}catch{}}function ot(e){return e===429||e===502||e===503||e===504||e>=500}var me={requests:0,retries:0,status429:0,status503:0};function Kn(e,t){if(me.requests++,e===429)me.status429++;if(e===503)me.status503++;if(t)me.retries++}function qi(e,t){return`${e.endsWith("/")?e:`${e}/`}${t}`}async function dt(e,t,n={}){let r=n.attempts??xr,i=n.delayMs??Ar,s;for(let a=1;a<=r;a++){let o=new Headers(t.headers);if(o.set("User-Agent",Ye),n.token)o.set("Authorization",`Bearer ${n.token}`);for(let[c,l]of Object.entries(n.headers??{}))o.set(c,l);try{let c=await fetch(e,{...t,headers:o,signal:n.signal});Kn(c.status,!c.ok&&a<r&&ot(c.status));let l=await c.text(),d;try{d=l?JSON.parse(l):{}}catch{d={}}if(c.ok)return{status:c.status,headers:c.headers,body:d,text:l};let h=d.message??d.msg??l??`Cache service responded with ${c.status}`;if(a<r&&ot(c.status)){te(`HTTP ${c.status} from ${e}; retrying in ${i} ms`),await ct(i),s=new j(h,c.status);continue}throw new j(h,c.status)}catch(c){if(c instanceof j&&!ot(c.statusCode??0))throw c;if(s=c,a<r){te(`Request to ${e} failed: ${c.message}; retrying`),await ct(i);continue}throw c}}throw s instanceof Error?s:Error(String(s))}function tc(e,t,n,r){return{async*[Symbol.asyncIterator](){let i=!1;try{while(!0){let s,a=new Promise((l,d)=>{s=setTimeout(()=>{n.abort(),d(Error(`Download made no progress for ${t} ms`))},t)}),o;try{o=await Promise.race([e.next(),a])}finally{if(s)clearTimeout(s)}if(o.done){i=!0;return}let c=o.value instanceof Uint8Array?o.value:new Uint8Array(o.value);if(c.byteLength===0)continue;r(c),yield c}}finally{if(!i){n.abort();try{await e.return?.()}catch{}}}}}}async function Ct(e,t,n,r={}){let i=t.headers.get("content-length"),s=i?parseInt(i,10):void 0,a=t.body;if(!a)throw new j("Download response has no body",t.status);let o=a[Symbol.asyncIterator](),c=r.idleTimeoutMs??3e4,l=r.onChunk??(()=>{return}),d=0,h=new Uint8Array(0);while(h.byteLength<4){let u,y=new Promise((m,g)=>{u=setTimeout(()=>{n.abort(),g(Error(`Download made no progress for ${c} ms`))},c)}),b;try{b=await Promise.race([o.next(),y])}finally{if(u)clearTimeout(u)}if(b.done)break;let w=b.value instanceof Uint8Array?b.value:new Uint8Array(b.value);if(w.byteLength===0)continue;d+=w.byteLength,l(w),h=h.byteLength?Buffer.concat([h,w]):w}let p=tc(o,c,n,(u)=>{d+=u.byteLength,l(u)});if(h.byteLength>0)ge("downloadFirstChunk");return{status:t.status,contentLength:s,first:h,rest:p,bytesRead:()=>d,url:e}}async function Xt(e,t={}){let n=new AbortController,r=()=>n.abort();t.signal?.addEventListener("abort",r,{once:!0});let i=new Headers(t.headers);i.set("User-Agent",Ye);let s;ge("downloadRequestStart");try{s=await fetch(e,{method:"GET",headers:i,redirect:"follow",signal:n.signal})}catch(a){throw t.signal?.removeEventListener("abort",r),a}if(ge("downloadResponseHeaders"),!s.ok){let a=await s.text().catch(()=>"");throw t.signal?.removeEventListener("abort",r),new j(a||`Download failed with ${s.status}`,s.status)}return Ct(e,s,n,{idleTimeoutMs:t.idleTimeoutMs,onChunk:(a)=>ie("download",a.byteLength)})}function nc(e){let t=0;for(let n of e)t+=n.byteLength;return t}function rc(e,t){let n=e.slice(),r=0;return new ReadableStream({pull(i){while(r<n.length){let s=n[r++];if(s.byteLength>0){i.enqueue(s);return}}if(t)t.settled=!0;i.close()},cancel(){if(t)t.settled=!0}})}function Ji(e,t,n){if(t===0){if(n)n.settled=!0;return{body:new Uint8Array(0)}}return{body:rc(e,n),duplex:"half"}}class Xi{blockSize;capacity;free=[];allocated=0;constructor(e,t){this.blockSize=e;this.capacity=t}acquire(){let e=this.free.pop();if(e)return e;if(this.allocated>=this.capacity)throw Error(`Upload buffer pool exhausted (${this.capacity} blocks of ${this.blockSize} bytes)`);return this.allocated++,Buffer.allocUnsafe(this.blockSize)}release(e){this.free.push(e)}stats(){return{capacity:this.capacity,allocated:this.allocated,free:this.free.length}}}class Yn{blockSize;parts=[];used=0;pooled;mode;pool;copiedBytes=0;ownedBytes=0;compactedBytes=0;quarantined=0;constructor(e,t){this.blockSize=e;this.pool=new Xi(e,t+1)}get pending(){return this.used}append(e,t,n,r){if(this.used===0&&this.mode===void 0)this.mode=r?"owned":"pooled";let i=e.subarray(t,t+n);if(this.mode==="owned"){if(r)if(e.buffer.byteLength>n*2)i=Buffer.from(i),this.compactedBytes+=n;else this.ownedBytes+=n;else i=Buffer.from(i),this.copiedBytes+=n;this.parts.push(i)}else{let s=this.pooled;if(!s)s=this.pool.acquire(),this.pooled=s;s.set(i,this.used),this.copiedBytes+=n}this.used+=n}take(){if(this.used===0)return;if(this.pooled)this.parts.push(this.pooled.subarray(0,this.used));let e={parts:this.parts,size:this.used,pooled:this.pooled};return this.parts=[],this.used=0,this.pooled=void 0,e}release(e,t=!0){if(e.parts.length=0,e.pooled){if(t)this.pool.release(e.pooled);else this.quarantined++;e.pooled=void 0}}stats(){let e=this.pool.stats();return{uploadBufferPoolCapacity:e.capacity,uploadBufferPoolAllocated:e.allocated,uploadBufferPoolQuarantined:this.quarantined,uploadSinkCopiedBytes:this.copiedBytes,uploadSinkOwnedBytes:this.ownedBytes,uploadSinkCompactedBytes:this.compactedBytes}}}function ic(e){let t=e.status===429||e.status===502||e.status===503||e.status===504||e.status>=500;if(Kn(e.status,t),e.status<200||e.status>=300)throw new j(e.body||`Upload failed with ${e.status}`,e.status)}function sc(e,t,n){if(e.isReady())return Promise.resolve(e.isUsable());if(!e.isUsable()||t<=0||n?.aborted)return Promise.resolve(!1);return new Promise((r)=>{let i=!1,s=(c)=>{if(i)return;i=!0,clearTimeout(o),n?.removeEventListener("abort",a),r(c)},a=()=>s(!1),o=setTimeout(()=>s(!1),t);o.unref?.(),n?.addEventListener("abort",a,{once:!0}),e.ready.then(()=>s(e.isUsable()),()=>s(!1))})}async function ac(e,t,n,r,i){let s=()=>{ie("upload",t.byteLength),r.onUploaded?.(t.byteLength)};if(!i.isUsable()){f("uploadPreconnectUsed","unusable"),i.release(),await ze(e,t,n,r);return}if(r.signal?.aborted){i.release(),await ze(e,t,n,r);return}let a=i.isReady(),o=performance.now(),c=await sc(i,Wi(),r.signal);if(f("uploadPreconnectWaitMs",Math.round((performance.now()-o)*10)/10),!c){f("uploadPreconnectUsed","timeout"),i.release(),await ze(e,t,n,r);return}try{let l=await Gi(e,t,n,i,r.signal);ic(l),f("uploadPreconnectUsed",a?"ready":"waited"),s();return}catch(l){if(f("uploadPreconnectUsed","failed"),i.release(),r.signal?.aborted)throw l}await ze(e,t,n,r)}async function ze(e,t,n,r,i){let s=Array.isArray(t)?t:void 0,a=s?nc(s):t.byteLength,o=4,c;for(let l=1;l<=4;l++){let d=s&&a>0?{settled:!1}:void 0;try{let h={method:"PUT",headers:{...n,"Content-Length":String(a)},signal:r.signal};if(s){let y=Ji(s,a,d);if(h.body=y.body,y.duplex)h.duplex=y.duplex}else h.body=t;let p;try{p=await fetch(e,h)}finally{if(d&&!d.settled&&i)i.settled=!1}if(Kn(p.status,!p.ok&&l<4&&ot(p.status)),p.ok){ie("upload",a),r.onUploaded?.(a),await p.arrayBuffer().catch(()=>{return});return}let u=await p.text().catch(()=>"");if(l<4&&ot(p.status)){await ct(250*l),c=new j(u||`Upload failed with ${p.status}`,p.status);continue}throw new j(u||`Upload failed with ${p.status}`,p.status)}catch(h){if(c=h,r.signal?.aborted)throw h;if(l<4){await ct(250*l);continue}throw h}}throw c instanceof Error?c:Error(String(c))}function oc(e){return Buffer.from(e.toString(16).padStart(16,"0"),"ascii").toString("base64")}function Ki(e,t){let n=new URL(e);for(let[r,i]of Object.entries(t))n.searchParams.set(r,i);return n.toString()}class qn{url;blockSize;concurrency;signal;startedAt;builder;index=0;ids=[];inflight=new Set;startedBlocks=!1;totalSize=0;uploadRequestMs=0;firstUploadAt;failure;preconnected;constructor(e,t={}){this.url=e,this.blockSize=Math.max(4194304,t.blockSize??33554432),this.concurrency=Math.max(1,t.concurrency??6),this.signal=t.signal,this.startedAt=t.startedAt,this.builder=new Yn(this.blockSize,this.concurrency);try{let n=new URL(e);if(f("uploadHost",n.hostname),n.protocol==="https:")this.preconnected=Hi(n.hostname)}catch{}if(!this.preconnected)Yi(this.url)}async write(e,t={}){this.totalSize+=e.byteLength;let n=t.owned===!0,r=0;while(r<e.byteLength){let i=Math.min(e.byteLength-r,this.blockSize-this.builder.pending);if(this.builder.append(e,r,i,n),r+=i,this.builder.pending===this.blockSize)await this.flushBlock()}}async flushBlock(){let e=this.builder.take();if(!e)return;if(this.preconnected)this.preconnected.release(),this.preconnected=void 0;this.startedBlocks=!0;let t=this.index++,n=oc(t);this.ids.push(n);let r=Ki(this.url,{comp:"block",blockid:n});if(this.firstUploadAt===void 0)this.firstUploadAt=performance.now();let i=performance.now(),s={settled:!0},a;if(a=ze(r,e.parts,{"x-ms-blob-type":"BlockBlob","x-ms-version":"2023-11-03","Content-Type":"application/octet-stream"},{signal:this.signal},s).then(()=>{this.builder.release(e,s.settled)},(o)=>{throw this.builder.release(e,!1),this.failure??=o,o}).finally(()=>{this.uploadRequestMs+=performance.now()-i,this.inflight.delete(a)}),a.catch(()=>{return}),this.inflight.add(a),this.inflight.size>=this.concurrency)await Promise.race(this.inflight)}async finish(){if(!this.startedBlocks){let e=this.builder.take(),t=e?.parts??[];if(this.firstUploadAt===void 0)this.firstUploadAt=performance.now();let n=performance.now(),r=Buffer.concat(t),i=this.preconnected;this.preconnected=void 0;let s={"x-ms-blob-type":"BlockBlob","x-ms-version":"2023-11-03","Content-Type":"application/octet-stream"};try{if(i)await ac(this.url,r,s,{signal:this.signal},i);else await ze(this.url,r,s,{signal:this.signal})}finally{if(i?.release(),e)this.builder.release(e,!0)}this.uploadRequestMs+=performance.now()-n}else{await this.flushBlock();while(this.inflight.size>0){let r=(await Promise.allSettled([...this.inflight])).find((i)=>i.status==="rejected");if(r)throw r.reason}if(this.failure!==void 0)throw this.failure;let e='<?xml version="1.0" encoding="utf-8"?><BlockList>'+this.ids.map((n)=>`<Latest>${n}</Latest>`).join("")+"</BlockList>",t=Ki(this.url,{comp:"blocklist"});await ze(t,Buffer.from(e,"utf8"),{"x-ms-version":"2023-11-03","Content-Type":"application/xml"},{signal:this.signal})}if(this.preconnected)this.preconnected.release(),this.preconnected=void 0;f("uploadRequestMs",this.uploadRequestMs),f("uploadBytes",this.totalSize),f("httpRequests",me.requests),f("httpRetries",me.retries),f("http429",me.status429),f("http503",me.status503);for(let[e,t]of Object.entries(this.builder.stats()))f(e,t);if(this.startedAt!==void 0&&this.firstUploadAt!==void 0)f("firstUploadMs",this.firstUploadAt-this.startedAt);return{size:this.totalSize}}}class Jn{url;chunkSize;concurrency;token;signal;builder;offset=0;inflight=new Set;totalSize=0;uploadRequestMs=0;failure;constructor(e,t={}){this.url=e,this.chunkSize=Math.max(1,t.uploadChunkSize??t.blockSize??33554432),this.concurrency=Math.max(1,t.concurrency??4),this.token=t.token,this.signal=t.signal,this.builder=new Yn(this.chunkSize,this.concurrency),Yi(this.url)}async write(e,t={}){this.totalSize+=e.byteLength;let n=t.owned===!0,r=0;while(r<e.byteLength){let i=Math.min(e.byteLength-r,this.chunkSize-this.builder.pending);if(this.builder.append(e,r,i,n),r+=i,this.builder.pending===this.chunkSize)await this.flush()}}async flush(){let e=this.builder.take();if(!e)return;let t=e.size,n=this.offset,r=n+t-1;this.offset+=t;let i={"Content-Type":"application/octet-stream","Content-Range":`bytes ${n}-${r}/*`,"Content-Length":String(t)};if(this.token)i.Authorization=`Bearer ${this.token}`;let s={settled:!0},a;if(a=(async()=>{let o=performance.now(),c;for(let l=1;l<=3;l++){let d={settled:!1},h=Ji(e.parts,t,d),p={method:"PATCH",headers:{...i,"User-Agent":Ye},body:h.body,signal:this.signal};if(h.duplex)p.duplex=h.duplex;let u;try{u=await fetch(this.url,p)}catch(b){if(!d.settled)s.settled=!1;if(c=b,this.signal?.aborted)throw b;if(l===3)throw b;await ct(250*l);continue}if(!d.settled)s.settled=!1;if(u.ok){ie("upload",t),await u.arrayBuffer().catch(()=>{return}),this.uploadRequestMs+=performance.now()-o;return}let y=await u.text().catch(()=>"");if(c=new j(y||`Cache service responded with ${u.status} during upload chunk`,u.status),this.signal?.aborted)throw c;if(!ot(u.status)||l===3)throw c;await ct(250*l)}throw c instanceof Error?c:Error(String(c))})().then(()=>{this.builder.release(e,s.settled)},(o)=>{throw this.builder.release(e,!1),this.failure??=o,o}).finally(()=>{this.inflight.delete(a)}),a.catch(()=>{return}),this.inflight.add(a),this.inflight.size>=this.concurrency)await Promise.race(this.inflight)}async finish(){await this.flush();while(this.inflight.size>0){let t=(await Promise.allSettled([...this.inflight])).find((n)=>n.status==="rejected");if(t)throw t.reason}if(this.failure!==void 0)throw this.failure;f("uploadRequestMs",this.uploadRequestMs),f("uploadBytes",this.totalSize),f("httpRequests",me.requests),f("httpRetries",me.retries),f("http429",me.status429),f("http503",me.status503);for(let[e,t]of Object.entries(this.builder.stats()))f(e,t);return{size:this.totalSize}}}function jt(e){let t=Tt();if(!t)throw Error("Cache Service Url not found, unable to restore cache.");return qi(t,`_apis/artifactcache/${e}`)}var Xn="application/json;api-version=6.0-preview.1",ji={version:"v1",async getCacheEntry(e,t,n,r,i){let s=[e,...t],a=it(n,r,i),o=`cache?keys=${encodeURIComponent(s.join(","))}&version=${a}`,c=await dt(jt(o),{method:"GET"},{token:Ne(),headers:{Accept:Xn},attempts:2});if(c.status===204)return null;let l=c.body.archiveLocation;if(!l){let d=`Cache service responded with ${c.status}`;if(c.status===403&&c.text.includes("cache read denied:"))throw new j(c.text,c.status);throw Error(d)}return ut(l),{cacheKey:c.body.cacheKey??"",archiveLocation:l,version:a}}};async function Zi(e,t,n,r,i){let s=it(t,n,r),a={key:e,version:s};if(i!==void 0)a.cacheSize=i;let o;try{o=await dt(jt("caches"),{method:"POST",headers:{"Content-Type":"application/json",Accept:Xn},body:JSON.stringify(a)},{token:Ne(),attempts:2})}catch(c){if(c instanceof j&&c.message.includes(Tr))throw new Oe(`Unable to reserve cache with key ${e}. More details: ${c.message}`);if(c instanceof j&&c.statusCode===400)throw new le(c.message);if(c instanceof j&&c.statusCode!==void 0)throw new le(`Unable to reserve cache with key ${e}, another job may be creating this cache.`);throw c}if(!o.body.cacheId)throw new le(`Unable to reserve cache with key ${e}, another job may be creating this cache. More details: ${o.body.message??""}`);return{cacheId:o.body.cacheId,version:s}}async function Qi(e,t){let n=await dt(jt(`caches/${e}`),{method:"POST",headers:{"Content-Type":"application/json",Accept:Xn},body:JSON.stringify({size:t})},{token:Ne(),attempts:2});if(n.status<200||n.status>=300)throw Error(`Cache service responded with ${n.status} during commit cache.`)}function es(e){return jt(`caches/${e}`)}ye();we();xe();function cc(e){let t=Tt();if(!t)throw Error("Cache Service Url not found, unable to restore cache.");return new URL(`/twirp/${_r}/${e}`,t).href}async function jn(e,t){return(await dt(cc(e),{method:"POST",headers:{"Content-Type":"application/json",Accept:"application/json"},body:JSON.stringify(t)},{token:Ne(),attempts:5,delayMs:3e3})).body}var ts={version:"v2",async getCacheEntry(e,t,n,r,i){let s=it(n,r,i),a={key:e,version:s};if(t.length>0)a.restore_keys=t;let o;try{o=await jn("GetCacheEntryDownloadURL",a)}catch(c){if(c instanceof j&&c.statusCode===403&&c.message.includes("cache read denied:"))throw c;throw c}if(!o.ok)return te(`Cache not found for version ${s} of keys: ${[e,...t].join(", ")}`),null;if(!o.signed_download_url)throw Error("Cache not found.");return ut(o.signed_download_url),{cacheKey:o.matched_key||e,archiveLocation:o.signed_download_url,version:s}}};async function ns(e,t,n,r){let i=it(t,n,r),s;try{s=await jn("CreateCacheEntry",{key:e,version:i})}catch(a){let o=a.message??"";if(o.includes("cache write denied:"))throw new Oe(`Unable to reserve cache with key ${e}. More details: ${o}`);if(a instanceof j)throw new le(`Unable to reserve cache with key ${e}, another job may be creating this cache.`);throw new le(`Unable to reserve cache with key ${e}.`)}if(!s.ok){let a=s.message??"";if(a.startsWith("cache write denied:"))throw new Oe(`Unable to reserve cache with key ${e}. More details: ${a}`);if(a)ce(`Cache reservation failed: ${a}`);throw new le(`Unable to reserve cache with key ${e}, another job may be creating this cache.`)}if(!s.signed_upload_url)throw new le(`Unable to reserve cache with key ${e}.`);return ut(s.signed_upload_url),{uploadUrl:s.signed_upload_url,version:i}}async function rs(e,t,n){let r=await jn("FinalizeCacheEntryUpload",{key:e,version:t,size_bytes:String(n)});if(!r.ok){if(r.message)throw new mt(r.message);throw Error(`Unable to finalize cache with key ${e}, another job may be finalizing this cache.`)}let i=parseInt(r.entry_id??"0",10);return Number.isFinite(i)?i:0}ye();we();oe();var _t=1048576,dc=256*_t,as=32;function is(e){let t=e?/^bytes\s+(\d+)-(\d+)\/(\d+)$/.exec(e.trim()):null;if(!t)throw Error("Range response has a missing or malformed Content-Range header");let n=Number(t[1]),r=Number(t[2]),i=Number(t[3]);if(!Number.isSafeInteger(n)||!Number.isSafeInteger(r)||!Number.isSafeInteger(i))throw Error("Range response has a non-numeric Content-Range header");if(r<n||i<=r)throw Error(`Range response has an invalid Content-Range ${n}-${r}/${i}`);return{start:n,end:r,total:i}}function lc(e,t,n,r){if(r>50)return Math.min(t,e+1);if(n>100&&n>r*2)return Math.max(2,e-1);return e}function uc(e){let t=Number(process.env.FAST_CACHE_RANGE_BLOCK_BYTES);if(Number.isInteger(t)&&t>=65536&&t<=128*_t)return t;return e>=8?8*_t:4*_t}function fc(e){if(e===void 0)return 1;let t=Number(e);return Number.isInteger(t)&&t>=1&&t<=as?t:1}function os(e=process.env,t=process.platform,n=typeof Bun<"u"){if(!n)return 1;let r=e.FAST_CACHE_DOWNLOAD_CONCURRENCY;if(r!==void 0)return fc(r);if(Mt(e,t))return 16;if(wr(e,t))return 8;if(kr(e,t))return 8;return 1}function cs(e){try{let t=new URL(e);return t.protocol==="https:"&&t.hostname.endsWith(".blob.core.windows.net")}catch{return!1}}function ss(e,t,n,r,i,s){let a={Range:`bytes=${t}-${n}`,"Accept-Encoding":"identity","User-Agent":Ye};if(r)a["If-Match"]=r;let o=setTimeout(()=>i.abort(),s);return fetch(e,{method:"GET",headers:a,redirect:"follow",signal:i.signal}).finally(()=>clearTimeout(o))}async function ds(e,t={}){let n=t.idleTimeoutMs??3e4,r=Math.min(as,Math.max(1,Math.floor(t.concurrency??1))),i=Math.max(1,Math.floor(t.blockBytes??uc(r))),s=(()=>{let k=Number(process.env.FAST_CACHE_RANGE_WINDOW_BYTES);if(Number.isInteger(k)&&k>=i&&k<=1024*_t)return k;return Math.min(dc,Math.max(i,r*i))})(),a=new AbortController,o=()=>a.abort();t.signal?.throwIfAborted(),t.signal?.addEventListener("abort",o,{once:!0});let c=0,l=(k)=>{c+=k.byteLength,ie("download",k.byteLength)},d=async()=>(t.signal?.removeEventListener("abort",o),a.abort(),Xt(e,{idleTimeoutMs:n,signal:t.signal})),h=ae(),p=performance.now(),u=h?[]:null,y=(k,E)=>{if(!u)return;u[k]={index:k,...E}},b=()=>Math.round((performance.now()-p)*10)/10;ge("downloadRequestStart");let w=await ss(e,0,i-1,void 0,a,n);if(ge("downloadResponseHeaders"),u)y(0,{bytes:0,startMs:0,headersMs:b(),firstChunkMs:null,bodyDoneMs:null,yieldMs:null,consumerWaitMs:null});if(w.status===200)return Ct(e,w,a,{idleTimeoutMs:n,onChunk:l});if(w.status!==206)return d();let m;try{m=is(w.headers.get("content-range"))}catch(k){throw a.abort(),t.signal?.removeEventListener("abort",o),k}let g=m.total,A=Math.min(i,g)-1;if(m.start!==0||m.end!==A)throw a.abort(),t.signal?.removeEventListener("abort",o),Error(`Range response ${m.start}-${m.end} does not match 0-${A}/${g}`);let x=w.headers.get("content-length");if(x!==null&&Number(x)!==m.end-m.start+1)throw a.abort(),t.signal?.removeEventListener("abort",o),Error("Range response Content-Length does not match Content-Range");let N=w.headers.get("etag");if(!N||N.startsWith("W/"))return d();let O=Math.ceil(g/i),T=A+1,G=(()=>{let k=g-T;if(k<=0||O>=r)return i;let E=Math.ceil(k/r),S=65536;return Math.max(S,Math.min(i,Math.ceil(E/S)*S))})(),z=T>=g?0:Math.ceil((g-T)/G),V=Math.max(1,Math.min(r,z||1,Math.floor(s/G)||1)),D=new Map,K=1,Y,R=!1,H=(k)=>{if(Y!==void 0||R)return;let E=k===1?T:T+(k-1)*G,S=Math.min(E+G,g)-1,_=S-E+1;if(u)y(k,{bytes:_,startMs:b(),headersMs:null,bodyDoneMs:null,yieldMs:null,consumerWaitMs:null,consumerWaitStartMs:null});let C=(async()=>{let B=await ss(e,E,S,N,a,n);if(u&&u[k])u[k].headersMs=b();if(B.status===412)throw Error("ETag changed while downloading; range request rejected");if(B.status===200)throw Error("Server ignored the Range header on a subsequent request");if(B.status!==206)throw new j(`Range request failed with ${B.status}`,B.status);let X=is(B.headers.get("content-range"));if(X.start!==E||X.end!==S)throw Error(`Range response ${X.start}-${X.end} does not match requested ${E}-${S}`);if(X.total!==g)throw Error(`Range response total ${X.total} does not match ${g}`);if(B.headers.get("etag")!==N)throw Error("ETag changed while downloading");let pe=B.headers.get("content-length");if(pe!==null&&Number(pe)!==_)throw Error("Range response Content-Length does not match Content-Range");let Q=await Ct(e,B,a,{idleTimeoutMs:n}),fe=new Uint8Array(_),be=0,_e=(Pe)=>{if(be+Pe.byteLength>_)throw Error(`Range ${k} exceeded the expected ${_} bytes`);fe.set(Pe,be),be+=Pe.byteLength};if(Q.first.byteLength>0)_e(Q.first);for await(let Pe of Q.rest)_e(Pe);if(be!==_)throw Error(`Range ${k} ended after ${be} of ${_} bytes`);if(k===z)ge("downloadNetworkLastByte");if(u&&u[k])u[k].bodyDoneMs=b();return fe})();C.catch((B)=>{if(Y===void 0)Y=B;a.abort()}),D.set(k,C)},re=(k)=>{while(Y===void 0&&!R&&K<=z&&D.size<k)H(K++)},I;try{if(I=await Ct(e,w,a,{idleTimeoutMs:n,onChunk:l}),u&&u[0])u[0].firstChunkMs=b()}catch(k){throw a.abort(),t.signal?.removeEventListener("abort",o),Y??k}let Z=m.end-m.start+1;if(u&&u[0])u[0].bytes=Z;if(I.first.byteLength>Z)throw a.abort(),t.signal?.removeEventListener("abort",o),Error(`Initial range exceeded the expected ${Z} bytes`);let M=process.env.FAST_CACHE_ADAPTIVE_DOWNLOAD!=="0",v=V;re(v-1);let L=async function*(k,E,S){let _=0;for await(let C of k){if(_+=C.byteLength,_>E)throw Error(`${S} exceeded the expected ${E} bytes`);yield C}if(_!==E)throw Error(`${S} ended after ${_} of ${E} bytes`)},W={[Symbol.asyncIterator](){return async function*(){try{try{if(yield*L(I.rest,Z-I.first.byteLength,"Initial range"),u&&u[0])u[0].bodyDoneMs=b(),u[0].yieldMs=b(),u[0].consumerWaitMs=0}catch(E){throw Y??E}re(v);let k=performance.now();for(let E=1;E<=z;E++){let S=D.get(E);if(!S)throw Y??Error("Range request was not started");let _=performance.now();if(u&&u[E])u[E].consumerWaitStartMs=b();let C;try{C=await S}catch(pe){throw Y??pe}let B=performance.now()-_;if(u&&u[E])u[E].consumerWaitMs=Math.round(B*10)/10,u[E].yieldMs=b();let X=_-k;if(M)v=lc(v,V,X,B);D.delete(E),re(v),l(C),k=performance.now(),yield C}}finally{if(f("downloadWindowFinal",v),u)f("downloadRangeEvents",u),f("downloadRangeCount",u.length);if(R=!0,t.signal?.removeEventListener("abort",o),D.size)a.abort(),await Promise.allSettled(D.values()),D.clear()}}()}};return{status:206,contentLength:g,first:I.first,rest:W,bytesRead:()=>c,url:e,concurrency:V}}import{spawn as mc}from"node:child_process";import{lstatSync as pc,statSync as gc}from"node:fs";import*as Zt from"node:path";var ls=`#!/usr/bin/env python3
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
`;var yc=8,wc=4096,kc=117440512,bc=750,vc={PATH:"/usr/sbin:/usr/bin:/sbin:/bin",LC_ALL:"C"},Ec=(e,t,n)=>mc(e,t,n);function Sc(e){let t=e.trim();if(!/^\d+$/.test(t))return 0;let n=Number(t);return Number.isSafeInteger(n)&&n<=kc?n:0}function us(e,t={}){let n=t.env??process.env;if(n.FAST_CACHE_INODE_PREFETCH==="0"||n.GITHUB_ACTIONS!=="true"||n.RUNNER_ENVIRONMENT!=="github-hosted"||(t.platform??process.platform)!=="linux"||(t.arch??process.arch)!=="x64"||!(t.bun??typeof Bun<"u"))return;let r=new Set;for(let g of e){if(r.size>=yc)break;r.add(Zt.resolve(g))}if(r.size===0)return;let i,s,a,o,c,l="",d=0,h=!1,p=!1,u=t.rootDev,y=(g,A=!1)=>{if(p)return;if(p=!0,c!==void 0)clearTimeout(c);if(A){try{i?.kill("SIGTERM")}catch{}try{i?.unref?.()}catch{}i?.stdin?.destroy(),i?.stdout?.destroy()}a?.(g)},b=()=>{if(i)return;let g;try{g=(t.spawn??Ec)("/usr/bin/sudo",["-n","--","/usr/bin/python3","-I","-S","-c",ls],{cwd:"/",env:vc,shell:!1,stdio:["pipe","pipe","ignore"]})}catch{p=!0,s=Promise.resolve(0);return}i=g,s=new Promise((A)=>{a=A}),g.on("error",()=>y(0)),g.on("close",(A)=>y(A===0?Sc(l):0)),g.stdin?.on("error",()=>y(0,!0)),g.stdin?.on("drain",()=>{h=!1}),g.stdout?.on("error",()=>y(0,!0)),g.stdout?.on("data",(A)=>{if(l.length<32)l+=String(A)})};return{created:(g)=>{if(o||p||h||d>=wc)return;let A=g;if(!r.has(A)&&!r.has(Zt.dirname(A)))return;let x;try{x=pc(A),u??=gc("/").dev}catch{return}if(x.isSymbolicLink()||!x.isDirectory())return;if(x.dev!==u||!Number.isSafeInteger(x.ino)||x.ino<=0)return;if(b(),!i?.stdin)return;try{h=!i.stdin.write(`${x.ino}
`),d++}catch{y(0,!0)}},stop:()=>{if(o)return o;if(!i||!s)return o=Promise.resolve(0);try{i.stdin?.end()}catch{y(0,!0)}if(!p)c=setTimeout(()=>y(0,!0),t.timeoutMs??bc);return o=s}}}function Qn(e){e.release?.()}function Cc(e){if(!e||e.length===0)throw new de("Path Validation Error: At least one directory or file path is required")}function _c(e){if(e.length>512)throw new de(`Key Validation Error: ${e} cannot be larger than 512 characters.`);if(!/^[^,]*$/.test(e))throw new de(`Key Validation Error: ${e} cannot contain commas.`)}function hs(e,t){let n=Qt.resolve(t),r=e.filter((i)=>!/[*?[]/.test(i));return On(r,n).filter((i)=>i!==n&&i!==Qt.parse(i).root)}function xc(e,t,n=process.env,r=process.platform){if(r!=="linux")return[];let i=n.FAST_CACHE_NOATIME;if(!(i==="1"||i===void 0&&Mt(n,r)))return[];return hs(e,t)}var Ac=16777216,Lc=67108864,Tc=100;function Mc(e){return e.bun&&e.platform==="linux"&&e.arch==="x64"&&e.concurrency===8&&e.contentLength!==void 0&&e.contentLength>=Ac&&e.contentLength<=Lc&&e.format==="zstd"&&e.framed&&e.connectMs<=Tc}function Rc(e,t){let n={connectStart:t,waitMs:0,lastByteAt:performance.now()};return{rest:{[Symbol.asyncIterator](){let i=e[Symbol.asyncIterator]();return{async next(){let s=performance.now();try{let a=await i.next();if(a.done)n.eofAt=performance.now(),Ee("downloadEof");else n.lastByteAt=performance.now();return a}finally{n.waitMs+=performance.now()-s}},async return(s){if(i.return)return i.return(s);return{value:void 0,done:!0}},async throw(s){if(i.throw)return i.throw(s);throw s}}}},timing:n}}function Nc(e){let t=Kt.byteLength,n=e.contentLength===void 0?void 0:e.contentLength-t;if(e.first.byteLength>=t)return{...e,first:e.first.subarray(t),contentLength:n};let r=t-e.first.byteLength,i={[Symbol.asyncIterator](){return async function*(){for await(let s of e.rest){if(r>0){if(s.byteLength<=r){r-=s.byteLength,Qn(s);continue}let a=s.release,o=s.subarray(r);if(a)o.release=a;r=0,yield o;continue}yield s}}()}};return{...e,first:new Uint8Array(0),rest:i,contentLength:n}}function fs(e){if(f("bodyWaitMs",e.waitMs),e.lastByteAt!==void 0)f("bodyLastMs",e.lastByteAt-e.connectStart);if(e.eofAt!==void 0)f("finishAfterBodyMs",performance.now()-e.eofAt)}async function Oc(e,t){let n=performance.now(),r=0,i=e.first.byteLength;if(e.first.byteLength>0){let o=performance.now();await t.write(e.first),r+=performance.now()-o,Qn(e.first)}for await(let o of e.rest){i+=o.byteLength;let c=performance.now();await t.write(o),r+=performance.now()-c,Qn(o)}if(e.contentLength!==void 0&&i!==e.contentLength)throw Error(`Incomplete download. Expected ${e.contentLength} bytes, got ${i}`);let a=performance.now()-n;return ie("decompressed",i),{downloadMs:a,extractMs:r}}async function Fc(e,t,n,r,i=!1){let s=Nt(t,i);if(!s)return{...await Oc(e,n),decompressMs:0};let a=performance.now(),o=0,c=0,l=0,d=e.first.byteLength,h=(async()=>{for await(let u of s){l+=u.byteLength,ie("decompressed",u.byteLength);let y=performance.now();await n.write(u),c+=performance.now()-y}})();h.catch((u)=>s.destroy(u));try{let u=e.first;if(u.byteLength>0){let y=performance.now(),b=u.release;if(!(b?s.write(u,b):s.write(u)))await qe(s);o+=performance.now()-y}for await(let y of e.rest){r?.throwIfAborted(),d+=y.byteLength;let b=performance.now(),w=y.release;if(!(w?s.write(y,w):s.write(y)))await qe(s);o+=performance.now()-b}if(s.end(),await h,e.contentLength!==void 0&&d!==e.contentLength)throw Error(`Incomplete download. Expected ${e.contentLength} bytes, got ${d}`)}catch(u){throw s.destroy(u),await h.catch(()=>{return}),u}let p=performance.now()-a;return f("decompressedBytes",l),{downloadMs:p,extractMs:c,decompressMs:o}}function Zn(e){let t=e;if(t.name==="HttpError"&&typeof t.statusCode==="number"&&t.statusCode>=500)ft(`Failed to restore: ${t.message}`);else ce(`Failed to restore: ${t.message??String(e)}`)}async function ms(e,t,n=[],r={},i=!1){Ee("restoreCacheStart"),Cc(e);let s=Ke();if(!vr(s)){ee(`Cache restore skipped: the effective cache-mode '${s}' does not permit reads.`),te(`Skipped restore for paths [${e.join(", ")}] with primary key '${t}'.`);return}let a=[t,...n];if(a.length>10)throw new de("Key Validation Error: Keys are limited to a maximum of 10.");for(let g of a)_c(g);let o=Ge();te(`Cache service version: ${o}`);let c=Yt(),l=o==="v2"?ts:ji,d;Ee("lookupStart"),se("restore.lookup");try{d=await l.getCacheEntry(t,n,e,c,i)}catch(g){let A=g.message??"";if(A.includes(Lr)){Zn(new un(A));return}Zn(g);return}finally{ne("restore.lookup"),Ee("lookupEnd")}if(!d){te(`Cache not found for version of keys: ${a.join(", ")}`);return}try{f("downloadHost",new URL(d.archiveLocation).hostname)}catch{}if(o==="v2")if(d.cacheKey!==t)ee(`Cache hit for restore-key: ${d.cacheKey}`);else ee(`Cache hit for: ${d.cacheKey}`);if(r.lookupOnly)return ee("Lookup only - skipping download"),d.cacheKey;let h=et(),p=On(e,h),u=xc(e,h),y=16777216,b,w=new Tn({destination:h,allowedRoots:p,noatimeRoots:u,onDirectoryCreated:(g)=>b?.created(g),onFirstFileStart:()=>ge("firstFileStart"),onFirstFileOpen:()=>ge("firstFileOpen"),concurrency:parseInt(process.env.FAST_CACHE_EXTRACT_CONCURRENCY??"64",10),maxBufferedBytes:parseInt(process.env.FAST_CACHE_MAX_BUFFERED_BYTES??String(134217728),10),onWarning:(g)=>te(g)}),m;try{let g=performance.now();Ee("connectStart"),se("restore.connect");let A=parseInt(process.env.FAST_CACHE_SOCKET_TIMEOUT_MS??"30000",10),x=os();m=x>1&&cs(d.archiveLocation)?await ds(d.archiveLocation,{concurrency:x,idleTimeoutMs:A}):await Xt(d.archiveLocation,{idleTimeoutMs:A}),ne("restore.connect"),Ee("connectEnd");let O=performance.now()-g;f("downloadMode",m.concurrency!==void 0?"ranges":"single"),f("downloadConcurrency",m.concurrency??1);let T=ae()?Rc(m.rest,g):void 0,G=T?{...m,rest:T.rest}:m;if(f("downloadBytes",m.contentLength??0),m.contentLength!==void 0)ee(`Cache Size: ~${Math.round(m.contentLength/1048576)} MB (${m.contentLength} B)`);if(m.first.byteLength===0)throw Error("Downloaded cache archive is empty");if(process.env.FAST_CACHE_INODE_PREFETCH==="1"||m.contentLength===void 0||m.contentLength>=y)b=us(hs(e,h));let V=Or(m.first),D=Hn(m.first),K=Ri(m.first),Y=K&&!D?Nc(G):G;if(K&&process.env.FAST_CACHE_FAST_TAR!=="0")w.setFastTar(!0);w.setArchiveBytes(m.contentLength);let R=D&&typeof Bun>"u",H=!R&&Mc({bun:typeof Bun<"u",platform:process.platform,arch:process.arch,concurrency:m.concurrency,contentLength:m.contentLength,format:V,framed:D,connectMs:O});if(f("pipelinedZstd",H),R){Ee("extractStart"),se("restore.extract"),await Fi(G.first,G.rest,w);let Z=await w.finish();if(T)fs(T.timing);return ne("restore.extract",{meta:{format:V,framed:!0}}),f("entries",Z.entries),f("files",Z.files),f("directories",Z.directories),f("symlinks",Z.symlinks),f("hardlinks",Z.hardlinks),f("peakExtractBuffer",Z.maxBufferedBytes),f("inlineNativeFiles",Z.inlineNativeFiles),f("noatimeRoots",Z.noatimeRoots),ee("Cache restored successfully"),d.cacheKey}Ee("extractStart"),se("restore.extract");let re=await Fc(Y,V,w,void 0,H),I=await w.finish();if(T)fs(T.timing);if(ne("restore.extract",{meta:{format:V,downloadMs:re.downloadMs,decompressMs:re.decompressMs,extractorMs:re.extractMs}}),f("entries",I.entries),f("files",I.files),f("directories",I.directories),f("symlinks",I.symlinks),f("hardlinks",I.hardlinks),f("peakExtractBuffer",I.maxBufferedBytes),D)f("inlineNativeFiles",I.inlineNativeFiles);if(f("noatimeRoots",I.noatimeRoots),f("openFileHandles",w.openFileHandles),w.openFileHandles>0)ce(`${w.openFileHandles} file handle(s) were left open`);return ee("Cache restored successfully"),d.cacheKey}catch(g){await w.finish().catch(()=>{return}),Zn(g);return}finally{if(b){let g=await b.stop().catch(()=>0);if(f("inodePrefetchBytes",g),!g)te("No inode table prefetch advice was issued")}}}xe();ye();we();oe();Vt();oe();import{closeSync as Pc,constants as gs,lstatSync as Bc,openSync as Dc,readdirSync as Ic,readSync as Uc}from"node:fs";import*as ys from"node:path";import{constants as Wc,zstdCompressSync as zc}from"node:zlib";var Hc=1048576,$c=8388608,Vc=gs.O_NOFOLLOW??0;function en(e,t){let n=process.env[e];if(n===void 0)return t;let r=Number(n);return Number.isFinite(r)&&r>0?r:t}function tn(e,t={}){return{enabled:!1,level:3,threads:"default",skipped:e,entriesScanned:0,observedBytes:0,largeFileFraction:0,sampledFiles:0,sampleBytes:0,ratioL1:1,ratioL3:1,compressMsL1:0,compressMsL3:0,predictedMsL1:0,predictedMsL3:0,scanMs:0,readMs:0,compressMs:0,totalMs:0,truncated:!1,...t}}function ps(e,t){if(e.length===0)return{bytes:0,ms:0};let n=e.length===1?e[0]:Buffer.concat(e),r=performance.now();return{bytes:zc(n,{params:{[Wc.ZSTD_c_compressionLevel]:t}}).byteLength,ms:performance.now()-r}}function ws(e){if(process.env.FAST_CACHE_ADAPTIVE_COMPRESSION==="0")return tn("disabled");if(e.length===0)return tn("no-roots");let t=Math.floor(en("FAST_CACHE_ADAPTIVE_SCAN_LIMIT",1024)),n=Math.max(1,Math.floor(en("FAST_CACHE_ADAPTIVE_SAMPLE_FILES",8))),r=Math.max(4096,Math.floor(en("FAST_CACHE_ADAPTIVE_SAMPLE_BYTES",131072))),i=en("FAST_CACHE_ADAPTIVE_UPLOAD_MBPS",60),s=performance.now(),a=performance.now(),o=[],c=[...e].reverse(),l=0,d=0,h=0,p=!1;while(c.length>0&&l<t){let k=c.pop(),E;try{E=Ic(k)}catch{continue}for(let S of E){if(l>=t){p=!0;break}let _=ys.join(k,S),C;try{C=Bc(_)}catch{continue}if(l++,C.isDirectory())c.push(_);else if(C.isFile()){if(o.push({path:_,size:C.size}),d+=C.size,C.size>=Hc)h+=C.size}}}if(c.length>0)p=!0;let u=performance.now()-a;if(o.length===0||d<$c)return tn("small-or-empty",{entriesScanned:l,observedBytes:d,largeFileFraction:d?h/d:0,scanMs:u,totalMs:performance.now()-s,truncated:p});o.sort((k,E)=>E.size-k.size);let y=[];if(o.length<=n)y.push(...o);else{let k=Math.max(1,Math.ceil(n/2));for(let C=0;C<k;C++)y.push(o[C]);let E=n-y.length,S=k,_=o.length-S;for(let C=0;C<E&&_>0;C++){let B=S+Math.min(_-1,Math.floor((C+.5)*_/E));y.push(o[B])}}let b=performance.now(),w=[],m=0;for(let k of y){if(k.size<=0)continue;let E=[],S=k.size<=r?[0]:k.size<=r*3?[0,Math.max(0,k.size-r)]:[0,Math.floor(k.size/2-r/2),Math.max(0,k.size-r)],_=new Set,C=-1;try{C=Dc(k.path,gs.O_RDONLY|Vc);for(let B of S){if(_.has(B)||B<0||B>=k.size)continue;_.add(B);let X=Math.min(r,k.size-B);if(X<=0)continue;let pe=Buffer.allocUnsafe(X),Q=0;try{while(Q<X){let fe=Uc(C,pe,Q,X-Q,B+Q);if(fe<=0)break;Q+=fe}}catch{continue}if(Q>0)E.push(Q===pe.length?pe:pe.subarray(0,Q)),m+=Q}}catch{}finally{if(C>=0)Pc(C)}if(E.length>0)w.push({size:k.size,chunks:E,bytes:E.reduce((B,X)=>B+X.byteLength,0)})}let g=performance.now()-b;if(m===0||w.length===0)return tn("no-samples",{entriesScanned:l,observedBytes:d,largeFileFraction:d?h/d:0,scanMs:u,readMs:g,totalMs:performance.now()-s,truncated:p});let A=performance.now(),x=0,N=0,O=0,T=0,G=0,z=0,V=0;for(let k of w){let E=ps(k.chunks,1),S=ps(k.chunks,3);z+=E.ms,V+=S.ms,x+=E.bytes,N+=S.bytes;let _=Math.max(1,k.size);O+=E.bytes/k.bytes*_,T+=S.bytes/k.bytes*_,G+=_}let D=performance.now()-A,K=O/G,Y=T/G,R=m/Math.max(z,.05),H=m/Math.max(V,.05),re=i*1024*1024/1e3,I=Math.max(d/R,d*K/re),Z=Math.max(d/H,d*Y/re),M=d?h/d:0,v=M>=.7;return{enabled:!0,level:Y>=.95?1:3,threads:v?"all":"default",entriesScanned:l,observedBytes:d,largeFileFraction:M,sampledFiles:w.length,sampleBytes:m,ratioL1:K,ratioL3:Y,compressMsL1:z,compressMsL3:V,predictedMsL1:I,predictedMsL3:Z,scanMs:u,readMs:g,compressMs:D,totalMs:performance.now()-s,truncated:p}}function er(e,t){if(!ae())return;if(!e){f("adaptiveCompression","disabled");return}if(f("adaptiveCompression",e.enabled?"sampled":e.skipped??"skipped"),f("adaptiveSamplingMs",e.totalMs),f("adaptiveScanMs",e.scanMs),f("adaptiveReadMs",e.readMs),f("adaptiveCompressMs",e.compressMs),f("adaptiveEntriesScanned",e.entriesScanned),f("adaptiveTruncated",e.truncated),f("adaptiveObservedBytes",e.observedBytes),f("adaptiveLargeFileFraction",e.largeFileFraction),f("adaptiveSampledFiles",e.sampledFiles),f("adaptiveSampleBytes",e.sampleBytes),e.enabled)f("adaptiveRatioL1",e.ratioL1),f("adaptiveRatioL3",e.ratioL3),f("adaptiveCompressMsL1",e.compressMsL1),f("adaptiveCompressMsL3",e.compressMsL3),f("adaptivePredictedMsL1",e.predictedMsL1),f("adaptivePredictedMsL3",e.predictedMsL3),f("adaptiveChosenLevel",e.level),f("adaptiveChosenThreads",e.threads);if(t)f("adaptiveCompressionMethod",t)}Je();var Me=1048576;function Gc(e){if(!e||e.length===0)throw new de("Path Validation Error: At least one directory or file path is required")}function Kc(e){if(e.length>512)throw new de(`Key Validation Error: ${e} cannot be larger than 512 characters.`);if(!/^[^,]*$/.test(e))throw new de(`Key Validation Error: ${e} cannot contain commas.`)}function Yc(e){let t=Number(process.env.CACHE_UPLOAD_CHUNK_SIZE),n=e;if(Number.isFinite(t)&&t>0)n=Math.min(128*Me,t*Me);return Math.max(1,n??32*Me)}function ks(){let e=Number(process.env.CACHE_UPLOAD_CONCURRENCY);if(Number.isFinite(e)&&e>0)return Math.min(64,Math.floor(e));return 8}async function vs(e,t,n={},r=!1){try{return await qc(e,t,n,r)}finally{$i()}}async function qc(e,t,n,r){se("save.setup"),Gc(e),Kc(t);let i=Ke();if(!Er(i))return ee(`Cache save skipped: the effective cache-mode '${i}' does not permit writes.`),te(`Skipped save for paths [${e.join(", ")}] with key '${t}'.`),-1;let s=Ge();te(`Cache service version: ${s}`);let a=Yt(),o=et();ne("save.setup"),se("save.resolve");let c=await ci(e,o);if(ne("save.resolve"),te("Cache Paths:"),te(JSON.stringify(c.names)),c.roots.length===0)throw Error("Path Validation Error: Path(s) specified in the action for caching do(es) not exist, hence no cache is being saved.");let l=performance.now(),d=-1,h={entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0};if(s==="v2"){let p=parseInt(process.env.FAST_CACHE_UPLOAD_BLOCK_SIZE??String(4*Me),10),u=Math.max(4*Me,Number.isFinite(p)?p:4*Me),y=!1;try{y=xi(c.roots,Math.floor(u*.9))}catch{y=!1}if(f("uploadPreconnectEligible",y),y)zi();se("save.reserve");let b=ns(t,e,a,r),w=b.then((A)=>(ne("save.reserve"),new qn(A.uploadUrl,{blockSize:u,concurrency:ks(),startedAt:l}))),m=await bs(c.roots,o,a,w,(A)=>{h=A}),g=await b;se("save.finalize"),d=await rs(t,g.version,m.size),ne("save.finalize"),ee(`Cache Size: ~${Math.round(m.size/Me)} MB (${m.size} B)`)}else{se("save.reserve");let p=await Zi(t,e,a,r);ne("save.reserve");let u=new Jn(es(p.cacheId),{token:Ne(),uploadChunkSize:Yc(n.uploadChunkSize),concurrency:ks()}),y=await bs(c.roots,o,a,u,(b)=>{h=b});se("save.commit"),await Qi(p.cacheId,y.size),ne("save.commit"),ee(`Cache Size: ~${Math.round(y.size/Me)} MB (${y.size} B)`),ee("Cache saved successfully"),d=p.cacheId}return f("cacheId",d),f("compression",a),f("tarEntries",h.entries),f("tarFiles",h.files),f("tarSymlinks",h.symlinks),f("tarHardlinks",h.hardlinks),f("saveWallMs",performance.now()-l),d}async function bs(e,t,n,r,i){let s={workspace:t,roots:e,onEntry:on()?(()=>{let u=0;return()=>{if(++u%1e4===0)te(`Packing ${u} entries so far`)}})():void 0,onFileBytes:(u)=>ie("archive.read",u),onStats:i},a=null;if(n==="gzip")pn(null),er(null,n);else se("save.adaptiveSample"),a=ws(e),ne("save.adaptiveSample"),er(a,n),pn(a);let o;if(r instanceof Promise)r.catch(()=>{return});let c=n==="gzip"?null:vt(s),l=n==="gzip"?void 0:Ni(s,n,c),d=l??Br(Ai(s,c),n,(u)=>ie("archive.uncompressed",u)),h=l||n==="gzip"?d:async function*(){let u=d[Symbol.asyncIterator](),y=!1;try{let b=await u.next();if(y=b.done===!0,yield Kt,!b.done){yield b.value;for(;;){let w=await u.next();if(w.done){y=!0;break}yield w.value}}}finally{if(!y)await u.return?.().catch(()=>{return})}}();se("save.upload");let p=0;try{for await(let u of h){if(o??=await r,p+=u.byteLength,p>Cr)throw Error(`Cache size of ~${Math.round(p/Me)} MB (${p} B) is over the 10GB limit, not saving cache.`);await o.write(u,{owned:!0})}return await(o??await r).finish()}finally{if(ne("save.upload",{bytes:p}),p>0)f("uploadedBytes",p)}}we();var Cs="path",_s="key",Jc="restore-keys",Xc="upload-chunk-size",xs="enableCrossOsArchive",jc="fail-on-cache-miss",Zc="lookup-only",Es="cache-hit",Qc="cache-primary-key",ed="cache-matched-key",nr="CACHE_KEY",rr="CACHE_RESULT",td="GITHUB_REF";class rn{saveState(e,t){fr(e,t)}getState(e){return hr(e)}}class sn{saveState(e,t){if(e===nr)lt(Qc,t);else if(e===rr&&t)lt(ed,t)}getState(){return""}}function tr(e,t){let n=[];for(let r of $e(e,t).split(`
`)){let i=r.startsWith("!")?"!"+r.slice(1).trim():r.trim();if(i)n.push(i)}return n}function nn(e){return $e(e).toLowerCase()==="true"}function As(e,t){return t.localeCompare(e,void 0,{sensitivity:"accent"})===0}function Ls(){if(process.env[td])return!0;return ce("Caching requires a branch or tag ref."),!1}function nd(e){let n=e?.message??String(e);if(e instanceof Oe)ce(`Failed to save cache: ${n}`);else if(e instanceof le)ee(`Cache save was not reserved: ${n}`);else if(e instanceof mt)ce(`Failed to finalize cache: ${n}`);else if(e instanceof j&&(e.statusCode??0)>=500)ft(`Failed to save cache: ${n}`);else ce(`Failed to save cache: ${n}`)}var Ss=(e)=>{ce(`Uncaught exception during cache save: ${e?.message??String(e)}`)};function rd(){if(!process.listeners("uncaughtException").includes(Ss))process.on("uncaughtException",Ss)}async function ir(e,t=!1,n={}){try{return await id(e,n)}catch(r){if(xt(r instanceof Error?r:String(r)),t)process.exit(1)}}async function id(e,t){let n=t.isCacheFeatureAvailable??ln,r=t.restoreCache??ms;if(!await n()){ce("Cache service is not available. Skipping restore."),lt(Es,"false");return}if(!Ls())return;let i=$e(_s,{required:!0});e.saveState(nr,i);let s=tr(Cs,{required:!0}),a=tr(Jc),o=nn(Zc),c=nn(jc),l=nn(xs),d=await r(s,i,a,{lookupOnly:o},l);if(!d){if(c)throw Error(`No cache entry was found for key: ${i}`);else ee(`Cache not found for key: ${i}`);return}e.saveState(rr,d);let h=As(i,d);return lt(Es,h?"true":"false"),ee(h?`Cache hit for: ${d}`:`Cache hit for restore-key: ${d}`),d}async function sr(e,t={}){rd();try{return await sd(e,t)}catch(n){return nd(n),-1}}async function sd(e,t){let n=t.isCacheFeatureAvailable??ln,r=t.saveCache??vs;if(se("save.lifecycle"),!await n()){ne("save.lifecycle"),ce("Cache service is not available. Skipping save.");return}if(!Ls()){ne("save.lifecycle");return}let i=e.getState(nr)||$e(_s);if(!i){ne("save.lifecycle"),ee("No cache key was found. Skipping save.");return}let s=e.getState(rr);if(s&&As(i,s)){ne("save.lifecycle"),ee(`Cache hit occurred on the primary key ${i}. Not saving cache.`);return}let a=tr(Cs,{required:!0}),o=nn(xs),c=ur(Xc);ne("save.lifecycle");let l=await r(a,i,{uploadChunkSize:c},o);if(l!==-1)ee(`Cache saved successfully (id ${l}).`);return l}async function Ts(e){gr();try{switch(e){case"restore":await ir(new rn,!1);break;case"restore-only":await ir(new sn,!1);break;case"save":await sr(new rn);break;case"save-only":await sr(new sn);break;default:xt(`Unknown cache action mode: ${e}`)}}finally{yr()}return mr()?1:0}function Ms(e=process.argv){let t=e[2]??process.env.FAST_CACHE_MODE??"restore";if(t==="restore"||t==="save"||t==="restore-only"||t==="save-only")return t;throw Error(`Unknown cache action mode: ${t}`)}var cd=process.env.FAST_CACHE_STARTUP_TRACE==="1",ar=(e)=>{if(cd)process.stderr.write(`[startup] cli ${e} t=${process.uptime().toFixed(3)}s
`)};ar("entry");async function dd(){let e=process.argv.indexOf("--write-fragment");if(e>=0){let r=process.argv[e+1],i=process.argv[e+2],s=process.argv.slice(e+3);await Promise.resolve().then(() => Ns());await Rs(r,i,s);return}let t=process.argv[1];process.env.FAST_CACHE_FRAGMENT_SCRIPT=t&&/\.[cm]?[jt]s$/.test(t)?t:"",process.env.FAST_CACHE_FRAGMENT_READY="1",ar("before runMain");let n=await Ts(Ms());ar("after runMain"),process.exit(n)}dd().catch((e)=>{console.error(e),process.exit(1)});
