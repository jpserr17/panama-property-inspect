(function () {
  const cfg = window.LEADGEN_CONFIG || {};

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

  function getLang() {
    const saved = localStorage.getItem("inspect_lang");
    if (saved === "en" || saved === "es") return saved;
    return cfg.defaultLang || "en";
  }

  function setLang(lang) {
    localStorage.setItem("inspect_lang", lang);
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
    });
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

  function makeLeadId() {
    const d = new Date();
    const ymd = d.toISOString().slice(0, 10).replace(/-/g, "");
    const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
    return `${cfg.leadPrefix || "INSP"}-${ymd}-${rand}`;
  }

  function getUtms() {
    const p = new URLSearchParams(window.location.search);
    return {
      utm_source: p.get("utm_source") || "direct",
      utm_medium: p.get("utm_medium") || "organic",
      utm_campaign: p.get("utm_campaign") || window.location.pathname
    };
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const form = e.target;
    const lang = getLang();
    const consent = document.getElementById("ley81Consent");
    if (!consent || !consent.checked) {
      alert(lang === "es"
        ? "Debes marcar el consentimiento de la Ley 81 de 2019 para conectar tu solicitud con un inspector verificado."
        : "Please check the Ley 81 (2019) consent box so we can route your request to a vetted inspector.");
      return;
    }

    const leadId = makeLeadId();
    const payload = {
      lead_id: leadId,
      vertical: cfg.vertical || "property_inspection",
      language: lang,
      page_url: window.location.href,
      utms: getUtms(),
      q1_profile: document.getElementById("profile").value,
      q2_zone: document.getElementById("zone").value,
      q2_size: document.getElementById("size").value,
      q3_outcome: document.getElementById("outcome").value,
      q4_blocker: document.getElementById("blocker").value,
      q5_budget: document.getElementById("budget").value,
      estimated_range: document.getElementById("estPrice").textContent,
      contact_name: document.getElementById("fullName").value.trim(),
      contact_whatsapp: document.getElementById("phone").value.trim(),
      contact_email: document.getElementById("email").value.trim(),
      notes: document.getElementById("notes").value.trim(),
      ley81_consent: true,
      submitted_at: new Date().toISOString()
    };

    if (cfg.webhookUrl) {
      try {
        await fetch(cfg.webhookUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
      } catch (err) {
        console.warn("Webhook unavailable, falling back to WhatsApp handoff:", err);
      }
    }

    const zLabel = (ZONE_DATA[payload.q2_zone] || ZONE_DATA.panama_city)[lang];
    const msg = lang === "es"
      ? `Hola, solicito cotización de inspección (${leadId}).\nNombre: ${payload.contact_name}\nZona: ${zLabel}\nTamaño: ${payload.q2_size}\nObjetivo: ${payload.q3_outcome}\nPresupuesto: ${payload.q5_budget} (Est: ${payload.estimated_range})\nNotas: ${payload.notes || "N/A"}`
      : `Hi, requesting a Panama property inspection quote (${leadId}).\nName: ${payload.contact_name}\nZone: ${zLabel}\nSize: ${payload.q2_size}\nGoal: ${payload.q3_outcome}\nBudget: ${payload.q5_budget} (Est: ${payload.estimated_range})\nNotes: ${payload.notes || "N/A"}`;

    const waUrl = `https://wa.me/${cfg.whatsappNumber}?text=${encodeURIComponent(msg)}`;
    const panel = document.getElementById("resultPanel");
    if (panel) {
      panel.innerHTML = lang === "es"
        ? `<strong>Solicitud registrada (${leadId}).</strong> Rango estimado: <strong>${payload.estimated_range}</strong>.<br>Toca abajo para enviar tu diagnóstico por WhatsApp y recibir disponibilidad en minutos:<br><a class="wa-link" href="${waUrl}" target="_blank" rel="noopener">Abrir WhatsApp con mi Diagnóstico →</a>`
        : `<strong>Request logged (${leadId}).</strong> Estimated range: <strong>${payload.estimated_range}</strong>.<br>Tap below to open WhatsApp with your pre-filled inspection brief for fastest scheduling:<br><a class="wa-link" href="${waUrl}" target="_blank" rel="noopener">Send Inspection Brief on WhatsApp →</a>`;
      panel.classList.add("show");
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll(".lang-toggle button").forEach((btn) => {
      btn.addEventListener("click", () => setLang(btn.getAttribute("data-lang-btn")));
    });
    const zoneEl = document.getElementById("zone");
    const sizeEl = document.getElementById("size");
    const form = document.getElementById("diagnosticForm");

    // Preselect zone if page specifies data-default-zone
    const pageZone = document.body.getAttribute("data-default-zone");
    if (pageZone && zoneEl) zoneEl.value = pageZone;

    if (zoneEl) zoneEl.addEventListener("change", updateEstimate);
    if (sizeEl) sizeEl.addEventListener("change", updateEstimate);
    if (form) form.addEventListener("submit", handleSubmit);

    setLang(getLang());
  });
})();
