/* Level Up Arena — Coming Soon page behaviour.
   Settings come from /js/config.js (window.SITE_CONFIG). */
(function () {
  "use strict";

  var CONFIG = window.SITE_CONFIG || {};
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.documentElement.classList.add("js");

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  /* ---------- Header background on scroll ---------- */
  var header = $(".site-header");
  function onScroll() { header.classList.toggle("is-scrolled", window.scrollY > 20); }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Year in footer ---------- */
  $all("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });

  /* ---------- Scroll reveal ---------- */
  var reveals = $all(".reveal");
  // stagger siblings
  reveals.forEach(function (el) {
    var siblings = Array.prototype.filter.call(el.parentElement.children, function (c) { return c.classList.contains("reveal"); });
    var i = siblings.indexOf(el);
    if (i > 0) el.style.setProperty("--delay", (i * 0.1).toFixed(2) + "s");
  });
  if ("IntersectionObserver" in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("is-visible"); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("is-visible"); });
  }

  /* ---------- Card cursor spotlight ---------- */
  $all(".card").forEach(function (card) {
    card.addEventListener("pointermove", function (e) {
      var r = card.getBoundingClientRect();
      card.style.setProperty("--mx", (e.clientX - r.left) + "px");
      card.style.setProperty("--my", (e.clientY - r.top) + "px");
    });
  });

  /* ---------- Social links ---------- */
  var socialUrls = {
    whatsapp: CONFIG.whatsappNumber
      ? "https://wa.me/" + String(CONFIG.whatsappNumber).replace(/\D/g, "") +
        (CONFIG.whatsappMessage ? "?text=" + encodeURIComponent(CONFIG.whatsappMessage) : "")
      : "",
    facebook: CONFIG.facebookUrl || "",
    instagram: CONFIG.instagramUrl || ""
  };
  $all("[data-social]").forEach(function (a) {
    var url = socialUrls[a.getAttribute("data-social")];
    if (url) {
      a.href = url;
    } else {
      a.classList.add("is-pending");
      a.removeAttribute("target");
      a.title = "Coming soon";
      a.addEventListener("click", function (e) { e.preventDefault(); });
    }
  });
  // "Follow our journey" goes to Instagram (or Facebook) when set, otherwise scrolls to the signup section
  var followCta = $("[data-follow-cta]");
  var followUrl = socialUrls.instagram || socialUrls.facebook;
  if (followCta && followUrl) {
    followCta.href = followUrl;
    followCta.target = "_blank";
    followCta.rel = "noopener";
  }

  /* ---------- Map embed ---------- */
  var map = $("[data-map]");
  if (map && CONFIG.mapEmbedUrl) {
    var iframe = document.createElement("iframe");
    iframe.src = CONFIG.mapEmbedUrl;
    iframe.loading = "lazy";
    iframe.title = "Map showing our location in Dhangadhi";
    iframe.referrerPolicy = "no-referrer-when-downgrade";
    iframe.allowFullscreen = true;
    map.innerHTML = "";
    map.appendChild(iframe);
  }

  /* ---------- Countdown ---------- */
  (function countdown() {
    var timer = $("[data-timer]");
    var soon = $("[data-launching-soon]");
    var dateLine = $("[data-timer-date]");
    if (!CONFIG.launchDate) return; // keep "LAUNCHING SOON"

    var target = new Date(CONFIG.launchDate).getTime();
    if (isNaN(target)) { console.warn("SITE_CONFIG.launchDate is not a valid date:", CONFIG.launchDate); return; }

    soon.hidden = true;
    timer.hidden = false;
    dateLine.hidden = false;
    try {
      dateLine.textContent = "Opening " + new Date(target).toLocaleDateString("en-GB", {
        weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kathmandu"
      });
    } catch (e) { dateLine.textContent = ""; }

    var els = { d: $("[data-days]"), h: $("[data-hours]"), m: $("[data-minutes]"), s: $("[data-seconds]") };
    function pad(n) { return n < 10 ? "0" + n : String(n); }
    function set(el, v) {
      if (el.textContent !== v) {
        el.textContent = v;
        if (!reduceMotion) { el.classList.remove("tick"); void el.offsetWidth; el.classList.add("tick"); }
      }
    }
    var intervalId;
    function update() {
      var diff = Math.max(0, target - Date.now());
      var s = Math.floor(diff / 1000);
      set(els.d, pad(Math.floor(s / 86400)));
      set(els.h, pad(Math.floor((s % 86400) / 3600)));
      set(els.m, pad(Math.floor((s % 3600) / 60)));
      set(els.s, pad(s % 60));
      if (diff === 0) {
        clearInterval(intervalId);
        dateLine.textContent = "Opening day is here!";
      }
    }
    update();
    intervalId = setInterval(update, 1000);
  })();

  /* ---------- Notify form ---------- */
  (function form() {
    var formEl = $("#notify-form");
    if (!formEl) return;
    var status = $(".form-status", formEl);
    var nameInput = $("#f-name");
    var contactInput = $("#f-contact");
    var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    function isPhone(v) {
      var digits = v.replace(/[\s\-().]/g, "");
      return /^\+?\d{7,15}$/.test(digits);
    }
    function setStatus(msg, type) {
      status.textContent = msg;
      status.className = "form-status" + (type ? " is-" + type : "");
    }
    function invalid(input, msg) {
      input.setAttribute("aria-invalid", "true");
      input.focus();
      setStatus(msg, "error");
    }
    [nameInput, contactInput].forEach(function (i) {
      i.addEventListener("input", function () { i.removeAttribute("aria-invalid"); });
    });

    formEl.addEventListener("submit", function (e) {
      e.preventDefault();
      var name = nameInput.value.trim();
      var contact = contactInput.value.trim();

      if (name.length < 2) return invalid(nameInput, "Please enter your name.");
      if (!EMAIL_RE.test(contact) && !isPhone(contact)) {
        return invalid(contactInput, "Please enter a valid email address or phone number.");
      }

      formEl.classList.add("is-loading");
      setStatus("", "");

      fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name,
          contact: contact,
          website: $("#f-website").value, // spam trap
          source: "coming-soon"
        })
      })
        .then(function (res) {
          return res.json().catch(function () { return {}; }).then(function (data) { return { ok: res.ok, data: data }; });
        })
        .then(function (r) {
          if (r.ok && r.data.ok) {
            formEl.classList.add("is-done");
            setStatus(
              r.data.already
                ? "You're already on the list, " + name.split(" ")[0] + ". We'll be in touch!"
                : "You're on the list, " + name.split(" ")[0] + "! We'll let you know as soon as we open.",
              "success"
            );
          } else {
            setStatus(r.data.error || "Something went wrong. Please try again, or message us on WhatsApp.", "error");
          }
        })
        .catch(function () {
          setStatus("Couldn't connect. Check your internet and try again.", "error");
        })
        .then(function () { formEl.classList.remove("is-loading"); });
    });
  })();

  /* ---------- Hero animated background (neon grid + particles) ---------- */
  (function heroCanvas() {
    var canvas = $(".hero-canvas");
    if (!canvas || !canvas.getContext) return;
    var ctx = canvas.getContext("2d");
    var W = 0, H = 0, DPR = Math.min(window.devicePixelRatio || 1, 2);
    var particles = [];
    var offset = 0;
    var running = true;
    var rafId = null;
    var COLORS = ["168,85,247", "59,130,246", "34,211,238", "255,46,85"];

    function resize() {
      var r = canvas.getBoundingClientRect();
      W = r.width; H = r.height;
      canvas.width = Math.round(W * DPR);
      canvas.height = Math.round(H * DPR);
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      var count = Math.round(Math.min(70, W / 18));
      particles = [];
      for (var i = 0; i < count; i++) particles.push(makeParticle(true));
    }
    function makeParticle(anyY) {
      return {
        x: Math.random() * W,
        y: anyY ? Math.random() * H : H + 10,
        r: Math.random() * 1.8 + 0.4,
        vy: Math.random() * 0.35 + 0.12,
        vx: (Math.random() - 0.5) * 0.15,
        a: Math.random() * 0.6 + 0.2,
        c: COLORS[Math.random() < 0.12 ? 3 : Math.floor(Math.random() * 3)]
      };
    }

    function drawGrid() {
      var horizon = H * 0.62;
      var cx = W / 2;
      var floorH = H - horizon;

      // horizon glow
      var g = ctx.createLinearGradient(0, horizon - 120, 0, horizon + 40);
      g.addColorStop(0, "rgba(124,58,237,0)");
      g.addColorStop(0.75, "rgba(124,58,237,0.22)");
      g.addColorStop(1, "rgba(59,130,246,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, horizon - 120, W, 160);

      ctx.save();
      ctx.beginPath();
      ctx.rect(0, horizon, W, floorH);
      ctx.clip();

      // vertical lines converging to vanishing point
      var lines = 28;
      for (var i = -lines; i <= lines; i++) {
        var xBottom = cx + (i / lines) * W * 1.6;
        var alpha = 0.32 - Math.abs(i) / lines * 0.22;
        ctx.strokeStyle = "rgba(168,85,247," + alpha.toFixed(3) + ")";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(cx, horizon);
        ctx.lineTo(xBottom, H);
        ctx.stroke();
      }

      // horizontal lines moving toward the viewer
      var rows = 14;
      for (var j = 0; j < rows; j++) {
        var t = ((j + offset) % rows) / rows; // 0..1
        var p = t * t * t; // perspective easing
        var y = horizon + p * floorH;
        var a = Math.min(0.55, p * 0.9 + 0.04);
        ctx.strokeStyle = "rgba(59,130,246," + a.toFixed(3) + ")";
        ctx.lineWidth = 1 + p * 1.2;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(W, y);
        ctx.stroke();
      }
      ctx.restore();

      // horizon line
      ctx.strokeStyle = "rgba(34,211,238,0.55)";
      ctx.lineWidth = 1.5;
      ctx.shadowColor = "rgba(34,211,238,0.9)";
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.moveTo(0, horizon);
      ctx.lineTo(W, horizon);
      ctx.stroke();
      ctx.shadowBlur = 0;

      // fade floor edges into the page
      var fade = ctx.createLinearGradient(0, horizon, 0, H);
      fade.addColorStop(0, "rgba(6,6,12,0)");
      fade.addColorStop(1, "rgba(6,6,12,0.85)");
      ctx.fillStyle = fade;
      ctx.fillRect(0, horizon, W, floorH);
    }

    function drawParticles() {
      for (var i = 0; i < particles.length; i++) {
        var p = particles[i];
        p.y -= p.vy; p.x += p.vx;
        if (p.y < -10) particles[i] = p = makeParticle(false);
        ctx.beginPath();
        ctx.fillStyle = "rgba(" + p.c + "," + p.a + ")";
        ctx.shadowColor = "rgba(" + p.c + ",0.9)";
        ctx.shadowBlur = 8;
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.shadowBlur = 0;
    }

    function frame() {
      ctx.clearRect(0, 0, W, H);
      drawGrid();
      drawParticles();
      offset += 0.012;
      if (running && !reduceMotion) rafId = requestAnimationFrame(frame);
    }

    function start() { if (!rafId && !reduceMotion) { running = true; rafId = requestAnimationFrame(frame); } }
    function stop() { running = false; if (rafId) cancelAnimationFrame(rafId); rafId = null; }

    resize();
    frame(); // first (or only, with reduced motion) frame
    var rt;
    window.addEventListener("resize", function () {
      clearTimeout(rt);
      rt = setTimeout(function () { resize(); if (reduceMotion) frame(); }, 150);
    });

    // pause when the hero is off screen or the tab is hidden (saves battery)
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        entries[0].isIntersecting ? start() : stop();
      }).observe(canvas);
    }
    document.addEventListener("visibilitychange", function () {
      document.hidden ? stop() : start();
    });
  })();
})();
