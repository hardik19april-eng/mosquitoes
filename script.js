const $ = id => document.getElementById(id);
const TOTAL = 110e12, DAY = 86400, YEAR = 365 * DAY;
const fmt = n => Math.round(n).toLocaleString('en-IN');
const time = s => s < 60 ? s.toFixed(0) + ' seconds' : s < 3600 ? (s / 60).toFixed(1) + ' minutes' : s < DAY ? (s / 3600).toFixed(1) + ' hours' : s < YEAR ? (s / DAY).toFixed(1) + ' days' : fmt(s / YEAR) + ' years';
let step = 0, score = 0, v = {}, timers = [], myRate = 0.7;

function button(text, box, fn) {
  const b = document.createElement('button');
  b.textContent = text; b.onclick = () => fn(b); $(box).append(b); return b;
}
function points(p) { score += p; $('score').textContent = 'Score ' + score; }
function slider(id, label, min, max, val, show, draw, inc = 1) {
  const l = document.createElement('label');
  l.innerHTML = `${label}: <output></output><input type="range" min="${min}" max="${max}" step="${inc}" value="${val}">`;
  const input = l.querySelector('input');
  const set = () => { v[id] = +input.value; l.querySelector('output').textContent = show(v[id]); };
  set(); input.oninput = () => { set(); draw(); };
  $('controls').append(l);
}
function guess(q, options, answer, then) {
  $('guess').innerHTML = `<p><b>${q}</b></p>`;
  let done = false;
  options.forEach((o, i) => button(o, 'guess', b => {
    if (done) return;
    done = true;
    b.className = i === answer ? 'right' : 'wrong';
    $('guess').querySelectorAll('button')[answer].className = 'right';
    if (i === answer) points(10);
    then();
  }));
}
function next(label = 'Next') {
  if (!$('nav').children.length) button(label, 'nav', () => { step++; load(); scrollTo(0, 0); });
}
// A challenge gives points once when its target is reached.
function challenge(met) {
  if (met && !v.won) { v.won = true; points(15); }
  return v.won ? '\n✅ Challenge done!' : '';
}

