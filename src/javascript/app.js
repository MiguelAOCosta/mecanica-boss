// Mecânica Boss — menu móvel e galeria
(function () {
  "use strict";

  var prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Menu móvel ---------- */
  var toggle = document.querySelector(".menu-toggle");
  var nav = document.querySelector(".main-nav");

  function closeMenu() {
    if (!toggle || !nav) return;
    nav.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Abrir menu");
  }

  function openMenu() {
    if (!toggle || !nav) return;
    nav.classList.add("is-open");
    toggle.setAttribute("aria-expanded", "true");
    toggle.setAttribute("aria-label", "Fechar menu");
  }

  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      if (nav.classList.contains("is-open")) {
        closeMenu();
      } else {
        openMenu();
      }
    });

    // Clicar num link fecha sempre o menu (não alterna).
    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", closeMenu);
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") closeMenu();
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 900) closeMenu();
    });
  }

  /* ---------- Formulário de agendamento ---------- */
  var form = document.querySelector(".book-form");
  if (form) {
    var success = form.querySelector("[data-form-success]");
    var params = new URLSearchParams(window.location.search);
    if (success && params.get("enviado") === "1") {
      success.hidden = false;
      // Remove o parâmetro do URL para a mensagem não reaparecer ao atualizar a página.
      params.delete("enviado");
      var query = params.toString();
      window.history.replaceState(null, "", window.location.pathname + (query ? "?" + query : "") + window.location.hash);
      window.setTimeout(function () {
        success.hidden = true;
      }, 10000);
    }
    form.addEventListener("submit", function () {
      var submit = form.querySelector("[type='submit']");
      if (submit) {
        submit.disabled = true;
        submit.textContent = "A enviar…";
      }
    });
  }

  /* ---------- Galeria ---------- */
  var slider = document.querySelector("[data-slider]");
  if (!slider) return;

  var slides = Array.prototype.slice.call(slider.querySelectorAll(".slide"));
  var thumbs = Array.prototype.slice.call(slider.querySelectorAll("[data-thumb]"));
  var prevBtn = slider.querySelector("[data-prev]");
  var nextBtn = slider.querySelector("[data-next]");
  if (!slides.length) return;

  var current = 0;
  var timer = null;
  var AUTOPLAY_MS = 5000;

  function show(index) {
    current = ((index % slides.length) + slides.length) % slides.length;
    slides.forEach(function (slide, i) {
      slide.classList.toggle("is-active", i === current);
      slide.setAttribute("aria-hidden", i === current ? "false" : "true");
    });
    thumbs.forEach(function (thumb, i) {
      thumb.classList.toggle("is-active", i === current);
      if (i === current) {
        thumb.setAttribute("aria-current", "true");
      } else {
        thumb.removeAttribute("aria-current");
      }
    });
  }

  function stopAutoplay() {
    if (timer !== null) {
      window.clearInterval(timer);
      timer = null;
    }
  }

  function startAutoplay() {
    stopAutoplay();
    if (prefersReducedMotion || slides.length < 2) return;
    timer = window.setInterval(function () {
      show(current + 1);
    }, AUTOPLAY_MS);
  }

  if (nextBtn) {
    nextBtn.addEventListener("click", function () {
      show(current + 1);
      startAutoplay();
    });
  }

  if (prevBtn) {
    prevBtn.addEventListener("click", function () {
      show(current - 1);
      startAutoplay();
    });
  }

  thumbs.forEach(function (thumb, i) {
    thumb.addEventListener("click", function () {
      show(i);
      startAutoplay();
    });
  });

  // Pausa o avanço automático enquanto o utilizador interage com a galeria.
  slider.addEventListener("mouseenter", stopAutoplay);
  slider.addEventListener("mouseleave", startAutoplay);
  slider.addEventListener("focusin", stopAutoplay);
  slider.addEventListener("focusout", function (event) {
    if (!slider.contains(event.relatedTarget)) startAutoplay();
  });

  document.addEventListener("visibilitychange", function () {
    if (document.hidden) {
      stopAutoplay();
    } else {
      startAutoplay();
    }
  });

  show(0);
  startAutoplay();
})();
