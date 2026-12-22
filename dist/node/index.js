var ne=(e,t,r)=>()=>{if(e)try{t=e(e=0)}catch(n){r=[n]}if(r)throw r[0];return t};import{appendFileSync as nn}from"node:fs";import{randomUUID as vs}from"node:crypto";function Es(e){return`INPUT_${e.replace(/ /g,"_").toUpperCase()}`}function Ve(e){return e.replace(/%/g,"%25").replace(/\r/g,"%0D").replace(/\n/g,"%0A")}function an(e){return Ve(e).replace(/:/g,"%3A").replace(/,/g,"%2C")}function on(e,t,r){if(!e)return!1;if(r.includes(`
`)||r.includes("\r")){let n=`ghadelimiter_${vs()}`;nn(e,`${t}<<${n}
${r}
${n}
`,"utf8")}else nn(e,`${t}=${r}
`,"utf8");return!0}function Ye(e,t){let r=process.env[Es(e)]??"";if(t?.trimWhitespace!==!1)r=r.trim();if(t?.required&&!r)throw Error(`Input required and not supplied: ${e}`);return r}function cn(e){let t=parseInt(Ye(e),10);return isNaN(t)||t<0?void 0:t}function ht(e,t){if(!on(process.env.GITHUB_OUTPUT,e,t))process.stdout.write(`::set-output name=${an(e)}::${Ve(t)}
`)}function dn(e,t){if(!on(process.env.GITHUB_STATE,e,t))process.stdout.write(`::save-state name=${an(e)}::${Ve(t)}
`)}function ln(e){return process.env[`STATE_${e}`]??""}function mt(e){if(e)process.stdout.write(`::add-mask::${Ve(e)}
`)}function ar(){return process.env.RUNNER_DEBUG==="1"}function Z(e){process.stdout.write(`${e}
`)}function Q(e){if(ar())process.stdout.write(`${e}
`)}function ae(e){process.stdout.write(`::warning::${Ve(e)}
`)}function pt(e){process.stdout.write(`::error::${Ve(e)}
`)}function At(e){sn=!0,pt(e instanceof Error?e.message:e)}function un(){return sn}var sn=!1;var Ce=()=>{};import{appendFileSync as Ss}from"node:fs";function Lt(){try{return process.memoryUsage.rss()}catch{return 0}}function ie(){return Ae}function hn(){if(!Ae)return;cr=performance.now(),fn=process.cpuUsage(),Ie=Lt(),xt.clear(),or.length=0;for(let e of Object.keys(Ue))delete Ue[e];gt??=setInterval(()=>{let e=Lt();if(e>Ie)Ie=e},50),gt.unref?.()}function te(e){if(!Ae)return;xt.set(e,performance.now())}function ee(e,t){if(!Ae)return;let r=xt.get(e);if(r===void 0)return;xt.delete(e);let n=performance.now();if(or.push({name:e,startMs:r,endMs:n,bytes:t?.bytes,meta:t?.meta}),t?.bytes!==void 0)Ue[e]=(Ue[e]??0)+t.bytes;if(t?.meta)Object.assign(Ge,t.meta)}function re(e,t){if(Ae)Ue[e]=(Ue[e]??0)+t}function h(e,t){if(Ae)Ge[e]=t}function be(e){if(Ae)Ge[`mark.${e}Ms`]=Math.round((performance.now()-cr)*10)/10}function pe(e){if(Ae&&Ge[`mark.${e}Ms`]===void 0)be(e)}function mn(){if(!Ae)return;let e=Lt();if(e>Ie)Ie=e;let t=process.cpuUsage(fn),r=performance.now()-cr;try{let a=process.memoryUsage();Ge.memoryEnd={heapUsed:a.heapUsed,heapTotal:a.heapTotal,external:a.external,arrayBuffers:a.arrayBuffers,rss:a.rss}}catch{}let n={};for(let a of or){let o=(a.endMs??performance.now())-a.startMs;n[a.name]=(n[a.name]??0)+o}let i={wallMs:r,cpuUserMs:t.user/1e3,cpuSystemMs:t.system/1e3,peakRssBytes:Ie,spans:n,bytes:{...Ue},meta:{...Ge}};if(gt)clearInterval(gt),gt=void 0;let s=process.env.FAST_CACHE_METRICS_FILE;if(s)Ss(s,`${JSON.stringify(i)}
`,"utf8");Q(`[metrics] wall=${r.toFixed(1)}ms cpu=${(i.cpuUserMs+i.cpuSystemMs).toFixed(1)}ms rss=${Math.round(Ie/1048576)}MiB`);for(let[a,o]of Object.entries(n).sort((c,u)=>u[1]-c[1]))Q(`[metrics] ${a}=${o.toFixed(1)}ms`);return i}var Ae,or,Ue,Ge,xt,cr,fn,Ie,gt;var se=ne(()=>{Ce();Ae=!!process.env.FAST_CACHE_METRICS_FILE||process.env.FAST_CACHE_METRICS==="1"||process.env.RUNNER_DEBUG==="1",or=[],Ue={},Ge={},xt=new Map,cr=performance.now(),fn=process.cpuUsage(),Ie=Lt()});var bn="1.0",vn=10737418240,En="github.actions.results.api.v1.CacheService",je="@actions/cache-6.2.0",Sn=2,_n=5e3,Cn="cache read denied:",An="cache write denied:";var ge=()=>{};var oe,ce,Oe,lr,yt,j,B;var ye=ne(()=>{oe=class oe extends Error{name="ValidationError"};ce=class ce extends Error{name="ReserveCacheError"};Oe=class Oe extends ce{name="CacheWriteDeniedError"};lr=class lr extends Error{name="CacheReadDeniedError"};yt=class yt extends Error{name="FinalizeCacheError"};j=class j extends Error{name="HttpError";statusCode;constructor(e,t){super(e),this.statusCode=t}};B=class B extends Error{name="ArchiveError"}});import{constants as ur,createGunzip as Cs,createGzip as As,createZstdCompress as xn,createZstdDecompress as xs,zstdCompressSync as Ls}from"node:zlib";import{Transform as Ts}from"node:stream";import{spawn as Ms,spawnSync as Os}from"node:child_process";import{availableParallelism as Ln,cpus as Rs}from"node:os";function Mn(e){if(e.length>=4){if(e[0]===40&&e[1]===181&&e[2]===47&&e[3]===253)return"zstd";if(e[0]>=80&&e[0]<=95&&e[1]===42&&e[2]===77&&e[3]===24)return"zstd";if(e[0]===31&&e[1]===139)return"gzip"}return"tar"}function Rt(e,t=!1){switch(e){case"zstd":return xs({chunkSize:524288,readableHighWaterMark:524288,writableHighWaterMark:4194304});case"gzip":return Cs();case"tar":return}}function On(e,t){if(e==="gzip")return As({level:Bs(t)});let r=process.env.FAST_CACHE_ZSTD_WORKERS,n=r!==void 0?Math.max(0,parseInt(r,10)||0):0,i=process.env.FAST_CACHE_ZSTD_JOB_SIZE,s=i!==void 0?Math.max(0,parseInt(i,10)||0):0,a={level:t??3};if(n>0){let o={[ur.ZSTD_c_nbWorkers]:n};if(s>0)o[ur.ZSTD_c_jobSize]=s;a.params=o}try{return xn(a)}catch{return xn({level:t??3})}}function Ns(){if(process.env.FAST_CACHE_ZSTD_PROCESS==="0")return!1;if(typeof Bun<"u"&&typeof Bun.which==="function")return Bun.which("zstd",{PATH:process.env.PATH??""})!==null;try{return Os("zstd",["--version"],{stdio:"ignore",timeout:5e3}).status===0}catch{return!1}}function mr(e){hr=e&&e.enabled?e:null}function fr(){let e=process.env.FAST_CACHE_ZSTD_LEVEL;if(e!==void 0){let t=parseInt(e,10);if(Number.isFinite(t))return Math.max(1,Math.min(22,t))}return hr?.level??3}function Fs(){let e=typeof Ln==="function"?Ln():Rs().length;if(process.platform==="darwin")return"0";return e>=3?String(e-1):"0"}function Tn(e){if(e!=="gzip"&&Ns()){let t=fr(),r=process.env.FAST_CACHE_ZSTD_THREADS??(hr?.threads==="all"?"0":Fs()),n=["-q",`-${t}`,`-T${r}`],i=t<=3?"1048576":"0",s=parseInt(process.env.FAST_CACHE_ZSTD_JOB_SIZE??i,10);if(Number.isSafeInteger(s)&&s>0)n.push(`-B${s}`);return new Rn(n)}return On(e,e==="gzip"?void 0:fr())}function Bs(e){if(e===void 0)return 6;return Math.max(0,Math.min(9,e))}function Xe(e){return new Promise((t,r)=>{let n=!1,i=()=>{e.off("drain",a),e.off("error",o)},s=(c)=>{if(n)return;if(n=!0,i(),c)r(c);else t()},a=()=>s(),o=(c)=>s(c);if(e.once("drain",a),e.once("error",o),!e.writableNeedDrain){s();return}queueMicrotask(()=>{if(!e.writableNeedDrain)s()})})}async function*Nn(e,t,r){if(t==="gzip"){yield*We(e,t,r,Tn);return}let n=e[Symbol.asyncIterator](),i=[],s=0,a=!1,o=!1;try{while(s<Ps){let u=await n.next();if(u.done){a=!0;break}i.push(u.value),s+=u.value.byteLength}if(a){o=!0;let u=Buffer.concat(i);i.length=0;let d=Ls(u,{params:{[ur.ZSTD_c_compressionLevel]:fr()}});if(r?.(u.byteLength),d.byteLength>0)yield d;return}async function*c(){for(let u=0;u<i.length;u++)yield i[u];i.length=0;for(;;){let u=await n.next();if(u.done){o=!0;return}yield u.value}}yield*We(c(),t,r,Tn)}finally{if(!o)await n.return?.().catch(()=>{return})}}async function*We(e,t,r,n=On){let i=n(t),s=8388608,a=[],o=0,c=!1,u,d,f=!1,p=!1,l;i.on("data",(m)=>{if(a.push(m),o+=m.byteLength,o>=8388608)c=!0;d?.()}),i.on("error",(m)=>{l=m,f=!0,c=!1,u?.(),u=void 0,d?.()}),i.on("end",()=>{if(!p&&!l)l=Error("compression stream ended before the input was fully written");f=!0,c=!1,u?.(),u=void 0,d?.()});let w=0,k=0,g=(async()=>{try{let m=e[Symbol.asyncIterator]();while(!0){let y=performance.now(),L=await m.next();if(w+=performance.now()-y,L.done)break;let A=L.value;r?.(A.byteLength);while(c)await new Promise((M)=>{u=M});let F=performance.now();if(!i.write(A))await Xe(i);k+=performance.now()-F}p=!0,i.end(),h("compressSourceWaitMs",w),h("compressWriteMs",k)}catch(m){i.destroy(m)}})();try{while(!0){while(a.length){let m=a.shift();if(o-=m.byteLength,c&&o<=4194304){c=!1;let y=u;u=void 0,y?.()}yield m}if(f)break;await new Promise((m)=>{d=m})}if(await g,l)throw l}finally{if(c=!1,u?.(),u=void 0,!f)i.destroy();await g.catch(()=>{return})}}var Rn,hr=null,Ps=3145728;var Ze=ne(()=>{ge();se();Rn=class Rn extends Ts{child;childClosed=!1;childExitCode=null;childExitSignal=null;constructor(e){super(),this.child=Ms("zstd",e,{stdio:["pipe","pipe","ignore"]}),this.child.stdout.on("data",(t)=>{if(!this.push(t))this.child.stdout.pause()}),this.child.on("error",(t)=>this.destroy(t)),this.child.on("close",(t,r)=>{this.childClosed=!0,this.childExitCode=t,this.childExitSignal=r}),this.child.stdin.on("error",(t)=>this.destroy(t))}_read(){this.child.stdout?.resume()}_transform(e,t,r){if(this.child.stdin.write(e))r();else this.child.stdin.once("drain",()=>r())}_flush(e){this.child.stdin.end();let t=()=>{if(this.childExitCode===0){e();return}e(Error(this.childExitCode!==null?`zstd exited with code ${this.childExitCode}`:`zstd was terminated by signal ${this.childExitSignal}`))};if(this.childClosed)t();else this.child.once("close",t)}_destroy(e,t){try{this.child.kill("SIGTERM")}catch{}t(e)}}});function wt(e,t,r){if(e[t]===0)return"";let n=t,i=t+r;while(n<i&&e[n]!==0)n++;return e.toString("utf8",t,n)}function fe(e,t,r){if(e[t]&128){let a=(e[t]&64)!==0?-1:0;for(let o=t;o<t+r;o++){let c=o===t?e[o]&127:e[o];a=a*256+c}return a}let n=t+r;while(t<n&&(e[t]===0||e[t]===32))t++;while(n>t&&(e[n-1]===0||e[n-1]===32))n--;let i=0;for(let s=t;s<n;s++){let a=e[s]-48;if(a<0||a>7){let o=parseInt(e.toString("ascii",t,n),8);return Number.isNaN(o)?0:o}i=i*8+a}return i}function Fn(e,t=0,r=!0){if(e.length<P)throw new B("Tar header is shorter than 512 bytes");if(r){let c=fe(e,148,8),u=0,d=0;for(let f=0;f<P;f++){let p=f>=148&&f<156?32:e[f];u+=p,d+=p>127?p-256:p}if(c!==u&&c!==d)throw new B(`Tar header checksum mismatch at offset ${t}: expected ${c}, got ${u}`)}let n=wt(e,0,100),i=wt(e,345,155),s=i?`${i}/${n}`:n,a=String.fromCharCode(e[156]||48),o;switch(a){case"0":case"\x00":case"7":o="file";break;case"1":o="hardlink";break;case"2":o="symlink";break;case"3":o="char";break;case"4":o="block";break;case"5":o="dir";break;case"6":o="fifo";break;case"S":o="file";break;case"x":o="pax";break;case"g":o="globalPax";break;case"L":o="longname";break;case"K":o="longlink";break;default:throw new B(`Unsupported tar type flag '${a}' for entry ${s}`)}return{entry:{name:s,mode:fe(e,100,8)&4095,uid:fe(e,108,8),gid:fe(e,116,8),size:fe(e,124,12),mtime:fe(e,136,12),type:o,linkname:wt(e,157,100),uname:wt(e,265,32),gname:wt(e,297,32),devmajor:fe(e,329,8),devminor:fe(e,337,8),sparse:a==="S"},headerOffset:t}}function pr(e){if(e.length<P)return!1;for(let t=0;t<P;t++)if(e[t]!==0)return!1;return!0}function gr(e){let t=new Map,r=0;while(r<e.length){let n=r;while(n<e.length&&e[n]!==32)n++;if(n>=e.length)break;let i=parseInt(e.toString("ascii",r,n),10);if(!Number.isFinite(i)||i<=0||r+i>e.length)throw new B("Malformed PAX extended header");let s=e.toString("utf8",n+1,r+i-1),a=s.indexOf("=");if(a>0)t.set(s.slice(0,a),s.slice(a+1));r+=i}return t}function Bn(e,t){let r=t.get("path");if(r!==void 0)e.name=r;let n=t.get("linkpath");if(n!==void 0)e.linkname=n;let i=t.get("size");if(i!==void 0){let d=Number(i);if(!Number.isFinite(d)||d<0)throw new B(`Invalid PAX size '${i}'`);e.size=d}let s=t.get("mtime");if(s!==void 0){let d=Number(s);if(Number.isFinite(d))e.mtime=d}let a=t.get("uid");if(a!==void 0)e.uid=Number(a)||0;let o=t.get("gid");if(o!==void 0)e.gid=Number(o)||0;let c=t.get("uname");if(c!==void 0)e.uname=c;let u=t.get("gname");if(u!==void 0)e.gname=u;if(t.has("GNU.sparse.size")||t.has("GNU.sparse.map")||t.has("GNU.sparse.major"))e.sparse=!0;return e}function Nt(e,t,r,n){if(n.length===0)return;e.write(n,t,r,"utf8")}function ze(e,t,r,n){let i=8**(r-1)-1,s=n;if(s<0)s=0;else if(s>i)s=i;if(Number.isSafeInteger(s)){let o=s;for(let c=t+r-2;c>=t;c--)e[c]=48+o%8,o=Math.floor(o/8);e[t+r-1]=0;return}let a=s.toString(8).padStart(r-1,"0");e.write(a,t,r-1,"ascii"),e[t+r-1]=0}function Ds(e){let t=0;for(let r=0;r<148;r+=4)t+=e[r]+e[r+1]+e[r+2]+e[r+3];t+=256;for(let r=156;r<P;r+=4)t+=e[r]+e[r+1]+e[r+2]+e[r+3];return t}function Is(e){let t=Ds(e);for(let r=153;r>=148;r--)e[r]=48+t%8,t=Math.floor(t/8);e[154]=0,e[155]=32}function yr(e,t){Nt(t,0,100,e.name),ze(t,100,8,e.mode&4095),ze(t,108,8,e.uid),ze(t,116,8,e.gid),ze(t,124,12,e.size),ze(t,136,12,Math.max(0,Math.floor(e.mtime))),t[156]=Us(e.type),Nt(t,157,100,e.linkname),t.write("ustar",257,6,"ascii"),t[263]=48,t[264]=48,Nt(t,265,32,e.uname),Nt(t,297,32,e.gname),ze(t,329,8,e.devmajor),ze(t,337,8,e.devminor),Is(t)}function Ft(e){let t=Buffer.alloc(P);return yr(e,t),t}function Us(e){switch(e){case"file":return 48;case"hardlink":return 49;case"symlink":return 50;case"char":return 51;case"block":return 52;case"dir":return 53;case"fifo":return 54;case"pax":return 120;case"globalPax":return 103;case"longname":return 76;case"longlink":return 75}}function Qe(e,t){let r=Buffer.byteLength(e)+Buffer.byteLength(t)+3;while(!0){let n=Buffer.byteLength(String(r))+Buffer.byteLength(e)+Buffer.byteLength(t)+3;if(n===r)break;r=n}return Buffer.from(`${r} ${e}=${t}
`,"utf8")}function wr(e){return Buffer.byteLength(e.name)>100||Buffer.byteLength(e.linkname)>100||e.size>8589934591||e.mtime<0||e.mtime>8589934591||e.uid>2097151||e.gid>2097151}function Re(e,t={}){if(!wr(e))return{preamble:[],header:Ft(e)};let r=[];if(Buffer.byteLength(e.name)>100)r.push(Qe("path",e.name));if(e.linkname.length>0&&Buffer.byteLength(e.linkname)>100)r.push(Qe("linkpath",e.linkname));if(e.size>8589934591)r.push(Qe("size",String(e.size)));if(e.mtime<0||e.mtime>8589934591)r.push(Qe("mtime",String(e.mtime)));if(e.uid>2097151)r.push(Qe("uid",String(e.uid)));if(e.gid>2097151)r.push(Qe("gid",String(e.gid)));if(r.length===0)return{preamble:[],header:Ft(e)};let n={...e},i=[];if(r.length>0){let s=Buffer.concat(r),o={name:`PaxHeaders/${(t.paxPrefix??"entry").slice(0,80)}`,mode:420,uid:e.uid,gid:e.gid,size:s.length,mtime:e.mtime,type:"pax",linkname:"",uname:e.uname,gname:e.gname,devmajor:0,devminor:0};i.push(Ft(o),s);let c=s.length%P;if(c)i.push(Buffer.alloc(P-c));if(n.name=e.name.slice(0,100),n.linkname=e.linkname.slice(0,100),n.size>8589934591)n.size=0;if(n.mtime<0)n.mtime=0;if(n.uid>2097151)n.uid=0;if(n.gid>2097151)n.gid=0}return{preamble:i,header:Ft(n)}}var P=512,Ne;var et=ne(()=>{ye();Ne=Buffer.alloc(P*2)});import{closeSync as oi,constants as ai,createReadStream as Oa,openSync as ci,readFileSync as Ra}from"node:fs";import{open as Na}from"node:fs/promises";import*as it from"node:path";class Rr{depth;items=[];getters=[];putters=[];closed=!1;error;constructor(e){this.depth=e}async push(e){if(this.closed)throw this.error??Error("queue closed");if(this.getters.length>0){this.getters.shift()(e);return}if(this.items.length<this.depth){this.items.push(e);return}await new Promise((t,r)=>{this.putters.push({item:e,resolve:t,reject:r})})}shift(){if(this.items.length>0){let e=this.items.shift(),t=this.putters.shift();if(t)this.items.push(t.item),t.resolve();return Promise.resolve(e)}if(this.closed)return this.error?Promise.reject(this.error):Promise.resolve(void 0);return new Promise((e)=>this.getters.push(e))}close(e){if(this.closed)return;this.closed=!0,this.error=e;for(let t of this.getters.splice(0))t(void 0);for(let t of this.putters.splice(0))t.reject(e??Error("queue closed"))}}function ve(e,t){if(it.sep==="/"&&e.startsWith(t)&&e[t.length]==="/")return e.slice(t.length+1);let r=it.relative(t,e),n=r===""?".":r;if(n.startsWith(`..${it.sep}`)||n==="..")n=e;return n.split(it.sep).join("/")}function de(e){return Math.floor(e.mtimeMs/1e3)}function ui(e){return(e&Nr)===Fa}function Ut(e){return(e&Nr)===Ba}function fi(e){return(e&Nr)===Pa}function st(e,t){let r=-e,n=Da[r]??"EWALK",i=Error(`Cannot access ${t}: ${n} (errno ${r})`);return i.code=n,i.errno=r,i.path=t,i}function Fr(e){let t=ci(e,bt);try{return Ra(t)}finally{oi(t)}}async function hi(e){let t=await Na(e,bt);try{return new Uint8Array(await t.readFile())}finally{await t.close()}}function Wt(e){let t=ci(e,bt);try{return Oa(e,{fd:t,autoClose:!0,highWaterMark:262144})}catch(r){throw oi(t),r}}async function*zt(e,t=262144){let r=Buffer.allocUnsafe(t),n=0;for await(let i of e){if(n===0&&i.byteLength>=t){yield i;continue}let s=0;while(s<i.byteLength){let a=Math.min(i.byteLength-s,t-n);if(r.set(i.subarray(s,s+a),n),n+=a,s+=a,n===t)yield r,r=Buffer.allocUnsafe(t),n=0}}if(n>0)yield r.subarray(0,n)}function Ht(){let e=process.env.FAST_CACHE_SYNC_READ;return e===void 0||e==="auto"?process.platform==="linux":e==="1"}var di=1048576,li=64,Nr=61440,Fa=16384,Ba=32768,Pa=40960,Da,bt;var He=ne(()=>{Da=process.platform==="darwin"?{2:"ENOENT",12:"ENOMEM",13:"EACCES",20:"ENOTDIR",22:"EINVAL",24:"EMFILE",55:"ENOBUFS",62:"ELOOP",63:"ENAMETOOLONG"}:{2:"ENOENT",12:"ENOMEM",13:"EACCES",20:"ENOTDIR",22:"EINVAL",24:"EMFILE",36:"ENAMETOOLONG",40:"ELOOP",105:"ENOBUFS"};bt=ai.O_RDONLY|(ai.O_NOFOLLOW??0)});var pi=`// Native directory walker for the save path.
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
`;var mi=()=>{};import{mkdtempSync as Ua,opendirSync as Wa,rmSync as za,writeFileSync as Ha}from"node:fs";import{createRequire as $a}from"node:module";import{tmpdir as Ka}from"node:os";import{join as Br}from"node:path";function Ya(){if(typeof Bun>"u")return!1;if(process.env.FAST_CACHE_NATIVE_WALK==="0")return!1;if(process.platform==="linux"&&(process.arch==="x64"||process.arch==="arm64"))return!0;return process.env.FAST_CACHE_NATIVE_WALK==="1"}function Ga(e){if(process.env.FAST_CACHE_NATIVE_WALK==="1")return!0;let t=0,r=[...e];while(r.length>0){let n=r.pop(),i;try{i=Wa(n)}catch{continue}try{for(;;){let s=i.readSync();if(!s)break;if(t++,t>yi)return!0;if(s.isDirectory())r.push(Br(n,s.name))}}catch{}finally{try{i.closeSync()}catch{}}}return t>yi}function ki(e){if(!Ya())return;if(e&&e.length>0&&!Ga(e))return;if(vt!==void 0)return vt??void 0;let t;try{let{cc:r}=Va("bun:ffi");t=Ua(Br(Ka(),"fast-cache-"));let n=Br(t,"walk.c");Ha(n,pi,{flag:"wx"});let i=r({source:n,symbols:Ja});return vt=qa(i),vt}catch{vt=null;return}finally{if(t)za(t,{recursive:!0,force:!0})}}function qa(e){return{symbols:{walkOpen:(t,r,n,i)=>{let s=e.symbols.walkOpen(Buffer.from(`${t}\x00`),(r?1:0)|(n?2:0)|(i?4:0));return s},walkWorkspace:(t,r)=>e.symbols.walkWorkspace(t,Buffer.from(`${r}\x00`)),walkNext:e.symbols.walkNext,walkClose:e.symbols.walkClose,walkCounter:(t,r)=>Number(e.symbols.walkCounter(t,r))}}}function Pr(e,t){let r=[],n=new DataView(e.buffer,e.byteOffset,t),i=0;while(i+gi<=t){let s=n.getUint8(i),a=n.getUint8(i+2),o=n.getUint32(i+4,!0),c=n.getUint32(i+8,!0),u=n.getUint32(i+12,!0),d=n.getUint32(i+16,!0),f=n.getUint32(i+20,!0),p=n.getUint32(i+24,!0),l=n.getUint32(i+32,!0)*4294967296+n.getUint32(i+28,!0),w=n.getUint32(i+40,!0)*4294967296+n.getUint32(i+36,!0),k=n.getUint32(i+48,!0)*4294967296+n.getUint32(i+44,!0),g=n.getInt32(i+56,!0)*4294967296+n.getUint32(i+52,!0),m=i+gi,y=m+o+1,L=y+p+1;if(L>t)throw Error("Truncated native walk record");let A=e.toString("utf8",m,m+o),F=p?e.toString("utf8",y,y+p):"";r.push({path:A,kind:ja(s),mode:c,uid:u,gid:d,nlink:f,size:l,ino:w,dev:k,mtime:g,linkname:F,reason:a,errno:s===255?c:0}),i=L}return r}function ja(e){switch(e){case 0:return"dir";case 1:return"file";case 2:return"symlink";case 3:return"other";case 255:return"error";default:throw Error(`Unknown native walk record kind ${e}`)}}var Va,gi=64,wi,vt,yi=2048,Ja;var bi=ne(()=>{mi();Va=$a(import.meta.url),wi={getdentsNs:0,statNs:1,sortNs:2,pathNs:3,openNs:4,readlinkNs:5,getdentsCalls:6,statCalls:7,openCalls:8,closeCalls:9,readlinkCalls:10,records:11,readNs:12,readWaitNs:13,readCalls:14,readBytes:15,encodeNs:16,summaryEntries:17,summaryFiles:18,summaryDirs:19,summarySymlinks:20,summaryHardlinks:21,summaryBytes:22,fstatNs:23,fstatCalls:24,pax:25,paxBytes:26};Ja={walkOpen:{args:["ptr","i32"],returns:"i32"},walkWorkspace:{args:["i32","ptr"],returns:"void"},walkNext:{args:["i32","ptr","i32"],returns:"i32"},walkClose:{args:["i32"],returns:"void"},walkCounter:{args:["i32","i32"],returns:"u64"}}});import{closeSync as Xa,lstatSync as vi,openSync as Za,readdirSync as Qa,readlinkSync as eo,readSync as to}from"node:fs";import*as Fe from"node:path";async function*Be(e){let{workspace:t,roots:r,signal:n}=e,i=new Set,s=new Set,a=new Map,o={entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0},c=Math.max(0,parseInt(process.env.FAST_CACHE_GC_EVERY??"0",10)),u=0,d=ie(),f=0,p=0,l=Math.max(0,parseInt(process.env.FAST_CACHE_SAVE_GC??"0",10))*1024*1024,w=0;function k(R){if(l<=0)return;if(w+=R,w>=l)w=0,globalThis.Bun?.gc?.(!0)}let g=262144,m=Buffer.alloc(g),y=0;function L(){let R=m.subarray(0,y);return k(R.length),m=Buffer.alloc(g),y=0,R}function*A(R){let S=Re(R,{paxPrefix:Fe.basename(R.name)||"entry"});for(let E of[...S.preamble,S.header]){if(y&&y+E.length>g)yield L();if(E.length>g)yield E;else m.set(E,y),y+=E.length}}let F;function*M(R){if(!e.reemitParentDirs)return;let S=Fe.dirname(R);if(S===F)return;F=S;let E;try{E=vi(S)}catch{return}if(!E.isDirectory())return;let N=ve(S,t),b={name:N.endsWith("/")?N:`${N}/`,mode:E.mode&4095,uid:E.uid,gid:E.gid,size:0,mtime:de(E),type:"dir",linkname:"",uname:"",gname:"",devmajor:0,devminor:0};o.entries++,o.directories++,e.onEntry?.(b),yield*A(b)}async function*T(R,S){let E=Wt(R),N=E[Symbol.asyncIterator](),b=S;for(;;){let _=d?performance.now():0,v=await N.next();if(d)p+=performance.now()-_;if(v.done)break;let C=v.value;n?.throwIfAborted();let x=Math.min(C.length,b);if(x>0)b-=x,yield x===C.length?C:C.subarray(0,x);if(b<=0)break}if(E.destroy?.(),await E.cancel?.().catch(()=>{return}),b>0){let _=Buffer.alloc(Math.min(b,1048576));while(b>0){let v=Math.min(b,_.length);b-=v,yield _.subarray(0,v)}}}let V=r.length>1&&!e.disjointRoots,W=[],K,U=0;function J(R,S){if(W.length=0,K=void 0,U=0,e.linkedFilesOnly&&!Ut(S.mode))throw Error(`Hardlinked file changed type during save: ${R}`);if(e.deferLinkedPath&&S.nlink>1&&Ut(S.mode))return e.deferLinkedPath(R),!1;let E=ve(R,t);if(V){if(i.has(E))return!1;i.add(E)}if(ui(S.mode)){let v={name:E.endsWith("/")?E:`${E}/`,mode:S.mode&4095,uid:S.uid,gid:S.gid,size:0,mtime:S.mtime,type:"dir",linkname:"",uname:"",gname:"",devmajor:0,devminor:0};o.entries++,o.directories++,e.onEntry?.(v);for(let C of A(v))W.push(C);return!0}if(fi(S.mode)){let v={name:E,mode:511,uid:S.uid,gid:S.gid,size:0,mtime:S.mtime,type:"symlink",linkname:S.linkname??eo(R),uname:"",gname:"",devmajor:0,devminor:0};o.entries++,o.symlinks++,e.onEntry?.(v);for(let C of A(v))W.push(C);return!1}if(!Ut(S.mode))return!1;if(S.nlink>1){let v=`${S.dev}:${S.ino}`,C=a.get(v);if(C!==void 0&&C!==E){let x={name:E,mode:S.mode&4095,uid:S.uid,gid:S.gid,size:0,mtime:S.mtime,type:"hardlink",linkname:C,uname:"",gname:"",devmajor:0,devminor:0};for(let z of M(R))W.push(z);o.entries++,o.hardlinks++,e.onEntry?.(x);for(let z of A(x))W.push(z);return!1}a.set(v,E)}let N=S.size,b={name:E,mode:S.mode&4095,uid:S.uid,gid:S.gid,size:N,mtime:S.mtime,type:"file",linkname:"",uname:"",gname:"",devmajor:0,devminor:0};for(let v of M(R))W.push(v);o.entries++,o.files++,e.onEntry?.(b),e.onFileBytes?.(N),o.uncompressedBytes+=N;let _=Math.ceil(N/P)*P;if(!wr(b)){if(y+P>g)W.push(L());yr(b,m.subarray(y,y+P)),y+=P}else for(let v of A(b))W.push(v);if(_<=g){if(y+_>g)W.push(L());if(N){let v=d?performance.now():0,C=Za(R,bt);try{let x=0;while(x<N){let z=to(C,m,y+x,N-x,null);if(!z)break;x+=z}}finally{Xa(C)}if(d)f+=performance.now()-v}y+=_}else{if(y)W.push(L());K=T(R,N),U=_-N}if(c>0&&++u%c===0){let v=globalThis.Bun;if(typeof v?.gc==="function")v.gc(!0)}return!1}let Y=performance.now(),O=ki(r);h("nativeWalk",O!==void 0);let H=0,X=0,D={},le=Object.entries(wi);if(O&&ro(e)){h("nativeWalkEncode",!0);let R=()=>Buffer.allocUnsafe(1048576),S={},E={},N={};for(let v of[...r].sort()){if(n?.throwIfAborted(),V){if(s.has(v))continue;s.add(v)}let C=O.symbols.walkOpen(v,d,!0,e.deferLinkedPath!==void 0);if(C<0){if(C===-2||C===-20)continue;throw st(C,v)}O.symbols.walkWorkspace(C,t);try{for(;;){let x=R(),z=O.symbols.walkNext(C,x,x.length);if(z===0)break;if(z<0)throw st(z,v);k(z);let q=0;while(q+8<=z){let Ee=x[q],we=x.readUInt32LE(q+4),Se=q+8;if(Se+we>z)throw Error("Truncated native encode segment");if(Ee===0){if(we)yield x.subarray(Se,Se+we)}else for(let ke of Pr(x.subarray(Se,Se+we),we)){let _e=ke.reason,De=d?performance.now():0;J(ke.path,ke);for(let sr of W)yield sr;if(K){for await(let sr of K)yield sr;if(U)yield Buffer.alloc(U)}if(y)yield L();if(S[_e]=(S[_e]??0)+1,E[_e]=(E[_e]??0)+ke.size,d)N[_e]=(N[_e]??0)+performance.now()-De}q=Se+we}}}finally{for(let[x,z]of le){let q=O.symbols.walkCounter(C,z);D[x]=(D[x]??0)+q}O.symbols.walkClose(C)}}let b=D.summaryBytes??0;if(b)e.onFileBytes?.(b);o.entries+=D.summaryEntries??0,o.files+=D.summaryFiles??0,o.directories+=D.summaryDirs??0,o.symlinks+=D.summarySymlinks??0,o.hardlinks+=D.summaryHardlinks??0,o.uncompressedBytes+=b;let _=["none","error","type","hardlink","meta","fd"];for(let[v,C]of Object.entries(S)){let x=_[Number(v)]??`reason${v}`;h(`fallback.${x}.count`,C),h(`fallback.${x}.bytes`,E[Number(v)]??0),h(`fallback.${x}.ms`,N[Number(v)]??0)}}else if(O){let R=Buffer.allocUnsafe(262144);for(let S of[...r].sort()){if(n?.throwIfAborted(),V){if(s.has(S))continue;s.add(S)}let E=O.symbols.walkOpen(S,d);if(E<0){if(E===-2||E===-20)continue;throw st(E,S)}try{for(;;){let N=d?performance.now():0,b=O.symbols.walkNext(E,R,R.length);if(d)H+=performance.now()-N;if(b===0)break;if(b<0)throw st(b,S);let _=d?performance.now():0,v=Pr(R,b);if(d)X+=performance.now()-_;for(let C of v){if(n?.throwIfAborted(),C.kind==="error")throw st(-C.errno,C.path);J(C.path,C);for(let x of W)yield x;if(K){if(yield*K,U)yield Buffer.alloc(U)}}}}finally{if(d)for(let[N,b]of le)D[N]=(D[N]??0)+O.symbols.walkCounter(E,b);O.symbols.walkClose(E)}}}else{let R=[...r].sort().reverse();while(R.length>0){n?.throwIfAborted();let S=R.pop();if(V){if(s.has(S))continue;s.add(S)}let E;try{E=vi(S)}catch(_){let v=_.code;if(v==="ENOENT"||v==="ENOTDIR")continue;throw _}let N=J(S,{mode:E.mode,size:E.size,uid:E.uid,gid:E.gid,mtime:de(E),nlink:E.nlink,ino:E.ino,dev:E.dev});for(let _ of W)yield _;if(K){if(yield*K,U)yield Buffer.alloc(U)}if(!N)continue;let b;try{b=Qa(S)}catch(_){let v=_.code;if(v==="ENOENT"||v==="ENOTDIR"||v==="EACCES")continue;throw _}b.sort();for(let _=b.length-1;_>=0;_--)R.push(Fe.sep==="/"&&S!=="/"?`${S}/${b[_]}`:Fe.join(S,b[_]))}}if(d){h("nativeWalkFfiMs",H),h("nativeWalkDecodeMs",X),h("saveReadMs",f),h("saveLargeReadMs",p);for(let[R,S]of Object.entries(D))h(`nativeWalk.${R}`,S)}if(y)yield m.subarray(0,y);if(e.emitEnd!==!1)yield Ne;if(ie())h("iterativeWalkMs",performance.now()-Y);e.onStats?.(o)}function ro(e){return process.env.FAST_CACHE_NATIVE_ENCODE!=="0"&&!e.onEntry&&!e.linkedFilesOnly&&(!e.deferLinkedPath||e.disjointRoots===!0)&&!e.reemitParentDirs&&(e.roots.length===1||e.disjointRoots===!0)}var Et=ne(()=>{se();bi();et();He()});import{lstatSync as no,readdirSync as io,readlinkSync as so}from"node:fs";import*as at from"node:path";async function*ao(e){let{workspace:t,roots:r,signal:n}=e,i=new Rr(Math.max(1,parseInt(process.env.FAST_CACHE_PREFETCH??String(li),10))),s={entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0},a=Math.max(0,parseInt(process.env.FAST_CACHE_GC_EVERY??"0",10)),o=Ht(),c=ie();if(o){yield*Be(e);return}let u=0,d=performance.now(),f=0,p=(async()=>{let m=new Set,y=new Set,L=new Map,A=async(F)=>{n?.throwIfAborted();let M=at.resolve(F);if(y.has(M))return;y.add(M);let T;try{T=no(M)}catch(U){let J=U.code;if(J==="ENOENT"||J==="ENOTDIR")return;throw U}if(e.linkedFilesOnly&&!T.isFile())throw Error(`Hardlinked file changed type during save: ${M}`);if(e.deferLinkedPath&&T.nlink>1&&T.isFile()){e.deferLinkedPath(M);return}let V=ve(M,t);if(m.has(V))return;if(m.add(V),T.isDirectory()){let J={name:V.endsWith("/")?V:`${V}/`,mode:T.mode&4095,uid:T.uid,gid:T.gid,size:0,mtime:de(T),type:"dir",linkname:"",uname:"",gname:"",devmajor:0,devminor:0};s.entries++,s.directories++,e.onEntry?.(J),await i.push(J);let Y;try{Y=io(M)}catch(O){let H=O.code;if(H==="ENOENT"||H==="ENOTDIR"||H==="EACCES")return;throw O}Y.sort();for(let O of Y)await A(at.join(M,O));return}if(T.isSymbolicLink()){let U=so(M),J={name:V,mode:511,uid:T.uid,gid:T.gid,size:0,mtime:de(T),type:"symlink",linkname:U,uname:"",gname:"",devmajor:0,devminor:0};s.entries++,s.symlinks++,e.onEntry?.(J),await i.push(J);return}if(!T.isFile())return;if(T.nlink>1){let U=`${T.dev}:${T.ino}`,J=L.get(U);if(J!==void 0){let Y={name:V,mode:T.mode&4095,uid:T.uid,gid:T.gid,size:0,mtime:de(T),type:"hardlink",linkname:J,uname:"",gname:"",devmajor:0,devminor:0};s.entries++,s.hardlinks++,e.onEntry?.(Y),await i.push(Y);return}L.set(U,V)}let W=T.size,K={name:V,mode:T.mode&4095,uid:T.uid,gid:T.gid,size:W,mtime:de(T),type:"file",linkname:"",uname:"",gname:"",devmajor:0,devminor:0,absolute:M};if(W<=di)if(o)if(c){let U=performance.now();K.data=Fr(M),f+=performance.now()-U}else K.data=Fr(M);else K.prefetch=hi(M),K.prefetch.catch(()=>{return});s.entries++,s.files++,e.onEntry?.(K),await i.push(K)};try{let F=[...r].sort();for(let M of F)await A(M);i.close(),h("producerMs",performance.now()-d),h("producerReadMs",f)}catch(F){throw i.close(F),F}})();function*l(m){let y=Re(m,{paxPrefix:at.basename(m.name)||"entry"});for(let L of y.preamble)yield L;yield y.header}let w=async function*(m,y){if(y===0)return;let L=Wt(m),A=y;for await(let F of L){n?.throwIfAborted();let M=F,T=Math.min(M.length,A);if(T>0)A-=T,yield T===M.length?M:M.subarray(0,T);if(A<=0)break}if(L.destroy?.(),await L.cancel?.().catch(()=>{return}),A>0){let F=Buffer.alloc(Math.min(A,1048576));while(A>0){let M=Math.min(A,F.length);A-=M,yield F.subarray(0,M)}}},k=0,g=performance.now();try{while(!0){let m=await i.shift();if(!m)break;n?.throwIfAborted();for(let A of l(m))yield A;if(m.type!=="file")continue;e.onFileBytes?.(m.size),s.uncompressedBytes+=m.size;let y=0;if(m.data){let A=m.data,F=Math.min(A.byteLength,m.size);if(F>0)y=F,yield F===A.byteLength?A:A.subarray(0,F)}else if(m.prefetch){let A=c?performance.now():0,F=await m.prefetch;if(c)k+=performance.now()-A;let M=Math.min(F.byteLength,m.size);if(M>0)y=M,yield M===F.byteLength?F:F.subarray(0,M)}else if(m.absolute)for await(let A of w(m.absolute,m.size))y+=A.byteLength,yield A;if(y<m.size){let A=m.size-y,F=Buffer.alloc(Math.min(A,1048576));while(A>0){let M=Math.min(A,F.length);A-=M,yield F.subarray(0,M)}}let L=m.size%P;if(L!==0)yield Buffer.alloc(P-L);if(a>0&&++u%a===0){let A=globalThis.Bun;if(typeof A?.gc==="function")A.gc(!0)}}if(e.emitEnd!==!1)yield Ne;h("consumerMs",performance.now()-g),h("consumerReadMs",k),e.onStats?.(s)}finally{i.close(),await p.catch(()=>{return})}}async function*Dr(e){yield*zt(ao(e))}var Ir=ne(()=>{se();et();Et();He()});import{opendirSync as oo}from"node:fs";import*as Ei from"node:path";function co(e,t){let r=0,n=[...e];while(n.length>0){let i=n.pop(),s;try{s=oo(i)}catch{continue}try{for(;;){let a=s.readSync();if(!a)break;if(r++,r>t)return!1;if(a.isDirectory())n.push(Ei.join(i,a.name))}}catch{}finally{try{s.closeSync()}catch{}}}return!0}function $e(e){if(e.linkedFilesOnly||e.reemitParentDirs)return Be(e);if(!Ht()&&process.platform==="darwin"&&(process.env.FAST_CACHE_SYNC_READ===void 0||process.env.FAST_CACHE_SYNC_READ==="auto")&&co(e.roots,1024))return Be(e);return Dr(e)}var $t=ne(()=>{He();Et();Ir()});import{createReadStream as lo,lstatSync as uo,mkdtempSync as fo,readFileSync as ho,readdirSync as mo,rmSync as Si}from"node:fs";import{lstat as po,readdir as go}from"node:fs/promises";import{spawn as yo}from"node:child_process";import{cpus as wo,tmpdir as ko}from"node:os";import*as Pe from"node:path";function Kt(e,t,r){return Be({workspace:e.workspace,roots:t,signal:e.signal,disjointRoots:!0,linkedFilesOnly:!0,reemitParentDirs:!0,emitEnd:!1,onEntry:e.onEntry,onStats:(n)=>St(r,n)})}function bo(){return{entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0}}function Vt(e){try{let t=JSON.parse(ho(e,"utf8"));if(!Array.isArray(t.linkedPaths)||!t.stats)throw Error("Invalid fragment sidecar");return t}catch(t){throw Error(`Cannot read fragment metadata: ${e}`,{cause:t})}}function St(e,t){e.entries+=t.entries,e.files+=t.files,e.directories+=t.directories,e.symlinks+=t.symlinks,e.hardlinks+=t.hardlinks,e.uncompressedBytes+=t.uncompressedBytes}async function So(e){let t=Array(e.length).fill(0),r=0,n=async()=>{while(r<e.length){let i=r++;t[i]=await _o(e[i])}};return await Promise.all(Array.from({length:Math.min(Eo,e.length)},n)),t}async function _o(e){let t=0,r=[e];while(r.length>0){let n=r.splice(Math.max(0,r.length-vo)),i=await Promise.all(n.map(async(s)=>{try{let a=await po(s);if(a.isDirectory())try{return{current:s,children:await go(s)}}catch{return}if(a.isFile())t+=a.size}catch{}return}));for(let s of i){if(!s)continue;for(let a of s.children)r.push(Pe.join(s.current,a))}}return t}function Co(e,t,r,n){let i=[],s=0;for(let a=0;a<r;a++){let o=r-a;if(o===1){i.push(e.slice(s));break}let c=0;for(let w=s;w<e.length;w++)c+=t[w]??0;let u=c/o,d=a===0&&n>0?u*Math.min(1,n):u,f=[],p=0,l=e.length-(o-1);while(s<l)if(f.push(e[s]),p+=t[s]??0,s++,p>=d)break;i.push(f)}return i}async function ot(e){let t=e.roots[0];if(process.env.FAST_CACHE_FRAGMENT_READY!=="1")return null;if(process.env.FAST_CACHE_PARALLEL_SAVE==="0")return null;if(!t||process.platform!=="linux"&&process.platform!=="darwin"||e.roots.length!==1)return null;let r;try{r=uo(t)}catch{return null}if(!r.isDirectory())return null;let n=mo(t).sort(),i=Math.max(2,parseInt(process.env.FAST_CACHE_PARALLEL_MIN_CHILDREN??"64",10));if(n.length<i)return null;let s=parseInt(process.env.FAST_CACHE_PARALLEL_WORKERS??"0",10),a=Math.min(s>0?s:Math.min(4,Math.max(1,wo().length-1)),n.length);if(a<2)return null;let o=n.map((p)=>Pe.join(t,p)),c=Math.max(0,parseFloat(process.env.FAST_CACHE_FIRST_FRAME_FRACTION??"0.5")||0),u=process.env.FAST_CACHE_PARALLEL_BALANCE!=="0",d,f=[];if(u){let p=performance.now(),l=await So(o);h("parallelEstimateMs",Math.round((performance.now()-p)*10)/10),d=Co(o,l,a,c);let w=new Map;o.forEach((k,g)=>w.set(k,l[g])),f=d.map((k)=>k.reduce((g,m)=>g+(w.get(m)??0),0))}else{let p=Math.ceil(n.length/a);d=[];for(let l=0;l<n.length;l+=p)d.push(o.slice(l,l+p))}return{root:t,rootStat:r,children:n,groups:d,estimatedBytes:f}}async function*Ur(e,t){let r=t===void 0?await ot(e):t;if(!r){yield*$e(e);return}let{root:n,rootStat:i,groups:s}=r,a=fo(Pe.join(ko(),"fast-cache-frag-")),o=process.env.FAST_CACHE_FRAGMENT_SCRIPT||"",c=o?[o,"--write-fragment"]:["--write-fragment"],u=s.map((d,f)=>{let p=Pe.join(a,`${f}.tar`),l=Pe.join(a,`${f}.hardlinks.json`),w=yo(process.execPath,[...c,p,e.workspace,...d],{env:{...process.env,FAST_CACHE_DEFERRED_HARDLINKS:l},stdio:["ignore","ignore","pipe"]}),k=[];w.stderr?.on("data",(m)=>k.push(m));let g=new Promise((m,y)=>{w.on("error",y),w.on("exit",(L)=>m(L??1))});return{child:w,output:p,sidecar:l,exited:g,stderr:k}});try{let d=ve(n,e.workspace),f={name:d.endsWith("/")?d:`${d}/`,mode:i.mode&4095,uid:i.uid,gid:i.gid,size:0,mtime:de(i),type:"dir",linkname:"",uname:"",gname:"",devmajor:0,devminor:0},p=Re(f,{paxPrefix:Pe.basename(f.name)||"entry"});for(let k of p.preamble)yield k;yield p.header;for(let k of u){let g=await k.exited;if(g!==0)throw Error(`Save fragment failed (${g}): ${Buffer.concat(k.stderr).toString("utf8").slice(-2e3)}`);let m=lo(k.output);for await(let y of m)yield y;Si(k.output,{force:!0})}let l=[],w=bo();for(let k of u){let g=Vt(k.sidecar);St(w,g.stats);for(let m of g.linkedPaths)l.push(m)}if(l.length)yield*Kt(e,l,w);if(w.entries++,w.directories+=1,e.emitEnd!==!1)yield Ne;h("parallelFragments",s.length),h("deferredHardlinks",w.hardlinks),e.onStats?.(w)}finally{for(let d of u)if(d.child.exitCode===null)d.child.kill("SIGKILL");Si(a,{recursive:!0,force:!0})}}var vo=64,Eo=8;var Wr=ne(()=>{se();et();Et();$t();He()});function _i(e,t){if((process.platform==="linux"||process.platform==="darwin")&&e.roots.length===1&&process.env.FAST_CACHE_PARALLEL_SAVE!=="0")return zt(Ur(e,t));return $e(e)}var Yt=ne(()=>{He();Wr();$t();He();Et();Ir();$t();Wr()});import{createWriteStream as Yc,writeFileSync as Gc}from"node:fs";async function ks(e,t,r){let n=performance.now(),i=process.cpuUsage(),s=Yc(e,{highWaterMark:1048576}),a=process.env.FAST_CACHE_DEFERRED_HARDLINKS,o=[],c,u={workspace:t,roots:r,disjointRoots:!0,deferLinkedPath:a?(l)=>o.push(l):void 0,emitEnd:!1,onStats:(l)=>{c=l}},d=process.env.FAST_CACHE_FRAGMENT_COMPRESSION,f=$e(u),p=d==="zstd"||d==="gzip"?We(f,d==="gzip"?"gzip":"zstd-without-long"):f;try{for await(let l of p)if(!s.write(l))await new Promise((w,k)=>{s.once("drain",w),s.once("error",k)})}finally{await new Promise((l,w)=>s.end((k)=>k?w(k):l()))}if(a){let l=process.cpuUsage(i);Gc(a,JSON.stringify({linkedPaths:o,cpuUserMs:l.user/1e3,cpuSystemMs:l.system/1e3,wallMs:performance.now()-n,stats:c??{entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0}}))}}var bs=ne(()=>{Yt();Ze();ge()});Ce();se();Ce();se();function _s(){let e=process.env.GITHUB_SERVER_URL;if(!e)return!1;let t=new URL(e).hostname.toLowerCase();return t!=="github.com"&&![".ghe.com",".localhost"].some((r)=>t.endsWith(r))}function Je(){if(_s())return"v1";return process.env.ACTIONS_CACHE_SERVICE_V2?"v2":"v1"}function Tt(){if(Je()==="v2")return process.env.ACTIONS_RESULTS_URL||"";return process.env.ACTIONS_CACHE_URL||process.env.ACTIONS_RESULTS_URL||""}function Mt(e=process.env,t=process.platform){return t==="linux"&&e.GITHUB_ACTIONS==="true"&&e.RUNNER_ENVIRONMENT==="github-hosted"}function pn(e=process.env,t=process.platform){return t==="darwin"&&e.GITHUB_ACTIONS==="true"&&e.RUNNER_ENVIRONMENT==="github-hosted"}function gn(e=process.env,t=process.platform){return t==="win32"&&e.GITHUB_ACTIONS==="true"&&e.RUNNER_ENVIRONMENT==="github-hosted"}function dr(){if(Je()==="v2")return!!process.env.ACTIONS_RESULTS_URL;return!!process.env.ACTIONS_CACHE_URL}var yn=["none","read","write","write-only"];function qe(){return(process.env.ACTIONS_CACHE_MODE||"").trim().toLowerCase()}function wn(e=qe()){if(!yn.includes(e))return!0;return e==="read"||e==="write"}function kn(e=qe()){if(!yn.includes(e))return!0;return e==="write"||e==="write-only"}function Me(){let e=process.env.ACTIONS_RUNTIME_TOKEN;if(!e)throw Error("Unable to get the ACTIONS_RUNTIME_TOKEN env variable");return e}Ce();ge();ye();se();Ze();import*as Qt from"node:path";ye();se();et();import{spawnSync as ta}from"node:child_process";import{chmodSync as ra,closeSync as Kn,constants as xe,fchmodSync as Vn,futimesSync as Yn,lstatSync as Er,mkdirSync as na,openSync as Pt,realpathSync as Gn,unlinkSync as ia,utimesSync as sa,writeSync as Jn,writevSync as aa}from"node:fs";import{link as oa,lstat as tt,lutimes as ca,mkdir as da,open as Sr,realpath as _r,symlink as la,unlink as kt}from"node:fs/promises";import{availableParallelism as ua,cpus as fa}from"node:os";import*as I from"node:path";import{mkdtempSync as Hs,rmSync as $s,writeFileSync as Ks}from"node:fs";import{createRequire as Vs}from"node:module";import{tmpdir as Ys}from"node:os";import{join as Dn}from"node:path";import{Worker as Gs}from"node:worker_threads";var kr=`// Linux x86-64 ABI. Compiled in memory by Bun's bundled TCC; no system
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
`;var Js=Vs(import.meta.url),qs=`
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
`,In=16,Un=16,js=1,Xs=2,br=2147483647;function Bt(e,t){if(!Number.isSafeInteger(e)||e<0||e>br-(t-1))throw Error("write batch too large");return e+t-1&~(t-1)}function Wn(e){return Number.isInteger(e)&&e>=0&&e<=4294967295}function zn(){if(process.platform!=="linux"||process.arch!=="x64"||typeof Bun>"u")return;let e;try{let{cc:t}=Js("bun:ffi");e=Hs(Dn(Ys(),"fast-cache-"));let r=Dn(e,"write.c");return Ks(r,kr,{flag:"wx"}),t({source:r,symbols:{writeBatch:{args:["ptr","i32"],returns:"i32"}}})}catch{return}finally{if(e)$s(e,{recursive:!0,force:!0})}}function Hn(e,t){let r=$n(t),n=Buffer.from(r),i=new DataView(r),s;try{s=e.symbols.writeBatch(n,r.byteLength)}catch{s=void 0}return{buffer:n,dataOffset:i.getUint32(4,!0),results:new Int32Array(r,i.getUint32(8,!0),t.length),status:s}}function $n(e){let t=e.length,r=0,n=0,i=0;for(let g of e){if(g.path.includes("\x00"))throw Error("write path contains NUL");if(!Number.isSafeInteger(g.size)||g.size<0||g.size>br)throw Error("invalid write job size");if(!Number.isInteger(g.mode)||g.mode<0||g.mode>65535)throw Error("invalid write job mode");let m=0;for(let y of g.chunks)if(m+=y.length,!Number.isSafeInteger(m)||m>g.size)throw Error("write job chunk size mismatch");if(m!==g.size)throw Error("write job chunk size mismatch");if(r+=Buffer.byteLength(g.path)+1,n+=g.size,n>br)throw Error("write batch too large");if(!Wn(g.mtime))i++}let s=In+t*Un,a=Bt(s+r,8),o=Bt(a+n,4),c=Bt(o+t*4,8),u=new ArrayBuffer(Bt(c+i*8,8)),d=new DataView(u),f=new Uint8Array(u),p=Buffer.from(u);d.setUint32(0,t,!0),d.setUint32(4,a,!0),d.setUint32(8,o,!0);let l=s,w=a,k=c;for(let g=0;g<t;g++){let m=e[g],y=In+g*Un,L=Buffer.byteLength(m.path),A=Wn(m.mtime);if(p.write(m.path,l,L,"utf8"),f[l+L]=0,d.setUint32(y,l,!0),d.setUint32(y+4,m.size,!0),d.setUint16(y+8,m.mode,!0),A)d.setUint16(y+10,m.size>0?js:0,!0),d.setUint32(y+12,m.mtime,!0);else d.setUint16(y+10,Xs,!0),d.setUint32(y+12,k,!0),d.setFloat64(k,m.mtime,!0),k+=8;l+=L+1;for(let F of m.chunks)f.set(F,w),w+=F.length;m.chunks.length=0}return u}var Zs=1048576,Qs=67108864,ea=256;class vr{workers=[];queue=[];batchSize;maxPending;maxPendingBytes;capacityWaiters=[];pending=0;pendingBytes=0;closed=!1;diag;constructor(e,t={}){let r=t.wide===!0,n=Math.max(1,e);if(this.diag=process.env.FAST_CACHE_WRITE_DIAG==="1"?{workers:n,batchSize:0,enqueuedJobs:0,queueDepthMax:0,pendingMax:0,capacityWaits:0,capacityWaitMs:0,dispatchBatches:0,workerBatchCount:0,workerBatchMs:0,workerBatchMaxMs:0,workerFiles:0,workerJsFiles:0,workerNativeFiles:0,workerOverwrites:0,workerUnlinks:0,workerChmods:0,workerFutimens:0,workerCreateMs:0,workerWriteMs:0,workerMetaMs:0,workerCloseMs:0,postMessageMs:0,closeWaitMs:0}:void 0,this.batchSize=Math.max(1,t.batchSize??(r?ea:process.platform==="linux"?64:32)),this.maxPending=Math.max(1,t.maxPending??(r?1024:256)),this.maxPendingBytes=r?Qs:Number.POSITIVE_INFINITY,this.diag)this.diag.batchSize=this.batchSize;for(let i=0;i<n;i++)try{let s=process.env.FAST_CACHE_NATIVE_WRITE,a=new Gs(qs,{eval:!0,workerData:typeof Bun>"u"?void 0:process.platform==="linux"&&process.arch==="x64"?s==="0"?void 0:kr:process.platform==="darwin"&&s==="1"?Pn:void 0}),o={worker:a,busy:!1,dead:!1,jobs:[]};a.on("message",(u)=>{if(this.diag){if(o.dispatchStartedAt!==void 0){let p=performance.now()-o.dispatchStartedAt;this.diag.workerBatchCount++,this.diag.workerBatchMs+=p,this.diag.workerBatchMaxMs=Math.max(this.diag.workerBatchMaxMs,p),o.dispatchStartedAt=void 0}let f=u.__diag;if(f)this.diag.workerFiles+=f.files??0,this.diag.workerJsFiles+=f.jsFiles??0,this.diag.workerNativeFiles+=f.nativeFiles??0,this.diag.workerOverwrites+=f.overwrites??0,this.diag.workerUnlinks+=f.unlinks??0,this.diag.workerChmods+=f.chmods??0,this.diag.workerFutimens+=f.futimens??0,this.diag.workerCreateMs+=f.createMs??0,this.diag.workerWriteMs+=f.writeMs??0,this.diag.workerMetaMs+=f.metaMs??0,this.diag.workerCloseMs+=f.closeMs??0}let d=o.jobs;o.jobs=[],o.busy=!1;for(let f=0;f<d.length;f++){let p=u[f];d[f].onDone(p===void 0?void 0:Error(p)),this.pending--,this.pendingBytes-=d[f].job.size}this.wakeCapacity(),this.dispatch()});let c=(u)=>{o.dead=!0;for(let d of o.jobs)d.onDone(u),this.pending--,this.pendingBytes-=d.job.size;if(o.jobs=[],o.busy=!1,!this.available)this.failQueued(u);this.wakeCapacity(),this.dispatch()};a.on("error",c),a.on("exit",()=>c(Error("write worker exited"))),this.workers.push(o)}catch{break}}get available(){return!this.closed&&this.workers.some((e)=>!e.dead)}enqueue(e,t){if(!this.available){t(Error("write pool unavailable"));return}if(!this.hasCapacity(e.size))return this.waitForCapacity(e,t);if(this.pending++,this.pendingBytes+=e.size,this.queue.push({job:e,onDone:t}),this.diag)this.diag.enqueuedJobs++,this.diag.queueDepthMax=Math.max(this.diag.queueDepthMax,this.queue.length),this.diag.pendingMax=Math.max(this.diag.pendingMax,this.pending);this.dispatch()}hasCapacity(e){if(this.pending>=this.maxPending)return!1;return this.pending===0||this.pendingBytes+e<=this.maxPendingBytes}async waitForCapacity(e,t){while(this.available&&!this.hasCapacity(e.size))if(this.diag){let r=performance.now();this.diag.capacityWaits++,await new Promise((n)=>this.capacityWaiters.push({size:e.size,resolve:n})),this.diag.capacityWaitMs+=performance.now()-r}else await new Promise((r)=>this.capacityWaiters.push({size:e.size,resolve:r}));return this.enqueue(e,t)}wakeCapacity(){while(this.capacityWaiters.length>0&&this.hasCapacity(this.capacityWaiters[0].size))this.capacityWaiters.shift().resolve()}dispatch(){if(this.closed)return;for(let e of this.workers){if(e.busy||e.dead)continue;if(this.queue.length===0)return;let t=Math.min(this.batchSize,this.queue.length),r=0;for(let i=0;i<t;i++){let s=this.queue[i].job.size;if(i&&r+s>Zs){t=i;break}r+=s}if(process.platform==="linux"&&t<this.queue.length){let i=this.queue[t].job.path,s=i.slice(0,i.lastIndexOf("/")+1),a=t;while(a>t/2&&this.queue[a-1].job.path.startsWith(s))a--;if(a>t/2)t=a}let n=this.queue.splice(0,t);if(e.busy=!0,e.jobs=n,this.diag)this.diag.dispatchBatches++,e.dispatchStartedAt=performance.now();try{let i=$n(n.map((s)=>s.job));if(this.diag){let s=performance.now();e.worker.postMessage(i,[i]),this.diag.postMessageMs+=performance.now()-s}else e.worker.postMessage(i,[i])}catch(i){if(this.diag)e.dispatchStartedAt=void 0;e.busy=!1,e.jobs=[];for(let s of n)s.onDone(i),this.pending--,this.pendingBytes-=s.job.size;this.wakeCapacity()}}}failQueued(e){for(let t of this.queue.splice(0))t.onDone(e),this.pending--,this.pendingBytes-=t.job.size}async close(){let e=this.diag?performance.now():0;if(this.closed=!0,this.failQueued(Error("write pool closed")),this.wakeCapacity(),await Promise.allSettled(this.workers.map((t)=>t.worker.terminate())),this.diag)this.diag.closeWaitMs=performance.now()-e;this.workers.length=0}}var Cr=new Map,qn=!1;function Ar(e){if(!qn)qn=!0,process.on("exit",()=>{for(let[n,i]of Cr)process.stderr.write(`leaked FileHandle fd=${n}
${i}
`)});let t=e.fd;Cr.set(t,Error(`opened fd ${t}`).stack??"");let r=e.close.bind(e);return e.close=async()=>(Cr.delete(t),r()),e}var ha=16777216,Dt=Promise.resolve(),jn=64,ma=128,Xn=4e4,pa=1048576,It=4194304,ga=4194304,ya=/(?:^|\/)\.{1,2}(?:\/|$)|^\/|\/\/|\/$|\0/,xr=xe.O_NOFOLLOW??0,wa=8,ka="/usr/bin/chattr";function ba(e,t){if(process.platform!=="linux")return{status:null,error:Error("chattr is only available on Linux")};let r=ta(e,t,{stdio:"ignore",windowsHide:!0});return{status:r.status,error:r.error}}function rt(){return process.platform==="win32"}function va(e){let t=e.replace(/\//g,"\\");if(/^(\\\\[?.]\\)/.test(t)||t.includes("\\\\.\\"))return"Unsafe Windows device path";let r=t.split("\\");for(let n=0;n<r.length;n++){let i=r[n];if(!i||i==="."||i==="..")continue;if(i.endsWith(".")||i.endsWith(" "))return"Unsafe Windows path component";let s=n===0&&/^[a-zA-Z]:$/.test(i);if(!s&&i.includes(":"))return"Unsafe Windows path component";if(s)continue;let a=i.split(".")[0].toLowerCase();if(/^(con|prn|aux|nul|com[1-9]|lpt[1-9])$/.test(a))return"Reserved Windows device name"}return}function Ea(e){let t=I.resolve(e);if(rt())t=t.toLowerCase();return t}function he(e,t){let r=e,n=t;if(rt())r=r.toLowerCase(),n=n.toLowerCase();if(r===n)return!0;let i=n.endsWith(I.sep)?n:`${n}${I.sep}`;return r.startsWith(i)}class Lr{destination;allowedRoots;concurrency;maxBuffered;umask;signal;onEntry;onWarning;deferDirectoryMetadata;blockedSymlinks;fastTar;onDeferredHardlink;state="header";remainder=Buffer.alloc(0);parsedBytes=0;currentFile;remainingData=0;remainingPadding=0;fileWritten=0;meta;pendingPax;globalPax=new Map;pendingLongName;pendingLongLink;activeFiles=0;pendingFiles=0;completedFiles=0;gcEvery=Math.max(0,parseInt(process.env.FAST_CACHE_GC_EVERY??"10000",10));bufferedBytes=0;slotWaiters=[];bufferWaiters=[];drainWaiters=[];firstError;dirSafe=new Set;lastDir="";lastDirSync="";dirPromises=new Map;symlinkParents=new Set;canonicalRootsPromise;canonicalRootsSyncCache;syncLimit;writeWorkers;writeWorkersAuto;wide=!1;archiveBytes;smallFiles=0;writePool;pendingHardlinks=[];pendingHardlinkTargets=new Map;hardlinkConcurrency;hardlinkSourceMs=0;hardlinkSafetyMs=0;hardlinkTargetPrepMs=0;hardlinkLinkMs=0;finishWriterWaitMs=0;finishHardlinkMs=0;finishDirMetaMs=0;openHandles=0;dirMeta=new Map;inlineJobs=[];inlineNative;inlineNativeChecked=!1;inlineFiles=0;inlineBytes=0;inlineHostCache;noatimeRoots;noatimeSpawn;onDirectoryCreated;noatimeCalls=0;noatimeWarned=!1;onFirstFileStart;onFirstFileOpen;firstFileStarted=!1;firstFileOpened=!1;stats={entries:0,files:0,directories:0,symlinks:0,hardlinks:0,skipped:0,fileBytes:0,maxBufferedBytes:0,maxActiveFiles:0,inlineNativeFiles:0,noatimeRoots:0};constructor(e){this.destination=I.resolve(e.destination);let t=[this.destination,...e.allowedRoots??[]].map(Ea);this.allowedRoots=[...new Set(t)],this.concurrency=Math.max(1,e.concurrency??64),this.maxBuffered=Math.max(1048576,e.maxBufferedBytes??134217728),this.umask=e.umask??process.umask(),this.signal=e.signal,this.onEntry=e.onEntry,this.onWarning=e.onWarning,this.deferDirectoryMetadata=e.deferDirectoryMetadata===!0,this.blockedSymlinks=(e.blockedSymlinks??[]).map((c)=>I.isAbsolute(c)?I.normalize(c):I.resolve(this.destination,c)),this.fastTar=e.fastTar===!0,this.onDeferredHardlink=e.onDeferredHardlink;let r=parseInt(process.env.FAST_CACHE_HARDLINK_CONCURRENCY??"",10);this.hardlinkConcurrency=Number.isFinite(r)&&r>0?Math.min(64,Math.floor(r)):Math.min(32,this.concurrency);let n=e.noatimeRoots;this.noatimeRoots=n&&n.length>0?new Set(n.map((c)=>I.resolve(c))):void 0,this.noatimeSpawn=e.noatimeSpawn??ba,this.onDirectoryCreated=e.onDirectoryCreated,this.onFirstFileStart=e.onFirstFileStart,this.onFirstFileOpen=e.onFirstFileOpen;let i=process.platform==="win32"?4:process.platform==="darwin"?4:process.platform==="linux"?2:0,s=process.env.FAST_CACHE_WRITE_WORKERS;this.writeWorkersAuto=s===void 0||s==="auto";let a=Math.max(0,parseInt(s&&s!=="auto"?s:String(i),10));this.writeWorkers=a;let o=process.env.FAST_CACHE_SYNC_EXTRACT_LIMIT;this.syncLimit=o!==void 0?Math.max(0,parseInt(o,10)):a>0?262144:0}checkAllowedResolved(e,t){if(e.includes("\x00"))throw new B(`Tar entry contains a NUL byte: ${JSON.stringify(t)}`);if(rt()){if(/^[a-zA-Z]:/.test(t)||t.startsWith("//")||t.startsWith("\\\\")){if(!this.allowedRoots.some((r)=>he(e,r)))throw new B(`Tar entry escapes allowed roots: ${t}`)}}if(!this.allowedRoots.some((r)=>he(e,r)))throw new B(`Tar entry escapes allowed roots: ${t}`)}resolveEntryTarget(e){if(!e)throw new B("Tar entry has an empty name");if(rt()){let r=va(e);if(r)throw new B(`${r}: ${e}`)}let t;if(I.sep==="/"&&this.destination!=="/"&&!ya.test(e))t=`${this.destination}/${e}`;else{let r=rt()?e.replace(/\//g,"\\"):e;t=I.isAbsolute(r)?I.normalize(r):I.resolve(this.destination,r),this.checkAllowedResolved(t,e)}for(let r of this.blockedSymlinks)if(t!==r&&he(t,r))throw new B(`Tar entry is below an archive symlink: ${e}`);return t}isBoundaryOrAncestor(e){if(he(this.destination,e))return!0;for(let t of this.allowedRoots)if(he(t,e))return!0;return!1}get openFileHandles(){return this.openHandles}setFastTar(e){this.fastTar=e,this.refreshWide()}setArchiveBytes(e){this.archiveBytes=e,this.refreshWide()}adaptiveLargeFramed(){return this.writeWorkersAuto&&this.fastTar&&this.archiveBytes!==void 0&&this.archiveBytes>=ga&&process.platform==="linux"&&process.arch==="x64"&&typeof Bun<"u"&&ua()>=4}refreshWide(){this.wide=this.adaptiveLargeFramed()}workerCount(){if(!this.adaptiveLargeFramed())return this.writeWorkers;return Math.max(this.writeWorkers,4)}canonicalRoots(){return this.canonicalRootsPromise??=(async()=>{let e=[];for(let t of this.allowedRoots)try{e.push(await _r(t))}catch{e.push(t)}return e})(),this.canonicalRootsPromise}canonicalRootsSync(){if(!this.canonicalRootsSyncCache){let e=[];for(let t of this.allowedRoots)try{e.push(Gn(t))}catch{e.push(t)}this.canonicalRootsSyncCache=e}return this.canonicalRootsSyncCache}ensureParentSync(e){if(!this.wide||I.sep!=="/"){this.ensureDirSync(I.dirname(e));return}let t=e.lastIndexOf("/");if(t<=0){this.ensureDirSync(I.dirname(e));return}let r=e.slice(0,t);if(this.hasSymlinkAncestor(r))throw new B(`Refusing to write through archive-created symlink: ${r}`);if(r===this.lastDirSync)return;if(this.dirSafe.has(r)){this.lastDirSync=r;return}this.ensureDirSync(r)}hasSymlinkAncestor(e){if(this.symlinkParents.size===0)return!1;let t=this.symlinkKey(e);for(;;){if(this.symlinkParents.has(t))return!0;let r=I.dirname(t);if(r===t)return!1;t=r}}symlinkKey(e){return rt()?e.toLowerCase():e}invalidateDirectoryState(e){let t=I.resolve(e),r=(n)=>{let i=I.resolve(n);return i===t||he(i,t)};for(let n of[...this.dirSafe])if(r(n))this.dirSafe.delete(n);if(this.lastDirSync&&r(this.lastDirSync))this.lastDirSync="";if(this.lastDir&&r(this.lastDir))this.lastDir="";for(let n of[...this.dirPromises.keys()])if(r(n))this.dirPromises.delete(n);for(let n of[...this.dirMeta.keys()])if(r(n))this.dirMeta.delete(n)}async drainPendingFiles(){this.flushInline();while(this.pendingFiles>0)await new Promise((e)=>this.drainWaiters.push(e))}maybeApplyNoatime(e){if(!this.noatimeRoots?.has(e))return;if(this.noatimeCalls>=wa)return;this.noatimeCalls++;let t;try{t=this.noatimeSpawn(ka,["+A",e])}catch(r){t={status:null,error:r}}if(t.error||t.status!==0){if(!this.noatimeWarned){this.noatimeWarned=!0;let r=t.error?.message??`chattr exited with ${t.status}`;this.onWarning?.(`Could not set no-atime on ${e}: ${r}`)}return}this.stats.noatimeRoots++}notifyDirectoryCreated(e){if(!this.onDirectoryCreated)return;try{this.onDirectoryCreated(e)}catch{}}ensureDirSync(e){if(e===this.lastDirSync&&!this.hasSymlinkAncestor(I.resolve(e)))return;let t=I.resolve(e);if(t===I.parse(t).root){this.dirSafe.add(t),this.lastDirSync=e;return}if(this.hasSymlinkAncestor(t))throw new B(`Refusing to write through archive-created symlink: ${t}`);if(this.dirSafe.has(t)){this.lastDirSync=e;return}let r=I.dirname(t);if(r!==t)this.ensureDirSync(r);try{na(t),this.dirSafe.add(t),this.lastDirSync=e,this.maybeApplyNoatime(t),this.notifyDirectoryCreated(t);return}catch(i){if(i.code!=="EEXIST")throw i}let n=Er(t);if(n.isSymbolicLink()){if(!this.isBoundaryOrAncestor(t)){let i=Gn(t);if(!this.canonicalRootsSync().some((s)=>he(i,s)))throw new B(`Directory symlink points outside allowed roots: ${t}`)}}else if(!n.isDirectory())throw new B(`Expected a directory at ${t}`);this.dirSafe.add(t),this.lastDirSync=e}async ensureDir(e){if(e===this.lastDir&&!this.hasSymlinkAncestor(I.resolve(e)))return;let t=I.resolve(e);if(t===I.parse(t).root){this.dirSafe.add(t),this.lastDir=e;return}if(this.hasSymlinkAncestor(t))throw new B(`Refusing to write through archive-created symlink: ${t}`);if(this.dirSafe.has(t)){this.lastDir=e;return}let r=this.dirPromises.get(t);if(r)return r;let n=I.dirname(t),i=(async()=>{if(n!==t)await this.ensureDir(n);try{await da(t),this.dirSafe.add(t),this.lastDir=e,this.maybeApplyNoatime(t),this.notifyDirectoryCreated(t);return}catch(a){if(a.code!=="EEXIST")throw a}let s=await tt(t);if(s.isSymbolicLink()){if(!this.isBoundaryOrAncestor(t)){let a=await _r(t);if(!(await this.canonicalRoots()).some((c)=>he(a,c)))throw new B(`Directory symlink points outside allowed roots: ${t}`)}}else if(!s.isDirectory())throw new B(`Expected a directory at ${t}`);this.dirSafe.add(t),this.lastDir=e})();this.dirPromises.set(t,i);try{await i}finally{this.dirPromises.delete(t)}}async acquireSlot(){while(this.activeFiles>=this.concurrency)await new Promise((e)=>this.slotWaiters.push(e));if(this.activeFiles++,this.activeFiles>this.stats.maxActiveFiles)this.stats.maxActiveFiles=this.activeFiles}releaseSlot(){this.activeFiles--,this.slotWaiters.shift()?.()}async throttle(){while(this.bufferedBytes>this.maxBuffered)await new Promise((e)=>this.bufferWaiters.push(e))}notifyWrite(e){if(this.bufferedBytes-=e,this.bufferedBytes>this.stats.maxBufferedBytes)this.stats.maxBufferedBytes=this.bufferedBytes;if(this.bufferedBytes<=this.maxBuffered){let t=this.bufferWaiters.splice(0);for(let r of t)r()}}fail(e){if(!this.firstError)this.firstError=e}pendingFileDone(){if(this.pendingFiles--,this.completedFiles++,this.gcEvery>0&&this.completedFiles%this.gcEvery===0&&typeof globalThis.Bun?.gc==="function")globalThis.Bun.gc(!0);if(this.pendingFiles===0){let e=this.drainWaiters.splice(0);for(let t of e)t()}}startFile(e,t){if(this.supersedePendingHardlinks(t),!this.firstFileStarted)this.firstFileStarted=!0,this.onFirstFileStart?.();let r=(e.mode||420)&~this.umask,n={target:t,mode:r,mtime:e.mtime,size:e.size,chunks:[],buffered:0,written:0,needsChmod:!1,done:!1,sync:!1,ready:Dt,flushing:Dt};this.currentFile=n,this.fileWritten=0,this.remainingData=e.size,this.remainingPadding=(P-e.size%P)%P,this.pendingFiles++;let i=this.syncLimit>0&&e.size<=this.syncLimit;if(n.sync=i,i)return;let s=(async()=>{await this.ensureDir(I.dirname(t)),await this.acquireSlot();let a=xe.O_WRONLY|xe.O_CREAT|xe.O_EXCL|xr;try{try{if(n.handle=Ar(await Sr(t,a,r)),this.openHandles++,!this.firstFileOpened)this.firstFileOpened=!0,this.onFirstFileOpen?.()}catch(o){let c=o.code;if(c==="EEXIST"||c==="ELOOP"){let u=await tt(t).catch(()=>{return});if(u?.isDirectory()&&!u.isSymbolicLink())throw new B(`Cannot replace directory with file: ${t}`);if(u){if(await kt(t),this.invalidateDirectoryState(t),n.handle=Ar(await Sr(t,a,r)),this.openHandles++,!this.firstFileOpened)this.firstFileOpened=!0,this.onFirstFileOpen?.()}else if(n.handle=Ar(await Sr(t,a,r)),this.openHandles++,!this.firstFileOpened)this.firstFileOpened=!0,this.onFirstFileOpen?.()}else throw o}if((r&3584)!==0)n.needsChmod=!0}catch(o){throw this.fail(o),this.releaseSlot(),this.pendingFileDone(),o}})();n.ready=s,s.catch(()=>{})}async flushJob(e){if(e.chunks.length===0)return;if(await e.ready,!e.handle)throw new B(`Failed to open ${e.target}`);let t=e.chunks;e.chunks=[];let r=e.buffered;e.buffered=0;try{if(t.length===1){let n=t[0];await e.handle.write(n,0,n.byteLength,null)}else{let n=e.handle;if(typeof n.writev==="function")await n.writev(t);else for(let i of t)await e.handle.write(i,0,i.byteLength,null)}}finally{this.notifyWrite(r)}}writeData(e){let t=this.currentFile;if(!t)throw new B("Tar data appeared without a file header");if(t.sync){t.chunks.push(e),t.buffered+=e.byteLength,t.written+=e.byteLength;return}return this.writeDataAsync(t,e)}async writeDataAsync(e,t){if(e.chunks.push(t),e.buffered+=t.byteLength,e.written+=t.byteLength,this.bufferedBytes+=t.byteLength,this.bufferedBytes>this.stats.maxBufferedBytes)this.stats.maxBufferedBytes=this.bufferedBytes;if(e.buffered>=4194304)e.flushing=e.flushing.then(()=>this.flushJob(e)),await e.flushing;if(this.bufferedBytes>this.maxBuffered)await this.throttle()}endFileData(){let e=this.currentFile;if(!e)return;if(this.currentFile=void 0,e.sync){if(e.written!==e.size){this.fail(new B(`Truncated data for ${e.target}: expected ${e.size}, got ${e.written}`)),this.pendingFileDone();return}if(this.writePool?.available){e.done=!0;try{return this.ensureParentSync(e.target),this.writePool.enqueue({path:e.target,chunks:e.chunks,size:e.size,mode:e.mode,mtime:e.mtime},this.workerDone)?.catch(this.workerDone)}catch(r){this.fail(r),this.pendingFileDone()}return}try{this.finishSyncFile(e)}catch(r){this.fail(r)}finally{this.pendingFileDone()}return}let t=(async()=>{await e.ready;try{if(await e.flushing,await this.flushJob(e),e.written!==e.size)throw new B(`Truncated data for ${e.target}: expected ${e.size}, got ${e.written}`);if(e.handle){if(e.needsChmod)await e.handle.chmod(e.mode);let r=e.mtime<0?new Date(e.mtime*1e3):e.mtime;await e.handle.utimes(r,r)}}finally{if(e.handle){let r=e.handle;e.handle=void 0,await r.close().catch(()=>{return}),this.openHandles--}}})().catch((r)=>{this.fail(r)}).finally(()=>{this.releaseSlot(),this.pendingFileDone()})}workerDone=(e)=>{if(e)this.fail(e);this.pendingFileDone()};finishSyncFile(e){if(e.done)return;if(e.done=!0,e.written!==e.size)throw new B(`Truncated data for ${e.target}: expected ${e.size}, got ${e.written}`);this.ensureParentSync(e.target);let t=xe.O_WRONLY|xe.O_CREAT|xe.O_EXCL|xr,r,n=!1;try{try{r=Pt(e.target,t,e.mode)}catch(i){let s=i.code;if(s!=="EEXIST"&&s!=="ELOOP")throw i;let a=(()=>{try{return Er(e.target)}catch{return}})();if(a?.isDirectory()&&!a.isSymbolicLink())throw new B(`Cannot replace directory with file: ${e.target}`);if(a)ia(e.target),this.invalidateDirectoryState(e.target),r=Pt(e.target,t,e.mode);else r=Pt(e.target,t,e.mode)}if(!this.firstFileOpened)this.firstFileOpened=!0,this.onFirstFileOpen?.();if((e.mode&3584)!==0)n=!0;try{if(e.chunks.length===1)Jn(r,e.chunks[0]);else if(e.chunks.length>1)try{aa(r,e.chunks)}catch(s){let a=s.code;if(a!=="ENOSYS"&&a!=="EINVAL"&&a!=="ENOTSUP")throw s;for(let o of e.chunks)Jn(r,o)}if(n)Vn(r,e.mode);let i=e.mtime<0?new Date(e.mtime*1e3):e.mtime;Yn(r,i,i)}finally{Kn(r)}}catch(i){throw i}}inlineHost(){if(this.inlineHostCache===void 0)this.inlineHostCache=process.platform==="linux"&&process.arch==="x64"&&typeof Bun<"u"&&/intel/i.test(fa()[0]?.model??"");return this.inlineHostCache}inlineEligible(){if(!this.fastTar||this.inlineFiles>=Xn)return!1;let e=this.archiveBytes;if(e===void 0||e<=0||e>pa)return!1;if(!this.writeWorkersAuto||this.syncLimit<=0)return!1;return this.inlineHost()}inlineNativeReady(){if(!this.inlineNativeChecked)this.inlineNativeChecked=!0,this.inlineNative=zn();return this.inlineNative!==void 0}inlineEntry(e){return!this.onEntry&&e<=It&&this.inlineEligible()&&this.inlineNativeReady()}enqueueInline(e){if(this.inlineBytes>0&&this.inlineBytes+e.size>It)this.flushInline();if(this.inlineJobs.push(e),this.inlineBytes+=e.size,this.inlineFiles++,this.inlineBytes>=It||this.inlineJobs.length>=ma||this.inlineFiles>=Xn)this.flushInline()}finishInlineJob(e,t){this.finishSyncFile({target:e.path,mode:e.mode,mtime:e.mtime,size:e.size,chunks:[t],buffered:t.byteLength,written:e.size,needsChmod:!1,done:!1,sync:!0,ready:Dt,flushing:Dt})}flushInline(){let e=this.inlineJobs;if(e.length===0)return;this.inlineJobs=[],this.inlineBytes=0;let t;try{t=Hn(this.inlineNative,e)}catch(n){for(let i=0;i<e.length;i++)this.fail(n),this.pendingFileDone();return}if(t.status!==void 0&&t.status<0){let n=Error(`Invalid write batch layout (${t.status})`);for(let i=0;i<e.length;i++)this.fail(n),this.pendingFileDone();return}let r=t.dataOffset;for(let n=0;n<e.length;n++){let i=e[n],s=t.buffer.subarray(r,r+i.size);r+=i.size;let a=t.status===void 0?1:t.results[n];if(a===0){this.stats.inlineNativeFiles++,this.pendingFileDone();continue}if(a<0){this.fail(Error(`Cannot write ${i.path} (errno ${-a})`)),this.pendingFileDone();continue}try{this.finishInlineJob(i,s)}catch(o){this.fail(o)}this.pendingFileDone()}}async handleDirectory(e,t){if(this.supersedePendingHardlinks(t),this.syncLimit>0)this.ensureDirSync(t);else await this.ensureDir(t);if(this.stats.directories++,!this.deferDirectoryMetadata)this.dirMeta.set(t,{mode:e.mode,mtime:e.mtime})}async handleSymlink(e,t){if(this.supersedePendingHardlinks(t),await this.ensureDir(I.dirname(t)),await this.drainPendingFiles(),this.isBoundaryOrAncestor(t))throw new B(`Cannot replace a trusted path boundary with symlink: ${t}`);try{let r=await tt(t);if(r.isDirectory()&&!r.isSymbolicLink())throw new B(`Cannot replace directory with symlink: ${t}`);await kt(t),this.invalidateDirectoryState(t)}catch(r){if(r.code!=="ENOENT")throw r}await la(e.linkname,t);try{await ca(t,e.mtime,e.mtime)}catch(r){let n=r.code;if(n!=="ENOSYS"&&n!=="EPERM"&&n!=="ENOTSUP")throw r}this.invalidateDirectoryState(t),this.symlinkParents.add(this.symlinkKey(t)),this.stats.symlinks++}async handleHardlink(e,t){let r=this.resolveEntryTarget(e.linkname);await this.ensureDir(I.dirname(t));let n={target:t,linkTarget:r,rank:this.pendingHardlinks.length,superseded:!1};this.pendingHardlinks.push(n);let i=this.pendingHardlinkTargets.get(t);if(i)i.push(n);else this.pendingHardlinkTargets.set(t,[n]);this.stats.hardlinks++}supersedePendingHardlinks(e){let t=this.pendingHardlinkTargets.get(e);if(!t)return;for(let r of t)r.superseded=!0;this.pendingHardlinkTargets.delete(e)}async handleEntry(e){if(this.stats.entries++,this.onEntry?.(e),!this.fastTar&&e.sparse)throw new B(`Sparse tar entries are not supported: ${e.name}`);if(e.type==="pax"||e.type==="globalPax"||e.type==="longname"||e.type==="longlink")return;let t;try{t=this.resolveEntryTarget(e.name)}catch(r){throw r}switch(e.type){case"dir":await this.handleDirectory(e,t);return;case"symlink":await this.handleSymlink(e,t);return;case"hardlink":await this.handleHardlink(e,t);return;case"fifo":case"char":case"block":this.stats.skipped++,this.onWarning?.(`Skipping special file in cache archive: ${e.name}`);return;case"file":this.startFile(e,t),this.stats.files++;return}}beginMeta(e){if(e.size>ha)throw new B(`Tar metadata entry is too large (${e.size} bytes)`);if(this.meta={entry:e,remaining:e.size,padding:(P-e.size%P)%P,chunks:[],collected:0},this.state=e.size===0?"header":"meta",e.size===0)this.applyMeta()}applyMeta(){let e=this.meta;if(!e)return;this.meta=void 0;let t=Buffer.concat(e.chunks,e.collected);switch(e.entry.type){case"globalPax":{for(let[r,n]of gr(t))this.globalPax.set(r,n);break}case"pax":{let r=new Map(this.globalPax);for(let[n,i]of gr(t))r.set(n,i);this.pendingPax=r;break}case"longname":this.pendingLongName=t.toString("utf8").replace(/\0.*$/s,"");break;case"longlink":this.pendingLongLink=t.toString("utf8").replace(/\0.*$/s,"");break}}consumeMeta(e){let t=this.meta,r=Math.min(t.remaining,e.byteLength);if(r>0)t.chunks.push(Buffer.from(e.subarray(0,r))),t.collected+=r,t.remaining-=r;if(t.remaining===0)this.applyMeta(),this.remainingPadding=(P-t.collected%P)%P,this.state=this.remainingPadding>0?"padding":"header"}beginEntryFromHeader(e,t){let n=Fn(e,this.parsedBytes-P,!this.fastTar).entry;if(this.fastTar){if(n.type==="globalPax"||n.type==="longname"||n.type==="longlink")throw new B(`Fast archive contains unsupported metadata entry: ${n.type}`)}if(n.type==="pax"||n.type==="globalPax"||n.type==="longname"||n.type==="longlink"){this.beginMeta(n);return}if(this.pendingLongName!==void 0)n.name=this.pendingLongName;if(this.pendingLongLink!==void 0)n.linkname=this.pendingLongLink;if(this.pendingPax)n=Bn(n,this.pendingPax);if(this.pendingLongName=void 0,this.pendingLongLink=void 0,this.pendingPax=void 0,!this.fastTar&&n.type==="file"&&n.sparse)throw new B(`Sparse tar entries are not supported: ${n.name}`);if(this.remainingData=n.size,this.fileWritten=0,this.remainingPadding=(P-n.size%P)%P,n.type==="file"){this.startFile(n,this.resolveEntryTarget(n.name));let i=t-n.size-this.remainingPadding;if(!this.inlineEntry(n.size)&&!this.writePool&&this.writeWorkers>0&&this.currentFile?.sync&&(this.fastTar||++this.smallFiles>jn||i>jn*1024))this.writePool=new vr(this.workerCount(),this.wide?{wide:!0}:void 0);if(this.stats.entries++,this.onEntry?.(n),this.stats.files++,this.state=n.size>0?"data":"padding",n.size===0)return this.endFileData()}else return this.state="padding",this.handleEntry(n)}async write(e){if(this.firstError)throw this.firstError;if(this.state==="done")return;this.signal?.throwIfAborted();try{let t=Buffer.isBuffer(e)?e:Buffer.from(e.buffer,e.byteOffset,e.byteLength),r=0;if(this.remainder.length>0){let n=P-this.remainder.length;if(t.length<n){this.remainder=Buffer.concat([this.remainder,t]);return}let i=Buffer.concat([this.remainder,t.subarray(0,n)]);if(this.remainder=Buffer.alloc(0),r=n,this.parsedBytes+=P,pr(i)){this.state="done";return}if(this.inlineJobs.length>0)this.flushInline();let s=this.beginEntryFromHeader(i,t.length-r);if(s)await s}while(r<t.length){if(this.firstError)throw this.firstError;switch(this.state){case"header":{if(t.length-r<P){this.remainder=Buffer.from(t.subarray(r)),r=t.length;break}let i=!this.onEntry&&this.inlineEligible()&&this.inlineNativeReady();if(this.fastTar&&!this.onEntry&&!this.pendingPax&&(i||this.writePool?.available)&&t[r+156]===48&&!t[r+345]){let o=fe(t,r+124,12),c=r+P+Math.ceil(o/P)*P,u=i&&o<=It;if(o>=0&&o<=this.syncLimit&&c<=t.length&&(u||this.writePool?.available)){let d=t.indexOf(0,r),f=t.toString("utf8",r,d<0?r+100:Math.min(r+100,d)),p=this.resolveEntryTarget(f);this.ensureParentSync(p);let l=fe(t,r+100,8)&4095||420,w=fe(t,r+136,12),k=t.subarray(r+P,r+P+o);if(this.stats.entries++,this.stats.files++,this.stats.fileBytes+=o,this.parsedBytes+=P,this.pendingFiles++,r=c,u){this.enqueueInline({path:p,chunks:[k],size:o,mode:l&~this.umask,mtime:w});break}let g=this.writePool.enqueue({path:p,chunks:[k],size:o,mode:l&~this.umask,mtime:w},this.workerDone);if(g)await g.catch(this.workerDone);break}}let s=t.subarray(r,r+P);if(r+=P,this.parsedBytes+=P,pr(s)){this.state="done";break}if(this.inlineJobs.length>0)this.flushInline();let a=this.beginEntryFromHeader(s,t.length-r);if(a)await a;break}case"meta":{let n=this.meta.remaining;this.consumeMeta(t.subarray(r));let i=n-(this.meta?.remaining??0);if(r+=i,i===0&&this.state==="meta")r=t.length;break}case"data":{let n=t.length-r,i=Math.min(n,this.remainingData);if(i>0){if(this.currentFile){let s=this.writeData(t.subarray(r,r+i));if(s)await s;this.stats.fileBytes+=i}this.remainingData-=i,this.fileWritten+=i,r+=i}if(this.bufferedBytes>this.maxBuffered)await this.throttle();if(this.remainingData===0){if(this.state=this.remainingPadding>0?"padding":"header",this.state==="header"){let s=this.endFileData();if(s)await s}}break}case"padding":{let n=Math.min(t.length-r,this.remainingPadding);if(r+=n,this.remainingPadding-=n,this.remainingPadding===0){if(this.state="header",this.currentFile){let i=this.endFileData();if(i)await i}}break}case"done":r=t.length;break}}if(this.remainder.length>0);}catch(t){throw await this.closeCurrentAndWait().catch(()=>{return}),t}}async closeCurrentAndWait(){if(this.flushInline(),this.currentFile)await this.endFileData();while(this.pendingFiles>0)await new Promise((e)=>this.drainWaiters.push(e));await this.writePool?.close()}async finish(){let e=this.remainder.length>0&&this.state!=="done",t=this.state==="data"&&this.remainingData>0,r=this.state==="padding"&&this.remainingPadding>0,n=this.state==="meta"&&this.meta&&this.meta.remaining>0;if(e||t||r||n){if(await this.closeCurrentAndWait(),e)throw new B(`Truncated tar header (${this.remainder.length} trailing bytes)`);if(t)throw new B(`Truncated tar data (${this.remainingData} bytes missing)`);if(r)throw new B(`Truncated tar padding (${this.remainingPadding} bytes missing)`);throw new B(`Truncated tar metadata (${this.meta?.remaining??0} bytes missing)`)}let i=performance.now();await this.closeCurrentAndWait(),this.finishWriterWaitMs=performance.now()-i;let s=performance.now();await this.resolveHardlinks(),this.finishHardlinkMs=performance.now()-s;let a=performance.now();if(this.applyDirectoryMetadata(),this.finishDirMetaMs=performance.now()-a,ie())h("finishWriterWaitMs",this.finishWriterWaitMs),h("finishHardlinkMs",this.finishHardlinkMs),h("finishDirMetaMs",this.finishDirMetaMs),h("hardlinkSourceMs",this.hardlinkSourceMs),h("hardlinkSafetyMs",this.hardlinkSafetyMs),h("hardlinkTargetPrepMs",this.hardlinkTargetPrepMs),h("hardlinkLinkMs",this.hardlinkLinkMs),h("hardlinkCount",this.pendingHardlinks.length),h("hardlinkConcurrency",this.hardlinkConcurrency);if(this.firstError)throw this.firstError;return this.stats}async checkHardlinkSource(e){let t=performance.now();for(let a of[...this.blockedSymlinks,...this.symlinkParents])if(he(e,a))throw new B(`Hardlink target is below an archive symlink: ${e}`);let r;try{r=await _r(e)}catch(a){if(a.code==="ENOENT")return this.hardlinkSafetyMs+=performance.now()-t,{status:"missing"};throw a}if(!(await this.canonicalRoots()).some((a)=>he(r,a)))throw new B(`Hardlink target escapes allowed roots: ${e}`);this.hardlinkSafetyMs+=performance.now()-t;let i=performance.now(),s;try{s=await tt(e,{bigint:!0})}catch(a){if(a.code==="ENOENT")return this.hardlinkSourceMs+=performance.now()-i,{status:"missing"};throw a}if(s.isSymbolicLink()||!s.isFile())throw new B(`Hardlink source is not a regular file: ${e}`);return this.hardlinkSourceMs+=performance.now()-i,{status:"ok",dev:s.dev,ino:s.ino,size:s.size}}hardlinkPathsConflict(e,t){return e===t||he(e,t)||he(t,e)}hardlinksConflict(e,t){return this.hardlinkPathsConflict(e.target,t.target)||this.hardlinkPathsConflict(e.target,t.linkTarget)||this.hardlinkPathsConflict(t.target,e.linkTarget)}async resolveOneHardlink(e,t){try{let r=t.get(e.target);if(r!==void 0&&r>e.rank)return{status:"superseded"};let n=await this.checkHardlinkSource(e.linkTarget);if(n.status==="missing")return{status:"missing"};let i=performance.now();await this.ensureDir(I.dirname(e.target));try{let o=await tt(e.target);if(o.isDirectory()&&!o.isSymbolicLink())throw new B(`Cannot replace directory with hardlink: ${e.target}`);await kt(e.target),this.invalidateDirectoryState(e.target)}catch(o){if(o.code!=="ENOENT")throw o}this.hardlinkTargetPrepMs+=performance.now()-i;let s=performance.now();await oa(e.linkTarget,e.target);let a;try{a=await tt(e.target,{bigint:!0})}catch(o){throw await kt(e.target).catch(()=>{return}),o}if(a.isSymbolicLink()||!a.isFile()||a.dev!==n.dev||a.ino!==n.ino)throw await kt(e.target).catch(()=>{return}),new B(`Hardlink source changed while linking: ${e.linkTarget}`);return this.hardlinkLinkMs+=performance.now()-s,t.set(e.target,e.rank),{status:"linked"}}catch(r){if(r.code==="ENOENT")return{status:"missing"};return{status:"error",error:r}}}async resolveHardlinks(){let e=new Map,t=this.pendingHardlinks.filter((n)=>!n.superseded),r=!0;while(t.length>0&&r){r=!1;let n=Array(t.length),i=[],s=0,a=-1,o,c=(d,f)=>{let p={index:d,item:f,promise:Promise.resolve()};p.promise=this.resolveOneHardlink(f,e).then((l)=>{if(n[d]=l,l.status==="error"){if(a<0||d<a)a=d,o=l.error}let w=i.indexOf(p);if(w>=0)i.splice(w,1)}),i.push(p)};try{while(s<t.length||i.length>0){while(s<t.length&&i.length<this.hardlinkConcurrency&&a<0){let d=t[s];if(i.some((f)=>this.hardlinksConflict(f.item,d)))break;c(s,d),s++}if(i.length===0)break;await Promise.race(i.map((d)=>d.promise))}}finally{if(i.length>0)await Promise.all(i.map((d)=>d.promise))}if(o)throw o;let u=[];for(let d=0;d<t.length;d++){let f=n[d];if(!f||f.status==="missing")u.push(t[d]);else if(f.status==="linked")r=!0}t=u}if(t.length>0){if(this.onDeferredHardlink){for(let n of t)this.onDeferredHardlink(n.target,n.linkTarget);return}throw new B(`Unresolved hardlink targets: ${t.map((n)=>n.target).join(", ")}`)}}applyDirectoryMetadata(){let e=[...this.dirMeta].sort((t,r)=>r[0].length-t[0].length);for(let[t,r]of e)try{let n=(r.mode||493)&~this.umask,i=new Date(r.mtime*1e3),s=Er(t);if(s.isSymbolicLink())continue;if(I.sep!=="/"||!s.isDirectory()){if(I.sep!=="/"){ra(t,n),sa(t,i,i);continue}throw new B(`Expected a directory at ${t}`)}let a=Pt(t,xe.O_RDONLY|(xe.O_DIRECTORY??0)|xr);try{Vn(a,n),Yn(a,i,i)}finally{Kn(a)}}catch(n){if(n.code!=="ENOENT")throw n}}}ye();import{readdir as Sa,realpath as _a,stat as Zn}from"node:fs/promises";import*as Mr from"node:os";import*as G from"node:path";var Ca=/[*?[]/;function nt(){let e=process.env.GITHUB_WORKSPACE;return e?G.resolve(e):process.cwd()}function Aa(e){if(e==="~")return Mr.homedir();if(e.startsWith("~/")||e.startsWith("~\\"))return G.join(Mr.homedir(),e.slice(2));return e}function Qn(e){let t=e.trim();if(!t)return t;t=Aa(t);let r=t.split(/[\\/]+/);for(let n=0;n<r.length;n++){if(r[n]==="..")throw new oe(`Invalid pattern '${e}'. Relative pathing '.' and '..' is not allowed.`);if(r[n]==="."&&n!==0)throw new oe(`Invalid pattern '${e}'. Relative pathing '.' and '..' is not allowed.`)}return t}function ei(e){let t=e.trim(),r=!1;while(t.startsWith("!"))r=!r,t=t.slice(1).trim();return{negate:r,value:t}}function ti(e,t){return G.isAbsolute(e)?G.normalize(e):G.resolve(t,e)}function ri(e){return Ca.test(e)}function xa(e,t){let r=ti(Qn(e),t),n=G.parse(r),s=r.slice(n.root.length).split(G.sep).filter(Boolean),a=[];for(let o of s){if(ri(o))break;a.push(o)}return a.length>0?G.join(n.root,...a):n.root}function Or(e,t=nt()){let r=new Set([G.resolve(t)]);for(let n of e){let{negate:i,value:s}=ei(n);if(i||!s||s.startsWith("#"))continue;try{r.add(G.resolve(xa(s,t)))}catch{}}return[...r]}function La(e){let t=e.replace(/\\/g,"/"),r="";for(let n=0;n<t.length;n++){let i=t[n];if(i==="*")if(t[n+1]==="*")if(n++,t[n+1]==="/")n++,r+="(?:.*/)?";else r+=".*";else r+="[^/]*";else if(i==="?")r+="[^/]";else if(i==="["){let s=n+1;if(t[s]==="!"||t[s]==="^")s++;if(t[s]==="]")s++;while(s<t.length&&t[s]!=="]")s++;if(s>=t.length)r+="\\[";else{let a=t.slice(n+1,s);if(a.startsWith("!"))a=`^${a.slice(1)}`;r+=`[${a}]`,n=s}}else if("\\^$+.|(){}".includes(i))r+=`\\${i}`;else r+=i}return new RegExp(`^${r}$`)}function ni(e,t){let r=e.replace(/\\/g,"/"),n=t.replace(/\\/g,"/"),i=globalThis.Bun;if(i?.Glob)try{return new i.Glob(r).match(n)}catch{}return La(r).test(n)}async function Ta(e,t){let r=globalThis.Bun;if(!r?.Glob)return Ma(e,t);let n=[],i=new r.Glob(e);for await(let s of i.scan({cwd:t,dot:!0,onlyFiles:!1,followSymlinks:!1,absolute:!1}))n.push(s);return n}async function ii(e,t,r,n,i){i?.throwIfAborted();let s;try{s=await _a(e)}catch{s=e}if(n.has(s))return;n.add(s);let a;try{a=await Sa(e,{withFileTypes:!0})}catch{return}for(let o of a){let c=G.join(e,o.name),u=G.relative(e,c).split(G.sep).join("/");if(ni(t,u))r.push(c);if(o.isDirectory())await ii(c,t,r,n,i)}}async function Ma(e,t){let r=[];return await ii(t,e.split(G.sep).join("/"),r,new Set),r}async function Tr(e){try{return await Zn(e),!0}catch{return!1}}async function si(e,t=nt(),r){let n=[],i=[];for(let c of e){if(!c)continue;let u=c.trim();if(!u||u.startsWith("#"))continue;let{negate:d,value:f}=ei(u);if(!f)continue;let p=Qn(f),l=ti(p,t);if(d)i.push(l);else n.push(l)}let s=new Set;for(let c of n){r?.throwIfAborted();let u=G.parse(c),f=c.slice(u.root.length).split(G.sep).filter(Boolean),p=0;for(let m of f){if(ri(m))break;p++}let l=p>0?G.join(u.root,...f.slice(0,p)):u.root;if(p===f.length){if(await Tr(l))s.add(l);continue}let w=f.slice(p).join("/")||"**",k;try{k=await Zn(l)}catch{continue}if(!k.isDirectory())continue;let g=await Ta(w,l);for(let m of g){let y=G.resolve(l,m);if(await Tr(y))s.add(y)}if(/(^|\/)\*\*$/.test(w)&&await Tr(l))s.add(l)}let a=[];for(let c of[...s].sort()){let u=!1;for(let d of i)if(ni(d,c)){u=!0;break}if(!u)a.push(c)}let o=a.map((c)=>{let u=G.relative(t,c);return u===""?".":u.split(G.sep).join("/")});return{roots:a,names:o,workspace:t}}ge();se();Ze();et();Yt();import{createReadStream as Ci,createWriteStream as Ao,mkdtempSync as xo,rmSync as Ai,statSync as Gt}from"node:fs";import{pipeline as Lo}from"node:stream/promises";import{spawn as To}from"node:child_process";import*as Ke from"node:path";import{tmpdir as Mo}from"node:os";function Oo(){return{entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0}}function Ro(e){let t=Buffer.allocUnsafe(8+e.byteLength);return t.writeUInt32LE(407710288,0),t.writeUInt32LE(e.byteLength,4),Buffer.from(e).copy(t,8),t}function ct(e){return Ro(Buffer.from(JSON.stringify(e),"utf8"))}var Jt=new Uint8Array([81,42,77,24,0,0,0,0]);function zr(e){return e.byteLength>=4&&e[0]===80&&e[1]===42&&e[2]===77&&e[3]===24}function Li(e){return zr(e)||e.byteLength>=4&&e[0]===81&&e[1]===42&&e[2]===77&&e[3]===24}async function xi(e,t){async function*r(){yield*e}let n=[];for await(let i of We(r(),t))n.push(Buffer.from(i));return Buffer.concat(n)}function No(e,t){let r=ve(t.root,e.workspace);return{name:r.endsWith("/")?r:`${r}/`,mode:t.rootStat.mode&4095,uid:t.rootStat.uid,gid:t.rootStat.gid,size:0,mtime:de(t.rootStat),type:"dir",linkname:"",uname:"",gname:"",devmajor:0,devminor:0}}function Fo(e){let t=Re(e,{paxPrefix:Ke.basename(e.name)||"entry"});return[...t.preamble,t.header]}async function Ti(e,t,r){if(t==="gzip")return;let n=r===void 0?await ot(e):r;if(!n)return;return Bo(e,n)}async function*Bo(e,t){let r=No(e,t),n=xo(Ke.join(Mo(),"fast-cache-frame-")),i=process.env.FAST_CACHE_FRAGMENT_SCRIPT||"",s=i?[i,"--write-fragment"]:["--write-fragment"],a=t.groups.map((O,H)=>({index:H,group:O,output:Ke.join(n,`${H}.zst`),sidecar:Ke.join(n,`${H}.json`),stderr:[],settledBytes:0,readBytes:0,removed:!1,started:!1})),o=Oo(),c=[],u=0,d=0,f=0,p=4194304,l=0,w=0,k=0,g=0,m=0,y=0,L=0,A=0,F=0,M=[];function T(){if(!ie())return;let O=0;for(let H of a){if(H.removed)continue;try{O+=Gt(H.output).size}catch{}}if(g++,O<=k)return;k=O;try{let H=process.memoryUsage();m=H.heapUsed,y=H.arrayBuffers,L=H.external,A=H.rss}catch{}}let V=Math.max(1,Math.min(a.length,parseInt(process.env.FAST_CACHE_FRAGMENT_CONCURRENCY??"0",10)||a.length)),W=0,K=0,U=0,J=!1;function Y(){while(!J&&U<a.length&&W<V){let O=a[U++];if(O.started=!0,W++,W>K)K=W;let H=To(process.execPath,[...s,O.output,e.workspace,...O.group],{env:{...process.env,FAST_CACHE_FRAGMENT_COMPRESSION:"zstd",FAST_CACHE_ZSTD_WORKERS:"0",FAST_CACHE_DEFERRED_HARDLINKS:O.sidecar},stdio:["ignore","ignore","pipe"]});O.child=H,H.stderr?.on("data",(D)=>O.stderr.push(D));let X=new Promise((D,le)=>{H.on("error",le),H.on("exit",(R)=>D(R??1))});O.exited=X,X.then((D)=>{if(W--,D!==0)J=!0;else{try{O.settledBytes=Gt(O.output).size}catch{O.settledBytes=0}if(l+=O.settledBytes,M.push(O.settledBytes),d+=O.settledBytes,d>f)f=d;T()}Y()}).catch(()=>{W--,J=!0,Y()})}}Y();try{yield ct({t:"FCA",v:1});let H=await xi(Fo(r),"zstd-without-long");yield ct({t:"f",k:"root",n:H.byteLength}),yield H;for(let R of a){Y();let S=R.exited;if(!S)throw Error(`Save fragment ${R.index} was never started`);let E=await S;if(E!==0)throw Error(`Save fragment failed (${E}): ${Buffer.concat(R.stderr).toString("utf8").slice(-2e3)}`);let N=Vt(R.sidecar);St(o,N.stats),u+=(N.cpuUserMs??0)+(N.cpuSystemMs??0);for(let x of N.linkedPaths)c.push(x);d-=R.settledBytes,R.settledBytes=0;let b=Gt(R.output).size;yield ct({t:"f",k:"fragment",n:b}),T();let v=Ci(R.output),C=0;for await(let x of v){if(w+=x.byteLength,R.readBytes+=x.byteLength,x.byteLength>F)F=x.byteLength;if(C+=x.byteLength,C>=p)C=0,T();yield x}R.removed=!0,Ai(R.output,{force:!0}),T()}if(c.length){let R=Kt(e,c,o),S=Ke.join(n,"linked.zst");await Lo(We(R,"zstd-without-long"),Ao(S)),yield ct({t:"f",k:"links",n:Gt(S).size}),yield*Ci(S)}let D=await xi([Ne],"zstd-without-long");yield ct({t:"f",k:"tail",n:D.byteLength}),yield D,o.entries++,o.directories+=1,re("archive.uncompressed",o.uncompressedBytes),e.onFileBytes?.(o.uncompressedBytes),yield ct({t:"end"}),h("parallelFragments",t.groups.length),h("frameEstimatedBytes",t.estimatedBytes),h("frameConcurrencyLimit",V),h("frameConcurrencyMax",K),h("deferredHardlinks",o.hardlinks),h("framedArchive",!0),h("frameWorkerCpuMs",u),h("frameOrderWaitMaxBytes",f),h("frameSpoolWrittenBytes",l),h("frameSpoolReadBytes",w),h("frameSpoolMaxBytes",k),h("frameSpoolSamples",g),h("frameSpoolMaxHeapUsedBytes",m),h("frameSpoolMaxArrayBuffersBytes",y),h("frameSpoolMaxExternalBytes",L),h("frameSpoolMaxRssBytes",A),h("frameSpoolMaxReadChunkBytes",F),h("frameSpoolFragmentBytes",M),e.onStats?.(o)}finally{for(let O of a)if(O.child&&O.child.exitCode===null)O.child.kill("SIGKILL");Ai(n,{recursive:!0,force:!0})}}se();Ze();class Mi{buffer=Buffer.alloc(0);iterator;constructor(e,t){this.iterator=async function*(){if(e.byteLength>0)yield e;yield*t}()[Symbol.asyncIterator]()}async read(e){while(this.buffer.byteLength<e){let r=await this.iterator.next();if(r.done)throw Error(`Framed archive ended ${e-this.buffer.byteLength} bytes early`);this.buffer=Buffer.concat([this.buffer,Buffer.from(r.value)])}let t=this.buffer.subarray(0,e);return this.buffer=this.buffer.subarray(e),t}async*take(e){let t=e;while(t>0){if(this.buffer.byteLength===0){let n=await this.iterator.next();if(n.done)throw Error(`Framed archive ended ${t} bytes early`);this.buffer=Buffer.from(n.value)}let r=Math.min(t,this.buffer.byteLength);yield this.buffer.subarray(0,r),this.buffer=this.buffer.subarray(r),t-=r}}async drain(){this.buffer=Buffer.alloc(0);while(!(await this.iterator.next()).done);}}async function Po(e){let t=await e.read(8),r=t.readUInt32LE(0);if(r<407710288||r>407710303)throw Error(`Expected a skippable frame, got magic 0x${r.toString(16)}`);let n=t.readUInt32LE(4);if(n>16777216)throw Error(`Framed archive metadata is too large: ${n} bytes`);let i=await e.read(n);return JSON.parse(i.toString("utf8"))}async function Do(e,t){let r=Rt("zstd");if(!r)throw Error("Frame is not zstd compressed");let n=(async()=>{for await(let i of r)re("decompressed",i.byteLength),await t.write(i)})();n.catch((i)=>r.destroy(i));try{for await(let i of e)if(!r.write(i))await Xe(r);r.end(),await n}catch(i){throw r.destroy(i),await n.catch(()=>{return}),i}}async function Oi(e,t,r){let n=new Mi(e,t);while(!0){let i=await Po(n);if(i.t==="f"){if(typeof i.n!=="number"||i.n<0)throw Error("Framed archive has an invalid frame length");await Do(n.take(i.n),r);continue}if(i.t==="FCA")continue;await n.drain();return}}ge();import{createHash as Io}from"node:crypto";import{accessSync as Uo,constants as Wo,statSync as zo}from"node:fs";import*as Ri from"node:path";function Ho(e){let t=globalThis.Bun?.CryptoHasher;if(t)try{return new t("sha256").update(e).digest("hex")}catch{}return Io("sha256").update(e).digest("hex")}function dt(e,t,r=!1,n=process.platform){let i=e.slice();if(t)i.push(t);if(n==="win32"&&!r)i.push("windows-only");return i.push(bn),Ho(i.join("|"))}function $o(e){let t=process.env.PATH??"",r=process.platform==="win32"?";":":",n=process.platform==="win32"?(process.env.PATHEXT??".EXE;.CMD;.BAT;.COM").split(";"):[""];for(let i of t.split(r)){if(!i)continue;for(let s of n){let a=Ri.join(i,`${e}${s}`);try{if(!zo(a).isFile())continue;if(process.platform!=="win32")Uo(a,Wo.X_OK);return a}catch{}}}return}function qt(){let e=(process.env.FAST_CACHE_COMPRESSION??"").trim().toLowerCase();if(e==="gzip")return"gzip";if(e==="zstd"||e==="zstd-without-long")return"zstd-without-long";let t=globalThis.Bun?.which;if(typeof t==="function")try{if(t("zstd"))return"zstd-without-long";return"gzip"}catch{}return $o("zstd")?"zstd-without-long":"gzip"}ge();ye();Ce();Ce();ge();ye();se();function ut(e){return new Promise((t)=>setTimeout(t,e))}function Fi(e){if(process.platform==="win32"||process.env.FAST_CACHE_PRECONNECT==="0")return;let t=globalThis.fetch;if(!t||typeof t.preconnect!=="function")return;try{let r=t.preconnect(e);if(r&&typeof r.catch==="function")r.catch(()=>{return})}catch{}}function lt(e){return e===429||e===502||e===503||e===504||e>=500}var me={requests:0,retries:0,status429:0,status503:0};function Bi(e,t){if(me.requests++,e===429)me.status429++;if(e===503)me.status503++;if(t)me.retries++}function Pi(e,t){return`${e.endsWith("/")?e:`${e}/`}${t}`}async function ft(e,t,r={}){let n=r.attempts??Sn,i=r.delayMs??_n,s;for(let a=1;a<=n;a++){let o=new Headers(t.headers);if(o.set("User-Agent",je),r.token)o.set("Authorization",`Bearer ${r.token}`);for(let[c,u]of Object.entries(r.headers??{}))o.set(c,u);try{let c=await fetch(e,{...t,headers:o,signal:r.signal});Bi(c.status,!c.ok&&a<n&&lt(c.status));let u=await c.text(),d;try{d=u?JSON.parse(u):{}}catch{d={}}if(c.ok)return{status:c.status,headers:c.headers,body:d,text:u};let f=d.message??d.msg??u??`Cache service responded with ${c.status}`;if(a<n&&lt(c.status)){Q(`HTTP ${c.status} from ${e}; retrying in ${i} ms`),await ut(i),s=new j(f,c.status);continue}throw new j(f,c.status)}catch(c){if(c instanceof j&&!lt(c.statusCode??0))throw c;if(s=c,a<n){Q(`Request to ${e} failed: ${c.message}; retrying`),await ut(i);continue}throw c}}throw s instanceof Error?s:Error(String(s))}function Ko(e,t,r,n){return{async*[Symbol.asyncIterator](){let i=!1;try{while(!0){let s,a=new Promise((u,d)=>{s=setTimeout(()=>{r.abort(),d(Error(`Download made no progress for ${t} ms`))},t)}),o;try{o=await Promise.race([e.next(),a])}finally{if(s)clearTimeout(s)}if(o.done){i=!0;return}let c=o.value instanceof Uint8Array?o.value:new Uint8Array(o.value);if(c.byteLength===0)continue;n(c),yield c}}finally{if(!i){r.abort();try{await e.return?.()}catch{}}}}}}async function _t(e,t,r,n={}){let i=t.headers.get("content-length"),s=i?parseInt(i,10):void 0,a=t.body;if(!a)throw new j("Download response has no body",t.status);let o=a[Symbol.asyncIterator](),c=n.idleTimeoutMs??3e4,u=n.onChunk??(()=>{return}),d=0,f=new Uint8Array(0);while(f.byteLength<4){let l,w=new Promise((m,y)=>{l=setTimeout(()=>{r.abort(),y(Error(`Download made no progress for ${c} ms`))},c)}),k;try{k=await Promise.race([o.next(),w])}finally{if(l)clearTimeout(l)}if(k.done)break;let g=k.value instanceof Uint8Array?k.value:new Uint8Array(k.value);if(g.byteLength===0)continue;d+=g.byteLength,u(g),f=f.byteLength?Buffer.concat([f,g]):g}let p=Ko(o,c,r,(l)=>{d+=l.byteLength,u(l)});if(f.byteLength>0)pe("downloadFirstChunk");return{status:t.status,contentLength:s,first:f,rest:p,bytesRead:()=>d,url:e}}async function jt(e,t={}){let r=new AbortController,n=()=>r.abort();t.signal?.addEventListener("abort",n,{once:!0});let i=new Headers(t.headers);i.set("User-Agent",je);let s;pe("downloadRequestStart");try{s=await fetch(e,{method:"GET",headers:i,redirect:"follow",signal:r.signal})}catch(a){throw t.signal?.removeEventListener("abort",n),a}if(pe("downloadResponseHeaders"),!s.ok){let a=await s.text().catch(()=>"");throw t.signal?.removeEventListener("abort",n),new j(a||`Download failed with ${s.status}`,s.status)}return _t(e,s,r,{idleTimeoutMs:t.idleTimeoutMs,onChunk:(a)=>re("download",a.byteLength)})}function Vo(e){let t=0;for(let r of e)t+=r.byteLength;return t}function Yo(e,t){let r=e.slice(),n=0;return new ReadableStream({pull(i){while(n<r.length){let s=r[n++];if(s.byteLength>0){i.enqueue(s);return}}if(t)t.settled=!0;i.close()},cancel(){if(t)t.settled=!0}})}function Di(e,t,r){if(t===0){if(r)r.settled=!0;return{body:new Uint8Array(0)}}return{body:Yo(e,r),duplex:"half"}}class Ii{blockSize;capacity;free=[];allocated=0;constructor(e,t){this.blockSize=e;this.capacity=t}acquire(){let e=this.free.pop();if(e)return e;if(this.allocated>=this.capacity)throw Error(`Upload buffer pool exhausted (${this.capacity} blocks of ${this.blockSize} bytes)`);return this.allocated++,Buffer.allocUnsafe(this.blockSize)}release(e){this.free.push(e)}stats(){return{capacity:this.capacity,allocated:this.allocated,free:this.free.length}}}class $r{blockSize;parts=[];used=0;pooled;mode;pool;copiedBytes=0;ownedBytes=0;compactedBytes=0;quarantined=0;constructor(e,t){this.blockSize=e;this.pool=new Ii(e,t+1)}get pending(){return this.used}append(e,t,r,n){if(this.used===0&&this.mode===void 0)this.mode=n?"owned":"pooled";let i=e.subarray(t,t+r);if(this.mode==="owned"){if(n)if(e.buffer.byteLength>r*2)i=Buffer.from(i),this.compactedBytes+=r;else this.ownedBytes+=r;else i=Buffer.from(i),this.copiedBytes+=r;this.parts.push(i)}else{let s=this.pooled;if(!s)s=this.pool.acquire(),this.pooled=s;s.set(i,this.used),this.copiedBytes+=r}this.used+=r}take(){if(this.used===0)return;if(this.pooled)this.parts.push(this.pooled.subarray(0,this.used));let e={parts:this.parts,size:this.used,pooled:this.pooled};return this.parts=[],this.used=0,this.pooled=void 0,e}release(e,t=!0){if(e.parts.length=0,e.pooled){if(t)this.pool.release(e.pooled);else this.quarantined++;e.pooled=void 0}}stats(){let e=this.pool.stats();return{uploadBufferPoolCapacity:e.capacity,uploadBufferPoolAllocated:e.allocated,uploadBufferPoolQuarantined:this.quarantined,uploadSinkCopiedBytes:this.copiedBytes,uploadSinkOwnedBytes:this.ownedBytes,uploadSinkCompactedBytes:this.compactedBytes}}}async function Hr(e,t,r,n,i){let s=Array.isArray(t)?t:void 0,a=s?Vo(s):t.byteLength,o=4,c;for(let u=1;u<=4;u++){let d=s&&a>0?{settled:!1}:void 0;try{let f={method:"PUT",headers:{...r,"Content-Length":String(a)},signal:n.signal};if(s){let w=Di(s,a,d);if(f.body=w.body,w.duplex)f.duplex=w.duplex}else f.body=t;let p;try{p=await fetch(e,f)}finally{if(d&&!d.settled&&i)i.settled=!1}if(Bi(p.status,!p.ok&&u<4&&lt(p.status)),p.ok){re("upload",a),n.onUploaded?.(a),await p.arrayBuffer().catch(()=>{return});return}let l=await p.text().catch(()=>"");if(u<4&&lt(p.status)){await ut(250*u),c=new j(l||`Upload failed with ${p.status}`,p.status);continue}throw new j(l||`Upload failed with ${p.status}`,p.status)}catch(f){if(c=f,n.signal?.aborted)throw f;if(u<4){await ut(250*u);continue}throw f}}throw c instanceof Error?c:Error(String(c))}function Go(e){return Buffer.from(e.toString(16).padStart(16,"0"),"ascii").toString("base64")}function Ni(e,t){let r=new URL(e);for(let[n,i]of Object.entries(t))r.searchParams.set(n,i);return r.toString()}class Kr{url;blockSize;concurrency;signal;startedAt;builder;index=0;ids=[];inflight=new Set;startedBlocks=!1;totalSize=0;uploadRequestMs=0;firstUploadAt;failure;constructor(e,t={}){this.url=e,this.blockSize=Math.max(4194304,t.blockSize??33554432),this.concurrency=Math.max(1,t.concurrency??6),this.signal=t.signal,this.startedAt=t.startedAt,this.builder=new $r(this.blockSize,this.concurrency);try{let r=new URL(e);h("uploadHost",r.hostname)}catch{}Fi(this.url)}async write(e,t={}){this.totalSize+=e.byteLength;let r=t.owned===!0,n=0;while(n<e.byteLength){let i=Math.min(e.byteLength-n,this.blockSize-this.builder.pending);if(this.builder.append(e,n,i,r),n+=i,this.builder.pending===this.blockSize)await this.flushBlock()}}async flushBlock(){let e=this.builder.take();if(!e)return;this.startedBlocks=!0;let t=this.index++,r=Go(t);this.ids.push(r);let n=Ni(this.url,{comp:"block",blockid:r});if(this.firstUploadAt===void 0)this.firstUploadAt=performance.now();let i=performance.now(),s={settled:!0},a;if(a=Hr(n,e.parts,{"x-ms-blob-type":"BlockBlob","x-ms-version":"2023-11-03","Content-Type":"application/octet-stream"},{signal:this.signal},s).then(()=>{this.builder.release(e,s.settled)},(o)=>{throw this.builder.release(e,!1),this.failure??=o,o}).finally(()=>{this.uploadRequestMs+=performance.now()-i,this.inflight.delete(a)}),a.catch(()=>{return}),this.inflight.add(a),this.inflight.size>=this.concurrency)await Promise.race(this.inflight)}async finish(){if(!this.startedBlocks){let e=this.builder.take(),t=e?.parts??[];if(this.firstUploadAt===void 0)this.firstUploadAt=performance.now();let r=performance.now(),n=Buffer.concat(t),i={"x-ms-blob-type":"BlockBlob","x-ms-version":"2023-11-03","Content-Type":"application/octet-stream"};try{await Hr(this.url,n,i,{signal:this.signal})}finally{if(e)this.builder.release(e,!0)}this.uploadRequestMs+=performance.now()-r}else{await this.flushBlock();while(this.inflight.size>0){let n=(await Promise.allSettled([...this.inflight])).find((i)=>i.status==="rejected");if(n)throw n.reason}if(this.failure!==void 0)throw this.failure;let e='<?xml version="1.0" encoding="utf-8"?><BlockList>'+this.ids.map((r)=>`<Latest>${r}</Latest>`).join("")+"</BlockList>",t=Ni(this.url,{comp:"blocklist"});await Hr(t,Buffer.from(e,"utf8"),{"x-ms-version":"2023-11-03","Content-Type":"application/xml"},{signal:this.signal})}h("uploadRequestMs",this.uploadRequestMs),h("uploadBytes",this.totalSize),h("httpRequests",me.requests),h("httpRetries",me.retries),h("http429",me.status429),h("http503",me.status503);for(let[e,t]of Object.entries(this.builder.stats()))h(e,t);if(this.startedAt!==void 0&&this.firstUploadAt!==void 0)h("firstUploadMs",this.firstUploadAt-this.startedAt);return{size:this.totalSize}}}class Vr{url;chunkSize;concurrency;token;signal;builder;offset=0;inflight=new Set;totalSize=0;uploadRequestMs=0;failure;constructor(e,t={}){this.url=e,this.chunkSize=Math.max(1,t.uploadChunkSize??t.blockSize??33554432),this.concurrency=Math.max(1,t.concurrency??4),this.token=t.token,this.signal=t.signal,this.builder=new $r(this.chunkSize,this.concurrency),Fi(this.url)}async write(e,t={}){this.totalSize+=e.byteLength;let r=t.owned===!0,n=0;while(n<e.byteLength){let i=Math.min(e.byteLength-n,this.chunkSize-this.builder.pending);if(this.builder.append(e,n,i,r),n+=i,this.builder.pending===this.chunkSize)await this.flush()}}async flush(){let e=this.builder.take();if(!e)return;let t=e.size,r=this.offset,n=r+t-1;this.offset+=t;let i={"Content-Type":"application/octet-stream","Content-Range":`bytes ${r}-${n}/*`,"Content-Length":String(t)};if(this.token)i.Authorization=`Bearer ${this.token}`;let s={settled:!0},a;if(a=(async()=>{let o=performance.now(),c;for(let u=1;u<=3;u++){let d={settled:!1},f=Di(e.parts,t,d),p={method:"PATCH",headers:{...i,"User-Agent":je},body:f.body,signal:this.signal};if(f.duplex)p.duplex=f.duplex;let l;try{l=await fetch(this.url,p)}catch(k){if(!d.settled)s.settled=!1;if(c=k,this.signal?.aborted)throw k;if(u===3)throw k;await ut(250*u);continue}if(!d.settled)s.settled=!1;if(l.ok){re("upload",t),await l.arrayBuffer().catch(()=>{return}),this.uploadRequestMs+=performance.now()-o;return}let w=await l.text().catch(()=>"");if(c=new j(w||`Cache service responded with ${l.status} during upload chunk`,l.status),this.signal?.aborted)throw c;if(!lt(l.status)||u===3)throw c;await ut(250*u)}throw c instanceof Error?c:Error(String(c))})().then(()=>{this.builder.release(e,s.settled)},(o)=>{throw this.builder.release(e,!1),this.failure??=o,o}).finally(()=>{this.inflight.delete(a)}),a.catch(()=>{return}),this.inflight.add(a),this.inflight.size>=this.concurrency)await Promise.race(this.inflight)}async finish(){await this.flush();while(this.inflight.size>0){let t=(await Promise.allSettled([...this.inflight])).find((r)=>r.status==="rejected");if(t)throw t.reason}if(this.failure!==void 0)throw this.failure;h("uploadRequestMs",this.uploadRequestMs),h("uploadBytes",this.totalSize),h("httpRequests",me.requests),h("httpRetries",me.retries),h("http429",me.status429),h("http503",me.status503);for(let[e,t]of Object.entries(this.builder.stats()))h(e,t);return{size:this.totalSize}}}function Xt(e){let t=Tt();if(!t)throw Error("Cache Service Url not found, unable to restore cache.");return Pi(t,`_apis/artifactcache/${e}`)}var Yr="application/json;api-version=6.0-preview.1",Ui={version:"v1",async getCacheEntry(e,t,r,n,i){let s=[e,...t],a=dt(r,n,i),o=`cache?keys=${encodeURIComponent(s.join(","))}&version=${a}`,c=await ft(Xt(o),{method:"GET"},{token:Me(),headers:{Accept:Yr},attempts:2});if(c.status===204)return null;let u=c.body.archiveLocation;if(!u){let d=`Cache service responded with ${c.status}`;if(c.status===403&&c.text.includes("cache read denied:"))throw new j(c.text,c.status);throw Error(d)}return mt(u),{cacheKey:c.body.cacheKey??"",archiveLocation:u,version:a}}};async function Wi(e,t,r,n,i){let s=dt(t,r,n),a={key:e,version:s};if(i!==void 0)a.cacheSize=i;let o;try{o=await ft(Xt("caches"),{method:"POST",headers:{"Content-Type":"application/json",Accept:Yr},body:JSON.stringify(a)},{token:Me(),attempts:2})}catch(c){if(c instanceof j&&c.message.includes(An))throw new Oe(`Unable to reserve cache with key ${e}. More details: ${c.message}`);if(c instanceof j&&c.statusCode===400)throw new ce(c.message);if(c instanceof j&&c.statusCode!==void 0)throw new ce(`Unable to reserve cache with key ${e}, another job may be creating this cache.`);throw c}if(!o.body.cacheId)throw new ce(`Unable to reserve cache with key ${e}, another job may be creating this cache. More details: ${o.body.message??""}`);return{cacheId:o.body.cacheId,version:s}}async function zi(e,t){let r=await ft(Xt(`caches/${e}`),{method:"POST",headers:{"Content-Type":"application/json",Accept:Yr},body:JSON.stringify({size:t})},{token:Me(),attempts:2});if(r.status<200||r.status>=300)throw Error(`Cache service responded with ${r.status} during commit cache.`)}function Hi(e){return Xt(`caches/${e}`)}ge();ye();Ce();function Jo(e){let t=Tt();if(!t)throw Error("Cache Service Url not found, unable to restore cache.");return new URL(`/twirp/${En}/${e}`,t).href}async function Gr(e,t){return(await ft(Jo(e),{method:"POST",headers:{"Content-Type":"application/json",Accept:"application/json"},body:JSON.stringify(t)},{token:Me(),attempts:5,delayMs:3e3})).body}var $i={version:"v2",async getCacheEntry(e,t,r,n,i){let s=dt(r,n,i),a={key:e,version:s};if(t.length>0)a.restore_keys=t;let o;try{o=await Gr("GetCacheEntryDownloadURL",a)}catch(c){if(c instanceof j&&c.statusCode===403&&c.message.includes("cache read denied:"))throw c;throw c}if(!o.ok)return Q(`Cache not found for version ${s} of keys: ${[e,...t].join(", ")}`),null;if(!o.signed_download_url)throw Error("Cache not found.");return mt(o.signed_download_url),{cacheKey:o.matched_key||e,archiveLocation:o.signed_download_url,version:s}}};async function Ki(e,t,r,n){let i=dt(t,r,n),s;try{s=await Gr("CreateCacheEntry",{key:e,version:i})}catch(a){let o=a.message??"";if(o.includes("cache write denied:"))throw new Oe(`Unable to reserve cache with key ${e}. More details: ${o}`);if(a instanceof j)throw new ce(`Unable to reserve cache with key ${e}, another job may be creating this cache.`);throw new ce(`Unable to reserve cache with key ${e}.`)}if(!s.ok){let a=s.message??"";if(a.startsWith("cache write denied:"))throw new Oe(`Unable to reserve cache with key ${e}. More details: ${a}`);if(a)ae(`Cache reservation failed: ${a}`);throw new ce(`Unable to reserve cache with key ${e}, another job may be creating this cache.`)}if(!s.signed_upload_url)throw new ce(`Unable to reserve cache with key ${e}.`);return mt(s.signed_upload_url),{uploadUrl:s.signed_upload_url,version:i}}async function Vi(e,t,r){let n=await Gr("FinalizeCacheEntryUpload",{key:e,version:t,size_bytes:String(r)});if(!n.ok){if(n.message)throw new yt(n.message);throw Error(`Unable to finalize cache with key ${e}, another job may be finalizing this cache.`)}let i=parseInt(n.entry_id??"0",10);return Number.isFinite(i)?i:0}ge();ye();se();var Ct=1048576,qo=256*Ct,Ji=32;function Yi(e){let t=e?/^bytes\s+(\d+)-(\d+)\/(\d+)$/.exec(e.trim()):null;if(!t)throw Error("Range response has a missing or malformed Content-Range header");let r=Number(t[1]),n=Number(t[2]),i=Number(t[3]);if(!Number.isSafeInteger(r)||!Number.isSafeInteger(n)||!Number.isSafeInteger(i))throw Error("Range response has a non-numeric Content-Range header");if(n<r||i<=n)throw Error(`Range response has an invalid Content-Range ${r}-${n}/${i}`);return{start:r,end:n,total:i}}function jo(e,t,r,n){if(n>50)return Math.min(t,e+1);if(r>100&&r>n*2)return Math.max(2,e-1);return e}function Xo(e){let t=Number(process.env.FAST_CACHE_RANGE_BLOCK_BYTES);if(Number.isInteger(t)&&t>=65536&&t<=128*Ct)return t;return e>=8?8*Ct:4*Ct}function Zo(e){if(e===void 0)return 1;let t=Number(e);return Number.isInteger(t)&&t>=1&&t<=Ji?t:1}function qi(e=process.env,t=process.platform){let r=e.FAST_CACHE_DOWNLOAD_CONCURRENCY;if(r!==void 0)return Zo(r);if(Mt(e,t))return 16;if(pn(e,t))return 8;if(gn(e,t))return 8;return 1}function ji(e){try{let t=new URL(e);return t.protocol==="https:"&&t.hostname.endsWith(".blob.core.windows.net")}catch{return!1}}function Gi(e,t,r,n,i,s){let a={Range:`bytes=${t}-${r}`,"Accept-Encoding":"identity","User-Agent":je};if(n)a["If-Match"]=n;let o=setTimeout(()=>i.abort(),s);return fetch(e,{method:"GET",headers:a,redirect:"follow",signal:i.signal}).finally(()=>clearTimeout(o))}async function Xi(e,t={}){let r=t.idleTimeoutMs??3e4,n=Math.min(Ji,Math.max(1,Math.floor(t.concurrency??1))),i=Math.max(1,Math.floor(t.blockBytes??Xo(n))),s=(()=>{let b=Number(process.env.FAST_CACHE_RANGE_WINDOW_BYTES);if(Number.isInteger(b)&&b>=i&&b<=1024*Ct)return b;return Math.min(qo,Math.max(i,n*i))})(),a=new AbortController,o=()=>a.abort();t.signal?.throwIfAborted(),t.signal?.addEventListener("abort",o,{once:!0});let c=0,u=(b)=>{c+=b.byteLength,re("download",b.byteLength)},d=async()=>(t.signal?.removeEventListener("abort",o),a.abort(),jt(e,{idleTimeoutMs:r,signal:t.signal})),f=ie(),p=performance.now(),l=f?[]:null,w=(b,_)=>{if(!l)return;l[b]={index:b,..._}},k=()=>Math.round((performance.now()-p)*10)/10;pe("downloadRequestStart");let g=await Gi(e,0,i-1,void 0,a,r);if(pe("downloadResponseHeaders"),l)w(0,{bytes:0,startMs:0,headersMs:k(),firstChunkMs:null,bodyDoneMs:null,yieldMs:null,consumerWaitMs:null});if(g.status===200)return _t(e,g,a,{idleTimeoutMs:r,onChunk:u});if(g.status!==206)return d();let m;try{m=Yi(g.headers.get("content-range"))}catch(b){throw a.abort(),t.signal?.removeEventListener("abort",o),b}let y=m.total,L=Math.min(i,y)-1;if(m.start!==0||m.end!==L)throw a.abort(),t.signal?.removeEventListener("abort",o),Error(`Range response ${m.start}-${m.end} does not match 0-${L}/${y}`);let A=g.headers.get("content-length");if(A!==null&&Number(A)!==m.end-m.start+1)throw a.abort(),t.signal?.removeEventListener("abort",o),Error("Range response Content-Length does not match Content-Range");let F=g.headers.get("etag");if(!F||F.startsWith("W/"))return d();let M=Math.ceil(y/i),T=L+1,V=(()=>{let b=y-T;if(b<=0||M>=n)return i;let _=Math.ceil(b/n),v=65536;return Math.max(v,Math.min(i,Math.ceil(_/v)*v))})(),W=T>=y?0:Math.ceil((y-T)/V),K=Math.max(1,Math.min(n,W||1,Math.floor(s/V)||1)),U=new Map,J=1,Y,O=!1,H=(b)=>{if(Y!==void 0||O)return;let _=b===1?T:T+(b-1)*V,v=Math.min(_+V,y)-1,C=v-_+1;if(l)w(b,{bytes:C,startMs:k(),headersMs:null,bodyDoneMs:null,yieldMs:null,consumerWaitMs:null,consumerWaitStartMs:null});let x=(async()=>{let z=await Gi(e,_,v,F,a,r);if(l&&l[b])l[b].headersMs=k();if(z.status===412)throw Error("ETag changed while downloading; range request rejected");if(z.status===200)throw Error("Server ignored the Range header on a subsequent request");if(z.status!==206)throw new j(`Range request failed with ${z.status}`,z.status);let q=Yi(z.headers.get("content-range"));if(q.start!==_||q.end!==v)throw Error(`Range response ${q.start}-${q.end} does not match requested ${_}-${v}`);if(q.total!==y)throw Error(`Range response total ${q.total} does not match ${y}`);if(z.headers.get("etag")!==F)throw Error("ETag changed while downloading");let Ee=z.headers.get("content-length");if(Ee!==null&&Number(Ee)!==C)throw Error("Range response Content-Length does not match Content-Range");let we=await _t(e,z,a,{idleTimeoutMs:r}),Se=new Uint8Array(C),ke=0,_e=(De)=>{if(ke+De.byteLength>C)throw Error(`Range ${b} exceeded the expected ${C} bytes`);Se.set(De,ke),ke+=De.byteLength};if(we.first.byteLength>0)_e(we.first);for await(let De of we.rest)_e(De);if(ke!==C)throw Error(`Range ${b} ended after ${ke} of ${C} bytes`);if(b===W)pe("downloadNetworkLastByte");if(l&&l[b])l[b].bodyDoneMs=k();return Se})();x.catch((z)=>{if(Y===void 0)Y=z;a.abort()}),U.set(b,x)},X=(b)=>{while(Y===void 0&&!O&&J<=W&&U.size<b)H(J++)},D;try{if(D=await _t(e,g,a,{idleTimeoutMs:r,onChunk:u}),l&&l[0])l[0].firstChunkMs=k()}catch(b){throw a.abort(),t.signal?.removeEventListener("abort",o),Y??b}let le=m.end-m.start+1;if(l&&l[0])l[0].bytes=le;if(D.first.byteLength>le)throw a.abort(),t.signal?.removeEventListener("abort",o),Error(`Initial range exceeded the expected ${le} bytes`);let R=process.env.FAST_CACHE_ADAPTIVE_DOWNLOAD!=="0",S=K;X(S-1);let E=async function*(b,_,v){let C=0;for await(let x of b){if(C+=x.byteLength,C>_)throw Error(`${v} exceeded the expected ${_} bytes`);yield x}if(C!==_)throw Error(`${v} ended after ${C} of ${_} bytes`)},N={[Symbol.asyncIterator](){return async function*(){try{try{if(yield*E(D.rest,le-D.first.byteLength,"Initial range"),l&&l[0])l[0].bodyDoneMs=k(),l[0].yieldMs=k(),l[0].consumerWaitMs=0}catch(_){throw Y??_}X(S);let b=performance.now();for(let _=1;_<=W;_++){let v=U.get(_);if(!v)throw Y??Error("Range request was not started");let C=performance.now();if(l&&l[_])l[_].consumerWaitStartMs=k();let x;try{x=await v}catch(Ee){throw Y??Ee}let z=performance.now()-C;if(l&&l[_])l[_].consumerWaitMs=Math.round(z*10)/10,l[_].yieldMs=k();let q=C-b;if(R)S=jo(S,K,q,z);U.delete(_),X(S),u(x),b=performance.now(),yield x}}finally{if(h("downloadWindowFinal",S),l)h("downloadRangeEvents",l),h("downloadRangeCount",l.length);if(O=!0,t.signal?.removeEventListener("abort",o),U.size)a.abort(),await Promise.allSettled(U.values()),U.clear()}}()}};return{status:206,contentLength:y,first:D.first,rest:N,bytesRead:()=>c,url:e,concurrency:K}}import{spawn as ec}from"node:child_process";import{lstatSync as tc,statSync as rc}from"node:fs";import*as Zt from"node:path";var Zi=`#!/usr/bin/env python3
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
`;var nc=8,ic=4096,sc=117440512,ac=750,oc={PATH:"/usr/sbin:/usr/bin:/sbin:/bin",LC_ALL:"C"},cc=(e,t,r)=>ec(e,t,r);function dc(e){let t=e.trim();if(!/^\d+$/.test(t))return 0;let r=Number(t);return Number.isSafeInteger(r)&&r<=sc?r:0}function Qi(e,t={}){let r=t.env??process.env;if(r.FAST_CACHE_INODE_PREFETCH!=="1"||r.GITHUB_ACTIONS!=="true"||r.RUNNER_ENVIRONMENT!=="github-hosted"||(t.platform??process.platform)!=="linux"||(t.arch??process.arch)!=="x64"||!(t.bun??typeof Bun<"u"))return;let n=new Set;for(let y of e){if(n.size>=nc)break;n.add(Zt.resolve(y))}if(n.size===0)return;let i,s,a,o,c,u="",d=0,f=!1,p=!1,l=t.rootDev,w=(y,L=!1)=>{if(p)return;if(p=!0,c!==void 0)clearTimeout(c);if(L){try{i?.kill("SIGTERM")}catch{}try{i?.unref?.()}catch{}i?.stdin?.destroy(),i?.stdout?.destroy()}a?.(y)},k=()=>{if(i)return;let y;try{y=(t.spawn??cc)("/usr/bin/sudo",["-n","--","/usr/bin/python3","-I","-S","-c",Zi],{cwd:"/",env:oc,shell:!1,stdio:["pipe","pipe","ignore"]})}catch{p=!0,s=Promise.resolve(0);return}i=y,s=new Promise((L)=>{a=L}),y.on("error",()=>w(0)),y.on("close",(L)=>w(L===0?dc(u):0)),y.stdin?.on("error",()=>w(0,!0)),y.stdin?.on("drain",()=>{f=!1}),y.stdout?.on("error",()=>w(0,!0)),y.stdout?.on("data",(L)=>{if(u.length<32)u+=String(L)})};return{created:(y)=>{if(o||p||f||d>=ic)return;let L=y;if(!n.has(L)&&!n.has(Zt.dirname(L)))return;let A;try{A=tc(L),l??=rc("/").dev}catch{return}if(A.isSymbolicLink()||!A.isDirectory())return;if(A.dev!==l||!Number.isSafeInteger(A.ino)||A.ino<=0)return;if(k(),!i?.stdin)return;try{f=!i.stdin.write(`${A.ino}
`),d++}catch{w(0,!0)}},stop:()=>{if(o)return o;if(!i||!s)return o=Promise.resolve(0);try{i.stdin?.end()}catch{w(0,!0)}if(!p)c=setTimeout(()=>w(0,!0),t.timeoutMs??ac);return o=s}}}function qr(e){e.release?.()}function lc(e){if(!e||e.length===0)throw new oe("Path Validation Error: At least one directory or file path is required")}function uc(e){if(e.length>512)throw new oe(`Key Validation Error: ${e} cannot be larger than 512 characters.`);if(!/^[^,]*$/.test(e))throw new oe(`Key Validation Error: ${e} cannot contain commas.`)}function ts(e,t){let r=Qt.resolve(t),n=e.filter((i)=>!/[*?[]/.test(i));return Or(n,r).filter((i)=>i!==r&&i!==Qt.parse(i).root)}function fc(e,t,r=process.env,n=process.platform){if(n!=="linux")return[];let i=r.FAST_CACHE_NOATIME;if(!(i==="1"||i===void 0&&Mt(r,n)))return[];return ts(e,t)}var hc=16777216,mc=67108864,pc=100;function gc(e){return e.bun&&e.platform==="linux"&&e.arch==="x64"&&e.concurrency===8&&e.contentLength!==void 0&&e.contentLength>=hc&&e.contentLength<=mc&&e.format==="zstd"&&e.framed&&e.connectMs<=pc}function yc(e,t){let r={connectStart:t,waitMs:0,lastByteAt:performance.now()};return{rest:{[Symbol.asyncIterator](){let i=e[Symbol.asyncIterator]();return{async next(){let s=performance.now();try{let a=await i.next();if(a.done)r.eofAt=performance.now(),be("downloadEof");else r.lastByteAt=performance.now();return a}finally{r.waitMs+=performance.now()-s}},async return(s){if(i.return)return i.return(s);return{value:void 0,done:!0}},async throw(s){if(i.throw)return i.throw(s);throw s}}}},timing:r}}function wc(e){let t=Jt.byteLength,r=e.contentLength===void 0?void 0:e.contentLength-t;if(e.first.byteLength>=t)return{...e,first:e.first.subarray(t),contentLength:r};let n=t-e.first.byteLength,i={[Symbol.asyncIterator](){return async function*(){for await(let s of e.rest){if(n>0){if(s.byteLength<=n){n-=s.byteLength,qr(s);continue}let a=s.release,o=s.subarray(n);if(a)o.release=a;n=0,yield o;continue}yield s}}()}};return{...e,first:new Uint8Array(0),rest:i,contentLength:r}}function es(e){if(h("bodyWaitMs",e.waitMs),e.lastByteAt!==void 0)h("bodyLastMs",e.lastByteAt-e.connectStart);if(e.eofAt!==void 0)h("finishAfterBodyMs",performance.now()-e.eofAt)}async function kc(e,t){let r=performance.now(),n=0,i=e.first.byteLength;if(e.first.byteLength>0){let o=performance.now();await t.write(e.first),n+=performance.now()-o,qr(e.first)}for await(let o of e.rest){i+=o.byteLength;let c=performance.now();await t.write(o),n+=performance.now()-c,qr(o)}if(e.contentLength!==void 0&&i!==e.contentLength)throw Error(`Incomplete download. Expected ${e.contentLength} bytes, got ${i}`);let a=performance.now()-r;return re("decompressed",i),{downloadMs:a,extractMs:n}}async function bc(e,t,r,n,i=!1){let s=Rt(t,i);if(!s)return{...await kc(e,r),decompressMs:0};let a=performance.now(),o=0,c=0,u=0,d=e.first.byteLength,f=(async()=>{for await(let l of s){u+=l.byteLength,re("decompressed",l.byteLength);let w=performance.now();await r.write(l),c+=performance.now()-w}})();f.catch((l)=>s.destroy(l));try{let l=e.first;if(l.byteLength>0){let w=performance.now(),k=l.release;if(!(k?s.write(l,k):s.write(l)))await Xe(s);o+=performance.now()-w}for await(let w of e.rest){n?.throwIfAborted(),d+=w.byteLength;let k=performance.now(),g=w.release;if(!(g?s.write(w,g):s.write(w)))await Xe(s);o+=performance.now()-k}if(s.end(),await f,e.contentLength!==void 0&&d!==e.contentLength)throw Error(`Incomplete download. Expected ${e.contentLength} bytes, got ${d}`)}catch(l){throw s.destroy(l),await f.catch(()=>{return}),l}let p=performance.now()-a;return h("decompressedBytes",u),{downloadMs:p,extractMs:c,decompressMs:o}}function Jr(e){let t=e;if(t.name==="HttpError"&&typeof t.statusCode==="number"&&t.statusCode>=500)pt(`Failed to restore: ${t.message}`);else ae(`Failed to restore: ${t.message??String(e)}`)}async function rs(e,t,r=[],n={},i=!1){be("restoreCacheStart"),lc(e);let s=qe();if(!wn(s)){Z(`Cache restore skipped: the effective cache-mode '${s}' does not permit reads.`),Q(`Skipped restore for paths [${e.join(", ")}] with primary key '${t}'.`);return}let a=[t,...r];if(a.length>10)throw new oe("Key Validation Error: Keys are limited to a maximum of 10.");for(let m of a)uc(m);let o=Je();Q(`Cache service version: ${o}`);let c=qt(),u=o==="v2"?$i:Ui,d;be("lookupStart"),te("restore.lookup");try{d=await u.getCacheEntry(t,r,e,c,i)}catch(m){let y=m.message??"";if(y.includes(Cn)){Jr(new lr(y));return}Jr(m);return}finally{ee("restore.lookup"),be("lookupEnd")}if(!d){Q(`Cache not found for version of keys: ${a.join(", ")}`);return}try{h("downloadHost",new URL(d.archiveLocation).hostname)}catch{}if(o==="v2")if(d.cacheKey!==t)Z(`Cache hit for restore-key: ${d.cacheKey}`);else Z(`Cache hit for: ${d.cacheKey}`);if(n.lookupOnly)return Z("Lookup only - skipping download"),d.cacheKey;let f=nt(),p=Or(e,f),l=fc(e,f),w,k=new Lr({destination:f,allowedRoots:p,noatimeRoots:l,onDirectoryCreated:(m)=>w?.created(m),onFirstFileStart:()=>pe("firstFileStart"),onFirstFileOpen:()=>pe("firstFileOpen"),concurrency:parseInt(process.env.FAST_CACHE_EXTRACT_CONCURRENCY??"64",10),maxBufferedBytes:parseInt(process.env.FAST_CACHE_MAX_BUFFERED_BYTES??String(134217728),10),onWarning:(m)=>Q(m)}),g;try{let m=performance.now();be("connectStart"),te("restore.connect");let y=parseInt(process.env.FAST_CACHE_SOCKET_TIMEOUT_MS??"30000",10),L=qi();g=L>1&&ji(d.archiveLocation)?await Xi(d.archiveLocation,{concurrency:L,idleTimeoutMs:y}):await jt(d.archiveLocation,{idleTimeoutMs:y}),ee("restore.connect"),be("connectEnd");let F=performance.now()-m;h("downloadMode",g.concurrency!==void 0?"ranges":"single"),h("downloadConcurrency",g.concurrency??1);let M=ie()?yc(g.rest,m):void 0,T=M?{...g,rest:M.rest}:g;if(h("downloadBytes",g.contentLength??0),g.contentLength!==void 0)Z(`Cache Size: ~${Math.round(g.contentLength/1048576)} MB (${g.contentLength} B)`);if(g.first.byteLength===0)throw Error("Downloaded cache archive is empty");if(process.env.FAST_CACHE_INODE_PREFETCH==="1")w=Qi(ts(e,f));let W=Mn(g.first),K=zr(g.first),U=Li(g.first),J=U&&!K?wc(T):T;if(U&&process.env.FAST_CACHE_FAST_TAR!=="0")k.setFastTar(!0);k.setArchiveBytes(g.contentLength);let Y=K&&typeof Bun>"u",O=!Y&&gc({bun:typeof Bun<"u",platform:process.platform,arch:process.arch,concurrency:g.concurrency,contentLength:g.contentLength,format:W,framed:K,connectMs:F});if(h("pipelinedZstd",O),Y){be("extractStart"),te("restore.extract"),await Oi(T.first,T.rest,k);let D=await k.finish();if(M)es(M.timing);return ee("restore.extract",{meta:{format:W,framed:!0}}),h("entries",D.entries),h("files",D.files),h("directories",D.directories),h("symlinks",D.symlinks),h("hardlinks",D.hardlinks),h("peakExtractBuffer",D.maxBufferedBytes),h("inlineNativeFiles",D.inlineNativeFiles),h("noatimeRoots",D.noatimeRoots),Z("Cache restored successfully"),d.cacheKey}be("extractStart"),te("restore.extract");let H=await bc(J,W,k,void 0,O),X=await k.finish();if(M)es(M.timing);if(ee("restore.extract",{meta:{format:W,downloadMs:H.downloadMs,decompressMs:H.decompressMs,extractorMs:H.extractMs}}),h("entries",X.entries),h("files",X.files),h("directories",X.directories),h("symlinks",X.symlinks),h("hardlinks",X.hardlinks),h("peakExtractBuffer",X.maxBufferedBytes),K)h("inlineNativeFiles",X.inlineNativeFiles);if(h("noatimeRoots",X.noatimeRoots),h("openFileHandles",k.openFileHandles),k.openFileHandles>0)ae(`${k.openFileHandles} file handle(s) were left open`);return Z("Cache restored successfully"),d.cacheKey}catch(m){await k.finish().catch(()=>{return}),Jr(m);return}finally{if(w){let m=await w.stop().catch(()=>0);if(h("inodePrefetchBytes",m),!m)Q("No inode table prefetch advice was issued")}}}Ce();ge();ye();se();Yt();se();import{closeSync as vc,constants as is,lstatSync as Ec,openSync as Sc,readdirSync as _c,readSync as Cc}from"node:fs";import*as ss from"node:path";import{constants as Ac,zstdCompressSync as xc}from"node:zlib";var Lc=1048576,Tc=8388608,Mc=is.O_NOFOLLOW??0;function er(e,t){let r=process.env[e];if(r===void 0)return t;let n=Number(r);return Number.isFinite(n)&&n>0?n:t}function tr(e,t={}){return{enabled:!1,level:3,threads:"default",skipped:e,entriesScanned:0,observedBytes:0,largeFileFraction:0,sampledFiles:0,sampleBytes:0,ratioL1:1,ratioL3:1,compressMsL1:0,compressMsL3:0,predictedMsL1:0,predictedMsL3:0,scanMs:0,readMs:0,compressMs:0,totalMs:0,truncated:!1,...t}}function ns(e,t){if(e.length===0)return{bytes:0,ms:0};let r=e.length===1?e[0]:Buffer.concat(e),n=performance.now();return{bytes:xc(r,{params:{[Ac.ZSTD_c_compressionLevel]:t}}).byteLength,ms:performance.now()-n}}function as(e){if(process.env.FAST_CACHE_ADAPTIVE_COMPRESSION==="0")return tr("disabled");if(e.length===0)return tr("no-roots");let t=Math.floor(er("FAST_CACHE_ADAPTIVE_SCAN_LIMIT",1024)),r=Math.max(1,Math.floor(er("FAST_CACHE_ADAPTIVE_SAMPLE_FILES",8))),n=Math.max(4096,Math.floor(er("FAST_CACHE_ADAPTIVE_SAMPLE_BYTES",131072))),i=er("FAST_CACHE_ADAPTIVE_UPLOAD_MBPS",60),s=performance.now(),a=performance.now(),o=[],c=[...e].reverse(),u=0,d=0,f=0,p=!1;while(c.length>0&&u<t){let E=c.pop(),N;try{N=_c(E)}catch{continue}for(let b of N){if(u>=t){p=!0;break}let _=ss.join(E,b),v;try{v=Ec(_)}catch{continue}if(u++,v.isDirectory())c.push(_);else if(v.isFile()){if(o.push({path:_,size:v.size}),d+=v.size,v.size>=Lc)f+=v.size}}}if(c.length>0)p=!0;let l=performance.now()-a;if(o.length===0||d<Tc)return tr("small-or-empty",{entriesScanned:u,observedBytes:d,largeFileFraction:d?f/d:0,scanMs:l,totalMs:performance.now()-s,truncated:p});o.sort((E,N)=>N.size-E.size);let w=[];if(o.length<=r)w.push(...o);else{let E=Math.max(1,Math.ceil(r/2));for(let v=0;v<E;v++)w.push(o[v]);let N=r-w.length,b=E,_=o.length-b;for(let v=0;v<N&&_>0;v++){let C=b+Math.min(_-1,Math.floor((v+.5)*_/N));w.push(o[C])}}let k=performance.now(),g=[],m=0;for(let E of w){if(E.size<=0)continue;let N=[],b=E.size<=n?[0]:E.size<=n*3?[0,Math.max(0,E.size-n)]:[0,Math.floor(E.size/2-n/2),Math.max(0,E.size-n)],_=new Set,v=-1;try{v=Sc(E.path,is.O_RDONLY|Mc);for(let C of b){if(_.has(C)||C<0||C>=E.size)continue;_.add(C);let x=Math.min(n,E.size-C);if(x<=0)continue;let z=Buffer.allocUnsafe(x),q=0;try{while(q<x){let Ee=Cc(v,z,q,x-q,C+q);if(Ee<=0)break;q+=Ee}}catch{continue}if(q>0)N.push(q===z.length?z:z.subarray(0,q)),m+=q}}catch{}finally{if(v>=0)vc(v)}if(N.length>0)g.push({size:E.size,chunks:N,bytes:N.reduce((C,x)=>C+x.byteLength,0)})}let y=performance.now()-k;if(m===0||g.length===0)return tr("no-samples",{entriesScanned:u,observedBytes:d,largeFileFraction:d?f/d:0,scanMs:l,readMs:y,totalMs:performance.now()-s,truncated:p});let L=performance.now(),A=0,F=0,M=0,T=0,V=0;for(let E of g){let N=ns(E.chunks,1),b=ns(E.chunks,3);T+=N.ms,V+=b.ms;let _=Math.max(1,E.size);A+=N.bytes/E.bytes*_,F+=b.bytes/E.bytes*_,M+=_}let W=performance.now()-L,K=A/M,U=F/M,J=m/Math.max(T,.05),Y=m/Math.max(V,.05),O=i*1024*1024/1e3,H=Math.max(d/J,d*K/O),X=Math.max(d/Y,d*U/O),D=d?f/d:0,le=D>=.7;return{enabled:!0,level:U>=.95?1:3,threads:le?"all":"default",entriesScanned:u,observedBytes:d,largeFileFraction:D,sampledFiles:g.length,sampleBytes:m,ratioL1:K,ratioL3:U,compressMsL1:T,compressMsL3:V,predictedMsL1:H,predictedMsL3:X,scanMs:l,readMs:y,compressMs:W,totalMs:performance.now()-s,truncated:p}}function jr(e,t){if(!ie())return;if(!e){h("adaptiveCompression","disabled");return}if(h("adaptiveCompression",e.enabled?"sampled":e.skipped??"skipped"),h("adaptiveSamplingMs",e.totalMs),h("adaptiveScanMs",e.scanMs),h("adaptiveReadMs",e.readMs),h("adaptiveCompressMs",e.compressMs),h("adaptiveEntriesScanned",e.entriesScanned),h("adaptiveTruncated",e.truncated),h("adaptiveObservedBytes",e.observedBytes),h("adaptiveLargeFileFraction",e.largeFileFraction),h("adaptiveSampledFiles",e.sampledFiles),h("adaptiveSampleBytes",e.sampleBytes),e.enabled)h("adaptiveRatioL1",e.ratioL1),h("adaptiveRatioL3",e.ratioL3),h("adaptiveCompressMsL1",e.compressMsL1),h("adaptiveCompressMsL3",e.compressMsL3),h("adaptivePredictedMsL1",e.predictedMsL1),h("adaptivePredictedMsL3",e.predictedMsL3),h("adaptiveChosenLevel",e.level),h("adaptiveChosenThreads",e.threads);if(t)h("adaptiveCompressionMethod",t)}Ze();var Le=1048576;function Oc(e){if(!e||e.length===0)throw new oe("Path Validation Error: At least one directory or file path is required")}function Rc(e){if(e.length>512)throw new oe(`Key Validation Error: ${e} cannot be larger than 512 characters.`);if(!/^[^,]*$/.test(e))throw new oe(`Key Validation Error: ${e} cannot contain commas.`)}function Nc(e){let t=Number(process.env.CACHE_UPLOAD_CHUNK_SIZE),r=e;if(Number.isFinite(t)&&t>0)r=Math.min(128*Le,t*Le);return Math.max(1,r??32*Le)}function os(){let e=Number(process.env.CACHE_UPLOAD_CONCURRENCY);if(Number.isFinite(e)&&e>0)return Math.min(64,Math.floor(e));return 8}async function ds(e,t,r={},n=!1){return await Fc(e,t,r,n)}async function Fc(e,t,r,n){te("save.setup"),Oc(e),Rc(t);let i=qe();if(!kn(i))return Z(`Cache save skipped: the effective cache-mode '${i}' does not permit writes.`),Q(`Skipped save for paths [${e.join(", ")}] with key '${t}'.`),-1;let s=Je();Q(`Cache service version: ${s}`);let a=qt(),o=nt();ee("save.setup"),te("save.resolve");let c=await si(e,o);if(ee("save.resolve"),Q("Cache Paths:"),Q(JSON.stringify(c.names)),c.roots.length===0)throw Error("Path Validation Error: Path(s) specified in the action for caching do(es) not exist, hence no cache is being saved.");let u=performance.now(),d=-1,f={entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0};if(s==="v2"){let p=parseInt(process.env.FAST_CACHE_UPLOAD_BLOCK_SIZE??String(4*Le),10),l=Math.max(4*Le,Number.isFinite(p)?p:4*Le);te("save.reserve");let w=Ki(t,e,a,n),k=w.then((y)=>(ee("save.reserve"),new Kr(y.uploadUrl,{blockSize:l,concurrency:os(),startedAt:u}))),g=await cs(c.roots,o,a,k,(y)=>{f=y}),m=await w;te("save.finalize"),d=await Vi(t,m.version,g.size),ee("save.finalize"),Z(`Cache Size: ~${Math.round(g.size/Le)} MB (${g.size} B)`)}else{te("save.reserve");let p=await Wi(t,e,a,n);ee("save.reserve");let l=new Vr(Hi(p.cacheId),{token:Me(),uploadChunkSize:Nc(r.uploadChunkSize),concurrency:os()}),w=await cs(c.roots,o,a,l,(k)=>{f=k});te("save.commit"),await zi(p.cacheId,w.size),ee("save.commit"),Z(`Cache Size: ~${Math.round(w.size/Le)} MB (${w.size} B)`),Z("Cache saved successfully"),d=p.cacheId}return h("cacheId",d),h("compression",a),h("tarEntries",f.entries),h("tarFiles",f.files),h("tarSymlinks",f.symlinks),h("tarHardlinks",f.hardlinks),h("saveWallMs",performance.now()-u),d}async function cs(e,t,r,n,i){let s={workspace:t,roots:e,onEntry:ar()?(()=>{let l=0;return()=>{if(++l%1e4===0)Q(`Packing ${l} entries so far`)}})():void 0,onFileBytes:(l)=>re("archive.read",l),onStats:i},a=null;if(r==="gzip")mr(null),jr(null,r);else te("save.adaptiveSample"),a=as(e),ee("save.adaptiveSample"),jr(a,r),mr(a);let o;if(n instanceof Promise)n.catch(()=>{return});let c=r==="gzip"?null:await ot(s),u=r==="gzip"?void 0:await Ti(s,r,c),d=u??Nn(_i(s,c),r,(l)=>re("archive.uncompressed",l)),f=u||r==="gzip"?d:async function*(){let l=d[Symbol.asyncIterator](),w=!1;try{let k=await l.next();if(w=k.done===!0,yield Jt,!k.done){yield k.value;for(;;){let g=await l.next();if(g.done){w=!0;break}yield g.value}}}finally{if(!w)await l.return?.().catch(()=>{return})}}();te("save.upload");let p=0;try{for await(let l of f){if(o??=await n,p+=l.byteLength,p>vn)throw Error(`Cache size of ~${Math.round(p/Le)} MB (${p} B) is over the 10GB limit, not saving cache.`);await o.write(l,{owned:!0})}return await(o??await n).finish()}finally{if(ee("save.upload",{bytes:p}),p>0)h("uploadedBytes",p)}}ye();var fs="path",hs="key",Bc="restore-keys",Pc="upload-chunk-size",ms="enableCrossOsArchive",Dc="fail-on-cache-miss",Ic="lookup-only",ls="cache-hit",Uc="cache-primary-key",Wc="cache-matched-key",Zr="CACHE_KEY",Qr="CACHE_RESULT",zc="GITHUB_REF";class nr{saveState(e,t){dn(e,t)}getState(e){return ln(e)}}class ir{saveState(e,t){if(e===Zr)ht(Uc,t);else if(e===Qr&&t)ht(Wc,t)}getState(){return""}}function Xr(e,t){let r=[];for(let n of Ye(e,t).split(`
`)){let i=n.startsWith("!")?"!"+n.slice(1).trim():n.trim();if(i)r.push(i)}return r}function rr(e){return Ye(e).toLowerCase()==="true"}function ps(e,t){return t.localeCompare(e,void 0,{sensitivity:"accent"})===0}function gs(){if(process.env[zc])return!0;return ae("Caching requires a branch or tag ref."),!1}function Hc(e){let r=e?.message??String(e);if(e instanceof Oe)ae(`Failed to save cache: ${r}`);else if(e instanceof ce)Z(`Cache save was not reserved: ${r}`);else if(e instanceof yt)ae(`Failed to finalize cache: ${r}`);else if(e instanceof j&&(e.statusCode??0)>=500)pt(`Failed to save cache: ${r}`);else ae(`Failed to save cache: ${r}`)}var us=(e)=>{ae(`Uncaught exception during cache save: ${e?.message??String(e)}`)};function $c(){if(!process.listeners("uncaughtException").includes(us))process.on("uncaughtException",us)}async function en(e,t=!1,r={}){try{return await Kc(e,r)}catch(n){if(At(n instanceof Error?n:String(n)),t)process.exit(1)}}async function Kc(e,t){let r=t.isCacheFeatureAvailable??dr,n=t.restoreCache??rs;if(!await r()){ae("Cache service is not available. Skipping restore."),ht(ls,"false");return}if(!gs())return;let i=Ye(hs,{required:!0});e.saveState(Zr,i);let s=Xr(fs,{required:!0}),a=Xr(Bc),o=rr(Ic),c=rr(Dc),u=rr(ms),d=await n(s,i,a,{lookupOnly:o},u);if(!d){if(c)throw Error(`No cache entry was found for key: ${i}`);else Z(`Cache not found for key: ${i}`);return}e.saveState(Qr,d);let f=ps(i,d);return ht(ls,f?"true":"false"),Z(f?`Cache hit for: ${d}`:`Cache hit for restore-key: ${d}`),d}async function tn(e,t={}){$c();try{return await Vc(e,t)}catch(r){return Hc(r),-1}}async function Vc(e,t){let r=t.isCacheFeatureAvailable??dr,n=t.saveCache??ds;if(te("save.lifecycle"),!await r()){ee("save.lifecycle"),ae("Cache service is not available. Skipping save.");return}if(!gs()){ee("save.lifecycle");return}let i=e.getState(Zr)||Ye(hs);if(!i){ee("save.lifecycle"),Z("No cache key was found. Skipping save.");return}let s=e.getState(Qr);if(s&&ps(i,s)){ee("save.lifecycle"),Z(`Cache hit occurred on the primary key ${i}. Not saving cache.`);return}let a=Xr(fs,{required:!0}),o=rr(ms),c=cn(Pc);ee("save.lifecycle");let u=await n(a,i,{uploadChunkSize:c},o);if(u!==-1)Z(`Cache saved successfully (id ${u}).`);return u}async function ys(e){hn();try{switch(e){case"restore":await en(new nr,!1);break;case"restore-only":await en(new ir,!1);break;case"save":await tn(new nr);break;case"save-only":await tn(new ir);break;default:At(`Unknown cache action mode: ${e}`)}}finally{mn()}return un()?1:0}function ws(e=process.argv){let t=e[2]??process.env.FAST_CACHE_MODE??"restore";if(t==="restore"||t==="save"||t==="restore-only"||t==="save-only")return t;throw Error(`Unknown cache action mode: ${t}`)}var Jc=process.env.FAST_CACHE_STARTUP_TRACE==="1",rn=(e)=>{if(Jc)process.stderr.write(`[startup] cli ${e} t=${process.uptime().toFixed(3)}s
`)};rn("entry");async function qc(){let e=process.argv.indexOf("--write-fragment");if(e>=0){let n=process.argv[e+1],i=process.argv[e+2],s=process.argv.slice(e+3);await Promise.resolve().then(() => bs());await ks(n,i,s);return}let t=process.argv[1];process.env.FAST_CACHE_FRAGMENT_SCRIPT=t&&/\.[cm]?[jt]s$/.test(t)?t:"",process.env.FAST_CACHE_FRAGMENT_READY="1",rn("before runMain");let r=await ys(ws());rn("after runMain"),process.exit(r)}qc().catch((e)=>{console.error(e),process.exit(1)});
