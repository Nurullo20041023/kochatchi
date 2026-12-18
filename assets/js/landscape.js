(() => {
  const language = () => document.documentElement.lang;
  const projectTitle = {uz:"Portfolio",ru:"Портфолио",tr:"Portfolyo",en:"Portfolio",de:"Portfolio"};
  const empty = {uz:"Hozircha e’lon qilingan loyiha yo‘q.",ru:"Пока нет опубликованных проектов.",tr:"Henüz yayınlanan proje yok.",en:"No projects have been published yet.",de:"Noch keine Projekte veröffentlicht."};
  const more = {uz:"Batafsil",ru:"Подробнее",tr:"Ayrıntılar",en:"Details",de:"Details"};
  const section = document.querySelector("#landscape");
  const list = section.querySelector("#landscape-list");
  const details = section.querySelector("#landscape-projects");
  const dialog = section.querySelector("dialog");
  let projects = [];
  let failed = false;
  const el = (tag,text,cls) => Object.assign(document.createElement(tag),{textContent:text||"",className:cls||""});
  const jump = (id) => {
    document.getElementById(id)?.scrollIntoView({behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth"});
  };
  const image = (src,alt,ratio) => Object.assign(el("img"),{src,alt,loading:"lazy",decoding:"async",width:ratio===2?320:480,height:240});
  function render() {
    const lang = language();
    section.querySelector("h2").textContent = projectTitle[lang] || projectTitle.uz;
    list.replaceChildren();
    details.replaceChildren();
    if (!projects.length) list.append(el("p",failed ? ({uz:"Loyihalarni yuklab bo‘lmadi.",ru:"Не удалось загрузить проекты.",tr:"Projeler yüklenemedi.",en:"Could not load projects.",de:"Projekte konnten nicht geladen werden."}[lang]) : (empty[lang]||empty.uz)));
    for (const project of projects) {
      const copy = key => project.translations[lang]?.[key] || project.translations.uz?.[key] || "";
      const title = copy("title") || ({uz:"Yangi loyiha",ru:"Новый проект",tr:"Yeni proje",en:"New project",de:"Neues Projekt"}[lang]);
      const id = "project-"+project.id;
      const card = el("a","","kc-card");
      card.href = "#"+id;
      if(project.cover)card.append(image(project.cover,title,2));
      card.append(el("h3",title,"kc-card-body"));
      if(copy("summary"))card.append(el("p",copy("summary"),"kc-card-body"));
      list.append(card);
      const detail = el("article","","landscape-detail");
      detail.id = id;
      detail.append(el("h3",title,"h2"));
      if(copy("location"))detail.append(el("p",copy("location")));
      if(copy("summary"))detail.append(el("p",copy("summary")));
      if(copy("description"))detail.append(el("p",copy("description")));
      const gallery = el("div","","kc-grid");
      for (const src of project.photos?.length ? project.photos : (project.cover?[project.cover]:[])) {
        const button = el("button","","landscape-photo");
        button.type = "button";
        button.append(image(src,title,1));
        button.onclick = () => {
          const preview = dialog.querySelector("img");
          preview.src = src;
          preview.alt = title;
          dialog.showModal();
        };
        gallery.append(button);
      }
      if(gallery.childElementCount)detail.append(gallery);
      details.append(detail);
    }
    window.ScrollTrigger?.refresh(true);
  }
  const arrowLabels = {uz:["Oldingi yo‘nalish","Keyingi yo‘nalish"],ru:["Предыдущее направление","Следующее направление"],tr:["Önceki yön","Sonraki yön"],en:["Previous direction","Next direction"],de:["Vorherige Richtung","Nächste Richtung"]};
  const cards = [...document.querySelectorAll("[data-direction]")];
  const destinations = ["trees","fir","ornamental",null,"roses","fruit","roses"];
  for (const [i,card] of cards.entries()) card.href = destinations[i] ? "#category="+destinations[i] : "#landscape";
  function updateMenus() {
    const lang = language();
    document.querySelectorAll(".dirs__arrows button").forEach((button,index)=>button.setAttribute("aria-label",(arrowLabels[lang]||arrowLabels.uz)[index]));
    for (const card of cards) card.querySelector(".dcard__more").textContent = more[lang] || more.uz;
    for (const menu of document.querySelectorAll("[data-menu]")) {
      const links = menu.dataset.menu === "directions"
        ? cards.map(card => Object.assign(el("a",card.querySelector("h3").textContent),{href:card.getAttribute("href")}))
        : [...document.querySelectorAll(".cta__phones a,.socials a")].map(source => source.cloneNode(true));
      menu.querySelector(".nav-popup__items").replaceChildren(...links);
    }
  }
  const menus = [...document.querySelectorAll("[data-menu]")];
  const hover = matchMedia("(hover: hover) and (pointer: fine)");
  for (const menu of menus) {
    let hoverTimer;
    menu.addEventListener("pointerenter",() => { if (hover.matches) hoverTimer=setTimeout(()=>{menu.open=true;},180); });
    menu.querySelector("summary").addEventListener("click",()=>clearTimeout(hoverTimer));
    menu.addEventListener("pointerleave",() => { clearTimeout(hoverTimer); if (hover.matches && !menu.contains(document.activeElement)) menu.open = false; });
    menu.addEventListener("click",event => {
      const link = event.target.closest("a");
      if (!link) return;
      menu.open = false;
      if (link.hash === location.hash && link.hash.startsWith("#category=")) jump("catalog");
    });
  }
  document.addEventListener("click",event => { for (const menu of menus) if(!menu.contains(event.target)) menu.open = false; });
  document.addEventListener("keydown",event => {
    if(event.key !== "Escape") return;
    for(const menu of menus) if(menu.open){menu.open=false;menu.querySelector("summary").focus()}
  });
  addEventListener("kc-language",() => {render();updateMenus()});
  updateMenus();
  fetch((window.KC_API_BASE||"")+"/api/projects").then(response => {
    if (!response.ok) throw Error(response.status);
    return response.json();
  }).then(data => { projects=data; }).catch(() => {failed=true}).finally(() => {
    render();
    if(location.hash.startsWith("#project-")) jump(location.hash.slice(1));
  });
})();
