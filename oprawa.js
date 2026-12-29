/* Logo (warstwy) i scenerie z plików kanałów; używane przez index.html i edytor.html */
const OPRAWA=(()=>{
  const FX=['kule','pierścienie','pasy','gwiazdy','konfetti','wzgórza','słońce','budynki'],ENTRIES=['wyskok','zjazd','obrót','przenikanie'],WAVES=['sine','triangle','square','sawtooth'];
  const css=document.createElement('style');
  css.textContent='@keyframes op-wyskok{from{scale:0}}@keyframes op-zjazd{from{translate:0 -200%;opacity:0}}@keyframes op-obrót{from{rotate:-1turn;scale:0}}@keyframes op-przenikanie{from{opacity:0}}';
  document.head.append(css);
  const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const v=s=>String(s??'').replace(/["<>;{}]/g,'');
  function layer(l,i){
    let s=`position:absolute;left:${+l.x}em;top:${+l.y}em;width:${+l.w}em;height:${+l.h}em;rotate:${+l.rot||0}deg;box-sizing:border-box`;
    if(l.type==='text')return`<div data-i="${i}" style="${s};display:flex;align-items:center;justify-content:${l.align==='left'?'flex-start':l.align==='right'?'flex-end':'center'};text-align:${v(l.align||'center')};white-space:${l.wrap?'pre-wrap':'pre'}"><span style="font-family:${v(l.font)};font-size:${+l.size}em;line-height:1;color:${v(l.color)};font-weight:${l.bold?900:400};font-style:${l.italic?'italic':'normal'};letter-spacing:${v(l.spacing||'normal')};text-shadow:${v(l.shadow||'none')}">${esc(l.text)}</span></div>`;
    if(l.type==='svg')return`<div data-i="${i}" style="${s}">${String(l.svg).replace(/<\/?(script|foreignObject)[^>]*>/gi,'').replace(/\son\w+\s*=/gi,' x=')}</div>`;
    s+=`;background:${v(l.fill)};border-style:solid;border-color:${v(l.bc||'#ffffff')};border-width:${(l.bw||[0,0,0,0]).map(x=>+x+'em').join(' ')};border-radius:${v(l.radius||0)};clip-path:${v(l.clip||'none')};box-shadow:${v(l.shadow||'none')}`;
    return`<div data-i="${i}" style="${s}"></div>`;
  }
  const logo=d=>`<div class="lg" style="position:relative;display:block;width:${+d.w}em;height:${+d.h}em;transform:rotate(${+d.rot||0}deg) skewX(${+d.skew||0}deg)">${d.layers.map(layer).join('')}</div>`;

  /* zapowiedź: warstwy na planszy 32×18 em (cały ekran); {tytuł} i {kiedy} podstawia telewizor */
  const promo=(d,title,when)=>`<div style="position:absolute;inset:0;container-type:inline-size"><div style="position:relative;font-size:3.125cqw;width:32em;height:18em">${d.layers.map((l,i)=>layer(l.type==='text'?{...l,text:String(l.text).replace(/\{tytuł\}/g,()=>title).replace(/\{kiedy\}/g,()=>when)}:l,i)).join('')}</div></div>`;
  const F="system-ui,sans-serif",T=(text,y,h,size,color,more)=>({type:'text',text,x:1.8,y,w:17.6,h,rot:0,size,color,font:F,align:'left',...more});
  const promoDefault=()=>({layers:[{type:'box',x:1,y:12.2,w:19,h:4.8,rot:0,fill:'linear-gradient(135deg,#102a52,#071326)',bc:'#ffd24a',bw:[.1,.1,.1,.1],radius:'.4em',shadow:'0 .3em .9em #0009'},
    T('ZAPOWIEDŹ',12.6,.8,.55,'#ffd24a',{bold:true,spacing:'.25em'}),T('{tytuł}',13.5,2.2,1.05,'#ffffff',{bold:true,wrap:true}),T('{kiedy}',15.8,.9,.75,'#ccffee')]});
  /* napis pod logo w dżinglu reklamowym; brak ustawień = wygląd domyślny */
  function label(e,s={}){Object.assign(e.style,{position:'relative',top:s.dy?s.dy+'%':'',fontFamily:s.font||'',fontSize:s.size?s.size+'em':'',color:s.color||'',fontWeight:s.weight||'',fontStyle:s.italic?'italic':'',letterSpacing:s.spacing!=null&&s.spacing!==''?s.spacing+'em':''})}

  const frac=x=>x-Math.floor(x),rnd=i=>frac(Math.sin(i*127.1+3)*43758.5453);
  function background(G,W,H,c){const g=G.createLinearGradient(0,0,W,H);c.forEach((x,i)=>g.addColorStop(i/Math.max(1,c.length-1),x));G.fillStyle=g;G.fillRect(0,0,W,H)}
  function effects(G,W,H,list,t){
    for(const e of list||[]){
      const n=+e.count,z=+e.size,sp=+e.speed;G.save();G.fillStyle=G.strokeStyle=e.color;
      if(e.fx==='słońce'){G.beginPath();G.arc(W*.8,H*.25,W*.07*z,0,7);G.fill()}
      else for(let i=0;i<n;i++){
        const x=rnd(i)*W,y=rnd(i+99)*H;G.beginPath();
        if(e.fx==='kule'){G.globalAlpha=.6;G.arc(x+Math.sin(t*sp+i)*60,y+Math.cos(t*sp*1.3+i)*50,(15+rnd(i+5)*40)*z,0,7);G.fill()}
        else if(e.fx==='pierścienie'){const p=frac(t*sp*.25+i/n);G.globalAlpha=1-p;G.lineWidth=14*z;G.arc(W/2,H/2,p*W*.7,0,7);G.stroke()}
        else if(e.fx==='pasy'){G.globalAlpha=.25;const p=frac(t*sp*.15+i/n)*(W+H)-H,w=60*z;G.moveTo(p,H);G.lineTo(p+H,0);G.lineTo(p+H+w,0);G.lineTo(p+w,H);G.fill()}
        else if(e.fx==='gwiazdy'){G.globalAlpha=.3+.7*Math.abs(Math.sin(t*sp*2+i));G.arc(x,y,(2+rnd(i+7)*4)*z,0,7);G.fill()}
        else if(e.fx==='konfetti'){G.save();G.translate(x,frac(rnd(i+99)+t*sp*(.15+rnd(i)*.2))*H);G.rotate(t*3*sp+i);G.fillRect(-8*z,-4*z,16*z,8*z);G.restore()}
        else if(e.fx==='wzgórza'){G.ellipse((i+.5)*W/n,H,W/n*.9,H*.25*z*(.6+rnd(i)),0,Math.PI,0);G.fill()}
        else if(e.fx==='budynki'){const w=W/n,h=H*.35*z*(.4+rnd(i));G.fillRect(i*w,H-h,w-4,h)}
      }
      G.restore();
    }
  }
  const fx=n=>({fx:n,color:'#ffffff',count:n==='pierścienie'?8:20,speed:1,size:1});
  const defaults=name=>({
    logoLayers:{w:5,h:1.8,rot:0,skew:0,layers:[{type:'box',x:0,y:0,w:5,h:1.8,fill:'#7c3aed',radius:'.3em',bc:'#ffffff',bw:[.1,.1,.1,.1]},{type:'text',x:0,y:0,w:5,h:1.8,text:name,font:"'Arial Black',sans-serif",size:.8,color:'#ffffff',bold:true}]},
    jingle:{g:['#7c3aed','#1a0b3a','#06b6d4'],r:52,w:'triangle',seq:[0,4,7,12,16],st:.1,bass:'sine',bell:1,lp:3800},
    ident:{r:52,w:'triangle',lp:3800,bass:'sine',mel:[[0,1],[4,1],[7,1],[12,2]]},
    scene:{effects:[fx('kule')]},entry:'wyskok'});
  return{promo,promoDefault,label,FX,ENTRIES,WAVES,logo,background,effects,fx,defaults};
})();
