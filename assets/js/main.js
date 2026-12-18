/* KO‘CHATCHI — interactions & motion (GSAP + ScrollTrigger + Lenis) */
(() => {
  "use strict";
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const isDesktop = () => innerWidth > 900;

  gsap.registerPlugin(ScrollTrigger);
  gsap.defaults({ ease: "power3.out" });

  /* =========================================================
     i18n
     ========================================================= */
  const LANGS = ["uz", "ru", "tr", "en", "de"];
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };
  const officeData=window.KC_CONTENT?.offices||window.KC_DEFAULT_OFFICES||[];
  let activeOffice=officeData.find(office=>office.id===store.get("kc-office")&&office.enabled!==false)||null;
  let lang = (() => {
    const q = new URLSearchParams(location.search).get("lang");
    if (LANGS.includes(q)) return q;
    const s = store.get("kc-lang")||activeOffice?.language;
    if (LANGS.includes(s)) return s;
    const n = (navigator.language || "uz").slice(0, 2).toLowerCase();
    return LANGS.includes(n) ? n : "uz";
  })();

  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const splitWords = (el) => {
    el.innerHTML = el.textContent.trim().split(/\s+/)
      .map((w) => `<span class="w"><span class="wi">${esc(w)}</span></span>`).join(" ");
  };
  const splitChars = (el) => {
    el.innerHTML = [...el.textContent].map((c) => c === " " ? " " : `<span class="ch">${esc(c)}</span>`).join("");
  };
  const splitStatement = (el) => {
    el.innerHTML = el.textContent.trim().split(/\s+/).map((w) => `<span class="sw">${esc(w)}</span>`).join(" ");
  };

  let heroIntroDone = false;
  let statementTween = null;

  function applyLang(l, initial) {
    lang = l;
    const d = window.I18N[l];
    document.documentElement.lang = l;
    if (d["meta.title"]) document.title = d["meta.title"];

    $$("[data-i18n]").forEach((el) => {
      const v = d[el.dataset.i18n];
      if (v == null) return;
      el.textContent = v;
      if (el.hasAttribute("data-split")) {
        splitWords(el);
        if (!reduce && el.dataset.revealed !== "1") gsap.set($$(".wi", el), { yPercent: 115 });
      } else if (el.hasAttribute("data-chars")) {
        splitChars(el);
        if (!reduce && !heroIntroDone) gsap.set($$(".ch", el), { yPercent: 110 });
      } else if (el.hasAttribute("data-statement")) {
        splitStatement(el);
      }
    });

    $(".lang__cur").textContent = l.toUpperCase();
    $$("[data-lang]").forEach((b) => b.classList.toggle("is-active", b.dataset.lang === l));
    store.set("kc-lang", l);
    buildMarquee();
    dispatchEvent(new Event("kc-language"));
    if (!initial) {
      buildStatement();
      ScrollTrigger.refresh();
    }
  }

  /* =========================================================
     Marquee (scroll-velocity driven)
     ========================================================= */
  const mqTrack = $(".marquee__track");
  function buildMarquee() {
    const groups = $$(".marquee__group", mqTrack);
    groups.slice(1).forEach((g) => g.remove());
    const clone = groups[0].cloneNode(true);
    clone.setAttribute("aria-hidden", "true");
    mqTrack.appendChild(clone);
  }

  /* =========================================================
     Smooth scroll
     ========================================================= */
  let lenis = null;
  if (!reduce && window.Lenis) {
    lenis = new Lenis({ lerp: 0.085, smoothWheel: true, wheelMultiplier: 1 });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    lenis.stop();
  }
  const scrollToTarget = (target) => {
    if (lenis) lenis.scrollTo(target, { offset: 0, duration: 1.6 });
    else (typeof target === "number" ? scrollTo({ top: target, behavior: "smooth" }) : target.scrollIntoView({ behavior: "smooth" }));
  };

  /* =========================================================
     Init
     ========================================================= */
  applyLang(lang, true);
  $$("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));

  /* ---------- header ---------- */
  const header = $(".header");
  let menuOpen = false;
  ScrollTrigger.create({
    start: 0, end: "max",
    onUpdate(self) {
      const y = self.scroll();
      header.classList.toggle("is-scrolled", y > 40);
      if (!menuOpen) header.classList.toggle("is-hidden", self.direction === 1 && y > innerHeight * 0.7);
    }
  });
  ["about", "directions", "catalog", "landscape", "geo", "production", "partners", "offices", "contact"].forEach((id) => {
    const sec = document.getElementById(id);
    if (!sec) return;
    ScrollTrigger.create({
      trigger: sec, start: "top 50%", end: "bottom 50%",
      onToggle: (s) => $$(`.nav a[href="#${id}"]`).forEach((a) => a.classList.toggle("is-active", s.isActive))
    });
  });

  /* ---------- anchors ---------- */
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute("href");
    if (id.startsWith("#category=")) { if (menuOpen) toggleMenu(false); return; }
    if (id === "#") { e.preventDefault(); return; }
    const t = id === "#top" ? 0 : document.getElementById(id.slice(1));
    if (t === null) return;
    e.preventDefault();
    if (menuOpen) toggleMenu(false);
    if (id.startsWith("#project-") || id === "#landscape") {
      if (location.hash !== id) history.pushState(null,"",id);
      t.scrollIntoView({behavior:reduce?"instant":"smooth"});
      return;
    }
    scrollToTarget(t);
  });

  /* ---------- mobile menu ---------- */
  function toggleMenu(force) {
    menuOpen = typeof force === "boolean" ? force : !menuOpen;
    document.body.classList.toggle("menu-open", menuOpen);
    header.classList.remove("is-hidden");
    if (lenis) menuOpen ? lenis.stop() : lenis.start();
  }
  $(".burger").addEventListener("click", () => toggleMenu());

  /* ---------- language switch ---------- */
  const langBox = $("[data-lang-switch]");
  const langBtn = $(".lang__btn", langBox);
  langBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    const open = !langBox.classList.contains("is-open");
    langBox.classList.toggle("is-open", open);
    langBtn.setAttribute("aria-expanded", open);
  });
  document.addEventListener("click", () => { langBox.classList.remove("is-open"); langBtn.setAttribute("aria-expanded", "false"); });
  $$("[data-lang]").forEach((b) => b.addEventListener("click", () => {
    if (b.dataset.lang !== lang) applyLang(b.dataset.lang, false);
  }));

  /* =========================================================
     Branch selection and first-screen reveal
     ========================================================= */
  const officePicker=$("#office-picker"), officeOptions=$("#office-options");
  const openOfficePicker=(initial=false)=>{
    officePicker.hidden=false;officePicker.classList.add("is-open");document.body.classList.add("office-picker-open");
    $("#office-picker-close").hidden=initial||!activeOffice;officeOptions.querySelector("button")?.focus();
  };
  function revealHero(){
    if(heroIntroDone)return;heroIntroDone=true;if(lenis)lenis.start();if(reduce)return;
    gsap.set(".hero__img",{scale:1.3});gsap.set([".hero__eyebrow",".hero__sub",".hero__btns",".hero__scroll"],{opacity:0,y:30});
    gsap.set(".hero__badge",{opacity:0});gsap.set(header,{yPercent:-100,opacity:0});
    gsap.timeline({onComplete:()=>gsap.set(header,{clearProps:"transform,opacity"})})
      .to(".hero__img",{scale:1.06,duration:1.6,ease:"expo.out"})
      .to(".hero__title .ch",{yPercent:0,duration:1,ease:"expo.out",stagger:.025},"<")
      .to([".hero__eyebrow",".hero__sub",".hero__btns",".hero__scroll"],{opacity:1,y:0,duration:.8,stagger:.08},"<")
      .to(".hero__badge",{opacity:1,duration:.8},"<").to(header,{yPercent:0,opacity:1,duration:.7},"<");
  }
  function chooseOffice(id){
    const selected=officeData.find(office=>office.id===id&&office.enabled!==false);if(!selected)return;
    activeOffice=selected;store.set("kc-office",selected.id);store.set("kc-lang",LANGS.includes(selected.language)?selected.language:"uz");
    applyLang(LANGS.includes(selected.language)?selected.language:"uz",false);window.KC_OFFICE_UI?.render(selected.id);
    officePicker.hidden=true;officePicker.classList.remove("is-open");document.body.classList.remove("office-selecting","office-picker-open");revealHero();
  }
  officeOptions.addEventListener("click",event=>{const button=event.target.closest("[data-office-id]");if(button)chooseOffice(button.dataset.officeId);});
  $("#office-select").addEventListener("click",()=>openOfficePicker());
  document.querySelectorAll("[data-office-open]").forEach(button=>button.addEventListener("click",()=>{toggleMenu(false);openOfficePicker();}));
  $("#office-picker-close").addEventListener("click",()=>{officePicker.hidden=true;officePicker.classList.remove("is-open");document.body.classList.remove("office-picker-open");});
  document.addEventListener("keydown",event=>{if(event.key==="Escape"&&activeOffice&&!officePicker.hidden)$("#office-picker-close").click();});
  if(activeOffice){window.KC_OFFICE_UI?.render(activeOffice.id);officePicker.hidden=true;document.body.classList.remove("office-selecting");revealHero();}
  else openOfficePicker(true);

  if (reduce) { // nothing else to do
    initStatic();
    return;
  }

  /* =========================================================
     Hero parallax + leaves
     ========================================================= */
  gsap.to(".hero__media", {
    yPercent: 28, scale: 1.08, ease: "none",
    scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true }
  });
  gsap.to(".hero__content", {
    y: -140, opacity: 0, ease: "none",
    scrollTrigger: { trigger: ".hero", start: "top top", end: "70% top", scrub: true }
  });
  gsap.to(".hero__badge", {
    y: -220, rotate: 90, ease: "none",
    scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true }
  });

  (function leaves() {
    const cv = $(".hero__leaves");
    const ctx = cv.getContext("2d");
    let W, H, dpr, running = true;
    const N = innerWidth < 700 ? 14 : 28;
    const colors = ["rgba(226,197,144,", "rgba(200,162,107,", "rgba(237,227,209,", "rgba(29,122,90,"];
    const rnd = (a, b) => a + Math.random() * (b - a);
    const make = (top) => ({
      x: rnd(-0.1, 1) * W, y: top ? rnd(-0.2, 0) * H : rnd(0, 1) * H,
      s: rnd(6, 15) * dpr, r: rnd(0, Math.PI * 2), vr: rnd(-0.02, 0.02),
      vx: rnd(0.15, 0.6) * dpr, vy: rnd(0.35, 0.9) * dpr, sw: rnd(0.6, 1.6), ph: rnd(0, 6.28),
      c: colors[(Math.random() * colors.length) | 0], a: rnd(0.35, 0.8)
    });
    let P = [];
    function size() {
      dpr = Math.min(devicePixelRatio || 1, 2);
      W = cv.width = cv.offsetWidth * dpr;
      H = cv.height = cv.offsetHeight * dpr;
      P = Array.from({ length: N }, () => make(false));
    }
    size();
    addEventListener("resize", size);
    let t = 0;
    function draw() {
      if (!running) return;
      t += 0.016;
      ctx.clearRect(0, 0, W, H);
      for (const p of P) {
        p.x += p.vx + Math.sin(t * p.sw + p.ph) * 0.6 * dpr;
        p.y += p.vy;
        p.r += p.vr;
        if (p.y > H + 30 || p.x > W + 30) Object.assign(p, make(true));
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.r);
        ctx.fillStyle = p.c + p.a + ")";
        ctx.beginPath();
        ctx.moveTo(0, -p.s);
        ctx.quadraticCurveTo(p.s * 0.75, 0, 0, p.s);
        ctx.quadraticCurveTo(-p.s * 0.75, 0, 0, -p.s);
        ctx.fill();
        ctx.strokeStyle = "rgba(8,31,23,.25)";
        ctx.lineWidth = dpr * 0.6;
        ctx.beginPath(); ctx.moveTo(0, -p.s * 0.8); ctx.lineTo(0, p.s * 0.8); ctx.stroke();
        ctx.restore();
      }
      requestAnimationFrame(draw);
    }
    new IntersectionObserver(([e]) => {
      const was = running; running = e.isIntersecting;
      if (running && !was) requestAnimationFrame(draw);
    }).observe(cv);
    requestAnimationFrame(draw);
  })();

  /* =========================================================
     Marquee motion
     ========================================================= */
  (function marquee() {
    let x = 0, boost = 0, dir = 1;
    const wrap = gsap.utils.wrap(-50, 0);
    ScrollTrigger.create({
      start: 0, end: "max",
      onUpdate(self) { dir = self.direction; boost = Math.min(Math.abs(self.getVelocity()) / 220, 6); }
    });
    gsap.ticker.add(() => {
      boost *= 0.93;
      x = wrap(x - 0.028 * dir * (1 + boost));
      gsap.set(mqTrack, { xPercent: x });
    });
  })();

  /* =========================================================
     Text reveals
     ========================================================= */
  $$("[data-split]").forEach((el) => {
    ScrollTrigger.create({
      trigger: el, start: "top 86%", once: true,
      onEnter() {
        el.dataset.revealed = "1";
        gsap.to($$(".wi", el), { yPercent: 0, duration: 1.25, ease: "expo.out", stagger: 0.06 });
      }
    });
  });

  function buildStatement() {
    if (statementTween) statementTween.kill();
    const el = $("[data-statement]");
    if (reduce) { $$(".sw", el).forEach((w) => (w.style.opacity = 1)); return; }
    statementTween = gsap.to($$(".sw", el), {
      opacity: 1, stagger: 0.1, ease: "none",
      scrollTrigger: { trigger: el, start: "top 82%", end: "bottom 42%", scrub: 0.6 }
    });
  }
  buildStatement();

  $$(".fade-up").forEach((el) => {
    gsap.from(el, { y: 60, opacity: 0, duration: 1.3, scrollTrigger: { trigger: el, start: "top 90%" } });
  });

  /* ---------- labels ---------- */
  $$(".label").forEach((el) => {
    gsap.from(el, { opacity: 0, x: -24, duration: 1, scrollTrigger: { trigger: el, start: "top 90%" } });
  });

  /* =========================================================
     Image reveals + inner parallax
     ========================================================= */
  $$(".img-reveal").forEach((fig) => {
    const img = $("img", fig);
    gsap.timeline({ scrollTrigger: { trigger: fig, start: "top 85%" } })
      .fromTo(fig, { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.5, ease: "expo.inOut" })
      .fromTo(img, { scale: 1.45 }, { scale: 1, duration: 2, ease: "expo.out" }, "<0.15");
    gsap.fromTo(img, { yPercent: -7 }, {
      yPercent: 7, ease: "none",
      scrollTrigger: { trigger: fig, start: "top bottom", end: "bottom top", scrub: true }
    });
  });

  $$("[data-speed]").forEach((el) => {
    const s = parseFloat(el.dataset.speed);
    gsap.fromTo(el, { y: () => s * 320 }, {
      y: () => -s * 320, ease: "none",
      scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "bottom top", scrub: true, invalidateOnRefresh: true }
    });
  });

  /* ---------- counters ---------- */
  $$("[data-count]").forEach((el) => {
    const to = +el.dataset.count, from = +(el.dataset.from || 0), o = { v: from };
    el.textContent = from;
    ScrollTrigger.create({
      trigger: el, start: "top 92%", once: true,
      onEnter: () => gsap.to(o, { v: to, duration: 2.4, ease: "power2.out", onUpdate: () => (el.textContent = Math.round(o.v)) })
    });
  });
  gsap.from(".stat", { y: 50, opacity: 0, duration: 1.2, stagger: 0.12, scrollTrigger: { trigger: ".stats", start: "top 88%" } });

  /* =========================================================
     Parallax band
     ========================================================= */
  gsap.fromTo(".band__media", { yPercent: -14 }, {
    yPercent: 14, ease: "none",
    scrollTrigger: { trigger: ".band", start: "top bottom", end: "bottom top", scrub: true }
  });
  const bandParts = $$(".band__text > *");
  const bandTl = gsap.timeline({ scrollTrigger: { trigger: ".band", start: "top bottom", end: "bottom top", scrub: true } });
  bandTl.fromTo(bandParts[0], { xPercent: -30 }, { xPercent: 10, ease: "none" }, 0)
    .fromTo(bandParts[1], { rotate: -14, scale: 0.7 }, { rotate: 8, scale: 1.1, ease: "none" }, 0)
    .fromTo(bandParts[2], { xPercent: 30 }, { xPercent: -10, ease: "none" }, 0);

  /* =========================================================
     Directions — pinned horizontal scroll
     ========================================================= */
  const mm = gsap.matchMedia();
  mm.add("(min-width: 901px) and (prefers-reduced-motion: no-preference)", () => {
    if ($(".dirs").hidden) return;
    const track = $(".dirs__track");
    const bar = $(".dirs__bar i");
    const count = $(".dirs__count b");
    const cards = $$(".dcard", track);
    const dist = () => Math.max(0, track.scrollWidth - innerWidth);
    const [previous,next]=$$(".dirs__arrows button");
    const tween = gsap.to(track, {
      x: () => -dist(), ease: "none",
      scrollTrigger: {
        trigger: ".dirs", start: "top top", end: () => "+=" + dist(), pin: true, scrub: 1, invalidateOnRefresh: true,
        onUpdate(self) {
          updateArrows(self.progress);
          gsap.set(bar, { scaleX: self.progress });
          const n = Math.min(cards.length, Math.floor(self.progress * cards.length) + 1);
          count.textContent = String(n).padStart(2, "0");
        }
      }
    });
    function updateArrows(progress) { previous.disabled=progress<=0.001; next.disabled=progress>=0.999; }
    function step(direction) {
      const trigger=tween.scrollTrigger;
      const width=cards[1].offsetLeft-cards[0].offsetLeft;
      const current=Math.max(trigger.start,Math.min(trigger.end,trigger.scroll()));
      scrollToTarget(Math.max(trigger.start,Math.min(trigger.end,current+direction*width)));
    }
    previous.onclick=()=>step(-1);
    next.onclick=()=>step(1);
    updateArrows(tween.scrollTrigger.progress);
    cards.forEach((card) => {
      gsap.fromTo($("img", card), { xPercent: -10, scale: 1.2 }, {
        xPercent: 10, scale: 1.2, ease: "none",
        scrollTrigger: { trigger: card, containerAnimation: tween, start: "left right", end: "right left", scrub: true }
      });
      gsap.from($(".dcard__body", card), {
        y: 40, opacity: 0, duration: 1,
        scrollTrigger: { trigger: card, containerAnimation: tween, start: "left 85%" }
      });
    });
    gsap.from(cards.slice(0, 3), { y: 120, opacity: 0, duration: 1.3, stagger: 0.12, scrollTrigger: { trigger: ".dirs", start: "top 70%" } });
    return () => { previous.onclick=null; next.onclick=null; };
  });
  mm.add("(max-width: 900px), (prefers-reduced-motion: reduce)", () => {
    const track=$(".dirs__track");
    const [previous,next]=$$(".dirs__arrows button");
    const cards=$$(".dcard",track);
    const refresh=()=>{previous.disabled=track.scrollLeft<=cards[0].offsetLeft+2;next.disabled=track.scrollLeft+track.clientWidth>=track.scrollWidth-2;};
    const move=direction=>track.scrollBy({left:direction*(cards[1].offsetLeft-cards[0].offsetLeft),behavior:reduce?"instant":"smooth"});
    previous.onclick=()=>move(-1);
    next.onclick=()=>move(1);
    track.addEventListener("scroll",refresh,{passive:true});
    addEventListener("resize",refresh);
    refresh();
    return ()=>{track.removeEventListener("scroll",refresh);removeEventListener("resize",refresh);previous.onclick=null;next.onclick=null;};
  });

  /* =========================================================
     Geography — drawn routes + travelling dots
     ========================================================= */
  (function geo() {
    const svg = $(".geo__map");
    const routes = $$(".route", svg);
    routes.forEach((p) => { const L = p.getTotalLength(); p.style.strokeDasharray = L; p.style.strokeDashoffset = L; });
    gsap.set(".city", { opacity: 0 });
    const ns = "http://www.w3.org/2000/svg";
    const comets = routes.map((p) => {
      const c = document.createElementNS(ns, "circle");
      c.setAttribute("r", "4.5");
      c.setAttribute("fill", p.classList.contains("route--import") ? "#C8A26B" : "#127A60");
      c.style.opacity = 0;
      svg.insertBefore(c, svg.querySelector(".city"));
      return c;
    });
    const cometTl = gsap.timeline({ paused: true });
    let cometOn = false;
    routes.forEach((p, i) => {
      const L = p.getTotalLength(), o = { t: 0 };
      cometTl.to(o, {
        t: 1, duration: 3.2 + i * 0.35, ease: "none", repeat: -1, delay: i * 0.3,
        onUpdate() {
          const pt = p.getPointAtLength(o.t * L);
          comets[i].setAttribute("cx", pt.x);
          comets[i].setAttribute("cy", pt.y);
          comets[i].style.opacity = Math.sin(o.t * Math.PI).toFixed(3);
        }
      }, 0);
    });
    gsap.timeline({ scrollTrigger: { trigger: svg, start: "top 75%" } })
      .to(".city", { opacity: 1, duration: 0.8, stagger: 0.08 })
      .to(routes, { strokeDashoffset: 0, duration: 2.2, ease: "power2.inOut", stagger: 0.22 }, 0.2)
      .add(() => { cometOn = true; cometTl.play(); }, "-=0.6");
    ScrollTrigger.create({
      trigger: svg, start: "top bottom", end: "bottom top",
      onToggle: (s) => (s.isActive && cometOn ? cometTl.resume() : cometTl.pause())
    });
  })();

  /* =========================================================
     Gallery — columns at different speeds
     ========================================================= */
  mm.add({ d: "(min-width: 901px)", m: "(max-width: 900px)" }, (ctx) => {
    const k = ctx.conditions.d ? 14 : 6;
    $$(".gallery__col").forEach((c) => {
      const s = +c.dataset.colSpeed;
      const from = s > 0 ? -s * k : 0, to = s > 0 ? 0 : s * k;
      gsap.fromTo(c, { y: from }, {
        y: to, ease: "none",
        scrollTrigger: { trigger: ".gallery__cols", start: "top bottom", end: "bottom top", scrub: true }
      });
    });
  });

  /* =========================================================
     Offices, CTA, footer
     ========================================================= */
  gsap.from(".ocard", {
    y: 90, opacity: 0, duration: 1.3, stagger: 0.12, clearProps: "transform,opacity",
    scrollTrigger: { trigger: ".offices__grid", start: "top 85%" }
  });
  gsap.fromTo(".cta__media", { yPercent: -12 }, {
    yPercent: 12, ease: "none",
    scrollTrigger: { trigger: ".cta", start: "top bottom", end: "bottom top", scrub: true }
  });
  gsap.from([".cta__sub", ".cta__phones", ".social"], {
    y: 40, opacity: 0, duration: 1.1, stagger: 0.08,
    scrollTrigger: { trigger: ".cta__sub", start: "top 90%" }
  });
  gsap.from(".footer__word span", {
    yPercent: 110, duration: 1.3, ease: "expo.out", stagger: 0.05,
    scrollTrigger: { trigger: ".footer__word", start: "top 98%" }
  });

  /* =========================================================
     Cursor + magnetic
     ========================================================= */
  if (finePointer) {
    const cur = $(".cursor"), dot = $(".cursor__dot"), ring = $(".cursor__ring"), label = $(".cursor__label");
    const dx = gsap.quickTo(dot, "x", { duration: 0.12 }), dy = gsap.quickTo(dot, "y", { duration: 0.12 });
    const rx = gsap.quickTo(ring, "x", { duration: 0.5 }), ry = gsap.quickTo(ring, "y", { duration: 0.5 });
    gsap.set([dot, ring], { xPercent: -50, yPercent: -50, left: 0, top: 0 });
    let seen = false;
    addEventListener("mousemove", (e) => { if (!seen) { seen = true; gsap.to(cur, { opacity: 1, duration: 0.4 }); } dx(e.clientX); dy(e.clientY); rx(e.clientX); ry(e.clientY); });
    document.addEventListener("mouseover", (e) => {
      const lab = e.target.closest("[data-cursor], .dcard");
      const hov = e.target.closest("a, button, .gallery__col img");
      if (lab) {
        label.textContent = lab.dataset.cursor || window.I18N[lang]["dir.more"];
        cur.classList.add("is-label"); cur.classList.remove("is-hover");
      } else {
        cur.classList.remove("is-label");
        cur.classList.toggle("is-hover", !!hov);
      }
    });
    document.addEventListener("mouseleave", () => gsap.to(cur, { opacity: 0, duration: 0.3 }));
    document.addEventListener("mouseenter", () => gsap.to(cur, { opacity: 1, duration: 0.3 }));

    $$("[data-magnetic]").forEach((el) => {
      const xTo = gsap.quickTo(el, "x", { duration: 0.6, ease: "power3" });
      const yTo = gsap.quickTo(el, "y", { duration: 0.6, ease: "power3" });
      el.addEventListener("mousemove", (e) => {
        const r = el.getBoundingClientRect();
        xTo((e.clientX - r.left - r.width / 2) * 0.28);
        yTo((e.clientY - r.top - r.height / 2) * 0.4);
      });
      el.addEventListener("mouseleave", () => { xTo(0); yTo(0); });
    });
  }

  /* refresh after fonts/images settle */
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => ScrollTrigger.refresh());
  addEventListener("load", () => ScrollTrigger.refresh());

  function initStatic() {
    $$(".sw").forEach((w) => (w.style.opacity = 1));
    $$(".route").forEach((p) => (p.style.strokeDasharray = "none"));
  }
})();
