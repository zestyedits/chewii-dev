/* ==========================================================================
   Chewii.dev | Multi-Page Interactions (Home, Workflow, Studio, Spiders, Specs)
   Page-safe & defensive: runs cleanly across every page with zero errors.
   ========================================================================== */

(() => {
  'use strict';

  /* ------------------------------------------------------------------------
     1. Mobile Menu Drawer (Shared Across All Pages)
     ------------------------------------------------------------------------ */
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mobileBtn = document.getElementById('mobileMenuBtn');
  const mobileMenu = document.getElementById('mobileMenu');

  function setMobileMenu(open) {
    if (!mobileBtn || !mobileMenu) return;
    mobileMenu.inert = !open;
    mobileBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    document.querySelector('main').inert = open;
    document.querySelector('footer').inert = open;
    if (!open && mobileMenu.contains(document.activeElement)) mobileBtn.focus();
    mobileBtn.classList.toggle('is-open', open);
    mobileBtn.setAttribute('aria-expanded', String(open));
    mobileMenu.classList.toggle('is-open', open);
    mobileMenu.setAttribute('aria-hidden', String(!open));
    document.body.classList.toggle('no-scroll', open);
  }

  matchMedia('(max-width: 760px)').addEventListener('change', () => {
    if (mobileBtn?.classList.contains('is-open')) setMobileMenu(false);
  });
  window.addEventListener('pageshow', () => {
    if (mobileBtn?.classList.contains('is-open')) setMobileMenu(false);
  });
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
      'I do web development. You had to know that was coming.',
      'Eight legs. Still can’t center a div on the first try.',
      'I ate the bug. The test still fails. Two bugs, then.',
      'My code passed review. I was the reviewer.',
      'I named it final_v7.blend so we both know where we stand.',
      'I work offline. My excuses are locally sourced.'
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

    if (!reduceMotion) setInterval(() => {
      if (document.hidden || isHoveringMascot || busyTimer) return;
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

  // The same model selection drives the artwork, hardware link and signup.
  const homeStage = document.getElementById('spiderStage');
  if (homeStage) {
    const hardware = document.getElementById('homeStageLink');
    const choices = homeStage.querySelectorAll('[data-spider-pick]');
    choices.forEach(button => {
      button.addEventListener('click', () => {
        const model = button.dataset.spiderPick;
        homeStage.dataset.active = model;
        choices.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
        hardware.href = 'spiders.html?spider=' + model;
        hardware.querySelector('span').textContent = model === 'dart' ? 'Can I run Dart?' : 'Can I run Weaver?';
        document.querySelectorAll('a[href^="signin.html"]').forEach(link => {
          link.href = 'signin.html?spider=' + model;
        });
        flashFangTrace(homeStage.querySelector('[data-model="' + model + '"]'));
      });
    });

  }

  // Workflow example and close-up inspection.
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

  const FORGE_LENSES = {
    ground: {
      kicker: 'Silhouette',
      title: 'Can you read it at a glance?',
      body: 'Look for three big shapes first. The lighthouse, the roof, and the tentacle should still read when the whole island is the size of an inventory icon.'
    },
    vision: {
      kicker: 'Lighting',
      title: 'The night shift.',
      body: 'The lantern frames the curve of the tentacle. Keep the warm reflection on the suckers so the arm has some volume against the dark water.'
    },
    export: {
      kicker: 'Materials',
      title: 'A slice of the Atlantic.',
      body: 'Keep the water clear enough to see the rock below the foam. The cut edge should read as a miniature ocean, not a very expensive blue jelly.'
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
     5. Spiders Page / Friendly 10-Second Rig Picker, Roster & Free Waitlist
     ------------------------------------------------------------------------ */
  const SPIDERS = {
    weaver: {
      name: 'Chewii Weaver',
      short: 'Weaver (Heavy Lifter)',
      vram: '33.6 GiB for weights alone',
      bundleSize: '~37.0 GB',
      modelSize: '36.98 GB',
      files: [
        { name: 'chewii-weaver-3.9-v25-r2-q4_k_m.gguf', size: '36.08 GB', sha: 'Model weights · checksum at release' },
        { name: 'mmproj-chewii-weaver-3.9-v25-r2-bf16.gguf', size: '0.90 GB', sha: 'Matching BF16 vision projector' }
      ]
    },
    dart: {
      name: 'Chewii Dart',
      short: 'Dart (Quick & Light)',
      vram: '12–16 GB VRAM / 16 GB+ Mac',
      bundleSize: '~10.5 GB',
      modelSize: '10.45 GB',
      files: [
        { name: 'chewii-dart-2.8-v22-r2b-q8_0.gguf', size: '9.53 GB', sha: 'Model weights · checksum at release' },
        { name: 'mmproj-chewii-dart-2.8-v22-r2b-bf16.gguf', size: '0.92 GB', sha: 'Matching BF16 vision projector' }
      ]
    }
  };

  const HARNESS_FILE = {
    name: 'Chewii-Studio-Setup-win-x64.exe',
    size: '45.2 MB',
    sha: 'Lightweight free desktop app (Windows · macOS planned)'
  };

  const RIG_GUIDES = {
    laptop: {
      spider: 'dart', badge: 'Best match: Dart', headline: 'Start with Dart.',
      copy: 'Aim for 12–16 GB of VRAM or a Mac with at least 16 GB of unified memory. Dart handles code, screenshots, and the occasional rubber duck session.'
    },
    desktop: {
      spider: 'weaver', badge: 'Best match: Weaver', headline: 'Give Weaver the big jobs.',
      copy: 'Weaver 3.9 uses 33.6 GiB for weights alone. A 24 GB card needs help from system RAM or a second GPU. Leave extra memory for context and vision.'
    },
    both: {
      spider: 'weaver', badge: 'Weaver + Dart', headline: 'Room for two?',
      copy: 'Start with Weaver, then add Dart for quick questions. Allow extra memory for the second model. The bundle below includes one model at a time.'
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
    dart: 'Dart · 2.8 dense',
    weaver: 'Weaver · 3.9 MoE'
  };

  function updateDownloadPanel(triggerFang = false) {
    const spider = SPIDERS[selectedSpider] || SPIDERS.weaver;

    document.querySelectorAll('a[href^="signin.html"]').forEach(link => {
      link.href = 'signin.html?spider=' + selectedSpider;
    });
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
        dlDesc.textContent = `Studio, the Blender bridge, ${spider.name}, and its vision files.`;
      }
      if (dlBtnLabel) dlBtnLabel.textContent = 'Join the waitlist';
      if (dlMetaLine) dlMetaLine.textContent = `$0 forever · Windows · macOS planned · ${spider.bundleSize}`;
    } else if (selectedPkg === 'harness') {
      if (dlTitle) dlTitle.textContent = 'Chewii Studio App Only (Free)';
      if (dlDesc) {
        dlDesc.textContent = 'Just the lightweight desktop app (~45 MB). Great if you already downloaded your Spider files separately.';
      }
      if (dlBtnLabel) dlBtnLabel.textContent = 'Join the waitlist';
      if (dlMetaLine) dlMetaLine.textContent = '$0 forever · Windows · macOS planned · ~45 MB';
    } else {
      if (dlTitle) dlTitle.textContent = `${spider.name} Model Files Only (Free)`;
      if (dlDesc) {
        dlDesc.textContent = 'Just the raw local model + vision files if you already love running LM Studio or llama.cpp yourself.';
      }
      if (dlBtnLabel) dlBtnLabel.textContent = 'Get release updates';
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
      setRigHelper(selectedSpider === 'dart' ? 'laptop' : 'desktop', false);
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
  // Shared early-access signup. Only report success after the service accepts it.
  async function submitSignup(payload) {
    const cfg = window.CHEWII_WAITLIST || {};
    const web3 = !cfg.apiUrl && !cfg.formspreeUrl && cfg.web3formsKey;
    const url = cfg.apiUrl || cfg.formspreeUrl || (web3 ? 'https://api.web3forms.com/submit' : '/api/waitlist');
    const body = web3 ? {
      ...payload, access_key: cfg.web3formsKey, subject: 'Chewii early access',
      from_name: 'Chewii.dev', botcheck: false,
      message: [payload.spider, payload.pkg, payload.engine, payload.source].filter(Boolean).join(' / ')
    } : payload;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);
    try {
      const response = await fetch(url, {
        method: 'POST', signal: controller.signal,
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(body)
      });
      const result = await response.json();
      if (!response.ok || !(result.ok || result.success) || result.ownerAlertSent === false) {
        throw new Error('Signup not confirmed');
      }
    } finally {
      clearTimeout(timer);
    }
  }

  const signup = document.querySelector('#authForm, #waitlistForm');
  if (signup) {
    const email = signup.querySelector('input[type="email"]');
    const status = document.querySelector('#authStatus, #waitlistStatus');
    const submit = signup.querySelector('button[type="submit"]');
    const label = submit.querySelector('span');
    const model = document.getElementById('authSpider');
    const engine = document.getElementById('authEngine');
    if (model && ['unsure', 'dart', 'weaver', 'both'].includes(urlSpider)) model.value = urlSpider;

    signup.addEventListener('submit', async event => {
      event.preventDefault();
      if (submit.disabled) return;
      status.hidden = false;
      if (!email.validity.valid || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) {
        status.classList.add('is-error');
        status.textContent = 'Enter an email address like you@example.com.';
        email.focus();
        return;
      }
      const payload = {
        email: email.value.trim(), spider: model?.value || selectedSpider, pkg: selectedPkg,
        plan: 'local-free', engine: engine?.value, source: model ? 'early-access-page' : 'spiders-waitlist'
      };
      status.classList.remove('is-error');
      status.textContent = '';
      const previous = label.textContent;
      submit.disabled = true;
      label.textContent = 'Joining…';
      try {
        await submitSignup(payload);
        status.textContent = 'You’re on the list. We’ll send the launch link to ' + payload.email + '.';
        if (email.value.trim() === payload.email) email.value = '';
      } catch {
        status.classList.add('is-error');
        status.textContent = 'We couldn’t confirm your signup. Please try again or email support@chewii.dev.';
      } finally {
        submit.disabled = false;
        if (model) label.textContent = previous;
        else updateDownloadPanel(false);
      }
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

  let modalOpener;
  const background = document.querySelectorAll('header, main, footer');
  function closeModals() {
    if (!document.querySelector('.modal-backdrop.is-open')) return;
    background.forEach(element => element.inert = false);
    modalOpener?.focus({ preventScroll: true });
    [downloadModal, firstLaunchModal].forEach((m) => {
      if (!m) return;
      m.inert = true;
      m.classList.remove('is-open');
      m.setAttribute('aria-hidden', 'true');
    });
    document.body.classList.remove('no-scroll');
  }

  function openModal(modal) {
    closeModals();
    if (!modal) return;
    modalOpener = document.activeElement;
    modal.inert = false;
    background.forEach(element => element.inert = true);
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    modal.querySelector('.modal-close').focus();
    document.body.classList.add('no-scroll');
  }

  function openDownloadManifestModal() {
    const spider = SPIDERS[selectedSpider] || SPIDERS.weaver;
    let files = [];
    let hw = [];

    if (selectedPkg === 'harness') {
      if (modalPill) modalPill.textContent = 'Free Release · App Only';
      if (modalTitle) modalTitle.textContent = 'Chewii Studio Desktop App';
      if (modalDesc) modalDesc.textContent = 'Preview installer. Public downloads are pending.';
      files = [HARNESS_FILE];
      hw = ['Windows · macOS planned', '~45.2 MB installer', '$0 forever'];
      if (modalHarnessInline) modalHarnessInline.hidden = false;
    } else if (selectedPkg === 'bundle') {
      if (modalPill) modalPill.textContent = 'Free Release · Full Bundle';
      if (modalTitle) modalTitle.textContent = `Chewii Studio + ${spider.name}`;
      if (modalDesc) modalDesc.textContent = 'Preview bundle. File sizes may change before public downloads open.';
      files = [HARNESS_FILE, ...spider.files];
      hw = ['Windows · macOS planned', spider.vram, `Total ${spider.bundleSize}`];
      if (modalHarnessInline) modalHarnessInline.hidden = true;
    } else {
      if (modalPill) modalPill.textContent = 'Free Release · GGUF + Vision';
      if (modalTitle) modalTitle.textContent = `${spider.name} (Model + Vision)`;
      if (modalDesc) modalDesc.textContent = 'Preview model and matching BF16 vision projector for a compatible local runtime.';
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
  document.getElementById('flGoModelsBtn')?.addEventListener('click', () => {
    closeModals();
    selectedPkg = 'models';
    updateDownloadPanel(false);
    document.querySelector('.roster-row.is-selected').focus();
  });
  document.getElementById('flSwitchBundleBtn')?.addEventListener('click', () => {
    selectedPkg = 'bundle';
    updateDownloadPanel(false);
    openDownloadManifestModal();
  });

  async function copyList(button, text) {
    const previous = button.textContent;
    button.disabled = true;
    try {
      await navigator.clipboard.writeText(text);
      button.textContent = 'Copied';
    } catch {
      button.textContent = 'Copy failed';
    }
    setTimeout(() => {
      button.textContent = previous;
      button.disabled = false;
    }, 1600);
  }

  document.getElementById('copyManifestBtn')?.addEventListener('click', (e) => {
    const btn = e.currentTarget;
    const lines = Array.from(document.querySelectorAll('.manifest-item')).map((row) => {
      const n = row.querySelector('.manifest-name')?.textContent || '';
      const s = row.querySelector('.manifest-size')?.textContent || '';
      return `${n} (${s})`;
    });
    const payload = `${modalTitle?.textContent || 'Chewii'}\n${lines.join('\n')}`;
    copyList(btn, payload);
  });

  // Specs page one-click manifest copy
  document.getElementById('copySpecsManifestBtn')?.addEventListener('click', (e) => {
    const btn = e.currentTarget;
    const rows = Array.from(document.querySelectorAll('[data-spec-manifest-row]')).map((r) => {
      const f = r.querySelector('.manifest-file-col')?.textContent?.trim() || '';
      const s = r.querySelector('.manifest-size-col')?.textContent?.trim() || '';
      return `${f} (${s})`;
    });
    copyList(btn, `Chewii.dev Free Local Manifest\n${rows.join('\n')}`);
  });

  document.querySelectorAll('[data-close-modal]').forEach((btn) => btn.addEventListener('click', closeModals));
  [downloadModal, firstLaunchModal].forEach((m) => {
    m?.addEventListener('click', (e) => {
      if (e.target === m) closeModals();
    });
  });

  document.querySelectorAll('[role="tablist"], [role="radiogroup"]').forEach(group => {
    group.addEventListener('keydown', event => {
      const items = Array.from(group.querySelectorAll('button'));
      const current = items.indexOf(event.target);
      if (current === -1) return;
      const targets = { ArrowRight: current + 1, ArrowDown: current + 1, ArrowLeft: current - 1,
        ArrowUp: current - 1, Home: 0, End: items.length - 1 };
      if (!(event.key in targets)) return;
      event.preventDefault();
      const next = items[(targets[event.key] + items.length) % items.length];
      next.focus();
      next.click();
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

// Native anchors keep the section URLs useful with scripts disabled.
(() => {
  const nav = document.querySelector('.section-index');
  if (!nav) return;
  const entries = [...nav.querySelectorAll('a:not(.to-top)')].map(link => ({
    link, target:document.getElementById(link.hash.slice(1))
  }));
  let queued = false;
  function updateIndex() {
    queued = false;
    const threshold = document.querySelector('.topbar-wrap').offsetHeight + nav.offsetHeight + 32;
    const active = entries.filter(item => item.target.getBoundingClientRect().top <= threshold).pop();
    entries.forEach(item => {
      if (item === active) item.link.setAttribute('aria-current','location');
      else item.link.removeAttribute('aria-current');
    });
  }
  function schedule() {
    if (!queued) requestAnimationFrame(updateIndex);
    queued = true;
  }
  window.addEventListener('scroll',schedule,{passive:true});
  window.addEventListener('resize',schedule);
  window.addEventListener('pageshow',schedule);
  schedule();

  const notes = [...document.querySelectorAll('.feature-notes details')];
  if (!notes.length) return;
  const toggle = document.querySelector('.all-notes');
  toggle.hidden = false;
  const allOpen = () => notes.every(node => node.open);
  toggle.addEventListener('click', () => {
    const open = !allOpen();
    notes.forEach(node => node.open = open);
  });
  notes.forEach(node => node.addEventListener('toggle', () => {
    toggle.textContent = allOpen() ? 'Collapse all details' : 'Expand all details';
    schedule();
  }));
  function revealTopic() {
    const item = notes.find(node => location.hash === '#' + node.id);
    if (item) {
      item.open = true;
      item.scrollIntoView({behavior:'instant'});
    }
  }
  window.addEventListener('hashchange',revealTopic);
  revealTopic();

  // Illustrate the two update loops from the lighthouse example on Workflow.
  const demo = document.querySelector('.beacon-demo');
  const choices = demo.querySelectorAll('button');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const sweeps = demo.querySelectorAll('.radar');
  let animations = [];
  function compare(fixed,play) {
    demo.dataset.fixed = String(fixed);
    choices.forEach(b => b.setAttribute('aria-pressed',String(b.dataset.fixed === String(fixed))));
    animations.forEach(a => a.cancel());
    animations = [];
    sweeps.forEach((dial,i)=>{
      const fps = [30,144][i];
      const radiansPerFrame = fixed ? 2*Math.PI/(fps*6) : .02;
      const period = 2*Math.PI/(fps*radiansPerFrame);
      dial.parentElement.querySelector('output').textContent = period.toFixed(2)+' s';
      const end = 'rotate(' + (6/period) + 'turn)';
      dial.style.transform = end;
      if (play && !reduced.matches) {
        animations.push(dial.animate([{transform:'rotate(0turn)'},{transform:end}],{duration:6000}));
      }
    });
    demo.querySelector('[role=status]').textContent = fixed
      ? 'One turn in six seconds at both frame rates.'
      : 'The same code spins 4.8× faster at 144 FPS.';
  }
  choices.forEach(b=>b.addEventListener('click',()=>compare(b.dataset.fixed==='true',true)));
  reduced.addEventListener('change',()=>compare(demo.dataset.fixed==='true',false));
  compare(true,false);
})();
