/* ==========================================================================
   Chewii.dev | Multi-Page Interactions (Home, Workflow, Studio, Spiders, Specs)
   Page-safe & defensive: runs cleanly across every page with zero errors.
   ========================================================================== */

(() => {
  'use strict';

  /* ------------------------------------------------------------------------
     1. Mobile Menu Drawer (Shared Across All Pages)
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

  mobileBtn?.addEventListener('click', () => {
    setMobileMenu(!mobileBtn.classList.contains('is-open'));
  });
  document.querySelectorAll('.mobile-link, .mobile-cta-btn').forEach((a) => {
    a.addEventListener('click', () => setMobileMenu(false));
  });

  /* ------------------------------------------------------------------------
     2. Animated Chewii Spider Mascot (Studio Page)
     ------------------------------------------------------------------------ */
  const mascotBtn = document.getElementById('mascotBtn');
  const mascotSprite = document.getElementById('mascotSprite');
  const mascotSpeech = document.getElementById('mascotSpeech');

  if (mascotBtn && mascotSprite) {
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

    const QUIPS = [
      'Ready to build something that actually touches the floor?',
      'Free forever on your own machine. No subscription traps.',
      'Nom nom... chewing through 40,000 Blender triangles.',
      'Got a random thought mid-render? Interrupt me — Dart answers in under a second.',
      'Yes, I check all four angles with my own eyes. No floating chairs.',
      'I promise not to write "// TODO: finish game" and disappear.',
      'New to local AI? Zero judgment — I have eight legs and still trip sometimes.'
    ];

    let quipIndex = 0;
    let isHoveringMascot = false;
    let busyTimer = null;

    const setMascotSprite = (key) => {
      if (SPRITES[key]) mascotSprite.src = SPRITES[key];
    };

    const sayQuip = (text) => {
      if (!mascotSpeech) return;
      mascotSpeech.textContent = text;
      mascotSpeech.classList.add('is-pop');
      setTimeout(() => mascotSpeech.classList.remove('is-pop'), 260);
    };

    const playChewMoment = (durationMs = 1050) => {
      if (busyTimer) clearTimeout(busyTimer);
      setMascotSprite('chewing');
      busyTimer = setTimeout(() => {
        busyTimer = null;
        setMascotSprite(isHoveringMascot ? 'wave' : 'idle');
      }, durationMs);
    };

    setInterval(() => {
      if (isHoveringMascot || busyTimer) return;
      setMascotSprite('blink');
      setTimeout(() => {
        if (!isHoveringMascot && !busyTimer) setMascotSprite('idle');
      }, 170);
    }, 4300);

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
      playChewMoment(quipIndex === 2 ? 1450 : 900);
    });
  }

  /* ------------------------------------------------------------------------
     3. Fang Glow Pulse Helper + Home Dual-Spider Stage Sync
     ------------------------------------------------------------------------ */
  function flashFangTrace(el) {
    if (!el) return;
    el.classList.remove('is-fang-flashing');
    el.classList.add('is-fang-reset');
    void el.offsetWidth;
    el.classList.remove('is-fang-reset');
    el.classList.add('is-fang-flashing');
  }

  const homeStage = document.getElementById('spiderStage');
  const homeStageHint = document.getElementById('homeStageHint');
  const homeStageLink = document.getElementById('homeStageLink');

  if (homeStage) {
    const HOME_HINTS = {
      dart: {
        text: 'Dart is picked — quick, friendly laptop & Mac buddy.',
        href: 'spiders.html?spider=dart',
        cta: 'See if Dart fits your computer'
      },
      weaver: {
        text: 'Weaver is picked — the heavy-duty studio brain for 3D & code.',
        href: 'spiders.html?spider=weaver',
        cta: 'See if Weaver fits your computer'
      }
    };

    const setHomeActive = (key, flashEl) => {
      const k = key === 'dart' ? 'dart' : 'weaver';
      homeStage.setAttribute('data-active', k);
      homeStage.querySelectorAll('[data-spider-pick]').forEach((ped) => {
        ped.classList.toggle('is-active', ped.getAttribute('data-spider-pick') === k);
      });
      if (homeStageHint) homeStageHint.textContent = HOME_HINTS[k].text;
      if (homeStageLink) {
        homeStageLink.href = HOME_HINTS[k].href;
        const lbl = homeStageLink.querySelector('span');
        if (lbl) lbl.textContent = HOME_HINTS[k].cta;
      }
      if (flashEl) flashFangTrace(flashEl);
    };

    homeStage.querySelectorAll('[data-spider-pick]').forEach((pedestal) => {
      const key = pedestal.getAttribute('data-spider-pick') || 'weaver';
      pedestal.addEventListener('mouseenter', () => flashFangTrace(pedestal));
      pedestal.addEventListener('focus', () => flashFangTrace(pedestal));
      pedestal.addEventListener('mouseleave', () => pedestal.classList.remove('is-fang-flashing'));
      pedestal.addEventListener('click', () => setHomeActive(key, pedestal));
    });
  }

  /* ------------------------------------------------------------------------
     4. Workflow Page — Frameless Steering Beat Rail & 3D Fountain Inspector
     ------------------------------------------------------------------------ */
  const beatButtons = document.querySelectorAll('[data-beat]');
  const beatReplayBtn = document.getElementById('replayBeatsBtn');
  let beatTimer = null;

  function setActiveBeat(idx) {
    beatButtons.forEach((el) => {
      const match = el.getAttribute('data-beat') === String(idx);
      el.classList.toggle('is-active', match);
      el.setAttribute('aria-current', match ? 'step' : 'false');
    });
  }

  beatButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      if (beatTimer) {
        clearInterval(beatTimer);
        beatTimer = null;
      }
      setActiveBeat(btn.getAttribute('data-beat'));
    });
  });

  if (beatReplayBtn && beatButtons.length) {
    beatReplayBtn.addEventListener('click', () => {
      if (beatTimer) clearInterval(beatTimer);
      let step = 1;
      setActiveBeat(step);
      beatTimer = setInterval(() => {
        step += 1;
        if (step > beatButtons.length) {
          clearInterval(beatTimer);
          beatTimer = null;
          return;
        }
        setActiveBeat(step);
      }, 1500);
    });
  }

  // Band 3: Floating Blender 5.2 Fountain Inspection Tabs
  const FORGE_LENSES = {
    ground: {
      kicker: 'Floor & Contact Check',
      title: 'Seated flat at Z = 0.000m. Zero floating pieces.',
      body: 'Every stone tier, basin rim, and copper spout is checked so parts actually connect instead of hovering two inches off the ground.'
    },
    vision: {
      kicker: '4-Angle Eye Check',
      title: 'Snaps four clean angles and critiques itself.',
      body: 'Before showing you the finished model, Chewii inspects front, back, side, and top shots with its own vision and auto-fixes crooked trim.'
    },
    export: {
      kicker: 'Drop-In Ready',
      title: '360° turntable plus game-ready GLB & .blend files.',
      body: 'Spin the model in lit, clay, wireframe, or 1.8m human-scale view—or say "make the stone warmer" without rebuilding the whole sculpture.'
    }
  };

  const forgeNoteKicker = document.getElementById('forgeNoteKicker');
  const forgeNoteTitle = document.getElementById('forgeNoteTitle');
  const forgeNoteBody = document.getElementById('forgeNoteBody');
  const forgeStage = document.getElementById('forgeObjectStage');

  document.querySelectorAll('[data-forge-lens]').forEach((tab) => {
    tab.addEventListener('click', () => {
      const key = tab.getAttribute('data-forge-lens') || 'ground';
      const lens = FORGE_LENSES[key] || FORGE_LENSES.ground;

      document.querySelectorAll('[data-forge-lens]').forEach((t) => {
        const on = t === tab;
        t.classList.toggle('is-active', on);
        t.setAttribute('aria-selected', String(on));
      });

      if (forgeStage) forgeStage.setAttribute('data-lens', key);
      if (forgeNoteKicker) forgeNoteKicker.textContent = lens.kicker;
      if (forgeNoteTitle) forgeNoteTitle.textContent = lens.title;
      if (forgeNoteBody) forgeNoteBody.textContent = lens.body;
      if (window.chewiiSyncSpringPills) window.chewiiSyncSpringPills();
    });
  });

  /* ------------------------------------------------------------------------
     5. Spiders Page — Friendly 10-Second Rig Picker, Roster & Free Waitlist
     ------------------------------------------------------------------------ */
  const SPIDERS = {
    weaver: {
      name: 'Chewii Weaver',
      short: 'Weaver (Heavy Lifter)',
      vram: '24 GB+ VRAM / 32 GB Mac',
      bundleSize: '~20.9 GB',
      modelSize: '~20.8 GB',
      files: [
        { name: 'chewii-weaver-35b-moe-Q4_K_M.gguf', size: '19.9 GB', sha: 'SHA256 locks at public release' },
        { name: 'chewii-weaver-mmproj-f16.gguf', size: '0.88 GB', sha: 'Built-in vision encoder' }
      ]
    },
    dart: {
      name: 'Chewii Dart',
      short: 'Dart (Quick & Light)',
      vram: '12–16 GB VRAM / Mac',
      bundleSize: '~10.0 GB',
      modelSize: '~9.9 GB',
      files: [
        { name: 'chewii-dart-9b-Q8_0.gguf', size: '9.1 GB', sha: 'SHA256 locks at public release' },
        { name: 'chewii-dart-mmproj-f16.gguf', size: '0.79 GB', sha: 'Built-in vision encoder' }
      ]
    }
  };

  const HARNESS_FILE = {
    name: 'Chewii-Studio-Setup-win-x64.exe',
    size: '45.2 MB',
    sha: 'Lightweight free desktop app (Windows & macOS)'
  };

  const RIG_GUIDES = {
    laptop: {
      spider: 'dart',
      badge: 'Best match: Dart',
      headline: 'Start with Dart — fast, light, and laptop-friendly.',
      copy: 'Have a MacBook with 16 GB memory or a regular gaming PC? Dart fits comfortably without turning your fans into a leaf blower, and still sees your screen, writes clean code, and answers fast.'
    },
    desktop: {
      spider: 'weaver',
      badge: 'Best match: Weaver',
      headline: 'Go straight for Weaver — the full studio powerhouse.',
      copy: 'Got a beefy desktop graphics card (24 GB+), two cards teamed up, or a 32 GB+ Mac? Weaver handles full Blender 3D forging, multi-file debugging, and 4-angle eye checks at snappy desktop speeds.'
    },
    both: {
      spider: 'weaver',
      badge: 'Best match: Weaver + Dart Team',
      headline: 'Install both and let them tag-team your workload.',
      copy: 'Weaver stays loaded for big 3D builds and tough coding, while Dart pops in on demand to answer your quick side questions in under a second—so your main render never even blinks.'
    }
  };

  const params = new URLSearchParams(window.location.search);
  const urlSpider = params.get('spider');
  let selectedSpider = urlSpider === 'dart' || urlSpider === 'weaver' ? urlSpider : 'weaver';
  let selectedPkg = 'bundle';

  const dlTitle = document.getElementById('dlTitle');
  const dlDesc = document.getElementById('dlDesc');
  const dlBtnLabel = document.getElementById('dlBtnLabel');
  const dlMetaLine = document.getElementById('dlMetaLine');
  const dlQuip = document.getElementById('dlQuip');
  const harnessNote = document.getElementById('harnessNote');

  const SPIDER_QUIPS = {
    dart: 'Snappy daily buddy & half-second sidekick. Friendly to laptops and Macs.',
    weaver: 'Our flagship 3D & code brain. Uses a tiny slice of power per word so it flies.'
  };

  function updateDownloadPanel(triggerFang = false) {
    const spider = SPIDERS[selectedSpider] || SPIDERS.weaver;

    if (dlQuip) {
      dlQuip.textContent = SPIDER_QUIPS[selectedSpider] || '';
      dlQuip.hidden = !dlQuip.textContent;
    }

    document.querySelectorAll('[data-spider]').forEach((row) => {
      const isSel = row.getAttribute('data-spider') === selectedSpider;
      row.classList.toggle('is-selected', isSel);
      row.setAttribute('aria-checked', String(isSel));
    });

    const rosterSplit = document.getElementById('rosterSplit');
    if (rosterSplit) rosterSplit.setAttribute('data-active', selectedSpider);
    const portraitStage = document.getElementById('rosterPortraitStage');
    if (portraitStage) portraitStage.setAttribute('data-active', selectedSpider);

    document.querySelectorAll('[data-portrait]').forEach((unit) => {
      const isMatch = unit.getAttribute('data-portrait') === selectedSpider;
      unit.classList.toggle('is-active', isMatch);
      if (isMatch && triggerFang) flashFangTrace(unit);
    });

    document.querySelectorAll('[data-pkg]').forEach((tab) => {
      const active = tab.getAttribute('data-pkg') === selectedPkg;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', String(active));
    });

    if (harnessNote) harnessNote.hidden = selectedPkg !== 'harness';

    if (selectedPkg === 'bundle') {
      if (dlTitle) dlTitle.textContent = `Chewii Studio + ${spider.name} (Free)`;
      if (dlDesc) {
        dlDesc.textContent = `Everything in one grab: the free desktop app, built-in Blender bridge, ${spider.name}, and its built-in vision eyes.`;
      }
      if (dlBtnLabel) dlBtnLabel.textContent = 'Join Free Waitlist';
      if (dlMetaLine) dlMetaLine.textContent = `$0 forever · Windows & macOS · ${spider.bundleSize}`;
    } else if (selectedPkg === 'harness') {
      if (dlTitle) dlTitle.textContent = 'Chewii Studio App Only (Free)';
      if (dlDesc) {
        dlDesc.textContent = 'Just the lightweight desktop app (~45 MB). Great if you already downloaded your Spider files separately.';
      }
      if (dlBtnLabel) dlBtnLabel.textContent = 'Join Free Waitlist';
      if (dlMetaLine) dlMetaLine.textContent = '$0 forever · Windows & macOS · ~45 MB';
    } else {
      if (dlTitle) dlTitle.textContent = `${spider.name} Model Files Only (Free)`;
      if (dlDesc) {
        dlDesc.textContent = 'Just the raw local model + vision files if you already love running LM Studio or llama.cpp yourself.';
      }
      if (dlBtnLabel) dlBtnLabel.textContent = 'Notify at Release';
      if (dlMetaLine) dlMetaLine.textContent = `$0 forever · GGUF + vision · ${spider.modelSize}`;
    }
  }

  // Beginner Rig Helper Tabs on spiders.html
  const rigBadge = document.getElementById('rigGuideBadge');
  const rigHeadline = document.getElementById('rigGuideHeadline');
  const rigCopy = document.getElementById('rigGuideCopy');

  function setRigHelper(key, syncSpider = true) {
    const g = RIG_GUIDES[key] || RIG_GUIDES.desktop;
    document.querySelectorAll('[data-rig]').forEach((btn) => {
      const on = btn.getAttribute('data-rig') === key;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-selected', String(on));
    });
    if (rigBadge) {
      rigBadge.textContent = g.badge;
      rigBadge.setAttribute('data-tone', g.spider);
    }
    if (rigHeadline) rigHeadline.textContent = g.headline;
    if (rigCopy) rigCopy.textContent = g.copy;
    if (syncSpider) {
      selectedSpider = g.spider;
      updateDownloadPanel(true);
    }
    if (window.chewiiSyncSpringPills) window.chewiiSyncSpringPills();
  }

  document.querySelectorAll('[data-rig]').forEach((btn) => {
    btn.addEventListener('click', () => setRigHelper(btn.getAttribute('data-rig') || 'desktop', true));
  });

  if (document.getElementById('rigHelper')) {
    setRigHelper(selectedSpider === 'dart' ? 'laptop' : 'desktop', false);
  }

  document.querySelectorAll('[data-spider]').forEach((row) => {
    row.addEventListener('click', () => {
      selectedSpider = row.getAttribute('data-spider') || 'weaver';
      updateDownloadPanel(true);
    });
  });

  document.querySelectorAll('[data-pkg]').forEach((tab) => {
    tab.addEventListener('click', () => {
      selectedPkg = tab.getAttribute('data-pkg') || 'bundle';
      updateDownloadPanel(false);
    });
  });

  if (document.getElementById('rosterSplit')) {
    updateDownloadPanel(false);
  }

  /* ------------------------------------------------------------------------
     6. Inline Free Early-Access Waitlist Form (spiders.html)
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
        waitlistStatus.textContent = 'Drop a valid email address so Chewii knows where to send your free download link.';
        waitlistEmail.focus();
        return;
      }
      waitlistStatus.classList.remove('is-error');
      const prevLabel = dlBtnLabel ? dlBtnLabel.textContent : 'Join Free Waitlist';
      if (waitlistSubmitBtn) waitlistSubmitBtn.disabled = true;
      if (dlBtnLabel) dlBtnLabel.textContent = 'Saving...';

      const spider = SPIDERS[selectedSpider] || SPIDERS.weaver;
      const cfg = window.CHEWII_WAITLIST || {};
      const payload = { email, spider: selectedSpider, pkg: selectedPkg, plan: 'local-free', source: 'spiders-waitlist' };

      try {
        if (cfg.apiUrl) {
          await fetch(cfg.apiUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            body: JSON.stringify(payload)
          });
        } else if (cfg.formspreeUrl) {
          await fetch(cfg.formspreeUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            body: JSON.stringify(payload)
          });
        } else if (cfg.web3formsKey) {
          await fetch('https://api.web3forms.com/submit', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            body: JSON.stringify({
              access_key: cfg.web3formsKey,
              subject: `New Chewii.dev Free Early Access Signup (${spider.name})`,
              from_name: 'Chewii.dev Waitlist',
              email,
              botcheck: false,
              message: `Email: ${email}\nSpider: ${spider.name}\nPackage: ${selectedPkg}\nSource: chewii.dev spiders waitlist`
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
      waitlistStatus.textContent = `Spot saved for ${email}. One clean ping when ${spider.name} drops.`;
      waitlistEmail.value = '';
      if (dlBtnLabel) dlBtnLabel.textContent = 'On the list';
      setTimeout(() => {
        if (waitlistSubmitBtn) waitlistSubmitBtn.disabled = false;
        if (dlBtnLabel) dlBtnLabel.textContent = prevLabel;
      }, 2600);
    });
  }

  /* ------------------------------------------------------------------------
     7. Modals (Release Manifest & First-Launch Preview on spiders.html)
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
      if (modalPill) modalPill.textContent = 'Free Release · App Only';
      if (modalTitle) modalTitle.textContent = 'Chewii Studio Desktop App';
      if (modalDesc) modalDesc.textContent = 'Public download mirrors are being staged. Exact installer file ready for launch:';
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
    setTimeout(() => {
      btn.textContent = 'Copy manifest';
    }, 1600);
  });

  // Specs page one-click manifest copy
  document.getElementById('copySpecsManifestBtn')?.addEventListener('click', (e) => {
    const btn = e.currentTarget;
    const rows = Array.from(document.querySelectorAll('[data-spec-manifest-row]')).map((r) => {
      const f = r.querySelector('.manifest-file-col')?.textContent?.trim() || '';
      const s = r.querySelector('.manifest-size-col')?.textContent?.trim() || '';
      return `${f} (${s})`;
    });
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(`Chewii.dev Free Local Manifest\n${rows.join('\n')}`).catch(() => {});
    }
    const prev = btn.textContent;
    btn.textContent = 'Copied manifest';
    setTimeout(() => {
      btn.textContent = prev;
    }, 1600);
  });

  document.querySelectorAll('[data-close-modal]').forEach((btn) => btn.addEventListener('click', closeModals));
  [downloadModal, firstLaunchModal].forEach((m) => {
    m?.addEventListener('click', (e) => {
      if (e.target === m) closeModals();
    });
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeModals();
      setMobileMenu(false);
    }
  });

  /* ------------------------------------------------------------------------
     8. Staggered Scroll Reveals (Above-the-fold stays 100% visible on Frame 0)
     ------------------------------------------------------------------------ */
  const reveals = Array.from(document.querySelectorAll('.reveal'));
  if (reveals.length && 'IntersectionObserver' in window) {
    const vh = window.innerHeight || 900;
    const belowFold = [];

    reveals.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top > vh * 0.96) {
        el.classList.add('is-below-fold');
        belowFold.push(el);
      } else {
        el.classList.add('is-visible');
      }
    });

    const revealInViewport = () => {
      const curVh = window.innerHeight || 900;
      belowFold.forEach((el) => {
        if (el.classList.contains('is-visible')) return;
        const rect = el.getBoundingClientRect();
        if (rect.top < curVh * 1.04 && rect.bottom > -120) {
          el.classList.add('is-visible');
        }
      });
    };

    if (belowFold.length) {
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
      belowFold.forEach((el) => io.observe(el));
      window.addEventListener('scroll', revealInViewport, { passive: true });
      window.addEventListener('hashchange', () => setTimeout(revealInViewport, 80));
    }
  }
})();
