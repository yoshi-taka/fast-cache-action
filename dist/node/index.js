var ie=(e,t,r)=>()=>{if(e)try{t=e(e=0)}catch(n){r=[n]}if(r)throw r[0];return t};import{appendFileSync as bn}from"node:fs";import{randomUUID as Ys}from"node:crypto";function Gs(e){return`INPUT_${e.replace(/ /g,"_").toUpperCase()}`}function Je(e){return e.replace(/%/g,"%25").replace(/\r/g,"%0D").replace(/\n/g,"%0A")}function En(e){return Je(e).replace(/:/g,"%3A").replace(/,/g,"%2C")}function Sn(e,t,r){if(!e)return!1;if(r.includes(`
`)||r.includes("\r")){let n=`ghadelimiter_${Ys()}`;bn(e,`${t}<<${n}
${r}
${n}
`,"utf8")}else bn(e,`${t}=${r}
`,"utf8");return!0}function je(e,t){let r=process.env[Gs(e)]??"";if(t?.trimWhitespace!==!1)r=r.trim();if(t?.required&&!r)throw Error(`Input required and not supplied: ${e}`);return r}function Cn(e){let t=parseInt(je(e),10);return isNaN(t)||t<0?void 0:t}function wt(e,t){if(!Sn(process.env.GITHUB_OUTPUT,e,t))process.stdout.write(`::set-output name=${En(e)}::${Je(t)}
`)}function _n(e,t){if(!Sn(process.env.GITHUB_STATE,e,t))process.stdout.write(`::save-state name=${En(e)}::${Je(t)}
`)}function An(e){return process.env[`STATE_${e}`]??""}function kt(e){if(e)process.stdout.write(`::add-mask::${Je(e)}
`)}function gr(){return process.env.RUNNER_DEBUG==="1"}function Z(e){process.stdout.write(`${e}
`)}function Q(e){if(gr())process.stdout.write(`${e}
`)}function ae(e){process.stdout.write(`::warning::${Je(e)}
`)}function bt(e){process.stdout.write(`::error::${Je(e)}
`)}function Ft(e){vn=!0,bt(e instanceof Error?e.message:e)}function xn(){return vn}var vn=!1;var xe=()=>{};import{appendFileSync as qs}from"node:fs";function Bt(){try{return process.memoryUsage.rss()}catch{return 0}}function se(){return Le}function Tn(){if(!Le)return;wr=performance.now(),Ln=process.cpuUsage(),ze=Bt(),Pt.clear(),yr.length=0;for(let e of Object.keys(He))delete He[e];vt??=setInterval(()=>{let e=Bt();if(e>ze)ze=e},50),vt.unref?.()}function re(e){if(!Le)return;Pt.set(e,performance.now())}function ee(e,t){if(!Le)return;let r=Pt.get(e);if(r===void 0)return;Pt.delete(e);let n=performance.now();if(yr.push({name:e,startMs:r,endMs:n,bytes:t?.bytes,meta:t?.meta}),t?.bytes!==void 0)He[e]=(He[e]??0)+t.bytes;if(t?.meta)Object.assign(Xe,t.meta)}function te(e,t){if(Le)He[e]=(He[e]??0)+t}function f(e,t){if(Le)Xe[e]=t}function ve(e){if(Le)Xe[`mark.${e}Ms`]=Math.round((performance.now()-wr)*10)/10}function pe(e){if(Le&&Xe[`mark.${e}Ms`]===void 0)ve(e)}function Mn(){if(!Le)return;let e=Bt();if(e>ze)ze=e;let t=process.cpuUsage(Ln),r=performance.now()-wr;try{let a=process.memoryUsage();Xe.memoryEnd={heapUsed:a.heapUsed,heapTotal:a.heapTotal,external:a.external,arrayBuffers:a.arrayBuffers,rss:a.rss}}catch{}let n={};for(let a of yr){let o=(a.endMs??performance.now())-a.startMs;n[a.name]=(n[a.name]??0)+o}let i={wallMs:r,cpuUserMs:t.user/1e3,cpuSystemMs:t.system/1e3,peakRssBytes:ze,spans:n,bytes:{...He},meta:{...Xe}};if(vt)clearInterval(vt),vt=void 0;let s=process.env.FAST_CACHE_METRICS_FILE;if(s)qs(s,`${JSON.stringify(i)}
`,"utf8");Q(`[metrics] wall=${r.toFixed(1)}ms cpu=${(i.cpuUserMs+i.cpuSystemMs).toFixed(1)}ms rss=${Math.round(ze/1048576)}MiB`);for(let[a,o]of Object.entries(n).sort((c,l)=>l[1]-c[1]))Q(`[metrics] ${a}=${o.toFixed(1)}ms`);return i}var Le,yr,He,Xe,Pt,wr,Ln,ze,vt;var ne=ie(()=>{xe();Le=!!process.env.FAST_CACHE_METRICS_FILE||process.env.FAST_CACHE_METRICS==="1"||process.env.RUNNER_DEBUG==="1",yr=[],He={},Xe={},Pt=new Map,wr=performance.now(),Ln=process.cpuUsage(),ze=Bt()});var Bn="1.0",Dn=10737418240,In="github.actions.results.api.v1.CacheService",et="@actions/cache-6.2.0",Un=2,Wn=5e3,zn="cache read denied:",Hn="cache write denied:";var ge=()=>{};var oe,ce,Fe,br,Et,j,P;var ye=ie(()=>{oe=class oe extends Error{name="ValidationError"};ce=class ce extends Error{name="ReserveCacheError"};Fe=class Fe extends ce{name="CacheWriteDeniedError"};br=class br extends Error{name="CacheReadDeniedError"};Et=class Et extends Error{name="FinalizeCacheError"};j=class j extends Error{name="HttpError";statusCode;constructor(e,t){super(e),this.statusCode=t}};P=class P extends Error{name="ArchiveError"}});import{constants as vr,createGunzip as js,createGzip as Xs,createZstdCompress as $n,createZstdDecompress as Zs,zstdCompressSync as Qs}from"node:zlib";import{Transform as ea}from"node:stream";import{spawn as ta,spawnSync as ra}from"node:child_process";import{availableParallelism as Vn,cpus as na}from"node:os";function Yn(e){if(e.length>=4){if(e[0]===40&&e[1]===181&&e[2]===47&&e[3]===253)return"zstd";if(e[0]>=80&&e[0]<=95&&e[1]===42&&e[2]===77&&e[3]===24)return"zstd";if(e[0]===31&&e[1]===139)return"gzip"}return"tar"}function Wt(e,t=!1){switch(e){case"zstd":return Zs({chunkSize:524288,readableHighWaterMark:524288,writableHighWaterMark:4194304});case"gzip":return js();case"tar":return}}function Gn(e,t){if(e==="gzip")return Xs({level:aa(t)});let r=process.env.FAST_CACHE_ZSTD_WORKERS,n=r!==void 0?Math.max(0,parseInt(r,10)||0):0,i=process.env.FAST_CACHE_ZSTD_JOB_SIZE,s=i!==void 0?Math.max(0,parseInt(i,10)||0):0,a={level:t??3};if(n>0){let o={[vr.ZSTD_c_nbWorkers]:n};if(s>0)o[vr.ZSTD_c_jobSize]=s;a.params=o}try{return $n(a)}catch{return $n({level:t??3})}}function ia(){if(process.env.FAST_CACHE_ZSTD_PROCESS==="0")return!1;if(typeof Bun<"u"&&typeof Bun.which==="function")return Bun.which("zstd")!==null;try{return ra("zstd",["--version"],{stdio:"ignore",timeout:5e3}).status===0}catch{return!1}}function Cr(e){Sr=e&&e.enabled?e:null}function Er(){let e=process.env.FAST_CACHE_ZSTD_LEVEL;if(e!==void 0){let t=parseInt(e,10);if(Number.isFinite(t))return Math.max(1,Math.min(22,t))}return Sr?.level??3}function sa(){let e=typeof Vn==="function"?Vn():na().length;if(process.platform==="darwin")return"0";return e>=3?String(e-1):"0"}function Kn(e){if(e!=="gzip"&&ia()){let t=Er(),r=process.env.FAST_CACHE_ZSTD_THREADS??(Sr?.threads==="all"?"0":sa()),n=["-q",`-${t}`,`-T${r}`],i=t<=3?"1048576":"0",s=parseInt(process.env.FAST_CACHE_ZSTD_JOB_SIZE??i,10);if(Number.isSafeInteger(s)&&s>0)n.push(`-B${s}`);return new qn(n)}return Gn(e,e==="gzip"?void 0:Er())}function aa(e){if(e===void 0)return 6;return Math.max(0,Math.min(9,e))}function tt(e){return new Promise((t,r)=>{let n=!1,i=()=>{e.off("drain",a),e.off("error",o)},s=(c)=>{if(n)return;if(n=!0,i(),c)r(c);else t()},a=()=>s(),o=(c)=>s(c);if(e.once("drain",a),e.once("error",o),!e.writableNeedDrain){s();return}queueMicrotask(()=>{if(!e.writableNeedDrain)s()})})}async function*Jn(e,t,r){if(t==="gzip"){yield*$e(e,t,r,Kn);return}let n=e[Symbol.asyncIterator](),i=[],s=0,a=!1,o=!1;try{while(s<oa){let l=await n.next();if(l.done){a=!0;break}i.push(l.value),s+=l.value.byteLength}if(a){o=!0;let l=Buffer.concat(i);i.length=0;let d=Qs(l,{params:{[vr.ZSTD_c_compressionLevel]:Er()}});if(r?.(l.byteLength),d.byteLength>0)yield d;return}async function*c(){for(let l=0;l<i.length;l++)yield i[l];i.length=0;for(;;){let l=await n.next();if(l.done){o=!0;return}yield l.value}}yield*$e(c(),t,r,Kn)}finally{if(!o)await n.return?.().catch(()=>{return})}}async function*$e(e,t,r,n=Gn){let i=n(t),s=8388608,a=[],o=0,c=!1,l,d,h=!1,p=!1,u;i.on("data",(m)=>{if(a.push(m),o+=m.byteLength,o>=8388608)c=!0;d?.()}),i.on("error",(m)=>{u=m,h=!0,c=!1,l?.(),l=void 0,d?.()}),i.on("end",()=>{if(!p&&!u)u=Error("compression stream ended before the input was fully written");h=!0,c=!1,l?.(),l=void 0,d?.()});let y=0,k=0,g=(async()=>{try{let m=e[Symbol.asyncIterator]();while(!0){let w=performance.now(),x=await m.next();if(y+=performance.now()-w,x.done)break;let _=x.value;r?.(_.byteLength);while(c)await new Promise((M)=>{l=M});let N=performance.now();if(!i.write(_))await tt(i);k+=performance.now()-N}p=!0,i.end(),f("compressSourceWaitMs",y),f("compressWriteMs",k)}catch(m){i.destroy(m)}})();try{while(!0){while(a.length){let m=a.shift();if(o-=m.byteLength,c&&o<=4194304){c=!1;let w=l;l=void 0,w?.()}yield m}if(h)break;await new Promise((m)=>{d=m})}if(await g,u)throw u}finally{if(c=!1,l?.(),l=void 0,!h)i.destroy();await g.catch(()=>{return})}}var qn,Sr=null,oa=3145728;var rt=ie(()=>{ge();ne();qn=class qn extends ea{child;childClosed=!1;childExitCode=null;childExitSignal=null;constructor(e){super(),this.child=ta("zstd",e,{stdio:["pipe","pipe","ignore"]}),this.child.stdout.on("data",(t)=>{if(!this.push(t))this.child.stdout.pause()}),this.child.on("error",(t)=>this.destroy(t)),this.child.on("close",(t,r)=>{this.childClosed=!0,this.childExitCode=t,this.childExitSignal=r}),this.child.stdin.on("error",(t)=>this.destroy(t))}_read(){this.child.stdout?.resume()}_transform(e,t,r){if(this.child.stdin.write(e))r();else this.child.stdin.once("drain",()=>r())}_flush(e){this.child.stdin.end();let t=()=>{if(this.childExitCode===0){e();return}e(Error(this.childExitCode!==null?`zstd exited with code ${this.childExitCode}`:`zstd was terminated by signal ${this.childExitSignal}`))};if(this.childClosed)t();else this.child.once("close",t)}_destroy(e,t){try{this.child.kill("SIGTERM")}catch{}t(e)}}});function St(e,t,r){if(e[t]===0)return"";let n=t,i=t+r;while(n<i&&e[n]!==0)n++;return e.toString("utf8",t,n)}function he(e,t,r){if(e[t]&128){let a=(e[t]&64)!==0?-1:0;for(let o=t;o<t+r;o++){let c=o===t?e[o]&127:e[o];a=a*256+c}return a}let n=t+r;while(t<n&&(e[t]===0||e[t]===32))t++;while(n>t&&(e[n-1]===0||e[n-1]===32))n--;let i=0;for(let s=t;s<n;s++){let a=e[s]-48;if(a<0||a>7){let o=parseInt(e.toString("ascii",t,n),8);return Number.isNaN(o)?0:o}i=i*8+a}return i}function jn(e,t=0,r=!0){if(e.length<B)throw new P("Tar header is shorter than 512 bytes");if(r){let c=he(e,148,8),l=0,d=0;for(let h=0;h<B;h++){let p=h>=148&&h<156?32:e[h];l+=p,d+=p>127?p-256:p}if(c!==l&&c!==d)throw new P(`Tar header checksum mismatch at offset ${t}: expected ${c}, got ${l}`)}let n=St(e,0,100),i=St(e,345,155),s=i?`${i}/${n}`:n,a=String.fromCharCode(e[156]||48),o;switch(a){case"0":case"\x00":case"7":o="file";break;case"1":o="hardlink";break;case"2":o="symlink";break;case"3":o="char";break;case"4":o="block";break;case"5":o="dir";break;case"6":o="fifo";break;case"S":o="file";break;case"x":o="pax";break;case"g":o="globalPax";break;case"L":o="longname";break;case"K":o="longlink";break;default:throw new P(`Unsupported tar type flag '${a}' for entry ${s}`)}return{entry:{name:s,mode:he(e,100,8)&4095,uid:he(e,108,8),gid:he(e,116,8),size:he(e,124,12),mtime:he(e,136,12),type:o,linkname:St(e,157,100),uname:St(e,265,32),gname:St(e,297,32),devmajor:he(e,329,8),devminor:he(e,337,8),sparse:a==="S"},headerOffset:t}}function _r(e){if(e.length<B)return!1;for(let t=0;t<B;t++)if(e[t]!==0)return!1;return!0}function Ar(e){let t=new Map,r=0;while(r<e.length){let n=r;while(n<e.length&&e[n]!==32)n++;if(n>=e.length)break;let i=parseInt(e.toString("ascii",r,n),10);if(!Number.isFinite(i)||i<=0||r+i>e.length)throw new P("Malformed PAX extended header");let s=e.toString("utf8",n+1,r+i-1),a=s.indexOf("=");if(a>0)t.set(s.slice(0,a),s.slice(a+1));r+=i}return t}function Xn(e,t){let r=t.get("path");if(r!==void 0)e.name=r;let n=t.get("linkpath");if(n!==void 0)e.linkname=n;let i=t.get("size");if(i!==void 0){let d=Number(i);if(!Number.isFinite(d)||d<0)throw new P(`Invalid PAX size '${i}'`);e.size=d}let s=t.get("mtime");if(s!==void 0){let d=Number(s);if(Number.isFinite(d))e.mtime=d}let a=t.get("uid");if(a!==void 0)e.uid=Number(a)||0;let o=t.get("gid");if(o!==void 0)e.gid=Number(o)||0;let c=t.get("uname");if(c!==void 0)e.uname=c;let l=t.get("gname");if(l!==void 0)e.gname=l;if(t.has("GNU.sparse.size")||t.has("GNU.sparse.map")||t.has("GNU.sparse.major"))e.sparse=!0;return e}function zt(e,t,r,n){if(n.length===0)return;e.write(n,t,r,"utf8")}function Ve(e,t,r,n){let i=8**(r-1)-1,s=n;if(s<0)s=0;else if(s>i)s=i;if(Number.isSafeInteger(s)){let o=s;for(let c=t+r-2;c>=t;c--)e[c]=48+o%8,o=Math.floor(o/8);e[t+r-1]=0;return}let a=s.toString(8).padStart(r-1,"0");e.write(a,t,r-1,"ascii"),e[t+r-1]=0}function ca(e){let t=0;for(let r=0;r<148;r+=4)t+=e[r]+e[r+1]+e[r+2]+e[r+3];t+=256;for(let r=156;r<B;r+=4)t+=e[r]+e[r+1]+e[r+2]+e[r+3];return t}function da(e){let t=ca(e);for(let r=153;r>=148;r--)e[r]=48+t%8,t=Math.floor(t/8);e[154]=0,e[155]=32}function xr(e,t){zt(t,0,100,e.name),Ve(t,100,8,e.mode&4095),Ve(t,108,8,e.uid),Ve(t,116,8,e.gid),Ve(t,124,12,e.size),Ve(t,136,12,Math.max(0,Math.floor(e.mtime))),t[156]=la(e.type),zt(t,157,100,e.linkname),t.write("ustar",257,6,"ascii"),t[263]=48,t[264]=48,zt(t,265,32,e.uname),zt(t,297,32,e.gname),Ve(t,329,8,e.devmajor),Ve(t,337,8,e.devminor),da(t)}function Ht(e){let t=Buffer.alloc(B);return xr(e,t),t}function la(e){switch(e){case"file":return 48;case"hardlink":return 49;case"symlink":return 50;case"char":return 51;case"block":return 52;case"dir":return 53;case"fifo":return 54;case"pax":return 120;case"globalPax":return 103;case"longname":return 76;case"longlink":return 75}}function nt(e,t){let r=Buffer.byteLength(e)+Buffer.byteLength(t)+3;while(!0){let n=Buffer.byteLength(String(r))+Buffer.byteLength(e)+Buffer.byteLength(t)+3;if(n===r)break;r=n}return Buffer.from(`${r} ${e}=${t}
`,"utf8")}function Lr(e){return Buffer.byteLength(e.name)>100||Buffer.byteLength(e.linkname)>100||e.size>8589934591||e.mtime<0||e.mtime>8589934591||e.uid>2097151||e.gid>2097151}function Pe(e,t={}){if(!Lr(e))return{preamble:[],header:Ht(e)};let r=[];if(Buffer.byteLength(e.name)>100)r.push(nt("path",e.name));if(e.linkname.length>0&&Buffer.byteLength(e.linkname)>100)r.push(nt("linkpath",e.linkname));if(e.size>8589934591)r.push(nt("size",String(e.size)));if(e.mtime<0||e.mtime>8589934591)r.push(nt("mtime",String(e.mtime)));if(e.uid>2097151)r.push(nt("uid",String(e.uid)));if(e.gid>2097151)r.push(nt("gid",String(e.gid)));if(r.length===0)return{preamble:[],header:Ht(e)};let n={...e},i=[];if(r.length>0){let s=Buffer.concat(r),o={name:`PaxHeaders/${(t.paxPrefix??"entry").slice(0,80)}`,mode:420,uid:e.uid,gid:e.gid,size:s.length,mtime:e.mtime,type:"pax",linkname:"",uname:e.uname,gname:e.gname,devmajor:0,devminor:0};i.push(Ht(o),s);let c=s.length%B;if(c)i.push(Buffer.alloc(B-c));if(n.name=e.name.slice(0,100),n.linkname=e.linkname.slice(0,100),n.size>8589934591)n.size=0;if(n.mtime<0)n.mtime=0;if(n.uid>2097151)n.uid=0;if(n.gid>2097151)n.gid=0}return{preamble:i,header:Ht(n)}}var B=512,Be;var it=ie(()=>{ye();Be=Buffer.alloc(B*2)});import{closeSync as Si,constants as Ei,createReadStream as ro,openSync as Ci,readFileSync as no}from"node:fs";import{open as io}from"node:fs/promises";import*as ot from"node:path";class Hr{depth;items=[];getters=[];putters=[];closed=!1;error;constructor(e){this.depth=e}async push(e){if(this.closed)throw this.error??Error("queue closed");if(this.getters.length>0){this.getters.shift()(e);return}if(this.items.length<this.depth){this.items.push(e);return}await new Promise((t,r)=>{this.putters.push({item:e,resolve:t,reject:r})})}shift(){if(this.items.length>0){let e=this.items.shift(),t=this.putters.shift();if(t)this.items.push(t.item),t.resolve();return Promise.resolve(e)}if(this.closed)return this.error?Promise.reject(this.error):Promise.resolve(void 0);return new Promise((e)=>this.getters.push(e))}close(e){if(this.closed)return;this.closed=!0,this.error=e;for(let t of this.getters.splice(0))t(void 0);for(let t of this.putters.splice(0))t.reject(e??Error("queue closed"))}}function Ee(e,t){if(ot.sep==="/"&&e.startsWith(t)&&e[t.length]==="/")return e.slice(t.length+1);let r=ot.relative(t,e),n=r===""?".":r;if(n.startsWith(`..${ot.sep}`)||n==="..")n=e;return n.split(ot.sep).join("/")}function le(e){return Math.floor(e.mtimeMs/1e3)}function xi(e){return(e&$r)===so}function Gt(e){return(e&$r)===ao}function Li(e){return(e&$r)===oo}function ct(e,t){let r=-e,n=co[r]??"EWALK",i=Error(`Cannot access ${t}: ${n} (errno ${r})`);return i.code=n,i.errno=r,i.path=t,i}function Vr(e){let t=Ci(e,At);try{return no(t)}finally{Si(t)}}async function Ti(e){let t=await io(e,At);try{return new Uint8Array(await t.readFile())}finally{await t.close()}}function qt(e){let t=Ci(e,At);try{return ro(e,{fd:t,autoClose:!0,highWaterMark:262144})}catch(r){throw Si(t),r}}async function*Jt(e,t=262144){let r=Buffer.allocUnsafe(t),n=0;for await(let i of e){if(n===0&&i.byteLength>=t){yield i;continue}let s=0;while(s<i.byteLength){let a=Math.min(i.byteLength-s,t-n);if(r.set(i.subarray(s,s+a),n),n+=a,s+=a,n===t)yield r,r=Buffer.allocUnsafe(t),n=0}}if(n>0)yield r.subarray(0,n)}function jt(){let e=process.env.FAST_CACHE_SYNC_READ;return e===void 0||e==="auto"?process.platform==="linux":e==="1"}var _i=1048576,Ai=64,$r=61440,so=16384,ao=32768,oo=40960,co,At;var Ke=ie(()=>{co=process.platform==="darwin"?{2:"ENOENT",12:"ENOMEM",13:"EACCES",20:"ENOTDIR",22:"EINVAL",24:"EMFILE",55:"ENOBUFS",62:"ELOOP",63:"ENAMETOOLONG"}:{2:"ENOENT",12:"ENOMEM",13:"EACCES",20:"ENOTDIR",22:"EINVAL",24:"EMFILE",36:"ENAMETOOLONG",40:"ELOOP",105:"ENOBUFS"};At=Ei.O_RDONLY|(Ei.O_NOFOLLOW??0)});var Ri=`// Native directory walker for the save path.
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
`;var Mi=()=>{};import{mkdtempSync as uo,opendirSync as fo,rmSync as ho,writeFileSync as mo}from"node:fs";import{createRequire as po}from"node:module";import{tmpdir as go}from"node:os";import{join as Kr}from"node:path";function wo(){if(typeof Bun>"u")return!1;if(process.env.FAST_CACHE_NATIVE_WALK==="0")return!1;if(process.platform==="linux"&&(process.arch==="x64"||process.arch==="arm64"))return!0;return process.env.FAST_CACHE_NATIVE_WALK==="1"}function ko(e){if(process.env.FAST_CACHE_NATIVE_WALK==="1")return!0;let t=0,r=[...e];while(r.length>0){let n=r.pop(),i;try{i=fo(n)}catch{continue}try{for(;;){let s=i.readSync();if(!s)break;if(t++,t>Oi)return!0;if(s.isDirectory())r.push(Kr(n,s.name))}}catch{}finally{try{i.closeSync()}catch{}}}return t>Oi}function Pi(e){if(!wo())return;if(e&&e.length>0&&!ko(e))return;if(xt!==void 0)return xt??void 0;let t;try{let{cc:r}=yo("bun:ffi");t=uo(Kr(go(),"fast-cache-"));let n=Kr(t,"walk.c");mo(n,Ri,{flag:"wx"});let i=r({source:n,symbols:bo});return xt=vo(i),xt}catch{xt=null;return}finally{if(t)ho(t,{recursive:!0,force:!0})}}function vo(e){return{symbols:{walkOpen:(t,r,n,i)=>{let s=e.symbols.walkOpen(Buffer.from(`${t}\x00`),(r?1:0)|(n?2:0)|(i?4:0));return s},walkWorkspace:(t,r)=>e.symbols.walkWorkspace(t,Buffer.from(`${r}\x00`)),walkNext:e.symbols.walkNext,walkClose:e.symbols.walkClose,walkCounter:(t,r)=>Number(e.symbols.walkCounter(t,r))}}}function Yr(e,t){let r=[],n=new DataView(e.buffer,e.byteOffset,t),i=0;while(i+Ni<=t){let s=n.getUint8(i),a=n.getUint8(i+2),o=n.getUint32(i+4,!0),c=n.getUint32(i+8,!0),l=n.getUint32(i+12,!0),d=n.getUint32(i+16,!0),h=n.getUint32(i+20,!0),p=n.getUint32(i+24,!0),u=n.getUint32(i+32,!0)*4294967296+n.getUint32(i+28,!0),y=n.getUint32(i+40,!0)*4294967296+n.getUint32(i+36,!0),k=n.getUint32(i+48,!0)*4294967296+n.getUint32(i+44,!0),g=n.getInt32(i+56,!0)*4294967296+n.getUint32(i+52,!0),m=i+Ni,w=m+o+1,x=w+p+1;if(x>t)throw Error("Truncated native walk record");let _=e.toString("utf8",m,m+o),N=p?e.toString("utf8",w,w+p):"";r.push({path:_,kind:Eo(s),mode:c,uid:l,gid:d,nlink:h,size:u,ino:y,dev:k,mtime:g,linkname:N,reason:a,errno:s===255?c:0}),i=x}return r}function Eo(e){switch(e){case 0:return"dir";case 1:return"file";case 2:return"symlink";case 3:return"other";case 255:return"error";default:throw Error(`Unknown native walk record kind ${e}`)}}var yo,Ni=64,Fi,xt,Oi=2048,bo;var Bi=ie(()=>{Mi();yo=po(import.meta.url),Fi={getdentsNs:0,statNs:1,sortNs:2,pathNs:3,openNs:4,readlinkNs:5,getdentsCalls:6,statCalls:7,openCalls:8,closeCalls:9,readlinkCalls:10,records:11,readNs:12,readWaitNs:13,readCalls:14,readBytes:15,encodeNs:16,summaryEntries:17,summaryFiles:18,summaryDirs:19,summarySymlinks:20,summaryHardlinks:21,summaryBytes:22,fstatNs:23,fstatCalls:24,pax:25,paxBytes:26};bo={walkOpen:{args:["ptr","i32"],returns:"i32"},walkWorkspace:{args:["i32","ptr"],returns:"void"},walkNext:{args:["i32","ptr","i32"],returns:"i32"},walkClose:{args:["i32"],returns:"void"},walkCounter:{args:["i32","i32"],returns:"u64"}}});import{closeSync as So,lstatSync as Di,openSync as Co,readdirSync as _o,readlinkSync as Ao,readSync as xo}from"node:fs";import*as De from"node:path";async function*Ie(e){let{workspace:t,roots:r,signal:n}=e,i=new Set,s=new Set,a=new Map,o={entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0},c=Math.max(0,parseInt(process.env.FAST_CACHE_GC_EVERY??"0",10)),l=0,d=se(),h=0,p=0,u=Math.max(0,parseInt(process.env.FAST_CACHE_SAVE_GC??"0",10))*1024*1024,y=0;function k(O){if(u<=0)return;if(y+=O,y>=u)y=0,globalThis.Bun?.gc?.(!0)}let g=262144,m=Buffer.alloc(g),w=0;function x(){let O=m.subarray(0,w);return k(O.length),m=Buffer.alloc(g),w=0,O}function*_(O){let S=Pe(O,{paxPrefix:De.basename(O.name)||"entry"});for(let E of[...S.preamble,S.header]){if(w&&w+E.length>g)yield x();if(E.length>g)yield E;else m.set(E,w),w+=E.length}}let N;function*M(O){if(!e.reemitParentDirs)return;let S=De.dirname(O);if(S===N)return;N=S;let E;try{E=Di(S)}catch{return}if(!E.isDirectory())return;let F=Ee(S,t),b={name:F.endsWith("/")?F:`${F}/`,mode:E.mode&4095,uid:E.uid,gid:E.gid,size:0,mtime:le(E),type:"dir",linkname:"",uname:"",gname:"",devmajor:0,devminor:0};o.entries++,o.directories++,e.onEntry?.(b),yield*_(b)}async function*T(O,S){let E=qt(O),F=E[Symbol.asyncIterator](),b=S;for(;;){let C=d?performance.now():0,v=await F.next();if(d)p+=performance.now()-C;if(v.done)break;let A=v.value;n?.throwIfAborted();let L=Math.min(A.length,b);if(L>0)b-=L,yield L===A.length?A:A.subarray(0,L);if(b<=0)break}if(E.destroy?.(),await E.cancel?.().catch(()=>{return}),b>0){let C=Buffer.alloc(Math.min(b,1048576));while(b>0){let v=Math.min(b,C.length);b-=v,yield C.subarray(0,v)}}}let K=r.length>1&&!e.disjointRoots,W=[],V,I=0;function q(O,S){if(W.length=0,V=void 0,I=0,e.linkedFilesOnly&&!Gt(S.mode))throw Error(`Hardlinked file changed type during save: ${O}`);if(e.deferLinkedPath&&S.nlink>1&&Gt(S.mode))return e.deferLinkedPath(O),!1;let E=Ee(O,t);if(K){if(i.has(E))return!1;i.add(E)}if(xi(S.mode)){let v={name:E.endsWith("/")?E:`${E}/`,mode:S.mode&4095,uid:S.uid,gid:S.gid,size:0,mtime:S.mtime,type:"dir",linkname:"",uname:"",gname:"",devmajor:0,devminor:0};o.entries++,o.directories++,e.onEntry?.(v);for(let A of _(v))W.push(A);return!0}if(Li(S.mode)){let v={name:E,mode:511,uid:S.uid,gid:S.gid,size:0,mtime:S.mtime,type:"symlink",linkname:S.linkname??Ao(O),uname:"",gname:"",devmajor:0,devminor:0};o.entries++,o.symlinks++,e.onEntry?.(v);for(let A of _(v))W.push(A);return!1}if(!Gt(S.mode))return!1;if(S.nlink>1){let v=`${S.dev}:${S.ino}`,A=a.get(v);if(A!==void 0&&A!==E){let L={name:E,mode:S.mode&4095,uid:S.uid,gid:S.gid,size:0,mtime:S.mtime,type:"hardlink",linkname:A,uname:"",gname:"",devmajor:0,devminor:0};for(let z of M(O))W.push(z);o.entries++,o.hardlinks++,e.onEntry?.(L);for(let z of _(L))W.push(z);return!1}a.set(v,E)}let F=S.size,b={name:E,mode:S.mode&4095,uid:S.uid,gid:S.gid,size:F,mtime:S.mtime,type:"file",linkname:"",uname:"",gname:"",devmajor:0,devminor:0};for(let v of M(O))W.push(v);o.entries++,o.files++,e.onEntry?.(b),e.onFileBytes?.(F),o.uncompressedBytes+=F;let C=Math.ceil(F/B)*B;if(!Lr(b)){if(w+B>g)W.push(x());xr(b,m.subarray(w,w+B)),w+=B}else for(let v of _(b))W.push(v);if(C<=g){if(w+C>g)W.push(x());if(F){let v=d?performance.now():0,A=Co(O,At);try{let L=0;while(L<F){let z=xo(A,m,w+L,F-L,null);if(!z)break;L+=z}}finally{So(A)}if(d)h+=performance.now()-v}w+=C}else{if(w)W.push(x());V=T(O,F),I=C-F}if(c>0&&++l%c===0){let v=globalThis.Bun;if(typeof v?.gc==="function")v.gc(!0)}return!1}let Y=performance.now(),R=Pi(r);f("nativeWalk",R!==void 0);let H=0,X=0,D={},ue=Object.entries(Fi);if(R&&Lo(e)){f("nativeWalkEncode",!0);let O=()=>Buffer.allocUnsafe(1048576),S={},E={},F={};for(let v of[...r].sort()){if(n?.throwIfAborted(),K){if(s.has(v))continue;s.add(v)}let A=R.symbols.walkOpen(v,d,!0,e.deferLinkedPath!==void 0);if(A<0){if(A===-2||A===-20)continue;throw ct(A,v)}R.symbols.walkWorkspace(A,t);try{for(;;){let L=O(),z=R.symbols.walkNext(A,L,L.length);if(z===0)break;if(z<0)throw ct(z,v);k(z);let J=0;while(J+8<=z){let Ce=L[J],ke=L.readUInt32LE(J+4),_e=J+8;if(_e+ke>z)throw Error("Truncated native encode segment");if(Ce===0){if(ke)yield L.subarray(_e,_e+ke)}else for(let be of Yr(L.subarray(_e,_e+ke),ke)){let Ae=be.reason,We=d?performance.now():0;q(be.path,be);for(let pr of W)yield pr;if(V){for await(let pr of V)yield pr;if(I)yield Buffer.alloc(I)}if(w)yield x();if(S[Ae]=(S[Ae]??0)+1,E[Ae]=(E[Ae]??0)+be.size,d)F[Ae]=(F[Ae]??0)+performance.now()-We}J=_e+ke}}}finally{for(let[L,z]of ue){let J=R.symbols.walkCounter(A,z);D[L]=(D[L]??0)+J}R.symbols.walkClose(A)}}let b=D.summaryBytes??0;if(b)e.onFileBytes?.(b);o.entries+=D.summaryEntries??0,o.files+=D.summaryFiles??0,o.directories+=D.summaryDirs??0,o.symlinks+=D.summarySymlinks??0,o.hardlinks+=D.summaryHardlinks??0,o.uncompressedBytes+=b;let C=["none","error","type","hardlink","meta","fd"];for(let[v,A]of Object.entries(S)){let L=C[Number(v)]??`reason${v}`;f(`fallback.${L}.count`,A),f(`fallback.${L}.bytes`,E[Number(v)]??0),f(`fallback.${L}.ms`,F[Number(v)]??0)}}else if(R){let O=Buffer.allocUnsafe(262144);for(let S of[...r].sort()){if(n?.throwIfAborted(),K){if(s.has(S))continue;s.add(S)}let E=R.symbols.walkOpen(S,d);if(E<0){if(E===-2||E===-20)continue;throw ct(E,S)}try{for(;;){let F=d?performance.now():0,b=R.symbols.walkNext(E,O,O.length);if(d)H+=performance.now()-F;if(b===0)break;if(b<0)throw ct(b,S);let C=d?performance.now():0,v=Yr(O,b);if(d)X+=performance.now()-C;for(let A of v){if(n?.throwIfAborted(),A.kind==="error")throw ct(-A.errno,A.path);q(A.path,A);for(let L of W)yield L;if(V){if(yield*V,I)yield Buffer.alloc(I)}}}}finally{if(d)for(let[F,b]of ue)D[F]=(D[F]??0)+R.symbols.walkCounter(E,b);R.symbols.walkClose(E)}}}else{let O=[...r].sort().reverse();while(O.length>0){n?.throwIfAborted();let S=O.pop();if(K){if(s.has(S))continue;s.add(S)}let E;try{E=Di(S)}catch(C){let v=C.code;if(v==="ENOENT"||v==="ENOTDIR")continue;throw C}let F=q(S,{mode:E.mode,size:E.size,uid:E.uid,gid:E.gid,mtime:le(E),nlink:E.nlink,ino:E.ino,dev:E.dev});for(let C of W)yield C;if(V){if(yield*V,I)yield Buffer.alloc(I)}if(!F)continue;let b;try{b=_o(S)}catch(C){let v=C.code;if(v==="ENOENT"||v==="ENOTDIR"||v==="EACCES")continue;throw C}b.sort();for(let C=b.length-1;C>=0;C--)O.push(De.sep==="/"&&S!=="/"?`${S}/${b[C]}`:De.join(S,b[C]))}}if(d){f("nativeWalkFfiMs",H),f("nativeWalkDecodeMs",X),f("saveReadMs",h),f("saveLargeReadMs",p);for(let[O,S]of Object.entries(D))f(`nativeWalk.${O}`,S)}if(w)yield m.subarray(0,w);if(e.emitEnd!==!1)yield Be;if(se())f("iterativeWalkMs",performance.now()-Y);e.onStats?.(o)}function Lo(e){return process.env.FAST_CACHE_NATIVE_ENCODE!=="0"&&!e.onEntry&&!e.linkedFilesOnly&&(!e.deferLinkedPath||e.disjointRoots===!0)&&!e.reemitParentDirs&&(e.roots.length===1||e.disjointRoots===!0)}var Lt=ie(()=>{ne();Bi();it();Ke()});import{lstatSync as To,readdirSync as Mo,readlinkSync as Ro}from"node:fs";import*as dt from"node:path";async function*No(e){let{workspace:t,roots:r,signal:n}=e,i=new Hr(Math.max(1,parseInt(process.env.FAST_CACHE_PREFETCH??String(Ai),10))),s={entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0},a=Math.max(0,parseInt(process.env.FAST_CACHE_GC_EVERY??"0",10)),o=jt(),c=se();if(o){yield*Ie(e);return}let l=0,d=performance.now(),h=0,p=(async()=>{let m=new Set,w=new Set,x=new Map,_=async(N)=>{n?.throwIfAborted();let M=dt.resolve(N);if(w.has(M))return;w.add(M);let T;try{T=To(M)}catch(I){let q=I.code;if(q==="ENOENT"||q==="ENOTDIR")return;throw I}if(e.linkedFilesOnly&&!T.isFile())throw Error(`Hardlinked file changed type during save: ${M}`);if(e.deferLinkedPath&&T.nlink>1&&T.isFile()){e.deferLinkedPath(M);return}let K=Ee(M,t);if(m.has(K))return;if(m.add(K),T.isDirectory()){let q={name:K.endsWith("/")?K:`${K}/`,mode:T.mode&4095,uid:T.uid,gid:T.gid,size:0,mtime:le(T),type:"dir",linkname:"",uname:"",gname:"",devmajor:0,devminor:0};s.entries++,s.directories++,e.onEntry?.(q),await i.push(q);let Y;try{Y=Mo(M)}catch(R){let H=R.code;if(H==="ENOENT"||H==="ENOTDIR"||H==="EACCES")return;throw R}Y.sort();for(let R of Y)await _(dt.join(M,R));return}if(T.isSymbolicLink()){let I=Ro(M),q={name:K,mode:511,uid:T.uid,gid:T.gid,size:0,mtime:le(T),type:"symlink",linkname:I,uname:"",gname:"",devmajor:0,devminor:0};s.entries++,s.symlinks++,e.onEntry?.(q),await i.push(q);return}if(!T.isFile())return;if(T.nlink>1){let I=`${T.dev}:${T.ino}`,q=x.get(I);if(q!==void 0){let Y={name:K,mode:T.mode&4095,uid:T.uid,gid:T.gid,size:0,mtime:le(T),type:"hardlink",linkname:q,uname:"",gname:"",devmajor:0,devminor:0};s.entries++,s.hardlinks++,e.onEntry?.(Y),await i.push(Y);return}x.set(I,K)}let W=T.size,V={name:K,mode:T.mode&4095,uid:T.uid,gid:T.gid,size:W,mtime:le(T),type:"file",linkname:"",uname:"",gname:"",devmajor:0,devminor:0,absolute:M};if(W<=_i)if(o)if(c){let I=performance.now();V.data=Vr(M),h+=performance.now()-I}else V.data=Vr(M);else V.prefetch=Ti(M),V.prefetch.catch(()=>{return});s.entries++,s.files++,e.onEntry?.(V),await i.push(V)};try{let N=[...r].sort();for(let M of N)await _(M);i.close(),f("producerMs",performance.now()-d),f("producerReadMs",h)}catch(N){throw i.close(N),N}})();function*u(m){let w=Pe(m,{paxPrefix:dt.basename(m.name)||"entry"});for(let x of w.preamble)yield x;yield w.header}let y=async function*(m,w){if(w===0)return;let x=qt(m),_=w;for await(let N of x){n?.throwIfAborted();let M=N,T=Math.min(M.length,_);if(T>0)_-=T,yield T===M.length?M:M.subarray(0,T);if(_<=0)break}if(x.destroy?.(),await x.cancel?.().catch(()=>{return}),_>0){let N=Buffer.alloc(Math.min(_,1048576));while(_>0){let M=Math.min(_,N.length);_-=M,yield N.subarray(0,M)}}},k=0,g=performance.now();try{while(!0){let m=await i.shift();if(!m)break;n?.throwIfAborted();for(let _ of u(m))yield _;if(m.type!=="file")continue;e.onFileBytes?.(m.size),s.uncompressedBytes+=m.size;let w=0;if(m.data){let _=m.data,N=Math.min(_.byteLength,m.size);if(N>0)w=N,yield N===_.byteLength?_:_.subarray(0,N)}else if(m.prefetch){let _=c?performance.now():0,N=await m.prefetch;if(c)k+=performance.now()-_;let M=Math.min(N.byteLength,m.size);if(M>0)w=M,yield M===N.byteLength?N:N.subarray(0,M)}else if(m.absolute)for await(let _ of y(m.absolute,m.size))w+=_.byteLength,yield _;if(w<m.size){let _=m.size-w,N=Buffer.alloc(Math.min(_,1048576));while(_>0){let M=Math.min(_,N.length);_-=M,yield N.subarray(0,M)}}let x=m.size%B;if(x!==0)yield Buffer.alloc(B-x);if(a>0&&++l%a===0){let _=globalThis.Bun;if(typeof _?.gc==="function")_.gc(!0)}}if(e.emitEnd!==!1)yield Be;f("consumerMs",performance.now()-g),f("consumerReadMs",k),e.onStats?.(s)}finally{i.close(),await p.catch(()=>{return})}}async function*Gr(e){yield*Jt(No(e))}var qr=ie(()=>{ne();it();Lt();Ke()});import{opendirSync as Oo}from"node:fs";import*as Ii from"node:path";function Fo(e,t){let r=0,n=[...e];while(n.length>0){let i=n.pop(),s;try{s=Oo(i)}catch{continue}try{for(;;){let a=s.readSync();if(!a)break;if(r++,r>t)return!1;if(a.isDirectory())n.push(Ii.join(i,a.name))}}catch{}finally{try{s.closeSync()}catch{}}}return!0}function Ye(e){if(e.linkedFilesOnly||e.reemitParentDirs)return Ie(e);if(!jt()&&process.platform==="darwin"&&(process.env.FAST_CACHE_SYNC_READ===void 0||process.env.FAST_CACHE_SYNC_READ==="auto")&&Fo(e.roots,1024))return Ie(e);return Gr(e)}var Xt=ie(()=>{Ke();Lt();qr()});import{createReadStream as Po,lstatSync as Jr,mkdtempSync as Bo,readFileSync as Do,readdirSync as jr,rmSync as Ui}from"node:fs";import{spawn as Io}from"node:child_process";import{cpus as Uo,tmpdir as Wo}from"node:os";import*as Me from"node:path";function Zt(e,t,r){return Ie({workspace:e.workspace,roots:t,signal:e.signal,disjointRoots:!0,linkedFilesOnly:!0,reemitParentDirs:!0,emitEnd:!1,onEntry:e.onEntry,onStats:(n)=>Tt(r,n)})}function zo(){return{entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0}}function Qt(e){try{let t=JSON.parse(Do(e,"utf8"));if(!Array.isArray(t.linkedPaths)||!t.stats)throw Error("Invalid fragment sidecar");return t}catch(t){throw Error(`Cannot read fragment metadata: ${e}`,{cause:t})}}function Tt(e,t){e.entries+=t.entries,e.files+=t.files,e.directories+=t.directories,e.symlinks+=t.symlinks,e.hardlinks+=t.hardlinks,e.uncompressedBytes+=t.uncompressedBytes}function Ho(e){let t=0,r=[e];while(r.length>0){let n=r.pop(),i;try{i=Jr(n)}catch{continue}if(i.isDirectory()){let s;try{s=jr(n)}catch{continue}for(let a of s)r.push(Me.join(n,a))}else if(i.isFile())t+=i.size}return t}function Xr(e,t){let r=0,n=[...e];while(n.length>0){let i=n.pop(),s;try{s=Jr(i)}catch{continue}if(r+=1024,r>t)return!1;if(s.isDirectory()){let a;try{a=jr(i)}catch{continue}for(let o of a)n.push(Me.join(i,o))}else if(s.isFile()){if(r+=s.size,r>t)return!1}}return!0}function $o(e,t,r,n){let i=[],s=0;for(let a=0;a<r;a++){let o=r-a;if(o===1){i.push(e.slice(s));break}let c=0;for(let y=s;y<e.length;y++)c+=t[y]??0;let l=c/o,d=a===0&&n>0?l*Math.min(1,n):l,h=[],p=0,u=e.length-(o-1);while(s<u)if(h.push(e[s]),p+=t[s]??0,s++,p>=d)break;i.push(h)}return i}function lt(e){let t=e.roots[0];if(process.env.FAST_CACHE_FRAGMENT_READY!=="1")return null;if(process.env.FAST_CACHE_PARALLEL_SAVE==="0")return null;if(!t||process.platform!=="linux"&&process.platform!=="darwin"||e.roots.length!==1)return null;let r;try{r=Jr(t)}catch{return null}if(!r.isDirectory())return null;let n=jr(t).sort(),i=Math.max(2,parseInt(process.env.FAST_CACHE_PARALLEL_MIN_CHILDREN??"64",10));if(n.length<i)return null;let s=parseInt(process.env.FAST_CACHE_PARALLEL_WORKERS??"0",10),a=Math.min(s>0?s:Math.min(4,Math.max(1,Uo().length-1)),n.length);if(a<2)return null;let o=n.map((p)=>Me.join(t,p)),c=Math.max(0,parseFloat(process.env.FAST_CACHE_FIRST_FRAME_FRACTION??"0.5")||0),l=process.env.FAST_CACHE_PARALLEL_BALANCE!=="0",d,h=[];if(l){let p=o.map(Ho);d=$o(o,p,a,c);let u=new Map;o.forEach((y,k)=>u.set(y,p[k])),h=d.map((y)=>y.reduce((k,g)=>k+(u.get(g)??0),0))}else{let p=Math.ceil(n.length/a);d=[];for(let u=0;u<n.length;u+=p)d.push(o.slice(u,u+p))}return{root:t,rootStat:r,children:n,groups:d,estimatedBytes:h}}async function*Zr(e,t){let r=t===void 0?lt(e):t;if(!r){yield*Ye(e);return}let{root:n,rootStat:i,groups:s}=r,a=Bo(Me.join(Wo(),"fast-cache-frag-")),o=process.env.FAST_CACHE_FRAGMENT_SCRIPT||"",c=o?[o,"--write-fragment"]:["--write-fragment"],l=s.map((d,h)=>{let p=Me.join(a,`${h}.tar`),u=Me.join(a,`${h}.hardlinks.json`),y=Io(process.execPath,[...c,p,e.workspace,...d],{env:{...process.env,FAST_CACHE_DEFERRED_HARDLINKS:u},stdio:["ignore","ignore","pipe"]}),k=[];y.stderr?.on("data",(m)=>k.push(m));let g=new Promise((m,w)=>{y.on("error",w),y.on("exit",(x)=>m(x??1))});return{child:y,output:p,sidecar:u,exited:g,stderr:k}});try{let d=Ee(n,e.workspace),h={name:d.endsWith("/")?d:`${d}/`,mode:i.mode&4095,uid:i.uid,gid:i.gid,size:0,mtime:le(i),type:"dir",linkname:"",uname:"",gname:"",devmajor:0,devminor:0},p=Pe(h,{paxPrefix:Me.basename(h.name)||"entry"});for(let k of p.preamble)yield k;yield p.header;for(let k of l){let g=await k.exited;if(g!==0)throw Error(`Save fragment failed (${g}): ${Buffer.concat(k.stderr).toString("utf8").slice(-2e3)}`);let m=Po(k.output);for await(let w of m)yield w;Ui(k.output,{force:!0})}let u=[],y=zo();for(let k of l){let g=Qt(k.sidecar);Tt(y,g.stats);for(let m of g.linkedPaths)u.push(m)}if(u.length)yield*Zt(e,u,y);if(y.entries++,y.directories+=1,e.emitEnd!==!1)yield Be;f("parallelFragments",s.length),f("deferredHardlinks",y.hardlinks),e.onStats?.(y)}finally{for(let d of l)if(d.child.exitCode===null)d.child.kill("SIGKILL");Ui(a,{recursive:!0,force:!0})}}var Qr=ie(()=>{ne();it();Lt();Xt();Ke()});function Wi(e,t){if((process.platform==="linux"||process.platform==="darwin")&&e.roots.length===1&&process.env.FAST_CACHE_PARALLEL_SAVE!=="0")return Jt(Zr(e,t));return Ye(e)}var er=ie(()=>{Ke();Qr();Xt();Ke();Lt();qr();Xt();Qr()});import{createWriteStream as Sd,writeFileSync as Cd}from"node:fs";async function Vs(e,t,r){let n=performance.now(),i=process.cpuUsage(),s=Sd(e,{highWaterMark:1048576}),a=process.env.FAST_CACHE_DEFERRED_HARDLINKS,o=[],c,l={workspace:t,roots:r,disjointRoots:!0,deferLinkedPath:a?(u)=>o.push(u):void 0,emitEnd:!1,onStats:(u)=>{c=u}},d=process.env.FAST_CACHE_FRAGMENT_COMPRESSION,h=Ye(l),p=d==="zstd"||d==="gzip"?$e(h,d==="gzip"?"gzip":"zstd-without-long"):h;try{for await(let u of p)if(!s.write(u))await new Promise((y,k)=>{s.once("drain",y),s.once("error",k)})}finally{await new Promise((u,y)=>s.end((k)=>k?y(k):u()))}if(a){let u=process.cpuUsage(i);Cd(a,JSON.stringify({linkedPaths:o,cpuUserMs:u.user/1e3,cpuSystemMs:u.system/1e3,wallMs:performance.now()-n,stats:c??{entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0}}))}}var Ks=ie(()=>{er();rt();ge()});xe();ne();xe();ne();function Js(){let e=process.env.GITHUB_SERVER_URL;if(!e)return!1;let t=new URL(e).hostname.toLowerCase();return t!=="github.com"&&![".ghe.com",".localhost"].some((r)=>t.endsWith(r))}function Ze(){if(Js())return"v1";return process.env.ACTIONS_CACHE_SERVICE_V2?"v2":"v1"}function Dt(){if(Ze()==="v2")return process.env.ACTIONS_RESULTS_URL||"";return process.env.ACTIONS_CACHE_URL||process.env.ACTIONS_RESULTS_URL||""}function It(e=process.env,t=process.platform){return t==="linux"&&e.GITHUB_ACTIONS==="true"&&e.RUNNER_ENVIRONMENT==="github-hosted"}function Rn(e=process.env,t=process.platform){return t==="darwin"&&e.GITHUB_ACTIONS==="true"&&e.RUNNER_ENVIRONMENT==="github-hosted"}function Nn(e=process.env,t=process.platform){return t==="win32"&&e.GITHUB_ACTIONS==="true"&&e.RUNNER_ENVIRONMENT==="github-hosted"}function kr(){if(Ze()==="v2")return!!process.env.ACTIONS_RESULTS_URL;return!!process.env.ACTIONS_CACHE_URL}var On=["none","read","write","write-only"];function Qe(){return(process.env.ACTIONS_CACHE_MODE||"").trim().toLowerCase()}function Fn(e=Qe()){if(!On.includes(e))return!0;return e==="read"||e==="write"}function Pn(e=Qe()){if(!On.includes(e))return!0;return e==="write"||e==="write-only"}function Oe(){let e=process.env.ACTIONS_RUNTIME_TOKEN;if(!e)throw Error("Unable to get the ACTIONS_RUNTIME_TOKEN env variable");return e}xe();ge();ye();ne();rt();import*as dr from"node:path";ye();ne();it();import{spawnSync as Aa}from"node:child_process";import{chmodSync as xa,closeSync as ai,constants as Te,fchmodSync as oi,futimesSync as ci,lstatSync as Nr,mkdirSync as La,openSync as Vt,realpathSync as di,unlinkSync as Ta,utimesSync as Ma,writeSync as li,writevSync as Ra}from"node:fs";import{link as Na,lstat as st,lutimes as Oa,mkdir as Fa,open as Or,realpath as Fr,symlink as Pa,unlink as Ct}from"node:fs/promises";import{availableParallelism as Ba,cpus as Da}from"node:os";import*as U from"node:path";import{mkdtempSync as ha,rmSync as ma,writeFileSync as pa}from"node:fs";import{createRequire as ga}from"node:module";import{tmpdir as ya}from"node:os";import{join as Qn}from"node:path";import{Worker as wa}from"node:worker_threads";var Tr=`// Linux x86-64 ABI. Compiled in memory by Bun's bundled TCC; no system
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
`;var Zn=`// macOS implementation of the batched small-file writer. The batch layout is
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
`;var ka=ga(import.meta.url),ba=`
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
`,ei=16,ti=16,va=1,Ea=2,Mr=2147483647;function $t(e,t){if(!Number.isSafeInteger(e)||e<0||e>Mr-(t-1))throw Error("write batch too large");return e+t-1&~(t-1)}function ri(e){return Number.isInteger(e)&&e>=0&&e<=4294967295}function ni(){if(process.platform!=="linux"||process.arch!=="x64"||typeof Bun>"u")return;let e;try{let{cc:t}=ka("bun:ffi");e=ha(Qn(ya(),"fast-cache-"));let r=Qn(e,"write.c");return pa(r,Tr,{flag:"wx"}),t({source:r,symbols:{writeBatch:{args:["ptr","i32"],returns:"i32"}}})}catch{return}finally{if(e)ma(e,{recursive:!0,force:!0})}}function ii(e,t){let r=si(t),n=Buffer.from(r),i=new DataView(r),s;try{s=e.symbols.writeBatch(n,r.byteLength)}catch{s=void 0}return{buffer:n,dataOffset:i.getUint32(4,!0),results:new Int32Array(r,i.getUint32(8,!0),t.length),status:s}}function si(e){let t=e.length,r=0,n=0,i=0;for(let g of e){if(g.path.includes("\x00"))throw Error("write path contains NUL");if(!Number.isSafeInteger(g.size)||g.size<0||g.size>Mr)throw Error("invalid write job size");if(!Number.isInteger(g.mode)||g.mode<0||g.mode>65535)throw Error("invalid write job mode");let m=0;for(let w of g.chunks)if(m+=w.length,!Number.isSafeInteger(m)||m>g.size)throw Error("write job chunk size mismatch");if(m!==g.size)throw Error("write job chunk size mismatch");if(r+=Buffer.byteLength(g.path)+1,n+=g.size,n>Mr)throw Error("write batch too large");if(!ri(g.mtime))i++}let s=ei+t*ti,a=$t(s+r,8),o=$t(a+n,4),c=$t(o+t*4,8),l=new ArrayBuffer($t(c+i*8,8)),d=new DataView(l),h=new Uint8Array(l),p=Buffer.from(l);d.setUint32(0,t,!0),d.setUint32(4,a,!0),d.setUint32(8,o,!0);let u=s,y=a,k=c;for(let g=0;g<t;g++){let m=e[g],w=ei+g*ti,x=Buffer.byteLength(m.path),_=ri(m.mtime);if(p.write(m.path,u,x,"utf8"),h[u+x]=0,d.setUint32(w,u,!0),d.setUint32(w+4,m.size,!0),d.setUint16(w+8,m.mode,!0),_)d.setUint16(w+10,m.size>0?va:0,!0),d.setUint32(w+12,m.mtime,!0);else d.setUint16(w+10,Ea,!0),d.setUint32(w+12,k,!0),d.setFloat64(k,m.mtime,!0),k+=8;u+=x+1;for(let N of m.chunks)h.set(N,y),y+=N.length;m.chunks.length=0}return l}var Sa=1048576,Ca=67108864,_a=256;class Rr{workers=[];queue=[];batchSize;maxPending;maxPendingBytes;capacityWaiters=[];pending=0;pendingBytes=0;closed=!1;diag;constructor(e,t={}){let r=t.wide===!0,n=Math.max(1,e);if(this.diag=process.env.FAST_CACHE_WRITE_DIAG==="1"?{workers:n,batchSize:0,enqueuedJobs:0,queueDepthMax:0,pendingMax:0,capacityWaits:0,capacityWaitMs:0,dispatchBatches:0,workerBatchCount:0,workerBatchMs:0,workerBatchMaxMs:0,workerFiles:0,workerJsFiles:0,workerNativeFiles:0,workerOverwrites:0,workerUnlinks:0,workerChmods:0,workerFutimens:0,workerCreateMs:0,workerWriteMs:0,workerMetaMs:0,workerCloseMs:0,postMessageMs:0,closeWaitMs:0}:void 0,this.batchSize=Math.max(1,t.batchSize??(r?_a:process.platform==="linux"?64:32)),this.maxPending=Math.max(1,t.maxPending??(r?1024:256)),this.maxPendingBytes=r?Ca:Number.POSITIVE_INFINITY,this.diag)this.diag.batchSize=this.batchSize;for(let i=0;i<n;i++)try{let s=process.env.FAST_CACHE_NATIVE_WRITE,a=new wa(ba,{eval:!0,workerData:typeof Bun>"u"?void 0:process.platform==="linux"&&process.arch==="x64"?s==="0"?void 0:Tr:process.platform==="darwin"&&s==="1"?Zn:void 0}),o={worker:a,busy:!1,dead:!1,jobs:[]};a.on("message",(l)=>{if(this.diag){if(o.dispatchStartedAt!==void 0){let p=performance.now()-o.dispatchStartedAt;this.diag.workerBatchCount++,this.diag.workerBatchMs+=p,this.diag.workerBatchMaxMs=Math.max(this.diag.workerBatchMaxMs,p),o.dispatchStartedAt=void 0}let h=l.__diag;if(h)this.diag.workerFiles+=h.files??0,this.diag.workerJsFiles+=h.jsFiles??0,this.diag.workerNativeFiles+=h.nativeFiles??0,this.diag.workerOverwrites+=h.overwrites??0,this.diag.workerUnlinks+=h.unlinks??0,this.diag.workerChmods+=h.chmods??0,this.diag.workerFutimens+=h.futimens??0,this.diag.workerCreateMs+=h.createMs??0,this.diag.workerWriteMs+=h.writeMs??0,this.diag.workerMetaMs+=h.metaMs??0,this.diag.workerCloseMs+=h.closeMs??0}let d=o.jobs;o.jobs=[],o.busy=!1;for(let h=0;h<d.length;h++){let p=l[h];d[h].onDone(p===void 0?void 0:Error(p)),this.pending--,this.pendingBytes-=d[h].job.size}this.wakeCapacity(),this.dispatch()});let c=(l)=>{o.dead=!0;for(let d of o.jobs)d.onDone(l),this.pending--,this.pendingBytes-=d.job.size;if(o.jobs=[],o.busy=!1,!this.available)this.failQueued(l);this.wakeCapacity(),this.dispatch()};a.on("error",c),a.on("exit",()=>c(Error("write worker exited"))),this.workers.push(o)}catch{break}}get available(){return!this.closed&&this.workers.some((e)=>!e.dead)}enqueue(e,t){if(!this.available){t(Error("write pool unavailable"));return}if(!this.hasCapacity(e.size))return this.waitForCapacity(e,t);if(this.pending++,this.pendingBytes+=e.size,this.queue.push({job:e,onDone:t}),this.diag)this.diag.enqueuedJobs++,this.diag.queueDepthMax=Math.max(this.diag.queueDepthMax,this.queue.length),this.diag.pendingMax=Math.max(this.diag.pendingMax,this.pending);this.dispatch()}hasCapacity(e){if(this.pending>=this.maxPending)return!1;return this.pending===0||this.pendingBytes+e<=this.maxPendingBytes}async waitForCapacity(e,t){while(this.available&&!this.hasCapacity(e.size))if(this.diag){let r=performance.now();this.diag.capacityWaits++,await new Promise((n)=>this.capacityWaiters.push({size:e.size,resolve:n})),this.diag.capacityWaitMs+=performance.now()-r}else await new Promise((r)=>this.capacityWaiters.push({size:e.size,resolve:r}));return this.enqueue(e,t)}wakeCapacity(){while(this.capacityWaiters.length>0&&this.hasCapacity(this.capacityWaiters[0].size))this.capacityWaiters.shift().resolve()}dispatch(){if(this.closed)return;for(let e of this.workers){if(e.busy||e.dead)continue;if(this.queue.length===0)return;let t=Math.min(this.batchSize,this.queue.length),r=0;for(let i=0;i<t;i++){let s=this.queue[i].job.size;if(i&&r+s>Sa){t=i;break}r+=s}if(process.platform==="linux"&&t<this.queue.length){let i=this.queue[t].job.path,s=i.slice(0,i.lastIndexOf("/")+1),a=t;while(a>t/2&&this.queue[a-1].job.path.startsWith(s))a--;if(a>t/2)t=a}let n=this.queue.splice(0,t);if(e.busy=!0,e.jobs=n,this.diag)this.diag.dispatchBatches++,e.dispatchStartedAt=performance.now();try{let i=si(n.map((s)=>s.job));if(this.diag){let s=performance.now();e.worker.postMessage(i,[i]),this.diag.postMessageMs+=performance.now()-s}else e.worker.postMessage(i,[i])}catch(i){if(this.diag)e.dispatchStartedAt=void 0;e.busy=!1,e.jobs=[];for(let s of n)s.onDone(i),this.pending--,this.pendingBytes-=s.job.size;this.wakeCapacity()}}}failQueued(e){for(let t of this.queue.splice(0))t.onDone(e),this.pending--,this.pendingBytes-=t.job.size}async close(){let e=this.diag?performance.now():0;if(this.closed=!0,this.failQueued(Error("write pool closed")),this.wakeCapacity(),await Promise.allSettled(this.workers.map((t)=>t.worker.terminate())),this.diag)this.diag.closeWaitMs=performance.now()-e;this.workers.length=0}}var Pr=new Map,ui=!1;function Br(e){if(!ui)ui=!0,process.on("exit",()=>{for(let[n,i]of Pr)process.stderr.write(`leaked FileHandle fd=${n}
${i}
`)});let t=e.fd;Pr.set(t,Error(`opened fd ${t}`).stack??"");let r=e.close.bind(e);return e.close=async()=>(Pr.delete(t),r()),e}var Ia=16777216,Kt=Promise.resolve(),fi=64,Ua=128,hi=4e4,Wa=1048576,Yt=4194304,za=4194304,Ha=/(?:^|\/)\.{1,2}(?:\/|$)|^\/|\/\/|\/$|\0/,Dr=Te.O_NOFOLLOW??0,$a=8,Va="/usr/bin/chattr";function Ka(e,t){if(process.platform!=="linux")return{status:null,error:Error("chattr is only available on Linux")};let r=Aa(e,t,{stdio:"ignore",windowsHide:!0});return{status:r.status,error:r.error}}function _t(){return process.platform==="win32"}function Ya(e){let t=e.replace(/\//g,"\\");if(/^(\\\\[?.]\\)/.test(t)||t.includes("\\\\.\\"))return"Unsafe Windows device path";let r=t.split("\\");for(let n=0;n<r.length;n++){let i=r[n];if(!i||i==="."||i==="..")continue;if(i.endsWith(".")||i.endsWith(" "))return"Unsafe Windows path component";let s=n===0&&/^[a-zA-Z]:$/.test(i);if(!s&&i.includes(":"))return"Unsafe Windows path component";if(s)continue;let a=i.split(".")[0].toLowerCase();if(/^(con|prn|aux|nul|com[1-9]|lpt[1-9])$/.test(a))return"Reserved Windows device name"}return}function Ga(e){let t=U.resolve(e);if(_t())t=t.toLowerCase();return t}function de(e,t){let r=e,n=t;if(_t())r=r.toLowerCase(),n=n.toLowerCase();if(r===n)return!0;let i=n.endsWith(U.sep)?n:`${n}${U.sep}`;return r.startsWith(i)}class Ir{destination;allowedRoots;concurrency;maxBuffered;umask;signal;onEntry;onWarning;deferDirectoryMetadata;blockedSymlinks;fastTar;onDeferredHardlink;state="header";remainder=Buffer.alloc(0);parsedBytes=0;currentFile;remainingData=0;remainingPadding=0;fileWritten=0;meta;pendingPax;globalPax=new Map;pendingLongName;pendingLongLink;activeFiles=0;pendingFiles=0;completedFiles=0;gcEvery=Math.max(0,parseInt(process.env.FAST_CACHE_GC_EVERY??"10000",10));bufferedBytes=0;slotWaiters=[];bufferWaiters=[];drainWaiters=[];firstError;dirSafe=new Set;lastDir="";lastDirSync="";dirPromises=new Map;symlinkParents=new Set;canonicalRootsPromise;canonicalRootsSyncCache;syncLimit;writeWorkers;writeWorkersAuto;wide=!1;archiveBytes;smallFiles=0;writePool;pendingHardlinks=[];pendingHardlinkTargets=new Map;hardlinkConcurrency;hardlinkSourceMs=0;hardlinkSafetyMs=0;hardlinkTargetPrepMs=0;hardlinkLinkMs=0;finishWriterWaitMs=0;finishHardlinkMs=0;finishDirMetaMs=0;openHandles=0;dirMeta=new Map;inlineJobs=[];inlineNative;inlineNativeChecked=!1;inlineFiles=0;inlineBytes=0;inlineHostCache;noatimeRoots;noatimeSpawn;onDirectoryCreated;noatimeCalls=0;noatimeWarned=!1;onFirstFileStart;onFirstFileOpen;firstFileStarted=!1;firstFileOpened=!1;stats={entries:0,files:0,directories:0,symlinks:0,hardlinks:0,skipped:0,fileBytes:0,maxBufferedBytes:0,maxActiveFiles:0,inlineNativeFiles:0,noatimeRoots:0};constructor(e){this.destination=U.resolve(e.destination);let t=[this.destination,...e.allowedRoots??[]].map(Ga);this.allowedRoots=[...new Set(t)],this.concurrency=Math.max(1,e.concurrency??64),this.maxBuffered=Math.max(1048576,e.maxBufferedBytes??134217728),this.umask=e.umask??process.umask(),this.signal=e.signal,this.onEntry=e.onEntry,this.onWarning=e.onWarning,this.deferDirectoryMetadata=e.deferDirectoryMetadata===!0,this.blockedSymlinks=(e.blockedSymlinks??[]).map((c)=>U.isAbsolute(c)?U.normalize(c):U.resolve(this.destination,c)),this.fastTar=e.fastTar===!0,this.onDeferredHardlink=e.onDeferredHardlink;let r=parseInt(process.env.FAST_CACHE_HARDLINK_CONCURRENCY??"",10);this.hardlinkConcurrency=Number.isFinite(r)&&r>0?Math.min(64,Math.floor(r)):Math.min(32,this.concurrency);let n=e.noatimeRoots;this.noatimeRoots=n&&n.length>0?new Set(n.map((c)=>U.resolve(c))):void 0,this.noatimeSpawn=e.noatimeSpawn??Ka,this.onDirectoryCreated=e.onDirectoryCreated,this.onFirstFileStart=e.onFirstFileStart,this.onFirstFileOpen=e.onFirstFileOpen;let i=process.platform==="win32"?4:process.platform==="darwin"?4:process.platform==="linux"?2:0,s=process.env.FAST_CACHE_WRITE_WORKERS;this.writeWorkersAuto=s===void 0||s==="auto";let a=Math.max(0,parseInt(s&&s!=="auto"?s:String(i),10));this.writeWorkers=a;let o=process.env.FAST_CACHE_SYNC_EXTRACT_LIMIT;this.syncLimit=o!==void 0?Math.max(0,parseInt(o,10)):a>0?262144:0}checkAllowedResolved(e,t){if(e.includes("\x00"))throw new P(`Tar entry contains a NUL byte: ${JSON.stringify(t)}`);if(_t()){if(/^[a-zA-Z]:/.test(t)||t.startsWith("//")||t.startsWith("\\\\")){if(!this.allowedRoots.some((r)=>de(e,r)))throw new P(`Tar entry escapes allowed roots: ${t}`)}}if(!this.allowedRoots.some((r)=>de(e,r)))throw new P(`Tar entry escapes allowed roots: ${t}`)}resolveEntryTarget(e){if(!e)throw new P("Tar entry has an empty name");if(_t()){let r=Ya(e);if(r)throw new P(`${r}: ${e}`)}let t;if(U.sep==="/"&&this.destination!=="/"&&!Ha.test(e))t=`${this.destination}/${e}`;else{let r=_t()?e.replace(/\//g,"\\"):e;t=U.isAbsolute(r)?U.normalize(r):U.resolve(this.destination,r),this.checkAllowedResolved(t,e)}for(let r of this.blockedSymlinks)if(t!==r&&de(t,r))throw new P(`Tar entry is below an archive symlink: ${e}`);return t}isBoundaryOrAncestor(e){if(de(this.destination,e))return!0;for(let t of this.allowedRoots)if(de(t,e))return!0;return!1}get openFileHandles(){return this.openHandles}setFastTar(e){this.fastTar=e,this.refreshWide()}setArchiveBytes(e){this.archiveBytes=e,this.refreshWide()}adaptiveLargeFramed(){return this.writeWorkersAuto&&this.fastTar&&this.archiveBytes!==void 0&&this.archiveBytes>=za&&process.platform==="linux"&&process.arch==="x64"&&typeof Bun<"u"&&Ba()>=4}refreshWide(){this.wide=this.adaptiveLargeFramed()}workerCount(){if(!this.adaptiveLargeFramed())return this.writeWorkers;return Math.max(this.writeWorkers,4)}canonicalRoots(){return this.canonicalRootsPromise??=(async()=>{let e=[];for(let t of this.allowedRoots)try{e.push(await Fr(t))}catch{e.push(t)}return e})(),this.canonicalRootsPromise}canonicalRootsSync(){if(!this.canonicalRootsSyncCache){let e=[];for(let t of this.allowedRoots)try{e.push(di(t))}catch{e.push(t)}this.canonicalRootsSyncCache=e}return this.canonicalRootsSyncCache}ensureParentSync(e){if(!this.wide||U.sep!=="/"){this.ensureDirSync(U.dirname(e));return}let t=e.lastIndexOf("/");if(t<=0){this.ensureDirSync(U.dirname(e));return}let r=e.slice(0,t);if(this.hasSymlinkAncestor(r))throw new P(`Refusing to write through archive-created symlink: ${r}`);if(r===this.lastDirSync)return;if(this.dirSafe.has(r)){this.lastDirSync=r;return}this.ensureDirSync(r)}hasSymlinkAncestor(e){if(this.symlinkParents.size===0)return!1;for(let t of this.symlinkParents)if(de(e,t))return!0;return!1}invalidateDirectoryState(e){let t=U.resolve(e),r=(n)=>{let i=U.resolve(n);return i===t||de(i,t)};for(let n of[...this.dirSafe])if(r(n))this.dirSafe.delete(n);if(this.lastDirSync&&r(this.lastDirSync))this.lastDirSync="";if(this.lastDir&&r(this.lastDir))this.lastDir="";for(let n of[...this.dirPromises.keys()])if(r(n))this.dirPromises.delete(n);for(let n of[...this.dirMeta.keys()])if(r(n))this.dirMeta.delete(n)}async drainPendingFiles(){this.flushInline();while(this.pendingFiles>0)await new Promise((e)=>this.drainWaiters.push(e))}maybeApplyNoatime(e){if(!this.noatimeRoots?.has(e))return;if(this.noatimeCalls>=$a)return;this.noatimeCalls++;let t;try{t=this.noatimeSpawn(Va,["+A",e])}catch(r){t={status:null,error:r}}if(t.error||t.status!==0){if(!this.noatimeWarned){this.noatimeWarned=!0;let r=t.error?.message??`chattr exited with ${t.status}`;this.onWarning?.(`Could not set no-atime on ${e}: ${r}`)}return}this.stats.noatimeRoots++}notifyDirectoryCreated(e){if(!this.onDirectoryCreated)return;try{this.onDirectoryCreated(e)}catch{}}ensureDirSync(e){if(e===this.lastDirSync&&!this.hasSymlinkAncestor(U.resolve(e)))return;let t=U.resolve(e);if(t===U.parse(t).root){this.dirSafe.add(t),this.lastDirSync=e;return}if(this.hasSymlinkAncestor(t))throw new P(`Refusing to write through archive-created symlink: ${t}`);if(this.dirSafe.has(t)){this.lastDirSync=e;return}let r=U.dirname(t);if(r!==t)this.ensureDirSync(r);try{La(t),this.dirSafe.add(t),this.lastDirSync=e,this.maybeApplyNoatime(t),this.notifyDirectoryCreated(t);return}catch(i){if(i.code!=="EEXIST")throw i}let n=Nr(t);if(n.isSymbolicLink()){if(!this.isBoundaryOrAncestor(t)){let i=di(t);if(!this.canonicalRootsSync().some((s)=>de(i,s)))throw new P(`Directory symlink points outside allowed roots: ${t}`)}}else if(!n.isDirectory())throw new P(`Expected a directory at ${t}`);this.dirSafe.add(t),this.lastDirSync=e}async ensureDir(e){if(e===this.lastDir&&!this.hasSymlinkAncestor(U.resolve(e)))return;let t=U.resolve(e);if(t===U.parse(t).root){this.dirSafe.add(t),this.lastDir=e;return}if(this.hasSymlinkAncestor(t))throw new P(`Refusing to write through archive-created symlink: ${t}`);if(this.dirSafe.has(t)){this.lastDir=e;return}let r=this.dirPromises.get(t);if(r)return r;let n=U.dirname(t),i=(async()=>{if(n!==t)await this.ensureDir(n);try{await Fa(t),this.dirSafe.add(t),this.lastDir=e,this.maybeApplyNoatime(t),this.notifyDirectoryCreated(t);return}catch(a){if(a.code!=="EEXIST")throw a}let s=await st(t);if(s.isSymbolicLink()){if(!this.isBoundaryOrAncestor(t)){let a=await Fr(t);if(!(await this.canonicalRoots()).some((c)=>de(a,c)))throw new P(`Directory symlink points outside allowed roots: ${t}`)}}else if(!s.isDirectory())throw new P(`Expected a directory at ${t}`);this.dirSafe.add(t),this.lastDir=e})();this.dirPromises.set(t,i);try{await i}finally{this.dirPromises.delete(t)}}async acquireSlot(){while(this.activeFiles>=this.concurrency)await new Promise((e)=>this.slotWaiters.push(e));if(this.activeFiles++,this.activeFiles>this.stats.maxActiveFiles)this.stats.maxActiveFiles=this.activeFiles}releaseSlot(){this.activeFiles--,this.slotWaiters.shift()?.()}async throttle(){while(this.bufferedBytes>this.maxBuffered)await new Promise((e)=>this.bufferWaiters.push(e))}notifyWrite(e){if(this.bufferedBytes-=e,this.bufferedBytes>this.stats.maxBufferedBytes)this.stats.maxBufferedBytes=this.bufferedBytes;if(this.bufferedBytes<=this.maxBuffered){let t=this.bufferWaiters.splice(0);for(let r of t)r()}}fail(e){if(!this.firstError)this.firstError=e}pendingFileDone(){if(this.pendingFiles--,this.completedFiles++,this.gcEvery>0&&this.completedFiles%this.gcEvery===0&&typeof globalThis.Bun?.gc==="function")globalThis.Bun.gc(!0);if(this.pendingFiles===0){let e=this.drainWaiters.splice(0);for(let t of e)t()}}startFile(e,t){if(this.supersedePendingHardlinks(t),!this.firstFileStarted)this.firstFileStarted=!0,this.onFirstFileStart?.();let r=(e.mode||420)&~this.umask,n={target:t,mode:r,mtime:e.mtime,size:e.size,chunks:[],buffered:0,written:0,needsChmod:!1,done:!1,sync:!1,ready:Kt,flushing:Kt};this.currentFile=n,this.fileWritten=0,this.remainingData=e.size,this.remainingPadding=(B-e.size%B)%B,this.pendingFiles++;let i=this.syncLimit>0&&e.size<=this.syncLimit;if(n.sync=i,i)return;let s=(async()=>{await this.ensureDir(U.dirname(t)),await this.acquireSlot();let a=Te.O_WRONLY|Te.O_CREAT|Te.O_EXCL|Dr;try{try{if(n.handle=Br(await Or(t,a,r)),this.openHandles++,!this.firstFileOpened)this.firstFileOpened=!0,this.onFirstFileOpen?.()}catch(o){let c=o.code;if(c==="EEXIST"||c==="ELOOP"){let l=await st(t).catch(()=>{return});if(l?.isDirectory()&&!l.isSymbolicLink())throw new P(`Cannot replace directory with file: ${t}`);if(l){if(await Ct(t),this.invalidateDirectoryState(t),n.handle=Br(await Or(t,a,r)),this.openHandles++,!this.firstFileOpened)this.firstFileOpened=!0,this.onFirstFileOpen?.()}else if(n.handle=Br(await Or(t,a,r)),this.openHandles++,!this.firstFileOpened)this.firstFileOpened=!0,this.onFirstFileOpen?.()}else throw o}if((r&3584)!==0)n.needsChmod=!0}catch(o){throw this.fail(o),this.releaseSlot(),this.pendingFileDone(),o}})();n.ready=s,s.catch(()=>{})}async flushJob(e){if(e.chunks.length===0)return;if(await e.ready,!e.handle)throw new P(`Failed to open ${e.target}`);let t=e.chunks;e.chunks=[];let r=e.buffered;e.buffered=0;try{if(t.length===1){let n=t[0];await e.handle.write(n,0,n.byteLength,null)}else{let n=e.handle;if(typeof n.writev==="function")await n.writev(t);else for(let i of t)await e.handle.write(i,0,i.byteLength,null)}}finally{this.notifyWrite(r)}}writeData(e){let t=this.currentFile;if(!t)throw new P("Tar data appeared without a file header");if(t.sync){t.chunks.push(e),t.buffered+=e.byteLength,t.written+=e.byteLength;return}return this.writeDataAsync(t,e)}async writeDataAsync(e,t){if(e.chunks.push(t),e.buffered+=t.byteLength,e.written+=t.byteLength,this.bufferedBytes+=t.byteLength,this.bufferedBytes>this.stats.maxBufferedBytes)this.stats.maxBufferedBytes=this.bufferedBytes;if(e.buffered>=4194304)e.flushing=e.flushing.then(()=>this.flushJob(e)),await e.flushing;if(this.bufferedBytes>this.maxBuffered)await this.throttle()}endFileData(){let e=this.currentFile;if(!e)return;if(this.currentFile=void 0,e.sync){if(e.written!==e.size){this.fail(new P(`Truncated data for ${e.target}: expected ${e.size}, got ${e.written}`)),this.pendingFileDone();return}if(this.writePool?.available){e.done=!0;try{return this.ensureParentSync(e.target),this.writePool.enqueue({path:e.target,chunks:e.chunks,size:e.size,mode:e.mode,mtime:e.mtime},this.workerDone)?.catch(this.workerDone)}catch(r){this.fail(r),this.pendingFileDone()}return}try{this.finishSyncFile(e)}catch(r){this.fail(r)}finally{this.pendingFileDone()}return}let t=(async()=>{await e.ready;try{if(await e.flushing,await this.flushJob(e),e.written!==e.size)throw new P(`Truncated data for ${e.target}: expected ${e.size}, got ${e.written}`);if(e.handle){if(e.needsChmod)await e.handle.chmod(e.mode);let r=e.mtime<0?new Date(e.mtime*1e3):e.mtime;await e.handle.utimes(r,r)}}finally{if(e.handle){let r=e.handle;e.handle=void 0,await r.close().catch(()=>{return}),this.openHandles--}}})().catch((r)=>{this.fail(r)}).finally(()=>{this.releaseSlot(),this.pendingFileDone()})}workerDone=(e)=>{if(e)this.fail(e);this.pendingFileDone()};finishSyncFile(e){if(e.done)return;if(e.done=!0,e.written!==e.size)throw new P(`Truncated data for ${e.target}: expected ${e.size}, got ${e.written}`);this.ensureParentSync(e.target);let t=Te.O_WRONLY|Te.O_CREAT|Te.O_EXCL|Dr,r,n=!1;try{try{r=Vt(e.target,t,e.mode)}catch(i){let s=i.code;if(s!=="EEXIST"&&s!=="ELOOP")throw i;let a=(()=>{try{return Nr(e.target)}catch{return}})();if(a?.isDirectory()&&!a.isSymbolicLink())throw new P(`Cannot replace directory with file: ${e.target}`);if(a)Ta(e.target),this.invalidateDirectoryState(e.target),r=Vt(e.target,t,e.mode);else r=Vt(e.target,t,e.mode)}if(!this.firstFileOpened)this.firstFileOpened=!0,this.onFirstFileOpen?.();if((e.mode&3584)!==0)n=!0;try{if(e.chunks.length===1)li(r,e.chunks[0]);else if(e.chunks.length>1)try{Ra(r,e.chunks)}catch(s){let a=s.code;if(a!=="ENOSYS"&&a!=="EINVAL"&&a!=="ENOTSUP")throw s;for(let o of e.chunks)li(r,o)}if(n)oi(r,e.mode);let i=e.mtime<0?new Date(e.mtime*1e3):e.mtime;ci(r,i,i)}finally{ai(r)}}catch(i){throw i}}inlineHost(){if(this.inlineHostCache===void 0)this.inlineHostCache=process.platform==="linux"&&process.arch==="x64"&&typeof Bun<"u"&&/intel/i.test(Da()[0]?.model??"");return this.inlineHostCache}inlineEligible(){if(!this.fastTar||this.inlineFiles>=hi)return!1;let e=this.archiveBytes;if(e===void 0||e<=0||e>Wa)return!1;if(!this.writeWorkersAuto||this.syncLimit<=0)return!1;return this.inlineHost()}inlineNativeReady(){if(!this.inlineNativeChecked)this.inlineNativeChecked=!0,this.inlineNative=ni();return this.inlineNative!==void 0}inlineEntry(e){return!this.onEntry&&e<=Yt&&this.inlineEligible()&&this.inlineNativeReady()}enqueueInline(e){if(this.inlineBytes>0&&this.inlineBytes+e.size>Yt)this.flushInline();if(this.inlineJobs.push(e),this.inlineBytes+=e.size,this.inlineFiles++,this.inlineBytes>=Yt||this.inlineJobs.length>=Ua||this.inlineFiles>=hi)this.flushInline()}finishInlineJob(e,t){this.finishSyncFile({target:e.path,mode:e.mode,mtime:e.mtime,size:e.size,chunks:[t],buffered:t.byteLength,written:e.size,needsChmod:!1,done:!1,sync:!0,ready:Kt,flushing:Kt})}flushInline(){let e=this.inlineJobs;if(e.length===0)return;this.inlineJobs=[],this.inlineBytes=0;let t;try{t=ii(this.inlineNative,e)}catch(n){for(let i=0;i<e.length;i++)this.fail(n),this.pendingFileDone();return}if(t.status!==void 0&&t.status<0){let n=Error(`Invalid write batch layout (${t.status})`);for(let i=0;i<e.length;i++)this.fail(n),this.pendingFileDone();return}let r=t.dataOffset;for(let n=0;n<e.length;n++){let i=e[n],s=t.buffer.subarray(r,r+i.size);r+=i.size;let a=t.status===void 0?1:t.results[n];if(a===0){this.stats.inlineNativeFiles++,this.pendingFileDone();continue}if(a<0){this.fail(Error(`Cannot write ${i.path} (errno ${-a})`)),this.pendingFileDone();continue}try{this.finishInlineJob(i,s)}catch(o){this.fail(o)}this.pendingFileDone()}}async handleDirectory(e,t){if(this.supersedePendingHardlinks(t),this.syncLimit>0)this.ensureDirSync(t);else await this.ensureDir(t);if(this.stats.directories++,!this.deferDirectoryMetadata)this.dirMeta.set(t,{mode:e.mode,mtime:e.mtime})}async handleSymlink(e,t){if(this.supersedePendingHardlinks(t),await this.ensureDir(U.dirname(t)),await this.drainPendingFiles(),this.isBoundaryOrAncestor(t))throw new P(`Cannot replace a trusted path boundary with symlink: ${t}`);try{let r=await st(t);if(r.isDirectory()&&!r.isSymbolicLink())throw new P(`Cannot replace directory with symlink: ${t}`);await Ct(t),this.invalidateDirectoryState(t)}catch(r){if(r.code!=="ENOENT")throw r}await Pa(e.linkname,t);try{await Oa(t,e.mtime,e.mtime)}catch(r){let n=r.code;if(n!=="ENOSYS"&&n!=="EPERM"&&n!=="ENOTSUP")throw r}this.invalidateDirectoryState(t),this.symlinkParents.add(t),this.stats.symlinks++}async handleHardlink(e,t){let r=this.resolveEntryTarget(e.linkname);await this.ensureDir(U.dirname(t));let n={target:t,linkTarget:r,rank:this.pendingHardlinks.length,superseded:!1};this.pendingHardlinks.push(n);let i=this.pendingHardlinkTargets.get(t);if(i)i.push(n);else this.pendingHardlinkTargets.set(t,[n]);this.stats.hardlinks++}supersedePendingHardlinks(e){let t=this.pendingHardlinkTargets.get(e);if(!t)return;for(let r of t)r.superseded=!0;this.pendingHardlinkTargets.delete(e)}async handleEntry(e){if(this.stats.entries++,this.onEntry?.(e),!this.fastTar&&e.sparse)throw new P(`Sparse tar entries are not supported: ${e.name}`);if(e.type==="pax"||e.type==="globalPax"||e.type==="longname"||e.type==="longlink")return;let t;try{t=this.resolveEntryTarget(e.name)}catch(r){throw r}switch(e.type){case"dir":await this.handleDirectory(e,t);return;case"symlink":await this.handleSymlink(e,t);return;case"hardlink":await this.handleHardlink(e,t);return;case"fifo":case"char":case"block":this.stats.skipped++,this.onWarning?.(`Skipping special file in cache archive: ${e.name}`);return;case"file":this.startFile(e,t),this.stats.files++;return}}beginMeta(e){if(e.size>Ia)throw new P(`Tar metadata entry is too large (${e.size} bytes)`);if(this.meta={entry:e,remaining:e.size,padding:(B-e.size%B)%B,chunks:[],collected:0},this.state=e.size===0?"header":"meta",e.size===0)this.applyMeta()}applyMeta(){let e=this.meta;if(!e)return;this.meta=void 0;let t=Buffer.concat(e.chunks,e.collected);switch(e.entry.type){case"globalPax":{for(let[r,n]of Ar(t))this.globalPax.set(r,n);break}case"pax":{let r=new Map(this.globalPax);for(let[n,i]of Ar(t))r.set(n,i);this.pendingPax=r;break}case"longname":this.pendingLongName=t.toString("utf8").replace(/\0.*$/s,"");break;case"longlink":this.pendingLongLink=t.toString("utf8").replace(/\0.*$/s,"");break}}consumeMeta(e){let t=this.meta,r=Math.min(t.remaining,e.byteLength);if(r>0)t.chunks.push(Buffer.from(e.subarray(0,r))),t.collected+=r,t.remaining-=r;if(t.remaining===0)this.applyMeta(),this.remainingPadding=(B-t.collected%B)%B,this.state=this.remainingPadding>0?"padding":"header"}beginEntryFromHeader(e,t){let n=jn(e,this.parsedBytes-B,!this.fastTar).entry;if(this.fastTar){if(n.type==="globalPax"||n.type==="longname"||n.type==="longlink")throw new P(`Fast archive contains unsupported metadata entry: ${n.type}`)}if(n.type==="pax"||n.type==="globalPax"||n.type==="longname"||n.type==="longlink"){this.beginMeta(n);return}if(this.pendingLongName!==void 0)n.name=this.pendingLongName;if(this.pendingLongLink!==void 0)n.linkname=this.pendingLongLink;if(this.pendingPax)n=Xn(n,this.pendingPax);if(this.pendingLongName=void 0,this.pendingLongLink=void 0,this.pendingPax=void 0,!this.fastTar&&n.type==="file"&&n.sparse)throw new P(`Sparse tar entries are not supported: ${n.name}`);if(this.remainingData=n.size,this.fileWritten=0,this.remainingPadding=(B-n.size%B)%B,n.type==="file"){this.startFile(n,this.resolveEntryTarget(n.name));let i=t-n.size-this.remainingPadding;if(!this.inlineEntry(n.size)&&!this.writePool&&this.writeWorkers>0&&this.currentFile?.sync&&(this.fastTar||++this.smallFiles>fi||i>fi*1024))this.writePool=new Rr(this.workerCount(),this.wide?{wide:!0}:void 0);if(this.stats.entries++,this.onEntry?.(n),this.stats.files++,this.state=n.size>0?"data":"padding",n.size===0)return this.endFileData()}else return this.state="padding",this.handleEntry(n)}async write(e){if(this.firstError)throw this.firstError;if(this.state==="done")return;this.signal?.throwIfAborted();try{let t=Buffer.isBuffer(e)?e:Buffer.from(e.buffer,e.byteOffset,e.byteLength),r=0;if(this.remainder.length>0){let n=B-this.remainder.length;if(t.length<n){this.remainder=Buffer.concat([this.remainder,t]);return}let i=Buffer.concat([this.remainder,t.subarray(0,n)]);if(this.remainder=Buffer.alloc(0),r=n,this.parsedBytes+=B,_r(i)){this.state="done";return}if(this.inlineJobs.length>0)this.flushInline();let s=this.beginEntryFromHeader(i,t.length-r);if(s)await s}while(r<t.length){if(this.firstError)throw this.firstError;switch(this.state){case"header":{if(t.length-r<B){this.remainder=Buffer.from(t.subarray(r)),r=t.length;break}let i=!this.onEntry&&this.inlineEligible()&&this.inlineNativeReady();if(this.fastTar&&!this.onEntry&&!this.pendingPax&&(i||this.writePool?.available)&&t[r+156]===48&&!t[r+345]){let o=he(t,r+124,12),c=r+B+Math.ceil(o/B)*B,l=i&&o<=Yt;if(o>=0&&o<=this.syncLimit&&c<=t.length&&(l||this.writePool?.available)){let d=t.indexOf(0,r),h=t.toString("utf8",r,d<0?r+100:Math.min(r+100,d)),p=this.resolveEntryTarget(h);this.ensureParentSync(p);let u=he(t,r+100,8)&4095||420,y=he(t,r+136,12),k=t.subarray(r+B,r+B+o);if(this.stats.entries++,this.stats.files++,this.stats.fileBytes+=o,this.parsedBytes+=B,this.pendingFiles++,r=c,l){this.enqueueInline({path:p,chunks:[k],size:o,mode:u&~this.umask,mtime:y});break}let g=this.writePool.enqueue({path:p,chunks:[k],size:o,mode:u&~this.umask,mtime:y},this.workerDone);if(g)await g.catch(this.workerDone);break}}let s=t.subarray(r,r+B);if(r+=B,this.parsedBytes+=B,_r(s)){this.state="done";break}if(this.inlineJobs.length>0)this.flushInline();let a=this.beginEntryFromHeader(s,t.length-r);if(a)await a;break}case"meta":{let n=this.meta.remaining;this.consumeMeta(t.subarray(r));let i=n-(this.meta?.remaining??0);if(r+=i,i===0&&this.state==="meta")r=t.length;break}case"data":{let n=t.length-r,i=Math.min(n,this.remainingData);if(i>0){if(this.currentFile){let s=this.writeData(t.subarray(r,r+i));if(s)await s;this.stats.fileBytes+=i}this.remainingData-=i,this.fileWritten+=i,r+=i}if(this.bufferedBytes>this.maxBuffered)await this.throttle();if(this.remainingData===0){if(this.state=this.remainingPadding>0?"padding":"header",this.state==="header"){let s=this.endFileData();if(s)await s}}break}case"padding":{let n=Math.min(t.length-r,this.remainingPadding);if(r+=n,this.remainingPadding-=n,this.remainingPadding===0){if(this.state="header",this.currentFile){let i=this.endFileData();if(i)await i}}break}case"done":r=t.length;break}}if(this.remainder.length>0);}catch(t){throw await this.closeCurrentAndWait().catch(()=>{return}),t}}async closeCurrentAndWait(){if(this.flushInline(),this.currentFile)await this.endFileData();while(this.pendingFiles>0)await new Promise((e)=>this.drainWaiters.push(e));await this.writePool?.close()}async finish(){let e=this.remainder.length>0&&this.state!=="done",t=this.state==="data"&&this.remainingData>0,r=this.state==="padding"&&this.remainingPadding>0,n=this.state==="meta"&&this.meta&&this.meta.remaining>0;if(e||t||r||n){if(await this.closeCurrentAndWait(),e)throw new P(`Truncated tar header (${this.remainder.length} trailing bytes)`);if(t)throw new P(`Truncated tar data (${this.remainingData} bytes missing)`);if(r)throw new P(`Truncated tar padding (${this.remainingPadding} bytes missing)`);throw new P(`Truncated tar metadata (${this.meta?.remaining??0} bytes missing)`)}let i=performance.now();await this.closeCurrentAndWait(),this.finishWriterWaitMs=performance.now()-i;let s=performance.now();await this.resolveHardlinks(),this.finishHardlinkMs=performance.now()-s;let a=performance.now();if(this.applyDirectoryMetadata(),this.finishDirMetaMs=performance.now()-a,se())f("finishWriterWaitMs",this.finishWriterWaitMs),f("finishHardlinkMs",this.finishHardlinkMs),f("finishDirMetaMs",this.finishDirMetaMs),f("hardlinkSourceMs",this.hardlinkSourceMs),f("hardlinkSafetyMs",this.hardlinkSafetyMs),f("hardlinkTargetPrepMs",this.hardlinkTargetPrepMs),f("hardlinkLinkMs",this.hardlinkLinkMs),f("hardlinkCount",this.pendingHardlinks.length),f("hardlinkConcurrency",this.hardlinkConcurrency);if(this.firstError)throw this.firstError;return this.stats}async checkHardlinkSource(e){let t=performance.now();for(let a of[...this.blockedSymlinks,...this.symlinkParents])if(de(e,a))throw new P(`Hardlink target is below an archive symlink: ${e}`);let r;try{r=await Fr(e)}catch(a){if(a.code==="ENOENT")return this.hardlinkSafetyMs+=performance.now()-t,{status:"missing"};throw a}if(!(await this.canonicalRoots()).some((a)=>de(r,a)))throw new P(`Hardlink target escapes allowed roots: ${e}`);this.hardlinkSafetyMs+=performance.now()-t;let i=performance.now(),s;try{s=await st(e,{bigint:!0})}catch(a){if(a.code==="ENOENT")return this.hardlinkSourceMs+=performance.now()-i,{status:"missing"};throw a}if(s.isSymbolicLink()||!s.isFile())throw new P(`Hardlink source is not a regular file: ${e}`);return this.hardlinkSourceMs+=performance.now()-i,{status:"ok",dev:s.dev,ino:s.ino,size:s.size}}hardlinkPathsConflict(e,t){return e===t||de(e,t)||de(t,e)}hardlinksConflict(e,t){return this.hardlinkPathsConflict(e.target,t.target)||this.hardlinkPathsConflict(e.target,t.linkTarget)||this.hardlinkPathsConflict(t.target,e.linkTarget)}async resolveOneHardlink(e,t){try{let r=t.get(e.target);if(r!==void 0&&r>e.rank)return{status:"superseded"};let n=await this.checkHardlinkSource(e.linkTarget);if(n.status==="missing")return{status:"missing"};let i=performance.now();await this.ensureDir(U.dirname(e.target));try{let o=await st(e.target);if(o.isDirectory()&&!o.isSymbolicLink())throw new P(`Cannot replace directory with hardlink: ${e.target}`);await Ct(e.target),this.invalidateDirectoryState(e.target)}catch(o){if(o.code!=="ENOENT")throw o}this.hardlinkTargetPrepMs+=performance.now()-i;let s=performance.now();await Na(e.linkTarget,e.target);let a;try{a=await st(e.target,{bigint:!0})}catch(o){throw await Ct(e.target).catch(()=>{return}),o}if(a.isSymbolicLink()||!a.isFile()||a.dev!==n.dev||a.ino!==n.ino)throw await Ct(e.target).catch(()=>{return}),new P(`Hardlink source changed while linking: ${e.linkTarget}`);return this.hardlinkLinkMs+=performance.now()-s,t.set(e.target,e.rank),{status:"linked"}}catch(r){if(r.code==="ENOENT")return{status:"missing"};return{status:"error",error:r}}}async resolveHardlinks(){let e=new Map,t=this.pendingHardlinks.filter((n)=>!n.superseded),r=!0;while(t.length>0&&r){r=!1;let n=Array(t.length),i=[],s=0,a=-1,o,c=(d,h)=>{let p={index:d,item:h,promise:Promise.resolve()};p.promise=this.resolveOneHardlink(h,e).then((u)=>{if(n[d]=u,u.status==="error"){if(a<0||d<a)a=d,o=u.error}let y=i.indexOf(p);if(y>=0)i.splice(y,1)}),i.push(p)};try{while(s<t.length||i.length>0){while(s<t.length&&i.length<this.hardlinkConcurrency&&a<0){let d=t[s];if(i.some((h)=>this.hardlinksConflict(h.item,d)))break;c(s,d),s++}if(i.length===0)break;await Promise.race(i.map((d)=>d.promise))}}finally{if(i.length>0)await Promise.all(i.map((d)=>d.promise))}if(o)throw o;let l=[];for(let d=0;d<t.length;d++){let h=n[d];if(!h||h.status==="missing")l.push(t[d]);else if(h.status==="linked")r=!0}t=l}if(t.length>0){if(this.onDeferredHardlink){for(let n of t)this.onDeferredHardlink(n.target,n.linkTarget);return}throw new P(`Unresolved hardlink targets: ${t.map((n)=>n.target).join(", ")}`)}}applyDirectoryMetadata(){let e=[...this.dirMeta].sort((t,r)=>r[0].length-t[0].length);for(let[t,r]of e)try{let n=(r.mode||493)&~this.umask,i=new Date(r.mtime*1e3),s=Nr(t);if(s.isSymbolicLink())continue;if(U.sep!=="/"||!s.isDirectory()){if(U.sep!=="/"){xa(t,n),Ma(t,i,i);continue}throw new P(`Expected a directory at ${t}`)}let a=Vt(t,Te.O_RDONLY|(Te.O_DIRECTORY??0)|Dr);try{oi(a,n),ci(a,i,i)}finally{ai(a)}}catch(n){if(n.code!=="ENOENT")throw n}}}ye();import{readdir as qa,realpath as Ja,stat as mi}from"node:fs/promises";import*as Wr from"node:os";import*as G from"node:path";var ja=/[*?[]/;function at(){let e=process.env.GITHUB_WORKSPACE;return e?G.resolve(e):process.cwd()}function Xa(e){if(e==="~")return Wr.homedir();if(e.startsWith("~/")||e.startsWith("~\\"))return G.join(Wr.homedir(),e.slice(2));return e}function pi(e){let t=e.trim();if(!t)return t;t=Xa(t);let r=t.split(/[\\/]+/);for(let n=0;n<r.length;n++){if(r[n]==="..")throw new oe(`Invalid pattern '${e}'. Relative pathing '.' and '..' is not allowed.`);if(r[n]==="."&&n!==0)throw new oe(`Invalid pattern '${e}'. Relative pathing '.' and '..' is not allowed.`)}return t}function gi(e){let t=e.trim(),r=!1;while(t.startsWith("!"))r=!r,t=t.slice(1).trim();return{negate:r,value:t}}function yi(e,t){return G.isAbsolute(e)?G.normalize(e):G.resolve(t,e)}function wi(e){return ja.test(e)}function Za(e,t){let r=yi(pi(e),t),n=G.parse(r),s=r.slice(n.root.length).split(G.sep).filter(Boolean),a=[];for(let o of s){if(wi(o))break;a.push(o)}return a.length>0?G.join(n.root,...a):n.root}function zr(e,t=at()){let r=new Set([G.resolve(t)]);for(let n of e){let{negate:i,value:s}=gi(n);if(i||!s||s.startsWith("#"))continue;try{r.add(G.resolve(Za(s,t)))}catch{}}return[...r]}function Qa(e){let t=e.replace(/\\/g,"/"),r="";for(let n=0;n<t.length;n++){let i=t[n];if(i==="*")if(t[n+1]==="*")if(n++,t[n+1]==="/")n++,r+="(?:.*/)?";else r+=".*";else r+="[^/]*";else if(i==="?")r+="[^/]";else if(i==="["){let s=n+1;if(t[s]==="!"||t[s]==="^")s++;if(t[s]==="]")s++;while(s<t.length&&t[s]!=="]")s++;if(s>=t.length)r+="\\[";else{let a=t.slice(n+1,s);if(a.startsWith("!"))a=`^${a.slice(1)}`;r+=`[${a}]`,n=s}}else if("\\^$+.|(){}".includes(i))r+=`\\${i}`;else r+=i}return new RegExp(`^${r}$`)}function ki(e,t){let r=e.replace(/\\/g,"/"),n=t.replace(/\\/g,"/"),i=globalThis.Bun;if(i?.Glob)try{return new i.Glob(r).match(n)}catch{}return Qa(r).test(n)}async function eo(e,t){let r=globalThis.Bun;if(!r?.Glob)return to(e,t);let n=[],i=new r.Glob(e);for await(let s of i.scan({cwd:t,dot:!0,onlyFiles:!1,followSymlinks:!1,absolute:!1}))n.push(s);return n}async function bi(e,t,r,n,i){i?.throwIfAborted();let s;try{s=await Ja(e)}catch{s=e}if(n.has(s))return;n.add(s);let a;try{a=await qa(e,{withFileTypes:!0})}catch{return}for(let o of a){let c=G.join(e,o.name),l=G.relative(e,c).split(G.sep).join("/");if(ki(t,l))r.push(c);if(o.isDirectory())await bi(c,t,r,n,i)}}async function to(e,t){let r=[];return await bi(t,e.split(G.sep).join("/"),r,new Set),r}async function Ur(e){try{return await mi(e),!0}catch{return!1}}async function vi(e,t=at(),r){let n=[],i=[];for(let c of e){if(!c)continue;let l=c.trim();if(!l||l.startsWith("#"))continue;let{negate:d,value:h}=gi(l);if(!h)continue;let p=pi(h),u=yi(p,t);if(d)i.push(u);else n.push(u)}let s=new Set;for(let c of n){r?.throwIfAborted();let l=G.parse(c),h=c.slice(l.root.length).split(G.sep).filter(Boolean),p=0;for(let m of h){if(wi(m))break;p++}let u=p>0?G.join(l.root,...h.slice(0,p)):l.root;if(p===h.length){if(await Ur(u))s.add(u);continue}let y=h.slice(p).join("/")||"**",k;try{k=await mi(u)}catch{continue}if(!k.isDirectory())continue;let g=await eo(y,u);for(let m of g){let w=G.resolve(u,m);if(await Ur(w))s.add(w)}if(/(^|\/)\*\*$/.test(y)&&await Ur(u))s.add(u)}let a=[];for(let c of[...s].sort()){let l=!1;for(let d of i)if(ki(d,c)){l=!0;break}if(!l)a.push(c)}let o=a.map((c)=>{let l=G.relative(t,c);return l===""?".":l.split(G.sep).join("/")});return{roots:a,names:o,workspace:t}}ge();ne();rt();it();er();import{createReadStream as zi,createWriteStream as Vo,mkdtempSync as Ko,rmSync as Hi,statSync as tr}from"node:fs";import{pipeline as Yo}from"node:stream/promises";import{spawn as Go}from"node:child_process";import*as Ge from"node:path";import{tmpdir as qo}from"node:os";function Jo(){return{entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0}}function jo(e){let t=Buffer.allocUnsafe(8+e.byteLength);return t.writeUInt32LE(407710288,0),t.writeUInt32LE(e.byteLength,4),Buffer.from(e).copy(t,8),t}function ut(e){return jo(Buffer.from(JSON.stringify(e),"utf8"))}var rr=new Uint8Array([81,42,77,24,0,0,0,0]);function en(e){return e.byteLength>=4&&e[0]===80&&e[1]===42&&e[2]===77&&e[3]===24}function Vi(e){return en(e)||e.byteLength>=4&&e[0]===81&&e[1]===42&&e[2]===77&&e[3]===24}async function $i(e,t){async function*r(){yield*e}let n=[];for await(let i of $e(r(),t))n.push(Buffer.from(i));return Buffer.concat(n)}function Xo(e,t){let r=Ee(t.root,e.workspace);return{name:r.endsWith("/")?r:`${r}/`,mode:t.rootStat.mode&4095,uid:t.rootStat.uid,gid:t.rootStat.gid,size:0,mtime:le(t.rootStat),type:"dir",linkname:"",uname:"",gname:"",devmajor:0,devminor:0}}function Zo(e){let t=Pe(e,{paxPrefix:Ge.basename(e.name)||"entry"});return[...t.preamble,t.header]}function Ki(e,t,r){if(t==="gzip")return;let n=r===void 0?lt(e):r;if(!n)return;return Qo(e,n)}async function*Qo(e,t){let r=Xo(e,t),n=Ko(Ge.join(qo(),"fast-cache-frame-")),i=process.env.FAST_CACHE_FRAGMENT_SCRIPT||"",s=i?[i,"--write-fragment"]:["--write-fragment"],a=t.groups.map((R,H)=>({index:H,group:R,output:Ge.join(n,`${H}.zst`),sidecar:Ge.join(n,`${H}.json`),stderr:[],settledBytes:0,readBytes:0,removed:!1,started:!1})),o=Jo(),c=[],l=0,d=0,h=0,p=4194304,u=0,y=0,k=0,g=0,m=0,w=0,x=0,_=0,N=0,M=[];function T(){if(!se())return;let R=0;for(let H of a){if(H.removed)continue;try{R+=tr(H.output).size}catch{}}if(g++,R<=k)return;k=R;try{let H=process.memoryUsage();m=H.heapUsed,w=H.arrayBuffers,x=H.external,_=H.rss}catch{}}let K=Math.max(1,Math.min(a.length,parseInt(process.env.FAST_CACHE_FRAGMENT_CONCURRENCY??"0",10)||a.length)),W=0,V=0,I=0,q=!1;function Y(){while(!q&&I<a.length&&W<K){let R=a[I++];if(R.started=!0,W++,W>V)V=W;let H=Go(process.execPath,[...s,R.output,e.workspace,...R.group],{env:{...process.env,FAST_CACHE_FRAGMENT_COMPRESSION:"zstd",FAST_CACHE_ZSTD_WORKERS:"0",FAST_CACHE_DEFERRED_HARDLINKS:R.sidecar},stdio:["ignore","ignore","pipe"]});R.child=H,H.stderr?.on("data",(D)=>R.stderr.push(D));let X=new Promise((D,ue)=>{H.on("error",ue),H.on("exit",(O)=>D(O??1))});R.exited=X,X.then((D)=>{if(W--,D!==0)q=!0;else{try{R.settledBytes=tr(R.output).size}catch{R.settledBytes=0}if(u+=R.settledBytes,M.push(R.settledBytes),d+=R.settledBytes,d>h)h=d;T()}Y()}).catch(()=>{W--,q=!0,Y()})}}Y();try{yield ut({t:"FCA",v:1});let H=await $i(Zo(r),"zstd-without-long");yield ut({t:"f",k:"root",n:H.byteLength}),yield H;for(let O of a){Y();let S=O.exited;if(!S)throw Error(`Save fragment ${O.index} was never started`);let E=await S;if(E!==0)throw Error(`Save fragment failed (${E}): ${Buffer.concat(O.stderr).toString("utf8").slice(-2e3)}`);let F=Qt(O.sidecar);Tt(o,F.stats),l+=(F.cpuUserMs??0)+(F.cpuSystemMs??0);for(let L of F.linkedPaths)c.push(L);d-=O.settledBytes,O.settledBytes=0;let b=tr(O.output).size;yield ut({t:"f",k:"fragment",n:b}),T();let v=zi(O.output),A=0;for await(let L of v){if(y+=L.byteLength,O.readBytes+=L.byteLength,L.byteLength>N)N=L.byteLength;if(A+=L.byteLength,A>=p)A=0,T();yield L}O.removed=!0,Hi(O.output,{force:!0}),T()}if(c.length){let O=Zt(e,c,o),S=Ge.join(n,"linked.zst");await Yo($e(O,"zstd-without-long"),Vo(S)),yield ut({t:"f",k:"links",n:tr(S).size}),yield*zi(S)}let D=await $i([Be],"zstd-without-long");yield ut({t:"f",k:"tail",n:D.byteLength}),yield D,o.entries++,o.directories+=1,te("archive.uncompressed",o.uncompressedBytes),e.onFileBytes?.(o.uncompressedBytes),yield ut({t:"end"}),f("parallelFragments",t.groups.length),f("frameEstimatedBytes",t.estimatedBytes),f("frameConcurrencyLimit",K),f("frameConcurrencyMax",V),f("deferredHardlinks",o.hardlinks),f("framedArchive",!0),f("frameWorkerCpuMs",l),f("frameOrderWaitMaxBytes",h),f("frameSpoolWrittenBytes",u),f("frameSpoolReadBytes",y),f("frameSpoolMaxBytes",k),f("frameSpoolSamples",g),f("frameSpoolMaxHeapUsedBytes",m),f("frameSpoolMaxArrayBuffersBytes",w),f("frameSpoolMaxExternalBytes",x),f("frameSpoolMaxRssBytes",_),f("frameSpoolMaxReadChunkBytes",N),f("frameSpoolFragmentBytes",M),e.onStats?.(o)}finally{for(let R of a)if(R.child&&R.child.exitCode===null)R.child.kill("SIGKILL");Hi(n,{recursive:!0,force:!0})}}ne();rt();class Yi{buffer=Buffer.alloc(0);iterator;constructor(e,t){this.iterator=async function*(){if(e.byteLength>0)yield e;yield*t}()[Symbol.asyncIterator]()}async read(e){while(this.buffer.byteLength<e){let r=await this.iterator.next();if(r.done)throw Error(`Framed archive ended ${e-this.buffer.byteLength} bytes early`);this.buffer=Buffer.concat([this.buffer,Buffer.from(r.value)])}let t=this.buffer.subarray(0,e);return this.buffer=this.buffer.subarray(e),t}async*take(e){let t=e;while(t>0){if(this.buffer.byteLength===0){let n=await this.iterator.next();if(n.done)throw Error(`Framed archive ended ${t} bytes early`);this.buffer=Buffer.from(n.value)}let r=Math.min(t,this.buffer.byteLength);yield this.buffer.subarray(0,r),this.buffer=this.buffer.subarray(r),t-=r}}async drain(){this.buffer=Buffer.alloc(0);while(!(await this.iterator.next()).done);}}async function ec(e){let t=await e.read(8),r=t.readUInt32LE(0);if(r<407710288||r>407710303)throw Error(`Expected a skippable frame, got magic 0x${r.toString(16)}`);let n=t.readUInt32LE(4);if(n>16777216)throw Error(`Framed archive metadata is too large: ${n} bytes`);let i=await e.read(n);return JSON.parse(i.toString("utf8"))}async function tc(e,t){let r=Wt("zstd");if(!r)throw Error("Frame is not zstd compressed");let n=(async()=>{for await(let i of r)te("decompressed",i.byteLength),await t.write(i)})();n.catch((i)=>r.destroy(i));try{for await(let i of e)if(!r.write(i))await tt(r);r.end(),await n}catch(i){throw r.destroy(i),await n.catch(()=>{return}),i}}async function Gi(e,t,r){let n=new Yi(e,t);while(!0){let i=await ec(n);if(i.t==="f"){if(typeof i.n!=="number"||i.n<0)throw Error("Framed archive has an invalid frame length");await tc(n.take(i.n),r);continue}if(i.t==="FCA")continue;await n.drain();return}}ge();import{createHash as rc}from"node:crypto";import{accessSync as nc,constants as ic,statSync as sc}from"node:fs";import*as qi from"node:path";function ac(e){let t=globalThis.Bun?.CryptoHasher;if(t)try{return new t("sha256").update(e).digest("hex")}catch{}return rc("sha256").update(e).digest("hex")}function ft(e,t,r=!1,n=process.platform){let i=e.slice();if(t)i.push(t);if(n==="win32"&&!r)i.push("windows-only");return i.push(Bn),ac(i.join("|"))}function oc(e){let t=process.env.PATH??"",r=process.platform==="win32"?";":":",n=process.platform==="win32"?(process.env.PATHEXT??".EXE;.CMD;.BAT;.COM").split(";"):[""];for(let i of t.split(r)){if(!i)continue;for(let s of n){let a=qi.join(i,`${e}${s}`);try{if(!sc(a).isFile())continue;if(process.platform!=="win32")nc(a,ic.X_OK);return a}catch{}}}return}function nr(){let e=(process.env.FAST_CACHE_COMPRESSION??"").trim().toLowerCase();if(e==="gzip")return"gzip";if(e==="zstd"||e==="zstd-without-long")return"zstd-without-long";let t=globalThis.Bun?.which;if(typeof t==="function")try{if(t("zstd"))return"zstd-without-long";return"gzip"}catch{}return oc("zstd")?"zstd-without-long":"gzip"}ge();ye();xe();xe();ge();ye();ne();ne();import*as sr from"node:https";import*as Zi from"node:tls";var cc=[8,0,3,6,19,31,12,4,11,14,5,32,2,10,7,13,15,30,1,18,9,16,17],tn=cc.map((e)=>`productionresultssa${e}.blob.core.windows.net`),Ji=0,dc=50,lc=120,uc=3e3,fc=3e4;function ji(){let e=process.env.FAST_CACHE_PRECONNECT_COUNT,t=e===void 0?Ji:Number(e);if(!Number.isFinite(t))return tn.slice(0,Ji);return tn.slice(0,Math.max(0,Math.min(tn.length,Math.floor(t))))}function Qi(){let e=Number(process.env.FAST_CACHE_PRECONNECT_WAIT_MS);return Number.isFinite(e)&&e>=0?e:lc}var Se=!1,rn=0,ht=0,we,Ue,mt,ir=[],Mt=0,Xi=0;function hc(){if(process.platform==="win32")return!0;if(process.env.FAST_CACHE_PRECONNECT==="0")return!0;for(let e of["HTTPS_PROXY","https_proxy","HTTP_PROXY","http_proxy","ALL_PROXY","all_proxy"])if(process.env[e])return!0;if(typeof Bun>"u"||typeof Bun.connect!=="function")return!0;return!1}function mc(){let e=Number(process.env.FAST_CACHE_PRECONNECT_THRESHOLD_MS);return Number.isFinite(e)&&e>=0?e:dc}function pc(e,t){let r=performance.now();return new Promise((n,i)=>{let s=!1,a=setTimeout(()=>{if(s)return;s=!0,i(Error("TCP probe timed out"))},3e3);a.unref?.();let o=Bun.connect;o({hostname:e,port:t,socket:{open(c){if(s)return;s=!0,clearTimeout(a);let l=performance.now()-r;try{if(typeof c.end==="function")c.end();else c.terminate?.()}catch{}n(l)},data(){},close(){},error(){}}}).catch((c)=>{if(s)return;s=!0,clearTimeout(a),i(c)})})}function Rt(e){if(e.timer)clearTimeout(e.timer),e.timer=void 0;try{e.socket.destroy()}catch{}}function nn(){if(mt)clearTimeout(mt),mt=void 0;ir=[]}function gc(e,t,r){let n=Zi.connect({host:e,port:443,servername:e,rejectUnauthorized:!0,ALPNProtocols:["http/1.1"]}),i={host:e,socket:n,ready:Promise.resolve()};i.ready=new Promise((s,a)=>{i.timer=setTimeout(()=>{if(i.readyMs!==void 0||i.error)return;i.error="preconnect timed out",Rt(i),a(Error(i.error))},uc),i.timer.unref?.(),n.once("secureConnect",()=>{if(i.error)return;if(i.timer)clearTimeout(i.timer),i.timer=void 0;i.readyMs=performance.now()-r,s()}),n.once("error",(o)=>{if(i.error)return;if(i.timer)clearTimeout(i.timer),i.timer=void 0;i.error=String(o),a(o)})}),i.ready.catch(()=>{return}),n.on("error",()=>{return}),t.set(e,i),Mt++,f("uploadPreconnectLaunched",Mt)}function yc(e){let t=new Map,r=performance.now();Xi=e.length,Mt=0,ir=e.slice(),f("uploadPreconnectPlanned",Xi),f("uploadPreconnectLaunched",0);let n=Number(process.env.FAST_CACHE_PRECONNECT_BATCH),i=Number.isFinite(n)&&n>=1?Math.floor(n):4,s=Number(process.env.FAST_CACHE_PRECONNECT_STAGGER_MS),a=Number.isFinite(s)&&s>=0?Math.floor(s):10,o=()=>{mt=void 0;let c=ir.splice(0,i);for(let l of c)gc(l,t,r);if(ir.length>0)mt=setTimeout(o,a),mt.unref?.()};return o(),t}function es(){if(Se||hc())return;if(!process.env.ACTIONS_CACHE_SERVICE_V2)return;if(ji().length===0)return;let e=process.env.ACTIONS_RESULTS_URL;if(!e)return;let t;try{t=new URL(e)}catch{return}if(t.protocol!=="https:"||t.port)return;Se=!0,rn=performance.now();let r=++ht,n=mc(),i=!1,s=!1,a=()=>{if(i)return;i=!0;let d=ji();if(f("uploadPreconnectCandidateDelayMs",Math.round((performance.now()-rn)*10)/10),d.length===0){f("uploadPreconnectCandidates",0),f("uploadPreconnectPlanned",0),Se=!1;return}we=yc(d),f("uploadPreconnectCandidates",we.size)},o=!1,c=()=>{if(r!==ht||!Se||s)return;if(!o){o=!0,setTimeout(c,0).unref?.();return}a()},l=setTimeout(c,n);l.unref?.(),pc(t.hostname,443).then((d)=>{if(s=!0,clearTimeout(l),r!==ht||!Se)return;if(f("uploadPreconnectProbeMs",Math.round(d*10)/10),d>n)a();else{if(we){nn();for(let h of we.values())Rt(h);we=void 0}Se=!1}},()=>{if(s=!0,clearTimeout(l),r!==ht)return;if(!we)Se=!1})}function ts(e){if(Ue)Ue.release();nn();let t=we;if(we=void 0,ht++,!t){Se=!1;return}let r=e.toLowerCase(),n=t.get(r);f("uploadPreconnectHost",r),f("uploadPreconnectCandidates",Mt),f("uploadPreconnectLaunchedAtClaim",Mt),f("uploadPreconnectClaimed",n!==void 0),f("uploadPreconnectClaimMs",Math.round((performance.now()-rn)*10)/10),f("uploadPreconnectReadyMs",n?.readyMs===void 0?null:Math.round(n.readyMs*10)/10);for(let a of t.values())if(a!==n)Rt(a);if(Se=!1,!n)return;let i=!1,s={host:r,socket:n.socket,ready:n.ready,isReady:()=>n.readyMs!==void 0&&!n.error,isUsable:()=>!n.error&&!n.socket.destroyed,release:()=>{if(i)return;if(i=!0,Rt(n),Ue===s)Ue=void 0}};return Ue=s,s}function rs(){if(ht++,Se=!1,nn(),we){for(let e of we.values())Rt(e);we=void 0}if(Ue)Ue.release(),Ue=void 0}class ns extends sr.Agent{socket;constructor(e){super({keepAlive:!1,maxSockets:1}),this.socket=e}createConnection(e,t){let r=this.socket;if(this.socket=void 0,r)return r;return super.createConnection(e,t)}}function is(e,t,r,n,i){let s=new URL(e);if(s.protocol!=="https:")return Promise.reject(Error("preconnected upload requires https"));let a=Number(process.env.FAST_CACHE_SOCKET_TIMEOUT_MS),o=Number.isFinite(a)&&a>0?a:fc,c=new ns(n.socket),l=Buffer.isBuffer(t)?t:Buffer.from(t.buffer,t.byteOffset,t.byteLength);return new Promise((d,h)=>{let p=!1,u=(g,m)=>{if(p)return;if(p=!0,i?.removeEventListener("abort",k),g)h(g);else d(m)},y=sr.request({protocol:"https:",hostname:s.hostname,port:s.port||443,path:`${s.pathname}${s.search}`,method:"PUT",agent:c,signal:i,headers:{...r,"Content-Length":String(l.byteLength)}},(g)=>{let m=[],w=0;g.on("data",(x)=>{if(w>=65536)return;let _=Buffer.from(x),N=Math.min(_.byteLength,65536-w);m.push(_.subarray(0,N)),w+=N}),g.on("error",(x)=>u(x)),g.on("aborted",()=>u(Error("upload response aborted"))),g.on("end",()=>{if(g.complete===!1){u(Error("upload response incomplete"));return}u(null,{status:g.statusCode??0,statusText:g.statusMessage??"",body:Buffer.concat(m).toString("utf8")})})});function k(){y.destroy(Error("upload aborted"))}if(i?.aborted)k();else i?.addEventListener("abort",k,{once:!0});y.setTimeout(o,()=>{y.destroy(Error("upload timed out"))}),y.on("error",(g)=>u(g)),y.end(l)}).finally(()=>{c.destroy(),n.release()})}function gt(e){return new Promise((t)=>setTimeout(t,e))}function as(e){if(process.platform==="win32"||process.env.FAST_CACHE_PRECONNECT==="0")return;let t=globalThis.fetch;if(!t||typeof t.preconnect!=="function")return;try{let r=t.preconnect(e);if(r&&typeof r.catch==="function")r.catch(()=>{return})}catch{}}function pt(e){return e===429||e===502||e===503||e===504||e>=500}var me={requests:0,retries:0,status429:0,status503:0};function sn(e,t){if(me.requests++,e===429)me.status429++;if(e===503)me.status503++;if(t)me.retries++}function os(e,t){return`${e.endsWith("/")?e:`${e}/`}${t}`}async function yt(e,t,r={}){let n=r.attempts??Un,i=r.delayMs??Wn,s;for(let a=1;a<=n;a++){let o=new Headers(t.headers);if(o.set("User-Agent",et),r.token)o.set("Authorization",`Bearer ${r.token}`);for(let[c,l]of Object.entries(r.headers??{}))o.set(c,l);try{let c=await fetch(e,{...t,headers:o,signal:r.signal});sn(c.status,!c.ok&&a<n&&pt(c.status));let l=await c.text(),d;try{d=l?JSON.parse(l):{}}catch{d={}}if(c.ok)return{status:c.status,headers:c.headers,body:d,text:l};let h=d.message??d.msg??l??`Cache service responded with ${c.status}`;if(a<n&&pt(c.status)){Q(`HTTP ${c.status} from ${e}; retrying in ${i} ms`),await gt(i),s=new j(h,c.status);continue}throw new j(h,c.status)}catch(c){if(c instanceof j&&!pt(c.statusCode??0))throw c;if(s=c,a<n){Q(`Request to ${e} failed: ${c.message}; retrying`),await gt(i);continue}throw c}}throw s instanceof Error?s:Error(String(s))}function wc(e,t,r,n){return{async*[Symbol.asyncIterator](){let i=!1;try{while(!0){let s,a=new Promise((l,d)=>{s=setTimeout(()=>{r.abort(),d(Error(`Download made no progress for ${t} ms`))},t)}),o;try{o=await Promise.race([e.next(),a])}finally{if(s)clearTimeout(s)}if(o.done){i=!0;return}let c=o.value instanceof Uint8Array?o.value:new Uint8Array(o.value);if(c.byteLength===0)continue;n(c),yield c}}finally{if(!i){r.abort();try{await e.return?.()}catch{}}}}}}async function Nt(e,t,r,n={}){let i=t.headers.get("content-length"),s=i?parseInt(i,10):void 0,a=t.body;if(!a)throw new j("Download response has no body",t.status);let o=a[Symbol.asyncIterator](),c=n.idleTimeoutMs??3e4,l=n.onChunk??(()=>{return}),d=0,h=new Uint8Array(0);while(h.byteLength<4){let u,y=new Promise((m,w)=>{u=setTimeout(()=>{r.abort(),w(Error(`Download made no progress for ${c} ms`))},c)}),k;try{k=await Promise.race([o.next(),y])}finally{if(u)clearTimeout(u)}if(k.done)break;let g=k.value instanceof Uint8Array?k.value:new Uint8Array(k.value);if(g.byteLength===0)continue;d+=g.byteLength,l(g),h=h.byteLength?Buffer.concat([h,g]):g}let p=wc(o,c,r,(u)=>{d+=u.byteLength,l(u)});if(h.byteLength>0)pe("downloadFirstChunk");return{status:t.status,contentLength:s,first:h,rest:p,bytesRead:()=>d,url:e}}async function ar(e,t={}){let r=new AbortController,n=()=>r.abort();t.signal?.addEventListener("abort",n,{once:!0});let i=new Headers(t.headers);i.set("User-Agent",et);let s;pe("downloadRequestStart");try{s=await fetch(e,{method:"GET",headers:i,redirect:"follow",signal:r.signal})}catch(a){throw t.signal?.removeEventListener("abort",n),a}if(pe("downloadResponseHeaders"),!s.ok){let a=await s.text().catch(()=>"");throw t.signal?.removeEventListener("abort",n),new j(a||`Download failed with ${s.status}`,s.status)}return Nt(e,s,r,{idleTimeoutMs:t.idleTimeoutMs,onChunk:(a)=>te("download",a.byteLength)})}function kc(e){let t=0;for(let r of e)t+=r.byteLength;return t}function bc(e,t){let r=e.slice(),n=0;return new ReadableStream({pull(i){while(n<r.length){let s=r[n++];if(s.byteLength>0){i.enqueue(s);return}}if(t)t.settled=!0;i.close()},cancel(){if(t)t.settled=!0}})}function cs(e,t,r){if(t===0){if(r)r.settled=!0;return{body:new Uint8Array(0)}}return{body:bc(e,r),duplex:"half"}}class ds{blockSize;capacity;free=[];allocated=0;constructor(e,t){this.blockSize=e;this.capacity=t}acquire(){let e=this.free.pop();if(e)return e;if(this.allocated>=this.capacity)throw Error(`Upload buffer pool exhausted (${this.capacity} blocks of ${this.blockSize} bytes)`);return this.allocated++,Buffer.allocUnsafe(this.blockSize)}release(e){this.free.push(e)}stats(){return{capacity:this.capacity,allocated:this.allocated,free:this.free.length}}}class an{blockSize;parts=[];used=0;pooled;mode;pool;copiedBytes=0;ownedBytes=0;compactedBytes=0;quarantined=0;constructor(e,t){this.blockSize=e;this.pool=new ds(e,t+1)}get pending(){return this.used}append(e,t,r,n){if(this.used===0&&this.mode===void 0)this.mode=n?"owned":"pooled";let i=e.subarray(t,t+r);if(this.mode==="owned"){if(n)if(e.buffer.byteLength>r*2)i=Buffer.from(i),this.compactedBytes+=r;else this.ownedBytes+=r;else i=Buffer.from(i),this.copiedBytes+=r;this.parts.push(i)}else{let s=this.pooled;if(!s)s=this.pool.acquire(),this.pooled=s;s.set(i,this.used),this.copiedBytes+=r}this.used+=r}take(){if(this.used===0)return;if(this.pooled)this.parts.push(this.pooled.subarray(0,this.used));let e={parts:this.parts,size:this.used,pooled:this.pooled};return this.parts=[],this.used=0,this.pooled=void 0,e}release(e,t=!0){if(e.parts.length=0,e.pooled){if(t)this.pool.release(e.pooled);else this.quarantined++;e.pooled=void 0}}stats(){let e=this.pool.stats();return{uploadBufferPoolCapacity:e.capacity,uploadBufferPoolAllocated:e.allocated,uploadBufferPoolQuarantined:this.quarantined,uploadSinkCopiedBytes:this.copiedBytes,uploadSinkOwnedBytes:this.ownedBytes,uploadSinkCompactedBytes:this.compactedBytes}}}function vc(e){let t=e.status===429||e.status===502||e.status===503||e.status===504||e.status>=500;if(sn(e.status,t),e.status<200||e.status>=300)throw new j(e.body||`Upload failed with ${e.status}`,e.status)}function Ec(e,t,r){if(e.isReady())return Promise.resolve(e.isUsable());if(!e.isUsable()||t<=0||r?.aborted)return Promise.resolve(!1);return new Promise((n)=>{let i=!1,s=(c)=>{if(i)return;i=!0,clearTimeout(o),r?.removeEventListener("abort",a),n(c)},a=()=>s(!1),o=setTimeout(()=>s(!1),t);o.unref?.(),r?.addEventListener("abort",a,{once:!0}),e.ready.then(()=>s(e.isUsable()),()=>s(!1))})}async function Sc(e,t,r,n,i){let s=()=>{te("upload",t.byteLength),n.onUploaded?.(t.byteLength)};if(!i.isUsable()){f("uploadPreconnectUsed","unusable"),i.release(),await qe(e,t,r,n);return}if(n.signal?.aborted){i.release(),await qe(e,t,r,n);return}let a=i.isReady(),o=performance.now(),c=await Ec(i,Qi(),n.signal);if(f("uploadPreconnectWaitMs",Math.round((performance.now()-o)*10)/10),!c){f("uploadPreconnectUsed","timeout"),i.release(),await qe(e,t,r,n);return}try{let l=await is(e,t,r,i,n.signal);vc(l),f("uploadPreconnectUsed",a?"ready":"waited"),s();return}catch(l){if(f("uploadPreconnectUsed","failed"),i.release(),n.signal?.aborted)throw l}await qe(e,t,r,n)}async function qe(e,t,r,n,i){let s=Array.isArray(t)?t:void 0,a=s?kc(s):t.byteLength,o=4,c;for(let l=1;l<=4;l++){let d=s&&a>0?{settled:!1}:void 0;try{let h={method:"PUT",headers:{...r,"Content-Length":String(a)},signal:n.signal};if(s){let y=cs(s,a,d);if(h.body=y.body,y.duplex)h.duplex=y.duplex}else h.body=t;let p;try{p=await fetch(e,h)}finally{if(d&&!d.settled&&i)i.settled=!1}if(sn(p.status,!p.ok&&l<4&&pt(p.status)),p.ok){te("upload",a),n.onUploaded?.(a),await p.arrayBuffer().catch(()=>{return});return}let u=await p.text().catch(()=>"");if(l<4&&pt(p.status)){await gt(250*l),c=new j(u||`Upload failed with ${p.status}`,p.status);continue}throw new j(u||`Upload failed with ${p.status}`,p.status)}catch(h){if(c=h,n.signal?.aborted)throw h;if(l<4){await gt(250*l);continue}throw h}}throw c instanceof Error?c:Error(String(c))}function Cc(e){return Buffer.from(e.toString(16).padStart(16,"0"),"ascii").toString("base64")}function ss(e,t){let r=new URL(e);for(let[n,i]of Object.entries(t))r.searchParams.set(n,i);return r.toString()}class on{url;blockSize;concurrency;signal;startedAt;builder;index=0;ids=[];inflight=new Set;startedBlocks=!1;totalSize=0;uploadRequestMs=0;firstUploadAt;failure;preconnected;constructor(e,t={}){this.url=e,this.blockSize=Math.max(4194304,t.blockSize??33554432),this.concurrency=Math.max(1,t.concurrency??6),this.signal=t.signal,this.startedAt=t.startedAt,this.builder=new an(this.blockSize,this.concurrency);try{let r=new URL(e);if(f("uploadHost",r.hostname),r.protocol==="https:")this.preconnected=ts(r.hostname)}catch{}if(!this.preconnected)as(this.url)}async write(e,t={}){this.totalSize+=e.byteLength;let r=t.owned===!0,n=0;while(n<e.byteLength){let i=Math.min(e.byteLength-n,this.blockSize-this.builder.pending);if(this.builder.append(e,n,i,r),n+=i,this.builder.pending===this.blockSize)await this.flushBlock()}}async flushBlock(){let e=this.builder.take();if(!e)return;if(this.preconnected)this.preconnected.release(),this.preconnected=void 0;this.startedBlocks=!0;let t=this.index++,r=Cc(t);this.ids.push(r);let n=ss(this.url,{comp:"block",blockid:r});if(this.firstUploadAt===void 0)this.firstUploadAt=performance.now();let i=performance.now(),s={settled:!0},a;if(a=qe(n,e.parts,{"x-ms-blob-type":"BlockBlob","x-ms-version":"2023-11-03","Content-Type":"application/octet-stream"},{signal:this.signal},s).then(()=>{this.builder.release(e,s.settled)},(o)=>{throw this.builder.release(e,!1),this.failure??=o,o}).finally(()=>{this.uploadRequestMs+=performance.now()-i,this.inflight.delete(a)}),a.catch(()=>{return}),this.inflight.add(a),this.inflight.size>=this.concurrency)await Promise.race(this.inflight)}async finish(){if(!this.startedBlocks){let e=this.builder.take(),t=e?.parts??[];if(this.firstUploadAt===void 0)this.firstUploadAt=performance.now();let r=performance.now(),n=Buffer.concat(t),i=this.preconnected;this.preconnected=void 0;let s={"x-ms-blob-type":"BlockBlob","x-ms-version":"2023-11-03","Content-Type":"application/octet-stream"};try{if(i)await Sc(this.url,n,s,{signal:this.signal},i);else await qe(this.url,n,s,{signal:this.signal})}finally{if(i?.release(),e)this.builder.release(e,!0)}this.uploadRequestMs+=performance.now()-r}else{await this.flushBlock();while(this.inflight.size>0){let n=(await Promise.allSettled([...this.inflight])).find((i)=>i.status==="rejected");if(n)throw n.reason}if(this.failure!==void 0)throw this.failure;let e='<?xml version="1.0" encoding="utf-8"?><BlockList>'+this.ids.map((r)=>`<Latest>${r}</Latest>`).join("")+"</BlockList>",t=ss(this.url,{comp:"blocklist"});await qe(t,Buffer.from(e,"utf8"),{"x-ms-version":"2023-11-03","Content-Type":"application/xml"},{signal:this.signal})}if(this.preconnected)this.preconnected.release(),this.preconnected=void 0;f("uploadRequestMs",this.uploadRequestMs),f("uploadBytes",this.totalSize),f("httpRequests",me.requests),f("httpRetries",me.retries),f("http429",me.status429),f("http503",me.status503);for(let[e,t]of Object.entries(this.builder.stats()))f(e,t);if(this.startedAt!==void 0&&this.firstUploadAt!==void 0)f("firstUploadMs",this.firstUploadAt-this.startedAt);return{size:this.totalSize}}}class cn{url;chunkSize;concurrency;token;signal;builder;offset=0;inflight=new Set;totalSize=0;uploadRequestMs=0;failure;constructor(e,t={}){this.url=e,this.chunkSize=Math.max(1,t.uploadChunkSize??t.blockSize??33554432),this.concurrency=Math.max(1,t.concurrency??4),this.token=t.token,this.signal=t.signal,this.builder=new an(this.chunkSize,this.concurrency),as(this.url)}async write(e,t={}){this.totalSize+=e.byteLength;let r=t.owned===!0,n=0;while(n<e.byteLength){let i=Math.min(e.byteLength-n,this.chunkSize-this.builder.pending);if(this.builder.append(e,n,i,r),n+=i,this.builder.pending===this.chunkSize)await this.flush()}}async flush(){let e=this.builder.take();if(!e)return;let t=e.size,r=this.offset,n=r+t-1;this.offset+=t;let i={"Content-Type":"application/octet-stream","Content-Range":`bytes ${r}-${n}/*`,"Content-Length":String(t)};if(this.token)i.Authorization=`Bearer ${this.token}`;let s={settled:!0},a;if(a=(async()=>{let o=performance.now(),c;for(let l=1;l<=3;l++){let d={settled:!1},h=cs(e.parts,t,d),p={method:"PATCH",headers:{...i,"User-Agent":et},body:h.body,signal:this.signal};if(h.duplex)p.duplex=h.duplex;let u;try{u=await fetch(this.url,p)}catch(k){if(!d.settled)s.settled=!1;if(c=k,this.signal?.aborted)throw k;if(l===3)throw k;await gt(250*l);continue}if(!d.settled)s.settled=!1;if(u.ok){te("upload",t),await u.arrayBuffer().catch(()=>{return}),this.uploadRequestMs+=performance.now()-o;return}let y=await u.text().catch(()=>"");if(c=new j(y||`Cache service responded with ${u.status} during upload chunk`,u.status),this.signal?.aborted)throw c;if(!pt(u.status)||l===3)throw c;await gt(250*l)}throw c instanceof Error?c:Error(String(c))})().then(()=>{this.builder.release(e,s.settled)},(o)=>{throw this.builder.release(e,!1),this.failure??=o,o}).finally(()=>{this.inflight.delete(a)}),a.catch(()=>{return}),this.inflight.add(a),this.inflight.size>=this.concurrency)await Promise.race(this.inflight)}async finish(){await this.flush();while(this.inflight.size>0){let t=(await Promise.allSettled([...this.inflight])).find((r)=>r.status==="rejected");if(t)throw t.reason}if(this.failure!==void 0)throw this.failure;f("uploadRequestMs",this.uploadRequestMs),f("uploadBytes",this.totalSize),f("httpRequests",me.requests),f("httpRetries",me.retries),f("http429",me.status429),f("http503",me.status503);for(let[e,t]of Object.entries(this.builder.stats()))f(e,t);return{size:this.totalSize}}}function or(e){let t=Dt();if(!t)throw Error("Cache Service Url not found, unable to restore cache.");return os(t,`_apis/artifactcache/${e}`)}var dn="application/json;api-version=6.0-preview.1",ls={version:"v1",async getCacheEntry(e,t,r,n,i){let s=[e,...t],a=ft(r,n,i),o=`cache?keys=${encodeURIComponent(s.join(","))}&version=${a}`,c=await yt(or(o),{method:"GET"},{token:Oe(),headers:{Accept:dn},attempts:2});if(c.status===204)return null;let l=c.body.archiveLocation;if(!l){let d=`Cache service responded with ${c.status}`;if(c.status===403&&c.text.includes("cache read denied:"))throw new j(c.text,c.status);throw Error(d)}return kt(l),{cacheKey:c.body.cacheKey??"",archiveLocation:l,version:a}}};async function us(e,t,r,n,i){let s=ft(t,r,n),a={key:e,version:s};if(i!==void 0)a.cacheSize=i;let o;try{o=await yt(or("caches"),{method:"POST",headers:{"Content-Type":"application/json",Accept:dn},body:JSON.stringify(a)},{token:Oe(),attempts:2})}catch(c){if(c instanceof j&&c.message.includes(Hn))throw new Fe(`Unable to reserve cache with key ${e}. More details: ${c.message}`);if(c instanceof j&&c.statusCode===400)throw new ce(c.message);if(c instanceof j&&c.statusCode!==void 0)throw new ce(`Unable to reserve cache with key ${e}, another job may be creating this cache.`);throw c}if(!o.body.cacheId)throw new ce(`Unable to reserve cache with key ${e}, another job may be creating this cache. More details: ${o.body.message??""}`);return{cacheId:o.body.cacheId,version:s}}async function fs(e,t){let r=await yt(or(`caches/${e}`),{method:"POST",headers:{"Content-Type":"application/json",Accept:dn},body:JSON.stringify({size:t})},{token:Oe(),attempts:2});if(r.status<200||r.status>=300)throw Error(`Cache service responded with ${r.status} during commit cache.`)}function hs(e){return or(`caches/${e}`)}ge();ye();xe();function _c(e){let t=Dt();if(!t)throw Error("Cache Service Url not found, unable to restore cache.");return new URL(`/twirp/${In}/${e}`,t).href}async function ln(e,t){return(await yt(_c(e),{method:"POST",headers:{"Content-Type":"application/json",Accept:"application/json"},body:JSON.stringify(t)},{token:Oe(),attempts:5,delayMs:3e3})).body}var ms={version:"v2",async getCacheEntry(e,t,r,n,i){let s=ft(r,n,i),a={key:e,version:s};if(t.length>0)a.restore_keys=t;let o;try{o=await ln("GetCacheEntryDownloadURL",a)}catch(c){if(c instanceof j&&c.statusCode===403&&c.message.includes("cache read denied:"))throw c;throw c}if(!o.ok)return Q(`Cache not found for version ${s} of keys: ${[e,...t].join(", ")}`),null;if(!o.signed_download_url)throw Error("Cache not found.");return kt(o.signed_download_url),{cacheKey:o.matched_key||e,archiveLocation:o.signed_download_url,version:s}}};async function ps(e,t,r,n){let i=ft(t,r,n),s;try{s=await ln("CreateCacheEntry",{key:e,version:i})}catch(a){let o=a.message??"";if(o.includes("cache write denied:"))throw new Fe(`Unable to reserve cache with key ${e}. More details: ${o}`);if(a instanceof j)throw new ce(`Unable to reserve cache with key ${e}, another job may be creating this cache.`);throw new ce(`Unable to reserve cache with key ${e}.`)}if(!s.ok){let a=s.message??"";if(a.startsWith("cache write denied:"))throw new Fe(`Unable to reserve cache with key ${e}. More details: ${a}`);if(a)ae(`Cache reservation failed: ${a}`);throw new ce(`Unable to reserve cache with key ${e}, another job may be creating this cache.`)}if(!s.signed_upload_url)throw new ce(`Unable to reserve cache with key ${e}.`);return kt(s.signed_upload_url),{uploadUrl:s.signed_upload_url,version:i}}async function gs(e,t,r){let n=await ln("FinalizeCacheEntryUpload",{key:e,version:t,size_bytes:String(r)});if(!n.ok){if(n.message)throw new Et(n.message);throw Error(`Unable to finalize cache with key ${e}, another job may be finalizing this cache.`)}let i=parseInt(n.entry_id??"0",10);return Number.isFinite(i)?i:0}ge();ye();ne();var Ot=1048576,Ac=256*Ot,ks=32;function ys(e){let t=e?/^bytes\s+(\d+)-(\d+)\/(\d+)$/.exec(e.trim()):null;if(!t)throw Error("Range response has a missing or malformed Content-Range header");let r=Number(t[1]),n=Number(t[2]),i=Number(t[3]);if(!Number.isSafeInteger(r)||!Number.isSafeInteger(n)||!Number.isSafeInteger(i))throw Error("Range response has a non-numeric Content-Range header");if(n<r||i<=n)throw Error(`Range response has an invalid Content-Range ${r}-${n}/${i}`);return{start:r,end:n,total:i}}function xc(e,t,r,n){if(n>50)return Math.min(t,e+1);if(r>100&&r>n*2)return Math.max(2,e-1);return e}function Lc(e){let t=Number(process.env.FAST_CACHE_RANGE_BLOCK_BYTES);if(Number.isInteger(t)&&t>=65536&&t<=128*Ot)return t;return e>=8?8*Ot:4*Ot}function Tc(e){if(e===void 0)return 1;let t=Number(e);return Number.isInteger(t)&&t>=1&&t<=ks?t:1}function bs(e=process.env,t=process.platform){let r=e.FAST_CACHE_DOWNLOAD_CONCURRENCY;if(r!==void 0)return Tc(r);if(It(e,t))return 16;if(Rn(e,t))return 8;if(Nn(e,t))return 8;return 1}function vs(e){try{let t=new URL(e);return t.protocol==="https:"&&t.hostname.endsWith(".blob.core.windows.net")}catch{return!1}}function ws(e,t,r,n,i,s){let a={Range:`bytes=${t}-${r}`,"Accept-Encoding":"identity","User-Agent":et};if(n)a["If-Match"]=n;let o=setTimeout(()=>i.abort(),s);return fetch(e,{method:"GET",headers:a,redirect:"follow",signal:i.signal}).finally(()=>clearTimeout(o))}async function Es(e,t={}){let r=t.idleTimeoutMs??3e4,n=Math.min(ks,Math.max(1,Math.floor(t.concurrency??1))),i=Math.max(1,Math.floor(t.blockBytes??Lc(n))),s=(()=>{let b=Number(process.env.FAST_CACHE_RANGE_WINDOW_BYTES);if(Number.isInteger(b)&&b>=i&&b<=1024*Ot)return b;return Math.min(Ac,Math.max(i,n*i))})(),a=new AbortController,o=()=>a.abort();t.signal?.throwIfAborted(),t.signal?.addEventListener("abort",o,{once:!0});let c=0,l=(b)=>{c+=b.byteLength,te("download",b.byteLength)},d=async()=>(t.signal?.removeEventListener("abort",o),a.abort(),ar(e,{idleTimeoutMs:r,signal:t.signal})),h=se(),p=performance.now(),u=h?[]:null,y=(b,C)=>{if(!u)return;u[b]={index:b,...C}},k=()=>Math.round((performance.now()-p)*10)/10;pe("downloadRequestStart");let g=await ws(e,0,i-1,void 0,a,r);if(pe("downloadResponseHeaders"),u)y(0,{bytes:0,startMs:0,headersMs:k(),firstChunkMs:null,bodyDoneMs:null,yieldMs:null,consumerWaitMs:null});if(g.status===200)return Nt(e,g,a,{idleTimeoutMs:r,onChunk:l});if(g.status!==206)return d();let m;try{m=ys(g.headers.get("content-range"))}catch(b){throw a.abort(),t.signal?.removeEventListener("abort",o),b}let w=m.total,x=Math.min(i,w)-1;if(m.start!==0||m.end!==x)throw a.abort(),t.signal?.removeEventListener("abort",o),Error(`Range response ${m.start}-${m.end} does not match 0-${x}/${w}`);let _=g.headers.get("content-length");if(_!==null&&Number(_)!==m.end-m.start+1)throw a.abort(),t.signal?.removeEventListener("abort",o),Error("Range response Content-Length does not match Content-Range");let N=g.headers.get("etag");if(!N||N.startsWith("W/"))return d();let M=Math.ceil(w/i),T=x+1,K=(()=>{let b=w-T;if(b<=0||M>=n)return i;let C=Math.ceil(b/n),v=65536;return Math.max(v,Math.min(i,Math.ceil(C/v)*v))})(),W=T>=w?0:Math.ceil((w-T)/K),V=Math.max(1,Math.min(n,W||1,Math.floor(s/K)||1)),I=new Map,q=1,Y,R=!1,H=(b)=>{if(Y!==void 0||R)return;let C=b===1?T:T+(b-1)*K,v=Math.min(C+K,w)-1,A=v-C+1;if(u)y(b,{bytes:A,startMs:k(),headersMs:null,bodyDoneMs:null,yieldMs:null,consumerWaitMs:null,consumerWaitStartMs:null});let L=(async()=>{let z=await ws(e,C,v,N,a,r);if(u&&u[b])u[b].headersMs=k();if(z.status===412)throw Error("ETag changed while downloading; range request rejected");if(z.status===200)throw Error("Server ignored the Range header on a subsequent request");if(z.status!==206)throw new j(`Range request failed with ${z.status}`,z.status);let J=ys(z.headers.get("content-range"));if(J.start!==C||J.end!==v)throw Error(`Range response ${J.start}-${J.end} does not match requested ${C}-${v}`);if(J.total!==w)throw Error(`Range response total ${J.total} does not match ${w}`);if(z.headers.get("etag")!==N)throw Error("ETag changed while downloading");let Ce=z.headers.get("content-length");if(Ce!==null&&Number(Ce)!==A)throw Error("Range response Content-Length does not match Content-Range");let ke=await Nt(e,z,a,{idleTimeoutMs:r}),_e=new Uint8Array(A),be=0,Ae=(We)=>{if(be+We.byteLength>A)throw Error(`Range ${b} exceeded the expected ${A} bytes`);_e.set(We,be),be+=We.byteLength};if(ke.first.byteLength>0)Ae(ke.first);for await(let We of ke.rest)Ae(We);if(be!==A)throw Error(`Range ${b} ended after ${be} of ${A} bytes`);if(b===W)pe("downloadNetworkLastByte");if(u&&u[b])u[b].bodyDoneMs=k();return _e})();L.catch((z)=>{if(Y===void 0)Y=z;a.abort()}),I.set(b,L)},X=(b)=>{while(Y===void 0&&!R&&q<=W&&I.size<b)H(q++)},D;try{if(D=await Nt(e,g,a,{idleTimeoutMs:r,onChunk:l}),u&&u[0])u[0].firstChunkMs=k()}catch(b){throw a.abort(),t.signal?.removeEventListener("abort",o),Y??b}let ue=m.end-m.start+1;if(u&&u[0])u[0].bytes=ue;if(D.first.byteLength>ue)throw a.abort(),t.signal?.removeEventListener("abort",o),Error(`Initial range exceeded the expected ${ue} bytes`);let O=process.env.FAST_CACHE_ADAPTIVE_DOWNLOAD!=="0",S=V;X(S-1);let E=async function*(b,C,v){let A=0;for await(let L of b){if(A+=L.byteLength,A>C)throw Error(`${v} exceeded the expected ${C} bytes`);yield L}if(A!==C)throw Error(`${v} ended after ${A} of ${C} bytes`)},F={[Symbol.asyncIterator](){return async function*(){try{try{if(yield*E(D.rest,ue-D.first.byteLength,"Initial range"),u&&u[0])u[0].bodyDoneMs=k(),u[0].yieldMs=k(),u[0].consumerWaitMs=0}catch(C){throw Y??C}X(S);let b=performance.now();for(let C=1;C<=W;C++){let v=I.get(C);if(!v)throw Y??Error("Range request was not started");let A=performance.now();if(u&&u[C])u[C].consumerWaitStartMs=k();let L;try{L=await v}catch(Ce){throw Y??Ce}let z=performance.now()-A;if(u&&u[C])u[C].consumerWaitMs=Math.round(z*10)/10,u[C].yieldMs=k();let J=A-b;if(O)S=xc(S,V,J,z);I.delete(C),X(S),l(L),b=performance.now(),yield L}}finally{if(f("downloadWindowFinal",S),u)f("downloadRangeEvents",u),f("downloadRangeCount",u.length);if(R=!0,t.signal?.removeEventListener("abort",o),I.size)a.abort(),await Promise.allSettled(I.values()),I.clear()}}()}};return{status:206,contentLength:w,first:D.first,rest:F,bytesRead:()=>c,url:e,concurrency:V}}import{spawn as Rc}from"node:child_process";import{lstatSync as Nc,statSync as Oc}from"node:fs";import*as cr from"node:path";var Ss=`#!/usr/bin/env python3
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
`;var Fc=8,Pc=4096,Bc=117440512,Dc=750,Ic={PATH:"/usr/sbin:/usr/bin:/sbin:/bin",LC_ALL:"C"},Uc=(e,t,r)=>Rc(e,t,r);function Wc(e){let t=e.trim();if(!/^\d+$/.test(t))return 0;let r=Number(t);return Number.isSafeInteger(r)&&r<=Bc?r:0}function Cs(e,t={}){let r=t.env??process.env;if(r.FAST_CACHE_INODE_PREFETCH!=="1"||r.GITHUB_ACTIONS!=="true"||r.RUNNER_ENVIRONMENT!=="github-hosted"||(t.platform??process.platform)!=="linux"||(t.arch??process.arch)!=="x64"||!(t.bun??typeof Bun<"u"))return;let n=new Set;for(let w of e){if(n.size>=Fc)break;n.add(cr.resolve(w))}if(n.size===0)return;let i,s,a,o,c,l="",d=0,h=!1,p=!1,u=t.rootDev,y=(w,x=!1)=>{if(p)return;if(p=!0,c!==void 0)clearTimeout(c);if(x){try{i?.kill("SIGTERM")}catch{}try{i?.unref?.()}catch{}i?.stdin?.destroy(),i?.stdout?.destroy()}a?.(w)},k=()=>{if(i)return;let w;try{w=(t.spawn??Uc)("/usr/bin/sudo",["-n","--","/usr/bin/python3","-I","-S","-c",Ss],{cwd:"/",env:Ic,shell:!1,stdio:["pipe","pipe","ignore"]})}catch{p=!0,s=Promise.resolve(0);return}i=w,s=new Promise((x)=>{a=x}),w.on("error",()=>y(0)),w.on("close",(x)=>y(x===0?Wc(l):0)),w.stdin?.on("error",()=>y(0,!0)),w.stdin?.on("drain",()=>{h=!1}),w.stdout?.on("error",()=>y(0,!0)),w.stdout?.on("data",(x)=>{if(l.length<32)l+=String(x)})};return{created:(w)=>{if(o||p||h||d>=Pc)return;let x=w;if(!n.has(x)&&!n.has(cr.dirname(x)))return;let _;try{_=Nc(x),u??=Oc("/").dev}catch{return}if(_.isSymbolicLink()||!_.isDirectory())return;if(_.dev!==u||!Number.isSafeInteger(_.ino)||_.ino<=0)return;if(k(),!i?.stdin)return;try{h=!i.stdin.write(`${_.ino}
`),d++}catch{y(0,!0)}},stop:()=>{if(o)return o;if(!i||!s)return o=Promise.resolve(0);try{i.stdin?.end()}catch{y(0,!0)}if(!p)c=setTimeout(()=>y(0,!0),t.timeoutMs??Dc);return o=s}}}function fn(e){e.release?.()}function zc(e){if(!e||e.length===0)throw new oe("Path Validation Error: At least one directory or file path is required")}function Hc(e){if(e.length>512)throw new oe(`Key Validation Error: ${e} cannot be larger than 512 characters.`);if(!/^[^,]*$/.test(e))throw new oe(`Key Validation Error: ${e} cannot contain commas.`)}function As(e,t){let r=dr.resolve(t),n=e.filter((i)=>!/[*?[]/.test(i));return zr(n,r).filter((i)=>i!==r&&i!==dr.parse(i).root)}function $c(e,t,r=process.env,n=process.platform){if(n!=="linux")return[];let i=r.FAST_CACHE_NOATIME;if(!(i==="1"||i===void 0&&It(r,n)))return[];return As(e,t)}var Vc=16777216,Kc=67108864,Yc=100;function Gc(e){return e.bun&&e.platform==="linux"&&e.arch==="x64"&&e.concurrency===8&&e.contentLength!==void 0&&e.contentLength>=Vc&&e.contentLength<=Kc&&e.format==="zstd"&&e.framed&&e.connectMs<=Yc}function qc(e,t){let r={connectStart:t,waitMs:0,lastByteAt:performance.now()};return{rest:{[Symbol.asyncIterator](){let i=e[Symbol.asyncIterator]();return{async next(){let s=performance.now();try{let a=await i.next();if(a.done)r.eofAt=performance.now(),ve("downloadEof");else r.lastByteAt=performance.now();return a}finally{r.waitMs+=performance.now()-s}},async return(s){if(i.return)return i.return(s);return{value:void 0,done:!0}},async throw(s){if(i.throw)return i.throw(s);throw s}}}},timing:r}}function Jc(e){let t=rr.byteLength,r=e.contentLength===void 0?void 0:e.contentLength-t;if(e.first.byteLength>=t)return{...e,first:e.first.subarray(t),contentLength:r};let n=t-e.first.byteLength,i={[Symbol.asyncIterator](){return async function*(){for await(let s of e.rest){if(n>0){if(s.byteLength<=n){n-=s.byteLength,fn(s);continue}let a=s.release,o=s.subarray(n);if(a)o.release=a;n=0,yield o;continue}yield s}}()}};return{...e,first:new Uint8Array(0),rest:i,contentLength:r}}function _s(e){if(f("bodyWaitMs",e.waitMs),e.lastByteAt!==void 0)f("bodyLastMs",e.lastByteAt-e.connectStart);if(e.eofAt!==void 0)f("finishAfterBodyMs",performance.now()-e.eofAt)}async function jc(e,t){let r=performance.now(),n=0,i=e.first.byteLength;if(e.first.byteLength>0){let o=performance.now();await t.write(e.first),n+=performance.now()-o,fn(e.first)}for await(let o of e.rest){i+=o.byteLength;let c=performance.now();await t.write(o),n+=performance.now()-c,fn(o)}if(e.contentLength!==void 0&&i!==e.contentLength)throw Error(`Incomplete download. Expected ${e.contentLength} bytes, got ${i}`);let a=performance.now()-r;return te("decompressed",i),{downloadMs:a,extractMs:n}}async function Xc(e,t,r,n,i=!1){let s=Wt(t,i);if(!s)return{...await jc(e,r),decompressMs:0};let a=performance.now(),o=0,c=0,l=0,d=e.first.byteLength,h=(async()=>{for await(let u of s){l+=u.byteLength,te("decompressed",u.byteLength);let y=performance.now();await r.write(u),c+=performance.now()-y}})();h.catch((u)=>s.destroy(u));try{let u=e.first;if(u.byteLength>0){let y=performance.now(),k=u.release;if(!(k?s.write(u,k):s.write(u)))await tt(s);o+=performance.now()-y}for await(let y of e.rest){n?.throwIfAborted(),d+=y.byteLength;let k=performance.now(),g=y.release;if(!(g?s.write(y,g):s.write(y)))await tt(s);o+=performance.now()-k}if(s.end(),await h,e.contentLength!==void 0&&d!==e.contentLength)throw Error(`Incomplete download. Expected ${e.contentLength} bytes, got ${d}`)}catch(u){throw s.destroy(u),await h.catch(()=>{return}),u}let p=performance.now()-a;return f("decompressedBytes",l),{downloadMs:p,extractMs:c,decompressMs:o}}function un(e){let t=e;if(t.name==="HttpError"&&typeof t.statusCode==="number"&&t.statusCode>=500)bt(`Failed to restore: ${t.message}`);else ae(`Failed to restore: ${t.message??String(e)}`)}async function xs(e,t,r=[],n={},i=!1){ve("restoreCacheStart"),zc(e);let s=Qe();if(!Fn(s)){Z(`Cache restore skipped: the effective cache-mode '${s}' does not permit reads.`),Q(`Skipped restore for paths [${e.join(", ")}] with primary key '${t}'.`);return}let a=[t,...r];if(a.length>10)throw new oe("Key Validation Error: Keys are limited to a maximum of 10.");for(let m of a)Hc(m);let o=Ze();Q(`Cache service version: ${o}`);let c=nr(),l=o==="v2"?ms:ls,d;ve("lookupStart"),re("restore.lookup");try{d=await l.getCacheEntry(t,r,e,c,i)}catch(m){let w=m.message??"";if(w.includes(zn)){un(new br(w));return}un(m);return}finally{ee("restore.lookup"),ve("lookupEnd")}if(!d){Q(`Cache not found for version of keys: ${a.join(", ")}`);return}try{f("downloadHost",new URL(d.archiveLocation).hostname)}catch{}if(o==="v2")if(d.cacheKey!==t)Z(`Cache hit for restore-key: ${d.cacheKey}`);else Z(`Cache hit for: ${d.cacheKey}`);if(n.lookupOnly)return Z("Lookup only - skipping download"),d.cacheKey;let h=at(),p=zr(e,h),u=$c(e,h),y,k=new Ir({destination:h,allowedRoots:p,noatimeRoots:u,onDirectoryCreated:(m)=>y?.created(m),onFirstFileStart:()=>pe("firstFileStart"),onFirstFileOpen:()=>pe("firstFileOpen"),concurrency:parseInt(process.env.FAST_CACHE_EXTRACT_CONCURRENCY??"64",10),maxBufferedBytes:parseInt(process.env.FAST_CACHE_MAX_BUFFERED_BYTES??String(134217728),10),onWarning:(m)=>Q(m)}),g;try{let m=performance.now();ve("connectStart"),re("restore.connect");let w=parseInt(process.env.FAST_CACHE_SOCKET_TIMEOUT_MS??"30000",10),x=bs();g=x>1&&vs(d.archiveLocation)?await Es(d.archiveLocation,{concurrency:x,idleTimeoutMs:w}):await ar(d.archiveLocation,{idleTimeoutMs:w}),ee("restore.connect"),ve("connectEnd");let N=performance.now()-m;f("downloadMode",g.concurrency!==void 0?"ranges":"single"),f("downloadConcurrency",g.concurrency??1);let M=se()?qc(g.rest,m):void 0,T=M?{...g,rest:M.rest}:g;if(f("downloadBytes",g.contentLength??0),g.contentLength!==void 0)Z(`Cache Size: ~${Math.round(g.contentLength/1048576)} MB (${g.contentLength} B)`);if(g.first.byteLength===0)throw Error("Downloaded cache archive is empty");if(process.env.FAST_CACHE_INODE_PREFETCH==="1")y=Cs(As(e,h));let W=Yn(g.first),V=en(g.first),I=Vi(g.first),q=I&&!V?Jc(T):T;if(I&&process.env.FAST_CACHE_FAST_TAR!=="0")k.setFastTar(!0);k.setArchiveBytes(g.contentLength);let Y=V&&typeof Bun>"u",R=!Y&&Gc({bun:typeof Bun<"u",platform:process.platform,arch:process.arch,concurrency:g.concurrency,contentLength:g.contentLength,format:W,framed:V,connectMs:N});if(f("pipelinedZstd",R),Y){ve("extractStart"),re("restore.extract"),await Gi(T.first,T.rest,k);let D=await k.finish();if(M)_s(M.timing);return ee("restore.extract",{meta:{format:W,framed:!0}}),f("entries",D.entries),f("files",D.files),f("directories",D.directories),f("symlinks",D.symlinks),f("hardlinks",D.hardlinks),f("peakExtractBuffer",D.maxBufferedBytes),f("inlineNativeFiles",D.inlineNativeFiles),f("noatimeRoots",D.noatimeRoots),Z("Cache restored successfully"),d.cacheKey}ve("extractStart"),re("restore.extract");let H=await Xc(q,W,k,void 0,R),X=await k.finish();if(M)_s(M.timing);if(ee("restore.extract",{meta:{format:W,downloadMs:H.downloadMs,decompressMs:H.decompressMs,extractorMs:H.extractMs}}),f("entries",X.entries),f("files",X.files),f("directories",X.directories),f("symlinks",X.symlinks),f("hardlinks",X.hardlinks),f("peakExtractBuffer",X.maxBufferedBytes),V)f("inlineNativeFiles",X.inlineNativeFiles);if(f("noatimeRoots",X.noatimeRoots),f("openFileHandles",k.openFileHandles),k.openFileHandles>0)ae(`${k.openFileHandles} file handle(s) were left open`);return Z("Cache restored successfully"),d.cacheKey}catch(m){await k.finish().catch(()=>{return}),un(m);return}finally{if(y){let m=await y.stop().catch(()=>0);if(f("inodePrefetchBytes",m),!m)Q("No inode table prefetch advice was issued")}}}xe();ge();ye();ne();er();ne();import{closeSync as Zc,constants as Ts,lstatSync as Qc,openSync as ed,readdirSync as td,readSync as rd}from"node:fs";import*as Ms from"node:path";import{constants as nd,zstdCompressSync as id}from"node:zlib";var sd=1048576,ad=8388608,od=Ts.O_NOFOLLOW??0;function lr(e,t){let r=process.env[e];if(r===void 0)return t;let n=Number(r);return Number.isFinite(n)&&n>0?n:t}function ur(e,t={}){return{enabled:!1,level:3,threads:"default",skipped:e,entriesScanned:0,observedBytes:0,largeFileFraction:0,sampledFiles:0,sampleBytes:0,ratioL1:1,ratioL3:1,compressMsL1:0,compressMsL3:0,predictedMsL1:0,predictedMsL3:0,scanMs:0,readMs:0,compressMs:0,totalMs:0,truncated:!1,...t}}function Ls(e,t){if(e.length===0)return{bytes:0,ms:0};let r=e.length===1?e[0]:Buffer.concat(e),n=performance.now();return{bytes:id(r,{params:{[nd.ZSTD_c_compressionLevel]:t}}).byteLength,ms:performance.now()-n}}function Rs(e){if(process.env.FAST_CACHE_ADAPTIVE_COMPRESSION==="0")return ur("disabled");if(e.length===0)return ur("no-roots");let t=Math.floor(lr("FAST_CACHE_ADAPTIVE_SCAN_LIMIT",1024)),r=Math.max(1,Math.floor(lr("FAST_CACHE_ADAPTIVE_SAMPLE_FILES",8))),n=Math.max(4096,Math.floor(lr("FAST_CACHE_ADAPTIVE_SAMPLE_BYTES",131072))),i=lr("FAST_CACHE_ADAPTIVE_UPLOAD_MBPS",60),s=performance.now(),a=performance.now(),o=[],c=[...e].reverse(),l=0,d=0,h=0,p=!1;while(c.length>0&&l<t){let E=c.pop(),F;try{F=td(E)}catch{continue}for(let b of F){if(l>=t){p=!0;break}let C=Ms.join(E,b),v;try{v=Qc(C)}catch{continue}if(l++,v.isDirectory())c.push(C);else if(v.isFile()){if(o.push({path:C,size:v.size}),d+=v.size,v.size>=sd)h+=v.size}}}if(c.length>0)p=!0;let u=performance.now()-a;if(o.length===0||d<ad)return ur("small-or-empty",{entriesScanned:l,observedBytes:d,largeFileFraction:d?h/d:0,scanMs:u,totalMs:performance.now()-s,truncated:p});o.sort((E,F)=>F.size-E.size);let y=[];if(o.length<=r)y.push(...o);else{let E=Math.max(1,Math.ceil(r/2));for(let v=0;v<E;v++)y.push(o[v]);let F=r-y.length,b=E,C=o.length-b;for(let v=0;v<F&&C>0;v++){let A=b+Math.min(C-1,Math.floor((v+.5)*C/F));y.push(o[A])}}let k=performance.now(),g=[],m=0;for(let E of y){if(E.size<=0)continue;let F=[],b=E.size<=n?[0]:E.size<=n*3?[0,Math.max(0,E.size-n)]:[0,Math.floor(E.size/2-n/2),Math.max(0,E.size-n)],C=new Set,v=-1;try{v=ed(E.path,Ts.O_RDONLY|od);for(let A of b){if(C.has(A)||A<0||A>=E.size)continue;C.add(A);let L=Math.min(n,E.size-A);if(L<=0)continue;let z=Buffer.allocUnsafe(L),J=0;try{while(J<L){let Ce=rd(v,z,J,L-J,A+J);if(Ce<=0)break;J+=Ce}}catch{continue}if(J>0)F.push(J===z.length?z:z.subarray(0,J)),m+=J}}catch{}finally{if(v>=0)Zc(v)}if(F.length>0)g.push({size:E.size,chunks:F,bytes:F.reduce((A,L)=>A+L.byteLength,0)})}let w=performance.now()-k;if(m===0||g.length===0)return ur("no-samples",{entriesScanned:l,observedBytes:d,largeFileFraction:d?h/d:0,scanMs:u,readMs:w,totalMs:performance.now()-s,truncated:p});let x=performance.now(),_=0,N=0,M=0,T=0,K=0;for(let E of g){let F=Ls(E.chunks,1),b=Ls(E.chunks,3);T+=F.ms,K+=b.ms;let C=Math.max(1,E.size);_+=F.bytes/E.bytes*C,N+=b.bytes/E.bytes*C,M+=C}let W=performance.now()-x,V=_/M,I=N/M,q=m/Math.max(T,.05),Y=m/Math.max(K,.05),R=i*1024*1024/1e3,H=Math.max(d/q,d*V/R),X=Math.max(d/Y,d*I/R),D=d?h/d:0,ue=D>=.7;return{enabled:!0,level:I>=.95?1:3,threads:ue?"all":"default",entriesScanned:l,observedBytes:d,largeFileFraction:D,sampledFiles:g.length,sampleBytes:m,ratioL1:V,ratioL3:I,compressMsL1:T,compressMsL3:K,predictedMsL1:H,predictedMsL3:X,scanMs:u,readMs:w,compressMs:W,totalMs:performance.now()-s,truncated:p}}function hn(e,t){if(!se())return;if(!e){f("adaptiveCompression","disabled");return}if(f("adaptiveCompression",e.enabled?"sampled":e.skipped??"skipped"),f("adaptiveSamplingMs",e.totalMs),f("adaptiveScanMs",e.scanMs),f("adaptiveReadMs",e.readMs),f("adaptiveCompressMs",e.compressMs),f("adaptiveEntriesScanned",e.entriesScanned),f("adaptiveTruncated",e.truncated),f("adaptiveObservedBytes",e.observedBytes),f("adaptiveLargeFileFraction",e.largeFileFraction),f("adaptiveSampledFiles",e.sampledFiles),f("adaptiveSampleBytes",e.sampleBytes),e.enabled)f("adaptiveRatioL1",e.ratioL1),f("adaptiveRatioL3",e.ratioL3),f("adaptiveCompressMsL1",e.compressMsL1),f("adaptiveCompressMsL3",e.compressMsL3),f("adaptivePredictedMsL1",e.predictedMsL1),f("adaptivePredictedMsL3",e.predictedMsL3),f("adaptiveChosenLevel",e.level),f("adaptiveChosenThreads",e.threads);if(t)f("adaptiveCompressionMethod",t)}rt();var Re=1048576;function cd(e){if(!e||e.length===0)throw new oe("Path Validation Error: At least one directory or file path is required")}function dd(e){if(e.length>512)throw new oe(`Key Validation Error: ${e} cannot be larger than 512 characters.`);if(!/^[^,]*$/.test(e))throw new oe(`Key Validation Error: ${e} cannot contain commas.`)}function ld(e){let t=Number(process.env.CACHE_UPLOAD_CHUNK_SIZE),r=e;if(Number.isFinite(t)&&t>0)r=Math.min(128*Re,t*Re);return Math.max(1,r??32*Re)}function Ns(){let e=Number(process.env.CACHE_UPLOAD_CONCURRENCY);if(Number.isFinite(e)&&e>0)return Math.min(64,Math.floor(e));return 8}async function Fs(e,t,r={},n=!1){try{return await ud(e,t,r,n)}finally{rs()}}async function ud(e,t,r,n){re("save.setup"),cd(e),dd(t);let i=Qe();if(!Pn(i))return Z(`Cache save skipped: the effective cache-mode '${i}' does not permit writes.`),Q(`Skipped save for paths [${e.join(", ")}] with key '${t}'.`),-1;let s=Ze();Q(`Cache service version: ${s}`);let a=nr(),o=at();ee("save.setup"),re("save.resolve");let c=await vi(e,o);if(ee("save.resolve"),Q("Cache Paths:"),Q(JSON.stringify(c.names)),c.roots.length===0)throw Error("Path Validation Error: Path(s) specified in the action for caching do(es) not exist, hence no cache is being saved.");let l=performance.now(),d=-1,h={entries:0,files:0,directories:0,symlinks:0,hardlinks:0,uncompressedBytes:0};if(s==="v2"){let p=parseInt(process.env.FAST_CACHE_UPLOAD_BLOCK_SIZE??String(4*Re),10),u=Math.max(4*Re,Number.isFinite(p)?p:4*Re),y=!1;try{y=Xr(c.roots,Math.floor(u*.9))}catch{y=!1}if(f("uploadPreconnectEligible",y),y)es();re("save.reserve");let k=ps(t,e,a,n),g=k.then((x)=>(ee("save.reserve"),new on(x.uploadUrl,{blockSize:u,concurrency:Ns(),startedAt:l}))),m=await Os(c.roots,o,a,g,(x)=>{h=x}),w=await k;re("save.finalize"),d=await gs(t,w.version,m.size),ee("save.finalize"),Z(`Cache Size: ~${Math.round(m.size/Re)} MB (${m.size} B)`)}else{re("save.reserve");let p=await us(t,e,a,n);ee("save.reserve");let u=new cn(hs(p.cacheId),{token:Oe(),uploadChunkSize:ld(r.uploadChunkSize),concurrency:Ns()}),y=await Os(c.roots,o,a,u,(k)=>{h=k});re("save.commit"),await fs(p.cacheId,y.size),ee("save.commit"),Z(`Cache Size: ~${Math.round(y.size/Re)} MB (${y.size} B)`),Z("Cache saved successfully"),d=p.cacheId}return f("cacheId",d),f("compression",a),f("tarEntries",h.entries),f("tarFiles",h.files),f("tarSymlinks",h.symlinks),f("tarHardlinks",h.hardlinks),f("saveWallMs",performance.now()-l),d}async function Os(e,t,r,n,i){let s={workspace:t,roots:e,onEntry:gr()?(()=>{let u=0;return()=>{if(++u%1e4===0)Q(`Packing ${u} entries so far`)}})():void 0,onFileBytes:(u)=>te("archive.read",u),onStats:i},a=null;if(r==="gzip")Cr(null),hn(null,r);else re("save.adaptiveSample"),a=Rs(e),ee("save.adaptiveSample"),hn(a,r),Cr(a);let o;if(n instanceof Promise)n.catch(()=>{return});let c=r==="gzip"?null:lt(s),l=r==="gzip"?void 0:Ki(s,r,c),d=l??Jn(Wi(s,c),r,(u)=>te("archive.uncompressed",u)),h=l||r==="gzip"?d:async function*(){let u=d[Symbol.asyncIterator](),y=!1;try{let k=await u.next();if(y=k.done===!0,yield rr,!k.done){yield k.value;for(;;){let g=await u.next();if(g.done){y=!0;break}yield g.value}}}finally{if(!y)await u.return?.().catch(()=>{return})}}();re("save.upload");let p=0;try{for await(let u of h){if(o??=await n,p+=u.byteLength,p>Dn)throw Error(`Cache size of ~${Math.round(p/Re)} MB (${p} B) is over the 10GB limit, not saving cache.`);await o.write(u,{owned:!0})}return await(o??await n).finish()}finally{if(ee("save.upload",{bytes:p}),p>0)f("uploadedBytes",p)}}ye();var Ds="path",Is="key",fd="restore-keys",hd="upload-chunk-size",Us="enableCrossOsArchive",md="fail-on-cache-miss",pd="lookup-only",Ps="cache-hit",gd="cache-primary-key",yd="cache-matched-key",pn="CACHE_KEY",gn="CACHE_RESULT",wd="GITHUB_REF";class hr{saveState(e,t){_n(e,t)}getState(e){return An(e)}}class mr{saveState(e,t){if(e===pn)wt(gd,t);else if(e===gn&&t)wt(yd,t)}getState(){return""}}function mn(e,t){let r=[];for(let n of je(e,t).split(`
`)){let i=n.startsWith("!")?"!"+n.slice(1).trim():n.trim();if(i)r.push(i)}return r}function fr(e){return je(e).toLowerCase()==="true"}function Ws(e,t){return t.localeCompare(e,void 0,{sensitivity:"accent"})===0}function zs(){if(process.env[wd])return!0;return ae("Caching requires a branch or tag ref."),!1}function kd(e){let r=e?.message??String(e);if(e instanceof Fe)ae(`Failed to save cache: ${r}`);else if(e instanceof ce)Z(`Cache save was not reserved: ${r}`);else if(e instanceof Et)ae(`Failed to finalize cache: ${r}`);else if(e instanceof j&&(e.statusCode??0)>=500)bt(`Failed to save cache: ${r}`);else ae(`Failed to save cache: ${r}`)}var Bs=(e)=>{ae(`Uncaught exception during cache save: ${e?.message??String(e)}`)};function bd(){if(!process.listeners("uncaughtException").includes(Bs))process.on("uncaughtException",Bs)}async function yn(e,t=!1,r={}){try{return await vd(e,r)}catch(n){if(Ft(n instanceof Error?n:String(n)),t)process.exit(1)}}async function vd(e,t){let r=t.isCacheFeatureAvailable??kr,n=t.restoreCache??xs;if(!await r()){ae("Cache service is not available. Skipping restore."),wt(Ps,"false");return}if(!zs())return;let i=je(Is,{required:!0});e.saveState(pn,i);let s=mn(Ds,{required:!0}),a=mn(fd),o=fr(pd),c=fr(md),l=fr(Us),d=await n(s,i,a,{lookupOnly:o},l);if(!d){if(c)throw Error(`No cache entry was found for key: ${i}`);else Z(`Cache not found for key: ${i}`);return}e.saveState(gn,d);let h=Ws(i,d);return wt(Ps,h?"true":"false"),Z(h?`Cache hit for: ${d}`:`Cache hit for restore-key: ${d}`),d}async function wn(e,t={}){bd();try{return await Ed(e,t)}catch(r){return kd(r),-1}}async function Ed(e,t){let r=t.isCacheFeatureAvailable??kr,n=t.saveCache??Fs;if(re("save.lifecycle"),!await r()){ee("save.lifecycle"),ae("Cache service is not available. Skipping save.");return}if(!zs()){ee("save.lifecycle");return}let i=e.getState(pn)||je(Is);if(!i){ee("save.lifecycle"),Z("No cache key was found. Skipping save.");return}let s=e.getState(gn);if(s&&Ws(i,s)){ee("save.lifecycle"),Z(`Cache hit occurred on the primary key ${i}. Not saving cache.`);return}let a=mn(Ds,{required:!0}),o=fr(Us),c=Cn(hd);ee("save.lifecycle");let l=await n(a,i,{uploadChunkSize:c},o);if(l!==-1)Z(`Cache saved successfully (id ${l}).`);return l}async function Hs(e){Tn();try{switch(e){case"restore":await yn(new hr,!1);break;case"restore-only":await yn(new mr,!1);break;case"save":await wn(new hr);break;case"save-only":await wn(new mr);break;default:Ft(`Unknown cache action mode: ${e}`)}}finally{Mn()}return xn()?1:0}function $s(e=process.argv){let t=e[2]??process.env.FAST_CACHE_MODE??"restore";if(t==="restore"||t==="save"||t==="restore-only"||t==="save-only")return t;throw Error(`Unknown cache action mode: ${t}`)}var _d=process.env.FAST_CACHE_STARTUP_TRACE==="1",kn=(e)=>{if(_d)process.stderr.write(`[startup] cli ${e} t=${process.uptime().toFixed(3)}s
`)};kn("entry");async function Ad(){let e=process.argv.indexOf("--write-fragment");if(e>=0){let n=process.argv[e+1],i=process.argv[e+2],s=process.argv.slice(e+3);await Promise.resolve().then(() => Ks());await Vs(n,i,s);return}let t=process.argv[1];process.env.FAST_CACHE_FRAGMENT_SCRIPT=t&&/\.[cm]?[jt]s$/.test(t)?t:"",process.env.FAST_CACHE_FRAGMENT_READY="1",kn("before runMain");let r=await Hs($s());kn("after runMain"),process.exit(r)}Ad().catch((e)=>{console.error(e),process.exit(1)});
