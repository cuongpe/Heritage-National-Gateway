import { CONFIG, DISHES, ARTICLES } from './config.js';
const $=(sel,root=document)=>root.querySelector(sel);
const $$=(sel,root=document)=>[...root.querySelectorAll(sel)];
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const mobile=matchMedia('(max-width:760px)');
const apple='<svg aria-hidden="true" viewBox="0 0 24 26" fill="currentColor"><path d="M17 6c-1.5 0-2.9.9-4.1.9-1.3 0-2.6-.8-4-.8C5.9 6.1 3 8.5 3 13c0 4.9 3.4 10 5.6 10 1.2 0 2-.6 3.7-.6 1.6 0 2.3.6 3.6.6 2.2 0 4.4-3.7 5.1-6-3.7-1.5-4.3-5.9-.9-8-1.1-1.9-2.8-3-3.1-3zM13 5c1.9 0 4-2 4-4-2.2.3-4.2 2.2-4 4z"/></svg>';
const google='<svg aria-hidden="true" viewBox="0 0 24 26"><path fill="#34a853" d="M2 2v22l12-11z"/><path fill="#4285f4" d="M2 2l16 8-4 3z"/><path fill="#fbbc04" d="M18 10l4 2q2 1 0 2l-4 2-4-3z"/><path fill="#ea4335" d="M2 24l16-8-4-3z"/></svg>';
$$('[data-stores]').forEach(el=>el.innerHTML='<a class="store" href="'+CONFIG.ios+'" target="_blank" rel="noopener">'+apple+'<span><small>Download on the</small><b>App Store</b></span></a><a class="store" href="'+CONFIG.android+'" target="_blank" rel="noopener">'+google+'<span><small>GET IT ON</small><b>Google Play</b></span></a>');
$$('[data-url]').forEach(el=>el.href=CONFIG[el.dataset.url]);
const qrAssets={ios:'/haiphong/assets/qr-ios.svg',android:'/haiphong/assets/qr-android.svg'};
$$('[data-qr]').forEach(el=>{
  if(!CONFIG.qrAvailable){el.hidden=true;return;}
  const show=(platform)=>{
    $('[data-qr-image]',el).innerHTML='<a href="'+CONFIG[platform]+'" target="_blank" rel="noopener"><img src="'+qrAssets[platform]+'" alt="Mã QR tải Smart Hải Phòng '+(platform==='ios'?'trên App Store':'trên Google Play')+'" width="90" height="90"></a>';
    $$('[data-qr-platform]',el).forEach(b=>{const yes=b.dataset.qrPlatform===platform;b.classList.toggle('active',yes);b.setAttribute('aria-pressed',String(yes));});
  };
  $$('[data-qr-platform]',el).forEach(b=>b.addEventListener('click',()=>show(b.dataset.qrPlatform)));
  show('ios');
});
const download=$('#download-dialog'),article=$('#article-dialog');
$$('.download-trigger').forEach(b=>b.addEventListener('click',()=>download.showModal()));
$$('dialog').forEach(d=>{$('.dialog-close',d).addEventListener('click',()=>d.close());d.addEventListener('click',e=>{if(e.target===d)d.close();});});
const menu=$('.menu-toggle'),mobileNav=$('.mobile-nav');
function setMenu(open,restoreFocus=false){
  mobileNav.hidden=!open;menu.setAttribute('aria-expanded',String(open));
  menu.setAttribute('aria-label',open?'Đóng menu':'Mở menu');menu.textContent=open?'×':'☰';
  if(restoreFocus)menu.focus();
}
menu.addEventListener('click',()=>setMenu(mobileNav.hidden));
$$('a,button',mobileNav).forEach(a=>a.addEventListener('click',()=>setMenu(false)));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!mobileNav.hidden)setMenu(false,true);});
document.addEventListener('click',e=>{if(!mobileNav.hidden&&!mobileNav.contains(e.target)&&!menu.contains(e.target))setMenu(false);});

if ($('#food-map')) initLanding();
if ($('[data-cinema]')) initStory();

