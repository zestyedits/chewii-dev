/* ==========================================================================
   Chewii.dev | Playful Mascot, Real Render Showcase, Comparison & Downloads
   ========================================================================== */

(() => {
  'use strict';

  /* ------------------------------------------------------------------------
     1. Animated Chewii Spider Mascot (Blink, Hover Wave, Click Hop & Lines)
     ------------------------------------------------------------------------ */
  const SPRITES = {
    idle: 'assets/spider_idle.png',
    blink: 'assets/spider_blink.png',
    wave: 'assets/spider_wave.png',
    chewing: 'assets/spider_chewing.png'
  };

  // Preload sprites so swaps never flicker
  Object.values(SPRITES).forEach((src) => {
    const img = new Image();
    img.src = src;
  });

  const mascotBtn = document.getElementById('mascotBtn');
  const mascotSprite = document.getElementById('mascotSprite');
  const mascotSpeech = document.getElementById('mascotSpeech');

  const QUIPS = [
    'Hey! Ready to build something that actually touches the floor?',
    '100% local on your GPU. Your cloud bill can cry about it.',
    'Nom nom... chewing through 40,000 Blender triangles.',
    'Zero API tokens harmed in the making of this scene.',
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

  // Natural periodic blink when idle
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
     2. Unified Spider Selector + Early Access Waitlist + Release Preview Modal
     ------------------------------------------------------------------------ */
  const SPIDERS = {
    weaver: {
      name: 'Chewii Weaver',
      short: 'Weaver 35B MoE',
      vram: '24 GB+ VRAM / 32 GB Unified',
      bundleSize: '~20.9 GB',
      modelSize: '~20.8 GB',
      files: [
        { name: 'chewii-weaver-35b-moe-Q4_K_M.gguf', size: '19.9 GB', sha: 'SHA256 locks at public CDN release' },
        { name: 'chewii-weaver-mmproj-f16.gguf', size: '0.88 GB', sha: 'Frozen local vision encoder' }
      ]
    },
    dart: {
      name: 'Chewii Dart',
      short: 'Dart 9B',
      vram: '12–16 GB VRAM',
      bundleSize: '~10.0 GB',
      modelSize: '~9.9 GB',
      files: [
        { name: 'chewii-dart-9b-Q8_0.gguf', size: '9.1 GB', sha: 'SHA256 locks at public CDN release' },
        { name: 'chewii-dart-mmproj-f16.gguf', size: '0.79 GB', sha: 'Frozen local vision encoder' }
      ]
    },
    goliath: {
      name: 'Chewii Goliath',
      short: 'Goliath · Coming Soon',
      vram: 'Multi-GPU / 64 GB+ Workstation',
      bundleSize: 'Upcoming',
      modelSize: 'Upcoming',
      files: [
        { name: 'chewii-goliath-frontier-Q4_K_M.gguf', size: 'In Training', sha: 'Workstation frontier tier (coming soon)' },
        { name: 'chewii-goliath-mmproj-f16.gguf', size: 'In Eval', sha: 'Frozen local vision encoder' }
      ]
    }
  };

  const HARNESS_FILE = {
    name: 'Chewii-Studio-Setup-1.0.0-win-x64.exe',
    size: '45.2 MB',
    sha: 'Lightweight Windows desktop installer'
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
    dart: 'Zippy little 9B daily driver. Zero chill, zero cloud bills.',
    weaver: 'Flagship 3D brain. Your GPU is gonna love this.',
    goliath: 'Big boss energy. Lifting weights in the cloud right now.'
  };

  function updateDownloadPanel() {
    const spider = SPIDERS[selectedSpider];
    if (dlQuip) {
      dlQuip.textContent = selectedPkg === 'cloud'
        ? 'No 20 GB downloads. Same desktop app, zero VRAM panic.'
        : (SPIDER_QUIPS[selectedSpider] || '');
    }

    document.querySelectorAll('[data-spider]').forEach((card) => {
      const key = card.getAttribute('data-spider');
      const isSel = key === selectedSpider;
      card.classList.toggle('is-selected', isSel);
      card.setAttribute('aria-checked', String(isSel));
      const checkEl = card.querySelector('.spider-check');
      if (checkEl) {
        if (key === 'goliath') checkEl.textContent = isSel ? 'Selected' : 'View Spec';
        else checkEl.textContent = isSel ? 'Selected' : 'Select';
      }
    });

    const stage = document.getElementById('spiderStage');
    if (stage) stage.setAttribute('data-active', selectedSpider);
    const rosterSplit = document.getElementById('rosterSplit');
    if (rosterSplit) rosterSplit.setAttribute('data-active', selectedSpider);
    const portraitStage = document.getElementById('rosterPortraitStage');
    if (portraitStage) portraitStage.setAttribute('data-active', selectedSpider);
    document.querySelectorAll('[data-portrait]').forEach((img) => {
      img.classList.toggle('is-active', img.getAttribute('data-portrait') === selectedSpider);
    });
    document.querySelectorAll('[data-spider-pick]').forEach((zone) => {
      zone.classList.toggle('is-active', zone.getAttribute('data-spider-pick') === selectedSpider);
    });

    document.querySelectorAll('[data-pkg]').forEach((tab) => {
      const active = tab.getAttribute('data-pkg') === selectedPkg;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', String(active));
    });

    if (harnessNote) harnessNote.hidden = selectedPkg !== 'harness';

    if (selectedPkg === 'cloud') {
      if (dlTitle) dlTitle.textContent = 'Chewii Studio + Chewii Cloud (Coming Soon)';
      if (dlDesc) dlDesc.innerHTML = 'Same lightweight desktop app (~45 MB), zero 20 GB weight downloads. Sign in with <code>chewii.dev</code> to stream hosted <strong>Weaver</strong> &amp; cloud-exclusive <strong>Goliath</strong> from any laptop while Blender 5.2 runs locally.';
      if (dlBtnLabel) dlBtnLabel.textContent = 'Reserve Cloud';
      if (dlMetaLine) dlMetaLine.textContent = 'Coming soon · Any laptop · Zero VRAM limits';
      return;
    }

    if (selectedSpider === 'goliath' && selectedPkg !== 'harness') {
      if (dlTitle) dlTitle.textContent = 'Chewii Goliath (Cloud Exclusive · Coming Soon)';
      if (dlDesc) dlDesc.innerHTML = 'Our massive multi-pass frontier tier lives in <strong>Chewii Cloud</strong> so you never need a $30k multi-GPU rig at home. Reserve early access below or check out free local <strong>Weaver</strong> / <strong>Dart</strong>.';
      if (dlBtnLabel) dlBtnLabel.textContent = 'Reserve Goliath';
      if (dlMetaLine) dlMetaLine.textContent = 'Coming soon · Chewii Cloud Pro · Multi-pass worlds';
      return;
    }

    if (selectedPkg === 'bundle') {
      if (dlTitle) dlTitle.textContent = `Chewii Studio + ${spider.name} (Coming Soon)`;
      if (dlDesc) dlDesc.innerHTML = `Free local desktop app, pre-wired Blender 5.2 bridge, ${spider.short} weights, and matching local vision encoder (<code>mmproj</code>).`;
      if (dlBtnLabel) dlBtnLabel.textContent = 'Join Early Access';
      if (dlMetaLine) dlMetaLine.textContent = `Coming soon · Windows & macOS · ${spider.bundleSize}`;
    } else if (selectedPkg === 'harness') {
      if (dlTitle) dlTitle.textContent = 'Chewii Studio Harness Only (Coming Soon)';
      if (dlDesc) dlDesc.textContent = 'Just the lightweight native desktop app (~45 MB). Best if you already grabbed Weaver or Dart weights separately.';
      if (dlBtnLabel) dlBtnLabel.textContent = 'Join Early Access';
      if (dlMetaLine) dlMetaLine.textContent = 'Coming soon · Windows & macOS · ~45 MB';
    } else {
      if (dlTitle) dlTitle.textContent = `${spider.name} Weights Only (Coming Soon)`;
      if (dlDesc) dlDesc.innerHTML = `Direct quantized GGUF weights and frozen <code>mmproj</code> vision adapter for creators already running LM Studio or <code>llama.cpp</code>.`;
      if (dlBtnLabel) dlBtnLabel.textContent = 'Notify at Release';
      if (dlMetaLine) dlMetaLine.textContent = `Coming soon · GGUF + mmproj · ${spider.modelSize}`;
    }
  }

  document.querySelectorAll('[data-spider]').forEach((card) => {
    card.addEventListener('click', () => {
      selectedSpider = card.getAttribute('data-spider') || 'weaver';
      updateDownloadPanel();

    });
  });

  const spiderStageEl = document.getElementById('spiderStage');
  document.querySelectorAll('[data-spider-pick]').forEach((zone) => {
    const key = zone.getAttribute('data-spider-pick') || 'weaver';
    zone.addEventListener('click', () => {
      selectedSpider = key;
      updateDownloadPanel();

    });
    zone.addEventListener('mouseenter', () => {
      if (spiderStageEl) spiderStageEl.setAttribute('data-hover', key);
    });
    zone.addEventListener('mouseleave', () => {
      if (spiderStageEl && spiderStageEl.getAttribute('data-hover') === key) {
        spiderStageEl.removeAttribute('data-hover');
      }
    });
    zone.addEventListener('focus', () => {
      if (spiderStageEl) spiderStageEl.setAttribute('data-hover', key);
    });
    zone.addEventListener('blur', () => {
      if (spiderStageEl && spiderStageEl.getAttribute('data-hover') === key) {
        spiderStageEl.removeAttribute('data-hover');
      }
    });
  });

  document.querySelectorAll('[data-pkg]').forEach((tab) => {
    tab.addEventListener('click', () => {
      selectedPkg = tab.getAttribute('data-pkg') || 'bundle';
      updateDownloadPanel();

    });
  });

  updateDownloadPanel();



  /* Inline Early-Access Waitlist Handler (Cloudflare Pages /api/waitlist + static preview fallback) */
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
        waitlistStatus.textContent = 'Drop a valid email so Chewii knows where to send your invite.';
        waitlistEmail.focus();
        return;
      }
      waitlistStatus.classList.remove('is-error');
      const prevLabel = dlBtnLabel ? dlBtnLabel.textContent : 'Join Early Access';
      if (waitlistSubmitBtn) waitlistSubmitBtn.disabled = true;
      if (dlBtnLabel) dlBtnLabel.textContent = 'Saving...';

      const plan = selectedSpider === 'goliath' ? 'goliath' : (selectedPkg === 'cloud' ? 'cloud' : 'local');
      const cfg = window.CHEWII_WAITLIST || {};
      const payload = { email, spider: selectedSpider, pkg: selectedPkg, plan, source: 'home-waitlist' };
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
              subject: `New Chewii.dev Waitlist Signup (${SPIDERS[selectedSpider].name})`,
              from_name: 'Chewii.dev Waitlist',
              email,
              botcheck: false,
              message: `Email: ${email}\nSpider: ${SPIDERS[selectedSpider].name}\nPackage: ${selectedPkg}\nTier: ${plan}\nSource: chewii.dev home waitlist`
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
        saved.push({ email, spider: selectedSpider, pkg: selectedPkg, plan, at: new Date().toISOString() });
        localStorage.setItem('chewii_waitlist', JSON.stringify(saved.slice(-20)));
      } catch (_) {}

      waitlistStatus.hidden = false;
      waitlistStatus.textContent = 'Spot saved for ' + email + '. One clean ping when ' + SPIDERS[selectedSpider].name + ' drops.';
      waitlistEmail.value = '';
      if (dlBtnLabel) dlBtnLabel.textContent = 'On the list ✓';
      setTimeout(() => {
        if (waitlistSubmitBtn) waitlistSubmitBtn.disabled = false;
        if (dlBtnLabel) dlBtnLabel.textContent = prevLabel;
      }, 2600);
    });
  }

  /* ------------------------------------------------------------------------
     5. Modals (Honest Release Preview + First-Launch Redirect Simulation)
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
    const spider = SPIDERS[selectedSpider];
    let files = [];
    let hw = [];

    if (selectedPkg === 'cloud') {
      if (modalPill) modalPill.textContent = 'Chewii Cloud · Upcoming Tier';
      if (modalTitle) modalTitle.textContent = 'Chewii Studio + Chewii Cloud';
      if (modalDesc) modalDesc.textContent = 'Install the exact same 45 MB desktop app and toggle Chewii Cloud whenever you want laptop-friendly Weaver or cloud-exclusive Goliath.';
      files = [
        HARNESS_FILE,
        { name: 'api.chewii.dev · Hosted Weaver 3.0', size: 'Cloud MoE', sha: '1M context · Zero local VRAM required' },
        { name: 'api.chewii.dev · Hosted Goliath', size: 'Cloud Pro', sha: 'Multi-pass 3D & full-world pipeline' }
      ];
      hw = ['Runs on any laptop', 'Local Blender 5.2 for 3D', 'Optional monthly plan'];
      if (modalHarnessInline) modalHarnessInline.hidden = true;
    } else if (selectedPkg === 'harness') {
      if (modalPill) modalPill.textContent = 'Release Preview · Harness Only';
      if (modalTitle) modalTitle.textContent = 'Chewii Studio Harness (Windows)';
      if (modalDesc) modalDesc.textContent = 'Public download mirrors are being staged. Here is the exact desktop installer manifest.';
      files = [HARNESS_FILE];
      hw = ['Windows 10/11 x64', '~45.2 MB installer', 'Pairs with Weaver or Dart'];
      if (modalHarnessInline) modalHarnessInline.hidden = false;
    } else if (selectedSpider === 'goliath') {
      if (modalPill) modalPill.textContent = 'Roadmap Preview · Coming Soon';
      if (modalTitle) modalTitle.textContent = 'Chewii Goliath (Workstation Spec)';
      if (modalDesc) modalDesc.textContent = 'Goliath is currently in training and visual evaluation. Planned release files and target hardware:';
      files = [...spider.files];
      hw = [spider.vram, 'GGUF + mmproj', 'Upcoming Release'];
      if (modalHarnessInline) modalHarnessInline.hidden = true;
    } else if (selectedPkg === 'bundle') {
      if (modalPill) modalPill.textContent = 'Release Preview · Full Bundle';
      if (modalTitle) modalTitle.textContent = `Chewii Studio + ${spider.name}`;
      if (modalDesc) modalDesc.textContent = 'Public download mirrors are being staged. Here is the exact bundle manifest ready for launch:';
      files = [HARNESS_FILE, ...spider.files];
      hw = ['Windows 10/11 x64', spider.vram, `Total ${spider.bundleSize}`];
      if (modalHarnessInline) modalHarnessInline.hidden = true;
    } else {
      if (modalPill) modalPill.textContent = 'Release Preview · GGUF + Vision';
      if (modalTitle) modalTitle.textContent = `${spider.name} (Weights Only)`;
      if (modalDesc) modalDesc.textContent = 'Public download mirrors are being staged. Drop these files straight into LM Studio or llama.cpp:';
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
    updateDownloadPanel();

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
    btn.textContent = 'Copied ✓';
    setTimeout(() => { btn.textContent = 'Copy manifest'; }, 1600);
  });

  document.querySelectorAll('[data-close-modal]').forEach((btn) => btn.addEventListener('click', closeModals));
  [downloadModal, firstLaunchModal].forEach((m) => {
    m?.addEventListener('click', (e) => {
      if (e.target === m) closeModals();
    });
  });

  /* ------------------------------------------------------------------------
     6. Mobile Menu & Subtle Scroll Reveals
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
      { threshold: 0.1 }
    );
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('is-visible'));
  }
})();
