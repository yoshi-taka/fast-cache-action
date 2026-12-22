var te=(e,t,r)=>()=>{if(e)try{t=e(e=0)}catch(n){r=[n]}if(r)throw r[0];return t};import{appendFileSync as sn}from"node:fs";import{randomUUID as vs}from"node:crypto";function Es(e){return`INPUT_${e.replace(/ /g,"_").toUpperCase()}`}function Ke(e){return e.replace(/%/g,"%25").replace(/\r/g,"%0D").replace(/\n/g,"%0A")}function on(e){return Ke(e).replace(/:/g,"%3A").replace(/,/g,"%2C")}function cn(e,t,r){if(!e)return!1;if(r.includes(`
`)||r.includes("\r")){let n=`ghadelimiter_${vs()}`;sn(e,`${t}<<${n}
${r}
${n}
`,"utf8")}else sn(e,`${t}=${r}
`,"utf8");return!0}function Ve(e,t){let r=process.env[Es(e)]??"";if(t?.trimWhitespace!==!1)r=r.trim();if(t?.required&&!r)throw Error(`Input required and not supplied: ${e}`);return r}function ln(e){let t=parseInt(Ve(e),10);return isNaN(t)||t<0?void 0:t}function ft(e,t){if(!cn(process.env.GITHUB_OUTPUT,e,t))process.stdout.write(`::set-output name=${on(e)}::${Ke(t)}
`)}function dn(e,t){if(!cn(process.env.GITHUB_STATE,e,t))process.stdout.write(`::save-state name=${on(e)}::${Ke(t)}
`)}function un(e){return process.env[`STATE_${e}`]??""}function ht(e){if(e)process.stdout.write(`::add-mask::${Ke(e)}
`)}function or(){return process.env.RUNNER_DEBUG==="1"}function X(e){process.stdout.write(`${e}
`)}function Z(e){if(or())process.stdout.write(`${e}
`)}function ae(e){process.stdout.write(`::warning::${Ke(e)}
`)}function mt(e){process.stdout.write(`::error::${Ke(e)}
`)}function xt(e){an=!0,mt(e instanceof Error?e.message:e)}function fn(){return an}var an=!1;var _e=()=>{};import{appendFileSync as Ss}from"node:fs";function Tt(){try{return process.memoryUsage.rss()}catch{return 0}}function ie(){return Ce}function mn(){if(!Ce)return;lr=performance.now(),hn=process.cpuUsage(),De=Tt(),Lt.clear(),cr.length=0;for(let e of Object.keys(Ie))delete Ie[e];pt??=setInterval(()=>{let e=Tt();if(e>De)De=e},50),pt.unref?.()}function re(e){if(!Ce)return;Lt.set(e,performance.now())}function Q(e,t){if(!Ce)return;let r=Lt.get(e);if(r===void 0)return;Lt.delete(e);let n=performance.now();if(cr.push({name:e,startMs:r,endMs:n,bytes:t?.bytes,meta:t?.meta}),t?.bytes!==void 0)Ie[e]=(Ie[e]??0)+t.bytes;if(t?.meta)Object.assign(Ye,t.meta)}function ne(e,t){if(Ce)Ie[e]=(Ie[e]??0)+t}function h(e,t){if(Ce)Ye[e]=t}function be(e){if(Ce)Ye[`mark.${e}Ms`]=Math.round((performance.now()-lr)*10)/10}function pe(e){if(Ce&&Ye[`mark.${e}Ms`]===void 0)be(e)}function pn(){if(!Ce)return;let e=Tt();if(e>De)De=e;let t=process.cpuUsage(hn),r=performance.now()-lr;try{let a=process.memoryUsage();Ye.memoryEnd={heapUsed:a.heapUsed,heapTotal:a.heapTotal,external:a.external,arrayBuffers:a.arrayBuffers,rss:a.rss}}catch{}let n={};for(let a of cr){let o=(a.endMs??performance.now())-a.startMs;n[a.name]=(n[a.name]??0)+o}let i={wallMs:r,cpuUserMs:t.user/1e3,cpuSystemMs:t.system/1e3,peakRssBytes:De,spans:n,bytes:{...Ie},meta:{...Ye}};if(pt)clearInterval(pt),pt=void 0;let s=process.env.FAST_CACHE_METRICS_FILE;if(s)Ss(s,`${JSON.stringify(i)}
`,"utf8");Z(`[metrics] wall=${r.toFixed(1)}ms cpu=${(i.cpuUserMs+i.cpuSystemMs).toFixed(1)}ms rss=${Math.round(De/1048576)}MiB`);for(let[a,o]of Object.entries(n).sort((c,u)=>u[1]-c[1]))Z(`[metrics] ${a}=${o.toFixed(1)}ms`);return i}var Ce,cr,Ie,Ye,Lt,lr,hn,De,pt;var se=te(()=>{_e();Ce=!!process.env.FAST_CACHE_METRICS_FILE||process.env.FAST_CACHE_METRICS==="1"||process.env.RUNNER_DEBUG==="1",cr=[],Ie={},Ye={},Lt=new Map,lr=performance.now(),hn=process.cpuUsage(),De=Tt()});var vn="1.0",En=10737418240,Sn="github.actions.results.api.v1.CacheService",Je="@actions/cache-6.2.0",_n=2,Cn=5e3,An="cache read denied:",xn="cache write denied:";var ge=()=>{};var oe,ce,Me,ur,gt,J,R;var ye=te(()=>{oe=class oe extends Error{name="ValidationError"};ce=class ce extends Error{name="ReserveCacheError"};Me=class Me extends ce{name="CacheWriteDeniedError"};ur=class ur extends Error{name="CacheReadDeniedError"};gt=class gt extends Error{name="FinalizeCacheError"};J=class J extends Error{name="HttpError";statusCode;constructor(e,t){super(e),this.statusCode=t}};R=class R extends Error{name="ArchiveError"}});import{constants as Cs,createZstdCompress as As}from"node:zlib";function fr(e){let t=Buffer.from(JSON.stringify(e),"utf8"),r=Buffer.allocUnsafe(8+t.byteLength);return r.writeUInt32LE(407710288,0),r.writeUInt32LE(t.byteLength,4),t.copy(r,8),r}function Ls(e,t){if(typeof Bun<"u"&&typeof Bun.zstdCompress==="function")return Bun.zstdCompress(e,{level:t});return new Promise((r,n)=>{let i=As({params:{[Cs.ZSTD_c_compressionLevel]:t}}),s=[];i.on("data",(a)=>s.push(a)),i.on("end",()=>r(Buffer.concat(s))),i.on("error",n),i.end(e)})}async function*Nt(e,t,r,n={}){let i=n.segmentBytes??xs;yield fr({t:"FCA",v:1});let s=Math.max(1,r),a=e[Symbol.asyncIterator](),o=[],c=[],u=0;async function*l(){let p=await o.shift();yield fr({t:"f",k:"segment",n:p.length}),yield p}let f=()=>{if(u===0)return;let p=Buffer.concat(c,u);c=[],u=0,o.push(Ls(p,t))};try{for(;;){let p=await a.next();if(p.done)break;let d=p.value;n.onBytes?.(d.byteLength);let g=0;while(g<d.length){let k=Math.min(d.length-g,i-u);if(c.push(d.subarray(g,g+k)),u+=k,g+=k,u===i){if(f(),o.length>=s)yield*l()}}}f();while(o.length>0)yield*l();if(n.endMarker!==!1)yield fr({t:"end"})}finally{await a.return?.()}}var xs=8388608;var hr=()=>{};import{constants as Tn,createGunzip as Ts,createGzip as Ms,createZstdCompress as Os,createZstdDecompress as Ns,zstdCompressSync as Rs}from"node:zlib";import{availableParallelism as Ln,cpus as Fs}from"node:os";function Mn(e){if(e.length>=4){if(e[0]===40&&e[1]===181&&e[2]===47&&e[3]===253)return"zstd";if(e[0]>=80&&e[0]<=95&&e[1]===42&&e[2]===77&&e[3]===24)return"zstd";if(e[0]===31&&e[1]===139)return"gzip"}return"tar"}function Ft(e,t=!1){switch(e){case"zstd":return Ns({chunkSize:524288,readableHighWaterMark:524288,writableHighWaterMark:4194304});case"gzip":return Ts();case"tar":return}}function On(e,t){if(e==="gzip")return Ms({level:Ps(t)});return Os({params:{[Tn.ZSTD_c_compressionLevel]:t??3}})}function pr(e){Nn=e&&e.enabled?e:null}function mr(){let e=process.env.FAST_CACHE_ZSTD_LEVEL;if(e!==void 0){let t=parseInt(e,10);if(Number.isFinite(t))return Math.max(1,Math.min(22,t))}return Nn?.level??3}function Bs(e){return On(e,e==="gzip"?void 0:mr())}function Ps(e){if(e===void 0)return 6;return Math.max(0,Math.min(9,e))}function je(e){return new Promise((t,r)=>{let n=!1,i=()=>{e.off("drain",a),e.off("error",o)},s=(c)=>{if(n)return;if(n=!0,i(),c)r(c);else t()},a=()=>s(),o=(c)=>s(c);if(e.once("drain",a),e.once("error",o),!e.writableNeedDrain){s();return}queueMicrotask(()=>{if(!e.writableNeedDrain)s()})})}function Is(){let e=process.env.FAST_CACHE_ZSTD_WORKERS,t=e===void 0?0:parseInt(e,10)||0;if(t>0)return Math.min(8,t);let r=typeof Ln==="function"?Ln():Fs().length;return Math.max(1,Math.min(4,r-1))}async function*Rn(e,t,r){if(t==="gzip"){yield*Xe(e,t,r,Bs);return}let n=e[Symbol.asyncIterator](),i=[],s=0,a=!1,o=!1;try{while(s<Ds){let u=await n.next();if(u.done){a=!0;break}i.push(u.value),s+=u.value.byteLength}if(a){o=!0;let u=Buffer.concat(i);i.length=0;let l=mr(),f=typeof Bun<"u"&&typeof Bun.zstdCompressSync==="function"?Bun.zstdCompressSync(u,{level:l}):Rs(u,{params:{[Tn.ZSTD_c_compressionLevel]:l}});if(r?.(u.byteLength),f.byteLength>0)yield f;return}async function*c(){for(let u=0;u<i.length;u++)yield i[u];i.length=0;for(;;){let u=await n.next();if(u.done){o=!0;return}yield u.value}}yield*Nt(c(),mr(),Is(),{onBytes:r})}finally{if(!o)await n.return?.().catch(()=>{return})}}async function*Xe(e,t,r,n=On){let i=n(t),s=8388608,a=[],o=0,c=!1,u,l,f=!1,p=!1,d;i.on("data",(m)=>{if(a.push(m),o+=m.byteLength,o>=8388608)c=!0;l?.()}),i.on("error",(m)=>{d=m,f=!0,c=!1,u?.(),u=void 0,l?.()}),i.on("end",()=>{if(!p&&!d)d=Error("compression stream ended before the input was fully written");f=!0,c=!1,u?.(),u=void 0,l?.()});let g=0,k=0,y=(async()=>{try{let m=e[Symbol.asyncIterator]();while(!0){let w=performance.now(),x=await m.next();if(g+=performance.now()-w,x.done)break;let C=x.value;r?.(C.byteLength);while(c)await new Promise((T)=>{u=T});let N=performance.now();if(!i.write(C))await je(i);k+=performance.now()-N}p=!0,i.end(),h("compressSourceWaitMs",g),h("compressWriteMs",k)}catch(m){i.destroy(m)}})();try{while(!0){while(a.length){let m=a.shift();if(o-=m.byteLength,c&&o<=4194304){c=!1;let w=u;u=void 0,w?.()}yield m}if(f)break;await new Promise((m)=>{l=m})}if(await y,d)throw d}finally{if(c=!1,u?.(),u=void 0,!f)i.destroy();await y.catch(()=>{return})}}var Nn=null,Ds=3145728;var Ze=te(()=>{ge();se();hr()});function yt(e,t,r){if(e[t]===0)return"";let n=t,i=t+r;while(n<i&&e[n]!==0)n++;return e.toString("utf8",t,n)}function ue(e,t,r){if(e[t]&128){let a=(e[t]&64)!==0?-1:0;for(let o=t;o<t+r;o++){let c=o===t?e[o]&127:e[o];a=a*256+c}return a}let n=t+r;while(t<n&&(e[t]===0||e[t]===32))t++;while(n>t&&(e[n-1]===0||e[n-1]===32))n--;let i=0;for(let s=t;s<n;s++){let a=e[s]-48;if(a<0||a>7){let o=parseInt(e.toString("ascii",t,n),8);return Number.isNaN(o)?0:o}i=i*8+a}return i}function Fn(e,t=0,r=!0){if(e.length<F)throw new R("Tar header is shorter than 512 bytes");if(r){let c=ue(e,148,8),u=0,l=0;for(let f=0;f<F;f++){let p=f>=148&&f<156?32:e[f];u+=p,l+=p>127?p-256:p}if(c!==u&&c!==l)throw new R(`Tar header checksum mismatch at offset ${t}: expected ${c}, got ${u}`)}let n=yt(e,0,100),i=yt(e,345,155),s=i?`${i}/${n}`:n,a=String.fromCharCode(e[156]||48),o;switch(a){case"0":case"\x00":case"7":o="file";break;case"1":o="hardlink";break;case"2":o="symlink";break;case"3":o="char";break;case"4":o="block";break;case"5":o="dir";break;case"6":o="fifo";break;case"S":o="file";break;case"x":o="pax";break;case"g":o="globalPax";break;case"L":o="longname";break;case"K":o="longlink";break;default:throw new R(`Unsupported tar type flag '${a}' for entry ${s}`)}return{entry:{name:s,mode:ue(e,100,8)&4095,uid:ue(e,108,8),gid:ue(e,116,8),size:ue(e,124,12),mtime:ue(e,136,12),type:o,linkname:yt(e,157,100),uname:yt(e,265,32),gname:yt(e,297,32),devmajor:ue(e,329,8),devminor:ue(e,337,8),sparse:a==="S"},headerOffset:t}}function gr(e){if(e.length<F)return!1;for(let t=0;t<F;t++)if(e[t]!==0)return!1;return!0}function yr(e){let t=new Map,r=0;while(r<e.length){let n=r;while(n<e.length&&e[n]!==32)n++;if(n>=e.length)break;let i=parseInt(e.toString("ascii",r,n),10);if(!Number.isFinite(i)||i<=0||r+i>e.length)throw new R("Malformed PAX extended header");let s=e.toString("utf8",n+1,r+i-1),a=s.indexOf("=");if(a>0)t.set(s.slice(0,a),s.slice(a+1));r+=i}return t}function Bn(e,t){let r=t.get("path");if(r!==void 0)e.name=r;let n=t.get("linkpath");if(n!==void 0)e.linkname=n;let i=t.get("size");if(i!==void 0){let l=Number(i);if(!Number.isFinite(l)||l<0)throw new R(`Invalid PAX size '${i}'`);e.size=l}let s=t.get("mtime");if(s!==void 0){let l=Number(s);if(Number.isFinite(l))e.mtime=l}let a=t.get("uid");if(a!==void 0)e.uid=Number(a)||0;let o=t.get("gid");if(o!==void 0)e.gid=Number(o)||0;let c=t.get("uname");if(c!==void 0)e.uname=c;let u=t.get("gname");if(u!==void 0)e.gname=u;if(t.has("GNU.sparse.size")||t.has("GNU.sparse.map")||t.has("GNU.sparse.major"))e.sparse=!0;return e}function Bt(e,t,r,n){if(n.length===0)return;e.write(n,t,r,"utf8")}function Ue(e,t,r,n){let i=8**(r-1)-1,s=n;if(s<0)s=0;else if(s>i)s=i;if(Number.isSafeInteger(s)){let o=s;for(let c=t+r-2;c>=t;c--)e[c]=48+o%8,o=Math.floor(o/8);e[t+r-1]=0;return}let a=s.toString(8).padStart(r-1,"0");e.write(a,t,r-1,"ascii"),e[t+r-1]=0}function Us(e){let t=0;for(let r=0;r<148;r+=4)t+=e[r]+e[r+1]+e[r+2]+e[r+3];t+=256;for(let r=156;r<F;r+=4)t+=e[r]+e[r+1]+e[r+2]+e[r+3];return t}function Ws(e){let t=Us(e);for(let r=153;r>=148;r--)e[r]=48+t%8,t=Math.floor(t/8);e[154]=0,e[155]=32}function wr(e,t){Bt(t,0,100,e.name),Ue(t,100,8,e.mode&4095),Ue(t,108,8,e.uid),Ue(t,116,8,e.gid),Ue(t,124,12,e.size),Ue(t,136,12,Math.max(0,Math.floor(e.mtime))),t[156]=zs(e.type),Bt(t,157,100,e.linkname),t.write("ustar",257,6,"ascii"),t[263]=48,t[264]=48,Bt(t,265,32,e.uname),Bt(t,297,32,e.gname),Ue(t,329,8,e.devmajor),Ue(t,337,8,e.devminor),Ws(t)}function Pt(e){let t=Buffer.alloc(F);return wr(e,t),t}function zs(e){switch(e){case"file":return 48;case"hardlink":return 49;case"symlink":return 50;case"char":return 51;case"block":return 52;case"dir":return 53;case"fifo":return 54;case"pax":return 120;case"globalPax":return 103;case"longname":return 76;case"longlink":return 75}}function Qe(e,t){let r=Buffer.byteLength(e)+Buffer.byteLength(t)+3;while(!0){let n=Buffer.byteLength(String(r))+Buffer.byteLength(e)+Buffer.byteLength(t)+3;if(n===r)break;r=n}return Buffer.from(`${r} ${e}=${t}
`,"utf8")}function kr(e){return Buffer.byteLength(e.name)>100||Buffer.byteLength(e.linkname)>100||e.size>8589934591||e.mtime<0||e.mtime>8589934591||e.uid>2097151||e.gid>2097151}function Oe(e,t={}){if(!kr(e))return{preamble:[],header:Pt(e)};let r=[];if(Buffer.byteLength(e.name)>100)r.push(Qe("path",e.name));if(e.linkname.length>0&&Buffer.byteLength(e.linkname)>100)r.push(Qe("linkpath",e.linkname));if(e.size>8589934591)r.push(Qe("size",String(e.size)));if(e.mtime<0||e.mtime>8589934591)r.push(Qe("mtime",String(e.mtime)));if(e.uid>2097151)r.push(Qe("uid",String(e.uid)));if(e.gid>2097151)r.push(Qe("gid",String(e.gid)));if(r.length===0)return{preamble:[],header:Pt(e)};let n={...e},i=[];if(r.length>0){let s=Buffer.concat(r),o={name:`PaxHeaders/${(t.paxPrefix??"entry").slice(0,80)}`,mode:420,uid:e.uid,gid:e.gid,size:s.length,mtime:e.mtime,type:"pax",linkname:"",uname:e.uname,gname:e.gname,devmajor:0,devminor:0};i.push(Pt(o),s);let c=s.length%F;if(c)i.push(Buffer.alloc(F-c));if(n.name=e.name.slice(0,100),n.linkname=e.linkname.slice(0,100),n.size>8589934591)n.size=0;if(n.mtime<0)n.mtime=0;if(n.uid>2097151)n.uid=0;if(n.gid>2097151)n.gid=0}return{preamble:i,header:Pt(n)}}var F=512,Ne;var et=te(()=>{ye();Ne=Buffer.alloc(F*2)});import{closeSync as oi,constants as ai,createReadStream as Ra,openSync as ci,readFileSync as Fa}from"node:fs";import{open as Ba}from"node:fs/promises";import*as it from"node:path";class Rr{depth;items=[];getters=[];putters=[];closed=!1;error;constructor(e){this.depth=e}async push(e){if(this.closed)throw this.error??Error("queue closed");if(this.getters.length>0){this.getters.shift()(e);return}if(this.items.length<this.depth){this.items.push(e);return}await new Promise((t,r)=>{this.putters.push({item:e,resolve:t,reject:r})})}shift(){if(this.items.length>0){let e=this.items.shift(),t=this.putters.shift();if(t)this.items.push(t.item),t.resolve();return Promise.resolve(e)}if(this.closed)return this.error?Promise.reject(this.error):Promise.resolve(void 0);return new Promise((e)=>this.getters.push(e))}close(e){if(this.closed)return;this.closed=!0,this.error=e;for(let t of this.getters.splice(0))t(void 0);for(let t of this.putters.splice(0))t.reject(e??Error("queue closed"))}}function ve(e,t){if(it.sep==="/"&&e.startsWith(t)&&e[t.length]==="/")return e.slice(t.length+1);let r=it.relative(t,e),n=r===""?".":r;if(n.startsWith(`..${it.sep}`)||n==="..")n=e;return n.split(it.sep).join("/")}function le(e){return Math.floor(e.mtimeMs/1e3)}function ui(e){return(e&Fr)===Pa}function zt(e){return(e&Fr)===Da}function fi(e){return(e&Fr)===Ia}function st(e,t){let r=-e,n=Ua[r]??"EWALK",i=Error(`Cannot access ${t}: ${n} (errno ${r})`);return i.code=n,i.errno=r,i.path=t,i}function Br(e){let t=ci(e,kt);try{return Fa(t)}finally{oi(t)}}async function hi(e){let t=await Ba(e,kt);try{return new Uint8Array(await t.readFile())}finally{await t.close()}}function Ht(e){let t=ci(e,kt);try{return Ra(e,{fd:t,autoClose:!0,highWaterMark:262144})}catch(r){throw oi(t),r}}async function*$t(e,t=262144){let r=Buffer.allocUnsafe(t),n=0;for await(let i of e){if(n===0&&i.byteLength>=t){yield i;continue}let s=0;while(s<i.byteLength){let a=Math.min(i.byteLength-s,t-n);if(r.set(i.subarray(s,s+a),n),n+=a,s+=a,n===t)yield r,r=Buffer.allocUnsafe(t),n=0}}if(n>0)yield r.subarray(0,n)}function Kt(){let e=process.env.FAST_CACHE_SYNC_READ;return e===void 0||e==="auto"?process.platform==="linux":e==="1"}var li=1048576,di=64,Fr=61440,Pa=16384,Da=32768,Ia=40960,Ua,kt;var We=te(()=>{Ua=process.platform==="darwin"?{2:"ENOENT",12:"ENOMEM",13:"EACCES",20:"ENOTDIR",22:"EINVAL",24:"EMFILE",55:"ENOBUFS",62:"ELOOP",63:"ENAMETOOLONG"}:{2:"ENOENT",12:"ENOMEM",13:"EACCES",20:"ENOTDIR",22:"EINVAL",24:"EMFILE",36:"ENAMETOOLONG",40:"ELOOP",105:"ENOBUFS"};kt=ai.O_RDONLY|(ai.O_NOFOLLOW??0)});var pi=`// Native directory walker for the save path.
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
`;var mi=()=>{};import{mkdtempSync as za,opendirSync as Ha,rmSync as $a,writeFileSync as Ka}from"node:fs";import{createRequire as Va}from"node:module";import{tmpdir as Ya}from"node:os";import{join as Pr}from"node:path";function qa(){if(typeof Bun>"u")return!1;if(process.env.FAST_CACHE_NATIVE_WALK==="0")return!1;if(process.platform==="linux"&&(process.arch==="x64"||process.arch==="arm64"))return!0;return process.env.FAST_CACHE_NATIVE_WALK==="1"}function Ja(e){if(process.env.FAST_CACHE_NATIVE_WALK==="1")return!0;let t=0,r=[...e];while(r.length>0){let n=r.pop(),i;try{i=Ha(n)}catch{continue}try{for(;;){let s=i.readSync();if(!s)break;if(t++,t>yi)return!0;if(s.isDirectory())r.push(Pr(n,s.name))}}catch{}finally{try{i.closeSync()}catch{}}}return t>yi}function ki(e){if(!qa())return;if(e&&e.length>0&&!Ja(e))return;if(bt!==void 0)return bt??void 0;let t;try{let{cc:r}=Ga("bun:ffi");t=za(Pr(Ya(),"fast-cache-"));let n=Pr(t,"walk.c");Ka(n,pi,{flag:"wx"});let i=r({source:n,symbols:ja});return bt=Xa(i),bt}catch{bt=null;return}finally{if(t)$a(t,{recursive:!0,force:!0})}}function Xa(e){return{symbols:{walkOpen:(t,r,n,i)=>{let s=e.symbols.walkOpen(Buffer.from(`${t}\x00`),(r?1:0)|(n?2:0)|(i?4:0));return s},walkWorkspace:(t,r)=>e.symbols.walkWorkspace(t,Buffer.from(`${r}\x00`)),walkNext:e.symbols.walkNext,walkClose:e.symbols.walkClose,walkCounter:(t,r)=>Number(e.symbols.walkCounter(t,r))}}}function Dr(e,t){let r=[],n=new DataView(e.buffer,e.byteOffset,t),i=0;while(i+gi<=t){let s=n.getUint8(i),a=n.getUint8(i+2),o=n.getUint32(i+4,!0),c=n.getUint32(i+8,!0),u=n.getUint32(i+12,!0),l=n.getUint32(i+16,!0),f=n.getUint32(i+20,!0),p=n.getUint32(i+24,!0),d=n.getUint32(i+32,!0)*4294967296+n.getUint32(i+28,!0),g=n.getUint32(i+40,!0)*4294967296+n.getUint32(i+36,!0),k=n.getUint32(i+48,!0)*4294967296+n.getUint32(i+44,!0),y=n.getInt32(i+56,!0)*4294967296+n.getUint32(i+52,!0),m=i+gi,w=m+o+1,x=w+p+1;if(x>t)throw Error("Truncated native walk record");let C=e.toString("utf8",m,m+o),N=p?e.toString("utf8",w,w+p):"";r.push({path:C,kind:Za(s),mode:c,uid:u,gid:l,nlink:f,size:d,ino:g,dev:k,mtime:y,linkname:N,reason:a,errno:s===255?c:0}),i=x}return r}function Za(e){switch(e){case 0:return"dir";case 1:return"file";case 2:return"symlink";case 3:return"other";case 255:return"error";default:throw Error(`Unknown native walk record kind ${e}`)}}var Ga,gi=64,wi,bt,yi=2048,ja;var bi=te(()=>{mi();Ga=Va(import.meta.url),wi={getdentsNs:0,statNs:1,sortNs:2,pathNs:3,openNs:4,readlinkNs:5,getdentsCalls:6,statCalls:7,openCalls:8,closeCalls:9,readlinkCalls:10,records:11,readNs:12,readWaitNs:13,readCalls:14,readBytes:15,encodeNs:16,summaryEntries:17,summaryFiles:18,summaryDirs:19,summarySymlinks:20,summaryHardlinks:21,summaryBytes:22,fstatNs:23,fstatCalls:24,pax:25,paxBytes:26};ja={walkOpen:{args:["ptr","i32"],returns:"i32"},walkWorkspace:{args:["i32","ptr"],returns:"void"},walkNext:{args:["i32","ptr","i32"],returns:"i32"},walkClose:{args:["i32"],returns:"void"},walkCounter:{args:["i32","i32"],returns:"u64"}}});import{closeSync as Qa,lstatSync as vi,openSync as eo,readdirSync as to,readlinkSync as ro,readSync as no}from"node:fs";import*as Re from"node:path";async function*Fe(e){let{workspace:t,roots:r,signal:n}=e,i=new Set,s=new Set,a=new Map,o={entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0},c=Math.max(0,parseInt(process.env.FAST_CACHE_GC_EVERY??"0",10)),u=0,l=ie(),f=0,p=0,d=Math.max(0,parseInt(process.env.FAST_CACHE_SAVE_GC??"0",10))*1024*1024,g=0;function k(O){if(d<=0)return;if(g+=O,g>=d)g=0,globalThis.Bun?.gc?.(!0)}let y=262144,m=Buffer.alloc(y),w=0;function x(){let O=m.subarray(0,w);return k(O.length),m=Buffer.alloc(y),w=0,O}function*C(O){let b=Oe(O,{paxPrefix:Re.basename(O.name)||"entry"});for(let _ of[...b.preamble,b.header]){if(w&&w+_.length>y)yield x();if(_.length>y)yield _;else m.set(_,w),w+=_.length}}let N;function*T(O){if(!e.reemitParentDirs)return;let b=Re.dirname(O);if(b===N)return;N=b;let _;try{_=vi(b)}catch{return}if(!_.isDirectory())return;let B=ve(b,t),v={name:B.endsWith("/")?B:`${B}/`,mode:_.mode&4095,uid:_.uid,gid:_.gid,size:0,mtime:le(_),type:"dir",linkname:"",uname:"",gname:"",devmajor:0,devminor:0};o.entries++,o.directories++,e.onEntry?.(v),yield*C(v)}async function*L(O,b){let _=Ht(O),B=_[Symbol.asyncIterator](),v=b;for(;;){let E=l?performance.now():0,S=await B.next();if(l)p+=performance.now()-E;if(S.done)break;let A=S.value;n?.throwIfAborted();let P=Math.min(A.length,v);if(P>0)v-=P,yield P===A.length?A:A.subarray(0,P);if(v<=0)break}if(_.destroy?.(),await _.cancel?.().catch(()=>{return}),v>0){let E=Buffer.alloc(Math.min(v,1048576));while(v>0){let S=Math.min(v,E.length);v-=S,yield E.subarray(0,S)}}}let V=r.length>1&&!e.disjointRoots,z=[],K,U=0;function q(O,b){if(z.length=0,K=void 0,U=0,e.linkedFilesOnly&&!zt(b.mode))throw Error(`Hardlinked file changed type during save: ${O}`);if(e.deferLinkedPath&&b.nlink>1&&zt(b.mode))return e.deferLinkedPath(O),!1;let _=ve(O,t);if(V){if(i.has(_))return!1;i.add(_)}if(ui(b.mode)){let S={name:_.endsWith("/")?_:`${_}/`,mode:b.mode&4095,uid:b.uid,gid:b.gid,size:0,mtime:b.mtime,type:"dir",linkname:"",uname:"",gname:"",devmajor:0,devminor:0};o.entries++,o.directories++,e.onEntry?.(S);for(let A of C(S))z.push(A);return!0}if(fi(b.mode)){let S={name:_,mode:511,uid:b.uid,gid:b.gid,size:0,mtime:b.mtime,type:"symlink",linkname:b.linkname??ro(O),uname:"",gname:"",devmajor:0,devminor:0};o.entries++,o.symlinks++,e.onEntry?.(S);for(let A of C(S))z.push(A);return!1}if(!zt(b.mode))return!1;if(b.nlink>1){let S=`${b.dev}:${b.ino}`,A=a.get(S);if(A!==void 0&&A!==_){let P={name:_,mode:b.mode&4095,uid:b.uid,gid:b.gid,size:0,mtime:b.mtime,type:"hardlink",linkname:A,uname:"",gname:"",devmajor:0,devminor:0};for(let D of T(O))z.push(D);o.entries++,o.hardlinks++,e.onEntry?.(P);for(let D of C(P))z.push(D);return!1}a.set(S,_)}let B=b.size,v={name:_,mode:b.mode&4095,uid:b.uid,gid:b.gid,size:B,mtime:b.mtime,type:"file",linkname:"",uname:"",gname:"",devmajor:0,devminor:0};for(let S of T(O))z.push(S);o.entries++,o.files++,e.onEntry?.(v),e.onFileBytes?.(B),o.uncompressedBytes+=B;let E=Math.ceil(B/F)*F;if(!kr(v)){if(w+F>y)z.push(x());wr(v,m.subarray(w,w+F)),w+=F}else for(let S of C(v))z.push(S);if(E<=y){if(w+E>y)z.push(x());if(B){let S=l?performance.now():0,A=eo(O,kt);try{let P=0;while(P<B){let D=no(A,m,w+P,B-P,null);if(!D)break;P+=D}}finally{Qa(A)}if(l)f+=performance.now()-S}w+=E}else{if(w)z.push(x());K=L(O,B),U=E-B}if(c>0&&++u%c===0){let S=globalThis.Bun;if(typeof S?.gc==="function")S.gc(!0)}return!1}let Y=performance.now(),M=ki(r);h("nativeWalk",M!==void 0);let H=0,j=0,W={},me=Object.entries(wi);if(M&&io(e)){h("nativeWalkEncode",!0);let O=()=>Buffer.allocUnsafe(1048576),b={},_={},B={};for(let S of[...r].sort()){if(n?.throwIfAborted(),V){if(s.has(S))continue;s.add(S)}let A=M.symbols.walkOpen(S,l,!0,e.deferLinkedPath!==void 0);if(A<0){if(A===-2||A===-20)continue;throw st(A,S)}M.symbols.walkWorkspace(A,t);try{for(;;){let P=O(),D=M.symbols.walkNext(A,P,P.length);if(D===0)break;if(D<0)throw st(D,S);k(D);let ee=0;while(ee+8<=D){let $e=P[ee],we=P.readUInt32LE(ee+4),Ee=ee+8;if(Ee+we>D)throw Error("Truncated native encode segment");if($e===0){if(we)yield P.subarray(Ee,Ee+we)}else for(let ke of Dr(P.subarray(Ee,Ee+we),we)){let Se=ke.reason,Pe=l?performance.now():0;q(ke.path,ke);for(let ar of z)yield ar;if(K){for await(let ar of K)yield ar;if(U)yield Buffer.alloc(U)}if(w)yield x();if(b[Se]=(b[Se]??0)+1,_[Se]=(_[Se]??0)+ke.size,l)B[Se]=(B[Se]??0)+performance.now()-Pe}ee=Ee+we}}}finally{for(let[P,D]of me){let ee=M.symbols.walkCounter(A,D);W[P]=(W[P]??0)+ee}M.symbols.walkClose(A)}}let v=W.summaryBytes??0;if(v)e.onFileBytes?.(v);o.entries+=W.summaryEntries??0,o.files+=W.summaryFiles??0,o.directories+=W.summaryDirs??0,o.symlinks+=W.summarySymlinks??0,o.hardlinks+=W.summaryHardlinks??0,o.uncompressedBytes+=v;let E=["none","error","type","hardlink","meta","fd"];for(let[S,A]of Object.entries(b)){let P=E[Number(S)]??`reason${S}`;h(`fallback.${P}.count`,A),h(`fallback.${P}.bytes`,_[Number(S)]??0),h(`fallback.${P}.ms`,B[Number(S)]??0)}}else if(M){let O=Buffer.allocUnsafe(262144);for(let b of[...r].sort()){if(n?.throwIfAborted(),V){if(s.has(b))continue;s.add(b)}let _=M.symbols.walkOpen(b,l);if(_<0){if(_===-2||_===-20)continue;throw st(_,b)}try{for(;;){let B=l?performance.now():0,v=M.symbols.walkNext(_,O,O.length);if(l)H+=performance.now()-B;if(v===0)break;if(v<0)throw st(v,b);let E=l?performance.now():0,S=Dr(O,v);if(l)j+=performance.now()-E;for(let A of S){if(n?.throwIfAborted(),A.kind==="error")throw st(-A.errno,A.path);q(A.path,A);for(let P of z)yield P;if(K){if(yield*K,U)yield Buffer.alloc(U)}}}}finally{if(l)for(let[B,v]of me)W[B]=(W[B]??0)+M.symbols.walkCounter(_,v);M.symbols.walkClose(_)}}}else{let O=[...r].sort().reverse();while(O.length>0){n?.throwIfAborted();let b=O.pop();if(V){if(s.has(b))continue;s.add(b)}let _;try{_=vi(b)}catch(E){let S=E.code;if(S==="ENOENT"||S==="ENOTDIR")continue;throw E}let B=q(b,{mode:_.mode,size:_.size,uid:_.uid,gid:_.gid,mtime:le(_),nlink:_.nlink,ino:_.ino,dev:_.dev});for(let E of z)yield E;if(K){if(yield*K,U)yield Buffer.alloc(U)}if(!B)continue;let v;try{v=to(b)}catch(E){let S=E.code;if(S==="ENOENT"||S==="ENOTDIR"||S==="EACCES")continue;throw E}v.sort();for(let E=v.length-1;E>=0;E--)O.push(Re.sep==="/"&&b!=="/"?`${b}/${v[E]}`:Re.join(b,v[E]))}}if(l){h("nativeWalkFfiMs",H),h("nativeWalkDecodeMs",j),h("saveReadMs",f),h("saveLargeReadMs",p);for(let[O,b]of Object.entries(W))h(`nativeWalk.${O}`,b)}if(w)yield m.subarray(0,w);if(e.emitEnd!==!1)yield Ne;if(ie())h("iterativeWalkMs",performance.now()-Y);e.onStats?.(o)}function io(e){return process.env.FAST_CACHE_NATIVE_ENCODE!=="0"&&!e.onEntry&&!e.linkedFilesOnly&&(!e.deferLinkedPath||e.disjointRoots===!0)&&!e.reemitParentDirs&&(e.roots.length===1||e.disjointRoots===!0)}var vt=te(()=>{se();bi();et();We()});import{lstatSync as so,readdirSync as ao,readlinkSync as oo}from"node:fs";import*as at from"node:path";async function*co(e){let{workspace:t,roots:r,signal:n}=e,i=new Rr(Math.max(1,parseInt(process.env.FAST_CACHE_PREFETCH??String(di),10))),s={entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0},a=Math.max(0,parseInt(process.env.FAST_CACHE_GC_EVERY??"0",10)),o=Kt(),c=ie();if(o){yield*Fe(e);return}let u=0,l=performance.now(),f=0,p=(async()=>{let m=new Set,w=new Set,x=new Map,C=async(N)=>{n?.throwIfAborted();let T=at.resolve(N);if(w.has(T))return;w.add(T);let L;try{L=so(T)}catch(U){let q=U.code;if(q==="ENOENT"||q==="ENOTDIR")return;throw U}if(e.linkedFilesOnly&&!L.isFile())throw Error(`Hardlinked file changed type during save: ${T}`);if(e.deferLinkedPath&&L.nlink>1&&L.isFile()){e.deferLinkedPath(T);return}let V=ve(T,t);if(m.has(V))return;if(m.add(V),L.isDirectory()){let q={name:V.endsWith("/")?V:`${V}/`,mode:L.mode&4095,uid:L.uid,gid:L.gid,size:0,mtime:le(L),type:"dir",linkname:"",uname:"",gname:"",devmajor:0,devminor:0};s.entries++,s.directories++,e.onEntry?.(q),await i.push(q);let Y;try{Y=ao(T)}catch(M){let H=M.code;if(H==="ENOENT"||H==="ENOTDIR"||H==="EACCES")return;throw M}Y.sort();for(let M of Y)await C(at.join(T,M));return}if(L.isSymbolicLink()){let U=oo(T),q={name:V,mode:511,uid:L.uid,gid:L.gid,size:0,mtime:le(L),type:"symlink",linkname:U,uname:"",gname:"",devmajor:0,devminor:0};s.entries++,s.symlinks++,e.onEntry?.(q),await i.push(q);return}if(!L.isFile())return;if(L.nlink>1){let U=`${L.dev}:${L.ino}`,q=x.get(U);if(q!==void 0){let Y={name:V,mode:L.mode&4095,uid:L.uid,gid:L.gid,size:0,mtime:le(L),type:"hardlink",linkname:q,uname:"",gname:"",devmajor:0,devminor:0};s.entries++,s.hardlinks++,e.onEntry?.(Y),await i.push(Y);return}x.set(U,V)}let z=L.size,K={name:V,mode:L.mode&4095,uid:L.uid,gid:L.gid,size:z,mtime:le(L),type:"file",linkname:"",uname:"",gname:"",devmajor:0,devminor:0,absolute:T};if(z<=li)if(o)if(c){let U=performance.now();K.data=Br(T),f+=performance.now()-U}else K.data=Br(T);else K.prefetch=hi(T),K.prefetch.catch(()=>{return});s.entries++,s.files++,e.onEntry?.(K),await i.push(K)};try{let N=[...r].sort();for(let T of N)await C(T);i.close(),h("producerMs",performance.now()-l),h("producerReadMs",f)}catch(N){throw i.close(N),N}})();function*d(m){let w=Oe(m,{paxPrefix:at.basename(m.name)||"entry"});for(let x of w.preamble)yield x;yield w.header}let g=async function*(m,w){if(w===0)return;let x=Ht(m),C=w;for await(let N of x){n?.throwIfAborted();let T=N,L=Math.min(T.length,C);if(L>0)C-=L,yield L===T.length?T:T.subarray(0,L);if(C<=0)break}if(x.destroy?.(),await x.cancel?.().catch(()=>{return}),C>0){let N=Buffer.alloc(Math.min(C,1048576));while(C>0){let T=Math.min(C,N.length);C-=T,yield N.subarray(0,T)}}},k=0,y=performance.now();try{while(!0){let m=await i.shift();if(!m)break;n?.throwIfAborted();for(let C of d(m))yield C;if(m.type!=="file")continue;e.onFileBytes?.(m.size),s.uncompressedBytes+=m.size;let w=0;if(m.data){let C=m.data,N=Math.min(C.byteLength,m.size);if(N>0)w=N,yield N===C.byteLength?C:C.subarray(0,N)}else if(m.prefetch){let C=c?performance.now():0,N=await m.prefetch;if(c)k+=performance.now()-C;let T=Math.min(N.byteLength,m.size);if(T>0)w=T,yield T===N.byteLength?N:N.subarray(0,T)}else if(m.absolute)for await(let C of g(m.absolute,m.size))w+=C.byteLength,yield C;if(w<m.size){let C=m.size-w,N=Buffer.alloc(Math.min(C,1048576));while(C>0){let T=Math.min(C,N.length);C-=T,yield N.subarray(0,T)}}let x=m.size%F;if(x!==0)yield Buffer.alloc(F-x);if(a>0&&++u%a===0){let C=globalThis.Bun;if(typeof C?.gc==="function")C.gc(!0)}}if(e.emitEnd!==!1)yield Ne;h("consumerMs",performance.now()-y),h("consumerReadMs",k),e.onStats?.(s)}finally{i.close(),await p.catch(()=>{return})}}async function*Ir(e){yield*$t(co(e))}var Ur=te(()=>{se();et();vt();We()});import{opendirSync as lo}from"node:fs";import*as Ei from"node:path";function uo(e,t){let r=0,n=[...e];while(n.length>0){let i=n.pop(),s;try{s=lo(i)}catch{continue}try{for(;;){let a=s.readSync();if(!a)break;if(r++,r>t)return!1;if(a.isDirectory())n.push(Ei.join(i,a.name))}}catch{}finally{try{s.closeSync()}catch{}}}return!0}function ze(e){if(e.linkedFilesOnly||e.reemitParentDirs)return Fe(e);if(!Kt()&&process.platform==="darwin"&&(process.env.FAST_CACHE_SYNC_READ===void 0||process.env.FAST_CACHE_SYNC_READ==="auto")&&uo(e.roots,1024))return Fe(e);return Ir(e)}var Vt=te(()=>{We();vt();Ur()});import{createReadStream as fo,lstatSync as ho,mkdtempSync as mo,readFileSync as po,readdirSync as go,rmSync as Si}from"node:fs";import{lstat as yo,readdir as wo}from"node:fs/promises";import{spawn as ko}from"node:child_process";import{cpus as bo,tmpdir as vo}from"node:os";import*as Be from"node:path";function Yt(e,t,r){return Fe({workspace:e.workspace,roots:t,signal:e.signal,disjointRoots:!0,linkedFilesOnly:!0,reemitParentDirs:!0,emitEnd:!1,onEntry:e.onEntry,onStats:(n)=>Et(r,n)})}function Eo(){return{entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0}}function Gt(e){try{let t=JSON.parse(po(e,"utf8"));if(!Array.isArray(t.linkedPaths)||!t.stats)throw Error("Invalid fragment sidecar");return t}catch(t){throw Error(`Cannot read fragment metadata: ${e}`,{cause:t})}}function Et(e,t){e.entries+=t.entries,e.files+=t.files,e.directories+=t.directories,e.symlinks+=t.symlinks,e.hardlinks+=t.hardlinks,e.uncompressedBytes+=t.uncompressedBytes}async function Co(e){let t=Array(e.length).fill(0),r=0,n=async()=>{while(r<e.length){let i=r++;t[i]=await Ao(e[i])}};return await Promise.all(Array.from({length:Math.min(_o,e.length)},n)),t}async function Ao(e){let t=0,r=[e];while(r.length>0){let n=r.splice(Math.max(0,r.length-So)),i=await Promise.all(n.map(async(s)=>{try{let a=await yo(s);if(a.isDirectory())try{return{current:s,children:await wo(s)}}catch{return}if(a.isFile())t+=a.size}catch{}return}));for(let s of i){if(!s)continue;for(let a of s.children)r.push(Be.join(s.current,a))}}return t}function xo(e,t,r,n){let i=[],s=0;for(let a=0;a<r;a++){let o=r-a;if(o===1){i.push(e.slice(s));break}let c=0;for(let g=s;g<e.length;g++)c+=t[g]??0;let u=c/o,l=a===0&&n>0?u*Math.min(1,n):u,f=[],p=0,d=e.length-(o-1);while(s<d)if(f.push(e[s]),p+=t[s]??0,s++,p>=l)break;i.push(f)}return i}async function ot(e){let t=e.roots[0];if(process.env.FAST_CACHE_FRAGMENT_READY!=="1")return null;if(process.env.FAST_CACHE_PARALLEL_SAVE==="0")return null;if(!t||process.platform!=="linux"&&process.platform!=="darwin"||e.roots.length!==1)return null;let r;try{r=ho(t)}catch{return null}if(!r.isDirectory())return null;let n=go(t).sort(),i=Math.max(2,parseInt(process.env.FAST_CACHE_PARALLEL_MIN_CHILDREN??"64",10));if(n.length<i)return null;let s=parseInt(process.env.FAST_CACHE_PARALLEL_WORKERS??"0",10),a=Math.min(s>0?s:Math.min(4,Math.max(1,bo().length-1)),n.length);if(a<2)return null;let o=n.map((p)=>Be.join(t,p)),c=Math.max(0,parseFloat(process.env.FAST_CACHE_FIRST_FRAME_FRACTION??"0.5")||0),u=process.env.FAST_CACHE_PARALLEL_BALANCE!=="0",l,f=[];if(u){let p=performance.now(),d=await Co(o);h("parallelEstimateMs",Math.round((performance.now()-p)*10)/10),l=xo(o,d,a,c);let g=new Map;o.forEach((k,y)=>g.set(k,d[y])),f=l.map((k)=>k.reduce((y,m)=>y+(g.get(m)??0),0))}else{let p=Math.ceil(n.length/a);l=[];for(let d=0;d<n.length;d+=p)l.push(o.slice(d,d+p))}return{root:t,rootStat:r,children:n,groups:l,estimatedBytes:f}}async function*Wr(e,t){let r=t===void 0?await ot(e):t;if(!r){yield*ze(e);return}let{root:n,rootStat:i,groups:s}=r,a=mo(Be.join(vo(),"fast-cache-frag-")),o=process.env.FAST_CACHE_FRAGMENT_SCRIPT||"",c=o?[o,"--write-fragment"]:["--write-fragment"],u=s.map((l,f)=>{let p=Be.join(a,`${f}.tar`),d=Be.join(a,`${f}.hardlinks.json`),g=ko(process.execPath,[...c,p,e.workspace,...l],{env:{...process.env,FAST_CACHE_DEFERRED_HARDLINKS:d},stdio:["ignore","ignore","pipe"]}),k=[];g.stderr?.on("data",(m)=>k.push(m));let y=new Promise((m,w)=>{g.on("error",w),g.on("exit",(x)=>m(x??1))});return{child:g,output:p,sidecar:d,exited:y,stderr:k}});try{let l=ve(n,e.workspace),f={name:l.endsWith("/")?l:`${l}/`,mode:i.mode&4095,uid:i.uid,gid:i.gid,size:0,mtime:le(i),type:"dir",linkname:"",uname:"",gname:"",devmajor:0,devminor:0},p=Oe(f,{paxPrefix:Be.basename(f.name)||"entry"});for(let k of p.preamble)yield k;yield p.header;for(let k of u){let y=await k.exited;if(y!==0)throw Error(`Save fragment failed (${y}): ${Buffer.concat(k.stderr).toString("utf8").slice(-2e3)}`);let m=fo(k.output);for await(let w of m)yield w;Si(k.output,{force:!0})}let d=[],g=Eo();for(let k of u){let y=Gt(k.sidecar);Et(g,y.stats);for(let m of y.linkedPaths)d.push(m)}if(d.length)yield*Yt(e,d,g);if(g.entries++,g.directories+=1,e.emitEnd!==!1)yield Ne;h("parallelFragments",s.length),h("deferredHardlinks",g.hardlinks),e.onStats?.(g)}finally{for(let l of u)if(l.child.exitCode===null)l.child.kill("SIGKILL");Si(a,{recursive:!0,force:!0})}}var So=64,_o=8;var zr=te(()=>{se();et();vt();Vt();We()});function _i(e,t){if((process.platform==="linux"||process.platform==="darwin")&&e.roots.length===1&&process.env.FAST_CACHE_PARALLEL_SAVE!=="0")return $t(Wr(e,t));return ze(e)}var qt=te(()=>{We();zr();Vt();We();vt();Ur();Vt();zr()});import{createWriteStream as qc,writeFileSync as Jc}from"node:fs";function jc(){let e=process.env.FAST_CACHE_ZSTD_LEVEL,t=e===void 0?NaN:parseInt(e,10);return Number.isFinite(t)?Math.max(1,Math.min(22,t)):3}function Xc(){let e=process.env.FAST_CACHE_ZSTD_WORKERS,t=e===void 0?0:parseInt(e,10)||0;return t>0?Math.min(8,t):1}async function ks(e,t,r){let n=performance.now(),i=process.cpuUsage(),s=qc(e,{highWaterMark:1048576}),a=process.env.FAST_CACHE_DEFERRED_HARDLINKS,o=[],c,u={workspace:t,roots:r,disjointRoots:!0,deferLinkedPath:a?(d)=>o.push(d):void 0,emitEnd:!1,onStats:(d)=>{c=d}},l=process.env.FAST_CACHE_FRAGMENT_COMPRESSION,f=ze(u),p=l==="zstd"?Nt(f,jc(),Xc(),{endMarker:!1}):l==="gzip"?Xe(f,"gzip"):f;try{for await(let d of p)if(!s.write(d))await new Promise((g,k)=>{s.once("drain",g),s.once("error",k)})}finally{await new Promise((d,g)=>s.end((k)=>k?g(k):d()))}if(a){let d=process.cpuUsage(i);Jc(a,JSON.stringify({linkedPaths:o,cpuUserMs:d.user/1e3,cpuSystemMs:d.system/1e3,wallMs:performance.now()-n,stats:c??{entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0}}))}}var bs=te(()=>{qt();Ze();hr();ge()});_e();se();_e();se();function _s(){let e=process.env.GITHUB_SERVER_URL;if(!e)return!1;let t=new URL(e).hostname.toLowerCase();return t!=="github.com"&&![".ghe.com",".localhost"].some((r)=>t.endsWith(r))}function Ge(){if(_s())return"v1";return process.env.ACTIONS_CACHE_SERVICE_V2?"v2":"v1"}function Mt(){if(Ge()==="v2")return process.env.ACTIONS_RESULTS_URL||"";return process.env.ACTIONS_CACHE_URL||process.env.ACTIONS_RESULTS_URL||""}function Ot(e=process.env,t=process.platform){return t==="linux"&&e.GITHUB_ACTIONS==="true"&&e.RUNNER_ENVIRONMENT==="github-hosted"}function gn(e=process.env,t=process.platform){return t==="darwin"&&e.GITHUB_ACTIONS==="true"&&e.RUNNER_ENVIRONMENT==="github-hosted"}function yn(e=process.env,t=process.platform){return t==="win32"&&e.GITHUB_ACTIONS==="true"&&e.RUNNER_ENVIRONMENT==="github-hosted"}function dr(){if(Ge()==="v2")return!!process.env.ACTIONS_RESULTS_URL;return!!process.env.ACTIONS_CACHE_URL}var wn=["none","read","write","write-only"];function qe(){return(process.env.ACTIONS_CACHE_MODE||"").trim().toLowerCase()}function kn(e=qe()){if(!wn.includes(e))return!0;return e==="read"||e==="write"}function bn(e=qe()){if(!wn.includes(e))return!0;return e==="write"||e==="write-only"}function Te(){let e=process.env.ACTIONS_RUNTIME_TOKEN;if(!e)throw Error("Unable to get the ACTIONS_RUNTIME_TOKEN env variable");return e}_e();ge();ye();se();Ze();import*as er from"node:path";ye();se();et();import{spawnSync as na}from"node:child_process";import{chmodSync as ia,closeSync as Kn,constants as Ae,fchmodSync as Vn,futimesSync as Yn,lstatSync as Sr,mkdirSync as sa,openSync as It,realpathSync as Gn,unlinkSync as aa,utimesSync as oa,writeSync as qn,writevSync as ca}from"node:fs";import{link as la,lstat as tt,lutimes as da,mkdir as ua,open as _r,realpath as Cr,symlink as fa,unlink as wt}from"node:fs/promises";import{availableParallelism as ha,cpus as ma}from"node:os";import*as I from"node:path";import{mkdtempSync as Ks,rmSync as Vs,writeFileSync as Ys}from"node:fs";import{createRequire as Gs}from"node:module";import{tmpdir as qs}from"node:os";import{join as Dn}from"node:path";import{Worker as Js}from"node:worker_threads";var br=`// Linux x86-64 ABI. Compiled in memory by Bun's bundled TCC; no system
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
`;var Pn=`// macOS implementation of the batched small-file writer. The batch layout is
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
`;var js=Gs(import.meta.url),Xs=`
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
`,In=16,Un=16,Zs=1,Qs=2,vr=2147483647;function Dt(e,t){if(!Number.isSafeInteger(e)||e<0||e>vr-(t-1))throw Error("write batch too large");return e+t-1&~(t-1)}function Wn(e){return Number.isInteger(e)&&e>=0&&e<=4294967295}function zn(){if(process.platform!=="linux"||process.arch!=="x64"||typeof Bun>"u")return;let e;try{let{cc:t}=js("bun:ffi");e=Ks(Dn(qs(),"fast-cache-"));let r=Dn(e,"write.c");return Ys(r,br,{flag:"wx"}),t({source:r,symbols:{writeBatch:{args:["ptr","i32"],returns:"i32"}}})}catch{return}finally{if(e)Vs(e,{recursive:!0,force:!0})}}function Hn(e,t){let r=$n(t),n=Buffer.from(r),i=new DataView(r),s;try{s=e.symbols.writeBatch(n,r.byteLength)}catch{s=void 0}return{buffer:n,dataOffset:i.getUint32(4,!0),results:new Int32Array(r,i.getUint32(8,!0),t.length),status:s}}function $n(e){let t=e.length,r=0,n=0,i=0;for(let y of e){if(y.path.includes("\x00"))throw Error("write path contains NUL");if(!Number.isSafeInteger(y.size)||y.size<0||y.size>vr)throw Error("invalid write job size");if(!Number.isInteger(y.mode)||y.mode<0||y.mode>65535)throw Error("invalid write job mode");let m=0;for(let w of y.chunks)if(m+=w.length,!Number.isSafeInteger(m)||m>y.size)throw Error("write job chunk size mismatch");if(m!==y.size)throw Error("write job chunk size mismatch");if(r+=Buffer.byteLength(y.path)+1,n+=y.size,n>vr)throw Error("write batch too large");if(!Wn(y.mtime))i++}let s=In+t*Un,a=Dt(s+r,8),o=Dt(a+n,4),c=Dt(o+t*4,8),u=new ArrayBuffer(Dt(c+i*8,8)),l=new DataView(u),f=new Uint8Array(u),p=Buffer.from(u);l.setUint32(0,t,!0),l.setUint32(4,a,!0),l.setUint32(8,o,!0);let d=s,g=a,k=c;for(let y=0;y<t;y++){let m=e[y],w=In+y*Un,x=Buffer.byteLength(m.path),C=Wn(m.mtime);if(p.write(m.path,d,x,"utf8"),f[d+x]=0,l.setUint32(w,d,!0),l.setUint32(w+4,m.size,!0),l.setUint16(w+8,m.mode,!0),C)l.setUint16(w+10,m.size>0?Zs:0,!0),l.setUint32(w+12,m.mtime,!0);else l.setUint16(w+10,Qs,!0),l.setUint32(w+12,k,!0),l.setFloat64(k,m.mtime,!0),k+=8;d+=x+1;for(let N of m.chunks)f.set(N,g),g+=N.length;m.chunks.length=0}return u}var ea=1048576,ta=67108864,ra=256;class Er{workers=[];queue=[];batchSize;maxPending;maxPendingBytes;capacityWaiters=[];pending=0;pendingBytes=0;closed=!1;diag;constructor(e,t={}){let r=t.wide===!0,n=Math.max(1,e);if(this.diag=process.env.FAST_CACHE_WRITE_DIAG==="1"?{workers:n,batchSize:0,enqueuedJobs:0,queueDepthMax:0,pendingMax:0,capacityWaits:0,capacityWaitMs:0,dispatchBatches:0,workerBatchCount:0,workerBatchMs:0,workerBatchMaxMs:0,workerFiles:0,workerJsFiles:0,workerNativeFiles:0,workerOverwrites:0,workerUnlinks:0,workerChmods:0,workerFutimens:0,workerCreateMs:0,workerWriteMs:0,workerMetaMs:0,workerCloseMs:0,postMessageMs:0,closeWaitMs:0}:void 0,this.batchSize=Math.max(1,t.batchSize??(r?ra:process.platform==="linux"?64:32)),this.maxPending=Math.max(1,t.maxPending??(r?1024:256)),this.maxPendingBytes=r?ta:Number.POSITIVE_INFINITY,this.diag)this.diag.batchSize=this.batchSize;for(let i=0;i<n;i++)try{let s=process.env.FAST_CACHE_NATIVE_WRITE,a=new Js(Xs,{eval:!0,workerData:typeof Bun>"u"?void 0:process.platform==="linux"&&process.arch==="x64"?s==="0"?void 0:br:process.platform==="darwin"&&s==="1"?Pn:void 0}),o={worker:a,busy:!1,dead:!1,jobs:[]};a.on("message",(u)=>{if(this.diag){if(o.dispatchStartedAt!==void 0){let p=performance.now()-o.dispatchStartedAt;this.diag.workerBatchCount++,this.diag.workerBatchMs+=p,this.diag.workerBatchMaxMs=Math.max(this.diag.workerBatchMaxMs,p),o.dispatchStartedAt=void 0}let f=u.__diag;if(f)this.diag.workerFiles+=f.files??0,this.diag.workerJsFiles+=f.jsFiles??0,this.diag.workerNativeFiles+=f.nativeFiles??0,this.diag.workerOverwrites+=f.overwrites??0,this.diag.workerUnlinks+=f.unlinks??0,this.diag.workerChmods+=f.chmods??0,this.diag.workerFutimens+=f.futimens??0,this.diag.workerCreateMs+=f.createMs??0,this.diag.workerWriteMs+=f.writeMs??0,this.diag.workerMetaMs+=f.metaMs??0,this.diag.workerCloseMs+=f.closeMs??0}let l=o.jobs;o.jobs=[],o.busy=!1;for(let f=0;f<l.length;f++){let p=u[f];l[f].onDone(p===void 0?void 0:Error(p)),this.pending--,this.pendingBytes-=l[f].job.size}this.wakeCapacity(),this.dispatch()});let c=(u)=>{o.dead=!0;for(let l of o.jobs)l.onDone(u),this.pending--,this.pendingBytes-=l.job.size;if(o.jobs=[],o.busy=!1,!this.available)this.failQueued(u);this.wakeCapacity(),this.dispatch()};a.on("error",c),a.on("exit",()=>c(Error("write worker exited"))),this.workers.push(o)}catch{break}}get available(){return!this.closed&&this.workers.some((e)=>!e.dead)}enqueue(e,t){if(!this.available){t(Error("write pool unavailable"));return}if(!this.hasCapacity(e.size))return this.waitForCapacity(e,t);if(this.pending++,this.pendingBytes+=e.size,this.queue.push({job:e,onDone:t}),this.diag)this.diag.enqueuedJobs++,this.diag.queueDepthMax=Math.max(this.diag.queueDepthMax,this.queue.length),this.diag.pendingMax=Math.max(this.diag.pendingMax,this.pending);this.dispatch()}hasCapacity(e){if(this.pending>=this.maxPending)return!1;return this.pending===0||this.pendingBytes+e<=this.maxPendingBytes}async waitForCapacity(e,t){while(this.available&&!this.hasCapacity(e.size))if(this.diag){let r=performance.now();this.diag.capacityWaits++,await new Promise((n)=>this.capacityWaiters.push({size:e.size,resolve:n})),this.diag.capacityWaitMs+=performance.now()-r}else await new Promise((r)=>this.capacityWaiters.push({size:e.size,resolve:r}));return this.enqueue(e,t)}wakeCapacity(){while(this.capacityWaiters.length>0&&this.hasCapacity(this.capacityWaiters[0].size))this.capacityWaiters.shift().resolve()}dispatch(){if(this.closed)return;for(let e of this.workers){if(e.busy||e.dead)continue;if(this.queue.length===0)return;let t=Math.min(this.batchSize,this.queue.length),r=0;for(let i=0;i<t;i++){let s=this.queue[i].job.size;if(i&&r+s>ea){t=i;break}r+=s}if(process.platform==="linux"&&t<this.queue.length){let i=this.queue[t].job.path,s=i.slice(0,i.lastIndexOf("/")+1),a=t;while(a>t/2&&this.queue[a-1].job.path.startsWith(s))a--;if(a>t/2)t=a}let n=this.queue.splice(0,t);if(e.busy=!0,e.jobs=n,this.diag)this.diag.dispatchBatches++,e.dispatchStartedAt=performance.now();try{let i=$n(n.map((s)=>s.job));if(this.diag){let s=performance.now();e.worker.postMessage(i,[i]),this.diag.postMessageMs+=performance.now()-s}else e.worker.postMessage(i,[i])}catch(i){if(this.diag)e.dispatchStartedAt=void 0;e.busy=!1,e.jobs=[];for(let s of n)s.onDone(i),this.pending--,this.pendingBytes-=s.job.size;this.wakeCapacity()}}}failQueued(e){for(let t of this.queue.splice(0))t.onDone(e),this.pending--,this.pendingBytes-=t.job.size}async close(){let e=this.diag?performance.now():0;if(this.closed=!0,this.failQueued(Error("write pool closed")),this.wakeCapacity(),await Promise.allSettled(this.workers.map((t)=>t.worker.terminate())),this.diag)this.diag.closeWaitMs=performance.now()-e;this.workers.length=0}}var Ar=new Map,Jn=!1;function xr(e){if(!Jn)Jn=!0,process.on("exit",()=>{for(let[n,i]of Ar)process.stderr.write(`leaked FileHandle fd=${n}
${i}
`)});let t=e.fd;Ar.set(t,Error(`opened fd ${t}`).stack??"");let r=e.close.bind(e);return e.close=async()=>(Ar.delete(t),r()),e}var pa=16777216,Ut=Promise.resolve(),jn=64,ga=128,Xn=4e4,ya=1048576,Wt=4194304,wa=4194304,ka=/(?:^|\/)\.{1,2}(?:\/|$)|^\/|\/\/|\/$|\0/,Lr=Ae.O_NOFOLLOW??0,ba=8,va="/usr/bin/chattr";function Ea(e,t){if(process.platform!=="linux")return{status:null,error:Error("chattr is only available on Linux")};let r=na(e,t,{stdio:"ignore",windowsHide:!0});return{status:r.status,error:r.error}}function rt(){return process.platform==="win32"}function Sa(e){let t=e.replace(/\//g,"\\");if(/^(\\\\[?.]\\)/.test(t)||t.includes("\\\\.\\"))return"Unsafe Windows device path";let r=t.split("\\");for(let n=0;n<r.length;n++){let i=r[n];if(!i||i==="."||i==="..")continue;if(i.endsWith(".")||i.endsWith(" "))return"Unsafe Windows path component";let s=n===0&&/^[a-zA-Z]:$/.test(i);if(!s&&i.includes(":"))return"Unsafe Windows path component";if(s)continue;let a=i.split(".")[0].toLowerCase();if(/^(con|prn|aux|nul|com[1-9]|lpt[1-9])$/.test(a))return"Reserved Windows device name"}return}function _a(e){let t=I.resolve(e);if(rt())t=t.toLowerCase();return t}function fe(e,t){let r=e,n=t;if(rt())r=r.toLowerCase(),n=n.toLowerCase();if(r===n)return!0;let i=n.endsWith(I.sep)?n:`${n}${I.sep}`;return r.startsWith(i)}class Tr{destination;allowedRoots;concurrency;maxBuffered;umask;signal;onEntry;onWarning;deferDirectoryMetadata;blockedSymlinks;fastTar;onDeferredHardlink;state="header";remainder=Buffer.alloc(0);parsedBytes=0;currentFile;remainingData=0;remainingPadding=0;fileWritten=0;meta;pendingPax;globalPax=new Map;pendingLongName;pendingLongLink;activeFiles=0;pendingFiles=0;completedFiles=0;gcEvery=Math.max(0,parseInt(process.env.FAST_CACHE_GC_EVERY??"10000",10));bufferedBytes=0;slotWaiters=[];bufferWaiters=[];drainWaiters=[];firstError;dirSafe=new Set;lastDir="";lastDirSync="";dirPromises=new Map;symlinkParents=new Set;canonicalRootsPromise;canonicalRootsSyncCache;syncLimit;writeWorkers;writeWorkersAuto;wide=!1;archiveBytes;smallFiles=0;writePool;pendingHardlinks=[];pendingHardlinkTargets=new Map;hardlinkConcurrency;hardlinkSourceMs=0;hardlinkSafetyMs=0;hardlinkTargetPrepMs=0;hardlinkLinkMs=0;finishWriterWaitMs=0;finishHardlinkMs=0;finishDirMetaMs=0;openHandles=0;dirMeta=new Map;inlineJobs=[];inlineNative;inlineNativeChecked=!1;inlineFiles=0;inlineBytes=0;inlineHostCache;noatimeRoots;noatimeSpawn;onDirectoryCreated;noatimeCalls=0;noatimeWarned=!1;onFirstFileStart;onFirstFileOpen;firstFileStarted=!1;firstFileOpened=!1;stats={entries:0,files:0,directories:0,symlinks:0,hardlinks:0,skipped:0,fileBytes:0,maxBufferedBytes:0,maxActiveFiles:0,inlineNativeFiles:0,noatimeRoots:0};constructor(e){this.destination=I.resolve(e.destination);let t=[this.destination,...e.allowedRoots??[]].map(_a);this.allowedRoots=[...new Set(t)],this.concurrency=Math.max(1,e.concurrency??64),this.maxBuffered=Math.max(1048576,e.maxBufferedBytes??134217728),this.umask=e.umask??process.umask(),this.signal=e.signal,this.onEntry=e.onEntry,this.onWarning=e.onWarning,this.deferDirectoryMetadata=e.deferDirectoryMetadata===!0,this.blockedSymlinks=(e.blockedSymlinks??[]).map((c)=>I.isAbsolute(c)?I.normalize(c):I.resolve(this.destination,c)),this.fastTar=e.fastTar===!0,this.onDeferredHardlink=e.onDeferredHardlink;let r=parseInt(process.env.FAST_CACHE_HARDLINK_CONCURRENCY??"",10);this.hardlinkConcurrency=Number.isFinite(r)&&r>0?Math.min(64,Math.floor(r)):Math.min(32,this.concurrency);let n=e.noatimeRoots;this.noatimeRoots=n&&n.length>0?new Set(n.map((c)=>I.resolve(c))):void 0,this.noatimeSpawn=e.noatimeSpawn??Ea,this.onDirectoryCreated=e.onDirectoryCreated,this.onFirstFileStart=e.onFirstFileStart,this.onFirstFileOpen=e.onFirstFileOpen;let i=process.platform==="win32"?4:process.platform==="darwin"?4:process.platform==="linux"?2:0,s=process.env.FAST_CACHE_WRITE_WORKERS;this.writeWorkersAuto=s===void 0||s==="auto";let a=Math.max(0,parseInt(s&&s!=="auto"?s:String(i),10));this.writeWorkers=a;let o=process.env.FAST_CACHE_SYNC_EXTRACT_LIMIT;this.syncLimit=o!==void 0?Math.max(0,parseInt(o,10)):a>0?262144:0}checkAllowedResolved(e,t){if(e.includes("\x00"))throw new R(`Tar entry contains a NUL byte: ${JSON.stringify(t)}`);if(rt()){if(/^[a-zA-Z]:/.test(t)||t.startsWith("//")||t.startsWith("\\\\")){if(!this.allowedRoots.some((r)=>fe(e,r)))throw new R(`Tar entry escapes allowed roots: ${t}`)}}if(!this.allowedRoots.some((r)=>fe(e,r)))throw new R(`Tar entry escapes allowed roots: ${t}`)}resolveEntryTarget(e){if(!e)throw new R("Tar entry has an empty name");if(rt()){let r=Sa(e);if(r)throw new R(`${r}: ${e}`)}let t;if(I.sep==="/"&&this.destination!=="/"&&!ka.test(e))t=`${this.destination}/${e}`;else{let r=rt()?e.replace(/\//g,"\\"):e;t=I.isAbsolute(r)?I.normalize(r):I.resolve(this.destination,r),this.checkAllowedResolved(t,e)}for(let r of this.blockedSymlinks)if(t!==r&&fe(t,r))throw new R(`Tar entry is below an archive symlink: ${e}`);return t}isBoundaryOrAncestor(e){if(fe(this.destination,e))return!0;for(let t of this.allowedRoots)if(fe(t,e))return!0;return!1}get openFileHandles(){return this.openHandles}setFastTar(e){this.fastTar=e,this.refreshWide()}setArchiveBytes(e){this.archiveBytes=e,this.refreshWide()}adaptiveLargeFramed(){return this.writeWorkersAuto&&this.fastTar&&this.archiveBytes!==void 0&&this.archiveBytes>=wa&&process.platform==="linux"&&process.arch==="x64"&&typeof Bun<"u"&&ha()>=4}refreshWide(){this.wide=this.adaptiveLargeFramed()}workerCount(){if(!this.adaptiveLargeFramed())return this.writeWorkers;return Math.max(this.writeWorkers,4)}canonicalRoots(){return this.canonicalRootsPromise??=(async()=>{let e=[];for(let t of this.allowedRoots)try{e.push(await Cr(t))}catch{e.push(t)}return e})(),this.canonicalRootsPromise}canonicalRootsSync(){if(!this.canonicalRootsSyncCache){let e=[];for(let t of this.allowedRoots)try{e.push(Gn(t))}catch{e.push(t)}this.canonicalRootsSyncCache=e}return this.canonicalRootsSyncCache}ensureParentSync(e){if(!this.wide||I.sep!=="/"){this.ensureDirSync(I.dirname(e));return}let t=e.lastIndexOf("/");if(t<=0){this.ensureDirSync(I.dirname(e));return}let r=e.slice(0,t);if(this.hasSymlinkAncestor(r))throw new R(`Refusing to write through archive-created symlink: ${r}`);if(r===this.lastDirSync)return;if(this.dirSafe.has(r)){this.lastDirSync=r;return}this.ensureDirSync(r)}hasSymlinkAncestor(e){if(this.symlinkParents.size===0)return!1;let t=this.symlinkKey(e);for(;;){if(this.symlinkParents.has(t))return!0;let r=I.dirname(t);if(r===t)return!1;t=r}}symlinkKey(e){return rt()?e.toLowerCase():e}invalidateDirectoryState(e){let t=I.resolve(e),r=(n)=>{let i=I.resolve(n);return i===t||fe(i,t)};for(let n of[...this.dirSafe])if(r(n))this.dirSafe.delete(n);if(this.lastDirSync&&r(this.lastDirSync))this.lastDirSync="";if(this.lastDir&&r(this.lastDir))this.lastDir="";for(let n of[...this.dirPromises.keys()])if(r(n))this.dirPromises.delete(n);for(let n of[...this.dirMeta.keys()])if(r(n))this.dirMeta.delete(n)}async drainPendingFiles(){this.flushInline();while(this.pendingFiles>0)await new Promise((e)=>this.drainWaiters.push(e))}maybeApplyNoatime(e){if(!this.noatimeRoots?.has(e))return;if(this.noatimeCalls>=ba)return;this.noatimeCalls++;let t;try{t=this.noatimeSpawn(va,["+A",e])}catch(r){t={status:null,error:r}}if(t.error||t.status!==0){if(!this.noatimeWarned){this.noatimeWarned=!0;let r=t.error?.message??`chattr exited with ${t.status}`;this.onWarning?.(`Could not set no-atime on ${e}: ${r}`)}return}this.stats.noatimeRoots++}notifyDirectoryCreated(e){if(!this.onDirectoryCreated)return;try{this.onDirectoryCreated(e)}catch{}}ensureDirSync(e){if(e===this.lastDirSync&&!this.hasSymlinkAncestor(I.resolve(e)))return;let t=I.resolve(e);if(t===I.parse(t).root){this.dirSafe.add(t),this.lastDirSync=e;return}if(this.hasSymlinkAncestor(t))throw new R(`Refusing to write through archive-created symlink: ${t}`);if(this.dirSafe.has(t)){this.lastDirSync=e;return}let r=I.dirname(t);if(r!==t)this.ensureDirSync(r);try{sa(t),this.dirSafe.add(t),this.lastDirSync=e,this.maybeApplyNoatime(t),this.notifyDirectoryCreated(t);return}catch(i){if(i.code!=="EEXIST")throw i}let n=Sr(t);if(n.isSymbolicLink()){if(!this.isBoundaryOrAncestor(t)){let i=Gn(t);if(!this.canonicalRootsSync().some((s)=>fe(i,s)))throw new R(`Directory symlink points outside allowed roots: ${t}`)}}else if(!n.isDirectory())throw new R(`Expected a directory at ${t}`);this.dirSafe.add(t),this.lastDirSync=e}async ensureDir(e){if(e===this.lastDir&&!this.hasSymlinkAncestor(I.resolve(e)))return;let t=I.resolve(e);if(t===I.parse(t).root){this.dirSafe.add(t),this.lastDir=e;return}if(this.hasSymlinkAncestor(t))throw new R(`Refusing to write through archive-created symlink: ${t}`);if(this.dirSafe.has(t)){this.lastDir=e;return}let r=this.dirPromises.get(t);if(r)return r;let n=I.dirname(t),i=(async()=>{if(n!==t)await this.ensureDir(n);try{await ua(t),this.dirSafe.add(t),this.lastDir=e,this.maybeApplyNoatime(t),this.notifyDirectoryCreated(t);return}catch(a){if(a.code!=="EEXIST")throw a}let s=await tt(t);if(s.isSymbolicLink()){if(!this.isBoundaryOrAncestor(t)){let a=await Cr(t);if(!(await this.canonicalRoots()).some((c)=>fe(a,c)))throw new R(`Directory symlink points outside allowed roots: ${t}`)}}else if(!s.isDirectory())throw new R(`Expected a directory at ${t}`);this.dirSafe.add(t),this.lastDir=e})();this.dirPromises.set(t,i);try{await i}finally{this.dirPromises.delete(t)}}async acquireSlot(){while(this.activeFiles>=this.concurrency)await new Promise((e)=>this.slotWaiters.push(e));if(this.activeFiles++,this.activeFiles>this.stats.maxActiveFiles)this.stats.maxActiveFiles=this.activeFiles}releaseSlot(){this.activeFiles--,this.slotWaiters.shift()?.()}async throttle(){while(this.bufferedBytes>this.maxBuffered)await new Promise((e)=>this.bufferWaiters.push(e))}notifyWrite(e){if(this.bufferedBytes-=e,this.bufferedBytes>this.stats.maxBufferedBytes)this.stats.maxBufferedBytes=this.bufferedBytes;if(this.bufferedBytes<=this.maxBuffered){let t=this.bufferWaiters.splice(0);for(let r of t)r()}}fail(e){if(!this.firstError)this.firstError=e}pendingFileDone(){if(this.pendingFiles--,this.completedFiles++,this.gcEvery>0&&this.completedFiles%this.gcEvery===0&&typeof globalThis.Bun?.gc==="function")globalThis.Bun.gc(!0);if(this.pendingFiles===0){let e=this.drainWaiters.splice(0);for(let t of e)t()}}startFile(e,t){if(this.supersedePendingHardlinks(t),!this.firstFileStarted)this.firstFileStarted=!0,this.onFirstFileStart?.();let r=(e.mode||420)&~this.umask,n={target:t,mode:r,mtime:e.mtime,size:e.size,chunks:[],buffered:0,written:0,needsChmod:!1,done:!1,sync:!1,ready:Ut,flushing:Ut};this.currentFile=n,this.fileWritten=0,this.remainingData=e.size,this.remainingPadding=(F-e.size%F)%F,this.pendingFiles++;let i=this.syncLimit>0&&e.size<=this.syncLimit;if(n.sync=i,i)return;let s=(async()=>{await this.ensureDir(I.dirname(t)),await this.acquireSlot();let a=Ae.O_WRONLY|Ae.O_CREAT|Ae.O_EXCL|Lr;try{try{if(n.handle=xr(await _r(t,a,r)),this.openHandles++,!this.firstFileOpened)this.firstFileOpened=!0,this.onFirstFileOpen?.()}catch(o){let c=o.code;if(c==="EEXIST"||c==="ELOOP"){let u=await tt(t).catch(()=>{return});if(u?.isDirectory()&&!u.isSymbolicLink())throw new R(`Cannot replace directory with file: ${t}`);if(u){if(await wt(t),this.invalidateDirectoryState(t),n.handle=xr(await _r(t,a,r)),this.openHandles++,!this.firstFileOpened)this.firstFileOpened=!0,this.onFirstFileOpen?.()}else if(n.handle=xr(await _r(t,a,r)),this.openHandles++,!this.firstFileOpened)this.firstFileOpened=!0,this.onFirstFileOpen?.()}else throw o}if((r&3584)!==0)n.needsChmod=!0}catch(o){throw this.fail(o),this.releaseSlot(),this.pendingFileDone(),o}})();n.ready=s,s.catch(()=>{})}async flushJob(e){if(e.chunks.length===0)return;if(await e.ready,!e.handle)throw new R(`Failed to open ${e.target}`);let t=e.chunks;e.chunks=[];let r=e.buffered;e.buffered=0;try{if(t.length===1){let n=t[0];await e.handle.write(n,0,n.byteLength,null)}else{let n=e.handle;if(typeof n.writev==="function")await n.writev(t);else for(let i of t)await e.handle.write(i,0,i.byteLength,null)}}finally{this.notifyWrite(r)}}writeData(e){let t=this.currentFile;if(!t)throw new R("Tar data appeared without a file header");if(t.sync){t.chunks.push(e),t.buffered+=e.byteLength,t.written+=e.byteLength;return}return this.writeDataAsync(t,e)}async writeDataAsync(e,t){if(e.chunks.push(t),e.buffered+=t.byteLength,e.written+=t.byteLength,this.bufferedBytes+=t.byteLength,this.bufferedBytes>this.stats.maxBufferedBytes)this.stats.maxBufferedBytes=this.bufferedBytes;if(e.buffered>=4194304)e.flushing=e.flushing.then(()=>this.flushJob(e)),await e.flushing;if(this.bufferedBytes>this.maxBuffered)await this.throttle()}endFileData(){let e=this.currentFile;if(!e)return;if(this.currentFile=void 0,e.sync){if(e.written!==e.size){this.fail(new R(`Truncated data for ${e.target}: expected ${e.size}, got ${e.written}`)),this.pendingFileDone();return}if(this.writePool?.available){e.done=!0;try{return this.ensureParentSync(e.target),this.writePool.enqueue({path:e.target,chunks:e.chunks,size:e.size,mode:e.mode,mtime:e.mtime},this.workerDone)?.catch(this.workerDone)}catch(r){this.fail(r),this.pendingFileDone()}return}try{this.finishSyncFile(e)}catch(r){this.fail(r)}finally{this.pendingFileDone()}return}let t=(async()=>{await e.ready;try{if(await e.flushing,await this.flushJob(e),e.written!==e.size)throw new R(`Truncated data for ${e.target}: expected ${e.size}, got ${e.written}`);if(e.handle){if(e.needsChmod)await e.handle.chmod(e.mode);let r=e.mtime<0?new Date(e.mtime*1e3):e.mtime;await e.handle.utimes(r,r)}}finally{if(e.handle){let r=e.handle;e.handle=void 0,await r.close().catch(()=>{return}),this.openHandles--}}})().catch((r)=>{this.fail(r)}).finally(()=>{this.releaseSlot(),this.pendingFileDone()})}workerDone=(e)=>{if(e)this.fail(e);this.pendingFileDone()};finishSyncFile(e){if(e.done)return;if(e.done=!0,e.written!==e.size)throw new R(`Truncated data for ${e.target}: expected ${e.size}, got ${e.written}`);this.ensureParentSync(e.target);let t=Ae.O_WRONLY|Ae.O_CREAT|Ae.O_EXCL|Lr,r,n=!1;try{try{r=It(e.target,t,e.mode)}catch(i){let s=i.code;if(s!=="EEXIST"&&s!=="ELOOP")throw i;let a=(()=>{try{return Sr(e.target)}catch{return}})();if(a?.isDirectory()&&!a.isSymbolicLink())throw new R(`Cannot replace directory with file: ${e.target}`);if(a)aa(e.target),this.invalidateDirectoryState(e.target),r=It(e.target,t,e.mode);else r=It(e.target,t,e.mode)}if(!this.firstFileOpened)this.firstFileOpened=!0,this.onFirstFileOpen?.();if((e.mode&3584)!==0)n=!0;try{if(e.chunks.length===1)qn(r,e.chunks[0]);else if(e.chunks.length>1)try{ca(r,e.chunks)}catch(s){let a=s.code;if(a!=="ENOSYS"&&a!=="EINVAL"&&a!=="ENOTSUP")throw s;for(let o of e.chunks)qn(r,o)}if(n)Vn(r,e.mode);let i=e.mtime<0?new Date(e.mtime*1e3):e.mtime;Yn(r,i,i)}finally{Kn(r)}}catch(i){throw i}}inlineHost(){if(this.inlineHostCache===void 0)this.inlineHostCache=process.platform==="linux"&&process.arch==="x64"&&typeof Bun<"u"&&/intel/i.test(ma()[0]?.model??"");return this.inlineHostCache}inlineEligible(){if(!this.fastTar||this.inlineFiles>=Xn)return!1;let e=this.archiveBytes;if(e===void 0||e<=0||e>ya)return!1;if(!this.writeWorkersAuto||this.syncLimit<=0)return!1;return this.inlineHost()}inlineNativeReady(){if(!this.inlineNativeChecked)this.inlineNativeChecked=!0,this.inlineNative=zn();return this.inlineNative!==void 0}inlineEntry(e){return!this.onEntry&&e<=Wt&&this.inlineEligible()&&this.inlineNativeReady()}enqueueInline(e){if(this.inlineBytes>0&&this.inlineBytes+e.size>Wt)this.flushInline();if(this.inlineJobs.push(e),this.inlineBytes+=e.size,this.inlineFiles++,this.inlineBytes>=Wt||this.inlineJobs.length>=ga||this.inlineFiles>=Xn)this.flushInline()}finishInlineJob(e,t){this.finishSyncFile({target:e.path,mode:e.mode,mtime:e.mtime,size:e.size,chunks:[t],buffered:t.byteLength,written:e.size,needsChmod:!1,done:!1,sync:!0,ready:Ut,flushing:Ut})}flushInline(){let e=this.inlineJobs;if(e.length===0)return;this.inlineJobs=[],this.inlineBytes=0;let t;try{t=Hn(this.inlineNative,e)}catch(n){for(let i=0;i<e.length;i++)this.fail(n),this.pendingFileDone();return}if(t.status!==void 0&&t.status<0){let n=Error(`Invalid write batch layout (${t.status})`);for(let i=0;i<e.length;i++)this.fail(n),this.pendingFileDone();return}let r=t.dataOffset;for(let n=0;n<e.length;n++){let i=e[n],s=t.buffer.subarray(r,r+i.size);r+=i.size;let a=t.status===void 0?1:t.results[n];if(a===0){this.stats.inlineNativeFiles++,this.pendingFileDone();continue}if(a<0){this.fail(Error(`Cannot write ${i.path} (errno ${-a})`)),this.pendingFileDone();continue}try{this.finishInlineJob(i,s)}catch(o){this.fail(o)}this.pendingFileDone()}}async handleDirectory(e,t){if(this.supersedePendingHardlinks(t),this.syncLimit>0)this.ensureDirSync(t);else await this.ensureDir(t);if(this.stats.directories++,!this.deferDirectoryMetadata)this.dirMeta.set(t,{mode:e.mode,mtime:e.mtime})}async handleSymlink(e,t){if(this.supersedePendingHardlinks(t),await this.ensureDir(I.dirname(t)),await this.drainPendingFiles(),this.isBoundaryOrAncestor(t))throw new R(`Cannot replace a trusted path boundary with symlink: ${t}`);try{let r=await tt(t);if(r.isDirectory()&&!r.isSymbolicLink())throw new R(`Cannot replace directory with symlink: ${t}`);await wt(t),this.invalidateDirectoryState(t)}catch(r){if(r.code!=="ENOENT")throw r}await fa(e.linkname,t);try{await da(t,e.mtime,e.mtime)}catch(r){let n=r.code;if(n!=="ENOSYS"&&n!=="EPERM"&&n!=="ENOTSUP")throw r}this.invalidateDirectoryState(t),this.symlinkParents.add(this.symlinkKey(t)),this.stats.symlinks++}async handleHardlink(e,t){let r=this.resolveEntryTarget(e.linkname);await this.ensureDir(I.dirname(t));let n={target:t,linkTarget:r,rank:this.pendingHardlinks.length,superseded:!1};this.pendingHardlinks.push(n);let i=this.pendingHardlinkTargets.get(t);if(i)i.push(n);else this.pendingHardlinkTargets.set(t,[n]);this.stats.hardlinks++}supersedePendingHardlinks(e){let t=this.pendingHardlinkTargets.get(e);if(!t)return;for(let r of t)r.superseded=!0;this.pendingHardlinkTargets.delete(e)}async handleEntry(e){if(this.stats.entries++,this.onEntry?.(e),!this.fastTar&&e.sparse)throw new R(`Sparse tar entries are not supported: ${e.name}`);if(e.type==="pax"||e.type==="globalPax"||e.type==="longname"||e.type==="longlink")return;let t;try{t=this.resolveEntryTarget(e.name)}catch(r){throw r}switch(e.type){case"dir":await this.handleDirectory(e,t);return;case"symlink":await this.handleSymlink(e,t);return;case"hardlink":await this.handleHardlink(e,t);return;case"fifo":case"char":case"block":this.stats.skipped++,this.onWarning?.(`Skipping special file in cache archive: ${e.name}`);return;case"file":this.startFile(e,t),this.stats.files++;return}}beginMeta(e){if(e.size>pa)throw new R(`Tar metadata entry is too large (${e.size} bytes)`);if(this.meta={entry:e,remaining:e.size,padding:(F-e.size%F)%F,chunks:[],collected:0},this.state=e.size===0?"header":"meta",e.size===0)this.applyMeta()}applyMeta(){let e=this.meta;if(!e)return;this.meta=void 0;let t=Buffer.concat(e.chunks,e.collected);switch(e.entry.type){case"globalPax":{for(let[r,n]of yr(t))this.globalPax.set(r,n);break}case"pax":{let r=new Map(this.globalPax);for(let[n,i]of yr(t))r.set(n,i);this.pendingPax=r;break}case"longname":this.pendingLongName=t.toString("utf8").replace(/\0.*$/s,"");break;case"longlink":this.pendingLongLink=t.toString("utf8").replace(/\0.*$/s,"");break}}consumeMeta(e){let t=this.meta,r=Math.min(t.remaining,e.byteLength);if(r>0)t.chunks.push(Buffer.from(e.subarray(0,r))),t.collected+=r,t.remaining-=r;if(t.remaining===0)this.applyMeta(),this.remainingPadding=(F-t.collected%F)%F,this.state=this.remainingPadding>0?"padding":"header"}beginEntryFromHeader(e,t){let n=Fn(e,this.parsedBytes-F,!this.fastTar).entry;if(this.fastTar){if(n.type==="globalPax"||n.type==="longname"||n.type==="longlink")throw new R(`Fast archive contains unsupported metadata entry: ${n.type}`)}if(n.type==="pax"||n.type==="globalPax"||n.type==="longname"||n.type==="longlink"){this.beginMeta(n);return}if(this.pendingLongName!==void 0)n.name=this.pendingLongName;if(this.pendingLongLink!==void 0)n.linkname=this.pendingLongLink;if(this.pendingPax)n=Bn(n,this.pendingPax);if(this.pendingLongName=void 0,this.pendingLongLink=void 0,this.pendingPax=void 0,!this.fastTar&&n.type==="file"&&n.sparse)throw new R(`Sparse tar entries are not supported: ${n.name}`);if(this.remainingData=n.size,this.fileWritten=0,this.remainingPadding=(F-n.size%F)%F,n.type==="file"){this.startFile(n,this.resolveEntryTarget(n.name));let i=t-n.size-this.remainingPadding;if(!this.inlineEntry(n.size)&&!this.writePool&&this.writeWorkers>0&&this.currentFile?.sync&&(this.fastTar||++this.smallFiles>jn||i>jn*1024))this.writePool=new Er(this.workerCount(),this.wide?{wide:!0}:void 0);if(this.stats.entries++,this.onEntry?.(n),this.stats.files++,this.state=n.size>0?"data":"padding",n.size===0)return this.endFileData()}else return this.state="padding",this.handleEntry(n)}async write(e){if(this.firstError)throw this.firstError;if(this.state==="done")return;this.signal?.throwIfAborted();try{let t=Buffer.isBuffer(e)?e:Buffer.from(e.buffer,e.byteOffset,e.byteLength),r=0;if(this.remainder.length>0){let n=F-this.remainder.length;if(t.length<n){this.remainder=Buffer.concat([this.remainder,t]);return}let i=Buffer.concat([this.remainder,t.subarray(0,n)]);if(this.remainder=Buffer.alloc(0),r=n,this.parsedBytes+=F,gr(i)){this.state="done";return}if(this.inlineJobs.length>0)this.flushInline();let s=this.beginEntryFromHeader(i,t.length-r);if(s)await s}while(r<t.length){if(this.firstError)throw this.firstError;switch(this.state){case"header":{if(t.length-r<F){this.remainder=Buffer.from(t.subarray(r)),r=t.length;break}let i=!this.onEntry&&this.inlineEligible()&&this.inlineNativeReady();if(this.fastTar&&!this.onEntry&&!this.pendingPax&&(i||this.writePool?.available)&&t[r+156]===48&&!t[r+345]){let o=ue(t,r+124,12),c=r+F+Math.ceil(o/F)*F,u=i&&o<=Wt;if(o>=0&&o<=this.syncLimit&&c<=t.length&&(u||this.writePool?.available)){let l=t.indexOf(0,r),f=t.toString("utf8",r,l<0?r+100:Math.min(r+100,l)),p=this.resolveEntryTarget(f);this.ensureParentSync(p);let d=ue(t,r+100,8)&4095||420,g=ue(t,r+136,12),k=t.subarray(r+F,r+F+o);if(this.stats.entries++,this.stats.files++,this.stats.fileBytes+=o,this.parsedBytes+=F,this.pendingFiles++,r=c,u){this.enqueueInline({path:p,chunks:[k],size:o,mode:d&~this.umask,mtime:g});break}let y=this.writePool.enqueue({path:p,chunks:[k],size:o,mode:d&~this.umask,mtime:g},this.workerDone);if(y)await y.catch(this.workerDone);break}}let s=t.subarray(r,r+F);if(r+=F,this.parsedBytes+=F,gr(s)){this.state="done";break}if(this.inlineJobs.length>0)this.flushInline();let a=this.beginEntryFromHeader(s,t.length-r);if(a)await a;break}case"meta":{let n=this.meta.remaining;this.consumeMeta(t.subarray(r));let i=n-(this.meta?.remaining??0);if(r+=i,i===0&&this.state==="meta")r=t.length;break}case"data":{let n=t.length-r,i=Math.min(n,this.remainingData);if(i>0){if(this.currentFile){let s=this.writeData(t.subarray(r,r+i));if(s)await s;this.stats.fileBytes+=i}this.remainingData-=i,this.fileWritten+=i,r+=i}if(this.bufferedBytes>this.maxBuffered)await this.throttle();if(this.remainingData===0){if(this.state=this.remainingPadding>0?"padding":"header",this.state==="header"){let s=this.endFileData();if(s)await s}}break}case"padding":{let n=Math.min(t.length-r,this.remainingPadding);if(r+=n,this.remainingPadding-=n,this.remainingPadding===0){if(this.state="header",this.currentFile){let i=this.endFileData();if(i)await i}}break}case"done":r=t.length;break}}if(this.remainder.length>0);}catch(t){throw await this.closeCurrentAndWait().catch(()=>{return}),t}}async closeCurrentAndWait(){if(this.flushInline(),this.currentFile)await this.endFileData();while(this.pendingFiles>0)await new Promise((e)=>this.drainWaiters.push(e));await this.writePool?.close()}async finish(){let e=this.remainder.length>0&&this.state!=="done",t=this.state==="data"&&this.remainingData>0,r=this.state==="padding"&&this.remainingPadding>0,n=this.state==="meta"&&this.meta&&this.meta.remaining>0;if(e||t||r||n){if(await this.closeCurrentAndWait(),e)throw new R(`Truncated tar header (${this.remainder.length} trailing bytes)`);if(t)throw new R(`Truncated tar data (${this.remainingData} bytes missing)`);if(r)throw new R(`Truncated tar padding (${this.remainingPadding} bytes missing)`);throw new R(`Truncated tar metadata (${this.meta?.remaining??0} bytes missing)`)}let i=performance.now();await this.closeCurrentAndWait(),this.finishWriterWaitMs=performance.now()-i;let s=performance.now();await this.resolveHardlinks(),this.finishHardlinkMs=performance.now()-s;let a=performance.now();if(this.applyDirectoryMetadata(),this.finishDirMetaMs=performance.now()-a,ie())h("finishWriterWaitMs",this.finishWriterWaitMs),h("finishHardlinkMs",this.finishHardlinkMs),h("finishDirMetaMs",this.finishDirMetaMs),h("hardlinkSourceMs",this.hardlinkSourceMs),h("hardlinkSafetyMs",this.hardlinkSafetyMs),h("hardlinkTargetPrepMs",this.hardlinkTargetPrepMs),h("hardlinkLinkMs",this.hardlinkLinkMs),h("hardlinkCount",this.pendingHardlinks.length),h("hardlinkConcurrency",this.hardlinkConcurrency);if(this.firstError)throw this.firstError;return this.stats}async checkHardlinkSource(e){let t=performance.now();for(let a of[...this.blockedSymlinks,...this.symlinkParents])if(fe(e,a))throw new R(`Hardlink target is below an archive symlink: ${e}`);let r;try{r=await Cr(e)}catch(a){if(a.code==="ENOENT")return this.hardlinkSafetyMs+=performance.now()-t,{status:"missing"};throw a}if(!(await this.canonicalRoots()).some((a)=>fe(r,a)))throw new R(`Hardlink target escapes allowed roots: ${e}`);this.hardlinkSafetyMs+=performance.now()-t;let i=performance.now(),s;try{s=await tt(e,{bigint:!0})}catch(a){if(a.code==="ENOENT")return this.hardlinkSourceMs+=performance.now()-i,{status:"missing"};throw a}if(s.isSymbolicLink()||!s.isFile())throw new R(`Hardlink source is not a regular file: ${e}`);return this.hardlinkSourceMs+=performance.now()-i,{status:"ok",dev:s.dev,ino:s.ino,size:s.size}}hardlinkPathsConflict(e,t){return e===t||fe(e,t)||fe(t,e)}hardlinksConflict(e,t){return this.hardlinkPathsConflict(e.target,t.target)||this.hardlinkPathsConflict(e.target,t.linkTarget)||this.hardlinkPathsConflict(t.target,e.linkTarget)}async resolveOneHardlink(e,t){try{let r=t.get(e.target);if(r!==void 0&&r>e.rank)return{status:"superseded"};let n=await this.checkHardlinkSource(e.linkTarget);if(n.status==="missing")return{status:"missing"};let i=performance.now();await this.ensureDir(I.dirname(e.target));try{let o=await tt(e.target);if(o.isDirectory()&&!o.isSymbolicLink())throw new R(`Cannot replace directory with hardlink: ${e.target}`);await wt(e.target),this.invalidateDirectoryState(e.target)}catch(o){if(o.code!=="ENOENT")throw o}this.hardlinkTargetPrepMs+=performance.now()-i;let s=performance.now();await la(e.linkTarget,e.target);let a;try{a=await tt(e.target,{bigint:!0})}catch(o){throw await wt(e.target).catch(()=>{return}),o}if(a.isSymbolicLink()||!a.isFile()||a.dev!==n.dev||a.ino!==n.ino)throw await wt(e.target).catch(()=>{return}),new R(`Hardlink source changed while linking: ${e.linkTarget}`);return this.hardlinkLinkMs+=performance.now()-s,t.set(e.target,e.rank),{status:"linked"}}catch(r){if(r.code==="ENOENT")return{status:"missing"};return{status:"error",error:r}}}async resolveHardlinks(){let e=new Map,t=this.pendingHardlinks.filter((n)=>!n.superseded),r=!0;while(t.length>0&&r){r=!1;let n=Array(t.length),i=[],s=0,a=-1,o,c=(l,f)=>{let p={index:l,item:f,promise:Promise.resolve()};p.promise=this.resolveOneHardlink(f,e).then((d)=>{if(n[l]=d,d.status==="error"){if(a<0||l<a)a=l,o=d.error}let g=i.indexOf(p);if(g>=0)i.splice(g,1)}),i.push(p)};try{while(s<t.length||i.length>0){while(s<t.length&&i.length<this.hardlinkConcurrency&&a<0){let l=t[s];if(i.some((f)=>this.hardlinksConflict(f.item,l)))break;c(s,l),s++}if(i.length===0)break;await Promise.race(i.map((l)=>l.promise))}}finally{if(i.length>0)await Promise.all(i.map((l)=>l.promise))}if(o)throw o;let u=[];for(let l=0;l<t.length;l++){let f=n[l];if(!f||f.status==="missing")u.push(t[l]);else if(f.status==="linked")r=!0}t=u}if(t.length>0){if(this.onDeferredHardlink){for(let n of t)this.onDeferredHardlink(n.target,n.linkTarget);return}throw new R(`Unresolved hardlink targets: ${t.map((n)=>n.target).join(", ")}`)}}applyDirectoryMetadata(){let e=[...this.dirMeta].sort((t,r)=>r[0].length-t[0].length);for(let[t,r]of e)try{let n=(r.mode||493)&~this.umask,i=new Date(r.mtime*1e3),s=Sr(t);if(s.isSymbolicLink())continue;if(I.sep!=="/"||!s.isDirectory()){if(I.sep!=="/"){ia(t,n),oa(t,i,i);continue}throw new R(`Expected a directory at ${t}`)}let a=It(t,Ae.O_RDONLY|(Ae.O_DIRECTORY??0)|Lr);try{Vn(a,n),Yn(a,i,i)}finally{Kn(a)}}catch(n){if(n.code!=="ENOENT")throw n}}}ye();import{readdir as Ca,realpath as Aa,stat as Zn}from"node:fs/promises";import*as Or from"node:os";import*as G from"node:path";var xa=/[*?[]/;function nt(){let e=process.env.GITHUB_WORKSPACE;return e?G.resolve(e):process.cwd()}function La(e){if(e==="~")return Or.homedir();if(e.startsWith("~/")||e.startsWith("~\\"))return G.join(Or.homedir(),e.slice(2));return e}function Qn(e){let t=e.trim();if(!t)return t;t=La(t);let r=t.split(/[\\/]+/);for(let n=0;n<r.length;n++){if(r[n]==="..")throw new oe(`Invalid pattern '${e}'. Relative pathing '.' and '..' is not allowed.`);if(r[n]==="."&&n!==0)throw new oe(`Invalid pattern '${e}'. Relative pathing '.' and '..' is not allowed.`)}return t}function ei(e){let t=e.trim(),r=!1;while(t.startsWith("!"))r=!r,t=t.slice(1).trim();return{negate:r,value:t}}function ti(e,t){return G.isAbsolute(e)?G.normalize(e):G.resolve(t,e)}function ri(e){return xa.test(e)}function Ta(e,t){let r=ti(Qn(e),t),n=G.parse(r),s=r.slice(n.root.length).split(G.sep).filter(Boolean),a=[];for(let o of s){if(ri(o))break;a.push(o)}return a.length>0?G.join(n.root,...a):n.root}function Nr(e,t=nt()){let r=new Set([G.resolve(t)]);for(let n of e){let{negate:i,value:s}=ei(n);if(i||!s||s.startsWith("#"))continue;try{r.add(G.resolve(Ta(s,t)))}catch{}}return[...r]}function Ma(e){let t=e.replace(/\\/g,"/"),r="";for(let n=0;n<t.length;n++){let i=t[n];if(i==="*")if(t[n+1]==="*")if(n++,t[n+1]==="/")n++,r+="(?:.*/)?";else r+=".*";else r+="[^/]*";else if(i==="?")r+="[^/]";else if(i==="["){let s=n+1;if(t[s]==="!"||t[s]==="^")s++;if(t[s]==="]")s++;while(s<t.length&&t[s]!=="]")s++;if(s>=t.length)r+="\\[";else{let a=t.slice(n+1,s);if(a.startsWith("!"))a=`^${a.slice(1)}`;r+=`[${a}]`,n=s}}else if("\\^$+.|(){}".includes(i))r+=`\\${i}`;else r+=i}return new RegExp(`^${r}$`)}function ni(e,t){let r=e.replace(/\\/g,"/"),n=t.replace(/\\/g,"/"),i=globalThis.Bun;if(i?.Glob)try{return new i.Glob(r).match(n)}catch{}return Ma(r).test(n)}async function Oa(e,t){let r=globalThis.Bun;if(!r?.Glob)return Na(e,t);let n=[],i=new r.Glob(e);for await(let s of i.scan({cwd:t,dot:!0,onlyFiles:!1,followSymlinks:!1,absolute:!1}))n.push(s);return n}async function ii(e,t,r,n,i){i?.throwIfAborted();let s;try{s=await Aa(e)}catch{s=e}if(n.has(s))return;n.add(s);let a;try{a=await Ca(e,{withFileTypes:!0})}catch{return}for(let o of a){let c=G.join(e,o.name),u=G.relative(e,c).split(G.sep).join("/");if(ni(t,u))r.push(c);if(o.isDirectory())await ii(c,t,r,n,i)}}async function Na(e,t){let r=[];return await ii(t,e.split(G.sep).join("/"),r,new Set),r}async function Mr(e){try{return await Zn(e),!0}catch{return!1}}async function si(e,t=nt(),r){let n=[],i=[];for(let c of e){if(!c)continue;let u=c.trim();if(!u||u.startsWith("#"))continue;let{negate:l,value:f}=ei(u);if(!f)continue;let p=Qn(f),d=ti(p,t);if(l)i.push(d);else n.push(d)}let s=new Set;for(let c of n){r?.throwIfAborted();let u=G.parse(c),f=c.slice(u.root.length).split(G.sep).filter(Boolean),p=0;for(let m of f){if(ri(m))break;p++}let d=p>0?G.join(u.root,...f.slice(0,p)):u.root;if(p===f.length){if(await Mr(d))s.add(d);continue}let g=f.slice(p).join("/")||"**",k;try{k=await Zn(d)}catch{continue}if(!k.isDirectory())continue;let y=await Oa(g,d);for(let m of y){let w=G.resolve(d,m);if(await Mr(w))s.add(w)}if(/(^|\/)\*\*$/.test(g)&&await Mr(d))s.add(d)}let a=[];for(let c of[...s].sort()){let u=!1;for(let l of i)if(ni(l,c)){u=!0;break}if(!u)a.push(c)}let o=a.map((c)=>{let u=G.relative(t,c);return u===""?".":u.split(G.sep).join("/")});return{roots:a,names:o,workspace:t}}ge();se();Ze();et();qt();import{createReadStream as Ci,createWriteStream as Lo,mkdtempSync as To,rmSync as Ai,statSync as Hr}from"node:fs";import{pipeline as Mo}from"node:stream/promises";import{spawn as Oo}from"node:child_process";import*as He from"node:path";import{tmpdir as No}from"node:os";function Ro(){return{entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0}}function Fo(e){let t=Buffer.allocUnsafe(8+e.byteLength);return t.writeUInt32LE(407710288,0),t.writeUInt32LE(e.byteLength,4),Buffer.from(e).copy(t,8),t}function St(e){return Fo(Buffer.from(JSON.stringify(e),"utf8"))}var Jt=new Uint8Array([81,42,77,24,0,0,0,0]);function _t(e){return e.byteLength>=4&&e[0]===80&&e[1]===42&&e[2]===77&&e[3]===24}function Li(e){return _t(e)||e.byteLength>=4&&e[0]===81&&e[1]===42&&e[2]===77&&e[3]===24}async function xi(e,t){async function*r(){yield*e}let n=[];for await(let i of Xe(r(),t))n.push(Buffer.from(i));return Buffer.concat(n)}function Bo(e,t){let r=ve(t.root,e.workspace);return{name:r.endsWith("/")?r:`${r}/`,mode:t.rootStat.mode&4095,uid:t.rootStat.uid,gid:t.rootStat.gid,size:0,mtime:le(t.rootStat),type:"dir",linkname:"",uname:"",gname:"",devmajor:0,devminor:0}}function Po(e){let t=Oe(e,{paxPrefix:He.basename(e.name)||"entry"});return[...t.preamble,t.header]}async function Ti(e,t,r){if(t==="gzip")return;let n=r===void 0?await ot(e):r;if(!n)return;return Do(e,n)}async function*Do(e,t){let r=Bo(e,t),n=To(He.join(No(),"fast-cache-frame-")),i=process.env.FAST_CACHE_FRAGMENT_SCRIPT||"",s=i?[i,"--write-fragment"]:["--write-fragment"],a=t.groups.map((M,H)=>({index:H,group:M,output:He.join(n,`${H}.zst`),sidecar:He.join(n,`${H}.json`),stderr:[],settledBytes:0,readBytes:0,removed:!1,started:!1})),o=Ro(),c=[],u=0,l=0,f=0,p=4194304,d=0,g=0,k=0,y=0,m=0,w=0,x=0,C=0,N=0,T=[];function L(){if(!ie())return;let M=0;for(let H of a){if(H.removed)continue;try{M+=Hr(H.output).size}catch{}}if(y++,M<=k)return;k=M;try{let H=process.memoryUsage();m=H.heapUsed,w=H.arrayBuffers,x=H.external,C=H.rss}catch{}}let V=Math.max(1,Math.min(a.length,parseInt(process.env.FAST_CACHE_FRAGMENT_CONCURRENCY??"0",10)||a.length)),z=0,K=0,U=0,q=!1;function Y(){while(!q&&U<a.length&&z<V){let M=a[U++];if(M.started=!0,z++,z>K)K=z;let H=Oo(process.execPath,[...s,M.output,e.workspace,...M.group],{env:{...process.env,FAST_CACHE_FRAGMENT_COMPRESSION:"zstd",FAST_CACHE_ZSTD_WORKERS:"0",FAST_CACHE_DEFERRED_HARDLINKS:M.sidecar},stdio:["ignore","ignore","pipe"]});M.child=H,H.stderr?.on("data",(W)=>M.stderr.push(W));let j=new Promise((W,me)=>{H.on("error",me),H.on("exit",(O)=>W(O??1))});M.exited=j,j.then((W)=>{if(z--,W!==0)q=!0;else{try{M.settledBytes=Hr(M.output).size}catch{M.settledBytes=0}if(d+=M.settledBytes,T.push(M.settledBytes),l+=M.settledBytes,l>f)f=l;L()}Y()}).catch(()=>{z--,q=!0,Y()})}}Y();try{yield St({t:"FCA",v:1});let H=await xi(Po(r),"zstd-without-long");yield St({t:"f",k:"root",n:H.byteLength}),yield H;for(let O of a){Y();let b=O.exited;if(!b)throw Error(`Save fragment ${O.index} was never started`);let _=await b;if(_!==0)throw Error(`Save fragment failed (${_}): ${Buffer.concat(O.stderr).toString("utf8").slice(-2e3)}`);let B=Gt(O.sidecar);Et(o,B.stats),u+=(B.cpuUserMs??0)+(B.cpuSystemMs??0);for(let S of B.linkedPaths)c.push(S);l-=O.settledBytes,O.settledBytes=0,L();let v=Ci(O.output),E=0;for await(let S of v){if(g+=S.byteLength,O.readBytes+=S.byteLength,S.byteLength>N)N=S.byteLength;if(E+=S.byteLength,E>=p)E=0,L();yield S}O.removed=!0,Ai(O.output,{force:!0}),L()}if(c.length){let O=Yt(e,c,o),b=He.join(n,"linked.zst");await Mo(Xe(O,"zstd-without-long"),Lo(b)),yield St({t:"f",k:"links",n:Hr(b).size}),yield*Ci(b)}let W=await xi([Ne],"zstd-without-long");yield St({t:"f",k:"tail",n:W.byteLength}),yield W,o.entries++,o.directories+=1,ne("archive.uncompressed",o.uncompressedBytes),e.onFileBytes?.(o.uncompressedBytes),yield St({t:"end"}),h("parallelFragments",t.groups.length),h("frameEstimatedBytes",t.estimatedBytes),h("frameConcurrencyLimit",V),h("frameConcurrencyMax",K),h("deferredHardlinks",o.hardlinks),h("framedArchive",!0),h("frameWorkerCpuMs",u),h("frameOrderWaitMaxBytes",f),h("frameSpoolWrittenBytes",d),h("frameSpoolReadBytes",g),h("frameSpoolMaxBytes",k),h("frameSpoolSamples",y),h("frameSpoolMaxHeapUsedBytes",m),h("frameSpoolMaxArrayBuffersBytes",w),h("frameSpoolMaxExternalBytes",x),h("frameSpoolMaxRssBytes",C),h("frameSpoolMaxReadChunkBytes",N),h("frameSpoolFragmentBytes",T),e.onStats?.(o)}finally{for(let M of a)if(M.child&&M.child.exitCode===null)M.child.kill("SIGKILL");Ai(n,{recursive:!0,force:!0})}}se();Ze();class Mi{buffer=Buffer.alloc(0);iterator;constructor(e,t){this.iterator=async function*(){if(e.byteLength>0)yield e;yield*t}()[Symbol.asyncIterator]()}async read(e){while(this.buffer.byteLength<e){let r=await this.iterator.next();if(r.done)throw Error(`Framed archive ended ${e-this.buffer.byteLength} bytes early`);this.buffer=Buffer.concat([this.buffer,Buffer.from(r.value)])}let t=this.buffer.subarray(0,e);return this.buffer=this.buffer.subarray(e),t}async*take(e){let t=e;while(t>0){if(this.buffer.byteLength===0){let n=await this.iterator.next();if(n.done)throw Error(`Framed archive ended ${t} bytes early`);this.buffer=Buffer.from(n.value)}let r=Math.min(t,this.buffer.byteLength);yield this.buffer.subarray(0,r),this.buffer=this.buffer.subarray(r),t-=r}}async drain(){this.buffer=Buffer.alloc(0);while(!(await this.iterator.next()).done);}}async function Io(e){let t=await e.read(8),r=t.readUInt32LE(0);if(r<407710288||r>407710303)throw Error(`Expected a skippable frame, got magic 0x${r.toString(16)}`);let n=t.readUInt32LE(4);if(n>16777216)throw Error(`Framed archive metadata is too large: ${n} bytes`);let i=await e.read(n);return JSON.parse(i.toString("utf8"))}async function Uo(e,t){let r=Ft("zstd");if(!r)throw Error("Frame is not zstd compressed");let n=(async()=>{for await(let i of r)ne("decompressed",i.byteLength),await t.write(i)})();n.catch((i)=>r.destroy(i));try{for await(let i of e)if(!r.write(i))await je(r);r.end(),await n}catch(i){throw r.destroy(i),await n.catch(()=>{return}),i}}async function Oi(e,t,r){let n=new Mi(e,t);while(!0){let i=await Io(n);if(i.t==="f"){if(typeof i.n!=="number"||i.n<0)throw Error("Framed archive has an invalid frame length");await Uo(n.take(i.n),r);continue}if(i.t==="FCA")continue;await n.drain();return}}ge();import{createHash as Wo}from"node:crypto";import{accessSync as zo,constants as Ho,statSync as $o}from"node:fs";import*as Ni from"node:path";function Ko(e){let t=globalThis.Bun?.CryptoHasher;if(t)try{return new t("sha256").update(e).digest("hex")}catch{}return Wo("sha256").update(e).digest("hex")}function ct(e,t,r=!1,n=process.platform){let i=e.slice();if(t)i.push(t);if(n==="win32"&&!r)i.push("windows-only");return i.push(vn),Ko(i.join("|"))}function Vo(e){let t=process.env.PATH??"",r=process.platform==="win32"?";":":",n=process.platform==="win32"?(process.env.PATHEXT??".EXE;.CMD;.BAT;.COM").split(";"):[""];for(let i of t.split(r)){if(!i)continue;for(let s of n){let a=Ni.join(i,`${e}${s}`);try{if(!$o(a).isFile())continue;if(process.platform!=="win32")zo(a,Ho.X_OK);return a}catch{}}}return}function jt(){let e=(process.env.FAST_CACHE_COMPRESSION??"").trim().toLowerCase();if(e==="gzip")return"gzip";if(e==="zstd"||e==="zstd-without-long")return"zstd-without-long";let t=globalThis.Bun?.which;if(typeof t==="function")try{if(t("zstd"))return"zstd-without-long";return"gzip"}catch{}return Vo("zstd")?"zstd-without-long":"gzip"}ge();ye();_e();_e();ge();ye();se();function dt(e){return new Promise((t)=>setTimeout(t,e))}function Fi(e){if(process.platform==="win32"||process.env.FAST_CACHE_PRECONNECT==="0")return;let t=globalThis.fetch;if(!t||typeof t.preconnect!=="function")return;try{let r=t.preconnect(e);if(r&&typeof r.catch==="function")r.catch(()=>{return})}catch{}}function lt(e){return e===429||e===502||e===503||e===504||e>=500}var he={requests:0,retries:0,status429:0,status503:0};function Bi(e,t){if(he.requests++,e===429)he.status429++;if(e===503)he.status503++;if(t)he.retries++}function Pi(e,t){return`${e.endsWith("/")?e:`${e}/`}${t}`}async function ut(e,t,r={}){let n=r.attempts??_n,i=r.delayMs??Cn,s;for(let a=1;a<=n;a++){let o=new Headers(t.headers);if(o.set("User-Agent",Je),r.token)o.set("Authorization",`Bearer ${r.token}`);for(let[c,u]of Object.entries(r.headers??{}))o.set(c,u);try{let c=await fetch(e,{...t,headers:o,signal:r.signal});Bi(c.status,!c.ok&&a<n&&lt(c.status));let u=await c.text(),l;try{l=u?JSON.parse(u):{}}catch{l={}}if(c.ok)return{status:c.status,headers:c.headers,body:l,text:u};let f=l.message??l.msg??u??`Cache service responded with ${c.status}`;if(a<n&&lt(c.status)){Z(`HTTP ${c.status} from ${e}; retrying in ${i} ms`),await dt(i),s=new J(f,c.status);continue}throw new J(f,c.status)}catch(c){if(c instanceof J&&!lt(c.statusCode??0))throw c;if(s=c,a<n){Z(`Request to ${e} failed: ${c.message}; retrying`),await dt(i);continue}throw c}}throw s instanceof Error?s:Error(String(s))}function Yo(e,t,r,n){return{async*[Symbol.asyncIterator](){let i=!1;try{while(!0){let s,a=new Promise((u,l)=>{s=setTimeout(()=>{r.abort(),l(Error(`Download made no progress for ${t} ms`))},t)}),o;try{o=await Promise.race([e.next(),a])}finally{if(s)clearTimeout(s)}if(o.done){i=!0;return}let c=o.value instanceof Uint8Array?o.value:new Uint8Array(o.value);if(c.byteLength===0)continue;n(c),yield c}}finally{if(!i){r.abort();try{await e.return?.()}catch{}}}}}}async function Ct(e,t,r,n={}){let i=t.headers.get("content-length"),s=i?parseInt(i,10):void 0,a=t.body;if(!a)throw new J("Download response has no body",t.status);let o=a[Symbol.asyncIterator](),c=n.idleTimeoutMs??3e4,u=n.onChunk??(()=>{return}),l=0,f=new Uint8Array(0);while(f.byteLength<4){let d,g=new Promise((m,w)=>{d=setTimeout(()=>{r.abort(),w(Error(`Download made no progress for ${c} ms`))},c)}),k;try{k=await Promise.race([o.next(),g])}finally{if(d)clearTimeout(d)}if(k.done)break;let y=k.value instanceof Uint8Array?k.value:new Uint8Array(k.value);if(y.byteLength===0)continue;l+=y.byteLength,u(y),f=f.byteLength?Buffer.concat([f,y]):y}let p=Yo(o,c,r,(d)=>{l+=d.byteLength,u(d)});if(f.byteLength>0)pe("downloadFirstChunk");return{status:t.status,contentLength:s,first:f,rest:p,bytesRead:()=>l,url:e}}async function Xt(e,t={}){let r=new AbortController,n=()=>r.abort();t.signal?.addEventListener("abort",n,{once:!0});let i=new Headers(t.headers);i.set("User-Agent",Je);let s;pe("downloadRequestStart");try{s=await fetch(e,{method:"GET",headers:i,redirect:"follow",signal:r.signal})}catch(a){throw t.signal?.removeEventListener("abort",n),a}if(pe("downloadResponseHeaders"),!s.ok){let a=await s.text().catch(()=>"");throw t.signal?.removeEventListener("abort",n),new J(a||`Download failed with ${s.status}`,s.status)}return Ct(e,s,r,{idleTimeoutMs:t.idleTimeoutMs,onChunk:(a)=>ne("download",a.byteLength)})}function Go(e){let t=0;for(let r of e)t+=r.byteLength;return t}function qo(e,t){let r=e.slice(),n=0;return new ReadableStream({pull(i){while(n<r.length){let s=r[n++];if(s.byteLength>0){i.enqueue(s);return}}if(t)t.settled=!0;i.close()},cancel(){if(t)t.settled=!0}})}function Di(e,t,r){if(t===0){if(r)r.settled=!0;return{body:new Uint8Array(0)}}return{body:qo(e,r),duplex:"half"}}class Ii{blockSize;capacity;free=[];allocated=0;constructor(e,t){this.blockSize=e;this.capacity=t}acquire(){let e=this.free.pop();if(e)return e;if(this.allocated>=this.capacity)throw Error(`Upload buffer pool exhausted (${this.capacity} blocks of ${this.blockSize} bytes)`);return this.allocated++,Buffer.allocUnsafe(this.blockSize)}release(e){this.free.push(e)}stats(){return{capacity:this.capacity,allocated:this.allocated,free:this.free.length}}}class Kr{blockSize;parts=[];used=0;pooled;mode;pool;copiedBytes=0;ownedBytes=0;compactedBytes=0;quarantined=0;constructor(e,t){this.blockSize=e;this.pool=new Ii(e,t+1)}get pending(){return this.used}append(e,t,r,n){if(this.used===0&&this.mode===void 0)this.mode=n?"owned":"pooled";let i=e.subarray(t,t+r);if(this.mode==="owned"){if(n)if(e.buffer.byteLength>r*2)i=Buffer.from(i),this.compactedBytes+=r;else this.ownedBytes+=r;else i=Buffer.from(i),this.copiedBytes+=r;this.parts.push(i)}else{let s=this.pooled;if(!s)s=this.pool.acquire(),this.pooled=s;s.set(i,this.used),this.copiedBytes+=r}this.used+=r}take(){if(this.used===0)return;if(this.pooled)this.parts.push(this.pooled.subarray(0,this.used));let e={parts:this.parts,size:this.used,pooled:this.pooled};return this.parts=[],this.used=0,this.pooled=void 0,e}release(e,t=!0){if(e.parts.length=0,e.pooled){if(t)this.pool.release(e.pooled);else this.quarantined++;e.pooled=void 0}}stats(){let e=this.pool.stats();return{uploadBufferPoolCapacity:e.capacity,uploadBufferPoolAllocated:e.allocated,uploadBufferPoolQuarantined:this.quarantined,uploadSinkCopiedBytes:this.copiedBytes,uploadSinkOwnedBytes:this.ownedBytes,uploadSinkCompactedBytes:this.compactedBytes}}}async function $r(e,t,r,n,i){let s=Array.isArray(t)?t:void 0,a=s?Go(s):t.byteLength,o=4,c;for(let u=1;u<=4;u++){let l=s&&a>0?{settled:!1}:void 0;try{let f={method:"PUT",headers:{...r,"Content-Length":String(a)},signal:n.signal};if(s){let g=Di(s,a,l);if(f.body=g.body,g.duplex)f.duplex=g.duplex}else f.body=t;let p;try{p=await fetch(e,f)}finally{if(l&&!l.settled&&i)i.settled=!1}if(Bi(p.status,!p.ok&&u<4&&lt(p.status)),p.ok){ne("upload",a),n.onUploaded?.(a),await p.arrayBuffer().catch(()=>{return});return}let d=await p.text().catch(()=>"");if(u<4&&lt(p.status)){await dt(250*u),c=new J(d||`Upload failed with ${p.status}`,p.status);continue}throw new J(d||`Upload failed with ${p.status}`,p.status)}catch(f){if(c=f,n.signal?.aborted)throw f;if(u<4){await dt(250*u);continue}throw f}}throw c instanceof Error?c:Error(String(c))}function Jo(e){return Buffer.from(e.toString(16).padStart(16,"0"),"ascii").toString("base64")}function Ri(e,t){let r=new URL(e);for(let[n,i]of Object.entries(t))r.searchParams.set(n,i);return r.toString()}class Vr{url;blockSize;concurrency;signal;startedAt;builder;index=0;ids=[];inflight=new Set;startedBlocks=!1;totalSize=0;uploadRequestMs=0;firstUploadAt;failure;constructor(e,t={}){this.url=e,this.blockSize=Math.max(4194304,t.blockSize??33554432),this.concurrency=Math.max(1,t.concurrency??6),this.signal=t.signal,this.startedAt=t.startedAt,this.builder=new Kr(this.blockSize,this.concurrency);try{let r=new URL(e);h("uploadHost",r.hostname)}catch{}Fi(this.url)}async write(e,t={}){this.totalSize+=e.byteLength;let r=t.owned===!0,n=0;while(n<e.byteLength){let i=Math.min(e.byteLength-n,this.blockSize-this.builder.pending);if(this.builder.append(e,n,i,r),n+=i,this.builder.pending===this.blockSize)await this.flushBlock()}}async flushBlock(){let e=this.builder.take();if(!e)return;this.startedBlocks=!0;let t=this.index++,r=Jo(t);this.ids.push(r);let n=Ri(this.url,{comp:"block",blockid:r});if(this.firstUploadAt===void 0)this.firstUploadAt=performance.now();let i=performance.now(),s={settled:!0},a;if(a=$r(n,e.parts,{"x-ms-blob-type":"BlockBlob","x-ms-version":"2023-11-03","Content-Type":"application/octet-stream"},{signal:this.signal},s).then(()=>{this.builder.release(e,s.settled)},(o)=>{throw this.builder.release(e,!1),this.failure??=o,o}).finally(()=>{this.uploadRequestMs+=performance.now()-i,this.inflight.delete(a)}),a.catch(()=>{return}),this.inflight.add(a),this.inflight.size>=this.concurrency)await Promise.race(this.inflight)}async finish(){if(!this.startedBlocks){let e=this.builder.take(),t=e?.parts??[];if(this.firstUploadAt===void 0)this.firstUploadAt=performance.now();let r=performance.now(),n=Buffer.concat(t),i={"x-ms-blob-type":"BlockBlob","x-ms-version":"2023-11-03","Content-Type":"application/octet-stream"};try{await $r(this.url,n,i,{signal:this.signal})}finally{if(e)this.builder.release(e,!0)}this.uploadRequestMs+=performance.now()-r}else{await this.flushBlock();while(this.inflight.size>0){let n=(await Promise.allSettled([...this.inflight])).find((i)=>i.status==="rejected");if(n)throw n.reason}if(this.failure!==void 0)throw this.failure;let e='<?xml version="1.0" encoding="utf-8"?><BlockList>'+this.ids.map((r)=>`<Latest>${r}</Latest>`).join("")+"</BlockList>",t=Ri(this.url,{comp:"blocklist"});await $r(t,Buffer.from(e,"utf8"),{"x-ms-version":"2023-11-03","Content-Type":"application/xml"},{signal:this.signal})}h("uploadRequestMs",this.uploadRequestMs),h("uploadBytes",this.totalSize),h("httpRequests",he.requests),h("httpRetries",he.retries),h("http429",he.status429),h("http503",he.status503);for(let[e,t]of Object.entries(this.builder.stats()))h(e,t);if(this.startedAt!==void 0&&this.firstUploadAt!==void 0)h("firstUploadMs",this.firstUploadAt-this.startedAt);return{size:this.totalSize}}}class Yr{url;chunkSize;concurrency;token;signal;builder;offset=0;inflight=new Set;totalSize=0;uploadRequestMs=0;failure;constructor(e,t={}){this.url=e,this.chunkSize=Math.max(1,t.uploadChunkSize??t.blockSize??33554432),this.concurrency=Math.max(1,t.concurrency??4),this.token=t.token,this.signal=t.signal,this.builder=new Kr(this.chunkSize,this.concurrency),Fi(this.url)}async write(e,t={}){this.totalSize+=e.byteLength;let r=t.owned===!0,n=0;while(n<e.byteLength){let i=Math.min(e.byteLength-n,this.chunkSize-this.builder.pending);if(this.builder.append(e,n,i,r),n+=i,this.builder.pending===this.chunkSize)await this.flush()}}async flush(){let e=this.builder.take();if(!e)return;let t=e.size,r=this.offset,n=r+t-1;this.offset+=t;let i={"Content-Type":"application/octet-stream","Content-Range":`bytes ${r}-${n}/*`,"Content-Length":String(t)};if(this.token)i.Authorization=`Bearer ${this.token}`;let s={settled:!0},a;if(a=(async()=>{let o=performance.now(),c;for(let u=1;u<=3;u++){let l={settled:!1},f=Di(e.parts,t,l),p={method:"PATCH",headers:{...i,"User-Agent":Je},body:f.body,signal:this.signal};if(f.duplex)p.duplex=f.duplex;let d;try{d=await fetch(this.url,p)}catch(k){if(!l.settled)s.settled=!1;if(c=k,this.signal?.aborted)throw k;if(u===3)throw k;await dt(250*u);continue}if(!l.settled)s.settled=!1;if(d.ok){ne("upload",t),await d.arrayBuffer().catch(()=>{return}),this.uploadRequestMs+=performance.now()-o;return}let g=await d.text().catch(()=>"");if(c=new J(g||`Cache service responded with ${d.status} during upload chunk`,d.status),this.signal?.aborted)throw c;if(!lt(d.status)||u===3)throw c;await dt(250*u)}throw c instanceof Error?c:Error(String(c))})().then(()=>{this.builder.release(e,s.settled)},(o)=>{throw this.builder.release(e,!1),this.failure??=o,o}).finally(()=>{this.inflight.delete(a)}),a.catch(()=>{return}),this.inflight.add(a),this.inflight.size>=this.concurrency)await Promise.race(this.inflight)}async finish(){await this.flush();while(this.inflight.size>0){let t=(await Promise.allSettled([...this.inflight])).find((r)=>r.status==="rejected");if(t)throw t.reason}if(this.failure!==void 0)throw this.failure;h("uploadRequestMs",this.uploadRequestMs),h("uploadBytes",this.totalSize),h("httpRequests",he.requests),h("httpRetries",he.retries),h("http429",he.status429),h("http503",he.status503);for(let[e,t]of Object.entries(this.builder.stats()))h(e,t);return{size:this.totalSize}}}function Zt(e){let t=Mt();if(!t)throw Error("Cache Service Url not found, unable to restore cache.");return Pi(t,`_apis/artifactcache/${e}`)}var Gr="application/json;api-version=6.0-preview.1",Ui={version:"v1",async getCacheEntry(e,t,r,n,i){let s=[e,...t],a=ct(r,n,i),o=`cache?keys=${encodeURIComponent(s.join(","))}&version=${a}`,c=await ut(Zt(o),{method:"GET"},{token:Te(),headers:{Accept:Gr},attempts:2});if(c.status===204)return null;let u=c.body.archiveLocation;if(!u){let l=`Cache service responded with ${c.status}`;if(c.status===403&&c.text.includes("cache read denied:"))throw new J(c.text,c.status);throw Error(l)}return ht(u),{cacheKey:c.body.cacheKey??"",archiveLocation:u,version:a}}};async function Wi(e,t,r,n,i){let s=ct(t,r,n),a={key:e,version:s};if(i!==void 0)a.cacheSize=i;let o;try{o=await ut(Zt("caches"),{method:"POST",headers:{"Content-Type":"application/json",Accept:Gr},body:JSON.stringify(a)},{token:Te(),attempts:2})}catch(c){if(c instanceof J&&c.message.includes(xn))throw new Me(`Unable to reserve cache with key ${e}. More details: ${c.message}`);if(c instanceof J&&c.statusCode===400)throw new ce(c.message);if(c instanceof J&&c.statusCode!==void 0)throw new ce(`Unable to reserve cache with key ${e}, another job may be creating this cache.`);throw c}if(!o.body.cacheId)throw new ce(`Unable to reserve cache with key ${e}, another job may be creating this cache. More details: ${o.body.message??""}`);return{cacheId:o.body.cacheId,version:s}}async function zi(e,t){let r=await ut(Zt(`caches/${e}`),{method:"POST",headers:{"Content-Type":"application/json",Accept:Gr},body:JSON.stringify({size:t})},{token:Te(),attempts:2});if(r.status<200||r.status>=300)throw Error(`Cache service responded with ${r.status} during commit cache.`)}function Hi(e){return Zt(`caches/${e}`)}ge();ye();_e();function jo(e){let t=Mt();if(!t)throw Error("Cache Service Url not found, unable to restore cache.");return new URL(`/twirp/${Sn}/${e}`,t).href}async function qr(e,t){return(await ut(jo(e),{method:"POST",headers:{"Content-Type":"application/json",Accept:"application/json"},body:JSON.stringify(t)},{token:Te(),attempts:5,delayMs:3e3})).body}var $i={version:"v2",async getCacheEntry(e,t,r,n,i){let s=ct(r,n,i),a={key:e,version:s};if(t.length>0)a.restore_keys=t;let o;try{o=await qr("GetCacheEntryDownloadURL",a)}catch(c){if(c instanceof J&&c.statusCode===403&&c.message.includes("cache read denied:"))throw c;throw c}if(!o.ok)return Z(`Cache not found for version ${s} of keys: ${[e,...t].join(", ")}`),null;if(!o.signed_download_url)throw Error("Cache not found.");return ht(o.signed_download_url),{cacheKey:o.matched_key||e,archiveLocation:o.signed_download_url,version:s}}};async function Ki(e,t,r,n){let i=ct(t,r,n),s;try{s=await qr("CreateCacheEntry",{key:e,version:i})}catch(a){let o=a.message??"";if(o.includes("cache write denied:"))throw new Me(`Unable to reserve cache with key ${e}. More details: ${o}`);if(a instanceof J)throw new ce(`Unable to reserve cache with key ${e}, another job may be creating this cache.`);throw new ce(`Unable to reserve cache with key ${e}.`)}if(!s.ok){let a=s.message??"";if(a.startsWith("cache write denied:"))throw new Me(`Unable to reserve cache with key ${e}. More details: ${a}`);if(a)ae(`Cache reservation failed: ${a}`);throw new ce(`Unable to reserve cache with key ${e}, another job may be creating this cache.`)}if(!s.signed_upload_url)throw new ce(`Unable to reserve cache with key ${e}.`);return ht(s.signed_upload_url),{uploadUrl:s.signed_upload_url,version:i}}async function Vi(e,t,r){let n=await qr("FinalizeCacheEntryUpload",{key:e,version:t,size_bytes:String(r)});if(!n.ok){if(n.message)throw new gt(n.message);throw Error(`Unable to finalize cache with key ${e}, another job may be finalizing this cache.`)}let i=parseInt(n.entry_id??"0",10);return Number.isFinite(i)?i:0}ge();ye();se();var At=1048576,Xo=256*At,qi=32;function Yi(e){let t=e?/^bytes\s+(\d+)-(\d+)\/(\d+)$/.exec(e.trim()):null;if(!t)throw Error("Range response has a missing or malformed Content-Range header");let r=Number(t[1]),n=Number(t[2]),i=Number(t[3]);if(!Number.isSafeInteger(r)||!Number.isSafeInteger(n)||!Number.isSafeInteger(i))throw Error("Range response has a non-numeric Content-Range header");if(n<r||i<=n)throw Error(`Range response has an invalid Content-Range ${r}-${n}/${i}`);return{start:r,end:n,total:i}}function Zo(e,t,r,n){if(n>50)return Math.min(t,e+1);if(r>100&&r>n*2)return Math.max(2,e-1);return e}function Qo(e){let t=Number(process.env.FAST_CACHE_RANGE_BLOCK_BYTES);if(Number.isInteger(t)&&t>=65536&&t<=128*At)return t;return e>=8?8*At:4*At}function ec(e){if(e===void 0)return 1;let t=Number(e);return Number.isInteger(t)&&t>=1&&t<=qi?t:1}function Ji(e=process.env,t=process.platform){let r=e.FAST_CACHE_DOWNLOAD_CONCURRENCY;if(r!==void 0)return ec(r);if(Ot(e,t))return 16;if(gn(e,t))return 8;if(yn(e,t))return 8;return 1}function ji(e){try{let t=new URL(e);return t.protocol==="https:"&&t.hostname.endsWith(".blob.core.windows.net")}catch{return!1}}function Gi(e,t,r,n,i,s){let a={Range:`bytes=${t}-${r}`,"Accept-Encoding":"identity","User-Agent":Je};if(n)a["If-Match"]=n;let o=setTimeout(()=>i.abort(),s);return fetch(e,{method:"GET",headers:a,redirect:"follow",signal:i.signal}).finally(()=>clearTimeout(o))}async function Xi(e,t={}){let r=t.idleTimeoutMs??3e4,n=Math.min(qi,Math.max(1,Math.floor(t.concurrency??1))),i=Math.max(1,Math.floor(t.blockBytes??Qo(n))),s=(()=>{let v=Number(process.env.FAST_CACHE_RANGE_WINDOW_BYTES);if(Number.isInteger(v)&&v>=i&&v<=1024*At)return v;return Math.min(Xo,Math.max(i,n*i))})(),a=new AbortController,o=()=>a.abort();t.signal?.throwIfAborted(),t.signal?.addEventListener("abort",o,{once:!0});let c=0,u=(v)=>{c+=v.byteLength,ne("download",v.byteLength)},l=async()=>(t.signal?.removeEventListener("abort",o),a.abort(),Xt(e,{idleTimeoutMs:r,signal:t.signal})),f=ie(),p=performance.now(),d=f?[]:null,g=(v,E)=>{if(!d)return;d[v]={index:v,...E}},k=()=>Math.round((performance.now()-p)*10)/10;pe("downloadRequestStart");let y=await Gi(e,0,i-1,void 0,a,r);if(pe("downloadResponseHeaders"),d)g(0,{bytes:0,startMs:0,headersMs:k(),firstChunkMs:null,bodyDoneMs:null,yieldMs:null,consumerWaitMs:null});if(y.status===200)return Ct(e,y,a,{idleTimeoutMs:r,onChunk:u});if(y.status!==206)return l();let m;try{m=Yi(y.headers.get("content-range"))}catch(v){throw a.abort(),t.signal?.removeEventListener("abort",o),v}let w=m.total,x=Math.min(i,w)-1;if(m.start!==0||m.end!==x)throw a.abort(),t.signal?.removeEventListener("abort",o),Error(`Range response ${m.start}-${m.end} does not match 0-${x}/${w}`);let C=y.headers.get("content-length");if(C!==null&&Number(C)!==m.end-m.start+1)throw a.abort(),t.signal?.removeEventListener("abort",o),Error("Range response Content-Length does not match Content-Range");let N=y.headers.get("etag");if(!N||N.startsWith("W/"))return l();let T=Math.ceil(w/i),L=x+1,V=(()=>{let v=w-L;if(v<=0||T>=n)return i;let E=Math.ceil(v/n),S=65536;return Math.max(S,Math.min(i,Math.ceil(E/S)*S))})(),z=L>=w?0:Math.ceil((w-L)/V),K=Math.max(1,Math.min(n,z||1,Math.floor(s/V)||1)),U=new Map,q=1,Y,M=!1,H=(v)=>{if(Y!==void 0||M)return;let E=v===1?L:L+(v-1)*V,S=Math.min(E+V,w)-1,A=S-E+1;if(d)g(v,{bytes:A,startMs:k(),headersMs:null,bodyDoneMs:null,yieldMs:null,consumerWaitMs:null,consumerWaitStartMs:null});let P=(async()=>{let D=await Gi(e,E,S,N,a,r);if(d&&d[v])d[v].headersMs=k();if(D.status===412)throw Error("ETag changed while downloading; range request rejected");if(D.status===200)throw Error("Server ignored the Range header on a subsequent request");if(D.status!==206)throw new J(`Range request failed with ${D.status}`,D.status);let ee=Yi(D.headers.get("content-range"));if(ee.start!==E||ee.end!==S)throw Error(`Range response ${ee.start}-${ee.end} does not match requested ${E}-${S}`);if(ee.total!==w)throw Error(`Range response total ${ee.total} does not match ${w}`);if(D.headers.get("etag")!==N)throw Error("ETag changed while downloading");let $e=D.headers.get("content-length");if($e!==null&&Number($e)!==A)throw Error("Range response Content-Length does not match Content-Range");let we=await Ct(e,D,a,{idleTimeoutMs:r}),Ee=new Uint8Array(A),ke=0,Se=(Pe)=>{if(ke+Pe.byteLength>A)throw Error(`Range ${v} exceeded the expected ${A} bytes`);Ee.set(Pe,ke),ke+=Pe.byteLength};if(we.first.byteLength>0)Se(we.first);for await(let Pe of we.rest)Se(Pe);if(ke!==A)throw Error(`Range ${v} ended after ${ke} of ${A} bytes`);if(v===z)pe("downloadNetworkLastByte");if(d&&d[v])d[v].bodyDoneMs=k();return Ee})();P.catch((D)=>{if(Y===void 0)Y=D;a.abort()}),U.set(v,P)},j=(v)=>{while(Y===void 0&&!M&&q<=z&&U.size<v)H(q++)},W;try{if(W=await Ct(e,y,a,{idleTimeoutMs:r,onChunk:u}),d&&d[0])d[0].firstChunkMs=k()}catch(v){throw a.abort(),t.signal?.removeEventListener("abort",o),Y??v}let me=m.end-m.start+1;if(d&&d[0])d[0].bytes=me;if(W.first.byteLength>me)throw a.abort(),t.signal?.removeEventListener("abort",o),Error(`Initial range exceeded the expected ${me} bytes`);let O=process.env.FAST_CACHE_ADAPTIVE_DOWNLOAD!=="0",b=K;j(b-1);let _=async function*(v,E,S){let A=0;for await(let P of v){if(A+=P.byteLength,A>E)throw Error(`${S} exceeded the expected ${E} bytes`);yield P}if(A!==E)throw Error(`${S} ended after ${A} of ${E} bytes`)},B={[Symbol.asyncIterator](){return async function*(){try{try{if(yield*_(W.rest,me-W.first.byteLength,"Initial range"),d&&d[0])d[0].bodyDoneMs=k(),d[0].yieldMs=k(),d[0].consumerWaitMs=0}catch(E){throw Y??E}j(b);let v=performance.now();for(let E=1;E<=z;E++){let S=U.get(E);if(!S)throw Y??Error("Range request was not started");let A=performance.now();if(d&&d[E])d[E].consumerWaitStartMs=k();let P;try{P=await S}catch($e){throw Y??$e}let D=performance.now()-A;if(d&&d[E])d[E].consumerWaitMs=Math.round(D*10)/10,d[E].yieldMs=k();let ee=A-v;if(O)b=Zo(b,K,ee,D);U.delete(E),j(b),u(P),v=performance.now(),yield P}}finally{if(h("downloadWindowFinal",b),d)h("downloadRangeEvents",d),h("downloadRangeCount",d.length);if(M=!0,t.signal?.removeEventListener("abort",o),U.size)a.abort(),await Promise.allSettled(U.values()),U.clear()}}()}};return{status:206,contentLength:w,first:W.first,rest:B,bytesRead:()=>c,url:e,concurrency:K}}import{spawn as rc}from"node:child_process";import{lstatSync as nc,statSync as ic}from"node:fs";import*as Qt from"node:path";var Zi=`#!/usr/bin/env python3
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
`;var sc=8,ac=4096,oc=117440512,cc=750,lc={PATH:"/usr/sbin:/usr/bin:/sbin:/bin",LC_ALL:"C"},dc=(e,t,r)=>rc(e,t,r);function uc(e){let t=e.trim();if(!/^\d+$/.test(t))return 0;let r=Number(t);return Number.isSafeInteger(r)&&r<=oc?r:0}function Qi(e,t={}){let r=t.env??process.env;if(r.FAST_CACHE_INODE_PREFETCH!=="1"||r.GITHUB_ACTIONS!=="true"||r.RUNNER_ENVIRONMENT!=="github-hosted"||(t.platform??process.platform)!=="linux"||(t.arch??process.arch)!=="x64"||!(t.bun??typeof Bun<"u"))return;let n=new Set;for(let w of e){if(n.size>=sc)break;n.add(Qt.resolve(w))}if(n.size===0)return;let i,s,a,o,c,u="",l=0,f=!1,p=!1,d=t.rootDev,g=(w,x=!1)=>{if(p)return;if(p=!0,c!==void 0)clearTimeout(c);if(x){try{i?.kill("SIGTERM")}catch{}try{i?.unref?.()}catch{}i?.stdin?.destroy(),i?.stdout?.destroy()}a?.(w)},k=()=>{if(i)return;let w;try{w=(t.spawn??dc)("/usr/bin/sudo",["-n","--","/usr/bin/python3","-I","-S","-c",Zi],{cwd:"/",env:lc,shell:!1,stdio:["pipe","pipe","ignore"]})}catch{p=!0,s=Promise.resolve(0);return}i=w,s=new Promise((x)=>{a=x}),w.on("error",()=>g(0)),w.on("close",(x)=>g(x===0?uc(u):0)),w.stdin?.on("error",()=>g(0,!0)),w.stdin?.on("drain",()=>{f=!1}),w.stdout?.on("error",()=>g(0,!0)),w.stdout?.on("data",(x)=>{if(u.length<32)u+=String(x)})};return{created:(w)=>{if(o||p||f||l>=ac)return;let x=w;if(!n.has(x)&&!n.has(Qt.dirname(x)))return;let C;try{C=nc(x),d??=ic("/").dev}catch{return}if(C.isSymbolicLink()||!C.isDirectory())return;if(C.dev!==d||!Number.isSafeInteger(C.ino)||C.ino<=0)return;if(k(),!i?.stdin)return;try{f=!i.stdin.write(`${C.ino}
`),l++}catch{g(0,!0)}},stop:()=>{if(o)return o;if(!i||!s)return o=Promise.resolve(0);try{i.stdin?.end()}catch{g(0,!0)}if(!p)c=setTimeout(()=>g(0,!0),t.timeoutMs??cc);return o=s}}}function jr(e){e.release?.()}function fc(e){if(!e||e.length===0)throw new oe("Path Validation Error: At least one directory or file path is required")}function hc(e){if(e.length>512)throw new oe(`Key Validation Error: ${e} cannot be larger than 512 characters.`);if(!/^[^,]*$/.test(e))throw new oe(`Key Validation Error: ${e} cannot contain commas.`)}function ts(e,t){let r=er.resolve(t),n=e.filter((i)=>!/[*?[]/.test(i));return Nr(n,r).filter((i)=>i!==r&&i!==er.parse(i).root)}function mc(e,t,r=process.env,n=process.platform){if(n!=="linux")return[];let i=r.FAST_CACHE_NOATIME;if(!(i==="1"||i===void 0&&Ot(r,n)))return[];return ts(e,t)}var pc=16777216,gc=67108864,yc=100;function wc(e){return e.bun&&e.platform==="linux"&&e.arch==="x64"&&e.concurrency===8&&e.contentLength!==void 0&&e.contentLength>=pc&&e.contentLength<=gc&&e.format==="zstd"&&e.framed&&e.connectMs<=yc}function kc(e,t){let r={connectStart:t,waitMs:0,lastByteAt:performance.now()};return{rest:{[Symbol.asyncIterator](){let i=e[Symbol.asyncIterator]();return{async next(){let s=performance.now();try{let a=await i.next();if(a.done)r.eofAt=performance.now(),be("downloadEof");else r.lastByteAt=performance.now();return a}finally{r.waitMs+=performance.now()-s}},async return(s){if(i.return)return i.return(s);return{value:void 0,done:!0}},async throw(s){if(i.throw)return i.throw(s);throw s}}}},timing:r}}function bc(e){let t=Jt.byteLength,r=e.contentLength===void 0?void 0:e.contentLength-t;if(e.first.byteLength>=t)return{...e,first:e.first.subarray(t),contentLength:r};let n=t-e.first.byteLength,i={[Symbol.asyncIterator](){return async function*(){for await(let s of e.rest){if(n>0){if(s.byteLength<=n){n-=s.byteLength,jr(s);continue}let a=s.release,o=s.subarray(n);if(a)o.release=a;n=0,yield o;continue}yield s}}()}};return{...e,first:new Uint8Array(0),rest:i,contentLength:r}}function es(e){if(h("bodyWaitMs",e.waitMs),e.lastByteAt!==void 0)h("bodyLastMs",e.lastByteAt-e.connectStart);if(e.eofAt!==void 0)h("finishAfterBodyMs",performance.now()-e.eofAt)}async function vc(e,t){let r=performance.now(),n=0,i=e.first.byteLength;if(e.first.byteLength>0){let o=performance.now();await t.write(e.first),n+=performance.now()-o,jr(e.first)}for await(let o of e.rest){i+=o.byteLength;let c=performance.now();await t.write(o),n+=performance.now()-c,jr(o)}if(e.contentLength!==void 0&&i!==e.contentLength)throw Error(`Incomplete download. Expected ${e.contentLength} bytes, got ${i}`);let a=performance.now()-r;return ne("decompressed",i),{downloadMs:a,extractMs:n}}async function Ec(e,t,r,n,i=!1){let s=Ft(t,i);if(!s)return{...await vc(e,r),decompressMs:0};let a=performance.now(),o=0,c=0,u=0,l=e.first.byteLength,f=(async()=>{for await(let d of s){u+=d.byteLength,ne("decompressed",d.byteLength);let g=performance.now();await r.write(d),c+=performance.now()-g}})();f.catch((d)=>s.destroy(d));try{let d=e.first;if(d.byteLength>0){let g=performance.now(),k=d.release;if(!(k?s.write(d,k):s.write(d)))await je(s);o+=performance.now()-g}for await(let g of e.rest){n?.throwIfAborted(),l+=g.byteLength;let k=performance.now(),y=g.release;if(!(y?s.write(g,y):s.write(g)))await je(s);o+=performance.now()-k}if(s.end(),await f,e.contentLength!==void 0&&l!==e.contentLength)throw Error(`Incomplete download. Expected ${e.contentLength} bytes, got ${l}`)}catch(d){throw s.destroy(d),await f.catch(()=>{return}),d}let p=performance.now()-a;return h("decompressedBytes",u),{downloadMs:p,extractMs:c,decompressMs:o}}function Jr(e){let t=e;if(t.name==="HttpError"&&typeof t.statusCode==="number"&&t.statusCode>=500)mt(`Failed to restore: ${t.message}`);else ae(`Failed to restore: ${t.message??String(e)}`)}async function rs(e,t,r=[],n={},i=!1){be("restoreCacheStart"),fc(e);let s=qe();if(!kn(s)){X(`Cache restore skipped: the effective cache-mode '${s}' does not permit reads.`),Z(`Skipped restore for paths [${e.join(", ")}] with primary key '${t}'.`);return}let a=[t,...r];if(a.length>10)throw new oe("Key Validation Error: Keys are limited to a maximum of 10.");for(let m of a)hc(m);let o=Ge();Z(`Cache service version: ${o}`);let c=jt(),u=o==="v2"?$i:Ui,l;be("lookupStart"),re("restore.lookup");try{l=await u.getCacheEntry(t,r,e,c,i)}catch(m){let w=m.message??"";if(w.includes(An)){Jr(new ur(w));return}Jr(m);return}finally{Q("restore.lookup"),be("lookupEnd")}if(!l){Z(`Cache not found for version of keys: ${a.join(", ")}`);return}try{h("downloadHost",new URL(l.archiveLocation).hostname)}catch{}if(o==="v2")if(l.cacheKey!==t)X(`Cache hit for restore-key: ${l.cacheKey}`);else X(`Cache hit for: ${l.cacheKey}`);if(n.lookupOnly)return X("Lookup only - skipping download"),l.cacheKey;let f=nt(),p=Nr(e,f),d=mc(e,f),g,k=new Tr({destination:f,allowedRoots:p,noatimeRoots:d,onDirectoryCreated:(m)=>g?.created(m),onFirstFileStart:()=>pe("firstFileStart"),onFirstFileOpen:()=>pe("firstFileOpen"),concurrency:parseInt(process.env.FAST_CACHE_EXTRACT_CONCURRENCY??"64",10),maxBufferedBytes:parseInt(process.env.FAST_CACHE_MAX_BUFFERED_BYTES??String(134217728),10),onWarning:(m)=>Z(m)}),y;try{let m=performance.now();be("connectStart"),re("restore.connect");let w=parseInt(process.env.FAST_CACHE_SOCKET_TIMEOUT_MS??"30000",10),x=Ji();y=x>1&&ji(l.archiveLocation)?await Xi(l.archiveLocation,{concurrency:x,idleTimeoutMs:w}):await Xt(l.archiveLocation,{idleTimeoutMs:w}),Q("restore.connect"),be("connectEnd");let N=performance.now()-m;h("downloadMode",y.concurrency!==void 0?"ranges":"single"),h("downloadConcurrency",y.concurrency??1);let T=ie()?kc(y.rest,m):void 0,L=T?{...y,rest:T.rest}:y;if(h("downloadBytes",y.contentLength??0),y.contentLength!==void 0)X(`Cache Size: ~${Math.round(y.contentLength/1048576)} MB (${y.contentLength} B)`);if(y.first.byteLength===0)throw Error("Downloaded cache archive is empty");if(process.env.FAST_CACHE_INODE_PREFETCH==="1")g=Qi(ts(e,f));let z=Mn(y.first),K=_t(y.first),U=Li(y.first),q=U&&!K?bc(L):L;if(U&&process.env.FAST_CACHE_FAST_TAR!=="0")k.setFastTar(!0);k.setArchiveBytes(y.contentLength);let Y=K&&typeof Bun>"u",M=!Y&&wc({bun:typeof Bun<"u",platform:process.platform,arch:process.arch,concurrency:y.concurrency,contentLength:y.contentLength,format:z,framed:K,connectMs:N});if(h("pipelinedZstd",M),Y){be("extractStart"),re("restore.extract"),await Oi(L.first,L.rest,k);let W=await k.finish();if(T)es(T.timing);return Q("restore.extract",{meta:{format:z,framed:!0}}),h("entries",W.entries),h("files",W.files),h("directories",W.directories),h("symlinks",W.symlinks),h("hardlinks",W.hardlinks),h("peakExtractBuffer",W.maxBufferedBytes),h("inlineNativeFiles",W.inlineNativeFiles),h("noatimeRoots",W.noatimeRoots),X("Cache restored successfully"),l.cacheKey}be("extractStart"),re("restore.extract");let H=await Ec(q,z,k,void 0,M),j=await k.finish();if(T)es(T.timing);if(Q("restore.extract",{meta:{format:z,downloadMs:H.downloadMs,decompressMs:H.decompressMs,extractorMs:H.extractMs}}),h("entries",j.entries),h("files",j.files),h("directories",j.directories),h("symlinks",j.symlinks),h("hardlinks",j.hardlinks),h("peakExtractBuffer",j.maxBufferedBytes),K)h("inlineNativeFiles",j.inlineNativeFiles);if(h("noatimeRoots",j.noatimeRoots),h("openFileHandles",k.openFileHandles),k.openFileHandles>0)ae(`${k.openFileHandles} file handle(s) were left open`);return X("Cache restored successfully"),l.cacheKey}catch(m){await k.finish().catch(()=>{return}),Jr(m);return}finally{if(g){let m=await g.stop().catch(()=>0);if(h("inodePrefetchBytes",m),!m)Z("No inode table prefetch advice was issued")}}}_e();ge();ye();se();qt();se();import{closeSync as Sc,constants as is,lstatSync as _c,openSync as Cc,readdirSync as Ac,readSync as xc}from"node:fs";import*as ss from"node:path";import{constants as Lc,zstdCompressSync as Tc}from"node:zlib";var Mc=1048576,Oc=8388608,Nc=is.O_NOFOLLOW??0;function tr(e,t){let r=process.env[e];if(r===void 0)return t;let n=Number(r);return Number.isFinite(n)&&n>0?n:t}function rr(e,t={}){return{enabled:!1,level:3,skipped:e,entriesScanned:0,observedBytes:0,largeFileFraction:0,sampledFiles:0,sampleBytes:0,ratioL1:1,ratioL3:1,compressMsL1:0,compressMsL3:0,predictedMsL1:0,predictedMsL3:0,scanMs:0,readMs:0,compressMs:0,totalMs:0,truncated:!1,...t}}function ns(e,t){if(e.length===0)return{bytes:0,ms:0};let r=e.length===1?e[0]:Buffer.concat(e),n=performance.now();return{bytes:Tc(r,{params:{[Lc.ZSTD_c_compressionLevel]:t}}).byteLength,ms:performance.now()-n}}function as(e){if(process.env.FAST_CACHE_ADAPTIVE_COMPRESSION==="0")return rr("disabled");if(e.length===0)return rr("no-roots");let t=Math.floor(tr("FAST_CACHE_ADAPTIVE_SCAN_LIMIT",1024)),r=Math.max(1,Math.floor(tr("FAST_CACHE_ADAPTIVE_SAMPLE_FILES",8))),n=Math.max(4096,Math.floor(tr("FAST_CACHE_ADAPTIVE_SAMPLE_BYTES",131072))),i=tr("FAST_CACHE_ADAPTIVE_UPLOAD_MBPS",60),s=performance.now(),a=performance.now(),o=[],c=[...e].reverse(),u=0,l=0,f=0,p=!1;while(c.length>0&&u<t){let b=c.pop(),_;try{_=Ac(b)}catch{continue}for(let B of _){if(u>=t){p=!0;break}let v=ss.join(b,B),E;try{E=_c(v)}catch{continue}if(u++,E.isDirectory())c.push(v);else if(E.isFile()){if(o.push({path:v,size:E.size}),l+=E.size,E.size>=Mc)f+=E.size}}}if(c.length>0)p=!0;let d=performance.now()-a;if(o.length===0||l<Oc)return rr("small-or-empty",{entriesScanned:u,observedBytes:l,largeFileFraction:l?f/l:0,scanMs:d,totalMs:performance.now()-s,truncated:p});o.sort((b,_)=>_.size-b.size);let g=[];if(o.length<=r)g.push(...o);else{let b=Math.max(1,Math.ceil(r/2));for(let E=0;E<b;E++)g.push(o[E]);let _=r-g.length,B=b,v=o.length-B;for(let E=0;E<_&&v>0;E++){let S=B+Math.min(v-1,Math.floor((E+.5)*v/_));g.push(o[S])}}let k=performance.now(),y=[],m=0;for(let b of g){if(b.size<=0)continue;let _=[],B=b.size<=n?[0]:b.size<=n*3?[0,Math.max(0,b.size-n)]:[0,Math.floor(b.size/2-n/2),Math.max(0,b.size-n)],v=new Set,E=-1;try{E=Cc(b.path,is.O_RDONLY|Nc);for(let S of B){if(v.has(S)||S<0||S>=b.size)continue;v.add(S);let A=Math.min(n,b.size-S);if(A<=0)continue;let P=Buffer.allocUnsafe(A),D=0;try{while(D<A){let ee=xc(E,P,D,A-D,S+D);if(ee<=0)break;D+=ee}}catch{continue}if(D>0)_.push(D===P.length?P:P.subarray(0,D)),m+=D}}catch{}finally{if(E>=0)Sc(E)}if(_.length>0)y.push({size:b.size,chunks:_,bytes:_.reduce((S,A)=>S+A.byteLength,0)})}let w=performance.now()-k;if(m===0||y.length===0)return rr("no-samples",{entriesScanned:u,observedBytes:l,largeFileFraction:l?f/l:0,scanMs:d,readMs:w,totalMs:performance.now()-s,truncated:p});let x=performance.now(),C=0,N=0,T=0,L=0,V=0;for(let b of y){let _=ns(b.chunks,1),B=ns(b.chunks,3);L+=_.ms,V+=B.ms;let v=Math.max(1,b.size);C+=_.bytes/b.bytes*v,N+=B.bytes/b.bytes*v,T+=v}let z=performance.now()-x,K=C/T,U=N/T,q=m/Math.max(L,.05),Y=m/Math.max(V,.05),M=i*1024*1024/1e3,H=Math.max(l/q,l*K/M),j=Math.max(l/Y,l*U/M),W=l?f/l:0;return{enabled:!0,level:U>=.95?1:3,entriesScanned:u,observedBytes:l,largeFileFraction:W,sampledFiles:y.length,sampleBytes:m,ratioL1:K,ratioL3:U,compressMsL1:L,compressMsL3:V,predictedMsL1:H,predictedMsL3:j,scanMs:d,readMs:w,compressMs:z,totalMs:performance.now()-s,truncated:p}}function Xr(e,t){if(!ie())return;if(!e){h("adaptiveCompression","disabled");return}if(h("adaptiveCompression",e.enabled?"sampled":e.skipped??"skipped"),h("adaptiveSamplingMs",e.totalMs),h("adaptiveScanMs",e.scanMs),h("adaptiveReadMs",e.readMs),h("adaptiveCompressMs",e.compressMs),h("adaptiveEntriesScanned",e.entriesScanned),h("adaptiveTruncated",e.truncated),h("adaptiveObservedBytes",e.observedBytes),h("adaptiveLargeFileFraction",e.largeFileFraction),h("adaptiveSampledFiles",e.sampledFiles),h("adaptiveSampleBytes",e.sampleBytes),e.enabled)h("adaptiveRatioL1",e.ratioL1),h("adaptiveRatioL3",e.ratioL3),h("adaptiveCompressMsL1",e.compressMsL1),h("adaptiveCompressMsL3",e.compressMsL3),h("adaptivePredictedMsL1",e.predictedMsL1),h("adaptivePredictedMsL3",e.predictedMsL3),h("adaptiveChosenLevel",e.level);if(t)h("adaptiveCompressionMethod",t)}Ze();var xe=1048576;function Rc(e){if(!e||e.length===0)throw new oe("Path Validation Error: At least one directory or file path is required")}function Fc(e){if(e.length>512)throw new oe(`Key Validation Error: ${e} cannot be larger than 512 characters.`);if(!/^[^,]*$/.test(e))throw new oe(`Key Validation Error: ${e} cannot contain commas.`)}function Bc(e){let t=Number(process.env.CACHE_UPLOAD_CHUNK_SIZE),r=e;if(Number.isFinite(t)&&t>0)r=Math.min(128*xe,t*xe);return Math.max(1,r??32*xe)}function os(){let e=Number(process.env.CACHE_UPLOAD_CONCURRENCY);if(Number.isFinite(e)&&e>0)return Math.min(64,Math.floor(e));return 8}async function ls(e,t,r={},n=!1){return await Pc(e,t,r,n)}async function Pc(e,t,r,n){re("save.setup"),Rc(e),Fc(t);let i=qe();if(!bn(i))return X(`Cache save skipped: the effective cache-mode '${i}' does not permit writes.`),Z(`Skipped save for paths [${e.join(", ")}] with key '${t}'.`),-1;let s=Ge();Z(`Cache service version: ${s}`);let a=jt(),o=nt();Q("save.setup"),re("save.resolve");let c=await si(e,o);if(Q("save.resolve"),Z("Cache Paths:"),Z(JSON.stringify(c.names)),c.roots.length===0)throw Error("Path Validation Error: Path(s) specified in the action for caching do(es) not exist, hence no cache is being saved.");let u=performance.now(),l=-1,f={entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0};if(s==="v2"){let p=parseInt(process.env.FAST_CACHE_UPLOAD_BLOCK_SIZE??String(4*xe),10),d=Math.max(4*xe,Number.isFinite(p)?p:4*xe);re("save.reserve");let g=Ki(t,e,a,n),k=g.then((w)=>(Q("save.reserve"),new Vr(w.uploadUrl,{blockSize:d,concurrency:os(),startedAt:u}))),y=await cs(c.roots,o,a,k,(w)=>{f=w}),m=await g;re("save.finalize"),l=await Vi(t,m.version,y.size),Q("save.finalize"),X(`Cache Size: ~${Math.round(y.size/xe)} MB (${y.size} B)`)}else{re("save.reserve");let p=await Wi(t,e,a,n);Q("save.reserve");let d=new Yr(Hi(p.cacheId),{token:Te(),uploadChunkSize:Bc(r.uploadChunkSize),concurrency:os()}),g=await cs(c.roots,o,a,d,(k)=>{f=k});re("save.commit"),await zi(p.cacheId,g.size),Q("save.commit"),X(`Cache Size: ~${Math.round(g.size/xe)} MB (${g.size} B)`),X("Cache saved successfully"),l=p.cacheId}return h("cacheId",l),h("compression",a),h("tarEntries",f.entries),h("tarFiles",f.files),h("tarSymlinks",f.symlinks),h("tarHardlinks",f.hardlinks),h("saveWallMs",performance.now()-u),l}async function cs(e,t,r,n,i){let s={workspace:t,roots:e,onEntry:or()?(()=>{let d=0;return()=>{if(++d%1e4===0)Z(`Packing ${d} entries so far`)}})():void 0,onFileBytes:(d)=>ne("archive.read",d),onStats:i},a=null;if(r==="gzip")pr(null),Xr(null,r);else re("save.adaptiveSample"),a=as(e),Q("save.adaptiveSample"),Xr(a,r),pr(a);let o;if(n instanceof Promise)n.catch(()=>{return});let c=r==="gzip"?null:await ot(s),u=r==="gzip"?void 0:await Ti(s,r,c),l=u??Rn(_i(s,c),r,(d)=>ne("archive.uncompressed",d)),f=u||r==="gzip"?l:async function*(){let d=l[Symbol.asyncIterator](),g=!1;try{let k=await d.next();if(g=k.done===!0,k.done||!_t(k.value))yield Jt;if(!k.done){yield k.value;for(;;){let y=await d.next();if(y.done){g=!0;break}yield y.value}}}finally{if(!g)await d.return?.().catch(()=>{return})}}();re("save.upload");let p=0;try{for await(let d of f){if(o??=await n,p+=d.byteLength,p>En)throw Error(`Cache size of ~${Math.round(p/xe)} MB (${p} B) is over the 10GB limit, not saving cache.`);await o.write(d,{owned:!0})}return await(o??await n).finish()}finally{if(Q("save.upload",{bytes:p}),p>0)h("uploadedBytes",p)}}ye();var fs="path",hs="key",Dc="restore-keys",Ic="upload-chunk-size",ms="enableCrossOsArchive",Uc="fail-on-cache-miss",Wc="lookup-only",ds="cache-hit",zc="cache-primary-key",Hc="cache-matched-key",Qr="CACHE_KEY",en="CACHE_RESULT",$c="GITHUB_REF";class ir{saveState(e,t){dn(e,t)}getState(e){return un(e)}}class sr{saveState(e,t){if(e===Qr)ft(zc,t);else if(e===en&&t)ft(Hc,t)}getState(){return""}}function Zr(e,t){let r=[];for(let n of Ve(e,t).split(`
`)){let i=n.startsWith("!")?"!"+n.slice(1).trim():n.trim();if(i)r.push(i)}return r}function nr(e){return Ve(e).toLowerCase()==="true"}function ps(e,t){return t.localeCompare(e,void 0,{sensitivity:"accent"})===0}function gs(){if(process.env[$c])return!0;return ae("Caching requires a branch or tag ref."),!1}function Kc(e){let r=e?.message??String(e);if(e instanceof Me)ae(`Failed to save cache: ${r}`);else if(e instanceof ce)X(`Cache save was not reserved: ${r}`);else if(e instanceof gt)ae(`Failed to finalize cache: ${r}`);else if(e instanceof J&&(e.statusCode??0)>=500)mt(`Failed to save cache: ${r}`);else ae(`Failed to save cache: ${r}`)}var us=(e)=>{ae(`Uncaught exception during cache save: ${e?.message??String(e)}`)};function Vc(){if(!process.listeners("uncaughtException").includes(us))process.on("uncaughtException",us)}async function tn(e,t=!1,r={}){try{return await Yc(e,r)}catch(n){if(xt(n instanceof Error?n:String(n)),t)process.exit(1)}}async function Yc(e,t){let r=t.isCacheFeatureAvailable??dr,n=t.restoreCache??rs;if(!await r()){ae("Cache service is not available. Skipping restore."),ft(ds,"false");return}if(!gs())return;let i=Ve(hs,{required:!0});e.saveState(Qr,i);let s=Zr(fs,{required:!0}),a=Zr(Dc),o=nr(Wc),c=nr(Uc),u=nr(ms),l=await n(s,i,a,{lookupOnly:o},u);if(!l){if(c)throw Error(`No cache entry was found for key: ${i}`);else X(`Cache not found for key: ${i}`);return}e.saveState(en,l);let f=ps(i,l);return ft(ds,f?"true":"false"),X(f?`Cache hit for: ${l}`:`Cache hit for restore-key: ${l}`),l}async function rn(e,t={}){Vc();try{return await Gc(e,t)}catch(r){return Kc(r),-1}}async function Gc(e,t){let r=t.isCacheFeatureAvailable??dr,n=t.saveCache??ls;if(re("save.lifecycle"),!await r()){Q("save.lifecycle"),ae("Cache service is not available. Skipping save.");return}if(!gs()){Q("save.lifecycle");return}let i=e.getState(Qr)||Ve(hs);if(!i){Q("save.lifecycle"),X("No cache key was found. Skipping save.");return}let s=e.getState(en);if(s&&ps(i,s)){Q("save.lifecycle"),X(`Cache hit occurred on the primary key ${i}. Not saving cache.`);return}let a=Zr(fs,{required:!0}),o=nr(ms),c=ln(Ic);Q("save.lifecycle");let u=await n(a,i,{uploadChunkSize:c},o);if(u!==-1)X(`Cache saved successfully (id ${u}).`);return u}async function ys(e){mn();try{switch(e){case"restore":await tn(new ir,!1);break;case"restore-only":await tn(new sr,!1);break;case"save":await rn(new ir);break;case"save-only":await rn(new sr);break;default:xt(`Unknown cache action mode: ${e}`)}}finally{pn()}return fn()?1:0}function ws(e=process.argv){let t=e[2]??process.env.FAST_CACHE_MODE??"restore";if(t==="restore"||t==="save"||t==="restore-only"||t==="save-only")return t;throw Error(`Unknown cache action mode: ${t}`)}var Zc=process.env.FAST_CACHE_STARTUP_TRACE==="1",nn=(e)=>{if(Zc)process.stderr.write(`[startup] cli ${e} t=${process.uptime().toFixed(3)}s
`)};nn("entry");async function Qc(){let e=process.argv.indexOf("--write-fragment");if(e>=0){let n=process.argv[e+1],i=process.argv[e+2],s=process.argv.slice(e+3);await Promise.resolve().then(() => bs());await ks(n,i,s);return}let t=process.argv[1];process.env.FAST_CACHE_FRAGMENT_SCRIPT=t&&/\.[cm]?[jt]s$/.test(t)?t:"",process.env.FAST_CACHE_FRAGMENT_READY="1",nn("before runMain");let r=await ys(ws());nn("after runMain"),process.exit(r)}Qc().catch((e)=>{console.error(e),process.exit(1)});
