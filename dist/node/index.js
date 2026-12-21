var Ye=(e,t,r)=>()=>{if(e)try{t=e(e=0)}catch(n){r=[n]}if(r)throw r[0];return t};import{appendFileSync as Oi}from"node:fs";import{randomUUID as yo}from"node:crypto";function wo(e){return`INPUT_${e.replace(/ /g,"_").toUpperCase()}`}function Dt(e){return e.replace(/%/g,"%25").replace(/\r/g,"%0D").replace(/\n/g,"%0A")}function Pi(e){return Dt(e).replace(/:/g,"%3A").replace(/,/g,"%2C")}function Bi(e,t,r){if(!e)return!1;if(r.includes(`
`)||r.includes("\r")){let n=`ghadelimiter_${yo()}`;Oi(e,`${t}<<${n}
${r}
${n}
`,"utf8")}else Oi(e,`${t}=${r}
`,"utf8");return!0}function It(e,t){let r=process.env[wo(e)]??"";if(t?.trimWhitespace!==!1)r=r.trim();if(t?.required&&!r)throw Error(`Input required and not supplied: ${e}`);return r}function Di(e){let t=parseInt(It(e),10);return isNaN(t)||t<0?void 0:t}function cr(e,t){if(!Bi(process.env.GITHUB_OUTPUT,e,t))process.stdout.write(`::set-output name=${Pi(e)}::${Dt(t)}
`)}function Ii(e,t){if(!Bi(process.env.GITHUB_STATE,e,t))process.stdout.write(`::save-state name=${Pi(e)}::${Dt(t)}
`)}function Ui(e){return process.env[`STATE_${e}`]??""}function dr(e){if(e)process.stdout.write(`::add-mask::${Dt(e)}
`)}function kn(){return process.env.RUNNER_DEBUG==="1"}function ge(e){process.stdout.write(`${e}
`)}function Ee(e){if(kn())process.stdout.write(`${e}
`)}function De(e){process.stdout.write(`::warning::${Dt(e)}
`)}function lr(e){process.stdout.write(`::error::${Dt(e)}
`)}function Rr(e){Fi=!0,lr(e instanceof Error?e.message:e)}function Wi(){return Fi}var Fi=!1;var it=()=>{};import{appendFileSync as bo}from"node:fs";function Or(){try{return process.memoryUsage.rss()}catch{return 0}}function xe(){return st}function Hi(){if(!st)return;vn=performance.now(),zi=process.cpuUsage(),St=Or(),Nr.clear(),En.length=0;for(let e of Object.keys(At))delete At[e];ur??=setInterval(()=>{let e=Or();if(e>St)St=e},50),ur.unref?.()}function Ce(e){if(!st)return;Nr.set(e,performance.now())}function ye(e,t){if(!st)return;let r=Nr.get(e);if(r===void 0)return;Nr.delete(e);let n=performance.now();if(En.push({name:e,startMs:r,endMs:n,bytes:t?.bytes,meta:t?.meta}),t?.bytes!==void 0)At[e]=(At[e]??0)+t.bytes;if(t?.meta)Object.assign(Ut,t.meta)}function pe(e,t){if(st)At[e]=(At[e]??0)+t}function h(e,t){if(st)Ut[e]=t}function Ke(e){if(st)Ut[`mark.${e}Ms`]=Math.round((performance.now()-vn)*10)/10}function Se(e){if(st&&Ut[`mark.${e}Ms`]===void 0)Ke(e)}function $i(){if(!st)return;let e=Or();if(e>St)St=e;let t=process.cpuUsage(zi),r=performance.now()-vn;try{let a=process.memoryUsage();Ut.memoryEnd={heapUsed:a.heapUsed,heapTotal:a.heapTotal,external:a.external,arrayBuffers:a.arrayBuffers,rss:a.rss}}catch{}let n={};for(let a of En){let o=(a.endMs??performance.now())-a.startMs;n[a.name]=(n[a.name]??0)+o}let i={wallMs:r,cpuUserMs:t.user/1e3,cpuSystemMs:t.system/1e3,peakRssBytes:St,spans:n,bytes:{...At},meta:{...Ut}};if(ur)clearInterval(ur),ur=void 0;let s=process.env.FAST_CACHE_METRICS_FILE;if(s)bo(s,`${JSON.stringify(i)}
`,"utf8");Ee(`[metrics] wall=${r.toFixed(1)}ms cpu=${(i.cpuUserMs+i.cpuSystemMs).toFixed(1)}ms rss=${Math.round(St/1048576)}MiB`);for(let[a,o]of Object.entries(n).sort((c,l)=>l[1]-c[1]))Ee(`[metrics] ${a}=${o.toFixed(1)}ms`);return i}var st,En,At,Ut,Nr,vn,zi,St,ur;var Me=Ye(()=>{it();st=!!process.env.FAST_CACHE_METRICS_FILE||process.env.FAST_CACHE_METRICS==="1"||process.env.RUNNER_DEBUG==="1",En=[],At={},Ut={},Nr=new Map,vn=performance.now(),zi=process.cpuUsage(),St=Or()});var Ji="1.0",ji=10737418240,Xi="github.actions.results.api.v1.CacheService",Ht="@actions/cache-6.2.0",Zi=2,Qi=5e3,es="cache read denied:",ts="cache write denied:";var ze=()=>{};var Ie,Ue,mt,An,fr,ue,Q;var Je=Ye(()=>{Ie=class Ie extends Error{name="ValidationError"};Ue=class Ue extends Error{name="ReserveCacheError"};mt=class mt extends Ue{name="CacheWriteDeniedError"};An=class An extends Error{name="CacheReadDeniedError"};fr=class fr extends Error{name="FinalizeCacheError"};ue=class ue extends Error{name="HttpError";statusCode;constructor(e,t){super(e),this.statusCode=t}};Q=class Q extends Error{name="ArchiveError"}});import{constants as Br,createGunzip as Eo,createGzip as vo,createZstdCompress as rs,createZstdDecompress as So,zstdCompressSync as Ao}from"node:zlib";import{Transform as Co}from"node:stream";import{spawn as _o,spawnSync as xo}from"node:child_process";import{availableParallelism as ns,cpus as Mo}from"node:os";function is(e){if(e.length>=4){if(e[0]===40&&e[1]===181&&e[2]===47&&e[3]===253)return"zstd";if(e[0]>=80&&e[0]<=95&&e[1]===42&&e[2]===77&&e[3]===24)return"zstd";if(e[0]===31&&e[1]===139)return"gzip"}return"tar"}function Ir(e,t=!1){switch(e){case"zstd":{let r={chunkSize:524288,readableHighWaterMark:524288,writableHighWaterMark:4194304,params:{[Br.ZSTD_d_windowLogMax]:29}};return So(r)}case"gzip":return Eo();case"tar":return}}function ss(e,t){if(e==="gzip")return vo({level:No(t)});let r=process.env.FAST_CACHE_ZSTD_WORKERS,n=r!==void 0?Math.max(0,parseInt(r,10)||0):0,i=process.env.FAST_CACHE_ZSTD_JOB_SIZE,s=i!==void 0?Math.max(0,parseInt(i,10)||0):0,a={level:t??3};if(n>0){let o={[Br.ZSTD_c_nbWorkers]:n};if(s>0)o[Br.ZSTD_c_jobSize]=s;a.params=o}try{return rs(a)}catch{return rs({level:t??3})}}function Lo(){if(process.env.FAST_CACHE_ZSTD_PROCESS==="0")return!1;if(typeof Bun<"u"&&typeof Bun.which==="function")return Bun.which("zstd")!==null;try{return xo("zstd",["--version"],{stdio:"ignore",timeout:5e3}).status===0}catch{return!1}}function _n(e){Cn=e&&e.enabled?e:null}function xn(){let e=process.env.FAST_CACHE_ZSTD_LEVEL;if(e!==void 0){let t=parseInt(e,10);if(Number.isFinite(t))return Math.max(1,Math.min(22,t))}return Cn?.level??3}function To(){let e=typeof ns==="function"?ns():Mo().length;if(process.platform==="darwin")return"0";return e>=3?String(e-1):"0"}function Ro(){let e=process.env.FAST_CACHE_ZSTD_LONG;if(e===void 0||e==="")return[];let t=Number(e);if(!Number.isFinite(t)||t<=0||t>31)return[];return[`--long=${Math.floor(t)}`]}function Mn(e,t={}){if(e==="gzip"||!Lo())return null;let r=t.level??xn(),n=t.threads??process.env.FAST_CACHE_ZSTD_THREADS;if(n===void 0)n=Cn?.threads==="all"?"0":To();return["-q",`-${r}`,`-T${n}`,...Ro()]}function Dr(e,t={}){let r=Mn(e,t);if(r)return new as(r);let n=t.level??xn();return ss(e,e==="gzip"?void 0:n)}function No(e){if(e===void 0)return 6;return Math.max(0,Math.min(9,e))}function $t(e){return new Promise((t,r)=>{let n=!1,i=()=>{e.off("drain",a),e.off("error",o)},s=(c)=>{if(n)return;if(n=!0,i(),c)r(c);else t()},a=()=>s(),o=(c)=>s(c);if(e.once("drain",a),e.once("error",o),!e.writableNeedDrain){s();return}queueMicrotask(()=>{if(!e.writableNeedDrain)s()})})}async function*os(e,t,r){if(t==="gzip"){yield*Ct(e,t,r,Dr);return}let n=e[Symbol.asyncIterator](),i=[],s=0,a=!1,o=!1;try{while(s<Oo){let l=await n.next();if(l.done){a=!0;break}i.push(l.value),s+=l.value.byteLength}if(a){o=!0;let l=Buffer.concat(i);i.length=0;let d=Ao(l,{params:{[Br.ZSTD_c_compressionLevel]:xn()}});if(r?.(l.byteLength),d.byteLength>0)yield d;return}async function*c(){for(let l=0;l<i.length;l++)yield i[l];i.length=0;for(;;){let l=await n.next();if(l.done){o=!0;return}yield l.value}}yield*Ct(c(),t,r,Dr)}finally{if(!o)await n.return?.().catch(()=>{return})}}async function*Ct(e,t,r,n=ss){let i=n(t),s=67108864,a=[],o=0,c=!1,l,d,u=!1,g=!1,b;i.on("data",(m)=>{if(a.push(m),o+=m.byteLength,o>=67108864)c=!0;d?.()}),i.on("error",(m)=>{b=m,u=!0,c=!1,l?.(),l=void 0,d?.()}),i.on("end",()=>{if(!g&&!b)b=Error("compression stream ended before the input was fully written");u=!0,c=!1,l?.(),l=void 0,d?.()});let w=0,k=0,y=(async()=>{try{let m=e[Symbol.asyncIterator]();while(!0){let E=performance.now(),S=await m.next();if(w+=performance.now()-E,S.done)break;let v=S.value;r?.(v.byteLength);while(c)await new Promise((A)=>{l=A});let T=performance.now();if(!i.write(v))await $t(i);k+=performance.now()-T}g=!0,i.end(),h("compressSourceWaitMs",w),h("compressWriteMs",k)}catch(m){i.destroy(m)}})();try{while(!0){while(a.length){let m=a.shift();if(o-=m.byteLength,c&&o<=33554432){c=!1;let E=l;l=void 0,E?.()}yield m}if(u)break;await new Promise((m)=>{d=m})}if(await y,b)throw b}finally{if(c=!1,l?.(),l=void 0,!u)i.destroy();await y.catch(()=>{return})}}var as,Cn=null,Oo=3145728;var _t=Ye(()=>{ze();Me();as=class as extends Co{child;constructor(e){super(),this.child=_o("zstd",e,{stdio:["pipe","pipe","ignore"]}),this.child.stdout.on("data",(t)=>{if(!this.push(t))this.child.stdout.pause()}),this.child.on("error",(t)=>this.destroy(t)),this.child.stdin.on("error",(t)=>this.destroy(t))}_read(){this.child.stdout?.resume()}_transform(e,t,r){if(this.child.stdin.write(e))r();else this.child.stdin.once("drain",()=>r())}_flush(e){this.child.stdin.end(),this.child.stdout.once("end",()=>e())}_destroy(e,t){try{this.child.kill("SIGTERM")}catch{}t(e)}}});function mr(e,t,r){if(e[t]===0)return"";let n=t,i=t+r;while(n<i&&e[n]!==0)n++;return e.toString("utf8",t,n)}function He(e,t,r){if(e[t]&128){let a=(e[t]&64)!==0?-1:0;for(let o=t;o<t+r;o++){let c=o===t?e[o]&127:e[o];a=a*256+c}return a}let n=t+r;while(t<n&&(e[t]===0||e[t]===32))t++;while(n>t&&(e[n-1]===0||e[n-1]===32))n--;let i=0;for(let s=t;s<n;s++){let a=e[s]-48;if(a<0||a>7){let o=parseInt(e.toString("ascii",t,n),8);return Number.isNaN(o)?0:o}i=i*8+a}return i}function cs(e,t=0,r=!0){if(e.length<J)throw new Q("Tar header is shorter than 512 bytes");if(r){let c=He(e,148,8),l=0,d=0;for(let u=0;u<J;u++){let g=u>=148&&u<156?32:e[u];l+=g,d+=g>127?g-256:g}if(c!==l&&c!==d)throw new Q(`Tar header checksum mismatch at offset ${t}: expected ${c}, got ${l}`)}let n=mr(e,0,100),i=mr(e,345,155),s=i?`${i}/${n}`:n,a=String.fromCharCode(e[156]||48),o;switch(a){case"0":case"\x00":case"7":o="file";break;case"1":o="hardlink";break;case"2":o="symlink";break;case"3":o="char";break;case"4":o="block";break;case"5":o="dir";break;case"6":o="fifo";break;case"S":o="file";break;case"x":o="pax";break;case"g":o="globalPax";break;case"L":o="longname";break;case"K":o="longlink";break;default:throw new Q(`Unsupported tar type flag '${a}' for entry ${s}`)}return{entry:{name:s,mode:He(e,100,8)&4095,uid:He(e,108,8),gid:He(e,116,8),size:He(e,124,12),mtime:He(e,136,12),type:o,linkname:mr(e,157,100),uname:mr(e,265,32),gname:mr(e,297,32),devmajor:He(e,329,8),devminor:He(e,337,8),sparse:a==="S"},headerOffset:t}}function Ln(e){if(e.length<J)return!1;for(let t=0;t<J;t++)if(e[t]!==0)return!1;return!0}function Tn(e){let t=new Map,r=0;while(r<e.length){let n=r;while(n<e.length&&e[n]!==32)n++;if(n>=e.length)break;let i=parseInt(e.toString("ascii",r,n),10);if(!Number.isFinite(i)||i<=0||r+i>e.length)throw new Q("Malformed PAX extended header");let s=e.toString("utf8",n+1,r+i-1),a=s.indexOf("=");if(a>0)t.set(s.slice(0,a),s.slice(a+1));r+=i}return t}function ds(e,t){let r=t.get("path");if(r!==void 0)e.name=r;let n=t.get("linkpath");if(n!==void 0)e.linkname=n;let i=t.get("size");if(i!==void 0){let d=Number(i);if(!Number.isFinite(d)||d<0)throw new Q(`Invalid PAX size '${i}'`);e.size=d}let s=t.get("mtime");if(s!==void 0){let d=Number(s);if(Number.isFinite(d))e.mtime=d}let a=t.get("uid");if(a!==void 0)e.uid=Number(a)||0;let o=t.get("gid");if(o!==void 0)e.gid=Number(o)||0;let c=t.get("uname");if(c!==void 0)e.uname=c;let l=t.get("gname");if(l!==void 0)e.gname=l;if(t.has("GNU.sparse.size")||t.has("GNU.sparse.map")||t.has("GNU.sparse.major"))e.sparse=!0;return e}function Ur(e,t,r,n){if(n.length===0)return;e.write(n,t,r,"utf8")}function xt(e,t,r,n){let i=8**(r-1)-1,s=n;if(s<0)s=0;else if(s>i)s=i;if(Number.isSafeInteger(s)){let o=s;for(let c=t+r-2;c>=t;c--)e[c]=48+o%8,o=Math.floor(o/8);e[t+r-1]=0;return}let a=s.toString(8).padStart(r-1,"0");e.write(a,t,r-1,"ascii"),e[t+r-1]=0}function Fo(e){let t=0;for(let r=0;r<148;r+=4)t+=e[r]+e[r+1]+e[r+2]+e[r+3];t+=256;for(let r=156;r<J;r+=4)t+=e[r]+e[r+1]+e[r+2]+e[r+3];return t}function Po(e){let t=Fo(e);for(let r=153;r>=148;r--)e[r]=48+t%8,t=Math.floor(t/8);e[154]=0,e[155]=32}function pr(e,t){Ur(t,0,100,e.name),xt(t,100,8,e.mode&4095),xt(t,108,8,e.uid),xt(t,116,8,e.gid),xt(t,124,12,e.size),xt(t,136,12,Math.max(0,Math.floor(e.mtime))),t[156]=Bo(e.type),Ur(t,157,100,e.linkname),t.write("ustar",257,6,"ascii"),t[263]=48,t[264]=48,Ur(t,265,32,e.uname),Ur(t,297,32,e.gname),xt(t,329,8,e.devmajor),xt(t,337,8,e.devminor),Po(t)}function Wr(e){let t=Buffer.alloc(J);return pr(e,t),t}function Bo(e){switch(e){case"file":return 48;case"hardlink":return 49;case"symlink":return 50;case"char":return 51;case"block":return 52;case"dir":return 53;case"fifo":return 54;case"pax":return 120;case"globalPax":return 103;case"longname":return 76;case"longlink":return 75}}function Gt(e,t){let r=Buffer.byteLength(e)+Buffer.byteLength(t)+3;while(!0){let n=Buffer.byteLength(String(r))+Buffer.byteLength(e)+Buffer.byteLength(t)+3;if(n===r)break;r=n}return Buffer.from(`${r} ${e}=${t}
`,"utf8")}function gr(e){return Buffer.byteLength(e.name)>100||Buffer.byteLength(e.linkname)>100||e.size>8589934591||e.mtime<0||e.mtime>8589934591||e.uid>2097151||e.gid>2097151}function pt(e,t={}){if(!gr(e))return{preamble:[],header:Wr(e)};let r=[];if(Buffer.byteLength(e.name)>100)r.push(Gt("path",e.name));if(e.linkname.length>0&&Buffer.byteLength(e.linkname)>100)r.push(Gt("linkpath",e.linkname));if(e.size>8589934591)r.push(Gt("size",String(e.size)));if(e.mtime<0||e.mtime>8589934591)r.push(Gt("mtime",String(e.mtime)));if(e.uid>2097151)r.push(Gt("uid",String(e.uid)));if(e.gid>2097151)r.push(Gt("gid",String(e.gid)));if(r.length===0)return{preamble:[],header:Wr(e)};let n={...e},i=[];if(r.length>0){let s=Buffer.concat(r),o={name:`PaxHeaders/${(t.paxPrefix??"entry").slice(0,80)}`,mode:420,uid:e.uid,gid:e.gid,size:s.length,mtime:e.mtime,type:"pax",linkname:"",uname:e.uname,gname:e.gname,devmajor:0,devminor:0};i.push(Wr(o),s);let c=s.length%J;if(c)i.push(Buffer.alloc(J-c));if(n.name=e.name.slice(0,100),n.linkname=e.linkname.slice(0,100),n.size>8589934591)n.size=0;if(n.mtime<0)n.mtime=0;if(n.uid>2097151)n.uid=0;if(n.gid>2097151)n.gid=0}return{preamble:i,header:Wr(n)}}var J=512,Du,Iu,gt;var yr=Ye(()=>{Je();Du=20*J,Iu=Buffer.alloc(J);gt=Buffer.alloc(J*2)});var Ps=`// Native directory walker for the save path.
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
`;var Fs=()=>{};import{mkdtempSync as Lc,opendirSync as Tc,rmSync as Rc,writeFileSync as Nc}from"node:fs";import{createRequire as Oc}from"node:module";import{tmpdir as Fc}from"node:os";import{join as Gn}from"node:path";function Bc(){if(typeof Bun>"u")return!1;if(process.env.FAST_CACHE_NATIVE_WALK==="0")return!1;if(process.platform==="linux"&&(process.arch==="x64"||process.arch==="arm64"))return!0;return process.env.FAST_CACHE_NATIVE_WALK==="1"}function Dc(e){if(process.env.FAST_CACHE_NATIVE_WALK==="1")return!0;let t=0,r=[...e];while(r.length>0){let n=r.pop(),i;try{i=Tc(n)}catch{continue}try{for(;;){let s=i.readSync();if(!s)break;if(t++,t>Ds)return!0;if(s.isDirectory())r.push(Gn(n,s.name))}}catch{}finally{try{i.closeSync()}catch{}}}return t>Ds}function Yr(e){if(!Bc())return;if(e&&e.length>0&&!Dc(e))return;if(wr!==void 0)return wr??void 0;let t;try{let{cc:r}=Pc("bun:ffi");t=Lc(Gn(Fc(),"fast-cache-"));let n=Gn(t,"walk.c");Nc(n,Ps,{flag:"wx"});let i=r({source:n,symbols:Ic});return wr=Uc(i),wr}catch{wr=null;return}finally{if(t)Rc(t,{recursive:!0,force:!0})}}function Uc(e){return{symbols:{walkOpen:(t,r,n,i)=>{let s=e.symbols.walkOpen(Buffer.from(`${t}\x00`),(r?1:0)|(n?2:0)|(i?4:0));return s},walkWorkspace:(t,r)=>e.symbols.walkWorkspace(t,Buffer.from(`${r}\x00`)),walkNext:e.symbols.walkNext,walkClose:e.symbols.walkClose,walkCounter:(t,r)=>Number(e.symbols.walkCounter(t,r))}}}function br(e,t){let r=[],n=new DataView(e.buffer,e.byteOffset,t),i=0;while(i+Bs<=t){let s=n.getUint8(i),a=n.getUint8(i+2),o=n.getUint32(i+4,!0),c=n.getUint32(i+8,!0),l=n.getUint32(i+12,!0),d=n.getUint32(i+16,!0),u=n.getUint32(i+20,!0),g=n.getUint32(i+24,!0),b=n.getUint32(i+32,!0)*4294967296+n.getUint32(i+28,!0),w=n.getUint32(i+40,!0)*4294967296+n.getUint32(i+36,!0),k=n.getUint32(i+48,!0)*4294967296+n.getUint32(i+44,!0),y=n.getInt32(i+56,!0)*4294967296+n.getUint32(i+52,!0),m=i+Bs,E=m+o+1,S=E+g+1;if(S>t)throw Error("Truncated native walk record");let v=e.toString("utf8",m,m+o),T=g?e.toString("utf8",E,E+g):"";r.push({path:v,kind:Wc(s),mode:c,uid:l,gid:d,nlink:u,size:b,ino:w,dev:k,mtime:y,linkname:T,reason:a,errno:s===255?c:0}),i=S}return r}function Wc(e){switch(e){case 0:return"dir";case 1:return"file";case 2:return"symlink";case 3:return"other";case 255:return"error";default:throw Error(`Unknown native walk record kind ${e}`)}}var Pc,Bs=64,Is,wr,Ds=2048,Ic;var qn=Ye(()=>{Fs();Pc=Oc(import.meta.url),Is={getdentsNs:0,statNs:1,sortNs:2,pathNs:3,openNs:4,readlinkNs:5,getdentsCalls:6,statCalls:7,openCalls:8,closeCalls:9,readlinkCalls:10,records:11,readNs:12,readWaitNs:13,readCalls:14,readBytes:15,encodeNs:16,summaryEntries:17,summaryFiles:18,summaryDirs:19,summarySymlinks:20,summaryHardlinks:21,summaryBytes:22,fstatNs:23,fstatCalls:24,pax:25,paxBytes:26};Ic={walkOpen:{args:["ptr","i32"],returns:"i32"},walkWorkspace:{args:["i32","ptr"],returns:"void"},walkNext:{args:["i32","ptr","i32"],returns:"i32"},walkClose:{args:["i32"],returns:"void"},walkCounter:{args:["i32","i32"],returns:"u64"}}});import{closeSync as zs,constants as Us,createReadStream as zc,lstatSync as Hc,openSync as Vn,readdirSync as $c,readSync as Hs,readlinkSync as Gc}from"node:fs";import*as he from"node:path";function Jr(){let e=process.env.FAST_CACHE_PLACEMENT?.trim().toLowerCase();if(!e||e==="0"||e==="off"||e==="none")return null;if(Ws.has(e))return e;throw Error(`Unknown FAST_CACHE_PLACEMENT=${e} (supported: ${[...Ws].join(", ")})`)}function $s(e){return e.roots.length===1&&!e.linkedFilesOnly&&!e.deferLinkedPath&&!e.reemitParentDirs&&e.emitEnd!==!1}function Jc(e,t){if(he.sep==="/"&&e.startsWith(t)&&e[t.length]==="/")return e.slice(t.length+1);let r=he.relative(t,e),n=r===""?".":r;if(n.startsWith(`..${he.sep}`)||n==="..")n=e;return n.split(he.sep).join("/")}function Gs(e){return e.endsWith("/")?e.replace(/\/+$/,""):e}function kr(e){let t=he.posix.basename(Gs(e)).toLowerCase();if(!t||t.startsWith(".")&&t.indexOf(".",1)<0)return"";if(t.endsWith(".d.ts"))return"d.ts";if(t.endsWith(".d.mts")||t.endsWith(".d.cts"))return t.slice(t.lastIndexOf(".",t.length-5)+1);let r=t.lastIndexOf(".");if(r<=0||r===t.length-1)return"";return t.slice(r+1)}function Yt(e){return he.posix.basename(Gs(e)).toLowerCase()}function Kr(e){if(e<=0)return"000";return String(Math.floor(Math.log2(e))).padStart(3,"0")}function Er(e,t=8){return String(e).padStart(t,"0")}function jc(e){let t=performance.now(),r=[],{roots:n,workspace:i}=e,s=(c)=>{r.push({index:r.length,absolute:c.path,name:Jc(c.path,i),kind:c.kind,mode:c.mode,uid:c.uid,gid:c.gid,nlink:c.nlink,size:c.size,ino:c.ino,dev:c.dev,mtime:c.mtime,linkname:c.linkname})},a=Yr(n),o=!1;if(a){o=!0;let c=Buffer.allocUnsafe(262144);try{for(let l of[...n].sort()){let d=a.symbols.walkOpen(l,!1,!1,!1);if(d<0){if(d===-2||d===-20)continue;throw Error(`Cannot walk ${l} (native error ${d})`)}try{a.symbols.walkWorkspace(d,i);for(;;){let u=a.symbols.walkNext(d,c,c.length);if(u===0)break;if(u<0)throw Error(`Cannot walk ${l} (native error ${u})`);for(let g of br(c,u)){if(g.kind==="error")throw Error(`Cannot access ${g.path}: errno ${-g.errno}`);s({path:g.path,kind:g.kind,mode:g.mode,uid:g.uid,gid:g.gid,nlink:g.nlink,size:g.size,ino:g.ino,dev:g.dev,mtime:g.mtime,linkname:g.linkname})}}}finally{a.symbols.walkClose(d)}}}finally{}}else{let c=[...n].sort().reverse();while(c.length>0){let l=c.pop(),d;try{d=Hc(l)}catch(w){let k=w.code;if(k==="ENOENT"||k==="ENOTDIR")continue;throw w}let u=d.mode&qc,g=u===Vc?"dir":u===Yc?"file":u===Kc?"symlink":"other",b="";if(g==="symlink")try{b=Gc(l)}catch(w){let k=w.code;if(k==="ENOENT"||k==="ENOTDIR")continue;throw w}if(s({path:l,kind:g,mode:d.mode,uid:d.uid,gid:d.gid,nlink:d.nlink,size:d.size,ino:d.ino,dev:d.dev,mtime:Math.floor(d.mtimeMs/1e3),linkname:b}),g==="dir"){let w;try{w=$c(l)}catch(k){let y=k.code;if(y==="ENOENT"||y==="ENOTDIR"||y==="EACCES")continue;throw k}w.sort();for(let k=w.length-1;k>=0;k--)c.push(he.join(l,w[k]))}}}return{entries:r,metadataMs:performance.now()-t,usedNative:o}}function Kn(e){let t=e.map(()=>[]),r=new Map;for(let n of e)if(n.kind==="dir"){let i=he.resolve(n.absolute);if(!r.has(i))r.set(i,n.index)}for(let n of e){let i=he.dirname(he.resolve(n.absolute)),s=new Set;while(i&&i!=="."&&i!=="/"&&!s.has(i)){s.add(i);let a=r.get(i);if(a!==void 0&&a!==n.index)t[n.index].push(a);let o=he.dirname(i);if(o===i)break;i=o}}return t}function Jn(e,t,r){let n=e.length,i=new Int32Array(n),s=Array.from({length:n},()=>[]);for(let u=0;u<n;u++){i[u]=t[u].length;for(let g of t[u])s[g].push(u)}let a=[],o=(u,g)=>{if(r[u]!==r[g])return r[u]<r[g];return u<g},c=(u)=>{a.push(u);let g=a.length-1;while(g>0){let b=g-1>>1;if(!o(a[g],a[b]))break;[a[g],a[b]]=[a[b],a[g]],g=b}},l=()=>{let u=a[0],g=a.pop();if(a.length>0){a[0]=g;let b=0;for(;;){let w=b*2+1,k=w+1,y=b;if(w<a.length&&o(a[w],a[y]))y=w;if(k<a.length&&o(a[k],a[y]))y=k;if(y===b)break;[a[b],a[y]]=[a[y],a[b]],b=y}}return u};for(let u=0;u<n;u++)if(i[u]===0)c(u);let d=[];while(a.length>0){let u=l();d.push(u);for(let g of s[u])if(--i[g]===0)c(g)}if(d.length!==n){let u=new Set(d);for(let g=0;g<n;g++)if(!u.has(g))d.push(g)}return d}function Xc(e){let t=new Map,r=new Map;for(let o of e)r.set(he.resolve(o.absolute),o.index);for(let o of e){let c=he.dirname(he.resolve(o.absolute));if(!r.has(c))continue;let l=t.get(c);if(l)l.push(o.index);else t.set(c,[o.index])}let n=e.filter((o)=>!r.has(he.dirname(he.resolve(o.absolute)))).map((o)=>o.index),i=[],s=(o)=>{if(o.kind==="dir")return`1\x00${Yt(o.name)}`;return`0\x00${kr(o.name)}\x00${Yt(o.name)}\x00${Kr(o.size)}\x00${o.name}`},a=(o)=>{let c=e[o];if(i.push(o),c.kind!=="dir")return;let l=t.get(he.resolve(c.absolute));if(!l)return;l.sort((d,u)=>{let g=s(e[d]),b=s(e[u]);if(g!==b)return g<b?-1:1;return d-u});for(let d of l)a(d)};for(let o of n)a(o);return i}function Zc(e){let t=globalThis.Bun;if(t?.hash?.xxHash32)return t.hash.xxHash32(e)>>>0;let r=2166136261;for(let n=0;n<e.length;n++)r^=e[n],r=Math.imul(r,16777619);return r>>>0}function Qc(e,t){if(t<=0)return[];let r=4096,n=[0,Math.floor(t/3),Math.floor(t*2/3),Math.max(0,t-r)],i=[...new Set(n)],s=[],a=Vn(e,Yn);try{for(let o of i){let c=Math.min(r,t-o);if(c<=0)continue;let l=Buffer.allocUnsafe(c),d=Hs(a,l,0,c,o);if(d>0)s.push(Zc(l.subarray(0,d)))}}finally{zs(a)}return s.sort((o,c)=>o-c)}function ed(e,t){let r=Kn(e),n=Array(e.length),i=[],s=0,a=new Map,o=new Map;for(let k of e){if(k.kind!=="file"||k.size<t)continue;let y=`${k.dev}:${k.ino}`,m=o.get(y);if(m){a.set(k.index,m);continue}let E=Qc(k.absolute,k.size);s+=Math.min(k.size,16384),o.set(y,E),a.set(k.index,E),i.push(k.index)}let c=Array.from({length:e.length},(k,y)=>y),l=(k)=>{let y=k;while(c[y]!==y)c[y]=c[c[y]],y=c[y];return y},d=(k,y)=>{let m=l(k),E=l(y);if(m!==E)c[E]=m};for(let k=0;k<4;k++){let y=k*2,m=new Map;for(let E of i){let S=a.get(E);if(S.length<y+2)continue;let v=`${S[y]},${S[y+1]}`,T=m.get(v);if(T===void 0)m.set(v,E);else d(T,E)}}let u=new Map;for(let k of i){let y=l(k),m=u.get(y);if(m)m.push(k);else u.set(y,[k])}let g=[...u.values()].sort((k,y)=>Math.min(...k)-Math.min(...y)),b=0,w=0;for(let k=0;k<g.length;k++){let y=g[k];if(y.length>1)b+=y.length,w++;y.sort((m,E)=>{let S=e[m],v=e[E];if(S.size!==v.size)return v.size-S.size;let T=Yt(S.name),A=Yt(v.name);if(T!==A)return T<A?-1:1;return m-E});for(let m=0;m<y.length;m++)n[y[m]]=`1\x00l\x00${Er(k)}\x00${Er(m,4)}\x00${e[y[m]].name}`}for(let k of e){if(n[k.index]!==void 0)continue;if(k.kind==="dir")n[k.index]=`0\x00${k.name}`;else n[k.index]=`1\x00s\x00${Er(k.index)}\x00${k.name}`}return{order:Jn(e,r,n),sampledBytes:s,similarFiles:b,similarityGroups:w}}function td(e,t){if(t==="pass")return{order:e.map((i)=>i.index)};if(t==="dir")return{order:Xc(e)};if(t==="window"){let i=Math.max(2,parseInt(process.env.FAST_CACHE_PLACEMENT_WINDOW??"128",10)||128),s=Kn(e),a=e.map((o)=>{let c=Math.floor(o.index/i);if(o.kind==="dir")return`${Er(c)}\x000\x00${o.name}`;return`${Er(c)}\x001\x00${kr(o.name)}\x00${Kr(o.size)}\x00${Yt(o.name)}\x00${o.name}`});return{order:Jn(e,s,a)}}if(t==="large"){let i=Math.max(.25,parseFloat(process.env.FAST_CACHE_PLACEMENT_LARGE_MIB??"1")||1),s=ed(e,Math.floor(i*1024*1024));return{order:s.order,sampledBytes:s.sampledBytes,largeFiles:e.filter((a)=>a.kind==="file"&&a.size>=i*1024*1024).length,similarFiles:s.similarFiles,similarityGroups:s.similarityGroups}}let r=Kn(e),n=Array(e.length);for(let i of e){if(i.kind==="dir"){n[i.index]=`0\x00${i.name}`;continue}let s=i.name;if(t==="path")n[i.index]=`1\x00${s}`;else if(t==="ext")n[i.index]=`1\x00${kr(s)}\x00${s}`;else if(t==="sizeext")n[i.index]=`1\x00${Kr(i.size)}\x00${kr(s)}\x00${s}`;else n[i.index]=`1\x00${Yt(s)}\x00${kr(s)}\x00${Kr(i.size)}\x00${s}`}return{order:Jn(e,r,n)}}async function*qs(e){let t=Jr();if(!t)throw Error("createOrderedTarStream called without FAST_CACHE_PLACEMENT");let{entries:r,metadataMs:n,usedNative:i}=jc(e),s=performance.now(),a=td(r,t),o=performance.now()-s;if(h("orderedPlacement",t),h("orderedMetadataMs",Math.round(n)),h("orderedSortMs",Math.round(o)),h("orderedNativeMetadata",i),h("orderedEntries",r.length),a.sampledBytes!==void 0)h("orderedSampledBytes",a.sampledBytes);if(a.largeFiles!==void 0)h("orderedLargeFiles",a.largeFiles);if(a.similarFiles!==void 0)h("orderedSimilarFiles",a.similarFiles);if(a.similarityGroups!==void 0)h("orderedSimilarityGroups",a.similarityGroups);let c={entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0},l=262144,d=Buffer.alloc(l),u=0,g=function*(){if(u===0)return;let y=d.subarray(0,u);d=Buffer.alloc(l),u=0,yield y},b=function*(y){if(y.byteLength>=l){yield*g(),yield y;return}if(u+y.byteLength>l)yield*g();d.set(y,u),u+=y.byteLength},w=function*(y){if(!gr(y)){if(u+J>l)yield*g();d.fill(0,u,u+J),pr(y,d.subarray(u,u+J)),u+=J;return}let m=pt(y,{paxPrefix:he.posix.basename(y.name)||"entry"});for(let E of m.preamble)yield*b(E);yield*b(m.header)},k=new Map;for(let y of a.order){e.signal?.throwIfAborted();let m=r[y],E={name:m.name,mode:m.mode&4095,uid:m.uid,gid:m.gid,size:0,mtime:m.mtime,type:"file",linkname:"",uname:"",gname:"",devmajor:0,devminor:0};if(m.kind==="dir"){let T={...E,name:m.name.endsWith("/")?m.name:`${m.name}/`,type:"dir"};c.entries++,c.directories++,e.onEntry?.(T),yield*w(T);continue}if(m.kind==="symlink"){let T={...E,mode:511,type:"symlink",linkname:m.linkname};c.entries++,c.symlinks++,e.onEntry?.(T),yield*w(T);continue}if(m.kind!=="file")continue;if(m.nlink>1){let T=`${m.dev}:${m.ino}`,A=k.get(T);if(A!==void 0&&A!==m.name){let C={...E,type:"hardlink",linkname:A};c.entries++,c.hardlinks++,e.onEntry?.(C),yield*w(C);continue}if(A===void 0)k.set(T,m.name)}let S={...E,size:m.size,type:"file"};c.entries++,c.files++,e.onEntry?.(S),e.onFileBytes?.(m.size),c.uncompressedBytes+=m.size,yield*w(S);let v=Math.ceil(m.size/J)*J;if(v<=l){if(u+v>l)yield*g();if(m.size>0){let T=Vn(m.absolute,Yn);try{let A=0;while(A<m.size){let C=Hs(T,d,u+A,m.size-A,null);if(C<=0)break;A+=C}}finally{zs(T)}}u+=v}else{yield*g();let T=Vn(m.absolute,Yn),A=zc(m.absolute,{fd:T,autoClose:!0,highWaterMark:262144}),C=m.size;for await(let D of A){e.signal?.throwIfAborted();let z=D,Y=Math.min(z.length,C);if(Y>0)C-=Y,yield Y===z.length?z:z.subarray(0,Y);if(C<=0)break}if(A.destroy(),await A.cancel?.().catch(()=>{return}),C>0){let D=Buffer.alloc(Math.min(C,1048576));while(C>0){let z=Math.min(C,D.length);C-=z,yield D.subarray(0,z)}}let V=m.size%J;if(V!==0)yield Buffer.alloc(J-V)}}if(u>0)yield*g();if(e.emitEnd!==!1)yield gt;e.onStats?.(c)}var Ws,qc=61440,Vc=16384,Yc=32768,Kc=40960,Yn;var Vs=Ye(()=>{Me();qn();yr();Ws=new Set(["pass","dir","window","large","path","ext","sizeext","basename"]);Yn=Us.O_RDONLY|(Us.O_NOFOLLOW??0)});import{closeSync as Zn,constants as Ys,createReadStream as js,lstatSync as Kt,mkdtempSync as rd,openSync as Qn,opendirSync as nd,readFileSync as Xs,readdirSync as Sr,readlinkSync as Zs,readSync as id,rmSync as Ks}from"node:fs";import{spawn as sd}from"node:child_process";import{cpus as ad,tmpdir as od}from"node:os";import{open as cd}from"node:fs/promises";import*as fe from"node:path";class Qs{depth;items=[];getters=[];putters=[];closed=!1;error;constructor(e){this.depth=e}async push(e){if(this.closed)throw this.error??Error("queue closed");if(this.getters.length>0){this.getters.shift()(e);return}if(this.items.length<this.depth){this.items.push(e);return}await new Promise((t,r)=>{this.putters.push({item:e,resolve:t,reject:r})})}shift(){if(this.items.length>0){let e=this.items.shift(),t=this.putters.shift();if(t)this.items.push(t.item),t.resolve();return Promise.resolve(e)}if(this.closed)return this.error?Promise.reject(this.error):Promise.resolve(void 0);return new Promise((e)=>this.getters.push(e))}close(e){if(this.closed)return;this.closed=!0,this.error=e;for(let t of this.getters.splice(0))t(void 0);for(let t of this.putters.splice(0))t.reject(e??Error("queue closed"))}}function Jt(e,t){if(fe.sep==="/"&&e.startsWith(t)&&e[t.length]==="/")return e.slice(t.length+1);let r=fe.relative(t,e),n=r===""?".":r;if(n.startsWith(`..${fe.sep}`)||n==="..")n=e;return n.split(fe.sep).join("/")}function at(e){return Math.floor(e.mtimeMs/1e3)}function md(e){return(e&ei)===ud}function jn(e){return(e&ei)===fd}function pd(e){return(e&ei)===hd}function vr(e,t){let r=-e,n=gd[r]??"EWALK",i=Error(`Cannot access ${t}: ${n} (errno ${r})`);return i.code=n,i.errno=r,i.path=t,i}function Js(e){let t=Qn(e,Xr);try{return Xs(t)}finally{Zn(t)}}async function yd(e){let t=await cd(e,Xr);try{return new Uint8Array(await t.readFile())}finally{await t.close()}}function ea(e){let t=Qn(e,Xr);try{return js(e,{fd:t,autoClose:!0,highWaterMark:262144})}catch(r){throw Zn(t),r}}async function*Xn(e,t=262144){let r=Buffer.allocUnsafe(t),n=0;for await(let i of e){if(n===0&&i.byteLength>=t){yield i;continue}let s=0;while(s<i.byteLength){let a=Math.min(i.byteLength-s,t-n);if(r.set(i.subarray(s,s+a),n),n+=a,s+=a,n===t)yield r,r=Buffer.allocUnsafe(t),n=0}}if(n>0)yield r.subarray(0,n)}async function*wd(e){yield*Xn(Ed(e))}function ta(){let e=process.env.FAST_CACHE_SYNC_READ;return e===void 0||e==="auto"?process.platform==="linux":e==="1"}function bd(e,t){let r=0,n=[...e];while(n.length>0){let i=n.pop(),s;try{s=nd(i)}catch{continue}try{for(;;){let a=s.readSync();if(!a)break;if(r++,r>t)return!1;if(a.isDirectory())n.push(fe.join(i,a.name))}}catch{}finally{try{s.closeSync()}catch{}}}return!0}function Zr(e){if(e.linkedFilesOnly||e.reemitParentDirs)return jr(e);if(!ta()&&process.platform==="darwin"&&(process.env.FAST_CACHE_SYNC_READ===void 0||process.env.FAST_CACHE_SYNC_READ==="auto")&&bd(e.roots,1024))return jr(e);return wd(e)}function kd(e){return process.env.FAST_CACHE_NATIVE_ENCODE!=="0"&&!e.onEntry&&!e.linkedFilesOnly&&(!e.deferLinkedPath||e.disjointRoots===!0)&&!e.reemitParentDirs&&(e.roots.length===1||e.disjointRoots===!0)}async function*jr(e){let{workspace:t,roots:r,signal:n}=e,i=new Set,s=new Set,a=new Map,o={entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0},c=Math.max(0,parseInt(process.env.FAST_CACHE_GC_EVERY??"0",10)),l=0,d=xe(),u=0,g=0,b=Math.max(0,parseInt(process.env.FAST_CACHE_SAVE_GC??"0",10))*1024*1024,w=0;function k(F){if(b<=0)return;if(w+=F,w>=b)w=0,globalThis.Bun?.gc?.(!0)}let y=262144,m=Buffer.alloc(y),E=0;function S(){let F=m.subarray(0,E);return k(F.length),m=Buffer.alloc(y),E=0,F}function*v(F){let N=pt(F,{paxPrefix:fe.basename(F.name)||"entry"});for(let L of[...N.preamble,N.header]){if(E&&E+L.length>y)yield S();if(L.length>y)yield L;else m.set(L,E),E+=L.length}}let T;function*A(F){if(!e.reemitParentDirs)return;let N=fe.dirname(F);if(N===T)return;T=N;let L;try{L=Kt(N)}catch{return}if(!L.isDirectory())return;let ee=Jt(N,t),B={name:ee.endsWith("/")?ee:`${ee}/`,mode:L.mode&4095,uid:L.uid,gid:L.gid,size:0,mtime:at(L),type:"dir",linkname:"",uname:"",gname:"",devmajor:0,devminor:0};o.entries++,o.directories++,e.onEntry?.(B),yield*v(B)}async function*C(F,N){let L=ea(F),ee=L[Symbol.asyncIterator](),B=N;for(;;){let _=d?performance.now():0,x=await ee.next();if(d)g+=performance.now()-_;if(x.done)break;let U=x.value;n?.throwIfAborted();let R=Math.min(U.length,B);if(R>0)B-=R,yield R===U.length?U:U.subarray(0,R);if(B<=0)break}if(L.destroy?.(),await L.cancel?.().catch(()=>{return}),B>0){let _=Buffer.alloc(Math.min(B,1048576));while(B>0){let x=Math.min(B,_.length);B-=x,yield _.subarray(0,x)}}}let V=r.length>1&&!e.disjointRoots,D=[],z,Y=0;function H(F,N){if(D.length=0,z=void 0,Y=0,e.linkedFilesOnly&&!jn(N.mode))throw Error(`Hardlinked file changed type during save: ${F}`);if(e.deferLinkedPath&&N.nlink>1&&jn(N.mode))return e.deferLinkedPath(F),!1;let L=Jt(F,t);if(V){if(i.has(L))return!1;i.add(L)}if(md(N.mode)){let x={name:L.endsWith("/")?L:`${L}/`,mode:N.mode&4095,uid:N.uid,gid:N.gid,size:0,mtime:N.mtime,type:"dir",linkname:"",uname:"",gname:"",devmajor:0,devminor:0};o.entries++,o.directories++,e.onEntry?.(x);for(let U of v(x))D.push(U);return!0}if(pd(N.mode)){let x={name:L,mode:511,uid:N.uid,gid:N.gid,size:0,mtime:N.mtime,type:"symlink",linkname:N.linkname??Zs(F),uname:"",gname:"",devmajor:0,devminor:0};o.entries++,o.symlinks++,e.onEntry?.(x);for(let U of v(x))D.push(U);return!1}if(!jn(N.mode))return!1;if(N.nlink>1){let x=`${N.dev}:${N.ino}`,U=a.get(x);if(U!==void 0&&U!==L){let R={name:L,mode:N.mode&4095,uid:N.uid,gid:N.gid,size:0,mtime:N.mtime,type:"hardlink",linkname:U,uname:"",gname:"",devmajor:0,devminor:0};for(let Z of A(F))D.push(Z);o.entries++,o.hardlinks++,e.onEntry?.(R);for(let Z of v(R))D.push(Z);return!1}a.set(x,L)}let ee=N.size,B={name:L,mode:N.mode&4095,uid:N.uid,gid:N.gid,size:ee,mtime:N.mtime,type:"file",linkname:"",uname:"",gname:"",devmajor:0,devminor:0};for(let x of A(F))D.push(x);o.entries++,o.files++,e.onEntry?.(B),e.onFileBytes?.(ee),o.uncompressedBytes+=ee;let _=Math.ceil(ee/J)*J;if(!gr(B)){if(E+J>y)D.push(S());pr(B,m.subarray(E,E+J)),E+=J}else for(let x of v(B))D.push(x);if(_<=y){if(E+_>y)D.push(S());if(ee){let x=d?performance.now():0,U=Qn(F,Xr);try{let R=0;while(R<ee){let Z=id(U,m,E+R,ee-R,null);if(!Z)break;R+=Z}}finally{Zn(U)}if(d)u+=performance.now()-x}E+=_}else{if(E)D.push(S());z=C(F,ee),Y=_-ee}if(c>0&&++l%c===0){let x=globalThis.Bun;if(typeof x?.gc==="function")x.gc(!0)}return!1}let G=performance.now(),O=Yr(r);h("nativeWalk",O!==void 0);let I=0,ie=0,te={},K=Object.entries(Is);if(O&&kd(e)){h("nativeWalkEncode",!0);let F=()=>Buffer.allocUnsafe(1048576),N={},L={},ee={};for(let x of[...r].sort()){if(n?.throwIfAborted(),V){if(s.has(x))continue;s.add(x)}let U=O.symbols.walkOpen(x,d,!0,e.deferLinkedPath!==void 0);if(U<0){if(U===-2||U===-20)continue;throw vr(U,x)}O.symbols.walkWorkspace(U,t);try{for(;;){let R=F(),Z=O.symbols.walkNext(U,R,R.length);if(Z===0)break;if(Z<0)throw vr(Z,x);k(Z);let re=0;while(re+8<=Z){let we=R[re],ce=R.readUInt32LE(re+4),be=re+8;if(be+ce>Z)throw Error("Truncated native encode segment");if(we===0){if(ce)yield R.subarray(be,be+ce)}else for(let Le of br(R.subarray(be,be+ce),ce)){let ke=Le.reason,Pe=d?performance.now():0;H(Le.path,Le);for(let Ae of D)yield Ae;if(z){for await(let Ae of z)yield Ae;if(Y)yield Buffer.alloc(Y)}if(E)yield S();if(N[ke]=(N[ke]??0)+1,L[ke]=(L[ke]??0)+Le.size,d)ee[ke]=(ee[ke]??0)+performance.now()-Pe}re=be+ce}}}finally{for(let[R,Z]of K){let re=O.symbols.walkCounter(U,Z);te[R]=(te[R]??0)+re}O.symbols.walkClose(U)}}let B=te.summaryBytes??0;if(B)e.onFileBytes?.(B);o.entries+=te.summaryEntries??0,o.files+=te.summaryFiles??0,o.directories+=te.summaryDirs??0,o.symlinks+=te.summarySymlinks??0,o.hardlinks+=te.summaryHardlinks??0,o.uncompressedBytes+=B;let _=["none","error","type","hardlink","meta","fd"];for(let[x,U]of Object.entries(N)){let R=_[Number(x)]??`reason${x}`;h(`fallback.${R}.count`,U),h(`fallback.${R}.bytes`,L[Number(x)]??0),h(`fallback.${R}.ms`,ee[Number(x)]??0)}}else if(O){let F=Buffer.allocUnsafe(262144);for(let N of[...r].sort()){if(n?.throwIfAborted(),V){if(s.has(N))continue;s.add(N)}let L=O.symbols.walkOpen(N,d);if(L<0){if(L===-2||L===-20)continue;throw vr(L,N)}try{for(;;){let ee=d?performance.now():0,B=O.symbols.walkNext(L,F,F.length);if(d)I+=performance.now()-ee;if(B===0)break;if(B<0)throw vr(B,N);let _=d?performance.now():0,x=br(F,B);if(d)ie+=performance.now()-_;for(let U of x){if(n?.throwIfAborted(),U.kind==="error")throw vr(-U.errno,U.path);H(U.path,U);for(let R of D)yield R;if(z){if(yield*z,Y)yield Buffer.alloc(Y)}}}}finally{if(d)for(let[ee,B]of K)te[ee]=(te[ee]??0)+O.symbols.walkCounter(L,B);O.symbols.walkClose(L)}}}else{let F=[...r].sort().reverse();while(F.length>0){n?.throwIfAborted();let N=F.pop();if(V){if(s.has(N))continue;s.add(N)}let L;try{L=Kt(N)}catch(_){let x=_.code;if(x==="ENOENT"||x==="ENOTDIR")continue;throw _}let ee=H(N,{mode:L.mode,size:L.size,uid:L.uid,gid:L.gid,mtime:at(L),nlink:L.nlink,ino:L.ino,dev:L.dev});for(let _ of D)yield _;if(z){if(yield*z,Y)yield Buffer.alloc(Y)}if(!ee)continue;let B;try{B=Sr(N)}catch(_){let x=_.code;if(x==="ENOENT"||x==="ENOTDIR"||x==="EACCES")continue;throw _}B.sort();for(let _=B.length-1;_>=0;_--)F.push(fe.sep==="/"&&N!=="/"?`${N}/${B[_]}`:fe.join(N,B[_]))}}if(d){h("nativeWalkFfiMs",I),h("nativeWalkDecodeMs",ie),h("saveReadMs",u),h("saveLargeReadMs",g);for(let[F,N]of Object.entries(te))h(`nativeWalk.${F}`,N)}if(E)yield m.subarray(0,E);if(e.emitEnd!==!1)yield gt;if(xe())h("iterativeWalkMs",performance.now()-G);e.onStats?.(o)}async function*Ed(e){let{workspace:t,roots:r,signal:n}=e,i=new Qs(Math.max(1,parseInt(process.env.FAST_CACHE_PREFETCH??String(ld),10))),s={entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0},a=Math.max(0,parseInt(process.env.FAST_CACHE_GC_EVERY??"0",10)),o=ta(),c=xe();if(o){yield*jr(e);return}let l=0,d=performance.now(),u=0,g=(async()=>{let m=new Set,E=new Set,S=new Map,v=async(T)=>{n?.throwIfAborted();let A=fe.resolve(T);if(E.has(A))return;E.add(A);let C;try{C=Kt(A)}catch(Y){let H=Y.code;if(H==="ENOENT"||H==="ENOTDIR")return;throw Y}if(e.linkedFilesOnly&&!C.isFile())throw Error(`Hardlinked file changed type during save: ${A}`);if(e.deferLinkedPath&&C.nlink>1&&C.isFile()){e.deferLinkedPath(A);return}let V=Jt(A,t);if(m.has(V))return;if(m.add(V),C.isDirectory()){let H={name:V.endsWith("/")?V:`${V}/`,mode:C.mode&4095,uid:C.uid,gid:C.gid,size:0,mtime:at(C),type:"dir",linkname:"",uname:"",gname:"",devmajor:0,devminor:0};s.entries++,s.directories++,e.onEntry?.(H),await i.push(H);let G;try{G=Sr(A)}catch(O){let I=O.code;if(I==="ENOENT"||I==="ENOTDIR"||I==="EACCES")return;throw O}G.sort();for(let O of G)await v(fe.join(A,O));return}if(C.isSymbolicLink()){let Y=Zs(A),H={name:V,mode:511,uid:C.uid,gid:C.gid,size:0,mtime:at(C),type:"symlink",linkname:Y,uname:"",gname:"",devmajor:0,devminor:0};s.entries++,s.symlinks++,e.onEntry?.(H),await i.push(H);return}if(!C.isFile())return;if(C.nlink>1){let Y=`${C.dev}:${C.ino}`,H=S.get(Y);if(H!==void 0){let G={name:V,mode:C.mode&4095,uid:C.uid,gid:C.gid,size:0,mtime:at(C),type:"hardlink",linkname:H,uname:"",gname:"",devmajor:0,devminor:0};s.entries++,s.hardlinks++,e.onEntry?.(G),await i.push(G);return}S.set(Y,V)}let D=C.size,z={name:V,mode:C.mode&4095,uid:C.uid,gid:C.gid,size:D,mtime:at(C),type:"file",linkname:"",uname:"",gname:"",devmajor:0,devminor:0,absolute:A};if(D<=dd)if(o)if(c){let Y=performance.now();z.data=Js(A),u+=performance.now()-Y}else z.data=Js(A);else z.prefetch=yd(A),z.prefetch.catch(()=>{return});s.entries++,s.files++,e.onEntry?.(z),await i.push(z)};try{let T=[...r].sort();for(let A of T)await v(A);i.close(),h("producerMs",performance.now()-d),h("producerReadMs",u)}catch(T){throw i.close(T),T}})();function*b(m){let E=pt(m,{paxPrefix:fe.basename(m.name)||"entry"});for(let S of E.preamble)yield S;yield E.header}let w=async function*(m,E){if(E===0)return;let S=ea(m),v=E;for await(let T of S){n?.throwIfAborted();let A=T,C=Math.min(A.length,v);if(C>0)v-=C,yield C===A.length?A:A.subarray(0,C);if(v<=0)break}if(S.destroy?.(),await S.cancel?.().catch(()=>{return}),v>0){let T=Buffer.alloc(Math.min(v,1048576));while(v>0){let A=Math.min(v,T.length);v-=A,yield T.subarray(0,A)}}},k=0,y=performance.now();try{while(!0){let m=await i.shift();if(!m)break;n?.throwIfAborted();for(let v of b(m))yield v;if(m.type!=="file")continue;e.onFileBytes?.(m.size),s.uncompressedBytes+=m.size;let E=0;if(m.data){let v=m.data,T=Math.min(v.byteLength,m.size);if(T>0)E=T,yield T===v.byteLength?v:v.subarray(0,T)}else if(m.prefetch){let v=c?performance.now():0,T=await m.prefetch;if(c)k+=performance.now()-v;let A=Math.min(T.byteLength,m.size);if(A>0)E=A,yield A===T.byteLength?T:T.subarray(0,A)}else if(m.absolute)for await(let v of w(m.absolute,m.size))E+=v.byteLength,yield v;if(E<m.size){let v=m.size-E,T=Buffer.alloc(Math.min(v,1048576));while(v>0){let A=Math.min(v,T.length);v-=A,yield T.subarray(0,A)}}let S=m.size%J;if(S!==0)yield Buffer.alloc(J-S);if(a>0&&++l%a===0){let v=globalThis.Bun;if(typeof v?.gc==="function")v.gc(!0)}}if(e.emitEnd!==!1)yield gt;h("consumerMs",performance.now()-y),h("consumerReadMs",k),e.onStats?.(s)}finally{i.close(),await g.catch(()=>{return})}}function ti(e,t,r){return jr({workspace:e.workspace,roots:t,signal:e.signal,disjointRoots:!0,linkedFilesOnly:!0,reemitParentDirs:!0,emitEnd:!1,onEntry:e.onEntry,onStats:(n)=>Qr(r,n)})}function vd(){return{entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0}}function ri(e){try{let t=JSON.parse(Xs(e,"utf8"));if(!Array.isArray(t.linkedPaths)||!t.stats)throw Error("Invalid fragment sidecar");return t}catch(t){throw Error(`Cannot read fragment metadata: ${e}`,{cause:t})}}function Qr(e,t){e.entries+=t.entries,e.files+=t.files,e.directories+=t.directories,e.symlinks+=t.symlinks,e.hardlinks+=t.hardlinks,e.uncompressedBytes+=t.uncompressedBytes}function Sd(e){let t=0,r=[e];while(r.length>0){let n=r.pop(),i;try{i=Kt(n)}catch{continue}if(i.isDirectory()){let s;try{s=Sr(n)}catch{continue}for(let a of s)r.push(fe.join(n,a))}else if(i.isFile())t+=i.size}return t}function ra(e,t){let r=0,n=[...e];while(n.length>0){let i=n.pop(),s;try{s=Kt(i)}catch{continue}if(r+=1024,r>t)return!1;if(s.isDirectory()){let a;try{a=Sr(i)}catch{continue}for(let o of a)n.push(fe.join(i,o))}else if(s.isFile()){if(r+=s.size,r>t)return!1}}return!0}function Ad(e,t,r,n){let i=[],s=0;for(let a=0;a<r;a++){let o=r-a;if(o===1){i.push(e.slice(s));break}let c=0;for(let w=s;w<e.length;w++)c+=t[w]??0;let l=c/o,d=a===0&&n>0?l*Math.min(1,n):l,u=[],g=0,b=e.length-(o-1);while(s<b)if(u.push(e[s]),g+=t[s]??0,s++,g>=d)break;i.push(u)}return i}function Ar(e){if(Jr()!==null)return null;let t=e.roots[0];if(process.env.FAST_CACHE_FRAGMENT_READY!=="1")return null;if(process.env.FAST_CACHE_PARALLEL_SAVE==="0")return null;if(!t||process.platform!=="linux"&&process.platform!=="darwin"||e.roots.length!==1)return null;let r;try{r=Kt(t)}catch{return null}if(!r.isDirectory())return null;let n=Sr(t).sort(),i=Math.max(2,parseInt(process.env.FAST_CACHE_PARALLEL_MIN_CHILDREN??"64",10));if(n.length<i)return null;let s=parseInt(process.env.FAST_CACHE_PARALLEL_WORKERS??"0",10),a=Math.min(s>0?s:Math.min(4,Math.max(1,ad().length-1)),n.length);if(a<2)return null;let o=n.map((g)=>fe.join(t,g)),c=Math.max(0,parseFloat(process.env.FAST_CACHE_FIRST_FRAME_FRACTION??"0.5")||0),l=process.env.FAST_CACHE_PARALLEL_BALANCE!=="0",d,u=[];if(l){let g=o.map(Sd);d=Ad(o,g,a,c);let b=new Map;o.forEach((w,k)=>b.set(w,g[k])),u=d.map((w)=>w.reduce((k,y)=>k+(b.get(y)??0),0))}else{let g=Math.ceil(n.length/a);d=[];for(let b=0;b<n.length;b+=g)d.push(o.slice(b,b+g))}return{root:t,rootStat:r,children:n,groups:d,estimatedBytes:u}}async function*Cd(e,t){let r=t===void 0?Ar(e):t;if(!r){yield*Zr(e);return}let{root:n,rootStat:i,groups:s}=r,a=rd(fe.join(od(),"fast-cache-frag-")),o=process.env.FAST_CACHE_FRAGMENT_SCRIPT||"",c=o?[o,"--write-fragment"]:["--write-fragment"],l=s.map((d,u)=>{let g=fe.join(a,`${u}.tar`),b=fe.join(a,`${u}.hardlinks.json`),w=sd(process.execPath,[...c,g,e.workspace,...d],{env:{...process.env,FAST_CACHE_DEFERRED_HARDLINKS:b},stdio:["ignore","ignore","pipe"]}),k=[];w.stderr?.on("data",(m)=>k.push(m));let y=new Promise((m,E)=>{w.on("error",E),w.on("exit",(S)=>m(S??1))});return{child:w,output:g,sidecar:b,exited:y,stderr:k}});try{let d=Jt(n,e.workspace),u={name:d.endsWith("/")?d:`${d}/`,mode:i.mode&4095,uid:i.uid,gid:i.gid,size:0,mtime:at(i),type:"dir",linkname:"",uname:"",gname:"",devmajor:0,devminor:0},g=pt(u,{paxPrefix:fe.basename(u.name)||"entry"});for(let k of g.preamble)yield k;yield g.header;for(let k of l){let y=await k.exited;if(y!==0)throw Error(`Save fragment failed (${y}): ${Buffer.concat(k.stderr).toString("utf8").slice(-2e3)}`);let m=js(k.output);for await(let E of m)yield E;Ks(k.output,{force:!0})}let b=[],w=vd();for(let k of l){let y=ri(k.sidecar);Qr(w,y.stats);for(let m of y.linkedPaths)b.push(m)}if(b.length)yield*ti(e,b,w);if(w.entries++,w.directories+=1,e.emitEnd!==!1)yield gt;h("parallelFragments",s.length),h("deferredHardlinks",w.hardlinks),e.onStats?.(w)}finally{for(let d of l)if(d.child.exitCode===null)d.child.kill("SIGKILL");Ks(a,{recursive:!0,force:!0})}}function ni(e,t){if(Jr()!==null&&$s(e))return Xn(qs(e));if((process.platform==="linux"||process.platform==="darwin")&&e.roots.length===1&&process.env.FAST_CACHE_PARALLEL_SAVE!=="0")return Xn(Cd(e,t));return Zr(e)}var dd=1048576,ld=64,ei=61440,ud=16384,fd=32768,hd=40960,gd,Xr;var en=Ye(()=>{Me();qn();Vs();yr();gd=process.platform==="darwin"?{2:"ENOENT",12:"ENOMEM",13:"EACCES",20:"ENOTDIR",22:"EINVAL",24:"EMFILE",55:"ENOBUFS",62:"ELOOP",63:"ENAMETOOLONG"}:{2:"ENOENT",12:"ENOMEM",13:"EACCES",20:"ENOTDIR",22:"EINVAL",24:"EMFILE",36:"ENAMETOOLONG",40:"ELOOP",105:"ENOBUFS"};Xr=Ys.O_RDONLY|(Ys.O_NOFOLLOW??0)});import{createWriteStream as bu,writeFileSync as ku}from"node:fs";async function ho(e,t,r){let n=performance.now(),i=process.cpuUsage(),s=bu(e,{highWaterMark:1048576}),a=process.env.FAST_CACHE_DEFERRED_HARDLINKS,o=[],c,l={workspace:t,roots:r,disjointRoots:!0,deferLinkedPath:a?(b)=>o.push(b):void 0,emitEnd:!1,onStats:(b)=>{c=b}},d=process.env.FAST_CACHE_FRAGMENT_COMPRESSION,u=Zr(l),g=d==="zstd"||d==="gzip"?Ct(u,d==="gzip"?"gzip":"zstd-without-long"):u;try{for await(let b of g)if(!s.write(b))await new Promise((w,k)=>{s.once("drain",w),s.once("error",k)})}finally{await new Promise((b,w)=>s.end((k)=>k?w(k):b()))}if(a){let b=process.cpuUsage(i);ku(a,JSON.stringify({linkedPaths:o,cpuUserMs:b.user/1e3,cpuSystemMs:b.system/1e3,wallMs:performance.now()-n,stats:c??{entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0}}))}}var mo=Ye(()=>{en();_t();ze()});it();Me();it();Me();function ko(){let e=process.env.GITHUB_SERVER_URL;if(!e)return!1;let t=new URL(e).hostname.toLowerCase();return t!=="github.com"&&![".ghe.com",".localhost"].some((r)=>t.endsWith(r))}function Wt(){if(ko())return"v1";return process.env.ACTIONS_CACHE_SERVICE_V2?"v2":"v1"}function Fr(){if(Wt()==="v2")return process.env.ACTIONS_RESULTS_URL||"";return process.env.ACTIONS_CACHE_URL||process.env.ACTIONS_RESULTS_URL||""}function Pr(e=process.env,t=process.platform){return t==="linux"&&e.GITHUB_ACTIONS==="true"&&e.RUNNER_ENVIRONMENT==="github-hosted"}function Gi(e=process.env,t=process.platform){return t==="darwin"&&e.GITHUB_ACTIONS==="true"&&e.RUNNER_ENVIRONMENT==="github-hosted"}function qi(e=process.env,t=process.platform){return t==="win32"&&e.GITHUB_ACTIONS==="true"&&e.RUNNER_ENVIRONMENT==="github-hosted"}function Sn(){if(Wt()==="v2")return!!process.env.ACTIONS_RESULTS_URL;return!!process.env.ACTIONS_CACHE_URL}var Vi=["none","read","write","write-only"];function zt(){return(process.env.ACTIONS_CACHE_MODE||"").trim().toLowerCase()}function Yi(e=zt()){if(!Vi.includes(e))return!0;return e==="read"||e==="write"}function Ki(e=zt()){if(!Vi.includes(e))return!0;return e==="write"||e==="write-only"}function ht(){let e=process.env.ACTIONS_RUNTIME_TOKEN;if(!e)throw Error("Unable to get the ACTIONS_RUNTIME_TOKEN env variable");return e}it();ze();Je();Me();_t();import*as un from"node:path";Je();Me();yr();import{spawnSync as Zo}from"node:child_process";import{chmodSync as Qo,closeSync as ws,constants as et,fchmodSync as bs,futimesSync as ks,lstatSync as Hr,mkdirSync as ec,openSync as $r,realpathSync as Es,unlinkSync as tc,utimesSync as rc,writeSync as vs,writevSync as nc}from"node:fs";import{copyFile as ic,link as sc,lstat as Mt,lutimes as ac,mkdir as oc,open as Fn,realpath as Pn,symlink as cc,unlink as Lt}from"node:fs/promises";import{availableParallelism as dc,cpus as lc}from"node:os";import*as ae from"node:path";import{mkdtempSync as Uo,rmSync as Wo,writeFileSync as zo}from"node:fs";import{createRequire as Ho}from"node:module";import{tmpdir as $o}from"node:os";import{join as us}from"node:path";import{Worker as Go}from"node:worker_threads";var Rn=`// Linux x86-64 ABI. Compiled in memory by Bun's bundled TCC; no system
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
`;var ls=`// macOS implementation of the batched small-file writer. The batch layout is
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
`;var qo=Ho(import.meta.url),Vo=`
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
`,fs=16,hs=16,Yo=1,Ko=2,Nn=2147483647;function zr(e,t){if(!Number.isSafeInteger(e)||e<0||e>Nn-(t-1))throw Error("write batch too large");return e+t-1&~(t-1)}function ms(e){return Number.isInteger(e)&&e>=0&&e<=4294967295}function ps(){if(process.platform!=="linux"||process.arch!=="x64"||typeof Bun>"u")return;let e;try{let{cc:t}=qo("bun:ffi");e=Uo(us($o(),"fast-cache-"));let r=us(e,"write.c");return zo(r,Rn,{flag:"wx"}),t({source:r,symbols:{writeBatch:{args:["ptr","i32"],returns:"i32"}}})}catch{return}finally{if(e)Wo(e,{recursive:!0,force:!0})}}function gs(e,t){let r=ys(t),n=Buffer.from(r),i=new DataView(r),s;try{s=e.symbols.writeBatch(n,r.byteLength)}catch{s=void 0}return{buffer:n,dataOffset:i.getUint32(4,!0),results:new Int32Array(r,i.getUint32(8,!0),t.length),status:s}}function ys(e){let t=e.length,r=0,n=0,i=0;for(let y of e){if(y.path.includes("\x00"))throw Error("write path contains NUL");if(!Number.isSafeInteger(y.size)||y.size<0||y.size>Nn)throw Error("invalid write job size");if(!Number.isInteger(y.mode)||y.mode<0||y.mode>65535)throw Error("invalid write job mode");let m=0;for(let E of y.chunks)if(m+=E.length,!Number.isSafeInteger(m)||m>y.size)throw Error("write job chunk size mismatch");if(m!==y.size)throw Error("write job chunk size mismatch");if(r+=Buffer.byteLength(y.path)+1,n+=y.size,n>Nn)throw Error("write batch too large");if(!ms(y.mtime))i++}let s=fs+t*hs,a=zr(s+r,8),o=zr(a+n,4),c=zr(o+t*4,8),l=new ArrayBuffer(zr(c+i*8,8)),d=new DataView(l),u=new Uint8Array(l),g=Buffer.from(l);d.setUint32(0,t,!0),d.setUint32(4,a,!0),d.setUint32(8,o,!0);let b=s,w=a,k=c;for(let y=0;y<t;y++){let m=e[y],E=fs+y*hs,S=Buffer.byteLength(m.path),v=ms(m.mtime);if(g.write(m.path,b,S,"utf8"),u[b+S]=0,d.setUint32(E,b,!0),d.setUint32(E+4,m.size,!0),d.setUint16(E+8,m.mode,!0),v)d.setUint16(E+10,m.size>0?Yo:0,!0),d.setUint32(E+12,m.mtime,!0);else d.setUint16(E+10,Ko,!0),d.setUint32(E+12,k,!0),d.setFloat64(k,m.mtime,!0),k+=8;b+=S+1;for(let T of m.chunks)u.set(T,w),w+=T.length;m.chunks.length=0}return l}var Jo=1048576,jo=67108864,Xo=256;class On{workers=[];queue=[];batchSize;maxPending;maxPendingBytes;capacityWaiters=[];pending=0;pendingBytes=0;closed=!1;diag;constructor(e,t={}){let r=t.wide===!0,n=Math.max(1,e);if(this.diag=process.env.FAST_CACHE_WRITE_DIAG==="1"?{workers:n,batchSize:0,enqueuedJobs:0,queueDepthMax:0,pendingMax:0,capacityWaits:0,capacityWaitMs:0,dispatchBatches:0,workerBatchCount:0,workerBatchMs:0,workerBatchMaxMs:0,workerFiles:0,workerJsFiles:0,workerNativeFiles:0,workerOverwrites:0,workerUnlinks:0,workerChmods:0,workerFutimens:0,workerCreateMs:0,workerWriteMs:0,workerMetaMs:0,workerCloseMs:0,postMessageMs:0,closeWaitMs:0}:void 0,this.batchSize=Math.max(1,t.batchSize??(r?Xo:process.platform==="linux"?64:32)),this.maxPending=Math.max(1,t.maxPending??(r?1024:256)),this.maxPendingBytes=r?jo:Number.POSITIVE_INFINITY,this.diag)this.diag.batchSize=this.batchSize;for(let i=0;i<n;i++)try{let s=process.env.FAST_CACHE_NATIVE_WRITE,a=new Go(Vo,{eval:!0,workerData:typeof Bun>"u"?void 0:process.platform==="linux"&&process.arch==="x64"?s==="0"?void 0:Rn:process.platform==="darwin"&&s==="1"?ls:void 0}),o={worker:a,busy:!1,dead:!1,jobs:[]};a.on("message",(l)=>{if(this.diag){if(o.dispatchStartedAt!==void 0){let g=performance.now()-o.dispatchStartedAt;this.diag.workerBatchCount++,this.diag.workerBatchMs+=g,this.diag.workerBatchMaxMs=Math.max(this.diag.workerBatchMaxMs,g),o.dispatchStartedAt=void 0}let u=l.__diag;if(u)this.diag.workerFiles+=u.files??0,this.diag.workerJsFiles+=u.jsFiles??0,this.diag.workerNativeFiles+=u.nativeFiles??0,this.diag.workerOverwrites+=u.overwrites??0,this.diag.workerUnlinks+=u.unlinks??0,this.diag.workerChmods+=u.chmods??0,this.diag.workerFutimens+=u.futimens??0,this.diag.workerCreateMs+=u.createMs??0,this.diag.workerWriteMs+=u.writeMs??0,this.diag.workerMetaMs+=u.metaMs??0,this.diag.workerCloseMs+=u.closeMs??0}let d=o.jobs;o.jobs=[],o.busy=!1;for(let u=0;u<d.length;u++){let g=l[u];d[u].onDone(g===void 0?void 0:Error(g)),this.pending--,this.pendingBytes-=d[u].job.size}this.wakeCapacity(),this.dispatch()});let c=(l)=>{o.dead=!0;for(let d of o.jobs)d.onDone(l),this.pending--,this.pendingBytes-=d.job.size;if(o.jobs=[],o.busy=!1,!this.available)this.failQueued(l);this.wakeCapacity(),this.dispatch()};a.on("error",c),a.on("exit",()=>c(Error("write worker exited"))),this.workers.push(o)}catch{break}}get available(){return!this.closed&&this.workers.some((e)=>!e.dead)}enqueue(e,t){if(!this.available){t(Error("write pool unavailable"));return}if(!this.hasCapacity(e.size))return this.waitForCapacity(e,t);if(this.pending++,this.pendingBytes+=e.size,this.queue.push({job:e,onDone:t}),this.diag)this.diag.enqueuedJobs++,this.diag.queueDepthMax=Math.max(this.diag.queueDepthMax,this.queue.length),this.diag.pendingMax=Math.max(this.diag.pendingMax,this.pending);this.dispatch()}hasCapacity(e){if(this.pending>=this.maxPending)return!1;return this.pending===0||this.pendingBytes+e<=this.maxPendingBytes}async waitForCapacity(e,t){while(this.available&&!this.hasCapacity(e.size))if(this.diag){let r=performance.now();this.diag.capacityWaits++,await new Promise((n)=>this.capacityWaiters.push({size:e.size,resolve:n})),this.diag.capacityWaitMs+=performance.now()-r}else await new Promise((r)=>this.capacityWaiters.push({size:e.size,resolve:r}));return this.enqueue(e,t)}wakeCapacity(){while(this.capacityWaiters.length>0&&this.hasCapacity(this.capacityWaiters[0].size))this.capacityWaiters.shift().resolve()}dispatch(){if(this.closed)return;for(let e of this.workers){if(e.busy||e.dead)continue;if(this.queue.length===0)return;let t=Math.min(this.batchSize,this.queue.length),r=0;for(let i=0;i<t;i++){let s=this.queue[i].job.size;if(i&&r+s>Jo){t=i;break}r+=s}if(process.platform==="linux"&&t<this.queue.length){let i=this.queue[t].job.path,s=i.slice(0,i.lastIndexOf("/")+1),a=t;while(a>t/2&&this.queue[a-1].job.path.startsWith(s))a--;if(a>t/2)t=a}let n=this.queue.splice(0,t);if(e.busy=!0,e.jobs=n,this.diag)this.diag.dispatchBatches++,e.dispatchStartedAt=performance.now();try{let i=ys(n.map((s)=>s.job));if(this.diag){let s=performance.now();e.worker.postMessage(i,[i]),this.diag.postMessageMs+=performance.now()-s}else e.worker.postMessage(i,[i])}catch(i){if(this.diag)e.dispatchStartedAt=void 0;e.busy=!1,e.jobs=[];for(let s of n)s.onDone(i),this.pending--,this.pendingBytes-=s.job.size;this.wakeCapacity()}}}failQueued(e){for(let t of this.queue.splice(0))t.onDone(e),this.pending--,this.pendingBytes-=t.job.size}diagnostics(){return this.diag?{...this.diag}:void 0}async close(){let e=this.diag?performance.now():0;if(this.closed=!0,this.failQueued(Error("write pool closed")),this.wakeCapacity(),await Promise.allSettled(this.workers.map((t)=>t.worker.terminate())),this.diag)this.diag.closeWaitMs=performance.now()-e;this.workers.length=0}}var Bn=new Map,Ss=!1;function Dn(e){if(!Ss)Ss=!0,process.on("exit",()=>{for(let[n,i]of Bn)process.stderr.write(`leaked FileHandle fd=${n}
${i}
`)});let t=e.fd;Bn.set(t,Error(`opened fd ${t}`).stack??"");let r=e.close.bind(e);return e.close=async()=>(Bn.delete(t),r()),e}var uc=16777216,Gr=Promise.resolve(),As=64,fc=128,Cs=4e4,hc=1048576,qr=4194304,mc=4194304,Vr=/(?:^|\/)\.{1,2}(?:\/|$)|^\/|\/\/|\/$|\0/,In=et.O_NOFOLLOW??0,pc=8,gc="/usr/bin/chattr";function yc(e,t){if(process.platform!=="linux")return{status:null,error:Error("chattr is only available on Linux")};let r=Zo(e,t,{stdio:"ignore",windowsHide:!0});return{status:r.status,error:r.error}}function qt(){return process.platform==="win32"}function wc(e){let t=e.replace(/\//g,"\\");if(/^(\\\\[?.]\\)/.test(t)||t.includes("\\\\.\\"))return"Unsafe Windows device path";let r=t.split("\\");for(let n=0;n<r.length;n++){let i=r[n];if(!i||i==="."||i==="..")continue;if(i.endsWith(".")||i.endsWith(" "))return"Unsafe Windows path component";let s=n===0&&/^[a-zA-Z]:$/.test(i);if(!s&&i.includes(":"))return"Unsafe Windows path component";if(s)continue;let a=i.split(".")[0].toLowerCase();if(/^(con|prn|aux|nul|com[1-9]|lpt[1-9])$/.test(a))return"Reserved Windows device name"}return}function bc(e){let t=ae.resolve(e);if(qt())t=t.toLowerCase();return t}function Oe(e,t){let r=e,n=t;if(qt())r=r.toLowerCase(),n=n.toLowerCase();if(r===n)return!0;let i=n.endsWith(ae.sep)?n:`${n}${ae.sep}`;return r.startsWith(i)}class Un{destination;allowedRoots;concurrency;maxBuffered;umask;signal;onEntry;onWarning;deferDirectoryMetadata;blockedSymlinks;fastTar;onDeferredHardlink;state="header";remainder=Buffer.alloc(0);parsedBytes=0;currentFile;remainingData=0;remainingPadding=0;fileWritten=0;meta;pendingPax;globalPax=new Map;pendingLongName;pendingLongLink;activeFiles=0;pendingFiles=0;completedFiles=0;gcEvery=Math.max(0,parseInt(process.env.FAST_CACHE_GC_EVERY??"10000",10));bufferedBytes=0;slotWaiters=[];bufferWaiters=[];drainWaiters=[];firstError;dirSafe=new Set;lastDir="";lastDirSync="";dirPromises=new Map;symlinkParents=new Set;canonicalRootsPromise;canonicalRootsSyncCache;syncLimit;writeWorkers;writeWorkersAuto;wide=!1;archiveBytes;smallFiles=0;writePool;pendingHardlinks=[];hardlinkConcurrency;hardlinkSourceMs=0;hardlinkSafetyMs=0;hardlinkTargetPrepMs=0;hardlinkLinkMs=0;finishWriterWaitMs=0;finishHardlinkMs=0;finishDirMetaMs=0;openHandles=0;dirMeta=new Map;inlineJobs=[];inlineNative;inlineNativeChecked=!1;inlineFiles=0;inlineBytes=0;inlineHostCache;noatimeRoots;noatimeSpawn;onDirectoryCreated;noatimeCalls=0;noatimeWarned=!1;skipIdentical;cloneHardlinks;fastParent;onFirstFileStart;onFirstFileOpen;firstFileStarted=!1;firstFileOpened=!1;stats={entries:0,files:0,directories:0,symlinks:0,hardlinks:0,skipped:0,identicalSkipped:0,fileBytes:0,maxBufferedBytes:0,maxActiveFiles:0,inlineNativeFiles:0,noatimeRoots:0};constructor(e){this.destination=ae.resolve(e.destination);let t=[this.destination,...e.allowedRoots??[]].map(bc);this.allowedRoots=[...new Set(t)],this.concurrency=Math.max(1,e.concurrency??64),this.maxBuffered=Math.max(1048576,e.maxBufferedBytes??134217728),this.umask=e.umask??process.umask(),this.signal=e.signal,this.onEntry=e.onEntry,this.onWarning=e.onWarning,this.deferDirectoryMetadata=e.deferDirectoryMetadata===!0,this.blockedSymlinks=(e.blockedSymlinks??[]).map((c)=>ae.isAbsolute(c)?ae.normalize(c):ae.resolve(this.destination,c)),this.fastTar=e.fastTar===!0,this.onDeferredHardlink=e.onDeferredHardlink;let r=parseInt(process.env.FAST_CACHE_HARDLINK_CONCURRENCY??"",10);this.hardlinkConcurrency=Number.isFinite(r)&&r>0?Math.min(64,Math.floor(r)):Math.min(32,this.concurrency);let n=e.noatimeRoots;this.noatimeRoots=n&&n.length>0?new Set(n.map((c)=>ae.resolve(c))):void 0,this.noatimeSpawn=e.noatimeSpawn??yc,this.onDirectoryCreated=e.onDirectoryCreated,this.skipIdentical=e.skipIdentical??process.env.FAST_CACHE_SKIP_IDENTICAL==="1",this.cloneHardlinks=e.cloneHardlinks??process.env.FAST_CACHE_CLONE_HARDLINKS==="1",this.fastParent=e.fastParent??process.env.FAST_CACHE_FAST_PARENT==="1",this.onFirstFileStart=e.onFirstFileStart,this.onFirstFileOpen=e.onFirstFileOpen;let i=process.platform==="win32"?4:process.platform==="darwin"?4:process.platform==="linux"?2:0,s=process.env.FAST_CACHE_WRITE_WORKERS;this.writeWorkersAuto=s===void 0||s==="auto";let a=Math.max(0,parseInt(s&&s!=="auto"?s:String(i),10));this.writeWorkers=a;let o=process.env.FAST_CACHE_SYNC_EXTRACT_LIMIT;this.syncLimit=o!==void 0?Math.max(0,parseInt(o,10)):a>0?262144:0}checkAllowedResolved(e,t){if(e.includes("\x00"))throw new Q(`Tar entry contains a NUL byte: ${JSON.stringify(t)}`);if(qt()){if(/^[a-zA-Z]:/.test(t)||t.startsWith("//")||t.startsWith("\\\\")){if(!this.allowedRoots.some((r)=>Oe(e,r)))throw new Q(`Tar entry escapes allowed roots: ${t}`)}}if(!this.allowedRoots.some((r)=>Oe(e,r)))throw new Q(`Tar entry escapes allowed roots: ${t}`)}resolveEntryTarget(e){if(!e)throw new Q("Tar entry has an empty name");if(qt()){let r=wc(e);if(r)throw new Q(`${r}: ${e}`)}let t;if(ae.sep==="/"&&this.destination!=="/"&&!Vr.test(e))t=`${this.destination}/${e}`;else if(this.fastParent&&ae.sep==="/"&&e.startsWith("/")&&!Vr.test(e)&&this.allowedRoots.some((r)=>e===r||e.startsWith(`${r}/`)))t=e;else if(this.fastParent&&ae.sep==="\\"&&!e.includes("\\")&&!Vr.test(e)&&!/^[a-zA-Z]:/.test(e))t=`${this.destination}\\${e.replace(/\//g,"\\")}`;else if(this.fastParent&&ae.sep==="\\"&&/^[a-zA-Z]:\//.test(e)&&!e.includes("\\")&&!Vr.test(e)){let r=e.replace(/\//g,"\\");if(this.allowedRoots.some((n)=>Oe(r,n)))t=r}if(t===void 0){let r=qt()?e.replace(/\//g,"\\"):e;t=ae.isAbsolute(r)?ae.normalize(r):ae.resolve(this.destination,r),this.checkAllowedResolved(t,e)}for(let r of this.blockedSymlinks)if(t!==r&&Oe(t,r))throw new Q(`Tar entry is below an archive symlink: ${e}`);return t}isBoundaryOrAncestor(e){if(Oe(this.destination,e))return!0;for(let t of this.allowedRoots)if(Oe(t,e))return!0;return!1}get openFileHandles(){return this.openHandles}writePoolDiagnostics(){return this.writePool?.diagnostics()}setFastTar(e){this.fastTar=e,this.refreshWide()}setArchiveBytes(e){this.archiveBytes=e,this.refreshWide()}adaptiveLargeFramed(){return this.writeWorkersAuto&&this.fastTar&&this.archiveBytes!==void 0&&this.archiveBytes>=mc&&process.platform==="linux"&&process.arch==="x64"&&typeof Bun<"u"&&dc()>=4}refreshWide(){this.wide=this.adaptiveLargeFramed()}workerCount(){if(!this.adaptiveLargeFramed())return this.writeWorkers;return Math.max(this.writeWorkers,4)}canonicalRoots(){return this.canonicalRootsPromise??=(async()=>{let e=[];for(let t of this.allowedRoots)try{e.push(await Pn(t))}catch{e.push(t)}return e})(),this.canonicalRootsPromise}canonicalRootsSync(){if(!this.canonicalRootsSyncCache){let e=[];for(let t of this.allowedRoots)try{e.push(Es(t))}catch{e.push(t)}this.canonicalRootsSyncCache=e}return this.canonicalRootsSyncCache}ensureParentSync(e){if(!this.wide||ae.sep!=="/"){this.ensureDirSync(this.parentPath(e));return}let t=e.lastIndexOf("/");if(t<=0){this.ensureDirSync(ae.dirname(e));return}let r=e.slice(0,t);if(this.hasSymlinkAncestor(r))throw new Q(`Refusing to write through archive-created symlink: ${r}`);if(r===this.lastDirSync)return;if(this.dirSafe.has(r)){this.lastDirSync=r;return}this.ensureDirSync(r)}hasSymlinkAncestor(e){if(this.symlinkParents.size===0)return!1;for(let t of this.symlinkParents)if(Oe(e,t))return!0;return!1}invalidateDirectoryState(e){let t=ae.resolve(e),r=(n)=>{let i=ae.resolve(n);return i===t||Oe(i,t)};for(let n of[...this.dirSafe])if(r(n))this.dirSafe.delete(n);if(this.lastDirSync&&r(this.lastDirSync))this.lastDirSync="";if(this.lastDir&&r(this.lastDir))this.lastDir="";for(let n of[...this.dirPromises.keys()])if(r(n))this.dirPromises.delete(n);for(let n of[...this.dirMeta.keys()])if(r(n))this.dirMeta.delete(n)}async drainPendingFiles(){this.flushInline();while(this.pendingFiles>0)await new Promise((e)=>this.drainWaiters.push(e))}maybeApplyNoatime(e){if(!this.noatimeRoots?.has(e))return;if(this.noatimeCalls>=pc)return;this.noatimeCalls++;let t;try{t=this.noatimeSpawn(gc,["+A",e])}catch(r){t={status:null,error:r}}if(t.error||t.status!==0){if(!this.noatimeWarned){this.noatimeWarned=!0;let r=t.error?.message??`chattr exited with ${t.status}`;this.onWarning?.(`Could not set no-atime on ${e}: ${r}`)}return}this.stats.noatimeRoots++}notifyDirectoryCreated(e){if(!this.onDirectoryCreated)return;try{this.onDirectoryCreated(e)}catch{}}parentPath(e){if(!this.fastParent)return ae.dirname(e);let t=e.lastIndexOf(ae.sep);if(t<=0)return ae.dirname(e);if(qt()&&t===2&&e[1]===":")return e.slice(0,3);return e.slice(0,t)}ensureDirSync(e){if(e===this.lastDirSync&&(!this.fastParent||this.symlinkParents.size===0||!this.hasSymlinkAncestor(ae.resolve(e))))return;let t=ae.resolve(e);if(t===ae.parse(t).root){this.dirSafe.add(t),this.lastDirSync=e;return}if(this.hasSymlinkAncestor(t))throw new Q(`Refusing to write through archive-created symlink: ${t}`);if(this.dirSafe.has(t)){this.lastDirSync=e;return}let r=ae.dirname(t);if(r!==t)this.ensureDirSync(r);try{ec(t),this.dirSafe.add(t),this.lastDirSync=e,this.maybeApplyNoatime(t),this.notifyDirectoryCreated(t);return}catch(i){if(i.code!=="EEXIST")throw i}let n=Hr(t);if(n.isSymbolicLink()){if(!this.isBoundaryOrAncestor(t)){let i=Es(t);if(!this.canonicalRootsSync().some((s)=>Oe(i,s)))throw new Q(`Directory symlink points outside allowed roots: ${t}`)}}else if(!n.isDirectory())throw new Q(`Expected a directory at ${t}`);this.dirSafe.add(t),this.lastDirSync=e}async ensureDir(e){if(e===this.lastDir&&(!this.fastParent||this.symlinkParents.size===0||!this.hasSymlinkAncestor(ae.resolve(e))))return;let t=ae.resolve(e);if(t===ae.parse(t).root){this.dirSafe.add(t),this.lastDir=e;return}if(this.hasSymlinkAncestor(t))throw new Q(`Refusing to write through archive-created symlink: ${t}`);if(this.dirSafe.has(t)){this.lastDir=e;return}let r=this.dirPromises.get(t);if(r)return r;let n=ae.dirname(t),i=(async()=>{if(n!==t)await this.ensureDir(n);try{await oc(t),this.dirSafe.add(t),this.lastDir=e,this.maybeApplyNoatime(t),this.notifyDirectoryCreated(t);return}catch(a){if(a.code!=="EEXIST")throw a}let s=await Mt(t);if(s.isSymbolicLink()){if(!this.isBoundaryOrAncestor(t)){let a=await Pn(t);if(!(await this.canonicalRoots()).some((c)=>Oe(a,c)))throw new Q(`Directory symlink points outside allowed roots: ${t}`)}}else if(!s.isDirectory())throw new Q(`Expected a directory at ${t}`);this.dirSafe.add(t),this.lastDir=e})();this.dirPromises.set(t,i);try{await i}finally{this.dirPromises.delete(t)}}async acquireSlot(){while(this.activeFiles>=this.concurrency)await new Promise((e)=>this.slotWaiters.push(e));if(this.activeFiles++,this.activeFiles>this.stats.maxActiveFiles)this.stats.maxActiveFiles=this.activeFiles}releaseSlot(){this.activeFiles--,this.slotWaiters.shift()?.()}async throttle(){while(this.bufferedBytes>this.maxBuffered)await new Promise((e)=>this.bufferWaiters.push(e))}notifyWrite(e){if(this.bufferedBytes-=e,this.bufferedBytes>this.stats.maxBufferedBytes)this.stats.maxBufferedBytes=this.bufferedBytes;if(this.bufferedBytes<=this.maxBuffered){let t=this.bufferWaiters.splice(0);for(let r of t)r()}}fail(e){if(!this.firstError)this.firstError=e}pendingFileDone(){if(this.pendingFiles--,this.completedFiles++,this.gcEvery>0&&this.completedFiles%this.gcEvery===0&&typeof globalThis.Bun?.gc==="function")globalThis.Bun.gc(!0);if(this.pendingFiles===0){let e=this.drainWaiters.splice(0);for(let t of e)t()}}identicalExisting(e,t,r){if(!this.skipIdentical)return!1;try{let n=Hr(t);if(n.isSymbolicLink()||!n.isFile())return!1;if(n.size!==e.size)return!1;if((n.mode&4095)!==(r&4095))return!1;return Math.floor(n.mtimeMs/1e3)===Math.floor(e.mtime)}catch{return!1}}startFile(e,t){if(!this.firstFileStarted)this.firstFileStarted=!0,this.onFirstFileStart?.();let r=(e.mode||420)&~this.umask,n={target:t,mode:r,mtime:e.mtime,size:e.size,chunks:[],buffered:0,written:0,needsChmod:!1,done:!1,sync:!1,ready:Gr,flushing:Gr};if(this.currentFile=n,this.fileWritten=0,this.remainingData=e.size,this.remainingPadding=(J-e.size%J)%J,this.pendingFiles++,this.identicalExisting(e,t,r)){n.skip=!0,this.stats.identicalSkipped++;return}let i=this.syncLimit>0&&e.size<=this.syncLimit;if(n.sync=i,i)return;let s=(async()=>{await this.ensureDir(this.parentPath(t)),await this.acquireSlot();let a=et.O_WRONLY|et.O_CREAT|et.O_EXCL|In;try{try{if(n.handle=Dn(await Fn(t,a,r)),this.openHandles++,!this.firstFileOpened)this.firstFileOpened=!0,this.onFirstFileOpen?.()}catch(o){let c=o.code;if(c==="EEXIST"||c==="ELOOP"){let l=await Mt(t).catch(()=>{return});if(l?.isDirectory()&&!l.isSymbolicLink())throw new Q(`Cannot replace directory with file: ${t}`);if(l){if(await Lt(t),this.invalidateDirectoryState(t),n.handle=Dn(await Fn(t,a,r)),this.openHandles++,!this.firstFileOpened)this.firstFileOpened=!0,this.onFirstFileOpen?.()}else if(n.handle=Dn(await Fn(t,a,r)),this.openHandles++,!this.firstFileOpened)this.firstFileOpened=!0,this.onFirstFileOpen?.()}else throw o}if((r&3584)!==0)n.needsChmod=!0}catch(o){throw this.fail(o),this.releaseSlot(),this.pendingFileDone(),o}})();n.ready=s,s.catch(()=>{})}async flushJob(e){if(e.chunks.length===0)return;if(await e.ready,!e.handle)throw new Q(`Failed to open ${e.target}`);let t=e.chunks;e.chunks=[];let r=e.buffered;e.buffered=0;try{if(t.length===1){let n=t[0];await e.handle.write(n,0,n.byteLength,null)}else{let n=e.handle;if(typeof n.writev==="function")await n.writev(t);else for(let i of t)await e.handle.write(i,0,i.byteLength,null)}}finally{this.notifyWrite(r)}}writeData(e){let t=this.currentFile;if(!t)throw new Q("Tar data appeared without a file header");if(t.skip){t.written+=e.byteLength;return}if(t.sync){t.chunks.push(e),t.buffered+=e.byteLength,t.written+=e.byteLength;return}return this.writeDataAsync(t,e)}async writeDataAsync(e,t){if(e.chunks.push(t),e.buffered+=t.byteLength,e.written+=t.byteLength,this.bufferedBytes+=t.byteLength,this.bufferedBytes>this.stats.maxBufferedBytes)this.stats.maxBufferedBytes=this.bufferedBytes;if(e.buffered>=4194304)e.flushing=e.flushing.then(()=>this.flushJob(e)),await e.flushing;if(this.bufferedBytes>this.maxBuffered)await this.throttle()}endFileData(){let e=this.currentFile;if(!e)return;if(this.currentFile=void 0,e.skip){if(e.written!==e.size)this.fail(new Q(`Truncated data for ${e.target}: expected ${e.size}, got ${e.written}`));this.pendingFileDone();return}if(e.sync){if(e.written!==e.size){this.fail(new Q(`Truncated data for ${e.target}: expected ${e.size}, got ${e.written}`)),this.pendingFileDone();return}if(this.writePool?.available){e.done=!0;try{return this.ensureParentSync(e.target),this.writePool.enqueue({path:e.target,chunks:e.chunks,size:e.size,mode:e.mode,mtime:e.mtime},this.workerDone)?.catch(this.workerDone)}catch(r){this.fail(r),this.pendingFileDone()}return}try{this.finishSyncFile(e)}catch(r){this.fail(r)}finally{this.pendingFileDone()}return}let t=(async()=>{await e.ready;try{if(await e.flushing,await this.flushJob(e),e.written!==e.size)throw new Q(`Truncated data for ${e.target}: expected ${e.size}, got ${e.written}`);if(e.handle){if(e.needsChmod)await e.handle.chmod(e.mode);let r=e.mtime<0?new Date(e.mtime*1e3):e.mtime;await e.handle.utimes(r,r)}}finally{if(e.handle){let r=e.handle;e.handle=void 0,await r.close().catch(()=>{return}),this.openHandles--}}})().catch((r)=>{this.fail(r)}).finally(()=>{this.releaseSlot(),this.pendingFileDone()})}workerDone=(e)=>{if(e)this.fail(e);this.pendingFileDone()};finishSyncFile(e){if(e.done)return;if(e.done=!0,e.written!==e.size)throw new Q(`Truncated data for ${e.target}: expected ${e.size}, got ${e.written}`);this.ensureParentSync(e.target);let t=et.O_WRONLY|et.O_CREAT|et.O_EXCL|In,r,n=!1;try{try{r=$r(e.target,t,e.mode)}catch(i){let s=i.code;if(s!=="EEXIST"&&s!=="ELOOP")throw i;let a=(()=>{try{return Hr(e.target)}catch{return}})();if(a?.isDirectory()&&!a.isSymbolicLink())throw new Q(`Cannot replace directory with file: ${e.target}`);if(a)tc(e.target),this.invalidateDirectoryState(e.target),r=$r(e.target,t,e.mode);else r=$r(e.target,t,e.mode)}if(!this.firstFileOpened)this.firstFileOpened=!0,this.onFirstFileOpen?.();if((e.mode&3584)!==0)n=!0;try{if(e.chunks.length===1)vs(r,e.chunks[0]);else if(e.chunks.length>1)try{nc(r,e.chunks)}catch(s){let a=s.code;if(a!=="ENOSYS"&&a!=="EINVAL"&&a!=="ENOTSUP")throw s;for(let o of e.chunks)vs(r,o)}if(n)bs(r,e.mode);let i=e.mtime<0?new Date(e.mtime*1e3):e.mtime;ks(r,i,i)}finally{ws(r)}}catch(i){throw i}}inlineHost(){if(this.inlineHostCache===void 0)this.inlineHostCache=process.platform==="linux"&&process.arch==="x64"&&typeof Bun<"u"&&/intel/i.test(lc()[0]?.model??"");return this.inlineHostCache}inlineEligible(){if(!this.fastTar||this.inlineFiles>=Cs)return!1;let e=this.archiveBytes;if(e===void 0||e<=0||e>hc)return!1;if(!this.writeWorkersAuto||this.syncLimit<=0)return!1;return this.inlineHost()}inlineNativeReady(){if(!this.inlineNativeChecked)this.inlineNativeChecked=!0,this.inlineNative=ps();return this.inlineNative!==void 0}inlineEntry(e){return!this.skipIdentical&&!this.onEntry&&e<=qr&&this.inlineEligible()&&this.inlineNativeReady()}enqueueInline(e){if(this.inlineBytes>0&&this.inlineBytes+e.size>qr)this.flushInline();if(this.inlineJobs.push(e),this.inlineBytes+=e.size,this.inlineFiles++,this.inlineBytes>=qr||this.inlineJobs.length>=fc||this.inlineFiles>=Cs)this.flushInline()}finishInlineJob(e,t){this.finishSyncFile({target:e.path,mode:e.mode,mtime:e.mtime,size:e.size,chunks:[t],buffered:t.byteLength,written:e.size,needsChmod:!1,done:!1,sync:!0,ready:Gr,flushing:Gr})}flushInline(){let e=this.inlineJobs;if(e.length===0)return;this.inlineJobs=[],this.inlineBytes=0;let t;try{t=gs(this.inlineNative,e)}catch(n){for(let i=0;i<e.length;i++)this.fail(n),this.pendingFileDone();return}if(t.status!==void 0&&t.status<0){let n=Error(`Invalid write batch layout (${t.status})`);for(let i=0;i<e.length;i++)this.fail(n),this.pendingFileDone();return}let r=t.dataOffset;for(let n=0;n<e.length;n++){let i=e[n],s=t.buffer.subarray(r,r+i.size);r+=i.size;let a=t.status===void 0?1:t.results[n];if(a===0){this.stats.inlineNativeFiles++,this.pendingFileDone();continue}if(a<0){this.fail(Error(`Cannot write ${i.path} (errno ${-a})`)),this.pendingFileDone();continue}try{this.finishInlineJob(i,s)}catch(o){this.fail(o)}this.pendingFileDone()}}async handleDirectory(e,t){if(this.syncLimit>0)this.ensureDirSync(t);else await this.ensureDir(t);if(this.stats.directories++,!this.deferDirectoryMetadata)this.dirMeta.set(t,{mode:e.mode,mtime:e.mtime})}async handleSymlink(e,t){if(await this.ensureDir(this.parentPath(t)),await this.drainPendingFiles(),this.isBoundaryOrAncestor(t))throw new Q(`Cannot replace a trusted path boundary with symlink: ${t}`);try{let r=await Mt(t);if(r.isDirectory()&&!r.isSymbolicLink())throw new Q(`Cannot replace directory with symlink: ${t}`);await Lt(t),this.invalidateDirectoryState(t)}catch(r){if(r.code!=="ENOENT")throw r}await cc(e.linkname,t);try{await ac(t,e.mtime,e.mtime)}catch(r){let n=r.code;if(n!=="ENOSYS"&&n!=="EPERM"&&n!=="ENOTSUP")throw r}this.invalidateDirectoryState(t),this.symlinkParents.add(t),this.stats.symlinks++}async handleHardlink(e,t){let r=this.resolveEntryTarget(e.linkname);await this.ensureDir(this.parentPath(t)),this.pendingHardlinks.push({target:t,linkTarget:r}),this.stats.hardlinks++}async handleEntry(e){if(this.stats.entries++,this.onEntry?.(e),!this.fastTar&&e.sparse)throw new Q(`Sparse tar entries are not supported: ${e.name}`);if(e.type==="pax"||e.type==="globalPax"||e.type==="longname"||e.type==="longlink")return;let t;try{t=this.resolveEntryTarget(e.name)}catch(r){throw r}switch(e.type){case"dir":await this.handleDirectory(e,t);return;case"symlink":await this.handleSymlink(e,t);return;case"hardlink":await this.handleHardlink(e,t);return;case"fifo":case"char":case"block":this.stats.skipped++,this.onWarning?.(`Skipping special file in cache archive: ${e.name}`);return;case"file":this.startFile(e,t),this.stats.files++;return}}beginMeta(e){if(e.size>uc)throw new Q(`Tar metadata entry is too large (${e.size} bytes)`);if(this.meta={entry:e,remaining:e.size,padding:(J-e.size%J)%J,chunks:[],collected:0},this.state=e.size===0?"header":"meta",e.size===0)this.applyMeta()}applyMeta(){let e=this.meta;if(!e)return;this.meta=void 0;let t=Buffer.concat(e.chunks,e.collected);switch(e.entry.type){case"globalPax":{for(let[r,n]of Tn(t))this.globalPax.set(r,n);break}case"pax":{let r=new Map(this.globalPax);for(let[n,i]of Tn(t))r.set(n,i);this.pendingPax=r;break}case"longname":this.pendingLongName=t.toString("utf8").replace(/\0.*$/s,"");break;case"longlink":this.pendingLongLink=t.toString("utf8").replace(/\0.*$/s,"");break}}consumeMeta(e){let t=this.meta,r=Math.min(t.remaining,e.byteLength);if(r>0)t.chunks.push(Buffer.from(e.subarray(0,r))),t.collected+=r,t.remaining-=r;if(t.remaining===0)this.applyMeta(),this.remainingPadding=(J-t.collected%J)%J,this.state=this.remainingPadding>0?"padding":"header"}beginEntryFromHeader(e,t){let n=cs(e,this.parsedBytes-J,!this.fastTar).entry;if(this.fastTar){if(n.type==="globalPax"||n.type==="longname"||n.type==="longlink")throw new Q(`Fast archive contains unsupported metadata entry: ${n.type}`)}if(n.type==="pax"||n.type==="globalPax"||n.type==="longname"||n.type==="longlink"){this.beginMeta(n);return}if(this.pendingLongName!==void 0)n.name=this.pendingLongName;if(this.pendingLongLink!==void 0)n.linkname=this.pendingLongLink;if(this.pendingPax)n=ds(n,this.pendingPax);if(this.pendingLongName=void 0,this.pendingLongLink=void 0,this.pendingPax=void 0,!this.fastTar&&n.type==="file"&&n.sparse)throw new Q(`Sparse tar entries are not supported: ${n.name}`);if(this.remainingData=n.size,this.fileWritten=0,this.remainingPadding=(J-n.size%J)%J,n.type==="file"){this.startFile(n,this.resolveEntryTarget(n.name));let i=t-n.size-this.remainingPadding;if(!this.inlineEntry(n.size)&&!this.writePool&&this.writeWorkers>0&&this.currentFile?.sync&&(this.fastTar||++this.smallFiles>As||i>As*1024))this.writePool=new On(this.workerCount(),this.wide?{wide:!0}:void 0);if(this.stats.entries++,this.onEntry?.(n),this.stats.files++,this.state=n.size>0?"data":"padding",n.size===0)return this.endFileData()}else return this.state="padding",this.handleEntry(n)}async write(e){if(this.firstError)throw this.firstError;if(this.state==="done")return;this.signal?.throwIfAborted();try{let t=Buffer.isBuffer(e)?e:Buffer.from(e.buffer,e.byteOffset,e.byteLength),r=0;if(this.remainder.length>0){let n=J-this.remainder.length;if(t.length<n){this.remainder=Buffer.concat([this.remainder,t]);return}let i=Buffer.concat([this.remainder,t.subarray(0,n)]);if(this.remainder=Buffer.alloc(0),r=n,this.parsedBytes+=J,Ln(i)){this.state="done";return}if(this.inlineJobs.length>0)this.flushInline();let s=this.beginEntryFromHeader(i,t.length-r);if(s)await s}while(r<t.length){if(this.firstError)throw this.firstError;switch(this.state){case"header":{if(t.length-r<J){this.remainder=Buffer.from(t.subarray(r)),r=t.length;break}let i=!this.onEntry&&this.inlineEligible()&&this.inlineNativeReady();if(this.fastTar&&!this.onEntry&&!this.pendingPax&&!this.skipIdentical&&(i||this.writePool?.available)&&t[r+156]===48&&!t[r+345]){let o=He(t,r+124,12),c=r+J+Math.ceil(o/J)*J,l=i&&o<=qr;if(o>=0&&o<=this.syncLimit&&c<=t.length&&(l||this.writePool?.available)){let d=t.indexOf(0,r),u=t.toString("utf8",r,d<0?r+100:Math.min(r+100,d)),g=this.resolveEntryTarget(u);this.ensureParentSync(g);let b=He(t,r+100,8)&4095||420,w=He(t,r+136,12),k=t.subarray(r+J,r+J+o);if(this.stats.entries++,this.stats.files++,this.stats.fileBytes+=o,this.parsedBytes+=J,this.pendingFiles++,r=c,l){this.enqueueInline({path:g,chunks:[k],size:o,mode:b&~this.umask,mtime:w});break}let y=this.writePool.enqueue({path:g,chunks:[k],size:o,mode:b&~this.umask,mtime:w},this.workerDone);if(y)await y.catch(this.workerDone);break}}let s=t.subarray(r,r+J);if(r+=J,this.parsedBytes+=J,Ln(s)){this.state="done";break}if(this.inlineJobs.length>0)this.flushInline();let a=this.beginEntryFromHeader(s,t.length-r);if(a)await a;break}case"meta":{let n=this.meta.remaining;this.consumeMeta(t.subarray(r));let i=n-(this.meta?.remaining??0);if(r+=i,i===0&&this.state==="meta")r=t.length;break}case"data":{let n=t.length-r,i=Math.min(n,this.remainingData);if(i>0){if(this.currentFile){let s=this.writeData(t.subarray(r,r+i));if(s)await s;this.stats.fileBytes+=i}this.remainingData-=i,this.fileWritten+=i,r+=i}if(this.bufferedBytes>this.maxBuffered)await this.throttle();if(this.remainingData===0){if(this.state=this.remainingPadding>0?"padding":"header",this.state==="header"){let s=this.endFileData();if(s)await s}}break}case"padding":{let n=Math.min(t.length-r,this.remainingPadding);if(r+=n,this.remainingPadding-=n,this.remainingPadding===0){if(this.state="header",this.currentFile){let i=this.endFileData();if(i)await i}}break}case"done":r=t.length;break}}if(this.remainder.length>0);}catch(t){throw await this.closeCurrentAndWait().catch(()=>{return}),t}}async closeCurrentAndWait(){if(this.flushInline(),this.currentFile)await this.endFileData();while(this.pendingFiles>0)await new Promise((e)=>this.drainWaiters.push(e));await this.writePool?.close()}async finish(){let e=this.remainder.length>0&&this.state!=="done",t=this.state==="data"&&this.remainingData>0,r=this.state==="padding"&&this.remainingPadding>0,n=this.state==="meta"&&this.meta&&this.meta.remaining>0;if(e||t||r||n){if(await this.closeCurrentAndWait(),e)throw new Q(`Truncated tar header (${this.remainder.length} trailing bytes)`);if(t)throw new Q(`Truncated tar data (${this.remainingData} bytes missing)`);if(r)throw new Q(`Truncated tar padding (${this.remainingPadding} bytes missing)`);throw new Q(`Truncated tar metadata (${this.meta?.remaining??0} bytes missing)`)}let i=performance.now();await this.closeCurrentAndWait(),this.finishWriterWaitMs=performance.now()-i;let s=performance.now();await this.resolveHardlinks(),this.finishHardlinkMs=performance.now()-s;let a=performance.now();if(this.applyDirectoryMetadata(),this.finishDirMetaMs=performance.now()-a,xe())h("identicalSkipped",this.stats.identicalSkipped),h("skipIdentical",this.skipIdentical),h("cloneHardlinks",this.cloneHardlinks),h("fastParent",this.fastParent),h("finishWriterWaitMs",this.finishWriterWaitMs),h("finishHardlinkMs",this.finishHardlinkMs),h("finishDirMetaMs",this.finishDirMetaMs),h("hardlinkSourceMs",this.hardlinkSourceMs),h("hardlinkSafetyMs",this.hardlinkSafetyMs),h("hardlinkTargetPrepMs",this.hardlinkTargetPrepMs),h("hardlinkLinkMs",this.hardlinkLinkMs),h("hardlinkCount",this.pendingHardlinks.length),h("hardlinkConcurrency",this.hardlinkConcurrency);if(this.firstError)throw this.firstError;return this.stats}async checkHardlinkSource(e){let t=performance.now();for(let a of[...this.blockedSymlinks,...this.symlinkParents])if(Oe(e,a))throw new Q(`Hardlink target is below an archive symlink: ${e}`);let r;try{r=await Pn(e)}catch(a){if(a.code==="ENOENT")return this.hardlinkSafetyMs+=performance.now()-t,{status:"missing"};throw a}if(!(await this.canonicalRoots()).some((a)=>Oe(r,a)))throw new Q(`Hardlink target escapes allowed roots: ${e}`);this.hardlinkSafetyMs+=performance.now()-t;let i=performance.now(),s;try{s=await Mt(e,{bigint:!0})}catch(a){if(a.code==="ENOENT")return this.hardlinkSourceMs+=performance.now()-i,{status:"missing"};throw a}if(s.isSymbolicLink()||!s.isFile())throw new Q(`Hardlink source is not a regular file: ${e}`);return this.hardlinkSourceMs+=performance.now()-i,{status:"ok",dev:s.dev,ino:s.ino,size:s.size}}hardlinkPathsConflict(e,t){return e===t||Oe(e,t)||Oe(t,e)}hardlinksConflict(e,t){return this.hardlinkPathsConflict(e.target,t.target)||this.hardlinkPathsConflict(e.target,t.linkTarget)||this.hardlinkPathsConflict(t.target,e.linkTarget)}async resolveOneHardlink(e){try{let t=await this.checkHardlinkSource(e.linkTarget);if(t.status==="missing")return{status:"missing"};let r=performance.now();await this.ensureDir(this.parentPath(e.target));try{let s=await Mt(e.target);if(s.isDirectory()&&!s.isSymbolicLink())throw new Q(`Cannot replace directory with hardlink: ${e.target}`);await Lt(e.target),this.invalidateDirectoryState(e.target)}catch(s){if(s.code!=="ENOENT")throw s}this.hardlinkTargetPrepMs+=performance.now()-r;let n=performance.now();if(this.cloneHardlinks){await ic(e.linkTarget,e.target,et.COPYFILE_FICLONE??2);let s;try{s=await Mt(e.target,{bigint:!0})}catch(a){throw await Lt(e.target).catch(()=>{return}),a}if(s.isSymbolicLink()||!s.isFile()||s.size!==t.size)throw await Lt(e.target).catch(()=>{return}),new Q(`Clone source changed while copying: ${e.linkTarget}`);return this.hardlinkLinkMs+=performance.now()-n,{status:"linked"}}await sc(e.linkTarget,e.target);let i;try{i=await Mt(e.target,{bigint:!0})}catch(s){throw await Lt(e.target).catch(()=>{return}),s}if(i.isSymbolicLink()||!i.isFile()||i.dev!==t.dev||i.ino!==t.ino)throw await Lt(e.target).catch(()=>{return}),new Q(`Hardlink source changed while linking: ${e.linkTarget}`);return this.hardlinkLinkMs+=performance.now()-n,{status:"linked"}}catch(t){if(t.code==="ENOENT")return{status:"missing"};return{status:"error",error:t}}}async resolveHardlinks(){let e=this.pendingHardlinks,t=!0;while(e.length>0&&t){t=!1;let r=Array(e.length),n=[],i=0,s=-1,a,o=(l,d)=>{let u={index:l,item:d,promise:Promise.resolve()};u.promise=this.resolveOneHardlink(d).then((g)=>{if(r[l]=g,g.status==="error"){if(s<0||l<s)s=l,a=g.error}let b=n.indexOf(u);if(b>=0)n.splice(b,1)}),n.push(u)};try{while(i<e.length||n.length>0){while(i<e.length&&n.length<this.hardlinkConcurrency&&s<0){let l=e[i];if(n.some((d)=>this.hardlinksConflict(d.item,l)))break;o(i,l),i++}if(n.length===0)break;await Promise.race(n.map((l)=>l.promise))}}finally{if(n.length>0)await Promise.all(n.map((l)=>l.promise))}if(a)throw a;let c=[];for(let l=0;l<e.length;l++){let d=r[l];if(!d||d.status==="missing")c.push(e[l]);else if(d.status==="linked")t=!0}e=c}if(e.length>0){if(this.onDeferredHardlink){for(let r of e)this.onDeferredHardlink(r.target,r.linkTarget);return}throw new Q(`Unresolved hardlink targets: ${e.map((r)=>r.target).join(", ")}`)}}applyDirectoryMetadata(){let e=[...this.dirMeta].sort((t,r)=>r[0].length-t[0].length);for(let[t,r]of e)try{let n=(r.mode||493)&~this.umask,i=new Date(r.mtime*1e3),s=Hr(t);if(s.isSymbolicLink())continue;if(ae.sep!=="/"||!s.isDirectory()){if(ae.sep!=="/"){Qo(t,n),rc(t,i,i);continue}throw new Q(`Expected a directory at ${t}`)}let a=$r(t,et.O_RDONLY|(et.O_DIRECTORY??0)|In);try{bs(a,n),ks(a,i,i)}finally{ws(a)}}catch(n){if(n.code!=="ENOENT")throw n}}}Je();import{constants as Wn}from"node:fs";import{readdir as kc,realpath as Ec,stat as _s}from"node:fs/promises";import*as Hn from"node:os";import*as le from"node:path";var vc=/[*?[]/;function Vt(){let e=process.env.GITHUB_WORKSPACE;return e?le.resolve(e):process.cwd()}function Sc(e){if(e==="~")return Hn.homedir();if(e.startsWith("~/")||e.startsWith("~\\"))return le.join(Hn.homedir(),e.slice(2));return e}function xs(e){let t=e.trim();if(!t)return t;t=Sc(t);let r=t.split(/[\\/]+/);for(let n=0;n<r.length;n++){if(r[n]==="..")throw new Ie(`Invalid pattern '${e}'. Relative pathing '.' and '..' is not allowed.`);if(r[n]==="."&&n!==0)throw new Ie(`Invalid pattern '${e}'. Relative pathing '.' and '..' is not allowed.`)}return t}function Ms(e){let t=e.trim(),r=!1;while(t.startsWith("!"))r=!r,t=t.slice(1).trim();return{negate:r,value:t}}function Ls(e,t){return le.isAbsolute(e)?le.normalize(e):le.resolve(t,e)}function Ts(e){return vc.test(e)}function Ac(e,t){let r=Ls(xs(e),t),n=le.parse(r),s=r.slice(n.root.length).split(le.sep).filter(Boolean),a=[];for(let o of s){if(Ts(o))break;a.push(o)}return a.length>0?le.join(n.root,...a):n.root}function $n(e,t=Vt()){let r=new Set([le.resolve(t)]);for(let n of e){let{negate:i,value:s}=Ms(n);if(i||!s||s.startsWith("#"))continue;try{r.add(le.resolve(Ac(s,t)))}catch{}}return[...r]}function Cc(e){let t=e.replace(/\\/g,"/"),r="";for(let n=0;n<t.length;n++){let i=t[n];if(i==="*")if(t[n+1]==="*")if(n++,t[n+1]==="/")n++,r+="(?:.*/)?";else r+=".*";else r+="[^/]*";else if(i==="?")r+="[^/]";else if(i==="["){let s=n+1;if(t[s]==="!"||t[s]==="^")s++;if(t[s]==="]")s++;while(s<t.length&&t[s]!=="]")s++;if(s>=t.length)r+="\\[";else{let a=t.slice(n+1,s);if(a.startsWith("!"))a=`^${a.slice(1)}`;r+=`[${a}]`,n=s}}else if("\\^$+.|(){}".includes(i))r+=`\\${i}`;else r+=i}return new RegExp(`^${r}$`)}function Rs(e,t){let r=e.replace(/\\/g,"/"),n=t.replace(/\\/g,"/"),i=globalThis.Bun;if(i?.Glob)try{return new i.Glob(r).match(n)}catch{}return Cc(r).test(n)}async function _c(e,t){let r=globalThis.Bun;if(!r?.Glob)return xc(e,t);let n=[],i=new r.Glob(e);for await(let s of i.scan({cwd:t,dot:!0,onlyFiles:!1,followSymlinks:!1,absolute:!1}))n.push(s);return n}async function Ns(e,t,r,n,i){i?.throwIfAborted();let s;try{s=await Ec(e)}catch{s=e}if(n.has(s))return;n.add(s);let a;try{a=await kc(e,{withFileTypes:!0})}catch{return}for(let o of a){let c=le.join(e,o.name),l=le.relative(e,c).split(le.sep).join("/");if(Rs(t,l))r.push(c);if(o.isDirectory())await Ns(c,t,r,n,i)}}async function xc(e,t){let r=[];return await Ns(t,e.split(le.sep).join("/"),r,new Set),r}async function zn(e){try{return await _s(e),!0}catch{return!1}}async function Os(e,t=Vt(),r){let n=[],i=[];for(let c of e){if(!c)continue;let l=c.trim();if(!l||l.startsWith("#"))continue;let{negate:d,value:u}=Ms(l);if(!u)continue;let g=xs(u),b=Ls(g,t);if(d)i.push(b);else n.push(b)}let s=new Set;for(let c of n){r?.throwIfAborted();let l=le.parse(c),u=c.slice(l.root.length).split(le.sep).filter(Boolean),g=0;for(let m of u){if(Ts(m))break;g++}let b=g>0?le.join(l.root,...u.slice(0,g)):l.root;if(g===u.length){if(await zn(b))s.add(b);continue}let w=u.slice(g).join("/")||"**",k;try{k=await _s(b)}catch{continue}if(!k.isDirectory())continue;let y=await _c(w,b);for(let m of y){let E=le.resolve(b,m);if(await zn(E))s.add(E)}if(/(^|\/)\*\*$/.test(w)&&await zn(b))s.add(b)}let a=[];for(let c of[...s].sort()){let l=!1;for(let d of i)if(Rs(d,c)){l=!0;break}if(!l)a.push(c)}let o=a.map((c)=>{let l=le.relative(t,c);return l===""?".":l.split(le.sep).join("/")});return{roots:a,names:o,workspace:t}}var lf=Wn.S_IXUSR|Wn.S_IXGRP|Wn.S_IXOTH;ze();Me();_t();yr();en();import{createReadStream as na,createWriteStream as _d,mkdtempSync as xd,rmSync as ia,statSync as tn}from"node:fs";import{pipeline as Md}from"node:stream/promises";import{spawn as Ld}from"node:child_process";import*as Tt from"node:path";import{tmpdir as Td}from"node:os";function Rd(){return{entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0}}function Nd(e){let t=Buffer.allocUnsafe(8+e.byteLength);return t.writeUInt32LE(407710288,0),t.writeUInt32LE(e.byteLength,4),Buffer.from(e).copy(t,8),t}function tt(e){return Nd(Buffer.from(JSON.stringify(e),"utf8"))}var rn=new Uint8Array([81,42,77,24,0,0,0,0]);function ii(e){return e.byteLength>=4&&e[0]===80&&e[1]===42&&e[2]===77&&e[3]===24}function aa(e){return ii(e)||e.byteLength>=4&&e[0]===81&&e[1]===42&&e[2]===77&&e[3]===24}async function sa(e,t){async function*r(){yield*e}let n=[];for await(let i of Ct(r(),t))n.push(Buffer.from(i));return Buffer.concat(n)}function Od(e,t){let r=Jt(t.root,e.workspace);return{name:r.endsWith("/")?r:`${r}/`,mode:t.rootStat.mode&4095,uid:t.rootStat.uid,gid:t.rootStat.gid,size:0,mtime:at(t.rootStat),type:"dir",linkname:"",uname:"",gname:"",devmajor:0,devminor:0}}function Fd(e){let t=pt(e,{paxPrefix:Tt.basename(e.name)||"entry"});return[...t.preamble,t.header]}function oa(e,t,r){if(t==="gzip")return;let n=r===void 0?Ar(e):r;if(!n)return;return Pd(e,n)}async function*Pd(e,t){let r=Od(e,t),n=xd(Tt.join(Td(),"fast-cache-frame-")),i=process.env.FAST_CACHE_FRAGMENT_SCRIPT||"",s=i?[i,"--write-fragment"]:["--write-fragment"],a=t.groups.map((O,I)=>({index:I,group:O,output:Tt.join(n,`${I}.zst`),sidecar:Tt.join(n,`${I}.json`),stderr:[],settledBytes:0,readBytes:0,removed:!1,started:!1})),o=Rd(),c=[],l=0,d=0,u=0,g=4194304,b=0,w=0,k=0,y=0,m=0,E=0,S=0,v=0,T=0,A=[];function C(){if(!xe())return;let O=0;for(let I of a){if(I.removed)continue;try{O+=tn(I.output).size}catch{}}if(y++,O<=k)return;k=O;try{let I=process.memoryUsage();m=I.heapUsed,E=I.arrayBuffers,S=I.external,v=I.rss}catch{}}let V=Math.max(1,Math.min(a.length,parseInt(process.env.FAST_CACHE_FRAGMENT_CONCURRENCY??"0",10)||a.length)),D=0,z=0,Y=0,H=!1;function G(){while(!H&&Y<a.length&&D<V){let O=a[Y++];if(O.started=!0,D++,D>z)z=D;let I=Ld(process.execPath,[...s,O.output,e.workspace,...O.group],{env:{...process.env,FAST_CACHE_FRAGMENT_COMPRESSION:"zstd",FAST_CACHE_ZSTD_WORKERS:"0",FAST_CACHE_DEFERRED_HARDLINKS:O.sidecar},stdio:["ignore","ignore","pipe"]});O.child=I,I.stderr?.on("data",(te)=>O.stderr.push(te));let ie=new Promise((te,K)=>{I.on("error",K),I.on("exit",(F)=>te(F??1))});O.exited=ie,ie.then((te)=>{if(D--,te!==0)H=!0;else{try{O.settledBytes=tn(O.output).size}catch{O.settledBytes=0}if(b+=O.settledBytes,A.push(O.settledBytes),d+=O.settledBytes,d>u)u=d;C()}G()}).catch(()=>{D--,H=!0,G()})}}G();try{yield tt({t:"FCA",v:1});let I=await sa(Fd(r),"zstd-without-long");yield tt({t:"f",k:"root",n:I.byteLength}),yield I;for(let F of a){G();let N=F.exited;if(!N)throw Error(`Save fragment ${F.index} was never started`);let L=await N;if(L!==0)throw Error(`Save fragment failed (${L}): ${Buffer.concat(F.stderr).toString("utf8").slice(-2e3)}`);let ee=ri(F.sidecar);Qr(o,ee.stats),l+=(ee.cpuUserMs??0)+(ee.cpuSystemMs??0);for(let R of ee.linkedPaths)c.push(R);d-=F.settledBytes,F.settledBytes=0;let B=tn(F.output).size;yield tt({t:"f",k:"fragment",n:B}),C();let x=na(F.output),U=0;for await(let R of x){if(w+=R.byteLength,F.readBytes+=R.byteLength,R.byteLength>T)T=R.byteLength;if(U+=R.byteLength,U>=g)U=0,C();yield R}F.removed=!0,ia(F.output,{force:!0}),C()}if(c.length){let F=ti(e,c,o),N=Tt.join(n,"linked.zst");await Md(Ct(F,"zstd-without-long"),_d(N)),yield tt({t:"f",k:"links",n:tn(N).size}),yield*na(N)}let te=await sa([gt],"zstd-without-long");yield tt({t:"f",k:"tail",n:te.byteLength}),yield te,o.entries++,o.directories+=1,pe("archive.uncompressed",o.uncompressedBytes),e.onFileBytes?.(o.uncompressedBytes),yield tt({t:"end"}),h("parallelFragments",t.groups.length),h("frameEstimatedBytes",t.estimatedBytes),h("frameConcurrencyLimit",V),h("frameConcurrencyMax",z),h("deferredHardlinks",o.hardlinks),h("framedArchive",!0),h("frameWorkerCpuMs",l),h("frameOrderWaitMaxBytes",u),h("frameSpoolWrittenBytes",b),h("frameSpoolReadBytes",w),h("frameSpoolMaxBytes",k),h("frameSpoolSamples",y),h("frameSpoolMaxHeapUsedBytes",m),h("frameSpoolMaxArrayBuffersBytes",E),h("frameSpoolMaxExternalBytes",S),h("frameSpoolMaxRssBytes",v),h("frameSpoolMaxReadChunkBytes",T),h("frameSpoolFragmentBytes",A),e.onStats?.(o)}finally{for(let O of a)if(O.child&&O.child.exitCode===null)O.child.kill("SIGKILL");ia(n,{recursive:!0,force:!0})}}Me();_t();class nn{buffer=Buffer.alloc(0);iterator;constructor(e,t){this.iterator=async function*(){if(e.byteLength>0)yield e;yield*t}()[Symbol.asyncIterator]()}async read(e){while(this.buffer.byteLength<e){let r=await this.iterator.next();if(r.done)throw Error(`Framed archive ended ${e-this.buffer.byteLength} bytes early`);this.buffer=Buffer.concat([this.buffer,Buffer.from(r.value)])}let t=this.buffer.subarray(0,e);return this.buffer=this.buffer.subarray(e),t}async*take(e){let t=e;while(t>0){if(this.buffer.byteLength===0){let n=await this.iterator.next();if(n.done)throw Error(`Framed archive ended ${t} bytes early`);this.buffer=Buffer.from(n.value)}let r=Math.min(t,this.buffer.byteLength);yield this.buffer.subarray(0,r),this.buffer=this.buffer.subarray(r),t-=r}}async readExact(e){let t=Buffer.allocUnsafe(e),r=0;while(r<e){if(this.buffer.byteLength===0){let i=await this.iterator.next();if(i.done)throw Error(`Framed archive ended ${e-r} bytes early`);this.buffer=Buffer.from(i.value)}let n=Math.min(e-r,this.buffer.byteLength);this.buffer.copy(t,r,0,n),this.buffer=this.buffer.subarray(n),r+=n}return t}async drain(){this.buffer=Buffer.alloc(0);while(!(await this.iterator.next()).done);}}async function si(e){let t=await e.read(8),r=t.readUInt32LE(0);if(r<407710288||r>407710303)throw Error(`Expected a skippable frame, got magic 0x${r.toString(16)}`);let n=t.readUInt32LE(4);if(n>16777216)throw Error(`Framed archive metadata is too large: ${n} bytes`);let i=await e.read(n);return JSON.parse(i.toString("utf8"))}async function Bd(e,t){let r=Ir("zstd");if(!r)throw Error("Frame is not zstd compressed");let n=(async()=>{for await(let i of r)pe("decompressed",i.byteLength),await t.write(i)})();n.catch((i)=>r.destroy(i));try{for await(let i of e)if(!r.write(i))await $t(r);r.end(),await n}catch(i){throw r.destroy(i),await n.catch(()=>{return}),i}}async function ca(e,t,r){let n=new nn(e,t);while(!0){let i=await si(n);if(i.t==="f"){if(typeof i.n!=="number"||i.n<0)throw Error("Framed archive has an invalid frame length");await Bd(n.take(i.n),r);continue}if(i.t==="FCA")continue;await n.drain();return}}import{Worker as Dd}from"node:worker_threads";var Id=`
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
`;class ai{concurrency;workers=[];queue=[];nextId=1;closed=!1;constructor(e){this.concurrency=e;let t=Math.max(1,Math.floor(e));for(let r=0;r<t;r++){let n=new Dd(Id,{eval:!0}),i={worker:n,busy:!1,dead:!1};n.on("message",(s)=>this.onMessage(i,s)),n.on("error",(s)=>this.failWorker(i,s)),n.on("exit",(s)=>{if(!this.closed)this.failWorker(i,Error(`frame decode worker exited ${s}`))}),this.workers.push(i)}}get available(){return this.workers.filter((e)=>!e.dead).length}decode(e,t=!1){if(this.closed)return Promise.reject(Error("frame decoder pool is closed"));return new Promise((r,n)=>{this.queue.push({id:this.nextId++,input:e,discard:t,resolve:r,reject:n}),this.dispatch()})}dispatch(){if(this.closed)return;for(let e of this.workers){if(e.dead||e.busy)continue;let t=this.queue.shift();if(!t)return;e.busy=!0,e.job=t;try{let r=t.input;if(!(r.byteOffset===0&&r.byteLength===r.buffer.byteLength&&!(r.buffer instanceof SharedArrayBuffer))){let i=new Uint8Array(r.byteLength);i.set(r),r=i}e.worker.postMessage({id:t.id,input:r,discard:t.discard},[r.buffer])}catch(r){e.busy=!1,e.job=void 0,t.reject(r)}}}onMessage(e,t){let r=e.job;if(e.busy=!1,e.job=void 0,!r||t.id!==r.id)return;if(t.error!==void 0)r.reject(Error(String(t.error)));else r.resolve({output:t.output??null,bytes:Number(t.bytes)||0});this.dispatch()}failWorker(e,t){if(e.dead)return;e.dead=!0,e.busy=!1;let r=e.job;if(e.job=void 0,r?.reject(t),this.available===0)while(this.queue.length)this.queue.shift().reject(t);else this.dispatch()}async close(){if(this.closed)return;this.closed=!0;let e=Error("frame decoder pool closed");while(this.queue.length)this.queue.shift().reject(e);await Promise.all(this.workers.map(async(t)=>{t.dead=!0,t.job?.reject(e),t.job=void 0,await t.worker.terminate()}))}}async function da(e,t,r,n,i={}){let s=i.discard===!0;if(!s&&!r)throw Error("feedFramedStreamParallel needs a sink unless discard=true");let a=new nn(e,t),o=Math.max(1,n.concurrency+1),c=[],l=!1,d=!1,u,g,b,w=0,k=()=>{let v=g;g=void 0,v?.()},y=()=>{let v=b;b=void 0,v?.()},m=(async()=>{try{for(;;){if(l)return;let v=await si(a);if(v.t==="f"){if(typeof v.n!=="number"||v.n<0)throw Error("Framed archive has an invalid frame length");let T=await a.readExact(v.n);while(!l&&c.length>=o)await new Promise((V)=>{b=V});if(l)return;let A=w++,C=n.decode(T,s);C.catch(()=>{return}),c.push({index:A,promise:C}),k();continue}if(v.t==="FCA")continue;await a.drain();return}}catch(v){u=v}finally{d=!0,k()}})(),E=0,S=0;try{for(;;){if(c.length>0){let v=c.shift();if(c.length<o)y();let T=await v.promise;if(E++,S+=T.bytes,!s&&T.output)await r.write(T.output);continue}if(d){if(u)throw u;break}await new Promise((v)=>{g=v})}}finally{l=!0,y(),k(),await m.catch(()=>{return}),await Promise.allSettled(c.map((v)=>v.promise))}return{frames:E,decompressedBytes:S}}ze();import{createHash as Ud}from"node:crypto";import{accessSync as Wd,constants as zd,statSync as Hd}from"node:fs";import*as la from"node:path";function $d(e){let t=globalThis.Bun?.CryptoHasher;if(t)try{return new t("sha256").update(e).digest("hex")}catch{}return Ud("sha256").update(e).digest("hex")}function jt(e,t,r=!1,n=process.platform){let i=e.slice();if(t)i.push(t);if(n==="win32"&&!r)i.push("windows-only");return i.push(Ji),$d(i.join("|"))}function Gd(e){let t=process.env.PATH??"",r=process.platform==="win32"?";":":",n=process.platform==="win32"?(process.env.PATHEXT??".EXE;.CMD;.BAT;.COM").split(";"):[""];for(let i of t.split(r)){if(!i)continue;for(let s of n){let a=la.join(i,`${e}${s}`);try{if(!Hd(a).isFile())continue;if(process.platform!=="win32")Wd(a,zd.X_OK);return a}catch{}}}return}function sn(){let e=(process.env.FAST_CACHE_COMPRESSION??"").trim().toLowerCase();if(e==="gzip")return"gzip";if(e==="zstd"||e==="zstd-without-long")return"zstd-without-long";let t=globalThis.Bun?.which;if(typeof t==="function")try{if(t("zstd"))return"zstd-without-long";return"gzip"}catch{}return Gd("zstd")?"zstd-without-long":"gzip"}ze();Je();it();it();ze();Je();Me();Me();import*as on from"node:https";import*as ma from"node:tls";var qd=[8,0,3,6,19,31,12,4,11,14,5,32,2,10,7,13,15,30,1,18,9,16,17],oi=qd.map((e)=>`productionresultssa${e}.blob.core.windows.net`),ua=0,Vd=50,Yd=120,Kd=3e3,Jd=3e4;function fa(){let e=process.env.FAST_CACHE_PRECONNECT_COUNT,t=e===void 0?ua:Number(e);if(!Number.isFinite(t))return oi.slice(0,ua);return oi.slice(0,Math.max(0,Math.min(oi.length,Math.floor(t))))}function pa(){let e=Number(process.env.FAST_CACHE_PRECONNECT_WAIT_MS);return Number.isFinite(e)&&e>=0?e:Yd}var rt=!1,ci=0,Xt=0,je,yt,Zt,an=[],Cr=0,ha=0;function jd(){if(process.platform==="win32")return!0;if(process.env.FAST_CACHE_PRECONNECT==="0")return!0;for(let e of["HTTPS_PROXY","https_proxy","HTTP_PROXY","http_proxy","ALL_PROXY","all_proxy"])if(process.env[e])return!0;if(typeof Bun>"u"||typeof Bun.connect!=="function")return!0;return!1}function Xd(){let e=Number(process.env.FAST_CACHE_PRECONNECT_THRESHOLD_MS);return Number.isFinite(e)&&e>=0?e:Vd}function Zd(e,t){let r=performance.now();return new Promise((n,i)=>{let s=!1,a=setTimeout(()=>{if(s)return;s=!0,i(Error("TCP probe timed out"))},3e3);a.unref?.();let o=Bun.connect;o({hostname:e,port:t,socket:{open(c){if(s)return;s=!0,clearTimeout(a);let l=performance.now()-r;try{if(typeof c.end==="function")c.end();else c.terminate?.()}catch{}n(l)},data(){},close(){},error(){}}}).catch((c)=>{if(s)return;s=!0,clearTimeout(a),i(c)})})}function _r(e){if(e.timer)clearTimeout(e.timer),e.timer=void 0;try{e.socket.destroy()}catch{}}function di(){if(Zt)clearTimeout(Zt),Zt=void 0;an=[]}function Qd(e,t,r){let n=ma.connect({host:e,port:443,servername:e,rejectUnauthorized:!0,ALPNProtocols:["http/1.1"]}),i={host:e,socket:n,ready:Promise.resolve()};i.ready=new Promise((s,a)=>{i.timer=setTimeout(()=>{if(i.readyMs!==void 0||i.error)return;i.error="preconnect timed out",_r(i),a(Error(i.error))},Kd),i.timer.unref?.(),n.once("secureConnect",()=>{if(i.error)return;if(i.timer)clearTimeout(i.timer),i.timer=void 0;i.readyMs=performance.now()-r,s()}),n.once("error",(o)=>{if(i.error)return;if(i.timer)clearTimeout(i.timer),i.timer=void 0;i.error=String(o),a(o)})}),i.ready.catch(()=>{return}),n.on("error",()=>{return}),t.set(e,i),Cr++,h("uploadPreconnectLaunched",Cr)}function el(e){let t=new Map,r=performance.now();ha=e.length,Cr=0,an=e.slice(),h("uploadPreconnectPlanned",ha),h("uploadPreconnectLaunched",0);let n=Number(process.env.FAST_CACHE_PRECONNECT_BATCH),i=Number.isFinite(n)&&n>=1?Math.floor(n):4,s=Number(process.env.FAST_CACHE_PRECONNECT_STAGGER_MS),a=Number.isFinite(s)&&s>=0?Math.floor(s):10,o=()=>{Zt=void 0;let c=an.splice(0,i);for(let l of c)Qd(l,t,r);if(an.length>0)Zt=setTimeout(o,a),Zt.unref?.()};return o(),t}function ga(){if(rt||jd())return;if(!process.env.ACTIONS_CACHE_SERVICE_V2)return;if(fa().length===0)return;let e=process.env.ACTIONS_RESULTS_URL;if(!e)return;let t;try{t=new URL(e)}catch{return}if(t.protocol!=="https:"||t.port)return;rt=!0,ci=performance.now();let r=++Xt,n=Xd(),i=!1,s=!1,a=()=>{if(i)return;i=!0;let d=fa();if(h("uploadPreconnectCandidateDelayMs",Math.round((performance.now()-ci)*10)/10),d.length===0){h("uploadPreconnectCandidates",0),h("uploadPreconnectPlanned",0),rt=!1;return}je=el(d),h("uploadPreconnectCandidates",je.size)},o=!1,c=()=>{if(r!==Xt||!rt||s)return;if(!o){o=!0,setTimeout(c,0).unref?.();return}a()},l=setTimeout(c,n);l.unref?.(),Zd(t.hostname,443).then((d)=>{if(s=!0,clearTimeout(l),r!==Xt||!rt)return;if(h("uploadPreconnectProbeMs",Math.round(d*10)/10),d>n)a();else{if(je){di();for(let u of je.values())_r(u);je=void 0}rt=!1}},()=>{if(s=!0,clearTimeout(l),r!==Xt)return;if(!je)rt=!1})}function ya(e){if(yt)yt.release();di();let t=je;if(je=void 0,Xt++,!t){rt=!1;return}let r=e.toLowerCase(),n=t.get(r);h("uploadPreconnectHost",r),h("uploadPreconnectCandidates",Cr),h("uploadPreconnectLaunchedAtClaim",Cr),h("uploadPreconnectClaimed",n!==void 0),h("uploadPreconnectClaimMs",Math.round((performance.now()-ci)*10)/10),h("uploadPreconnectReadyMs",n?.readyMs===void 0?null:Math.round(n.readyMs*10)/10);for(let a of t.values())if(a!==n)_r(a);if(rt=!1,!n)return;let i=!1,s={host:r,socket:n.socket,ready:n.ready,isReady:()=>n.readyMs!==void 0&&!n.error,isUsable:()=>!n.error&&!n.socket.destroyed,release:()=>{if(i)return;if(i=!0,_r(n),yt===s)yt=void 0}};return yt=s,s}function wa(){if(Xt++,rt=!1,di(),je){for(let e of je.values())_r(e);je=void 0}if(yt)yt.release(),yt=void 0}class ba extends on.Agent{socket;constructor(e){super({keepAlive:!1,maxSockets:1}),this.socket=e}createConnection(e,t){let r=this.socket;if(this.socket=void 0,r)return r;return super.createConnection(e,t)}}function ka(e,t,r,n,i){let s=new URL(e);if(s.protocol!=="https:")return Promise.reject(Error("preconnected upload requires https"));let a=Number(process.env.FAST_CACHE_SOCKET_TIMEOUT_MS),o=Number.isFinite(a)&&a>0?a:Jd,c=new ba(n.socket),l=Buffer.isBuffer(t)?t:Buffer.from(t.buffer,t.byteOffset,t.byteLength);return new Promise((d,u)=>{let g=!1,b=(y,m)=>{if(g)return;if(g=!0,i?.removeEventListener("abort",k),y)u(y);else d(m)},w=on.request({protocol:"https:",hostname:s.hostname,port:s.port||443,path:`${s.pathname}${s.search}`,method:"PUT",agent:c,signal:i,headers:{...r,"Content-Length":String(l.byteLength)}},(y)=>{let m=[],E=0;y.on("data",(S)=>{if(E>=65536)return;let v=Buffer.from(S),T=Math.min(v.byteLength,65536-E);m.push(v.subarray(0,T)),E+=T}),y.on("error",(S)=>b(S)),y.on("aborted",()=>b(Error("upload response aborted"))),y.on("end",()=>{if(y.complete===!1){b(Error("upload response incomplete"));return}b(null,{status:y.statusCode??0,statusText:y.statusMessage??"",body:Buffer.concat(m).toString("utf8")})})});function k(){w.destroy(Error("upload aborted"))}if(i?.aborted)k();else i?.addEventListener("abort",k,{once:!0});w.setTimeout(o,()=>{w.destroy(Error("upload timed out"))}),w.on("error",(y)=>b(y)),w.end(l)}).finally(()=>{c.destroy(),n.release()})}function er(e){return new Promise((t)=>setTimeout(t,e))}function Sa(e){if(process.platform==="win32"||process.env.FAST_CACHE_PRECONNECT==="0")return;let t=globalThis.fetch;if(!t||typeof t.preconnect!=="function")return;try{let r=t.preconnect(e);if(r&&typeof r.catch==="function")r.catch(()=>{return})}catch{}}function Qt(e){return e===429||e===502||e===503||e===504||e>=500}var $e={requests:0,retries:0,status429:0,status503:0};function li(e,t){if($e.requests++,e===429)$e.status429++;if(e===503)$e.status503++;if(t)$e.retries++}function Aa(e,t){return`${e.endsWith("/")?e:`${e}/`}${t}`}async function tr(e,t,r={}){let n=r.attempts??Zi,i=r.delayMs??Qi,s;for(let a=1;a<=n;a++){let o=new Headers(t.headers);if(o.set("User-Agent",Ht),r.token)o.set("Authorization",`Bearer ${r.token}`);for(let[c,l]of Object.entries(r.headers??{}))o.set(c,l);try{let c=await fetch(e,{...t,headers:o,signal:r.signal});li(c.status,!c.ok&&a<n&&Qt(c.status));let l=await c.text(),d;try{d=l?JSON.parse(l):{}}catch{d={}}if(c.ok)return{status:c.status,headers:c.headers,body:d,text:l};let u=d.message??d.msg??l??`Cache service responded with ${c.status}`;if(a<n&&Qt(c.status)){Ee(`HTTP ${c.status} from ${e}; retrying in ${i} ms`),await er(i),s=new ue(u,c.status);continue}throw new ue(u,c.status)}catch(c){if(c instanceof ue&&!Qt(c.statusCode??0))throw c;if(s=c,a<n){Ee(`Request to ${e} failed: ${c.message}; retrying`),await er(i);continue}throw c}}throw s instanceof Error?s:Error(String(s))}function tl(e,t,r,n){return{async*[Symbol.asyncIterator](){let i=!1;try{while(!0){let s,a=new Promise((l,d)=>{s=setTimeout(()=>{r.abort(),d(Error(`Download made no progress for ${t} ms`))},t)}),o;try{o=await Promise.race([e.next(),a])}finally{if(s)clearTimeout(s)}if(o.done){i=!0;return}let c=o.value instanceof Uint8Array?o.value:new Uint8Array(o.value);if(c.byteLength===0)continue;n(c),yield c}}finally{if(!i){r.abort();try{await e.return?.()}catch{}}}}}}async function Fe(e,t,r,n={}){let i=t.headers.get("content-length"),s=i?parseInt(i,10):void 0,a=t.body;if(!a)throw new ue("Download response has no body",t.status);let o=a[Symbol.asyncIterator](),c=n.idleTimeoutMs??3e4,l=n.onChunk??(()=>{return}),d=0,u=new Uint8Array(0);while(u.byteLength<4){let b,w=new Promise((m,E)=>{b=setTimeout(()=>{r.abort(),E(Error(`Download made no progress for ${c} ms`))},c)}),k;try{k=await Promise.race([o.next(),w])}finally{if(b)clearTimeout(b)}if(k.done)break;let y=k.value instanceof Uint8Array?k.value:new Uint8Array(k.value);if(y.byteLength===0)continue;d+=y.byteLength,l(y),u=u.byteLength?Buffer.concat([u,y]):y}let g=tl(o,c,r,(b)=>{d+=b.byteLength,l(b)});if(u.byteLength>0)Se("downloadFirstChunk");return{status:t.status,contentLength:s,first:u,rest:g,bytesRead:()=>d,url:e}}async function Nt(e,t={}){let r=new AbortController,n=()=>r.abort();t.signal?.addEventListener("abort",n,{once:!0});let i=new Headers(t.headers);i.set("User-Agent",Ht);let s;Se("downloadRequestStart");try{s=await fetch(e,{method:"GET",headers:i,redirect:"follow",signal:r.signal})}catch(a){throw t.signal?.removeEventListener("abort",n),a}if(Se("downloadResponseHeaders"),!s.ok){let a=await s.text().catch(()=>"");throw t.signal?.removeEventListener("abort",n),new ue(a||`Download failed with ${s.status}`,s.status)}return Fe(e,s,r,{idleTimeoutMs:t.idleTimeoutMs,onChunk:(a)=>pe("download",a.byteLength)})}function rl(e){let t=0;for(let r of e)t+=r.byteLength;return t}function nl(e,t){let r=e.slice(),n=0;return new ReadableStream({pull(i){while(n<r.length){let s=r[n++];if(s.byteLength>0){i.enqueue(s);return}}if(t)t.settled=!0;i.close()},cancel(){if(t)t.settled=!0}})}function Ca(e,t,r){if(t===0){if(r)r.settled=!0;return{body:new Uint8Array(0)}}return{body:nl(e,r),duplex:"half"}}class _a{blockSize;capacity;free=[];allocated=0;constructor(e,t){this.blockSize=e;this.capacity=t}acquire(){let e=this.free.pop();if(e)return e;if(this.allocated>=this.capacity)throw Error(`Upload buffer pool exhausted (${this.capacity} blocks of ${this.blockSize} bytes)`);return this.allocated++,Buffer.allocUnsafe(this.blockSize)}release(e){this.free.push(e)}stats(){return{capacity:this.capacity,allocated:this.allocated,free:this.free.length}}}class ui{blockSize;parts=[];used=0;pooled;mode;pool;copiedBytes=0;ownedBytes=0;compactedBytes=0;quarantined=0;constructor(e,t){this.blockSize=e;this.pool=new _a(e,t+1)}get pending(){return this.used}append(e,t,r,n){if(this.used===0&&this.mode===void 0)this.mode=n?"owned":"pooled";let i=e.subarray(t,t+r);if(this.mode==="owned"){if(n)if(e.buffer.byteLength>r*2)i=Buffer.from(i),this.compactedBytes+=r;else this.ownedBytes+=r;else i=Buffer.from(i),this.copiedBytes+=r;this.parts.push(i)}else{let s=this.pooled;if(!s)s=this.pool.acquire(),this.pooled=s;s.set(i,this.used),this.copiedBytes+=r}this.used+=r}take(){if(this.used===0)return;if(this.pooled)this.parts.push(this.pooled.subarray(0,this.used));let e={parts:this.parts,size:this.used,pooled:this.pooled};return this.parts=[],this.used=0,this.pooled=void 0,e}release(e,t=!0){if(e.parts.length=0,e.pooled){if(t)this.pool.release(e.pooled);else this.quarantined++;e.pooled=void 0}}stats(){let e=this.pool.stats();return{uploadBufferPoolCapacity:e.capacity,uploadBufferPoolAllocated:e.allocated,uploadBufferPoolQuarantined:this.quarantined,uploadSinkCopiedBytes:this.copiedBytes,uploadSinkOwnedBytes:this.ownedBytes,uploadSinkCompactedBytes:this.compactedBytes}}}function il(e){let t=e.status===429||e.status===502||e.status===503||e.status===504||e.status>=500;if(li(e.status,t),e.status<200||e.status>=300)throw new ue(e.body||`Upload failed with ${e.status}`,e.status)}function sl(e,t,r){if(e.isReady())return Promise.resolve(e.isUsable());if(!e.isUsable()||t<=0||r?.aborted)return Promise.resolve(!1);return new Promise((n)=>{let i=!1,s=(c)=>{if(i)return;i=!0,clearTimeout(o),r?.removeEventListener("abort",a),n(c)},a=()=>s(!1),o=setTimeout(()=>s(!1),t);o.unref?.(),r?.addEventListener("abort",a,{once:!0}),e.ready.then(()=>s(e.isUsable()),()=>s(!1))})}async function Ea(e,t,r,n,i){let s=()=>{pe("upload",t.byteLength),n.onUploaded?.(t.byteLength)};if(!i.isUsable()){h("uploadPreconnectUsed","unusable"),i.release(),await Rt(e,t,r,n);return}if(n.signal?.aborted){i.release(),await Rt(e,t,r,n);return}let a=i.isReady(),o=performance.now(),c=await sl(i,pa(),n.signal);if(h("uploadPreconnectWaitMs",Math.round((performance.now()-o)*10)/10),!c){h("uploadPreconnectUsed","timeout"),i.release(),await Rt(e,t,r,n);return}try{let l=await ka(e,t,r,i,n.signal);il(l),h("uploadPreconnectUsed",a?"ready":"waited"),s();return}catch(l){if(h("uploadPreconnectUsed","failed"),i.release(),n.signal?.aborted)throw l}await Rt(e,t,r,n)}async function Rt(e,t,r,n,i){let s=Array.isArray(t)?t:void 0,a=s?rl(s):t.byteLength,o=4,c;for(let l=1;l<=4;l++){let d=s&&a>0?{settled:!1}:void 0;try{let u={method:"PUT",headers:{...r,"Content-Length":String(a)},signal:n.signal};if(s){let w=Ca(s,a,d);if(u.body=w.body,w.duplex)u.duplex=w.duplex}else u.body=t;let g;try{g=await fetch(e,u)}finally{if(d&&!d.settled&&i)i.settled=!1}if(li(g.status,!g.ok&&l<4&&Qt(g.status)),g.ok){pe("upload",a),n.onUploaded?.(a),await g.arrayBuffer().catch(()=>{return});return}let b=await g.text().catch(()=>"");if(l<4&&Qt(g.status)){await er(250*l),c=new ue(b||`Upload failed with ${g.status}`,g.status);continue}throw new ue(b||`Upload failed with ${g.status}`,g.status)}catch(u){if(c=u,n.signal?.aborted)throw u;if(l<4){await er(250*l);continue}throw u}}throw c instanceof Error?c:Error(String(c))}function al(e){return Buffer.from(e.toString(16).padStart(16,"0"),"ascii").toString("base64")}function va(e,t){let r=new URL(e);for(let[n,i]of Object.entries(t))r.searchParams.set(n,i);return r.toString()}class fi{url;blockSize;concurrency;signal;startedAt;builder;index=0;ids=[];inflight=new Set;startedBlocks=!1;totalSize=0;uploadRequestMs=0;firstUploadAt;failure;preconnected;constructor(e,t={}){this.url=e,this.blockSize=Math.max(4194304,t.blockSize??33554432),this.concurrency=Math.max(1,t.concurrency??6),this.signal=t.signal,this.startedAt=t.startedAt,this.builder=new ui(this.blockSize,this.concurrency);try{let r=new URL(e);if(h("uploadHost",r.hostname),r.protocol==="https:")this.preconnected=ya(r.hostname)}catch{}if(!this.preconnected)Sa(this.url)}async write(e,t={}){this.totalSize+=e.byteLength;let r=t.owned===!0,n=0;while(n<e.byteLength){let i=Math.min(e.byteLength-n,this.blockSize-this.builder.pending);if(this.builder.append(e,n,i,r),n+=i,this.builder.pending===this.blockSize)await this.flushBlock()}}async flushBlock(){let e=this.builder.take();if(!e)return;let t=this.index++,r=t===0?this.preconnected:void 0;if(r)this.preconnected=void 0;else if(this.preconnected)this.preconnected.release(),this.preconnected=void 0;this.startedBlocks=!0;let n=al(t);this.ids.push(n);let i=va(this.url,{comp:"block",blockid:n});if(this.firstUploadAt===void 0)this.firstUploadAt=performance.now();let s=performance.now(),a={settled:!0},o={"x-ms-blob-type":"BlockBlob","x-ms-version":"2023-11-03","Content-Type":"application/octet-stream"},l=process.env.FAST_CACHE_UPLOAD_CONTIGUOUS==="1"||r?Buffer.concat(e.parts):e.parts,d;if(d=(r?Ea(i,l,o,{signal:this.signal},r):Rt(i,l,o,{signal:this.signal},a)).then(()=>{this.builder.release(e,a.settled)},(u)=>{throw this.builder.release(e,!1),this.failure??=u,u}).finally(()=>{this.uploadRequestMs+=performance.now()-s,this.inflight.delete(d)}),d.catch(()=>{return}),this.inflight.add(d),this.inflight.size>=this.concurrency)await Promise.race(this.inflight)}async finish(){if(!this.startedBlocks){let e=this.builder.take(),t=e?.parts??[];if(this.firstUploadAt===void 0)this.firstUploadAt=performance.now();let r=performance.now(),n=Buffer.concat(t),i=this.preconnected;this.preconnected=void 0;let s={"x-ms-blob-type":"BlockBlob","x-ms-version":"2023-11-03","Content-Type":"application/octet-stream"};try{if(i)await Ea(this.url,n,s,{signal:this.signal},i);else await Rt(this.url,n,s,{signal:this.signal})}finally{if(i?.release(),e)this.builder.release(e,!0)}this.uploadRequestMs+=performance.now()-r}else{await this.flushBlock();while(this.inflight.size>0){let n=(await Promise.allSettled([...this.inflight])).find((i)=>i.status==="rejected");if(n)throw n.reason}if(this.failure!==void 0)throw this.failure;let e='<?xml version="1.0" encoding="utf-8"?><BlockList>'+this.ids.map((r)=>`<Latest>${r}</Latest>`).join("")+"</BlockList>",t=va(this.url,{comp:"blocklist"});await Rt(t,Buffer.from(e,"utf8"),{"x-ms-version":"2023-11-03","Content-Type":"application/xml"},{signal:this.signal})}if(this.preconnected)this.preconnected.release(),this.preconnected=void 0;h("uploadRequestMs",this.uploadRequestMs),h("uploadBytes",this.totalSize),h("httpRequests",$e.requests),h("httpRetries",$e.retries),h("http429",$e.status429),h("http503",$e.status503);for(let[e,t]of Object.entries(this.builder.stats()))h(e,t);if(this.startedAt!==void 0&&this.firstUploadAt!==void 0)h("firstUploadMs",this.firstUploadAt-this.startedAt);return{size:this.totalSize}}}class hi{url;chunkSize;concurrency;token;signal;builder;offset=0;inflight=new Set;totalSize=0;uploadRequestMs=0;failure;constructor(e,t={}){this.url=e,this.chunkSize=Math.max(1,t.uploadChunkSize??t.blockSize??33554432),this.concurrency=Math.max(1,t.concurrency??4),this.token=t.token,this.signal=t.signal,this.builder=new ui(this.chunkSize,this.concurrency),Sa(this.url)}async write(e,t={}){this.totalSize+=e.byteLength;let r=t.owned===!0,n=0;while(n<e.byteLength){let i=Math.min(e.byteLength-n,this.chunkSize-this.builder.pending);if(this.builder.append(e,n,i,r),n+=i,this.builder.pending===this.chunkSize)await this.flush()}}async flush(){let e=this.builder.take();if(!e)return;let t=e.size,r=this.offset,n=r+t-1;this.offset+=t;let i={"Content-Type":"application/octet-stream","Content-Range":`bytes ${r}-${n}/*`,"Content-Length":String(t)};if(this.token)i.Authorization=`Bearer ${this.token}`;let s={settled:!0},a;if(a=(async()=>{let o=performance.now(),c;for(let l=1;l<=3;l++){let d={settled:!1},u=Ca(e.parts,t,d),g={method:"PATCH",headers:{...i,"User-Agent":Ht},body:u.body,signal:this.signal};if(u.duplex)g.duplex=u.duplex;let b;try{b=await fetch(this.url,g)}catch(k){if(!d.settled)s.settled=!1;if(c=k,this.signal?.aborted)throw k;if(l===3)throw k;await er(250*l);continue}if(!d.settled)s.settled=!1;if(b.ok){pe("upload",t),await b.arrayBuffer().catch(()=>{return}),this.uploadRequestMs+=performance.now()-o;return}let w=await b.text().catch(()=>"");if(c=new ue(w||`Cache service responded with ${b.status} during upload chunk`,b.status),this.signal?.aborted)throw c;if(!Qt(b.status)||l===3)throw c;await er(250*l)}throw c instanceof Error?c:Error(String(c))})().then(()=>{this.builder.release(e,s.settled)},(o)=>{throw this.builder.release(e,!1),this.failure??=o,o}).finally(()=>{this.inflight.delete(a)}),a.catch(()=>{return}),this.inflight.add(a),this.inflight.size>=this.concurrency)await Promise.race(this.inflight)}async finish(){await this.flush();while(this.inflight.size>0){let t=(await Promise.allSettled([...this.inflight])).find((r)=>r.status==="rejected");if(t)throw t.reason}if(this.failure!==void 0)throw this.failure;h("uploadRequestMs",this.uploadRequestMs),h("uploadBytes",this.totalSize),h("httpRequests",$e.requests),h("httpRetries",$e.retries),h("http429",$e.status429),h("http503",$e.status503);for(let[e,t]of Object.entries(this.builder.stats()))h(e,t);return{size:this.totalSize}}}function cn(e){let t=Fr();if(!t)throw Error("Cache Service Url not found, unable to restore cache.");return Aa(t,`_apis/artifactcache/${e}`)}var mi="application/json;api-version=6.0-preview.1",xa={version:"v1",async getCacheEntry(e,t,r,n,i){let s=[e,...t],a=jt(r,n,i),o=`cache?keys=${encodeURIComponent(s.join(","))}&version=${a}`,c=await tr(cn(o),{method:"GET"},{token:ht(),headers:{Accept:mi},attempts:2});if(c.status===204)return null;let l=c.body.archiveLocation;if(!l){let d=`Cache service responded with ${c.status}`;if(c.status===403&&c.text.includes("cache read denied:"))throw new ue(c.text,c.status);throw Error(d)}return dr(l),{cacheKey:c.body.cacheKey??"",archiveLocation:l,version:a}}};async function Ma(e,t,r,n,i){let s=jt(t,r,n),a={key:e,version:s};if(i!==void 0)a.cacheSize=i;let o;try{o=await tr(cn("caches"),{method:"POST",headers:{"Content-Type":"application/json",Accept:mi},body:JSON.stringify(a)},{token:ht(),attempts:2})}catch(c){if(c instanceof ue&&c.message.includes(ts))throw new mt(`Unable to reserve cache with key ${e}. More details: ${c.message}`);if(c instanceof ue&&c.statusCode===400)throw new Ue(c.message);if(c instanceof ue&&c.statusCode!==void 0)throw new Ue(`Unable to reserve cache with key ${e}, another job may be creating this cache.`);throw c}if(!o.body.cacheId)throw new Ue(`Unable to reserve cache with key ${e}, another job may be creating this cache. More details: ${o.body.message??""}`);return{cacheId:o.body.cacheId,version:s}}async function La(e,t){let r=await tr(cn(`caches/${e}`),{method:"POST",headers:{"Content-Type":"application/json",Accept:mi},body:JSON.stringify({size:t})},{token:ht(),attempts:2});if(r.status<200||r.status>=300)throw Error(`Cache service responded with ${r.status} during commit cache.`)}function Ta(e){return cn(`caches/${e}`)}ze();Je();it();function ol(e){let t=Fr();if(!t)throw Error("Cache Service Url not found, unable to restore cache.");return new URL(`/twirp/${Xi}/${e}`,t).href}async function pi(e,t){return(await tr(ol(e),{method:"POST",headers:{"Content-Type":"application/json",Accept:"application/json"},body:JSON.stringify(t)},{token:ht(),attempts:5,delayMs:3e3})).body}var Ra={version:"v2",async getCacheEntry(e,t,r,n,i){let s=jt(r,n,i),a={key:e,version:s};if(t.length>0)a.restore_keys=t;let o;try{o=await pi("GetCacheEntryDownloadURL",a)}catch(c){if(c instanceof ue&&c.statusCode===403&&c.message.includes("cache read denied:"))throw c;throw c}if(!o.ok)return Ee(`Cache not found for version ${s} of keys: ${[e,...t].join(", ")}`),null;if(!o.signed_download_url)throw Error("Cache not found.");return dr(o.signed_download_url),{cacheKey:o.matched_key||e,archiveLocation:o.signed_download_url,version:s}}};async function Na(e,t,r,n){let i=jt(t,r,n),s;try{s=await pi("CreateCacheEntry",{key:e,version:i})}catch(a){let o=a.message??"";if(o.includes("cache write denied:"))throw new mt(`Unable to reserve cache with key ${e}. More details: ${o}`);if(a instanceof ue)throw new Ue(`Unable to reserve cache with key ${e}, another job may be creating this cache.`);throw new Ue(`Unable to reserve cache with key ${e}.`)}if(!s.ok){let a=s.message??"";if(a.startsWith("cache write denied:"))throw new mt(`Unable to reserve cache with key ${e}. More details: ${a}`);if(a)De(`Cache reservation failed: ${a}`);throw new Ue(`Unable to reserve cache with key ${e}, another job may be creating this cache.`)}if(!s.signed_upload_url)throw new Ue(`Unable to reserve cache with key ${e}.`);return dr(s.signed_upload_url),{uploadUrl:s.signed_upload_url,version:i}}async function Oa(e,t,r){let n=await pi("FinalizeCacheEntryUpload",{key:e,version:t,size_bytes:String(r)});if(!n.ok){if(n.message)throw new fr(n.message);throw Error(`Unable to finalize cache with key ${e}, another job may be finalizing this cache.`)}let i=parseInt(n.entry_id??"0",10);return Number.isFinite(i)?i:0}ze();Je();Me();var rr=1048576,Pa=256*rr,dn=32;function nr(e){let t=e?/^bytes\s+(\d+)-(\d+)\/(\d+)$/.exec(e.trim()):null;if(!t)throw Error("Range response has a missing or malformed Content-Range header");let r=Number(t[1]),n=Number(t[2]),i=Number(t[3]);if(!Number.isSafeInteger(r)||!Number.isSafeInteger(n)||!Number.isSafeInteger(i))throw Error("Range response has a non-numeric Content-Range header");if(n<r||i<=n)throw Error(`Range response has an invalid Content-Range ${r}-${n}/${i}`);return{start:r,end:n,total:i}}function Ba(e,t,r,n){if(n>50)return Math.min(t,e+1);if(r>100&&r>n*2)return Math.max(2,e-1);return e}function yi(e){let t=Number(process.env.FAST_CACHE_RANGE_BLOCK_BYTES);if(Number.isInteger(t)&&t>=65536&&t<=128*rr)return t;return e>=8?8*rr:4*rr}function cl(e){if(e===void 0)return 1;let t=Number(e);return Number.isInteger(t)&&t>=1&&t<=dn?t:1}function Da(e=process.env,t=process.platform,r=typeof Bun<"u"){if(!r)return 1;let n=e.FAST_CACHE_DOWNLOAD_CONCURRENCY;if(n!==void 0)return cl(n);if(Pr(e,t))return 16;if(Gi(e,t))return 8;if(qi(e,t))return 8;return 1}function Ia(e){try{let t=new URL(e);return t.protocol==="https:"&&t.hostname.endsWith(".blob.core.windows.net")}catch{return!1}}function ot(e,t,r,n,i,s){let a={Range:`bytes=${t}-${r}`,"Accept-Encoding":"identity","User-Agent":Ht};if(n)a["If-Match"]=n;let o=setTimeout(()=>i.abort(),s);return fetch(e,{method:"GET",headers:a,redirect:"follow",signal:i.signal}).finally(()=>clearTimeout(o))}function ve(e,t){let r=process.env[e];if(r===void 0||r==="")return t;let n=Number(r);return Number.isFinite(n)&&n>0?n:t}function Ot(e){let t=new AbortController;if(e.signal.aborted)t.abort();else e.signal.addEventListener("abort",()=>t.abort(),{once:!0});return t}async function dl(e,t={}){let r=(process.env.FAST_CACHE_RANGE_VARIANT??"").trim().toUpperCase(),n=(p)=>r.includes(p),i=t.idleTimeoutMs??3e4,s=Math.min(dn,Math.max(1,Math.floor(t.concurrency??1))),a=Math.max(1,Math.floor(t.blockBytes??yi(s))),o=Math.floor(ve("FAST_CACHE_RANGE_INITIAL_BYTES",524288)),c=n("B")?Math.max(1,Math.min(a,o)):a,l=n("C")?Math.floor(ve("FAST_CACHE_RANGE_PREFIX_RANGES",2)):0,d=n("C")?Math.max(1,Math.min(a,Math.floor(ve("FAST_CACHE_RANGE_PREFIX_BYTES",1048576)))):a,u=n("D"),g=Math.max(1,Math.floor(ve("FAST_CACHE_RANGE_PRIORITY_AHEAD",4))),b=n("E"),w=n("F"),k=Math.max(20,Math.floor(ve("FAST_CACHE_RANGE_SLOW_MS",400))),y=w?Math.floor(ve("FAST_CACHE_RANGE_MAX_HEDGES",4)):0,m=w?Math.max(1,Math.floor(ve("FAST_CACHE_RANGE_MAX_CONCURRENT_HEDGES",2))):0,E=Math.max(2,Math.floor(ve("FAST_CACHE_RANGE_SPLIT_PARTS",2))),S=Math.floor(ve("FAST_CACHE_RANGE_RESERVE_CONNECTIONS",2)),v=(b||w)&&s>1?Math.min(s-1,Math.max(1,S)):0,T=v,A=Math.max(1,s-v),C=new AbortController,V=()=>C.abort();t.signal?.throwIfAborted(),t.signal?.addEventListener("abort",V,{once:!0});let D={wireBytes:0,logicalBytes:0,requests:0,hedges:0,splits:0,splitParts:0,hedgeReservedBytes:0,duplicateBytes:0},z=(p)=>{D.logicalBytes+=p.byteLength,pe("download",p.byteLength)},Y=xe()?[]:null,H=performance.now(),G=()=>Math.round((performance.now()-H)*10)/10,O=(p,M)=>{if(!Y)return;Y[p]={index:p,...M}},I=(p,M,W)=>{if(Y&&Y[p])Y[p][M]=W},ie=()=>{t.signal?.removeEventListener("abort",V),C.abort()},te=async()=>(ie(),Nt(e,{idleTimeoutMs:i,signal:t.signal}));Se("downloadRequestStart");let K=Ot(C);D.requests++;let F=await ot(e,0,c-1,void 0,K,i);Se("downloadResponseHeaders"),O(0,{bytes:0,startMs:0,headersMs:G(),firstChunkMs:null,bodyDoneMs:null,yieldMs:null,consumerWaitMs:null});let N=(p)=>{D.wireBytes+=p.byteLength,z(p)};if(F.status===200)return t.signal?.removeEventListener("abort",V),Fe(e,F,K,{idleTimeoutMs:i,onChunk:N});if(F.status!==206)return K.abort(),te();let L;try{L=nr(F.headers.get("content-range"))}catch(p){throw K.abort(),ie(),p}let ee=L.total,B=Math.min(c,ee)-1;if(L.start!==0||L.end!==B)throw K.abort(),ie(),Error(`Range response ${L.start}-${L.end} does not match 0-${B}/${ee}`);let _=F.headers.get("content-length");if(_!==null&&Number(_)!==L.end-L.start+1)throw K.abort(),ie(),Error("Range response Content-Length does not match Content-Range");let x=F.headers.get("etag");if(!x||x.startsWith("W/"))return K.abort(),te();let U=L.end-L.start+1;I(0,"bytes",U);let R;try{R=await Fe(e,F,K,{idleTimeoutMs:i,onChunk:N}),I(0,"firstChunkMs",G())}catch(p){throw K.abort(),ie(),p}if(R.first.byteLength>U)throw K.abort(),ie(),Error("Initial range exceeded the expected bytes");let Z=[],re=B+1,we=0;while(re<ee){let p=we<l?d:a,M=Math.min(re+p,ee)-1;Z.push({start:re,end:M,size:M-re+1}),re=M+1,we++}let ce=Number(process.env.FAST_CACHE_RANGE_MAX_DUPLICATE_PCT??"5"),be=Number.isFinite(ce)?Math.max(0,Math.min(100,ce)):5,Le=Math.floor(ve("FAST_CACHE_RANGE_MAX_DUPLICATE_BYTES",16777216)),ke=Math.min(Math.floor(ee*be/100),Le),Pe=[],Ae=new Set,Ft=0,de=-1,dt=0,Re,bt=!1,Ge=0,kt=0,Et=0,vt=[],xr=()=>new Promise((p)=>{if(C.signal.aborted||bt){p(!1);return}if(Ge<T){Ge++,p(!0);return}vt.push(p)}),ir=()=>{Ge=Math.max(0,Ge-1);while(Ge<T&&vt.length>0){let p=vt.shift();Ge++,p(!0)}},Mr=()=>{while(vt.length>0)vt.shift()(!1)},Pt=(p,M,W)=>{if(p.status===412)throw Error("ETag changed while downloading; range request rejected");if(p.status===200)throw Error("Server ignored the Range header on a subsequent request");if(p.status!==206)throw new ue(`Range request failed with ${p.status}`,p.status);let X=nr(p.headers.get("content-range"));if(X.start!==M||X.end!==W||X.total!==ee)throw Error(`Range response ${X.start}-${X.end}/${X.total} does not match requested ${M}-${W}/${ee}`);if(p.headers.get("etag")!==x)throw Error("ETag changed while downloading");let ne=p.headers.get("content-length"),j=W-M+1;if(ne!==null&&Number(ne)!==j)throw Error("Range response Content-Length does not match Content-Range")},Lr=(p)=>{let M=Y?.[p.index+1];if(M&&M.headersMs===null)M.headersMs=G()},sr=(p)=>{let M=Y?.[p.index+1];if(M&&M.firstChunkMs===null)M.firstChunkMs=G()},lt=(p)=>{if(p.settled)return;p.settled=!0,I(p.index+1,"bodyDoneMs",G());for(let M of p.controllers)M.abort();if(p.controllers.clear(),dt++,dt===Z.length)Se("downloadNetworkLastByte");p.resolve(p.buffer)},ar=(p,M)=>{if(Re===void 0)Re=M;for(let W of Pe){if(!W||W.settled)continue;W.settled=!0;for(let X of W.controllers)X.abort();W.controllers.clear(),W.reject(Re)}C.abort()},yn=async(p)=>{let M=Ot(C);p.controllers.add(M),D.requests++;try{let W=await ot(e,p.start,p.end,x,M,i);if(p.settled||M.signal.aborted)return;Lr(p),Pt(W,p.start,p.end);let X=await Fe(e,W,M,{idleTimeoutMs:i}),ne=0,j=(se)=>{if(p.settled||M.signal.aborted)return;if(ne+se.byteLength>p.size)throw Error(`Range ${p.index} exceeded the expected ${p.size} bytes`);p.buffer.set(se,ne),ne+=se.byteLength,p.received=ne,D.wireBytes+=se.byteLength,sr(p)};if(X.first.byteLength>0)j(X.first);for await(let se of X.rest){if(p.settled||M.signal.aborted)break;j(se)}if(p.settled||M.signal.aborted)return;if(ne!==p.size)throw Error(`Range ${p.index} ended after ${ne} of ${p.size} bytes`);lt(p)}catch(W){if(M.signal.aborted||p.settled)return;ar(p,W)}finally{if(p.controllers.delete(M),!M.signal.aborted)M.abort()}},wn=async(p,M,W,X)=>{if(!await xr())return!1;let j=Ot(C);p.controllers.add(j),D.requests++;let se=!1;try{let me=await ot(e,M,W,x,j,i);if(p.settled||j.signal.aborted)return!1;Lr(p),Pt(me,M,W);let qe=await Fe(e,me,j,{idleTimeoutMs:i}),Xe=W-M+1,Ve=0,Ze=(Be)=>{if(p.settled||j.signal.aborted)return;if(Ve+Be.byteLength>Xe)throw Error(`Range ${p.index} split part exceeded the expected ${Xe} bytes`);p.buffer.set(Be,X+Ve),Ve+=Be.byteLength,D.wireBytes+=Be.byteLength,sr(p)};if(qe.first.byteLength>0)Ze(qe.first);for await(let Be of qe.rest){if(p.settled||j.signal.aborted)break;Ze(Be)}if(p.settled||j.signal.aborted)return!1;if(Ve!==Xe)throw Error(`Range ${p.index} split part ended after ${Ve} of ${Xe} bytes`);return se=!0,!0}catch(me){if(j.signal.aborted||p.settled)return!1;return ar(p,me),!1}finally{if(p.controllers.delete(j),!j.signal.aborted)j.abort();ir()}},bn=(p)=>{if(!b||p.splitStarted||p.settled)return!1;p.splitStarted=!0,p.hedgeAttempts=y,D.splits++;let M=p.received;for(let se of[...p.controllers])se.abort();p.controllers.clear();let W=p.size-M;if(W<=0)return lt(p),!0;let X=Math.min(E,W),ne=Math.ceil(W/X),j=[];for(let se=M;se<p.size;se+=ne){let me=Math.min(p.size,se+ne)-1;D.splitParts++,j.push(wn(p,p.start+se,p.start+me,se))}return Promise.all(j).then((se)=>{if(p.settled)return;if(se.every(Boolean))p.received=p.size,lt(p)}).catch((se)=>{if(!p.settled)ar(p,se)}),!0},ut=(p)=>{if(!w||p.splitStarted||p.settled)return!1;if(p.hedgeAttempts>0||D.hedges>=y)return!1;if(kt>=m)return!1;if(Ge>=T)return!1;let M=p.received,W=p.size-M;if(W<=0)return!1;if(D.duplicateBytes+Et+W>ke)return!1;p.hedgeAttempts++,D.hedges++,D.hedgeReservedBytes+=W,Et+=W,kt++,Ge++;let X=p.start+M,ne=p.end,j=Ot(C);p.controllers.add(j),D.requests++;let se=new Uint8Array(W),me=0,qe=!1,Xe=!1,Ve=(Ze)=>{if(qe)return;qe=!0,Et=Math.max(0,Et-W),kt=Math.max(0,kt-1),D.duplicateBytes+=Math.max(0,Ze)};return(async()=>{try{let Ze=await ot(e,X,ne,x,j,i);if(p.settled||j.signal.aborted)return;Pt(Ze,X,ne);let Be=await Fe(e,Ze,j,{idleTimeoutMs:i}),Qe=0,Ne=(Te)=>{if(p.settled||j.signal.aborted)return;if(Qe+Te.byteLength>W)throw Error(`Range ${p.index} hedge exceeded the expected ${W} bytes`);se.set(Te,Qe),Qe+=Te.byteLength,me+=Te.byteLength,D.wireBytes+=Te.byteLength};if(Be.first.byteLength>0)Ne(Be.first);for await(let Te of Be.rest){if(p.settled||j.signal.aborted)break;Ne(Te)}if(p.settled||j.signal.aborted)return;if(Qe!==W)throw Error(`Range ${p.index} hedge ended after ${Qe} of ${W} bytes`);for(let Te of[...p.controllers])if(Te!==j)Te.abort();let nt=p.received,Bt=nt-M;if(Bt<W)p.buffer.set(se.subarray(Bt),nt);p.received=p.size,Xe=!0,Ve(Math.max(0,nt-M)),lt(p)}catch{}finally{if(!Xe)Ve(me);if(p.controllers.delete(j),!j.signal.aborted)j.abort();ir()}})(),!0},Tr=(p)=>{let M=Pe[p];if(M)return M;let W=Z[p],X,ne,j=new Promise((me,qe)=>{X=me,ne=qe});j.catch(()=>{return});let se={index:p,start:W.start,end:W.end,size:W.size,buffer:new Uint8Array(W.size),received:0,settled:!1,hedgeAttempts:0,splitStarted:!1,controllers:new Set,promise:j,resolve:X,reject:ne};return Pe[p]=se,Ae.add(p),O(p+1,{bytes:W.size,startMs:G(),headersMs:null,firstChunkMs:null,bodyDoneMs:null,yieldMs:null,consumerWaitMs:null,consumerWaitStartMs:null}),yn(se),se},f=(p)=>{while(Re===void 0&&Ft<Z.length&&Ae.size<p&&(!u||Ft<=de+g))Tr(Ft++)},P=async function*(p,M,W){let X=0;for await(let ne of p){if(X+=ne.byteLength,X>M)throw Error(`${W} exceeded the expected ${M} bytes`);yield ne}if(X!==M)throw Error(`${W} ended after ${X} of ${M} bytes`)},q=(p,M)=>new Promise((W,X)=>{let ne=!1,j=setTimeout(()=>{if(ne)return;ne=!0,W(null)},M);j.unref?.(),p.then((se)=>{if(ne)return;ne=!0,clearTimeout(j),W(se)},(se)=>{if(ne)return;ne=!0,clearTimeout(j),X(se)})});f(Math.max(1,A-1));let oe={[Symbol.asyncIterator](){return async function*(){try{try{if(yield*P(R.rest,U-R.first.byteLength,"Initial range"),I(0,"bodyDoneMs",G()),I(0,"yieldMs",G()),I(0,"consumerWaitMs",0),Z.length===0)Se("downloadNetworkLastByte")}catch(p){throw Re??p}f(A);for(let p=0;p<Z.length;p++){if(Re!==void 0)throw Re;de=p,f(A);let M=Tr(p),W=performance.now();I(p+1,"consumerWaitStartMs",G());let X=null;for(;;){if(X=await q(M.promise,k).catch((j)=>{throw Re??j}),X!==null)break;let ne=!1;if(b&&!M.splitStarted&&!M.settled)ne=bn(M);else if(w&&!M.splitStarted&&M.hedgeAttempts===0&&!M.settled)ne=ut(M);if(!ne){X=await M.promise.catch((j)=>{throw Re??j});break}}I(p+1,"consumerWaitMs",Math.round((performance.now()-W)*10)/10),I(p+1,"yieldMs",G()),Ae.delete(p),Pe[p]=void 0,f(A),z(X),yield X}}finally{bt=!0,t.signal?.removeEventListener("abort",V);for(let p of Pe){if(!p)continue;for(let M of p.controllers)M.abort();p.controllers.clear()}if(Mr(),C.abort(),!K.signal.aborted)K.abort();if(h("rangeVariant",r),h("rangeLogicalBytes",D.logicalBytes),h("rangeWireBytes",D.wireBytes),h("rangeDuplicateBytes",Math.max(0,D.wireBytes-D.logicalBytes)),h("rangeHedgeDuplicateBytes",D.duplicateBytes),h("rangeHedgeReservedBytes",D.hedgeReservedBytes),h("rangeMaxDuplicateBytes",ke),h("rangeRequestCount",D.requests),h("rangeHedgeCount",D.hedges),h("rangeSplitCount",D.splits),h("rangeSplitParts",D.splitParts),Y)h("downloadRangeEvents",Y),h("downloadRangeCount",Y.length)}}()}};return{status:206,contentLength:ee,first:R.first,rest:oe,bytesRead:()=>D.logicalBytes,url:e,concurrency:A}}function ll(e){if(!e.isBlocking)return!1;if(e.remainingBytes<=0||e.remainingBytes<e.minRemainingBytes)return!1;if(e.activePumps>=e.concurrency)return!1;if(e.activeHedges>=e.maxConcurrentHedges)return!1;if(e.totalHedges>=e.maxHedges)return!1;if(e.duplicateSoFarBytes+e.activeHedgeReservedBytes+e.remainingBytes>e.maxDuplicateBytes)return!1;if(!(e.normalBytesPerMs>0))return!1;let t=e.targetBytesPerMs>0?e.remainingBytes/e.targetBytesPerMs:Number.POSITIVE_INFINITY,r=Math.max(0,e.headerCostMs)+e.remainingBytes/e.normalBytesPerMs;return t>r*e.margin}function Fa(e){if(e.length===0)return 0;let t=[...e].sort((r,n)=>r-n);return t.length%2?t[(t.length-1)/2]:(t[t.length/2-1]+t[t.length/2])/2}function ul(e){if(e instanceof ue&&typeof e.statusCode==="number")return e.statusCode===408||e.statusCode===429||e.statusCode>=500;let t=e instanceof Error?e.message:String(e);if(/ETag|Content-Range|Content-Length|Range response|Server ignored|exceeded|does not match|changed while downloading/.test(t))return!1;return!0}function gi(e){let t=e.reason;return t instanceof Error?t:new Error("Download aborted")}function fl(e,t){if(e<=0||t.aborted)return Promise.resolve();return new Promise((r)=>{let n=!1,i=()=>{if(n)return;n=!0,clearTimeout(s),t.removeEventListener("abort",i),r()},s=setTimeout(i,e);s.unref?.(),t.addEventListener("abort",i,{once:!0})})}async function hl(e,t,r){let n=t.idleTimeoutMs??3e4,i=Math.min(dn,Math.max(1,Math.floor(t.concurrency??1))),s=Math.max(1,Math.floor(t.blockBytes??yi(i))),a=(()=>{let f=Number(process.env.FAST_CACHE_RANGE_WINDOW_BYTES);if(Number.isInteger(f)&&f>=s&&f<=1024*rr)return f;return Math.min(Pa,Math.max(s,i*s))})(),o=Math.floor(ve("FAST_CACHE_RANGE_MAX_RETRIES",1)),c=Math.max(1,Math.floor(ve("FAST_CACHE_RANGE_STREAM_CHUNK_BYTES",262144))),l=Math.floor(ve("FAST_CACHE_RANGE_RETRY_DELAY_MS",50)),d=ve("FAST_CACHE_ADAPTIVE_HEDGE_MARGIN",1.5),u=Math.floor(ve("FAST_CACHE_ADAPTIVE_HEDGE_MIN_REMAINING_BYTES",1048576)),g=Math.max(10,ve("FAST_CACHE_ADAPTIVE_HEDGE_RATE_WINDOW_MS",500)),b=Math.max(5,ve("FAST_CACHE_ADAPTIVE_HEDGE_POLL_MS",50)),w=r?Math.floor(ve("FAST_CACHE_ADAPTIVE_HEDGE_MAX_HEDGES",4)):0,k=r?Math.max(1,Math.floor(ve("FAST_CACHE_ADAPTIVE_HEDGE_MAX_CONCURRENT",1))):0,y=Number(process.env.FAST_CACHE_RANGE_MAX_DUPLICATE_PCT??"5"),m=Number.isFinite(y)?Math.max(0,Math.min(100,y)):5,E=Math.floor(ve("FAST_CACHE_RANGE_MAX_DUPLICATE_BYTES",16777216)),S=new Map,v=new Set,T=(f)=>{if(f.waiters.length===0)return;let P=f.waiters.splice(0);for(let q of P)q()},A=new AbortController,C=!1,V=()=>{A.abort();for(let f of S.values()){f.cancelled=!0;for(let P of f.controllers)P.abort();T(f)}};t.signal?.throwIfAborted(),t.signal?.addEventListener("abort",V,{once:!0});let D=0,z={wireBytes:0,logicalBytes:0,requests:0,retries:0,hedges:0,duplicateBytes:0},Y=xe(),H=performance.now(),G=Y?[]:null,O=(f,P)=>{if(!G)return;G[f]={index:f,...P}},I=(f,P,q)=>{if(G&&G[f])G[f][P]=q},ie=()=>Math.round((performance.now()-H)*10)/10,te=(f)=>{D+=f.byteLength,z.logicalBytes+=f.byteLength,pe("download",f.byteLength)};Se("downloadRequestStart");let K=Ot(A);z.requests++;let F=performance.now(),N=await ot(e,0,s-1,void 0,K,n);Se("downloadResponseHeaders");let L=[Math.max(.1,performance.now()-F)];O(0,{bytes:0,startMs:0,headersMs:ie(),firstChunkMs:null,bodyDoneMs:null,yieldMs:null,consumerWaitMs:null,streamed:!0});let ee=(f)=>{z.wireBytes+=f.byteLength,te(f)};if(N.status===200)return Fe(e,N,K,{idleTimeoutMs:n,onChunk:ee});if(N.status!==206)return K.abort(),A.abort(),t.signal?.removeEventListener("abort",V),Nt(e,{idleTimeoutMs:n,signal:t.signal});let B;try{B=nr(N.headers.get("content-range"))}catch(f){throw K.abort(),A.abort(),t.signal?.removeEventListener("abort",V),f}let _=B.total,x=Math.min(s,_)-1;if(B.start!==0||B.end!==x)throw K.abort(),A.abort(),t.signal?.removeEventListener("abort",V),Error(`Range response ${B.start}-${B.end} does not match 0-${x}/${_}`);let U=N.headers.get("content-length");if(U!==null&&Number(U)!==B.end-B.start+1)throw K.abort(),A.abort(),t.signal?.removeEventListener("abort",V),Error("Range response Content-Length does not match Content-Range");let R=N.headers.get("etag");if(!R||R.startsWith("W/"))return K.abort(),A.abort(),t.signal?.removeEventListener("abort",V),Nt(e,{idleTimeoutMs:n,signal:t.signal});let Z=B.end-B.start+1;I(0,"bytes",Z);let re;try{re=await Fe(e,N,K,{idleTimeoutMs:n,onChunk:ee}),I(0,"firstChunkMs",ie())}catch(f){throw K.abort(),A.abort(),t.signal?.removeEventListener("abort",V),f}if(re.first.byteLength>Z)throw K.abort(),A.abort(),t.signal?.removeEventListener("abort",V),Error(`Initial range exceeded the expected ${Z} bytes`);let we=Math.ceil(_/s),ce=x+1,be=(()=>{let f=_-ce;if(f<=0||we>=i)return s;let P=Math.ceil(f/i),q=65536;return Math.max(q,Math.min(s,Math.ceil(P/q)*q))})(),Le=ce>=_?0:Math.ceil((_-ce)/be),ke=Math.max(1,Math.min(i,Le||1,Math.floor(a/be)||1)),Pe=Math.min(Math.floor(_*m/100),E),Ae=[],Ft=1,de,dt=0,Re=0,bt=0,Ge=0,kt=(f,P)=>{let q=0;while(q<P.byteLength){if(f.pending===null)f.pending=new Uint8Array(c),f.pendingUsed=0;let oe=Math.min(P.byteLength-q,f.pending.byteLength-f.pendingUsed);if(f.pending.set(P.subarray(q,q+oe),f.pendingUsed),f.pendingUsed+=oe,q+=oe,f.pendingUsed===f.pending.byteLength)f.chunks.push(f.pending),f.pending=null,f.pendingUsed=0,T(f)}},Et=(f)=>{if(f.pending!==null&&f.pendingUsed>0)f.chunks.push(f.pending.subarray(0,f.pendingUsed)),T(f);f.pending=null,f.pendingUsed=0},vt=(f)=>{if(de===void 0)de=f;A.abort();for(let P of S.values()){P.error=de;for(let q of P.controllers)q.abort();T(P)}},xr=(f,P)=>{if(f.progress.length===0)return 0;let q=f.progress[f.progress.length-1];if(P-q.t>g)return 0;let oe=f.progress[0];for(let M of f.progress)if(M.t<=P-g)oe=M;else break;let p=P-oe.t;if(p<1)return 0;return Math.max(0,(f.received-oe.bytes)/p)},ir=(f)=>{if(!(f>0)||!Number.isFinite(f))return;if(Ae.push(f),Ae.length>16)Ae.shift()},Mr=(f,P)=>{if(f.done)return;if(Et(f),f.done=!0,f.completedAt=performance.now(),I(f.index+1,"bodyDoneMs",ie()),P!==void 0)ir(P);else{let q=f.firstByteAt??f.headersAt??f.startedAt;ir(f.received/Math.max(1,f.completedAt-q))}if(Ge++,Ge===Le)Se("downloadNetworkLastByte");for(let q of f.controllers)q.abort();f.controllers.clear(),T(f)},Pt=(f,P,q)=>{if(f.status===412)throw Error("ETag changed while downloading; range request rejected");if(f.status===200)throw Error("Server ignored the Range header on a subsequent request");if(f.status!==206)throw new ue(`Range request failed with ${f.status}`,f.status);let oe=nr(f.headers.get("content-range"));if(oe.start!==P||oe.end!==q||oe.total!==_)throw Error(`Range response ${oe.start}-${oe.end}/${oe.total} does not match requested ${P}-${q}/${_}`);if(f.headers.get("etag")!==R)throw Error("ETag changed while downloading");let p=f.headers.get("content-length"),M=q-P+1;if(p!==null&&Number(p)!==M)throw Error("Range response Content-Length does not match Content-Range")},Lr=async(f)=>{let P=0;while(f.received<f.size){if(C||f.cancelled||f.hedgeWon||de!==void 0)return;if(t.signal?.aborted){V();return}let q=Ot(A);f.controllers.add(q),dt++,z.requests++;let oe=performance.now(),{received:p,received:M}=f;try{let W=await ot(e,f.start+M,f.end,R,q,n);if(C||f.cancelled||f.hedgeWon||de!==void 0||A.signal.aborted)return;if(L.push(Math.max(.1,performance.now()-oe)),L.length>16)L.shift();if(f.headersAt===null)f.headersAt=performance.now(),I(f.index+1,"headersMs",ie());Pt(W,f.start+M,f.end);let X=await Fe(e,W,q,{idleTimeoutMs:n}),ne=(j)=>{if(C||f.cancelled||f.hedgeWon||de!==void 0)return;if(j.byteLength===0)return;if(p+j.byteLength>f.size)throw Error(`Range ${f.index} exceeded the expected ${f.size} bytes`);let se=performance.now();if(f.firstByteAt===null)f.firstByteAt=se,f.progress.push({t:se,bytes:p}),I(f.index+1,"firstChunkMs",ie());if(p+=j.byteLength,f.received=p,z.wireBytes+=j.byteLength,f.lastProgressAt=se,f.progress.push({t:se,bytes:p}),f.progress.length>128)f.progress.shift();kt(f,j)};if(X.first.byteLength>0)ne(X.first);for await(let j of X.rest){if(C||f.cancelled||f.hedgeWon||de!==void 0)break;ne(j)}if(C||f.cancelled||f.hedgeWon||de!==void 0)return;if(p!==f.size)throw Error(`Range ${f.index} ended after ${p} of ${f.size} bytes`);Mr(f);return}catch(W){if(C||f.cancelled||f.hedgeWon||de!==void 0||A.signal.aborted)return;if(ul(W)&&P<o){if(P++,f.retries=P,z.retries++,l>0)await fl(l,A.signal);if(C||f.cancelled||f.hedgeWon||de!==void 0||A.signal.aborted)return;continue}vt(W);return}finally{if(f.controllers.delete(q),dt--,!q.signal.aborted)q.abort()}}},sr=(f)=>{let P=S.get(f);if(P)return P;let q=f===1?ce:ce+(f-1)*be,oe=Math.min(q+be,_)-1,p=oe-q+1,M={index:f,start:q,end:oe,size:p,chunks:[],chunkHead:0,received:0,delivered:0,done:!1,error:void 0,cancelled:!1,hedgeWon:!1,controllers:new Set,waiters:[],startedAt:performance.now(),headersAt:null,firstByteAt:null,lastProgressAt:null,completedAt:null,progress:[],retries:0,hedgeAttempts:0,pending:null,pendingUsed:0};S.set(f,M),O(f+1,{bytes:p,startMs:ie(),headersMs:null,firstChunkMs:null,bodyDoneMs:null,yieldMs:null,consumerWaitMs:null,consumerWaitStartMs:null,streamed:!0});let W=Lr(M);return v.add(W),W.then(()=>v.delete(W),()=>v.delete(W)),M},lt=(f)=>{while(de===void 0&&!C&&Ft<=Le&&S.size<f)sr(Ft++)},ar=(f)=>{if(!r||f.hedgeAttempts>0||f.hedgeWon||f.done)return!1;let P=f.received,q=f.size-P;if(q<=0)return!1;let oe=Fa(L),p=performance.now(),M=xr(f,p),W=[];for(let Ne of S.values()){if(Ne===f||Ne.received===0)continue;let nt=xr(Ne,p);if(nt>0)W.push(nt)}for(let Ne of Ae.slice(-8))if(Ne>0)W.push(Ne);let X=Fa(W);if(!ll({isBlocking:!0,remainingBytes:q,minRemainingBytes:u,targetBytesPerMs:M,normalBytesPerMs:X,headerCostMs:oe,margin:d,activePumps:dt,concurrency:ke,activeHedges:Re,maxConcurrentHedges:k,totalHedges:z.hedges,maxHedges:w,duplicateSoFarBytes:z.duplicateBytes,activeHedgeReservedBytes:bt,maxDuplicateBytes:Pe}))return!1;f.hedgeAttempts++,z.hedges++,bt+=q,Re++,dt++;let j=f.start+P,se=f.end,me=Ot(A);f.controllers.add(me),z.requests++;let qe=[],Xe=0,Ve=!1,Ze=!1,Be=(Ne)=>{if(Ve)return;Ve=!0,bt=Math.max(0,bt-q),Re=Math.max(0,Re-1),z.duplicateBytes+=Math.max(0,Ne)},Qe=(async()=>{let Ne=performance.now();try{let nt=await ot(e,j,se,R,me,n);if(C||f.cancelled||f.done||f.hedgeWon||de!==void 0||A.signal.aborted)return;if(L.push(Math.max(.1,performance.now()-Ne)),L.length>16)L.shift();Pt(nt,j,se);let Bt=await Fe(e,nt,me,{idleTimeoutMs:n}),Te=0,Ti=(_e)=>{if(C||f.cancelled||f.done||f.hedgeWon||de!==void 0||me.signal.aborted)return;if(_e.byteLength===0)return;if(Te+_e.byteLength>q)throw Error(`Range ${f.index} hedge exceeded the expected ${q} bytes`);qe.push(_e),Te+=_e.byteLength,Xe+=_e.byteLength,z.wireBytes+=_e.byteLength};if(Bt.first.byteLength>0)Ti(Bt.first);for await(let _e of Bt.rest){if(C||f.cancelled||f.done||f.hedgeWon||de!==void 0||me.signal.aborted)break;Ti(_e)}if(C||f.cancelled||f.done||f.hedgeWon||de!==void 0||me.signal.aborted)return;if(Te!==q)throw Error(`Range ${f.index} hedge ended after ${Te} of ${q} bytes`);let po=f.received,Ri=Math.max(0,po-P);for(let _e of[...f.controllers])if(_e!==me)_e.abort();Et(f);let or=Math.min(Ri,q);for(let _e of qe){if(or>=_e.byteLength){or-=_e.byteLength;continue}let Ni=or>0?_e.subarray(or):_e;if(or=0,Ni.byteLength>0)kt(f,Ni)}f.received=f.size,f.hedgeWon=!0,Ze=!0,Be(Ri);let go=Math.max(1,performance.now()-Ne);Mr(f,q/go)}catch{}finally{if(!Ze)Be(Xe);if(f.controllers.delete(me),!me.signal.aborted)me.abort();dt--}})();return v.add(Qe),Qe.then(()=>v.delete(Qe),()=>v.delete(Qe)),!0},yn=async function*(f,P,q){let oe=0;for await(let p of f){if(oe+=p.byteLength,oe>P)throw Error(`${q} exceeded the expected ${P} bytes`);yield p}if(oe!==P)throw Error(`${q} ended after ${oe} of ${P} bytes`)},wn=(f,P)=>new Promise((q)=>{let oe=!1,p,M=(X)=>{if(oe)return;if(oe=!0,p)clearTimeout(p);q(X)},W=()=>M("signal");if(f.waiters.push(W),P!==void 0)p=setTimeout(()=>{let X=f.waiters.indexOf(W);if(X>=0)f.waiters.splice(X,1);M("timeout")},P),p.unref?.()}),bn=process.env.FAST_CACHE_ADAPTIVE_DOWNLOAD!=="0",ut=ke;lt(ut-1);let Tr={[Symbol.asyncIterator](){return async function*(){try{try{if(yield*yn(re.rest,Z-re.first.byteLength,"Initial range"),I(0,"bodyDoneMs",ie()),I(0,"yieldMs",ie()),I(0,"consumerWaitMs",0),Le===0)Se("downloadNetworkLastByte")}catch(f){if(de===void 0)de=f;throw A.abort(),de??f}lt(ut);for(let f=1;f<=Le;f++){if(de!==void 0)throw de;if(t.signal?.aborted)throw gi(t.signal);let P=S.get(f)??sr(f),q=0,oe=0,p=!1,M=performance.now();while(P.delivered<P.size){if(de!==void 0)throw de;if(t.signal?.aborted)throw gi(t.signal);if(P.chunkHead<P.chunks.length){let ne=P.chunks[P.chunkHead++];if(P.chunkHead>=P.chunks.length)P.chunks=[],P.chunkHead=0;P.delivered+=ne.byteLength,I(f+1,"yieldMs",ie()),oe+=Math.max(0,performance.now()-M);try{te(ne),yield ne}finally{M=performance.now()}continue}if(P.done){if(P.delivered!==P.size)throw Error(`Range ${f} ended after ${P.delivered} of ${P.size} bytes`);break}if(P.error!==void 0)throw P.error;let W=performance.now();if(!p)p=!0,I(f+1,"consumerWaitStartMs",ie());let X=await wn(P,r?b:void 0);if(q+=performance.now()-W,X==="timeout"){if(P.chunkHead<P.chunks.length||P.done)continue;if(de!==void 0)throw de;if(t.signal?.aborted)throw gi(t.signal);ar(P);continue}if(P.chunkHead<P.chunks.length||P.done)continue}if(I(f+1,"consumerWaitMs",Math.round(q*10)/10),I(f+1,"yieldMs",ie()),bn)ut=Ba(ut,ke,oe,q);S.delete(f),lt(ut),M=performance.now()}}finally{C=!0,t.signal?.removeEventListener("abort",V);for(let f of S.values()){f.cancelled=!0;for(let P of f.controllers)P.abort();T(f)}if(!K.signal.aborted)K.abort();if(!A.signal.aborted)A.abort();if(await Promise.allSettled([...v]),h("rangeVariant",(process.env.FAST_CACHE_RANGE_VARIANT??"").toUpperCase()),h("rangeStreaming",1),h("rangeLogicalBytes",z.logicalBytes),h("rangeWireBytes",z.wireBytes),h("rangeDuplicateBytes",Math.max(0,z.wireBytes-z.logicalBytes)),h("rangeHedgeDuplicateBytes",z.duplicateBytes),h("rangeMaxDuplicateBytes",Pe),h("rangeRequestCount",z.requests),h("rangeRetryCount",z.retries),h("rangeHedgeCount",z.hedges),h("downloadWindowFinal",ut),G)h("downloadRangeEvents",G),h("downloadRangeCount",G.length)}}()}};return{status:206,contentLength:_,first:re.first,rest:Tr,bytesRead:()=>D,url:e,concurrency:ke}}async function Ua(e,t={}){let r=(process.env.FAST_CACHE_RANGE_VARIANT??"").trim().toUpperCase();if(r.includes("H"))return hl(e,t,r.includes("F"));if(r)return dl(e,t);let n=t.idleTimeoutMs??3e4,i=Math.min(dn,Math.max(1,Math.floor(t.concurrency??1))),s=Math.max(1,Math.floor(t.blockBytes??yi(i))),a=(()=>{let _=Number(process.env.FAST_CACHE_RANGE_WINDOW_BYTES);if(Number.isInteger(_)&&_>=s&&_<=1024*rr)return _;return Math.min(Pa,Math.max(s,i*s))})(),o=new AbortController,c=()=>o.abort();t.signal?.throwIfAborted(),t.signal?.addEventListener("abort",c,{once:!0});let l=0,d=(_)=>{l+=_.byteLength,pe("download",_.byteLength)},u=async()=>(t.signal?.removeEventListener("abort",c),o.abort(),Nt(e,{idleTimeoutMs:n,signal:t.signal})),g=xe(),b=performance.now(),w=g?[]:null,k=(_,x)=>{if(!w)return;w[_]={index:_,...x}},y=()=>Math.round((performance.now()-b)*10)/10;Se("downloadRequestStart");let m=await ot(e,0,s-1,void 0,o,n);if(Se("downloadResponseHeaders"),w)k(0,{bytes:0,startMs:0,headersMs:y(),firstChunkMs:null,bodyDoneMs:null,yieldMs:null,consumerWaitMs:null});if(m.status===200)return Fe(e,m,o,{idleTimeoutMs:n,onChunk:d});if(m.status!==206)return u();let E;try{E=nr(m.headers.get("content-range"))}catch(_){throw o.abort(),t.signal?.removeEventListener("abort",c),_}let S=E.total,v=Math.min(s,S)-1;if(E.start!==0||E.end!==v)throw o.abort(),t.signal?.removeEventListener("abort",c),Error(`Range response ${E.start}-${E.end} does not match 0-${v}/${S}`);let T=m.headers.get("content-length");if(T!==null&&Number(T)!==E.end-E.start+1)throw o.abort(),t.signal?.removeEventListener("abort",c),Error("Range response Content-Length does not match Content-Range");let A=m.headers.get("etag");if(!A||A.startsWith("W/"))return u();let C=Math.ceil(S/s),V=v+1,D=(()=>{let _=S-V;if(_<=0||C>=i)return s;let x=Math.ceil(_/i),U=65536;return Math.max(U,Math.min(s,Math.ceil(x/U)*U))})(),z=V>=S?0:Math.ceil((S-V)/D),Y=Math.max(1,Math.min(i,z||1,Math.floor(a/D)||1)),H=new Map,G=1,O,I=!1,ie=(_)=>{if(O!==void 0||I)return;let x=_===1?V:V+(_-1)*D,U=Math.min(x+D,S)-1,R=U-x+1;if(w)k(_,{bytes:R,startMs:y(),headersMs:null,bodyDoneMs:null,yieldMs:null,consumerWaitMs:null,consumerWaitStartMs:null});let Z=(async()=>{let re=await ot(e,x,U,A,o,n);if(w&&w[_])w[_].headersMs=y();if(re.status===412)throw Error("ETag changed while downloading; range request rejected");if(re.status===200)throw Error("Server ignored the Range header on a subsequent request");if(re.status!==206)throw new ue(`Range request failed with ${re.status}`,re.status);let we=nr(re.headers.get("content-range"));if(we.start!==x||we.end!==U)throw Error(`Range response ${we.start}-${we.end} does not match requested ${x}-${U}`);if(we.total!==S)throw Error(`Range response total ${we.total} does not match ${S}`);if(re.headers.get("etag")!==A)throw Error("ETag changed while downloading");let ce=re.headers.get("content-length");if(ce!==null&&Number(ce)!==R)throw Error("Range response Content-Length does not match Content-Range");let be=await Fe(e,re,o,{idleTimeoutMs:n}),Le=new Uint8Array(R),ke=0,Pe=(Ae)=>{if(ke+Ae.byteLength>R)throw Error(`Range ${_} exceeded the expected ${R} bytes`);Le.set(Ae,ke),ke+=Ae.byteLength};if(be.first.byteLength>0)Pe(be.first);for await(let Ae of be.rest)Pe(Ae);if(ke!==R)throw Error(`Range ${_} ended after ${ke} of ${R} bytes`);if(_===z)Se("downloadNetworkLastByte");if(w&&w[_])w[_].bodyDoneMs=y();return Le})();Z.catch((re)=>{if(O===void 0)O=re;o.abort()}),H.set(_,Z)},te=(_)=>{while(O===void 0&&!I&&G<=z&&H.size<_)ie(G++)},K;try{if(K=await Fe(e,m,o,{idleTimeoutMs:n,onChunk:d}),w&&w[0])w[0].firstChunkMs=y()}catch(_){throw o.abort(),t.signal?.removeEventListener("abort",c),O??_}let F=E.end-E.start+1;if(w&&w[0])w[0].bytes=F;if(K.first.byteLength>F)throw o.abort(),t.signal?.removeEventListener("abort",c),Error(`Initial range exceeded the expected ${F} bytes`);let N=process.env.FAST_CACHE_ADAPTIVE_DOWNLOAD!=="0",L=Y;te(L-1);let ee=async function*(_,x,U){let R=0;for await(let Z of _){if(R+=Z.byteLength,R>x)throw Error(`${U} exceeded the expected ${x} bytes`);yield Z}if(R!==x)throw Error(`${U} ended after ${R} of ${x} bytes`)},B={[Symbol.asyncIterator](){return async function*(){try{try{if(yield*ee(K.rest,F-K.first.byteLength,"Initial range"),w&&w[0])w[0].bodyDoneMs=y(),w[0].yieldMs=y(),w[0].consumerWaitMs=0}catch(x){throw O??x}te(L);let _=performance.now();for(let x=1;x<=z;x++){let U=H.get(x);if(!U)throw O??Error("Range request was not started");let R=performance.now();if(w&&w[x])w[x].consumerWaitStartMs=y();let Z;try{Z=await U}catch(ce){throw O??ce}let re=performance.now()-R;if(w&&w[x])w[x].consumerWaitMs=Math.round(re*10)/10,w[x].yieldMs=y();let we=R-_;if(N)L=Ba(L,Y,we,re);H.delete(x),te(L),d(Z),_=performance.now(),yield Z}}finally{if(h("downloadWindowFinal",L),w)h("downloadRangeEvents",w),h("downloadRangeCount",w.length);if(I=!0,t.signal?.removeEventListener("abort",c),H.size)o.abort(),await Promise.allSettled(H.values()),H.clear()}}()}};return{status:206,contentLength:S,first:K.first,rest:B,bytesRead:()=>l,url:e,concurrency:Y}}import{spawn as pl}from"node:child_process";import{lstatSync as gl,statSync as yl}from"node:fs";import*as ln from"node:path";var Wa=`#!/usr/bin/env python3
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
`;var wl=8,bl=4096,kl=117440512,El=750,vl={PATH:"/usr/sbin:/usr/bin:/sbin:/bin",LC_ALL:"C"},Sl=(e,t,r)=>pl(e,t,r);function Al(e){let t=e.trim();if(!/^\d+$/.test(t))return 0;let r=Number(t);return Number.isSafeInteger(r)&&r<=kl?r:0}function za(e,t={}){let r=t.env??process.env;if(r.FAST_CACHE_INODE_PREFETCH==="0"||r.GITHUB_ACTIONS!=="true"||r.RUNNER_ENVIRONMENT!=="github-hosted"||(t.platform??process.platform)!=="linux"||(t.arch??process.arch)!=="x64"||!(t.bun??typeof Bun<"u"))return;let n=new Set;for(let E of e){if(n.size>=wl)break;n.add(ln.resolve(E))}if(n.size===0)return;let i,s,a,o,c,l="",d=0,u=!1,g=!1,b=t.rootDev,w=(E,S=!1)=>{if(g)return;if(g=!0,c!==void 0)clearTimeout(c);if(S){try{i?.kill("SIGTERM")}catch{}try{i?.unref?.()}catch{}i?.stdin?.destroy(),i?.stdout?.destroy()}a?.(E)},k=()=>{if(i)return;let E;try{E=(t.spawn??Sl)("/usr/bin/sudo",["-n","--","/usr/bin/python3","-I","-S","-c",Wa],{cwd:"/",env:vl,shell:!1,stdio:["pipe","pipe","ignore"]})}catch{g=!0,s=Promise.resolve(0);return}i=E,s=new Promise((S)=>{a=S}),E.on("error",()=>w(0)),E.on("close",(S)=>w(S===0?Al(l):0)),E.stdin?.on("error",()=>w(0,!0)),E.stdin?.on("drain",()=>{u=!1}),E.stdout?.on("error",()=>w(0,!0)),E.stdout?.on("data",(S)=>{if(l.length<32)l+=String(S)})};return{created:(E)=>{if(o||g||u||d>=bl)return;let S=E;if(!n.has(S)&&!n.has(ln.dirname(S)))return;let v;try{v=gl(S),b??=yl("/").dev}catch{return}if(v.isSymbolicLink()||!v.isDirectory())return;if(v.dev!==b||!Number.isSafeInteger(v.ino)||v.ino<=0)return;if(k(),!i?.stdin)return;try{u=!i.stdin.write(`${v.ino}
`),d++}catch{w(0,!0)}},stop:()=>{if(o)return o;if(!i||!s)return o=Promise.resolve(0);try{i.stdin?.end()}catch{w(0,!0)}if(!g)c=setTimeout(()=>w(0,!0),t.timeoutMs??El);return o=s}}}function ki(e){e.release?.()}function Cl(e){if(!e||e.length===0)throw new Ie("Path Validation Error: At least one directory or file path is required")}function _l(e){if(e.length>512)throw new Ie(`Key Validation Error: ${e} cannot be larger than 512 characters.`);if(!/^[^,]*$/.test(e))throw new Ie(`Key Validation Error: ${e} cannot contain commas.`)}function Ha(e,t){let r=un.resolve(t),n=e.filter((i)=>!/[*?[]/.test(i));return $n(n,r).filter((i)=>i!==r&&i!==un.parse(i).root)}function xl(e=process.env){let t=e.FAST_CACHE_PARALLEL_DECOMPRESS;if(!t)return 0;let r=Number(t);if(!Number.isFinite(r)||r<1)return 0;return Math.min(32,Math.floor(r))}function Ml(e,t,r=process.env,n=process.platform){if(n!=="linux")return[];let i=r.FAST_CACHE_NOATIME;if(!(i==="1"||i===void 0&&Pr(r,n)))return[];return Ha(e,t)}var Ll=16777216,Tl=67108864,Rl=100;function Nl(e){return e.bun&&e.platform==="linux"&&e.arch==="x64"&&e.concurrency===8&&e.contentLength!==void 0&&e.contentLength>=Ll&&e.contentLength<=Tl&&e.format==="zstd"&&e.framed&&e.connectMs<=Rl}function Ol(e,t){let r={connectStart:t,waitMs:0,lastByteAt:performance.now()};return{rest:{[Symbol.asyncIterator](){let i=e[Symbol.asyncIterator]();return{async next(){let s=performance.now();try{let a=await i.next();if(a.done)r.eofAt=performance.now(),Ke("downloadEof");else r.lastByteAt=performance.now();return a}finally{r.waitMs+=performance.now()-s}},async return(s){if(i.return)return i.return(s);return{value:void 0,done:!0}},async throw(s){if(i.throw)return i.throw(s);throw s}}}},timing:r}}function Fl(e){let t=rn.byteLength,r=e.contentLength===void 0?void 0:e.contentLength-t;if(e.first.byteLength>=t)return{...e,first:e.first.subarray(t),contentLength:r};let n=t-e.first.byteLength,i={[Symbol.asyncIterator](){return async function*(){for await(let s of e.rest){if(n>0){if(s.byteLength<=n){n-=s.byteLength,ki(s);continue}let a=s.release,o=s.subarray(n);if(a)o.release=a;n=0,yield o;continue}yield s}}()}};return{...e,first:new Uint8Array(0),rest:i,contentLength:r}}function wi(e){if(h("bodyWaitMs",e.waitMs),e.lastByteAt!==void 0)h("bodyLastMs",e.lastByteAt-e.connectStart);if(e.eofAt!==void 0)h("finishAfterBodyMs",performance.now()-e.eofAt)}async function Pl(e,t){let r=performance.now(),n=0,i=e.first.byteLength;if(e.first.byteLength>0){let o=performance.now();await t.write(e.first),n+=performance.now()-o,ki(e.first)}for await(let o of e.rest){i+=o.byteLength;let c=performance.now();await t.write(o),n+=performance.now()-c,ki(o)}if(e.contentLength!==void 0&&i!==e.contentLength)throw Error(`Incomplete download. Expected ${e.contentLength} bytes, got ${i}`);let a=performance.now()-r;return pe("decompressed",i),{downloadMs:a,extractMs:n}}async function Bl(e,t,r,n,i=!1){let s=Ir(t,i);if(!s)return{...await Pl(e,r),decompressMs:0};let a=performance.now(),o=0,c=0,l=0,d=e.first.byteLength,u=(async()=>{for await(let b of s){l+=b.byteLength,pe("decompressed",b.byteLength);let w=performance.now();await r.write(b),c+=performance.now()-w}})();u.catch((b)=>s.destroy(b));try{let b=e.first;if(b.byteLength>0){let w=performance.now(),k=b.release;if(!(k?s.write(b,k):s.write(b)))await $t(s);o+=performance.now()-w}for await(let w of e.rest){n?.throwIfAborted(),d+=w.byteLength;let k=performance.now(),y=w.release;if(!(y?s.write(w,y):s.write(w)))await $t(s);o+=performance.now()-k}if(s.end(),await u,e.contentLength!==void 0&&d!==e.contentLength)throw Error(`Incomplete download. Expected ${e.contentLength} bytes, got ${d}`)}catch(b){throw s.destroy(b),await u.catch(()=>{return}),b}let g=performance.now()-a;return h("decompressedBytes",l),{downloadMs:g,extractMs:c,decompressMs:o}}function bi(e){let t=e;if(t.name==="HttpError"&&typeof t.statusCode==="number"&&t.statusCode>=500)lr(`Failed to restore: ${t.message}`);else De(`Failed to restore: ${t.message??String(e)}`)}async function $a(e,t,r=[],n={},i=!1){Ke("restoreCacheStart"),Cl(e);let s=zt();if(!Yi(s)){ge(`Cache restore skipped: the effective cache-mode '${s}' does not permit reads.`),Ee(`Skipped restore for paths [${e.join(", ")}] with primary key '${t}'.`);return}let a=[t,...r];if(a.length>10)throw new Ie("Key Validation Error: Keys are limited to a maximum of 10.");for(let E of a)_l(E);let o=Wt();Ee(`Cache service version: ${o}`);let c=sn(),l=o==="v2"?Ra:xa,d;Ke("lookupStart"),Ce("restore.lookup");try{d=await l.getCacheEntry(t,r,e,c,i)}catch(E){let S=E.message??"";if(S.includes(es)){bi(new An(S));return}bi(E);return}finally{ye("restore.lookup"),Ke("lookupEnd")}if(!d){Ee(`Cache not found for version of keys: ${a.join(", ")}`);return}try{h("downloadHost",new URL(d.archiveLocation).hostname)}catch{}if(o==="v2")if(d.cacheKey!==t)ge(`Cache hit for restore-key: ${d.cacheKey}`);else ge(`Cache hit for: ${d.cacheKey}`);if(n.lookupOnly)return ge("Lookup only - skipping download"),d.cacheKey;let u=Vt(),g=$n(e,u),b=Ml(e,u),w=16777216,k,y=new Un({destination:u,allowedRoots:g,noatimeRoots:b,onDirectoryCreated:(E)=>k?.created(E),onFirstFileStart:()=>Se("firstFileStart"),onFirstFileOpen:()=>Se("firstFileOpen"),concurrency:parseInt(process.env.FAST_CACHE_EXTRACT_CONCURRENCY??"64",10),maxBufferedBytes:parseInt(process.env.FAST_CACHE_MAX_BUFFERED_BYTES??String(134217728),10),onWarning:(E)=>Ee(E)}),m;try{let E=performance.now();Ke("connectStart"),Ce("restore.connect");let S=parseInt(process.env.FAST_CACHE_SOCKET_TIMEOUT_MS??"30000",10),v=Da();m=v>1&&Ia(d.archiveLocation)?await Ua(d.archiveLocation,{concurrency:v,idleTimeoutMs:S}):await Nt(d.archiveLocation,{idleTimeoutMs:S}),ye("restore.connect"),Ke("connectEnd");let A=performance.now()-E;h("downloadMode",m.concurrency!==void 0?"ranges":"single"),h("downloadConcurrency",m.concurrency??1);let C=xe()?Ol(m.rest,E):void 0,V=C?{...m,rest:C.rest}:m;if(h("downloadBytes",m.contentLength??0),m.contentLength!==void 0)ge(`Cache Size: ~${Math.round(m.contentLength/1048576)} MB (${m.contentLength} B)`);if(m.first.byteLength===0)throw Error("Downloaded cache archive is empty");if(process.env.FAST_CACHE_INODE_PREFETCH==="1"||m.contentLength===void 0||m.contentLength>=w)k=za(Ha(e,u));let z=is(m.first),Y=ii(m.first),H=aa(m.first),G=H&&!Y?Fl(V):V;if(H&&process.env.FAST_CACHE_FAST_TAR!=="0")y.setFastTar(!0);y.setArchiveBytes(m.contentLength);let O=Y?xl():0,I=Y&&typeof Bun>"u"&&O===0,ie=!I&&O===0&&Nl({bun:typeof Bun<"u",platform:process.platform,arch:process.arch,concurrency:m.concurrency,contentLength:m.contentLength,format:z,framed:Y,connectMs:A});if(h("pipelinedZstd",ie),Y&&O>0){Ke("extractStart"),Ce("restore.extract");let F=new ai(O);try{let N=await da(V.first,V.rest,y,F),L=await y.finish();if(C)wi(C.timing);return ye("restore.extract",{meta:{format:z,framed:!0,parallelDecompress:O}}),h("parallelDecompressConcurrency",O),h("parallelDecompressFrames",N.frames),h("parallelDecompressedBytes",N.decompressedBytes),h("entries",L.entries),h("files",L.files),h("directories",L.directories),h("symlinks",L.symlinks),h("hardlinks",L.hardlinks),h("peakExtractBuffer",L.maxBufferedBytes),h("inlineNativeFiles",L.inlineNativeFiles),h("noatimeRoots",L.noatimeRoots),ge("Cache restored successfully"),d.cacheKey}finally{await F.close().catch(()=>{return})}}if(I){Ke("extractStart"),Ce("restore.extract"),await ca(V.first,V.rest,y);let F=await y.finish();if(C)wi(C.timing);return ye("restore.extract",{meta:{format:z,framed:!0}}),h("entries",F.entries),h("files",F.files),h("directories",F.directories),h("symlinks",F.symlinks),h("hardlinks",F.hardlinks),h("peakExtractBuffer",F.maxBufferedBytes),h("inlineNativeFiles",F.inlineNativeFiles),h("noatimeRoots",F.noatimeRoots),ge("Cache restored successfully"),d.cacheKey}Ke("extractStart"),Ce("restore.extract");let te=await Bl(G,z,y,void 0,ie),K=await y.finish();if(C)wi(C.timing);if(ye("restore.extract",{meta:{format:z,downloadMs:te.downloadMs,decompressMs:te.decompressMs,extractorMs:te.extractMs}}),h("entries",K.entries),h("files",K.files),h("directories",K.directories),h("symlinks",K.symlinks),h("hardlinks",K.hardlinks),h("peakExtractBuffer",K.maxBufferedBytes),Y)h("inlineNativeFiles",K.inlineNativeFiles);if(h("noatimeRoots",K.noatimeRoots),h("openFileHandles",y.openFileHandles),y.openFileHandles>0)De(`${y.openFileHandles} file handle(s) were left open`);return ge("Cache restored successfully"),d.cacheKey}catch(E){await y.finish().catch(()=>{return}),bi(E);return}finally{if(k){let E=await k.stop().catch(()=>0);if(h("inodePrefetchBytes",E),!E)Ee("No inode table prefetch advice was issued")}}}it();ze();Je();Me();en();ze();Me();_t();import{spawn as Dl}from"node:child_process";import{once as Il}from"node:events";import{createReadStream as Ul,createWriteStream as Ga,mkdtempSync as Wl,rmSync as qa,statSync as zl}from"node:fs";import{availableParallelism as Va,tmpdir as Hl}from"node:os";import*as vi from"node:path";import{Readable as $l}from"node:stream";import{finished as Gl,pipeline as ql}from"node:stream/promises";var wt=1048576,Ei=16*wt,Vl=128*wt;function Ya(e,t){if(e==="gzip")return null;let r=process.env.FAST_CACHE_STREAM_FRAME_BYTES;if(r!==void 0&&r!==""){let a=Number(r);if(!Number.isFinite(a)||a<=0)return null;return Math.max(4096,Math.floor(a))}let n=process.env.FAST_CACHE_STREAM_FRAME_MIB;if(n===void 0||n==="")return null;let i=n.trim().toLowerCase();if(i==="0"||i==="off"||i==="false")return null;if(i==="dynamic"){if(!t||t.entriesScanned===0||t.observedBytes===0)return null;if(!t.truncated){if(t.observedBytes<Ei)return null;let a=Math.max(Ei,Math.min(Vl,t.observedBytes/8));return Math.max(Ei,Math.round(a/wt)*wt)}if(t.largeFileFraction>=.25)return 16*wt;if(t.largeFileFraction<=.05)return 64*wt;return 32*wt}let s=Number(n);if(!Number.isFinite(s)||s<=0)return null;return Math.max(4096,Math.round(s*wt))}function Ka(){let e=Number(process.env.FAST_CACHE_STREAM_FRAME_CONCURRENCY);if(Number.isFinite(e)&&e>0)return Math.min(8,Math.floor(e));let t=typeof Va==="function"?Va():1;return Math.max(1,Math.min(4,t-1))}async function Yl(e,t,r,n){let i=Mn(r,{threads:n});if(i){let a=Dl("zstd",i,{stdio:["pipe","pipe","pipe"]}),o=Ga(t,{highWaterMark:1048576});a.stdout.pipe(o);let c=[];a.stderr.on("data",(u)=>c.push(u)),a.stdin.on("error",()=>{return}),o.on("error",()=>{return});let l=new Promise((u,g)=>{a.on("error",g),a.on("exit",(b)=>{if(b===0)u();else g(Error(`stream frame zstd exited ${b??"signal"}: ${Buffer.concat(c).toString("utf8").slice(-500)}`))})}),d;try{for(let u of e)if(!a.stdin.write(u))await Il(a.stdin,"drain");a.stdin.end()}catch(u){d=u,a.stdin.destroy(u)}try{await l,await Gl(o)}catch(u){throw o.destroy(),u}if(d)throw d;return}let s=Dr(r,{threads:n});await ql($l.from(e,{objectMode:!1}),s,Ga(t,{highWaterMark:1048576}))}async function*Ja(e,t,r,n){let i=Math.max(1,Math.floor(n)),s=Math.max(i+2,4),a=Wl(vi.join(Hl(),"fast-cache-streamframes-")),o=[],c=[],l=0,d=0,u=0,g=!1,b=!1,w,k,y,m,E=()=>{let H=k;k=void 0,H?.()},S=()=>{if(l<i)return Promise.resolve();return new Promise((H)=>{y=H})},v=()=>{l--;let H=y;y=void 0,H?.()},T=()=>{if(o.length<s)return Promise.resolve();return new Promise((H)=>{m=H})},A=()=>{if(o.length<s){let H=m;m=void 0,H?.()}},C=(H,G)=>{let O=u++,I=vi.join(a,`${O}.zst`);if(l++,l>d)d=l;let ie=process.env.FAST_CACHE_STREAM_FRAME_ZSTD_THREADS??"1",te=(async()=>{try{await Yl(H,I,t,ie);let K=zl(I).size;if(K<=0)throw Error(`stream frame ${O} compressed to zero bytes`);return{index:O,file:I,bytes:K,uncompressedBytes:G}}finally{v()}})();te.catch(()=>{return}),c.push(te),o.push({index:O,promise:te}),E()},V=(async()=>{try{let H=[],G=0;for await(let O of e){if(g)break;if(O.byteLength===0)continue;let I=0;while(I<O.byteLength){if(g)break;if(G===0&&l>=i)await S();if(g)break;let ie=Math.min(O.byteLength-I,r-G);if(H.push(O.subarray(I,I+ie)),G+=ie,I+=ie,G>=r){if(o.length>=s)await T();if(g)break;let te=H,K=G;H=[],G=0,pe("archive.uncompressed",K),C(te,K)}}}if(!g&&G>0){if(o.length>=s)await T();if(!g){let O=H,I=G;H=[],G=0,pe("archive.uncompressed",I),C(O,I)}}}catch(H){w=H}finally{b=!0,E()}})(),D=0,z=0,Y=0;try{yield tt({t:"FCA",v:1});while(!0){if(o.length>0){let H=o.shift();A();let G=await H.promise;if(process.env.TRACE_STREAM_FRAMES)console.error("consumer job",H.index,G.bytes);D++,z+=G.bytes,Y+=G.uncompressedBytes,yield tt({t:"f",k:"chunk",n:G.bytes});let O=Ul(G.file);for await(let I of O)yield I;qa(G.file,{force:!0});continue}if(b){if(w)throw w;break}await new Promise((H)=>{k=H})}yield tt({t:"end"})}finally{g=!0;let H=y;y=void 0,H?.();let G=m;if(m=void 0,G?.(),E(),await V.catch(()=>{return}),await Promise.allSettled(c),qa(a,{recursive:!0,force:!0}),h("streamFrames",D),h("streamFrameTargetBytes",r),h("streamFrameConcurrencyLimit",i),h("streamFrameConcurrencyMax",d),h("streamFrameSpoolBytes",z),h("streamFrameUncompressedBytes",Y),D>0)h("framedArchive",!0)}}Me();import{closeSync as Kl,constants as Xa,lstatSync as Jl,openSync as jl,readdirSync as Xl,readSync as Zl}from"node:fs";import*as Za from"node:path";import{constants as Ql,zstdCompressSync as eu}from"node:zlib";var tu=1048576,ru=8388608,nu=Xa.O_NOFOLLOW??0;function fn(e,t){let r=process.env[e];if(r===void 0)return t;let n=Number(r);return Number.isFinite(n)&&n>0?n:t}function hn(e,t={}){return{enabled:!1,level:3,threads:"default",skipped:e,entriesScanned:0,observedBytes:0,largeFileFraction:0,sampledFiles:0,sampleBytes:0,ratioL1:1,ratioL3:1,compressMsL1:0,compressMsL3:0,predictedMsL1:0,predictedMsL3:0,scanMs:0,readMs:0,compressMs:0,totalMs:0,truncated:!1,...t}}function ja(e,t){if(e.length===0)return{bytes:0,ms:0};let r=e.length===1?e[0]:Buffer.concat(e),n=performance.now();return{bytes:eu(r,{params:{[Ql.ZSTD_c_compressionLevel]:t}}).byteLength,ms:performance.now()-n}}function Qa(e){if(process.env.FAST_CACHE_ADAPTIVE_COMPRESSION==="0")return hn("disabled");if(e.length===0)return hn("no-roots");let t=Math.floor(fn("FAST_CACHE_ADAPTIVE_SCAN_LIMIT",1024)),r=Math.max(1,Math.floor(fn("FAST_CACHE_ADAPTIVE_SAMPLE_FILES",8))),n=Math.max(4096,Math.floor(fn("FAST_CACHE_ADAPTIVE_SAMPLE_BYTES",131072))),i=fn("FAST_CACHE_ADAPTIVE_UPLOAD_MBPS",60),s=performance.now(),a=performance.now(),o=[],c=[...e].reverse(),l=0,d=0,u=0,g=!1;while(c.length>0&&l<t){let B=c.pop(),_;try{_=Xl(B)}catch{continue}for(let x of _){if(l>=t){g=!0;break}let U=Za.join(B,x),R;try{R=Jl(U)}catch{continue}if(l++,R.isDirectory())c.push(U);else if(R.isFile()){if(o.push({path:U,size:R.size}),d+=R.size,R.size>=tu)u+=R.size}}}if(c.length>0)g=!0;let b=performance.now()-a;if(o.length===0||d<ru)return hn("small-or-empty",{entriesScanned:l,observedBytes:d,largeFileFraction:d?u/d:0,scanMs:b,totalMs:performance.now()-s,truncated:g});o.sort((B,_)=>_.size-B.size);let w=[];if(o.length<=r)w.push(...o);else{let B=Math.max(1,Math.ceil(r/2));for(let R=0;R<B;R++)w.push(o[R]);let _=r-w.length,x=B,U=o.length-x;for(let R=0;R<_&&U>0;R++){let Z=x+Math.min(U-1,Math.floor((R+.5)*U/_));w.push(o[Z])}}let k=performance.now(),y=[],m=0;for(let B of w){if(B.size<=0)continue;let _=[],x=B.size<=n?[0]:B.size<=n*3?[0,Math.max(0,B.size-n)]:[0,Math.floor(B.size/2-n/2),Math.max(0,B.size-n)],U=new Set,R=-1;try{R=jl(B.path,Xa.O_RDONLY|nu);for(let Z of x){if(U.has(Z)||Z<0||Z>=B.size)continue;U.add(Z);let re=Math.min(n,B.size-Z);if(re<=0)continue;let we=Buffer.allocUnsafe(re),ce=0;try{while(ce<re){let be=Zl(R,we,ce,re-ce,Z+ce);if(be<=0)break;ce+=be}}catch{continue}if(ce>0)_.push(ce===we.length?we:we.subarray(0,ce)),m+=ce}}catch{}finally{if(R>=0)Kl(R)}if(_.length>0)y.push({size:B.size,chunks:_,bytes:_.reduce((Z,re)=>Z+re.byteLength,0)})}let E=performance.now()-k;if(m===0||y.length===0)return hn("no-samples",{entriesScanned:l,observedBytes:d,largeFileFraction:d?u/d:0,scanMs:b,readMs:E,totalMs:performance.now()-s,truncated:g});let S=performance.now(),v=0,T=0,A=0,C=0,V=0,D=0,z=0;for(let B of y){let _=ja(B.chunks,1),x=ja(B.chunks,3);D+=_.ms,z+=x.ms,v+=_.bytes,T+=x.bytes;let U=Math.max(1,B.size);A+=_.bytes/B.bytes*U,C+=x.bytes/B.bytes*U,V+=U}let Y=performance.now()-S,H=A/V,G=C/V,O=m/Math.max(D,.05),I=m/Math.max(z,.05),ie=i*1024*1024/1e3,te=Math.max(d/O,d*H/ie),K=Math.max(d/I,d*G/ie),F=d?u/d:0,N=F>=.7;return{enabled:!0,level:G>=.95?1:3,threads:N?"all":"default",entriesScanned:l,observedBytes:d,largeFileFraction:F,sampledFiles:y.length,sampleBytes:m,ratioL1:H,ratioL3:G,compressMsL1:D,compressMsL3:z,predictedMsL1:te,predictedMsL3:K,scanMs:b,readMs:E,compressMs:Y,totalMs:performance.now()-s,truncated:g}}function Si(e,t){if(!xe())return;if(!e){h("adaptiveCompression","disabled");return}if(h("adaptiveCompression",e.enabled?"sampled":e.skipped??"skipped"),h("adaptiveSamplingMs",e.totalMs),h("adaptiveScanMs",e.scanMs),h("adaptiveReadMs",e.readMs),h("adaptiveCompressMs",e.compressMs),h("adaptiveEntriesScanned",e.entriesScanned),h("adaptiveTruncated",e.truncated),h("adaptiveObservedBytes",e.observedBytes),h("adaptiveLargeFileFraction",e.largeFileFraction),h("adaptiveSampledFiles",e.sampledFiles),h("adaptiveSampleBytes",e.sampleBytes),e.enabled)h("adaptiveRatioL1",e.ratioL1),h("adaptiveRatioL3",e.ratioL3),h("adaptiveCompressMsL1",e.compressMsL1),h("adaptiveCompressMsL3",e.compressMsL3),h("adaptivePredictedMsL1",e.predictedMsL1),h("adaptivePredictedMsL3",e.predictedMsL3),h("adaptiveChosenLevel",e.level),h("adaptiveChosenThreads",e.threads);if(t)h("adaptiveCompressionMethod",t)}_t();var ct=1048576;function iu(e){if(!e||e.length===0)throw new Ie("Path Validation Error: At least one directory or file path is required")}function su(e){if(e.length>512)throw new Ie(`Key Validation Error: ${e} cannot be larger than 512 characters.`);if(!/^[^,]*$/.test(e))throw new Ie(`Key Validation Error: ${e} cannot contain commas.`)}function au(e){let t=Number(process.env.CACHE_UPLOAD_CHUNK_SIZE),r=e;if(Number.isFinite(t)&&t>0)r=Math.min(128*ct,t*ct);return Math.max(1,r??32*ct)}function eo(){let e=Number(process.env.CACHE_UPLOAD_CONCURRENCY);if(Number.isFinite(e)&&e>0)return Math.min(64,Math.floor(e));return 8}async function ro(e,t,r={},n=!1){try{return await ou(e,t,r,n)}finally{wa()}}async function ou(e,t,r,n){Ce("save.setup"),iu(e),su(t);let i=zt();if(!Ki(i))return ge(`Cache save skipped: the effective cache-mode '${i}' does not permit writes.`),Ee(`Skipped save for paths [${e.join(", ")}] with key '${t}'.`),-1;let s=Wt();Ee(`Cache service version: ${s}`);let a=sn(),o=Vt();ye("save.setup"),Ce("save.resolve");let c=await Os(e,o);if(ye("save.resolve"),Ee("Cache Paths:"),Ee(JSON.stringify(c.names)),c.roots.length===0)throw Error("Path Validation Error: Path(s) specified in the action for caching do(es) not exist, hence no cache is being saved.");let l=performance.now(),d=-1,u={entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0};if(s==="v2"){let g=parseInt(process.env.FAST_CACHE_UPLOAD_BLOCK_SIZE??String(4*ct),10),b=Math.max(4*ct,Number.isFinite(g)?g:4*ct),w=!1;try{w=ra(c.roots,Math.floor(b*.9))}catch{w=!1}if(h("uploadPreconnectEligible",w),w||process.env.FAST_CACHE_PRECONNECT_ALL==="1")ga();Ce("save.reserve");let k=Na(t,e,a,n),y=k.then((S)=>(ye("save.reserve"),new fi(S.uploadUrl,{blockSize:b,concurrency:eo(),startedAt:l}))),m=await to(c.roots,o,a,y,(S)=>{u=S}),E=await k;Ce("save.finalize"),d=await Oa(t,E.version,m.size),ye("save.finalize"),ge(`Cache Size: ~${Math.round(m.size/ct)} MB (${m.size} B)`)}else{Ce("save.reserve");let g=await Ma(t,e,a,n);ye("save.reserve");let b=new hi(Ta(g.cacheId),{token:ht(),uploadChunkSize:au(r.uploadChunkSize),concurrency:eo()}),w=await to(c.roots,o,a,b,(k)=>{u=k});Ce("save.commit"),await La(g.cacheId,w.size),ye("save.commit"),ge(`Cache Size: ~${Math.round(w.size/ct)} MB (${w.size} B)`),ge("Cache saved successfully"),d=g.cacheId}return h("cacheId",d),h("compression",a),h("tarEntries",u.entries),h("tarFiles",u.files),h("tarSymlinks",u.symlinks),h("tarHardlinks",u.hardlinks),h("saveWallMs",performance.now()-l),d}async function to(e,t,r,n,i){let s={workspace:t,roots:e,onEntry:kn()?(()=>{let w=0;return()=>{if(++w%1e4===0)Ee(`Packing ${w} entries so far`)}})():void 0,onFileBytes:(w)=>pe("archive.read",w),onStats:i},a=null;if(r==="gzip")_n(null),Si(null,r);else Ce("save.adaptiveSample"),a=Qa(e),ye("save.adaptiveSample"),Si(a,r),_n(a);let o;if(n instanceof Promise)n.catch(()=>{return});let c=r==="gzip"?null:Ya(r,a),l=null,d;if(c!==null)d=Ja(ni(s,null),r,c,Ka());else l=r==="gzip"?null:Ar(s),d=oa(s,r,l);let u=d??os(ni(s,l),r,(w)=>pe("archive.uncompressed",w)),g=d||r==="gzip"?u:async function*(){let w=u[Symbol.asyncIterator](),k=!1;try{let y=await w.next();if(k=y.done===!0,yield rn,!y.done){yield y.value;for(;;){let m=await w.next();if(m.done){k=!0;break}yield m.value}}}finally{if(!k)await w.return?.().catch(()=>{return})}}();Ce("save.upload");let b=0;try{for await(let w of g){if(o??=await n,b+=w.byteLength,b>ji)throw Error(`Cache size of ~${Math.round(b/ct)} MB (${b} B) is over the 10GB limit, not saving cache.`);await o.write(w,{owned:!0})}return await(o??await n).finish()}finally{if(ye("save.upload",{bytes:b}),b>0)h("uploadedBytes",b)}}Je();var so="path",ao="key",cu="restore-keys",du="upload-chunk-size",oo="enableCrossOsArchive",lu="fail-on-cache-miss",uu="lookup-only",no="cache-hit",fu="cache-primary-key",hu="cache-matched-key",Ci="CACHE_KEY",_i="CACHE_RESULT",mu="GITHUB_REF";class pn{saveState(e,t){Ii(e,t)}getState(e){return Ui(e)}}class gn{saveState(e,t){if(e===Ci)cr(fu,t);else if(e===_i&&t)cr(hu,t)}getState(){return""}}function Ai(e,t){let r=[];for(let n of It(e,t).split(`
`)){let i=n.startsWith("!")?"!"+n.slice(1).trim():n.trim();if(i)r.push(i)}return r}function mn(e){return It(e).toLowerCase()==="true"}function co(e,t){return t.localeCompare(e,void 0,{sensitivity:"accent"})===0}function lo(){if(process.env[mu])return!0;return De("Caching requires a branch or tag ref."),!1}function pu(e){let r=e?.message??String(e);if(e instanceof mt)De(`Failed to save cache: ${r}`);else if(e instanceof Ue)ge(`Cache save was not reserved: ${r}`);else if(e instanceof fr)De(`Failed to finalize cache: ${r}`);else if(e instanceof ue&&(e.statusCode??0)>=500)lr(`Failed to save cache: ${r}`);else De(`Failed to save cache: ${r}`)}var io=(e)=>{De(`Uncaught exception during cache save: ${e?.message??String(e)}`)};function gu(){if(!process.listeners("uncaughtException").includes(io))process.on("uncaughtException",io)}async function xi(e,t=!1,r={}){try{return await yu(e,r)}catch(n){if(Rr(n instanceof Error?n:String(n)),t)process.exit(1)}}async function yu(e,t){let r=t.isCacheFeatureAvailable??Sn,n=t.restoreCache??$a;if(!await r()){De("Cache service is not available. Skipping restore."),cr(no,"false");return}if(!lo())return;let i=It(ao,{required:!0});e.saveState(Ci,i);let s=Ai(so,{required:!0}),a=Ai(cu),o=mn(uu),c=mn(lu),l=mn(oo),d=await n(s,i,a,{lookupOnly:o},l);if(!d){if(c)throw Error(`No cache entry was found for key: ${i}`);else ge(`Cache not found for key: ${i}`);return}e.saveState(_i,d);let u=co(i,d);return cr(no,u?"true":"false"),ge(u?`Cache hit for: ${d}`:`Cache hit for restore-key: ${d}`),d}async function Mi(e,t={}){gu();try{return await wu(e,t)}catch(r){return pu(r),-1}}async function wu(e,t){let r=t.isCacheFeatureAvailable??Sn,n=t.saveCache??ro;if(Ce("save.lifecycle"),!await r()){ye("save.lifecycle"),De("Cache service is not available. Skipping save.");return}if(!lo()){ye("save.lifecycle");return}let i=e.getState(Ci)||It(ao);if(!i){ye("save.lifecycle"),ge("No cache key was found. Skipping save.");return}let s=e.getState(_i);if(s&&co(i,s)){ye("save.lifecycle"),ge(`Cache hit occurred on the primary key ${i}. Not saving cache.`);return}let a=Ai(so,{required:!0}),o=mn(oo),c=Di(du);ye("save.lifecycle");let l=await n(a,i,{uploadChunkSize:c},o);if(l!==-1)ge(`Cache saved successfully (id ${l}).`);return l}async function uo(e){Hi();try{switch(e){case"restore":await xi(new pn,!1);break;case"restore-only":await xi(new gn,!1);break;case"save":await Mi(new pn);break;case"save-only":await Mi(new gn);break;default:Rr(`Unknown cache action mode: ${e}`)}}finally{$i()}return Wi()?1:0}function fo(e=process.argv){let t=e[2]??process.env.FAST_CACHE_MODE??"restore";if(t==="restore"||t==="save"||t==="restore-only"||t==="save-only")return t;throw Error(`Unknown cache action mode: ${t}`)}var Eu=process.env.FAST_CACHE_STARTUP_TRACE==="1",Li=(e)=>{if(Eu)process.stderr.write(`[startup] cli ${e} t=${process.uptime().toFixed(3)}s
`)};Li("entry");async function vu(){let e=process.argv.indexOf("--write-fragment");if(e>=0){let n=process.argv[e+1],i=process.argv[e+2],s=process.argv.slice(e+3);await Promise.resolve().then(() => mo());await ho(n,i,s);return}let t=process.argv[1];process.env.FAST_CACHE_FRAGMENT_SCRIPT=t&&/\.[cm]?[jt]s$/.test(t)?t:"",process.env.FAST_CACHE_FRAGMENT_READY="1",Li("before runMain");let r=await uo(fo());Li("after runMain"),process.exit(r)}vu().catch((e)=>{console.error(e),process.exit(1)});
