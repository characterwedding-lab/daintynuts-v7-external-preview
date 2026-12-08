(function activate() {
  'use strict';
  if (!document.querySelector('#main').hasChildNodes()) {
    document.addEventListener('dn-v7-rendered', activate, { once: true });
    return;
  }

  const hero = document.querySelector('.hero');
  if (!hero) return;

  const map = document.querySelector('.story-map');
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  const stages = new Map([
    [hero, { animation: hero.querySelector('.hero-orbits'), visible: false }],
    [map, { animation: map.querySelector('.story-map-lines'), visible: false }],
  ]);
  const sync = () => {
    stages.forEach(({ animation, visible }) => {
      if (visible && !preference.matches && !document.hidden) animation.unpauseAnimations?.();
      else animation.pauseAnimations?.();
    });
  };
  sync();
  preference.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(({ target, isIntersecting }) => { stages.get(target).visible = isIntersecting; });
      sync();
    });
    stages.forEach((_, stage) => observer.observe(stage));
  }

  const nodes = map.querySelectorAll('details');
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
  nodes.forEach(node => {
    node.addEventListener('pointerenter', event => {
      if (finePointer.matches && event.pointerType === 'mouse') node.open = true;
    });
    node.addEventListener('pointerleave', event => {
      if (finePointer.matches && event.pointerType === 'mouse' && !node.matches(':focus-within')) node.open = false;
    });
    node.addEventListener('toggle', () => {
      if (node.open) nodes.forEach(peer => { if (peer !== node) peer.open = false; });
    });
    node.addEventListener('keydown', event => {
      if (event.key !== 'Escape' || !node.open) return;
      event.stopPropagation();
      node.open = false;
      node.querySelector('summary').focus();
    });
  });
})();
