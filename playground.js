(() => {
  const lab = document.querySelector('#demo');
  const viewer = document.querySelector('#artViewer');
  const art = lab.querySelector('.art-stage');
  const library = lab.querySelector('.library-stage');
  const bot = lab.querySelector('.bot-stage');
  const pause = lab.querySelector('.toggle-motion');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const briefs = {
    turntable: ['Side A', lab.querySelector('[data-panel=art] .brief').textContent, art.querySelector('img').alt],
    scout: ['Shutterbug', '“Turn a beat-up rangefinder into a spider. Scuff the paint around the screws. Make it look like it just heard the autofocus motor.”', 'An orange and cream camera robot on jointed legs with two huge green lenses.'],
    moth: ['Porch Light', '“A clockwork moth with stained-glass wings. Let the light spill onto the moss. It’s the cover of a very small album.”', 'A mechanical moth with gold tracery and emerald glass wings perched on moss.'],
    night: lab.querySelector('[data-panel="ui"] .brief').textContent,
    paper: 'Warm paper, serif titles, and framed prints. The same files, if your desktop went to art school.',
    terminal: 'Compact rows and monospace type. For people who would run their fridge from a command line.',
    hover: lab.querySelector('[data-panel="motion"] .brief').textContent,
    scan: '“Have him sweep the floor with a scanner. He’s looking for the semicolon I deleted.”',
    panic: '“The build passed locally. Production would like a word.”'
  };

  function select(button, group) {
    group.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
  }

  // Only reviewed, public fields and display assets belong in the catalog.
  const runPanel = lab.querySelector('#panel-runs');
  const runTab = lab.querySelector('[data-lab=runs]');
  const runPicker = runPanel.querySelector('.run-picker');
  const runSelect = runPicker.querySelector('select');
  const output = runPanel.querySelector('.run-result');
  const promptText = runPanel.querySelector('.run-prompt');
  const more = runPanel.querySelector('.more-prompt');
  const status = lab.querySelector('#run-status');
  const note = lab.querySelector('.lab-tail .lab-note');
  const previewNote = note.textContent;
  const runs = [];
  let catalogReady = false;
  let activeRun;
  let request;

  function validRun(r) {
    const filled = s => typeof s === 'string' && s.trim();
    const file = (name, types) => filled(name) && types.some(ext => name === r.id + '.' + ext);
    return r?.approved === true && filled(r.id) && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(r.id)
      && filled(r.title) && filled(r.prompt) && filled(r.model) && /^(Dart|Weaver) \S/.test(r.model)
      && Number.isFinite(r.seconds) && r.seconds > 0 && r.seconds < 1e9
      && (!r.notes || filled(r.notes)) && (r.kind === 'image' && file(r.file,['webp','png','jpg']) && filled(r.alt)
        || r.kind === 'video' && file(r.file,['mp4','webm']) && filled(r.alt)
        || ['text','code'].includes(r.kind) && file(r.file,['txt'])
        || r.kind === 'glb' && file(r.file,['glb']) && file(r.preview,['preview.webp','preview.jpg','preview.png']) && filled(r.alt));
  }
  function elapsed(seconds) {
    const ms = Math.round(seconds * 1000);
    if (ms < 1000) return ms ? ms + ' ms' : '<1 ms';
    const h = Math.floor(ms / 3600000), m = Math.floor(ms / 60000) % 60;
    const s = (ms % 60000) / 1000;
    return [h && h + 'h', (h || m) && m + 'm', s + 's'].filter(Boolean).join(' ');
  }
  function closeOutput() {
    request?.abort();
    output.querySelector('video')?.pause();
    output.replaceChildren();
    activeRun = null;
  }
  function showResult(run) {
    const file = 'showcase/' + run.file;
    const failed = () => {
      if (run === activeRun) output.textContent = 'Preview unavailable. Try the download link.';
    };
    if (run.kind === 'video') {
      const video = document.createElement('video');
      video.controls = true;
      video.playsInline = true;
      video.preload = 'metadata';
      video.setAttribute('aria-label', run.alt);
      video.onerror = failed;
      video.src = file;
      output.append(video);
    } else if (run.kind === 'image' || run.kind === 'glb') {
      const img = new Image();
      const link = document.createElement('a');
      link.href = run.preview ? 'showcase/' + run.preview : file;
      link.target = '_blank';
      link.rel = 'noopener';
      img.alt = run.alt;
      img.onerror = failed;
      img.src = link.href;
      link.append(img);
      output.append(link);
    } else {
      const pre = document.createElement('pre');
      pre.className = run.kind;
      pre.tabIndex = 0;
      pre.textContent = 'Loading result…';
      output.append(pre);
      request = new AbortController();
      fetch(file, {signal:request.signal}).then(response => {
        if (!response.ok) throw new Error('Missing result');
        return response.text();
      }).then(text => { pre.textContent = text; }).catch(e => {
        if (e.name !== 'AbortError') failed();
      });
    }
  }
  function updatePrompt() {
    if (more.getAttribute('aria-expanded') === 'false') {
      more.hidden = promptText.scrollHeight <= promptText.clientHeight + 1;
    }
  }
  function expandPrompt(expanded) {
    more.setAttribute('aria-expanded', String(expanded));
    more.textContent = expanded ? 'Show less' : 'Show full prompt';
    promptText.classList.toggle('expanded', expanded);
    updatePrompt();
  }
  more.onclick = () => expandPrompt(more.getAttribute('aria-expanded') !== 'true');
  if ('ResizeObserver' in window) new ResizeObserver(updatePrompt).observe(promptText);

  function renderRun(run) {
    closeOutput();
    activeRun = run;
    runSelect.value = run.id;
    runPanel.querySelector('h2').textContent = run.title;
    runPanel.querySelector('.run-model').textContent = run.model;
    runPanel.querySelector('.run-time').textContent = elapsed(run.seconds);
    promptText.textContent = run.prompt;
    expandPrompt(false);
    const notes = runPanel.querySelector('.run-notes');
    notes.hidden = !run.notes;
    notes.textContent = run.notes || '';
    const link = runPanel.querySelector('.run-download');
    link.href = 'showcase/' + run.file;
    link.textContent = 'Download ' + run.file.split('.').pop().toUpperCase() + ' ↓';
    showResult(run);
  }
  function openRun(id) {
    location.hash = 'runs/' + id;
  }
  runSelect.onchange = () => openRun(runSelect.value);
  runPicker.querySelectorAll('button').forEach(btn => btn.onclick = () => {
    const next = (runSelect.selectedIndex + Number(btn.dataset.step) + runs.length) % runs.length;
    openRun(runs[next].id);
  });
  runPanel.querySelectorAll('[data-copy]').forEach(btn => {
    const label = btn.textContent;
    let timer;
    btn.onclick = async () => {
      const value = btn.dataset.copy === 'prompt' ? activeRun.prompt :
        location.href.split('#')[0] + '#runs/' + activeRun.id;
      try {
        await navigator.clipboard.writeText(value);
        btn.textContent = 'Copied';
        runPanel.querySelector('[role=status]').textContent = label + ' succeeded';
        clearTimeout(timer);
        timer = setTimeout(() => { btn.textContent = label; }, 1600);
      } catch {
        window.prompt(label, value);
      }
    };
  });
  async function loadRuns() {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 4000);
    try {
      const response = await fetch('showcase/runs.json', {cache:'no-cache',signal:controller.signal});
      if (!response.ok) throw new Error('Catalog unavailable');
      const data = await response.json();
      if (!Array.isArray(data)) throw new Error('Invalid catalog');
      const seen = new Set();
      for (const row of data) {
        if (!validRun(row) || seen.has(row.id)) continue;
        seen.add(row.id);
        runs.push(row);
      }
      runs.forEach(r => runSelect.add(new Option(r.title + ' · ' + r.model, r.id)));
      runTab.hidden = !runs.length;
      runPicker.hidden = runs.length < 2;
      lab.classList.toggle('has-runs', runs.length > 0);
    } catch (e) {
      console.warn('Model runs could not load. The previews are still available.', e);
    } finally {
      clearTimeout(timeout);
      catalogReady = true;
      if (!location.hash || location.hash.startsWith('#runs')) showDemo();
    }
  }


  const tabs = [...lab.querySelectorAll('[data-lab]')];
  const panels = lab.querySelectorAll('[data-panel]');
  function showDemo() {
    const [name, subject] = location.hash.slice(1).split('/');
    const waiting = !catalogReady && (!name || name === 'runs');
    const selected = tabs.find(tab => tab.dataset.lab === name && !tab.hidden);
    const active = selected || (!name && runs.length ? runTab : tabs.find(tab => tab.dataset.lab === 'model'));
    const run = active === runTab && (runs.find(r => r.id === subject) || runs[0]);
    const missing = name === 'runs' && (!run || subject && subject !== run.id);
    status.hidden = !waiting && !missing;
    status.textContent = waiting ? 'Loading Playground…' : missing ? 'That run is unavailable. Showing the latest available example.' : '';
    note.hidden = waiting;
    note.textContent = run ? 'Elapsed time covers the submitted run, before any later edits.' : previewNote;
    if (waiting) {
      panels.forEach(panel => panel.hidden = true);
      select(null, tabs);
      return;
    }
    select(active, tabs);
    panels.forEach(panel => panel.hidden = panel.dataset.panel !== active.dataset.lab);
    if (run) renderRun(run);
    else if (activeRun) closeOutput();
    if (name === 'art') {
      const target = artworks.find(button => button.dataset.choice === subject) || artworks[0];
      select(target, artworks);
      showArt(target);
    }
  }
  tabs.forEach(tab => tab.addEventListener('click', () => {
    if (tab.getAttribute('aria-pressed') === 'true') return;
    const hash = tab.dataset.lab === 'art' ? 'art/' + artworks[current].dataset.choice : tab.dataset.lab;
    history.pushState(null, '', '#' + (tab === runTab ? 'runs/' + runSelect.value : hash));
    showDemo();
  }));

  const artworks = [...lab.querySelectorAll('[data-panel="art"] [data-choice]')];
  let current = 0;
  function showArt(button) {
    current = artworks.indexOf(button);
    const [title, prompt, alt] = briefs[button.dataset.choice];
    const panel = button.closest('.lab');
    panel.querySelector('h3').textContent = title;
    panel.querySelector('.brief').textContent = prompt;
    const picture = art.querySelector('img');
    picture.src = button.querySelector('img').src;
    picture.alt = alt;
    if (!reduced.matches) picture.animate([{opacity:.3}, {opacity:1}], 340);
    if (viewer.open) {
      viewer.querySelector('img').src = picture.src;
      viewer.querySelector('img').alt = alt;
      viewer.querySelector('span').textContent = title + ' · AI concept art';
    }
  }

  lab.querySelectorAll('[data-choice]').forEach(button => {
    const panel = button.closest('.lab');
    button.addEventListener('click', () => {
      select(button, panel.querySelectorAll('[data-choice]'));
      const choice = button.dataset.choice;
      if (panel.dataset.panel === 'art') {
        history.replaceState(null, '', '#art/' + choice);
        return showArt(button);
      }
      panel.querySelector('.brief').textContent = briefs[choice];
      if (panel.dataset.panel === 'ui') library.dataset.theme = choice;
      else bot.dataset.pose = choice;
    });
  });
  window.addEventListener('hashchange', showDemo);
  showDemo();
  loadRuns();

  art.addEventListener('click', () => {
    viewer.showModal();
    showArt(artworks[current]);
  });
  function shift(offset) {
    artworks[(current + offset + artworks.length) % artworks.length].click();
  }
  viewer.querySelector('.close-art').onclick = () => viewer.close();
  viewer.querySelectorAll('[data-shift]').forEach(b => b.onclick = () => shift(Number(b.dataset.shift)));
  viewer.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') shift(-1);
    if (event.key === 'ArrowRight') shift(1);
  });

  function setPaused(state) {
    bot.classList.toggle('paused', state);
    pause.textContent = state ? 'Play motion' : 'Pause motion';
  }
  setPaused(reduced.matches);
  reduced.addEventListener('change', () => setPaused(reduced.matches));
  pause.onclick = () => setPaused(!bot.classList.contains('paused'));
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => bot.classList.toggle('offscreen', !entry.isIntersecting)).observe(bot);
  }

  // Keep the same files and selection across three visual treatments.
  const filters = library.querySelectorAll('[data-filter]');
  const files = [...library.querySelectorAll('.lib-files button')];
  function updateFiles() {
    const savedOnly = library.querySelector('[data-filter="saved"]').ariaPressed === 'true';
    const count = files.filter(file => file.ariaPressed === 'true').length;
    for (const file of files) file.hidden = savedOnly && file.ariaPressed !== 'true';
    library.querySelector('[data-filter="saved"] span').textContent = count;
    library.querySelector('.lib-files p').hidden = !savedOnly || count > 0;
  }
  filters.forEach(button => button.onclick = () => {
    select(button, filters);
    updateFiles();
  });
  files.forEach(file => file.onclick = () => {
    file.ariaPressed = String(file.ariaPressed !== 'true');
    updateFiles();
    if (file.hidden) filters[1].focus();
  });

  const model = lab.querySelector('[data-panel="model"]');
  function loadViewer() {
    if (model.dataset.loaded) return;
    model.dataset.loaded = 'true';
    const script = document.createElement('script');
    script.src = 'assets/viewer.js?v=2';
    script.onerror = () => {
      model.querySelector('.model-status').innerHTML = '<a href="assets/c35.glb" download>Download 3D model</a>';
      model.querySelector('.model-stage').classList.add('unavailable');
    };
    document.body.appendChild(script);
  }
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      if (entries.some(e => e.isIntersecting)) {
        observer.disconnect();
        loadViewer();
      }
    }, {rootMargin:'150px'});
    observer.observe(model);
  } else loadViewer();
})();
