// Built by ghost-theme/build.py from vhs-tv sources. Do not edit here.

// The loading display (Felix, 02:58Z: "Do we need a loading indicator?"; 04:42Z: the tape counter it showed until v28 didn't
// read as progress, so now it's a bar and a percentage; 28 Sep 01:47Z: "i like 1 on the tv with the still on"). It plays on
// the TV in the loading still and comes up with the still; with no still (.free: a screen glowing on its own in the middle)
// only if the room takes more than a second. It says 100% only once the room is there, and then stays up until the first
// click lets the room in (#gl.loaded; the page's gate, Felix 23:00Z). As the room fades in, static takes the picture off the
// TV (.out; a screen on its own switches off) and it goes; when the scene can't load, it fades.
// What it counts (v55; Felix, 27 Sep 21:31Z: people thought it was stuck at 51%, then it jumped to 100%; 22:19Z, of v54:
// "kinda goes to 75 before jumping to 100"). Up to 80%, what the room has asked for since this script ran and got, against
// what it fetches before it's built (LOAD_BYTES, unpacked, on a desktop: tv/fast/probe_osd54.cjs), from any host (the Ghost
// theme's big files come from another one; the page around the room there fetches 3 MB of its own scripts first, which don't
// count), with the scene's geometry counted as it streams in (loadScene feeds it to __osdFeed), then the textures the scene
// asks for as it's parsed (a fifth of the bytes). A host that won't say how big its files are (no Timing-Allow-Origin) counts
// an average file's worth for each. The rest of the bar is the work after the downloads, in steps the page reports
// (__osdStep, from osdPaint): 80% once the scene has parsed (the room is built next), 87% once it's built (its shaders
// compile), 94% once they have (the room's first frame next), 100% once the room is in; step 1, the geometry is in, has no
// share of its own (its textures come next). Building the room and drawing it the first time keep the page from drawing
// anything else, so a step's promise settles only once the display has drawn it, and the page waits for that before it goes
// on (WAIT at most: a hidden tab or a page too busy to draw shows it at once). v54's bar eased a long way behind its count on
// a fast line, sat there while the page built the room and drew it, and next drew 100%. Between the steps the bar keeps
// moving: it runs a little ahead, slower and slower, so a big file on its way doesn't read as stuck, and it never runs past a
// step that hasn't happened. After a stretch without frames it catches up over a few (STEP a frame at most), not in one jump.
(()=>{ const el=document.getElementById("osd"), pc=el&&el.querySelector(".pc"), bar=el&&el.querySelector(".bar i"); if(!pc||!bar) return;
  // (LOAD_BYTES: v80 adds the cassette player's own model and maps, gl/wm*.json and bake/wm_*.jpg, 2.6 MB)
  // (LOAD_BYTES: v81 adds the floppy disks' own model and maps, gl/fl*.json and bake/fl_*.jpg, 1.6 MB)
  // (LOAD_BYTES: the heater's own model and maps, gl/ht*.json and bake/ht_*.jpg, 0.9 MB)
  // (LOAD_BYTES: the floorboards' own pictures, floor/boards.jpg and floor/relief.jpg, 0.8 MB)
  const LOAD_BYTES=37.33e6, FILE=130e3, SEGS=20, DL=.8, STEPS=[0,0,.8,.87,.94], STEP=.04, WAIT=300;
  let got=0, streamed=0, step=0, shown=0, on=false, fin=false, text="0%", waits=[], last=performance.now(); const t0=last;
  // the loading still, asked for now, next to the room's first files, and shown as soon as it's in: the page's own request
  // only goes once its scripts are in, often seconds later on a phone (the page asks for the same image then, from the
  // cache, and takes it away where the room doesn't open at home). The display waits up to WAIT_STILL for it. The page it
  // opens: the #hash, or in the Ghost theme the page its URL stands for (__BM.pageAt, as the theme's BM_HASH); the still's
  // folder: the page's, or the theme's scene files (this script is its boot.js there, next to them, or they're on another
  // host: __BM.assetBase)
  const at=location.hash.slice(1)||(window.__BM&&window.__BM.pageAt?window.__BM.pageAt(location.pathname):""), WAIT_STILL=1500,
    want=!navigator.connection?.saveData;   // A fresh personalized loading snapshot may be supplied after visual QA.
  if(want){ const im=new Image(), src=document.currentScript?.src; im.fetchPriority="high"; im.decoding="async";
    im.onload=()=>{ const s=document.getElementById("still"), gl=document.getElementById("gl"); if(s&&!fin&&!gl?.classList.contains("ready")){ s.style.backgroundImage=`url("${im.src}")`; s.classList.add("on"); } };
    im.src=(window.__BM?.assetBase||(src?new URL("./",src).href:"./"))+"tex/loading.jpg"; }
  // the screen's grain, and its static as the room comes in: a tile of grey noise, made once
  try{ const c=document.createElement("canvas"); c.width=c.height=128; const g=c.getContext("2d"), im=g.createImageData(128,128); let s=20260928;
    for(let i=0;i<im.data.length;i+=4){ s=s*16807%2147483647; im.data[i]=im.data[i+1]=im.data[i+2]=s/2147483647*256|0; im.data[i+3]=255; }
    g.putImageData(im,0,0); el.style.setProperty("--noise",`url("${c.toDataURL()}")`); }catch(e){}
  // the screen on the TV's glass in the still, which is seen a little from the left and above, and so is no rectangle: its
  // corners (still px: top left, top right, bottom right, bottom left, where the glass's edges, fitted to it, meet, half a
  // pixel or so outside them). The screen, a box of BOX (left, top, width, height in still px, as the style's .tv-scr), is
  // drawn onto them in perspective (--warp: the box onto the unit square, then that onto the corners, Heckbert's), worked
  // out again when the window changes (one pixel of the still: the display's height/1066)
  const Q=[[1096.7,477],[1407.97,473.4],[1406.58,702.48],[1099.29,710.4]], BOX=[1098,475.2,309.3,231.2];
  let warpK=0;
  const warp=()=>{ const k=el.getBoundingClientRect().height/1066; if(!k||k===warpK) return; warpK=k; const W=BOX[2]*k, H=BOX[3]*k,
      [[x0,y0],[x1,y1],[x2,y2],[x3,y3]]=Q.map(([x,y])=>[(x-BOX[0])*k-W/2,(y-BOX[1])*k-H/2]),   // (from the box's middle, the transform's origin)
      sx=x0-x1+x2-x3, sy=y0-y1+y2-y3, dx1=x1-x2, dx2=x3-x2, dy1=y1-y2, dy2=y3-y2, den=dx1*dy2-dx2*dy1,
      g=(sx*dy2-dx2*sy)/den, h=(dx1*sy-sx*dy1)/den, a=x1-x0+g*x1, b=x3-x0+h*x3, d=y1-y0+g*y1, e=y3-y0+h*y3;
    el.style.setProperty("--warp",`matrix3d(${[a/W,d/W,0,g/W, b/H,e/H,0,h/H, 0,0,1,0, (a+b)/2+x0,(d+e)/2+y0,0,(g+h)/2+1].map(v=>+v.toFixed(9)).join(",")})`); };
  warp(); addEventListener("resize",warp);
  window.__osdFeed=n=>{ streamed+=n; };
  // (a step's promise settles in a task after the frame that drew it, or WAIT ms on, when it's shown at once)
  const settle=()=>{ const now=performance.now(); waits=waits.filter(w=>{ if(shown<w.v&&now<w.t) return true; if(shown<w.v&&!fin){ shown=w.v; show(shown); } setTimeout(w.r,0); return false; }); };
  window.__osdStep=n=>new Promise(r=>{ n=Math.max(0,Math.min(4,n|0)); step=Math.max(step,n); const h=document.hidden; waits.push({v:STEPS[n],r,t:h?0:performance.now()+WAIT}); setTimeout(settle,h?0:WAIT+5); });
  try{ new PerformanceObserver(l=>{ for(const e of l.getEntries()) if(e.startTime>=t0&&!/\/gl\/bin\d+\.json(\?|$)/.test(e.name)) got+=e.decodedBodySize||FILE; }).observe({type:"resource"}); }catch(e){}
  const show=v=>{ const t=Math.floor(v*100)+"%"; if(t===text) return; pc.textContent=text=t; bar.style.width=Math.floor(v*SEGS+1e-6)*100/SEGS+"%"; };
  (function tick(now){
    const gl=document.getElementById("gl"), err=document.getElementById("err"), done=gl&&gl.classList.contains("ready"), inside=!!gl&&gl.classList.contains("loaded"),
      still=document.getElementById("still"), lit=!!still&&still.classList.contains("on");
    if(done||err&&!err.hidden){ fin=true; if(done) show(1); for(const w of waits) setTimeout(w.r,0); waits=[]; removeEventListener("resize",warp);
      if(done&&on){ el.classList.add("out"); still?.classList.add("out"); setTimeout(()=>el.remove(),1000); } else { el.classList.remove("on"); setTimeout(()=>el.remove(),600); } return; }
    // lo: where the count and the steps put the bar; hi: as far as it may run ahead (in, and waiting for the click: 100%, at
    // once, with its CLICK TO ENTER)
    const dt=Math.min(.5,Math.max(0,now-last)/1000), lo=inside?1:Math.max(DL*Math.min(1,(streamed+got)/LOAD_BYTES),STEPS[step]),
      hi=inside?1:step>3?.99:step>1?STEPS[step+1]-.01:Math.min(DL,lo+.03); last=now;
    shown=inside?1:shown<lo?Math.min(lo,shown+Math.min(STEP,Math.max(.6,(lo-shown)*10)*dt)):shown+Math.max(0,hi-shown)*(1-Math.exp(-dt/1.2)); show(shown); settle();
    if(!on&&(inside||lit||now-t0>(want&&still?WAIT_STILL:1000))){ on=true; el.classList.toggle("free",!lit); el.classList.add("on"); }
    else if(on&&el.classList.contains("free")===lit){ el.classList.add("glide"); el.classList.toggle("free",!lit); }   // (the still came late, or went)
    requestAnimationFrame(tick);
  })(t0);
})();


