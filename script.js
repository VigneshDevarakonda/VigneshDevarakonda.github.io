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

  /* ---------- Web-swing game mode: descend the actual site ---------- */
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
      },
      // While holding: reel the web in (hero rises) and pump tangentially
      // in the steer direction, so a hanging pendulum never stalls.
      assist: function (hero, web, dt, dir) {
        if (!web) return hero;
        web.len = Math.max(70, web.len - 150 * dt); // reel in
        var dx = hero.x - web.ax, dy = hero.y - web.ay;
        var dist = Math.sqrt(dx * dx + dy * dy) || 0.0001;
        var tx = -dy / dist, ty = dx / dist; // tangent
        if (tx * dir < 0) { tx = -tx; ty = -ty; }
        var speed = Math.sqrt(hero.vx * hero.vx + hero.vy * hero.vy);
        var pump = speed < 160 ? 1500 : 750; // stronger when stalled
        hero.vx += tx * pump * dt;
        hero.vy += ty * pump * dt;
        return hero;
      }
    };
    /*PHYSICS-END*/

    /*ANCHOR-START*/
    // Pure anchor choice: nearest usable anchor above the hero, aimed
    // toward the pointer side, with a small preference for photos and
    // headings so webs visibly stick to them. anchors: [{x,y,kind}]
    function pickAnchor(anchors, hero, pointerX, exclude, dir) {
      var bestA = null;
      var bestScore = Infinity;
      for (var pass = 0; pass < 2 && !bestA; pass++) {
        for (var i = 0; i < anchors.length; i++) {
          var a = anchors[i];
          if (exclude && a.el === exclude.el &&
              Math.abs(a.x - exclude.x) < 4 && Math.abs(a.y - exclude.y) < 4) continue; // never re-shoot same anchor
          var dx = a.x - hero.x;
          var dy = a.y - hero.y;
          var dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 75 || dist > 640) continue;
          if (pass === 0 && dy > -45) continue; // prefer well above
          if (pass === 1 && dy > 60) continue;  // fallback: near / level
          var s = dist;
          if (pointerX !== null && pointerX !== undefined) s += Math.abs(a.x - pointerX) * 0.5;
          else if ((dx > 0) === (hero.vx > 0)) s -= 55; // swing direction
          if (dir && ((dx > 0) === (dir > 0))) s -= 70; // steer direction
          if (a.kind === "photo") s -= 38;
          else if (a.kind === "heading") s -= 26;
          else if (a.kind === "card") s -= 14;
          if (s < bestScore) { bestScore = s; bestA = a; bestA.dist = dist; }
        }
      }
      return bestA;
    }
    /*ANCHOR-END*/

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
    var overTitle = null;
    var overText = null;
    var toastTimer = null;

    var W = 0; // logical viewport size
    var H = 0;
    var hero = null;
    var web = null;
    var holding = false;
    var pointerX = null;
    var keys = { left: false, right: false };
    var camY = 0; // == window.scrollY, world is document coordinates
    var anchors = [];
    var platforms = [];
    var sections = [];
    var sectionIdx = -1;
    var docH = 0;
    var footerTop = Infinity;
    var bonus = 0;
    var depth = 0;
    var best = 0;
    var flash = null; // {text, until}
    var splats = []; // leftover web splats stuck on elements {x,y,until}
    var stuckEl = null;
    var bonusGiven = []; // elements already bonused this run
    var standing = null; // platform the hero is standing on
    var startTime = 0;
    var lastCollect = 0;
    var lastAnchor = null; // excluded on next shot
    var stallTime = 0;
    var lastShootTry = 0;
    var lastTap = 0;

    try { best = parseInt(window.localStorage.getItem("webswing-site-best"), 10) || 0; } catch (e) { best = 0; }

    function showToast(text) {
      if (!toast) return;
      toast.textContent = text;
      toast.hidden = false;
      window.clearTimeout(toastTimer);
      toastTimer = window.setTimeout(function () { toast.hidden = true; }, 4200);
    }

    function score() { return Math.floor(depth / 50) + bonus; }
    function depthPct() {
      if (!docH) return 0;
      return Math.max(0, Math.min(100, Math.round((depth / Math.max(1, footerTop)) * 100)));
    }

    function kindOf(el) {
      var tag = el.tagName.toLowerCase();
      if (tag === "img" || el.classList.contains("zig-visual") ||
          el.classList.contains("portrait-wrap") || el.classList.contains("hero-portrait")) return "photo";
      if (tag === "h1" || tag === "h2" || tag === "h3") return "heading";
      if (el.classList.contains("card")) return "card";
      if (el.closest(".nav")) return "nav";
      if (tag === "a" || tag === "button" || el.classList.contains("btn") || el.classList.contains("tab")) return "link";
      return "word";
    }

    // Collect anchor points + landing platforms from the real page.
    // World coordinates are document coordinates (rect + scrollY);
    // fixed-nav anchors keep viewport coords and are re-based per frame.
    function collectAnchors() {
      lastCollect = performance.now();
      var sy = window.scrollY || window.pageYOffset || 0;
      docH = Math.max(document.documentElement.scrollHeight, document.body.scrollHeight);
      var footer = document.querySelector(".footer");
      footerTop = footer ? footer.getBoundingClientRect().top + sy : docH - 200;

      sections = [];
      [["home", "hero"], ["about", "about me"], ["experience", "experience"],
       ["software", "live apps"], ["vision", "computer vision"]].forEach(function (pair) {
        var el = document.getElementById(pair[0]);
        if (el) sections.push({ top: el.getBoundingClientRect().top + sy, name: pair[1] });
      });
      sections.push({ top: footerTop, name: "the footer" });

      anchors = [];
      platforms = [];
      var els = document.querySelectorAll(
        "h1,h2,h3,p,li,img,.card,.zig-visual,.portrait-wrap,.hero-portrait," +
        ".tab,.btn,.visual-tag,.eyebrow,.specs,.dates,.brand,.nav-links a," +
        ".nav-socials a,.footer-socials a,.scroll-hint,.view-all"
      );
      els.forEach(function (el) {
        if (el.id === "heroSource") return;
        if (el.closest(".game-ui,.game-modal-backdrop,.game-toast,.game-touch,.webswing-overlay,.cursor-cross")) return;
        var rect = el.getBoundingClientRect();
        if (rect.width < 10 || rect.height < 8) return;
        var style = window.getComputedStyle(el);
        if (style.display === "none" || style.visibility === "hidden") return;
        var kind = kindOf(el);
        var fixed = !!el.closest(".nav");
        var left = rect.left;
        var top = fixed ? rect.top : rect.top + sy;
        var right = rect.right;
        var bottom = fixed ? rect.bottom : rect.bottom + sy;

        function add(x, y) {
          anchors.push({ x: x, y: y, kind: kind, el: el, fixed: fixed,
                         rect: { left: left, top: top, right: right, bottom: bottom } });
        }
        // Points along the top edge + corners: webs stick to edges/words.
        var fracs = rect.width > 260 ? [0, 0.25, 0.5, 0.75, 1] :
                    rect.width > 110 ? [0, 0.5, 1] : [0.5];
        fracs.forEach(function (f) { add(left + rect.width * f, top + 2); });
        add(left + 2, bottom - 2);
        add(right - 2, bottom - 2);
        if (kind === "photo") add(left + rect.width / 2, top + rect.height / 2);

        // Text: anchor points on each rendered line, so webs stick to
        // actual words, not just the paragraph box.
        var tag = el.tagName.toLowerCase();
        if (!fixed && (tag === "p" || tag === "li" || tag === "h1" || tag === "h2" || tag === "h3")) {
          try {
            var range = document.createRange();
            range.selectNodeContents(el);
            var lines = range.getClientRects();
            for (var i = 0; i < Math.min(lines.length, 14); i++) {
              var lr = lines[i];
              if (lr.width < 24 || lr.height < 6) continue;
              add(lr.left + 4, lr.top + sy + 2);
              add(lr.left + lr.width / 2, lr.top + sy + 2);
              add(lr.right - 4, lr.top + sy + 2);
            }
          } catch (e) { /* box anchors above still apply */ }
        }

        // Landing platforms: top edges of cards, photos and headings.
        if (!fixed && rect.width > 60 &&
            (kind === "card" || kind === "photo" || kind === "heading")) {
          platforms.push({ left: left, right: right, top: top, el: el, kind: kind });
        }
      });
    }

    function clearStuck() {
      if (stuckEl) stuckEl.classList.remove("webswing-stuck");
      stuckEl = null;
    }

    function reset() {
      window.scrollTo(0, 0);
      camY = 0;
      bonus = 0;
      depth = 0;
      web = null;
      holding = false;
      over = false;
      standing = null;
      lastAnchor = null;
      stallTime = 0;
      splats = [];
      bonusGiven = [];
      sectionIdx = -1;
      clearStuck();
      collectAnchors();
      hero = { x: Math.max(70, W * 0.42), y: 170, vx: 150, vy: 30, r: 15 };
      startTime = performance.now();
      if (overPanel) overPanel.hidden = true;
      updateHud();
    }

    function updateHud() {
      if (hudScore) hudScore.textContent = "DEPTH " + depthPct() + "% · SCORE " + score();
      if (hudBest) hudBest.textContent = "BEST " + Math.max(best, score());
    }

    function shootWeb() {
      if (!hero || over) return;
      // Re-base fixed (nav) anchors into current document coordinates.
      var sy = window.scrollY || 0;
      var view = anchors.map(function (a) {
        return a.fixed ? { x: a.x, y: a.y + sy, kind: a.kind, el: a.el, fixed: true, vy: a.y, rect: a.rect } : a;
      });
      var dir = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
      if (!dir && pointerX !== null && pointerX !== undefined) dir = pointerX >= hero.x ? 1 : -1;
      if (!dir) dir = hero.vx >= 0 ? 1 : -1;
      var a = pickAnchor(view, hero, pointerX, lastAnchor, dir);
      if (!a) {
        flash = { text: "NO ANCHOR — STEER CLOSER", until: performance.now() + 800 };
        return;
      }
      web = {
        ax: a.x, ay: a.y, vy: a.fixed ? a.vy : null, fixed: !!a.fixed,
        el: a.el, kind: a.kind, rect: a.rect,
        len: Math.max(90, Math.min(460, a.dist * 0.94))
      };
      standing = null;
      stallTime = 0;
      lastAnchor = { el: a.el, x: a.x, y: a.fixed ? a.vy : a.y };
      clearStuck();
      stuckEl = a.el;
      if (stuckEl) stuckEl.classList.add("webswing-stuck");
      splats.push({ x: a.x, y: a.y, fixed: web.fixed, vy: web.vy, until: performance.now() + 2600 });
      if (bonusGiven.indexOf(a.el) === -1) {
        bonusGiven.push(a.el);
        var pts = a.kind === "photo" ? 25 : a.kind === "heading" ? 15 :
                  a.kind === "card" ? 10 : a.kind === "nav" ? 10 : 0;
        if (pts) {
          bonus += pts;
          flash = {
            text: "STUCK TO " + (a.kind === "photo" ? "PHOTO" : a.kind.toUpperCase()) + " +" + pts,
            until: performance.now() + 1000
          };
        }
      }
    }

    function releaseWeb() {
      if (web && hero) {
        hero.vx *= 1.04; // small launch boost on release
        hero.vy *= 1.02;
      }
      web = null;
      clearStuck();
    }

    function dropWeb() { // escape: let go and fall, even while standing
      holding = false;
      web = null;
      clearStuck();
      if (standing) { standing = null; hero.vy = 60; }
      else if (hero) hero.vy = Math.max(hero.vy, 220);
      stallTime = 0;
    }

    function setHold(on) {
      if (!active || over) return;
      if (on && !holding) {
        holding = true;
        if (standing) { hero.vy = -270; standing = null; } // hop off the element
        shootWeb();
      } else if (!on && holding) {
        holding = false;
        releaseWeb();
      }
    }

    function win() {
      over = true;
      holding = false;
      web = null;
      clearStuck();
      depth = Math.max(depth, footerTop);
      var s = score();
      if (s > best) {
        best = s;
        try { window.localStorage.setItem("webswing-site-best", String(best)); } catch (e) {}
      }
      var secs = ((performance.now() - startTime) / 1000).toFixed(1);
      updateHud();
      if (overTitle) overTitle.textContent = "footer reached! 🕸";
      if (overText) {
        overText.textContent = "You swung the whole site — hero to footer in " + secs +
          "s. Score " + s + " · Best " + best + ".";
      }
      if (overPanel) overPanel.hidden = false;
    }

    function update(dt, now) {
      if (web && web.fixed) web.ay = (window.scrollY || 0) + web.vy;

      // Holding must always move: hop off elements / re-shoot if we
      // landed or missed while the button stayed down (the About trap).
      if (holding && standing) {
        hero.vy = -320; hero.vx += ((keys.right ? 1 : 0) - (keys.left ? 1 : 0)) * 160;
        standing = null;
        shootWeb();
      } else if (holding && !web && !standing && now - lastShootTry > 180) {
        lastShootTry = now;
        shootWeb();
      }
      if (holding && web) {
        var sdir = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
        if (!sdir && pointerX !== null && pointerX !== undefined) sdir = pointerX >= hero.x ? 1 : -1;
        if (!sdir) sdir = hero.vx >= 0 ? 1 : -1;
        Physics.assist(hero, web, dt, sdir); // reel in + pump
      }

      if (standing) {
        var target = (keys.right ? 230 : 0) - (keys.left ? 230 : 0);
        hero.vx += (target - hero.vx) * Math.min(1, dt * 10);
        hero.x += hero.vx * dt;
        hero.y = standing.top - 30;
        hero.vy = 0;
        if (hero.x < standing.left + 2 || hero.x > standing.right - 2) {
          standing = null; // walked off the edge
          hero.vy = 10;
        }
      } else {
        if (keys.left) hero.vx -= 620 * dt;
        if (keys.right) hero.vx += 620 * dt;
        hero.vx *= Math.pow(web ? 0.999 : 0.995, dt * 60);
        hero.vx = Math.max(-800, Math.min(800, hero.vx));
        hero.vy = Math.min(1050, hero.vy);

        var prevFoot = hero.y + 30;
        var steps = 3;
        for (var i = 0; i < steps; i++) Physics.step(hero, web, dt / steps);
        var foot = hero.y + 30;

        // Land on top edges of cards / photos / headings.
        if (hero.vy >= 0 && !holding) {
          var land = null;
          for (var j = 0; j < platforms.length; j++) {
            var p = platforms[j];
            if (hero.x < p.left + 4 || hero.x > p.right - 4) continue;
            if (prevFoot <= p.top + 6 && foot >= p.top) {
              if (!land || p.top < land.top) land = p;
            }
          }
          if (land) {
            standing = land;
            hero.y = land.top - 30;
            hero.vy = 0;
            hero.vx *= 0.4;
            if (web) { web = null; clearStuck(); }
            flash = { text: "LANDED ON " + land.kind.toUpperCase(), until: now + 800 };
          }
        }
      }

      // Anti-stuck: attached and barely moving >1s -> auto-release+boost.
      if (web && Math.abs(hero.vx) < 35 && Math.abs(hero.vy) < 35) {
        stallTime += dt;
        if (stallTime > 1) {
          var bdir = (keys.right ? 1 : 0) - (keys.left ? 1 : 0) || (hero.x < W / 2 ? 1 : -1);
          web = null; clearStuck(); stallTime = 0;
          hero.vx += bdir * 340; hero.vy = Math.min(hero.vy, -180);
          flash = { text: "WEB RELEASED — SWING!", until: now + 800 };
        }
      } else stallTime = 0;

      // Keep the hero inside the page width.
      if (hero.x < 20) { hero.x = 20; hero.vx = Math.abs(hero.vx) * 0.45; }
      if (hero.x > W - 20) { hero.x = W - 20; hero.vx = -Math.abs(hero.vx) * 0.45; }
      if (hero.y < 84) { hero.y = 84; hero.vy = Math.max(hero.vy, 0); }

      depth = Math.max(depth, hero.y);

      // Camera = page scroll, following the hero down the site.
      var maxScroll = Math.max(0, docH - H);
      var targetY = Math.max(0, Math.min(maxScroll, hero.y - H * 0.42));
      camY += (targetY - camY) * Math.min(1, dt * 6);
      if (hero.y - camY > H * 0.8) camY = hero.y - H * 0.8;
      if (hero.y - camY < H * 0.14) camY = Math.max(0, hero.y - H * 0.14);
      camY = Math.max(0, Math.min(maxScroll, camY));
      window.scrollTo(0, Math.round(camY));
      camY = window.scrollY || camY;

      // Section announcements as he descends the page.
      var idx = -1;
      for (var s2 = 0; s2 < sections.length; s2++) {
        if (hero.y >= sections[s2].top - 40) idx = s2;
      }
      if (idx !== sectionIdx && idx > 0) {
        flash = { text: "— " + sections[idx].name + " —", until: now + 1100 };
      }
      sectionIdx = idx;

      splats = splats.filter(function (sp) { return now < sp.until; });
      if (now - lastCollect > 2500 && !web) collectAnchors();

      if (hero.y >= footerTop + 30 || hero.y > docH + 120) { win(); return; }
      updateHud();
    }

    function drawSplat(x, y, alpha) {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 1.6;
      ctx.lineCap = "round";
      for (var i = 0; i < 8; i++) {
        var ang = (i / 8) * Math.PI * 2 + 0.4;
        var r = i % 2 ? 7 : 11;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + Math.cos(ang) * r, y + Math.sin(ang) * r);
        ctx.stroke();
      }
      ctx.fillStyle = "#ffffff";
      ctx.beginPath(); ctx.arc(x, y, 3.2, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    function drawHero(now) {
      var angle;
      if (standing) angle = Math.max(-0.18, Math.min(0.18, hero.vx / 900));
      else if (web) angle = Math.atan2(hero.y - web.ay, hero.x - web.ax) + Math.PI / 2;
      else angle = Math.atan2(hero.vy, hero.vx) + Math.PI / 2;
      angle = Math.max(-1.15, Math.min(1.15, angle * 0.72));
      ctx.save();
      ctx.translate(hero.x, hero.y - camY);
      ctx.rotate(angle);
      ctx.lineCap = "round";
      ctx.shadowColor = "rgba(0,0,0,0.65)";
      ctx.shadowBlur = 8;
      // Legs (blue), bent in a swing pose; straighter when standing.
      ctx.strokeStyle = "#2456c8";
      ctx.lineWidth = 8;
      if (standing) {
        ctx.beginPath(); ctx.moveTo(-3, 8); ctx.lineTo(-6, 30); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(4, 8); ctx.lineTo(7, 30); ctx.stroke();
      } else {
        ctx.beginPath(); ctx.moveTo(-3, 8); ctx.lineTo(-13, 22); ctx.lineTo(-7, 34); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(4, 8); ctx.lineTo(14, 20); ctx.lineTo(20, 30); ctx.stroke();
      }
      // Boots (red).
      ctx.strokeStyle = "#d92332";
      ctx.lineWidth = 7;
      ctx.beginPath(); ctx.moveTo(standing ? -6 : -7, standing ? 30 : 34); ctx.lineTo(-2, 37); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(standing ? 7 : 20, standing ? 30 : 30); ctx.lineTo(standing ? 12 : 25, 33); ctx.stroke();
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
      else if (standing) { ctx.moveTo(6, -8); ctx.lineTo(15, 6); }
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

    function pill(x, y, w, h, r) {
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(x, y, w, h, r);
      else ctx.rect(x, y, w, h);
      ctx.fill();
    }

    function draw(now) {
      ctx.clearRect(0, 0, W, H); // transparent: the real page shows through
      camY = window.scrollY || camY;

      // Leftover splats stuck on words/photos.
      splats.forEach(function (sp) {
        var y = (sp.fixed ? (window.scrollY || 0) + sp.vy : sp.y) - camY;
        if (y < -30 || y > H + 30) return;
        drawSplat(sp.x, y, Math.max(0, Math.min(0.9, (sp.until - now) / 1400)));
      });

      // Web line to the stuck element, with a little sag when slack.
      if (web) {
        var ay = web.ay - camY;
        var dist = Math.sqrt(Math.pow(hero.x - web.ax, 2) + Math.pow(hero.y - web.ay, 2));
        var sag = Math.max(0, (web.len - dist)) * 0.35;
        ctx.strokeStyle = "rgba(255,255,255,0.95)";
        ctx.lineWidth = 2;
        ctx.shadowColor = "rgba(0,0,0,0.8)";
        ctx.shadowBlur = 5;
        ctx.beginPath();
        ctx.moveTo(web.ax, ay);
        ctx.quadraticCurveTo((web.ax + hero.x) / 2, (ay + hero.y - camY) / 2 + sag,
                             hero.x, hero.y - camY);
        ctx.stroke();
        ctx.shadowBlur = 0;
        drawSplat(web.ax, ay, 1);
      }

      drawHero(now);

      if (flash && now < flash.until) {
        ctx.font = "700 21px monospace";
        ctx.textAlign = "center";
        var tw = ctx.measureText(flash.text).width;
        ctx.fillStyle = "rgba(0,0,0,0.78)";
        pill(W / 2 - tw / 2 - 16, 118, tw + 32, 38, 19);
        ctx.fillStyle = "#64ffda";
        ctx.fillText(flash.text, W / 2, 144);
      }
      if (!over && depth < 420 && !web && !standing) {
        ctx.textAlign = "center";
        ctx.fillStyle = "rgba(0,0,0,0.72)";
        pill(Math.max(10, W / 2 - 215), H * 0.6, Math.min(430, W - 20), 74, 16);
        ctx.fillStyle = "rgba(255,255,255,0.95)";
        ctx.font = "700 23px monospace";
        ctx.fillText("HOLD TO STICK A WEB", W / 2, H * 0.6 + 32);
        ctx.font = "15px monospace";
        ctx.fillStyle = "rgba(255,255,255,0.7)";
        ctx.fillText("webs stick to words, photos & cards — reach the footer", W / 2, H * 0.6 + 56);
      }
    }

    function frame(now) {
      if (!active) return;
      raf = window.requestAnimationFrame(frame);
      var dt = Math.min(0.033, Math.max(0.001, (now - (lastTime || now)) / 1000));
      lastTime = now;
      if (!over) update(dt, now);
      draw(now);
    }

    function sizeCanvas() {
      var dpr = Math.min(2, window.devicePixelRatio || 1);
      W = document.documentElement.clientWidth || window.innerWidth;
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
      overlay.setAttribute("aria-label", "Web-swing game over this page");
      overlay.innerHTML =
        '<canvas class="webswing-canvas"></canvas>' +
        '<div class="webswing-hud">' +
          '<span class="webswing-title">WEB-SWING · THE SITE</span>' +
          '<span class="webswing-score"></span>' +
          '<span class="webswing-best"></span>' +
          '<button type="button" class="webswing-close" aria-label="Close game">✕</button>' +
        '</div>' +
        '<div class="webswing-hint">Hold click / Space / touch — webs stick to words, photos &amp; cards · release to fly · ← → steer · land on elements · ↓ drop · reach the footer · Esc exits</div>' +
        '<div class="webswing-over" hidden>' +
          '<h2 class="webswing-over-title">footer reached! 🕸</h2><p class="webswing-over-text"></p>' +
          '<button type="button" class="btn webswing-retry">swing again</button>' +
          '<p class="webswing-over-hint">or press <kbd>space</kbd></p>' +
        '</div>';
      document.body.appendChild(overlay);
      canvas = overlay.querySelector(".webswing-canvas");
      ctx = canvas.getContext("2d");
      hudScore = overlay.querySelector(".webswing-score");
      hudBest = overlay.querySelector(".webswing-best");
      overPanel = overlay.querySelector(".webswing-over");
      overTitle = overlay.querySelector(".webswing-over-title");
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
        if (canvas.setPointerCapture && e.pointerId !== undefined) {
          try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
        }
        if (over) { reset(); return; }
        var nowTap = performance.now();
        if (nowTap - lastTap < 320) { lastTap = 0; dropWeb(); return; } // double-tap drops
        lastTap = nowTap;
        setHold(true);
      });
      canvas.addEventListener("pointermove", function (e) { pointerX = e.clientX; });
      function up(e) { e.preventDefault(); setHold(false); }
      canvas.addEventListener("pointerup", up);
      canvas.addEventListener("pointercancel", up);
      canvas.addEventListener("contextmenu", function (e) { e.preventDefault(); });
      // The page must not scroll on its own while playing; the game
      // scrolls it to follow the hero.
      overlay.addEventListener("wheel", function (e) { e.preventDefault(); }, { passive: false });
      overlay.addEventListener("touchmove", function (e) { e.preventDefault(); }, { passive: false });
    }

    function start() {
      active = true;
      document.documentElement.classList.add("webswing-on"); // reveals all sections, instant scroll
      buildOverlay();
      sizeCanvas();
      reset();
      toggle.setAttribute("aria-pressed", "true");
      if (toggleLabel) toggleLabel.textContent = "EXIT GAME";
      if (counter) counter.hidden = true;
      if (touch) touch.hidden = false;
      lastTime = 0;
      raf = window.requestAnimationFrame(frame);
      showToast("Swing down the site — stick webs to words & photos, reach the footer!");
      // Lazy photos loading mid-run can shift the page: re-collect anchors.
      document.querySelectorAll("img").forEach(function (img) {
        if (img.dataset.wsBound) return;
        img.dataset.wsBound = "1";
        img.addEventListener("load", function () { if (active && !web) collectAnchors(); });
      });
    }

    function stop() {
      active = false;
      over = false;
      holding = false;
      web = null;
      standing = null;
      keys = { left: false, right: false };
      clearStuck();
      if (raf) window.cancelAnimationFrame(raf);
      raf = null;
      if (overlay) overlay.remove();
      overlay = null;
      canvas = null;
      ctx = null;
      document.documentElement.classList.remove("webswing-on");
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
      else if (key === "ArrowDown" || key === "s" || key === "S") { event.preventDefault(); if (!event.repeat && !over) dropWeb(); }
      else if (key === "ArrowUp") { event.preventDefault(); if (!event.repeat) { if (over) reset(); else setHold(true); } }
      else if (key === " " || key === "w" || key === "W") {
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
        collectAnchors();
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

