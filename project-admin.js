window.renderProjectAdmin = ({current,t,interfaceLanguages,make,label,button,action,picture,saveContent,refresh}) => {
  const list = document.querySelector("#project-admin-list");
  const form = document.querySelector("#project-admin-form");
  const fields = {title:["Nomi","Название","Başlık","Title","Titel"],summary:["Qisqa tavsif","Краткое описание","Özet","Summary","Kurzbeschreibung"],description:["To‘liq tavsif","Полное описание","Açıklama","Description","Beschreibung"],location:["Manzil","Местоположение","Konum","Location","Standort"]};
  const translated = (key) => fields[key][interfaceLanguages.indexOf(document.documentElement.lang)] || fields[key][0];
  function edit(project = {}) {
    form.replaceChildren();
    const order = make("input");
    order.type = "number"; order.min = 0; order.max=9999; order.value = project.order ?? 0;
    const published = make("input");
    published.type = "checkbox"; published.checked = project.published ?? false;
    const photoInput = make("input");
    photoInput.type = "file"; photoInput.accept = "image/jpeg,image/png,image/webp"; photoInput.multiple = true;
    const coverInput = make("input");
    coverInput.type = "file"; coverInput.accept = photoInput.accept;
    let cover = project.cover || null;
    const photos = [...(project.photos || [])];
    const coverPreview = make("div"), gallery = make("div");
    gallery.className="admin-project-gallery";
    const thumb = src => Object.assign(make("img"),{src,alt:"",loading:"lazy"});
    function preview() {
      coverPreview.replaceChildren(...(cover ? [thumb(cover),button(t("remove"),()=>{cover=null;coverInput.value="";preview()})] : []));
      gallery.replaceChildren(...photos.map((src,index) => {
        const tile = make("div");
        const shift = offset => { [photos[index],photos[index+offset]]=[photos[index+offset],photos[index]]; preview(); };
        const left = button("←",()=>shift(-1)), right = button("→",()=>shift(1));
        left.setAttribute("aria-label",t("previousPhoto")); right.setAttribute("aria-label",t("nextPhoto"));
        left.disabled=index===0;right.disabled=index===photos.length-1;
        tile.append(thumb(src),left,right,button(t("remove"),()=>{photos.splice(index,1);preview()}));
        return tile;
      }));
    }
    form.append(make("h2",project.id?t("editTitle"):t("newProject")),label(t("order"),order),label(t("publishedProject"),published),label(t("projectCover"),coverInput),coverPreview,label(t("projectPhotos"),photoInput),gallery);
    const inputs = {};
    for (const lang of interfaceLanguages) {
      const group = make("details");
      group.open = lang === "uz";
      group.append(make("summary", lang.toUpperCase()));
      inputs[lang] = {};
      for (const [key,limit] of Object.entries({title:160,summary:400,description:10000,location:200})) {
        const field=make(key==="description"||key==="summary"?"textarea":"input");
        field.value=project.translations?.[lang]?.[key]||"";field.maxLength=limit;
        field.required=false;
        group.append(label(translated(key),field));inputs[lang][key]=field;
      }
      form.append(group);
    }
    const save=make("button",t("save"));save.className="primary";
    form.append(save,button(t("clear"),()=>edit()));
    const load = (input, operation) => action(save,async()=>{try{await operation();preview();}finally{input.value="";}},t("images"));
    coverInput.onchange=()=>{if(coverInput.files[0])load(coverInput,async()=>{cover=await picture(coverInput.files[0]);});};
    photoInput.onchange=()=>load(photoInput,async()=>{
      const files=[...photoInput.files];
      if (photos.length+files.length>16) throw Error(t("photoLimit"));
      const uploaded = [];
      for (const file of files) uploaded.push(await picture(file));
      photos.push(...uploaded);
    });
    form.onsubmit = event => {
      event.preventDefault();
      action(event.submitter,async()=>{
        const translations=Object.fromEntries(Object.entries(inputs).map(([lang, values])=>[lang,Object.fromEntries(Object.entries(values).map(([key,input])=>[key,input.value]))]));
        await saveContent({kind:"project",id:project.id,translations,order:order.value,published:published.checked,cover,photos});
        await refresh();
      },t("projectSaved"));
    };
    preview();
  }
  list.replaceChildren(...current.projects.map(project=>{
    const row=make("div");
    const title=project.translations.uz?.title||({uz:"Nomsiz loyiha",ru:"Без названия",tr:"İsimsiz proje",en:"Untitled project",de:"Ohne Titel"}[document.documentElement.lang]||"Portfolio");
    row.append(make("strong",title+" · "+t(project.published?"publishedProject":"draftProject")+" "),button(t("edit"),()=>{edit(project);form.scrollIntoView({block:"start"});}),button(t("remove"),event=>{
      if (!confirm(title+" — "+t("confirm"))) return;
      action(event.currentTarget,async()=>{await saveContent({kind:"delete-project",id:project.id});await refresh();},t("projectSaved"));
    }));
    return row;
  }));
  edit();
};
