(function () {
  const cfg = window.LEADGEN_CONFIG || {};
  if (cfg.leadPrefix !== "INSP" || !/^[1-9][0-9]{7,14}$/.test(cfg.whatsappNumber) || !["es","en"].includes(cfg.defaultLang) || cfg.webhookUrl) return;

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


  // The calculator stays usable in browsers where storage is unavailable.
  let language = cfg.defaultLang;
  try {
    const saved = localStorage.getItem("inspect_lang");
    if (saved === "es" || saved === "en") language = saved;
  } catch (_) { /* Session-only language. */ }
  function getLang() { return language; }
  function addUI() {
    const style = document.createElement("style");
    style.textContent = `.hero-grid > *, .field, .two-col > *, .estimate-top > *, .tl-top > *, .card {min-width:0}
.card, .hero, footer {overflow-wrap:anywhere}
.card {scroll-margin-block-start:90px}
:where(input, select, .result-panel, .wa-link, .btn-primary) {scroll-margin-block-start:100px}
.form-note {font-size:.87rem}
.consent-row {cursor:pointer;font-size:.91rem;line-height:1.48;color:#243348}
.consent-row input {height:21px;width:21px;accent-color:#0e594b}
.result-panel {overflow-wrap:anywhere;scroll-margin:96px 0 18px}
.result-panel.show {padding:17px;background:#f0fdf8;border-color:#97cbb6;color:#133a2f}
.result-panel strong {font-size:1.06rem}
.result-panel p {margin:7px 0 0}
.result-panel .wa-link {display:block;text-align:center;padding:14px 12px;color:white;background:#066449;border-radius:9px;font-weight:750}
.result-panel .wa-link:hover {background:#004c37}
.result-panel details {margin-top:12px}
.result-panel summary {cursor:pointer;text-decoration:underline;text-underline-offset:3px}
.result-panel .draft-preview {white-space:pre-wrap;font:inherit;font-size:.86rem;margin:10px 0 0}
#coverage {padding:12px;background:#fff4db;border-radius:8px;font-size:.9rem;color:#734705}
[hidden] {display:none !important}
a.quote-jump {display:inline-flex;align-items:center;justify-content:center;gap:15px;min-height:48px;font-size:1rem;padding:12px 17px;margin:0 0 20px;background:#f4fbff;color:#14213d;font-weight:750;border-radius:10px;text-decoration:none}
a.quote-jump:hover {background:#d2e8ed}
:where(a,button,input,select,summary):focus-visible {outline:3px solid #2881ca;outline-offset:3px}
@media (max-width:880px){
  .hero-grid,.two-col {grid-template-columns:minmax(0,1fr)}
  .hero {padding:30px 0}
  .brand {font-size:.94rem}
  .brand-badge {flex-shrink:0}
  .lang-toggle {display:flex;flex-shrink:0}
  .lang-toggle button {min-height:38px;min-width:39px}
  .nav-row {gap:8px}
  .card {padding:18px}
  .card input,.card select {max-width:100%;font-size:16px!important}
  .card select,.card input:not([type=checkbox]) {min-height:46px}
  .card .estimate-top,.card .tl-top {flex-wrap:wrap}
  .card .estimate-price,.card .tl-price {white-space:normal}
  .zone-chips a {overflow-wrap:anywhere;max-width:100%}
  .band .container {overflow-x:auto}
  .hero p.lead {font-size:1rem;margin-bottom:17px}
  .hero .quote-jump {width:100%}
  .hero .trust-pills {gap:8px}
  table.pricing-table td,table.pricing-table th {padding:10px 7px;font-size:.86rem;overflow-wrap:anywhere}
}
@media (max-width:390px){
  .container {padding-left:15px;padding-right:15px}
  .card {padding:14px}
  .hero h1 {font-size:1.8rem}
}
@media (prefers-reduced-motion:reduce){html {scroll-behavior:auto}}
`;
    document.head.append(style);
    const lead = document.querySelector(".hero .lead");
    if (lead) {
      const jump = document.createElement("a");
      jump.className = "quote-jump";
      jump.href = "#" + document.querySelector(".hero .card").id;
      jump.dataset.es = "Calcular el estimado ↓";
      jump.dataset.en = "Estimate inspection cost ↓";
      lead.after(jump);
    }
  }
  // Classify this document before language normalization. Keep only closed codes
  // in memory. A tagged link or referring host is a hint, never proof of a sale.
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
  const requestSource = sourceLine();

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
      const hash = ["#red-flags", "#pricing", "#zones", "#faq", "#diagnostic"].includes(location.hash) ? location.hash : "";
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

  function setLang(lang, selected = false) {
    if (lang !== "es" && lang !== "en") return;
    syncLanguageLinks(lang, selected);
    renderedSearch = location.search;
    language = lang;
    if (selected) try { localStorage.setItem("inspect_lang", lang); } catch (_) { /* Optional. */ }
    document.documentElement.lang = lang;
    try { installSharing(lang); } catch (_) { /* Optional sharing must not prevent a quote. */ }
    const description = document.querySelector('meta[name="description"]');
    if (description) {
      const copy = description.getAttribute("data-meta-" + lang);
      if (copy) description.content = copy;
    }
    document.querySelectorAll("[data-aria-en]").forEach((el) => {
      const label = el.getAttribute("data-aria-" + lang);
      if (label) el.setAttribute("aria-label",label);
    });
    document.querySelectorAll("[data-en]").forEach((el) => {
      const txt = el.getAttribute("data-" + lang);
      if (txt !== null) el.textContent = txt;
    });
    document.querySelectorAll("[data-placeholder-en]").forEach((el) => {
      const ph = el.getAttribute("data-placeholder-" + lang);
      if (ph !== null) el.setAttribute("placeholder", ph);
    });
    document.querySelectorAll(".lang-toggle button").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-lang-btn") === lang);
      btn.setAttribute("aria-pressed", String(btn.dataset.langBtn === lang));
    });
    showUI(lang);
    updateEstimate();
  }

  function updateEstimate() {
    const zoneEl = document.getElementById("zone");
    const sizeEl = document.getElementById("size");
    const priceEl = document.getElementById("estPrice");
    const tagsEl = document.getElementById("riskTags");
    if (!zoneEl || !sizeEl || !priceEl || !tagsEl) return;

    const lang = getLang();
    const z = ZONE_DATA[zoneEl.value] || ZONE_DATA.panama_city;
    const s = SIZE_BASE[sizeEl.value] || SIZE_BASE.house_mid;
    const minFee = s.min + z.travelFee;
    const maxFee = s.max + z.travelFee;

    priceEl.textContent = `$${minFee} – $${maxFee} USD`;
    const risks = lang === "es" ? z.risksEs : z.risksEn;
    tagsEl.innerHTML = risks.map((r) => `<span class="risk-tag">${r}</span>`).join("");
  }

  // Only a WhatsApp message received from the requester can create a case.
  const PREFIX = "INSP";
  const FIELDS = {"profile":["Expat / Foreign Buyer (Residency or Relocation)","New-Build Condo/Home Buyer (Developer Handover)","Local Panamanian Buyer / Homeowner","Remote Investor (Buying from Abroad)","Real Estate Agent / Relocation Advisor"],"zone":["panama_city","coronado","boquete","pedasi","bocas_other"],"size":["condo_small","house_mid","villa_large","commercial"],"outcome":["Pre-purchase full inspection before signing/closing","New-build developer snagging / punchlist before handover","Moisture, roof leak, mold, or structural crack evaluation","Remote inspection + live video walkthrough"],"blocker":["Hard to find an independent bilingual inspector","Tight closing deadline (need inspection within 7 days)","Buying remotely and need someone trustworthy on site","Unsure what Panama-specific defects to verify"],"budget":["$325–$500 USD","$500–$800 USD","$800–$1,200+ USD","Custom Commercial"]};
  const SPEC = {"es":{"start":"Hola, solicito una cotización de inspección de propiedad","fields":[{"id":"profile","label":"Perfil","values":["Comprador extranjero","Comprador de obra nueva","Comprador local o propietario","Inversionista a distancia","Corredor o asesor"]},{"id":"zone","label":"Zona","values":["Ciudad de Panamá","Coronado o playas del Pacífico","Boquete o Chiriquí","Pedasí o Azuero","Bocas del Toro, Panamá Oeste u otra"]},{"id":"size","label":"Tamaño","values":["Apartamento menor de 150 m²","Casa o apartamento de 150 a 300 m²","Villa o propiedad de más de 300 m²","Comercial o varias unidades"]},{"id":"outcome","label":"Objetivo","values":["Inspección antes de comprar","Revisión antes de la entrega","Humedad, goteras o grietas","Inspección remota por video"]},{"id":"blocker","label":"Prioridad","values":["Inspector independiente bilingüe","Cierre en menos de 7 días","Compra a distancia","Saber qué defectos revisar"]},{"id":"budget","label":"Presupuesto","values":["USD 325 a 500","USD 500 a 800","USD 800 a 1200 o más","Cotización comercial"]}],"marker":"[INSP-V1|es] ","terms":"Autorizo a Red de Inspección Panamá a compartir mi número de WhatsApp y los datos de esta consulta con Constructora Greco's únicamente para contactarme, confirmar cobertura y cotizar la inspección.","review_zones":[]},"en":{"start":"Hi, I would like a property inspection quote","fields":[{"id":"profile","label":"Profile","values":["Foreign buyer","New-build buyer","Local buyer or owner","Remote investor","Agent or advisor"]},{"id":"zone","label":"Area","values":["Panama City","Coronado or Pacific beaches","Boquete or Chiriquí","Pedasí or Azuero","Bocas del Toro, Panama West or other"]},{"id":"size","label":"Size","values":["Apartment under 150 m²","House or apartment from 150 to 300 m²","Villa or property over 300 m²","Commercial or multiple units"]},{"id":"outcome","label":"Goal","values":["Pre-purchase inspection","Pre-handover inspection","Moisture, leaks or cracks","Remote video inspection"]},{"id":"blocker","label":"Priority","values":["Independent bilingual inspector","Closing in under 7 days","Buying remotely","Which defects to check"]},{"id":"budget","label":"Budget","values":["USD 325 to 500","USD 500 to 800","USD 800 to 1200 or more","Commercial quote"]}],"marker":"[INSP-V1|en] ","terms":"I authorize Panama Inspect Network to share my WhatsApp number and these inquiry details with Constructora Greco's only to contact me, confirm coverage and quote the inspection.","review_zones":[]}};
  let draft;
  const form = document.getElementById("diagnosticForm");
  const consent = form.querySelector("#ley81Consent");
  const statement = consent.closest("label").querySelector("span");
  const panel = document.getElementById("resultPanel");
  const status = document.createElement("p");
  status.id = "coverage";
  status.setAttribute("role","status");
  status.hidden = true;
  consent.closest("label").before(status);

  function newRef() {
    const date = new Date(Date.now() - 5 * 3600000).toISOString().slice(0,10).replace(/-/g,"");
    const suffix = Array.from(crypto.getRandomValues(new Uint8Array(4)), n => n.toString(16).padStart(2,"0")).join("").toUpperCase();
    return PREFIX + "-" + date + "-" + suffix;
  }

  function invalidate() {
    draft = null;
    consent.checked = false;
    panel.replaceChildren();
    panel.classList.remove("show");
  }

  function showUI(lang) {
    invalidate();
    const spec = SPEC[lang];
    for (const field of spec.fields) {
      const el = form.querySelector("#" + field.id);
      if (el.options) for (const opt of el.options) {
        const idx = FIELDS[field.id].indexOf(opt.value);
        if (idx >= 0) opt.textContent = field.values[idx];
      }
    }
    updateCoverage();
  }

  function updateCoverage() {
    const lang = getLang();
    const idx = FIELDS.zone.indexOf(form.querySelector("#zone").value);
    const zone = SPEC[lang].fields.find(f => f.id === "zone").values[idx];
    status.hidden = !SPEC[lang].review_zones.includes(zone);
    status.textContent = status.hidden ? "" : lang === "es"
      ? "Cobertura por confirmar. Revisaremos la zona antes de compartir tu solicitud. No hay visita reservada."
      : "Coverage needs review. We will check the area before sharing this request. No visit is booked.";
  }

  function snapshot() {
    const lang = getLang();
    const spec = SPEC[lang];
    if (!consent.checked || !form.checkValidity() || statement.textContent !== spec.terms ||
        !/^[1-9][0-9]{7,14}$/.test(cfg.whatsappNumber) || cfg.leadPrefix !== PREFIX || cfg.webhookUrl) return null;
    const lines = [];
    for (const {id, label, values} of spec.fields) {
      const el = form.querySelector("#" + id);
      let value;
      if (id === "units") {
        const n = Number(el.value);
        if (!Number.isInteger(n) || n < 1 || n > 500) return null;
        value = String(n);
      } else {
        const i = FIELDS[id].indexOf(el.value);
        if (i < 0 || el.selectedOptions[0]?.textContent !== values[i]) return null;
        value = values[i];
      }
      lines.push(label + ": " + value);
    }
    return [lang, cfg.whatsappNumber, ...lines].join("\n");
  }

  function handleSubmit(event) {
    event.preventDefault();
    const lang = getLang();
    const spec = SPEC[lang];
    const es = lang === "es";
    const key = snapshot();
    if (!key || (draft && draft.key !== key)) {
      invalidate();
      panel.textContent = es ? "Revisa los datos y vuelve a confirmar el permiso." : "Check your details and confirm consent again.";
      panel.classList.add("show");
      return;
    }
    if (!draft) draft = {key, id:newRef()};
    const {id} = draft;
    const msg = [spec.start + " (" + id + ").", ...key.split("\n").slice(2), requestSource, spec.marker + spec.terms].join("\n");
    const title = document.createElement("strong");
    title.textContent = es ? "Falta enviar el mensaje por WhatsApp" : "One step left. Send the message";
    const info = document.createElement("p");
    info.textContent = es
      ? "Abre WhatsApp, revisa el borrador y pulsa Enviar. La solicitud " + id + " aún no se ha enviado."
      : "Open WhatsApp, review the draft and tap Send. Request " + id + " has not been sent yet.";
    const link = document.createElement("a");
    link.className = "wa-link";
    link.textContent = es ? "Revisar en WhatsApp →" : "Review in WhatsApp →";
    link.href = "https://wa.me/" + cfg.whatsappNumber + "?text=" + encodeURIComponent(msg);
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    function check(ev) {
      if (draft?.id !== id || snapshot() !== key) {
        ev.preventDefault();
        link.removeAttribute("href");
        invalidate();
      }
    }
    link.addEventListener("click",check);
    link.addEventListener("auxclick",check);
    const details = document.createElement("details");
    const label = document.createElement("summary");
    label.textContent = es ? "Ver el mensaje completo" : "Read full message";
    const preview = document.createElement("p");
    preview.className = "draft-preview";
    preview.textContent = msg;
    details.append(label,preview);
    panel.replaceChildren(title,info,link,details);
    panel.tabIndex = -1;
    panel.classList.add("show");
    panel.focus({preventScroll:true});
    panel.scrollIntoView({block:"nearest",behavior:"instant"});
  }

  document.addEventListener("DOMContentLoaded", () => {
    // No name, telephone, email, document URL or free text is needed for intake.
    for (const id of ["fullName","phone","email","notes"]) {
      const box = form.querySelector("#"+id)?.closest(".field");
      const row = box?.closest(".two-col");
      box?.remove();
      if (row && !row.querySelector(".field")) row.remove();
    }
    const button = form.querySelector("button[type=submit]");
    button.dataset.es = "Preparar mensaje de WhatsApp →";
    button.dataset.en = "Prepare WhatsApp message →";
    const note = form.querySelector(".form-note");
    note.dataset.es = "Preparar el borrador no envía la solicitud ni reserva una visita.";
    note.dataset.en = "Preparing a draft does not send a request or book a visit.";
    const sub = form.closest(".card").querySelector(".sub");
    sub.dataset.es = "Elige la zona y el tamaño para ver el rango estimado. Puedes revisar el borrador antes de enviarlo por WhatsApp.";
    sub.dataset.en = "Choose the location and size to see the estimated range. You can review the draft before sending it on WhatsApp.";
    statement.dataset.es = SPEC.es.terms;
    statement.dataset.en = SPEC.en.terms;
    for (const ev of ["input","change"]) form.addEventListener(ev,event => {
      if (event.target !== consent || !consent.checked) invalidate();
      updateCoverage();
      updateEstimate();
    });
    form.addEventListener("reset", () => {
      invalidate();
      queueMicrotask(() => {updateCoverage(); updateEstimate();});
    });
    form.addEventListener("submit",handleSubmit);
    window.addEventListener("pageshow", invalidate);
    for (const btn of document.querySelectorAll("[data-lang-btn]")) {
      btn.addEventListener("click",() => setLang(btn.dataset.langBtn, true));
    }
    const zone = document.body.dataset.defaultZone;
    if (FIELDS.zone.includes(zone)) form.querySelector("#zone").value = zone;
    addUI();
    setLang(linkLanguage() || getLang());
    window.addEventListener("popstate", () => {
      // A fragment jump does not change language, including when history is blocked.
      if (location.search === renderedSearch) return;
      renderedSearch = location.search;
      const restored = linkLanguage() || cfg.defaultLang;
      if (restored !== getLang()) setLang(restored);
    });
    const fallback = document.getElementById("quote-unavailable");
    if (fallback && form) {
      form.hidden = false;
      fallback.hidden = true;
    }
  });
})();
