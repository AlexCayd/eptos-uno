/* ============================================================
   EPTOS UNO — main.js
   loader · smooth scroll · cursor · GSAP reveals · CTA switcher
   museum lightbox · slogans · timeline
   ============================================================ */
(function(){
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  gsap.registerPlugin(ScrollTrigger);

  /* ---------- Smooth scroll (Lenis) ---------- */
  let lenis;
  if (!reduce && window.Lenis) {
    lenis = new Lenis({ duration: 1.1, easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    window.__lenis = lenis;
  }
  function scrollTo(target){
    const el = typeof target === 'string' ? document.querySelector(target) : target;
    if(!el) return;
    if(lenis) lenis.scrollTo(el, { offset: 0 });
    else el.scrollIntoView({behavior:'smooth'});
  }
  document.querySelectorAll('a[href^="#"]').forEach(a=>{
    a.addEventListener('click', e=>{
      const id = a.getAttribute('href');
      if(id.length>1){ e.preventDefault(); closeMenu(); scrollTo(id); }
    });
  });

  /* ---------- Mobile menu ---------- */
  const nav = document.getElementById('nav');
  const burger = document.getElementById('navBurger');
  const menu = document.getElementById('mobileMenu');
  let menuOpen = false;
  function openMenu(){ menuOpen=true; nav.classList.add('open'); menu.classList.add('on'); if(lenis) lenis.stop(); }
  function closeMenu(){ if(!menuOpen) return; menuOpen=false; nav.classList.remove('open'); menu.classList.remove('on'); if(lenis) lenis.start(); }
  burger.addEventListener('click', ()=> menuOpen ? closeMenu() : openMenu());

  /* ---------- Custom cursor ---------- */
  const dot = document.querySelector('.cursor-dot');
  const ring = document.querySelector('.cursor-ring');
  const ctxt = ring.querySelector('.ctxt');
  let mx=innerWidth/2, my=innerHeight/2, rx=mx, ry=my;
  window.addEventListener('mousemove', e=>{ mx=e.clientX; my=e.clientY; dot.style.transform=`translate(${mx}px,${my}px) translate(-50%,-50%)`; });
  (function loop(){ rx+=(mx-rx)*.18; ry+=(my-ry)*.18; ring.style.transform=`translate(${rx}px,${ry}px) translate(-50%,-50%)`; requestAnimationFrame(loop); })();
  function bindCursor(){
    document.querySelectorAll('[data-cursor],a,button').forEach(el=>{
      if(el.__cb) return; el.__cb=true;
      el.addEventListener('mouseenter', ()=>{
        const lbl = el.getAttribute('data-label');
        if(lbl){ ring.classList.add('label'); ctxt.textContent = lbl; }
        else ring.classList.add('hot');
      });
      el.addEventListener('mouseleave', ()=>{ ring.classList.remove('hot','label'); ctxt.textContent=''; });
    });
  }
  bindCursor();

  /* ---------- Loader ---------- */
  const loader = document.getElementById('loader');
  const lbar = loader.querySelector('.ld-bar i');
  const lcount = loader.querySelector('.ld-count');
  let p=0;
  const li = setInterval(()=>{
    p += Math.random()*16+6; if(p>100) p=100;
    lbar.style.width = p+'%';
    lcount.textContent = String(Math.floor(p)).padStart(2,'0');
    if(p>=100){ clearInterval(li); setTimeout(revealSite, 360); }
  }, 130);

  function revealSite(){
    const tl = gsap.timeline();
    tl.to(loader, { yPercent:-100, duration:.9, ease:'expo.inOut' })
      .set(loader, { display:'none' })
      .add(introHero, '-=.3');
  }

  /* ---------- Hero intro ---------- */
  function splitToChars(el){
    const txt = el.textContent;
    el.innerHTML='';
    [...txt].forEach(ch=>{
      const s=document.createElement('span'); s.className='split-char';
      s.textContent = ch===' '?'\u00A0':ch; el.appendChild(s);
    });
    return el.querySelectorAll('.split-char');
  }
  function introHero(){
    if(reduce){ return; }
    document.querySelectorAll('[data-split]').forEach((line,i)=>{
      const chars = splitToChars(line);
      gsap.from(chars, { yPercent:115, duration:1, ease:'expo.out', stagger:.04, delay:i*.08 });
    });
    gsap.from('.hero-kicker', { opacity:0, y:20, duration:.8, delay:.2 });
    gsap.from('.hero-foot', { opacity:0, y:30, duration:1, delay:.7 });
    gsap.from('.marquee', { opacity:0, duration:1, delay:.9 });
    gsap.to('.hero-bg img', { scale:1, duration:2.4, ease:'expo.out' });
  }

  /* ---------- Marquees ---------- */
  function marquee(sel, speed){
    document.querySelectorAll(sel).forEach(track=>{
      let x=0;
      const w = track.scrollWidth/2;
      function step(){ x-=speed; if(-x>=w) x=0; track.style.transform=`translateX(${x}px)`; requestAnimationFrame(step); }
      step();
    });
  }
  marquee('.bat-marquee .track', .35);
  marquee('.ndm-band .track', .55);

  /* ---------- Hero parallax ---------- */
  if(!reduce){
    gsap.to('.hero-bg img', {
      yPercent:18, ease:'none',
      scrollTrigger:{ trigger:'#hero', start:'top top', end:'bottom top', scrub:true }
    });
    gsap.to('.hero-title', {
      yPercent:-30, opacity:.2, ease:'none',
      scrollTrigger:{ trigger:'#hero', start:'top top', end:'bottom top', scrub:true }
    });
  }

  /* ---------- Rotating slogans ---------- */
  const rot = document.getElementById('rotSlogan');
  let si=0;
  setInterval(()=>{
    si=(si+1)%window.EPTOS_SLOGANS.length;
    gsap.to(rot,{opacity:0,y:-12,duration:.4,onComplete:()=>{
      rot.textContent = window.EPTOS_SLOGANS[si];
      gsap.fromTo(rot,{opacity:0,y:12},{opacity:1,y:0,duration:.5});
    }});
  }, 3800);

  /* ---------- Section reveals ---------- */
  function reveal(){
    gsap.utils.toArray('.sec-title,.sec-index,.sec-note,.museo-intro p,.now-top,.foot-cta>*,.next-card').forEach(el=>{
      gsap.from(el,{ opacity:0, y:36, duration:.9, ease:'expo.out',
        scrollTrigger:{ trigger:el, start:'top 88%' } });
    });
    gsap.utils.toArray('.piece').forEach(p=>{
      gsap.from(p.querySelector('.piece-art'),{ opacity:0, y:60, scale:.96, duration:1.1, ease:'expo.out',
        scrollTrigger:{ trigger:p, start:'top 80%' } });
      gsap.from(p.querySelector('.plaque'),{ opacity:0, y:40, duration:1, ease:'expo.out', delay:.12,
        scrollTrigger:{ trigger:p, start:'top 80%' } });
    });
    gsap.utils.toArray('.col-card').forEach((c,i)=>{
      gsap.from(c,{ opacity:0, y:50, duration:1, ease:'expo.out', delay:i*.1,
        scrollTrigger:{ trigger:'.col-grid', start:'top 82%' } });
    });
    gsap.from('.foot-big',{ scale:1.15, opacity:0, duration:1.4, ease:'expo.out',
      scrollTrigger:{ trigger:'footer', start:'top 70%' } });
    gsap.from('.now-stage',{ opacity:0, y:50, duration:1, ease:'expo.out',
      scrollTrigger:{ trigger:'.now-stage', start:'top 82%' } });
    gsap.utils.toArray('.date-row').forEach((row,i)=>{
      gsap.from(row,{ opacity:0, x:-30, duration:.8, ease:'expo.out',
        scrollTrigger:{ trigger:row, start:'top 90%' } });
    });
  }
  if(!reduce) reveal();

  /* ---------- Battles — card colorization + SVG snake ---------- */
  let initSnake;
  if(!reduce){
    gsap.utils.toArray('.bat-nd').forEach(card=>{
      gsap.from(card,{
        opacity:0,y:36,duration:.85,ease:'expo.out',
        scrollTrigger:{ trigger:card, start:'top 88%' }
      });
      const img = card.querySelector('.bat-nd__img img');
      if(img){
        gsap.fromTo(img,
          { filter:'grayscale(1) contrast(1.08) brightness(.65)' },
          { filter:'grayscale(0) contrast(1.1) brightness(.85)',
            ease:'none',
            scrollTrigger:{
              trigger:card,
              start:'top 75%',
              end:'top 20%',
              scrub:.8
            }
          }
        );
      }
    });

    const snakeEl = document.getElementById('batTimeline');
    if(snakeEl){
      const rows = [...snakeEl.querySelectorAll('.bat-row')];
      const ns = 'http://www.w3.org/2000/svg';
      const svg = document.createElementNS(ns,'svg');
      svg.setAttribute('aria-hidden','true');
      Object.assign(svg.style,{
        position:'absolute',top:'0',left:'0',
        width:'100%',height:'100%',
        pointerEvents:'none',overflow:'visible',zIndex:'0'
      });
      const path = document.createElementNS(ns,'path');
      path.setAttribute('fill','none');
      path.setAttribute('stroke','rgba(224,31,18,.75)');
      path.setAttribute('stroke-width','2');
      path.setAttribute('stroke-linecap','round');
      path.setAttribute('stroke-linejoin','round');
      svg.appendChild(path);
      snakeEl.appendChild(svg);

      initSnake = function(){
        let d='';
        rows.forEach((row,i)=>{
          const y = row.offsetTop + row.offsetHeight/2;
          const x0 = row.offsetLeft;
          const x1 = row.offsetLeft + row.offsetWidth;
          const sx = (i%2===0) ? x0 : x1;
          const ex = (i%2===0) ? x1 : x0;
          d += (i===0 ? `M${sx},${y}` : ` L${sx},${y}`) + ` L${ex},${y}`;
        });
        path.setAttribute('d',d);
        const len = path.getTotalLength();
        path.style.strokeDasharray = len;
        path.style.strokeDashoffset = len;
        gsap.to(path,{
          strokeDashoffset:0, ease:'none',
          scrollTrigger:{
            trigger:snakeEl,
            start:'top 80%',
            end:'bottom 20%',
            scrub:2
          }
        });
      };
    }
  }

  /* ============================================================
     CTA adaptativo — switcher
     ============================================================ */
  const N = window.EPTOS_NOW;
  const els = {
    tag: document.getElementById('nowTag'),
    eyebrow: document.getElementById('nowEyebrow'),
    title: document.getElementById('nowTitle'),
    desc: document.getElementById('nowDesc'),
    meta: document.getElementById('nowMeta'),
    actions: document.getElementById('nowActions'),
    slides: document.querySelectorAll('.now-media .slide'),
    tabs: document.querySelectorAll('#prioTabs button')
  };
  function setMode(mode){
    const d = N[mode]; if(!d) return;
    const body = document.querySelector('.now-body');
    gsap.to(body,{opacity:0,y:10,duration:.25,onComplete:()=>{
      els.tag.textContent = d.tag;
      els.eyebrow.textContent = d.eyebrow;
      els.title.innerHTML = d.title;
      els.desc.textContent = d.desc;
      els.meta.innerHTML = d.meta.map(m=>`<div>${m[0]}<b>${m[1]}</b></div>`).join('');
      els.actions.innerHTML = d.actions.map(a=>{
        const ghost = a[2]==='ghost' ? ' btn-ghost' : '';
        const arr = a[1] ? `<span class="arr">${a[1]}</span>` : '';
        const lbl = a[2]!=='ghost' ? ' data-label="VAMOS"' : '';
        return `<a class="btn${ghost}" href="${a[3]||'#'}" data-cursor${lbl}><span>${a[0]}</span>${arr}</a>`;
      }).join('');
      bindCursor();
      gsap.to(body,{opacity:1,y:0,duration:.4});
    }});
    els.slides.forEach(s=>s.classList.toggle('on', s.dataset.mode===mode));
    els.tabs.forEach(t=>t.classList.toggle('active', t.dataset.mode===mode));
    // CTA dinámico (nav + menú) sincronizado con la prioridad actual
    const navCta = document.getElementById('navCta');
    const menuCta = document.getElementById('menuCta');
    if(navCta) navCta.textContent = d.nav;
    if(menuCta) menuCta.textContent = d.nav + ' ↗';
  }
  els.tabs.forEach(t=> t.addEventListener('click', ()=> setMode(t.dataset.mode)) );
  setMode('musica');

  /* ============================================================
     Museum lightbox
     ============================================================ */
  const lb = document.getElementById('lightbox');
  const A = window.EPTOS_ALBUMS;
  function coverHTML(art){
    if(art.type==='img') return `<img src="${art.src}" alt="">`;
    const ph = art.ph ? '<span class="ph-flag">Portada placeholder</span>' : '';
    return `<div class="cover-type">${ph}<span class="ct-mark ${art.cls||''}">${art.mark}</span><span class="ct-sub">${art.sub||''}</span></div>`;
  }
  function openLB(key){
    const a = A[key]; if(!a) return;
    document.getElementById('lbArt').innerHTML = coverHTML(a.art);
    document.getElementById('lbYear').textContent = a.year;
    document.getElementById('lbTitle').textContent = a.title;
    document.getElementById('lbDesc').textContent = a.desc;
    document.getElementById('lbTracks').innerHTML = a.tracks.map(t=>
      `<li data-cursor><span>${t[0]}</span><span class="pl">▶ play</span><span class="dur">${t[1]}</span></li>`).join('');
    const playBtn = document.getElementById('lbPlayBtn');
    if(playBtn) playBtn.href = a.spotify || 'https://open.spotify.com/intl-es/artist/3fo4UvMNzZUCFS90Roh5iK';
    lb.classList.add('on');
    if(lenis) lenis.stop();
    gsap.fromTo('.lb-card',{opacity:0,y:30,scale:.98},{opacity:1,y:0,scale:1,duration:.5,ease:'expo.out'});
    bindCursor();
  }
  function closeLB(){ lb.classList.remove('on'); if(lenis) lenis.start(); }
  document.querySelectorAll('.piece').forEach(p=>{
    p.querySelector('.piece-art').addEventListener('click', ()=> openLB(p.dataset.album));
  });
  lb.querySelectorAll('[data-close]').forEach(b=> b.addEventListener('click', closeLB));
  window.addEventListener('keydown', e=>{ if(e.key==='Escape') closeLB(); });

  /* ---------- album art magnetic tilt ---------- */
  if(!reduce){
    document.querySelectorAll('.piece-art').forEach(art=>{
      const frame = art.querySelector('.frame');
      art.addEventListener('mousemove', e=>{
        const r = art.getBoundingClientRect();
        const px = (e.clientX-r.left)/r.width-.5;
        const py = (e.clientY-r.top)/r.height-.5;
        gsap.to(frame,{ rotateY:px*8, rotateX:-py*8, transformPerspective:900, duration:.5, ease:'power2.out' });
      });
      art.addEventListener('mouseleave', ()=> gsap.to(frame,{ rotateY:0, rotateX:0, duration:.7, ease:'elastic.out(1,.5)' }) );
    });
  }

  /* ---------- Social modal ---------- */
  const mSocials = document.getElementById('modalSocials');
  const sigeLink = document.querySelector('[data-open-modal="socials"]');
  if(mSocials && sigeLink){
    sigeLink.addEventListener('click', e=>{
      e.preventDefault();
      mSocials.classList.add('on');
      mSocials.setAttribute('aria-hidden','false');
      gsap.fromTo('.ms-card',{opacity:0,y:24,scale:.97},{opacity:1,y:0,scale:1,duration:.4,ease:'expo.out'});
      bindCursor();
    });
    mSocials.querySelectorAll('[data-close-modal]').forEach(el=>
      el.addEventListener('click',()=>{
        mSocials.classList.remove('on');
        mSocials.setAttribute('aria-hidden','true');
      })
    );
  }

  /* ---------- refresh ST + snake after load ---------- */
  window.addEventListener('load', ()=>{ ScrollTrigger.refresh(); if(initSnake) initSnake(); });
})();
