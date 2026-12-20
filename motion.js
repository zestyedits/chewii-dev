// Pointer effects, reveals and tab indicators. Navigation stays native.
(() => {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  // Follow the pointer within each directory link.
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

  /* Stagger the tools and directory links */
  document.querySelectorAll('.tool-grid > *, .chapter-index > *').forEach((item, idx) => {
    item.style.setProperty('--stagger-delay', `${Math.min(idx, 5) * 55}ms`);
  });

})();
