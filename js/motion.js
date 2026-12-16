/* Phượng Ái · chuyển động
   GSAP (ScrollTrigger, SplitText, ScrambleText) + Lenis (đã khởi tạo trong index.html)
   Ý tưởng lấy từ React Bits: Magnet, ScrollVelocity, CircularText, SpotlightCard.
   Quy tắc theo gsap-skills: chỉ animate transform/opacity, quickTo cho con trỏ,
   ScrollTrigger tạo từ trên xuống dưới, refresh khi bố cục đổi. */
(function(){
  "use strict";
  const gsap = window.gsap;
  if(!gsap) return;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const plugins = [window.ScrollTrigger, window.SplitText, window.ScrambleTextPlugin].filter(Boolean);
  gsap.registerPlugin(...plugins);
  const hasST = !!window.ScrollTrigger;
  const hasSplit = !!window.SplitText;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  /* ---------- tiện ích: chạy một lần khi phần tử vào khung nhìn ---------- */
  function onceInView(el, cb, threshold = 0.25){
    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if(!entry.isIntersecting) return;
        io.unobserve(entry.target);
        cb(entry.target);
      });
    }, {threshold});
    io.observe(el);
  }

  /* ---------- nhãn con trỏ mặc định ---------- */
  $$(".project-card-action,.poison-season-choice,.poison-card,.counseling-photo-card").forEach(el => { if(!el.hasAttribute("data-cursor")) el.setAttribute("data-cursor", "XEM"); });
  $$(".tarot-card-button").forEach(el => { if(!el.hasAttribute("data-cursor")) el.setAttribute("data-cursor", "LẬT"); });
  $$(".love-choice-card").forEach(el => { if(!el.hasAttribute("data-cursor")) el.setAttribute("data-cursor", "CHỌN"); });

  /* ---------- con trỏ tuỳ chỉnh ---------- */
  if(fine && !reduce){
    const dot = document.createElement("div");
    const ring = document.createElement("div");
    dot.className = "cursor-dot"; ring.className = "cursor-ring";
    dot.setAttribute("aria-hidden", "true"); ring.setAttribute("aria-hidden", "true");
    document.body.append(ring, dot);
    document.body.classList.add("has-cursor");
    gsap.set([dot, ring], {xPercent: 0, x: -100, y: -100});
    const dx = gsap.quickTo(dot, "x", {duration: .1, ease: "power3"});
    const dy = gsap.quickTo(dot, "y", {duration: .1, ease: "power3"});
    const rx = gsap.quickTo(ring, "x", {duration: .45, ease: "power3"});
    const ry = gsap.quickTo(ring, "y", {duration: .45, ease: "power3"});
    window.addEventListener("pointermove", e => {
      if(e.pointerType === "touch") return;
      dx(e.clientX); dy(e.clientY); rx(e.clientX); ry(e.clientY);
    }, {passive: true});
    const hotSel = "a,button,summary,label,[data-cursor],.love-envelope";
    const textSel = "input:not([type=checkbox]),textarea";
    document.addEventListener("pointerover", e => {
      const t = e.target.closest ? e.target.closest(hotSel + "," + textSel) : null;
      ring.classList.remove("is-hot", "is-text");
      ring.textContent = "";
      if(!t) return;
      if(t.matches(textSel)) ring.classList.add("is-text");
      else {
        ring.classList.add("is-hot");
        const label = t.getAttribute("data-cursor");
        if(label) ring.textContent = label;
      }
    });
    document.addEventListener("pointerleave", () => {dot.style.opacity = 0; ring.style.opacity = 0;});
    document.addEventListener("pointerenter", () => {dot.style.opacity = ""; ring.style.opacity = "";});
  }

  /* ---------- quầng sáng theo con trỏ trên thẻ (SpotlightCard) ---------- */
  $$(".topic-value,.card,.support-item,.result,.project-card,.love-data-item,.counseling-pillar,.counseling-stage-frame").forEach(card => {
    card.addEventListener("pointermove", e => {
      const r = card.getBoundingClientRect();
      card.style.setProperty("--mx", (e.clientX - r.left) + "px");
      card.style.setProperty("--my", (e.clientY - r.top) + "px");
      card.style.setProperty("--spot-x", (((e.clientX - r.left) / r.width) * 100).toFixed(2) + "%");
      card.style.setProperty("--spot-y", (((e.clientY - r.top) / r.height) * 100).toFixed(2) + "%");
    }, {passive: true});
  });
  if(typeof window.attachSpotlightTilt === "function"){
    $$(".topic-value,.card").forEach(el => window.attachSpotlightTilt(el, 5, -4));
  }

  /* ---------- nút từ tính (Magnet) ---------- */
  if(fine && !reduce){
    $$(".text-link,.support-submit,.project-card-action,.social-icons a,.nav-links .nav-button,.game-back").forEach(el => {
      const qx = gsap.quickTo(el, "x", {duration: .6, ease: "elastic.out(1,.55)"});
      const qy = gsap.quickTo(el, "y", {duration: .6, ease: "elastic.out(1,.55)"});
      el.addEventListener("pointermove", e => {
        const r = el.getBoundingClientRect();
        qx((e.clientX - (r.left + r.width / 2)) * .28);
        qy((e.clientY - (r.top + r.height / 2)) * .36);
      });
      el.addEventListener("pointerleave", () => {qx(0); qy(0);});
    });
  }

  /* ---------- chữ tròn quay quanh nút tim (CircularText) ---------- */
  const ring = $(".hero-badge .ring");
  if(ring){
    const text = Array.from(ring.dataset.ring || "");
    text.forEach((ch, i) => {
      const b = document.createElement("b");
      b.textContent = ch;
      b.style.transform = "rotate(" + (i / text.length * 360) + "deg)";
      ring.append(b);
    });
  }

  /* ---------- dải chữ chạy liên tục từ phải sang trái (CSS GPU @keyframes marquee-rtl) ---------- */

  /* ---------- tiêu đề: tách dòng, trượt lên khi vào khung nhìn ---------- */
  function splitHeading(el){
    if(!hasSplit || reduce || !el.offsetWidth) return;
    window.SplitText.create(el, {
      type: "lines", mask: "lines", linesClass: "ln",
      onSplit: self => gsap.from(self.lines, {yPercent: 112, duration: 1.15, stagger: .11, ease: "expo.out"})
    });
  }
  const headingSel = ".home-topic h2,.home-overview h2,.home-support h2,.solutions h2,.method h2,.findings h2,.support h2,.research-document h2,.conclusion blockquote,.poison-heading h2,.love-heading h2,.counseling-heading h2";
  const arm = () => $$(headingSel).forEach(h => {
    if(h.dataset.split || !h.offsetParent) return;
    h.dataset.split = "1";
    onceInView(h, splitHeading, .3);
  });

  /* ---------- nhãn nhỏ: hiện nhẹ nhàng theo phong cách cổ phong ---------- */
  function scrambleLabels(){
    if(reduce) return;
    $$(".section-eyebrow,.tag,.poison-kicker,.game-kicker,.love-kicker,.counseling-kicker").forEach(el => {
      if(el.dataset.scr || !el.offsetParent) return;
      el.dataset.scr = "1";
      onceInView(el, t => {
        gsap.fromTo(t, {autoAlpha: 0, y: 8}, {autoAlpha: 1, y: 0, duration: .7, ease: "power2.out"});
      }, .6);
    });
  }

  /* ---------- hero: màn mở đầu ---------- */
  function heroIntro(){
    const nav = $(".nav");
    const title = $(".hero-title");
    const kicker = $(".hero-kicker");
    const canvas = $(".hero-canvas");
    const targets = [".hero-tag", ".hero-ornament", ".hero-scroll", ".hero-marquee"];
    if(reduce){
      document.documentElement.classList.remove("js-hide");
      return;
    }
    gsap.set(targets, {autoAlpha: 0});
    if(kicker) gsap.set(kicker, {autoAlpha: 0, y: 24});
    if(title) gsap.set(title, {autoAlpha: 0});
    if(canvas) gsap.set(canvas, {autoAlpha: 0, scale: 1.12});
    if(nav) gsap.set(nav, {yPercent: -140});
    document.documentElement.classList.remove("js-hide");
    const tl = gsap.timeline({defaults: {ease: "expo.out"}});
    if(canvas) tl.to(canvas, {autoAlpha: 1, scale: 1, duration: 2.2}, 0);
    if(nav) tl.to(nav, {yPercent: 0, duration: 1.2, clearProps: "transform"}, .2);
    tl.to(".hero-tag", {autoAlpha: 1, y: 0, duration: 1}, .4);
    if(kicker) tl.to(kicker, {autoAlpha: 1, y: 0, duration: 1.1}, .55);
    if(title && hasSplit){
      window.SplitText.create(title, {
        type: "lines,words", mask: "lines", linesClass: "hl", wordsClass: "w", autoSplit: true,
        onSplit: self => {
          gsap.set(title, {autoAlpha: 1});
          return gsap.from(self.words, {yPercent: 118, rotate: 4, duration: 1.25, stagger: .05, ease: "expo.out", delay: .68});
        }
      });
    } else if(title){
      tl.to(title, {autoAlpha: 1, duration: 1}, .68);
    }
    tl.to([".hero-ornament", ".hero-scroll", ".hero-marquee"], {autoAlpha: 1, duration: 1.0, stagger: .12}, 1.15);
    tl.eventCallback("onComplete", () => {
      if(hasST){
        gsap.fromTo(".hero-scroll", {autoAlpha: 1}, {
          autoAlpha: 0, ease: "none", immediateRender: false,
          scrollTrigger: {trigger: ".hero", start: "top top", end: "30% top", scrub: true}
        });
      }
    });
  }

  /* ---------- cuộn: các hiệu ứng scrub trên trang chủ ---------- */
  function scrollFx(){
    if(!hasST || reduce) return;
    const hero = $(".hero");
    if(hero){
      gsap.to(".hero-copy", {yPercent: -22, autoAlpha: .0, ease: "none",
        scrollTrigger: {trigger: hero, start: "top top", end: "70% top", scrub: true}});
      gsap.to(".hero-floor", {yPercent: 30, ease: "none",
        scrollTrigger: {trigger: hero, start: "top top", end: "bottom top", scrub: true}});
    }
    const art = $(".home-ribbon-art");
    if(art){
      gsap.fromTo(art, {x: -44, rotation: -2, scale: .96}, {x: 44, rotation: 2, scale: 1.03, ease: "none",
        scrollTrigger: {trigger: ".home-ribbon-divider", start: "top bottom", end: "bottom top", scrub: .8}});
    }
    const strip = $(".milestone-strip");
    if(strip){
      ScrollTrigger.create({trigger: strip, start: "top 70%", end: "bottom 65%", scrub: true,
        onUpdate: self => strip.style.setProperty("--line", self.progress.toFixed(3))});
      ScrollTrigger.batch(".milestone", {start: "top 68%", once: true,
        onEnter: els => els.forEach((e, i) => setTimeout(() => e.classList.add("is-lit"), i * 140))});
    }
    gsap.fromTo(".topic-icon", {rotate: -40, scale: .5}, {rotate: -6, scale: 1, duration: 1.2, ease: "back.out(1.7)", stagger: .15,
      scrollTrigger: {trigger: ".topic-values", start: "top 75%", once: true}});
  }

  /* ---------- thanh điều hướng ẩn khi cuộn xuống ---------- */
  (function navAutoHide(){
    const nav = $(".nav");
    if(!nav) return;
    let last = window.scrollY;
    window.addEventListener("scroll", () => {
      const y = window.scrollY;
      const open = $(".nav-links.open");
      if(y > 420 && y > last + 6 && !open) nav.classList.add("is-hidden");
      else if(y < last - 6 || y < 200) nav.classList.remove("is-hidden");
      last = y;
    }, {passive: true});
    nav.addEventListener("focusin", () => nav.classList.remove("is-hidden"));
  })();

  /* ---------- làm mới ScrollTrigger khi đổi trang ---------- */
  let refreshTimer;
  const refresh = () => {
    clearTimeout(refreshTimer);
    refreshTimer = setTimeout(() => {
      if(hasST) window.ScrollTrigger.refresh();
      if(window.pageLenis) window.pageLenis.resize();
      arm();
      scrambleLabels();
    }, 120);
  };
  const mo = new MutationObserver(refresh);
  $$(".page").forEach(p => mo.observe(p, {attributes: true, attributeFilter: ["hidden"]}));
  $$("#projectHub,#poisonProject,#truthGame,#loveProject,#counselingProject").forEach(p => mo.observe(p, {attributes: true, attributeFilter: ["hidden"]}));

  /* ---------- khởi chạy ---------- */
  const start = () => {
    heroIntro();
    scrollFx();
    arm();
    scrambleLabels();
    if(hasST) window.ScrollTrigger.refresh();
  };
  const fonts = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
  Promise.race([fonts, new Promise(r => setTimeout(r, 1800))]).then(start);
})();