function initLanding() {
  const img=(dish)=>'/haiphong/assets/'+dish.id+'.jpg';
  const dishes=$('[data-dishes]'),filters=$('[data-filters]'),list=$('[data-map-list]'),markers=$('[data-markers]'),search=$('#search-food'),results=$('[data-results]'),selection=$('[data-map-selection]'),mapShell=$('.map-shell'),stage=$('[data-map-stage]');
  const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d');
  let category='all',selected=null,zoom=1,expanded=false;
  const imageMarkup=(dish,cls='')=>'<img '+(cls?'class="'+cls+'" ':'')+'src="'+img(dish)+'" alt="'+dish.name+'" width="512" height="512" loading="lazy">';
  dishes.innerHTML=DISHES.map(d=>'<button class="dish-card" data-dish="'+d.id+'"><div class="dish-photo">'+imageMarkup(d)+'</div><h3>'+d.name+'</h3><p>Khám phá trên Food Map</p></button>').join('');
  filters.innerHTML=[{id:'all',name:'Tất cả'},...DISHES].map(d=>'<button class="filter-chip" data-filter="'+d.id+'" aria-pressed="false">'+d.name+'</button>').join('');
  function showSelection(){
    const d=DISHES.find(v=>v.id===selected);
    selection.hidden=!d;
    selection.innerHTML=d?imageMarkup(d)+'<div><h3>'+d.name+'</h3><p>'+d.district+' · Điểm mẫu</p><p>'+d.description+'</p></div><button class="close-selection" aria-label="Đóng thông tin">×</button>':'';
    if(d)$('.close-selection',selection).onclick=()=>{selected=null;render();};
  }
  function render(){
    const query=norm(search.value.trim());
    const visible=DISHES.filter(d=>(category==='all'||category===d.id)&&norm(d.name+' '+d.district+' '+d.description).includes(query));
    if(!visible.some(d=>d.id===selected))selected=null;
    $$('[data-filter]').forEach(b=>{const active=b.dataset.filter===category;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active));});
    results.textContent=visible.length+' điểm minh hoạ';
    list.innerHTML=visible.length?visible.map(d=>'<button class="poi '+(d.id===selected?'active':'')+'" data-select="'+d.id+'">'+imageMarkup(d)+'<div><h3>'+d.name+'</h3><p>'+d.district+' · Điểm mẫu</p><b>Chi tiết</b></div></button>').join(''):'<p>Không có món phù hợp. Thử từ khóa khác.</p>';
    markers.innerHTML=visible.map(d=>'<button class="marker '+(d.id===selected?'active':'')+'" style="left:'+d.x+'%;top:'+d.y+'%" data-select="'+d.id+'" aria-label="'+d.name+' – vị trí minh hoạ"><span>'+String(DISHES.indexOf(d)+1)+'</span></button>').join('');
    $$('[data-select]').forEach(b=>b.addEventListener('click',()=>{selected=b.dataset.select;render();}));
    showSelection();
  }
  function filter(id,scroll=false){
    category=id;selected=null;search.value='';render();
    const chip = $('.filter-chip.active');
    if (chip) filters.scrollLeft = chip.offsetLeft - filters.offsetLeft - 8;
    if(scroll) {
      const map = $('#food-map');
      map.focus({preventScroll:true});
      map.scrollIntoView({behavior:reduced.matches?'instant':'smooth'});
    }
  }
  $$('[data-dish]').forEach(b=>b.addEventListener('click',e=>{e.preventDefault();filter(b.dataset.dish,true);}));
  $$('[data-filter]').forEach(b=>b.addEventListener('click',()=>filter(b.dataset.filter)));
  search.addEventListener('input',render);
  function setZoom(v){zoom=Math.max(1,Math.min(1.8,v));stage.style.transform='scale('+zoom+')';}
  function setExpanded(next){expanded=next;mapShell.classList.toggle('expanded',next);document.body.classList.toggle('map-expanded',next);const b=$('[data-map-action="expand"]');b.setAttribute('aria-label',next?'Thu nhỏ bản đồ':'Mở rộng bản đồ');b.textContent=next?'×':'⛶';}
  $$('[data-map-action]').forEach(b=>b.addEventListener('click',()=>{
    switch(b.dataset.mapAction){case 'zoom-in':setZoom(zoom+.2);break;case 'zoom-out':setZoom(zoom-.2);break;case 'locate':setZoom(1);filter('all');break;case 'expand':setExpanded(!expanded);break;}
  }));
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&expanded)setExpanded(false);});
  const dish = new URLSearchParams(location.search).get('dish');
  if (DISHES.some(item => item.id === dish)) filter(dish);
  else render();
  function legacyStoryLink() {
    if (location.hash === '#story') location.replace($('.story-hero').href);
  }
  legacyStoryLink();
  window.addEventListener('hashchange', legacyStoryLink);
  $$('[data-article]').forEach(b=>b.addEventListener('click',()=>{
    const a=ARTICLES[b.dataset.article];
    $('[data-article-content]').innerHTML='<img src="/haiphong/assets/'+a.img+'.jpg" alt="" width="512" height="512"><p class="kicker">'+a.kicker+'</p><h2>'+a.title+'</h2><p>'+a.intro+'</p>'+a.sections.map(([h,p])=>'<h3>'+h+'</h3><p>'+p+'</p>').join('');
    article.showModal();
  }));
  $('[data-article-map]').onclick=()=>{article.close();filter('all',true);};

  // The mobile bar occupies its own row below the scrolling page, never over the map.
  const sticky = $('[data-sticky]');
  const promotion = $('#download');
  const scrollArea = $('.landing-scroll');
  function updateSticky() {
    sticky.hidden = !mobile.matches || promotion.getBoundingClientRect().bottom > 0;
  }
  scrollArea.addEventListener('scroll', updateSticky, {passive:true});
  window.addEventListener('resize', updateSticky);
  updateSticky();
}

