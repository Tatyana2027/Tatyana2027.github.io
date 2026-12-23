/* Only the two fixed, authenticated demo packages can be opened.
   Fragment values stay in the browser. No external scripts or analytics. */
(async function () {
  'use strict';
  function message(title, hint) {
    document.querySelector('.welcome h1').textContent=title;
    document.querySelector('.welcome p').textContent=hint;
  }
  const parse = () => /^#([ad])([A-Za-z0-9_-]{43})(?:\.([A-Za-z0-9_-]{40,280}))?$/.exec(location.hash);
  window.addEventListener('hashchange',()=>location.reload());
  const parts=parse();
  if (!parts) return message('Нужна полная ссылка','Откройте личное приглашение целиком, включая часть после знака #. Вводить пароль не нужно.');
  const [,kind,code,extra]=parts;
  if (!window.crypto?.subtle) return message('Откройте в браузере','Скопируйте полную ссылку в адресную строку Chrome или Safari.');
  const decode=s=>Uint8Array.from(atob(s.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0));
  const encode=buf=>btoa(String.fromCharCode(...new Uint8Array(buf))).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
  const bytes=new TextEncoder();
  const keyOf=s=>crypto.subtle.importKey('raw',decode(s),'AES-GCM',false,['decrypt','encrypt']);
  function params(iv,label){return {name:'AES-GCM',iv,additionalData:bytes.encode('oxford-pilot-v1/'+label)};}
  async function unpack(raw,secret,label){
    const value=await crypto.subtle.decrypt(params(raw.slice(0,12),label),await keyOf(secret),raw.slice(12));
    return JSON.parse(new TextDecoder().decode(value));
  }
  let pack;
  try {
    const response=await fetch('./'+kind+'.bin',{cache:'no-store',credentials:'omit'});
    if (!response.ok) throw Error();
    pack=await unpack(new Uint8Array(await response.arrayBuffer()),code,kind);
    if(pack.kind!==kind) throw Error();
  } catch {
    return message('Не удалось открыть группу','Проверьте соединение и откройте последнюю ссылку целиком. В мессенджере выберите «Открыть в браузере».');
  }
  let incoming;
  try{
    if(extra) incoming=await unpack(decode(extra),code,'progress');
  }catch{
    return message('Ссылка на результат повреждена','Попросите прислать ссылку с результатом целиком.');
  }
  const adminKey=kind==='a'?code:pack.admin;
  async function makeLink(snapshot){
    const iv=crypto.getRandomValues(new Uint8Array(12));
    const cipher=await crypto.subtle.encrypt(params(iv,'progress'),await keyOf(adminKey),bytes.encode(JSON.stringify(snapshot)));
    const raw=new Uint8Array(12+cipher.byteLength);
    raw.set(iv);raw.set(new Uint8Array(cipher),12);
    return location.origin+location.pathname+'#a'+adminKey+'.'+encode(raw);
  }
  const style=document.createElement('style');style.textContent=pack.css;document.head.append(style);
  const blob=URL.createObjectURL(new Blob([pack.program],{type:'text/javascript'}));
  try{
    const app=await import(blob);
    await app.start({kind,incoming,makeLink,logo:pack.logo});
  }catch{
    if(document.querySelector('.welcome')) message('Обновите браузер','Откройте исходную ссылку в последней версии Chrome или Safari.');
    else document.body.textContent='Не удалось загрузить тест. Откройте ссылку повторно в браузере.';
  }finally{URL.revokeObjectURL(blob);}
})();
