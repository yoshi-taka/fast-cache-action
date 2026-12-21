var Je=(e,t,r)=>()=>{if(e)try{t=e(e=0)}catch(n){r=[n]}if(r)throw r[0];return t};import{appendFileSync as Ri}from"node:fs";import{randomUUID as mo}from"node:crypto";function po(e){return`INPUT_${e.replace(/ /g,"_").toUpperCase()}`}function It(e){return e.replace(/%/g,"%25").replace(/\r/g,"%0D").replace(/\n/g,"%0A")}function Oi(e){return It(e).replace(/:/g,"%3A").replace(/,/g,"%2C")}function Fi(e,t,r){if(!e)return!1;if(r.includes(`
`)||r.includes("\r")){let n=`ghadelimiter_${mo()}`;Ri(e,`${t}<<${n}
${r}
${n}
`,"utf8")}else Ri(e,`${t}=${r}
`,"utf8");return!0}function Ut(e,t){let r=process.env[po(e)]??"";if(t?.trimWhitespace!==!1)r=r.trim();if(t?.required&&!r)throw Error(`Input required and not supplied: ${e}`);return r}function Pi(e){let t=parseInt(Ut(e),10);return isNaN(t)||t<0?void 0:t}function cr(e,t){if(!Fi(process.env.GITHUB_OUTPUT,e,t))process.stdout.write(`::set-output name=${Oi(e)}::${It(t)}
`)}function Bi(e,t){if(!Fi(process.env.GITHUB_STATE,e,t))process.stdout.write(`::save-state name=${Oi(e)}::${It(t)}
`)}function Di(e){return process.env[`STATE_${e}`]??""}function dr(e){if(e)process.stdout.write(`::add-mask::${It(e)}
`)}function kn(){return process.env.RUNNER_DEBUG==="1"}function ke(e){process.stdout.write(`${e}
`)}function Ee(e){if(kn())process.stdout.write(`${e}
`)}function ze(e){process.stdout.write(`::warning::${It(e)}
`)}function lr(e){process.stdout.write(`::error::${It(e)}
`)}function Or(e){Ni=!0,lr(e instanceof Error?e.message:e)}function Ii(){return Ni}var Ni=!1;var st=()=>{};import{appendFileSync as go}from"node:fs";function Pr(){try{return process.memoryUsage.rss()}catch{return 0}}function Re(){return at}function Wi(){if(!at)return;En=performance.now(),Ui=process.cpuUsage(),Ct=Pr(),Fr.clear(),vn.length=0;for(let e of Object.keys(_t))delete _t[e];ur??=setInterval(()=>{let e=Pr();if(e>Ct)Ct=e},50),ur.unref?.()}function xe(e){if(!at)return;Fr.set(e,performance.now())}function ve(e,t){if(!at)return;let r=Fr.get(e);if(r===void 0)return;Fr.delete(e);let n=performance.now();if(vn.push({name:e,startMs:r,endMs:n,bytes:t?.bytes,meta:t?.meta}),t?.bytes!==void 0)_t[e]=(_t[e]??0)+t.bytes;if(t?.meta)Object.assign(Wt,t.meta)}function ye(e,t){if(at)_t[e]=(_t[e]??0)+t}function f(e,t){if(at)Wt[e]=t}function je(e){if(at)Wt[`mark.${e}Ms`]=Math.round((performance.now()-En)*10)/10}function Ae(e){if(at&&Wt[`mark.${e}Ms`]===void 0)je(e)}function zi(){if(!at)return;let e=Pr();if(e>Ct)Ct=e;let t=process.cpuUsage(Ui),r=performance.now()-En;try{let a=process.memoryUsage();Wt.memoryEnd={heapUsed:a.heapUsed,heapTotal:a.heapTotal,external:a.external,arrayBuffers:a.arrayBuffers,rss:a.rss}}catch{}let n={};for(let a of vn){let o=(a.endMs??performance.now())-a.startMs;n[a.name]=(n[a.name]??0)+o}let i={wallMs:r,cpuUserMs:t.user/1e3,cpuSystemMs:t.system/1e3,peakRssBytes:Ct,spans:n,bytes:{..._t},meta:{...Wt}};if(ur)clearInterval(ur),ur=void 0;let s=process.env.FAST_CACHE_METRICS_FILE;if(s)go(s,`${JSON.stringify(i)}
`,"utf8");Ee(`[metrics] wall=${r.toFixed(1)}ms cpu=${(i.cpuUserMs+i.cpuSystemMs).toFixed(1)}ms rss=${Math.round(Ct/1048576)}MiB`);for(let[a,o]of Object.entries(n).sort((c,l)=>l[1]-c[1]))Ee(`[metrics] ${a}=${o.toFixed(1)}ms`);return i}var at,vn,_t,Wt,Fr,En,Ui,Ct,ur;var Ne=Je(()=>{st();at=!!process.env.FAST_CACHE_METRICS_FILE||process.env.FAST_CACHE_METRICS==="1"||process.env.RUNNER_DEBUG==="1",vn=[],_t={},Wt={},Fr=new Map,En=performance.now(),Ui=process.cpuUsage(),Ct=Pr()});var Yi="1.0",Ki=10737418240,Ji="github.actions.results.api.v1.CacheService",$t="@actions/cache-6.2.0",ji=2,Xi=5e3,Zi="cache read denied:",Qi="cache write denied:";var qe=()=>{};var He,$e,pt,An,fr,fe,Z;var Xe=Je(()=>{He=class He extends Error{name="ValidationError"};$e=class $e extends Error{name="ReserveCacheError"};pt=class pt extends $e{name="CacheWriteDeniedError"};An=class An extends Error{name="CacheReadDeniedError"};fr=class fr extends Error{name="FinalizeCacheError"};fe=class fe extends Error{name="HttpError";statusCode;constructor(e,t){super(e),this.statusCode=t}};Z=class Z extends Error{name="ArchiveError"}});import{constants as Ir,createGunzip as wo,createGzip as bo,createZstdCompress as es,createZstdDecompress as ko,zstdCompressSync as vo}from"node:zlib";import{Transform as Eo}from"node:stream";import{spawn as So,spawnSync as Ao}from"node:child_process";import{availableParallelism as ts,cpus as Co}from"node:os";function rs(e){if(e.length>=4){if(e[0]===40&&e[1]===181&&e[2]===47&&e[3]===253)return"zstd";if(e[0]>=80&&e[0]<=95&&e[1]===42&&e[2]===77&&e[3]===24)return"zstd";if(e[0]===31&&e[1]===139)return"gzip"}return"tar"}function Wr(e,t=!1){switch(e){case"zstd":{let r={chunkSize:524288,readableHighWaterMark:524288,writableHighWaterMark:4194304,params:{[Ir.ZSTD_d_windowLogMax]:29}};return ko(r)}case"gzip":return wo();case"tar":return}}function ns(e,t){if(e==="gzip")return bo({level:Lo(t)});let r=process.env.FAST_CACHE_ZSTD_WORKERS,n=r!==void 0?Math.max(0,parseInt(r,10)||0):0,i=process.env.FAST_CACHE_ZSTD_JOB_SIZE,s=i!==void 0?Math.max(0,parseInt(i,10)||0):0,a={level:t??3};if(n>0){let o={[Ir.ZSTD_c_nbWorkers]:n};if(s>0)o[Ir.ZSTD_c_jobSize]=s;a.params=o}try{return es(a)}catch{return es({level:t??3})}}function _o(){if(process.env.FAST_CACHE_ZSTD_PROCESS==="0")return!1;if(typeof Bun<"u"&&typeof Bun.which==="function")return Bun.which("zstd")!==null;try{return Ao("zstd",["--version"],{stdio:"ignore",timeout:5e3}).status===0}catch{return!1}}function _n(e){Cn=e&&e.enabled?e:null}function xn(){let e=process.env.FAST_CACHE_ZSTD_LEVEL;if(e!==void 0){let t=parseInt(e,10);if(Number.isFinite(t))return Math.max(1,Math.min(22,t))}return Cn?.level??3}function xo(){let e=typeof ts==="function"?ts():Co().length;if(process.platform==="darwin")return"0";return e>=3?String(e-1):"0"}function Mo(){let e=process.env.FAST_CACHE_ZSTD_LONG;if(e===void 0||e==="")return[];let t=Number(e);if(!Number.isFinite(t)||t<=0||t>31)return[];return[`--long=${Math.floor(t)}`]}function Mn(e,t={}){if(e==="gzip"||!_o())return null;let r=t.level??xn(),n=t.threads??process.env.FAST_CACHE_ZSTD_THREADS;if(n===void 0)n=Cn?.threads==="all"?"0":xo();return["-q",`-${r}`,`-T${n}`,...Mo()]}function Ur(e,t={}){let r=Mn(e,t);if(r)return new is(r);let n=t.level??xn();return ns(e,e==="gzip"?void 0:n)}function Lo(e){if(e===void 0)return 6;return Math.max(0,Math.min(9,e))}function Gt(e){return new Promise((t,r)=>{let n=!1,i=()=>{e.off("drain",a),e.off("error",o)},s=(c)=>{if(n)return;if(n=!0,i(),c)r(c);else t()},a=()=>s(),o=(c)=>s(c);if(e.once("drain",a),e.once("error",o),!e.writableNeedDrain){s();return}queueMicrotask(()=>{if(!e.writableNeedDrain)s()})})}async function*ss(e,t,r){if(t==="gzip"){yield*xt(e,t,r,Ur);return}let n=e[Symbol.asyncIterator](),i=[],s=0,a=!1,o=!1;try{while(s<To){let l=await n.next();if(l.done){a=!0;break}i.push(l.value),s+=l.value.byteLength}if(a){o=!0;let l=Buffer.concat(i);i.length=0;let d=vo(l,{params:{[Ir.ZSTD_c_compressionLevel]:xn()}});if(r?.(l.byteLength),d.byteLength>0)yield d;return}async function*c(){for(let l=0;l<i.length;l++)yield i[l];i.length=0;for(;;){let l=await n.next();if(l.done){o=!0;return}yield l.value}}yield*xt(c(),t,r,Ur)}finally{if(!o)await n.return?.().catch(()=>{return})}}async function*xt(e,t,r,n=ns){let i=n(t),s=67108864,a=[],o=0,c=!1,l,d,u=!1,m=!1,b;i.on("data",(h)=>{if(a.push(h),o+=h.byteLength,o>=67108864)c=!0;d?.()}),i.on("error",(h)=>{b=h,u=!0,c=!1,l?.(),l=void 0,d?.()}),i.on("end",()=>{if(!m&&!b)b=Error("compression stream ended before the input was fully written");u=!0,c=!1,l?.(),l=void 0,d?.()});let y=0,k=0,g=(async()=>{try{let h=e[Symbol.asyncIterator]();while(!0){let v=performance.now(),A=await h.next();if(y+=performance.now()-v,A.done)break;let E=A.value;r?.(E.byteLength);while(c)await new Promise((M)=>{l=M});let S=performance.now();if(!i.write(E))await Gt(i);k+=performance.now()-S}m=!0,i.end(),f("compressSourceWaitMs",y),f("compressWriteMs",k)}catch(h){i.destroy(h)}})();try{while(!0){while(a.length){let h=a.shift();if(o-=h.byteLength,c&&o<=33554432){c=!1;let v=l;l=void 0,v?.()}yield h}if(u)break;await new Promise((h)=>{d=h})}if(await g,b)throw b}finally{if(c=!1,l?.(),l=void 0,!u)i.destroy();await g.catch(()=>{return})}}var is,Cn=null,To=3145728;var Mt=Je(()=>{qe();Ne();is=class is extends Eo{child;constructor(e){super(),this.child=So("zstd",e,{stdio:["pipe","pipe","ignore"]}),this.child.stdout.on("data",(t)=>{if(!this.push(t))this.child.stdout.pause()}),this.child.on("error",(t)=>this.destroy(t)),this.child.stdin.on("error",(t)=>this.destroy(t))}_read(){this.child.stdout?.resume()}_transform(e,t,r){if(this.child.stdin.write(e))r();else this.child.stdin.once("drain",()=>r())}_flush(e){this.child.stdin.end(),this.child.stdout.once("end",()=>e())}_destroy(e,t){try{this.child.kill("SIGTERM")}catch{}t(e)}}});function mr(e,t,r){if(e[t]===0)return"";let n=t,i=t+r;while(n<i&&e[n]!==0)n++;return e.toString("utf8",t,n)}function Ve(e,t,r){if(e[t]&128){let a=(e[t]&64)!==0?-1:0;for(let o=t;o<t+r;o++){let c=o===t?e[o]&127:e[o];a=a*256+c}return a}let n=t+r;while(t<n&&(e[t]===0||e[t]===32))t++;while(n>t&&(e[n-1]===0||e[n-1]===32))n--;let i=0;for(let s=t;s<n;s++){let a=e[s]-48;if(a<0||a>7){let o=parseInt(e.toString("ascii",t,n),8);return Number.isNaN(o)?0:o}i=i*8+a}return i}function as(e,t=0,r=!0){if(e.length<V)throw new Z("Tar header is shorter than 512 bytes");if(r){let c=Ve(e,148,8),l=0,d=0;for(let u=0;u<V;u++){let m=u>=148&&u<156?32:e[u];l+=m,d+=m>127?m-256:m}if(c!==l&&c!==d)throw new Z(`Tar header checksum mismatch at offset ${t}: expected ${c}, got ${l}`)}let n=mr(e,0,100),i=mr(e,345,155),s=i?`${i}/${n}`:n,a=String.fromCharCode(e[156]||48),o;switch(a){case"0":case"\x00":case"7":o="file";break;case"1":o="hardlink";break;case"2":o="symlink";break;case"3":o="char";break;case"4":o="block";break;case"5":o="dir";break;case"6":o="fifo";break;case"S":o="file";break;case"x":o="pax";break;case"g":o="globalPax";break;case"L":o="longname";break;case"K":o="longlink";break;default:throw new Z(`Unsupported tar type flag '${a}' for entry ${s}`)}return{entry:{name:s,mode:Ve(e,100,8)&4095,uid:Ve(e,108,8),gid:Ve(e,116,8),size:Ve(e,124,12),mtime:Ve(e,136,12),type:o,linkname:mr(e,157,100),uname:mr(e,265,32),gname:mr(e,297,32),devmajor:Ve(e,329,8),devminor:Ve(e,337,8),sparse:a==="S"},headerOffset:t}}function Ln(e){if(e.length<V)return!1;for(let t=0;t<V;t++)if(e[t]!==0)return!1;return!0}function Tn(e){let t=new Map,r=0;while(r<e.length){let n=r;while(n<e.length&&e[n]!==32)n++;if(n>=e.length)break;let i=parseInt(e.toString("ascii",r,n),10);if(!Number.isFinite(i)||i<=0||r+i>e.length)throw new Z("Malformed PAX extended header");let s=e.toString("utf8",n+1,r+i-1),a=s.indexOf("=");if(a>0)t.set(s.slice(0,a),s.slice(a+1));r+=i}return t}function os(e,t){let r=t.get("path");if(r!==void 0)e.name=r;let n=t.get("linkpath");if(n!==void 0)e.linkname=n;let i=t.get("size");if(i!==void 0){let d=Number(i);if(!Number.isFinite(d)||d<0)throw new Z(`Invalid PAX size '${i}'`);e.size=d}let s=t.get("mtime");if(s!==void 0){let d=Number(s);if(Number.isFinite(d))e.mtime=d}let a=t.get("uid");if(a!==void 0)e.uid=Number(a)||0;let o=t.get("gid");if(o!==void 0)e.gid=Number(o)||0;let c=t.get("uname");if(c!==void 0)e.uname=c;let l=t.get("gname");if(l!==void 0)e.gname=l;if(t.has("GNU.sparse.size")||t.has("GNU.sparse.map")||t.has("GNU.sparse.major"))e.sparse=!0;return e}function zr(e,t,r,n){if(n.length===0)return;e.write(n,t,r,"utf8")}function Lt(e,t,r,n){let i=8**(r-1)-1,s=n;if(s<0)s=0;else if(s>i)s=i;if(Number.isSafeInteger(s)){let o=s;for(let c=t+r-2;c>=t;c--)e[c]=48+o%8,o=Math.floor(o/8);e[t+r-1]=0;return}let a=s.toString(8).padStart(r-1,"0");e.write(a,t,r-1,"ascii"),e[t+r-1]=0}function Ro(e){let t=0;for(let r=0;r<148;r+=4)t+=e[r]+e[r+1]+e[r+2]+e[r+3];t+=256;for(let r=156;r<V;r+=4)t+=e[r]+e[r+1]+e[r+2]+e[r+3];return t}function No(e){let t=Ro(e);for(let r=153;r>=148;r--)e[r]=48+t%8,t=Math.floor(t/8);e[154]=0,e[155]=32}function pr(e,t){zr(t,0,100,e.name),Lt(t,100,8,e.mode&4095),Lt(t,108,8,e.uid),Lt(t,116,8,e.gid),Lt(t,124,12,e.size),Lt(t,136,12,Math.max(0,Math.floor(e.mtime))),t[156]=Oo(e.type),zr(t,157,100,e.linkname),t.write("ustar",257,6,"ascii"),t[263]=48,t[264]=48,zr(t,265,32,e.uname),zr(t,297,32,e.gname),Lt(t,329,8,e.devmajor),Lt(t,337,8,e.devminor),No(t)}function Hr(e){let t=Buffer.alloc(V);return pr(e,t),t}function Oo(e){switch(e){case"file":return 48;case"hardlink":return 49;case"symlink":return 50;case"char":return 51;case"block":return 52;case"dir":return 53;case"fifo":return 54;case"pax":return 120;case"globalPax":return 103;case"longname":return 76;case"longlink":return 75}}function qt(e,t){let r=Buffer.byteLength(e)+Buffer.byteLength(t)+3;while(!0){let n=Buffer.byteLength(String(r))+Buffer.byteLength(e)+Buffer.byteLength(t)+3;if(n===r)break;r=n}return Buffer.from(`${r} ${e}=${t}
`,"utf8")}function gr(e){return Buffer.byteLength(e.name)>100||Buffer.byteLength(e.linkname)>100||e.size>8589934591||e.mtime<0||e.mtime>8589934591||e.uid>2097151||e.gid>2097151}function gt(e,t={}){if(!gr(e))return{preamble:[],header:Hr(e)};let r=[];if(Buffer.byteLength(e.name)>100)r.push(qt("path",e.name));if(e.linkname.length>0&&Buffer.byteLength(e.linkname)>100)r.push(qt("linkpath",e.linkname));if(e.size>8589934591)r.push(qt("size",String(e.size)));if(e.mtime<0||e.mtime>8589934591)r.push(qt("mtime",String(e.mtime)));if(e.uid>2097151)r.push(qt("uid",String(e.uid)));if(e.gid>2097151)r.push(qt("gid",String(e.gid)));if(r.length===0)return{preamble:[],header:Hr(e)};let n={...e},i=[];if(r.length>0){let s=Buffer.concat(r),o={name:`PaxHeaders/${(t.paxPrefix??"entry").slice(0,80)}`,mode:420,uid:e.uid,gid:e.gid,size:s.length,mtime:e.mtime,type:"pax",linkname:"",uname:e.uname,gname:e.gname,devmajor:0,devminor:0};i.push(Hr(o),s);let c=s.length%V;if(c)i.push(Buffer.alloc(V-c));if(n.name=e.name.slice(0,100),n.linkname=e.linkname.slice(0,100),n.size>8589934591)n.size=0;if(n.mtime<0)n.mtime=0;if(n.uid>2097151)n.uid=0;if(n.gid>2097151)n.gid=0}return{preamble:i,header:Hr(n)}}var V=512,Fu,Pu,yt;var yr=Je(()=>{Xe();Fu=20*V,Pu=Buffer.alloc(V);yt=Buffer.alloc(V*2)});var Os=`// Native directory walker for the save path.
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
`;var Ns=()=>{};import{mkdtempSync as _c,opendirSync as xc,rmSync as Mc,writeFileSync as Lc}from"node:fs";import{createRequire as Tc}from"node:module";import{tmpdir as Rc}from"node:os";import{join as Gn}from"node:path";function Oc(){if(typeof Bun>"u")return!1;if(process.env.FAST_CACHE_NATIVE_WALK==="0")return!1;if(process.platform==="linux"&&(process.arch==="x64"||process.arch==="arm64"))return!0;return process.env.FAST_CACHE_NATIVE_WALK==="1"}function Fc(e){if(process.env.FAST_CACHE_NATIVE_WALK==="1")return!0;let t=0,r=[...e];while(r.length>0){let n=r.pop(),i;try{i=xc(n)}catch{continue}try{for(;;){let s=i.readSync();if(!s)break;if(t++,t>Ps)return!0;if(s.isDirectory())r.push(Gn(n,s.name))}}catch{}finally{try{i.closeSync()}catch{}}}return t>Ps}function Jr(e){if(!Oc())return;if(e&&e.length>0&&!Fc(e))return;if(wr!==void 0)return wr??void 0;let t;try{let{cc:r}=Nc("bun:ffi");t=_c(Gn(Rc(),"fast-cache-"));let n=Gn(t,"walk.c");Lc(n,Os,{flag:"wx"});let i=r({source:n,symbols:Pc});return wr=Bc(i),wr}catch{wr=null;return}finally{if(t)Mc(t,{recursive:!0,force:!0})}}function Bc(e){return{symbols:{walkOpen:(t,r,n,i)=>{let s=e.symbols.walkOpen(Buffer.from(`${t}\x00`),(r?1:0)|(n?2:0)|(i?4:0));return s},walkWorkspace:(t,r)=>e.symbols.walkWorkspace(t,Buffer.from(`${r}\x00`)),walkNext:e.symbols.walkNext,walkClose:e.symbols.walkClose,walkCounter:(t,r)=>Number(e.symbols.walkCounter(t,r))}}}function br(e,t){let r=[],n=new DataView(e.buffer,e.byteOffset,t),i=0;while(i+Fs<=t){let s=n.getUint8(i),a=n.getUint8(i+2),o=n.getUint32(i+4,!0),c=n.getUint32(i+8,!0),l=n.getUint32(i+12,!0),d=n.getUint32(i+16,!0),u=n.getUint32(i+20,!0),m=n.getUint32(i+24,!0),b=n.getUint32(i+32,!0)*4294967296+n.getUint32(i+28,!0),y=n.getUint32(i+40,!0)*4294967296+n.getUint32(i+36,!0),k=n.getUint32(i+48,!0)*4294967296+n.getUint32(i+44,!0),g=n.getInt32(i+56,!0)*4294967296+n.getUint32(i+52,!0),h=i+Fs,v=h+o+1,A=v+m+1;if(A>t)throw Error("Truncated native walk record");let E=e.toString("utf8",h,h+o),S=m?e.toString("utf8",v,v+m):"";r.push({path:E,kind:Dc(s),mode:c,uid:l,gid:d,nlink:u,size:b,ino:y,dev:k,mtime:g,linkname:S,reason:a,errno:s===255?c:0}),i=A}return r}function Dc(e){switch(e){case 0:return"dir";case 1:return"file";case 2:return"symlink";case 3:return"other";case 255:return"error";default:throw Error(`Unknown native walk record kind ${e}`)}}var Nc,Fs=64,Bs,wr,Ps=2048,Pc;var qn=Je(()=>{Ns();Nc=Tc(import.meta.url),Bs={getdentsNs:0,statNs:1,sortNs:2,pathNs:3,openNs:4,readlinkNs:5,getdentsCalls:6,statCalls:7,openCalls:8,closeCalls:9,readlinkCalls:10,records:11,readNs:12,readWaitNs:13,readCalls:14,readBytes:15,encodeNs:16,summaryEntries:17,summaryFiles:18,summaryDirs:19,summarySymlinks:20,summaryHardlinks:21,summaryBytes:22,fstatNs:23,fstatCalls:24,pax:25,paxBytes:26};Pc={walkOpen:{args:["ptr","i32"],returns:"i32"},walkWorkspace:{args:["i32","ptr"],returns:"void"},walkNext:{args:["i32","ptr","i32"],returns:"i32"},walkClose:{args:["i32"],returns:"void"},walkCounter:{args:["i32","i32"],returns:"u64"}}});import{closeSync as Us,constants as Ds,createReadStream as Ic,lstatSync as Uc,openSync as Vn,readdirSync as Wc,readSync as Ws,readlinkSync as zc}from"node:fs";import*as pe from"node:path";function Xr(){let e=process.env.FAST_CACHE_PLACEMENT?.trim().toLowerCase();if(!e||e==="0"||e==="off"||e==="none")return null;if(Is.has(e))return e;throw Error(`Unknown FAST_CACHE_PLACEMENT=${e} (supported: ${[...Is].join(", ")})`)}function zs(e){return e.roots.length===1&&!e.linkedFilesOnly&&!e.deferLinkedPath&&!e.reemitParentDirs&&e.emitEnd!==!1}function Vc(e,t){if(pe.sep==="/"&&e.startsWith(t)&&e[t.length]==="/")return e.slice(t.length+1);let r=pe.relative(t,e),n=r===""?".":r;if(n.startsWith(`..${pe.sep}`)||n==="..")n=e;return n.split(pe.sep).join("/")}function Hs(e){return e.endsWith("/")?e.replace(/\/+$/,""):e}function kr(e){let t=pe.posix.basename(Hs(e)).toLowerCase();if(!t||t.startsWith(".")&&t.indexOf(".",1)<0)return"";if(t.endsWith(".d.ts"))return"d.ts";if(t.endsWith(".d.mts")||t.endsWith(".d.cts"))return t.slice(t.lastIndexOf(".",t.length-5)+1);let r=t.lastIndexOf(".");if(r<=0||r===t.length-1)return"";return t.slice(r+1)}function Kt(e){return pe.posix.basename(Hs(e)).toLowerCase()}function jr(e){if(e<=0)return"000";return String(Math.floor(Math.log2(e))).padStart(3,"0")}function vr(e,t=8){return String(e).padStart(t,"0")}function Yc(e){let t=performance.now(),r=[],{roots:n,workspace:i}=e,s=(c)=>{r.push({index:r.length,absolute:c.path,name:Vc(c.path,i),kind:c.kind,mode:c.mode,uid:c.uid,gid:c.gid,nlink:c.nlink,size:c.size,ino:c.ino,dev:c.dev,mtime:c.mtime,linkname:c.linkname})},a=Jr(n),o=!1;if(a){o=!0;let c=Buffer.allocUnsafe(262144);try{for(let l of[...n].sort()){let d=a.symbols.walkOpen(l,!1,!1,!1);if(d<0){if(d===-2||d===-20)continue;throw Error(`Cannot walk ${l} (native error ${d})`)}try{a.symbols.walkWorkspace(d,i);for(;;){let u=a.symbols.walkNext(d,c,c.length);if(u===0)break;if(u<0)throw Error(`Cannot walk ${l} (native error ${u})`);for(let m of br(c,u)){if(m.kind==="error")throw Error(`Cannot access ${m.path}: errno ${-m.errno}`);s({path:m.path,kind:m.kind,mode:m.mode,uid:m.uid,gid:m.gid,nlink:m.nlink,size:m.size,ino:m.ino,dev:m.dev,mtime:m.mtime,linkname:m.linkname})}}}finally{a.symbols.walkClose(d)}}}finally{}}else{let c=[...n].sort().reverse();while(c.length>0){let l=c.pop(),d;try{d=Uc(l)}catch(y){let k=y.code;if(k==="ENOENT"||k==="ENOTDIR")continue;throw y}let u=d.mode&Hc,m=u===$c?"dir":u===Gc?"file":u===qc?"symlink":"other",b="";if(m==="symlink")try{b=zc(l)}catch(y){let k=y.code;if(k==="ENOENT"||k==="ENOTDIR")continue;throw y}if(s({path:l,kind:m,mode:d.mode,uid:d.uid,gid:d.gid,nlink:d.nlink,size:d.size,ino:d.ino,dev:d.dev,mtime:Math.floor(d.mtimeMs/1e3),linkname:b}),m==="dir"){let y;try{y=Wc(l)}catch(k){let g=k.code;if(g==="ENOENT"||g==="ENOTDIR"||g==="EACCES")continue;throw k}y.sort();for(let k=y.length-1;k>=0;k--)c.push(pe.join(l,y[k]))}}}return{entries:r,metadataMs:performance.now()-t,usedNative:o}}function Kn(e){let t=e.map(()=>[]),r=new Map;for(let n of e)if(n.kind==="dir"){let i=pe.resolve(n.absolute);if(!r.has(i))r.set(i,n.index)}for(let n of e){let i=pe.dirname(pe.resolve(n.absolute)),s=new Set;while(i&&i!=="."&&i!=="/"&&!s.has(i)){s.add(i);let a=r.get(i);if(a!==void 0&&a!==n.index)t[n.index].push(a);let o=pe.dirname(i);if(o===i)break;i=o}}return t}function Jn(e,t,r){let n=e.length,i=new Int32Array(n),s=Array.from({length:n},()=>[]);for(let u=0;u<n;u++){i[u]=t[u].length;for(let m of t[u])s[m].push(u)}let a=[],o=(u,m)=>{if(r[u]!==r[m])return r[u]<r[m];return u<m},c=(u)=>{a.push(u);let m=a.length-1;while(m>0){let b=m-1>>1;if(!o(a[m],a[b]))break;[a[m],a[b]]=[a[b],a[m]],m=b}},l=()=>{let u=a[0],m=a.pop();if(a.length>0){a[0]=m;let b=0;for(;;){let y=b*2+1,k=y+1,g=b;if(y<a.length&&o(a[y],a[g]))g=y;if(k<a.length&&o(a[k],a[g]))g=k;if(g===b)break;[a[b],a[g]]=[a[g],a[b]],b=g}}return u};for(let u=0;u<n;u++)if(i[u]===0)c(u);let d=[];while(a.length>0){let u=l();d.push(u);for(let m of s[u])if(--i[m]===0)c(m)}if(d.length!==n){let u=new Set(d);for(let m=0;m<n;m++)if(!u.has(m))d.push(m)}return d}function Kc(e){let t=new Map,r=new Map;for(let o of e)r.set(pe.resolve(o.absolute),o.index);for(let o of e){let c=pe.dirname(pe.resolve(o.absolute));if(!r.has(c))continue;let l=t.get(c);if(l)l.push(o.index);else t.set(c,[o.index])}let n=e.filter((o)=>!r.has(pe.dirname(pe.resolve(o.absolute)))).map((o)=>o.index),i=[],s=(o)=>{if(o.kind==="dir")return`1\x00${Kt(o.name)}`;return`0\x00${kr(o.name)}\x00${Kt(o.name)}\x00${jr(o.size)}\x00${o.name}`},a=(o)=>{let c=e[o];if(i.push(o),c.kind!=="dir")return;let l=t.get(pe.resolve(c.absolute));if(!l)return;l.sort((d,u)=>{let m=s(e[d]),b=s(e[u]);if(m!==b)return m<b?-1:1;return d-u});for(let d of l)a(d)};for(let o of n)a(o);return i}function Jc(e){let t=globalThis.Bun;if(t?.hash?.xxHash32)return t.hash.xxHash32(e)>>>0;let r=2166136261;for(let n=0;n<e.length;n++)r^=e[n],r=Math.imul(r,16777619);return r>>>0}function jc(e,t){if(t<=0)return[];let r=4096,n=[0,Math.floor(t/3),Math.floor(t*2/3),Math.max(0,t-r)],i=[...new Set(n)],s=[],a=Vn(e,Yn);try{for(let o of i){let c=Math.min(r,t-o);if(c<=0)continue;let l=Buffer.allocUnsafe(c),d=Ws(a,l,0,c,o);if(d>0)s.push(Jc(l.subarray(0,d)))}}finally{Us(a)}return s.sort((o,c)=>o-c)}function Xc(e,t){let r=Kn(e),n=Array(e.length),i=[],s=0,a=new Map,o=new Map;for(let k of e){if(k.kind!=="file"||k.size<t)continue;let g=`${k.dev}:${k.ino}`,h=o.get(g);if(h){a.set(k.index,h);continue}let v=jc(k.absolute,k.size);s+=Math.min(k.size,16384),o.set(g,v),a.set(k.index,v),i.push(k.index)}let c=Array.from({length:e.length},(k,g)=>g),l=(k)=>{let g=k;while(c[g]!==g)c[g]=c[c[g]],g=c[g];return g},d=(k,g)=>{let h=l(k),v=l(g);if(h!==v)c[v]=h};for(let k=0;k<4;k++){let g=k*2,h=new Map;for(let v of i){let A=a.get(v);if(A.length<g+2)continue;let E=`${A[g]},${A[g+1]}`,S=h.get(E);if(S===void 0)h.set(E,v);else d(S,v)}}let u=new Map;for(let k of i){let g=l(k),h=u.get(g);if(h)h.push(k);else u.set(g,[k])}let m=[...u.values()].sort((k,g)=>Math.min(...k)-Math.min(...g)),b=0,y=0;for(let k=0;k<m.length;k++){let g=m[k];if(g.length>1)b+=g.length,y++;g.sort((h,v)=>{let A=e[h],E=e[v];if(A.size!==E.size)return E.size-A.size;let S=Kt(A.name),M=Kt(E.name);if(S!==M)return S<M?-1:1;return h-v});for(let h=0;h<g.length;h++)n[g[h]]=`1\x00l\x00${vr(k)}\x00${vr(h,4)}\x00${e[g[h]].name}`}for(let k of e){if(n[k.index]!==void 0)continue;if(k.kind==="dir")n[k.index]=`0\x00${k.name}`;else n[k.index]=`1\x00s\x00${vr(k.index)}\x00${k.name}`}return{order:Jn(e,r,n),sampledBytes:s,similarFiles:b,similarityGroups:y}}function Zc(e,t){if(t==="pass")return{order:e.map((i)=>i.index)};if(t==="dir")return{order:Kc(e)};if(t==="window"){let i=Math.max(2,parseInt(process.env.FAST_CACHE_PLACEMENT_WINDOW??"128",10)||128),s=Kn(e),a=e.map((o)=>{let c=Math.floor(o.index/i);if(o.kind==="dir")return`${vr(c)}\x000\x00${o.name}`;return`${vr(c)}\x001\x00${kr(o.name)}\x00${jr(o.size)}\x00${Kt(o.name)}\x00${o.name}`});return{order:Jn(e,s,a)}}if(t==="large"){let i=Math.max(.25,parseFloat(process.env.FAST_CACHE_PLACEMENT_LARGE_MIB??"1")||1),s=Xc(e,Math.floor(i*1024*1024));return{order:s.order,sampledBytes:s.sampledBytes,largeFiles:e.filter((a)=>a.kind==="file"&&a.size>=i*1024*1024).length,similarFiles:s.similarFiles,similarityGroups:s.similarityGroups}}let r=Kn(e),n=Array(e.length);for(let i of e){if(i.kind==="dir"){n[i.index]=`0\x00${i.name}`;continue}let s=i.name;if(t==="path")n[i.index]=`1\x00${s}`;else if(t==="ext")n[i.index]=`1\x00${kr(s)}\x00${s}`;else if(t==="sizeext")n[i.index]=`1\x00${jr(i.size)}\x00${kr(s)}\x00${s}`;else n[i.index]=`1\x00${Kt(s)}\x00${kr(s)}\x00${jr(i.size)}\x00${s}`}return{order:Jn(e,r,n)}}async function*$s(e){let t=Xr();if(!t)throw Error("createOrderedTarStream called without FAST_CACHE_PLACEMENT");let{entries:r,metadataMs:n,usedNative:i}=Yc(e),s=performance.now(),a=Zc(r,t),o=performance.now()-s;if(f("orderedPlacement",t),f("orderedMetadataMs",Math.round(n)),f("orderedSortMs",Math.round(o)),f("orderedNativeMetadata",i),f("orderedEntries",r.length),a.sampledBytes!==void 0)f("orderedSampledBytes",a.sampledBytes);if(a.largeFiles!==void 0)f("orderedLargeFiles",a.largeFiles);if(a.similarFiles!==void 0)f("orderedSimilarFiles",a.similarFiles);if(a.similarityGroups!==void 0)f("orderedSimilarityGroups",a.similarityGroups);let c={entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0},l=262144,d=Buffer.alloc(l),u=0,m=function*(){if(u===0)return;let g=d.subarray(0,u);d=Buffer.alloc(l),u=0,yield g},b=function*(g){if(g.byteLength>=l){yield*m(),yield g;return}if(u+g.byteLength>l)yield*m();d.set(g,u),u+=g.byteLength},y=function*(g){if(!gr(g)){if(u+V>l)yield*m();d.fill(0,u,u+V),pr(g,d.subarray(u,u+V)),u+=V;return}let h=gt(g,{paxPrefix:pe.posix.basename(g.name)||"entry"});for(let v of h.preamble)yield*b(v);yield*b(h.header)},k=new Map;for(let g of a.order){e.signal?.throwIfAborted();let h=r[g],v={name:h.name,mode:h.mode&4095,uid:h.uid,gid:h.gid,size:0,mtime:h.mtime,type:"file",linkname:"",uname:"",gname:"",devmajor:0,devminor:0};if(h.kind==="dir"){let S={...v,name:h.name.endsWith("/")?h.name:`${h.name}/`,type:"dir"};c.entries++,c.directories++,e.onEntry?.(S),yield*y(S);continue}if(h.kind==="symlink"){let S={...v,mode:511,type:"symlink",linkname:h.linkname};c.entries++,c.symlinks++,e.onEntry?.(S),yield*y(S);continue}if(h.kind!=="file")continue;if(h.nlink>1){let S=`${h.dev}:${h.ino}`,M=k.get(S);if(M!==void 0&&M!==h.name){let C={...v,type:"hardlink",linkname:M};c.entries++,c.hardlinks++,e.onEntry?.(C),yield*y(C);continue}if(M===void 0)k.set(S,h.name)}let A={...v,size:h.size,type:"file"};c.entries++,c.files++,e.onEntry?.(A),e.onFileBytes?.(h.size),c.uncompressedBytes+=h.size,yield*y(A);let E=Math.ceil(h.size/V)*V;if(E<=l){if(u+E>l)yield*m();if(h.size>0){let S=Vn(h.absolute,Yn);try{let M=0;while(M<h.size){let C=Ws(S,d,u+M,h.size-M,null);if(C<=0)break;M+=C}}finally{Us(S)}}u+=E}else{yield*m();let S=Vn(h.absolute,Yn),M=Ic(h.absolute,{fd:S,autoClose:!0,highWaterMark:262144}),C=h.size;for await(let x of M){e.signal?.throwIfAborted();let J=x,G=Math.min(J.length,C);if(G>0)C-=G,yield G===J.length?J:J.subarray(0,G);if(C<=0)break}if(M.destroy(),await M.cancel?.().catch(()=>{return}),C>0){let x=Buffer.alloc(Math.min(C,1048576));while(C>0){let J=Math.min(C,x.length);C-=J,yield x.subarray(0,J)}}let j=h.size%V;if(j!==0)yield Buffer.alloc(V-j)}}if(u>0)yield*m();if(e.emitEnd!==!1)yield yt;e.onStats?.(c)}var Is,Hc=61440,$c=16384,Gc=32768,qc=40960,Yn;var Gs=Je(()=>{Ne();qn();yr();Is=new Set(["pass","dir","window","large","path","ext","sizeext","basename"]);Yn=Ds.O_RDONLY|(Ds.O_NOFOLLOW??0)});import{closeSync as Zn,constants as qs,createReadStream as Ks,lstatSync as Jt,mkdtempSync as Qc,openSync as Qn,opendirSync as ed,readFileSync as Js,readdirSync as Sr,readlinkSync as js,readSync as td,rmSync as Vs}from"node:fs";import{spawn as rd}from"node:child_process";import{cpus as nd,tmpdir as id}from"node:os";import{open as sd}from"node:fs/promises";import*as he from"node:path";class Xs{depth;items=[];getters=[];putters=[];closed=!1;error;constructor(e){this.depth=e}async push(e){if(this.closed)throw this.error??Error("queue closed");if(this.getters.length>0){this.getters.shift()(e);return}if(this.items.length<this.depth){this.items.push(e);return}await new Promise((t,r)=>{this.putters.push({item:e,resolve:t,reject:r})})}shift(){if(this.items.length>0){let e=this.items.shift(),t=this.putters.shift();if(t)this.items.push(t.item),t.resolve();return Promise.resolve(e)}if(this.closed)return this.error?Promise.reject(this.error):Promise.resolve(void 0);return new Promise((e)=>this.getters.push(e))}close(e){if(this.closed)return;this.closed=!0,this.error=e;for(let t of this.getters.splice(0))t(void 0);for(let t of this.putters.splice(0))t.reject(e??Error("queue closed"))}}function jt(e,t){if(he.sep==="/"&&e.startsWith(t)&&e[t.length]==="/")return e.slice(t.length+1);let r=he.relative(t,e),n=r===""?".":r;if(n.startsWith(`..${he.sep}`)||n==="..")n=e;return n.split(he.sep).join("/")}function ot(e){return Math.floor(e.mtimeMs/1e3)}function ud(e){return(e&ei)===cd}function jn(e){return(e&ei)===dd}function fd(e){return(e&ei)===ld}function Er(e,t){let r=-e,n=hd[r]??"EWALK",i=Error(`Cannot access ${t}: ${n} (errno ${r})`);return i.code=n,i.errno=r,i.path=t,i}function Ys(e){let t=Qn(e,Qr);try{return Js(t)}finally{Zn(t)}}async function md(e){let t=await sd(e,Qr);try{return new Uint8Array(await t.readFile())}finally{await t.close()}}function Zs(e){let t=Qn(e,Qr);try{return Ks(e,{fd:t,autoClose:!0,highWaterMark:262144})}catch(r){throw Zn(t),r}}async function*Xn(e,t=262144){let r=Buffer.allocUnsafe(t),n=0;for await(let i of e){if(n===0&&i.byteLength>=t){yield i;continue}let s=0;while(s<i.byteLength){let a=Math.min(i.byteLength-s,t-n);if(r.set(i.subarray(s,s+a),n),n+=a,s+=a,n===t)yield r,r=Buffer.allocUnsafe(t),n=0}}if(n>0)yield r.subarray(0,n)}async function*pd(e){yield*Xn(wd(e))}function Qs(){let e=process.env.FAST_CACHE_SYNC_READ;return e===void 0||e==="auto"?process.platform==="linux":e==="1"}function gd(e,t){let r=0,n=[...e];while(n.length>0){let i=n.pop(),s;try{s=ed(i)}catch{continue}try{for(;;){let a=s.readSync();if(!a)break;if(r++,r>t)return!1;if(a.isDirectory())n.push(he.join(i,a.name))}}catch{}finally{try{s.closeSync()}catch{}}}return!0}function en(e){if(e.linkedFilesOnly||e.reemitParentDirs)return Zr(e);if(!Qs()&&process.platform==="darwin"&&(process.env.FAST_CACHE_SYNC_READ===void 0||process.env.FAST_CACHE_SYNC_READ==="auto")&&gd(e.roots,1024))return Zr(e);return pd(e)}function yd(e){return process.env.FAST_CACHE_NATIVE_ENCODE!=="0"&&!e.onEntry&&!e.linkedFilesOnly&&(!e.deferLinkedPath||e.disjointRoots===!0)&&!e.reemitParentDirs&&(e.roots.length===1||e.disjointRoots===!0)}async function*Zr(e){let{workspace:t,roots:r,signal:n}=e,i=new Set,s=new Set,a=new Map,o={entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0},c=Math.max(0,parseInt(process.env.FAST_CACHE_GC_EVERY??"0",10)),l=0,d=Re(),u=0,m=0,b=Math.max(0,parseInt(process.env.FAST_CACHE_SAVE_GC??"0",10))*1024*1024,y=0;function k(N){if(b<=0)return;if(y+=N,y>=b)y=0,globalThis.Bun?.gc?.(!0)}let g=262144,h=Buffer.alloc(g),v=0;function A(){let N=h.subarray(0,v);return k(N.length),h=Buffer.alloc(g),v=0,N}function*E(N){let O=gt(N,{paxPrefix:he.basename(N.name)||"entry"});for(let F of[...O.preamble,O.header]){if(v&&v+F.length>g)yield A();if(F.length>g)yield F;else h.set(F,v),v+=F.length}}let S;function*M(N){if(!e.reemitParentDirs)return;let O=he.dirname(N);if(O===S)return;S=O;let F;try{F=Jt(O)}catch{return}if(!F.isDirectory())return;let q=jt(O,t),P={name:q.endsWith("/")?q:`${q}/`,mode:F.mode&4095,uid:F.uid,gid:F.gid,size:0,mtime:ot(F),type:"dir",linkname:"",uname:"",gname:"",devmajor:0,devminor:0};o.entries++,o.directories++,e.onEntry?.(P),yield*E(P)}async function*C(N,O){let F=Zs(N),q=F[Symbol.asyncIterator](),P=O;for(;;){let T=d?performance.now():0,_=await q.next();if(d)m+=performance.now()-T;if(_.done)break;let D=_.value;n?.throwIfAborted();let R=Math.min(D.length,P);if(R>0)P-=R,yield R===D.length?D:D.subarray(0,R);if(P<=0)break}if(F.destroy?.(),await F.cancel?.().catch(()=>{return}),P>0){let T=Buffer.alloc(Math.min(P,1048576));while(P>0){let _=Math.min(P,T.length);P-=_,yield T.subarray(0,_)}}}let j=r.length>1&&!e.disjointRoots,x=[],J,G=0;function W(N,O){if(x.length=0,J=void 0,G=0,e.linkedFilesOnly&&!jn(O.mode))throw Error(`Hardlinked file changed type during save: ${N}`);if(e.deferLinkedPath&&O.nlink>1&&jn(O.mode))return e.deferLinkedPath(N),!1;let F=jt(N,t);if(j){if(i.has(F))return!1;i.add(F)}if(ud(O.mode)){let _={name:F.endsWith("/")?F:`${F}/`,mode:O.mode&4095,uid:O.uid,gid:O.gid,size:0,mtime:O.mtime,type:"dir",linkname:"",uname:"",gname:"",devmajor:0,devminor:0};o.entries++,o.directories++,e.onEntry?.(_);for(let D of E(_))x.push(D);return!0}if(fd(O.mode)){let _={name:F,mode:511,uid:O.uid,gid:O.gid,size:0,mtime:O.mtime,type:"symlink",linkname:O.linkname??js(N),uname:"",gname:"",devmajor:0,devminor:0};o.entries++,o.symlinks++,e.onEntry?.(_);for(let D of E(_))x.push(D);return!1}if(!jn(O.mode))return!1;if(O.nlink>1){let _=`${O.dev}:${O.ino}`,D=a.get(_);if(D!==void 0&&D!==F){let R={name:F,mode:O.mode&4095,uid:O.uid,gid:O.gid,size:0,mtime:O.mtime,type:"hardlink",linkname:D,uname:"",gname:"",devmajor:0,devminor:0};for(let X of M(N))x.push(X);o.entries++,o.hardlinks++,e.onEntry?.(R);for(let X of E(R))x.push(X);return!1}a.set(_,F)}let q=O.size,P={name:F,mode:O.mode&4095,uid:O.uid,gid:O.gid,size:q,mtime:O.mtime,type:"file",linkname:"",uname:"",gname:"",devmajor:0,devminor:0};for(let _ of M(N))x.push(_);o.entries++,o.files++,e.onEntry?.(P),e.onFileBytes?.(q),o.uncompressedBytes+=q;let T=Math.ceil(q/V)*V;if(!gr(P)){if(v+V>g)x.push(A());pr(P,h.subarray(v,v+V)),v+=V}else for(let _ of E(P))x.push(_);if(T<=g){if(v+T>g)x.push(A());if(q){let _=d?performance.now():0,D=Qn(N,Qr);try{let R=0;while(R<q){let X=td(D,h,v+R,q-R,null);if(!X)break;R+=X}}finally{Zn(D)}if(d)u+=performance.now()-_}v+=T}else{if(v)x.push(A());J=C(N,q),G=T-q}if(c>0&&++l%c===0){let _=globalThis.Bun;if(typeof _?.gc==="function")_.gc(!0)}return!1}let H=performance.now(),L=Jr(r);f("nativeWalk",L!==void 0);let U=0,ce=0,K={},te=Object.entries(Bs);if(L&&yd(e)){f("nativeWalkEncode",!0);let N=()=>Buffer.allocUnsafe(1048576),O={},F={},q={};for(let _ of[...r].sort()){if(n?.throwIfAborted(),j){if(s.has(_))continue;s.add(_)}let D=L.symbols.walkOpen(_,d,!0,e.deferLinkedPath!==void 0);if(D<0){if(D===-2||D===-20)continue;throw Er(D,_)}L.symbols.walkWorkspace(D,t);try{for(;;){let R=N(),X=L.symbols.walkNext(D,R,R.length);if(X===0)break;if(X<0)throw Er(X,_);k(X);let ie=0;while(ie+8<=X){let me=R[ie],de=R.readUInt32LE(ie+4),we=ie+8;if(we+de>X)throw Error("Truncated native encode segment");if(me===0){if(de)yield R.subarray(we,we+de)}else for(let Fe of br(R.subarray(we,we+de),de)){let _e=Fe.reason,Oe=d?performance.now():0;W(Fe.path,Fe);for(let Me of x)yield Me;if(J){for await(let Me of J)yield Me;if(G)yield Buffer.alloc(G)}if(v)yield A();if(O[_e]=(O[_e]??0)+1,F[_e]=(F[_e]??0)+Fe.size,d)q[_e]=(q[_e]??0)+performance.now()-Oe}ie=we+de}}}finally{for(let[R,X]of te){let ie=L.symbols.walkCounter(D,X);K[R]=(K[R]??0)+ie}L.symbols.walkClose(D)}}let P=K.summaryBytes??0;if(P)e.onFileBytes?.(P);o.entries+=K.summaryEntries??0,o.files+=K.summaryFiles??0,o.directories+=K.summaryDirs??0,o.symlinks+=K.summarySymlinks??0,o.hardlinks+=K.summaryHardlinks??0,o.uncompressedBytes+=P;let T=["none","error","type","hardlink","meta","fd"];for(let[_,D]of Object.entries(O)){let R=T[Number(_)]??`reason${_}`;f(`fallback.${R}.count`,D),f(`fallback.${R}.bytes`,F[Number(_)]??0),f(`fallback.${R}.ms`,q[Number(_)]??0)}}else if(L){let N=Buffer.allocUnsafe(262144);for(let O of[...r].sort()){if(n?.throwIfAborted(),j){if(s.has(O))continue;s.add(O)}let F=L.symbols.walkOpen(O,d);if(F<0){if(F===-2||F===-20)continue;throw Er(F,O)}try{for(;;){let q=d?performance.now():0,P=L.symbols.walkNext(F,N,N.length);if(d)U+=performance.now()-q;if(P===0)break;if(P<0)throw Er(P,O);let T=d?performance.now():0,_=br(N,P);if(d)ce+=performance.now()-T;for(let D of _){if(n?.throwIfAborted(),D.kind==="error")throw Er(-D.errno,D.path);W(D.path,D);for(let R of x)yield R;if(J){if(yield*J,G)yield Buffer.alloc(G)}}}}finally{if(d)for(let[q,P]of te)K[q]=(K[q]??0)+L.symbols.walkCounter(F,P);L.symbols.walkClose(F)}}}else{let N=[...r].sort().reverse();while(N.length>0){n?.throwIfAborted();let O=N.pop();if(j){if(s.has(O))continue;s.add(O)}let F;try{F=Jt(O)}catch(T){let _=T.code;if(_==="ENOENT"||_==="ENOTDIR")continue;throw T}let q=W(O,{mode:F.mode,size:F.size,uid:F.uid,gid:F.gid,mtime:ot(F),nlink:F.nlink,ino:F.ino,dev:F.dev});for(let T of x)yield T;if(J){if(yield*J,G)yield Buffer.alloc(G)}if(!q)continue;let P;try{P=Sr(O)}catch(T){let _=T.code;if(_==="ENOENT"||_==="ENOTDIR"||_==="EACCES")continue;throw T}P.sort();for(let T=P.length-1;T>=0;T--)N.push(he.sep==="/"&&O!=="/"?`${O}/${P[T]}`:he.join(O,P[T]))}}if(d){f("nativeWalkFfiMs",U),f("nativeWalkDecodeMs",ce),f("saveReadMs",u),f("saveLargeReadMs",m);for(let[N,O]of Object.entries(K))f(`nativeWalk.${N}`,O)}if(v)yield h.subarray(0,v);if(e.emitEnd!==!1)yield yt;if(Re())f("iterativeWalkMs",performance.now()-H);e.onStats?.(o)}async function*wd(e){let{workspace:t,roots:r,signal:n}=e,i=new Xs(Math.max(1,parseInt(process.env.FAST_CACHE_PREFETCH??String(od),10))),s={entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0},a=Math.max(0,parseInt(process.env.FAST_CACHE_GC_EVERY??"0",10)),o=Qs(),c=Re();if(o){yield*Zr(e);return}let l=0,d=performance.now(),u=0,m=(async()=>{let h=new Set,v=new Set,A=new Map,E=async(S)=>{n?.throwIfAborted();let M=he.resolve(S);if(v.has(M))return;v.add(M);let C;try{C=Jt(M)}catch(G){let W=G.code;if(W==="ENOENT"||W==="ENOTDIR")return;throw G}if(e.linkedFilesOnly&&!C.isFile())throw Error(`Hardlinked file changed type during save: ${M}`);if(e.deferLinkedPath&&C.nlink>1&&C.isFile()){e.deferLinkedPath(M);return}let j=jt(M,t);if(h.has(j))return;if(h.add(j),C.isDirectory()){let W={name:j.endsWith("/")?j:`${j}/`,mode:C.mode&4095,uid:C.uid,gid:C.gid,size:0,mtime:ot(C),type:"dir",linkname:"",uname:"",gname:"",devmajor:0,devminor:0};s.entries++,s.directories++,e.onEntry?.(W),await i.push(W);let H;try{H=Sr(M)}catch(L){let U=L.code;if(U==="ENOENT"||U==="ENOTDIR"||U==="EACCES")return;throw L}H.sort();for(let L of H)await E(he.join(M,L));return}if(C.isSymbolicLink()){let G=js(M),W={name:j,mode:511,uid:C.uid,gid:C.gid,size:0,mtime:ot(C),type:"symlink",linkname:G,uname:"",gname:"",devmajor:0,devminor:0};s.entries++,s.symlinks++,e.onEntry?.(W),await i.push(W);return}if(!C.isFile())return;if(C.nlink>1){let G=`${C.dev}:${C.ino}`,W=A.get(G);if(W!==void 0){let H={name:j,mode:C.mode&4095,uid:C.uid,gid:C.gid,size:0,mtime:ot(C),type:"hardlink",linkname:W,uname:"",gname:"",devmajor:0,devminor:0};s.entries++,s.hardlinks++,e.onEntry?.(H),await i.push(H);return}A.set(G,j)}let x=C.size,J={name:j,mode:C.mode&4095,uid:C.uid,gid:C.gid,size:x,mtime:ot(C),type:"file",linkname:"",uname:"",gname:"",devmajor:0,devminor:0,absolute:M};if(x<=ad)if(o)if(c){let G=performance.now();J.data=Ys(M),u+=performance.now()-G}else J.data=Ys(M);else J.prefetch=md(M),J.prefetch.catch(()=>{return});s.entries++,s.files++,e.onEntry?.(J),await i.push(J)};try{let S=[...r].sort();for(let M of S)await E(M);i.close(),f("producerMs",performance.now()-d),f("producerReadMs",u)}catch(S){throw i.close(S),S}})();function*b(h){let v=gt(h,{paxPrefix:he.basename(h.name)||"entry"});for(let A of v.preamble)yield A;yield v.header}let y=async function*(h,v){if(v===0)return;let A=Zs(h),E=v;for await(let S of A){n?.throwIfAborted();let M=S,C=Math.min(M.length,E);if(C>0)E-=C,yield C===M.length?M:M.subarray(0,C);if(E<=0)break}if(A.destroy?.(),await A.cancel?.().catch(()=>{return}),E>0){let S=Buffer.alloc(Math.min(E,1048576));while(E>0){let M=Math.min(E,S.length);E-=M,yield S.subarray(0,M)}}},k=0,g=performance.now();try{while(!0){let h=await i.shift();if(!h)break;n?.throwIfAborted();for(let E of b(h))yield E;if(h.type!=="file")continue;e.onFileBytes?.(h.size),s.uncompressedBytes+=h.size;let v=0;if(h.data){let E=h.data,S=Math.min(E.byteLength,h.size);if(S>0)v=S,yield S===E.byteLength?E:E.subarray(0,S)}else if(h.prefetch){let E=c?performance.now():0,S=await h.prefetch;if(c)k+=performance.now()-E;let M=Math.min(S.byteLength,h.size);if(M>0)v=M,yield M===S.byteLength?S:S.subarray(0,M)}else if(h.absolute)for await(let E of y(h.absolute,h.size))v+=E.byteLength,yield E;if(v<h.size){let E=h.size-v,S=Buffer.alloc(Math.min(E,1048576));while(E>0){let M=Math.min(E,S.length);E-=M,yield S.subarray(0,M)}}let A=h.size%V;if(A!==0)yield Buffer.alloc(V-A);if(a>0&&++l%a===0){let E=globalThis.Bun;if(typeof E?.gc==="function")E.gc(!0)}}if(e.emitEnd!==!1)yield yt;f("consumerMs",performance.now()-g),f("consumerReadMs",k),e.onStats?.(s)}finally{i.close(),await m.catch(()=>{return})}}function ti(e,t,r){return Zr({workspace:e.workspace,roots:t,signal:e.signal,disjointRoots:!0,linkedFilesOnly:!0,reemitParentDirs:!0,emitEnd:!1,onEntry:e.onEntry,onStats:(n)=>tn(r,n)})}function bd(){return{entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0}}function ri(e){try{let t=JSON.parse(Js(e,"utf8"));if(!Array.isArray(t.linkedPaths)||!t.stats)throw Error("Invalid fragment sidecar");return t}catch(t){throw Error(`Cannot read fragment metadata: ${e}`,{cause:t})}}function tn(e,t){e.entries+=t.entries,e.files+=t.files,e.directories+=t.directories,e.symlinks+=t.symlinks,e.hardlinks+=t.hardlinks,e.uncompressedBytes+=t.uncompressedBytes}function kd(e){let t=0,r=[e];while(r.length>0){let n=r.pop(),i;try{i=Jt(n)}catch{continue}if(i.isDirectory()){let s;try{s=Sr(n)}catch{continue}for(let a of s)r.push(he.join(n,a))}else if(i.isFile())t+=i.size}return t}function ea(e,t){let r=0,n=[...e];while(n.length>0){let i=n.pop(),s;try{s=Jt(i)}catch{continue}if(r+=1024,r>t)return!1;if(s.isDirectory()){let a;try{a=Sr(i)}catch{continue}for(let o of a)n.push(he.join(i,o))}else if(s.isFile()){if(r+=s.size,r>t)return!1}}return!0}function vd(e,t,r,n){let i=[],s=0;for(let a=0;a<r;a++){let o=r-a;if(o===1){i.push(e.slice(s));break}let c=0;for(let y=s;y<e.length;y++)c+=t[y]??0;let l=c/o,d=a===0&&n>0?l*Math.min(1,n):l,u=[],m=0,b=e.length-(o-1);while(s<b)if(u.push(e[s]),m+=t[s]??0,s++,m>=d)break;i.push(u)}return i}function Ar(e){if(Xr()!==null)return null;let t=e.roots[0];if(process.env.FAST_CACHE_FRAGMENT_READY!=="1")return null;if(process.env.FAST_CACHE_PARALLEL_SAVE==="0")return null;if(!t||process.platform!=="linux"&&process.platform!=="darwin"||e.roots.length!==1)return null;let r;try{r=Jt(t)}catch{return null}if(!r.isDirectory())return null;let n=Sr(t).sort(),i=Math.max(2,parseInt(process.env.FAST_CACHE_PARALLEL_MIN_CHILDREN??"64",10));if(n.length<i)return null;let s=parseInt(process.env.FAST_CACHE_PARALLEL_WORKERS??"0",10),a=Math.min(s>0?s:Math.min(4,Math.max(1,nd().length-1)),n.length);if(a<2)return null;let o=n.map((m)=>he.join(t,m)),c=Math.max(0,parseFloat(process.env.FAST_CACHE_FIRST_FRAME_FRACTION??"0.5")||0),l=process.env.FAST_CACHE_PARALLEL_BALANCE!=="0",d,u=[];if(l){let m=o.map(kd);d=vd(o,m,a,c);let b=new Map;o.forEach((y,k)=>b.set(y,m[k])),u=d.map((y)=>y.reduce((k,g)=>k+(b.get(g)??0),0))}else{let m=Math.ceil(n.length/a);d=[];for(let b=0;b<n.length;b+=m)d.push(o.slice(b,b+m))}return{root:t,rootStat:r,children:n,groups:d,estimatedBytes:u}}async function*Ed(e,t){let r=t===void 0?Ar(e):t;if(!r){yield*en(e);return}let{root:n,rootStat:i,groups:s}=r,a=Qc(he.join(id(),"fast-cache-frag-")),o=process.env.FAST_CACHE_FRAGMENT_SCRIPT||"",c=o?[o,"--write-fragment"]:["--write-fragment"],l=s.map((d,u)=>{let m=he.join(a,`${u}.tar`),b=he.join(a,`${u}.hardlinks.json`),y=rd(process.execPath,[...c,m,e.workspace,...d],{env:{...process.env,FAST_CACHE_DEFERRED_HARDLINKS:b},stdio:["ignore","ignore","pipe"]}),k=[];y.stderr?.on("data",(h)=>k.push(h));let g=new Promise((h,v)=>{y.on("error",v),y.on("exit",(A)=>h(A??1))});return{child:y,output:m,sidecar:b,exited:g,stderr:k}});try{let d=jt(n,e.workspace),u={name:d.endsWith("/")?d:`${d}/`,mode:i.mode&4095,uid:i.uid,gid:i.gid,size:0,mtime:ot(i),type:"dir",linkname:"",uname:"",gname:"",devmajor:0,devminor:0},m=gt(u,{paxPrefix:he.basename(u.name)||"entry"});for(let k of m.preamble)yield k;yield m.header;for(let k of l){let g=await k.exited;if(g!==0)throw Error(`Save fragment failed (${g}): ${Buffer.concat(k.stderr).toString("utf8").slice(-2e3)}`);let h=Ks(k.output);for await(let v of h)yield v;Vs(k.output,{force:!0})}let b=[],y=bd();for(let k of l){let g=ri(k.sidecar);tn(y,g.stats);for(let h of g.linkedPaths)b.push(h)}if(b.length)yield*ti(e,b,y);if(y.entries++,y.directories+=1,e.emitEnd!==!1)yield yt;f("parallelFragments",s.length),f("deferredHardlinks",y.hardlinks),e.onStats?.(y)}finally{for(let d of l)if(d.child.exitCode===null)d.child.kill("SIGKILL");Vs(a,{recursive:!0,force:!0})}}function ni(e,t){if(Xr()!==null&&zs(e))return Xn($s(e));if((process.platform==="linux"||process.platform==="darwin")&&e.roots.length===1&&process.env.FAST_CACHE_PARALLEL_SAVE!=="0")return Xn(Ed(e,t));return en(e)}var ad=1048576,od=64,ei=61440,cd=16384,dd=32768,ld=40960,hd,Qr;var rn=Je(()=>{Ne();qn();Gs();yr();hd=process.platform==="darwin"?{2:"ENOENT",12:"ENOMEM",13:"EACCES",20:"ENOTDIR",22:"EINVAL",24:"EMFILE",55:"ENOBUFS",62:"ELOOP",63:"ENAMETOOLONG"}:{2:"ENOENT",12:"ENOMEM",13:"EACCES",20:"ENOTDIR",22:"EINVAL",24:"EMFILE",36:"ENAMETOOLONG",40:"ELOOP",105:"ENOBUFS"};Qr=qs.O_RDONLY|(qs.O_NOFOLLOW??0)});import{createWriteStream as gu,writeFileSync as yu}from"node:fs";async function uo(e,t,r){let n=performance.now(),i=process.cpuUsage(),s=gu(e,{highWaterMark:1048576}),a=process.env.FAST_CACHE_DEFERRED_HARDLINKS,o=[],c,l={workspace:t,roots:r,disjointRoots:!0,deferLinkedPath:a?(b)=>o.push(b):void 0,emitEnd:!1,onStats:(b)=>{c=b}},d=process.env.FAST_CACHE_FRAGMENT_COMPRESSION,u=en(l),m=d==="zstd"||d==="gzip"?xt(u,d==="gzip"?"gzip":"zstd-without-long"):u;try{for await(let b of m)if(!s.write(b))await new Promise((y,k)=>{s.once("drain",y),s.once("error",k)})}finally{await new Promise((b,y)=>s.end((k)=>k?y(k):b()))}if(a){let b=process.cpuUsage(i);yu(a,JSON.stringify({linkedPaths:o,cpuUserMs:b.user/1e3,cpuSystemMs:b.system/1e3,wallMs:performance.now()-n,stats:c??{entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0}}))}}var fo=Je(()=>{rn();Mt();qe()});st();Ne();st();Ne();function yo(){let e=process.env.GITHUB_SERVER_URL;if(!e)return!1;let t=new URL(e).hostname.toLowerCase();return t!=="github.com"&&![".ghe.com",".localhost"].some((r)=>t.endsWith(r))}function zt(){if(yo())return"v1";return process.env.ACTIONS_CACHE_SERVICE_V2?"v2":"v1"}function Br(){if(zt()==="v2")return process.env.ACTIONS_RESULTS_URL||"";return process.env.ACTIONS_CACHE_URL||process.env.ACTIONS_RESULTS_URL||""}function Dr(e=process.env,t=process.platform){return t==="linux"&&e.GITHUB_ACTIONS==="true"&&e.RUNNER_ENVIRONMENT==="github-hosted"}function Hi(e=process.env,t=process.platform){return t==="darwin"&&e.GITHUB_ACTIONS==="true"&&e.RUNNER_ENVIRONMENT==="github-hosted"}function $i(e=process.env,t=process.platform){return t==="win32"&&e.GITHUB_ACTIONS==="true"&&e.RUNNER_ENVIRONMENT==="github-hosted"}function Sn(){if(zt()==="v2")return!!process.env.ACTIONS_RESULTS_URL;return!!process.env.ACTIONS_CACHE_URL}var Gi=["none","read","write","write-only"];function Ht(){return(process.env.ACTIONS_CACHE_MODE||"").trim().toLowerCase()}function qi(e=Ht()){if(!Gi.includes(e))return!0;return e==="read"||e==="write"}function Vi(e=Ht()){if(!Gi.includes(e))return!0;return e==="write"||e==="write-only"}function mt(){let e=process.env.ACTIONS_RUNTIME_TOKEN;if(!e)throw Error("Unable to get the ACTIONS_RUNTIME_TOKEN env variable");return e}st();qe();Xe();Ne();Mt();import*as hn from"node:path";Xe();Ne();yr();import{spawnSync as Jo}from"node:child_process";import{chmodSync as jo,closeSync as gs,constants as tt,fchmodSync as ys,futimesSync as ws,lstatSync as Gr,mkdirSync as Xo,openSync as qr,realpathSync as bs,unlinkSync as Zo,utimesSync as Qo,writeSync as ks,writevSync as ec}from"node:fs";import{copyFile as tc,link as rc,lstat as Tt,lutimes as nc,mkdir as ic,open as Fn,realpath as Pn,symlink as sc,unlink as Rt}from"node:fs/promises";import{availableParallelism as ac,cpus as oc}from"node:os";import*as ne from"node:path";import{mkdtempSync as Bo,rmSync as Do,writeFileSync as Io}from"node:fs";import{createRequire as Uo}from"node:module";import{tmpdir as Wo}from"node:os";import{join as ds}from"node:path";import{Worker as zo}from"node:worker_threads";var Rn=`// Linux x86-64 ABI. Compiled in memory by Bun's bundled TCC; no system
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
`;var cs=`// macOS implementation of the batched small-file writer. The batch layout is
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
`;var Ho=Uo(import.meta.url),$o=`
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
`,ls=16,us=16,Go=1,qo=2,Nn=2147483647;function $r(e,t){if(!Number.isSafeInteger(e)||e<0||e>Nn-(t-1))throw Error("write batch too large");return e+t-1&~(t-1)}function fs(e){return Number.isInteger(e)&&e>=0&&e<=4294967295}function hs(){if(process.platform!=="linux"||process.arch!=="x64"||typeof Bun>"u")return;let e;try{let{cc:t}=Ho("bun:ffi");e=Bo(ds(Wo(),"fast-cache-"));let r=ds(e,"write.c");return Io(r,Rn,{flag:"wx"}),t({source:r,symbols:{writeBatch:{args:["ptr","i32"],returns:"i32"}}})}catch{return}finally{if(e)Do(e,{recursive:!0,force:!0})}}function ms(e,t){let r=ps(t),n=Buffer.from(r),i=new DataView(r),s;try{s=e.symbols.writeBatch(n,r.byteLength)}catch{s=void 0}return{buffer:n,dataOffset:i.getUint32(4,!0),results:new Int32Array(r,i.getUint32(8,!0),t.length),status:s}}function ps(e){let t=e.length,r=0,n=0,i=0;for(let g of e){if(g.path.includes("\x00"))throw Error("write path contains NUL");if(!Number.isSafeInteger(g.size)||g.size<0||g.size>Nn)throw Error("invalid write job size");if(!Number.isInteger(g.mode)||g.mode<0||g.mode>65535)throw Error("invalid write job mode");let h=0;for(let v of g.chunks)if(h+=v.length,!Number.isSafeInteger(h)||h>g.size)throw Error("write job chunk size mismatch");if(h!==g.size)throw Error("write job chunk size mismatch");if(r+=Buffer.byteLength(g.path)+1,n+=g.size,n>Nn)throw Error("write batch too large");if(!fs(g.mtime))i++}let s=ls+t*us,a=$r(s+r,8),o=$r(a+n,4),c=$r(o+t*4,8),l=new ArrayBuffer($r(c+i*8,8)),d=new DataView(l),u=new Uint8Array(l),m=Buffer.from(l);d.setUint32(0,t,!0),d.setUint32(4,a,!0),d.setUint32(8,o,!0);let b=s,y=a,k=c;for(let g=0;g<t;g++){let h=e[g],v=ls+g*us,A=Buffer.byteLength(h.path),E=fs(h.mtime);if(m.write(h.path,b,A,"utf8"),u[b+A]=0,d.setUint32(v,b,!0),d.setUint32(v+4,h.size,!0),d.setUint16(v+8,h.mode,!0),E)d.setUint16(v+10,h.size>0?Go:0,!0),d.setUint32(v+12,h.mtime,!0);else d.setUint16(v+10,qo,!0),d.setUint32(v+12,k,!0),d.setFloat64(k,h.mtime,!0),k+=8;b+=A+1;for(let S of h.chunks)u.set(S,y),y+=S.length;h.chunks.length=0}return l}var Vo=1048576,Yo=67108864,Ko=256;class On{workers=[];queue=[];batchSize;maxPending;maxPendingBytes;capacityWaiters=[];pending=0;pendingBytes=0;closed=!1;diag;constructor(e,t={}){let r=t.wide===!0,n=Math.max(1,e);if(this.diag=process.env.FAST_CACHE_WRITE_DIAG==="1"?{workers:n,batchSize:0,enqueuedJobs:0,queueDepthMax:0,pendingMax:0,capacityWaits:0,capacityWaitMs:0,dispatchBatches:0,workerBatchCount:0,workerBatchMs:0,workerBatchMaxMs:0,workerFiles:0,workerJsFiles:0,workerNativeFiles:0,workerOverwrites:0,workerUnlinks:0,workerChmods:0,workerFutimens:0,workerCreateMs:0,workerWriteMs:0,workerMetaMs:0,workerCloseMs:0,postMessageMs:0,closeWaitMs:0}:void 0,this.batchSize=Math.max(1,t.batchSize??(r?Ko:process.platform==="linux"?64:32)),this.maxPending=Math.max(1,t.maxPending??(r?1024:256)),this.maxPendingBytes=r?Yo:Number.POSITIVE_INFINITY,this.diag)this.diag.batchSize=this.batchSize;for(let i=0;i<n;i++)try{let s=process.env.FAST_CACHE_NATIVE_WRITE,a=new zo($o,{eval:!0,workerData:typeof Bun>"u"?void 0:process.platform==="linux"&&process.arch==="x64"?s==="0"?void 0:Rn:process.platform==="darwin"&&s==="1"?cs:void 0}),o={worker:a,busy:!1,dead:!1,jobs:[]};a.on("message",(l)=>{if(this.diag){if(o.dispatchStartedAt!==void 0){let m=performance.now()-o.dispatchStartedAt;this.diag.workerBatchCount++,this.diag.workerBatchMs+=m,this.diag.workerBatchMaxMs=Math.max(this.diag.workerBatchMaxMs,m),o.dispatchStartedAt=void 0}let u=l.__diag;if(u)this.diag.workerFiles+=u.files??0,this.diag.workerJsFiles+=u.jsFiles??0,this.diag.workerNativeFiles+=u.nativeFiles??0,this.diag.workerOverwrites+=u.overwrites??0,this.diag.workerUnlinks+=u.unlinks??0,this.diag.workerChmods+=u.chmods??0,this.diag.workerFutimens+=u.futimens??0,this.diag.workerCreateMs+=u.createMs??0,this.diag.workerWriteMs+=u.writeMs??0,this.diag.workerMetaMs+=u.metaMs??0,this.diag.workerCloseMs+=u.closeMs??0}let d=o.jobs;o.jobs=[],o.busy=!1;for(let u=0;u<d.length;u++){let m=l[u];d[u].onDone(m===void 0?void 0:Error(m)),this.pending--,this.pendingBytes-=d[u].job.size}this.wakeCapacity(),this.dispatch()});let c=(l)=>{o.dead=!0;for(let d of o.jobs)d.onDone(l),this.pending--,this.pendingBytes-=d.job.size;if(o.jobs=[],o.busy=!1,!this.available)this.failQueued(l);this.wakeCapacity(),this.dispatch()};a.on("error",c),a.on("exit",()=>c(Error("write worker exited"))),this.workers.push(o)}catch{break}}get available(){return!this.closed&&this.workers.some((e)=>!e.dead)}enqueue(e,t){if(!this.available){t(Error("write pool unavailable"));return}if(!this.hasCapacity(e.size))return this.waitForCapacity(e,t);if(this.pending++,this.pendingBytes+=e.size,this.queue.push({job:e,onDone:t}),this.diag)this.diag.enqueuedJobs++,this.diag.queueDepthMax=Math.max(this.diag.queueDepthMax,this.queue.length),this.diag.pendingMax=Math.max(this.diag.pendingMax,this.pending);this.dispatch()}hasCapacity(e){if(this.pending>=this.maxPending)return!1;return this.pending===0||this.pendingBytes+e<=this.maxPendingBytes}async waitForCapacity(e,t){while(this.available&&!this.hasCapacity(e.size))if(this.diag){let r=performance.now();this.diag.capacityWaits++,await new Promise((n)=>this.capacityWaiters.push({size:e.size,resolve:n})),this.diag.capacityWaitMs+=performance.now()-r}else await new Promise((r)=>this.capacityWaiters.push({size:e.size,resolve:r}));return this.enqueue(e,t)}wakeCapacity(){while(this.capacityWaiters.length>0&&this.hasCapacity(this.capacityWaiters[0].size))this.capacityWaiters.shift().resolve()}dispatch(){if(this.closed)return;for(let e of this.workers){if(e.busy||e.dead)continue;if(this.queue.length===0)return;let t=Math.min(this.batchSize,this.queue.length),r=0;for(let i=0;i<t;i++){let s=this.queue[i].job.size;if(i&&r+s>Vo){t=i;break}r+=s}if(process.platform==="linux"&&t<this.queue.length){let i=this.queue[t].job.path,s=i.slice(0,i.lastIndexOf("/")+1),a=t;while(a>t/2&&this.queue[a-1].job.path.startsWith(s))a--;if(a>t/2)t=a}let n=this.queue.splice(0,t);if(e.busy=!0,e.jobs=n,this.diag)this.diag.dispatchBatches++,e.dispatchStartedAt=performance.now();try{let i=ps(n.map((s)=>s.job));if(this.diag){let s=performance.now();e.worker.postMessage(i,[i]),this.diag.postMessageMs+=performance.now()-s}else e.worker.postMessage(i,[i])}catch(i){if(this.diag)e.dispatchStartedAt=void 0;e.busy=!1,e.jobs=[];for(let s of n)s.onDone(i),this.pending--,this.pendingBytes-=s.job.size;this.wakeCapacity()}}}failQueued(e){for(let t of this.queue.splice(0))t.onDone(e),this.pending--,this.pendingBytes-=t.job.size}diagnostics(){return this.diag?{...this.diag}:void 0}async close(){let e=this.diag?performance.now():0;if(this.closed=!0,this.failQueued(Error("write pool closed")),this.wakeCapacity(),await Promise.allSettled(this.workers.map((t)=>t.worker.terminate())),this.diag)this.diag.closeWaitMs=performance.now()-e;this.workers.length=0}}var Bn=new Map,vs=!1;function Dn(e){if(!vs)vs=!0,process.on("exit",()=>{for(let[n,i]of Bn)process.stderr.write(`leaked FileHandle fd=${n}
${i}
`)});let t=e.fd;Bn.set(t,Error(`opened fd ${t}`).stack??"");let r=e.close.bind(e);return e.close=async()=>(Bn.delete(t),r()),e}var cc=16777216,Vr=Promise.resolve(),Es=64,dc=128,Ss=4e4,lc=1048576,Yr=4194304,uc=4194304,Kr=/(?:^|\/)\.{1,2}(?:\/|$)|^\/|\/\/|\/$|\0/,In=tt.O_NOFOLLOW??0,fc=8,hc="/usr/bin/chattr";function mc(e,t){if(process.platform!=="linux")return{status:null,error:Error("chattr is only available on Linux")};let r=Jo(e,t,{stdio:"ignore",windowsHide:!0});return{status:r.status,error:r.error}}function Vt(){return process.platform==="win32"}function pc(e){let t=e.replace(/\//g,"\\");if(/^(\\\\[?.]\\)/.test(t)||t.includes("\\\\.\\"))return"Unsafe Windows device path";let r=t.split("\\");for(let n=0;n<r.length;n++){let i=r[n];if(!i||i==="."||i==="..")continue;if(i.endsWith(".")||i.endsWith(" "))return"Unsafe Windows path component";let s=n===0&&/^[a-zA-Z]:$/.test(i);if(!s&&i.includes(":"))return"Unsafe Windows path component";if(s)continue;let a=i.split(".")[0].toLowerCase();if(/^(con|prn|aux|nul|com[1-9]|lpt[1-9])$/.test(a))return"Reserved Windows device name"}return}function gc(e){let t=ne.resolve(e);if(Vt())t=t.toLowerCase();return t}function De(e,t){let r=e,n=t;if(Vt())r=r.toLowerCase(),n=n.toLowerCase();if(r===n)return!0;let i=n.endsWith(ne.sep)?n:`${n}${ne.sep}`;return r.startsWith(i)}class Un{destination;allowedRoots;concurrency;maxBuffered;umask;signal;onEntry;onWarning;deferDirectoryMetadata;blockedSymlinks;fastTar;onDeferredHardlink;state="header";remainder=Buffer.alloc(0);parsedBytes=0;currentFile;remainingData=0;remainingPadding=0;fileWritten=0;meta;pendingPax;globalPax=new Map;pendingLongName;pendingLongLink;activeFiles=0;pendingFiles=0;completedFiles=0;gcEvery=Math.max(0,parseInt(process.env.FAST_CACHE_GC_EVERY??"10000",10));bufferedBytes=0;slotWaiters=[];bufferWaiters=[];drainWaiters=[];firstError;dirSafe=new Set;lastDir="";lastDirSync="";dirPromises=new Map;symlinkParents=new Set;canonicalRootsPromise;canonicalRootsSyncCache;syncLimit;writeWorkers;writeWorkersAuto;wide=!1;archiveBytes;smallFiles=0;writePool;pendingHardlinks=[];hardlinkConcurrency;hardlinkSourceMs=0;hardlinkSafetyMs=0;hardlinkTargetPrepMs=0;hardlinkLinkMs=0;finishWriterWaitMs=0;finishHardlinkMs=0;finishDirMetaMs=0;openHandles=0;dirMeta=new Map;inlineJobs=[];inlineNative;inlineNativeChecked=!1;inlineFiles=0;inlineBytes=0;inlineHostCache;noatimeRoots;noatimeSpawn;onDirectoryCreated;noatimeCalls=0;noatimeWarned=!1;skipIdentical;cloneHardlinks;fastParent;onFirstFileStart;onFirstFileOpen;firstFileStarted=!1;firstFileOpened=!1;stats={entries:0,files:0,directories:0,symlinks:0,hardlinks:0,skipped:0,identicalSkipped:0,fileBytes:0,maxBufferedBytes:0,maxActiveFiles:0,inlineNativeFiles:0,noatimeRoots:0};constructor(e){this.destination=ne.resolve(e.destination);let t=[this.destination,...e.allowedRoots??[]].map(gc);this.allowedRoots=[...new Set(t)],this.concurrency=Math.max(1,e.concurrency??64),this.maxBuffered=Math.max(1048576,e.maxBufferedBytes??134217728),this.umask=e.umask??process.umask(),this.signal=e.signal,this.onEntry=e.onEntry,this.onWarning=e.onWarning,this.deferDirectoryMetadata=e.deferDirectoryMetadata===!0,this.blockedSymlinks=(e.blockedSymlinks??[]).map((c)=>ne.isAbsolute(c)?ne.normalize(c):ne.resolve(this.destination,c)),this.fastTar=e.fastTar===!0,this.onDeferredHardlink=e.onDeferredHardlink;let r=parseInt(process.env.FAST_CACHE_HARDLINK_CONCURRENCY??"",10);this.hardlinkConcurrency=Number.isFinite(r)&&r>0?Math.min(64,Math.floor(r)):Math.min(32,this.concurrency);let n=e.noatimeRoots;this.noatimeRoots=n&&n.length>0?new Set(n.map((c)=>ne.resolve(c))):void 0,this.noatimeSpawn=e.noatimeSpawn??mc,this.onDirectoryCreated=e.onDirectoryCreated,this.skipIdentical=e.skipIdentical??process.env.FAST_CACHE_SKIP_IDENTICAL==="1",this.cloneHardlinks=e.cloneHardlinks??process.env.FAST_CACHE_CLONE_HARDLINKS==="1",this.fastParent=e.fastParent??process.env.FAST_CACHE_FAST_PARENT==="1",this.onFirstFileStart=e.onFirstFileStart,this.onFirstFileOpen=e.onFirstFileOpen;let i=process.platform==="win32"?4:process.platform==="darwin"?4:process.platform==="linux"?2:0,s=process.env.FAST_CACHE_WRITE_WORKERS;this.writeWorkersAuto=s===void 0||s==="auto";let a=Math.max(0,parseInt(s&&s!=="auto"?s:String(i),10));this.writeWorkers=a;let o=process.env.FAST_CACHE_SYNC_EXTRACT_LIMIT;this.syncLimit=o!==void 0?Math.max(0,parseInt(o,10)):a>0?262144:0}checkAllowedResolved(e,t){if(e.includes("\x00"))throw new Z(`Tar entry contains a NUL byte: ${JSON.stringify(t)}`);if(Vt()){if(/^[a-zA-Z]:/.test(t)||t.startsWith("//")||t.startsWith("\\\\")){if(!this.allowedRoots.some((r)=>De(e,r)))throw new Z(`Tar entry escapes allowed roots: ${t}`)}}if(!this.allowedRoots.some((r)=>De(e,r)))throw new Z(`Tar entry escapes allowed roots: ${t}`)}resolveEntryTarget(e){if(!e)throw new Z("Tar entry has an empty name");if(Vt()){let r=pc(e);if(r)throw new Z(`${r}: ${e}`)}let t;if(ne.sep==="/"&&this.destination!=="/"&&!Kr.test(e))t=`${this.destination}/${e}`;else if(this.fastParent&&ne.sep==="/"&&e.startsWith("/")&&!Kr.test(e)&&this.allowedRoots.some((r)=>e===r||e.startsWith(`${r}/`)))t=e;else if(this.fastParent&&ne.sep==="\\"&&!e.includes("\\")&&!Kr.test(e)&&!/^[a-zA-Z]:/.test(e))t=`${this.destination}\\${e.replace(/\//g,"\\")}`;else if(this.fastParent&&ne.sep==="\\"&&/^[a-zA-Z]:\//.test(e)&&!e.includes("\\")&&!Kr.test(e)){let r=e.replace(/\//g,"\\");if(this.allowedRoots.some((n)=>De(r,n)))t=r}if(t===void 0){let r=Vt()?e.replace(/\//g,"\\"):e;t=ne.isAbsolute(r)?ne.normalize(r):ne.resolve(this.destination,r),this.checkAllowedResolved(t,e)}for(let r of this.blockedSymlinks)if(t!==r&&De(t,r))throw new Z(`Tar entry is below an archive symlink: ${e}`);return t}isBoundaryOrAncestor(e){if(De(this.destination,e))return!0;for(let t of this.allowedRoots)if(De(t,e))return!0;return!1}get openFileHandles(){return this.openHandles}writePoolDiagnostics(){return this.writePool?.diagnostics()}setFastTar(e){this.fastTar=e,this.refreshWide()}setArchiveBytes(e){this.archiveBytes=e,this.refreshWide()}adaptiveLargeFramed(){return this.writeWorkersAuto&&this.fastTar&&this.archiveBytes!==void 0&&this.archiveBytes>=uc&&process.platform==="linux"&&process.arch==="x64"&&typeof Bun<"u"&&ac()>=4}refreshWide(){this.wide=this.adaptiveLargeFramed()}workerCount(){if(!this.adaptiveLargeFramed())return this.writeWorkers;return Math.max(this.writeWorkers,4)}canonicalRoots(){return this.canonicalRootsPromise??=(async()=>{let e=[];for(let t of this.allowedRoots)try{e.push(await Pn(t))}catch{e.push(t)}return e})(),this.canonicalRootsPromise}canonicalRootsSync(){if(!this.canonicalRootsSyncCache){let e=[];for(let t of this.allowedRoots)try{e.push(bs(t))}catch{e.push(t)}this.canonicalRootsSyncCache=e}return this.canonicalRootsSyncCache}ensureParentSync(e){if(!this.wide||ne.sep!=="/"){this.ensureDirSync(this.parentPath(e));return}let t=e.lastIndexOf("/");if(t<=0){this.ensureDirSync(ne.dirname(e));return}let r=e.slice(0,t);if(this.hasSymlinkAncestor(r))throw new Z(`Refusing to write through archive-created symlink: ${r}`);if(r===this.lastDirSync)return;if(this.dirSafe.has(r)){this.lastDirSync=r;return}this.ensureDirSync(r)}hasSymlinkAncestor(e){if(this.symlinkParents.size===0)return!1;for(let t of this.symlinkParents)if(De(e,t))return!0;return!1}invalidateDirectoryState(e){let t=ne.resolve(e),r=(n)=>{let i=ne.resolve(n);return i===t||De(i,t)};for(let n of[...this.dirSafe])if(r(n))this.dirSafe.delete(n);if(this.lastDirSync&&r(this.lastDirSync))this.lastDirSync="";if(this.lastDir&&r(this.lastDir))this.lastDir="";for(let n of[...this.dirPromises.keys()])if(r(n))this.dirPromises.delete(n);for(let n of[...this.dirMeta.keys()])if(r(n))this.dirMeta.delete(n)}async drainPendingFiles(){this.flushInline();while(this.pendingFiles>0)await new Promise((e)=>this.drainWaiters.push(e))}maybeApplyNoatime(e){if(!this.noatimeRoots?.has(e))return;if(this.noatimeCalls>=fc)return;this.noatimeCalls++;let t;try{t=this.noatimeSpawn(hc,["+A",e])}catch(r){t={status:null,error:r}}if(t.error||t.status!==0){if(!this.noatimeWarned){this.noatimeWarned=!0;let r=t.error?.message??`chattr exited with ${t.status}`;this.onWarning?.(`Could not set no-atime on ${e}: ${r}`)}return}this.stats.noatimeRoots++}notifyDirectoryCreated(e){if(!this.onDirectoryCreated)return;try{this.onDirectoryCreated(e)}catch{}}parentPath(e){if(!this.fastParent)return ne.dirname(e);let t=e.lastIndexOf(ne.sep);if(t<=0)return ne.dirname(e);if(Vt()&&t===2&&e[1]===":")return e.slice(0,3);return e.slice(0,t)}ensureDirSync(e){if(e===this.lastDirSync&&(!this.fastParent||this.symlinkParents.size===0||!this.hasSymlinkAncestor(ne.resolve(e))))return;let t=ne.resolve(e);if(t===ne.parse(t).root){this.dirSafe.add(t),this.lastDirSync=e;return}if(this.hasSymlinkAncestor(t))throw new Z(`Refusing to write through archive-created symlink: ${t}`);if(this.dirSafe.has(t)){this.lastDirSync=e;return}let r=ne.dirname(t);if(r!==t)this.ensureDirSync(r);try{Xo(t),this.dirSafe.add(t),this.lastDirSync=e,this.maybeApplyNoatime(t),this.notifyDirectoryCreated(t);return}catch(i){if(i.code!=="EEXIST")throw i}let n=Gr(t);if(n.isSymbolicLink()){if(!this.isBoundaryOrAncestor(t)){let i=bs(t);if(!this.canonicalRootsSync().some((s)=>De(i,s)))throw new Z(`Directory symlink points outside allowed roots: ${t}`)}}else if(!n.isDirectory())throw new Z(`Expected a directory at ${t}`);this.dirSafe.add(t),this.lastDirSync=e}async ensureDir(e){if(e===this.lastDir&&(!this.fastParent||this.symlinkParents.size===0||!this.hasSymlinkAncestor(ne.resolve(e))))return;let t=ne.resolve(e);if(t===ne.parse(t).root){this.dirSafe.add(t),this.lastDir=e;return}if(this.hasSymlinkAncestor(t))throw new Z(`Refusing to write through archive-created symlink: ${t}`);if(this.dirSafe.has(t)){this.lastDir=e;return}let r=this.dirPromises.get(t);if(r)return r;let n=ne.dirname(t),i=(async()=>{if(n!==t)await this.ensureDir(n);try{await ic(t),this.dirSafe.add(t),this.lastDir=e,this.maybeApplyNoatime(t),this.notifyDirectoryCreated(t);return}catch(a){if(a.code!=="EEXIST")throw a}let s=await Tt(t);if(s.isSymbolicLink()){if(!this.isBoundaryOrAncestor(t)){let a=await Pn(t);if(!(await this.canonicalRoots()).some((c)=>De(a,c)))throw new Z(`Directory symlink points outside allowed roots: ${t}`)}}else if(!s.isDirectory())throw new Z(`Expected a directory at ${t}`);this.dirSafe.add(t),this.lastDir=e})();this.dirPromises.set(t,i);try{await i}finally{this.dirPromises.delete(t)}}async acquireSlot(){while(this.activeFiles>=this.concurrency)await new Promise((e)=>this.slotWaiters.push(e));if(this.activeFiles++,this.activeFiles>this.stats.maxActiveFiles)this.stats.maxActiveFiles=this.activeFiles}releaseSlot(){this.activeFiles--,this.slotWaiters.shift()?.()}async throttle(){while(this.bufferedBytes>this.maxBuffered)await new Promise((e)=>this.bufferWaiters.push(e))}notifyWrite(e){if(this.bufferedBytes-=e,this.bufferedBytes>this.stats.maxBufferedBytes)this.stats.maxBufferedBytes=this.bufferedBytes;if(this.bufferedBytes<=this.maxBuffered){let t=this.bufferWaiters.splice(0);for(let r of t)r()}}fail(e){if(!this.firstError)this.firstError=e}pendingFileDone(){if(this.pendingFiles--,this.completedFiles++,this.gcEvery>0&&this.completedFiles%this.gcEvery===0&&typeof globalThis.Bun?.gc==="function")globalThis.Bun.gc(!0);if(this.pendingFiles===0){let e=this.drainWaiters.splice(0);for(let t of e)t()}}identicalExisting(e,t,r){if(!this.skipIdentical)return!1;try{let n=Gr(t);if(n.isSymbolicLink()||!n.isFile())return!1;if(n.size!==e.size)return!1;if((n.mode&4095)!==(r&4095))return!1;return Math.floor(n.mtimeMs/1e3)===Math.floor(e.mtime)}catch{return!1}}startFile(e,t){if(!this.firstFileStarted)this.firstFileStarted=!0,this.onFirstFileStart?.();let r=(e.mode||420)&~this.umask,n={target:t,mode:r,mtime:e.mtime,size:e.size,chunks:[],buffered:0,written:0,needsChmod:!1,done:!1,sync:!1,ready:Vr,flushing:Vr};if(this.currentFile=n,this.fileWritten=0,this.remainingData=e.size,this.remainingPadding=(V-e.size%V)%V,this.pendingFiles++,this.identicalExisting(e,t,r)){n.skip=!0,this.stats.identicalSkipped++;return}let i=this.syncLimit>0&&e.size<=this.syncLimit;if(n.sync=i,i)return;let s=(async()=>{await this.ensureDir(this.parentPath(t)),await this.acquireSlot();let a=tt.O_WRONLY|tt.O_CREAT|tt.O_EXCL|In;try{try{if(n.handle=Dn(await Fn(t,a,r)),this.openHandles++,!this.firstFileOpened)this.firstFileOpened=!0,this.onFirstFileOpen?.()}catch(o){let c=o.code;if(c==="EEXIST"||c==="ELOOP"){let l=await Tt(t).catch(()=>{return});if(l?.isDirectory()&&!l.isSymbolicLink())throw new Z(`Cannot replace directory with file: ${t}`);if(l){if(await Rt(t),this.invalidateDirectoryState(t),n.handle=Dn(await Fn(t,a,r)),this.openHandles++,!this.firstFileOpened)this.firstFileOpened=!0,this.onFirstFileOpen?.()}else if(n.handle=Dn(await Fn(t,a,r)),this.openHandles++,!this.firstFileOpened)this.firstFileOpened=!0,this.onFirstFileOpen?.()}else throw o}if((r&3584)!==0)n.needsChmod=!0}catch(o){throw this.fail(o),this.releaseSlot(),this.pendingFileDone(),o}})();n.ready=s,s.catch(()=>{})}async flushJob(e){if(e.chunks.length===0)return;if(await e.ready,!e.handle)throw new Z(`Failed to open ${e.target}`);let t=e.chunks;e.chunks=[];let r=e.buffered;e.buffered=0;try{if(t.length===1){let n=t[0];await e.handle.write(n,0,n.byteLength,null)}else{let n=e.handle;if(typeof n.writev==="function")await n.writev(t);else for(let i of t)await e.handle.write(i,0,i.byteLength,null)}}finally{this.notifyWrite(r)}}writeData(e){let t=this.currentFile;if(!t)throw new Z("Tar data appeared without a file header");if(t.skip){t.written+=e.byteLength;return}if(t.sync){t.chunks.push(e),t.buffered+=e.byteLength,t.written+=e.byteLength;return}return this.writeDataAsync(t,e)}async writeDataAsync(e,t){if(e.chunks.push(t),e.buffered+=t.byteLength,e.written+=t.byteLength,this.bufferedBytes+=t.byteLength,this.bufferedBytes>this.stats.maxBufferedBytes)this.stats.maxBufferedBytes=this.bufferedBytes;if(e.buffered>=4194304)e.flushing=e.flushing.then(()=>this.flushJob(e)),await e.flushing;if(this.bufferedBytes>this.maxBuffered)await this.throttle()}endFileData(){let e=this.currentFile;if(!e)return;if(this.currentFile=void 0,e.skip){if(e.written!==e.size)this.fail(new Z(`Truncated data for ${e.target}: expected ${e.size}, got ${e.written}`));this.pendingFileDone();return}if(e.sync){if(e.written!==e.size){this.fail(new Z(`Truncated data for ${e.target}: expected ${e.size}, got ${e.written}`)),this.pendingFileDone();return}if(this.writePool?.available){e.done=!0;try{return this.ensureParentSync(e.target),this.writePool.enqueue({path:e.target,chunks:e.chunks,size:e.size,mode:e.mode,mtime:e.mtime},this.workerDone)?.catch(this.workerDone)}catch(r){this.fail(r),this.pendingFileDone()}return}try{this.finishSyncFile(e)}catch(r){this.fail(r)}finally{this.pendingFileDone()}return}let t=(async()=>{await e.ready;try{if(await e.flushing,await this.flushJob(e),e.written!==e.size)throw new Z(`Truncated data for ${e.target}: expected ${e.size}, got ${e.written}`);if(e.handle){if(e.needsChmod)await e.handle.chmod(e.mode);let r=e.mtime<0?new Date(e.mtime*1e3):e.mtime;await e.handle.utimes(r,r)}}finally{if(e.handle){let r=e.handle;e.handle=void 0,await r.close().catch(()=>{return}),this.openHandles--}}})().catch((r)=>{this.fail(r)}).finally(()=>{this.releaseSlot(),this.pendingFileDone()})}workerDone=(e)=>{if(e)this.fail(e);this.pendingFileDone()};finishSyncFile(e){if(e.done)return;if(e.done=!0,e.written!==e.size)throw new Z(`Truncated data for ${e.target}: expected ${e.size}, got ${e.written}`);this.ensureParentSync(e.target);let t=tt.O_WRONLY|tt.O_CREAT|tt.O_EXCL|In,r,n=!1;try{try{r=qr(e.target,t,e.mode)}catch(i){let s=i.code;if(s!=="EEXIST"&&s!=="ELOOP")throw i;let a=(()=>{try{return Gr(e.target)}catch{return}})();if(a?.isDirectory()&&!a.isSymbolicLink())throw new Z(`Cannot replace directory with file: ${e.target}`);if(a)Zo(e.target),this.invalidateDirectoryState(e.target),r=qr(e.target,t,e.mode);else r=qr(e.target,t,e.mode)}if(!this.firstFileOpened)this.firstFileOpened=!0,this.onFirstFileOpen?.();if((e.mode&3584)!==0)n=!0;try{if(e.chunks.length===1)ks(r,e.chunks[0]);else if(e.chunks.length>1)try{ec(r,e.chunks)}catch(s){let a=s.code;if(a!=="ENOSYS"&&a!=="EINVAL"&&a!=="ENOTSUP")throw s;for(let o of e.chunks)ks(r,o)}if(n)ys(r,e.mode);let i=e.mtime<0?new Date(e.mtime*1e3):e.mtime;ws(r,i,i)}finally{gs(r)}}catch(i){throw i}}inlineHost(){if(this.inlineHostCache===void 0)this.inlineHostCache=process.platform==="linux"&&process.arch==="x64"&&typeof Bun<"u"&&/intel/i.test(oc()[0]?.model??"");return this.inlineHostCache}inlineEligible(){if(!this.fastTar||this.inlineFiles>=Ss)return!1;let e=this.archiveBytes;if(e===void 0||e<=0||e>lc)return!1;if(!this.writeWorkersAuto||this.syncLimit<=0)return!1;return this.inlineHost()}inlineNativeReady(){if(!this.inlineNativeChecked)this.inlineNativeChecked=!0,this.inlineNative=hs();return this.inlineNative!==void 0}inlineEntry(e){return!this.skipIdentical&&!this.onEntry&&e<=Yr&&this.inlineEligible()&&this.inlineNativeReady()}enqueueInline(e){if(this.inlineBytes>0&&this.inlineBytes+e.size>Yr)this.flushInline();if(this.inlineJobs.push(e),this.inlineBytes+=e.size,this.inlineFiles++,this.inlineBytes>=Yr||this.inlineJobs.length>=dc||this.inlineFiles>=Ss)this.flushInline()}finishInlineJob(e,t){this.finishSyncFile({target:e.path,mode:e.mode,mtime:e.mtime,size:e.size,chunks:[t],buffered:t.byteLength,written:e.size,needsChmod:!1,done:!1,sync:!0,ready:Vr,flushing:Vr})}flushInline(){let e=this.inlineJobs;if(e.length===0)return;this.inlineJobs=[],this.inlineBytes=0;let t;try{t=ms(this.inlineNative,e)}catch(n){for(let i=0;i<e.length;i++)this.fail(n),this.pendingFileDone();return}if(t.status!==void 0&&t.status<0){let n=Error(`Invalid write batch layout (${t.status})`);for(let i=0;i<e.length;i++)this.fail(n),this.pendingFileDone();return}let r=t.dataOffset;for(let n=0;n<e.length;n++){let i=e[n],s=t.buffer.subarray(r,r+i.size);r+=i.size;let a=t.status===void 0?1:t.results[n];if(a===0){this.stats.inlineNativeFiles++,this.pendingFileDone();continue}if(a<0){this.fail(Error(`Cannot write ${i.path} (errno ${-a})`)),this.pendingFileDone();continue}try{this.finishInlineJob(i,s)}catch(o){this.fail(o)}this.pendingFileDone()}}async handleDirectory(e,t){if(this.syncLimit>0)this.ensureDirSync(t);else await this.ensureDir(t);if(this.stats.directories++,!this.deferDirectoryMetadata)this.dirMeta.set(t,{mode:e.mode,mtime:e.mtime})}async handleSymlink(e,t){if(await this.ensureDir(this.parentPath(t)),await this.drainPendingFiles(),this.isBoundaryOrAncestor(t))throw new Z(`Cannot replace a trusted path boundary with symlink: ${t}`);try{let r=await Tt(t);if(r.isDirectory()&&!r.isSymbolicLink())throw new Z(`Cannot replace directory with symlink: ${t}`);await Rt(t),this.invalidateDirectoryState(t)}catch(r){if(r.code!=="ENOENT")throw r}await sc(e.linkname,t);try{await nc(t,e.mtime,e.mtime)}catch(r){let n=r.code;if(n!=="ENOSYS"&&n!=="EPERM"&&n!=="ENOTSUP")throw r}this.invalidateDirectoryState(t),this.symlinkParents.add(t),this.stats.symlinks++}async handleHardlink(e,t){let r=this.resolveEntryTarget(e.linkname);await this.ensureDir(this.parentPath(t)),this.pendingHardlinks.push({target:t,linkTarget:r}),this.stats.hardlinks++}async handleEntry(e){if(this.stats.entries++,this.onEntry?.(e),!this.fastTar&&e.sparse)throw new Z(`Sparse tar entries are not supported: ${e.name}`);if(e.type==="pax"||e.type==="globalPax"||e.type==="longname"||e.type==="longlink")return;let t;try{t=this.resolveEntryTarget(e.name)}catch(r){throw r}switch(e.type){case"dir":await this.handleDirectory(e,t);return;case"symlink":await this.handleSymlink(e,t);return;case"hardlink":await this.handleHardlink(e,t);return;case"fifo":case"char":case"block":this.stats.skipped++,this.onWarning?.(`Skipping special file in cache archive: ${e.name}`);return;case"file":this.startFile(e,t),this.stats.files++;return}}beginMeta(e){if(e.size>cc)throw new Z(`Tar metadata entry is too large (${e.size} bytes)`);if(this.meta={entry:e,remaining:e.size,padding:(V-e.size%V)%V,chunks:[],collected:0},this.state=e.size===0?"header":"meta",e.size===0)this.applyMeta()}applyMeta(){let e=this.meta;if(!e)return;this.meta=void 0;let t=Buffer.concat(e.chunks,e.collected);switch(e.entry.type){case"globalPax":{for(let[r,n]of Tn(t))this.globalPax.set(r,n);break}case"pax":{let r=new Map(this.globalPax);for(let[n,i]of Tn(t))r.set(n,i);this.pendingPax=r;break}case"longname":this.pendingLongName=t.toString("utf8").replace(/\0.*$/s,"");break;case"longlink":this.pendingLongLink=t.toString("utf8").replace(/\0.*$/s,"");break}}consumeMeta(e){let t=this.meta,r=Math.min(t.remaining,e.byteLength);if(r>0)t.chunks.push(Buffer.from(e.subarray(0,r))),t.collected+=r,t.remaining-=r;if(t.remaining===0)this.applyMeta(),this.remainingPadding=(V-t.collected%V)%V,this.state=this.remainingPadding>0?"padding":"header"}beginEntryFromHeader(e,t){let n=as(e,this.parsedBytes-V,!this.fastTar).entry;if(this.fastTar){if(n.type==="globalPax"||n.type==="longname"||n.type==="longlink")throw new Z(`Fast archive contains unsupported metadata entry: ${n.type}`)}if(n.type==="pax"||n.type==="globalPax"||n.type==="longname"||n.type==="longlink"){this.beginMeta(n);return}if(this.pendingLongName!==void 0)n.name=this.pendingLongName;if(this.pendingLongLink!==void 0)n.linkname=this.pendingLongLink;if(this.pendingPax)n=os(n,this.pendingPax);if(this.pendingLongName=void 0,this.pendingLongLink=void 0,this.pendingPax=void 0,!this.fastTar&&n.type==="file"&&n.sparse)throw new Z(`Sparse tar entries are not supported: ${n.name}`);if(this.remainingData=n.size,this.fileWritten=0,this.remainingPadding=(V-n.size%V)%V,n.type==="file"){this.startFile(n,this.resolveEntryTarget(n.name));let i=t-n.size-this.remainingPadding;if(!this.inlineEntry(n.size)&&!this.writePool&&this.writeWorkers>0&&this.currentFile?.sync&&(this.fastTar||++this.smallFiles>Es||i>Es*1024))this.writePool=new On(this.workerCount(),this.wide?{wide:!0}:void 0);if(this.stats.entries++,this.onEntry?.(n),this.stats.files++,this.state=n.size>0?"data":"padding",n.size===0)return this.endFileData()}else return this.state="padding",this.handleEntry(n)}async write(e){if(this.firstError)throw this.firstError;if(this.state==="done")return;this.signal?.throwIfAborted();try{let t=Buffer.isBuffer(e)?e:Buffer.from(e.buffer,e.byteOffset,e.byteLength),r=0;if(this.remainder.length>0){let n=V-this.remainder.length;if(t.length<n){this.remainder=Buffer.concat([this.remainder,t]);return}let i=Buffer.concat([this.remainder,t.subarray(0,n)]);if(this.remainder=Buffer.alloc(0),r=n,this.parsedBytes+=V,Ln(i)){this.state="done";return}if(this.inlineJobs.length>0)this.flushInline();let s=this.beginEntryFromHeader(i,t.length-r);if(s)await s}while(r<t.length){if(this.firstError)throw this.firstError;switch(this.state){case"header":{if(t.length-r<V){this.remainder=Buffer.from(t.subarray(r)),r=t.length;break}let i=!this.onEntry&&this.inlineEligible()&&this.inlineNativeReady();if(this.fastTar&&!this.onEntry&&!this.pendingPax&&!this.skipIdentical&&(i||this.writePool?.available)&&t[r+156]===48&&!t[r+345]){let o=Ve(t,r+124,12),c=r+V+Math.ceil(o/V)*V,l=i&&o<=Yr;if(o>=0&&o<=this.syncLimit&&c<=t.length&&(l||this.writePool?.available)){let d=t.indexOf(0,r),u=t.toString("utf8",r,d<0?r+100:Math.min(r+100,d)),m=this.resolveEntryTarget(u);this.ensureParentSync(m);let b=Ve(t,r+100,8)&4095||420,y=Ve(t,r+136,12),k=t.subarray(r+V,r+V+o);if(this.stats.entries++,this.stats.files++,this.stats.fileBytes+=o,this.parsedBytes+=V,this.pendingFiles++,r=c,l){this.enqueueInline({path:m,chunks:[k],size:o,mode:b&~this.umask,mtime:y});break}let g=this.writePool.enqueue({path:m,chunks:[k],size:o,mode:b&~this.umask,mtime:y},this.workerDone);if(g)await g.catch(this.workerDone);break}}let s=t.subarray(r,r+V);if(r+=V,this.parsedBytes+=V,Ln(s)){this.state="done";break}if(this.inlineJobs.length>0)this.flushInline();let a=this.beginEntryFromHeader(s,t.length-r);if(a)await a;break}case"meta":{let n=this.meta.remaining;this.consumeMeta(t.subarray(r));let i=n-(this.meta?.remaining??0);if(r+=i,i===0&&this.state==="meta")r=t.length;break}case"data":{let n=t.length-r,i=Math.min(n,this.remainingData);if(i>0){if(this.currentFile){let s=this.writeData(t.subarray(r,r+i));if(s)await s;this.stats.fileBytes+=i}this.remainingData-=i,this.fileWritten+=i,r+=i}if(this.bufferedBytes>this.maxBuffered)await this.throttle();if(this.remainingData===0){if(this.state=this.remainingPadding>0?"padding":"header",this.state==="header"){let s=this.endFileData();if(s)await s}}break}case"padding":{let n=Math.min(t.length-r,this.remainingPadding);if(r+=n,this.remainingPadding-=n,this.remainingPadding===0){if(this.state="header",this.currentFile){let i=this.endFileData();if(i)await i}}break}case"done":r=t.length;break}}if(this.remainder.length>0);}catch(t){throw await this.closeCurrentAndWait().catch(()=>{return}),t}}async closeCurrentAndWait(){if(this.flushInline(),this.currentFile)await this.endFileData();while(this.pendingFiles>0)await new Promise((e)=>this.drainWaiters.push(e));await this.writePool?.close()}async finish(){let e=this.remainder.length>0&&this.state!=="done",t=this.state==="data"&&this.remainingData>0,r=this.state==="padding"&&this.remainingPadding>0,n=this.state==="meta"&&this.meta&&this.meta.remaining>0;if(e||t||r||n){if(await this.closeCurrentAndWait(),e)throw new Z(`Truncated tar header (${this.remainder.length} trailing bytes)`);if(t)throw new Z(`Truncated tar data (${this.remainingData} bytes missing)`);if(r)throw new Z(`Truncated tar padding (${this.remainingPadding} bytes missing)`);throw new Z(`Truncated tar metadata (${this.meta?.remaining??0} bytes missing)`)}let i=performance.now();await this.closeCurrentAndWait(),this.finishWriterWaitMs=performance.now()-i;let s=performance.now();await this.resolveHardlinks(),this.finishHardlinkMs=performance.now()-s;let a=performance.now();if(this.applyDirectoryMetadata(),this.finishDirMetaMs=performance.now()-a,Re())f("identicalSkipped",this.stats.identicalSkipped),f("skipIdentical",this.skipIdentical),f("cloneHardlinks",this.cloneHardlinks),f("fastParent",this.fastParent),f("finishWriterWaitMs",this.finishWriterWaitMs),f("finishHardlinkMs",this.finishHardlinkMs),f("finishDirMetaMs",this.finishDirMetaMs),f("hardlinkSourceMs",this.hardlinkSourceMs),f("hardlinkSafetyMs",this.hardlinkSafetyMs),f("hardlinkTargetPrepMs",this.hardlinkTargetPrepMs),f("hardlinkLinkMs",this.hardlinkLinkMs),f("hardlinkCount",this.pendingHardlinks.length),f("hardlinkConcurrency",this.hardlinkConcurrency);if(this.firstError)throw this.firstError;return this.stats}async checkHardlinkSource(e){let t=performance.now();for(let a of[...this.blockedSymlinks,...this.symlinkParents])if(De(e,a))throw new Z(`Hardlink target is below an archive symlink: ${e}`);let r;try{r=await Pn(e)}catch(a){if(a.code==="ENOENT")return this.hardlinkSafetyMs+=performance.now()-t,{status:"missing"};throw a}if(!(await this.canonicalRoots()).some((a)=>De(r,a)))throw new Z(`Hardlink target escapes allowed roots: ${e}`);this.hardlinkSafetyMs+=performance.now()-t;let i=performance.now(),s;try{s=await Tt(e,{bigint:!0})}catch(a){if(a.code==="ENOENT")return this.hardlinkSourceMs+=performance.now()-i,{status:"missing"};throw a}if(s.isSymbolicLink()||!s.isFile())throw new Z(`Hardlink source is not a regular file: ${e}`);return this.hardlinkSourceMs+=performance.now()-i,{status:"ok",dev:s.dev,ino:s.ino,size:s.size}}hardlinkPathsConflict(e,t){return e===t||De(e,t)||De(t,e)}hardlinksConflict(e,t){return this.hardlinkPathsConflict(e.target,t.target)||this.hardlinkPathsConflict(e.target,t.linkTarget)||this.hardlinkPathsConflict(t.target,e.linkTarget)}async resolveOneHardlink(e){try{let t=await this.checkHardlinkSource(e.linkTarget);if(t.status==="missing")return{status:"missing"};let r=performance.now();await this.ensureDir(this.parentPath(e.target));try{let s=await Tt(e.target);if(s.isDirectory()&&!s.isSymbolicLink())throw new Z(`Cannot replace directory with hardlink: ${e.target}`);await Rt(e.target),this.invalidateDirectoryState(e.target)}catch(s){if(s.code!=="ENOENT")throw s}this.hardlinkTargetPrepMs+=performance.now()-r;let n=performance.now();if(this.cloneHardlinks){await tc(e.linkTarget,e.target,tt.COPYFILE_FICLONE??2);let s;try{s=await Tt(e.target,{bigint:!0})}catch(a){throw await Rt(e.target).catch(()=>{return}),a}if(s.isSymbolicLink()||!s.isFile()||s.size!==t.size)throw await Rt(e.target).catch(()=>{return}),new Z(`Clone source changed while copying: ${e.linkTarget}`);return this.hardlinkLinkMs+=performance.now()-n,{status:"linked"}}await rc(e.linkTarget,e.target);let i;try{i=await Tt(e.target,{bigint:!0})}catch(s){throw await Rt(e.target).catch(()=>{return}),s}if(i.isSymbolicLink()||!i.isFile()||i.dev!==t.dev||i.ino!==t.ino)throw await Rt(e.target).catch(()=>{return}),new Z(`Hardlink source changed while linking: ${e.linkTarget}`);return this.hardlinkLinkMs+=performance.now()-n,{status:"linked"}}catch(t){if(t.code==="ENOENT")return{status:"missing"};return{status:"error",error:t}}}async resolveHardlinks(){let e=this.pendingHardlinks,t=!0;while(e.length>0&&t){t=!1;let r=Array(e.length),n=[],i=0,s=-1,a,o=(l,d)=>{let u={index:l,item:d,promise:Promise.resolve()};u.promise=this.resolveOneHardlink(d).then((m)=>{if(r[l]=m,m.status==="error"){if(s<0||l<s)s=l,a=m.error}let b=n.indexOf(u);if(b>=0)n.splice(b,1)}),n.push(u)};try{while(i<e.length||n.length>0){while(i<e.length&&n.length<this.hardlinkConcurrency&&s<0){let l=e[i];if(n.some((d)=>this.hardlinksConflict(d.item,l)))break;o(i,l),i++}if(n.length===0)break;await Promise.race(n.map((l)=>l.promise))}}finally{if(n.length>0)await Promise.all(n.map((l)=>l.promise))}if(a)throw a;let c=[];for(let l=0;l<e.length;l++){let d=r[l];if(!d||d.status==="missing")c.push(e[l]);else if(d.status==="linked")t=!0}e=c}if(e.length>0){if(this.onDeferredHardlink){for(let r of e)this.onDeferredHardlink(r.target,r.linkTarget);return}throw new Z(`Unresolved hardlink targets: ${e.map((r)=>r.target).join(", ")}`)}}applyDirectoryMetadata(){let e=[...this.dirMeta].sort((t,r)=>r[0].length-t[0].length);for(let[t,r]of e)try{let n=(r.mode||493)&~this.umask,i=new Date(r.mtime*1e3),s=Gr(t);if(s.isSymbolicLink())continue;if(ne.sep!=="/"||!s.isDirectory()){if(ne.sep!=="/"){jo(t,n),Qo(t,i,i);continue}throw new Z(`Expected a directory at ${t}`)}let a=qr(t,tt.O_RDONLY|(tt.O_DIRECTORY??0)|In);try{ys(a,n),ws(a,i,i)}finally{gs(a)}}catch(n){if(n.code!=="ENOENT")throw n}}}Xe();import{constants as Wn}from"node:fs";import{readdir as yc,realpath as wc,stat as As}from"node:fs/promises";import*as Hn from"node:os";import*as ue from"node:path";var bc=/[*?[]/;function Yt(){let e=process.env.GITHUB_WORKSPACE;return e?ue.resolve(e):process.cwd()}function kc(e){if(e==="~")return Hn.homedir();if(e.startsWith("~/")||e.startsWith("~\\"))return ue.join(Hn.homedir(),e.slice(2));return e}function Cs(e){let t=e.trim();if(!t)return t;t=kc(t);let r=t.split(/[\\/]+/);for(let n=0;n<r.length;n++){if(r[n]==="..")throw new He(`Invalid pattern '${e}'. Relative pathing '.' and '..' is not allowed.`);if(r[n]==="."&&n!==0)throw new He(`Invalid pattern '${e}'. Relative pathing '.' and '..' is not allowed.`)}return t}function _s(e){let t=e.trim(),r=!1;while(t.startsWith("!"))r=!r,t=t.slice(1).trim();return{negate:r,value:t}}function xs(e,t){return ue.isAbsolute(e)?ue.normalize(e):ue.resolve(t,e)}function Ms(e){return bc.test(e)}function vc(e,t){let r=xs(Cs(e),t),n=ue.parse(r),s=r.slice(n.root.length).split(ue.sep).filter(Boolean),a=[];for(let o of s){if(Ms(o))break;a.push(o)}return a.length>0?ue.join(n.root,...a):n.root}function $n(e,t=Yt()){let r=new Set([ue.resolve(t)]);for(let n of e){let{negate:i,value:s}=_s(n);if(i||!s||s.startsWith("#"))continue;try{r.add(ue.resolve(vc(s,t)))}catch{}}return[...r]}function Ec(e){let t=e.replace(/\\/g,"/"),r="";for(let n=0;n<t.length;n++){let i=t[n];if(i==="*")if(t[n+1]==="*")if(n++,t[n+1]==="/")n++,r+="(?:.*/)?";else r+=".*";else r+="[^/]*";else if(i==="?")r+="[^/]";else if(i==="["){let s=n+1;if(t[s]==="!"||t[s]==="^")s++;if(t[s]==="]")s++;while(s<t.length&&t[s]!=="]")s++;if(s>=t.length)r+="\\[";else{let a=t.slice(n+1,s);if(a.startsWith("!"))a=`^${a.slice(1)}`;r+=`[${a}]`,n=s}}else if("\\^$+.|(){}".includes(i))r+=`\\${i}`;else r+=i}return new RegExp(`^${r}$`)}function Ls(e,t){let r=e.replace(/\\/g,"/"),n=t.replace(/\\/g,"/"),i=globalThis.Bun;if(i?.Glob)try{return new i.Glob(r).match(n)}catch{}return Ec(r).test(n)}async function Sc(e,t){let r=globalThis.Bun;if(!r?.Glob)return Ac(e,t);let n=[],i=new r.Glob(e);for await(let s of i.scan({cwd:t,dot:!0,onlyFiles:!1,followSymlinks:!1,absolute:!1}))n.push(s);return n}async function Ts(e,t,r,n,i){i?.throwIfAborted();let s;try{s=await wc(e)}catch{s=e}if(n.has(s))return;n.add(s);let a;try{a=await yc(e,{withFileTypes:!0})}catch{return}for(let o of a){let c=ue.join(e,o.name),l=ue.relative(e,c).split(ue.sep).join("/");if(Ls(t,l))r.push(c);if(o.isDirectory())await Ts(c,t,r,n,i)}}async function Ac(e,t){let r=[];return await Ts(t,e.split(ue.sep).join("/"),r,new Set),r}async function zn(e){try{return await As(e),!0}catch{return!1}}async function Rs(e,t=Yt(),r){let n=[],i=[];for(let c of e){if(!c)continue;let l=c.trim();if(!l||l.startsWith("#"))continue;let{negate:d,value:u}=_s(l);if(!u)continue;let m=Cs(u),b=xs(m,t);if(d)i.push(b);else n.push(b)}let s=new Set;for(let c of n){r?.throwIfAborted();let l=ue.parse(c),u=c.slice(l.root.length).split(ue.sep).filter(Boolean),m=0;for(let h of u){if(Ms(h))break;m++}let b=m>0?ue.join(l.root,...u.slice(0,m)):l.root;if(m===u.length){if(await zn(b))s.add(b);continue}let y=u.slice(m).join("/")||"**",k;try{k=await As(b)}catch{continue}if(!k.isDirectory())continue;let g=await Sc(y,b);for(let h of g){let v=ue.resolve(b,h);if(await zn(v))s.add(v)}if(/(^|\/)\*\*$/.test(y)&&await zn(b))s.add(b)}let a=[];for(let c of[...s].sort()){let l=!1;for(let d of i)if(Ls(d,c)){l=!0;break}if(!l)a.push(c)}let o=a.map((c)=>{let l=ue.relative(t,c);return l===""?".":l.split(ue.sep).join("/")});return{roots:a,names:o,workspace:t}}var of=Wn.S_IXUSR|Wn.S_IXGRP|Wn.S_IXOTH;qe();Ne();Mt();yr();rn();import{createReadStream as ta,createWriteStream as Sd,mkdtempSync as Ad,rmSync as ra,statSync as nn}from"node:fs";import{pipeline as Cd}from"node:stream/promises";import{spawn as _d}from"node:child_process";import*as Nt from"node:path";import{tmpdir as xd}from"node:os";function Md(){return{entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0}}function Ld(e){let t=Buffer.allocUnsafe(8+e.byteLength);return t.writeUInt32LE(407710288,0),t.writeUInt32LE(e.byteLength,4),Buffer.from(e).copy(t,8),t}function rt(e){return Ld(Buffer.from(JSON.stringify(e),"utf8"))}var sn=new Uint8Array([81,42,77,24,0,0,0,0]);function ii(e){return e.byteLength>=4&&e[0]===80&&e[1]===42&&e[2]===77&&e[3]===24}function ia(e){return ii(e)||e.byteLength>=4&&e[0]===81&&e[1]===42&&e[2]===77&&e[3]===24}async function na(e,t){async function*r(){yield*e}let n=[];for await(let i of xt(r(),t))n.push(Buffer.from(i));return Buffer.concat(n)}function Td(e,t){let r=jt(t.root,e.workspace);return{name:r.endsWith("/")?r:`${r}/`,mode:t.rootStat.mode&4095,uid:t.rootStat.uid,gid:t.rootStat.gid,size:0,mtime:ot(t.rootStat),type:"dir",linkname:"",uname:"",gname:"",devmajor:0,devminor:0}}function Rd(e){let t=gt(e,{paxPrefix:Nt.basename(e.name)||"entry"});return[...t.preamble,t.header]}function sa(e,t,r){if(t==="gzip")return;let n=r===void 0?Ar(e):r;if(!n)return;return Nd(e,n)}async function*Nd(e,t){let r=Td(e,t),n=Ad(Nt.join(xd(),"fast-cache-frame-")),i=process.env.FAST_CACHE_FRAGMENT_SCRIPT||"",s=i?[i,"--write-fragment"]:["--write-fragment"],a=t.groups.map((L,U)=>({index:U,group:L,output:Nt.join(n,`${U}.zst`),sidecar:Nt.join(n,`${U}.json`),stderr:[],settledBytes:0,readBytes:0,removed:!1,started:!1})),o=Md(),c=[],l=0,d=0,u=0,m=4194304,b=0,y=0,k=0,g=0,h=0,v=0,A=0,E=0,S=0,M=[];function C(){if(!Re())return;let L=0;for(let U of a){if(U.removed)continue;try{L+=nn(U.output).size}catch{}}if(g++,L<=k)return;k=L;try{let U=process.memoryUsage();h=U.heapUsed,v=U.arrayBuffers,A=U.external,E=U.rss}catch{}}let j=Math.max(1,Math.min(a.length,parseInt(process.env.FAST_CACHE_FRAGMENT_CONCURRENCY??"0",10)||a.length)),x=0,J=0,G=0,W=!1;function H(){while(!W&&G<a.length&&x<j){let L=a[G++];if(L.started=!0,x++,x>J)J=x;let U=_d(process.execPath,[...s,L.output,e.workspace,...L.group],{env:{...process.env,FAST_CACHE_FRAGMENT_COMPRESSION:"zstd",FAST_CACHE_ZSTD_WORKERS:"0",FAST_CACHE_DEFERRED_HARDLINKS:L.sidecar},stdio:["ignore","ignore","pipe"]});L.child=U,U.stderr?.on("data",(K)=>L.stderr.push(K));let ce=new Promise((K,te)=>{U.on("error",te),U.on("exit",(N)=>K(N??1))});L.exited=ce,ce.then((K)=>{if(x--,K!==0)W=!0;else{try{L.settledBytes=nn(L.output).size}catch{L.settledBytes=0}if(b+=L.settledBytes,M.push(L.settledBytes),d+=L.settledBytes,d>u)u=d;C()}H()}).catch(()=>{x--,W=!0,H()})}}H();try{yield rt({t:"FCA",v:1});let U=await na(Rd(r),"zstd-without-long");yield rt({t:"f",k:"root",n:U.byteLength}),yield U;for(let N of a){H();let O=N.exited;if(!O)throw Error(`Save fragment ${N.index} was never started`);let F=await O;if(F!==0)throw Error(`Save fragment failed (${F}): ${Buffer.concat(N.stderr).toString("utf8").slice(-2e3)}`);let q=ri(N.sidecar);tn(o,q.stats),l+=(q.cpuUserMs??0)+(q.cpuSystemMs??0);for(let R of q.linkedPaths)c.push(R);d-=N.settledBytes,N.settledBytes=0;let P=nn(N.output).size;yield rt({t:"f",k:"fragment",n:P}),C();let _=ta(N.output),D=0;for await(let R of _){if(y+=R.byteLength,N.readBytes+=R.byteLength,R.byteLength>S)S=R.byteLength;if(D+=R.byteLength,D>=m)D=0,C();yield R}N.removed=!0,ra(N.output,{force:!0}),C()}if(c.length){let N=ti(e,c,o),O=Nt.join(n,"linked.zst");await Cd(xt(N,"zstd-without-long"),Sd(O)),yield rt({t:"f",k:"links",n:nn(O).size}),yield*ta(O)}let K=await na([yt],"zstd-without-long");yield rt({t:"f",k:"tail",n:K.byteLength}),yield K,o.entries++,o.directories+=1,ye("archive.uncompressed",o.uncompressedBytes),e.onFileBytes?.(o.uncompressedBytes),yield rt({t:"end"}),f("parallelFragments",t.groups.length),f("frameEstimatedBytes",t.estimatedBytes),f("frameConcurrencyLimit",j),f("frameConcurrencyMax",J),f("deferredHardlinks",o.hardlinks),f("framedArchive",!0),f("frameWorkerCpuMs",l),f("frameOrderWaitMaxBytes",u),f("frameSpoolWrittenBytes",b),f("frameSpoolReadBytes",y),f("frameSpoolMaxBytes",k),f("frameSpoolSamples",g),f("frameSpoolMaxHeapUsedBytes",h),f("frameSpoolMaxArrayBuffersBytes",v),f("frameSpoolMaxExternalBytes",A),f("frameSpoolMaxRssBytes",E),f("frameSpoolMaxReadChunkBytes",S),f("frameSpoolFragmentBytes",M),e.onStats?.(o)}finally{for(let L of a)if(L.child&&L.child.exitCode===null)L.child.kill("SIGKILL");ra(n,{recursive:!0,force:!0})}}Ne();Mt();class an{buffer=Buffer.alloc(0);iterator;constructor(e,t){this.iterator=async function*(){if(e.byteLength>0)yield e;yield*t}()[Symbol.asyncIterator]()}async read(e){while(this.buffer.byteLength<e){let r=await this.iterator.next();if(r.done)throw Error(`Framed archive ended ${e-this.buffer.byteLength} bytes early`);this.buffer=Buffer.concat([this.buffer,Buffer.from(r.value)])}let t=this.buffer.subarray(0,e);return this.buffer=this.buffer.subarray(e),t}async*take(e){let t=e;while(t>0){if(this.buffer.byteLength===0){let n=await this.iterator.next();if(n.done)throw Error(`Framed archive ended ${t} bytes early`);this.buffer=Buffer.from(n.value)}let r=Math.min(t,this.buffer.byteLength);yield this.buffer.subarray(0,r),this.buffer=this.buffer.subarray(r),t-=r}}async readExact(e){let t=Buffer.allocUnsafe(e),r=0;while(r<e){if(this.buffer.byteLength===0){let i=await this.iterator.next();if(i.done)throw Error(`Framed archive ended ${e-r} bytes early`);this.buffer=Buffer.from(i.value)}let n=Math.min(e-r,this.buffer.byteLength);this.buffer.copy(t,r,0,n),this.buffer=this.buffer.subarray(n),r+=n}return t}async drain(){this.buffer=Buffer.alloc(0);while(!(await this.iterator.next()).done);}}async function si(e){let t=await e.read(8),r=t.readUInt32LE(0);if(r<407710288||r>407710303)throw Error(`Expected a skippable frame, got magic 0x${r.toString(16)}`);let n=t.readUInt32LE(4);if(n>16777216)throw Error(`Framed archive metadata is too large: ${n} bytes`);let i=await e.read(n);return JSON.parse(i.toString("utf8"))}async function Od(e,t){let r=Wr("zstd");if(!r)throw Error("Frame is not zstd compressed");let n=(async()=>{for await(let i of r)ye("decompressed",i.byteLength),await t.write(i)})();n.catch((i)=>r.destroy(i));try{for await(let i of e)if(!r.write(i))await Gt(r);r.end(),await n}catch(i){throw r.destroy(i),await n.catch(()=>{return}),i}}async function aa(e,t,r){let n=new an(e,t);while(!0){let i=await si(n);if(i.t==="f"){if(typeof i.n!=="number"||i.n<0)throw Error("Framed archive has an invalid frame length");await Od(n.take(i.n),r);continue}if(i.t==="FCA")continue;await n.drain();return}}import{Worker as Fd}from"node:worker_threads";var Pd=`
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
`;class ai{concurrency;workers=[];queue=[];nextId=1;closed=!1;constructor(e){this.concurrency=e;let t=Math.max(1,Math.floor(e));for(let r=0;r<t;r++){let n=new Fd(Pd,{eval:!0}),i={worker:n,busy:!1,dead:!1};n.on("message",(s)=>this.onMessage(i,s)),n.on("error",(s)=>this.failWorker(i,s)),n.on("exit",(s)=>{if(!this.closed)this.failWorker(i,Error(`frame decode worker exited ${s}`))}),this.workers.push(i)}}get available(){return this.workers.filter((e)=>!e.dead).length}decode(e,t=!1){if(this.closed)return Promise.reject(Error("frame decoder pool is closed"));return new Promise((r,n)=>{this.queue.push({id:this.nextId++,input:e,discard:t,resolve:r,reject:n}),this.dispatch()})}dispatch(){if(this.closed)return;for(let e of this.workers){if(e.dead||e.busy)continue;let t=this.queue.shift();if(!t)return;e.busy=!0,e.job=t;try{let r=t.input;if(!(r.byteOffset===0&&r.byteLength===r.buffer.byteLength&&!(r.buffer instanceof SharedArrayBuffer))){let i=new Uint8Array(r.byteLength);i.set(r),r=i}e.worker.postMessage({id:t.id,input:r,discard:t.discard},[r.buffer])}catch(r){e.busy=!1,e.job=void 0,t.reject(r)}}}onMessage(e,t){let r=e.job;if(e.busy=!1,e.job=void 0,!r||t.id!==r.id)return;if(t.error!==void 0)r.reject(Error(String(t.error)));else r.resolve({output:t.output??null,bytes:Number(t.bytes)||0});this.dispatch()}failWorker(e,t){if(e.dead)return;e.dead=!0,e.busy=!1;let r=e.job;if(e.job=void 0,r?.reject(t),this.available===0)while(this.queue.length)this.queue.shift().reject(t);else this.dispatch()}async close(){if(this.closed)return;this.closed=!0;let e=Error("frame decoder pool closed");while(this.queue.length)this.queue.shift().reject(e);await Promise.all(this.workers.map(async(t)=>{t.dead=!0,t.job?.reject(e),t.job=void 0,await t.worker.terminate()}))}}async function oa(e,t,r,n,i={}){let s=i.discard===!0;if(!s&&!r)throw Error("feedFramedStreamParallel needs a sink unless discard=true");let a=new an(e,t),o=Math.max(1,n.concurrency+1),c=[],l=!1,d=!1,u,m,b,y=0,k=()=>{let E=m;m=void 0,E?.()},g=()=>{let E=b;b=void 0,E?.()},h=(async()=>{try{for(;;){if(l)return;let E=await si(a);if(E.t==="f"){if(typeof E.n!=="number"||E.n<0)throw Error("Framed archive has an invalid frame length");let S=await a.readExact(E.n);while(!l&&c.length>=o)await new Promise((j)=>{b=j});if(l)return;let M=y++,C=n.decode(S,s);C.catch(()=>{return}),c.push({index:M,promise:C}),k();continue}if(E.t==="FCA")continue;await a.drain();return}}catch(E){u=E}finally{d=!0,k()}})(),v=0,A=0;try{for(;;){if(c.length>0){let E=c.shift();if(c.length<o)g();let S=await E.promise;if(v++,A+=S.bytes,!s&&S.output)await r.write(S.output);continue}if(d){if(u)throw u;break}await new Promise((E)=>{m=E})}}finally{l=!0,g(),k(),await h.catch(()=>{return}),await Promise.allSettled(c.map((E)=>E.promise))}return{frames:v,decompressedBytes:A}}qe();import{createHash as Bd}from"node:crypto";import{accessSync as Dd,constants as Id,statSync as Ud}from"node:fs";import*as ca from"node:path";function Wd(e){let t=globalThis.Bun?.CryptoHasher;if(t)try{return new t("sha256").update(e).digest("hex")}catch{}return Bd("sha256").update(e).digest("hex")}function Xt(e,t,r=!1,n=process.platform){let i=e.slice();if(t)i.push(t);if(n==="win32"&&!r)i.push("windows-only");return i.push(Yi),Wd(i.join("|"))}function zd(e){let t=process.env.PATH??"",r=process.platform==="win32"?";":":",n=process.platform==="win32"?(process.env.PATHEXT??".EXE;.CMD;.BAT;.COM").split(";"):[""];for(let i of t.split(r)){if(!i)continue;for(let s of n){let a=ca.join(i,`${e}${s}`);try{if(!Ud(a).isFile())continue;if(process.platform!=="win32")Dd(a,Id.X_OK);return a}catch{}}}return}function on(){let e=(process.env.FAST_CACHE_COMPRESSION??"").trim().toLowerCase();if(e==="gzip")return"gzip";if(e==="zstd"||e==="zstd-without-long")return"zstd-without-long";let t=globalThis.Bun?.which;if(typeof t==="function")try{if(t("zstd"))return"zstd-without-long";return"gzip"}catch{}return zd("zstd")?"zstd-without-long":"gzip"}qe();Xe();st();st();qe();Xe();Ne();Ne();import*as dn from"node:https";import*as fa from"node:tls";var Hd=[8,0,3,6,19,31,12,4,11,14,5,32,2,10,7,13,15,30,1,18,9,16,17],oi=Hd.map((e)=>`productionresultssa${e}.blob.core.windows.net`),da=0,$d=50,Gd=120,qd=3e3,Vd=3e4;function la(){let e=process.env.FAST_CACHE_PRECONNECT_COUNT,t=e===void 0?da:Number(e);if(!Number.isFinite(t))return oi.slice(0,da);return oi.slice(0,Math.max(0,Math.min(oi.length,Math.floor(t))))}function ha(){let e=Number(process.env.FAST_CACHE_PRECONNECT_WAIT_MS);return Number.isFinite(e)&&e>=0?e:Gd}var nt=!1,ci=0,Zt=0,Ze,wt,Qt,cn=[],Cr=0,ua=0;function Yd(){if(process.platform==="win32")return!0;if(process.env.FAST_CACHE_PRECONNECT==="0")return!0;for(let e of["HTTPS_PROXY","https_proxy","HTTP_PROXY","http_proxy","ALL_PROXY","all_proxy"])if(process.env[e])return!0;if(typeof Bun>"u"||typeof Bun.connect!=="function")return!0;return!1}function Kd(){let e=Number(process.env.FAST_CACHE_PRECONNECT_THRESHOLD_MS);return Number.isFinite(e)&&e>=0?e:$d}function Jd(e,t){let r=performance.now();return new Promise((n,i)=>{let s=!1,a=setTimeout(()=>{if(s)return;s=!0,i(Error("TCP probe timed out"))},3e3);a.unref?.();let o=Bun.connect;o({hostname:e,port:t,socket:{open(c){if(s)return;s=!0,clearTimeout(a);let l=performance.now()-r;try{if(typeof c.end==="function")c.end();else c.terminate?.()}catch{}n(l)},data(){},close(){},error(){}}}).catch((c)=>{if(s)return;s=!0,clearTimeout(a),i(c)})})}function _r(e){if(e.timer)clearTimeout(e.timer),e.timer=void 0;try{e.socket.destroy()}catch{}}function di(){if(Qt)clearTimeout(Qt),Qt=void 0;cn=[]}function jd(e,t,r){let n=fa.connect({host:e,port:443,servername:e,rejectUnauthorized:!0,ALPNProtocols:["http/1.1"]}),i={host:e,socket:n,ready:Promise.resolve()};i.ready=new Promise((s,a)=>{i.timer=setTimeout(()=>{if(i.readyMs!==void 0||i.error)return;i.error="preconnect timed out",_r(i),a(Error(i.error))},qd),i.timer.unref?.(),n.once("secureConnect",()=>{if(i.error)return;if(i.timer)clearTimeout(i.timer),i.timer=void 0;i.readyMs=performance.now()-r,s()}),n.once("error",(o)=>{if(i.error)return;if(i.timer)clearTimeout(i.timer),i.timer=void 0;i.error=String(o),a(o)})}),i.ready.catch(()=>{return}),n.on("error",()=>{return}),t.set(e,i),Cr++,f("uploadPreconnectLaunched",Cr)}function Xd(e){let t=new Map,r=performance.now();ua=e.length,Cr=0,cn=e.slice(),f("uploadPreconnectPlanned",ua),f("uploadPreconnectLaunched",0);let n=Number(process.env.FAST_CACHE_PRECONNECT_BATCH),i=Number.isFinite(n)&&n>=1?Math.floor(n):4,s=Number(process.env.FAST_CACHE_PRECONNECT_STAGGER_MS),a=Number.isFinite(s)&&s>=0?Math.floor(s):10,o=()=>{Qt=void 0;let c=cn.splice(0,i);for(let l of c)jd(l,t,r);if(cn.length>0)Qt=setTimeout(o,a),Qt.unref?.()};return o(),t}function ma(){if(nt||Yd())return;if(!process.env.ACTIONS_CACHE_SERVICE_V2)return;if(la().length===0)return;let e=process.env.ACTIONS_RESULTS_URL;if(!e)return;let t;try{t=new URL(e)}catch{return}if(t.protocol!=="https:"||t.port)return;nt=!0,ci=performance.now();let r=++Zt,n=Kd(),i=!1,s=!1,a=()=>{if(i)return;i=!0;let d=la();if(f("uploadPreconnectCandidateDelayMs",Math.round((performance.now()-ci)*10)/10),d.length===0){f("uploadPreconnectCandidates",0),f("uploadPreconnectPlanned",0),nt=!1;return}Ze=Xd(d),f("uploadPreconnectCandidates",Ze.size)},o=!1,c=()=>{if(r!==Zt||!nt||s)return;if(!o){o=!0,setTimeout(c,0).unref?.();return}a()},l=setTimeout(c,n);l.unref?.(),Jd(t.hostname,443).then((d)=>{if(s=!0,clearTimeout(l),r!==Zt||!nt)return;if(f("uploadPreconnectProbeMs",Math.round(d*10)/10),d>n)a();else{if(Ze){di();for(let u of Ze.values())_r(u);Ze=void 0}nt=!1}},()=>{if(s=!0,clearTimeout(l),r!==Zt)return;if(!Ze)nt=!1})}function pa(e){if(wt)wt.release();di();let t=Ze;if(Ze=void 0,Zt++,!t){nt=!1;return}let r=e.toLowerCase(),n=t.get(r);f("uploadPreconnectHost",r),f("uploadPreconnectCandidates",Cr),f("uploadPreconnectLaunchedAtClaim",Cr),f("uploadPreconnectClaimed",n!==void 0),f("uploadPreconnectClaimMs",Math.round((performance.now()-ci)*10)/10),f("uploadPreconnectReadyMs",n?.readyMs===void 0?null:Math.round(n.readyMs*10)/10);for(let a of t.values())if(a!==n)_r(a);if(nt=!1,!n)return;let i=!1,s={host:r,socket:n.socket,ready:n.ready,isReady:()=>n.readyMs!==void 0&&!n.error,isUsable:()=>!n.error&&!n.socket.destroyed,release:()=>{if(i)return;if(i=!0,_r(n),wt===s)wt=void 0}};return wt=s,s}function ga(){if(Zt++,nt=!1,di(),Ze){for(let e of Ze.values())_r(e);Ze=void 0}if(wt)wt.release(),wt=void 0}class ya extends dn.Agent{socket;constructor(e){super({keepAlive:!1,maxSockets:1}),this.socket=e}createConnection(e,t){let r=this.socket;if(this.socket=void 0,r)return r;return super.createConnection(e,t)}}function wa(e,t,r,n,i){let s=new URL(e);if(s.protocol!=="https:")return Promise.reject(Error("preconnected upload requires https"));let a=Number(process.env.FAST_CACHE_SOCKET_TIMEOUT_MS),o=Number.isFinite(a)&&a>0?a:Vd,c=new ya(n.socket),l=Buffer.isBuffer(t)?t:Buffer.from(t.buffer,t.byteOffset,t.byteLength);return new Promise((d,u)=>{let m=!1,b=(g,h)=>{if(m)return;if(m=!0,i?.removeEventListener("abort",k),g)u(g);else d(h)},y=dn.request({protocol:"https:",hostname:s.hostname,port:s.port||443,path:`${s.pathname}${s.search}`,method:"PUT",agent:c,signal:i,headers:{...r,"Content-Length":String(l.byteLength)}},(g)=>{let h=[],v=0;g.on("data",(A)=>{if(v>=65536)return;let E=Buffer.from(A),S=Math.min(E.byteLength,65536-v);h.push(E.subarray(0,S)),v+=S}),g.on("error",(A)=>b(A)),g.on("aborted",()=>b(Error("upload response aborted"))),g.on("end",()=>{if(g.complete===!1){b(Error("upload response incomplete"));return}b(null,{status:g.statusCode??0,statusText:g.statusMessage??"",body:Buffer.concat(h).toString("utf8")})})});function k(){y.destroy(Error("upload aborted"))}if(i?.aborted)k();else i?.addEventListener("abort",k,{once:!0});y.setTimeout(o,()=>{y.destroy(Error("upload timed out"))}),y.on("error",(g)=>b(g)),y.end(l)}).finally(()=>{c.destroy(),n.release()})}function tr(e){return new Promise((t)=>setTimeout(t,e))}function va(e){if(process.platform==="win32"||process.env.FAST_CACHE_PRECONNECT==="0")return;let t=globalThis.fetch;if(!t||typeof t.preconnect!=="function")return;try{let r=t.preconnect(e);if(r&&typeof r.catch==="function")r.catch(()=>{return})}catch{}}function er(e){return e===429||e===502||e===503||e===504||e>=500}var Ye={requests:0,retries:0,status429:0,status503:0};function li(e,t){if(Ye.requests++,e===429)Ye.status429++;if(e===503)Ye.status503++;if(t)Ye.retries++}function Ea(e,t){return`${e.endsWith("/")?e:`${e}/`}${t}`}async function rr(e,t,r={}){let n=r.attempts??ji,i=r.delayMs??Xi,s;for(let a=1;a<=n;a++){let o=new Headers(t.headers);if(o.set("User-Agent",$t),r.token)o.set("Authorization",`Bearer ${r.token}`);for(let[c,l]of Object.entries(r.headers??{}))o.set(c,l);try{let c=await fetch(e,{...t,headers:o,signal:r.signal});li(c.status,!c.ok&&a<n&&er(c.status));let l=await c.text(),d;try{d=l?JSON.parse(l):{}}catch{d={}}if(c.ok)return{status:c.status,headers:c.headers,body:d,text:l};let u=d.message??d.msg??l??`Cache service responded with ${c.status}`;if(a<n&&er(c.status)){Ee(`HTTP ${c.status} from ${e}; retrying in ${i} ms`),await tr(i),s=new fe(u,c.status);continue}throw new fe(u,c.status)}catch(c){if(c instanceof fe&&!er(c.statusCode??0))throw c;if(s=c,a<n){Ee(`Request to ${e} failed: ${c.message}; retrying`),await tr(i);continue}throw c}}throw s instanceof Error?s:Error(String(s))}function Zd(e,t,r,n){return{async*[Symbol.asyncIterator](){let i=!1;try{while(!0){let s,a=new Promise((l,d)=>{s=setTimeout(()=>{r.abort(),d(Error(`Download made no progress for ${t} ms`))},t)}),o;try{o=await Promise.race([e.next(),a])}finally{if(s)clearTimeout(s)}if(o.done){i=!0;return}let c=o.value instanceof Uint8Array?o.value:new Uint8Array(o.value);if(c.byteLength===0)continue;n(c),yield c}}finally{if(!i){r.abort();try{await e.return?.()}catch{}}}}}}async function Ie(e,t,r,n={}){let i=t.headers.get("content-length"),s=i?parseInt(i,10):void 0,a=t.body;if(!a)throw new fe("Download response has no body",t.status);let o=a[Symbol.asyncIterator](),c=n.idleTimeoutMs??3e4,l=n.onChunk??(()=>{return}),d=0,u=new Uint8Array(0);while(u.byteLength<4){let b,y=new Promise((h,v)=>{b=setTimeout(()=>{r.abort(),v(Error(`Download made no progress for ${c} ms`))},c)}),k;try{k=await Promise.race([o.next(),y])}finally{if(b)clearTimeout(b)}if(k.done)break;let g=k.value instanceof Uint8Array?k.value:new Uint8Array(k.value);if(g.byteLength===0)continue;d+=g.byteLength,l(g),u=u.byteLength?Buffer.concat([u,g]):g}let m=Zd(o,c,r,(b)=>{d+=b.byteLength,l(b)});if(u.byteLength>0)Ae("downloadFirstChunk");return{status:t.status,contentLength:s,first:u,rest:m,bytesRead:()=>d,url:e}}async function Ft(e,t={}){let r=new AbortController,n=()=>r.abort();t.signal?.addEventListener("abort",n,{once:!0});let i=new Headers(t.headers);i.set("User-Agent",$t);let s;Ae("downloadRequestStart");try{s=await fetch(e,{method:"GET",headers:i,redirect:"follow",signal:r.signal})}catch(a){throw t.signal?.removeEventListener("abort",n),a}if(Ae("downloadResponseHeaders"),!s.ok){let a=await s.text().catch(()=>"");throw t.signal?.removeEventListener("abort",n),new fe(a||`Download failed with ${s.status}`,s.status)}return Ie(e,s,r,{idleTimeoutMs:t.idleTimeoutMs,onChunk:(a)=>ye("download",a.byteLength)})}function Qd(e){let t=0;for(let r of e)t+=r.byteLength;return t}function el(e,t){let r=e.slice(),n=0;return new ReadableStream({pull(i){while(n<r.length){let s=r[n++];if(s.byteLength>0){i.enqueue(s);return}}if(t)t.settled=!0;i.close()},cancel(){if(t)t.settled=!0}})}function Sa(e,t,r){if(t===0){if(r)r.settled=!0;return{body:new Uint8Array(0)}}return{body:el(e,r),duplex:"half"}}class Aa{blockSize;capacity;free=[];allocated=0;constructor(e,t){this.blockSize=e;this.capacity=t}acquire(){let e=this.free.pop();if(e)return e;if(this.allocated>=this.capacity)throw Error(`Upload buffer pool exhausted (${this.capacity} blocks of ${this.blockSize} bytes)`);return this.allocated++,Buffer.allocUnsafe(this.blockSize)}release(e){this.free.push(e)}stats(){return{capacity:this.capacity,allocated:this.allocated,free:this.free.length}}}class ui{blockSize;parts=[];used=0;pooled;mode;pool;copiedBytes=0;ownedBytes=0;compactedBytes=0;quarantined=0;constructor(e,t){this.blockSize=e;this.pool=new Aa(e,t+1)}get pending(){return this.used}append(e,t,r,n){if(this.used===0&&this.mode===void 0)this.mode=n?"owned":"pooled";let i=e.subarray(t,t+r);if(this.mode==="owned"){if(n)if(e.buffer.byteLength>r*2)i=Buffer.from(i),this.compactedBytes+=r;else this.ownedBytes+=r;else i=Buffer.from(i),this.copiedBytes+=r;this.parts.push(i)}else{let s=this.pooled;if(!s)s=this.pool.acquire(),this.pooled=s;s.set(i,this.used),this.copiedBytes+=r}this.used+=r}take(){if(this.used===0)return;if(this.pooled)this.parts.push(this.pooled.subarray(0,this.used));let e={parts:this.parts,size:this.used,pooled:this.pooled};return this.parts=[],this.used=0,this.pooled=void 0,e}release(e,t=!0){if(e.parts.length=0,e.pooled){if(t)this.pool.release(e.pooled);else this.quarantined++;e.pooled=void 0}}stats(){let e=this.pool.stats();return{uploadBufferPoolCapacity:e.capacity,uploadBufferPoolAllocated:e.allocated,uploadBufferPoolQuarantined:this.quarantined,uploadSinkCopiedBytes:this.copiedBytes,uploadSinkOwnedBytes:this.ownedBytes,uploadSinkCompactedBytes:this.compactedBytes}}}function tl(e){let t=e.status===429||e.status===502||e.status===503||e.status===504||e.status>=500;if(li(e.status,t),e.status<200||e.status>=300)throw new fe(e.body||`Upload failed with ${e.status}`,e.status)}function rl(e,t,r){if(e.isReady())return Promise.resolve(e.isUsable());if(!e.isUsable()||t<=0||r?.aborted)return Promise.resolve(!1);return new Promise((n)=>{let i=!1,s=(c)=>{if(i)return;i=!0,clearTimeout(o),r?.removeEventListener("abort",a),n(c)},a=()=>s(!1),o=setTimeout(()=>s(!1),t);o.unref?.(),r?.addEventListener("abort",a,{once:!0}),e.ready.then(()=>s(e.isUsable()),()=>s(!1))})}async function ba(e,t,r,n,i){let s=()=>{ye("upload",t.byteLength),n.onUploaded?.(t.byteLength)};if(!i.isUsable()){f("uploadPreconnectUsed","unusable"),i.release(),await Ot(e,t,r,n);return}if(n.signal?.aborted){i.release(),await Ot(e,t,r,n);return}let a=i.isReady(),o=performance.now(),c=await rl(i,ha(),n.signal);if(f("uploadPreconnectWaitMs",Math.round((performance.now()-o)*10)/10),!c){f("uploadPreconnectUsed","timeout"),i.release(),await Ot(e,t,r,n);return}try{let l=await wa(e,t,r,i,n.signal);tl(l),f("uploadPreconnectUsed",a?"ready":"waited"),s();return}catch(l){if(f("uploadPreconnectUsed","failed"),i.release(),n.signal?.aborted)throw l}await Ot(e,t,r,n)}async function Ot(e,t,r,n,i){let s=Array.isArray(t)?t:void 0,a=s?Qd(s):t.byteLength,o=4,c;for(let l=1;l<=4;l++){let d=s&&a>0?{settled:!1}:void 0;try{let u={method:"PUT",headers:{...r,"Content-Length":String(a)},signal:n.signal};if(s){let y=Sa(s,a,d);if(u.body=y.body,y.duplex)u.duplex=y.duplex}else u.body=t;let m;try{m=await fetch(e,u)}finally{if(d&&!d.settled&&i)i.settled=!1}if(li(m.status,!m.ok&&l<4&&er(m.status)),m.ok){ye("upload",a),n.onUploaded?.(a),await m.arrayBuffer().catch(()=>{return});return}let b=await m.text().catch(()=>"");if(l<4&&er(m.status)){await tr(250*l),c=new fe(b||`Upload failed with ${m.status}`,m.status);continue}throw new fe(b||`Upload failed with ${m.status}`,m.status)}catch(u){if(c=u,n.signal?.aborted)throw u;if(l<4){await tr(250*l);continue}throw u}}throw c instanceof Error?c:Error(String(c))}function nl(e){return Buffer.from(e.toString(16).padStart(16,"0"),"ascii").toString("base64")}function ka(e,t){let r=new URL(e);for(let[n,i]of Object.entries(t))r.searchParams.set(n,i);return r.toString()}class fi{url;blockSize;concurrency;signal;startedAt;builder;index=0;ids=[];inflight=new Set;startedBlocks=!1;totalSize=0;uploadRequestMs=0;firstUploadAt;failure;preconnected;constructor(e,t={}){this.url=e,this.blockSize=Math.max(4194304,t.blockSize??33554432),this.concurrency=Math.max(1,t.concurrency??6),this.signal=t.signal,this.startedAt=t.startedAt,this.builder=new ui(this.blockSize,this.concurrency);try{let r=new URL(e);if(f("uploadHost",r.hostname),r.protocol==="https:")this.preconnected=pa(r.hostname)}catch{}if(!this.preconnected)va(this.url)}async write(e,t={}){this.totalSize+=e.byteLength;let r=t.owned===!0,n=0;while(n<e.byteLength){let i=Math.min(e.byteLength-n,this.blockSize-this.builder.pending);if(this.builder.append(e,n,i,r),n+=i,this.builder.pending===this.blockSize)await this.flushBlock()}}async flushBlock(){let e=this.builder.take();if(!e)return;let t=this.index++,r=t===0?this.preconnected:void 0;if(r)this.preconnected=void 0;else if(this.preconnected)this.preconnected.release(),this.preconnected=void 0;this.startedBlocks=!0;let n=nl(t);this.ids.push(n);let i=ka(this.url,{comp:"block",blockid:n});if(this.firstUploadAt===void 0)this.firstUploadAt=performance.now();let s=performance.now(),a={settled:!0},o={"x-ms-blob-type":"BlockBlob","x-ms-version":"2023-11-03","Content-Type":"application/octet-stream"},l=process.env.FAST_CACHE_UPLOAD_CONTIGUOUS==="1"||r?Buffer.concat(e.parts):e.parts,d;if(d=(r?ba(i,l,o,{signal:this.signal},r):Ot(i,l,o,{signal:this.signal},a)).then(()=>{this.builder.release(e,a.settled)},(u)=>{throw this.builder.release(e,!1),this.failure??=u,u}).finally(()=>{this.uploadRequestMs+=performance.now()-s,this.inflight.delete(d)}),d.catch(()=>{return}),this.inflight.add(d),this.inflight.size>=this.concurrency)await Promise.race(this.inflight)}async finish(){if(!this.startedBlocks){let e=this.builder.take(),t=e?.parts??[];if(this.firstUploadAt===void 0)this.firstUploadAt=performance.now();let r=performance.now(),n=Buffer.concat(t),i=this.preconnected;this.preconnected=void 0;let s={"x-ms-blob-type":"BlockBlob","x-ms-version":"2023-11-03","Content-Type":"application/octet-stream"};try{if(i)await ba(this.url,n,s,{signal:this.signal},i);else await Ot(this.url,n,s,{signal:this.signal})}finally{if(i?.release(),e)this.builder.release(e,!0)}this.uploadRequestMs+=performance.now()-r}else{await this.flushBlock();while(this.inflight.size>0){let n=(await Promise.allSettled([...this.inflight])).find((i)=>i.status==="rejected");if(n)throw n.reason}if(this.failure!==void 0)throw this.failure;let e='<?xml version="1.0" encoding="utf-8"?><BlockList>'+this.ids.map((r)=>`<Latest>${r}</Latest>`).join("")+"</BlockList>",t=ka(this.url,{comp:"blocklist"});await Ot(t,Buffer.from(e,"utf8"),{"x-ms-version":"2023-11-03","Content-Type":"application/xml"},{signal:this.signal})}if(this.preconnected)this.preconnected.release(),this.preconnected=void 0;f("uploadRequestMs",this.uploadRequestMs),f("uploadBytes",this.totalSize),f("httpRequests",Ye.requests),f("httpRetries",Ye.retries),f("http429",Ye.status429),f("http503",Ye.status503);for(let[e,t]of Object.entries(this.builder.stats()))f(e,t);if(this.startedAt!==void 0&&this.firstUploadAt!==void 0)f("firstUploadMs",this.firstUploadAt-this.startedAt);return{size:this.totalSize}}}class hi{url;chunkSize;concurrency;token;signal;builder;offset=0;inflight=new Set;totalSize=0;uploadRequestMs=0;failure;constructor(e,t={}){this.url=e,this.chunkSize=Math.max(1,t.uploadChunkSize??t.blockSize??33554432),this.concurrency=Math.max(1,t.concurrency??4),this.token=t.token,this.signal=t.signal,this.builder=new ui(this.chunkSize,this.concurrency),va(this.url)}async write(e,t={}){this.totalSize+=e.byteLength;let r=t.owned===!0,n=0;while(n<e.byteLength){let i=Math.min(e.byteLength-n,this.chunkSize-this.builder.pending);if(this.builder.append(e,n,i,r),n+=i,this.builder.pending===this.chunkSize)await this.flush()}}async flush(){let e=this.builder.take();if(!e)return;let t=e.size,r=this.offset,n=r+t-1;this.offset+=t;let i={"Content-Type":"application/octet-stream","Content-Range":`bytes ${r}-${n}/*`,"Content-Length":String(t)};if(this.token)i.Authorization=`Bearer ${this.token}`;let s={settled:!0},a;if(a=(async()=>{let o=performance.now(),c;for(let l=1;l<=3;l++){let d={settled:!1},u=Sa(e.parts,t,d),m={method:"PATCH",headers:{...i,"User-Agent":$t},body:u.body,signal:this.signal};if(u.duplex)m.duplex=u.duplex;let b;try{b=await fetch(this.url,m)}catch(k){if(!d.settled)s.settled=!1;if(c=k,this.signal?.aborted)throw k;if(l===3)throw k;await tr(250*l);continue}if(!d.settled)s.settled=!1;if(b.ok){ye("upload",t),await b.arrayBuffer().catch(()=>{return}),this.uploadRequestMs+=performance.now()-o;return}let y=await b.text().catch(()=>"");if(c=new fe(y||`Cache service responded with ${b.status} during upload chunk`,b.status),this.signal?.aborted)throw c;if(!er(b.status)||l===3)throw c;await tr(250*l)}throw c instanceof Error?c:Error(String(c))})().then(()=>{this.builder.release(e,s.settled)},(o)=>{throw this.builder.release(e,!1),this.failure??=o,o}).finally(()=>{this.inflight.delete(a)}),a.catch(()=>{return}),this.inflight.add(a),this.inflight.size>=this.concurrency)await Promise.race(this.inflight)}async finish(){await this.flush();while(this.inflight.size>0){let t=(await Promise.allSettled([...this.inflight])).find((r)=>r.status==="rejected");if(t)throw t.reason}if(this.failure!==void 0)throw this.failure;f("uploadRequestMs",this.uploadRequestMs),f("uploadBytes",this.totalSize),f("httpRequests",Ye.requests),f("httpRetries",Ye.retries),f("http429",Ye.status429),f("http503",Ye.status503);for(let[e,t]of Object.entries(this.builder.stats()))f(e,t);return{size:this.totalSize}}}function ln(e){let t=Br();if(!t)throw Error("Cache Service Url not found, unable to restore cache.");return Ea(t,`_apis/artifactcache/${e}`)}var mi="application/json;api-version=6.0-preview.1",Ca={version:"v1",async getCacheEntry(e,t,r,n,i){let s=[e,...t],a=Xt(r,n,i),o=`cache?keys=${encodeURIComponent(s.join(","))}&version=${a}`,c=await rr(ln(o),{method:"GET"},{token:mt(),headers:{Accept:mi},attempts:2});if(c.status===204)return null;let l=c.body.archiveLocation;if(!l){let d=`Cache service responded with ${c.status}`;if(c.status===403&&c.text.includes("cache read denied:"))throw new fe(c.text,c.status);throw Error(d)}return dr(l),{cacheKey:c.body.cacheKey??"",archiveLocation:l,version:a}}};async function _a(e,t,r,n,i){let s=Xt(t,r,n),a={key:e,version:s};if(i!==void 0)a.cacheSize=i;let o;try{o=await rr(ln("caches"),{method:"POST",headers:{"Content-Type":"application/json",Accept:mi},body:JSON.stringify(a)},{token:mt(),attempts:2})}catch(c){if(c instanceof fe&&c.message.includes(Qi))throw new pt(`Unable to reserve cache with key ${e}. More details: ${c.message}`);if(c instanceof fe&&c.statusCode===400)throw new $e(c.message);if(c instanceof fe&&c.statusCode!==void 0)throw new $e(`Unable to reserve cache with key ${e}, another job may be creating this cache.`);throw c}if(!o.body.cacheId)throw new $e(`Unable to reserve cache with key ${e}, another job may be creating this cache. More details: ${o.body.message??""}`);return{cacheId:o.body.cacheId,version:s}}async function xa(e,t){let r=await rr(ln(`caches/${e}`),{method:"POST",headers:{"Content-Type":"application/json",Accept:mi},body:JSON.stringify({size:t})},{token:mt(),attempts:2});if(r.status<200||r.status>=300)throw Error(`Cache service responded with ${r.status} during commit cache.`)}function Ma(e){return ln(`caches/${e}`)}qe();Xe();st();function il(e){let t=Br();if(!t)throw Error("Cache Service Url not found, unable to restore cache.");return new URL(`/twirp/${Ji}/${e}`,t).href}async function pi(e,t){return(await rr(il(e),{method:"POST",headers:{"Content-Type":"application/json",Accept:"application/json"},body:JSON.stringify(t)},{token:mt(),attempts:5,delayMs:3e3})).body}var La={version:"v2",async getCacheEntry(e,t,r,n,i){let s=Xt(r,n,i),a={key:e,version:s};if(t.length>0)a.restore_keys=t;let o;try{o=await pi("GetCacheEntryDownloadURL",a)}catch(c){if(c instanceof fe&&c.statusCode===403&&c.message.includes("cache read denied:"))throw c;throw c}if(!o.ok)return Ee(`Cache not found for version ${s} of keys: ${[e,...t].join(", ")}`),null;if(!o.signed_download_url)throw Error("Cache not found.");return dr(o.signed_download_url),{cacheKey:o.matched_key||e,archiveLocation:o.signed_download_url,version:s}}};async function Ta(e,t,r,n){let i=Xt(t,r,n),s;try{s=await pi("CreateCacheEntry",{key:e,version:i})}catch(a){let o=a.message??"";if(o.includes("cache write denied:"))throw new pt(`Unable to reserve cache with key ${e}. More details: ${o}`);if(a instanceof fe)throw new $e(`Unable to reserve cache with key ${e}, another job may be creating this cache.`);throw new $e(`Unable to reserve cache with key ${e}.`)}if(!s.ok){let a=s.message??"";if(a.startsWith("cache write denied:"))throw new pt(`Unable to reserve cache with key ${e}. More details: ${a}`);if(a)ze(`Cache reservation failed: ${a}`);throw new $e(`Unable to reserve cache with key ${e}, another job may be creating this cache.`)}if(!s.signed_upload_url)throw new $e(`Unable to reserve cache with key ${e}.`);return dr(s.signed_upload_url),{uploadUrl:s.signed_upload_url,version:i}}async function Ra(e,t,r){let n=await pi("FinalizeCacheEntryUpload",{key:e,version:t,size_bytes:String(r)});if(!n.ok){if(n.message)throw new fr(n.message);throw Error(`Unable to finalize cache with key ${e}, another job may be finalizing this cache.`)}let i=parseInt(n.entry_id??"0",10);return Number.isFinite(i)?i:0}qe();Xe();Ne();var nr=1048576,Oa=256*nr,un=32;function ir(e){let t=e?/^bytes\s+(\d+)-(\d+)\/(\d+)$/.exec(e.trim()):null;if(!t)throw Error("Range response has a missing or malformed Content-Range header");let r=Number(t[1]),n=Number(t[2]),i=Number(t[3]);if(!Number.isSafeInteger(r)||!Number.isSafeInteger(n)||!Number.isSafeInteger(i))throw Error("Range response has a non-numeric Content-Range header");if(n<r||i<=n)throw Error(`Range response has an invalid Content-Range ${r}-${n}/${i}`);return{start:r,end:n,total:i}}function Fa(e,t,r,n){if(n>50)return Math.min(t,e+1);if(r>100&&r>n*2)return Math.max(2,e-1);return e}function yi(e){let t=Number(process.env.FAST_CACHE_RANGE_BLOCK_BYTES);if(Number.isInteger(t)&&t>=65536&&t<=128*nr)return t;return e>=8?8*nr:4*nr}function sl(e){if(e===void 0)return 1;let t=Number(e);return Number.isInteger(t)&&t>=1&&t<=un?t:1}function Pa(e=process.env,t=process.platform,r=typeof Bun<"u"){if(!r)return 1;let n=e.FAST_CACHE_DOWNLOAD_CONCURRENCY;if(n!==void 0)return sl(n);if(Dr(e,t))return 16;if(Hi(e,t))return 8;if($i(e,t))return 8;return 1}function Ba(e){try{let t=new URL(e);return t.protocol==="https:"&&t.hostname.endsWith(".blob.core.windows.net")}catch{return!1}}function ct(e,t,r,n,i,s){let a={Range:`bytes=${t}-${r}`,"Accept-Encoding":"identity","User-Agent":$t};if(n)a["If-Match"]=n;let o=setTimeout(()=>i.abort(),s);return fetch(e,{method:"GET",headers:a,redirect:"follow",signal:i.signal}).finally(()=>clearTimeout(o))}function Ce(e,t){let r=process.env[e];if(r===void 0||r==="")return t;let n=Number(r);return Number.isFinite(n)&&n>0?n:t}function Pt(e){let t=new AbortController;if(e.signal.aborted)t.abort();else e.signal.addEventListener("abort",()=>t.abort(),{once:!0});return t}async function al(e,t={}){let r=(process.env.FAST_CACHE_RANGE_VARIANT??"").trim().toUpperCase(),n=(w)=>r.includes(w),i=t.idleTimeoutMs??3e4,s=Math.min(un,Math.max(1,Math.floor(t.concurrency??1))),a=Math.max(1,Math.floor(t.blockBytes??yi(s))),o=Math.floor(Ce("FAST_CACHE_RANGE_INITIAL_BYTES",524288)),c=n("B")?Math.max(1,Math.min(a,o)):a,l=n("C")?Math.floor(Ce("FAST_CACHE_RANGE_PREFIX_RANGES",2)):0,d=n("C")?Math.max(1,Math.min(a,Math.floor(Ce("FAST_CACHE_RANGE_PREFIX_BYTES",1048576)))):a,u=n("D"),m=Math.max(1,Math.floor(Ce("FAST_CACHE_RANGE_PRIORITY_AHEAD",4))),b=n("E"),y=n("F"),k=Math.max(20,Math.floor(Ce("FAST_CACHE_RANGE_SLOW_MS",400))),g=y?Math.floor(Ce("FAST_CACHE_RANGE_MAX_HEDGES",4)):0,h=y?Math.max(1,Math.floor(Ce("FAST_CACHE_RANGE_MAX_CONCURRENT_HEDGES",2))):0,v=Math.max(2,Math.floor(Ce("FAST_CACHE_RANGE_SPLIT_PARTS",2))),A=Math.floor(Ce("FAST_CACHE_RANGE_RESERVE_CONNECTIONS",2)),E=(b||y)&&s>1?Math.min(s-1,Math.max(1,A)):0,S=E,M=Math.max(1,s-E),C=new AbortController,j=()=>C.abort();t.signal?.throwIfAborted(),t.signal?.addEventListener("abort",j,{once:!0});let x={wireBytes:0,logicalBytes:0,requests:0,hedges:0,splits:0,splitParts:0,hedgeReservedBytes:0,duplicateBytes:0},J=(w)=>{x.logicalBytes+=w.byteLength,ye("download",w.byteLength)},G=Re()?[]:null,W=performance.now(),H=()=>Math.round((performance.now()-W)*10)/10,L=(w,B)=>{if(!G)return;G[w]={index:w,...B}},U=(w,B,z)=>{if(G&&G[w])G[w][B]=z},ce=()=>{t.signal?.removeEventListener("abort",j),C.abort()},K=async()=>(ce(),Ft(e,{idleTimeoutMs:i,signal:t.signal}));Ae("downloadRequestStart");let te=Pt(C);x.requests++;let N=await ct(e,0,c-1,void 0,te,i);Ae("downloadResponseHeaders"),L(0,{bytes:0,startMs:0,headersMs:H(),firstChunkMs:null,bodyDoneMs:null,yieldMs:null,consumerWaitMs:null});let O=(w)=>{x.wireBytes+=w.byteLength,J(w)};if(N.status===200)return t.signal?.removeEventListener("abort",j),Ie(e,N,te,{idleTimeoutMs:i,onChunk:O});if(N.status!==206)return te.abort(),K();let F;try{F=ir(N.headers.get("content-range"))}catch(w){throw te.abort(),ce(),w}let q=F.total,P=Math.min(c,q)-1;if(F.start!==0||F.end!==P)throw te.abort(),ce(),Error(`Range response ${F.start}-${F.end} does not match 0-${P}/${q}`);let T=N.headers.get("content-length");if(T!==null&&Number(T)!==F.end-F.start+1)throw te.abort(),ce(),Error("Range response Content-Length does not match Content-Range");let _=N.headers.get("etag");if(!_||_.startsWith("W/"))return te.abort(),K();let D=F.end-F.start+1;U(0,"bytes",D);let R;try{R=await Ie(e,N,te,{idleTimeoutMs:i,onChunk:O}),U(0,"firstChunkMs",H())}catch(w){throw te.abort(),ce(),w}if(R.first.byteLength>D)throw te.abort(),ce(),Error("Initial range exceeded the expected bytes");let X=[],ie=P+1,me=0;while(ie<q){let w=me<l?d:a,B=Math.min(ie+w,q)-1;X.push({start:ie,end:B,size:B-ie+1}),ie=B+1,me++}let de=Number(process.env.FAST_CACHE_RANGE_MAX_DUPLICATE_PCT??"5"),we=Number.isFinite(de)?Math.max(0,Math.min(100,de)):5,Fe=Math.floor(Ce("FAST_CACHE_RANGE_MAX_DUPLICATE_BYTES",16777216)),_e=Math.min(Math.floor(q*we/100),Fe),Oe=[],Me=new Set,le=0,lt=-1,kt=0,Pe,sr=!1,Qe=0,vt=0,Et=0,ut=[],xr=()=>new Promise((w)=>{if(C.signal.aborted||sr){w(!1);return}if(Qe<S){Qe++,w(!0);return}ut.push(w)}),Mr=()=>{Qe=Math.max(0,Qe-1);while(Qe<S&&ut.length>0){let w=ut.shift();Qe++,w(!0)}},Lr=()=>{while(ut.length>0)ut.shift()(!1)},St=(w,B,z)=>{if(w.status===412)throw Error("ETag changed while downloading; range request rejected");if(w.status===200)throw Error("Server ignored the Range header on a subsequent request");if(w.status!==206)throw new fe(`Range request failed with ${w.status}`,w.status);let re=ir(w.headers.get("content-range"));if(re.start!==B||re.end!==z||re.total!==q)throw Error(`Range response ${re.start}-${re.end}/${re.total} does not match requested ${B}-${z}/${q}`);if(w.headers.get("etag")!==_)throw Error("ETag changed while downloading");let ee=w.headers.get("content-length"),Q=z-B+1;if(ee!==null&&Number(ee)!==Q)throw Error("Range response Content-Length does not match Content-Range")},Tr=(w)=>{let B=G?.[w.index+1];if(B&&B.headersMs===null)B.headersMs=H()},Rr=(w)=>{let B=G?.[w.index+1];if(B&&B.firstChunkMs===null)B.firstChunkMs=H()},Bt=(w)=>{if(w.settled)return;w.settled=!0,U(w.index+1,"bodyDoneMs",H());for(let B of w.controllers)B.abort();if(w.controllers.clear(),kt++,kt===X.length)Ae("downloadNetworkLastByte");w.resolve(w.buffer)},ar=(w,B)=>{if(Pe===void 0)Pe=B;for(let z of Oe){if(!z||z.settled)continue;z.settled=!0;for(let re of z.controllers)re.abort();z.controllers.clear(),z.reject(Pe)}C.abort()},ft=async(w)=>{let B=Pt(C);w.controllers.add(B),x.requests++;try{let z=await ct(e,w.start,w.end,_,B,i);if(w.settled||B.signal.aborted)return;Tr(w),St(z,w.start,w.end);let re=await Ie(e,z,B,{idleTimeoutMs:i}),ee=0,Q=(se)=>{if(w.settled||B.signal.aborted)return;if(ee+se.byteLength>w.size)throw Error(`Range ${w.index} exceeded the expected ${w.size} bytes`);w.buffer.set(se,ee),ee+=se.byteLength,w.received=ee,x.wireBytes+=se.byteLength,Rr(w)};if(re.first.byteLength>0)Q(re.first);for await(let se of re.rest){if(w.settled||B.signal.aborted)break;Q(se)}if(w.settled||B.signal.aborted)return;if(ee!==w.size)throw Error(`Range ${w.index} ended after ${ee} of ${w.size} bytes`);Bt(w)}catch(z){if(B.signal.aborted||w.settled)return;ar(w,z)}finally{if(w.controllers.delete(B),!B.signal.aborted)B.abort()}},bn=async(w,B,z,re)=>{if(!await xr())return!1;let Q=Pt(C);w.controllers.add(Q),x.requests++;let se=!1;try{let Be=await ct(e,B,z,_,Q,i);if(w.settled||Q.signal.aborted)return!1;Tr(w),St(Be,B,z);let Ke=await Ie(e,Be,Q,{idleTimeoutMs:i}),et=z-B+1,Ue=0,Se=(Le)=>{if(w.settled||Q.signal.aborted)return;if(Ue+Le.byteLength>et)throw Error(`Range ${w.index} split part exceeded the expected ${et} bytes`);w.buffer.set(Le,re+Ue),Ue+=Le.byteLength,x.wireBytes+=Le.byteLength,Rr(w)};if(Ke.first.byteLength>0)Se(Ke.first);for await(let Le of Ke.rest){if(w.settled||Q.signal.aborted)break;Se(Le)}if(w.settled||Q.signal.aborted)return!1;if(Ue!==et)throw Error(`Range ${w.index} split part ended after ${Ue} of ${et} bytes`);return se=!0,!0}catch(Be){if(Q.signal.aborted||w.settled)return!1;return ar(w,Be),!1}finally{if(w.controllers.delete(Q),!Q.signal.aborted)Q.abort();Mr()}},p=(w)=>{if(!b||w.splitStarted||w.settled)return!1;w.splitStarted=!0,w.hedgeAttempts=g,x.splits++;let B=w.received;for(let se of[...w.controllers])se.abort();w.controllers.clear();let z=w.size-B;if(z<=0)return Bt(w),!0;let re=Math.min(v,z),ee=Math.ceil(z/re),Q=[];for(let se=B;se<w.size;se+=ee){let Be=Math.min(w.size,se+ee)-1;x.splitParts++,Q.push(bn(w,w.start+se,w.start+Be,se))}return Promise.all(Q).then((se)=>{if(w.settled)return;if(se.every(Boolean))w.received=w.size,Bt(w)}).catch((se)=>{if(!w.settled)ar(w,se)}),!0},I=(w)=>{if(!y||w.splitStarted||w.settled)return!1;if(w.hedgeAttempts>0||x.hedges>=g)return!1;if(vt>=h)return!1;if(Qe>=S)return!1;let B=w.received,z=w.size-B;if(z<=0)return!1;if(x.duplicateBytes+Et+z>_e)return!1;w.hedgeAttempts++,x.hedges++,x.hedgeReservedBytes+=z,Et+=z,vt++,Qe++;let re=w.start+B,ee=w.end,Q=Pt(C);w.controllers.add(Q),x.requests++;let se=new Uint8Array(z),Be=0,Ke=!1,et=!1,Ue=(Se)=>{if(Ke)return;Ke=!0,Et=Math.max(0,Et-z),vt=Math.max(0,vt-1),x.duplicateBytes+=Math.max(0,Se)};return(async()=>{try{let Se=await ct(e,re,ee,_,Q,i);if(w.settled||Q.signal.aborted)return;St(Se,re,ee);let Le=await Ie(e,Se,Q,{idleTimeoutMs:i}),it=0,At=(We)=>{if(w.settled||Q.signal.aborted)return;if(it+We.byteLength>z)throw Error(`Range ${w.index} hedge exceeded the expected ${z} bytes`);se.set(We,it),it+=We.byteLength,Be+=We.byteLength,x.wireBytes+=We.byteLength};if(Le.first.byteLength>0)At(Le.first);for await(let We of Le.rest){if(w.settled||Q.signal.aborted)break;At(We)}if(w.settled||Q.signal.aborted)return;if(it!==z)throw Error(`Range ${w.index} hedge ended after ${it} of ${z} bytes`);for(let We of[...w.controllers])if(We!==Q)We.abort();let Dt=w.received,Nr=Dt-B;if(Nr<z)w.buffer.set(se.subarray(Nr),Dt);w.received=w.size,et=!0,Ue(Math.max(0,Dt-B)),Bt(w)}catch{}finally{if(!et)Ue(Be);if(w.controllers.delete(Q),!Q.signal.aborted)Q.abort();Mr()}})(),!0},Y=(w)=>{let B=Oe[w];if(B)return B;let z=X[w],re,ee,Q=new Promise((Be,Ke)=>{re=Be,ee=Ke});Q.catch(()=>{return});let se={index:w,start:z.start,end:z.end,size:z.size,buffer:new Uint8Array(z.size),received:0,settled:!1,hedgeAttempts:0,splitStarted:!1,controllers:new Set,promise:Q,resolve:re,reject:ee};return Oe[w]=se,Me.add(w),L(w+1,{bytes:z.size,startMs:H(),headersMs:null,firstChunkMs:null,bodyDoneMs:null,yieldMs:null,consumerWaitMs:null,consumerWaitStartMs:null}),ft(se),se},ae=(w)=>{while(Pe===void 0&&le<X.length&&Me.size<w&&(!u||le<=lt+m))Y(le++)},oe=async function*(w,B,z){let re=0;for await(let ee of w){if(re+=ee.byteLength,re>B)throw Error(`${z} exceeded the expected ${B} bytes`);yield ee}if(re!==B)throw Error(`${z} ended after ${re} of ${B} bytes`)},ge=(w,B)=>new Promise((z,re)=>{let ee=!1,Q=setTimeout(()=>{if(ee)return;ee=!0,z(null)},B);Q.unref?.(),w.then((se)=>{if(ee)return;ee=!0,clearTimeout(Q),z(se)},(se)=>{if(ee)return;ee=!0,clearTimeout(Q),re(se)})});ae(Math.max(1,M-1));let be={[Symbol.asyncIterator](){return async function*(){try{try{if(yield*oe(R.rest,D-R.first.byteLength,"Initial range"),U(0,"bodyDoneMs",H()),U(0,"yieldMs",H()),U(0,"consumerWaitMs",0),X.length===0)Ae("downloadNetworkLastByte")}catch(w){throw Pe??w}ae(M);for(let w=0;w<X.length;w++){if(Pe!==void 0)throw Pe;lt=w,ae(M);let B=Y(w),z=performance.now();U(w+1,"consumerWaitStartMs",H());let re=null;for(;;){if(re=await ge(B.promise,k).catch((Q)=>{throw Pe??Q}),re!==null)break;let ee=!1;if(b&&!B.splitStarted&&!B.settled)ee=p(B);else if(y&&!B.splitStarted&&B.hedgeAttempts===0&&!B.settled)ee=I(B);if(!ee){re=await B.promise.catch((Q)=>{throw Pe??Q});break}}U(w+1,"consumerWaitMs",Math.round((performance.now()-z)*10)/10),U(w+1,"yieldMs",H()),Me.delete(w),Oe[w]=void 0,ae(M),J(re),yield re}}finally{sr=!0,t.signal?.removeEventListener("abort",j);for(let w of Oe){if(!w)continue;for(let B of w.controllers)B.abort();w.controllers.clear()}if(Lr(),C.abort(),!te.signal.aborted)te.abort();if(f("rangeVariant",r),f("rangeLogicalBytes",x.logicalBytes),f("rangeWireBytes",x.wireBytes),f("rangeDuplicateBytes",Math.max(0,x.wireBytes-x.logicalBytes)),f("rangeHedgeDuplicateBytes",x.duplicateBytes),f("rangeHedgeReservedBytes",x.hedgeReservedBytes),f("rangeMaxDuplicateBytes",_e),f("rangeRequestCount",x.requests),f("rangeHedgeCount",x.hedges),f("rangeSplitCount",x.splits),f("rangeSplitParts",x.splitParts),G)f("downloadRangeEvents",G),f("downloadRangeCount",G.length)}}()}};return{status:206,contentLength:q,first:R.first,rest:be,bytesRead:()=>x.logicalBytes,url:e,concurrency:M}}function ol(e){if(!e.isBlocking)return!1;if(e.remainingBytes<=0||e.remainingBytes<e.minRemainingBytes)return!1;if(e.activePumps>=e.concurrency)return!1;if(e.activeHedges>=e.maxConcurrentHedges)return!1;if(e.totalHedges>=e.maxHedges)return!1;if(e.duplicateSoFarBytes+e.activeHedgeReservedBytes+e.remainingBytes>e.maxDuplicateBytes)return!1;if(!(e.normalBytesPerMs>0))return!1;let t=e.targetBytesPerMs>0?e.remainingBytes/e.targetBytesPerMs:Number.POSITIVE_INFINITY,r=Math.max(0,e.headerCostMs)+e.remainingBytes/e.normalBytesPerMs;return t>r*e.margin}function Na(e){if(e.length===0)return 0;let t=[...e].sort((r,n)=>r-n);return t.length%2?t[(t.length-1)/2]:(t[t.length/2-1]+t[t.length/2])/2}function cl(e){if(e instanceof fe&&typeof e.statusCode==="number")return e.statusCode===408||e.statusCode===429||e.statusCode>=500;let t=e instanceof Error?e.message:String(e);if(/ETag|Content-Range|Content-Length|Range response|Server ignored|exceeded|does not match|changed while downloading/.test(t))return!1;return!0}function gi(e){let t=e.reason;return t instanceof Error?t:new Error("Download aborted")}function dl(e,t){if(e<=0||t.aborted)return Promise.resolve();return new Promise((r)=>{let n=!1,i=()=>{if(n)return;n=!0,clearTimeout(s),t.removeEventListener("abort",i),r()},s=setTimeout(i,e);s.unref?.(),t.addEventListener("abort",i,{once:!0})})}async function ll(e,t,r){let n=t.idleTimeoutMs??3e4,i=Math.min(un,Math.max(1,Math.floor(t.concurrency??1))),s=Math.max(1,Math.floor(t.blockBytes??yi(i))),a=(()=>{let p=Number(process.env.FAST_CACHE_RANGE_WINDOW_BYTES);if(Number.isInteger(p)&&p>=s&&p<=1024*nr)return p;return Math.min(Oa,Math.max(s,i*s))})(),o=Math.floor(Ce("FAST_CACHE_RANGE_MAX_RETRIES",1)),c=Math.floor(Ce("FAST_CACHE_RANGE_RETRY_DELAY_MS",50)),l=Ce("FAST_CACHE_ADAPTIVE_HEDGE_MARGIN",1.5),d=Math.floor(Ce("FAST_CACHE_ADAPTIVE_HEDGE_MIN_REMAINING_BYTES",1048576)),u=Math.max(10,Ce("FAST_CACHE_ADAPTIVE_HEDGE_RATE_WINDOW_MS",500)),m=Math.max(5,Ce("FAST_CACHE_ADAPTIVE_HEDGE_POLL_MS",50)),b=r?Math.floor(Ce("FAST_CACHE_ADAPTIVE_HEDGE_MAX_HEDGES",4)):0,y=r?Math.max(1,Math.floor(Ce("FAST_CACHE_ADAPTIVE_HEDGE_MAX_CONCURRENT",1))):0,k=Number(process.env.FAST_CACHE_RANGE_MAX_DUPLICATE_PCT??"5"),g=Number.isFinite(k)?Math.max(0,Math.min(100,k)):5,h=Math.floor(Ce("FAST_CACHE_RANGE_MAX_DUPLICATE_BYTES",16777216)),v=new Map,A=new Set,E=(p)=>{if(p.waiters.length===0)return;let I=p.waiters.splice(0);for(let Y of I)Y()},S=new AbortController,M=!1,C=()=>{S.abort();for(let p of v.values()){p.cancelled=!0;for(let I of p.controllers)I.abort();E(p)}};t.signal?.throwIfAborted(),t.signal?.addEventListener("abort",C,{once:!0});let j=0,x={wireBytes:0,logicalBytes:0,requests:0,retries:0,hedges:0,duplicateBytes:0},J=Re(),G=performance.now(),W=J?[]:null,H=(p,I)=>{if(!W)return;W[p]={index:p,...I}},L=(p,I,Y)=>{if(W&&W[p])W[p][I]=Y},U=()=>Math.round((performance.now()-G)*10)/10,ce=(p)=>{j+=p.byteLength,x.logicalBytes+=p.byteLength,ye("download",p.byteLength)};Ae("downloadRequestStart");let K=Pt(S);x.requests++;let te=performance.now(),N=await ct(e,0,s-1,void 0,K,n);Ae("downloadResponseHeaders");let O=[Math.max(.1,performance.now()-te)];H(0,{bytes:0,startMs:0,headersMs:U(),firstChunkMs:null,bodyDoneMs:null,yieldMs:null,consumerWaitMs:null,streamed:!0});let F=(p)=>{x.wireBytes+=p.byteLength,ce(p)};if(N.status===200)return Ie(e,N,K,{idleTimeoutMs:n,onChunk:F});if(N.status!==206)return K.abort(),S.abort(),t.signal?.removeEventListener("abort",C),Ft(e,{idleTimeoutMs:n,signal:t.signal});let q;try{q=ir(N.headers.get("content-range"))}catch(p){throw K.abort(),S.abort(),t.signal?.removeEventListener("abort",C),p}let P=q.total,T=Math.min(s,P)-1;if(q.start!==0||q.end!==T)throw K.abort(),S.abort(),t.signal?.removeEventListener("abort",C),Error(`Range response ${q.start}-${q.end} does not match 0-${T}/${P}`);let _=N.headers.get("content-length");if(_!==null&&Number(_)!==q.end-q.start+1)throw K.abort(),S.abort(),t.signal?.removeEventListener("abort",C),Error("Range response Content-Length does not match Content-Range");let D=N.headers.get("etag");if(!D||D.startsWith("W/"))return K.abort(),S.abort(),t.signal?.removeEventListener("abort",C),Ft(e,{idleTimeoutMs:n,signal:t.signal});let R=q.end-q.start+1;L(0,"bytes",R);let X;try{X=await Ie(e,N,K,{idleTimeoutMs:n,onChunk:F}),L(0,"firstChunkMs",U())}catch(p){throw K.abort(),S.abort(),t.signal?.removeEventListener("abort",C),p}if(X.first.byteLength>R)throw K.abort(),S.abort(),t.signal?.removeEventListener("abort",C),Error(`Initial range exceeded the expected ${R} bytes`);let ie=Math.ceil(P/s),me=T+1,de=(()=>{let p=P-me;if(p<=0||ie>=i)return s;let I=Math.ceil(p/i),Y=65536;return Math.max(Y,Math.min(s,Math.ceil(I/Y)*Y))})(),we=me>=P?0:Math.ceil((P-me)/de),Fe=Math.max(1,Math.min(i,we||1,Math.floor(a/de)||1)),_e=Math.min(Math.floor(P*g/100),h),Oe=[],Me=1,le,lt=0,kt=0,Pe=0,sr=0,Qe=(p)=>{if(le===void 0)le=p;S.abort();for(let I of v.values()){I.error=le;for(let Y of I.controllers)Y.abort();E(I)}},vt=(p,I)=>{if(p.progress.length===0)return 0;let Y=p.progress[p.progress.length-1];if(I-Y.t>u)return 0;let ae=p.progress[0];for(let ge of p.progress)if(ge.t<=I-u)ae=ge;else break;let oe=I-ae.t;if(oe<1)return 0;return Math.max(0,(p.received-ae.bytes)/oe)},Et=(p)=>{if(!(p>0)||!Number.isFinite(p))return;if(Oe.push(p),Oe.length>16)Oe.shift()},ut=(p,I)=>{if(p.done)return;if(p.done=!0,p.completedAt=performance.now(),L(p.index+1,"bodyDoneMs",U()),I!==void 0)Et(I);else{let Y=p.firstByteAt??p.headersAt??p.startedAt;Et(p.received/Math.max(1,p.completedAt-Y))}if(sr++,sr===we)Ae("downloadNetworkLastByte");for(let Y of p.controllers)Y.abort();p.controllers.clear(),E(p)},xr=(p,I,Y)=>{if(p.status===412)throw Error("ETag changed while downloading; range request rejected");if(p.status===200)throw Error("Server ignored the Range header on a subsequent request");if(p.status!==206)throw new fe(`Range request failed with ${p.status}`,p.status);let ae=ir(p.headers.get("content-range"));if(ae.start!==I||ae.end!==Y||ae.total!==P)throw Error(`Range response ${ae.start}-${ae.end}/${ae.total} does not match requested ${I}-${Y}/${P}`);if(p.headers.get("etag")!==D)throw Error("ETag changed while downloading");let oe=p.headers.get("content-length"),ge=Y-I+1;if(oe!==null&&Number(oe)!==ge)throw Error("Range response Content-Length does not match Content-Range")},Mr=async(p)=>{let I=0;while(p.received<p.size){if(M||p.cancelled||p.hedgeWon||le!==void 0)return;if(t.signal?.aborted){C();return}let Y=Pt(S);p.controllers.add(Y),lt++,x.requests++;let ae=performance.now(),{received:oe,received:ge}=p;try{let be=await ct(e,p.start+ge,p.end,D,Y,n);if(M||p.cancelled||p.hedgeWon||le!==void 0||S.signal.aborted)return;if(O.push(Math.max(.1,performance.now()-ae)),O.length>16)O.shift();if(p.headersAt===null)p.headersAt=performance.now(),L(p.index+1,"headersMs",U());xr(be,p.start+ge,p.end);let w=await Ie(e,be,Y,{idleTimeoutMs:n}),B=(z)=>{if(M||p.cancelled||p.hedgeWon||le!==void 0)return;if(z.byteLength===0)return;if(oe+z.byteLength>p.size)throw Error(`Range ${p.index} exceeded the expected ${p.size} bytes`);let re=performance.now();if(p.firstByteAt===null)p.firstByteAt=re,p.progress.push({t:re,bytes:oe}),L(p.index+1,"firstChunkMs",U());if(p.chunks.push(z),oe+=z.byteLength,p.received=oe,x.wireBytes+=z.byteLength,p.lastProgressAt=re,p.progress.push({t:re,bytes:oe}),p.progress.length>128)p.progress.shift();E(p)};if(w.first.byteLength>0)B(w.first);for await(let z of w.rest){if(M||p.cancelled||p.hedgeWon||le!==void 0)break;B(z)}if(M||p.cancelled||p.hedgeWon||le!==void 0)return;if(oe!==p.size)throw Error(`Range ${p.index} ended after ${oe} of ${p.size} bytes`);ut(p);return}catch(be){if(M||p.cancelled||p.hedgeWon||le!==void 0||S.signal.aborted)return;if(cl(be)&&I<o){if(I++,p.retries=I,x.retries++,c>0)await dl(c,S.signal);if(M||p.cancelled||p.hedgeWon||le!==void 0||S.signal.aborted)return;continue}Qe(be);return}finally{if(p.controllers.delete(Y),lt--,!Y.signal.aborted)Y.abort()}}},Lr=(p)=>{let I=v.get(p);if(I)return I;let Y=p===1?me:me+(p-1)*de,ae=Math.min(Y+de,P)-1,oe=ae-Y+1,ge={index:p,start:Y,end:ae,size:oe,chunks:[],chunkHead:0,received:0,delivered:0,done:!1,error:void 0,cancelled:!1,hedgeWon:!1,controllers:new Set,waiters:[],startedAt:performance.now(),headersAt:null,firstByteAt:null,lastProgressAt:null,completedAt:null,progress:[],retries:0,hedgeAttempts:0};v.set(p,ge),H(p+1,{bytes:oe,startMs:U(),headersMs:null,firstChunkMs:null,bodyDoneMs:null,yieldMs:null,consumerWaitMs:null,consumerWaitStartMs:null,streamed:!0});let be=Mr(ge);return A.add(be),be.then(()=>A.delete(be),()=>A.delete(be)),ge},St=(p)=>{while(le===void 0&&!M&&Me<=we&&v.size<p)Lr(Me++)},Tr=(p)=>{if(!r||p.hedgeAttempts>0||p.hedgeWon||p.done)return!1;let I=p.received,Y=p.size-I;if(Y<=0)return!1;let ae=Na(O),oe=performance.now(),ge=vt(p,oe),be=[];for(let Se of v.values()){if(Se===p||Se.received===0)continue;let Le=vt(Se,oe);if(Le>0)be.push(Le)}for(let Se of Oe.slice(-8))if(Se>0)be.push(Se);let w=Na(be);if(!ol({isBlocking:!0,remainingBytes:Y,minRemainingBytes:d,targetBytesPerMs:ge,normalBytesPerMs:w,headerCostMs:ae,margin:l,activePumps:lt,concurrency:Fe,activeHedges:kt,maxConcurrentHedges:y,totalHedges:x.hedges,maxHedges:b,duplicateSoFarBytes:x.duplicateBytes,activeHedgeReservedBytes:Pe,maxDuplicateBytes:_e}))return!1;p.hedgeAttempts++,x.hedges++,Pe+=Y,kt++,lt++;let z=p.start+I,re=p.end,ee=Pt(S);p.controllers.add(ee),x.requests++;let Q=[],se=0,Be=!1,Ke=!1,et=(Se)=>{if(Be)return;Be=!0,Pe=Math.max(0,Pe-Y),kt=Math.max(0,kt-1),x.duplicateBytes+=Math.max(0,Se)},Ue=(async()=>{let Se=performance.now();try{let Le=await ct(e,z,re,D,ee,n);if(M||p.cancelled||p.done||p.hedgeWon||le!==void 0||S.signal.aborted)return;if(O.push(Math.max(.1,performance.now()-Se)),O.length>16)O.shift();xr(Le,z,re);let it=await Ie(e,Le,ee,{idleTimeoutMs:n}),At=0,Dt=(Te)=>{if(M||p.cancelled||p.done||p.hedgeWon||le!==void 0||ee.signal.aborted)return;if(Te.byteLength===0)return;if(At+Te.byteLength>Y)throw Error(`Range ${p.index} hedge exceeded the expected ${Y} bytes`);Q.push(Te),At+=Te.byteLength,se+=Te.byteLength,x.wireBytes+=Te.byteLength};if(it.first.byteLength>0)Dt(it.first);for await(let Te of it.rest){if(M||p.cancelled||p.done||p.hedgeWon||le!==void 0||ee.signal.aborted)break;Dt(Te)}if(M||p.cancelled||p.done||p.hedgeWon||le!==void 0||ee.signal.aborted)return;if(At!==Y)throw Error(`Range ${p.index} hedge ended after ${At} of ${Y} bytes`);let Nr=p.received,We=Math.max(0,Nr-I);for(let Te of[...p.controllers])if(Te!==ee)Te.abort();let or=Math.min(We,Y);for(let Te of Q){if(or>=Te.byteLength){or-=Te.byteLength;continue}let Ti=or>0?Te.subarray(or):Te;if(or=0,Ti.byteLength>0)p.chunks.push(Ti)}p.received=p.size,p.hedgeWon=!0,Ke=!0,et(We);let ho=Math.max(1,performance.now()-Se);ut(p,Y/ho)}catch{}finally{if(!Ke)et(se);if(p.controllers.delete(ee),!ee.signal.aborted)ee.abort();lt--}})();return A.add(Ue),Ue.then(()=>A.delete(Ue),()=>A.delete(Ue)),!0},Rr=async function*(p,I,Y){let ae=0;for await(let oe of p){if(ae+=oe.byteLength,ae>I)throw Error(`${Y} exceeded the expected ${I} bytes`);yield oe}if(ae!==I)throw Error(`${Y} ended after ${ae} of ${I} bytes`)},Bt=(p,I)=>new Promise((Y)=>{let ae=!1,oe,ge=(w)=>{if(ae)return;if(ae=!0,oe)clearTimeout(oe);Y(w)},be=()=>ge("signal");if(p.waiters.push(be),I!==void 0)oe=setTimeout(()=>{let w=p.waiters.indexOf(be);if(w>=0)p.waiters.splice(w,1);ge("timeout")},I),oe.unref?.()}),ar=process.env.FAST_CACHE_ADAPTIVE_DOWNLOAD!=="0",ft=Fe;St(ft-1);let bn={[Symbol.asyncIterator](){return async function*(){try{try{if(yield*Rr(X.rest,R-X.first.byteLength,"Initial range"),L(0,"bodyDoneMs",U()),L(0,"yieldMs",U()),L(0,"consumerWaitMs",0),we===0)Ae("downloadNetworkLastByte")}catch(p){if(le===void 0)le=p;throw S.abort(),le??p}St(ft);for(let p=1;p<=we;p++){if(le!==void 0)throw le;if(t.signal?.aborted)throw gi(t.signal);let I=v.get(p)??Lr(p),Y=0,ae=0,oe=!1,ge=performance.now();while(I.delivered<I.size){if(le!==void 0)throw le;if(t.signal?.aborted)throw gi(t.signal);if(I.chunkHead<I.chunks.length){let B=I.chunks[I.chunkHead++];if(I.chunkHead>=I.chunks.length)I.chunks=[],I.chunkHead=0;I.delivered+=B.byteLength,L(p+1,"yieldMs",U()),ae+=Math.max(0,performance.now()-ge);try{ce(B),yield B}finally{ge=performance.now()}continue}if(I.done){if(I.delivered!==I.size)throw Error(`Range ${p} ended after ${I.delivered} of ${I.size} bytes`);break}if(I.error!==void 0)throw I.error;let be=performance.now();if(!oe)oe=!0,L(p+1,"consumerWaitStartMs",U());let w=await Bt(I,r?m:void 0);if(Y+=performance.now()-be,w==="timeout"){if(I.chunkHead<I.chunks.length||I.done)continue;if(le!==void 0)throw le;if(t.signal?.aborted)throw gi(t.signal);Tr(I);continue}if(I.chunkHead<I.chunks.length||I.done)continue}if(L(p+1,"consumerWaitMs",Math.round(Y*10)/10),L(p+1,"yieldMs",U()),ar)ft=Fa(ft,Fe,ae,Y);v.delete(p),St(ft),ge=performance.now()}}finally{M=!0,t.signal?.removeEventListener("abort",C);for(let p of v.values()){p.cancelled=!0;for(let I of p.controllers)I.abort();E(p)}if(!K.signal.aborted)K.abort();if(!S.signal.aborted)S.abort();if(await Promise.allSettled([...A]),f("rangeVariant",(process.env.FAST_CACHE_RANGE_VARIANT??"").toUpperCase()),f("rangeStreaming",1),f("rangeLogicalBytes",x.logicalBytes),f("rangeWireBytes",x.wireBytes),f("rangeDuplicateBytes",Math.max(0,x.wireBytes-x.logicalBytes)),f("rangeHedgeDuplicateBytes",x.duplicateBytes),f("rangeMaxDuplicateBytes",_e),f("rangeRequestCount",x.requests),f("rangeRetryCount",x.retries),f("rangeHedgeCount",x.hedges),f("downloadWindowFinal",ft),W)f("downloadRangeEvents",W),f("downloadRangeCount",W.length)}}()}};return{status:206,contentLength:P,first:X.first,rest:bn,bytesRead:()=>j,url:e,concurrency:Fe}}async function Da(e,t={}){let r=(process.env.FAST_CACHE_RANGE_VARIANT??"").trim().toUpperCase();if(r.includes("H"))return ll(e,t,r.includes("F"));if(r)return al(e,t);let n=t.idleTimeoutMs??3e4,i=Math.min(un,Math.max(1,Math.floor(t.concurrency??1))),s=Math.max(1,Math.floor(t.blockBytes??yi(i))),a=(()=>{let T=Number(process.env.FAST_CACHE_RANGE_WINDOW_BYTES);if(Number.isInteger(T)&&T>=s&&T<=1024*nr)return T;return Math.min(Oa,Math.max(s,i*s))})(),o=new AbortController,c=()=>o.abort();t.signal?.throwIfAborted(),t.signal?.addEventListener("abort",c,{once:!0});let l=0,d=(T)=>{l+=T.byteLength,ye("download",T.byteLength)},u=async()=>(t.signal?.removeEventListener("abort",c),o.abort(),Ft(e,{idleTimeoutMs:n,signal:t.signal})),m=Re(),b=performance.now(),y=m?[]:null,k=(T,_)=>{if(!y)return;y[T]={index:T,..._}},g=()=>Math.round((performance.now()-b)*10)/10;Ae("downloadRequestStart");let h=await ct(e,0,s-1,void 0,o,n);if(Ae("downloadResponseHeaders"),y)k(0,{bytes:0,startMs:0,headersMs:g(),firstChunkMs:null,bodyDoneMs:null,yieldMs:null,consumerWaitMs:null});if(h.status===200)return Ie(e,h,o,{idleTimeoutMs:n,onChunk:d});if(h.status!==206)return u();let v;try{v=ir(h.headers.get("content-range"))}catch(T){throw o.abort(),t.signal?.removeEventListener("abort",c),T}let A=v.total,E=Math.min(s,A)-1;if(v.start!==0||v.end!==E)throw o.abort(),t.signal?.removeEventListener("abort",c),Error(`Range response ${v.start}-${v.end} does not match 0-${E}/${A}`);let S=h.headers.get("content-length");if(S!==null&&Number(S)!==v.end-v.start+1)throw o.abort(),t.signal?.removeEventListener("abort",c),Error("Range response Content-Length does not match Content-Range");let M=h.headers.get("etag");if(!M||M.startsWith("W/"))return u();let C=Math.ceil(A/s),j=E+1,x=(()=>{let T=A-j;if(T<=0||C>=i)return s;let _=Math.ceil(T/i),D=65536;return Math.max(D,Math.min(s,Math.ceil(_/D)*D))})(),J=j>=A?0:Math.ceil((A-j)/x),G=Math.max(1,Math.min(i,J||1,Math.floor(a/x)||1)),W=new Map,H=1,L,U=!1,ce=(T)=>{if(L!==void 0||U)return;let _=T===1?j:j+(T-1)*x,D=Math.min(_+x,A)-1,R=D-_+1;if(y)k(T,{bytes:R,startMs:g(),headersMs:null,bodyDoneMs:null,yieldMs:null,consumerWaitMs:null,consumerWaitStartMs:null});let X=(async()=>{let ie=await ct(e,_,D,M,o,n);if(y&&y[T])y[T].headersMs=g();if(ie.status===412)throw Error("ETag changed while downloading; range request rejected");if(ie.status===200)throw Error("Server ignored the Range header on a subsequent request");if(ie.status!==206)throw new fe(`Range request failed with ${ie.status}`,ie.status);let me=ir(ie.headers.get("content-range"));if(me.start!==_||me.end!==D)throw Error(`Range response ${me.start}-${me.end} does not match requested ${_}-${D}`);if(me.total!==A)throw Error(`Range response total ${me.total} does not match ${A}`);if(ie.headers.get("etag")!==M)throw Error("ETag changed while downloading");let de=ie.headers.get("content-length");if(de!==null&&Number(de)!==R)throw Error("Range response Content-Length does not match Content-Range");let we=await Ie(e,ie,o,{idleTimeoutMs:n}),Fe=new Uint8Array(R),_e=0,Oe=(Me)=>{if(_e+Me.byteLength>R)throw Error(`Range ${T} exceeded the expected ${R} bytes`);Fe.set(Me,_e),_e+=Me.byteLength};if(we.first.byteLength>0)Oe(we.first);for await(let Me of we.rest)Oe(Me);if(_e!==R)throw Error(`Range ${T} ended after ${_e} of ${R} bytes`);if(T===J)Ae("downloadNetworkLastByte");if(y&&y[T])y[T].bodyDoneMs=g();return Fe})();X.catch((ie)=>{if(L===void 0)L=ie;o.abort()}),W.set(T,X)},K=(T)=>{while(L===void 0&&!U&&H<=J&&W.size<T)ce(H++)},te;try{if(te=await Ie(e,h,o,{idleTimeoutMs:n,onChunk:d}),y&&y[0])y[0].firstChunkMs=g()}catch(T){throw o.abort(),t.signal?.removeEventListener("abort",c),L??T}let N=v.end-v.start+1;if(y&&y[0])y[0].bytes=N;if(te.first.byteLength>N)throw o.abort(),t.signal?.removeEventListener("abort",c),Error(`Initial range exceeded the expected ${N} bytes`);let O=process.env.FAST_CACHE_ADAPTIVE_DOWNLOAD!=="0",F=G;K(F-1);let q=async function*(T,_,D){let R=0;for await(let X of T){if(R+=X.byteLength,R>_)throw Error(`${D} exceeded the expected ${_} bytes`);yield X}if(R!==_)throw Error(`${D} ended after ${R} of ${_} bytes`)},P={[Symbol.asyncIterator](){return async function*(){try{try{if(yield*q(te.rest,N-te.first.byteLength,"Initial range"),y&&y[0])y[0].bodyDoneMs=g(),y[0].yieldMs=g(),y[0].consumerWaitMs=0}catch(_){throw L??_}K(F);let T=performance.now();for(let _=1;_<=J;_++){let D=W.get(_);if(!D)throw L??Error("Range request was not started");let R=performance.now();if(y&&y[_])y[_].consumerWaitStartMs=g();let X;try{X=await D}catch(de){throw L??de}let ie=performance.now()-R;if(y&&y[_])y[_].consumerWaitMs=Math.round(ie*10)/10,y[_].yieldMs=g();let me=R-T;if(O)F=Fa(F,G,me,ie);W.delete(_),K(F),d(X),T=performance.now(),yield X}}finally{if(f("downloadWindowFinal",F),y)f("downloadRangeEvents",y),f("downloadRangeCount",y.length);if(U=!0,t.signal?.removeEventListener("abort",c),W.size)o.abort(),await Promise.allSettled(W.values()),W.clear()}}()}};return{status:206,contentLength:A,first:te.first,rest:P,bytesRead:()=>l,url:e,concurrency:G}}import{spawn as fl}from"node:child_process";import{lstatSync as hl,statSync as ml}from"node:fs";import*as fn from"node:path";var Ia=`#!/usr/bin/env python3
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
`;var pl=8,gl=4096,yl=117440512,wl=750,bl={PATH:"/usr/sbin:/usr/bin:/sbin:/bin",LC_ALL:"C"},kl=(e,t,r)=>fl(e,t,r);function vl(e){let t=e.trim();if(!/^\d+$/.test(t))return 0;let r=Number(t);return Number.isSafeInteger(r)&&r<=yl?r:0}function Ua(e,t={}){let r=t.env??process.env;if(r.FAST_CACHE_INODE_PREFETCH==="0"||r.GITHUB_ACTIONS!=="true"||r.RUNNER_ENVIRONMENT!=="github-hosted"||(t.platform??process.platform)!=="linux"||(t.arch??process.arch)!=="x64"||!(t.bun??typeof Bun<"u"))return;let n=new Set;for(let v of e){if(n.size>=pl)break;n.add(fn.resolve(v))}if(n.size===0)return;let i,s,a,o,c,l="",d=0,u=!1,m=!1,b=t.rootDev,y=(v,A=!1)=>{if(m)return;if(m=!0,c!==void 0)clearTimeout(c);if(A){try{i?.kill("SIGTERM")}catch{}try{i?.unref?.()}catch{}i?.stdin?.destroy(),i?.stdout?.destroy()}a?.(v)},k=()=>{if(i)return;let v;try{v=(t.spawn??kl)("/usr/bin/sudo",["-n","--","/usr/bin/python3","-I","-S","-c",Ia],{cwd:"/",env:bl,shell:!1,stdio:["pipe","pipe","ignore"]})}catch{m=!0,s=Promise.resolve(0);return}i=v,s=new Promise((A)=>{a=A}),v.on("error",()=>y(0)),v.on("close",(A)=>y(A===0?vl(l):0)),v.stdin?.on("error",()=>y(0,!0)),v.stdin?.on("drain",()=>{u=!1}),v.stdout?.on("error",()=>y(0,!0)),v.stdout?.on("data",(A)=>{if(l.length<32)l+=String(A)})};return{created:(v)=>{if(o||m||u||d>=gl)return;let A=v;if(!n.has(A)&&!n.has(fn.dirname(A)))return;let E;try{E=hl(A),b??=ml("/").dev}catch{return}if(E.isSymbolicLink()||!E.isDirectory())return;if(E.dev!==b||!Number.isSafeInteger(E.ino)||E.ino<=0)return;if(k(),!i?.stdin)return;try{u=!i.stdin.write(`${E.ino}
`),d++}catch{y(0,!0)}},stop:()=>{if(o)return o;if(!i||!s)return o=Promise.resolve(0);try{i.stdin?.end()}catch{y(0,!0)}if(!m)c=setTimeout(()=>y(0,!0),t.timeoutMs??wl);return o=s}}}function ki(e){e.release?.()}function El(e){if(!e||e.length===0)throw new He("Path Validation Error: At least one directory or file path is required")}function Sl(e){if(e.length>512)throw new He(`Key Validation Error: ${e} cannot be larger than 512 characters.`);if(!/^[^,]*$/.test(e))throw new He(`Key Validation Error: ${e} cannot contain commas.`)}function Wa(e,t){let r=hn.resolve(t),n=e.filter((i)=>!/[*?[]/.test(i));return $n(n,r).filter((i)=>i!==r&&i!==hn.parse(i).root)}function Al(e=process.env){let t=e.FAST_CACHE_PARALLEL_DECOMPRESS;if(!t)return 0;let r=Number(t);if(!Number.isFinite(r)||r<1)return 0;return Math.min(32,Math.floor(r))}function Cl(e,t,r=process.env,n=process.platform){if(n!=="linux")return[];let i=r.FAST_CACHE_NOATIME;if(!(i==="1"||i===void 0&&Dr(r,n)))return[];return Wa(e,t)}var _l=16777216,xl=67108864,Ml=100;function Ll(e){return e.bun&&e.platform==="linux"&&e.arch==="x64"&&e.concurrency===8&&e.contentLength!==void 0&&e.contentLength>=_l&&e.contentLength<=xl&&e.format==="zstd"&&e.framed&&e.connectMs<=Ml}function Tl(e,t){let r={connectStart:t,waitMs:0,lastByteAt:performance.now()};return{rest:{[Symbol.asyncIterator](){let i=e[Symbol.asyncIterator]();return{async next(){let s=performance.now();try{let a=await i.next();if(a.done)r.eofAt=performance.now(),je("downloadEof");else r.lastByteAt=performance.now();return a}finally{r.waitMs+=performance.now()-s}},async return(s){if(i.return)return i.return(s);return{value:void 0,done:!0}},async throw(s){if(i.throw)return i.throw(s);throw s}}}},timing:r}}function Rl(e){let t=sn.byteLength,r=e.contentLength===void 0?void 0:e.contentLength-t;if(e.first.byteLength>=t)return{...e,first:e.first.subarray(t),contentLength:r};let n=t-e.first.byteLength,i={[Symbol.asyncIterator](){return async function*(){for await(let s of e.rest){if(n>0){if(s.byteLength<=n){n-=s.byteLength,ki(s);continue}let a=s.release,o=s.subarray(n);if(a)o.release=a;n=0,yield o;continue}yield s}}()}};return{...e,first:new Uint8Array(0),rest:i,contentLength:r}}function wi(e){if(f("bodyWaitMs",e.waitMs),e.lastByteAt!==void 0)f("bodyLastMs",e.lastByteAt-e.connectStart);if(e.eofAt!==void 0)f("finishAfterBodyMs",performance.now()-e.eofAt)}async function Nl(e,t){let r=performance.now(),n=0,i=e.first.byteLength;if(e.first.byteLength>0){let o=performance.now();await t.write(e.first),n+=performance.now()-o,ki(e.first)}for await(let o of e.rest){i+=o.byteLength;let c=performance.now();await t.write(o),n+=performance.now()-c,ki(o)}if(e.contentLength!==void 0&&i!==e.contentLength)throw Error(`Incomplete download. Expected ${e.contentLength} bytes, got ${i}`);let a=performance.now()-r;return ye("decompressed",i),{downloadMs:a,extractMs:n}}async function Ol(e,t,r,n,i=!1){let s=Wr(t,i);if(!s)return{...await Nl(e,r),decompressMs:0};let a=performance.now(),o=0,c=0,l=0,d=e.first.byteLength,u=(async()=>{for await(let b of s){l+=b.byteLength,ye("decompressed",b.byteLength);let y=performance.now();await r.write(b),c+=performance.now()-y}})();u.catch((b)=>s.destroy(b));try{let b=e.first;if(b.byteLength>0){let y=performance.now(),k=b.release;if(!(k?s.write(b,k):s.write(b)))await Gt(s);o+=performance.now()-y}for await(let y of e.rest){n?.throwIfAborted(),d+=y.byteLength;let k=performance.now(),g=y.release;if(!(g?s.write(y,g):s.write(y)))await Gt(s);o+=performance.now()-k}if(s.end(),await u,e.contentLength!==void 0&&d!==e.contentLength)throw Error(`Incomplete download. Expected ${e.contentLength} bytes, got ${d}`)}catch(b){throw s.destroy(b),await u.catch(()=>{return}),b}let m=performance.now()-a;return f("decompressedBytes",l),{downloadMs:m,extractMs:c,decompressMs:o}}function bi(e){let t=e;if(t.name==="HttpError"&&typeof t.statusCode==="number"&&t.statusCode>=500)lr(`Failed to restore: ${t.message}`);else ze(`Failed to restore: ${t.message??String(e)}`)}async function za(e,t,r=[],n={},i=!1){je("restoreCacheStart"),El(e);let s=Ht();if(!qi(s)){ke(`Cache restore skipped: the effective cache-mode '${s}' does not permit reads.`),Ee(`Skipped restore for paths [${e.join(", ")}] with primary key '${t}'.`);return}let a=[t,...r];if(a.length>10)throw new He("Key Validation Error: Keys are limited to a maximum of 10.");for(let v of a)Sl(v);let o=zt();Ee(`Cache service version: ${o}`);let c=on(),l=o==="v2"?La:Ca,d;je("lookupStart"),xe("restore.lookup");try{d=await l.getCacheEntry(t,r,e,c,i)}catch(v){let A=v.message??"";if(A.includes(Zi)){bi(new An(A));return}bi(v);return}finally{ve("restore.lookup"),je("lookupEnd")}if(!d){Ee(`Cache not found for version of keys: ${a.join(", ")}`);return}try{f("downloadHost",new URL(d.archiveLocation).hostname)}catch{}if(o==="v2")if(d.cacheKey!==t)ke(`Cache hit for restore-key: ${d.cacheKey}`);else ke(`Cache hit for: ${d.cacheKey}`);if(n.lookupOnly)return ke("Lookup only - skipping download"),d.cacheKey;let u=Yt(),m=$n(e,u),b=Cl(e,u),y=16777216,k,g=new Un({destination:u,allowedRoots:m,noatimeRoots:b,onDirectoryCreated:(v)=>k?.created(v),onFirstFileStart:()=>Ae("firstFileStart"),onFirstFileOpen:()=>Ae("firstFileOpen"),concurrency:parseInt(process.env.FAST_CACHE_EXTRACT_CONCURRENCY??"64",10),maxBufferedBytes:parseInt(process.env.FAST_CACHE_MAX_BUFFERED_BYTES??String(134217728),10),onWarning:(v)=>Ee(v)}),h;try{let v=performance.now();je("connectStart"),xe("restore.connect");let A=parseInt(process.env.FAST_CACHE_SOCKET_TIMEOUT_MS??"30000",10),E=Pa();h=E>1&&Ba(d.archiveLocation)?await Da(d.archiveLocation,{concurrency:E,idleTimeoutMs:A}):await Ft(d.archiveLocation,{idleTimeoutMs:A}),ve("restore.connect"),je("connectEnd");let M=performance.now()-v;f("downloadMode",h.concurrency!==void 0?"ranges":"single"),f("downloadConcurrency",h.concurrency??1);let C=Re()?Tl(h.rest,v):void 0,j=C?{...h,rest:C.rest}:h;if(f("downloadBytes",h.contentLength??0),h.contentLength!==void 0)ke(`Cache Size: ~${Math.round(h.contentLength/1048576)} MB (${h.contentLength} B)`);if(h.first.byteLength===0)throw Error("Downloaded cache archive is empty");if(process.env.FAST_CACHE_INODE_PREFETCH==="1"||h.contentLength===void 0||h.contentLength>=y)k=Ua(Wa(e,u));let J=rs(h.first),G=ii(h.first),W=ia(h.first),H=W&&!G?Rl(j):j;if(W&&process.env.FAST_CACHE_FAST_TAR!=="0")g.setFastTar(!0);g.setArchiveBytes(h.contentLength);let L=G?Al():0,U=G&&typeof Bun>"u"&&L===0,ce=!U&&L===0&&Ll({bun:typeof Bun<"u",platform:process.platform,arch:process.arch,concurrency:h.concurrency,contentLength:h.contentLength,format:J,framed:G,connectMs:M});if(f("pipelinedZstd",ce),G&&L>0){je("extractStart"),xe("restore.extract");let N=new ai(L);try{let O=await oa(j.first,j.rest,g,N),F=await g.finish();if(C)wi(C.timing);return ve("restore.extract",{meta:{format:J,framed:!0,parallelDecompress:L}}),f("parallelDecompressConcurrency",L),f("parallelDecompressFrames",O.frames),f("parallelDecompressedBytes",O.decompressedBytes),f("entries",F.entries),f("files",F.files),f("directories",F.directories),f("symlinks",F.symlinks),f("hardlinks",F.hardlinks),f("peakExtractBuffer",F.maxBufferedBytes),f("inlineNativeFiles",F.inlineNativeFiles),f("noatimeRoots",F.noatimeRoots),ke("Cache restored successfully"),d.cacheKey}finally{await N.close().catch(()=>{return})}}if(U){je("extractStart"),xe("restore.extract"),await aa(j.first,j.rest,g);let N=await g.finish();if(C)wi(C.timing);return ve("restore.extract",{meta:{format:J,framed:!0}}),f("entries",N.entries),f("files",N.files),f("directories",N.directories),f("symlinks",N.symlinks),f("hardlinks",N.hardlinks),f("peakExtractBuffer",N.maxBufferedBytes),f("inlineNativeFiles",N.inlineNativeFiles),f("noatimeRoots",N.noatimeRoots),ke("Cache restored successfully"),d.cacheKey}je("extractStart"),xe("restore.extract");let K=await Ol(H,J,g,void 0,ce),te=await g.finish();if(C)wi(C.timing);if(ve("restore.extract",{meta:{format:J,downloadMs:K.downloadMs,decompressMs:K.decompressMs,extractorMs:K.extractMs}}),f("entries",te.entries),f("files",te.files),f("directories",te.directories),f("symlinks",te.symlinks),f("hardlinks",te.hardlinks),f("peakExtractBuffer",te.maxBufferedBytes),G)f("inlineNativeFiles",te.inlineNativeFiles);if(f("noatimeRoots",te.noatimeRoots),f("openFileHandles",g.openFileHandles),g.openFileHandles>0)ze(`${g.openFileHandles} file handle(s) were left open`);return ke("Cache restored successfully"),d.cacheKey}catch(v){await g.finish().catch(()=>{return}),bi(v);return}finally{if(k){let v=await k.stop().catch(()=>0);if(f("inodePrefetchBytes",v),!v)Ee("No inode table prefetch advice was issued")}}}st();qe();Xe();Ne();rn();qe();Ne();Mt();import{spawn as Fl}from"node:child_process";import{once as Pl}from"node:events";import{createReadStream as Bl,createWriteStream as Ha,mkdtempSync as Dl,rmSync as $a,statSync as Il}from"node:fs";import{availableParallelism as Ga,tmpdir as Ul}from"node:os";import*as Ei from"node:path";import{Readable as Wl}from"node:stream";import{finished as zl,pipeline as Hl}from"node:stream/promises";var bt=1048576,vi=16*bt,$l=128*bt;function qa(e,t){if(e==="gzip")return null;let r=process.env.FAST_CACHE_STREAM_FRAME_BYTES;if(r!==void 0&&r!==""){let a=Number(r);if(!Number.isFinite(a)||a<=0)return null;return Math.max(4096,Math.floor(a))}let n=process.env.FAST_CACHE_STREAM_FRAME_MIB;if(n===void 0||n==="")return null;let i=n.trim().toLowerCase();if(i==="0"||i==="off"||i==="false")return null;if(i==="dynamic"){if(!t||t.entriesScanned===0||t.observedBytes===0)return null;if(!t.truncated){if(t.observedBytes<vi)return null;let a=Math.max(vi,Math.min($l,t.observedBytes/8));return Math.max(vi,Math.round(a/bt)*bt)}if(t.largeFileFraction>=.25)return 16*bt;if(t.largeFileFraction<=.05)return 64*bt;return 32*bt}let s=Number(n);if(!Number.isFinite(s)||s<=0)return null;return Math.max(4096,Math.round(s*bt))}function Va(){let e=Number(process.env.FAST_CACHE_STREAM_FRAME_CONCURRENCY);if(Number.isFinite(e)&&e>0)return Math.min(8,Math.floor(e));let t=typeof Ga==="function"?Ga():1;return Math.max(1,Math.min(4,t-1))}async function Gl(e,t,r,n){let i=Mn(r,{threads:n});if(i){let a=Fl("zstd",i,{stdio:["pipe","pipe","pipe"]}),o=Ha(t,{highWaterMark:1048576});a.stdout.pipe(o);let c=[];a.stderr.on("data",(u)=>c.push(u)),a.stdin.on("error",()=>{return}),o.on("error",()=>{return});let l=new Promise((u,m)=>{a.on("error",m),a.on("exit",(b)=>{if(b===0)u();else m(Error(`stream frame zstd exited ${b??"signal"}: ${Buffer.concat(c).toString("utf8").slice(-500)}`))})}),d;try{for(let u of e)if(!a.stdin.write(u))await Pl(a.stdin,"drain");a.stdin.end()}catch(u){d=u,a.stdin.destroy(u)}try{await l,await zl(o)}catch(u){throw o.destroy(),u}if(d)throw d;return}let s=Ur(r,{threads:n});await Hl(Wl.from(e,{objectMode:!1}),s,Ha(t,{highWaterMark:1048576}))}async function*Ya(e,t,r,n){let i=Math.max(1,Math.floor(n)),s=Math.max(i+2,4),a=Dl(Ei.join(Ul(),"fast-cache-streamframes-")),o=[],c=[],l=0,d=0,u=0,m=!1,b=!1,y,k,g,h,v=()=>{let W=k;k=void 0,W?.()},A=()=>{if(l<i)return Promise.resolve();return new Promise((W)=>{g=W})},E=()=>{l--;let W=g;g=void 0,W?.()},S=()=>{if(o.length<s)return Promise.resolve();return new Promise((W)=>{h=W})},M=()=>{if(o.length<s){let W=h;h=void 0,W?.()}},C=(W,H)=>{let L=u++,U=Ei.join(a,`${L}.zst`);if(l++,l>d)d=l;let ce=process.env.FAST_CACHE_STREAM_FRAME_ZSTD_THREADS??"1",K=(async()=>{try{await Gl(W,U,t,ce);let te=Il(U).size;if(te<=0)throw Error(`stream frame ${L} compressed to zero bytes`);return{index:L,file:U,bytes:te,uncompressedBytes:H}}finally{E()}})();K.catch(()=>{return}),c.push(K),o.push({index:L,promise:K}),v()},j=(async()=>{try{let W=[],H=0;for await(let L of e){if(m)break;if(L.byteLength===0)continue;let U=0;while(U<L.byteLength){if(m)break;if(H===0&&l>=i)await A();if(m)break;let ce=Math.min(L.byteLength-U,r-H);if(W.push(L.subarray(U,U+ce)),H+=ce,U+=ce,H>=r){if(o.length>=s)await S();if(m)break;let K=W,te=H;W=[],H=0,ye("archive.uncompressed",te),C(K,te)}}}if(!m&&H>0){if(o.length>=s)await S();if(!m){let L=W,U=H;W=[],H=0,ye("archive.uncompressed",U),C(L,U)}}}catch(W){y=W}finally{b=!0,v()}})(),x=0,J=0,G=0;try{yield rt({t:"FCA",v:1});while(!0){if(o.length>0){let W=o.shift();M();let H=await W.promise;if(process.env.TRACE_STREAM_FRAMES)console.error("consumer job",W.index,H.bytes);x++,J+=H.bytes,G+=H.uncompressedBytes,yield rt({t:"f",k:"chunk",n:H.bytes});let L=Bl(H.file);for await(let U of L)yield U;$a(H.file,{force:!0});continue}if(b){if(y)throw y;break}await new Promise((W)=>{k=W})}yield rt({t:"end"})}finally{m=!0;let W=g;g=void 0,W?.();let H=h;if(h=void 0,H?.(),v(),await j.catch(()=>{return}),await Promise.allSettled(c),$a(a,{recursive:!0,force:!0}),f("streamFrames",x),f("streamFrameTargetBytes",r),f("streamFrameConcurrencyLimit",i),f("streamFrameConcurrencyMax",d),f("streamFrameSpoolBytes",J),f("streamFrameUncompressedBytes",G),x>0)f("framedArchive",!0)}}Ne();import{closeSync as ql,constants as Ja,lstatSync as Vl,openSync as Yl,readdirSync as Kl,readSync as Jl}from"node:fs";import*as ja from"node:path";import{constants as jl,zstdCompressSync as Xl}from"node:zlib";var Zl=1048576,Ql=8388608,eu=Ja.O_NOFOLLOW??0;function mn(e,t){let r=process.env[e];if(r===void 0)return t;let n=Number(r);return Number.isFinite(n)&&n>0?n:t}function pn(e,t={}){return{enabled:!1,level:3,threads:"default",skipped:e,entriesScanned:0,observedBytes:0,largeFileFraction:0,sampledFiles:0,sampleBytes:0,ratioL1:1,ratioL3:1,compressMsL1:0,compressMsL3:0,predictedMsL1:0,predictedMsL3:0,scanMs:0,readMs:0,compressMs:0,totalMs:0,truncated:!1,...t}}function Ka(e,t){if(e.length===0)return{bytes:0,ms:0};let r=e.length===1?e[0]:Buffer.concat(e),n=performance.now();return{bytes:Xl(r,{params:{[jl.ZSTD_c_compressionLevel]:t}}).byteLength,ms:performance.now()-n}}function Xa(e){if(process.env.FAST_CACHE_ADAPTIVE_COMPRESSION==="0")return pn("disabled");if(e.length===0)return pn("no-roots");let t=Math.floor(mn("FAST_CACHE_ADAPTIVE_SCAN_LIMIT",1024)),r=Math.max(1,Math.floor(mn("FAST_CACHE_ADAPTIVE_SAMPLE_FILES",8))),n=Math.max(4096,Math.floor(mn("FAST_CACHE_ADAPTIVE_SAMPLE_BYTES",131072))),i=mn("FAST_CACHE_ADAPTIVE_UPLOAD_MBPS",60),s=performance.now(),a=performance.now(),o=[],c=[...e].reverse(),l=0,d=0,u=0,m=!1;while(c.length>0&&l<t){let P=c.pop(),T;try{T=Kl(P)}catch{continue}for(let _ of T){if(l>=t){m=!0;break}let D=ja.join(P,_),R;try{R=Vl(D)}catch{continue}if(l++,R.isDirectory())c.push(D);else if(R.isFile()){if(o.push({path:D,size:R.size}),d+=R.size,R.size>=Zl)u+=R.size}}}if(c.length>0)m=!0;let b=performance.now()-a;if(o.length===0||d<Ql)return pn("small-or-empty",{entriesScanned:l,observedBytes:d,largeFileFraction:d?u/d:0,scanMs:b,totalMs:performance.now()-s,truncated:m});o.sort((P,T)=>T.size-P.size);let y=[];if(o.length<=r)y.push(...o);else{let P=Math.max(1,Math.ceil(r/2));for(let R=0;R<P;R++)y.push(o[R]);let T=r-y.length,_=P,D=o.length-_;for(let R=0;R<T&&D>0;R++){let X=_+Math.min(D-1,Math.floor((R+.5)*D/T));y.push(o[X])}}let k=performance.now(),g=[],h=0;for(let P of y){if(P.size<=0)continue;let T=[],_=P.size<=n?[0]:P.size<=n*3?[0,Math.max(0,P.size-n)]:[0,Math.floor(P.size/2-n/2),Math.max(0,P.size-n)],D=new Set,R=-1;try{R=Yl(P.path,Ja.O_RDONLY|eu);for(let X of _){if(D.has(X)||X<0||X>=P.size)continue;D.add(X);let ie=Math.min(n,P.size-X);if(ie<=0)continue;let me=Buffer.allocUnsafe(ie),de=0;try{while(de<ie){let we=Jl(R,me,de,ie-de,X+de);if(we<=0)break;de+=we}}catch{continue}if(de>0)T.push(de===me.length?me:me.subarray(0,de)),h+=de}}catch{}finally{if(R>=0)ql(R)}if(T.length>0)g.push({size:P.size,chunks:T,bytes:T.reduce((X,ie)=>X+ie.byteLength,0)})}let v=performance.now()-k;if(h===0||g.length===0)return pn("no-samples",{entriesScanned:l,observedBytes:d,largeFileFraction:d?u/d:0,scanMs:b,readMs:v,totalMs:performance.now()-s,truncated:m});let A=performance.now(),E=0,S=0,M=0,C=0,j=0,x=0,J=0;for(let P of g){let T=Ka(P.chunks,1),_=Ka(P.chunks,3);x+=T.ms,J+=_.ms,E+=T.bytes,S+=_.bytes;let D=Math.max(1,P.size);M+=T.bytes/P.bytes*D,C+=_.bytes/P.bytes*D,j+=D}let G=performance.now()-A,W=M/j,H=C/j,L=h/Math.max(x,.05),U=h/Math.max(J,.05),ce=i*1024*1024/1e3,K=Math.max(d/L,d*W/ce),te=Math.max(d/U,d*H/ce),N=d?u/d:0,O=N>=.7;return{enabled:!0,level:H>=.95?1:3,threads:O?"all":"default",entriesScanned:l,observedBytes:d,largeFileFraction:N,sampledFiles:g.length,sampleBytes:h,ratioL1:W,ratioL3:H,compressMsL1:x,compressMsL3:J,predictedMsL1:K,predictedMsL3:te,scanMs:b,readMs:v,compressMs:G,totalMs:performance.now()-s,truncated:m}}function Si(e,t){if(!Re())return;if(!e){f("adaptiveCompression","disabled");return}if(f("adaptiveCompression",e.enabled?"sampled":e.skipped??"skipped"),f("adaptiveSamplingMs",e.totalMs),f("adaptiveScanMs",e.scanMs),f("adaptiveReadMs",e.readMs),f("adaptiveCompressMs",e.compressMs),f("adaptiveEntriesScanned",e.entriesScanned),f("adaptiveTruncated",e.truncated),f("adaptiveObservedBytes",e.observedBytes),f("adaptiveLargeFileFraction",e.largeFileFraction),f("adaptiveSampledFiles",e.sampledFiles),f("adaptiveSampleBytes",e.sampleBytes),e.enabled)f("adaptiveRatioL1",e.ratioL1),f("adaptiveRatioL3",e.ratioL3),f("adaptiveCompressMsL1",e.compressMsL1),f("adaptiveCompressMsL3",e.compressMsL3),f("adaptivePredictedMsL1",e.predictedMsL1),f("adaptivePredictedMsL3",e.predictedMsL3),f("adaptiveChosenLevel",e.level),f("adaptiveChosenThreads",e.threads);if(t)f("adaptiveCompressionMethod",t)}Mt();var dt=1048576;function tu(e){if(!e||e.length===0)throw new He("Path Validation Error: At least one directory or file path is required")}function ru(e){if(e.length>512)throw new He(`Key Validation Error: ${e} cannot be larger than 512 characters.`);if(!/^[^,]*$/.test(e))throw new He(`Key Validation Error: ${e} cannot contain commas.`)}function nu(e){let t=Number(process.env.CACHE_UPLOAD_CHUNK_SIZE),r=e;if(Number.isFinite(t)&&t>0)r=Math.min(128*dt,t*dt);return Math.max(1,r??32*dt)}function Za(){let e=Number(process.env.CACHE_UPLOAD_CONCURRENCY);if(Number.isFinite(e)&&e>0)return Math.min(64,Math.floor(e));return 8}async function eo(e,t,r={},n=!1){try{return await iu(e,t,r,n)}finally{ga()}}async function iu(e,t,r,n){xe("save.setup"),tu(e),ru(t);let i=Ht();if(!Vi(i))return ke(`Cache save skipped: the effective cache-mode '${i}' does not permit writes.`),Ee(`Skipped save for paths [${e.join(", ")}] with key '${t}'.`),-1;let s=zt();Ee(`Cache service version: ${s}`);let a=on(),o=Yt();ve("save.setup"),xe("save.resolve");let c=await Rs(e,o);if(ve("save.resolve"),Ee("Cache Paths:"),Ee(JSON.stringify(c.names)),c.roots.length===0)throw Error("Path Validation Error: Path(s) specified in the action for caching do(es) not exist, hence no cache is being saved.");let l=performance.now(),d=-1,u={entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0};if(s==="v2"){let m=parseInt(process.env.FAST_CACHE_UPLOAD_BLOCK_SIZE??String(4*dt),10),b=Math.max(4*dt,Number.isFinite(m)?m:4*dt),y=!1;try{y=ea(c.roots,Math.floor(b*.9))}catch{y=!1}if(f("uploadPreconnectEligible",y),y||process.env.FAST_CACHE_PRECONNECT_ALL==="1")ma();xe("save.reserve");let k=Ta(t,e,a,n),g=k.then((A)=>(ve("save.reserve"),new fi(A.uploadUrl,{blockSize:b,concurrency:Za(),startedAt:l}))),h=await Qa(c.roots,o,a,g,(A)=>{u=A}),v=await k;xe("save.finalize"),d=await Ra(t,v.version,h.size),ve("save.finalize"),ke(`Cache Size: ~${Math.round(h.size/dt)} MB (${h.size} B)`)}else{xe("save.reserve");let m=await _a(t,e,a,n);ve("save.reserve");let b=new hi(Ma(m.cacheId),{token:mt(),uploadChunkSize:nu(r.uploadChunkSize),concurrency:Za()}),y=await Qa(c.roots,o,a,b,(k)=>{u=k});xe("save.commit"),await xa(m.cacheId,y.size),ve("save.commit"),ke(`Cache Size: ~${Math.round(y.size/dt)} MB (${y.size} B)`),ke("Cache saved successfully"),d=m.cacheId}return f("cacheId",d),f("compression",a),f("tarEntries",u.entries),f("tarFiles",u.files),f("tarSymlinks",u.symlinks),f("tarHardlinks",u.hardlinks),f("saveWallMs",performance.now()-l),d}async function Qa(e,t,r,n,i){let s={workspace:t,roots:e,onEntry:kn()?(()=>{let y=0;return()=>{if(++y%1e4===0)Ee(`Packing ${y} entries so far`)}})():void 0,onFileBytes:(y)=>ye("archive.read",y),onStats:i},a=null;if(r==="gzip")_n(null),Si(null,r);else xe("save.adaptiveSample"),a=Xa(e),ve("save.adaptiveSample"),Si(a,r),_n(a);let o;if(n instanceof Promise)n.catch(()=>{return});let c=r==="gzip"?null:qa(r,a),l=null,d;if(c!==null)d=Ya(ni(s,null),r,c,Va());else l=r==="gzip"?null:Ar(s),d=sa(s,r,l);let u=d??ss(ni(s,l),r,(y)=>ye("archive.uncompressed",y)),m=d||r==="gzip"?u:async function*(){let y=u[Symbol.asyncIterator](),k=!1;try{let g=await y.next();if(k=g.done===!0,yield sn,!g.done){yield g.value;for(;;){let h=await y.next();if(h.done){k=!0;break}yield h.value}}}finally{if(!k)await y.return?.().catch(()=>{return})}}();xe("save.upload");let b=0;try{for await(let y of m){if(o??=await n,b+=y.byteLength,b>Ki)throw Error(`Cache size of ~${Math.round(b/dt)} MB (${b} B) is over the 10GB limit, not saving cache.`);await o.write(y,{owned:!0})}return await(o??await n).finish()}finally{if(ve("save.upload",{bytes:b}),b>0)f("uploadedBytes",b)}}Xe();var no="path",io="key",su="restore-keys",au="upload-chunk-size",so="enableCrossOsArchive",ou="fail-on-cache-miss",cu="lookup-only",to="cache-hit",du="cache-primary-key",lu="cache-matched-key",Ci="CACHE_KEY",_i="CACHE_RESULT",uu="GITHUB_REF";class yn{saveState(e,t){Bi(e,t)}getState(e){return Di(e)}}class wn{saveState(e,t){if(e===Ci)cr(du,t);else if(e===_i&&t)cr(lu,t)}getState(){return""}}function Ai(e,t){let r=[];for(let n of Ut(e,t).split(`
`)){let i=n.startsWith("!")?"!"+n.slice(1).trim():n.trim();if(i)r.push(i)}return r}function gn(e){return Ut(e).toLowerCase()==="true"}function ao(e,t){return t.localeCompare(e,void 0,{sensitivity:"accent"})===0}function oo(){if(process.env[uu])return!0;return ze("Caching requires a branch or tag ref."),!1}function fu(e){let r=e?.message??String(e);if(e instanceof pt)ze(`Failed to save cache: ${r}`);else if(e instanceof $e)ke(`Cache save was not reserved: ${r}`);else if(e instanceof fr)ze(`Failed to finalize cache: ${r}`);else if(e instanceof fe&&(e.statusCode??0)>=500)lr(`Failed to save cache: ${r}`);else ze(`Failed to save cache: ${r}`)}var ro=(e)=>{ze(`Uncaught exception during cache save: ${e?.message??String(e)}`)};function hu(){if(!process.listeners("uncaughtException").includes(ro))process.on("uncaughtException",ro)}async function xi(e,t=!1,r={}){try{return await mu(e,r)}catch(n){if(Or(n instanceof Error?n:String(n)),t)process.exit(1)}}async function mu(e,t){let r=t.isCacheFeatureAvailable??Sn,n=t.restoreCache??za;if(!await r()){ze("Cache service is not available. Skipping restore."),cr(to,"false");return}if(!oo())return;let i=Ut(io,{required:!0});e.saveState(Ci,i);let s=Ai(no,{required:!0}),a=Ai(su),o=gn(cu),c=gn(ou),l=gn(so),d=await n(s,i,a,{lookupOnly:o},l);if(!d){if(c)throw Error(`No cache entry was found for key: ${i}`);else ke(`Cache not found for key: ${i}`);return}e.saveState(_i,d);let u=ao(i,d);return cr(to,u?"true":"false"),ke(u?`Cache hit for: ${d}`:`Cache hit for restore-key: ${d}`),d}async function Mi(e,t={}){hu();try{return await pu(e,t)}catch(r){return fu(r),-1}}async function pu(e,t){let r=t.isCacheFeatureAvailable??Sn,n=t.saveCache??eo;if(xe("save.lifecycle"),!await r()){ve("save.lifecycle"),ze("Cache service is not available. Skipping save.");return}if(!oo()){ve("save.lifecycle");return}let i=e.getState(Ci)||Ut(io);if(!i){ve("save.lifecycle"),ke("No cache key was found. Skipping save.");return}let s=e.getState(_i);if(s&&ao(i,s)){ve("save.lifecycle"),ke(`Cache hit occurred on the primary key ${i}. Not saving cache.`);return}let a=Ai(no,{required:!0}),o=gn(so),c=Pi(au);ve("save.lifecycle");let l=await n(a,i,{uploadChunkSize:c},o);if(l!==-1)ke(`Cache saved successfully (id ${l}).`);return l}async function co(e){Wi();try{switch(e){case"restore":await xi(new yn,!1);break;case"restore-only":await xi(new wn,!1);break;case"save":await Mi(new yn);break;case"save-only":await Mi(new wn);break;default:Or(`Unknown cache action mode: ${e}`)}}finally{zi()}return Ii()?1:0}function lo(e=process.argv){let t=e[2]??process.env.FAST_CACHE_MODE??"restore";if(t==="restore"||t==="save"||t==="restore-only"||t==="save-only")return t;throw Error(`Unknown cache action mode: ${t}`)}var wu=process.env.FAST_CACHE_STARTUP_TRACE==="1",Li=(e)=>{if(wu)process.stderr.write(`[startup] cli ${e} t=${process.uptime().toFixed(3)}s
`)};Li("entry");async function bu(){let e=process.argv.indexOf("--write-fragment");if(e>=0){let n=process.argv[e+1],i=process.argv[e+2],s=process.argv.slice(e+3);await Promise.resolve().then(() => fo());await uo(n,i,s);return}let t=process.argv[1];process.env.FAST_CACHE_FRAGMENT_SCRIPT=t&&/\.[cm]?[jt]s$/.test(t)?t:"",process.env.FAST_CACHE_FRAGMENT_READY="1",Li("before runMain");let r=await co(lo());Li("after runMain"),process.exit(r)}bu().catch((e)=>{console.error(e),process.exit(1)});
