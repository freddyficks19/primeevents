/* =====================================================
   PRIME EVENTS: CONFIGURATION (edit this block only)
   ===================================================== */
const CONFIG = {
  whatsapp: "27602413571",                 // country code + number, no + or spaces
  email: "primeevents76@gmail.com",
  formEndpoint: "https://freddy12.pythonanywhere.com/quote",                        // Formspree URL, e.g. "https://formspree.io/f/xxxxxxx". Empty = opens the visitor's email app instead
  chatApi: "",                             // optional AI/RAG endpoint. Empty = built-in answers
  heroVideo: "",                           // optional MP4 path, e.g. "assets/hero.mp4"
  showreelEmbed: "",                       // optional, e.g. "https://www.youtube.com/embed/VIDEO_ID"
  projects: [                              // replace titles, categories and images with your real projects
    { title: "Outdoor event lighting", cat: "Lighting", img: "https://d3tzmkqmowd0b7.cloudfront.net/media/photos/20260909_180951.jpg" },
    { title: "Live event production", cat: "Staging", img: "https://d3tzmkqmowd0b7.cloudfront.net/media/photos/20260909_191230.jpg" },
    { title: "Event production", cat: "Sound", img: "https://d3tzmkqmowd0b7.cloudfront.net/media/photos/20260506_160240.jpg" },
    { title: "[Project name: placeholder]", cat: "LED & Video", img: "https://d3tzmkqmowd0b7.cloudfront.net/media/photos/20260909_191230.jpg" },
    { title: "[Project name: placeholder]", cat: "Lighting", img: "https://d3tzmkqmowd0b7.cloudfront.net/media/photos/20260506_160240.jpg" },
    { title: "[Project name: placeholder]", cat: "Staging", img: "https://d3tzmkqmowd0b7.cloudfront.net/media/photos/20260909_180951.jpg" }
  ]
};

