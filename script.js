/* sunnestube.ch – kleine Interaktionen, kein Framework */
(function () {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Header: kompakt nach dem Scrollen */
  const header = document.querySelector('.header');
  const onScroll = () => header && header.classList.toggle('is-scrolled', window.scrollY > 24);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* Mobile-Menü */
  const toggle = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.nav');
  if (toggle && nav) {
    toggle.addEventListener('click', () => {
      const open = nav.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', String(open));
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) {
        nav.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.focus();
      }
    });
    nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
      nav.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
    }));
  }

  /* Elemente beim Scrollen einmal sanft einblenden.
     Nur eine Ebene (keine Abschnitte UND deren Inhalt), und nach dem Einblenden
     werden die Klassen wieder entfernt, damit Hover-Effekte nicht verzögert reagieren. */
  const targets = document.querySelectorAll('.two-col, .section-head, .region, .guests, .contact, .gallery img, .comfort > div, .season, .info, .plan');
  if (!reduce && 'IntersectionObserver' in window) {
    targets.forEach(el => el.classList.add('reveal'));
    const done = (el) => { el.classList.remove('reveal', 'is-visible'); el.style.removeProperty('--reveal-delay'); };
    const io = new IntersectionObserver((entries) => {
      /* Was gleichzeitig ins Bild kommt, wird leicht gestaffelt – auf dem Handy also kaum, am Desktop reihenweise */
      entries.filter(e => e.isIntersecting).forEach((e, i) => {
        const el = e.target;
        const delay = Math.min(i, 5) * 70;
        io.unobserve(el);
        if (delay) el.style.setProperty('--reveal-delay', delay + 'ms');
        el.classList.add('is-visible');
        setTimeout(() => done(el), delay + 650);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    targets.forEach(el => io.observe(el));
  }

  /* Lightbox für die Galerie */
  const imgs = Array.from(document.querySelectorAll('.gallery img, .tilt img, .region img, .hero-photo img, .plan img'));
  if (imgs.length) {
    const lb = document.createElement('div');
    lb.className = 'lightbox';
    lb.setAttribute('role', 'dialog');
    lb.setAttribute('aria-modal', 'true');
    lb.setAttribute('aria-label', 'Bildansicht');
    lb.innerHTML =
      '<button class="lb-close" aria-label="Schliessen">&times;</button>' +
      '<button class="lb-prev" aria-label="Vorheriges Bild">&#8249;</button>' +
      '<figure><img alt=""><figcaption></figcaption></figure>' +
      '<button class="lb-next" aria-label="Nächstes Bild">&#8250;</button>';
    document.body.appendChild(lb);
    const lbImg = lb.querySelector('img');
    const cap = lb.querySelector('figcaption');
    let idx = 0, lastFocus = null;

    const show = (i) => {
      idx = (i + imgs.length) % imgs.length;
      const src = imgs[idx].currentSrc || imgs[idx].src;
      const reveal = () => lbImg.classList.remove('is-swapping');
      lbImg.classList.add('is-swapping');
      lbImg.onload = reveal;
      lbImg.onerror = reveal;
      lbImg.src = src;
      lbImg.alt = imgs[idx].alt;
      cap.textContent = imgs[idx].alt;
      if (lbImg.complete) requestAnimationFrame(reveal);
    };
    const open = (i) => { lastFocus = document.activeElement; show(i); lb.classList.add('is-open'); document.body.style.overflow = 'hidden'; lb.querySelector('.lb-close').focus(); };
    const close = () => { lb.classList.remove('is-open'); document.body.style.overflow = ''; if (lastFocus) lastFocus.focus(); };

    imgs.forEach((img, i) => {
      img.classList.add('is-zoomable');
      img.setAttribute('tabindex', '0');
      img.setAttribute('role', 'button');
      img.addEventListener('click', () => open(i));
      img.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(i); } });
    });
    lb.querySelector('.lb-close').addEventListener('click', close);
    lb.querySelector('.lb-prev').addEventListener('click', () => show(idx - 1));
    lb.querySelector('.lb-next').addEventListener('click', () => show(idx + 1));
    lb.addEventListener('click', e => { if (e.target === lb) close(); });
    document.addEventListener('keydown', e => {
      if (!lb.classList.contains('is-open')) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') show(idx - 1);
      if (e.key === 'ArrowRight') show(idx + 1);
      if (e.key === 'Tab') {
        /* Fokus bleibt in der Bildansicht */
        const btns = Array.from(lb.querySelectorAll('button'));
        const pos = btns.indexOf(document.activeElement);
        e.preventDefault();
        btns[(pos + (e.shiftKey ? -1 : 1) + btns.length) % btns.length].focus();
      }
    });
    let x0 = null;
    lb.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', e => {
      if (x0 === null) return;
      const dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 50) show(dx < 0 ? idx + 1 : idx - 1);
      x0 = null;
    });
  }

  /* Aktiven Menüpunkt markieren */
  const sections = Array.from(document.querySelectorAll('main section[id]'));
  const links = Array.from(document.querySelectorAll('.nav a[href^="#"]'));
  if (sections.length && links.length && 'IntersectionObserver' in window) {
    const spy = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        links.forEach(l => l.classList.toggle('is-active', l.getAttribute('href') === '#' + e.target.id));
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    sections.forEach(s => spy.observe(s));
  }
})();
