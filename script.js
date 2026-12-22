/* Vignesh Devarakonda — portfolio interactions
   Typewriter hero, dotted portrait, crosshair cursor, game mode, tabs, carousel,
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

  /* ---------- Dotted portrait (hero) ---------- */
  (function dotPortrait() {
    var canvas = document.getElementById("dotPortrait");
    if (!canvas) return;
    var ctx = canvas.getContext("2d");
    if (!ctx) return;

    var dots = [];
    var width = 0;
    var height = 0;
    var mouse = { x: -9999, y: -9999 };
    var rafId = null;
    var running = false;
    var startTime = performance.now();
    var introDone = false;
    var introStart = 0;
    var img = new Image();

    function buildDots() {
      var rect = canvas.parentElement.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      dots = [];
      if (!img.complete || !img.naturalWidth) return;

      // ASCII-art portrait like the reference: sparse glyph grid,
      // '.' for the dark silhouette up to '#' on the brightest skin.
      var spacingX = width < 380 ? 6.5 : 7.5;
      var spacingY = width < 380 ? 9 : 10.5;
      var cols = Math.floor(width / spacingX);
      var rows = Math.floor(height / spacingY);
      var off = document.createElement("canvas");
      off.width = cols;
      off.height = rows;
      var octx = off.getContext("2d", { willReadFrequently: true });
      // Contain-fit in PIXELS first, then convert to glyph cells.
      // (Cells are taller than wide; fitting in cell units would stretch
      // the portrait vertically and distort the face.)
      var scale = Math.min(width / img.naturalWidth, height / img.naturalHeight);
      var dw = (img.naturalWidth * scale) / spacingX;
      var dh = (img.naturalHeight * scale) / spacingY;
      octx.clearRect(0, 0, cols, rows);
      octx.drawImage(img, (cols - dw) / 2, (rows - dh) / 2, dw, dh);
      var data;
      try {
        data = octx.getImageData(0, 0, cols, rows).data;
      } catch (err) {
        return; // tainted/unreadable image: leave canvas blank rather than break the page
      }

      var lum = new Float32Array(cols * rows);
      for (var i = 0; i < cols * rows; i++) {
        lum[i] = 0.2126 * data[i * 4] + 0.7152 * data[i * 4 + 1] + 0.0722 * data[i * 4 + 2];
      }

      for (var y = 0; y < rows; y++) {
        for (var x = 0; x < cols; x++) {
          var idx = y * cols + x;
          // Cut-out only: transparent (formerly white) background makes no dots.
          var alpha = data[idx * 4 + 3] / 255;
          if (alpha < 0.35) continue;
          var v = Math.max(0, Math.min(1, (lum[idx] - 25) / 150));
          var strength = Math.min(1, (0.12 + 0.88 * Math.pow(v, 1.2)) * alpha);
          var glyph = strength < 0.30 ? "." : strength < 0.45 ? "-" :
            strength < 0.60 ? "=" : strength < 0.74 ? "+" :
            strength < 0.87 ? "*" : "#";
          // Opening animation: glyphs start scattered across the hero,
          // then spring-assemble into the portrait (like the reference).
          var scatter = !introDone && !reducedMotion;
          dots.push({
            x: x * spacingX + spacingX / 2,
            y: y * spacingY + spacingY / 2,
            glyph: glyph,
            row: y,
            ox: scatter ? (Math.random() - 0.5) * width * 0.95 : 0,
            oy: scatter ? (Math.random() - 0.5) * height * 0.95 : 0,
            vx: 0,
            vy: 0,
            delay: scatter ? Math.random() * 0.55 : 0,
            a: 0.28 + 0.72 * strength,
            phase: (x * 0.32 + y * 0.21)
          });
        }
      }
      if (!introDone) { introDone = true; introStart = performance.now(); }
    }

    function draw(now) {
      ctx.clearRect(0, 0, width, height);
      ctx.font = (width < 380 ? "9px" : "11px") + " ui-monospace, Menlo, Consolas, monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      var t = (now - startTime) / 1000;
      for (var i = 0; i < dots.length; i++) {
        var d = dots[i];
        // Wavy rows, like the reference portrait ripples.
        var waveX = reducedMotion ? 0 : Math.sin(t * 1.1 + d.row * 0.55 + d.phase * 0.35) * 2.6;
        var waveY = reducedMotion ? 0 : Math.cos(t * 0.9 + d.phase * 1.3) * 1.2;
        var px = d.x + waveX + d.ox;
        var py = d.y + waveY + d.oy;
        var dx = px - mouse.x;
        var dy = py - mouse.y;
        var dist = Math.sqrt(dx * dx + dy * dy);
        var glow = 0;
        if (dist < 105) {
          var force = (1 - dist / 105) * 2.6;
          d.vx += (dx / (dist || 1)) * force;
          d.vy += (dy / (dist || 1)) * force;
          glow = 1 - dist / 105;
        }
        // Spring back home with damping (held scattered during intro delay).
        var introElapsed = (now - introStart) / 1000;
        var assembling = introElapsed >= d.delay;
        if (assembling) {
          d.vx += (-d.ox * 0.04);
          d.vy += (-d.oy * 0.04);
        }
        d.vx *= 0.86;
        d.vy *= 0.86;
        d.ox += d.vx;
        d.oy += d.vy;
        var fade = assembling ? Math.min(1, (introElapsed - d.delay) / 0.5 + 0.25) : 0.25;
        ctx.fillStyle = "rgba(100, 255, 218," + Math.min(1, (d.a + glow * 0.5) * fade).toFixed(3) + ")";
        ctx.fillText(d.glyph, px, py);
      }
      if (running && !reducedMotion) rafId = window.requestAnimationFrame(draw);
    }

    function start() {
      if (running) return;
      running = true;
      rafId = window.requestAnimationFrame(draw);
    }
    function stop() {
      running = false;
      if (rafId) window.cancelAnimationFrame(rafId);
    }

    canvas.parentElement.addEventListener("pointermove", function (event) {
      var rect = canvas.getBoundingClientRect();
      mouse.x = event.clientX - rect.left;
      mouse.y = event.clientY - rect.top;
    });
    canvas.parentElement.addEventListener("pointerleave", function () {
      mouse.x = -9999;
      mouse.y = -9999;
    });

    // Hero cut-out source (data-URI swap at deploy feeds this canvas too).
    var aboutImg = document.getElementById("heroSource") || document.querySelector("[data-code-portrait] .portrait");
    img.onload = function () {
      buildDots();
      if (reducedMotion) draw(performance.now());
      else start();
    };
    img.onerror = function () { /* graceful: hero text still stands on its own */ };
    img.src = aboutImg ? (aboutImg.currentSrc || aboutImg.src) : "assets/vignesh.jpg";

    var resizeTimer = null;
    window.addEventListener("resize", function () {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(function () {
        buildDots();
        if (reducedMotion) draw(performance.now());
      }, 160);
    });

    if ("IntersectionObserver" in window && !reducedMotion) {
      new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) start();
          else stop();
        });
      }).observe(canvas.parentElement);
    }
  })();

  /* ---------- Crosshair cursor ---------- */
  (function crosshairCursor() {
    var cross = document.getElementById("cursorCross");
    if (!cross || reducedMotion) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    document.body.classList.add("has-crosshair");
    var tx = -100, ty = -100, x = -100, y = -100, raf = null;
    function loop() {
      x += (tx - x) * 0.32;
      y += (ty - y) * 0.32;
      var rot = cross.classList.contains("is-hover") ? 45 : 0;
      cross.style.transform = "translate(" + x + "px," + y + "px) rotate(" + rot + "deg)";
      if (Math.abs(tx - x) > 0.1 || Math.abs(ty - y) > 0.1) {
        raf = window.requestAnimationFrame(loop);
      } else {
        raf = null;
      }
    }
    document.addEventListener("pointermove", function (event) {
      tx = event.clientX;
      ty = event.clientY;
      cross.classList.add("is-visible");
      var interactive = event.target.closest && event.target.closest("a, button, .card, .tab, .dash");
      cross.classList.toggle("is-hover", !!interactive);
      if (!raf) raf = window.requestAnimationFrame(loop);
    }, { passive: true });
    document.addEventListener("pointerleave", function () {
      cross.classList.remove("is-visible");
    });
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

  /* ---------- Game mode platformer ---------- */
  (function gameMode() {
    var toggle = document.getElementById("gameToggle");
    var toggleLabel = document.getElementById("gameToggleLabel");
    var counter = document.getElementById("gameCounter");
    var countEl = document.getElementById("gameCount");
    var modal = document.getElementById("gameModal");
    var retryBtn = document.getElementById("gameRetry");
    var toast = document.getElementById("gameToast");
    var touch = document.getElementById("gameTouch");
    var infoBtn = document.getElementById("gameInfoBtn");
    var infoPop = document.getElementById("gameInfoPop");
    if (!toggle) return;

    if (infoBtn && infoPop) {
      infoBtn.addEventListener("click", function (event) {
        event.stopPropagation();
        var open = infoPop.hidden;
        infoPop.hidden = !open;
        infoBtn.setAttribute("aria-expanded", String(open));
      });
      document.addEventListener("click", function (event) {
        if (!infoPop.hidden && !infoPop.contains(event.target)) {
          infoPop.hidden = true;
          infoBtn.setAttribute("aria-expanded", "false");
        }
      });
    }

    var active = false;
    var paused = false;
    var canvas = null;
    var ctx = null;
    var raf = null;
    var platforms = [];
    var stars = [];
    var collected = 0;
    var keys = { left: false, right: false, jump: false };
    var jumpQueued = false;
    var lastTime = 0;
    var toastTimer = null;
    var player = null;

    function docSize() {
      return {
        w: Math.max(document.documentElement.clientWidth, document.body.clientWidth),
        h: Math.max(document.documentElement.scrollHeight, document.body.scrollHeight)
      };
    }

    function buildWorld() {
      var size = docSize();
      platforms = [];
      // Platforms from real page elements.
      var selectors = ".section-heading, .carousel, .card, .zig-visual, .skills-strip, .hero-inner, .portrait-wrap";
      document.querySelectorAll(selectors).forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.width < 90 || r.height < 8) return;
        platforms.push({
          x: r.left + window.scrollX,
          y: r.top + window.scrollY,
          w: Math.min(r.width, size.w),
          el: true
        });
      });
      // Connector platforms so every stretch is jumpable (jump height ~165px).
      var seed = 7;
      function rand() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
      for (var y = 330; y < size.h - 160; y += 158) {
        var near = platforms.some(function (p) { return Math.abs(p.y - y) < 62; });
        if (near) continue;
        var w = 150 + rand() * 130;
        var x = 40 + rand() * Math.max(60, size.w - w - 80);
        platforms.push({ x: x, y: y, w: w, el: false });
      }
      // Spawn platform under the hero.
      platforms.push({ x: 48, y: 300, w: 240, el: false, spawn: true });
      platforms.sort(function (a, b) { return a.y - b.y; });

      // Five stars spread through the page, sitting above platforms.
      var fractions = [0.1, 0.3, 0.5, 0.7, 0.9];
      var previous = stars.map(function (s) { return s.taken; });
      stars = fractions.map(function (f, i) {
        var targetY = size.h * f;
        var best = null;
        platforms.forEach(function (p) {
          if (!best || Math.abs(p.y - targetY) < Math.abs(best.y - targetY)) best = p;
        });
        return {
          x: best.x + best.w / 2,
          y: best.y - 34,
          taken: !!previous[i],
          phase: i * 1.3
        };
      });
      collected = stars.filter(function (s) { return s.taken; }).length;
      updateCounter();
    }

    function spawn() {
      player = {
        x: 130, y: 300 - 38, w: 28, h: 38,
        vx: 0, vy: 0, dir: 1, grounded: false, walk: 0
      };
      window.scrollTo({ top: 0, behavior: "auto" });
    }

    function updateCounter() {
      if (countEl) countEl.textContent = collected + " / 5";
    }

    function showToast(text) {
      if (!toast) return;
      toast.textContent = text;
      toast.hidden = false;
      window.clearTimeout(toastTimer);
      toastTimer = window.setTimeout(function () { toast.hidden = true; }, 4200);
    }

    function drawStar(x, y, r, rot) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.strokeStyle = "#bb9af7";
      ctx.lineWidth = 4;
      ctx.lineCap = "round";
      ctx.shadowColor = "rgba(187,154,247,0.9)";
      ctx.shadowBlur = 12;
      for (var i = 0; i < 3; i++) {
        var a = (Math.PI / 3) * i;
        ctx.beginPath();
        ctx.moveTo(-Math.cos(a) * r, -Math.sin(a) * r);
        ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        ctx.stroke();
      }
      ctx.restore();
    }

    function drawPlayer(now) {
      var p = player;
      var moving = Math.abs(p.vx) > 0.4 && p.grounded;
      var step = moving ? Math.sin(now / 90) : 0;
      ctx.save();
      ctx.translate(Math.round(p.x), Math.round(p.y));
      ctx.shadowColor = "rgba(100,255,218,0.55)";
      ctx.shadowBlur = 10;
      // legs
      ctx.fillStyle = "#64ffda";
      ctx.fillRect(4 + step * 4, 30, 7, 8);
      ctx.fillRect(17 - step * 4, 30, 7, 8);
      // body
      ctx.fillStyle = "#112240";
      ctx.strokeStyle = "#64ffda";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(3, 15, 22, 17, 5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#64ffda";
      ctx.fillRect(11, 21, 6, 6);
      // arms
      ctx.fillRect(-2, 18 - step * 3, 5, 11);
      ctx.fillRect(25, 18 + step * 3, 5, 11);
      // head / helmet
      ctx.fillStyle = "#ccd6f6";
      ctx.beginPath();
      ctx.roundRect(2, 0, 24, 16, 7);
      ctx.fill();
      ctx.fillStyle = "#0a192f";
      ctx.beginPath();
      ctx.roundRect(6, 5, 16, 7, 3);
      ctx.fill();
      ctx.fillStyle = "#64ffda";
      var eyeShift = p.dir * 2;
      ctx.fillRect(9 + eyeShift, 7, 3, 3);
      ctx.fillRect(16 + eyeShift, 7, 3, 3);
      // antenna
      ctx.strokeStyle = "#64ffda";
      ctx.beginPath();
      ctx.moveTo(14, 0);
      ctx.lineTo(14, -6);
      ctx.stroke();
      ctx.fillStyle = "#bb9af7";
      ctx.beginPath();
      ctx.arc(14, -8, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    function frame(now) {
      if (!active) return;
      raf = window.requestAnimationFrame(frame);
      if (paused || !player) return;
      var dt = Math.min(2.2, (now - (lastTime || now)) / 16.667 || 1);
      lastTime = now;
      var size = docSize();
      var p = player;

      var accel = p.grounded ? 0.75 : 0.45;
      if (keys.left) { p.vx -= accel * dt; p.dir = -1; }
      if (keys.right) { p.vx += accel * dt; p.dir = 1; }
      if (!keys.left && !keys.right) p.vx *= Math.pow(p.grounded ? 0.72 : 0.94, dt);
      p.vx = Math.max(-5.2, Math.min(5.2, p.vx));
      if (jumpQueued && p.grounded) {
        p.vy = -13.6;
        p.grounded = false;
      }
      jumpQueued = false;
      p.vy = Math.min(16, p.vy + 0.55 * dt);

      var prevBottom = p.y + p.h;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.x = Math.max(2, Math.min(size.w - p.w - 2, p.x));

      var wasGrounded = p.grounded;
      p.grounded = false;
      if (p.vy >= 0) {
        for (var i = 0; i < platforms.length; i++) {
          var plat = platforms[i];
          if (p.x + p.w > plat.x + 3 && p.x < plat.x + plat.w - 3 &&
              prevBottom <= plat.y + 9 && p.y + p.h >= plat.y) {
            p.y = plat.y - p.h;
            p.vy = 0;
            p.grounded = true;
            break;
          }
        }
      }
      if (p.grounded && !wasGrounded) p.walk = 0;

      // Collect stars.
      stars.forEach(function (star) {
        if (star.taken) return;
        var cx = p.x + p.w / 2;
        var cy = p.y + p.h / 2;
        if (Math.abs(cx - star.x) < 34 && Math.abs(cy - star.y) < 42) {
          star.taken = true;
          collected++;
          updateCounter();
          if (collected >= 5) {
            showToast("✳ All 5 stars collected — portfolio cleared. Nice hopping!");
          } else {
            showToast("✳ Star collected: " + collected + " / 5");
          }
        }
      });

      // Fell off the world?
      if (p.y > size.h - 30 || p.y > window.scrollY + window.innerHeight + 420) {
        paused = true;
        if (modal) {
          modal.hidden = false;
          if (retryBtn) retryBtn.focus();
        }
        return;
      }

      // Camera: keep the character comfortably in view.
      var screenY = p.y - window.scrollY;
      var vh = window.innerHeight;
      if (screenY < vh * 0.28 || screenY > vh * 0.72) {
        window.scrollTo({ top: Math.max(0, p.y - vh * 0.45), behavior: "auto" });
      }

      // Draw.
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      platforms.forEach(function (plat) {
        ctx.save();
        ctx.strokeStyle = plat.el ? "rgba(100,255,218,0.5)" : "rgba(100,255,218,0.9)";
        ctx.lineWidth = 3;
        ctx.lineCap = "round";
        ctx.shadowColor = "rgba(100,255,218,0.65)";
        ctx.shadowBlur = plat.el ? 4 : 9;
        ctx.beginPath();
        ctx.moveTo(plat.x, plat.y);
        ctx.lineTo(plat.x + plat.w, plat.y);
        ctx.stroke();
        ctx.restore();
      });
      stars.forEach(function (star) {
        if (star.taken) return;
        var bob = Math.sin(now / 420 + star.phase) * 5;
        drawStar(star.x, star.y + bob, 13, now / 900 + star.phase);
      });
      drawPlayer(now);
    }

    function sizeCanvas() {
      var size = docSize();
      canvas.width = size.w;
      canvas.height = size.h;
      canvas.style.width = size.w + "px";
      canvas.style.height = size.h + "px";
    }

    function start() {
      active = true;
      paused = false;
      stars = [];
      collected = 0;
      canvas = document.createElement("canvas");
      canvas.className = "game-canvas";
      canvas.setAttribute("aria-hidden", "true");
      document.body.appendChild(canvas);
      ctx = canvas.getContext("2d");
      sizeCanvas();
      buildWorld();
      spawn();
      toggle.setAttribute("aria-pressed", "true");
      if (toggleLabel) toggleLabel.textContent = "EXIT GAME";
      if (counter) counter.hidden = false;
      if (touch) touch.hidden = false;
      lastTime = 0;
      raf = window.requestAnimationFrame(frame);
      showToast("Game mode on — collect the 5 purple stars!");
    }

    function stop() {
      active = false;
      paused = false;
      if (raf) window.cancelAnimationFrame(raf);
      raf = null;
      if (canvas) canvas.remove();
      canvas = null;
      ctx = null;
      keys = { left: false, right: false, jump: false };
      toggle.setAttribute("aria-pressed", "false");
      if (toggleLabel) toggleLabel.textContent = "GAME MODE";
      if (counter) counter.hidden = true;
      if (touch) touch.hidden = true;
      if (modal) modal.hidden = true;
      if (toast) toast.hidden = true;
    }

    function retry() {
      if (!active) return;
      if (modal) modal.hidden = true;
      paused = false;
      spawn();
      lastTime = 0;
    }

    toggle.addEventListener("click", function () {
      if (active) stop();
      else start();
    });
    if (retryBtn) retryBtn.addEventListener("click", retry);

    document.addEventListener("keydown", function (event) {
      if (!active) return;
      var key = event.key;
      if (paused) {
        if (key === " " || key === "Enter") {
          event.preventDefault();
          retry();
        }
        return;
      }
      if (key === "ArrowLeft" || key === "a" || key === "A") { keys.left = true; event.preventDefault(); }
      else if (key === "ArrowRight" || key === "d" || key === "D") { keys.right = true; event.preventDefault(); }
      else if (key === " " || key === "ArrowUp" || key === "w" || key === "W") {
        if (!event.repeat) jumpQueued = true;
        keys.jump = true;
        event.preventDefault();
      } else if (key === "Escape") {
        stop();
      }
    });
    document.addEventListener("keyup", function (event) {
      var key = event.key;
      if (key === "ArrowLeft" || key === "a" || key === "A") keys.left = false;
      else if (key === "ArrowRight" || key === "d" || key === "D") keys.right = false;
      else if (key === " " || key === "ArrowUp" || key === "w" || key === "W") keys.jump = false;
    });

    if (touch) {
      touch.querySelectorAll("[data-game-key]").forEach(function (btn) {
        var name = btn.getAttribute("data-game-key");
        function press(event) {
          event.preventDefault();
          if (paused) { retry(); return; }
          if (name === "jump") jumpQueued = true;
          else keys[name] = true;
        }
        function release(event) {
          event.preventDefault();
          if (name !== "jump") keys[name] = false;
        }
        btn.addEventListener("pointerdown", press);
        btn.addEventListener("pointerup", release);
        btn.addEventListener("pointerleave", release);
        btn.addEventListener("pointercancel", release);
      });
    }

    var resizeTimer = null;
    window.addEventListener("resize", function () {
      if (!active) return;
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(function () {
        sizeCanvas();
        buildWorld();
      }, 220);
    });
  })();
})();

