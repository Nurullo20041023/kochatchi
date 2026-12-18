(() => {
  const cards = document.querySelector("#catalog-grid");
  const filter = document.querySelector("#catalog-category");
  const search = document.querySelector("#catalog-search");
  const status = document.querySelector("#catalog-status");
  const controls = document.querySelector("#catalog-controls");
  const toggle = document.querySelector("#catalog-toggle");
  const dialog = document.querySelector("#catalog-detail");
  const translations = {
    uz: {
      heading:"Ko‘chatlar katalogi",search:"Mahsulot nomi bo‘yicha qidirish",all:"Barcha toifalar",choose:"Toifani tanlang",
      none:"Bu toifada hozircha mahsulot yo‘q.",error:"Katalogni yuklab bo‘lmadi.",
      open:"Toifani ochish",details:"Batafsil",back:"Katalogga qaytish",previous:"Oldingi",
      next:"Keyingi",count:"mahsulot",close:"Yopish",product:"Mahsulot"
    },
    ru: {
      heading:"Каталог растений",search:"Поиск по названию",all:"Все категории",choose:"Выберите категорию",
      none:"В этой категории пока нет товаров.",error:"Не удалось загрузить каталог.",
      open:"Открыть категорию",details:"Подробнее",back:"Вернуться в каталог",previous:"Назад",
      next:"Далее",count:"товар",close:"Закрыть",product:"Товар"
    },
    en: {
      heading:"Plant catalogue",search:"Search plants by name",all:"All categories",choose:"Choose a category",
      none:"There are no products in this category yet.",error:"Could not load the catalogue.",
      open:"Browse category",details:"View details",back:"Back to catalogue",previous:"Previous",
      next:"Next",count:"products",close:"Close",product:"Product"
    },
    tr: {
      heading:"Bitki kataloğu",search:"Bitki adına göre ara",all:"Tüm kategoriler",choose:"Kategori seçin",
      none:"Bu kategoride henüz ürün yok.",error:"Katalog yüklenemedi.",
      open:"Kategoriyi aç",details:"Ürün bilgileri",back:"Kataloğa dön",previous:"Önceki",
      next:"Sonraki",count:"ürün",close:"Kapat",product:"Ürün"
    },
    de: {
      heading:"Pflanzenkatalog",search:"Pflanzen suchen",all:"Alle Kategorien",choose:"Kategorie auswählen",
      none:"In dieser Kategorie gibt es noch keine Produkte.",error:"Katalog konnte nicht geladen werden.",
      open:"Kategorie öffnen",details:"Produkt ansehen",back:"Zurück zum Katalog",previous:"Zurück",
      next:"Weiter",count:"Produkte",close:"Schließen",product:"Produkt"
    }
  };
  const categoryNames = {
    Archalar:{ru:"Ёлки",en:"Fir trees",tr:"Köknarlar",de:"Tannen"},
    Gullar:{ru:"Цветы",en:"Flowers",tr:"Çiçekler",de:"Blumen"},
    "Atirgullar":{ru:"Розы",en:"Roses",tr:"Güller",de:"Rosen"}
  };
  const categoryIds = window.KC_CONTENT?.categoryIds || {};
  const lang = () => translations[document.documentElement.lang] || translations.uz;
  const categoryLabel = name => categoryNames[name]?.[document.documentElement.lang] || name;
  const make = (tag,text,className) => {
    const node=document.createElement(tag);
    if(text) node.textContent=text;
    if(className) node.className=className;
    return node;
  };
  const imageFor = product => {
    const image=make("img");
    image.src=product.image;
    image.alt=product.name;
    image.loading="lazy";
    image.decoding="async";
    return image;
  };
  const draftProductIds = new Set(["a167cfef-8ba3-4abe-85eb-8a8f601566a0","61917114-fe10-404d-8dfc-acd4d2bd3156","68b6df90-a1f5-4589-a107-a4f83cd48be6","26bfe233-2c38-46c4-9b8d-40547b196f48","a603d81a-beb5-411e-80dc-b56b157233ed","9ea81c23-4d4b-4d99-bf46-ee42168fa44e"]);
  const isPlaceholder = product => product.published===false || (draftProductIds.has(product.id) && product.published!==true);
  const isRose = product => product.id==="rose" || /atirgul/i.test(product.name);
  let products=[];
  let visibleProducts=[];
  let selected="";
  let selectedIndex=0;
  let loading=true;
  let failed=false;
  let returnFocus=null;

  function openProduct(index) {
    if(!visibleProducts.length) return;
    selectedIndex=(index+visibleProducts.length)%visibleProducts.length;
    const product=visibleProducts[selectedIndex];
    const text=lang();
    dialog.querySelector("[data-catalog-back]").textContent=text.back;
    const photo=dialog.querySelector("[data-product-image]");
    photo.src=product.image;
    photo.alt=product.name;
    photo.loading="eager";
    dialog.querySelector("[data-product-category]").textContent=categoryLabel(product.category);
    dialog.querySelector("[data-product-name]").textContent=product.name;
    dialog.querySelector("[data-product-description]").textContent=product.description||"";
    const detail=dialog.querySelector("[data-product-detail]");
    detail.textContent=product.detail||"";
    detail.hidden=!product.detail;
    const price=dialog.querySelector("[data-product-price]");
    price.textContent=product.price||"";
    price.hidden=!product.price;
    dialog.querySelector("[data-product-count]").textContent=(selectedIndex+1)+" / "+visibleProducts.length;
    dialog.querySelector("[data-product-previous]").textContent=text.previous;
    dialog.querySelector("[data-product-next]").textContent=text.next;
    dialog.querySelector("[data-product-previous]").disabled=visibleProducts.length<2;
    dialog.querySelector("[data-product-next]").disabled=visibleProducts.length<2;
    window.ScrollTrigger?.refresh(true);
  }

  function renderFolders(names) {
    cards.replaceChildren(...names.map(name=>{
      const group=name==="Atirgullar"?products.filter(isRose):products.filter(product=>product.category===name);
      const folder=make("button","","kc-folder");
      folder.type="button";
      folder.setAttribute("aria-label",lang().open+" — "+categoryLabel(name));
      const cover=make("span","","kc-folder-image");
      const photo=imageFor(group[0]||{name:categoryLabel(name),image:"assets/img/planting.jpg"});
      cover.append(photo);
      const copy=make("span","","kc-folder-copy");
      copy.append(make("strong",categoryLabel(name)),make("span",group.length+" "+lang().count));
      folder.append(cover,copy);
      folder.onclick=()=>{
        if(name==="Atirgullar") {location.hash="category=roses";return;}
        const stableId=categoryIds[name];
        if(stableId) location.hash="category="+encodeURIComponent(stableId);
        else {selected=name;render();}
      };
      return folder;
    }));
  }

  function render() {
    const text=lang();
    document.querySelector("#catalog .sec-head .h2").textContent=text.heading;
    const query=search.value.trim().toLocaleLowerCase();
    const available=[...new Set(products.map(product=>product.category))];
    const flowers=products.filter(product=>product.category==="Gullar");
    if(flowers.some(isRose)) {
      if(!available.includes("Atirgullar")) available.push("Atirgullar");
      if(!flowers.some(product=>!isRose(product))&&available.includes("Gullar")) available.splice(available.indexOf("Gullar"),1);
    }
    available.sort((a,b)=>a.localeCompare(b));
    filter.replaceChildren(new Option(text.all,""));
    for(const name of available) filter.add(new Option(categoryLabel(name),name,name===selected,name===selected));
    filter.setAttribute("aria-label",text.all);
    document.querySelector("[data-catalog-choose]").textContent=text.choose;
    search.placeholder=text.search;
    search.setAttribute("aria-label",text.search);
    controls.hidden=false;
    search.hidden=!selected;
    toggle.hidden=!selected;
    toggle.textContent=text.back;
    toggle.setAttribute("aria-expanded",String(Boolean(selected)));
    toggle.disabled=loading||failed;
    if(!selected) {
      status.textContent=failed?text.error:"";
      visibleProducts=[];
      renderFolders(available);
      window.ScrollTrigger?.refresh(true);
      return;
    }
    const roseCategory=selected==="roses"||selected==="Atirgullar";
    const chosenCategory=roseCategory?"Gullar":available.find(name=>categoryIds[name]===selected) || selected;
    filter.value=roseCategory?"Atirgullar":chosenCategory;
    const inCategory=products.filter(product=>(roseCategory?isRose(product):product.category===chosenCategory) ||
      (selected==="trees" && product.category==="Ignabargli daraxtlar"));
    visibleProducts=inCategory.filter(product=>
      (product.name+" "+product.category+" "+product.description).toLocaleLowerCase().includes(query));
    const heading=document.querySelector("#catalog .sec-head .h2");
    const selectedLabel=roseCategory?categoryLabel("Atirgullar"):categoryLabel(chosenCategory);
    heading.textContent=selectedLabel;
    status.textContent=loading?"":failed?text.error:visibleProducts.length?"":text.none;
    cards.replaceChildren(...visibleProducts.map((product,index)=>{
      const card=make("article","","kc-product-card");
      const picture=make("button","","kc-product-card-image");
      picture.type="button";
      picture.setAttribute("aria-label",text.details+" — "+product.name);
      picture.append(imageFor(product));
      picture.onclick=()=>{returnFocus=picture;openProduct(index);dialog.showModal();};
      const body=make("div","","kc-product-card-copy");
      body.append(make("p",categoryLabel(product.category),"kc-category"),make("h3",product.name),make("p",product.description||""));
      if(product.price) body.append(make("strong",product.price));
      const details=make("button",text.details,"kc-product-link");
      details.type="button";
      details.onclick=()=>{returnFocus=details;openProduct(index);dialog.showModal();};
      body.append(details);
      card.append(picture,body);
      return card;
    }));
    window.ScrollTrigger?.refresh(true);
  }

  document.querySelector("[data-catalog-back]").onclick=()=>dialog.close();
  dialog.querySelector("[data-product-previous]").onclick=()=>openProduct(selectedIndex-1);
  dialog.querySelector("[data-product-next]").onclick=()=>openProduct(selectedIndex+1);
  dialog.addEventListener("close",()=>{if(returnFocus?.isConnected)returnFocus.focus();});
  dialog.addEventListener("keydown",event=>{
    if(event.key==="ArrowLeft") openProduct(selectedIndex-1);
    if(event.key==="ArrowRight") openProduct(selectedIndex+1);
  });
  toggle.addEventListener("click",()=>{
    if(location.hash.startsWith("#category=")) location.hash="catalog";
    selected="";
    search.value="";
    render();
    cards.querySelector("button")?.focus();
  });
  function syncCategoryFromHash(){
    const id=new URLSearchParams(location.hash.slice(1)).get("category")||"";
    selected=id==="roses"?"roses":Object.keys(categoryIds).find(name=>categoryIds[name]===id)||"";
    search.value="";
    render();
    if(selected) document.querySelector("#catalog").scrollIntoView({behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth"});
  }
  addEventListener("hashchange",syncCategoryFromHash);
  filter.addEventListener("change",()=>{
    selected=filter.value;
    search.value="";
    const stableId=categoryIds[selected];
    if(stableId) location.hash="category="+encodeURIComponent(stableId);
    render();
  });
  search.addEventListener("input",render);
  addEventListener("kc-language",render);
  syncCategoryFromHash();
  fetch((window.KC_API_BASE||"")+"/api/catalog").then(response=>{
    if(!response.ok) throw Error(response.status);
    return response.json();
  }).then(data=>{
    products=data.filter(product=>!isPlaceholder(product));
  }).catch(()=>{failed=true;}).finally(()=>{loading=false;render();});
})();
