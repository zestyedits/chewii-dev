/* ==========================================================================
   Chewii.dev | Native MPA View Transitions & Orb-Weaver Motion Engine
   - Zero-flicker native @view-transition choreography (curtain / forward / back)
   - Shared-element title & spider morphing via pageswap + pagereveal
   - rAF-throttled cursor-reactive hairline spotlight for flush architectural grids
   - Reusable spring-sliding tab pill indicator
   - Subtle spring-damped wheel glide & whisper-thin right-edge silk scroll thread
   ========================================================================== */
(() => {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const supportsMpaVT = 'onpagereveal' in window;
  const docEl = document.documentElement;

  const PAGE_RANK = {
    index: 0,
    workflow: 1,
    harness: 2,
    spiders: 3,
    specs: 4,
    signin: 5
  };

  function getPageKey(pathname) {
    const clean = (pathname || '/').replace(/\/+$/, '').toLowerCase();
    if (!clean || clean === '' || clean.endsWith('/index.html') || clean === '/index') return 'index';
    const seg = clean.split('/').pop().replace(/\.html$/, '');
    return Object.prototype.hasOwnProperty.call(PAGE_RANK, seg) ? seg : 'index';
  }

  const currentPageKey = getPageKey(window.location.pathname);

  /* 1. Native Cross-Document View Transition Choreography */
  if (!reduceMotion && supportsMpaVT) {
    window.addEventListener('pagereveal', (e) => {
      docEl.classList.remove('page-leaving');
      docEl.classList.add('page-ready');
      if (!e.viewTransition) return;

      docEl.classList.add('vt-active');

      const activation = window.navigation && window.navigation.activation;
      let prevKey = null;
      try {
        if (activation && activation.from && activation.from.url) {
          prevKey = getPageKey(new URL(activation.from.url).pathname);
        } else {
          prevKey = sessionStorage.getItem('cw_prev_page');
        }
      } catch (_) {}

      const navType = activation && activation.navigationType;
      const fromRank = prevKey && prevKey in PAGE_RANK ? PAGE_RANK[prevKey] : null;
      const toRank = PAGE_RANK[currentPageKey];

      if (navType === 'traverse') {
        e.viewTransition.types.add('back');
      } else if (prevKey === 'index' && currentPageKey !== 'index') {
        e.viewTransition.types.add('curtain');
      } else if (currentPageKey === 'index' && prevKey && prevKey !== 'index') {
        e.viewTransition.types.add('back');
      } else if (fromRank !== null && toRank > fromRank) {
        e.viewTransition.types.add('forward');
      } else if (fromRank !== null && toRank < fromRank) {
        e.viewTransition.types.add('back');
      }

      e.viewTransition.finished.finally(() => {
        docEl.classList.remove('vt-active');
      });
    });

    window.addEventListener('pageswap', () => {
      try {
        sessionStorage.setItem('cw_prev_page', currentPageKey);
      } catch (_) {}
    });
  }

  /* Fallback Entrance Unfurl */
  requestAnimationFrame(() => {
    docEl.classList.add('page-ready');
  });

  window.addEventListener('pageshow', () => {
    docEl.classList.remove('page-leaving');
    docEl.classList.add('page-ready');
  });

  /* 2. Whisper-Thin Spider-Silk Scroll Thread + Gliding Dewdrop */
  let silkFill = null;
  let silkBead = null;

  function setupSilkRail() {
    if (reduceMotion) return;
    if (document.querySelector('.silk-scroll-rail')) return;
    if (document.body.scrollHeight <= window.innerHeight * 1.15) return;

    const rail = document.createElement('div');
    rail.className = 'silk-scroll-rail';
    rail.setAttribute('aria-hidden', 'true');
    rail.innerHTML =
      '<div class="silk-scroll-line"><div class="silk-scroll-fill"></div><span class="silk-scroll-bead"></span></div>';
    document.body.appendChild(rail);
    silkFill = rail.querySelector('.silk-scroll-fill');
    silkBead = rail.querySelector('.silk-scroll-bead');
  }
  setupSilkRail();

  /* 3. Smooth Spring-Interpolated Scroll Engine */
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

    const stage = document.getElementById('spiderStage');
    if (stage && !reduceMotion && y < window.innerHeight * 1.15) {
      stage.style.transform = `translate3d(0, ${(y * -0.04).toFixed(1)}px, 0)`;
    }
  }

  function glideToY(destY, duration = 780) {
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
    currentY += diff * 0.14;
    window.scrollTo(0, currentY);
    updateVisualScrollEffects(currentY);
    rafId = requestAnimationFrame(runWheelLoop);
  }

  if (!reduceMotion) {
    window.addEventListener(
      'wheel',
      (e) => {
        if (e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
        if (document.body.classList.contains('no-scroll')) return;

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
        const deltaPx = e.deltaMode === 1 ? e.deltaY * 32 : e.deltaY * 1.04;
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

  /* 4. Intercept Same-Page Anchors + Tag Shared View-Transition Elements */
  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[href]');
    if (!link) return;
    if (link.target === '_blank' || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;

    const rawHref = link.getAttribute('href');
    if (!rawHref || rawHref.startsWith('mailto:') || rawHref.startsWith('tel:')) return;

    const url = new URL(link.href, window.location.href);
    if (url.origin !== window.location.origin) return;

    const destKey = getPageKey(url.pathname);
    const samePage = destKey === currentPageKey;

    if (samePage && url.hash) {
      const target = document.querySelector(url.hash);
      if (target) {
        e.preventDefault();
        const y = url.hash === '#top' ? 0 : target.getBoundingClientRect().top + window.scrollY - 76;
        glideToY(y, 780);
        history.pushState(null, '', url.hash);
        return;
      }
    }

    if (!samePage) {
      try {
        sessionStorage.setItem('cw_prev_page', currentPageKey);
      } catch (_) {}

      if (!reduceMotion && supportsMpaVT) {
        // Guarantee at most ONE element carries view-transition-name: page-title on the outgoing document
        document.querySelectorAll('[data-vt-stamped]').forEach((el) => {
          el.style.viewTransitionName = '';
          el.removeAttribute('data-vt-stamped');
        });
        const vtTitle = link.querySelector('[data-vt-title]') || (link.hasAttribute('data-vt-title') ? link : null);
        if (vtTitle) {
          document.querySelectorAll('.page-hero-title').forEach((h) => {
            if (h !== vtTitle) h.style.viewTransitionName = 'none';
          });
          vtTitle.style.viewTransitionName = 'page-title';
          vtTitle.setAttribute('data-vt-stamped', '1');
        }
        // Let native MPA @view-transition navigate instantaneously with zero artificial timeout!
        return;
      }

      if (!reduceMotion) {
        e.preventDefault();
        docEl.classList.add('page-leaving');
        setTimeout(() => {
          window.location.href = link.href;
        }, 185);
      }
    }
  });

  /* 5. rAF-Throttled Cursor Spotlight on Flush Hairline Surfaces */
  if (finePointer && !reduceMotion) {
    document.querySelectorAll('.spotlight-surface').forEach((surface) => {
      let pending = false;
      let lastX = 0;
      let lastY = 0;

      surface.addEventListener(
        'pointermove',
        (ev) => {
          const rect = surface.getBoundingClientRect();
          lastX = ev.clientX - rect.left;
          lastY = ev.clientY - rect.top;
          if (!pending) {
            pending = true;
            requestAnimationFrame(() => {
              surface.style.setProperty('--mx', `${lastX.toFixed(1)}px`);
              surface.style.setProperty('--my', `${lastY.toFixed(1)}px`);
              pending = false;
            });
          }
        },
        { passive: true }
      );
    });
  }

  /* 6. Reusable Spring-Sliding Indicator for .spring-tabs */
  function positionSpringPill(group) {
    const pill = group.querySelector('.spring-pill');
    const active = group.querySelector('[data-spring-tab].is-active');
    if (!pill || !active) return;
    pill.style.width = `${active.offsetWidth}px`;
    pill.style.transform = `translate3d(${active.offsetLeft}px, 0, 0)`;
    pill.style.opacity = '1';
  }

  const springGroups = Array.from(document.querySelectorAll('.spring-tabs'));
  springGroups.forEach((group) => {
    positionSpringPill(group);
    group.addEventListener('click', (ev) => {
      const btn = ev.target.closest('[data-spring-tab]');
      if (!btn || !group.contains(btn)) return;
      requestAnimationFrame(() => positionSpringPill(group));
    });
  });

  if (springGroups.length) {
    const repositionAll = () => springGroups.forEach(positionSpringPill);
    window.addEventListener('resize', repositionAll, { passive: true });
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(repositionAll).catch(() => {});
    }
    setTimeout(repositionAll, 140);
  }

  // Expose helper so app.js can sync pills after programmatic tab switches
  window.chewiiSyncSpringPills = () => springGroups.forEach(positionSpringPill);

  /* 7. Staggered Reveal Delays for Hairline Grids */
  document.querySelectorAll('.hairline-grid > *, .chapter-index > *').forEach((item, idx) => {
    item.style.setProperty('--stagger-delay', `${Math.min(idx, 5) * 55}ms`);
  });

  if (window.location.hash && window.location.hash !== '#top') {
    const target = document.querySelector(window.location.hash);
    if (target && !reduceMotion) {
      setTimeout(() => {
        const y = target.getBoundingClientRect().top + window.scrollY - 76;
        glideToY(y, 700);
      }, 120);
    }
  }
})();
