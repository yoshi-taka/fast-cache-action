var Re=(e,t,r)=>()=>{if(e)try{t=e(e=0)}catch(n){r=[n]}if(r)throw r[0];return t};import{appendFileSync as yi}from"node:fs";import{randomUUID as so}from"node:crypto";function ao(e){return`INPUT_${e.replace(/ /g,"_").toUpperCase()}`}function pt(e){return e.replace(/%/g,"%25").replace(/\r/g,"%0D").replace(/\n/g,"%0A")}function bi(e){return pt(e).replace(/:/g,"%3A").replace(/,/g,"%2C")}function ki(e,t,r){if(!e)return!1;if(r.includes(`
`)||r.includes("\r")){let n=`ghadelimiter_${so()}`;yi(e,`${t}<<${n}
${r}
${n}
`,"utf8")}else yi(e,`${t}=${r}
`,"utf8");return!0}function gt(e,t){let r=process.env[ao(e)]??"";if(t?.trimWhitespace!==!1)r=r.trim();if(t?.required&&!r)throw Error(`Input required and not supplied: ${e}`);return r}function vi(e){let t=parseInt(gt(e),10);return isNaN(t)||t<0?void 0:t}function It(e,t){if(!ki(process.env.GITHUB_OUTPUT,e,t))process.stdout.write(`::set-output name=${bi(e)}::${pt(t)}
`)}function Ei(e,t){if(!ki(process.env.GITHUB_STATE,e,t))process.stdout.write(`::save-state name=${bi(e)}::${pt(t)}
`)}function Si(e){return process.env[`STATE_${e}`]??""}function Dt(e){if(e)process.stdout.write(`::add-mask::${pt(e)}
`)}function Zr(){return process.env.RUNNER_DEBUG==="1"}function de(e){process.stdout.write(`${e}
`)}function fe(e){if(Zr())process.stdout.write(`${e}
`)}function ve(e){process.stdout.write(`::warning::${pt(e)}
`)}function Ut(e){process.stdout.write(`::error::${pt(e)}
`)}function cr(e){wi=!0,Ut(e instanceof Error?e.message:e)}function Ci(){return wi}var wi=!1;var $e=()=>{};import{appendFileSync as oo}from"node:fs";function lr(){try{return process.memoryUsage.rss()}catch{return 0}}function pe(){return Ge}function _i(){if(!Ge)return;en=performance.now(),Ai=process.cpuUsage(),at=lr(),dr.clear(),Qr.length=0;for(let e of Object.keys(ot))delete ot[e];zt??=setInterval(()=>{let e=lr();if(e>at)at=e},50),zt.unref?.()}function he(e){if(!Ge)return;dr.set(e,performance.now())}function le(e,t){if(!Ge)return;let r=dr.get(e);if(r===void 0)return;dr.delete(e);let n=performance.now();if(Qr.push({name:e,startMs:r,endMs:n,bytes:t?.bytes,meta:t?.meta}),t?.bytes!==void 0)ot[e]=(ot[e]??0)+t.bytes;if(t?.meta)Object.assign(yt,t.meta)}function ue(e,t){if(Ge)ot[e]=(ot[e]??0)+t}function f(e,t){if(Ge)yt[e]=t}function Ne(e){if(Ge)yt[`mark.${e}Ms`]=Math.round((performance.now()-en)*10)/10}function ge(e){if(Ge&&yt[`mark.${e}Ms`]===void 0)Ne(e)}function xi(){if(!Ge)return;let e=lr();if(e>at)at=e;let t=process.cpuUsage(Ai),r=performance.now()-en;try{let a=process.memoryUsage();yt.memoryEnd={heapUsed:a.heapUsed,heapTotal:a.heapTotal,external:a.external,arrayBuffers:a.arrayBuffers,rss:a.rss}}catch{}let n={};for(let a of Qr){let o=(a.endMs??performance.now())-a.startMs;n[a.name]=(n[a.name]??0)+o}let i={wallMs:r,cpuUserMs:t.user/1e3,cpuSystemMs:t.system/1e3,peakRssBytes:at,spans:n,bytes:{...ot},meta:{...yt}};if(zt)clearInterval(zt),zt=void 0;let s=process.env.FAST_CACHE_METRICS_FILE;if(s)oo(s,`${JSON.stringify(i)}
`,"utf8");fe(`[metrics] wall=${r.toFixed(1)}ms cpu=${(i.cpuUserMs+i.cpuSystemMs).toFixed(1)}ms rss=${Math.round(at/1048576)}MiB`);for(let[a,o]of Object.entries(n).sort((c,l)=>l[1]-c[1]))fe(`[metrics] ${a}=${o.toFixed(1)}ms`);return i}var Ge,Qr,ot,yt,dr,en,Ai,at,zt;var me=Re(()=>{$e();Ge=!!process.env.FAST_CACHE_METRICS_FILE||process.env.FAST_CACHE_METRICS==="1"||process.env.RUNNER_DEBUG==="1",Qr=[],ot={},yt={},dr=new Map,en=performance.now(),Ai=process.cpuUsage(),at=lr()});var Oi="1.0",Fi=10737418240,Pi="github.actions.results.api.v1.CacheService",kt="@actions/cache-6.2.0",Bi=2,Ii=5e3,Di="cache read denied:",Ui="cache write denied:";var xe=()=>{};var Ee,Se,Ze,rn,Wt,ae,K;var Oe=Re(()=>{Ee=class Ee extends Error{name="ValidationError"};Se=class Se extends Error{name="ReserveCacheError"};Ze=class Ze extends Se{name="CacheWriteDeniedError"};rn=class rn extends Error{name="CacheReadDeniedError"};Wt=class Wt extends Error{name="FinalizeCacheError"};ae=class ae extends Error{name="HttpError";statusCode;constructor(e,t){super(e),this.statusCode=t}};K=class K extends Error{name="ArchiveError"}});import{constants as hr,createGunzip as lo,createGzip as uo,createZstdCompress as zi,createZstdDecompress as fo,zstdCompressSync as ho}from"node:zlib";import{Transform as mo}from"node:stream";import{spawn as po,spawnSync as go}from"node:child_process";import{availableParallelism as Wi,cpus as yo}from"node:os";function Hi(e){if(e.length>=4){if(e[0]===40&&e[1]===181&&e[2]===47&&e[3]===253)return"zstd";if(e[0]>=80&&e[0]<=95&&e[1]===42&&e[2]===77&&e[3]===24)return"zstd";if(e[0]===31&&e[1]===139)return"gzip"}return"tar"}function pr(e,t=!1){switch(e){case"zstd":{let r={chunkSize:524288,readableHighWaterMark:524288,writableHighWaterMark:4194304,params:{[hr.ZSTD_d_windowLogMax]:29}};return fo(r)}case"gzip":return lo();case"tar":return}}function $i(e,t){if(e==="gzip")return uo({level:vo(t)});let r=process.env.FAST_CACHE_ZSTD_WORKERS,n=r!==void 0?Math.max(0,parseInt(r,10)||0):0,i=process.env.FAST_CACHE_ZSTD_JOB_SIZE,s=i!==void 0?Math.max(0,parseInt(i,10)||0):0,a={level:t??3};if(n>0){let o={[hr.ZSTD_c_nbWorkers]:n};if(s>0)o[hr.ZSTD_c_jobSize]=s;a.params=o}try{return zi(a)}catch{return zi({level:t??3})}}function wo(){if(process.env.FAST_CACHE_ZSTD_PROCESS==="0")return!1;if(typeof Bun<"u"&&typeof Bun.which==="function")return Bun.which("zstd")!==null;try{return go("zstd",["--version"],{stdio:"ignore",timeout:5e3}).status===0}catch{return!1}}function sn(e){nn=e&&e.enabled?e:null}function an(){let e=process.env.FAST_CACHE_ZSTD_LEVEL;if(e!==void 0){let t=parseInt(e,10);if(Number.isFinite(t))return Math.max(1,Math.min(22,t))}return nn?.level??3}function bo(){let e=typeof Wi==="function"?Wi():yo().length;if(process.platform==="darwin")return"0";return e>=3?String(e-1):"0"}function ko(){let e=process.env.FAST_CACHE_ZSTD_LONG;if(e===void 0||e==="")return[];let t=Number(e);if(!Number.isFinite(t)||t<=0||t>31)return[];return[`--long=${Math.floor(t)}`]}function on(e,t={}){if(e==="gzip"||!wo())return null;let r=t.level??an(),n=t.threads??process.env.FAST_CACHE_ZSTD_THREADS;if(n===void 0)n=nn?.threads==="all"?"0":bo();return["-q",`-${r}`,`-T${n}`,...ko()]}function mr(e,t={}){let r=on(e,t);if(r)return new Gi(r);let n=t.level??an();return $i(e,e==="gzip"?void 0:n)}function vo(e){if(e===void 0)return 6;return Math.max(0,Math.min(9,e))}function vt(e){return new Promise((t,r)=>{let n=!1,i=()=>{e.off("drain",a),e.off("error",o)},s=(c)=>{if(n)return;if(n=!0,i(),c)r(c);else t()},a=()=>s(),o=(c)=>s(c);if(e.once("drain",a),e.once("error",o),!e.writableNeedDrain){s();return}queueMicrotask(()=>{if(!e.writableNeedDrain)s()})})}async function*Yi(e,t,r){if(t==="gzip"){yield*ct(e,t,r,mr);return}let n=e[Symbol.asyncIterator](),i=[],s=0,a=!1,o=!1;try{while(s<Eo){let l=await n.next();if(l.done){a=!0;break}i.push(l.value),s+=l.value.byteLength}if(a){o=!0;let l=Buffer.concat(i);i.length=0;let d=ho(l,{params:{[hr.ZSTD_c_compressionLevel]:an()}});if(r?.(l.byteLength),d.byteLength>0)yield d;return}async function*c(){for(let l=0;l<i.length;l++)yield i[l];i.length=0;for(;;){let l=await n.next();if(l.done){o=!0;return}yield l.value}}yield*ct(c(),t,r,mr)}finally{if(!o)await n.return?.().catch(()=>{return})}}async function*ct(e,t,r,n=$i){let i=n(t),s=67108864,a=[],o=0,c=!1,l,d,u=!1,p=!1,h;i.on("data",(m)=>{if(a.push(m),o+=m.byteLength,o>=67108864)c=!0;d?.()}),i.on("error",(m)=>{h=m,u=!0,c=!1,l?.(),l=void 0,d?.()}),i.on("end",()=>{if(!p&&!h)h=Error("compression stream ended before the input was fully written");u=!0,c=!1,l?.(),l=void 0,d?.()});let b=0,y=0,g=(async()=>{try{let m=e[Symbol.asyncIterator]();while(!0){let k=performance.now(),C=await m.next();if(b+=performance.now()-k,C.done)break;let E=C.value;r?.(E.byteLength);while(c)await new Promise((R)=>{l=R});let A=performance.now();if(!i.write(E))await vt(i);y+=performance.now()-A}p=!0,i.end(),f("compressSourceWaitMs",b),f("compressWriteMs",y)}catch(m){i.destroy(m)}})();try{while(!0){while(a.length){let m=a.shift();if(o-=m.byteLength,c&&o<=33554432){c=!1;let k=l;l=void 0,k?.()}yield m}if(u)break;await new Promise((m)=>{d=m})}if(await g,h)throw h}finally{if(c=!1,l?.(),l=void 0,!u)i.destroy();await g.catch(()=>{return})}}var Gi,nn=null,Eo=3145728;var dt=Re(()=>{xe();me();Gi=class Gi extends mo{child;constructor(e){super(),this.child=po("zstd",e,{stdio:["pipe","pipe","ignore"]}),this.child.stdout.on("data",(t)=>{if(!this.push(t))this.child.stdout.pause()}),this.child.on("error",(t)=>this.destroy(t)),this.child.stdin.on("error",(t)=>this.destroy(t))}_read(){this.child.stdout?.resume()}_transform(e,t,r){if(this.child.stdin.write(e))r();else this.child.stdin.once("drain",()=>r())}_flush(e){this.child.stdin.end(),this.child.stdout.once("end",()=>e())}_destroy(e,t){try{this.child.kill("SIGTERM")}catch{}t(e)}}});function $t(e,t,r){if(e[t]===0)return"";let n=t,i=t+r;while(n<i&&e[n]!==0)n++;return e.toString("utf8",t,n)}function Me(e,t,r){if(e[t]&128){let a=(e[t]&64)!==0?-1:0;for(let o=t;o<t+r;o++){let c=o===t?e[o]&127:e[o];a=a*256+c}return a}let n=t+r;while(t<n&&(e[t]===0||e[t]===32))t++;while(n>t&&(e[n-1]===0||e[n-1]===32))n--;let i=0;for(let s=t;s<n;s++){let a=e[s]-48;if(a<0||a>7){let o=parseInt(e.toString("ascii",t,n),8);return Number.isNaN(o)?0:o}i=i*8+a}return i}function Ki(e,t=0,r=!0){if(e.length<W)throw new K("Tar header is shorter than 512 bytes");if(r){let c=Me(e,148,8),l=0,d=0;for(let u=0;u<W;u++){let p=u>=148&&u<156?32:e[u];l+=p,d+=p>127?p-256:p}if(c!==l&&c!==d)throw new K(`Tar header checksum mismatch at offset ${t}: expected ${c}, got ${l}`)}let n=$t(e,0,100),i=$t(e,345,155),s=i?`${i}/${n}`:n,a=String.fromCharCode(e[156]||48),o;switch(a){case"0":case"\x00":case"7":o="file";break;case"1":o="hardlink";break;case"2":o="symlink";break;case"3":o="char";break;case"4":o="block";break;case"5":o="dir";break;case"6":o="fifo";break;case"S":o="file";break;case"x":o="pax";break;case"g":o="globalPax";break;case"L":o="longname";break;case"K":o="longlink";break;default:throw new K(`Unsupported tar type flag '${a}' for entry ${s}`)}return{entry:{name:s,mode:Me(e,100,8)&4095,uid:Me(e,108,8),gid:Me(e,116,8),size:Me(e,124,12),mtime:Me(e,136,12),type:o,linkname:$t(e,157,100),uname:$t(e,265,32),gname:$t(e,297,32),devmajor:Me(e,329,8),devminor:Me(e,337,8),sparse:a==="S"},headerOffset:t}}function cn(e){if(e.length<W)return!1;for(let t=0;t<W;t++)if(e[t]!==0)return!1;return!0}function dn(e){let t=new Map,r=0;while(r<e.length){let n=r;while(n<e.length&&e[n]!==32)n++;if(n>=e.length)break;let i=parseInt(e.toString("ascii",r,n),10);if(!Number.isFinite(i)||i<=0||r+i>e.length)throw new K("Malformed PAX extended header");let s=e.toString("utf8",n+1,r+i-1),a=s.indexOf("=");if(a>0)t.set(s.slice(0,a),s.slice(a+1));r+=i}return t}function Vi(e,t){let r=t.get("path");if(r!==void 0)e.name=r;let n=t.get("linkpath");if(n!==void 0)e.linkname=n;let i=t.get("size");if(i!==void 0){let d=Number(i);if(!Number.isFinite(d)||d<0)throw new K(`Invalid PAX size '${i}'`);e.size=d}let s=t.get("mtime");if(s!==void 0){let d=Number(s);if(Number.isFinite(d))e.mtime=d}let a=t.get("uid");if(a!==void 0)e.uid=Number(a)||0;let o=t.get("gid");if(o!==void 0)e.gid=Number(o)||0;let c=t.get("uname");if(c!==void 0)e.uname=c;let l=t.get("gname");if(l!==void 0)e.gname=l;if(t.has("GNU.sparse.size")||t.has("GNU.sparse.map")||t.has("GNU.sparse.major"))e.sparse=!0;return e}function gr(e,t,r,n){if(n.length===0)return;e.write(n,t,r,"utf8")}function lt(e,t,r,n){let i=8**(r-1)-1,s=n;if(s<0)s=0;else if(s>i)s=i;if(Number.isSafeInteger(s)){let o=s;for(let c=t+r-2;c>=t;c--)e[c]=48+o%8,o=Math.floor(o/8);e[t+r-1]=0;return}let a=s.toString(8).padStart(r-1,"0");e.write(a,t,r-1,"ascii"),e[t+r-1]=0}function So(e){let t=0;for(let r=0;r<148;r+=4)t+=e[r]+e[r+1]+e[r+2]+e[r+3];t+=256;for(let r=156;r<W;r+=4)t+=e[r]+e[r+1]+e[r+2]+e[r+3];return t}function Co(e){let t=So(e);for(let r=153;r>=148;r--)e[r]=48+t%8,t=Math.floor(t/8);e[154]=0,e[155]=32}function Gt(e,t){gr(t,0,100,e.name),lt(t,100,8,e.mode&4095),lt(t,108,8,e.uid),lt(t,116,8,e.gid),lt(t,124,12,e.size),lt(t,136,12,Math.max(0,Math.floor(e.mtime))),t[156]=Ao(e.type),gr(t,157,100,e.linkname),t.write("ustar",257,6,"ascii"),t[263]=48,t[264]=48,gr(t,265,32,e.uname),gr(t,297,32,e.gname),lt(t,329,8,e.devmajor),lt(t,337,8,e.devminor),Co(t)}function yr(e){let t=Buffer.alloc(W);return Gt(e,t),t}function Ao(e){switch(e){case"file":return 48;case"hardlink":return 49;case"symlink":return 50;case"char":return 51;case"block":return 52;case"dir":return 53;case"fifo":return 54;case"pax":return 120;case"globalPax":return 103;case"longname":return 76;case"longlink":return 75}}function Et(e,t){let r=Buffer.byteLength(e)+Buffer.byteLength(t)+3;while(!0){let n=Buffer.byteLength(String(r))+Buffer.byteLength(e)+Buffer.byteLength(t)+3;if(n===r)break;r=n}return Buffer.from(`${r} ${e}=${t}
`,"utf8")}function Yt(e){return Buffer.byteLength(e.name)>100||Buffer.byteLength(e.linkname)>100||e.size>8589934591||e.mtime<0||e.mtime>8589934591||e.uid>2097151||e.gid>2097151}function Qe(e,t={}){if(!Yt(e))return{preamble:[],header:yr(e)};let r=[];if(Buffer.byteLength(e.name)>100)r.push(Et("path",e.name));if(e.linkname.length>0&&Buffer.byteLength(e.linkname)>100)r.push(Et("linkpath",e.linkname));if(e.size>8589934591)r.push(Et("size",String(e.size)));if(e.mtime<0||e.mtime>8589934591)r.push(Et("mtime",String(e.mtime)));if(e.uid>2097151)r.push(Et("uid",String(e.uid)));if(e.gid>2097151)r.push(Et("gid",String(e.gid)));if(r.length===0)return{preamble:[],header:yr(e)};let n={...e},i=[];if(r.length>0){let s=Buffer.concat(r),o={name:`PaxHeaders/${(t.paxPrefix??"entry").slice(0,80)}`,mode:420,uid:e.uid,gid:e.gid,size:s.length,mtime:e.mtime,type:"pax",linkname:"",uname:e.uname,gname:e.gname,devmajor:0,devminor:0};i.push(yr(o),s);let c=s.length%W;if(c)i.push(Buffer.alloc(W-c));if(n.name=e.name.slice(0,100),n.linkname=e.linkname.slice(0,100),n.size>8589934591)n.size=0;if(n.mtime<0)n.mtime=0;if(n.uid>2097151)n.uid=0;if(n.gid>2097151)n.gid=0}return{preamble:i,header:yr(n)}}var W=512,Cu,Au,et;var Kt=Re(()=>{Oe();Cu=20*W,Au=Buffer.alloc(W);et=Buffer.alloc(W*2)});var bs=`// Native directory walker for the save path.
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
`;var ws=()=>{};import{mkdtempSync as wc,opendirSync as bc,rmSync as kc,writeFileSync as vc}from"node:fs";import{createRequire as Ec}from"node:module";import{tmpdir as Sc}from"node:os";import{join as Sn}from"node:path";function Ac(){if(typeof Bun>"u")return!1;if(process.env.FAST_CACHE_NATIVE_WALK==="0")return!1;if(process.platform==="linux"&&(process.arch==="x64"||process.arch==="arm64"))return!0;return process.env.FAST_CACHE_NATIVE_WALK==="1"}function _c(e){if(process.env.FAST_CACHE_NATIVE_WALK==="1")return!0;let t=0,r=[...e];while(r.length>0){let n=r.pop(),i;try{i=bc(n)}catch{continue}try{for(;;){let s=i.readSync();if(!s)break;if(t++,t>vs)return!0;if(s.isDirectory())r.push(Sn(n,s.name))}}catch{}finally{try{i.closeSync()}catch{}}}return t>vs}function Cr(e){if(!Ac())return;if(e&&e.length>0&&!_c(e))return;if(Vt!==void 0)return Vt??void 0;let t;try{let{cc:r}=Cc("bun:ffi");t=wc(Sn(Sc(),"fast-cache-"));let n=Sn(t,"walk.c");vc(n,bs,{flag:"wx"});let i=r({source:n,symbols:xc});return Vt=Mc(i),Vt}catch{Vt=null;return}finally{if(t)kc(t,{recursive:!0,force:!0})}}function Mc(e){return{symbols:{walkOpen:(t,r,n,i)=>{let s=e.symbols.walkOpen(Buffer.from(`${t}\x00`),(r?1:0)|(n?2:0)|(i?4:0));return s},walkWorkspace:(t,r)=>e.symbols.walkWorkspace(t,Buffer.from(`${r}\x00`)),walkNext:e.symbols.walkNext,walkClose:e.symbols.walkClose,walkCounter:(t,r)=>Number(e.symbols.walkCounter(t,r))}}}function qt(e,t){let r=[],n=new DataView(e.buffer,e.byteOffset,t),i=0;while(i+ks<=t){let s=n.getUint8(i),a=n.getUint8(i+2),o=n.getUint32(i+4,!0),c=n.getUint32(i+8,!0),l=n.getUint32(i+12,!0),d=n.getUint32(i+16,!0),u=n.getUint32(i+20,!0),p=n.getUint32(i+24,!0),h=n.getUint32(i+32,!0)*4294967296+n.getUint32(i+28,!0),b=n.getUint32(i+40,!0)*4294967296+n.getUint32(i+36,!0),y=n.getUint32(i+48,!0)*4294967296+n.getUint32(i+44,!0),g=n.getInt32(i+56,!0)*4294967296+n.getUint32(i+52,!0),m=i+ks,k=m+o+1,C=k+p+1;if(C>t)throw Error("Truncated native walk record");let E=e.toString("utf8",m,m+o),A=p?e.toString("utf8",k,k+p):"";r.push({path:E,kind:Lc(s),mode:c,uid:l,gid:d,nlink:u,size:h,ino:b,dev:y,mtime:g,linkname:A,reason:a,errno:s===255?c:0}),i=C}return r}function Lc(e){switch(e){case 0:return"dir";case 1:return"file";case 2:return"symlink";case 3:return"other";case 255:return"error";default:throw Error(`Unknown native walk record kind ${e}`)}}var Cc,ks=64,Es,Vt,vs=2048,xc;var Cn=Re(()=>{ws();Cc=Ec(import.meta.url),Es={getdentsNs:0,statNs:1,sortNs:2,pathNs:3,openNs:4,readlinkNs:5,getdentsCalls:6,statCalls:7,openCalls:8,closeCalls:9,readlinkCalls:10,records:11,readNs:12,readWaitNs:13,readCalls:14,readBytes:15,encodeNs:16,summaryEntries:17,summaryFiles:18,summaryDirs:19,summarySymlinks:20,summaryHardlinks:21,summaryBytes:22,fstatNs:23,fstatCalls:24,pax:25,paxBytes:26};xc={walkOpen:{args:["ptr","i32"],returns:"i32"},walkWorkspace:{args:["i32","ptr"],returns:"void"},walkNext:{args:["i32","ptr","i32"],returns:"i32"},walkClose:{args:["i32"],returns:"void"},walkCounter:{args:["i32","i32"],returns:"u64"}}});import{closeSync as As,constants as Ss,createReadStream as Tc,lstatSync as Rc,openSync as An,readdirSync as Nc,readSync as _s,readlinkSync as Oc}from"node:fs";import*as oe from"node:path";function _r(){let e=process.env.FAST_CACHE_PLACEMENT?.trim().toLowerCase();if(!e||e==="0"||e==="off"||e==="none")return null;if(Cs.has(e))return e;throw Error(`Unknown FAST_CACHE_PLACEMENT=${e} (supported: ${[...Cs].join(", ")})`)}function xs(e){return e.roots.length===1&&!e.linkedFilesOnly&&!e.deferLinkedPath&&!e.reemitParentDirs&&e.emitEnd!==!1}function Dc(e,t){if(oe.sep==="/"&&e.startsWith(t)&&e[t.length]==="/")return e.slice(t.length+1);let r=oe.relative(t,e),n=r===""?".":r;if(n.startsWith(`..${oe.sep}`)||n==="..")n=e;return n.split(oe.sep).join("/")}function Ms(e){return e.endsWith("/")?e.replace(/\/+$/,""):e}function Jt(e){let t=oe.posix.basename(Ms(e)).toLowerCase();if(!t||t.startsWith(".")&&t.indexOf(".",1)<0)return"";if(t.endsWith(".d.ts"))return"d.ts";if(t.endsWith(".d.mts")||t.endsWith(".d.cts"))return t.slice(t.lastIndexOf(".",t.length-5)+1);let r=t.lastIndexOf(".");if(r<=0||r===t.length-1)return"";return t.slice(r+1)}function At(e){return oe.posix.basename(Ms(e)).toLowerCase()}function Ar(e){if(e<=0)return"000";return String(Math.floor(Math.log2(e))).padStart(3,"0")}function jt(e,t=8){return String(e).padStart(t,"0")}function Uc(e){let t=performance.now(),r=[],{roots:n,workspace:i}=e,s=(c)=>{r.push({index:r.length,absolute:c.path,name:Dc(c.path,i),kind:c.kind,mode:c.mode,uid:c.uid,gid:c.gid,nlink:c.nlink,size:c.size,ino:c.ino,dev:c.dev,mtime:c.mtime,linkname:c.linkname})},a=Cr(n),o=!1;if(a){o=!0;let c=Buffer.allocUnsafe(262144);try{for(let l of[...n].sort()){let d=a.symbols.walkOpen(l,!1,!1,!1);if(d<0){if(d===-2||d===-20)continue;throw Error(`Cannot walk ${l} (native error ${d})`)}try{a.symbols.walkWorkspace(d,i);for(;;){let u=a.symbols.walkNext(d,c,c.length);if(u===0)break;if(u<0)throw Error(`Cannot walk ${l} (native error ${u})`);for(let p of qt(c,u)){if(p.kind==="error")throw Error(`Cannot access ${p.path}: errno ${-p.errno}`);s({path:p.path,kind:p.kind,mode:p.mode,uid:p.uid,gid:p.gid,nlink:p.nlink,size:p.size,ino:p.ino,dev:p.dev,mtime:p.mtime,linkname:p.linkname})}}}finally{a.symbols.walkClose(d)}}}finally{}}else{let c=[...n].sort().reverse();while(c.length>0){let l=c.pop(),d;try{d=Rc(l)}catch(b){let y=b.code;if(y==="ENOENT"||y==="ENOTDIR")continue;throw b}let u=d.mode&Fc,p=u===Pc?"dir":u===Bc?"file":u===Ic?"symlink":"other",h="";if(p==="symlink")try{h=Oc(l)}catch(b){let y=b.code;if(y==="ENOENT"||y==="ENOTDIR")continue;throw b}if(s({path:l,kind:p,mode:d.mode,uid:d.uid,gid:d.gid,nlink:d.nlink,size:d.size,ino:d.ino,dev:d.dev,mtime:Math.floor(d.mtimeMs/1e3),linkname:h}),p==="dir"){let b;try{b=Nc(l)}catch(y){let g=y.code;if(g==="ENOENT"||g==="ENOTDIR"||g==="EACCES")continue;throw y}b.sort();for(let y=b.length-1;y>=0;y--)c.push(oe.join(l,b[y]))}}}return{entries:r,metadataMs:performance.now()-t,usedNative:o}}function xn(e){let t=e.map(()=>[]),r=new Map;for(let n of e)if(n.kind==="dir"){let i=oe.resolve(n.absolute);if(!r.has(i))r.set(i,n.index)}for(let n of e){let i=oe.dirname(oe.resolve(n.absolute)),s=new Set;while(i&&i!=="."&&i!=="/"&&!s.has(i)){s.add(i);let a=r.get(i);if(a!==void 0&&a!==n.index)t[n.index].push(a);let o=oe.dirname(i);if(o===i)break;i=o}}return t}function Mn(e,t,r){let n=e.length,i=new Int32Array(n),s=Array.from({length:n},()=>[]);for(let u=0;u<n;u++){i[u]=t[u].length;for(let p of t[u])s[p].push(u)}let a=[],o=(u,p)=>{if(r[u]!==r[p])return r[u]<r[p];return u<p},c=(u)=>{a.push(u);let p=a.length-1;while(p>0){let h=p-1>>1;if(!o(a[p],a[h]))break;[a[p],a[h]]=[a[h],a[p]],p=h}},l=()=>{let u=a[0],p=a.pop();if(a.length>0){a[0]=p;let h=0;for(;;){let b=h*2+1,y=b+1,g=h;if(b<a.length&&o(a[b],a[g]))g=b;if(y<a.length&&o(a[y],a[g]))g=y;if(g===h)break;[a[h],a[g]]=[a[g],a[h]],h=g}}return u};for(let u=0;u<n;u++)if(i[u]===0)c(u);let d=[];while(a.length>0){let u=l();d.push(u);for(let p of s[u])if(--i[p]===0)c(p)}if(d.length!==n){let u=new Set(d);for(let p=0;p<n;p++)if(!u.has(p))d.push(p)}return d}function zc(e){let t=new Map,r=new Map;for(let o of e)r.set(oe.resolve(o.absolute),o.index);for(let o of e){let c=oe.dirname(oe.resolve(o.absolute));if(!r.has(c))continue;let l=t.get(c);if(l)l.push(o.index);else t.set(c,[o.index])}let n=e.filter((o)=>!r.has(oe.dirname(oe.resolve(o.absolute)))).map((o)=>o.index),i=[],s=(o)=>{if(o.kind==="dir")return`1\x00${At(o.name)}`;return`0\x00${Jt(o.name)}\x00${At(o.name)}\x00${Ar(o.size)}\x00${o.name}`},a=(o)=>{let c=e[o];if(i.push(o),c.kind!=="dir")return;let l=t.get(oe.resolve(c.absolute));if(!l)return;l.sort((d,u)=>{let p=s(e[d]),h=s(e[u]);if(p!==h)return p<h?-1:1;return d-u});for(let d of l)a(d)};for(let o of n)a(o);return i}function Wc(e){let t=globalThis.Bun;if(t?.hash?.xxHash32)return t.hash.xxHash32(e)>>>0;let r=2166136261;for(let n=0;n<e.length;n++)r^=e[n],r=Math.imul(r,16777619);return r>>>0}function Hc(e,t){if(t<=0)return[];let r=4096,n=[0,Math.floor(t/3),Math.floor(t*2/3),Math.max(0,t-r)],i=[...new Set(n)],s=[],a=An(e,_n);try{for(let o of i){let c=Math.min(r,t-o);if(c<=0)continue;let l=Buffer.allocUnsafe(c),d=_s(a,l,0,c,o);if(d>0)s.push(Wc(l.subarray(0,d)))}}finally{As(a)}return s.sort((o,c)=>o-c)}function $c(e,t){let r=xn(e),n=Array(e.length),i=[],s=0,a=new Map,o=new Map;for(let y of e){if(y.kind!=="file"||y.size<t)continue;let g=`${y.dev}:${y.ino}`,m=o.get(g);if(m){a.set(y.index,m);continue}let k=Hc(y.absolute,y.size);s+=Math.min(y.size,16384),o.set(g,k),a.set(y.index,k),i.push(y.index)}let c=Array.from({length:e.length},(y,g)=>g),l=(y)=>{let g=y;while(c[g]!==g)c[g]=c[c[g]],g=c[g];return g},d=(y,g)=>{let m=l(y),k=l(g);if(m!==k)c[k]=m};for(let y=0;y<4;y++){let g=y*2,m=new Map;for(let k of i){let C=a.get(k);if(C.length<g+2)continue;let E=`${C[g]},${C[g+1]}`,A=m.get(E);if(A===void 0)m.set(E,k);else d(A,k)}}let u=new Map;for(let y of i){let g=l(y),m=u.get(g);if(m)m.push(y);else u.set(g,[y])}let p=[...u.values()].sort((y,g)=>Math.min(...y)-Math.min(...g)),h=0,b=0;for(let y=0;y<p.length;y++){let g=p[y];if(g.length>1)h+=g.length,b++;g.sort((m,k)=>{let C=e[m],E=e[k];if(C.size!==E.size)return E.size-C.size;let A=At(C.name),R=At(E.name);if(A!==R)return A<R?-1:1;return m-k});for(let m=0;m<g.length;m++)n[g[m]]=`1\x00l\x00${jt(y)}\x00${jt(m,4)}\x00${e[g[m]].name}`}for(let y of e){if(n[y.index]!==void 0)continue;if(y.kind==="dir")n[y.index]=`0\x00${y.name}`;else n[y.index]=`1\x00s\x00${jt(y.index)}\x00${y.name}`}return{order:Mn(e,r,n),sampledBytes:s,similarFiles:h,similarityGroups:b}}function Gc(e,t){if(t==="pass")return{order:e.map((i)=>i.index)};if(t==="dir")return{order:zc(e)};if(t==="window"){let i=Math.max(2,parseInt(process.env.FAST_CACHE_PLACEMENT_WINDOW??"128",10)||128),s=xn(e),a=e.map((o)=>{let c=Math.floor(o.index/i);if(o.kind==="dir")return`${jt(c)}\x000\x00${o.name}`;return`${jt(c)}\x001\x00${Jt(o.name)}\x00${Ar(o.size)}\x00${At(o.name)}\x00${o.name}`});return{order:Mn(e,s,a)}}if(t==="large"){let i=Math.max(.25,parseFloat(process.env.FAST_CACHE_PLACEMENT_LARGE_MIB??"1")||1),s=$c(e,Math.floor(i*1024*1024));return{order:s.order,sampledBytes:s.sampledBytes,largeFiles:e.filter((a)=>a.kind==="file"&&a.size>=i*1024*1024).length,similarFiles:s.similarFiles,similarityGroups:s.similarityGroups}}let r=xn(e),n=Array(e.length);for(let i of e){if(i.kind==="dir"){n[i.index]=`0\x00${i.name}`;continue}let s=i.name;if(t==="path")n[i.index]=`1\x00${s}`;else if(t==="ext")n[i.index]=`1\x00${Jt(s)}\x00${s}`;else if(t==="sizeext")n[i.index]=`1\x00${Ar(i.size)}\x00${Jt(s)}\x00${s}`;else n[i.index]=`1\x00${At(s)}\x00${Jt(s)}\x00${Ar(i.size)}\x00${s}`}return{order:Mn(e,r,n)}}async function*Ls(e){let t=_r();if(!t)throw Error("createOrderedTarStream called without FAST_CACHE_PLACEMENT");let{entries:r,metadataMs:n,usedNative:i}=Uc(e),s=performance.now(),a=Gc(r,t),o=performance.now()-s;if(f("orderedPlacement",t),f("orderedMetadataMs",Math.round(n)),f("orderedSortMs",Math.round(o)),f("orderedNativeMetadata",i),f("orderedEntries",r.length),a.sampledBytes!==void 0)f("orderedSampledBytes",a.sampledBytes);if(a.largeFiles!==void 0)f("orderedLargeFiles",a.largeFiles);if(a.similarFiles!==void 0)f("orderedSimilarFiles",a.similarFiles);if(a.similarityGroups!==void 0)f("orderedSimilarityGroups",a.similarityGroups);let c={entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0},l=262144,d=Buffer.alloc(l),u=0,p=function*(){if(u===0)return;let g=d.subarray(0,u);d=Buffer.alloc(l),u=0,yield g},h=function*(g){if(g.byteLength>=l){yield*p(),yield g;return}if(u+g.byteLength>l)yield*p();d.set(g,u),u+=g.byteLength},b=function*(g){if(!Yt(g)){if(u+W>l)yield*p();d.fill(0,u,u+W),Gt(g,d.subarray(u,u+W)),u+=W;return}let m=Qe(g,{paxPrefix:oe.posix.basename(g.name)||"entry"});for(let k of m.preamble)yield*h(k);yield*h(m.header)},y=new Map;for(let g of a.order){e.signal?.throwIfAborted();let m=r[g],k={name:m.name,mode:m.mode&4095,uid:m.uid,gid:m.gid,size:0,mtime:m.mtime,type:"file",linkname:"",uname:"",gname:"",devmajor:0,devminor:0};if(m.kind==="dir"){let A={...k,name:m.name.endsWith("/")?m.name:`${m.name}/`,type:"dir"};c.entries++,c.directories++,e.onEntry?.(A),yield*b(A);continue}if(m.kind==="symlink"){let A={...k,mode:511,type:"symlink",linkname:m.linkname};c.entries++,c.symlinks++,e.onEntry?.(A),yield*b(A);continue}if(m.kind!=="file")continue;if(m.nlink>1){let A=`${m.dev}:${m.ino}`,R=y.get(A);if(R!==void 0&&R!==m.name){let S={...k,type:"hardlink",linkname:R};c.entries++,c.hardlinks++,e.onEntry?.(S),yield*b(S);continue}if(R===void 0)y.set(A,m.name)}let C={...k,size:m.size,type:"file"};c.entries++,c.files++,e.onEntry?.(C),e.onFileBytes?.(m.size),c.uncompressedBytes+=m.size,yield*b(C);let E=Math.ceil(m.size/W)*W;if(E<=l){if(u+E>l)yield*p();if(m.size>0){let A=An(m.absolute,_n);try{let R=0;while(R<m.size){let S=_s(A,d,u+R,m.size-R,null);if(S<=0)break;R+=S}}finally{As(A)}}u+=E}else{yield*p();let A=An(m.absolute,_n),R=Tc(m.absolute,{fd:A,autoClose:!0,highWaterMark:262144}),S=m.size;for await(let P of R){e.signal?.throwIfAborted();let Y=P,D=Math.min(Y.length,S);if(D>0)S-=D,yield D===Y.length?Y:Y.subarray(0,D);if(S<=0)break}if(R.destroy(),await R.cancel?.().catch(()=>{return}),S>0){let P=Buffer.alloc(Math.min(S,1048576));while(S>0){let Y=Math.min(S,P.length);S-=Y,yield P.subarray(0,Y)}}let V=m.size%W;if(V!==0)yield Buffer.alloc(W-V)}}if(u>0)yield*p();if(e.emitEnd!==!1)yield et;e.onStats?.(c)}var Cs,Fc=61440,Pc=16384,Bc=32768,Ic=40960,_n;var Ts=Re(()=>{me();Cn();Kt();Cs=new Set(["pass","dir","window","large","path","ext","sizeext","basename"]);_n=Ss.O_RDONLY|(Ss.O_NOFOLLOW??0)});import{closeSync as Rn,constants as Rs,createReadStream as Fs,lstatSync as _t,mkdtempSync as Yc,openSync as Nn,opendirSync as Kc,readFileSync as Ps,readdirSync as Zt,readlinkSync as Bs,readSync as Vc,rmSync as Ns}from"node:fs";import{spawn as qc}from"node:child_process";import{cpus as Jc,tmpdir as jc}from"node:os";import{open as Xc}from"node:fs/promises";import*as se from"node:path";class Is{depth;items=[];getters=[];putters=[];closed=!1;error;constructor(e){this.depth=e}async push(e){if(this.closed)throw this.error??Error("queue closed");if(this.getters.length>0){this.getters.shift()(e);return}if(this.items.length<this.depth){this.items.push(e);return}await new Promise((t,r)=>{this.putters.push({item:e,resolve:t,reject:r})})}shift(){if(this.items.length>0){let e=this.items.shift(),t=this.putters.shift();if(t)this.items.push(t.item),t.resolve();return Promise.resolve(e)}if(this.closed)return this.error?Promise.reject(this.error):Promise.resolve(void 0);return new Promise((e)=>this.getters.push(e))}close(e){if(this.closed)return;this.closed=!0,this.error=e;for(let t of this.getters.splice(0))t(void 0);for(let t of this.putters.splice(0))t.reject(e??Error("queue closed"))}}function xt(e,t){if(se.sep==="/"&&e.startsWith(t)&&e[t.length]==="/")return e.slice(t.length+1);let r=se.relative(t,e),n=r===""?".":r;if(n.startsWith(`..${se.sep}`)||n==="..")n=e;return n.split(se.sep).join("/")}function Ye(e){return Math.floor(e.mtimeMs/1e3)}function nd(e){return(e&On)===ed}function Ln(e){return(e&On)===td}function id(e){return(e&On)===rd}function Xt(e,t){let r=-e,n=sd[r]??"EWALK",i=Error(`Cannot access ${t}: ${n} (errno ${r})`);return i.code=n,i.errno=r,i.path=t,i}function Os(e){let t=Nn(e,Mr);try{return Ps(t)}finally{Rn(t)}}async function ad(e){let t=await Xc(e,Mr);try{return new Uint8Array(await t.readFile())}finally{await t.close()}}function Ds(e){let t=Nn(e,Mr);try{return Fs(e,{fd:t,autoClose:!0,highWaterMark:262144})}catch(r){throw Rn(t),r}}async function*Tn(e,t=262144){let r=Buffer.allocUnsafe(t),n=0;for await(let i of e){if(n===0&&i.byteLength>=t){yield i;continue}let s=0;while(s<i.byteLength){let a=Math.min(i.byteLength-s,t-n);if(r.set(i.subarray(s,s+a),n),n+=a,s+=a,n===t)yield r,r=Buffer.allocUnsafe(t),n=0}}if(n>0)yield r.subarray(0,n)}async function*od(e){yield*Tn(ld(e))}function Us(){let e=process.env.FAST_CACHE_SYNC_READ;return e===void 0||e==="auto"?process.platform==="linux":e==="1"}function cd(e,t){let r=0,n=[...e];while(n.length>0){let i=n.pop(),s;try{s=Kc(i)}catch{continue}try{for(;;){let a=s.readSync();if(!a)break;if(r++,r>t)return!1;if(a.isDirectory())n.push(se.join(i,a.name))}}catch{}finally{try{s.closeSync()}catch{}}}return!0}function Lr(e){if(e.linkedFilesOnly||e.reemitParentDirs)return xr(e);if(!Us()&&process.platform==="darwin"&&(process.env.FAST_CACHE_SYNC_READ===void 0||process.env.FAST_CACHE_SYNC_READ==="auto")&&cd(e.roots,1024))return xr(e);return od(e)}function dd(e){return process.env.FAST_CACHE_NATIVE_ENCODE!=="0"&&!e.onEntry&&!e.linkedFilesOnly&&(!e.deferLinkedPath||e.disjointRoots===!0)&&!e.reemitParentDirs&&(e.roots.length===1||e.disjointRoots===!0)}async function*xr(e){let{workspace:t,roots:r,signal:n}=e,i=new Set,s=new Set,a=new Map,o={entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0},c=Math.max(0,parseInt(process.env.FAST_CACHE_GC_EVERY??"0",10)),l=0,d=pe(),u=0,p=0,h=Math.max(0,parseInt(process.env.FAST_CACHE_SAVE_GC??"0",10))*1024*1024,b=0;function y(N){if(h<=0)return;if(b+=N,b>=h)b=0,globalThis.Bun?.gc?.(!0)}let g=262144,m=Buffer.alloc(g),k=0;function C(){let N=m.subarray(0,k);return y(N.length),m=Buffer.alloc(g),k=0,N}function*E(N){let _=Qe(N,{paxPrefix:se.basename(N.name)||"entry"});for(let M of[..._.preamble,_.header]){if(k&&k+M.length>g)yield C();if(M.length>g)yield M;else m.set(M,k),k+=M.length}}let A;function*R(N){if(!e.reemitParentDirs)return;let _=se.dirname(N);if(_===A)return;A=_;let M;try{M=_t(_)}catch{return}if(!M.isDirectory())return;let q=xt(_,t),v={name:q.endsWith("/")?q:`${q}/`,mode:M.mode&4095,uid:M.uid,gid:M.gid,size:0,mtime:Ye(M),type:"dir",linkname:"",uname:"",gname:"",devmajor:0,devminor:0};o.entries++,o.directories++,e.onEntry?.(v),yield*E(v)}async function*S(N,_){let M=Ds(N),q=M[Symbol.asyncIterator](),v=_;for(;;){let L=d?performance.now():0,x=await q.next();if(d)p+=performance.now()-L;if(x.done)break;let F=x.value;n?.throwIfAborted();let T=Math.min(F.length,v);if(T>0)v-=T,yield T===F.length?F:F.subarray(0,T);if(v<=0)break}if(M.destroy?.(),await M.cancel?.().catch(()=>{return}),v>0){let L=Buffer.alloc(Math.min(v,1048576));while(v>0){let x=Math.min(v,L.length);v-=x,yield L.subarray(0,x)}}}let V=r.length>1&&!e.disjointRoots,P=[],Y,D=0;function z(N,_){if(P.length=0,Y=void 0,D=0,e.linkedFilesOnly&&!Ln(_.mode))throw Error(`Hardlinked file changed type during save: ${N}`);if(e.deferLinkedPath&&_.nlink>1&&Ln(_.mode))return e.deferLinkedPath(N),!1;let M=xt(N,t);if(V){if(i.has(M))return!1;i.add(M)}if(nd(_.mode)){let x={name:M.endsWith("/")?M:`${M}/`,mode:_.mode&4095,uid:_.uid,gid:_.gid,size:0,mtime:_.mtime,type:"dir",linkname:"",uname:"",gname:"",devmajor:0,devminor:0};o.entries++,o.directories++,e.onEntry?.(x);for(let F of E(x))P.push(F);return!0}if(id(_.mode)){let x={name:M,mode:511,uid:_.uid,gid:_.gid,size:0,mtime:_.mtime,type:"symlink",linkname:_.linkname??Bs(N),uname:"",gname:"",devmajor:0,devminor:0};o.entries++,o.symlinks++,e.onEntry?.(x);for(let F of E(x))P.push(F);return!1}if(!Ln(_.mode))return!1;if(_.nlink>1){let x=`${_.dev}:${_.ino}`,F=a.get(x);if(F!==void 0&&F!==M){let T={name:M,mode:_.mode&4095,uid:_.uid,gid:_.gid,size:0,mtime:_.mtime,type:"hardlink",linkname:F,uname:"",gname:"",devmajor:0,devminor:0};for(let G of R(N))P.push(G);o.entries++,o.hardlinks++,e.onEntry?.(T);for(let G of E(T))P.push(G);return!1}a.set(x,M)}let q=_.size,v={name:M,mode:_.mode&4095,uid:_.uid,gid:_.gid,size:q,mtime:_.mtime,type:"file",linkname:"",uname:"",gname:"",devmajor:0,devminor:0};for(let x of R(N))P.push(x);o.entries++,o.files++,e.onEntry?.(v),e.onFileBytes?.(q),o.uncompressedBytes+=q;let L=Math.ceil(q/W)*W;if(!Yt(v)){if(k+W>g)P.push(C());Gt(v,m.subarray(k,k+W)),k+=W}else for(let x of E(v))P.push(x);if(L<=g){if(k+L>g)P.push(C());if(q){let x=d?performance.now():0,F=Nn(N,Mr);try{let T=0;while(T<q){let G=Vc(F,m,k+T,q-T,null);if(!G)break;T+=G}}finally{Rn(F)}if(d)u+=performance.now()-x}k+=L}else{if(k)P.push(C());Y=S(N,q),D=L-q}if(c>0&&++l%c===0){let x=globalThis.Bun;if(typeof x?.gc==="function")x.gc(!0)}return!1}let I=performance.now(),O=Cr(r);f("nativeWalk",O!==void 0);let U=0,re=0,j={},X=Object.entries(Es);if(O&&dd(e)){f("nativeWalkEncode",!0);let N=()=>Buffer.allocUnsafe(1048576),_={},M={},q={};for(let x of[...r].sort()){if(n?.throwIfAborted(),V){if(s.has(x))continue;s.add(x)}let F=O.symbols.walkOpen(x,d,!0,e.deferLinkedPath!==void 0);if(F<0){if(F===-2||F===-20)continue;throw Xt(F,x)}O.symbols.walkWorkspace(F,t);try{for(;;){let T=N(),G=O.symbols.walkNext(F,T,T.length);if(G===0)break;if(G<0)throw Xt(G,x);y(G);let ne=0;while(ne+8<=G){let ye=T[ne],ce=T.readUInt32LE(ne+4),we=ne+8;if(we+ce>G)throw Error("Truncated native encode segment");if(ye===0){if(ce)yield T.subarray(we,we+ce)}else for(let Ce of qt(T.subarray(we,we+ce),ce)){let Ae=Ce.reason,ke=d?performance.now():0;z(Ce.path,Ce);for(let nt of P)yield nt;if(Y){for await(let nt of Y)yield nt;if(D)yield Buffer.alloc(D)}if(k)yield C();if(_[Ae]=(_[Ae]??0)+1,M[Ae]=(M[Ae]??0)+Ce.size,d)q[Ae]=(q[Ae]??0)+performance.now()-ke}ne=we+ce}}}finally{for(let[T,G]of X){let ne=O.symbols.walkCounter(F,G);j[T]=(j[T]??0)+ne}O.symbols.walkClose(F)}}let v=j.summaryBytes??0;if(v)e.onFileBytes?.(v);o.entries+=j.summaryEntries??0,o.files+=j.summaryFiles??0,o.directories+=j.summaryDirs??0,o.symlinks+=j.summarySymlinks??0,o.hardlinks+=j.summaryHardlinks??0,o.uncompressedBytes+=v;let L=["none","error","type","hardlink","meta","fd"];for(let[x,F]of Object.entries(_)){let T=L[Number(x)]??`reason${x}`;f(`fallback.${T}.count`,F),f(`fallback.${T}.bytes`,M[Number(x)]??0),f(`fallback.${T}.ms`,q[Number(x)]??0)}}else if(O){let N=Buffer.allocUnsafe(262144);for(let _ of[...r].sort()){if(n?.throwIfAborted(),V){if(s.has(_))continue;s.add(_)}let M=O.symbols.walkOpen(_,d);if(M<0){if(M===-2||M===-20)continue;throw Xt(M,_)}try{for(;;){let q=d?performance.now():0,v=O.symbols.walkNext(M,N,N.length);if(d)U+=performance.now()-q;if(v===0)break;if(v<0)throw Xt(v,_);let L=d?performance.now():0,x=qt(N,v);if(d)re+=performance.now()-L;for(let F of x){if(n?.throwIfAborted(),F.kind==="error")throw Xt(-F.errno,F.path);z(F.path,F);for(let T of P)yield T;if(Y){if(yield*Y,D)yield Buffer.alloc(D)}}}}finally{if(d)for(let[q,v]of X)j[q]=(j[q]??0)+O.symbols.walkCounter(M,v);O.symbols.walkClose(M)}}}else{let N=[...r].sort().reverse();while(N.length>0){n?.throwIfAborted();let _=N.pop();if(V){if(s.has(_))continue;s.add(_)}let M;try{M=_t(_)}catch(L){let x=L.code;if(x==="ENOENT"||x==="ENOTDIR")continue;throw L}let q=z(_,{mode:M.mode,size:M.size,uid:M.uid,gid:M.gid,mtime:Ye(M),nlink:M.nlink,ino:M.ino,dev:M.dev});for(let L of P)yield L;if(Y){if(yield*Y,D)yield Buffer.alloc(D)}if(!q)continue;let v;try{v=Zt(_)}catch(L){let x=L.code;if(x==="ENOENT"||x==="ENOTDIR"||x==="EACCES")continue;throw L}v.sort();for(let L=v.length-1;L>=0;L--)N.push(se.sep==="/"&&_!=="/"?`${_}/${v[L]}`:se.join(_,v[L]))}}if(d){f("nativeWalkFfiMs",U),f("nativeWalkDecodeMs",re),f("saveReadMs",u),f("saveLargeReadMs",p);for(let[N,_]of Object.entries(j))f(`nativeWalk.${N}`,_)}if(k)yield m.subarray(0,k);if(e.emitEnd!==!1)yield et;if(pe())f("iterativeWalkMs",performance.now()-I);e.onStats?.(o)}async function*ld(e){let{workspace:t,roots:r,signal:n}=e,i=new Is(Math.max(1,parseInt(process.env.FAST_CACHE_PREFETCH??String(Qc),10))),s={entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0},a=Math.max(0,parseInt(process.env.FAST_CACHE_GC_EVERY??"0",10)),o=Us(),c=pe();if(o){yield*xr(e);return}let l=0,d=performance.now(),u=0,p=(async()=>{let m=new Set,k=new Set,C=new Map,E=async(A)=>{n?.throwIfAborted();let R=se.resolve(A);if(k.has(R))return;k.add(R);let S;try{S=_t(R)}catch(D){let z=D.code;if(z==="ENOENT"||z==="ENOTDIR")return;throw D}if(e.linkedFilesOnly&&!S.isFile())throw Error(`Hardlinked file changed type during save: ${R}`);if(e.deferLinkedPath&&S.nlink>1&&S.isFile()){e.deferLinkedPath(R);return}let V=xt(R,t);if(m.has(V))return;if(m.add(V),S.isDirectory()){let z={name:V.endsWith("/")?V:`${V}/`,mode:S.mode&4095,uid:S.uid,gid:S.gid,size:0,mtime:Ye(S),type:"dir",linkname:"",uname:"",gname:"",devmajor:0,devminor:0};s.entries++,s.directories++,e.onEntry?.(z),await i.push(z);let I;try{I=Zt(R)}catch(O){let U=O.code;if(U==="ENOENT"||U==="ENOTDIR"||U==="EACCES")return;throw O}I.sort();for(let O of I)await E(se.join(R,O));return}if(S.isSymbolicLink()){let D=Bs(R),z={name:V,mode:511,uid:S.uid,gid:S.gid,size:0,mtime:Ye(S),type:"symlink",linkname:D,uname:"",gname:"",devmajor:0,devminor:0};s.entries++,s.symlinks++,e.onEntry?.(z),await i.push(z);return}if(!S.isFile())return;if(S.nlink>1){let D=`${S.dev}:${S.ino}`,z=C.get(D);if(z!==void 0){let I={name:V,mode:S.mode&4095,uid:S.uid,gid:S.gid,size:0,mtime:Ye(S),type:"hardlink",linkname:z,uname:"",gname:"",devmajor:0,devminor:0};s.entries++,s.hardlinks++,e.onEntry?.(I),await i.push(I);return}C.set(D,V)}let P=S.size,Y={name:V,mode:S.mode&4095,uid:S.uid,gid:S.gid,size:P,mtime:Ye(S),type:"file",linkname:"",uname:"",gname:"",devmajor:0,devminor:0,absolute:R};if(P<=Zc)if(o)if(c){let D=performance.now();Y.data=Os(R),u+=performance.now()-D}else Y.data=Os(R);else Y.prefetch=ad(R),Y.prefetch.catch(()=>{return});s.entries++,s.files++,e.onEntry?.(Y),await i.push(Y)};try{let A=[...r].sort();for(let R of A)await E(R);i.close(),f("producerMs",performance.now()-d),f("producerReadMs",u)}catch(A){throw i.close(A),A}})();function*h(m){let k=Qe(m,{paxPrefix:se.basename(m.name)||"entry"});for(let C of k.preamble)yield C;yield k.header}let b=async function*(m,k){if(k===0)return;let C=Ds(m),E=k;for await(let A of C){n?.throwIfAborted();let R=A,S=Math.min(R.length,E);if(S>0)E-=S,yield S===R.length?R:R.subarray(0,S);if(E<=0)break}if(C.destroy?.(),await C.cancel?.().catch(()=>{return}),E>0){let A=Buffer.alloc(Math.min(E,1048576));while(E>0){let R=Math.min(E,A.length);E-=R,yield A.subarray(0,R)}}},y=0,g=performance.now();try{while(!0){let m=await i.shift();if(!m)break;n?.throwIfAborted();for(let E of h(m))yield E;if(m.type!=="file")continue;e.onFileBytes?.(m.size),s.uncompressedBytes+=m.size;let k=0;if(m.data){let E=m.data,A=Math.min(E.byteLength,m.size);if(A>0)k=A,yield A===E.byteLength?E:E.subarray(0,A)}else if(m.prefetch){let E=c?performance.now():0,A=await m.prefetch;if(c)y+=performance.now()-E;let R=Math.min(A.byteLength,m.size);if(R>0)k=R,yield R===A.byteLength?A:A.subarray(0,R)}else if(m.absolute)for await(let E of b(m.absolute,m.size))k+=E.byteLength,yield E;if(k<m.size){let E=m.size-k,A=Buffer.alloc(Math.min(E,1048576));while(E>0){let R=Math.min(E,A.length);E-=R,yield A.subarray(0,R)}}let C=m.size%W;if(C!==0)yield Buffer.alloc(W-C);if(a>0&&++l%a===0){let E=globalThis.Bun;if(typeof E?.gc==="function")E.gc(!0)}}if(e.emitEnd!==!1)yield et;f("consumerMs",performance.now()-g),f("consumerReadMs",y),e.onStats?.(s)}finally{i.close(),await p.catch(()=>{return})}}function Fn(e,t,r){return xr({workspace:e.workspace,roots:t,signal:e.signal,disjointRoots:!0,linkedFilesOnly:!0,reemitParentDirs:!0,emitEnd:!1,onEntry:e.onEntry,onStats:(n)=>Tr(r,n)})}function ud(){return{entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0}}function Pn(e){try{let t=JSON.parse(Ps(e,"utf8"));if(!Array.isArray(t.linkedPaths)||!t.stats)throw Error("Invalid fragment sidecar");return t}catch(t){throw Error(`Cannot read fragment metadata: ${e}`,{cause:t})}}function Tr(e,t){e.entries+=t.entries,e.files+=t.files,e.directories+=t.directories,e.symlinks+=t.symlinks,e.hardlinks+=t.hardlinks,e.uncompressedBytes+=t.uncompressedBytes}function fd(e){let t=0,r=[e];while(r.length>0){let n=r.pop(),i;try{i=_t(n)}catch{continue}if(i.isDirectory()){let s;try{s=Zt(n)}catch{continue}for(let a of s)r.push(se.join(n,a))}else if(i.isFile())t+=i.size}return t}function zs(e,t){let r=0,n=[...e];while(n.length>0){let i=n.pop(),s;try{s=_t(i)}catch{continue}if(r+=1024,r>t)return!1;if(s.isDirectory()){let a;try{a=Zt(i)}catch{continue}for(let o of a)n.push(se.join(i,o))}else if(s.isFile()){if(r+=s.size,r>t)return!1}}return!0}function hd(e,t,r,n){let i=[],s=0;for(let a=0;a<r;a++){let o=r-a;if(o===1){i.push(e.slice(s));break}let c=0;for(let b=s;b<e.length;b++)c+=t[b]??0;let l=c/o,d=a===0&&n>0?l*Math.min(1,n):l,u=[],p=0,h=e.length-(o-1);while(s<h)if(u.push(e[s]),p+=t[s]??0,s++,p>=d)break;i.push(u)}return i}function Qt(e){if(_r()!==null)return null;let t=e.roots[0];if(process.env.FAST_CACHE_FRAGMENT_READY!=="1")return null;if(process.env.FAST_CACHE_PARALLEL_SAVE==="0")return null;if(!t||process.platform!=="linux"&&process.platform!=="darwin"||e.roots.length!==1)return null;let r;try{r=_t(t)}catch{return null}if(!r.isDirectory())return null;let n=Zt(t).sort(),i=Math.max(2,parseInt(process.env.FAST_CACHE_PARALLEL_MIN_CHILDREN??"64",10));if(n.length<i)return null;let s=parseInt(process.env.FAST_CACHE_PARALLEL_WORKERS??"0",10),a=Math.min(s>0?s:Math.min(4,Math.max(1,Jc().length-1)),n.length);if(a<2)return null;let o=n.map((p)=>se.join(t,p)),c=Math.max(0,parseFloat(process.env.FAST_CACHE_FIRST_FRAME_FRACTION??"0.5")||0),l=process.env.FAST_CACHE_PARALLEL_BALANCE!=="0",d,u=[];if(l){let p=o.map(fd);d=hd(o,p,a,c);let h=new Map;o.forEach((b,y)=>h.set(b,p[y])),u=d.map((b)=>b.reduce((y,g)=>y+(h.get(g)??0),0))}else{let p=Math.ceil(n.length/a);d=[];for(let h=0;h<n.length;h+=p)d.push(o.slice(h,h+p))}return{root:t,rootStat:r,children:n,groups:d,estimatedBytes:u}}async function*md(e,t){let r=t===void 0?Qt(e):t;if(!r){yield*Lr(e);return}let{root:n,rootStat:i,groups:s}=r,a=Yc(se.join(jc(),"fast-cache-frag-")),o=process.env.FAST_CACHE_FRAGMENT_SCRIPT||"",c=o?[o,"--write-fragment"]:["--write-fragment"],l=s.map((d,u)=>{let p=se.join(a,`${u}.tar`),h=se.join(a,`${u}.hardlinks.json`),b=qc(process.execPath,[...c,p,e.workspace,...d],{env:{...process.env,FAST_CACHE_DEFERRED_HARDLINKS:h},stdio:["ignore","ignore","pipe"]}),y=[];b.stderr?.on("data",(m)=>y.push(m));let g=new Promise((m,k)=>{b.on("error",k),b.on("exit",(C)=>m(C??1))});return{child:b,output:p,sidecar:h,exited:g,stderr:y}});try{let d=xt(n,e.workspace),u={name:d.endsWith("/")?d:`${d}/`,mode:i.mode&4095,uid:i.uid,gid:i.gid,size:0,mtime:Ye(i),type:"dir",linkname:"",uname:"",gname:"",devmajor:0,devminor:0},p=Qe(u,{paxPrefix:se.basename(u.name)||"entry"});for(let y of p.preamble)yield y;yield p.header;for(let y of l){let g=await y.exited;if(g!==0)throw Error(`Save fragment failed (${g}): ${Buffer.concat(y.stderr).toString("utf8").slice(-2e3)}`);let m=Fs(y.output);for await(let k of m)yield k;Ns(y.output,{force:!0})}let h=[],b=ud();for(let y of l){let g=Pn(y.sidecar);Tr(b,g.stats);for(let m of g.linkedPaths)h.push(m)}if(h.length)yield*Fn(e,h,b);if(b.entries++,b.directories+=1,e.emitEnd!==!1)yield et;f("parallelFragments",s.length),f("deferredHardlinks",b.hardlinks),e.onStats?.(b)}finally{for(let d of l)if(d.child.exitCode===null)d.child.kill("SIGKILL");Ns(a,{recursive:!0,force:!0})}}function Bn(e,t){if(_r()!==null&&xs(e))return Tn(Ls(e));if((process.platform==="linux"||process.platform==="darwin")&&e.roots.length===1&&process.env.FAST_CACHE_PARALLEL_SAVE!=="0")return Tn(md(e,t));return Lr(e)}var Zc=1048576,Qc=64,On=61440,ed=16384,td=32768,rd=40960,sd,Mr;var Rr=Re(()=>{me();Cn();Ts();Kt();sd=process.platform==="darwin"?{2:"ENOENT",12:"ENOMEM",13:"EACCES",20:"ENOTDIR",22:"EINVAL",24:"EMFILE",55:"ENOBUFS",62:"ELOOP",63:"ENAMETOOLONG"}:{2:"ENOENT",12:"ENOMEM",13:"EACCES",20:"ENOTDIR",22:"EINVAL",24:"EMFILE",36:"ENAMETOOLONG",40:"ELOOP",105:"ENOBUFS"};Mr=Rs.O_RDONLY|(Rs.O_NOFOLLOW??0)});import{createWriteStream as au,writeFileSync as ou}from"node:fs";async function qa(e,t,r){let n=performance.now(),i=process.cpuUsage(),s=au(e,{highWaterMark:1048576}),a=process.env.FAST_CACHE_DEFERRED_HARDLINKS,o=[],c,l={workspace:t,roots:r,disjointRoots:!0,deferLinkedPath:a?(h)=>o.push(h):void 0,emitEnd:!1,onStats:(h)=>{c=h}},d=process.env.FAST_CACHE_FRAGMENT_COMPRESSION,u=Lr(l),p=d==="zstd"||d==="gzip"?ct(u,d==="gzip"?"gzip":"zstd-without-long"):u;try{for await(let h of p)if(!s.write(h))await new Promise((b,y)=>{s.once("drain",b),s.once("error",y)})}finally{await new Promise((h,b)=>s.end((y)=>y?b(y):h()))}if(a){let h=process.cpuUsage(i);ou(a,JSON.stringify({linkedPaths:o,cpuUserMs:h.user/1e3,cpuSystemMs:h.system/1e3,wallMs:performance.now()-n,stats:c??{entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0}}))}}var Ja=Re(()=>{Rr();dt();xe()});$e();me();$e();me();function co(){let e=process.env.GITHUB_SERVER_URL;if(!e)return!1;let t=new URL(e).hostname.toLowerCase();return t!=="github.com"&&![".ghe.com",".localhost"].some((r)=>t.endsWith(r))}function wt(){if(co())return"v1";return process.env.ACTIONS_CACHE_SERVICE_V2?"v2":"v1"}function ur(){if(wt()==="v2")return process.env.ACTIONS_RESULTS_URL||"";return process.env.ACTIONS_CACHE_URL||process.env.ACTIONS_RESULTS_URL||""}function fr(e=process.env,t=process.platform){return t==="linux"&&e.GITHUB_ACTIONS==="true"&&e.RUNNER_ENVIRONMENT==="github-hosted"}function Mi(e=process.env,t=process.platform){return t==="darwin"&&e.GITHUB_ACTIONS==="true"&&e.RUNNER_ENVIRONMENT==="github-hosted"}function Li(e=process.env,t=process.platform){return t==="win32"&&e.GITHUB_ACTIONS==="true"&&e.RUNNER_ENVIRONMENT==="github-hosted"}function tn(){if(wt()==="v2")return!!process.env.ACTIONS_RESULTS_URL;return!!process.env.ACTIONS_CACHE_URL}var Ti=["none","read","write","write-only"];function bt(){return(process.env.ACTIONS_CACHE_MODE||"").trim().toLowerCase()}function Ri(e=bt()){if(!Ti.includes(e))return!0;return e==="read"||e==="write"}function Ni(e=bt()){if(!Ti.includes(e))return!0;return e==="write"||e==="write-only"}function Xe(){let e=process.env.ACTIONS_RUNTIME_TOKEN;if(!e)throw Error("Unable to get the ACTIONS_RUNTIME_TOKEN env variable");return e}$e();xe();Oe();me();dt();import*as Hr from"node:path";Oe();me();Kt();import{spawnSync as Wo}from"node:child_process";import{chmodSync as Ho,closeSync as rs,constants as Ie,fchmodSync as ns,futimesSync as is,lstatSync as br,mkdirSync as $o,openSync as kr,realpathSync as ss,unlinkSync as Go,utimesSync as Yo,writeSync as as,writevSync as Ko}from"node:fs";import{copyFile as Vo,link as qo,lstat as ut,lutimes as Jo,mkdir as jo,open as hn,realpath as mn,symlink as Xo,unlink as ft}from"node:fs/promises";import{availableParallelism as Zo,cpus as Qo}from"node:os";import*as Z from"node:path";import{mkdtempSync as Mo,rmSync as Lo,writeFileSync as To}from"node:fs";import{createRequire as Ro}from"node:module";import{tmpdir as No}from"node:os";import{join as Ji}from"node:path";import{Worker as Oo}from"node:worker_threads";var ln=`// Linux x86-64 ABI. Compiled in memory by Bun's bundled TCC; no system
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
`;var qi=`// macOS implementation of the batched small-file writer. The batch layout is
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
`;var Fo=Ro(import.meta.url),Po=`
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
`,ji=16,Xi=16,Bo=1,Io=2,un=2147483647;function wr(e,t){if(!Number.isSafeInteger(e)||e<0||e>un-(t-1))throw Error("write batch too large");return e+t-1&~(t-1)}function Zi(e){return Number.isInteger(e)&&e>=0&&e<=4294967295}function Qi(){if(process.platform!=="linux"||process.arch!=="x64"||typeof Bun>"u")return;let e;try{let{cc:t}=Fo("bun:ffi");e=Mo(Ji(No(),"fast-cache-"));let r=Ji(e,"write.c");return To(r,ln,{flag:"wx"}),t({source:r,symbols:{writeBatch:{args:["ptr","i32"],returns:"i32"}}})}catch{return}finally{if(e)Lo(e,{recursive:!0,force:!0})}}function es(e,t){let r=ts(t),n=Buffer.from(r),i=new DataView(r),s;try{s=e.symbols.writeBatch(n,r.byteLength)}catch{s=void 0}return{buffer:n,dataOffset:i.getUint32(4,!0),results:new Int32Array(r,i.getUint32(8,!0),t.length),status:s}}function ts(e){let t=e.length,r=0,n=0,i=0;for(let g of e){if(g.path.includes("\x00"))throw Error("write path contains NUL");if(!Number.isSafeInteger(g.size)||g.size<0||g.size>un)throw Error("invalid write job size");if(!Number.isInteger(g.mode)||g.mode<0||g.mode>65535)throw Error("invalid write job mode");let m=0;for(let k of g.chunks)if(m+=k.length,!Number.isSafeInteger(m)||m>g.size)throw Error("write job chunk size mismatch");if(m!==g.size)throw Error("write job chunk size mismatch");if(r+=Buffer.byteLength(g.path)+1,n+=g.size,n>un)throw Error("write batch too large");if(!Zi(g.mtime))i++}let s=ji+t*Xi,a=wr(s+r,8),o=wr(a+n,4),c=wr(o+t*4,8),l=new ArrayBuffer(wr(c+i*8,8)),d=new DataView(l),u=new Uint8Array(l),p=Buffer.from(l);d.setUint32(0,t,!0),d.setUint32(4,a,!0),d.setUint32(8,o,!0);let h=s,b=a,y=c;for(let g=0;g<t;g++){let m=e[g],k=ji+g*Xi,C=Buffer.byteLength(m.path),E=Zi(m.mtime);if(p.write(m.path,h,C,"utf8"),u[h+C]=0,d.setUint32(k,h,!0),d.setUint32(k+4,m.size,!0),d.setUint16(k+8,m.mode,!0),E)d.setUint16(k+10,m.size>0?Bo:0,!0),d.setUint32(k+12,m.mtime,!0);else d.setUint16(k+10,Io,!0),d.setUint32(k+12,y,!0),d.setFloat64(y,m.mtime,!0),y+=8;h+=C+1;for(let A of m.chunks)u.set(A,b),b+=A.length;m.chunks.length=0}return l}var Do=1048576,Uo=67108864,zo=256;class fn{workers=[];queue=[];batchSize;maxPending;maxPendingBytes;capacityWaiters=[];pending=0;pendingBytes=0;closed=!1;diag;constructor(e,t={}){let r=t.wide===!0,n=Math.max(1,e);if(this.diag=process.env.FAST_CACHE_WRITE_DIAG==="1"?{workers:n,batchSize:0,enqueuedJobs:0,queueDepthMax:0,pendingMax:0,capacityWaits:0,capacityWaitMs:0,dispatchBatches:0,workerBatchCount:0,workerBatchMs:0,workerBatchMaxMs:0,workerFiles:0,workerJsFiles:0,workerNativeFiles:0,workerOverwrites:0,workerUnlinks:0,workerChmods:0,workerFutimens:0,workerCreateMs:0,workerWriteMs:0,workerMetaMs:0,workerCloseMs:0,postMessageMs:0,closeWaitMs:0}:void 0,this.batchSize=Math.max(1,t.batchSize??(r?zo:process.platform==="linux"?64:32)),this.maxPending=Math.max(1,t.maxPending??(r?1024:256)),this.maxPendingBytes=r?Uo:Number.POSITIVE_INFINITY,this.diag)this.diag.batchSize=this.batchSize;for(let i=0;i<n;i++)try{let s=process.env.FAST_CACHE_NATIVE_WRITE,a=new Oo(Po,{eval:!0,workerData:typeof Bun>"u"?void 0:process.platform==="linux"&&process.arch==="x64"?s==="0"?void 0:ln:process.platform==="darwin"&&s==="1"?qi:void 0}),o={worker:a,busy:!1,dead:!1,jobs:[]};a.on("message",(l)=>{if(this.diag){if(o.dispatchStartedAt!==void 0){let p=performance.now()-o.dispatchStartedAt;this.diag.workerBatchCount++,this.diag.workerBatchMs+=p,this.diag.workerBatchMaxMs=Math.max(this.diag.workerBatchMaxMs,p),o.dispatchStartedAt=void 0}let u=l.__diag;if(u)this.diag.workerFiles+=u.files??0,this.diag.workerJsFiles+=u.jsFiles??0,this.diag.workerNativeFiles+=u.nativeFiles??0,this.diag.workerOverwrites+=u.overwrites??0,this.diag.workerUnlinks+=u.unlinks??0,this.diag.workerChmods+=u.chmods??0,this.diag.workerFutimens+=u.futimens??0,this.diag.workerCreateMs+=u.createMs??0,this.diag.workerWriteMs+=u.writeMs??0,this.diag.workerMetaMs+=u.metaMs??0,this.diag.workerCloseMs+=u.closeMs??0}let d=o.jobs;o.jobs=[],o.busy=!1;for(let u=0;u<d.length;u++){let p=l[u];d[u].onDone(p===void 0?void 0:Error(p)),this.pending--,this.pendingBytes-=d[u].job.size}this.wakeCapacity(),this.dispatch()});let c=(l)=>{o.dead=!0;for(let d of o.jobs)d.onDone(l),this.pending--,this.pendingBytes-=d.job.size;if(o.jobs=[],o.busy=!1,!this.available)this.failQueued(l);this.wakeCapacity(),this.dispatch()};a.on("error",c),a.on("exit",()=>c(Error("write worker exited"))),this.workers.push(o)}catch{break}}get available(){return!this.closed&&this.workers.some((e)=>!e.dead)}enqueue(e,t){if(!this.available){t(Error("write pool unavailable"));return}if(!this.hasCapacity(e.size))return this.waitForCapacity(e,t);if(this.pending++,this.pendingBytes+=e.size,this.queue.push({job:e,onDone:t}),this.diag)this.diag.enqueuedJobs++,this.diag.queueDepthMax=Math.max(this.diag.queueDepthMax,this.queue.length),this.diag.pendingMax=Math.max(this.diag.pendingMax,this.pending);this.dispatch()}hasCapacity(e){if(this.pending>=this.maxPending)return!1;return this.pending===0||this.pendingBytes+e<=this.maxPendingBytes}async waitForCapacity(e,t){while(this.available&&!this.hasCapacity(e.size))if(this.diag){let r=performance.now();this.diag.capacityWaits++,await new Promise((n)=>this.capacityWaiters.push({size:e.size,resolve:n})),this.diag.capacityWaitMs+=performance.now()-r}else await new Promise((r)=>this.capacityWaiters.push({size:e.size,resolve:r}));return this.enqueue(e,t)}wakeCapacity(){while(this.capacityWaiters.length>0&&this.hasCapacity(this.capacityWaiters[0].size))this.capacityWaiters.shift().resolve()}dispatch(){if(this.closed)return;for(let e of this.workers){if(e.busy||e.dead)continue;if(this.queue.length===0)return;let t=Math.min(this.batchSize,this.queue.length),r=0;for(let i=0;i<t;i++){let s=this.queue[i].job.size;if(i&&r+s>Do){t=i;break}r+=s}if(process.platform==="linux"&&t<this.queue.length){let i=this.queue[t].job.path,s=i.slice(0,i.lastIndexOf("/")+1),a=t;while(a>t/2&&this.queue[a-1].job.path.startsWith(s))a--;if(a>t/2)t=a}let n=this.queue.splice(0,t);if(e.busy=!0,e.jobs=n,this.diag)this.diag.dispatchBatches++,e.dispatchStartedAt=performance.now();try{let i=ts(n.map((s)=>s.job));if(this.diag){let s=performance.now();e.worker.postMessage(i,[i]),this.diag.postMessageMs+=performance.now()-s}else e.worker.postMessage(i,[i])}catch(i){if(this.diag)e.dispatchStartedAt=void 0;e.busy=!1,e.jobs=[];for(let s of n)s.onDone(i),this.pending--,this.pendingBytes-=s.job.size;this.wakeCapacity()}}}failQueued(e){for(let t of this.queue.splice(0))t.onDone(e),this.pending--,this.pendingBytes-=t.job.size}diagnostics(){return this.diag?{...this.diag}:void 0}async close(){let e=this.diag?performance.now():0;if(this.closed=!0,this.failQueued(Error("write pool closed")),this.wakeCapacity(),await Promise.allSettled(this.workers.map((t)=>t.worker.terminate())),this.diag)this.diag.closeWaitMs=performance.now()-e;this.workers.length=0}}var pn=new Map,os=!1;function gn(e){if(!os)os=!0,process.on("exit",()=>{for(let[n,i]of pn)process.stderr.write(`leaked FileHandle fd=${n}
${i}
`)});let t=e.fd;pn.set(t,Error(`opened fd ${t}`).stack??"");let r=e.close.bind(e);return e.close=async()=>(pn.delete(t),r()),e}var ec=16777216,vr=Promise.resolve(),cs=64,tc=128,ds=4e4,rc=1048576,Er=4194304,nc=4194304,Sr=/(?:^|\/)\.{1,2}(?:\/|$)|^\/|\/\/|\/$|\0/,yn=Ie.O_NOFOLLOW??0,ic=8,sc="/usr/bin/chattr";function ac(e,t){if(process.platform!=="linux")return{status:null,error:Error("chattr is only available on Linux")};let r=Wo(e,t,{stdio:"ignore",windowsHide:!0});return{status:r.status,error:r.error}}function St(){return process.platform==="win32"}function oc(e){let t=e.replace(/\//g,"\\");if(/^(\\\\[?.]\\)/.test(t)||t.includes("\\\\.\\"))return"Unsafe Windows device path";let r=t.split("\\");for(let n=0;n<r.length;n++){let i=r[n];if(!i||i==="."||i==="..")continue;if(i.endsWith(".")||i.endsWith(" "))return"Unsafe Windows path component";let s=n===0&&/^[a-zA-Z]:$/.test(i);if(!s&&i.includes(":"))return"Unsafe Windows path component";if(s)continue;let a=i.split(".")[0].toLowerCase();if(/^(con|prn|aux|nul|com[1-9]|lpt[1-9])$/.test(a))return"Reserved Windows device name"}return}function cc(e){let t=Z.resolve(e);if(St())t=t.toLowerCase();return t}function be(e,t){let r=e,n=t;if(St())r=r.toLowerCase(),n=n.toLowerCase();if(r===n)return!0;let i=n.endsWith(Z.sep)?n:`${n}${Z.sep}`;return r.startsWith(i)}class wn{destination;allowedRoots;concurrency;maxBuffered;umask;signal;onEntry;onWarning;deferDirectoryMetadata;blockedSymlinks;fastTar;onDeferredHardlink;state="header";remainder=Buffer.alloc(0);parsedBytes=0;currentFile;remainingData=0;remainingPadding=0;fileWritten=0;meta;pendingPax;globalPax=new Map;pendingLongName;pendingLongLink;activeFiles=0;pendingFiles=0;completedFiles=0;gcEvery=Math.max(0,parseInt(process.env.FAST_CACHE_GC_EVERY??"10000",10));bufferedBytes=0;slotWaiters=[];bufferWaiters=[];drainWaiters=[];firstError;dirSafe=new Set;lastDir="";lastDirSync="";dirPromises=new Map;symlinkParents=new Set;canonicalRootsPromise;canonicalRootsSyncCache;syncLimit;writeWorkers;writeWorkersAuto;wide=!1;archiveBytes;smallFiles=0;writePool;pendingHardlinks=[];hardlinkConcurrency;hardlinkSourceMs=0;hardlinkSafetyMs=0;hardlinkTargetPrepMs=0;hardlinkLinkMs=0;finishWriterWaitMs=0;finishHardlinkMs=0;finishDirMetaMs=0;openHandles=0;dirMeta=new Map;inlineJobs=[];inlineNative;inlineNativeChecked=!1;inlineFiles=0;inlineBytes=0;inlineHostCache;noatimeRoots;noatimeSpawn;onDirectoryCreated;noatimeCalls=0;noatimeWarned=!1;skipIdentical;cloneHardlinks;fastParent;onFirstFileStart;onFirstFileOpen;firstFileStarted=!1;firstFileOpened=!1;stats={entries:0,files:0,directories:0,symlinks:0,hardlinks:0,skipped:0,identicalSkipped:0,fileBytes:0,maxBufferedBytes:0,maxActiveFiles:0,inlineNativeFiles:0,noatimeRoots:0};constructor(e){this.destination=Z.resolve(e.destination);let t=[this.destination,...e.allowedRoots??[]].map(cc);this.allowedRoots=[...new Set(t)],this.concurrency=Math.max(1,e.concurrency??64),this.maxBuffered=Math.max(1048576,e.maxBufferedBytes??134217728),this.umask=e.umask??process.umask(),this.signal=e.signal,this.onEntry=e.onEntry,this.onWarning=e.onWarning,this.deferDirectoryMetadata=e.deferDirectoryMetadata===!0,this.blockedSymlinks=(e.blockedSymlinks??[]).map((c)=>Z.isAbsolute(c)?Z.normalize(c):Z.resolve(this.destination,c)),this.fastTar=e.fastTar===!0,this.onDeferredHardlink=e.onDeferredHardlink;let r=parseInt(process.env.FAST_CACHE_HARDLINK_CONCURRENCY??"",10);this.hardlinkConcurrency=Number.isFinite(r)&&r>0?Math.min(64,Math.floor(r)):Math.min(32,this.concurrency);let n=e.noatimeRoots;this.noatimeRoots=n&&n.length>0?new Set(n.map((c)=>Z.resolve(c))):void 0,this.noatimeSpawn=e.noatimeSpawn??ac,this.onDirectoryCreated=e.onDirectoryCreated,this.skipIdentical=e.skipIdentical??process.env.FAST_CACHE_SKIP_IDENTICAL==="1",this.cloneHardlinks=e.cloneHardlinks??process.env.FAST_CACHE_CLONE_HARDLINKS==="1",this.fastParent=e.fastParent??process.env.FAST_CACHE_FAST_PARENT==="1",this.onFirstFileStart=e.onFirstFileStart,this.onFirstFileOpen=e.onFirstFileOpen;let i=process.platform==="win32"?4:process.platform==="darwin"?4:process.platform==="linux"?2:0,s=process.env.FAST_CACHE_WRITE_WORKERS;this.writeWorkersAuto=s===void 0||s==="auto";let a=Math.max(0,parseInt(s&&s!=="auto"?s:String(i),10));this.writeWorkers=a;let o=process.env.FAST_CACHE_SYNC_EXTRACT_LIMIT;this.syncLimit=o!==void 0?Math.max(0,parseInt(o,10)):a>0?262144:0}checkAllowedResolved(e,t){if(e.includes("\x00"))throw new K(`Tar entry contains a NUL byte: ${JSON.stringify(t)}`);if(St()){if(/^[a-zA-Z]:/.test(t)||t.startsWith("//")||t.startsWith("\\\\")){if(!this.allowedRoots.some((r)=>be(e,r)))throw new K(`Tar entry escapes allowed roots: ${t}`)}}if(!this.allowedRoots.some((r)=>be(e,r)))throw new K(`Tar entry escapes allowed roots: ${t}`)}resolveEntryTarget(e){if(!e)throw new K("Tar entry has an empty name");if(St()){let r=oc(e);if(r)throw new K(`${r}: ${e}`)}let t;if(Z.sep==="/"&&this.destination!=="/"&&!Sr.test(e))t=`${this.destination}/${e}`;else if(this.fastParent&&Z.sep==="/"&&e.startsWith("/")&&!Sr.test(e)&&this.allowedRoots.some((r)=>e===r||e.startsWith(`${r}/`)))t=e;else if(this.fastParent&&Z.sep==="\\"&&!e.includes("\\")&&!Sr.test(e)&&!/^[a-zA-Z]:/.test(e))t=`${this.destination}\\${e.replace(/\//g,"\\")}`;else if(this.fastParent&&Z.sep==="\\"&&/^[a-zA-Z]:\//.test(e)&&!e.includes("\\")&&!Sr.test(e)){let r=e.replace(/\//g,"\\");if(this.allowedRoots.some((n)=>be(r,n)))t=r}if(t===void 0){let r=St()?e.replace(/\//g,"\\"):e;t=Z.isAbsolute(r)?Z.normalize(r):Z.resolve(this.destination,r),this.checkAllowedResolved(t,e)}for(let r of this.blockedSymlinks)if(t!==r&&be(t,r))throw new K(`Tar entry is below an archive symlink: ${e}`);return t}isBoundaryOrAncestor(e){if(be(this.destination,e))return!0;for(let t of this.allowedRoots)if(be(t,e))return!0;return!1}get openFileHandles(){return this.openHandles}writePoolDiagnostics(){return this.writePool?.diagnostics()}setFastTar(e){this.fastTar=e,this.refreshWide()}setArchiveBytes(e){this.archiveBytes=e,this.refreshWide()}adaptiveLargeFramed(){return this.writeWorkersAuto&&this.fastTar&&this.archiveBytes!==void 0&&this.archiveBytes>=nc&&process.platform==="linux"&&process.arch==="x64"&&typeof Bun<"u"&&Zo()>=4}refreshWide(){this.wide=this.adaptiveLargeFramed()}workerCount(){if(!this.adaptiveLargeFramed())return this.writeWorkers;return Math.max(this.writeWorkers,4)}canonicalRoots(){return this.canonicalRootsPromise??=(async()=>{let e=[];for(let t of this.allowedRoots)try{e.push(await mn(t))}catch{e.push(t)}return e})(),this.canonicalRootsPromise}canonicalRootsSync(){if(!this.canonicalRootsSyncCache){let e=[];for(let t of this.allowedRoots)try{e.push(ss(t))}catch{e.push(t)}this.canonicalRootsSyncCache=e}return this.canonicalRootsSyncCache}ensureParentSync(e){if(!this.wide||Z.sep!=="/"){this.ensureDirSync(this.parentPath(e));return}let t=e.lastIndexOf("/");if(t<=0){this.ensureDirSync(Z.dirname(e));return}let r=e.slice(0,t);if(this.hasSymlinkAncestor(r))throw new K(`Refusing to write through archive-created symlink: ${r}`);if(r===this.lastDirSync)return;if(this.dirSafe.has(r)){this.lastDirSync=r;return}this.ensureDirSync(r)}hasSymlinkAncestor(e){if(this.symlinkParents.size===0)return!1;for(let t of this.symlinkParents)if(be(e,t))return!0;return!1}invalidateDirectoryState(e){let t=Z.resolve(e),r=(n)=>{let i=Z.resolve(n);return i===t||be(i,t)};for(let n of[...this.dirSafe])if(r(n))this.dirSafe.delete(n);if(this.lastDirSync&&r(this.lastDirSync))this.lastDirSync="";if(this.lastDir&&r(this.lastDir))this.lastDir="";for(let n of[...this.dirPromises.keys()])if(r(n))this.dirPromises.delete(n);for(let n of[...this.dirMeta.keys()])if(r(n))this.dirMeta.delete(n)}async drainPendingFiles(){this.flushInline();while(this.pendingFiles>0)await new Promise((e)=>this.drainWaiters.push(e))}maybeApplyNoatime(e){if(!this.noatimeRoots?.has(e))return;if(this.noatimeCalls>=ic)return;this.noatimeCalls++;let t;try{t=this.noatimeSpawn(sc,["+A",e])}catch(r){t={status:null,error:r}}if(t.error||t.status!==0){if(!this.noatimeWarned){this.noatimeWarned=!0;let r=t.error?.message??`chattr exited with ${t.status}`;this.onWarning?.(`Could not set no-atime on ${e}: ${r}`)}return}this.stats.noatimeRoots++}notifyDirectoryCreated(e){if(!this.onDirectoryCreated)return;try{this.onDirectoryCreated(e)}catch{}}parentPath(e){if(!this.fastParent)return Z.dirname(e);let t=e.lastIndexOf(Z.sep);if(t<=0)return Z.dirname(e);if(St()&&t===2&&e[1]===":")return e.slice(0,3);return e.slice(0,t)}ensureDirSync(e){if(e===this.lastDirSync&&(!this.fastParent||this.symlinkParents.size===0||!this.hasSymlinkAncestor(Z.resolve(e))))return;let t=Z.resolve(e);if(t===Z.parse(t).root){this.dirSafe.add(t),this.lastDirSync=e;return}if(this.hasSymlinkAncestor(t))throw new K(`Refusing to write through archive-created symlink: ${t}`);if(this.dirSafe.has(t)){this.lastDirSync=e;return}let r=Z.dirname(t);if(r!==t)this.ensureDirSync(r);try{$o(t),this.dirSafe.add(t),this.lastDirSync=e,this.maybeApplyNoatime(t),this.notifyDirectoryCreated(t);return}catch(i){if(i.code!=="EEXIST")throw i}let n=br(t);if(n.isSymbolicLink()){if(!this.isBoundaryOrAncestor(t)){let i=ss(t);if(!this.canonicalRootsSync().some((s)=>be(i,s)))throw new K(`Directory symlink points outside allowed roots: ${t}`)}}else if(!n.isDirectory())throw new K(`Expected a directory at ${t}`);this.dirSafe.add(t),this.lastDirSync=e}async ensureDir(e){if(e===this.lastDir&&(!this.fastParent||this.symlinkParents.size===0||!this.hasSymlinkAncestor(Z.resolve(e))))return;let t=Z.resolve(e);if(t===Z.parse(t).root){this.dirSafe.add(t),this.lastDir=e;return}if(this.hasSymlinkAncestor(t))throw new K(`Refusing to write through archive-created symlink: ${t}`);if(this.dirSafe.has(t)){this.lastDir=e;return}let r=this.dirPromises.get(t);if(r)return r;let n=Z.dirname(t),i=(async()=>{if(n!==t)await this.ensureDir(n);try{await jo(t),this.dirSafe.add(t),this.lastDir=e,this.maybeApplyNoatime(t),this.notifyDirectoryCreated(t);return}catch(a){if(a.code!=="EEXIST")throw a}let s=await ut(t);if(s.isSymbolicLink()){if(!this.isBoundaryOrAncestor(t)){let a=await mn(t);if(!(await this.canonicalRoots()).some((c)=>be(a,c)))throw new K(`Directory symlink points outside allowed roots: ${t}`)}}else if(!s.isDirectory())throw new K(`Expected a directory at ${t}`);this.dirSafe.add(t),this.lastDir=e})();this.dirPromises.set(t,i);try{await i}finally{this.dirPromises.delete(t)}}async acquireSlot(){while(this.activeFiles>=this.concurrency)await new Promise((e)=>this.slotWaiters.push(e));if(this.activeFiles++,this.activeFiles>this.stats.maxActiveFiles)this.stats.maxActiveFiles=this.activeFiles}releaseSlot(){this.activeFiles--,this.slotWaiters.shift()?.()}async throttle(){while(this.bufferedBytes>this.maxBuffered)await new Promise((e)=>this.bufferWaiters.push(e))}notifyWrite(e){if(this.bufferedBytes-=e,this.bufferedBytes>this.stats.maxBufferedBytes)this.stats.maxBufferedBytes=this.bufferedBytes;if(this.bufferedBytes<=this.maxBuffered){let t=this.bufferWaiters.splice(0);for(let r of t)r()}}fail(e){if(!this.firstError)this.firstError=e}pendingFileDone(){if(this.pendingFiles--,this.completedFiles++,this.gcEvery>0&&this.completedFiles%this.gcEvery===0&&typeof globalThis.Bun?.gc==="function")globalThis.Bun.gc(!0);if(this.pendingFiles===0){let e=this.drainWaiters.splice(0);for(let t of e)t()}}identicalExisting(e,t,r){if(!this.skipIdentical)return!1;try{let n=br(t);if(n.isSymbolicLink()||!n.isFile())return!1;if(n.size!==e.size)return!1;if((n.mode&4095)!==(r&4095))return!1;return Math.floor(n.mtimeMs/1e3)===Math.floor(e.mtime)}catch{return!1}}startFile(e,t){if(!this.firstFileStarted)this.firstFileStarted=!0,this.onFirstFileStart?.();let r=(e.mode||420)&~this.umask,n={target:t,mode:r,mtime:e.mtime,size:e.size,chunks:[],buffered:0,written:0,needsChmod:!1,done:!1,sync:!1,ready:vr,flushing:vr};if(this.currentFile=n,this.fileWritten=0,this.remainingData=e.size,this.remainingPadding=(W-e.size%W)%W,this.pendingFiles++,this.identicalExisting(e,t,r)){n.skip=!0,this.stats.identicalSkipped++;return}let i=this.syncLimit>0&&e.size<=this.syncLimit;if(n.sync=i,i)return;let s=(async()=>{await this.ensureDir(this.parentPath(t)),await this.acquireSlot();let a=Ie.O_WRONLY|Ie.O_CREAT|Ie.O_EXCL|yn;try{try{if(n.handle=gn(await hn(t,a,r)),this.openHandles++,!this.firstFileOpened)this.firstFileOpened=!0,this.onFirstFileOpen?.()}catch(o){let c=o.code;if(c==="EEXIST"||c==="ELOOP"){let l=await ut(t).catch(()=>{return});if(l?.isDirectory()&&!l.isSymbolicLink())throw new K(`Cannot replace directory with file: ${t}`);if(l){if(await ft(t),this.invalidateDirectoryState(t),n.handle=gn(await hn(t,a,r)),this.openHandles++,!this.firstFileOpened)this.firstFileOpened=!0,this.onFirstFileOpen?.()}else if(n.handle=gn(await hn(t,a,r)),this.openHandles++,!this.firstFileOpened)this.firstFileOpened=!0,this.onFirstFileOpen?.()}else throw o}if((r&3584)!==0)n.needsChmod=!0}catch(o){throw this.fail(o),this.releaseSlot(),this.pendingFileDone(),o}})();n.ready=s,s.catch(()=>{})}async flushJob(e){if(e.chunks.length===0)return;if(await e.ready,!e.handle)throw new K(`Failed to open ${e.target}`);let t=e.chunks;e.chunks=[];let r=e.buffered;e.buffered=0;try{if(t.length===1){let n=t[0];await e.handle.write(n,0,n.byteLength,null)}else{let n=e.handle;if(typeof n.writev==="function")await n.writev(t);else for(let i of t)await e.handle.write(i,0,i.byteLength,null)}}finally{this.notifyWrite(r)}}writeData(e){let t=this.currentFile;if(!t)throw new K("Tar data appeared without a file header");if(t.skip){t.written+=e.byteLength;return}if(t.sync){t.chunks.push(e),t.buffered+=e.byteLength,t.written+=e.byteLength;return}return this.writeDataAsync(t,e)}async writeDataAsync(e,t){if(e.chunks.push(t),e.buffered+=t.byteLength,e.written+=t.byteLength,this.bufferedBytes+=t.byteLength,this.bufferedBytes>this.stats.maxBufferedBytes)this.stats.maxBufferedBytes=this.bufferedBytes;if(e.buffered>=4194304)e.flushing=e.flushing.then(()=>this.flushJob(e)),await e.flushing;if(this.bufferedBytes>this.maxBuffered)await this.throttle()}endFileData(){let e=this.currentFile;if(!e)return;if(this.currentFile=void 0,e.skip){if(e.written!==e.size)this.fail(new K(`Truncated data for ${e.target}: expected ${e.size}, got ${e.written}`));this.pendingFileDone();return}if(e.sync){if(e.written!==e.size){this.fail(new K(`Truncated data for ${e.target}: expected ${e.size}, got ${e.written}`)),this.pendingFileDone();return}if(this.writePool?.available){e.done=!0;try{return this.ensureParentSync(e.target),this.writePool.enqueue({path:e.target,chunks:e.chunks,size:e.size,mode:e.mode,mtime:e.mtime},this.workerDone)?.catch(this.workerDone)}catch(r){this.fail(r),this.pendingFileDone()}return}try{this.finishSyncFile(e)}catch(r){this.fail(r)}finally{this.pendingFileDone()}return}let t=(async()=>{await e.ready;try{if(await e.flushing,await this.flushJob(e),e.written!==e.size)throw new K(`Truncated data for ${e.target}: expected ${e.size}, got ${e.written}`);if(e.handle){if(e.needsChmod)await e.handle.chmod(e.mode);let r=e.mtime<0?new Date(e.mtime*1e3):e.mtime;await e.handle.utimes(r,r)}}finally{if(e.handle){let r=e.handle;e.handle=void 0,await r.close().catch(()=>{return}),this.openHandles--}}})().catch((r)=>{this.fail(r)}).finally(()=>{this.releaseSlot(),this.pendingFileDone()})}workerDone=(e)=>{if(e)this.fail(e);this.pendingFileDone()};finishSyncFile(e){if(e.done)return;if(e.done=!0,e.written!==e.size)throw new K(`Truncated data for ${e.target}: expected ${e.size}, got ${e.written}`);this.ensureParentSync(e.target);let t=Ie.O_WRONLY|Ie.O_CREAT|Ie.O_EXCL|yn,r,n=!1;try{try{r=kr(e.target,t,e.mode)}catch(i){let s=i.code;if(s!=="EEXIST"&&s!=="ELOOP")throw i;let a=(()=>{try{return br(e.target)}catch{return}})();if(a?.isDirectory()&&!a.isSymbolicLink())throw new K(`Cannot replace directory with file: ${e.target}`);if(a)Go(e.target),this.invalidateDirectoryState(e.target),r=kr(e.target,t,e.mode);else r=kr(e.target,t,e.mode)}if(!this.firstFileOpened)this.firstFileOpened=!0,this.onFirstFileOpen?.();if((e.mode&3584)!==0)n=!0;try{if(e.chunks.length===1)as(r,e.chunks[0]);else if(e.chunks.length>1)try{Ko(r,e.chunks)}catch(s){let a=s.code;if(a!=="ENOSYS"&&a!=="EINVAL"&&a!=="ENOTSUP")throw s;for(let o of e.chunks)as(r,o)}if(n)ns(r,e.mode);let i=e.mtime<0?new Date(e.mtime*1e3):e.mtime;is(r,i,i)}finally{rs(r)}}catch(i){throw i}}inlineHost(){if(this.inlineHostCache===void 0)this.inlineHostCache=process.platform==="linux"&&process.arch==="x64"&&typeof Bun<"u"&&/intel/i.test(Qo()[0]?.model??"");return this.inlineHostCache}inlineEligible(){if(!this.fastTar||this.inlineFiles>=ds)return!1;let e=this.archiveBytes;if(e===void 0||e<=0||e>rc)return!1;if(!this.writeWorkersAuto||this.syncLimit<=0)return!1;return this.inlineHost()}inlineNativeReady(){if(!this.inlineNativeChecked)this.inlineNativeChecked=!0,this.inlineNative=Qi();return this.inlineNative!==void 0}inlineEntry(e){return!this.skipIdentical&&!this.onEntry&&e<=Er&&this.inlineEligible()&&this.inlineNativeReady()}enqueueInline(e){if(this.inlineBytes>0&&this.inlineBytes+e.size>Er)this.flushInline();if(this.inlineJobs.push(e),this.inlineBytes+=e.size,this.inlineFiles++,this.inlineBytes>=Er||this.inlineJobs.length>=tc||this.inlineFiles>=ds)this.flushInline()}finishInlineJob(e,t){this.finishSyncFile({target:e.path,mode:e.mode,mtime:e.mtime,size:e.size,chunks:[t],buffered:t.byteLength,written:e.size,needsChmod:!1,done:!1,sync:!0,ready:vr,flushing:vr})}flushInline(){let e=this.inlineJobs;if(e.length===0)return;this.inlineJobs=[],this.inlineBytes=0;let t;try{t=es(this.inlineNative,e)}catch(n){for(let i=0;i<e.length;i++)this.fail(n),this.pendingFileDone();return}if(t.status!==void 0&&t.status<0){let n=Error(`Invalid write batch layout (${t.status})`);for(let i=0;i<e.length;i++)this.fail(n),this.pendingFileDone();return}let r=t.dataOffset;for(let n=0;n<e.length;n++){let i=e[n],s=t.buffer.subarray(r,r+i.size);r+=i.size;let a=t.status===void 0?1:t.results[n];if(a===0){this.stats.inlineNativeFiles++,this.pendingFileDone();continue}if(a<0){this.fail(Error(`Cannot write ${i.path} (errno ${-a})`)),this.pendingFileDone();continue}try{this.finishInlineJob(i,s)}catch(o){this.fail(o)}this.pendingFileDone()}}async handleDirectory(e,t){if(this.syncLimit>0)this.ensureDirSync(t);else await this.ensureDir(t);if(this.stats.directories++,!this.deferDirectoryMetadata)this.dirMeta.set(t,{mode:e.mode,mtime:e.mtime})}async handleSymlink(e,t){if(await this.ensureDir(this.parentPath(t)),await this.drainPendingFiles(),this.isBoundaryOrAncestor(t))throw new K(`Cannot replace a trusted path boundary with symlink: ${t}`);try{let r=await ut(t);if(r.isDirectory()&&!r.isSymbolicLink())throw new K(`Cannot replace directory with symlink: ${t}`);await ft(t),this.invalidateDirectoryState(t)}catch(r){if(r.code!=="ENOENT")throw r}await Xo(e.linkname,t);try{await Jo(t,e.mtime,e.mtime)}catch(r){let n=r.code;if(n!=="ENOSYS"&&n!=="EPERM"&&n!=="ENOTSUP")throw r}this.invalidateDirectoryState(t),this.symlinkParents.add(t),this.stats.symlinks++}async handleHardlink(e,t){let r=this.resolveEntryTarget(e.linkname);await this.ensureDir(this.parentPath(t)),this.pendingHardlinks.push({target:t,linkTarget:r}),this.stats.hardlinks++}async handleEntry(e){if(this.stats.entries++,this.onEntry?.(e),!this.fastTar&&e.sparse)throw new K(`Sparse tar entries are not supported: ${e.name}`);if(e.type==="pax"||e.type==="globalPax"||e.type==="longname"||e.type==="longlink")return;let t;try{t=this.resolveEntryTarget(e.name)}catch(r){throw r}switch(e.type){case"dir":await this.handleDirectory(e,t);return;case"symlink":await this.handleSymlink(e,t);return;case"hardlink":await this.handleHardlink(e,t);return;case"fifo":case"char":case"block":this.stats.skipped++,this.onWarning?.(`Skipping special file in cache archive: ${e.name}`);return;case"file":this.startFile(e,t),this.stats.files++;return}}beginMeta(e){if(e.size>ec)throw new K(`Tar metadata entry is too large (${e.size} bytes)`);if(this.meta={entry:e,remaining:e.size,padding:(W-e.size%W)%W,chunks:[],collected:0},this.state=e.size===0?"header":"meta",e.size===0)this.applyMeta()}applyMeta(){let e=this.meta;if(!e)return;this.meta=void 0;let t=Buffer.concat(e.chunks,e.collected);switch(e.entry.type){case"globalPax":{for(let[r,n]of dn(t))this.globalPax.set(r,n);break}case"pax":{let r=new Map(this.globalPax);for(let[n,i]of dn(t))r.set(n,i);this.pendingPax=r;break}case"longname":this.pendingLongName=t.toString("utf8").replace(/\0.*$/s,"");break;case"longlink":this.pendingLongLink=t.toString("utf8").replace(/\0.*$/s,"");break}}consumeMeta(e){let t=this.meta,r=Math.min(t.remaining,e.byteLength);if(r>0)t.chunks.push(Buffer.from(e.subarray(0,r))),t.collected+=r,t.remaining-=r;if(t.remaining===0)this.applyMeta(),this.remainingPadding=(W-t.collected%W)%W,this.state=this.remainingPadding>0?"padding":"header"}beginEntryFromHeader(e,t){let n=Ki(e,this.parsedBytes-W,!this.fastTar).entry;if(this.fastTar){if(n.type==="globalPax"||n.type==="longname"||n.type==="longlink")throw new K(`Fast archive contains unsupported metadata entry: ${n.type}`)}if(n.type==="pax"||n.type==="globalPax"||n.type==="longname"||n.type==="longlink"){this.beginMeta(n);return}if(this.pendingLongName!==void 0)n.name=this.pendingLongName;if(this.pendingLongLink!==void 0)n.linkname=this.pendingLongLink;if(this.pendingPax)n=Vi(n,this.pendingPax);if(this.pendingLongName=void 0,this.pendingLongLink=void 0,this.pendingPax=void 0,!this.fastTar&&n.type==="file"&&n.sparse)throw new K(`Sparse tar entries are not supported: ${n.name}`);if(this.remainingData=n.size,this.fileWritten=0,this.remainingPadding=(W-n.size%W)%W,n.type==="file"){this.startFile(n,this.resolveEntryTarget(n.name));let i=t-n.size-this.remainingPadding;if(!this.inlineEntry(n.size)&&!this.writePool&&this.writeWorkers>0&&this.currentFile?.sync&&(this.fastTar||++this.smallFiles>cs||i>cs*1024))this.writePool=new fn(this.workerCount(),this.wide?{wide:!0}:void 0);if(this.stats.entries++,this.onEntry?.(n),this.stats.files++,this.state=n.size>0?"data":"padding",n.size===0)return this.endFileData()}else return this.state="padding",this.handleEntry(n)}async write(e){if(this.firstError)throw this.firstError;if(this.state==="done")return;this.signal?.throwIfAborted();try{let t=Buffer.isBuffer(e)?e:Buffer.from(e.buffer,e.byteOffset,e.byteLength),r=0;if(this.remainder.length>0){let n=W-this.remainder.length;if(t.length<n){this.remainder=Buffer.concat([this.remainder,t]);return}let i=Buffer.concat([this.remainder,t.subarray(0,n)]);if(this.remainder=Buffer.alloc(0),r=n,this.parsedBytes+=W,cn(i)){this.state="done";return}if(this.inlineJobs.length>0)this.flushInline();let s=this.beginEntryFromHeader(i,t.length-r);if(s)await s}while(r<t.length){if(this.firstError)throw this.firstError;switch(this.state){case"header":{if(t.length-r<W){this.remainder=Buffer.from(t.subarray(r)),r=t.length;break}let i=!this.onEntry&&this.inlineEligible()&&this.inlineNativeReady();if(this.fastTar&&!this.onEntry&&!this.pendingPax&&!this.skipIdentical&&(i||this.writePool?.available)&&t[r+156]===48&&!t[r+345]){let o=Me(t,r+124,12),c=r+W+Math.ceil(o/W)*W,l=i&&o<=Er;if(o>=0&&o<=this.syncLimit&&c<=t.length&&(l||this.writePool?.available)){let d=t.indexOf(0,r),u=t.toString("utf8",r,d<0?r+100:Math.min(r+100,d)),p=this.resolveEntryTarget(u);this.ensureParentSync(p);let h=Me(t,r+100,8)&4095||420,b=Me(t,r+136,12),y=t.subarray(r+W,r+W+o);if(this.stats.entries++,this.stats.files++,this.stats.fileBytes+=o,this.parsedBytes+=W,this.pendingFiles++,r=c,l){this.enqueueInline({path:p,chunks:[y],size:o,mode:h&~this.umask,mtime:b});break}let g=this.writePool.enqueue({path:p,chunks:[y],size:o,mode:h&~this.umask,mtime:b},this.workerDone);if(g)await g.catch(this.workerDone);break}}let s=t.subarray(r,r+W);if(r+=W,this.parsedBytes+=W,cn(s)){this.state="done";break}if(this.inlineJobs.length>0)this.flushInline();let a=this.beginEntryFromHeader(s,t.length-r);if(a)await a;break}case"meta":{let n=this.meta.remaining;this.consumeMeta(t.subarray(r));let i=n-(this.meta?.remaining??0);if(r+=i,i===0&&this.state==="meta")r=t.length;break}case"data":{let n=t.length-r,i=Math.min(n,this.remainingData);if(i>0){if(this.currentFile){let s=this.writeData(t.subarray(r,r+i));if(s)await s;this.stats.fileBytes+=i}this.remainingData-=i,this.fileWritten+=i,r+=i}if(this.bufferedBytes>this.maxBuffered)await this.throttle();if(this.remainingData===0){if(this.state=this.remainingPadding>0?"padding":"header",this.state==="header"){let s=this.endFileData();if(s)await s}}break}case"padding":{let n=Math.min(t.length-r,this.remainingPadding);if(r+=n,this.remainingPadding-=n,this.remainingPadding===0){if(this.state="header",this.currentFile){let i=this.endFileData();if(i)await i}}break}case"done":r=t.length;break}}if(this.remainder.length>0);}catch(t){throw await this.closeCurrentAndWait().catch(()=>{return}),t}}async closeCurrentAndWait(){if(this.flushInline(),this.currentFile)await this.endFileData();while(this.pendingFiles>0)await new Promise((e)=>this.drainWaiters.push(e));await this.writePool?.close()}async finish(){let e=this.remainder.length>0&&this.state!=="done",t=this.state==="data"&&this.remainingData>0,r=this.state==="padding"&&this.remainingPadding>0,n=this.state==="meta"&&this.meta&&this.meta.remaining>0;if(e||t||r||n){if(await this.closeCurrentAndWait(),e)throw new K(`Truncated tar header (${this.remainder.length} trailing bytes)`);if(t)throw new K(`Truncated tar data (${this.remainingData} bytes missing)`);if(r)throw new K(`Truncated tar padding (${this.remainingPadding} bytes missing)`);throw new K(`Truncated tar metadata (${this.meta?.remaining??0} bytes missing)`)}let i=performance.now();await this.closeCurrentAndWait(),this.finishWriterWaitMs=performance.now()-i;let s=performance.now();await this.resolveHardlinks(),this.finishHardlinkMs=performance.now()-s;let a=performance.now();if(this.applyDirectoryMetadata(),this.finishDirMetaMs=performance.now()-a,pe())f("identicalSkipped",this.stats.identicalSkipped),f("skipIdentical",this.skipIdentical),f("cloneHardlinks",this.cloneHardlinks),f("fastParent",this.fastParent),f("finishWriterWaitMs",this.finishWriterWaitMs),f("finishHardlinkMs",this.finishHardlinkMs),f("finishDirMetaMs",this.finishDirMetaMs),f("hardlinkSourceMs",this.hardlinkSourceMs),f("hardlinkSafetyMs",this.hardlinkSafetyMs),f("hardlinkTargetPrepMs",this.hardlinkTargetPrepMs),f("hardlinkLinkMs",this.hardlinkLinkMs),f("hardlinkCount",this.pendingHardlinks.length),f("hardlinkConcurrency",this.hardlinkConcurrency);if(this.firstError)throw this.firstError;return this.stats}async checkHardlinkSource(e){let t=performance.now();for(let a of[...this.blockedSymlinks,...this.symlinkParents])if(be(e,a))throw new K(`Hardlink target is below an archive symlink: ${e}`);let r;try{r=await mn(e)}catch(a){if(a.code==="ENOENT")return this.hardlinkSafetyMs+=performance.now()-t,{status:"missing"};throw a}if(!(await this.canonicalRoots()).some((a)=>be(r,a)))throw new K(`Hardlink target escapes allowed roots: ${e}`);this.hardlinkSafetyMs+=performance.now()-t;let i=performance.now(),s;try{s=await ut(e,{bigint:!0})}catch(a){if(a.code==="ENOENT")return this.hardlinkSourceMs+=performance.now()-i,{status:"missing"};throw a}if(s.isSymbolicLink()||!s.isFile())throw new K(`Hardlink source is not a regular file: ${e}`);return this.hardlinkSourceMs+=performance.now()-i,{status:"ok",dev:s.dev,ino:s.ino,size:s.size}}hardlinkPathsConflict(e,t){return e===t||be(e,t)||be(t,e)}hardlinksConflict(e,t){return this.hardlinkPathsConflict(e.target,t.target)||this.hardlinkPathsConflict(e.target,t.linkTarget)||this.hardlinkPathsConflict(t.target,e.linkTarget)}async resolveOneHardlink(e){try{let t=await this.checkHardlinkSource(e.linkTarget);if(t.status==="missing")return{status:"missing"};let r=performance.now();await this.ensureDir(this.parentPath(e.target));try{let s=await ut(e.target);if(s.isDirectory()&&!s.isSymbolicLink())throw new K(`Cannot replace directory with hardlink: ${e.target}`);await ft(e.target),this.invalidateDirectoryState(e.target)}catch(s){if(s.code!=="ENOENT")throw s}this.hardlinkTargetPrepMs+=performance.now()-r;let n=performance.now();if(this.cloneHardlinks){await Vo(e.linkTarget,e.target,Ie.COPYFILE_FICLONE??2);let s;try{s=await ut(e.target,{bigint:!0})}catch(a){throw await ft(e.target).catch(()=>{return}),a}if(s.isSymbolicLink()||!s.isFile()||s.size!==t.size)throw await ft(e.target).catch(()=>{return}),new K(`Clone source changed while copying: ${e.linkTarget}`);return this.hardlinkLinkMs+=performance.now()-n,{status:"linked"}}await qo(e.linkTarget,e.target);let i;try{i=await ut(e.target,{bigint:!0})}catch(s){throw await ft(e.target).catch(()=>{return}),s}if(i.isSymbolicLink()||!i.isFile()||i.dev!==t.dev||i.ino!==t.ino)throw await ft(e.target).catch(()=>{return}),new K(`Hardlink source changed while linking: ${e.linkTarget}`);return this.hardlinkLinkMs+=performance.now()-n,{status:"linked"}}catch(t){if(t.code==="ENOENT")return{status:"missing"};return{status:"error",error:t}}}async resolveHardlinks(){let e=this.pendingHardlinks,t=!0;while(e.length>0&&t){t=!1;let r=Array(e.length),n=[],i=0,s=-1,a,o=(l,d)=>{let u={index:l,item:d,promise:Promise.resolve()};u.promise=this.resolveOneHardlink(d).then((p)=>{if(r[l]=p,p.status==="error"){if(s<0||l<s)s=l,a=p.error}let h=n.indexOf(u);if(h>=0)n.splice(h,1)}),n.push(u)};try{while(i<e.length||n.length>0){while(i<e.length&&n.length<this.hardlinkConcurrency&&s<0){let l=e[i];if(n.some((d)=>this.hardlinksConflict(d.item,l)))break;o(i,l),i++}if(n.length===0)break;await Promise.race(n.map((l)=>l.promise))}}finally{if(n.length>0)await Promise.all(n.map((l)=>l.promise))}if(a)throw a;let c=[];for(let l=0;l<e.length;l++){let d=r[l];if(!d||d.status==="missing")c.push(e[l]);else if(d.status==="linked")t=!0}e=c}if(e.length>0){if(this.onDeferredHardlink){for(let r of e)this.onDeferredHardlink(r.target,r.linkTarget);return}throw new K(`Unresolved hardlink targets: ${e.map((r)=>r.target).join(", ")}`)}}applyDirectoryMetadata(){let e=[...this.dirMeta].sort((t,r)=>r[0].length-t[0].length);for(let[t,r]of e)try{let n=(r.mode||493)&~this.umask,i=new Date(r.mtime*1e3),s=br(t);if(s.isSymbolicLink())continue;if(Z.sep!=="/"||!s.isDirectory()){if(Z.sep!=="/"){Ho(t,n),Yo(t,i,i);continue}throw new K(`Expected a directory at ${t}`)}let a=kr(t,Ie.O_RDONLY|(Ie.O_DIRECTORY??0)|yn);try{ns(a,n),is(a,i,i)}finally{rs(a)}}catch(n){if(n.code!=="ENOENT")throw n}}}Oe();import{constants as bn}from"node:fs";import{readdir as dc,realpath as lc,stat as ls}from"node:fs/promises";import*as vn from"node:os";import*as ie from"node:path";var uc=/[*?[]/;function Ct(){let e=process.env.GITHUB_WORKSPACE;return e?ie.resolve(e):process.cwd()}function fc(e){if(e==="~")return vn.homedir();if(e.startsWith("~/")||e.startsWith("~\\"))return ie.join(vn.homedir(),e.slice(2));return e}function us(e){let t=e.trim();if(!t)return t;t=fc(t);let r=t.split(/[\\/]+/);for(let n=0;n<r.length;n++){if(r[n]==="..")throw new Ee(`Invalid pattern '${e}'. Relative pathing '.' and '..' is not allowed.`);if(r[n]==="."&&n!==0)throw new Ee(`Invalid pattern '${e}'. Relative pathing '.' and '..' is not allowed.`)}return t}function fs(e){let t=e.trim(),r=!1;while(t.startsWith("!"))r=!r,t=t.slice(1).trim();return{negate:r,value:t}}function hs(e,t){return ie.isAbsolute(e)?ie.normalize(e):ie.resolve(t,e)}function ms(e){return uc.test(e)}function hc(e,t){let r=hs(us(e),t),n=ie.parse(r),s=r.slice(n.root.length).split(ie.sep).filter(Boolean),a=[];for(let o of s){if(ms(o))break;a.push(o)}return a.length>0?ie.join(n.root,...a):n.root}function En(e,t=Ct()){let r=new Set([ie.resolve(t)]);for(let n of e){let{negate:i,value:s}=fs(n);if(i||!s||s.startsWith("#"))continue;try{r.add(ie.resolve(hc(s,t)))}catch{}}return[...r]}function mc(e){let t=e.replace(/\\/g,"/"),r="";for(let n=0;n<t.length;n++){let i=t[n];if(i==="*")if(t[n+1]==="*")if(n++,t[n+1]==="/")n++,r+="(?:.*/)?";else r+=".*";else r+="[^/]*";else if(i==="?")r+="[^/]";else if(i==="["){let s=n+1;if(t[s]==="!"||t[s]==="^")s++;if(t[s]==="]")s++;while(s<t.length&&t[s]!=="]")s++;if(s>=t.length)r+="\\[";else{let a=t.slice(n+1,s);if(a.startsWith("!"))a=`^${a.slice(1)}`;r+=`[${a}]`,n=s}}else if("\\^$+.|(){}".includes(i))r+=`\\${i}`;else r+=i}return new RegExp(`^${r}$`)}function ps(e,t){let r=e.replace(/\\/g,"/"),n=t.replace(/\\/g,"/"),i=globalThis.Bun;if(i?.Glob)try{return new i.Glob(r).match(n)}catch{}return mc(r).test(n)}async function pc(e,t){let r=globalThis.Bun;if(!r?.Glob)return gc(e,t);let n=[],i=new r.Glob(e);for await(let s of i.scan({cwd:t,dot:!0,onlyFiles:!1,followSymlinks:!1,absolute:!1}))n.push(s);return n}async function gs(e,t,r,n,i){i?.throwIfAborted();let s;try{s=await lc(e)}catch{s=e}if(n.has(s))return;n.add(s);let a;try{a=await dc(e,{withFileTypes:!0})}catch{return}for(let o of a){let c=ie.join(e,o.name),l=ie.relative(e,c).split(ie.sep).join("/");if(ps(t,l))r.push(c);if(o.isDirectory())await gs(c,t,r,n,i)}}async function gc(e,t){let r=[];return await gs(t,e.split(ie.sep).join("/"),r,new Set),r}async function kn(e){try{return await ls(e),!0}catch{return!1}}async function ys(e,t=Ct(),r){let n=[],i=[];for(let c of e){if(!c)continue;let l=c.trim();if(!l||l.startsWith("#"))continue;let{negate:d,value:u}=fs(l);if(!u)continue;let p=us(u),h=hs(p,t);if(d)i.push(h);else n.push(h)}let s=new Set;for(let c of n){r?.throwIfAborted();let l=ie.parse(c),u=c.slice(l.root.length).split(ie.sep).filter(Boolean),p=0;for(let m of u){if(ms(m))break;p++}let h=p>0?ie.join(l.root,...u.slice(0,p)):l.root;if(p===u.length){if(await kn(h))s.add(h);continue}let b=u.slice(p).join("/")||"**",y;try{y=await ls(h)}catch{continue}if(!y.isDirectory())continue;let g=await pc(b,h);for(let m of g){let k=ie.resolve(h,m);if(await kn(k))s.add(k)}if(/(^|\/)\*\*$/.test(b)&&await kn(h))s.add(h)}let a=[];for(let c of[...s].sort()){let l=!1;for(let d of i)if(ps(d,c)){l=!0;break}if(!l)a.push(c)}let o=a.map((c)=>{let l=ie.relative(t,c);return l===""?".":l.split(ie.sep).join("/")});return{roots:a,names:o,workspace:t}}var ju=bn.S_IXUSR|bn.S_IXGRP|bn.S_IXOTH;xe();me();dt();Kt();Rr();import{createReadStream as Ws,createWriteStream as pd,mkdtempSync as gd,rmSync as Hs,statSync as Nr}from"node:fs";import{pipeline as yd}from"node:stream/promises";import{spawn as wd}from"node:child_process";import*as ht from"node:path";import{tmpdir as bd}from"node:os";function kd(){return{entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0}}function vd(e){let t=Buffer.allocUnsafe(8+e.byteLength);return t.writeUInt32LE(407710288,0),t.writeUInt32LE(e.byteLength,4),Buffer.from(e).copy(t,8),t}function De(e){return vd(Buffer.from(JSON.stringify(e),"utf8"))}var Or=new Uint8Array([81,42,77,24,0,0,0,0]);function In(e){return e.byteLength>=4&&e[0]===80&&e[1]===42&&e[2]===77&&e[3]===24}function Gs(e){return In(e)||e.byteLength>=4&&e[0]===81&&e[1]===42&&e[2]===77&&e[3]===24}async function $s(e,t){async function*r(){yield*e}let n=[];for await(let i of ct(r(),t))n.push(Buffer.from(i));return Buffer.concat(n)}function Ed(e,t){let r=xt(t.root,e.workspace);return{name:r.endsWith("/")?r:`${r}/`,mode:t.rootStat.mode&4095,uid:t.rootStat.uid,gid:t.rootStat.gid,size:0,mtime:Ye(t.rootStat),type:"dir",linkname:"",uname:"",gname:"",devmajor:0,devminor:0}}function Sd(e){let t=Qe(e,{paxPrefix:ht.basename(e.name)||"entry"});return[...t.preamble,t.header]}function Ys(e,t,r){if(t==="gzip")return;let n=r===void 0?Qt(e):r;if(!n)return;return Cd(e,n)}async function*Cd(e,t){let r=Ed(e,t),n=gd(ht.join(bd(),"fast-cache-frame-")),i=process.env.FAST_CACHE_FRAGMENT_SCRIPT||"",s=i?[i,"--write-fragment"]:["--write-fragment"],a=t.groups.map((O,U)=>({index:U,group:O,output:ht.join(n,`${U}.zst`),sidecar:ht.join(n,`${U}.json`),stderr:[],settledBytes:0,readBytes:0,removed:!1,started:!1})),o=kd(),c=[],l=0,d=0,u=0,p=4194304,h=0,b=0,y=0,g=0,m=0,k=0,C=0,E=0,A=0,R=[];function S(){if(!pe())return;let O=0;for(let U of a){if(U.removed)continue;try{O+=Nr(U.output).size}catch{}}if(g++,O<=y)return;y=O;try{let U=process.memoryUsage();m=U.heapUsed,k=U.arrayBuffers,C=U.external,E=U.rss}catch{}}let V=Math.max(1,Math.min(a.length,parseInt(process.env.FAST_CACHE_FRAGMENT_CONCURRENCY??"0",10)||a.length)),P=0,Y=0,D=0,z=!1;function I(){while(!z&&D<a.length&&P<V){let O=a[D++];if(O.started=!0,P++,P>Y)Y=P;let U=wd(process.execPath,[...s,O.output,e.workspace,...O.group],{env:{...process.env,FAST_CACHE_FRAGMENT_COMPRESSION:"zstd",FAST_CACHE_ZSTD_WORKERS:"0",FAST_CACHE_DEFERRED_HARDLINKS:O.sidecar},stdio:["ignore","ignore","pipe"]});O.child=U,U.stderr?.on("data",(j)=>O.stderr.push(j));let re=new Promise((j,X)=>{U.on("error",X),U.on("exit",(N)=>j(N??1))});O.exited=re,re.then((j)=>{if(P--,j!==0)z=!0;else{try{O.settledBytes=Nr(O.output).size}catch{O.settledBytes=0}if(h+=O.settledBytes,R.push(O.settledBytes),d+=O.settledBytes,d>u)u=d;S()}I()}).catch(()=>{P--,z=!0,I()})}}I();try{yield De({t:"FCA",v:1});let U=await $s(Sd(r),"zstd-without-long");yield De({t:"f",k:"root",n:U.byteLength}),yield U;for(let N of a){I();let _=N.exited;if(!_)throw Error(`Save fragment ${N.index} was never started`);let M=await _;if(M!==0)throw Error(`Save fragment failed (${M}): ${Buffer.concat(N.stderr).toString("utf8").slice(-2e3)}`);let q=Pn(N.sidecar);Tr(o,q.stats),l+=(q.cpuUserMs??0)+(q.cpuSystemMs??0);for(let T of q.linkedPaths)c.push(T);d-=N.settledBytes,N.settledBytes=0;let v=Nr(N.output).size;yield De({t:"f",k:"fragment",n:v}),S();let x=Ws(N.output),F=0;for await(let T of x){if(b+=T.byteLength,N.readBytes+=T.byteLength,T.byteLength>A)A=T.byteLength;if(F+=T.byteLength,F>=p)F=0,S();yield T}N.removed=!0,Hs(N.output,{force:!0}),S()}if(c.length){let N=Fn(e,c,o),_=ht.join(n,"linked.zst");await yd(ct(N,"zstd-without-long"),pd(_)),yield De({t:"f",k:"links",n:Nr(_).size}),yield*Ws(_)}let j=await $s([et],"zstd-without-long");yield De({t:"f",k:"tail",n:j.byteLength}),yield j,o.entries++,o.directories+=1,ue("archive.uncompressed",o.uncompressedBytes),e.onFileBytes?.(o.uncompressedBytes),yield De({t:"end"}),f("parallelFragments",t.groups.length),f("frameEstimatedBytes",t.estimatedBytes),f("frameConcurrencyLimit",V),f("frameConcurrencyMax",Y),f("deferredHardlinks",o.hardlinks),f("framedArchive",!0),f("frameWorkerCpuMs",l),f("frameOrderWaitMaxBytes",u),f("frameSpoolWrittenBytes",h),f("frameSpoolReadBytes",b),f("frameSpoolMaxBytes",y),f("frameSpoolSamples",g),f("frameSpoolMaxHeapUsedBytes",m),f("frameSpoolMaxArrayBuffersBytes",k),f("frameSpoolMaxExternalBytes",C),f("frameSpoolMaxRssBytes",E),f("frameSpoolMaxReadChunkBytes",A),f("frameSpoolFragmentBytes",R),e.onStats?.(o)}finally{for(let O of a)if(O.child&&O.child.exitCode===null)O.child.kill("SIGKILL");Hs(n,{recursive:!0,force:!0})}}me();dt();class Fr{buffer=Buffer.alloc(0);iterator;constructor(e,t){this.iterator=async function*(){if(e.byteLength>0)yield e;yield*t}()[Symbol.asyncIterator]()}async read(e){while(this.buffer.byteLength<e){let r=await this.iterator.next();if(r.done)throw Error(`Framed archive ended ${e-this.buffer.byteLength} bytes early`);this.buffer=Buffer.concat([this.buffer,Buffer.from(r.value)])}let t=this.buffer.subarray(0,e);return this.buffer=this.buffer.subarray(e),t}async*take(e){let t=e;while(t>0){if(this.buffer.byteLength===0){let n=await this.iterator.next();if(n.done)throw Error(`Framed archive ended ${t} bytes early`);this.buffer=Buffer.from(n.value)}let r=Math.min(t,this.buffer.byteLength);yield this.buffer.subarray(0,r),this.buffer=this.buffer.subarray(r),t-=r}}async readExact(e){let t=Buffer.allocUnsafe(e),r=0;while(r<e){if(this.buffer.byteLength===0){let i=await this.iterator.next();if(i.done)throw Error(`Framed archive ended ${e-r} bytes early`);this.buffer=Buffer.from(i.value)}let n=Math.min(e-r,this.buffer.byteLength);this.buffer.copy(t,r,0,n),this.buffer=this.buffer.subarray(n),r+=n}return t}async drain(){this.buffer=Buffer.alloc(0);while(!(await this.iterator.next()).done);}}async function Dn(e){let t=await e.read(8),r=t.readUInt32LE(0);if(r<407710288||r>407710303)throw Error(`Expected a skippable frame, got magic 0x${r.toString(16)}`);let n=t.readUInt32LE(4);if(n>16777216)throw Error(`Framed archive metadata is too large: ${n} bytes`);let i=await e.read(n);return JSON.parse(i.toString("utf8"))}async function Ad(e,t){let r=pr("zstd");if(!r)throw Error("Frame is not zstd compressed");let n=(async()=>{for await(let i of r)ue("decompressed",i.byteLength),await t.write(i)})();n.catch((i)=>r.destroy(i));try{for await(let i of e)if(!r.write(i))await vt(r);r.end(),await n}catch(i){throw r.destroy(i),await n.catch(()=>{return}),i}}async function Ks(e,t,r){let n=new Fr(e,t);while(!0){let i=await Dn(n);if(i.t==="f"){if(typeof i.n!=="number"||i.n<0)throw Error("Framed archive has an invalid frame length");await Ad(n.take(i.n),r);continue}if(i.t==="FCA")continue;await n.drain();return}}import{Worker as _d}from"node:worker_threads";var xd=`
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
`;class Un{concurrency;workers=[];queue=[];nextId=1;closed=!1;constructor(e){this.concurrency=e;let t=Math.max(1,Math.floor(e));for(let r=0;r<t;r++){let n=new _d(xd,{eval:!0}),i={worker:n,busy:!1,dead:!1};n.on("message",(s)=>this.onMessage(i,s)),n.on("error",(s)=>this.failWorker(i,s)),n.on("exit",(s)=>{if(!this.closed)this.failWorker(i,Error(`frame decode worker exited ${s}`))}),this.workers.push(i)}}get available(){return this.workers.filter((e)=>!e.dead).length}decode(e,t=!1){if(this.closed)return Promise.reject(Error("frame decoder pool is closed"));return new Promise((r,n)=>{this.queue.push({id:this.nextId++,input:e,discard:t,resolve:r,reject:n}),this.dispatch()})}dispatch(){if(this.closed)return;for(let e of this.workers){if(e.dead||e.busy)continue;let t=this.queue.shift();if(!t)return;e.busy=!0,e.job=t;try{let r=t.input;if(!(r.byteOffset===0&&r.byteLength===r.buffer.byteLength&&!(r.buffer instanceof SharedArrayBuffer))){let i=new Uint8Array(r.byteLength);i.set(r),r=i}e.worker.postMessage({id:t.id,input:r,discard:t.discard},[r.buffer])}catch(r){e.busy=!1,e.job=void 0,t.reject(r)}}}onMessage(e,t){let r=e.job;if(e.busy=!1,e.job=void 0,!r||t.id!==r.id)return;if(t.error!==void 0)r.reject(Error(String(t.error)));else r.resolve({output:t.output??null,bytes:Number(t.bytes)||0});this.dispatch()}failWorker(e,t){if(e.dead)return;e.dead=!0,e.busy=!1;let r=e.job;if(e.job=void 0,r?.reject(t),this.available===0)while(this.queue.length)this.queue.shift().reject(t);else this.dispatch()}async close(){if(this.closed)return;this.closed=!0;let e=Error("frame decoder pool closed");while(this.queue.length)this.queue.shift().reject(e);await Promise.all(this.workers.map(async(t)=>{t.dead=!0,t.job?.reject(e),t.job=void 0,await t.worker.terminate()}))}}async function Vs(e,t,r,n,i={}){let s=i.discard===!0;if(!s&&!r)throw Error("feedFramedStreamParallel needs a sink unless discard=true");let a=new Fr(e,t),o=Math.max(1,n.concurrency+1),c=[],l=!1,d=!1,u,p,h,b=0,y=()=>{let E=p;p=void 0,E?.()},g=()=>{let E=h;h=void 0,E?.()},m=(async()=>{try{for(;;){if(l)return;let E=await Dn(a);if(E.t==="f"){if(typeof E.n!=="number"||E.n<0)throw Error("Framed archive has an invalid frame length");let A=await a.readExact(E.n);while(!l&&c.length>=o)await new Promise((V)=>{h=V});if(l)return;let R=b++,S=n.decode(A,s);S.catch(()=>{return}),c.push({index:R,promise:S}),y();continue}if(E.t==="FCA")continue;await a.drain();return}}catch(E){u=E}finally{d=!0,y()}})(),k=0,C=0;try{for(;;){if(c.length>0){let E=c.shift();if(c.length<o)g();let A=await E.promise;if(k++,C+=A.bytes,!s&&A.output)await r.write(A.output);continue}if(d){if(u)throw u;break}await new Promise((E)=>{p=E})}}finally{l=!0,g(),y(),await m.catch(()=>{return}),await Promise.allSettled(c.map((E)=>E.promise))}return{frames:k,decompressedBytes:C}}xe();import{createHash as Md}from"node:crypto";import{accessSync as Ld,constants as Td,statSync as Rd}from"node:fs";import*as qs from"node:path";function Nd(e){let t=globalThis.Bun?.CryptoHasher;if(t)try{return new t("sha256").update(e).digest("hex")}catch{}return Md("sha256").update(e).digest("hex")}function Mt(e,t,r=!1,n=process.platform){let i=e.slice();if(t)i.push(t);if(n==="win32"&&!r)i.push("windows-only");return i.push(Oi),Nd(i.join("|"))}function Od(e){let t=process.env.PATH??"",r=process.platform==="win32"?";":":",n=process.platform==="win32"?(process.env.PATHEXT??".EXE;.CMD;.BAT;.COM").split(";"):[""];for(let i of t.split(r)){if(!i)continue;for(let s of n){let a=qs.join(i,`${e}${s}`);try{if(!Rd(a).isFile())continue;if(process.platform!=="win32")Ld(a,Td.X_OK);return a}catch{}}}return}function Pr(){let e=(process.env.FAST_CACHE_COMPRESSION??"").trim().toLowerCase();if(e==="gzip")return"gzip";if(e==="zstd"||e==="zstd-without-long")return"zstd-without-long";let t=globalThis.Bun?.which;if(typeof t==="function")try{if(t("zstd"))return"zstd-without-long";return"gzip"}catch{}return Od("zstd")?"zstd-without-long":"gzip"}xe();Oe();$e();$e();xe();Oe();me();me();import*as Ir from"node:https";import*as Zs from"node:tls";var Fd=[8,0,3,6,19,31,12,4,11,14,5,32,2,10,7,13,15,30,1,18,9,16,17],zn=Fd.map((e)=>`productionresultssa${e}.blob.core.windows.net`),Js=0,Pd=50,Bd=120,Id=3e3,Dd=3e4;function js(){let e=process.env.FAST_CACHE_PRECONNECT_COUNT,t=e===void 0?Js:Number(e);if(!Number.isFinite(t))return zn.slice(0,Js);return zn.slice(0,Math.max(0,Math.min(zn.length,Math.floor(t))))}function Qs(){let e=Number(process.env.FAST_CACHE_PRECONNECT_WAIT_MS);return Number.isFinite(e)&&e>=0?e:Bd}var Ue=!1,Wn=0,Lt=0,Fe,tt,Tt,Br=[],er=0,Xs=0;function Ud(){if(process.platform==="win32")return!0;if(process.env.FAST_CACHE_PRECONNECT==="0")return!0;for(let e of["HTTPS_PROXY","https_proxy","HTTP_PROXY","http_proxy","ALL_PROXY","all_proxy"])if(process.env[e])return!0;if(typeof Bun>"u"||typeof Bun.connect!=="function")return!0;return!1}function zd(){let e=Number(process.env.FAST_CACHE_PRECONNECT_THRESHOLD_MS);return Number.isFinite(e)&&e>=0?e:Pd}function Wd(e,t){let r=performance.now();return new Promise((n,i)=>{let s=!1,a=setTimeout(()=>{if(s)return;s=!0,i(Error("TCP probe timed out"))},3e3);a.unref?.();let o=Bun.connect;o({hostname:e,port:t,socket:{open(c){if(s)return;s=!0,clearTimeout(a);let l=performance.now()-r;try{if(typeof c.end==="function")c.end();else c.terminate?.()}catch{}n(l)},data(){},close(){},error(){}}}).catch((c)=>{if(s)return;s=!0,clearTimeout(a),i(c)})})}function tr(e){if(e.timer)clearTimeout(e.timer),e.timer=void 0;try{e.socket.destroy()}catch{}}function Hn(){if(Tt)clearTimeout(Tt),Tt=void 0;Br=[]}function Hd(e,t,r){let n=Zs.connect({host:e,port:443,servername:e,rejectUnauthorized:!0,ALPNProtocols:["http/1.1"]}),i={host:e,socket:n,ready:Promise.resolve()};i.ready=new Promise((s,a)=>{i.timer=setTimeout(()=>{if(i.readyMs!==void 0||i.error)return;i.error="preconnect timed out",tr(i),a(Error(i.error))},Id),i.timer.unref?.(),n.once("secureConnect",()=>{if(i.error)return;if(i.timer)clearTimeout(i.timer),i.timer=void 0;i.readyMs=performance.now()-r,s()}),n.once("error",(o)=>{if(i.error)return;if(i.timer)clearTimeout(i.timer),i.timer=void 0;i.error=String(o),a(o)})}),i.ready.catch(()=>{return}),n.on("error",()=>{return}),t.set(e,i),er++,f("uploadPreconnectLaunched",er)}function $d(e){let t=new Map,r=performance.now();Xs=e.length,er=0,Br=e.slice(),f("uploadPreconnectPlanned",Xs),f("uploadPreconnectLaunched",0);let n=Number(process.env.FAST_CACHE_PRECONNECT_BATCH),i=Number.isFinite(n)&&n>=1?Math.floor(n):4,s=Number(process.env.FAST_CACHE_PRECONNECT_STAGGER_MS),a=Number.isFinite(s)&&s>=0?Math.floor(s):10,o=()=>{Tt=void 0;let c=Br.splice(0,i);for(let l of c)Hd(l,t,r);if(Br.length>0)Tt=setTimeout(o,a),Tt.unref?.()};return o(),t}function ea(){if(Ue||Ud())return;if(!process.env.ACTIONS_CACHE_SERVICE_V2)return;if(js().length===0)return;let e=process.env.ACTIONS_RESULTS_URL;if(!e)return;let t;try{t=new URL(e)}catch{return}if(t.protocol!=="https:"||t.port)return;Ue=!0,Wn=performance.now();let r=++Lt,n=zd(),i=!1,s=!1,a=()=>{if(i)return;i=!0;let d=js();if(f("uploadPreconnectCandidateDelayMs",Math.round((performance.now()-Wn)*10)/10),d.length===0){f("uploadPreconnectCandidates",0),f("uploadPreconnectPlanned",0),Ue=!1;return}Fe=$d(d),f("uploadPreconnectCandidates",Fe.size)},o=!1,c=()=>{if(r!==Lt||!Ue||s)return;if(!o){o=!0,setTimeout(c,0).unref?.();return}a()},l=setTimeout(c,n);l.unref?.(),Wd(t.hostname,443).then((d)=>{if(s=!0,clearTimeout(l),r!==Lt||!Ue)return;if(f("uploadPreconnectProbeMs",Math.round(d*10)/10),d>n)a();else{if(Fe){Hn();for(let u of Fe.values())tr(u);Fe=void 0}Ue=!1}},()=>{if(s=!0,clearTimeout(l),r!==Lt)return;if(!Fe)Ue=!1})}function ta(e){if(tt)tt.release();Hn();let t=Fe;if(Fe=void 0,Lt++,!t){Ue=!1;return}let r=e.toLowerCase(),n=t.get(r);f("uploadPreconnectHost",r),f("uploadPreconnectCandidates",er),f("uploadPreconnectLaunchedAtClaim",er),f("uploadPreconnectClaimed",n!==void 0),f("uploadPreconnectClaimMs",Math.round((performance.now()-Wn)*10)/10),f("uploadPreconnectReadyMs",n?.readyMs===void 0?null:Math.round(n.readyMs*10)/10);for(let a of t.values())if(a!==n)tr(a);if(Ue=!1,!n)return;let i=!1,s={host:r,socket:n.socket,ready:n.ready,isReady:()=>n.readyMs!==void 0&&!n.error,isUsable:()=>!n.error&&!n.socket.destroyed,release:()=>{if(i)return;if(i=!0,tr(n),tt===s)tt=void 0}};return tt=s,s}function ra(){if(Lt++,Ue=!1,Hn(),Fe){for(let e of Fe.values())tr(e);Fe=void 0}if(tt)tt.release(),tt=void 0}class na extends Ir.Agent{socket;constructor(e){super({keepAlive:!1,maxSockets:1}),this.socket=e}createConnection(e,t){let r=this.socket;if(this.socket=void 0,r)return r;return super.createConnection(e,t)}}function ia(e,t,r,n,i){let s=new URL(e);if(s.protocol!=="https:")return Promise.reject(Error("preconnected upload requires https"));let a=Number(process.env.FAST_CACHE_SOCKET_TIMEOUT_MS),o=Number.isFinite(a)&&a>0?a:Dd,c=new na(n.socket),l=Buffer.isBuffer(t)?t:Buffer.from(t.buffer,t.byteOffset,t.byteLength);return new Promise((d,u)=>{let p=!1,h=(g,m)=>{if(p)return;if(p=!0,i?.removeEventListener("abort",y),g)u(g);else d(m)},b=Ir.request({protocol:"https:",hostname:s.hostname,port:s.port||443,path:`${s.pathname}${s.search}`,method:"PUT",agent:c,signal:i,headers:{...r,"Content-Length":String(l.byteLength)}},(g)=>{let m=[],k=0;g.on("data",(C)=>{if(k>=65536)return;let E=Buffer.from(C),A=Math.min(E.byteLength,65536-k);m.push(E.subarray(0,A)),k+=A}),g.on("error",(C)=>h(C)),g.on("aborted",()=>h(Error("upload response aborted"))),g.on("end",()=>{if(g.complete===!1){h(Error("upload response incomplete"));return}h(null,{status:g.statusCode??0,statusText:g.statusMessage??"",body:Buffer.concat(m).toString("utf8")})})});function y(){b.destroy(Error("upload aborted"))}if(i?.aborted)y();else i?.addEventListener("abort",y,{once:!0});b.setTimeout(o,()=>{b.destroy(Error("upload timed out"))}),b.on("error",(g)=>h(g)),b.end(l)}).finally(()=>{c.destroy(),n.release()})}function Nt(e){return new Promise((t)=>setTimeout(t,e))}function oa(e){if(process.platform==="win32"||process.env.FAST_CACHE_PRECONNECT==="0")return;let t=globalThis.fetch;if(!t||typeof t.preconnect!=="function")return;try{let r=t.preconnect(e);if(r&&typeof r.catch==="function")r.catch(()=>{return})}catch{}}function Rt(e){return e===429||e===502||e===503||e===504||e>=500}var Le={requests:0,retries:0,status429:0,status503:0};function $n(e,t){if(Le.requests++,e===429)Le.status429++;if(e===503)Le.status503++;if(t)Le.retries++}function ca(e,t){return`${e.endsWith("/")?e:`${e}/`}${t}`}async function Ot(e,t,r={}){let n=r.attempts??Bi,i=r.delayMs??Ii,s;for(let a=1;a<=n;a++){let o=new Headers(t.headers);if(o.set("User-Agent",kt),r.token)o.set("Authorization",`Bearer ${r.token}`);for(let[c,l]of Object.entries(r.headers??{}))o.set(c,l);try{let c=await fetch(e,{...t,headers:o,signal:r.signal});$n(c.status,!c.ok&&a<n&&Rt(c.status));let l=await c.text(),d;try{d=l?JSON.parse(l):{}}catch{d={}}if(c.ok)return{status:c.status,headers:c.headers,body:d,text:l};let u=d.message??d.msg??l??`Cache service responded with ${c.status}`;if(a<n&&Rt(c.status)){fe(`HTTP ${c.status} from ${e}; retrying in ${i} ms`),await Nt(i),s=new ae(u,c.status);continue}throw new ae(u,c.status)}catch(c){if(c instanceof ae&&!Rt(c.statusCode??0))throw c;if(s=c,a<n){fe(`Request to ${e} failed: ${c.message}; retrying`),await Nt(i);continue}throw c}}throw s instanceof Error?s:Error(String(s))}function Gd(e,t,r,n){return{async*[Symbol.asyncIterator](){let i=!1;try{while(!0){let s,a=new Promise((l,d)=>{s=setTimeout(()=>{r.abort(),d(Error(`Download made no progress for ${t} ms`))},t)}),o;try{o=await Promise.race([e.next(),a])}finally{if(s)clearTimeout(s)}if(o.done){i=!0;return}let c=o.value instanceof Uint8Array?o.value:new Uint8Array(o.value);if(c.byteLength===0)continue;n(c),yield c}}finally{if(!i){r.abort();try{await e.return?.()}catch{}}}}}}async function ze(e,t,r,n={}){let i=t.headers.get("content-length"),s=i?parseInt(i,10):void 0,a=t.body;if(!a)throw new ae("Download response has no body",t.status);let o=a[Symbol.asyncIterator](),c=n.idleTimeoutMs??3e4,l=n.onChunk??(()=>{return}),d=0,u=new Uint8Array(0);while(u.byteLength<4){let h,b=new Promise((m,k)=>{h=setTimeout(()=>{r.abort(),k(Error(`Download made no progress for ${c} ms`))},c)}),y;try{y=await Promise.race([o.next(),b])}finally{if(h)clearTimeout(h)}if(y.done)break;let g=y.value instanceof Uint8Array?y.value:new Uint8Array(y.value);if(g.byteLength===0)continue;d+=g.byteLength,l(g),u=u.byteLength?Buffer.concat([u,g]):g}let p=Gd(o,c,r,(h)=>{d+=h.byteLength,l(h)});if(u.byteLength>0)ge("downloadFirstChunk");return{status:t.status,contentLength:s,first:u,rest:p,bytesRead:()=>d,url:e}}async function rr(e,t={}){let r=new AbortController,n=()=>r.abort();t.signal?.addEventListener("abort",n,{once:!0});let i=new Headers(t.headers);i.set("User-Agent",kt);let s;ge("downloadRequestStart");try{s=await fetch(e,{method:"GET",headers:i,redirect:"follow",signal:r.signal})}catch(a){throw t.signal?.removeEventListener("abort",n),a}if(ge("downloadResponseHeaders"),!s.ok){let a=await s.text().catch(()=>"");throw t.signal?.removeEventListener("abort",n),new ae(a||`Download failed with ${s.status}`,s.status)}return ze(e,s,r,{idleTimeoutMs:t.idleTimeoutMs,onChunk:(a)=>ue("download",a.byteLength)})}function Yd(e){let t=0;for(let r of e)t+=r.byteLength;return t}function Kd(e,t){let r=e.slice(),n=0;return new ReadableStream({pull(i){while(n<r.length){let s=r[n++];if(s.byteLength>0){i.enqueue(s);return}}if(t)t.settled=!0;i.close()},cancel(){if(t)t.settled=!0}})}function da(e,t,r){if(t===0){if(r)r.settled=!0;return{body:new Uint8Array(0)}}return{body:Kd(e,r),duplex:"half"}}class la{blockSize;capacity;free=[];allocated=0;constructor(e,t){this.blockSize=e;this.capacity=t}acquire(){let e=this.free.pop();if(e)return e;if(this.allocated>=this.capacity)throw Error(`Upload buffer pool exhausted (${this.capacity} blocks of ${this.blockSize} bytes)`);return this.allocated++,Buffer.allocUnsafe(this.blockSize)}release(e){this.free.push(e)}stats(){return{capacity:this.capacity,allocated:this.allocated,free:this.free.length}}}class Gn{blockSize;parts=[];used=0;pooled;mode;pool;copiedBytes=0;ownedBytes=0;compactedBytes=0;quarantined=0;constructor(e,t){this.blockSize=e;this.pool=new la(e,t+1)}get pending(){return this.used}append(e,t,r,n){if(this.used===0&&this.mode===void 0)this.mode=n?"owned":"pooled";let i=e.subarray(t,t+r);if(this.mode==="owned"){if(n)if(e.buffer.byteLength>r*2)i=Buffer.from(i),this.compactedBytes+=r;else this.ownedBytes+=r;else i=Buffer.from(i),this.copiedBytes+=r;this.parts.push(i)}else{let s=this.pooled;if(!s)s=this.pool.acquire(),this.pooled=s;s.set(i,this.used),this.copiedBytes+=r}this.used+=r}take(){if(this.used===0)return;if(this.pooled)this.parts.push(this.pooled.subarray(0,this.used));let e={parts:this.parts,size:this.used,pooled:this.pooled};return this.parts=[],this.used=0,this.pooled=void 0,e}release(e,t=!0){if(e.parts.length=0,e.pooled){if(t)this.pool.release(e.pooled);else this.quarantined++;e.pooled=void 0}}stats(){let e=this.pool.stats();return{uploadBufferPoolCapacity:e.capacity,uploadBufferPoolAllocated:e.allocated,uploadBufferPoolQuarantined:this.quarantined,uploadSinkCopiedBytes:this.copiedBytes,uploadSinkOwnedBytes:this.ownedBytes,uploadSinkCompactedBytes:this.compactedBytes}}}function Vd(e){let t=e.status===429||e.status===502||e.status===503||e.status===504||e.status>=500;if($n(e.status,t),e.status<200||e.status>=300)throw new ae(e.body||`Upload failed with ${e.status}`,e.status)}function qd(e,t,r){if(e.isReady())return Promise.resolve(e.isUsable());if(!e.isUsable()||t<=0||r?.aborted)return Promise.resolve(!1);return new Promise((n)=>{let i=!1,s=(c)=>{if(i)return;i=!0,clearTimeout(o),r?.removeEventListener("abort",a),n(c)},a=()=>s(!1),o=setTimeout(()=>s(!1),t);o.unref?.(),r?.addEventListener("abort",a,{once:!0}),e.ready.then(()=>s(e.isUsable()),()=>s(!1))})}async function sa(e,t,r,n,i){let s=()=>{ue("upload",t.byteLength),n.onUploaded?.(t.byteLength)};if(!i.isUsable()){f("uploadPreconnectUsed","unusable"),i.release(),await mt(e,t,r,n);return}if(n.signal?.aborted){i.release(),await mt(e,t,r,n);return}let a=i.isReady(),o=performance.now(),c=await qd(i,Qs(),n.signal);if(f("uploadPreconnectWaitMs",Math.round((performance.now()-o)*10)/10),!c){f("uploadPreconnectUsed","timeout"),i.release(),await mt(e,t,r,n);return}try{let l=await ia(e,t,r,i,n.signal);Vd(l),f("uploadPreconnectUsed",a?"ready":"waited"),s();return}catch(l){if(f("uploadPreconnectUsed","failed"),i.release(),n.signal?.aborted)throw l}await mt(e,t,r,n)}async function mt(e,t,r,n,i){let s=Array.isArray(t)?t:void 0,a=s?Yd(s):t.byteLength,o=4,c;for(let l=1;l<=4;l++){let d=s&&a>0?{settled:!1}:void 0;try{let u={method:"PUT",headers:{...r,"Content-Length":String(a)},signal:n.signal};if(s){let b=da(s,a,d);if(u.body=b.body,b.duplex)u.duplex=b.duplex}else u.body=t;let p;try{p=await fetch(e,u)}finally{if(d&&!d.settled&&i)i.settled=!1}if($n(p.status,!p.ok&&l<4&&Rt(p.status)),p.ok){ue("upload",a),n.onUploaded?.(a),await p.arrayBuffer().catch(()=>{return});return}let h=await p.text().catch(()=>"");if(l<4&&Rt(p.status)){await Nt(250*l),c=new ae(h||`Upload failed with ${p.status}`,p.status);continue}throw new ae(h||`Upload failed with ${p.status}`,p.status)}catch(u){if(c=u,n.signal?.aborted)throw u;if(l<4){await Nt(250*l);continue}throw u}}throw c instanceof Error?c:Error(String(c))}function Jd(e){return Buffer.from(e.toString(16).padStart(16,"0"),"ascii").toString("base64")}function aa(e,t){let r=new URL(e);for(let[n,i]of Object.entries(t))r.searchParams.set(n,i);return r.toString()}class Yn{url;blockSize;concurrency;signal;startedAt;builder;index=0;ids=[];inflight=new Set;startedBlocks=!1;totalSize=0;uploadRequestMs=0;firstUploadAt;failure;preconnected;constructor(e,t={}){this.url=e,this.blockSize=Math.max(4194304,t.blockSize??33554432),this.concurrency=Math.max(1,t.concurrency??6),this.signal=t.signal,this.startedAt=t.startedAt,this.builder=new Gn(this.blockSize,this.concurrency);try{let r=new URL(e);if(f("uploadHost",r.hostname),r.protocol==="https:")this.preconnected=ta(r.hostname)}catch{}if(!this.preconnected)oa(this.url)}async write(e,t={}){this.totalSize+=e.byteLength;let r=t.owned===!0,n=0;while(n<e.byteLength){let i=Math.min(e.byteLength-n,this.blockSize-this.builder.pending);if(this.builder.append(e,n,i,r),n+=i,this.builder.pending===this.blockSize)await this.flushBlock()}}async flushBlock(){let e=this.builder.take();if(!e)return;let t=this.index++,r=t===0?this.preconnected:void 0;if(r)this.preconnected=void 0;else if(this.preconnected)this.preconnected.release(),this.preconnected=void 0;this.startedBlocks=!0;let n=Jd(t);this.ids.push(n);let i=aa(this.url,{comp:"block",blockid:n});if(this.firstUploadAt===void 0)this.firstUploadAt=performance.now();let s=performance.now(),a={settled:!0},o={"x-ms-blob-type":"BlockBlob","x-ms-version":"2023-11-03","Content-Type":"application/octet-stream"},l=process.env.FAST_CACHE_UPLOAD_CONTIGUOUS==="1"||r?Buffer.concat(e.parts):e.parts,d;if(d=(r?sa(i,l,o,{signal:this.signal},r):mt(i,l,o,{signal:this.signal},a)).then(()=>{this.builder.release(e,a.settled)},(u)=>{throw this.builder.release(e,!1),this.failure??=u,u}).finally(()=>{this.uploadRequestMs+=performance.now()-s,this.inflight.delete(d)}),d.catch(()=>{return}),this.inflight.add(d),this.inflight.size>=this.concurrency)await Promise.race(this.inflight)}async finish(){if(!this.startedBlocks){let e=this.builder.take(),t=e?.parts??[];if(this.firstUploadAt===void 0)this.firstUploadAt=performance.now();let r=performance.now(),n=Buffer.concat(t),i=this.preconnected;this.preconnected=void 0;let s={"x-ms-blob-type":"BlockBlob","x-ms-version":"2023-11-03","Content-Type":"application/octet-stream"};try{if(i)await sa(this.url,n,s,{signal:this.signal},i);else await mt(this.url,n,s,{signal:this.signal})}finally{if(i?.release(),e)this.builder.release(e,!0)}this.uploadRequestMs+=performance.now()-r}else{await this.flushBlock();while(this.inflight.size>0){let n=(await Promise.allSettled([...this.inflight])).find((i)=>i.status==="rejected");if(n)throw n.reason}if(this.failure!==void 0)throw this.failure;let e='<?xml version="1.0" encoding="utf-8"?><BlockList>'+this.ids.map((r)=>`<Latest>${r}</Latest>`).join("")+"</BlockList>",t=aa(this.url,{comp:"blocklist"});await mt(t,Buffer.from(e,"utf8"),{"x-ms-version":"2023-11-03","Content-Type":"application/xml"},{signal:this.signal})}if(this.preconnected)this.preconnected.release(),this.preconnected=void 0;f("uploadRequestMs",this.uploadRequestMs),f("uploadBytes",this.totalSize),f("httpRequests",Le.requests),f("httpRetries",Le.retries),f("http429",Le.status429),f("http503",Le.status503);for(let[e,t]of Object.entries(this.builder.stats()))f(e,t);if(this.startedAt!==void 0&&this.firstUploadAt!==void 0)f("firstUploadMs",this.firstUploadAt-this.startedAt);return{size:this.totalSize}}}class Kn{url;chunkSize;concurrency;token;signal;builder;offset=0;inflight=new Set;totalSize=0;uploadRequestMs=0;failure;constructor(e,t={}){this.url=e,this.chunkSize=Math.max(1,t.uploadChunkSize??t.blockSize??33554432),this.concurrency=Math.max(1,t.concurrency??4),this.token=t.token,this.signal=t.signal,this.builder=new Gn(this.chunkSize,this.concurrency),oa(this.url)}async write(e,t={}){this.totalSize+=e.byteLength;let r=t.owned===!0,n=0;while(n<e.byteLength){let i=Math.min(e.byteLength-n,this.chunkSize-this.builder.pending);if(this.builder.append(e,n,i,r),n+=i,this.builder.pending===this.chunkSize)await this.flush()}}async flush(){let e=this.builder.take();if(!e)return;let t=e.size,r=this.offset,n=r+t-1;this.offset+=t;let i={"Content-Type":"application/octet-stream","Content-Range":`bytes ${r}-${n}/*`,"Content-Length":String(t)};if(this.token)i.Authorization=`Bearer ${this.token}`;let s={settled:!0},a;if(a=(async()=>{let o=performance.now(),c;for(let l=1;l<=3;l++){let d={settled:!1},u=da(e.parts,t,d),p={method:"PATCH",headers:{...i,"User-Agent":kt},body:u.body,signal:this.signal};if(u.duplex)p.duplex=u.duplex;let h;try{h=await fetch(this.url,p)}catch(y){if(!d.settled)s.settled=!1;if(c=y,this.signal?.aborted)throw y;if(l===3)throw y;await Nt(250*l);continue}if(!d.settled)s.settled=!1;if(h.ok){ue("upload",t),await h.arrayBuffer().catch(()=>{return}),this.uploadRequestMs+=performance.now()-o;return}let b=await h.text().catch(()=>"");if(c=new ae(b||`Cache service responded with ${h.status} during upload chunk`,h.status),this.signal?.aborted)throw c;if(!Rt(h.status)||l===3)throw c;await Nt(250*l)}throw c instanceof Error?c:Error(String(c))})().then(()=>{this.builder.release(e,s.settled)},(o)=>{throw this.builder.release(e,!1),this.failure??=o,o}).finally(()=>{this.inflight.delete(a)}),a.catch(()=>{return}),this.inflight.add(a),this.inflight.size>=this.concurrency)await Promise.race(this.inflight)}async finish(){await this.flush();while(this.inflight.size>0){let t=(await Promise.allSettled([...this.inflight])).find((r)=>r.status==="rejected");if(t)throw t.reason}if(this.failure!==void 0)throw this.failure;f("uploadRequestMs",this.uploadRequestMs),f("uploadBytes",this.totalSize),f("httpRequests",Le.requests),f("httpRetries",Le.retries),f("http429",Le.status429),f("http503",Le.status503);for(let[e,t]of Object.entries(this.builder.stats()))f(e,t);return{size:this.totalSize}}}function Dr(e){let t=ur();if(!t)throw Error("Cache Service Url not found, unable to restore cache.");return ca(t,`_apis/artifactcache/${e}`)}var Vn="application/json;api-version=6.0-preview.1",ua={version:"v1",async getCacheEntry(e,t,r,n,i){let s=[e,...t],a=Mt(r,n,i),o=`cache?keys=${encodeURIComponent(s.join(","))}&version=${a}`,c=await Ot(Dr(o),{method:"GET"},{token:Xe(),headers:{Accept:Vn},attempts:2});if(c.status===204)return null;let l=c.body.archiveLocation;if(!l){let d=`Cache service responded with ${c.status}`;if(c.status===403&&c.text.includes("cache read denied:"))throw new ae(c.text,c.status);throw Error(d)}return Dt(l),{cacheKey:c.body.cacheKey??"",archiveLocation:l,version:a}}};async function fa(e,t,r,n,i){let s=Mt(t,r,n),a={key:e,version:s};if(i!==void 0)a.cacheSize=i;let o;try{o=await Ot(Dr("caches"),{method:"POST",headers:{"Content-Type":"application/json",Accept:Vn},body:JSON.stringify(a)},{token:Xe(),attempts:2})}catch(c){if(c instanceof ae&&c.message.includes(Ui))throw new Ze(`Unable to reserve cache with key ${e}. More details: ${c.message}`);if(c instanceof ae&&c.statusCode===400)throw new Se(c.message);if(c instanceof ae&&c.statusCode!==void 0)throw new Se(`Unable to reserve cache with key ${e}, another job may be creating this cache.`);throw c}if(!o.body.cacheId)throw new Se(`Unable to reserve cache with key ${e}, another job may be creating this cache. More details: ${o.body.message??""}`);return{cacheId:o.body.cacheId,version:s}}async function ha(e,t){let r=await Ot(Dr(`caches/${e}`),{method:"POST",headers:{"Content-Type":"application/json",Accept:Vn},body:JSON.stringify({size:t})},{token:Xe(),attempts:2});if(r.status<200||r.status>=300)throw Error(`Cache service responded with ${r.status} during commit cache.`)}function ma(e){return Dr(`caches/${e}`)}xe();Oe();$e();function jd(e){let t=ur();if(!t)throw Error("Cache Service Url not found, unable to restore cache.");return new URL(`/twirp/${Pi}/${e}`,t).href}async function qn(e,t){return(await Ot(jd(e),{method:"POST",headers:{"Content-Type":"application/json",Accept:"application/json"},body:JSON.stringify(t)},{token:Xe(),attempts:5,delayMs:3e3})).body}var pa={version:"v2",async getCacheEntry(e,t,r,n,i){let s=Mt(r,n,i),a={key:e,version:s};if(t.length>0)a.restore_keys=t;let o;try{o=await qn("GetCacheEntryDownloadURL",a)}catch(c){if(c instanceof ae&&c.statusCode===403&&c.message.includes("cache read denied:"))throw c;throw c}if(!o.ok)return fe(`Cache not found for version ${s} of keys: ${[e,...t].join(", ")}`),null;if(!o.signed_download_url)throw Error("Cache not found.");return Dt(o.signed_download_url),{cacheKey:o.matched_key||e,archiveLocation:o.signed_download_url,version:s}}};async function ga(e,t,r,n){let i=Mt(t,r,n),s;try{s=await qn("CreateCacheEntry",{key:e,version:i})}catch(a){let o=a.message??"";if(o.includes("cache write denied:"))throw new Ze(`Unable to reserve cache with key ${e}. More details: ${o}`);if(a instanceof ae)throw new Se(`Unable to reserve cache with key ${e}, another job may be creating this cache.`);throw new Se(`Unable to reserve cache with key ${e}.`)}if(!s.ok){let a=s.message??"";if(a.startsWith("cache write denied:"))throw new Ze(`Unable to reserve cache with key ${e}. More details: ${a}`);if(a)ve(`Cache reservation failed: ${a}`);throw new Se(`Unable to reserve cache with key ${e}, another job may be creating this cache.`)}if(!s.signed_upload_url)throw new Se(`Unable to reserve cache with key ${e}.`);return Dt(s.signed_upload_url),{uploadUrl:s.signed_upload_url,version:i}}async function ya(e,t,r){let n=await qn("FinalizeCacheEntryUpload",{key:e,version:t,size_bytes:String(r)});if(!n.ok){if(n.message)throw new Wt(n.message);throw Error(`Unable to finalize cache with key ${e}, another job may be finalizing this cache.`)}let i=parseInt(n.entry_id??"0",10);return Number.isFinite(i)?i:0}xe();Oe();me();var nr=1048576,Xd=256*nr,Jn=32;function zr(e){let t=e?/^bytes\s+(\d+)-(\d+)\/(\d+)$/.exec(e.trim()):null;if(!t)throw Error("Range response has a missing or malformed Content-Range header");let r=Number(t[1]),n=Number(t[2]),i=Number(t[3]);if(!Number.isSafeInteger(r)||!Number.isSafeInteger(n)||!Number.isSafeInteger(i))throw Error("Range response has a non-numeric Content-Range header");if(n<r||i<=n)throw Error(`Range response has an invalid Content-Range ${r}-${n}/${i}`);return{start:r,end:n,total:i}}function Zd(e,t,r,n){if(n>50)return Math.min(t,e+1);if(r>100&&r>n*2)return Math.max(2,e-1);return e}function wa(e){let t=Number(process.env.FAST_CACHE_RANGE_BLOCK_BYTES);if(Number.isInteger(t)&&t>=65536&&t<=128*nr)return t;return e>=8?8*nr:4*nr}function Qd(e){if(e===void 0)return 1;let t=Number(e);return Number.isInteger(t)&&t>=1&&t<=Jn?t:1}function ba(e=process.env,t=process.platform,r=typeof Bun<"u"){if(!r)return 1;let n=e.FAST_CACHE_DOWNLOAD_CONCURRENCY;if(n!==void 0)return Qd(n);if(fr(e,t))return 16;if(Mi(e,t))return 8;if(Li(e,t))return 8;return 1}function ka(e){try{let t=new URL(e);return t.protocol==="https:"&&t.hostname.endsWith(".blob.core.windows.net")}catch{return!1}}function Ft(e,t,r,n,i,s){let a={Range:`bytes=${t}-${r}`,"Accept-Encoding":"identity","User-Agent":kt};if(n)a["If-Match"]=n;let o=setTimeout(()=>i.abort(),s);return fetch(e,{method:"GET",headers:a,redirect:"follow",signal:i.signal}).finally(()=>clearTimeout(o))}function We(e,t){let r=process.env[e];if(r===void 0||r==="")return t;let n=Number(r);return Number.isFinite(n)&&n>0?n:t}function Ur(e){let t=new AbortController;if(e.signal.aborted)t.abort();else e.signal.addEventListener("abort",()=>t.abort(),{once:!0});return t}async function el(e,t={}){let r=(process.env.FAST_CACHE_RANGE_VARIANT??"").trim().toUpperCase(),n=(w)=>r.includes(w),i=t.idleTimeoutMs??3e4,s=Math.min(Jn,Math.max(1,Math.floor(t.concurrency??1))),a=Math.max(1,Math.floor(t.blockBytes??wa(s))),o=Math.floor(We("FAST_CACHE_RANGE_INITIAL_BYTES",524288)),c=n("B")?Math.max(1,Math.min(a,o)):a,l=n("C")?Math.floor(We("FAST_CACHE_RANGE_PREFIX_RANGES",2)):0,d=n("C")?Math.max(1,Math.min(a,Math.floor(We("FAST_CACHE_RANGE_PREFIX_BYTES",1048576)))):a,u=n("D"),p=Math.max(1,Math.floor(We("FAST_CACHE_RANGE_PRIORITY_AHEAD",4))),h=n("E"),b=n("F"),y=Math.max(20,Math.floor(We("FAST_CACHE_RANGE_SLOW_MS",400))),g=b?Math.floor(We("FAST_CACHE_RANGE_MAX_HEDGES",4)):0,m=b?Math.max(1,Math.floor(We("FAST_CACHE_RANGE_MAX_CONCURRENT_HEDGES",2))):0,k=Math.max(2,Math.floor(We("FAST_CACHE_RANGE_SPLIT_PARTS",2))),C=Math.floor(We("FAST_CACHE_RANGE_RESERVE_CONNECTIONS",2)),E=(h||b)&&s>1?Math.min(s-1,Math.max(1,C)):0,A=E,R=Math.max(1,s-E),S=new AbortController,V=()=>S.abort();t.signal?.throwIfAborted(),t.signal?.addEventListener("abort",V,{once:!0});let P={wireBytes:0,logicalBytes:0,requests:0,hedges:0,splits:0,splitParts:0,hedgeReservedBytes:0,duplicateBytes:0},Y=(w)=>{P.logicalBytes+=w.byteLength,ue("download",w.byteLength)},D=pe()?[]:null,z=performance.now(),I=()=>Math.round((performance.now()-z)*10)/10,O=(w,B)=>{if(!D)return;D[w]={index:w,...B}},U=(w,B,H)=>{if(D&&D[w])D[w][B]=H},re=()=>{t.signal?.removeEventListener("abort",V),S.abort()},j=async()=>(re(),rr(e,{idleTimeoutMs:i,signal:t.signal}));ge("downloadRequestStart");let X=Ur(S);P.requests++;let N=await Ft(e,0,c-1,void 0,X,i);ge("downloadResponseHeaders"),O(0,{bytes:0,startMs:0,headersMs:I(),firstChunkMs:null,bodyDoneMs:null,yieldMs:null,consumerWaitMs:null});let _=(w)=>{P.wireBytes+=w.byteLength,Y(w)};if(N.status===200)return t.signal?.removeEventListener("abort",V),ze(e,N,X,{idleTimeoutMs:i,onChunk:_});if(N.status!==206)return X.abort(),j();let M;try{M=zr(N.headers.get("content-range"))}catch(w){throw X.abort(),re(),w}let q=M.total,v=Math.min(c,q)-1;if(M.start!==0||M.end!==v)throw X.abort(),re(),Error(`Range response ${M.start}-${M.end} does not match 0-${v}/${q}`);let L=N.headers.get("content-length");if(L!==null&&Number(L)!==M.end-M.start+1)throw X.abort(),re(),Error("Range response Content-Length does not match Content-Range");let x=N.headers.get("etag");if(!x||x.startsWith("W/"))return X.abort(),j();let F=M.end-M.start+1;U(0,"bytes",F);let T;try{T=await ze(e,N,X,{idleTimeoutMs:i,onChunk:_}),U(0,"firstChunkMs",I())}catch(w){throw X.abort(),re(),w}if(T.first.byteLength>F)throw X.abort(),re(),Error("Initial range exceeded the expected bytes");let G=[],ne=v+1,ye=0;while(ne<q){let w=ye<l?d:a,B=Math.min(ne+w,q)-1;G.push({start:ne,end:B,size:B-ne+1}),ne=B+1,ye++}let ce=Number(process.env.FAST_CACHE_RANGE_MAX_DUPLICATE_PCT??"5"),we=Number.isFinite(ce)?Math.max(0,Math.min(100,ce)):5,Ce=Math.floor(We("FAST_CACHE_RANGE_MAX_DUPLICATE_BYTES",16777216)),Ae=Math.min(Math.floor(q*we/100),Ce),ke=[],nt=new Set,qr=0,ci=-1,di=0,He,li=!1,Ve=0,ir=0,sr=0,Pt=[],ja=()=>new Promise((w)=>{if(S.signal.aborted||li){w(!1);return}if(Ve<A){Ve++,w(!0);return}Pt.push(w)}),ui=()=>{Ve=Math.max(0,Ve-1);while(Ve<A&&Pt.length>0){let w=Pt.shift();Ve++,w(!0)}},Xa=()=>{while(Pt.length>0)Pt.shift()(!1)},Jr=(w,B,H)=>{if(w.status===412)throw Error("ETag changed while downloading; range request rejected");if(w.status===200)throw Error("Server ignored the Range header on a subsequent request");if(w.status!==206)throw new ae(`Range request failed with ${w.status}`,w.status);let Q=zr(w.headers.get("content-range"));if(Q.start!==B||Q.end!==H||Q.total!==q)throw Error(`Range response ${Q.start}-${Q.end}/${Q.total} does not match requested ${B}-${H}/${q}`);if(w.headers.get("etag")!==x)throw Error("ETag changed while downloading");let ee=w.headers.get("content-length"),J=H-B+1;if(ee!==null&&Number(ee)!==J)throw Error("Range response Content-Length does not match Content-Range")},fi=(w)=>{let B=D?.[w.index+1];if(B&&B.headersMs===null)B.headersMs=I()},hi=(w)=>{let B=D?.[w.index+1];if(B&&B.firstChunkMs===null)B.firstChunkMs=I()},ar=(w)=>{if(w.settled)return;w.settled=!0,U(w.index+1,"bodyDoneMs",I());for(let B of w.controllers)B.abort();if(w.controllers.clear(),di++,di===G.length)ge("downloadNetworkLastByte");w.resolve(w.buffer)},jr=(w,B)=>{if(He===void 0)He=B;for(let H of ke){if(!H||H.settled)continue;H.settled=!0;for(let Q of H.controllers)Q.abort();H.controllers.clear(),H.reject(He)}S.abort()},Za=async(w)=>{let B=Ur(S);w.controllers.add(B),P.requests++;try{let H=await Ft(e,w.start,w.end,x,B,i);if(w.settled||B.signal.aborted)return;fi(w),Jr(H,w.start,w.end);let Q=await ze(e,H,B,{idleTimeoutMs:i}),ee=0,J=(te)=>{if(w.settled||B.signal.aborted)return;if(ee+te.byteLength>w.size)throw Error(`Range ${w.index} exceeded the expected ${w.size} bytes`);w.buffer.set(te,ee),ee+=te.byteLength,w.received=ee,P.wireBytes+=te.byteLength,hi(w)};if(Q.first.byteLength>0)J(Q.first);for await(let te of Q.rest){if(w.settled||B.signal.aborted)break;J(te)}if(w.settled||B.signal.aborted)return;if(ee!==w.size)throw Error(`Range ${w.index} ended after ${ee} of ${w.size} bytes`);ar(w)}catch(H){if(B.signal.aborted||w.settled)return;jr(w,H)}finally{if(w.controllers.delete(B),!B.signal.aborted)B.abort()}},Qa=async(w,B,H,Q)=>{if(!await ja())return!1;let J=Ur(S);w.controllers.add(J),P.requests++;let te=!1;try{let Te=await Ft(e,B,H,x,J,i);if(w.settled||J.signal.aborted)return!1;fi(w),Jr(Te,B,H);let qe=await ze(e,Te,J,{idleTimeoutMs:i}),it=H-B+1,Je=0,st=(Pe)=>{if(w.settled||J.signal.aborted)return;if(Je+Pe.byteLength>it)throw Error(`Range ${w.index} split part exceeded the expected ${it} bytes`);w.buffer.set(Pe,Q+Je),Je+=Pe.byteLength,P.wireBytes+=Pe.byteLength,hi(w)};if(qe.first.byteLength>0)st(qe.first);for await(let Pe of qe.rest){if(w.settled||J.signal.aborted)break;st(Pe)}if(w.settled||J.signal.aborted)return!1;if(Je!==it)throw Error(`Range ${w.index} split part ended after ${Je} of ${it} bytes`);return te=!0,!0}catch(Te){if(J.signal.aborted||w.settled)return!1;return jr(w,Te),!1}finally{if(w.controllers.delete(J),!J.signal.aborted)J.abort();ui()}},eo=(w)=>{if(!h||w.splitStarted||w.settled)return!1;w.splitStarted=!0,w.hedgeAttempts=g,P.splits++;let B=w.received;for(let te of[...w.controllers])te.abort();w.controllers.clear();let H=w.size-B;if(H<=0)return ar(w),!0;let Q=Math.min(k,H),ee=Math.ceil(H/Q),J=[];for(let te=B;te<w.size;te+=ee){let Te=Math.min(w.size,te+ee)-1;P.splitParts++,J.push(Qa(w,w.start+te,w.start+Te,te))}return Promise.all(J).then((te)=>{if(w.settled)return;if(te.every(Boolean))w.received=w.size,ar(w)}).catch((te)=>{if(!w.settled)jr(w,te)}),!0},to=(w)=>{if(!b||w.splitStarted||w.settled)return!1;if(w.hedgeAttempts>0||P.hedges>=g)return!1;if(ir>=m)return!1;if(Ve>=A)return!1;let B=w.received,H=w.size-B;if(H<=0)return!1;if(P.duplicateBytes+sr+H>Ae)return!1;w.hedgeAttempts++,P.hedges++,P.hedgeReservedBytes+=H,sr+=H,ir++,Ve++;let Q=w.start+B,ee=w.end,J=Ur(S);w.controllers.add(J),P.requests++;let te=new Uint8Array(H),Te=0,qe=!1,it=!1,Je=(st)=>{if(qe)return;qe=!0,sr=Math.max(0,sr-H),ir=Math.max(0,ir-1),P.duplicateBytes+=Math.max(0,st)};return(async()=>{try{let st=await Ft(e,Q,ee,x,J,i);if(w.settled||J.signal.aborted)return;Jr(st,Q,ee);let Pe=await ze(e,st,J,{idleTimeoutMs:i}),Bt=0,pi=(Be)=>{if(w.settled||J.signal.aborted)return;if(Bt+Be.byteLength>H)throw Error(`Range ${w.index} hedge exceeded the expected ${H} bytes`);te.set(Be,Bt),Bt+=Be.byteLength,Te+=Be.byteLength,P.wireBytes+=Be.byteLength};if(Pe.first.byteLength>0)pi(Pe.first);for await(let Be of Pe.rest){if(w.settled||J.signal.aborted)break;pi(Be)}if(w.settled||J.signal.aborted)return;if(Bt!==H)throw Error(`Range ${w.index} hedge ended after ${Bt} of ${H} bytes`);for(let Be of[...w.controllers])if(Be!==J)Be.abort();let Xr=w.received,gi=Xr-B;if(gi<H)w.buffer.set(te.subarray(gi),Xr);w.received=w.size,it=!0,Je(Math.max(0,Xr-B)),ar(w)}catch{}finally{if(!it)Je(Te);if(w.controllers.delete(J),!J.signal.aborted)J.abort();ui()}})(),!0},mi=(w)=>{let B=ke[w];if(B)return B;let H=G[w],Q,ee,J=new Promise((Te,qe)=>{Q=Te,ee=qe});J.catch(()=>{return});let te={index:w,start:H.start,end:H.end,size:H.size,buffer:new Uint8Array(H.size),received:0,settled:!1,hedgeAttempts:0,splitStarted:!1,controllers:new Set,promise:J,resolve:Q,reject:ee};return ke[w]=te,nt.add(w),O(w+1,{bytes:H.size,startMs:I(),headersMs:null,firstChunkMs:null,bodyDoneMs:null,yieldMs:null,consumerWaitMs:null,consumerWaitStartMs:null}),Za(te),te},or=(w)=>{while(He===void 0&&qr<G.length&&nt.size<w&&(!u||qr<=ci+p))mi(qr++)},ro=async function*(w,B,H){let Q=0;for await(let ee of w){if(Q+=ee.byteLength,Q>B)throw Error(`${H} exceeded the expected ${B} bytes`);yield ee}if(Q!==B)throw Error(`${H} ended after ${Q} of ${B} bytes`)},no=(w,B)=>new Promise((H,Q)=>{let ee=!1,J=setTimeout(()=>{if(ee)return;ee=!0,H(null)},B);J.unref?.(),w.then((te)=>{if(ee)return;ee=!0,clearTimeout(J),H(te)},(te)=>{if(ee)return;ee=!0,clearTimeout(J),Q(te)})});or(Math.max(1,R-1));let io={[Symbol.asyncIterator](){return async function*(){try{try{if(yield*ro(T.rest,F-T.first.byteLength,"Initial range"),U(0,"bodyDoneMs",I()),U(0,"yieldMs",I()),U(0,"consumerWaitMs",0),G.length===0)ge("downloadNetworkLastByte")}catch(w){throw He??w}or(R);for(let w=0;w<G.length;w++){if(He!==void 0)throw He;ci=w,or(R);let B=mi(w),H=performance.now();U(w+1,"consumerWaitStartMs",I());let Q=null;for(;;){if(Q=await no(B.promise,y).catch((J)=>{throw He??J}),Q!==null)break;let ee=!1;if(h&&!B.splitStarted&&!B.settled)ee=eo(B);else if(b&&!B.splitStarted&&B.hedgeAttempts===0&&!B.settled)ee=to(B);if(!ee){Q=await B.promise.catch((J)=>{throw He??J});break}}U(w+1,"consumerWaitMs",Math.round((performance.now()-H)*10)/10),U(w+1,"yieldMs",I()),nt.delete(w),ke[w]=void 0,or(R),Y(Q),yield Q}}finally{li=!0,t.signal?.removeEventListener("abort",V);for(let w of ke){if(!w)continue;for(let B of w.controllers)B.abort();w.controllers.clear()}if(Xa(),S.abort(),!X.signal.aborted)X.abort();if(f("rangeVariant",r),f("rangeLogicalBytes",P.logicalBytes),f("rangeWireBytes",P.wireBytes),f("rangeDuplicateBytes",Math.max(0,P.wireBytes-P.logicalBytes)),f("rangeHedgeDuplicateBytes",P.duplicateBytes),f("rangeHedgeReservedBytes",P.hedgeReservedBytes),f("rangeMaxDuplicateBytes",Ae),f("rangeRequestCount",P.requests),f("rangeHedgeCount",P.hedges),f("rangeSplitCount",P.splits),f("rangeSplitParts",P.splitParts),D)f("downloadRangeEvents",D),f("downloadRangeCount",D.length)}}()}};return{status:206,contentLength:q,first:T.first,rest:io,bytesRead:()=>P.logicalBytes,url:e,concurrency:R}}async function va(e,t={}){if(process.env.FAST_CACHE_RANGE_VARIANT)return el(e,t);let r=t.idleTimeoutMs??3e4,n=Math.min(Jn,Math.max(1,Math.floor(t.concurrency??1))),i=Math.max(1,Math.floor(t.blockBytes??wa(n))),s=(()=>{let v=Number(process.env.FAST_CACHE_RANGE_WINDOW_BYTES);if(Number.isInteger(v)&&v>=i&&v<=1024*nr)return v;return Math.min(Xd,Math.max(i,n*i))})(),a=new AbortController,o=()=>a.abort();t.signal?.throwIfAborted(),t.signal?.addEventListener("abort",o,{once:!0});let c=0,l=(v)=>{c+=v.byteLength,ue("download",v.byteLength)},d=async()=>(t.signal?.removeEventListener("abort",o),a.abort(),rr(e,{idleTimeoutMs:r,signal:t.signal})),u=pe(),p=performance.now(),h=u?[]:null,b=(v,L)=>{if(!h)return;h[v]={index:v,...L}},y=()=>Math.round((performance.now()-p)*10)/10;ge("downloadRequestStart");let g=await Ft(e,0,i-1,void 0,a,r);if(ge("downloadResponseHeaders"),h)b(0,{bytes:0,startMs:0,headersMs:y(),firstChunkMs:null,bodyDoneMs:null,yieldMs:null,consumerWaitMs:null});if(g.status===200)return ze(e,g,a,{idleTimeoutMs:r,onChunk:l});if(g.status!==206)return d();let m;try{m=zr(g.headers.get("content-range"))}catch(v){throw a.abort(),t.signal?.removeEventListener("abort",o),v}let k=m.total,C=Math.min(i,k)-1;if(m.start!==0||m.end!==C)throw a.abort(),t.signal?.removeEventListener("abort",o),Error(`Range response ${m.start}-${m.end} does not match 0-${C}/${k}`);let E=g.headers.get("content-length");if(E!==null&&Number(E)!==m.end-m.start+1)throw a.abort(),t.signal?.removeEventListener("abort",o),Error("Range response Content-Length does not match Content-Range");let A=g.headers.get("etag");if(!A||A.startsWith("W/"))return d();let R=Math.ceil(k/i),S=C+1,V=(()=>{let v=k-S;if(v<=0||R>=n)return i;let L=Math.ceil(v/n),x=65536;return Math.max(x,Math.min(i,Math.ceil(L/x)*x))})(),P=S>=k?0:Math.ceil((k-S)/V),Y=Math.max(1,Math.min(n,P||1,Math.floor(s/V)||1)),D=new Map,z=1,I,O=!1,U=(v)=>{if(I!==void 0||O)return;let L=v===1?S:S+(v-1)*V,x=Math.min(L+V,k)-1,F=x-L+1;if(h)b(v,{bytes:F,startMs:y(),headersMs:null,bodyDoneMs:null,yieldMs:null,consumerWaitMs:null,consumerWaitStartMs:null});let T=(async()=>{let G=await Ft(e,L,x,A,a,r);if(h&&h[v])h[v].headersMs=y();if(G.status===412)throw Error("ETag changed while downloading; range request rejected");if(G.status===200)throw Error("Server ignored the Range header on a subsequent request");if(G.status!==206)throw new ae(`Range request failed with ${G.status}`,G.status);let ne=zr(G.headers.get("content-range"));if(ne.start!==L||ne.end!==x)throw Error(`Range response ${ne.start}-${ne.end} does not match requested ${L}-${x}`);if(ne.total!==k)throw Error(`Range response total ${ne.total} does not match ${k}`);if(G.headers.get("etag")!==A)throw Error("ETag changed while downloading");let ye=G.headers.get("content-length");if(ye!==null&&Number(ye)!==F)throw Error("Range response Content-Length does not match Content-Range");let ce=await ze(e,G,a,{idleTimeoutMs:r}),we=new Uint8Array(F),Ce=0,Ae=(ke)=>{if(Ce+ke.byteLength>F)throw Error(`Range ${v} exceeded the expected ${F} bytes`);we.set(ke,Ce),Ce+=ke.byteLength};if(ce.first.byteLength>0)Ae(ce.first);for await(let ke of ce.rest)Ae(ke);if(Ce!==F)throw Error(`Range ${v} ended after ${Ce} of ${F} bytes`);if(v===P)ge("downloadNetworkLastByte");if(h&&h[v])h[v].bodyDoneMs=y();return we})();T.catch((G)=>{if(I===void 0)I=G;a.abort()}),D.set(v,T)},re=(v)=>{while(I===void 0&&!O&&z<=P&&D.size<v)U(z++)},j;try{if(j=await ze(e,g,a,{idleTimeoutMs:r,onChunk:l}),h&&h[0])h[0].firstChunkMs=y()}catch(v){throw a.abort(),t.signal?.removeEventListener("abort",o),I??v}let X=m.end-m.start+1;if(h&&h[0])h[0].bytes=X;if(j.first.byteLength>X)throw a.abort(),t.signal?.removeEventListener("abort",o),Error(`Initial range exceeded the expected ${X} bytes`);let N=process.env.FAST_CACHE_ADAPTIVE_DOWNLOAD!=="0",_=Y;re(_-1);let M=async function*(v,L,x){let F=0;for await(let T of v){if(F+=T.byteLength,F>L)throw Error(`${x} exceeded the expected ${L} bytes`);yield T}if(F!==L)throw Error(`${x} ended after ${F} of ${L} bytes`)},q={[Symbol.asyncIterator](){return async function*(){try{try{if(yield*M(j.rest,X-j.first.byteLength,"Initial range"),h&&h[0])h[0].bodyDoneMs=y(),h[0].yieldMs=y(),h[0].consumerWaitMs=0}catch(L){throw I??L}re(_);let v=performance.now();for(let L=1;L<=P;L++){let x=D.get(L);if(!x)throw I??Error("Range request was not started");let F=performance.now();if(h&&h[L])h[L].consumerWaitStartMs=y();let T;try{T=await x}catch(ye){throw I??ye}let G=performance.now()-F;if(h&&h[L])h[L].consumerWaitMs=Math.round(G*10)/10,h[L].yieldMs=y();let ne=F-v;if(N)_=Zd(_,Y,ne,G);D.delete(L),re(_),l(T),v=performance.now(),yield T}}finally{if(f("downloadWindowFinal",_),h)f("downloadRangeEvents",h),f("downloadRangeCount",h.length);if(O=!0,t.signal?.removeEventListener("abort",o),D.size)a.abort(),await Promise.allSettled(D.values()),D.clear()}}()}};return{status:206,contentLength:k,first:j.first,rest:q,bytesRead:()=>c,url:e,concurrency:Y}}import{spawn as rl}from"node:child_process";import{lstatSync as nl,statSync as il}from"node:fs";import*as Wr from"node:path";var Ea=`#!/usr/bin/env python3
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
`;var sl=8,al=4096,ol=117440512,cl=750,dl={PATH:"/usr/sbin:/usr/bin:/sbin:/bin",LC_ALL:"C"},ll=(e,t,r)=>rl(e,t,r);function ul(e){let t=e.trim();if(!/^\d+$/.test(t))return 0;let r=Number(t);return Number.isSafeInteger(r)&&r<=ol?r:0}function Sa(e,t={}){let r=t.env??process.env;if(r.FAST_CACHE_INODE_PREFETCH==="0"||r.GITHUB_ACTIONS!=="true"||r.RUNNER_ENVIRONMENT!=="github-hosted"||(t.platform??process.platform)!=="linux"||(t.arch??process.arch)!=="x64"||!(t.bun??typeof Bun<"u"))return;let n=new Set;for(let k of e){if(n.size>=sl)break;n.add(Wr.resolve(k))}if(n.size===0)return;let i,s,a,o,c,l="",d=0,u=!1,p=!1,h=t.rootDev,b=(k,C=!1)=>{if(p)return;if(p=!0,c!==void 0)clearTimeout(c);if(C){try{i?.kill("SIGTERM")}catch{}try{i?.unref?.()}catch{}i?.stdin?.destroy(),i?.stdout?.destroy()}a?.(k)},y=()=>{if(i)return;let k;try{k=(t.spawn??ll)("/usr/bin/sudo",["-n","--","/usr/bin/python3","-I","-S","-c",Ea],{cwd:"/",env:dl,shell:!1,stdio:["pipe","pipe","ignore"]})}catch{p=!0,s=Promise.resolve(0);return}i=k,s=new Promise((C)=>{a=C}),k.on("error",()=>b(0)),k.on("close",(C)=>b(C===0?ul(l):0)),k.stdin?.on("error",()=>b(0,!0)),k.stdin?.on("drain",()=>{u=!1}),k.stdout?.on("error",()=>b(0,!0)),k.stdout?.on("data",(C)=>{if(l.length<32)l+=String(C)})};return{created:(k)=>{if(o||p||u||d>=al)return;let C=k;if(!n.has(C)&&!n.has(Wr.dirname(C)))return;let E;try{E=nl(C),h??=il("/").dev}catch{return}if(E.isSymbolicLink()||!E.isDirectory())return;if(E.dev!==h||!Number.isSafeInteger(E.ino)||E.ino<=0)return;if(y(),!i?.stdin)return;try{u=!i.stdin.write(`${E.ino}
`),d++}catch{b(0,!0)}},stop:()=>{if(o)return o;if(!i||!s)return o=Promise.resolve(0);try{i.stdin?.end()}catch{b(0,!0)}if(!p)c=setTimeout(()=>b(0,!0),t.timeoutMs??cl);return o=s}}}function Zn(e){e.release?.()}function fl(e){if(!e||e.length===0)throw new Ee("Path Validation Error: At least one directory or file path is required")}function hl(e){if(e.length>512)throw new Ee(`Key Validation Error: ${e} cannot be larger than 512 characters.`);if(!/^[^,]*$/.test(e))throw new Ee(`Key Validation Error: ${e} cannot contain commas.`)}function Ca(e,t){let r=Hr.resolve(t),n=e.filter((i)=>!/[*?[]/.test(i));return En(n,r).filter((i)=>i!==r&&i!==Hr.parse(i).root)}function ml(e=process.env){let t=e.FAST_CACHE_PARALLEL_DECOMPRESS;if(!t)return 0;let r=Number(t);if(!Number.isFinite(r)||r<1)return 0;return Math.min(32,Math.floor(r))}function pl(e,t,r=process.env,n=process.platform){if(n!=="linux")return[];let i=r.FAST_CACHE_NOATIME;if(!(i==="1"||i===void 0&&fr(r,n)))return[];return Ca(e,t)}var gl=16777216,yl=67108864,wl=100;function bl(e){return e.bun&&e.platform==="linux"&&e.arch==="x64"&&e.concurrency===8&&e.contentLength!==void 0&&e.contentLength>=gl&&e.contentLength<=yl&&e.format==="zstd"&&e.framed&&e.connectMs<=wl}function kl(e,t){let r={connectStart:t,waitMs:0,lastByteAt:performance.now()};return{rest:{[Symbol.asyncIterator](){let i=e[Symbol.asyncIterator]();return{async next(){let s=performance.now();try{let a=await i.next();if(a.done)r.eofAt=performance.now(),Ne("downloadEof");else r.lastByteAt=performance.now();return a}finally{r.waitMs+=performance.now()-s}},async return(s){if(i.return)return i.return(s);return{value:void 0,done:!0}},async throw(s){if(i.throw)return i.throw(s);throw s}}}},timing:r}}function vl(e){let t=Or.byteLength,r=e.contentLength===void 0?void 0:e.contentLength-t;if(e.first.byteLength>=t)return{...e,first:e.first.subarray(t),contentLength:r};let n=t-e.first.byteLength,i={[Symbol.asyncIterator](){return async function*(){for await(let s of e.rest){if(n>0){if(s.byteLength<=n){n-=s.byteLength,Zn(s);continue}let a=s.release,o=s.subarray(n);if(a)o.release=a;n=0,yield o;continue}yield s}}()}};return{...e,first:new Uint8Array(0),rest:i,contentLength:r}}function jn(e){if(f("bodyWaitMs",e.waitMs),e.lastByteAt!==void 0)f("bodyLastMs",e.lastByteAt-e.connectStart);if(e.eofAt!==void 0)f("finishAfterBodyMs",performance.now()-e.eofAt)}async function El(e,t){let r=performance.now(),n=0,i=e.first.byteLength;if(e.first.byteLength>0){let o=performance.now();await t.write(e.first),n+=performance.now()-o,Zn(e.first)}for await(let o of e.rest){i+=o.byteLength;let c=performance.now();await t.write(o),n+=performance.now()-c,Zn(o)}if(e.contentLength!==void 0&&i!==e.contentLength)throw Error(`Incomplete download. Expected ${e.contentLength} bytes, got ${i}`);let a=performance.now()-r;return ue("decompressed",i),{downloadMs:a,extractMs:n}}async function Sl(e,t,r,n,i=!1){let s=pr(t,i);if(!s)return{...await El(e,r),decompressMs:0};let a=performance.now(),o=0,c=0,l=0,d=e.first.byteLength,u=(async()=>{for await(let h of s){l+=h.byteLength,ue("decompressed",h.byteLength);let b=performance.now();await r.write(h),c+=performance.now()-b}})();u.catch((h)=>s.destroy(h));try{let h=e.first;if(h.byteLength>0){let b=performance.now(),y=h.release;if(!(y?s.write(h,y):s.write(h)))await vt(s);o+=performance.now()-b}for await(let b of e.rest){n?.throwIfAborted(),d+=b.byteLength;let y=performance.now(),g=b.release;if(!(g?s.write(b,g):s.write(b)))await vt(s);o+=performance.now()-y}if(s.end(),await u,e.contentLength!==void 0&&d!==e.contentLength)throw Error(`Incomplete download. Expected ${e.contentLength} bytes, got ${d}`)}catch(h){throw s.destroy(h),await u.catch(()=>{return}),h}let p=performance.now()-a;return f("decompressedBytes",l),{downloadMs:p,extractMs:c,decompressMs:o}}function Xn(e){let t=e;if(t.name==="HttpError"&&typeof t.statusCode==="number"&&t.statusCode>=500)Ut(`Failed to restore: ${t.message}`);else ve(`Failed to restore: ${t.message??String(e)}`)}async function Aa(e,t,r=[],n={},i=!1){Ne("restoreCacheStart"),fl(e);let s=bt();if(!Ri(s)){de(`Cache restore skipped: the effective cache-mode '${s}' does not permit reads.`),fe(`Skipped restore for paths [${e.join(", ")}] with primary key '${t}'.`);return}let a=[t,...r];if(a.length>10)throw new Ee("Key Validation Error: Keys are limited to a maximum of 10.");for(let k of a)hl(k);let o=wt();fe(`Cache service version: ${o}`);let c=Pr(),l=o==="v2"?pa:ua,d;Ne("lookupStart"),he("restore.lookup");try{d=await l.getCacheEntry(t,r,e,c,i)}catch(k){let C=k.message??"";if(C.includes(Di)){Xn(new rn(C));return}Xn(k);return}finally{le("restore.lookup"),Ne("lookupEnd")}if(!d){fe(`Cache not found for version of keys: ${a.join(", ")}`);return}try{f("downloadHost",new URL(d.archiveLocation).hostname)}catch{}if(o==="v2")if(d.cacheKey!==t)de(`Cache hit for restore-key: ${d.cacheKey}`);else de(`Cache hit for: ${d.cacheKey}`);if(n.lookupOnly)return de("Lookup only - skipping download"),d.cacheKey;let u=Ct(),p=En(e,u),h=pl(e,u),b=16777216,y,g=new wn({destination:u,allowedRoots:p,noatimeRoots:h,onDirectoryCreated:(k)=>y?.created(k),onFirstFileStart:()=>ge("firstFileStart"),onFirstFileOpen:()=>ge("firstFileOpen"),concurrency:parseInt(process.env.FAST_CACHE_EXTRACT_CONCURRENCY??"64",10),maxBufferedBytes:parseInt(process.env.FAST_CACHE_MAX_BUFFERED_BYTES??String(134217728),10),onWarning:(k)=>fe(k)}),m;try{let k=performance.now();Ne("connectStart"),he("restore.connect");let C=parseInt(process.env.FAST_CACHE_SOCKET_TIMEOUT_MS??"30000",10),E=ba();m=E>1&&ka(d.archiveLocation)?await va(d.archiveLocation,{concurrency:E,idleTimeoutMs:C}):await rr(d.archiveLocation,{idleTimeoutMs:C}),le("restore.connect"),Ne("connectEnd");let R=performance.now()-k;f("downloadMode",m.concurrency!==void 0?"ranges":"single"),f("downloadConcurrency",m.concurrency??1);let S=pe()?kl(m.rest,k):void 0,V=S?{...m,rest:S.rest}:m;if(f("downloadBytes",m.contentLength??0),m.contentLength!==void 0)de(`Cache Size: ~${Math.round(m.contentLength/1048576)} MB (${m.contentLength} B)`);if(m.first.byteLength===0)throw Error("Downloaded cache archive is empty");if(process.env.FAST_CACHE_INODE_PREFETCH==="1"||m.contentLength===void 0||m.contentLength>=b)y=Sa(Ca(e,u));let Y=Hi(m.first),D=In(m.first),z=Gs(m.first),I=z&&!D?vl(V):V;if(z&&process.env.FAST_CACHE_FAST_TAR!=="0")g.setFastTar(!0);g.setArchiveBytes(m.contentLength);let O=D?ml():0,U=D&&typeof Bun>"u"&&O===0,re=!U&&O===0&&bl({bun:typeof Bun<"u",platform:process.platform,arch:process.arch,concurrency:m.concurrency,contentLength:m.contentLength,format:Y,framed:D,connectMs:R});if(f("pipelinedZstd",re),D&&O>0){Ne("extractStart"),he("restore.extract");let N=new Un(O);try{let _=await Vs(V.first,V.rest,g,N),M=await g.finish();if(S)jn(S.timing);return le("restore.extract",{meta:{format:Y,framed:!0,parallelDecompress:O}}),f("parallelDecompressConcurrency",O),f("parallelDecompressFrames",_.frames),f("parallelDecompressedBytes",_.decompressedBytes),f("entries",M.entries),f("files",M.files),f("directories",M.directories),f("symlinks",M.symlinks),f("hardlinks",M.hardlinks),f("peakExtractBuffer",M.maxBufferedBytes),f("inlineNativeFiles",M.inlineNativeFiles),f("noatimeRoots",M.noatimeRoots),de("Cache restored successfully"),d.cacheKey}finally{await N.close().catch(()=>{return})}}if(U){Ne("extractStart"),he("restore.extract"),await Ks(V.first,V.rest,g);let N=await g.finish();if(S)jn(S.timing);return le("restore.extract",{meta:{format:Y,framed:!0}}),f("entries",N.entries),f("files",N.files),f("directories",N.directories),f("symlinks",N.symlinks),f("hardlinks",N.hardlinks),f("peakExtractBuffer",N.maxBufferedBytes),f("inlineNativeFiles",N.inlineNativeFiles),f("noatimeRoots",N.noatimeRoots),de("Cache restored successfully"),d.cacheKey}Ne("extractStart"),he("restore.extract");let j=await Sl(I,Y,g,void 0,re),X=await g.finish();if(S)jn(S.timing);if(le("restore.extract",{meta:{format:Y,downloadMs:j.downloadMs,decompressMs:j.decompressMs,extractorMs:j.extractMs}}),f("entries",X.entries),f("files",X.files),f("directories",X.directories),f("symlinks",X.symlinks),f("hardlinks",X.hardlinks),f("peakExtractBuffer",X.maxBufferedBytes),D)f("inlineNativeFiles",X.inlineNativeFiles);if(f("noatimeRoots",X.noatimeRoots),f("openFileHandles",g.openFileHandles),g.openFileHandles>0)ve(`${g.openFileHandles} file handle(s) were left open`);return de("Cache restored successfully"),d.cacheKey}catch(k){await g.finish().catch(()=>{return}),Xn(k);return}finally{if(y){let k=await y.stop().catch(()=>0);if(f("inodePrefetchBytes",k),!k)fe("No inode table prefetch advice was issued")}}}$e();xe();Oe();me();Rr();xe();me();dt();import{spawn as Cl}from"node:child_process";import{once as Al}from"node:events";import{createReadStream as _l,createWriteStream as _a,mkdtempSync as xl,rmSync as xa,statSync as Ml}from"node:fs";import{availableParallelism as Ma,tmpdir as Ll}from"node:os";import*as ei from"node:path";import{Readable as Tl}from"node:stream";import{finished as Rl,pipeline as Nl}from"node:stream/promises";var rt=1048576,Qn=16*rt,Ol=128*rt;function La(e,t){if(e==="gzip")return null;let r=process.env.FAST_CACHE_STREAM_FRAME_BYTES;if(r!==void 0&&r!==""){let a=Number(r);if(!Number.isFinite(a)||a<=0)return null;return Math.max(4096,Math.floor(a))}let n=process.env.FAST_CACHE_STREAM_FRAME_MIB;if(n===void 0||n==="")return null;let i=n.trim().toLowerCase();if(i==="0"||i==="off"||i==="false")return null;if(i==="dynamic"){if(!t||t.entriesScanned===0||t.observedBytes===0)return null;if(!t.truncated){if(t.observedBytes<Qn)return null;let a=Math.max(Qn,Math.min(Ol,t.observedBytes/8));return Math.max(Qn,Math.round(a/rt)*rt)}if(t.largeFileFraction>=.25)return 16*rt;if(t.largeFileFraction<=.05)return 64*rt;return 32*rt}let s=Number(n);if(!Number.isFinite(s)||s<=0)return null;return Math.max(4096,Math.round(s*rt))}function Ta(){let e=Number(process.env.FAST_CACHE_STREAM_FRAME_CONCURRENCY);if(Number.isFinite(e)&&e>0)return Math.min(8,Math.floor(e));let t=typeof Ma==="function"?Ma():1;return Math.max(1,Math.min(4,t-1))}async function Fl(e,t,r,n){let i=on(r,{threads:n});if(i){let a=Cl("zstd",i,{stdio:["pipe","pipe","pipe"]}),o=_a(t,{highWaterMark:1048576});a.stdout.pipe(o);let c=[];a.stderr.on("data",(u)=>c.push(u)),a.stdin.on("error",()=>{return}),o.on("error",()=>{return});let l=new Promise((u,p)=>{a.on("error",p),a.on("exit",(h)=>{if(h===0)u();else p(Error(`stream frame zstd exited ${h??"signal"}: ${Buffer.concat(c).toString("utf8").slice(-500)}`))})}),d;try{for(let u of e)if(!a.stdin.write(u))await Al(a.stdin,"drain");a.stdin.end()}catch(u){d=u,a.stdin.destroy(u)}try{await l,await Rl(o)}catch(u){throw o.destroy(),u}if(d)throw d;return}let s=mr(r,{threads:n});await Nl(Tl.from(e,{objectMode:!1}),s,_a(t,{highWaterMark:1048576}))}async function*Ra(e,t,r,n){let i=Math.max(1,Math.floor(n)),s=Math.max(i+2,4),a=xl(ei.join(Ll(),"fast-cache-streamframes-")),o=[],c=[],l=0,d=0,u=0,p=!1,h=!1,b,y,g,m,k=()=>{let z=y;y=void 0,z?.()},C=()=>{if(l<i)return Promise.resolve();return new Promise((z)=>{g=z})},E=()=>{l--;let z=g;g=void 0,z?.()},A=()=>{if(o.length<s)return Promise.resolve();return new Promise((z)=>{m=z})},R=()=>{if(o.length<s){let z=m;m=void 0,z?.()}},S=(z,I)=>{let O=u++,U=ei.join(a,`${O}.zst`);if(l++,l>d)d=l;let re=process.env.FAST_CACHE_STREAM_FRAME_ZSTD_THREADS??"1",j=(async()=>{try{await Fl(z,U,t,re);let X=Ml(U).size;if(X<=0)throw Error(`stream frame ${O} compressed to zero bytes`);return{index:O,file:U,bytes:X,uncompressedBytes:I}}finally{E()}})();j.catch(()=>{return}),c.push(j),o.push({index:O,promise:j}),k()},V=(async()=>{try{let z=[],I=0;for await(let O of e){if(p)break;if(O.byteLength===0)continue;let U=0;while(U<O.byteLength){if(p)break;if(I===0&&l>=i)await C();if(p)break;let re=Math.min(O.byteLength-U,r-I);if(z.push(O.subarray(U,U+re)),I+=re,U+=re,I>=r){if(o.length>=s)await A();if(p)break;let j=z,X=I;z=[],I=0,ue("archive.uncompressed",X),S(j,X)}}}if(!p&&I>0){if(o.length>=s)await A();if(!p){let O=z,U=I;z=[],I=0,ue("archive.uncompressed",U),S(O,U)}}}catch(z){b=z}finally{h=!0,k()}})(),P=0,Y=0,D=0;try{yield De({t:"FCA",v:1});while(!0){if(o.length>0){let z=o.shift();R();let I=await z.promise;if(process.env.TRACE_STREAM_FRAMES)console.error("consumer job",z.index,I.bytes);P++,Y+=I.bytes,D+=I.uncompressedBytes,yield De({t:"f",k:"chunk",n:I.bytes});let O=_l(I.file);for await(let U of O)yield U;xa(I.file,{force:!0});continue}if(h){if(b)throw b;break}await new Promise((z)=>{y=z})}yield De({t:"end"})}finally{p=!0;let z=g;g=void 0,z?.();let I=m;if(m=void 0,I?.(),k(),await V.catch(()=>{return}),await Promise.allSettled(c),xa(a,{recursive:!0,force:!0}),f("streamFrames",P),f("streamFrameTargetBytes",r),f("streamFrameConcurrencyLimit",i),f("streamFrameConcurrencyMax",d),f("streamFrameSpoolBytes",Y),f("streamFrameUncompressedBytes",D),P>0)f("framedArchive",!0)}}me();import{closeSync as Pl,constants as Oa,lstatSync as Bl,openSync as Il,readdirSync as Dl,readSync as Ul}from"node:fs";import*as Fa from"node:path";import{constants as zl,zstdCompressSync as Wl}from"node:zlib";var Hl=1048576,$l=8388608,Gl=Oa.O_NOFOLLOW??0;function $r(e,t){let r=process.env[e];if(r===void 0)return t;let n=Number(r);return Number.isFinite(n)&&n>0?n:t}function Gr(e,t={}){return{enabled:!1,level:3,threads:"default",skipped:e,entriesScanned:0,observedBytes:0,largeFileFraction:0,sampledFiles:0,sampleBytes:0,ratioL1:1,ratioL3:1,compressMsL1:0,compressMsL3:0,predictedMsL1:0,predictedMsL3:0,scanMs:0,readMs:0,compressMs:0,totalMs:0,truncated:!1,...t}}function Na(e,t){if(e.length===0)return{bytes:0,ms:0};let r=e.length===1?e[0]:Buffer.concat(e),n=performance.now();return{bytes:Wl(r,{params:{[zl.ZSTD_c_compressionLevel]:t}}).byteLength,ms:performance.now()-n}}function Pa(e){if(process.env.FAST_CACHE_ADAPTIVE_COMPRESSION==="0")return Gr("disabled");if(e.length===0)return Gr("no-roots");let t=Math.floor($r("FAST_CACHE_ADAPTIVE_SCAN_LIMIT",1024)),r=Math.max(1,Math.floor($r("FAST_CACHE_ADAPTIVE_SAMPLE_FILES",8))),n=Math.max(4096,Math.floor($r("FAST_CACHE_ADAPTIVE_SAMPLE_BYTES",131072))),i=$r("FAST_CACHE_ADAPTIVE_UPLOAD_MBPS",60),s=performance.now(),a=performance.now(),o=[],c=[...e].reverse(),l=0,d=0,u=0,p=!1;while(c.length>0&&l<t){let v=c.pop(),L;try{L=Dl(v)}catch{continue}for(let x of L){if(l>=t){p=!0;break}let F=Fa.join(v,x),T;try{T=Bl(F)}catch{continue}if(l++,T.isDirectory())c.push(F);else if(T.isFile()){if(o.push({path:F,size:T.size}),d+=T.size,T.size>=Hl)u+=T.size}}}if(c.length>0)p=!0;let h=performance.now()-a;if(o.length===0||d<$l)return Gr("small-or-empty",{entriesScanned:l,observedBytes:d,largeFileFraction:d?u/d:0,scanMs:h,totalMs:performance.now()-s,truncated:p});o.sort((v,L)=>L.size-v.size);let b=[];if(o.length<=r)b.push(...o);else{let v=Math.max(1,Math.ceil(r/2));for(let T=0;T<v;T++)b.push(o[T]);let L=r-b.length,x=v,F=o.length-x;for(let T=0;T<L&&F>0;T++){let G=x+Math.min(F-1,Math.floor((T+.5)*F/L));b.push(o[G])}}let y=performance.now(),g=[],m=0;for(let v of b){if(v.size<=0)continue;let L=[],x=v.size<=n?[0]:v.size<=n*3?[0,Math.max(0,v.size-n)]:[0,Math.floor(v.size/2-n/2),Math.max(0,v.size-n)],F=new Set,T=-1;try{T=Il(v.path,Oa.O_RDONLY|Gl);for(let G of x){if(F.has(G)||G<0||G>=v.size)continue;F.add(G);let ne=Math.min(n,v.size-G);if(ne<=0)continue;let ye=Buffer.allocUnsafe(ne),ce=0;try{while(ce<ne){let we=Ul(T,ye,ce,ne-ce,G+ce);if(we<=0)break;ce+=we}}catch{continue}if(ce>0)L.push(ce===ye.length?ye:ye.subarray(0,ce)),m+=ce}}catch{}finally{if(T>=0)Pl(T)}if(L.length>0)g.push({size:v.size,chunks:L,bytes:L.reduce((G,ne)=>G+ne.byteLength,0)})}let k=performance.now()-y;if(m===0||g.length===0)return Gr("no-samples",{entriesScanned:l,observedBytes:d,largeFileFraction:d?u/d:0,scanMs:h,readMs:k,totalMs:performance.now()-s,truncated:p});let C=performance.now(),E=0,A=0,R=0,S=0,V=0,P=0,Y=0;for(let v of g){let L=Na(v.chunks,1),x=Na(v.chunks,3);P+=L.ms,Y+=x.ms,E+=L.bytes,A+=x.bytes;let F=Math.max(1,v.size);R+=L.bytes/v.bytes*F,S+=x.bytes/v.bytes*F,V+=F}let D=performance.now()-C,z=R/V,I=S/V,O=m/Math.max(P,.05),U=m/Math.max(Y,.05),re=i*1024*1024/1e3,j=Math.max(d/O,d*z/re),X=Math.max(d/U,d*I/re),N=d?u/d:0,_=N>=.7;return{enabled:!0,level:I>=.95?1:3,threads:_?"all":"default",entriesScanned:l,observedBytes:d,largeFileFraction:N,sampledFiles:g.length,sampleBytes:m,ratioL1:z,ratioL3:I,compressMsL1:P,compressMsL3:Y,predictedMsL1:j,predictedMsL3:X,scanMs:h,readMs:k,compressMs:D,totalMs:performance.now()-s,truncated:p}}function ti(e,t){if(!pe())return;if(!e){f("adaptiveCompression","disabled");return}if(f("adaptiveCompression",e.enabled?"sampled":e.skipped??"skipped"),f("adaptiveSamplingMs",e.totalMs),f("adaptiveScanMs",e.scanMs),f("adaptiveReadMs",e.readMs),f("adaptiveCompressMs",e.compressMs),f("adaptiveEntriesScanned",e.entriesScanned),f("adaptiveTruncated",e.truncated),f("adaptiveObservedBytes",e.observedBytes),f("adaptiveLargeFileFraction",e.largeFileFraction),f("adaptiveSampledFiles",e.sampledFiles),f("adaptiveSampleBytes",e.sampleBytes),e.enabled)f("adaptiveRatioL1",e.ratioL1),f("adaptiveRatioL3",e.ratioL3),f("adaptiveCompressMsL1",e.compressMsL1),f("adaptiveCompressMsL3",e.compressMsL3),f("adaptivePredictedMsL1",e.predictedMsL1),f("adaptivePredictedMsL3",e.predictedMsL3),f("adaptiveChosenLevel",e.level),f("adaptiveChosenThreads",e.threads);if(t)f("adaptiveCompressionMethod",t)}dt();var Ke=1048576;function Yl(e){if(!e||e.length===0)throw new Ee("Path Validation Error: At least one directory or file path is required")}function Kl(e){if(e.length>512)throw new Ee(`Key Validation Error: ${e} cannot be larger than 512 characters.`);if(!/^[^,]*$/.test(e))throw new Ee(`Key Validation Error: ${e} cannot contain commas.`)}function Vl(e){let t=Number(process.env.CACHE_UPLOAD_CHUNK_SIZE),r=e;if(Number.isFinite(t)&&t>0)r=Math.min(128*Ke,t*Ke);return Math.max(1,r??32*Ke)}function Ba(){let e=Number(process.env.CACHE_UPLOAD_CONCURRENCY);if(Number.isFinite(e)&&e>0)return Math.min(64,Math.floor(e));return 8}async function Da(e,t,r={},n=!1){try{return await ql(e,t,r,n)}finally{ra()}}async function ql(e,t,r,n){he("save.setup"),Yl(e),Kl(t);let i=bt();if(!Ni(i))return de(`Cache save skipped: the effective cache-mode '${i}' does not permit writes.`),fe(`Skipped save for paths [${e.join(", ")}] with key '${t}'.`),-1;let s=wt();fe(`Cache service version: ${s}`);let a=Pr(),o=Ct();le("save.setup"),he("save.resolve");let c=await ys(e,o);if(le("save.resolve"),fe("Cache Paths:"),fe(JSON.stringify(c.names)),c.roots.length===0)throw Error("Path Validation Error: Path(s) specified in the action for caching do(es) not exist, hence no cache is being saved.");let l=performance.now(),d=-1,u={entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0};if(s==="v2"){let p=parseInt(process.env.FAST_CACHE_UPLOAD_BLOCK_SIZE??String(4*Ke),10),h=Math.max(4*Ke,Number.isFinite(p)?p:4*Ke),b=!1;try{b=zs(c.roots,Math.floor(h*.9))}catch{b=!1}if(f("uploadPreconnectEligible",b),b||process.env.FAST_CACHE_PRECONNECT_ALL==="1")ea();he("save.reserve");let y=ga(t,e,a,n),g=y.then((C)=>(le("save.reserve"),new Yn(C.uploadUrl,{blockSize:h,concurrency:Ba(),startedAt:l}))),m=await Ia(c.roots,o,a,g,(C)=>{u=C}),k=await y;he("save.finalize"),d=await ya(t,k.version,m.size),le("save.finalize"),de(`Cache Size: ~${Math.round(m.size/Ke)} MB (${m.size} B)`)}else{he("save.reserve");let p=await fa(t,e,a,n);le("save.reserve");let h=new Kn(ma(p.cacheId),{token:Xe(),uploadChunkSize:Vl(r.uploadChunkSize),concurrency:Ba()}),b=await Ia(c.roots,o,a,h,(y)=>{u=y});he("save.commit"),await ha(p.cacheId,b.size),le("save.commit"),de(`Cache Size: ~${Math.round(b.size/Ke)} MB (${b.size} B)`),de("Cache saved successfully"),d=p.cacheId}return f("cacheId",d),f("compression",a),f("tarEntries",u.entries),f("tarFiles",u.files),f("tarSymlinks",u.symlinks),f("tarHardlinks",u.hardlinks),f("saveWallMs",performance.now()-l),d}async function Ia(e,t,r,n,i){let s={workspace:t,roots:e,onEntry:Zr()?(()=>{let b=0;return()=>{if(++b%1e4===0)fe(`Packing ${b} entries so far`)}})():void 0,onFileBytes:(b)=>ue("archive.read",b),onStats:i},a=null;if(r==="gzip")sn(null),ti(null,r);else he("save.adaptiveSample"),a=Pa(e),le("save.adaptiveSample"),ti(a,r),sn(a);let o;if(n instanceof Promise)n.catch(()=>{return});let c=r==="gzip"?null:La(r,a),l=null,d;if(c!==null)d=Ra(Bn(s,null),r,c,Ta());else l=r==="gzip"?null:Qt(s),d=Ys(s,r,l);let u=d??Yi(Bn(s,l),r,(b)=>ue("archive.uncompressed",b)),p=d||r==="gzip"?u:async function*(){let b=u[Symbol.asyncIterator](),y=!1;try{let g=await b.next();if(y=g.done===!0,yield Or,!g.done){yield g.value;for(;;){let m=await b.next();if(m.done){y=!0;break}yield m.value}}}finally{if(!y)await b.return?.().catch(()=>{return})}}();he("save.upload");let h=0;try{for await(let b of p){if(o??=await n,h+=b.byteLength,h>Fi)throw Error(`Cache size of ~${Math.round(h/Ke)} MB (${h} B) is over the 10GB limit, not saving cache.`);await o.write(b,{owned:!0})}return await(o??await n).finish()}finally{if(le("save.upload",{bytes:h}),h>0)f("uploadedBytes",h)}}Oe();var Wa="path",Ha="key",Jl="restore-keys",jl="upload-chunk-size",$a="enableCrossOsArchive",Xl="fail-on-cache-miss",Zl="lookup-only",Ua="cache-hit",Ql="cache-primary-key",eu="cache-matched-key",ni="CACHE_KEY",ii="CACHE_RESULT",tu="GITHUB_REF";class Kr{saveState(e,t){Ei(e,t)}getState(e){return Si(e)}}class Vr{saveState(e,t){if(e===ni)It(Ql,t);else if(e===ii&&t)It(eu,t)}getState(){return""}}function ri(e,t){let r=[];for(let n of gt(e,t).split(`
`)){let i=n.startsWith("!")?"!"+n.slice(1).trim():n.trim();if(i)r.push(i)}return r}function Yr(e){return gt(e).toLowerCase()==="true"}function Ga(e,t){return t.localeCompare(e,void 0,{sensitivity:"accent"})===0}function Ya(){if(process.env[tu])return!0;return ve("Caching requires a branch or tag ref."),!1}function ru(e){let r=e?.message??String(e);if(e instanceof Ze)ve(`Failed to save cache: ${r}`);else if(e instanceof Se)de(`Cache save was not reserved: ${r}`);else if(e instanceof Wt)ve(`Failed to finalize cache: ${r}`);else if(e instanceof ae&&(e.statusCode??0)>=500)Ut(`Failed to save cache: ${r}`);else ve(`Failed to save cache: ${r}`)}var za=(e)=>{ve(`Uncaught exception during cache save: ${e?.message??String(e)}`)};function nu(){if(!process.listeners("uncaughtException").includes(za))process.on("uncaughtException",za)}async function si(e,t=!1,r={}){try{return await iu(e,r)}catch(n){if(cr(n instanceof Error?n:String(n)),t)process.exit(1)}}async function iu(e,t){let r=t.isCacheFeatureAvailable??tn,n=t.restoreCache??Aa;if(!await r()){ve("Cache service is not available. Skipping restore."),It(Ua,"false");return}if(!Ya())return;let i=gt(Ha,{required:!0});e.saveState(ni,i);let s=ri(Wa,{required:!0}),a=ri(Jl),o=Yr(Zl),c=Yr(Xl),l=Yr($a),d=await n(s,i,a,{lookupOnly:o},l);if(!d){if(c)throw Error(`No cache entry was found for key: ${i}`);else de(`Cache not found for key: ${i}`);return}e.saveState(ii,d);let u=Ga(i,d);return It(Ua,u?"true":"false"),de(u?`Cache hit for: ${d}`:`Cache hit for restore-key: ${d}`),d}async function ai(e,t={}){nu();try{return await su(e,t)}catch(r){return ru(r),-1}}async function su(e,t){let r=t.isCacheFeatureAvailable??tn,n=t.saveCache??Da;if(he("save.lifecycle"),!await r()){le("save.lifecycle"),ve("Cache service is not available. Skipping save.");return}if(!Ya()){le("save.lifecycle");return}let i=e.getState(ni)||gt(Ha);if(!i){le("save.lifecycle"),de("No cache key was found. Skipping save.");return}let s=e.getState(ii);if(s&&Ga(i,s)){le("save.lifecycle"),de(`Cache hit occurred on the primary key ${i}. Not saving cache.`);return}let a=ri(Wa,{required:!0}),o=Yr($a),c=vi(jl);le("save.lifecycle");let l=await n(a,i,{uploadChunkSize:c},o);if(l!==-1)de(`Cache saved successfully (id ${l}).`);return l}async function Ka(e){_i();try{switch(e){case"restore":await si(new Kr,!1);break;case"restore-only":await si(new Vr,!1);break;case"save":await ai(new Kr);break;case"save-only":await ai(new Vr);break;default:cr(`Unknown cache action mode: ${e}`)}}finally{xi()}return Ci()?1:0}function Va(e=process.argv){let t=e[2]??process.env.FAST_CACHE_MODE??"restore";if(t==="restore"||t==="save"||t==="restore-only"||t==="save-only")return t;throw Error(`Unknown cache action mode: ${t}`)}var cu=process.env.FAST_CACHE_STARTUP_TRACE==="1",oi=(e)=>{if(cu)process.stderr.write(`[startup] cli ${e} t=${process.uptime().toFixed(3)}s
`)};oi("entry");async function du(){let e=process.argv.indexOf("--write-fragment");if(e>=0){let n=process.argv[e+1],i=process.argv[e+2],s=process.argv.slice(e+3);await Promise.resolve().then(() => Ja());await qa(n,i,s);return}let t=process.argv[1];process.env.FAST_CACHE_FRAGMENT_SCRIPT=t&&/\.[cm]?[jt]s$/.test(t)?t:"",process.env.FAST_CACHE_FRAGMENT_READY="1",oi("before runMain");let r=await Ka(Va());oi("after runMain"),process.exit(r)}du().catch((e)=>{console.error(e),process.exit(1)});
