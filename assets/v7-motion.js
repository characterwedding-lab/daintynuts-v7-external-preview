(function activate() {
  'use strict';
  if (!document.querySelector('#main').hasChildNodes()) {
    document.addEventListener('dn-v7-rendered', activate, { once: true });
    return;
  }

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const compact = matchMedia('(max-width: 900px)');
  const hero = document.querySelector('.hero');
  const mast = document.querySelector('.mast');
  const nav = mast.querySelector('nav');
  const toggle = mast.querySelector('#menu');
  const easing = 'cubic-bezier(.22,.72,.16,1)';
  const resetNavAccess = () => {
    nav.inert = compact.matches && toggle.getAttribute('aria-expanded') === 'false';
  };
  resetNavAccess();
  new MutationObserver(resetNavAccess).observe(toggle, { attributes: true, attributeFilter: ['aria-expanded'] });
  compact.addEventListener('change', resetNavAccess);

  let slideAnimations = [];
  function changeSlide(copy, stage, direction, render) {
    slideAnimations.forEach(animation => animation.cancel());
    slideAnimations = [];
    if (reduced.matches || !copy.animate) {
      render();
      return;
    }

    // Snapshot the outgoing frame without keeping duplicate links or headings.
    const outgoing = copy.cloneNode(true);
    outgoing.removeAttribute('id');
    outgoing.classList.add('hero-previous');
    outgoing.setAttribute('aria-hidden', 'true');
    outgoing.inert = true;
    const oldBox = copy.getBoundingClientRect();
    const wrapBox = copy.parentElement.getBoundingClientRect();
    Object.assign(outgoing.style, {
      top: oldBox.top - wrapBox.top + 'px',
      left: oldBox.left - wrapBox.left + 'px',
      width: oldBox.width + 'px',
    });
    copy.after(outgoing);
    render();

    const edge = direction > 0 ? 'inset(0 0 0 100%)' : 'inset(0 100% 0 0)';
    const reverseEdge = direction > 0 ? 'inset(0 100% 0 0)' : 'inset(0 0 0 100%)';
    const previous = outgoing.animate(
      [{ clipPath: 'inset(0)', opacity: 1 }, { clipPath: reverseEdge, opacity: .15 }],
      { duration: 740, easing },
    );
    previous.finished.then(() => outgoing.remove(), () => outgoing.remove());
    const next = copy.animate(
      [{ clipPath: edge, transform: 'translateX(' + direction * 18 + 'px)' },
       { clipPath: 'inset(0)', transform: 'translateX(0)' }],
      { duration: 920, easing },
    );
    const depth = stage.querySelector('.hero-art').animate(
      [{ transform: 'scale(1.105)' }, { transform: 'scale(1.055)' }],
      { duration: 1180, easing },
    );
    slideAnimations = [previous, next, depth];
  }
  window.dnV7Motion = { changeSlide };

  let observer;
  function clearMotion() {
    slideAnimations.forEach(animation => animation.cancel());
    slideAnimations = [];
    observer?.disconnect();
    document.querySelectorAll('.is-entering, .has-intro').forEach(el => {
      el.classList.remove('is-entering', 'has-intro');
    });
  }
  reduced.addEventListener('change', () => {
    if (reduced.matches) clearMotion();
  });
  if (reduced.matches) return;

  if (hero) {
    // The brand opening is decorative, skippable and runs once per tab.
    let viewed = false;
    try {
      viewed = sessionStorage.getItem('dn_v72_intro') === '1';
      sessionStorage.setItem('dn_v72_intro', '1');
    } catch {
      // Storage can be unavailable in a preview frame.
    }
    if (!viewed) {
      hero.classList.add('has-intro');
      const finish = () => {
        hero.classList.remove('has-intro');
        window.removeEventListener('pointerdown', finish);
        window.removeEventListener('keydown', finish);
        hero.removeEventListener('animationend', finishCurtain);
      };
      const finishCurtain = event => {
        if (event.animationName === 'v7-brand-curtain' || event.animationName === 'v7-home-opening-line') finish();
      };
      hero.addEventListener('animationend', finishCurtain);
      window.addEventListener('pointerdown', finish, { once: true, passive: true });
      window.addEventListener('keydown', finish, { once: true });
      // Start the fallback after the browser can schedule a visible frame.
      requestAnimationFrame(() => setTimeout(finish, 1700));
    }
  }

  if ('IntersectionObserver' in window) {
    observer = new IntersectionObserver(entries => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        observer.unobserve(target);
        if (reduced.matches || target.contains(document.activeElement) || (location.hash && !target.closest(".company-feature"))) continue;
        target.classList.add('is-entering');
        // Each effect is one shot. The base style stays visible.
        function end(event) {
          const expected = target.matches(".company-process > li") ? "company-line" :
            target.closest(".company-feature") ? "company-rise" : "v7-rule-in";
          if (event.target !== target || event.animationName !== expected) return;
          target.classList.remove('is-entering');
          target.removeEventListener('animationend', end);
        }
        target.addEventListener('animationend', end);
      }
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });
    document.querySelectorAll('.screen:not(.hero), .block, .company-process > li, .company-metrics > div, .company-risks > li').forEach(el => observer.observe(el));
  }
})();
