/* Edytor kanału: nowy kanał, logo, oprawa (korzysta ze zmiennych edytor.html) */
const KANAL=(()=>{
  window.__tvFiles={}; /* świeżo wybrane mp3, jeszcze nie na GitHubie */
  const url=u=>__tvFiles[u]||u;
  let dlg,ac,audio,raf,repo=[];
  const stop=()=>{ac?.close();ac=null;audio?.pause()};
  function play(s,mp3){
    stop();if(mp3){audio=new Audio(url(mp3));audio.play().catch(()=>toast('Nie można odtworzyć pliku'));return}
    ac=new AudioContext();
    const tone=(w,m,at,len,v)=>{const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+at;o.type=w;o.frequency.value=440*2**((m-69)/12);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+len);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+len)};
    const q=OPRAWA.seq(s);q.forEach((n,i)=>tone(s.wave,+s.note+12+n,i*s.tempo,.4,.12));
    tone(s.bass,+s.note-12,0,.9,.12);if(s.bell)tone('sine',+s.note+36,q.length*s.tempo,.9,.07);
    if(s.perc)q.forEach((n,i)=>tone('square',30,i*s.tempo,.08,.2));
  }
  function open(isNew){
    const c=isNew?null:D.channels[CH],name=c?.name||'Nowy kanał';
    const s=structuredClone(c?.style||OPRAWA.defaults(name));
    let chName=name,first=Object.keys(D.programs).find(k=>!D.programs[k].ad&&!D.programs[k].ident&&!D.programs[k].promo);
    const logoBox=el('div',{style:'display:flex;justify-content:center;align-items:center;min-height:8em;background:#222;border-radius:10px;font-size:18px'});
    const canvas=el('canvas',{width:640,height:360,style:'width:100%;border-radius:10px'});
    const paint=()=>{logoBox.innerHTML=OPRAWA.logo(s.logo)};
    const replay=()=>{paint();logoBox.firstChild.style.animation='op-'+s.entry+' 1s'};
    const set=(o,k,num)=>v=>{o[k]=num?+v:v;paint()};
    const text=(t,o,k)=>{const x=inp(o[k],set(o,k),'text',{oninput:e=>set(o,k)(e.target.value)});x.dataset.napis=1;return field(t,x)};
    const col=(t,o,k)=>field(t,inp(o[k],set(o,k),'color',{style:'height:2.6em;padding:2px',oninput:e=>set(o,k)(e.target.value)}));
    const range=(t,o,k,min,max,step)=>{const r=inp(o[k],set(o,k,true),'range',{min,max,step});r.value=o[k];r.oninput=e=>set(o,k,true)(e.target.value);return field(t,r)};
    const check=(t,o,k)=>el('label',{},el('input',{type:'checkbox',checked:!!o[k],onchange:e=>{o[k]=e.target.checked;paint()}}),' '+t);
    const select=(t,value,list,on)=>{const x=el('select',{onchange:e=>on(e.target.value)},...list.map(v=>{const[id,n]=Array.isArray(v)?v:[v,v];return el('option',{value:id,textContent:n})}));x.value=value;return field(t,x)};
    const pick=(t,o,k,o2)=>select(t,o[k],o2,v=>{o[k]=v;replay()});
    const sound=(label,key,first_)=>{
      const tracks=()=>[...first_,...new Map([...D.music.map(m=>[m.u,m.t]),...repo.map(p=>[p,p.slice(6)]),...Object.keys(__tvFiles).map(p=>[p,p.slice(6)+' (nowy)'])])];
      const box=el('div',{style:'display:flex;flex-wrap:wrap;gap:.4em;align-items:end'});
      const draw=()=>box.replaceChildren(select(label,s[key],tracks(),v=>{s[key]=v;stop()}),
        el('label',{className:'button',textContent:'📂 mp3'},el('input',{type:'file',accept:'audio/mpeg,.mp3',hidden:true,onchange:async e=>{
          const f=e.target.files[0];if(!f)return;if(f.size>20e6)return toast('Plik większy niż 20 MB');
          let base=TVData.slug(f.name.replace(/\.mp3$/i,'')),p='music/'+base+'.mp3',i=2;
          while(repo.includes(p)||__tvFiles[p])p='music/'+base+'_'+i++ +'.mp3';
          __tvFiles[p]=URL.createObjectURL(f);GH.assets[p]=new Uint8Array(await f.arrayBuffer());s[key]=p;draw()}})),
        button('▶',()=>play(s,s[key]==='off'?'':s[key])),button('■',stop));
      draw();box.refresh=draw;return box;
    };
    const sounds=[sound('Dżingiel','jingleMp3',[['','syntezator (instrumenty wyżej)']]),sound('Dźwięk identu','identMp3',[['','syntezator']]),sound('Muzyka w tle','music',[['','automatyczna'],['off','wyłączona']])];
    const h=t=>el('h3',{textContent:t,style:'margin:.6em 0 0'}),row=(...x)=>el('div',{className:'fields'},...x);
    const L=s.logo;
    const form=el('div',{style:'padding:1.2em;display:grid;gap:.7em;max-height:85vh;overflow:auto'},
      h(isNew?'Nowy kanał':'Logo i oprawa: '+name),
      field('Nazwa kanału',inp(chName,v=>{
        const i=s.logo.texts.findIndex(x=>x.t===chName);chName=v.trim();
        if(i>=0){s.logo.texts[i].t=chName;form.querySelectorAll('input[data-napis]')[i].value=chName;paint()}})),
      isNew?select('Pierwsza audycja',first,sorted().filter(k=>!D.programs[k].ad&&!D.programs[k].ident&&!D.programs[k].promo).map(k=>[k,D.programs[k].title]),v=>first=v):'',
      !isNew&&!c.style?el('p',{className:'mut',textContent:'Zapisanie zastąpi obecne logo, dżingle i ident tego kanału.'}):'',
      h('Logo'),logoBox,
      row(select('Kształt',L.shape,Object.keys(OPRAWA.SHAPES),set(L,'shape')),select('Układ',L.dir,[['row','obok siebie'],['column','pod sobą']],set(L,'dir')),col('Tło 1',L,'bg'),col('Tło 2',L,'bg2'),col('Ramka',L,'border'),range('Grubość ramki',L,'bw',0,.4,.02),range('Obrót',L,'tilt',-15,15,1)),
      ...L.texts.map((x,i)=>row(text('Napis '+(i+1),x,'t'),select('Czcionka',x.font,OPRAWA.FONTS,set(x,'font')),col('Kolor',x,'color'),range('Rozmiar',x,'size',.6,3,.1),check('kursywa',x,'italic'))),
      h('Kolory i animacje'),row(col('Kolor 1',s.colors,0),col('Kolor 2',s.colors,1),col('Kolor 3',s.colors,2),pick('Animacja identu',s,'anim',OPRAWA.ANIMS),pick('Wejście logo',s,'entry',OPRAWA.ENTRIES)),canvas,
      h('Muzyka i instrumenty'),row(pick('Melodia',s,'melody',Object.keys(OPRAWA.MELODIES)),select('Instrument',s.wave,OPRAWA.WAVES,v=>s.wave=v),select('Bas',s.bass,OPRAWA.WAVES,v=>s.bass=v),range('Wysokość',s,'note',40,64,1),range('Odstęp nut (s)',s,'tempo',.05,.3,.01),check('perkusja',s,'perc'),check('dzwonek',s,'bell')),
      ...sounds,
      el('div',{style:'display:flex;gap:.6em;justify-content:end'},button('Anuluj',()=>dlg.close()),button(isNew?'Utwórz kanał':'Zastosuj',()=>{
        const file=TVData.slug(chName),taken=D.channels.some((x,i)=>(isNew||i!==CH)&&(x.name.toLowerCase()===chName.toLowerCase()||TVData.slug(x.name)===file))||(isNew&&(D.channelFiles.includes(file)||file.toLowerCase()==='tv'));
        if(!chName||taken)return toast('Podaj inną nazwę kanału');
        if(s.music&&s.music!=='off'&&!D.music.some(m=>m.u===s.music)){
          const a=new Audio(url(s.music));a.onloadedmetadata=()=>done(Math.round(a.duration));a.onerror=()=>done(180);return;
        }
        done();
        function done(dur){
          change(()=>{
            if(dur)D.music.push({t:s.music.slice(6,-4),a:chName,u:s.music,d:dur});
            const style=s,data={name:chName,logo:OPRAWA.logo(s.logo),style};
            if(isNew){const n=Math.max(...D.channels.map(x=>x.n))+1;D.channelFiles=D.channels.map((x,i)=>D.channelFiles[i]||TVData.slug(x.name));D.channelFiles.push(file);
              D.channels.push({n,bed:true,voice:{rate:1,pitch:1},...data,items:[first,...['Ident_Stacji','Zapowiedzi'].filter(k=>D.programs[k])]});CH=D.channels.length-1}
            else Object.assign(D.channels[CH],data);
          });
          dlg.close();startEngine();grid();
        }
      },{className:'primary'})));
    dlg?.remove();dlg=el('dialog',{style:'width:min(720px,calc(100% - 1em))',onclose:()=>{stop();cancelAnimationFrame(raf)}},form);
    document.body.append(dlg);dlg.showModal();replay();
    const tick=ms=>{OPRAWA.ident(canvas.getContext('2d'),640,360,s,ms/1000);raf=requestAnimationFrame(tick)};raf=requestAnimationFrame(tick);
    fetch('https://api.github.com/repos/'+GH.REPO+'/contents/music').then(r=>r.ok?r.json():[]).then(l=>{repo=l.map(f=>f.path).filter(p=>/\.mp3$/i.test(p)&&!/[ %]/.test(p));sounds.forEach(x=>x.refresh())}).catch(()=>{});
  }
  return{open};
})();
