/* The small online viva at the top of the home page. One question from each project, again and again. */
(() => {
  const TALKS = [
    ['99 149 255', 'What is an ORM?', 'It connects Python classes to database tables.'],
    ['169 136 255', 'Why do you need Celery?', 'Slow jobs run outside the request, so nobody waits.'],
    ['46 199 179', 'What is overfitting?', 'The model learns the noise and fails on new data.'],
    ['241 163 83', 'What is self-attention?', 'Every word looks at all the other words.'],
    ['232 128 170', 'Mean or median?', 'The median. Extreme values hardly move it.'],
  ];
  const $ = id => document.getElementById(id), call = document.querySelector('.call'), cards = document.querySelectorAll('.subject');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let paused = false, visible = true;
  // Time stands still while the animation is paused, scrolled away or in a hidden tab.
  const wait = ms => new Promise(done => {
    let left = ms;
    const timer = setInterval(() => { if (!paused && visible && !document.hidden) left -= 50; if (left <= 0) { clearInterval(timer); done(); } }, 50);
  });
  // All words are there from the start, only invisible, so nothing moves while they appear.
  const put = (box, text, shown) => { box.innerHTML = `<em>${text.split(' ').map(w => `<i${shown ? ' class="on"' : ''}>${w}</i>`).join(' ')}</em>`; };
  async function say(who, box) {
    $(who).classList.add('talks');
    for (const word of box.querySelectorAll('i')) { word.classList.add('on'); await wait(150); }
    await wait(250);
    $(who).classList.remove('talks');
  }
  function show([colour, question, answer], shown) {
    call.style.setProperty('--c', colour);
    put($('question'), question, shown);
    put($('answer'), answer, shown);
  }
  async function play() {
    for (let i = 0; ; i = (i + 1) % TALKS.length) {
      show(TALKS[i]);
      cards.forEach((card, n) => card.classList.toggle('now', n === i));
      await wait(500);
      await say('examiner', $('question'));
      await wait(450);
      await say('student', $('answer'));
      await wait(2300);
    }
  }
  if (still) { show(TALKS[0], true); $('pause').hidden = true; return; }
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(call);
  $('pause').onclick = () => {
    paused = !paused;
    call.classList.toggle('paused', paused);
    $('pause').setAttribute('aria-label', paused ? 'Play the animation' : 'Pause the animation');
    $('pause').querySelector('path').setAttribute('d', paused ? 'M8 5l11 7-11 7z' : 'M8 5v14M16 5v14');
  };
  play();
})();
