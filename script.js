/**
 * DAKKHAN DARBAR™ — script.js
 * Premium Indian FMCG Spice Brand Website
 */

'use strict';

/* ============================================================
   DOM HELPERS
   ============================================================ */
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

/* ============================================================
   STICKY HEADER
   ============================================================ */
(function initHeader() {
  const header = $('#header');
  if (!header) return;

  const onScroll = () => {
    if (window.scrollY > 50) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll(); // run on load
})();

/* ============================================================
   MOBILE NAVIGATION
   ============================================================ */
(function initMobileNav() {
  const hamburger = $('#hamburger');
  const mobileNav = $('#mobileNav');
  const closeBtn = $('#mobileNavClose');

  if (!hamburger || !mobileNav) return;

  const openNav = () => {
    mobileNav.classList.add('open');
    mobileNav.setAttribute('aria-hidden', 'false');
    hamburger.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  };

  const closeNav = () => {
    mobileNav.classList.remove('open');
    mobileNav.setAttribute('aria-hidden', 'true');
    hamburger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  };

  hamburger.addEventListener('click', openNav);
  if (closeBtn) closeBtn.addEventListener('click', closeNav);

  // Close on link click
  $$('.mobile-nav-link', mobileNav).forEach(link => {
    link.addEventListener('click', closeNav);
  });

  // Close on overlay click (outside links)
  mobileNav.addEventListener('click', (e) => {
    if (e.target === mobileNav) closeNav();
  });

  // Close on Escape
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && mobileNav.classList.contains('open')) closeNav();
  });
})();

/* ============================================================
   SCROLL REVEAL ANIMATION
   ============================================================ */
(function initReveal() {
  const elements = $$('.reveal');
  if (!elements.length) return;

  const options = {
    root: null,
    rootMargin: '0px 0px -60px 0px',
    threshold: 0.1
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target); // animate only once
      }
    });
  }, options);

  elements.forEach(el => observer.observe(el));
})();

/* ============================================================
   BACK TO TOP BUTTON
   ============================================================ */
(function initBackToTop() {
  const btn = $('#backToTop');
  if (!btn) return;

  window.addEventListener('scroll', () => {
    if (window.scrollY > 400) {
      btn.classList.add('visible');
    } else {
      btn.classList.remove('visible');
    }
  }, { passive: true });

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
})();

/* ============================================================
   SMOOTH SCROLL FOR ANCHOR LINKS
   ============================================================ */
(function initSmoothScroll() {
  $$('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const targetId = anchor.getAttribute('href');
      if (targetId === '#') return;
      const target = $(targetId);
      if (!target) return;
      e.preventDefault();
      const headerHeight = parseInt(getComputedStyle(document.documentElement)
        .getPropertyValue('--header-h')) || 72;
      const top = target.getBoundingClientRect().top + window.scrollY - headerHeight;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });
})();

/* ============================================================
   PRODUCT SIZE BUTTONS
   ============================================================ */
(function initSizeButtons() {
  $$('.product-card').forEach(card => {
    const buttons = $$('.size-btn', card);
    buttons.forEach(btn => {
      btn.addEventListener('click', () => {
        buttons.forEach(b => {
          b.classList.remove('active');
          b.setAttribute('aria-pressed', 'false');
        });
        btn.classList.add('active');
        btn.setAttribute('aria-pressed', 'true');
      });
    });
  });
})();

/* ============================================================
   ADD TO CART (UI ONLY — Future e-commerce hook)
   ============================================================ */
(function initCart() {
  $$('.btn-cart').forEach(btn => {
    btn.addEventListener('click', function () {
      const card = this.closest('.product-card');
      const activeSize = $('.size-btn.active', card)?.textContent?.trim() || '100g';
      const productName = $('.product-name', card)?.textContent?.trim() || 'Turmeric';

      // Temporary visual feedback
      const originalText = this.innerHTML;
      this.innerHTML = `
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <path d="M3 8l4 4 6-6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
        Added!
      `;
      this.style.background = '#1a7a4a';
      this.disabled = true;

      setTimeout(() => {
        this.innerHTML = originalText;
        this.style.background = '';
        this.disabled = false;
      }, 2000);

      console.log(`[Cart] ${productName} (${activeSize}) — e-commerce integration pending`);
    });
  });
})();

/* ============================================================
   CONTACT FORM
   ============================================================ */
