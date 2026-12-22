var ke=(e,t,n)=>()=>{if(e)try{t=e(e=0)}catch(r){n=[r]}if(n)throw n[0];return t};import{appendFileSync as ar}from"node:fs";import{randomUUID as Ns}from"node:crypto";function Os(e){return`INPUT_${e.replace(/ /g,"_").toUpperCase()}`}function He(e){return e.replace(/%/g,"%25").replace(/\r/g,"%0D").replace(/\n/g,"%0A")}function cr(e){return He(e).replace(/:/g,"%3A").replace(/,/g,"%2C")}function dr(e,t,n){if(!e)return!1;if(n.includes(`
`)||n.includes("\r")){let r=`ghadelimiter_${Ns()}`;ar(e,`${t}<<${r}
${n}
${r}
`,"utf8")}else ar(e,`${t}=${n}
`,"utf8");return!0}function $e(e,t){let n=process.env[Os(e)]??"";if(t?.trimWhitespace!==!1)n=n.trim();if(t?.required&&!n)throw Error(`Input required and not supplied: ${e}`);return n}function lr(e){let t=parseInt($e(e),10);return isNaN(t)||t<0?void 0:t}function lt(e,t){if(!dr(process.env.GITHUB_OUTPUT,e,t))process.stdout.write(`::set-output name=${cr(e)}::${He(t)}
`)}function ur(e,t){if(!dr(process.env.GITHUB_STATE,e,t))process.stdout.write(`::save-state name=${cr(e)}::${He(t)}
`)}function fr(e){return process.env[`STATE_${e}`]??""}function ut(e){if(e)process.stdout.write(`::add-mask::${He(e)}
`)}function on(){return process.env.RUNNER_DEBUG==="1"}function Q(e){process.stdout.write(`${e}
`)}function ee(e){if(on())process.stdout.write(`${e}
`)}function ae(e){process.stdout.write(`::warning::${He(e)}
`)}function ft(e){process.stdout.write(`::error::${He(e)}
`)}function At(e){or=!0,ft(e instanceof Error?e.message:e)}function hr(){return or}var or=!1;var Ae=()=>{};import{appendFileSync as Fs}from"node:fs";function xt(){try{return process.memoryUsage.rss()}catch{return 0}}function ie(){return Le}function pr(){if(!Le)return;dn=performance.now(),mr=process.cpuUsage(),Be=xt(),Lt.clear(),cn.length=0;for(let e of Object.keys(De))delete De[e];ht??=setInterval(()=>{let e=xt();if(e>Be)Be=e},50),ht.unref?.()}function re(e){if(!Le)return;Lt.set(e,performance.now())}function te(e,t){if(!Le)return;let n=Lt.get(e);if(n===void 0)return;Lt.delete(e);let r=performance.now();if(cn.push({name:e,startMs:n,endMs:r,bytes:t?.bytes,meta:t?.meta}),t?.bytes!==void 0)De[e]=(De[e]??0)+t.bytes;if(t?.meta)Object.assign(Ve,t.meta)}function ne(e,t){if(Le)De[e]=(De[e]??0)+t}function f(e,t){if(Le)Ve[e]=t}function be(e){if(Le)Ve[`mark.${e}Ms`]=Math.round((performance.now()-dn)*10)/10}function he(e){if(Le&&Ve[`mark.${e}Ms`]===void 0)be(e)}function gr(){if(!Le)return;let e=xt();if(e>Be)Be=e;let t=process.cpuUsage(mr),n=performance.now()-dn;try{let a=process.memoryUsage();Ve.memoryEnd={heapUsed:a.heapUsed,heapTotal:a.heapTotal,external:a.external,arrayBuffers:a.arrayBuffers,rss:a.rss}}catch{}let r={};for(let a of cn){let o=(a.endMs??performance.now())-a.startMs;r[a.name]=(r[a.name]??0)+o}let i={wallMs:n,cpuUserMs:t.user/1e3,cpuSystemMs:t.system/1e3,peakRssBytes:Be,spans:r,bytes:{...De},meta:{...Ve}};if(ht)clearInterval(ht),ht=void 0;let s=process.env.FAST_CACHE_METRICS_FILE;if(s)Fs(s,`${JSON.stringify(i)}
`,"utf8");ee(`[metrics] wall=${n.toFixed(1)}ms cpu=${(i.cpuUserMs+i.cpuSystemMs).toFixed(1)}ms rss=${Math.round(Be/1048576)}MiB`);for(let[a,o]of Object.entries(r).sort((c,l)=>l[1]-c[1]))ee(`[metrics] ${a}=${o.toFixed(1)}ms`);return i}var Le,cn,De,Ve,Lt,dn,mr,Be,ht;var se=ke(()=>{Ae();Le=!!process.env.FAST_CACHE_METRICS_FILE||process.env.FAST_CACHE_METRICS==="1"||process.env.RUNNER_DEBUG==="1",cn=[],De={},Ve={},Lt=new Map,dn=performance.now(),mr=process.cpuUsage(),Be=xt()});var Er="1.0",Sr=10737418240,Cr="github.actions.results.api.v1.CacheService",Ge="@actions/cache-6.2.0",_r=2,Ar=5e3,Lr="cache read denied:",xr="cache write denied:";var me=()=>{};var oe,ce,Oe,un,mt,X,P;var pe=ke(()=>{oe=class oe extends Error{name="ValidationError"};ce=class ce extends Error{name="ReserveCacheError"};Oe=class Oe extends ce{name="CacheWriteDeniedError"};un=class un extends Error{name="CacheReadDeniedError"};mt=class mt extends Error{name="FinalizeCacheError"};X=class X extends Error{name="HttpError";statusCode;constructor(e,t){super(e),this.statusCode=t}};P=class P extends Error{name="ArchiveError"}});import{constants as fn,createGunzip as Bs,createGzip as Ds,createZstdCompress as Tr,createZstdDecompress as Is,zstdCompressSync as Us}from"node:zlib";import{Transform as Ws}from"node:stream";import{spawn as zs,spawnSync as Hs}from"node:child_process";import{availableParallelism as Mr,cpus as $s}from"node:os";function Nr(e){if(e.length>=4){if(e[0]===40&&e[1]===181&&e[2]===47&&e[3]===253)return"zstd";if(e[0]>=80&&e[0]<=95&&e[1]===42&&e[2]===77&&e[3]===24)return"zstd";if(e[0]===31&&e[1]===139)return"gzip"}return"tar"}function Nt(e,t=!1){switch(e){case"zstd":return Is({chunkSize:524288,readableHighWaterMark:524288,writableHighWaterMark:4194304});case"gzip":return Bs();case"tar":return}}function Or(e,t){if(e==="gzip")return Ds({level:Ys(t)});let n=process.env.FAST_CACHE_ZSTD_WORKERS,r=n!==void 0?Math.max(0,parseInt(n,10)||0):0,i=process.env.FAST_CACHE_ZSTD_JOB_SIZE,s=i!==void 0?Math.max(0,parseInt(i,10)||0):0,a={level:t??3};if(r>0){let o={[fn.ZSTD_c_nbWorkers]:r};if(s>0)o[fn.ZSTD_c_jobSize]=s;a.params=o}try{return Tr(a)}catch{return Tr({level:t??3})}}function Vs(){if(process.env.FAST_CACHE_ZSTD_PROCESS==="0")return!1;if(typeof Bun<"u"&&typeof Bun.which==="function")return Bun.which("zstd")!==null;try{return Hs("zstd",["--version"],{stdio:"ignore",timeout:5e3}).status===0}catch{return!1}}function pn(e){mn=e&&e.enabled?e:null}function hn(){let e=process.env.FAST_CACHE_ZSTD_LEVEL;if(e!==void 0){let t=parseInt(e,10);if(Number.isFinite(t))return Math.max(1,Math.min(22,t))}return mn?.level??3}function Ks(){let e=typeof Mr==="function"?Mr():$s().length;if(process.platform==="darwin")return"0";return e>=3?String(e-1):"0"}function Rr(e){if(e!=="gzip"&&Vs()){let t=hn(),n=process.env.FAST_CACHE_ZSTD_THREADS??(mn?.threads==="all"?"0":Ks()),r=["-q",`-${t}`,`-T${n}`],i=t<=3?"1048576":"0",s=parseInt(process.env.FAST_CACHE_ZSTD_JOB_SIZE??i,10);if(Number.isSafeInteger(s)&&s>0)r.push(`-B${s}`);return new Fr(r)}return Or(e,e==="gzip"?void 0:hn())}function Ys(e){if(e===void 0)return 6;return Math.max(0,Math.min(9,e))}function qe(e){return new Promise((t,n)=>{let r=!1,i=()=>{e.off("drain",a),e.off("error",o)},s=(c)=>{if(r)return;if(r=!0,i(),c)n(c);else t()},a=()=>s(),o=(c)=>s(c);if(e.once("drain",a),e.once("error",o),!e.writableNeedDrain){s();return}queueMicrotask(()=>{if(!e.writableNeedDrain)s()})})}async function*Pr(e,t,n){if(t==="gzip"){yield*Ie(e,t,n,Rr);return}let r=e[Symbol.asyncIterator](),i=[],s=0,a=!1,o=!1;try{while(s<Gs){let l=await r.next();if(l.done){a=!0;break}i.push(l.value),s+=l.value.byteLength}if(a){o=!0;let l=Buffer.concat(i);i.length=0;let d=Us(l,{params:{[fn.ZSTD_c_compressionLevel]:hn()}});if(n?.(l.byteLength),d.byteLength>0)yield d;return}async function*c(){for(let l=0;l<i.length;l++)yield i[l];i.length=0;for(;;){let l=await r.next();if(l.done){o=!0;return}yield l.value}}yield*Ie(c(),t,n,Rr)}finally{if(!o)await r.return?.().catch(()=>{return})}}async function*Ie(e,t,n,r=Or){let i=r(t),s=8388608,a=[],o=0,c=!1,l,d,h=!1,p=!1,u;i.on("data",(m)=>{if(a.push(m),o+=m.byteLength,o>=8388608)c=!0;d?.()}),i.on("error",(m)=>{u=m,h=!0,c=!1,l?.(),l=void 0,d?.()}),i.on("end",()=>{if(!p&&!u)u=Error("compression stream ended before the input was fully written");h=!0,c=!1,l?.(),l=void 0,d?.()});let y=0,k=0,g=(async()=>{try{let m=e[Symbol.asyncIterator]();while(!0){let w=performance.now(),L=await m.next();if(y+=performance.now()-w,L.done)break;let _=L.value;n?.(_.byteLength);while(c)await new Promise((M)=>{l=M});let N=performance.now();if(!i.write(_))await qe(i);k+=performance.now()-N}p=!0,i.end(),f("compressSourceWaitMs",y),f("compressWriteMs",k)}catch(m){i.destroy(m)}})();try{while(!0){while(a.length){let m=a.shift();if(o-=m.byteLength,c&&o<=4194304){c=!1;let w=l;l=void 0,w?.()}yield m}if(h)break;await new Promise((m)=>{d=m})}if(await g,u)throw u}finally{if(c=!1,l?.(),l=void 0,!h)i.destroy();await g.catch(()=>{return})}}var Fr,mn=null,Gs=3145728;var Je=ke(()=>{me();se();Fr=class Fr extends Ws{child;childClosed=!1;childExitCode=null;childExitSignal=null;constructor(e){super(),this.child=zs("zstd",e,{stdio:["pipe","pipe","ignore"]}),this.child.stdout.on("data",(t)=>{if(!this.push(t))this.child.stdout.pause()}),this.child.on("error",(t)=>this.destroy(t)),this.child.on("close",(t,n)=>{this.childClosed=!0,this.childExitCode=t,this.childExitSignal=n}),this.child.stdin.on("error",(t)=>this.destroy(t))}_read(){this.child.stdout?.resume()}_transform(e,t,n){if(this.child.stdin.write(e))n();else this.child.stdin.once("drain",()=>n())}_flush(e){this.child.stdin.end();let t=()=>{if(this.childExitCode===0){e();return}e(Error(this.childExitCode!==null?`zstd exited with code ${this.childExitCode}`:`zstd was terminated by signal ${this.childExitSignal}`))};if(this.childClosed)t();else this.child.once("close",t)}_destroy(e,t){try{this.child.kill("SIGTERM")}catch{}t(e)}}});function pt(e,t,n){if(e[t]===0)return"";let r=t,i=t+n;while(r<i&&e[r]!==0)r++;return e.toString("utf8",t,r)}function ue(e,t,n){if(e[t]&128){let a=(e[t]&64)!==0?-1:0;for(let o=t;o<t+n;o++){let c=o===t?e[o]&127:e[o];a=a*256+c}return a}let r=t+n;while(t<r&&(e[t]===0||e[t]===32))t++;while(r>t&&(e[r-1]===0||e[r-1]===32))r--;let i=0;for(let s=t;s<r;s++){let a=e[s]-48;if(a<0||a>7){let o=parseInt(e.toString("ascii",t,r),8);return Number.isNaN(o)?0:o}i=i*8+a}return i}function Br(e,t=0,n=!0){if(e.length<B)throw new P("Tar header is shorter than 512 bytes");if(n){let c=ue(e,148,8),l=0,d=0;for(let h=0;h<B;h++){let p=h>=148&&h<156?32:e[h];l+=p,d+=p>127?p-256:p}if(c!==l&&c!==d)throw new P(`Tar header checksum mismatch at offset ${t}: expected ${c}, got ${l}`)}let r=pt(e,0,100),i=pt(e,345,155),s=i?`${i}/${r}`:r,a=String.fromCharCode(e[156]||48),o;switch(a){case"0":case"\x00":case"7":o="file";break;case"1":o="hardlink";break;case"2":o="symlink";break;case"3":o="char";break;case"4":o="block";break;case"5":o="dir";break;case"6":o="fifo";break;case"S":o="file";break;case"x":o="pax";break;case"g":o="globalPax";break;case"L":o="longname";break;case"K":o="longlink";break;default:throw new P(`Unsupported tar type flag '${a}' for entry ${s}`)}return{entry:{name:s,mode:ue(e,100,8)&4095,uid:ue(e,108,8),gid:ue(e,116,8),size:ue(e,124,12),mtime:ue(e,136,12),type:o,linkname:pt(e,157,100),uname:pt(e,265,32),gname:pt(e,297,32),devmajor:ue(e,329,8),devminor:ue(e,337,8),sparse:a==="S"},headerOffset:t}}function gn(e){if(e.length<B)return!1;for(let t=0;t<B;t++)if(e[t]!==0)return!1;return!0}function yn(e){let t=new Map,n=0;while(n<e.length){let r=n;while(r<e.length&&e[r]!==32)r++;if(r>=e.length)break;let i=parseInt(e.toString("ascii",n,r),10);if(!Number.isFinite(i)||i<=0||n+i>e.length)throw new P("Malformed PAX extended header");let s=e.toString("utf8",r+1,n+i-1),a=s.indexOf("=");if(a>0)t.set(s.slice(0,a),s.slice(a+1));n+=i}return t}function Dr(e,t){let n=t.get("path");if(n!==void 0)e.name=n;let r=t.get("linkpath");if(r!==void 0)e.linkname=r;let i=t.get("size");if(i!==void 0){let d=Number(i);if(!Number.isFinite(d)||d<0)throw new P(`Invalid PAX size '${i}'`);e.size=d}let s=t.get("mtime");if(s!==void 0){let d=Number(s);if(Number.isFinite(d))e.mtime=d}let a=t.get("uid");if(a!==void 0)e.uid=Number(a)||0;let o=t.get("gid");if(o!==void 0)e.gid=Number(o)||0;let c=t.get("uname");if(c!==void 0)e.uname=c;let l=t.get("gname");if(l!==void 0)e.gname=l;if(t.has("GNU.sparse.size")||t.has("GNU.sparse.map")||t.has("GNU.sparse.major"))e.sparse=!0;return e}function Ot(e,t,n,r){if(r.length===0)return;e.write(r,t,n,"utf8")}function Ue(e,t,n,r){let i=8**(n-1)-1,s=r;if(s<0)s=0;else if(s>i)s=i;if(Number.isSafeInteger(s)){let o=s;for(let c=t+n-2;c>=t;c--)e[c]=48+o%8,o=Math.floor(o/8);e[t+n-1]=0;return}let a=s.toString(8).padStart(n-1,"0");e.write(a,t,n-1,"ascii"),e[t+n-1]=0}function qs(e){let t=0;for(let n=0;n<148;n+=4)t+=e[n]+e[n+1]+e[n+2]+e[n+3];t+=256;for(let n=156;n<B;n+=4)t+=e[n]+e[n+1]+e[n+2]+e[n+3];return t}function Js(e){let t=qs(e);for(let n=153;n>=148;n--)e[n]=48+t%8,t=Math.floor(t/8);e[154]=0,e[155]=32}function wn(e,t){Ot(t,0,100,e.name),Ue(t,100,8,e.mode&4095),Ue(t,108,8,e.uid),Ue(t,116,8,e.gid),Ue(t,124,12,e.size),Ue(t,136,12,Math.max(0,Math.floor(e.mtime))),t[156]=js(e.type),Ot(t,157,100,e.linkname),t.write("ustar",257,6,"ascii"),t[263]=48,t[264]=48,Ot(t,265,32,e.uname),Ot(t,297,32,e.gname),Ue(t,329,8,e.devmajor),Ue(t,337,8,e.devminor),Js(t)}function Ft(e){let t=Buffer.alloc(B);return wn(e,t),t}function js(e){switch(e){case"file":return 48;case"hardlink":return 49;case"symlink":return 50;case"char":return 51;case"block":return 52;case"dir":return 53;case"fifo":return 54;case"pax":return 120;case"globalPax":return 103;case"longname":return 76;case"longlink":return 75}}function je(e,t){let n=Buffer.byteLength(e)+Buffer.byteLength(t)+3;while(!0){let r=Buffer.byteLength(String(n))+Buffer.byteLength(e)+Buffer.byteLength(t)+3;if(r===n)break;n=r}return Buffer.from(`${n} ${e}=${t}
`,"utf8")}function kn(e){return Buffer.byteLength(e.name)>100||Buffer.byteLength(e.linkname)>100||e.size>8589934591||e.mtime<0||e.mtime>8589934591||e.uid>2097151||e.gid>2097151}function Xe(e,t={}){if(!kn(e))return{preamble:[],header:Ft(e)};let n=[];if(Buffer.byteLength(e.name)>100)n.push(je("path",e.name));if(e.linkname.length>0&&Buffer.byteLength(e.linkname)>100)n.push(je("linkpath",e.linkname));if(e.size>8589934591)n.push(je("size",String(e.size)));if(e.mtime<0||e.mtime>8589934591)n.push(je("mtime",String(e.mtime)));if(e.uid>2097151)n.push(je("uid",String(e.uid)));if(e.gid>2097151)n.push(je("gid",String(e.gid)));if(n.length===0)return{preamble:[],header:Ft(e)};let r={...e},i=[];if(n.length>0){let s=Buffer.concat(n),o={name:`PaxHeaders/${(t.paxPrefix??"entry").slice(0,80)}`,mode:420,uid:e.uid,gid:e.gid,size:s.length,mtime:e.mtime,type:"pax",linkname:"",uname:e.uname,gname:e.gname,devmajor:0,devminor:0};i.push(Ft(o),s);let c=s.length%B;if(c)i.push(Buffer.alloc(B-c));if(r.name=e.name.slice(0,100),r.linkname=e.linkname.slice(0,100),r.size>8589934591)r.size=0;if(r.mtime<0)r.mtime=0;if(r.uid>2097151)r.uid=0;if(r.gid>2097151)r.gid=0}return{preamble:i,header:Ft(r)}}var B=512,Ze;var Pt=ke(()=>{pe();Ze=Buffer.alloc(B*2)});var di=`// Native directory walker for the save path.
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
`;var ci=()=>{};import{mkdtempSync as $a,opendirSync as Va,rmSync as Ka,writeFileSync as Ya}from"node:fs";import{createRequire as Ga}from"node:module";import{tmpdir as qa}from"node:os";import{join as On}from"node:path";function ja(){if(typeof Bun>"u")return!1;if(process.env.FAST_CACHE_NATIVE_WALK==="0")return!1;if(process.platform==="linux"&&(process.arch==="x64"||process.arch==="arm64"))return!0;return process.env.FAST_CACHE_NATIVE_WALK==="1"}function Xa(e){if(process.env.FAST_CACHE_NATIVE_WALK==="1")return!0;let t=0,n=[...e];while(n.length>0){let r=n.pop(),i;try{i=Va(r)}catch{continue}try{for(;;){let s=i.readSync();if(!s)break;if(t++,t>ui)return!0;if(s.isDirectory())n.push(On(r,s.name))}}catch{}finally{try{i.closeSync()}catch{}}}return t>ui}function hi(e){if(!ja())return;if(e&&e.length>0&&!Xa(e))return;if(wt!==void 0)return wt??void 0;let t;try{let{cc:n}=Ja("bun:ffi");t=$a(On(qa(),"fast-cache-"));let r=On(t,"walk.c");Ya(r,di,{flag:"wx"});let i=n({source:r,symbols:Za});return wt=Qa(i),wt}catch{wt=null;return}finally{if(t)Ka(t,{recursive:!0,force:!0})}}function Qa(e){return{symbols:{walkOpen:(t,n,r,i)=>{let s=e.symbols.walkOpen(Buffer.from(`${t}\x00`),(n?1:0)|(r?2:0)|(i?4:0));return s},walkWorkspace:(t,n)=>e.symbols.walkWorkspace(t,Buffer.from(`${n}\x00`)),walkNext:e.symbols.walkNext,walkClose:e.symbols.walkClose,walkCounter:(t,n)=>Number(e.symbols.walkCounter(t,n))}}}function Fn(e,t){let n=[],r=new DataView(e.buffer,e.byteOffset,t),i=0;while(i+li<=t){let s=r.getUint8(i),a=r.getUint8(i+2),o=r.getUint32(i+4,!0),c=r.getUint32(i+8,!0),l=r.getUint32(i+12,!0),d=r.getUint32(i+16,!0),h=r.getUint32(i+20,!0),p=r.getUint32(i+24,!0),u=r.getUint32(i+32,!0)*4294967296+r.getUint32(i+28,!0),y=r.getUint32(i+40,!0)*4294967296+r.getUint32(i+36,!0),k=r.getUint32(i+48,!0)*4294967296+r.getUint32(i+44,!0),g=r.getInt32(i+56,!0)*4294967296+r.getUint32(i+52,!0),m=i+li,w=m+o+1,L=w+p+1;if(L>t)throw Error("Truncated native walk record");let _=e.toString("utf8",m,m+o),N=p?e.toString("utf8",w,w+p):"";n.push({path:_,kind:eo(s),mode:c,uid:l,gid:d,nlink:h,size:u,ino:y,dev:k,mtime:g,linkname:N,reason:a,errno:s===255?c:0}),i=L}return n}function eo(e){switch(e){case 0:return"dir";case 1:return"file";case 2:return"symlink";case 3:return"other";case 255:return"error";default:throw Error(`Unknown native walk record kind ${e}`)}}var Ja,li=64,fi,wt,ui=2048,Za;var mi=ke(()=>{ci();Ja=Ga(import.meta.url),fi={getdentsNs:0,statNs:1,sortNs:2,pathNs:3,openNs:4,readlinkNs:5,getdentsCalls:6,statCalls:7,openCalls:8,closeCalls:9,readlinkCalls:10,records:11,readNs:12,readWaitNs:13,readCalls:14,readBytes:15,encodeNs:16,summaryEntries:17,summaryFiles:18,summaryDirs:19,summarySymlinks:20,summaryHardlinks:21,summaryBytes:22,fstatNs:23,fstatCalls:24,pax:25,paxBytes:26};Za={walkOpen:{args:["ptr","i32"],returns:"i32"},walkWorkspace:{args:["i32","ptr"],returns:"void"},walkNext:{args:["i32","ptr","i32"],returns:"i32"},walkClose:{args:["i32"],returns:"void"},walkCounter:{args:["i32","i32"],returns:"u64"}}});import{closeSync as Bn,constants as pi,createReadStream as wi,lstatSync as tt,mkdtempSync as to,openSync as Dn,opendirSync as no,readFileSync as ki,readdirSync as bt,readlinkSync as bi,readSync as ro,rmSync as gi}from"node:fs";import{spawn as io}from"node:child_process";import{cpus as so,tmpdir as ao}from"node:os";import{open as oo}from"node:fs/promises";import*as j from"node:path";class vi{depth;items=[];getters=[];putters=[];closed=!1;error;constructor(e){this.depth=e}async push(e){if(this.closed)throw this.error??Error("queue closed");if(this.getters.length>0){this.getters.shift()(e);return}if(this.items.length<this.depth){this.items.push(e);return}await new Promise((t,n)=>{this.putters.push({item:e,resolve:t,reject:n})})}shift(){if(this.items.length>0){let e=this.items.shift(),t=this.putters.shift();if(t)this.items.push(t.item),t.resolve();return Promise.resolve(e)}if(this.closed)return this.error?Promise.reject(this.error):Promise.resolve(void 0);return new Promise((e)=>this.getters.push(e))}close(e){if(this.closed)return;this.closed=!0,this.error=e;for(let t of this.getters.splice(0))t(void 0);for(let t of this.putters.splice(0))t.reject(e??Error("queue closed"))}}function nt(e,t){if(j.sep==="/"&&e.startsWith(t)&&e[t.length]==="/")return e.slice(t.length+1);let n=j.relative(t,e),r=n===""?".":n;if(r.startsWith(`..${j.sep}`)||r==="..")r=e;return r.split(j.sep).join("/")}function Te(e){return Math.floor(e.mtimeMs/1e3)}function mo(e){return(e&In)===uo}function Pn(e){return(e&In)===fo}function po(e){return(e&In)===ho}function kt(e,t){let n=-e,r=go[n]??"EWALK",i=Error(`Cannot access ${t}: ${r} (errno ${n})`);return i.code=r,i.errno=n,i.path=t,i}function yi(e){let t=Dn(e,zt);try{return ki(t)}finally{Bn(t)}}async function yo(e){let t=await oo(e,zt);try{return new Uint8Array(await t.readFile())}finally{await t.close()}}function Ei(e){let t=Dn(e,zt);try{return wi(e,{fd:t,autoClose:!0,highWaterMark:262144})}catch(n){throw Bn(t),n}}async function*Si(e,t=262144){let n=Buffer.allocUnsafe(t),r=0;for await(let i of e){if(r===0&&i.byteLength>=t){yield i;continue}let s=0;while(s<i.byteLength){let a=Math.min(i.byteLength-s,t-r);if(n.set(i.subarray(s,s+a),r),r+=a,s+=a,r===t)yield n,n=Buffer.allocUnsafe(t),r=0}}if(r>0)yield n.subarray(0,r)}async function*wo(e){yield*Si(vo(e))}function Ci(){let e=process.env.FAST_CACHE_SYNC_READ;return e===void 0||e==="auto"?process.platform==="linux":e==="1"}function ko(e,t){let n=0,r=[...e];while(r.length>0){let i=r.pop(),s;try{s=no(i)}catch{continue}try{for(;;){let a=s.readSync();if(!a)break;if(n++,n>t)return!1;if(a.isDirectory())r.push(j.join(i,a.name))}}catch{}finally{try{s.closeSync()}catch{}}}return!0}function Ht(e){if(e.linkedFilesOnly||e.reemitParentDirs)return Wt(e);if(!Ci()&&process.platform==="darwin"&&(process.env.FAST_CACHE_SYNC_READ===void 0||process.env.FAST_CACHE_SYNC_READ==="auto")&&ko(e.roots,1024))return Wt(e);return wo(e)}function bo(e){return process.env.FAST_CACHE_NATIVE_ENCODE!=="0"&&!e.onEntry&&!e.linkedFilesOnly&&(!e.deferLinkedPath||e.disjointRoots===!0)&&!e.reemitParentDirs&&(e.roots.length===1||e.disjointRoots===!0)}async function*Wt(e){let{workspace:t,roots:n,signal:r}=e,i=new Set,s=new Set,a=new Map,o={entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0},c=Math.max(0,parseInt(process.env.FAST_CACHE_GC_EVERY??"0",10)),l=0,d=ie(),h=0,p=0,u=Math.max(0,parseInt(process.env.FAST_CACHE_SAVE_GC??"0",10))*1024*1024,y=0;function k(O){if(u<=0)return;if(y+=O,y>=u)y=0,globalThis.Bun?.gc?.(!0)}let g=262144,m=Buffer.alloc(g),w=0;function L(){let O=m.subarray(0,w);return k(O.length),m=Buffer.alloc(g),w=0,O}function*_(O){let S=Xe(O,{paxPrefix:j.basename(O.name)||"entry"});for(let E of[...S.preamble,S.header]){if(w&&w+E.length>g)yield L();if(E.length>g)yield E;else m.set(E,w),w+=E.length}}let N;function*M(O){if(!e.reemitParentDirs)return;let S=j.dirname(O);if(S===N)return;N=S;let E;try{E=tt(S)}catch{return}if(!E.isDirectory())return;let F=nt(S,t),b={name:F.endsWith("/")?F:`${F}/`,mode:E.mode&4095,uid:E.uid,gid:E.gid,size:0,mtime:Te(E),type:"dir",linkname:"",uname:"",gname:"",devmajor:0,devminor:0};o.entries++,o.directories++,e.onEntry?.(b),yield*_(b)}async function*T(O,S){let E=Ei(O),F=E[Symbol.asyncIterator](),b=S;for(;;){let C=d?performance.now():0,v=await F.next();if(d)p+=performance.now()-C;if(v.done)break;let A=v.value;r?.throwIfAborted();let x=Math.min(A.length,b);if(x>0)b-=x,yield x===A.length?A:A.subarray(0,x);if(b<=0)break}if(E.destroy?.(),await E.cancel?.().catch(()=>{return}),b>0){let C=Buffer.alloc(Math.min(b,1048576));while(b>0){let v=Math.min(b,C.length);b-=v,yield C.subarray(0,v)}}}let K=n.length>1&&!e.disjointRoots,W=[],V,I=0;function q(O,S){if(W.length=0,V=void 0,I=0,e.linkedFilesOnly&&!Pn(S.mode))throw Error(`Hardlinked file changed type during save: ${O}`);if(e.deferLinkedPath&&S.nlink>1&&Pn(S.mode))return e.deferLinkedPath(O),!1;let E=nt(O,t);if(K){if(i.has(E))return!1;i.add(E)}if(mo(S.mode)){let v={name:E.endsWith("/")?E:`${E}/`,mode:S.mode&4095,uid:S.uid,gid:S.gid,size:0,mtime:S.mtime,type:"dir",linkname:"",uname:"",gname:"",devmajor:0,devminor:0};o.entries++,o.directories++,e.onEntry?.(v);for(let A of _(v))W.push(A);return!0}if(po(S.mode)){let v={name:E,mode:511,uid:S.uid,gid:S.gid,size:0,mtime:S.mtime,type:"symlink",linkname:S.linkname??bi(O),uname:"",gname:"",devmajor:0,devminor:0};o.entries++,o.symlinks++,e.onEntry?.(v);for(let A of _(v))W.push(A);return!1}if(!Pn(S.mode))return!1;if(S.nlink>1){let v=`${S.dev}:${S.ino}`,A=a.get(v);if(A!==void 0&&A!==E){let x={name:E,mode:S.mode&4095,uid:S.uid,gid:S.gid,size:0,mtime:S.mtime,type:"hardlink",linkname:A,uname:"",gname:"",devmajor:0,devminor:0};for(let z of M(O))W.push(z);o.entries++,o.hardlinks++,e.onEntry?.(x);for(let z of _(x))W.push(z);return!1}a.set(v,E)}let F=S.size,b={name:E,mode:S.mode&4095,uid:S.uid,gid:S.gid,size:F,mtime:S.mtime,type:"file",linkname:"",uname:"",gname:"",devmajor:0,devminor:0};for(let v of M(O))W.push(v);o.entries++,o.files++,e.onEntry?.(b),e.onFileBytes?.(F),o.uncompressedBytes+=F;let C=Math.ceil(F/B)*B;if(!kn(b)){if(w+B>g)W.push(L());wn(b,m.subarray(w,w+B)),w+=B}else for(let v of _(b))W.push(v);if(C<=g){if(w+C>g)W.push(L());if(F){let v=d?performance.now():0,A=Dn(O,zt);try{let x=0;while(x<F){let z=ro(A,m,w+x,F-x,null);if(!z)break;x+=z}}finally{Bn(A)}if(d)h+=performance.now()-v}w+=C}else{if(w)W.push(L());V=T(O,F),I=C-F}if(c>0&&++l%c===0){let v=globalThis.Bun;if(typeof v?.gc==="function")v.gc(!0)}return!1}let Y=performance.now(),R=hi(n);f("nativeWalk",R!==void 0);let H=0,Z=0,D={},le=Object.entries(fi);if(R&&bo(e)){f("nativeWalkEncode",!0);let O=()=>Buffer.allocUnsafe(1048576),S={},E={},F={};for(let v of[...n].sort()){if(r?.throwIfAborted(),K){if(s.has(v))continue;s.add(v)}let A=R.symbols.walkOpen(v,d,!0,e.deferLinkedPath!==void 0);if(A<0){if(A===-2||A===-20)continue;throw kt(A,v)}R.symbols.walkWorkspace(A,t);try{for(;;){let x=O(),z=R.symbols.walkNext(A,x,x.length);if(z===0)break;if(z<0)throw kt(z,v);k(z);let J=0;while(J+8<=z){let Se=x[J],ye=x.readUInt32LE(J+4),Ce=J+8;if(Ce+ye>z)throw Error("Truncated native encode segment");if(Se===0){if(ye)yield x.subarray(Ce,Ce+ye)}else for(let we of Fn(x.subarray(Ce,Ce+ye),ye)){let _e=we.reason,Pe=d?performance.now():0;q(we.path,we);for(let an of W)yield an;if(V){for await(let an of V)yield an;if(I)yield Buffer.alloc(I)}if(w)yield L();if(S[_e]=(S[_e]??0)+1,E[_e]=(E[_e]??0)+we.size,d)F[_e]=(F[_e]??0)+performance.now()-Pe}J=Ce+ye}}}finally{for(let[x,z]of le){let J=R.symbols.walkCounter(A,z);D[x]=(D[x]??0)+J}R.symbols.walkClose(A)}}let b=D.summaryBytes??0;if(b)e.onFileBytes?.(b);o.entries+=D.summaryEntries??0,o.files+=D.summaryFiles??0,o.directories+=D.summaryDirs??0,o.symlinks+=D.summarySymlinks??0,o.hardlinks+=D.summaryHardlinks??0,o.uncompressedBytes+=b;let C=["none","error","type","hardlink","meta","fd"];for(let[v,A]of Object.entries(S)){let x=C[Number(v)]??`reason${v}`;f(`fallback.${x}.count`,A),f(`fallback.${x}.bytes`,E[Number(v)]??0),f(`fallback.${x}.ms`,F[Number(v)]??0)}}else if(R){let O=Buffer.allocUnsafe(262144);for(let S of[...n].sort()){if(r?.throwIfAborted(),K){if(s.has(S))continue;s.add(S)}let E=R.symbols.walkOpen(S,d);if(E<0){if(E===-2||E===-20)continue;throw kt(E,S)}try{for(;;){let F=d?performance.now():0,b=R.symbols.walkNext(E,O,O.length);if(d)H+=performance.now()-F;if(b===0)break;if(b<0)throw kt(b,S);let C=d?performance.now():0,v=Fn(O,b);if(d)Z+=performance.now()-C;for(let A of v){if(r?.throwIfAborted(),A.kind==="error")throw kt(-A.errno,A.path);q(A.path,A);for(let x of W)yield x;if(V){if(yield*V,I)yield Buffer.alloc(I)}}}}finally{if(d)for(let[F,b]of le)D[F]=(D[F]??0)+R.symbols.walkCounter(E,b);R.symbols.walkClose(E)}}}else{let O=[...n].sort().reverse();while(O.length>0){r?.throwIfAborted();let S=O.pop();if(K){if(s.has(S))continue;s.add(S)}let E;try{E=tt(S)}catch(C){let v=C.code;if(v==="ENOENT"||v==="ENOTDIR")continue;throw C}let F=q(S,{mode:E.mode,size:E.size,uid:E.uid,gid:E.gid,mtime:Te(E),nlink:E.nlink,ino:E.ino,dev:E.dev});for(let C of W)yield C;if(V){if(yield*V,I)yield Buffer.alloc(I)}if(!F)continue;let b;try{b=bt(S)}catch(C){let v=C.code;if(v==="ENOENT"||v==="ENOTDIR"||v==="EACCES")continue;throw C}b.sort();for(let C=b.length-1;C>=0;C--)O.push(j.sep==="/"&&S!=="/"?`${S}/${b[C]}`:j.join(S,b[C]))}}if(d){f("nativeWalkFfiMs",H),f("nativeWalkDecodeMs",Z),f("saveReadMs",h),f("saveLargeReadMs",p);for(let[O,S]of Object.entries(D))f(`nativeWalk.${O}`,S)}if(w)yield m.subarray(0,w);if(e.emitEnd!==!1)yield Ze;if(ie())f("iterativeWalkMs",performance.now()-Y);e.onStats?.(o)}async function*vo(e){let{workspace:t,roots:n,signal:r}=e,i=new vi(Math.max(1,parseInt(process.env.FAST_CACHE_PREFETCH??String(lo),10))),s={entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0},a=Math.max(0,parseInt(process.env.FAST_CACHE_GC_EVERY??"0",10)),o=Ci(),c=ie();if(o){yield*Wt(e);return}let l=0,d=performance.now(),h=0,p=(async()=>{let m=new Set,w=new Set,L=new Map,_=async(N)=>{r?.throwIfAborted();let M=j.resolve(N);if(w.has(M))return;w.add(M);let T;try{T=tt(M)}catch(I){let q=I.code;if(q==="ENOENT"||q==="ENOTDIR")return;throw I}if(e.linkedFilesOnly&&!T.isFile())throw Error(`Hardlinked file changed type during save: ${M}`);if(e.deferLinkedPath&&T.nlink>1&&T.isFile()){e.deferLinkedPath(M);return}let K=nt(M,t);if(m.has(K))return;if(m.add(K),T.isDirectory()){let q={name:K.endsWith("/")?K:`${K}/`,mode:T.mode&4095,uid:T.uid,gid:T.gid,size:0,mtime:Te(T),type:"dir",linkname:"",uname:"",gname:"",devmajor:0,devminor:0};s.entries++,s.directories++,e.onEntry?.(q),await i.push(q);let Y;try{Y=bt(M)}catch(R){let H=R.code;if(H==="ENOENT"||H==="ENOTDIR"||H==="EACCES")return;throw R}Y.sort();for(let R of Y)await _(j.join(M,R));return}if(T.isSymbolicLink()){let I=bi(M),q={name:K,mode:511,uid:T.uid,gid:T.gid,size:0,mtime:Te(T),type:"symlink",linkname:I,uname:"",gname:"",devmajor:0,devminor:0};s.entries++,s.symlinks++,e.onEntry?.(q),await i.push(q);return}if(!T.isFile())return;if(T.nlink>1){let I=`${T.dev}:${T.ino}`,q=L.get(I);if(q!==void 0){let Y={name:K,mode:T.mode&4095,uid:T.uid,gid:T.gid,size:0,mtime:Te(T),type:"hardlink",linkname:q,uname:"",gname:"",devmajor:0,devminor:0};s.entries++,s.hardlinks++,e.onEntry?.(Y),await i.push(Y);return}L.set(I,K)}let W=T.size,V={name:K,mode:T.mode&4095,uid:T.uid,gid:T.gid,size:W,mtime:Te(T),type:"file",linkname:"",uname:"",gname:"",devmajor:0,devminor:0,absolute:M};if(W<=co)if(o)if(c){let I=performance.now();V.data=yi(M),h+=performance.now()-I}else V.data=yi(M);else V.prefetch=yo(M),V.prefetch.catch(()=>{return});s.entries++,s.files++,e.onEntry?.(V),await i.push(V)};try{let N=[...n].sort();for(let M of N)await _(M);i.close(),f("producerMs",performance.now()-d),f("producerReadMs",h)}catch(N){throw i.close(N),N}})();function*u(m){let w=Xe(m,{paxPrefix:j.basename(m.name)||"entry"});for(let L of w.preamble)yield L;yield w.header}let y=async function*(m,w){if(w===0)return;let L=Ei(m),_=w;for await(let N of L){r?.throwIfAborted();let M=N,T=Math.min(M.length,_);if(T>0)_-=T,yield T===M.length?M:M.subarray(0,T);if(_<=0)break}if(L.destroy?.(),await L.cancel?.().catch(()=>{return}),_>0){let N=Buffer.alloc(Math.min(_,1048576));while(_>0){let M=Math.min(_,N.length);_-=M,yield N.subarray(0,M)}}},k=0,g=performance.now();try{while(!0){let m=await i.shift();if(!m)break;r?.throwIfAborted();for(let _ of u(m))yield _;if(m.type!=="file")continue;e.onFileBytes?.(m.size),s.uncompressedBytes+=m.size;let w=0;if(m.data){let _=m.data,N=Math.min(_.byteLength,m.size);if(N>0)w=N,yield N===_.byteLength?_:_.subarray(0,N)}else if(m.prefetch){let _=c?performance.now():0,N=await m.prefetch;if(c)k+=performance.now()-_;let M=Math.min(N.byteLength,m.size);if(M>0)w=M,yield M===N.byteLength?N:N.subarray(0,M)}else if(m.absolute)for await(let _ of y(m.absolute,m.size))w+=_.byteLength,yield _;if(w<m.size){let _=m.size-w,N=Buffer.alloc(Math.min(_,1048576));while(_>0){let M=Math.min(_,N.length);_-=M,yield N.subarray(0,M)}}let L=m.size%B;if(L!==0)yield Buffer.alloc(B-L);if(a>0&&++l%a===0){let _=globalThis.Bun;if(typeof _?.gc==="function")_.gc(!0)}}if(e.emitEnd!==!1)yield Ze;f("consumerMs",performance.now()-g),f("consumerReadMs",k),e.onStats?.(s)}finally{i.close(),await p.catch(()=>{return})}}function Un(e,t,n){return Wt({workspace:e.workspace,roots:t,signal:e.signal,disjointRoots:!0,linkedFilesOnly:!0,reemitParentDirs:!0,emitEnd:!1,onEntry:e.onEntry,onStats:(r)=>$t(n,r)})}function Eo(){return{entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0}}function Wn(e){try{let t=JSON.parse(ki(e,"utf8"));if(!Array.isArray(t.linkedPaths)||!t.stats)throw Error("Invalid fragment sidecar");return t}catch(t){throw Error(`Cannot read fragment metadata: ${e}`,{cause:t})}}function $t(e,t){e.entries+=t.entries,e.files+=t.files,e.directories+=t.directories,e.symlinks+=t.symlinks,e.hardlinks+=t.hardlinks,e.uncompressedBytes+=t.uncompressedBytes}function So(e){let t=0,n=[e];while(n.length>0){let r=n.pop(),i;try{i=tt(r)}catch{continue}if(i.isDirectory()){let s;try{s=bt(r)}catch{continue}for(let a of s)n.push(j.join(r,a))}else if(i.isFile())t+=i.size}return t}function _i(e,t){let n=0,r=[...e];while(r.length>0){let i=r.pop(),s;try{s=tt(i)}catch{continue}if(n+=1024,n>t)return!1;if(s.isDirectory()){let a;try{a=bt(i)}catch{continue}for(let o of a)r.push(j.join(i,o))}else if(s.isFile()){if(n+=s.size,n>t)return!1}}return!0}function Co(e,t,n,r){let i=[],s=0;for(let a=0;a<n;a++){let o=n-a;if(o===1){i.push(e.slice(s));break}let c=0;for(let y=s;y<e.length;y++)c+=t[y]??0;let l=c/o,d=a===0&&r>0?l*Math.min(1,r):l,h=[],p=0,u=e.length-(o-1);while(s<u)if(h.push(e[s]),p+=t[s]??0,s++,p>=d)break;i.push(h)}return i}function vt(e){let t=e.roots[0];if(process.env.FAST_CACHE_FRAGMENT_READY!=="1")return null;if(process.env.FAST_CACHE_PARALLEL_SAVE==="0")return null;if(!t||process.platform!=="linux"&&process.platform!=="darwin"||e.roots.length!==1)return null;let n;try{n=tt(t)}catch{return null}if(!n.isDirectory())return null;let r=bt(t).sort(),i=Math.max(2,parseInt(process.env.FAST_CACHE_PARALLEL_MIN_CHILDREN??"64",10));if(r.length<i)return null;let s=parseInt(process.env.FAST_CACHE_PARALLEL_WORKERS??"0",10),a=Math.min(s>0?s:Math.min(4,Math.max(1,so().length-1)),r.length);if(a<2)return null;let o=r.map((p)=>j.join(t,p)),c=Math.max(0,parseFloat(process.env.FAST_CACHE_FIRST_FRAME_FRACTION??"0.5")||0),l=process.env.FAST_CACHE_PARALLEL_BALANCE!=="0",d,h=[];if(l){let p=o.map(So);d=Co(o,p,a,c);let u=new Map;o.forEach((y,k)=>u.set(y,p[k])),h=d.map((y)=>y.reduce((k,g)=>k+(u.get(g)??0),0))}else{let p=Math.ceil(r.length/a);d=[];for(let u=0;u<r.length;u+=p)d.push(o.slice(u,u+p))}return{root:t,rootStat:n,children:r,groups:d,estimatedBytes:h}}async function*_o(e,t){let n=t===void 0?vt(e):t;if(!n){yield*Ht(e);return}let{root:r,rootStat:i,groups:s}=n,a=to(j.join(ao(),"fast-cache-frag-")),o=process.env.FAST_CACHE_FRAGMENT_SCRIPT||"",c=o?[o,"--write-fragment"]:["--write-fragment"],l=s.map((d,h)=>{let p=j.join(a,`${h}.tar`),u=j.join(a,`${h}.hardlinks.json`),y=io(process.execPath,[...c,p,e.workspace,...d],{env:{...process.env,FAST_CACHE_DEFERRED_HARDLINKS:u},stdio:["ignore","ignore","pipe"]}),k=[];y.stderr?.on("data",(m)=>k.push(m));let g=new Promise((m,w)=>{y.on("error",w),y.on("exit",(L)=>m(L??1))});return{child:y,output:p,sidecar:u,exited:g,stderr:k}});try{let d=nt(r,e.workspace),h={name:d.endsWith("/")?d:`${d}/`,mode:i.mode&4095,uid:i.uid,gid:i.gid,size:0,mtime:Te(i),type:"dir",linkname:"",uname:"",gname:"",devmajor:0,devminor:0},p=Xe(h,{paxPrefix:j.basename(h.name)||"entry"});for(let k of p.preamble)yield k;yield p.header;for(let k of l){let g=await k.exited;if(g!==0)throw Error(`Save fragment failed (${g}): ${Buffer.concat(k.stderr).toString("utf8").slice(-2e3)}`);let m=wi(k.output);for await(let w of m)yield w;gi(k.output,{force:!0})}let u=[],y=Eo();for(let k of l){let g=Wn(k.sidecar);$t(y,g.stats);for(let m of g.linkedPaths)u.push(m)}if(u.length)yield*Un(e,u,y);if(y.entries++,y.directories+=1,e.emitEnd!==!1)yield Ze;f("parallelFragments",s.length),f("deferredHardlinks",y.hardlinks),e.onStats?.(y)}finally{for(let d of l)if(d.child.exitCode===null)d.child.kill("SIGKILL");gi(a,{recursive:!0,force:!0})}}function Ai(e,t){if((process.platform==="linux"||process.platform==="darwin")&&e.roots.length===1&&process.env.FAST_CACHE_PARALLEL_SAVE!=="0")return Si(_o(e,t));return Ht(e)}var co=1048576,lo=64,In=61440,uo=16384,fo=32768,ho=40960,go,zt;var Vt=ke(()=>{se();mi();Pt();go=process.platform==="darwin"?{2:"ENOENT",12:"ENOMEM",13:"EACCES",20:"ENOTDIR",22:"EINVAL",24:"EMFILE",55:"ENOBUFS",62:"ELOOP",63:"ENAMETOOLONG"}:{2:"ENOENT",12:"ENOMEM",13:"EACCES",20:"ENOTDIR",22:"EINVAL",24:"EMFILE",36:"ENAMETOOLONG",40:"ELOOP",105:"ENOBUFS"};zt=pi.O_RDONLY|(pi.O_NOFOLLOW??0)});import{createWriteStream as sd,writeFileSync as ad}from"node:fs";async function Ms(e,t,n){let r=performance.now(),i=process.cpuUsage(),s=sd(e,{highWaterMark:1048576}),a=process.env.FAST_CACHE_DEFERRED_HARDLINKS,o=[],c,l={workspace:t,roots:n,disjointRoots:!0,deferLinkedPath:a?(u)=>o.push(u):void 0,emitEnd:!1,onStats:(u)=>{c=u}},d=process.env.FAST_CACHE_FRAGMENT_COMPRESSION,h=Ht(l),p=d==="zstd"||d==="gzip"?Ie(h,d==="gzip"?"gzip":"zstd-without-long"):h;try{for await(let u of p)if(!s.write(u))await new Promise((y,k)=>{s.once("drain",y),s.once("error",k)})}finally{await new Promise((u,y)=>s.end((k)=>k?y(k):u()))}if(a){let u=process.cpuUsage(i);ad(a,JSON.stringify({linkedPaths:o,cpuUserMs:u.user/1e3,cpuSystemMs:u.system/1e3,wallMs:performance.now()-r,stats:c??{entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0}}))}}var Rs=ke(()=>{Vt();Je();me()});Ae();se();Ae();se();function Ps(){let e=process.env.GITHUB_SERVER_URL;if(!e)return!1;let t=new URL(e).hostname.toLowerCase();return t!=="github.com"&&![".ghe.com",".localhost"].some((n)=>t.endsWith(n))}function Ke(){if(Ps())return"v1";return process.env.ACTIONS_CACHE_SERVICE_V2?"v2":"v1"}function Tt(){if(Ke()==="v2")return process.env.ACTIONS_RESULTS_URL||"";return process.env.ACTIONS_CACHE_URL||process.env.ACTIONS_RESULTS_URL||""}function Mt(e=process.env,t=process.platform){return t==="linux"&&e.GITHUB_ACTIONS==="true"&&e.RUNNER_ENVIRONMENT==="github-hosted"}function yr(e=process.env,t=process.platform){return t==="darwin"&&e.GITHUB_ACTIONS==="true"&&e.RUNNER_ENVIRONMENT==="github-hosted"}function wr(e=process.env,t=process.platform){return t==="win32"&&e.GITHUB_ACTIONS==="true"&&e.RUNNER_ENVIRONMENT==="github-hosted"}function ln(){if(Ke()==="v2")return!!process.env.ACTIONS_RESULTS_URL;return!!process.env.ACTIONS_CACHE_URL}var kr=["none","read","write","write-only"];function Ye(){return(process.env.ACTIONS_CACHE_MODE||"").trim().toLowerCase()}function br(e=Ye()){if(!kr.includes(e))return!0;return e==="read"||e==="write"}function vr(e=Ye()){if(!kr.includes(e))return!0;return e==="write"||e==="write-only"}function Ne(){let e=process.env.ACTIONS_RUNTIME_TOKEN;if(!e)throw Error("Unable to get the ACTIONS_RUNTIME_TOKEN env variable");return e}Ae();me();pe();se();Je();import*as Qt from"node:path";pe();se();Pt();import{spawnSync as fa}from"node:child_process";import{chmodSync as ha,closeSync as Yr,constants as xe,fchmodSync as Gr,futimesSync as qr,lstatSync as Sn,mkdirSync as ma,openSync as Dt,realpathSync as Jr,unlinkSync as pa,utimesSync as ga,writeSync as jr,writevSync as ya}from"node:fs";import{link as wa,lstat as Qe,lutimes as ka,mkdir as ba,open as Cn,realpath as _n,symlink as va,unlink as gt}from"node:fs/promises";import{availableParallelism as Ea,cpus as Sa}from"node:os";import*as U from"node:path";import{mkdtempSync as Qs,rmSync as ea,writeFileSync as ta}from"node:fs";import{createRequire as na}from"node:module";import{tmpdir as ra}from"node:os";import{join as Ur}from"node:path";import{Worker as ia}from"node:worker_threads";var bn=`// Linux x86-64 ABI. Compiled in memory by Bun's bundled TCC; no system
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
`;var Ir=`// macOS implementation of the batched small-file writer. The batch layout is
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
`;var sa=na(import.meta.url),aa=`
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
`,Wr=16,zr=16,oa=1,ca=2,vn=2147483647;function Bt(e,t){if(!Number.isSafeInteger(e)||e<0||e>vn-(t-1))throw Error("write batch too large");return e+t-1&~(t-1)}function Hr(e){return Number.isInteger(e)&&e>=0&&e<=4294967295}function $r(){if(process.platform!=="linux"||process.arch!=="x64"||typeof Bun>"u")return;let e;try{let{cc:t}=sa("bun:ffi");e=Qs(Ur(ra(),"fast-cache-"));let n=Ur(e,"write.c");return ta(n,bn,{flag:"wx"}),t({source:n,symbols:{writeBatch:{args:["ptr","i32"],returns:"i32"}}})}catch{return}finally{if(e)ea(e,{recursive:!0,force:!0})}}function Vr(e,t){let n=Kr(t),r=Buffer.from(n),i=new DataView(n),s;try{s=e.symbols.writeBatch(r,n.byteLength)}catch{s=void 0}return{buffer:r,dataOffset:i.getUint32(4,!0),results:new Int32Array(n,i.getUint32(8,!0),t.length),status:s}}function Kr(e){let t=e.length,n=0,r=0,i=0;for(let g of e){if(g.path.includes("\x00"))throw Error("write path contains NUL");if(!Number.isSafeInteger(g.size)||g.size<0||g.size>vn)throw Error("invalid write job size");if(!Number.isInteger(g.mode)||g.mode<0||g.mode>65535)throw Error("invalid write job mode");let m=0;for(let w of g.chunks)if(m+=w.length,!Number.isSafeInteger(m)||m>g.size)throw Error("write job chunk size mismatch");if(m!==g.size)throw Error("write job chunk size mismatch");if(n+=Buffer.byteLength(g.path)+1,r+=g.size,r>vn)throw Error("write batch too large");if(!Hr(g.mtime))i++}let s=Wr+t*zr,a=Bt(s+n,8),o=Bt(a+r,4),c=Bt(o+t*4,8),l=new ArrayBuffer(Bt(c+i*8,8)),d=new DataView(l),h=new Uint8Array(l),p=Buffer.from(l);d.setUint32(0,t,!0),d.setUint32(4,a,!0),d.setUint32(8,o,!0);let u=s,y=a,k=c;for(let g=0;g<t;g++){let m=e[g],w=Wr+g*zr,L=Buffer.byteLength(m.path),_=Hr(m.mtime);if(p.write(m.path,u,L,"utf8"),h[u+L]=0,d.setUint32(w,u,!0),d.setUint32(w+4,m.size,!0),d.setUint16(w+8,m.mode,!0),_)d.setUint16(w+10,m.size>0?oa:0,!0),d.setUint32(w+12,m.mtime,!0);else d.setUint16(w+10,ca,!0),d.setUint32(w+12,k,!0),d.setFloat64(k,m.mtime,!0),k+=8;u+=L+1;for(let N of m.chunks)h.set(N,y),y+=N.length;m.chunks.length=0}return l}var da=1048576,la=67108864,ua=256;class En{workers=[];queue=[];batchSize;maxPending;maxPendingBytes;capacityWaiters=[];pending=0;pendingBytes=0;closed=!1;diag;constructor(e,t={}){let n=t.wide===!0,r=Math.max(1,e);if(this.diag=process.env.FAST_CACHE_WRITE_DIAG==="1"?{workers:r,batchSize:0,enqueuedJobs:0,queueDepthMax:0,pendingMax:0,capacityWaits:0,capacityWaitMs:0,dispatchBatches:0,workerBatchCount:0,workerBatchMs:0,workerBatchMaxMs:0,workerFiles:0,workerJsFiles:0,workerNativeFiles:0,workerOverwrites:0,workerUnlinks:0,workerChmods:0,workerFutimens:0,workerCreateMs:0,workerWriteMs:0,workerMetaMs:0,workerCloseMs:0,postMessageMs:0,closeWaitMs:0}:void 0,this.batchSize=Math.max(1,t.batchSize??(n?ua:process.platform==="linux"?64:32)),this.maxPending=Math.max(1,t.maxPending??(n?1024:256)),this.maxPendingBytes=n?la:Number.POSITIVE_INFINITY,this.diag)this.diag.batchSize=this.batchSize;for(let i=0;i<r;i++)try{let s=process.env.FAST_CACHE_NATIVE_WRITE,a=new ia(aa,{eval:!0,workerData:typeof Bun>"u"?void 0:process.platform==="linux"&&process.arch==="x64"?s==="0"?void 0:bn:process.platform==="darwin"&&s==="1"?Ir:void 0}),o={worker:a,busy:!1,dead:!1,jobs:[]};a.on("message",(l)=>{if(this.diag){if(o.dispatchStartedAt!==void 0){let p=performance.now()-o.dispatchStartedAt;this.diag.workerBatchCount++,this.diag.workerBatchMs+=p,this.diag.workerBatchMaxMs=Math.max(this.diag.workerBatchMaxMs,p),o.dispatchStartedAt=void 0}let h=l.__diag;if(h)this.diag.workerFiles+=h.files??0,this.diag.workerJsFiles+=h.jsFiles??0,this.diag.workerNativeFiles+=h.nativeFiles??0,this.diag.workerOverwrites+=h.overwrites??0,this.diag.workerUnlinks+=h.unlinks??0,this.diag.workerChmods+=h.chmods??0,this.diag.workerFutimens+=h.futimens??0,this.diag.workerCreateMs+=h.createMs??0,this.diag.workerWriteMs+=h.writeMs??0,this.diag.workerMetaMs+=h.metaMs??0,this.diag.workerCloseMs+=h.closeMs??0}let d=o.jobs;o.jobs=[],o.busy=!1;for(let h=0;h<d.length;h++){let p=l[h];d[h].onDone(p===void 0?void 0:Error(p)),this.pending--,this.pendingBytes-=d[h].job.size}this.wakeCapacity(),this.dispatch()});let c=(l)=>{o.dead=!0;for(let d of o.jobs)d.onDone(l),this.pending--,this.pendingBytes-=d.job.size;if(o.jobs=[],o.busy=!1,!this.available)this.failQueued(l);this.wakeCapacity(),this.dispatch()};a.on("error",c),a.on("exit",()=>c(Error("write worker exited"))),this.workers.push(o)}catch{break}}get available(){return!this.closed&&this.workers.some((e)=>!e.dead)}enqueue(e,t){if(!this.available){t(Error("write pool unavailable"));return}if(!this.hasCapacity(e.size))return this.waitForCapacity(e,t);if(this.pending++,this.pendingBytes+=e.size,this.queue.push({job:e,onDone:t}),this.diag)this.diag.enqueuedJobs++,this.diag.queueDepthMax=Math.max(this.diag.queueDepthMax,this.queue.length),this.diag.pendingMax=Math.max(this.diag.pendingMax,this.pending);this.dispatch()}hasCapacity(e){if(this.pending>=this.maxPending)return!1;return this.pending===0||this.pendingBytes+e<=this.maxPendingBytes}async waitForCapacity(e,t){while(this.available&&!this.hasCapacity(e.size))if(this.diag){let n=performance.now();this.diag.capacityWaits++,await new Promise((r)=>this.capacityWaiters.push({size:e.size,resolve:r})),this.diag.capacityWaitMs+=performance.now()-n}else await new Promise((n)=>this.capacityWaiters.push({size:e.size,resolve:n}));return this.enqueue(e,t)}wakeCapacity(){while(this.capacityWaiters.length>0&&this.hasCapacity(this.capacityWaiters[0].size))this.capacityWaiters.shift().resolve()}dispatch(){if(this.closed)return;for(let e of this.workers){if(e.busy||e.dead)continue;if(this.queue.length===0)return;let t=Math.min(this.batchSize,this.queue.length),n=0;for(let i=0;i<t;i++){let s=this.queue[i].job.size;if(i&&n+s>da){t=i;break}n+=s}if(process.platform==="linux"&&t<this.queue.length){let i=this.queue[t].job.path,s=i.slice(0,i.lastIndexOf("/")+1),a=t;while(a>t/2&&this.queue[a-1].job.path.startsWith(s))a--;if(a>t/2)t=a}let r=this.queue.splice(0,t);if(e.busy=!0,e.jobs=r,this.diag)this.diag.dispatchBatches++,e.dispatchStartedAt=performance.now();try{let i=Kr(r.map((s)=>s.job));if(this.diag){let s=performance.now();e.worker.postMessage(i,[i]),this.diag.postMessageMs+=performance.now()-s}else e.worker.postMessage(i,[i])}catch(i){if(this.diag)e.dispatchStartedAt=void 0;e.busy=!1,e.jobs=[];for(let s of r)s.onDone(i),this.pending--,this.pendingBytes-=s.job.size;this.wakeCapacity()}}}failQueued(e){for(let t of this.queue.splice(0))t.onDone(e),this.pending--,this.pendingBytes-=t.job.size}async close(){let e=this.diag?performance.now():0;if(this.closed=!0,this.failQueued(Error("write pool closed")),this.wakeCapacity(),await Promise.allSettled(this.workers.map((t)=>t.worker.terminate())),this.diag)this.diag.closeWaitMs=performance.now()-e;this.workers.length=0}}var An=new Map,Xr=!1;function Ln(e){if(!Xr)Xr=!0,process.on("exit",()=>{for(let[r,i]of An)process.stderr.write(`leaked FileHandle fd=${r}
${i}
`)});let t=e.fd;An.set(t,Error(`opened fd ${t}`).stack??"");let n=e.close.bind(e);return e.close=async()=>(An.delete(t),n()),e}var Ca=16777216,It=Promise.resolve(),Zr=64,_a=128,Qr=4e4,Aa=1048576,Ut=4194304,La=4194304,xa=/(?:^|\/)\.{1,2}(?:\/|$)|^\/|\/\/|\/$|\0/,xn=xe.O_NOFOLLOW??0,Ta=8,Ma="/usr/bin/chattr";function Ra(e,t){if(process.platform!=="linux")return{status:null,error:Error("chattr is only available on Linux")};let n=fa(e,t,{stdio:"ignore",windowsHide:!0});return{status:n.status,error:n.error}}function yt(){return process.platform==="win32"}function Na(e){let t=e.replace(/\//g,"\\");if(/^(\\\\[?.]\\)/.test(t)||t.includes("\\\\.\\"))return"Unsafe Windows device path";let n=t.split("\\");for(let r=0;r<n.length;r++){let i=n[r];if(!i||i==="."||i==="..")continue;if(i.endsWith(".")||i.endsWith(" "))return"Unsafe Windows path component";let s=r===0&&/^[a-zA-Z]:$/.test(i);if(!s&&i.includes(":"))return"Unsafe Windows path component";if(s)continue;let a=i.split(".")[0].toLowerCase();if(/^(con|prn|aux|nul|com[1-9]|lpt[1-9])$/.test(a))return"Reserved Windows device name"}return}function Oa(e){let t=U.resolve(e);if(yt())t=t.toLowerCase();return t}function de(e,t){let n=e,r=t;if(yt())n=n.toLowerCase(),r=r.toLowerCase();if(n===r)return!0;let i=r.endsWith(U.sep)?r:`${r}${U.sep}`;return n.startsWith(i)}class Tn{destination;allowedRoots;concurrency;maxBuffered;umask;signal;onEntry;onWarning;deferDirectoryMetadata;blockedSymlinks;fastTar;onDeferredHardlink;state="header";remainder=Buffer.alloc(0);parsedBytes=0;currentFile;remainingData=0;remainingPadding=0;fileWritten=0;meta;pendingPax;globalPax=new Map;pendingLongName;pendingLongLink;activeFiles=0;pendingFiles=0;completedFiles=0;gcEvery=Math.max(0,parseInt(process.env.FAST_CACHE_GC_EVERY??"10000",10));bufferedBytes=0;slotWaiters=[];bufferWaiters=[];drainWaiters=[];firstError;dirSafe=new Set;lastDir="";lastDirSync="";dirPromises=new Map;symlinkParents=new Set;canonicalRootsPromise;canonicalRootsSyncCache;syncLimit;writeWorkers;writeWorkersAuto;wide=!1;archiveBytes;smallFiles=0;writePool;pendingHardlinks=[];pendingHardlinkTargets=new Map;hardlinkConcurrency;hardlinkSourceMs=0;hardlinkSafetyMs=0;hardlinkTargetPrepMs=0;hardlinkLinkMs=0;finishWriterWaitMs=0;finishHardlinkMs=0;finishDirMetaMs=0;openHandles=0;dirMeta=new Map;inlineJobs=[];inlineNative;inlineNativeChecked=!1;inlineFiles=0;inlineBytes=0;inlineHostCache;noatimeRoots;noatimeSpawn;onDirectoryCreated;noatimeCalls=0;noatimeWarned=!1;onFirstFileStart;onFirstFileOpen;firstFileStarted=!1;firstFileOpened=!1;stats={entries:0,files:0,directories:0,symlinks:0,hardlinks:0,skipped:0,fileBytes:0,maxBufferedBytes:0,maxActiveFiles:0,inlineNativeFiles:0,noatimeRoots:0};constructor(e){this.destination=U.resolve(e.destination);let t=[this.destination,...e.allowedRoots??[]].map(Oa);this.allowedRoots=[...new Set(t)],this.concurrency=Math.max(1,e.concurrency??64),this.maxBuffered=Math.max(1048576,e.maxBufferedBytes??134217728),this.umask=e.umask??process.umask(),this.signal=e.signal,this.onEntry=e.onEntry,this.onWarning=e.onWarning,this.deferDirectoryMetadata=e.deferDirectoryMetadata===!0,this.blockedSymlinks=(e.blockedSymlinks??[]).map((c)=>U.isAbsolute(c)?U.normalize(c):U.resolve(this.destination,c)),this.fastTar=e.fastTar===!0,this.onDeferredHardlink=e.onDeferredHardlink;let n=parseInt(process.env.FAST_CACHE_HARDLINK_CONCURRENCY??"",10);this.hardlinkConcurrency=Number.isFinite(n)&&n>0?Math.min(64,Math.floor(n)):Math.min(32,this.concurrency);let r=e.noatimeRoots;this.noatimeRoots=r&&r.length>0?new Set(r.map((c)=>U.resolve(c))):void 0,this.noatimeSpawn=e.noatimeSpawn??Ra,this.onDirectoryCreated=e.onDirectoryCreated,this.onFirstFileStart=e.onFirstFileStart,this.onFirstFileOpen=e.onFirstFileOpen;let i=process.platform==="win32"?4:process.platform==="darwin"?4:process.platform==="linux"?2:0,s=process.env.FAST_CACHE_WRITE_WORKERS;this.writeWorkersAuto=s===void 0||s==="auto";let a=Math.max(0,parseInt(s&&s!=="auto"?s:String(i),10));this.writeWorkers=a;let o=process.env.FAST_CACHE_SYNC_EXTRACT_LIMIT;this.syncLimit=o!==void 0?Math.max(0,parseInt(o,10)):a>0?262144:0}checkAllowedResolved(e,t){if(e.includes("\x00"))throw new P(`Tar entry contains a NUL byte: ${JSON.stringify(t)}`);if(yt()){if(/^[a-zA-Z]:/.test(t)||t.startsWith("//")||t.startsWith("\\\\")){if(!this.allowedRoots.some((n)=>de(e,n)))throw new P(`Tar entry escapes allowed roots: ${t}`)}}if(!this.allowedRoots.some((n)=>de(e,n)))throw new P(`Tar entry escapes allowed roots: ${t}`)}resolveEntryTarget(e){if(!e)throw new P("Tar entry has an empty name");if(yt()){let n=Na(e);if(n)throw new P(`${n}: ${e}`)}let t;if(U.sep==="/"&&this.destination!=="/"&&!xa.test(e))t=`${this.destination}/${e}`;else{let n=yt()?e.replace(/\//g,"\\"):e;t=U.isAbsolute(n)?U.normalize(n):U.resolve(this.destination,n),this.checkAllowedResolved(t,e)}for(let n of this.blockedSymlinks)if(t!==n&&de(t,n))throw new P(`Tar entry is below an archive symlink: ${e}`);return t}isBoundaryOrAncestor(e){if(de(this.destination,e))return!0;for(let t of this.allowedRoots)if(de(t,e))return!0;return!1}get openFileHandles(){return this.openHandles}setFastTar(e){this.fastTar=e,this.refreshWide()}setArchiveBytes(e){this.archiveBytes=e,this.refreshWide()}adaptiveLargeFramed(){return this.writeWorkersAuto&&this.fastTar&&this.archiveBytes!==void 0&&this.archiveBytes>=La&&process.platform==="linux"&&process.arch==="x64"&&typeof Bun<"u"&&Ea()>=4}refreshWide(){this.wide=this.adaptiveLargeFramed()}workerCount(){if(!this.adaptiveLargeFramed())return this.writeWorkers;return Math.max(this.writeWorkers,4)}canonicalRoots(){return this.canonicalRootsPromise??=(async()=>{let e=[];for(let t of this.allowedRoots)try{e.push(await _n(t))}catch{e.push(t)}return e})(),this.canonicalRootsPromise}canonicalRootsSync(){if(!this.canonicalRootsSyncCache){let e=[];for(let t of this.allowedRoots)try{e.push(Jr(t))}catch{e.push(t)}this.canonicalRootsSyncCache=e}return this.canonicalRootsSyncCache}ensureParentSync(e){if(!this.wide||U.sep!=="/"){this.ensureDirSync(U.dirname(e));return}let t=e.lastIndexOf("/");if(t<=0){this.ensureDirSync(U.dirname(e));return}let n=e.slice(0,t);if(this.hasSymlinkAncestor(n))throw new P(`Refusing to write through archive-created symlink: ${n}`);if(n===this.lastDirSync)return;if(this.dirSafe.has(n)){this.lastDirSync=n;return}this.ensureDirSync(n)}hasSymlinkAncestor(e){if(this.symlinkParents.size===0)return!1;for(let t of this.symlinkParents)if(de(e,t))return!0;return!1}invalidateDirectoryState(e){let t=U.resolve(e),n=(r)=>{let i=U.resolve(r);return i===t||de(i,t)};for(let r of[...this.dirSafe])if(n(r))this.dirSafe.delete(r);if(this.lastDirSync&&n(this.lastDirSync))this.lastDirSync="";if(this.lastDir&&n(this.lastDir))this.lastDir="";for(let r of[...this.dirPromises.keys()])if(n(r))this.dirPromises.delete(r);for(let r of[...this.dirMeta.keys()])if(n(r))this.dirMeta.delete(r)}async drainPendingFiles(){this.flushInline();while(this.pendingFiles>0)await new Promise((e)=>this.drainWaiters.push(e))}maybeApplyNoatime(e){if(!this.noatimeRoots?.has(e))return;if(this.noatimeCalls>=Ta)return;this.noatimeCalls++;let t;try{t=this.noatimeSpawn(Ma,["+A",e])}catch(n){t={status:null,error:n}}if(t.error||t.status!==0){if(!this.noatimeWarned){this.noatimeWarned=!0;let n=t.error?.message??`chattr exited with ${t.status}`;this.onWarning?.(`Could not set no-atime on ${e}: ${n}`)}return}this.stats.noatimeRoots++}notifyDirectoryCreated(e){if(!this.onDirectoryCreated)return;try{this.onDirectoryCreated(e)}catch{}}ensureDirSync(e){if(e===this.lastDirSync&&!this.hasSymlinkAncestor(U.resolve(e)))return;let t=U.resolve(e);if(t===U.parse(t).root){this.dirSafe.add(t),this.lastDirSync=e;return}if(this.hasSymlinkAncestor(t))throw new P(`Refusing to write through archive-created symlink: ${t}`);if(this.dirSafe.has(t)){this.lastDirSync=e;return}let n=U.dirname(t);if(n!==t)this.ensureDirSync(n);try{ma(t),this.dirSafe.add(t),this.lastDirSync=e,this.maybeApplyNoatime(t),this.notifyDirectoryCreated(t);return}catch(i){if(i.code!=="EEXIST")throw i}let r=Sn(t);if(r.isSymbolicLink()){if(!this.isBoundaryOrAncestor(t)){let i=Jr(t);if(!this.canonicalRootsSync().some((s)=>de(i,s)))throw new P(`Directory symlink points outside allowed roots: ${t}`)}}else if(!r.isDirectory())throw new P(`Expected a directory at ${t}`);this.dirSafe.add(t),this.lastDirSync=e}async ensureDir(e){if(e===this.lastDir&&!this.hasSymlinkAncestor(U.resolve(e)))return;let t=U.resolve(e);if(t===U.parse(t).root){this.dirSafe.add(t),this.lastDir=e;return}if(this.hasSymlinkAncestor(t))throw new P(`Refusing to write through archive-created symlink: ${t}`);if(this.dirSafe.has(t)){this.lastDir=e;return}let n=this.dirPromises.get(t);if(n)return n;let r=U.dirname(t),i=(async()=>{if(r!==t)await this.ensureDir(r);try{await ba(t),this.dirSafe.add(t),this.lastDir=e,this.maybeApplyNoatime(t),this.notifyDirectoryCreated(t);return}catch(a){if(a.code!=="EEXIST")throw a}let s=await Qe(t);if(s.isSymbolicLink()){if(!this.isBoundaryOrAncestor(t)){let a=await _n(t);if(!(await this.canonicalRoots()).some((c)=>de(a,c)))throw new P(`Directory symlink points outside allowed roots: ${t}`)}}else if(!s.isDirectory())throw new P(`Expected a directory at ${t}`);this.dirSafe.add(t),this.lastDir=e})();this.dirPromises.set(t,i);try{await i}finally{this.dirPromises.delete(t)}}async acquireSlot(){while(this.activeFiles>=this.concurrency)await new Promise((e)=>this.slotWaiters.push(e));if(this.activeFiles++,this.activeFiles>this.stats.maxActiveFiles)this.stats.maxActiveFiles=this.activeFiles}releaseSlot(){this.activeFiles--,this.slotWaiters.shift()?.()}async throttle(){while(this.bufferedBytes>this.maxBuffered)await new Promise((e)=>this.bufferWaiters.push(e))}notifyWrite(e){if(this.bufferedBytes-=e,this.bufferedBytes>this.stats.maxBufferedBytes)this.stats.maxBufferedBytes=this.bufferedBytes;if(this.bufferedBytes<=this.maxBuffered){let t=this.bufferWaiters.splice(0);for(let n of t)n()}}fail(e){if(!this.firstError)this.firstError=e}pendingFileDone(){if(this.pendingFiles--,this.completedFiles++,this.gcEvery>0&&this.completedFiles%this.gcEvery===0&&typeof globalThis.Bun?.gc==="function")globalThis.Bun.gc(!0);if(this.pendingFiles===0){let e=this.drainWaiters.splice(0);for(let t of e)t()}}startFile(e,t){if(this.supersedePendingHardlinks(t),!this.firstFileStarted)this.firstFileStarted=!0,this.onFirstFileStart?.();let n=(e.mode||420)&~this.umask,r={target:t,mode:n,mtime:e.mtime,size:e.size,chunks:[],buffered:0,written:0,needsChmod:!1,done:!1,sync:!1,ready:It,flushing:It};this.currentFile=r,this.fileWritten=0,this.remainingData=e.size,this.remainingPadding=(B-e.size%B)%B,this.pendingFiles++;let i=this.syncLimit>0&&e.size<=this.syncLimit;if(r.sync=i,i)return;let s=(async()=>{await this.ensureDir(U.dirname(t)),await this.acquireSlot();let a=xe.O_WRONLY|xe.O_CREAT|xe.O_EXCL|xn;try{try{if(r.handle=Ln(await Cn(t,a,n)),this.openHandles++,!this.firstFileOpened)this.firstFileOpened=!0,this.onFirstFileOpen?.()}catch(o){let c=o.code;if(c==="EEXIST"||c==="ELOOP"){let l=await Qe(t).catch(()=>{return});if(l?.isDirectory()&&!l.isSymbolicLink())throw new P(`Cannot replace directory with file: ${t}`);if(l){if(await gt(t),this.invalidateDirectoryState(t),r.handle=Ln(await Cn(t,a,n)),this.openHandles++,!this.firstFileOpened)this.firstFileOpened=!0,this.onFirstFileOpen?.()}else if(r.handle=Ln(await Cn(t,a,n)),this.openHandles++,!this.firstFileOpened)this.firstFileOpened=!0,this.onFirstFileOpen?.()}else throw o}if((n&3584)!==0)r.needsChmod=!0}catch(o){throw this.fail(o),this.releaseSlot(),this.pendingFileDone(),o}})();r.ready=s,s.catch(()=>{})}async flushJob(e){if(e.chunks.length===0)return;if(await e.ready,!e.handle)throw new P(`Failed to open ${e.target}`);let t=e.chunks;e.chunks=[];let n=e.buffered;e.buffered=0;try{if(t.length===1){let r=t[0];await e.handle.write(r,0,r.byteLength,null)}else{let r=e.handle;if(typeof r.writev==="function")await r.writev(t);else for(let i of t)await e.handle.write(i,0,i.byteLength,null)}}finally{this.notifyWrite(n)}}writeData(e){let t=this.currentFile;if(!t)throw new P("Tar data appeared without a file header");if(t.sync){t.chunks.push(e),t.buffered+=e.byteLength,t.written+=e.byteLength;return}return this.writeDataAsync(t,e)}async writeDataAsync(e,t){if(e.chunks.push(t),e.buffered+=t.byteLength,e.written+=t.byteLength,this.bufferedBytes+=t.byteLength,this.bufferedBytes>this.stats.maxBufferedBytes)this.stats.maxBufferedBytes=this.bufferedBytes;if(e.buffered>=4194304)e.flushing=e.flushing.then(()=>this.flushJob(e)),await e.flushing;if(this.bufferedBytes>this.maxBuffered)await this.throttle()}endFileData(){let e=this.currentFile;if(!e)return;if(this.currentFile=void 0,e.sync){if(e.written!==e.size){this.fail(new P(`Truncated data for ${e.target}: expected ${e.size}, got ${e.written}`)),this.pendingFileDone();return}if(this.writePool?.available){e.done=!0;try{return this.ensureParentSync(e.target),this.writePool.enqueue({path:e.target,chunks:e.chunks,size:e.size,mode:e.mode,mtime:e.mtime},this.workerDone)?.catch(this.workerDone)}catch(n){this.fail(n),this.pendingFileDone()}return}try{this.finishSyncFile(e)}catch(n){this.fail(n)}finally{this.pendingFileDone()}return}let t=(async()=>{await e.ready;try{if(await e.flushing,await this.flushJob(e),e.written!==e.size)throw new P(`Truncated data for ${e.target}: expected ${e.size}, got ${e.written}`);if(e.handle){if(e.needsChmod)await e.handle.chmod(e.mode);let n=e.mtime<0?new Date(e.mtime*1e3):e.mtime;await e.handle.utimes(n,n)}}finally{if(e.handle){let n=e.handle;e.handle=void 0,await n.close().catch(()=>{return}),this.openHandles--}}})().catch((n)=>{this.fail(n)}).finally(()=>{this.releaseSlot(),this.pendingFileDone()})}workerDone=(e)=>{if(e)this.fail(e);this.pendingFileDone()};finishSyncFile(e){if(e.done)return;if(e.done=!0,e.written!==e.size)throw new P(`Truncated data for ${e.target}: expected ${e.size}, got ${e.written}`);this.ensureParentSync(e.target);let t=xe.O_WRONLY|xe.O_CREAT|xe.O_EXCL|xn,n,r=!1;try{try{n=Dt(e.target,t,e.mode)}catch(i){let s=i.code;if(s!=="EEXIST"&&s!=="ELOOP")throw i;let a=(()=>{try{return Sn(e.target)}catch{return}})();if(a?.isDirectory()&&!a.isSymbolicLink())throw new P(`Cannot replace directory with file: ${e.target}`);if(a)pa(e.target),this.invalidateDirectoryState(e.target),n=Dt(e.target,t,e.mode);else n=Dt(e.target,t,e.mode)}if(!this.firstFileOpened)this.firstFileOpened=!0,this.onFirstFileOpen?.();if((e.mode&3584)!==0)r=!0;try{if(e.chunks.length===1)jr(n,e.chunks[0]);else if(e.chunks.length>1)try{ya(n,e.chunks)}catch(s){let a=s.code;if(a!=="ENOSYS"&&a!=="EINVAL"&&a!=="ENOTSUP")throw s;for(let o of e.chunks)jr(n,o)}if(r)Gr(n,e.mode);let i=e.mtime<0?new Date(e.mtime*1e3):e.mtime;qr(n,i,i)}finally{Yr(n)}}catch(i){throw i}}inlineHost(){if(this.inlineHostCache===void 0)this.inlineHostCache=process.platform==="linux"&&process.arch==="x64"&&typeof Bun<"u"&&/intel/i.test(Sa()[0]?.model??"");return this.inlineHostCache}inlineEligible(){if(!this.fastTar||this.inlineFiles>=Qr)return!1;let e=this.archiveBytes;if(e===void 0||e<=0||e>Aa)return!1;if(!this.writeWorkersAuto||this.syncLimit<=0)return!1;return this.inlineHost()}inlineNativeReady(){if(!this.inlineNativeChecked)this.inlineNativeChecked=!0,this.inlineNative=$r();return this.inlineNative!==void 0}inlineEntry(e){return!this.onEntry&&e<=Ut&&this.inlineEligible()&&this.inlineNativeReady()}enqueueInline(e){if(this.inlineBytes>0&&this.inlineBytes+e.size>Ut)this.flushInline();if(this.inlineJobs.push(e),this.inlineBytes+=e.size,this.inlineFiles++,this.inlineBytes>=Ut||this.inlineJobs.length>=_a||this.inlineFiles>=Qr)this.flushInline()}finishInlineJob(e,t){this.finishSyncFile({target:e.path,mode:e.mode,mtime:e.mtime,size:e.size,chunks:[t],buffered:t.byteLength,written:e.size,needsChmod:!1,done:!1,sync:!0,ready:It,flushing:It})}flushInline(){let e=this.inlineJobs;if(e.length===0)return;this.inlineJobs=[],this.inlineBytes=0;let t;try{t=Vr(this.inlineNative,e)}catch(r){for(let i=0;i<e.length;i++)this.fail(r),this.pendingFileDone();return}if(t.status!==void 0&&t.status<0){let r=Error(`Invalid write batch layout (${t.status})`);for(let i=0;i<e.length;i++)this.fail(r),this.pendingFileDone();return}let n=t.dataOffset;for(let r=0;r<e.length;r++){let i=e[r],s=t.buffer.subarray(n,n+i.size);n+=i.size;let a=t.status===void 0?1:t.results[r];if(a===0){this.stats.inlineNativeFiles++,this.pendingFileDone();continue}if(a<0){this.fail(Error(`Cannot write ${i.path} (errno ${-a})`)),this.pendingFileDone();continue}try{this.finishInlineJob(i,s)}catch(o){this.fail(o)}this.pendingFileDone()}}async handleDirectory(e,t){if(this.supersedePendingHardlinks(t),this.syncLimit>0)this.ensureDirSync(t);else await this.ensureDir(t);if(this.stats.directories++,!this.deferDirectoryMetadata)this.dirMeta.set(t,{mode:e.mode,mtime:e.mtime})}async handleSymlink(e,t){if(this.supersedePendingHardlinks(t),await this.ensureDir(U.dirname(t)),await this.drainPendingFiles(),this.isBoundaryOrAncestor(t))throw new P(`Cannot replace a trusted path boundary with symlink: ${t}`);try{let n=await Qe(t);if(n.isDirectory()&&!n.isSymbolicLink())throw new P(`Cannot replace directory with symlink: ${t}`);await gt(t),this.invalidateDirectoryState(t)}catch(n){if(n.code!=="ENOENT")throw n}await va(e.linkname,t);try{await ka(t,e.mtime,e.mtime)}catch(n){let r=n.code;if(r!=="ENOSYS"&&r!=="EPERM"&&r!=="ENOTSUP")throw n}this.invalidateDirectoryState(t),this.symlinkParents.add(t),this.stats.symlinks++}async handleHardlink(e,t){let n=this.resolveEntryTarget(e.linkname);await this.ensureDir(U.dirname(t));let r={target:t,linkTarget:n,rank:this.pendingHardlinks.length,superseded:!1};this.pendingHardlinks.push(r);let i=this.pendingHardlinkTargets.get(t);if(i)i.push(r);else this.pendingHardlinkTargets.set(t,[r]);this.stats.hardlinks++}supersedePendingHardlinks(e){let t=this.pendingHardlinkTargets.get(e);if(!t)return;for(let n of t)n.superseded=!0;this.pendingHardlinkTargets.delete(e)}async handleEntry(e){if(this.stats.entries++,this.onEntry?.(e),!this.fastTar&&e.sparse)throw new P(`Sparse tar entries are not supported: ${e.name}`);if(e.type==="pax"||e.type==="globalPax"||e.type==="longname"||e.type==="longlink")return;let t;try{t=this.resolveEntryTarget(e.name)}catch(n){throw n}switch(e.type){case"dir":await this.handleDirectory(e,t);return;case"symlink":await this.handleSymlink(e,t);return;case"hardlink":await this.handleHardlink(e,t);return;case"fifo":case"char":case"block":this.stats.skipped++,this.onWarning?.(`Skipping special file in cache archive: ${e.name}`);return;case"file":this.startFile(e,t),this.stats.files++;return}}beginMeta(e){if(e.size>Ca)throw new P(`Tar metadata entry is too large (${e.size} bytes)`);if(this.meta={entry:e,remaining:e.size,padding:(B-e.size%B)%B,chunks:[],collected:0},this.state=e.size===0?"header":"meta",e.size===0)this.applyMeta()}applyMeta(){let e=this.meta;if(!e)return;this.meta=void 0;let t=Buffer.concat(e.chunks,e.collected);switch(e.entry.type){case"globalPax":{for(let[n,r]of yn(t))this.globalPax.set(n,r);break}case"pax":{let n=new Map(this.globalPax);for(let[r,i]of yn(t))n.set(r,i);this.pendingPax=n;break}case"longname":this.pendingLongName=t.toString("utf8").replace(/\0.*$/s,"");break;case"longlink":this.pendingLongLink=t.toString("utf8").replace(/\0.*$/s,"");break}}consumeMeta(e){let t=this.meta,n=Math.min(t.remaining,e.byteLength);if(n>0)t.chunks.push(Buffer.from(e.subarray(0,n))),t.collected+=n,t.remaining-=n;if(t.remaining===0)this.applyMeta(),this.remainingPadding=(B-t.collected%B)%B,this.state=this.remainingPadding>0?"padding":"header"}beginEntryFromHeader(e,t){let r=Br(e,this.parsedBytes-B,!this.fastTar).entry;if(this.fastTar){if(r.type==="globalPax"||r.type==="longname"||r.type==="longlink")throw new P(`Fast archive contains unsupported metadata entry: ${r.type}`)}if(r.type==="pax"||r.type==="globalPax"||r.type==="longname"||r.type==="longlink"){this.beginMeta(r);return}if(this.pendingLongName!==void 0)r.name=this.pendingLongName;if(this.pendingLongLink!==void 0)r.linkname=this.pendingLongLink;if(this.pendingPax)r=Dr(r,this.pendingPax);if(this.pendingLongName=void 0,this.pendingLongLink=void 0,this.pendingPax=void 0,!this.fastTar&&r.type==="file"&&r.sparse)throw new P(`Sparse tar entries are not supported: ${r.name}`);if(this.remainingData=r.size,this.fileWritten=0,this.remainingPadding=(B-r.size%B)%B,r.type==="file"){this.startFile(r,this.resolveEntryTarget(r.name));let i=t-r.size-this.remainingPadding;if(!this.inlineEntry(r.size)&&!this.writePool&&this.writeWorkers>0&&this.currentFile?.sync&&(this.fastTar||++this.smallFiles>Zr||i>Zr*1024))this.writePool=new En(this.workerCount(),this.wide?{wide:!0}:void 0);if(this.stats.entries++,this.onEntry?.(r),this.stats.files++,this.state=r.size>0?"data":"padding",r.size===0)return this.endFileData()}else return this.state="padding",this.handleEntry(r)}async write(e){if(this.firstError)throw this.firstError;if(this.state==="done")return;this.signal?.throwIfAborted();try{let t=Buffer.isBuffer(e)?e:Buffer.from(e.buffer,e.byteOffset,e.byteLength),n=0;if(this.remainder.length>0){let r=B-this.remainder.length;if(t.length<r){this.remainder=Buffer.concat([this.remainder,t]);return}let i=Buffer.concat([this.remainder,t.subarray(0,r)]);if(this.remainder=Buffer.alloc(0),n=r,this.parsedBytes+=B,gn(i)){this.state="done";return}if(this.inlineJobs.length>0)this.flushInline();let s=this.beginEntryFromHeader(i,t.length-n);if(s)await s}while(n<t.length){if(this.firstError)throw this.firstError;switch(this.state){case"header":{if(t.length-n<B){this.remainder=Buffer.from(t.subarray(n)),n=t.length;break}let i=!this.onEntry&&this.inlineEligible()&&this.inlineNativeReady();if(this.fastTar&&!this.onEntry&&!this.pendingPax&&(i||this.writePool?.available)&&t[n+156]===48&&!t[n+345]){let o=ue(t,n+124,12),c=n+B+Math.ceil(o/B)*B,l=i&&o<=Ut;if(o>=0&&o<=this.syncLimit&&c<=t.length&&(l||this.writePool?.available)){let d=t.indexOf(0,n),h=t.toString("utf8",n,d<0?n+100:Math.min(n+100,d)),p=this.resolveEntryTarget(h);this.ensureParentSync(p);let u=ue(t,n+100,8)&4095||420,y=ue(t,n+136,12),k=t.subarray(n+B,n+B+o);if(this.stats.entries++,this.stats.files++,this.stats.fileBytes+=o,this.parsedBytes+=B,this.pendingFiles++,n=c,l){this.enqueueInline({path:p,chunks:[k],size:o,mode:u&~this.umask,mtime:y});break}let g=this.writePool.enqueue({path:p,chunks:[k],size:o,mode:u&~this.umask,mtime:y},this.workerDone);if(g)await g.catch(this.workerDone);break}}let s=t.subarray(n,n+B);if(n+=B,this.parsedBytes+=B,gn(s)){this.state="done";break}if(this.inlineJobs.length>0)this.flushInline();let a=this.beginEntryFromHeader(s,t.length-n);if(a)await a;break}case"meta":{let r=this.meta.remaining;this.consumeMeta(t.subarray(n));let i=r-(this.meta?.remaining??0);if(n+=i,i===0&&this.state==="meta")n=t.length;break}case"data":{let r=t.length-n,i=Math.min(r,this.remainingData);if(i>0){if(this.currentFile){let s=this.writeData(t.subarray(n,n+i));if(s)await s;this.stats.fileBytes+=i}this.remainingData-=i,this.fileWritten+=i,n+=i}if(this.bufferedBytes>this.maxBuffered)await this.throttle();if(this.remainingData===0){if(this.state=this.remainingPadding>0?"padding":"header",this.state==="header"){let s=this.endFileData();if(s)await s}}break}case"padding":{let r=Math.min(t.length-n,this.remainingPadding);if(n+=r,this.remainingPadding-=r,this.remainingPadding===0){if(this.state="header",this.currentFile){let i=this.endFileData();if(i)await i}}break}case"done":n=t.length;break}}if(this.remainder.length>0);}catch(t){throw await this.closeCurrentAndWait().catch(()=>{return}),t}}async closeCurrentAndWait(){if(this.flushInline(),this.currentFile)await this.endFileData();while(this.pendingFiles>0)await new Promise((e)=>this.drainWaiters.push(e));await this.writePool?.close()}async finish(){let e=this.remainder.length>0&&this.state!=="done",t=this.state==="data"&&this.remainingData>0,n=this.state==="padding"&&this.remainingPadding>0,r=this.state==="meta"&&this.meta&&this.meta.remaining>0;if(e||t||n||r){if(await this.closeCurrentAndWait(),e)throw new P(`Truncated tar header (${this.remainder.length} trailing bytes)`);if(t)throw new P(`Truncated tar data (${this.remainingData} bytes missing)`);if(n)throw new P(`Truncated tar padding (${this.remainingPadding} bytes missing)`);throw new P(`Truncated tar metadata (${this.meta?.remaining??0} bytes missing)`)}let i=performance.now();await this.closeCurrentAndWait(),this.finishWriterWaitMs=performance.now()-i;let s=performance.now();await this.resolveHardlinks(),this.finishHardlinkMs=performance.now()-s;let a=performance.now();if(this.applyDirectoryMetadata(),this.finishDirMetaMs=performance.now()-a,ie())f("finishWriterWaitMs",this.finishWriterWaitMs),f("finishHardlinkMs",this.finishHardlinkMs),f("finishDirMetaMs",this.finishDirMetaMs),f("hardlinkSourceMs",this.hardlinkSourceMs),f("hardlinkSafetyMs",this.hardlinkSafetyMs),f("hardlinkTargetPrepMs",this.hardlinkTargetPrepMs),f("hardlinkLinkMs",this.hardlinkLinkMs),f("hardlinkCount",this.pendingHardlinks.length),f("hardlinkConcurrency",this.hardlinkConcurrency);if(this.firstError)throw this.firstError;return this.stats}async checkHardlinkSource(e){let t=performance.now();for(let a of[...this.blockedSymlinks,...this.symlinkParents])if(de(e,a))throw new P(`Hardlink target is below an archive symlink: ${e}`);let n;try{n=await _n(e)}catch(a){if(a.code==="ENOENT")return this.hardlinkSafetyMs+=performance.now()-t,{status:"missing"};throw a}if(!(await this.canonicalRoots()).some((a)=>de(n,a)))throw new P(`Hardlink target escapes allowed roots: ${e}`);this.hardlinkSafetyMs+=performance.now()-t;let i=performance.now(),s;try{s=await Qe(e,{bigint:!0})}catch(a){if(a.code==="ENOENT")return this.hardlinkSourceMs+=performance.now()-i,{status:"missing"};throw a}if(s.isSymbolicLink()||!s.isFile())throw new P(`Hardlink source is not a regular file: ${e}`);return this.hardlinkSourceMs+=performance.now()-i,{status:"ok",dev:s.dev,ino:s.ino,size:s.size}}hardlinkPathsConflict(e,t){return e===t||de(e,t)||de(t,e)}hardlinksConflict(e,t){return this.hardlinkPathsConflict(e.target,t.target)||this.hardlinkPathsConflict(e.target,t.linkTarget)||this.hardlinkPathsConflict(t.target,e.linkTarget)}async resolveOneHardlink(e,t){try{let n=t.get(e.target);if(n!==void 0&&n>e.rank)return{status:"superseded"};let r=await this.checkHardlinkSource(e.linkTarget);if(r.status==="missing")return{status:"missing"};let i=performance.now();await this.ensureDir(U.dirname(e.target));try{let o=await Qe(e.target);if(o.isDirectory()&&!o.isSymbolicLink())throw new P(`Cannot replace directory with hardlink: ${e.target}`);await gt(e.target),this.invalidateDirectoryState(e.target)}catch(o){if(o.code!=="ENOENT")throw o}this.hardlinkTargetPrepMs+=performance.now()-i;let s=performance.now();await wa(e.linkTarget,e.target);let a;try{a=await Qe(e.target,{bigint:!0})}catch(o){throw await gt(e.target).catch(()=>{return}),o}if(a.isSymbolicLink()||!a.isFile()||a.dev!==r.dev||a.ino!==r.ino)throw await gt(e.target).catch(()=>{return}),new P(`Hardlink source changed while linking: ${e.linkTarget}`);return this.hardlinkLinkMs+=performance.now()-s,t.set(e.target,e.rank),{status:"linked"}}catch(n){if(n.code==="ENOENT")return{status:"missing"};return{status:"error",error:n}}}async resolveHardlinks(){let e=new Map,t=this.pendingHardlinks.filter((r)=>!r.superseded),n=!0;while(t.length>0&&n){n=!1;let r=Array(t.length),i=[],s=0,a=-1,o,c=(d,h)=>{let p={index:d,item:h,promise:Promise.resolve()};p.promise=this.resolveOneHardlink(h,e).then((u)=>{if(r[d]=u,u.status==="error"){if(a<0||d<a)a=d,o=u.error}let y=i.indexOf(p);if(y>=0)i.splice(y,1)}),i.push(p)};try{while(s<t.length||i.length>0){while(s<t.length&&i.length<this.hardlinkConcurrency&&a<0){let d=t[s];if(i.some((h)=>this.hardlinksConflict(h.item,d)))break;c(s,d),s++}if(i.length===0)break;await Promise.race(i.map((d)=>d.promise))}}finally{if(i.length>0)await Promise.all(i.map((d)=>d.promise))}if(o)throw o;let l=[];for(let d=0;d<t.length;d++){let h=r[d];if(!h||h.status==="missing")l.push(t[d]);else if(h.status==="linked")n=!0}t=l}if(t.length>0){if(this.onDeferredHardlink){for(let r of t)this.onDeferredHardlink(r.target,r.linkTarget);return}throw new P(`Unresolved hardlink targets: ${t.map((r)=>r.target).join(", ")}`)}}applyDirectoryMetadata(){let e=[...this.dirMeta].sort((t,n)=>n[0].length-t[0].length);for(let[t,n]of e)try{let r=(n.mode||493)&~this.umask,i=new Date(n.mtime*1e3),s=Sn(t);if(s.isSymbolicLink())continue;if(U.sep!=="/"||!s.isDirectory()){if(U.sep!=="/"){ha(t,r),ga(t,i,i);continue}throw new P(`Expected a directory at ${t}`)}let a=Dt(t,xe.O_RDONLY|(xe.O_DIRECTORY??0)|xn);try{Gr(a,r),qr(a,i,i)}finally{Yr(a)}}catch(r){if(r.code!=="ENOENT")throw r}}}pe();import{readdir as Fa,realpath as Pa,stat as ei}from"node:fs/promises";import*as Rn from"node:os";import*as G from"node:path";var Ba=/[*?[]/;function et(){let e=process.env.GITHUB_WORKSPACE;return e?G.resolve(e):process.cwd()}function Da(e){if(e==="~")return Rn.homedir();if(e.startsWith("~/")||e.startsWith("~\\"))return G.join(Rn.homedir(),e.slice(2));return e}function ti(e){let t=e.trim();if(!t)return t;t=Da(t);let n=t.split(/[\\/]+/);for(let r=0;r<n.length;r++){if(n[r]==="..")throw new oe(`Invalid pattern '${e}'. Relative pathing '.' and '..' is not allowed.`);if(n[r]==="."&&r!==0)throw new oe(`Invalid pattern '${e}'. Relative pathing '.' and '..' is not allowed.`)}return t}function ni(e){let t=e.trim(),n=!1;while(t.startsWith("!"))n=!n,t=t.slice(1).trim();return{negate:n,value:t}}function ri(e,t){return G.isAbsolute(e)?G.normalize(e):G.resolve(t,e)}function ii(e){return Ba.test(e)}function Ia(e,t){let n=ri(ti(e),t),r=G.parse(n),s=n.slice(r.root.length).split(G.sep).filter(Boolean),a=[];for(let o of s){if(ii(o))break;a.push(o)}return a.length>0?G.join(r.root,...a):r.root}function Nn(e,t=et()){let n=new Set([G.resolve(t)]);for(let r of e){let{negate:i,value:s}=ni(r);if(i||!s||s.startsWith("#"))continue;try{n.add(G.resolve(Ia(s,t)))}catch{}}return[...n]}function Ua(e){let t=e.replace(/\\/g,"/"),n="";for(let r=0;r<t.length;r++){let i=t[r];if(i==="*")if(t[r+1]==="*")if(r++,t[r+1]==="/")r++,n+="(?:.*/)?";else n+=".*";else n+="[^/]*";else if(i==="?")n+="[^/]";else if(i==="["){let s=r+1;if(t[s]==="!"||t[s]==="^")s++;if(t[s]==="]")s++;while(s<t.length&&t[s]!=="]")s++;if(s>=t.length)n+="\\[";else{let a=t.slice(r+1,s);if(a.startsWith("!"))a=`^${a.slice(1)}`;n+=`[${a}]`,r=s}}else if("\\^$+.|(){}".includes(i))n+=`\\${i}`;else n+=i}return new RegExp(`^${n}$`)}function si(e,t){let n=e.replace(/\\/g,"/"),r=t.replace(/\\/g,"/"),i=globalThis.Bun;if(i?.Glob)try{return new i.Glob(n).match(r)}catch{}return Ua(n).test(r)}async function Wa(e,t){let n=globalThis.Bun;if(!n?.Glob)return za(e,t);let r=[],i=new n.Glob(e);for await(let s of i.scan({cwd:t,dot:!0,onlyFiles:!1,followSymlinks:!1,absolute:!1}))r.push(s);return r}async function ai(e,t,n,r,i){i?.throwIfAborted();let s;try{s=await Pa(e)}catch{s=e}if(r.has(s))return;r.add(s);let a;try{a=await Fa(e,{withFileTypes:!0})}catch{return}for(let o of a){let c=G.join(e,o.name),l=G.relative(e,c).split(G.sep).join("/");if(si(t,l))n.push(c);if(o.isDirectory())await ai(c,t,n,r,i)}}async function za(e,t){let n=[];return await ai(t,e.split(G.sep).join("/"),n,new Set),n}async function Mn(e){try{return await ei(e),!0}catch{return!1}}async function oi(e,t=et(),n){let r=[],i=[];for(let c of e){if(!c)continue;let l=c.trim();if(!l||l.startsWith("#"))continue;let{negate:d,value:h}=ni(l);if(!h)continue;let p=ti(h),u=ri(p,t);if(d)i.push(u);else r.push(u)}let s=new Set;for(let c of r){n?.throwIfAborted();let l=G.parse(c),h=c.slice(l.root.length).split(G.sep).filter(Boolean),p=0;for(let m of h){if(ii(m))break;p++}let u=p>0?G.join(l.root,...h.slice(0,p)):l.root;if(p===h.length){if(await Mn(u))s.add(u);continue}let y=h.slice(p).join("/")||"**",k;try{k=await ei(u)}catch{continue}if(!k.isDirectory())continue;let g=await Wa(y,u);for(let m of g){let w=G.resolve(u,m);if(await Mn(w))s.add(w)}if(/(^|\/)\*\*$/.test(y)&&await Mn(u))s.add(u)}let a=[];for(let c of[...s].sort()){let l=!1;for(let d of i)if(si(d,c)){l=!0;break}if(!l)a.push(c)}let o=a.map((c)=>{let l=G.relative(t,c);return l===""?".":l.split(G.sep).join("/")});return{roots:a,names:o,workspace:t}}me();se();Je();Pt();Vt();import{createReadStream as Li,createWriteStream as Ao,mkdtempSync as Lo,rmSync as xi,statSync as Kt}from"node:fs";import{pipeline as xo}from"node:stream/promises";import{spawn as To}from"node:child_process";import*as We from"node:path";import{tmpdir as Mo}from"node:os";function Ro(){return{entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0}}function No(e){let t=Buffer.allocUnsafe(8+e.byteLength);return t.writeUInt32LE(407710288,0),t.writeUInt32LE(e.byteLength,4),Buffer.from(e).copy(t,8),t}function rt(e){return No(Buffer.from(JSON.stringify(e),"utf8"))}var Yt=new Uint8Array([81,42,77,24,0,0,0,0]);function zn(e){return e.byteLength>=4&&e[0]===80&&e[1]===42&&e[2]===77&&e[3]===24}function Mi(e){return zn(e)||e.byteLength>=4&&e[0]===81&&e[1]===42&&e[2]===77&&e[3]===24}async function Ti(e,t){async function*n(){yield*e}let r=[];for await(let i of Ie(n(),t))r.push(Buffer.from(i));return Buffer.concat(r)}function Oo(e,t){let n=nt(t.root,e.workspace);return{name:n.endsWith("/")?n:`${n}/`,mode:t.rootStat.mode&4095,uid:t.rootStat.uid,gid:t.rootStat.gid,size:0,mtime:Te(t.rootStat),type:"dir",linkname:"",uname:"",gname:"",devmajor:0,devminor:0}}function Fo(e){let t=Xe(e,{paxPrefix:We.basename(e.name)||"entry"});return[...t.preamble,t.header]}function Ri(e,t,n){if(t==="gzip")return;let r=n===void 0?vt(e):n;if(!r)return;return Po(e,r)}async function*Po(e,t){let n=Oo(e,t),r=Lo(We.join(Mo(),"fast-cache-frame-")),i=process.env.FAST_CACHE_FRAGMENT_SCRIPT||"",s=i?[i,"--write-fragment"]:["--write-fragment"],a=t.groups.map((R,H)=>({index:H,group:R,output:We.join(r,`${H}.zst`),sidecar:We.join(r,`${H}.json`),stderr:[],settledBytes:0,readBytes:0,removed:!1,started:!1})),o=Ro(),c=[],l=0,d=0,h=0,p=4194304,u=0,y=0,k=0,g=0,m=0,w=0,L=0,_=0,N=0,M=[];function T(){if(!ie())return;let R=0;for(let H of a){if(H.removed)continue;try{R+=Kt(H.output).size}catch{}}if(g++,R<=k)return;k=R;try{let H=process.memoryUsage();m=H.heapUsed,w=H.arrayBuffers,L=H.external,_=H.rss}catch{}}let K=Math.max(1,Math.min(a.length,parseInt(process.env.FAST_CACHE_FRAGMENT_CONCURRENCY??"0",10)||a.length)),W=0,V=0,I=0,q=!1;function Y(){while(!q&&I<a.length&&W<K){let R=a[I++];if(R.started=!0,W++,W>V)V=W;let H=To(process.execPath,[...s,R.output,e.workspace,...R.group],{env:{...process.env,FAST_CACHE_FRAGMENT_COMPRESSION:"zstd",FAST_CACHE_ZSTD_WORKERS:"0",FAST_CACHE_DEFERRED_HARDLINKS:R.sidecar},stdio:["ignore","ignore","pipe"]});R.child=H,H.stderr?.on("data",(D)=>R.stderr.push(D));let Z=new Promise((D,le)=>{H.on("error",le),H.on("exit",(O)=>D(O??1))});R.exited=Z,Z.then((D)=>{if(W--,D!==0)q=!0;else{try{R.settledBytes=Kt(R.output).size}catch{R.settledBytes=0}if(u+=R.settledBytes,M.push(R.settledBytes),d+=R.settledBytes,d>h)h=d;T()}Y()}).catch(()=>{W--,q=!0,Y()})}}Y();try{yield rt({t:"FCA",v:1});let H=await Ti(Fo(n),"zstd-without-long");yield rt({t:"f",k:"root",n:H.byteLength}),yield H;for(let O of a){Y();let S=O.exited;if(!S)throw Error(`Save fragment ${O.index} was never started`);let E=await S;if(E!==0)throw Error(`Save fragment failed (${E}): ${Buffer.concat(O.stderr).toString("utf8").slice(-2e3)}`);let F=Wn(O.sidecar);$t(o,F.stats),l+=(F.cpuUserMs??0)+(F.cpuSystemMs??0);for(let x of F.linkedPaths)c.push(x);d-=O.settledBytes,O.settledBytes=0;let b=Kt(O.output).size;yield rt({t:"f",k:"fragment",n:b}),T();let v=Li(O.output),A=0;for await(let x of v){if(y+=x.byteLength,O.readBytes+=x.byteLength,x.byteLength>N)N=x.byteLength;if(A+=x.byteLength,A>=p)A=0,T();yield x}O.removed=!0,xi(O.output,{force:!0}),T()}if(c.length){let O=Un(e,c,o),S=We.join(r,"linked.zst");await xo(Ie(O,"zstd-without-long"),Ao(S)),yield rt({t:"f",k:"links",n:Kt(S).size}),yield*Li(S)}let D=await Ti([Ze],"zstd-without-long");yield rt({t:"f",k:"tail",n:D.byteLength}),yield D,o.entries++,o.directories+=1,ne("archive.uncompressed",o.uncompressedBytes),e.onFileBytes?.(o.uncompressedBytes),yield rt({t:"end"}),f("parallelFragments",t.groups.length),f("frameEstimatedBytes",t.estimatedBytes),f("frameConcurrencyLimit",K),f("frameConcurrencyMax",V),f("deferredHardlinks",o.hardlinks),f("framedArchive",!0),f("frameWorkerCpuMs",l),f("frameOrderWaitMaxBytes",h),f("frameSpoolWrittenBytes",u),f("frameSpoolReadBytes",y),f("frameSpoolMaxBytes",k),f("frameSpoolSamples",g),f("frameSpoolMaxHeapUsedBytes",m),f("frameSpoolMaxArrayBuffersBytes",w),f("frameSpoolMaxExternalBytes",L),f("frameSpoolMaxRssBytes",_),f("frameSpoolMaxReadChunkBytes",N),f("frameSpoolFragmentBytes",M),e.onStats?.(o)}finally{for(let R of a)if(R.child&&R.child.exitCode===null)R.child.kill("SIGKILL");xi(r,{recursive:!0,force:!0})}}se();Je();class Ni{buffer=Buffer.alloc(0);iterator;constructor(e,t){this.iterator=async function*(){if(e.byteLength>0)yield e;yield*t}()[Symbol.asyncIterator]()}async read(e){while(this.buffer.byteLength<e){let n=await this.iterator.next();if(n.done)throw Error(`Framed archive ended ${e-this.buffer.byteLength} bytes early`);this.buffer=Buffer.concat([this.buffer,Buffer.from(n.value)])}let t=this.buffer.subarray(0,e);return this.buffer=this.buffer.subarray(e),t}async*take(e){let t=e;while(t>0){if(this.buffer.byteLength===0){let r=await this.iterator.next();if(r.done)throw Error(`Framed archive ended ${t} bytes early`);this.buffer=Buffer.from(r.value)}let n=Math.min(t,this.buffer.byteLength);yield this.buffer.subarray(0,n),this.buffer=this.buffer.subarray(n),t-=n}}async drain(){this.buffer=Buffer.alloc(0);while(!(await this.iterator.next()).done);}}async function Bo(e){let t=await e.read(8),n=t.readUInt32LE(0);if(n<407710288||n>407710303)throw Error(`Expected a skippable frame, got magic 0x${n.toString(16)}`);let r=t.readUInt32LE(4);if(r>16777216)throw Error(`Framed archive metadata is too large: ${r} bytes`);let i=await e.read(r);return JSON.parse(i.toString("utf8"))}async function Do(e,t){let n=Nt("zstd");if(!n)throw Error("Frame is not zstd compressed");let r=(async()=>{for await(let i of n)ne("decompressed",i.byteLength),await t.write(i)})();r.catch((i)=>n.destroy(i));try{for await(let i of e)if(!n.write(i))await qe(n);n.end(),await r}catch(i){throw n.destroy(i),await r.catch(()=>{return}),i}}async function Oi(e,t,n){let r=new Ni(e,t);while(!0){let i=await Bo(r);if(i.t==="f"){if(typeof i.n!=="number"||i.n<0)throw Error("Framed archive has an invalid frame length");await Do(r.take(i.n),n);continue}if(i.t==="FCA")continue;await r.drain();return}}me();import{createHash as Io}from"node:crypto";import{accessSync as Uo,constants as Wo,statSync as zo}from"node:fs";import*as Fi from"node:path";function Ho(e){let t=globalThis.Bun?.CryptoHasher;if(t)try{return new t("sha256").update(e).digest("hex")}catch{}return Io("sha256").update(e).digest("hex")}function it(e,t,n=!1,r=process.platform){let i=e.slice();if(t)i.push(t);if(r==="win32"&&!n)i.push("windows-only");return i.push(Er),Ho(i.join("|"))}function $o(e){let t=process.env.PATH??"",n=process.platform==="win32"?";":":",r=process.platform==="win32"?(process.env.PATHEXT??".EXE;.CMD;.BAT;.COM").split(";"):[""];for(let i of t.split(n)){if(!i)continue;for(let s of r){let a=Fi.join(i,`${e}${s}`);try{if(!zo(a).isFile())continue;if(process.platform!=="win32")Uo(a,Wo.X_OK);return a}catch{}}}return}function Gt(){let e=(process.env.FAST_CACHE_COMPRESSION??"").trim().toLowerCase();if(e==="gzip")return"gzip";if(e==="zstd"||e==="zstd-without-long")return"zstd-without-long";let t=globalThis.Bun?.which;if(typeof t==="function")try{if(t("zstd"))return"zstd-without-long";return"gzip"}catch{}return $o("zstd")?"zstd-without-long":"gzip"}me();pe();Ae();Ae();me();pe();se();se();import*as Jt from"node:https";import*as Ii from"node:tls";var Vo=[8,0,3,6,19,31,12,4,11,14,5,32,2,10,7,13,15,30,1,18,9,16,17],Hn=Vo.map((e)=>`productionresultssa${e}.blob.core.windows.net`),Pi=0,Ko=50,Yo=120,Go=3e3,qo=3e4;function Bi(){let e=process.env.FAST_CACHE_PRECONNECT_COUNT,t=e===void 0?Pi:Number(e);if(!Number.isFinite(t))return Hn.slice(0,Pi);return Hn.slice(0,Math.max(0,Math.min(Hn.length,Math.floor(t))))}function Ui(){let e=Number(process.env.FAST_CACHE_PRECONNECT_WAIT_MS);return Number.isFinite(e)&&e>=0?e:Yo}var Ee=!1,$n=0,st=0,ge,Fe,at,qt=[],Et=0,Di=0;function Jo(){if(process.platform==="win32")return!0;if(process.env.FAST_CACHE_PRECONNECT==="0")return!0;for(let e of["HTTPS_PROXY","https_proxy","HTTP_PROXY","http_proxy","ALL_PROXY","all_proxy"])if(process.env[e])return!0;if(typeof Bun>"u"||typeof Bun.connect!=="function")return!0;return!1}function jo(){let e=Number(process.env.FAST_CACHE_PRECONNECT_THRESHOLD_MS);return Number.isFinite(e)&&e>=0?e:Ko}function Xo(e,t){let n=performance.now();return new Promise((r,i)=>{let s=!1,a=setTimeout(()=>{if(s)return;s=!0,i(Error("TCP probe timed out"))},3e3);a.unref?.();let o=Bun.connect;o({hostname:e,port:t,socket:{open(c){if(s)return;s=!0,clearTimeout(a);let l=performance.now()-n;try{if(typeof c.end==="function")c.end();else c.terminate?.()}catch{}r(l)},data(){},close(){},error(){}}}).catch((c)=>{if(s)return;s=!0,clearTimeout(a),i(c)})})}function St(e){if(e.timer)clearTimeout(e.timer),e.timer=void 0;try{e.socket.destroy()}catch{}}function Vn(){if(at)clearTimeout(at),at=void 0;qt=[]}function Zo(e,t,n){let r=Ii.connect({host:e,port:443,servername:e,rejectUnauthorized:!0,ALPNProtocols:["http/1.1"]}),i={host:e,socket:r,ready:Promise.resolve()};i.ready=new Promise((s,a)=>{i.timer=setTimeout(()=>{if(i.readyMs!==void 0||i.error)return;i.error="preconnect timed out",St(i),a(Error(i.error))},Go),i.timer.unref?.(),r.once("secureConnect",()=>{if(i.error)return;if(i.timer)clearTimeout(i.timer),i.timer=void 0;i.readyMs=performance.now()-n,s()}),r.once("error",(o)=>{if(i.error)return;if(i.timer)clearTimeout(i.timer),i.timer=void 0;i.error=String(o),a(o)})}),i.ready.catch(()=>{return}),r.on("error",()=>{return}),t.set(e,i),Et++,f("uploadPreconnectLaunched",Et)}function Qo(e){let t=new Map,n=performance.now();Di=e.length,Et=0,qt=e.slice(),f("uploadPreconnectPlanned",Di),f("uploadPreconnectLaunched",0);let r=Number(process.env.FAST_CACHE_PRECONNECT_BATCH),i=Number.isFinite(r)&&r>=1?Math.floor(r):4,s=Number(process.env.FAST_CACHE_PRECONNECT_STAGGER_MS),a=Number.isFinite(s)&&s>=0?Math.floor(s):10,o=()=>{at=void 0;let c=qt.splice(0,i);for(let l of c)Zo(l,t,n);if(qt.length>0)at=setTimeout(o,a),at.unref?.()};return o(),t}function Wi(){if(Ee||Jo())return;if(!process.env.ACTIONS_CACHE_SERVICE_V2)return;if(Bi().length===0)return;let e=process.env.ACTIONS_RESULTS_URL;if(!e)return;let t;try{t=new URL(e)}catch{return}if(t.protocol!=="https:"||t.port)return;Ee=!0,$n=performance.now();let n=++st,r=jo(),i=!1,s=!1,a=()=>{if(i)return;i=!0;let d=Bi();if(f("uploadPreconnectCandidateDelayMs",Math.round((performance.now()-$n)*10)/10),d.length===0){f("uploadPreconnectCandidates",0),f("uploadPreconnectPlanned",0),Ee=!1;return}ge=Qo(d),f("uploadPreconnectCandidates",ge.size)},o=!1,c=()=>{if(n!==st||!Ee||s)return;if(!o){o=!0,setTimeout(c,0).unref?.();return}a()},l=setTimeout(c,r);l.unref?.(),Xo(t.hostname,443).then((d)=>{if(s=!0,clearTimeout(l),n!==st||!Ee)return;if(f("uploadPreconnectProbeMs",Math.round(d*10)/10),d>r)a();else{if(ge){Vn();for(let h of ge.values())St(h);ge=void 0}Ee=!1}},()=>{if(s=!0,clearTimeout(l),n!==st)return;if(!ge)Ee=!1})}function zi(e){if(Fe)Fe.release();Vn();let t=ge;if(ge=void 0,st++,!t){Ee=!1;return}let n=e.toLowerCase(),r=t.get(n);f("uploadPreconnectHost",n),f("uploadPreconnectCandidates",Et),f("uploadPreconnectLaunchedAtClaim",Et),f("uploadPreconnectClaimed",r!==void 0),f("uploadPreconnectClaimMs",Math.round((performance.now()-$n)*10)/10),f("uploadPreconnectReadyMs",r?.readyMs===void 0?null:Math.round(r.readyMs*10)/10);for(let a of t.values())if(a!==r)St(a);if(Ee=!1,!r)return;let i=!1,s={host:n,socket:r.socket,ready:r.ready,isReady:()=>r.readyMs!==void 0&&!r.error,isUsable:()=>!r.error&&!r.socket.destroyed,release:()=>{if(i)return;if(i=!0,St(r),Fe===s)Fe=void 0}};return Fe=s,s}function Hi(){if(st++,Ee=!1,Vn(),ge){for(let e of ge.values())St(e);ge=void 0}if(Fe)Fe.release(),Fe=void 0}class $i extends Jt.Agent{socket;constructor(e){super({keepAlive:!1,maxSockets:1}),this.socket=e}createConnection(e,t){let n=this.socket;if(this.socket=void 0,n)return n;return super.createConnection(e,t)}}function Vi(e,t,n,r,i){let s=new URL(e);if(s.protocol!=="https:")return Promise.reject(Error("preconnected upload requires https"));let a=Number(process.env.FAST_CACHE_SOCKET_TIMEOUT_MS),o=Number.isFinite(a)&&a>0?a:qo,c=new $i(r.socket),l=Buffer.isBuffer(t)?t:Buffer.from(t.buffer,t.byteOffset,t.byteLength);return new Promise((d,h)=>{let p=!1,u=(g,m)=>{if(p)return;if(p=!0,i?.removeEventListener("abort",k),g)h(g);else d(m)},y=Jt.request({protocol:"https:",hostname:s.hostname,port:s.port||443,path:`${s.pathname}${s.search}`,method:"PUT",agent:c,signal:i,headers:{...n,"Content-Length":String(l.byteLength)}},(g)=>{let m=[],w=0;g.on("data",(L)=>{if(w>=65536)return;let _=Buffer.from(L),N=Math.min(_.byteLength,65536-w);m.push(_.subarray(0,N)),w+=N}),g.on("error",(L)=>u(L)),g.on("aborted",()=>u(Error("upload response aborted"))),g.on("end",()=>{if(g.complete===!1){u(Error("upload response incomplete"));return}u(null,{status:g.statusCode??0,statusText:g.statusMessage??"",body:Buffer.concat(m).toString("utf8")})})});function k(){y.destroy(Error("upload aborted"))}if(i?.aborted)k();else i?.addEventListener("abort",k,{once:!0});y.setTimeout(o,()=>{y.destroy(Error("upload timed out"))}),y.on("error",(g)=>u(g)),y.end(l)}).finally(()=>{c.destroy(),r.release()})}function ct(e){return new Promise((t)=>setTimeout(t,e))}function Yi(e){if(process.platform==="win32"||process.env.FAST_CACHE_PRECONNECT==="0")return;let t=globalThis.fetch;if(!t||typeof t.preconnect!=="function")return;try{let n=t.preconnect(e);if(n&&typeof n.catch==="function")n.catch(()=>{return})}catch{}}function ot(e){return e===429||e===502||e===503||e===504||e>=500}var fe={requests:0,retries:0,status429:0,status503:0};function Kn(e,t){if(fe.requests++,e===429)fe.status429++;if(e===503)fe.status503++;if(t)fe.retries++}function Gi(e,t){return`${e.endsWith("/")?e:`${e}/`}${t}`}async function dt(e,t,n={}){let r=n.attempts??_r,i=n.delayMs??Ar,s;for(let a=1;a<=r;a++){let o=new Headers(t.headers);if(o.set("User-Agent",Ge),n.token)o.set("Authorization",`Bearer ${n.token}`);for(let[c,l]of Object.entries(n.headers??{}))o.set(c,l);try{let c=await fetch(e,{...t,headers:o,signal:n.signal});Kn(c.status,!c.ok&&a<r&&ot(c.status));let l=await c.text(),d;try{d=l?JSON.parse(l):{}}catch{d={}}if(c.ok)return{status:c.status,headers:c.headers,body:d,text:l};let h=d.message??d.msg??l??`Cache service responded with ${c.status}`;if(a<r&&ot(c.status)){ee(`HTTP ${c.status} from ${e}; retrying in ${i} ms`),await ct(i),s=new X(h,c.status);continue}throw new X(h,c.status)}catch(c){if(c instanceof X&&!ot(c.statusCode??0))throw c;if(s=c,a<r){ee(`Request to ${e} failed: ${c.message}; retrying`),await ct(i);continue}throw c}}throw s instanceof Error?s:Error(String(s))}function ec(e,t,n,r){return{async*[Symbol.asyncIterator](){let i=!1;try{while(!0){let s,a=new Promise((l,d)=>{s=setTimeout(()=>{n.abort(),d(Error(`Download made no progress for ${t} ms`))},t)}),o;try{o=await Promise.race([e.next(),a])}finally{if(s)clearTimeout(s)}if(o.done){i=!0;return}let c=o.value instanceof Uint8Array?o.value:new Uint8Array(o.value);if(c.byteLength===0)continue;r(c),yield c}}finally{if(!i){n.abort();try{await e.return?.()}catch{}}}}}}async function Ct(e,t,n,r={}){let i=t.headers.get("content-length"),s=i?parseInt(i,10):void 0,a=t.body;if(!a)throw new X("Download response has no body",t.status);let o=a[Symbol.asyncIterator](),c=r.idleTimeoutMs??3e4,l=r.onChunk??(()=>{return}),d=0,h=new Uint8Array(0);while(h.byteLength<4){let u,y=new Promise((m,w)=>{u=setTimeout(()=>{n.abort(),w(Error(`Download made no progress for ${c} ms`))},c)}),k;try{k=await Promise.race([o.next(),y])}finally{if(u)clearTimeout(u)}if(k.done)break;let g=k.value instanceof Uint8Array?k.value:new Uint8Array(k.value);if(g.byteLength===0)continue;d+=g.byteLength,l(g),h=h.byteLength?Buffer.concat([h,g]):g}let p=ec(o,c,n,(u)=>{d+=u.byteLength,l(u)});if(h.byteLength>0)he("downloadFirstChunk");return{status:t.status,contentLength:s,first:h,rest:p,bytesRead:()=>d,url:e}}async function jt(e,t={}){let n=new AbortController,r=()=>n.abort();t.signal?.addEventListener("abort",r,{once:!0});let i=new Headers(t.headers);i.set("User-Agent",Ge);let s;he("downloadRequestStart");try{s=await fetch(e,{method:"GET",headers:i,redirect:"follow",signal:n.signal})}catch(a){throw t.signal?.removeEventListener("abort",r),a}if(he("downloadResponseHeaders"),!s.ok){let a=await s.text().catch(()=>"");throw t.signal?.removeEventListener("abort",r),new X(a||`Download failed with ${s.status}`,s.status)}return Ct(e,s,n,{idleTimeoutMs:t.idleTimeoutMs,onChunk:(a)=>ne("download",a.byteLength)})}function tc(e){let t=0;for(let n of e)t+=n.byteLength;return t}function nc(e,t){let n=e.slice(),r=0;return new ReadableStream({pull(i){while(r<n.length){let s=n[r++];if(s.byteLength>0){i.enqueue(s);return}}if(t)t.settled=!0;i.close()},cancel(){if(t)t.settled=!0}})}function qi(e,t,n){if(t===0){if(n)n.settled=!0;return{body:new Uint8Array(0)}}return{body:nc(e,n),duplex:"half"}}class Ji{blockSize;capacity;free=[];allocated=0;constructor(e,t){this.blockSize=e;this.capacity=t}acquire(){let e=this.free.pop();if(e)return e;if(this.allocated>=this.capacity)throw Error(`Upload buffer pool exhausted (${this.capacity} blocks of ${this.blockSize} bytes)`);return this.allocated++,Buffer.allocUnsafe(this.blockSize)}release(e){this.free.push(e)}stats(){return{capacity:this.capacity,allocated:this.allocated,free:this.free.length}}}class Yn{blockSize;parts=[];used=0;pooled;mode;pool;copiedBytes=0;ownedBytes=0;compactedBytes=0;quarantined=0;constructor(e,t){this.blockSize=e;this.pool=new Ji(e,t+1)}get pending(){return this.used}append(e,t,n,r){if(this.used===0&&this.mode===void 0)this.mode=r?"owned":"pooled";let i=e.subarray(t,t+n);if(this.mode==="owned"){if(r)if(e.buffer.byteLength>n*2)i=Buffer.from(i),this.compactedBytes+=n;else this.ownedBytes+=n;else i=Buffer.from(i),this.copiedBytes+=n;this.parts.push(i)}else{let s=this.pooled;if(!s)s=this.pool.acquire(),this.pooled=s;s.set(i,this.used),this.copiedBytes+=n}this.used+=n}take(){if(this.used===0)return;if(this.pooled)this.parts.push(this.pooled.subarray(0,this.used));let e={parts:this.parts,size:this.used,pooled:this.pooled};return this.parts=[],this.used=0,this.pooled=void 0,e}release(e,t=!0){if(e.parts.length=0,e.pooled){if(t)this.pool.release(e.pooled);else this.quarantined++;e.pooled=void 0}}stats(){let e=this.pool.stats();return{uploadBufferPoolCapacity:e.capacity,uploadBufferPoolAllocated:e.allocated,uploadBufferPoolQuarantined:this.quarantined,uploadSinkCopiedBytes:this.copiedBytes,uploadSinkOwnedBytes:this.ownedBytes,uploadSinkCompactedBytes:this.compactedBytes}}}function rc(e){let t=e.status===429||e.status===502||e.status===503||e.status===504||e.status>=500;if(Kn(e.status,t),e.status<200||e.status>=300)throw new X(e.body||`Upload failed with ${e.status}`,e.status)}function ic(e,t,n){if(e.isReady())return Promise.resolve(e.isUsable());if(!e.isUsable()||t<=0||n?.aborted)return Promise.resolve(!1);return new Promise((r)=>{let i=!1,s=(c)=>{if(i)return;i=!0,clearTimeout(o),n?.removeEventListener("abort",a),r(c)},a=()=>s(!1),o=setTimeout(()=>s(!1),t);o.unref?.(),n?.addEventListener("abort",a,{once:!0}),e.ready.then(()=>s(e.isUsable()),()=>s(!1))})}async function sc(e,t,n,r,i){let s=()=>{ne("upload",t.byteLength),r.onUploaded?.(t.byteLength)};if(!i.isUsable()){f("uploadPreconnectUsed","unusable"),i.release(),await ze(e,t,n,r);return}if(r.signal?.aborted){i.release(),await ze(e,t,n,r);return}let a=i.isReady(),o=performance.now(),c=await ic(i,Ui(),r.signal);if(f("uploadPreconnectWaitMs",Math.round((performance.now()-o)*10)/10),!c){f("uploadPreconnectUsed","timeout"),i.release(),await ze(e,t,n,r);return}try{let l=await Vi(e,t,n,i,r.signal);rc(l),f("uploadPreconnectUsed",a?"ready":"waited"),s();return}catch(l){if(f("uploadPreconnectUsed","failed"),i.release(),r.signal?.aborted)throw l}await ze(e,t,n,r)}async function ze(e,t,n,r,i){let s=Array.isArray(t)?t:void 0,a=s?tc(s):t.byteLength,o=4,c;for(let l=1;l<=4;l++){let d=s&&a>0?{settled:!1}:void 0;try{let h={method:"PUT",headers:{...n,"Content-Length":String(a)},signal:r.signal};if(s){let y=qi(s,a,d);if(h.body=y.body,y.duplex)h.duplex=y.duplex}else h.body=t;let p;try{p=await fetch(e,h)}finally{if(d&&!d.settled&&i)i.settled=!1}if(Kn(p.status,!p.ok&&l<4&&ot(p.status)),p.ok){ne("upload",a),r.onUploaded?.(a),await p.arrayBuffer().catch(()=>{return});return}let u=await p.text().catch(()=>"");if(l<4&&ot(p.status)){await ct(250*l),c=new X(u||`Upload failed with ${p.status}`,p.status);continue}throw new X(u||`Upload failed with ${p.status}`,p.status)}catch(h){if(c=h,r.signal?.aborted)throw h;if(l<4){await ct(250*l);continue}throw h}}throw c instanceof Error?c:Error(String(c))}function ac(e){return Buffer.from(e.toString(16).padStart(16,"0"),"ascii").toString("base64")}function Ki(e,t){let n=new URL(e);for(let[r,i]of Object.entries(t))n.searchParams.set(r,i);return n.toString()}class Gn{url;blockSize;concurrency;signal;startedAt;builder;index=0;ids=[];inflight=new Set;startedBlocks=!1;totalSize=0;uploadRequestMs=0;firstUploadAt;failure;preconnected;constructor(e,t={}){this.url=e,this.blockSize=Math.max(4194304,t.blockSize??33554432),this.concurrency=Math.max(1,t.concurrency??6),this.signal=t.signal,this.startedAt=t.startedAt,this.builder=new Yn(this.blockSize,this.concurrency);try{let n=new URL(e);if(f("uploadHost",n.hostname),n.protocol==="https:")this.preconnected=zi(n.hostname)}catch{}if(!this.preconnected)Yi(this.url)}async write(e,t={}){this.totalSize+=e.byteLength;let n=t.owned===!0,r=0;while(r<e.byteLength){let i=Math.min(e.byteLength-r,this.blockSize-this.builder.pending);if(this.builder.append(e,r,i,n),r+=i,this.builder.pending===this.blockSize)await this.flushBlock()}}async flushBlock(){let e=this.builder.take();if(!e)return;if(this.preconnected)this.preconnected.release(),this.preconnected=void 0;this.startedBlocks=!0;let t=this.index++,n=ac(t);this.ids.push(n);let r=Ki(this.url,{comp:"block",blockid:n});if(this.firstUploadAt===void 0)this.firstUploadAt=performance.now();let i=performance.now(),s={settled:!0},a;if(a=ze(r,e.parts,{"x-ms-blob-type":"BlockBlob","x-ms-version":"2023-11-03","Content-Type":"application/octet-stream"},{signal:this.signal},s).then(()=>{this.builder.release(e,s.settled)},(o)=>{throw this.builder.release(e,!1),this.failure??=o,o}).finally(()=>{this.uploadRequestMs+=performance.now()-i,this.inflight.delete(a)}),a.catch(()=>{return}),this.inflight.add(a),this.inflight.size>=this.concurrency)await Promise.race(this.inflight)}async finish(){if(!this.startedBlocks){let e=this.builder.take(),t=e?.parts??[];if(this.firstUploadAt===void 0)this.firstUploadAt=performance.now();let n=performance.now(),r=Buffer.concat(t),i=this.preconnected;this.preconnected=void 0;let s={"x-ms-blob-type":"BlockBlob","x-ms-version":"2023-11-03","Content-Type":"application/octet-stream"};try{if(i)await sc(this.url,r,s,{signal:this.signal},i);else await ze(this.url,r,s,{signal:this.signal})}finally{if(i?.release(),e)this.builder.release(e,!0)}this.uploadRequestMs+=performance.now()-n}else{await this.flushBlock();while(this.inflight.size>0){let r=(await Promise.allSettled([...this.inflight])).find((i)=>i.status==="rejected");if(r)throw r.reason}if(this.failure!==void 0)throw this.failure;let e='<?xml version="1.0" encoding="utf-8"?><BlockList>'+this.ids.map((n)=>`<Latest>${n}</Latest>`).join("")+"</BlockList>",t=Ki(this.url,{comp:"blocklist"});await ze(t,Buffer.from(e,"utf8"),{"x-ms-version":"2023-11-03","Content-Type":"application/xml"},{signal:this.signal})}if(this.preconnected)this.preconnected.release(),this.preconnected=void 0;f("uploadRequestMs",this.uploadRequestMs),f("uploadBytes",this.totalSize),f("httpRequests",fe.requests),f("httpRetries",fe.retries),f("http429",fe.status429),f("http503",fe.status503);for(let[e,t]of Object.entries(this.builder.stats()))f(e,t);if(this.startedAt!==void 0&&this.firstUploadAt!==void 0)f("firstUploadMs",this.firstUploadAt-this.startedAt);return{size:this.totalSize}}}class qn{url;chunkSize;concurrency;token;signal;builder;offset=0;inflight=new Set;totalSize=0;uploadRequestMs=0;failure;constructor(e,t={}){this.url=e,this.chunkSize=Math.max(1,t.uploadChunkSize??t.blockSize??33554432),this.concurrency=Math.max(1,t.concurrency??4),this.token=t.token,this.signal=t.signal,this.builder=new Yn(this.chunkSize,this.concurrency),Yi(this.url)}async write(e,t={}){this.totalSize+=e.byteLength;let n=t.owned===!0,r=0;while(r<e.byteLength){let i=Math.min(e.byteLength-r,this.chunkSize-this.builder.pending);if(this.builder.append(e,r,i,n),r+=i,this.builder.pending===this.chunkSize)await this.flush()}}async flush(){let e=this.builder.take();if(!e)return;let t=e.size,n=this.offset,r=n+t-1;this.offset+=t;let i={"Content-Type":"application/octet-stream","Content-Range":`bytes ${n}-${r}/*`,"Content-Length":String(t)};if(this.token)i.Authorization=`Bearer ${this.token}`;let s={settled:!0},a;if(a=(async()=>{let o=performance.now(),c;for(let l=1;l<=3;l++){let d={settled:!1},h=qi(e.parts,t,d),p={method:"PATCH",headers:{...i,"User-Agent":Ge},body:h.body,signal:this.signal};if(h.duplex)p.duplex=h.duplex;let u;try{u=await fetch(this.url,p)}catch(k){if(!d.settled)s.settled=!1;if(c=k,this.signal?.aborted)throw k;if(l===3)throw k;await ct(250*l);continue}if(!d.settled)s.settled=!1;if(u.ok){ne("upload",t),await u.arrayBuffer().catch(()=>{return}),this.uploadRequestMs+=performance.now()-o;return}let y=await u.text().catch(()=>"");if(c=new X(y||`Cache service responded with ${u.status} during upload chunk`,u.status),this.signal?.aborted)throw c;if(!ot(u.status)||l===3)throw c;await ct(250*l)}throw c instanceof Error?c:Error(String(c))})().then(()=>{this.builder.release(e,s.settled)},(o)=>{throw this.builder.release(e,!1),this.failure??=o,o}).finally(()=>{this.inflight.delete(a)}),a.catch(()=>{return}),this.inflight.add(a),this.inflight.size>=this.concurrency)await Promise.race(this.inflight)}async finish(){await this.flush();while(this.inflight.size>0){let t=(await Promise.allSettled([...this.inflight])).find((n)=>n.status==="rejected");if(t)throw t.reason}if(this.failure!==void 0)throw this.failure;f("uploadRequestMs",this.uploadRequestMs),f("uploadBytes",this.totalSize),f("httpRequests",fe.requests),f("httpRetries",fe.retries),f("http429",fe.status429),f("http503",fe.status503);for(let[e,t]of Object.entries(this.builder.stats()))f(e,t);return{size:this.totalSize}}}function Xt(e){let t=Tt();if(!t)throw Error("Cache Service Url not found, unable to restore cache.");return Gi(t,`_apis/artifactcache/${e}`)}var Jn="application/json;api-version=6.0-preview.1",ji={version:"v1",async getCacheEntry(e,t,n,r,i){let s=[e,...t],a=it(n,r,i),o=`cache?keys=${encodeURIComponent(s.join(","))}&version=${a}`,c=await dt(Xt(o),{method:"GET"},{token:Ne(),headers:{Accept:Jn},attempts:2});if(c.status===204)return null;let l=c.body.archiveLocation;if(!l){let d=`Cache service responded with ${c.status}`;if(c.status===403&&c.text.includes("cache read denied:"))throw new X(c.text,c.status);throw Error(d)}return ut(l),{cacheKey:c.body.cacheKey??"",archiveLocation:l,version:a}}};async function Xi(e,t,n,r,i){let s=it(t,n,r),a={key:e,version:s};if(i!==void 0)a.cacheSize=i;let o;try{o=await dt(Xt("caches"),{method:"POST",headers:{"Content-Type":"application/json",Accept:Jn},body:JSON.stringify(a)},{token:Ne(),attempts:2})}catch(c){if(c instanceof X&&c.message.includes(xr))throw new Oe(`Unable to reserve cache with key ${e}. More details: ${c.message}`);if(c instanceof X&&c.statusCode===400)throw new ce(c.message);if(c instanceof X&&c.statusCode!==void 0)throw new ce(`Unable to reserve cache with key ${e}, another job may be creating this cache.`);throw c}if(!o.body.cacheId)throw new ce(`Unable to reserve cache with key ${e}, another job may be creating this cache. More details: ${o.body.message??""}`);return{cacheId:o.body.cacheId,version:s}}async function Zi(e,t){let n=await dt(Xt(`caches/${e}`),{method:"POST",headers:{"Content-Type":"application/json",Accept:Jn},body:JSON.stringify({size:t})},{token:Ne(),attempts:2});if(n.status<200||n.status>=300)throw Error(`Cache service responded with ${n.status} during commit cache.`)}function Qi(e){return Xt(`caches/${e}`)}me();pe();Ae();function oc(e){let t=Tt();if(!t)throw Error("Cache Service Url not found, unable to restore cache.");return new URL(`/twirp/${Cr}/${e}`,t).href}async function jn(e,t){return(await dt(oc(e),{method:"POST",headers:{"Content-Type":"application/json",Accept:"application/json"},body:JSON.stringify(t)},{token:Ne(),attempts:5,delayMs:3e3})).body}var es={version:"v2",async getCacheEntry(e,t,n,r,i){let s=it(n,r,i),a={key:e,version:s};if(t.length>0)a.restore_keys=t;let o;try{o=await jn("GetCacheEntryDownloadURL",a)}catch(c){if(c instanceof X&&c.statusCode===403&&c.message.includes("cache read denied:"))throw c;throw c}if(!o.ok)return ee(`Cache not found for version ${s} of keys: ${[e,...t].join(", ")}`),null;if(!o.signed_download_url)throw Error("Cache not found.");return ut(o.signed_download_url),{cacheKey:o.matched_key||e,archiveLocation:o.signed_download_url,version:s}}};async function ts(e,t,n,r){let i=it(t,n,r),s;try{s=await jn("CreateCacheEntry",{key:e,version:i})}catch(a){let o=a.message??"";if(o.includes("cache write denied:"))throw new Oe(`Unable to reserve cache with key ${e}. More details: ${o}`);if(a instanceof X)throw new ce(`Unable to reserve cache with key ${e}, another job may be creating this cache.`);throw new ce(`Unable to reserve cache with key ${e}.`)}if(!s.ok){let a=s.message??"";if(a.startsWith("cache write denied:"))throw new Oe(`Unable to reserve cache with key ${e}. More details: ${a}`);if(a)ae(`Cache reservation failed: ${a}`);throw new ce(`Unable to reserve cache with key ${e}, another job may be creating this cache.`)}if(!s.signed_upload_url)throw new ce(`Unable to reserve cache with key ${e}.`);return ut(s.signed_upload_url),{uploadUrl:s.signed_upload_url,version:i}}async function ns(e,t,n){let r=await jn("FinalizeCacheEntryUpload",{key:e,version:t,size_bytes:String(n)});if(!r.ok){if(r.message)throw new mt(r.message);throw Error(`Unable to finalize cache with key ${e}, another job may be finalizing this cache.`)}let i=parseInt(r.entry_id??"0",10);return Number.isFinite(i)?i:0}me();pe();se();var _t=1048576,cc=256*_t,ss=32;function rs(e){let t=e?/^bytes\s+(\d+)-(\d+)\/(\d+)$/.exec(e.trim()):null;if(!t)throw Error("Range response has a missing or malformed Content-Range header");let n=Number(t[1]),r=Number(t[2]),i=Number(t[3]);if(!Number.isSafeInteger(n)||!Number.isSafeInteger(r)||!Number.isSafeInteger(i))throw Error("Range response has a non-numeric Content-Range header");if(r<n||i<=r)throw Error(`Range response has an invalid Content-Range ${n}-${r}/${i}`);return{start:n,end:r,total:i}}function dc(e,t,n,r){if(r>50)return Math.min(t,e+1);if(n>100&&n>r*2)return Math.max(2,e-1);return e}function lc(e){let t=Number(process.env.FAST_CACHE_RANGE_BLOCK_BYTES);if(Number.isInteger(t)&&t>=65536&&t<=128*_t)return t;return e>=8?8*_t:4*_t}function uc(e){if(e===void 0)return 1;let t=Number(e);return Number.isInteger(t)&&t>=1&&t<=ss?t:1}function as(e=process.env,t=process.platform){let n=e.FAST_CACHE_DOWNLOAD_CONCURRENCY;if(n!==void 0)return uc(n);if(Mt(e,t))return 16;if(yr(e,t))return 8;if(wr(e,t))return 8;return 1}function os(e){try{let t=new URL(e);return t.protocol==="https:"&&t.hostname.endsWith(".blob.core.windows.net")}catch{return!1}}function is(e,t,n,r,i,s){let a={Range:`bytes=${t}-${n}`,"Accept-Encoding":"identity","User-Agent":Ge};if(r)a["If-Match"]=r;let o=setTimeout(()=>i.abort(),s);return fetch(e,{method:"GET",headers:a,redirect:"follow",signal:i.signal}).finally(()=>clearTimeout(o))}async function cs(e,t={}){let n=t.idleTimeoutMs??3e4,r=Math.min(ss,Math.max(1,Math.floor(t.concurrency??1))),i=Math.max(1,Math.floor(t.blockBytes??lc(r))),s=(()=>{let b=Number(process.env.FAST_CACHE_RANGE_WINDOW_BYTES);if(Number.isInteger(b)&&b>=i&&b<=1024*_t)return b;return Math.min(cc,Math.max(i,r*i))})(),a=new AbortController,o=()=>a.abort();t.signal?.throwIfAborted(),t.signal?.addEventListener("abort",o,{once:!0});let c=0,l=(b)=>{c+=b.byteLength,ne("download",b.byteLength)},d=async()=>(t.signal?.removeEventListener("abort",o),a.abort(),jt(e,{idleTimeoutMs:n,signal:t.signal})),h=ie(),p=performance.now(),u=h?[]:null,y=(b,C)=>{if(!u)return;u[b]={index:b,...C}},k=()=>Math.round((performance.now()-p)*10)/10;he("downloadRequestStart");let g=await is(e,0,i-1,void 0,a,n);if(he("downloadResponseHeaders"),u)y(0,{bytes:0,startMs:0,headersMs:k(),firstChunkMs:null,bodyDoneMs:null,yieldMs:null,consumerWaitMs:null});if(g.status===200)return Ct(e,g,a,{idleTimeoutMs:n,onChunk:l});if(g.status!==206)return d();let m;try{m=rs(g.headers.get("content-range"))}catch(b){throw a.abort(),t.signal?.removeEventListener("abort",o),b}let w=m.total,L=Math.min(i,w)-1;if(m.start!==0||m.end!==L)throw a.abort(),t.signal?.removeEventListener("abort",o),Error(`Range response ${m.start}-${m.end} does not match 0-${L}/${w}`);let _=g.headers.get("content-length");if(_!==null&&Number(_)!==m.end-m.start+1)throw a.abort(),t.signal?.removeEventListener("abort",o),Error("Range response Content-Length does not match Content-Range");let N=g.headers.get("etag");if(!N||N.startsWith("W/"))return d();let M=Math.ceil(w/i),T=L+1,K=(()=>{let b=w-T;if(b<=0||M>=r)return i;let C=Math.ceil(b/r),v=65536;return Math.max(v,Math.min(i,Math.ceil(C/v)*v))})(),W=T>=w?0:Math.ceil((w-T)/K),V=Math.max(1,Math.min(r,W||1,Math.floor(s/K)||1)),I=new Map,q=1,Y,R=!1,H=(b)=>{if(Y!==void 0||R)return;let C=b===1?T:T+(b-1)*K,v=Math.min(C+K,w)-1,A=v-C+1;if(u)y(b,{bytes:A,startMs:k(),headersMs:null,bodyDoneMs:null,yieldMs:null,consumerWaitMs:null,consumerWaitStartMs:null});let x=(async()=>{let z=await is(e,C,v,N,a,n);if(u&&u[b])u[b].headersMs=k();if(z.status===412)throw Error("ETag changed while downloading; range request rejected");if(z.status===200)throw Error("Server ignored the Range header on a subsequent request");if(z.status!==206)throw new X(`Range request failed with ${z.status}`,z.status);let J=rs(z.headers.get("content-range"));if(J.start!==C||J.end!==v)throw Error(`Range response ${J.start}-${J.end} does not match requested ${C}-${v}`);if(J.total!==w)throw Error(`Range response total ${J.total} does not match ${w}`);if(z.headers.get("etag")!==N)throw Error("ETag changed while downloading");let Se=z.headers.get("content-length");if(Se!==null&&Number(Se)!==A)throw Error("Range response Content-Length does not match Content-Range");let ye=await Ct(e,z,a,{idleTimeoutMs:n}),Ce=new Uint8Array(A),we=0,_e=(Pe)=>{if(we+Pe.byteLength>A)throw Error(`Range ${b} exceeded the expected ${A} bytes`);Ce.set(Pe,we),we+=Pe.byteLength};if(ye.first.byteLength>0)_e(ye.first);for await(let Pe of ye.rest)_e(Pe);if(we!==A)throw Error(`Range ${b} ended after ${we} of ${A} bytes`);if(b===W)he("downloadNetworkLastByte");if(u&&u[b])u[b].bodyDoneMs=k();return Ce})();x.catch((z)=>{if(Y===void 0)Y=z;a.abort()}),I.set(b,x)},Z=(b)=>{while(Y===void 0&&!R&&q<=W&&I.size<b)H(q++)},D;try{if(D=await Ct(e,g,a,{idleTimeoutMs:n,onChunk:l}),u&&u[0])u[0].firstChunkMs=k()}catch(b){throw a.abort(),t.signal?.removeEventListener("abort",o),Y??b}let le=m.end-m.start+1;if(u&&u[0])u[0].bytes=le;if(D.first.byteLength>le)throw a.abort(),t.signal?.removeEventListener("abort",o),Error(`Initial range exceeded the expected ${le} bytes`);let O=process.env.FAST_CACHE_ADAPTIVE_DOWNLOAD!=="0",S=V;Z(S-1);let E=async function*(b,C,v){let A=0;for await(let x of b){if(A+=x.byteLength,A>C)throw Error(`${v} exceeded the expected ${C} bytes`);yield x}if(A!==C)throw Error(`${v} ended after ${A} of ${C} bytes`)},F={[Symbol.asyncIterator](){return async function*(){try{try{if(yield*E(D.rest,le-D.first.byteLength,"Initial range"),u&&u[0])u[0].bodyDoneMs=k(),u[0].yieldMs=k(),u[0].consumerWaitMs=0}catch(C){throw Y??C}Z(S);let b=performance.now();for(let C=1;C<=W;C++){let v=I.get(C);if(!v)throw Y??Error("Range request was not started");let A=performance.now();if(u&&u[C])u[C].consumerWaitStartMs=k();let x;try{x=await v}catch(Se){throw Y??Se}let z=performance.now()-A;if(u&&u[C])u[C].consumerWaitMs=Math.round(z*10)/10,u[C].yieldMs=k();let J=A-b;if(O)S=dc(S,V,J,z);I.delete(C),Z(S),l(x),b=performance.now(),yield x}}finally{if(f("downloadWindowFinal",S),u)f("downloadRangeEvents",u),f("downloadRangeCount",u.length);if(R=!0,t.signal?.removeEventListener("abort",o),I.size)a.abort(),await Promise.allSettled(I.values()),I.clear()}}()}};return{status:206,contentLength:w,first:D.first,rest:F,bytesRead:()=>c,url:e,concurrency:V}}import{spawn as hc}from"node:child_process";import{lstatSync as mc,statSync as pc}from"node:fs";import*as Zt from"node:path";var ds=`#!/usr/bin/env python3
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
`;var gc=8,yc=4096,wc=117440512,kc=750,bc={PATH:"/usr/sbin:/usr/bin:/sbin:/bin",LC_ALL:"C"},vc=(e,t,n)=>hc(e,t,n);function Ec(e){let t=e.trim();if(!/^\d+$/.test(t))return 0;let n=Number(t);return Number.isSafeInteger(n)&&n<=wc?n:0}function ls(e,t={}){let n=t.env??process.env;if(n.FAST_CACHE_INODE_PREFETCH!=="1"||n.GITHUB_ACTIONS!=="true"||n.RUNNER_ENVIRONMENT!=="github-hosted"||(t.platform??process.platform)!=="linux"||(t.arch??process.arch)!=="x64"||!(t.bun??typeof Bun<"u"))return;let r=new Set;for(let w of e){if(r.size>=gc)break;r.add(Zt.resolve(w))}if(r.size===0)return;let i,s,a,o,c,l="",d=0,h=!1,p=!1,u=t.rootDev,y=(w,L=!1)=>{if(p)return;if(p=!0,c!==void 0)clearTimeout(c);if(L){try{i?.kill("SIGTERM")}catch{}try{i?.unref?.()}catch{}i?.stdin?.destroy(),i?.stdout?.destroy()}a?.(w)},k=()=>{if(i)return;let w;try{w=(t.spawn??vc)("/usr/bin/sudo",["-n","--","/usr/bin/python3","-I","-S","-c",ds],{cwd:"/",env:bc,shell:!1,stdio:["pipe","pipe","ignore"]})}catch{p=!0,s=Promise.resolve(0);return}i=w,s=new Promise((L)=>{a=L}),w.on("error",()=>y(0)),w.on("close",(L)=>y(L===0?Ec(l):0)),w.stdin?.on("error",()=>y(0,!0)),w.stdin?.on("drain",()=>{h=!1}),w.stdout?.on("error",()=>y(0,!0)),w.stdout?.on("data",(L)=>{if(l.length<32)l+=String(L)})};return{created:(w)=>{if(o||p||h||d>=yc)return;let L=w;if(!r.has(L)&&!r.has(Zt.dirname(L)))return;let _;try{_=mc(L),u??=pc("/").dev}catch{return}if(_.isSymbolicLink()||!_.isDirectory())return;if(_.dev!==u||!Number.isSafeInteger(_.ino)||_.ino<=0)return;if(k(),!i?.stdin)return;try{h=!i.stdin.write(`${_.ino}
`),d++}catch{y(0,!0)}},stop:()=>{if(o)return o;if(!i||!s)return o=Promise.resolve(0);try{i.stdin?.end()}catch{y(0,!0)}if(!p)c=setTimeout(()=>y(0,!0),t.timeoutMs??kc);return o=s}}}function Zn(e){e.release?.()}function Sc(e){if(!e||e.length===0)throw new oe("Path Validation Error: At least one directory or file path is required")}function Cc(e){if(e.length>512)throw new oe(`Key Validation Error: ${e} cannot be larger than 512 characters.`);if(!/^[^,]*$/.test(e))throw new oe(`Key Validation Error: ${e} cannot contain commas.`)}function fs(e,t){let n=Qt.resolve(t),r=e.filter((i)=>!/[*?[]/.test(i));return Nn(r,n).filter((i)=>i!==n&&i!==Qt.parse(i).root)}function _c(e,t,n=process.env,r=process.platform){if(r!=="linux")return[];let i=n.FAST_CACHE_NOATIME;if(!(i==="1"||i===void 0&&Mt(n,r)))return[];return fs(e,t)}var Ac=16777216,Lc=67108864,xc=100;function Tc(e){return e.bun&&e.platform==="linux"&&e.arch==="x64"&&e.concurrency===8&&e.contentLength!==void 0&&e.contentLength>=Ac&&e.contentLength<=Lc&&e.format==="zstd"&&e.framed&&e.connectMs<=xc}function Mc(e,t){let n={connectStart:t,waitMs:0,lastByteAt:performance.now()};return{rest:{[Symbol.asyncIterator](){let i=e[Symbol.asyncIterator]();return{async next(){let s=performance.now();try{let a=await i.next();if(a.done)n.eofAt=performance.now(),be("downloadEof");else n.lastByteAt=performance.now();return a}finally{n.waitMs+=performance.now()-s}},async return(s){if(i.return)return i.return(s);return{value:void 0,done:!0}},async throw(s){if(i.throw)return i.throw(s);throw s}}}},timing:n}}function Rc(e){let t=Yt.byteLength,n=e.contentLength===void 0?void 0:e.contentLength-t;if(e.first.byteLength>=t)return{...e,first:e.first.subarray(t),contentLength:n};let r=t-e.first.byteLength,i={[Symbol.asyncIterator](){return async function*(){for await(let s of e.rest){if(r>0){if(s.byteLength<=r){r-=s.byteLength,Zn(s);continue}let a=s.release,o=s.subarray(r);if(a)o.release=a;r=0,yield o;continue}yield s}}()}};return{...e,first:new Uint8Array(0),rest:i,contentLength:n}}function us(e){if(f("bodyWaitMs",e.waitMs),e.lastByteAt!==void 0)f("bodyLastMs",e.lastByteAt-e.connectStart);if(e.eofAt!==void 0)f("finishAfterBodyMs",performance.now()-e.eofAt)}async function Nc(e,t){let n=performance.now(),r=0,i=e.first.byteLength;if(e.first.byteLength>0){let o=performance.now();await t.write(e.first),r+=performance.now()-o,Zn(e.first)}for await(let o of e.rest){i+=o.byteLength;let c=performance.now();await t.write(o),r+=performance.now()-c,Zn(o)}if(e.contentLength!==void 0&&i!==e.contentLength)throw Error(`Incomplete download. Expected ${e.contentLength} bytes, got ${i}`);let a=performance.now()-n;return ne("decompressed",i),{downloadMs:a,extractMs:r}}async function Oc(e,t,n,r,i=!1){let s=Nt(t,i);if(!s)return{...await Nc(e,n),decompressMs:0};let a=performance.now(),o=0,c=0,l=0,d=e.first.byteLength,h=(async()=>{for await(let u of s){l+=u.byteLength,ne("decompressed",u.byteLength);let y=performance.now();await n.write(u),c+=performance.now()-y}})();h.catch((u)=>s.destroy(u));try{let u=e.first;if(u.byteLength>0){let y=performance.now(),k=u.release;if(!(k?s.write(u,k):s.write(u)))await qe(s);o+=performance.now()-y}for await(let y of e.rest){r?.throwIfAborted(),d+=y.byteLength;let k=performance.now(),g=y.release;if(!(g?s.write(y,g):s.write(y)))await qe(s);o+=performance.now()-k}if(s.end(),await h,e.contentLength!==void 0&&d!==e.contentLength)throw Error(`Incomplete download. Expected ${e.contentLength} bytes, got ${d}`)}catch(u){throw s.destroy(u),await h.catch(()=>{return}),u}let p=performance.now()-a;return f("decompressedBytes",l),{downloadMs:p,extractMs:c,decompressMs:o}}function Xn(e){let t=e;if(t.name==="HttpError"&&typeof t.statusCode==="number"&&t.statusCode>=500)ft(`Failed to restore: ${t.message}`);else ae(`Failed to restore: ${t.message??String(e)}`)}async function hs(e,t,n=[],r={},i=!1){be("restoreCacheStart"),Sc(e);let s=Ye();if(!br(s)){Q(`Cache restore skipped: the effective cache-mode '${s}' does not permit reads.`),ee(`Skipped restore for paths [${e.join(", ")}] with primary key '${t}'.`);return}let a=[t,...n];if(a.length>10)throw new oe("Key Validation Error: Keys are limited to a maximum of 10.");for(let m of a)Cc(m);let o=Ke();ee(`Cache service version: ${o}`);let c=Gt(),l=o==="v2"?es:ji,d;be("lookupStart"),re("restore.lookup");try{d=await l.getCacheEntry(t,n,e,c,i)}catch(m){let w=m.message??"";if(w.includes(Lr)){Xn(new un(w));return}Xn(m);return}finally{te("restore.lookup"),be("lookupEnd")}if(!d){ee(`Cache not found for version of keys: ${a.join(", ")}`);return}try{f("downloadHost",new URL(d.archiveLocation).hostname)}catch{}if(o==="v2")if(d.cacheKey!==t)Q(`Cache hit for restore-key: ${d.cacheKey}`);else Q(`Cache hit for: ${d.cacheKey}`);if(r.lookupOnly)return Q("Lookup only - skipping download"),d.cacheKey;let h=et(),p=Nn(e,h),u=_c(e,h),y,k=new Tn({destination:h,allowedRoots:p,noatimeRoots:u,onDirectoryCreated:(m)=>y?.created(m),onFirstFileStart:()=>he("firstFileStart"),onFirstFileOpen:()=>he("firstFileOpen"),concurrency:parseInt(process.env.FAST_CACHE_EXTRACT_CONCURRENCY??"64",10),maxBufferedBytes:parseInt(process.env.FAST_CACHE_MAX_BUFFERED_BYTES??String(134217728),10),onWarning:(m)=>ee(m)}),g;try{let m=performance.now();be("connectStart"),re("restore.connect");let w=parseInt(process.env.FAST_CACHE_SOCKET_TIMEOUT_MS??"30000",10),L=as();g=L>1&&os(d.archiveLocation)?await cs(d.archiveLocation,{concurrency:L,idleTimeoutMs:w}):await jt(d.archiveLocation,{idleTimeoutMs:w}),te("restore.connect"),be("connectEnd");let N=performance.now()-m;f("downloadMode",g.concurrency!==void 0?"ranges":"single"),f("downloadConcurrency",g.concurrency??1);let M=ie()?Mc(g.rest,m):void 0,T=M?{...g,rest:M.rest}:g;if(f("downloadBytes",g.contentLength??0),g.contentLength!==void 0)Q(`Cache Size: ~${Math.round(g.contentLength/1048576)} MB (${g.contentLength} B)`);if(g.first.byteLength===0)throw Error("Downloaded cache archive is empty");if(process.env.FAST_CACHE_INODE_PREFETCH==="1")y=ls(fs(e,h));let W=Nr(g.first),V=zn(g.first),I=Mi(g.first),q=I&&!V?Rc(T):T;if(I&&process.env.FAST_CACHE_FAST_TAR!=="0")k.setFastTar(!0);k.setArchiveBytes(g.contentLength);let Y=V&&typeof Bun>"u",R=!Y&&Tc({bun:typeof Bun<"u",platform:process.platform,arch:process.arch,concurrency:g.concurrency,contentLength:g.contentLength,format:W,framed:V,connectMs:N});if(f("pipelinedZstd",R),Y){be("extractStart"),re("restore.extract"),await Oi(T.first,T.rest,k);let D=await k.finish();if(M)us(M.timing);return te("restore.extract",{meta:{format:W,framed:!0}}),f("entries",D.entries),f("files",D.files),f("directories",D.directories),f("symlinks",D.symlinks),f("hardlinks",D.hardlinks),f("peakExtractBuffer",D.maxBufferedBytes),f("inlineNativeFiles",D.inlineNativeFiles),f("noatimeRoots",D.noatimeRoots),Q("Cache restored successfully"),d.cacheKey}be("extractStart"),re("restore.extract");let H=await Oc(q,W,k,void 0,R),Z=await k.finish();if(M)us(M.timing);if(te("restore.extract",{meta:{format:W,downloadMs:H.downloadMs,decompressMs:H.decompressMs,extractorMs:H.extractMs}}),f("entries",Z.entries),f("files",Z.files),f("directories",Z.directories),f("symlinks",Z.symlinks),f("hardlinks",Z.hardlinks),f("peakExtractBuffer",Z.maxBufferedBytes),V)f("inlineNativeFiles",Z.inlineNativeFiles);if(f("noatimeRoots",Z.noatimeRoots),f("openFileHandles",k.openFileHandles),k.openFileHandles>0)ae(`${k.openFileHandles} file handle(s) were left open`);return Q("Cache restored successfully"),d.cacheKey}catch(m){await k.finish().catch(()=>{return}),Xn(m);return}finally{if(y){let m=await y.stop().catch(()=>0);if(f("inodePrefetchBytes",m),!m)ee("No inode table prefetch advice was issued")}}}Ae();me();pe();se();Vt();se();import{closeSync as Fc,constants as ps,lstatSync as Pc,openSync as Bc,readdirSync as Dc,readSync as Ic}from"node:fs";import*as gs from"node:path";import{constants as Uc,zstdCompressSync as Wc}from"node:zlib";var zc=1048576,Hc=8388608,$c=ps.O_NOFOLLOW??0;function en(e,t){let n=process.env[e];if(n===void 0)return t;let r=Number(n);return Number.isFinite(r)&&r>0?r:t}function tn(e,t={}){return{enabled:!1,level:3,threads:"default",skipped:e,entriesScanned:0,observedBytes:0,largeFileFraction:0,sampledFiles:0,sampleBytes:0,ratioL1:1,ratioL3:1,compressMsL1:0,compressMsL3:0,predictedMsL1:0,predictedMsL3:0,scanMs:0,readMs:0,compressMs:0,totalMs:0,truncated:!1,...t}}function ms(e,t){if(e.length===0)return{bytes:0,ms:0};let n=e.length===1?e[0]:Buffer.concat(e),r=performance.now();return{bytes:Wc(n,{params:{[Uc.ZSTD_c_compressionLevel]:t}}).byteLength,ms:performance.now()-r}}function ys(e){if(process.env.FAST_CACHE_ADAPTIVE_COMPRESSION==="0")return tn("disabled");if(e.length===0)return tn("no-roots");let t=Math.floor(en("FAST_CACHE_ADAPTIVE_SCAN_LIMIT",1024)),n=Math.max(1,Math.floor(en("FAST_CACHE_ADAPTIVE_SAMPLE_FILES",8))),r=Math.max(4096,Math.floor(en("FAST_CACHE_ADAPTIVE_SAMPLE_BYTES",131072))),i=en("FAST_CACHE_ADAPTIVE_UPLOAD_MBPS",60),s=performance.now(),a=performance.now(),o=[],c=[...e].reverse(),l=0,d=0,h=0,p=!1;while(c.length>0&&l<t){let E=c.pop(),F;try{F=Dc(E)}catch{continue}for(let b of F){if(l>=t){p=!0;break}let C=gs.join(E,b),v;try{v=Pc(C)}catch{continue}if(l++,v.isDirectory())c.push(C);else if(v.isFile()){if(o.push({path:C,size:v.size}),d+=v.size,v.size>=zc)h+=v.size}}}if(c.length>0)p=!0;let u=performance.now()-a;if(o.length===0||d<Hc)return tn("small-or-empty",{entriesScanned:l,observedBytes:d,largeFileFraction:d?h/d:0,scanMs:u,totalMs:performance.now()-s,truncated:p});o.sort((E,F)=>F.size-E.size);let y=[];if(o.length<=n)y.push(...o);else{let E=Math.max(1,Math.ceil(n/2));for(let v=0;v<E;v++)y.push(o[v]);let F=n-y.length,b=E,C=o.length-b;for(let v=0;v<F&&C>0;v++){let A=b+Math.min(C-1,Math.floor((v+.5)*C/F));y.push(o[A])}}let k=performance.now(),g=[],m=0;for(let E of y){if(E.size<=0)continue;let F=[],b=E.size<=r?[0]:E.size<=r*3?[0,Math.max(0,E.size-r)]:[0,Math.floor(E.size/2-r/2),Math.max(0,E.size-r)],C=new Set,v=-1;try{v=Bc(E.path,ps.O_RDONLY|$c);for(let A of b){if(C.has(A)||A<0||A>=E.size)continue;C.add(A);let x=Math.min(r,E.size-A);if(x<=0)continue;let z=Buffer.allocUnsafe(x),J=0;try{while(J<x){let Se=Ic(v,z,J,x-J,A+J);if(Se<=0)break;J+=Se}}catch{continue}if(J>0)F.push(J===z.length?z:z.subarray(0,J)),m+=J}}catch{}finally{if(v>=0)Fc(v)}if(F.length>0)g.push({size:E.size,chunks:F,bytes:F.reduce((A,x)=>A+x.byteLength,0)})}let w=performance.now()-k;if(m===0||g.length===0)return tn("no-samples",{entriesScanned:l,observedBytes:d,largeFileFraction:d?h/d:0,scanMs:u,readMs:w,totalMs:performance.now()-s,truncated:p});let L=performance.now(),_=0,N=0,M=0,T=0,K=0;for(let E of g){let F=ms(E.chunks,1),b=ms(E.chunks,3);T+=F.ms,K+=b.ms;let C=Math.max(1,E.size);_+=F.bytes/E.bytes*C,N+=b.bytes/E.bytes*C,M+=C}let W=performance.now()-L,V=_/M,I=N/M,q=m/Math.max(T,.05),Y=m/Math.max(K,.05),R=i*1024*1024/1e3,H=Math.max(d/q,d*V/R),Z=Math.max(d/Y,d*I/R),D=d?h/d:0,le=D>=.7;return{enabled:!0,level:I>=.95?1:3,threads:le?"all":"default",entriesScanned:l,observedBytes:d,largeFileFraction:D,sampledFiles:g.length,sampleBytes:m,ratioL1:V,ratioL3:I,compressMsL1:T,compressMsL3:K,predictedMsL1:H,predictedMsL3:Z,scanMs:u,readMs:w,compressMs:W,totalMs:performance.now()-s,truncated:p}}function Qn(e,t){if(!ie())return;if(!e){f("adaptiveCompression","disabled");return}if(f("adaptiveCompression",e.enabled?"sampled":e.skipped??"skipped"),f("adaptiveSamplingMs",e.totalMs),f("adaptiveScanMs",e.scanMs),f("adaptiveReadMs",e.readMs),f("adaptiveCompressMs",e.compressMs),f("adaptiveEntriesScanned",e.entriesScanned),f("adaptiveTruncated",e.truncated),f("adaptiveObservedBytes",e.observedBytes),f("adaptiveLargeFileFraction",e.largeFileFraction),f("adaptiveSampledFiles",e.sampledFiles),f("adaptiveSampleBytes",e.sampleBytes),e.enabled)f("adaptiveRatioL1",e.ratioL1),f("adaptiveRatioL3",e.ratioL3),f("adaptiveCompressMsL1",e.compressMsL1),f("adaptiveCompressMsL3",e.compressMsL3),f("adaptivePredictedMsL1",e.predictedMsL1),f("adaptivePredictedMsL3",e.predictedMsL3),f("adaptiveChosenLevel",e.level),f("adaptiveChosenThreads",e.threads);if(t)f("adaptiveCompressionMethod",t)}Je();var Me=1048576;function Vc(e){if(!e||e.length===0)throw new oe("Path Validation Error: At least one directory or file path is required")}function Kc(e){if(e.length>512)throw new oe(`Key Validation Error: ${e} cannot be larger than 512 characters.`);if(!/^[^,]*$/.test(e))throw new oe(`Key Validation Error: ${e} cannot contain commas.`)}function Yc(e){let t=Number(process.env.CACHE_UPLOAD_CHUNK_SIZE),n=e;if(Number.isFinite(t)&&t>0)n=Math.min(128*Me,t*Me);return Math.max(1,n??32*Me)}function ws(){let e=Number(process.env.CACHE_UPLOAD_CONCURRENCY);if(Number.isFinite(e)&&e>0)return Math.min(64,Math.floor(e));return 8}async function bs(e,t,n={},r=!1){try{return await Gc(e,t,n,r)}finally{Hi()}}async function Gc(e,t,n,r){re("save.setup"),Vc(e),Kc(t);let i=Ye();if(!vr(i))return Q(`Cache save skipped: the effective cache-mode '${i}' does not permit writes.`),ee(`Skipped save for paths [${e.join(", ")}] with key '${t}'.`),-1;let s=Ke();ee(`Cache service version: ${s}`);let a=Gt(),o=et();te("save.setup"),re("save.resolve");let c=await oi(e,o);if(te("save.resolve"),ee("Cache Paths:"),ee(JSON.stringify(c.names)),c.roots.length===0)throw Error("Path Validation Error: Path(s) specified in the action for caching do(es) not exist, hence no cache is being saved.");let l=performance.now(),d=-1,h={entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0};if(s==="v2"){let p=parseInt(process.env.FAST_CACHE_UPLOAD_BLOCK_SIZE??String(4*Me),10),u=Math.max(4*Me,Number.isFinite(p)?p:4*Me),y=!1;try{y=_i(c.roots,Math.floor(u*.9))}catch{y=!1}if(f("uploadPreconnectEligible",y),y)Wi();re("save.reserve");let k=ts(t,e,a,r),g=k.then((L)=>(te("save.reserve"),new Gn(L.uploadUrl,{blockSize:u,concurrency:ws(),startedAt:l}))),m=await ks(c.roots,o,a,g,(L)=>{h=L}),w=await k;re("save.finalize"),d=await ns(t,w.version,m.size),te("save.finalize"),Q(`Cache Size: ~${Math.round(m.size/Me)} MB (${m.size} B)`)}else{re("save.reserve");let p=await Xi(t,e,a,r);te("save.reserve");let u=new qn(Qi(p.cacheId),{token:Ne(),uploadChunkSize:Yc(n.uploadChunkSize),concurrency:ws()}),y=await ks(c.roots,o,a,u,(k)=>{h=k});re("save.commit"),await Zi(p.cacheId,y.size),te("save.commit"),Q(`Cache Size: ~${Math.round(y.size/Me)} MB (${y.size} B)`),Q("Cache saved successfully"),d=p.cacheId}return f("cacheId",d),f("compression",a),f("tarEntries",h.entries),f("tarFiles",h.files),f("tarSymlinks",h.symlinks),f("tarHardlinks",h.hardlinks),f("saveWallMs",performance.now()-l),d}async function ks(e,t,n,r,i){let s={workspace:t,roots:e,onEntry:on()?(()=>{let u=0;return()=>{if(++u%1e4===0)ee(`Packing ${u} entries so far`)}})():void 0,onFileBytes:(u)=>ne("archive.read",u),onStats:i},a=null;if(n==="gzip")pn(null),Qn(null,n);else re("save.adaptiveSample"),a=ys(e),te("save.adaptiveSample"),Qn(a,n),pn(a);let o;if(r instanceof Promise)r.catch(()=>{return});let c=n==="gzip"?null:vt(s),l=n==="gzip"?void 0:Ri(s,n,c),d=l??Pr(Ai(s,c),n,(u)=>ne("archive.uncompressed",u)),h=l||n==="gzip"?d:async function*(){let u=d[Symbol.asyncIterator](),y=!1;try{let k=await u.next();if(y=k.done===!0,yield Yt,!k.done){yield k.value;for(;;){let g=await u.next();if(g.done){y=!0;break}yield g.value}}}finally{if(!y)await u.return?.().catch(()=>{return})}}();re("save.upload");let p=0;try{for await(let u of h){if(o??=await r,p+=u.byteLength,p>Sr)throw Error(`Cache size of ~${Math.round(p/Me)} MB (${p} B) is over the 10GB limit, not saving cache.`);await o.write(u,{owned:!0})}return await(o??await r).finish()}finally{if(te("save.upload",{bytes:p}),p>0)f("uploadedBytes",p)}}pe();var Ss="path",Cs="key",qc="restore-keys",Jc="upload-chunk-size",_s="enableCrossOsArchive",jc="fail-on-cache-miss",Xc="lookup-only",vs="cache-hit",Zc="cache-primary-key",Qc="cache-matched-key",tr="CACHE_KEY",nr="CACHE_RESULT",ed="GITHUB_REF";class rn{saveState(e,t){ur(e,t)}getState(e){return fr(e)}}class sn{saveState(e,t){if(e===tr)lt(Zc,t);else if(e===nr&&t)lt(Qc,t)}getState(){return""}}function er(e,t){let n=[];for(let r of $e(e,t).split(`
`)){let i=r.startsWith("!")?"!"+r.slice(1).trim():r.trim();if(i)n.push(i)}return n}function nn(e){return $e(e).toLowerCase()==="true"}function As(e,t){return t.localeCompare(e,void 0,{sensitivity:"accent"})===0}function Ls(){if(process.env[ed])return!0;return ae("Caching requires a branch or tag ref."),!1}function td(e){let n=e?.message??String(e);if(e instanceof Oe)ae(`Failed to save cache: ${n}`);else if(e instanceof ce)Q(`Cache save was not reserved: ${n}`);else if(e instanceof mt)ae(`Failed to finalize cache: ${n}`);else if(e instanceof X&&(e.statusCode??0)>=500)ft(`Failed to save cache: ${n}`);else ae(`Failed to save cache: ${n}`)}var Es=(e)=>{ae(`Uncaught exception during cache save: ${e?.message??String(e)}`)};function nd(){if(!process.listeners("uncaughtException").includes(Es))process.on("uncaughtException",Es)}async function rr(e,t=!1,n={}){try{return await rd(e,n)}catch(r){if(At(r instanceof Error?r:String(r)),t)process.exit(1)}}async function rd(e,t){let n=t.isCacheFeatureAvailable??ln,r=t.restoreCache??hs;if(!await n()){ae("Cache service is not available. Skipping restore."),lt(vs,"false");return}if(!Ls())return;let i=$e(Cs,{required:!0});e.saveState(tr,i);let s=er(Ss,{required:!0}),a=er(qc),o=nn(Xc),c=nn(jc),l=nn(_s),d=await r(s,i,a,{lookupOnly:o},l);if(!d){if(c)throw Error(`No cache entry was found for key: ${i}`);else Q(`Cache not found for key: ${i}`);return}e.saveState(nr,d);let h=As(i,d);return lt(vs,h?"true":"false"),Q(h?`Cache hit for: ${d}`:`Cache hit for restore-key: ${d}`),d}async function ir(e,t={}){nd();try{return await id(e,t)}catch(n){return td(n),-1}}async function id(e,t){let n=t.isCacheFeatureAvailable??ln,r=t.saveCache??bs;if(re("save.lifecycle"),!await n()){te("save.lifecycle"),ae("Cache service is not available. Skipping save.");return}if(!Ls()){te("save.lifecycle");return}let i=e.getState(tr)||$e(Cs);if(!i){te("save.lifecycle"),Q("No cache key was found. Skipping save.");return}let s=e.getState(nr);if(s&&As(i,s)){te("save.lifecycle"),Q(`Cache hit occurred on the primary key ${i}. Not saving cache.`);return}let a=er(Ss,{required:!0}),o=nn(_s),c=lr(Jc);te("save.lifecycle");let l=await r(a,i,{uploadChunkSize:c},o);if(l!==-1)Q(`Cache saved successfully (id ${l}).`);return l}async function xs(e){pr();try{switch(e){case"restore":await rr(new rn,!1);break;case"restore-only":await rr(new sn,!1);break;case"save":await ir(new rn);break;case"save-only":await ir(new sn);break;default:At(`Unknown cache action mode: ${e}`)}}finally{gr()}return hr()?1:0}function Ts(e=process.argv){let t=e[2]??process.env.FAST_CACHE_MODE??"restore";if(t==="restore"||t==="save"||t==="restore-only"||t==="save-only")return t;throw Error(`Unknown cache action mode: ${t}`)}var od=process.env.FAST_CACHE_STARTUP_TRACE==="1",sr=(e)=>{if(od)process.stderr.write(`[startup] cli ${e} t=${process.uptime().toFixed(3)}s
`)};sr("entry");async function cd(){let e=process.argv.indexOf("--write-fragment");if(e>=0){let r=process.argv[e+1],i=process.argv[e+2],s=process.argv.slice(e+3);await Promise.resolve().then(() => Rs());await Ms(r,i,s);return}let t=process.argv[1];process.env.FAST_CACHE_FRAGMENT_SCRIPT=t&&/\.[cm]?[jt]s$/.test(t)?t:"",process.env.FAST_CACHE_FRAGMENT_READY="1",sr("before runMain");let n=await xs(Ts());sr("after runMain"),process.exit(n)}cd().catch((e)=>{console.error(e),process.exit(1)});
