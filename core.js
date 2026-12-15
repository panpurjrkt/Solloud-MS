/* Solloud data core: model, seed, derived figures and every write action.
   Shared by the phone (demo/index.html) and the Apps Script backend (backend/core.gs, made by tools/build_backend.sh).
   No DOM and no screen state in here. */
'use strict';
const KEY='solloud-demo-v3';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const baht=n=>'฿'+Math.round(n||0).toLocaleString('th-TH');
const sg=n=>(n<0?'−':'')+baht(Math.abs(n));
const pad=n=>String(n).padStart(2,'0');
const ymd=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const today=()=>ymd(new Date());
const addDays=n=>{const d=new Date();d.setDate(d.getDate()+n);return ymd(d)};
const dayDiff=s=>Math.round((new Date(s+'T00:00:00')-new Date(today()+'T00:00:00'))/864e5);
const thDate=(d,o={day:'numeric',month:'short'})=>{if(!d)return'';const t=new Date(d+'T00:00:00');return isNaN(t)?d:t.toLocaleDateString('th-TH',o)};
const thTime=t=>new Date(t).toLocaleString('th-TH',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
const sum=(a,f)=>a.reduce((s,x)=>s+(+f(x)||0),0);
const nv=a=>(a||[]).filter(x=>!x.void);
const SK=['left','center','right'],SKN={left:'ซ้าย',center:'กลาง',right:'ขวา'};
const PAL=['#A8875A','#F57526','#6B6F76','#CDBFA9','#4A8F7A','#B2557A','#5C7FB5'];
const ST={paid:'จ่ายครบ',deposit:'มัดจำแล้ว',reserved:'ยังไม่จ่าย',sponsor:'สปอนเซอร์',guest:'แขก',blocked:'ตัดออก',free:'ว่าง',refund:'ต้องคืนเงิน',none:'ไม่มีโต๊ะ'};
const CATS=[['snack','ของกินเล่น'],['beer','เบียร์'],['liquor','เหล้า'],['mixer','มิกเซอร์/น้ำแข็ง'],['other','อื่นๆ']];
const UNITS=['ขวด','กระป๋อง','ลัง','ถุง','ชิ้น'];
const BEN_Q=['โลโก้บนโปสเตอร์','ป้ายหน้างาน','MC ประกาศชื่อ','โพสต์เพจ','บูธหน้างาน'];
const EXP_CATS=['ค่าศิลปิน','ค่าสถานที่','เครื่องเสียง/ไฟ','ค่าโปรโมท','พิมพ์ป้าย/บัตร','ทีมงานหน้างาน','เครื่องดื่ม/ของกิน','อื่นๆ'];

/* ================= sample data ================= */
const SEED_VER=4;   /* bump when the sample data changes shape: stored demo data with another value is thrown away */
let SEQ=0;const sid=p=>p+(++SEQ).toString(36);
const fxo=(label,w,h)=>({type:'fixture',label,w,h});
/* META66 Surin, the venue's own floor plan (drawn in code by demo/index.html). Each grid lists its table numbers row by row as printed,
   with the centre of every column (x) and row (y) and the tile size, all in plan units (the venue's 975x970 sheet). */
const run=(a,n,step=1)=>Array.from({length:n},(_,i)=>a+i*step);
const byCol=(starts,rows)=>run(0,rows).map(r=>starts.map(s=>s+r));
const M66=(()=>{const X=run(201,10,51.5),LX=run(105,4,48),RX=run(662,4,49.7),BY=run(538,3,30.5),TY=run(632,5,30),WY=run(370,5,33.5);
  const G=(g,x,y,w,h)=>({g,x,y,w,h});
  return{front:G([[11,12,13,1,2,3,4,5,14,15],[16,17,18,6,7,8,9,10,19,20],run(21,10),run(31,10),run(41,10)],X,run(182,5,41.5),42,36),
    mid:G(byCol(run(61,10,4),4),X,run(385,4,33.6),42,30),
    wingL:G(byCol([56],5),[149],WY,40,30),wingR:G(byCol([101],5),[718],WY,40,30),
    backL:G(byCol(run(114,4,3),3),LX,BY,43,27),backC:G(byCol(run(126,6,3),3),run(323,6,54),run(538,3,36),46,31),backR:G(byCol(run(144,4,3),3),RX,BY,43,27),
    tailL:G(byCol(run(156,4,7),5),LX,TY,43,26.5),side:G(byCol([184,188],4),[305,610],run(651,4,43.7),42,32),tailR:G(byCol(run(192,4,7),5),RX,TY,43,26.5)}})();
/* pos: table number -> [centre x, centre y, width, height]; view: the part of the sheet that is drawn [x, y, width, height].
   The rest is the fixed furniture: boxes are [x, y, width, height]. */
const PLANS={meta66:{view:[52,38,888,924],pos:Object.fromEntries(Object.values(M66).flatMap(b=>b.g.flatMap((row,r)=>row.map((n,c)=>[n,[b.x[c],b.y[r],b.w,b.h]])))),
  stage:[293,54,329,90],
  bars:[{box:[65,248,98,97],r:18,size:32},{box:[814,130,66,129],r:14,size:32,turn:true},{box:[379,649,159,159],r:28,size:37,lift:true}],
  walls:[[897,167,30,176],[756,303,142,40],[358,857,206,34]],
  line:{y:875,x0:66,x1:926},
  texts:[['ห้องน้ำ TOILET',172,99,22],['ทางออก 2',822,285,22],['ทางเข้าออกหลัก',461,834,23],['โซนอาหาร',182,934,22,true],['จุดขายบัตร',465,934,22,true],['โซนอาหาร',752,934,22,true]],
  logo:[746,365,103,144]}};
/* a block numbered as on the picture; hand=true marks numbers that do not simply run, so the editor keeps them */
function planBlk(name,{g},dir,zfn,hand){return{type:'block',id:sid('k'),name,rows:g.length,cols:g[0].length,start:Math.min(...g[0]),dir,cells:g.flat().map(n=>({n,z:zfn(n),...(hand&&{manual:true})}))}}
function blk(name,cols,rows,start,dir,zfn,holes){
  const cells=new Array(rows*cols).fill(null),seq=[];
  for(let r=0;r<rows;r++)for(let c=0;c<cols;c++)seq.push([r,c]);
  if(dir==='col')seq.sort((a,b)=>a[1]-b[1]||a[0]-b[0]);
  let n=start;for(const[r,c]of seq){if(holes&&holes.some(h=>h[0]===r&&h[1]===c))continue;cells[r*cols+c]={n,z:zfn(n)};n++}
  return{type:'block',id:sid('k'),name,rows,cols,start,dir,cells}}
const zonesDef=()=>[{id:'vip',name:'VIP',color:'#A8875A',price:6500,eb:6000},{id:'a',name:'Zone A',color:'#F57526',price:4500,eb:4000},{id:'b',name:'Zone B',color:'#6E665A',price:3000,eb:2700},{id:'br',name:'B REAR',color:'#1F6F63',price:2500,eb:2300},{id:'c',name:'Zone C',color:'#CDBFA9',price:1500,eb:1300}];
function mainLayout(){const VIP=n=>n<=10||n===13||n===14||n===18||n===19||(n>=23&&n<=29);
  const p=(name,k,dir,z,hand)=>planBlk(name,M66[k],dir,typeof z==='function'?z:()=>z,hand);
  return{plan:'meta66',rows:[
   {slots:{left:fxo('บาร์',3,5),center:p('หน้าเวที','front','row',n=>VIP(n)?'vip':'a',true),right:fxo('บาร์',3,5)}},
   {slots:{left:p('ปีกซ้าย','wingL','col','b'),center:p('กลาง','mid','col','b'),right:p('ปีกขวา','wingR','col','b')}},
   {slots:{left:p('หลังซ้าย','backL','col','br'),center:p('หลังกลาง','backC','col','br'),right:p('หลังขวา','backR','col','br')}},
   {slots:{left:p('ท้ายซ้าย','tailL','col','c',true),center:p('ข้างบาร์','side','col','c'),right:p('ท้ายขวา','tailR','col','c',true)}},
   {slots:{left:fxo('โซนอาหาร',4,2),center:fxo('ทางเข้า / จุดขายบัตร',6,2),right:fxo('โซนอาหาร',4,2)}}]}}
/* ---- venue plan from a file (.claude/work/import-plan-spec.md): checked in full, then turned into a layout ---- */
const BLK_MAX=12;
function planBuild(f,uid){
  const bad=m=>{throw new Error('ไฟล์ผังใช้ไม่ได้: '+m)},isN=v=>typeof v==='number'&&isFinite(v)&&Math.abs(v)<=5000;
  const obj=(v,w)=>v&&typeof v==='object'&&!Array.isArray(v)?v:bad(w);
  const arr=(v,min,max,w)=>Array.isArray(v)&&v.length>=min&&v.length<=max?v:bad(w);
  const nums=(v,len,w)=>{arr(v,len,len,w);return v.every(isN)?v.slice():bad(w)};
  const box=(v,w)=>{const b=nums(v,4,w);return b[2]>0&&b[3]>0?b:bad(w)};
  const CTL=/[\u0000-\u001F\u007F-\u009F\u2028\u2029]/;
  const str=(v,max,w)=>typeof v==='string'&&!CTL.test(v)&&v.trim()&&v.trim().length<=max?v.trim():bad(w);
  obj(f,'ไม่ใช่ไฟล์ผัง');if(f.solloudPlan!==1)bad('ไม่ใช่ไฟล์ผังของ Solloud');
  const name=str(f.name,80,'ไม่มีชื่อสถานที่'),view=box(f.view,'view');
  if(view[2]<600||view[2]>1400||view[3]<300||view[3]>2400)bad('ขนาด view ไม่อยู่ในช่วง');
  const zones=arr(f.zones,1,8,'โซนต้องมี 1-8 โซน').map(z=>{obj(z,'โซน');const id=str(z.id,12,'รหัสโซน');
    if(!/^[A-Za-z0-9_-]+$/.test(id)||id in{})bad('รหัสโซน '+id);if(typeof z.color!=='string'||!/^#[0-9a-fA-F]{6}$/.test(z.color))bad('สีโซน '+id);
    if(!(isN0(z.price)&&isN0(z.eb)))bad('ราคาโซน '+id);return{id,name:str(z.name,30,'ชื่อโซน'),color:z.color,price:z.price,eb:z.eb}});
  function isN0(v){return typeof v==='number'&&isFinite(v)&&v>=0&&v<=1e7}
  const zid=new Set(zones.map(z=>z.id));if(zid.size!==zones.length)bad('รหัสโซนซ้ำ');
  const pos={},seen=new Set();let blocks=0;
  const rows=arr(f.rows,1,14,'แถว').map(r=>{obj(r,'แถว');const slots={};
    for(const sk of SK){const b=r[sk];if(b==null){slots[sk]=null;continue}
      obj(b,'บล็อก');const bn=str(b.name,30,'ชื่อบล็อก'),xs=arr(b.x,1,BLK_MAX,'คอลัมน์ของ '+bn+' ต้องมี 1-'+BLK_MAX),ys=arr(b.y,1,BLK_MAX,'แถวของ '+bn+' ต้องมี 1-'+BLK_MAX),w=b.w,h=b.h;
      nums(xs,xs.length,'x ของ '+bn);nums(ys,ys.length,'y ของ '+bn);if(!(isN(w)&&isN(h)&&w>=16&&h>=16&&w<=90&&h<=90))bad('ขนาดโต๊ะของ '+bn);
      const grid=arr(b.cells,ys.length,ys.length,'จำนวนแถวโต๊ะของ '+bn),cells=[];let first=0;
      grid.forEach((row,i)=>arr(row,xs.length,xs.length,'จำนวนคอลัมน์ของ '+bn).forEach((n,j)=>{
        if(n===0||n===null){cells.push(null);return}
        if(!Number.isInteger(n)||n<1||n>999)bad('เลขโต๊ะใน '+bn);if(seen.has(n))bad('เลขโต๊ะซ้ำ '+n);seen.add(n);
        const z=(b.zoneOf&&Object.prototype.hasOwnProperty.call(b.zoneOf,n))?b.zoneOf[n]:b.zone;if(!zid.has(z))bad('โต๊ะ '+n+' ไม่มีโซน');
        pos[n]=[xs[j],ys[i],w,h];first=first?Math.min(first,n):n;cells.push({n,z,manual:true})}));
      if(!first)bad(bn+' ไม่มีโต๊ะ');blocks++;
      slots[sk]={type:'block',id:uid('k'),name:bn,rows:ys.length,cols:xs.length,start:first,dir:'row',cells}}
    return{slots}});
  if(!blocks)bad('ไม่มีโต๊ะ');if(seen.size>600)bad('โต๊ะเกิน 600');
  const geo={view,pos,stage:box(f.stage,'stage'),
    bars:arr(f.bars||[],0,30,'bars').map(q=>{obj(q,'bars');const b=box(q.box,'กล่อง'),o={box:b,label:q.label==null?'BAR':str(q.label,30,'ชื่อกล่อง'),r:Math.max(0,Math.min(isN(q.r)?q.r:14,b[2]/2,b[3]/2)),size:isN(q.size)&&q.size>=8&&q.size<=80?q.size:28};
      if(q.turn)o.turn=true;if(q.dark)o.dark=true;return o}),
    walls:arr(f.walls||[],0,60,'walls').map(v=>box(v,'walls')),
    texts:arr(f.texts||[],0,40,'texts').map(t=>{arr(t,4,5,'texts');if(!(isN(t[1])&&isN(t[2])&&isN(t[3])&&t[3]>=8&&t[3]<=80))bad('texts');return[str(t[0],40,'texts'),t[1],t[2],t[3],!!t[4]]})};
  const[vx,vy,vw,vh]=view,out=(x,y,w,h)=>x<vx||y<vy||x+w>vx+vw||y+h>vy+vh;if(out(...geo.stage))bad('เวทีอยู่นอกกรอบ view');
  const at=Object.entries(pos);at.forEach(([n,[x,y,w,h]],i)=>{if(x-w/2<vx||y-h/2<vy||x+w/2>vx+vw||y+h/2>vy+vh)bad('โต๊ะ '+n+' อยู่นอกกรอบ view');
    for(let j=0;j<i;j++){const[m,B]=at[j];if(Math.abs(x-B[0])<(w+B[2])/2-1&&Math.abs(y-B[1])<(h+B[3])/2-1)bad('โต๊ะ '+m+' กับ '+n+' ซ้อนกัน')}});
  const blocked={};for(const[k,v]of Object.entries(f.blocked||{})){if(!seen.has(+k))bad('ตัดออกโต๊ะ '+k+' ที่ไม่มีในผัง');if(typeof v==='string'&&CTL.test(v))bad('หมายเหตุตัดออกโต๊ะ '+k);blocked[+k]=typeof v==='string'?v.slice(0,40):''}
  return{name,zones,blocked,layout:{plan:'file',geo,rows}}}

/* venue templates that come with the app: offered on every sheet, never stored; a saved one with the same name takes its place in the list */
const builtinTpls=()=>[{id:'meta66',name:'META66 สุรินทร์',layout:mainLayout(),zones:zonesDef()}];
const allTpls=()=>[...D.templates,...builtinTpls().filter(b=>!D.templates.some(t=>t.name===b.name))];
function pastLayout(){return{rows:[
   {slots:{left:null,center:blk('หน้าเวที',6,4,1,'row',n=>n<=6?'vip':'a'),right:null}},
   {slots:{left:blk('ซ้าย',4,3,25,'row',()=>'b'),center:fxo('ทางเข้า',4,2),right:blk('ขวา',4,3,37,'row',()=>'b')}}]}}
const emptyEv=o=>Object.assign({bk:{},pays:[],exp:[],inc:[],cap:[],xfer:[],shares:{},sponsors:[],moves:[],reqs:[],holds:{},holdHrs:48,notes:{},stockClosed:null,closed:null,count:null},o);
function seed(){
  let s=20261207;const rnd=()=>(s=s*16807%2147483647)/2147483647;const pick=a=>a[Math.floor(rnd()*a.length)];
  SEQ=0;
  const people=[{id:'p1',name:'แพน',color:'#7A5FC9',sells:true,partner:true},{id:'p2',name:'พั้น',color:'#8A6D3B',sells:true,partner:true},{id:'p3',name:'เพิร์ธ',color:'#1F8E95',sells:true,partner:true},{id:'p4',name:'ยูมิ',color:'#C8507F',sells:true,partner:true},{id:'p5',name:'พีค',color:'#4F8F3A',sells:true,partner:true}];
  const sellers=['p1','p2','p3','p4','p5'];
  const pre=['เฮีย','พี่','เจ๊','คุณ',"K'",'น้อง'],nick=['ต้น','หนิง','หญิง','แดง','บี','โจ้','ฝ้าย','หนุ่ม','พลอย','ตั้ม','นก','กอล์ฟ','เอ็ม','เฟิร์น','ชัย','แบม','ป๊อป','แอน','ติ๋ม','บอย','แนท','เล็ก','ปุ้ย','โอ','จูน','กิ๊ฟ','ตูน','เบียร์','ปาล์ม','อ้อม','ยุ้ย','เอก','นุ่น','ต่อ','แป้ง','วิน','ภูมิ','แจ๊ค','ฟิล์ม','มายด์'];
  const buyers=[],used=new Set();let bi=0,yi=0;
  const real=['สมชาย ใจดี','วิภา รักษ์ไทย','ธนากร ศรีสุข','','','','อรุณี แก้วมณี','','',''];
  function fill(e,fillBy,allPaid,dayMin,dayMax){
    const ts=tablesOf(e);
    for(const zid of Object.keys(fillBy)){const zs=ts.filter(t=>t.z===zid&&!e.bk[t.n]).sort((a,b)=>a.n-b.n);let i=0;const z=e.zones.find(x=>x.id===zid);
      while(i<zs.length){if(rnd()>fillBy[zid]){i++;continue}
        const k=Math.min(zs.length-i,1+Math.floor(rnd()*rnd()*4));let nm;do{nm=pick(pre)+pick(nick)}while(used.has(nm));used.add(nm);
        const id='b'+(++bi),owner=pick(sellers),r0=rnd(),pt=r0<.3?'eb':r0<.37?'special':'full',price=pt==='eb'?z.eb:pt==='special'?Math.round(z.eb*.85/100)*100:z.price;
        buyers.push({id,name:nm,realName:pick(real),phone:'08'+Math.floor(rnd()*10)+'-555-'+String(1000+Math.floor(rnd()*9000)),ch:pick(['LINE','LINE','Facebook','โทร']),owner});
        for(let j=0;j<k;j++)e.bk[zs[i+j].n]={buyer:id,price,priceType:pt,priceNote:pt==='special'?pick(['ญาติ/คนรู้จัก','ลูกค้าประจำ','ซื้อหลายโต๊ะ']):''};
        const total=price*k,p=allPaid?0:rnd(),to=rnd()<.85?'fund':owner,slip=String(1000+Math.floor(rnd()*9000)),d=addDays(-(dayMin+Math.floor(rnd()*(dayMax-dayMin))));
        if(p<.6)e.pays.push({id:'y'+(++yi),buyer:id,amt:total,date:d,to,slip,by:owner,void:false});
        else if(p<.82)e.pays.push({id:'y'+(++yi),buyer:id,amt:Math.round(total/2/500)*500,date:d,to,slip,by:owner,void:false});
        i+=k+(rnd()<.45?1:0)}}}
  /* past closed event */
  const e1=emptyEv({id:'e1',name:'Solloud Live in Buriram',date:addDays(-90),venue:'ลานเมืองบุรีรัมย์',ebUntil:addDays(-110),status:'closed',zones:zonesDef().filter(z=>z.id!=='br').map(z=>({...z,price:Math.round(z.price*.8/100)*100,eb:Math.round(z.eb*.8/100)*100})),layout:pastLayout(),shares:{p1:40000,p2:40000,p3:40000,p4:40000,p5:40000}});
  fill(e1,{vip:.95,a:.8,b:.6},true,95,130);for(const p of e1.pays)p.to='fund';   /* a closed event has no money left in personal accounts */
  e1.exp=[{id:'x1',title:'ค่าศิลปิน',cat:'ค่าศิลปิน',amt:45000,date:addDays(-100),status:'paid',due:'',who:'fund'},{id:'x2',title:'ค่าสถานที่',cat:'ค่าสถานที่',amt:15000,date:addDays(-98),status:'paid',due:'',who:'fund'},{id:'x3',title:'เครื่องเสียงและไฟ',cat:'เครื่องเสียง/ไฟ',amt:12000,date:addDays(-95),status:'paid',due:'',who:'p2'},{id:'x4',title:'ซื้อ เหล้า ×24',cat:'เครื่องดื่ม/ของกิน',amt:14400,date:addDays(-94),status:'paid',due:'',who:'fund',stockMove:'v1'}];
  e1.cap=[['p1',40000],['p2',40000],['p3',40000],['p4',20000],['p5',20000]].map(([who,amt],i)=>({id:'c'+(i+1),who,amt,date:addDays(-120+i)}));
  e1.moves=[{id:'v1',item:'i2',qty:24,type:'buy',date:addDays(-94),by:'p1',cost:14400,expId:'x4',note:'ซื้อร้านส่ง'},{id:'v2',item:'i2',qty:18,type:'use',date:addDays(-90),by:'p1',cnt:1},{id:'v3',item:'i2',qty:6,type:'carryOut',date:addDays(-90),by:'p1',cnt:1}];
  e1.count={t:Date.now()-864e5*90,by:'p1',rows:{i2:{left:6,note:'',disp:'carry'}},note:''};e1.stockClosed={t:Date.now()-864e5*90,by:'p1'};
  /* main event */
  const e2=emptyEv({id:'e2',name:'Solloud Live in Surin',date:addDays(20),venue:'META66 สุรินทร์',ebUntil:addDays(10),status:'selling',zones:zonesDef(),layout:mainLayout(),shares:{p1:64000,p2:64000,p3:64000,p4:64000,p5:64000}});
  const bk=e2.bk;
  e2.sponsors=[{id:'s1',name:'สปอนเซอร์เครื่องดื่ม',contact:'คุณเมย์',phone:'081-555-0101',owner:'p1',cashAgreed:30000,note:'',benefits:[{id:'f1',text:'โลโก้บนโปสเตอร์',done:true,by:'p1',t:Date.now()-864e5*9},{id:'f2',text:'ป้ายหน้างาน',done:true,by:'p3',t:Date.now()-864e5*3},{id:'f3',text:'MC ประกาศชื่อ',done:false},{id:'f4',text:'โพสต์เพจ',done:true,by:'p1',t:Date.now()-864e5*6}]},
    {id:'s2',name:'ร้านอาหารพาร์ทเนอร์',contact:'คุณโอม',phone:'089-555-0202',owner:'p3',cashAgreed:20000,note:'',benefits:[{id:'f5',text:'บูธหน้างาน',done:true,by:'p3',t:Date.now()-864e5*2},{id:'f6',text:'โลโก้บนโปสเตอร์',done:false},{id:'f7',text:'โพสต์เพจ',done:false}]}];
  for(const n of[5,6])bk[n]={flag:'sponsor',sponsor:'s1'};for(const n of[7,8])bk[n]={flag:'sponsor',sponsor:'s2'};
  for(const n of[20,21])bk[n]={flag:'guest',label:'แขกศิลปิน'};
  for(const n of[155,156])bk[n]={flag:'blocked',label:'ติดเสา'};for(const n of[216,217])bk[n]={flag:'blocked',label:'ติดทางออก'};
  fill(e2,{vip:.9,a:.72,b:.45,br:.45,c:.3},false,1,36);
  {const paid=new Set(e2.pays.map(p=>p.buyer));let k=0;for(const x of Object.values(bk)){if(!x.buyer||paid.has(x.buyer)||x.buyer in e2.holds)continue;e2.holds[x.buyer]=Date.now()+[20,40,-30,30,44,12,-3,36][k++%8]*36e5}}
  /* benefits: drop one so total is 7 */
  e2.inc=[{id:'i1',title:'สปอนเซอร์ สปอนเซอร์เครื่องดื่ม',amt:30000,date:addDays(-20),who:'fund',kind:'sponsor',sponsor:'s1',by:'p1'}];
  e2.cap=[['p1',64000],['p2',64000],['p3',64000],['p4',38000],['p5',30000]].map(([who,amt],i)=>({id:'c'+(i+1),who,amt,date:addDays(-36+i)}));
  e2.exp=[
    {id:'e1',title:'ค่าศิลปิน งวด 1',cat:'ค่าศิลปิน',amt:90000,date:addDays(-30),status:'paid',due:'',who:'fund'},
    {id:'e2',title:'ค่าศิลปิน งวด 2',cat:'ค่าศิลปิน',amt:90000,date:'',status:'pending',due:addDays(5),who:'fund'},
    {id:'e3',title:'ค่าสถานที่ มัดจำ',cat:'ค่าสถานที่',amt:30000,date:addDays(-32),status:'paid',due:'',who:'fund'},
    {id:'e4',title:'ค่าสถานที่ ส่วนที่เหลือ',cat:'ค่าสถานที่',amt:30000,date:'',status:'pending',due:addDays(20),who:'fund'},
    {id:'e5',title:'เครื่องเสียงและไฟ',cat:'เครื่องเสียง/ไฟ',amt:45000,date:addDays(-15),status:'paid',due:'',who:'p2'},
    {id:'e6',title:'ยิงแอด Facebook',cat:'ค่าโปรโมท',amt:12000,date:addDays(-23),status:'paid',due:'',who:'p1'},
    {id:'e7',title:'พิมพ์ป้ายและริสแบนด์',cat:'พิมพ์ป้าย/บัตร',amt:4800,date:addDays(-10),status:'paid',due:'',who:'fund'},
    {id:'e8',title:'ทีมงานหน้างาน',cat:'ทีมงานหน้างาน',amt:null,date:'',status:'pending',due:addDays(20),who:'fund'},
    {id:'e9',title:'ค่าทำความสะอาด',cat:'อื่นๆ',amt:null,date:'',status:'pending',due:'',who:'fund'},
    {id:'e10',title:'ซื้อ เบียร์ ×48',cat:'เครื่องดื่ม/ของกิน',amt:2880,date:addDays(-4),status:'paid',due:'',who:'fund',stockMove:'m1'},
    {id:'e11',title:'ซื้อ โซดา ×72',cat:'เครื่องดื่ม/ของกิน',amt:1080,date:addDays(-3),status:'paid',due:'',who:'p3',stockMove:'m3'},
    {id:'e12',title:'ซื้อ ถั่วอบ ×60',cat:'เครื่องดื่ม/ของกิน',amt:3000,date:addDays(-2),status:'paid',due:'',who:'fund',stockMove:'m4'}];
  e2.moves=[{id:'m1',item:'i1',qty:48,type:'buy',date:addDays(-4),by:'p1',cost:2880,expId:'e10',note:'ซื้อแม็คโคร สุรินทร์'},
    {id:'m2',item:'i1',qty:48,type:'sponsor',date:addDays(-5),by:'p3',sponsor:'s1',value:3000},
    {id:'m3',item:'i3',qty:72,type:'buy',date:addDays(-3),by:'p3',cost:1080,expId:'e11'},
    {id:'m4',item:'i4',qty:60,type:'buy',date:addDays(-2),by:'p1',cost:3000,expId:'e12'}];
  const items=[{id:'i1',name:'เบียร์',cat:'beer',unit:'ขวด'},{id:'i2',name:'เหล้า',cat:'liquor',unit:'ขวด'},{id:'i3',name:'โซดา',cat:'mixer',unit:'ขวด'},{id:'i4',name:'ถั่วอบ',cat:'snack',unit:'ถุง'}];
  e2.notes={i1:'สปอนเซอร์ให้มาครึ่งหนึ่ง'};
  const lt=e2.pays[e2.pays.length-1];
  const d={v:3,seedVer:SEED_VER,seedDay:today(),me:'p1',activeEvent:'e2',seq:1,people,buyers,items,templates:[],holding:[{item:'i2',qty:6,fromEvent:'e1',unitCost:600,fromName:'Solloud Live in Buriram'}],events:[e1,e2],
    log:[{t:Date.now()-864e5*36,who:'p1',event:'e2',txt:'สร้างงานและผังโต๊ะ '+tablesOf(e2).length+' โต๊ะ'},{t:Date.now()-864e5*5,who:'p3',event:'e2',txt:'นำเข้ารายชื่อลูกค้าจาก Google Sheet เดิม'},{t:Date.now()-864e5*90,who:'p1',event:'e1',txt:'ปิดงาน Solloud Live in Buriram'}]};
  if(lt)d.log.push({t:Date.now()-36e5,who:lt.by,event:'e2',txt:'รับเงิน '+baht(lt.amt)+' จาก '+(buyers.find(b=>b.id===lt.buyer)||{}).name});
  d.templates=[{id:'t1',name:'META66 สุรินทร์',layout:JSON.parse(JSON.stringify(mainLayout())),zones:zonesDef()}];
  /* closed event record */
  const saveD=D;D=d;const B1=buyersCalc(e1);e1.closed={t:Date.now()-864e5*88,by:'p1',rule:'share',settlement:settle(e1,B1,'share').map(r=>({who:r.p.id,net:r.net}))};D=saveD;
  return d}

/* ================= state, store ================= */
let D=null;
const Store={
  key:KEY,
  load(){try{const j=JSON.parse(localStorage.getItem(Store.key));if(j&&j.v===3&&j.events&&j.events.length)return j}catch{}return null},
  save(d){try{localStorage.setItem(Store.key,JSON.stringify(d))}catch{}},
  /* ids are random so phones never clash; while the server replays an action it hands back the ids the phone used */
  _rec:null,_play:null,asFor:null,
  uid(p){if(Store._play&&Store._play.length)return Store._play.shift();const id=p+Date.now().toString(36).slice(-4)+Math.random().toString(36).slice(2,6);if(Store._rec)Store._rec.push(id);return id},
  log(txt,ev){const f=Store.asFor&&Store.asFor!==D.me?Store.asFor:null;D.log.push(f?{t:Date.now(),who:D.me,for:f,event:ev||D.activeEvent,txt:`(แทน ${pname(f)}) `+txt}:{t:Date.now(),who:D.me,event:ev||D.activeEvent,txt})},
  /* write actions: each changes D and writes one log line; the screen calls commit() after */
  book(o){const to=acct(o.to);const e=cur();open_(e);let b=o.buyerId&&D.buyers.find(x=>x.id===o.buyerId),isNew=!b;
    const ns=[...o.nums].map(Number).sort((a,c)=>a-c),T=new Set(tablesOf(e).map(t=>t.n));
    if(!ns.length)throw new Error('ยังไม่ได้เลือกโต๊ะ');
    for(const n of ns){if(!T.has(n))throw new Error(`ไม่มีโต๊ะ ${n} ในผังนี้`);const x=e.bk[n];if(x){const h=x.buyer?(D.buyers.find(y=>y.id===x.buyer)||{}).name:ST[x.flag];throw new Error(`โต๊ะ ${n} ถูกจองแล้ว${h?' ('+h+')':''}`)}}
    if(!b){b={id:Store.uid('b'),name:o.name,realName:o.realName||'',phone:o.phone||'',ch:o.ch||'LINE',owner:keeper(o.owner)};D.buyers.push(b)}
    for(const n of ns)e.bk[n]={buyer:b.id,price:o.prices[n],priceType:o.priceType,priceNote:o.priceNote||''};
    if(o.pay>0)e.pays.push({id:Store.uid('y'),buyer:b.id,amt:o.pay,date:today(),to,slip:o.slip||'',by:actor(),void:false});
    if(!(o.pay>0)&&!paidOf(e,b.id)){e.holds=e.holds||{};const h=o.hold!==undefined?o.hold:holdFrom(e,Date.now());if(o.hold!==undefined||!(b.id in e.holds))e.holds[b.id]=h}
    Store.log(`จองโต๊ะ ${ns.join(', ')} ให้ ${b.name}`+(isNew?` (ลูกค้าใหม่ ผู้ดูแล ${pname(b.owner)})`:'')+(o.priceType==='special'?` · ราคาพิเศษ${o.priceNote?' ('+o.priceNote+')':''}`:'')+(o.pay>0?` · รับเงิน ${baht(o.pay)} เข้า${pname(to)}`:''));return b},
  payment(bid,amt,to,slip){to=acct(to);const e=cur(),b=D.buyers.find(x=>x.id===bid);open_(e);if(!(amt>0))throw new Error('ใส่ยอดเงินก่อน');e.pays.push({id:Store.uid('y'),buyer:bid,amt,date:today(),to,slip:slip||'',by:actor(),void:false});Store.log(`รับเงิน ${baht(amt)} จาก ${b.name} เข้า${pname(to)}`)},
  refund(bid,amt,from,slip){const e=cur(),b=D.buyers.find(x=>x.id===bid);open_(e);needPartner('เฉพาะหุ้นส่วนบันทึกคืนเงินได้');if(!(amt>0))throw new Error('ใส่ยอดเงินก่อน');const o=buyersCalc(e)[bid],over=o?-o.due:0;if(amt>over)throw new Error(`คืนได้ไม่เกิน ${baht(over)}`);
    e.pays.push({id:Store.uid('y'),buyer:bid,amt:-amt,kind:'refund',date:today(),to:from,slip:slip||'',by:D.me,void:false});Store.log(`คืนเงิน ${baht(amt)} ให้ ${b.name} จาก${pname(from)}`)},
  setHold(bid,until){const e=cur(),b=D.buyers.find(x=>x.id===bid);open_(e);e.holds=e.holds||{};e.holds[bid]=until||null;Store.log(until?`เลื่อนกำหนดมัดจำ ${b.name} เป็น ${thStamp(until)}`:`ยกเลิกกำหนดมัดจำ ${b.name}`)},
  voidPay(id){const e=cur(),p=e.pays.find(x=>x.id===id);if(!isPartner())throw new Error('เฉพาะหุ้นส่วนยกเลิกสลิปได้ · กด "ขออนุมัติยกเลิกสลิป"');if(!p||p.void)throw new Error('สลิปนี้ถูกยกเลิกไปแล้ว');p.void=true;Store.reqClose(e,'void',id);Store.log(`ยกเลิกสลิป ${baht(p.amt)} ของ ${D.buyers.find(x=>x.id===p.buyer).name}`)},
  release(n){const e=cur(),x=e.bk[n],b=x&&x.buyer?D.buyers.find(y=>y.id===x.buyer):null;if(!x)throw new Error('โต๊ะนี้ว่างอยู่แล้ว');if(x.buyer&&!isPartner()&&e.pays.some(p=>p.buyer===x.buyer&&!p.void))throw new Error('ลูกค้าจ่ายเงินแล้ว เฉพาะหุ้นส่วนปล่อยโต๊ะได้ · กด "ขออนุมัติปล่อยโต๊ะ"');delete e.bk[n];Store.reqClose(e,'release',n);Store.log(`ปล่อยโต๊ะ ${n}${b?' ของ '+b.name:''} เป็นโต๊ะว่าง`)},
  reqClose(e,type,target){for(const r of e.reqs||[])if(r.status==='open'&&r.type===type&&r.target===target){r.status='ok';r.dec=D.me;r.decT=Date.now()}},
  request(type,target,note){const e=cur();e.reqs=e.reqs||[];const x=type==='void'?e.pays.find(p=>p.id===target):type==='release'?e.bk[target]:null;if(!x||(type==='void'?x.void:!x.buyer))throw new Error('รายการนี้ถูกยกเลิกหรือปล่อยไปแล้ว');if(e.reqs.some(r=>r.status==='open'&&r.type===type&&r.target===target))throw new Error('ส่งคำขอนี้แล้ว รอหุ้นส่วนอนุมัติ');const r={id:Store.uid('q'),type,target,note:note||'',by:D.me,t:Date.now(),status:'open',dec:null,decT:null};e.reqs.push(r);const i=reqInfo(e,r);Store.log('ขออนุมัติ'+i.txt+' ของ '+((D.buyers.find(b=>b.id===i.buyer)||{}).name||'?')+(note?` (${note})`:''))},
  reqDecide(id,ok){const e=cur(),r=(e.reqs||[]).find(x=>x.id===id);if(!isPartner())throw new Error('เฉพาะหุ้นส่วนอนุมัติคำขอได้');if(!r||r.status!=='open')throw new Error('คำขอนี้ตัดสินไปแล้ว');const txt=reqInfo(e,r).txt;if(ok){if(r.type==='void')Store.voidPay(r.target);else Store.release(r.target)}r.status=ok?'ok':'no';r.dec=D.me;r.decT=Date.now();Store.log(`${ok?'อนุมัติ':'ไม่อนุมัติ'}คำขอของ ${pname(r.by)}: ${txt}`)},
  setPrice(n,price,type,note){needPartner();const e=cur(),x=e.bk[n],old=x.price;x.price=price;x.priceType=type;x.priceNote=note||'';Store.log(`แก้ราคาโต๊ะ ${n} ของ ${D.buyers.find(b=>b.id===x.buyer).name}: ${baht(old)} → ${baht(price)}`+(type==='special'&&note?` (${note})`:''))},
  buyerEdit(bid,f,txt){if(f.owner)alive(f.owner);Object.assign(D.buyers.find(b=>b.id===bid),f);Store.log(txt)},
  flag(nums,flag,label,sponsor){const e=cur();open_(e);const ns=[...nums].map(Number).sort((a,b)=>a-b),T=new Set(tablesOf(e).map(t=>t.n));
    if(!ns.length)throw new Error('ยังไม่ได้เลือกโต๊ะ');
    for(const n of ns){if(!T.has(n))throw new Error(`ไม่มีโต๊ะ ${n} ในผังนี้`);const x=e.bk[n];if(x&&(x.flag!==flag||(flag==='sponsor'&&x.sponsor!==sponsor)))throw new Error(`โต๊ะ ${n} ถูกจองแล้ว`)}
    for(const n of ns)e.bk[n]=flag==='sponsor'?{flag,sponsor}:{flag,label};
    Store.log(`ตั้งโต๊ะ ${ns.join(', ')} เป็น${ST[flag]}${flag==='sponsor'?' '+(spn(e,sponsor)||{}).name:label?' ('+label+')':''}`)},
  moneyAdd(k,rec){needPartner();
    if(k==='xfer'){if(!P(rec.who))throw new Error('เลือกคนที่โอนเงินก่อน')}else if(k==='inc')rec={...rec,who:acct(rec.who)};else if(rec.who!=='fund')alive(rec.who);
    const e=cur(),arr=e[k];arr.push({id:Store.uid(k),...rec});
    Store.log(k==='exp'?`เพิ่มรายจ่าย “${rec.title}” ${rec.amt==null?'(ไม่รู้ยอด)':baht(rec.amt)}${rec.status==='paid'?'':' รอจ่าย'}`:k==='inc'?`เพิ่มรายรับ “${rec.title}” ${baht(rec.amt)}`:k==='cap'?`${pname(rec.who)} ลงทุน ${baht(rec.amt)}`:`${pname(rec.who)} โอนเงินขาย ${baht(rec.amt)} เข้ากองกลาง`)},
  moneyEdit(k,id,rec){needPartner();const e=cur(),it=e[k].find(x=>x.id===id);if(!it||it.void)throw new Error('รายการนี้ถูกยกเลิกไปแล้ว');if(moneyLock(e,k,it)&&rec.amt!==it.amt)throw new Error(LOCK_MSG);if(k==='xfer'&&!P({...it,...rec}.who))throw new Error('เลือกคนที่โอนเงินก่อน');const before=it.amt;Object.assign(it,rec);
    if(k==='exp'&&it.stockMove){const m=e.moves.find(x=>x.id===it.stockMove);if(m)m.cost=it.amt||0}
    Store.log(`แก้ไข “${it.title||pname(it.who)}”`+(before!==rec.amt?` ยอด ${before==null?'ไม่รู้ยอด':baht(before)} → ${rec.amt==null?'ไม่รู้ยอด':baht(rec.amt)}`:''))},
  moneyVoid(k,id){const e=cur(),it=e[k].find(x=>x.id===id),v={void:true,voidBy:D.me,voidT:Date.now()};if(!isPartner())throw new Error('เฉพาะหุ้นส่วนยกเลิกรายการเงินได้');if(!it||it.void)throw new Error('รายการนี้ถูกยกเลิกไปแล้ว');if(moneyLock(e,k,it))throw new Error(LOCK_MSG);Object.assign(it,v);for(const m of e.moves)if(m.id===it.stockMove||m.id===it.stockMove2)Object.assign(m,v);Store.log(`ยกเลิกรายการ “${it.title||pname(it.who)}” ${it.amt==null?'':baht(it.amt)}`)},
  eventEdit(f,txt){needPartner();open_(cur());const g={...f};delete g.id;delete g.sponsors;Object.assign(cur(),g);Store.log(txt)},
  eventCreate(o){needPartner();
    const src=o.mode==='copy'?D.events.find(x=>x.id===o.from):o.mode==='tpl'?[...D.templates,...builtinTpls()].find(x=>x.id===o.from):null;
    const e=emptyEv({id:Store.uid('e'),name:o.name,date:o.date,venue:o.venue,ebUntil:o.date?shiftDate(o.date,-14):'',status:'draft',zones:src?JSON.parse(JSON.stringify(src.zones)):zonesDef().map(z=>({...z})),layout:src?relayout(src.layout):{rows:[]}});
    if(src&&!o.cpZones)for(const z of e.zones){z.price=0;z.eb=0}
    if(o.cpShares&&o.mode==='copy'&&src){e.shares=JSON.parse(JSON.stringify(src.shares||{}));for(const id in e.shares)if((P(id)||{}).gone)delete e.shares[id]}
    if(o.mode==='copy'&&src&&o.cpZones)e.ebUntil=src.ebUntil?shiftDate(o.date,-14):e.ebUntil;
    D.events.push(e);
    const take=o.holding===true?D.holding.map((h,i)=>i):Array.isArray(o.holding)?o.holding:[];   /* indexes into D.holding; the rest keep waiting */
    for(const i of take){const h=D.holding[i];if(h)e.moves.push({id:Store.uid('m'),item:h.item,qty:h.qty,type:'carryIn',date:today(),by:D.me,value:Math.round(h.qty*h.unitCost),note:'ยกมาจาก '+(h.fromName||'งานก่อน')})}
    D.holding=D.holding.filter((h,i)=>!take.includes(i));
    D.activeEvent=e.id;Store.log(`สร้างงาน “${e.name}”`+(src?` (คัดลอกผังจาก ${src.name})`:' (ผังเปล่า)'),e.id);return e},
  eventSwitch(id){D.activeEvent=id},
  close(rule,lines){needPartner();const e=cur(),B=buyersCalc(e),sl=settle(e,B,rule).map(r=>({who:r.p.id,net:r.net}));e.status='closed';e.closed={t:Date.now(),by:D.me,rule,settlement:sl};
    Store.log('ปิดงาน “'+e.name+'”'+(lines.length?' · ยังค้าง: '+lines.join(', '):''))},
  reopen(){needPartner();const e=cur();e.status='selling';e.closed=null;Store.log('เปิดงานอีกครั้ง “'+e.name+'”')},
  sponsorAdd(f){needPartner();const e=cur(),s={id:Store.uid('s'),benefits:[],...f};s.owner=keeper(s.owner);
    /* pictures only come in through sponsorPicAdd; a returning sponsor brings its logo along */
    delete s.pics;const old=oldLogo(s.name);if(old)s.pics=[{...old}];e.sponsors.push(s);Store.log(`เพิ่มสปอนเซอร์ “${s.name}” ตกลง ${baht(s.cashAgreed)}`);return s},
  sponsorCash(sid,amt,date,to){to=acct(to);needPartner();const e=cur(),s=spn(e,sid);e.inc.push({id:Store.uid('i'),title:'สปอนเซอร์ '+s.name,amt,date,who:to,kind:'sponsor',sponsor:sid,by:D.me});Store.log(`รับเงินสปอนเซอร์ ${s.name} ${baht(amt)} เข้า${pname(to)}`)},
  sponsorBen(sid,bid){const e=cur(),s=spn(e,sid),b=s.benefits.find(x=>x.id===bid);b.done=!b.done;b.by=D.me;b.t=Date.now();Store.log(`${b.done?'ส่งมอบ':'ยกเลิกส่งมอบ'}สิทธิ์ “${b.text}” ของ ${s.name}`)},
  sponsorBenAdd(sid,text){const e=cur(),s=spn(e,sid);s.benefits.push({id:Store.uid('f'),text,done:false});Store.log(`เพิ่มสิทธิ์ “${text}” ให้ ${s.name}`)},
  sponsorEdit(sid,f,txt){needPartner();const g={...f};delete g.pics;delete g.id;Object.assign(spn(cur(),sid),g);Store.log(txt)},
  /* pictures: the data holds only an id, a kind and a caption. The picture itself is kept outside the data */
  sponsorPicAdd(sid,o){needPartner();const e=cur(),s=spn(e,sid);if(!s)throw new Error('ไม่พบสปอนเซอร์นี้');
    if(!PIC_ID.test(o.id||''))throw new Error('รูปไม่ถูกต้อง');const kind=o.kind==='logo'?'logo':'photo';
    let ps=s.pics||[];if(kind==='logo')ps=ps.filter(x=>x.kind!=='logo');
    else if(ps.filter(x=>x.kind==='photo').length>=PIC_MAX)throw new Error(`รูปโน้ตเต็มแล้ว (${PIC_MAX} รูป)`);
    s.pics=[...ps,{id:o.id,kind,cap:String(o.cap||'').slice(0,200),by:D.me,t:Date.now()}];Store.log(`${kind==='logo'?'ใส่โลโก้':'เพิ่มรูปโน้ต'} ${s.name}`)},
  sponsorPicDel(sid,pid){needPartner();const e=cur(),s=spn(e,sid);if(!s)throw new Error('ไม่พบสปอนเซอร์นี้');
    const x=(s.pics||[]).find(q=>q.id===pid);if(!x)return;s.pics=s.pics.filter(q=>q.id!==pid);Store.log(`ลบ${x.kind==='logo'?'โลโก้':'รูปโน้ต'} ${s.name}`)},
  sponsorDel(sid){needPartner();const e=cur(),s=spn(e,sid);e.sponsors=e.sponsors.filter(x=>x.id!==sid);Store.log(`ลบสปอนเซอร์ “${s.name}”`)},
  receive(o){if(o.src==='buy'&&o.who!=='fund')alive(o.who);const e=cur();let it=D.items.find(i=>i.id===o.item);
    if(!it){it={id:Store.uid('i'),name:o.name,cat:o.cat||'other',unit:o.unit||'ชิ้น'};D.items.push(it)}
    const m={id:Store.uid('m'),item:it.id,qty:o.qty,type:o.src==='buy'?'buy':o.src==='sponsor'?'sponsor':'carryIn',date:today(),by:actor(),note:o.note||''};
    if(o.src==='buy'){m.cost=o.cost;const x={id:Store.uid('e'),title:`ซื้อ ${it.name} ×${o.qty}`,cat:'เครื่องดื่ม/ของกิน',amt:o.cost,date:today(),status:'paid',due:'',who:o.who,stockMove:m.id};e.exp.push(x);m.expId=x.id}
    if(o.src==='sponsor'){m.sponsor=o.sponsor;m.value=o.value||0}
    if(o.src==='carry'){m.value=o.value||0}
    e.moves.push(m);Store.log(`รับของเข้า ${it.name} ${o.qty} ${it.unit} (${o.src==='buy'?'ซื้อมา '+baht(o.cost):o.src==='sponsor'?'สปอนเซอร์ให้':'ยกมาจากงานก่อน'})`);return it},
  itemNote(iid,t){const e=cur();e.notes[iid]=t;Store.log(`แก้โน้ตสต็อก ${(D.items.find(i=>i.id===iid)||{}).name}`)},
  count(rows,note){const e=cur(),SO=stockOf(e),carried=[];
    for(const r of SO){const c=rows[r.item];if(!c)continue;const left=Math.max(0,Math.min(r.inQ,+c.left||0)),used=r.inQ-left,it=D.items.find(i=>i.id===r.item);
      const mv=(type,qty,x={})=>e.moves.push({id:Store.uid('m'),item:r.item,qty,type,date:today(),by:D.me,cnt:1,...x});
      if(used>0)mv('use',used);
      if(left>0){const dsp=c.disp||'waste',val=Math.round(left*r.unit);
        if(dsp==='carry'){mv('carryOut',left);D.holding.push({item:r.item,qty:left,fromEvent:e.id,fromName:e.name,unitCost:r.unit});carried.push(r.item)}
        else if(dsp==='resell'){mv('sold',left);const x={id:Store.uid('i'),title:`ขายของต่อให้ ${c.who||'-'}: ${it.name} ×${left}`,amt:+c.amt||0,date:today(),who:acct(c.to||'fund'),kind:'stocksale'};e.inc.push(x);e.moves[e.moves.length-1].incId=x.id}
        else if(dsp==='return'){mv('return',left);const x={id:Store.uid('i'),title:`คืนของ ${it.name} ×${left}`,amt:+c.amt||0,date:today(),who:acct(c.to||'fund'),kind:'return'};e.inc.push(x);e.moves[e.moves.length-1].incId=x.id}
        else mv('writeoff',left)}}
    e.count={t:Date.now(),by:D.me,rows:JSON.parse(JSON.stringify(rows)),note:note||'',carried};e.stockClosed={t:Date.now(),by:D.me};
    Store.log('ยืนยันนับสต็อกปิดงานและเคลียร์สต็อก')},
  countReopen(){needPartner('เฉพาะหุ้นส่วนแก้การนับได้');const e=cur(),c=e.count;if(!c)return false;
    const carried=c.carried||[];for(const it of carried){const i=D.holding.findIndex(h=>h.item===it&&h.fromEvent===e.id);if(i<0)return false}
    for(const it of carried){D.holding.splice(D.holding.findIndex(h=>h.item===it&&h.fromEvent===e.id),1)}
    const v={void:true,voidBy:D.me,voidT:Date.now()},cm=e.moves.filter(m=>m.cnt&&!m.void),ids=cm.map(m=>m.incId).filter(Boolean);for(const x of[...cm,...e.inc.filter(i=>ids.includes(i.id))])Object.assign(x,v);e.stockClosed=null;Store.log('เปิดแก้การนับสต็อก');return true},
  person(id,f,txt){needPartner();const p=alive(id),g={};for(const k of['name','color','sells','partner'])if(k in f)g[k]=f[k];
    if('partner'in g&&!g.partner&&p.partner)keepPartner(p);
    if('sells'in g||'partner'in g)delete p.role;   /* the access chips replace a custom title */
    Object.assign(p,g);Store.log(txt)},
  personAdd(name){needPartner();const p={id:Store.uid('p'),name,color:PAL[(D.people.length+2)%PAL.length],sells:true,partner:false};D.people.push(p);Store.log('เพิ่มคนในทีม '+name);return p},
  /* a removed person stays in D.people (history keeps the name); whatever they looked after moves to heir */
  personRemove(id,heir){needPartner();const p=alive(id);
    if(p.partner&&partners().length<2)throw new Error('ต้องมีหุ้นส่วนอย่างน้อย 1 คน');
    if(id===D.me)throw new Error('ลบตัวเองไม่ได้ ให้หุ้นส่วนคนอื่นทำให้');
    const own=ownedBy(id);let to=null;
    if(own.buyers.length||own.sponsors.length){to=P(heir);if(!to||to.gone||!to.sells||to.id===id)throw new Error('เลือกคนรับช่วงดูแลแทนก่อน (ต้องเป็นคนที่ขายได้)');
      for(const x of[...own.buyers,...own.sponsors])x.owner=to.id}
    Object.assign(p,{gone:true,partner:false,sells:false});delete p.role;
    Store.log(`นำ ${p.name} ออกจากทีม`+(to?` · ${to.name} รับช่วงดูแลแทน`:''))},
  roleAdd(name,access){needPartner();const n=roleNameOk(name);if(!ACCESS[access])throw new Error('เลือกสิทธิ์ของตำแหน่งก่อน');D.roles=D.roles||[];const r={id:Store.uid('r'),name:n,access};D.roles.push(r);Store.log(`สร้างตำแหน่ง “${n}” (${ACCESS[access]})`);return r},
  roleRename(id,name){needPartner();const r=roleById(id),n=roleNameOk(name,id),old=r.name;r.name=n;Store.log(`เปลี่ยนชื่อตำแหน่ง ${old} → ${n}`)},
  roleDel(id){needPartner();const r=roleById(id);D.roles=D.roles.filter(x=>x.id!==id);for(const p of D.people)if(p.role===id)delete p.role;Store.log(`ลบตำแหน่ง “${r.name}”`)},
  /* give a person a custom role: their access becomes the role's (partner access leaves "sells" as it is); '' takes the title away */
  roleSet(pid,rid){needPartner();const p=alive(pid);
    if(!rid){delete p.role;Store.log(`เอาตำแหน่งของ ${p.name} ออก`);return}
    const r=roleById(rid);if(r.access!=='partner'&&p.partner)keepPartner(p);
    if(r.access==='partner')p.partner=true;else{p.partner=false;p.sells=r.access==='sell'}
    p.role=r.id;Store.log(`ตั้งตำแหน่งของ ${p.name} เป็น “${r.name}” (${ACCESS[r.access]})`)},
  /* layout writes: the screen edits a copy, then sends the whole new layout (only partners edit it) */
  layout(txt,fn){const l=JSON.parse(JSON.stringify(cur().layout));fn(l);return Store.layoutSet(txt,l)},
  layoutSet(txt,l){needPartner();const e=cur();open_(e);const ns=new Set();
    for(const r of l.rows)for(const k of SK){const s=r.slots[k];if(s&&s.type==='block')for(const c of s.cells)if(c)ns.add(+c.n)}
    for(const n of Object.keys(e.bk))if(!ns.has(+n))throw new Error(`โต๊ะ ${n} มีคนจองอยู่ ต้องปล่อยก่อน`);
    const was=new Set();for(const r of e.layout.rows)for(const k of SK){const s=r.slots[k];if(s&&s.type==='block'&&s.off)was.add(s.id)}
    for(const r of l.rows)for(const k of SK){const s=r.slots[k];if(s&&s.type==='block'&&s.off)for(const c of s.cells)if(c&&heldTbl(e,c.n))throw new Error(was.has(s.id)?`โต๊ะ ${c.n} อยู่ในบล็อกที่ซ่อน “${s.name}” เปิดบล็อกก่อน`:`โต๊ะ ${c.n} มีคนจองอยู่ ต้องปล่อยก่อน`)}
    e.layout=l;Store.log(txt)},
  planImport(file){needPartner();const e=cur();open_(e);const p=planBuild(file,x=>Store.uid(x)),have=new Set(Object.keys(p.layout.geo.pos).map(Number));
    for(const n of Object.keys(e.bk))if(heldTbl(e,n)){if(!have.has(+n))throw new Error(`โต๊ะ ${n} มีคนจองอยู่ แต่ไม่มีในผังใหม่`);if(Object.prototype.hasOwnProperty.call(p.blocked,n))throw new Error(`โต๊ะ ${n} มีคนจองอยู่ แต่ผังใหม่ตัดออก`)}
    for(const n of Object.keys(e.bk))if(!heldTbl(e,n))delete e.bk[n];   /* the file is the source of truth for blocked tables */
    for(const[n,label]of Object.entries(p.blocked))e.bk[n]={flag:'blocked',label};
    e.layout=p.layout;e.zones=p.zones;e.venue=p.name;Store.log(`นำเข้าผัง “${p.name}” ${have.size} โต๊ะ`)},
  zoneAdd(){needPartner();const e=cur();e.zones.push({id:Store.uid('z'),name:'โซนใหม่',color:PAL[e.zones.length%PAL.length],price:0,eb:0});Store.log('เพิ่มโซนใหม่')},
  zoneEdit(zid,f,v){needPartner();const z=cur().zones.find(x=>x.id===zid);if(!z)return;const old=z[f];z[f]=v;
    Store.log(f==='color'?`แก้สีโซน ${z.name}`:`แก้โซน ${f==='name'?old:z.name}: ${f==='name'?'ชื่อ':f==='price'?'ราคาเต็ม':'Early Bird'} ${old} → ${v}`)},
  shareSet(pid,v){needPartner();const e=cur(),old=e.shares[pid]||0;e.shares[pid]=v;Store.log(`แก้ทุนที่ตกลง ${pname(pid)}: ${baht(old)} → ${baht(v)}`)},
  templateRename(id,name){needPartner();const t=D.templates.find(x=>x.id===id);if(!t)return;const old=t.name;t.name=name;Store.log(`เปลี่ยนชื่อแม่แบบ ${old} → ${name}`)},
  templateDel(id){needPartner();const t=D.templates.find(x=>x.id===id);if(!t)return;D.templates=D.templates.filter(x=>x!==t);Store.log('ลบแม่แบบ “'+t.name+'”')},
  template(name){needPartner();const e=cur();D.templates.push({id:Store.uid('t'),name,layout:relayout(e.layout),zones:JSON.parse(JSON.stringify(e.zones))});Store.log('บันทึกแม่แบบสถานที่ “'+name+'”')},
  reset(){D=seed();Store.save(D)}
};
const shiftDate=(d,n)=>{const t=new Date(d+'T00:00:00');t.setDate(t.getDate()+n);return ymd(t)};
function relayout(l){const c=JSON.parse(JSON.stringify(l));for(const r of c.rows)for(const k of SK){const s=r.slots[k];if(s&&s.type==='block')s.id=Store.uid('k')}return c}

/* ================= derived ================= */
const cur=()=>D.events.find(e=>e.id===D.activeEvent)||D.events[0];
const P=id=>D.people.find(p=>p.id===id);
const pname=id=>id==='fund'?'กองกลาง':(P(id)||{}).name||'?';
/* ---------- team: partner = everything, sells = sell, neither = view only; gone = removed (name kept for history) ---------- */
const team=()=>D.people.filter(p=>!p.gone);
const sellers=()=>team().filter(p=>p.sells);
const partners=()=>team().filter(p=>p.partner);
const isPartner=()=>{const p=P(D.me);return!!p&&!p.gone&&!!p.partner};
const canWrite=id=>{const p=P(id||D.me);return!!p&&!p.gone&&(!!p.partner||!!p.sells)};
const VIEW_MSG='บัญชีนี้ดูได้อย่างเดียว แก้ไขข้อมูลไม่ได้';
const ACCESS={partner:'ทุกอย่างแบบหุ้นส่วน',sell:'ขายได้',view:'ดูอย่างเดียว'};
const roleName=p=>{const r=p.role&&(D.roles||[]).find(x=>x.id===p.role);return r?r.name:p.partner&&p.sells?'หุ้นส่วน + ทีมขาย':p.partner?'หุ้นส่วน':p.sells?'ทีมขาย':'ดูอย่างเดียว'};
function alive(id){const p=P(id);if(!p||p.gone)throw new Error('คนนี้ถูกนำออกจากทีมแล้ว');return p}
/* who looks after a new buyer or sponsor: never a removed person (another phone may not have heard yet) */
const keeper=id=>(P(id)||{}).gone?((P(D.me)||{}).sells?D.me:(sellers()[0]||{}).id||D.me):id;
/* new money never goes into a removed person's account (stale sheet or offline phone): it goes to the fund */
const acct=id=>(P(id)||{}).gone?'fund':id;
function keepPartner(p){if(partners().length<2)throw new Error('ต้องมีหุ้นส่วนอย่างน้อย 1 คน');if(p.id===D.me)throw new Error('ถอนสิทธิ์หุ้นส่วนของตัวเองไม่ได้ ให้หุ้นส่วนคนอื่นทำให้')}
function roleById(id){const r=(D.roles||[]).find(x=>x.id===id);if(!r)throw new Error('ไม่พบตำแหน่งนี้ อาจถูกลบไปแล้ว');return r}
function roleNameOk(name,id){const n=String(name||'').trim().slice(0,24);if(!n)throw new Error('ใส่ชื่อตำแหน่งก่อน');if((D.roles||[]).some(r=>r.id!==id&&r.name===n))throw new Error('มีตำแหน่งชื่อนี้แล้ว');return n}
/* buyers (shared by every event) and sponsors (any event) this person looks after */
const ownedBy=id=>({buyers:D.buyers.filter(b=>b.owner===id),sponsors:D.events.flatMap(e=>e.sponsors.filter(s=>s.owner===id))});
/* events where customer money still sits in this person's own account */
const heldBy=id=>D.events.map(e=>({e,amt:(money(e,buyersCalc(e)).people.find(r=>r.p.id===id)||{}).held||0})).filter(x=>x.amt>0);
const LOCK_MSG='ล็อกแล้ว เพราะนับสต็อกปิดงานแล้ว · กด "แก้การนับ" ก่อน';
const moneyLock=(e,k,it)=>!!e.stockClosed&&((k==='exp'&&!!it.stockMove)||(k==='inc'&&e.moves.some(m=>m.cnt&&!m.void&&m.incId===it.id)));
const openReqs=e=>(e.reqs||[]).filter(r=>r.status==='open');
const reqInfo=(e,r)=>{if(r.type==='void'){const p=e.pays.find(x=>x.id===r.target)||{};return{buyer:p.buyer,amt:p.amt,txt:'ยกเลิกสลิป '+baht(p.amt)}}const x=e.bk[r.target]||{};return{buyer:x.buyer,amt:x.price,txt:'ปล่อยโต๊ะ '+r.target}};
const evStatus=e=>e.status==='closed'?'closed':dayDiff(e.date)<0?'ended':e.status==='draft'?'draft':'selling';
const RO=()=>evStatus(cur())==='closed';
const ZN={draft:'เตรียมงาน',selling:'เปิดขาย',ended:'จบงานแล้ว',closed:'ปิดงานแล้ว'};
function cd(e){const s=evStatus(e);if(s==='closed')return'ปิดงานแล้ว';const d=dayDiff(e.date);return d>1?`อีก ${d} วัน`:d===1?'พรุ่งนี้':d===0?'วันนี้':'จบงานแล้ว · รอปิดงาน'}
const zone=(e,id)=>e.zones.find(z=>z.id===id)||{id,name:'?',color:'#999',price:0,eb:0};
const spn=(e,id)=>e.sponsors.find(s=>s.id===id);
const PIC_ID=/^[A-Za-z0-9_]{1,40}$/,PIC_MAX=30;
/* every picture still shown somewhere */
const picIds=d=>new Set(d.events.flatMap(e=>(e.sponsors||[]).flatMap(s=>s&&Array.isArray(s.pics)?s.pics.map(p=>p&&p.id):[])));
/* the newest logo saved for a sponsor of the same name, in any event */
const oldLogo=name=>{const n=String(name||'').trim().toLowerCase();return D.events.flatMap(e=>e.sponsors).filter(s=>String(s.name).trim().toLowerCase()===n).flatMap(s=>s.pics||[]).filter(p=>p.kind==='logo').sort((a,b)=>b.t-a.t)[0]};
/* a block with off:true is hidden from the map and from every count/list; its numbers stay reserved (tablesOf(e,true) includes it) */
function tablesOf(e,all){const out=[];e.layout.rows.forEach((row,ri)=>{for(const sk of SK){const s=row.slots[sk];if(s&&s.type==='block'&&(all||!s.off))s.cells.forEach((c,i)=>{if(c)out.push({n:c.n,z:c.z,bid:s.id,ri,sk,r:Math.floor(i/s.cols),c:i%s.cols})})}});return out}
function areasOf(e){const out=[];e.layout.rows.forEach((row,ri)=>{for(const sk of SK){const s=row.slots[sk];if(!s||s.type!=='block'||s.off)continue;
  const parts=Math.max(1,Math.ceil(s.cols/6));let c0=0;
  for(let p=0;p<parts;p++){const size=Math.floor(s.cols/parts)+(p<s.cols%parts?1:0);
    out.push({id:s.id+':'+p,bid:s.id,ri,sk,p,parts,name:parts===1?s.name:s.name+' '+(parts===2?['ซ้าย','ขวา']:['ซ้าย','กลาง','ขวา'])[p],c0,c1:c0+size,block:s});c0+=size}}});return out}
function areaCells(a){const out=[];const s=a.block;for(let r=0;r<s.rows;r++)for(let c=a.c0;c<a.c1;c++)out.push({r,c:c-a.c0,cell:s.cells[r*s.cols+c]});return out}
function buyersCalc(e){
  const B={},get=id=>{if(!B[id]){const b=D.buyers.find(x=>x.id===id);if(!b)return null;B[id]={b,seats:[],agreed:0,paid:0}}return B[id]};
  for(const[n,x]of Object.entries(e.bk))if(x.buyer){const o=get(x.buyer);if(o){o.seats.push(+n);o.agreed+=+x.price||0}}
  for(const p of e.pays)if(!p.void){const o=get(p.buyer);if(o)o.paid+=p.amt}
  for(const o of Object.values(B)){o.seats.sort((a,b)=>a-b);o.due=o.agreed-o.paid;o.st=!o.seats.length?(o.paid>0?'refund':'none'):o.paid>=o.agreed?'paid':o.paid>0?'deposit':'reserved'}
  return B}
function stateOf(e,n,B){const x=e.bk[n];if(!x)return'free';if(x.flag)return x.flag;const o=B[x.buyer];return o?o.st:'free'}
function money(e,B,rule){
  rule=rule||'share';
  const live=e.pays.filter(p=>!p.void),sales=sum(live,p=>p.amt),other=sum(nv(e.inc),i=>i.amt);
  const paidE=nv(e.exp).filter(x=>x.status==='paid'),pend=nv(e.exp).filter(x=>x.status!=='paid');
  const expPaid=sum(paidE,x=>x.amt),pendKnown=sum(pend,x=>x.amt),pendUnknown=pend.filter(x=>x.amt==null).length;
  const recv=sum(Object.values(B),o=>Math.max(o.due,0)),refund=sum(Object.values(B),o=>Math.max(-o.due,0));
  const profit=sales+other-expPaid,proj=profit+recv-refund-pendKnown;
  const inTo=id=>sum(live.filter(p=>p.to===id),p=>p.amt)+sum(nv(e.inc).filter(i=>i.who===id),i=>i.amt);
  const expBy=id=>sum(paidE.filter(x=>x.who===id),x=>x.amt);
  const fund=sum(nv(e.cap),c=>c.amt)+inTo('fund')-expBy('fund')+sum(nv(e.xfer),x=>x.amt);
  const people=D.people.map(p=>{const held=inTo(p.id)-sum(nv(e.xfer).filter(x=>x.who===p.id),x=>x.amt),out=expBy(p.id),cap=sum(nv(e.cap).filter(c=>c.who===p.id),c=>c.amt),share=e.shares[p.id]||0;return{p,share,held,out,cap,contrib:cap+out}});
  const split=profit-pendKnown,basis=r=>rule==='share'?r.share:r.contrib,tb=sum(people.filter(r=>r.share>0),basis);
  for(const r of people){r.cut=r.share>0&&tb?split*basis(r)/tb:0;r.net=r.contrib+r.cut-r.held}
  return{sales,other,expPaid,pend,pendKnown,pendUnknown,recv,refund,profit,proj,fund,people,split,fundAfter:fund-pendKnown}}
function settle(e,B,rule){return money(e,B,rule).people.filter(r=>r.share>0||r.held||r.out)}
function stockOf(e){const rows={};
  for(const m of nv(e.moves)){const r=rows[m.item]||(rows[m.item]={item:m.item,inQ:0,buyQ:0,sponQ:0,carryQ:0,cost:0,sponVal:0,carryVal:0,out:0,used:0});
    if(m.type==='buy'){r.inQ+=m.qty;r.buyQ+=m.qty;r.cost+=+m.cost||0}else if(m.type==='sponsor'){r.inQ+=m.qty;r.sponQ+=m.qty;r.sponVal+=+m.value||0}else if(m.type==='carryIn'){r.inQ+=m.qty;r.carryQ+=m.qty;r.carryVal+=+m.value||0}
    else{r.out+=m.qty;if(m.type==='use')r.used+=m.qty}}
  return Object.values(rows).map(r=>({...r,unit:r.inQ?r.cost/r.inQ:0,onHand:r.inQ-r.out,onCost:(r.inQ-r.out)*(r.inQ?r.cost/r.inQ:0)}))}
const sponCash=(e,sid)=>sum(nv(e.inc).filter(i=>i.sponsor===sid),i=>i.amt);
function sponStat(e,s){const cash=sponCash(e,s.id),goods=e.moves.filter(m=>m.sponsor===s.id).length,tbl=Object.entries(e.bk).filter(([n,x])=>x.sponsor===s.id).length,done=s.benefits.filter(b=>b.done).length;
  const st=cash>=s.cashAgreed&&s.cashAgreed>0&&done===s.benefits.length&&s.benefits.length?'full':(cash>0||goods||tbl)?'agreed':'talk';return{cash,goods,tbl,done,st}}
const SPN={full:'รับครบแล้ว',agreed:'ตกลงแล้ว',talk:'คุยอยู่'};
/* the venue plan can stand for the block map only while the tables on show are exactly the ones on it */
function planOf(e,T){const p=e.layout.geo||PLANS[e.layout.plan];if(!p)return null;T=T||tablesOf(e);const ns=new Set(T.map(t=>t.n));
  return T.length===ns.size&&ns.size===Object.keys(p.pos).length&&[...ns].every(n=>n in p.pos)?p:null}
function dupNums(e){const seen=new Set(),dup=new Set();for(const t of tablesOf(e,true)){if(seen.has(t.n))dup.add(t.n);seen.add(t.n)}return[...dup]}
function counts(e,B){const ts=tablesOf(e),c={total:ts.length,paid:0,deposit:0,reserved:0,sponsor:0,guest:0,blocked:0,free:0};for(const t of ts)c[stateOf(e,t.n,B)]++;
  c.sellable=c.total-c.sponsor-c.guest-c.blocked;c.sold=c.paid+c.deposit+c.reserved;return c}
/* a real booking, sponsor or guest table (a blocked/ตัดออก flag does not count) */
const heldTbl=(e,n)=>{const x=e.bk[n];return!!x&&x.flag!=='blocked'};
function tableInfo(e,n){return tablesOf(e).find(t=>t.n===+n)}
const priceFor=(e,z,type)=>type==='full'?z.price:z.eb;
const defPT=e=>!e.ebUntil||today()<=e.ebUntil?'eb':'full';

/* the readable table list: same columns as the sheet the team used before (Google Sheet copy + backend mirror tab) */
function sheetRows(e){const B=buyersCalc(e),seen=new Set(),rows=[['Seat Number','Zone','Price (THB)','ชื่อตัวแทน/ชื่อในไลน์/เฟส','Payment Received (Yes/No)','Early Bird (actual price)','ชื่อ','เบอร์','ผู้ดูแล','มัดจำแล้ว','เงินเข้าบัญชี','หมายเหตุราคา']];
  for(const t of tablesOf(e).sort((a,b)=>a.n-b.n)){const z=zone(e,t.z),x=e.bk[t.n];
    if(!x)rows.push([t.n,z.name,z.price,'','No','','','','','','','']);
    else if(x.flag)rows.push([t.n,z.name,z.price,x.flag==='sponsor'?(spn(e,x.sponsor)||{}).name||'สปอนเซอร์':x.label||ST[x.flag],'No','','','','','','','']);
    else{const o=B[x.buyer],accts=[...new Set(e.pays.filter(p=>p.buyer===x.buyer&&!p.void&&p.amt>0).map(p=>pname(p.to)))].join(', ');
      rows.push([t.n,z.name,z.price,o.b.name,o.st==='paid'?'Yes':'No',x.price,o.b.realName||'',o.b.phone||'',pname(o.b.owner),seen.has(x.buyer)?'':o.paid,accts,x.priceType==='special'?x.priceNote||'ราคาพิเศษ':'']);seen.add(x.buyer)}}
  return rows}

/* ---------- rules shared by phone and server ---------- */
const actor=()=>Store.asFor||D.me;                       /* who a record counts for (emergency entry on someone's behalf) */
function needPartner(msg){if(!isPartner())throw new Error(msg||'เฉพาะหุ้นส่วนทำรายการนี้ได้')}
function open_(e){if(e&&e.status==='closed')throw new Error('งานนี้ปิดแล้ว ดูได้อย่างเดียว')}
const paidOf=(e,bid)=>sum(e.pays.filter(p=>p.buyer===bid&&!p.void),p=>p.amt);
const HOLD_OPTS=[[24,'24 ชม.'],[48,'48 ชม.'],[72,'72 ชม.'],[168,'7 วัน'],[0,'ไม่กำหนด']];
const holdHrsOf=e=>e.holdHrs==null?48:+e.holdHrs;
const holdFrom=(e,t)=>holdHrsOf(e)?t+holdHrsOf(e)*36e5:null;
const thStamp=t=>new Date(t).toLocaleString('th-TH',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
/* deposit deadline: only while the buyer has tables and has paid nothing */
function holdInfo(e,bid,B){const o=(B||buyersCalc(e))[bid],until=(e.holds||{})[bid];
  if(!o||!o.seats.length||o.paid>0||!until)return null;const left=until-Date.now();
  return{until,late:left<0,hrs:Math.max(1,left<0?Math.floor(-left/36e5):Math.ceil(left/36e5))}}
const lateTxt=h=>h.late?`เลยกำหนดมัดจำมาแล้ว ${h.hrs>=48?Math.floor(h.hrs/24)+' วัน':h.hrs+' ชม.'}`:`ต้องจ่ายมัดจำภายใน ${thStamp(h.until)}`;

/* every write action the server may replay; anything else is screen-only */
const WRITE=['book','payment','refund','setHold','voidPay','release','request','reqDecide','setPrice','buyerEdit','flag',
  'moneyAdd','moneyEdit','moneyVoid','eventEdit','eventCreate','close','reopen',
  'sponsorAdd','sponsorCash','sponsorBen','sponsorBenAdd','sponsorEdit','sponsorDel','sponsorPicAdd','sponsorPicDel',
  'receive','itemNote','count','countReopen','person','personAdd','personRemove','roleAdd','roleRename','roleDel','roleSet',
  'layoutSet','planImport','zoneAdd','zoneEdit','shareSet','template','templateRename','templateDel'];
/* view only (and removed people) write nothing: checked here once, for the phone and for the server replay alike,
   including the person an emergency entry is recorded for */
function mayWrite(){if(!canWrite())throw new Error(VIEW_MSG);if(Store.asFor&&!canWrite(Store.asFor))throw new Error(`บันทึกแทน ${pname(Store.asFor)} ไม่ได้ เพราะดูได้อย่างเดียวหรือออกจากทีมแล้ว`)}
for(const k of WRITE){const f=Store[k];Store[k]=function(...a){mayWrite();return f.apply(Store,a)}}
/* run an action again with the ids the phone made (server side, and the phone after new data arrives) */
function replay(action,args,ids,forWho){if(!WRITE.includes(action))throw new Error('unknown action '+action);
  Store._play=(ids||[]).slice();Store.asFor=forWho||null;
  try{return Store[action](...(args||[]))}finally{Store._play=null;Store.asFor=null}}
/* starting data for a real (non-demo) sheet */
function blankData(ownerName){const e=emptyEv({id:'e1',name:'งานแรก',date:addDays(30),venue:'',ebUntil:addDays(16),status:'draft',zones:zonesDef(),layout:{rows:[]},shares:{}});
  return{v:3,me:'p1',activeEvent:'e1',seq:1,people:[{id:'p1',name:ownerName||'หุ้นส่วน',color:'#7A5FC9',sells:true,partner:true}],
    buyers:[],items:[],templates:[],holding:[],events:[e],log:[{t:Date.now(),who:'p1',event:'e1',txt:'เริ่มใช้ระบบ'}]}}
