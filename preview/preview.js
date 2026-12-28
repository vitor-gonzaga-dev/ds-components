/* Preview: marca, páginas de documentação, abas de exemplo e links de exemplo. A biblioteca continua sem JavaScript. */

(function () {
  var KEY = "ds-preview-brand";
  var CLICK_KEY = "ds-preview-from-click";
  var BRANDS = {
    itau: "Itaú",
    nubank: "Nubank",
    b3: "B3",
    mercadopago: "Mercado Pago",
    ds: "DS",
  };
  var PAGES = {
    instalacao: "Instalação",
    mcp: "Servidor MCP",
    contraste: "Contraste",
    cores: "Cores",
    espaco: "Espaço e raio",
    foco: "Foco",
    motion: "Motion",
    tipografia: "Tipografia",
    accordion: "Accordion",
    alerta: "Alerta",
    alternar: "Alternar",
    avatar: "Avatar",
    badge: "Badge",
    botao: "Botão",
    breadcrumb: "Breadcrumb",
    busca: "Busca",
    calendario: "Calendário",
    campos: "Campos",
    card: "Card",
    carrossel: "Carrossel",
    checkbox: "Checkbox e radio",
    "codigo-de-verificacao": "Código de verificação",
    combobox: "Combobox",
    divisor: "Divisor",
    arquivo: "Envio de arquivo",
    "estado-vazio": "Estado vazio",
    footer: "Footer",
    "grafico-de-area": "Gráfico de área",
    "grafico-de-barras": "Gráfico de barras",
    "grafico-de-linha": "Gráfico de linha",
    "grafico-de-pizza": "Gráfico de pizza",
    graficos: "Gráficos",
    "grupo-de-botoes": "Grupo de botões",
    "grupo-de-campo": "Grupo de campo",
    header: "Header",
    indicador: "Indicador",
    "linha-do-tempo": "Linha do tempo",
    link: "Link",
    medidor: "Medidor",
    menu: "Menu",
    "menu-lateral": "Menu lateral",
    minigrafico: "Minigráfico",
    navbar: "Navbar",
    pagination: "Pagination",
    placeholder: "Placeholder",
    popover: "Popover",
    progress: "Progress",
    slider: "Slider",
    spinner: "Spinner",
    stepper: "Stepper",
    switch: "Switch",
    gaveta: "Gaveta",
    lista: "Lista",
    "lista-de-descricao": "Lista de descrição",
    modal: "Modal",
    tab: "Tab",
    tabela: "Tabela",
    tag: "Tag removível",
    toast: "Toast",
    tooltip: "Tooltip",
  };
  var HASH_ALIAS = { sidebar: "menu-lateral" };
  var HIDE_MS = 4000;

  document.documentElement.classList.add("preview-js");

  function normalize(value) {
    if (!value) return "itau";
    var key = String(value).toLowerCase();
    return BRANDS[key] ? key : "itau";
  }

  function readStored() {
    try {
      return localStorage.getItem(KEY);
    } catch (err) {
      return null;
    }
  }

  function writeStored(brand) {
    try {
      localStorage.setItem(KEY, brand);
    } catch (err) {}
  }

  function queryParam(name) {
    try {
      return new URLSearchParams(window.location.search).get(name);
    } catch (err) {
      return null;
    }
  }

  function initialBrand() {
    var fromUrl = queryParam("marca");
    if (fromUrl) return normalize(fromUrl);
    return normalize(readStored());
  }

  function currentBrand() {
    return normalize(document.documentElement.getAttribute("data-brand"));
  }

  /* A marca entra antes da pintura, para a página não abrir na marca errada. */
  document.documentElement.setAttribute("data-brand", initialBrand());

  function withBrand(href) {
    if (!href) return href;
    try {
      var url = new URL(href, window.location.href);
      if (url.origin !== window.location.origin) return href;
      if (!/\/preview\//.test(url.pathname) && !/\/preview$/.test(url.pathname)) return href;
      url.searchParams.set("marca", currentBrand());
      var file = url.pathname.substring(url.pathname.lastIndexOf("/") + 1) || "index.html";
      if (file !== "index.html" && file !== "componente.html") return href;
      return file + url.search + url.hash;
    } catch (err) {
      return href;
    }
  }

  function pageFromHash(hash) {
    var raw = "";
    try {
      raw = decodeURIComponent((hash || "").replace(/^#/, ""));
    } catch (err) {
      raw = (hash || "").replace(/^#/, "");
    }
    if (!raw) return "";
    if (HASH_ALIAS[raw]) return HASH_ALIAS[raw];
    return PAGES[raw] ? raw : "";
  }

  function redirectOldHash() {
    var path = window.location.pathname || "";
    var isHome = /\/preview\/?$/.test(path) || /\/preview\/index\.html$/.test(path);
    if (!isHome) return;
    var id = pageFromHash(window.location.hash);
    if (!id) return;
    var marca = currentBrand();
    window.location.replace("componente.html?c=" + encodeURIComponent(id) + "&marca=" + encodeURIComponent(marca));
  }

  redirectOldHash();

  function ready(fn) {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", fn);
    else fn();
  }

  function markClickNav() {
    try {
      sessionStorage.setItem(CLICK_KEY, "1");
    } catch (err) {}
  }

  function takeClickNav() {
    try {
      var on = sessionStorage.getItem(CLICK_KEY) === "1";
      sessionStorage.removeItem(CLICK_KEY);
      return on;
    } catch (err) {
      return false;
    }
  }

  function syncBrandUi(brand) {
    brand = normalize(brand);
    document.documentElement.setAttribute("data-brand", brand);
    writeStored(brand);

    var names = document.querySelectorAll("[data-preview-brand-name]");
    for (var i = 0; i < names.length; i++) names[i].textContent = BRANDS[brand];

    var dots = document.querySelectorAll("[data-preview-brand-dot]");
    for (var d = 0; d < dots.length; d++) {
      dots[d].setAttribute("data-preview-brand-dot", brand);
    }

    var items = document.querySelectorAll("[data-preview-brand-btn]");
    for (var j = 0; j < items.length; j++) {
      var on = items[j].getAttribute("data-preview-brand-btn") === brand;
      items[j].setAttribute("aria-checked", on ? "true" : "false");
    }
  }

  function syncBrandLinks() {
    var links = document.querySelectorAll("a.preview-keep, a.ds-sidebar__link, a.ds-footer__link, a.ds-header__link, a.ds-header__brand");
    for (var i = 0; i < links.length; i++) {
      var href = links[i].getAttribute("href");
      if (!href || href.charAt(0) === "#") continue;
      if (links[i].closest(".preview-example")) continue;
      links[i].setAttribute("href", withBrand(href));
    }
  }

  function setBrand(brand) {
    brand = normalize(brand);
    var y = window.scrollY;
    syncBrandUi(brand);
    try {
      var url = new URL(window.location.href);
      url.searchParams.set("marca", brand);
      history.replaceState(null, "", url);
    } catch (err) {}
    syncBrandLinks();
    window.scrollTo(0, y);
  }

  function closeBrandMenu() {
    var trigger = document.getElementById("preview-marca-gatilho");
    var list = document.getElementById("preview-marca-lista");
    if (!trigger || !list) return;
    list.hidden = true;
    trigger.setAttribute("aria-expanded", "false");
  }

  function openBrandMenu() {
    var trigger = document.getElementById("preview-marca-gatilho");
    var list = document.getElementById("preview-marca-lista");
    if (!trigger || !list) return;
    list.hidden = false;
    trigger.setAttribute("aria-expanded", "true");
    var current = list.querySelector('[aria-checked="true"]') || list.querySelector("[data-preview-brand-btn]");
    if (current) current.focus();
  }

  function bindBrandMenu() {
    var trigger = document.getElementById("preview-marca-gatilho");
    var list = document.getElementById("preview-marca-lista");
    if (!trigger || !list) return;

    trigger.addEventListener("click", function () {
      if (list.hidden) openBrandMenu();
      else {
        closeBrandMenu();
        trigger.focus();
      }
    });

    list.addEventListener("click", function (event) {
      var target = event.target;
      if (target && target.nodeType !== 1) target = target.parentElement;
      var item = target && target.closest("[data-preview-brand-btn]");
      if (!item) return;
      setBrand(item.getAttribute("data-preview-brand-btn"));
      closeBrandMenu();
      trigger.focus();
    });
  }

  function dedent(html) {
    var lines = String(html).replace(/^\n+/, "").replace(/\n+$/, "").split("\n");
    var min = Infinity;
    for (var i = 0; i < lines.length; i++) {
      if (!lines[i].trim()) continue;
      var match = lines[i].match(/^[ \t]*/);
      var size = match ? match[0].length : 0;
      if (size < min) min = size;
    }
    if (!isFinite(min) || min === 0) return lines.join("\n");
    return lines
      .map(function (line) {
        return line.slice(min);
      })
      .join("\n");
  }

  function enhanceExamples(root) {
    var examples = root.querySelectorAll("[data-exemplo]");
    for (var i = 0; i < examples.length; i++) {
      var section = examples[i];
      if (section.getAttribute("data-exemplo-pronto") === "true") continue;
      var demo = section.querySelector(".preview-example__demo");
      if (!demo) continue;
      var codeText = dedent(demo.innerHTML);
      var n = String(i + 1);
      var tabEx = "preview-ex-" + n + "-exemplo";
      var tabCode = "preview-ex-" + n + "-codigo";
      var panelEx = "preview-ex-" + n + "-painel-exemplo";
      var panelCode = "preview-ex-" + n + "-painel-codigo";

      var tabs = document.createElement("div");
      tabs.className = "ds-tabs preview-example__tabs";

      var list = document.createElement("div");
      list.className = "ds-tabs__list";
      list.setAttribute("role", "tablist");
      list.setAttribute("aria-label", "Exemplo e código");

      var btnEx = document.createElement("button");
      btnEx.className = "ds-tabs__tab";
      btnEx.type = "button";
      btnEx.id = tabEx;
      btnEx.setAttribute("role", "tab");
      btnEx.setAttribute("aria-selected", "true");
      btnEx.setAttribute("aria-controls", panelEx);
      btnEx.tabIndex = 0;
      btnEx.textContent = "Exemplo";

      var btnCode = document.createElement("button");
      btnCode.className = "ds-tabs__tab";
      btnCode.type = "button";
      btnCode.id = tabCode;
      btnCode.setAttribute("role", "tab");
      btnCode.setAttribute("aria-selected", "false");
      btnCode.setAttribute("aria-controls", panelCode);
      btnCode.tabIndex = -1;
      btnCode.textContent = "Código";

      list.appendChild(btnEx);
      list.appendChild(btnCode);

      var panelDemo = document.createElement("div");
      panelDemo.className = "ds-tabs__panel preview-example__panel";
      panelDemo.id = panelEx;
      panelDemo.setAttribute("role", "tabpanel");
      panelDemo.setAttribute("aria-labelledby", tabEx);
      panelDemo.tabIndex = 0;
      while (demo.firstChild) panelDemo.appendChild(demo.firstChild);

      var panelSrc = document.createElement("div");
      panelSrc.className = "ds-tabs__panel preview-example__panel";
      panelSrc.id = panelCode;
      panelSrc.setAttribute("role", "tabpanel");
      panelSrc.setAttribute("aria-labelledby", tabCode);
      panelSrc.tabIndex = 0;
      panelSrc.hidden = true;

      var toolbar = document.createElement("div");
      toolbar.className = "preview-example__toolbar";
      var copy = document.createElement("button");
      copy.className = "ds-button ds-button--outline preview-copy";
      copy.type = "button";
      copy.textContent = "Copiar";
      toolbar.appendChild(copy);

      var pre = document.createElement("pre");
      pre.className = "preview-code";
      pre.tabIndex = 0;
      var code = document.createElement("code");
      code.textContent = codeText;
      pre.appendChild(code);

      panelSrc.appendChild(toolbar);
      panelSrc.appendChild(pre);

      tabs.appendChild(list);
      tabs.appendChild(panelDemo);
      tabs.appendChild(panelSrc);

      demo.replaceWith(tabs);
      section.setAttribute("data-exemplo-pronto", "true");
    }
  }

  function selectTab(tab) {
    var list = tab.closest("[role='tablist']");
    if (!list) return;
    var tabs = list.querySelectorAll("[role='tab']");
    for (var i = 0; i < tabs.length; i++) {
      var on = tabs[i] === tab;
      tabs[i].setAttribute("aria-selected", on ? "true" : "false");
      tabs[i].tabIndex = on ? 0 : -1;
      var panel = document.getElementById(tabs[i].getAttribute("aria-controls"));
      if (panel) panel.hidden = !on;
    }
  }

  function bindTabs(root) {
    root.addEventListener("click", function (event) {
      var target = event.target;
      if (target && target.nodeType !== 1) target = target.parentElement;
      var tab = target && target.closest("[role='tab']");
      if (!tab || !root.contains(tab)) return;
      if (tab.getAttribute("aria-disabled") === "true" || tab.disabled) return;
      selectTab(tab);
    });
    root.addEventListener("keydown", function (event) {
      var target = event.target;
      var tab = target && target.closest && target.closest("[role='tab']");
      if (!tab || !root.contains(tab)) return;
      var list = tab.closest("[role='tablist']");
      if (!list) return;
      var tabs = Array.prototype.filter.call(list.querySelectorAll("[role='tab']"), function (item) {
        return item.getAttribute("aria-disabled") !== "true" && !item.disabled;
      });
      var index = tabs.indexOf(tab);
      if (index < 0) return;
      var next;
      if (event.key === "ArrowRight") next = (index + 1) % tabs.length;
      else if (event.key === "ArrowLeft") next = (index - 1 + tabs.length) % tabs.length;
      else if (event.key === "Home") next = 0;
      else if (event.key === "End") next = tabs.length - 1;
      else return;
      event.preventDefault();
      selectTab(tabs[next]);
      tabs[next].focus();
    });
  }

  function bindCopy(root) {
    root.addEventListener("click", function (event) {
      var target = event.target;
      if (target && target.nodeType !== 1) target = target.parentElement;
      var btn = target && target.closest(".preview-copy");
      if (!btn) return;
      var panel = btn.closest(".preview-example__panel");
      var code = panel && panel.querySelector("code");
      var status = document.getElementById("preview-status");
      var text = code ? code.textContent : "";
      function done(ok) {
        if (!status) return;
        status.textContent = "";
        window.requestAnimationFrame(function () {
          status.textContent = ok ? "Código copiado." : "Não foi possível copiar o código.";
        });
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(
          function () {
            done(true);
          },
          function () {
            done(false);
          }
        );
      } else {
        done(false);
      }
    });
  }

  function buildToc() {
    var toc = document.getElementById("preview-toc");
    var main = document.getElementById("conteudo");
    if (!toc || !main) return;
    var list = toc.querySelector(".ds-sidebar__list");
    if (!list) return;
    list.innerHTML = "";
    var heads = main.querySelectorAll(".preview-doc__section > h2");
    for (var i = 0; i < heads.length; i++) {
      var head = heads[i];
      if (!head.id) head.id = "secao-" + (i + 1);
      var li = document.createElement("li");
      var a = document.createElement("a");
      a.className = "ds-sidebar__link preview-keep";
      a.href = "#" + head.id;
      var label = document.createElement("span");
      label.className = "ds-sidebar__label";
      label.textContent = head.textContent;
      a.appendChild(label);
      li.appendChild(a);
      list.appendChild(li);
    }
  }

  function markCurrentPage(id) {
    var links = document.querySelectorAll("[data-preview-page]");
    for (var i = 0; i < links.length; i++) {
      var on = links[i].getAttribute("data-preview-page") === id;
      if (on) links[i].setAttribute("aria-current", "page");
      else links[i].removeAttribute("aria-current");
    }
    var current = document.querySelector('.preview-side [aria-current="page"], .preview-side-drawer [aria-current="page"]');
    revealInSide(current);
  }

  function headerPage() {
    var main = document.getElementById("conteudo");
    if (main && main.getAttribute("data-preview-home") === "true") {
      return window.location.hash === "#componentes" ? "componentes" : "inicio";
    }
    return "documentacao";
  }

  function markHeader() {
    var current = headerPage();
    var links = document.querySelectorAll("[data-preview-header]");
    for (var i = 0; i < links.length; i++) {
      var on = links[i].getAttribute("data-preview-header") === current;
      if (on) links[i].setAttribute("aria-current", "page");
      else links[i].removeAttribute("aria-current");
    }
  }

  function revealInSide(link) {
    if (!link) return;
    var body = link.closest(".ds-sidebar__body");
    if (!body) return;
    var box = body.getBoundingClientRect();
    var item = link.getBoundingClientRect();
    if (item.top < box.top) body.scrollTop -= box.top - item.top;
    else if (item.bottom > box.bottom) body.scrollTop += item.bottom - box.bottom;
  }

  function focusTitleIfClick() {
    if (!takeClickNav()) return;
    var title = document.getElementById("preview-titulo");
    if (!title) return;
    title.focus({ preventScroll: true });
  }

  function showMissing(main) {
    document.title = "Página não encontrada — ds-components";
    main.innerHTML =
      '<article class="preview-doc">' +
      '<header class="preview-doc__intro">' +
      '<h1 id="preview-titulo" tabindex="-1">Página não encontrada</h1>' +
      '<p class="preview-doc__lead">Este componente não está na documentação.</p>' +
      '<p><a class="ds-link preview-keep" href="index.html">Voltar ao início</a></p>' +
      "</header></article>";
  }

  function loadDoc() {
    var main = document.getElementById("conteudo");
    if (!main || main.getAttribute("data-preview-doc") !== "true") return Promise.resolve();
    var requested = queryParam("c");
    var id = requested ? requested : "instalacao";
    if (requested && !PAGES[requested]) {
      showMissing(main);
      syncBrandLinks();
      focusTitleIfClick();
      return Promise.resolve();
    }
    return fetch("docs/" + id + ".html")
      .then(function (res) {
        if (!res.ok) throw new Error("missing");
        return res.text();
      })
      .then(function (html) {
        main.innerHTML = html;
        var title = document.getElementById("preview-titulo");
        document.title = (title ? title.textContent : PAGES[id]) + " — ds-components";
        markCurrentPage(id);
        enhanceExamples(main);
        bindCarousels(main);
        buildToc();
        syncBrandLinks();
        focusTitleIfClick();
      })
      .catch(function () {
        showMissing(main);
        syncBrandLinks();
        focusTitleIfClick();
      });
  }

  function bindCarousels(root) {
    var scope = root || document;
    var cars = scope.querySelectorAll(".ds-carousel");
    for (var i = 0; i < cars.length; i++) bindCarousel(cars[i]);
  }

  function bindCarousel(car) {
    if (car.getAttribute("data-preview-carousel") === "true") return;
    car.setAttribute("data-preview-carousel", "true");
    var track = car.querySelector(".ds-carousel__track");
    if (!track) return;
    var prev = car.querySelector(".ds-carousel__prev");
    var next = car.querySelector(".ds-carousel__next");
    var dots = car.querySelectorAll(".ds-carousel__dot");

    function items() {
      return track.querySelectorAll(".ds-carousel__item");
    }

    function index() {
      var list = items();
      var trackBox = track.getBoundingClientRect();
      var best = 0;
      var dist = Infinity;
      for (var i = 0; i < list.length; i++) {
        var delta = Math.abs(list[i].getBoundingClientRect().left - trackBox.left);
        if (delta < dist) {
          dist = delta;
          best = i;
        }
      }
      return best;
    }

    function go(i) {
      var list = items();
      if (!list.length) return;
      if (i < 0) i = 0;
      if (i > list.length - 1) i = list.length - 1;
      var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      var left = list[i].getBoundingClientRect().left - track.getBoundingClientRect().left + track.scrollLeft;
      track.scrollTo({ left: left, behavior: reduce ? "auto" : "smooth" });
      sync();
    }

    function sync() {
      var i = index();
      var last = items().length - 1;
      for (var d = 0; d < dots.length; d++) {
        if (d === i) dots[d].setAttribute("aria-current", "true");
        else dots[d].removeAttribute("aria-current");
      }
      if (prev) prev.disabled = i <= 0;
      if (next) next.disabled = i >= last;
    }

    if (prev) prev.addEventListener("click", function () { go(index() - 1); });
    if (next) next.addEventListener("click", function () { go(index() + 1); });
    for (var d = 0; d < dots.length; d++) {
      (function (n) {
        dots[n].addEventListener("click", function () { go(n); });
      })(d);
    }
    track.addEventListener("scroll", sync, { passive: true });
    sync();
  }

  function bindTop() {
    var btn = document.getElementById("preview-topo");
    if (!btn) return;
    function sync() {
      btn.hidden = window.scrollY < window.innerHeight;
    }
    window.addEventListener("scroll", sync, { passive: true });
    sync();
    btn.addEventListener("click", function () {
      var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
      var top = document.getElementById("preview-titulo") || document.getElementById("conteudo");
      if (top) top.focus({ preventScroll: true });
    });
  }

  var pop = null;
  var popText = null;
  var statusEl = null;
  var hideTimer = 0;
  var anchor = null;

  function linkName(link) {
    var label = link.getAttribute("aria-label");
    if (label) return label.replace(/\s+/g, " ").trim();
    return (link.textContent || "").replace(/\s+/g, " ").trim() || "sem texto";
  }

  function hidePop() {
    if (!pop || pop.hidden) return;
    pop.hidden = true;
    anchor = null;
    if (hideTimer) {
      window.clearTimeout(hideTimer);
      hideTimer = 0;
    }
  }

  function placePop(link) {
    var margin = 8;
    var bar = document.querySelector(".ds-header");
    var barBottom = bar ? bar.getBoundingClientRect().bottom : 0;
    var rect = link.getBoundingClientRect();
    pop.hidden = false;
    pop.style.visibility = "hidden";
    var width = pop.offsetWidth;
    var height = pop.offsetHeight;
    var left = rect.left;
    var top = rect.bottom + margin;
    if (left + width > window.innerWidth - margin) left = window.innerWidth - margin - width;
    if (left < margin) left = margin;
    if (top + height > window.innerHeight - margin) top = rect.top - height - margin;
    if (top < barBottom + margin) top = barBottom + margin;
    if (top + height > window.innerHeight - margin) {
      top = Math.max(barBottom + margin, window.innerHeight - margin - height);
    }
    pop.style.left = left + "px";
    pop.style.top = top + "px";
    pop.style.visibility = "";
  }

  function showPop(link) {
    if (!pop || !popText || !statusEl) return;
    var message = "Link clicado: " + linkName(link) + ". No app, ele levaria a outra página.";
    popText.textContent = message;
    statusEl.textContent = "";
    window.requestAnimationFrame(function () {
      statusEl.textContent = message;
    });
    anchor = link;
    placePop(link);
    if (hideTimer) window.clearTimeout(hideTimer);
    hideTimer = window.setTimeout(hidePop, HIDE_MS);
  }

  function exampleLink(node) {
    if (!node || node.nodeType !== 1) node = node && node.parentElement;
    var link = node && node.closest("a");
    if (!link || !link.closest(".preview-example")) return null;
    return link;
  }

  function blockExampleNav(event) {
    var link = exampleLink(event.target);
    if (!link) return false;
    if (link.getAttribute("aria-disabled") === "true") {
      event.preventDefault();
      hidePop();
      return true;
    }
    if (!link.getAttribute("href")) return false;
    event.preventDefault();
    showPop(link);
    return true;
  }

  ready(function () {
    pop = document.getElementById("preview-link-pop");
    popText = document.getElementById("preview-link-pop-texto");
    statusEl = document.getElementById("preview-status");

    syncBrandUi(currentBrand());
    bindBrandMenu();
    bindTop();
    markHeader();
    window.addEventListener("hashchange", markHeader);

    var main = document.getElementById("conteudo");
    if (main) {
      bindTabs(main);
      bindCopy(main);
    }

    loadDoc().then(function () {
      if (main && main.getAttribute("data-preview-doc") !== "true") {
        enhanceExamples(main);
        syncBrandLinks();
        focusTitleIfClick();
      } else if (!main || main.getAttribute("data-preview-doc") !== "true") {
        syncBrandLinks();
      }
      if (main && main.getAttribute("data-preview-home") === "true") {
        enhanceExamples(main);
      }
    });

    /* Navegador sem command/commandfor: o preview abre e fecha o dialog. A biblioteca continua sem JavaScript. */
    document.addEventListener("click", function (event) {
      if (typeof HTMLButtonElement !== "undefined" && "commandForElement" in HTMLButtonElement.prototype) return;
      var target = event.target;
      if (target && target.nodeType !== 1) target = target.parentElement;
      var btn = target && target.closest("[commandfor]");
      if (!btn) return;
      var dialog = document.getElementById(btn.getAttribute("commandfor"));
      var command = btn.getAttribute("command");
      if (!dialog) return;
      if (command === "show-modal" && typeof dialog.showModal === "function") {
        event.preventDefault();
        dialog.showModal();
      } else if (command === "close" && typeof dialog.close === "function") {
        event.preventDefault();
        dialog.close();
      }
    });

    document.addEventListener("click", function (event) {
      var target = event.target;
      if (target && target.nodeType !== 1) target = target.parentElement;
      var keep = target && target.closest("a.preview-keep, a.ds-sidebar__link, a.ds-header__link, a.ds-header__brand, a.ds-footer__link");
      var href = keep && keep.getAttribute("href");
      if (keep && href && href.charAt(0) !== "#" && !keep.closest(".preview-example")) markClickNav();
    });

    document.addEventListener(
      "click",
      function (event) {
        if (event.button !== 0 && event.button !== undefined) return;
        if (blockExampleNav(event)) return;

        var target = event.target;
        if (target && target.nodeType !== 1) target = target.parentElement;
        if (pop && !pop.hidden && target && !pop.contains(target) && target !== anchor) hidePop();

        var menu = document.getElementById("preview-marca");
        if (menu && target && !menu.contains(target)) closeBrandMenu();
      },
      true
    );

    document.addEventListener(
      "mousedown",
      function (event) {
        if (event.button !== 1) return;
        var link = exampleLink(event.target);
        if (!link) return;
        event.preventDefault();
      },
      true
    );

    document.addEventListener(
      "auxclick",
      function (event) {
        if (event.button !== 1) return;
        blockExampleNav(event);
      },
      true
    );

    document.addEventListener("keydown", function (event) {
      if (event.key !== "Escape") return;
      var list = document.getElementById("preview-marca-lista");
      if (list && !list.hidden) {
        closeBrandMenu();
        var trigger = document.getElementById("preview-marca-gatilho");
        if (trigger) trigger.focus();
        return;
      }
      if (pop && !pop.hidden) hidePop();
    });

    window.addEventListener("scroll", hidePop, { passive: true });
    window.addEventListener("resize", function () {
      if (anchor && pop && !pop.hidden) placePop(anchor);
    });
  });
})();
