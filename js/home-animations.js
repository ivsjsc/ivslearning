// Small helper for scroll reveal animations (lightweight, no external deps)
(function () {
  const revealTargets = document.querySelectorAll('[data-reveal]');
  if (!('IntersectionObserver' in window) || revealTargets.length === 0) return;

  const obs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('reveal-visible');
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  revealTargets.forEach(t => obs.observe(t));

  // small hover floating for hero illustration
  const hero = document.querySelector('.hero-illustration');
  if (hero) {
    let mx = 0, my = 0;
    hero.addEventListener('mousemove', e => {
      const rect = hero.getBoundingClientRect();
      mx = (e.clientX - rect.left - rect.width / 2) / 24;
      my = (e.clientY - rect.top - rect.height / 2) / 36;
      hero.style.transform = `translate3d(${mx}px, ${my}px, 0) scale(1.01)`;
    });
    hero.addEventListener('mouseleave', () => { hero.style.transform = ''; });
  }

})();
