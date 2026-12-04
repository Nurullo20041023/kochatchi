window.renderOfficeAdmin=({current,t,interfaceLanguages,make,label,button,action,saveContent,refresh})=>{
  const list=document.querySelector("#office-admin-list"),form=document.querySelector("#office-admin-form");
  const fallback=window.KC_DEFAULT_OFFICES||[],offices=Array.isArray(current.offices)&&current.offices.length?current.offices:fallback;
  const fields={code:"officeCode",country:"officeCountry",city:"officeCity",name:"officeName",address:"officeAddress",phones:"officePhones",map:"officeMap",language:"officeLanguage",image:"officeImage"};
  const images=["assets/img/botanic-gate.jpg","assets/img/rose-garden.jpg","assets/img/forest-mist.jpg","assets/img/forest-path.jpg","assets/img/seedlings.jpg"];
  let selected=offices[0]?.id;
  function edit(office){
    if(!office)return;selected=office.id;form.replaceChildren();
    const id=make("input");id.type="hidden";id.name="id";id.value=office.id;
    const code=make("input");code.value=office.code||"";code.maxLength=2;code.required=true;code.name="code";
    const country=make("input");country.value=office.country||"";country.maxLength=100;country.required=true;country.name="country";
    const city=make("input");city.value=office.city||"";city.maxLength=100;city.name="city";
    const name=make("input");name.value=office.name||"";name.maxLength=160;name.name="name";
    const address=make("textarea");address.value=office.address||"";address.maxLength=300;address.rows=2;address.name="address";
    const phones=make("textarea");phones.value=(office.phones||[]).join("\n");phones.maxLength=400;phones.rows=3;phones.name="phones";phones.placeholder=t("officePhonesHint");
    const map=make("input");map.value=office.map||"";map.maxLength=500;map.type="url";map.name="map";map.placeholder="https://maps.google.com/…";
    const language=make("select");language.name="language";
    for(const [value,text] of [["uz","O‘zbekcha"],["ru","Русский"],["tr","Türkçe"],["en","English"],["de","Deutsch"]])language.add(new Option(text,value));language.value=office.language||"uz";
    const image=make("select");image.name="image";for(const src of images)image.add(new Option(src.split("/").at(-1),src));image.value=images.includes(office.image)?office.image:images[0];
    const head=make("input");head.type="checkbox";head.checked=office.headOffice===true;head.name="headOffice";
    const enabled=make("input");enabled.type="checkbox";enabled.checked=office.enabled!==false;enabled.name="enabled";
    form.append(make("h2",office.id?t("editOffice"):t("newOffice")),id,label(t(fields.code),code),label(t(fields.country),country),label(t(fields.city),city),label(t(fields.name),name),label(t(fields.address),address),label(t(fields.phones),phones),label(t(fields.map),map),label(t(fields.language),language),label(t(fields.image),image));
    const flags=make("div");flags.className="office-admin-flags";flags.append(label(t("headOffice"),head),label(t("officeEnabled"),enabled));form.append(flags);
    const save=make("button",t("save").replace(/(\s|\.)+$/,""));save.className="primary";
    form.append(save,button(t("removeOffice"),event=>{event.preventDefault();if(office.headOffice&&offices.filter(o=>o.headOffice).length<2){alert(t("keepHeadOffice"));return;}if(!confirm(t("confirmOffice")))return;const next=offices.filter(o=>o.id!==office.id);action(event.currentTarget,async()=>{await saveContent({kind:"offices",offices:next});selected=next[0]?.id;await refresh();},t("officesSaved"));}));
    form.onsubmit=event=>{event.preventDefault();const next=[...offices],entry={id:office.id||crypto.randomUUID(),code:code.value.trim().toUpperCase(),country:country.value.trim(),city:city.value.trim(),name:name.value.trim(),address:address.value.trim(),phones:phones.value.split(/\n|,/).map(v=>v.trim()).filter(Boolean),map:map.value.trim(),language:language.value,image:image.value,headOffice:head.checked,enabled:enabled.checked};const at=next.findIndex(item=>item.id===entry.id);if(at<0)next.push(entry);else next[at]=entry;action(event.submitter,async()=>{await saveContent({kind:"offices",offices:next});selected=entry.id;await refresh();},t("officesSaved"));};
  }
  list.replaceChildren(...offices.map(office=>{const row=make("div");row.className="office-admin-row";const text=make("span"),strong=make("strong",office.country||office.code),small=make("small",[office.city,office.headOffice?t("headOffice"):""].filter(Boolean).join(" · "));text.append(strong,small);row.append(text,button(t(office.id===selected?"editOffice":"selectOffice"),()=>{selected=office.id;edit(office);list.querySelectorAll("button").forEach(b=>b.textContent=t("selectOffice"));}));return row;}));
  const fresh=document.querySelector("#new-office");if(fresh)fresh.onclick=()=>edit({id:"",code:"",country:"",city:"",name:"",address:"",phones:[],map:"",language:document.documentElement.lang||"uz",image:images[0],enabled:true});
  edit(offices.find(office=>office.id===selected)||offices[0]);
};
