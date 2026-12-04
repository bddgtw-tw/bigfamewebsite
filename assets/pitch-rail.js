// Slotted upright on the left edge: one slot per 25 px of rail, the slot for the
// current scroll position is lit. Decorative, so it is hidden from assistive tech.
(() => {
  const rail = document.createElement('div');
  rail.className = 'pitch-rail';
  rail.setAttribute('aria-hidden', 'true');
  document.body.appendChild(rail);
  let slots = [];
  const build = () => {
    const n = Math.max(8, Math.floor((rail.clientHeight - 10) / (rail.clientWidth > 10 ? 25 : 20)));
    if (n === slots.length) return;
    rail.innerHTML = '<i></i>'.repeat(n);
    slots = [...rail.children];
    update();
  };
  const update = () => {
    if (!slots.length) return;
    const max = document.documentElement.scrollHeight - innerHeight;
    const k = Math.round((max > 0 ? scrollY / max : 0) * (slots.length - 1));
    slots.forEach((s, i) => s.classList.toggle('on', i === k));
  };
  addEventListener('scroll', update, { passive: true });
  addEventListener('resize', build);
  build();
})();
