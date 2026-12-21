var be=(e,t,r)=>()=>{if(e)try{t=e(e=0)}catch(n){r=[n]}if(r)throw r[0];return t};import{appendFileSync as dn}from"node:fs";import{randomUUID as zs}from"node:crypto";function Hs(e){return`INPUT_${e.replace(/ /g,"_").toUpperCase()}`}function ze(e){return e.replace(/%/g,"%25").replace(/\r/g,"%0D").replace(/\n/g,"%0A")}function un(e){return ze(e).replace(/:/g,"%3A").replace(/,/g,"%2C")}function fn(e,t,r){if(!e)return!1;if(r.includes(`
`)||r.includes("\r")){let n=`ghadelimiter_${zs()}`;dn(e,`${t}<<${n}
${r}
${n}
`,"utf8")}else dn(e,`${t}=${r}
`,"utf8");return!0}function He(e,t){let r=process.env[Hs(e)]??"";if(t?.trimWhitespace!==!1)r=r.trim();if(t?.required&&!r)throw Error(`Input required and not supplied: ${e}`);return r}function hn(e){let t=parseInt(He(e),10);return isNaN(t)||t<0?void 0:t}function at(e,t){if(!fn(process.env.GITHUB_OUTPUT,e,t))process.stdout.write(`::set-output name=${un(e)}::${ze(t)}
`)}function mn(e,t){if(!fn(process.env.GITHUB_STATE,e,t))process.stdout.write(`::save-state name=${un(e)}::${ze(t)}
`)}function pn(e){return process.env[`STATE_${e}`]??""}function ot(e){if(e)process.stdout.write(`::add-mask::${ze(e)}
`)}function ar(){return process.env.RUNNER_DEBUG==="1"}function Q(e){process.stdout.write(`${e}
`)}function ee(e){if(ar())process.stdout.write(`${e}
`)}function oe(e){process.stdout.write(`::warning::${ze(e)}
`)}function ct(e){process.stdout.write(`::error::${ze(e)}
`)}function Ct(e){ln=!0,ct(e instanceof Error?e.message:e)}function gn(){return ln}var ln=!1;var Se=()=>{};import{appendFileSync as $s}from"node:fs";function xt(){try{return process.memoryUsage.rss()}catch{return 0}}function fe(){return Fe}function bn(){if(!Fe)return;yn=performance.now(),wn=process.cpuUsage(),Ne=xt(),At.clear(),or.length=0;for(let e of Object.keys(Oe))delete Oe[e];dt??=setInterval(()=>{let e=xt();if(e>Ne)Ne=e},50),dt.unref?.()}function se(e){if(!Fe)return;At.set(e,performance.now())}function te(e,t){if(!Fe)return;let r=At.get(e);if(r===void 0)return;At.delete(e);let n=performance.now();if(or.push({name:e,startMs:r,endMs:n,bytes:t?.bytes,meta:t?.meta}),t?.bytes!==void 0)Oe[e]=(Oe[e]??0)+t.bytes;if(t?.meta)Object.assign(_t,t.meta)}function re(e,t){if(Fe)Oe[e]=(Oe[e]??0)+t}function u(e,t){if(Fe)_t[e]=t}function kn(){if(!Fe)return;let e=xt();if(e>Ne)Ne=e;let t=process.cpuUsage(wn),r=performance.now()-yn;try{let a=process.memoryUsage();_t.memoryEnd={heapUsed:a.heapUsed,heapTotal:a.heapTotal,external:a.external,arrayBuffers:a.arrayBuffers,rss:a.rss}}catch{}let n={};for(let a of or){let o=(a.endMs??performance.now())-a.startMs;n[a.name]=(n[a.name]??0)+o}let i={wallMs:r,cpuUserMs:t.user/1e3,cpuSystemMs:t.system/1e3,peakRssBytes:Ne,spans:n,bytes:{...Oe},meta:{..._t}};if(dt)clearInterval(dt),dt=void 0;let s=process.env.FAST_CACHE_METRICS_FILE;if(s)$s(s,`${JSON.stringify(i)}
`,"utf8");ee(`[metrics] wall=${r.toFixed(1)}ms cpu=${(i.cpuUserMs+i.cpuSystemMs).toFixed(1)}ms rss=${Math.round(Ne/1048576)}MiB`);for(let[a,o]of Object.entries(n).sort((c,l)=>l[1]-c[1]))ee(`[metrics] ${a}=${o.toFixed(1)}ms`);return i}var Fe,or,Oe,_t,At,yn,wn,Ne,dt;var ae=be(()=>{Se();Fe=!!process.env.FAST_CACHE_METRICS_FILE||process.env.FAST_CACHE_METRICS==="1"||process.env.RUNNER_DEBUG==="1",or=[],Oe={},_t={},At=new Map,yn=performance.now(),wn=process.cpuUsage(),Ne=xt()});var An="1.0",xn=10737418240,Ln="github.actions.results.api.v1.CacheService",Ge="@actions/cache-6.2.0",Tn=2,Mn=5e3,Rn="cache read denied:",Nn="cache write denied:";var he=()=>{};var ce,de,Te,dr,lt,X,D;var ye=be(()=>{ce=class ce extends Error{name="ValidationError"};de=class de extends Error{name="ReserveCacheError"};Te=class Te extends de{name="CacheWriteDeniedError"};dr=class dr extends Error{name="CacheReadDeniedError"};lt=class lt extends Error{name="FinalizeCacheError"};X=class X extends Error{name="HttpError";statusCode;constructor(e,t){super(e),this.statusCode=t}};D=class D extends Error{name="ArchiveError"}});import{constants as Mt,createGunzip as Gs,createGzip as Vs,createZstdCompress as On,createZstdDecompress as Ks,zstdCompressSync as qs}from"node:zlib";import{Transform as Js}from"node:stream";import{spawn as js,spawnSync as Xs}from"node:child_process";import{availableParallelism as Fn,cpus as Zs}from"node:os";function Pn(e){if(e.length>=4){if(e[0]===40&&e[1]===181&&e[2]===47&&e[3]===253)return"zstd";if(e[0]>=80&&e[0]<=95&&e[1]===42&&e[2]===77&&e[3]===24)return"zstd";if(e[0]===31&&e[1]===139)return"gzip"}return"tar"}function Nt(e,t=!1){switch(e){case"zstd":{let r={chunkSize:524288,readableHighWaterMark:524288,writableHighWaterMark:4194304,params:{[Mt.ZSTD_d_windowLogMax]:29}};return Ks(r)}case"gzip":return Gs();case"tar":return}}function Bn(e,t){if(e==="gzip")return Vs({level:ra(t)});let r=process.env.FAST_CACHE_ZSTD_WORKERS,n=r!==void 0?Math.max(0,parseInt(r,10)||0):0,i=process.env.FAST_CACHE_ZSTD_JOB_SIZE,s=i!==void 0?Math.max(0,parseInt(i,10)||0):0,a={level:t??3};if(n>0){let o={[Mt.ZSTD_c_nbWorkers]:n};if(s>0)o[Mt.ZSTD_c_jobSize]=s;a.params=o}try{return On(a)}catch{return On({level:t??3})}}function Qs(){if(process.env.FAST_CACHE_ZSTD_PROCESS==="0")return!1;if(typeof Bun<"u"&&typeof Bun.which==="function")return Bun.which("zstd")!==null;try{return Xs("zstd",["--version"],{stdio:"ignore",timeout:5e3}).status===0}catch{return!1}}function ur(e){lr=e&&e.enabled?e:null}function fr(){let e=process.env.FAST_CACHE_ZSTD_LEVEL;if(e!==void 0){let t=parseInt(e,10);if(Number.isFinite(t))return Math.max(1,Math.min(22,t))}return lr?.level??3}function ea(){let e=typeof Fn==="function"?Fn():Zs().length;if(process.platform==="darwin")return"0";return e>=3?String(e-1):"0"}function ta(){let e=process.env.FAST_CACHE_ZSTD_LONG;if(e===void 0||e==="")return[];let t=Number(e);if(!Number.isFinite(t)||t<=0||t>31)return[];return[`--long=${Math.floor(t)}`]}function hr(e,t={}){if(e==="gzip"||!Qs())return null;let r=t.level??fr(),n=t.threads??process.env.FAST_CACHE_ZSTD_THREADS;if(n===void 0)n=lr?.threads==="all"?"0":ea();return["-q",`-${r}`,`-T${n}`,...ta()]}function Rt(e,t={}){let r=hr(e,t);if(r)return new Dn(r);let n=t.level??fr();return Bn(e,e==="gzip"?void 0:n)}function ra(e){if(e===void 0)return 6;return Math.max(0,Math.min(9,e))}function Ve(e){return new Promise((t,r)=>{let n=!1,i=()=>{e.off("drain",a),e.off("error",o)},s=(c)=>{if(n)return;if(n=!0,i(),c)r(c);else t()},a=()=>s(),o=(c)=>s(c);if(e.once("drain",a),e.once("error",o),!e.writableNeedDrain){s();return}queueMicrotask(()=>{if(!e.writableNeedDrain)s()})})}async function*In(e,t,r){if(t==="gzip"){yield*Pe(e,t,r,Rt);return}let n=e[Symbol.asyncIterator](),i=[],s=0,a=!1,o=!1;try{while(s<na){let l=await n.next();if(l.done){a=!0;break}i.push(l.value),s+=l.value.byteLength}if(a){o=!0;let l=Buffer.concat(i);i.length=0;let d=qs(l,{params:{[Mt.ZSTD_c_compressionLevel]:fr()}});if(r?.(l.byteLength),d.byteLength>0)yield d;return}async function*c(){for(let l=0;l<i.length;l++)yield i[l];i.length=0;for(;;){let l=await n.next();if(l.done){o=!0;return}yield l.value}}yield*Pe(c(),t,r,Rt)}finally{if(!o)await n.return?.().catch(()=>{return})}}async function*Pe(e,t,r,n=Bn){let i=n(t),s=67108864,a=[],o=0,c=!1,l,d,f=!1,m=!1,h;i.on("data",(p)=>{if(a.push(p),o+=p.byteLength,o>=67108864)c=!0;d?.()}),i.on("error",(p)=>{h=p,f=!0,c=!1,l?.(),l=void 0,d?.()}),i.on("end",()=>{if(!m&&!h)h=Error("compression stream ended before the input was fully written");f=!0,c=!1,l?.(),l=void 0,d?.()});let g=0,b=0,w=(async()=>{try{let p=e[Symbol.asyncIterator]();while(!0){let y=performance.now(),_=await p.next();if(g+=performance.now()-y,_.done)break;let S=_.value;r?.(S.byteLength);while(c)await new Promise((R)=>{l=R});let P=performance.now();if(!i.write(S))await Ve(i);b+=performance.now()-P}m=!0,i.end(),u("compressSourceWaitMs",g),u("compressWriteMs",b)}catch(p){i.destroy(p)}})();try{while(!0){while(a.length){let p=a.shift();if(o-=p.byteLength,c&&o<=33554432){c=!1;let y=l;l=void 0,y?.()}yield p}if(f)break;await new Promise((p)=>{d=p})}if(await w,h)throw h}finally{if(c=!1,l?.(),l=void 0,!f)i.destroy();await w.catch(()=>{return})}}var Dn,lr=null,na=3145728;var Be=be(()=>{he();ae();Dn=class Dn extends Js{child;constructor(e){super(),this.child=js("zstd",e,{stdio:["pipe","pipe","ignore"]}),this.child.stdout.on("data",(t)=>{if(!this.push(t))this.child.stdout.pause()}),this.child.on("error",(t)=>this.destroy(t)),this.child.stdin.on("error",(t)=>this.destroy(t))}_read(){this.child.stdout?.resume()}_transform(e,t,r){if(this.child.stdin.write(e))r();else this.child.stdin.once("drain",()=>r())}_flush(e){this.child.stdin.end(),this.child.stdout.once("end",()=>e())}_destroy(e,t){try{this.child.kill("SIGTERM")}catch{}t(e)}}});function ft(e,t,r){if(e[t]===0)return"";let n=t,i=t+r;while(n<i&&e[n]!==0)n++;return e.toString("utf8",t,n)}function me(e,t,r){if(e[t]&128){let a=(e[t]&64)!==0?-1:0;for(let o=t;o<t+r;o++){let c=o===t?e[o]&127:e[o];a=a*256+c}return a}let n=t+r;while(t<n&&(e[t]===0||e[t]===32))t++;while(n>t&&(e[n-1]===0||e[n-1]===32))n--;let i=0;for(let s=t;s<n;s++){let a=e[s]-48;if(a<0||a>7){let o=parseInt(e.toString("ascii",t,n),8);return Number.isNaN(o)?0:o}i=i*8+a}return i}function Un(e,t=0,r=!0){if(e.length<I)throw new D("Tar header is shorter than 512 bytes");if(r){let c=me(e,148,8),l=0,d=0;for(let f=0;f<I;f++){let m=f>=148&&f<156?32:e[f];l+=m,d+=m>127?m-256:m}if(c!==l&&c!==d)throw new D(`Tar header checksum mismatch at offset ${t}: expected ${c}, got ${l}`)}let n=ft(e,0,100),i=ft(e,345,155),s=i?`${i}/${n}`:n,a=String.fromCharCode(e[156]||48),o;switch(a){case"0":case"\x00":case"7":o="file";break;case"1":o="hardlink";break;case"2":o="symlink";break;case"3":o="char";break;case"4":o="block";break;case"5":o="dir";break;case"6":o="fifo";break;case"S":o="file";break;case"x":o="pax";break;case"g":o="globalPax";break;case"L":o="longname";break;case"K":o="longlink";break;default:throw new D(`Unsupported tar type flag '${a}' for entry ${s}`)}return{entry:{name:s,mode:me(e,100,8)&4095,uid:me(e,108,8),gid:me(e,116,8),size:me(e,124,12),mtime:me(e,136,12),type:o,linkname:ft(e,157,100),uname:ft(e,265,32),gname:ft(e,297,32),devmajor:me(e,329,8),devminor:me(e,337,8),sparse:a==="S"},headerOffset:t}}function mr(e){if(e.length<I)return!1;for(let t=0;t<I;t++)if(e[t]!==0)return!1;return!0}function pr(e){let t=new Map,r=0;while(r<e.length){let n=r;while(n<e.length&&e[n]!==32)n++;if(n>=e.length)break;let i=parseInt(e.toString("ascii",r,n),10);if(!Number.isFinite(i)||i<=0||r+i>e.length)throw new D("Malformed PAX extended header");let s=e.toString("utf8",n+1,r+i-1),a=s.indexOf("=");if(a>0)t.set(s.slice(0,a),s.slice(a+1));r+=i}return t}function Wn(e,t){let r=t.get("path");if(r!==void 0)e.name=r;let n=t.get("linkpath");if(n!==void 0)e.linkname=n;let i=t.get("size");if(i!==void 0){let d=Number(i);if(!Number.isFinite(d)||d<0)throw new D(`Invalid PAX size '${i}'`);e.size=d}let s=t.get("mtime");if(s!==void 0){let d=Number(s);if(Number.isFinite(d))e.mtime=d}let a=t.get("uid");if(a!==void 0)e.uid=Number(a)||0;let o=t.get("gid");if(o!==void 0)e.gid=Number(o)||0;let c=t.get("uname");if(c!==void 0)e.uname=c;let l=t.get("gname");if(l!==void 0)e.gname=l;if(t.has("GNU.sparse.size")||t.has("GNU.sparse.map")||t.has("GNU.sparse.major"))e.sparse=!0;return e}function Ot(e,t,r,n){if(n.length===0)return;e.write(n,t,r,"utf8")}function De(e,t,r,n){let i=8**(r-1)-1,s=n;if(s<0)s=0;else if(s>i)s=i;if(Number.isSafeInteger(s)){let o=s;for(let c=t+r-2;c>=t;c--)e[c]=48+o%8,o=Math.floor(o/8);e[t+r-1]=0;return}let a=s.toString(8).padStart(r-1,"0");e.write(a,t,r-1,"ascii"),e[t+r-1]=0}function ia(e){let t=0;for(let r=0;r<148;r+=4)t+=e[r]+e[r+1]+e[r+2]+e[r+3];t+=256;for(let r=156;r<I;r+=4)t+=e[r]+e[r+1]+e[r+2]+e[r+3];return t}function sa(e){let t=ia(e);for(let r=153;r>=148;r--)e[r]=48+t%8,t=Math.floor(t/8);e[154]=0,e[155]=32}function gr(e,t){Ot(t,0,100,e.name),De(t,100,8,e.mode&4095),De(t,108,8,e.uid),De(t,116,8,e.gid),De(t,124,12,e.size),De(t,136,12,Math.max(0,Math.floor(e.mtime))),t[156]=aa(e.type),Ot(t,157,100,e.linkname),t.write("ustar",257,6,"ascii"),t[263]=48,t[264]=48,Ot(t,265,32,e.uname),Ot(t,297,32,e.gname),De(t,329,8,e.devmajor),De(t,337,8,e.devminor),sa(t)}function Ft(e){let t=Buffer.alloc(I);return gr(e,t),t}function aa(e){switch(e){case"file":return 48;case"hardlink":return 49;case"symlink":return 50;case"char":return 51;case"block":return 52;case"dir":return 53;case"fifo":return 54;case"pax":return 120;case"globalPax":return 103;case"longname":return 76;case"longlink":return 75}}function Ke(e,t){let r=Buffer.byteLength(e)+Buffer.byteLength(t)+3;while(!0){let n=Buffer.byteLength(String(r))+Buffer.byteLength(e)+Buffer.byteLength(t)+3;if(n===r)break;r=n}return Buffer.from(`${r} ${e}=${t}
`,"utf8")}function yr(e){return Buffer.byteLength(e.name)>100||Buffer.byteLength(e.linkname)>100||e.size>8589934591||e.mtime<0||e.mtime>8589934591||e.uid>2097151||e.gid>2097151}function qe(e,t={}){if(!yr(e))return{preamble:[],header:Ft(e)};let r=[];if(Buffer.byteLength(e.name)>100)r.push(Ke("path",e.name));if(e.linkname.length>0&&Buffer.byteLength(e.linkname)>100)r.push(Ke("linkpath",e.linkname));if(e.size>8589934591)r.push(Ke("size",String(e.size)));if(e.mtime<0||e.mtime>8589934591)r.push(Ke("mtime",String(e.mtime)));if(e.uid>2097151)r.push(Ke("uid",String(e.uid)));if(e.gid>2097151)r.push(Ke("gid",String(e.gid)));if(r.length===0)return{preamble:[],header:Ft(e)};let n={...e},i=[];if(r.length>0){let s=Buffer.concat(r),o={name:`PaxHeaders/${(t.paxPrefix??"entry").slice(0,80)}`,mode:420,uid:e.uid,gid:e.gid,size:s.length,mtime:e.mtime,type:"pax",linkname:"",uname:e.uname,gname:e.gname,devmajor:0,devminor:0};i.push(Ft(o),s);let c=s.length%I;if(c)i.push(Buffer.alloc(I-c));if(n.name=e.name.slice(0,100),n.linkname=e.linkname.slice(0,100),n.size>8589934591)n.size=0;if(n.mtime<0)n.mtime=0;if(n.uid>2097151)n.uid=0;if(n.gid>2097151)n.gid=0}return{preamble:i,header:Ft(n)}}var I=512,Yd,Gd,Je;var Pt=be(()=>{ye();Yd=20*I,Gd=Buffer.alloc(I);Je=Buffer.alloc(I*2)});var fi=`// Native directory walker for the save path.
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
`;var ui=()=>{};import{mkdtempSync as Qa,opendirSync as eo,rmSync as to,writeFileSync as ro}from"node:fs";import{createRequire as no}from"node:module";import{tmpdir as io}from"node:os";import{join as Nr}from"node:path";function ao(){if(typeof Bun>"u")return!1;if(process.env.FAST_CACHE_NATIVE_WALK==="0")return!1;if(process.platform==="linux"&&(process.arch==="x64"||process.arch==="arm64"))return!0;return process.env.FAST_CACHE_NATIVE_WALK==="1"}function oo(e){if(process.env.FAST_CACHE_NATIVE_WALK==="1")return!0;let t=0,r=[...e];while(r.length>0){let n=r.pop(),i;try{i=eo(n)}catch{continue}try{for(;;){let s=i.readSync();if(!s)break;if(t++,t>mi)return!0;if(s.isDirectory())r.push(Nr(n,s.name))}}catch{}finally{try{i.closeSync()}catch{}}}return t>mi}function gi(e){if(!ao())return;if(e&&e.length>0&&!oo(e))return;if(pt!==void 0)return pt??void 0;let t;try{let{cc:r}=so("bun:ffi");t=Qa(Nr(io(),"fast-cache-"));let n=Nr(t,"walk.c");ro(n,fi,{flag:"wx"});let i=r({source:n,symbols:co});return pt=lo(i),pt}catch{pt=null;return}finally{if(t)to(t,{recursive:!0,force:!0})}}function lo(e){return{symbols:{walkOpen:(t,r,n,i)=>{let s=e.symbols.walkOpen(Buffer.from(`${t}\x00`),(r?1:0)|(n?2:0)|(i?4:0));return s},walkWorkspace:(t,r)=>e.symbols.walkWorkspace(t,Buffer.from(`${r}\x00`)),walkNext:e.symbols.walkNext,walkClose:e.symbols.walkClose,walkCounter:(t,r)=>Number(e.symbols.walkCounter(t,r))}}}function Or(e,t){let r=[],n=new DataView(e.buffer,e.byteOffset,t),i=0;while(i+hi<=t){let s=n.getUint8(i),a=n.getUint8(i+2),o=n.getUint32(i+4,!0),c=n.getUint32(i+8,!0),l=n.getUint32(i+12,!0),d=n.getUint32(i+16,!0),f=n.getUint32(i+20,!0),m=n.getUint32(i+24,!0),h=n.getUint32(i+32,!0)*4294967296+n.getUint32(i+28,!0),g=n.getUint32(i+40,!0)*4294967296+n.getUint32(i+36,!0),b=n.getUint32(i+48,!0)*4294967296+n.getUint32(i+44,!0),w=n.getInt32(i+56,!0)*4294967296+n.getUint32(i+52,!0),p=i+hi,y=p+o+1,_=y+m+1;if(_>t)throw Error("Truncated native walk record");let S=e.toString("utf8",p,p+o),P=m?e.toString("utf8",y,y+m):"";r.push({path:S,kind:uo(s),mode:c,uid:l,gid:d,nlink:f,size:h,ino:g,dev:b,mtime:w,linkname:P,reason:a,errno:s===255?c:0}),i=_}return r}function uo(e){switch(e){case 0:return"dir";case 1:return"file";case 2:return"symlink";case 3:return"other";case 255:return"error";default:throw Error(`Unknown native walk record kind ${e}`)}}var so,hi=64,pi,pt,mi=2048,co;var yi=be(()=>{ui();so=no(import.meta.url),pi={getdentsNs:0,statNs:1,sortNs:2,pathNs:3,openNs:4,readlinkNs:5,getdentsCalls:6,statCalls:7,openCalls:8,closeCalls:9,readlinkCalls:10,records:11,readNs:12,readWaitNs:13,readCalls:14,readBytes:15,encodeNs:16,summaryEntries:17,summaryFiles:18,summaryDirs:19,summarySymlinks:20,summaryHardlinks:21,summaryBytes:22,fstatNs:23,fstatCalls:24,pax:25,paxBytes:26};co={walkOpen:{args:["ptr","i32"],returns:"i32"},walkWorkspace:{args:["i32","ptr"],returns:"void"},walkNext:{args:["i32","ptr","i32"],returns:"i32"},walkClose:{args:["i32"],returns:"void"},walkCounter:{args:["i32","i32"],returns:"u64"}}});import{closeSync as Pr,constants as wi,createReadStream as vi,lstatSync as Ze,mkdtempSync as fo,openSync as Br,opendirSync as ho,readFileSync as Ei,readdirSync as yt,readlinkSync as Si,readSync as mo,rmSync as bi}from"node:fs";import{spawn as po}from"node:child_process";import{cpus as go,tmpdir as yo}from"node:os";import{open as wo}from"node:fs/promises";import*as j from"node:path";class Ci{depth;items=[];getters=[];putters=[];closed=!1;error;constructor(e){this.depth=e}async push(e){if(this.closed)throw this.error??Error("queue closed");if(this.getters.length>0){this.getters.shift()(e);return}if(this.items.length<this.depth){this.items.push(e);return}await new Promise((t,r)=>{this.putters.push({item:e,resolve:t,reject:r})})}shift(){if(this.items.length>0){let e=this.items.shift(),t=this.putters.shift();if(t)this.items.push(t.item),t.resolve();return Promise.resolve(e)}if(this.closed)return this.error?Promise.reject(this.error):Promise.resolve(void 0);return new Promise((e)=>this.getters.push(e))}close(e){if(this.closed)return;this.closed=!0,this.error=e;for(let t of this.getters.splice(0))t(void 0);for(let t of this.putters.splice(0))t.reject(e??Error("queue closed"))}}function Qe(e,t){if(j.sep==="/"&&e.startsWith(t)&&e[t.length]==="/")return e.slice(t.length+1);let r=j.relative(t,e),n=r===""?".":r;if(n.startsWith(`..${j.sep}`)||n==="..")n=e;return n.split(j.sep).join("/")}function _e(e){return Math.floor(e.mtimeMs/1e3)}function Co(e){return(e&Dr)===vo}function Fr(e){return(e&Dr)===Eo}function _o(e){return(e&Dr)===So}function gt(e,t){let r=-e,n=Ao[r]??"EWALK",i=Error(`Cannot access ${t}: ${n} (errno ${r})`);return i.code=n,i.errno=r,i.path=t,i}function ki(e){let t=Br(e,zt);try{return Ei(t)}finally{Pr(t)}}async function xo(e){let t=await wo(e,zt);try{return new Uint8Array(await t.readFile())}finally{await t.close()}}function _i(e){let t=Br(e,zt);try{return vi(e,{fd:t,autoClose:!0,highWaterMark:262144})}catch(r){throw Pr(t),r}}async function*Ai(e,t=262144){let r=Buffer.allocUnsafe(t),n=0;for await(let i of e){if(n===0&&i.byteLength>=t){yield i;continue}let s=0;while(s<i.byteLength){let a=Math.min(i.byteLength-s,t-n);if(r.set(i.subarray(s,s+a),n),n+=a,s+=a,n===t)yield r,r=Buffer.allocUnsafe(t),n=0}}if(n>0)yield r.subarray(0,n)}async function*Lo(e){yield*Ai(Ro(e))}function xi(){let e=process.env.FAST_CACHE_SYNC_READ;return e===void 0||e==="auto"?process.platform==="linux":e==="1"}function To(e,t){let r=0,n=[...e];while(n.length>0){let i=n.pop(),s;try{s=ho(i)}catch{continue}try{for(;;){let a=s.readSync();if(!a)break;if(r++,r>t)return!1;if(a.isDirectory())n.push(j.join(i,a.name))}}catch{}finally{try{s.closeSync()}catch{}}}return!0}function Ht(e){if(e.linkedFilesOnly||e.reemitParentDirs)return Wt(e);if(!xi()&&process.platform==="darwin"&&(process.env.FAST_CACHE_SYNC_READ===void 0||process.env.FAST_CACHE_SYNC_READ==="auto")&&To(e.roots,1024))return Wt(e);return Lo(e)}function Mo(e){return process.env.FAST_CACHE_NATIVE_ENCODE!=="0"&&!e.onEntry&&!e.linkedFilesOnly&&(!e.deferLinkedPath||e.disjointRoots===!0)&&!e.reemitParentDirs&&(e.roots.length===1||e.disjointRoots===!0)}async function*Wt(e){let{workspace:t,roots:r,signal:n}=e,i=new Set,s=new Set,a=new Map,o={entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0},c=Math.max(0,parseInt(process.env.FAST_CACHE_GC_EVERY??"0",10)),l=0,d=fe(),f=0,m=0,h=Math.max(0,parseInt(process.env.FAST_CACHE_SAVE_GC??"0",10))*1024*1024,g=0;function b(E){if(h<=0)return;if(g+=E,g>=h)g=0,globalThis.Bun?.gc?.(!0)}let w=262144,p=Buffer.alloc(w),y=0;function _(){let E=p.subarray(0,y);return b(E.length),p=Buffer.alloc(w),y=0,E}function*S(E){let k=qe(E,{paxPrefix:j.basename(E.name)||"entry"});for(let C of[...k.preamble,k.header]){if(y&&y+C.length>w)yield _();if(C.length>w)yield C;else p.set(C,y),y+=C.length}}let P;function*R(E){if(!e.reemitParentDirs)return;let k=j.dirname(E);if(k===P)return;P=k;let C;try{C=Ze(k)}catch{return}if(!C.isDirectory())return;let W=Qe(k,t),v={name:W.endsWith("/")?W:`${W}/`,mode:C.mode&4095,uid:C.uid,gid:C.gid,size:0,mtime:_e(C),type:"dir",linkname:"",uname:"",gname:"",devmajor:0,devminor:0};o.entries++,o.directories++,e.onEntry?.(v),yield*S(v)}async function*N(E,k){let C=_i(E),W=C[Symbol.asyncIterator](),v=k;for(;;){let F=d?performance.now():0,x=await W.next();if(d)m+=performance.now()-F;if(x.done)break;let M=x.value;n?.throwIfAborted();let L=Math.min(M.length,v);if(L>0)v-=L,yield L===M.length?M:M.subarray(0,L);if(v<=0)break}if(C.destroy?.(),await C.cancel?.().catch(()=>{return}),v>0){let F=Buffer.alloc(Math.min(v,1048576));while(v>0){let x=Math.min(v,F.length);v-=x,yield F.subarray(0,x)}}}let H=r.length>1&&!e.disjointRoots,G=[],K,V=0;function T(E,k){if(G.length=0,K=void 0,V=0,e.linkedFilesOnly&&!Fr(k.mode))throw Error(`Hardlinked file changed type during save: ${E}`);if(e.deferLinkedPath&&k.nlink>1&&Fr(k.mode))return e.deferLinkedPath(E),!1;let C=Qe(E,t);if(H){if(i.has(C))return!1;i.add(C)}if(Co(k.mode)){let x={name:C.endsWith("/")?C:`${C}/`,mode:k.mode&4095,uid:k.uid,gid:k.gid,size:0,mtime:k.mtime,type:"dir",linkname:"",uname:"",gname:"",devmajor:0,devminor:0};o.entries++,o.directories++,e.onEntry?.(x);for(let M of S(x))G.push(M);return!0}if(_o(k.mode)){let x={name:C,mode:511,uid:k.uid,gid:k.gid,size:0,mtime:k.mtime,type:"symlink",linkname:k.linkname??Si(E),uname:"",gname:"",devmajor:0,devminor:0};o.entries++,o.symlinks++,e.onEntry?.(x);for(let M of S(x))G.push(M);return!1}if(!Fr(k.mode))return!1;if(k.nlink>1){let x=`${k.dev}:${k.ino}`,M=a.get(x);if(M!==void 0&&M!==C){let L={name:C,mode:k.mode&4095,uid:k.uid,gid:k.gid,size:0,mtime:k.mtime,type:"hardlink",linkname:M,uname:"",gname:"",devmajor:0,devminor:0};for(let q of R(E))G.push(q);o.entries++,o.hardlinks++,e.onEntry?.(L);for(let q of S(L))G.push(q);return!1}a.set(x,C)}let W=k.size,v={name:C,mode:k.mode&4095,uid:k.uid,gid:k.gid,size:W,mtime:k.mtime,type:"file",linkname:"",uname:"",gname:"",devmajor:0,devminor:0};for(let x of R(E))G.push(x);o.entries++,o.files++,e.onEntry?.(v),e.onFileBytes?.(W),o.uncompressedBytes+=W;let F=Math.ceil(W/I)*I;if(!yr(v)){if(y+I>w)G.push(_());gr(v,p.subarray(y,y+I)),y+=I}else for(let x of S(v))G.push(x);if(F<=w){if(y+F>w)G.push(_());if(W){let x=d?performance.now():0,M=Br(E,zt);try{let L=0;while(L<W){let q=mo(M,p,y+L,W-L,null);if(!q)break;L+=q}}finally{Pr(M)}if(d)f+=performance.now()-x}y+=F}else{if(y)G.push(_());K=N(E,W),V=F-W}if(c>0&&++l%c===0){let x=globalThis.Bun;if(typeof x?.gc==="function")x.gc(!0)}return!1}let U=performance.now(),A=gi(r);u("nativeWalk",A!==void 0);let O=0,Z=0,z={},B=Object.entries(pi);if(A&&Mo(e)){u("nativeWalkEncode",!0);let E=()=>Buffer.allocUnsafe(1048576),k={},C={},W={};for(let x of[...r].sort()){if(n?.throwIfAborted(),H){if(s.has(x))continue;s.add(x)}let M=A.symbols.walkOpen(x,d,!0,e.deferLinkedPath!==void 0);if(M<0){if(M===-2||M===-20)continue;throw gt(M,x)}A.symbols.walkWorkspace(M,t);try{for(;;){let L=E(),q=A.symbols.walkNext(M,L,L.length);if(q===0)break;if(q<0)throw gt(q,x);b(q);let ne=0;while(ne+8<=q){let ue=L[ne],ie=L.readUInt32LE(ne+4),Ee=ne+8;if(Ee+ie>q)throw Error("Truncated native encode segment");if(ue===0){if(ie)yield L.subarray(Ee,Ee+ie)}else for(let St of Or(L.subarray(Ee,Ee+ie),ie)){let We=St.reason,Ws=d?performance.now():0;T(St.path,St);for(let sr of G)yield sr;if(K){for await(let sr of K)yield sr;if(V)yield Buffer.alloc(V)}if(y)yield _();if(k[We]=(k[We]??0)+1,C[We]=(C[We]??0)+St.size,d)W[We]=(W[We]??0)+performance.now()-Ws}ne=Ee+ie}}}finally{for(let[L,q]of B){let ne=A.symbols.walkCounter(M,q);z[L]=(z[L]??0)+ne}A.symbols.walkClose(M)}}let v=z.summaryBytes??0;if(v)e.onFileBytes?.(v);o.entries+=z.summaryEntries??0,o.files+=z.summaryFiles??0,o.directories+=z.summaryDirs??0,o.symlinks+=z.summarySymlinks??0,o.hardlinks+=z.summaryHardlinks??0,o.uncompressedBytes+=v;let F=["none","error","type","hardlink","meta","fd"];for(let[x,M]of Object.entries(k)){let L=F[Number(x)]??`reason${x}`;u(`fallback.${L}.count`,M),u(`fallback.${L}.bytes`,C[Number(x)]??0),u(`fallback.${L}.ms`,W[Number(x)]??0)}}else if(A){let E=Buffer.allocUnsafe(262144);for(let k of[...r].sort()){if(n?.throwIfAborted(),H){if(s.has(k))continue;s.add(k)}let C=A.symbols.walkOpen(k,d);if(C<0){if(C===-2||C===-20)continue;throw gt(C,k)}try{for(;;){let W=d?performance.now():0,v=A.symbols.walkNext(C,E,E.length);if(d)O+=performance.now()-W;if(v===0)break;if(v<0)throw gt(v,k);let F=d?performance.now():0,x=Or(E,v);if(d)Z+=performance.now()-F;for(let M of x){if(n?.throwIfAborted(),M.kind==="error")throw gt(-M.errno,M.path);T(M.path,M);for(let L of G)yield L;if(K){if(yield*K,V)yield Buffer.alloc(V)}}}}finally{if(d)for(let[W,v]of B)z[W]=(z[W]??0)+A.symbols.walkCounter(C,v);A.symbols.walkClose(C)}}}else{let E=[...r].sort().reverse();while(E.length>0){n?.throwIfAborted();let k=E.pop();if(H){if(s.has(k))continue;s.add(k)}let C;try{C=Ze(k)}catch(F){let x=F.code;if(x==="ENOENT"||x==="ENOTDIR")continue;throw F}let W=T(k,{mode:C.mode,size:C.size,uid:C.uid,gid:C.gid,mtime:_e(C),nlink:C.nlink,ino:C.ino,dev:C.dev});for(let F of G)yield F;if(K){if(yield*K,V)yield Buffer.alloc(V)}if(!W)continue;let v;try{v=yt(k)}catch(F){let x=F.code;if(x==="ENOENT"||x==="ENOTDIR"||x==="EACCES")continue;throw F}v.sort();for(let F=v.length-1;F>=0;F--)E.push(j.sep==="/"&&k!=="/"?`${k}/${v[F]}`:j.join(k,v[F]))}}if(d){u("nativeWalkFfiMs",O),u("nativeWalkDecodeMs",Z),u("saveReadMs",f),u("saveLargeReadMs",m);for(let[E,k]of Object.entries(z))u(`nativeWalk.${E}`,k)}if(y)yield p.subarray(0,y);if(e.emitEnd!==!1)yield Je;if(fe())u("iterativeWalkMs",performance.now()-U);e.onStats?.(o)}async function*Ro(e){let{workspace:t,roots:r,signal:n}=e,i=new Ci(Math.max(1,parseInt(process.env.FAST_CACHE_PREFETCH??String(ko),10))),s={entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0},a=Math.max(0,parseInt(process.env.FAST_CACHE_GC_EVERY??"0",10)),o=xi(),c=fe();if(o){yield*Wt(e);return}let l=0,d=performance.now(),f=0,m=(async()=>{let p=new Set,y=new Set,_=new Map,S=async(P)=>{n?.throwIfAborted();let R=j.resolve(P);if(y.has(R))return;y.add(R);let N;try{N=Ze(R)}catch(V){let T=V.code;if(T==="ENOENT"||T==="ENOTDIR")return;throw V}if(e.linkedFilesOnly&&!N.isFile())throw Error(`Hardlinked file changed type during save: ${R}`);if(e.deferLinkedPath&&N.nlink>1&&N.isFile()){e.deferLinkedPath(R);return}let H=Qe(R,t);if(p.has(H))return;if(p.add(H),N.isDirectory()){let T={name:H.endsWith("/")?H:`${H}/`,mode:N.mode&4095,uid:N.uid,gid:N.gid,size:0,mtime:_e(N),type:"dir",linkname:"",uname:"",gname:"",devmajor:0,devminor:0};s.entries++,s.directories++,e.onEntry?.(T),await i.push(T);let U;try{U=yt(R)}catch(A){let O=A.code;if(O==="ENOENT"||O==="ENOTDIR"||O==="EACCES")return;throw A}U.sort();for(let A of U)await S(j.join(R,A));return}if(N.isSymbolicLink()){let V=Si(R),T={name:H,mode:511,uid:N.uid,gid:N.gid,size:0,mtime:_e(N),type:"symlink",linkname:V,uname:"",gname:"",devmajor:0,devminor:0};s.entries++,s.symlinks++,e.onEntry?.(T),await i.push(T);return}if(!N.isFile())return;if(N.nlink>1){let V=`${N.dev}:${N.ino}`,T=_.get(V);if(T!==void 0){let U={name:H,mode:N.mode&4095,uid:N.uid,gid:N.gid,size:0,mtime:_e(N),type:"hardlink",linkname:T,uname:"",gname:"",devmajor:0,devminor:0};s.entries++,s.hardlinks++,e.onEntry?.(U),await i.push(U);return}_.set(V,H)}let G=N.size,K={name:H,mode:N.mode&4095,uid:N.uid,gid:N.gid,size:G,mtime:_e(N),type:"file",linkname:"",uname:"",gname:"",devmajor:0,devminor:0,absolute:R};if(G<=bo)if(o)if(c){let V=performance.now();K.data=ki(R),f+=performance.now()-V}else K.data=ki(R);else K.prefetch=xo(R),K.prefetch.catch(()=>{return});s.entries++,s.files++,e.onEntry?.(K),await i.push(K)};try{let P=[...r].sort();for(let R of P)await S(R);i.close(),u("producerMs",performance.now()-d),u("producerReadMs",f)}catch(P){throw i.close(P),P}})();function*h(p){let y=qe(p,{paxPrefix:j.basename(p.name)||"entry"});for(let _ of y.preamble)yield _;yield y.header}let g=async function*(p,y){if(y===0)return;let _=_i(p),S=y;for await(let P of _){n?.throwIfAborted();let R=P,N=Math.min(R.length,S);if(N>0)S-=N,yield N===R.length?R:R.subarray(0,N);if(S<=0)break}if(_.destroy?.(),await _.cancel?.().catch(()=>{return}),S>0){let P=Buffer.alloc(Math.min(S,1048576));while(S>0){let R=Math.min(S,P.length);S-=R,yield P.subarray(0,R)}}},b=0,w=performance.now();try{while(!0){let p=await i.shift();if(!p)break;n?.throwIfAborted();for(let S of h(p))yield S;if(p.type!=="file")continue;e.onFileBytes?.(p.size),s.uncompressedBytes+=p.size;let y=0;if(p.data){let S=p.data,P=Math.min(S.byteLength,p.size);if(P>0)y=P,yield P===S.byteLength?S:S.subarray(0,P)}else if(p.prefetch){let S=c?performance.now():0,P=await p.prefetch;if(c)b+=performance.now()-S;let R=Math.min(P.byteLength,p.size);if(R>0)y=R,yield R===P.byteLength?P:P.subarray(0,R)}else if(p.absolute)for await(let S of g(p.absolute,p.size))y+=S.byteLength,yield S;if(y<p.size){let S=p.size-y,P=Buffer.alloc(Math.min(S,1048576));while(S>0){let R=Math.min(S,P.length);S-=R,yield P.subarray(0,R)}}let _=p.size%I;if(_!==0)yield Buffer.alloc(I-_);if(a>0&&++l%a===0){let S=globalThis.Bun;if(typeof S?.gc==="function")S.gc(!0)}}if(e.emitEnd!==!1)yield Je;u("consumerMs",performance.now()-w),u("consumerReadMs",b),e.onStats?.(s)}finally{i.close(),await m.catch(()=>{return})}}function Ir(e,t,r){return Wt({workspace:e.workspace,roots:t,signal:e.signal,disjointRoots:!0,linkedFilesOnly:!0,reemitParentDirs:!0,emitEnd:!1,onEntry:e.onEntry,onStats:(n)=>$t(r,n)})}function No(){return{entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0}}function Ur(e){try{let t=JSON.parse(Ei(e,"utf8"));if(!Array.isArray(t.linkedPaths)||!t.stats)throw Error("Invalid fragment sidecar");return t}catch(t){throw Error(`Cannot read fragment metadata: ${e}`,{cause:t})}}function $t(e,t){e.entries+=t.entries,e.files+=t.files,e.directories+=t.directories,e.symlinks+=t.symlinks,e.hardlinks+=t.hardlinks,e.uncompressedBytes+=t.uncompressedBytes}function Oo(e){let t=0,r=[e];while(r.length>0){let n=r.pop(),i;try{i=Ze(n)}catch{continue}if(i.isDirectory()){let s;try{s=yt(n)}catch{continue}for(let a of s)r.push(j.join(n,a))}else if(i.isFile())t+=i.size}return t}function Li(e,t){let r=0,n=[...e];while(n.length>0){let i=n.pop(),s;try{s=Ze(i)}catch{continue}if(r+=1024,r>t)return!1;if(s.isDirectory()){let a;try{a=yt(i)}catch{continue}for(let o of a)n.push(j.join(i,o))}else if(s.isFile()){if(r+=s.size,r>t)return!1}}return!0}function Fo(e,t,r,n){let i=[],s=0;for(let a=0;a<r;a++){let o=r-a;if(o===1){i.push(e.slice(s));break}let c=0;for(let g=s;g<e.length;g++)c+=t[g]??0;let l=c/o,d=a===0&&n>0?l*Math.min(1,n):l,f=[],m=0,h=e.length-(o-1);while(s<h)if(f.push(e[s]),m+=t[s]??0,s++,m>=d)break;i.push(f)}return i}function wt(e){let t=e.roots[0];if(process.env.FAST_CACHE_FRAGMENT_READY!=="1")return null;if(process.env.FAST_CACHE_PARALLEL_SAVE==="0")return null;if(!t||process.platform!=="linux"&&process.platform!=="darwin"||e.roots.length!==1)return null;let r;try{r=Ze(t)}catch{return null}if(!r.isDirectory())return null;let n=yt(t).sort(),i=Math.max(2,parseInt(process.env.FAST_CACHE_PARALLEL_MIN_CHILDREN??"64",10));if(n.length<i)return null;let s=parseInt(process.env.FAST_CACHE_PARALLEL_WORKERS??"0",10),a=Math.min(s>0?s:Math.min(4,Math.max(1,go().length-1)),n.length);if(a<2)return null;let o=n.map((m)=>j.join(t,m)),c=Math.max(0,parseFloat(process.env.FAST_CACHE_FIRST_FRAME_FRACTION??"0.5")||0),l=process.env.FAST_CACHE_PARALLEL_BALANCE!=="0",d,f=[];if(l){let m=o.map(Oo);d=Fo(o,m,a,c);let h=new Map;o.forEach((g,b)=>h.set(g,m[b])),f=d.map((g)=>g.reduce((b,w)=>b+(h.get(w)??0),0))}else{let m=Math.ceil(n.length/a);d=[];for(let h=0;h<n.length;h+=m)d.push(o.slice(h,h+m))}return{root:t,rootStat:r,children:n,groups:d,estimatedBytes:f}}async function*Po(e,t){let r=t===void 0?wt(e):t;if(!r){yield*Ht(e);return}let{root:n,rootStat:i,groups:s}=r,a=fo(j.join(yo(),"fast-cache-frag-")),o=process.env.FAST_CACHE_FRAGMENT_SCRIPT||"",c=o?[o,"--write-fragment"]:["--write-fragment"],l=s.map((d,f)=>{let m=j.join(a,`${f}.tar`),h=j.join(a,`${f}.hardlinks.json`),g=po(process.execPath,[...c,m,e.workspace,...d],{env:{...process.env,FAST_CACHE_DEFERRED_HARDLINKS:h},stdio:["ignore","ignore","pipe"]}),b=[];g.stderr?.on("data",(p)=>b.push(p));let w=new Promise((p,y)=>{g.on("error",y),g.on("exit",(_)=>p(_??1))});return{child:g,output:m,sidecar:h,exited:w,stderr:b}});try{let d=Qe(n,e.workspace),f={name:d.endsWith("/")?d:`${d}/`,mode:i.mode&4095,uid:i.uid,gid:i.gid,size:0,mtime:_e(i),type:"dir",linkname:"",uname:"",gname:"",devmajor:0,devminor:0},m=qe(f,{paxPrefix:j.basename(f.name)||"entry"});for(let b of m.preamble)yield b;yield m.header;for(let b of l){let w=await b.exited;if(w!==0)throw Error(`Save fragment failed (${w}): ${Buffer.concat(b.stderr).toString("utf8").slice(-2e3)}`);let p=vi(b.output);for await(let y of p)yield y;bi(b.output,{force:!0})}let h=[],g=No();for(let b of l){let w=Ur(b.sidecar);$t(g,w.stats);for(let p of w.linkedPaths)h.push(p)}if(h.length)yield*Ir(e,h,g);if(g.entries++,g.directories+=1,e.emitEnd!==!1)yield Je;u("parallelFragments",s.length),u("deferredHardlinks",g.hardlinks),e.onStats?.(g)}finally{for(let d of l)if(d.child.exitCode===null)d.child.kill("SIGKILL");bi(a,{recursive:!0,force:!0})}}function Wr(e,t){if((process.platform==="linux"||process.platform==="darwin")&&e.roots.length===1&&process.env.FAST_CACHE_PARALLEL_SAVE!=="0")return Ai(Po(e,t));return Ht(e)}var bo=1048576,ko=64,Dr=61440,vo=16384,Eo=32768,So=40960,Ao,zt;var Yt=be(()=>{ae();yi();Pt();Ao=process.platform==="darwin"?{2:"ENOENT",12:"ENOMEM",13:"EACCES",20:"ENOTDIR",22:"EINVAL",24:"EMFILE",55:"ENOBUFS",62:"ELOOP",63:"ENAMETOOLONG"}:{2:"ENOENT",12:"ENOMEM",13:"EACCES",20:"ENOTDIR",22:"EINVAL",24:"EMFILE",36:"ENAMETOOLONG",40:"ELOOP",105:"ENOBUFS"};zt=wi.O_RDONLY|(wi.O_NOFOLLOW??0)});import{createWriteStream as Ad,writeFileSync as xd}from"node:fs";async function Is(e,t,r){let n=performance.now(),i=process.cpuUsage(),s=Ad(e,{highWaterMark:1048576}),a=process.env.FAST_CACHE_DEFERRED_HARDLINKS,o=[],c,l={workspace:t,roots:r,disjointRoots:!0,deferLinkedPath:a?(h)=>o.push(h):void 0,emitEnd:!1,onStats:(h)=>{c=h}},d=process.env.FAST_CACHE_FRAGMENT_COMPRESSION,f=Ht(l),m=d==="zstd"||d==="gzip"?Pe(f,d==="gzip"?"gzip":"zstd-without-long"):f;try{for await(let h of m)if(!s.write(h))await new Promise((g,b)=>{s.once("drain",g),s.once("error",b)})}finally{await new Promise((h,g)=>s.end((b)=>b?g(b):h()))}if(a){let h=process.cpuUsage(i);xd(a,JSON.stringify({linkedPaths:o,cpuUserMs:h.user/1e3,cpuSystemMs:h.system/1e3,wallMs:performance.now()-n,stats:c??{entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0}}))}}var Us=be(()=>{Yt();Be();he()});Se();ae();Se();ae();function Ys(){let e=process.env.GITHUB_SERVER_URL;if(!e)return!1;let t=new URL(e).hostname.toLowerCase();return t!=="github.com"&&![".ghe.com",".localhost"].some((r)=>t.endsWith(r))}function $e(){if(Ys())return"v1";return process.env.ACTIONS_CACHE_SERVICE_V2?"v2":"v1"}function Lt(){if($e()==="v2")return process.env.ACTIONS_RESULTS_URL||"";return process.env.ACTIONS_CACHE_URL||process.env.ACTIONS_RESULTS_URL||""}function Tt(e=process.env,t=process.platform){return t==="linux"&&e.GITHUB_ACTIONS==="true"&&e.RUNNER_ENVIRONMENT==="github-hosted"}function vn(e=process.env,t=process.platform){return t==="darwin"&&e.GITHUB_ACTIONS==="true"&&e.RUNNER_ENVIRONMENT==="github-hosted"}function En(e=process.env,t=process.platform){return t==="win32"&&e.GITHUB_ACTIONS==="true"&&e.RUNNER_ENVIRONMENT==="github-hosted"}function cr(){if($e()==="v2")return!!process.env.ACTIONS_RESULTS_URL;return!!process.env.ACTIONS_CACHE_URL}var Sn=["none","read","write","write-only"];function Ye(){return(process.env.ACTIONS_CACHE_MODE||"").trim().toLowerCase()}function Cn(e=Ye()){if(!Sn.includes(e))return!0;return e==="read"||e==="write"}function _n(e=Ye()){if(!Sn.includes(e))return!0;return e==="write"||e==="write-only"}function Le(){let e=process.env.ACTIONS_RUNTIME_TOKEN;if(!e)throw Error("Unable to get the ACTIONS_RUNTIME_TOKEN env variable");return e}Se();he();ye();ae();Be();import*as Qt from"node:path";ye();ae();Pt();import{spawnSync as Ea}from"node:child_process";import{chmodSync as Sa,closeSync as Jn,constants as Ce,fchmodSync as jn,futimesSync as Xn,lstatSync as vr,mkdirSync as Ca,openSync as Dt,realpathSync as Zn,unlinkSync as _a,utimesSync as Aa,writeSync as Qn,writevSync as xa}from"node:fs";import{link as La,lstat as je,lutimes as Ta,mkdir as Ma,open as Er,realpath as Sr,symlink as Ra,unlink as ht}from"node:fs/promises";import{availableParallelism as Na,cpus as Oa}from"node:os";import*as Y from"node:path";import{mkdtempSync as da,rmSync as la,writeFileSync as ua}from"node:fs";import{createRequire as fa}from"node:module";import{tmpdir as ha}from"node:os";import{join as Hn}from"node:path";import{Worker as ma}from"node:worker_threads";var wr=`// Linux x86-64 ABI. Compiled in memory by Bun's bundled TCC; no system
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
`;var zn=`// macOS implementation of the batched small-file writer. The batch layout is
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
`;var pa=fa(import.meta.url),ga=`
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
`,$n=16,Yn=16,ya=1,wa=2,br=2147483647;function Bt(e,t){if(!Number.isSafeInteger(e)||e<0||e>br-(t-1))throw Error("write batch too large");return e+t-1&~(t-1)}function Gn(e){return Number.isInteger(e)&&e>=0&&e<=4294967295}function Vn(){if(process.platform!=="linux"||process.arch!=="x64"||typeof Bun>"u")return;let e;try{let{cc:t}=pa("bun:ffi");e=da(Hn(ha(),"fast-cache-"));let r=Hn(e,"write.c");return ua(r,wr,{flag:"wx"}),t({source:r,symbols:{writeBatch:{args:["ptr","i32"],returns:"i32"}}})}catch{return}finally{if(e)la(e,{recursive:!0,force:!0})}}function Kn(e,t){let r=qn(t),n=Buffer.from(r),i=new DataView(r),s;try{s=e.symbols.writeBatch(n,r.byteLength)}catch{s=void 0}return{buffer:n,dataOffset:i.getUint32(4,!0),results:new Int32Array(r,i.getUint32(8,!0),t.length),status:s}}function qn(e){let t=e.length,r=0,n=0,i=0;for(let w of e){if(w.path.includes("\x00"))throw Error("write path contains NUL");if(!Number.isSafeInteger(w.size)||w.size<0||w.size>br)throw Error("invalid write job size");if(!Number.isInteger(w.mode)||w.mode<0||w.mode>65535)throw Error("invalid write job mode");let p=0;for(let y of w.chunks)if(p+=y.length,!Number.isSafeInteger(p)||p>w.size)throw Error("write job chunk size mismatch");if(p!==w.size)throw Error("write job chunk size mismatch");if(r+=Buffer.byteLength(w.path)+1,n+=w.size,n>br)throw Error("write batch too large");if(!Gn(w.mtime))i++}let s=$n+t*Yn,a=Bt(s+r,8),o=Bt(a+n,4),c=Bt(o+t*4,8),l=new ArrayBuffer(Bt(c+i*8,8)),d=new DataView(l),f=new Uint8Array(l),m=Buffer.from(l);d.setUint32(0,t,!0),d.setUint32(4,a,!0),d.setUint32(8,o,!0);let h=s,g=a,b=c;for(let w=0;w<t;w++){let p=e[w],y=$n+w*Yn,_=Buffer.byteLength(p.path),S=Gn(p.mtime);if(m.write(p.path,h,_,"utf8"),f[h+_]=0,d.setUint32(y,h,!0),d.setUint32(y+4,p.size,!0),d.setUint16(y+8,p.mode,!0),S)d.setUint16(y+10,p.size>0?ya:0,!0),d.setUint32(y+12,p.mtime,!0);else d.setUint16(y+10,wa,!0),d.setUint32(y+12,b,!0),d.setFloat64(b,p.mtime,!0),b+=8;h+=_+1;for(let P of p.chunks)f.set(P,g),g+=P.length;p.chunks.length=0}return l}var ba=1048576,ka=67108864,va=256;class kr{workers=[];queue=[];batchSize;maxPending;maxPendingBytes;capacityWaiters=[];pending=0;pendingBytes=0;closed=!1;diag;constructor(e,t={}){let r=t.wide===!0,n=Math.max(1,e);if(this.diag=process.env.FAST_CACHE_WRITE_DIAG==="1"?{workers:n,batchSize:0,enqueuedJobs:0,queueDepthMax:0,pendingMax:0,capacityWaits:0,capacityWaitMs:0,dispatchBatches:0,workerBatchCount:0,workerBatchMs:0,workerBatchMaxMs:0,workerFiles:0,workerJsFiles:0,workerNativeFiles:0,workerOverwrites:0,workerUnlinks:0,workerChmods:0,workerFutimens:0,workerCreateMs:0,workerWriteMs:0,workerMetaMs:0,workerCloseMs:0,postMessageMs:0,closeWaitMs:0}:void 0,this.batchSize=Math.max(1,t.batchSize??(r?va:process.platform==="linux"?64:32)),this.maxPending=Math.max(1,t.maxPending??(r?1024:256)),this.maxPendingBytes=r?ka:Number.POSITIVE_INFINITY,this.diag)this.diag.batchSize=this.batchSize;for(let i=0;i<n;i++)try{let s=process.env.FAST_CACHE_NATIVE_WRITE,a=new ma(ga,{eval:!0,workerData:typeof Bun>"u"?void 0:process.platform==="linux"&&process.arch==="x64"?s==="0"?void 0:wr:process.platform==="darwin"&&s==="1"?zn:void 0}),o={worker:a,busy:!1,dead:!1,jobs:[]};a.on("message",(l)=>{if(this.diag){if(o.dispatchStartedAt!==void 0){let m=performance.now()-o.dispatchStartedAt;this.diag.workerBatchCount++,this.diag.workerBatchMs+=m,this.diag.workerBatchMaxMs=Math.max(this.diag.workerBatchMaxMs,m),o.dispatchStartedAt=void 0}let f=l.__diag;if(f)this.diag.workerFiles+=f.files??0,this.diag.workerJsFiles+=f.jsFiles??0,this.diag.workerNativeFiles+=f.nativeFiles??0,this.diag.workerOverwrites+=f.overwrites??0,this.diag.workerUnlinks+=f.unlinks??0,this.diag.workerChmods+=f.chmods??0,this.diag.workerFutimens+=f.futimens??0,this.diag.workerCreateMs+=f.createMs??0,this.diag.workerWriteMs+=f.writeMs??0,this.diag.workerMetaMs+=f.metaMs??0,this.diag.workerCloseMs+=f.closeMs??0}let d=o.jobs;o.jobs=[],o.busy=!1;for(let f=0;f<d.length;f++){let m=l[f];d[f].onDone(m===void 0?void 0:Error(m)),this.pending--,this.pendingBytes-=d[f].job.size}this.wakeCapacity(),this.dispatch()});let c=(l)=>{o.dead=!0;for(let d of o.jobs)d.onDone(l),this.pending--,this.pendingBytes-=d.job.size;if(o.jobs=[],o.busy=!1,!this.available)this.failQueued(l);this.wakeCapacity(),this.dispatch()};a.on("error",c),a.on("exit",()=>c(Error("write worker exited"))),this.workers.push(o)}catch{break}}get available(){return!this.closed&&this.workers.some((e)=>!e.dead)}enqueue(e,t){if(!this.available){t(Error("write pool unavailable"));return}if(!this.hasCapacity(e.size))return this.waitForCapacity(e,t);if(this.pending++,this.pendingBytes+=e.size,this.queue.push({job:e,onDone:t}),this.diag)this.diag.enqueuedJobs++,this.diag.queueDepthMax=Math.max(this.diag.queueDepthMax,this.queue.length),this.diag.pendingMax=Math.max(this.diag.pendingMax,this.pending);this.dispatch()}hasCapacity(e){if(this.pending>=this.maxPending)return!1;return this.pending===0||this.pendingBytes+e<=this.maxPendingBytes}async waitForCapacity(e,t){while(this.available&&!this.hasCapacity(e.size))if(this.diag){let r=performance.now();this.diag.capacityWaits++,await new Promise((n)=>this.capacityWaiters.push({size:e.size,resolve:n})),this.diag.capacityWaitMs+=performance.now()-r}else await new Promise((r)=>this.capacityWaiters.push({size:e.size,resolve:r}));return this.enqueue(e,t)}wakeCapacity(){while(this.capacityWaiters.length>0&&this.hasCapacity(this.capacityWaiters[0].size))this.capacityWaiters.shift().resolve()}dispatch(){if(this.closed)return;for(let e of this.workers){if(e.busy||e.dead)continue;if(this.queue.length===0)return;let t=Math.min(this.batchSize,this.queue.length),r=0;for(let i=0;i<t;i++){let s=this.queue[i].job.size;if(i&&r+s>ba){t=i;break}r+=s}if(process.platform==="linux"&&t<this.queue.length){let i=this.queue[t].job.path,s=i.slice(0,i.lastIndexOf("/")+1),a=t;while(a>t/2&&this.queue[a-1].job.path.startsWith(s))a--;if(a>t/2)t=a}let n=this.queue.splice(0,t);if(e.busy=!0,e.jobs=n,this.diag)this.diag.dispatchBatches++,e.dispatchStartedAt=performance.now();try{let i=qn(n.map((s)=>s.job));if(this.diag){let s=performance.now();e.worker.postMessage(i,[i]),this.diag.postMessageMs+=performance.now()-s}else e.worker.postMessage(i,[i])}catch(i){if(this.diag)e.dispatchStartedAt=void 0;e.busy=!1,e.jobs=[];for(let s of n)s.onDone(i),this.pending--,this.pendingBytes-=s.job.size;this.wakeCapacity()}}}failQueued(e){for(let t of this.queue.splice(0))t.onDone(e),this.pending--,this.pendingBytes-=t.job.size}diagnostics(){return this.diag?{...this.diag}:void 0}async close(){let e=this.diag?performance.now():0;if(this.closed=!0,this.failQueued(Error("write pool closed")),this.wakeCapacity(),await Promise.allSettled(this.workers.map((t)=>t.worker.terminate())),this.diag)this.diag.closeWaitMs=performance.now()-e;this.workers.length=0}}var Cr=new Map,ei=!1;function _r(e){if(!ei)ei=!0,process.on("exit",()=>{for(let[n,i]of Cr)process.stderr.write(`leaked FileHandle fd=${n}
${i}
`)});let t=e.fd;Cr.set(t,Error(`opened fd ${t}`).stack??"");let r=e.close.bind(e);return e.close=async()=>(Cr.delete(t),r()),e}var Fa=16777216,It=Promise.resolve(),ti=64,Pa=128,ri=4e4,Ba=1048576,Ut=4194304,Da=4194304,Ia=/(?:^|\/)\.{1,2}(?:\/|$)|^\/|\/\/|\/$|\0/,Ar=Ce.O_NOFOLLOW??0,Ua=8,Wa="/usr/bin/chattr";function za(e,t){if(process.platform!=="linux")return{status:null,error:Error("chattr is only available on Linux")};let r=Ea(e,t,{stdio:"ignore",windowsHide:!0});return{status:r.status,error:r.error}}function mt(){return process.platform==="win32"}function Ha(e){let t=e.replace(/\//g,"\\");if(/^(\\\\[?.]\\)/.test(t)||t.includes("\\\\.\\"))return"Unsafe Windows device path";let r=t.split("\\");for(let n=0;n<r.length;n++){let i=r[n];if(!i||i==="."||i==="..")continue;if(i.endsWith(".")||i.endsWith(" "))return"Unsafe Windows path component";let s=n===0&&/^[a-zA-Z]:$/.test(i);if(!s&&i.includes(":"))return"Unsafe Windows path component";if(s)continue;let a=i.split(".")[0].toLowerCase();if(/^(con|prn|aux|nul|com[1-9]|lpt[1-9])$/.test(a))return"Reserved Windows device name"}return}function $a(e){let t=Y.resolve(e);if(mt())t=t.toLowerCase();return t}function le(e,t){let r=e,n=t;if(mt())r=r.toLowerCase(),n=n.toLowerCase();if(r===n)return!0;let i=n.endsWith(Y.sep)?n:`${n}${Y.sep}`;return r.startsWith(i)}class xr{destination;allowedRoots;concurrency;maxBuffered;umask;signal;onEntry;onWarning;deferDirectoryMetadata;blockedSymlinks;fastTar;onDeferredHardlink;state="header";remainder=Buffer.alloc(0);parsedBytes=0;currentFile;remainingData=0;remainingPadding=0;fileWritten=0;meta;pendingPax;globalPax=new Map;pendingLongName;pendingLongLink;activeFiles=0;pendingFiles=0;completedFiles=0;gcEvery=Math.max(0,parseInt(process.env.FAST_CACHE_GC_EVERY??"10000",10));bufferedBytes=0;slotWaiters=[];bufferWaiters=[];drainWaiters=[];firstError;dirSafe=new Set;lastDir="";lastDirSync="";dirPromises=new Map;symlinkParents=new Set;canonicalRootsPromise;canonicalRootsSyncCache;syncLimit;writeWorkers;writeWorkersAuto;wide=!1;archiveBytes;smallFiles=0;writePool;pendingHardlinks=[];hardlinkConcurrency;hardlinkSourceMs=0;hardlinkSafetyMs=0;hardlinkTargetPrepMs=0;hardlinkLinkMs=0;finishWriterWaitMs=0;finishHardlinkMs=0;finishDirMetaMs=0;openHandles=0;dirMeta=new Map;inlineJobs=[];inlineNative;inlineNativeChecked=!1;inlineFiles=0;inlineBytes=0;inlineHostCache;noatimeRoots;noatimeSpawn;onDirectoryCreated;noatimeCalls=0;noatimeWarned=!1;stats={entries:0,files:0,directories:0,symlinks:0,hardlinks:0,skipped:0,fileBytes:0,maxBufferedBytes:0,maxActiveFiles:0,inlineNativeFiles:0,noatimeRoots:0};constructor(e){this.destination=Y.resolve(e.destination);let t=[this.destination,...e.allowedRoots??[]].map($a);this.allowedRoots=[...new Set(t)],this.concurrency=Math.max(1,e.concurrency??64),this.maxBuffered=Math.max(1048576,e.maxBufferedBytes??134217728),this.umask=e.umask??process.umask(),this.signal=e.signal,this.onEntry=e.onEntry,this.onWarning=e.onWarning,this.deferDirectoryMetadata=e.deferDirectoryMetadata===!0,this.blockedSymlinks=(e.blockedSymlinks??[]).map((c)=>Y.isAbsolute(c)?Y.normalize(c):Y.resolve(this.destination,c)),this.fastTar=e.fastTar===!0,this.onDeferredHardlink=e.onDeferredHardlink;let r=parseInt(process.env.FAST_CACHE_HARDLINK_CONCURRENCY??"",10);this.hardlinkConcurrency=Number.isFinite(r)&&r>0?Math.min(64,Math.floor(r)):Math.min(32,this.concurrency);let n=e.noatimeRoots;this.noatimeRoots=n&&n.length>0?new Set(n.map((c)=>Y.resolve(c))):void 0,this.noatimeSpawn=e.noatimeSpawn??za,this.onDirectoryCreated=e.onDirectoryCreated;let i=process.platform==="win32"?4:process.platform==="darwin"?4:process.platform==="linux"?2:0,s=process.env.FAST_CACHE_WRITE_WORKERS;this.writeWorkersAuto=s===void 0||s==="auto";let a=Math.max(0,parseInt(s&&s!=="auto"?s:String(i),10));this.writeWorkers=a;let o=process.env.FAST_CACHE_SYNC_EXTRACT_LIMIT;this.syncLimit=o!==void 0?Math.max(0,parseInt(o,10)):a>0?262144:0}checkAllowedResolved(e,t){if(e.includes("\x00"))throw new D(`Tar entry contains a NUL byte: ${JSON.stringify(t)}`);if(mt()){if(/^[a-zA-Z]:/.test(t)||t.startsWith("//")||t.startsWith("\\\\")){if(!this.allowedRoots.some((r)=>le(e,r)))throw new D(`Tar entry escapes allowed roots: ${t}`)}}if(!this.allowedRoots.some((r)=>le(e,r)))throw new D(`Tar entry escapes allowed roots: ${t}`)}resolveEntryTarget(e){if(!e)throw new D("Tar entry has an empty name");if(mt()){let r=Ha(e);if(r)throw new D(`${r}: ${e}`)}let t;if(Y.sep==="/"&&this.destination!=="/"&&!Ia.test(e))t=`${this.destination}/${e}`;else{let r=mt()?e.replace(/\//g,"\\"):e;t=Y.isAbsolute(r)?Y.normalize(r):Y.resolve(this.destination,r),this.checkAllowedResolved(t,e)}for(let r of this.blockedSymlinks)if(t!==r&&le(t,r))throw new D(`Tar entry is below an archive symlink: ${e}`);return t}isBoundaryOrAncestor(e){if(le(this.destination,e))return!0;for(let t of this.allowedRoots)if(le(t,e))return!0;return!1}get openFileHandles(){return this.openHandles}writePoolDiagnostics(){return this.writePool?.diagnostics()}setFastTar(e){this.fastTar=e,this.refreshWide()}setArchiveBytes(e){this.archiveBytes=e,this.refreshWide()}adaptiveLargeFramed(){return this.writeWorkersAuto&&this.fastTar&&this.archiveBytes!==void 0&&this.archiveBytes>=Da&&process.platform==="linux"&&process.arch==="x64"&&typeof Bun<"u"&&Na()>=4}refreshWide(){this.wide=this.adaptiveLargeFramed()}workerCount(){if(!this.adaptiveLargeFramed())return this.writeWorkers;return Math.max(this.writeWorkers,4)}canonicalRoots(){return this.canonicalRootsPromise??=(async()=>{let e=[];for(let t of this.allowedRoots)try{e.push(await Sr(t))}catch{e.push(t)}return e})(),this.canonicalRootsPromise}canonicalRootsSync(){if(!this.canonicalRootsSyncCache){let e=[];for(let t of this.allowedRoots)try{e.push(Zn(t))}catch{e.push(t)}this.canonicalRootsSyncCache=e}return this.canonicalRootsSyncCache}ensureParentSync(e){if(!this.wide||Y.sep!=="/"){this.ensureDirSync(Y.dirname(e));return}let t=e.lastIndexOf("/");if(t<=0){this.ensureDirSync(Y.dirname(e));return}let r=e.slice(0,t);if(this.hasSymlinkAncestor(r))throw new D(`Refusing to write through archive-created symlink: ${r}`);if(r===this.lastDirSync)return;if(this.dirSafe.has(r)){this.lastDirSync=r;return}this.ensureDirSync(r)}hasSymlinkAncestor(e){if(this.symlinkParents.size===0)return!1;for(let t of this.symlinkParents)if(le(e,t))return!0;return!1}invalidateDirectoryState(e){let t=Y.resolve(e),r=(n)=>{let i=Y.resolve(n);return i===t||le(i,t)};for(let n of[...this.dirSafe])if(r(n))this.dirSafe.delete(n);if(this.lastDirSync&&r(this.lastDirSync))this.lastDirSync="";if(this.lastDir&&r(this.lastDir))this.lastDir="";for(let n of[...this.dirPromises.keys()])if(r(n))this.dirPromises.delete(n);for(let n of[...this.dirMeta.keys()])if(r(n))this.dirMeta.delete(n)}async drainPendingFiles(){this.flushInline();while(this.pendingFiles>0)await new Promise((e)=>this.drainWaiters.push(e))}maybeApplyNoatime(e){if(!this.noatimeRoots?.has(e))return;if(this.noatimeCalls>=Ua)return;this.noatimeCalls++;let t;try{t=this.noatimeSpawn(Wa,["+A",e])}catch(r){t={status:null,error:r}}if(t.error||t.status!==0){if(!this.noatimeWarned){this.noatimeWarned=!0;let r=t.error?.message??`chattr exited with ${t.status}`;this.onWarning?.(`Could not set no-atime on ${e}: ${r}`)}return}this.stats.noatimeRoots++}notifyDirectoryCreated(e){if(!this.onDirectoryCreated)return;try{this.onDirectoryCreated(e)}catch{}}ensureDirSync(e){if(e===this.lastDirSync&&!this.hasSymlinkAncestor(Y.resolve(e)))return;let t=Y.resolve(e);if(t===Y.parse(t).root){this.dirSafe.add(t),this.lastDirSync=e;return}if(this.hasSymlinkAncestor(t))throw new D(`Refusing to write through archive-created symlink: ${t}`);if(this.dirSafe.has(t)){this.lastDirSync=e;return}let r=Y.dirname(t);if(r!==t)this.ensureDirSync(r);try{Ca(t),this.dirSafe.add(t),this.lastDirSync=e,this.maybeApplyNoatime(t),this.notifyDirectoryCreated(t);return}catch(i){if(i.code!=="EEXIST")throw i}let n=vr(t);if(n.isSymbolicLink()){if(!this.isBoundaryOrAncestor(t)){let i=Zn(t);if(!this.canonicalRootsSync().some((s)=>le(i,s)))throw new D(`Directory symlink points outside allowed roots: ${t}`)}}else if(!n.isDirectory())throw new D(`Expected a directory at ${t}`);this.dirSafe.add(t),this.lastDirSync=e}async ensureDir(e){if(e===this.lastDir&&!this.hasSymlinkAncestor(Y.resolve(e)))return;let t=Y.resolve(e);if(t===Y.parse(t).root){this.dirSafe.add(t),this.lastDir=e;return}if(this.hasSymlinkAncestor(t))throw new D(`Refusing to write through archive-created symlink: ${t}`);if(this.dirSafe.has(t)){this.lastDir=e;return}let r=this.dirPromises.get(t);if(r)return r;let n=Y.dirname(t),i=(async()=>{if(n!==t)await this.ensureDir(n);try{await Ma(t),this.dirSafe.add(t),this.lastDir=e,this.maybeApplyNoatime(t),this.notifyDirectoryCreated(t);return}catch(a){if(a.code!=="EEXIST")throw a}let s=await je(t);if(s.isSymbolicLink()){if(!this.isBoundaryOrAncestor(t)){let a=await Sr(t);if(!(await this.canonicalRoots()).some((c)=>le(a,c)))throw new D(`Directory symlink points outside allowed roots: ${t}`)}}else if(!s.isDirectory())throw new D(`Expected a directory at ${t}`);this.dirSafe.add(t),this.lastDir=e})();this.dirPromises.set(t,i);try{await i}finally{this.dirPromises.delete(t)}}async acquireSlot(){while(this.activeFiles>=this.concurrency)await new Promise((e)=>this.slotWaiters.push(e));if(this.activeFiles++,this.activeFiles>this.stats.maxActiveFiles)this.stats.maxActiveFiles=this.activeFiles}releaseSlot(){this.activeFiles--,this.slotWaiters.shift()?.()}async throttle(){while(this.bufferedBytes>this.maxBuffered)await new Promise((e)=>this.bufferWaiters.push(e))}notifyWrite(e){if(this.bufferedBytes-=e,this.bufferedBytes>this.stats.maxBufferedBytes)this.stats.maxBufferedBytes=this.bufferedBytes;if(this.bufferedBytes<=this.maxBuffered){let t=this.bufferWaiters.splice(0);for(let r of t)r()}}fail(e){if(!this.firstError)this.firstError=e}pendingFileDone(){if(this.pendingFiles--,this.completedFiles++,this.gcEvery>0&&this.completedFiles%this.gcEvery===0&&typeof globalThis.Bun?.gc==="function")globalThis.Bun.gc(!0);if(this.pendingFiles===0){let e=this.drainWaiters.splice(0);for(let t of e)t()}}startFile(e,t){let r=(e.mode||420)&~this.umask,n={target:t,mode:r,mtime:e.mtime,size:e.size,chunks:[],buffered:0,written:0,needsChmod:!1,done:!1,sync:!1,ready:It,flushing:It};this.currentFile=n,this.fileWritten=0,this.remainingData=e.size,this.remainingPadding=(I-e.size%I)%I,this.pendingFiles++;let i=this.syncLimit>0&&e.size<=this.syncLimit;if(n.sync=i,i)return;let s=(async()=>{await this.ensureDir(Y.dirname(t)),await this.acquireSlot();let a=Ce.O_WRONLY|Ce.O_CREAT|Ce.O_EXCL|Ar;try{try{n.handle=_r(await Er(t,a,r)),this.openHandles++}catch(o){let c=o.code;if(c==="EEXIST"||c==="ELOOP"){let l=await je(t).catch(()=>{return});if(l?.isDirectory()&&!l.isSymbolicLink())throw new D(`Cannot replace directory with file: ${t}`);if(l)await ht(t),this.invalidateDirectoryState(t),n.handle=_r(await Er(t,a,r)),this.openHandles++;else n.handle=_r(await Er(t,a,r)),this.openHandles++}else throw o}if((r&3584)!==0)n.needsChmod=!0}catch(o){throw this.fail(o),this.releaseSlot(),this.pendingFileDone(),o}})();n.ready=s,s.catch(()=>{})}async flushJob(e){if(e.chunks.length===0)return;if(await e.ready,!e.handle)throw new D(`Failed to open ${e.target}`);let t=e.chunks;e.chunks=[];let r=e.buffered;e.buffered=0;try{if(t.length===1){let n=t[0];await e.handle.write(n,0,n.byteLength,null)}else{let n=e.handle;if(typeof n.writev==="function")await n.writev(t);else for(let i of t)await e.handle.write(i,0,i.byteLength,null)}}finally{this.notifyWrite(r)}}writeData(e){let t=this.currentFile;if(!t)throw new D("Tar data appeared without a file header");if(t.sync){t.chunks.push(e),t.buffered+=e.byteLength,t.written+=e.byteLength;return}return this.writeDataAsync(t,e)}async writeDataAsync(e,t){if(e.chunks.push(t),e.buffered+=t.byteLength,e.written+=t.byteLength,this.bufferedBytes+=t.byteLength,this.bufferedBytes>this.stats.maxBufferedBytes)this.stats.maxBufferedBytes=this.bufferedBytes;if(e.buffered>=4194304)e.flushing=e.flushing.then(()=>this.flushJob(e)),await e.flushing;if(this.bufferedBytes>this.maxBuffered)await this.throttle()}endFileData(){let e=this.currentFile;if(!e)return;if(this.currentFile=void 0,e.sync){if(e.written!==e.size){this.fail(new D(`Truncated data for ${e.target}: expected ${e.size}, got ${e.written}`)),this.pendingFileDone();return}if(this.writePool?.available){e.done=!0;try{return this.ensureParentSync(e.target),this.writePool.enqueue({path:e.target,chunks:e.chunks,size:e.size,mode:e.mode,mtime:e.mtime},this.workerDone)?.catch(this.workerDone)}catch(r){this.fail(r),this.pendingFileDone()}return}try{this.finishSyncFile(e)}catch(r){this.fail(r)}finally{this.pendingFileDone()}return}let t=(async()=>{await e.ready;try{if(await e.flushing,await this.flushJob(e),e.written!==e.size)throw new D(`Truncated data for ${e.target}: expected ${e.size}, got ${e.written}`);if(e.handle){if(e.needsChmod)await e.handle.chmod(e.mode);let r=e.mtime<0?new Date(e.mtime*1e3):e.mtime;await e.handle.utimes(r,r)}}finally{if(e.handle){let r=e.handle;e.handle=void 0,await r.close().catch(()=>{return}),this.openHandles--}}})().catch((r)=>{this.fail(r)}).finally(()=>{this.releaseSlot(),this.pendingFileDone()})}workerDone=(e)=>{if(e)this.fail(e);this.pendingFileDone()};finishSyncFile(e){if(e.done)return;if(e.done=!0,e.written!==e.size)throw new D(`Truncated data for ${e.target}: expected ${e.size}, got ${e.written}`);this.ensureParentSync(e.target);let t=Ce.O_WRONLY|Ce.O_CREAT|Ce.O_EXCL|Ar,r,n=!1;try{try{r=Dt(e.target,t,e.mode)}catch(i){let s=i.code;if(s!=="EEXIST"&&s!=="ELOOP")throw i;let a=(()=>{try{return vr(e.target)}catch{return}})();if(a?.isDirectory()&&!a.isSymbolicLink())throw new D(`Cannot replace directory with file: ${e.target}`);if(a)_a(e.target),this.invalidateDirectoryState(e.target),r=Dt(e.target,t,e.mode);else r=Dt(e.target,t,e.mode)}if((e.mode&3584)!==0)n=!0;try{if(e.chunks.length===1)Qn(r,e.chunks[0]);else if(e.chunks.length>1)try{xa(r,e.chunks)}catch(s){let a=s.code;if(a!=="ENOSYS"&&a!=="EINVAL"&&a!=="ENOTSUP")throw s;for(let o of e.chunks)Qn(r,o)}if(n)jn(r,e.mode);let i=e.mtime<0?new Date(e.mtime*1e3):e.mtime;Xn(r,i,i)}finally{Jn(r)}}catch(i){throw i}}inlineHost(){if(this.inlineHostCache===void 0)this.inlineHostCache=process.platform==="linux"&&process.arch==="x64"&&typeof Bun<"u"&&/intel/i.test(Oa()[0]?.model??"");return this.inlineHostCache}inlineEligible(){if(!this.fastTar||this.inlineFiles>=ri)return!1;let e=this.archiveBytes;if(e===void 0||e<=0||e>Ba)return!1;if(!this.writeWorkersAuto||this.syncLimit<=0)return!1;return this.inlineHost()}inlineNativeReady(){if(!this.inlineNativeChecked)this.inlineNativeChecked=!0,this.inlineNative=Vn();return this.inlineNative!==void 0}inlineEntry(e){return!this.onEntry&&e<=Ut&&this.inlineEligible()&&this.inlineNativeReady()}enqueueInline(e){if(this.inlineBytes>0&&this.inlineBytes+e.size>Ut)this.flushInline();if(this.inlineJobs.push(e),this.inlineBytes+=e.size,this.inlineFiles++,this.inlineBytes>=Ut||this.inlineJobs.length>=Pa||this.inlineFiles>=ri)this.flushInline()}finishInlineJob(e,t){this.finishSyncFile({target:e.path,mode:e.mode,mtime:e.mtime,size:e.size,chunks:[t],buffered:t.byteLength,written:e.size,needsChmod:!1,done:!1,sync:!0,ready:It,flushing:It})}flushInline(){let e=this.inlineJobs;if(e.length===0)return;this.inlineJobs=[],this.inlineBytes=0;let t;try{t=Kn(this.inlineNative,e)}catch(n){for(let i=0;i<e.length;i++)this.fail(n),this.pendingFileDone();return}if(t.status!==void 0&&t.status<0){let n=Error(`Invalid write batch layout (${t.status})`);for(let i=0;i<e.length;i++)this.fail(n),this.pendingFileDone();return}let r=t.dataOffset;for(let n=0;n<e.length;n++){let i=e[n],s=t.buffer.subarray(r,r+i.size);r+=i.size;let a=t.status===void 0?1:t.results[n];if(a===0){this.stats.inlineNativeFiles++,this.pendingFileDone();continue}if(a<0){this.fail(Error(`Cannot write ${i.path} (errno ${-a})`)),this.pendingFileDone();continue}try{this.finishInlineJob(i,s)}catch(o){this.fail(o)}this.pendingFileDone()}}async handleDirectory(e,t){if(this.syncLimit>0)this.ensureDirSync(t);else await this.ensureDir(t);if(this.stats.directories++,!this.deferDirectoryMetadata)this.dirMeta.set(t,{mode:e.mode,mtime:e.mtime})}async handleSymlink(e,t){if(await this.ensureDir(Y.dirname(t)),await this.drainPendingFiles(),this.isBoundaryOrAncestor(t))throw new D(`Cannot replace a trusted path boundary with symlink: ${t}`);try{let r=await je(t);if(r.isDirectory()&&!r.isSymbolicLink())throw new D(`Cannot replace directory with symlink: ${t}`);await ht(t),this.invalidateDirectoryState(t)}catch(r){if(r.code!=="ENOENT")throw r}await Ra(e.linkname,t);try{await Ta(t,e.mtime,e.mtime)}catch(r){let n=r.code;if(n!=="ENOSYS"&&n!=="EPERM"&&n!=="ENOTSUP")throw r}this.invalidateDirectoryState(t),this.symlinkParents.add(t),this.stats.symlinks++}async handleHardlink(e,t){let r=this.resolveEntryTarget(e.linkname);await this.ensureDir(Y.dirname(t)),this.pendingHardlinks.push({target:t,linkTarget:r}),this.stats.hardlinks++}async handleEntry(e){if(this.stats.entries++,this.onEntry?.(e),!this.fastTar&&e.sparse)throw new D(`Sparse tar entries are not supported: ${e.name}`);if(e.type==="pax"||e.type==="globalPax"||e.type==="longname"||e.type==="longlink")return;let t;try{t=this.resolveEntryTarget(e.name)}catch(r){throw r}switch(e.type){case"dir":await this.handleDirectory(e,t);return;case"symlink":await this.handleSymlink(e,t);return;case"hardlink":await this.handleHardlink(e,t);return;case"fifo":case"char":case"block":this.stats.skipped++,this.onWarning?.(`Skipping special file in cache archive: ${e.name}`);return;case"file":this.startFile(e,t),this.stats.files++;return}}beginMeta(e){if(e.size>Fa)throw new D(`Tar metadata entry is too large (${e.size} bytes)`);if(this.meta={entry:e,remaining:e.size,padding:(I-e.size%I)%I,chunks:[],collected:0},this.state=e.size===0?"header":"meta",e.size===0)this.applyMeta()}applyMeta(){let e=this.meta;if(!e)return;this.meta=void 0;let t=Buffer.concat(e.chunks,e.collected);switch(e.entry.type){case"globalPax":{for(let[r,n]of pr(t))this.globalPax.set(r,n);break}case"pax":{let r=new Map(this.globalPax);for(let[n,i]of pr(t))r.set(n,i);this.pendingPax=r;break}case"longname":this.pendingLongName=t.toString("utf8").replace(/\0.*$/s,"");break;case"longlink":this.pendingLongLink=t.toString("utf8").replace(/\0.*$/s,"");break}}consumeMeta(e){let t=this.meta,r=Math.min(t.remaining,e.byteLength);if(r>0)t.chunks.push(Buffer.from(e.subarray(0,r))),t.collected+=r,t.remaining-=r;if(t.remaining===0)this.applyMeta(),this.remainingPadding=(I-t.collected%I)%I,this.state=this.remainingPadding>0?"padding":"header"}beginEntryFromHeader(e,t){let n=Un(e,this.parsedBytes-I,!this.fastTar).entry;if(this.fastTar){if(n.type==="globalPax"||n.type==="longname"||n.type==="longlink")throw new D(`Fast archive contains unsupported metadata entry: ${n.type}`)}if(n.type==="pax"||n.type==="globalPax"||n.type==="longname"||n.type==="longlink"){this.beginMeta(n);return}if(this.pendingLongName!==void 0)n.name=this.pendingLongName;if(this.pendingLongLink!==void 0)n.linkname=this.pendingLongLink;if(this.pendingPax)n=Wn(n,this.pendingPax);if(this.pendingLongName=void 0,this.pendingLongLink=void 0,this.pendingPax=void 0,!this.fastTar&&n.type==="file"&&n.sparse)throw new D(`Sparse tar entries are not supported: ${n.name}`);if(this.remainingData=n.size,this.fileWritten=0,this.remainingPadding=(I-n.size%I)%I,n.type==="file"){this.startFile(n,this.resolveEntryTarget(n.name));let i=t-n.size-this.remainingPadding;if(!this.inlineEntry(n.size)&&!this.writePool&&this.writeWorkers>0&&this.currentFile?.sync&&(this.fastTar||++this.smallFiles>ti||i>ti*1024))this.writePool=new kr(this.workerCount(),this.wide?{wide:!0}:void 0);if(this.stats.entries++,this.onEntry?.(n),this.stats.files++,this.state=n.size>0?"data":"padding",n.size===0)return this.endFileData()}else return this.state="padding",this.handleEntry(n)}async write(e){if(this.firstError)throw this.firstError;if(this.state==="done")return;this.signal?.throwIfAborted();try{let t=Buffer.isBuffer(e)?e:Buffer.from(e.buffer,e.byteOffset,e.byteLength),r=0;if(this.remainder.length>0){let n=I-this.remainder.length;if(t.length<n){this.remainder=Buffer.concat([this.remainder,t]);return}let i=Buffer.concat([this.remainder,t.subarray(0,n)]);if(this.remainder=Buffer.alloc(0),r=n,this.parsedBytes+=I,mr(i)){this.state="done";return}if(this.inlineJobs.length>0)this.flushInline();let s=this.beginEntryFromHeader(i,t.length-r);if(s)await s}while(r<t.length){if(this.firstError)throw this.firstError;switch(this.state){case"header":{if(t.length-r<I){this.remainder=Buffer.from(t.subarray(r)),r=t.length;break}let i=!this.onEntry&&this.inlineEligible()&&this.inlineNativeReady();if(this.fastTar&&!this.onEntry&&!this.pendingPax&&(i||this.writePool?.available)&&t[r+156]===48&&!t[r+345]){let o=me(t,r+124,12),c=r+I+Math.ceil(o/I)*I,l=i&&o<=Ut;if(o>=0&&o<=this.syncLimit&&c<=t.length&&(l||this.writePool?.available)){let d=t.indexOf(0,r),f=t.toString("utf8",r,d<0?r+100:Math.min(r+100,d)),m=this.resolveEntryTarget(f);this.ensureParentSync(m);let h=me(t,r+100,8)&4095||420,g=me(t,r+136,12),b=t.subarray(r+I,r+I+o);if(this.stats.entries++,this.stats.files++,this.stats.fileBytes+=o,this.parsedBytes+=I,this.pendingFiles++,r=c,l){this.enqueueInline({path:m,chunks:[b],size:o,mode:h&~this.umask,mtime:g});break}let w=this.writePool.enqueue({path:m,chunks:[b],size:o,mode:h&~this.umask,mtime:g},this.workerDone);if(w)await w.catch(this.workerDone);break}}let s=t.subarray(r,r+I);if(r+=I,this.parsedBytes+=I,mr(s)){this.state="done";break}if(this.inlineJobs.length>0)this.flushInline();let a=this.beginEntryFromHeader(s,t.length-r);if(a)await a;break}case"meta":{let n=this.meta.remaining;this.consumeMeta(t.subarray(r));let i=n-(this.meta?.remaining??0);if(r+=i,i===0&&this.state==="meta")r=t.length;break}case"data":{let n=t.length-r,i=Math.min(n,this.remainingData);if(i>0){if(this.currentFile){let s=this.writeData(t.subarray(r,r+i));if(s)await s;this.stats.fileBytes+=i}this.remainingData-=i,this.fileWritten+=i,r+=i}if(this.bufferedBytes>this.maxBuffered)await this.throttle();if(this.remainingData===0){if(this.state=this.remainingPadding>0?"padding":"header",this.state==="header"){let s=this.endFileData();if(s)await s}}break}case"padding":{let n=Math.min(t.length-r,this.remainingPadding);if(r+=n,this.remainingPadding-=n,this.remainingPadding===0){if(this.state="header",this.currentFile){let i=this.endFileData();if(i)await i}}break}case"done":r=t.length;break}}if(this.remainder.length>0);}catch(t){throw await this.closeCurrentAndWait().catch(()=>{return}),t}}async closeCurrentAndWait(){if(this.flushInline(),this.currentFile)await this.endFileData();while(this.pendingFiles>0)await new Promise((e)=>this.drainWaiters.push(e));await this.writePool?.close()}async finish(){let e=this.remainder.length>0&&this.state!=="done",t=this.state==="data"&&this.remainingData>0,r=this.state==="padding"&&this.remainingPadding>0,n=this.state==="meta"&&this.meta&&this.meta.remaining>0;if(e||t||r||n){if(await this.closeCurrentAndWait(),e)throw new D(`Truncated tar header (${this.remainder.length} trailing bytes)`);if(t)throw new D(`Truncated tar data (${this.remainingData} bytes missing)`);if(r)throw new D(`Truncated tar padding (${this.remainingPadding} bytes missing)`);throw new D(`Truncated tar metadata (${this.meta?.remaining??0} bytes missing)`)}let i=performance.now();await this.closeCurrentAndWait(),this.finishWriterWaitMs=performance.now()-i;let s=performance.now();await this.resolveHardlinks(),this.finishHardlinkMs=performance.now()-s;let a=performance.now();if(this.applyDirectoryMetadata(),this.finishDirMetaMs=performance.now()-a,fe())u("finishWriterWaitMs",this.finishWriterWaitMs),u("finishHardlinkMs",this.finishHardlinkMs),u("finishDirMetaMs",this.finishDirMetaMs),u("hardlinkSourceMs",this.hardlinkSourceMs),u("hardlinkSafetyMs",this.hardlinkSafetyMs),u("hardlinkTargetPrepMs",this.hardlinkTargetPrepMs),u("hardlinkLinkMs",this.hardlinkLinkMs),u("hardlinkCount",this.pendingHardlinks.length),u("hardlinkConcurrency",this.hardlinkConcurrency);if(this.firstError)throw this.firstError;return this.stats}async checkHardlinkSource(e){let t=performance.now();for(let a of[...this.blockedSymlinks,...this.symlinkParents])if(le(e,a))throw new D(`Hardlink target is below an archive symlink: ${e}`);let r;try{r=await Sr(e)}catch(a){if(a.code==="ENOENT")return this.hardlinkSafetyMs+=performance.now()-t,{status:"missing"};throw a}if(!(await this.canonicalRoots()).some((a)=>le(r,a)))throw new D(`Hardlink target escapes allowed roots: ${e}`);this.hardlinkSafetyMs+=performance.now()-t;let i=performance.now(),s;try{s=await je(e,{bigint:!0})}catch(a){if(a.code==="ENOENT")return this.hardlinkSourceMs+=performance.now()-i,{status:"missing"};throw a}if(s.isSymbolicLink()||!s.isFile())throw new D(`Hardlink source is not a regular file: ${e}`);return this.hardlinkSourceMs+=performance.now()-i,{status:"ok",dev:s.dev,ino:s.ino}}hardlinkPathsConflict(e,t){return e===t||le(e,t)||le(t,e)}hardlinksConflict(e,t){return this.hardlinkPathsConflict(e.target,t.target)||this.hardlinkPathsConflict(e.target,t.linkTarget)||this.hardlinkPathsConflict(t.target,e.linkTarget)}async resolveOneHardlink(e){try{let t=await this.checkHardlinkSource(e.linkTarget);if(t.status==="missing")return{status:"missing"};let r=performance.now();await this.ensureDir(Y.dirname(e.target));try{let s=await je(e.target);if(s.isDirectory()&&!s.isSymbolicLink())throw new D(`Cannot replace directory with hardlink: ${e.target}`);await ht(e.target),this.invalidateDirectoryState(e.target)}catch(s){if(s.code!=="ENOENT")throw s}this.hardlinkTargetPrepMs+=performance.now()-r;let n=performance.now();await La(e.linkTarget,e.target);let i;try{i=await je(e.target,{bigint:!0})}catch(s){throw await ht(e.target).catch(()=>{return}),s}if(i.isSymbolicLink()||!i.isFile()||i.dev!==t.dev||i.ino!==t.ino)throw await ht(e.target).catch(()=>{return}),new D(`Hardlink source changed while linking: ${e.linkTarget}`);return this.hardlinkLinkMs+=performance.now()-n,{status:"linked"}}catch(t){if(t.code==="ENOENT")return{status:"missing"};return{status:"error",error:t}}}async resolveHardlinks(){let e=this.pendingHardlinks,t=!0;while(e.length>0&&t){t=!1;let r=Array(e.length),n=[],i=0,s=-1,a,o=(l,d)=>{let f={index:l,item:d,promise:Promise.resolve()};f.promise=this.resolveOneHardlink(d).then((m)=>{if(r[l]=m,m.status==="error"){if(s<0||l<s)s=l,a=m.error}let h=n.indexOf(f);if(h>=0)n.splice(h,1)}),n.push(f)};try{while(i<e.length||n.length>0){while(i<e.length&&n.length<this.hardlinkConcurrency&&s<0){let l=e[i];if(n.some((d)=>this.hardlinksConflict(d.item,l)))break;o(i,l),i++}if(n.length===0)break;await Promise.race(n.map((l)=>l.promise))}}finally{if(n.length>0)await Promise.all(n.map((l)=>l.promise))}if(a)throw a;let c=[];for(let l=0;l<e.length;l++){let d=r[l];if(!d||d.status==="missing")c.push(e[l]);else if(d.status==="linked")t=!0}e=c}if(e.length>0){if(this.onDeferredHardlink){for(let r of e)this.onDeferredHardlink(r.target,r.linkTarget);return}throw new D(`Unresolved hardlink targets: ${e.map((r)=>r.target).join(", ")}`)}}applyDirectoryMetadata(){let e=[...this.dirMeta].sort((t,r)=>r[0].length-t[0].length);for(let[t,r]of e)try{let n=(r.mode||493)&~this.umask,i=new Date(r.mtime*1e3),s=vr(t);if(s.isSymbolicLink())continue;if(Y.sep!=="/"||!s.isDirectory()){if(Y.sep!=="/"){Sa(t,n),Aa(t,i,i);continue}throw new D(`Expected a directory at ${t}`)}let a=Dt(t,Ce.O_RDONLY|(Ce.O_DIRECTORY??0)|Ar);try{jn(a,n),Xn(a,i,i)}finally{Jn(a)}}catch(n){if(n.code!=="ENOENT")throw n}}}ye();import{constants as Lr}from"node:fs";import{readdir as Ya,realpath as Ga,stat as ni}from"node:fs/promises";import*as Mr from"node:os";import*as J from"node:path";var Va=/[*?[]/;function Xe(){let e=process.env.GITHUB_WORKSPACE;return e?J.resolve(e):process.cwd()}function Ka(e){if(e==="~")return Mr.homedir();if(e.startsWith("~/")||e.startsWith("~\\"))return J.join(Mr.homedir(),e.slice(2));return e}function ii(e){let t=e.trim();if(!t)return t;t=Ka(t);let r=t.split(/[\\/]+/);for(let n=0;n<r.length;n++){if(r[n]==="..")throw new ce(`Invalid pattern '${e}'. Relative pathing '.' and '..' is not allowed.`);if(r[n]==="."&&n!==0)throw new ce(`Invalid pattern '${e}'. Relative pathing '.' and '..' is not allowed.`)}return t}function si(e){let t=e.trim(),r=!1;while(t.startsWith("!"))r=!r,t=t.slice(1).trim();return{negate:r,value:t}}function ai(e,t){return J.isAbsolute(e)?J.normalize(e):J.resolve(t,e)}function oi(e){return Va.test(e)}function qa(e,t){let r=ai(ii(e),t),n=J.parse(r),s=r.slice(n.root.length).split(J.sep).filter(Boolean),a=[];for(let o of s){if(oi(o))break;a.push(o)}return a.length>0?J.join(n.root,...a):n.root}function Rr(e,t=Xe()){let r=new Set([J.resolve(t)]);for(let n of e){let{negate:i,value:s}=si(n);if(i||!s||s.startsWith("#"))continue;try{r.add(J.resolve(qa(s,t)))}catch{}}return[...r]}function Ja(e){let t=e.replace(/\\/g,"/"),r="";for(let n=0;n<t.length;n++){let i=t[n];if(i==="*")if(t[n+1]==="*")if(n++,t[n+1]==="/")n++,r+="(?:.*/)?";else r+=".*";else r+="[^/]*";else if(i==="?")r+="[^/]";else if(i==="["){let s=n+1;if(t[s]==="!"||t[s]==="^")s++;if(t[s]==="]")s++;while(s<t.length&&t[s]!=="]")s++;if(s>=t.length)r+="\\[";else{let a=t.slice(n+1,s);if(a.startsWith("!"))a=`^${a.slice(1)}`;r+=`[${a}]`,n=s}}else if("\\^$+.|(){}".includes(i))r+=`\\${i}`;else r+=i}return new RegExp(`^${r}$`)}function ci(e,t){let r=e.replace(/\\/g,"/"),n=t.replace(/\\/g,"/"),i=globalThis.Bun;if(i?.Glob)try{return new i.Glob(r).match(n)}catch{}return Ja(r).test(n)}async function ja(e,t){let r=globalThis.Bun;if(!r?.Glob)return Xa(e,t);let n=[],i=new r.Glob(e);for await(let s of i.scan({cwd:t,dot:!0,onlyFiles:!1,followSymlinks:!1,absolute:!1}))n.push(s);return n}async function di(e,t,r,n,i){i?.throwIfAborted();let s;try{s=await Ga(e)}catch{s=e}if(n.has(s))return;n.add(s);let a;try{a=await Ya(e,{withFileTypes:!0})}catch{return}for(let o of a){let c=J.join(e,o.name),l=J.relative(e,c).split(J.sep).join("/");if(ci(t,l))r.push(c);if(o.isDirectory())await di(c,t,r,n,i)}}async function Xa(e,t){let r=[];return await di(t,e.split(J.sep).join("/"),r,new Set),r}async function Tr(e){try{return await ni(e),!0}catch{return!1}}async function li(e,t=Xe(),r){let n=[],i=[];for(let c of e){if(!c)continue;let l=c.trim();if(!l||l.startsWith("#"))continue;let{negate:d,value:f}=si(l);if(!f)continue;let m=ii(f),h=ai(m,t);if(d)i.push(h);else n.push(h)}let s=new Set;for(let c of n){r?.throwIfAborted();let l=J.parse(c),f=c.slice(l.root.length).split(J.sep).filter(Boolean),m=0;for(let p of f){if(oi(p))break;m++}let h=m>0?J.join(l.root,...f.slice(0,m)):l.root;if(m===f.length){if(await Tr(h))s.add(h);continue}let g=f.slice(m).join("/")||"**",b;try{b=await ni(h)}catch{continue}if(!b.isDirectory())continue;let w=await ja(g,h);for(let p of w){let y=J.resolve(h,p);if(await Tr(y))s.add(y)}if(/(^|\/)\*\*$/.test(g)&&await Tr(h))s.add(h)}let a=[];for(let c of[...s].sort()){let l=!1;for(let d of i)if(ci(d,c)){l=!0;break}if(!l)a.push(c)}let o=a.map((c)=>{let l=J.relative(t,c);return l===""?".":l.split(J.sep).join("/")});return{roots:a,names:o,workspace:t}}var gl=Lr.S_IXUSR|Lr.S_IXGRP|Lr.S_IXOTH;he();ae();Be();Pt();Yt();import{createReadStream as Ti,createWriteStream as Bo,mkdtempSync as Do,rmSync as Mi,statSync as Gt}from"node:fs";import{pipeline as Io}from"node:stream/promises";import{spawn as Uo}from"node:child_process";import*as Ie from"node:path";import{tmpdir as Wo}from"node:os";function zo(){return{entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0}}function Ho(e){let t=Buffer.allocUnsafe(8+e.byteLength);return t.writeUInt32LE(407710288,0),t.writeUInt32LE(e.byteLength,4),Buffer.from(e).copy(t,8),t}function ke(e){return Ho(Buffer.from(JSON.stringify(e),"utf8"))}var Vt=new Uint8Array([81,42,77,24,0,0,0,0]);function zr(e){return e.byteLength>=4&&e[0]===80&&e[1]===42&&e[2]===77&&e[3]===24}function Ni(e){return zr(e)||e.byteLength>=4&&e[0]===81&&e[1]===42&&e[2]===77&&e[3]===24}async function Ri(e,t){async function*r(){yield*e}let n=[];for await(let i of Pe(r(),t))n.push(Buffer.from(i));return Buffer.concat(n)}function $o(e,t){let r=Qe(t.root,e.workspace);return{name:r.endsWith("/")?r:`${r}/`,mode:t.rootStat.mode&4095,uid:t.rootStat.uid,gid:t.rootStat.gid,size:0,mtime:_e(t.rootStat),type:"dir",linkname:"",uname:"",gname:"",devmajor:0,devminor:0}}function Yo(e){let t=qe(e,{paxPrefix:Ie.basename(e.name)||"entry"});return[...t.preamble,t.header]}function Oi(e,t,r){if(t==="gzip")return;let n=r===void 0?wt(e):r;if(!n)return;return Go(e,n)}async function*Go(e,t){let r=$o(e,t),n=Do(Ie.join(Wo(),"fast-cache-frame-")),i=process.env.FAST_CACHE_FRAGMENT_SCRIPT||"",s=i?[i,"--write-fragment"]:["--write-fragment"],a=t.groups.map((A,O)=>({index:O,group:A,output:Ie.join(n,`${O}.zst`),sidecar:Ie.join(n,`${O}.json`),stderr:[],settledBytes:0,readBytes:0,removed:!1,started:!1})),o=zo(),c=[],l=0,d=0,f=0,m=4194304,h=0,g=0,b=0,w=0,p=0,y=0,_=0,S=0,P=0,R=[];function N(){if(!fe())return;let A=0;for(let O of a){if(O.removed)continue;try{A+=Gt(O.output).size}catch{}}if(w++,A<=b)return;b=A;try{let O=process.memoryUsage();p=O.heapUsed,y=O.arrayBuffers,_=O.external,S=O.rss}catch{}}let H=Math.max(1,Math.min(a.length,parseInt(process.env.FAST_CACHE_FRAGMENT_CONCURRENCY??"0",10)||a.length)),G=0,K=0,V=0,T=!1;function U(){while(!T&&V<a.length&&G<H){let A=a[V++];if(A.started=!0,G++,G>K)K=G;let O=Uo(process.execPath,[...s,A.output,e.workspace,...A.group],{env:{...process.env,FAST_CACHE_FRAGMENT_COMPRESSION:"zstd",FAST_CACHE_ZSTD_WORKERS:"0",FAST_CACHE_DEFERRED_HARDLINKS:A.sidecar},stdio:["ignore","ignore","pipe"]});A.child=O,O.stderr?.on("data",(z)=>A.stderr.push(z));let Z=new Promise((z,B)=>{O.on("error",B),O.on("exit",(E)=>z(E??1))});A.exited=Z,Z.then((z)=>{if(G--,z!==0)T=!0;else{try{A.settledBytes=Gt(A.output).size}catch{A.settledBytes=0}if(h+=A.settledBytes,R.push(A.settledBytes),d+=A.settledBytes,d>f)f=d;N()}U()}).catch(()=>{G--,T=!0,U()})}}U();try{yield ke({t:"FCA",v:1});let O=await Ri(Yo(r),"zstd-without-long");yield ke({t:"f",k:"root",n:O.byteLength}),yield O;for(let E of a){U();let k=E.exited;if(!k)throw Error(`Save fragment ${E.index} was never started`);let C=await k;if(C!==0)throw Error(`Save fragment failed (${C}): ${Buffer.concat(E.stderr).toString("utf8").slice(-2e3)}`);let W=Ur(E.sidecar);$t(o,W.stats),l+=(W.cpuUserMs??0)+(W.cpuSystemMs??0);for(let L of W.linkedPaths)c.push(L);d-=E.settledBytes,E.settledBytes=0;let v=Gt(E.output).size;yield ke({t:"f",k:"fragment",n:v}),N();let x=Ti(E.output),M=0;for await(let L of x){if(g+=L.byteLength,E.readBytes+=L.byteLength,L.byteLength>P)P=L.byteLength;if(M+=L.byteLength,M>=m)M=0,N();yield L}E.removed=!0,Mi(E.output,{force:!0}),N()}if(c.length){let E=Ir(e,c,o),k=Ie.join(n,"linked.zst");await Io(Pe(E,"zstd-without-long"),Bo(k)),yield ke({t:"f",k:"links",n:Gt(k).size}),yield*Ti(k)}let z=await Ri([Je],"zstd-without-long");yield ke({t:"f",k:"tail",n:z.byteLength}),yield z,o.entries++,o.directories+=1,re("archive.uncompressed",o.uncompressedBytes),e.onFileBytes?.(o.uncompressedBytes),yield ke({t:"end"}),u("parallelFragments",t.groups.length),u("frameEstimatedBytes",t.estimatedBytes),u("frameConcurrencyLimit",H),u("frameConcurrencyMax",K),u("deferredHardlinks",o.hardlinks),u("framedArchive",!0),u("frameWorkerCpuMs",l),u("frameOrderWaitMaxBytes",f),u("frameSpoolWrittenBytes",h),u("frameSpoolReadBytes",g),u("frameSpoolMaxBytes",b),u("frameSpoolSamples",w),u("frameSpoolMaxHeapUsedBytes",p),u("frameSpoolMaxArrayBuffersBytes",y),u("frameSpoolMaxExternalBytes",_),u("frameSpoolMaxRssBytes",S),u("frameSpoolMaxReadChunkBytes",P),u("frameSpoolFragmentBytes",R),e.onStats?.(o)}finally{for(let A of a)if(A.child&&A.child.exitCode===null)A.child.kill("SIGKILL");Mi(n,{recursive:!0,force:!0})}}ae();Be();class Fi{buffer=Buffer.alloc(0);iterator;constructor(e,t){this.iterator=async function*(){if(e.byteLength>0)yield e;yield*t}()[Symbol.asyncIterator]()}async read(e){while(this.buffer.byteLength<e){let r=await this.iterator.next();if(r.done)throw Error(`Framed archive ended ${e-this.buffer.byteLength} bytes early`);this.buffer=Buffer.concat([this.buffer,Buffer.from(r.value)])}let t=this.buffer.subarray(0,e);return this.buffer=this.buffer.subarray(e),t}async*take(e){let t=e;while(t>0){if(this.buffer.byteLength===0){let n=await this.iterator.next();if(n.done)throw Error(`Framed archive ended ${t} bytes early`);this.buffer=Buffer.from(n.value)}let r=Math.min(t,this.buffer.byteLength);yield this.buffer.subarray(0,r),this.buffer=this.buffer.subarray(r),t-=r}}async readExact(e){let t=Buffer.allocUnsafe(e),r=0;while(r<e){if(this.buffer.byteLength===0){let i=await this.iterator.next();if(i.done)throw Error(`Framed archive ended ${e-r} bytes early`);this.buffer=Buffer.from(i.value)}let n=Math.min(e-r,this.buffer.byteLength);this.buffer.copy(t,r,0,n),this.buffer=this.buffer.subarray(n),r+=n}return t}async drain(){this.buffer=Buffer.alloc(0);while(!(await this.iterator.next()).done);}}async function Vo(e){let t=await e.read(8),r=t.readUInt32LE(0);if(r<407710288||r>407710303)throw Error(`Expected a skippable frame, got magic 0x${r.toString(16)}`);let n=t.readUInt32LE(4);if(n>16777216)throw Error(`Framed archive metadata is too large: ${n} bytes`);let i=await e.read(n);return JSON.parse(i.toString("utf8"))}async function Ko(e,t){let r=Nt("zstd");if(!r)throw Error("Frame is not zstd compressed");let n=(async()=>{for await(let i of r)re("decompressed",i.byteLength),await t.write(i)})();n.catch((i)=>r.destroy(i));try{for await(let i of e)if(!r.write(i))await Ve(r);r.end(),await n}catch(i){throw r.destroy(i),await n.catch(()=>{return}),i}}async function Pi(e,t,r){let n=new Fi(e,t);while(!0){let i=await Vo(n);if(i.t==="f"){if(typeof i.n!=="number"||i.n<0)throw Error("Framed archive has an invalid frame length");await Ko(n.take(i.n),r);continue}if(i.t==="FCA")continue;await n.drain();return}}he();import{createHash as qo}from"node:crypto";import{accessSync as Jo,constants as jo,statSync as Xo}from"node:fs";import*as Bi from"node:path";function Zo(e){let t=globalThis.Bun?.CryptoHasher;if(t)try{return new t("sha256").update(e).digest("hex")}catch{}return qo("sha256").update(e).digest("hex")}function et(e,t,r=!1,n=process.platform){let i=e.slice();if(t)i.push(t);if(n==="win32"&&!r)i.push("windows-only");return i.push(An),Zo(i.join("|"))}function Qo(e){let t=process.env.PATH??"",r=process.platform==="win32"?";":":",n=process.platform==="win32"?(process.env.PATHEXT??".EXE;.CMD;.BAT;.COM").split(";"):[""];for(let i of t.split(r)){if(!i)continue;for(let s of n){let a=Bi.join(i,`${e}${s}`);try{if(!Xo(a).isFile())continue;if(process.platform!=="win32")Jo(a,jo.X_OK);return a}catch{}}}return}function Kt(){let e=(process.env.FAST_CACHE_COMPRESSION??"").trim().toLowerCase();if(e==="gzip")return"gzip";if(e==="zstd"||e==="zstd-without-long")return"zstd-without-long";let t=globalThis.Bun?.which;if(typeof t==="function")try{if(t("zstd"))return"zstd-without-long";return"gzip"}catch{}return Qo("zstd")?"zstd-without-long":"gzip"}he();ye();Se();Se();he();ye();ae();ae();import*as Jt from"node:https";import*as Wi from"node:tls";var ec=[8,0,3,6,19,31,12,4,11,14,5,32,2,10,7,13,15,30,1,18,9,16,17],Hr=ec.map((e)=>`productionresultssa${e}.blob.core.windows.net`),Di=0,tc=50,rc=120,nc=3e3,ic=3e4;function Ii(){let e=process.env.FAST_CACHE_PRECONNECT_COUNT,t=e===void 0?Di:Number(e);if(!Number.isFinite(t))return Hr.slice(0,Di);return Hr.slice(0,Math.max(0,Math.min(Hr.length,Math.floor(t))))}function zi(){let e=Number(process.env.FAST_CACHE_PRECONNECT_WAIT_MS);return Number.isFinite(e)&&e>=0?e:rc}var ve=!1,$r=0,tt=0,we,Me,rt,qt=[],bt=0,Ui=0;function sc(){if(process.platform==="win32")return!0;if(process.env.FAST_CACHE_PRECONNECT==="0")return!0;for(let e of["HTTPS_PROXY","https_proxy","HTTP_PROXY","http_proxy","ALL_PROXY","all_proxy"])if(process.env[e])return!0;if(typeof Bun>"u"||typeof Bun.connect!=="function")return!0;return!1}function ac(){let e=Number(process.env.FAST_CACHE_PRECONNECT_THRESHOLD_MS);return Number.isFinite(e)&&e>=0?e:tc}function oc(e,t){let r=performance.now();return new Promise((n,i)=>{let s=!1,a=setTimeout(()=>{if(s)return;s=!0,i(Error("TCP probe timed out"))},3e3);a.unref?.();let o=Bun.connect;o({hostname:e,port:t,socket:{open(c){if(s)return;s=!0,clearTimeout(a);let l=performance.now()-r;try{if(typeof c.end==="function")c.end();else c.terminate?.()}catch{}n(l)},data(){},close(){},error(){}}}).catch((c)=>{if(s)return;s=!0,clearTimeout(a),i(c)})})}function kt(e){if(e.timer)clearTimeout(e.timer),e.timer=void 0;try{e.socket.destroy()}catch{}}function Yr(){if(rt)clearTimeout(rt),rt=void 0;qt=[]}function cc(e,t,r){let n=Wi.connect({host:e,port:443,servername:e,rejectUnauthorized:!0,ALPNProtocols:["http/1.1"]}),i={host:e,socket:n,ready:Promise.resolve()};i.ready=new Promise((s,a)=>{i.timer=setTimeout(()=>{if(i.readyMs!==void 0||i.error)return;i.error="preconnect timed out",kt(i),a(Error(i.error))},nc),i.timer.unref?.(),n.once("secureConnect",()=>{if(i.error)return;if(i.timer)clearTimeout(i.timer),i.timer=void 0;i.readyMs=performance.now()-r,s()}),n.once("error",(o)=>{if(i.error)return;if(i.timer)clearTimeout(i.timer),i.timer=void 0;i.error=String(o),a(o)})}),i.ready.catch(()=>{return}),n.on("error",()=>{return}),t.set(e,i),bt++,u("uploadPreconnectLaunched",bt)}function dc(e){let t=new Map,r=performance.now();Ui=e.length,bt=0,qt=e.slice(),u("uploadPreconnectPlanned",Ui),u("uploadPreconnectLaunched",0);let n=Number(process.env.FAST_CACHE_PRECONNECT_BATCH),i=Number.isFinite(n)&&n>=1?Math.floor(n):4,s=Number(process.env.FAST_CACHE_PRECONNECT_STAGGER_MS),a=Number.isFinite(s)&&s>=0?Math.floor(s):10,o=()=>{rt=void 0;let c=qt.splice(0,i);for(let l of c)cc(l,t,r);if(qt.length>0)rt=setTimeout(o,a),rt.unref?.()};return o(),t}function Hi(){if(ve||sc())return;if(!process.env.ACTIONS_CACHE_SERVICE_V2)return;if(Ii().length===0)return;let e=process.env.ACTIONS_RESULTS_URL;if(!e)return;let t;try{t=new URL(e)}catch{return}if(t.protocol!=="https:"||t.port)return;ve=!0,$r=performance.now();let r=++tt,n=ac(),i=!1,s=!1,a=()=>{if(i)return;i=!0;let d=Ii();if(u("uploadPreconnectCandidateDelayMs",Math.round((performance.now()-$r)*10)/10),d.length===0){u("uploadPreconnectCandidates",0),u("uploadPreconnectPlanned",0),ve=!1;return}we=dc(d),u("uploadPreconnectCandidates",we.size)},o=!1,c=()=>{if(r!==tt||!ve||s)return;if(!o){o=!0,setTimeout(c,0).unref?.();return}a()},l=setTimeout(c,n);l.unref?.(),oc(t.hostname,443).then((d)=>{if(s=!0,clearTimeout(l),r!==tt||!ve)return;if(u("uploadPreconnectProbeMs",Math.round(d*10)/10),d>n)a();else{if(we){Yr();for(let f of we.values())kt(f);we=void 0}ve=!1}},()=>{if(s=!0,clearTimeout(l),r!==tt)return;if(!we)ve=!1})}function $i(e){if(Me)Me.release();Yr();let t=we;if(we=void 0,tt++,!t){ve=!1;return}let r=e.toLowerCase(),n=t.get(r);u("uploadPreconnectHost",r),u("uploadPreconnectCandidates",bt),u("uploadPreconnectLaunchedAtClaim",bt),u("uploadPreconnectClaimed",n!==void 0),u("uploadPreconnectClaimMs",Math.round((performance.now()-$r)*10)/10),u("uploadPreconnectReadyMs",n?.readyMs===void 0?null:Math.round(n.readyMs*10)/10);for(let a of t.values())if(a!==n)kt(a);if(ve=!1,!n)return;let i=!1,s={host:r,socket:n.socket,ready:n.ready,isReady:()=>n.readyMs!==void 0&&!n.error,isUsable:()=>!n.error&&!n.socket.destroyed,release:()=>{if(i)return;if(i=!0,kt(n),Me===s)Me=void 0}};return Me=s,s}function Yi(){if(tt++,ve=!1,Yr(),we){for(let e of we.values())kt(e);we=void 0}if(Me)Me.release(),Me=void 0}class Gi extends Jt.Agent{socket;constructor(e){super({keepAlive:!1,maxSockets:1}),this.socket=e}createConnection(e,t){let r=this.socket;if(this.socket=void 0,r)return r;return super.createConnection(e,t)}}function Vi(e,t,r,n,i){let s=new URL(e);if(s.protocol!=="https:")return Promise.reject(Error("preconnected upload requires https"));let a=Number(process.env.FAST_CACHE_SOCKET_TIMEOUT_MS),o=Number.isFinite(a)&&a>0?a:ic,c=new Gi(n.socket),l=Buffer.isBuffer(t)?t:Buffer.from(t.buffer,t.byteOffset,t.byteLength);return new Promise((d,f)=>{let m=!1,h=(w,p)=>{if(m)return;if(m=!0,i?.removeEventListener("abort",b),w)f(w);else d(p)},g=Jt.request({protocol:"https:",hostname:s.hostname,port:s.port||443,path:`${s.pathname}${s.search}`,method:"PUT",agent:c,signal:i,headers:{...r,"Content-Length":String(l.byteLength)}},(w)=>{let p=[],y=0;w.on("data",(_)=>{if(y>=65536)return;let S=Buffer.from(_),P=Math.min(S.byteLength,65536-y);p.push(S.subarray(0,P)),y+=P}),w.on("error",(_)=>h(_)),w.on("aborted",()=>h(Error("upload response aborted"))),w.on("end",()=>{if(w.complete===!1){h(Error("upload response incomplete"));return}h(null,{status:w.statusCode??0,statusText:w.statusMessage??"",body:Buffer.concat(p).toString("utf8")})})});function b(){g.destroy(Error("upload aborted"))}if(i?.aborted)b();else i?.addEventListener("abort",b,{once:!0});g.setTimeout(o,()=>{g.destroy(Error("upload timed out"))}),g.on("error",(w)=>h(w)),g.end(l)}).finally(()=>{c.destroy(),n.release()})}function it(e){return new Promise((t)=>setTimeout(t,e))}function qi(e){if(process.platform==="win32"||process.env.FAST_CACHE_PRECONNECT==="0")return;let t=globalThis.fetch;if(!t||typeof t.preconnect!=="function")return;try{let r=t.preconnect(e);if(r&&typeof r.catch==="function")r.catch(()=>{return})}catch{}}function nt(e){return e===429||e===502||e===503||e===504||e>=500}var pe={requests:0,retries:0,status429:0,status503:0};function Gr(e,t){if(pe.requests++,e===429)pe.status429++;if(e===503)pe.status503++;if(t)pe.retries++}function Ji(e,t){return`${e.endsWith("/")?e:`${e}/`}${t}`}async function st(e,t,r={}){let n=r.attempts??Tn,i=r.delayMs??Mn,s;for(let a=1;a<=n;a++){let o=new Headers(t.headers);if(o.set("User-Agent",Ge),r.token)o.set("Authorization",`Bearer ${r.token}`);for(let[c,l]of Object.entries(r.headers??{}))o.set(c,l);try{let c=await fetch(e,{...t,headers:o,signal:r.signal});Gr(c.status,!c.ok&&a<n&&nt(c.status));let l=await c.text(),d;try{d=l?JSON.parse(l):{}}catch{d={}}if(c.ok)return{status:c.status,headers:c.headers,body:d,text:l};let f=d.message??d.msg??l??`Cache service responded with ${c.status}`;if(a<n&&nt(c.status)){ee(`HTTP ${c.status} from ${e}; retrying in ${i} ms`),await it(i),s=new X(f,c.status);continue}throw new X(f,c.status)}catch(c){if(c instanceof X&&!nt(c.statusCode??0))throw c;if(s=c,a<n){ee(`Request to ${e} failed: ${c.message}; retrying`),await it(i);continue}throw c}}throw s instanceof Error?s:Error(String(s))}function lc(e,t,r,n){return{async*[Symbol.asyncIterator](){let i=!1;try{while(!0){let s,a=new Promise((l,d)=>{s=setTimeout(()=>{r.abort(),d(Error(`Download made no progress for ${t} ms`))},t)}),o;try{o=await Promise.race([e.next(),a])}finally{if(s)clearTimeout(s)}if(o.done){i=!0;return}let c=o.value instanceof Uint8Array?o.value:new Uint8Array(o.value);if(c.byteLength===0)continue;n(c),yield c}}finally{if(!i){r.abort();try{await e.return?.()}catch{}}}}}}async function vt(e,t,r,n={}){let i=t.headers.get("content-length"),s=i?parseInt(i,10):void 0,a=t.body;if(!a)throw new X("Download response has no body",t.status);let o=a[Symbol.asyncIterator](),c=n.idleTimeoutMs??3e4,l=n.onChunk??(()=>{return}),d=0,f=new Uint8Array(0);while(f.byteLength<4){let h,g=new Promise((p,y)=>{h=setTimeout(()=>{r.abort(),y(Error(`Download made no progress for ${c} ms`))},c)}),b;try{b=await Promise.race([o.next(),g])}finally{if(h)clearTimeout(h)}if(b.done)break;let w=b.value instanceof Uint8Array?b.value:new Uint8Array(b.value);if(w.byteLength===0)continue;d+=w.byteLength,l(w),f=f.byteLength?Buffer.concat([f,w]):w}let m=lc(o,c,r,(h)=>{d+=h.byteLength,l(h)});return{status:t.status,contentLength:s,first:f,rest:m,bytesRead:()=>d,url:e}}async function jt(e,t={}){let r=new AbortController,n=()=>r.abort();t.signal?.addEventListener("abort",n,{once:!0});let i=new Headers(t.headers);i.set("User-Agent",Ge);let s;try{s=await fetch(e,{method:"GET",headers:i,redirect:"follow",signal:r.signal})}catch(a){throw t.signal?.removeEventListener("abort",n),a}if(!s.ok){let a=await s.text().catch(()=>"");throw t.signal?.removeEventListener("abort",n),new X(a||`Download failed with ${s.status}`,s.status)}return vt(e,s,r,{idleTimeoutMs:t.idleTimeoutMs,onChunk:(a)=>re("download",a.byteLength)})}function uc(e){let t=0;for(let r of e)t+=r.byteLength;return t}function fc(e,t){let r=e.slice(),n=0;return new ReadableStream({pull(i){while(n<r.length){let s=r[n++];if(s.byteLength>0){i.enqueue(s);return}}if(t)t.settled=!0;i.close()},cancel(){if(t)t.settled=!0}})}function ji(e,t,r){if(t===0){if(r)r.settled=!0;return{body:new Uint8Array(0)}}return{body:fc(e,r),duplex:"half"}}class Xi{blockSize;capacity;free=[];allocated=0;constructor(e,t){this.blockSize=e;this.capacity=t}acquire(){let e=this.free.pop();if(e)return e;if(this.allocated>=this.capacity)throw Error(`Upload buffer pool exhausted (${this.capacity} blocks of ${this.blockSize} bytes)`);return this.allocated++,Buffer.allocUnsafe(this.blockSize)}release(e){this.free.push(e)}stats(){return{capacity:this.capacity,allocated:this.allocated,free:this.free.length}}}class Vr{blockSize;parts=[];used=0;pooled;mode;pool;copiedBytes=0;ownedBytes=0;compactedBytes=0;quarantined=0;constructor(e,t){this.blockSize=e;this.pool=new Xi(e,t+1)}get pending(){return this.used}append(e,t,r,n){if(this.used===0&&this.mode===void 0)this.mode=n?"owned":"pooled";let i=e.subarray(t,t+r);if(this.mode==="owned"){if(n)if(e.buffer.byteLength>r*2)i=Buffer.from(i),this.compactedBytes+=r;else this.ownedBytes+=r;else i=Buffer.from(i),this.copiedBytes+=r;this.parts.push(i)}else{let s=this.pooled;if(!s)s=this.pool.acquire(),this.pooled=s;s.set(i,this.used),this.copiedBytes+=r}this.used+=r}take(){if(this.used===0)return;if(this.pooled)this.parts.push(this.pooled.subarray(0,this.used));let e={parts:this.parts,size:this.used,pooled:this.pooled};return this.parts=[],this.used=0,this.pooled=void 0,e}release(e,t=!0){if(e.parts.length=0,e.pooled){if(t)this.pool.release(e.pooled);else this.quarantined++;e.pooled=void 0}}stats(){let e=this.pool.stats();return{uploadBufferPoolCapacity:e.capacity,uploadBufferPoolAllocated:e.allocated,uploadBufferPoolQuarantined:this.quarantined,uploadSinkCopiedBytes:this.copiedBytes,uploadSinkOwnedBytes:this.ownedBytes,uploadSinkCompactedBytes:this.compactedBytes}}}function hc(e){let t=e.status===429||e.status===502||e.status===503||e.status===504||e.status>=500;if(Gr(e.status,t),e.status<200||e.status>=300)throw new X(e.body||`Upload failed with ${e.status}`,e.status)}function mc(e,t,r){if(e.isReady())return Promise.resolve(e.isUsable());if(!e.isUsable()||t<=0||r?.aborted)return Promise.resolve(!1);return new Promise((n)=>{let i=!1,s=(c)=>{if(i)return;i=!0,clearTimeout(o),r?.removeEventListener("abort",a),n(c)},a=()=>s(!1),o=setTimeout(()=>s(!1),t);o.unref?.(),r?.addEventListener("abort",a,{once:!0}),e.ready.then(()=>s(e.isUsable()),()=>s(!1))})}async function pc(e,t,r,n,i){let s=()=>{re("upload",t.byteLength),n.onUploaded?.(t.byteLength)};if(!i.isUsable()){u("uploadPreconnectUsed","unusable"),i.release(),await Ue(e,t,r,n);return}if(n.signal?.aborted){i.release(),await Ue(e,t,r,n);return}let a=i.isReady(),o=performance.now(),c=await mc(i,zi(),n.signal);if(u("uploadPreconnectWaitMs",Math.round((performance.now()-o)*10)/10),!c){u("uploadPreconnectUsed","timeout"),i.release(),await Ue(e,t,r,n);return}try{let l=await Vi(e,t,r,i,n.signal);hc(l),u("uploadPreconnectUsed",a?"ready":"waited"),s();return}catch(l){if(u("uploadPreconnectUsed","failed"),i.release(),n.signal?.aborted)throw l}await Ue(e,t,r,n)}async function Ue(e,t,r,n,i){let s=Array.isArray(t)?t:void 0,a=s?uc(s):t.byteLength,o=4,c;for(let l=1;l<=4;l++){let d=s&&a>0?{settled:!1}:void 0;try{let f={method:"PUT",headers:{...r,"Content-Length":String(a)},signal:n.signal};if(s){let g=ji(s,a,d);if(f.body=g.body,g.duplex)f.duplex=g.duplex}else f.body=t;let m;try{m=await fetch(e,f)}finally{if(d&&!d.settled&&i)i.settled=!1}if(Gr(m.status,!m.ok&&l<4&&nt(m.status)),m.ok){re("upload",a),n.onUploaded?.(a),await m.arrayBuffer().catch(()=>{return});return}let h=await m.text().catch(()=>"");if(l<4&&nt(m.status)){await it(250*l),c=new X(h||`Upload failed with ${m.status}`,m.status);continue}throw new X(h||`Upload failed with ${m.status}`,m.status)}catch(f){if(c=f,n.signal?.aborted)throw f;if(l<4){await it(250*l);continue}throw f}}throw c instanceof Error?c:Error(String(c))}function gc(e){return Buffer.from(e.toString(16).padStart(16,"0"),"ascii").toString("base64")}function Ki(e,t){let r=new URL(e);for(let[n,i]of Object.entries(t))r.searchParams.set(n,i);return r.toString()}class Kr{url;blockSize;concurrency;signal;startedAt;builder;index=0;ids=[];inflight=new Set;startedBlocks=!1;totalSize=0;uploadRequestMs=0;firstUploadAt;failure;preconnected;constructor(e,t={}){this.url=e,this.blockSize=Math.max(4194304,t.blockSize??33554432),this.concurrency=Math.max(1,t.concurrency??6),this.signal=t.signal,this.startedAt=t.startedAt,this.builder=new Vr(this.blockSize,this.concurrency);try{let r=new URL(e);if(r.protocol==="https:")this.preconnected=$i(r.hostname)}catch{}if(!this.preconnected)qi(this.url)}async write(e,t={}){this.totalSize+=e.byteLength;let r=t.owned===!0,n=0;while(n<e.byteLength){let i=Math.min(e.byteLength-n,this.blockSize-this.builder.pending);if(this.builder.append(e,n,i,r),n+=i,this.builder.pending===this.blockSize)await this.flushBlock()}}async flushBlock(){let e=this.builder.take();if(!e)return;if(this.preconnected)this.preconnected.release(),this.preconnected=void 0;this.startedBlocks=!0;let t=this.index++,r=gc(t);this.ids.push(r);let n=Ki(this.url,{comp:"block",blockid:r});if(this.firstUploadAt===void 0)this.firstUploadAt=performance.now();let i=performance.now(),s={settled:!0},a;if(a=Ue(n,e.parts,{"x-ms-blob-type":"BlockBlob","x-ms-version":"2023-11-03","Content-Type":"application/octet-stream"},{signal:this.signal},s).then(()=>{this.builder.release(e,s.settled)},(o)=>{throw this.builder.release(e,!1),this.failure??=o,o}).finally(()=>{this.uploadRequestMs+=performance.now()-i,this.inflight.delete(a)}),a.catch(()=>{return}),this.inflight.add(a),this.inflight.size>=this.concurrency)await Promise.race(this.inflight)}async finish(){if(!this.startedBlocks){let e=this.builder.take(),t=e?.parts??[];if(this.firstUploadAt===void 0)this.firstUploadAt=performance.now();let r=performance.now(),n=Buffer.concat(t),i=this.preconnected;this.preconnected=void 0;let s={"x-ms-blob-type":"BlockBlob","x-ms-version":"2023-11-03","Content-Type":"application/octet-stream"};try{if(i)await pc(this.url,n,s,{signal:this.signal},i);else await Ue(this.url,n,s,{signal:this.signal})}finally{if(i?.release(),e)this.builder.release(e,!0)}this.uploadRequestMs+=performance.now()-r}else{await this.flushBlock();while(this.inflight.size>0){let n=(await Promise.allSettled([...this.inflight])).find((i)=>i.status==="rejected");if(n)throw n.reason}if(this.failure!==void 0)throw this.failure;let e='<?xml version="1.0" encoding="utf-8"?><BlockList>'+this.ids.map((r)=>`<Latest>${r}</Latest>`).join("")+"</BlockList>",t=Ki(this.url,{comp:"blocklist"});await Ue(t,Buffer.from(e,"utf8"),{"x-ms-version":"2023-11-03","Content-Type":"application/xml"},{signal:this.signal})}if(this.preconnected)this.preconnected.release(),this.preconnected=void 0;u("uploadRequestMs",this.uploadRequestMs),u("uploadBytes",this.totalSize),u("httpRequests",pe.requests),u("httpRetries",pe.retries),u("http429",pe.status429),u("http503",pe.status503);for(let[e,t]of Object.entries(this.builder.stats()))u(e,t);if(this.startedAt!==void 0&&this.firstUploadAt!==void 0)u("firstUploadMs",this.firstUploadAt-this.startedAt);return{size:this.totalSize}}}class qr{url;chunkSize;concurrency;token;signal;builder;offset=0;inflight=new Set;totalSize=0;uploadRequestMs=0;failure;constructor(e,t={}){this.url=e,this.chunkSize=Math.max(1,t.uploadChunkSize??t.blockSize??33554432),this.concurrency=Math.max(1,t.concurrency??4),this.token=t.token,this.signal=t.signal,this.builder=new Vr(this.chunkSize,this.concurrency),qi(this.url)}async write(e,t={}){this.totalSize+=e.byteLength;let r=t.owned===!0,n=0;while(n<e.byteLength){let i=Math.min(e.byteLength-n,this.chunkSize-this.builder.pending);if(this.builder.append(e,n,i,r),n+=i,this.builder.pending===this.chunkSize)await this.flush()}}async flush(){let e=this.builder.take();if(!e)return;let t=e.size,r=this.offset,n=r+t-1;this.offset+=t;let i={"Content-Type":"application/octet-stream","Content-Range":`bytes ${r}-${n}/*`,"Content-Length":String(t)};if(this.token)i.Authorization=`Bearer ${this.token}`;let s={settled:!0},a;if(a=(async()=>{let o=performance.now(),c;for(let l=1;l<=3;l++){let d={settled:!1},f=ji(e.parts,t,d),m={method:"PATCH",headers:{...i,"User-Agent":Ge},body:f.body,signal:this.signal};if(f.duplex)m.duplex=f.duplex;let h;try{h=await fetch(this.url,m)}catch(b){if(!d.settled)s.settled=!1;if(c=b,this.signal?.aborted)throw b;if(l===3)throw b;await it(250*l);continue}if(!d.settled)s.settled=!1;if(h.ok){re("upload",t),await h.arrayBuffer().catch(()=>{return}),this.uploadRequestMs+=performance.now()-o;return}let g=await h.text().catch(()=>"");if(c=new X(g||`Cache service responded with ${h.status} during upload chunk`,h.status),this.signal?.aborted)throw c;if(!nt(h.status)||l===3)throw c;await it(250*l)}throw c instanceof Error?c:Error(String(c))})().then(()=>{this.builder.release(e,s.settled)},(o)=>{throw this.builder.release(e,!1),this.failure??=o,o}).finally(()=>{this.inflight.delete(a)}),a.catch(()=>{return}),this.inflight.add(a),this.inflight.size>=this.concurrency)await Promise.race(this.inflight)}async finish(){await this.flush();while(this.inflight.size>0){let t=(await Promise.allSettled([...this.inflight])).find((r)=>r.status==="rejected");if(t)throw t.reason}if(this.failure!==void 0)throw this.failure;u("uploadRequestMs",this.uploadRequestMs),u("uploadBytes",this.totalSize),u("httpRequests",pe.requests),u("httpRetries",pe.retries),u("http429",pe.status429),u("http503",pe.status503);for(let[e,t]of Object.entries(this.builder.stats()))u(e,t);return{size:this.totalSize}}}function Xt(e){let t=Lt();if(!t)throw Error("Cache Service Url not found, unable to restore cache.");return Ji(t,`_apis/artifactcache/${e}`)}var Jr="application/json;api-version=6.0-preview.1",Zi={version:"v1",async getCacheEntry(e,t,r,n,i){let s=[e,...t],a=et(r,n,i),o=`cache?keys=${encodeURIComponent(s.join(","))}&version=${a}`,c=await st(Xt(o),{method:"GET"},{token:Le(),headers:{Accept:Jr},attempts:2});if(c.status===204)return null;let l=c.body.archiveLocation;if(!l){let d=`Cache service responded with ${c.status}`;if(c.status===403&&c.text.includes("cache read denied:"))throw new X(c.text,c.status);throw Error(d)}return ot(l),{cacheKey:c.body.cacheKey??"",archiveLocation:l,version:a}}};async function Qi(e,t,r,n,i){let s=et(t,r,n),a={key:e,version:s};if(i!==void 0)a.cacheSize=i;let o;try{o=await st(Xt("caches"),{method:"POST",headers:{"Content-Type":"application/json",Accept:Jr},body:JSON.stringify(a)},{token:Le(),attempts:2})}catch(c){if(c instanceof X&&c.message.includes(Nn))throw new Te(`Unable to reserve cache with key ${e}. More details: ${c.message}`);if(c instanceof X&&c.statusCode===400)throw new de(c.message);if(c instanceof X&&c.statusCode!==void 0)throw new de(`Unable to reserve cache with key ${e}, another job may be creating this cache.`);throw c}if(!o.body.cacheId)throw new de(`Unable to reserve cache with key ${e}, another job may be creating this cache. More details: ${o.body.message??""}`);return{cacheId:o.body.cacheId,version:s}}async function es(e,t){let r=await st(Xt(`caches/${e}`),{method:"POST",headers:{"Content-Type":"application/json",Accept:Jr},body:JSON.stringify({size:t})},{token:Le(),attempts:2});if(r.status<200||r.status>=300)throw Error(`Cache service responded with ${r.status} during commit cache.`)}function ts(e){return Xt(`caches/${e}`)}he();ye();Se();function yc(e){let t=Lt();if(!t)throw Error("Cache Service Url not found, unable to restore cache.");return new URL(`/twirp/${Ln}/${e}`,t).href}async function jr(e,t){return(await st(yc(e),{method:"POST",headers:{"Content-Type":"application/json",Accept:"application/json"},body:JSON.stringify(t)},{token:Le(),attempts:5,delayMs:3e3})).body}var rs={version:"v2",async getCacheEntry(e,t,r,n,i){let s=et(r,n,i),a={key:e,version:s};if(t.length>0)a.restore_keys=t;let o;try{o=await jr("GetCacheEntryDownloadURL",a)}catch(c){if(c instanceof X&&c.statusCode===403&&c.message.includes("cache read denied:"))throw c;throw c}if(!o.ok)return ee(`Cache not found for version ${s} of keys: ${[e,...t].join(", ")}`),null;if(!o.signed_download_url)throw Error("Cache not found.");return ot(o.signed_download_url),{cacheKey:o.matched_key||e,archiveLocation:o.signed_download_url,version:s}}};async function ns(e,t,r,n){let i=et(t,r,n),s;try{s=await jr("CreateCacheEntry",{key:e,version:i})}catch(a){let o=a.message??"";if(o.includes("cache write denied:"))throw new Te(`Unable to reserve cache with key ${e}. More details: ${o}`);if(a instanceof X)throw new de(`Unable to reserve cache with key ${e}, another job may be creating this cache.`);throw new de(`Unable to reserve cache with key ${e}.`)}if(!s.ok){let a=s.message??"";if(a.startsWith("cache write denied:"))throw new Te(`Unable to reserve cache with key ${e}. More details: ${a}`);if(a)oe(`Cache reservation failed: ${a}`);throw new de(`Unable to reserve cache with key ${e}, another job may be creating this cache.`)}if(!s.signed_upload_url)throw new de(`Unable to reserve cache with key ${e}.`);return ot(s.signed_upload_url),{uploadUrl:s.signed_upload_url,version:i}}async function is(e,t,r){let n=await jr("FinalizeCacheEntryUpload",{key:e,version:t,size_bytes:String(r)});if(!n.ok){if(n.message)throw new lt(n.message);throw Error(`Unable to finalize cache with key ${e}, another job may be finalizing this cache.`)}let i=parseInt(n.entry_id??"0",10);return Number.isFinite(i)?i:0}he();ye();ae();var Et=1048576,wc=256*Et,os=32;function ss(e){let t=e?/^bytes\s+(\d+)-(\d+)\/(\d+)$/.exec(e.trim()):null;if(!t)throw Error("Range response has a missing or malformed Content-Range header");let r=Number(t[1]),n=Number(t[2]),i=Number(t[3]);if(!Number.isSafeInteger(r)||!Number.isSafeInteger(n)||!Number.isSafeInteger(i))throw Error("Range response has a non-numeric Content-Range header");if(n<r||i<=n)throw Error(`Range response has an invalid Content-Range ${r}-${n}/${i}`);return{start:r,end:n,total:i}}function bc(e,t,r,n){if(n>50)return Math.min(t,e+1);if(r>100&&r>n*2)return Math.max(2,e-1);return e}function kc(e){let t=Number(process.env.FAST_CACHE_RANGE_BLOCK_BYTES);if(Number.isInteger(t)&&t>=65536&&t<=128*Et)return t;return e>=8?8*Et:4*Et}function vc(e){if(e===void 0)return 1;let t=Number(e);return Number.isInteger(t)&&t>=1&&t<=os?t:1}function cs(e=process.env,t=process.platform,r=typeof Bun<"u"){if(!r)return 1;let n=e.FAST_CACHE_DOWNLOAD_CONCURRENCY;if(n!==void 0)return vc(n);if(Tt(e,t))return 16;if(vn(e,t))return 8;if(En(e,t))return 8;return 1}function ds(e){try{let t=new URL(e);return t.protocol==="https:"&&t.hostname.endsWith(".blob.core.windows.net")}catch{return!1}}function as(e,t,r,n,i,s){let a={Range:`bytes=${t}-${r}`,"Accept-Encoding":"identity","User-Agent":Ge};if(n)a["If-Match"]=n;let o=setTimeout(()=>i.abort(),s);return fetch(e,{method:"GET",headers:a,redirect:"follow",signal:i.signal}).finally(()=>clearTimeout(o))}async function ls(e,t={}){let r=t.idleTimeoutMs??3e4,n=Math.min(os,Math.max(1,Math.floor(t.concurrency??1))),i=Math.max(1,Math.floor(t.blockBytes??kc(n))),s=(()=>{let B=Number(process.env.FAST_CACHE_RANGE_WINDOW_BYTES);if(Number.isInteger(B)&&B>=i&&B<=1024*Et)return B;return Math.min(wc,Math.max(i,n*i))})(),a=new AbortController,o=()=>a.abort();t.signal?.throwIfAborted(),t.signal?.addEventListener("abort",o,{once:!0});let c=0,l=(B)=>{c+=B.byteLength,re("download",B.byteLength)},d=async()=>(t.signal?.removeEventListener("abort",o),a.abort(),jt(e,{idleTimeoutMs:r,signal:t.signal})),f=await as(e,0,i-1,void 0,a,r);if(f.status===200)return vt(e,f,a,{idleTimeoutMs:r,onChunk:l});if(f.status!==206)return d();let m;try{m=ss(f.headers.get("content-range"))}catch(B){throw a.abort(),t.signal?.removeEventListener("abort",o),B}let h=m.total,g=Math.min(i,h)-1;if(m.start!==0||m.end!==g)throw a.abort(),t.signal?.removeEventListener("abort",o),Error(`Range response ${m.start}-${m.end} does not match 0-${g}/${h}`);let b=f.headers.get("content-length");if(b!==null&&Number(b)!==m.end-m.start+1)throw a.abort(),t.signal?.removeEventListener("abort",o),Error("Range response Content-Length does not match Content-Range");let w=f.headers.get("etag");if(!w||w.startsWith("W/"))return d();let p=Math.ceil(h/i),y=g+1,_=(()=>{let B=h-y;if(B<=0||p>=n)return i;let E=Math.ceil(B/n),k=65536;return Math.max(k,Math.min(i,Math.ceil(E/k)*k))})(),S=y>=h?0:Math.ceil((h-y)/_),P=Math.max(1,Math.min(n,S||1,Math.floor(s/_)||1)),R=new Map,N=1,H,G=!1,K=(B)=>{if(H!==void 0||G)return;let E=B===1?y:y+(B-1)*_,k=Math.min(E+_,h)-1,C=k-E+1,W=(async()=>{let v=await as(e,E,k,w,a,r);if(v.status===412)throw Error("ETag changed while downloading; range request rejected");if(v.status===200)throw Error("Server ignored the Range header on a subsequent request");if(v.status!==206)throw new X(`Range request failed with ${v.status}`,v.status);let F=ss(v.headers.get("content-range"));if(F.start!==E||F.end!==k)throw Error(`Range response ${F.start}-${F.end} does not match requested ${E}-${k}`);if(F.total!==h)throw Error(`Range response total ${F.total} does not match ${h}`);if(v.headers.get("etag")!==w)throw Error("ETag changed while downloading");let x=v.headers.get("content-length");if(x!==null&&Number(x)!==C)throw Error("Range response Content-Length does not match Content-Range");let M=await vt(e,v,a,{idleTimeoutMs:r}),L=new Uint8Array(C),q=0,ne=(ue)=>{if(q+ue.byteLength>C)throw Error(`Range ${B} exceeded the expected ${C} bytes`);L.set(ue,q),q+=ue.byteLength};if(M.first.byteLength>0)ne(M.first);for await(let ue of M.rest)ne(ue);if(q!==C)throw Error(`Range ${B} ended after ${q} of ${C} bytes`);return L})();W.catch((v)=>{if(H===void 0)H=v;a.abort()}),R.set(B,W)},V=(B)=>{while(H===void 0&&!G&&N<=S&&R.size<B)K(N++)},T;try{T=await vt(e,f,a,{idleTimeoutMs:r,onChunk:l})}catch(B){throw a.abort(),t.signal?.removeEventListener("abort",o),H??B}let U=m.end-m.start+1;if(T.first.byteLength>U)throw a.abort(),t.signal?.removeEventListener("abort",o),Error(`Initial range exceeded the expected ${U} bytes`);let A=process.env.FAST_CACHE_ADAPTIVE_DOWNLOAD!=="0",O=P;V(O-1);let Z=async function*(B,E,k){let C=0;for await(let W of B){if(C+=W.byteLength,C>E)throw Error(`${k} exceeded the expected ${E} bytes`);yield W}if(C!==E)throw Error(`${k} ended after ${C} of ${E} bytes`)},z={[Symbol.asyncIterator](){return async function*(){try{try{yield*Z(T.rest,U-T.first.byteLength,"Initial range")}catch(E){throw H??E}V(O);let B=performance.now();for(let E=1;E<=S;E++){let k=R.get(E);if(!k)throw H??Error("Range request was not started");let C=performance.now(),W;try{W=await k}catch(x){throw H??x}let v=performance.now()-C,F=C-B;if(A)O=bc(O,P,F,v);R.delete(E),V(O),l(W),B=performance.now(),yield W}}finally{if(u("downloadWindowFinal",O),G=!0,t.signal?.removeEventListener("abort",o),R.size)a.abort(),await Promise.allSettled(R.values()),R.clear()}}()}};return{status:206,contentLength:h,first:T.first,rest:z,bytesRead:()=>c,url:e,concurrency:P}}import{spawn as Sc}from"node:child_process";import{lstatSync as Cc,statSync as _c}from"node:fs";import*as Zt from"node:path";var us=`#!/usr/bin/env python3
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
`;var Ac=8,xc=4096,Lc=117440512,Tc=750,Mc={PATH:"/usr/sbin:/usr/bin:/sbin:/bin",LC_ALL:"C"},Rc=(e,t,r)=>Sc(e,t,r);function Nc(e){let t=e.trim();if(!/^\d+$/.test(t))return 0;let r=Number(t);return Number.isSafeInteger(r)&&r<=Lc?r:0}function fs(e,t={}){let r=t.env??process.env;if(r.FAST_CACHE_INODE_PREFETCH==="0"||r.GITHUB_ACTIONS!=="true"||r.RUNNER_ENVIRONMENT!=="github-hosted"||(t.platform??process.platform)!=="linux"||(t.arch??process.arch)!=="x64"||!(t.bun??typeof Bun<"u"))return;let n=new Set;for(let y of e){if(n.size>=Ac)break;n.add(Zt.resolve(y))}if(n.size===0)return;let i,s,a,o,c,l="",d=0,f=!1,m=!1,h=t.rootDev,g=(y,_=!1)=>{if(m)return;if(m=!0,c!==void 0)clearTimeout(c);if(_){try{i?.kill("SIGTERM")}catch{}try{i?.unref?.()}catch{}i?.stdin?.destroy(),i?.stdout?.destroy()}a?.(y)},b=()=>{if(i)return;let y;try{y=(t.spawn??Rc)("/usr/bin/sudo",["-n","--","/usr/bin/python3","-I","-S","-c",us],{cwd:"/",env:Mc,shell:!1,stdio:["pipe","pipe","ignore"]})}catch{m=!0,s=Promise.resolve(0);return}i=y,s=new Promise((_)=>{a=_}),y.on("error",()=>g(0)),y.on("close",(_)=>g(_===0?Nc(l):0)),y.stdin?.on("error",()=>g(0,!0)),y.stdin?.on("drain",()=>{f=!1}),y.stdout?.on("error",()=>g(0,!0)),y.stdout?.on("data",(_)=>{if(l.length<32)l+=String(_)})};return{created:(y)=>{if(o||m||f||d>=xc)return;let _=y;if(!n.has(_)&&!n.has(Zt.dirname(_)))return;let S;try{S=Cc(_),h??=_c("/").dev}catch{return}if(S.isSymbolicLink()||!S.isDirectory())return;if(S.dev!==h||!Number.isSafeInteger(S.ino)||S.ino<=0)return;if(b(),!i?.stdin)return;try{f=!i.stdin.write(`${S.ino}
`),d++}catch{g(0,!0)}},stop:()=>{if(o)return o;if(!i||!s)return o=Promise.resolve(0);try{i.stdin?.end()}catch{g(0,!0)}if(!m)c=setTimeout(()=>g(0,!0),t.timeoutMs??Tc);return o=s}}}function Zr(e){e.release?.()}function Oc(e){if(!e||e.length===0)throw new ce("Path Validation Error: At least one directory or file path is required")}function Fc(e){if(e.length>512)throw new ce(`Key Validation Error: ${e} cannot be larger than 512 characters.`);if(!/^[^,]*$/.test(e))throw new ce(`Key Validation Error: ${e} cannot contain commas.`)}function ms(e,t){let r=Qt.resolve(t),n=e.filter((i)=>!/[*?[]/.test(i));return Rr(n,r).filter((i)=>i!==r&&i!==Qt.parse(i).root)}function Pc(e,t,r=process.env,n=process.platform){if(n!=="linux")return[];let i=r.FAST_CACHE_NOATIME;if(!(i==="1"||i===void 0&&Tt(r,n)))return[];return ms(e,t)}var Bc=16777216,Dc=67108864,Ic=100;function Uc(e){return e.bun&&e.platform==="linux"&&e.arch==="x64"&&e.concurrency===8&&e.contentLength!==void 0&&e.contentLength>=Bc&&e.contentLength<=Dc&&e.format==="zstd"&&e.framed&&e.connectMs<=Ic}function Wc(e,t){let r={connectStart:t,waitMs:0,lastByteAt:performance.now()};return{rest:{[Symbol.asyncIterator](){let i=e[Symbol.asyncIterator]();return{async next(){let s=performance.now();try{let a=await i.next();if(a.done)r.eofAt=performance.now();else r.lastByteAt=performance.now();return a}finally{r.waitMs+=performance.now()-s}},async return(s){if(i.return)return i.return(s);return{value:void 0,done:!0}},async throw(s){if(i.throw)return i.throw(s);throw s}}}},timing:r}}function zc(e){let t=Vt.byteLength,r=e.contentLength===void 0?void 0:e.contentLength-t;if(e.first.byteLength>=t)return{...e,first:e.first.subarray(t),contentLength:r};let n=t-e.first.byteLength,i={[Symbol.asyncIterator](){return async function*(){for await(let s of e.rest){if(n>0){if(s.byteLength<=n){n-=s.byteLength,Zr(s);continue}let a=s.release,o=s.subarray(n);if(a)o.release=a;n=0,yield o;continue}yield s}}()}};return{...e,first:new Uint8Array(0),rest:i,contentLength:r}}function hs(e){if(u("bodyWaitMs",e.waitMs),e.lastByteAt!==void 0)u("bodyLastMs",e.lastByteAt-e.connectStart);if(e.eofAt!==void 0)u("finishAfterBodyMs",performance.now()-e.eofAt)}async function Hc(e,t){let r=performance.now(),n=0,i=e.first.byteLength;if(e.first.byteLength>0){let o=performance.now();await t.write(e.first),n+=performance.now()-o,Zr(e.first)}for await(let o of e.rest){i+=o.byteLength;let c=performance.now();await t.write(o),n+=performance.now()-c,Zr(o)}if(e.contentLength!==void 0&&i!==e.contentLength)throw Error(`Incomplete download. Expected ${e.contentLength} bytes, got ${i}`);let a=performance.now()-r;return re("decompressed",i),{downloadMs:a,extractMs:n}}async function $c(e,t,r,n,i=!1){let s=Nt(t,i);if(!s)return{...await Hc(e,r),decompressMs:0};let a=performance.now(),o=0,c=0,l=0,d=e.first.byteLength,f=(async()=>{for await(let h of s){l+=h.byteLength,re("decompressed",h.byteLength);let g=performance.now();await r.write(h),c+=performance.now()-g}})();f.catch((h)=>s.destroy(h));try{let h=e.first;if(h.byteLength>0){let g=performance.now(),b=h.release;if(!(b?s.write(h,b):s.write(h)))await Ve(s);o+=performance.now()-g}for await(let g of e.rest){n?.throwIfAborted(),d+=g.byteLength;let b=performance.now(),w=g.release;if(!(w?s.write(g,w):s.write(g)))await Ve(s);o+=performance.now()-b}if(s.end(),await f,e.contentLength!==void 0&&d!==e.contentLength)throw Error(`Incomplete download. Expected ${e.contentLength} bytes, got ${d}`)}catch(h){throw s.destroy(h),await f.catch(()=>{return}),h}let m=performance.now()-a;return u("decompressedBytes",l),{downloadMs:m,extractMs:c,decompressMs:o}}function Xr(e){let t=e;if(t.name==="HttpError"&&typeof t.statusCode==="number"&&t.statusCode>=500)ct(`Failed to restore: ${t.message}`);else oe(`Failed to restore: ${t.message??String(e)}`)}async function ps(e,t,r=[],n={},i=!1){Oc(e);let s=Ye();if(!Cn(s)){Q(`Cache restore skipped: the effective cache-mode '${s}' does not permit reads.`),ee(`Skipped restore for paths [${e.join(", ")}] with primary key '${t}'.`);return}let a=[t,...r];if(a.length>10)throw new ce("Key Validation Error: Keys are limited to a maximum of 10.");for(let y of a)Fc(y);let o=$e();ee(`Cache service version: ${o}`);let c=Kt(),l=o==="v2"?rs:Zi,d;se("restore.lookup");try{d=await l.getCacheEntry(t,r,e,c,i)}catch(y){let _=y.message??"";if(_.includes(Rn)){Xr(new dr(_));return}Xr(y);return}finally{te("restore.lookup")}if(!d){ee(`Cache not found for version of keys: ${a.join(", ")}`);return}if(o==="v2")if(d.cacheKey!==t)Q(`Cache hit for restore-key: ${d.cacheKey}`);else Q(`Cache hit for: ${d.cacheKey}`);if(n.lookupOnly)return Q("Lookup only - skipping download"),d.cacheKey;let f=Xe(),m=Rr(e,f),h=Pc(e,f),g=16777216,b,w=new xr({destination:f,allowedRoots:m,noatimeRoots:h,onDirectoryCreated:(y)=>b?.created(y),concurrency:parseInt(process.env.FAST_CACHE_EXTRACT_CONCURRENCY??"64",10),maxBufferedBytes:parseInt(process.env.FAST_CACHE_MAX_BUFFERED_BYTES??String(134217728),10),onWarning:(y)=>ee(y)}),p;try{let y=performance.now();se("restore.connect");let _=parseInt(process.env.FAST_CACHE_SOCKET_TIMEOUT_MS??"30000",10),S=cs();p=S>1&&ds(d.archiveLocation)?await ls(d.archiveLocation,{concurrency:S,idleTimeoutMs:_}):await jt(d.archiveLocation,{idleTimeoutMs:_}),te("restore.connect");let R=performance.now()-y;u("downloadMode",p.concurrency!==void 0?"ranges":"single"),u("downloadConcurrency",p.concurrency??1);let N=fe()?Wc(p.rest,y):void 0,H=N?{...p,rest:N.rest}:p;if(u("downloadBytes",p.contentLength??0),p.contentLength!==void 0)Q(`Cache Size: ~${Math.round(p.contentLength/1048576)} MB (${p.contentLength} B)`);if(p.first.byteLength===0)throw Error("Downloaded cache archive is empty");if(process.env.FAST_CACHE_INODE_PREFETCH==="1"||p.contentLength===void 0||p.contentLength>=g)b=fs(ms(e,f));let K=Pn(p.first),V=zr(p.first),T=Ni(p.first),U=T&&!V?zc(H):H;if(T&&process.env.FAST_CACHE_FAST_TAR!=="0")w.setFastTar(!0);w.setArchiveBytes(p.contentLength);let A=V&&typeof Bun>"u",O=!A&&Uc({bun:typeof Bun<"u",platform:process.platform,arch:process.arch,concurrency:p.concurrency,contentLength:p.contentLength,format:K,framed:V,connectMs:R});if(u("pipelinedZstd",O),A){se("restore.extract"),await Pi(H.first,H.rest,w);let B=await w.finish();if(N)hs(N.timing);return te("restore.extract",{meta:{format:K,framed:!0}}),u("entries",B.entries),u("files",B.files),u("directories",B.directories),u("symlinks",B.symlinks),u("hardlinks",B.hardlinks),u("peakExtractBuffer",B.maxBufferedBytes),u("inlineNativeFiles",B.inlineNativeFiles),u("noatimeRoots",B.noatimeRoots),Q("Cache restored successfully"),d.cacheKey}se("restore.extract");let Z=await $c(U,K,w,void 0,O),z=await w.finish();if(N)hs(N.timing);if(te("restore.extract",{meta:{format:K,downloadMs:Z.downloadMs,decompressMs:Z.decompressMs,extractorMs:Z.extractMs}}),u("entries",z.entries),u("files",z.files),u("directories",z.directories),u("symlinks",z.symlinks),u("hardlinks",z.hardlinks),u("peakExtractBuffer",z.maxBufferedBytes),V)u("inlineNativeFiles",z.inlineNativeFiles);if(u("noatimeRoots",z.noatimeRoots),u("openFileHandles",w.openFileHandles),w.openFileHandles>0)oe(`${w.openFileHandles} file handle(s) were left open`);return Q("Cache restored successfully"),d.cacheKey}catch(y){await w.finish().catch(()=>{return}),Xr(y);return}finally{if(b){let y=await b.stop().catch(()=>0);if(u("inodePrefetchBytes",y),!y)ee("No inode table prefetch advice was issued")}}}Se();he();ye();ae();Yt();he();ae();Be();import{spawn as Yc}from"node:child_process";import{once as Gc}from"node:events";import{createReadStream as Vc,createWriteStream as gs,mkdtempSync as Kc,rmSync as ys,statSync as qc}from"node:fs";import{availableParallelism as ws,tmpdir as Jc}from"node:os";import*as en from"node:path";import{Readable as jc}from"node:stream";import{finished as Xc,pipeline as Zc}from"node:stream/promises";var Re=1048576,Qr=16*Re,Qc=128*Re;function bs(e,t){if(e==="gzip")return null;let r=process.env.FAST_CACHE_STREAM_FRAME_BYTES;if(r!==void 0&&r!==""){let a=Number(r);if(!Number.isFinite(a)||a<=0)return null;return Math.max(4096,Math.floor(a))}let n=process.env.FAST_CACHE_STREAM_FRAME_MIB;if(n===void 0||n==="")return null;let i=n.trim().toLowerCase();if(i==="0"||i==="off"||i==="false")return null;if(i==="dynamic"){if(!t||t.entriesScanned===0||t.observedBytes===0)return null;if(!t.truncated){if(t.observedBytes<Qr)return null;let a=Math.max(Qr,Math.min(Qc,t.observedBytes/8));return Math.max(Qr,Math.round(a/Re)*Re)}if(t.largeFileFraction>=.25)return 16*Re;if(t.largeFileFraction<=.05)return 64*Re;return 32*Re}let s=Number(n);if(!Number.isFinite(s)||s<=0)return null;return Math.max(4096,Math.round(s*Re))}function ks(){let e=Number(process.env.FAST_CACHE_STREAM_FRAME_CONCURRENCY);if(Number.isFinite(e)&&e>0)return Math.min(8,Math.floor(e));let t=typeof ws==="function"?ws():1;return Math.max(1,Math.min(4,t-1))}async function ed(e,t,r,n){let i=hr(r,{threads:n});if(i){let a=Yc("zstd",i,{stdio:["pipe","pipe","pipe"]}),o=gs(t,{highWaterMark:1048576});a.stdout.pipe(o);let c=[];a.stderr.on("data",(f)=>c.push(f)),a.stdin.on("error",()=>{return}),o.on("error",()=>{return});let l=new Promise((f,m)=>{a.on("error",m),a.on("exit",(h)=>{if(h===0)f();else m(Error(`stream frame zstd exited ${h??"signal"}: ${Buffer.concat(c).toString("utf8").slice(-500)}`))})}),d;try{for(let f of e)if(!a.stdin.write(f))await Gc(a.stdin,"drain");a.stdin.end()}catch(f){d=f,a.stdin.destroy(f)}try{await l,await Xc(o)}catch(f){throw o.destroy(),f}if(d)throw d;return}let s=Rt(r,{threads:n});await Zc(jc.from(e,{objectMode:!1}),s,gs(t,{highWaterMark:1048576}))}async function*vs(e,t,r,n){let i=Math.max(1,Math.floor(n)),s=Math.max(i+2,4),a=Kc(en.join(Jc(),"fast-cache-streamframes-")),o=[],c=[],l=0,d=0,f=0,m=!1,h=!1,g,b,w,p,y=()=>{let T=b;b=void 0,T?.()},_=()=>{if(l<i)return Promise.resolve();return new Promise((T)=>{w=T})},S=()=>{l--;let T=w;w=void 0,T?.()},P=()=>{if(o.length<s)return Promise.resolve();return new Promise((T)=>{p=T})},R=()=>{if(o.length<s){let T=p;p=void 0,T?.()}},N=(T,U)=>{let A=f++,O=en.join(a,`${A}.zst`);if(l++,l>d)d=l;let Z=process.env.FAST_CACHE_STREAM_FRAME_ZSTD_THREADS??"1",z=(async()=>{try{await ed(T,O,t,Z);let B=qc(O).size;if(B<=0)throw Error(`stream frame ${A} compressed to zero bytes`);return{index:A,file:O,bytes:B,uncompressedBytes:U}}finally{S()}})();z.catch(()=>{return}),c.push(z),o.push({index:A,promise:z}),y()},H=(async()=>{try{let T=[],U=0;for await(let A of e){if(m)break;if(A.byteLength===0)continue;let O=0;while(O<A.byteLength){if(m)break;if(U===0&&l>=i)await _();if(m)break;let Z=Math.min(A.byteLength-O,r-U);if(T.push(A.subarray(O,O+Z)),U+=Z,O+=Z,U>=r){if(o.length>=s)await P();if(m)break;let z=T,B=U;T=[],U=0,re("archive.uncompressed",B),N(z,B)}}}if(!m&&U>0){if(o.length>=s)await P();if(!m){let A=T,O=U;T=[],U=0,re("archive.uncompressed",O),N(A,O)}}}catch(T){g=T}finally{h=!0,y()}})(),G=0,K=0,V=0;try{yield ke({t:"FCA",v:1});while(!0){if(o.length>0){let T=o.shift();R();let U=await T.promise;if(process.env.TRACE_STREAM_FRAMES)console.error("consumer job",T.index,U.bytes);G++,K+=U.bytes,V+=U.uncompressedBytes,yield ke({t:"f",k:"chunk",n:U.bytes});let A=Vc(U.file);for await(let O of A)yield O;ys(U.file,{force:!0});continue}if(h){if(g)throw g;break}await new Promise((T)=>{b=T})}yield ke({t:"end"})}finally{m=!0;let T=w;w=void 0,T?.();let U=p;if(p=void 0,U?.(),y(),await H.catch(()=>{return}),await Promise.allSettled(c),ys(a,{recursive:!0,force:!0}),u("streamFrames",G),u("streamFrameTargetBytes",r),u("streamFrameConcurrencyLimit",i),u("streamFrameConcurrencyMax",d),u("streamFrameSpoolBytes",K),u("streamFrameUncompressedBytes",V),G>0)u("framedArchive",!0)}}ae();import{closeSync as td,constants as Ss,lstatSync as rd,openSync as nd,readdirSync as id,readSync as sd}from"node:fs";import*as Cs from"node:path";import{constants as ad,zstdCompressSync as od}from"node:zlib";var cd=1048576,dd=8388608,ld=Ss.O_NOFOLLOW??0;function er(e,t){let r=process.env[e];if(r===void 0)return t;let n=Number(r);return Number.isFinite(n)&&n>0?n:t}function tr(e,t={}){return{enabled:!1,level:3,threads:"default",skipped:e,entriesScanned:0,observedBytes:0,largeFileFraction:0,sampledFiles:0,sampleBytes:0,ratioL1:1,ratioL3:1,compressMsL1:0,compressMsL3:0,predictedMsL1:0,predictedMsL3:0,scanMs:0,readMs:0,compressMs:0,totalMs:0,truncated:!1,...t}}function Es(e,t){if(e.length===0)return{bytes:0,ms:0};let r=e.length===1?e[0]:Buffer.concat(e),n=performance.now();return{bytes:od(r,{params:{[ad.ZSTD_c_compressionLevel]:t}}).byteLength,ms:performance.now()-n}}function _s(e){if(process.env.FAST_CACHE_ADAPTIVE_COMPRESSION==="0")return tr("disabled");if(e.length===0)return tr("no-roots");let t=Math.floor(er("FAST_CACHE_ADAPTIVE_SCAN_LIMIT",1024)),r=Math.max(1,Math.floor(er("FAST_CACHE_ADAPTIVE_SAMPLE_FILES",8))),n=Math.max(4096,Math.floor(er("FAST_CACHE_ADAPTIVE_SAMPLE_BYTES",131072))),i=er("FAST_CACHE_ADAPTIVE_UPLOAD_MBPS",60),s=performance.now(),a=performance.now(),o=[],c=[...e].reverse(),l=0,d=0,f=0,m=!1;while(c.length>0&&l<t){let v=c.pop(),F;try{F=id(v)}catch{continue}for(let x of F){if(l>=t){m=!0;break}let M=Cs.join(v,x),L;try{L=rd(M)}catch{continue}if(l++,L.isDirectory())c.push(M);else if(L.isFile()){if(o.push({path:M,size:L.size}),d+=L.size,L.size>=cd)f+=L.size}}}if(c.length>0)m=!0;let h=performance.now()-a;if(o.length===0||d<dd)return tr("small-or-empty",{entriesScanned:l,observedBytes:d,largeFileFraction:d?f/d:0,scanMs:h,totalMs:performance.now()-s,truncated:m});o.sort((v,F)=>F.size-v.size);let g=[];if(o.length<=r)g.push(...o);else{let v=Math.max(1,Math.ceil(r/2));for(let L=0;L<v;L++)g.push(o[L]);let F=r-g.length,x=v,M=o.length-x;for(let L=0;L<F&&M>0;L++){let q=x+Math.min(M-1,Math.floor((L+.5)*M/F));g.push(o[q])}}let b=performance.now(),w=[],p=0;for(let v of g){if(v.size<=0)continue;let F=[],x=v.size<=n?[0]:v.size<=n*3?[0,Math.max(0,v.size-n)]:[0,Math.floor(v.size/2-n/2),Math.max(0,v.size-n)],M=new Set,L=-1;try{L=nd(v.path,Ss.O_RDONLY|ld);for(let q of x){if(M.has(q)||q<0||q>=v.size)continue;M.add(q);let ne=Math.min(n,v.size-q);if(ne<=0)continue;let ue=Buffer.allocUnsafe(ne),ie=0;try{while(ie<ne){let Ee=sd(L,ue,ie,ne-ie,q+ie);if(Ee<=0)break;ie+=Ee}}catch{continue}if(ie>0)F.push(ie===ue.length?ue:ue.subarray(0,ie)),p+=ie}}catch{}finally{if(L>=0)td(L)}if(F.length>0)w.push({size:v.size,chunks:F,bytes:F.reduce((q,ne)=>q+ne.byteLength,0)})}let y=performance.now()-b;if(p===0||w.length===0)return tr("no-samples",{entriesScanned:l,observedBytes:d,largeFileFraction:d?f/d:0,scanMs:h,readMs:y,totalMs:performance.now()-s,truncated:m});let _=performance.now(),S=0,P=0,R=0,N=0,H=0,G=0,K=0;for(let v of w){let F=Es(v.chunks,1),x=Es(v.chunks,3);G+=F.ms,K+=x.ms,S+=F.bytes,P+=x.bytes;let M=Math.max(1,v.size);R+=F.bytes/v.bytes*M,N+=x.bytes/v.bytes*M,H+=M}let V=performance.now()-_,T=R/H,U=N/H,A=p/Math.max(G,.05),O=p/Math.max(K,.05),Z=i*1024*1024/1e3,z=Math.max(d/A,d*T/Z),B=Math.max(d/O,d*U/Z),E=d?f/d:0,k=E>=.7;return{enabled:!0,level:U>=.95||z<B?1:3,threads:k?"all":"default",entriesScanned:l,observedBytes:d,largeFileFraction:E,sampledFiles:w.length,sampleBytes:p,ratioL1:T,ratioL3:U,compressMsL1:G,compressMsL3:K,predictedMsL1:z,predictedMsL3:B,scanMs:h,readMs:y,compressMs:V,totalMs:performance.now()-s,truncated:m}}function tn(e,t){if(!fe())return;if(!e){u("adaptiveCompression","disabled");return}if(u("adaptiveCompression",e.enabled?"sampled":e.skipped??"skipped"),u("adaptiveSamplingMs",e.totalMs),u("adaptiveScanMs",e.scanMs),u("adaptiveReadMs",e.readMs),u("adaptiveCompressMs",e.compressMs),u("adaptiveEntriesScanned",e.entriesScanned),u("adaptiveTruncated",e.truncated),u("adaptiveObservedBytes",e.observedBytes),u("adaptiveLargeFileFraction",e.largeFileFraction),u("adaptiveSampledFiles",e.sampledFiles),u("adaptiveSampleBytes",e.sampleBytes),e.enabled)u("adaptiveRatioL1",e.ratioL1),u("adaptiveRatioL3",e.ratioL3),u("adaptiveCompressMsL1",e.compressMsL1),u("adaptiveCompressMsL3",e.compressMsL3),u("adaptivePredictedMsL1",e.predictedMsL1),u("adaptivePredictedMsL3",e.predictedMsL3),u("adaptiveChosenLevel",e.level),u("adaptiveChosenThreads",e.threads);if(t)u("adaptiveCompressionMethod",t)}Be();var Ae=1048576;function ud(e){if(!e||e.length===0)throw new ce("Path Validation Error: At least one directory or file path is required")}function fd(e){if(e.length>512)throw new ce(`Key Validation Error: ${e} cannot be larger than 512 characters.`);if(!/^[^,]*$/.test(e))throw new ce(`Key Validation Error: ${e} cannot contain commas.`)}function hd(e){let t=Number(process.env.CACHE_UPLOAD_CHUNK_SIZE),r=e;if(Number.isFinite(t)&&t>0)r=Math.min(128*Ae,t*Ae);return Math.max(1,r??32*Ae)}function As(){let e=Number(process.env.CACHE_UPLOAD_CONCURRENCY);if(Number.isFinite(e)&&e>0)return Math.min(32,Math.floor(e));return 8}async function Ls(e,t,r={},n=!1){try{return await md(e,t,r,n)}finally{Yi()}}async function md(e,t,r,n){se("save.setup"),ud(e),fd(t);let i=Ye();if(!_n(i))return Q(`Cache save skipped: the effective cache-mode '${i}' does not permit writes.`),ee(`Skipped save for paths [${e.join(", ")}] with key '${t}'.`),-1;let s=$e();ee(`Cache service version: ${s}`);let a=Kt(),o=Xe();te("save.setup"),se("save.resolve");let c=await li(e,o);if(te("save.resolve"),ee("Cache Paths:"),ee(JSON.stringify(c.names)),c.roots.length===0)throw Error("Path Validation Error: Path(s) specified in the action for caching do(es) not exist, hence no cache is being saved.");let l=performance.now(),d=-1,f={entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0};if(s==="v2"){let m=parseInt(process.env.FAST_CACHE_UPLOAD_BLOCK_SIZE??String(4*Ae),10),h=Math.max(4*Ae,Number.isFinite(m)?m:4*Ae),g=!1;try{g=Li(c.roots,Math.floor(h*.9))}catch{g=!1}if(u("uploadPreconnectEligible",g),g)Hi();se("save.reserve");let b=ns(t,e,a,n),w=b.then((_)=>(te("save.reserve"),new Kr(_.uploadUrl,{blockSize:h,concurrency:As(),startedAt:l}))),p=await xs(c.roots,o,a,w,(_)=>{f=_}),y=await b;se("save.finalize"),d=await is(t,y.version,p.size),te("save.finalize"),Q(`Cache Size: ~${Math.round(p.size/Ae)} MB (${p.size} B)`)}else{se("save.reserve");let m=await Qi(t,e,a,n);te("save.reserve");let h=new qr(ts(m.cacheId),{token:Le(),uploadChunkSize:hd(r.uploadChunkSize),concurrency:As()}),g=await xs(c.roots,o,a,h,(b)=>{f=b});se("save.commit"),await es(m.cacheId,g.size),te("save.commit"),Q(`Cache Size: ~${Math.round(g.size/Ae)} MB (${g.size} B)`),Q("Cache saved successfully"),d=m.cacheId}return u("cacheId",d),u("compression",a),u("tarEntries",f.entries),u("tarFiles",f.files),u("tarSymlinks",f.symlinks),u("tarHardlinks",f.hardlinks),u("saveWallMs",performance.now()-l),d}async function xs(e,t,r,n,i){let s={workspace:t,roots:e,onEntry:ar()?(()=>{let g=0;return()=>{if(++g%1e4===0)ee(`Packing ${g} entries so far`)}})():void 0,onFileBytes:(g)=>re("archive.read",g),onStats:i},a=null;if(r==="gzip")ur(null),tn(null,r);else se("save.adaptiveSample"),a=_s(e),te("save.adaptiveSample"),tn(a,r),ur(a);let o;if(n instanceof Promise)n.catch(()=>{return});let c=r==="gzip"?null:bs(r,a),l=null,d;if(c!==null)d=vs(Wr(s,null),r,c,ks());else l=r==="gzip"?null:wt(s),d=Oi(s,r,l);let f=d??In(Wr(s,l),r,(g)=>re("archive.uncompressed",g)),m=d||r==="gzip"?f:async function*(){let g=f[Symbol.asyncIterator](),b=!1;try{let w=await g.next();if(b=w.done===!0,yield Vt,!w.done){yield w.value;for(;;){let p=await g.next();if(p.done){b=!0;break}yield p.value}}}finally{if(!b)await g.return?.().catch(()=>{return})}}();se("save.upload");let h=0;try{for await(let g of m){if(o??=await n,h+=g.byteLength,h>xn)throw Error(`Cache size of ~${Math.round(h/Ae)} MB (${h} B) is over the 10GB limit, not saving cache.`);await o.write(g,{owned:!0})}return await(o??await n).finish()}finally{if(te("save.upload",{bytes:h}),h>0)u("uploadedBytes",h)}}ye();var Rs="path",Ns="key",pd="restore-keys",gd="upload-chunk-size",Os="enableCrossOsArchive",yd="fail-on-cache-miss",wd="lookup-only",Ts="cache-hit",bd="cache-primary-key",kd="cache-matched-key",nn="CACHE_KEY",sn="CACHE_RESULT",vd="GITHUB_REF";class nr{saveState(e,t){mn(e,t)}getState(e){return pn(e)}}class ir{saveState(e,t){if(e===nn)at(bd,t);else if(e===sn&&t)at(kd,t)}getState(){return""}}function rn(e,t){let r=[];for(let n of He(e,t).split(`
`)){let i=n.startsWith("!")?"!"+n.slice(1).trim():n.trim();if(i)r.push(i)}return r}function rr(e){return He(e).toLowerCase()==="true"}function Fs(e,t){return t.localeCompare(e,void 0,{sensitivity:"accent"})===0}function Ps(){if(process.env[vd])return!0;return oe("Caching requires a branch or tag ref."),!1}function Ed(e){let r=e?.message??String(e);if(e instanceof Te)oe(`Failed to save cache: ${r}`);else if(e instanceof de)Q(`Cache save was not reserved: ${r}`);else if(e instanceof lt)oe(`Failed to finalize cache: ${r}`);else if(e instanceof X&&(e.statusCode??0)>=500)ct(`Failed to save cache: ${r}`);else oe(`Failed to save cache: ${r}`)}var Ms=(e)=>{oe(`Uncaught exception during cache save: ${e?.message??String(e)}`)};function Sd(){if(!process.listeners("uncaughtException").includes(Ms))process.on("uncaughtException",Ms)}async function an(e,t=!1,r={}){try{return await Cd(e,r)}catch(n){if(Ct(n instanceof Error?n:String(n)),t)process.exit(1)}}async function Cd(e,t){let r=t.isCacheFeatureAvailable??cr,n=t.restoreCache??ps;if(!await r()){oe("Cache service is not available. Skipping restore."),at(Ts,"false");return}if(!Ps())return;let i=He(Ns,{required:!0});e.saveState(nn,i);let s=rn(Rs,{required:!0}),a=rn(pd),o=rr(wd),c=rr(yd),l=rr(Os),d=await n(s,i,a,{lookupOnly:o},l);if(!d){if(c)throw Error(`No cache entry was found for key: ${i}`);else Q(`Cache not found for key: ${i}`);return}e.saveState(sn,d);let f=Fs(i,d);return at(Ts,f?"true":"false"),Q(f?`Cache hit for: ${d}`:`Cache hit for restore-key: ${d}`),d}async function on(e,t={}){Sd();try{return await _d(e,t)}catch(r){return Ed(r),-1}}async function _d(e,t){let r=t.isCacheFeatureAvailable??cr,n=t.saveCache??Ls;if(se("save.lifecycle"),!await r()){te("save.lifecycle"),oe("Cache service is not available. Skipping save.");return}if(!Ps()){te("save.lifecycle");return}let i=e.getState(nn)||He(Ns);if(!i){te("save.lifecycle"),Q("No cache key was found. Skipping save.");return}let s=e.getState(sn);if(s&&Fs(i,s)){te("save.lifecycle"),Q(`Cache hit occurred on the primary key ${i}. Not saving cache.`);return}let a=rn(Rs,{required:!0}),o=rr(Os),c=hn(gd);te("save.lifecycle");let l=await n(a,i,{uploadChunkSize:c},o);if(l!==-1)Q(`Cache saved successfully (id ${l}).`);return l}async function Bs(e){bn();try{switch(e){case"restore":await an(new nr,!1);break;case"restore-only":await an(new ir,!1);break;case"save":await on(new nr);break;case"save-only":await on(new ir);break;default:Ct(`Unknown cache action mode: ${e}`)}}finally{kn()}return gn()?1:0}function Ds(e=process.argv){let t=e[2]??process.env.FAST_CACHE_MODE??"restore";if(t==="restore"||t==="save"||t==="restore-only"||t==="save-only")return t;throw Error(`Unknown cache action mode: ${t}`)}var Ld=process.env.FAST_CACHE_STARTUP_TRACE==="1",cn=(e)=>{if(Ld)process.stderr.write(`[startup] cli ${e} t=${process.uptime().toFixed(3)}s
`)};cn("entry");async function Td(){let e=process.argv.indexOf("--write-fragment");if(e>=0){let n=process.argv[e+1],i=process.argv[e+2],s=process.argv.slice(e+3);await Promise.resolve().then(() => Us());await Is(n,i,s);return}let t=process.argv[1];process.env.FAST_CACHE_FRAGMENT_SCRIPT=t&&/\.[cm]?[jt]s$/.test(t)?t:"",process.env.FAST_CACHE_FRAGMENT_READY="1",cn("before runMain");let r=await Bs(Ds());cn("after runMain"),process.exit(r)}Td().catch((e)=>{console.error(e),process.exit(1)});
