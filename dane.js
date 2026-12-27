/* Dane stacji: składanie z wielu plików w data/ i dzielenie z powrotem (index.html i edytor.html).
   Układ: tv.json, NazwaKanalu.json (z blokami reklamowymi), programs/, 2d|3d/locations/, 2d|3d/characters/ */
const TVData=(()=>{
  const clone=o=>JSON.parse(JSON.stringify(o));
  const same=(a,b)=>a===b||(a&&b&&typeof a==='object'&&typeof b==='object'&&Object.keys(a).length===Object.keys(b).length&&Object.keys(a).every(k=>k in b&&same(a[k],b[k])));
  const slug=s=>String(s).replace(/ł/g,'l').replace(/Ł/g,'L').normalize('NFD').replace(/[\u0300-\u036f]/g,'').split(/[^A-Za-z0-9]+/).filter(Boolean).map(w=>w[0].toUpperCase()+w.slice(1)).join('_')||'Bez_nazwy';
  const itemsOf=c=>c.dayparts?c.dayparts.flatMap(p=>p.items):c.items;
  const anims=p=>(p.segs||[]).map(g=>g.anim).filter(a=>a&&(a.style==='2d'||a.style==='3d'));

  /* postać w scenie = plik z characters/ + to, co w tej scenie inne (pozycja, przebranie) */
  function expand(c,file){
    const{ref,k,look,...rest}=c,o={id:file.id,...rest};
    const kk=k!==undefined?k:file.k;if(kk!==undefined&&kk!==null)o.k=kk;
    if(look===null)return o;
    if(file.look||look){const l={...file.look,...look};for(const n in l)if(l[n]===null)delete l[n];o.look=l}
    return o;
  }
  function shrink(c,ref,file){
    const{id,k,look,...rest}=c,o={ref,...rest};
    if(k!==file.k)o.k=k??null;
    if(!same(look,file.look)){
      if(!look)o.look=null;
      else{const d={};for(const n in{...file.look,...look})if(!same(look[n],file.look?.[n]))d[n]=n in look?look[n]:null;o.look=d}
    }
    return o;
  }

  /* files: {'tv.json':…, 'TV_Jeden.json':…, 'programs/X.json':…} -> jeden obiekt D, jak dawne tv.json */
  function join(files){
    const get=p=>{if(!(p in files))throw Error('Brak pliku data/'+p);return clone(files[p])};
    const{channels,programs,...D}=get('tv.json');
    D.lib={characters:{},locations:{}};D.blockHome={};D.channelFiles=channels;D.programs={};
    D.channels=channels.map(n=>{const{adBlocks={},...c}=get(n+'.json');for(const id in adBlocks){D.programs[id]=adBlocks[id];D.blockHome[id]=n}return c});
    for(const id of programs)D.programs[id]=get('programs/'+id+'.json');
    const lib=(kind,style,n)=>D.lib[kind][style+'/'+n]??=get(style+'/'+kind+'/'+n+'.json');
    for(const p of Object.values(D.programs))for(const a of anims(p)){
      if(a.location)a.bg=lib('locations',a.style,a.location).bg;
      if(a.chars)a.chars=a.chars.map(c=>c.ref?expand(c,lib('characters',a.style,c.ref)):c);
    }
    return D;
  }

  /* D -> {ścieżka względem data/: zawartość} */
  function split(data){
    const D=clone(data),{channels,programs,lib={characters:{},locations:{}},blockHome={},channelFiles=[],...rest}=D,files={};
    const names=channels.map((c,i)=>channelFiles[i]||slug(c.name));
    const all=Object.values(programs).flatMap(anims);

    /* nowe postacie: za podstawę pliku bierzemy najczęstszy wygląd */
    const seen={};
    for(const a of all)for(const c of a.chars||[]){
      const key=a.style+'/'+slug(c.id);if(lib.characters[key])continue;
      const v={id:c.id};if(c.k!==undefined)v.k=c.k;if(c.look)v.look=c.look;
      const s=JSON.stringify(v);(seen[key]??={})[s]=(seen[key][s]||0)+1;
    }
    for(const key in seen)lib.characters[key]=JSON.parse(Object.entries(seen[key]).sort((a,b)=>b[1]-a[1])[0][0]);

    for(const a of all){
      if(a.bg){
        const n=a.location&&lib.locations[a.style+'/'+a.location]?.bg===a.bg?a.location:a.bg;
        lib.locations[a.style+'/'+n]??={bg:a.bg};a.location=n;delete a.bg;
      }
      if(a.chars)a.chars=a.chars.map(c=>{const n=slug(c.id),f=lib.characters[a.style+'/'+n];return f.id===c.id?shrink(c,n,f):c});
    }
    for(const kind of['locations','characters'])for(const key in lib[kind]){const[style,n]=key.split('/');files[style+'/'+kind+'/'+n+'.json']=lib[kind][key]}

    const blocks=names.map(()=>({})),ids=[];
    for(const[id,p]of Object.entries(programs)){
      let h=-1;
      if(p.ad){
        h=names.indexOf(blockHome[id]);
        if(h<0||!itemsOf(channels[h]).includes(id)){const u=channels.findIndex(c=>itemsOf(c).includes(id));if(u>=0)h=u}
        if(h<0)h=0;
        blocks[h][id]=p;
      }else{ids.push(id);files['programs/'+id+'.json']=p}
    }
    channels.forEach((c,i)=>files[names[i]+'.json']=Object.keys(blocks[i]).length?{...c,adBlocks:blocks[i]}:c);
    files['tv.json']={...rest,version:2,channels:names,programs:ids};
    return files;
  }

  /* pobiera wszystkie pliki równolegle, idąc po odnośnikach od tv.json */
  async function load(base='data/'){
    const files={};
    const grab=list=>Promise.all([...new Set(list)].map(async p=>{const r=await fetch(base+p,{cache:'no-cache'});if(!r.ok)throw Error(p+': '+r.status);files[p]=await r.json()}));
    await grab(['tv.json']);
    const tv=files['tv.json'];
    await grab([...tv.channels.map(n=>n+'.json'),...tv.programs.map(n=>'programs/'+n+'.json')]);
    const progs=[...tv.programs.map(n=>files['programs/'+n+'.json']),...tv.channels.flatMap(n=>Object.values(files[n+'.json'].adBlocks||{}))];
    await grab(progs.flatMap(anims).flatMap(a=>[...(a.location?[a.style+'/locations/'+a.location+'.json']:[]),...(a.chars||[]).filter(c=>c.ref).map(c=>a.style+'/characters/'+c.ref+'.json')]));
    return join(files);
  }

  /* zip bez kompresji – żeby z edytora pobrać cały folder data/ jednym kliknięciem */
  function zip(files){
    const T=Array.from({length:256},(_,n)=>{for(let k=0;k<8;k++)n=n&1?0xedb88320^(n>>>1):n>>>1;return n>>>0});
    const crc=b=>{let c=-1;for(const x of b)c=T[(c^x)&255]^(c>>>8);return(c^-1)>>>0};
    const enc=new TextEncoder(),parts=[],dir=[];let off=0,dirLen=0;
    const head=(len,f)=>{const b=new Uint8Array(len),v=new DataView(b.buffer);f((o,x)=>v.setUint16(o,x,true),(o,x)=>v.setUint32(o,x,true));return b};
    for(const[path,obj]of Object.entries(files)){
      const n=enc.encode('data/'+path),d=enc.encode(JSON.stringify(obj,null,1)),c=crc(d);
      const l=head(30,(s,i)=>{i(0,0x04034b50);s(4,20);s(6,0x800);s(12,33);i(14,c);i(18,d.length);i(22,d.length);s(26,n.length)});
      const e=head(46,(s,i)=>{i(0,0x02014b50);s(4,20);s(6,20);s(8,0x800);s(14,33);i(16,c);i(20,d.length);i(24,d.length);s(28,n.length);i(42,off)});
      parts.push(l,n,d);dir.push(e,n);off+=30+n.length+d.length;dirLen+=46+n.length;
    }
    const count=dir.length/2,end=head(22,(s,i)=>{i(0,0x06054b50);s(8,count);s(10,count);i(12,dirLen);i(16,off)});
    return new Blob([...parts,...dir,end],{type:'application/zip'});
  }
  /* kanały TVP na żywo: zwykła strona kanału z vod.tvp.pl w ramce, zasłonięta przed myszką */
  const tvpList=[['TVP 1','tvp-1',399697],['TVP Info','tvp-info',399699],['TVP Sport','tvp-sport',399702],['TVP Historia','tvp-historia',399703],['TVP Historia 2','tvp-historia-2',399725],['TVP Kultura 2','tvp-kultura-2',399728],['TVP World','tvp-world',399731]]
    .map(([name,slug,id])=>[name,'https://vod.tvp.pl/live,1/'+slug+','+id]);
  /* do ramki wpuszczamy tylko adresy https z domen TVP */
  const tvpOk=u=>{try{const x=new URL(u);return x.protocol==='https:'&&/(^|\.)(tvp\.pl|tvp\.info|tvpworld\.com)$/.test(x.hostname)}catch(e){return false}};
  function tvpUrl(text){
    const t=String(text).trim(),full=/^https?:/i.test(t)?t.replace(/^http:/i,'https:'):'https://'+t;
    return tvpOk(full)?full:'';
  }
  /* strona ma stały rozmiar 1280×1400, a widać jej wycinek view={x,y,w} rozciągnięty na cały ekran (16:9);
     dzięki temu kadr wygląda tak samo na każdym rozmiarze ekranu */
  function tvpFrame(box,tvp){
    const f=document.createElement('iframe');
    f.allow='autoplay; encrypted-media';f.tabIndex=-1;f.title=tvp.label+' na żywo';f.src=tvp.url;
    f.style.cssText='position:absolute;left:0;top:0;width:1280px;height:1400px;max-width:none;border:0;transform-origin:0 0;pointer-events:none';
    let view={x:0,y:0,w:1280,...tvp.view};
    const fit=v=>{if(v)view=v;const k=box.clientWidth/view.w;f.style.transform='scale('+k+') translate('+-view.x+'px,'+-view.y+'px)'};
    box.style.overflow='hidden';box.appendChild(f);new ResizeObserver(()=>fit()).observe(box);fit();
    return{frame:f,fit,unlock:on=>{f.style.pointerEvents=on?'auto':'none';f.tabIndex=on?0:-1}};
  }
  return{slug,join,split,load,zip,tvpList,tvpOk,tvpUrl,tvpFrame};
})();
if(typeof module!=='undefined')module.exports=TVData;
