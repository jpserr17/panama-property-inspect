(function () {
'use strict';
const kind='property',prefix='INSP',cfg=window.LEADGEN_CONFIG||{};
function configured(){
  return cfg.leadPrefix===prefix && /^[1-9][0-9]{7,14}$/.test(cfg.whatsappNumber) &&
         ['es','en'].includes(cfg.defaultLang) && !cfg.webhookUrl;
}
if(!configured())return;
const photo='assets/property.webp';
const areaPhotos={"boquete": "assets/boquete.webp", "coronado": "assets/coronado.webp", "pedasi": "assets/pedasi.webp"};

const SPEC = {"es": {"start": "Hola, solicito una cotización de inspección de propiedad", "fields": [{"id": "profile", "label": "Perfil", "values": ["Comprador extranjero", "Comprador de obra nueva", "Comprador local o propietario", "Inversionista a distancia", "Corredor o asesor"]}, {"id": "zone", "label": "Zona", "values": ["Ciudad de Panamá", "Coronado o playas del Pacífico", "Boquete o Chiriquí", "Pedasí o Azuero", "Bocas del Toro, Panamá Oeste u otra"]}, {"id": "size", "label": "Tamaño", "values": ["Apartamento menor de 150 m²", "Casa o apartamento de 150 a 300 m²", "Villa o propiedad de más de 300 m²", "Comercial o varias unidades"]}, {"id": "outcome", "label": "Objetivo", "values": ["Inspección antes de comprar", "Revisión antes de la entrega", "Humedad, goteras o grietas", "Inspección remota por video"]}, {"id": "blocker", "label": "Prioridad", "values": ["Inspector independiente bilingüe", "Cierre en menos de 7 días", "Compra a distancia", "Saber qué defectos revisar"]}, {"id": "budget", "label": "Presupuesto", "values": ["USD 325 a 500", "USD 500 a 800", "USD 800 a 1200 o más", "Cotización comercial"]}], "marker": "[INSP-V1|es] ", "terms": "Autorizo a Red de Inspección Panamá a compartir mi número de WhatsApp y los datos de esta consulta con Constructora Greco's únicamente para contactarme, confirmar cobertura y cotizar la inspección.", "review_zones": []}, "en": {"start": "Hi, I would like a property inspection quote", "fields": [{"id": "profile", "label": "Profile", "values": ["Foreign buyer", "New-build buyer", "Local buyer or owner", "Remote investor", "Agent or advisor"]}, {"id": "zone", "label": "Area", "values": ["Panama City", "Coronado or Pacific beaches", "Boquete or Chiriquí", "Pedasí or Azuero", "Bocas del Toro, Panama West or other"]}, {"id": "size", "label": "Size", "values": ["Apartment under 150 m²", "House or apartment from 150 to 300 m²", "Villa or property over 300 m²", "Commercial or multiple units"]}, {"id": "outcome", "label": "Goal", "values": ["Pre-purchase inspection", "Pre-handover inspection", "Moisture, leaks or cracks", "Remote video inspection"]}, {"id": "blocker", "label": "Priority", "values": ["Independent bilingual inspector", "Closing in under 7 days", "Buying remotely", "Which defects to check"]}, {"id": "budget", "label": "Budget", "values": ["USD 325 to 500", "USD 500 to 800", "USD 800 to 1200 or more", "Commercial quote"]}], "marker": "[INSP-V1|en] ", "terms": "I authorize Panama Inspect Network to share my WhatsApp number and these inquiry details with Constructora Greco's only to contact me, confirm coverage and quote the inspection.", "review_zones": []}};
const FIELDS = {"profile": ["Expat / Foreign Buyer (Residency or Relocation)", "New-Build Condo/Home Buyer (Developer Handover)", "Local Panamanian Buyer / Homeowner", "Remote Investor (Buying from Abroad)", "Real Estate Agent / Relocation Advisor"], "zone": ["panama_city", "coronado", "boquete", "pedasi", "bocas_other"], "size": ["condo_small", "house_mid", "villa_large", "commercial"], "outcome": ["Pre-purchase full inspection before signing/closing", "New-build developer snagging / punchlist before handover", "Moisture, roof leak, mold, or structural crack evaluation", "Remote inspection + live video walkthrough"], "blocker": ["Hard to find an independent bilingual inspector", "Tight closing deadline (need inspection within 7 days)", "Buying remotely and need someone trustworthy on site", "Unsure what Panama-specific defects to verify"], "budget": ["$325–$500 USD", "$500–$800 USD", "$800–$1,200+ USD", "Custom Commercial"]};
  const ZONE_DATA = {
    panama_city: {
      en: "Panama City",
      es: "Ciudad de Panamá",
      travelFee: 0,
      risksEn: ["Finishes", "Window seals", "Plumbing", "Electrical panel"],
      risksEs: ["Acabados", "Sellos de ventanas", "Plomería", "Tablero eléctrico"]
    },
    coronado: {
      en: "Coronado, Gorgona & Pacific Beaches",
      es: "Coronado, Gorgona y Playas del Pacífico",
      travelFee: 60,
      risksEn: ["Corrosion", "Roof", "Septic system", "Termites"],
      risksEs: ["Corrosión", "Techo", "Sistema séptico", "Comején"]
    },
    boquete: {
      en: "Boquete & Chiriquí Highlands",
      es: "Boquete y Tierras Altas (Chiriquí)",
      travelFee: 75,
      risksEn: ["Drainage", "Roof", "Moisture", "Backup power"],
      risksEs: ["Drenaje", "Techo", "Humedad", "Planta eléctrica"]
    },
    pedasi: {
      en: "Pedasí, Playa Venao & Azuero",
      es: "Pedasí, Playa Venao y Azuero",
      travelFee: 110,
      risksEn: ["Well and water tank", "Septic system", "Corrosion", "Termites"],
      risksEs: ["Pozo y tanque de agua", "Sistema séptico", "Corrosión", "Comején"]
    },
    bocas_other: {
      en: "Bocas del Toro / Panamá Oeste / Other",
      es: "Bocas del Toro / Panamá Oeste / Otra zona",
      travelFee: 90,
      risksEn: ["Moisture", "Water supply", "Roof", "Electrical panel"],
      risksEs: ["Humedad", "Agua", "Techo", "Tablero eléctrico"]
    }
  };

  const SIZE_BASE = {
    condo_small: { min: 325, max: 475 },
    house_mid: { min: 450, max: 675 },
    villa_large: { min: 650, max: 975 },
    commercial: { min: 850, max: 1450 }
  };



const areaGuide={"index":["A quote you can compare","Una cotización que puedas comparar","Ask for a sample report and the total with travel. If you are buying remotely, check whether the inspector can show you the findings by video before signing.","Pide un informe de muestra y el total con traslado. Si compras a distancia, confirma si pueden mostrarte los hallazgos por video antes de firmar."],"panama_city":["Before taking the keys","Antes de recibir las llaves","For a 120 m² condo in Panama City, the planning range is $325–$475. Ask the inspector to label photos by room so you can give the developer a clear list of repairs at handover.","Para un apartamento de 120 m² en Ciudad de Panamá, el estimado es de $325 a $475. Pide que identifiquen las fotos por habitación para entregar a la promotora una lista de reparaciones."],"coronado":["Compare the full trip cost","Compara el costo con traslado","A 120 m² condo in Coronado comes to an estimated $385–$535 including $60 for travel. Check whether the inspector already includes the trip and ask for close-ups of balcony railings and exterior fittings.","Para un apartamento de 120 m² en Coronado, el estimado es de $385 a $535 con $60 de traslado incluidos. Revisa si ya te cobraron el viaje y pide fotos de las barandas y los herrajes exteriores."],"boquete":["Follow the rainwater","Por dónde sale el agua","For a 200 m² house in Boquete, allow $525–$750 including $75 for travel. Ask for photos of the downspouts, drains and the uphill side of the house, especially after rain.","Para una casa de 200 m² en Boquete, calcula de $525 a $750 con $75 de traslado incluidos. Pide fotos de los bajantes, los drenajes y el lado de la casa que da a la pendiente, sobre todo después de la lluvia."],"pedasi":["Check the water supply","Revisa el suministro de agua","For a house in Pedasí or Playa Venao, ask whether the well, pump, storage tank and septic system need a separate specialist. The estimate includes $110 for travel. Confirm the trip cost for your exact location.","Para una casa en Pedasí o Playa Venao, pregunta si el pozo, la bomba, el tanque y el sistema séptico requieren otro especialista. El estimado incluye $110 de traslado. Confirma el importe hasta tu propiedad."]};
  function taggedSource() {
    const tags = new URLSearchParams(location.search).getAll("utm_source");
    const allowed = ["facebook", "instagram", "reddit", "whatsapp", "google", "email", "partner", "qr", "direct", "share", "related", "facebook-expats", "facebook-coronado", "facebook-g01", "facebook-g02", "facebook-g03"];
    return tags.length === 1 && allowed.includes(tags[0]) ? "tag-" + tags[0] : "";
  }
  function referringSource() {
    if (!document.referrer) return "unknown";
    const ref = new URL(document.referrer);
    if (!["https:", "http:"].includes(ref.protocol) || ref.username || ref.password) return "unknown";
    const host = ref.hostname.replace(/\.$/, "");
    const belongsTo = domain => host === domain || host.endsWith("." + domain);
    const own = [location.hostname.replace(/\.$/, ""), "panamapetimport.com", "panamapropertyinspect.com",
                 "hermeticidadgaspanama.com", "jpserr17.github.io"];
    if (!host || own.some(belongsTo)) return "unknown";
    const google = ["google.com", "google.com.pa", "google.ca", "google.es", "google.co.uk",
                    "google.com.mx", "google.com.co", "google.com.ar", "google.com.br"];
    if (google.some(belongsTo)) return "ref-google";
    if (belongsTo("bing.com")) return "ref-bing";
    if (belongsTo("facebook.com") || belongsTo("fb.com")) return "ref-facebook";
    if (belongsTo("instagram.com")) return "ref-instagram";
    if (belongsTo("reddit.com") || belongsTo("redd.it")) return "ref-reddit";
    if (belongsTo("chatgpt.com") || host === "chat.openai.com") return "ref-chatgpt";
    return "ref-other";
  }
  function sourceLine() {
    const pages = ["panama-city", "coronado", "boquete", "pedasi"];
    const path = location.pathname;
    const page = ["/", "/index", "/index.html"].includes(path) ? "home" :
      pages.find(slug => path === "/" + slug || path === "/" + slug + ".html") || "unknown";
    let channel = "unknown";
    try { channel = taggedSource() || referringSource(); } catch (_) { /* Signal unavailable. */ }
    return "[SRC-V1|" + channel + "|" + page + "]";
  }
  // Count group sessions only. No cookie, form fields, personal contact details or URL are sent.
  function groupSession(source) {
    const off={source, ready(){}, prepare(){}, click(){}};
    try {
      const stop=Date.parse('2027-01-13T00:00:00-05:00');
      if(Date.now()>=stop || location.origin!==cfg.domain || navigator.webdriver ||
         navigator.globalPrivacyControl || navigator.doNotTrack==='1' ||
         /bot\b|crawler|spider|facebookexternalhit|headlesschrome|preview|facebot/i.test(navigator.userAgent))return off;
      const channelPattern=/^facebook-(expats|coronado|g0[123])$/;
      const [,raw,pageToken]=source.split('|'), page=pageToken.slice(0,-1);
      if(page==='unknown')return off;
      const key='lg-group-v1', now=Date.now();
      let prev=null;
      try { prev=JSON.parse(sessionStorage.getItem(key)); }catch(_){}
      const valid=prev && /^[0-9a-f]{32}$/.test(prev.sid) && channelPattern.test(prev.group) &&
          Number.isFinite(prev.at) && prev.at<=now && now-prev.at<1800000;
      function clearSource(){
        try {sessionStorage.removeItem(key)} catch(_){}
        return off;
      }
      let group=raw.startsWith('tag-')?raw.slice(4):'';
      if(!channelPattern.test(group)){
        // Only continue the same tab on a reload or an internal calculator link.
        if(!valid || new URLSearchParams(location.search).has('utm_source') || raw!=='unknown' && !raw.startsWith('ref-'))return clearSource();
        const reload=['reload','back_forward'].includes(performance.getEntriesByType('navigation')[0]?.type) &&
            prev.page===page && history.state?.lgSession===prev.sid;
        const internal=document.referrer && new URL(document.referrer).origin===location.origin &&
            new URL(document.referrer).pathname===prev.path && raw==='unknown';
        if(!reload && !internal)return clearSource();
        group=prev.group;
      }
      const hex=bytes=>Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('');
      const sid=valid && prev.group===group?prev.sid:hex(crypto.getRandomValues(new Uint8Array(16)));
      const promises=new WeakMap();
      const channel='[SRC-V1|tag-'+group+'|'+page+']';
      const send=async event=>{
        try {
          if(Date.now()>=stop)return;
          const res=await fetch('https://lg-pty-f3ea033327.netlify.app/.netlify/functions/registro',{
            method:'POST',body:[group,page,sid,event].join('|'),keepalive:true,credentials:'omit',
            referrerPolicy:'no-referrer',cache:'no-store',redirect:'error'
          });
          return res.ok;
        } catch(_) {return false}
      };
      let viewed=false;
      function visible(){
        if(viewed || document.visibilityState!=='visible' || document.prerendering)return;
        viewed=true;
        document.removeEventListener('visibilitychange',visible);
        document.removeEventListener('prerenderingchange',visible);
        try {
          sessionStorage.setItem(key,JSON.stringify({sid,group,page,path:location.pathname,at:now}));
          history.replaceState({...history.state,lgSession:sid},'');
        }catch(_){}
        send('view').then(ok=>{
          if(!ok)window.addEventListener('online',()=>send('view'),{once:true});
        });
      }
      return {source:channel,
        ready(){
          try {
            document.addEventListener('visibilitychange',visible);
            document.addEventListener('prerenderingchange',visible);
            visible();
          }catch(_){}
        },
        prepare(el,id){
          try {
            promises.delete(el);
            if(!/^(PET-\d{8}-[A-F0-9]{10}|(?:GAS|INSP)-\d{8}-[A-F0-9]{8})$/.test(id))return;
            const bytes=new TextEncoder().encode('leadgen-v1|'+id);
            promises.set(el,crypto.subtle.digest('SHA-256',bytes).then(b=>hex(new Uint8Array(b))).catch(()=>''));
          }catch(_){}
        },
        click(e,el){
          try {
            if(!e.isTrusted || e.defaultPrevented || !viewed ||
               !(e.type==='click' && e.button===0 || e.type==='auxclick' && e.button===1))return;
            const pending=promises.get(el);
            if(pending)pending.then(proof=>{if(proof && !e.defaultPrevented)send(proof)});
          }catch(_){}
        }
      };
    } catch(_) {return off}
  }
  const meter=groupSession(sourceLine());
  const requestSource=meter.source;

  // Language is the only shareable option. Never copy arbitrary query data.
  let renderedSearch;
  function linkLanguage() {
    if (location.search === "?lang=es") return "es";
    if (location.search === "?lang=en") return "en";
    // Preserve an explicit language on a tagged inbound link, never the tag itself.
    const lang = location.search.match(/(?:^\?|&)lang=(en|es)(?:&|$)/);
    if (lang && typeof URLSearchParams !== "undefined" &&
        new URLSearchParams(location.search).getAll("lang").length === 1 && taggedSource()) return lang[1];
    return "";
  }
  function syncLanguageLinks(lang, selected) {
    const suffix = selected || linkLanguage() || lang !== cfg.defaultLang ? "?lang=" + lang : "";
    const pages = ["/", "panama-city.html", "coronado.html", "boquete.html", "pedasi.html"];
    for (const a of document.querySelectorAll("a.brand, .zone-chips a, footer a")) {
      const page = (a.getAttribute("href") || "").split("?")[0];
      if (pages.includes(page)) a.setAttribute("href", page + suffix);
    }
    // The canonical tag always stays query-free. No request or redirect.
    try {
      const page = new URL(document.querySelector('link[rel="canonical"]').href).pathname;
      const aliases = page === "/" ? ["/", "/index", "/index.html"] : [page, page.slice(0, -5)];
      if (!aliases.includes(location.pathname)) return;
      const hash = ["#local", "#red-flags", "#pricing", "#zones", "#faq", "#diagnostic"].includes(location.hash) ? location.hash : "";
      if (suffix !== location.search || hash !== location.hash) {
        history.replaceState(history.state, "", page + suffix + hash);
      }
    } catch (_) { /* Sharing via the internal links still works without history access. */ }
  }

  // The share controls never read a form, the current query, or a WhatsApp draft.
  function installSharing(lang) {
    const panel = document.querySelector(".share-tool");
    if (!panel) return;
    const allowed = ["https://panamapropertyinspect.com/", "https://panamapropertyinspect.com/panama-city.html", "https://panamapropertyinspect.com/coronado.html", "https://panamapropertyinspect.com/boquete.html", "https://panamapropertyinspect.com/pedasi.html"];
    const canonical = document.querySelector('link[rel="canonical"]')?.getAttribute("href");
    if (!allowed.includes(canonical)) return;
    const url = canonical + "?lang=" + lang + "&utm_source=share";
    const es = lang === "es";
    const other = document.querySelector(".related-tool");
    if (other) other.href = other.dataset.destination + "?lang=" + lang + "&utm_source=related";
    const native = panel.querySelector(".send-link");
    const copy = panel.querySelector(".copy-link");
    const feedback = panel.querySelector("output");
    const manual = panel.querySelector("input");
    manual.value = url;
    manual.setAttribute("aria-label", es ? "Enlace público" : "Public link");
    manual.hidden = true;
    feedback.textContent = "";
    function showLink() {
      manual.hidden = false;
      manual.focus();
      manual.select();
      feedback.textContent = es ? "Selecciona Copiar en tu dispositivo." : "Choose Copy on your device.";
    }
    copy.onclick = async () => {
      try {
        await navigator.clipboard.writeText(url);
        feedback.textContent = es ? "Enlace copiado." : "Link copied.";
        manual.hidden = true;
      } catch (_) { showLink(); }
    };
    native.hidden = typeof navigator.share !== "function";
    native.onclick = async () => {
      feedback.textContent = "";
      try { await navigator.share({url}); }
      catch (error) { if (error?.name !== "AbortError") showLink(); }
    };
    panel.hidden = false;
  }


const $=id=>document.getElementById(id), app=$('app'), drawer=$('drawer');
const route=document.documentElement.dataset.route||'';
const languageKey=kind==='property'?'inspect_lang':kind+'_lang';
let lang=linkLanguage()||cfg.defaultLang;
try {
  const saved=localStorage.getItem(languageKey);
  if(!linkLanguage()&&['en','es'].includes(saved))lang=saved;
} catch(_) {}
const t=(en,es)=>lang==='en'?en:es, money=n=>'$'+n.toLocaleString('en-US'), range=(a,b)=>money(a)+'–'+money(b);
const icons={
  down:'<path d="m6 9 6 6 6-6"/>',
  right:'<path d="M3 12h17m-7-7 7 7-7 7"/>',
  close:'<path d="M6 6l12 12M6 18 18 6"/>',
  pin:'<path d="M20 10c0 5.8-8 12-8 12S4 15.8 4 10a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="2.9"/>',
  floor:'<path d="M10 3H3v18h18V3h-6M3 11h6v5m0 5v-1m12-9h-5m-3 0H9"/>',
  plus:'<path d="M4 12h16M12 4v16"/>',
  minus:'<path d="M4 12h16"/>',
  chat:'<path d="M4 16.6a9.3 9.3 0 1 1 3.4 3.2L2.7 21z"/><path d="M8 7q-.9.25-.65 2.1c.55 4.3 4.3 7.3 7.45 7.3q1.6 0 1.85-1.65l-2.65-1.38-1.15 1.02a8.3 8.3 0 0 1-3.32-3.22l.95-1.32L9.15 7Z" fill="currentColor" stroke="none"/>',
  check:'<path d="m4 12 5 5L20 6"/>',
  plane:'<path d="M20 3c-1.9-1.7-4.1 1.4-6.9 4.1L3 6.1 1 8l8.3 3.8-4.4 5.8-2.7-.3-1.2 1.2 4.4 1.6 1.6 3.3 1.1-1.5-.1-2.6 5.6-4L17.4 23l1.8-1.9-1.1-10.3C20.8 8 23.1 5 20 3Z" fill="currentColor" stroke="none"/>',
  alert:'<path d="m10.4 4.5-8 14a1.8 1.8 0 0 0 1.6 2.7h16a1.8 1.8 0 0 0 1.6-2.7l-8-14a1.85 1.85 0 0 0-3.2 0ZM12 9v5m0 3v.1"/>'
};
const icon=n=>'<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[n]+'</svg>';
const escapeHTML=s=>String(s).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const values=id=>SPEC[lang].fields.find(f=>f.id===id).values;
const val=id=>values(id)[FIELDS[id].indexOf(state[id])];
const pick=(id,label,names=values(id),glyph='',placeholder=false)=>`<label class="pick${glyph?' withico':''}" for="${id}"><span>${label}</span>${glyph?icon(glyph):''}<select id="${id}" required data-field>${placeholder?'<option disabled '+(!state[id]?'selected':'')+' value="">'+t('Choose…','Elige…')+'</option>':''}${names.map((n,i)=>'<option '+(FIELDS[id][i]===state[id]?'selected ':'')+'value="'+escapeHTML(FIELDS[id][i])+'">'+escapeHTML(n)+'</option>').join('')}</select>${icon('down')}</label>`;
const languages=()=>`<nav class="langs" aria-label="${t('Language','Idioma')}">${['en','es'].map(l=>`<button type="button" lang="${l}" aria-pressed="${lang===l}" data-lang="${l}">${l.toUpperCase()}</button>`).join('')}</nav>`;
const cta=label=>`<button class="primary" type="button" id="start">${icon('chat')}<span>${label}</span>${icon('right')}</button>`;
const number=(id,label,limit)=>`<div class="number"><label for="${id}">${label}</label><div><button type="button" data-step="-1" aria-label="${t('Decrease','Reducir')}">${icon('minus')}</button><input id="${id}" data-field type="number" required min="1" max="${limit}" inputmode="numeric" step="1" value="${escapeHTML(state[id])}"><button type="button" data-step="1" aria-label="${t('Increase','Aumentar')}">${icon('plus')}</button></div></div>`;
const imageSet=src=>src.replace('.webp','-800.webp')+' 800w, '+src+' 1440w';
function figure(alt){
  const src=areaPhotos[state.zone]||photo;
  return `<img src="${src}" srcset="${imageSet(src)}" sizes="(max-width: 820px) 100vw, (max-width: 1600px) 50vw, 800px" width="1440" height="960" alt="${escapeHTML(alt)}" decoding="async" fetchpriority="high">`;
}
function bottom(label,questions,partner){
  return `<section class="bottom wrap" id="faq"><div><h2>${label}</h2></div><div>${questions.map(([title,copy])=>`<details><summary>${title}${icon('plus')}</summary><p>${copy}</p></details>`).join('')}</div></section>`;
}
function draw(selected=false){
  document.documentElement.lang=lang;
  app.innerHTML=page();
  app.querySelectorAll('a[href^="#"]').forEach(a=>a.onclick=e=>{e.preventDefault();const target=$(a.getAttribute('href').slice(1));if(target){target.tabIndex=-1;target.focus({preventScroll:true});target.scrollIntoView({block:'start'})}});
  app.querySelectorAll('[data-lang]').forEach(el=>el.onclick=()=>{if(el.dataset.lang!==lang){lang=el.dataset.lang;try{localStorage.setItem(languageKey,lang)}catch(_){}draw(true);app.querySelector('[data-lang="'+lang+'"]').focus({preventScroll:true})}});
  app.querySelectorAll('[data-field]').forEach(el=>el.oninput=el.onchange=()=>{state[el.id]=el.value;refresh()});
  app.querySelectorAll('[data-step]').forEach(el=>el.onclick=()=>{
    const box=el.parentElement.querySelector('input');
    box.value=String(Math.min(Number(box.max),Math.max(1,(+box.value||0)+Number(el.dataset.step))));
    box.dispatchEvent(new Event('input'))
  });
  if(typeof activate==='function')activate();
  $('start').onclick=()=>{if($('start').disabled)return;showQuote()};
  refresh();
  document.querySelectorAll('[data-en][data-es]').forEach(el=>el.textContent=el.dataset[lang]);
  const desc=document.querySelector('meta[name="description"]');
  if(desc)desc.content=desc.getAttribute('data-meta-'+lang);
  syncLanguageLinks(lang,selected);
  renderedSearch=location.search;
  try{installSharing(lang)}catch(_){}
}

const state={zone:FIELDS.zone.includes(route)?route:'panama_city',size:route==='panama_city'?'condo_small':'house_mid'};
const logo='<svg viewBox="0 0 44 44" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M3 39V14L25 4v35M10 39V18l8-3v24M25 13l15 7v19M32 18v21M1 39h42"/></svg>';
const areas=()=>t(['Panama City','Coronado','Boquete','Pedasí','Other area'],['C. de Panamá','Coronado','Boquete','Pedasí','Otra zona']);
const sizes=()=>t(['Condo <150 m²','150–300 m²','Over 300 m²','Commercial'],['Apto. <150 m²','150–300 m²','Más de 300 m²','Comercial']);
const partner="Constructora Greco’s";
function page(){
  return `<header class="top wrap"><a href="/" class="brand">${logo}Panama Inspect</a><a href="#local">${t('What to check','Qué revisar')}</a><a href="#faq">${t('Questions','Preguntas')}</a>${languages()}</header>
    <main><section class="propHero">
    <figure>${figure(t('Illustration of a moisture check by a window overlooking Panama City','Ilustración de una revisión de humedad en una ventana frente a la bahía'))}<figcaption><i></i><span id="caption"></span></figcaption></figure>
    <div class="propMain">
    <h1>${t('Home inspections <em>in Panama.</em>','Inspección de viviendas <em>en Panamá.</em>')}</h1>
    <p class="deck">${t('Estimate the cost before you sign.','Calcula el costo antes de firmar.')}</p>
    <div id="diagnostic" class="picks">${pick('zone',t('Location','Ubicación'),areas(),'pin')}${pick('size',t('Property','Inmueble'),sizes(),'floor')}</div>
    <div id="pricing" class="total"><div class="row"><div><span>${t('Estimated cost','Costo estimado')}</span><small id="fee"></small></div><div class="price" aria-live="polite"><span id="price"></span><small>USD</small></div></div></div>
    ${cta(t('Request a written quote','Pedir cotización por escrito'))}
    <p class="disclose">${t('Review your request before sending it on WhatsApp. Ask Constructora Greco’s to confirm the scope, price and date.','Revisa la solicitud antes de enviarla por WhatsApp. Pide a Constructora Greco’s que confirme el alcance, el precio y la fecha.')}</p>
    </div></section>
    <section id="local"><span id="red-flags"></span><div class="wrap"><div><div class="kicker" id="region"></div><h2>${t('What to ask before the visit','Qué preguntar antes de la visita')}</h2></div><div><p id="tip"></p><div id="risks"></div></div></div></section>
    ${bottom(t('Before you book','Antes de reservar'),[
      [t('What affects the estimate?','¿Cómo se calcula el rango?'),t('The starting range depends on property size and type. The calculator adds a travel allowance for locations outside Panama City. Ask for the full price in writing, including travel.','El rango depende del tamaño y tipo de inmueble. La calculadora añade una reserva de traslado fuera de Ciudad de Panamá. Pide el total por escrito, incluido el traslado.')],
      [t('Can I use the report before closing?','¿Puedo ver el informe antes del cierre?'),t('Give the inspector your signing date and ask when you will receive the written report and photos. Confirm any timing before booking.','Indica la fecha de tu firma y pide una fecha de entrega del informe escrito con fotos. Confirma los plazos antes de reservar.')],
      [t('Who handles my request?','¿Quién recibe la solicitud?'),t('Panama Inspect Network prepares your request. With your permission, it can go to Constructora Greco’s for a quote. Sending a message does not book a visit.','La Red de Inspección Panamá prepara tu solicitud. Con tu permiso, puede compartirla con Constructora Greco’s para cotizar. Enviar el mensaje no reserva la visita.')]],'Panama Inspect Network')}</main>`;
}
function refresh(){
  const z=ZONE_DATA[state.zone],size=SIZE_BASE[state.size];
  if(document.querySelector){

    const guide=$('scope');
    if(guide){
      const info=!route&&state.zone==='panama_city'?areaGuide.index:(areaGuide[state.zone]||areaGuide.index);
      for(const [i,tag] of ['h2','p'].entries()){
        const node=guide.querySelector(tag);
        node.dataset.en=info[i*2]; node.dataset.es=info[i*2+1];
        node.textContent=node.dataset[lang];
      }
    }
    const image=document.querySelector('.propHero img');
    const localPhoto=areaPhotos[state.zone];
    const current=localPhoto||photo;
    if(image.getAttribute('src')!==current){
      image.setAttribute('srcset',imageSet(current));
      image.src=current;
    }
    const place=localPhoto?areas()[FIELDS.zone.indexOf(state.zone)]:t('Panama City','Ciudad de Panamá');
    $('caption').textContent=place;
    $('caption').parentElement.hidden=state.zone==='bocas_other';
    image.alt=t('Illustrative property scene in ','Imagen ilustrativa de una vivienda en ')+place;
    image.style.objectPosition=({boquete:'57% 33%',pedasi:'64% 46%',coronado:'54% 56%'})[state.zone]||'66% 48%';
  }
  if(route){
    const place=state.zone==='panama_city'?t('Panama City','Ciudad de Panamá'):state.zone==='bocas_other'?t('Panama','Panamá'):areas()[FIELDS.zone.indexOf(state.zone)];
    document.querySelector('h1 em').textContent=t('in ','en ')+place+'.';
    document.querySelector('.deck').textContent=({
      panama_city:t('Taking the keys? Ask about window seals and finishes.','¿Recibes las llaves? Pregunta por sellos y acabados.'),
      coronado:t('Buying near the beach? Ask about salt corrosion.','¿Compras frente al mar? Pregunta por el salitre.'),
      boquete:t('House on a slope? Ask about rainwater drainage.','¿Casa en pendiente? Pregunta por el drenaje.'),
      pedasi:t('Property with a well? Ask about water storage.','¿Hay pozo? Pregunta por el tanque de agua.'),
      bocas_other:t('Ask for travel costs in writing.','Pide el traslado por escrito.')
    })[state.zone];
  }
  $('price').textContent=range(size.min+z.travelFee,size.max+z.travelFee);
  $('fee').textContent=z.travelFee?t('Includes '+money(z.travelFee)+' for travel','Incluye '+money(z.travelFee)+' de traslado'):t('Local visit','Visita local');
  const questions={
    panama_city:t('“Can you check the window seals for signs of water coming in and photograph any damage?”','“¿Pueden revisar si entra agua por los sellos de las ventanas y tomar fotos de cualquier daño?”'),
    coronado:t('“Will you check exposed metal for salt corrosion and show me what needs replacing?”','“¿Revisan si hay corrosión por salitre en los metales y me indican qué piezas habría que cambiar?”'),
    boquete:t('“Can you check where rainwater drains and document any moisture along the base of the walls?”','“¿Pueden revisar por dónde sale el agua de lluvia y documentar si hay humedad en la base de las paredes?”'),
    pedasi:t('“Do you inspect the water tank and septic system, or should I arrange a separate visit?”','“¿Inspeccionan el tanque de agua y el sistema séptico o debo coordinar otra visita?”'),
    bocas_other:t('“Does the price include travel to the property and a check of the water supply?”','“¿El precio incluye el traslado hasta la propiedad y la revisión del suministro de agua?”')};
  $('region').textContent=z[lang]; $('tip').textContent=questions[state.zone];
  $('risks').innerHTML=(lang==='es'?z.risksEs:z.risksEn).map(r=>'<span>'+icon('check')+r+'</span>').join('');
}
function brief(){return val('zone')+' · '+val('size')}
function fields(){return ['profile','outcome','blocker','budget'].map(id=>pick(id, SPEC[lang].fields.find(f=>f.id===id).label,values(id),'',true)).join('')}

// The intake service recognizes these exact lines. A click never records a case.
function validName(value) {
  return value.trim() && value.length<=100 && !/(?:PET|INSP|GAS|SOLAR)-[0-9]{6,8}-|[\u0000-\u001f\u007f-\u009f\u2028\u2029\[\]]/i.test(value);
}
function termsFor(depart) {
  return depart ? t('I want a reply on this WhatsApp line. I do not authorize sharing my details with third parties.','Quiero recibir la respuesta en este WhatsApp. No autorizo compartir mis datos con terceros.') : SPEC[lang].terms;
}
function buildDraft(depart=false, reference='') {
  if(!configured()) return '';
  const day = new Date(Date.now()-5*3600000).toISOString().slice(0,10).replaceAll('-','');
  const ref = reference || prefix+'-'+day+'-'+Array.from(crypto.getRandomValues(new Uint8Array(kind==='pet'?5:4)), b=>b.toString(16).padStart(2,'0')).join('').toUpperCase();
  if(depart) return kind!=='pet'?'':t('Please review a request to travel with my pet from Panama','Solicito revisión manual para viajar con mi mascota desde Panamá')+' ('+ref+').\n'+termsFor(true);
  if(!Object.entries(FIELDS).every(([field,choices])=>choices.includes(state[field]))) return '';
  const spec=SPEC[lang];
  if(kind==='pet'){
    if(!validName(state.fullName)||!(Number.isInteger(+state.petCount)&&+state.petCount>=1&&+state.petCount<=8))return '';
    const r=calculatePetImport(state.petCount,state.serviceTier,state.arrivalDate);
    if(!r.arrivalDate || r.arrivalDate<addDays('',0))return '';
    const estimate=money(r.minTotal)+' - '+money(r.maxTotal)+' USD';
    const lines=lang==='es' ? [
      'Hola, solicito cotización para importar mascota(s) a Panamá ('+ref+').',
      'Nombre: '+state.fullName.trim(),'Origen: '+state.origin+' → Destino: '+state.destination,
      'Mascotas: '+r.petCount+' ('+state.petType+')','Fecha vuelo: '+r.arrivalDate,
      'Servicio: '+state.serviceTier,'Estimado: '+estimate
    ] : [
      'Hi, requesting a Panama pet import & Tocumen clearance quote ('+ref+').',
      'Name: '+state.fullName.trim(),'Route: '+state.origin+' -> '+state.destination,
      'Pets: '+r.petCount+' ('+state.petType+')','Target arrival: '+r.arrivalDate,
      'Service: '+state.serviceTier,'Estimate: '+estimate
    ];
    return [...lines,requestSource,'[PET-V1|'+ref+'|'+lang+'] '+spec.terms].join('\n');
  }
  if(kind==='gas' && !(Number.isInteger(+state.units)&&+state.units>=1&&+state.units<=500))return '';
  const lines=spec.fields.map(({id,label})=>label+': '+(id==='units'?String(+state.units):val(id)));
  return [spec.start+' ('+ref+').',...lines,requestSource,spec.marker+spec.terms].join('\n');
}
function showQuote(depart=false) {
  const pet=kind==='pet',gas=kind==='gas',terms=termsFor(depart);
  const title=depart?t('Leaving Panama','Salida de Panamá'):pet?t('Your travel plans','Tu plan de viaje'):gas?t('Test details','Datos de la prueba'):t('Your inspection','Tu inspección');
  const explanation=depart?t('Departures need a separate review. The arrival budget does not apply.','Las salidas se revisan por separado. El costo de llegada no aplica.'):brief();
  const extra=pet&&!depart?t('Your request goes to Panama Pet Import Network. We must confirm provider availability before sharing your itinerary.','Tu consulta llega a Red Importación de Mascotas Panamá. Debemos confirmar disponibilidad antes de compartir tu itinerario.'):'';
  drawer.innerHTML=`<div class="sheetHeader"><b>${t('Request a quote','Pedir cotización')}</b><button class="drawer-close" type="button" aria-label="${t('Close','Cerrar')}">${icon('close')}</button></div>
  <div class="sheet"><h2 id="dtitle">${title}</h2>
  <div class="summary"><span>${escapeHTML(explanation)}</span>${depart?'':'<strong>'+$('price').textContent+' USD</strong>'}</div>
  <form id="request" autocomplete="off"><div class="morefields">${depart?'':fields()}</div>
  ${extra?'<p class="note">'+extra+'</p>':''}
  <label class="consent"><input type="checkbox" id="agree" required><span>${escapeHTML(terms)}</span></label>
  <p role="alert" id="issue" hidden></p>
  <button type="submit" class="primary">${icon('chat')}${t('Review WhatsApp draft','Revisar borrador de WhatsApp')}${icon('right')}</button>
  <p class="note">${t('No payment or booking here. You choose whether to send.','Sin cobros ni reservas aquí. Tú decides si lo envías.')}</p></form>
  <div id="draft" hidden><h3 class="draftHeading" tabindex="-1">${t('One step left','Falta un paso')}</h3>
  <p class="note">${t('Open WhatsApp and tap Send to deliver your request. Nothing has been sent yet.','Abre WhatsApp y pulsa Enviar para entregar tu solicitud. Todavía no se ha enviado.')}</p>
  <a class="primary wa-link" target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer">${icon('chat')}${t('Open WhatsApp','Abrir WhatsApp')}${icon('right')}</a>
  <button type="button" id="edit">${t('Edit details','Editar datos')}</button>
  <details open><summary>${t('Your WhatsApp message','Tu mensaje de WhatsApp')}${icon('plus')}</summary><p id="message" dir="auto"></p></details></div></div>`;
  drawer.querySelector('.drawer-close').onclick=()=>drawer.close();
  const consent=$('agree'),req=$('request'),draft=$('draft'),link=draft.querySelector('a'),error=$('issue');
  const statement=drawer.querySelector('.consent span');
  let approved='', prepared='', number='';
  function snapshot(){
    if(!configured()||!drawer.open||statement.textContent!==termsFor(depart))return '';
    if(!depart){
      for(const el of document.querySelectorAll('[data-field]')){
        if(!el.validity.valid||state[el.id]!==el.value)return '';
        if(el.tagName==='SELECT'&&req.contains(el)&&el.selectedOptions[0]?.textContent!==val(el.id))return '';
      }
      if(gas&&FIELDS.propType[+document.querySelector('[name=gasType]:checked')?.value]!==state.propType)return '';
      if(pet&&(!validName(state.fullName)||state.arrivalDate<addDays('',0)))return '';
    }
    return JSON.stringify([lang,cfg.whatsappNumber,depart,terms,depart?{}:state]);
  }
  function clear(){
    approved=prepared=number='';
    consent.checked=false;
    link.removeAttribute('href');
    $('message').textContent='';
    req.hidden=false;draft.hidden=true;error.hidden=true;
  }
  function fail(){
    clear();
    error.textContent=t('Check the details and confirm permission again.','Revisa los datos y confirma la autorización de nuevo.');
    error.hidden=false;error.scrollIntoView({block:'nearest'});
  }
  function review(){
    if(pet&&!depart){
      const n=$('fullName');
      n.setCustomValidity(n.value&&!validName(n.value)?t('Check your name.','Revisa el nombre.'):'');
      $('arrivalDate').min=addDays('',0);
      timeline();
    }
    if(gas){
      const flag=$('review');
      flag.hidden=!SPEC[lang].review_zones.includes(val('zone'));
      flag.textContent=t('We must confirm coverage in this area before sharing your request.','Debemos confirmar la cobertura de esta zona antes de compartir tu solicitud.');
    }
  }
  req.querySelectorAll('[data-field]').forEach(el=>{
    el.oninput=el.onchange=()=>{if(state[el.id]!==el.value){state[el.id]=el.value;clear()}review()};
  });
  consent.onchange=()=>{if(!consent.checked)clear();else approved=snapshot()};
  req.onreset=()=>drawer.close();
  req.onsubmit=ev=>{
    ev.preventDefault();review();
    if(req.hidden)return;
    if(!req.reportValidity()||!consent.checked||!approved||approved!==snapshot())return fail();
    const msg=buildDraft(depart);
    if(!msg||msg.length>1000)return fail();
    number=cfg.whatsappNumber;
    prepared='https://wa.me/'+number+'?text='+encodeURIComponent(msg).replaceAll("'","%27");
    $('message').textContent=msg;link.href=prepared;
    if(!depart)meter.prepare(link,msg.split('\n',1)[0].match(/\(([A-Z0-9-]+)\)\.$/)?.[1]||'');
    req.hidden=true;draft.hidden=false;drawer.scrollTop=0;
    draft.querySelector('h3').focus({preventScroll:true});
  };
  function check(e){
    if(!consent.checked||!approved||approved!==snapshot()||!prepared||link.href!==prepared||cfg.whatsappNumber!==number||draft.hidden){
      e.preventDefault();fail();return;
    }
    if(!depart)meter.click(e,link);
  }
  for(const ev of ['click','auxclick','contextmenu'])link.addEventListener(ev,check);
  $('edit').onclick=()=>{clear();drawer.scrollTop=0;req.querySelector('select,input').focus({preventScroll:true})};
  review();drawer.showModal();drawer.scrollTop=0;
}
function dismiss(){
  if(drawer.open)drawer.close();
  drawer.replaceChildren();
}

function boot(){
  if(!configured()||!drawer||!drawer.showModal||!window.crypto?.getRandomValues||!app)return;
  drawer.addEventListener('close',()=>{if(!drawer.open)drawer.replaceChildren()});
  drawer.addEventListener('click',e=>{
    if(e.target!==drawer)return;
    const b=drawer.getBoundingClientRect();
    if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)drawer.close();
  });
  window.addEventListener('pagehide',dismiss);
  window.addEventListener('pageshow',e=>{if(e.persisted){dismiss();draw()}});
  window.addEventListener('popstate',()=>{
    dismiss();
    if(location.search===renderedSearch)return;
    lang=linkLanguage()||cfg.defaultLang;draw();
  });
  draw();
  document.body.classList.add('ready');
  meter.ready();
  const hash=location.hash.slice(1);
  if(hash && $(hash))$(hash).scrollIntoView({block:'start'});
}
  boot();
})();