(function initContactForm() {
  const form = $('#contactForm');
  if (!form) return;

  const noteEl = $('#formNote');

  const setNote = (msg, type = '') => {
    if (!noteEl) return;
    noteEl.textContent = msg;
    noteEl.className = `form-note ${type}`;
  };

  const validatePhone = (phone) => {
    // Accept Indian phone formats
    return /^[6-9]\d{9}$/.test(phone.replace(/[\s\-\+91]/g, ''));
  };

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    setNote('');

    const name = form.name.value.trim();
    const phone = form.phone.value.trim();
    const message = form.message.value.trim();

    if (!name || name.length < 2) {
      setNote('Please enter your full name.', 'error');
      form.name.focus();
      return;
    }
    if (!phone || !validatePhone(phone)) {
      setNote('Please enter a valid 10-digit Indian phone number.', 'error');
      form.phone.focus();
      return;
    }
    if (!message || message.length < 10) {
      setNote('Please write a brief message (at least 10 characters).', 'error');
      form.message.focus();
      return;
    }

    // Show loading state
    const submitBtn = form.querySelector('[type="submit"]');
    const originalHtml = submitBtn.innerHTML;
    submitBtn.innerHTML = `<span>Sending…</span>`;
    submitBtn.disabled = true;

    // Simulate form submission (replace with real API call)
    setTimeout(() => {
      setNote('✓ Thank you! We\'ll get back to you within 24 hours.', 'success');
      form.reset();
      submitBtn.innerHTML = originalHtml;
      submitBtn.disabled = false;

      // Log for debugging / future integration
      console.log('[Form] Submitted:', { name, phone, message });
    }, 1500);
  });
})();

/* ============================================================
   FOOTER YEAR
   ============================================================ */
(function initYear() {
  const yearEl = $('#year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();
})();

/* ============================================================
   HERO PARALLAX (subtle)
   ============================================================ */
(function initParallax() {
  const heroGlows = $$('.hero-glow');
  if (!heroGlows.length) return;

  let ticking = false;

  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(() => {
        const scrollY = window.scrollY;
        heroGlows.forEach((glow, i) => {
          const dir = i % 2 === 0 ? 1 : -1;
          glow.style.transform = `translateY(${scrollY * 0.15 * dir}px)`;
        });
        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });
})();

/* ============================================================
   ACTIVE NAV LINK (Scroll Spy)
   ============================================================ */
(function initScrollSpy() {
  const sections = $$('section[id]');
  const navLinks = $$('.nav-link[href^="#"]');
  if (!sections.length || !navLinks.length) return;

  const headerH = 80;

  const getActiveSection = () => {
    let current = '';
    sections.forEach(section => {
      const top = section.getBoundingClientRect().top;
      if (top <= headerH + 50) current = section.id;
    });
    return current;
  };

  const updateNav = () => {
    const active = getActiveSection();
    navLinks.forEach(link => {
      const href = link.getAttribute('href').replace('#', '');
      if (href === active) {
        link.style.color = 'var(--gold)';
        link.style.background = 'rgba(200,130,10,0.1)';
      } else {
        link.style.color = '';
        link.style.background = '';
      }
    });
  };

  window.addEventListener('scroll', updateNav, { passive: true });
  updateNav();
})();

/* ============================================================
   STAGGERED CARD REVEAL
   ============================================================ */
(function initStaggeredReveal() {
  const grids = ['.products-grid', '.why-grid', '.trust-badges'];

  grids.forEach(gridSel => {
    const grid = $(gridSel);
    if (!grid) return;

    const cards = $$('.product-card, .why-card, .trust-badge', grid);
    cards.forEach((card, i) => {
      card.style.transitionDelay = `${i * 0.07}s`;
    });
  });
})();

/* ============================================================
   KEYBOARD ACCESSIBILITY — Product Cards
   ============================================================ */
(function initKeyboardA11y() {
  $$('.product-card[tabindex="0"]').forEach(card => {
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        const cartBtn = $('.btn-cart', card);
        if (cartBtn) cartBtn.click();
      }
    });
  });
})();

/* ============================================================
   PAGE LOAD ANIMATION
   ============================================================ */
(function initPageLoad() {
  // Stagger hero elements
  const heroItems = $$('.hero-content .reveal');
  heroItems.forEach((el, i) => {
    setTimeout(() => {
      el.classList.add('visible');
    }, 200 + i * 140);
  });
})();

/* ============================================================
   LOG INIT
   ============================================================ */
console.log(
  '%cDakkhan Darbar™\n%cThe Golden Pride of Sangli',
  'color:#C8820A;font-size:22px;font-weight:bold;font-family:serif;',
  'color:#7B1F2E;font-size:13px;font-style:italic;'
);
