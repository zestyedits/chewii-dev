// Tab indicators. Navigation stays native.
(() => {
  'use strict';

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
})();
