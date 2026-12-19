(() => {
  const lab = document.querySelector('#demo');
  const viewer = document.querySelector('#artViewer');
  const art = lab.querySelector('.art-stage');
  const synth = lab.querySelector('.synth-stage');
  const bot = lab.querySelector('.bot-stage');
  const pause = lab.querySelector('.toggle-motion');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const briefs = {
    harbor: ['Kraken’s Landing', lab.querySelector('.brief').textContent, art.querySelector('img').alt],
    scout: ['Shutterbug', '“Turn a beat-up rangefinder into a spider. Scuff the paint around the screws. Make it look like it just heard the autofocus motor.”', 'An orange and cream camera robot on jointed legs with two huge green lenses.'],
    moth: ['Porch Light', '“A clockwork moth with stained-glass wings. Let the light spill onto the moss. Yes, this is for a loot drop.”', 'A mechanical moth with gold tracery and emerald glass wings perched on moss.'],
    studio: lab.querySelector('[data-panel="ui"] .brief').textContent,
    sorbet: '“Give it strawberry ice cream colors, round keys, and the emotional stability I’ve been looking for in a DAW.”',
    retro: '“Make it look like it takes quarters. Chunky shadows, loud colors, and absolutely no respect for the year we’re in.”',
    hover: lab.querySelector('[data-panel="motion"] .brief').textContent,
    scan: '“Have him sweep the floor with a scanner. He’s looking for the semicolon I deleted.”',
    panic: '“The build passed locally. Production would like a word.”'
  };

  function select(button, group) {
    group.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
  }

  const tabs = lab.querySelectorAll('[data-lab]');
  tabs.forEach(tab => tab.addEventListener('click', () => {
    select(tab, tabs);
    lab.querySelectorAll('[data-panel]').forEach(panel => panel.hidden = panel.dataset.panel !== tab.dataset.lab);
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
      if (panel.dataset.panel === 'art') return showArt(button);
      panel.querySelector('.brief').textContent = briefs[choice];
      if (panel.dataset.panel === 'ui') synth.dataset.theme = choice;
      else bot.dataset.pose = choice;
    });
  });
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

  // Short synthesized notes only after a key press. No sound files or autoplay.
  const voices = synth.querySelectorAll('[data-wave]');
  let voice = 'sine';
  let audio;
  const wave = synth.querySelector('#wave');
  function waveform(cycles) {
    let path = '';
    for (let x = 0; x <= 240; x++) {
      const phase = Math.sin(x / 240 * cycles * 2 * Math.PI);
      const y = voice === 'square' ? Math.sign(phase) : voice === 'triangle' ? 2 * Math.asin(phase) / Math.PI : phase;
      path += (x ? 'L' : 'M') + x + ' ' + (32 - y * 23).toFixed(1);
    }
    wave.setAttribute('d', path);
  }
  let pitch = 1;
  voices.forEach(button => button.onclick = () => {
    select(button, voices);
    voice = button.dataset.wave;
    waveform(4 * pitch);
  });

  const shortcuts = 'asdfghjk';
  const keys = synth.querySelector('.keys');
  [0,2,4,5,7,9,11,12].forEach((step, index) => {
    const key = document.createElement('button');
    const label = 'CDEFGABC'[index] + (index === 7 ? '5' : '4');
    key.textContent = shortcuts[index].toUpperCase();
    key.setAttribute('aria-label', 'Play ' + label);
    keys.append(key);
    key.onclick = () => {
      pitch = 2 ** (step / 12);
      synth.querySelector('#pitch').textContent = label;
      waveform(4 * pitch);
      key.classList.add('sounding');
      setTimeout(() => key.classList.remove('sounding'), 170);
      if (!window.AudioContext) return;
      audio ??= new AudioContext();
      if (audio.state === 'suspended') audio.resume();
      const oscillator = audio.createOscillator();
      const amp = audio.createGain();
      const t = audio.currentTime;
      oscillator.type = voice;
      oscillator.frequency.value = 261.626 * pitch;
      amp.gain.setValueAtTime(0, t);
      amp.gain.linearRampToValueAtTime(voice === 'square' ? .045 : .115, t + .012);
      amp.gain.exponentialRampToValueAtTime(.0001, t + .7);
      oscillator.connect(amp).connect(audio.destination);
      oscillator.start(t);
      oscillator.stop(t + .72);
    };
  });
  document.addEventListener('keydown', event => {
    const inSynth = synth.closest('.lab').contains(document.activeElement) ||
      document.querySelector('[data-lab="ui"]:focus');
    if (!inSynth || event.repeat || event.ctrlKey || event.altKey || event.metaKey || event.target.isContentEditable ||
        event.target.matches('input,textarea,select')) return;
    const index = shortcuts.indexOf(event.key.toLowerCase());
    if (index >= 0 && synth.offsetWidth) keys.children[index].click();
  });
})();
