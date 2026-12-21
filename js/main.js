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
    if (navToggle) {
      navToggle.classList.remove("is-open");
      navToggle.setAttribute("aria-expanded", "false");
    }
  }

  if (navToggle && navMenu) {
    navToggle.addEventListener("click", function () {
      var open = navMenu.classList.toggle("is-open");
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
    }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });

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
     Autoevaluación (quiz)
     --------------------------------------------------------- */
  var quizData = [
    {
      q: "¿Dónde se ejecuta el código PHP?",
      options: ["En el navegador del usuario", "En el servidor web", "En el editor de código", "En la base de datos"],
      correct: 1,
      why: "PHP es un lenguaje del lado del servidor: el código se ejecuta en el servidor y el navegador solo recibe el resultado, normalmente HTML."
    },
    {
      q: "¿Qué componente recibe la petición y entrega el archivo .php al intérprete?",
      options: ["Apache", "MySQL", "Intelephense", "MySQL Workbench"],
      correct: 0,
      why: "Apache es el servidor web: recibe la petición del navegador y pasa el archivo .php al intérprete de PHP."
    },
    {
      q: "¿Dónde deben guardarse los archivos para poder verlos desde el navegador?",
      options: ["En C:\\xampp\\htdocs", "En el Escritorio", "En C:\\Archivos de programa", "En cualquier carpeta de OneDrive"],
      correct: 0,
      why: "La carpeta htdocs de XAMPP es la raíz del servidor: todo lo que esté ahí se puede abrir con http://localhost/…"
    },
    {
      q: "¿Cuál es la URL correcta para probar ejemplo1.php?",
      options: ["file:///C:/xampp/htdocs/ejemplo1.php", "http://localhost/ejemplo1.php", "http://localhost:3306/ejemplo1.php", "C:\\xampp\\htdocs\\ejemplo1.php"],
      correct: 1,
      why: "Con Apache iniciado se accede con http://localhost/nombreArchivo.php. Abrirlo con file:/// muestra el código, no el resultado."
    },
    {
      q: "¿Qué puerto usa MySQL en XAMPP?",
      options: ["80", "443", "3306", "8080"],
      correct: 2,
      why: "MySQL se abre en el puerto 3306. Apache usa el 80 (y el 443 para HTTPS)."
    },
    {
      q: "El navegador muestra el código PHP en lugar del resultado. ¿Qué ocurrió?",
      options: ["Abriste el archivo con file:/// en vez de http://localhost/…", "Apache está lento", "Falta instalar MySQL", "El código tiene un error de sintaxis"],
      correct: 0,
      why: "Al abrir el archivo directamente con file:///, el navegador lo muestra como texto. Siempre hay que usar http://localhost/… con Apache iniciado."
    }
  ];

  var quizBox = $("#quizBox");
  var quizQuestionsEl = $("#quizQuestions");
  var quizScoreEl = $("#quizScore");
  var quizScoreText = $("#quizScoreText");
  var quizScoreTitle = $("#quizScoreTitle");
  var quizScoreMsg = $("#quizScoreMsg");
  var quizRing = $("#quizRing");
  var quizReset = $("#quizReset");
  var quizProgressText = $("#quizProgressText");
  var quizProgressFill = $("#quizProgressFill");

  var quizAnswered = 0;
  var quizCorrect = 0;

  function renderQuiz() {
    if (!quizQuestionsEl) return;
    quizQuestionsEl.innerHTML = quizData.map(function (item, i) {
      return '<article class="quiz-q" data-index="' + i + '">' +
        '<h3 class="quiz-q__title"><span class="quiz-q__num">' + (i + 1) + '</span>' +
        '<span>' + item.q + '</span></h3>' +
        '<div class="quiz-q__options">' +
        item.options.map(function (opt, j) {
          return '<button class="quiz-option" type="button" data-option="' + j + '">' +
            '<span class="quiz-option__letter">' + "ABCD"[j] + '</span>' +
            '<span>' + opt + '</span>' +
            '</button>';
        }).join("") +
        '</div>' +
        '<div class="quiz-q__feedback" role="status"></div>' +
        '</article>';
    }).join("");
  }

  function updateQuizProgress() {
    if (quizProgressText) {
      quizProgressText.textContent = quizAnswered + " de " + quizData.length + " respondidas";
    }
    if (quizProgressFill) {
      quizProgressFill.style.width = (quizAnswered / quizData.length) * 100 + "%";
    }
  }

  function showQuizScore() {
    if (!quizScoreEl) return;
    var total = quizData.length;
    var pct = Math.round((quizCorrect / total) * 100);
    var circumference = 2 * Math.PI * 52;

    quizScoreEl.hidden = false;
    if (quizScoreText) quizScoreText.textContent = quizCorrect + "/" + total;
    if (quizRing) {
      quizRing.style.strokeDasharray = circumference;
      quizRing.style.strokeDashoffset = circumference * (1 - quizCorrect / total);
    }

    if (quizScoreTitle) {
      quizScoreTitle.textContent = pct === 100 ? "¡Perfecto!" : pct >= 66 ? "¡Muy bien!" : "Sigue repasando";
    }
    if (quizScoreMsg) {
      quizScoreMsg.textContent = pct === 100
        ? "Dominás los conceptos y la configuración del entorno. ¡Listo para programar!"
        : pct >= 66
          ? "Tenés una buena base. Repasá las respuestas marcadas y volvé a intentarlo."
          : "Te recomendamos repasar las secciones de funcionamiento e instalación antes de continuar.";
    }

    if (!reduceMotion) {
      window.setTimeout(function () {
        quizScoreEl.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 150);
    }
  }

  function resetQuiz() {
    quizAnswered = 0;
    quizCorrect = 0;
    if (quizScoreEl) quizScoreEl.hidden = true;
    renderQuiz();
    updateQuizProgress();
  }

  if (quizQuestionsEl) {
    renderQuiz();
    updateQuizProgress();

    quizQuestionsEl.addEventListener("click", function (e) {
      var btn = e.target.closest(".quiz-option");
      if (!btn) return;

      var card = btn.closest(".quiz-q");
      if (!card || card.classList.contains("is-answered")) return;
      card.classList.add("is-answered");

      var index = parseInt(card.getAttribute("data-index"), 10);
      var chosen = parseInt(btn.getAttribute("data-option"), 10);
      var correct = quizData[index].correct;
      var isRight = chosen === correct;

      $$(".quiz-option", card).forEach(function (option, j) {
        option.disabled = true;
        if (j === correct) option.classList.add("is-correct");
      });
      if (!isRight) btn.classList.add("is-wrong");

      var feedback = $(".quiz-q__feedback", card);
      if (feedback) {
        feedback.textContent = (isRight ? "✅ ¡Correcto! " : "❌ No exactamente. ") + quizData[index].why;
        feedback.classList.add("is-visible", isRight ? "ok" : "bad");
      }

      quizAnswered += 1;
      if (isRight) quizCorrect += 1;
      updateQuizProgress();

      if (quizAnswered === quizData.length) {
        window.setTimeout(showQuizScore, 350);
      }
    });

    if (quizReset) quizReset.addEventListener("click", resetQuiz);
  }

  /* ---------------------------------------------------------
     Año del footer
     --------------------------------------------------------- */
  var yearEl = $("#year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();
})();
