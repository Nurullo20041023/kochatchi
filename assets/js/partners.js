// Sayt: "Hamkorlar" bo'limi. Ma'lumot: GET /api/partners (faqat nashr qilinganlar, admin panel → Hamkorlar).
// Nashr qilingan hamkor bo'lmasa yoki admin bo'limni yashirgan bo'lsa, bo'lim va menyu havolalari ko'rinmaydi.
(() => {
  const section = document.querySelector("#partners");
  if (!section) return;
  const grid = section.querySelector("#partners-grid");
  const links = [...document.querySelectorAll('a[href="#partners"]')];
  const hiddenByAdmin = (window.KC_CONTENT?.hidden || []).includes("partners");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const arrow = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17L17 7M9 7h8v8"/></svg>';
  let partners = [];
  let animated = false;

  const lang = () => document.documentElement.lang || "uz";
  const copy = key => window.I18N?.[lang()]?.[key] || window.I18N?.uz?.[key] || "";
  const el = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  };
  const monogram = name => String(name || "").trim().split(/\s+/).filter(Boolean).slice(0,2).map(word => [...word][0]).join("").toLocaleUpperCase();
  const host = url => { try { return new URL(url).hostname.replace(/^www\./,""); } catch { return ""; } };
  const description = partner => partner.translations?.[lang()]?.description || partner.translations?.uz?.description || "";

  function logo(partner) {
    const box = el("div","pcard__logo");
    const fallback = () => { const mono = el("span","pcard__mono",monogram(partner.name)); mono.setAttribute("aria-hidden","true"); return mono; };
    if (partner.logo) {
      const img = Object.assign(el("img"),{src:partner.logo,alt:partner.name,loading:"lazy",decoding:"async"});
      img.onerror = () => img.replaceWith(fallback());
      box.append(img);
    } else box.append(fallback());
    return box;
  }

  function card(partner) {
    const article = el("article","pcard");
    const body = el("div","pcard__body");
    body.append(el("h3","pcard__name",partner.name));
    const text = description(partner);
    if (text) {
      const paragraph = el("p","pcard__text",text);
      const more = el("button","pcard__more",copy("partners.more"));
      more.type = "button";
      more.hidden = true;
      more.setAttribute("aria-expanded","false");
      more.onclick = () => {
        const open = !paragraph.classList.contains("is-open");
        paragraph.classList.toggle("is-open", open);
        more.textContent = copy(open ? "partners.less" : "partners.more");
        more.setAttribute("aria-expanded", String(open));
        window.ScrollTrigger?.refresh();
      };
      body.append(paragraph, more);
    }
    if (partner.url) {
      const link = el("a","pcard__link");
      link.href = partner.url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.setAttribute("aria-label", copy("partners.visit") + " — " + partner.name);
      link.append(el("span","",host(partner.url) || copy("partners.visit")));
      link.insertAdjacentHTML("beforeend", arrow);
      body.append(link);
    }
    article.append(logo(partner), body);
    return article;
  }

  // "Batafsil" tugmasi faqat matn 5 qatorga sig'masa ko'rinadi.
  function updateMoreButtons() {
    for (const paragraph of grid.querySelectorAll(".pcard__text")) {
      const more = paragraph.nextElementSibling;
      if (!more?.classList.contains("pcard__more") || paragraph.classList.contains("is-open")) continue;
      more.hidden = paragraph.scrollHeight <= paragraph.clientHeight + 2;
    }
  }

  function render() {
    const visible = partners.length > 0 && !hiddenByAdmin;
    section.hidden = !visible;
    for (const link of links) link.hidden = !visible;
    if (!visible) { grid.replaceChildren(); return; }
    grid.replaceChildren(...partners.map(card));
    requestAnimationFrame(updateMoreButtons);
    if (!animated && !reduce && window.gsap && window.ScrollTrigger) {
      animated = true;
      gsap.from(grid.children, {
        y: 60, opacity: 0, duration: 1.1, stagger: 0.08, clearProps: "transform,opacity",
        scrollTrigger: { trigger: grid, start: "top 88%" }
      });
    }
    window.ScrollTrigger?.refresh();
  }

  addEventListener("kc-language", render);
  let resizeTimer;
  addEventListener("resize", () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(updateMoreButtons, 150); });
  fetch((window.KC_API_BASE || "") + "/api/partners").then(response => {
    if (!response.ok) throw Error(response.status);
    return response.json();
  }).then(data => {
    partners = Array.isArray(data) ? data.filter(partner => partner && partner.name) : [];
  }).catch(() => {
    partners = [];
  }).finally(() => {
    render();
    if (location.hash === "#partners" && !section.hidden) section.scrollIntoView({behavior: reduce ? "instant" : "smooth"});
  });
})();