function initStory() {
  const video=$('[data-story-video]'),cinema=$('[data-cinema]'),note=$('[data-video-note]'),mute=$('[data-video-mute]'),poster=$('.cinema-poster');
  const configured=Boolean(CONFIG.videoUrl);
  if(configured){video.controls=true;video.src=CONFIG.videoUrl;video.hidden=false;video.poster=poster.src;note.textContent='A film by Motion Media';mute.disabled=false;video.addEventListener('error',()=>{cinema.classList.remove('film-started');video.hidden=true;note.textContent='Video tạm thời không phát được. Vui lòng thử lại sau.';});}
  function setVideoButtons(){const playing=configured&&!video.paused;$$('[data-video-play]').forEach(b=>{if(b.classList.contains('film-play'))b.innerHTML='<span>'+(playing?'Ⅱ':'▷')+'</span> '+(playing?'Tạm dừng':'Xem phim');else b.textContent=playing?'Ⅱ':'▷';b.setAttribute('aria-label',playing?'Tạm dừng phim':'Phát phim');});}
  $$('[data-video-play]').forEach(b=>b.addEventListener('click',async()=>{if(!configured){note.textContent='Video sẽ được bổ sung khi Motion Media cung cấp bản phim. Hiện tại là poster minh hoạ.';return;}if(video.paused){try{await video.play();}catch{note.textContent='Không thể tự phát video. Vui lòng thử lại.';}}else video.pause();setVideoButtons();}));
  mute.addEventListener('click',()=>{if(configured){video.muted=!video.muted;mute.textContent=video.muted?'♬':'♪';mute.setAttribute('aria-label',video.muted?'Bật tiếng':'Tắt tiếng');}});
  $('[data-video-fullscreen]').addEventListener('click',async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else if(cinema.requestFullscreen)await cinema.requestFullscreen();else if(configured&&video.webkitEnterFullscreen)video.webkitEnterFullscreen();else note.textContent='Trình duyệt này không hỗ trợ toàn màn hình.';}catch{note.textContent='Không thể mở toàn màn hình trên thiết bị này.';}});
  video.addEventListener('play',()=>{
    cinema.classList.add('film-started');
    setVideoButtons();
  });
  video.addEventListener('ended',()=>cinema.classList.remove('film-started'));
  video.addEventListener('pause',setVideoButtons);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) video.pause();
    }).observe(cinema);
    const reveal=new IntersectionObserver(entries=>{entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('seen');reveal.unobserve(e.target);}});},{threshold:.2});
    $$('.flavour-row').forEach(el=>reveal.observe(el));
  }
  document.documentElement.classList.add('motion-ready');
  const chapter=$('.bowl-chapter'),ingredients=$$('.ingredient'),layers=[['art-noodles',-95,-105,-15],['art-crab',100,-110,14],['art-herbs',-110,114,-11],['art-steam',0,-37,0]];
  const clamp=(n,min=0,max=1)=>Math.max(min,Math.min(max,n));
  let scrollFrame=0;
  function animateBowl(){
    scrollFrame=0;
    if(reduced.matches){layers.forEach(([id])=>{const el=document.getElementById(id);el.style.transform='';el.style.opacity='';});return;}
    const rect=chapter.getBoundingClientRect(),vh=innerHeight,small=mobile.matches;
    const visual=$('.bowl-visual').getBoundingClientRect();
    const progress=small?clamp((vh*.98-visual.top)/(vh*.67)):clamp((vh*.72-rect.top)/(rect.height-vh*.3));
    layers.forEach(([id,x,y,rotation],i)=>{const p=clamp((progress-i*.13)/.58),m=small?.46:1;const el=document.getElementById(id);el.style.transformOrigin='center';el.style.transform='translate('+x*(1-p)*m+'px,'+y*(1-p)*m+'px) rotate('+rotation*(1-p)*m+'deg)';el.style.opacity=String(.48+p*.52);});
    const active=Math.min(3,Math.floor(progress*4));ingredients.forEach((el,i)=>el.classList.toggle('active',i===active));
  }
  function onScroll(){if(!scrollFrame)scrollFrame=requestAnimationFrame(animateBowl);}
  window.addEventListener('scroll',onScroll,{passive:true});window.addEventListener('resize',onScroll);reduced.addEventListener?.('change',onScroll);animateBowl();
}
