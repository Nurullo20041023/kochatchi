(() => {
  const content = window.KC_CONTENT || {};
  const labels = {uz:["Katalog","O‘simliklar katalogi"],ru:["Каталог","Каталог растений"],tr:["Katalog","Bitki kataloğu"],en:["Catalogue","Plant catalogue"],de:["Katalog","Pflanzenkatalog"]};
  const portfolio={uz:"Portfolio",ru:"Портфолио",tr:"Portfolyo",en:"Portfolio",de:"Portfolio"};
  for (const [lang, [label, title]] of Object.entries(labels)) {
    Object.assign(window.I18N[lang], {"nav.catalog":label,"catalog.title":title,"nav.portfolio":portfolio[lang]}, content.translations?.[lang]);
  }
  if(!Array.isArray(content.offices)||!content.offices.length)content.offices=window.KC_DEFAULT_OFFICES||[];
  window.KC_CONTENT=content;
  for (const img of document.querySelectorAll("img[src]")) {
    const replacement = content.media?.[img.getAttribute("src")];
    if (replacement) img.src = replacement;
  }
  for (const a of document.querySelectorAll("a[href]")) {
    if(a.hasAttribute("data-office-phone"))continue;
    const original = a.getAttribute("href");
    const replacement = content.links?.[original];
    if (!replacement) continue;
    a.href = replacement;
    if (original.startsWith("tel:")) {
      for (const node of a.childNodes) {
        if (node.nodeType === Node.TEXT_NODE && /\d/.test(node.textContent)) {
          node.textContent = node.textContent.replace(/\+[\d ()-]+/, replacement.slice(4));
        }
      }
    }
  }

  const settings = content.translations?.uz || {};
  const langKeys = ["hero","about","band","directions","catalog","landscape","geo","production","partners","gallery","offices","contact"];
  const getSection = id => document.querySelector(({hero:".hero",band:".band",gallery:".gallery"})[id] || "#" + id);
  if (settings["settings.order"]) {
    // Saqlangan tartibda yo'q yangi bo'lim (masalan, partners) oxiriga emas, standart o'rniga qo'yiladi (admin.js mergeOrder).
    const ordered = [...new Set(settings["settings.order"].split(",").filter(id => langKeys.includes(id)))];
    for (const [index,id] of langKeys.entries()) {
      if (ordered.includes(id)) continue;
      const previous = langKeys.slice(0,index).reverse().find(item => ordered.includes(item));
      ordered.splice(previous ? ordered.indexOf(previous) + 1 : 0, 0, id);
    }
    for (const id of ordered) {
      const section = getSection(id);
      if (section?.parentElement?.id === "top") section.parentElement.append(section);
    }
  }
  const seo = settings["settings.seo"];
  if (seo) document.querySelector('meta[name="description"]')?.setAttribute("content", seo);
  for (const [i, key] of ["founding","years","countries","sites"].entries()) {
    const value = settings["settings." + key];
    const el = document.querySelectorAll(".stat [data-count]")[i];
    if (el && /^\d{1,4}$/.test(value || "")) {
      el.dataset.count = value;
      el.textContent = value;
      if (key === "founding") {
        const year = document.querySelector(".about__year");
        if (year) year.textContent = value;
        const copyright = document.querySelector("[data-founding-year]");
        if (copyright) copyright.textContent = value;
      }
    }
  }

  for (const id of content.hidden || []) {
    const selector = {hero:".hero",band:".band",gallery:".gallery"}[id] || "#" + id;
    const section = document.querySelector(selector);
    if (section) section.hidden = true;
    if (id === "hero") continue;
    for (const link of document.querySelectorAll('a[href="#' + id + '"]')) link.hidden = true;
  }
})();
