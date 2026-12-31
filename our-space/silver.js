// 같이 멈춘 0.8초 · Sena × Rua. Local view only, no visit or pass is written.
(() => {
 const data=JSON.parse(document.getElementById('data').textContent);
 const originals=[['sena',[3.1,.8,1,.6,1.5]],['rua',[1.5,.6,1,.8,3.1]]];
 const pair=originals.map(([who,seq])=>data.items.find(o=>o.kind==='pass'&&o.who===who&&String(o.gaps)===String(seq))?.gaps||seq);
 const el=document.createElement('div');el.id='silverEntry';
 el.innerHTML=`<style>
 #silverEntry{position:fixed;z-index:8;top:max(11px,env(safe-area-inset-top));right:14px;display:block}
 body.nogl #silverEntry{display:block}body.nogl #text{padding-top:68px}body:has(#two.on) #silverGo{visibility:hidden}
 #silverEntry button{font:inherit;color:#d9e5f3;background:#080f1bd9;border:1px solid #aac4df42;border-radius:32px;cursor:pointer;font-size:14px;padding:10px 17px;min-height:42px}
 #silverEntry button:hover,#silverEntry button:focus-visible{background:#1b2d45;border-color:#cce4ff96}
 #silverEntry button:focus-visible,#silverEntry input:focus-visible{outline:2px solid #f3d29e;outline-offset:3px}
 #silverEntry dialog{padding:0;border:0;position:fixed;inset:0;margin:0;max-height:none;max-width:none;width:100%;height:100%;overflow:hidden;background:transparent;color:#e6ecf4;font-family:'Malgun Gothic','Apple SD Gothic Neo',sans-serif}
 #silverEntry dialog::backdrop{background:transparent}
 #silverEntry canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none;cursor:ew-resize}
 #silverEntry header,#silverEntry footer{position:absolute;left:0;right:0;text-align:center;pointer-events:none;text-shadow:0 1px 8px #030610}
 #silverEntry header{top:0;padding: max(25px,env(safe-area-inset-top)) 50px 28px;background:linear-gradient(#040810b0,transparent)}
 #silverEntry strong{display:block;font-family:'Noto Serif CJK KR','Batang',serif;font-size:clamp(19px,3.5vw,27px);letter-spacing:.045em;font-weight:500}
 #silverEntry .names{font-size:13px;margin-top:9px;letter-spacing:.08em}
 #silverEntry footer{bottom:0;padding:25px 16px max(18px,env(safe-area-inset-bottom));background:linear-gradient(transparent,#050811df)}
 #silverEntry .bar{max-width:550px;display:flex;align-items:center;margin:8px auto 0;gap:12px}
 #silverEntry .bar>*{pointer-events:auto;flex-shrink:0}
 #silverEntry input{accent-color:#d4e7fc;min-width:40px;width:0;flex:1;height:40px;margin:0;cursor:pointer}
 #silverEntry output{font-size:12px;color:#becde2;font-variant-numeric:tabular-nums;min-width:44px}
 #silverEntry .hint{font-size:14px;word-break:keep-all;line-height:1.6}
 #silverEntry .exit{position:absolute;top:max(14px,env(safe-area-inset-top));right:14px;width:42px;height:42px;font-size:22px;padding:0}
 body:has(#silverEntry dialog[open]){overflow:hidden}
 body:has(#silverEntry dialog[open])>:is(.n,#say,#two,#rd,#text){visibility:hidden}
 @media(max-height:480px){#silverEntry header{padding:9px 50px 0}#silverEntry footer{padding:0 12px 5px}#silverEntry .names{margin-top:2px}#silverEntry .bar{margin-top:0}#silverEntry .hint{font-size:12px}}
 @media(max-width:400px){#silverEntry .bar{gap:7px}#silverEntry .bar button{padding:8px 11px}}
 </style><button type="button" id="silverGo" aria-haspopup="dialog">✧ 은빛 실</button>
 <dialog aria-labelledby="silverTitle"><canvas aria-hidden="true"></canvas>
 <header><strong id="silverTitle">같이 멈춘 0.8초</strong><div class="names"><span style="color:#ffc18a">세나</span>　·　<span style="color:#93dbff">루아</span></div></header>
 <button class="exit" aria-label="공간으로 돌아가기">×</button>
 <footer><div class="hint" aria-live="polite"></div><div class="bar"><button class="play">멈춤</button><input aria-label="두 빛의 시간" type="range" min="0" max="18" value="0" step="0.01"><output>0.0초</output><button class="rest">함께 쉰 곳</button></div></footer></dialog>`;
 document.body.append(el);
 const $=s=>el.querySelector(s),panel=$('dialog'),canvas=$('canvas'),ctx=canvas.getContext('2d'),slider=$('input'),enter=$('#silverGo');
 const clamp=x=>Math.max(0,Math.min(1,x)),smooth=x=>clamp(x)**2*(3-2*clamp(x));
 
 function travelled(gaps,s) {
   let a=0,d=0,total=0;
   gaps.forEach((g,i)=>{if(!(i%2)){d+=Math.min(g,Math.max(0,s-a));total+=g}a+=g});
   return d/total;
 }
 const uv=(s,k)=>k?1-travelled(pair[1],s):travelled(pair[0],s);
 function stringY(u,s) {
   const damp=1-smooth((s-3)/.1)*(1-smooth((s-3.9)/.1));
   const pulse=[0,1.5,2.1,3.1,3.9,4.9,5.5,7].reduce((v,b)=>v+(s>=b?Math.exp(-3*(s-b)):0),0);
   return 1.18+Math.sin(Math.PI*u)*(-.063+damp*(.003+.026*pulse)*Math.sin(12*s));
 }
 let world=null,at=0,playing=false,clock=0,raf=0,pointer=null,prior,wide=0,tall=0;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 function size(){
   wide=innerWidth;tall=innerHeight;
   const scale=Math.min(devicePixelRatio||1,2);
   canvas.width=wide*scale;canvas.height=tall*scale;ctx.setTransform(scale,0,0,scale,0,0);
 }
 const tau=Math.PI*2;
 function glow(x,y,r,c,a=1){
   if(r<=0||a<=0)return;
   const grad=ctx.createRadialGradient(x,y,0,x,y,r);
   grad.addColorStop(0,c);grad.addColorStop(1,c+'00');
   ctx.globalAlpha=clamp(a);ctx.fillStyle=grad;ctx.fillRect(x-r,y-r,r*2,r*2)
 }
 const dust=Array.from({length:440},(_,i)=>[i*.618034%1,i*.414213%1,Math.sin(i*1543)*.5+.5]);
 function draw(t){
   let s=t-5,near=smooth((t+.3)/5.3),rise=smooth((t-12.3)/4.8),meet=t>=8.1&&t<8.9;
   const w=wide,h=tall,unit=Math.min(w,h),dim=clamp(unit/560),cx=w/2,cy=h*.5;
   ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;ctx.clearRect(0,0,w,h);
   let xy=world?.draw(t,near,rise,stringY);
   if(!xy){
     ctx.fillStyle='#040814';ctx.fillRect(0,0,w,h);glow(cx,cy,w*.65,'#173658',.54);
     for(const [x,y,k] of dust){ctx.fillStyle='#bddbfc';ctx.globalAlpha=.07+.38*k*k;ctx.fillRect(w*x,h*((y+.12*rise)%1),.6+1.2*k,.6+1.2*k)}
     let mx=cx+w*.18*(1-rise),my=h*(.31-.57*near+.76*rise),mr=unit*(.064+.059*rise);
     glow(mx,my,mr*3,'#a2cdfd',.18);ctx.globalAlpha=.9;ctx.fillStyle='#fff3de';ctx.beginPath();ctx.arc(mx,my,mr,0,tau);ctx.fill();
     ctx.fillStyle='#16243a';ctx.beginPath();ctx.arc(mx+mr*.34,my,mr*.92,0,tau);ctx.fill();
     const len=Math.min(w*.81,h*1.45)*(.38+.62*near);
     xy=u=>[cx+(u-.5)*len,cy+h*(.15*(1-near)+.72*rise)+(1.15-stringY(u,s))*len/1.24];
     ctx.globalAlpha=.85;ctx.beginPath();for(let j=0;j<=200;j++)ctx.lineTo(...xy(j/200));ctx.strokeStyle='#dcf3ff';ctx.lineWidth=1.25;ctx.stroke()
   }
   ctx.globalCompositeOperation='lighter';
   const lit=smooth((s+.75)/.75)*(1-smooth((s-7)/.85));
   if(lit>0){
    for(let k=0;k<2;k++){
      let c=k?'#50baff':'#ff853c',r=4+dim*2;
      for(let j=55;j>0;j--){
        const [x,y]=xy(uv(s-j*.014,k));
        ctx.globalAlpha=.17*(1-j/56)*lit;ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r*(1-j/63)*.62,0,tau);ctx.fill();
      }
      const [x,y]=xy(uv(s,k));
      glow(x,y,13*r,c,.17*lit);glow(x,y,5*r,c,.5*lit);glow(x,y,2*r,c,lit);glow(x,y,r,'#ffffff',lit);
      ctx.save();ctx.translate(x,y);ctx.scale(7,.26);glow(0,0,r,c,.9*lit);ctx.restore()
    }
    const p=(t-8.1)/2;
    if(p>=0&&p<1){
      const [x,y]=xy(uv(3.1,0)),rad=unit*.25*(1-(1-p)**3);
      ctx.globalAlpha=(1-p)**1.6;ctx.lineWidth=1.3;ctx.strokeStyle='#ffdbac';ctx.beginPath();ctx.arc(x,y,rad,0,tau);ctx.stroke();
      for(const [a,b,k] of dust){let ra=rad*(1+.025*b);ctx.globalAlpha=k*(1-p);ctx.fillStyle='#ffeace';ctx.fillRect(x+Math.cos(a*tau)*ra,y+Math.sin(a*tau)*ra,1.3,1.3)}
    }
   }
   ctx.globalAlpha=1;
   const msg=t<4.9?'화면을 좌우로 밀면 시간이 움직여요.':meet?'둘이 함께 멈춘 0.8초':s<7?'서로 다른 걸음으로, 같은 실 위에서':t<13?'다시 각자의 걸음으로': '비노체가 놓은 달';
   if($('.hint').textContent!==msg)$('.hint').textContent=msg;
   slider.value=String(t);$('output').textContent=t.toFixed(1)+'초';
   $('.play').textContent=playing?'멈춤':t>=18?'다시':'재생'
 }
 function tick(n){
    if(!panel.open)return;
    if(playing&&!document.hidden)at=Math.min(18,at+Math.max(0,n-clock)/1000);
    clock=n;if(at>=18)playing=false;draw(at);raf=playing?requestAnimationFrame(tick):0
 }
 const render=()=>{cancelAnimationFrame(raf);clock=performance.now();tick(clock)};
 function jump(v){playing=false;at=Math.max(0,Math.min(18,v));render()}
 function play(){if(at>=18)at=0;playing=!playing;render()}
 function open(){
   if(panel.open)return;
   prior=document.activeElement;size();panel.showModal();enter.hidden=true;
   at=reduced?8.5:0;playing=!reduced;world?.start();render()
 }
 panel.onclose=()=>{cancelAnimationFrame(raf);playing=false;pointer=null;enter.hidden=false;world?.finish();(prior===enter?enter:document.getElementById('c'))?.focus({preventScroll:true})};
 $('.exit').onclick=()=>panel.close();enter.onclick=open;$('.play').onclick=play;
 $('.rest').onclick=()=>jump(8.5);slider.oninput=()=>jump(+slider.value);
 canvas.onpointerdown=e=>{if(pointer)return;canvas.setPointerCapture(e.pointerId);pointer={id:e.pointerId,x:e.clientX,start:at,moved:false,was:playing};playing=false;render()};
 canvas.onpointermove=e=>{if(e.pointerId!==pointer?.id)return;let dx=e.clientX-pointer.x;if(Math.abs(dx)>3)pointer.moved=true;if(pointer.moved)jump(pointer.start+dx*18/Math.max(1,wide*.8))};
 canvas.onpointerup=e=>{if(e.pointerId!==pointer?.id)return;if(!pointer.moved){playing=pointer.was;play()}pointer=null};
 canvas.onpointercancel=()=>pointer=null;
 addEventListener('resize',()=>{if(panel.open){size();requestAnimationFrame(()=>{if(panel.open)render()})}});
 document.addEventListener('visibilitychange',()=>{clock=performance.now()});
 window.silverView={open,get active(){return panel.open},bind(v){world=v;if(panel.open){v.start();render()}}};
 addEventListener('hashchange',()=>{if(location.hash==='#silver')open()});
 if(location.hash==='#silver')open()
})();
