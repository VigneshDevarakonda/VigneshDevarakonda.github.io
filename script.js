/* Vignesh Devarakonda — portfolio interactions
   Typewriter hero, particle constellation, tabs, carousel,
   scrollspy, reveal-on-scroll, mobile nav. No dependencies. */
(function () {
  "use strict";

  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Footer year ---------- */
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ---------- Typewriter hero ---------- */
  (function typewriter() {
    var el = document.getElementById("typewriter");
    if (!el || reducedMotion) return; // static fallback text stays visible

    // "hi, vignesh here." with "vignesh" in mint
    var segments = [
      { text: "hi, ", mint: false },
      { text: "vignesh", mint: true },
      { text: " here.", mint: false }
    ];
    var chars = [];
    segments.forEach(function (seg) {
      seg.text.split("").forEach(function (ch) {
        chars.push({ ch: ch, mint: seg.mint });
      });
    });

    el.textContent = "";
    var mintSpan = null;
    var i = 0;

    function step() {
      if (i >= chars.length) return;
      var item = chars[i++];
      if (item.mint) {
        if (!mintSpan) {
          mintSpan = document.createElement("span");
          mintSpan.className = "mint";
          el.appendChild(mintSpan);
        }
        mintSpan.textContent += item.ch;
      } else {
        mintSpan = null;
        el.appendChild(document.createTextNode(item.ch));
      }
      window.setTimeout(step, 85 + Math.random() * 70);
    }
    window.setTimeout(step, 350);
  })();

  /* ---------- Particle constellation (hero, left side) ---------- */
  (function particles() {
    var canvas = document.getElementById("particles");
    if (!canvas || reducedMotion) return;
    var ctx = canvas.getContext("2d");
    if (!ctx) return;

    var width = 0;
    var height = 0;
    var points = [];
    var rafId = null;
    var running = false;

    function resize() {
      var rect = canvas.parentElement.getBoundingClientRect();
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seed();
    }

    function seed() {
      var count = Math.max(28, Math.min(80, Math.floor((width * height) / 22000)));
      points = [];
      for (var i = 0; i < count; i++) {
        points.push({
          x: Math.random() * width * 0.62,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.32,
          vy: (Math.random() - 0.5) * 0.32,
          r: 1 + Math.random() * 1.7
        });
      }
    }

    function frame() {
      ctx.clearRect(0, 0, width, height);
      var linkDist = 128;

      for (var i = 0; i < points.length; i++) {
        var p = points[i];
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > width * 0.66) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;
        p.x = Math.max(0, Math.min(width * 0.66, p.x));
        p.y = Math.max(0, Math.min(height, p.y));
      }

      for (var a = 0; a < points.length; a++) {
        for (var b = a + 1; b < points.length; b++) {
          var dx = points[a].x - points[b].x;
          var dy = points[a].y - points[b].y;
          var dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < linkDist) {
            ctx.strokeStyle = "rgba(100, 255, 218," + (0.22 * (1 - dist / linkDist)).toFixed(3) + ")";
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(points[a].x, points[a].y);
            ctx.lineTo(points[b].x, points[b].y);
            ctx.stroke();
          }
        }
      }

      ctx.fillStyle = "rgba(100, 255, 218, 0.75)";
      points.forEach(function (p) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      });

      if (running) rafId = window.requestAnimationFrame(frame);
    }

    function start() {
      if (running) return;
      running = true;
      rafId = window.requestAnimationFrame(frame);
    }
    function stop() {
      running = false;
      if (rafId) window.cancelAnimationFrame(rafId);
    }

    resize();
    start();

    var resizeTimer = null;
    window.addEventListener("resize", function () {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(resize, 160);
    });

    // Only animate while the hero is on screen
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) start();
          else stop();
        });
      }).observe(canvas.parentElement);
    }
  })();

  /* ---------- Mobile nav ---------- */
  (function mobileNav() {
    var toggle = document.getElementById("navToggle");
    var links = document.getElementById("navLinks");
    if (!toggle || !links) return;

    function setOpen(open) {
      links.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    }

    toggle.addEventListener("click", function () {
      setOpen(!links.classList.contains("is-open"));
    });
    links.addEventListener("click", function (event) {
      if (event.target.closest("a")) setOpen(false);
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") setOpen(false);
    });
  })();

  /* ---------- Experience tabs ---------- */
  (function tabs() {
    var root = document.querySelector("[data-tabs]");
    if (!root) return;
    var tabButtons = Array.prototype.slice.call(root.querySelectorAll(".tab"));

    function activate(tab, focus) {
      tabButtons.forEach(function (btn) {
        var selected = btn === tab;
        btn.classList.toggle("is-active", selected);
        btn.setAttribute("aria-selected", String(selected));
        btn.tabIndex = selected ? 0 : -1;
        var panel = document.getElementById(btn.getAttribute("data-tab"));
        if (panel) {
          panel.hidden = !selected;
          panel.classList.toggle("is-active", selected);
        }
      });
      if (focus) tab.focus();
    }

    tabButtons.forEach(function (tab, index) {
      tab.addEventListener("click", function () { activate(tab, false); });
      tab.addEventListener("keydown", function (event) {
        var next = null;
        if (event.key === "ArrowDown" || event.key === "ArrowRight") {
          next = tabButtons[(index + 1) % tabButtons.length];
        } else if (event.key === "ArrowUp" || event.key === "ArrowLeft") {
          next = tabButtons[(index - 1 + tabButtons.length) % tabButtons.length];
        } else if (event.key === "Home") {
          next = tabButtons[0];
        } else if (event.key === "End") {
          next = tabButtons[tabButtons.length - 1];
        }
        if (next) {
          event.preventDefault();
          activate(next, true);
        }
      });
    });
  })();

  /* ---------- Featured carousel ---------- */
  (function carousel() {
    var root = document.getElementById("carousel");
    var track = document.getElementById("carouselTrack");
    var dashesWrap = document.getElementById("carouselDashes");
    var prev = document.getElementById("carouselPrev");
    var next = document.getElementById("carouselNext");
    if (!root || !track) return;

    var slides = Array.prototype.slice.call(track.children);
    var index = 0;
    var timer = null;
    var AUTO_MS = 6000;

    var dashes = slides.map(function (slide, i) {
      var dash = document.createElement("button");
      dash.type = "button";
      dash.className = "dash" + (i === 0 ? " is-active" : "");
      dash.setAttribute("aria-label", "Go to featured project " + (i + 1));
      dash.addEventListener("click", function () {
        goTo(i);
        restart();
      });
      if (dashesWrap) dashesWrap.appendChild(dash);
      return dash;
    });

    function goTo(i) {
      index = (i + slides.length) % slides.length;
      track.style.transform = "translateX(-" + index * 100 + "%)";
      dashes.forEach(function (dash, d) {
        dash.classList.toggle("is-active", d === index);
      });
      slides.forEach(function (slide, s) {
        slide.setAttribute("aria-hidden", String(s !== index));
        var link = slide.querySelector("a");
        if (link) link.tabIndex = s === index ? 0 : -1;
      });
    }

    function stop() {
      if (timer) window.clearInterval(timer);
      timer = null;
    }
    function start() {
      if (reducedMotion || timer) return;
      timer = window.setInterval(function () { goTo(index + 1); }, AUTO_MS);
    }
    function restart() {
      stop();
      start();
    }

    if (prev) prev.addEventListener("click", function () { goTo(index - 1); restart(); });
    if (next) next.addEventListener("click", function () { goTo(index + 1); restart(); });

    root.addEventListener("mouseenter", stop);
    root.addEventListener("mouseleave", start);
    root.addEventListener("focusin", stop);
    root.addEventListener("focusout", start);
    root.addEventListener("keydown", function (event) {
      if (event.key === "ArrowLeft") { goTo(index - 1); restart(); }
      if (event.key === "ArrowRight") { goTo(index + 1); restart(); }
    });

    // Touch swipe
    var touchX = null;
    root.addEventListener("touchstart", function (event) {
      touchX = event.changedTouches[0].clientX;
      stop();
    }, { passive: true });
    root.addEventListener("touchend", function (event) {
      if (touchX === null) return;
      var dx = event.changedTouches[0].clientX - touchX;
      if (Math.abs(dx) > 48) goTo(index + (dx < 0 ? 1 : -1));
      touchX = null;
      start();
    }, { passive: true });

    goTo(0);
    start();
  })();

  /* ---------- Reveal on scroll ---------- */
  (function reveal() {
    var items = document.querySelectorAll(".reveal");
    if (reducedMotion || !("IntersectionObserver" in window)) {
      items.forEach(function (item) { item.classList.add("is-visible"); });
      return;
    }
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    items.forEach(function (item) { observer.observe(item); });
  })();

  /* ---------- Scrollspy ---------- */
  (function scrollspy() {
    var links = {};
    document.querySelectorAll("[data-spy]").forEach(function (link) {
      links[link.getAttribute("data-spy")] = link;
    });
    var sections = Object.keys(links)
      .map(function (id) { return document.getElementById(id); })
      .filter(Boolean);
    if (!sections.length || !("IntersectionObserver" in window)) return;

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          Object.keys(links).forEach(function (id) {
            links[id].classList.toggle("is-active", id === entry.target.id);
          });
        }
      });
    }, { rootMargin: "-38% 0px -55% 0px" });
    sections.forEach(function (section) { observer.observe(section); });
  })();

  /* ---------- Code-rain portrait ---------- */
  (function codePortrait() {
    var wrap = document.querySelector("[data-code-portrait]");
    if (!wrap) return;

    // Rotating terminal-style caption lines.
    var lineEl = wrap.querySelector("[data-code-line]");
    var lines = [
      "model.train(vignesh)",
      "agent.delegate(task)",
      "rag.search(query, citations=True)",
      "gateway.route(model='smart')",
      "vision.detect(frame)  # 94% mAP",
      "git push origin main"
    ];
    if (lineEl && !reducedMotion) {
      var li = 0;
      setInterval(function () {
        li = (li + 1) % lines.length;
        lineEl.textContent = lines[li];
      }, 2600);
    }

    var canvas = wrap.querySelector(".code-rain");
    if (!canvas || reducedMotion) return;
    var ctx = canvas.getContext("2d");
    var glyphs = "01{}<>/;=+*#AI MLPY".replace(" ", "");
    var columns = [];
    var raf = null;
    var visible = false;

    function resize() {
      var rect = wrap.getBoundingClientRect();
      canvas.width = Math.max(1, Math.round(rect.width));
      canvas.height = Math.max(1, Math.round(rect.height));
      var count = Math.floor(canvas.width / 16);
      columns = [];
      for (var i = 0; i < count; i++) {
        columns.push({ x: i * 16 + 4, y: Math.random() * canvas.height, speed: 0.6 + Math.random() * 1.6 });
      }
    }

    function frame() {
      if (!visible) { raf = null; return; }
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.font = "13px ui-monospace, Menlo, monospace";
      columns.forEach(function (col) {
        for (var t = 0; t < 7; t++) {
          var y = col.y - t * 16;
          if (y < -16 || y > canvas.height + 16) continue;
          ctx.fillStyle = "rgba(100, 255, 218, " + (0.85 - t * 0.12).toFixed(2) + ")";
          ctx.fillText(glyphs[Math.floor(Math.random() * glyphs.length)], col.x, y);
        }
        col.y += col.speed;
        if (col.y - 7 * 16 > canvas.height) {
          col.y = -Math.random() * 80;
          col.speed = 0.6 + Math.random() * 1.6;
        }
      });
      raf = requestAnimationFrame(frame);
    }

    resize();
    window.addEventListener("resize", resize);
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        visible = entries[0].isIntersecting;
        if (visible && !raf) raf = requestAnimationFrame(frame);
      }, { threshold: 0.15 }).observe(wrap);
    } else {
      visible = true;
      raf = requestAnimationFrame(frame);
    }
  })();
})();
