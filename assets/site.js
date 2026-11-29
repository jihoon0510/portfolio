/* ——— Quick site settings (edit here or let /setup-site update them) ——— */
const SITE_CONFIG = {
  timeZone: 'Asia/Seoul',
  cityLabel: 'Seoul',
  contactEmail: '',
  robotLines: [
    '삐빅.',
    '배선 점검 중...',
    '방수는 했어?',
    'BOTS 확인했어?',
    null, // auto time-of-day message
    '여분 릴레이는 챙겼지?'
  ]
};

/* ——— Reveal + ink: add .in once in view ——— */
const watch = (sel, opts) => {
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), opts);
  document.querySelectorAll(sel).forEach(el => io.observe(el));
};
watch('.reveal', {threshold: .12, rootMargin: '0px 0px -60px 0px'});
// ink is drawn only once the whole mark is on screen; a negative rootMargin would never fire for the footer
watch('.em, .doodle', {threshold: 1});

/* ——— Theme: light by default; the toggle's choice is remembered (the head script applies it before first paint) ——— */
const themeBtn = document.querySelector('.theme-toggle');
if (themeBtn) {
  const root = document.documentElement, meta = document.querySelector('meta[name="theme-color"]');
  const apply = dark => {
    if (dark) root.dataset.theme = 'dark'; else delete root.dataset.theme;
    if (meta) meta.content = dark ? '#0d1014' : '#fcfaf6';
    themeBtn.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
  };
  apply(root.dataset.theme === 'dark');
  themeBtn.addEventListener('click', () => {
    const dark = root.dataset.theme !== 'dark';
    apply(dark);
    try { localStorage.setItem('theme', dark ? 'dark' : 'light'); } catch (e) {}
  });
}

/* ——— Footer clock: local time in your city ——— */
const clock = document.querySelector('.clock');
if (clock) {
  const fmt = new Intl.DateTimeFormat('en-US', {timeZone: SITE_CONFIG.timeZone, hour: 'numeric', minute: '2-digit'});
  const tick = () => clock.textContent = fmt.format(new Date()).replace(/\s+/g, ' ') + ' in ' + SITE_CONFIG.cityLabel;
  tick(); setInterval(tick, 15000);
}

/* ——— Back/forward cache: reload detail pages so animations replay ——— */
addEventListener('pageshow', e => { if (e.persisted && document.querySelector('.back')) location.reload(); });

/* ——— Easter egg: poke the footer robot ——— */
const robot = document.querySelector('.robot'), bubble = document.querySelector('.bubble');
if (robot && bubble) {
  let pokes = 0;
  robot.addEventListener('click', () => {
    const hour = +new Intl.DateTimeFormat('en-US', {timeZone: SITE_CONFIG.timeZone, hour: 'numeric', hourCycle: 'h23'}).format(new Date());
    const lines = SITE_CONFIG.robotLines.map(l => l !== null ? l : (hour >= 22 || hour < 6 ? '늦었어. 이제 자.' : '커피 한잔 했어?'));
    const line = lines[pokes++ % lines.length];
    if (line.includes('<a ')) bubble.innerHTML = line; else bubble.textContent = line;
    for (const [el, cls] of [[robot, 'hop'], [bubble, 'say']]) { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }
  });
}

/* ——— Resume tabs (resume page only) ——— */
const tabButtons = document.querySelectorAll('.res-tabs button[data-tab]');
const tabPanels = document.querySelectorAll('.res-tab');
function showTab(name){
  tabButtons.forEach(b=>{ const on = b.dataset.tab===name; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); });
  tabPanels.forEach(p=>p.classList.toggle('on', p.id==='tab-'+name));
}
tabButtons.forEach(b=>b.addEventListener('click', ()=>showTab(b.dataset.tab)));
const tabFromHash = () => { if (document.getElementById('tab-' + location.hash.slice(1))) showTab(location.hash.slice(1)); };
tabFromHash(); addEventListener('hashchange', tabFromHash);

const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ——— Count-up numbers in diagrams ——— */
const countIO = new IntersectionObserver((entries)=>{
  entries.forEach(e=>{
    if(!e.isIntersecting) return;
    countIO.unobserve(e.target);
    if(reduceMotion) return;
    e.target.querySelectorAll('[data-count]').forEach(el=>{
      const end = parseFloat(el.dataset.count), t0 = performance.now();
      const tick = now=>{
        const k = Math.min(1, (now - t0) / 1400), ease = 1 - Math.pow(1 - k, 3);
        el.textContent = (end * ease).toFixed(+(el.dataset.dec ?? 2));
        if(k < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  });
},{threshold:.4});
document.querySelectorAll('.art:has([data-count])').forEach(el=>countIO.observe(el));
