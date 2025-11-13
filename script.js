 /* Mobile nav toggle */
    const burger = document.getElementById('burger');
    const navLinks = document.getElementById('navLinks');
    burger.addEventListener('click', () => {
      const expanded = burger.getAttribute('aria-expanded') === 'true';
      burger.setAttribute('aria-expanded', String(!expanded));
      if (navLinks.style.display === 'flex') {
        navLinks.style.display = '';
      } else {
        navLinks.style.display = 'flex';
        navLinks.style.flexDirection = 'column';
        navLinks.style.position = 'absolute';
        navLinks.style.right = '20px';
        navLinks.style.top = '70px';
        navLinks.style.background = 'linear-gradient(180deg, rgba(255,255,255,0.02), rgba(0,0,0,0.2))';
        navLinks.style.padding = '12px';
        navLinks.style.borderRadius = '10px';
      }
    });

    /* Smooth scroll for internal links */
    document.querySelectorAll('a[href^="#"]').forEach(a => {
      a.addEventListener('click', (e) => {
        const href = a.getAttribute('href');
        if (href && href.length > 1) {
          const el = document.querySelector(href);
          if (el) {
            e.preventDefault();
            el.scrollIntoView({ behavior: 'smooth', block: 'start' });
            // close mobile nav if open
            if (window.innerWidth <= 860) {
              navLinks.style.display = '';
              burger.setAttribute('aria-expanded', 'false');
            }
          }
        }
      });
    });

    /* Gallery lightbox */
    const projects = Array.from(document.querySelectorAll('.project'));
    const lightbox = document.getElementById('lightbox');
    const lbImg = document.getElementById('lbImg');
    const lbClose = document.getElementById('lbClose');
    const lbPrev = document.getElementById('lbPrev');
    const lbNext = document.getElementById('lbNext');
    const lbTitle = document.getElementById('lbTitle');

    const gallery = projects.map(p => ({
      img: p.dataset.img,
      title: p.querySelector('h3') ? p.querySelector('h3').textContent.trim() : ''
    }));

    let current = 0;

    function openLightbox(i) {
      current = i;
      lbImg.src = gallery[current].img;
      lbImg.alt = gallery[current].title || 'Gallery preview';
      lbTitle.textContent = gallery[current].title || '';
      lightbox.classList.add('active');
      lightbox.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
      // focus management
      lbClose.focus();
    }

    function closeLightbox() {
      lightbox.classList.remove('active');
      lightbox.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
      // return focus to the project card
      const card = projects[current];
      if (card) card.focus();
    }

    projects.forEach((p, i) => {
      // click
      p.addEventListener('click', () => openLightbox(i));
      // keyboard (Enter/Space)
      p.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openLightbox(i);
        }
      });
    });

    lbClose.addEventListener('click', closeLightbox);
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });

    lbPrev.addEventListener('click', () => {
      current = (current - 1 + gallery.length) % gallery.length;
      openLightbox(current);
    });
    lbNext.addEventListener('click', () => {
      current = (current + 1) % gallery.length;
      openLightbox(current);
    });

    document.addEventListener('keydown', (e) => {
      if (!lightbox.classList.contains('active')) return;
      if (e.key === 'ArrowLeft') lbPrev.click();
      if (e.key === 'ArrowRight') lbNext.click();
      if (e.key === 'Escape') lbClose.click();
    });

    /* Touch swipe support for lightbox image */
    let startX = 0;
    lbImg.addEventListener('touchstart', (e) => {
      startX = e.changedTouches[0].clientX;
    }, { passive: true });
    lbImg.addEventListener('touchend', (e) => {
      const dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 40) {
        if (dx < 0) lbNext.click();
        else lbPrev.click();
      }
    });

    /* Contact form (demo: no external network) */
    const form = document.getElementById('contactForm');
    const formStatus = document.getElementById('formStatus');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('name').value.trim();
      const email = document.getElementById('email').value.trim();
      const message = document.getElementById('message').value.trim();
      if (!name || !email || !message) {
        formStatus.textContent = 'Please complete all fields.';
        return;
      }
      // basic email pattern check
      const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!re.test(email)) {
        formStatus.textContent = 'Please enter a valid email address.';
        return;
      }
      formStatus.textContent = 'Sending...';
      // simulated send (no external calls)
      setTimeout(() => {
        formStatus.textContent = 'Message sent — thank you! We will reply within 48 hours.';
        form.reset();
      }, 800);
    });

    /* Small accessibility improvement: trap focus inside lightbox when open */
    document.addEventListener('focus', function handleFocus(e) {
      if (!lightbox.classList.contains('active')) return;
      if (!lightbox.contains(e.target)) {
        e.stopPropagation();
        lbClose.focus();
      }
    }, true);

    /* Ensure images exist: fallback (if an image fails to load, hide it and show title) */
    document.querySelectorAll('.project img').forEach(img => {
      img.addEventListener('error', () => {
        img.style.display = 'none';
        const meta = img.closest('.project').querySelector('.meta');
        if (meta) {
          const notice = document.createElement('div');
          notice.textContent = 'Image unavailable';
          notice.style.color = 'var(--muted)';
          notice.style.padding = '12px';
          meta.prepend(notice);
        }
      });
    });

    /* Small improvement: keyboard focus styles for project items */
    document.addEventListener('keyup', (e) => {
      if (e.key === 'Tab') document.body.classList.add('show-focus-outlines');
    });