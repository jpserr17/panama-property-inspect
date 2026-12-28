(function () {
  const cfg = window.LEADGEN_CONFIG || {};
  if (cfg.leadPrefix !== "INSP" || !/^[1-9][0-9]{7,14}$/.test(cfg.whatsappNumber) || !["es","en"].includes(cfg.defaultLang) || cfg.webhookUrl) return;

  const ZONE_DATA = {
    panama_city: {
      en: "Panama City (Condos, Houses & New-Build Snagging)",
      es: "Ciudad de Panamá (Aptos, Casas y Entrega de Obra Nueva)",
      travelFee: 0,
      risksEn: ["REP-2021 Structural & Slabs", "AC Condensation & Mold", "Plumbing Pressure", "Electrical Grounding"],
      risksEs: ["Estructural REP-2021", "Condensación AC y Moho", "Presión de Plomería", "Puesta a Tierra Eléctrica"]
    },
    coronado: {
      en: "Coronado, Gorgona & Pacific Beaches",
      es: "Coronado, Gorgona y Playas del Pacífico",
      travelFee: 60,
      risksEn: ["Salt-Air Panel Corrosion", "Roof Waterproofing", "Septic / Well Pressure", "Termites (WDO)"],
      risksEs: ["Corrosión Salina en Paneles", "Impermeabilización de Techos", "Séptico y Bombas", "Termitas / Comején"]
    },
    boquete: {
      en: "Boquete & Chiriquí Highlands",
      es: "Boquete y Tierras Altas (Chiriquí)",
      travelFee: 75,
      risksEn: ["Sloped Lot Drainage & Soil", "Heavy Rain Roof Flashing", "Hidden Mold & Humidity", "Backup Power / Grounding"],
      risksEs: ["Drenaje en Terrenos Inclinados", "Filtraciones por Lluvia", "Humedad Oculta y Moho", "Puesta a Tierra y Respaldo"]
    },
    pedasi: {
      en: "Pedasí, Playa Venao & Azuero",
      es: "Pedasí, Playa Venao y Azuero",
      travelFee: 110,
      risksEn: ["Private Well & Reserve Tank", "Septic Drainage Field", "Coastal Corrosion", "Wood-Destroying Termites"],
      risksEs: ["Pozo Privado y Tanque Reserva", "Campo de Drenaje Séptico", "Corrosión Costera", "Termitas en Madera"]
    },
    bocas_other: {
      en: "Bocas del Toro / Panamá Oeste / Other",
      es: "Bocas del Toro / Panamá Oeste / Interior",
      travelFee: 90,
      risksEn: ["Moisture & Structural Rot", "Off-Grid Solar/Water Systems", "Roof & Storm Readiness", "Electrical Safety"],
      risksEs: ["Humedad y Deterioro Estructural", "Sistemas de Agua/Solar", "Techos y Tormentas", "Seguridad Eléctrica"]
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
      jump.dataset.es = "Ver estimación y pedir cotización ↓";
      jump.dataset.en = "See estimate and request a quote ↓";
      lead.after(jump);
    }
  }
  function setLang(lang) {
    language = lang;
    try { localStorage.setItem("inspect_lang", lang); } catch (_) { /* Optional. */ }
    document.documentElement.lang = lang;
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
    const msg = [spec.start + " (" + id + ").", ...key.split("\n").slice(2), spec.marker + spec.terms].join("\n");
    const title = document.createElement("strong");
    title.textContent = es ? "Falta enviar el WhatsApp" : "One step left. Send the message";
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
    note.dataset.es = "Podrás revisar el texto antes de enviarlo. No hace falta escribir tu número aquí.";
    note.dataset.en = "Review the message before sending. No need to enter your number here.";
    const sub = form.closest(".card").querySelector(".sub");
    sub.dataset.es = "Consulta un estimado. Si te interesa, prepara un mensaje y envíalo desde tu WhatsApp para pedir la cotización.";
    sub.dataset.en = "Check the estimate. To request a quote, prepare a message and send it from your WhatsApp.";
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
      btn.addEventListener("click",() => setLang(btn.dataset.langBtn));
    }
    const zone = document.body.dataset.defaultZone;
    if (FIELDS.zone.includes(zone)) form.querySelector("#zone").value = zone;
    addUI();
    setLang(getLang());
    const fallback = document.getElementById("quote-unavailable");
    if (fallback && form) {
      form.hidden = false;
      fallback.hidden = true;
    }
  });
})();
