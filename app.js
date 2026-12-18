/* ==========================================================================
   Chewii.dev | Dual-Spider Spotlight, Live Workflow Console, Mascot & Free Release
   ========================================================================== */

(() => {
  'use strict';

  /* ------------------------------------------------------------------------
     1. Animated Chewii Spider Mascot (Blink, Hover Wave, Click Hop & Quips)
     ------------------------------------------------------------------------ */
  const SPRITES = {
    idle: 'assets/spider_idle.png',
    blink: 'assets/spider_blink.png',
    wave: 'assets/spider_wave.png',
    chewing: 'assets/spider_chewing.png'
  };

  Object.values(SPRITES).forEach((src) => {
    const img = new Image();
    img.src = src;
  });

  const mascotBtn = document.getElementById('mascotBtn');
  const mascotSprite = document.getElementById('mascotSprite');
  const mascotSpeech = document.getElementById('mascotSpeech');

  const QUIPS = [
    'Ready to build something that actually touches the floor?',
    '100% free and local on your GPU. Zero monthly bills.',
    'Nom nom... chewing through 40,000 Blender triangles.',
    'Interrupt me mid-render — Dart answers side questions in 0.6s.',
    'Eyes on your viewport. No floating chairs on my watch.',
    'I promise not to write "// TODO: finish game" and vanish.',
    'Yes, I have 8 legs. Still faster than cloud queues.'
  ];

  let quipIndex = 0;
  let isHoveringMascot = false;
  let busyTimer = null;

  function setMascotSprite(key) {
    if (mascotSprite && SPRITES[key]) {
      mascotSprite.src = SPRITES[key];
    }
  }

  function sayQuip(text) {
    if (!mascotSpeech) return;
    mascotSpeech.textContent = text;
    mascotSpeech.classList.add('is-pop');
    setTimeout(() => mascotSpeech.classList.remove('is-pop'), 260);
  }

  function playChewMoment(durationMs = 1100) {
    if (busyTimer) clearTimeout(busyTimer);
    setMascotSprite('chewing');
    busyTimer = setTimeout(() => {
      busyTimer = null;
      setMascotSprite(isHoveringMascot ? 'wave' : 'idle');
    }, durationMs);
  }

  setInterval(() => {
    if (isHoveringMascot || busyTimer) return;
    setMascotSprite('blink');
    setTimeout(() => {
      if (!isHoveringMascot && !busyTimer) setMascotSprite('idle');
    }, 170);
  }, 4200);

  if (mascotBtn) {
    mascotBtn.addEventListener('mouseenter', () => {
      isHoveringMascot = true;
      if (!busyTimer) setMascotSprite('wave');
    });

    mascotBtn.addEventListener('mouseleave', () => {
      isHoveringMascot = false;
      if (!busyTimer) setMascotSprite('idle');
    });

    mascotBtn.addEventListener('click', () => {
      quipIndex = (quipIndex + 1) % QUIPS.length;
      sayQuip(QUIPS[quipIndex]);
      mascotBtn.classList.remove('is-hopping');
      void mascotBtn.offsetWidth;
      mascotBtn.classList.add('is-hopping');
      playChewMoment(quipIndex === 2 ? 1500 : 900);
    });
  }

  /* ------------------------------------------------------------------------
     2. Interactive Live Workflow Console (#workflow)
     ------------------------------------------------------------------------ */
  const WF_META = {
    steer: {
      title: 'Chewii Studio · Live Steering & Side-Talk',
      chip: 'AUTO · WEAVER + WARM DART'
    },
    detective: {
      title: 'Chewii Studio · 8-Tool Detective Loop',
      chip: 'VERIFY GATE · SHADOW-GIT ON'
    },
    forge: {
      title: 'Chewii Studio · Blender 5.2 Forge + Vision QA',
      chip: 'FORGEKIT PBR · 768PX AUDIT'
    }
  };

  const studioConsole = document.getElementById('studioConsole');
  const consoleTitle = document.getElementById('consoleTitle');
  const consoleChip = document.getElementById('consoleChip');

  function setWorkflowTab(key) {
    const meta = WF_META[key] || WF_META.steer;
    if (studioConsole) studioConsole.setAttribute('data-mode', key);
    if (consoleTitle) consoleTitle.textContent = meta.title;
    if (consoleChip) consoleChip.textContent = meta.chip;

    document.querySelectorAll('[data-wf]').forEach((btn) => {
      const on = btn.getAttribute('data-wf') === key;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-selected', String(on));
    });
    document.querySelectorAll('[data-wf-pane]').forEach((pane) => {
      pane.classList.toggle('is-active', pane.getAttribute('data-wf-pane') === key);
    });
  }

  document.querySelectorAll('[data-wf]').forEach((btn) => {
    btn.addEventListener('click', () => setWorkflowTab(btn.getAttribute('data-wf') || 'steer'));
  });

  /* ------------------------------------------------------------------------
     3. Dual-Spider Selector (Dart & Weaver ONLY) + Local Free Release Panel
     ------------------------------------------------------------------------ */
  const SPIDERS = {
    weaver: {
      name: 'Chewii Weaver',
      short: 'Weaver 35B Sparse MoE',
      vram: '24 GB+ VRAM / 32 GB Unified',
      bundleSize: '~20.9 GB',
      modelSize: '~20.8 GB',
      files: [
        { name: 'chewii-weaver-35b-moe-Q4_K_M.gguf', size: '19.9 GB', sha: 'SHA256 locks at public CDN release' },
        { name: 'chewii-weaver-mmproj-f16.gguf', size: '0.88 GB', sha: 'Frozen native vision encoder' }
      ]
    },
    dart: {
      name: 'Chewii Dart',
      short: 'Dart 9B Dense',
      vram: '12–16 GB VRAM / Unified',
      bundleSize: '~10.0 GB',
      modelSize: '~9.9 GB',
      files: [
        { name: 'chewii-dart-9b-Q8_0.gguf', size: '9.1 GB', sha: 'SHA256 locks at public CDN release' },
        { name: 'chewii-dart-mmproj-f16.gguf', size: '0.79 GB', sha: 'Frozen native vision encoder' }
      ]
    }
  };

  const HARNESS_FILE = {
    name: 'Chewii-Studio-Setup-win-x64.exe',
    size: '45.2 MB',
    sha: 'Lightweight native desktop harness (Windows & macOS)'
  };

  let selectedSpider = 'weaver';
  let selectedPkg = 'bundle';

  const dlTitle = document.getElementById('dlTitle');
  const dlDesc = document.getElementById('dlDesc');
  const dlBtnLabel = document.getElementById('dlBtnLabel');
  const dlMetaLine = document.getElementById('dlMetaLine');
  const dlQuip = document.getElementById('dlQuip');
  const harnessNote = document.getElementById('harnessNote');

  const SPIDER_QUIPS = {
    dart: 'Zippy 9B daily driver & 0.6s sidekick. Runs smooth on laptops.',
    weaver: 'Flagship 35B MoE brain (~3B active). Your GPU is going to love this.'
  };

  function flashFangTrace(el) {
    if (!el) return;
    el.classList.remove('is-fang-flashing');
    el.classList.add('is-fang-reset');
    void el.offsetWidth;
    el.classList.remove('is-fang-reset');
    el.classList.add('is-fang-flashing');
  }

  function updateDownloadPanel(triggerFang = false) {
    const spider = SPIDERS[selectedSpider] || SPIDERS.weaver;
    if (dlQuip) {
      dlQuip.textContent = SPIDER_QUIPS[selectedSpider] || '';
      dlQuip.hidden = !dlQuip.textContent;
    }

    document.querySelectorAll('[data-spider]').forEach((row) => {
      const key = row.getAttribute('data-spider');
      const isSel = key === selectedSpider;
      row.classList.toggle('is-selected', isSel);
      row.setAttribute('aria-checked', String(isSel));
    });

    const stage = document.getElementById('spiderStage');
    if (stage) stage.setAttribute('data-active', selectedSpider);
    const rosterSplit = document.getElementById('rosterSplit');
    if (rosterSplit) rosterSplit.setAttribute('data-active', selectedSpider);
    const portraitStage = document.getElementById('rosterPortraitStage');
    if (portraitStage) portraitStage.setAttribute('data-active', selectedSpider);

    document.querySelectorAll('[data-portrait]').forEach((unit) => {
      const isMatch = unit.getAttribute('data-portrait') === selectedSpider;
      unit.classList.toggle('is-active', isMatch);
      if (isMatch && triggerFang) flashFangTrace(unit);
    });

    document.querySelectorAll('[data-spider-pick]').forEach((pedestal) => {
      pedestal.classList.toggle('is-active', pedestal.getAttribute('data-spider-pick') === selectedSpider);
    });

    document.querySelectorAll('[data-pkg]').forEach((tab) => {
      const active = tab.getAttribute('data-pkg') === selectedPkg;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', String(active));
    });

    if (harnessNote) harnessNote.hidden = selectedPkg !== 'harness';

    if (selectedPkg === 'bundle') {
      if (dlTitle) dlTitle.textContent = `Chewii Studio + ${spider.name} (Free)`;
      if (dlDesc) dlDesc.innerHTML = `Free local desktop studio, pre-wired Blender 5.2 bridge, ${spider.short} weights, and matching local vision encoder (<code>mmproj</code>).`;
      if (dlBtnLabel) dlBtnLabel.textContent = 'Join Free Waitlist';
      if (dlMetaLine) dlMetaLine.textContent = `$0 forever · Windows & macOS · ${spider.bundleSize}`;
    } else if (selectedPkg === 'harness') {
      if (dlTitle) dlTitle.textContent = 'Chewii Studio Harness Only (Free)';
      if (dlDesc) dlDesc.textContent = 'Just the lightweight native desktop studio (~45 MB). Best if you already downloaded Weaver or Dart weights separately.';
      if (dlBtnLabel) dlBtnLabel.textContent = 'Join Free Waitlist';
      if (dlMetaLine) dlMetaLine.textContent = '$0 forever · Windows & macOS · ~45 MB';
    } else {
      if (dlTitle) dlTitle.textContent = `${spider.name} Weights Only (Free GGUF)`;
      if (dlDesc) dlDesc.innerHTML = `Direct quantized GGUF weights and frozen <code>mmproj</code> vision encoder for creators already running LM Studio or <code>llama.cpp</code>.`;
      if (dlBtnLabel) dlBtnLabel.textContent = 'Notify at Release';
      if (dlMetaLine) dlMetaLine.textContent = `$0 forever · GGUF + mmproj · ${spider.modelSize}`;
    }
  }

  document.querySelectorAll('[data-spider]').forEach((row) => {
    row.addEventListener('click', () => {
      selectedSpider = row.getAttribute('data-spider') || 'weaver';
      updateDownloadPanel(true);
    });
  });

  // Hero Dual-Spider Pedestal interactions (hover fang trace + click selects & syncs!)
  document.querySelectorAll('[data-spider-pick]').forEach((pedestal) => {
    const key = pedestal.getAttribute('data-spider-pick') || 'weaver';
    pedestal.addEventListener('mouseenter', () => flashFangTrace(pedestal));
    pedestal.addEventListener('focus', () => flashFangTrace(pedestal));
    pedestal.addEventListener('mouseleave', () => pedestal.classList.remove('is-fang-flashing'));
    pedestal.addEventListener('click', () => {
      selectedSpider = key;
      updateDownloadPanel(true);
      flashFangTrace(pedestal);
    });
  });

  document.querySelectorAll('[data-pkg]').forEach((tab) => {
    tab.addEventListener('click', () => {
      selectedPkg = tab.getAttribute('data-pkg') || 'bundle';
      updateDownloadPanel(false);
    });
  });

  updateDownloadPanel(false);

  /* ------------------------------------------------------------------------
     4. Inline Free Early-Access Waitlist Handler
     ------------------------------------------------------------------------ */
  const waitlistForm = document.getElementById('waitlistForm');
  const waitlistEmail = document.getElementById('waitlistEmail');
  const waitlistStatus = document.getElementById('waitlistStatus');
  const waitlistSubmitBtn = document.getElementById('waitlistSubmitBtn');

  if (waitlistForm && waitlistEmail && waitlistStatus) {
    waitlistForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = waitlistEmail.value.trim();
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        waitlistStatus.hidden = false;
        waitlistStatus.classList.add('is-error');
        waitlistStatus.textContent = 'Enter a valid email address so Chewii knows where to send your release link.';
        waitlistEmail.focus();
        return;
      }
      waitlistStatus.classList.remove('is-error');
      const prevLabel = dlBtnLabel ? dlBtnLabel.textContent : 'Join Free Waitlist';
      if (waitlistSubmitBtn) waitlistSubmitBtn.disabled = true;
      if (dlBtnLabel) dlBtnLabel.textContent = 'Saving...';

      const spider = SPIDERS[selectedSpider] || SPIDERS.weaver;
      const cfg = window.CHEWII_WAITLIST || {};
      const payload = { email, spider: selectedSpider, pkg: selectedPkg, plan: 'local-free', source: 'home-waitlist' };
      try {
        if (cfg.apiUrl) {
          await fetch(cfg.apiUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
            body: JSON.stringify(payload)
          });
        } else if (cfg.formspreeUrl) {
          await fetch(cfg.formspreeUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
            body: JSON.stringify(payload)
          });
        } else if (cfg.web3formsKey) {
          await fetch('https://api.web3forms.com/submit', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
            body: JSON.stringify({
              access_key: cfg.web3formsKey,
              subject: `New Chewii.dev Free Early Access Signup (${spider.name})`,
              from_name: 'Chewii.dev Waitlist',
              email,
              botcheck: false,
              message: `Email: ${email}\nSpider: ${spider.name}\nPackage: ${selectedPkg}\nSource: chewii.dev home waitlist`
            })
          });
        } else {
          await fetch('/api/waitlist', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
          });
        }
      } catch (_) {}
      try {
        const saved = JSON.parse(localStorage.getItem('chewii_waitlist') || '[]');
        saved.push({ email, spider: selectedSpider, pkg: selectedPkg, plan: 'local-free', at: new Date().toISOString() });
        localStorage.setItem('chewii_waitlist', JSON.stringify(saved.slice(-20)));
      } catch (_) {}

      waitlistStatus.hidden = false;
      waitlistStatus.textContent = 'Spot saved for ' + email + '. One clean ping when ' + spider.name + ' drops.';
      waitlistEmail.value = '';
      if (dlBtnLabel) dlBtnLabel.textContent = 'On the list';
      setTimeout(() => {
        if (waitlistSubmitBtn) waitlistSubmitBtn.disabled = false;
        if (dlBtnLabel) dlBtnLabel.textContent = prevLabel;
      }, 2600);
    });
  }

  /* ------------------------------------------------------------------------
     5. Modals (Free Release Manifest + First-Launch Redirect Preview)
     ------------------------------------------------------------------------ */
  const downloadModal = document.getElementById('downloadModal');
  const firstLaunchModal = document.getElementById('firstLaunchModal');
  const modalPill = document.getElementById('modalPill');
  const modalTitle = document.getElementById('modalTitle');
  const modalDesc = document.getElementById('modalDesc');
  const modalManifest = document.getElementById('modalManifest');
  const modalHw = document.getElementById('modalHw');
  const modalHarnessInline = document.getElementById('modalHarnessInline');

  function closeModals() {
    [downloadModal, firstLaunchModal].forEach((m) => {
      if (!m) return;
      m.classList.remove('is-open');
      m.setAttribute('aria-hidden', 'true');
    });
    document.body.classList.remove('no-scroll');
  }

  function openModal(modal) {
    closeModals();
    if (!modal) return;
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('no-scroll');
  }

  function openDownloadManifestModal() {
    const spider = SPIDERS[selectedSpider] || SPIDERS.weaver;
    let files = [];
    let hw = [];

    if (selectedPkg === 'harness') {
      if (modalPill) modalPill.textContent = 'Free Release · Harness Only';
      if (modalTitle) modalTitle.textContent = 'Chewii Studio Harness';
      if (modalDesc) modalDesc.textContent = 'Public download mirrors are being staged. Exact native desktop installer manifest:';
      files = [HARNESS_FILE];
      hw = ['Windows & macOS', '~45.2 MB installer', '$0 forever'];
      if (modalHarnessInline) modalHarnessInline.hidden = false;
    } else if (selectedPkg === 'bundle') {
      if (modalPill) modalPill.textContent = 'Free Release · Full Bundle';
      if (modalTitle) modalTitle.textContent = `Chewii Studio + ${spider.name}`;
      if (modalDesc) modalDesc.textContent = 'Public download mirrors are being staged. Exact free bundle manifest ready for launch:';
      files = [HARNESS_FILE, ...spider.files];
      hw = ['Windows & macOS', spider.vram, `Total ${spider.bundleSize}`];
      if (modalHarnessInline) modalHarnessInline.hidden = true;
    } else {
      if (modalPill) modalPill.textContent = 'Free Release · GGUF + Vision';
      if (modalTitle) modalTitle.textContent = `${spider.name} (Weights Only)`;
      if (modalDesc) modalDesc.textContent = 'Drop these quantized files straight into Chewii Studio, LM Studio, or llama.cpp:';
      files = [...spider.files];
      hw = ['LM Studio / llama.cpp', spider.vram, `Total ${spider.modelSize}`];
      if (modalHarnessInline) modalHarnessInline.hidden = true;
    }

    if (modalManifest) {
      modalManifest.innerHTML = files
        .map(
          (f) => `
          <div class="manifest-item">
            <div class="manifest-item-top">
              <span class="manifest-name">${f.name}</span>
              <span class="manifest-size">${f.size}</span>
            </div>
            <span class="manifest-sha">${f.sha}</span>
          </div>`
        )
        .join('');
    }

    if (modalHw) {
      modalHw.innerHTML = hw.map((item) => `<span class="hw-chip">${item}</span>`).join('');
    }

    openModal(downloadModal);
  }

  document.getElementById('openDownloadModalBtn')?.addEventListener('click', openDownloadManifestModal);
  document.getElementById('openFirstLaunchBtn')?.addEventListener('click', () => openModal(firstLaunchModal));
  document.getElementById('switchToFirstLaunchBtn')?.addEventListener('click', () => openModal(firstLaunchModal));
  document.getElementById('flGoModelsBtn')?.addEventListener('click', closeModals);
  document.getElementById('flSwitchBundleBtn')?.addEventListener('click', () => {
    selectedPkg = 'bundle';
    updateDownloadPanel(false);
    openDownloadManifestModal();
  });

  document.getElementById('copyManifestBtn')?.addEventListener('click', (e) => {
    const btn = e.currentTarget;
    const lines = Array.from(document.querySelectorAll('.manifest-item')).map((row) => {
      const n = row.querySelector('.manifest-name')?.textContent || '';
      const s = row.querySelector('.manifest-size')?.textContent || '';
      return `${n} (${s})`;
    });
    const payload = `${modalTitle?.textContent || 'Chewii'}\n${lines.join('\n')}`;
    if (navigator.clipboard?.writeText) navigator.clipboard.writeText(payload).catch(() => {});
    btn.textContent = 'Copied';
    setTimeout(() => { btn.textContent = 'Copy manifest'; }, 1600);
  });

  document.querySelectorAll('[data-close-modal]').forEach((btn) => btn.addEventListener('click', closeModals));
  [downloadModal, firstLaunchModal].forEach((m) => {
    m?.addEventListener('click', (e) => {
      if (e.target === m) closeModals();
    });
  });

  /* ------------------------------------------------------------------------
     6. Mobile Menu & Staggered Scroll Reveals
     ------------------------------------------------------------------------ */
  const mobileBtn = document.getElementById('mobileMenuBtn');
  const mobileMenu = document.getElementById('mobileMenu');

  function setMobileMenu(open) {
    if (!mobileBtn || !mobileMenu) return;
    mobileBtn.classList.toggle('is-open', open);
    mobileBtn.setAttribute('aria-expanded', String(open));
    mobileMenu.classList.toggle('is-open', open);
    mobileMenu.setAttribute('aria-hidden', String(!open));
    document.body.classList.toggle('no-scroll', open);
  }

  mobileBtn?.addEventListener('click', () => setMobileMenu(!mobileBtn.classList.contains('is-open')));
  document.querySelectorAll('.mobile-link, .mobile-cta-btn').forEach((a) => a.addEventListener('click', () => setMobileMenu(false)));

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeModals();
      setMobileMenu(false);
    }
  });

  const reveals = document.querySelectorAll('.reveal');
  function revealInViewport() {
    const vh = window.innerHeight || 900;
    reveals.forEach((el) => {
      if (el.classList.contains('is-visible')) return;
      const rect = el.getBoundingClientRect();
      if (rect.top < vh * 1.05 && rect.bottom > -120) {
        el.classList.add('is-visible');
      }
    });
  }
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.02, rootMargin: '0px 0px 80px 0px' }
    );
    reveals.forEach((el) => io.observe(el));
    revealInViewport();
    window.addEventListener('scroll', revealInViewport, { passive: true });
    window.addEventListener('hashchange', () => setTimeout(revealInViewport, 80));
    setTimeout(revealInViewport, 320);
  } else {
    reveals.forEach((el) => el.classList.add('is-visible'));
  }
})();
