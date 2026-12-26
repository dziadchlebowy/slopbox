/* Zapis danych z edytora prosto na GitHuba: jeden commit, tylko zmienione pliki w data/.
   Token podaje użytkownik w przeglądarce – nigdy nie wpisuj go do kodu. */
const GH=(()=>{
  const REPO='dziadchlebowy/slopbox',BRANCH='main',API='https://api.github.com/repos/'+REPO;
  const assets={}; /* nowe pliki binarne: ścieżka -> Uint8Array */
  let base=null; /* stan, od którego zaczęła się edycja: commit, dane i (od pierwszego zapisu) sumy plików */
  const text=o=>JSON.stringify(o,null,1)+'\n';

  async function api(path,token,body,method){
    const r=await fetch(API+path,{method:method||(body?'POST':'GET'),cache:'no-store',
      headers:{Accept:'application/vnd.github+json',...(token?{Authorization:'Bearer '+token}:{})},body:body&&JSON.stringify(body)});
    if(!r.ok){
      const e=Error({401:'Zły lub wygasły token.',403:'GitHub odmówił: token bez prawa zapisu do repo albo wyczerpany limit zapytań.',404:'Brak dostępu do repo '+REPO+' tym tokenem.',409:'Repo zmieniło się w trakcie zapisu.',422:'Repo zmieniło się w trakcie zapisu albo gałąź jest chroniona.'}[r.status]||'Błąd GitHuba '+r.status);
      e.status=r.status;throw e;
    }
    return r.json();
  }
  const head=async token=>(await api('/git/ref/heads/'+BRANCH,token)).object.sha;
  async function tree(commit,token){
    const c=await api('/git/commits/'+commit,token),t=await api('/git/trees/'+c.tree.sha+'?recursive=1',token);
    if(t.truncated)throw Error('Repo jest za duże, by porównać pliki.');
    return{sha:c.tree.sha,blobs:new Map(t.tree.map(x=>[x.path,x.sha]))};
  }

  /* suma pliku liczona tak jak w gicie */
  async function blobSha(content){
    const e=new TextEncoder(),d=typeof content==='string'?e.encode(content):content,h=e.encode('blob '+d.length+'\0'),all=new Uint8Array(h.length+d.length);all.set(h);all.set(d,h.length);
    return[...new Uint8Array(await crypto.subtle.digest('SHA-1',all))].map(x=>x.toString(16).padStart(2,'0')).join('');
  }

  /* świeże dane z konkretnego commita (GitHub Pages bywa opóźnione o kilka minut) */
  async function load(token){
    const sha=await head(token),D=await TVData.load('https://raw.githubusercontent.com/'+REPO+'/'+sha+'/data/');
    base={sha,files:TVData.split(D)};
    return D;
  }

  function changes(D){
    if(!base)throw Error('Dane nie zostały wczytane z GitHuba. Odśwież edytor i spróbuj ponownie.');
    const files=TVData.split(D),out=[];
    for(const p in files)if(!(p in base.files)||text(files[p])!==text(base.files[p]))out.push({path:'data/'+p,content:text(files[p])});
    for(const p in base.files)if(!(p in files))out.push({path:'data/'+p,content:null});
    const used=JSON.stringify(files);
    for(const p in assets)if(used.includes(p))out.push({path:p,bytes:assets[p]});
    return{files,out};
  }

  async function save(D,token,message){
    const{files,out}=changes(D);
    if(!out.length)return{count:0};
    const now=await head(token),cur=await tree(now,token);
    base.blobs??=now===base.sha?new Map(cur.blobs):(await tree(base.sha,token)).blobs;
    const clash=out.filter(f=>base.blobs.get(f.path)!==cur.blobs.get(f.path));
    if(clash.length)throw Error('Ktoś zmienił w międzyczasie: '+clash.map(f=>f.path).join(', ')+'. Nic nie zapisano.');
    for(const f of out)if(f.bytes){
      let b='';for(let i=0;i<f.bytes.length;i+=32768)b+=String.fromCharCode(...f.bytes.subarray(i,i+32768));
      f.blob=(await api('/git/blobs',token,{content:btoa(b),encoding:'base64'})).sha;
    }
    const t=await api('/git/trees',token,{base_tree:cur.sha,tree:out.map(f=>({path:f.path,mode:'100644',type:'blob',...(f.bytes?{sha:f.blob}:f.content===null?{sha:null}:{content:f.content})}))});
    const c=await api('/git/commits',token,{message,tree:t.sha,parents:[now]});
    await api('/git/refs/heads/'+BRANCH,token,{sha:c.sha,force:false},'PATCH');
    for(const f of out)f.content===null?base.blobs.delete(f.path):base.blobs.set(f.path,await blobSha(f.bytes||f.content));
    for(const f of out)if(f.bytes)delete assets[f.path];
    base.files=files;
    return{count:out.length,sha:c.sha,paths:out.map(f=>f.path)};
  }
  return{load,save,changes,assets,REPO,BRANCH};
})();
