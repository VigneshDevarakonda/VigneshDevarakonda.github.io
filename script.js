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

  /* ---------- Web-swing game mode ---------- */
  (function gameMode() {
    var toggle = document.getElementById("gameToggle");
    var toggleLabel = document.getElementById("gameToggleLabel");
    var counter = document.getElementById("gameCounter");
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

    /*PHYSICS-START*/
    var Physics = {
      gravity: 1500, // px/s^2
      // One integration step. hero: {x,y,vx,vy}; web: null or {ax,ay,len}
      step: function (hero, web, dt) {
        hero.vy += Physics.gravity * dt;
        hero.x += hero.vx * dt;
        hero.y += hero.vy * dt;
        if (web) {
          var dx = hero.x - web.ax;
          var dy = hero.y - web.ay;
          var dist = Math.sqrt(dx * dx + dy * dy) || 0.0001;
          if (dist > web.len) {
            // Rope constraint: project back onto the rope circle and
            // cancel the outward radial velocity (pendulum swing).
            var nx = dx / dist;
            var ny = dy / dist;
            hero.x = web.ax + nx * web.len;
            hero.y = web.ay + ny * web.len;
            var radial = hero.vx * nx + hero.vy * ny;
            if (radial > 0) {
              hero.vx -= radial * nx;
              hero.vy -= radial * ny;
            }
          }
        }
        return hero;
      }
    };
    /*PHYSICS-END*/

    var active = false;
    var over = false;
    var raf = null;
    var lastTime = 0;
    var overlay = null;
    var canvas = null;
    var ctx = null;
    var hudScore = null;
    var hudBest = null;
    var overPanel = null;
    var overText = null;
    var toastTimer = null;
    var prevOverflow = "";

    var W = 0; // logical viewport size
    var H = 0;
    var hero = null;
    var web = null;
    var holding = false;
    var pointerX = null;
    var keys = { left: false, right: false };
    var camY = 0;
    var segments = [];
    var nextSegY = 0;
    var bonus = 0;
    var depth = 0;
    var best = 0;
    var flash = null; // {text, until}
    var seed = 1234567;

    try { best = parseInt(window.localStorage.getItem("webswing-best"), 10) || 0; } catch (e) { best = 0; }

    function rand() {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    }

    function showToast(text) {
      if (!toast) return;
      toast.textContent = text;
      toast.hidden = false;
      window.clearTimeout(toastTimer);
      toastTimer = window.setTimeout(function () { toast.hidden = true; }, 4200);
    }

    function score() { return Math.floor(depth / 50) + bonus; }

    // City canyon: stacked building segments on both sides, gap in middle.
    function makeSegment(y) {
      var shrink = Math.min(70, Math.max(0, y) / 220); // gap narrows slowly
      var minGap = Math.max(190, Math.min(W * 0.52, 330) - shrink);
      var gap = minGap + rand() * Math.max(40, W * 0.16);
      var maxSide = Math.max(30, (W - gap) / 2);
      var leftW = Math.max(24, maxSide * (0.45 + rand() * 0.9));
      var rightW = Math.max(24, Math.min(W - gap - leftW, maxSide * (0.45 + rand() * 0.9)));
      if (leftW + rightW > W - minGap) rightW = Math.max(24, W - minGap - leftW);
      return {
        y: y, h: 190 + rand() * 90,
        leftW: leftW, rightW: rightW,
        seed: Math.floor(rand() * 1e9),
        spikeL: y > 900 && rand() < 0.34,
        spikeR: y > 900 && rand() < 0.34,
        nearL: false, nearR: false
      };
    }

    function ensureSegments() {
      while (nextSegY < camY + H + 500) {
        var seg = makeSegment(nextSegY);
        segments.push(seg);
        nextSegY += seg.h;
      }
      while (segments.length && segments[0].y + segments[0].h < camY - 400) segments.shift();
    }

    function reset() {
      seed = 1234567 + Math.floor(Math.random() * 100000);
      segments = [];
      nextSegY = -260;
      camY = 0;
      bonus = 0;
      depth = 0;
      web = null;
      holding = false;
      over = false;
      hero = { x: W / 2, y: 120, vx: 130, vy: 40, r: 15 };
      ensureSegments();
      // Guarantee a clear spawn gap.
      segments.forEach(function (s) {
        if (s.y < 420) { s.leftW = Math.min(s.leftW, W * 0.16); s.rightW = Math.min(s.rightW, W * 0.16); s.spikeL = s.spikeR = false; }
      });
      if (overPanel) overPanel.hidden = true;
      updateHud();
    }

    function updateHud() {
      if (hudScore) hudScore.textContent = "SCORE " + score();
      if (hudBest) hudBest.textContent = "BEST " + Math.max(best, score());
    }

    function anchors() {
      var list = [];
      segments.forEach(function (s) {
        list.push({ x: s.leftW, y: s.y + 6 });
        list.push({ x: W - s.rightW, y: s.y + 6 });
        list.push({ x: s.leftW, y: s.y + s.h - 6 });
        list.push({ x: W - s.rightW, y: s.y + s.h - 6 });
      });
      return list;
    }

    function shootWeb() {
      if (!hero || over) return;
      var bestA = null;
      var bestScore = Infinity;
      anchors().forEach(function (a) {
        var dx = a.x - hero.x;
        var dy = a.y - hero.y;
        var dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 70 || dist > 560) return;
        if (dy > -30) return; // anchor must be above the hero
        var s = dist;
        if (pointerX !== null) s += Math.abs(a.x - pointerX) * 0.55; // aim toward pointer side
        else if ((dx > 0) === (hero.vx > 0)) s -= 60; // prefer swing direction
        if (s < bestScore) { bestScore = s; bestA = { x: a.x, y: a.y, dist: dist }; }
      });
      if (bestA) {
        web = {
          ax: bestA.x, ay: bestA.y,
          len: Math.max(95, Math.min(430, bestA.dist * 0.94))
        };
      }
    }

    function releaseWeb() {
      if (web && hero) {
        // Small launch boost along current motion on release.
        hero.vx *= 1.04;
        hero.vy *= 1.02;
      }
      web = null;
    }

    function setHold(on) {
      if (!active || over) return;
      if (on && !holding) { holding = true; shootWeb(); }
      else if (!on && holding) { holding = false; releaseWeb(); }
    }

    function circleRect(cx, cy, r, rx, ry, rw, rh) {
      var nx = Math.max(rx, Math.min(cx, rx + rw));
      var ny = Math.max(ry, Math.min(cy, ry + rh));
      var dx = cx - nx;
      var dy = cy - ny;
      return dx * dx + dy * dy < r * r;
    }

    function gameOver(reason) {
      over = true;
      holding = false;
      web = null;
      var s = score();
      if (s > best) {
        best = s;
        try { window.localStorage.setItem("webswing-best", String(best)); } catch (e) {}
      }
      updateHud();
      if (overText) {
        overText.textContent = reason + " You descended " + Math.floor(depth / 50) +
          "m" + (bonus ? " with +" + bonus + " near-miss bonus" : "") +
          ". Score " + s + " · Best " + best + ".";
      }
      if (overPanel) overPanel.hidden = false;
    }

    function update(dt) {
      // Air control.
      if (keys.left) hero.vx -= 620 * dt;
      if (keys.right) hero.vx += 620 * dt;
      hero.vx *= Math.pow(web ? 0.999 : 0.995, dt * 60);
      hero.vx = Math.max(-780, Math.min(780, hero.vx));
      hero.vy = Math.min(980, hero.vy);

      // Sub-step for stable rope physics at high speed.
      var steps = 3;
      for (var i = 0; i < steps; i++) Physics.step(hero, web, dt / steps);

      depth = Math.max(depth, hero.y - 120);
      camY = Math.max(camY, hero.y - H * 0.38);
      ensureSegments();

      // Collisions + near misses.
      for (var j = 0; j < segments.length; j++) {
        var s = segments[j];
        if (hero.y + hero.r < s.y || hero.y - hero.r > s.y + s.h) continue;
        var hitL = circleRect(hero.x, hero.y, hero.r - 2, -40, s.y, s.leftW + 40, s.h);
        var hitR = circleRect(hero.x, hero.y, hero.r - 2, W - s.rightW, s.y, s.rightW + 40, s.h);
        var spikeHit =
          (s.spikeL && hero.x - hero.r < s.leftW + 16 && hero.y > s.y + s.h * 0.35 && hero.y < s.y + s.h * 0.75) ||
          (s.spikeR && hero.x + hero.r > W - s.rightW - 16 && hero.y > s.y + s.h * 0.35 && hero.y < s.y + s.h * 0.75);
        if (spikeHit) { gameOver("Spiked!"); return; }
        if (hitL || hitR) { gameOver("Splat — building wins."); return; }
        if (!s.nearL && hero.x - hero.r > s.leftW && hero.x - hero.r < s.leftW + 30 && Math.abs(hero.vx) > 160) {
          s.nearL = true; bonus += 25; flash = { text: "NEAR MISS +25", until: performance.now() + 900 };
        }
        if (!s.nearR && hero.x + hero.r < W - s.rightW && hero.x + hero.r > W - s.rightW - 30 && Math.abs(hero.vx) > 160) {
          s.nearR = true; bonus += 25; flash = { text: "NEAR MISS +25", until: performance.now() + 900 };
        }
      }
      if (hero.y - camY > H + 80) gameOver("Lost in the canyon.");
      updateHud();
    }

    function drawBuilding(x, y, w, h, segSeed, flip) {
      ctx.fillStyle = "#101013";
      ctx.fillRect(x, y, w, h);
      ctx.strokeStyle = "rgba(255,255,255,0.22)";
      ctx.lineWidth = 1;
      ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
      // Deterministic lit windows.
      var s = segSeed + (flip ? 7919 : 104729);
      function rnd() { s = (s * 16807) % 2147483647; return s / 2147483647; }
      for (var wy = y + 16; wy < y + h - 14; wy += 30) {
        for (var wx = x + 12; wx < x + w - 14; wx += 26) {
          var lit = rnd();
          ctx.fillStyle = lit > 0.62 ? "rgba(255,233,168,0.85)" : "rgba(255,255,255,0.10)";
          ctx.fillRect(wx, wy, 11, 15);
        }
      }
    }

    function drawSpikes(x, y, h, dir) {
      ctx.fillStyle = "#e8e8ee";
      var n = 5;
      for (var i = 0; i < n; i++) {
        var ty = y + (h / n) * i;
        ctx.beginPath();
        ctx.moveTo(x, ty);
        ctx.lineTo(x + dir * 18, ty + h / n / 2);
        ctx.lineTo(x, ty + h / n);
        ctx.closePath();
        ctx.fill();
      }
    }

    function drawHero(now) {
      var angle = Math.atan2(hero.vy, hero.vx) + Math.PI / 2;
      if (web) angle = Math.atan2(hero.y - web.ay, hero.x - web.ax) + Math.PI / 2;
      angle = Math.max(-1.15, Math.min(1.15, angle * 0.72));
      ctx.save();
      ctx.translate(hero.x, hero.y - camY);
      ctx.rotate(angle);
      ctx.lineCap = "round";
      // Legs (blue), bent in a swing pose.
      ctx.strokeStyle = "#2456c8";
      ctx.lineWidth = 8;
      ctx.beginPath(); ctx.moveTo(-3, 8); ctx.lineTo(-13, 22); ctx.lineTo(-7, 34); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(4, 8); ctx.lineTo(14, 20); ctx.lineTo(20, 30); ctx.stroke();
      // Boots (red).
      ctx.strokeStyle = "#d92332";
      ctx.lineWidth = 7;
      ctx.beginPath(); ctx.moveTo(-7, 34); ctx.lineTo(-3, 38); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(20, 30); ctx.lineTo(25, 33); ctx.stroke();
      // Torso (red).
      ctx.fillStyle = "#d92332";
      ctx.beginPath();
      ctx.ellipse(0, 0, 11, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      // Arms: one reaches for the web, other trails.
      ctx.strokeStyle = "#d92332";
      ctx.lineWidth = 7;
      ctx.beginPath();
      if (web) { ctx.moveTo(6, -8); ctx.lineTo(16, -26); }
      else { ctx.moveTo(6, -8); ctx.lineTo(22, -2 + Math.sin(now / 160) * 3); }
      ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-6, -8); ctx.lineTo(-20, 2); ctx.stroke();
      // Mask (red) with big white eyes — generic shapes, no emblem.
      ctx.fillStyle = "#e02636";
      ctx.beginPath();
      ctx.ellipse(0, -24, 11, 13, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath(); ctx.ellipse(-4.5, -26, 3.4, 5, -0.35, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(4.5, -26, 3.4, 5, 0.35, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    function draw(now) {
      ctx.fillStyle = "#000000";
      ctx.fillRect(0, 0, W, H);
      // Parallax skyline + stars.
      ctx.fillStyle = "rgba(255,255,255,0.55)";
      for (var i = 0; i < 70; i++) {
        var sx = (i * 173) % Math.max(1, W);
        var sy = ((i * 311) - camY * 0.25) % Math.max(1, H);
        if (sy < 0) sy += H;
        ctx.fillRect(sx, sy, 2, 2);
      }
      ctx.fillStyle = "#0a0a0d";
      for (var b = 0; b < 9; b++) {
        var bw = W / 7;
        var bx = b * bw - ((camY * 0.45) % bw) * 0.2;
        var bh = 180 + ((b * 137) % 260);
        var by = H - bh + ((camY * 0.45 + b * 90) % 140) - 70;
        ctx.fillRect(bx, by, bw - 14, bh + 160);
      }
      // Buildings.
      segments.forEach(function (s) {
        var y = s.y - camY;
        if (y > H + 60 || y + s.h < -60) return;
        drawBuilding(0, y, s.leftW, s.h, s.seed, false);
        drawBuilding(W - s.rightW, y, s.rightW, s.h, s.seed, true);
        if (s.spikeL) drawSpikes(s.leftW, y + s.h * 0.35, s.h * 0.4, 1);
        if (s.spikeR) drawSpikes(W - s.rightW, y + s.h * 0.35, s.h * 0.4, -1);
        // Anchor bolts on inner corners.
        ctx.fillStyle = "#64ffda";
        ctx.beginPath(); ctx.arc(s.leftW, y + 6, 3.5, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(W - s.rightW, y + 6, 3.5, 0, Math.PI * 2); ctx.fill();
      });
      // Web line.
      if (web) {
        ctx.strokeStyle = "rgba(255,255,255,0.95)";
        ctx.lineWidth = 2;
        ctx.shadowColor = "rgba(255,255,255,0.7)";
        ctx.shadowBlur = 6;
        ctx.beginPath();
        ctx.moveTo(web.ax, web.ay - camY);
        ctx.lineTo(hero.x, hero.y - camY);
        ctx.stroke();
        ctx.shadowBlur = 0;
        ctx.fillStyle = "#ffffff";
        ctx.beginPath(); ctx.arc(web.ax, web.ay - camY, 5, 0, Math.PI * 2); ctx.fill();
      }
      drawHero(now);
      if (flash && now < flash.until) {
        ctx.fillStyle = "#64ffda";
        ctx.font = "700 22px monospace";
        ctx.textAlign = "center";
        ctx.fillText(flash.text, W / 2, 96);
      }
      if (!over && depth < 260 && !web) {
        ctx.fillStyle = "rgba(255,255,255,0.92)";
        ctx.font = "700 24px monospace";
        ctx.textAlign = "center";
        ctx.fillText("HOLD TO SHOOT A WEB", W / 2, H * 0.62);
        ctx.font = "16px monospace";
        ctx.fillStyle = "rgba(255,255,255,0.65)";
        ctx.fillText("release to fly · don't kiss the buildings", W / 2, H * 0.62 + 30);
      }
    }

    function frame(now) {
      if (!active) return;
      raf = window.requestAnimationFrame(frame);
      var dt = Math.min(0.033, Math.max(0.001, (now - (lastTime || now)) / 1000));
      lastTime = now;
      if (!over) update(dt);
      draw(now);
    }

    function sizeCanvas() {
      var dpr = Math.min(2, window.devicePixelRatio || 1);
      W = window.innerWidth;
      H = window.innerHeight;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      canvas.style.width = W + "px";
      canvas.style.height = H + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function buildOverlay() {
      overlay = document.createElement("div");
      overlay.className = "webswing-overlay";
      overlay.setAttribute("role", "dialog");
      overlay.setAttribute("aria-label", "Web-swing game");
      overlay.innerHTML =
        '<canvas class="webswing-canvas"></canvas>' +
        '<div class="webswing-hud">' +
          '<span class="webswing-title">WEB-SWING MODE</span>' +
          '<span class="webswing-score"></span>' +
          '<span class="webswing-best"></span>' +
          '<button type="button" class="webswing-close" aria-label="Close game">✕</button>' +
        '</div>' +
        '<div class="webswing-hint">Hold click / Space / touch to shoot a web · release to fly · ← → steer · Esc closes</div>' +
        '<div class="webswing-over" hidden>' +
          '<h2>wiped out!</h2><p class="webswing-over-text"></p>' +
          '<button type="button" class="btn webswing-retry">swing again</button>' +
          '<p class="webswing-over-hint">or press <kbd>space</kbd></p>' +
        '</div>';
      document.body.appendChild(overlay);
      canvas = overlay.querySelector(".webswing-canvas");
      ctx = canvas.getContext("2d");
      hudScore = overlay.querySelector(".webswing-score");
      hudBest = overlay.querySelector(".webswing-best");
      overPanel = overlay.querySelector(".webswing-over");
      overText = overlay.querySelector(".webswing-over-text");
      overlay.querySelector(".webswing-close").addEventListener("click", function (e) {
        e.stopPropagation();
        stop();
      });
      overlay.querySelector(".webswing-retry").addEventListener("click", function (e) {
        e.stopPropagation();
        reset();
      });
      canvas.addEventListener("pointerdown", function (e) {
        e.preventDefault();
        pointerX = e.clientX;
        canvas.setPointerCapture && e.pointerId !== undefined && canvas.setPointerCapture(e.pointerId);
        if (over) { reset(); return; }
        setHold(true);
      });
      canvas.addEventListener("pointermove", function (e) { pointerX = e.clientX; });
      function up(e) { e.preventDefault(); setHold(false); }
      canvas.addEventListener("pointerup", up);
      canvas.addEventListener("pointercancel", up);
      canvas.addEventListener("contextmenu", function (e) { e.preventDefault(); });
    }

    function start() {
      active = true;
      buildOverlay();
      sizeCanvas();
      reset();
      prevOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      toggle.setAttribute("aria-pressed", "true");
      if (toggleLabel) toggleLabel.textContent = "EXIT GAME";
      if (counter) counter.hidden = true;
      if (touch) touch.hidden = false;
      lastTime = 0;
      raf = window.requestAnimationFrame(frame);
      showToast("Web-swing mode — hold to shoot a web, release to fly!");
    }

    function stop() {
      active = false;
      over = false;
      holding = false;
      web = null;
      keys = { left: false, right: false };
      if (raf) window.cancelAnimationFrame(raf);
      raf = null;
      if (overlay) overlay.remove();
      overlay = null;
      canvas = null;
      ctx = null;
      document.body.style.overflow = prevOverflow;
      toggle.setAttribute("aria-pressed", "false");
      if (toggleLabel) toggleLabel.textContent = "GAME MODE";
      if (counter) counter.hidden = true;
      if (touch) touch.hidden = true;
      if (toast) toast.hidden = true;
    }

    toggle.addEventListener("click", function () {
      if (active) stop();
      else start();
    });

    document.addEventListener("keydown", function (event) {
      if (!active) return;
      var key = event.key;
      if (key === "Escape") { stop(); return; }
      if (key === "ArrowLeft" || key === "a" || key === "A") { keys.left = true; event.preventDefault(); }
      else if (key === "ArrowRight" || key === "d" || key === "D") { keys.right = true; event.preventDefault(); }
      else if (key === " " || key === "ArrowUp" || key === "w" || key === "W") {
        event.preventDefault();
        if (!event.repeat) {
          if (over) reset();
          else setHold(true);
        }
      }
    });
    document.addEventListener("keyup", function (event) {
      var key = event.key;
      if (key === "ArrowLeft" || key === "a" || key === "A") keys.left = false;
      else if (key === "ArrowRight" || key === "d" || key === "D") keys.right = false;
      else if (key === " " || key === "ArrowUp" || key === "w" || key === "W") setHold(false);
    });

    if (touch) {
      touch.querySelectorAll("[data-game-key]").forEach(function (btn) {
        function press(event) {
          event.preventDefault();
          if (!active) return;
          if (over) { reset(); return; }
          pointerX = null;
          setHold(true);
        }
        function release(event) {
          event.preventDefault();
          setHold(false);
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
        ensureSegments();
      }, 160);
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

