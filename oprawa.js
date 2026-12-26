/* Logo i oprawa kanału projektowane w edytorze; używane przez index.html i edytor.html */
const OPRAWA=(()=>{
  const SHAPES={'prostokąt':'border-radius:0','zaokrąglony':'border-radius:.3em','pigułka':'border-radius:3em','koło':'border-radius:50%;aspect-ratio:1;justify-content:center',
    'sześciokąt':'clip-path:polygon(12% 0,88% 0,100% 50%,88% 100%,12% 100%,0 50%)','tarcza':'clip-path:polygon(0 0,100% 0,100% 65%,50% 100%,0 65%);padding-bottom:.9em',
    'skos':'clip-path:polygon(14% 0,100% 0,86% 100%,0 100%)','gwiazda':'clip-path:polygon(50% 0,63% 18%,85% 15%,82% 37%,100% 50%,82% 63%,85% 85%,63% 82%,50% 100%,37% 82%,15% 85%,18% 63%,0 50%,18% 37%,15% 15%,37% 18%);padding:1.2em','brak':'background:none;border:0'};
  const FONTS=['Arial Black','Impact','Georgia','Times New Roman','Courier New','Comic Sans MS','Trebuchet MS','Verdana','Fredoka'];
  const ANIMS=['kule','pierścienie','pasy','gwiazdy','konfetti'],ENTRIES=['wyskok','zjazd','obrót','przenikanie'],WAVES=['sine','triangle','square','sawtooth'];
  const MELODIES={'fanfara':[0,4,7,12,16],'dzwonek':[12,7,4,0,7],'radosna':[0,4,7,4,7,12],'tajemnicza':[0,3,7,8,7],'newsowa':[0,0,7,12],'kołysanka':[7,4,0,2,4]};
  const css=document.createElement('style');
  css.textContent='@keyframes op-wyskok{from{transform:scale(0)}}@keyframes op-zjazd{from{transform:translateY(-200%);opacity:0}}@keyframes op-obrót{from{transform:rotate(-1turn) scale(0)}}@keyframes op-przenikanie{from{opacity:0}}';
  document.head.append(css);
  const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const color=c=>/^#[0-9a-f]{6}$/i.test(c)?c:'#888888';
  const defaults=name=>({logo:{shape:'zaokrąglony',bg:'#7c3aed',bg2:'#06b6d4',border:'#ffffff',bw:.1,dir:'row',tilt:0,
      texts:[{t:name,font:'Arial Black',color:'#ffffff',size:1.3,italic:false},{t:'',font:'Impact',color:'#fde047',size:1.8,italic:false}]},
    colors:['#7c3aed','#1a0b3a','#06b6d4'],anim:'kule',entry:'wyskok',wave:'triangle',bass:'sine',melody:'fanfara',note:52,tempo:.1,perc:false,bell:true,jingleMp3:'',identMp3:'',music:''});
  function logo(d){
    const texts=d.texts.filter(x=>x.t).map(x=>`<span style="font-family:'${FONTS.includes(x.font)?x.font:'Arial'}',sans-serif;color:${color(x.color)};font-size:${+x.size||1}em;font-style:${x.italic?'italic':'normal'};text-shadow:0 .06em .1em #0008">${esc(x.t)}</span>`).join('');
    return`<div class="lg" style="display:inline-flex;flex-direction:${d.dir==='column'?'column':'row'};align-items:center;gap:.3em;padding:.35em .8em;background:linear-gradient(135deg,${color(d.bg)},${color(d.bg2)});border:${+d.bw||0}em solid ${color(d.border)};transform:rotate(${+d.tilt||0}deg);${SHAPES[d.shape]||''}">${texts}</div>`;
  }
  const frac=x=>x-Math.floor(x),rnd=i=>frac(Math.sin(i*127.1+3)*43758.5453);
  function ident(G,W,H,s,t){
    const c=s.colors.map(color),g=G.createLinearGradient(0,0,W,H);c.forEach((x,i)=>g.addColorStop(i/2,x));G.fillStyle=g;G.fillRect(0,0,W,H);G.save();
    for(let i=0;i<60;i++){
      const x=rnd(i)*W,y=rnd(i+99)*H,col=i%2?'#ffffff':c[i%3];G.globalAlpha=.55;G.fillStyle=G.strokeStyle=col;G.beginPath();
      if(s.anim==='kule'){if(i>24)continue;G.arc(x+Math.sin(t+i)*60,y+Math.cos(t*1.3+i)*50,15+rnd(i+5)*45,0,7);G.fill()}
      else if(s.anim==='pierścienie'){if(i>8)continue;const r=frac(t*.25+i/9)*W*.7;G.lineWidth=14;G.globalAlpha=1-r/(W*.7);G.arc(W/2,H/2,r,0,7);G.stroke()}
      else if(s.anim==='pasy'){if(i>11)continue;G.globalAlpha=.2;const p=frac(t*.15+i/12)*(W+H)-H;G.moveTo(p,H);G.lineTo(p+H,0);G.lineTo(p+H+60,0);G.lineTo(p+60,H);G.fill()}
      else if(s.anim==='gwiazdy'){G.globalAlpha=.3+.7*Math.abs(Math.sin(t*2+i));G.arc(x,y,2+rnd(i+7)*4,0,7);G.fill()}
      else{G.translate(x,frac(rnd(i+99)+t*(.15+rnd(i)*.2))*H);G.rotate(t*3+i);G.fillRect(-8,-4,16,8);G.setTransform(1,0,0,1,0,0)}
    }
    G.restore();
  }
  const seq=s=>MELODIES[s.melody]||MELODIES.fanfara;
  const jing=s=>({g:s.colors.map(color),r:+s.note,w:s.wave,seq:seq(s),st:+s.tempo,d:.35,bass:s.bass,perc:s.perc,bell:s.bell,lp:3800,mp3:s.jingleMp3});
  const identm=s=>({r:+s.note,w:s.wave,lp:3800,mel:[...seq(s),...seq(s).slice().reverse()].map(n=>[n,1]),bass:s.bass,perc:s.perc,mp3:s.identMp3});
  return{SHAPES,FONTS,ANIMS,ENTRIES,WAVES,MELODIES,defaults,logo,ident,jing,identm,seq};
})();
