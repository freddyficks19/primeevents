/* Prime Events: turns the site into an app layout when installed (or with ?app) */
(() => {
  const standalone = matchMedia("(display-mode: standalone)").matches || navigator.standalone;
  if (!standalone && !new URLSearchParams(location.search).has("app")) return;
  document.documentElement.classList.add("app");
  const $ = s => document.querySelector(s);
  const make = (tag, cls, html) => { const e = document.createElement(tag); e.className = cls; e.innerHTML = html; return e; };

  const bar = make("div", "appbar", '<span></span><img src="prime-events-logo-dark.svg" alt="Prime Events">');
  const tabs = make("nav", "tabbar", [["home","🏠","Home"],["services","✨","Services"],["work","🖼️","Gallery"],["contact","📝","Quote"],["more","☰","More"]]
    .map(t => `<a href="#${t[0]}"><i>${t[1]}</i>${t[2]}</a>`).join(""));
  document.body.append(bar, tabs);

  $("#home").append(make("div", "app-home",
    '<div class="banner">We create experiences</div><div class="tiles">' +
    '<a class="main" href="#contact" data-v="form"><i>📝</i>Get a quote</a>' +
    '<a href="#contact" data-v="est"><i>💰</i>Price estimate</a>' +
    '<a href="#services"><i>✨</i>Services</a><a href="#work"><i>🖼️</i>Gallery</a>' +
    '<a href="https://wa.me/27602413571" target="_blank" rel="noopener"><i>💬</i>WhatsApp</a>' +
    '<button type="button" id="askTile"><i>🤖</i>Ask Prime</button></div>'));
  $("#askTile").onclick = () => $("#chatBtn").click();

  const seg = make("div", "seg", '<button type="button" data-v="form">Quote form</button><button type="button" data-v="est">Price estimate</button>');
  $("#contact").prepend(seg);
  const view = v => {
    $("#contact").classList.toggle("est", v === "est");
    seg.querySelectorAll("button").forEach(b => b.classList.toggle("on", b.dataset.v === v));
  };
  view("form");
  document.addEventListener("click", e => {
    const v = e.target.closest("[data-v]");
    if (v) view(v.dataset.v);
    const card = e.target.closest("#services .card");
    if (card) card.classList.toggle("open");
  });

  $("#main").append(make("section", "sec off menu-list",
    [["#about","About us"],["#approach","Our approach"],["mailto:primeevents76@gmail.com","Email us"],["#terms","Terms & conditions"],["#refunds","Refunds & cancellations"],["#privacy","Privacy policy"]]
    .map(m => `<a href="${m[0]}">${m[1]} ›</a>`).join("")));
  $(".menu-list").id = "more";

  const titles = { home: "Prime Events", services: "Services", work: "Gallery", contact: "Quote", more: "More" };
  const update = () => {
    const id = location.hash.slice(1) || "home";
    if (id === "more") {
      document.querySelectorAll("main > section").forEach(s => s.classList.toggle("off", s.id !== "more"));
      scrollTo(0, 0);
    }
    const tab = titles[id] ? id : "more";
    bar.firstChild.textContent = titles[tab];
    tabs.querySelectorAll("a").forEach(a => a.classList.toggle("on", a.hash === "#" + tab));
  };
  addEventListener("hashchange", update);
  update();
})();