(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* Contact links from config */
  const waBase = "https://wa.me/" + CONFIG.whatsapp;
  ["waLink", "waFloat"].forEach(id => { $("#" + id).href = waBase; });
  $("#mailLink").href = "mailto:" + CONFIG.email;
  $("#mailLink").textContent = CONFIG.email;

  /* Hero video (optional) */
  if (CONFIG.heroVideo) {
    const v = document.createElement("video");
    Object.assign(v, { src: CONFIG.heroVideo, autoplay: true, muted: true, loop: true, playsInline: true });
    v.setAttribute("aria-hidden", "true");
    $(".hero").insertBefore(v, $(".shade"));
  }
  if (CONFIG.showreelEmbed) {
    const f = document.createElement("iframe");
    f.src = CONFIG.showreelEmbed; f.title = "Prime Events showreel"; f.loading = "lazy"; f.allowFullscreen = true;
    $("#video").replaceChildren(f);
  }

  /* Header + mobile menu */
  const header = $("header"), menu = $("#menu"), btn = $("#menuBtn");
  const onScroll = () => header.classList.toggle("solid", scrollY > 40);
  addEventListener("scroll", onScroll, { passive: true }); onScroll();
  const setMenu = open => { menu.classList.toggle("open", open); btn.setAttribute("aria-expanded", open); };
  btn.addEventListener("click", () => setMenu(!menu.classList.contains("open")));
  $$("#menu a").forEach(a => a.addEventListener("click", () => setMenu(false)));
  addEventListener("keydown", e => { if (e.key === "Escape") setMenu(false); });

  /* Page router: one page at a time, switched by the #hash */
  const PAGES = ["home", "about", "services", "work", "equipment", "process", "clients", "contact"];
  const links = $$("#menu a:not(.navcta)");
  function route() {
    const raw = location.hash.slice(1);
    if (raw && !PAGES.includes(raw)) return;       // ignore anchors like #main
    const id = raw || "home";
    $$("main > section").forEach(sec => {
      const show = sec.id === id || (id === "contact" && sec.id === "newsletter");
      sec.classList.toggle("off", !show);
    });
    links.forEach(a => a.classList.toggle("on", a.getAttribute("href") === "#" + id));
    document.title = (id === "home" ? "" : id[0].toUpperCase() + id.slice(1) + " | ") + "Prime Events";
    window.scrollTo({ top: 0, behavior: "instant" });
    $$(".reveal", $("#" + id)).forEach(el => el.classList.add("in"));
  }
  addEventListener("hashchange", route);
  route();

  /* Scroll reveal */
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
  }), { threshold: .12 });
  $$(".reveal").forEach((el, i) => { el.style.transitionDelay = (i % 3) * 90 + "ms"; io.observe(el); });

  /* Portfolio: filters + lightbox */
  const gallery = $("#gallery"), filters = $(".filters"), lb = $("#lightbox");
  const cats = ["All", ...new Set(CONFIG.projects.map(p => p.cat))];
  cats.forEach((c, i) => {
    const b = document.createElement("button");
    b.type = "button"; b.textContent = c; b.setAttribute("aria-pressed", i === 0);
    b.addEventListener("click", () => {
      $$("button", filters).forEach(x => x.setAttribute("aria-pressed", x === b));
      $$(".proj", gallery).forEach(p => p.classList.toggle("hide", c !== "All" && p.dataset.cat !== c));
    });
    filters.appendChild(b);
  });
  CONFIG.projects.forEach(p => {
    const b = document.createElement("button");
    b.type = "button"; b.className = "proj"; b.dataset.cat = p.cat;
    b.setAttribute("aria-label", "Enlarge: " + p.title);
    const img = new Image(); img.src = p.img; img.alt = p.title; img.loading = "lazy";
    img.addEventListener("error", () => img.remove());
    const cap = document.createElement("span");
    const sm = document.createElement("small"); sm.textContent = p.cat;
    cap.append(sm, p.title);
    b.append(img, cap);
    b.addEventListener("click", () => {
      $("img", lb).src = p.img; $("img", lb).alt = p.title; $("p", lb).textContent = p.title + " · " + p.cat;
      lb.showModal();
    });
    gallery.appendChild(b);
  });
  $("#lbClose").addEventListener("click", () => lb.close());
  lb.addEventListener("click", e => { if (e.target === lb) lb.close(); });

  /* Quote / contact form */
  const form = $("#quoteForm"), msg = $("#formMsg"), send = $("#sendBtn");
  $("#f-date").min = new Date().toISOString().split("T")[0];
  const say = (t, cls) => { msg.textContent = t; msg.className = cls || ""; };

  function collect() {
    const v = n => form.elements[n].value.trim();
    return {
      name: v("name"), email: v("email"), phone: v("phone"), event_type: v("event_type"),
      date: v("date"), guests: v("guests"), venue: v("venue"), message: v("message"),
      services: $$("input[name=svc]:checked", form).map(c => c.value).join(", ")
    };
  }
  function validate(d) {
    let first = null;
    $$("[required]", form).forEach(f => {
      const bad = !f.value.trim() || (f.type === "email" && !/^\S+@\S+\.\S+$/.test(f.value));
      f.setAttribute("aria-invalid", bad);
      if (bad && !first) first = f;
    });
    if (first) { say("Please complete the highlighted fields.", "err"); first.focus(); return false; }
    if (!d.services) { say("Please choose at least one service.", "err"); return false; }
    return true;
  }
  const summary = d => `Quote request - Prime Events
Name: ${d.name}
Email: ${d.email}
Phone: ${d.phone}
Event: ${d.event_type}
Date: ${d.date}
Guests: ${d.guests || "-"}
Venue: ${d.venue}
Services: ${d.services}
Details: ${d.message || "-"}`;

  form.addEventListener("submit", async e => {
    e.preventDefault();
    const d = collect();
    if (!validate(d)) return;
    send.disabled = true; say("Sending...");
    try {
      if (CONFIG.formEndpoint) {
        const r = await fetch(CONFIG.formEndpoint, {
          method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify(d)
        });
        if (!r.ok) throw new Error("HTTP " + r.status);
        say("Thank you! Your request has been sent. We'll be in touch shortly.", "ok");
        form.reset();
      } else {
        location.href = "mailto:" + CONFIG.email + "?subject=" + encodeURIComponent("Quote request: " + d.event_type) + "&body=" + encodeURIComponent(summary(d));
        say("Your email app has opened with the details. Press Send there to finish.", "ok");
      }
    } catch (err) {
      console.error(err);
      say("Sorry, that didn't send. Please use WhatsApp or email us directly.", "err");
    } finally { send.disabled = false; }
  });

  $("#waBtn").addEventListener("click", () => {
    const d = collect();
    if (!validate(d)) return;
    window.open(waBase + "?text=" + encodeURIComponent(summary(d)), "_blank", "noopener");
    say("WhatsApp opened. Press Send there to finish.", "ok");
  });

  /* Chatbot: built-in answers, or your AI/RAG endpoint if CONFIG.chatApi is set */
  const cBox = $("#chatBox"), cBtn = $("#chatBtn"), cMsgs = $("#chatMsgs"), cIn = $("#chatIn");
  const toggleChat = open => { cBox.classList.toggle("open", open); cBtn.setAttribute("aria-expanded", open); if (open) cIn.focus(); };
  cBtn.addEventListener("click", () => toggleChat(!cBox.classList.contains("open")));
  $("#chatClose").addEventListener("click", () => toggleChat(false));
  function say2(who, text) {
    const p = document.createElement("p"), b = document.createElement("strong");
    b.textContent = who + ": "; p.append(b, document.createTextNode(text));
    cMsgs.appendChild(p); cMsgs.scrollTop = cMsgs.scrollHeight; return p;
  }
  const FAQ = [
    [/quote|price|cost|how much|book/, "Open the Contact page and fill in the quote form, or send it straight to us on WhatsApp."],
    [/light/, "We provide lighting production: stage, ambient and architectural lighting."],
    [/sound|audio|speaker|dj/, "We provide sound and audio production for speeches, live bands and dance floors."],
    [/led|screen|video|projection|camera/, "We supply LED screens and video production, including cameras and live video."],
    [/stag|rig|truss/, "We handle staging and rigging for productions of every size."],
    [/hire|rent|equipment/, "Equipment hire is available. Contact us with your dates and needs."],
    [/wedding|corporate|concert|church|event/, "We produce corporate events, concerts, weddings and church events."],
    [/contact|phone|whatsapp|email|call/, "WhatsApp +" + CONFIG.whatsapp + " or email " + CONFIG.email + "."]
  ];
  const local = q => { const h = FAQ.find(([r]) => r.test(q.toLowerCase())); return h ? h[1] : "We do professional event production: lighting, sound, LED and video, staging and technical production. WhatsApp us on +" + CONFIG.whatsapp + " for anything specific."; };
  async function ask(q) {
    say2("You", q);
    const wait = say2("Assistant", "…");
    let answer = null;
    if (CONFIG.chatApi) {
      try {
        const r = await fetch(CONFIG.chatApi, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ question: q }) });
        if (r.ok) { const d = await r.json(); answer = d.answer || d.response || d.message || null; }
      } catch (err) { console.error(err); }
    }
    wait.lastChild.textContent = answer || local(q);
    cMsgs.scrollTop = cMsgs.scrollHeight;
  }
  $("#chatForm").addEventListener("submit", e => { e.preventDefault(); const q = cIn.value.trim(); if (!q) return; cIn.value = ""; ask(q); });
  $$("#chatQuick button").forEach(b => b.addEventListener("click", () => ask(b.textContent)));
})();
