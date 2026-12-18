// Admin: Hamkorlar (logo, nom, ma'lumot, ixtiyoriy sayt havolasi). admin.js refresh() va til almashganda chaqiradi.
window.renderPartnerAdmin = ({current,t,interfaceLanguages,make,label,button,action,picture,saveContent,refresh}) => {
  const list = document.querySelector("#partner-admin-list");
  const form = document.querySelector("#partner-admin-form");
  if (!list || !form) return;
  const partners = Array.isArray(current.partners) ? current.partners : [];
  const languageNames = {uz:"O‘zbekcha",ru:"Русский",tr:"Türkçe",en:"English",de:"Deutsch"};

  const monogram = name => String(name || "").trim().split(/\s+/).filter(Boolean).slice(0,2).map(word => [...word][0]).join("").toLocaleUpperCase() || "—";
  // server.cjs savePartner bilan bir xil qoida: "example.com" -> "https://example.com/", faqat http(s).
  function normalizeUrl(value) {
    value = String(value || "").trim();
    if (!value) return "";
    if (!/^https?:\/\//i.test(value)) value = "https://" + value.replace(/^\/+/,"");
    let parsed = null;
    try { parsed = new URL(value); } catch {}
    if (!parsed || !["http:","https:"].includes(parsed.protocol) || parsed.username || parsed.password ||
      !/^[^.]+(?:\.[^.]+)+$/.test(parsed.hostname) || parsed.href.length > 600) return null;
    return parsed.href;
  }
  const host = value => { try { return new URL(value).hostname.replace(/^www\./,""); } catch { return ""; } };
  function logoBox(src, name, className = "partner-logo-preview") {
    const box = make("div");
    box.className = className;
    if (src) {
      const img = Object.assign(make("img"),{src,alt:"",loading:"lazy",decoding:"async"});
      img.onerror = () => img.replaceWith(Object.assign(make("span",monogram(name)),{className:"partner-monogram"}));
      box.append(img);
    } else box.append(Object.assign(make("span",monogram(name)),{className:"partner-monogram"}));
    return box;
  }
  const payload = (partner, changes = {}) => ({
    kind:"partner", id:partner.id, name:partner.name, url:partner.url || "", logo:partner.logo || null,
    order:partner.order ?? 0, published:partner.published === true,
    translations:Object.fromEntries(interfaceLanguages.map(lang => [lang,{description:partner.translations?.[lang]?.description || ""}])),
    ...changes
  });

  function edit(partner = {}) {
    form.replaceChildren();
    form.noValidate = false;
    let logo = partner.logo || null;

    const heading = make("h2", t(partner.id ? "editPartner" : "newPartner"));

    // 1. Logo
    const logoInput = Object.assign(make("input"),{type:"file",accept:"image/jpeg,image/png,image/webp"});
    const preview = make("div");
    const removeLogo = button(t("removeLogo"), () => { logo = null; logoInput.value = ""; drawLogo(); });
    removeLogo.className = "partner-logo-remove";
    const logoHelp = make("small", t("partnerLogoHelp"));
    const logoField = make("div");
    logoField.className = "partner-logo-field";
    const logoControls = make("div");
    logoControls.className = "partner-logo-controls";
    logoControls.append(label(t("partnerLogo"), logoInput), logoHelp, removeLogo);
    logoField.append(preview, logoControls);

    // 2. Nomi (majburiy)
    const name = Object.assign(make("input"),{name:"name",maxLength:120,required:true,autocomplete:"organization",value:partner.name || ""});
    function drawLogo() {
      preview.replaceChildren(logoBox(logo, name.value));
      removeLogo.hidden = !logo;
    }
    name.addEventListener("input", () => { if (!logo) drawLogo(); });

    // 3. Ma'lumot (5 tilda, ixtiyoriy)
    const descriptions = make("fieldset");
    descriptions.className = "partner-descriptions";
    descriptions.append(make("legend", t("partnerDescription")));
    const descriptionHelp = make("p", t("partnerDescriptionHelp"));
    descriptionHelp.className = "admin-hint";
    descriptions.append(descriptionHelp);
    const descriptionInputs = {};
    for (const lang of interfaceLanguages) {
      const group = make("details");
      const value = partner.translations?.[lang]?.description || "";
      group.open = lang === "uz" || Boolean(value && lang === document.documentElement.lang);
      group.append(make("summary", lang.toUpperCase() + " · " + languageNames[lang] + (value ? " ✓" : "")));
      const field = Object.assign(make("textarea"),{maxLength:1000,rows:4,value});
      field.lang = lang;
      field.setAttribute("aria-label", t("partnerDescription") + " — " + languageNames[lang]);
      group.append(field);
      descriptions.append(group);
      descriptionInputs[lang] = field;
    }

    // 4. Sayt havolasi (ixtiyoriy)
    const website = Object.assign(make("input"),{name:"url",type:"text",inputMode:"url",autocomplete:"url",maxLength:500,placeholder:"https://example.com",value:partner.url || "",spellcheck:false});
    website.addEventListener("input", () => website.setCustomValidity(""));

    // 5. Tartib va nashr
    const order = Object.assign(make("input"),{type:"number",min:0,max:9999,step:1,value:partner.order ?? 0});
    const orderLabel = label(t("partnerOrder"), order);
    orderLabel.append(make("small", t("partnerOrderHelp")));
    const published = Object.assign(make("input"),{type:"checkbox",checked:partner.published === true});
    const publishRow = make("label");
    publishRow.className = "publish-check";
    const publishText = make("span");
    publishText.append(make("strong", t("showPartner")), make("small", t("showPartnerHelp")));
    publishRow.append(published, publishText);

    const save = make("button", t("save"));
    save.className = "primary";
    const actions = make("div");
    actions.className = "actions";
    actions.append(save, button(t("clear"), () => edit()));

    form.append(heading, logoField, label(t("partnerName"), name), descriptions, label(t("partnerWebsite"), website), orderLabel, publishRow, actions);
    drawLogo();

    logoInput.onchange = () => {
      const file = logoInput.files[0];
      if (!file) return;
      action(save, async () => {
        try { logo = await picture(file, 400, .92); drawLogo(); }
        finally { logoInput.value = ""; }
      }, t("logoReady"));
    };

    form.onsubmit = event => {
      event.preventDefault();
      const url = normalizeUrl(website.value);
      if (url === null) {
        website.setCustomValidity(t("partnerWebsiteError"));
        website.reportValidity();
        return;
      }
      action(event.submitter, async () => {
        if (!name.value.trim()) throw Error(t("partnerNameRequired"));
        await saveContent(payload(partner, {
          name:name.value.trim(), url, logo, order:order.value, published:published.checked,
          translations:Object.fromEntries(interfaceLanguages.map(lang => [lang,{description:descriptionInputs[lang].value.trim()}]))
        }));
        await refresh();
      }, t("partnerSaved"));
    };
  }

  list.replaceChildren(...partners.map(partner => {
    const row = make("article");
    row.className = "partner-row";
    const info = make("div");
    info.className = "partner-row-info";
    const status = make("small", t(partner.published ? "published" : "draft"));
    status.className = "product-status " + (partner.published ? "product-status--live" : "product-status--draft");
    info.append(make("strong", partner.name));
    if (partner.url) {
      const link = Object.assign(make("a", host(partner.url) || partner.url),{href:partner.url,target:"_blank",rel:"noopener noreferrer"});
      link.className = "partner-row-link";
      info.append(link);
    }
    info.append(status);
    const toggle = button(t(partner.published ? "hideFromSite" : "publishToSite"), () => action(toggle, async () => {
      await saveContent(payload(partner, {published:!partner.published}));
      await refresh();
    }, t("partnerSaved")));
    const change = button(t("edit"), () => {
      edit(partner);
      form.scrollIntoView({behavior:"smooth",block:"start"});
    });
    const remove = button(t("remove"), () => {
      if (!confirm(partner.name + " — " + t("confirm"))) return;
      action(remove, async () => {
        await saveContent({kind:"delete-partner",id:partner.id});
        await refresh();
      }, t("partnerRemoved"));
    });
    const actions = make("div");
    actions.className = "partner-row-actions";
    actions.append(toggle, change, remove);
    row.append(logoBox(partner.logo, partner.name), info, actions);
    return row;
  }));
  if (!partners.length) list.append(Object.assign(make("p", t("partnerEmpty")),{className:"admin-hint"}));

  const fresh = document.querySelector("#new-partner");
  if (fresh) fresh.onclick = () => { edit(); form.scrollIntoView({behavior:"smooth",block:"start"}); form.querySelector("input[name=name]")?.focus({preventScroll:true}); };
  edit();
};
