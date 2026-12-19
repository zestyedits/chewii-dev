// Pointer effects, reading progress and tab indicators. Navigation stays native.
(() => {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const docEl = document.documentElement;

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

  // Browser-native scrolling keeps scroll containers, anchors and focus in sync.
  if (silkFill && silkBead) {
    function updateRail() {
      const max = docEl.scrollHeight - innerHeight;
      const pct = max > 0 ? Math.min(100, Math.max(0, 100 * scrollY / max)) : 0;
      silkFill.style.height = silkBead.style.top = pct + '%';
    }
    updateRail();
    window.addEventListener('scroll', updateRail, { passive: true });
    window.addEventListener('resize', updateRail);
  }

  const habitat = document.querySelector('.habitat');
  if (habitat && finePointer && !reduceMotion) {
    habitat.addEventListener('pointermove', event => {
      const rect = habitat.getBoundingClientRect();
      habitat.style.setProperty('--dx', ((event.clientX - rect.left) / rect.width - .5) * 18 + 'px');
      habitat.style.setProperty('--dy', ((event.clientY - rect.top) / rect.height - .5) * 14 + 'px');
    });
    habitat.addEventListener('pointerleave', () => {
      habitat.style.removeProperty('--dx');
      habitat.style.removeProperty('--dy');
    });
  }

  /* rAF-Throttled Cursor Spotlight on Flush Hairline Surfaces */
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

  /* Reusable Spring-Sliding Indicator for .spring-tabs */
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

  }

  // Expose helper so app.js can sync pills after programmatic tab switches
  window.chewiiSyncSpringPills = () => springGroups.forEach(positionSpringPill);

  /* Staggered Reveal Delays for Hairline Grids */
  document.querySelectorAll('.hairline-grid > *, .chapter-index > *').forEach((item, idx) => {
    item.style.setProperty('--stagger-delay', `${Math.min(idx, 5) * 55}ms`);
  });

})();
