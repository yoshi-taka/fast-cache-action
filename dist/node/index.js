var we=(e,t,r)=>()=>{if(e)try{t=e(e=0)}catch(n){r=[n]}if(r)throw r[0];return t};import{appendFileSync as Tn}from"node:fs";import{randomUUID as fa}from"node:crypto";function ha(e){return`INPUT_${e.replace(/ /g,"_").toUpperCase()}`}function qe(e){return e.replace(/%/g,"%25").replace(/\r/g,"%0D").replace(/\n/g,"%0A")}function On(e){return qe(e).replace(/:/g,"%3A").replace(/,/g,"%2C")}function Nn(e,t,r){if(!e)return!1;if(r.includes(`
`)||r.includes("\r")){let n=`ghadelimiter_${fa()}`;Tn(e,`${t}<<${n}
${r}
${n}
`,"utf8")}else Tn(e,`${t}=${r}
`,"utf8");return!0}function Je(e,t){let r=process.env[ha(e)]??"";if(t?.trimWhitespace!==!1)r=r.trim();if(t?.required&&!r)throw Error(`Input required and not supplied: ${e}`);return r}function Fn(e){let t=parseInt(Je(e),10);return isNaN(t)||t<0?void 0:t}function ht(e,t){if(!Nn(process.env.GITHUB_OUTPUT,e,t))process.stdout.write(`::set-output name=${On(e)}::${qe(t)}
`)}function Pn(e,t){if(!Nn(process.env.GITHUB_STATE,e,t))process.stdout.write(`::save-state name=${On(e)}::${qe(t)}
`)}function Bn(e){return process.env[`STATE_${e}`]??""}function mt(e){if(e)process.stdout.write(`::add-mask::${qe(e)}
`)}function vr(){return process.env.RUNNER_DEBUG==="1"}function Q(e){process.stdout.write(`${e}
`)}function re(e){if(vr())process.stdout.write(`${e}
`)}function de(e){process.stdout.write(`::warning::${qe(e)}
`)}function pt(e){process.stdout.write(`::error::${qe(e)}
`)}function Pt(e){Rn=!0,pt(e instanceof Error?e.message:e)}function In(){return Rn}var Rn=!1;var Ae=()=>{};import{appendFileSync as ma}from"node:fs";function It(){try{return process.memoryUsage.rss()}catch{return 0}}function he(){return Le}function Un(){if(!Le)return;Sr=performance.now(),Dn=process.cpuUsage(),De=It(),Bt.clear(),Er.length=0;for(let e of Object.keys(Ue))delete Ue[e];gt??=setInterval(()=>{let e=It();if(e>De)De=e},50),gt.unref?.()}function se(e){if(!Le)return;Bt.set(e,performance.now())}function ee(e,t){if(!Le)return;let r=Bt.get(e);if(r===void 0)return;Bt.delete(e);let n=performance.now();if(Er.push({name:e,startMs:r,endMs:n,bytes:t?.bytes,meta:t?.meta}),t?.bytes!==void 0)Ue[e]=(Ue[e]??0)+t.bytes;if(t?.meta)Object.assign(je,t.meta)}function ne(e,t){if(Le)Ue[e]=(Ue[e]??0)+t}function m(e,t){if(Le)je[e]=t}function be(e){if(Le)je[`mark.${e}Ms`]=Math.round((performance.now()-Sr)*10)/10}function ke(e){if(Le&&je[`mark.${e}Ms`]===void 0)be(e)}function zn(){if(!Le)return;let e=It();if(e>De)De=e;let t=process.cpuUsage(Dn),r=performance.now()-Sr;try{let a=process.memoryUsage();je.memoryEnd={heapUsed:a.heapUsed,heapTotal:a.heapTotal,external:a.external,arrayBuffers:a.arrayBuffers,rss:a.rss}}catch{}let n={};for(let a of Er){let o=(a.endMs??performance.now())-a.startMs;n[a.name]=(n[a.name]??0)+o}let i={wallMs:r,cpuUserMs:t.user/1e3,cpuSystemMs:t.system/1e3,peakRssBytes:De,spans:n,bytes:{...Ue},meta:{...je}};if(gt)clearInterval(gt),gt=void 0;let s=process.env.FAST_CACHE_METRICS_FILE;if(s)ma(s,`${JSON.stringify(i)}
`,"utf8");re(`[metrics] wall=${r.toFixed(1)}ms cpu=${(i.cpuUserMs+i.cpuSystemMs).toFixed(1)}ms rss=${Math.round(De/1048576)}MiB`);for(let[a,o]of Object.entries(n).sort((c,l)=>l[1]-c[1]))re(`[metrics] ${a}=${o.toFixed(1)}ms`);return i}var Le,Er,Ue,je,Bt,Sr,Dn,De,gt;var oe=we(()=>{Ae();Le=!!process.env.FAST_CACHE_METRICS_FILE||process.env.FAST_CACHE_METRICS==="1"||process.env.RUNNER_DEBUG==="1",Er=[],Ue={},je={},Bt=new Map,Sr=performance.now(),Dn=process.cpuUsage(),De=It()});var Yn="1.0",Vn=10737418240,qn="github.actions.results.api.v1.CacheService",Qe="@actions/cache-6.2.0",Jn=2,jn=5e3,Xn="cache read denied:",Zn="cache write denied:";var pe=()=>{};var le,ue,Ne,_r,yt,Z,D;var ve=we(()=>{le=class le extends Error{name="ValidationError"};ue=class ue extends Error{name="ReserveCacheError"};Ne=class Ne extends ue{name="CacheWriteDeniedError"};_r=class _r extends Error{name="CacheReadDeniedError"};yt=class yt extends Error{name="FinalizeCacheError"};Z=class Z extends Error{name="HttpError";statusCode;constructor(e,t){super(e),this.statusCode=t}};D=class D extends Error{name="ArchiveError"}});import{constants as zt,createGunzip as ga,createGzip as ya,createZstdCompress as Qn,createZstdDecompress as wa,zstdCompressSync as ba}from"node:zlib";import{Transform as ka}from"node:stream";import{spawn as va,spawnSync as Ea}from"node:child_process";import{availableParallelism as ei,cpus as Sa}from"node:os";function ti(e){if(e.length>=4){if(e[0]===40&&e[1]===181&&e[2]===47&&e[3]===253)return"zstd";if(e[0]>=80&&e[0]<=95&&e[1]===42&&e[2]===77&&e[3]===24)return"zstd";if(e[0]===31&&e[1]===139)return"gzip"}return"tar"}function Ht(e,t=!1){switch(e){case"zstd":{let r={chunkSize:524288,readableHighWaterMark:524288,writableHighWaterMark:4194304,params:{[zt.ZSTD_d_windowLogMax]:29}};return wa(r)}case"gzip":return ga();case"tar":return}}function ri(e,t){if(e==="gzip")return ya({level:Aa(t)});let r=process.env.FAST_CACHE_ZSTD_WORKERS,n=r!==void 0?Math.max(0,parseInt(r,10)||0):0,i=process.env.FAST_CACHE_ZSTD_JOB_SIZE,s=i!==void 0?Math.max(0,parseInt(i,10)||0):0,a={level:t??3};if(n>0){let o={[zt.ZSTD_c_nbWorkers]:n};if(s>0)o[zt.ZSTD_c_jobSize]=s;a.params=o}try{return Qn(a)}catch{return Qn({level:t??3})}}function Ca(){if(process.env.FAST_CACHE_ZSTD_PROCESS==="0")return!1;if(typeof Bun<"u"&&typeof Bun.which==="function")return Bun.which("zstd")!==null;try{return Ea("zstd",["--version"],{stdio:"ignore",timeout:5e3}).status===0}catch{return!1}}function Ar(e){xr=e&&e.enabled?e:null}function Lr(){let e=process.env.FAST_CACHE_ZSTD_LEVEL;if(e!==void 0){let t=parseInt(e,10);if(Number.isFinite(t))return Math.max(1,Math.min(22,t))}return xr?.level??2}function _a(){let e=typeof ei==="function"?ei():Sa().length;if(process.platform==="darwin")return"0";return e>=3?String(e-1):"0"}function xa(){let e=process.env.FAST_CACHE_ZSTD_LONG;if(e===void 0||e==="")return[];let t=Number(e);if(!Number.isFinite(t)||t<=0||t>31)return[];return[`--long=${Math.floor(t)}`]}function Mr(e,t={}){if(e==="gzip"||!Ca())return null;let r=t.level??Lr(),n=t.threads??process.env.FAST_CACHE_ZSTD_THREADS;if(n===void 0)n=xr?.threads==="all"?"0":_a();return["-q",`-${r}`,`-T${n}`,...xa()]}function Wt(e,t={}){let r=Mr(e,t);if(r)return new ni(r);let n=t.level??Lr();return ri(e,e==="gzip"?void 0:n)}function Aa(e){if(e===void 0)return 6;return Math.max(0,Math.min(9,e))}function et(e){return new Promise((t,r)=>{let n=!1,i=()=>{e.off("drain",a),e.off("error",o)},s=(c)=>{if(n)return;if(n=!0,i(),c)r(c);else t()},a=()=>s(),o=(c)=>s(c);if(e.once("drain",a),e.once("error",o),!e.writableNeedDrain){s();return}queueMicrotask(()=>{if(!e.writableNeedDrain)s()})})}async function*ii(e,t,r){if(t==="gzip"){yield*ze(e,t,r,Wt);return}let n=e[Symbol.asyncIterator](),i=[],s=0,a=!1,o=!1;try{while(s<La){let l=await n.next();if(l.done){a=!0;break}i.push(l.value),s+=l.value.byteLength}if(a){o=!0;let l=Buffer.concat(i);i.length=0;let d=ba(l,{params:{[zt.ZSTD_c_compressionLevel]:Lr()}});if(r?.(l.byteLength),d.byteLength>0)yield d;return}async function*c(){for(let l=0;l<i.length;l++)yield i[l];i.length=0;for(;;){let l=await n.next();if(l.done){o=!0;return}yield l.value}}yield*ze(c(),t,r,Wt)}finally{if(!o)await n.return?.().catch(()=>{return})}}async function*ze(e,t,r,n=ri){let i=n(t),s=67108864,a=[],o=0,c=!1,l,d,u=!1,f=!1,p;i.on("data",(h)=>{if(a.push(h),o+=h.byteLength,o>=67108864)c=!0;d?.()}),i.on("error",(h)=>{p=h,u=!0,c=!1,l?.(),l=void 0,d?.()}),i.on("end",()=>{if(!f&&!p)p=Error("compression stream ended before the input was fully written");u=!0,c=!1,l?.(),l=void 0,d?.()});let w=0,y=0,g=(async()=>{try{let h=e[Symbol.asyncIterator]();while(!0){let b=performance.now(),S=await h.next();if(w+=performance.now()-b,S.done)break;let k=S.value;r?.(k.byteLength);while(c)await new Promise((L)=>{l=L});let C=performance.now();if(!i.write(k))await et(i);y+=performance.now()-C}f=!0,i.end(),m("compressSourceWaitMs",w),m("compressWriteMs",y)}catch(h){i.destroy(h)}})();try{while(!0){while(a.length){let h=a.shift();if(o-=h.byteLength,c&&o<=33554432){c=!1;let b=l;l=void 0,b?.()}yield h}if(u)break;await new Promise((h)=>{d=h})}if(await g,p)throw p}finally{if(c=!1,l?.(),l=void 0,!u)i.destroy();await g.catch(()=>{return})}}var ni,xr=null,La=3145728;var We=we(()=>{pe();oe();ni=class ni extends ka{child;constructor(e){super(),this.child=va("zstd",e,{stdio:["pipe","pipe","ignore"]}),this.child.stdout.on("data",(t)=>{if(!this.push(t))this.child.stdout.pause()}),this.child.on("error",(t)=>this.destroy(t)),this.child.stdin.on("error",(t)=>this.destroy(t))}_read(){this.child.stdout?.resume()}_transform(e,t,r){if(this.child.stdin.write(e))r();else this.child.stdin.once("drain",()=>r())}_flush(e){this.child.stdin.end(),this.child.stdout.once("end",()=>e())}_destroy(e,t){try{this.child.kill("SIGTERM")}catch{}t(e)}}});function bt(e,t,r){if(e[t]===0)return"";let n=t,i=t+r;while(n<i&&e[n]!==0)n++;return e.toString("utf8",t,n)}function ge(e,t,r){if(e[t]&128){let a=(e[t]&64)!==0?-1:0;for(let o=t;o<t+r;o++){let c=o===t?e[o]&127:e[o];a=a*256+c}return a}let n=t+r;while(t<n&&(e[t]===0||e[t]===32))t++;while(n>t&&(e[n-1]===0||e[n-1]===32))n--;let i=0;for(let s=t;s<n;s++){let a=e[s]-48;if(a<0||a>7){let o=parseInt(e.toString("ascii",t,n),8);return Number.isNaN(o)?0:o}i=i*8+a}return i}function si(e,t=0,r=!0){if(e.length<F)throw new D("Tar header is shorter than 512 bytes");if(r){let c=ge(e,148,8),l=0,d=0;for(let u=0;u<F;u++){let f=u>=148&&u<156?32:e[u];l+=f,d+=f>127?f-256:f}if(c!==l&&c!==d)throw new D(`Tar header checksum mismatch at offset ${t}: expected ${c}, got ${l}`)}let n=bt(e,0,100),i=bt(e,345,155),s=i?`${i}/${n}`:n,a=String.fromCharCode(e[156]||48),o;switch(a){case"0":case"\x00":case"7":o="file";break;case"1":o="hardlink";break;case"2":o="symlink";break;case"3":o="char";break;case"4":o="block";break;case"5":o="dir";break;case"6":o="fifo";break;case"S":o="file";break;case"x":o="pax";break;case"g":o="globalPax";break;case"L":o="longname";break;case"K":o="longlink";break;default:throw new D(`Unsupported tar type flag '${a}' for entry ${s}`)}return{entry:{name:s,mode:ge(e,100,8)&4095,uid:ge(e,108,8),gid:ge(e,116,8),size:ge(e,124,12),mtime:ge(e,136,12),type:o,linkname:bt(e,157,100),uname:bt(e,265,32),gname:bt(e,297,32),devmajor:ge(e,329,8),devminor:ge(e,337,8),sparse:a==="S"},headerOffset:t}}function Tr(e){if(e.length<F)return!1;for(let t=0;t<F;t++)if(e[t]!==0)return!1;return!0}function Rr(e){let t=new Map,r=0;while(r<e.length){let n=r;while(n<e.length&&e[n]!==32)n++;if(n>=e.length)break;let i=parseInt(e.toString("ascii",r,n),10);if(!Number.isFinite(i)||i<=0||r+i>e.length)throw new D("Malformed PAX extended header");let s=e.toString("utf8",n+1,r+i-1),a=s.indexOf("=");if(a>0)t.set(s.slice(0,a),s.slice(a+1));r+=i}return t}function ai(e,t){let r=t.get("path");if(r!==void 0)e.name=r;let n=t.get("linkpath");if(n!==void 0)e.linkname=n;let i=t.get("size");if(i!==void 0){let d=Number(i);if(!Number.isFinite(d)||d<0)throw new D(`Invalid PAX size '${i}'`);e.size=d}let s=t.get("mtime");if(s!==void 0){let d=Number(s);if(Number.isFinite(d))e.mtime=d}let a=t.get("uid");if(a!==void 0)e.uid=Number(a)||0;let o=t.get("gid");if(o!==void 0)e.gid=Number(o)||0;let c=t.get("uname");if(c!==void 0)e.uname=c;let l=t.get("gname");if(l!==void 0)e.gname=l;if(t.has("GNU.sparse.size")||t.has("GNU.sparse.map")||t.has("GNU.sparse.major"))e.sparse=!0;return e}function $t(e,t,r,n){if(n.length===0)return;e.write(n,t,r,"utf8")}function He(e,t,r,n){let i=8**(r-1)-1,s=n;if(s<0)s=0;else if(s>i)s=i;if(Number.isSafeInteger(s)){let o=s;for(let c=t+r-2;c>=t;c--)e[c]=48+o%8,o=Math.floor(o/8);e[t+r-1]=0;return}let a=s.toString(8).padStart(r-1,"0");e.write(a,t,r-1,"ascii"),e[t+r-1]=0}function Ma(e){let t=0;for(let r=0;r<148;r+=4)t+=e[r]+e[r+1]+e[r+2]+e[r+3];t+=256;for(let r=156;r<F;r+=4)t+=e[r]+e[r+1]+e[r+2]+e[r+3];return t}function Ta(e){let t=Ma(e);for(let r=153;r>=148;r--)e[r]=48+t%8,t=Math.floor(t/8);e[154]=0,e[155]=32}function kt(e,t){$t(t,0,100,e.name),He(t,100,8,e.mode&4095),He(t,108,8,e.uid),He(t,116,8,e.gid),He(t,124,12,e.size),He(t,136,12,Math.max(0,Math.floor(e.mtime))),t[156]=Ra(e.type),$t(t,157,100,e.linkname),t.write("ustar",257,6,"ascii"),t[263]=48,t[264]=48,$t(t,265,32,e.uname),$t(t,297,32,e.gname),He(t,329,8,e.devmajor),He(t,337,8,e.devminor),Ta(t)}function Gt(e){let t=Buffer.alloc(F);return kt(e,t),t}function Ra(e){switch(e){case"file":return 48;case"hardlink":return 49;case"symlink":return 50;case"char":return 51;case"block":return 52;case"dir":return 53;case"fifo":return 54;case"pax":return 120;case"globalPax":return 103;case"longname":return 76;case"longlink":return 75}}function tt(e,t){let r=Buffer.byteLength(e)+Buffer.byteLength(t)+3;while(!0){let n=Buffer.byteLength(String(r))+Buffer.byteLength(e)+Buffer.byteLength(t)+3;if(n===r)break;r=n}return Buffer.from(`${r} ${e}=${t}
`,"utf8")}function vt(e){return Buffer.byteLength(e.name)>100||Buffer.byteLength(e.linkname)>100||e.size>8589934591||e.mtime<0||e.mtime>8589934591||e.uid>2097151||e.gid>2097151}function Fe(e,t={}){if(!vt(e))return{preamble:[],header:Gt(e)};let r=[];if(Buffer.byteLength(e.name)>100)r.push(tt("path",e.name));if(e.linkname.length>0&&Buffer.byteLength(e.linkname)>100)r.push(tt("linkpath",e.linkname));if(e.size>8589934591)r.push(tt("size",String(e.size)));if(e.mtime<0||e.mtime>8589934591)r.push(tt("mtime",String(e.mtime)));if(e.uid>2097151)r.push(tt("uid",String(e.uid)));if(e.gid>2097151)r.push(tt("gid",String(e.gid)));if(r.length===0)return{preamble:[],header:Gt(e)};let n={...e},i=[];if(r.length>0){let s=Buffer.concat(r),o={name:`PaxHeaders/${(t.paxPrefix??"entry").slice(0,80)}`,mode:420,uid:e.uid,gid:e.gid,size:s.length,mtime:e.mtime,type:"pax",linkname:"",uname:e.uname,gname:e.gname,devmajor:0,devminor:0};i.push(Gt(o),s);let c=s.length%F;if(c)i.push(Buffer.alloc(F-c));if(n.name=e.name.slice(0,100),n.linkname=e.linkname.slice(0,100),n.size>8589934591)n.size=0;if(n.mtime<0)n.mtime=0;if(n.uid>2097151)n.uid=0;if(n.gid>2097151)n.gid=0}return{preamble:i,header:Gt(n)}}var F=512,Rl,Ol,Pe;var Et=we(()=>{ve();Rl=20*F,Ol=Buffer.alloc(F);Pe=Buffer.alloc(F*2)});var Oi=`// Native directory walker for the save path.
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
`;var Ri=()=>{};import{mkdtempSync as _o,opendirSync as xo,rmSync as Ao,writeFileSync as Lo}from"node:fs";import{createRequire as Mo}from"node:module";import{tmpdir as To}from"node:os";import{join as Kr}from"node:path";function Oo(){if(typeof Bun>"u")return!1;if(process.env.FAST_CACHE_NATIVE_WALK==="0")return!1;if(process.platform==="linux"&&(process.arch==="x64"||process.arch==="arm64"))return!0;return process.env.FAST_CACHE_NATIVE_WALK==="1"}function No(e){if(process.env.FAST_CACHE_NATIVE_WALK==="1")return!0;let t=0,r=[...e];while(r.length>0){let n=r.pop(),i;try{i=xo(n)}catch{continue}try{for(;;){let s=i.readSync();if(!s)break;if(t++,t>Fi)return!0;if(s.isDirectory())r.push(Kr(n,s.name))}}catch{}finally{try{i.closeSync()}catch{}}}return t>Fi}function Xt(e){if(!Oo())return;if(e&&e.length>0&&!No(e))return;if(St!==void 0)return St??void 0;let t;try{let{cc:r}=Ro("bun:ffi");t=_o(Kr(To(),"fast-cache-"));let n=Kr(t,"walk.c");Lo(n,Oi,{flag:"wx"});let i=r({source:n,symbols:Fo});return St=Po(i),St}catch{St=null;return}finally{if(t)Ao(t,{recursive:!0,force:!0})}}function Po(e){return{symbols:{walkOpen:(t,r,n,i)=>{let s=e.symbols.walkOpen(Buffer.from(`${t}\x00`),(r?1:0)|(n?2:0)|(i?4:0));return s},walkWorkspace:(t,r)=>e.symbols.walkWorkspace(t,Buffer.from(`${r}\x00`)),walkNext:e.symbols.walkNext,walkClose:e.symbols.walkClose,walkCounter:(t,r)=>Number(e.symbols.walkCounter(t,r))}}}function Ct(e,t){let r=[],n=new DataView(e.buffer,e.byteOffset,t),i=0;while(i+Ni<=t){let s=n.getUint8(i),a=n.getUint8(i+2),o=n.getUint32(i+4,!0),c=n.getUint32(i+8,!0),l=n.getUint32(i+12,!0),d=n.getUint32(i+16,!0),u=n.getUint32(i+20,!0),f=n.getUint32(i+24,!0),p=n.getUint32(i+32,!0)*4294967296+n.getUint32(i+28,!0),w=n.getUint32(i+40,!0)*4294967296+n.getUint32(i+36,!0),y=n.getUint32(i+48,!0)*4294967296+n.getUint32(i+44,!0),g=n.getInt32(i+56,!0)*4294967296+n.getUint32(i+52,!0),h=i+Ni,b=h+o+1,S=b+f+1;if(S>t)throw Error("Truncated native walk record");let k=e.toString("utf8",h,h+o),C=f?e.toString("utf8",b,b+f):"";r.push({path:k,kind:Bo(s),mode:c,uid:l,gid:d,nlink:u,size:p,ino:w,dev:y,mtime:g,linkname:C,reason:a,errno:s===255?c:0}),i=S}return r}function Bo(e){switch(e){case 0:return"dir";case 1:return"file";case 2:return"symlink";case 3:return"other";case 255:return"error";default:throw Error(`Unknown native walk record kind ${e}`)}}var Ro,Ni=64,Pi,St,Fi=2048,Fo;var Yr=we(()=>{Ri();Ro=Mo(import.meta.url),Pi={getdentsNs:0,statNs:1,sortNs:2,pathNs:3,openNs:4,readlinkNs:5,getdentsCalls:6,statCalls:7,openCalls:8,closeCalls:9,readlinkCalls:10,records:11,readNs:12,readWaitNs:13,readCalls:14,readBytes:15,encodeNs:16,summaryEntries:17,summaryFiles:18,summaryDirs:19,summarySymlinks:20,summaryHardlinks:21,summaryBytes:22,fstatNs:23,fstatCalls:24,pax:25,paxBytes:26};Fo={walkOpen:{args:["ptr","i32"],returns:"i32"},walkWorkspace:{args:["i32","ptr"],returns:"void"},walkNext:{args:["i32","ptr","i32"],returns:"i32"},walkClose:{args:["i32"],returns:"void"},walkCounter:{args:["i32","i32"],returns:"u64"}}});import{closeSync as Di,constants as Bi,createReadStream as Io,lstatSync as Do,openSync as Vr,readdirSync as Uo,readSync as Ui,readlinkSync as zo}from"node:fs";import*as X from"node:path";function Qt(){let e=process.env.FAST_CACHE_PLACEMENT?.trim().toLowerCase();if(!e||e==="0"||e==="off"||e==="none")return null;if(Ii.has(e))return e;throw Error(`Unknown FAST_CACHE_PLACEMENT=${e} (supported: ${[...Ii].join(", ")})`)}function zi(e){return e.roots.length===1&&!e.linkedFilesOnly&&!e.deferLinkedPath&&!e.reemitParentDirs&&e.emitEnd!==!1}function Ko(e,t){if(X.sep==="/"&&e.startsWith(t)&&e[t.length]==="/")return e.slice(t.length+1);let r=X.relative(t,e),n=r===""?".":r;if(n.startsWith(`..${X.sep}`)||n==="..")n=e;return n.split(X.sep).join("/")}function Wi(e){return e.endsWith("/")?e.replace(/\/+$/,""):e}function _t(e){let t=X.posix.basename(Wi(e)).toLowerCase();if(!t||t.startsWith(".")&&t.indexOf(".",1)<0)return"";if(t.endsWith(".d.ts"))return"d.ts";if(t.endsWith(".d.mts")||t.endsWith(".d.cts"))return t.slice(t.lastIndexOf(".",t.length-5)+1);let r=t.lastIndexOf(".");if(r<=0||r===t.length-1)return"";return t.slice(r+1)}function it(e){return X.posix.basename(Wi(e)).toLowerCase()}function Zt(e){if(e<=0)return"000";return String(Math.floor(Math.log2(e))).padStart(3,"0")}function xt(e,t=8){return String(e).padStart(t,"0")}function Yo(e){let t=performance.now(),r=[],{roots:n,workspace:i}=e,s=(c)=>{r.push({index:r.length,absolute:c.path,name:Ko(c.path,i),kind:c.kind,mode:c.mode,uid:c.uid,gid:c.gid,nlink:c.nlink,size:c.size,ino:c.ino,dev:c.dev,mtime:c.mtime,linkname:c.linkname})},a=Xt(n),o=!1;if(a){o=!0;let c=Buffer.allocUnsafe(262144);try{for(let l of[...n].sort()){let d=a.symbols.walkOpen(l,!1,!1,!1);if(d<0){if(d===-2||d===-20)continue;throw Error(`Cannot walk ${l} (native error ${d})`)}try{a.symbols.walkWorkspace(d,i);for(;;){let u=a.symbols.walkNext(d,c,c.length);if(u===0)break;if(u<0)throw Error(`Cannot walk ${l} (native error ${u})`);for(let f of Ct(c,u)){if(f.kind==="error")throw Error(`Cannot access ${f.path}: errno ${-f.errno}`);s({path:f.path,kind:f.kind,mode:f.mode,uid:f.uid,gid:f.gid,nlink:f.nlink,size:f.size,ino:f.ino,dev:f.dev,mtime:f.mtime,linkname:f.linkname})}}}finally{a.symbols.walkClose(d)}}}finally{}}else{let c=[...n].sort().reverse();while(c.length>0){let l=c.pop(),d;try{d=Do(l)}catch(w){let y=w.code;if(y==="ENOENT"||y==="ENOTDIR")continue;throw w}let u=d.mode&Wo,f=u===Ho?"dir":u===$o?"file":u===Go?"symlink":"other",p="";if(f==="symlink")try{p=zo(l)}catch(w){let y=w.code;if(y==="ENOENT"||y==="ENOTDIR")continue;throw w}if(s({path:l,kind:f,mode:d.mode,uid:d.uid,gid:d.gid,nlink:d.nlink,size:d.size,ino:d.ino,dev:d.dev,mtime:Math.floor(d.mtimeMs/1e3),linkname:p}),f==="dir"){let w;try{w=Uo(l)}catch(y){let g=y.code;if(g==="ENOENT"||g==="ENOTDIR"||g==="EACCES")continue;throw y}w.sort();for(let y=w.length-1;y>=0;y--)c.push(X.join(l,w[y]))}}}return{entries:r,metadataMs:performance.now()-t,usedNative:o}}function Jr(e){let t=e.map(()=>[]),r=new Map;for(let n of e)if(n.kind==="dir"){let i=X.resolve(n.absolute);if(!r.has(i))r.set(i,n.index)}for(let n of e){let i=X.dirname(X.resolve(n.absolute)),s=new Set;while(i&&i!=="."&&i!=="/"&&!s.has(i)){s.add(i);let a=r.get(i);if(a!==void 0&&a!==n.index)t[n.index].push(a);let o=X.dirname(i);if(o===i)break;i=o}}return t}function jr(e,t,r){let n=e.length,i=new Int32Array(n),s=Array.from({length:n},()=>[]);for(let u=0;u<n;u++){i[u]=t[u].length;for(let f of t[u])s[f].push(u)}let a=[],o=(u,f)=>{if(r[u]!==r[f])return r[u]<r[f];return u<f},c=(u)=>{a.push(u);let f=a.length-1;while(f>0){let p=f-1>>1;if(!o(a[f],a[p]))break;[a[f],a[p]]=[a[p],a[f]],f=p}},l=()=>{let u=a[0],f=a.pop();if(a.length>0){a[0]=f;let p=0;for(;;){let w=p*2+1,y=w+1,g=p;if(w<a.length&&o(a[w],a[g]))g=w;if(y<a.length&&o(a[y],a[g]))g=y;if(g===p)break;[a[p],a[g]]=[a[g],a[p]],p=g}}return u};for(let u=0;u<n;u++)if(i[u]===0)c(u);let d=[];while(a.length>0){let u=l();d.push(u);for(let f of s[u])if(--i[f]===0)c(f)}if(d.length!==n){let u=new Set(d);for(let f=0;f<n;f++)if(!u.has(f))d.push(f)}return d}function Vo(e){let t=new Map,r=new Map;for(let o of e)r.set(X.resolve(o.absolute),o.index);for(let o of e){let c=X.dirname(X.resolve(o.absolute));if(!r.has(c))continue;let l=t.get(c);if(l)l.push(o.index);else t.set(c,[o.index])}let n=e.filter((o)=>!r.has(X.dirname(X.resolve(o.absolute)))).map((o)=>o.index),i=[],s=(o)=>{if(o.kind==="dir")return`1\x00${it(o.name)}`;return`0\x00${_t(o.name)}\x00${it(o.name)}\x00${Zt(o.size)}\x00${o.name}`},a=(o)=>{let c=e[o];if(i.push(o),c.kind!=="dir")return;let l=t.get(X.resolve(c.absolute));if(!l)return;l.sort((d,u)=>{let f=s(e[d]),p=s(e[u]);if(f!==p)return f<p?-1:1;return d-u});for(let d of l)a(d)};for(let o of n)a(o);return i}function qo(e){let t=globalThis.Bun;if(t?.hash?.xxHash32)return t.hash.xxHash32(e)>>>0;let r=2166136261;for(let n=0;n<e.length;n++)r^=e[n],r=Math.imul(r,16777619);return r>>>0}function Jo(e,t){if(t<=0)return[];let r=4096,n=[0,Math.floor(t/3),Math.floor(t*2/3),Math.max(0,t-r)],i=[...new Set(n)],s=[],a=Vr(e,qr);try{for(let o of i){let c=Math.min(r,t-o);if(c<=0)continue;let l=Buffer.allocUnsafe(c),d=Ui(a,l,0,c,o);if(d>0)s.push(qo(l.subarray(0,d)))}}finally{Di(a)}return s.sort((o,c)=>o-c)}function jo(e,t){let r=Jr(e),n=Array(e.length),i=[],s=0,a=new Map,o=new Map;for(let y of e){if(y.kind!=="file"||y.size<t)continue;let g=`${y.dev}:${y.ino}`,h=o.get(g);if(h){a.set(y.index,h);continue}let b=Jo(y.absolute,y.size);s+=Math.min(y.size,16384),o.set(g,b),a.set(y.index,b),i.push(y.index)}let c=Array.from({length:e.length},(y,g)=>g),l=(y)=>{let g=y;while(c[g]!==g)c[g]=c[c[g]],g=c[g];return g},d=(y,g)=>{let h=l(y),b=l(g);if(h!==b)c[b]=h};for(let y=0;y<4;y++){let g=y*2,h=new Map;for(let b of i){let S=a.get(b);if(S.length<g+2)continue;let k=`${S[g]},${S[g+1]}`,C=h.get(k);if(C===void 0)h.set(k,b);else d(C,b)}}let u=new Map;for(let y of i){let g=l(y),h=u.get(g);if(h)h.push(y);else u.set(g,[y])}let f=[...u.values()].sort((y,g)=>Math.min(...y)-Math.min(...g)),p=0,w=0;for(let y=0;y<f.length;y++){let g=f[y];if(g.length>1)p+=g.length,w++;g.sort((h,b)=>{let S=e[h],k=e[b];if(S.size!==k.size)return k.size-S.size;let C=it(S.name),L=it(k.name);if(C!==L)return C<L?-1:1;return h-b});for(let h=0;h<g.length;h++)n[g[h]]=`1\x00l\x00${xt(y)}\x00${xt(h,4)}\x00${e[g[h]].name}`}for(let y of e){if(n[y.index]!==void 0)continue;if(y.kind==="dir")n[y.index]=`0\x00${y.name}`;else n[y.index]=`1\x00s\x00${xt(y.index)}\x00${y.name}`}return{order:jr(e,r,n),sampledBytes:s,similarFiles:p,similarityGroups:w}}function Xo(e,t){if(t==="pass")return{order:e.map((i)=>i.index)};if(t==="dir")return{order:Vo(e)};if(t==="window"){let i=Math.max(2,parseInt(process.env.FAST_CACHE_PLACEMENT_WINDOW??"128",10)||128),s=Jr(e),a=e.map((o)=>{let c=Math.floor(o.index/i);if(o.kind==="dir")return`${xt(c)}\x000\x00${o.name}`;return`${xt(c)}\x001\x00${_t(o.name)}\x00${Zt(o.size)}\x00${it(o.name)}\x00${o.name}`});return{order:jr(e,s,a)}}if(t==="large"){let i=Math.max(.25,parseFloat(process.env.FAST_CACHE_PLACEMENT_LARGE_MIB??"1")||1),s=jo(e,Math.floor(i*1024*1024));return{order:s.order,sampledBytes:s.sampledBytes,largeFiles:e.filter((a)=>a.kind==="file"&&a.size>=i*1024*1024).length,similarFiles:s.similarFiles,similarityGroups:s.similarityGroups}}let r=Jr(e),n=Array(e.length);for(let i of e){if(i.kind==="dir"){n[i.index]=`0\x00${i.name}`;continue}let s=i.name;if(t==="path")n[i.index]=`1\x00${s}`;else if(t==="ext")n[i.index]=`1\x00${_t(s)}\x00${s}`;else if(t==="sizeext")n[i.index]=`1\x00${Zt(i.size)}\x00${_t(s)}\x00${s}`;else n[i.index]=`1\x00${it(s)}\x00${_t(s)}\x00${Zt(i.size)}\x00${s}`}return{order:jr(e,r,n)}}async function*Hi(e){let t=Qt();if(!t)throw Error("createOrderedTarStream called without FAST_CACHE_PLACEMENT");let{entries:r,metadataMs:n,usedNative:i}=Yo(e),s=performance.now(),a=Xo(r,t),o=performance.now()-s;if(m("orderedPlacement",t),m("orderedMetadataMs",Math.round(n)),m("orderedSortMs",Math.round(o)),m("orderedNativeMetadata",i),m("orderedEntries",r.length),a.sampledBytes!==void 0)m("orderedSampledBytes",a.sampledBytes);if(a.largeFiles!==void 0)m("orderedLargeFiles",a.largeFiles);if(a.similarFiles!==void 0)m("orderedSimilarFiles",a.similarFiles);if(a.similarityGroups!==void 0)m("orderedSimilarityGroups",a.similarityGroups);let c={entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0},l=262144,d=Buffer.alloc(l),u=0,f=function*(){if(u===0)return;let g=d.subarray(0,u);d=Buffer.alloc(l),u=0,yield g},p=function*(g){if(g.byteLength>=l){yield*f(),yield g;return}if(u+g.byteLength>l)yield*f();d.set(g,u),u+=g.byteLength},w=function*(g){if(!vt(g)){if(u+F>l)yield*f();d.fill(0,u,u+F),kt(g,d.subarray(u,u+F)),u+=F;return}let h=Fe(g,{paxPrefix:X.posix.basename(g.name)||"entry"});for(let b of h.preamble)yield*p(b);yield*p(h.header)},y=new Map;for(let g of a.order){e.signal?.throwIfAborted();let h=r[g],b={name:h.name,mode:h.mode&4095,uid:h.uid,gid:h.gid,size:0,mtime:h.mtime,type:"file",linkname:"",uname:"",gname:"",devmajor:0,devminor:0};if(h.kind==="dir"){let C={...b,name:h.name.endsWith("/")?h.name:`${h.name}/`,type:"dir"};c.entries++,c.directories++,e.onEntry?.(C),yield*w(C);continue}if(h.kind==="symlink"){let C={...b,mode:511,type:"symlink",linkname:h.linkname};c.entries++,c.symlinks++,e.onEntry?.(C),yield*w(C);continue}if(h.kind!=="file")continue;if(h.nlink>1){let C=`${h.dev}:${h.ino}`,L=y.get(C);if(L!==void 0&&L!==h.name){let x={...b,type:"hardlink",linkname:L};c.entries++,c.hardlinks++,e.onEntry?.(x),yield*w(x);continue}if(L===void 0)y.set(C,h.name)}let S={...b,size:h.size,type:"file"};c.entries++,c.files++,e.onEntry?.(S),e.onFileBytes?.(h.size),c.uncompressedBytes+=h.size,yield*w(S);let k=Math.ceil(h.size/F)*F;if(k<=l){if(u+k>l)yield*f();if(h.size>0){let C=Vr(h.absolute,qr);try{let L=0;while(L<h.size){let x=Ui(C,d,u+L,h.size-L,null);if(x<=0)break;L+=x}}finally{Di(C)}}u+=k}else{yield*f();let C=Vr(h.absolute,qr),L=Io(h.absolute,{fd:C,autoClose:!0,highWaterMark:262144}),x=h.size;for await(let K of L){e.signal?.throwIfAborted();let H=K,W=Math.min(H.length,x);if(W>0)x-=W,yield W===H.length?H:H.subarray(0,W);if(x<=0)break}if(L.destroy(),await L.cancel?.().catch(()=>{return}),x>0){let K=Buffer.alloc(Math.min(x,1048576));while(x>0){let H=Math.min(x,K.length);x-=H,yield K.subarray(0,H)}}let U=h.size%F;if(U!==0)yield Buffer.alloc(F-U)}}if(u>0)yield*f();if(e.emitEnd!==!1)yield Pe;e.onStats?.(c)}var Ii,Wo=61440,Ho=16384,$o=32768,Go=40960,qr;var $i=we(()=>{oe();Yr();Et();Ii=new Set(["pass","dir","window","large","path","ext","sizeext","basename"]);qr=Bi.O_RDONLY|(Bi.O_NOFOLLOW??0)});import{closeSync as Qr,constants as Gi,createReadStream as Vi,lstatSync as st,mkdtempSync as Zo,openSync as en,opendirSync as Qo,readFileSync as qi,readdirSync as Lt,readlinkSync as Ji,readSync as ec,rmSync as Ki}from"node:fs";import{spawn as tc}from"node:child_process";import{cpus as rc,tmpdir as nc}from"node:os";import{open as ic}from"node:fs/promises";import*as j from"node:path";class ji{depth;items=[];getters=[];putters=[];closed=!1;error;constructor(e){this.depth=e}async push(e){if(this.closed)throw this.error??Error("queue closed");if(this.getters.length>0){this.getters.shift()(e);return}if(this.items.length<this.depth){this.items.push(e);return}await new Promise((t,r)=>{this.putters.push({item:e,resolve:t,reject:r})})}shift(){if(this.items.length>0){let e=this.items.shift(),t=this.putters.shift();if(t)this.items.push(t.item),t.resolve();return Promise.resolve(e)}if(this.closed)return this.error?Promise.reject(this.error):Promise.resolve(void 0);return new Promise((e)=>this.getters.push(e))}close(e){if(this.closed)return;this.closed=!0,this.error=e;for(let t of this.getters.splice(0))t(void 0);for(let t of this.putters.splice(0))t.reject(e??Error("queue closed"))}}function at(e,t){if(j.sep==="/"&&e.startsWith(t)&&e[t.length]==="/")return e.slice(t.length+1);let r=j.relative(t,e),n=r===""?".":r;if(n.startsWith(`..${j.sep}`)||n==="..")n=e;return n.split(j.sep).join("/")}function Me(e){return Math.floor(e.mtimeMs/1e3)}function lc(e){return(e&tn)===oc}function Xr(e){return(e&tn)===cc}function uc(e){return(e&tn)===dc}function At(e,t){let r=-e,n=fc[r]??"EWALK",i=Error(`Cannot access ${t}: ${n} (errno ${r})`);return i.code=n,i.errno=r,i.path=t,i}function Yi(e){let t=en(e,tr);try{return qi(t)}finally{Qr(t)}}async function hc(e){let t=await ic(e,tr);try{return new Uint8Array(await t.readFile())}finally{await t.close()}}function Xi(e){let t=en(e,tr);try{return Vi(e,{fd:t,autoClose:!0,highWaterMark:262144})}catch(r){throw Qr(t),r}}async function*Zr(e,t=262144){let r=Buffer.allocUnsafe(t),n=0;for await(let i of e){if(n===0&&i.byteLength>=t){yield i;continue}let s=0;while(s<i.byteLength){let a=Math.min(i.byteLength-s,t-n);if(r.set(i.subarray(s,s+a),n),n+=a,s+=a,n===t)yield r,r=Buffer.allocUnsafe(t),n=0}}if(n>0)yield r.subarray(0,n)}async function*mc(e){yield*Zr(yc(e))}function Zi(){let e=process.env.FAST_CACHE_SYNC_READ;return e===void 0||e==="auto"?process.platform==="linux":e==="1"}function pc(e,t){let r=0,n=[...e];while(n.length>0){let i=n.pop(),s;try{s=Qo(i)}catch{continue}try{for(;;){let a=s.readSync();if(!a)break;if(r++,r>t)return!1;if(a.isDirectory())n.push(j.join(i,a.name))}}catch{}finally{try{s.closeSync()}catch{}}}return!0}function rr(e){if(e.linkedFilesOnly||e.reemitParentDirs)return er(e);if(!Zi()&&process.platform==="darwin"&&(process.env.FAST_CACHE_SYNC_READ===void 0||process.env.FAST_CACHE_SYNC_READ==="auto")&&pc(e.roots,1024))return er(e);return mc(e)}function gc(e){return process.env.FAST_CACHE_NATIVE_ENCODE!=="0"&&!e.onEntry&&!e.linkedFilesOnly&&(!e.deferLinkedPath||e.disjointRoots===!0)&&!e.reemitParentDirs&&(e.roots.length===1||e.disjointRoots===!0)}async function*er(e){let{workspace:t,roots:r,signal:n}=e,i=new Set,s=new Set,a=new Map,o={entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0},c=Math.max(0,parseInt(process.env.FAST_CACHE_GC_EVERY??"0",10)),l=0,d=he(),u=0,f=0,p=Math.max(0,parseInt(process.env.FAST_CACHE_SAVE_GC??"0",10))*1024*1024,w=0;function y(E){if(p<=0)return;if(w+=E,w>=p)w=0,globalThis.Bun?.gc?.(!0)}let g=262144,h=Buffer.alloc(g),b=0;function S(){let E=h.subarray(0,b);return y(E.length),h=Buffer.alloc(g),b=0,E}function*k(E){let v=Fe(E,{paxPrefix:j.basename(E.name)||"entry"});for(let _ of[...v.preamble,v.header]){if(b&&b+_.length>g)yield S();if(_.length>g)yield _;else h.set(_,b),b+=_.length}}let C;function*L(E){if(!e.reemitParentDirs)return;let v=j.dirname(E);if(v===C)return;C=v;let _;try{_=st(v)}catch{return}if(!_.isDirectory())return;let G=at(v,t),A={name:G.endsWith("/")?G:`${G}/`,mode:_.mode&4095,uid:_.uid,gid:_.gid,size:0,mtime:Me(_),type:"dir",linkname:"",uname:"",gname:"",devmajor:0,devminor:0};o.entries++,o.directories++,e.onEntry?.(A),yield*k(A)}async function*x(E,v){let _=Xi(E),G=_[Symbol.asyncIterator](),A=v;for(;;){let B=d?performance.now():0,T=await G.next();if(d)f+=performance.now()-B;if(T.done)break;let N=T.value;n?.throwIfAborted();let R=Math.min(N.length,A);if(R>0)A-=R,yield R===N.length?N:N.subarray(0,R);if(A<=0)break}if(_.destroy?.(),await _.cancel?.().catch(()=>{return}),A>0){let B=Buffer.alloc(Math.min(A,1048576));while(A>0){let T=Math.min(A,B.length);A-=T,yield B.subarray(0,T)}}}let U=r.length>1&&!e.disjointRoots,K=[],H,W=0;function O(E,v){if(K.length=0,H=void 0,W=0,e.linkedFilesOnly&&!Xr(v.mode))throw Error(`Hardlinked file changed type during save: ${E}`);if(e.deferLinkedPath&&v.nlink>1&&Xr(v.mode))return e.deferLinkedPath(E),!1;let _=at(E,t);if(U){if(i.has(_))return!1;i.add(_)}if(lc(v.mode)){let T={name:_.endsWith("/")?_:`${_}/`,mode:v.mode&4095,uid:v.uid,gid:v.gid,size:0,mtime:v.mtime,type:"dir",linkname:"",uname:"",gname:"",devmajor:0,devminor:0};o.entries++,o.directories++,e.onEntry?.(T);for(let N of k(T))K.push(N);return!0}if(uc(v.mode)){let T={name:_,mode:511,uid:v.uid,gid:v.gid,size:0,mtime:v.mtime,type:"symlink",linkname:v.linkname??Ji(E),uname:"",gname:"",devmajor:0,devminor:0};o.entries++,o.symlinks++,e.onEntry?.(T);for(let N of k(T))K.push(N);return!1}if(!Xr(v.mode))return!1;if(v.nlink>1){let T=`${v.dev}:${v.ino}`,N=a.get(T);if(N!==void 0&&N!==_){let R={name:_,mode:v.mode&4095,uid:v.uid,gid:v.gid,size:0,mtime:v.mtime,type:"hardlink",linkname:N,uname:"",gname:"",devmajor:0,devminor:0};for(let q of L(E))K.push(q);o.entries++,o.hardlinks++,e.onEntry?.(R);for(let q of k(R))K.push(q);return!1}a.set(T,_)}let G=v.size,A={name:_,mode:v.mode&4095,uid:v.uid,gid:v.gid,size:G,mtime:v.mtime,type:"file",linkname:"",uname:"",gname:"",devmajor:0,devminor:0};for(let T of L(E))K.push(T);o.entries++,o.files++,e.onEntry?.(A),e.onFileBytes?.(G),o.uncompressedBytes+=G;let B=Math.ceil(G/F)*F;if(!vt(A)){if(b+F>g)K.push(S());kt(A,h.subarray(b,b+F)),b+=F}else for(let T of k(A))K.push(T);if(B<=g){if(b+B>g)K.push(S());if(G){let T=d?performance.now():0,N=en(E,tr);try{let R=0;while(R<G){let q=ec(N,h,b+R,G-R,null);if(!q)break;R+=q}}finally{Qr(N)}if(d)u+=performance.now()-T}b+=B}else{if(b)K.push(S());H=x(E,G),W=B-G}if(c>0&&++l%c===0){let T=globalThis.Bun;if(typeof T?.gc==="function")T.gc(!0)}return!1}let z=performance.now(),M=Xt(r);m("nativeWalk",M!==void 0);let P=0,te=0,V={},I=Object.entries(Pi);if(M&&gc(e)){m("nativeWalkEncode",!0);let E=()=>Buffer.allocUnsafe(1048576),v={},_={},G={};for(let T of[...r].sort()){if(n?.throwIfAborted(),U){if(s.has(T))continue;s.add(T)}let N=M.symbols.walkOpen(T,d,!0,e.deferLinkedPath!==void 0);if(N<0){if(N===-2||N===-20)continue;throw At(N,T)}M.symbols.walkWorkspace(N,t);try{for(;;){let R=E(),q=M.symbols.walkNext(N,R,R.length);if(q===0)break;if(q<0)throw At(q,T);y(q);let ie=0;while(ie+8<=q){let fe=R[ie],ae=R.readUInt32LE(ie+4),xe=ie+8;if(xe+ae>q)throw Error("Truncated native encode segment");if(fe===0){if(ae)yield R.subarray(xe,xe+ae)}else for(let Ft of Ct(R.subarray(xe,xe+ae),ae)){let Ve=Ft.reason,ua=d?performance.now():0;O(Ft.path,Ft);for(let kr of K)yield kr;if(H){for await(let kr of H)yield kr;if(W)yield Buffer.alloc(W)}if(b)yield S();if(v[Ve]=(v[Ve]??0)+1,_[Ve]=(_[Ve]??0)+Ft.size,d)G[Ve]=(G[Ve]??0)+performance.now()-ua}ie=xe+ae}}}finally{for(let[R,q]of I){let ie=M.symbols.walkCounter(N,q);V[R]=(V[R]??0)+ie}M.symbols.walkClose(N)}}let A=V.summaryBytes??0;if(A)e.onFileBytes?.(A);o.entries+=V.summaryEntries??0,o.files+=V.summaryFiles??0,o.directories+=V.summaryDirs??0,o.symlinks+=V.summarySymlinks??0,o.hardlinks+=V.summaryHardlinks??0,o.uncompressedBytes+=A;let B=["none","error","type","hardlink","meta","fd"];for(let[T,N]of Object.entries(v)){let R=B[Number(T)]??`reason${T}`;m(`fallback.${R}.count`,N),m(`fallback.${R}.bytes`,_[Number(T)]??0),m(`fallback.${R}.ms`,G[Number(T)]??0)}}else if(M){let E=Buffer.allocUnsafe(262144);for(let v of[...r].sort()){if(n?.throwIfAborted(),U){if(s.has(v))continue;s.add(v)}let _=M.symbols.walkOpen(v,d);if(_<0){if(_===-2||_===-20)continue;throw At(_,v)}try{for(;;){let G=d?performance.now():0,A=M.symbols.walkNext(_,E,E.length);if(d)P+=performance.now()-G;if(A===0)break;if(A<0)throw At(A,v);let B=d?performance.now():0,T=Ct(E,A);if(d)te+=performance.now()-B;for(let N of T){if(n?.throwIfAborted(),N.kind==="error")throw At(-N.errno,N.path);O(N.path,N);for(let R of K)yield R;if(H){if(yield*H,W)yield Buffer.alloc(W)}}}}finally{if(d)for(let[G,A]of I)V[G]=(V[G]??0)+M.symbols.walkCounter(_,A);M.symbols.walkClose(_)}}}else{let E=[...r].sort().reverse();while(E.length>0){n?.throwIfAborted();let v=E.pop();if(U){if(s.has(v))continue;s.add(v)}let _;try{_=st(v)}catch(B){let T=B.code;if(T==="ENOENT"||T==="ENOTDIR")continue;throw B}let G=O(v,{mode:_.mode,size:_.size,uid:_.uid,gid:_.gid,mtime:Me(_),nlink:_.nlink,ino:_.ino,dev:_.dev});for(let B of K)yield B;if(H){if(yield*H,W)yield Buffer.alloc(W)}if(!G)continue;let A;try{A=Lt(v)}catch(B){let T=B.code;if(T==="ENOENT"||T==="ENOTDIR"||T==="EACCES")continue;throw B}A.sort();for(let B=A.length-1;B>=0;B--)E.push(j.sep==="/"&&v!=="/"?`${v}/${A[B]}`:j.join(v,A[B]))}}if(d){m("nativeWalkFfiMs",P),m("nativeWalkDecodeMs",te),m("saveReadMs",u),m("saveLargeReadMs",f);for(let[E,v]of Object.entries(V))m(`nativeWalk.${E}`,v)}if(b)yield h.subarray(0,b);if(e.emitEnd!==!1)yield Pe;if(he())m("iterativeWalkMs",performance.now()-z);e.onStats?.(o)}async function*yc(e){let{workspace:t,roots:r,signal:n}=e,i=new ji(Math.max(1,parseInt(process.env.FAST_CACHE_PREFETCH??String(ac),10))),s={entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0},a=Math.max(0,parseInt(process.env.FAST_CACHE_GC_EVERY??"0",10)),o=Zi(),c=he();if(o){yield*er(e);return}let l=0,d=performance.now(),u=0,f=(async()=>{let h=new Set,b=new Set,S=new Map,k=async(C)=>{n?.throwIfAborted();let L=j.resolve(C);if(b.has(L))return;b.add(L);let x;try{x=st(L)}catch(W){let O=W.code;if(O==="ENOENT"||O==="ENOTDIR")return;throw W}if(e.linkedFilesOnly&&!x.isFile())throw Error(`Hardlinked file changed type during save: ${L}`);if(e.deferLinkedPath&&x.nlink>1&&x.isFile()){e.deferLinkedPath(L);return}let U=at(L,t);if(h.has(U))return;if(h.add(U),x.isDirectory()){let O={name:U.endsWith("/")?U:`${U}/`,mode:x.mode&4095,uid:x.uid,gid:x.gid,size:0,mtime:Me(x),type:"dir",linkname:"",uname:"",gname:"",devmajor:0,devminor:0};s.entries++,s.directories++,e.onEntry?.(O),await i.push(O);let z;try{z=Lt(L)}catch(M){let P=M.code;if(P==="ENOENT"||P==="ENOTDIR"||P==="EACCES")return;throw M}z.sort();for(let M of z)await k(j.join(L,M));return}if(x.isSymbolicLink()){let W=Ji(L),O={name:U,mode:511,uid:x.uid,gid:x.gid,size:0,mtime:Me(x),type:"symlink",linkname:W,uname:"",gname:"",devmajor:0,devminor:0};s.entries++,s.symlinks++,e.onEntry?.(O),await i.push(O);return}if(!x.isFile())return;if(x.nlink>1){let W=`${x.dev}:${x.ino}`,O=S.get(W);if(O!==void 0){let z={name:U,mode:x.mode&4095,uid:x.uid,gid:x.gid,size:0,mtime:Me(x),type:"hardlink",linkname:O,uname:"",gname:"",devmajor:0,devminor:0};s.entries++,s.hardlinks++,e.onEntry?.(z),await i.push(z);return}S.set(W,U)}let K=x.size,H={name:U,mode:x.mode&4095,uid:x.uid,gid:x.gid,size:K,mtime:Me(x),type:"file",linkname:"",uname:"",gname:"",devmajor:0,devminor:0,absolute:L};if(K<=sc)if(o)if(c){let W=performance.now();H.data=Yi(L),u+=performance.now()-W}else H.data=Yi(L);else H.prefetch=hc(L),H.prefetch.catch(()=>{return});s.entries++,s.files++,e.onEntry?.(H),await i.push(H)};try{let C=[...r].sort();for(let L of C)await k(L);i.close(),m("producerMs",performance.now()-d),m("producerReadMs",u)}catch(C){throw i.close(C),C}})();function*p(h){let b=Fe(h,{paxPrefix:j.basename(h.name)||"entry"});for(let S of b.preamble)yield S;yield b.header}let w=async function*(h,b){if(b===0)return;let S=Xi(h),k=b;for await(let C of S){n?.throwIfAborted();let L=C,x=Math.min(L.length,k);if(x>0)k-=x,yield x===L.length?L:L.subarray(0,x);if(k<=0)break}if(S.destroy?.(),await S.cancel?.().catch(()=>{return}),k>0){let C=Buffer.alloc(Math.min(k,1048576));while(k>0){let L=Math.min(k,C.length);k-=L,yield C.subarray(0,L)}}},y=0,g=performance.now();try{while(!0){let h=await i.shift();if(!h)break;n?.throwIfAborted();for(let k of p(h))yield k;if(h.type!=="file")continue;e.onFileBytes?.(h.size),s.uncompressedBytes+=h.size;let b=0;if(h.data){let k=h.data,C=Math.min(k.byteLength,h.size);if(C>0)b=C,yield C===k.byteLength?k:k.subarray(0,C)}else if(h.prefetch){let k=c?performance.now():0,C=await h.prefetch;if(c)y+=performance.now()-k;let L=Math.min(C.byteLength,h.size);if(L>0)b=L,yield L===C.byteLength?C:C.subarray(0,L)}else if(h.absolute)for await(let k of w(h.absolute,h.size))b+=k.byteLength,yield k;if(b<h.size){let k=h.size-b,C=Buffer.alloc(Math.min(k,1048576));while(k>0){let L=Math.min(k,C.length);k-=L,yield C.subarray(0,L)}}let S=h.size%F;if(S!==0)yield Buffer.alloc(F-S);if(a>0&&++l%a===0){let k=globalThis.Bun;if(typeof k?.gc==="function")k.gc(!0)}}if(e.emitEnd!==!1)yield Pe;m("consumerMs",performance.now()-g),m("consumerReadMs",y),e.onStats?.(s)}finally{i.close(),await f.catch(()=>{return})}}function rn(e,t,r){return er({workspace:e.workspace,roots:t,signal:e.signal,disjointRoots:!0,linkedFilesOnly:!0,reemitParentDirs:!0,emitEnd:!1,onEntry:e.onEntry,onStats:(n)=>nr(r,n)})}function wc(){return{entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0}}function nn(e){try{let t=JSON.parse(qi(e,"utf8"));if(!Array.isArray(t.linkedPaths)||!t.stats)throw Error("Invalid fragment sidecar");return t}catch(t){throw Error(`Cannot read fragment metadata: ${e}`,{cause:t})}}function nr(e,t){e.entries+=t.entries,e.files+=t.files,e.directories+=t.directories,e.symlinks+=t.symlinks,e.hardlinks+=t.hardlinks,e.uncompressedBytes+=t.uncompressedBytes}function bc(e){let t=0,r=[e];while(r.length>0){let n=r.pop(),i;try{i=st(n)}catch{continue}if(i.isDirectory()){let s;try{s=Lt(n)}catch{continue}for(let a of s)r.push(j.join(n,a))}else if(i.isFile())t+=i.size}return t}function Qi(e,t){let r=0,n=[...e];while(n.length>0){let i=n.pop(),s;try{s=st(i)}catch{continue}if(r+=1024,r>t)return!1;if(s.isDirectory()){let a;try{a=Lt(i)}catch{continue}for(let o of a)n.push(j.join(i,o))}else if(s.isFile()){if(r+=s.size,r>t)return!1}}return!0}function kc(e,t,r,n){let i=[],s=0;for(let a=0;a<r;a++){let o=r-a;if(o===1){i.push(e.slice(s));break}let c=0;for(let w=s;w<e.length;w++)c+=t[w]??0;let l=c/o,d=a===0&&n>0?l*Math.min(1,n):l,u=[],f=0,p=e.length-(o-1);while(s<p)if(u.push(e[s]),f+=t[s]??0,s++,f>=d)break;i.push(u)}return i}function Mt(e){if(Qt()!==null)return null;let t=e.roots[0];if(process.env.FAST_CACHE_FRAGMENT_READY!=="1")return null;if(process.env.FAST_CACHE_PARALLEL_SAVE==="0")return null;if(!t||process.platform!=="linux"&&process.platform!=="darwin"||e.roots.length!==1)return null;let r;try{r=st(t)}catch{return null}if(!r.isDirectory())return null;let n=Lt(t).sort(),i=Math.max(2,parseInt(process.env.FAST_CACHE_PARALLEL_MIN_CHILDREN??"64",10));if(n.length<i)return null;let s=parseInt(process.env.FAST_CACHE_PARALLEL_WORKERS??"0",10),a=Math.min(s>0?s:Math.min(4,Math.max(1,rc().length-1)),n.length);if(a<2)return null;let o=n.map((f)=>j.join(t,f)),c=Math.max(0,parseFloat(process.env.FAST_CACHE_FIRST_FRAME_FRACTION??"0.5")||0),l=process.env.FAST_CACHE_PARALLEL_BALANCE!=="0",d,u=[];if(l){let f=o.map(bc);d=kc(o,f,a,c);let p=new Map;o.forEach((w,y)=>p.set(w,f[y])),u=d.map((w)=>w.reduce((y,g)=>y+(p.get(g)??0),0))}else{let f=Math.ceil(n.length/a);d=[];for(let p=0;p<n.length;p+=f)d.push(o.slice(p,p+f))}return{root:t,rootStat:r,children:n,groups:d,estimatedBytes:u}}async function*vc(e,t){let r=t===void 0?Mt(e):t;if(!r){yield*rr(e);return}let{root:n,rootStat:i,groups:s}=r,a=Zo(j.join(nc(),"fast-cache-frag-")),o=process.env.FAST_CACHE_FRAGMENT_SCRIPT||"",c=o?[o,"--write-fragment"]:["--write-fragment"],l=s.map((d,u)=>{let f=j.join(a,`${u}.tar`),p=j.join(a,`${u}.hardlinks.json`),w=tc(process.execPath,[...c,f,e.workspace,...d],{env:{...process.env,FAST_CACHE_DEFERRED_HARDLINKS:p},stdio:["ignore","ignore","pipe"]}),y=[];w.stderr?.on("data",(h)=>y.push(h));let g=new Promise((h,b)=>{w.on("error",b),w.on("exit",(S)=>h(S??1))});return{child:w,output:f,sidecar:p,exited:g,stderr:y}});try{let d=at(n,e.workspace),u={name:d.endsWith("/")?d:`${d}/`,mode:i.mode&4095,uid:i.uid,gid:i.gid,size:0,mtime:Me(i),type:"dir",linkname:"",uname:"",gname:"",devmajor:0,devminor:0},f=Fe(u,{paxPrefix:j.basename(u.name)||"entry"});for(let y of f.preamble)yield y;yield f.header;for(let y of l){let g=await y.exited;if(g!==0)throw Error(`Save fragment failed (${g}): ${Buffer.concat(y.stderr).toString("utf8").slice(-2e3)}`);let h=Vi(y.output);for await(let b of h)yield b;Ki(y.output,{force:!0})}let p=[],w=wc();for(let y of l){let g=nn(y.sidecar);nr(w,g.stats);for(let h of g.linkedPaths)p.push(h)}if(p.length)yield*rn(e,p,w);if(w.entries++,w.directories+=1,e.emitEnd!==!1)yield Pe;m("parallelFragments",s.length),m("deferredHardlinks",w.hardlinks),e.onStats?.(w)}finally{for(let d of l)if(d.child.exitCode===null)d.child.kill("SIGKILL");Ki(a,{recursive:!0,force:!0})}}function sn(e,t){if(Qt()!==null&&zi(e))return Zr(Hi(e));if((process.platform==="linux"||process.platform==="darwin")&&e.roots.length===1&&process.env.FAST_CACHE_PARALLEL_SAVE!=="0")return Zr(vc(e,t));return rr(e)}var sc=1048576,ac=64,tn=61440,oc=16384,cc=32768,dc=40960,fc,tr;var ir=we(()=>{oe();Yr();$i();Et();fc=process.platform==="darwin"?{2:"ENOENT",12:"ENOMEM",13:"EACCES",20:"ENOTDIR",22:"EINVAL",24:"EMFILE",55:"ENOBUFS",62:"ELOOP",63:"ENAMETOOLONG"}:{2:"ENOENT",12:"ENOMEM",13:"EACCES",20:"ENOTDIR",22:"EINVAL",24:"EMFILE",36:"ENAMETOOLONG",40:"ELOOP",105:"ENOBUFS"};tr=Gi.O_RDONLY|(Gi.O_NOFOLLOW??0)});import{createWriteStream as hl,writeFileSync as ml}from"node:fs";async function da(e,t,r){let n=performance.now(),i=process.cpuUsage(),s=hl(e,{highWaterMark:1048576}),a=process.env.FAST_CACHE_DEFERRED_HARDLINKS,o=[],c,l={workspace:t,roots:r,disjointRoots:!0,deferLinkedPath:a?(p)=>o.push(p):void 0,emitEnd:!1,onStats:(p)=>{c=p}},d=process.env.FAST_CACHE_FRAGMENT_COMPRESSION,u=rr(l),f=d==="zstd"||d==="gzip"?ze(u,d==="gzip"?"gzip":"zstd-without-long"):u;try{for await(let p of f)if(!s.write(p))await new Promise((w,y)=>{s.once("drain",w),s.once("error",y)})}finally{await new Promise((p,w)=>s.end((y)=>y?w(y):p()))}if(a){let p=process.cpuUsage(i);ml(a,JSON.stringify({linkedPaths:o,cpuUserMs:p.user/1e3,cpuSystemMs:p.system/1e3,wallMs:performance.now()-n,stats:c??{entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0}}))}}var la=we(()=>{ir();We();pe()});Ae();oe();Ae();oe();function pa(){let e=process.env.GITHUB_SERVER_URL;if(!e)return!1;let t=new URL(e).hostname.toLowerCase();return t!=="github.com"&&![".ghe.com",".localhost"].some((r)=>t.endsWith(r))}function Xe(){if(pa())return"v1";return process.env.ACTIONS_CACHE_SERVICE_V2?"v2":"v1"}function Dt(){if(Xe()==="v2")return process.env.ACTIONS_RESULTS_URL||"";return process.env.ACTIONS_CACHE_URL||process.env.ACTIONS_RESULTS_URL||""}function Ut(e=process.env,t=process.platform){return t==="linux"&&e.GITHUB_ACTIONS==="true"&&e.RUNNER_ENVIRONMENT==="github-hosted"}function Wn(e=process.env,t=process.platform){return t==="darwin"&&e.GITHUB_ACTIONS==="true"&&e.RUNNER_ENVIRONMENT==="github-hosted"}function Hn(e=process.env,t=process.platform){return t==="win32"&&e.GITHUB_ACTIONS==="true"&&e.RUNNER_ENVIRONMENT==="github-hosted"}function Cr(){if(Xe()==="v2")return!!process.env.ACTIONS_RESULTS_URL;return!!process.env.ACTIONS_CACHE_URL}var $n=["none","read","write","write-only"];function Ze(){return(process.env.ACTIONS_CACHE_MODE||"").trim().toLowerCase()}function Gn(e=Ze()){if(!$n.includes(e))return!0;return e==="read"||e==="write"}function Kn(e=Ze()){if(!$n.includes(e))return!0;return e==="write"||e==="write-only"}function Oe(){let e=process.env.ACTIONS_RUNTIME_TOKEN;if(!e)throw Error("Unable to get the ACTIONS_RUNTIME_TOKEN env variable");return e}Ae();pe();ve();oe();We();import*as mr from"node:path";ve();oe();Et();import{spawnSync as Va}from"node:child_process";import{chmodSync as qa,closeSync as pi,constants as Se,fchmodSync as gi,futimesSync as yi,lstatSync as Yt,mkdirSync as Ja,openSync as Vt,realpathSync as wi,unlinkSync as ja,utimesSync as Xa,writeSync as bi,writevSync as Za}from"node:fs";import{copyFile as Qa,link as eo,lstat as $e,lutimes as to,mkdir as ro,open as Pr,realpath as Br,symlink as no,unlink as Ge}from"node:fs/promises";import{availableParallelism as io,cpus as so}from"node:os";import*as Y from"node:path";import{mkdtempSync as Fa,rmSync as Pa,writeFileSync as Ba}from"node:fs";import{createRequire as Ia}from"node:module";import{tmpdir as Da}from"node:os";import{join as ci}from"node:path";import{Worker as Ua}from"node:worker_threads";var Or=`// Linux x86-64 ABI. Compiled in memory by Bun's bundled TCC; no system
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
`;var oi=`// macOS implementation of the batched small-file writer. The batch layout is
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
`;var za=Ia(import.meta.url),Wa=`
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
`,di=16,li=16,Ha=1,$a=2,Nr=2147483647;function Kt(e,t){if(!Number.isSafeInteger(e)||e<0||e>Nr-(t-1))throw Error("write batch too large");return e+t-1&~(t-1)}function ui(e){return Number.isInteger(e)&&e>=0&&e<=4294967295}function fi(){if(process.platform!=="linux"||process.arch!=="x64"||typeof Bun>"u")return;let e;try{let{cc:t}=za("bun:ffi");e=Fa(ci(Da(),"fast-cache-"));let r=ci(e,"write.c");return Ba(r,Or,{flag:"wx"}),t({source:r,symbols:{writeBatch:{args:["ptr","i32"],returns:"i32"}}})}catch{return}finally{if(e)Pa(e,{recursive:!0,force:!0})}}function hi(e,t){let r=mi(t),n=Buffer.from(r),i=new DataView(r),s;try{s=e.symbols.writeBatch(n,r.byteLength)}catch{s=void 0}return{buffer:n,dataOffset:i.getUint32(4,!0),results:new Int32Array(r,i.getUint32(8,!0),t.length),status:s}}function mi(e){let t=e.length,r=0,n=0,i=0;for(let g of e){if(g.path.includes("\x00"))throw Error("write path contains NUL");if(!Number.isSafeInteger(g.size)||g.size<0||g.size>Nr)throw Error("invalid write job size");if(!Number.isInteger(g.mode)||g.mode<0||g.mode>65535)throw Error("invalid write job mode");let h=0;for(let b of g.chunks)if(h+=b.length,!Number.isSafeInteger(h)||h>g.size)throw Error("write job chunk size mismatch");if(h!==g.size)throw Error("write job chunk size mismatch");if(r+=Buffer.byteLength(g.path)+1,n+=g.size,n>Nr)throw Error("write batch too large");if(!ui(g.mtime))i++}let s=di+t*li,a=Kt(s+r,8),o=Kt(a+n,4),c=Kt(o+t*4,8),l=new ArrayBuffer(Kt(c+i*8,8)),d=new DataView(l),u=new Uint8Array(l),f=Buffer.from(l);d.setUint32(0,t,!0),d.setUint32(4,a,!0),d.setUint32(8,o,!0);let p=s,w=a,y=c;for(let g=0;g<t;g++){let h=e[g],b=di+g*li,S=Buffer.byteLength(h.path),k=ui(h.mtime);if(f.write(h.path,p,S,"utf8"),u[p+S]=0,d.setUint32(b,p,!0),d.setUint32(b+4,h.size,!0),d.setUint16(b+8,h.mode,!0),k)d.setUint16(b+10,h.size>0?Ha:0,!0),d.setUint32(b+12,h.mtime,!0);else d.setUint16(b+10,$a,!0),d.setUint32(b+12,y,!0),d.setFloat64(y,h.mtime,!0),y+=8;p+=S+1;for(let C of h.chunks)u.set(C,w),w+=C.length;h.chunks.length=0}return l}var Ga=1048576,Ka=67108864,Ya=256;class Fr{workers=[];queue=[];batchSize;maxPending;maxPendingBytes;capacityWaiters=[];pending=0;pendingBytes=0;closed=!1;diag;constructor(e,t={}){let r=t.wide===!0,n=Math.max(1,e);if(this.diag=process.env.FAST_CACHE_WRITE_DIAG==="1"?{workers:n,batchSize:0,enqueuedJobs:0,queueDepthMax:0,pendingMax:0,capacityWaits:0,capacityWaitMs:0,dispatchBatches:0,workerBatchCount:0,workerBatchMs:0,workerBatchMaxMs:0,workerFiles:0,workerJsFiles:0,workerNativeFiles:0,workerOverwrites:0,workerUnlinks:0,workerChmods:0,workerFutimens:0,workerCreateMs:0,workerWriteMs:0,workerMetaMs:0,workerCloseMs:0,postMessageMs:0,closeWaitMs:0}:void 0,this.batchSize=Math.max(1,t.batchSize??(r?Ya:process.platform==="linux"?64:32)),this.maxPending=Math.max(1,t.maxPending??(r?1024:256)),this.maxPendingBytes=r?Ka:Number.POSITIVE_INFINITY,this.diag)this.diag.batchSize=this.batchSize;for(let i=0;i<n;i++)try{let s=process.env.FAST_CACHE_NATIVE_WRITE,a=new Ua(Wa,{eval:!0,workerData:typeof Bun>"u"?void 0:process.platform==="linux"&&process.arch==="x64"?s==="0"?void 0:Or:process.platform==="darwin"&&s==="1"?oi:void 0}),o={worker:a,busy:!1,dead:!1,jobs:[]};a.on("message",(l)=>{if(this.diag){if(o.dispatchStartedAt!==void 0){let f=performance.now()-o.dispatchStartedAt;this.diag.workerBatchCount++,this.diag.workerBatchMs+=f,this.diag.workerBatchMaxMs=Math.max(this.diag.workerBatchMaxMs,f),o.dispatchStartedAt=void 0}let u=l.__diag;if(u)this.diag.workerFiles+=u.files??0,this.diag.workerJsFiles+=u.jsFiles??0,this.diag.workerNativeFiles+=u.nativeFiles??0,this.diag.workerOverwrites+=u.overwrites??0,this.diag.workerUnlinks+=u.unlinks??0,this.diag.workerChmods+=u.chmods??0,this.diag.workerFutimens+=u.futimens??0,this.diag.workerCreateMs+=u.createMs??0,this.diag.workerWriteMs+=u.writeMs??0,this.diag.workerMetaMs+=u.metaMs??0,this.diag.workerCloseMs+=u.closeMs??0}let d=o.jobs;o.jobs=[],o.busy=!1;for(let u=0;u<d.length;u++){let f=l[u];d[u].onDone(f===void 0?void 0:Error(f)),this.pending--,this.pendingBytes-=d[u].job.size}this.wakeCapacity(),this.dispatch()});let c=(l)=>{o.dead=!0;for(let d of o.jobs)d.onDone(l),this.pending--,this.pendingBytes-=d.job.size;if(o.jobs=[],o.busy=!1,!this.available)this.failQueued(l);this.wakeCapacity(),this.dispatch()};a.on("error",c),a.on("exit",()=>c(Error("write worker exited"))),this.workers.push(o)}catch{break}}get available(){return!this.closed&&this.workers.some((e)=>!e.dead)}enqueue(e,t){if(!this.available){t(Error("write pool unavailable"));return}if(!this.hasCapacity(e.size))return this.waitForCapacity(e,t);if(this.pending++,this.pendingBytes+=e.size,this.queue.push({job:e,onDone:t}),this.diag)this.diag.enqueuedJobs++,this.diag.queueDepthMax=Math.max(this.diag.queueDepthMax,this.queue.length),this.diag.pendingMax=Math.max(this.diag.pendingMax,this.pending);this.dispatch()}hasCapacity(e){if(this.pending>=this.maxPending)return!1;return this.pending===0||this.pendingBytes+e<=this.maxPendingBytes}async waitForCapacity(e,t){while(this.available&&!this.hasCapacity(e.size))if(this.diag){let r=performance.now();this.diag.capacityWaits++,await new Promise((n)=>this.capacityWaiters.push({size:e.size,resolve:n})),this.diag.capacityWaitMs+=performance.now()-r}else await new Promise((r)=>this.capacityWaiters.push({size:e.size,resolve:r}));return this.enqueue(e,t)}wakeCapacity(){while(this.capacityWaiters.length>0&&this.hasCapacity(this.capacityWaiters[0].size))this.capacityWaiters.shift().resolve()}dispatch(){if(this.closed)return;for(let e of this.workers){if(e.busy||e.dead)continue;if(this.queue.length===0)return;let t=Math.min(this.batchSize,this.queue.length),r=0;for(let i=0;i<t;i++){let s=this.queue[i].job.size;if(i&&r+s>Ga){t=i;break}r+=s}if(process.platform==="linux"&&t<this.queue.length){let i=this.queue[t].job.path,s=i.slice(0,i.lastIndexOf("/")+1),a=t;while(a>t/2&&this.queue[a-1].job.path.startsWith(s))a--;if(a>t/2)t=a}let n=this.queue.splice(0,t);if(e.busy=!0,e.jobs=n,this.diag)this.diag.dispatchBatches++,e.dispatchStartedAt=performance.now();try{let i=mi(n.map((s)=>s.job));if(this.diag){let s=performance.now();e.worker.postMessage(i,[i]),this.diag.postMessageMs+=performance.now()-s}else e.worker.postMessage(i,[i])}catch(i){if(this.diag)e.dispatchStartedAt=void 0;e.busy=!1,e.jobs=[];for(let s of n)s.onDone(i),this.pending--,this.pendingBytes-=s.job.size;this.wakeCapacity()}}}failQueued(e){for(let t of this.queue.splice(0))t.onDone(e),this.pending--,this.pendingBytes-=t.job.size}diagnostics(){return this.diag?{...this.diag}:void 0}async close(){let e=this.diag?performance.now():0;if(this.closed=!0,this.failQueued(Error("write pool closed")),this.wakeCapacity(),await Promise.allSettled(this.workers.map((t)=>t.worker.terminate())),this.diag)this.diag.closeWaitMs=performance.now()-e;this.workers.length=0}}var Ir=new Map,ki=!1;function Dr(e){if(!ki)ki=!0,process.on("exit",()=>{for(let[n,i]of Ir)process.stderr.write(`leaked FileHandle fd=${n}
${i}
`)});let t=e.fd;Ir.set(t,Error(`opened fd ${t}`).stack??"");let r=e.close.bind(e);return e.close=async()=>(Ir.delete(t),r()),e}var ao=16777216,qt=Promise.resolve(),vi=64,oo=128,Ei=4e4,co=1048576,Jt=4194304,lo=4194304,jt=/(?:^|\/)\.{1,2}(?:\/|$)|^\/|\/\/|\/$|\0/,Ur=Se.O_NOFOLLOW??0,uo=8,fo="/usr/bin/chattr";function ho(e,t){if(process.platform!=="linux")return{status:null,error:Error("chattr is only available on Linux")};let r=Va(e,t,{stdio:"ignore",windowsHide:!0});return{status:r.status,error:r.error}}function rt(){return process.platform==="win32"}function mo(e){let t=e.replace(/\//g,"\\");if(/^(\\\\[?.]\\)/.test(t)||t.includes("\\\\.\\"))return"Unsafe Windows device path";let r=t.split("\\");for(let n=0;n<r.length;n++){let i=r[n];if(!i||i==="."||i==="..")continue;if(i.endsWith(".")||i.endsWith(" "))return"Unsafe Windows path component";let s=n===0&&/^[a-zA-Z]:$/.test(i);if(!s&&i.includes(":"))return"Unsafe Windows path component";if(s)continue;let a=i.split(".")[0].toLowerCase();if(/^(con|prn|aux|nul|com[1-9]|lpt[1-9])$/.test(a))return"Reserved Windows device name"}return}function po(e){let t=Y.resolve(e);if(rt())t=t.toLowerCase();return t}function ce(e,t){let r=e,n=t;if(rt())r=r.toLowerCase(),n=n.toLowerCase();if(r===n)return!0;let i=n.endsWith(Y.sep)?n:`${n}${Y.sep}`;return r.startsWith(i)}class zr{destination;allowedRoots;concurrency;maxBuffered;umask;signal;onEntry;onWarning;deferDirectoryMetadata;blockedSymlinks;fastTar;onDeferredHardlink;state="header";remainder=Buffer.alloc(0);parsedBytes=0;currentFile;remainingData=0;remainingPadding=0;fileWritten=0;meta;pendingPax;globalPax=new Map;pendingLongName;pendingLongLink;activeFiles=0;pendingFiles=0;completedFiles=0;gcEvery=Math.max(0,parseInt(process.env.FAST_CACHE_GC_EVERY??"10000",10));bufferedBytes=0;slotWaiters=[];bufferWaiters=[];drainWaiters=[];firstError;dirSafe=new Set;lastDir="";lastDirSync="";dirPromises=new Map;symlinkParents=new Set;canonicalRootsPromise;canonicalRootsSyncCache;syncLimit;writeWorkers;writeWorkersAuto;wide=!1;archiveBytes;smallFiles=0;writePool;pendingHardlinks=[];hardlinkConcurrency;hardlinkSourceMs=0;hardlinkSafetyMs=0;hardlinkTargetPrepMs=0;hardlinkLinkMs=0;finishWriterWaitMs=0;finishHardlinkMs=0;finishDirMetaMs=0;openHandles=0;dirMeta=new Map;inlineJobs=[];inlineNative;inlineNativeChecked=!1;inlineFiles=0;inlineBytes=0;inlineHostCache;noatimeRoots;noatimeSpawn;onDirectoryCreated;noatimeCalls=0;noatimeWarned=!1;skipIdentical;cloneHardlinks;fastParent;onFirstFileStart;onFirstFileOpen;firstFileStarted=!1;firstFileOpened=!1;stats={entries:0,files:0,directories:0,symlinks:0,hardlinks:0,skipped:0,identicalSkipped:0,fileBytes:0,maxBufferedBytes:0,maxActiveFiles:0,inlineNativeFiles:0,noatimeRoots:0};constructor(e){this.destination=Y.resolve(e.destination);let t=[this.destination,...e.allowedRoots??[]].map(po);this.allowedRoots=[...new Set(t)],this.concurrency=Math.max(1,e.concurrency??64),this.maxBuffered=Math.max(1048576,e.maxBufferedBytes??134217728),this.umask=e.umask??process.umask(),this.signal=e.signal,this.onEntry=e.onEntry,this.onWarning=e.onWarning,this.deferDirectoryMetadata=e.deferDirectoryMetadata===!0,this.blockedSymlinks=(e.blockedSymlinks??[]).map((c)=>Y.isAbsolute(c)?Y.normalize(c):Y.resolve(this.destination,c)),this.fastTar=e.fastTar===!0,this.onDeferredHardlink=e.onDeferredHardlink;let r=parseInt(process.env.FAST_CACHE_HARDLINK_CONCURRENCY??"",10);this.hardlinkConcurrency=Number.isFinite(r)&&r>0?Math.min(64,Math.floor(r)):Math.min(32,this.concurrency);let n=e.noatimeRoots;this.noatimeRoots=n&&n.length>0?new Set(n.map((c)=>Y.resolve(c))):void 0,this.noatimeSpawn=e.noatimeSpawn??ho,this.onDirectoryCreated=e.onDirectoryCreated,this.skipIdentical=e.skipIdentical??process.env.FAST_CACHE_SKIP_IDENTICAL==="1",this.cloneHardlinks=e.cloneHardlinks??process.env.FAST_CACHE_CLONE_HARDLINKS==="1",this.fastParent=e.fastParent??process.env.FAST_CACHE_FAST_PARENT==="1",this.onFirstFileStart=e.onFirstFileStart,this.onFirstFileOpen=e.onFirstFileOpen;let i=process.platform==="win32"?4:process.platform==="darwin"?4:process.platform==="linux"?2:0,s=process.env.FAST_CACHE_WRITE_WORKERS;this.writeWorkersAuto=s===void 0||s==="auto";let a=Math.max(0,parseInt(s&&s!=="auto"?s:String(i),10));this.writeWorkers=a;let o=process.env.FAST_CACHE_SYNC_EXTRACT_LIMIT;this.syncLimit=o!==void 0?Math.max(0,parseInt(o,10)):a>0?262144:0}checkAllowedResolved(e,t){if(e.includes("\x00"))throw new D(`Tar entry contains a NUL byte: ${JSON.stringify(t)}`);if(rt()){if(/^[a-zA-Z]:/.test(t)||t.startsWith("//")||t.startsWith("\\\\")){if(!this.allowedRoots.some((r)=>ce(e,r)))throw new D(`Tar entry escapes allowed roots: ${t}`)}}if(!this.allowedRoots.some((r)=>ce(e,r)))throw new D(`Tar entry escapes allowed roots: ${t}`)}resolveEntryTarget(e){if(!e)throw new D("Tar entry has an empty name");if(rt()){let r=mo(e);if(r)throw new D(`${r}: ${e}`)}let t;if(Y.sep==="/"&&this.destination!=="/"&&!jt.test(e))t=`${this.destination}/${e}`;else if(this.fastParent&&Y.sep==="/"&&e.startsWith("/")&&!jt.test(e)&&this.allowedRoots.some((r)=>e===r||e.startsWith(`${r}/`)))t=e;else if(this.fastParent&&Y.sep==="\\"&&!e.includes("\\")&&!jt.test(e)&&!/^[a-zA-Z]:/.test(e))t=`${this.destination}\\${e.replace(/\//g,"\\")}`;else if(this.fastParent&&Y.sep==="\\"&&/^[a-zA-Z]:\//.test(e)&&!e.includes("\\")&&!jt.test(e)){let r=e.replace(/\//g,"\\");if(this.allowedRoots.some((n)=>ce(r,n)))t=r}if(t===void 0){let r=rt()?e.replace(/\//g,"\\"):e;t=Y.isAbsolute(r)?Y.normalize(r):Y.resolve(this.destination,r),this.checkAllowedResolved(t,e)}for(let r of this.blockedSymlinks)if(t!==r&&ce(t,r))throw new D(`Tar entry is below an archive symlink: ${e}`);return t}isBoundaryOrAncestor(e){if(ce(this.destination,e))return!0;for(let t of this.allowedRoots)if(ce(t,e))return!0;return!1}get openFileHandles(){return this.openHandles}writePoolDiagnostics(){return this.writePool?.diagnostics()}setFastTar(e){this.fastTar=e,this.refreshWide()}setArchiveBytes(e){this.archiveBytes=e,this.refreshWide()}adaptiveLargeFramed(){return this.writeWorkersAuto&&this.fastTar&&this.archiveBytes!==void 0&&this.archiveBytes>=lo&&process.platform==="linux"&&process.arch==="x64"&&typeof Bun<"u"&&io()>=4}refreshWide(){this.wide=this.adaptiveLargeFramed()}workerCount(){if(!this.adaptiveLargeFramed())return this.writeWorkers;return Math.max(this.writeWorkers,4)}canonicalRoots(){return this.canonicalRootsPromise??=(async()=>{let e=[];for(let t of this.allowedRoots)try{e.push(await Br(t))}catch{e.push(t)}return e})(),this.canonicalRootsPromise}canonicalRootsSync(){if(!this.canonicalRootsSyncCache){let e=[];for(let t of this.allowedRoots)try{e.push(wi(t))}catch{e.push(t)}this.canonicalRootsSyncCache=e}return this.canonicalRootsSyncCache}ensureParentSync(e){if(!this.wide||Y.sep!=="/"){this.ensureDirSync(this.parentPath(e));return}let t=e.lastIndexOf("/");if(t<=0){this.ensureDirSync(Y.dirname(e));return}let r=e.slice(0,t);if(this.hasSymlinkAncestor(r))throw new D(`Refusing to write through archive-created symlink: ${r}`);if(r===this.lastDirSync)return;if(this.dirSafe.has(r)){this.lastDirSync=r;return}this.ensureDirSync(r)}hasSymlinkAncestor(e){if(this.symlinkParents.size===0)return!1;for(let t of this.symlinkParents)if(ce(e,t))return!0;return!1}invalidateDirectoryState(e){let t=Y.resolve(e),r=(n)=>{let i=Y.resolve(n);return i===t||ce(i,t)};for(let n of[...this.dirSafe])if(r(n))this.dirSafe.delete(n);if(this.lastDirSync&&r(this.lastDirSync))this.lastDirSync="";if(this.lastDir&&r(this.lastDir))this.lastDir="";for(let n of[...this.dirPromises.keys()])if(r(n))this.dirPromises.delete(n);for(let n of[...this.dirMeta.keys()])if(r(n))this.dirMeta.delete(n)}async drainPendingFiles(){this.flushInline();while(this.pendingFiles>0)await new Promise((e)=>this.drainWaiters.push(e))}maybeApplyNoatime(e){if(!this.noatimeRoots?.has(e))return;if(this.noatimeCalls>=uo)return;this.noatimeCalls++;let t;try{t=this.noatimeSpawn(fo,["+A",e])}catch(r){t={status:null,error:r}}if(t.error||t.status!==0){if(!this.noatimeWarned){this.noatimeWarned=!0;let r=t.error?.message??`chattr exited with ${t.status}`;this.onWarning?.(`Could not set no-atime on ${e}: ${r}`)}return}this.stats.noatimeRoots++}notifyDirectoryCreated(e){if(!this.onDirectoryCreated)return;try{this.onDirectoryCreated(e)}catch{}}parentPath(e){if(!this.fastParent)return Y.dirname(e);let t=e.lastIndexOf(Y.sep);if(t<=0)return Y.dirname(e);if(rt()&&t===2&&e[1]===":")return e.slice(0,3);return e.slice(0,t)}ensureDirSync(e){if(e===this.lastDirSync&&(!this.fastParent||this.symlinkParents.size===0||!this.hasSymlinkAncestor(Y.resolve(e))))return;let t=Y.resolve(e);if(t===Y.parse(t).root){this.dirSafe.add(t),this.lastDirSync=e;return}if(this.hasSymlinkAncestor(t))throw new D(`Refusing to write through archive-created symlink: ${t}`);if(this.dirSafe.has(t)){this.lastDirSync=e;return}let r=Y.dirname(t);if(r!==t)this.ensureDirSync(r);try{Ja(t),this.dirSafe.add(t),this.lastDirSync=e,this.maybeApplyNoatime(t),this.notifyDirectoryCreated(t);return}catch(i){if(i.code!=="EEXIST")throw i}let n=Yt(t);if(n.isSymbolicLink()){if(!this.isBoundaryOrAncestor(t)){let i=wi(t);if(!this.canonicalRootsSync().some((s)=>ce(i,s)))throw new D(`Directory symlink points outside allowed roots: ${t}`)}}else if(!n.isDirectory())throw new D(`Expected a directory at ${t}`);this.dirSafe.add(t),this.lastDirSync=e}async ensureDir(e){if(e===this.lastDir&&(!this.fastParent||this.symlinkParents.size===0||!this.hasSymlinkAncestor(Y.resolve(e))))return;let t=Y.resolve(e);if(t===Y.parse(t).root){this.dirSafe.add(t),this.lastDir=e;return}if(this.hasSymlinkAncestor(t))throw new D(`Refusing to write through archive-created symlink: ${t}`);if(this.dirSafe.has(t)){this.lastDir=e;return}let r=this.dirPromises.get(t);if(r)return r;let n=Y.dirname(t),i=(async()=>{if(n!==t)await this.ensureDir(n);try{await ro(t),this.dirSafe.add(t),this.lastDir=e,this.maybeApplyNoatime(t),this.notifyDirectoryCreated(t);return}catch(a){if(a.code!=="EEXIST")throw a}let s=await $e(t);if(s.isSymbolicLink()){if(!this.isBoundaryOrAncestor(t)){let a=await Br(t);if(!(await this.canonicalRoots()).some((c)=>ce(a,c)))throw new D(`Directory symlink points outside allowed roots: ${t}`)}}else if(!s.isDirectory())throw new D(`Expected a directory at ${t}`);this.dirSafe.add(t),this.lastDir=e})();this.dirPromises.set(t,i);try{await i}finally{this.dirPromises.delete(t)}}async acquireSlot(){while(this.activeFiles>=this.concurrency)await new Promise((e)=>this.slotWaiters.push(e));if(this.activeFiles++,this.activeFiles>this.stats.maxActiveFiles)this.stats.maxActiveFiles=this.activeFiles}releaseSlot(){this.activeFiles--,this.slotWaiters.shift()?.()}async throttle(){while(this.bufferedBytes>this.maxBuffered)await new Promise((e)=>this.bufferWaiters.push(e))}notifyWrite(e){if(this.bufferedBytes-=e,this.bufferedBytes>this.stats.maxBufferedBytes)this.stats.maxBufferedBytes=this.bufferedBytes;if(this.bufferedBytes<=this.maxBuffered){let t=this.bufferWaiters.splice(0);for(let r of t)r()}}fail(e){if(!this.firstError)this.firstError=e}pendingFileDone(){if(this.pendingFiles--,this.completedFiles++,this.gcEvery>0&&this.completedFiles%this.gcEvery===0&&typeof globalThis.Bun?.gc==="function")globalThis.Bun.gc(!0);if(this.pendingFiles===0){let e=this.drainWaiters.splice(0);for(let t of e)t()}}identicalExisting(e,t,r){if(!this.skipIdentical)return!1;try{let n=Yt(t);if(n.isSymbolicLink()||!n.isFile())return!1;if(n.size!==e.size)return!1;if((n.mode&4095)!==(r&4095))return!1;return Math.floor(n.mtimeMs/1e3)===Math.floor(e.mtime)}catch{return!1}}startFile(e,t){if(!this.firstFileStarted)this.firstFileStarted=!0,this.onFirstFileStart?.();let r=(e.mode||420)&~this.umask,n={target:t,mode:r,mtime:e.mtime,size:e.size,chunks:[],buffered:0,written:0,needsChmod:!1,done:!1,sync:!1,ready:qt,flushing:qt};if(this.currentFile=n,this.fileWritten=0,this.remainingData=e.size,this.remainingPadding=(F-e.size%F)%F,this.pendingFiles++,this.identicalExisting(e,t,r)){n.skip=!0,this.stats.identicalSkipped++;return}let i=this.syncLimit>0&&e.size<=this.syncLimit;if(n.sync=i,i)return;let s=(async()=>{await this.ensureDir(this.parentPath(t)),await this.acquireSlot();let a=Se.O_WRONLY|Se.O_CREAT|Se.O_EXCL|Ur;try{try{if(n.handle=Dr(await Pr(t,a,r)),this.openHandles++,!this.firstFileOpened)this.firstFileOpened=!0,this.onFirstFileOpen?.()}catch(o){let c=o.code;if(c==="EEXIST"||c==="ELOOP"){let l=await $e(t).catch(()=>{return});if(l?.isDirectory()&&!l.isSymbolicLink())throw new D(`Cannot replace directory with file: ${t}`);if(l){if(await Ge(t),this.invalidateDirectoryState(t),n.handle=Dr(await Pr(t,a,r)),this.openHandles++,!this.firstFileOpened)this.firstFileOpened=!0,this.onFirstFileOpen?.()}else if(n.handle=Dr(await Pr(t,a,r)),this.openHandles++,!this.firstFileOpened)this.firstFileOpened=!0,this.onFirstFileOpen?.()}else throw o}if((r&3584)!==0)n.needsChmod=!0}catch(o){throw this.fail(o),this.releaseSlot(),this.pendingFileDone(),o}})();n.ready=s,s.catch(()=>{})}async flushJob(e){if(e.chunks.length===0)return;if(await e.ready,!e.handle)throw new D(`Failed to open ${e.target}`);let t=e.chunks;e.chunks=[];let r=e.buffered;e.buffered=0;try{if(t.length===1){let n=t[0];await e.handle.write(n,0,n.byteLength,null)}else{let n=e.handle;if(typeof n.writev==="function")await n.writev(t);else for(let i of t)await e.handle.write(i,0,i.byteLength,null)}}finally{this.notifyWrite(r)}}writeData(e){let t=this.currentFile;if(!t)throw new D("Tar data appeared without a file header");if(t.skip){t.written+=e.byteLength;return}if(t.sync){t.chunks.push(e),t.buffered+=e.byteLength,t.written+=e.byteLength;return}return this.writeDataAsync(t,e)}async writeDataAsync(e,t){if(e.chunks.push(t),e.buffered+=t.byteLength,e.written+=t.byteLength,this.bufferedBytes+=t.byteLength,this.bufferedBytes>this.stats.maxBufferedBytes)this.stats.maxBufferedBytes=this.bufferedBytes;if(e.buffered>=4194304)e.flushing=e.flushing.then(()=>this.flushJob(e)),await e.flushing;if(this.bufferedBytes>this.maxBuffered)await this.throttle()}endFileData(){let e=this.currentFile;if(!e)return;if(this.currentFile=void 0,e.skip){if(e.written!==e.size)this.fail(new D(`Truncated data for ${e.target}: expected ${e.size}, got ${e.written}`));this.pendingFileDone();return}if(e.sync){if(e.written!==e.size){this.fail(new D(`Truncated data for ${e.target}: expected ${e.size}, got ${e.written}`)),this.pendingFileDone();return}if(this.writePool?.available){e.done=!0;try{return this.ensureParentSync(e.target),this.writePool.enqueue({path:e.target,chunks:e.chunks,size:e.size,mode:e.mode,mtime:e.mtime},this.workerDone)?.catch(this.workerDone)}catch(r){this.fail(r),this.pendingFileDone()}return}try{this.finishSyncFile(e)}catch(r){this.fail(r)}finally{this.pendingFileDone()}return}let t=(async()=>{await e.ready;try{if(await e.flushing,await this.flushJob(e),e.written!==e.size)throw new D(`Truncated data for ${e.target}: expected ${e.size}, got ${e.written}`);if(e.handle){if(e.needsChmod)await e.handle.chmod(e.mode);let r=e.mtime<0?new Date(e.mtime*1e3):e.mtime;await e.handle.utimes(r,r)}}finally{if(e.handle){let r=e.handle;e.handle=void 0,await r.close().catch(()=>{return}),this.openHandles--}}})().catch((r)=>{this.fail(r)}).finally(()=>{this.releaseSlot(),this.pendingFileDone()})}workerDone=(e)=>{if(e)this.fail(e);this.pendingFileDone()};finishSyncFile(e){if(e.done)return;if(e.done=!0,e.written!==e.size)throw new D(`Truncated data for ${e.target}: expected ${e.size}, got ${e.written}`);this.ensureParentSync(e.target);let t=Se.O_WRONLY|Se.O_CREAT|Se.O_EXCL|Ur,r,n=!1;try{try{r=Vt(e.target,t,e.mode)}catch(i){let s=i.code;if(s!=="EEXIST"&&s!=="ELOOP")throw i;let a=(()=>{try{return Yt(e.target)}catch{return}})();if(a?.isDirectory()&&!a.isSymbolicLink())throw new D(`Cannot replace directory with file: ${e.target}`);if(a)ja(e.target),this.invalidateDirectoryState(e.target),r=Vt(e.target,t,e.mode);else r=Vt(e.target,t,e.mode)}if(!this.firstFileOpened)this.firstFileOpened=!0,this.onFirstFileOpen?.();if((e.mode&3584)!==0)n=!0;try{if(e.chunks.length===1)bi(r,e.chunks[0]);else if(e.chunks.length>1)try{Za(r,e.chunks)}catch(s){let a=s.code;if(a!=="ENOSYS"&&a!=="EINVAL"&&a!=="ENOTSUP")throw s;for(let o of e.chunks)bi(r,o)}if(n)gi(r,e.mode);let i=e.mtime<0?new Date(e.mtime*1e3):e.mtime;yi(r,i,i)}finally{pi(r)}}catch(i){throw i}}inlineHost(){if(this.inlineHostCache===void 0)this.inlineHostCache=process.platform==="linux"&&process.arch==="x64"&&typeof Bun<"u"&&/intel/i.test(so()[0]?.model??"");return this.inlineHostCache}inlineEligible(){if(!this.fastTar||this.inlineFiles>=Ei)return!1;let e=this.archiveBytes;if(e===void 0||e<=0||e>co)return!1;if(!this.writeWorkersAuto||this.syncLimit<=0)return!1;return this.inlineHost()}inlineNativeReady(){if(!this.inlineNativeChecked)this.inlineNativeChecked=!0,this.inlineNative=fi();return this.inlineNative!==void 0}inlineEntry(e){return!this.skipIdentical&&!this.onEntry&&e<=Jt&&this.inlineEligible()&&this.inlineNativeReady()}enqueueInline(e){if(this.inlineBytes>0&&this.inlineBytes+e.size>Jt)this.flushInline();if(this.inlineJobs.push(e),this.inlineBytes+=e.size,this.inlineFiles++,this.inlineBytes>=Jt||this.inlineJobs.length>=oo||this.inlineFiles>=Ei)this.flushInline()}finishInlineJob(e,t){this.finishSyncFile({target:e.path,mode:e.mode,mtime:e.mtime,size:e.size,chunks:[t],buffered:t.byteLength,written:e.size,needsChmod:!1,done:!1,sync:!0,ready:qt,flushing:qt})}flushInline(){let e=this.inlineJobs;if(e.length===0)return;this.inlineJobs=[],this.inlineBytes=0;let t;try{t=hi(this.inlineNative,e)}catch(n){for(let i=0;i<e.length;i++)this.fail(n),this.pendingFileDone();return}if(t.status!==void 0&&t.status<0){let n=Error(`Invalid write batch layout (${t.status})`);for(let i=0;i<e.length;i++)this.fail(n),this.pendingFileDone();return}let r=t.dataOffset;for(let n=0;n<e.length;n++){let i=e[n],s=t.buffer.subarray(r,r+i.size);r+=i.size;let a=t.status===void 0?1:t.results[n];if(a===0){this.stats.inlineNativeFiles++,this.pendingFileDone();continue}if(a<0){this.fail(Error(`Cannot write ${i.path} (errno ${-a})`)),this.pendingFileDone();continue}try{this.finishInlineJob(i,s)}catch(o){this.fail(o)}this.pendingFileDone()}}async handleDirectory(e,t){if(this.syncLimit>0)this.ensureDirSync(t);else await this.ensureDir(t);if(this.stats.directories++,!this.deferDirectoryMetadata)this.dirMeta.set(t,{mode:e.mode,mtime:e.mtime})}async handleSymlink(e,t){if(await this.ensureDir(this.parentPath(t)),await this.drainPendingFiles(),this.isBoundaryOrAncestor(t))throw new D(`Cannot replace a trusted path boundary with symlink: ${t}`);try{let r=await $e(t);if(r.isDirectory()&&!r.isSymbolicLink())throw new D(`Cannot replace directory with symlink: ${t}`);await Ge(t),this.invalidateDirectoryState(t)}catch(r){if(r.code!=="ENOENT")throw r}await no(e.linkname,t);try{await to(t,e.mtime,e.mtime)}catch(r){let n=r.code;if(n!=="ENOSYS"&&n!=="EPERM"&&n!=="ENOTSUP")throw r}this.invalidateDirectoryState(t),this.symlinkParents.add(t),this.stats.symlinks++}async handleHardlink(e,t){let r=this.resolveEntryTarget(e.linkname);await this.ensureDir(this.parentPath(t)),this.pendingHardlinks.push({target:t,linkTarget:r}),this.stats.hardlinks++}async handleEntry(e){if(this.stats.entries++,this.onEntry?.(e),!this.fastTar&&e.sparse)throw new D(`Sparse tar entries are not supported: ${e.name}`);if(e.type==="pax"||e.type==="globalPax"||e.type==="longname"||e.type==="longlink")return;let t;try{t=this.resolveEntryTarget(e.name)}catch(r){throw r}switch(e.type){case"dir":await this.handleDirectory(e,t);return;case"symlink":await this.handleSymlink(e,t);return;case"hardlink":await this.handleHardlink(e,t);return;case"fifo":case"char":case"block":this.stats.skipped++,this.onWarning?.(`Skipping special file in cache archive: ${e.name}`);return;case"file":this.startFile(e,t),this.stats.files++;return}}beginMeta(e){if(e.size>ao)throw new D(`Tar metadata entry is too large (${e.size} bytes)`);if(this.meta={entry:e,remaining:e.size,padding:(F-e.size%F)%F,chunks:[],collected:0},this.state=e.size===0?"header":"meta",e.size===0)this.applyMeta()}applyMeta(){let e=this.meta;if(!e)return;this.meta=void 0;let t=Buffer.concat(e.chunks,e.collected);switch(e.entry.type){case"globalPax":{for(let[r,n]of Rr(t))this.globalPax.set(r,n);break}case"pax":{let r=new Map(this.globalPax);for(let[n,i]of Rr(t))r.set(n,i);this.pendingPax=r;break}case"longname":this.pendingLongName=t.toString("utf8").replace(/\0.*$/s,"");break;case"longlink":this.pendingLongLink=t.toString("utf8").replace(/\0.*$/s,"");break}}consumeMeta(e){let t=this.meta,r=Math.min(t.remaining,e.byteLength);if(r>0)t.chunks.push(Buffer.from(e.subarray(0,r))),t.collected+=r,t.remaining-=r;if(t.remaining===0)this.applyMeta(),this.remainingPadding=(F-t.collected%F)%F,this.state=this.remainingPadding>0?"padding":"header"}beginEntryFromHeader(e,t){let n=si(e,this.parsedBytes-F,!this.fastTar).entry;if(this.fastTar){if(n.type==="globalPax"||n.type==="longname"||n.type==="longlink")throw new D(`Fast archive contains unsupported metadata entry: ${n.type}`)}if(n.type==="pax"||n.type==="globalPax"||n.type==="longname"||n.type==="longlink"){this.beginMeta(n);return}if(this.pendingLongName!==void 0)n.name=this.pendingLongName;if(this.pendingLongLink!==void 0)n.linkname=this.pendingLongLink;if(this.pendingPax)n=ai(n,this.pendingPax);if(this.pendingLongName=void 0,this.pendingLongLink=void 0,this.pendingPax=void 0,!this.fastTar&&n.type==="file"&&n.sparse)throw new D(`Sparse tar entries are not supported: ${n.name}`);if(this.remainingData=n.size,this.fileWritten=0,this.remainingPadding=(F-n.size%F)%F,n.type==="file"){this.startFile(n,this.resolveEntryTarget(n.name));let i=t-n.size-this.remainingPadding;if(!this.inlineEntry(n.size)&&!this.writePool&&this.writeWorkers>0&&this.currentFile?.sync&&(this.fastTar||++this.smallFiles>vi||i>vi*1024))this.writePool=new Fr(this.workerCount(),this.wide?{wide:!0}:void 0);if(this.stats.entries++,this.onEntry?.(n),this.stats.files++,this.state=n.size>0?"data":"padding",n.size===0)return this.endFileData()}else return this.state="padding",this.handleEntry(n)}async write(e){if(this.firstError)throw this.firstError;if(this.state==="done")return;this.signal?.throwIfAborted();try{let t=Buffer.isBuffer(e)?e:Buffer.from(e.buffer,e.byteOffset,e.byteLength),r=0;if(this.remainder.length>0){let n=F-this.remainder.length;if(t.length<n){this.remainder=Buffer.concat([this.remainder,t]);return}let i=Buffer.concat([this.remainder,t.subarray(0,n)]);if(this.remainder=Buffer.alloc(0),r=n,this.parsedBytes+=F,Tr(i)){this.state="done";return}if(this.inlineJobs.length>0)this.flushInline();let s=this.beginEntryFromHeader(i,t.length-r);if(s)await s}while(r<t.length){if(this.firstError)throw this.firstError;switch(this.state){case"header":{if(t.length-r<F){this.remainder=Buffer.from(t.subarray(r)),r=t.length;break}let i=!this.onEntry&&this.inlineEligible()&&this.inlineNativeReady();if(this.fastTar&&!this.onEntry&&!this.pendingPax&&!this.skipIdentical&&(i||this.writePool?.available)&&t[r+156]===48&&!t[r+345]){let o=ge(t,r+124,12),c=r+F+Math.ceil(o/F)*F,l=i&&o<=Jt;if(o>=0&&o<=this.syncLimit&&c<=t.length&&(l||this.writePool?.available)){let d=t.indexOf(0,r),u=t.toString("utf8",r,d<0?r+100:Math.min(r+100,d)),f=this.resolveEntryTarget(u);this.ensureParentSync(f);let p=ge(t,r+100,8)&4095||420,w=ge(t,r+136,12),y=t.subarray(r+F,r+F+o);if(this.stats.entries++,this.stats.files++,this.stats.fileBytes+=o,this.parsedBytes+=F,this.pendingFiles++,r=c,l){this.enqueueInline({path:f,chunks:[y],size:o,mode:p&~this.umask,mtime:w});break}let g=this.writePool.enqueue({path:f,chunks:[y],size:o,mode:p&~this.umask,mtime:w},this.workerDone);if(g)await g.catch(this.workerDone);break}}let s=t.subarray(r,r+F);if(r+=F,this.parsedBytes+=F,Tr(s)){this.state="done";break}if(this.inlineJobs.length>0)this.flushInline();let a=this.beginEntryFromHeader(s,t.length-r);if(a)await a;break}case"meta":{let n=this.meta.remaining;this.consumeMeta(t.subarray(r));let i=n-(this.meta?.remaining??0);if(r+=i,i===0&&this.state==="meta")r=t.length;break}case"data":{let n=t.length-r,i=Math.min(n,this.remainingData);if(i>0){if(this.currentFile){let s=this.writeData(t.subarray(r,r+i));if(s)await s;this.stats.fileBytes+=i}this.remainingData-=i,this.fileWritten+=i,r+=i}if(this.bufferedBytes>this.maxBuffered)await this.throttle();if(this.remainingData===0){if(this.state=this.remainingPadding>0?"padding":"header",this.state==="header"){let s=this.endFileData();if(s)await s}}break}case"padding":{let n=Math.min(t.length-r,this.remainingPadding);if(r+=n,this.remainingPadding-=n,this.remainingPadding===0){if(this.state="header",this.currentFile){let i=this.endFileData();if(i)await i}}break}case"done":r=t.length;break}}if(this.remainder.length>0);}catch(t){throw await this.closeCurrentAndWait().catch(()=>{return}),t}}async closeCurrentAndWait(){if(this.flushInline(),this.currentFile)await this.endFileData();while(this.pendingFiles>0)await new Promise((e)=>this.drainWaiters.push(e));await this.writePool?.close()}async finish(){let e=this.remainder.length>0&&this.state!=="done",t=this.state==="data"&&this.remainingData>0,r=this.state==="padding"&&this.remainingPadding>0,n=this.state==="meta"&&this.meta&&this.meta.remaining>0;if(e||t||r||n){if(await this.closeCurrentAndWait(),e)throw new D(`Truncated tar header (${this.remainder.length} trailing bytes)`);if(t)throw new D(`Truncated tar data (${this.remainingData} bytes missing)`);if(r)throw new D(`Truncated tar padding (${this.remainingPadding} bytes missing)`);throw new D(`Truncated tar metadata (${this.meta?.remaining??0} bytes missing)`)}let i=performance.now();await this.closeCurrentAndWait(),this.finishWriterWaitMs=performance.now()-i;let s=performance.now();await this.resolveHardlinks(),this.finishHardlinkMs=performance.now()-s;let a=performance.now();if(this.applyDirectoryMetadata(),this.finishDirMetaMs=performance.now()-a,he())m("identicalSkipped",this.stats.identicalSkipped),m("skipIdentical",this.skipIdentical),m("cloneHardlinks",this.cloneHardlinks),m("fastParent",this.fastParent),m("finishWriterWaitMs",this.finishWriterWaitMs),m("finishHardlinkMs",this.finishHardlinkMs),m("finishDirMetaMs",this.finishDirMetaMs),m("hardlinkSourceMs",this.hardlinkSourceMs),m("hardlinkSafetyMs",this.hardlinkSafetyMs),m("hardlinkTargetPrepMs",this.hardlinkTargetPrepMs),m("hardlinkLinkMs",this.hardlinkLinkMs),m("hardlinkCount",this.pendingHardlinks.length),m("hardlinkConcurrency",this.hardlinkConcurrency);if(this.firstError)throw this.firstError;return this.stats}async checkHardlinkSource(e){let t=performance.now();for(let a of[...this.blockedSymlinks,...this.symlinkParents])if(ce(e,a))throw new D(`Hardlink target is below an archive symlink: ${e}`);let r;try{r=await Br(e)}catch(a){if(a.code==="ENOENT")return this.hardlinkSafetyMs+=performance.now()-t,{status:"missing"};throw a}if(!(await this.canonicalRoots()).some((a)=>ce(r,a)))throw new D(`Hardlink target escapes allowed roots: ${e}`);this.hardlinkSafetyMs+=performance.now()-t;let i=performance.now(),s;try{s=await $e(e,{bigint:!0})}catch(a){if(a.code==="ENOENT")return this.hardlinkSourceMs+=performance.now()-i,{status:"missing"};throw a}if(s.isSymbolicLink()||!s.isFile())throw new D(`Hardlink source is not a regular file: ${e}`);return this.hardlinkSourceMs+=performance.now()-i,{status:"ok",dev:s.dev,ino:s.ino,size:s.size}}hardlinkPathsConflict(e,t){return e===t||ce(e,t)||ce(t,e)}hardlinksConflict(e,t){return this.hardlinkPathsConflict(e.target,t.target)||this.hardlinkPathsConflict(e.target,t.linkTarget)||this.hardlinkPathsConflict(t.target,e.linkTarget)}async resolveOneHardlink(e){try{let t=await this.checkHardlinkSource(e.linkTarget);if(t.status==="missing")return{status:"missing"};let r=performance.now();await this.ensureDir(this.parentPath(e.target));try{let s=await $e(e.target);if(s.isDirectory()&&!s.isSymbolicLink())throw new D(`Cannot replace directory with hardlink: ${e.target}`);await Ge(e.target),this.invalidateDirectoryState(e.target)}catch(s){if(s.code!=="ENOENT")throw s}this.hardlinkTargetPrepMs+=performance.now()-r;let n=performance.now();if(this.cloneHardlinks){await Qa(e.linkTarget,e.target,Se.COPYFILE_FICLONE??2);let s;try{s=await $e(e.target,{bigint:!0})}catch(a){throw await Ge(e.target).catch(()=>{return}),a}if(s.isSymbolicLink()||!s.isFile()||s.size!==t.size)throw await Ge(e.target).catch(()=>{return}),new D(`Clone source changed while copying: ${e.linkTarget}`);return this.hardlinkLinkMs+=performance.now()-n,{status:"linked"}}await eo(e.linkTarget,e.target);let i;try{i=await $e(e.target,{bigint:!0})}catch(s){throw await Ge(e.target).catch(()=>{return}),s}if(i.isSymbolicLink()||!i.isFile()||i.dev!==t.dev||i.ino!==t.ino)throw await Ge(e.target).catch(()=>{return}),new D(`Hardlink source changed while linking: ${e.linkTarget}`);return this.hardlinkLinkMs+=performance.now()-n,{status:"linked"}}catch(t){if(t.code==="ENOENT")return{status:"missing"};return{status:"error",error:t}}}async resolveHardlinks(){let e=this.pendingHardlinks,t=!0;while(e.length>0&&t){t=!1;let r=Array(e.length),n=[],i=0,s=-1,a,o=(l,d)=>{let u={index:l,item:d,promise:Promise.resolve()};u.promise=this.resolveOneHardlink(d).then((f)=>{if(r[l]=f,f.status==="error"){if(s<0||l<s)s=l,a=f.error}let p=n.indexOf(u);if(p>=0)n.splice(p,1)}),n.push(u)};try{while(i<e.length||n.length>0){while(i<e.length&&n.length<this.hardlinkConcurrency&&s<0){let l=e[i];if(n.some((d)=>this.hardlinksConflict(d.item,l)))break;o(i,l),i++}if(n.length===0)break;await Promise.race(n.map((l)=>l.promise))}}finally{if(n.length>0)await Promise.all(n.map((l)=>l.promise))}if(a)throw a;let c=[];for(let l=0;l<e.length;l++){let d=r[l];if(!d||d.status==="missing")c.push(e[l]);else if(d.status==="linked")t=!0}e=c}if(e.length>0){if(this.onDeferredHardlink){for(let r of e)this.onDeferredHardlink(r.target,r.linkTarget);return}throw new D(`Unresolved hardlink targets: ${e.map((r)=>r.target).join(", ")}`)}}applyDirectoryMetadata(){let e=[...this.dirMeta].sort((t,r)=>r[0].length-t[0].length);for(let[t,r]of e)try{let n=(r.mode||493)&~this.umask,i=new Date(r.mtime*1e3),s=Yt(t);if(s.isSymbolicLink())continue;if(Y.sep!=="/"||!s.isDirectory()){if(Y.sep!=="/"){qa(t,n),Xa(t,i,i);continue}throw new D(`Expected a directory at ${t}`)}let a=Vt(t,Se.O_RDONLY|(Se.O_DIRECTORY??0)|Ur);try{gi(a,n),yi(a,i,i)}finally{pi(a)}}catch(n){if(n.code!=="ENOENT")throw n}}}ve();import{constants as Wr}from"node:fs";import{readdir as go,realpath as yo,stat as Si}from"node:fs/promises";import*as $r from"node:os";import*as J from"node:path";var wo=/[*?[]/;function nt(){let e=process.env.GITHUB_WORKSPACE;return e?J.resolve(e):process.cwd()}function bo(e){if(e==="~")return $r.homedir();if(e.startsWith("~/")||e.startsWith("~\\"))return J.join($r.homedir(),e.slice(2));return e}function Ci(e){let t=e.trim();if(!t)return t;t=bo(t);let r=t.split(/[\\/]+/);for(let n=0;n<r.length;n++){if(r[n]==="..")throw new le(`Invalid pattern '${e}'. Relative pathing '.' and '..' is not allowed.`);if(r[n]==="."&&n!==0)throw new le(`Invalid pattern '${e}'. Relative pathing '.' and '..' is not allowed.`)}return t}function _i(e){let t=e.trim(),r=!1;while(t.startsWith("!"))r=!r,t=t.slice(1).trim();return{negate:r,value:t}}function xi(e,t){return J.isAbsolute(e)?J.normalize(e):J.resolve(t,e)}function Ai(e){return wo.test(e)}function ko(e,t){let r=xi(Ci(e),t),n=J.parse(r),s=r.slice(n.root.length).split(J.sep).filter(Boolean),a=[];for(let o of s){if(Ai(o))break;a.push(o)}return a.length>0?J.join(n.root,...a):n.root}function Gr(e,t=nt()){let r=new Set([J.resolve(t)]);for(let n of e){let{negate:i,value:s}=_i(n);if(i||!s||s.startsWith("#"))continue;try{r.add(J.resolve(ko(s,t)))}catch{}}return[...r]}function vo(e){let t=e.replace(/\\/g,"/"),r="";for(let n=0;n<t.length;n++){let i=t[n];if(i==="*")if(t[n+1]==="*")if(n++,t[n+1]==="/")n++,r+="(?:.*/)?";else r+=".*";else r+="[^/]*";else if(i==="?")r+="[^/]";else if(i==="["){let s=n+1;if(t[s]==="!"||t[s]==="^")s++;if(t[s]==="]")s++;while(s<t.length&&t[s]!=="]")s++;if(s>=t.length)r+="\\[";else{let a=t.slice(n+1,s);if(a.startsWith("!"))a=`^${a.slice(1)}`;r+=`[${a}]`,n=s}}else if("\\^$+.|(){}".includes(i))r+=`\\${i}`;else r+=i}return new RegExp(`^${r}$`)}function Li(e,t){let r=e.replace(/\\/g,"/"),n=t.replace(/\\/g,"/"),i=globalThis.Bun;if(i?.Glob)try{return new i.Glob(r).match(n)}catch{}return vo(r).test(n)}async function Eo(e,t){let r=globalThis.Bun;if(!r?.Glob)return So(e,t);let n=[],i=new r.Glob(e);for await(let s of i.scan({cwd:t,dot:!0,onlyFiles:!1,followSymlinks:!1,absolute:!1}))n.push(s);return n}async function Mi(e,t,r,n,i){i?.throwIfAborted();let s;try{s=await yo(e)}catch{s=e}if(n.has(s))return;n.add(s);let a;try{a=await go(e,{withFileTypes:!0})}catch{return}for(let o of a){let c=J.join(e,o.name),l=J.relative(e,c).split(J.sep).join("/");if(Li(t,l))r.push(c);if(o.isDirectory())await Mi(c,t,r,n,i)}}async function So(e,t){let r=[];return await Mi(t,e.split(J.sep).join("/"),r,new Set),r}async function Hr(e){try{return await Si(e),!0}catch{return!1}}async function Ti(e,t=nt(),r){let n=[],i=[];for(let c of e){if(!c)continue;let l=c.trim();if(!l||l.startsWith("#"))continue;let{negate:d,value:u}=_i(l);if(!u)continue;let f=Ci(u),p=xi(f,t);if(d)i.push(p);else n.push(p)}let s=new Set;for(let c of n){r?.throwIfAborted();let l=J.parse(c),u=c.slice(l.root.length).split(J.sep).filter(Boolean),f=0;for(let h of u){if(Ai(h))break;f++}let p=f>0?J.join(l.root,...u.slice(0,f)):l.root;if(f===u.length){if(await Hr(p))s.add(p);continue}let w=u.slice(f).join("/")||"**",y;try{y=await Si(p)}catch{continue}if(!y.isDirectory())continue;let g=await Eo(w,p);for(let h of g){let b=J.resolve(p,h);if(await Hr(b))s.add(b)}if(/(^|\/)\*\*$/.test(w)&&await Hr(p))s.add(p)}let a=[];for(let c of[...s].sort()){let l=!1;for(let d of i)if(Li(d,c)){l=!0;break}if(!l)a.push(c)}let o=a.map((c)=>{let l=J.relative(t,c);return l===""?".":l.split(J.sep).join("/")});return{roots:a,names:o,workspace:t}}var nu=Wr.S_IXUSR|Wr.S_IXGRP|Wr.S_IXOTH;pe();oe();We();Et();ir();import{createReadStream as es,createWriteStream as Ec,mkdtempSync as Sc,rmSync as ts,statSync as sr}from"node:fs";import{pipeline as Cc}from"node:stream/promises";import{spawn as _c}from"node:child_process";import*as Ke from"node:path";import{tmpdir as xc}from"node:os";function Ac(){return{entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0}}function Lc(e){let t=Buffer.allocUnsafe(8+e.byteLength);return t.writeUInt32LE(407710288,0),t.writeUInt32LE(e.byteLength,4),Buffer.from(e).copy(t,8),t}function Ce(e){return Lc(Buffer.from(JSON.stringify(e),"utf8"))}var ar=new Uint8Array([81,42,77,24,0,0,0,0]);function an(e){return e.byteLength>=4&&e[0]===80&&e[1]===42&&e[2]===77&&e[3]===24}function ns(e){return an(e)||e.byteLength>=4&&e[0]===81&&e[1]===42&&e[2]===77&&e[3]===24}async function rs(e,t){async function*r(){yield*e}let n=[];for await(let i of ze(r(),t))n.push(Buffer.from(i));return Buffer.concat(n)}function Mc(e,t){let r=at(t.root,e.workspace);return{name:r.endsWith("/")?r:`${r}/`,mode:t.rootStat.mode&4095,uid:t.rootStat.uid,gid:t.rootStat.gid,size:0,mtime:Me(t.rootStat),type:"dir",linkname:"",uname:"",gname:"",devmajor:0,devminor:0}}function Tc(e){let t=Fe(e,{paxPrefix:Ke.basename(e.name)||"entry"});return[...t.preamble,t.header]}function is(e,t,r){if(t==="gzip")return;let n=r===void 0?Mt(e):r;if(!n)return;return Rc(e,n)}async function*Rc(e,t){let r=Mc(e,t),n=Sc(Ke.join(xc(),"fast-cache-frame-")),i=process.env.FAST_CACHE_FRAGMENT_SCRIPT||"",s=i?[i,"--write-fragment"]:["--write-fragment"],a=t.groups.map((M,P)=>({index:P,group:M,output:Ke.join(n,`${P}.zst`),sidecar:Ke.join(n,`${P}.json`),stderr:[],settledBytes:0,readBytes:0,removed:!1,started:!1})),o=Ac(),c=[],l=0,d=0,u=0,f=4194304,p=0,w=0,y=0,g=0,h=0,b=0,S=0,k=0,C=0,L=[];function x(){if(!he())return;let M=0;for(let P of a){if(P.removed)continue;try{M+=sr(P.output).size}catch{}}if(g++,M<=y)return;y=M;try{let P=process.memoryUsage();h=P.heapUsed,b=P.arrayBuffers,S=P.external,k=P.rss}catch{}}let U=Math.max(1,Math.min(a.length,parseInt(process.env.FAST_CACHE_FRAGMENT_CONCURRENCY??"0",10)||a.length)),K=0,H=0,W=0,O=!1;function z(){while(!O&&W<a.length&&K<U){let M=a[W++];if(M.started=!0,K++,K>H)H=K;let P=_c(process.execPath,[...s,M.output,e.workspace,...M.group],{env:{...process.env,FAST_CACHE_FRAGMENT_COMPRESSION:"zstd",FAST_CACHE_ZSTD_WORKERS:"0",FAST_CACHE_DEFERRED_HARDLINKS:M.sidecar},stdio:["ignore","ignore","pipe"]});M.child=P,P.stderr?.on("data",(V)=>M.stderr.push(V));let te=new Promise((V,I)=>{P.on("error",I),P.on("exit",(E)=>V(E??1))});M.exited=te,te.then((V)=>{if(K--,V!==0)O=!0;else{try{M.settledBytes=sr(M.output).size}catch{M.settledBytes=0}if(p+=M.settledBytes,L.push(M.settledBytes),d+=M.settledBytes,d>u)u=d;x()}z()}).catch(()=>{K--,O=!0,z()})}}z();try{yield Ce({t:"FCA",v:1});let P=await rs(Tc(r),"zstd-without-long");yield Ce({t:"f",k:"root",n:P.byteLength}),yield P;for(let E of a){z();let v=E.exited;if(!v)throw Error(`Save fragment ${E.index} was never started`);let _=await v;if(_!==0)throw Error(`Save fragment failed (${_}): ${Buffer.concat(E.stderr).toString("utf8").slice(-2e3)}`);let G=nn(E.sidecar);nr(o,G.stats),l+=(G.cpuUserMs??0)+(G.cpuSystemMs??0);for(let R of G.linkedPaths)c.push(R);d-=E.settledBytes,E.settledBytes=0;let A=sr(E.output).size;yield Ce({t:"f",k:"fragment",n:A}),x();let T=es(E.output),N=0;for await(let R of T){if(w+=R.byteLength,E.readBytes+=R.byteLength,R.byteLength>C)C=R.byteLength;if(N+=R.byteLength,N>=f)N=0,x();yield R}E.removed=!0,ts(E.output,{force:!0}),x()}if(c.length){let E=rn(e,c,o),v=Ke.join(n,"linked.zst");await Cc(ze(E,"zstd-without-long"),Ec(v)),yield Ce({t:"f",k:"links",n:sr(v).size}),yield*es(v)}let V=await rs([Pe],"zstd-without-long");yield Ce({t:"f",k:"tail",n:V.byteLength}),yield V,o.entries++,o.directories+=1,ne("archive.uncompressed",o.uncompressedBytes),e.onFileBytes?.(o.uncompressedBytes),yield Ce({t:"end"}),m("parallelFragments",t.groups.length),m("frameEstimatedBytes",t.estimatedBytes),m("frameConcurrencyLimit",U),m("frameConcurrencyMax",H),m("deferredHardlinks",o.hardlinks),m("framedArchive",!0),m("frameWorkerCpuMs",l),m("frameOrderWaitMaxBytes",u),m("frameSpoolWrittenBytes",p),m("frameSpoolReadBytes",w),m("frameSpoolMaxBytes",y),m("frameSpoolSamples",g),m("frameSpoolMaxHeapUsedBytes",h),m("frameSpoolMaxArrayBuffersBytes",b),m("frameSpoolMaxExternalBytes",S),m("frameSpoolMaxRssBytes",k),m("frameSpoolMaxReadChunkBytes",C),m("frameSpoolFragmentBytes",L),e.onStats?.(o)}finally{for(let M of a)if(M.child&&M.child.exitCode===null)M.child.kill("SIGKILL");ts(n,{recursive:!0,force:!0})}}oe();We();class or{buffer=Buffer.alloc(0);iterator;constructor(e,t){this.iterator=async function*(){if(e.byteLength>0)yield e;yield*t}()[Symbol.asyncIterator]()}async read(e){while(this.buffer.byteLength<e){let r=await this.iterator.next();if(r.done)throw Error(`Framed archive ended ${e-this.buffer.byteLength} bytes early`);this.buffer=Buffer.concat([this.buffer,Buffer.from(r.value)])}let t=this.buffer.subarray(0,e);return this.buffer=this.buffer.subarray(e),t}async*take(e){let t=e;while(t>0){if(this.buffer.byteLength===0){let n=await this.iterator.next();if(n.done)throw Error(`Framed archive ended ${t} bytes early`);this.buffer=Buffer.from(n.value)}let r=Math.min(t,this.buffer.byteLength);yield this.buffer.subarray(0,r),this.buffer=this.buffer.subarray(r),t-=r}}async readExact(e){let t=Buffer.allocUnsafe(e),r=0;while(r<e){if(this.buffer.byteLength===0){let i=await this.iterator.next();if(i.done)throw Error(`Framed archive ended ${e-r} bytes early`);this.buffer=Buffer.from(i.value)}let n=Math.min(e-r,this.buffer.byteLength);this.buffer.copy(t,r,0,n),this.buffer=this.buffer.subarray(n),r+=n}return t}async drain(){this.buffer=Buffer.alloc(0);while(!(await this.iterator.next()).done);}}async function on(e){let t=await e.read(8),r=t.readUInt32LE(0);if(r<407710288||r>407710303)throw Error(`Expected a skippable frame, got magic 0x${r.toString(16)}`);let n=t.readUInt32LE(4);if(n>16777216)throw Error(`Framed archive metadata is too large: ${n} bytes`);let i=await e.read(n);return JSON.parse(i.toString("utf8"))}async function Oc(e,t){let r=Ht("zstd");if(!r)throw Error("Frame is not zstd compressed");let n=(async()=>{for await(let i of r)ne("decompressed",i.byteLength),await t.write(i)})();n.catch((i)=>r.destroy(i));try{for await(let i of e)if(!r.write(i))await et(r);r.end(),await n}catch(i){throw r.destroy(i),await n.catch(()=>{return}),i}}async function ss(e,t,r){let n=new or(e,t);while(!0){let i=await on(n);if(i.t==="f"){if(typeof i.n!=="number"||i.n<0)throw Error("Framed archive has an invalid frame length");await Oc(n.take(i.n),r);continue}if(i.t==="FCA")continue;await n.drain();return}}import{Worker as Nc}from"node:worker_threads";var Fc=`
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
`;class cn{concurrency;workers=[];queue=[];nextId=1;closed=!1;constructor(e){this.concurrency=e;let t=Math.max(1,Math.floor(e));for(let r=0;r<t;r++){let n=new Nc(Fc,{eval:!0}),i={worker:n,busy:!1,dead:!1};n.on("message",(s)=>this.onMessage(i,s)),n.on("error",(s)=>this.failWorker(i,s)),n.on("exit",(s)=>{if(!this.closed)this.failWorker(i,Error(`frame decode worker exited ${s}`))}),this.workers.push(i)}}get available(){return this.workers.filter((e)=>!e.dead).length}decode(e,t=!1){if(this.closed)return Promise.reject(Error("frame decoder pool is closed"));return new Promise((r,n)=>{this.queue.push({id:this.nextId++,input:e,discard:t,resolve:r,reject:n}),this.dispatch()})}dispatch(){if(this.closed)return;for(let e of this.workers){if(e.dead||e.busy)continue;let t=this.queue.shift();if(!t)return;e.busy=!0,e.job=t;try{let r=t.input;if(!(r.byteOffset===0&&r.byteLength===r.buffer.byteLength&&!(r.buffer instanceof SharedArrayBuffer))){let i=new Uint8Array(r.byteLength);i.set(r),r=i}e.worker.postMessage({id:t.id,input:r,discard:t.discard},[r.buffer])}catch(r){e.busy=!1,e.job=void 0,t.reject(r)}}}onMessage(e,t){let r=e.job;if(e.busy=!1,e.job=void 0,!r||t.id!==r.id)return;if(t.error!==void 0)r.reject(Error(String(t.error)));else r.resolve({output:t.output??null,bytes:Number(t.bytes)||0});this.dispatch()}failWorker(e,t){if(e.dead)return;e.dead=!0,e.busy=!1;let r=e.job;if(e.job=void 0,r?.reject(t),this.available===0)while(this.queue.length)this.queue.shift().reject(t);else this.dispatch()}async close(){if(this.closed)return;this.closed=!0;let e=Error("frame decoder pool closed");while(this.queue.length)this.queue.shift().reject(e);await Promise.all(this.workers.map(async(t)=>{t.dead=!0,t.job?.reject(e),t.job=void 0,await t.worker.terminate()}))}}async function as(e,t,r,n,i={}){let s=i.discard===!0;if(!s&&!r)throw Error("feedFramedStreamParallel needs a sink unless discard=true");let a=new or(e,t),o=Math.max(1,n.concurrency+1),c=[],l=!1,d=!1,u,f,p,w=0,y=()=>{let k=f;f=void 0,k?.()},g=()=>{let k=p;p=void 0,k?.()},h=(async()=>{try{for(;;){if(l)return;let k=await on(a);if(k.t==="f"){if(typeof k.n!=="number"||k.n<0)throw Error("Framed archive has an invalid frame length");let C=await a.readExact(k.n);while(!l&&c.length>=o)await new Promise((U)=>{p=U});if(l)return;let L=w++,x=n.decode(C,s);x.catch(()=>{return}),c.push({index:L,promise:x}),y();continue}if(k.t==="FCA")continue;await a.drain();return}}catch(k){u=k}finally{d=!0,y()}})(),b=0,S=0;try{for(;;){if(c.length>0){let k=c.shift();if(c.length<o)g();let C=await k.promise;if(b++,S+=C.bytes,!s&&C.output)await r.write(C.output);continue}if(d){if(u)throw u;break}await new Promise((k)=>{f=k})}}finally{l=!0,g(),y(),await h.catch(()=>{return}),await Promise.allSettled(c.map((k)=>k.promise))}return{frames:b,decompressedBytes:S}}pe();import{createHash as Pc}from"node:crypto";import{accessSync as Bc,constants as Ic,statSync as Dc}from"node:fs";import*as os from"node:path";function Uc(e){let t=globalThis.Bun?.CryptoHasher;if(t)try{return new t("sha256").update(e).digest("hex")}catch{}return Pc("sha256").update(e).digest("hex")}function ot(e,t,r=!1,n=process.platform){let i=e.slice();if(t)i.push(t);if(n==="win32"&&!r)i.push("windows-only");return i.push(Yn),Uc(i.join("|"))}function zc(e){let t=process.env.PATH??"",r=process.platform==="win32"?";":":",n=process.platform==="win32"?(process.env.PATHEXT??".EXE;.CMD;.BAT;.COM").split(";"):[""];for(let i of t.split(r)){if(!i)continue;for(let s of n){let a=os.join(i,`${e}${s}`);try{if(!Dc(a).isFile())continue;if(process.platform!=="win32")Bc(a,Ic.X_OK);return a}catch{}}}return}function cr(){let e=(process.env.FAST_CACHE_COMPRESSION??"").trim().toLowerCase();if(e==="gzip")return"gzip";if(e==="zstd"||e==="zstd-without-long")return"zstd-without-long";let t=globalThis.Bun?.which;if(typeof t==="function")try{if(t("zstd"))return"zstd-without-long";return"gzip"}catch{}return zc("zstd")?"zstd-without-long":"gzip"}pe();ve();Ae();Ae();pe();ve();oe();oe();import*as lr from"node:https";import*as us from"node:tls";var Wc=[8,0,3,6,19,31,12,4,11,14,5,32,2,10,7,13,15,30,1,18,9,16,17],dn=Wc.map((e)=>`productionresultssa${e}.blob.core.windows.net`),cs=0,Hc=50,$c=120,Gc=3e3,Kc=3e4;function ds(){let e=process.env.FAST_CACHE_PRECONNECT_COUNT,t=e===void 0?cs:Number(e);if(!Number.isFinite(t))return dn.slice(0,cs);return dn.slice(0,Math.max(0,Math.min(dn.length,Math.floor(t))))}function fs(){let e=Number(process.env.FAST_CACHE_PRECONNECT_WAIT_MS);return Number.isFinite(e)&&e>=0?e:$c}var _e=!1,ln=0,ct=0,Ee,Be,dt,dr=[],Tt=0,ls=0;function Yc(){if(process.platform==="win32")return!0;if(process.env.FAST_CACHE_PRECONNECT==="0")return!0;for(let e of["HTTPS_PROXY","https_proxy","HTTP_PROXY","http_proxy","ALL_PROXY","all_proxy"])if(process.env[e])return!0;if(typeof Bun>"u"||typeof Bun.connect!=="function")return!0;return!1}function Vc(){let e=Number(process.env.FAST_CACHE_PRECONNECT_THRESHOLD_MS);return Number.isFinite(e)&&e>=0?e:Hc}function qc(e,t){let r=performance.now();return new Promise((n,i)=>{let s=!1,a=setTimeout(()=>{if(s)return;s=!0,i(Error("TCP probe timed out"))},3e3);a.unref?.();let o=Bun.connect;o({hostname:e,port:t,socket:{open(c){if(s)return;s=!0,clearTimeout(a);let l=performance.now()-r;try{if(typeof c.end==="function")c.end();else c.terminate?.()}catch{}n(l)},data(){},close(){},error(){}}}).catch((c)=>{if(s)return;s=!0,clearTimeout(a),i(c)})})}function Rt(e){if(e.timer)clearTimeout(e.timer),e.timer=void 0;try{e.socket.destroy()}catch{}}function un(){if(dt)clearTimeout(dt),dt=void 0;dr=[]}function Jc(e,t,r){let n=us.connect({host:e,port:443,servername:e,rejectUnauthorized:!0,ALPNProtocols:["http/1.1"]}),i={host:e,socket:n,ready:Promise.resolve()};i.ready=new Promise((s,a)=>{i.timer=setTimeout(()=>{if(i.readyMs!==void 0||i.error)return;i.error="preconnect timed out",Rt(i),a(Error(i.error))},Gc),i.timer.unref?.(),n.once("secureConnect",()=>{if(i.error)return;if(i.timer)clearTimeout(i.timer),i.timer=void 0;i.readyMs=performance.now()-r,s()}),n.once("error",(o)=>{if(i.error)return;if(i.timer)clearTimeout(i.timer),i.timer=void 0;i.error=String(o),a(o)})}),i.ready.catch(()=>{return}),n.on("error",()=>{return}),t.set(e,i),Tt++,m("uploadPreconnectLaunched",Tt)}function jc(e){let t=new Map,r=performance.now();ls=e.length,Tt=0,dr=e.slice(),m("uploadPreconnectPlanned",ls),m("uploadPreconnectLaunched",0);let n=Number(process.env.FAST_CACHE_PRECONNECT_BATCH),i=Number.isFinite(n)&&n>=1?Math.floor(n):4,s=Number(process.env.FAST_CACHE_PRECONNECT_STAGGER_MS),a=Number.isFinite(s)&&s>=0?Math.floor(s):10,o=()=>{dt=void 0;let c=dr.splice(0,i);for(let l of c)Jc(l,t,r);if(dr.length>0)dt=setTimeout(o,a),dt.unref?.()};return o(),t}function hs(){if(_e||Yc())return;if(!process.env.ACTIONS_CACHE_SERVICE_V2)return;if(ds().length===0)return;let e=process.env.ACTIONS_RESULTS_URL;if(!e)return;let t;try{t=new URL(e)}catch{return}if(t.protocol!=="https:"||t.port)return;_e=!0,ln=performance.now();let r=++ct,n=Vc(),i=!1,s=!1,a=()=>{if(i)return;i=!0;let d=ds();if(m("uploadPreconnectCandidateDelayMs",Math.round((performance.now()-ln)*10)/10),d.length===0){m("uploadPreconnectCandidates",0),m("uploadPreconnectPlanned",0),_e=!1;return}Ee=jc(d),m("uploadPreconnectCandidates",Ee.size)},o=!1,c=()=>{if(r!==ct||!_e||s)return;if(!o){o=!0,setTimeout(c,0).unref?.();return}a()},l=setTimeout(c,n);l.unref?.(),qc(t.hostname,443).then((d)=>{if(s=!0,clearTimeout(l),r!==ct||!_e)return;if(m("uploadPreconnectProbeMs",Math.round(d*10)/10),d>n)a();else{if(Ee){un();for(let u of Ee.values())Rt(u);Ee=void 0}_e=!1}},()=>{if(s=!0,clearTimeout(l),r!==ct)return;if(!Ee)_e=!1})}function ms(e){if(Be)Be.release();un();let t=Ee;if(Ee=void 0,ct++,!t){_e=!1;return}let r=e.toLowerCase(),n=t.get(r);m("uploadPreconnectHost",r),m("uploadPreconnectCandidates",Tt),m("uploadPreconnectLaunchedAtClaim",Tt),m("uploadPreconnectClaimed",n!==void 0),m("uploadPreconnectClaimMs",Math.round((performance.now()-ln)*10)/10),m("uploadPreconnectReadyMs",n?.readyMs===void 0?null:Math.round(n.readyMs*10)/10);for(let a of t.values())if(a!==n)Rt(a);if(_e=!1,!n)return;let i=!1,s={host:r,socket:n.socket,ready:n.ready,isReady:()=>n.readyMs!==void 0&&!n.error,isUsable:()=>!n.error&&!n.socket.destroyed,release:()=>{if(i)return;if(i=!0,Rt(n),Be===s)Be=void 0}};return Be=s,s}function ps(){if(ct++,_e=!1,un(),Ee){for(let e of Ee.values())Rt(e);Ee=void 0}if(Be)Be.release(),Be=void 0}class gs extends lr.Agent{socket;constructor(e){super({keepAlive:!1,maxSockets:1}),this.socket=e}createConnection(e,t){let r=this.socket;if(this.socket=void 0,r)return r;return super.createConnection(e,t)}}function ys(e,t,r,n,i){let s=new URL(e);if(s.protocol!=="https:")return Promise.reject(Error("preconnected upload requires https"));let a=Number(process.env.FAST_CACHE_SOCKET_TIMEOUT_MS),o=Number.isFinite(a)&&a>0?a:Kc,c=new gs(n.socket),l=Buffer.isBuffer(t)?t:Buffer.from(t.buffer,t.byteOffset,t.byteLength);return new Promise((d,u)=>{let f=!1,p=(g,h)=>{if(f)return;if(f=!0,i?.removeEventListener("abort",y),g)u(g);else d(h)},w=lr.request({protocol:"https:",hostname:s.hostname,port:s.port||443,path:`${s.pathname}${s.search}`,method:"PUT",agent:c,signal:i,headers:{...r,"Content-Length":String(l.byteLength)}},(g)=>{let h=[],b=0;g.on("data",(S)=>{if(b>=65536)return;let k=Buffer.from(S),C=Math.min(k.byteLength,65536-b);h.push(k.subarray(0,C)),b+=C}),g.on("error",(S)=>p(S)),g.on("aborted",()=>p(Error("upload response aborted"))),g.on("end",()=>{if(g.complete===!1){p(Error("upload response incomplete"));return}p(null,{status:g.statusCode??0,statusText:g.statusMessage??"",body:Buffer.concat(h).toString("utf8")})})});function y(){w.destroy(Error("upload aborted"))}if(i?.aborted)y();else i?.addEventListener("abort",y,{once:!0});w.setTimeout(o,()=>{w.destroy(Error("upload timed out"))}),w.on("error",(g)=>p(g)),w.end(l)}).finally(()=>{c.destroy(),n.release()})}function ut(e){return new Promise((t)=>setTimeout(t,e))}function ks(e){if(process.platform==="win32"||process.env.FAST_CACHE_PRECONNECT==="0")return;let t=globalThis.fetch;if(!t||typeof t.preconnect!=="function")return;try{let r=t.preconnect(e);if(r&&typeof r.catch==="function")r.catch(()=>{return})}catch{}}function lt(e){return e===429||e===502||e===503||e===504||e>=500}var ye={requests:0,retries:0,status429:0,status503:0};function fn(e,t){if(ye.requests++,e===429)ye.status429++;if(e===503)ye.status503++;if(t)ye.retries++}function vs(e,t){return`${e.endsWith("/")?e:`${e}/`}${t}`}async function ft(e,t,r={}){let n=r.attempts??Jn,i=r.delayMs??jn,s;for(let a=1;a<=n;a++){let o=new Headers(t.headers);if(o.set("User-Agent",Qe),r.token)o.set("Authorization",`Bearer ${r.token}`);for(let[c,l]of Object.entries(r.headers??{}))o.set(c,l);try{let c=await fetch(e,{...t,headers:o,signal:r.signal});fn(c.status,!c.ok&&a<n&&lt(c.status));let l=await c.text(),d;try{d=l?JSON.parse(l):{}}catch{d={}}if(c.ok)return{status:c.status,headers:c.headers,body:d,text:l};let u=d.message??d.msg??l??`Cache service responded with ${c.status}`;if(a<n&&lt(c.status)){re(`HTTP ${c.status} from ${e}; retrying in ${i} ms`),await ut(i),s=new Z(u,c.status);continue}throw new Z(u,c.status)}catch(c){if(c instanceof Z&&!lt(c.statusCode??0))throw c;if(s=c,a<n){re(`Request to ${e} failed: ${c.message}; retrying`),await ut(i);continue}throw c}}throw s instanceof Error?s:Error(String(s))}function Xc(e,t,r,n){return{async*[Symbol.asyncIterator](){let i=!1;try{while(!0){let s,a=new Promise((l,d)=>{s=setTimeout(()=>{r.abort(),d(Error(`Download made no progress for ${t} ms`))},t)}),o;try{o=await Promise.race([e.next(),a])}finally{if(s)clearTimeout(s)}if(o.done){i=!0;return}let c=o.value instanceof Uint8Array?o.value:new Uint8Array(o.value);if(c.byteLength===0)continue;n(c),yield c}}finally{if(!i){r.abort();try{await e.return?.()}catch{}}}}}}async function Ot(e,t,r,n={}){let i=t.headers.get("content-length"),s=i?parseInt(i,10):void 0,a=t.body;if(!a)throw new Z("Download response has no body",t.status);let o=a[Symbol.asyncIterator](),c=n.idleTimeoutMs??3e4,l=n.onChunk??(()=>{return}),d=0,u=new Uint8Array(0);while(u.byteLength<4){let p,w=new Promise((h,b)=>{p=setTimeout(()=>{r.abort(),b(Error(`Download made no progress for ${c} ms`))},c)}),y;try{y=await Promise.race([o.next(),w])}finally{if(p)clearTimeout(p)}if(y.done)break;let g=y.value instanceof Uint8Array?y.value:new Uint8Array(y.value);if(g.byteLength===0)continue;d+=g.byteLength,l(g),u=u.byteLength?Buffer.concat([u,g]):g}let f=Xc(o,c,r,(p)=>{d+=p.byteLength,l(p)});if(u.byteLength>0)ke("downloadFirstChunk");return{status:t.status,contentLength:s,first:u,rest:f,bytesRead:()=>d,url:e}}async function ur(e,t={}){let r=new AbortController,n=()=>r.abort();t.signal?.addEventListener("abort",n,{once:!0});let i=new Headers(t.headers);i.set("User-Agent",Qe);let s;ke("downloadRequestStart");try{s=await fetch(e,{method:"GET",headers:i,redirect:"follow",signal:r.signal})}catch(a){throw t.signal?.removeEventListener("abort",n),a}if(ke("downloadResponseHeaders"),!s.ok){let a=await s.text().catch(()=>"");throw t.signal?.removeEventListener("abort",n),new Z(a||`Download failed with ${s.status}`,s.status)}return Ot(e,s,r,{idleTimeoutMs:t.idleTimeoutMs,onChunk:(a)=>ne("download",a.byteLength)})}function Zc(e){let t=0;for(let r of e)t+=r.byteLength;return t}function Qc(e,t){let r=e.slice(),n=0;return new ReadableStream({pull(i){while(n<r.length){let s=r[n++];if(s.byteLength>0){i.enqueue(s);return}}if(t)t.settled=!0;i.close()},cancel(){if(t)t.settled=!0}})}function Es(e,t,r){if(t===0){if(r)r.settled=!0;return{body:new Uint8Array(0)}}return{body:Qc(e,r),duplex:"half"}}class Ss{blockSize;capacity;free=[];allocated=0;constructor(e,t){this.blockSize=e;this.capacity=t}acquire(){let e=this.free.pop();if(e)return e;if(this.allocated>=this.capacity)throw Error(`Upload buffer pool exhausted (${this.capacity} blocks of ${this.blockSize} bytes)`);return this.allocated++,Buffer.allocUnsafe(this.blockSize)}release(e){this.free.push(e)}stats(){return{capacity:this.capacity,allocated:this.allocated,free:this.free.length}}}class hn{blockSize;parts=[];used=0;pooled;mode;pool;copiedBytes=0;ownedBytes=0;compactedBytes=0;quarantined=0;constructor(e,t){this.blockSize=e;this.pool=new Ss(e,t+1)}get pending(){return this.used}append(e,t,r,n){if(this.used===0&&this.mode===void 0)this.mode=n?"owned":"pooled";let i=e.subarray(t,t+r);if(this.mode==="owned"){if(n)if(e.buffer.byteLength>r*2)i=Buffer.from(i),this.compactedBytes+=r;else this.ownedBytes+=r;else i=Buffer.from(i),this.copiedBytes+=r;this.parts.push(i)}else{let s=this.pooled;if(!s)s=this.pool.acquire(),this.pooled=s;s.set(i,this.used),this.copiedBytes+=r}this.used+=r}take(){if(this.used===0)return;if(this.pooled)this.parts.push(this.pooled.subarray(0,this.used));let e={parts:this.parts,size:this.used,pooled:this.pooled};return this.parts=[],this.used=0,this.pooled=void 0,e}release(e,t=!0){if(e.parts.length=0,e.pooled){if(t)this.pool.release(e.pooled);else this.quarantined++;e.pooled=void 0}}stats(){let e=this.pool.stats();return{uploadBufferPoolCapacity:e.capacity,uploadBufferPoolAllocated:e.allocated,uploadBufferPoolQuarantined:this.quarantined,uploadSinkCopiedBytes:this.copiedBytes,uploadSinkOwnedBytes:this.ownedBytes,uploadSinkCompactedBytes:this.compactedBytes}}}function ed(e){let t=e.status===429||e.status===502||e.status===503||e.status===504||e.status>=500;if(fn(e.status,t),e.status<200||e.status>=300)throw new Z(e.body||`Upload failed with ${e.status}`,e.status)}function td(e,t,r){if(e.isReady())return Promise.resolve(e.isUsable());if(!e.isUsable()||t<=0||r?.aborted)return Promise.resolve(!1);return new Promise((n)=>{let i=!1,s=(c)=>{if(i)return;i=!0,clearTimeout(o),r?.removeEventListener("abort",a),n(c)},a=()=>s(!1),o=setTimeout(()=>s(!1),t);o.unref?.(),r?.addEventListener("abort",a,{once:!0}),e.ready.then(()=>s(e.isUsable()),()=>s(!1))})}async function ws(e,t,r,n,i){let s=()=>{ne("upload",t.byteLength),n.onUploaded?.(t.byteLength)};if(!i.isUsable()){m("uploadPreconnectUsed","unusable"),i.release(),await Ye(e,t,r,n);return}if(n.signal?.aborted){i.release(),await Ye(e,t,r,n);return}let a=i.isReady(),o=performance.now(),c=await td(i,fs(),n.signal);if(m("uploadPreconnectWaitMs",Math.round((performance.now()-o)*10)/10),!c){m("uploadPreconnectUsed","timeout"),i.release(),await Ye(e,t,r,n);return}try{let l=await ys(e,t,r,i,n.signal);ed(l),m("uploadPreconnectUsed",a?"ready":"waited"),s();return}catch(l){if(m("uploadPreconnectUsed","failed"),i.release(),n.signal?.aborted)throw l}await Ye(e,t,r,n)}async function Ye(e,t,r,n,i){let s=Array.isArray(t)?t:void 0,a=s?Zc(s):t.byteLength,o=4,c;for(let l=1;l<=4;l++){let d=s&&a>0?{settled:!1}:void 0;try{let u={method:"PUT",headers:{...r,"Content-Length":String(a)},signal:n.signal};if(s){let w=Es(s,a,d);if(u.body=w.body,w.duplex)u.duplex=w.duplex}else u.body=t;let f;try{f=await fetch(e,u)}finally{if(d&&!d.settled&&i)i.settled=!1}if(fn(f.status,!f.ok&&l<4&&lt(f.status)),f.ok){ne("upload",a),n.onUploaded?.(a),await f.arrayBuffer().catch(()=>{return});return}let p=await f.text().catch(()=>"");if(l<4&&lt(f.status)){await ut(250*l),c=new Z(p||`Upload failed with ${f.status}`,f.status);continue}throw new Z(p||`Upload failed with ${f.status}`,f.status)}catch(u){if(c=u,n.signal?.aborted)throw u;if(l<4){await ut(250*l);continue}throw u}}throw c instanceof Error?c:Error(String(c))}function rd(e){return Buffer.from(e.toString(16).padStart(16,"0"),"ascii").toString("base64")}function bs(e,t){let r=new URL(e);for(let[n,i]of Object.entries(t))r.searchParams.set(n,i);return r.toString()}class mn{url;blockSize;concurrency;signal;startedAt;builder;index=0;ids=[];inflight=new Set;startedBlocks=!1;totalSize=0;uploadRequestMs=0;firstUploadAt;failure;preconnected;constructor(e,t={}){this.url=e,this.blockSize=Math.max(4194304,t.blockSize??33554432),this.concurrency=Math.max(1,t.concurrency??6),this.signal=t.signal,this.startedAt=t.startedAt,this.builder=new hn(this.blockSize,this.concurrency);try{let r=new URL(e);if(r.protocol==="https:")this.preconnected=ms(r.hostname)}catch{}if(!this.preconnected)ks(this.url)}async write(e,t={}){this.totalSize+=e.byteLength;let r=t.owned===!0,n=0;while(n<e.byteLength){let i=Math.min(e.byteLength-n,this.blockSize-this.builder.pending);if(this.builder.append(e,n,i,r),n+=i,this.builder.pending===this.blockSize)await this.flushBlock()}}async flushBlock(){let e=this.builder.take();if(!e)return;let t=this.index++,r=t===0?this.preconnected:void 0;if(r)this.preconnected=void 0;else if(this.preconnected)this.preconnected.release(),this.preconnected=void 0;this.startedBlocks=!0;let n=rd(t);this.ids.push(n);let i=bs(this.url,{comp:"block",blockid:n});if(this.firstUploadAt===void 0)this.firstUploadAt=performance.now();let s=performance.now(),a={settled:!0},o={"x-ms-blob-type":"BlockBlob","x-ms-version":"2023-11-03","Content-Type":"application/octet-stream"},l=process.env.FAST_CACHE_UPLOAD_CONTIGUOUS==="1"||r?Buffer.concat(e.parts):e.parts,d;if(d=(r?ws(i,l,o,{signal:this.signal},r):Ye(i,l,o,{signal:this.signal},a)).then(()=>{this.builder.release(e,a.settled)},(u)=>{throw this.builder.release(e,!1),this.failure??=u,u}).finally(()=>{this.uploadRequestMs+=performance.now()-s,this.inflight.delete(d)}),d.catch(()=>{return}),this.inflight.add(d),this.inflight.size>=this.concurrency)await Promise.race(this.inflight)}async finish(){if(!this.startedBlocks){let e=this.builder.take(),t=e?.parts??[];if(this.firstUploadAt===void 0)this.firstUploadAt=performance.now();let r=performance.now(),n=Buffer.concat(t),i=this.preconnected;this.preconnected=void 0;let s={"x-ms-blob-type":"BlockBlob","x-ms-version":"2023-11-03","Content-Type":"application/octet-stream"};try{if(i)await ws(this.url,n,s,{signal:this.signal},i);else await Ye(this.url,n,s,{signal:this.signal})}finally{if(i?.release(),e)this.builder.release(e,!0)}this.uploadRequestMs+=performance.now()-r}else{await this.flushBlock();while(this.inflight.size>0){let n=(await Promise.allSettled([...this.inflight])).find((i)=>i.status==="rejected");if(n)throw n.reason}if(this.failure!==void 0)throw this.failure;let e='<?xml version="1.0" encoding="utf-8"?><BlockList>'+this.ids.map((r)=>`<Latest>${r}</Latest>`).join("")+"</BlockList>",t=bs(this.url,{comp:"blocklist"});await Ye(t,Buffer.from(e,"utf8"),{"x-ms-version":"2023-11-03","Content-Type":"application/xml"},{signal:this.signal})}if(this.preconnected)this.preconnected.release(),this.preconnected=void 0;m("uploadRequestMs",this.uploadRequestMs),m("uploadBytes",this.totalSize),m("httpRequests",ye.requests),m("httpRetries",ye.retries),m("http429",ye.status429),m("http503",ye.status503);for(let[e,t]of Object.entries(this.builder.stats()))m(e,t);if(this.startedAt!==void 0&&this.firstUploadAt!==void 0)m("firstUploadMs",this.firstUploadAt-this.startedAt);return{size:this.totalSize}}}class pn{url;chunkSize;concurrency;token;signal;builder;offset=0;inflight=new Set;totalSize=0;uploadRequestMs=0;failure;constructor(e,t={}){this.url=e,this.chunkSize=Math.max(1,t.uploadChunkSize??t.blockSize??33554432),this.concurrency=Math.max(1,t.concurrency??4),this.token=t.token,this.signal=t.signal,this.builder=new hn(this.chunkSize,this.concurrency),ks(this.url)}async write(e,t={}){this.totalSize+=e.byteLength;let r=t.owned===!0,n=0;while(n<e.byteLength){let i=Math.min(e.byteLength-n,this.chunkSize-this.builder.pending);if(this.builder.append(e,n,i,r),n+=i,this.builder.pending===this.chunkSize)await this.flush()}}async flush(){let e=this.builder.take();if(!e)return;let t=e.size,r=this.offset,n=r+t-1;this.offset+=t;let i={"Content-Type":"application/octet-stream","Content-Range":`bytes ${r}-${n}/*`,"Content-Length":String(t)};if(this.token)i.Authorization=`Bearer ${this.token}`;let s={settled:!0},a;if(a=(async()=>{let o=performance.now(),c;for(let l=1;l<=3;l++){let d={settled:!1},u=Es(e.parts,t,d),f={method:"PATCH",headers:{...i,"User-Agent":Qe},body:u.body,signal:this.signal};if(u.duplex)f.duplex=u.duplex;let p;try{p=await fetch(this.url,f)}catch(y){if(!d.settled)s.settled=!1;if(c=y,this.signal?.aborted)throw y;if(l===3)throw y;await ut(250*l);continue}if(!d.settled)s.settled=!1;if(p.ok){ne("upload",t),await p.arrayBuffer().catch(()=>{return}),this.uploadRequestMs+=performance.now()-o;return}let w=await p.text().catch(()=>"");if(c=new Z(w||`Cache service responded with ${p.status} during upload chunk`,p.status),this.signal?.aborted)throw c;if(!lt(p.status)||l===3)throw c;await ut(250*l)}throw c instanceof Error?c:Error(String(c))})().then(()=>{this.builder.release(e,s.settled)},(o)=>{throw this.builder.release(e,!1),this.failure??=o,o}).finally(()=>{this.inflight.delete(a)}),a.catch(()=>{return}),this.inflight.add(a),this.inflight.size>=this.concurrency)await Promise.race(this.inflight)}async finish(){await this.flush();while(this.inflight.size>0){let t=(await Promise.allSettled([...this.inflight])).find((r)=>r.status==="rejected");if(t)throw t.reason}if(this.failure!==void 0)throw this.failure;m("uploadRequestMs",this.uploadRequestMs),m("uploadBytes",this.totalSize),m("httpRequests",ye.requests),m("httpRetries",ye.retries),m("http429",ye.status429),m("http503",ye.status503);for(let[e,t]of Object.entries(this.builder.stats()))m(e,t);return{size:this.totalSize}}}function fr(e){let t=Dt();if(!t)throw Error("Cache Service Url not found, unable to restore cache.");return vs(t,`_apis/artifactcache/${e}`)}var gn="application/json;api-version=6.0-preview.1",Cs={version:"v1",async getCacheEntry(e,t,r,n,i){let s=[e,...t],a=ot(r,n,i),o=`cache?keys=${encodeURIComponent(s.join(","))}&version=${a}`,c=await ft(fr(o),{method:"GET"},{token:Oe(),headers:{Accept:gn},attempts:2});if(c.status===204)return null;let l=c.body.archiveLocation;if(!l){let d=`Cache service responded with ${c.status}`;if(c.status===403&&c.text.includes("cache read denied:"))throw new Z(c.text,c.status);throw Error(d)}return mt(l),{cacheKey:c.body.cacheKey??"",archiveLocation:l,version:a}}};async function _s(e,t,r,n,i){let s=ot(t,r,n),a={key:e,version:s};if(i!==void 0)a.cacheSize=i;let o;try{o=await ft(fr("caches"),{method:"POST",headers:{"Content-Type":"application/json",Accept:gn},body:JSON.stringify(a)},{token:Oe(),attempts:2})}catch(c){if(c instanceof Z&&c.message.includes(Zn))throw new Ne(`Unable to reserve cache with key ${e}. More details: ${c.message}`);if(c instanceof Z&&c.statusCode===400)throw new ue(c.message);if(c instanceof Z&&c.statusCode!==void 0)throw new ue(`Unable to reserve cache with key ${e}, another job may be creating this cache.`);throw c}if(!o.body.cacheId)throw new ue(`Unable to reserve cache with key ${e}, another job may be creating this cache. More details: ${o.body.message??""}`);return{cacheId:o.body.cacheId,version:s}}async function xs(e,t){let r=await ft(fr(`caches/${e}`),{method:"POST",headers:{"Content-Type":"application/json",Accept:gn},body:JSON.stringify({size:t})},{token:Oe(),attempts:2});if(r.status<200||r.status>=300)throw Error(`Cache service responded with ${r.status} during commit cache.`)}function As(e){return fr(`caches/${e}`)}pe();ve();Ae();function nd(e){let t=Dt();if(!t)throw Error("Cache Service Url not found, unable to restore cache.");return new URL(`/twirp/${qn}/${e}`,t).href}async function yn(e,t){return(await ft(nd(e),{method:"POST",headers:{"Content-Type":"application/json",Accept:"application/json"},body:JSON.stringify(t)},{token:Oe(),attempts:5,delayMs:3e3})).body}var Ls={version:"v2",async getCacheEntry(e,t,r,n,i){let s=ot(r,n,i),a={key:e,version:s};if(t.length>0)a.restore_keys=t;let o;try{o=await yn("GetCacheEntryDownloadURL",a)}catch(c){if(c instanceof Z&&c.statusCode===403&&c.message.includes("cache read denied:"))throw c;throw c}if(!o.ok)return re(`Cache not found for version ${s} of keys: ${[e,...t].join(", ")}`),null;if(!o.signed_download_url)throw Error("Cache not found.");return mt(o.signed_download_url),{cacheKey:o.matched_key||e,archiveLocation:o.signed_download_url,version:s}}};async function Ms(e,t,r,n){let i=ot(t,r,n),s;try{s=await yn("CreateCacheEntry",{key:e,version:i})}catch(a){let o=a.message??"";if(o.includes("cache write denied:"))throw new Ne(`Unable to reserve cache with key ${e}. More details: ${o}`);if(a instanceof Z)throw new ue(`Unable to reserve cache with key ${e}, another job may be creating this cache.`);throw new ue(`Unable to reserve cache with key ${e}.`)}if(!s.ok){let a=s.message??"";if(a.startsWith("cache write denied:"))throw new Ne(`Unable to reserve cache with key ${e}. More details: ${a}`);if(a)de(`Cache reservation failed: ${a}`);throw new ue(`Unable to reserve cache with key ${e}, another job may be creating this cache.`)}if(!s.signed_upload_url)throw new ue(`Unable to reserve cache with key ${e}.`);return mt(s.signed_upload_url),{uploadUrl:s.signed_upload_url,version:i}}async function Ts(e,t,r){let n=await yn("FinalizeCacheEntryUpload",{key:e,version:t,size_bytes:String(r)});if(!n.ok){if(n.message)throw new yt(n.message);throw Error(`Unable to finalize cache with key ${e}, another job may be finalizing this cache.`)}let i=parseInt(n.entry_id??"0",10);return Number.isFinite(i)?i:0}pe();ve();oe();var Nt=1048576,id=256*Nt,Ns=32;function Rs(e){let t=e?/^bytes\s+(\d+)-(\d+)\/(\d+)$/.exec(e.trim()):null;if(!t)throw Error("Range response has a missing or malformed Content-Range header");let r=Number(t[1]),n=Number(t[2]),i=Number(t[3]);if(!Number.isSafeInteger(r)||!Number.isSafeInteger(n)||!Number.isSafeInteger(i))throw Error("Range response has a non-numeric Content-Range header");if(n<r||i<=n)throw Error(`Range response has an invalid Content-Range ${r}-${n}/${i}`);return{start:r,end:n,total:i}}function sd(e,t,r,n){if(n>50)return Math.min(t,e+1);if(r>100&&r>n*2)return Math.max(2,e-1);return e}function ad(e){let t=Number(process.env.FAST_CACHE_RANGE_BLOCK_BYTES);if(Number.isInteger(t)&&t>=65536&&t<=128*Nt)return t;return e>=8?8*Nt:4*Nt}function od(e){if(e===void 0)return 1;let t=Number(e);return Number.isInteger(t)&&t>=1&&t<=Ns?t:1}function Fs(e=process.env,t=process.platform,r=typeof Bun<"u"){if(!r)return 1;let n=e.FAST_CACHE_DOWNLOAD_CONCURRENCY;if(n!==void 0)return od(n);if(Ut(e,t))return 16;if(Wn(e,t))return 8;if(Hn(e,t))return 8;return 1}function Ps(e){try{let t=new URL(e);return t.protocol==="https:"&&t.hostname.endsWith(".blob.core.windows.net")}catch{return!1}}function Os(e,t,r,n,i,s){let a={Range:`bytes=${t}-${r}`,"Accept-Encoding":"identity","User-Agent":Qe};if(n)a["If-Match"]=n;let o=setTimeout(()=>i.abort(),s);return fetch(e,{method:"GET",headers:a,redirect:"follow",signal:i.signal}).finally(()=>clearTimeout(o))}async function Bs(e,t={}){let r=t.idleTimeoutMs??3e4,n=Math.min(Ns,Math.max(1,Math.floor(t.concurrency??1))),i=Math.max(1,Math.floor(t.blockBytes??ad(n))),s=(()=>{let I=Number(process.env.FAST_CACHE_RANGE_WINDOW_BYTES);if(Number.isInteger(I)&&I>=i&&I<=1024*Nt)return I;return Math.min(id,Math.max(i,n*i))})(),a=new AbortController,o=()=>a.abort();t.signal?.throwIfAborted(),t.signal?.addEventListener("abort",o,{once:!0});let c=0,l=(I)=>{c+=I.byteLength,ne("download",I.byteLength)},d=async()=>(t.signal?.removeEventListener("abort",o),a.abort(),ur(e,{idleTimeoutMs:r,signal:t.signal}));ke("downloadRequestStart");let u=await Os(e,0,i-1,void 0,a,r);if(ke("downloadResponseHeaders"),u.status===200)return Ot(e,u,a,{idleTimeoutMs:r,onChunk:l});if(u.status!==206)return d();let f;try{f=Rs(u.headers.get("content-range"))}catch(I){throw a.abort(),t.signal?.removeEventListener("abort",o),I}let p=f.total,w=Math.min(i,p)-1;if(f.start!==0||f.end!==w)throw a.abort(),t.signal?.removeEventListener("abort",o),Error(`Range response ${f.start}-${f.end} does not match 0-${w}/${p}`);let y=u.headers.get("content-length");if(y!==null&&Number(y)!==f.end-f.start+1)throw a.abort(),t.signal?.removeEventListener("abort",o),Error("Range response Content-Length does not match Content-Range");let g=u.headers.get("etag");if(!g||g.startsWith("W/"))return d();let h=Math.ceil(p/i),b=w+1,S=(()=>{let I=p-b;if(I<=0||h>=n)return i;let E=Math.ceil(I/n),v=65536;return Math.max(v,Math.min(i,Math.ceil(E/v)*v))})(),k=b>=p?0:Math.ceil((p-b)/S),C=Math.max(1,Math.min(n,k||1,Math.floor(s/S)||1)),L=new Map,x=1,U,K=!1,H=(I)=>{if(U!==void 0||K)return;let E=I===1?b:b+(I-1)*S,v=Math.min(E+S,p)-1,_=v-E+1,G=(async()=>{let A=await Os(e,E,v,g,a,r);if(A.status===412)throw Error("ETag changed while downloading; range request rejected");if(A.status===200)throw Error("Server ignored the Range header on a subsequent request");if(A.status!==206)throw new Z(`Range request failed with ${A.status}`,A.status);let B=Rs(A.headers.get("content-range"));if(B.start!==E||B.end!==v)throw Error(`Range response ${B.start}-${B.end} does not match requested ${E}-${v}`);if(B.total!==p)throw Error(`Range response total ${B.total} does not match ${p}`);if(A.headers.get("etag")!==g)throw Error("ETag changed while downloading");let T=A.headers.get("content-length");if(T!==null&&Number(T)!==_)throw Error("Range response Content-Length does not match Content-Range");let N=await Ot(e,A,a,{idleTimeoutMs:r}),R=new Uint8Array(_),q=0,ie=(fe)=>{if(q+fe.byteLength>_)throw Error(`Range ${I} exceeded the expected ${_} bytes`);R.set(fe,q),q+=fe.byteLength};if(N.first.byteLength>0)ie(N.first);for await(let fe of N.rest)ie(fe);if(q!==_)throw Error(`Range ${I} ended after ${q} of ${_} bytes`);if(I===k)ke("downloadNetworkLastByte");return R})();G.catch((A)=>{if(U===void 0)U=A;a.abort()}),L.set(I,G)},W=(I)=>{while(U===void 0&&!K&&x<=k&&L.size<I)H(x++)},O;try{O=await Ot(e,u,a,{idleTimeoutMs:r,onChunk:l})}catch(I){throw a.abort(),t.signal?.removeEventListener("abort",o),U??I}let z=f.end-f.start+1;if(O.first.byteLength>z)throw a.abort(),t.signal?.removeEventListener("abort",o),Error(`Initial range exceeded the expected ${z} bytes`);let M=process.env.FAST_CACHE_ADAPTIVE_DOWNLOAD!=="0",P=C;W(P-1);let te=async function*(I,E,v){let _=0;for await(let G of I){if(_+=G.byteLength,_>E)throw Error(`${v} exceeded the expected ${E} bytes`);yield G}if(_!==E)throw Error(`${v} ended after ${_} of ${E} bytes`)},V={[Symbol.asyncIterator](){return async function*(){try{try{yield*te(O.rest,z-O.first.byteLength,"Initial range")}catch(E){throw U??E}W(P);let I=performance.now();for(let E=1;E<=k;E++){let v=L.get(E);if(!v)throw U??Error("Range request was not started");let _=performance.now(),G;try{G=await v}catch(T){throw U??T}let A=performance.now()-_,B=_-I;if(M)P=sd(P,C,B,A);L.delete(E),W(P),l(G),I=performance.now(),yield G}}finally{if(m("downloadWindowFinal",P),K=!0,t.signal?.removeEventListener("abort",o),L.size)a.abort(),await Promise.allSettled(L.values()),L.clear()}}()}};return{status:206,contentLength:p,first:O.first,rest:V,bytesRead:()=>c,url:e,concurrency:C}}import{spawn as dd}from"node:child_process";import{lstatSync as ld,statSync as ud}from"node:fs";import*as hr from"node:path";var Is=`#!/usr/bin/env python3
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
`;var fd=8,hd=4096,md=117440512,pd=750,gd={PATH:"/usr/sbin:/usr/bin:/sbin:/bin",LC_ALL:"C"},yd=(e,t,r)=>dd(e,t,r);function wd(e){let t=e.trim();if(!/^\d+$/.test(t))return 0;let r=Number(t);return Number.isSafeInteger(r)&&r<=md?r:0}function Ds(e,t={}){let r=t.env??process.env;if(r.FAST_CACHE_INODE_PREFETCH==="0"||r.GITHUB_ACTIONS!=="true"||r.RUNNER_ENVIRONMENT!=="github-hosted"||(t.platform??process.platform)!=="linux"||(t.arch??process.arch)!=="x64"||!(t.bun??typeof Bun<"u"))return;let n=new Set;for(let b of e){if(n.size>=fd)break;n.add(hr.resolve(b))}if(n.size===0)return;let i,s,a,o,c,l="",d=0,u=!1,f=!1,p=t.rootDev,w=(b,S=!1)=>{if(f)return;if(f=!0,c!==void 0)clearTimeout(c);if(S){try{i?.kill("SIGTERM")}catch{}try{i?.unref?.()}catch{}i?.stdin?.destroy(),i?.stdout?.destroy()}a?.(b)},y=()=>{if(i)return;let b;try{b=(t.spawn??yd)("/usr/bin/sudo",["-n","--","/usr/bin/python3","-I","-S","-c",Is],{cwd:"/",env:gd,shell:!1,stdio:["pipe","pipe","ignore"]})}catch{f=!0,s=Promise.resolve(0);return}i=b,s=new Promise((S)=>{a=S}),b.on("error",()=>w(0)),b.on("close",(S)=>w(S===0?wd(l):0)),b.stdin?.on("error",()=>w(0,!0)),b.stdin?.on("drain",()=>{u=!1}),b.stdout?.on("error",()=>w(0,!0)),b.stdout?.on("data",(S)=>{if(l.length<32)l+=String(S)})};return{created:(b)=>{if(o||f||u||d>=hd)return;let S=b;if(!n.has(S)&&!n.has(hr.dirname(S)))return;let k;try{k=ld(S),p??=ud("/").dev}catch{return}if(k.isSymbolicLink()||!k.isDirectory())return;if(k.dev!==p||!Number.isSafeInteger(k.ino)||k.ino<=0)return;if(y(),!i?.stdin)return;try{u=!i.stdin.write(`${k.ino}
`),d++}catch{w(0,!0)}},stop:()=>{if(o)return o;if(!i||!s)return o=Promise.resolve(0);try{i.stdin?.end()}catch{w(0,!0)}if(!f)c=setTimeout(()=>w(0,!0),t.timeoutMs??pd);return o=s}}}function kn(e){e.release?.()}function bd(e){if(!e||e.length===0)throw new le("Path Validation Error: At least one directory or file path is required")}function kd(e){if(e.length>512)throw new le(`Key Validation Error: ${e} cannot be larger than 512 characters.`);if(!/^[^,]*$/.test(e))throw new le(`Key Validation Error: ${e} cannot contain commas.`)}function Us(e,t){let r=mr.resolve(t),n=e.filter((i)=>!/[*?[]/.test(i));return Gr(n,r).filter((i)=>i!==r&&i!==mr.parse(i).root)}function vd(e=process.env){let t=e.FAST_CACHE_PARALLEL_DECOMPRESS;if(!t)return 0;let r=Number(t);if(!Number.isFinite(r)||r<1)return 0;return Math.min(32,Math.floor(r))}function Ed(e,t,r=process.env,n=process.platform){if(n!=="linux")return[];let i=r.FAST_CACHE_NOATIME;if(!(i==="1"||i===void 0&&Ut(r,n)))return[];return Us(e,t)}var Sd=16777216,Cd=67108864,_d=100;function xd(e){return e.bun&&e.platform==="linux"&&e.arch==="x64"&&e.concurrency===8&&e.contentLength!==void 0&&e.contentLength>=Sd&&e.contentLength<=Cd&&e.format==="zstd"&&e.framed&&e.connectMs<=_d}function Ad(e,t){let r={connectStart:t,waitMs:0,lastByteAt:performance.now()};return{rest:{[Symbol.asyncIterator](){let i=e[Symbol.asyncIterator]();return{async next(){let s=performance.now();try{let a=await i.next();if(a.done)r.eofAt=performance.now(),be("downloadEof");else r.lastByteAt=performance.now();return a}finally{r.waitMs+=performance.now()-s}},async return(s){if(i.return)return i.return(s);return{value:void 0,done:!0}},async throw(s){if(i.throw)return i.throw(s);throw s}}}},timing:r}}function Ld(e){let t=ar.byteLength,r=e.contentLength===void 0?void 0:e.contentLength-t;if(e.first.byteLength>=t)return{...e,first:e.first.subarray(t),contentLength:r};let n=t-e.first.byteLength,i={[Symbol.asyncIterator](){return async function*(){for await(let s of e.rest){if(n>0){if(s.byteLength<=n){n-=s.byteLength,kn(s);continue}let a=s.release,o=s.subarray(n);if(a)o.release=a;n=0,yield o;continue}yield s}}()}};return{...e,first:new Uint8Array(0),rest:i,contentLength:r}}function wn(e){if(m("bodyWaitMs",e.waitMs),e.lastByteAt!==void 0)m("bodyLastMs",e.lastByteAt-e.connectStart);if(e.eofAt!==void 0)m("finishAfterBodyMs",performance.now()-e.eofAt)}async function Md(e,t){let r=performance.now(),n=0,i=e.first.byteLength;if(e.first.byteLength>0){let o=performance.now();await t.write(e.first),n+=performance.now()-o,kn(e.first)}for await(let o of e.rest){i+=o.byteLength;let c=performance.now();await t.write(o),n+=performance.now()-c,kn(o)}if(e.contentLength!==void 0&&i!==e.contentLength)throw Error(`Incomplete download. Expected ${e.contentLength} bytes, got ${i}`);let a=performance.now()-r;return ne("decompressed",i),{downloadMs:a,extractMs:n}}async function Td(e,t,r,n,i=!1){let s=Ht(t,i);if(!s)return{...await Md(e,r),decompressMs:0};let a=performance.now(),o=0,c=0,l=0,d=e.first.byteLength,u=(async()=>{for await(let p of s){l+=p.byteLength,ne("decompressed",p.byteLength);let w=performance.now();await r.write(p),c+=performance.now()-w}})();u.catch((p)=>s.destroy(p));try{let p=e.first;if(p.byteLength>0){let w=performance.now(),y=p.release;if(!(y?s.write(p,y):s.write(p)))await et(s);o+=performance.now()-w}for await(let w of e.rest){n?.throwIfAborted(),d+=w.byteLength;let y=performance.now(),g=w.release;if(!(g?s.write(w,g):s.write(w)))await et(s);o+=performance.now()-y}if(s.end(),await u,e.contentLength!==void 0&&d!==e.contentLength)throw Error(`Incomplete download. Expected ${e.contentLength} bytes, got ${d}`)}catch(p){throw s.destroy(p),await u.catch(()=>{return}),p}let f=performance.now()-a;return m("decompressedBytes",l),{downloadMs:f,extractMs:c,decompressMs:o}}function bn(e){let t=e;if(t.name==="HttpError"&&typeof t.statusCode==="number"&&t.statusCode>=500)pt(`Failed to restore: ${t.message}`);else de(`Failed to restore: ${t.message??String(e)}`)}async function zs(e,t,r=[],n={},i=!1){be("restoreCacheStart"),bd(e);let s=Ze();if(!Gn(s)){Q(`Cache restore skipped: the effective cache-mode '${s}' does not permit reads.`),re(`Skipped restore for paths [${e.join(", ")}] with primary key '${t}'.`);return}let a=[t,...r];if(a.length>10)throw new le("Key Validation Error: Keys are limited to a maximum of 10.");for(let b of a)kd(b);let o=Xe();re(`Cache service version: ${o}`);let c=cr(),l=o==="v2"?Ls:Cs,d;be("lookupStart"),se("restore.lookup");try{d=await l.getCacheEntry(t,r,e,c,i)}catch(b){let S=b.message??"";if(S.includes(Xn)){bn(new _r(S));return}bn(b);return}finally{ee("restore.lookup"),be("lookupEnd")}if(!d){re(`Cache not found for version of keys: ${a.join(", ")}`);return}if(o==="v2")if(d.cacheKey!==t)Q(`Cache hit for restore-key: ${d.cacheKey}`);else Q(`Cache hit for: ${d.cacheKey}`);if(n.lookupOnly)return Q("Lookup only - skipping download"),d.cacheKey;let u=nt(),f=Gr(e,u),p=Ed(e,u),w=16777216,y,g=new zr({destination:u,allowedRoots:f,noatimeRoots:p,onDirectoryCreated:(b)=>y?.created(b),onFirstFileStart:()=>ke("firstFileStart"),onFirstFileOpen:()=>ke("firstFileOpen"),concurrency:parseInt(process.env.FAST_CACHE_EXTRACT_CONCURRENCY??"64",10),maxBufferedBytes:parseInt(process.env.FAST_CACHE_MAX_BUFFERED_BYTES??String(134217728),10),onWarning:(b)=>re(b)}),h;try{let b=performance.now();be("connectStart"),se("restore.connect");let S=parseInt(process.env.FAST_CACHE_SOCKET_TIMEOUT_MS??"30000",10),k=Fs();h=k>1&&Ps(d.archiveLocation)?await Bs(d.archiveLocation,{concurrency:k,idleTimeoutMs:S}):await ur(d.archiveLocation,{idleTimeoutMs:S}),ee("restore.connect"),be("connectEnd");let L=performance.now()-b;m("downloadMode",h.concurrency!==void 0?"ranges":"single"),m("downloadConcurrency",h.concurrency??1);let x=he()?Ad(h.rest,b):void 0,U=x?{...h,rest:x.rest}:h;if(m("downloadBytes",h.contentLength??0),h.contentLength!==void 0)Q(`Cache Size: ~${Math.round(h.contentLength/1048576)} MB (${h.contentLength} B)`);if(h.first.byteLength===0)throw Error("Downloaded cache archive is empty");if(process.env.FAST_CACHE_INODE_PREFETCH==="1"||h.contentLength===void 0||h.contentLength>=w)y=Ds(Us(e,u));let H=ti(h.first),W=an(h.first),O=ns(h.first),z=O&&!W?Ld(U):U;if(O&&process.env.FAST_CACHE_FAST_TAR!=="0")g.setFastTar(!0);g.setArchiveBytes(h.contentLength);let M=W?vd():0,P=W&&typeof Bun>"u"&&M===0,te=!P&&M===0&&xd({bun:typeof Bun<"u",platform:process.platform,arch:process.arch,concurrency:h.concurrency,contentLength:h.contentLength,format:H,framed:W,connectMs:L});if(m("pipelinedZstd",te),W&&M>0){be("extractStart"),se("restore.extract");let E=new cn(M);try{let v=await as(U.first,U.rest,g,E),_=await g.finish();if(x)wn(x.timing);return ee("restore.extract",{meta:{format:H,framed:!0,parallelDecompress:M}}),m("parallelDecompressConcurrency",M),m("parallelDecompressFrames",v.frames),m("parallelDecompressedBytes",v.decompressedBytes),m("entries",_.entries),m("files",_.files),m("directories",_.directories),m("symlinks",_.symlinks),m("hardlinks",_.hardlinks),m("peakExtractBuffer",_.maxBufferedBytes),m("inlineNativeFiles",_.inlineNativeFiles),m("noatimeRoots",_.noatimeRoots),Q("Cache restored successfully"),d.cacheKey}finally{await E.close().catch(()=>{return})}}if(P){be("extractStart"),se("restore.extract"),await ss(U.first,U.rest,g);let E=await g.finish();if(x)wn(x.timing);return ee("restore.extract",{meta:{format:H,framed:!0}}),m("entries",E.entries),m("files",E.files),m("directories",E.directories),m("symlinks",E.symlinks),m("hardlinks",E.hardlinks),m("peakExtractBuffer",E.maxBufferedBytes),m("inlineNativeFiles",E.inlineNativeFiles),m("noatimeRoots",E.noatimeRoots),Q("Cache restored successfully"),d.cacheKey}be("extractStart"),se("restore.extract");let V=await Td(z,H,g,void 0,te),I=await g.finish();if(x)wn(x.timing);if(ee("restore.extract",{meta:{format:H,downloadMs:V.downloadMs,decompressMs:V.decompressMs,extractorMs:V.extractMs}}),m("entries",I.entries),m("files",I.files),m("directories",I.directories),m("symlinks",I.symlinks),m("hardlinks",I.hardlinks),m("peakExtractBuffer",I.maxBufferedBytes),W)m("inlineNativeFiles",I.inlineNativeFiles);if(m("noatimeRoots",I.noatimeRoots),m("openFileHandles",g.openFileHandles),g.openFileHandles>0)de(`${g.openFileHandles} file handle(s) were left open`);return Q("Cache restored successfully"),d.cacheKey}catch(b){await g.finish().catch(()=>{return}),bn(b);return}finally{if(y){let b=await y.stop().catch(()=>0);if(m("inodePrefetchBytes",b),!b)re("No inode table prefetch advice was issued")}}}Ae();pe();ve();oe();ir();pe();oe();We();import{spawn as Rd}from"node:child_process";import{once as Od}from"node:events";import{createReadStream as Nd,createWriteStream as Ws,mkdtempSync as Fd,rmSync as Hs,statSync as Pd}from"node:fs";import{availableParallelism as $s,tmpdir as Bd}from"node:os";import*as En from"node:path";import{Readable as Id}from"node:stream";import{finished as Dd,pipeline as Ud}from"node:stream/promises";var Ie=1048576,vn=16*Ie,zd=128*Ie;function Gs(e,t){if(e==="gzip")return null;let r=process.env.FAST_CACHE_STREAM_FRAME_BYTES;if(r!==void 0&&r!==""){let a=Number(r);if(!Number.isFinite(a)||a<=0)return null;return Math.max(4096,Math.floor(a))}let n=process.env.FAST_CACHE_STREAM_FRAME_MIB;if(n===void 0||n==="")return null;let i=n.trim().toLowerCase();if(i==="0"||i==="off"||i==="false")return null;if(i==="dynamic"){if(!t||t.entriesScanned===0||t.observedBytes===0)return null;if(!t.truncated){if(t.observedBytes<vn)return null;let a=Math.max(vn,Math.min(zd,t.observedBytes/8));return Math.max(vn,Math.round(a/Ie)*Ie)}if(t.largeFileFraction>=.25)return 16*Ie;if(t.largeFileFraction<=.05)return 64*Ie;return 32*Ie}let s=Number(n);if(!Number.isFinite(s)||s<=0)return null;return Math.max(4096,Math.round(s*Ie))}function Ks(){let e=Number(process.env.FAST_CACHE_STREAM_FRAME_CONCURRENCY);if(Number.isFinite(e)&&e>0)return Math.min(8,Math.floor(e));let t=typeof $s==="function"?$s():1;return Math.max(1,Math.min(4,t-1))}async function Wd(e,t,r,n){let i=Mr(r,{threads:n});if(i){let a=Rd("zstd",i,{stdio:["pipe","pipe","pipe"]}),o=Ws(t,{highWaterMark:1048576});a.stdout.pipe(o);let c=[];a.stderr.on("data",(u)=>c.push(u)),a.stdin.on("error",()=>{return}),o.on("error",()=>{return});let l=new Promise((u,f)=>{a.on("error",f),a.on("exit",(p)=>{if(p===0)u();else f(Error(`stream frame zstd exited ${p??"signal"}: ${Buffer.concat(c).toString("utf8").slice(-500)}`))})}),d;try{for(let u of e)if(!a.stdin.write(u))await Od(a.stdin,"drain");a.stdin.end()}catch(u){d=u,a.stdin.destroy(u)}try{await l,await Dd(o)}catch(u){throw o.destroy(),u}if(d)throw d;return}let s=Wt(r,{threads:n});await Ud(Id.from(e,{objectMode:!1}),s,Ws(t,{highWaterMark:1048576}))}async function*Ys(e,t,r,n){let i=Math.max(1,Math.floor(n)),s=Math.max(i+2,4),a=Fd(En.join(Bd(),"fast-cache-streamframes-")),o=[],c=[],l=0,d=0,u=0,f=!1,p=!1,w,y,g,h,b=()=>{let O=y;y=void 0,O?.()},S=()=>{if(l<i)return Promise.resolve();return new Promise((O)=>{g=O})},k=()=>{l--;let O=g;g=void 0,O?.()},C=()=>{if(o.length<s)return Promise.resolve();return new Promise((O)=>{h=O})},L=()=>{if(o.length<s){let O=h;h=void 0,O?.()}},x=(O,z)=>{let M=u++,P=En.join(a,`${M}.zst`);if(l++,l>d)d=l;let te=process.env.FAST_CACHE_STREAM_FRAME_ZSTD_THREADS??"1",V=(async()=>{try{await Wd(O,P,t,te);let I=Pd(P).size;if(I<=0)throw Error(`stream frame ${M} compressed to zero bytes`);return{index:M,file:P,bytes:I,uncompressedBytes:z}}finally{k()}})();V.catch(()=>{return}),c.push(V),o.push({index:M,promise:V}),b()},U=(async()=>{try{let O=[],z=0;for await(let M of e){if(f)break;if(M.byteLength===0)continue;let P=0;while(P<M.byteLength){if(f)break;if(z===0&&l>=i)await S();if(f)break;let te=Math.min(M.byteLength-P,r-z);if(O.push(M.subarray(P,P+te)),z+=te,P+=te,z>=r){if(o.length>=s)await C();if(f)break;let V=O,I=z;O=[],z=0,ne("archive.uncompressed",I),x(V,I)}}}if(!f&&z>0){if(o.length>=s)await C();if(!f){let M=O,P=z;O=[],z=0,ne("archive.uncompressed",P),x(M,P)}}}catch(O){w=O}finally{p=!0,b()}})(),K=0,H=0,W=0;try{yield Ce({t:"FCA",v:1});while(!0){if(o.length>0){let O=o.shift();L();let z=await O.promise;if(process.env.TRACE_STREAM_FRAMES)console.error("consumer job",O.index,z.bytes);K++,H+=z.bytes,W+=z.uncompressedBytes,yield Ce({t:"f",k:"chunk",n:z.bytes});let M=Nd(z.file);for await(let P of M)yield P;Hs(z.file,{force:!0});continue}if(p){if(w)throw w;break}await new Promise((O)=>{y=O})}yield Ce({t:"end"})}finally{f=!0;let O=g;g=void 0,O?.();let z=h;if(h=void 0,z?.(),b(),await U.catch(()=>{return}),await Promise.allSettled(c),Hs(a,{recursive:!0,force:!0}),m("streamFrames",K),m("streamFrameTargetBytes",r),m("streamFrameConcurrencyLimit",i),m("streamFrameConcurrencyMax",d),m("streamFrameSpoolBytes",H),m("streamFrameUncompressedBytes",W),K>0)m("framedArchive",!0)}}oe();import{closeSync as Hd,constants as qs,lstatSync as $d,openSync as Gd,readdirSync as Kd,readSync as Yd}from"node:fs";import*as Js from"node:path";import{constants as Vd,zstdCompressSync as qd}from"node:zlib";var Jd=1048576,jd=8388608,Xd=qs.O_NOFOLLOW??0;function pr(e,t){let r=process.env[e];if(r===void 0)return t;let n=Number(r);return Number.isFinite(n)&&n>0?n:t}function gr(e,t={}){return{enabled:!1,level:3,threads:"default",skipped:e,entriesScanned:0,observedBytes:0,largeFileFraction:0,sampledFiles:0,sampleBytes:0,ratioL1:1,ratioL3:1,compressMsL1:0,compressMsL3:0,predictedMsL1:0,predictedMsL3:0,scanMs:0,readMs:0,compressMs:0,totalMs:0,truncated:!1,...t}}function Vs(e,t){if(e.length===0)return{bytes:0,ms:0};let r=e.length===1?e[0]:Buffer.concat(e),n=performance.now();return{bytes:qd(r,{params:{[Vd.ZSTD_c_compressionLevel]:t}}).byteLength,ms:performance.now()-n}}function js(e){if(process.env.FAST_CACHE_ADAPTIVE_COMPRESSION==="0")return gr("disabled");if(e.length===0)return gr("no-roots");let t=Math.floor(pr("FAST_CACHE_ADAPTIVE_SCAN_LIMIT",1024)),r=Math.max(1,Math.floor(pr("FAST_CACHE_ADAPTIVE_SAMPLE_FILES",8))),n=Math.max(4096,Math.floor(pr("FAST_CACHE_ADAPTIVE_SAMPLE_BYTES",131072))),i=pr("FAST_CACHE_ADAPTIVE_UPLOAD_MBPS",60),s=performance.now(),a=performance.now(),o=[],c=[...e].reverse(),l=0,d=0,u=0,f=!1;while(c.length>0&&l<t){let A=c.pop(),B;try{B=Kd(A)}catch{continue}for(let T of B){if(l>=t){f=!0;break}let N=Js.join(A,T),R;try{R=$d(N)}catch{continue}if(l++,R.isDirectory())c.push(N);else if(R.isFile()){if(o.push({path:N,size:R.size}),d+=R.size,R.size>=Jd)u+=R.size}}}if(c.length>0)f=!0;let p=performance.now()-a;if(o.length===0||d<jd)return gr("small-or-empty",{entriesScanned:l,observedBytes:d,largeFileFraction:d?u/d:0,scanMs:p,totalMs:performance.now()-s,truncated:f});o.sort((A,B)=>B.size-A.size);let w=[];if(o.length<=r)w.push(...o);else{let A=Math.max(1,Math.ceil(r/2));for(let R=0;R<A;R++)w.push(o[R]);let B=r-w.length,T=A,N=o.length-T;for(let R=0;R<B&&N>0;R++){let q=T+Math.min(N-1,Math.floor((R+.5)*N/B));w.push(o[q])}}let y=performance.now(),g=[],h=0;for(let A of w){if(A.size<=0)continue;let B=[],T=A.size<=n?[0]:A.size<=n*3?[0,Math.max(0,A.size-n)]:[0,Math.floor(A.size/2-n/2),Math.max(0,A.size-n)],N=new Set,R=-1;try{R=Gd(A.path,qs.O_RDONLY|Xd);for(let q of T){if(N.has(q)||q<0||q>=A.size)continue;N.add(q);let ie=Math.min(n,A.size-q);if(ie<=0)continue;let fe=Buffer.allocUnsafe(ie),ae=0;try{while(ae<ie){let xe=Yd(R,fe,ae,ie-ae,q+ae);if(xe<=0)break;ae+=xe}}catch{continue}if(ae>0)B.push(ae===fe.length?fe:fe.subarray(0,ae)),h+=ae}}catch{}finally{if(R>=0)Hd(R)}if(B.length>0)g.push({size:A.size,chunks:B,bytes:B.reduce((q,ie)=>q+ie.byteLength,0)})}let b=performance.now()-y;if(h===0||g.length===0)return gr("no-samples",{entriesScanned:l,observedBytes:d,largeFileFraction:d?u/d:0,scanMs:p,readMs:b,totalMs:performance.now()-s,truncated:f});let S=performance.now(),k=0,C=0,L=0,x=0,U=0,K=0,H=0;for(let A of g){let B=Vs(A.chunks,1),T=Vs(A.chunks,3);K+=B.ms,H+=T.ms,k+=B.bytes,C+=T.bytes;let N=Math.max(1,A.size);L+=B.bytes/A.bytes*N,x+=T.bytes/A.bytes*N,U+=N}let W=performance.now()-S,O=L/U,z=x/U,M=h/Math.max(K,.05),P=h/Math.max(H,.05),te=i*1024*1024/1e3,V=Math.max(d/M,d*O/te),I=Math.max(d/P,d*z/te),E=d?u/d:0,v=E>=.7;return{enabled:!0,level:z>=.95?1:2,threads:v?"all":"default",entriesScanned:l,observedBytes:d,largeFileFraction:E,sampledFiles:g.length,sampleBytes:h,ratioL1:O,ratioL3:z,compressMsL1:K,compressMsL3:H,predictedMsL1:V,predictedMsL3:I,scanMs:p,readMs:b,compressMs:W,totalMs:performance.now()-s,truncated:f}}function Sn(e,t){if(!he())return;if(!e){m("adaptiveCompression","disabled");return}if(m("adaptiveCompression",e.enabled?"sampled":e.skipped??"skipped"),m("adaptiveSamplingMs",e.totalMs),m("adaptiveScanMs",e.scanMs),m("adaptiveReadMs",e.readMs),m("adaptiveCompressMs",e.compressMs),m("adaptiveEntriesScanned",e.entriesScanned),m("adaptiveTruncated",e.truncated),m("adaptiveObservedBytes",e.observedBytes),m("adaptiveLargeFileFraction",e.largeFileFraction),m("adaptiveSampledFiles",e.sampledFiles),m("adaptiveSampleBytes",e.sampleBytes),e.enabled)m("adaptiveRatioL1",e.ratioL1),m("adaptiveRatioL3",e.ratioL3),m("adaptiveCompressMsL1",e.compressMsL1),m("adaptiveCompressMsL3",e.compressMsL3),m("adaptivePredictedMsL1",e.predictedMsL1),m("adaptivePredictedMsL3",e.predictedMsL3),m("adaptiveChosenLevel",e.level),m("adaptiveChosenThreads",e.threads);if(t)m("adaptiveCompressionMethod",t)}We();var Te=1048576;function Zd(e){if(!e||e.length===0)throw new le("Path Validation Error: At least one directory or file path is required")}function Qd(e){if(e.length>512)throw new le(`Key Validation Error: ${e} cannot be larger than 512 characters.`);if(!/^[^,]*$/.test(e))throw new le(`Key Validation Error: ${e} cannot contain commas.`)}function el(e){let t=Number(process.env.CACHE_UPLOAD_CHUNK_SIZE),r=e;if(Number.isFinite(t)&&t>0)r=Math.min(128*Te,t*Te);return Math.max(1,r??32*Te)}function Xs(){let e=Number(process.env.CACHE_UPLOAD_CONCURRENCY);if(Number.isFinite(e)&&e>0)return Math.min(64,Math.floor(e));return process.platform==="win32"?8:16}async function Qs(e,t,r={},n=!1){try{return await tl(e,t,r,n)}finally{ps()}}async function tl(e,t,r,n){se("save.setup"),Zd(e),Qd(t);let i=Ze();if(!Kn(i))return Q(`Cache save skipped: the effective cache-mode '${i}' does not permit writes.`),re(`Skipped save for paths [${e.join(", ")}] with key '${t}'.`),-1;let s=Xe();re(`Cache service version: ${s}`);let a=cr(),o=nt();ee("save.setup"),se("save.resolve");let c=await Ti(e,o);if(ee("save.resolve"),re("Cache Paths:"),re(JSON.stringify(c.names)),c.roots.length===0)throw Error("Path Validation Error: Path(s) specified in the action for caching do(es) not exist, hence no cache is being saved.");let l=performance.now(),d=-1,u={entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0};if(s==="v2"){let f=parseInt(process.env.FAST_CACHE_UPLOAD_BLOCK_SIZE??String(4*Te),10),p=Math.max(4*Te,Number.isFinite(f)?f:4*Te),w=!1;try{w=Qi(c.roots,Math.floor(p*.9))}catch{w=!1}if(m("uploadPreconnectEligible",w),w||process.env.FAST_CACHE_PRECONNECT_ALL==="1")hs();se("save.reserve");let y=Ms(t,e,a,n),g=y.then((S)=>(ee("save.reserve"),new mn(S.uploadUrl,{blockSize:p,concurrency:Xs(),startedAt:l}))),h=await Zs(c.roots,o,a,g,(S)=>{u=S}),b=await y;se("save.finalize"),d=await Ts(t,b.version,h.size),ee("save.finalize"),Q(`Cache Size: ~${Math.round(h.size/Te)} MB (${h.size} B)`)}else{se("save.reserve");let f=await _s(t,e,a,n);ee("save.reserve");let p=new pn(As(f.cacheId),{token:Oe(),uploadChunkSize:el(r.uploadChunkSize),concurrency:Xs()}),w=await Zs(c.roots,o,a,p,(y)=>{u=y});se("save.commit"),await xs(f.cacheId,w.size),ee("save.commit"),Q(`Cache Size: ~${Math.round(w.size/Te)} MB (${w.size} B)`),Q("Cache saved successfully"),d=f.cacheId}return m("cacheId",d),m("compression",a),m("tarEntries",u.entries),m("tarFiles",u.files),m("tarSymlinks",u.symlinks),m("tarHardlinks",u.hardlinks),m("saveWallMs",performance.now()-l),d}async function Zs(e,t,r,n,i){let s={workspace:t,roots:e,onEntry:vr()?(()=>{let w=0;return()=>{if(++w%1e4===0)re(`Packing ${w} entries so far`)}})():void 0,onFileBytes:(w)=>ne("archive.read",w),onStats:i},a=null;if(r==="gzip")Ar(null),Sn(null,r);else se("save.adaptiveSample"),a=js(e),ee("save.adaptiveSample"),Sn(a,r),Ar(a);let o;if(n instanceof Promise)n.catch(()=>{return});let c=r==="gzip"?null:Gs(r,a),l=null,d;if(c!==null)d=Ys(sn(s,null),r,c,Ks());else l=r==="gzip"?null:Mt(s),d=is(s,r,l);let u=d??ii(sn(s,l),r,(w)=>ne("archive.uncompressed",w)),f=d||r==="gzip"?u:async function*(){let w=u[Symbol.asyncIterator](),y=!1;try{let g=await w.next();if(y=g.done===!0,yield ar,!g.done){yield g.value;for(;;){let h=await w.next();if(h.done){y=!0;break}yield h.value}}}finally{if(!y)await w.return?.().catch(()=>{return})}}();se("save.upload");let p=0;try{for await(let w of f){if(o??=await n,p+=w.byteLength,p>Vn)throw Error(`Cache size of ~${Math.round(p/Te)} MB (${p} B) is over the 10GB limit, not saving cache.`);await o.write(w,{owned:!0})}return await(o??await n).finish()}finally{if(ee("save.upload",{bytes:p}),p>0)m("uploadedBytes",p)}}ve();var ra="path",na="key",rl="restore-keys",nl="upload-chunk-size",ia="enableCrossOsArchive",il="fail-on-cache-miss",sl="lookup-only",ea="cache-hit",al="cache-primary-key",ol="cache-matched-key",_n="CACHE_KEY",xn="CACHE_RESULT",cl="GITHUB_REF";class wr{saveState(e,t){Pn(e,t)}getState(e){return Bn(e)}}class br{saveState(e,t){if(e===_n)ht(al,t);else if(e===xn&&t)ht(ol,t)}getState(){return""}}function Cn(e,t){let r=[];for(let n of Je(e,t).split(`
`)){let i=n.startsWith("!")?"!"+n.slice(1).trim():n.trim();if(i)r.push(i)}return r}function yr(e){return Je(e).toLowerCase()==="true"}function sa(e,t){return t.localeCompare(e,void 0,{sensitivity:"accent"})===0}function aa(){if(process.env[cl])return!0;return de("Caching requires a branch or tag ref."),!1}function dl(e){let r=e?.message??String(e);if(e instanceof Ne)de(`Failed to save cache: ${r}`);else if(e instanceof ue)Q(`Cache save was not reserved: ${r}`);else if(e instanceof yt)de(`Failed to finalize cache: ${r}`);else if(e instanceof Z&&(e.statusCode??0)>=500)pt(`Failed to save cache: ${r}`);else de(`Failed to save cache: ${r}`)}var ta=(e)=>{de(`Uncaught exception during cache save: ${e?.message??String(e)}`)};function ll(){if(!process.listeners("uncaughtException").includes(ta))process.on("uncaughtException",ta)}async function An(e,t=!1,r={}){try{return await ul(e,r)}catch(n){if(Pt(n instanceof Error?n:String(n)),t)process.exit(1)}}async function ul(e,t){let r=t.isCacheFeatureAvailable??Cr,n=t.restoreCache??zs;if(!await r()){de("Cache service is not available. Skipping restore."),ht(ea,"false");return}if(!aa())return;let i=Je(na,{required:!0});e.saveState(_n,i);let s=Cn(ra,{required:!0}),a=Cn(rl),o=yr(sl),c=yr(il),l=yr(ia),d=await n(s,i,a,{lookupOnly:o},l);if(!d){if(c)throw Error(`No cache entry was found for key: ${i}`);else Q(`Cache not found for key: ${i}`);return}e.saveState(xn,d);let u=sa(i,d);return ht(ea,u?"true":"false"),Q(u?`Cache hit for: ${d}`:`Cache hit for restore-key: ${d}`),d}async function Ln(e,t={}){ll();try{return await fl(e,t)}catch(r){return dl(r),-1}}async function fl(e,t){let r=t.isCacheFeatureAvailable??Cr,n=t.saveCache??Qs;if(se("save.lifecycle"),!await r()){ee("save.lifecycle"),de("Cache service is not available. Skipping save.");return}if(!aa()){ee("save.lifecycle");return}let i=e.getState(_n)||Je(na);if(!i){ee("save.lifecycle"),Q("No cache key was found. Skipping save.");return}let s=e.getState(xn);if(s&&sa(i,s)){ee("save.lifecycle"),Q(`Cache hit occurred on the primary key ${i}. Not saving cache.`);return}let a=Cn(ra,{required:!0}),o=yr(ia),c=Fn(nl);ee("save.lifecycle");let l=await n(a,i,{uploadChunkSize:c},o);if(l!==-1)Q(`Cache saved successfully (id ${l}).`);return l}async function oa(e){Un();try{switch(e){case"restore":await An(new wr,!1);break;case"restore-only":await An(new br,!1);break;case"save":await Ln(new wr);break;case"save-only":await Ln(new br);break;default:Pt(`Unknown cache action mode: ${e}`)}}finally{zn()}return In()?1:0}function ca(e=process.argv){let t=e[2]??process.env.FAST_CACHE_MODE??"restore";if(t==="restore"||t==="save"||t==="restore-only"||t==="save-only")return t;throw Error(`Unknown cache action mode: ${t}`)}var pl=process.env.FAST_CACHE_STARTUP_TRACE==="1",Mn=(e)=>{if(pl)process.stderr.write(`[startup] cli ${e} t=${process.uptime().toFixed(3)}s
`)};Mn("entry");async function gl(){let e=process.argv.indexOf("--write-fragment");if(e>=0){let n=process.argv[e+1],i=process.argv[e+2],s=process.argv.slice(e+3);await Promise.resolve().then(() => la());await da(n,i,s);return}let t=process.argv[1];process.env.FAST_CACHE_FRAGMENT_SCRIPT=t&&/\.[cm]?[jt]s$/.test(t)?t:"",process.env.FAST_CACHE_FRAGMENT_READY="1",Mn("before runMain");let r=await oa(ca());Mn("after runMain"),process.exit(r)}gl().catch((e)=>{console.error(e),process.exit(1)});
