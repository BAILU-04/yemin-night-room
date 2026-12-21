(() => {
  const root=document.documentElement, qs=new URLSearchParams(location.search);
  const siteBase=new URL('./',document.currentScript?.src||location.href), siteURL=path=>new URL(path,siteBase).href;
  const BM=window.__BM={page:'home',everywhere:false,tvPosts:true,assetBase:siteURL('scene/'),pageAt:()=>'',aboutHref:siteURL('?reading=1#about'),postsHref:siteURL('?reading=1#posts')};
  BM.openGallery=()=>{location.href=siteURL('gallery.html');};
  document.addEventListener('yemin:gallery',BM.openGallery);
  let css;
  const sheet=(href)=>{const l=document.createElement('link');l.rel='stylesheet';l.href=href;document.head.append(l);return l;};
  BM.plain=()=>{root.classList.remove('bm-scene','bm-desktop');if(css)css.disabled=true;document.getElementById('bm-root').replaceChildren();for(const p of ['posts.css','flat.css','home.css'])sheet(siteURL(p));document.querySelector('.bm-fallback').style.display='block';if(location.hash)requestAnimationFrame(()=>document.querySelector(location.hash)?.scrollIntoView());return true;};
  let reading=qs.has('reading')||qs.has('plain');
  try{if(qs.has('room'))localStorage.removeItem('yemin.view');else reading ||= localStorage.getItem('yemin.view')==='reading';if(qs.has('reading'))localStorage.setItem('yemin.view','reading');}catch{}
  if(reading||!window.WebGL2RenderingContext){BM.plain();return;}
  css=sheet(siteURL('scene/desktop.css'));
  let mounted=false;const mount=()=>{if(mounted)return;mounted=true;root.classList.add('bm-scene','bm-desktop');
  document.getElementById('bm-root').append(document.getElementById('bm-desktop').content.cloneNode(true));
  const boot=document.createElement('script');boot.src=siteURL('scene/boot.js');boot.onload=()=>{const scene=document.createElement('script');scene.type='module';scene.src=siteURL('scene/desktop.js');scene.onerror=()=>BM.plain();document.body.append(scene);};document.body.append(boot);};
  css.onload=mount;css.onerror=()=>BM.plain();if(css.sheet)mount();
  const titles={home:'创作房间',about:'关于我',work:'作品',posts:'项目文档',online:'找到我'};
  addEventListener('hashchange',()=>{document.title='BAILU / 柴佳丽 — '+(titles[location.hash.slice(1)]||titles.home);});
})();