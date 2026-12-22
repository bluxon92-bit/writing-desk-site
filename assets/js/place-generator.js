// Shared engine for the place name generators. Name parts live in _data/place_names/.
(function () {
  const data = JSON.parse(document.getElementById('gen-data').textContent);
  const $ = id => document.getElementById(id);
  const pick = a => a[Math.floor(Math.random() * a.length)];
  let history = [];

  // Build one name from a style: a pattern such as "{a}{b}" filled from the style's parts.
  function build(style) {
    const used = [];
    const name = pick(style.patterns).replace(/\{(\w+)\}/g, (_, key) => {
      let part = pick(style.parts[key]);
      for (let i = 0; i < 8 && used.includes(part.toLowerCase()); i++) part = pick(style.parts[key]);
      used.push(part.toLowerCase());
      return part;
    });
    return name.charAt(0).toUpperCase() + name.slice(1);
  }

  // Reject tripled letters, repeated chunks ("Ashash") and awkward vowel pile-ups.
  const awkward = n => /(.)\1\1/i.test(n) || /(\p{L}{3,})\1/iu.test(n) || /[aeiou]{4}/i.test(n);

  function getNames(count) {
    const chosen = $('gen-style').value;
    const names = new Map();
    for (let tries = 0; names.size < count && tries < count * 40; tries++) {
      const style = chosen === 'any' ? pick(data.styles) : data.styles.find(s => s.id === chosen);
      const name = build(style);
      if (!awkward(name)) names.set(name, style.label);
    }
    return [...names.keys()];
  }

  function copy(text, done) {
    if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, () => {});
  }

  function flash(el, message, original) {
    el.textContent = message;
    setTimeout(() => { el.textContent = original; }, 1500);
  }

  function generate() {
    const output = $('gen-output');
    output.innerHTML = '<div class="name-grid"></div>';
    getNames(parseInt($('gen-count').value, 10)).forEach(name => {
      const pill = document.createElement('div');
      pill.className = 'name-pill';
      const label = document.createElement('span');
      label.textContent = name;
      const hint = document.createElement('span');
      hint.className = 'copy-hint';
      hint.textContent = 'Click to copy';
      pill.append(label, hint);
      pill.addEventListener('click', () => copy(name, () => {
        pill.classList.add('copied');
        flash(hint, 'Copied!', 'Click to copy');
        setTimeout(() => pill.classList.remove('copied'), 1500);
      }));
      output.firstChild.appendChild(pill);
      history.unshift(name);
    });
    history = history.slice(0, 40);
    $('gen-actions').style.display = 'flex';
    renderHistory();
  }

  function renderHistory() {
    $('gen-history').style.display = history.length ? 'block' : 'none';
    $('history-list').replaceChildren(...history.map(name => {
      const tag = document.createElement('span');
      tag.className = 'history-tag';
      tag.textContent = name;
      tag.addEventListener('click', () => copy(name, () => {}));
      return tag;
    }));
  }

  $('btn-generate').addEventListener('click', generate);
  $('btn-regen').addEventListener('click', generate);
  $('gen-style').addEventListener('change', generate);
  $('btn-clear').addEventListener('click', () => { history = []; renderHistory(); });
  $('btn-copy-all').addEventListener('click', () => {
    const all = [...document.querySelectorAll('.name-pill > span:first-child')].map(el => el.textContent).join('\n');
    copy(all, () => flash($('btn-copy-all'), 'Copied!', 'Copy all'));
  });
  generate();
})();
