/* ============================================================
   Introducción a PHP · Interacciones
   Prof. Jeremías Erba
   ============================================================ */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };

  /* ---------------------------------------------------------
     Reintento de carga de las capturas (red inestable)
     --------------------------------------------------------- */
  var shotImages = $$(".step__shot img");

  function retryShotImage(img) {
    var original = img.getAttribute("data-src");
    if (!original) {
      original = img.getAttribute("src");
      if (!original) return;
      img.setAttribute("data-src", original);
    }
    var tries = Number(img.getAttribute("data-retries") || 0);
    if (tries >= 2) return;
    tries += 1;
    img.setAttribute("data-retries", String(tries));
    window.setTimeout(function () {
      img.setAttribute("src", original + (original.indexOf("?") === -1 ? "?" : "&") + "retry=" + tries);
    }, tries * 700);
  }

  shotImages.forEach(function (img) {
    img.addEventListener("error", function () { retryShotImage(img); });
    // Si la imagen ya falló antes de que corriera este script, reintentarla
    if (img.complete && img.naturalWidth === 0) retryShotImage(img);
  });

  /* ---------------------------------------------------------
     Tema claro / oscuro
     --------------------------------------------------------- */
  var root = document.documentElement;
  var themeToggle = $("#themeToggle");

  function setTheme(theme) {
    root.setAttribute("data-theme", theme);
    try { localStorage.setItem("php-theme", theme); } catch (e) {}
    if (themeToggle) {
      themeToggle.setAttribute("aria-label", theme === "dark" ? "Activar tema claro" : "Activar tema oscuro");
    }
  }

  if (themeToggle) {
    themeToggle.addEventListener("click", function () {
      setTheme(root.getAttribute("data-theme") === "dark" ? "light" : "dark");
    });
  }

  /* ---------------------------------------------------------
     Menú móvil
     --------------------------------------------------------- */
  var navToggle = $("#navToggle");
  var navMenu = $("#navMenu");

  function closeMenu() {
    if (!navMenu) return;
    navMenu.classList.remove("is-open");
    document.body.classList.remove("nav-open");
    if (navToggle) {
      navToggle.classList.remove("is-open");
      navToggle.setAttribute("aria-expanded", "false");
    }
  }

  if (navToggle && navMenu) {
    navToggle.addEventListener("click", function () {
      var open = navMenu.classList.toggle("is-open");
      document.body.classList.toggle("nav-open", open);
      navToggle.classList.toggle("is-open", open);
      navToggle.setAttribute("aria-expanded", String(open));
    });

    $$("a", navMenu).forEach(function (link) {
      link.addEventListener("click", closeMenu);
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeMenu();
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 1080) closeMenu();
    });
  }

  /* ---------------------------------------------------------
     Progreso de lectura, header y botón "volver arriba"
     --------------------------------------------------------- */
  var progressBar = $("#progressBar");
  var header = $("#siteHeader");
  var toTop = $("#toTop");
  var ticking = false;

  function onScroll() {
    var top = window.scrollY || document.documentElement.scrollTop;
    var docHeight = document.documentElement.scrollHeight - window.innerHeight;

    if (progressBar) {
      progressBar.style.width = (docHeight > 0 ? (top / docHeight) * 100 : 0) + "%";
    }
    if (header) header.classList.toggle("is-scrolled", top > 10);
    if (toTop) toTop.classList.toggle("is-visible", top > 650);

    ticking = false;
  }

  window.addEventListener("scroll", function () {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(onScroll);
    }
  }, { passive: true });

  if (toTop) {
    toTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
    });
  }
  onScroll();

  /* ---------------------------------------------------------
     Animaciones de aparición (reveal)
     --------------------------------------------------------- */
  var revealEls = $$(".reveal");

  // Retardo escalonado entre elementos hermanos
  revealEls.forEach(function (el) {
    var siblings = Array.prototype.filter.call(el.parentElement.children, function (c) {
      return c.classList.contains("reveal");
    });
    var idx = siblings.indexOf(el);
    if (idx > 0) el.style.transitionDelay = Math.min(idx, 5) * 70 + "ms";
  });

  if ("IntersectionObserver" in window && !reduceMotion) {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.01, rootMargin: "0px 0px -8% 0px" });

    revealEls.forEach(function (el) { revealObserver.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("is-visible"); });
  }

  /* ---------------------------------------------------------
     Enlace activo en la navegación
     --------------------------------------------------------- */
  var navLinks = $$("#navMenu a");
  var sectionMap = navLinks.map(function (link) {
    var id = link.getAttribute("href");
    return { link: link, section: id && id.length > 1 ? $(id) : null };
  }).filter(function (item) { return item.section; });

  function updateActiveLink() {
    var pos = (window.scrollY || document.documentElement.scrollTop) + 130;
    var current = null;
    sectionMap.forEach(function (item) {
      if (item.section.offsetTop <= pos) current = item;
    });
    navLinks.forEach(function (link) { link.classList.remove("is-active"); });
    if (current) current.link.classList.add("is-active");
  }

  var activeTicking = false;
  window.addEventListener("scroll", function () {
    if (!activeTicking) {
      activeTicking = true;
      window.requestAnimationFrame(function () {
        updateActiveLink();
        activeTicking = false;
      });
    }
  }, { passive: true });
  updateActiveLink();

  /* ---------------------------------------------------------
     Texto animado del hero
     --------------------------------------------------------- */
  var typedEl = $("#typed");
  var phrases = ["del lado del servidor", "de código abierto", "líder en la web", "fácil de aprender"];

  if (typedEl) {
    if (reduceMotion) {
      typedEl.textContent = phrases[0];
    } else {
      var phraseIndex = 0;
      var charIndex = 0;
      var deleting = false;

      var tick = function () {
        var phrase = phrases[phraseIndex];
        charIndex += deleting ? -1 : 1;
        typedEl.textContent = phrase.substring(0, charIndex);

        var delay = deleting ? 32 : 62;

        if (!deleting && charIndex === phrase.length) {
          deleting = true;
          delay = 1700;
        } else if (deleting && charIndex === 0) {
          deleting = false;
          phraseIndex = (phraseIndex + 1) % phrases.length;
          delay = 320;
        }
        window.setTimeout(tick, delay);
      };
      window.setTimeout(tick, 500);
    }
  }

  /* ---------------------------------------------------------
     Contadores del hero
     --------------------------------------------------------- */
  function animateCount(el) {
    var target = parseInt(el.getAttribute("data-count"), 10);
    if (isNaN(target)) return;
    if (reduceMotion) { el.textContent = target; return; }

    var duration = 1400;
    var start = null;

    function step(now) {
      if (start === null) start = now;
      var p = Math.min((now - start) / duration, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased);
      if (p < 1) window.requestAnimationFrame(step);
    }
    window.requestAnimationFrame(step);
  }

  var counters = $$("[data-count]");
  if ("IntersectionObserver" in window) {
    var counterObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          animateCount(entry.target);
          counterObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.6 });
    counters.forEach(function (el) { counterObserver.observe(el); });
  } else {
    counters.forEach(animateCount);
  }

  /* ---------------------------------------------------------
     Simulación: petición del navegador al servidor (XAMPP)
     --------------------------------------------------------- */
  var reqDemo = $("[data-req]");
  if (reqDemo) {
    var reqStepEls = $$("[data-req-step]", reqDemo);
    var reqCurrent = $("[data-req-current]", reqDemo);
    var reqTitle = $("[data-req-title]", reqDemo);
    var reqPrev = $("[data-req-prev]", reqDemo);
    var reqNext = $("[data-req-next]", reqDemo);
    var reqPlay = $("[data-req-play]", reqDemo);
    var reqIndex = reduceMotion ? Math.max(reqStepEls.length - 1, 0) : 0;
    var reqPaused = reduceMotion;
    var reqInView = false;
    var reqTimer = null;
    var reqFirstPlay = reduceMotion;
    var reqSawView = reduceMotion;
    var REQ_DELAYS = [3000, 3400, 3400, 4200];

    function renderReq() {
      reqDemo.setAttribute("data-step", String(reqIndex));
      reqStepEls.forEach(function (el, i) {
        el.classList.toggle("is-active", i === reqIndex);
      });
      if (reqCurrent) reqCurrent.textContent = String(reqIndex + 1);
      if (reqTitle && reqStepEls[reqIndex]) {
        var heading = $("h3", reqStepEls[reqIndex]);
        if (heading) reqTitle.textContent = heading.textContent;
      }
    }

    function updateReqPlayButton() {
      reqDemo.classList.toggle("is-paused", reqPaused);
      if (!reqPlay) return;
      reqPlay.classList.toggle("is-paused", reqPaused);
      var label = reqPaused ? "Reproducir animación" : "Pausar animación";
      reqPlay.setAttribute("aria-label", label);
      reqPlay.setAttribute("title", label);
    }

    function stopReqTimer() {
      window.clearTimeout(reqTimer);
      reqTimer = null;
    }

    // Reinicia las animaciones CSS del paso actual (útil al entrar en pantalla)
    function restartReqAnimate() {
      if (reduceMotion) return;
      reqDemo.setAttribute("data-step", "idle");
      void reqDemo.offsetWidth;
      renderReq();
    }

    function scheduleReq() {
      stopReqTimer();
      if (reqPaused || !reqInView || document.hidden || !reqStepEls.length) return;
      reqTimer = window.setTimeout(function () {
        reqIndex = (reqIndex + 1) % reqStepEls.length;
        renderReq();
        scheduleReq();
      }, REQ_DELAYS[reqIndex] || 3200);
    }

    function goToReqStep(i) {
      if (!reqStepEls.length) return;
      reqIndex = (i + reqStepEls.length) % reqStepEls.length;
      renderReq();
      scheduleReq();
    }

    if (reqPrev) {
      reqPrev.addEventListener("click", function () { goToReqStep(reqIndex - 1); });
    }
    if (reqNext) {
      reqNext.addEventListener("click", function () { goToReqStep(reqIndex + 1); });
    }
    if (reqPlay) {
      reqPlay.addEventListener("click", function () {
        reqPaused = !reqPaused;
        updateReqPlayButton();
        if (reqPaused) {
          stopReqTimer();
          return;
        }
        if (reqFirstPlay) {
          reqFirstPlay = false;
          goToReqStep(0);
          return;
        }
        scheduleReq();
      });
    }

    renderReq();
    updateReqPlayButton();

    if ("IntersectionObserver" in window) {
      var reqObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          reqInView = entry.isIntersecting;
          if (reqInView) {
            if (!reqSawView) {
              reqSawView = true;
              restartReqAnimate();
            }
            scheduleReq();
          } else {
            stopReqTimer();
          }
        });
      }, { threshold: 0.15 });
      reqObserver.observe(reqDemo);
    } else {
      reqInView = true;
      scheduleReq();
    }

    document.addEventListener("visibilitychange", function () {
      if (document.hidden) {
        stopReqTimer();
      } else {
        scheduleReq();
      }
    });
  }

  /* ---------------------------------------------------------
     Pestañas de instalación
     --------------------------------------------------------- */
  var tabButtons = $$(".tabs__btn");
  var tabPanels = $$(".tabs__panel");

  function activateTab(button) {
    var targetId = button.getAttribute("aria-controls");

    tabButtons.forEach(function (btn) {
      var active = btn === button;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", String(active));
      btn.tabIndex = active ? 0 : -1;
    });

    tabPanels.forEach(function (panel) {
      var active = panel.id === targetId;
      panel.classList.toggle("is-active", active);
      if (active) {
        panel.removeAttribute("hidden");
      } else {
        panel.setAttribute("hidden", "");
      }
    });
  }

  tabButtons.forEach(function (btn, i) {
    btn.addEventListener("click", function () { activateTab(btn); });

    btn.addEventListener("keydown", function (e) {
      var next = null;
      if (e.key === "ArrowRight") next = tabButtons[(i + 1) % tabButtons.length];
      if (e.key === "ArrowLeft") next = tabButtons[(i - 1 + tabButtons.length) % tabButtons.length];
      if (next) {
        e.preventDefault();
        activateTab(next);
        next.focus();
      }
    });
  });

  /* ---------------------------------------------------------
     Copiar código
     --------------------------------------------------------- */
  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).then(function () { return true; }).catch(function () { return fallbackCopy(text); });
    }
    return Promise.resolve(fallbackCopy(text));
  }

  function fallbackCopy(text) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
    document.body.removeChild(ta);
    return ok;
  }

  $$("[data-copy]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var block = btn.closest(".code-block");
      var code = block ? $("code", block) : null;
      if (!code) return;

      copyText(code.textContent).then(function (ok) {
        var original = btn.textContent;
        btn.textContent = ok ? "¡Copiado!" : "Error";
        btn.classList.toggle("is-copied", ok);
        window.setTimeout(function () {
          btn.textContent = original;
          btn.classList.remove("is-copied");
        }, 1600);
      });
    });
  });

  /* ---------------------------------------------------------
     Lista de verificación (localStorage)
     --------------------------------------------------------- */
  var STORAGE_KEY = "php-checklist";
  var checklistInputs = $$("[data-check]");
  var checklistFill = $("#checklistFill");
  var checklistPercent = $("#checklistPercent");
  var checklistBar = $("#checklistBar");
  var checklistReset = $("#checklistReset");

  function loadChecklist() {
    var saved = {};
    try { saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}"); } catch (e) { saved = {}; }
    checklistInputs.forEach(function (input) {
      input.checked = !!saved[input.getAttribute("data-check")];
    });
  }

  function saveChecklist() {
    var data = {};
    checklistInputs.forEach(function (input) {
      data[input.getAttribute("data-check")] = input.checked;
    });
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch (e) {}
  }

  function updateChecklist() {
    var total = checklistInputs.length;
    var done = checklistInputs.filter(function (i) { return i.checked; }).length;
    var pct = total ? Math.round((done / total) * 100) : 0;

    if (checklistFill) checklistFill.style.width = pct + "%";
    if (checklistPercent) checklistPercent.textContent = pct + "%";
    if (checklistBar) checklistBar.setAttribute("aria-valuenow", String(pct));
  }

  if (checklistInputs.length) {
    loadChecklist();
    updateChecklist();

    checklistInputs.forEach(function (input) {
      input.addEventListener("change", function () {
        saveChecklist();
        updateChecklist();
      });
    });

    if (checklistReset) {
      checklistReset.addEventListener("click", function () {
        checklistInputs.forEach(function (input) { input.checked = false; });
        saveChecklist();
        updateChecklist();
      });
    }
  }

  /* ---------------------------------------------------------
     Acordeón
     --------------------------------------------------------- */
  var accItems = $$(".acc");

  function closeAcc(item) {
    var trigger = $(".acc__trigger", item);
    var panel = $(".acc__panel", item);
    item.classList.remove("is-open");
    if (trigger) trigger.setAttribute("aria-expanded", "false");
    if (panel) panel.style.maxHeight = "0px";
  }

  function openAcc(item) {
    var trigger = $(".acc__trigger", item);
    var panel = $(".acc__panel", item);
    item.classList.add("is-open");
    if (trigger) trigger.setAttribute("aria-expanded", "true");
    if (panel) panel.style.maxHeight = panel.scrollHeight + "px";
  }

  accItems.forEach(function (item) {
    var trigger = $(".acc__trigger", item);
    if (!trigger) return;
    trigger.addEventListener("click", function () {
      var isOpen = item.classList.contains("is-open");
      accItems.forEach(closeAcc);
      if (!isOpen) openAcc(item);
    });
  });

  window.addEventListener("resize", function () {
    accItems.forEach(function (item) {
      if (item.classList.contains("is-open")) {
        var panel = $(".acc__panel", item);
        if (panel) panel.style.maxHeight = panel.scrollHeight + "px";
      }
    });
  });

  /* ---------------------------------------------------------
     Ampliar capturas del PDF (lightbox)
     --------------------------------------------------------- */
  var lightbox = $("#lightbox");
  var lightboxImg = $("#lightboxImg");
  var lightboxClose = $("#lightboxClose");
  var lightboxTrigger = null;

  function closeLightbox() {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    if (lightboxImg) {
      lightboxImg.removeAttribute("src");
      lightboxImg.alt = "";
    }
    document.body.style.overflow = "";
    if (lightboxTrigger && typeof lightboxTrigger.focus === "function") {
      lightboxTrigger.focus();
    }
  }

  if (lightbox && lightboxImg) {
    document.addEventListener("click", function (e) {
      var target = e.target;
      if (target && target.closest) {
        var shot = target.closest(".step__shot img");
        if (shot) {
          lightboxTrigger = shot;
          lightboxImg.src = shot.currentSrc || shot.src;
          lightboxImg.alt = shot.alt || "";
          lightbox.hidden = false;
          document.body.style.overflow = "hidden";
          if (lightboxClose) lightboxClose.focus();
          return;
        }
      }
      if (target === lightbox) closeLightbox();
    });

    if (lightboxClose) lightboxClose.addEventListener("click", closeLightbox);
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeLightbox();
    });
  }

  /* ---------------------------------------------------------
     Año del footer
     --------------------------------------------------------- */
  var yearEl = $("#year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();
})();