const chapters = [
  ['Warm up your swatting hand', 'You have 45 seconds. Swat as many as you can. Your speed matters later.', () => {
    button('Start swatting', 'controls', b => {
      b.remove();
      $('visual').innerHTML = '<div class="room" id="room"></div>';
      let kills = 0, left = 45;
      const move = m => { m.style.left = Math.random() * 85 + '%'; m.style.top = Math.random() * 80 + '%'; };
      for (let i = 0; i < 4; i++) {
        const m = button('🦟', 'room', () => { kills++; points(1); move(m); $('out').textContent = `Swatted: ${kills}. Time left: ${left}s`; });
        m.className = 'bug'; m.setAttribute('aria-label', 'Swat mosquito'); move(m);
        timers.push(setInterval(() => move(m), 900 + i * 250));
      }
      timers.push(setInterval(() => {
        $('out').textContent = `Swatted: ${kills}. Time left: ${--left}s`;
        if (left) return;
        timers.forEach(clearInterval); $('room').remove();
        myRate = Math.max(kills / 45, 0.1);
        $('out').textContent = `You got ${kills}. At that speed, clearing all 110 trillion alone would take ${time(TOTAL / myRate)}.`;
        next();
      }, 1000));
    });
  }],
  ['One rupee per mosquito', 'Someone pays ₹1 for every mosquito. You kill one per second and never sleep.', () => {
    guess('How long until you have ₹10 lakh (one million)?', ['About 12 days', 'About 116 days', 'About 3 years'], 0, () => {
      const draw = () => {
        $('out').textContent = `₹ per day: ${fmt(v.r * DAY)}\n₹10 lakh: ${time(1e6 / v.r)}\n₹1 crore: ${time(1e7 / v.r)}\nAll 110 trillion: ${time(TOTAL / v.r)}` + challenge(1e7 / v.r <= 7 * DAY);
      };
      slider('r', 'Kills per second', 1, 30, 1, x => x, draw);
      $('story').textContent = 'At one per second, 116 days gets you ₹1 crore, ten times a million. Challenge: earn ₹1 crore within a week.';
      draw(); next();
    });
  }],
  ['Call for backup', 'Share the work. Everyone kills at the same steady pace. Challenge: finish all 110 trillion in under 4 hours.', () => {
    const people = () => Math.min(8e9, Math.round(10 ** (v.p / 10)));
    const draw = () => {
      $('visual').innerHTML = `<div class="pile">${'🧍'.repeat(Math.ceil(v.p / 3) + 1)}</div>`;
      $('out').textContent = `Each person kills: ${fmt(TOTAL / people())}\nTime needed: ${time(TOTAL / people() / v.r)}` + challenge(TOTAL / people() / v.r < 4 * 3600);
      if (v.won) next();
    };
    slider('p', 'People helping', 0, 100, 0, x => fmt(Math.min(8e9, 10 ** (x / 10))), draw);
    slider('r', 'Kills per second each', 0.5, 3, 1, x => x, draw, 0.5);
    draw();
  }],
  ['Weigh the victims', 'Now sweep them all into one heap. An average mosquito here weighs 2.5 mg.', () => {
    guess('How many 5-tonne elephants would balance them?', ['550', '55,000', '55 lakh'], 1, () => {
      const draw = () => {
        const t = TOTAL * v.mg / 1e9;
        $('visual').innerHTML = `<div class="pile">${'🐘'.repeat(Math.round(t / 5 / 2500))}</div><p>Each 🐘 here stands for 2,500 elephants.</p>`;
        $('out').textContent = `Total: ${fmt(t)} tonnes = ${fmt(t / 5)} elephants`;
      };
      slider('mg', 'Weight of one mosquito (mg)', 1, 5, 2.5, x => x, draw, 0.5);
      draw(); next();
    });
  }],
  ['Build the mountain', 'Press them into a cone. Challenge: make it taller than the Qutub Minar (about 73 m) without squashing them any harder than 500 kg per cubic metre.', () => {
    const draw = () => {
      const h = 3 * (TOTAL * 2.5e-6 / v.d) / (Math.PI * (v.w / 2) ** 2);
      const px = Math.min(1.8, 290 / Math.max(h, 73));
      $('visual').innerHTML = `<div class="scene"><div class="hill" style="width:${Math.min(v.w * px, 480)}px;max-width:75%;height:${h * px}px"></div><div class="tower" style="height:${73 * px}px" title="Qutub Minar"></div></div>`;
      $('out').textContent = `Height: ${h.toFixed(1)} m, about ${Math.round(h / 3.1)} storeys (striped tower: Qutub Minar)` + challenge(h > 73 && v.d <= 500);
      next();
    };
    slider('w', 'Base width (m)', 80, 400, 200, x => x, draw, 5);
    slider('d', 'Density (kg per cubic metre)', 200, 1000, 500, x => x, draw, 50);
    draw();
  }],
  ['Now try ants', 'Scientists estimate about 20 quadrillion ants on Earth. The IMF puts 2026 world output at about $128 trillion.', () => {
    guess('At ₹1 per ant, could you beat the whole world economy?', ['Yes', 'No, not even close'], 0, () => {
      const draw = () => {
        const ants = v.a * 1e15 * v.pay, world = 128e12 * v.fx, max = Math.max(ants, world);
        $('visual').innerHTML = [['Your ant money', ants], ['World economy, one year', world]].map(([n, x]) => `<div class="meter">${n}: ₹${fmt(x / 1e12)} trillion <i style="width:${x / max * 100}%"></i></div>`).join('');
        $('out').textContent = `You have ${(ants / world).toFixed(2)} times one year of world output.`;
      };
      slider('a', 'Ants (quadrillion)', 1, 30, 20, x => x, draw);
      slider('pay', 'Rupees per ant', 0.25, 5, 1, x => '₹' + x, draw, 0.25);
      slider('fx', 'Rupees per US dollar', 70, 120, 93, x => '₹' + x, draw);
      draw(); next();
    });
  }],
  ['Last check', 'Three questions before you collect your rank.', () => {
    const qs = [['Who finishes faster?', ['You alone', '8 billion people'], 1], ['A wider base makes the mountain…', ['Shorter', 'Taller'], 0], ['Which gives more money at ₹1 each?', ['All mosquitoes', 'All ants'], 1]];
    const ask = i => {
      if (i === qs.length) { $('guess').innerHTML = ''; $('out').textContent = 'All answered.'; return next('See my rank'); }
      guess(...qs[i], () => timers.push(setTimeout(() => ask(i + 1), 900)));
    };
    ask(0);
  }]
];

function load() {
  timers.forEach(clearInterval); timers = []; v = {};
  ['guess', 'controls', 'visual', 'out', 'nav'].forEach(i => $(i).textContent = '');
  $('bar').value = step;
  if (step === chapters.length) {
    $('title').textContent = score >= 130 ? 'Supreme Swatter' : score >= 90 ? 'Mosquito Mathematician' : 'Trainee Swatter';
    $('story').textContent = `You finished with ${score} points. Your own swatting speed was ${myRate.toFixed(1)} per second. These are fun estimates: new mosquitoes are not counted, and wiping out every species would disturb food chains.`;
    button('Play again', 'nav', () => { step = score = 0; points(0); load(); });
    return;
  }
  const [title, story, run] = chapters[step];
  $('title').textContent = title; $('story').textContent = story; run();
}
load();