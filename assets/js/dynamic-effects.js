(function () {
  'use strict';

  var prefersReducedMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function isDarkMode() {
    var root = document.documentElement;
    var mode = root.getAttribute('data-mode') || root.getAttribute('data-bs-theme');
    if (mode === 'dark') return true;
    if (mode === 'light') return false;
    if (document.body) {
      var bg = window.getComputedStyle(document.body).backgroundColor;
      var m = bg && bg.match(/\d+/g);
      if (m && m.length >= 3) {
        var lum = Number(m[0]) * 0.299 + Number(m[1]) * 0.587 + Number(m[2]) * 0.114;
        return lum < 128;
      }
    }
    return !!(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
  }

  /* --------------------------------------------------------------------------
     1. Top Reading Progress Bar
     -------------------------------------------------------------------------- */
  function initReadingProgress() {
    var bar = document.createElement('div');
    bar.className = 'xd-reading-progress';
    bar.setAttribute('aria-hidden', 'true');
    document.body.appendChild(bar);

    var ticking = false;
    function update() {
      ticking = false;
      var doc = document.documentElement;
      var scrollTop = window.scrollY || doc.scrollTop || 0;
      var scrollable = doc.scrollHeight - window.innerHeight;
      if (scrollable <= 120) {
        bar.classList.remove('is-active');
        bar.style.transform = 'scaleX(0)';
        return;
      }
      var ratio = Math.min(1, Math.max(0, scrollTop / scrollable));
      bar.style.transform = 'scaleX(' + ratio.toFixed(4) + ')';
      if (scrollTop > 8) {
        bar.classList.add('is-active');
      } else {
        bar.classList.remove('is-active');
      }
    }

    function requestUpdate() {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(update);
      }
    }

    window.addEventListener('scroll', requestUpdate, { passive: true });
    window.addEventListener('resize', requestUpdate, { passive: true });
    update();
  }

  /* --------------------------------------------------------------------------
     2. Post Card Cursor-Tracking Spotlight
     -------------------------------------------------------------------------- */
  function initCardSpotlight() {
    var cards = document.querySelectorAll('#post-list .card-wrapper');
    for (var i = 0; i < cards.length; i++) {
      (function (card) {
        card.addEventListener(
          'pointermove',
          function (e) {
            var rect = card.getBoundingClientRect();
            card.style.setProperty('--xd-mx', (e.clientX - rect.left).toFixed(1) + 'px');
            card.style.setProperty('--xd-my', (e.clientY - rect.top).toFixed(1) + 'px');
          },
          { passive: true }
        );
      })(cards[i]);
    }
  }

  /* --------------------------------------------------------------------------
     3. Blue Whale Avatar Geometric Bubble Easter Egg
     -------------------------------------------------------------------------- */
  function initWhaleEasterEgg() {
    var avatar = document.getElementById('avatar');
    if (!avatar) return;

    avatar.setAttribute('title', '点我吐个几何泡泡');

    function spawnParticles() {
      var rect = avatar.getBoundingClientRect();
      // Align origin near the whale's water spout inside the circular avatar
      var originX = rect.left + rect.width * 0.45;
      var originY = rect.top + rect.height * 0.24;
      var count = prefersReducedMotion ? 5 : 13;
      var particles = [];

      for (var i = 0; i < count; i++) {
        var el = document.createElement('div');
        el.className = 'xd-bubble-particle';
        var isTriangle = i % 3 === 1;
        var size = isTriangle ? 8 + Math.random() * 6 : 6 + Math.random() * 9;

        if (isTriangle) {
          var stroke = isDarkMode() ? 'rgba(98, 198, 250, 0.82)' : 'rgba(42, 138, 198, 0.78)';
          var fill = isDarkMode() ? 'rgba(98, 198, 250, 0.14)' : 'rgba(42, 138, 198, 0.12)';
          el.innerHTML =
            '<svg width="' +
            size.toFixed(1) +
            '" height="' +
            size.toFixed(1) +
            '" viewBox="0 0 16 16" aria-hidden="true">' +
            '<polygon points="8,1.5 14.8,13.8 1.2,13.8" fill="' +
            fill +
            '" stroke="' +
            stroke +
            '" stroke-width="1.5" stroke-linejoin="round"/></svg>';
        } else {
          el.className += ' xd-bubble-circle';
          el.style.width = size.toFixed(1) + 'px';
          el.style.height = size.toFixed(1) + 'px';
        }

        document.body.appendChild(el);
        var angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.15;
        var speed = 38 + Math.random() * 58;
        particles.push({
          el: el,
          x: originX + (Math.random() - 0.5) * 10 - size / 2,
          y: originY + (Math.random() - 0.5) * 6 - size / 2,
          vx: Math.cos(angle) * speed * 0.55,
          vy: Math.sin(angle) * speed - 22,
          wobbleAmp: 6 + Math.random() * 12,
          wobbleFreq: 3 + Math.random() * 3.5,
          phase: Math.random() * Math.PI * 2,
          rot: Math.random() * 360,
          vRot: (Math.random() - 0.5) * 150,
          life: 0,
          maxLife: 0.95 + Math.random() * 0.55
        });
      }

      var lastTime = performance.now();
      function step(now) {
        var dt = Math.min(0.05, (now - lastTime) / 1000);
        lastTime = now;
        var alive = 0;

        for (var j = 0; j < particles.length; j++) {
          var p = particles[j];
          if (!p.el) continue;
          p.life += dt;
          if (p.life >= p.maxLife) {
            p.el.remove();
            p.el = null;
            continue;
          }
          alive++;
          var t = p.life / p.maxLife;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.vy -= 14 * dt; // gentle buoyancy upward
          p.vx *= 0.985;
          p.rot += p.vRot * dt;

          var wx = Math.sin(p.life * p.wobbleFreq + p.phase) * p.wobbleAmp * t;
          var scale = t < 0.18 ? 0.5 + (t / 0.18) * 0.55 : 1.05 - (t - 0.18) * 0.35;
          var alpha = t < 0.65 ? 0.92 : 0.92 * (1 - (t - 0.65) / 0.35);

          p.el.style.opacity = Math.max(0, alpha).toFixed(3);
          p.el.style.transform =
            'translate3d(' +
            (p.x + wx).toFixed(1) +
            'px,' +
            p.y.toFixed(1) +
            'px,0) scale(' +
            scale.toFixed(3) +
            ') rotate(' +
            p.rot.toFixed(1) +
            'deg)';
        }

        if (alive > 0) {
          window.requestAnimationFrame(step);
        }
      }

      window.requestAnimationFrame(step);
    }

    avatar.addEventListener('click', function (e) {
      e.preventDefault();
      avatar.classList.remove('is-spouting');
      void avatar.offsetWidth;
      avatar.classList.add('is-spouting');
      spawnParticles();
    });
  }

  /* --------------------------------------------------------------------------
     4. Subtle Simplicial Triangle Mesh Canvas (Sidebar + Right Edge Margin)
     -------------------------------------------------------------------------- */
  function createMeshInstance(container, opts) {
    var canvas = document.createElement('canvas');
    canvas.className = 'xd-mesh-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    container.appendChild(canvas);

    var ctx = canvas.getContext('2d');
    if (!ctx) return null;

    var width = 0;
    var height = 0;
    var dpr = 1;
    var nodes = [];
    var pointer = { x: -9999, y: -9999, active: false };

    function rebuildNodes() {
      var area = width * height;
      var targetCount = Math.max(opts.minNodes, Math.min(opts.maxNodes, Math.round(area / opts.densityArea)));
      nodes = [];
      for (var i = 0; i < targetCount; i++) {
        var speed = opts.baseSpeed * (0.55 + Math.random() * 0.9);
        var ang = Math.random() * Math.PI * 2;
        nodes.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: Math.cos(ang) * speed,
          vy: Math.sin(ang) * speed,
          r: 1.15 + Math.random() * 1.15
        });
      }
    }

    function resize() {
      var rect = container.getBoundingClientRect();
      var nextW = Math.round(rect.width);
      var nextH = Math.round(rect.height);
      if (nextW <= 0 || nextH <= 0) {
        width = 0;
        height = 0;
        return;
      }
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      var sizeChanged = Math.abs(nextW - width) > 4 || Math.abs(nextH - height) > 24;
      width = nextW;
      height = nextH;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (sizeChanged || nodes.length === 0) {
        rebuildNodes();
      }
    }

    function updatePointer(clientX, clientY) {
      if (width <= 0 || height <= 0) return;
      var rect = container.getBoundingClientRect();
      var lx = clientX - rect.left;
      var ly = clientY - rect.top;
      if (lx >= -80 && lx <= width + 80 && ly >= -80 && ly <= height + 80) {
        pointer.x = lx;
        pointer.y = ly;
        pointer.active = true;
      } else {
        pointer.active = false;
      }
    }

    function clearPointer() {
      pointer.active = false;
    }

    function stepAndDraw(dark, animate) {
      if (width <= 0 || height <= 0 || (opts.minViewportWidth && window.innerWidth < opts.minViewportWidth)) {
        return;
      }

      ctx.clearRect(0, 0, width, height);

      var n = nodes.length;
      var maxDist = opts.linkDist;
      var maxDistSq = maxDist * maxDist;
      var interactRadius = 125;
      var interactSq = interactRadius * interactRadius;

      var rgb = dark ? '84, 186, 240' : '46, 138, 198';
      var edgeBaseAlpha = (dark ? 0.16 : 0.13) * opts.opacityScale;
      var triBaseAlpha = (dark ? 0.045 : 0.032) * opts.opacityScale;
      var nodeBaseAlpha = (dark ? 0.34 : 0.26) * opts.opacityScale;

      if (animate) {
        for (var i = 0; i < n; i++) {
          var p = nodes[i];
          p.x += p.vx;
          p.y += p.vy;

          if (p.x < -12) p.x = width + 12;
          else if (p.x > width + 12) p.x = -12;
          if (p.y < -12) p.y = height + 12;
          else if (p.y > height + 12) p.y = -12;

          if (pointer.active) {
            var dxp = p.x - pointer.x;
            var dyp = p.y - pointer.y;
            var dSq = dxp * dxp + dyp * dyp;
            if (dSq > 1 && dSq < interactSq) {
              var d = Math.sqrt(dSq);
              var push = ((1 - d / interactRadius) * 0.28);
              p.x += (dxp / d) * push;
              p.y += (dyp / d) * push;
            }
          }
        }
      }

      // Build adjacency for fast simplicial triangle facet shading
      var neighbors = new Array(n);
      for (var a = 0; a < n; a++) neighbors[a] = [];

      ctx.lineWidth = 0.85;
      for (var i1 = 0; i1 < n; i1++) {
        var u = nodes[i1];
        for (var i2 = i1 + 1; i2 < n; i2++) {
          var v = nodes[i2];
          var dx = u.x - v.x;
          var dy = u.y - v.y;
          var distSq = dx * dx + dy * dy;
          if (distSq < maxDistSq) {
            var ratio = 1 - Math.sqrt(distSq) / maxDist;
            neighbors[i1].push({ idx: i2, w: ratio });

            var boost = 1;
            if (pointer.active) {
              var mx = (u.x + v.x) * 0.5 - pointer.x;
              var my = (u.y + v.y) * 0.5 - pointer.y;
              var mSq = mx * mx + my * my;
              if (mSq < interactSq) {
                boost = 1 + (1 - Math.sqrt(mSq) / interactRadius) * 1.15;
              }
            }

            var alpha = Math.min(0.45, edgeBaseAlpha * ratio * boost);
            ctx.strokeStyle = 'rgba(' + rgb + ',' + alpha.toFixed(3) + ')';
            ctx.beginPath();
            ctx.moveTo(u.x, u.y);
            ctx.lineTo(v.x, v.y);
            ctx.stroke();
          }
        }
      }

      // Shade compact triangle facets (2D simplicial mesh aesthetic)
      for (var t1 = 0; t1 < n; t1++) {
        var list = neighbors[t1];
        if (list.length < 2) continue;
        for (var li = 0; li < list.length; li++) {
          var nb1 = list[li];
          for (var lj = li + 1; lj < list.length; lj++) {
            var nb2 = list[lj];
            var p2 = nodes[nb1.idx];
            var p3 = nodes[nb2.idx];
            var d23Sq = (p2.x - p3.x) * (p2.x - p3.x) + (p2.y - p3.y) * (p2.y - p3.y);
            if (d23Sq < maxDistSq) {
              var w23 = 1 - Math.sqrt(d23Sq) / maxDist;
              var triWeight = Math.min(nb1.w, nb2.w, w23);
              var fAlpha = triBaseAlpha * triWeight;
              if (fAlpha > 0.004) {
                ctx.fillStyle = 'rgba(' + rgb + ',' + fAlpha.toFixed(4) + ')';
                ctx.beginPath();
                ctx.moveTo(nodes[t1].x, nodes[t1].y);
                ctx.lineTo(p2.x, p2.y);
                ctx.lineTo(p3.x, p3.y);
                ctx.closePath();
                ctx.fill();
              }
            }
          }
        }
      }

      // Draw mesh vertices
      for (var k = 0; k < n; k++) {
        var nd = nodes[k];
        var nBoost = 1;
        if (pointer.active) {
          var ndx = nd.x - pointer.x;
          var ndy = nd.y - pointer.y;
          var ndSq = ndx * ndx + ndy * ndy;
          if (ndSq < interactSq) {
            nBoost = 1 + (1 - Math.sqrt(ndSq) / interactRadius) * 1.1;
          }
        }
        var vAlpha = Math.min(0.65, nodeBaseAlpha * nBoost);
        ctx.fillStyle = 'rgba(' + rgb + ',' + vAlpha.toFixed(3) + ')';
        ctx.beginPath();
        ctx.arc(nd.x, nd.y, nd.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    resize();
    return {
      resize: resize,
      updatePointer: updatePointer,
      clearPointer: clearPointer,
      stepAndDraw: stepAndDraw
    };
  }

  function initGeometricMeshes() {
    var instances = [];

    var sidebar = document.getElementById('sidebar');
    if (sidebar) {
      var sbWrap = document.createElement('div');
      sbWrap.className = 'xd-sidebar-mesh-wrap';
      sbWrap.setAttribute('aria-hidden', 'true');
      sidebar.insertBefore(sbWrap, sidebar.firstChild);
      var sbMesh = createMeshInstance(sbWrap, {
        minNodes: 16,
        maxNodes: 26,
        densityArea: 9000,
        linkDist: 98,
        baseSpeed: 0.16,
        opacityScale: 1.0,
        minViewportWidth: 0
      });
      if (sbMesh) instances.push(sbMesh);
    }

    var edgeWrap = document.createElement('div');
    edgeWrap.className = 'xd-edge-mesh-wrap';
    edgeWrap.setAttribute('aria-hidden', 'true');
    document.body.appendChild(edgeWrap);
    var edgeMesh = createMeshInstance(edgeWrap, {
      minNodes: 12,
      maxNodes: 20,
      densityArea: 12500,
      linkDist: 108,
      baseSpeed: 0.13,
      opacityScale: 0.72,
      minViewportWidth: 1200
    });
    if (edgeMesh) instances.push(edgeMesh);

    if (instances.length === 0) return;

    var dark = isDarkMode();
    var rafId = null;

    function renderFrame(animate) {
      for (var i = 0; i < instances.length; i++) {
        instances[i].stepAndDraw(dark, animate);
      }
    }

    function loop() {
      renderFrame(true);
      rafId = window.requestAnimationFrame(loop);
    }

    function start() {
      if (prefersReducedMotion) {
        renderFrame(false);
        return;
      }
      if (rafId === null && !document.hidden) {
        rafId = window.requestAnimationFrame(loop);
      }
    }

    function stop() {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    }

    window.addEventListener(
      'pointermove',
      function (e) {
        for (var i = 0; i < instances.length; i++) {
          instances[i].updatePointer(e.clientX, e.clientY);
        }
      },
      { passive: true }
    );

    window.addEventListener('pointerleave', function () {
      for (var i = 0; i < instances.length; i++) {
        instances[i].clearPointer();
      }
    });

    window.addEventListener(
      'resize',
      function () {
        for (var i = 0; i < instances.length; i++) {
          instances[i].resize();
        }
        if (prefersReducedMotion) renderFrame(false);
      },
      { passive: true }
    );

    document.addEventListener('visibilitychange', function () {
      if (document.hidden) stop();
      else start();
    });

    if (window.MutationObserver) {
      var obs = new MutationObserver(function () {
        dark = isDarkMode();
        if (prefersReducedMotion) renderFrame(false);
      });
      obs.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['data-mode', 'data-bs-theme', 'class']
      });
    }

    if (window.matchMedia) {
      var mq = window.matchMedia('(prefers-color-scheme: dark)');
      if (mq.addEventListener) {
        mq.addEventListener('change', function () {
          dark = isDarkMode();
          if (prefersReducedMotion) renderFrame(false);
        });
      }
    }

    start();
  }

  function boot() {
    initReadingProgress();
    initCardSpotlight();
    initWhaleEasterEgg();
    initGeometricMeshes();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
