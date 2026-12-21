var be=(e,t,r)=>()=>{if(e)try{t=e(e=0)}catch(n){r=[n]}if(r)throw r[0];return t};import{appendFileSync as Rn}from"node:fs";import{randomUUID as fa}from"node:crypto";function ha(e){return`INPUT_${e.replace(/ /g,"_").toUpperCase()}`}function je(e){return e.replace(/%/g,"%25").replace(/\r/g,"%0D").replace(/\n/g,"%0A")}function Nn(e){return je(e).replace(/:/g,"%3A").replace(/,/g,"%2C")}function Fn(e,t,r){if(!e)return!1;if(r.includes(`
`)||r.includes("\r")){let n=`ghadelimiter_${fa()}`;Rn(e,`${t}<<${n}
${r}
${n}
`,"utf8")}else Rn(e,`${t}=${r}
`,"utf8");return!0}function Xe(e,t){let r=process.env[ha(e)]??"";if(t?.trimWhitespace!==!1)r=r.trim();if(t?.required&&!r)throw Error(`Input required and not supplied: ${e}`);return r}function Pn(e){let t=parseInt(Xe(e),10);return isNaN(t)||t<0?void 0:t}function pt(e,t){if(!Fn(process.env.GITHUB_OUTPUT,e,t))process.stdout.write(`::set-output name=${Nn(e)}::${je(t)}
`)}function Bn(e,t){if(!Fn(process.env.GITHUB_STATE,e,t))process.stdout.write(`::save-state name=${Nn(e)}::${je(t)}
`)}function Dn(e){return process.env[`STATE_${e}`]??""}function gt(e){if(e)process.stdout.write(`::add-mask::${je(e)}
`)}function Er(){return process.env.RUNNER_DEBUG==="1"}function te(e){process.stdout.write(`${e}
`)}function ie(e){if(Er())process.stdout.write(`${e}
`)}function le(e){process.stdout.write(`::warning::${je(e)}
`)}function yt(e){process.stdout.write(`::error::${je(e)}
`)}function Bt(e){On=!0,yt(e instanceof Error?e.message:e)}function In(){return On}var On=!1;var Me=()=>{};import{appendFileSync as ma}from"node:fs";function It(){try{return process.memoryUsage.rss()}catch{return 0}}function ce(){return Te}function zn(){if(!Te)return;Cr=performance.now(),Un=process.cpuUsage(),We=It(),Dt.clear(),Sr.length=0;for(let e of Object.keys(He))delete He[e];wt??=setInterval(()=>{let e=It();if(e>We)We=e},50),wt.unref?.()}function ae(e){if(!Te)return;Dt.set(e,performance.now())}function re(e,t){if(!Te)return;let r=Dt.get(e);if(r===void 0)return;Dt.delete(e);let n=performance.now();if(Sr.push({name:e,startMs:r,endMs:n,bytes:t?.bytes,meta:t?.meta}),t?.bytes!==void 0)He[e]=(He[e]??0)+t.bytes;if(t?.meta)Object.assign(Ze,t.meta)}function se(e,t){if(Te)He[e]=(He[e]??0)+t}function m(e,t){if(Te)Ze[e]=t}function ke(e){if(Te)Ze[`mark.${e}Ms`]=Math.round((performance.now()-Cr)*10)/10}function ve(e){if(Te&&Ze[`mark.${e}Ms`]===void 0)ke(e)}function Wn(){if(!Te)return;let e=It();if(e>We)We=e;let t=process.cpuUsage(Un),r=performance.now()-Cr;try{let a=process.memoryUsage();Ze.memoryEnd={heapUsed:a.heapUsed,heapTotal:a.heapTotal,external:a.external,arrayBuffers:a.arrayBuffers,rss:a.rss}}catch{}let n={};for(let a of Sr){let o=(a.endMs??performance.now())-a.startMs;n[a.name]=(n[a.name]??0)+o}let i={wallMs:r,cpuUserMs:t.user/1e3,cpuSystemMs:t.system/1e3,peakRssBytes:We,spans:n,bytes:{...He},meta:{...Ze}};if(wt)clearInterval(wt),wt=void 0;let s=process.env.FAST_CACHE_METRICS_FILE;if(s)ma(s,`${JSON.stringify(i)}
`,"utf8");ie(`[metrics] wall=${r.toFixed(1)}ms cpu=${(i.cpuUserMs+i.cpuSystemMs).toFixed(1)}ms rss=${Math.round(We/1048576)}MiB`);for(let[a,o]of Object.entries(n).sort((c,l)=>l[1]-c[1]))ie(`[metrics] ${a}=${o.toFixed(1)}ms`);return i}var Te,Sr,He,Ze,Dt,Cr,Un,We,wt;var oe=be(()=>{Me();Te=!!process.env.FAST_CACHE_METRICS_FILE||process.env.FAST_CACHE_METRICS==="1"||process.env.RUNNER_DEBUG==="1",Sr=[],He={},Ze={},Dt=new Map,Cr=performance.now(),Un=process.cpuUsage(),We=It()});var Vn="1.0",qn=10737418240,Jn="github.actions.results.api.v1.CacheService",tt="@actions/cache-6.2.0",jn=2,Xn=5e3,Zn="cache read denied:",Qn="cache write denied:";var pe=()=>{};var ue,fe,Pe,xr,bt,Q,U;var Ee=be(()=>{ue=class ue extends Error{name="ValidationError"};fe=class fe extends Error{name="ReserveCacheError"};Pe=class Pe extends fe{name="CacheWriteDeniedError"};xr=class xr extends Error{name="CacheReadDeniedError"};bt=class bt extends Error{name="FinalizeCacheError"};Q=class Q extends Error{name="HttpError";statusCode;constructor(e,t){super(e),this.statusCode=t}};U=class U extends Error{name="ArchiveError"}});import{constants as Wt,createGunzip as ga,createGzip as ya,createZstdCompress as ei,createZstdDecompress as wa,zstdCompressSync as ba}from"node:zlib";import{Transform as ka}from"node:stream";import{spawn as va,spawnSync as Ea}from"node:child_process";import{availableParallelism as ti,cpus as Sa}from"node:os";function ri(e){if(e.length>=4){if(e[0]===40&&e[1]===181&&e[2]===47&&e[3]===253)return"zstd";if(e[0]>=80&&e[0]<=95&&e[1]===42&&e[2]===77&&e[3]===24)return"zstd";if(e[0]===31&&e[1]===139)return"gzip"}return"tar"}function $t(e,t=!1){switch(e){case"zstd":{let r={chunkSize:524288,readableHighWaterMark:524288,writableHighWaterMark:4194304,params:{[Wt.ZSTD_d_windowLogMax]:29}};return wa(r)}case"gzip":return ga();case"tar":return}}function ni(e,t){if(e==="gzip")return ya({level:Aa(t)});let r=process.env.FAST_CACHE_ZSTD_WORKERS,n=r!==void 0?Math.max(0,parseInt(r,10)||0):0,i=process.env.FAST_CACHE_ZSTD_JOB_SIZE,s=i!==void 0?Math.max(0,parseInt(i,10)||0):0,a={level:t??3};if(n>0){let o={[Wt.ZSTD_c_nbWorkers]:n};if(s>0)o[Wt.ZSTD_c_jobSize]=s;a.params=o}try{return ei(a)}catch{return ei({level:t??3})}}function Ca(){if(process.env.FAST_CACHE_ZSTD_PROCESS==="0")return!1;if(typeof Bun<"u"&&typeof Bun.which==="function")return Bun.which("zstd")!==null;try{return Ea("zstd",["--version"],{stdio:"ignore",timeout:5e3}).status===0}catch{return!1}}function Lr(e){Ar=e&&e.enabled?e:null}function Mr(){let e=process.env.FAST_CACHE_ZSTD_LEVEL;if(e!==void 0){let t=parseInt(e,10);if(Number.isFinite(t))return Math.max(1,Math.min(22,t))}return Ar?.level??3}function _a(){let e=typeof ti==="function"?ti():Sa().length;if(process.platform==="darwin")return"0";return e>=3?String(e-1):"0"}function xa(){let e=process.env.FAST_CACHE_ZSTD_LONG;if(e===void 0||e==="")return[];let t=Number(e);if(!Number.isFinite(t)||t<=0||t>31)return[];return[`--long=${Math.floor(t)}`]}function Tr(e,t={}){if(e==="gzip"||!Ca())return null;let r=t.level??Mr(),n=t.threads??process.env.FAST_CACHE_ZSTD_THREADS;if(n===void 0)n=Ar?.threads==="all"?"0":_a();return["-q",`-${r}`,`-T${n}`,...xa()]}function Ht(e,t={}){let r=Tr(e,t);if(r)return new ii(r);let n=t.level??Mr();return ni(e,e==="gzip"?void 0:n)}function Aa(e){if(e===void 0)return 6;return Math.max(0,Math.min(9,e))}function rt(e){return new Promise((t,r)=>{let n=!1,i=()=>{e.off("drain",a),e.off("error",o)},s=(c)=>{if(n)return;if(n=!0,i(),c)r(c);else t()},a=()=>s(),o=(c)=>s(c);if(e.once("drain",a),e.once("error",o),!e.writableNeedDrain){s();return}queueMicrotask(()=>{if(!e.writableNeedDrain)s()})})}async function*si(e,t,r){if(t==="gzip"){yield*$e(e,t,r,Ht);return}let n=e[Symbol.asyncIterator](),i=[],s=0,a=!1,o=!1;try{while(s<La){let l=await n.next();if(l.done){a=!0;break}i.push(l.value),s+=l.value.byteLength}if(a){o=!0;let l=Buffer.concat(i);i.length=0;let d=ba(l,{params:{[Wt.ZSTD_c_compressionLevel]:Mr()}});if(r?.(l.byteLength),d.byteLength>0)yield d;return}async function*c(){for(let l=0;l<i.length;l++)yield i[l];i.length=0;for(;;){let l=await n.next();if(l.done){o=!0;return}yield l.value}}yield*$e(c(),t,r,Ht)}finally{if(!o)await n.return?.().catch(()=>{return})}}async function*$e(e,t,r,n=ni){let i=n(t),s=67108864,a=[],o=0,c=!1,l,d,u=!1,p=!1,h;i.on("data",(f)=>{if(a.push(f),o+=f.byteLength,o>=67108864)c=!0;d?.()}),i.on("error",(f)=>{h=f,u=!0,c=!1,l?.(),l=void 0,d?.()}),i.on("end",()=>{if(!p&&!h)h=Error("compression stream ended before the input was fully written");u=!0,c=!1,l?.(),l=void 0,d?.()});let w=0,y=0,g=(async()=>{try{let f=e[Symbol.asyncIterator]();while(!0){let b=performance.now(),E=await f.next();if(w+=performance.now()-b,E.done)break;let k=E.value;r?.(k.byteLength);while(c)await new Promise((T)=>{l=T});let S=performance.now();if(!i.write(k))await rt(i);y+=performance.now()-S}p=!0,i.end(),m("compressSourceWaitMs",w),m("compressWriteMs",y)}catch(f){i.destroy(f)}})();try{while(!0){while(a.length){let f=a.shift();if(o-=f.byteLength,c&&o<=33554432){c=!1;let b=l;l=void 0,b?.()}yield f}if(u)break;await new Promise((f)=>{d=f})}if(await g,h)throw h}finally{if(c=!1,l?.(),l=void 0,!u)i.destroy();await g.catch(()=>{return})}}var ii,Ar=null,La=3145728;var Ge=be(()=>{pe();oe();ii=class ii extends ka{child;constructor(e){super(),this.child=va("zstd",e,{stdio:["pipe","pipe","ignore"]}),this.child.stdout.on("data",(t)=>{if(!this.push(t))this.child.stdout.pause()}),this.child.on("error",(t)=>this.destroy(t)),this.child.stdin.on("error",(t)=>this.destroy(t))}_read(){this.child.stdout?.resume()}_transform(e,t,r){if(this.child.stdin.write(e))r();else this.child.stdin.once("drain",()=>r())}_flush(e){this.child.stdin.end(),this.child.stdout.once("end",()=>e())}_destroy(e,t){try{this.child.kill("SIGTERM")}catch{}t(e)}}});function vt(e,t,r){if(e[t]===0)return"";let n=t,i=t+r;while(n<i&&e[n]!==0)n++;return e.toString("utf8",t,n)}function ge(e,t,r){if(e[t]&128){let a=(e[t]&64)!==0?-1:0;for(let o=t;o<t+r;o++){let c=o===t?e[o]&127:e[o];a=a*256+c}return a}let n=t+r;while(t<n&&(e[t]===0||e[t]===32))t++;while(n>t&&(e[n-1]===0||e[n-1]===32))n--;let i=0;for(let s=t;s<n;s++){let a=e[s]-48;if(a<0||a>7){let o=parseInt(e.toString("ascii",t,n),8);return Number.isNaN(o)?0:o}i=i*8+a}return i}function ai(e,t=0,r=!0){if(e.length<P)throw new U("Tar header is shorter than 512 bytes");if(r){let c=ge(e,148,8),l=0,d=0;for(let u=0;u<P;u++){let p=u>=148&&u<156?32:e[u];l+=p,d+=p>127?p-256:p}if(c!==l&&c!==d)throw new U(`Tar header checksum mismatch at offset ${t}: expected ${c}, got ${l}`)}let n=vt(e,0,100),i=vt(e,345,155),s=i?`${i}/${n}`:n,a=String.fromCharCode(e[156]||48),o;switch(a){case"0":case"\x00":case"7":o="file";break;case"1":o="hardlink";break;case"2":o="symlink";break;case"3":o="char";break;case"4":o="block";break;case"5":o="dir";break;case"6":o="fifo";break;case"S":o="file";break;case"x":o="pax";break;case"g":o="globalPax";break;case"L":o="longname";break;case"K":o="longlink";break;default:throw new U(`Unsupported tar type flag '${a}' for entry ${s}`)}return{entry:{name:s,mode:ge(e,100,8)&4095,uid:ge(e,108,8),gid:ge(e,116,8),size:ge(e,124,12),mtime:ge(e,136,12),type:o,linkname:vt(e,157,100),uname:vt(e,265,32),gname:vt(e,297,32),devmajor:ge(e,329,8),devminor:ge(e,337,8),sparse:a==="S"},headerOffset:t}}function Rr(e){if(e.length<P)return!1;for(let t=0;t<P;t++)if(e[t]!==0)return!1;return!0}function Or(e){let t=new Map,r=0;while(r<e.length){let n=r;while(n<e.length&&e[n]!==32)n++;if(n>=e.length)break;let i=parseInt(e.toString("ascii",r,n),10);if(!Number.isFinite(i)||i<=0||r+i>e.length)throw new U("Malformed PAX extended header");let s=e.toString("utf8",n+1,r+i-1),a=s.indexOf("=");if(a>0)t.set(s.slice(0,a),s.slice(a+1));r+=i}return t}function oi(e,t){let r=t.get("path");if(r!==void 0)e.name=r;let n=t.get("linkpath");if(n!==void 0)e.linkname=n;let i=t.get("size");if(i!==void 0){let d=Number(i);if(!Number.isFinite(d)||d<0)throw new U(`Invalid PAX size '${i}'`);e.size=d}let s=t.get("mtime");if(s!==void 0){let d=Number(s);if(Number.isFinite(d))e.mtime=d}let a=t.get("uid");if(a!==void 0)e.uid=Number(a)||0;let o=t.get("gid");if(o!==void 0)e.gid=Number(o)||0;let c=t.get("uname");if(c!==void 0)e.uname=c;let l=t.get("gname");if(l!==void 0)e.gname=l;if(t.has("GNU.sparse.size")||t.has("GNU.sparse.map")||t.has("GNU.sparse.major"))e.sparse=!0;return e}function Gt(e,t,r,n){if(n.length===0)return;e.write(n,t,r,"utf8")}function Ke(e,t,r,n){let i=8**(r-1)-1,s=n;if(s<0)s=0;else if(s>i)s=i;if(Number.isSafeInteger(s)){let o=s;for(let c=t+r-2;c>=t;c--)e[c]=48+o%8,o=Math.floor(o/8);e[t+r-1]=0;return}let a=s.toString(8).padStart(r-1,"0");e.write(a,t,r-1,"ascii"),e[t+r-1]=0}function Ma(e){let t=0;for(let r=0;r<148;r+=4)t+=e[r]+e[r+1]+e[r+2]+e[r+3];t+=256;for(let r=156;r<P;r+=4)t+=e[r]+e[r+1]+e[r+2]+e[r+3];return t}function Ta(e){let t=Ma(e);for(let r=153;r>=148;r--)e[r]=48+t%8,t=Math.floor(t/8);e[154]=0,e[155]=32}function Et(e,t){Gt(t,0,100,e.name),Ke(t,100,8,e.mode&4095),Ke(t,108,8,e.uid),Ke(t,116,8,e.gid),Ke(t,124,12,e.size),Ke(t,136,12,Math.max(0,Math.floor(e.mtime))),t[156]=Ra(e.type),Gt(t,157,100,e.linkname),t.write("ustar",257,6,"ascii"),t[263]=48,t[264]=48,Gt(t,265,32,e.uname),Gt(t,297,32,e.gname),Ke(t,329,8,e.devmajor),Ke(t,337,8,e.devminor),Ta(t)}function Kt(e){let t=Buffer.alloc(P);return Et(e,t),t}function Ra(e){switch(e){case"file":return 48;case"hardlink":return 49;case"symlink":return 50;case"char":return 51;case"block":return 52;case"dir":return 53;case"fifo":return 54;case"pax":return 120;case"globalPax":return 103;case"longname":return 76;case"longlink":return 75}}function nt(e,t){let r=Buffer.byteLength(e)+Buffer.byteLength(t)+3;while(!0){let n=Buffer.byteLength(String(r))+Buffer.byteLength(e)+Buffer.byteLength(t)+3;if(n===r)break;r=n}return Buffer.from(`${r} ${e}=${t}
`,"utf8")}function St(e){return Buffer.byteLength(e.name)>100||Buffer.byteLength(e.linkname)>100||e.size>8589934591||e.mtime<0||e.mtime>8589934591||e.uid>2097151||e.gid>2097151}function Be(e,t={}){if(!St(e))return{preamble:[],header:Kt(e)};let r=[];if(Buffer.byteLength(e.name)>100)r.push(nt("path",e.name));if(e.linkname.length>0&&Buffer.byteLength(e.linkname)>100)r.push(nt("linkpath",e.linkname));if(e.size>8589934591)r.push(nt("size",String(e.size)));if(e.mtime<0||e.mtime>8589934591)r.push(nt("mtime",String(e.mtime)));if(e.uid>2097151)r.push(nt("uid",String(e.uid)));if(e.gid>2097151)r.push(nt("gid",String(e.gid)));if(r.length===0)return{preamble:[],header:Kt(e)};let n={...e},i=[];if(r.length>0){let s=Buffer.concat(r),o={name:`PaxHeaders/${(t.paxPrefix??"entry").slice(0,80)}`,mode:420,uid:e.uid,gid:e.gid,size:s.length,mtime:e.mtime,type:"pax",linkname:"",uname:e.uname,gname:e.gname,devmajor:0,devminor:0};i.push(Kt(o),s);let c=s.length%P;if(c)i.push(Buffer.alloc(P-c));if(n.name=e.name.slice(0,100),n.linkname=e.linkname.slice(0,100),n.size>8589934591)n.size=0;if(n.mtime<0)n.mtime=0;if(n.uid>2097151)n.uid=0;if(n.gid>2097151)n.gid=0}return{preamble:i,header:Kt(n)}}var P=512,Rl,Ol,De;var Ct=be(()=>{Ee();Rl=20*P,Ol=Buffer.alloc(P);De=Buffer.alloc(P*2)});var Ni=`// Native directory walker for the save path.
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
`;var Oi=()=>{};import{mkdtempSync as _o,opendirSync as xo,rmSync as Ao,writeFileSync as Lo}from"node:fs";import{createRequire as Mo}from"node:module";import{tmpdir as To}from"node:os";import{join as Yr}from"node:path";function Oo(){if(typeof Bun>"u")return!1;if(process.env.FAST_CACHE_NATIVE_WALK==="0")return!1;if(process.platform==="linux"&&(process.arch==="x64"||process.arch==="arm64"))return!0;return process.env.FAST_CACHE_NATIVE_WALK==="1"}function No(e){if(process.env.FAST_CACHE_NATIVE_WALK==="1")return!0;let t=0,r=[...e];while(r.length>0){let n=r.pop(),i;try{i=xo(n)}catch{continue}try{for(;;){let s=i.readSync();if(!s)break;if(t++,t>Pi)return!0;if(s.isDirectory())r.push(Yr(n,s.name))}}catch{}finally{try{i.closeSync()}catch{}}}return t>Pi}function Zt(e){if(!Oo())return;if(e&&e.length>0&&!No(e))return;if(_t!==void 0)return _t??void 0;let t;try{let{cc:r}=Ro("bun:ffi");t=_o(Yr(To(),"fast-cache-"));let n=Yr(t,"walk.c");Lo(n,Ni,{flag:"wx"});let i=r({source:n,symbols:Fo});return _t=Po(i),_t}catch{_t=null;return}finally{if(t)Ao(t,{recursive:!0,force:!0})}}function Po(e){return{symbols:{walkOpen:(t,r,n,i)=>{let s=e.symbols.walkOpen(Buffer.from(`${t}\x00`),(r?1:0)|(n?2:0)|(i?4:0));return s},walkWorkspace:(t,r)=>e.symbols.walkWorkspace(t,Buffer.from(`${r}\x00`)),walkNext:e.symbols.walkNext,walkClose:e.symbols.walkClose,walkCounter:(t,r)=>Number(e.symbols.walkCounter(t,r))}}}function xt(e,t){let r=[],n=new DataView(e.buffer,e.byteOffset,t),i=0;while(i+Fi<=t){let s=n.getUint8(i),a=n.getUint8(i+2),o=n.getUint32(i+4,!0),c=n.getUint32(i+8,!0),l=n.getUint32(i+12,!0),d=n.getUint32(i+16,!0),u=n.getUint32(i+20,!0),p=n.getUint32(i+24,!0),h=n.getUint32(i+32,!0)*4294967296+n.getUint32(i+28,!0),w=n.getUint32(i+40,!0)*4294967296+n.getUint32(i+36,!0),y=n.getUint32(i+48,!0)*4294967296+n.getUint32(i+44,!0),g=n.getInt32(i+56,!0)*4294967296+n.getUint32(i+52,!0),f=i+Fi,b=f+o+1,E=b+p+1;if(E>t)throw Error("Truncated native walk record");let k=e.toString("utf8",f,f+o),S=p?e.toString("utf8",b,b+p):"";r.push({path:k,kind:Bo(s),mode:c,uid:l,gid:d,nlink:u,size:h,ino:w,dev:y,mtime:g,linkname:S,reason:a,errno:s===255?c:0}),i=E}return r}function Bo(e){switch(e){case 0:return"dir";case 1:return"file";case 2:return"symlink";case 3:return"other";case 255:return"error";default:throw Error(`Unknown native walk record kind ${e}`)}}var Ro,Fi=64,Bi,_t,Pi=2048,Fo;var Vr=be(()=>{Oi();Ro=Mo(import.meta.url),Bi={getdentsNs:0,statNs:1,sortNs:2,pathNs:3,openNs:4,readlinkNs:5,getdentsCalls:6,statCalls:7,openCalls:8,closeCalls:9,readlinkCalls:10,records:11,readNs:12,readWaitNs:13,readCalls:14,readBytes:15,encodeNs:16,summaryEntries:17,summaryFiles:18,summaryDirs:19,summarySymlinks:20,summaryHardlinks:21,summaryBytes:22,fstatNs:23,fstatCalls:24,pax:25,paxBytes:26};Fo={walkOpen:{args:["ptr","i32"],returns:"i32"},walkWorkspace:{args:["i32","ptr"],returns:"void"},walkNext:{args:["i32","ptr","i32"],returns:"i32"},walkClose:{args:["i32"],returns:"void"},walkCounter:{args:["i32","i32"],returns:"u64"}}});import{closeSync as Ui,constants as Di,createReadStream as Do,lstatSync as Io,openSync as qr,readdirSync as Uo,readSync as zi,readlinkSync as zo}from"node:fs";import*as X from"node:path";function er(){let e=process.env.FAST_CACHE_PLACEMENT?.trim().toLowerCase();if(!e||e==="0"||e==="off"||e==="none")return null;if(Ii.has(e))return e;throw Error(`Unknown FAST_CACHE_PLACEMENT=${e} (supported: ${[...Ii].join(", ")})`)}function Wi(e){return e.roots.length===1&&!e.linkedFilesOnly&&!e.deferLinkedPath&&!e.reemitParentDirs&&e.emitEnd!==!1}function Ko(e,t){if(X.sep==="/"&&e.startsWith(t)&&e[t.length]==="/")return e.slice(t.length+1);let r=X.relative(t,e),n=r===""?".":r;if(n.startsWith(`..${X.sep}`)||n==="..")n=e;return n.split(X.sep).join("/")}function Hi(e){return e.endsWith("/")?e.replace(/\/+$/,""):e}function At(e){let t=X.posix.basename(Hi(e)).toLowerCase();if(!t||t.startsWith(".")&&t.indexOf(".",1)<0)return"";if(t.endsWith(".d.ts"))return"d.ts";if(t.endsWith(".d.mts")||t.endsWith(".d.cts"))return t.slice(t.lastIndexOf(".",t.length-5)+1);let r=t.lastIndexOf(".");if(r<=0||r===t.length-1)return"";return t.slice(r+1)}function at(e){return X.posix.basename(Hi(e)).toLowerCase()}function Qt(e){if(e<=0)return"000";return String(Math.floor(Math.log2(e))).padStart(3,"0")}function Lt(e,t=8){return String(e).padStart(t,"0")}function Yo(e){let t=performance.now(),r=[],{roots:n,workspace:i}=e,s=(c)=>{r.push({index:r.length,absolute:c.path,name:Ko(c.path,i),kind:c.kind,mode:c.mode,uid:c.uid,gid:c.gid,nlink:c.nlink,size:c.size,ino:c.ino,dev:c.dev,mtime:c.mtime,linkname:c.linkname})},a=Zt(n),o=!1;if(a){o=!0;let c=Buffer.allocUnsafe(262144);try{for(let l of[...n].sort()){let d=a.symbols.walkOpen(l,!1,!1,!1);if(d<0){if(d===-2||d===-20)continue;throw Error(`Cannot walk ${l} (native error ${d})`)}try{a.symbols.walkWorkspace(d,i);for(;;){let u=a.symbols.walkNext(d,c,c.length);if(u===0)break;if(u<0)throw Error(`Cannot walk ${l} (native error ${u})`);for(let p of xt(c,u)){if(p.kind==="error")throw Error(`Cannot access ${p.path}: errno ${-p.errno}`);s({path:p.path,kind:p.kind,mode:p.mode,uid:p.uid,gid:p.gid,nlink:p.nlink,size:p.size,ino:p.ino,dev:p.dev,mtime:p.mtime,linkname:p.linkname})}}}finally{a.symbols.walkClose(d)}}}finally{}}else{let c=[...n].sort().reverse();while(c.length>0){let l=c.pop(),d;try{d=Io(l)}catch(w){let y=w.code;if(y==="ENOENT"||y==="ENOTDIR")continue;throw w}let u=d.mode&Wo,p=u===Ho?"dir":u===$o?"file":u===Go?"symlink":"other",h="";if(p==="symlink")try{h=zo(l)}catch(w){let y=w.code;if(y==="ENOENT"||y==="ENOTDIR")continue;throw w}if(s({path:l,kind:p,mode:d.mode,uid:d.uid,gid:d.gid,nlink:d.nlink,size:d.size,ino:d.ino,dev:d.dev,mtime:Math.floor(d.mtimeMs/1e3),linkname:h}),p==="dir"){let w;try{w=Uo(l)}catch(y){let g=y.code;if(g==="ENOENT"||g==="ENOTDIR"||g==="EACCES")continue;throw y}w.sort();for(let y=w.length-1;y>=0;y--)c.push(X.join(l,w[y]))}}}return{entries:r,metadataMs:performance.now()-t,usedNative:o}}function jr(e){let t=e.map(()=>[]),r=new Map;for(let n of e)if(n.kind==="dir"){let i=X.resolve(n.absolute);if(!r.has(i))r.set(i,n.index)}for(let n of e){let i=X.dirname(X.resolve(n.absolute)),s=new Set;while(i&&i!=="."&&i!=="/"&&!s.has(i)){s.add(i);let a=r.get(i);if(a!==void 0&&a!==n.index)t[n.index].push(a);let o=X.dirname(i);if(o===i)break;i=o}}return t}function Xr(e,t,r){let n=e.length,i=new Int32Array(n),s=Array.from({length:n},()=>[]);for(let u=0;u<n;u++){i[u]=t[u].length;for(let p of t[u])s[p].push(u)}let a=[],o=(u,p)=>{if(r[u]!==r[p])return r[u]<r[p];return u<p},c=(u)=>{a.push(u);let p=a.length-1;while(p>0){let h=p-1>>1;if(!o(a[p],a[h]))break;[a[p],a[h]]=[a[h],a[p]],p=h}},l=()=>{let u=a[0],p=a.pop();if(a.length>0){a[0]=p;let h=0;for(;;){let w=h*2+1,y=w+1,g=h;if(w<a.length&&o(a[w],a[g]))g=w;if(y<a.length&&o(a[y],a[g]))g=y;if(g===h)break;[a[h],a[g]]=[a[g],a[h]],h=g}}return u};for(let u=0;u<n;u++)if(i[u]===0)c(u);let d=[];while(a.length>0){let u=l();d.push(u);for(let p of s[u])if(--i[p]===0)c(p)}if(d.length!==n){let u=new Set(d);for(let p=0;p<n;p++)if(!u.has(p))d.push(p)}return d}function Vo(e){let t=new Map,r=new Map;for(let o of e)r.set(X.resolve(o.absolute),o.index);for(let o of e){let c=X.dirname(X.resolve(o.absolute));if(!r.has(c))continue;let l=t.get(c);if(l)l.push(o.index);else t.set(c,[o.index])}let n=e.filter((o)=>!r.has(X.dirname(X.resolve(o.absolute)))).map((o)=>o.index),i=[],s=(o)=>{if(o.kind==="dir")return`1\x00${at(o.name)}`;return`0\x00${At(o.name)}\x00${at(o.name)}\x00${Qt(o.size)}\x00${o.name}`},a=(o)=>{let c=e[o];if(i.push(o),c.kind!=="dir")return;let l=t.get(X.resolve(c.absolute));if(!l)return;l.sort((d,u)=>{let p=s(e[d]),h=s(e[u]);if(p!==h)return p<h?-1:1;return d-u});for(let d of l)a(d)};for(let o of n)a(o);return i}function qo(e){let t=globalThis.Bun;if(t?.hash?.xxHash32)return t.hash.xxHash32(e)>>>0;let r=2166136261;for(let n=0;n<e.length;n++)r^=e[n],r=Math.imul(r,16777619);return r>>>0}function Jo(e,t){if(t<=0)return[];let r=4096,n=[0,Math.floor(t/3),Math.floor(t*2/3),Math.max(0,t-r)],i=[...new Set(n)],s=[],a=qr(e,Jr);try{for(let o of i){let c=Math.min(r,t-o);if(c<=0)continue;let l=Buffer.allocUnsafe(c),d=zi(a,l,0,c,o);if(d>0)s.push(qo(l.subarray(0,d)))}}finally{Ui(a)}return s.sort((o,c)=>o-c)}function jo(e,t){let r=jr(e),n=Array(e.length),i=[],s=0,a=new Map,o=new Map;for(let y of e){if(y.kind!=="file"||y.size<t)continue;let g=`${y.dev}:${y.ino}`,f=o.get(g);if(f){a.set(y.index,f);continue}let b=Jo(y.absolute,y.size);s+=Math.min(y.size,16384),o.set(g,b),a.set(y.index,b),i.push(y.index)}let c=Array.from({length:e.length},(y,g)=>g),l=(y)=>{let g=y;while(c[g]!==g)c[g]=c[c[g]],g=c[g];return g},d=(y,g)=>{let f=l(y),b=l(g);if(f!==b)c[b]=f};for(let y=0;y<4;y++){let g=y*2,f=new Map;for(let b of i){let E=a.get(b);if(E.length<g+2)continue;let k=`${E[g]},${E[g+1]}`,S=f.get(k);if(S===void 0)f.set(k,b);else d(S,b)}}let u=new Map;for(let y of i){let g=l(y),f=u.get(g);if(f)f.push(y);else u.set(g,[y])}let p=[...u.values()].sort((y,g)=>Math.min(...y)-Math.min(...g)),h=0,w=0;for(let y=0;y<p.length;y++){let g=p[y];if(g.length>1)h+=g.length,w++;g.sort((f,b)=>{let E=e[f],k=e[b];if(E.size!==k.size)return k.size-E.size;let S=at(E.name),T=at(k.name);if(S!==T)return S<T?-1:1;return f-b});for(let f=0;f<g.length;f++)n[g[f]]=`1\x00l\x00${Lt(y)}\x00${Lt(f,4)}\x00${e[g[f]].name}`}for(let y of e){if(n[y.index]!==void 0)continue;if(y.kind==="dir")n[y.index]=`0\x00${y.name}`;else n[y.index]=`1\x00s\x00${Lt(y.index)}\x00${y.name}`}return{order:Xr(e,r,n),sampledBytes:s,similarFiles:h,similarityGroups:w}}function Xo(e,t){if(t==="pass")return{order:e.map((i)=>i.index)};if(t==="dir")return{order:Vo(e)};if(t==="window"){let i=Math.max(2,parseInt(process.env.FAST_CACHE_PLACEMENT_WINDOW??"128",10)||128),s=jr(e),a=e.map((o)=>{let c=Math.floor(o.index/i);if(o.kind==="dir")return`${Lt(c)}\x000\x00${o.name}`;return`${Lt(c)}\x001\x00${At(o.name)}\x00${Qt(o.size)}\x00${at(o.name)}\x00${o.name}`});return{order:Xr(e,s,a)}}if(t==="large"){let i=Math.max(.25,parseFloat(process.env.FAST_CACHE_PLACEMENT_LARGE_MIB??"1")||1),s=jo(e,Math.floor(i*1024*1024));return{order:s.order,sampledBytes:s.sampledBytes,largeFiles:e.filter((a)=>a.kind==="file"&&a.size>=i*1024*1024).length,similarFiles:s.similarFiles,similarityGroups:s.similarityGroups}}let r=jr(e),n=Array(e.length);for(let i of e){if(i.kind==="dir"){n[i.index]=`0\x00${i.name}`;continue}let s=i.name;if(t==="path")n[i.index]=`1\x00${s}`;else if(t==="ext")n[i.index]=`1\x00${At(s)}\x00${s}`;else if(t==="sizeext")n[i.index]=`1\x00${Qt(i.size)}\x00${At(s)}\x00${s}`;else n[i.index]=`1\x00${at(s)}\x00${At(s)}\x00${Qt(i.size)}\x00${s}`}return{order:Xr(e,r,n)}}async function*$i(e){let t=er();if(!t)throw Error("createOrderedTarStream called without FAST_CACHE_PLACEMENT");let{entries:r,metadataMs:n,usedNative:i}=Yo(e),s=performance.now(),a=Xo(r,t),o=performance.now()-s;if(m("orderedPlacement",t),m("orderedMetadataMs",Math.round(n)),m("orderedSortMs",Math.round(o)),m("orderedNativeMetadata",i),m("orderedEntries",r.length),a.sampledBytes!==void 0)m("orderedSampledBytes",a.sampledBytes);if(a.largeFiles!==void 0)m("orderedLargeFiles",a.largeFiles);if(a.similarFiles!==void 0)m("orderedSimilarFiles",a.similarFiles);if(a.similarityGroups!==void 0)m("orderedSimilarityGroups",a.similarityGroups);let c={entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0},l=262144,d=Buffer.alloc(l),u=0,p=function*(){if(u===0)return;let g=d.subarray(0,u);d=Buffer.alloc(l),u=0,yield g},h=function*(g){if(g.byteLength>=l){yield*p(),yield g;return}if(u+g.byteLength>l)yield*p();d.set(g,u),u+=g.byteLength},w=function*(g){if(!St(g)){if(u+P>l)yield*p();d.fill(0,u,u+P),Et(g,d.subarray(u,u+P)),u+=P;return}let f=Be(g,{paxPrefix:X.posix.basename(g.name)||"entry"});for(let b of f.preamble)yield*h(b);yield*h(f.header)},y=new Map;for(let g of a.order){e.signal?.throwIfAborted();let f=r[g],b={name:f.name,mode:f.mode&4095,uid:f.uid,gid:f.gid,size:0,mtime:f.mtime,type:"file",linkname:"",uname:"",gname:"",devmajor:0,devminor:0};if(f.kind==="dir"){let S={...b,name:f.name.endsWith("/")?f.name:`${f.name}/`,type:"dir"};c.entries++,c.directories++,e.onEntry?.(S),yield*w(S);continue}if(f.kind==="symlink"){let S={...b,mode:511,type:"symlink",linkname:f.linkname};c.entries++,c.symlinks++,e.onEntry?.(S),yield*w(S);continue}if(f.kind!=="file")continue;if(f.nlink>1){let S=`${f.dev}:${f.ino}`,T=y.get(S);if(T!==void 0&&T!==f.name){let C={...b,type:"hardlink",linkname:T};c.entries++,c.hardlinks++,e.onEntry?.(C),yield*w(C);continue}if(T===void 0)y.set(S,f.name)}let E={...b,size:f.size,type:"file"};c.entries++,c.files++,e.onEntry?.(E),e.onFileBytes?.(f.size),c.uncompressedBytes+=f.size,yield*w(E);let k=Math.ceil(f.size/P)*P;if(k<=l){if(u+k>l)yield*p();if(f.size>0){let S=qr(f.absolute,Jr);try{let T=0;while(T<f.size){let C=zi(S,d,u+T,f.size-T,null);if(C<=0)break;T+=C}}finally{Ui(S)}}u+=k}else{yield*p();let S=qr(f.absolute,Jr),T=Do(f.absolute,{fd:S,autoClose:!0,highWaterMark:262144}),C=f.size;for await(let W of T){e.signal?.throwIfAborted();let z=W,I=Math.min(z.length,C);if(I>0)C-=I,yield I===z.length?z:z.subarray(0,I);if(C<=0)break}if(T.destroy(),await T.cancel?.().catch(()=>{return}),C>0){let W=Buffer.alloc(Math.min(C,1048576));while(C>0){let z=Math.min(C,W.length);C-=z,yield W.subarray(0,z)}}let G=f.size%P;if(G!==0)yield Buffer.alloc(P-G)}}if(u>0)yield*p();if(e.emitEnd!==!1)yield De;e.onStats?.(c)}var Ii,Wo=61440,Ho=16384,$o=32768,Go=40960,Jr;var Gi=be(()=>{oe();Vr();Ct();Ii=new Set(["pass","dir","window","large","path","ext","sizeext","basename"]);Jr=Di.O_RDONLY|(Di.O_NOFOLLOW??0)});import{closeSync as en,constants as Ki,createReadStream as qi,lstatSync as ot,mkdtempSync as Zo,openSync as tn,opendirSync as Qo,readFileSync as Ji,readdirSync as Tt,readlinkSync as ji,readSync as ec,rmSync as Yi}from"node:fs";import{spawn as tc}from"node:child_process";import{cpus as rc,tmpdir as nc}from"node:os";import{open as ic}from"node:fs/promises";import*as j from"node:path";class Xi{depth;items=[];getters=[];putters=[];closed=!1;error;constructor(e){this.depth=e}async push(e){if(this.closed)throw this.error??Error("queue closed");if(this.getters.length>0){this.getters.shift()(e);return}if(this.items.length<this.depth){this.items.push(e);return}await new Promise((t,r)=>{this.putters.push({item:e,resolve:t,reject:r})})}shift(){if(this.items.length>0){let e=this.items.shift(),t=this.putters.shift();if(t)this.items.push(t.item),t.resolve();return Promise.resolve(e)}if(this.closed)return this.error?Promise.reject(this.error):Promise.resolve(void 0);return new Promise((e)=>this.getters.push(e))}close(e){if(this.closed)return;this.closed=!0,this.error=e;for(let t of this.getters.splice(0))t(void 0);for(let t of this.putters.splice(0))t.reject(e??Error("queue closed"))}}function ct(e,t){if(j.sep==="/"&&e.startsWith(t)&&e[t.length]==="/")return e.slice(t.length+1);let r=j.relative(t,e),n=r===""?".":r;if(n.startsWith(`..${j.sep}`)||n==="..")n=e;return n.split(j.sep).join("/")}function Re(e){return Math.floor(e.mtimeMs/1e3)}function lc(e){return(e&rn)===oc}function Zr(e){return(e&rn)===cc}function uc(e){return(e&rn)===dc}function Mt(e,t){let r=-e,n=fc[r]??"EWALK",i=Error(`Cannot access ${t}: ${n} (errno ${r})`);return i.code=n,i.errno=r,i.path=t,i}function Vi(e){let t=tn(e,rr);try{return Ji(t)}finally{en(t)}}async function hc(e){let t=await ic(e,rr);try{return new Uint8Array(await t.readFile())}finally{await t.close()}}function Zi(e){let t=tn(e,rr);try{return qi(e,{fd:t,autoClose:!0,highWaterMark:262144})}catch(r){throw en(t),r}}async function*Qr(e,t=262144){let r=Buffer.allocUnsafe(t),n=0;for await(let i of e){if(n===0&&i.byteLength>=t){yield i;continue}let s=0;while(s<i.byteLength){let a=Math.min(i.byteLength-s,t-n);if(r.set(i.subarray(s,s+a),n),n+=a,s+=a,n===t)yield r,r=Buffer.allocUnsafe(t),n=0}}if(n>0)yield r.subarray(0,n)}async function*mc(e){yield*Qr(yc(e))}function Qi(){let e=process.env.FAST_CACHE_SYNC_READ;return e===void 0||e==="auto"?process.platform==="linux":e==="1"}function pc(e,t){let r=0,n=[...e];while(n.length>0){let i=n.pop(),s;try{s=Qo(i)}catch{continue}try{for(;;){let a=s.readSync();if(!a)break;if(r++,r>t)return!1;if(a.isDirectory())n.push(j.join(i,a.name))}}catch{}finally{try{s.closeSync()}catch{}}}return!0}function nr(e){if(e.linkedFilesOnly||e.reemitParentDirs)return tr(e);if(!Qi()&&process.platform==="darwin"&&(process.env.FAST_CACHE_SYNC_READ===void 0||process.env.FAST_CACHE_SYNC_READ==="auto")&&pc(e.roots,1024))return tr(e);return mc(e)}function gc(e){return process.env.FAST_CACHE_NATIVE_ENCODE!=="0"&&!e.onEntry&&!e.linkedFilesOnly&&(!e.deferLinkedPath||e.disjointRoots===!0)&&!e.reemitParentDirs&&(e.roots.length===1||e.disjointRoots===!0)}async function*tr(e){let{workspace:t,roots:r,signal:n}=e,i=new Set,s=new Set,a=new Map,o={entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0},c=Math.max(0,parseInt(process.env.FAST_CACHE_GC_EVERY??"0",10)),l=0,d=ce(),u=0,p=0,h=Math.max(0,parseInt(process.env.FAST_CACHE_SAVE_GC??"0",10))*1024*1024,w=0;function y(O){if(h<=0)return;if(w+=O,w>=h)w=0,globalThis.Bun?.gc?.(!0)}let g=262144,f=Buffer.alloc(g),b=0;function E(){let O=f.subarray(0,b);return y(O.length),f=Buffer.alloc(g),b=0,O}function*k(O){let _=Be(O,{paxPrefix:j.basename(O.name)||"entry"});for(let N of[..._.preamble,_.header]){if(b&&b+N.length>g)yield E();if(N.length>g)yield N;else f.set(N,b),b+=N.length}}let S;function*T(O){if(!e.reemitParentDirs)return;let _=j.dirname(O);if(_===S)return;S=_;let N;try{N=ot(_)}catch{return}if(!N.isDirectory())return;let V=ct(_,t),v={name:V.endsWith("/")?V:`${V}/`,mode:N.mode&4095,uid:N.uid,gid:N.gid,size:0,mtime:Re(N),type:"dir",linkname:"",uname:"",gname:"",devmajor:0,devminor:0};o.entries++,o.directories++,e.onEntry?.(v),yield*k(v)}async function*C(O,_){let N=Zi(O),V=N[Symbol.asyncIterator](),v=_;for(;;){let x=d?performance.now():0,A=await V.next();if(d)p+=performance.now()-x;if(A.done)break;let R=A.value;n?.throwIfAborted();let M=Math.min(R.length,v);if(M>0)v-=M,yield M===R.length?R:R.subarray(0,M);if(v<=0)break}if(N.destroy?.(),await N.cancel?.().catch(()=>{return}),v>0){let x=Buffer.alloc(Math.min(v,1048576));while(v>0){let A=Math.min(v,x.length);v-=A,yield x.subarray(0,A)}}}let G=r.length>1&&!e.disjointRoots,W=[],z,I=0;function F(O,_){if(W.length=0,z=void 0,I=0,e.linkedFilesOnly&&!Zr(_.mode))throw Error(`Hardlinked file changed type during save: ${O}`);if(e.deferLinkedPath&&_.nlink>1&&Zr(_.mode))return e.deferLinkedPath(O),!1;let N=ct(O,t);if(G){if(i.has(N))return!1;i.add(N)}if(lc(_.mode)){let A={name:N.endsWith("/")?N:`${N}/`,mode:_.mode&4095,uid:_.uid,gid:_.gid,size:0,mtime:_.mtime,type:"dir",linkname:"",uname:"",gname:"",devmajor:0,devminor:0};o.entries++,o.directories++,e.onEntry?.(A);for(let R of k(A))W.push(R);return!0}if(uc(_.mode)){let A={name:N,mode:511,uid:_.uid,gid:_.gid,size:0,mtime:_.mtime,type:"symlink",linkname:_.linkname??ji(O),uname:"",gname:"",devmajor:0,devminor:0};o.entries++,o.symlinks++,e.onEntry?.(A);for(let R of k(A))W.push(R);return!1}if(!Zr(_.mode))return!1;if(_.nlink>1){let A=`${_.dev}:${_.ino}`,R=a.get(A);if(R!==void 0&&R!==N){let M={name:N,mode:_.mode&4095,uid:_.uid,gid:_.gid,size:0,mtime:_.mtime,type:"hardlink",linkname:R,uname:"",gname:"",devmajor:0,devminor:0};for(let H of T(O))W.push(H);o.entries++,o.hardlinks++,e.onEntry?.(M);for(let H of k(M))W.push(H);return!1}a.set(A,N)}let V=_.size,v={name:N,mode:_.mode&4095,uid:_.uid,gid:_.gid,size:V,mtime:_.mtime,type:"file",linkname:"",uname:"",gname:"",devmajor:0,devminor:0};for(let A of T(O))W.push(A);o.entries++,o.files++,e.onEntry?.(v),e.onFileBytes?.(V),o.uncompressedBytes+=V;let x=Math.ceil(V/P)*P;if(!St(v)){if(b+P>g)W.push(E());Et(v,f.subarray(b,b+P)),b+=P}else for(let A of k(v))W.push(A);if(x<=g){if(b+x>g)W.push(E());if(V){let A=d?performance.now():0,R=tn(O,rr);try{let M=0;while(M<V){let H=ec(R,f,b+M,V-M,null);if(!H)break;M+=H}}finally{en(R)}if(d)u+=performance.now()-A}b+=x}else{if(b)W.push(E());z=C(O,V),I=x-V}if(c>0&&++l%c===0){let A=globalThis.Bun;if(typeof A?.gc==="function")A.gc(!0)}return!1}let B=performance.now(),L=Zt(r);m("nativeWalk",L!==void 0);let D=0,ee=0,K={},q=Object.entries(Bi);if(L&&gc(e)){m("nativeWalkEncode",!0);let O=()=>Buffer.allocUnsafe(1048576),_={},N={},V={};for(let A of[...r].sort()){if(n?.throwIfAborted(),G){if(s.has(A))continue;s.add(A)}let R=L.symbols.walkOpen(A,d,!0,e.deferLinkedPath!==void 0);if(R<0){if(R===-2||R===-20)continue;throw Mt(R,A)}L.symbols.walkWorkspace(R,t);try{for(;;){let M=O(),H=L.symbols.walkNext(R,M,M.length);if(H===0)break;if(H<0)throw Mt(H,A);y(H);let Z=0;while(Z+8<=H){let we=M[Z],ne=M.readUInt32LE(Z+4),he=Z+8;if(he+ne>H)throw Error("Truncated native encode segment");if(we===0){if(ne)yield M.subarray(he,he+ne)}else for(let Ce of xt(M.subarray(he,he+ne),ne)){let Le=Ce.reason,ze=d?performance.now():0;F(Ce.path,Ce);for(let vr of W)yield vr;if(z){for await(let vr of z)yield vr;if(I)yield Buffer.alloc(I)}if(b)yield E();if(_[Le]=(_[Le]??0)+1,N[Le]=(N[Le]??0)+Ce.size,d)V[Le]=(V[Le]??0)+performance.now()-ze}Z=he+ne}}}finally{for(let[M,H]of q){let Z=L.symbols.walkCounter(R,H);K[M]=(K[M]??0)+Z}L.symbols.walkClose(R)}}let v=K.summaryBytes??0;if(v)e.onFileBytes?.(v);o.entries+=K.summaryEntries??0,o.files+=K.summaryFiles??0,o.directories+=K.summaryDirs??0,o.symlinks+=K.summarySymlinks??0,o.hardlinks+=K.summaryHardlinks??0,o.uncompressedBytes+=v;let x=["none","error","type","hardlink","meta","fd"];for(let[A,R]of Object.entries(_)){let M=x[Number(A)]??`reason${A}`;m(`fallback.${M}.count`,R),m(`fallback.${M}.bytes`,N[Number(A)]??0),m(`fallback.${M}.ms`,V[Number(A)]??0)}}else if(L){let O=Buffer.allocUnsafe(262144);for(let _ of[...r].sort()){if(n?.throwIfAborted(),G){if(s.has(_))continue;s.add(_)}let N=L.symbols.walkOpen(_,d);if(N<0){if(N===-2||N===-20)continue;throw Mt(N,_)}try{for(;;){let V=d?performance.now():0,v=L.symbols.walkNext(N,O,O.length);if(d)D+=performance.now()-V;if(v===0)break;if(v<0)throw Mt(v,_);let x=d?performance.now():0,A=xt(O,v);if(d)ee+=performance.now()-x;for(let R of A){if(n?.throwIfAborted(),R.kind==="error")throw Mt(-R.errno,R.path);F(R.path,R);for(let M of W)yield M;if(z){if(yield*z,I)yield Buffer.alloc(I)}}}}finally{if(d)for(let[V,v]of q)K[V]=(K[V]??0)+L.symbols.walkCounter(N,v);L.symbols.walkClose(N)}}}else{let O=[...r].sort().reverse();while(O.length>0){n?.throwIfAborted();let _=O.pop();if(G){if(s.has(_))continue;s.add(_)}let N;try{N=ot(_)}catch(x){let A=x.code;if(A==="ENOENT"||A==="ENOTDIR")continue;throw x}let V=F(_,{mode:N.mode,size:N.size,uid:N.uid,gid:N.gid,mtime:Re(N),nlink:N.nlink,ino:N.ino,dev:N.dev});for(let x of W)yield x;if(z){if(yield*z,I)yield Buffer.alloc(I)}if(!V)continue;let v;try{v=Tt(_)}catch(x){let A=x.code;if(A==="ENOENT"||A==="ENOTDIR"||A==="EACCES")continue;throw x}v.sort();for(let x=v.length-1;x>=0;x--)O.push(j.sep==="/"&&_!=="/"?`${_}/${v[x]}`:j.join(_,v[x]))}}if(d){m("nativeWalkFfiMs",D),m("nativeWalkDecodeMs",ee),m("saveReadMs",u),m("saveLargeReadMs",p);for(let[O,_]of Object.entries(K))m(`nativeWalk.${O}`,_)}if(b)yield f.subarray(0,b);if(e.emitEnd!==!1)yield De;if(ce())m("iterativeWalkMs",performance.now()-B);e.onStats?.(o)}async function*yc(e){let{workspace:t,roots:r,signal:n}=e,i=new Xi(Math.max(1,parseInt(process.env.FAST_CACHE_PREFETCH??String(ac),10))),s={entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0},a=Math.max(0,parseInt(process.env.FAST_CACHE_GC_EVERY??"0",10)),o=Qi(),c=ce();if(o){yield*tr(e);return}let l=0,d=performance.now(),u=0,p=(async()=>{let f=new Set,b=new Set,E=new Map,k=async(S)=>{n?.throwIfAborted();let T=j.resolve(S);if(b.has(T))return;b.add(T);let C;try{C=ot(T)}catch(I){let F=I.code;if(F==="ENOENT"||F==="ENOTDIR")return;throw I}if(e.linkedFilesOnly&&!C.isFile())throw Error(`Hardlinked file changed type during save: ${T}`);if(e.deferLinkedPath&&C.nlink>1&&C.isFile()){e.deferLinkedPath(T);return}let G=ct(T,t);if(f.has(G))return;if(f.add(G),C.isDirectory()){let F={name:G.endsWith("/")?G:`${G}/`,mode:C.mode&4095,uid:C.uid,gid:C.gid,size:0,mtime:Re(C),type:"dir",linkname:"",uname:"",gname:"",devmajor:0,devminor:0};s.entries++,s.directories++,e.onEntry?.(F),await i.push(F);let B;try{B=Tt(T)}catch(L){let D=L.code;if(D==="ENOENT"||D==="ENOTDIR"||D==="EACCES")return;throw L}B.sort();for(let L of B)await k(j.join(T,L));return}if(C.isSymbolicLink()){let I=ji(T),F={name:G,mode:511,uid:C.uid,gid:C.gid,size:0,mtime:Re(C),type:"symlink",linkname:I,uname:"",gname:"",devmajor:0,devminor:0};s.entries++,s.symlinks++,e.onEntry?.(F),await i.push(F);return}if(!C.isFile())return;if(C.nlink>1){let I=`${C.dev}:${C.ino}`,F=E.get(I);if(F!==void 0){let B={name:G,mode:C.mode&4095,uid:C.uid,gid:C.gid,size:0,mtime:Re(C),type:"hardlink",linkname:F,uname:"",gname:"",devmajor:0,devminor:0};s.entries++,s.hardlinks++,e.onEntry?.(B),await i.push(B);return}E.set(I,G)}let W=C.size,z={name:G,mode:C.mode&4095,uid:C.uid,gid:C.gid,size:W,mtime:Re(C),type:"file",linkname:"",uname:"",gname:"",devmajor:0,devminor:0,absolute:T};if(W<=sc)if(o)if(c){let I=performance.now();z.data=Vi(T),u+=performance.now()-I}else z.data=Vi(T);else z.prefetch=hc(T),z.prefetch.catch(()=>{return});s.entries++,s.files++,e.onEntry?.(z),await i.push(z)};try{let S=[...r].sort();for(let T of S)await k(T);i.close(),m("producerMs",performance.now()-d),m("producerReadMs",u)}catch(S){throw i.close(S),S}})();function*h(f){let b=Be(f,{paxPrefix:j.basename(f.name)||"entry"});for(let E of b.preamble)yield E;yield b.header}let w=async function*(f,b){if(b===0)return;let E=Zi(f),k=b;for await(let S of E){n?.throwIfAborted();let T=S,C=Math.min(T.length,k);if(C>0)k-=C,yield C===T.length?T:T.subarray(0,C);if(k<=0)break}if(E.destroy?.(),await E.cancel?.().catch(()=>{return}),k>0){let S=Buffer.alloc(Math.min(k,1048576));while(k>0){let T=Math.min(k,S.length);k-=T,yield S.subarray(0,T)}}},y=0,g=performance.now();try{while(!0){let f=await i.shift();if(!f)break;n?.throwIfAborted();for(let k of h(f))yield k;if(f.type!=="file")continue;e.onFileBytes?.(f.size),s.uncompressedBytes+=f.size;let b=0;if(f.data){let k=f.data,S=Math.min(k.byteLength,f.size);if(S>0)b=S,yield S===k.byteLength?k:k.subarray(0,S)}else if(f.prefetch){let k=c?performance.now():0,S=await f.prefetch;if(c)y+=performance.now()-k;let T=Math.min(S.byteLength,f.size);if(T>0)b=T,yield T===S.byteLength?S:S.subarray(0,T)}else if(f.absolute)for await(let k of w(f.absolute,f.size))b+=k.byteLength,yield k;if(b<f.size){let k=f.size-b,S=Buffer.alloc(Math.min(k,1048576));while(k>0){let T=Math.min(k,S.length);k-=T,yield S.subarray(0,T)}}let E=f.size%P;if(E!==0)yield Buffer.alloc(P-E);if(a>0&&++l%a===0){let k=globalThis.Bun;if(typeof k?.gc==="function")k.gc(!0)}}if(e.emitEnd!==!1)yield De;m("consumerMs",performance.now()-g),m("consumerReadMs",y),e.onStats?.(s)}finally{i.close(),await p.catch(()=>{return})}}function nn(e,t,r){return tr({workspace:e.workspace,roots:t,signal:e.signal,disjointRoots:!0,linkedFilesOnly:!0,reemitParentDirs:!0,emitEnd:!1,onEntry:e.onEntry,onStats:(n)=>ir(r,n)})}function wc(){return{entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0}}function sn(e){try{let t=JSON.parse(Ji(e,"utf8"));if(!Array.isArray(t.linkedPaths)||!t.stats)throw Error("Invalid fragment sidecar");return t}catch(t){throw Error(`Cannot read fragment metadata: ${e}`,{cause:t})}}function ir(e,t){e.entries+=t.entries,e.files+=t.files,e.directories+=t.directories,e.symlinks+=t.symlinks,e.hardlinks+=t.hardlinks,e.uncompressedBytes+=t.uncompressedBytes}function bc(e){let t=0,r=[e];while(r.length>0){let n=r.pop(),i;try{i=ot(n)}catch{continue}if(i.isDirectory()){let s;try{s=Tt(n)}catch{continue}for(let a of s)r.push(j.join(n,a))}else if(i.isFile())t+=i.size}return t}function es(e,t){let r=0,n=[...e];while(n.length>0){let i=n.pop(),s;try{s=ot(i)}catch{continue}if(r+=1024,r>t)return!1;if(s.isDirectory()){let a;try{a=Tt(i)}catch{continue}for(let o of a)n.push(j.join(i,o))}else if(s.isFile()){if(r+=s.size,r>t)return!1}}return!0}function kc(e,t,r,n){let i=[],s=0;for(let a=0;a<r;a++){let o=r-a;if(o===1){i.push(e.slice(s));break}let c=0;for(let w=s;w<e.length;w++)c+=t[w]??0;let l=c/o,d=a===0&&n>0?l*Math.min(1,n):l,u=[],p=0,h=e.length-(o-1);while(s<h)if(u.push(e[s]),p+=t[s]??0,s++,p>=d)break;i.push(u)}return i}function Rt(e){if(er()!==null)return null;let t=e.roots[0];if(process.env.FAST_CACHE_FRAGMENT_READY!=="1")return null;if(process.env.FAST_CACHE_PARALLEL_SAVE==="0")return null;if(!t||process.platform!=="linux"&&process.platform!=="darwin"||e.roots.length!==1)return null;let r;try{r=ot(t)}catch{return null}if(!r.isDirectory())return null;let n=Tt(t).sort(),i=Math.max(2,parseInt(process.env.FAST_CACHE_PARALLEL_MIN_CHILDREN??"64",10));if(n.length<i)return null;let s=parseInt(process.env.FAST_CACHE_PARALLEL_WORKERS??"0",10),a=Math.min(s>0?s:Math.min(4,Math.max(1,rc().length-1)),n.length);if(a<2)return null;let o=n.map((p)=>j.join(t,p)),c=Math.max(0,parseFloat(process.env.FAST_CACHE_FIRST_FRAME_FRACTION??"0.5")||0),l=process.env.FAST_CACHE_PARALLEL_BALANCE!=="0",d,u=[];if(l){let p=o.map(bc);d=kc(o,p,a,c);let h=new Map;o.forEach((w,y)=>h.set(w,p[y])),u=d.map((w)=>w.reduce((y,g)=>y+(h.get(g)??0),0))}else{let p=Math.ceil(n.length/a);d=[];for(let h=0;h<n.length;h+=p)d.push(o.slice(h,h+p))}return{root:t,rootStat:r,children:n,groups:d,estimatedBytes:u}}async function*vc(e,t){let r=t===void 0?Rt(e):t;if(!r){yield*nr(e);return}let{root:n,rootStat:i,groups:s}=r,a=Zo(j.join(nc(),"fast-cache-frag-")),o=process.env.FAST_CACHE_FRAGMENT_SCRIPT||"",c=o?[o,"--write-fragment"]:["--write-fragment"],l=s.map((d,u)=>{let p=j.join(a,`${u}.tar`),h=j.join(a,`${u}.hardlinks.json`),w=tc(process.execPath,[...c,p,e.workspace,...d],{env:{...process.env,FAST_CACHE_DEFERRED_HARDLINKS:h},stdio:["ignore","ignore","pipe"]}),y=[];w.stderr?.on("data",(f)=>y.push(f));let g=new Promise((f,b)=>{w.on("error",b),w.on("exit",(E)=>f(E??1))});return{child:w,output:p,sidecar:h,exited:g,stderr:y}});try{let d=ct(n,e.workspace),u={name:d.endsWith("/")?d:`${d}/`,mode:i.mode&4095,uid:i.uid,gid:i.gid,size:0,mtime:Re(i),type:"dir",linkname:"",uname:"",gname:"",devmajor:0,devminor:0},p=Be(u,{paxPrefix:j.basename(u.name)||"entry"});for(let y of p.preamble)yield y;yield p.header;for(let y of l){let g=await y.exited;if(g!==0)throw Error(`Save fragment failed (${g}): ${Buffer.concat(y.stderr).toString("utf8").slice(-2e3)}`);let f=qi(y.output);for await(let b of f)yield b;Yi(y.output,{force:!0})}let h=[],w=wc();for(let y of l){let g=sn(y.sidecar);ir(w,g.stats);for(let f of g.linkedPaths)h.push(f)}if(h.length)yield*nn(e,h,w);if(w.entries++,w.directories+=1,e.emitEnd!==!1)yield De;m("parallelFragments",s.length),m("deferredHardlinks",w.hardlinks),e.onStats?.(w)}finally{for(let d of l)if(d.child.exitCode===null)d.child.kill("SIGKILL");Yi(a,{recursive:!0,force:!0})}}function an(e,t){if(er()!==null&&Wi(e))return Qr($i(e));if((process.platform==="linux"||process.platform==="darwin")&&e.roots.length===1&&process.env.FAST_CACHE_PARALLEL_SAVE!=="0")return Qr(vc(e,t));return nr(e)}var sc=1048576,ac=64,rn=61440,oc=16384,cc=32768,dc=40960,fc,rr;var sr=be(()=>{oe();Vr();Gi();Ct();fc=process.platform==="darwin"?{2:"ENOENT",12:"ENOMEM",13:"EACCES",20:"ENOTDIR",22:"EINVAL",24:"EMFILE",55:"ENOBUFS",62:"ELOOP",63:"ENAMETOOLONG"}:{2:"ENOENT",12:"ENOMEM",13:"EACCES",20:"ENOTDIR",22:"EINVAL",24:"EMFILE",36:"ENAMETOOLONG",40:"ELOOP",105:"ENOBUFS"};rr=Ki.O_RDONLY|(Ki.O_NOFOLLOW??0)});import{createWriteStream as hl,writeFileSync as ml}from"node:fs";async function la(e,t,r){let n=performance.now(),i=process.cpuUsage(),s=hl(e,{highWaterMark:1048576}),a=process.env.FAST_CACHE_DEFERRED_HARDLINKS,o=[],c,l={workspace:t,roots:r,disjointRoots:!0,deferLinkedPath:a?(h)=>o.push(h):void 0,emitEnd:!1,onStats:(h)=>{c=h}},d=process.env.FAST_CACHE_FRAGMENT_COMPRESSION,u=nr(l),p=d==="zstd"||d==="gzip"?$e(u,d==="gzip"?"gzip":"zstd-without-long"):u;try{for await(let h of p)if(!s.write(h))await new Promise((w,y)=>{s.once("drain",w),s.once("error",y)})}finally{await new Promise((h,w)=>s.end((y)=>y?w(y):h()))}if(a){let h=process.cpuUsage(i);ml(a,JSON.stringify({linkedPaths:o,cpuUserMs:h.user/1e3,cpuSystemMs:h.system/1e3,wallMs:performance.now()-n,stats:c??{entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0}}))}}var ua=be(()=>{sr();Ge();pe()});Me();oe();Me();oe();function pa(){let e=process.env.GITHUB_SERVER_URL;if(!e)return!1;let t=new URL(e).hostname.toLowerCase();return t!=="github.com"&&![".ghe.com",".localhost"].some((r)=>t.endsWith(r))}function Qe(){if(pa())return"v1";return process.env.ACTIONS_CACHE_SERVICE_V2?"v2":"v1"}function Ut(){if(Qe()==="v2")return process.env.ACTIONS_RESULTS_URL||"";return process.env.ACTIONS_CACHE_URL||process.env.ACTIONS_RESULTS_URL||""}function zt(e=process.env,t=process.platform){return t==="linux"&&e.GITHUB_ACTIONS==="true"&&e.RUNNER_ENVIRONMENT==="github-hosted"}function Hn(e=process.env,t=process.platform){return t==="darwin"&&e.GITHUB_ACTIONS==="true"&&e.RUNNER_ENVIRONMENT==="github-hosted"}function $n(e=process.env,t=process.platform){return t==="win32"&&e.GITHUB_ACTIONS==="true"&&e.RUNNER_ENVIRONMENT==="github-hosted"}function _r(){if(Qe()==="v2")return!!process.env.ACTIONS_RESULTS_URL;return!!process.env.ACTIONS_CACHE_URL}var Gn=["none","read","write","write-only"];function et(){return(process.env.ACTIONS_CACHE_MODE||"").trim().toLowerCase()}function Kn(e=et()){if(!Gn.includes(e))return!0;return e==="read"||e==="write"}function Yn(e=et()){if(!Gn.includes(e))return!0;return e==="write"||e==="write-only"}function Fe(){let e=process.env.ACTIONS_RUNTIME_TOKEN;if(!e)throw Error("Unable to get the ACTIONS_RUNTIME_TOKEN env variable");return e}Me();pe();Ee();oe();Ge();import*as pr from"node:path";Ee();oe();Ct();import{spawnSync as Va}from"node:child_process";import{chmodSync as qa,closeSync as gi,constants as _e,fchmodSync as yi,futimesSync as wi,lstatSync as Vt,mkdirSync as Ja,openSync as qt,realpathSync as bi,unlinkSync as ja,utimesSync as Xa,writeSync as ki,writevSync as Za}from"node:fs";import{copyFile as Qa,link as eo,lstat as Ye,lutimes as to,mkdir as ro,open as Br,realpath as Dr,symlink as no,unlink as Ve}from"node:fs/promises";import{availableParallelism as io,cpus as so}from"node:os";import*as Y from"node:path";import{mkdtempSync as Fa,rmSync as Pa,writeFileSync as Ba}from"node:fs";import{createRequire as Da}from"node:module";import{tmpdir as Ia}from"node:os";import{join as di}from"node:path";import{Worker as Ua}from"node:worker_threads";var Nr=`// Linux x86-64 ABI. Compiled in memory by Bun's bundled TCC; no system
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
`;var ci=`// macOS implementation of the batched small-file writer. The batch layout is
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
`;var za=Da(import.meta.url),Wa=`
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
`,li=16,ui=16,Ha=1,$a=2,Fr=2147483647;function Yt(e,t){if(!Number.isSafeInteger(e)||e<0||e>Fr-(t-1))throw Error("write batch too large");return e+t-1&~(t-1)}function fi(e){return Number.isInteger(e)&&e>=0&&e<=4294967295}function hi(){if(process.platform!=="linux"||process.arch!=="x64"||typeof Bun>"u")return;let e;try{let{cc:t}=za("bun:ffi");e=Fa(di(Ia(),"fast-cache-"));let r=di(e,"write.c");return Ba(r,Nr,{flag:"wx"}),t({source:r,symbols:{writeBatch:{args:["ptr","i32"],returns:"i32"}}})}catch{return}finally{if(e)Pa(e,{recursive:!0,force:!0})}}function mi(e,t){let r=pi(t),n=Buffer.from(r),i=new DataView(r),s;try{s=e.symbols.writeBatch(n,r.byteLength)}catch{s=void 0}return{buffer:n,dataOffset:i.getUint32(4,!0),results:new Int32Array(r,i.getUint32(8,!0),t.length),status:s}}function pi(e){let t=e.length,r=0,n=0,i=0;for(let g of e){if(g.path.includes("\x00"))throw Error("write path contains NUL");if(!Number.isSafeInteger(g.size)||g.size<0||g.size>Fr)throw Error("invalid write job size");if(!Number.isInteger(g.mode)||g.mode<0||g.mode>65535)throw Error("invalid write job mode");let f=0;for(let b of g.chunks)if(f+=b.length,!Number.isSafeInteger(f)||f>g.size)throw Error("write job chunk size mismatch");if(f!==g.size)throw Error("write job chunk size mismatch");if(r+=Buffer.byteLength(g.path)+1,n+=g.size,n>Fr)throw Error("write batch too large");if(!fi(g.mtime))i++}let s=li+t*ui,a=Yt(s+r,8),o=Yt(a+n,4),c=Yt(o+t*4,8),l=new ArrayBuffer(Yt(c+i*8,8)),d=new DataView(l),u=new Uint8Array(l),p=Buffer.from(l);d.setUint32(0,t,!0),d.setUint32(4,a,!0),d.setUint32(8,o,!0);let h=s,w=a,y=c;for(let g=0;g<t;g++){let f=e[g],b=li+g*ui,E=Buffer.byteLength(f.path),k=fi(f.mtime);if(p.write(f.path,h,E,"utf8"),u[h+E]=0,d.setUint32(b,h,!0),d.setUint32(b+4,f.size,!0),d.setUint16(b+8,f.mode,!0),k)d.setUint16(b+10,f.size>0?Ha:0,!0),d.setUint32(b+12,f.mtime,!0);else d.setUint16(b+10,$a,!0),d.setUint32(b+12,y,!0),d.setFloat64(y,f.mtime,!0),y+=8;h+=E+1;for(let S of f.chunks)u.set(S,w),w+=S.length;f.chunks.length=0}return l}var Ga=1048576,Ka=67108864,Ya=256;class Pr{workers=[];queue=[];batchSize;maxPending;maxPendingBytes;capacityWaiters=[];pending=0;pendingBytes=0;closed=!1;diag;constructor(e,t={}){let r=t.wide===!0,n=Math.max(1,e);if(this.diag=process.env.FAST_CACHE_WRITE_DIAG==="1"?{workers:n,batchSize:0,enqueuedJobs:0,queueDepthMax:0,pendingMax:0,capacityWaits:0,capacityWaitMs:0,dispatchBatches:0,workerBatchCount:0,workerBatchMs:0,workerBatchMaxMs:0,workerFiles:0,workerJsFiles:0,workerNativeFiles:0,workerOverwrites:0,workerUnlinks:0,workerChmods:0,workerFutimens:0,workerCreateMs:0,workerWriteMs:0,workerMetaMs:0,workerCloseMs:0,postMessageMs:0,closeWaitMs:0}:void 0,this.batchSize=Math.max(1,t.batchSize??(r?Ya:process.platform==="linux"?64:32)),this.maxPending=Math.max(1,t.maxPending??(r?1024:256)),this.maxPendingBytes=r?Ka:Number.POSITIVE_INFINITY,this.diag)this.diag.batchSize=this.batchSize;for(let i=0;i<n;i++)try{let s=process.env.FAST_CACHE_NATIVE_WRITE,a=new Ua(Wa,{eval:!0,workerData:typeof Bun>"u"?void 0:process.platform==="linux"&&process.arch==="x64"?s==="0"?void 0:Nr:process.platform==="darwin"&&s==="1"?ci:void 0}),o={worker:a,busy:!1,dead:!1,jobs:[]};a.on("message",(l)=>{if(this.diag){if(o.dispatchStartedAt!==void 0){let p=performance.now()-o.dispatchStartedAt;this.diag.workerBatchCount++,this.diag.workerBatchMs+=p,this.diag.workerBatchMaxMs=Math.max(this.diag.workerBatchMaxMs,p),o.dispatchStartedAt=void 0}let u=l.__diag;if(u)this.diag.workerFiles+=u.files??0,this.diag.workerJsFiles+=u.jsFiles??0,this.diag.workerNativeFiles+=u.nativeFiles??0,this.diag.workerOverwrites+=u.overwrites??0,this.diag.workerUnlinks+=u.unlinks??0,this.diag.workerChmods+=u.chmods??0,this.diag.workerFutimens+=u.futimens??0,this.diag.workerCreateMs+=u.createMs??0,this.diag.workerWriteMs+=u.writeMs??0,this.diag.workerMetaMs+=u.metaMs??0,this.diag.workerCloseMs+=u.closeMs??0}let d=o.jobs;o.jobs=[],o.busy=!1;for(let u=0;u<d.length;u++){let p=l[u];d[u].onDone(p===void 0?void 0:Error(p)),this.pending--,this.pendingBytes-=d[u].job.size}this.wakeCapacity(),this.dispatch()});let c=(l)=>{o.dead=!0;for(let d of o.jobs)d.onDone(l),this.pending--,this.pendingBytes-=d.job.size;if(o.jobs=[],o.busy=!1,!this.available)this.failQueued(l);this.wakeCapacity(),this.dispatch()};a.on("error",c),a.on("exit",()=>c(Error("write worker exited"))),this.workers.push(o)}catch{break}}get available(){return!this.closed&&this.workers.some((e)=>!e.dead)}enqueue(e,t){if(!this.available){t(Error("write pool unavailable"));return}if(!this.hasCapacity(e.size))return this.waitForCapacity(e,t);if(this.pending++,this.pendingBytes+=e.size,this.queue.push({job:e,onDone:t}),this.diag)this.diag.enqueuedJobs++,this.diag.queueDepthMax=Math.max(this.diag.queueDepthMax,this.queue.length),this.diag.pendingMax=Math.max(this.diag.pendingMax,this.pending);this.dispatch()}hasCapacity(e){if(this.pending>=this.maxPending)return!1;return this.pending===0||this.pendingBytes+e<=this.maxPendingBytes}async waitForCapacity(e,t){while(this.available&&!this.hasCapacity(e.size))if(this.diag){let r=performance.now();this.diag.capacityWaits++,await new Promise((n)=>this.capacityWaiters.push({size:e.size,resolve:n})),this.diag.capacityWaitMs+=performance.now()-r}else await new Promise((r)=>this.capacityWaiters.push({size:e.size,resolve:r}));return this.enqueue(e,t)}wakeCapacity(){while(this.capacityWaiters.length>0&&this.hasCapacity(this.capacityWaiters[0].size))this.capacityWaiters.shift().resolve()}dispatch(){if(this.closed)return;for(let e of this.workers){if(e.busy||e.dead)continue;if(this.queue.length===0)return;let t=Math.min(this.batchSize,this.queue.length),r=0;for(let i=0;i<t;i++){let s=this.queue[i].job.size;if(i&&r+s>Ga){t=i;break}r+=s}if(process.platform==="linux"&&t<this.queue.length){let i=this.queue[t].job.path,s=i.slice(0,i.lastIndexOf("/")+1),a=t;while(a>t/2&&this.queue[a-1].job.path.startsWith(s))a--;if(a>t/2)t=a}let n=this.queue.splice(0,t);if(e.busy=!0,e.jobs=n,this.diag)this.diag.dispatchBatches++,e.dispatchStartedAt=performance.now();try{let i=pi(n.map((s)=>s.job));if(this.diag){let s=performance.now();e.worker.postMessage(i,[i]),this.diag.postMessageMs+=performance.now()-s}else e.worker.postMessage(i,[i])}catch(i){if(this.diag)e.dispatchStartedAt=void 0;e.busy=!1,e.jobs=[];for(let s of n)s.onDone(i),this.pending--,this.pendingBytes-=s.job.size;this.wakeCapacity()}}}failQueued(e){for(let t of this.queue.splice(0))t.onDone(e),this.pending--,this.pendingBytes-=t.job.size}diagnostics(){return this.diag?{...this.diag}:void 0}async close(){let e=this.diag?performance.now():0;if(this.closed=!0,this.failQueued(Error("write pool closed")),this.wakeCapacity(),await Promise.allSettled(this.workers.map((t)=>t.worker.terminate())),this.diag)this.diag.closeWaitMs=performance.now()-e;this.workers.length=0}}var Ir=new Map,vi=!1;function Ur(e){if(!vi)vi=!0,process.on("exit",()=>{for(let[n,i]of Ir)process.stderr.write(`leaked FileHandle fd=${n}
${i}
`)});let t=e.fd;Ir.set(t,Error(`opened fd ${t}`).stack??"");let r=e.close.bind(e);return e.close=async()=>(Ir.delete(t),r()),e}var ao=16777216,Jt=Promise.resolve(),Ei=64,oo=128,Si=4e4,co=1048576,jt=4194304,lo=4194304,Xt=/(?:^|\/)\.{1,2}(?:\/|$)|^\/|\/\/|\/$|\0/,zr=_e.O_NOFOLLOW??0,uo=8,fo="/usr/bin/chattr";function ho(e,t){if(process.platform!=="linux")return{status:null,error:Error("chattr is only available on Linux")};let r=Va(e,t,{stdio:"ignore",windowsHide:!0});return{status:r.status,error:r.error}}function it(){return process.platform==="win32"}function mo(e){let t=e.replace(/\//g,"\\");if(/^(\\\\[?.]\\)/.test(t)||t.includes("\\\\.\\"))return"Unsafe Windows device path";let r=t.split("\\");for(let n=0;n<r.length;n++){let i=r[n];if(!i||i==="."||i==="..")continue;if(i.endsWith(".")||i.endsWith(" "))return"Unsafe Windows path component";let s=n===0&&/^[a-zA-Z]:$/.test(i);if(!s&&i.includes(":"))return"Unsafe Windows path component";if(s)continue;let a=i.split(".")[0].toLowerCase();if(/^(con|prn|aux|nul|com[1-9]|lpt[1-9])$/.test(a))return"Reserved Windows device name"}return}function po(e){let t=Y.resolve(e);if(it())t=t.toLowerCase();return t}function de(e,t){let r=e,n=t;if(it())r=r.toLowerCase(),n=n.toLowerCase();if(r===n)return!0;let i=n.endsWith(Y.sep)?n:`${n}${Y.sep}`;return r.startsWith(i)}class Wr{destination;allowedRoots;concurrency;maxBuffered;umask;signal;onEntry;onWarning;deferDirectoryMetadata;blockedSymlinks;fastTar;onDeferredHardlink;state="header";remainder=Buffer.alloc(0);parsedBytes=0;currentFile;remainingData=0;remainingPadding=0;fileWritten=0;meta;pendingPax;globalPax=new Map;pendingLongName;pendingLongLink;activeFiles=0;pendingFiles=0;completedFiles=0;gcEvery=Math.max(0,parseInt(process.env.FAST_CACHE_GC_EVERY??"10000",10));bufferedBytes=0;slotWaiters=[];bufferWaiters=[];drainWaiters=[];firstError;dirSafe=new Set;lastDir="";lastDirSync="";dirPromises=new Map;symlinkParents=new Set;canonicalRootsPromise;canonicalRootsSyncCache;syncLimit;writeWorkers;writeWorkersAuto;wide=!1;archiveBytes;smallFiles=0;writePool;pendingHardlinks=[];hardlinkConcurrency;hardlinkSourceMs=0;hardlinkSafetyMs=0;hardlinkTargetPrepMs=0;hardlinkLinkMs=0;finishWriterWaitMs=0;finishHardlinkMs=0;finishDirMetaMs=0;openHandles=0;dirMeta=new Map;inlineJobs=[];inlineNative;inlineNativeChecked=!1;inlineFiles=0;inlineBytes=0;inlineHostCache;noatimeRoots;noatimeSpawn;onDirectoryCreated;noatimeCalls=0;noatimeWarned=!1;skipIdentical;cloneHardlinks;fastParent;onFirstFileStart;onFirstFileOpen;firstFileStarted=!1;firstFileOpened=!1;stats={entries:0,files:0,directories:0,symlinks:0,hardlinks:0,skipped:0,identicalSkipped:0,fileBytes:0,maxBufferedBytes:0,maxActiveFiles:0,inlineNativeFiles:0,noatimeRoots:0};constructor(e){this.destination=Y.resolve(e.destination);let t=[this.destination,...e.allowedRoots??[]].map(po);this.allowedRoots=[...new Set(t)],this.concurrency=Math.max(1,e.concurrency??64),this.maxBuffered=Math.max(1048576,e.maxBufferedBytes??134217728),this.umask=e.umask??process.umask(),this.signal=e.signal,this.onEntry=e.onEntry,this.onWarning=e.onWarning,this.deferDirectoryMetadata=e.deferDirectoryMetadata===!0,this.blockedSymlinks=(e.blockedSymlinks??[]).map((c)=>Y.isAbsolute(c)?Y.normalize(c):Y.resolve(this.destination,c)),this.fastTar=e.fastTar===!0,this.onDeferredHardlink=e.onDeferredHardlink;let r=parseInt(process.env.FAST_CACHE_HARDLINK_CONCURRENCY??"",10);this.hardlinkConcurrency=Number.isFinite(r)&&r>0?Math.min(64,Math.floor(r)):Math.min(32,this.concurrency);let n=e.noatimeRoots;this.noatimeRoots=n&&n.length>0?new Set(n.map((c)=>Y.resolve(c))):void 0,this.noatimeSpawn=e.noatimeSpawn??ho,this.onDirectoryCreated=e.onDirectoryCreated,this.skipIdentical=e.skipIdentical??process.env.FAST_CACHE_SKIP_IDENTICAL==="1",this.cloneHardlinks=e.cloneHardlinks??process.env.FAST_CACHE_CLONE_HARDLINKS==="1",this.fastParent=e.fastParent??process.env.FAST_CACHE_FAST_PARENT==="1",this.onFirstFileStart=e.onFirstFileStart,this.onFirstFileOpen=e.onFirstFileOpen;let i=process.platform==="win32"?4:process.platform==="darwin"?4:process.platform==="linux"?2:0,s=process.env.FAST_CACHE_WRITE_WORKERS;this.writeWorkersAuto=s===void 0||s==="auto";let a=Math.max(0,parseInt(s&&s!=="auto"?s:String(i),10));this.writeWorkers=a;let o=process.env.FAST_CACHE_SYNC_EXTRACT_LIMIT;this.syncLimit=o!==void 0?Math.max(0,parseInt(o,10)):a>0?262144:0}checkAllowedResolved(e,t){if(e.includes("\x00"))throw new U(`Tar entry contains a NUL byte: ${JSON.stringify(t)}`);if(it()){if(/^[a-zA-Z]:/.test(t)||t.startsWith("//")||t.startsWith("\\\\")){if(!this.allowedRoots.some((r)=>de(e,r)))throw new U(`Tar entry escapes allowed roots: ${t}`)}}if(!this.allowedRoots.some((r)=>de(e,r)))throw new U(`Tar entry escapes allowed roots: ${t}`)}resolveEntryTarget(e){if(!e)throw new U("Tar entry has an empty name");if(it()){let r=mo(e);if(r)throw new U(`${r}: ${e}`)}let t;if(Y.sep==="/"&&this.destination!=="/"&&!Xt.test(e))t=`${this.destination}/${e}`;else if(this.fastParent&&Y.sep==="/"&&e.startsWith("/")&&!Xt.test(e)&&this.allowedRoots.some((r)=>e===r||e.startsWith(`${r}/`)))t=e;else if(this.fastParent&&Y.sep==="\\"&&!e.includes("\\")&&!Xt.test(e)&&!/^[a-zA-Z]:/.test(e))t=`${this.destination}\\${e.replace(/\//g,"\\")}`;else if(this.fastParent&&Y.sep==="\\"&&/^[a-zA-Z]:\//.test(e)&&!e.includes("\\")&&!Xt.test(e)){let r=e.replace(/\//g,"\\");if(this.allowedRoots.some((n)=>de(r,n)))t=r}if(t===void 0){let r=it()?e.replace(/\//g,"\\"):e;t=Y.isAbsolute(r)?Y.normalize(r):Y.resolve(this.destination,r),this.checkAllowedResolved(t,e)}for(let r of this.blockedSymlinks)if(t!==r&&de(t,r))throw new U(`Tar entry is below an archive symlink: ${e}`);return t}isBoundaryOrAncestor(e){if(de(this.destination,e))return!0;for(let t of this.allowedRoots)if(de(t,e))return!0;return!1}get openFileHandles(){return this.openHandles}writePoolDiagnostics(){return this.writePool?.diagnostics()}setFastTar(e){this.fastTar=e,this.refreshWide()}setArchiveBytes(e){this.archiveBytes=e,this.refreshWide()}adaptiveLargeFramed(){return this.writeWorkersAuto&&this.fastTar&&this.archiveBytes!==void 0&&this.archiveBytes>=lo&&process.platform==="linux"&&process.arch==="x64"&&typeof Bun<"u"&&io()>=4}refreshWide(){this.wide=this.adaptiveLargeFramed()}workerCount(){if(!this.adaptiveLargeFramed())return this.writeWorkers;return Math.max(this.writeWorkers,4)}canonicalRoots(){return this.canonicalRootsPromise??=(async()=>{let e=[];for(let t of this.allowedRoots)try{e.push(await Dr(t))}catch{e.push(t)}return e})(),this.canonicalRootsPromise}canonicalRootsSync(){if(!this.canonicalRootsSyncCache){let e=[];for(let t of this.allowedRoots)try{e.push(bi(t))}catch{e.push(t)}this.canonicalRootsSyncCache=e}return this.canonicalRootsSyncCache}ensureParentSync(e){if(!this.wide||Y.sep!=="/"){this.ensureDirSync(this.parentPath(e));return}let t=e.lastIndexOf("/");if(t<=0){this.ensureDirSync(Y.dirname(e));return}let r=e.slice(0,t);if(this.hasSymlinkAncestor(r))throw new U(`Refusing to write through archive-created symlink: ${r}`);if(r===this.lastDirSync)return;if(this.dirSafe.has(r)){this.lastDirSync=r;return}this.ensureDirSync(r)}hasSymlinkAncestor(e){if(this.symlinkParents.size===0)return!1;for(let t of this.symlinkParents)if(de(e,t))return!0;return!1}invalidateDirectoryState(e){let t=Y.resolve(e),r=(n)=>{let i=Y.resolve(n);return i===t||de(i,t)};for(let n of[...this.dirSafe])if(r(n))this.dirSafe.delete(n);if(this.lastDirSync&&r(this.lastDirSync))this.lastDirSync="";if(this.lastDir&&r(this.lastDir))this.lastDir="";for(let n of[...this.dirPromises.keys()])if(r(n))this.dirPromises.delete(n);for(let n of[...this.dirMeta.keys()])if(r(n))this.dirMeta.delete(n)}async drainPendingFiles(){this.flushInline();while(this.pendingFiles>0)await new Promise((e)=>this.drainWaiters.push(e))}maybeApplyNoatime(e){if(!this.noatimeRoots?.has(e))return;if(this.noatimeCalls>=uo)return;this.noatimeCalls++;let t;try{t=this.noatimeSpawn(fo,["+A",e])}catch(r){t={status:null,error:r}}if(t.error||t.status!==0){if(!this.noatimeWarned){this.noatimeWarned=!0;let r=t.error?.message??`chattr exited with ${t.status}`;this.onWarning?.(`Could not set no-atime on ${e}: ${r}`)}return}this.stats.noatimeRoots++}notifyDirectoryCreated(e){if(!this.onDirectoryCreated)return;try{this.onDirectoryCreated(e)}catch{}}parentPath(e){if(!this.fastParent)return Y.dirname(e);let t=e.lastIndexOf(Y.sep);if(t<=0)return Y.dirname(e);if(it()&&t===2&&e[1]===":")return e.slice(0,3);return e.slice(0,t)}ensureDirSync(e){if(e===this.lastDirSync&&(!this.fastParent||this.symlinkParents.size===0||!this.hasSymlinkAncestor(Y.resolve(e))))return;let t=Y.resolve(e);if(t===Y.parse(t).root){this.dirSafe.add(t),this.lastDirSync=e;return}if(this.hasSymlinkAncestor(t))throw new U(`Refusing to write through archive-created symlink: ${t}`);if(this.dirSafe.has(t)){this.lastDirSync=e;return}let r=Y.dirname(t);if(r!==t)this.ensureDirSync(r);try{Ja(t),this.dirSafe.add(t),this.lastDirSync=e,this.maybeApplyNoatime(t),this.notifyDirectoryCreated(t);return}catch(i){if(i.code!=="EEXIST")throw i}let n=Vt(t);if(n.isSymbolicLink()){if(!this.isBoundaryOrAncestor(t)){let i=bi(t);if(!this.canonicalRootsSync().some((s)=>de(i,s)))throw new U(`Directory symlink points outside allowed roots: ${t}`)}}else if(!n.isDirectory())throw new U(`Expected a directory at ${t}`);this.dirSafe.add(t),this.lastDirSync=e}async ensureDir(e){if(e===this.lastDir&&(!this.fastParent||this.symlinkParents.size===0||!this.hasSymlinkAncestor(Y.resolve(e))))return;let t=Y.resolve(e);if(t===Y.parse(t).root){this.dirSafe.add(t),this.lastDir=e;return}if(this.hasSymlinkAncestor(t))throw new U(`Refusing to write through archive-created symlink: ${t}`);if(this.dirSafe.has(t)){this.lastDir=e;return}let r=this.dirPromises.get(t);if(r)return r;let n=Y.dirname(t),i=(async()=>{if(n!==t)await this.ensureDir(n);try{await ro(t),this.dirSafe.add(t),this.lastDir=e,this.maybeApplyNoatime(t),this.notifyDirectoryCreated(t);return}catch(a){if(a.code!=="EEXIST")throw a}let s=await Ye(t);if(s.isSymbolicLink()){if(!this.isBoundaryOrAncestor(t)){let a=await Dr(t);if(!(await this.canonicalRoots()).some((c)=>de(a,c)))throw new U(`Directory symlink points outside allowed roots: ${t}`)}}else if(!s.isDirectory())throw new U(`Expected a directory at ${t}`);this.dirSafe.add(t),this.lastDir=e})();this.dirPromises.set(t,i);try{await i}finally{this.dirPromises.delete(t)}}async acquireSlot(){while(this.activeFiles>=this.concurrency)await new Promise((e)=>this.slotWaiters.push(e));if(this.activeFiles++,this.activeFiles>this.stats.maxActiveFiles)this.stats.maxActiveFiles=this.activeFiles}releaseSlot(){this.activeFiles--,this.slotWaiters.shift()?.()}async throttle(){while(this.bufferedBytes>this.maxBuffered)await new Promise((e)=>this.bufferWaiters.push(e))}notifyWrite(e){if(this.bufferedBytes-=e,this.bufferedBytes>this.stats.maxBufferedBytes)this.stats.maxBufferedBytes=this.bufferedBytes;if(this.bufferedBytes<=this.maxBuffered){let t=this.bufferWaiters.splice(0);for(let r of t)r()}}fail(e){if(!this.firstError)this.firstError=e}pendingFileDone(){if(this.pendingFiles--,this.completedFiles++,this.gcEvery>0&&this.completedFiles%this.gcEvery===0&&typeof globalThis.Bun?.gc==="function")globalThis.Bun.gc(!0);if(this.pendingFiles===0){let e=this.drainWaiters.splice(0);for(let t of e)t()}}identicalExisting(e,t,r){if(!this.skipIdentical)return!1;try{let n=Vt(t);if(n.isSymbolicLink()||!n.isFile())return!1;if(n.size!==e.size)return!1;if((n.mode&4095)!==(r&4095))return!1;return Math.floor(n.mtimeMs/1e3)===Math.floor(e.mtime)}catch{return!1}}startFile(e,t){if(!this.firstFileStarted)this.firstFileStarted=!0,this.onFirstFileStart?.();let r=(e.mode||420)&~this.umask,n={target:t,mode:r,mtime:e.mtime,size:e.size,chunks:[],buffered:0,written:0,needsChmod:!1,done:!1,sync:!1,ready:Jt,flushing:Jt};if(this.currentFile=n,this.fileWritten=0,this.remainingData=e.size,this.remainingPadding=(P-e.size%P)%P,this.pendingFiles++,this.identicalExisting(e,t,r)){n.skip=!0,this.stats.identicalSkipped++;return}let i=this.syncLimit>0&&e.size<=this.syncLimit;if(n.sync=i,i)return;let s=(async()=>{await this.ensureDir(this.parentPath(t)),await this.acquireSlot();let a=_e.O_WRONLY|_e.O_CREAT|_e.O_EXCL|zr;try{try{if(n.handle=Ur(await Br(t,a,r)),this.openHandles++,!this.firstFileOpened)this.firstFileOpened=!0,this.onFirstFileOpen?.()}catch(o){let c=o.code;if(c==="EEXIST"||c==="ELOOP"){let l=await Ye(t).catch(()=>{return});if(l?.isDirectory()&&!l.isSymbolicLink())throw new U(`Cannot replace directory with file: ${t}`);if(l){if(await Ve(t),this.invalidateDirectoryState(t),n.handle=Ur(await Br(t,a,r)),this.openHandles++,!this.firstFileOpened)this.firstFileOpened=!0,this.onFirstFileOpen?.()}else if(n.handle=Ur(await Br(t,a,r)),this.openHandles++,!this.firstFileOpened)this.firstFileOpened=!0,this.onFirstFileOpen?.()}else throw o}if((r&3584)!==0)n.needsChmod=!0}catch(o){throw this.fail(o),this.releaseSlot(),this.pendingFileDone(),o}})();n.ready=s,s.catch(()=>{})}async flushJob(e){if(e.chunks.length===0)return;if(await e.ready,!e.handle)throw new U(`Failed to open ${e.target}`);let t=e.chunks;e.chunks=[];let r=e.buffered;e.buffered=0;try{if(t.length===1){let n=t[0];await e.handle.write(n,0,n.byteLength,null)}else{let n=e.handle;if(typeof n.writev==="function")await n.writev(t);else for(let i of t)await e.handle.write(i,0,i.byteLength,null)}}finally{this.notifyWrite(r)}}writeData(e){let t=this.currentFile;if(!t)throw new U("Tar data appeared without a file header");if(t.skip){t.written+=e.byteLength;return}if(t.sync){t.chunks.push(e),t.buffered+=e.byteLength,t.written+=e.byteLength;return}return this.writeDataAsync(t,e)}async writeDataAsync(e,t){if(e.chunks.push(t),e.buffered+=t.byteLength,e.written+=t.byteLength,this.bufferedBytes+=t.byteLength,this.bufferedBytes>this.stats.maxBufferedBytes)this.stats.maxBufferedBytes=this.bufferedBytes;if(e.buffered>=4194304)e.flushing=e.flushing.then(()=>this.flushJob(e)),await e.flushing;if(this.bufferedBytes>this.maxBuffered)await this.throttle()}endFileData(){let e=this.currentFile;if(!e)return;if(this.currentFile=void 0,e.skip){if(e.written!==e.size)this.fail(new U(`Truncated data for ${e.target}: expected ${e.size}, got ${e.written}`));this.pendingFileDone();return}if(e.sync){if(e.written!==e.size){this.fail(new U(`Truncated data for ${e.target}: expected ${e.size}, got ${e.written}`)),this.pendingFileDone();return}if(this.writePool?.available){e.done=!0;try{return this.ensureParentSync(e.target),this.writePool.enqueue({path:e.target,chunks:e.chunks,size:e.size,mode:e.mode,mtime:e.mtime},this.workerDone)?.catch(this.workerDone)}catch(r){this.fail(r),this.pendingFileDone()}return}try{this.finishSyncFile(e)}catch(r){this.fail(r)}finally{this.pendingFileDone()}return}let t=(async()=>{await e.ready;try{if(await e.flushing,await this.flushJob(e),e.written!==e.size)throw new U(`Truncated data for ${e.target}: expected ${e.size}, got ${e.written}`);if(e.handle){if(e.needsChmod)await e.handle.chmod(e.mode);let r=e.mtime<0?new Date(e.mtime*1e3):e.mtime;await e.handle.utimes(r,r)}}finally{if(e.handle){let r=e.handle;e.handle=void 0,await r.close().catch(()=>{return}),this.openHandles--}}})().catch((r)=>{this.fail(r)}).finally(()=>{this.releaseSlot(),this.pendingFileDone()})}workerDone=(e)=>{if(e)this.fail(e);this.pendingFileDone()};finishSyncFile(e){if(e.done)return;if(e.done=!0,e.written!==e.size)throw new U(`Truncated data for ${e.target}: expected ${e.size}, got ${e.written}`);this.ensureParentSync(e.target);let t=_e.O_WRONLY|_e.O_CREAT|_e.O_EXCL|zr,r,n=!1;try{try{r=qt(e.target,t,e.mode)}catch(i){let s=i.code;if(s!=="EEXIST"&&s!=="ELOOP")throw i;let a=(()=>{try{return Vt(e.target)}catch{return}})();if(a?.isDirectory()&&!a.isSymbolicLink())throw new U(`Cannot replace directory with file: ${e.target}`);if(a)ja(e.target),this.invalidateDirectoryState(e.target),r=qt(e.target,t,e.mode);else r=qt(e.target,t,e.mode)}if(!this.firstFileOpened)this.firstFileOpened=!0,this.onFirstFileOpen?.();if((e.mode&3584)!==0)n=!0;try{if(e.chunks.length===1)ki(r,e.chunks[0]);else if(e.chunks.length>1)try{Za(r,e.chunks)}catch(s){let a=s.code;if(a!=="ENOSYS"&&a!=="EINVAL"&&a!=="ENOTSUP")throw s;for(let o of e.chunks)ki(r,o)}if(n)yi(r,e.mode);let i=e.mtime<0?new Date(e.mtime*1e3):e.mtime;wi(r,i,i)}finally{gi(r)}}catch(i){throw i}}inlineHost(){if(this.inlineHostCache===void 0)this.inlineHostCache=process.platform==="linux"&&process.arch==="x64"&&typeof Bun<"u"&&/intel/i.test(so()[0]?.model??"");return this.inlineHostCache}inlineEligible(){if(!this.fastTar||this.inlineFiles>=Si)return!1;let e=this.archiveBytes;if(e===void 0||e<=0||e>co)return!1;if(!this.writeWorkersAuto||this.syncLimit<=0)return!1;return this.inlineHost()}inlineNativeReady(){if(!this.inlineNativeChecked)this.inlineNativeChecked=!0,this.inlineNative=hi();return this.inlineNative!==void 0}inlineEntry(e){return!this.skipIdentical&&!this.onEntry&&e<=jt&&this.inlineEligible()&&this.inlineNativeReady()}enqueueInline(e){if(this.inlineBytes>0&&this.inlineBytes+e.size>jt)this.flushInline();if(this.inlineJobs.push(e),this.inlineBytes+=e.size,this.inlineFiles++,this.inlineBytes>=jt||this.inlineJobs.length>=oo||this.inlineFiles>=Si)this.flushInline()}finishInlineJob(e,t){this.finishSyncFile({target:e.path,mode:e.mode,mtime:e.mtime,size:e.size,chunks:[t],buffered:t.byteLength,written:e.size,needsChmod:!1,done:!1,sync:!0,ready:Jt,flushing:Jt})}flushInline(){let e=this.inlineJobs;if(e.length===0)return;this.inlineJobs=[],this.inlineBytes=0;let t;try{t=mi(this.inlineNative,e)}catch(n){for(let i=0;i<e.length;i++)this.fail(n),this.pendingFileDone();return}if(t.status!==void 0&&t.status<0){let n=Error(`Invalid write batch layout (${t.status})`);for(let i=0;i<e.length;i++)this.fail(n),this.pendingFileDone();return}let r=t.dataOffset;for(let n=0;n<e.length;n++){let i=e[n],s=t.buffer.subarray(r,r+i.size);r+=i.size;let a=t.status===void 0?1:t.results[n];if(a===0){this.stats.inlineNativeFiles++,this.pendingFileDone();continue}if(a<0){this.fail(Error(`Cannot write ${i.path} (errno ${-a})`)),this.pendingFileDone();continue}try{this.finishInlineJob(i,s)}catch(o){this.fail(o)}this.pendingFileDone()}}async handleDirectory(e,t){if(this.syncLimit>0)this.ensureDirSync(t);else await this.ensureDir(t);if(this.stats.directories++,!this.deferDirectoryMetadata)this.dirMeta.set(t,{mode:e.mode,mtime:e.mtime})}async handleSymlink(e,t){if(await this.ensureDir(this.parentPath(t)),await this.drainPendingFiles(),this.isBoundaryOrAncestor(t))throw new U(`Cannot replace a trusted path boundary with symlink: ${t}`);try{let r=await Ye(t);if(r.isDirectory()&&!r.isSymbolicLink())throw new U(`Cannot replace directory with symlink: ${t}`);await Ve(t),this.invalidateDirectoryState(t)}catch(r){if(r.code!=="ENOENT")throw r}await no(e.linkname,t);try{await to(t,e.mtime,e.mtime)}catch(r){let n=r.code;if(n!=="ENOSYS"&&n!=="EPERM"&&n!=="ENOTSUP")throw r}this.invalidateDirectoryState(t),this.symlinkParents.add(t),this.stats.symlinks++}async handleHardlink(e,t){let r=this.resolveEntryTarget(e.linkname);await this.ensureDir(this.parentPath(t)),this.pendingHardlinks.push({target:t,linkTarget:r}),this.stats.hardlinks++}async handleEntry(e){if(this.stats.entries++,this.onEntry?.(e),!this.fastTar&&e.sparse)throw new U(`Sparse tar entries are not supported: ${e.name}`);if(e.type==="pax"||e.type==="globalPax"||e.type==="longname"||e.type==="longlink")return;let t;try{t=this.resolveEntryTarget(e.name)}catch(r){throw r}switch(e.type){case"dir":await this.handleDirectory(e,t);return;case"symlink":await this.handleSymlink(e,t);return;case"hardlink":await this.handleHardlink(e,t);return;case"fifo":case"char":case"block":this.stats.skipped++,this.onWarning?.(`Skipping special file in cache archive: ${e.name}`);return;case"file":this.startFile(e,t),this.stats.files++;return}}beginMeta(e){if(e.size>ao)throw new U(`Tar metadata entry is too large (${e.size} bytes)`);if(this.meta={entry:e,remaining:e.size,padding:(P-e.size%P)%P,chunks:[],collected:0},this.state=e.size===0?"header":"meta",e.size===0)this.applyMeta()}applyMeta(){let e=this.meta;if(!e)return;this.meta=void 0;let t=Buffer.concat(e.chunks,e.collected);switch(e.entry.type){case"globalPax":{for(let[r,n]of Or(t))this.globalPax.set(r,n);break}case"pax":{let r=new Map(this.globalPax);for(let[n,i]of Or(t))r.set(n,i);this.pendingPax=r;break}case"longname":this.pendingLongName=t.toString("utf8").replace(/\0.*$/s,"");break;case"longlink":this.pendingLongLink=t.toString("utf8").replace(/\0.*$/s,"");break}}consumeMeta(e){let t=this.meta,r=Math.min(t.remaining,e.byteLength);if(r>0)t.chunks.push(Buffer.from(e.subarray(0,r))),t.collected+=r,t.remaining-=r;if(t.remaining===0)this.applyMeta(),this.remainingPadding=(P-t.collected%P)%P,this.state=this.remainingPadding>0?"padding":"header"}beginEntryFromHeader(e,t){let n=ai(e,this.parsedBytes-P,!this.fastTar).entry;if(this.fastTar){if(n.type==="globalPax"||n.type==="longname"||n.type==="longlink")throw new U(`Fast archive contains unsupported metadata entry: ${n.type}`)}if(n.type==="pax"||n.type==="globalPax"||n.type==="longname"||n.type==="longlink"){this.beginMeta(n);return}if(this.pendingLongName!==void 0)n.name=this.pendingLongName;if(this.pendingLongLink!==void 0)n.linkname=this.pendingLongLink;if(this.pendingPax)n=oi(n,this.pendingPax);if(this.pendingLongName=void 0,this.pendingLongLink=void 0,this.pendingPax=void 0,!this.fastTar&&n.type==="file"&&n.sparse)throw new U(`Sparse tar entries are not supported: ${n.name}`);if(this.remainingData=n.size,this.fileWritten=0,this.remainingPadding=(P-n.size%P)%P,n.type==="file"){this.startFile(n,this.resolveEntryTarget(n.name));let i=t-n.size-this.remainingPadding;if(!this.inlineEntry(n.size)&&!this.writePool&&this.writeWorkers>0&&this.currentFile?.sync&&(this.fastTar||++this.smallFiles>Ei||i>Ei*1024))this.writePool=new Pr(this.workerCount(),this.wide?{wide:!0}:void 0);if(this.stats.entries++,this.onEntry?.(n),this.stats.files++,this.state=n.size>0?"data":"padding",n.size===0)return this.endFileData()}else return this.state="padding",this.handleEntry(n)}async write(e){if(this.firstError)throw this.firstError;if(this.state==="done")return;this.signal?.throwIfAborted();try{let t=Buffer.isBuffer(e)?e:Buffer.from(e.buffer,e.byteOffset,e.byteLength),r=0;if(this.remainder.length>0){let n=P-this.remainder.length;if(t.length<n){this.remainder=Buffer.concat([this.remainder,t]);return}let i=Buffer.concat([this.remainder,t.subarray(0,n)]);if(this.remainder=Buffer.alloc(0),r=n,this.parsedBytes+=P,Rr(i)){this.state="done";return}if(this.inlineJobs.length>0)this.flushInline();let s=this.beginEntryFromHeader(i,t.length-r);if(s)await s}while(r<t.length){if(this.firstError)throw this.firstError;switch(this.state){case"header":{if(t.length-r<P){this.remainder=Buffer.from(t.subarray(r)),r=t.length;break}let i=!this.onEntry&&this.inlineEligible()&&this.inlineNativeReady();if(this.fastTar&&!this.onEntry&&!this.pendingPax&&!this.skipIdentical&&(i||this.writePool?.available)&&t[r+156]===48&&!t[r+345]){let o=ge(t,r+124,12),c=r+P+Math.ceil(o/P)*P,l=i&&o<=jt;if(o>=0&&o<=this.syncLimit&&c<=t.length&&(l||this.writePool?.available)){let d=t.indexOf(0,r),u=t.toString("utf8",r,d<0?r+100:Math.min(r+100,d)),p=this.resolveEntryTarget(u);this.ensureParentSync(p);let h=ge(t,r+100,8)&4095||420,w=ge(t,r+136,12),y=t.subarray(r+P,r+P+o);if(this.stats.entries++,this.stats.files++,this.stats.fileBytes+=o,this.parsedBytes+=P,this.pendingFiles++,r=c,l){this.enqueueInline({path:p,chunks:[y],size:o,mode:h&~this.umask,mtime:w});break}let g=this.writePool.enqueue({path:p,chunks:[y],size:o,mode:h&~this.umask,mtime:w},this.workerDone);if(g)await g.catch(this.workerDone);break}}let s=t.subarray(r,r+P);if(r+=P,this.parsedBytes+=P,Rr(s)){this.state="done";break}if(this.inlineJobs.length>0)this.flushInline();let a=this.beginEntryFromHeader(s,t.length-r);if(a)await a;break}case"meta":{let n=this.meta.remaining;this.consumeMeta(t.subarray(r));let i=n-(this.meta?.remaining??0);if(r+=i,i===0&&this.state==="meta")r=t.length;break}case"data":{let n=t.length-r,i=Math.min(n,this.remainingData);if(i>0){if(this.currentFile){let s=this.writeData(t.subarray(r,r+i));if(s)await s;this.stats.fileBytes+=i}this.remainingData-=i,this.fileWritten+=i,r+=i}if(this.bufferedBytes>this.maxBuffered)await this.throttle();if(this.remainingData===0){if(this.state=this.remainingPadding>0?"padding":"header",this.state==="header"){let s=this.endFileData();if(s)await s}}break}case"padding":{let n=Math.min(t.length-r,this.remainingPadding);if(r+=n,this.remainingPadding-=n,this.remainingPadding===0){if(this.state="header",this.currentFile){let i=this.endFileData();if(i)await i}}break}case"done":r=t.length;break}}if(this.remainder.length>0);}catch(t){throw await this.closeCurrentAndWait().catch(()=>{return}),t}}async closeCurrentAndWait(){if(this.flushInline(),this.currentFile)await this.endFileData();while(this.pendingFiles>0)await new Promise((e)=>this.drainWaiters.push(e));await this.writePool?.close()}async finish(){let e=this.remainder.length>0&&this.state!=="done",t=this.state==="data"&&this.remainingData>0,r=this.state==="padding"&&this.remainingPadding>0,n=this.state==="meta"&&this.meta&&this.meta.remaining>0;if(e||t||r||n){if(await this.closeCurrentAndWait(),e)throw new U(`Truncated tar header (${this.remainder.length} trailing bytes)`);if(t)throw new U(`Truncated tar data (${this.remainingData} bytes missing)`);if(r)throw new U(`Truncated tar padding (${this.remainingPadding} bytes missing)`);throw new U(`Truncated tar metadata (${this.meta?.remaining??0} bytes missing)`)}let i=performance.now();await this.closeCurrentAndWait(),this.finishWriterWaitMs=performance.now()-i;let s=performance.now();await this.resolveHardlinks(),this.finishHardlinkMs=performance.now()-s;let a=performance.now();if(this.applyDirectoryMetadata(),this.finishDirMetaMs=performance.now()-a,ce())m("identicalSkipped",this.stats.identicalSkipped),m("skipIdentical",this.skipIdentical),m("cloneHardlinks",this.cloneHardlinks),m("fastParent",this.fastParent),m("finishWriterWaitMs",this.finishWriterWaitMs),m("finishHardlinkMs",this.finishHardlinkMs),m("finishDirMetaMs",this.finishDirMetaMs),m("hardlinkSourceMs",this.hardlinkSourceMs),m("hardlinkSafetyMs",this.hardlinkSafetyMs),m("hardlinkTargetPrepMs",this.hardlinkTargetPrepMs),m("hardlinkLinkMs",this.hardlinkLinkMs),m("hardlinkCount",this.pendingHardlinks.length),m("hardlinkConcurrency",this.hardlinkConcurrency);if(this.firstError)throw this.firstError;return this.stats}async checkHardlinkSource(e){let t=performance.now();for(let a of[...this.blockedSymlinks,...this.symlinkParents])if(de(e,a))throw new U(`Hardlink target is below an archive symlink: ${e}`);let r;try{r=await Dr(e)}catch(a){if(a.code==="ENOENT")return this.hardlinkSafetyMs+=performance.now()-t,{status:"missing"};throw a}if(!(await this.canonicalRoots()).some((a)=>de(r,a)))throw new U(`Hardlink target escapes allowed roots: ${e}`);this.hardlinkSafetyMs+=performance.now()-t;let i=performance.now(),s;try{s=await Ye(e,{bigint:!0})}catch(a){if(a.code==="ENOENT")return this.hardlinkSourceMs+=performance.now()-i,{status:"missing"};throw a}if(s.isSymbolicLink()||!s.isFile())throw new U(`Hardlink source is not a regular file: ${e}`);return this.hardlinkSourceMs+=performance.now()-i,{status:"ok",dev:s.dev,ino:s.ino,size:s.size}}hardlinkPathsConflict(e,t){return e===t||de(e,t)||de(t,e)}hardlinksConflict(e,t){return this.hardlinkPathsConflict(e.target,t.target)||this.hardlinkPathsConflict(e.target,t.linkTarget)||this.hardlinkPathsConflict(t.target,e.linkTarget)}async resolveOneHardlink(e){try{let t=await this.checkHardlinkSource(e.linkTarget);if(t.status==="missing")return{status:"missing"};let r=performance.now();await this.ensureDir(this.parentPath(e.target));try{let s=await Ye(e.target);if(s.isDirectory()&&!s.isSymbolicLink())throw new U(`Cannot replace directory with hardlink: ${e.target}`);await Ve(e.target),this.invalidateDirectoryState(e.target)}catch(s){if(s.code!=="ENOENT")throw s}this.hardlinkTargetPrepMs+=performance.now()-r;let n=performance.now();if(this.cloneHardlinks){await Qa(e.linkTarget,e.target,_e.COPYFILE_FICLONE??2);let s;try{s=await Ye(e.target,{bigint:!0})}catch(a){throw await Ve(e.target).catch(()=>{return}),a}if(s.isSymbolicLink()||!s.isFile()||s.size!==t.size)throw await Ve(e.target).catch(()=>{return}),new U(`Clone source changed while copying: ${e.linkTarget}`);return this.hardlinkLinkMs+=performance.now()-n,{status:"linked"}}await eo(e.linkTarget,e.target);let i;try{i=await Ye(e.target,{bigint:!0})}catch(s){throw await Ve(e.target).catch(()=>{return}),s}if(i.isSymbolicLink()||!i.isFile()||i.dev!==t.dev||i.ino!==t.ino)throw await Ve(e.target).catch(()=>{return}),new U(`Hardlink source changed while linking: ${e.linkTarget}`);return this.hardlinkLinkMs+=performance.now()-n,{status:"linked"}}catch(t){if(t.code==="ENOENT")return{status:"missing"};return{status:"error",error:t}}}async resolveHardlinks(){let e=this.pendingHardlinks,t=!0;while(e.length>0&&t){t=!1;let r=Array(e.length),n=[],i=0,s=-1,a,o=(l,d)=>{let u={index:l,item:d,promise:Promise.resolve()};u.promise=this.resolveOneHardlink(d).then((p)=>{if(r[l]=p,p.status==="error"){if(s<0||l<s)s=l,a=p.error}let h=n.indexOf(u);if(h>=0)n.splice(h,1)}),n.push(u)};try{while(i<e.length||n.length>0){while(i<e.length&&n.length<this.hardlinkConcurrency&&s<0){let l=e[i];if(n.some((d)=>this.hardlinksConflict(d.item,l)))break;o(i,l),i++}if(n.length===0)break;await Promise.race(n.map((l)=>l.promise))}}finally{if(n.length>0)await Promise.all(n.map((l)=>l.promise))}if(a)throw a;let c=[];for(let l=0;l<e.length;l++){let d=r[l];if(!d||d.status==="missing")c.push(e[l]);else if(d.status==="linked")t=!0}e=c}if(e.length>0){if(this.onDeferredHardlink){for(let r of e)this.onDeferredHardlink(r.target,r.linkTarget);return}throw new U(`Unresolved hardlink targets: ${e.map((r)=>r.target).join(", ")}`)}}applyDirectoryMetadata(){let e=[...this.dirMeta].sort((t,r)=>r[0].length-t[0].length);for(let[t,r]of e)try{let n=(r.mode||493)&~this.umask,i=new Date(r.mtime*1e3),s=Vt(t);if(s.isSymbolicLink())continue;if(Y.sep!=="/"||!s.isDirectory()){if(Y.sep!=="/"){qa(t,n),Xa(t,i,i);continue}throw new U(`Expected a directory at ${t}`)}let a=qt(t,_e.O_RDONLY|(_e.O_DIRECTORY??0)|zr);try{yi(a,n),wi(a,i,i)}finally{gi(a)}}catch(n){if(n.code!=="ENOENT")throw n}}}Ee();import{constants as Hr}from"node:fs";import{readdir as go,realpath as yo,stat as Ci}from"node:fs/promises";import*as Gr from"node:os";import*as J from"node:path";var wo=/[*?[]/;function st(){let e=process.env.GITHUB_WORKSPACE;return e?J.resolve(e):process.cwd()}function bo(e){if(e==="~")return Gr.homedir();if(e.startsWith("~/")||e.startsWith("~\\"))return J.join(Gr.homedir(),e.slice(2));return e}function _i(e){let t=e.trim();if(!t)return t;t=bo(t);let r=t.split(/[\\/]+/);for(let n=0;n<r.length;n++){if(r[n]==="..")throw new ue(`Invalid pattern '${e}'. Relative pathing '.' and '..' is not allowed.`);if(r[n]==="."&&n!==0)throw new ue(`Invalid pattern '${e}'. Relative pathing '.' and '..' is not allowed.`)}return t}function xi(e){let t=e.trim(),r=!1;while(t.startsWith("!"))r=!r,t=t.slice(1).trim();return{negate:r,value:t}}function Ai(e,t){return J.isAbsolute(e)?J.normalize(e):J.resolve(t,e)}function Li(e){return wo.test(e)}function ko(e,t){let r=Ai(_i(e),t),n=J.parse(r),s=r.slice(n.root.length).split(J.sep).filter(Boolean),a=[];for(let o of s){if(Li(o))break;a.push(o)}return a.length>0?J.join(n.root,...a):n.root}function Kr(e,t=st()){let r=new Set([J.resolve(t)]);for(let n of e){let{negate:i,value:s}=xi(n);if(i||!s||s.startsWith("#"))continue;try{r.add(J.resolve(ko(s,t)))}catch{}}return[...r]}function vo(e){let t=e.replace(/\\/g,"/"),r="";for(let n=0;n<t.length;n++){let i=t[n];if(i==="*")if(t[n+1]==="*")if(n++,t[n+1]==="/")n++,r+="(?:.*/)?";else r+=".*";else r+="[^/]*";else if(i==="?")r+="[^/]";else if(i==="["){let s=n+1;if(t[s]==="!"||t[s]==="^")s++;if(t[s]==="]")s++;while(s<t.length&&t[s]!=="]")s++;if(s>=t.length)r+="\\[";else{let a=t.slice(n+1,s);if(a.startsWith("!"))a=`^${a.slice(1)}`;r+=`[${a}]`,n=s}}else if("\\^$+.|(){}".includes(i))r+=`\\${i}`;else r+=i}return new RegExp(`^${r}$`)}function Mi(e,t){let r=e.replace(/\\/g,"/"),n=t.replace(/\\/g,"/"),i=globalThis.Bun;if(i?.Glob)try{return new i.Glob(r).match(n)}catch{}return vo(r).test(n)}async function Eo(e,t){let r=globalThis.Bun;if(!r?.Glob)return So(e,t);let n=[],i=new r.Glob(e);for await(let s of i.scan({cwd:t,dot:!0,onlyFiles:!1,followSymlinks:!1,absolute:!1}))n.push(s);return n}async function Ti(e,t,r,n,i){i?.throwIfAborted();let s;try{s=await yo(e)}catch{s=e}if(n.has(s))return;n.add(s);let a;try{a=await go(e,{withFileTypes:!0})}catch{return}for(let o of a){let c=J.join(e,o.name),l=J.relative(e,c).split(J.sep).join("/");if(Mi(t,l))r.push(c);if(o.isDirectory())await Ti(c,t,r,n,i)}}async function So(e,t){let r=[];return await Ti(t,e.split(J.sep).join("/"),r,new Set),r}async function $r(e){try{return await Ci(e),!0}catch{return!1}}async function Ri(e,t=st(),r){let n=[],i=[];for(let c of e){if(!c)continue;let l=c.trim();if(!l||l.startsWith("#"))continue;let{negate:d,value:u}=xi(l);if(!u)continue;let p=_i(u),h=Ai(p,t);if(d)i.push(h);else n.push(h)}let s=new Set;for(let c of n){r?.throwIfAborted();let l=J.parse(c),u=c.slice(l.root.length).split(J.sep).filter(Boolean),p=0;for(let f of u){if(Li(f))break;p++}let h=p>0?J.join(l.root,...u.slice(0,p)):l.root;if(p===u.length){if(await $r(h))s.add(h);continue}let w=u.slice(p).join("/")||"**",y;try{y=await Ci(h)}catch{continue}if(!y.isDirectory())continue;let g=await Eo(w,h);for(let f of g){let b=J.resolve(h,f);if(await $r(b))s.add(b)}if(/(^|\/)\*\*$/.test(w)&&await $r(h))s.add(h)}let a=[];for(let c of[...s].sort()){let l=!1;for(let d of i)if(Mi(d,c)){l=!0;break}if(!l)a.push(c)}let o=a.map((c)=>{let l=J.relative(t,c);return l===""?".":l.split(J.sep).join("/")});return{roots:a,names:o,workspace:t}}var nu=Hr.S_IXUSR|Hr.S_IXGRP|Hr.S_IXOTH;pe();oe();Ge();Ct();sr();import{createReadStream as ts,createWriteStream as Ec,mkdtempSync as Sc,rmSync as rs,statSync as ar}from"node:fs";import{pipeline as Cc}from"node:stream/promises";import{spawn as _c}from"node:child_process";import*as qe from"node:path";import{tmpdir as xc}from"node:os";function Ac(){return{entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0}}function Lc(e){let t=Buffer.allocUnsafe(8+e.byteLength);return t.writeUInt32LE(407710288,0),t.writeUInt32LE(e.byteLength,4),Buffer.from(e).copy(t,8),t}function xe(e){return Lc(Buffer.from(JSON.stringify(e),"utf8"))}var or=new Uint8Array([81,42,77,24,0,0,0,0]);function on(e){return e.byteLength>=4&&e[0]===80&&e[1]===42&&e[2]===77&&e[3]===24}function is(e){return on(e)||e.byteLength>=4&&e[0]===81&&e[1]===42&&e[2]===77&&e[3]===24}async function ns(e,t){async function*r(){yield*e}let n=[];for await(let i of $e(r(),t))n.push(Buffer.from(i));return Buffer.concat(n)}function Mc(e,t){let r=ct(t.root,e.workspace);return{name:r.endsWith("/")?r:`${r}/`,mode:t.rootStat.mode&4095,uid:t.rootStat.uid,gid:t.rootStat.gid,size:0,mtime:Re(t.rootStat),type:"dir",linkname:"",uname:"",gname:"",devmajor:0,devminor:0}}function Tc(e){let t=Be(e,{paxPrefix:qe.basename(e.name)||"entry"});return[...t.preamble,t.header]}function ss(e,t,r){if(t==="gzip")return;let n=r===void 0?Rt(e):r;if(!n)return;return Rc(e,n)}async function*Rc(e,t){let r=Mc(e,t),n=Sc(qe.join(xc(),"fast-cache-frame-")),i=process.env.FAST_CACHE_FRAGMENT_SCRIPT||"",s=i?[i,"--write-fragment"]:["--write-fragment"],a=t.groups.map((L,D)=>({index:D,group:L,output:qe.join(n,`${D}.zst`),sidecar:qe.join(n,`${D}.json`),stderr:[],settledBytes:0,readBytes:0,removed:!1,started:!1})),o=Ac(),c=[],l=0,d=0,u=0,p=4194304,h=0,w=0,y=0,g=0,f=0,b=0,E=0,k=0,S=0,T=[];function C(){if(!ce())return;let L=0;for(let D of a){if(D.removed)continue;try{L+=ar(D.output).size}catch{}}if(g++,L<=y)return;y=L;try{let D=process.memoryUsage();f=D.heapUsed,b=D.arrayBuffers,E=D.external,k=D.rss}catch{}}let G=Math.max(1,Math.min(a.length,parseInt(process.env.FAST_CACHE_FRAGMENT_CONCURRENCY??"0",10)||a.length)),W=0,z=0,I=0,F=!1;function B(){while(!F&&I<a.length&&W<G){let L=a[I++];if(L.started=!0,W++,W>z)z=W;let D=_c(process.execPath,[...s,L.output,e.workspace,...L.group],{env:{...process.env,FAST_CACHE_FRAGMENT_COMPRESSION:"zstd",FAST_CACHE_ZSTD_WORKERS:"0",FAST_CACHE_DEFERRED_HARDLINKS:L.sidecar},stdio:["ignore","ignore","pipe"]});L.child=D,D.stderr?.on("data",(K)=>L.stderr.push(K));let ee=new Promise((K,q)=>{D.on("error",q),D.on("exit",(O)=>K(O??1))});L.exited=ee,ee.then((K)=>{if(W--,K!==0)F=!0;else{try{L.settledBytes=ar(L.output).size}catch{L.settledBytes=0}if(h+=L.settledBytes,T.push(L.settledBytes),d+=L.settledBytes,d>u)u=d;C()}B()}).catch(()=>{W--,F=!0,B()})}}B();try{yield xe({t:"FCA",v:1});let D=await ns(Tc(r),"zstd-without-long");yield xe({t:"f",k:"root",n:D.byteLength}),yield D;for(let O of a){B();let _=O.exited;if(!_)throw Error(`Save fragment ${O.index} was never started`);let N=await _;if(N!==0)throw Error(`Save fragment failed (${N}): ${Buffer.concat(O.stderr).toString("utf8").slice(-2e3)}`);let V=sn(O.sidecar);ir(o,V.stats),l+=(V.cpuUserMs??0)+(V.cpuSystemMs??0);for(let M of V.linkedPaths)c.push(M);d-=O.settledBytes,O.settledBytes=0;let v=ar(O.output).size;yield xe({t:"f",k:"fragment",n:v}),C();let A=ts(O.output),R=0;for await(let M of A){if(w+=M.byteLength,O.readBytes+=M.byteLength,M.byteLength>S)S=M.byteLength;if(R+=M.byteLength,R>=p)R=0,C();yield M}O.removed=!0,rs(O.output,{force:!0}),C()}if(c.length){let O=nn(e,c,o),_=qe.join(n,"linked.zst");await Cc($e(O,"zstd-without-long"),Ec(_)),yield xe({t:"f",k:"links",n:ar(_).size}),yield*ts(_)}let K=await ns([De],"zstd-without-long");yield xe({t:"f",k:"tail",n:K.byteLength}),yield K,o.entries++,o.directories+=1,se("archive.uncompressed",o.uncompressedBytes),e.onFileBytes?.(o.uncompressedBytes),yield xe({t:"end"}),m("parallelFragments",t.groups.length),m("frameEstimatedBytes",t.estimatedBytes),m("frameConcurrencyLimit",G),m("frameConcurrencyMax",z),m("deferredHardlinks",o.hardlinks),m("framedArchive",!0),m("frameWorkerCpuMs",l),m("frameOrderWaitMaxBytes",u),m("frameSpoolWrittenBytes",h),m("frameSpoolReadBytes",w),m("frameSpoolMaxBytes",y),m("frameSpoolSamples",g),m("frameSpoolMaxHeapUsedBytes",f),m("frameSpoolMaxArrayBuffersBytes",b),m("frameSpoolMaxExternalBytes",E),m("frameSpoolMaxRssBytes",k),m("frameSpoolMaxReadChunkBytes",S),m("frameSpoolFragmentBytes",T),e.onStats?.(o)}finally{for(let L of a)if(L.child&&L.child.exitCode===null)L.child.kill("SIGKILL");rs(n,{recursive:!0,force:!0})}}oe();Ge();class cr{buffer=Buffer.alloc(0);iterator;constructor(e,t){this.iterator=async function*(){if(e.byteLength>0)yield e;yield*t}()[Symbol.asyncIterator]()}async read(e){while(this.buffer.byteLength<e){let r=await this.iterator.next();if(r.done)throw Error(`Framed archive ended ${e-this.buffer.byteLength} bytes early`);this.buffer=Buffer.concat([this.buffer,Buffer.from(r.value)])}let t=this.buffer.subarray(0,e);return this.buffer=this.buffer.subarray(e),t}async*take(e){let t=e;while(t>0){if(this.buffer.byteLength===0){let n=await this.iterator.next();if(n.done)throw Error(`Framed archive ended ${t} bytes early`);this.buffer=Buffer.from(n.value)}let r=Math.min(t,this.buffer.byteLength);yield this.buffer.subarray(0,r),this.buffer=this.buffer.subarray(r),t-=r}}async readExact(e){let t=Buffer.allocUnsafe(e),r=0;while(r<e){if(this.buffer.byteLength===0){let i=await this.iterator.next();if(i.done)throw Error(`Framed archive ended ${e-r} bytes early`);this.buffer=Buffer.from(i.value)}let n=Math.min(e-r,this.buffer.byteLength);this.buffer.copy(t,r,0,n),this.buffer=this.buffer.subarray(n),r+=n}return t}async drain(){this.buffer=Buffer.alloc(0);while(!(await this.iterator.next()).done);}}async function cn(e){let t=await e.read(8),r=t.readUInt32LE(0);if(r<407710288||r>407710303)throw Error(`Expected a skippable frame, got magic 0x${r.toString(16)}`);let n=t.readUInt32LE(4);if(n>16777216)throw Error(`Framed archive metadata is too large: ${n} bytes`);let i=await e.read(n);return JSON.parse(i.toString("utf8"))}async function Oc(e,t){let r=$t("zstd");if(!r)throw Error("Frame is not zstd compressed");let n=(async()=>{for await(let i of r)se("decompressed",i.byteLength),await t.write(i)})();n.catch((i)=>r.destroy(i));try{for await(let i of e)if(!r.write(i))await rt(r);r.end(),await n}catch(i){throw r.destroy(i),await n.catch(()=>{return}),i}}async function as(e,t,r){let n=new cr(e,t);while(!0){let i=await cn(n);if(i.t==="f"){if(typeof i.n!=="number"||i.n<0)throw Error("Framed archive has an invalid frame length");await Oc(n.take(i.n),r);continue}if(i.t==="FCA")continue;await n.drain();return}}import{Worker as Nc}from"node:worker_threads";var Fc=`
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
`;class dn{concurrency;workers=[];queue=[];nextId=1;closed=!1;constructor(e){this.concurrency=e;let t=Math.max(1,Math.floor(e));for(let r=0;r<t;r++){let n=new Nc(Fc,{eval:!0}),i={worker:n,busy:!1,dead:!1};n.on("message",(s)=>this.onMessage(i,s)),n.on("error",(s)=>this.failWorker(i,s)),n.on("exit",(s)=>{if(!this.closed)this.failWorker(i,Error(`frame decode worker exited ${s}`))}),this.workers.push(i)}}get available(){return this.workers.filter((e)=>!e.dead).length}decode(e,t=!1){if(this.closed)return Promise.reject(Error("frame decoder pool is closed"));return new Promise((r,n)=>{this.queue.push({id:this.nextId++,input:e,discard:t,resolve:r,reject:n}),this.dispatch()})}dispatch(){if(this.closed)return;for(let e of this.workers){if(e.dead||e.busy)continue;let t=this.queue.shift();if(!t)return;e.busy=!0,e.job=t;try{let r=t.input;if(!(r.byteOffset===0&&r.byteLength===r.buffer.byteLength&&!(r.buffer instanceof SharedArrayBuffer))){let i=new Uint8Array(r.byteLength);i.set(r),r=i}e.worker.postMessage({id:t.id,input:r,discard:t.discard},[r.buffer])}catch(r){e.busy=!1,e.job=void 0,t.reject(r)}}}onMessage(e,t){let r=e.job;if(e.busy=!1,e.job=void 0,!r||t.id!==r.id)return;if(t.error!==void 0)r.reject(Error(String(t.error)));else r.resolve({output:t.output??null,bytes:Number(t.bytes)||0});this.dispatch()}failWorker(e,t){if(e.dead)return;e.dead=!0,e.busy=!1;let r=e.job;if(e.job=void 0,r?.reject(t),this.available===0)while(this.queue.length)this.queue.shift().reject(t);else this.dispatch()}async close(){if(this.closed)return;this.closed=!0;let e=Error("frame decoder pool closed");while(this.queue.length)this.queue.shift().reject(e);await Promise.all(this.workers.map(async(t)=>{t.dead=!0,t.job?.reject(e),t.job=void 0,await t.worker.terminate()}))}}async function os(e,t,r,n,i={}){let s=i.discard===!0;if(!s&&!r)throw Error("feedFramedStreamParallel needs a sink unless discard=true");let a=new cr(e,t),o=Math.max(1,n.concurrency+1),c=[],l=!1,d=!1,u,p,h,w=0,y=()=>{let k=p;p=void 0,k?.()},g=()=>{let k=h;h=void 0,k?.()},f=(async()=>{try{for(;;){if(l)return;let k=await cn(a);if(k.t==="f"){if(typeof k.n!=="number"||k.n<0)throw Error("Framed archive has an invalid frame length");let S=await a.readExact(k.n);while(!l&&c.length>=o)await new Promise((G)=>{h=G});if(l)return;let T=w++,C=n.decode(S,s);C.catch(()=>{return}),c.push({index:T,promise:C}),y();continue}if(k.t==="FCA")continue;await a.drain();return}}catch(k){u=k}finally{d=!0,y()}})(),b=0,E=0;try{for(;;){if(c.length>0){let k=c.shift();if(c.length<o)g();let S=await k.promise;if(b++,E+=S.bytes,!s&&S.output)await r.write(S.output);continue}if(d){if(u)throw u;break}await new Promise((k)=>{p=k})}}finally{l=!0,g(),y(),await f.catch(()=>{return}),await Promise.allSettled(c.map((k)=>k.promise))}return{frames:b,decompressedBytes:E}}pe();import{createHash as Pc}from"node:crypto";import{accessSync as Bc,constants as Dc,statSync as Ic}from"node:fs";import*as cs from"node:path";function Uc(e){let t=globalThis.Bun?.CryptoHasher;if(t)try{return new t("sha256").update(e).digest("hex")}catch{}return Pc("sha256").update(e).digest("hex")}function dt(e,t,r=!1,n=process.platform){let i=e.slice();if(t)i.push(t);if(n==="win32"&&!r)i.push("windows-only");return i.push(Vn),Uc(i.join("|"))}function zc(e){let t=process.env.PATH??"",r=process.platform==="win32"?";":":",n=process.platform==="win32"?(process.env.PATHEXT??".EXE;.CMD;.BAT;.COM").split(";"):[""];for(let i of t.split(r)){if(!i)continue;for(let s of n){let a=cs.join(i,`${e}${s}`);try{if(!Ic(a).isFile())continue;if(process.platform!=="win32")Bc(a,Dc.X_OK);return a}catch{}}}return}function dr(){let e=(process.env.FAST_CACHE_COMPRESSION??"").trim().toLowerCase();if(e==="gzip")return"gzip";if(e==="zstd"||e==="zstd-without-long")return"zstd-without-long";let t=globalThis.Bun?.which;if(typeof t==="function")try{if(t("zstd"))return"zstd-without-long";return"gzip"}catch{}return zc("zstd")?"zstd-without-long":"gzip"}pe();Ee();Me();Me();pe();Ee();oe();oe();import*as ur from"node:https";import*as fs from"node:tls";var Wc=[8,0,3,6,19,31,12,4,11,14,5,32,2,10,7,13,15,30,1,18,9,16,17],ln=Wc.map((e)=>`productionresultssa${e}.blob.core.windows.net`),ds=0,Hc=50,$c=120,Gc=3e3,Kc=3e4;function ls(){let e=process.env.FAST_CACHE_PRECONNECT_COUNT,t=e===void 0?ds:Number(e);if(!Number.isFinite(t))return ln.slice(0,ds);return ln.slice(0,Math.max(0,Math.min(ln.length,Math.floor(t))))}function hs(){let e=Number(process.env.FAST_CACHE_PRECONNECT_WAIT_MS);return Number.isFinite(e)&&e>=0?e:$c}var Ae=!1,un=0,lt=0,Se,Ie,ut,lr=[],Ot=0,us=0;function Yc(){if(process.platform==="win32")return!0;if(process.env.FAST_CACHE_PRECONNECT==="0")return!0;for(let e of["HTTPS_PROXY","https_proxy","HTTP_PROXY","http_proxy","ALL_PROXY","all_proxy"])if(process.env[e])return!0;if(typeof Bun>"u"||typeof Bun.connect!=="function")return!0;return!1}function Vc(){let e=Number(process.env.FAST_CACHE_PRECONNECT_THRESHOLD_MS);return Number.isFinite(e)&&e>=0?e:Hc}function qc(e,t){let r=performance.now();return new Promise((n,i)=>{let s=!1,a=setTimeout(()=>{if(s)return;s=!0,i(Error("TCP probe timed out"))},3e3);a.unref?.();let o=Bun.connect;o({hostname:e,port:t,socket:{open(c){if(s)return;s=!0,clearTimeout(a);let l=performance.now()-r;try{if(typeof c.end==="function")c.end();else c.terminate?.()}catch{}n(l)},data(){},close(){},error(){}}}).catch((c)=>{if(s)return;s=!0,clearTimeout(a),i(c)})})}function Nt(e){if(e.timer)clearTimeout(e.timer),e.timer=void 0;try{e.socket.destroy()}catch{}}function fn(){if(ut)clearTimeout(ut),ut=void 0;lr=[]}function Jc(e,t,r){let n=fs.connect({host:e,port:443,servername:e,rejectUnauthorized:!0,ALPNProtocols:["http/1.1"]}),i={host:e,socket:n,ready:Promise.resolve()};i.ready=new Promise((s,a)=>{i.timer=setTimeout(()=>{if(i.readyMs!==void 0||i.error)return;i.error="preconnect timed out",Nt(i),a(Error(i.error))},Gc),i.timer.unref?.(),n.once("secureConnect",()=>{if(i.error)return;if(i.timer)clearTimeout(i.timer),i.timer=void 0;i.readyMs=performance.now()-r,s()}),n.once("error",(o)=>{if(i.error)return;if(i.timer)clearTimeout(i.timer),i.timer=void 0;i.error=String(o),a(o)})}),i.ready.catch(()=>{return}),n.on("error",()=>{return}),t.set(e,i),Ot++,m("uploadPreconnectLaunched",Ot)}function jc(e){let t=new Map,r=performance.now();us=e.length,Ot=0,lr=e.slice(),m("uploadPreconnectPlanned",us),m("uploadPreconnectLaunched",0);let n=Number(process.env.FAST_CACHE_PRECONNECT_BATCH),i=Number.isFinite(n)&&n>=1?Math.floor(n):4,s=Number(process.env.FAST_CACHE_PRECONNECT_STAGGER_MS),a=Number.isFinite(s)&&s>=0?Math.floor(s):10,o=()=>{ut=void 0;let c=lr.splice(0,i);for(let l of c)Jc(l,t,r);if(lr.length>0)ut=setTimeout(o,a),ut.unref?.()};return o(),t}function ms(){if(Ae||Yc())return;if(!process.env.ACTIONS_CACHE_SERVICE_V2)return;if(ls().length===0)return;let e=process.env.ACTIONS_RESULTS_URL;if(!e)return;let t;try{t=new URL(e)}catch{return}if(t.protocol!=="https:"||t.port)return;Ae=!0,un=performance.now();let r=++lt,n=Vc(),i=!1,s=!1,a=()=>{if(i)return;i=!0;let d=ls();if(m("uploadPreconnectCandidateDelayMs",Math.round((performance.now()-un)*10)/10),d.length===0){m("uploadPreconnectCandidates",0),m("uploadPreconnectPlanned",0),Ae=!1;return}Se=jc(d),m("uploadPreconnectCandidates",Se.size)},o=!1,c=()=>{if(r!==lt||!Ae||s)return;if(!o){o=!0,setTimeout(c,0).unref?.();return}a()},l=setTimeout(c,n);l.unref?.(),qc(t.hostname,443).then((d)=>{if(s=!0,clearTimeout(l),r!==lt||!Ae)return;if(m("uploadPreconnectProbeMs",Math.round(d*10)/10),d>n)a();else{if(Se){fn();for(let u of Se.values())Nt(u);Se=void 0}Ae=!1}},()=>{if(s=!0,clearTimeout(l),r!==lt)return;if(!Se)Ae=!1})}function ps(e){if(Ie)Ie.release();fn();let t=Se;if(Se=void 0,lt++,!t){Ae=!1;return}let r=e.toLowerCase(),n=t.get(r);m("uploadPreconnectHost",r),m("uploadPreconnectCandidates",Ot),m("uploadPreconnectLaunchedAtClaim",Ot),m("uploadPreconnectClaimed",n!==void 0),m("uploadPreconnectClaimMs",Math.round((performance.now()-un)*10)/10),m("uploadPreconnectReadyMs",n?.readyMs===void 0?null:Math.round(n.readyMs*10)/10);for(let a of t.values())if(a!==n)Nt(a);if(Ae=!1,!n)return;let i=!1,s={host:r,socket:n.socket,ready:n.ready,isReady:()=>n.readyMs!==void 0&&!n.error,isUsable:()=>!n.error&&!n.socket.destroyed,release:()=>{if(i)return;if(i=!0,Nt(n),Ie===s)Ie=void 0}};return Ie=s,s}function gs(){if(lt++,Ae=!1,fn(),Se){for(let e of Se.values())Nt(e);Se=void 0}if(Ie)Ie.release(),Ie=void 0}class ys extends ur.Agent{socket;constructor(e){super({keepAlive:!1,maxSockets:1}),this.socket=e}createConnection(e,t){let r=this.socket;if(this.socket=void 0,r)return r;return super.createConnection(e,t)}}function ws(e,t,r,n,i){let s=new URL(e);if(s.protocol!=="https:")return Promise.reject(Error("preconnected upload requires https"));let a=Number(process.env.FAST_CACHE_SOCKET_TIMEOUT_MS),o=Number.isFinite(a)&&a>0?a:Kc,c=new ys(n.socket),l=Buffer.isBuffer(t)?t:Buffer.from(t.buffer,t.byteOffset,t.byteLength);return new Promise((d,u)=>{let p=!1,h=(g,f)=>{if(p)return;if(p=!0,i?.removeEventListener("abort",y),g)u(g);else d(f)},w=ur.request({protocol:"https:",hostname:s.hostname,port:s.port||443,path:`${s.pathname}${s.search}`,method:"PUT",agent:c,signal:i,headers:{...r,"Content-Length":String(l.byteLength)}},(g)=>{let f=[],b=0;g.on("data",(E)=>{if(b>=65536)return;let k=Buffer.from(E),S=Math.min(k.byteLength,65536-b);f.push(k.subarray(0,S)),b+=S}),g.on("error",(E)=>h(E)),g.on("aborted",()=>h(Error("upload response aborted"))),g.on("end",()=>{if(g.complete===!1){h(Error("upload response incomplete"));return}h(null,{status:g.statusCode??0,statusText:g.statusMessage??"",body:Buffer.concat(f).toString("utf8")})})});function y(){w.destroy(Error("upload aborted"))}if(i?.aborted)y();else i?.addEventListener("abort",y,{once:!0});w.setTimeout(o,()=>{w.destroy(Error("upload timed out"))}),w.on("error",(g)=>h(g)),w.end(l)}).finally(()=>{c.destroy(),n.release()})}function ht(e){return new Promise((t)=>setTimeout(t,e))}function vs(e){if(process.platform==="win32"||process.env.FAST_CACHE_PRECONNECT==="0")return;let t=globalThis.fetch;if(!t||typeof t.preconnect!=="function")return;try{let r=t.preconnect(e);if(r&&typeof r.catch==="function")r.catch(()=>{return})}catch{}}function ft(e){return e===429||e===502||e===503||e===504||e>=500}var ye={requests:0,retries:0,status429:0,status503:0};function hn(e,t){if(ye.requests++,e===429)ye.status429++;if(e===503)ye.status503++;if(t)ye.retries++}function Es(e,t){return`${e.endsWith("/")?e:`${e}/`}${t}`}async function mt(e,t,r={}){let n=r.attempts??jn,i=r.delayMs??Xn,s;for(let a=1;a<=n;a++){let o=new Headers(t.headers);if(o.set("User-Agent",tt),r.token)o.set("Authorization",`Bearer ${r.token}`);for(let[c,l]of Object.entries(r.headers??{}))o.set(c,l);try{let c=await fetch(e,{...t,headers:o,signal:r.signal});hn(c.status,!c.ok&&a<n&&ft(c.status));let l=await c.text(),d;try{d=l?JSON.parse(l):{}}catch{d={}}if(c.ok)return{status:c.status,headers:c.headers,body:d,text:l};let u=d.message??d.msg??l??`Cache service responded with ${c.status}`;if(a<n&&ft(c.status)){ie(`HTTP ${c.status} from ${e}; retrying in ${i} ms`),await ht(i),s=new Q(u,c.status);continue}throw new Q(u,c.status)}catch(c){if(c instanceof Q&&!ft(c.statusCode??0))throw c;if(s=c,a<n){ie(`Request to ${e} failed: ${c.message}; retrying`),await ht(i);continue}throw c}}throw s instanceof Error?s:Error(String(s))}function Xc(e,t,r,n){return{async*[Symbol.asyncIterator](){let i=!1;try{while(!0){let s,a=new Promise((l,d)=>{s=setTimeout(()=>{r.abort(),d(Error(`Download made no progress for ${t} ms`))},t)}),o;try{o=await Promise.race([e.next(),a])}finally{if(s)clearTimeout(s)}if(o.done){i=!0;return}let c=o.value instanceof Uint8Array?o.value:new Uint8Array(o.value);if(c.byteLength===0)continue;n(c),yield c}}finally{if(!i){r.abort();try{await e.return?.()}catch{}}}}}}async function Ft(e,t,r,n={}){let i=t.headers.get("content-length"),s=i?parseInt(i,10):void 0,a=t.body;if(!a)throw new Q("Download response has no body",t.status);let o=a[Symbol.asyncIterator](),c=n.idleTimeoutMs??3e4,l=n.onChunk??(()=>{return}),d=0,u=new Uint8Array(0);while(u.byteLength<4){let h,w=new Promise((f,b)=>{h=setTimeout(()=>{r.abort(),b(Error(`Download made no progress for ${c} ms`))},c)}),y;try{y=await Promise.race([o.next(),w])}finally{if(h)clearTimeout(h)}if(y.done)break;let g=y.value instanceof Uint8Array?y.value:new Uint8Array(y.value);if(g.byteLength===0)continue;d+=g.byteLength,l(g),u=u.byteLength?Buffer.concat([u,g]):g}let p=Xc(o,c,r,(h)=>{d+=h.byteLength,l(h)});if(u.byteLength>0)ve("downloadFirstChunk");return{status:t.status,contentLength:s,first:u,rest:p,bytesRead:()=>d,url:e}}async function fr(e,t={}){let r=new AbortController,n=()=>r.abort();t.signal?.addEventListener("abort",n,{once:!0});let i=new Headers(t.headers);i.set("User-Agent",tt);let s;ve("downloadRequestStart");try{s=await fetch(e,{method:"GET",headers:i,redirect:"follow",signal:r.signal})}catch(a){throw t.signal?.removeEventListener("abort",n),a}if(ve("downloadResponseHeaders"),!s.ok){let a=await s.text().catch(()=>"");throw t.signal?.removeEventListener("abort",n),new Q(a||`Download failed with ${s.status}`,s.status)}return Ft(e,s,r,{idleTimeoutMs:t.idleTimeoutMs,onChunk:(a)=>se("download",a.byteLength)})}function Zc(e){let t=0;for(let r of e)t+=r.byteLength;return t}function Qc(e,t){let r=e.slice(),n=0;return new ReadableStream({pull(i){while(n<r.length){let s=r[n++];if(s.byteLength>0){i.enqueue(s);return}}if(t)t.settled=!0;i.close()},cancel(){if(t)t.settled=!0}})}function Ss(e,t,r){if(t===0){if(r)r.settled=!0;return{body:new Uint8Array(0)}}return{body:Qc(e,r),duplex:"half"}}class Cs{blockSize;capacity;free=[];allocated=0;constructor(e,t){this.blockSize=e;this.capacity=t}acquire(){let e=this.free.pop();if(e)return e;if(this.allocated>=this.capacity)throw Error(`Upload buffer pool exhausted (${this.capacity} blocks of ${this.blockSize} bytes)`);return this.allocated++,Buffer.allocUnsafe(this.blockSize)}release(e){this.free.push(e)}stats(){return{capacity:this.capacity,allocated:this.allocated,free:this.free.length}}}class mn{blockSize;parts=[];used=0;pooled;mode;pool;copiedBytes=0;ownedBytes=0;compactedBytes=0;quarantined=0;constructor(e,t){this.blockSize=e;this.pool=new Cs(e,t+1)}get pending(){return this.used}append(e,t,r,n){if(this.used===0&&this.mode===void 0)this.mode=n?"owned":"pooled";let i=e.subarray(t,t+r);if(this.mode==="owned"){if(n)if(e.buffer.byteLength>r*2)i=Buffer.from(i),this.compactedBytes+=r;else this.ownedBytes+=r;else i=Buffer.from(i),this.copiedBytes+=r;this.parts.push(i)}else{let s=this.pooled;if(!s)s=this.pool.acquire(),this.pooled=s;s.set(i,this.used),this.copiedBytes+=r}this.used+=r}take(){if(this.used===0)return;if(this.pooled)this.parts.push(this.pooled.subarray(0,this.used));let e={parts:this.parts,size:this.used,pooled:this.pooled};return this.parts=[],this.used=0,this.pooled=void 0,e}release(e,t=!0){if(e.parts.length=0,e.pooled){if(t)this.pool.release(e.pooled);else this.quarantined++;e.pooled=void 0}}stats(){let e=this.pool.stats();return{uploadBufferPoolCapacity:e.capacity,uploadBufferPoolAllocated:e.allocated,uploadBufferPoolQuarantined:this.quarantined,uploadSinkCopiedBytes:this.copiedBytes,uploadSinkOwnedBytes:this.ownedBytes,uploadSinkCompactedBytes:this.compactedBytes}}}function ed(e){let t=e.status===429||e.status===502||e.status===503||e.status===504||e.status>=500;if(hn(e.status,t),e.status<200||e.status>=300)throw new Q(e.body||`Upload failed with ${e.status}`,e.status)}function td(e,t,r){if(e.isReady())return Promise.resolve(e.isUsable());if(!e.isUsable()||t<=0||r?.aborted)return Promise.resolve(!1);return new Promise((n)=>{let i=!1,s=(c)=>{if(i)return;i=!0,clearTimeout(o),r?.removeEventListener("abort",a),n(c)},a=()=>s(!1),o=setTimeout(()=>s(!1),t);o.unref?.(),r?.addEventListener("abort",a,{once:!0}),e.ready.then(()=>s(e.isUsable()),()=>s(!1))})}async function bs(e,t,r,n,i){let s=()=>{se("upload",t.byteLength),n.onUploaded?.(t.byteLength)};if(!i.isUsable()){m("uploadPreconnectUsed","unusable"),i.release(),await Je(e,t,r,n);return}if(n.signal?.aborted){i.release(),await Je(e,t,r,n);return}let a=i.isReady(),o=performance.now(),c=await td(i,hs(),n.signal);if(m("uploadPreconnectWaitMs",Math.round((performance.now()-o)*10)/10),!c){m("uploadPreconnectUsed","timeout"),i.release(),await Je(e,t,r,n);return}try{let l=await ws(e,t,r,i,n.signal);ed(l),m("uploadPreconnectUsed",a?"ready":"waited"),s();return}catch(l){if(m("uploadPreconnectUsed","failed"),i.release(),n.signal?.aborted)throw l}await Je(e,t,r,n)}async function Je(e,t,r,n,i){let s=Array.isArray(t)?t:void 0,a=s?Zc(s):t.byteLength,o=4,c;for(let l=1;l<=4;l++){let d=s&&a>0?{settled:!1}:void 0;try{let u={method:"PUT",headers:{...r,"Content-Length":String(a)},signal:n.signal};if(s){let w=Ss(s,a,d);if(u.body=w.body,w.duplex)u.duplex=w.duplex}else u.body=t;let p;try{p=await fetch(e,u)}finally{if(d&&!d.settled&&i)i.settled=!1}if(hn(p.status,!p.ok&&l<4&&ft(p.status)),p.ok){se("upload",a),n.onUploaded?.(a),await p.arrayBuffer().catch(()=>{return});return}let h=await p.text().catch(()=>"");if(l<4&&ft(p.status)){await ht(250*l),c=new Q(h||`Upload failed with ${p.status}`,p.status);continue}throw new Q(h||`Upload failed with ${p.status}`,p.status)}catch(u){if(c=u,n.signal?.aborted)throw u;if(l<4){await ht(250*l);continue}throw u}}throw c instanceof Error?c:Error(String(c))}function rd(e){return Buffer.from(e.toString(16).padStart(16,"0"),"ascii").toString("base64")}function ks(e,t){let r=new URL(e);for(let[n,i]of Object.entries(t))r.searchParams.set(n,i);return r.toString()}class pn{url;blockSize;concurrency;signal;startedAt;builder;index=0;ids=[];inflight=new Set;startedBlocks=!1;totalSize=0;uploadRequestMs=0;firstUploadAt;failure;preconnected;constructor(e,t={}){this.url=e,this.blockSize=Math.max(4194304,t.blockSize??33554432),this.concurrency=Math.max(1,t.concurrency??6),this.signal=t.signal,this.startedAt=t.startedAt,this.builder=new mn(this.blockSize,this.concurrency);try{let r=new URL(e);if(m("uploadHost",r.hostname),r.protocol==="https:")this.preconnected=ps(r.hostname)}catch{}if(!this.preconnected)vs(this.url)}async write(e,t={}){this.totalSize+=e.byteLength;let r=t.owned===!0,n=0;while(n<e.byteLength){let i=Math.min(e.byteLength-n,this.blockSize-this.builder.pending);if(this.builder.append(e,n,i,r),n+=i,this.builder.pending===this.blockSize)await this.flushBlock()}}async flushBlock(){let e=this.builder.take();if(!e)return;let t=this.index++,r=t===0?this.preconnected:void 0;if(r)this.preconnected=void 0;else if(this.preconnected)this.preconnected.release(),this.preconnected=void 0;this.startedBlocks=!0;let n=rd(t);this.ids.push(n);let i=ks(this.url,{comp:"block",blockid:n});if(this.firstUploadAt===void 0)this.firstUploadAt=performance.now();let s=performance.now(),a={settled:!0},o={"x-ms-blob-type":"BlockBlob","x-ms-version":"2023-11-03","Content-Type":"application/octet-stream"},l=process.env.FAST_CACHE_UPLOAD_CONTIGUOUS==="1"||r?Buffer.concat(e.parts):e.parts,d;if(d=(r?bs(i,l,o,{signal:this.signal},r):Je(i,l,o,{signal:this.signal},a)).then(()=>{this.builder.release(e,a.settled)},(u)=>{throw this.builder.release(e,!1),this.failure??=u,u}).finally(()=>{this.uploadRequestMs+=performance.now()-s,this.inflight.delete(d)}),d.catch(()=>{return}),this.inflight.add(d),this.inflight.size>=this.concurrency)await Promise.race(this.inflight)}async finish(){if(!this.startedBlocks){let e=this.builder.take(),t=e?.parts??[];if(this.firstUploadAt===void 0)this.firstUploadAt=performance.now();let r=performance.now(),n=Buffer.concat(t),i=this.preconnected;this.preconnected=void 0;let s={"x-ms-blob-type":"BlockBlob","x-ms-version":"2023-11-03","Content-Type":"application/octet-stream"};try{if(i)await bs(this.url,n,s,{signal:this.signal},i);else await Je(this.url,n,s,{signal:this.signal})}finally{if(i?.release(),e)this.builder.release(e,!0)}this.uploadRequestMs+=performance.now()-r}else{await this.flushBlock();while(this.inflight.size>0){let n=(await Promise.allSettled([...this.inflight])).find((i)=>i.status==="rejected");if(n)throw n.reason}if(this.failure!==void 0)throw this.failure;let e='<?xml version="1.0" encoding="utf-8"?><BlockList>'+this.ids.map((r)=>`<Latest>${r}</Latest>`).join("")+"</BlockList>",t=ks(this.url,{comp:"blocklist"});await Je(t,Buffer.from(e,"utf8"),{"x-ms-version":"2023-11-03","Content-Type":"application/xml"},{signal:this.signal})}if(this.preconnected)this.preconnected.release(),this.preconnected=void 0;m("uploadRequestMs",this.uploadRequestMs),m("uploadBytes",this.totalSize),m("httpRequests",ye.requests),m("httpRetries",ye.retries),m("http429",ye.status429),m("http503",ye.status503);for(let[e,t]of Object.entries(this.builder.stats()))m(e,t);if(this.startedAt!==void 0&&this.firstUploadAt!==void 0)m("firstUploadMs",this.firstUploadAt-this.startedAt);return{size:this.totalSize}}}class gn{url;chunkSize;concurrency;token;signal;builder;offset=0;inflight=new Set;totalSize=0;uploadRequestMs=0;failure;constructor(e,t={}){this.url=e,this.chunkSize=Math.max(1,t.uploadChunkSize??t.blockSize??33554432),this.concurrency=Math.max(1,t.concurrency??4),this.token=t.token,this.signal=t.signal,this.builder=new mn(this.chunkSize,this.concurrency),vs(this.url)}async write(e,t={}){this.totalSize+=e.byteLength;let r=t.owned===!0,n=0;while(n<e.byteLength){let i=Math.min(e.byteLength-n,this.chunkSize-this.builder.pending);if(this.builder.append(e,n,i,r),n+=i,this.builder.pending===this.chunkSize)await this.flush()}}async flush(){let e=this.builder.take();if(!e)return;let t=e.size,r=this.offset,n=r+t-1;this.offset+=t;let i={"Content-Type":"application/octet-stream","Content-Range":`bytes ${r}-${n}/*`,"Content-Length":String(t)};if(this.token)i.Authorization=`Bearer ${this.token}`;let s={settled:!0},a;if(a=(async()=>{let o=performance.now(),c;for(let l=1;l<=3;l++){let d={settled:!1},u=Ss(e.parts,t,d),p={method:"PATCH",headers:{...i,"User-Agent":tt},body:u.body,signal:this.signal};if(u.duplex)p.duplex=u.duplex;let h;try{h=await fetch(this.url,p)}catch(y){if(!d.settled)s.settled=!1;if(c=y,this.signal?.aborted)throw y;if(l===3)throw y;await ht(250*l);continue}if(!d.settled)s.settled=!1;if(h.ok){se("upload",t),await h.arrayBuffer().catch(()=>{return}),this.uploadRequestMs+=performance.now()-o;return}let w=await h.text().catch(()=>"");if(c=new Q(w||`Cache service responded with ${h.status} during upload chunk`,h.status),this.signal?.aborted)throw c;if(!ft(h.status)||l===3)throw c;await ht(250*l)}throw c instanceof Error?c:Error(String(c))})().then(()=>{this.builder.release(e,s.settled)},(o)=>{throw this.builder.release(e,!1),this.failure??=o,o}).finally(()=>{this.inflight.delete(a)}),a.catch(()=>{return}),this.inflight.add(a),this.inflight.size>=this.concurrency)await Promise.race(this.inflight)}async finish(){await this.flush();while(this.inflight.size>0){let t=(await Promise.allSettled([...this.inflight])).find((r)=>r.status==="rejected");if(t)throw t.reason}if(this.failure!==void 0)throw this.failure;m("uploadRequestMs",this.uploadRequestMs),m("uploadBytes",this.totalSize),m("httpRequests",ye.requests),m("httpRetries",ye.retries),m("http429",ye.status429),m("http503",ye.status503);for(let[e,t]of Object.entries(this.builder.stats()))m(e,t);return{size:this.totalSize}}}function hr(e){let t=Ut();if(!t)throw Error("Cache Service Url not found, unable to restore cache.");return Es(t,`_apis/artifactcache/${e}`)}var yn="application/json;api-version=6.0-preview.1",_s={version:"v1",async getCacheEntry(e,t,r,n,i){let s=[e,...t],a=dt(r,n,i),o=`cache?keys=${encodeURIComponent(s.join(","))}&version=${a}`,c=await mt(hr(o),{method:"GET"},{token:Fe(),headers:{Accept:yn},attempts:2});if(c.status===204)return null;let l=c.body.archiveLocation;if(!l){let d=`Cache service responded with ${c.status}`;if(c.status===403&&c.text.includes("cache read denied:"))throw new Q(c.text,c.status);throw Error(d)}return gt(l),{cacheKey:c.body.cacheKey??"",archiveLocation:l,version:a}}};async function xs(e,t,r,n,i){let s=dt(t,r,n),a={key:e,version:s};if(i!==void 0)a.cacheSize=i;let o;try{o=await mt(hr("caches"),{method:"POST",headers:{"Content-Type":"application/json",Accept:yn},body:JSON.stringify(a)},{token:Fe(),attempts:2})}catch(c){if(c instanceof Q&&c.message.includes(Qn))throw new Pe(`Unable to reserve cache with key ${e}. More details: ${c.message}`);if(c instanceof Q&&c.statusCode===400)throw new fe(c.message);if(c instanceof Q&&c.statusCode!==void 0)throw new fe(`Unable to reserve cache with key ${e}, another job may be creating this cache.`);throw c}if(!o.body.cacheId)throw new fe(`Unable to reserve cache with key ${e}, another job may be creating this cache. More details: ${o.body.message??""}`);return{cacheId:o.body.cacheId,version:s}}async function As(e,t){let r=await mt(hr(`caches/${e}`),{method:"POST",headers:{"Content-Type":"application/json",Accept:yn},body:JSON.stringify({size:t})},{token:Fe(),attempts:2});if(r.status<200||r.status>=300)throw Error(`Cache service responded with ${r.status} during commit cache.`)}function Ls(e){return hr(`caches/${e}`)}pe();Ee();Me();function nd(e){let t=Ut();if(!t)throw Error("Cache Service Url not found, unable to restore cache.");return new URL(`/twirp/${Jn}/${e}`,t).href}async function wn(e,t){return(await mt(nd(e),{method:"POST",headers:{"Content-Type":"application/json",Accept:"application/json"},body:JSON.stringify(t)},{token:Fe(),attempts:5,delayMs:3e3})).body}var Ms={version:"v2",async getCacheEntry(e,t,r,n,i){let s=dt(r,n,i),a={key:e,version:s};if(t.length>0)a.restore_keys=t;let o;try{o=await wn("GetCacheEntryDownloadURL",a)}catch(c){if(c instanceof Q&&c.statusCode===403&&c.message.includes("cache read denied:"))throw c;throw c}if(!o.ok)return ie(`Cache not found for version ${s} of keys: ${[e,...t].join(", ")}`),null;if(!o.signed_download_url)throw Error("Cache not found.");return gt(o.signed_download_url),{cacheKey:o.matched_key||e,archiveLocation:o.signed_download_url,version:s}}};async function Ts(e,t,r,n){let i=dt(t,r,n),s;try{s=await wn("CreateCacheEntry",{key:e,version:i})}catch(a){let o=a.message??"";if(o.includes("cache write denied:"))throw new Pe(`Unable to reserve cache with key ${e}. More details: ${o}`);if(a instanceof Q)throw new fe(`Unable to reserve cache with key ${e}, another job may be creating this cache.`);throw new fe(`Unable to reserve cache with key ${e}.`)}if(!s.ok){let a=s.message??"";if(a.startsWith("cache write denied:"))throw new Pe(`Unable to reserve cache with key ${e}. More details: ${a}`);if(a)le(`Cache reservation failed: ${a}`);throw new fe(`Unable to reserve cache with key ${e}, another job may be creating this cache.`)}if(!s.signed_upload_url)throw new fe(`Unable to reserve cache with key ${e}.`);return gt(s.signed_upload_url),{uploadUrl:s.signed_upload_url,version:i}}async function Rs(e,t,r){let n=await wn("FinalizeCacheEntryUpload",{key:e,version:t,size_bytes:String(r)});if(!n.ok){if(n.message)throw new bt(n.message);throw Error(`Unable to finalize cache with key ${e}, another job may be finalizing this cache.`)}let i=parseInt(n.entry_id??"0",10);return Number.isFinite(i)?i:0}pe();Ee();oe();var Pt=1048576,id=256*Pt,Fs=32;function Os(e){let t=e?/^bytes\s+(\d+)-(\d+)\/(\d+)$/.exec(e.trim()):null;if(!t)throw Error("Range response has a missing or malformed Content-Range header");let r=Number(t[1]),n=Number(t[2]),i=Number(t[3]);if(!Number.isSafeInteger(r)||!Number.isSafeInteger(n)||!Number.isSafeInteger(i))throw Error("Range response has a non-numeric Content-Range header");if(n<r||i<=n)throw Error(`Range response has an invalid Content-Range ${r}-${n}/${i}`);return{start:r,end:n,total:i}}function sd(e,t,r,n){if(n>50)return Math.min(t,e+1);if(r>100&&r>n*2)return Math.max(2,e-1);return e}function ad(e){let t=Number(process.env.FAST_CACHE_RANGE_BLOCK_BYTES);if(Number.isInteger(t)&&t>=65536&&t<=128*Pt)return t;return e>=8?8*Pt:4*Pt}function od(e){if(e===void 0)return 1;let t=Number(e);return Number.isInteger(t)&&t>=1&&t<=Fs?t:1}function Ps(e=process.env,t=process.platform,r=typeof Bun<"u"){if(!r)return 1;let n=e.FAST_CACHE_DOWNLOAD_CONCURRENCY;if(n!==void 0)return od(n);if(zt(e,t))return 16;if(Hn(e,t))return 8;if($n(e,t))return 8;return 1}function Bs(e){try{let t=new URL(e);return t.protocol==="https:"&&t.hostname.endsWith(".blob.core.windows.net")}catch{return!1}}function Ns(e,t,r,n,i,s){let a={Range:`bytes=${t}-${r}`,"Accept-Encoding":"identity","User-Agent":tt};if(n)a["If-Match"]=n;let o=setTimeout(()=>i.abort(),s);return fetch(e,{method:"GET",headers:a,redirect:"follow",signal:i.signal}).finally(()=>clearTimeout(o))}async function Ds(e,t={}){let r=t.idleTimeoutMs??3e4,n=Math.min(Fs,Math.max(1,Math.floor(t.concurrency??1))),i=Math.max(1,Math.floor(t.blockBytes??ad(n))),s=(()=>{let v=Number(process.env.FAST_CACHE_RANGE_WINDOW_BYTES);if(Number.isInteger(v)&&v>=i&&v<=1024*Pt)return v;return Math.min(id,Math.max(i,n*i))})(),a=new AbortController,o=()=>a.abort();t.signal?.throwIfAborted(),t.signal?.addEventListener("abort",o,{once:!0});let c=0,l=(v)=>{c+=v.byteLength,se("download",v.byteLength)},d=async()=>(t.signal?.removeEventListener("abort",o),a.abort(),fr(e,{idleTimeoutMs:r,signal:t.signal})),u=ce(),p=performance.now(),h=u?[]:null,w=(v,x)=>{if(!h)return;h[v]={index:v,...x}},y=()=>Math.round((performance.now()-p)*10)/10;ve("downloadRequestStart");let g=await Ns(e,0,i-1,void 0,a,r);if(ve("downloadResponseHeaders"),h)w(0,{bytes:0,startMs:0,headersMs:y(),firstChunkMs:null,bodyDoneMs:null,yieldMs:null,consumerWaitMs:null});if(g.status===200)return Ft(e,g,a,{idleTimeoutMs:r,onChunk:l});if(g.status!==206)return d();let f;try{f=Os(g.headers.get("content-range"))}catch(v){throw a.abort(),t.signal?.removeEventListener("abort",o),v}let b=f.total,E=Math.min(i,b)-1;if(f.start!==0||f.end!==E)throw a.abort(),t.signal?.removeEventListener("abort",o),Error(`Range response ${f.start}-${f.end} does not match 0-${E}/${b}`);let k=g.headers.get("content-length");if(k!==null&&Number(k)!==f.end-f.start+1)throw a.abort(),t.signal?.removeEventListener("abort",o),Error("Range response Content-Length does not match Content-Range");let S=g.headers.get("etag");if(!S||S.startsWith("W/"))return d();let T=Math.ceil(b/i),C=E+1,G=(()=>{let v=b-C;if(v<=0||T>=n)return i;let x=Math.ceil(v/n),A=65536;return Math.max(A,Math.min(i,Math.ceil(x/A)*A))})(),W=C>=b?0:Math.ceil((b-C)/G),z=Math.max(1,Math.min(n,W||1,Math.floor(s/G)||1)),I=new Map,F=1,B,L=!1,D=(v)=>{if(B!==void 0||L)return;let x=v===1?C:C+(v-1)*G,A=Math.min(x+G,b)-1,R=A-x+1;if(h)w(v,{bytes:R,startMs:y(),headersMs:null,bodyDoneMs:null,yieldMs:null,consumerWaitMs:null,consumerWaitStartMs:null});let M=(async()=>{let H=await Ns(e,x,A,S,a,r);if(h&&h[v])h[v].headersMs=y();if(H.status===412)throw Error("ETag changed while downloading; range request rejected");if(H.status===200)throw Error("Server ignored the Range header on a subsequent request");if(H.status!==206)throw new Q(`Range request failed with ${H.status}`,H.status);let Z=Os(H.headers.get("content-range"));if(Z.start!==x||Z.end!==A)throw Error(`Range response ${Z.start}-${Z.end} does not match requested ${x}-${A}`);if(Z.total!==b)throw Error(`Range response total ${Z.total} does not match ${b}`);if(H.headers.get("etag")!==S)throw Error("ETag changed while downloading");let we=H.headers.get("content-length");if(we!==null&&Number(we)!==R)throw Error("Range response Content-Length does not match Content-Range");let ne=await Ft(e,H,a,{idleTimeoutMs:r}),he=new Uint8Array(R),Ce=0,Le=(ze)=>{if(Ce+ze.byteLength>R)throw Error(`Range ${v} exceeded the expected ${R} bytes`);he.set(ze,Ce),Ce+=ze.byteLength};if(ne.first.byteLength>0)Le(ne.first);for await(let ze of ne.rest)Le(ze);if(Ce!==R)throw Error(`Range ${v} ended after ${Ce} of ${R} bytes`);if(v===W)ve("downloadNetworkLastByte");if(h&&h[v])h[v].bodyDoneMs=y();return he})();M.catch((H)=>{if(B===void 0)B=H;a.abort()}),I.set(v,M)},ee=(v)=>{while(B===void 0&&!L&&F<=W&&I.size<v)D(F++)},K;try{if(K=await Ft(e,g,a,{idleTimeoutMs:r,onChunk:l}),h&&h[0])h[0].firstChunkMs=y()}catch(v){throw a.abort(),t.signal?.removeEventListener("abort",o),B??v}let q=f.end-f.start+1;if(h&&h[0])h[0].bytes=q;if(K.first.byteLength>q)throw a.abort(),t.signal?.removeEventListener("abort",o),Error(`Initial range exceeded the expected ${q} bytes`);let O=process.env.FAST_CACHE_ADAPTIVE_DOWNLOAD!=="0",_=z;ee(_-1);let N=async function*(v,x,A){let R=0;for await(let M of v){if(R+=M.byteLength,R>x)throw Error(`${A} exceeded the expected ${x} bytes`);yield M}if(R!==x)throw Error(`${A} ended after ${R} of ${x} bytes`)},V={[Symbol.asyncIterator](){return async function*(){try{try{if(yield*N(K.rest,q-K.first.byteLength,"Initial range"),h&&h[0])h[0].bodyDoneMs=y(),h[0].yieldMs=y(),h[0].consumerWaitMs=0}catch(x){throw B??x}ee(_);let v=performance.now();for(let x=1;x<=W;x++){let A=I.get(x);if(!A)throw B??Error("Range request was not started");let R=performance.now();if(h&&h[x])h[x].consumerWaitStartMs=y();let M;try{M=await A}catch(we){throw B??we}let H=performance.now()-R;if(h&&h[x])h[x].consumerWaitMs=Math.round(H*10)/10,h[x].yieldMs=y();let Z=R-v;if(O)_=sd(_,z,Z,H);I.delete(x),ee(_),l(M),v=performance.now(),yield M}}finally{if(m("downloadWindowFinal",_),h)m("downloadRangeEvents",h),m("downloadRangeCount",h.length);if(L=!0,t.signal?.removeEventListener("abort",o),I.size)a.abort(),await Promise.allSettled(I.values()),I.clear()}}()}};return{status:206,contentLength:b,first:K.first,rest:V,bytesRead:()=>c,url:e,concurrency:z}}import{spawn as dd}from"node:child_process";import{lstatSync as ld,statSync as ud}from"node:fs";import*as mr from"node:path";var Is=`#!/usr/bin/env python3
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
`;var fd=8,hd=4096,md=117440512,pd=750,gd={PATH:"/usr/sbin:/usr/bin:/sbin:/bin",LC_ALL:"C"},yd=(e,t,r)=>dd(e,t,r);function wd(e){let t=e.trim();if(!/^\d+$/.test(t))return 0;let r=Number(t);return Number.isSafeInteger(r)&&r<=md?r:0}function Us(e,t={}){let r=t.env??process.env;if(r.FAST_CACHE_INODE_PREFETCH==="0"||r.GITHUB_ACTIONS!=="true"||r.RUNNER_ENVIRONMENT!=="github-hosted"||(t.platform??process.platform)!=="linux"||(t.arch??process.arch)!=="x64"||!(t.bun??typeof Bun<"u"))return;let n=new Set;for(let b of e){if(n.size>=fd)break;n.add(mr.resolve(b))}if(n.size===0)return;let i,s,a,o,c,l="",d=0,u=!1,p=!1,h=t.rootDev,w=(b,E=!1)=>{if(p)return;if(p=!0,c!==void 0)clearTimeout(c);if(E){try{i?.kill("SIGTERM")}catch{}try{i?.unref?.()}catch{}i?.stdin?.destroy(),i?.stdout?.destroy()}a?.(b)},y=()=>{if(i)return;let b;try{b=(t.spawn??yd)("/usr/bin/sudo",["-n","--","/usr/bin/python3","-I","-S","-c",Is],{cwd:"/",env:gd,shell:!1,stdio:["pipe","pipe","ignore"]})}catch{p=!0,s=Promise.resolve(0);return}i=b,s=new Promise((E)=>{a=E}),b.on("error",()=>w(0)),b.on("close",(E)=>w(E===0?wd(l):0)),b.stdin?.on("error",()=>w(0,!0)),b.stdin?.on("drain",()=>{u=!1}),b.stdout?.on("error",()=>w(0,!0)),b.stdout?.on("data",(E)=>{if(l.length<32)l+=String(E)})};return{created:(b)=>{if(o||p||u||d>=hd)return;let E=b;if(!n.has(E)&&!n.has(mr.dirname(E)))return;let k;try{k=ld(E),h??=ud("/").dev}catch{return}if(k.isSymbolicLink()||!k.isDirectory())return;if(k.dev!==h||!Number.isSafeInteger(k.ino)||k.ino<=0)return;if(y(),!i?.stdin)return;try{u=!i.stdin.write(`${k.ino}
`),d++}catch{w(0,!0)}},stop:()=>{if(o)return o;if(!i||!s)return o=Promise.resolve(0);try{i.stdin?.end()}catch{w(0,!0)}if(!p)c=setTimeout(()=>w(0,!0),t.timeoutMs??pd);return o=s}}}function vn(e){e.release?.()}function bd(e){if(!e||e.length===0)throw new ue("Path Validation Error: At least one directory or file path is required")}function kd(e){if(e.length>512)throw new ue(`Key Validation Error: ${e} cannot be larger than 512 characters.`);if(!/^[^,]*$/.test(e))throw new ue(`Key Validation Error: ${e} cannot contain commas.`)}function zs(e,t){let r=pr.resolve(t),n=e.filter((i)=>!/[*?[]/.test(i));return Kr(n,r).filter((i)=>i!==r&&i!==pr.parse(i).root)}function vd(e=process.env){let t=e.FAST_CACHE_PARALLEL_DECOMPRESS;if(!t)return 0;let r=Number(t);if(!Number.isFinite(r)||r<1)return 0;return Math.min(32,Math.floor(r))}function Ed(e,t,r=process.env,n=process.platform){if(n!=="linux")return[];let i=r.FAST_CACHE_NOATIME;if(!(i==="1"||i===void 0&&zt(r,n)))return[];return zs(e,t)}var Sd=16777216,Cd=67108864,_d=100;function xd(e){return e.bun&&e.platform==="linux"&&e.arch==="x64"&&e.concurrency===8&&e.contentLength!==void 0&&e.contentLength>=Sd&&e.contentLength<=Cd&&e.format==="zstd"&&e.framed&&e.connectMs<=_d}function Ad(e,t){let r={connectStart:t,waitMs:0,lastByteAt:performance.now()};return{rest:{[Symbol.asyncIterator](){let i=e[Symbol.asyncIterator]();return{async next(){let s=performance.now();try{let a=await i.next();if(a.done)r.eofAt=performance.now(),ke("downloadEof");else r.lastByteAt=performance.now();return a}finally{r.waitMs+=performance.now()-s}},async return(s){if(i.return)return i.return(s);return{value:void 0,done:!0}},async throw(s){if(i.throw)return i.throw(s);throw s}}}},timing:r}}function Ld(e){let t=or.byteLength,r=e.contentLength===void 0?void 0:e.contentLength-t;if(e.first.byteLength>=t)return{...e,first:e.first.subarray(t),contentLength:r};let n=t-e.first.byteLength,i={[Symbol.asyncIterator](){return async function*(){for await(let s of e.rest){if(n>0){if(s.byteLength<=n){n-=s.byteLength,vn(s);continue}let a=s.release,o=s.subarray(n);if(a)o.release=a;n=0,yield o;continue}yield s}}()}};return{...e,first:new Uint8Array(0),rest:i,contentLength:r}}function bn(e){if(m("bodyWaitMs",e.waitMs),e.lastByteAt!==void 0)m("bodyLastMs",e.lastByteAt-e.connectStart);if(e.eofAt!==void 0)m("finishAfterBodyMs",performance.now()-e.eofAt)}async function Md(e,t){let r=performance.now(),n=0,i=e.first.byteLength;if(e.first.byteLength>0){let o=performance.now();await t.write(e.first),n+=performance.now()-o,vn(e.first)}for await(let o of e.rest){i+=o.byteLength;let c=performance.now();await t.write(o),n+=performance.now()-c,vn(o)}if(e.contentLength!==void 0&&i!==e.contentLength)throw Error(`Incomplete download. Expected ${e.contentLength} bytes, got ${i}`);let a=performance.now()-r;return se("decompressed",i),{downloadMs:a,extractMs:n}}async function Td(e,t,r,n,i=!1){let s=$t(t,i);if(!s)return{...await Md(e,r),decompressMs:0};let a=performance.now(),o=0,c=0,l=0,d=e.first.byteLength,u=(async()=>{for await(let h of s){l+=h.byteLength,se("decompressed",h.byteLength);let w=performance.now();await r.write(h),c+=performance.now()-w}})();u.catch((h)=>s.destroy(h));try{let h=e.first;if(h.byteLength>0){let w=performance.now(),y=h.release;if(!(y?s.write(h,y):s.write(h)))await rt(s);o+=performance.now()-w}for await(let w of e.rest){n?.throwIfAborted(),d+=w.byteLength;let y=performance.now(),g=w.release;if(!(g?s.write(w,g):s.write(w)))await rt(s);o+=performance.now()-y}if(s.end(),await u,e.contentLength!==void 0&&d!==e.contentLength)throw Error(`Incomplete download. Expected ${e.contentLength} bytes, got ${d}`)}catch(h){throw s.destroy(h),await u.catch(()=>{return}),h}let p=performance.now()-a;return m("decompressedBytes",l),{downloadMs:p,extractMs:c,decompressMs:o}}function kn(e){let t=e;if(t.name==="HttpError"&&typeof t.statusCode==="number"&&t.statusCode>=500)yt(`Failed to restore: ${t.message}`);else le(`Failed to restore: ${t.message??String(e)}`)}async function Ws(e,t,r=[],n={},i=!1){ke("restoreCacheStart"),bd(e);let s=et();if(!Kn(s)){te(`Cache restore skipped: the effective cache-mode '${s}' does not permit reads.`),ie(`Skipped restore for paths [${e.join(", ")}] with primary key '${t}'.`);return}let a=[t,...r];if(a.length>10)throw new ue("Key Validation Error: Keys are limited to a maximum of 10.");for(let b of a)kd(b);let o=Qe();ie(`Cache service version: ${o}`);let c=dr(),l=o==="v2"?Ms:_s,d;ke("lookupStart"),ae("restore.lookup");try{d=await l.getCacheEntry(t,r,e,c,i)}catch(b){let E=b.message??"";if(E.includes(Zn)){kn(new xr(E));return}kn(b);return}finally{re("restore.lookup"),ke("lookupEnd")}if(!d){ie(`Cache not found for version of keys: ${a.join(", ")}`);return}try{m("downloadHost",new URL(d.archiveLocation).hostname)}catch{}if(o==="v2")if(d.cacheKey!==t)te(`Cache hit for restore-key: ${d.cacheKey}`);else te(`Cache hit for: ${d.cacheKey}`);if(n.lookupOnly)return te("Lookup only - skipping download"),d.cacheKey;let u=st(),p=Kr(e,u),h=Ed(e,u),w=16777216,y,g=new Wr({destination:u,allowedRoots:p,noatimeRoots:h,onDirectoryCreated:(b)=>y?.created(b),onFirstFileStart:()=>ve("firstFileStart"),onFirstFileOpen:()=>ve("firstFileOpen"),concurrency:parseInt(process.env.FAST_CACHE_EXTRACT_CONCURRENCY??"64",10),maxBufferedBytes:parseInt(process.env.FAST_CACHE_MAX_BUFFERED_BYTES??String(134217728),10),onWarning:(b)=>ie(b)}),f;try{let b=performance.now();ke("connectStart"),ae("restore.connect");let E=parseInt(process.env.FAST_CACHE_SOCKET_TIMEOUT_MS??"30000",10),k=Ps();f=k>1&&Bs(d.archiveLocation)?await Ds(d.archiveLocation,{concurrency:k,idleTimeoutMs:E}):await fr(d.archiveLocation,{idleTimeoutMs:E}),re("restore.connect"),ke("connectEnd");let T=performance.now()-b;m("downloadMode",f.concurrency!==void 0?"ranges":"single"),m("downloadConcurrency",f.concurrency??1);let C=ce()?Ad(f.rest,b):void 0,G=C?{...f,rest:C.rest}:f;if(m("downloadBytes",f.contentLength??0),f.contentLength!==void 0)te(`Cache Size: ~${Math.round(f.contentLength/1048576)} MB (${f.contentLength} B)`);if(f.first.byteLength===0)throw Error("Downloaded cache archive is empty");if(process.env.FAST_CACHE_INODE_PREFETCH==="1"||f.contentLength===void 0||f.contentLength>=w)y=Us(zs(e,u));let z=ri(f.first),I=on(f.first),F=is(f.first),B=F&&!I?Ld(G):G;if(F&&process.env.FAST_CACHE_FAST_TAR!=="0")g.setFastTar(!0);g.setArchiveBytes(f.contentLength);let L=I?vd():0,D=I&&typeof Bun>"u"&&L===0,ee=!D&&L===0&&xd({bun:typeof Bun<"u",platform:process.platform,arch:process.arch,concurrency:f.concurrency,contentLength:f.contentLength,format:z,framed:I,connectMs:T});if(m("pipelinedZstd",ee),I&&L>0){ke("extractStart"),ae("restore.extract");let O=new dn(L);try{let _=await os(G.first,G.rest,g,O),N=await g.finish();if(C)bn(C.timing);return re("restore.extract",{meta:{format:z,framed:!0,parallelDecompress:L}}),m("parallelDecompressConcurrency",L),m("parallelDecompressFrames",_.frames),m("parallelDecompressedBytes",_.decompressedBytes),m("entries",N.entries),m("files",N.files),m("directories",N.directories),m("symlinks",N.symlinks),m("hardlinks",N.hardlinks),m("peakExtractBuffer",N.maxBufferedBytes),m("inlineNativeFiles",N.inlineNativeFiles),m("noatimeRoots",N.noatimeRoots),te("Cache restored successfully"),d.cacheKey}finally{await O.close().catch(()=>{return})}}if(D){ke("extractStart"),ae("restore.extract"),await as(G.first,G.rest,g);let O=await g.finish();if(C)bn(C.timing);return re("restore.extract",{meta:{format:z,framed:!0}}),m("entries",O.entries),m("files",O.files),m("directories",O.directories),m("symlinks",O.symlinks),m("hardlinks",O.hardlinks),m("peakExtractBuffer",O.maxBufferedBytes),m("inlineNativeFiles",O.inlineNativeFiles),m("noatimeRoots",O.noatimeRoots),te("Cache restored successfully"),d.cacheKey}ke("extractStart"),ae("restore.extract");let K=await Td(B,z,g,void 0,ee),q=await g.finish();if(C)bn(C.timing);if(re("restore.extract",{meta:{format:z,downloadMs:K.downloadMs,decompressMs:K.decompressMs,extractorMs:K.extractMs}}),m("entries",q.entries),m("files",q.files),m("directories",q.directories),m("symlinks",q.symlinks),m("hardlinks",q.hardlinks),m("peakExtractBuffer",q.maxBufferedBytes),I)m("inlineNativeFiles",q.inlineNativeFiles);if(m("noatimeRoots",q.noatimeRoots),m("openFileHandles",g.openFileHandles),g.openFileHandles>0)le(`${g.openFileHandles} file handle(s) were left open`);return te("Cache restored successfully"),d.cacheKey}catch(b){await g.finish().catch(()=>{return}),kn(b);return}finally{if(y){let b=await y.stop().catch(()=>0);if(m("inodePrefetchBytes",b),!b)ie("No inode table prefetch advice was issued")}}}Me();pe();Ee();oe();sr();pe();oe();Ge();import{spawn as Rd}from"node:child_process";import{once as Od}from"node:events";import{createReadStream as Nd,createWriteStream as Hs,mkdtempSync as Fd,rmSync as $s,statSync as Pd}from"node:fs";import{availableParallelism as Gs,tmpdir as Bd}from"node:os";import*as Sn from"node:path";import{Readable as Dd}from"node:stream";import{finished as Id,pipeline as Ud}from"node:stream/promises";var Ue=1048576,En=16*Ue,zd=128*Ue;function Ks(e,t){if(e==="gzip")return null;let r=process.env.FAST_CACHE_STREAM_FRAME_BYTES;if(r!==void 0&&r!==""){let a=Number(r);if(!Number.isFinite(a)||a<=0)return null;return Math.max(4096,Math.floor(a))}let n=process.env.FAST_CACHE_STREAM_FRAME_MIB;if(n===void 0||n==="")return null;let i=n.trim().toLowerCase();if(i==="0"||i==="off"||i==="false")return null;if(i==="dynamic"){if(!t||t.entriesScanned===0||t.observedBytes===0)return null;if(!t.truncated){if(t.observedBytes<En)return null;let a=Math.max(En,Math.min(zd,t.observedBytes/8));return Math.max(En,Math.round(a/Ue)*Ue)}if(t.largeFileFraction>=.25)return 16*Ue;if(t.largeFileFraction<=.05)return 64*Ue;return 32*Ue}let s=Number(n);if(!Number.isFinite(s)||s<=0)return null;return Math.max(4096,Math.round(s*Ue))}function Ys(){let e=Number(process.env.FAST_CACHE_STREAM_FRAME_CONCURRENCY);if(Number.isFinite(e)&&e>0)return Math.min(8,Math.floor(e));let t=typeof Gs==="function"?Gs():1;return Math.max(1,Math.min(4,t-1))}async function Wd(e,t,r,n){let i=Tr(r,{threads:n});if(i){let a=Rd("zstd",i,{stdio:["pipe","pipe","pipe"]}),o=Hs(t,{highWaterMark:1048576});a.stdout.pipe(o);let c=[];a.stderr.on("data",(u)=>c.push(u)),a.stdin.on("error",()=>{return}),o.on("error",()=>{return});let l=new Promise((u,p)=>{a.on("error",p),a.on("exit",(h)=>{if(h===0)u();else p(Error(`stream frame zstd exited ${h??"signal"}: ${Buffer.concat(c).toString("utf8").slice(-500)}`))})}),d;try{for(let u of e)if(!a.stdin.write(u))await Od(a.stdin,"drain");a.stdin.end()}catch(u){d=u,a.stdin.destroy(u)}try{await l,await Id(o)}catch(u){throw o.destroy(),u}if(d)throw d;return}let s=Ht(r,{threads:n});await Ud(Dd.from(e,{objectMode:!1}),s,Hs(t,{highWaterMark:1048576}))}async function*Vs(e,t,r,n){let i=Math.max(1,Math.floor(n)),s=Math.max(i+2,4),a=Fd(Sn.join(Bd(),"fast-cache-streamframes-")),o=[],c=[],l=0,d=0,u=0,p=!1,h=!1,w,y,g,f,b=()=>{let F=y;y=void 0,F?.()},E=()=>{if(l<i)return Promise.resolve();return new Promise((F)=>{g=F})},k=()=>{l--;let F=g;g=void 0,F?.()},S=()=>{if(o.length<s)return Promise.resolve();return new Promise((F)=>{f=F})},T=()=>{if(o.length<s){let F=f;f=void 0,F?.()}},C=(F,B)=>{let L=u++,D=Sn.join(a,`${L}.zst`);if(l++,l>d)d=l;let ee=process.env.FAST_CACHE_STREAM_FRAME_ZSTD_THREADS??"1",K=(async()=>{try{await Wd(F,D,t,ee);let q=Pd(D).size;if(q<=0)throw Error(`stream frame ${L} compressed to zero bytes`);return{index:L,file:D,bytes:q,uncompressedBytes:B}}finally{k()}})();K.catch(()=>{return}),c.push(K),o.push({index:L,promise:K}),b()},G=(async()=>{try{let F=[],B=0;for await(let L of e){if(p)break;if(L.byteLength===0)continue;let D=0;while(D<L.byteLength){if(p)break;if(B===0&&l>=i)await E();if(p)break;let ee=Math.min(L.byteLength-D,r-B);if(F.push(L.subarray(D,D+ee)),B+=ee,D+=ee,B>=r){if(o.length>=s)await S();if(p)break;let K=F,q=B;F=[],B=0,se("archive.uncompressed",q),C(K,q)}}}if(!p&&B>0){if(o.length>=s)await S();if(!p){let L=F,D=B;F=[],B=0,se("archive.uncompressed",D),C(L,D)}}}catch(F){w=F}finally{h=!0,b()}})(),W=0,z=0,I=0;try{yield xe({t:"FCA",v:1});while(!0){if(o.length>0){let F=o.shift();T();let B=await F.promise;if(process.env.TRACE_STREAM_FRAMES)console.error("consumer job",F.index,B.bytes);W++,z+=B.bytes,I+=B.uncompressedBytes,yield xe({t:"f",k:"chunk",n:B.bytes});let L=Nd(B.file);for await(let D of L)yield D;$s(B.file,{force:!0});continue}if(h){if(w)throw w;break}await new Promise((F)=>{y=F})}yield xe({t:"end"})}finally{p=!0;let F=g;g=void 0,F?.();let B=f;if(f=void 0,B?.(),b(),await G.catch(()=>{return}),await Promise.allSettled(c),$s(a,{recursive:!0,force:!0}),m("streamFrames",W),m("streamFrameTargetBytes",r),m("streamFrameConcurrencyLimit",i),m("streamFrameConcurrencyMax",d),m("streamFrameSpoolBytes",z),m("streamFrameUncompressedBytes",I),W>0)m("framedArchive",!0)}}oe();import{closeSync as Hd,constants as Js,lstatSync as $d,openSync as Gd,readdirSync as Kd,readSync as Yd}from"node:fs";import*as js from"node:path";import{constants as Vd,zstdCompressSync as qd}from"node:zlib";var Jd=1048576,jd=8388608,Xd=Js.O_NOFOLLOW??0;function gr(e,t){let r=process.env[e];if(r===void 0)return t;let n=Number(r);return Number.isFinite(n)&&n>0?n:t}function yr(e,t={}){return{enabled:!1,level:3,threads:"default",skipped:e,entriesScanned:0,observedBytes:0,largeFileFraction:0,sampledFiles:0,sampleBytes:0,ratioL1:1,ratioL3:1,compressMsL1:0,compressMsL3:0,predictedMsL1:0,predictedMsL3:0,scanMs:0,readMs:0,compressMs:0,totalMs:0,truncated:!1,...t}}function qs(e,t){if(e.length===0)return{bytes:0,ms:0};let r=e.length===1?e[0]:Buffer.concat(e),n=performance.now();return{bytes:qd(r,{params:{[Vd.ZSTD_c_compressionLevel]:t}}).byteLength,ms:performance.now()-n}}function Xs(e){if(process.env.FAST_CACHE_ADAPTIVE_COMPRESSION==="0")return yr("disabled");if(e.length===0)return yr("no-roots");let t=Math.floor(gr("FAST_CACHE_ADAPTIVE_SCAN_LIMIT",1024)),r=Math.max(1,Math.floor(gr("FAST_CACHE_ADAPTIVE_SAMPLE_FILES",8))),n=Math.max(4096,Math.floor(gr("FAST_CACHE_ADAPTIVE_SAMPLE_BYTES",131072))),i=gr("FAST_CACHE_ADAPTIVE_UPLOAD_MBPS",60),s=performance.now(),a=performance.now(),o=[],c=[...e].reverse(),l=0,d=0,u=0,p=!1;while(c.length>0&&l<t){let v=c.pop(),x;try{x=Kd(v)}catch{continue}for(let A of x){if(l>=t){p=!0;break}let R=js.join(v,A),M;try{M=$d(R)}catch{continue}if(l++,M.isDirectory())c.push(R);else if(M.isFile()){if(o.push({path:R,size:M.size}),d+=M.size,M.size>=Jd)u+=M.size}}}if(c.length>0)p=!0;let h=performance.now()-a;if(o.length===0||d<jd)return yr("small-or-empty",{entriesScanned:l,observedBytes:d,largeFileFraction:d?u/d:0,scanMs:h,totalMs:performance.now()-s,truncated:p});o.sort((v,x)=>x.size-v.size);let w=[];if(o.length<=r)w.push(...o);else{let v=Math.max(1,Math.ceil(r/2));for(let M=0;M<v;M++)w.push(o[M]);let x=r-w.length,A=v,R=o.length-A;for(let M=0;M<x&&R>0;M++){let H=A+Math.min(R-1,Math.floor((M+.5)*R/x));w.push(o[H])}}let y=performance.now(),g=[],f=0;for(let v of w){if(v.size<=0)continue;let x=[],A=v.size<=n?[0]:v.size<=n*3?[0,Math.max(0,v.size-n)]:[0,Math.floor(v.size/2-n/2),Math.max(0,v.size-n)],R=new Set,M=-1;try{M=Gd(v.path,Js.O_RDONLY|Xd);for(let H of A){if(R.has(H)||H<0||H>=v.size)continue;R.add(H);let Z=Math.min(n,v.size-H);if(Z<=0)continue;let we=Buffer.allocUnsafe(Z),ne=0;try{while(ne<Z){let he=Yd(M,we,ne,Z-ne,H+ne);if(he<=0)break;ne+=he}}catch{continue}if(ne>0)x.push(ne===we.length?we:we.subarray(0,ne)),f+=ne}}catch{}finally{if(M>=0)Hd(M)}if(x.length>0)g.push({size:v.size,chunks:x,bytes:x.reduce((H,Z)=>H+Z.byteLength,0)})}let b=performance.now()-y;if(f===0||g.length===0)return yr("no-samples",{entriesScanned:l,observedBytes:d,largeFileFraction:d?u/d:0,scanMs:h,readMs:b,totalMs:performance.now()-s,truncated:p});let E=performance.now(),k=0,S=0,T=0,C=0,G=0,W=0,z=0;for(let v of g){let x=qs(v.chunks,1),A=qs(v.chunks,3);W+=x.ms,z+=A.ms,k+=x.bytes,S+=A.bytes;let R=Math.max(1,v.size);T+=x.bytes/v.bytes*R,C+=A.bytes/v.bytes*R,G+=R}let I=performance.now()-E,F=T/G,B=C/G,L=f/Math.max(W,.05),D=f/Math.max(z,.05),ee=i*1024*1024/1e3,K=Math.max(d/L,d*F/ee),q=Math.max(d/D,d*B/ee),O=d?u/d:0,_=O>=.7;return{enabled:!0,level:B>=.95?1:3,threads:_?"all":"default",entriesScanned:l,observedBytes:d,largeFileFraction:O,sampledFiles:g.length,sampleBytes:f,ratioL1:F,ratioL3:B,compressMsL1:W,compressMsL3:z,predictedMsL1:K,predictedMsL3:q,scanMs:h,readMs:b,compressMs:I,totalMs:performance.now()-s,truncated:p}}function Cn(e,t){if(!ce())return;if(!e){m("adaptiveCompression","disabled");return}if(m("adaptiveCompression",e.enabled?"sampled":e.skipped??"skipped"),m("adaptiveSamplingMs",e.totalMs),m("adaptiveScanMs",e.scanMs),m("adaptiveReadMs",e.readMs),m("adaptiveCompressMs",e.compressMs),m("adaptiveEntriesScanned",e.entriesScanned),m("adaptiveTruncated",e.truncated),m("adaptiveObservedBytes",e.observedBytes),m("adaptiveLargeFileFraction",e.largeFileFraction),m("adaptiveSampledFiles",e.sampledFiles),m("adaptiveSampleBytes",e.sampleBytes),e.enabled)m("adaptiveRatioL1",e.ratioL1),m("adaptiveRatioL3",e.ratioL3),m("adaptiveCompressMsL1",e.compressMsL1),m("adaptiveCompressMsL3",e.compressMsL3),m("adaptivePredictedMsL1",e.predictedMsL1),m("adaptivePredictedMsL3",e.predictedMsL3),m("adaptiveChosenLevel",e.level),m("adaptiveChosenThreads",e.threads);if(t)m("adaptiveCompressionMethod",t)}Ge();var Oe=1048576;function Zd(e){if(!e||e.length===0)throw new ue("Path Validation Error: At least one directory or file path is required")}function Qd(e){if(e.length>512)throw new ue(`Key Validation Error: ${e} cannot be larger than 512 characters.`);if(!/^[^,]*$/.test(e))throw new ue(`Key Validation Error: ${e} cannot contain commas.`)}function el(e){let t=Number(process.env.CACHE_UPLOAD_CHUNK_SIZE),r=e;if(Number.isFinite(t)&&t>0)r=Math.min(128*Oe,t*Oe);return Math.max(1,r??32*Oe)}function Zs(){let e=Number(process.env.CACHE_UPLOAD_CONCURRENCY);if(Number.isFinite(e)&&e>0)return Math.min(64,Math.floor(e));return 8}async function ea(e,t,r={},n=!1){try{return await tl(e,t,r,n)}finally{gs()}}async function tl(e,t,r,n){ae("save.setup"),Zd(e),Qd(t);let i=et();if(!Yn(i))return te(`Cache save skipped: the effective cache-mode '${i}' does not permit writes.`),ie(`Skipped save for paths [${e.join(", ")}] with key '${t}'.`),-1;let s=Qe();ie(`Cache service version: ${s}`);let a=dr(),o=st();re("save.setup"),ae("save.resolve");let c=await Ri(e,o);if(re("save.resolve"),ie("Cache Paths:"),ie(JSON.stringify(c.names)),c.roots.length===0)throw Error("Path Validation Error: Path(s) specified in the action for caching do(es) not exist, hence no cache is being saved.");let l=performance.now(),d=-1,u={entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0};if(s==="v2"){let p=parseInt(process.env.FAST_CACHE_UPLOAD_BLOCK_SIZE??String(4*Oe),10),h=Math.max(4*Oe,Number.isFinite(p)?p:4*Oe),w=!1;try{w=es(c.roots,Math.floor(h*.9))}catch{w=!1}if(m("uploadPreconnectEligible",w),w||process.env.FAST_CACHE_PRECONNECT_ALL==="1")ms();ae("save.reserve");let y=Ts(t,e,a,n),g=y.then((E)=>(re("save.reserve"),new pn(E.uploadUrl,{blockSize:h,concurrency:Zs(),startedAt:l}))),f=await Qs(c.roots,o,a,g,(E)=>{u=E}),b=await y;ae("save.finalize"),d=await Rs(t,b.version,f.size),re("save.finalize"),te(`Cache Size: ~${Math.round(f.size/Oe)} MB (${f.size} B)`)}else{ae("save.reserve");let p=await xs(t,e,a,n);re("save.reserve");let h=new gn(Ls(p.cacheId),{token:Fe(),uploadChunkSize:el(r.uploadChunkSize),concurrency:Zs()}),w=await Qs(c.roots,o,a,h,(y)=>{u=y});ae("save.commit"),await As(p.cacheId,w.size),re("save.commit"),te(`Cache Size: ~${Math.round(w.size/Oe)} MB (${w.size} B)`),te("Cache saved successfully"),d=p.cacheId}return m("cacheId",d),m("compression",a),m("tarEntries",u.entries),m("tarFiles",u.files),m("tarSymlinks",u.symlinks),m("tarHardlinks",u.hardlinks),m("saveWallMs",performance.now()-l),d}async function Qs(e,t,r,n,i){let s={workspace:t,roots:e,onEntry:Er()?(()=>{let w=0;return()=>{if(++w%1e4===0)ie(`Packing ${w} entries so far`)}})():void 0,onFileBytes:(w)=>se("archive.read",w),onStats:i},a=null;if(r==="gzip")Lr(null),Cn(null,r);else ae("save.adaptiveSample"),a=Xs(e),re("save.adaptiveSample"),Cn(a,r),Lr(a);let o;if(n instanceof Promise)n.catch(()=>{return});let c=r==="gzip"?null:Ks(r,a),l=null,d;if(c!==null)d=Vs(an(s,null),r,c,Ys());else l=r==="gzip"?null:Rt(s),d=ss(s,r,l);let u=d??si(an(s,l),r,(w)=>se("archive.uncompressed",w)),p=d||r==="gzip"?u:async function*(){let w=u[Symbol.asyncIterator](),y=!1;try{let g=await w.next();if(y=g.done===!0,yield or,!g.done){yield g.value;for(;;){let f=await w.next();if(f.done){y=!0;break}yield f.value}}}finally{if(!y)await w.return?.().catch(()=>{return})}}();ae("save.upload");let h=0;try{for await(let w of p){if(o??=await n,h+=w.byteLength,h>qn)throw Error(`Cache size of ~${Math.round(h/Oe)} MB (${h} B) is over the 10GB limit, not saving cache.`);await o.write(w,{owned:!0})}return await(o??await n).finish()}finally{if(re("save.upload",{bytes:h}),h>0)m("uploadedBytes",h)}}Ee();var na="path",ia="key",rl="restore-keys",nl="upload-chunk-size",sa="enableCrossOsArchive",il="fail-on-cache-miss",sl="lookup-only",ta="cache-hit",al="cache-primary-key",ol="cache-matched-key",xn="CACHE_KEY",An="CACHE_RESULT",cl="GITHUB_REF";class br{saveState(e,t){Bn(e,t)}getState(e){return Dn(e)}}class kr{saveState(e,t){if(e===xn)pt(al,t);else if(e===An&&t)pt(ol,t)}getState(){return""}}function _n(e,t){let r=[];for(let n of Xe(e,t).split(`
`)){let i=n.startsWith("!")?"!"+n.slice(1).trim():n.trim();if(i)r.push(i)}return r}function wr(e){return Xe(e).toLowerCase()==="true"}function aa(e,t){return t.localeCompare(e,void 0,{sensitivity:"accent"})===0}function oa(){if(process.env[cl])return!0;return le("Caching requires a branch or tag ref."),!1}function dl(e){let r=e?.message??String(e);if(e instanceof Pe)le(`Failed to save cache: ${r}`);else if(e instanceof fe)te(`Cache save was not reserved: ${r}`);else if(e instanceof bt)le(`Failed to finalize cache: ${r}`);else if(e instanceof Q&&(e.statusCode??0)>=500)yt(`Failed to save cache: ${r}`);else le(`Failed to save cache: ${r}`)}var ra=(e)=>{le(`Uncaught exception during cache save: ${e?.message??String(e)}`)};function ll(){if(!process.listeners("uncaughtException").includes(ra))process.on("uncaughtException",ra)}async function Ln(e,t=!1,r={}){try{return await ul(e,r)}catch(n){if(Bt(n instanceof Error?n:String(n)),t)process.exit(1)}}async function ul(e,t){let r=t.isCacheFeatureAvailable??_r,n=t.restoreCache??Ws;if(!await r()){le("Cache service is not available. Skipping restore."),pt(ta,"false");return}if(!oa())return;let i=Xe(ia,{required:!0});e.saveState(xn,i);let s=_n(na,{required:!0}),a=_n(rl),o=wr(sl),c=wr(il),l=wr(sa),d=await n(s,i,a,{lookupOnly:o},l);if(!d){if(c)throw Error(`No cache entry was found for key: ${i}`);else te(`Cache not found for key: ${i}`);return}e.saveState(An,d);let u=aa(i,d);return pt(ta,u?"true":"false"),te(u?`Cache hit for: ${d}`:`Cache hit for restore-key: ${d}`),d}async function Mn(e,t={}){ll();try{return await fl(e,t)}catch(r){return dl(r),-1}}async function fl(e,t){let r=t.isCacheFeatureAvailable??_r,n=t.saveCache??ea;if(ae("save.lifecycle"),!await r()){re("save.lifecycle"),le("Cache service is not available. Skipping save.");return}if(!oa()){re("save.lifecycle");return}let i=e.getState(xn)||Xe(ia);if(!i){re("save.lifecycle"),te("No cache key was found. Skipping save.");return}let s=e.getState(An);if(s&&aa(i,s)){re("save.lifecycle"),te(`Cache hit occurred on the primary key ${i}. Not saving cache.`);return}let a=_n(na,{required:!0}),o=wr(sa),c=Pn(nl);re("save.lifecycle");let l=await n(a,i,{uploadChunkSize:c},o);if(l!==-1)te(`Cache saved successfully (id ${l}).`);return l}async function ca(e){zn();try{switch(e){case"restore":await Ln(new br,!1);break;case"restore-only":await Ln(new kr,!1);break;case"save":await Mn(new br);break;case"save-only":await Mn(new kr);break;default:Bt(`Unknown cache action mode: ${e}`)}}finally{Wn()}return In()?1:0}function da(e=process.argv){let t=e[2]??process.env.FAST_CACHE_MODE??"restore";if(t==="restore"||t==="save"||t==="restore-only"||t==="save-only")return t;throw Error(`Unknown cache action mode: ${t}`)}var pl=process.env.FAST_CACHE_STARTUP_TRACE==="1",Tn=(e)=>{if(pl)process.stderr.write(`[startup] cli ${e} t=${process.uptime().toFixed(3)}s
`)};Tn("entry");async function gl(){let e=process.argv.indexOf("--write-fragment");if(e>=0){let n=process.argv[e+1],i=process.argv[e+2],s=process.argv.slice(e+3);await Promise.resolve().then(() => ua());await la(n,i,s);return}let t=process.argv[1];process.env.FAST_CACHE_FRAGMENT_SCRIPT=t&&/\.[cm]?[jt]s$/.test(t)?t:"",process.env.FAST_CACHE_FRAGMENT_READY="1",Tn("before runMain");let r=await ca(da());Tn("after runMain"),process.exit(r)}gl().catch((e)=>{console.error(e),process.exit(1)});
