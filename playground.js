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

  const tabs = [...lab.querySelectorAll('[data-lab]')];
  const panels = lab.querySelectorAll('[data-panel]');
  function showDemo() {
    const [name, subject] = location.hash.slice(1).split('/');
    const active = tabs.find(tab => tab.dataset.lab === name) || tabs[0];
    select(active, tabs);
    panels.forEach(panel => panel.hidden = panel.dataset.panel !== active.dataset.lab);
    if (name === 'art') {
      const target = artworks.find(button => button.dataset.choice === subject) || artworks[0];
      select(target, artworks);
      showArt(target);
    }
  }
  tabs.forEach(tab => tab.addEventListener('click', () => {
    if (tab.getAttribute('aria-pressed') === 'true') return;
    const hash = tab.dataset.lab === 'art' ? 'art/' + artworks[current].dataset.choice : tab.dataset.lab;
    history.pushState(null, '', '#' + hash);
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