// LITE (Felix, 16 Oct: by the sound button, first as READING VIEW; then "let's go with Lite", with the page icon, and "we should
// show a confirmation dialog", in his words): the static site, the same pages without the room (/?reading=1: the Ghost theme's;
// it remembers the choice and gives its pages a way back). From About it opens the static About page (the theme sends /#about
// there). It sits left of the sound button; on a phone the touch layer moves that to the top bar (touch/touch.js), and LITE
// follows it there as its icon. A click asks first, in a card of the room's own (never the browser's confirm()): GO TO LITE
// goes; STAY, Esc or a click off the card stay. A click with a modifier, a middle click or a long press keep the real link: a
// new tab or window goes straight there. It shows with the other pills from the first frame, wherever the room does (v77;
// until v76 only where the room's module saw the theme's __BM.plain, ~2 s after the others: "Don't do this check dude, that's
// bad"), so its card's script follows its markup, before the module (in the theme: boot.js), and the card works from then on
(()=>{ const $=s=>document.querySelector(s), readBtn=$("#reading"), liteBox=$("#lite"), soundBtn=$("#sound"); if(!readBtn||!liteBox) return;
  const liteOpen=()=>!liteBox.hidden, goBtn=$("#liteGo"), stayBtn=$("#liteStay"), card=liteBox.firstElementChild;
  // the page it opens from: the room's, or before the room is up, the one the URL stands for (#about; in the theme, its path)
  const page=()=>window.__scene?.state?.page??(location.hash.slice(1)||window.__BM?.pageAt?.(location.pathname)||"");
  const to=()=>{ readBtn.href=goBtn.href=new URL("?reading=1",document.baseURI).href+(page()==="about"?"#about":""); };   // (before a click, a middle click or a long press)
  const place=()=>{ const r=readBtn.getBoundingClientRect(), row=readBtn.parentElement.getBoundingClientRect(), up=r.top>innerHeight/2;   // over the pills, or under the top bar
    card.style.top=up?"auto":Math.round(r.bottom+10)+"px"; card.style.bottom=up?Math.round(innerHeight-r.top+10)+"px":"auto";
    card.style.right=Math.max(12,Math.round(innerWidth-row.right))+"px"; };
  // While the card is up the room's loading waits (__liteHold: the room is built in steps and checks between them), so the
  // page is free to answer the card and GO LO-FI goes at once (Felix, 17 Oct: "the lo-fi button doesn't work until the room is
  // fully loaded"). STAY, Esc or a click off the card let it go on, and so does coming back to the page (pageshow): leaving it
  // puts the card away (pagehide) and keeps the room waiting. A press made before the card was up (it waited on a page busy
  // building the room, as a second click on LO-FI would) is no answer to it: it neither closes the card nor goes.
  let upT=0; const held=[], goOn=()=>{ for(const r of held.splice(0)) r(); }, fresh=e=>!(e.timeStamp<upT);
  window.__liteHold=()=>liteOpen()?new Promise(r=>held.push(r)):null;
  const shut=(back=true)=>{ if(!liteOpen()) return; liteBox.hidden=true; document.body.classList.remove("liteup"); removeEventListener("resize",place); if(back){ goOn(); try{ readBtn.focus({preventScroll:true}); }catch{} } };
  readBtn.addEventListener("pointerdown",to); readBtn.addEventListener("focus",to);
  readBtn.onclick=e=>{ e.stopPropagation(); to(); if(e.button||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey) return;   // (a new tab or window: straight there)
    e.preventDefault(); upT=performance.now(); liteBox.hidden=false; document.body.classList.add("liteup"); place(); addEventListener("resize",place); try{ goBtn.focus({preventScroll:true}); }catch{} };
  goBtn.onclick=e=>{ e.stopPropagation(); if(!fresh(e)) e.preventDefault(); }; stayBtn.onclick=e=>{ e.stopPropagation(); if(fresh(e)) shut(); };
  liteBox.addEventListener("click",e=>{ e.stopPropagation(); if(!card.contains(e.target)&&fresh(e)) shut(); });   // a click off the card closes it, and does nothing else
  // while it's up the keys are its own (this comes before the room's own listeners): Esc closes it (before the room's Esc: the
  // desk, the PC, home), Tab goes between its two buttons, Enter or Space presses the one in focus (GO TO LITE first; a link
  // takes no Space of its own, so it's pressed here), and the room's keys wait. The browser's own still work: F1-F12, and any
  // key with Ctrl, Cmd or Alt
  addEventListener("keydown",e=>{ if(!liteOpen()) return; e.stopImmediatePropagation();
    if(e.key==="Escape"){ e.preventDefault(); shut(); }
    else if(e.key==="Tab"){ e.preventDefault(); (document.activeElement===goBtn?stayBtn:goBtn).focus(); }
    else if(e.key===" "&&e.target===goBtn){ e.preventDefault(); if(!e.repeat) goBtn.click(); }
    else if(!(card.contains(e.target)&&(e.key==="Enter"||e.key===" "))&&!/^F\d+$/.test(e.key)&&!e.ctrlKey&&!e.metaKey&&!e.altKey) e.preventDefault(); },true);
  addEventListener("pagehide",()=>shut(false)); addEventListener("pageshow",()=>{ if(!liteOpen()) goOn(); });   // (gone to the lite site: back here, the card isn't up and the room goes on)
  const mo=new MutationObserver(()=>{ if(soundBtn?.parentNode&&readBtn.nextElementSibling!==soundBtn) soundBtn.before(readBtn); });
  for(const el of [$(".hud.top"),$(".ctl .btns")]) if(el) mo.observe(el,{childList:true});
})();
