(()=>{
'use strict';
const templates=[];
const flat=s=>s.replace(/\s/g,'').replace(/−/g,'-').replace(/\*/g,'·').replace(/\^\{?([23])\}?/g,(m,n)=>n==='2'?'²':'³');
const alphabet=[...new Set(window.MATH_EGE_DATA.flatMap(t=>t.formulas.flatMap(f=>[...flat(f.plain)])))];
// Compare normalized silhouettes in both directions.
function shape(points){
 const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);
 const x=Math.min(...xs),y=Math.min(...ys),w=Math.max(...xs)-x,h=Math.max(...ys)-y;
 const scale=15/Math.max(1,w,h);
 const cells=new Set(points.map(([a,b])=>Math.round((a-x-w/2)*scale+8)*20+Math.round((b-y-h/2)*scale+8)));
 return [...cells].map(i=>[Math.floor(i/20),i%20]);
}
function distance(a,b){
 let sum=0;
 for(const [x,y] of a){
  let best=256;
  for(const [u,v] of b){best=Math.min(best,(x-u)**2+(y-v)**2);if(!best)break}
  sum+=best;
 }
 return sum/a.length;
}
function prepare(){
 if(templates.length)return;
 const c=document.createElement('canvas');c.width=c.height=64;
 const ctx=c.getContext('2d',{willReadFrequently:true});
 for(const font of ['Arial','italic Georgia','Georgia']){
  ctx.font='44px '+font;
  for(const ch of alphabet){
   ctx.clearRect(0,0,64,64);ctx.fillText(ch,6,47);
   const data=ctx.getImageData(0,0,64,64).data,pts=[];
   for(let i=0;i<4096;i++)if(data[i*4+3]>100)pts.push([i%64,i>>6]);
   if(pts.length)templates.push([ch,shape(pts)]);
  }
 }
 for(const [ch,path] of Object.entries({a:'82713113266888718189',b:'10191835638487793819',c:'82201317396988',S:'8120132546687929',2:'022060828435091989',3:'0120608244866929','√':'03261980',1:'135059',L:'101989'})){
  const pts=[];
  for(let i=2;i<path.length;i+=2)for(let k=0;k<=20;k++)pts.push([0,1].map(j=>Number(path[i+j-2])+(path[i+j]-path[i+j-2])*k/20));
  templates.push([ch,shape(pts)]);
 }
}
function recognize(strokes,f){
 prepare();
 const groups=[];
 for(const s of strokes.slice().sort((a,b)=>a.left-b.left)){
  let g=groups.at(-1);
  if(!g||s.left>g.right+1){g={left:s.left,right:s.right,pts:[]};groups.push(g)}
  g.right=Math.max(g.right,s.right);g.pts.push(...s.pts);
 }
 const top=Math.min(...groups.flatMap(g=>g.pts.map(p=>p[1]))),bottom=Math.max(...groups.flatMap(g=>g.pts.map(p=>p[1])));
 return groups.map(g=>{
  const ys=g.pts.map(p=>p[1]),w=g.right-g.left,h=Math.max(...ys)-Math.min(...ys);
  if(Math.max(w,h)<5)return '·';
  if(w>4*h)return '-';
  if(h>5*w)return '1';
  const high=Math.max(...ys)<top+(bottom-top)*.62;
  const sample=shape(g.pts);
  let score=Infinity,best='?';
  for(const [ch,ref] of templates){
   if('²³¹'.includes(ch))continue;
   const candidate=high?({'2':'²','3':'³','1':'¹'}[ch]||ch):ch;
   const d=distance(sample,ref)+distance(ref,sample)+(flat(f.plain).includes(candidate)?0:1.1);
   if(d<score){score=d;best=candidate}
  }
  return score>13?'?':best;
 }).join('');
}
function openPad(f,dog){
 const box=document.createElement('dialog');box.className='ink';box.setAttribute('aria-labelledby','ink-title');
 box.innerHTML='<header><strong id="ink-title"></strong><button aria-label="Закрыть">✕</button></header><p>Пиши слева направо, оставляя промежутки между знаками. Степени пиши выше строки, дроби через /.</p><canvas aria-label="Поле для письма"></canvas><footer><button class="primary">Распознать</button><button>Отменить штрих</button><button>Очистить</button></footer><p><label for="ink-text">Проверь запись и поправь символы перед проверкой</label></p><input id="ink-text" autocomplete="off" spellcheck="false" placeholder="Можно ввести с клавиатуры"><nav aria-label="Символы"></nav><footer><button class="primary">Проверить</button><output aria-live="polite"></output></footer>';
 const get=s=>box.querySelector(s),field=get('input'),out=get('output'),canvas=get('canvas'),ctx=canvas.getContext('2d');
 get('strong').textContent=f.name;
 document.body.append(box);box.showModal();
 const strokes=[];let active=null,dirty=false;
 const [close,read,undo,clear,check]=box.querySelectorAll('button');
 close.onclick=()=>box.close();
 const width=canvas.clientWidth,height=canvas.clientHeight;
 canvas.width=width*2;canvas.height=height*2;ctx.scale(2,2);
 ctx.lineWidth=3;ctx.strokeStyle='#123761';ctx.lineCap='round';ctx.lineJoin='round';
 function draw(s){
  ctx.beginPath();ctx.moveTo(...s.pts[0]);for(const p of s.pts)ctx.lineTo(...p);ctx.stroke();
 }
 function redraw(){ctx.clearRect(0,0,width,height);strokes.forEach(draw)}
 function reset(){out.textContent='';out.className=''}
 function point(e){
  const r=canvas.getBoundingClientRect();
  const x=(e.clientX-r.left)*width/r.width,y=(e.clientY-r.top)*height/r.height;
  const pts=active.pts,[a,b]=pts.at(-1)||[x,y],n=Math.max(1,Math.ceil(Math.hypot(x-a,y-b)/2));
  for(let i=1;i<=n;i++)pts.push([a+(x-a)*i/n,b+(y-b)*i/n]);
  active.left=Math.min(active.left,x);active.right=Math.max(active.right,x);
  ctx.beginPath();ctx.moveTo(a,b);ctx.lineTo(x,y);ctx.stroke();
 }
 canvas.onpointerdown=e=>{
  if(active||e.button!==0)return;
  dirty=true;reset();canvas.setPointerCapture(e.pointerId);
  active={id:e.pointerId,pts:[],left:Infinity,right:-Infinity};strokes.push(active);point(e);
 };
 canvas.onpointermove=e=>{if(active?.id===e.pointerId)point(e)};
 canvas.onlostpointercapture=e=>{if(active?.id===e.pointerId)active=null};
 undo.onclick=()=>{strokes.pop();redraw();reset();field.value=''};
 clear.onclick=()=>{strokes.length=0;redraw();field.value='';reset()};
 read.onclick=()=>{
  reset();if(!strokes.length){out.textContent='Сначала напиши формулу.';return}
  field.value=recognize(strokes,f);dirty=false;
 };
 field.oninput=()=>{dirty=false;reset()};
 for(const ch of new Set([...'+−=·/()²³√πθαφ₁₂≤≥±',...f.plain.replace(/[\sA-Za-z0-9]/g,'')])){
  const b=document.createElement('button');b.textContent=ch;
  b.onclick=()=>{field.setRangeText(ch,field.selectionStart,field.selectionEnd,'end');reset();field.focus()};
  get('nav').append(b);
 }
 check.onclick=()=>{
  reset();if(dirty&&strokes.length){out.textContent='Нажми «Распознать» после изменения рисунка.';return}if(!flat(field.value)){out.textContent='Распознай запись или введи формулу.';return}
  const ok=flat(field.value)===flat(f.plain);
  out.className=ok?'good':'';out.textContent=ok?'Верно! Формула совпадает.':'Пока не совпадает. Проверь знаки и порядок записи.';
  dog?.react(ok?'clap':'support',{force:true});
 };
 field.onkeydown=e=>{if(e.key==='Enter')check.click()};
 box.onclose=()=>box.remove();
}
window.inkButton=(f,dog)=>{
 const button=document.createElement('button');button.type='button';button.className='ink-open';
 button.textContent='✎ Написать формулу';button.onclick=()=>openPad(f,dog);return button;
};
})();
