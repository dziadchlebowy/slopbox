/* Edytor kanału: nowy kanał, logo, oprawa (korzysta ze zmiennych edytor.html) */
const KANAL=(()=>{
  window.__tvFiles={}; /* świeżo wybrane mp3, jeszcze nie na GitHubie */
  const url=u=>__tvFiles[u]||u;
  let dlg,ac,audio,raf,repo=[],tv=null;
  const stop=()=>{ac?.close();ac=null;audio?.pause();if(tv){if(tv.previousSibling||tv.nextSibling)tv.parentNode?.querySelector('canvas')?.removeAttribute('hidden');tv.remove();tv=null}};
  function play(c,kind){
    stop();const mp3=c[kind][kind==='music'?'u':'mp3'];
    if(mp3&&isYT(mp3))return toast('Utwór z YouTube usłyszysz w telewizorze');
    if(mp3){audio=new Audio(url(mp3));audio.play().catch(()=>toast('Nie można odtworzyć pliku'));return}
    if(kind==='music')return;
    ac=new AudioContext();const J=c[kind];
    const tone=(w,m,at,len,v)=>{const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+at;o.type=w;o.frequency.value=440*2**((m-69)/12);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+len);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+len)};
    const notes=J.mel||J.seq.map(n=>[n,1]),step=J.st||.25;let at=0;
    notes.forEach(([n,len])=>{tone(J.w,+J.r+12+n,at,Math.max(.15,len*step*1.5),.12);if(J.perc)tone('square',30,at,.08,.2);at+=len*step});
    if(J.bass)tone(J.bass,+J.r-12,0,Math.max(.8,at),.1);if(J.bell)tone('sine',+J.r+36,at,.9,.07);
  }
  function open(isNew){
    const old=isNew?null:D.channels[CH];
    const c=isNew?{name:'Nowy kanał',...OPRAWA.defaults('Nowy kanał')}:structuredClone(old);
    c.music={u:c.music||''};c.scene??={effects:[]};c.entry??='wyskok';
    const L=c.logoLayers;let sel=L.layers.length-1,name=c.name,tab='logo';
    const real=k=>!D.programs[k].ad&&!D.programs[k].ident&&!D.programs[k].promo;let first=Object.keys(D.programs).find(real);
    const stage=el('div',{className:'stage'});
    const canvas=el('canvas',{width:640,height:360,className:'preview'});
    const tools=el('div',{className:'toolbar'}),layers=el('div',{className:'layers'}),insp=el('div',{className:'kd-side'}),look=el('div',{className:'kd-side'}),colors=el('div');
    const paint=()=>{stage.innerHTML=OPRAWA.logo(L);const x=stage.querySelector(`[data-i="${sel}"]`);if(x)x.style.outline='2px dashed #0ff';for(const e of stage.querySelectorAll('[data-i]'))e.style.cursor='move'};
    stage.onpointerdown=e=>{
      const x=e.target.closest('[data-i]');if(!x)return;e.preventDefault();sel=+x.dataset.i;const l=L.layers[sel],o={x:l.x,y:l.y},p={x:e.clientX,y:e.clientY};
      stage.setPointerCapture(e.pointerId);paint();
      stage.onpointermove=m=>{l.x=+(o.x+(m.clientX-p.x)/48).toFixed(2);l.y=+(o.y+(m.clientY-p.y)/48).toFixed(2);paint()};
      stage.onpointerup=()=>{stage.onpointermove=stage.onpointerup=null;props()};
    };
    const row=(...x)=>el('div',{className:'fields'},...x),h=t=>el('h3',{textContent:t,style:'margin:.4em 0 0'});
    const put=(t,o,k,type='text',extra={},after=paint)=>{
      const x=el('input',{type,...extra});x.value=o[k]??'';if(type==='color'){x.style.cssText='height:2.6em;padding:2px';x.value=/^#[0-9a-f]{6}$/i.test(o[k])?o[k]:'#888888'}
      x.oninput=()=>{o[k]=type==='number'||type==='range'?+x.value:x.value;after()};return field(t,x)};
    const check=(t,o,k)=>el('label',{},el('input',{type:'checkbox',checked:!!o[k],onchange:e=>{o[k]=e.target.checked;paint()}}),' '+t);
    const select=(t,value,list,on)=>{const x=el('select',{onchange:e=>on(e.target.value)},...list.map(v=>{const[id,n]=Array.isArray(v)?v:[v,v];return el('option',{value:id,textContent:n})}));x.value=value;return field(t,x)};
    const num=(t,o,k,step=.1)=>put(t,o,k,'number',{step});
    const add=l=>{L.layers.push({x:.2,y:.2,w:1.5,h:1,rot:0,...l});sel=L.layers.length-1;paint();props()};
    const box=(extra={})=>({type:'box',fill:'#f59e0b',bw:[0,0,0,0],bc:'#ffffff',radius:'0',clip:'none',...extra});
    const move=d=>{const j=sel+d;if(j<0||j>=L.layers.length)return;[L.layers[sel],L.layers[j]]=[L.layers[j],L.layers[sel]];sel=j;paint();props()};
    const layerName=x=>x.type==='text'?'T  '+x.text:x.type==='svg'?'✦  Rysunek':'■  Figura';
    function props(){
      const l=L.layers[sel];
      tools.replaceChildren(button('+ Prostokąt',()=>add(box())),button('+ Koło',()=>add(box({radius:'50%',w:1}))),button('+ Gwiazda',()=>add(box({w:1.2,h:1.2,clip:'polygon(50% 0,63% 35%,100% 38%,70% 60%,80% 100%,50% 76%,20% 100%,30% 60%,0 38%,37% 35%)'}))),button('+ Trójkąt',()=>add(box({clip:'polygon(50% 0,100% 100%,0 100%)'}))),button('+ Tekst',()=>add({type:'text',text:'Napis',font:"'Arial Black',sans-serif",size:.8,color:'#ffffff',bold:true,w:3})));
      layers.replaceChildren(...L.layers.map((x,i)=>button(layerName(x),()=>{sel=i;paint();props()},{ariaPressed:String(i===sel)})).reverse());
      const groups=[];
      if(l){
        groups.push(grp('Warstwa',el('div',{className:'toolbar'},button('▲ Wyżej',()=>move(1)),button('▼ Niżej',()=>move(-1)),button('Powiel',()=>add({...structuredClone(l),x:l.x+.2,y:l.y+.2})),button('Usuń',()=>{L.layers.splice(sel,1);sel=Math.max(0,sel-1);paint();props()},{className:'del'}))),
          grp('Położenie i rozmiar',row(num('X',l,'x'),num('Y',l,'y'),num('Obrót °',l,'rot',1),num('Szerokość',l,'w'),num('Wysokość',l,'h'))));
        if(l.type==='text')groups.push(grp('Tekst',row(put('Treść',l,'text'),put('Czcionka',l,'font'),num('Rozmiar',l,'size',.05),put('Kolor',l,'color','color')),row(check('Pogrubienie',l,'bold'),check('Kursywa',l,'italic'))),
          more(row(put('Odstęp liter',l,'spacing'),put('Cień (CSS)',l,'shadow'))));
        if(l.type==='box')groups.push(grp('Wygląd',row(put('Wypełnienie',l,'fill','color'),put('Kolor ramki',l,'bc','color'),
            field('Grubość ramki',el('input',{type:'number',step:.02,min:0,value:Math.max(...(l.bw||[0])),oninput:e=>{l.bw=Array(4).fill(+e.target.value);paint()}})),put('Zaokrąglenie',l,'radius'))),
          more(row(put('Gradient (CSS)',l,'fill'),put('Kształt (clip-path)',l,'clip'),put('Cień (CSS)',l,'shadow'))));
      }
      groups.push(grp('Całe logo',row(num('Szerokość',L,'w'),num('Wysokość',L,'h'),num('Obrót °',L,'rot',1),num('Pochylenie °',L,'skew',1))));
      insp.replaceChildren(...groups);
    }
    const sound=(label,o,key,auto)=>{
      const wrap=el('div',{style:'display:flex;flex-wrap:wrap;gap:.4em;align-items:end'});
      const draw=()=>{const tracks=[...new Map([['',auto],...(o===c.music?[['off','wyłączona']]:[]),...D.music.map(m=>[m.u,m.t]),...repo.map(p=>[p,p.slice(6)]),...Object.keys(__tvFiles).map(p=>[p,p.slice(6)+' (nowy)']),...(o[key]&&o[key]!=='off'?[[o[key],isYT(o[key])?'YouTube: '+o[key].slice(3):o[key].slice(6)]]:[])])];
        wrap.replaceChildren(select(label,o[key]||'',tracks,v=>{o[key]=v;stop()}),
        el('label',{className:'button',textContent:'📂 mp3'},el('input',{type:'file',accept:'audio/mpeg,.mp3',hidden:true,onchange:async e=>{
          const f=e.target.files[0];if(!f)return;if(f.size>20e6)return toast('Plik większy niż 20 MB');
          let base=TVData.slug(f.name.replace(/\.mp3$/i,'')),p='music/'+base+'.mp3',i=2;
          while(repo.includes(p)||__tvFiles[p])p='music/'+base+'_'+i++ +'.mp3';
          __tvFiles[p]=URL.createObjectURL(f);GH.assets[p]=new Uint8Array(await f.arrayBuffer());o[key]=p;draw()}})),
        o===c.music?button('▶ Link z YouTube',()=>{
          const t=prompt('Wklej link do utworu na YouTube');if(t===null)return;const id=ytIdOf(t);if(!id)return toast('To nie wygląda na link do YouTube');
          o[key]='yt:'+id;stop();draw()}):'',
        button('▶',()=>play(c,o===c.music?'music':o===c.jingle?'jingle':'ident')),button('■',stop))};
      draw();wrap.refresh=draw;return wrap;
    };
    let sounds=[];
    const FONTS=[['','domyślna'],...['system-ui','Arial','Arial Black','Impact','Georgia','Times New Roman','Courier New','Trebuchet MS','Verdana','Comic Sans MS','Fredoka'].map(f=>[f==='system-ui'?'system-ui,sans-serif':"'"+f+"',sans-serif",f==='system-ui'?'Systemowa':f])];
    const fontPick=(t,o)=>select(t,o.font||'',FONTS.some(f=>f[0]===(o.font||''))?FONTS:[...FONTS,[o.font,o.font]],v=>{o.font=v;paintPromo()});
    /* ── zakładka Zapowiedź ── */
    let P=c.promo?structuredClone(c.promo):OPRAWA.promoDefault(),ps=2;
    const pStage=el('div',{style:'position:relative;flex:none;width:100%;aspect-ratio:16/9;overflow:hidden;touch-action:none;border-radius:8px'}),pTools=el('div',{className:'toolbar'}),pList=el('div',{className:'layers'}),pSide=el('div',{className:'kd-side'});
    const paintPromo=()=>{
      pStage.style.background='linear-gradient(135deg,'+c.jingle.g.join(',')+')';
      pStage.innerHTML=OPRAWA.promo(P,'Wieczorne Wiadomości Zembaczyna','Dziś o 20:00');
      const x=pStage.querySelector(`[data-i="${ps}"]`);if(x)x.style.outline='2px dashed #0ff';
      for(const e of pStage.querySelectorAll('[data-i]'))e.style.cursor='move';
    };
    const touch=()=>{c.promo=P;paintPromo()};
    pStage.onpointerdown=e=>{
      const x=e.target.closest('[data-i]');if(!x)return;e.preventDefault();ps=+x.dataset.i;const l=P.layers[ps],o={x:l.x,y:l.y},p={x:e.clientX,y:e.clientY},em=pStage.clientWidth/32;
      pStage.setPointerCapture(e.pointerId);paintPromo();
      pStage.onpointermove=m=>{l.x=+(o.x+(m.clientX-p.x)/em).toFixed(1);l.y=+(o.y+(m.clientY-p.y)/em).toFixed(1);touch()};
      pStage.onpointerup=()=>{pStage.onpointermove=pStage.onpointerup=null;promoProps()};
    };
    const pAdd=l=>{P.layers.push({x:12,y:7,w:8,h:3,rot:0,...l});ps=P.layers.length-1;touch();promoProps()};
    const shape=(extra={})=>({type:'box',fill:'#f59e0b',bw:[0,0,0,0],bc:'#ffffff',radius:'0',clip:'none',...extra});
    const word=text=>({type:'text',text,size:1.2,color:'#ffffff',font:'system-ui,sans-serif',bold:true,wrap:true,align:'center',w:14});
    const pMove=d=>{const j=ps+d;if(j<0||j>=P.layers.length)return;[P.layers[ps],P.layers[j]]=[P.layers[j],P.layers[ps]];ps=j;touch();promoProps()};
    function promoProps(){
      const l=P.layers[ps],n=(t,k,step=.1)=>put(t,l,k,'number',{step},touch),t=(label,k,type='text')=>put(label,l,k,type,{},touch),
        tick=(label,k)=>el('label',{},el('input',{type:'checkbox',checked:!!l[k],onchange:e=>{l[k]=e.target.checked;touch()}}),' '+label);
      pTools.replaceChildren(button('+ Tytuł',()=>pAdd(word('{tytuł}'))),button('+ Godzina',()=>pAdd(word('{kiedy}'))),button('+ Tekst',()=>pAdd(word('Napis'))),
        button('+ Prostokąt',()=>pAdd(shape())),button('+ Koło',()=>pAdd(shape({radius:'50%',w:3}))),button('+ Gwiazda',()=>pAdd(shape({w:3,clip:'polygon(50% 0,63% 35%,100% 38%,70% 60%,80% 100%,50% 76%,20% 100%,30% 60%,0 38%,37% 35%)'}))),button('+ Trójkąt',()=>pAdd(shape({w:3,clip:'polygon(50% 0,100% 100%,0 100%)'}))),
        button('Przywróć domyślną',()=>{P=OPRAWA.promoDefault();delete c.promo;ps=2;paintPromo();promoProps()},{className:'del'}));
      pList.replaceChildren(...P.layers.map((x,i)=>button(x.type==='text'?'T  '+x.text:'■  Figura',()=>{ps=i;paintPromo();promoProps()},{ariaPressed:String(i===ps)})).reverse());
      if(!l)return pSide.replaceChildren();
      pSide.replaceChildren(
        grp('Warstwa',el('div',{className:'toolbar'},button('▲ Wyżej',()=>pMove(1)),button('▼ Niżej',()=>pMove(-1)),button('Powiel',()=>pAdd({...structuredClone(l),x:l.x+.5,y:l.y+.5})),button('Usuń',()=>{P.layers.splice(ps,1);ps=Math.max(0,ps-1);touch();promoProps()},{className:'del'}))),
        grp('Położenie i rozmiar',row(n('X',"x"),n('Y',"y"),n('Obrót °','rot',1),n('Szerokość','w'),n('Wysokość','h'))),
        l.type==='text'?grp('Tekst',row(t('Treść ({tytuł}, {kiedy})','text'),select('Czcionka',l.font,FONTS.slice(1).some(f=>f[0]===l.font)?FONTS.slice(1):[...FONTS.slice(1),[l.font,l.font]],v=>{l.font=v;touch()}),n('Rozmiar','size',.05),t('Kolor','color','color'),
            select('Wyrównanie',l.align||'center',[['left','do lewej'],['center','do środka'],['right','do prawej']],v=>{l.align=v;touch()})),row(tick('Pogrubienie','bold'),tick('Kursywa','italic'),tick('Zawijaj wiersze','wrap')),more(row(t('Odstęp liter','spacing'),t('Cień (CSS)','shadow'))))
          :grp('Wygląd',row(t('Wypełnienie','fill','color'),t('Kolor ramki','bc','color'),field('Grubość ramki',el('input',{type:'number',step:.02,min:0,value:Math.max(...(l.bw||[0])),oninput:e=>{l.bw=Array(4).fill(+e.target.value);touch()}})),t('Zaokrąglenie','radius')),more(row(t('Gradient (CSS)','fill'),t('Kształt (clip-path)','clip'),t('Cień (CSS)','shadow')))));
    }
    /* napis pod logo w dżinglu */
    function labelBox(J){
      const s=J.label||{},set=(k,v)=>{const x=J.label??={};if(v===''||v===false)delete x[k];else x[k]=v;if(!Object.keys(x).length)delete J.label};
      const inp=(t,k,type,extra,def)=>field(t,el('input',{type,...extra,value:s[k]??def,oninput:e=>set(k,type==='color'?e.target.value:e.target.value===''?'':+e.target.value)}));
      return grp('Napis „Reklama” / „Po reklamie” / „Ogłoszenie nadawcy”',
        row(inp('Położenie w pionie (w lewo = wyżej)','dy','range',{min:-35,max:25},0),select('Czcionka',s.font||'',FONTS,v=>set('font',v)),inp('Rozmiar','size','range',{min:.6,max:3,step:.1},1.4),inp('Kolor','color','color',{},'#ffffff'),inp('Odstęp liter','spacing','range',{min:0,max:1,step:.05},.3),
          select('Grubość',String(s.weight||''),[['','domyślna'],['400','zwykła'],['600','półgruba'],['900','bardzo gruba']],v=>set('weight',v))),
        row(el('label',{},el('input',{type:'checkbox',checked:!!s.italic,onchange:e=>set('italic',e.target.checked)}),' Kursywa'),button('Przywróć domyślny',()=>{delete J.label;theme()})),
        el('span',{className:'mut',textContent:'Sprawdź przyciskiem „▶ Dżingiel”.'}));
    }
    function theme(){
      const J=c.jingle,I=c.ident,sc=c.scene;
      const notes={seq:J.seq.join(' '),mel:I.mel.map(x=>x.join(':')).join(' ')};
      sounds=[sound('Plik mp3',J,'mp3','syntezator'),sound('Plik mp3',I,'mp3','syntezator'),sound('Utwór',c.music,'u','automatyczna')];
      const synth=(t,o)=>row(select('Instrument',o.w,OPRAWA.WAVES,v=>o.w=v),select('Bas',o.bass||'',[['','brak'],...OPRAWA.WAVES],v=>o.bass=v),put('Wysokość',o,'r','range',{min:36,max:66}),check('perkusja',o,'perc'));
      colors.replaceChildren(grp('Kolory',row(...J.g.map((_,i)=>put('Kolor '+(i+1),J.g,i,'color')))));
      look.replaceChildren(
        grp('Sceneria identu',row(select('Animacja bazowa',String(sc.builtin||0),[['0','brak'],...D.channels.filter(x=>x.scene?.builtin).map(x=>[String(x.scene.builtin),x.name])],v=>{sc.builtin=+v||undefined}),
            select('Wejście logo',c.entry,OPRAWA.ENTRIES,v=>{c.entry=v})),
          ...sc.effects.map((e,i)=>el('div',{className:'item'},el('div',{className:'fields'},select('Element',e.fx,OPRAWA.FX,v=>e.fx=v),put('Kolor',e,'color','color'),put('Ilość',e,'count','range',{min:1,max:60}),put('Wielkość',e,'size','range',{min:.3,max:3,step:.1}),put('Szybkość',e,'speed','range',{min:0,max:3,step:.1})),
            button('Usuń element',()=>{sc.effects.splice(i,1);theme()},{className:'del'}))),
          button('+ Element scenerii',()=>{sc.effects.push(OPRAWA.fx('kule'));theme()},{className:'add'})),
        grp('Dżingiel',synth('Dżingiel',J),row(field('Nuty (półtony)',el('input',{value:notes.seq,onchange:e=>{const a=e.target.value.trim().split(/\s+/).map(Number);if(a.every(Number.isFinite))J.seq=a}})),put('Odstęp nut (s)',J,'st','number',{step:.01,min:.03})),sounds[0]),
        labelBox(J),
        grp('Ident',synth('Ident',I),field('Melodia (półton:długość)',el('input',{value:notes.mel,onchange:e=>{const a=e.target.value.trim().split(/\s+/).map(x=>x.split(':').map(Number));if(a.every(x=>x.length===2&&x.every(Number.isFinite)))I.mel=a}})),sounds[1]),
        grp('Muzyka w tle',sounds[2]));
    }
    const logoView=el('div',{className:'kd-body'},el('div',{className:'kd-main'},tools,stage,el('h4',{textContent:'Warstwy'}),layers),insp);
    /* ident i dżingiel rysuje sam telewizor w ramce, więc wyglądają i brzmią jak na antenie */
    const preview=kind=>{
      stop();canvas.hidden=true;
      const f=tv=el('iframe',{src:'index.html?podglad',allow:'autoplay',title:'Podgląd oprawy',style:'width:100%;aspect-ratio:16/9;border:0;background:#000'});
      f.onload=()=>{let tries=0;const go=()=>{
        if(tv!==f)return;const p=f.contentWindow.podglad;
        if(!p)return ++tries<100?setTimeout(go,100):toast('Nie udało się uruchomić podglądu');
        const J=c.jingle,I=c.ident;
        if(isYT((kind==='ident'?I:J).mp3||''))toast('Dźwięk z YouTube usłyszysz dopiero w telewizorze');
        p.oprawa(kind,JSON.stringify({...c,name,n:isNew?D.channels.length+1:old.n,music:undefined,logo:OPRAWA.logo(L),jingle:{...J,mp3:J.mp3&&url(J.mp3)},ident:{...I,mp3:I.mp3&&url(I.mp3)}}));
      };go()};
      canvas.before(f);
    };
    const shows=el('div',{className:'toolbar'},button('▶ Ident',()=>preview('ident')),button('▶ Dżingiel: wejście w reklamy',()=>preview('in')),button('▶ Dżingiel: po reklamach',()=>preview('out')),button('■ Zatrzymaj',()=>{stop();canvas.hidden=false}));
    const themeView=el('div',{className:'kd-body'},el('div',{className:'kd-main'},shows,canvas,colors),look);
    const promoView=el('div',{className:'kd-body'},el('div',{className:'kd-main'},pTools,pStage,el('h4',{textContent:'Warstwy'}),pList),pSide);
    const tabs=el('div',{className:'seg'},button('Logo',()=>show('logo'),{value:'logo'}),button('Oprawa',()=>show('theme'),{value:'theme'}),button('Zapowiedź',()=>show('promo'),{value:'promo'}));
    const show=t=>{tab=t;stop();canvas.hidden=false;logoView.hidden=t!=='logo';themeView.hidden=t!=='theme';promoView.hidden=t!=='promo';if(t==='promo'){paintPromo();promoProps()}for(const b of tabs.children)b.setAttribute('aria-pressed',b.value===t)};
    function apply(){
      const n=name.trim(),file=TVData.slug(n);
      if(!n||D.channels.some((x,i)=>(isNew||i!==CH)&&(x.name.toLowerCase()===n.toLowerCase()||TVData.slug(x.name)===file))||(isNew&&(D.channelFiles.includes(file)||file.toLowerCase()==='tv')))return toast('Podaj inną nazwę kanału');
      const music=c.music.u,done=dur=>{
        change(()=>{
          if(dur)D.music.push({t:music.slice(6,-4),a:n,u:music,d:dur});
          const{music:_,n:__,items,dayparts,...look}=c,data={...look,name:n,logo:OPRAWA.logo(L)};
          if(music)data.music=music;
          if(isNew){D.channelFiles=D.channels.map((x,i)=>D.channelFiles[i]||TVData.slug(x.name));D.channelFiles.push(file);
            D.channels.push({n:D.channels.length+1,bed:true,voice:{rate:1,pitch:1},...data,items:[first,...['Ident_Stacji','Zapowiedzi'].filter(k=>D.programs[k])]});CH=D.channels.length-1}
          else{delete D.channels[CH].music;delete D.channels[CH].promo;Object.assign(D.channels[CH],data)}
        });
        dlg.close();startEngine();grid();
      };
      if(music&&music!=='off'&&!isYT(music)&&!D.music.some(m=>m.u===music)){const a=new Audio(url(music));a.onloadedmetadata=()=>done(Math.round(a.duration));a.onerror=()=>done(180)}else done();
    }
    const form=el('div',{className:'kd'},
      el('div',{className:'kd-head'},el('h3',{textContent:isNew?'Nowy kanał':'Logo i oprawa'}),put('Nazwa kanału',{get v(){return name},set v(x){name=x}},'v','text',{},()=>{}),
        isNew?select('Pierwsza audycja',first,sorted().filter(real).map(k=>[k,D.programs[k].title]),v=>first=v):'',tabs),
      logoView,themeView,promoView,
      el('div',{className:'df'},button('Anuluj',()=>dlg.close()),button(isNew?'Utwórz kanał':'Zastosuj',apply,{className:'primary'})));
    dlg?.remove();dlg=el('dialog',{className:'studio',onclose:()=>{stop();cancelAnimationFrame(raf)}},form);
    document.body.append(dlg);paint();props();theme();show('logo');dlg.showModal();
    const tick=ms=>{
      if(tab==='theme'){
        const G=canvas.getContext('2d'),sc=c.scene;
        OPRAWA.background(G,640,360,c.jingle.g);OPRAWA.effects(G,640,360,sc.effects,ms/1000);
        if(sc.builtin){G.fillStyle='#fff';G.font='18px sans-serif';G.fillText('Animacja bazowa: widoczna w telewizorze',12,24)}
      }
      raf=requestAnimationFrame(tick)};
    raf=requestAnimationFrame(tick);
    fetch('https://api.github.com/repos/'+GH.REPO+'/contents/music').then(r=>r.ok?r.json():[]).then(l=>{repo=l.map(f=>f.path).filter(p=>/\.mp3$/i.test(p)&&!/[ %]/.test(p));sounds.forEach(x=>x.refresh())}).catch(()=>{});
  }
  function shift(d){
    const j=CH+d;if(j<0||j>=D.channels.length)return;
    change(()=>{
      D.channelFiles=D.channels.map((x,i)=>D.channelFiles[i]||TVData.slug(x.name));
      for(const a of[D.channels,D.channelFiles])[a[CH],a[j]]=[a[j],a[CH]];
      D.channels.forEach((x,i)=>x.n=i+1);CH=j;
    });
    startEngine();grid();
  }
  return{open,shift};
})();
