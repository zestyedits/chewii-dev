/* ==========================================================================
   Chewii.dev | Silky Orb-Weaver Motion Engine
   - Cross-page silk fade transitions (zero harsh "slap" between Home/Pricing/Sign in)
   - Custom ease-out-expo anchor glide on nav clicks
   - Subtle spring-damped mouse-wheel glide (respects reduced-motion & trackpads)
   - Whisper-thin right-edge spider-silk scroll thread with gliding dewdrop
   - Staggered card unfurl & subtle hero depth parallax
   ========================================================================== */
(() => {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const docEl = document.documentElement;

  /* 1. Page Entrance Unfurl */
  requestAnimationFrame(() => {
    docEl.classList.add('page-ready');
  });

  window.addEventListener('pageshow', () => {
    docEl.classList.remove('page-leaving');
    docEl.classList.add('page-ready');
  });

  /* 2. Whisper-Thin Spider-Silk Scroll Thread + Spring Dewdrop Indicator */
  let silkFill = null;
  let silkBead = null;
  if (!reduceMotion && document.body.scrollHeight > window.innerHeight * 1.15) {
    const rail = document.createElement('div');
    rail.className = 'silk-scroll-rail';
    rail.setAttribute('aria-hidden', 'true');
    rail.innerHTML = '<div class="silk-scroll-line"><div class="silk-scroll-fill"></div><span class="silk-scroll-bead"></span></div>';
    document.body.appendChild(rail);
    silkFill = rail.querySelector('.silk-scroll-fill');
    silkBead = rail.querySelector('.silk-scroll-bead');
  }

  /* 3. Smooth Spring-Interpolated Scroll Engine (Custom Anchor Glide + Silky Mouse Wheel) */
  let targetY = window.scrollY;
  let currentY = window.scrollY;
  let isGliding = false;
  let rafId = null;
  let anchorAnimId = null;

  function maxScrollY() {
    return Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
  }

  function updateVisualScrollEffects(y) {
    const maxY = maxScrollY();
    const prog = maxY > 0 ? Math.min(1, Math.max(0, y / maxY)) : 0;

    if (silkFill && silkBead) {
      const pct = (prog * 100).toFixed(3) + '%';
      silkFill.style.height = pct;
      silkBead.style.top = pct;
    }

    // Gentle 3D depth parallax on the Hero 3-Spider stage
    const stage = document.getElementById('spiderStage');
    if (stage && y < window.innerHeight * 1.15) {
      stage.style.transform = `translate3d(0, ${(y * -0.055).toFixed(1)}px, 0)`;
    }
  }

  // Smooth custom anchor glide (easeOutExpo feel — swift silk zip, velvety landing)
  function glideToY(destY, duration = 860) {
    if (reduceMotion) {
      window.scrollTo(0, destY);
      return;
    }
    if (anchorAnimId) cancelAnimationFrame(anchorAnimId);
    isGliding = false;

    const startY = window.scrollY;
    const clampedDest = Math.min(maxScrollY(), Math.max(0, destY));
    const delta = clampedDest - startY;
    if (Math.abs(delta) < 2) return;

    const t0 = performance.now();
    function step(now) {
      const elapsed = now - t0;
      const t = Math.min(1, elapsed / duration);
      // Quintic-expo silk settle curve
      const ease = t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
      const nextY = startY + delta * ease;
      window.scrollTo(0, nextY);
      currentY = nextY;
      targetY = nextY;
      updateVisualScrollEffects(nextY);
      if (t < 1) {
        anchorAnimId = requestAnimationFrame(step);
      } else {
        anchorAnimId = null;
      }
    }
    anchorAnimId = requestAnimationFrame(step);
  }

  // Silky momentum mouse-wheel loop (desktop stepped wheels only; leaves native trackpads untouched!)
  function runWheelLoop() {
    const diff = targetY - currentY;
    if (Math.abs(diff) < 0.45) {
      currentY = targetY;
      window.scrollTo(0, currentY);
      updateVisualScrollEffects(currentY);
      isGliding = false;
      rafId = null;
      return;
    }
    currentY += diff * 0.135;
    window.scrollTo(0, currentY);
    updateVisualScrollEffects(currentY);
    rafId = requestAnimationFrame(runWheelLoop);
  }

  if (!reduceMotion) {
    window.addEventListener(
      'wheel',
      (e) => {
        // Respect zoom (Ctrl+wheel), horizontal scroll, modals, or scrollable inner panes
        if (e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
        if (document.body.classList.contains('no-scroll')) return;

        // Detect fine pixel trackpad gestures vs classic stepped mouse wheel:
        // Classic mouse wheel sends |deltaY| >= 40 in discrete ticks; give it lush silk inertia!
        const isTrackpad = e.deltaMode === 0 && Math.abs(e.deltaY) < 42;
        if (isTrackpad) return;

        e.preventDefault();
        if (anchorAnimId) {
          cancelAnimationFrame(anchorAnimId);
          anchorAnimId = null;
        }
        if (!isGliding) {
          currentY = window.scrollY;
          targetY = window.scrollY;
        }
        const deltaPx = e.deltaMode === 1 ? e.deltaY * 32 : e.deltaY * 1.05;
        targetY = Math.min(maxScrollY(), Math.max(0, targetY + deltaPx));
        if (!isGliding) {
          isGliding = true;
          rafId = requestAnimationFrame(runWheelLoop);
        }
      },
      { passive: false }
    );

    window.addEventListener(
      'scroll',
      () => {
        if (!isGliding && !anchorAnimId) {
          currentY = window.scrollY;
          targetY = window.scrollY;
          updateVisualScrollEffects(currentY);
        }
      },
      { passive: true }
    );
  }

  updateVisualScrollEffects(window.scrollY);

  /* 4. Intercept Same-Page Anchor Links + Cross-Page Navigation Links (Zero "SLAP"!) */
  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[href]');
    if (!link) return;
    if (link.target === '_blank' || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;

    const rawHref = link.getAttribute('href');
    if (!rawHref || rawHref.startsWith('mailto:') || rawHref.startsWith('tel:')) return;

    const url = new URL(link.href, window.location.href);
    if (url.origin !== window.location.origin) return;

    const samePage =
      url.pathname === window.location.pathname ||
      (url.pathname.endsWith('/index.html') && window.location.pathname.endsWith('/')) ||
      (window.location.pathname.endsWith('/index.html') && url.pathname.endsWith('/'));

    // Same-page hash glide
    if (samePage && url.hash) {
      const target = document.querySelector(url.hash);
      if (target) {
        e.preventDefault();
        const y = url.hash === '#top' ? 0 : target.getBoundingClientRect().top + window.scrollY - 68;
        glideToY(y, 880);
        history.pushState(null, '', url.hash);
        return;
      }
    }

    // Cross-page silk transition (e.g. Home -> Pricing -> Sign in -> Home)
    if (!samePage && !reduceMotion) {
      e.preventDefault();
      docEl.classList.add('page-leaving');
      setTimeout(() => {
        window.location.href = link.href;
      }, 210);
    }
  });

  /* 5. Staggered Silk-Unfurl Reveals Across Grids & Subpage Cards */
  document.querySelectorAll('.highlights-grid .highlight-card, .spider-grid .spider-card, .pricing-grid .price-card, .quick-notes-row .quick-note').forEach((card, idx) => {
    const colIndex = idx % 3;
    card.style.setProperty('--stagger-delay', `${colIndex * 75}ms`);
  });

  // Smooth arrival if landing on a #hash from another page (e.g. Pricing -> index.html#models)
  if (window.location.hash && window.location.hash !== '#top') {
    const target = document.querySelector(window.location.hash);
    if (target && !reduceMotion) {
      setTimeout(() => {
        const y = target.getBoundingClientRect().top + window.scrollY - 68;
        glideToY(y, 760);
      }, 120);
    }
  }
})();
