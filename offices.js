(() => {
  const data=window.KC_CONTENT||{};
  const offices=(Array.isArray(data.offices)&&data.offices.length?data.offices:window.KC_DEFAULT_OFFICES||[]).filter(o=>o.enabled!==false);
  data.offices=offices;
  window.KC_CONTENT=data;
  const copy={
    uz:{change:"Manzilni tanlash",eyebrow:"Sizga qulay filial",title:"Qaysi manzil sizga qulay?",intro:"Tanlangan filial tilida ma’lumot va aloqa raqamlarini ko‘ring.",hq:"Bosh ofis · Bostonliq",branch:"Filial",language:"Sayt tili",map:"Xaritada ko‘rish",portfolio:"Loyihalar",officeHeading:"Filiallar va manzillar",empty:"Hozircha e’lon qilingan loyiha yo‘q."},
    ru:{change:"Выбрать офис",eyebrow:"Ваш регион",title:"Какой офис вам удобен?",intro:"Сайт покажет контакты и информацию выбранного офиса на его языке.",hq:"Главный офис · Бостанлык",branch:"Филиал",language:"Язык сайта",map:"Открыть карту",portfolio:"Портфолио",officeHeading:"Контакты офиса",empty:"Опубликованных проектов пока нет."},
    tr:{change:"Ofis seçin",eyebrow:"Size yakın şube",title:"Hangi ofis size uygun?",intro:"Seçilen şubenin iletişim bilgilerini kendi dilinde görün.",hq:"Merkez ofis · Bostonliq",branch:"Şube",language:"Site dili",map:"Haritada göster",portfolio:"Portfolyo",officeHeading:"Şube ve adresler",empty:"Henüz yayımlanmış proje yok."},
    en:{change:"Choose location",eyebrow:"Your nearest branch",title:"Which office is right for you?",intro:"See the selected branch’s contact details and site language.",hq:"Head office · Bostonliq",branch:"Branch",language:"Website language",map:"View map",portfolio:"Portfolio",officeHeading:"Office locations",empty:"No published projects yet."},
    de:{change:"Standort wählen",eyebrow:"Ihr Standort",title:"Welches Büro passt für Sie?",intro:"Kontaktdaten und Website-Sprache richten sich nach dem gewählten Standort.",hq:"Hauptsitz · Bostonliq",branch:"Niederlassung",language:"Webseitensprache",map:"Karte ansehen",portfolio:"Portfolio",officeHeading:"Standorte",empty:"Noch keine Projekte veröffentlicht."}
  };
  const languages={uz:"O‘zbekcha",ru:"Русский",tr:"Türkçe",en:"English",de:"Deutsch"};
  const t=(key,lang=document.documentElement.lang)=>copy[lang]?.[key]||copy.uz[key]||"";
  const el=(tag,cls,text)=>Object.assign(document.createElement(tag),{className:cls||"",textContent:text||""});
  const phone=(value,cls="")=>{const a=el("a",cls,value);a.href="tel:"+value.replace(/[^+\d]/g,"");a.dataset.officePhone="true";return a;};
  function render(selectedId){
    const lang=document.documentElement.lang||"uz", active=offices.find(o=>o.id===selectedId)||offices.find(o=>o.headOffice)||offices[0];
    const visible=active?.headOffice?offices:[active].filter(Boolean);
    const cards=document.querySelector("#office-cards");
    if(cards){cards.replaceChildren(...visible.map((office,index)=>{
      const card=el("article","ocard"+(office.headOffice?" ocard--hq":"")+(index>0?" ocard--branch":""));
      card.style.setProperty("--office-cover",`url("${String(office.image||"assets/img/botanic-gate.jpg").replace(/["\\\n\r]/g,"")}")`);
      const top=el("div","ocard__top"),flag=el("span","flag",office.code||""),country=el("span","ocard__country",office.country||"");top.append(flag,country);
      card.append(top,el("h3","",office.name||office.country||t("branch")));
      if(office.city||office.address)card.append(el("p","",[office.city,office.address].filter(Boolean).filter((v,i,a)=>a.indexOf(v)===i).join(" · ")));
      const phones=el("div","ocard__phones");(office.phones||[]).filter(Boolean).forEach(value=>phones.append(phone(value)));if(phones.childElementCount)card.append(phones);
      if(office.map){const a=el("a","btn btn--line",t("map"));a.href=office.map;a.target="_blank";a.rel="noopener";card.append(a);}
      if(office.headOffice){const mark=document.createElementNS("http://www.w3.org/2000/svg","svg");mark.classList.add("ocard__mark");mark.innerHTML='<use href="#mark"></use>';card.append(mark);}
      return card;
    }));
    }
    const region=active?.headOffice?offices:visible;
    const footer=document.querySelector("#footer-offices");
    if(footer)footer.replaceChildren(...region.map(office=>{const col=el("div","footer-office");col.append(el("h4","",office.headOffice?t("hq"):office.country||t("branch")));if(office.name)col.append(el("p","",office.name));if(office.city||office.address)col.append(el("p","",[office.city,office.address].filter(Boolean).join(" · ")));(office.phones||[]).filter(Boolean).forEach(value=>col.append(phone(value)));return col;}));
    const cta=document.querySelector("#cta-office-phones");if(cta)cta.replaceChildren(...(active?.phones||[]).filter(Boolean).map(value=>phone(value,"cta__phone")));
    const mobile=document.querySelector("#mmenu-office-phones");if(mobile)mobile.replaceChildren(...(active?.phones||[]).filter(Boolean).map(value=>phone(value)));
    document.querySelectorAll("[data-office-copy]").forEach(node=>{const key=node.dataset.officeCopy;if(key==="portfolioLabel")node.textContent=t("portfolio",lang);else if(key==="officeHeading")node.textContent=active?.headOffice? t("officeHeading",lang):({uz:"Filial ma’lumotlari",ru:"Информация о филиале",tr:"Şube bilgileri",en:"Branch details",de:"Standortinformationen"}[lang]);else node.textContent=t(key,lang);});
    for(const node of [document.querySelector("#office-current"),document.querySelector("#office-current-mobile")])if(node)node.textContent=active?.city||active?.country||"";
    const picker=document.querySelector("#office-options");
    if(picker)picker.replaceChildren(...offices.map(office=>{
      const btn=el("button","office-choice"+(office.id===active?.id?" is-current":""));btn.type="button";btn.dataset.officeId=office.id;
      const image=el("span","office-choice__image");image.style.backgroundImage=`linear-gradient(0deg,rgba(8,34,25,.74),rgba(8,34,25,.06)),url("${String(office.image||"assets/img/botanic-gate.jpg").replace(/["\\\n\r]/g,"")}")`;
      const mark=el("span","office-choice__mark",office.code||"");image.append(mark);
      const body=el("span","office-choice__body");body.append(el("strong","",office.headOffice?t("hq",lang):office.country||t("branch",lang)),el("span","",office.city||""),el("small","",languages[office.language]||languages.uz));
      btn.append(image,body);return btn;
    }));
    return active;
  }
  window.KC_OFFICE_UI={offices,render,copy};
  render(localStorage.getItem("kc-office"));
  addEventListener("kc-language",()=>render(localStorage.getItem("kc-office")));
})();