/* Project card 3D tilt (mouse-follow, subtle) */
(function(){
  if(window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if(window.matchMedia("(hover: none)").matches) return;
  document.querySelectorAll(".card-grid .card").forEach(function(card){
    var raf=null;
    card.addEventListener("pointermove",function(e){
      var r=card.getBoundingClientRect();
      var x=(e.clientX-r.left)/r.width-0.5, y=(e.clientY-r.top)/r.height-0.5;
      if(raf) cancelAnimationFrame(raf);
      raf=requestAnimationFrame(function(){
        card.style.transition="transform .08s ease-out";
        card.style.transform="translateY(-8px) rotateX("+(-y*9).toFixed(2)+"deg) rotateY("+(x*11).toFixed(2)+"deg)";
      });
    });
    card.addEventListener("pointerleave",function(){
      if(raf) cancelAnimationFrame(raf);
      card.style.transition="transform .45s ease";
      card.style.transform="";
    });
  });
})();

/* Gravitational cutting-mat background: white grid warped by gravity wells.
   Static canvas (no animation loop), redrawn on resize. */
(function () {
  var canvas = document.getElementById("gravGrid");
  if (!canvas || !canvas.getContext) return;
  var ctx = canvas.getContext("2d");

  // Wells in viewport-relative coords, echoing the reference mat:
  // a deep funnel upper-left, a second well lower-right, a gentle one top-right.
  var WELLS = [
    { x: 0.20, y: 0.30, strength: 0.62, radius: 0.34 },
    { x: 0.74, y: 0.80, strength: 0.50, radius: 0.30 },
    { x: 0.62, y: 0.08, strength: 0.26, radius: 0.26 }
  ];

  // Pull a point toward each well; pull peaks near the well so lines
  // bunch up (denser) there and bend around it, like the printed mat.
  function warpPoint(x, y, w, h) {
    var px = x, py = y, base = Math.min(w, h);
    for (var i = 0; i < WELLS.length; i++) {
      var well = WELLS[i];
      var cx = well.x * w, cy = well.y * h;
      var dx = cx - x, dy = cy - y;
      var d2 = dx * dx + dy * dy;
      var sigma = well.radius * base;
      var pull = well.strength * Math.exp(-d2 / (2 * sigma * sigma));
      px += dx * pull;
      py += dy * pull;
    }
    return [px, py];
  }

  function drawLine(points) {
    ctx.beginPath();
    for (var i = 0; i < points.length; i++) {
      if (i === 0) ctx.moveTo(points[i][0], points[i][1]);
      else ctx.lineTo(points[i][0], points[i][1]);
    }
    ctx.stroke();
  }

  function draw() {
    var w = window.innerWidth, h = window.innerHeight;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.lineWidth = 1;

    var spacing = 26, step = 8, pad = 160, i, t, pts;
    // Vertical lines
    for (i = -pad, t = Math.round(-pad / spacing); i <= w + pad; i += spacing, t++) {
      ctx.strokeStyle = "rgba(255,255,255," + (t % 5 === 0 ? 0.30 : 0.15) + ")";
      pts = [];
      for (var y = -pad; y <= h + pad; y += step) pts.push(warpPoint(i, y, w, h));
      drawLine(pts);
    }
    // Horizontal lines
    for (i = -pad, t = Math.round(-pad / spacing); i <= h + pad; i += spacing, t++) {
      ctx.strokeStyle = "rgba(255,255,255," + (t % 5 === 0 ? 0.30 : 0.15) + ")";
      pts = [];
      for (var x = -pad; x <= w + pad; x += step) pts.push(warpPoint(x, i, w, h));
      drawLine(pts);
    }
    // Faint diagonals, warped like the rest of the mat
    ctx.strokeStyle = "rgba(255,255,255,0.22)";
    var diagonals = [
      [0, h, w * 0.46, 0],
      [0, h, w, h * 0.34]
    ];
    diagonals.forEach(function (d) {
      var pts2 = [], n = 160;
      for (var k = 0; k <= n; k++) {
        pts2.push(warpPoint(d[0] + (d[2] - d[0]) * k / n, d[1] + (d[3] - d[1]) * k / n, w, h));
      }
      drawLine(pts2);
    });
  }

  draw();
  var resizeTimer = null;
  window.addEventListener("resize", function () {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(draw, 150);
  });
})();
