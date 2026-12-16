(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const table = $('table'), snd = $('snd'), langButton = $('lang');
  const storage = {
    get(k) { try { return localStorage.getItem(k); } catch { return null; } },
    set(k,v) { try { localStorage.setItem(k,v); } catch {} }
  };
  const supported = value => value === 'ru' || value === 'en';
  const requested = new URLSearchParams(location.search).get('lang');
  let lang = supported(requested) ? requested : supported(storage.get('lang')) ? storage.get('lang') : navigator.language?.startsWith('ru') ? 'ru' : 'en';
  const words = {
    ru: { title: 'бумажки из японии', tab: 'япония — настя балашова', back: 'назад', home: 'на главную', cv:'резюме', telegram:'телеграм', lang:'ру', switch:'сменить язык', soundOn:'включить звук', soundOff:'выключить звук', paper:'лист', cover:'обложка', spread:'разворот, страницы 2 и 3', rear:'задняя обложка', openBook:'нажми, чтобы открыть', turnBook:'нажми на левую или правую страницу, чтобы закрыть', front:'лицевая сторона', reverse:'оборотная сторона', flip:'нажми, чтобы перевернуть', papers:'бумажки', controls:'управление', instructions:'нажмите на лист, чтобы перевернуть, или перетащите его. на клавиатуре: enter или пробел — переворот, стрелки — перемещение, shift и стрелки влево или вправо — поворот.' },
    en: { title: 'papers from japan', tab:'japan — nastya balashova', back:'back', home:'home', cv:'cv', telegram:'telegram', lang:'en', switch:'change language', soundOn:'enable sound', soundOff:'mute sound', paper:'sheet', cover:'front cover', spread:'spread, pages 2 and 3', rear:'back cover', openBook:'click to open', turnBook:'click the left or right page to close', front:'front side', reverse:'back side', flip:'click to flip', papers:'papers', controls:'controls', instructions:'click or tap a sheet to flip it, or drag to move it. keyboard: enter or space to flip, arrow keys to move, shift and left/right to rotate.' }
  };
  const label = (el, text) => { el.setAttribute('aria-label', text); el.title = text; };

  // Same saved preference and media engine as the rest of the portfolio.
  let soundOn = storage.get('sound') !== 'off', away = false;
  const audio = new SiteAudio({change: syncSound});
  const sharedAudio = '../assets/sounds/';
  const localAudio = 'assets/';
  const soundActive = () => soundOn && !away && !document.hidden;
  function syncSound() {
    const ready = soundOn && audio.ready, copy = words[lang];
    snd.setAttribute('aria-pressed', String(ready));
    label(snd, ready ? copy.soundOff : copy.soundOn);
  }
  function unlockSound(force = false) {
    if (soundActive() && (force || (!audio.ready && !audio.pending))) {
      audio.play(sharedAudio + 'unlock.wav', {retry: force});
    }
  }
  function playSound(file, volume = 1, common = false) {
    if (!soundActive()) return;
    audio.audio.volume = Math.max(.18, Math.min(1, volume));
    audio.play((common ? sharedAudio : localAudio) + file + '.wav');
  }
  function readSound() {
    const saved = storage.get('sound');
    if (saved !== null) soundOn = saved !== 'off';
    if (!soundOn) audio.pause({forget:true});
    else if (!audio.ready && !audio.pending) unlockSound(true);
    syncSound();
  }
  snd.addEventListener('click', () => {
    if (soundOn && audio.ready) {
      soundOn = false;
      storage.set('sound','off');
      audio.pause({forget:true});
    } else {
      soundOn = true;
      storage.set('sound','on');
      playSound('sound-on', .8, true);
    }
    syncSound();
  });
  function gesture(e) {
    if (!soundActive() || audio.ready || e.target?.closest?.('#snd,.paper')) return;
    unlockSound(true);
  }
  for(const name of ['pointerdown','click','keydown']) addEventListener(name,gesture,{capture:true,passive:true});
  addEventListener('storage',e=>{ if (e.key==='sound'||!e.key) readSound(); });

  // The desk contains actual two-sided scans, not placeholder papers.
  // One scale is shared by every artifact; the square card is 148 x 148 mm.
  const A4 = [255,255*297/210], A5 = [255*148/210,255], LAND = [255,255*148/210], SQ = [255*148/210,255*148/210];
  const specs = [
    {id:'day-1',day:1,x:.12,y:.25,mx:.25,my:.145,w:A4[0],h:A4[1],a:-9,tex:'paper-ivory',front:'kyoto-art-center-front.png',back:'kyoto-art-center-back.png',title:{ru:'афиша kyoto art center',en:'kyoto art center flyer'}},
    {id:'day-2',day:2,x:.33,y:.15,mx:.50,my:.30,w:LAND[0],h:LAND[1],a:8,tex:'paper-white',material:'card',flexibility:.38,front:'musica-front.png',back:'musica-back.png',title:{ru:'открытка musica',en:'musica postcard'}},
    {id:'day-3',day:3,x:.55,y:.24,mx:.75,my:.145,w:A4[0],h:A4[1],a:-8,tex:'paper-white',material:'booklet',flexibility:.7,booklet:{cover:'kyogen-cover.png',right:'kyogen-page-2.png',left:'kyogen-page-3.png',rear:'kyogen-back.png'},title:{ru:'буклет городского театра кёгэн',en:'kyoto city kyogen programme'}},
    {id:'day-4',day:4,x:.76,y:.19,mx:.16,my:.32,w:A5[0],h:A5[1],a:11,tex:'paper-ivory',material:'card',flexibility:.38,front:'kayoko-ueura-front.png',back:'kayoko-ueura-back.png',title:{ru:'открытка kayoko ueura',en:'kayoko ueura postcard'}},
    {id:'day-5',day:5,x:.90,y:.22,mx:.84,my:.32,w:A5[0],h:A5[1],a:-10,tex:'paper-white',material:'card',flexibility:.38,front:'akiko-yata-front.png',back:'akiko-yata-back.png',title:{ru:'открытка akiko yata',en:'akiko yata postcard'}},
    {id:'day-6',day:6,x:.32,y:.39,mx:.20,my:.48,w:LAND[0],h:LAND[1],a:6,tex:'paper-ivory',material:'card',flexibility:.38,front:'red-taxi-front.png',back:'red-taxi-back.png',title:{ru:'открытка красное такси / blur',en:'red taxi / blur postcard'}},
    {id:'day-7',day:7,x:.73,y:.43,mx:.78,my:.48,w:LAND[0],h:LAND[1],a:-6,tex:'paper-ivory',material:'card',flexibility:.38,front:'kojima-kaori-front.png',back:'kojima-kaori-back.png',title:{ru:'открытка kojima kaori',en:'kojima kaori postcard'}},
    {id:'day-8',day:8,x:.12,y:.57,mx:.49,my:.47,w:A5[0],h:A5[1],a:11,tex:'paper-ivory',material:'card',flexibility:.38,front:'emoto-hajime-front.png',back:'emoto-hajime-back.png',title:{ru:'открытка emoto hajime',en:'emoto hajime postcard'}},
    {id:'day-9',day:9,x:.45,y:.58,mx:.18,my:.64,w:A5[0],h:A5[1],a:-13,tex:'paper-ivory',material:'card',flexibility:.38,front:'kunst-arzt-abstract-front.png',back:'kunst-arzt-abstract-back.png',title:{ru:'открытка aoyama rei',en:'aoyama rei postcard'}},
    {id:'day-10',day:10,x:.61,y:.52,mx:.50,my:.64,w:LAND[0],h:LAND[1],a:9,tex:'paper-ivory',material:'card',flexibility:.38,front:'ibaraki-glow-front.png',back:'ibaraki-glow-back.png',title:{ru:'открытка glow',en:'glow postcard'}},
    {id:'day-11',day:11,x:.89,y:.54,mx:.83,my:.64,w:A5[0],h:A5[1],a:6,tex:'paper-ivory',material:'card',flexibility:.38,front:'la-chicca-flash-front.png',back:'la-chicca-flash-back.png',title:{ru:'открытка flash',en:'flash postcard'}},
    {id:'day-12',day:12,x:.13,y:.82,mx:.16,my:.79,w:A5[0],h:A5[1],a:-8,tex:'paper-ivory',material:'card',flexibility:.38,front:'art-spot-abstract-front.png',back:'art-spot-abstract-back.png',title:{ru:'открытка с чёрно-белой графикой',en:'monochrome graphic postcard'}},
    {id:'day-13',day:13,x:.30,y:.79,mx:.44,my:.79,w:A5[0],h:A5[1],a:10,tex:'paper-white',material:'card',flexibility:.38,front:'sweet-jpeg-front.png',back:'sweet-jpeg-back.png',title:{ru:'открытка sweet jpeg',en:'sweet jpeg postcard'}},
    {id:'day-14',day:14,x:.48,y:.83,mx:.78,my:.79,w:A5[0],h:A5[1],a:-9,tex:'paper-white',material:'card',flexibility:.38,front:'between-signals-front.png',back:'between-signals-back.png',title:{ru:'открытка between signals',en:'between signals postcard'}},
    {id:'day-15',day:15,x:.62,y:.82,mx:.16,my:.91,w:A5[0],h:A5[1],a:8,tex:'paper-white',material:'card',flexibility:.38,front:'art-marche-front.png',back:'art-marche-back.png',title:{ru:'открытка арт-маркет с котом',en:'art marché cat postcard'}},
    {id:'day-16',day:16,x:.77,y:.80,mx:.50,my:.92,w:SQ[0],h:SQ[1],a:-10,tex:'paper-ivory',material:'card',flexibility:.38,front:'kanamaru-front.png',back:'kanamaru-back.png',title:{ru:'квадратная открытка kanamaru',en:'kanamaru square postcard'}},
    {id:'day-17',day:17,x:.91,y:.82,mx:.84,my:.91,w:A5[0],h:A5[1],a:11,tex:'paper-ivory',material:'card',flexibility:.38,front:'heartwarming-animals-front.png',back:'heartwarming-animals-back.png',title:{ru:'открытка с животными',en:'heartwarming animals postcard'}},
    {"id":"theatre-trans","x":0.085,"y":0.15,"mx":0.14,"my":0.105,"w":255,"h":361,"a":-14,"tex":"paper-white","title":{"ru":"theatre trans","en":"theatre trans"},"front":"theatre-trans-front.webp","back":"theatre-trans-back.webp"},
    {"id":"summer-stage","x":0.223,"y":0.175,"mx":0.38,"my":0.105,"w":361,"h":255,"a":3,"tex":"paper-white","title":{"ru":"summer stage","en":"summer stage"},"front":"summer-stage-front.webp","back":"summer-stage-back.webp"},
    {"id":"fish-hotel","x":0.361,"y":0.2,"mx":0.62,"my":0.105,"w":180,"h":255,"a":-9,"tex":"paper-white","title":{"ru":"fish hotel","en":"fish hotel"},"front":"fish-hotel-front.webp","back":"fish-hotel-back.webp"},
    {"id":"lust","x":0.499,"y":0.15,"mx":0.86,"my":0.105,"w":255,"h":180,"a":8,"tex":"paper-white","title":{"ru":"lust","en":"lust"},"front":"lust-front.webp","back":"lust-back.webp"},
    {"id":"art-week-tokyo","x":0.637,"y":0.175,"mx":0.14,"my":0.235,"w":255,"h":361,"a":-4,"tex":"paper-white","title":{"ru":"art week tokyo","en":"art week tokyo"},"material":"booklet","flexibility":0.7,"booklet":{"cover":"art-week-tokyo-cover.webp","right":"art-week-tokyo-right.webp","left":"art-week-tokyo-left.webp","rear":"art-week-tokyo-rear.webp"}},
    {"id":"love-exhibition","x":0.775,"y":0.2,"mx":0.38,"my":0.235,"w":255,"h":361,"a":13,"tex":"paper-white","title":{"ru":"love exhibition","en":"love exhibition"},"front":"love-exhibition-front.webp","back":"love-exhibition-back.webp"},
    {"id":"kahnz","x":0.913,"y":0.15,"mx":0.62,"my":0.235,"w":180,"h":255,"a":1,"tex":"paper-white","title":{"ru":"kahnz","en":"kahnz"},"front":"kahnz-front.webp","back":"kahnz-back.webp"},
    {"id":"underground","x":0.085,"y":0.402,"mx":0.86,"my":0.235,"w":180,"h":255,"a":-11,"tex":"paper-white","title":{"ru":"underground","en":"underground"},"front":"underground-front.webp","back":"underground-back.webp"},
    {"id":"naked","x":0.223,"y":0.427,"mx":0.14,"my":0.365,"w":180,"h":255,"a":6,"tex":"paper-white","title":{"ru":"naked","en":"naked"},"front":"naked-front.webp","back":"naked-back.webp"},
    {"id":"moto-hagio","x":0.361,"y":0.377,"mx":0.38,"my":0.365,"w":255,"h":361,"a":-6,"tex":"paper-white","title":{"ru":"moto hagio","en":"moto hagio"},"material":"booklet","flexibility":0.7,"booklet":{"cover":"moto-hagio-cover.webp","right":"moto-hagio-right.webp","left":"moto-hagio-left.webp","rear":"moto-hagio-rear.webp"}},
    {"id":"red-stage","x":0.499,"y":0.402,"mx":0.62,"my":0.365,"w":180,"h":255,"a":11,"tex":"paper-white","title":{"ru":"red stage","en":"red stage"},"front":"red-stage-front.webp","back":"red-stage-back.webp"},
    {"id":"others","x":0.637,"y":0.427,"mx":0.86,"my":0.365,"w":255,"h":361,"a":-1,"tex":"paper-white","title":{"ru":"others","en":"others"},"front":"others-front.webp","back":"others-back.webp"},
    {"id":"alice","x":0.775,"y":0.377,"mx":0.14,"my":0.495,"w":255,"h":361,"a":-13,"tex":"paper-white","title":{"ru":"alice","en":"alice"},"front":"alice-front.webp","back":"alice-back.webp"},
    {"id":"floral-lightning","x":0.913,"y":0.402,"mx":0.38,"my":0.495,"w":255,"h":180,"a":4,"tex":"paper-white","title":{"ru":"floral lightning","en":"floral lightning"},"front":"floral-lightning-front.webp","back":"floral-lightning-back.webp"},
    {"id":"landscape","x":0.085,"y":0.654,"mx":0.62,"my":0.495,"w":180,"h":255,"a":-8,"tex":"paper-white","title":{"ru":"landscape","en":"landscape"},"front":"landscape-front.webp","back":"landscape-back.webp"},
    {"id":"kyoto-rising","x":0.223,"y":0.604,"mx":0.86,"my":0.495,"w":255,"h":361,"a":9,"tex":"paper-white","title":{"ru":"kyoto rising","en":"kyoto rising"},"front":"kyoto-rising-front.webp","back":"kyoto-rising-back.webp"},
    {"id":"solo-training","x":0.361,"y":0.629,"mx":0.14,"my":0.625,"w":255,"h":361,"a":-3,"tex":"paper-white","title":{"ru":"solo training","en":"solo training"},"front":"solo-training-1.webp","back":"solo-training-2.webp","pages":["solo-training-1.webp","solo-training-2.webp","solo-training-3.webp","solo-training-4.webp","solo-training-5.webp","solo-training-6.webp"]},
    {"id":"dots","x":0.499,"y":0.654,"mx":0.38,"my":0.625,"w":180,"h":255,"a":14,"tex":"paper-white","title":{"ru":"dots","en":"dots"},"front":"dots-front.webp","back":"dots-back.webp"},
    {"id":"circles","x":0.637,"y":0.604,"mx":0.62,"my":0.625,"w":180,"h":225,"a":2,"tex":"paper-white","title":{"ru":"circles","en":"circles"},"material":"card","flexibility":0.38,"front":"circles-front.webp","back":"circles-back.webp"},
    {"id":"giant","x":0.775,"y":0.629,"mx":0.86,"my":0.625,"w":180,"h":180,"a":-10,"tex":"paper-white","title":{"ru":"giant","en":"giant"},"material":"card","flexibility":0.38,"front":"giant-front.webp","back":"giant-back.webp"},
    {"id":"sss","x":0.913,"y":0.654,"mx":0.14,"my":0.755,"w":180,"h":255,"a":7,"tex":"paper-white","title":{"ru":"sss","en":"sss"},"front":"sss-front.webp","back":"sss-back.webp"},
    {"id":"five-stories","x":0.085,"y":0.831,"mx":0.38,"my":0.755,"w":180,"h":255,"a":-5,"tex":"paper-white","title":{"ru":"five stories","en":"five stories"},"front":"five-stories-front.webp","back":"five-stories-back.webp"},
    {"id":"type-study","x":0.223,"y":0.856,"mx":0.62,"my":0.755,"w":180,"h":255,"a":12,"tex":"paper-white","title":{"ru":"type study","en":"type study"},"front":"type-study-front.webp","back":"type-study-back.webp"},
    {"id":"ink-study","x":0.361,"y":0.881,"mx":0.86,"my":0.755,"w":180,"h":255,"a":0,"tex":"paper-white","title":{"ru":"ink study","en":"ink study"},"front":"ink-study-front.webp","back":"ink-study-back.webp"},
    {"id":"deer","x":0.499,"y":0.831,"mx":0.14,"my":0.885,"w":180,"h":255,"a":-12,"tex":"paper-white","title":{"ru":"deer","en":"deer"},"front":"deer-front.webp","back":"deer-back.webp"},
    {"id":"free-acting","x":0.637,"y":0.856,"mx":0.38,"my":0.885,"w":255,"h":361,"a":5,"tex":"paper-white","title":{"ru":"free acting","en":"free acting"},"front":"free-acting-cover.webp","back":"free-acting-right.webp","pages":["free-acting-cover.webp","free-acting-right.webp","free-acting-rear.webp"]},
  ];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (n,l,h) => Math.min(h,Math.max(l,n));
  let bounds = {left:0,top:0,width:0,height:0}, z = 0, active = null, frame = 0, lastTime = 0, interacted = false;
  let lastRustle = -Infinity, rustleIndex = 0;

  // Only visible covers need to load on arrival. The desk copies are
  // WebP at 1.6x the design size. Keep the original accessible for close-ups.
  const original = asset => 'assets/' + asset;
  const desk = asset => 'assets/desk/' + asset.replace(/\.png$/, '.webp');
  function detail(p) {
    if (p.flipped || p.pageIndex || p.bookState !== 'cover') return;
    const img = p.prints[0], src = original(p.spec.front || p.spec.booklet.cover);
    if (img.getAttribute('src') === src) return;
    img.onerror = () => { img.onerror = null; img.src = desk(p.spec.front || p.spec.booklet.cover); };
    img.src = src;
  }

  const papers = specs.map(spec => {
    const el = document.createElement('button');
    el.className = 'paper'; el.type='button'; el.id = spec.id;
    el.setAttribute('draggable','false');
    el.dataset.kind = spec.kind || 'plain'; el.dataset.edge = spec.edge || 'straight';
    el.dataset.stock = spec.tex.slice(6).replace('crumple', 'crumpled');
    el.dataset.material = spec.material || 'paper';
    el.dataset.side = 'front'; el.setAttribute('aria-pressed','false');
    const motion = document.createElement('span'); motion.className = 'paper-motion';
    const prints = [];
    const makeFace = (side, asset) => {
      const face = document.createElement('span'); face.className = 'paper-surface paper-' + side;
      if (asset) {
        const img = document.createElement('img'); img.className = 'paper-print';
        img.alt = ''; img.draggable = false; img.decoding = 'async';
        if (!prints.length) {
          img.onerror = () => { img.onerror = null; img.src = original(asset); };
          img.src = desk(asset);
        }
        prints.push(img);
        face.classList.add('has-print'); face.appendChild(img);
      }
      return face;
    };
    if (spec.booklet) {
      // Right-bound booklet: both leaves extend left from the spine when closed.
      // Turning the first leaf to the right reveals p2 (right) and p3 (left).
      el.dataset.booklet = 'cover'; el.dataset.turning = 'first';
      const stage = document.createElement('span'); stage.className = 'booklet-stage';
      for (const [which,front,back] of [
        ['first',spec.booklet.cover,spec.booklet.right],
        ['second',spec.booklet.left,spec.booklet.rear]
      ]) {
        const leaf = document.createElement('span'); leaf.className = 'booklet-leaf booklet-' + which;
        leaf.appendChild(makeFace('front',front)); leaf.appendChild(makeFace('back',back));
        stage.appendChild(leaf);
      }
      motion.appendChild(stage);
    } else {
      const turn = document.createElement('span'); turn.className = 'paper-turn';
      for (const side of ['front','back']) turn.appendChild(makeFace(side,spec[side]));
      motion.appendChild(turn);
    }
    el.appendChild(motion); table.appendChild(el);
    const p = {spec,el,prints,face:motion,x:0,y:0,w:0,h:0,pageW:0,angle:spec.a,rest:spec.a,vx:0,vy:0,bx:0,by:0,lift:1,sheen:0,z:++z,gliding:false,flipped:false,bookState:'cover',bookFrom:'cover'};
    el.style.zIndex=String(p.z);
    el.addEventListener('pointerdown',e=>grab(p,e));
    el.addEventListener('pointermove',move);
    el.addEventListener('pointerup',e=>release(e,false));
    el.addEventListener('pointercancel',e=>release(e,true));
    el.addEventListener('lostpointercapture',e=>release(e,true));
    el.addEventListener('keydown',e=>keyMove(p,e));
    el.addEventListener('click',e=>{ if (e.detail===0 && !active) flip(p); });
    return p;
  });

  // Keep completed collectibles visible above the empty sheets.
  for (const p of papers) if (p.spec.front || p.spec.booklet) { p.z = ++z; p.el.style.zIndex = String(p.z); }

  function describe(p) {
    const t = words[lang];
    const name = p.spec.title?.[lang] || (t.paper + (p.spec.day ? ' ' + p.spec.day : ''));
    if (p.spec.pages) {
      p.el.setAttribute('aria-label', name + ', ' + ((p.pageIndex || 0)+1) + ' / ' + p.spec.pages.length);
      p.el.title = lang === 'ru' ? 'следующая страница' : 'next page';
    } else if (p.spec.booklet) {
      p.el.setAttribute('aria-label', name + ', ' + t[p.bookState]);
      p.el.title = p.bookState === 'spread' ? t.turnBook : t.openBook;
    } else {
      p.el.setAttribute('aria-label', name + ', ' + (p.flipped ? t.reverse : t.front));
      p.el.title = t.flip;
    }
  }
  function sizePaper(p) {
    p.w = p.pageW * (p.spec.booklet && p.bookState === 'spread' ? 2 : 1);
    p.el.style.width = p.w.toFixed(2) + 'px';
    p.el.style.height = p.h.toFixed(2) + 'px';
    if (p.spec.booklet) p.el.style.setProperty('--page-width', p.pageW.toFixed(2) + 'px');
  }
  function fitBooklet(p) {
    if (!p.spec.booklet || p.bookState !== 'spread') return;
    const a = p.angle * Math.PI / 180;
    const rx = Math.min(bounds.width / 2, (Math.abs(Math.cos(a))*p.w + Math.abs(Math.sin(a))*p.h)/2 + 3);
    const ry = Math.min(bounds.height / 2, (Math.abs(Math.sin(a))*p.w + Math.abs(Math.cos(a))*p.h)/2 + 3);
    p.x = clamp(p.x,rx,bounds.width-rx); p.y = clamp(p.y,ry,bounds.height-ry);
  }
  function nextBookletState(p, side) {
    if (p.bookState !== 'spread') return 'spread';
    if (side) return side === 'left' ? 'rear' : 'cover';
    return p.bookFrom === 'cover' ? 'rear' : 'cover';
  }
  function turnBooklet(p, next) {
    const old = p.bookState;
    if (next === 'spread') p.bookFrom = old;
    p.el.dataset.turning = old === 'rear' || next === 'rear' ? 'second' : 'first';
    // Shift the visible centre while keeping the spine at the same place.
    const centers = {cover:-.5,spread:0,rear:.5};
    const delta = (centers[next] - centers[old]) * p.pageW, a = p.angle * Math.PI / 180;
    p.x += delta * Math.cos(a); p.y += delta * Math.sin(a);
    p.bookState = next; p.el.dataset.booklet = next;
    p.el.setAttribute('aria-pressed',String(next === 'spread'));
    sizePaper(p); contain(p); fitBooklet(p); paint(p);
  }
  // Decode the hidden side before starting the turn, including both halves
  // of a spread. This keeps the current page visible on slow connections.
  async function preparePrint(img, asset) {
    const src = asset.endsWith('.png') ? desk(asset) : original(asset);
    img.fetchPriority = 'high';
    img.onerror = null;
    if (img.getAttribute('src') !== src || (img.complete && !img.naturalWidth)) img.src = src;
    try { await img.decode(); }
    catch {
      if (img.complete && img.naturalWidth) return;
      if (src === original(asset)) throw new Error('Missing scan: ' + asset);
      img.src = original(asset);
      await img.decode();
    }
  }
  async function flip(p, side = null) {
    if (p.waiting) return;
    raise(p);
    const {booklet,pages,back} = p.spec, [frontImg,backImg,leftImg,rearImg] = p.prints;
    const next = booklet && nextBookletState(p,side);
    const page = pages && ((p.pageIndex || 0) + 1) % pages.length;
    p.waiting = true;
    p.el.setAttribute('aria-busy','true');
    playSound('paper-rustle-' + (1 + (rustleIndex++ % 2)), booklet ? .88 : .75);
    try {
      if (next === 'spread') await Promise.all([preparePrint(backImg,booklet.right),preparePrint(leftImg,booklet.left)]);
      else if (next === 'rear') await preparePrint(rearImg,booklet.rear);
      else if (pages) await preparePrint(p.flipped ? frontImg : backImg, pages[page]);
      else if (!booklet && !p.flipped) await preparePrint(backImg,back);
    } catch (error) {
      console.warn('Could not turn paper', error);
      return;
    } finally {
      p.waiting = false;
      p.el.removeAttribute('aria-busy');
    }
    if (booklet) turnBooklet(p,next);
    else {
      if (pages) p.pageIndex = page;
      p.flipped = !p.flipped;
      p.el.dataset.side = p.flipped ? 'back' : 'front';
      p.el.setAttribute('aria-pressed',String(p.flipped));
    }
    describe(p);
  }

  function translate() {
    const t = words[lang];
    document.documentElement.lang = lang; document.title = t.tab;
    $('title').textContent = t.title; $('instructions').textContent = t.instructions;
    label($('controls'),t.controls);
    $('back-label').textContent = t.back; label($('back'),t.home); $('back').href = '../?lang=' + lang;
    $('cv').textContent = t.cv; $('cv').href = '../assets/resume-' + lang + '.pdf';
    $('contact').textContent = t.telegram; langButton.textContent = t.lang; label(langButton,t.switch);
    for(const p of papers) describe(p);
    syncSound(); storage.set('lang',lang);
  }
  langButton.addEventListener('click',()=>{
    lang = lang === 'ru' ? 'en':'ru';
    const url = new URL(location.href); url.searchParams.set('lang',lang);
    try { history.replaceState(history.state,'',url); } catch {}
    translate();
    playSound(lang==='en'?'lang-up':'lang-down',.65,true);
  });

  function paint(p) {
    p.el.style.transform = 'translate3d(' + p.x.toFixed(2) + 'px,' + p.y.toFixed(2) + 'px,0) translate(-50%,-50%) rotate(' + p.angle.toFixed(2) + 'deg)';
    p.face.style.setProperty('--lift',p.lift.toFixed(3));
    p.face.style.setProperty('--bend-x',p.bx.toFixed(2)+'deg');
    p.face.style.setProperty('--bend-y',p.by.toFixed(2)+'deg');
    p.face.style.setProperty('--sheen',p.sheen.toFixed(3));
  }
  function contain(p) {
    // At least the centre of every sheet stays on the desk, even after a fling.
    const insetX = Math.min(45,bounds.width*.12), insetY = Math.min(45,bounds.height*.12);
    const x = clamp(p.x,insetX,Math.max(insetX,bounds.width-insetX));
    const y = clamp(p.y,insetY,Math.max(insetY,bounds.height-insetY));
    if(x!==p.x)p.vx*=-.23;
    if(y!==p.y)p.vy*=-.23;
    p.x=x;p.y=y;
  }
  function layout() {
    if(active) release({pointerId:active.id},true);
    const previous = bounds;
    bounds = table.getBoundingClientRect();
    const portrait = bounds.width < 700 || bounds.width / Math.max(1,bounds.height) < .83;
    const scale = portrait ? clamp(Math.min(bounds.width/720,bounds.height/780),.36,1.02)
                           : clamp(Math.min(bounds.width/1440,bounds.height/815),.38,1.38);
    for(const p of papers) {
      p.pageW=p.spec.w*scale;p.h=p.spec.h*scale;sizePaper(p);
      if(interacted&&previous.width&&previous.height) {
        p.x=p.x/previous.width*bounds.width; p.y=p.y/previous.height*bounds.height;
      } else {
        p.x=(portrait?p.spec.mx:p.spec.x)*bounds.width;
        p.y=(portrait?p.spec.my:p.spec.y)*bounds.height;
      }
      p.vx=p.vy=0; p.gliding=false; p.lift=1;p.bx=p.by=p.sheen=0; p.angle=p.rest; contain(p);fitBooklet(p);paint(p);
    }
  }
  function raise(p) {
    interacted=true;
    if(z>100000) {
      const sorted = [...papers].sort((a,b)=>a.z-b.z);
      z=0;for(const item of sorted){item.z=++z;item.el.style.zIndex=String(item.z);}
    }
    p.z=++z;p.el.style.zIndex=String(p.z);
  }

  function grab(p,e) {
    if(active||e.button!==0) return;
    const px=e.clientX-bounds.left,py=e.clientY-bounds.top;
    raise(p);
    p.gliding=false;p.vx=p.vy=0;p.rest=p.angle;
    p.el.classList.add('grabbed');
    const box=p.el.getBoundingClientRect();
    p.face.style.setProperty('--grip-x',clamp((e.clientX-box.left)/Math.max(1,box.width)*100,4,96)+'%');
    p.face.style.setProperty('--grip-y',clamp((e.clientY-box.top)/Math.max(1,box.height)*100,4,96)+'%');
    p.lift=reduced.matches?1:1+.04*(p.spec.flexibility ?? 1);p.sheen=reduced.matches?0:.13;
    active={paper:p,id:e.pointerId,offsetX:px-p.x,offsetY:py-p.y,lastX:px,lastY:py,startX:px,startY:py,dragged:false,time:e.timeStamp,dx:0,dy:0};
    try{p.el.setPointerCapture(e.pointerId);}catch{}
    p.el.focus({preventScroll:true});
    playSound('paper-lift',.85);
    lastRustle=performance.now();
    paint(p);
    e.preventDefault();
  }
  function move(e) {
    const a=active;if(!a||e.pointerId!==a.id)return;
    const p=a.paper,px=e.clientX-bounds.left,py=e.clientY-bounds.top;
    if (!a.dragged && Math.hypot(px-a.startX,py-a.startY) > 7) {
      a.dragged = true;
      detail(p);
    }
    if (!a.dragged) return;
    const dt=clamp(e.timeStamp-a.time,8,64),dx=px-a.lastX,dy=py-a.lastY;
    const vx=dx/dt,vy=dy/dt,speed=Math.hypot(vx,vy);
    const reversal=(dx*a.dx+dy*a.dy<0)&&(Math.hypot(a.dx,a.dy)>2)&&Math.hypot(dx,dy)>2;
    p.vx=clamp(p.vx*.48+vx*.52,-1.7,1.7);
    p.vy=clamp(p.vy*.48+vy*.52,-1.7,1.7);
    p.x=px-a.offsetX;p.y=py-a.offsetY;contain(p);
    if(!reduced.matches) {
      const flexibility = p.spec.flexibility ?? 1;
      p.bx=clamp(-vy*9+(reversal?Math.sign(dy||dx)*3:0),-15,15)*flexibility;
      p.by=clamp(vx*10+(reversal?Math.sign(dx||dy)*4:0),-15,15)*flexibility;
      p.angle=p.rest+clamp(vx*5-vy*2,-11,11)*(.65+.35*flexibility);
      p.sheen=clamp(.10+speed*.13+(reversal?.12:0),0,.38);
      animate();
    }
    const now=performance.now(),gap=reversal?125:speed>.75?170:300;
    if(speed>.10 && now-lastRustle>=gap) {
      lastRustle=now;
      playSound('paper-rustle-'+(1+(rustleIndex++%2)),clamp(.26+speed*.38+(reversal?.16:0),.26,1));
    }
    a.lastX=px;a.lastY=py;a.time=e.timeStamp;a.dx=dx;a.dy=dy;
    paint(p);e.preventDefault();
  }
  function release(e,cancelled=false) {
    const a=active;if(!a||e.pointerId!==a.id)return;
    const p=a.paper;active=null;
    try{if(p.el.hasPointerCapture(e.pointerId))p.el.releasePointerCapture(e.pointerId);}catch{}
    p.el.classList.remove('grabbed');
    if (!cancelled && !a.dragged && (typeof e.clientX !== 'number' || Math.hypot(e.clientX-bounds.left-a.startX,e.clientY-bounds.top-a.startY) <= 7)) {
      p.vx=p.vy=p.bx=p.by=p.sheen=0; p.lift=1; p.gliding=false; p.angle=p.rest;
      const aRad = p.angle * Math.PI / 180;
      const localX = (a.startX-p.x)*Math.cos(aRad) + (a.startY-p.y)*Math.sin(aRad);
      paint(p); flip(p,localX < 0 ? 'left' : 'right'); return;
    }
    if(cancelled||performance.now()-a.time>85||reduced.matches)p.vx=p.vy=0;
    p.rest=cancelled?p.angle:p.rest+clamp(p.vx*7-p.vy*3,-15,15);
    if(!cancelled) playSound('paper-drop',clamp(.45+Math.hypot(p.vx,p.vy)*.22,.45,.9));
    if(reduced.matches||cancelled) {
      p.angle=p.rest;p.lift=1;p.bx=p.by=p.sheen=0;p.gliding=false;paint(p);
    } else {p.gliding=true;animate();}
  }
  function animate() {
    if(!frame){lastTime=performance.now();frame=requestAnimationFrame(step);}
  }
  function step(now) {
    frame=0;const dt=clamp(now-lastTime,0,34);lastTime=now;
    // A stationary pointer needs no frames after the paper has relaxed.
    let more=Boolean(active?.dragged && !reduced.matches);
    if(more && now-active.time>45){
      const p=active.paper,spring=Math.exp(-dt/105);
      p.bx*=spring;p.by*=spring;p.sheen=.13+(p.sheen-.13)*spring;
      p.angle=p.rest+(p.angle-p.rest)*spring;
      if(Math.abs(p.bx)+Math.abs(p.by)+Math.abs(p.angle-p.rest)<.03 && Math.abs(p.sheen-.13)<.001){
        p.bx=p.by=0;p.angle=p.rest;p.sheen=.13;more=false;
      }
      paint(p);
    }
    for(const p of papers) {
      if(!p.gliding)continue;
      p.x+=p.vx*dt;p.y+=p.vy*dt;contain(p);
      const friction=Math.exp(-dt/145),spring=Math.exp(-dt/90);
      p.vx*=friction;p.vy*=friction;p.bx*=spring;p.by*=spring;p.sheen*=spring;
      p.angle=p.rest+(p.angle-p.rest)*spring;p.lift=1+(p.lift-1)*spring;
      const settled=Math.hypot(p.vx,p.vy)<.012&&Math.abs(p.angle-p.rest)<.08&&Math.abs(p.bx)+Math.abs(p.by)<.1&&Math.abs(p.lift-1)<.001;
      if(settled){p.gliding=false;p.vx=p.vy=p.bx=p.by=p.sheen=0;p.lift=1;p.angle=p.rest;}
      else more=true;
      paint(p);
    }
    if(more&&!document.hidden)frame=requestAnimationFrame(step);
  }
  function keyMove(p,e) {
    if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;
    if(active)return;
    e.preventDefault();raise(p);detail(p);p.gliding=false;p.vx=p.vy=0;
    if(e.shiftKey&&(e.key==='ArrowLeft'||e.key==='ArrowRight'))p.angle=p.rest+=e.key==='ArrowLeft'?-5:5;
    else {
      p.x+=e.key==='ArrowLeft'?-18:e.key==='ArrowRight'?18:0;
      p.y+=e.key==='ArrowUp'?-18:e.key==='ArrowDown'?18:0;
    }
    contain(p);paint(p);
    const now=performance.now();if(now-lastRustle>180){lastRustle=now;playSound('paper-rustle-'+(1+(rustleIndex++%2)),.48);}
  }
  function stopMotion(){
    if(active)release({pointerId:active.id},true);
    if(frame)cancelAnimationFrame(frame);frame=0;
    for(const p of papers){if(p.gliding){p.gliding=false;p.vx=p.vy=p.bx=p.by=p.sheen=0;p.lift=1;p.angle=p.rest;paint(p);}}
  }
  function route(){
    const id=location.hash.slice(1);const p=papers.find(item=>item.spec.id===id);
    if(p){raise(p);detail(p);p.x=bounds.width*.50;p.y=bounds.height*.50;contain(p);paint(p);}
  }

  addEventListener('resize',layout,{passive:true});
  addEventListener('hashchange',route);
  reduced.addEventListener?.('change',()=>{if(reduced.matches)stopMotion();});
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){stopMotion();audio.pause({forget:true});}
    else if(!away){readSound();unlockSound();}
  });
  addEventListener('pagehide',()=>{away=true;stopMotion();audio.pause({forget:true});});
  addEventListener('pageshow',()=>{away=false;readSound();unlockSound();});
  layout();translate();route();readSound();unlockSound();
})();
