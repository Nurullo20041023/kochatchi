(() => {
  const $ = selector => document.querySelector(selector);
  const login = $("#login"), product = $("#product"), dashboard = $("#dashboard");
  const notice = $("#notice"), language = $("#language"), translations = $("#translations");
  const sectionNames = {hero:"Bosh sahifa",about:"Biz haqimizda",band:"Harakatlanuvchi yozuv",directions:"Yo‘nalishlar",catalog:"Katalog",landscape:"Portfolio",geo:"Geografiya",production:"Ishlab chiqarish",partners:"Hamkorlar",gallery:"Galereya",offices:"Ofislar",contact:"Aloqa"};
  const catalogue = {uz:["Katalog","O‘simliklar katalogi"],ru:["Каталог","Каталог растений"],tr:["Katalog","Bitki kataloğu"],en:["Catalogue","Plant catalogue"],de:["Katalog","Pflanzenkatalog"]};
  for (const [lang,[label,title]] of Object.entries(catalogue)) {
    Object.assign(I18N[lang], {"nav.catalog":label,"catalog.title":title});
  }
  Object.assign(KC_ADMIN_TEXT,{
    projects:["Portfolio","Портфолио","Portfolyo","Portfolio","Portfolio"],officeManagement:["Filiallar va manzillar","Офисы и адреса","Şubeler ve adresler","Offices and locations","Büros und Standorte"],officeAdminHelp:["Filial tilini tanlang va shu hududning aloqa ma’lumotlarini yangilang. Bostonliq bosh ofisi tanlansa barcha filiallar ko‘rsatiladi.","Выберите язык филиала и обновите контакты. При выборе главного офиса в Бостанлыке будут показаны все филиалы.","Şube dilini seçin ve iletişim bilgilerini güncelleyin. Bostonliq merkez ofisi seçilirse tüm şubeler görünür.","Set each branch language and contact details. Choosing the Bostonliq head office shows all branches.","Legen Sie Sprache und Kontaktdaten der Niederlassung fest. Der Hauptsitz Bostonliq zeigt alle Standorte."],officeList:["Mavjud filiallar","Офисы","Mevcut şubeler","Office list","Standorte"],newOffice:["Yangi filial","Новый офис","Yeni şube","Add office","Standort hinzufügen"],editOffice:["Filialni saqlash","Сохранить офис","Şubeyi düzenle","Edit office","Standort bearbeiten"],selectOffice:["Tahrirlash","Редактировать","Düzenle","Edit","Bearbeiten"],officeCode:["Davlat kodi (UZ, RU…)","Код страны (UZ, RU…)","Ülke kodu (UZ, RU…)","Country code (UZ, RU…)","Ländercode (UZ, RU…)"],officeCountry:["Davlat nomi","Страна","Ülke","Country","Land"],officeCity:["Shahar yoki hudud","Город или регион","Şehir veya bölge","City or region","Stadt oder Region"],officeName:["Filial nomi","Название офиса","Şube adı","Office name","Standortname"],officeAddress:["To‘liq manzil","Полный адрес","Tam adres","Full address","Vollständige Adresse"],officePhones:["Telefonlar · har qatorga bittadan","Телефоны · по одному на строку","Telefonlar · her satıra bir tane","Phone numbers · one per line","Telefonnummern · eine pro Zeile"],officePhonesHint:["+7 900 000 00 00","+7 900 000 00 00","+90 500 000 00 00","+1 555 000 0000","+49 000 000000"],officeMap:["Xarita havolasi · ixtiyoriy","Ссылка на карту · необязательно","Harita bağlantısı · isteğe bağlı","Map link · optional","Kartenlink · optional"],officeLanguage:["Filial tanlangandagi sayt tili","Язык сайта для этой локации","Şube için site dili","Website language for this branch","Webseitensprache für diesen Standort"],officeImage:["Tanlash oynasi rasmi","Изображение карточки","Seçim kartı görseli","Location card image","Bild der Standortkarte"],headOffice:["Bosh ofis","Главный офис","Merkez ofis","Head office","Hauptsitz"],officeEnabled:["Saytda tanlash mumkin","Показывать при выборе","Seçimde göster","Show in location picker","Im Standortmenü zeigen"],removeOffice:["Filialni o‘chirish","Удалить офис","Şubeyi sil","Delete office","Standort löschen"],confirmOffice:["Bu filial o‘chirilsinmi?","Удалить этот офис?","Bu şube silinsin mi?","Delete this office?","Diesen Standort löschen?"],keepHeadOffice:["Kamida bitta bosh ofis qolishi kerak.","Нужно оставить хотя бы один главный офис.","En az bir merkez ofis kalmalı.","Keep at least one head office.","Mindestens ein Hauptsitz muss bestehen bleiben."],officesSaved:["Filiallar saqlandi.","Офисы сохранены.","Şubeler kaydedildi.","Office details saved.","Standorte gespeichert."],portfolioAdminHelp:["Loyiha haqida kerakli ma’lumotlarni kiriting. Maydonlar ixtiyoriy.","Укажите нужные сведения о проекте. Все поля необязательны.","Proje için gerekli bilgileri girin. Tüm alanlar isteğe bağlıdır.","Enter the project details you need. All fields are optional.","Geben Sie die gewünschten Projektdaten ein. Alle Felder sind optional."]
  });
  Object.assign(KC_ADMIN_TEXT,{
    allCategories:["Toifalar","Категории","Kategoriler","Categories","Kategorien"],newCategory:["Yangi toifa","Новая категория","Yeni kategori","New category","Neue Kategorie"],
    site:["Sayt boshqaruvi","Управление сайтом","Site yönetimi","Website management","Websiteverwaltung"],
    categoryStep:["1-qadam · Toifalar","Шаг 1 · Категории","1. adım · Kategoriler","Step 1 · Categories","Schritt 1 · Kategorien"],
    selectCategory:["Mavjud toifani tanlang","Выберите категорию","Mevcut kategoriyi seçin","Choose an existing category","Vorhandene Kategorie wählen"],
    categoryName:["Yangi toifa nomi","Название категории","Yeni kategori adı","Category name","Kategoriename"],
    categoryHelp:["Toifani yarating yoki tanlab nomini o‘zgartiring. Keyin mahsulotga shu toifani belgilang.","Создайте категорию или выберите её для переименования. Затем назначьте её товару.","Kategori oluşturun veya seçip adını değiştirin. Ardından ürüne atayın.","Create or rename a category, then assign it to a product.","Kategorie erstellen oder umbenennen und einem Produkt zuweisen."],
    addCategory:["Yangi toifa qo‘shish","Добавить категорию","Kategori ekle","Add category","Kategorie hinzufügen"],
    renameCategory:["Toifa nomini o‘zgartirish","Переименовать категорию","Kategoriyi yeniden adlandır","Rename category","Kategorie umbenennen"],
    productStep:["2-qadam · Mahsulot","Шаг 2 · Товар","2. adım · Ürün","Step 2 · Product","Schritt 2 · Produkt"],
    productHelp:["Yangi mahsulot qoralama saqlanadi. Saytda ko‘rsatish uchun pastdagi belgini yoqing.","Новый товар сохраняется как черновик. Включите отметку ниже, чтобы показать его на сайте.","Yeni ürün taslak olarak kaydedilir. Sitede göstermek için aşağıdaki seçeneği açın.","New products save as drafts. Turn on the option below to show them on the site.","Neue Produkte werden als Entwurf gespeichert. Aktivieren Sie die Option unten, um sie zu veröffentlichen."],
    showInCatalogue:["Sayt katalogida ko‘rsatish","Показывать в каталоге","Katalogda göster","Show in catalogue","Im Katalog anzeigen"],
    publishHelp:["Belgilanmasa, mahsulot faqat admin panelda qoladi.","Без отметки товар виден только администратору.","İşaretlenmezse ürün yalnızca yöneticiye görünür.","Leave unchecked to keep it visible only in the admin panel.","Ohne Häkchen ist das Produkt nur im Adminbereich sichtbar."],
    productListHelp:["Qoralama mahsulotlar mijozlarga ko‘rinmaydi. Keraklisini ro‘yxatdan nashr qiling.","Черновики не видны клиентам. Публикуйте нужные товары из списка.","Taslaklar müşterilere görünmez. İstediğiniz ürünü listeden yayınlayın.","Drafts stay hidden from customers. Publish selected products from this list.","Entwürfe bleiben für Kunden verborgen. Gewünschte Produkte hier veröffentlichen."],
    productSearch:["Mahsulotlarni qidirish…","Поиск товаров…","Ürün ara…","Search products…","Produkte suchen…"],
    categorySelect:["Toifani tanlang","Выберите категорию","Kategori seçin","Choose a category","Kategorie auswählen"],
    published:["Saytda ko‘rinadi","Опубликовано","Yayında","Published","Veröffentlicht"],
    draft:["Qoralama · mijozlarga ko‘rinmaydi","Черновик · не виден клиентам","Taslak · müşterilere görünmez","Draft · hidden from customers","Entwurf · für Kunden verborgen"],
    publishToSite:["Saytda ko‘rsatish","Опубликовать","Yayınla","Publish","Veröffentlichen"],
    hideFromSite:["Saytdan yashirish","Скрыть с сайта","Siteden gizle","Hide from site","Auf Website ausblenden"],
    catalogAdmin:["Katalog boshqaruvi","Управление каталогом","Katalog yönetimi","Catalogue management","Katalogverwaltung"],
    catalogAdminHelp:["Mahsulotni saqlang, keyin keraklisini saytga chiqaring.","Сохраните товар и публикуйте на сайте только нужные.","Ürünü kaydedin, yalnızca istediklerinizi sitede yayınlayın.","Save products as drafts, then publish only the ones you choose.","Speichern Sie Produkte als Entwurf und veröffentlichen Sie nur ausgewählte."],
    drafts:["Qoralamalar","Черновики","Taslaklar","Drafts","Entwürfe"],
    allProducts:["Barcha mahsulotlar","Все товары","Tüm ürünler","All products","Alle Produkte"],
    manageCategories:["Toifalarni boshqarish","Управление категориями","Kategorileri yönet","Manage categories","Kategorien verwalten"],
    categoryHelpShort:["Yangi toifa qo‘shish yoki nomini o‘zgartirish","Добавить категорию или изменить название","Yeni kategori ekleyin veya yeniden adlandırın","Add a category or rename one","Kategorie hinzufügen oder umbenennen"],
    fullSite:["Butun sayt","Весь сайт","Tüm site","Full website","Ganze Website"],
    siteAdminHelp:["Bosh sahifadan pastki qismigacha matn, rasm, havola va bo‘limlarni shu yerdan boshqaring.","Управляйте текстами, изображениями, ссылками и разделами от главной страницы до подвала.","Ana sayfadan alt bölüme kadar metinleri, görselleri, bağlantıları ve bölümleri buradan yönetin.","Manage the text, images, links and sections from the first screen through the footer.","Verwalten Sie Texte, Bilder, Links und Bereiche vom Einstieg bis zum Fußbereich."],
    translationHelp:["Bo‘limni tanlang, matnni o‘zgartiring va saqlang. Pastdagi bo‘limlar saytning yuqorisidan pastigacha tartiblangan.","Выберите раздел, измените текст и сохраните. Разделы ниже идут сверху вниз по странице.","Bölümü seçin, metni düzenleyip kaydedin. Aşağıdaki bölümler sayfanın yukarısından aşağıya sıralıdır.","Choose a section, edit its text and save. Sections follow the page from top to bottom.","Wählen Sie einen Bereich, bearbeiten und speichern Sie den Text. Die Bereiche folgen der Seite von oben nach unten."],
    sectionFilter:["Sayt bo‘limi","Раздел сайта","Site bölümü","Website section","Websitebereich"],
    allText:["Barcha matnlar","Все тексты","Tüm metinler","All text","Alle Texte"],
    navigationText:["Menyu va tugmalar","Меню и кнопки","Menü ve düğmeler","Navigation and buttons","Menü und Schaltflächen"],
    openingText:["Bosh sahifa va kirish qismi","Главный экран","Açılış alanı","Opening section","Einstiegsbereich"],
    aboutGroup:["Biz haqimizda","О компании","Hakkımızda","About","Über uns"],
    directionsGroup:["Yo‘nalishlar","Направления","Faaliyetler","Directions","Angebote"],
    catalogGroup:["Katalog","Каталог","Katalog","Catalogue","Katalog"],
    geographyGroup:["Geografiya","География","Coğrafya","Geography","Geografie"],
    productionGroup:["Ishlab chiqarish","Производство","Üretim","Production","Produktion"],
    galleryGroup:["Galereya","Галерея","Galeri","Gallery","Galerie"],
    officesGroup:["Ofislar","Офисы","Ofisler","Offices","Standorte"],
    footerGroup:["Pastki qism","Подвал сайта","Alt bölüm","Footer","Fußbereich"],
    imageAdminHelp:["Rasmni almashtirsangiz, saytdagi tegishli joy ham yangilanadi.","При замене изображения соответствующий участок сайта обновится.","Görsel değişince sitedeki ilgili alan da güncellenir.","Replacing an image updates the corresponding part of the site.","Beim Bildwechsel wird der zugehörige Websitebereich aktualisiert."],
    linksAdminHelp:["WhatsApp, Facebook, telefon va xarita manzillarini tahrirlang.","Измените WhatsApp, Facebook, телефоны и адреса карт.","WhatsApp, Facebook, telefon ve harita bağlantılarını düzenleyin.","Edit WhatsApp, Facebook, phone numbers and map links.","Bearbeiten Sie WhatsApp, Facebook, Telefonnummern und Kartenlinks."],
    sectionAdminHelp:["Bo‘limni yashiring yoki sayt sahifasidagi o‘rnini o‘zgartiring.","Скрывайте разделы и меняйте их порядок на странице.","Bölümleri gizleyin veya sayfadaki sıralarını değiştirin.","Hide sections or change their order on the page.","Blenden Sie Bereiche aus oder ändern Sie ihre Reihenfolge."],
    linkWhatsApp:["WhatsApp","WhatsApp","WhatsApp","WhatsApp","WhatsApp"],linkFacebook:["Facebook","Facebook","Facebook","Facebook","Facebook"],
    linkInstagram:["Instagram","Instagram","Instagram","Instagram","Instagram"],linkTelegram:["Telegram","Telegram","Telegram","Telegram","Telegram"],
    linkPhone:["Telefon","Телефон","Telefon","Phone","Telefon"],linkMap:["Xarita","Карта","Harita","Map","Karte"]
  });
  KC_ADMIN_TEXT.landscape=["Portfolio","Портфолио","Portfolyo","Portfolio","Portfolio"];
  const draftProductIds = new Set(["a167cfef-8ba3-4abe-85eb-8a8f601566a0","61917114-fe10-404d-8dfc-acd4d2bd3156","68b6df90-a1f5-4589-a107-a4f83cd48be6","26bfe233-2c38-46c4-9b8d-40547b196f48","a603d81a-beb5-411e-80dc-b56b157233ed","9ea81c23-4d4b-4d99-bf46-ee42168fa44e"]);
  const isPublished = entry => entry.published===true || (entry.published!==false && !draftProductIds.has(entry.id));
  const textSections=[
    ["allText",""],["navigationText","nav,cta"],["openingText","preloader,hero,mq"],
    ["aboutGroup","about,stats"],["directionsGroup","dir"],["catalogGroup","catalog"],
    ["geographyGroup","geo"],["productionGroup","prod"],["partners","partners"],["galleryGroup","gal"],
    ["officesGroup","off"],["footerGroup","foot"]
  ];
  let current, previewUrl;

  const interfaceLanguages = ["uz","ru","tr","en","de"];
  const translationSections = {preloader:"openingText",hero:"openingText",mq:"openingText",about:"aboutGroup",stats:"aboutGroup",dir:"directionsGroup",catalog:"catalogGroup",geo:"geographyGroup",prod:"productionGroup",partners:"partners",gal:"galleryGroup",off:"officesGroup",foot:"footerGroup",nav:"navigationText",cta:"navigationText"};
  const translationFields = {
    label:["Bo‘lim yorlig‘i","Метка раздела","Bölüm etiketi","Section label","Bereichsbezeichnung"],title:["Sarlavha","Заголовок","Başlık","Title","Titel"],intro:["Kirish matni","Вводный текст","Giriş metni","Introduction","Einleitung"],statement:["Asosiy fikr","Основной текст","Ana ifade","Main statement","Kernaussage"],p1:["Matn · 1-qism","Текст · часть 1","Metin · 1. bölüm","Text · part 1","Text · Teil 1"],p2:["Matn · 2-qism","Текст · часть 2","Metin · 2. bölüm","Text · part 2","Text · Teil 2"],quote:["Iqtibos","Цитата","Alıntı","Quote","Zitat"],team:["Jamoa matni","Текст о команде","Ekip metni","Team text","Teamtext"],more:["Qo‘shimcha matn","Дополнительный текст","Ek metin","Additional text","Zusätzlicher Text"],eyebrow:["Kichik sarlavha","Надзаголовок","Üst başlık","Eyebrow","Dachzeile"],sub:["Qisqa izoh","Краткое описание","Kısa açıklama","Short description","Kurzbeschreibung"],btn1:["Birinchi tugma","Первая кнопка","Birinci düğme","First button","Erster Button"],btn2:["Ikkinchi tugma","Вторая кнопка","İkinci düğme","Second button","Zweiter Button"],scroll:["Pastga yo‘naltiruvchi yozuv","Подсказка прокрутки","Kaydırma yönlendirmesi","Scroll prompt","Scroll-Hinweis"],text:["Matn","Текст","Metin","Text","Text"],founded:["Tashkil topgan yil","Год основания","Kuruluş yılı","Founding year","Gründungsjahr"],years:["Tajriba yillari","Лет опыта","Deneyim yılı","Years of experience","Erfahrungsjahre"],countries:["Davlatlar soni","Количество стран","Ülke sayısı","Countries served","Länder"],sites:["Loyihalar soni","Количество проектов","Proje sayısı","Project count","Projekte"],tag:["Joy nomi","Название площадки","Alan adı","Site label","Standortname"],addr:["Manzil","Адрес","Adres","Address","Adresse"],d:["Tavsif","Описание","Açıklama","Description","Beschreibung"],t:["Nomi","Название","Adı","Name","Name"],slogan:["Shior","Слоган","Slogan","Slogan","Slogan"],rights:["Mualliflik yozuvi","Строка авторских прав","Telif satırı","Copyright line","Copyright-Zeile"],top:["Yuqoriga qaytish yozuvi","Текст кнопки наверх","Yukarı çık düğmesi","Back to top label","Nach oben-Text"],visit:["Sayt havolasi yozuvi","Текст ссылки на сайт","Site bağlantısı metni","Website link label","Text des Website-Links"],less:["Yopish tugmasi","Кнопка «Свернуть»","Kapat düğmesi","Show less button","Weniger-Schaltfläche"]
  };
  function translationLabel(key) {
    const languageIndex=interfaceLanguages.indexOf(interfaceLang), parts=key.split("."), group=parts.shift();
    const section=translationSections[group] ? t(translationSections[group]) : group;
    let field=parts.pop()||"", item=parts.join(" · ");
    const itemNames={import:"Import",export:"Eksport",legend:"Xarita belgisi",c:"Davlat",bp:"Ko‘chat bog‘i",ft:"Gul bog‘i"};
    item=item.split(".").map(part=>itemNames[part]||(/^\d+$/.test(part)?part:part.replace(/[-_]/g," ").replace(/\b\w/g,c=>c.toLocaleUpperCase()))).join(" · ");
    if (/^\d+$/.test(item)) field=translationFields[field]?.[languageIndex]||`Matn ${item}`;
    else field=translationFields[field]?.[languageIndex]||field.replace(/[-_]/g," ").replace(/\b\w/g,c=>c.toLocaleUpperCase());
    return [section,item,field].filter(Boolean).join(" · ");
  }
  const langPicker = $("#admin-lang");
  const validLang = lang => interfaceLanguages.includes(lang);
  let interfaceLang = new URLSearchParams(location.search).get("lang") ||
    localStorage.getItem("kc-admin-lang") || localStorage.getItem("kc-lang") || "uz";
  if (!validLang(interfaceLang)) interfaceLang = "uz";
  const t = key => KC_ADMIN_TEXT[key]?.[interfaceLanguages.indexOf(interfaceLang)] || key;
  function translateInterface() {
    document.documentElement.lang = interfaceLang;
    document.title = "KO‘CHATCHI | " + t("admin");
    langPicker.value = interfaceLang;
    document.querySelector("header nav a").href = "/?lang=" + interfaceLang + "#catalog";
    langPicker.setAttribute("aria-label",t("language"));
    for (const node of document.querySelectorAll("[data-admin-i18n]")) node.textContent = t(node.dataset.adminI18n);
    product.elements.price.placeholder = t("pricePlaceholder");
    $("#product-search").placeholder = t("productSearch");
    $("#preview").alt = t("image");
    $("#product-title").textContent = t(product.elements.id.value ? "editTitle" : "add");
    if (current && !dashboard.hidden) {
      renderProducts();
      renderTranslations();
      renderProjectAdmin({current,t,interfaceLanguages,make,label,button,action,picture,saveContent,refresh});
      renderOfficeAdmin({current,t,interfaceLanguages,make,label,button,action,saveContent,refresh});
      renderPartnerAdmin({current,t,interfaceLanguages,make,label,button,action,picture,saveContent,refresh});
      renderImages();
      for (const [i, label] of $("#section-list").querySelectorAll("label").entries()) {
        label.lastChild.textContent = t(Object.keys(sectionNames)[i]);
      }
      renderOrder();
    }
  }
  langPicker.onchange = () => {
    interfaceLang = langPicker.value;
    localStorage.setItem("kc-admin-lang",interfaceLang);
    const url = new URL(location.href);
    url.searchParams.set("lang",interfaceLang);
    history.replaceState(null,"",url);
    translateInterface();
    message("");
  };
  translateInterface();
  $("#login-layout").hidden=false;
  dashboard.hidden=true;

  function message(text, error = false) {
    notice.textContent = text;
    notice.hidden = !text;
    notice.dataset.error = String(error);
  }
  function make(tag, text) {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    return node;
  }
  function label(text, field) {
    const node = make("label", text);
    node.append(field);
    return node;
  }
  function button(text, action) {
    const node = make("button", text);
    node.type = "button";
    node.onclick = action;
    return node;
  }
  async function api(url, method = "GET", data) {
    const response = await fetch((window.KC_API_BASE||"") + url, { method, credentials: "include", headers: data == null ? {} : {"Content-Type":"application/json"}, body: data == null ? undefined : JSON.stringify(data) });
    const result = await response.json();
    if (!response.ok) {
      if (response.status === 401 && url !== "/api/login") loggedOut();
      throw Object.assign(Error(result.error), { status: response.status });
    }
    return result;
  }
  async function action(trigger, task, success) {
    if (trigger) trigger.disabled = true;
    message("");
    try { await task(); message(success); }
    catch (error) { message(error.status ? t(({401: trigger?.form === login ? "invalidLogin" : "expired",429:"rate",413:"large",422:"format"})[error.status] || "error") : error.message || t("error"), true); }
    finally { if (trigger) trigger.disabled = false; }
  }
  function loggedOut() {
    dashboard.hidden = true;
    $("#logout").hidden = true;
    $("#login-layout").hidden = false;
    login.reset();
  }
  function view(name) {
    for (const id of ["products","site","landscape-admin","partners-admin","offices-admin"]) $("#" + id).hidden = id !== name;
    for (const item of document.querySelectorAll("[data-view]")) item.setAttribute("aria-pressed", String(item.dataset.view === name));
  }
  function showPreview(src) {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    previewUrl = src instanceof File ? URL.createObjectURL(src) : null;
    const preview = $("#preview");
    preview.hidden = !src;
    if (src) preview.src = previewUrl || src;
    else preview.removeAttribute("src");
  }
  function edit(entry) {
    product.reset();
    for (const key of ["id","name","category","description","detail","price"]) product.elements[key].value = entry?.[key] || "";
    product.elements.published.checked = entry ? isPublished(entry) : false;
    product.elements.photo.required = !entry;
    $("#product-title").textContent = t(entry ? "editTitle" : "add");
    showPreview(entry?.image);
  }
function categoryControls(){
 const source=$("#category-source");
 source.replaceChildren(new Option(t("newCategory"),""), ...current.categories.map(name=>new Option(name,name)));
 source.onchange=()=>{
  $("#category-name").value=source.value;
  $("#category-save").textContent=t(source.value?"renameCategory":"addCategory");
  $("#category-remove").disabled=!source.value || current.products.some(p=>p.category===source.value);
 };
 source.onchange();
}
(function categoryEvents(){
 async function changeCategory(trigger,name){
  await action(trigger,async()=>{
   await saveContent({kind:"category",old:$("#category-source").value,name});
   renderProducts();
  },t("save"));
 }
 $("#category-editor").onsubmit=e=>{e.preventDefault();changeCategory(e.submitter,$("#category-name").value.trim())};
 $("#category-remove").onclick=e=>{if(confirm($("#category-source").value+" — "+t("confirm")))changeCategory(e.currentTarget,"")};
})();
  function renderProducts() {
 categoryControls();
    const publishedCount=current.products.filter(isPublished).length;
    $("#count-products").textContent=current.products.length;
    $("#count-published").textContent=publishedCount;
    $("#count-drafts").textContent=current.products.length-publishedCount;
    $("#count-categories").textContent=current.categories.length;
    const categorySelect=product.elements.category;
    const selectedCategory=categorySelect.value;
    categorySelect.replaceChildren(new Option(t("categorySelect"),""),...current.categories.map(category=>new Option(category,category)));
    if(selectedCategory && !current.categories.includes(selectedCategory)) categorySelect.add(new Option(selectedCategory,selectedCategory));
    categorySelect.value=selectedCategory;
    const categoryFilter=$("#product-category-filter"), categoryFilterValue=categoryFilter.value;
    categoryFilter.replaceChildren(new Option(t("allCategories"),""),...current.categories.map(category=>new Option(category,category)));
    categoryFilter.value=categoryFilterValue;
    const statusFilter=$("#product-status-filter"), statusFilterValue=statusFilter.value;
    statusFilter.replaceChildren(new Option(t("allProducts"),""),new Option(t("published"),"published"),new Option(t("drafts"),"draft"));
    statusFilter.value=statusFilterValue;
    const query=$("#product-search").value.trim().toLocaleLowerCase();
    const entries=current.products.filter(entry=>(entry.name+" "+entry.category).toLocaleLowerCase().includes(query)&&(!categoryFilter.value||entry.category===categoryFilter.value)&&(!statusFilter.value||(statusFilter.value==="published")==isPublished(entry)));
    $("#product-list").replaceChildren(...entries.map(entry => {
      const row = make("article");
      row.className = "product-row";
      const img = make("img");
      img.src = entry.image;
      img.alt = "";
      img.loading = "lazy";
      img.onerror=()=>{img.onerror=null;img.src="/assets/img/planting.jpg";};
      const info = make("div");
      const status=make("small",isPublished(entry)?t("published"):t("draft"));
      status.className="product-status"+(isPublished(entry)?" product-status--live":" product-status--draft");
      info.append(make("strong",entry.name), make("p",entry.category),status);
      const publish = button(t(isPublished(entry)?"hideFromSite":"publishToSite"), () => action(publish, async () => {
        await api("/api/admin/product","POST",{id:entry.id,name:entry.name,category:entry.category,description:entry.description,detail:entry.detail||"",price:entry.price||"",published:!isPublished(entry)});
        await refresh();
      }, t("saved")));
      const change = button(t("edit"), () => {
        edit(entry);
        product.scrollIntoView({block:"start"});
        product.elements.name.focus();
      });
      const remove = button(t("remove"), () => {
        if (!confirm(entry.name + " — " + t("confirm"))) return;
        action(remove, async () => {
          await api("/api/admin/product/" + entry.id, "DELETE");
          if (product.elements.id.value === entry.id) edit();
          await refresh();
        }, t("removed"));
      });
      const actions=make("div");
      actions.className="product-actions";
      actions.append(publish,change,remove);
      row.append(img, info, actions);
      return row;
    }));
    if (!entries.length) $("#product-list").append(make("p",t("empty")));
  }
  async function picture(file, maxSide = 1600, quality = .84) {
    if (!file) return "";
    if (file.size > 30 * 1024 * 1024) throw Error(t("large"));
    let bitmap;
    try { bitmap = await createImageBitmap(file); }
    catch { throw Error(t("format")); }
    try {
      const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
      const canvas = make("canvas");
      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      canvas.getContext("2d").drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      return canvas.toDataURL("image/webp", quality);
    } finally { bitmap.close(); }
  }
  function renderTranslations() {
    const original = I18N[language.value];
    const values = current.translations[language.value] || {};
    const sectionFilter=$("#text-section-filter"), sectionValue=sectionFilter.value;
    sectionFilter.replaceChildren(...textSections.map(([key,prefixes])=>new Option(t(key),prefixes)));
    sectionFilter.value=sectionValue;
    $("#translation-list").replaceChildren(...Object.entries(original).map(([key, base]) => {
      const field = make(base.length > 85 ? "textarea" : "input");
      field.name = key;
      field.value = values[key] ?? base;
      field.maxLength = 2000;
      const row = label(translationLabel(key), field);
      row.dataset.base = base;
      row.dataset.key = key;
      return row;
    }));
    filterTranslations();
  }
  function filterTranslations() {
    const query = $("#text-search").value.toLocaleLowerCase();
    const prefixes=$("#text-section-filter").value.split(",").filter(Boolean);
    for (const row of $("#translation-list").children) {
      const key=row.dataset.key;
      const inSection=!prefixes.length||prefixes.some(prefix=>key===prefix||key.startsWith(prefix+"."));
      row.hidden = !inSection || !(row.querySelector("input,textarea").value + " " + row.textContent).toLocaleLowerCase().includes(query);
    }
  }
  function renderSite() {
    renderTranslations();
    const linkCounts={phone:0,map:0};
    $("#link-list").replaceChildren(...KC_SCHEMA.links.map(key => {
      let title;
      if(key.startsWith("https://wa.me/")) title=t("linkWhatsApp");
      else if(key.includes("facebook.com")) title=t("linkFacebook");
      else if(key.includes("instagram.com")) title=t("linkInstagram");
      else if(key.includes("t.me/")) title=t("linkTelegram");
      else if(key.startsWith("tel:")) title=t("linkPhone")+" "+(++linkCounts.phone);
      else if(key.includes("maps")||key.includes("goo.gl")) title=t("linkMap")+" "+(++linkCounts.map);
      else title=key;
      const field = make("input");
      field.name = key;
      field.value = current.links[key] || "";
      field.placeholder = title;
      return label(title, field);
    }));
    $("#section-list").replaceChildren(...Object.entries(sectionNames).map(([key, title]) => {
      const field = make("input");
      field.type = "checkbox";
      field.value = key;
      field.checked = !current.hidden.includes(key);
      const row = label(t(key), field);
      row.className = "check";
      row.prepend(field);
      return row;
    }));
    renderImages();
    renderSettings();
  }
  function renderImages() {
    const imageSection={"botanic-gate.jpg":"hero","forest-path.jpg":"about","seedlings.jpg":"about","team.jpg":"about","conifers-up.jpg":"directions","tree.jpg":"directions","forest-mist.jpg":"directions","pots.jpg":"production","lawn.jpg":"geo","rose-garden.jpg":"directions","planting.jpg":"production","rose-red.jpg":"directions","sprout.jpg":"production","big-trees.jpg":"directions","bouquet.jpg":"gallery","tropical.jpg":"gallery","flowers-red.jpg":"gallery","field.jpg":"production"};
    $("#images").replaceChildren(...KC_SCHEMA.images.map(key => {
      const row = make("div");
      row.className = "image-row";
      const img = make("img");
      img.alt = "";
      img.loading = "lazy";
      img.src = current.media[key] || "/" + key;
      const file = make("input");
      file.type = "file";
      file.accept = "image/jpeg,image/png,image/webp,image/heic,image/heif";
      const save = button(t("replace"), () => action(save, async () => {
        if (!file.files[0]) throw Error(t("choose"));
        await saveContent({kind:"media",key,value:await picture(file.files[0])});
        renderImages();
      }, t("replaced")));
      const reset = button(t("reset"), () => action(reset, async () => {
        await saveContent({kind:"media",key,value:""});
        renderImages();
      }, t("restored")));
      reset.hidden = !current.media[key];
      const filename=key.split("/").at(-1);
      row.append(img, label(t(imageSection[filename]||"site")+" · "+filename,file), save, reset);
      return row;
    }));
  }
  async function refresh() {
    current = await api("/api/admin/state");
    if(!Array.isArray(current.offices)||!current.offices.length)current.offices=window.KC_DEFAULT_OFFICES||[];
    renderProducts();
    renderProjectAdmin({current,t,interfaceLanguages,make,label,button,action,picture,saveContent,refresh});
    renderOfficeAdmin({current,t,interfaceLanguages,make,label,button,action,saveContent,refresh});
    renderPartnerAdmin({current,t,interfaceLanguages,make,label,button,action,picture,saveContent,refresh});
  }
  async function saveContent(payload) {
    await api("/api/admin/content","POST",payload);
    current = await api("/api/admin/state");
  }
  async function openDashboard() {
    await refresh();
    renderSite();
    edit();
    view("products");
    $("#login-layout").hidden = true;
    dashboard.hidden = false;
    $("#logout").hidden = false;
  }
  login.onsubmit = event => {
    event.preventDefault();
    action(event.submitter, async () => {
      await api("/api/login","POST",Object.fromEntries(new FormData(login)));
      login.reset();
      await openDashboard();
    }, "");
  };
  $("#logout").onclick = event => action(event.currentTarget, async () => {
    await api("/api/admin/logout","POST");
    loggedOut();
  }, "");
  for (const item of document.querySelectorAll("[data-view]")) item.onclick = () => view(item.dataset.view);
  $("#new-project").onclick=()=>{renderProjectAdmin({current,t,interfaceLanguages,make,label,button,action,picture,saveContent,refresh});$("#project-admin-form").scrollIntoView({behavior:"smooth",block:"start"});};
  $("#new-product").onclick = () => edit();
  product.elements.photo.onchange = () => {
    const selected = product.elements.photo.files[0];
    if (selected) showPreview(selected);
    else showPreview(current.products.find(p => p.id === product.elements.id.value)?.image);
  };
  product.onsubmit = event => {
    event.preventDefault();
    action(event.submitter, async () => {
      const {photo,published,...fields} = Object.fromEntries(new FormData(product));
      await api("/api/admin/product","POST",{...fields,published:product.elements.published.checked,image:await picture(photo.size ? photo : null)});
      edit();
      await refresh();
    }, t("saved"));
  };
  language.onchange = renderTranslations;
  $("#text-search").oninput = filterTranslations;
  $("#text-section-filter").onchange = filterTranslations;
  $("#product-category-filter").onchange = renderProducts;
  $("#product-status-filter").onchange = renderProducts;
  $("#jump-to-product").onclick = () => {
    edit();
    product.scrollIntoView({behavior:"smooth",block:"start"});
    product.elements.name.focus({preventScroll:true});
  };
  for(const shortcut of document.querySelectorAll(".site-shortcuts a")) shortcut.addEventListener("click",()=>{
    const target=$(shortcut.getAttribute("href"));
    if(target?.tagName==="DETAILS") target.open=true;
  });
  translations.onsubmit = event => {
    event.preventDefault();
    const lang = language.value;
    const values = Object.fromEntries([...Object.entries(current.translations[lang] || {}).filter(([key]) => key.startsWith("settings.")), ...[...new FormData(translations)].filter(([key,value]) => I18N[lang][key] !== value)]);
    action(event.submitter, () => saveContent({kind:"translations",lang,values}), t("textSaved"));
  };
  $("#links").onsubmit = event => {
    event.preventDefault();
    const values = Object.fromEntries([...new FormData(event.target)].filter(([,value]) => value.trim()).map(([key,value]) => [key,value.trim()]));
    action(event.submitter, async () => {
      if (Object.values(values).some(v => !/^(https:\/\/\S+|tel:\+?[\d ()-]+|mailto:[^\s]+)$/i.test(v))) throw Error(t("linkError"));
      await saveContent({kind:"links",values});
    }, t("linksSaved"));
  };
  $("#sections").onsubmit = event => {
    event.preventDefault();
    const values = [...event.target.querySelectorAll("input:not(:checked)")].map(field => field.value);
    action(event.submitter, () => saveContent({kind:"hidden",values}), t("sectionsSaved"));
  };

  const settingsForm = $("#settings");
  const settingKeys = ["seo","founding","years","countries","sites"];
  const settingDefaults = {seo:"Kochat Chi — 2008-yildan beri Yevropa seleksiyasidagi ko‘chatlar, archalar, manzarali o‘simliklar importi va atirgul eksporti. Botanic Park, Toshkent.",founding:"2008",years:"18",countries:"4",sites:"2"};
  let sectionOrder = Object.keys(sectionNames);
  function renderOrder() {
    $("#section-order").replaceChildren(...sectionOrder.map((key,i) => {
      const row = make("div");
      row.className = "order-row";
      row.append(make("span",t(key)));
      for (const [delta,direction,symbol] of [[-1,"up","↑"],[1,"down","↓"]]) {
        const move = button(symbol,() => {
          [sectionOrder[i],sectionOrder[i+delta]] = [sectionOrder[i+delta],sectionOrder[i]];
          renderOrder();
          const nextRow = $("#section-order").children[i+delta];
          (nextRow.querySelectorAll("button")[delta < 0 ? 0 : 1].disabled ? nextRow.querySelector("button:not(:disabled)") : nextRow.querySelectorAll("button")[delta < 0 ? 0 : 1])?.focus();
        });
        move.disabled = !sectionOrder[i+delta];
        move.setAttribute("aria-label",t(direction) + " — " + t(key));
        row.append(move);
      }
      return row;
    }));
  }
  // Saqlangan tartibda yo'q yangi bo'lim (masalan, Hamkorlar) oxiriga emas, o'zining standart o'rniga qo'yiladi.
  function mergeOrder(saved, defaults) {
    const result = [...new Set(saved.filter(key => defaults.includes(key)))];
    for (const [index,key] of defaults.entries()) {
      if (result.includes(key)) continue;
      const previous = defaults.slice(0,index).reverse().find(item => result.includes(item));
      result.splice(previous ? result.indexOf(previous) + 1 : 0, 0, key);
    }
    return result;
  }
  function renderSettings() {
    const saved = current.translations.uz || {};
    const keys = Object.keys(sectionNames);
    const custom = (saved["settings.order"] || "").split(",").filter(key => keys.includes(key));
    sectionOrder = mergeOrder(custom, keys);
    for (const key of settingKeys) settingsForm.elements[key].value = saved["settings." + key] ?? settingDefaults[key];
    renderOrder();
  }
  settingsForm.onsubmit = event => {
    event.preventDefault();
    action(event.submitter,async () => {
      const values = {...current.translations.uz};
      for (const key of settingKeys) values["settings." + key] = settingsForm.elements[key].value.trim();
      values["settings.order"] = sectionOrder.join(",");
      await saveContent({kind:"translations",lang:"uz",values});
    },t("savedSettings"));
  };

  openDashboard().catch(error => {
    loggedOut();
    if (error.status !== 401) message(t("error"),true);
  });
  $("#product-search").oninput=renderProducts;
})();
