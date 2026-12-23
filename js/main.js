/**
 * AADI MALARA BOODU – AADI MALARAYA DAIVASTHANA
 * Main JavaScript (English / Kannada / Hindi Switcher, Navigation, Lightbox, Darshan Status)
 */

(function handleRefreshToHome() {
  let isReload = false;
  try {
    if (window.performance && typeof window.performance.getEntriesByType === 'function') {
      const navEntries = window.performance.getEntriesByType('navigation');
      if (navEntries && navEntries.length && navEntries[0].type === 'reload') {
        isReload = true;
      }
    } else if (window.performance && window.performance.navigation && window.performance.navigation.type === 1) {
      isReload = true;
    }
  } catch (e) { /* ignore performance API errors */ }

  if (!isReload) return;

  if ('scrollRestoration' in window.history) {
    window.history.scrollRestoration = 'manual';
  }

  const pathname = (window.location.pathname || '').replace(/\\/g, '/');
  if (/\/pages\/[^/]+\.html?$/i.test(pathname)) {
    window.location.replace('../index.html');
    return;
  }

  if (window.location.hash && window.history && typeof window.history.replaceState === 'function') {
    window.history.replaceState(null, '', window.location.pathname + window.location.search);
  }
  window.scrollTo(0, 0);
  window.addEventListener('load', () => window.scrollTo(0, 0), { once: true });
})();

document.addEventListener('DOMContentLoaded', function () {

  /* =========================================
     TRILINGUAL LANGUAGE SWITCHER (EN / KN / HI)
     ========================================= */
  const LANG_STORAGE_KEY = 'adi_malara_lang';
  const SUPPORTED_LANGS = ['en', 'kn', 'hi'];
  const LANG_DISPLAY = {
    en: 'English',
    kn: 'ಕನ್ನಡ',
    hi: 'हिन्दी'
  };

  const langSwitcher = document.querySelector('.lang-switcher');
  const langMenuBtn = document.querySelector('[data-lang-menu-btn]');
  const langOptions = document.querySelectorAll('[data-set-lang]');
  const legacyToggleBtns = document.querySelectorAll('[data-lang-toggle]');

  function getSavedLang() {
    try {
      const saved = localStorage.getItem(LANG_STORAGE_KEY);
      return SUPPORTED_LANGS.includes(saved) ? saved : 'en';
    } catch (e) {
      return 'en';
    }
  }

  let updateChatbotLanguage = null;

  function applyLanguage(lang) {
    const activeLang = SUPPORTED_LANGS.includes(lang) ? lang : 'en';
    document.documentElement.lang = activeLang;
    document.body.classList.remove('lang-en', 'lang-kn', 'lang-hi');
    document.body.classList.add('lang-' + activeLang);

    document.querySelectorAll('[data-en]').forEach(el => {
      const attrName = 'data-' + activeLang;
      const val = el.getAttribute(attrName) || el.getAttribute('data-en');
      if (val !== null) {
        if (el.hasAttribute('data-html')) {
          el.innerHTML = val;
        } else {
          el.textContent = val;
        }
      }
    });

    document.querySelectorAll('[data-placeholder-en]').forEach(el => {
      const ph = el.getAttribute('data-placeholder-' + activeLang) || el.getAttribute('data-placeholder-en');
      if (ph !== null) el.setAttribute('placeholder', ph);
    });

    if (langMenuBtn) {
      const label = langMenuBtn.querySelector('.lang-label');
      if (label) {
        label.textContent = LANG_DISPLAY[activeLang];
      }
    }

    langOptions.forEach(opt => {
      const isMatch = opt.getAttribute('data-set-lang') === activeLang;
      opt.classList.toggle('active', isMatch);
      opt.setAttribute('aria-pressed', isMatch ? 'true' : 'false');
    });

    updateDarshanStatus(activeLang);
    if (typeof updateChatbotLanguage === 'function') {
      updateChatbotLanguage(activeLang);
    }

    try {
      localStorage.setItem(LANG_STORAGE_KEY, activeLang);
    } catch (e) { /* ignore storage restrictions */ }
  }

  if (langMenuBtn && langSwitcher) {
    const langDropdown = langSwitcher.querySelector('.lang-dropdown');
    langMenuBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const isOpen = langSwitcher.classList.toggle('open');
      langMenuBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });

    langMenuBtn.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        langSwitcher.classList.add('open');
        langMenuBtn.setAttribute('aria-expanded', 'true');
        const firstOpt = langSwitcher.querySelector('.lang-option');
        if (firstOpt) firstOpt.focus();
      } else if (e.key === 'Escape' && langSwitcher.classList.contains('open')) {
        langSwitcher.classList.remove('open');
        langMenuBtn.setAttribute('aria-expanded', 'false');
      }
    });

    if (langDropdown) {
      langDropdown.addEventListener('keydown', (e) => {
        const opts = Array.from(langDropdown.querySelectorAll('.lang-option'));
        const idx = opts.indexOf(document.activeElement);
        if (e.key === 'Escape') {
          e.preventDefault();
          langSwitcher.classList.remove('open');
          langMenuBtn.setAttribute('aria-expanded', 'false');
          langMenuBtn.focus();
        } else if (e.key === 'ArrowDown' && opts.length) {
          e.preventDefault();
          opts[(idx + 1) % opts.length].focus();
        } else if (e.key === 'ArrowUp' && opts.length) {
          e.preventDefault();
          opts[(idx - 1 + opts.length) % opts.length].focus();
        } else if (e.key === 'Home' && opts.length) {
          e.preventDefault();
          opts[0].focus();
        } else if (e.key === 'End' && opts.length) {
          e.preventDefault();
          opts[opts.length - 1].focus();
        }
      });
    }

    langSwitcher.addEventListener('focusout', (e) => {
      if (e.relatedTarget && !langSwitcher.contains(e.relatedTarget)) {
        langSwitcher.classList.remove('open');
        langMenuBtn.setAttribute('aria-expanded', 'false');
      }
    });

    document.addEventListener('click', (e) => {
      if (!langSwitcher.contains(e.target)) {
        langSwitcher.classList.remove('open');
        langMenuBtn.setAttribute('aria-expanded', 'false');
      }
    });
  }

  langOptions.forEach(opt => {
    opt.addEventListener('click', () => {
      const nextLang = opt.getAttribute('data-set-lang');
      applyLanguage(nextLang);
      if (langSwitcher && langMenuBtn) {
        langSwitcher.classList.remove('open');
        langMenuBtn.setAttribute('aria-expanded', 'false');
        if (document.activeElement === opt) langMenuBtn.focus();
      }
    });
  });

  // Fallback for any legacy toggle buttons
  legacyToggleBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const current = getSavedLang();
      const idx = SUPPORTED_LANGS.indexOf(current);
      const next = SUPPORTED_LANGS[(idx + 1) % SUPPORTED_LANGS.length];
      applyLanguage(next);
    });
  });

  /* =========================================
     LIVE POOJA SCHEDULE STATUS (TUESDAY 12:00 PM AFTERNOON ONLY)
     ========================================= */
  function updateDarshanStatus(lang) {
    const dotEl = document.getElementById('darshan-status-dot');
    const textEl = document.getElementById('darshan-status-text');
    if (!dotEl || !textEl) return;

    const now = new Date();
    const isTuesday = now.getDay() === 2;
    const mins = now.getHours() * 60 + now.getMinutes();

    const messages = {
      tuesdayNow: {
        en: 'Open Today (Tuesday) for Darshan · Pooja at 12:00 PM (Afternoon)',
        kn: 'ಇಂದು ಮಂಗಳವಾರ ದರ್ಶನಕ್ಕೆ ತೆರೆದಿದೆ · ಮಧ್ಯಾಹ್ನ 12:00 ಗಂಟೆಗೆ ಪೂಜೆ',
        hi: 'आज मंगलवार दर्शन हेतु खुला है · दोपहर 12:00 बजे पूजा'
      },
      tuesdayDone: {
        en: 'Open Only on Tuesdays for Darshan · Next Darshan & Pooja Next Tuesday 12:00 PM',
        kn: 'ಮಂಗಳವಾರ ಮಾತ್ರ ದರ್ಶನಕ್ಕೆ ತೆರೆದಿರುತ್ತದೆ · ಮುಂದಿನ ಪೂಜೆ ಮುಂದಿನ ಮಂಗಳವಾರ ಮಧ್ಯಾಹ್ನ 12:00',
        hi: 'दर्शन केवल मंगलवार को खुला रहता है · अगली पूजा अगले मंगलवार दोपहर 12:00 बजे'
      },
      regular: {
        en: 'Closed Today · Open Only on Tuesdays for Darshan (Pooja at 12:00 PM)',
        kn: 'ಇಂದು ಮುಚ್ಚಲಾಗಿದೆ · ಮಂಗಳವಾರ ಮಾತ್ರ ದರ್ಶನ (ಮಧ್ಯಾಹ್ನ 12:00 ಪೂಜೆ)',
        hi: 'आज बंद है · दर्शन केवल मंगलवार को खुला (दोपहर 12:00 बजे पूजा)'
      }
    };

    const key = isTuesday ? (mins < 840 ? 'tuesdayNow' : 'tuesdayDone') : 'regular';
    dotEl.classList.toggle('closed', !(isTuesday && mins < 840));
    textEl.textContent = (messages[key] && messages[key][lang]) || messages[key].en;
  }

  /* =========================================
     NAVIGATION
     ========================================= */
  const navbar = document.querySelector('.navbar');
  const navToggle = document.querySelector('.nav-toggle');
  const navMenu = document.querySelector('.nav-menu');
  const navOverlay = document.querySelector('.nav-overlay');
  const navLinks = document.querySelectorAll('.nav-link');

  window.addEventListener('scroll', () => {
    if (navbar) {
      navbar.classList.toggle('scrolled', window.scrollY > 60);
    }
    updateActiveNavLink();
  });

  if (navToggle && navMenu) {
    navToggle.addEventListener('click', () => {
      navToggle.classList.toggle('open');
      navMenu.classList.toggle('open');
      if (navOverlay) navOverlay.classList.toggle('active');
      document.body.style.overflow = navMenu.classList.contains('open') ? 'hidden' : '';
    });
  }

  if (navOverlay) {
    navOverlay.addEventListener('click', closeNav);
  }

  function closeNav() {
    if (navToggle) navToggle.classList.remove('open');
    if (navMenu) navMenu.classList.remove('open');
    if (navOverlay) navOverlay.classList.remove('active');
    document.querySelectorAll('.nav-item.has-dropdown.open').forEach(el => el.classList.remove('open'));
    document.body.style.overflow = '';
  }

  const navItems = document.querySelectorAll('.nav-item.has-dropdown');
  navItems.forEach(item => {
    const link = item.querySelector('.nav-link');
    if (!link) return;
    link.addEventListener('click', (e) => {
      if (window.innerWidth <= 960) {
        e.preventDefault();
        const willOpen = !item.classList.contains('open');
        navItems.forEach(other => other.classList.remove('open'));
        if (willOpen) item.classList.add('open');
      }
    });
    link.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        item.classList.add('open');
        const firstSub = item.querySelector('.dropdown-item');
        if (firstSub) firstSub.focus();
      } else if (e.key === 'Escape') {
        item.classList.remove('open');
        link.blur();
      }
    });
    item.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        item.classList.remove('open');
        link.focus();
      }
    });
  });

  if (navMenu) {
    navMenu.querySelectorAll('a').forEach(a => {
      const parentLi = a.closest('.nav-item.has-dropdown');
      const isDropdownParent = parentLi && a.classList.contains('nav-link');
      if (!isDropdownParent) {
        a.addEventListener('click', () => {
          if (window.innerWidth <= 960) closeNav();
        });
      }
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && navMenu && navMenu.classList.contains('open')) {
      closeNav();
      if (navToggle) navToggle.focus();
    }
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth > 960 && navMenu && navMenu.classList.contains('open')) {
      closeNav();
    }
  });

  function updateActiveNavLink() {
    const sections = document.querySelectorAll('section[id]');
    if (!sections.length) return;
    let current = '';
    sections.forEach(sec => {
      const top = sec.offsetTop - 130;
      if (window.scrollY >= top) current = sec.id;
    });
    if (!current) return;
    navLinks.forEach(link => {
      const href = link.getAttribute('href');
      if (href && href.startsWith('#')) {
        link.classList.toggle('active', href === `#${current}`);
      }
    });
  }

  /* =========================================
     SCROLL REVEAL & MOBILE VIDEO INLINE PLAYBACK
     ========================================= */
  document.querySelectorAll('video').forEach(v => {
    v.setAttribute('playsinline', '');
    v.setAttribute('webkit-playsinline', '');
  });

  const reveals = document.querySelectorAll('.reveal, .reveal-left, .reveal-right');
  function revealVisibleInViewport() {
    const vh = window.innerHeight || document.documentElement.clientHeight || 800;
    reveals.forEach(el => {
      if (el.classList.contains('visible')) return;
      const rect = el.getBoundingClientRect();
      if (rect.top <= vh + 80) {
        el.classList.add('visible');
      }
    });
  }

  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.01, rootMargin: '0px 0px 80px 0px' });

    reveals.forEach(el => revealObserver.observe(el));
    window.addEventListener('scroll', revealVisibleInViewport, { passive: true });
    setTimeout(revealVisibleInViewport, 250);
  } else {
    reveals.forEach(el => el.classList.add('visible'));
  }

  /* =========================================
     SCROLL TO TOP, HERO SCROLL & BACKGROUND PARTICLES
     ========================================= */
  (function initHeroParticles() {
    const targets = document.querySelectorAll('.hero, .page-header');
    targets.forEach(container => {
      if (container.querySelector('.hero-particles')) return;
      const layer = document.createElement('div');
      layer.className = 'hero-particles';
      layer.setAttribute('aria-hidden', 'true');
      const count = container.classList.contains('hero') ? 22 : 12;
      for (let i = 0; i < count; i++) {
        const dot = document.createElement('span');
        dot.className = 'hero-particle';
        const size = (3 + (i % 5) * 1.4).toFixed(1);
        const left = ((i * 19 + 7) % 96) + 2;
        const dur = (10 + (i % 6) * 2.5).toFixed(1);
        const delay = -((i * 1.7) % 14).toFixed(1);
        const drift = ((i % 2 === 0 ? 1 : -1) * (12 + (i % 4) * 10)) + 'px';
        dot.style.width = `${size}px`;
        dot.style.height = `${size}px`;
        dot.style.left = `${left}%`;
        dot.style.setProperty('--dur', `${dur}s`);
        dot.style.setProperty('--delay', `${delay}s`);
        dot.style.setProperty('--drift', drift);
        layer.appendChild(dot);
      }
      container.insertBefore(layer, container.firstChild);
    });
  })();

  (function initGlobalPageBackdrop() {
    if (document.getElementById('ambient-temple-backdrop')) return;
    const backdrop = document.createElement('div');
    backdrop.id = 'ambient-temple-backdrop';
    backdrop.className = 'ambient-temple-backdrop';
    backdrop.setAttribute('aria-hidden', 'true');

    const aura = document.createElement('div');
    aura.className = 'ambient-aura';
    backdrop.appendChild(aura);

    const mandala = document.createElement('div');
    mandala.className = 'ambient-mandala';
    backdrop.appendChild(mandala);

    const particleCount = 26;
    for (let i = 0; i < particleCount; i++) {
      const dot = document.createElement('span');
      dot.className = 'ambient-particle';
      const size = (2.8 + (i % 5) * 1.3).toFixed(1);
      const left = ((i * 23 + 5) % 96) + 2;
      const dur = (13 + (i % 7) * 2.4).toFixed(1);
      const delay = -((i * 1.9) % 18).toFixed(1);
      const drift = ((i % 2 === 0 ? 1 : -1) * (16 + (i % 4) * 12)) + 'px';
      dot.style.width = `${size}px`;
      dot.style.height = `${size}px`;
      dot.style.left = `${left}%`;
      dot.style.setProperty('--dur', `${dur}s`);
      dot.style.setProperty('--delay', `${delay}s`);
      dot.style.setProperty('--drift', drift);
      backdrop.appendChild(dot);
    }

    document.body.insertBefore(backdrop, document.body.firstChild);
  })();

  const scrollTopBtn = document.querySelector('.scroll-top');
  if (scrollTopBtn) {
    window.addEventListener('scroll', () => {
      scrollTopBtn.classList.toggle('visible', window.scrollY > 400);
    });
    scrollTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  const heroScroll = document.querySelector('.hero-scroll');
  if (heroScroll) {
    heroScroll.addEventListener('click', () => {
      const target = document.querySelector('.quick-links') || document.querySelector('.welcome-section');
      if (target) target.scrollIntoView({ behavior: 'smooth' });
    });
  }

  /* =========================================
     GALLERY TABS & LIGHTBOX
     ========================================= */
  const galleryTabs = document.querySelectorAll('.gallery-tab');
  const galleryItems = document.querySelectorAll('.gallery-item');
  const homeVideos = document.querySelectorAll('#home-video-grid .video-showcase-card');
  const homeAfterEmpty = document.getElementById('home-after-renovation-empty');

  galleryTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      galleryTabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      const filter = tab.dataset.filter;
      let visibleCount = 0;
      galleryItems.forEach(item => {
        const match = filter === 'all' || item.dataset.category === filter;
        item.style.display = match ? 'block' : 'none';
        if (match) visibleCount++;
      });
      homeVideos.forEach(vid => {
        const match = filter === 'all' || vid.dataset.category === filter;
        vid.style.display = match ? 'block' : 'none';
        if (match) visibleCount++;
      });
      if (homeAfterEmpty) {
        homeAfterEmpty.style.display = (filter === 'after-renovation' && visibleCount === 0) ? 'block' : 'none';
      }
    });
  });

  const filterBtns = document.querySelectorAll('.filter-btn');
  function applyGalleryPageFilter(filter) {
    let visibleCount = 0;
    document.querySelectorAll('#photo-masonry-grid .masonry-item').forEach(item => {
      const match = filter === 'all' || item.dataset.cat === filter;
      item.style.display = match ? 'block' : 'none';
      item.style.opacity = match ? '1' : '0';
      if (match) visibleCount++;
    });
    document.querySelectorAll('#gallery-video-grid .video-showcase-card').forEach(vid => {
      const match = filter === 'all' || vid.dataset.cat === filter;
      vid.style.display = match ? 'block' : 'none';
      if (match) visibleCount++;
    });
    const afterEmpty = document.getElementById('after-renovation-empty');
    if (afterEmpty) {
      afterEmpty.style.display = (filter === 'after-renovation' && visibleCount === 0) ? 'block' : 'none';
    }
  }
  if (filterBtns.length > 0) {
    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        applyGalleryPageFilter(btn.dataset.filter);
      });
    });
  }

  const lightbox = document.querySelector('.lightbox');
  const lightboxImg = document.querySelector('.lightbox img');
  const lightboxCaption = document.querySelector('.lightbox-caption');
  const lightboxClose = document.querySelector('.lightbox-close');
  let lastFocusedBeforeLightbox = null;

  function makeMediaCardsFocusable(root) {
    (root || document).querySelectorAll('.gallery-item[data-src], .masonry-item[data-src], .jeern-img-item[data-src], .admin-photo-thumb[data-src]').forEach(el => {
      if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '0');
      if (!el.hasAttribute('role')) el.setAttribute('role', 'button');
      if (!el.hasAttribute('aria-label')) {
        const cap = el.getAttribute('data-caption-' + getSavedLang()) || el.getAttribute('data-caption-en') || el.dataset.caption || 'View image preview';
        el.setAttribute('aria-label', cap);
      }
    });
  }
  makeMediaCardsFocusable(document);

  function openLightbox(src, caption) {
    if (!lightbox || !src) return;
    lastFocusedBeforeLightbox = document.activeElement;
    if (lightboxImg) lightboxImg.src = src;
    if (lightboxCaption) lightboxCaption.textContent = caption || '';
    lightbox.classList.add('active');
    document.body.style.overflow = 'hidden';
    if (lightboxClose) setTimeout(() => lightboxClose.focus(), 40);
  }

  function closeLightbox() {
    if (!lightbox || !lightbox.classList.contains('active')) return;
    lightbox.classList.remove('active');
    document.body.style.overflow = '';
    if (lastFocusedBeforeLightbox && typeof lastFocusedBeforeLightbox.focus === 'function') {
      lastFocusedBeforeLightbox.focus();
      lastFocusedBeforeLightbox = null;
    }
  }

  if (lightbox) {
    document.addEventListener('click', (e) => {
      if (e.target.closest('.gallery-user-remove')) return;
      const item = e.target.closest('.gallery-item[data-src], .masonry-item[data-src], .jeern-img-item[data-src], .admin-photo-thumb[data-src]');
      if (!item) return;
      const activeLang = getSavedLang();
      const cap =
        item.getAttribute('data-caption-' + activeLang) ||
        item.getAttribute('data-caption-en') ||
        item.dataset.caption ||
        '';
      openLightbox(item.dataset.src, cap);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        if (e.target.closest('.gallery-user-remove')) return;
        const item = e.target.closest('.gallery-item[data-src], .masonry-item[data-src], .jeern-img-item[data-src], .admin-photo-thumb[data-src]');
        if (item) {
          e.preventDefault();
          item.click();
          return;
        }
      }
      if (e.key === 'Escape') closeLightbox();
    });

    if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }

  /* Universal Keyboard Support: Tab, Enter/Space on custom dropzone, Arrow keys in tab/filter bars, Ctrl+Enter in textareas */
  document.querySelectorAll('.gallery-dropzone').forEach(dz => {
    if (!dz.hasAttribute('tabindex')) dz.setAttribute('tabindex', '0');
    if (!dz.hasAttribute('role')) dz.setAttribute('role', 'button');
    dz.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        const forId = dz.getAttribute('for');
        const fileEl = forId ? document.getElementById(forId) : dz.querySelector('input[type="file"]');
        if (fileEl) fileEl.click();
      }
    });
  });

  document.addEventListener('keydown', (e) => {
    const tabBtn = e.target.closest('.gallery-tab, .filter-btn, .exp-filter-btn, .admin-tab-btn, .admin-subfilter');
    if (tabBtn && (e.key === 'ArrowRight' || e.key === 'ArrowLeft' || e.key === 'Home' || e.key === 'End')) {
      const container = tabBtn.parentElement;
      if (!container) return;
      const peers = Array.from(container.querySelectorAll('button:not([disabled])')).filter(b => b.offsetParent !== null);
      const idx = peers.indexOf(tabBtn);
      if (idx === -1 || !peers.length) return;
      e.preventDefault();
      let nextIdx = idx;
      if (e.key === 'ArrowRight') nextIdx = (idx + 1) % peers.length;
      else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + peers.length) % peers.length;
      else if (e.key === 'Home') nextIdx = 0;
      else if (e.key === 'End') nextIdx = peers.length - 1;
      peers[nextIdx].focus();
      peers[nextIdx].click();
      return;
    }

    if (e.target && e.target.tagName === 'TEXTAREA' && (e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      const form = e.target.closest('form');
      if (form) {
        e.preventDefault();
        if (typeof form.requestSubmit === 'function') form.requestSubmit();
        else form.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
      }
    }
  });

  /* =========================================
     PROGRESS BAR ANIMATION
     ========================================= */
  const progressBars = document.querySelectorAll('.progress-fill');
  if (progressBars.length && 'IntersectionObserver' in window) {
    const progressObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const fill = entry.target;
          fill.style.width = fill.dataset.width || '0%';
          progressObserver.unobserve(fill);
        }
      });
    }, { threshold: 0.25 });

    progressBars.forEach(bar => {
      bar.style.width = '0%';
      progressObserver.observe(bar);
    });
  }

  /* =========================================
     CONTACT FORM HANDLING (Google Apps Script / Web3Forms + Gmail Fallback -> kavyasamani1@gmail.com)
     ========================================= */
  const ADMIN_EMAIL = 'kavyasamani1@gmail.com';
  // Option A (Google Apps Script Web App URL): paste your https://script.google.com/macros/s/.../exec URL below
  const GOOGLE_SCRIPT_URL = '';
  // Option B (Web3Forms Access Key): get free key at https://web3forms.com using kavyasamani1@gmail.com
  const WEB3FORMS_ACCESS_KEY = '';
  function setFieldError(inputEl, errEl, msg) {
    if (inputEl) inputEl.classList.toggle('kanike-input-invalid', !!msg);
    if (errEl) {
      errEl.textContent = msg || '';
      errEl.classList.toggle('visible', !!msg);
    }
  }

  function getNameError(raw, lang) {
    const val = (raw || '').trim();
    if (!val || val.length < 2 || /^\d+$/.test(val) || !/[A-Za-z\u0C80-\u0CFF\u0900-\u097F]/.test(val)) {
      return lang === 'kn'
        ? 'ಅಮಾನ್ಯ ಹೆಸರು. ದಯವಿಟ್ಟು ಅಕ್ಷರಗಳಲ್ಲಿ ಪೂರ್ಣ ಹೆಸರನ್ನು ನಮೂದಿಸಿ.'
        : lang === 'hi'
        ? 'अमान्य नाम। कृपया अक्षरों में पूरा नाम दर्ज करें।'
        : 'Invalid name. Please enter your full name using letters.';
    }
    return '';
  }

  function isValidEmail(raw) {
    const email = (raw || '').trim();
    return /^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/.test(email) && !email.includes('..');
  }

  function isValidPhone(raw) {
    const cleaned = (raw || '').trim().replace(/[\s-]/g, '');
    if (!/^[6-9]\d{9}$/.test(cleaned)) return false;
    const dummyPhones = ['0123456789', '1234567890', '9876543210'];
    if (/^(\d)\1+$/.test(cleaned) || dummyPhones.includes(cleaned)) return false;
    return true;
  }

  function getPhoneErrorMsg(lang) {
    return lang === 'kn'
      ? 'ಅಮಾನ್ಯ ದೂರವಾಣಿ ಸಂಖ್ಯೆ. ದಯವಿಟ್ಟು 10 ಅಂಕಿಯ ಮಾನ್ಯ ಮೊಬೈಲ್ ಸಂಖ್ಯೆಯನ್ನು ನಮೂದಿಸಿ.'
      : lang === 'hi'
      ? 'अमान्य फ़ोन नंबर। कृपया 10 अंकों का सही मोबाइल नंबर दर्ज करें।'
      : 'Invalid phone number. Please enter a valid 10-digit mobile number.';
  }

  function getEmailErrorMsg(lang) {
    return lang === 'kn'
      ? 'ಅಮಾನ್ಯ ಇಮೇಲ್ ವಿಳಾಸ. ದಯವಿಟ್ಟು ಸರಿಯಾದ ಇಮೇಲ್ ನಮೂದಿಸಿ (ಉದಾ: name@example.com).'
      : lang === 'hi'
      ? 'अमान्य ईमेल पता। कृपया सही ईमेल दर्ज करें (जैसे: name@example.com)।'
      : 'Invalid email address. Please enter a valid email (e.g., name@example.com).';
  }

  function getPhoneOrEmailError(raw, lang) {
    const val = (raw || '').trim();
    if (!val) {
      return lang === 'kn'
        ? 'ದಯವಿಟ್ಟು ಮಾನ್ಯ ದೂರವಾಣಿ ಸಂಖ್ಯೆ ಅಥವಾ ಇಮೇಲ್ ನಮೂದಿಸಿ.'
        : lang === 'hi'
        ? 'कृपया सही फ़ोन नंबर या ईमेल दर्ज करें।'
        : 'Please enter a valid 10-digit phone number or email address.';
    }
    if (val.includes('@')) {
      return isValidEmail(val) ? '' : getEmailErrorMsg(lang);
    }
    if (isValidPhone(val)) return '';
    return lang === 'kn'
      ? 'ಅಮಾನ್ಯ ದೂರವಾಣಿ ಅಥವಾ ಇಮೇಲ್. 10 ಅಂಕಿಯ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ ಅಥವಾ ಸರಿಯಾದ ಇಮೇಲ್ ನಮೂದಿಸಿ.'
      : lang === 'hi'
      ? 'अमान्य फ़ोन या ईमेल। कृपया 10 अंकों का मोबाइल नंबर या सही ईमेल दर्ज करें।'
      : 'Invalid Phone / Email. Enter a valid 10-digit mobile number or email address.';
  }

  const contactForm = document.querySelector('.contact-form form');
  const inquiryStatus = document.getElementById('inquiry-status');
  const contactNameInput = document.getElementById('contact-name-input');
  const contactNameError = document.getElementById('contact-name-error');
  const contactPhoneInput = document.getElementById('contact-phone-input');
  const contactPhoneError = document.getElementById('contact-phone-error');
  const contactEmailInput = document.getElementById('contact-email-input');
  const contactEmailError = document.getElementById('contact-email-error');
  const contactMsgInput = document.getElementById('contact-message-input');
  const contactMsgError = document.getElementById('contact-message-error');

  if (contactNameInput) {
    contactNameInput.addEventListener('input', () => setFieldError(contactNameInput, contactNameError, ''));
    contactNameInput.addEventListener('blur', () => setFieldError(contactNameInput, contactNameError, getNameError(contactNameInput.value, getSavedLang())));
  }
  if (contactPhoneInput) {
    contactPhoneInput.addEventListener('input', () => setFieldError(contactPhoneInput, contactPhoneError, ''));
    contactPhoneInput.addEventListener('blur', () => {
      const lang = getSavedLang();
      setFieldError(contactPhoneInput, contactPhoneError, isValidPhone(contactPhoneInput.value) ? '' : getPhoneErrorMsg(lang));
    });
  }
  if (contactEmailInput) {
    contactEmailInput.addEventListener('input', () => setFieldError(contactEmailInput, contactEmailError, ''));
    contactEmailInput.addEventListener('blur', () => {
      const lang = getSavedLang();
      setFieldError(contactEmailInput, contactEmailError, isValidEmail(contactEmailInput.value) ? '' : getEmailErrorMsg(lang));
    });
  }
  if (contactMsgInput) {
    contactMsgInput.addEventListener('input', () => setFieldError(contactMsgInput, contactMsgError, ''));
  }

  if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = contactForm.querySelector('button[type=submit]');
      const originalHtml = btn ? btn.innerHTML : '';
      const lang = getSavedLang();

      const formData = new FormData(contactForm);
      const nameVal = (formData.get('name') || '').toString().trim();
      const phoneVal = (formData.get('phone') || '').toString().trim();
      const emailVal = (formData.get('email') || '').toString().trim();
      const typeVal = (formData.get('inquiry_type') || '').toString().trim();
      const msgVal = (formData.get('message') || '').toString().trim();

      const nameErr = getNameError(nameVal, lang);
      const phoneInvalid = !isValidPhone(phoneVal);
      const emailInvalid = !isValidEmail(emailVal);
      const msgErr = msgVal.length < 3
        ? (lang === 'kn' ? 'ದಯವಿಟ್ಟು ನಿಮ್ಮ ಸಂದೇಶವನ್ನು ನಮೂದಿಸಿ.' : lang === 'hi' ? 'कृपया अपना संदेश दर्ज करें।' : 'Please enter your message.')
        : '';

      setFieldError(contactNameInput, contactNameError, nameErr);
      setFieldError(contactPhoneInput, contactPhoneError, phoneInvalid ? getPhoneErrorMsg(lang) : '');
      setFieldError(contactEmailInput, contactEmailError, emailInvalid ? getEmailErrorMsg(lang) : '');
      setFieldError(contactMsgInput, contactMsgError, msgErr);

      if (nameErr) { if (contactNameInput) contactNameInput.focus(); return; }
      if (phoneInvalid) { if (contactPhoneInput) contactPhoneInput.focus(); return; }
      if (emailInvalid) { if (contactEmailInput) contactEmailInput.focus(); return; }
      if (msgErr) { if (contactMsgInput) contactMsgInput.focus(); return; }

      const qryRefId = 'QRY-2026-' + Math.random().toString(36).slice(2, 6).toUpperCase();
      try {
        const existingQ = JSON.parse(localStorage.getItem('adi_malara_inquiries') || '[]');
        const listQ = Array.isArray(existingQ) ? existingQ : [];
        listQ.unshift({
          id: qryRefId,
          name: nameVal,
          phone: phoneVal,
          email: emailVal,
          inquiry_type: typeVal,
          message: msgVal,
          status: 'pending',
          createdAt: new Date().toISOString()
        });
        localStorage.setItem('adi_malara_inquiries', JSON.stringify(listQ.slice(0, 50)));
      } catch (storageErr) { /* ignore storage limits */ }

      const subject = `Aadi Malara Boodu Inquiry (${qryRefId}) - ${typeVal}`;
      const bodyText = `Name: ${nameVal}\nPhone / WhatsApp: ${phoneVal}\nVisitor Email: ${emailVal}\nInquiry Type: ${typeVal}\n\nMessage:\n${msgVal}`;
      const gmailHref = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(ADMIN_EMAIL)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyText)}`;
      const mailtoHref = `mailto:${ADMIN_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyText)}`;

      if (GOOGLE_SCRIPT_URL) {
        if (btn) {
          btn.disabled = true;
          btn.textContent =
            lang === 'kn' ? 'ಕಳುಹಿಸಲಾಗುತ್ತಿದೆ...' : lang === 'hi' ? 'भेजा जा रहा है...' : 'Sending Inquiry...';
        }
        try {
          const params = new URLSearchParams({
            name: nameVal,
            phone: phoneVal,
            email: emailVal,
            inquiry_type: typeVal,
            message: msgVal
          });
          await fetch(GOOGLE_SCRIPT_URL, {
            method: 'POST',
            mode: 'no-cors',
            body: params
          });
          if (btn) {
            btn.textContent =
              lang === 'kn' ? 'ಸಂದೇಶ ಕಳುಹಿಸಲಾಗಿದೆ ✓' : lang === 'hi' ? 'जाँच भेजी गई ✓' : 'Inquiry Sent ✓';
            btn.style.background = 'linear-gradient(135deg, #2d7a3a, #1e5428)';
          }
          if (inquiryStatus) {
            inquiryStatus.innerHTML =
              lang === 'kn'
                ? `ನಿಮ್ಮ ವಿಚಾರಣೆಯನ್ನು <strong>${ADMIN_EMAIL}</strong> ಗೆ ಕಳುಹಿಸಲಾಗಿದೆ ✓`
                : lang === 'hi'
                ? `आपकी पूछताछ <strong>${ADMIN_EMAIL}</strong> पर भेज दी गई है ✓`
                : `Your inquiry has been sent to <strong>${ADMIN_EMAIL}</strong> ✓`;
            inquiryStatus.classList.add('visible');
          }
          contactForm.reset();
          return;
        } catch (err) {
          /* fall through to Web3Forms / Gmail fallback */
        } finally {
          if (btn) {
            setTimeout(() => {
              btn.innerHTML = originalHtml;
              btn.disabled = false;
              btn.style.background = '';
            }, 3500);
          }
        }
      }

      if (WEB3FORMS_ACCESS_KEY) {
        if (btn) {
          btn.disabled = true;
          btn.textContent =
            lang === 'kn' ? 'ಕಳುಹಿಸಲಾಗುತ್ತಿದೆ...' : lang === 'hi' ? 'भेजा जा रहा है...' : 'Sending Inquiry...';
        }
        try {
          const payload = {
            access_key: WEB3FORMS_ACCESS_KEY,
            subject,
            from_name: nameVal || 'Website Visitor',
            replyto: emailVal,
            name: nameVal,
            phone: phoneVal,
            email: emailVal,
            inquiry_type: typeVal,
            message: msgVal
          };
          const res = await fetch('https://api.web3forms.com/submit', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            body: JSON.stringify(payload)
          });
          const data = await res.json().catch(() => ({}));
          if (res.ok && data.success) {
            if (btn) {
              btn.textContent =
                lang === 'kn' ? 'ಸಂದೇಶ ಕಳುಹಿಸಲಾಗಿದೆ ✓' : lang === 'hi' ? 'जाँच भेजी गई ✓' : 'Inquiry Sent ✓';
              btn.style.background = 'linear-gradient(135deg, #2d7a3a, #1e5428)';
            }
            if (inquiryStatus) {
              inquiryStatus.innerHTML =
                lang === 'kn'
                  ? `ನಿಮ್ಮ ವಿಚಾರಣೆಯನ್ನು <strong>${ADMIN_EMAIL}</strong> ಗೆ ಕಳುಹಿಸಲಾಗಿದೆ ✓`
                  : lang === 'hi'
                  ? `आपकी पूछताछ <strong>${ADMIN_EMAIL}</strong> पर भेज दी गई है ✓`
                  : `Your inquiry has been sent to <strong>${ADMIN_EMAIL}</strong> ✓`;
              inquiryStatus.classList.add('visible');
            }
            contactForm.reset();
            return;
          }
        } catch (err) {
          /* fall through to Gmail / Mail fallback */
        } finally {
          if (btn) {
            setTimeout(() => {
              btn.innerHTML = originalHtml;
              btn.disabled = false;
              btn.style.background = '';
            }, 3500);
          }
        }
      }

      // Direct submission mode: stored for Admin Approval + optional Email link
      if (btn) {
        btn.textContent = lang === 'kn' ? 'ವಿಚಾರಣೆ ಸಲ್ಲಿಸಲಾಗಿದೆ ✓' : lang === 'hi' ? 'पूछताछ सबमिट हो गई ✓' : 'Inquiry Submitted ✓';
        btn.style.background = 'linear-gradient(135deg, #2d7a3a, #1e5428)';
        setTimeout(() => {
          btn.innerHTML = originalHtml;
          btn.style.background = '';
        }, 3500);
      }
      if (inquiryStatus) {
        inquiryStatus.innerHTML =
          lang === 'kn'
            ? `<strong>ವಿಚಾರಣೆ ಸಲ್ಲಿಸಲಾಗಿದೆ (${qryRefId})!</strong> ಪ್ರಸ್ತುತ ಆಡಳಿತ ಮಂಡಳಿ ಅನುಮೋದನೆಗೆ ಬಾಕಿ ಇದೆ. <a href="${gmailHref}" target="_blank" rel="noopener noreferrer" style="color:var(--maroon-primary); text-decoration:underline; font-weight:700;">Gmail ಮೂಲಕವೂ ಕಳುಹಿಸಿ</a>`
            : lang === 'hi'
            ? `<strong>पूछताछ सबमिट हो गई (${qryRefId})!</strong> यह अभी एडमिन स्वीकृति के लिए लंबित है। <a href="${gmailHref}" target="_blank" rel="noopener noreferrer" style="color:var(--maroon-primary); text-decoration:underline; font-weight:700;">Gmail द्वारा भी भेजें</a>`
            : `<strong>Inquiry Submitted (${qryRefId})!</strong> Your inquiry is currently <strong>pending admin approval</strong>. You can also <a href="${gmailHref}" target="_blank" rel="noopener noreferrer" style="color:var(--maroon-primary); text-decoration:underline; font-weight:700;">email via Gmail</a> or <a href="${mailtoHref}" style="color:var(--maroon-primary); text-decoration:underline;">Email App</a>.`;
        inquiryStatus.classList.add('visible');
      }
      contactForm.reset();
    });
  }

  /* =========================================
     COUNTDOWN & FOOTER YEAR
     ========================================= */
  document.querySelectorAll('[data-countdown]').forEach(el => {
    const targetDate = new Date(el.dataset.countdown);
    function update() {
      const diff = targetDate - new Date();
      if (diff <= 0) { el.textContent = 'Today!'; return; }
      const d = Math.floor(diff / 86400000);
      const h = Math.floor((diff % 86400000) / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      el.textContent = `${d}d ${h}h ${m}m`;
    }
    update();
    setInterval(update, 60000);
  });

  const yearEl = document.querySelector('.footer-year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* =========================================
     SMOOTH SCROLL FOR ANCHOR LINKS
     ========================================= */
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', (e) => {
      const href = link.getAttribute('href');
      if (!href || href === '#') return;
      const target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth' });
        if (window.innerWidth <= 820) closeNav();
      }
    });
  });

  /* Initialize saved language & Darshan status */
  applyLanguage(getSavedLang());

  /* =========================================
     GOOGLE MAPS DISTANCE & AUTO-DIRECTIONS
     Destination: Aadi Malara Boodu (Malaraya Aadisthana, Salethoor 574323)
     ========================================= */
  const DEST_LAT = 12.763126;
  const DEST_LNG = 75.006875;
  const DEST_PARAM = `${DEST_LAT},${DEST_LNG}`;

  const originInput = document.getElementById('origin-input');
  const checkDistBtn = document.getElementById('check-distance-btn');
  const gpsDistBtn = document.getElementById('gps-distance-btn');
  const distResult = document.getElementById('distance-result');

  function haversineKm(lat1, lon1, lat2, lon2) {
    const toRad = d => (d * Math.PI) / 180;
    const R = 6371;
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  function showDistanceMessage(html) {
    if (!distResult) return;
    distResult.innerHTML = html;
    distResult.classList.add('visible');
  }

  function openGoogleMapsDirections(originStr) {
    const url = originStr
      ? `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(originStr)}&destination=${encodeURIComponent(DEST_PARAM)}&travelmode=driving`
      : `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(DEST_PARAM)}&travelmode=driving`;
    window.open(url, '_blank', 'noopener,noreferrer');
  }

  async function handleSearchDistance() {
    if (!originInput) return;
    const query = originInput.value.trim();
    const lang = getSavedLang();
    if (!query) {
      openGoogleMapsDirections('');
      return;
    }

    showDistanceMessage(
      lang === 'kn'
        ? 'ದೂರವನ್ನು ಲೆಕ್ಕಹಾಕಲಾಗುತ್ತಿದೆ ಮತ್ತು ಗೂಗಲ್ ನಕ್ಷೆ ತೆರೆಯಲಾಗುತ್ತಿದೆ...'
        : lang === 'hi'
        ? 'दूरी की गणना की जा रही है और गूगल मैप्स खुल रहा है...'
        : 'Calculating distance and opening Google Maps directions...'
    );

    // Open Google Maps immediately on user gesture so popup blockers don't block it
    openGoogleMapsDirections(query);

    try {
      const resp = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(query)}`
      );
      const data = await resp.json();
      if (Array.isArray(data) && data.length > 0) {
        const lat = parseFloat(data[0].lat);
        const lon = parseFloat(data[0].lon);
        const straightKm = haversineKm(lat, lon, DEST_LAT, DEST_LNG);
        const approxRoadKm = Math.max(1, Math.round(straightKm * 1.25 * 10) / 10);
        showDistanceMessage(
          lang === 'kn'
            ? `ಅಂದಾಜು ರಸ್ತೆ ದೂರ (${query} → ಮಲಾರಬೀಡು, ಸಾಲೆತ್ತೂರು): ಸುಮಾರು ${approxRoadKm} ಕಿ.ಮೀ · ನಿಖರ ಮಾರ್ಗಕ್ಕಾಗಿ ಗೂಗಲ್ ನಕ್ಷೆ ತೆರೆಯಲಾಗಿದೆ.`
            : lang === 'hi'
            ? `अनुमानित सड़क दूरी (${query} → मलारबीडु, सालेत्तूर): लगभग ${approxRoadKm} किमी · सटीक मार्ग के लिए गूगल मैप्स खोल दिया गया है।`
            : `Approximate road distance (${query} → Malarabeedu, Salethoor): ~${approxRoadKm} km · Google Maps opened with turn-by-turn directions.`
        );
      } else {
        showDistanceMessage(
          lang === 'kn'
            ? `ಗೂಗಲ್ ನಕ್ಷೆಯಲ್ಲಿ "${query}" ನಿಂದ ಮಲಾರಬೀಡು, ಸಾಲೆತ್ತೂರು ದಿಕ್ಕುಗಳನ್ನು ತೆರೆಯಲಾಗಿದೆ.`
            : lang === 'hi'
            ? `गूगल मैप्स में "${query}" से मलारबीडु, सालेत्तूर का मार्ग खोल दिया गया है।`
            : `Opened Google Maps directions from "${query}" to Aadi Malara Boodu, Salethoor.`
        );
      }
    } catch (e) {
      showDistanceMessage(
        lang === 'kn'
          ? `ಗೂಗಲ್ ನಕ್ಷೆಯಲ್ಲಿ "${query}" ನಿಂದ ದಿಕ್ಕುಗಳನ್ನು ತೆರೆಯಲಾಗಿದೆ.`
          : lang === 'hi'
          ? `गूगल मैप्स में "${query}" से मार्ग खोल दिया गया है।`
          : `Opened Google Maps directions from "${query}" to Aadi Malara Boodu, Salethoor.`
      );
    }
  }

  if (checkDistBtn) {
    checkDistBtn.addEventListener('click', handleSearchDistance);
  }

  if (originInput) {
    originInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        handleSearchDistance();
      }
    });
  }

  if (gpsDistBtn) {
    gpsDistBtn.addEventListener('click', () => {
      const lang = getSavedLang();
      if (!navigator.geolocation) {
        openGoogleMapsDirections('');
        return;
      }
      showDistanceMessage(
        lang === 'kn'
          ? 'ನಿಮ್ಮ ಪ್ರಸ್ತುತ ಸ್ಥಳವನ್ನು ಪಡೆಯಲಾಗುತ್ತಿದೆ...'
          : lang === 'hi'
          ? 'आपका वर्तमान स्थान प्राप्त किया जा रहा है...'
          : 'Detecting your current location...'
      );
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const uLat = pos.coords.latitude;
          const uLng = pos.coords.longitude;
          const straightKm = haversineKm(uLat, uLng, DEST_LAT, DEST_LNG);
          const approxRoadKm = Math.max(1, Math.round(straightKm * 1.25 * 10) / 10);
          showDistanceMessage(
            lang === 'kn'
              ? `ನಿಮ್ಮ ಸ್ಥಳದಿಂದ ಅಂದಾಜು ದೂರ: ಸುಮಾರು ${approxRoadKm} ಕಿ.ಮೀ · ಗೂಗಲ್ ನಕ್ಷೆ ತೆರೆಯಲಾಗಿದೆ.`
              : lang === 'hi'
              ? `आपके स्थान से अनुमानित दूरी: लगभग ${approxRoadKm} किमी · गूगल मैप्स खोल दिया गया है।`
              : `Approximate distance from your current location: ~${approxRoadKm} km · Opening Google Maps directions.`
          );
          openGoogleMapsDirections(`${uLat},${uLng}`);
        },
        () => {
          showDistanceMessage(
            lang === 'kn'
              ? 'ಸ್ಥಳ ಅನುಮತಿ ಲಭ್ಯವಿಲ್ಲ · ಗೂಗಲ್ ನಕ್ಷೆಯನ್ನು ನೇರವಾಗಿ ತೆರೆಯಲಾಗುತ್ತಿದೆ.'
              : lang === 'hi'
              ? 'लोकेशन अनुमति उपलब्ध नहीं · सीधे गूगल मैप्स खोला जा रहा है।'
              : 'Location permission unavailable · Opening Google Maps directly.'
          );
          openGoogleMapsDirections('');
        },
        { enableHighAccuracy: true, timeout: 8000 }
      );
    });
  }

  /* =========================================
     TRILINGUAL TEMPLE CHATBOT ASSISTANT
     ========================================= */
  const mainScriptEl = document.querySelector('script[src*="main.js"]');
  const isSubPage = !!(mainScriptEl && mainScriptEl.getAttribute('src').startsWith('../'));
  const resolvePagePath = (pagePath) => {
    if (pagePath === 'index.html') return isSubPage ? '../index.html' : 'index.html';
    return isSubPage ? pagePath : 'pages/' + pagePath;
  };

  const CHATBOT_COPY = {
    en: {
      fabLabel: 'Ask Temple Guide',
      title: 'Daivasthana Guide',
      subtitle: 'Aadi Malara Boodu Assistant',
      placeholder: 'Ask about timings, location, seva...',
      sendLabel: 'Send message',
      resetLabel: 'Reset chat',
      closeLabel: 'Close chat',
      welcome: [
        'Namaskara! Welcome to Sri Aadi Malara Boodu – Aadi Malaraya Daivasthana, Malarabeedu, Salethoor.',
        'How can I assist you today? You can ask about Tuesday Darshan & Pooja timings, directions, Sevas, Jeernoddhara updates, or annual Kola & Nema.'
      ],
      chips: [
        { query: 'Pooja & Darshan timings', label: '🕒 Pooja Timings' },
        { query: 'Is the temple open today?', label: '📅 Open Today?' },
        { query: 'E-Kanike digital offerings', label: '🪔 E-Kanike' },
        { query: 'Location and Google Maps directions', label: '📍 Location & Map' },
        { query: 'Seva and offerings', label: '🌸 Seva & Offerings' },
        { query: 'Jeernoddhara renovation updates', label: '🛕 Jeernoddhara' },
        { query: 'Annual Kola and Nema festivals', label: '🥁 Kola & Nema' },
        { query: 'Contact administration', label: '✉️ Contact' }
      ],
      fallback: [
        'I can help you with information about Aadi Malaraya Daivasthana — including Tuesday Pooja timings, directions to Salethoor, Sevas, Jeernoddhara updates, annual Kola/Nema, and administration contact.',
        'Try tapping one of the quick topics below, or reach out via our Contact page for specific inquiries.'
      ]
    },
    kn: {
      fabLabel: 'ಕ್ಷೇತ್ರ ಸಹಾಯಕ',
      title: 'ದೈವಸ್ಥಾನ ಮಾರ್ಗದರ್ಶಿ',
      subtitle: 'ಆದಿ ಮಲಾರ ಬೂಡು ಸಹಾಯಕ',
      placeholder: 'ಪೂಜೆ ಸಮಯ, ಸ್ಥಳ, ಸೇವೆ ಬಗ್ಗೆ ಕೇಳಿ...',
      sendLabel: 'ಸಂದೇಶ ಕಳುಹಿಸಿ',
      resetLabel: 'ಚಾಟ್ ಮರುಹೊಂದಿಸಿ',
      closeLabel: 'ಚಾಟ್ ಮುಚ್ಚಿ',
      welcome: [
        'ನಮಸ್ಕಾರ! ಶ್ರೀ ಆದಿ ಮಲಾರ ಬೂಡು – ಆದಿ ಮಲರಾಯ ದೈವಸ್ಥಾನ, ಮಲಾರಬೀಡು, ಸಾಲೆತ್ತೂರು ಜಾಲತಾಣಕ್ಕೆ ಸ್ವಾಗತ.',
        'ಮಂಗಳವಾರದ ದರ್ಶನ ಮತ್ತು ಪೂಜೆ ವೇಳಾಪಟ್ಟಿ, ಸ್ಥಳ, ಸೇವೆಗಳು, ಜೀರ್ಣೋದ್ಧಾರ ಪ್ರಗತಿ ಅಥವಾ ವಾರ್ಷಿಕ ಕೋಲ/ನೇಮದ ಬಗ್ಗೆ ನನ್ನನ್ನು ಕೇಳಬಹುದು.'
      ],
      chips: [
        { query: 'ಪೂಜೆ ಮತ್ತು ದರ್ಶನ ಸಮಯ', label: '🕒 ಪೂಜೆ ಸಮಯ' },
        { query: 'ಇಂದು ದರ್ಶನಕ್ಕೆ ತೆರೆದಿದೆಯೇ?', label: '📅 ಇಂದು ತೆರೆದಿದೆಯೇ?' },
        { query: 'ಇ-ಕಾಣಿಕೆ ಡಿಜಿಟಲ್ ಅರ್ಪಣೆ', label: '🪔 ಇ-ಕಾಣಿಕೆ' },
        { query: 'ಸ್ಥಳ ಮತ್ತು ಗೂಗಲ್ ನಕ್ಷೆ ದಾರಿ', label: '📍 ಸ್ಥಳ ಮತ್ತು ನಕ್ಷೆ' },
        { query: 'ಸೇವೆ ಮತ್ತು ಅರ್ಪಣೆ', label: '🌸 ಸೇವೆಗಳು' },
        { query: 'ಜೀರ್ಣೋದ್ಧಾರ ಪ್ರಗತಿ ಮಾಹಿತಿ', label: '🛕 ಜೀರ್ಣೋದ್ಧಾರ' },
        { query: 'ವಾರ್ಷಿಕ ಕೋಲ ಮತ್ತು ನೇಮ', label: '🥁 ಕೋಲ ಮತ್ತು ನೇಮ' },
        { query: 'ಆಡಳಿತ ಮಂಡಳಿ ಸಂಪರ್ಕ', label: '✉️ ಸಂಪರ್ಕಿಸಿ' }
      ],
      fallback: [
        'ಶ್ರೀ ಆದಿ ಮಲರಾಯ ದೈವಸ್ಥಾನದ ಮಂಗಳವಾರದ ಪೂಜೆ ಸಮಯ, ಸಾಲೆತ್ತೂರು ದಾರಿ, ಸೇವೆಗಳು, ಜೀರ್ಣೋದ್ಧಾರ ಹಾಗೂ ವಾರ್ಷಿಕ ಕೋಲ/ನೇಮದ ಮಾಹಿತಿಗಾಗಿ ನಾನು ಸಹಾಯ ಮಾಡಬಲ್ಲೆ.',
        'ಕೆಳಗಿನ ವಿಷಯಗಳಲ್ಲಿ ಒಂದನ್ನು ಆಯ್ಕೆ ಮಾಡಿ ಅಥವಾ ವಿಶೇಷ ವಿಚಾರಣೆಗಾಗಿ ಸಂಪರ್ಕ ಪುಟವನ್ನು ಬಳಸಿ.'
      ]
    },
    hi: {
      fabLabel: 'मंदिर मार्गदर्शक',
      title: 'दैवस्थान मार्गदर्शक',
      subtitle: 'आदि मलार बूड़ू सहायक',
      placeholder: 'पूजा समय, स्थान, सेवा के बारे में पूछें...',
      sendLabel: 'संदेश भेजें',
      resetLabel: 'चैट रीसेट करें',
      closeLabel: 'चैट बंद करें',
      welcome: [
        'नमस्कार! श्री आदि मलार बूड़ू – आदि मलराय दैवस्थान, मलारबीडु, सालेत्तूर में आपका स्वागत है।',
        'आप मंगलवार दर्शन एवं पूजा समय, स्थान व मार्ग, सेवाएँ, जीर्णोद्धार अद्यतन या वार्षिक कोला/नेमा के बारे में पूछ सकते हैं।'
      ],
      chips: [
        { query: 'पूजा और दर्शन समय', label: '🕒 पूजा समय' },
        { query: 'क्या आज मंदिर खुला है?', label: '📅 आज खुला है?' },
        { query: 'ई-कानिके डिजिटल अर्पण', label: '🪔 ई-कानिके' },
        { query: 'स्थान और गूगल मैप्स मार्ग', label: '📍 स्थान एवं मैप' },
        { query: 'सेवा और अर्पण', label: '🌸 सेवाएँ' },
        { query: 'जीर्णोद्धार अद्यतन', label: '🛕 जीर्णोद्धार' },
        { query: 'वार्षिक कोला और नेमा', label: '🥁 कोला एवं नेमा' },
        { query: 'प्रशासन संपर्क', label: '✉️ संपर्क करें' }
      ],
      fallback: [
        'मैं आपको आदि मलराय दैवस्थान के मंगलवार पूजा समय, सालेत्तूर मार्ग, सेवाओं, जीर्णोद्धार कार्य, वार्षिक कोला/नेमा और संपर्क विवरण की जानकारी दे सकता हूँ।',
        'कृपया नीचे दिए गए त्वरित विकल्पों में से चुनें या विस्तृत पूछताछ के लिए संपर्क पृष्ठ देखें।'
      ]
    }
  };

  function getChatbotResponse(rawQuery, lang) {
    const q = (rawQuery || '').toLowerCase().trim();
    const now = new Date();
    const isTuesday = now.getDay() === 2;
    const mins = now.getHours() * 60 + now.getMinutes();
    const mapsUrl = 'https://www.google.com/maps/dir/?api=1&destination=12.763126,75.006875&travelmode=driving';

    const hasAny = (words) => words.some(w => q.includes(w));

    // Greeting
    if (/^(hi|hello|hey|namaste|namaskara|namaskar|hola|hii+|ನಮಸ್ಕಾರ|नमस्ते|नमस्कार)[!.\s]*$/i.test(q)) {
      return {
        paragraphs: CHATBOT_COPY[lang].welcome,
        links: [
          { label: lang === 'kn' ? 'ಪೂಜೆ ವೇಳಾಪಟ್ಟಿ' : lang === 'hi' ? 'पूजा समय' : 'Pooja Timings', href: resolvePagePath('pooja.html') },
          { label: lang === 'kn' ? 'ಸಂಪರ್ಕಿಸಿ' : lang === 'hi' ? 'संपर्क करें' : 'Contact Us', href: resolvePagePath('contact.html') }
        ]
      };
    }

    // Live Today status / Open / Timings / Pooja Schedule
    if (hasAny(['today', 'open', 'close', 'timing', 'time', 'schedule', 'hour', 'tuesday', 'darshan', 'pooja', 'puja', 'ಪೂಜೆ', 'ದರ್ಶನ', 'ಸಮಯ', 'ಮಂಗಳವಾರ', 'ಇಂದು', 'ತೆರೆದ', 'पूजा', 'दर्शन', 'समय', 'मंगलवार', 'आज', 'खुला'])) {
      let todayNote = '';
      if (isTuesday) {
        todayNote = mins < 840
          ? (lang === 'kn'
            ? 'ಇಂದು ಮಂಗಳವಾರ ಆಗಿರುವುದರಿಂದ ದೈವಸ್ಥಾನವು ದರ್ಶನಕ್ಕೆ ತೆರೆದಿದೆ (ಮಧ್ಯಾಹ್ನ 12:00 ಗಂಟೆಗೆ ಪೂಜೆ).'
            : lang === 'hi'
            ? 'आज मंगलवार है, इसलिए दैवस्थान दर्शन के लिए खुला है (दोपहर 12:00 बजे पूजा)।'
            : 'Today is Tuesday — the Daivasthana is open today for Darshan, with Pooja at 12:00 PM.')
          : (lang === 'kn'
            ? 'ಇಂದು ಮಂಗಳವಾರದ ಮಧ್ಯಾಹ್ನದ ಪೂಜೆ ಪೂರ್ಣಗೊಂಡಿದೆ. ಮುಂದಿನ ದರ್ಶನ ಮತ್ತು ಪೂಜೆ ಮುಂದಿನ ಮಂಗಳವಾರ ಮಧ್ಯಾಹ್ನ 12:00 ಗಂಟೆಗೆ.'
            : lang === 'hi'
            ? 'आज मंगलवार की दोपहर की पूजा संपन्न हो चुकी है। अगला दर्शन एवं पूजा अगले मंगलवार दोपहर 12:00 बजे होगी।'
            : 'Today’s Tuesday 12:00 PM Pooja has concluded. Next Darshan & Pooja is next Tuesday at 12:00 PM.');
      } else {
        todayNote = lang === 'kn'
          ? 'ಇಂದು ದೈನಂದಿನ ದರ್ಶನಕ್ಕೆ ಮುಚ್ಚಲಾಗಿದೆ. ಶ್ರೀ ಕ್ಷೇತ್ರವು ಪ್ರತಿ ಮಂಗಳವಾರ ಮಾತ್ರ ತೆರೆದಿರುತ್ತದೆ.'
          : lang === 'hi'
          ? 'आज नियमित दर्शन के लिए बंद है। दैवस्थान केवल प्रत्येक मंगलवार को खुलता है।'
          : 'The Daivasthana is closed today. It is open exclusively on Tuesdays for Darshan.';
      }

      const regularInfo = lang === 'kn'
        ? 'ನಿಯಮಿತ ವೇಳಾಪಟ್ಟಿ: ಪ್ರತಿ ಮಂಗಳವಾರ ಮಾತ್ರ ದರ್ಶನ · ಮಧ್ಯಾಹ್ನ 12:00 ಗಂಟೆಗೆ ಪೂಜೆ ಮತ್ತು ನೈವೇದ್ಯ (ಸೋಮ, ಬುಧ–ಭಾನು ಮುಚ್ಚಲಾಗಿದೆ).'
        : lang === 'hi'
        ? 'नियमित समय: केवल मंगलवार को दर्शन · दोपहर 12:00 बजे पूजा एवं नैवेद्य (अन्य दिन बंद)।'
        : 'Regular Schedule: Open only on Tuesdays for Darshan, with sacred Pooja & Naivedya at 12:00 PM (closed Mon, Wed–Sun unless announced for special festivals).';

      return {
        paragraphs: [todayNote, regularInfo],
        links: [
          { label: lang === 'kn' ? 'ಪೂರ್ಣ ಪೂಜಾ ವೇಳಾಪಟ್ಟಿ' : lang === 'hi' ? 'पूर्ण पूजा समय-सारणी' : 'View Pooja Schedule', href: resolvePagePath('pooja.html') }
        ]
      };
    }

    // Location / Directions / Map / Address / Distance
    if (hasAny(['location', 'address', 'where', 'map', 'direction', 'route', 'distance', 'reach', 'salethoor', 'yenmoor', 'bantwal', 'ಸ್ಥಳ', 'ವಿಳಾಸ', 'ನಕ್ಷೆ', 'ದಾರಿ', 'ದೂರ', 'ಸಾಲೆತ್ತೂರು', 'स्थान', 'पता', 'मैप', 'रास्ता', 'दूरी', 'सालेत्तूर'])) {
      const p1 = lang === 'kn'
        ? 'ವಿಳಾಸ: ಶ್ರೀ ಆದಿ ಮಲಾರ ಬೂಡು (ಮಲರಾಯ ಆದಿಸ್ಥಾನ), ಯೆನ್ಮೂರು, ಮಲಾರಬೀಡು, ಸಾಲೆತ್ತೂರು, ಬಂಟ್ವಾಳ ತಾಲೂಕು, ದಕ್ಷಿಣ ಕನ್ನಡ, ಕರ್ನಾಟಕ 574323.'
        : lang === 'hi'
        ? 'पता: श्री आदि मलार बूड़ू (मलराय आदिस्थान), येनमूर, मलारबीडु, सालेत्तूर, बंटवाल, दक्षिण कन्नड़, कर्नाटक 574323।'
        : 'Address: Aadi Malara Boodu (Malaraya Aadisthana), Yenmoor, Malarabeedu, Salethoor, Bantwal Taluk, Dakshina Kannada, Karnataka 574323.';
      const p2 = lang === 'kn'
        ? 'ಸಂಪರ್ಕ ಪುಟದಲ್ಲಿ ನಿಮ್ಮ ಊರನ್ನು ನಮೂದಿಸಿ ಅಂದಾಜು ರಸ್ತೆ ದೂರವನ್ನು ನೋಡಬಹುದು ಅಥವಾ ನೇರವಾಗಿ ಗೂಗಲ್ ನಕ್ಷೆ ತೆರೆಯಬಹುದು.'
        : lang === 'hi'
        ? 'आप संपर्क पृष्ठ पर अपना शहर दर्ज कर अनुमानित दूरी देख सकते हैं या सीधे गूगल मैप्स खोल सकते हैं।'
        : 'You can open Google Maps directly below or use the Distance Finder on our Contact page.';

      return {
        paragraphs: [p1, p2],
        links: [
          { label: lang === 'kn' ? 'ಗೂಗಲ್ ನಕ್ಷೆ ತೆರೆಯಿರಿ' : lang === 'hi' ? 'गूगल मैप्स खोलें' : 'Open Google Maps', href: mapsUrl, external: true },
          { label: lang === 'kn' ? 'ದೂರ ಪರಿಶೀಲಿಸಿ' : lang === 'hi' ? 'दूरी देखें' : 'Distance Finder', href: resolvePagePath('contact.html') + '#map-directions' }
        ]
      };
    }

    // E-Kanike / Digital Offerings / Hundi / UPI / Receipt
    if (hasAny(['kanike', 'hundi', 'e-hundi', 'e-kanike', 'ehundi', 'ekanike', 'upi', 'qr', 'bank', 'transfer', 'receipt', 'annadana', 'annasantarpana', 'ಕಾಣಿಕೆ', 'ಹುಂಡಿ', 'ರಶೀದಿ', 'ಯುಪಿಐ', 'कानिके', 'हुंडी', 'रसीद', 'यूपीआई'])) {
      const p1 = lang === 'kn'
        ? 'ಶ್ರೀ ಆದಿ ಮಲರಾಯ ದೈವಸ್ಥಾನದ ಜೀರ್ಣೋದ್ಧಾರ, ನಿತ್ಯ ಪೂಜೆ ಹಾಗೂ ಅನ್ನಸಂತರ್ಪಣೆಗಾಗಿ ಭಕ್ತರು ನಮ್ಮ ಇ-ಕಾಣಿಕೆ ಪುಟದ ಮೂಲಕ ಕಾಣಿಕೆ ಸಲ್ಲಿಸಬಹುದು.'
        : lang === 'hi'
        ? 'भक्त जीर्णोद्धार, पूजा एवं अन्नसंतर्पण हेतु हमारे ई-कानिके पृष्ठ के माध्यम से डिजिटल अर्पण कर सकते हैं।'
        : 'Devotees can offer Kanike digitally via our E-Kanike page using UPI Scan & Pay or Direct Bank Transfer, and generate/track their E-Kanike receipt.';
      const p2 = lang === 'kn'
        ? 'ಕಾಣಿಕೆ ಸಲ್ಲಿಸಿದ ನಂತರ UTR ಸಂಖ್ಯೆಯನ್ನು ನಮೂದಿಸಿ ರಶೀದಿಯನ್ನು ಡೌನ್‌ಲೋಡ್ ಮಾಡಬಹುದು.'
        : lang === 'hi'
        ? 'भुगतान के बाद आप UTR नंबर दर्ज कर अपनी रसीद डाउनलोड व ट्रैक कर सकते हैं।'
        : 'After payment, enter your UTR / Transaction reference on the E-Kanike page to download and track your receipt.';

      return {
        paragraphs: [p1, p2],
        links: [
          { label: lang === 'kn' ? 'ಇ-ಕಾಣಿಕೆ ತೆರೆಯಿರಿ' : lang === 'hi' ? 'ई-कानिके खोलें' : 'Open E-Kanike', href: resolvePagePath('kanike.html') }
        ]
      };
    }

    // Experiences / Testimonials / Reviews
    if (hasAny(['experience', 'experiences', 'story', 'stories', 'review', 'feedback', 'devotee', 'ಅನುಭವ', 'ಅನಿಸಿಕೆ', 'अनुभव', 'प्रतिक्रिया'])) {
      const p1 = lang === 'kn'
        ? 'ಭಕ್ತರ ಅನುಭವಗಳು ಪುಟದಲ್ಲಿ ಕ್ಷೇತ್ರ ದರ್ಶನ, ಕೋಲ-ನೇಮ ಮತ್ತು ಜೀರ್ಣೋದ್ಧಾರದ ಅನುಭವಗಳನ್ನು ಓದಬಹುದು ಹಾಗೂ ನಿಮ್ಮ ಅನುಭವವನ್ನೂ ಹಂಚಿಕೊಳ್ಳಬಹುದು.'
        : lang === 'hi'
        ? 'भक्तों के अनुभव पृष्ठ पर आप दर्शन, कोला-नेमा और जीर्णोद्धार से जुड़े अनुभव पढ़ सकते हैं और अपना अनुभव भी साझा कर सकते हैं।'
        : 'Visit the Devotee Experiences page to read reflections from Tuesday Darshan, Kola & Nema, and Jeernoddhara Seva — or share your own experience.';

      return {
        paragraphs: [p1],
        links: [
          { label: lang === 'kn' ? 'ಅನುಭವಗಳು' : lang === 'hi' ? 'अनुभव देखें' : 'Devotee Experiences', href: resolvePagePath('experiences.html') }
        ]
      };
    }

    // Seva / Offerings / Archana
    if (hasAny(['seva', 'offering', 'archana', 'pushparchana', 'naivedya', 'deepa', 'book', 'sponsor', 'ಸೇವೆ', 'ಅರ್ಪಣೆ', 'ನೈವೇದ್ಯ', 'ಪುಷ್ಪಾರ್ಚನ', 'ದೀಪ', 'सेवा', 'अर्पण', 'नैवेद्य', 'अर्चना'])) {
      const p1 = lang === 'kn'
        ? 'ಭಕ್ತರು ಪುಷ್ಪಾರ್ಚನ, ನೈವೇದ್ಯ ಸೇವೆ ಮತ್ತು ದೀಪ ಸೇವೆ ಸೇರಿದಂತೆ ವಿವಿಧ ಸೇವೆಗಳಲ್ಲಿ ಪಾಲ್ಗೊಳ್ಳಬಹುದು.'
        : lang === 'hi'
        ? 'भक्त पुष्पार्चना, नैवेद्य सेवा और दीप सेवा सहित विभिन्न सेवाओं में भाग ले सकते हैं।'
        : 'Devotees may participate through Pushparchana (flower offerings), Naivedya Seva (sacred food offering), and Deepa Seva (lamp offering).';
      const p2 = lang === 'kn'
        ? 'ಸೇವಾ ನೋಂದಣಿ ಮತ್ತು ವಿಚಾರಣೆಗಾಗಿ ಸಂಪರ್ಕ ಪುಟದಲ್ಲಿರುವ ವಿಚಾರಣಾ ಪತ್ರವನ್ನು ಭರ್ತಿ ಮಾಡಿ ಅಥವಾ kavyasamani1@gmail.com ಗೆ ಇಮೇಲ್ ಮಾಡಿ.'
        : lang === 'hi'
        ? 'सेवा बुकिंग या पूछताछ के लिए संपर्क पृष्ठ पर फॉर्म भरें या kavyasamani1@gmail.com पर ईमेल करें।'
        : 'To inquire or book a Seva, please submit the inquiry form on the Contact page or email kavyasamani1@gmail.com.';

      return {
        paragraphs: [p1, p2],
        links: [
          { label: lang === 'kn' ? 'ಸೇವೆಗಳನ್ನು ನೋಡಿ' : lang === 'hi' ? 'सेवाएँ देखें' : 'View Sevas', href: resolvePagePath('pooja.html') + '#services' },
          { label: lang === 'kn' ? 'ಸೇವಾ ವಿಚಾರಣೆ' : lang === 'hi' ? 'सेवा पूछताछ' : 'Seva Inquiry', href: resolvePagePath('contact.html') }
        ]
      };
    }

    // Jeernoddhara / Renovation
    if (hasAny(['jeernoddhara', 'jeernodhara', 'renovation', 'restoration', 'donation', 'donate', 'support', 'rebuild', 'pratishtha', 'ಜೀರ್ಣೋದ್ಧಾರ', 'ಪುನರ್ ನಿರ್ಮಾಣ', 'ದಾನ', 'ಪ್ರಗತಿ', 'जीर्णोद्धार', 'पुनर्निर्माण', 'दान', 'प्रगति'])) {
      const p1 = lang === 'kn'
        ? 'ಜೀರ್ಣೋದ್ಧಾರ ಪ್ರಗತಿ: ಪಾಯ ಮತ್ತು ಮೂಲ ರಚನಾ ಕಾಮಗಾರಿ 100% ಪೂರ್ಣಗೊಂಡಿದ್ದು, ಗರ್ಭಗುಡಿ ಪುನರ್ ನಿರ್ಮಾಣ 65% ಪ್ರಗತಿಯಲ್ಲಿದೆ ಹಾಗೂ ಮಂಟಪದ ಮರದ ಕೆತ್ತನೆ ಹಂತ 2 ರಲ್ಲಿದೆ.'
        : lang === 'hi'
        ? 'जीर्णोद्धार प्रगति: नींव एवं संरचनात्मक कार्य 100% पूर्ण हो चुका है, गर्भगृह पुनर्निर्माण 65% पर है तथा मंडप काष्ठकला चरण 2 में है।'
        : 'Jeernoddhara Progress: Foundation & Structural Reinforcement is 100% complete, Garbhagriha & Sanctum Restoration is at 65%, and Mandapa Woodwork & Decorative Motifs is in Phase 2.';
      const p2 = lang === 'kn'
        ? 'ಭಕ್ತರು ಮತ್ತು ಕುಟುಂಬಸ್ಥರು ಈ ಪವಿತ್ರ ಪುನರ್ ನಿರ್ಮಾಣ ಸೇವೆಯಲ್ಲಿ ಸಹಕರಿಸಬಹುದು.'
        : lang === 'hi'
        ? 'भक्त और परिवार इस पावन पुनर्निर्माण सेवा में सहयोग कर सकते हैं।'
        : 'Devotees and patrons wishing to support the restoration can reach out via the Contact page.';

      return {
        paragraphs: [p1, p2],
        links: [
          { label: lang === 'kn' ? 'ಜೀರ್ಣೋದ್ಧಾರ ವಿವರ' : lang === 'hi' ? 'जीर्णोद्धार विवरण' : 'Jeernoddhara Updates', href: resolvePagePath('jeernodhara.html') },
          { label: lang === 'kn' ? 'ಸಹಾಯ / ಸಂಪರ್ಕ' : lang === 'hi' ? 'सहयोग / संपर्क' : 'Support Restoration', href: resolvePagePath('contact.html') }
        ]
      };
    }

    // Annual Occasions / Kola / Nema / Paichil Nema / Festivals
    if (hasAny(['paichil', 'kola', 'nema', 'festival', 'occasion', 'event', 'utsava', 'navratri', 'annasantarpana', 'december', '31', 'bhandara', 'uliyathadka', 'uliyathadda', 'ಪೈಚಿಲ್', 'ಕೋಲ', 'ನೇಮ', 'ಉತ್ಸವ', 'ಹಬ್ಬ', 'ನವರಾತ್ರಿ', 'ಭಂಡಾರ', 'ಅನ್ನಸಂತರ್ಪಣೆ', 'पैचिल', 'कोला', 'नेमा', 'उत्सव', 'पर्व', 'त्योहार', 'दिसंबर'])) {
      const p1 = lang === 'kn'
        ? 'ಮುಂಬರುವ ಮಹೋತ್ಸವ: ಕಾಲಾವಧಿ ಪೈಚಿಲ್ ನೇಮ — ದಿನಾಂಕ 31-12-2026ನೇ ಗುರುವಾರ, ಮಲಾರಬೀಡಿನ ಉಳಿಯತ್ತಡ್ಕದಲ್ಲಿ (ಶ್ರೀ ಆದಿ ಮಲರಾಯ ಕ್ಷೇತ್ರಾಭಿವೃದ್ಧಿ ಪ್ರತಿಷ್ಠಾನ (ರಿ.) ವತಿಯಿಂದ, ಬ್ರಹ್ಮಶ್ರೀ ಪದ್ಮನಾಭ ತಂತ್ರಿಗಳ ನಿರ್ದೇಶನದಲ್ಲಿ).'
        : lang === 'hi'
        ? 'आगामी महोत्सव: कालावाधि पैचिल नेमा — गुरुवार, 31 दिसंबर 2026 को मलारबीडु के उलियत्तड्का में (ब्रह्मश्री पद्मनाभ तंत्री जी के मार्गदर्शन में)।'
        : 'Upcoming Event: Kalavadhi Paichil Nema on Thursday, 31 December 2026 (Dhanu Masa Day 15) at Uliyathadka, Malarabeedu, Salethoor (guided by Brahmashri Padmanabha Tantri).';
      const p2 = lang === 'kn'
        ? 'ಕಾರ್ಯಕ್ರಮ: ಬೆಳಿಗ್ಗೆ 5:30 ಭಂಡಾರ ಹೊರಡುವಿಕೆ (ಮಲಾರಬೀಡು ಮತ್ತು ದೈಲ ಸ್ಥಾನ) | ಬೆಳಿಗ್ಗೆ 11:30 ಶ್ರೀ ಮಲರಾಯ ದೈವದ ನೇಮ, ಪ್ರಸಾದ ಮತ್ತು ಅನ್ನಸಂತರ್ಪಣೆ | ಮಧ್ಯಾಹ್ನ 3:00 ಶ್ರೀ ಪಿಲಿಚಾಮುಂಡಿ ದೈವದ ನೇಮ | ಸಂಜೆ 7:00 ಶ್ರೀ ಧೂಮಾವತಿ ಬಂಟ ದೈವದ ನೇಮ | ರಾತ್ರಿ 10:00 ಭಂಡಾರ ನಿರ್ಗಮನ.'
        : lang === 'hi'
        ? 'कार्यक्रम: प्रातः 5:30 भंडार प्रस्थान | प्रातः 11:30 श्री मलराय दैव नेमा, प्रसाद व अन्नसंतर्पण | दोपहर 3:00 श्री पिलिचामुंडी दैव नेमा | सायं 7:00 श्री धूमावती बंट दैव नेमा | रात्रि 10:00 भंडार निर्गमन।'
        : 'Schedule (31 Dec 2026): 5:30 AM Bhandara departure (Malarabeedu & Daila Sthana) | 11:30 AM Sri Malaraya Daiva Nema, Prasada & Annasantarpana | 3:00 PM Sri Pilichamundi Daiva Nema | 7:00 PM Sri Dhoomavati Banta Daiva Nema | 10:00 PM Bhandara Departure.';

      return {
        paragraphs: [p1, p2],
        links: [
          { label: lang === 'kn' ? 'ಪೈಚಿಲ್ ನೇಮ ವೇಳಾಪಟ್ಟಿ' : lang === 'hi' ? 'पैचिल नेमा कार्यक्रम' : 'Paichil Nema Schedule', href: resolvePagePath('occasions.html') + '#paichil-nema' },
          { label: lang === 'kn' ? 'ಆಹ್ವಾನ ಪತ್ರಿಕೆ (PDF)' : lang === 'hi' ? 'आमंत्रण पत्र (PDF)' : 'Invitation PDF', href: isSubPage ? '../docs/kalavadhi-paichil-nema-2026-invitation.pdf' : 'docs/kalavadhi-paichil-nema-2026-invitation.pdf' }
        ]
      };
    }

    // History / Heritage / Daiva / Tulunadu
    if (hasAny(['history', 'heritage', 'daiva', 'malaraya', 'aadi', 'tulunadu', 'tulu', 'malara', 'boodu', 'tradition', 'about', 'ಇತಿಹಾಸ', 'ಪರಂಪರೆ', 'ದೈವ', 'ತುಳುನಾಡು', 'इतिहास', 'विरासत', 'दैव', 'तुलुनाडु', 'परंपरा'])) {
      const p1 = lang === 'kn'
        ? 'ಶ್ರೀ ಆದಿ ಮಲಾರ ಬೂಡು ತುಳುನಾಡಿನ ಸಾಲೆತ್ತೂರು ಗ್ರಾಮದ ಮಲಾರಬೀಡಿನಲ್ಲಿರುವ ಪ್ರಾಚೀನ ಶ್ರೀ ಆದಿ ಮಲರಾಯ ದೈವಸ್ಥಾನವಾಗಿದೆ. ಇದು ತಲೆತಲಾಂತರಗಳಿಂದ ತುಳು ದೈವಾರಾಧನೆ, ಕೋಲ ಮತ್ತು ನೇಮ ಪರಂಪರೆಯನ್ನು ಸಂರಕ್ಷಿಸುತ್ತಿದೆ.'
        : lang === 'hi'
        ? 'श्री आदि मलार बूड़ू तुलुनाडु के सालेत्तूर ग्राम के मलारबीडु में स्थित प्राचीन श्री आदि मलराय दैवस्थान है, जो पीढ़ियों से तुलु दैवाराधना, कोला और नेमा की पवित्र परंपरा को संजोए हुए है।'
        : 'Aadi Malara Boodu is the ancient sacred seat of Aadi Malaraya Daiva in Malarabeedu, Salethoor, Tulunadu — preserving generations of traditional Tulu Daiva worship, Paddanas, Kola, and Nema.';

      return {
        paragraphs: [p1],
        links: [
          { label: lang === 'kn' ? 'ಕ್ಷೇತ್ರದ ಇತಿಹಾಸ' : lang === 'hi' ? 'हमारा इतिहास' : 'Read History', href: resolvePagePath('history.html') }
        ]
      };
    }

    // Gallery / Photos / Videos
    if (hasAny(['gallery', 'photo', 'image', 'picture', 'video', 'youtube', 'ಗ್ಯಾಲರಿ', 'ಚಿತ್ರ', 'ವಿಡಿಯೋ', 'ಫೋಟೋ', 'गैलरी', 'तस्वीर', 'फोटो', 'वीडियो'])) {
      const p1 = lang === 'kn'
        ? 'ಗ್ಯಾಲರಿ ಪುಟದಲ್ಲಿ ಹಳೆಯ ದೈವಸ್ಥಾನದ ಛಾಯಾಚಿತ್ರಗಳು, ಜೀರ್ಣೋದ್ಧಾರ ಕಾರ್ಯದ ಚಿತ್ರಗಳು ಮತ್ತು ಉತ್ಸವದ ವಿಡಿಯೋಗಳನ್ನು ವೀಕ್ಷಿಸಬಹುದು.'
        : lang === 'hi'
        ? 'गैलरी पृष्ठ पर आप प्राचीन दैवस्थान की तस्वीरें, जीर्णोद्धार कार्य और उत्सव के वीडियो देख सकते हैं।'
        : 'Visit our Photo & Video Gallery to view archival temple photos, Jeernoddhara restoration progress, festival moments, and video darshan.';

      return {
        paragraphs: [p1],
        links: [
          { label: lang === 'kn' ? 'ಗ್ಯಾಲರಿ ತೆರೆಯಿರಿ' : lang === 'hi' ? 'गैलरी देखें' : 'Open Gallery', href: resolvePagePath('gallery.html') }
        ]
      };
    }

    // Contact / Email / Phone / Admin
    if (hasAny(['contact', 'email', 'mail', 'phone', 'call', 'whatsapp', 'admin', 'committee', 'help', 'ಸಂಪರ್ಕ', 'ಇಮೇಲ್', 'ದೂರವಾಣಿ', 'ಸಹಾಯ', 'संपर्क', 'ईमेल', 'फ़ोन', 'प्रशासन', 'मदद'])) {
      const p1 = lang === 'kn'
        ? 'ಆಡಳಿತ ಮಂಡಳಿ ಇಮೇಲ್: kavyasamani1@gmail.com (ದೂರವಾಣಿ ಸಂಖ್ಯೆಯನ್ನು ಆಡಳಿತ ಮಂಡಳಿ ನವೀಕರಿಸಲಿದೆ).'
        : lang === 'hi'
        ? 'प्रशासन ईमेल: kavyasamani1@gmail.com (फ़ोन नंबर प्रशासन द्वारा अद्यतन किया जाएगा)।'
        : 'Administration Email: kavyasamani1@gmail.com (Official phone number will be updated by the administration).';
      const p2 = lang === 'kn'
        ? 'ಸೇವೆ, ಜೀರ್ಣೋದ್ಧಾರ ಅಥವಾ ಹಳೆಯ ಚಿತ್ರಗಳ ಹಂಚಿಕೆಗಾಗಿ ನೀವು ಸಂಪರ್ಕ ಪುಟದ ಮೂಲಕ ಸಂದೇಶ ಕಳುಹಿಸಬಹುದು.'
        : lang === 'hi'
        ? 'सेवा, जीर्णोद्धार या पुरानी तस्वीरें साझा करने के लिए आप संपर्क पृष्ठ के माध्यम से संदेश भेज सकते हैं।'
        : 'You can send an inquiry directly using the form on the Contact page.';

      return {
        paragraphs: [p1, p2],
        links: [
          { label: lang === 'kn' ? 'ಸಂಪರ್ಕ ಪುಟ' : lang === 'hi' ? 'संपर्क पृष्ठ' : 'Contact Page', href: resolvePagePath('contact.html') },
          { label: 'kavyasamani1@gmail.com', href: 'mailto:kavyasamani1@gmail.com' }
        ]
      };
    }

    // Fallback
    return {
      paragraphs: CHATBOT_COPY[lang].fallback,
      links: [
        { label: lang === 'kn' ? 'ಪೂಜೆ ವೇಳಾಪಟ್ಟಿ' : lang === 'hi' ? 'पूजा समय' : 'Pooja Timings', href: resolvePagePath('pooja.html') },
        { label: lang === 'kn' ? 'ಸಂಪರ್ಕಿಸಿ' : lang === 'hi' ? 'संपर्क करें' : 'Contact Us', href: resolvePagePath('contact.html') }
      ]
    };
  }

  (function initTempleChatbot() {
    if (document.getElementById('temple-chatbot-root')) return;

    const root = document.createElement('div');
    root.id = 'temple-chatbot-root';

    const fab = document.createElement('button');
    fab.type = 'button';
    fab.className = 'chatbot-fab';
    fab.setAttribute('aria-expanded', 'false');
    fab.setAttribute('aria-controls', 'temple-chatbot-window');
    fab.innerHTML = '<span class="chatbot-fab-icon"><i class="fas fa-comments"></i></span><span class="chatbot-fab-label"></span>';

    const logoSrc = isSubPage ? '../images/logo.png' : 'images/logo.png';
    const win = document.createElement('section');
    win.id = 'temple-chatbot-window';
    win.className = 'chatbot-window';
    win.setAttribute('role', 'dialog');
    win.setAttribute('aria-hidden', 'true');
    win.innerHTML = `
      <header class="chatbot-header">
        <div class="chatbot-header-info">
          <div class="chatbot-avatar" aria-hidden="true"><img src="${logoSrc}" alt="" /></div>
          <div style="min-width:0;">
            <div class="chatbot-title"></div>
            <div class="chatbot-subtitle">
              <span class="chatbot-online-dot"></span>
              <span class="chatbot-subtitle-text"></span>
            </div>
          </div>
        </div>
        <div class="chatbot-header-actions">
          <button type="button" class="chatbot-icon-btn" data-chatbot-reset><i class="fas fa-rotate-right"></i></button>
          <button type="button" class="chatbot-icon-btn" data-chatbot-close><i class="fas fa-times"></i></button>
        </div>
      </header>
      <div class="chatbot-blessing-strip">॥ ಶ್ರೀ ಆದಿ ಮಲರಾಯ ಪ್ರಸನ್ನ ॥</div>
      <div class="chatbot-messages" aria-live="polite"></div>
      <div class="chatbot-quick-replies"></div>
      <form class="chatbot-input-area">
        <input type="text" class="chatbot-input" autocomplete="off" />
        <button type="submit" class="chatbot-send-btn"><i class="fas fa-paper-plane"></i></button>
      </form>
    `;

    root.appendChild(win);
    root.appendChild(fab);
    document.body.appendChild(root);

    const fabLabelEl = fab.querySelector('.chatbot-fab-label');
    const fabIconEl = fab.querySelector('.chatbot-fab-icon i');
    const titleEl = win.querySelector('.chatbot-title');
    const subtitleEl = win.querySelector('.chatbot-subtitle-text');
    const resetBtn = win.querySelector('[data-chatbot-reset]');
    const closeBtn = win.querySelector('[data-chatbot-close]');
    const messagesEl = win.querySelector('.chatbot-messages');
    const quickRepliesEl = win.querySelector('.chatbot-quick-replies');
    const formEl = win.querySelector('.chatbot-input-area');
    const inputEl = win.querySelector('.chatbot-input');
    const sendBtn = win.querySelector('.chatbot-send-btn');

    let isOpen = false;
    let hasUserInteracted = false;

    function scrollMessagesToBottom() {
      messagesEl.scrollTop = messagesEl.scrollHeight;
    }

    function appendMessage(role, content) {
      const msg = document.createElement('div');
      msg.className = `chatbot-msg ${role}`;
      const bubble = document.createElement('div');
      bubble.className = 'chatbot-bubble';

      if (role === 'user') {
        const p = document.createElement('p');
        p.textContent = content;
        bubble.appendChild(p);
      } else {
        (content.paragraphs || []).forEach(text => {
          const p = document.createElement('p');
          p.textContent = text;
          bubble.appendChild(p);
        });

        if (Array.isArray(content.links) && content.links.length > 0) {
          const linksWrap = document.createElement('div');
          linksWrap.className = 'chatbot-bubble-links';
          content.links.forEach(item => {
            const a = document.createElement('a');
            a.className = 'chatbot-link-btn';
            a.href = item.href;
            if (item.external) {
              a.target = '_blank';
              a.rel = 'noopener noreferrer';
            }
            const icon = document.createElement('i');
            icon.className = item.external ? 'fas fa-external-link-alt' : 'fas fa-arrow-right';
            icon.style.fontSize = '0.68rem';
            a.appendChild(document.createTextNode(item.label + ' '));
            a.appendChild(icon);
            linksWrap.appendChild(a);
          });
          bubble.appendChild(linksWrap);
        }
      }

      msg.appendChild(bubble);
      messagesEl.appendChild(msg);
      scrollMessagesToBottom();
      return msg;
    }

    function showWelcome(lang) {
      const copy = CHATBOT_COPY[lang] || CHATBOT_COPY.en;
      messagesEl.innerHTML = '';
      appendMessage('bot', {
        paragraphs: copy.welcome,
        links: []
      });
      hasUserInteracted = false;
    }

    function renderChips(lang) {
      const copy = CHATBOT_COPY[lang] || CHATBOT_COPY.en;
      quickRepliesEl.innerHTML = '';
      copy.chips.forEach(chipData => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'chatbot-chip';
        btn.textContent = chipData.label;
        btn.addEventListener('click', () => handleUserQuery(chipData.query, chipData.label));
        quickRepliesEl.appendChild(btn);
      });
    }

    function handleUserQuery(queryText, displayText) {
      const trimmed = (queryText || '').trim();
      if (!trimmed) return;
      const lang = getSavedLang();
      hasUserInteracted = true;

      appendMessage('user', displayText || trimmed);

      const typingMsg = document.createElement('div');
      typingMsg.className = 'chatbot-msg bot';
      typingMsg.innerHTML = '<div class="chatbot-bubble"><div class="chatbot-typing"><span></span><span></span><span></span></div></div>';
      messagesEl.appendChild(typingMsg);
      scrollMessagesToBottom();

      setTimeout(() => {
        if (typingMsg.parentNode) typingMsg.parentNode.removeChild(typingMsg);
        const reply = getChatbotResponse(trimmed, lang);
        appendMessage('bot', reply);
      }, 280);
    }

    function setOpenState(open) {
      isOpen = open;
      win.classList.toggle('open', isOpen);
      fab.classList.toggle('open', isOpen);
      fab.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      win.setAttribute('aria-hidden', isOpen ? 'false' : 'true');
      fabIconEl.className = isOpen ? 'fas fa-times' : 'fas fa-comments';
      if (isOpen) {
        setTimeout(() => inputEl.focus(), 120);
      } else if (win.contains(document.activeElement)) {
        fab.focus();
      }
    }

    updateChatbotLanguage = function (lang) {
      const activeLang = SUPPORTED_LANGS.includes(lang) ? lang : 'en';
      const copy = CHATBOT_COPY[activeLang];
      fabLabelEl.textContent = copy.fabLabel;
      fab.setAttribute('aria-label', copy.fabLabel);
      win.setAttribute('aria-label', copy.title);
      titleEl.textContent = copy.title;
      subtitleEl.textContent = copy.subtitle;
      inputEl.setAttribute('placeholder', copy.placeholder);
      sendBtn.setAttribute('aria-label', copy.sendLabel);
      resetBtn.setAttribute('aria-label', copy.resetLabel);
      resetBtn.setAttribute('title', copy.resetLabel);
      closeBtn.setAttribute('aria-label', copy.closeLabel);
      closeBtn.setAttribute('title', copy.closeLabel);
      renderChips(activeLang);
      if (!hasUserInteracted) {
        showWelcome(activeLang);
      }
    };

    fab.addEventListener('click', () => setOpenState(!isOpen));
    closeBtn.addEventListener('click', () => setOpenState(false));
    resetBtn.addEventListener('click', () => {
      showWelcome(getSavedLang());
    });

    formEl.addEventListener('submit', (e) => {
      e.preventDefault();
      const val = inputEl.value.trim();
      if (!val) return;
      inputEl.value = '';
      handleUserQuery(val);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && isOpen) {
        setOpenState(false);
      }
    });

    updateChatbotLanguage(getSavedLang());
  })();

  /* =========================================
     E-KANIKE (DIGITAL TEMPLE OFFERINGS & RECEIPT TRACKER)
     ========================================= */
  const KANIKE_CONFIG = {
    // Administration: official/test UPI, WhatsApp & bank details
    upiId: 'kavyasamani17-1@okhdfcbank',
    payeeName: 'Aadi Malara Boodu',
    qrImagePath: '../images/kanike-qr.png?v=2',
    adminWhatsApp: '', // e.g. '9198XXXXXXXX' (country code + 10 digits) for 1-tap Admin WhatsApp approval
    emailWebhookUrl: '', // Optional Google Apps Script Web App URL to auto-email official receipt upon Admin approval
    accountName: 'Sri Aadi Malara Boodu – Aadi Malaraya Daivasthana',
    bankBranch: '',   // e.g. 'State Bank of India, Salethoor Branch'
    accountNo: '',    // e.g. 'XXXXXXXXXXXX'
    ifsc: ''          // e.g. 'SBIN0000000'
  };

  function escapeHtml(str) {
    return String(str || '').replace(/[&<>"']/g, ch => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    })[ch]);
  }

  function buildPrintableReceiptHtml(rec) {
    return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<title>E-Kanike Receipt - ${escapeHtml(rec.refId)}</title>
<style>
  body { font-family: Arial, sans-serif; background: #fcf9f2; color: #1d0709; padding: 32px; }
  .card { max-width: 640px; margin: 0 auto; background: #fff; border: 2px solid #c99e2c; border-radius: 12px; padding: 28px; }
  .head { text-align: center; border-bottom: 2px solid #6e0e1a; padding-bottom: 14px; margin-bottom: 18px; }
  .head h1 { margin: 0 0 4px; font-size: 20px; color: #3b050b; }
  .head p { margin: 0; font-size: 13px; color: #5b2d32; }
  .grid { width: 100%; border-collapse: collapse; margin-bottom: 18px; }
  .grid td { padding: 8px 6px; border-bottom: 1px dashed #dfbe82; font-size: 14px; }
  .grid td:first-child { font-weight: bold; color: #5b2d32; width: 42%; }
  .foot { font-size: 12px; color: #5b2d32; text-align: center; margin-top: 14px; }
</style>
</head>
<body>
  <div class="card">
    <div class="head">
      <h1>Sri Aadi Malara Boodu – Aadi Malaraya Daivasthana</h1>
      <p>Malarabeedu, Salethoor, Bantwal, Karnataka 574323 · E-Kanike Devotee Acknowledgement</p>
    </div>
    <table class="grid">
      <tr><td>Reference ID</td><td>${escapeHtml(rec.refId)}</td></tr>
      <tr><td>Date &amp; Time</td><td>${escapeHtml(rec.dateStr)}</td></tr>
      <tr><td>Devotee Name</td><td>${escapeHtml(rec.name)}</td></tr>
      <tr><td>Contact</td><td>${escapeHtml(rec.contact)}</td></tr>
      <tr><td>Kanike Purpose</td><td>${escapeHtml(rec.purpose)}</td></tr>
      <tr><td>Amount</td><td>&#8377;${escapeHtml(rec.amount)}</td></tr>
      <tr><td>Payment Mode</td><td>${escapeHtml(rec.mode)}</td></tr>
      <tr><td>UTR / Transaction Ref</td><td>${escapeHtml(rec.utr)}</td></tr>
    </table>
    <p class="foot">Self-recorded E-Kanike receipt · Subject to verification against Daivasthana bank/UPI statement. Contact: kavyasamani1@gmail.com</p>
  </div>
</body>
</html>`;
  }

  function downloadReceiptPdf(rec) {
    if (window.jspdf && typeof window.jspdf.jsPDF === 'function') {
      const { jsPDF } = window.jspdf;
      const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });

      // Outer & inner temple border
      doc.setFillColor(252, 249, 242);
      doc.rect(12, 12, 186, 178, 'F');
      doc.setDrawColor(201, 158, 44);
      doc.setLineWidth(0.9);
      doc.rect(12, 12, 186, 178);
      doc.setLineWidth(0.3);
      doc.rect(14.5, 14.5, 181, 173);

      // Maroon header banner
      doc.setFillColor(59, 5, 11);
      doc.rect(14.5, 14.5, 181, 30, 'F');
      doc.setTextColor(243, 226, 169);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(15);
      doc.text('SRI AADI MALARA BOODU', 105, 26, { align: 'center' });
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9.5);
      doc.setTextColor(252, 249, 242);
      doc.text('Aadi Malaraya Daivasthana · Malarabeedu, Salethoor, Karnataka 574323', 105, 33, { align: 'center' });
      doc.setTextColor(223, 190, 130);
      doc.setFontSize(9);
      doc.text('E-KANIKE DEVOTEE ACKNOWLEDGEMENT RECEIPT', 105, 40, { align: 'center' });

      const rows = [
        ['Reference ID', String(rec.refId || '')],
        ['Date & Time', String(rec.dateStr || '')],
        ['Devotee Name', String(rec.name || '')],
        ['Phone / Email', String(rec.contact || '')],
        ['Kanike Purpose', String(rec.purpose || '')],
        ['Amount Offered', `Rs. ${String(rec.amount || '')}`],
        ['Payment Mode', String(rec.mode || '')],
        ['UTR / Transaction Ref', String(rec.utr || '')],
        ['Status', rec.status === 'approved' ? 'APPROVED BY DAIVASTHANA ADMINISTRATION' : 'Pending Verification']
      ];

      let y = 55;
      rows.forEach(([label, value], idx) => {
        if (idx % 2 === 0) {
          doc.setFillColor(244, 235, 218);
          doc.rect(20, y - 5.5, 170, 10, 'F');
        }
        doc.setDrawColor(223, 190, 130);
        doc.setLineWidth(0.2);
        doc.line(20, y + 4.5, 190, y + 4.5);

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(10);
        doc.setTextColor(91, 45, 50);
        doc.text(label, 24, y);

        doc.setFont('helvetica', idx === 5 ? 'bold' : 'normal');
        doc.setTextColor(29, 7, 9);
        const wrapped = doc.splitTextToSize(value, 102);
        doc.text(wrapped[0] || '', 84, y);
        y += 11.5;
      });

      doc.setFont('helvetica', 'italic');
      doc.setFontSize(8.5);
      doc.setTextColor(91, 45, 50);
      doc.text('Self-recorded E-Kanike acknowledgement · Subject to verification against Daivasthana statement.', 105, 168, { align: 'center' });
      doc.text('Daivasthana Administration Contact: kavyasamani1@gmail.com', 105, 174, { align: 'center' });

      doc.save(`E-Kanike-Receipt-${rec.refId}.pdf`);
      return;
    }

    const printWin = window.open('', '_blank', 'width=720,height=640');
    if (printWin) {
      printWin.document.open();
      printWin.document.write(buildPrintableReceiptHtml(rec));
      printWin.document.close();
      printWin.focus();
      setTimeout(() => { printWin.print(); }, 250);
    }
  }

  function triggerKanikeEmailWebhook(approvedRec) {
    if (KANIKE_CONFIG.emailWebhookUrl && isValidEmail(approvedRec.contact) && typeof fetch === 'function') {
      try {
        fetch(KANIKE_CONFIG.emailWebhookUrl, {
          method: 'POST',
          mode: 'no-cors',
          body: new URLSearchParams({
            action: 'send_kanike_receipt',
            refId: approvedRec.refId,
            name: approvedRec.name,
            email: approvedRec.contact,
            purpose: approvedRec.purpose,
            amount: approvedRec.amount,
            mode: approvedRec.mode,
            utr: approvedRec.utr,
            dateStr: approvedRec.dateStr
          })
        }).catch(() => {});
      } catch (err) { /* ignore webhook errors */ }
    }
  }

  (function initEKanike() {
    const receiptForm = document.getElementById('kanike-receipt-form');
    const receiptBox = document.getElementById('kanike-receipt-box');
    const trackForm = document.getElementById('kanike-track-form');
    const trackInput = document.getElementById('kanike-track-input');
    const trackStatus = document.getElementById('kanike-track-status');
    const historyListEl = document.getElementById('kanike-history-list');
    if (!receiptForm || !receiptBox) return;

    const STORAGE_KEY = 'adi_malara_kanike_receipts';
    const amtInput = document.getElementById('kanike-amount-input');
    const amtPills = document.querySelectorAll('[data-kanike-amt]');
    const qrBox = document.getElementById('kanike-qr-box');
    const upiTextEl = document.getElementById('kanike-upi-text');
    const copyUpiBtn = document.getElementById('copy-upi-btn');
    const copyBankBtn = document.getElementById('copy-bank-btn');

    function buildUpiUri(amountVal) {
      const cleanAmt = parseFloat(amountVal);
      let uri = `upi://pay?pa=${encodeURIComponent(KANIKE_CONFIG.upiId)}&pn=${encodeURIComponent(KANIKE_CONFIG.payeeName)}&cu=INR&tn=${encodeURIComponent('Kanike Offering')}`;
      if (!isNaN(cleanAmt) && cleanAmt > 0) {
        uri += `&am=${encodeURIComponent(String(cleanAmt))}`;
      }
      return uri;
    }

    function renderUpiQr(amountVal) {
      if (!KANIKE_CONFIG.upiId || !qrBox) return;
      const upiUri = buildUpiUri(amountVal);

      if (KANIKE_CONFIG.qrImagePath) {
        qrBox.classList.add('has-qr');
        qrBox.innerHTML = '';
        const img = document.createElement('img');
        img.src = KANIKE_CONFIG.qrImagePath;
        img.alt = 'Official Aadi Malara Boodu UPI QR Code';
        qrBox.appendChild(img);
        return;
      }

      qrBox.classList.add('has-qr');
      qrBox.innerHTML = '';
      if (typeof QRCode !== 'undefined') {
        new QRCode(qrBox, {
          text: upiUri,
          width: 170,
          height: 170,
          colorDark: '#220508',
          colorLight: '#ffffff',
          correctLevel: QRCode.CorrectLevel.M
        });
      } else {
        const img = document.createElement('img');
        img.src = `https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(upiUri)}`;
        img.alt = `UPI QR for ${KANIKE_CONFIG.upiId}`;
        qrBox.appendChild(img);
      }
    }

    // Apply configured official payment details if populated
    if (KANIKE_CONFIG.upiId && upiTextEl) {
      upiTextEl.removeAttribute('data-en');
      upiTextEl.removeAttribute('data-kn');
      upiTextEl.removeAttribute('data-hi');
      upiTextEl.textContent = KANIKE_CONFIG.upiId;
      renderUpiQr(amtInput ? amtInput.value : '501');
    }
    if (KANIKE_CONFIG.bankBranch) {
      const el = document.getElementById('kanike-bank-name');
      if (el) el.textContent = KANIKE_CONFIG.bankBranch;
    }
    if (KANIKE_CONFIG.accountNo) {
      const el = document.getElementById('kanike-acc-no');
      if (el) el.textContent = KANIKE_CONFIG.accountNo;
    }
    if (KANIKE_CONFIG.ifsc) {
      const el = document.getElementById('kanike-ifsc');
      if (el) el.textContent = KANIKE_CONFIG.ifsc;
    }

    // Amount pills sync
    amtPills.forEach(pill => {
      pill.addEventListener('click', () => {
        amtPills.forEach(p => p.classList.remove('active'));
        pill.classList.add('active');
        const nextAmt = pill.getAttribute('data-kanike-amt');
        if (amtInput) amtInput.value = nextAmt;
        setFieldError(amtInput, amountErrorEl, '');
        renderUpiQr(nextAmt);
      });
    });

    if (amtInput) {
      amtInput.addEventListener('input', () => {
        const currentVal = amtInput.value.trim();
        amtPills.forEach(p => {
          p.classList.toggle('active', p.getAttribute('data-kanike-amt') === currentVal);
        });
        setFieldError(amtInput, amountErrorEl, '');
        renderUpiQr(currentVal);
      });
    }

    function flashCopyButton(btn) {
      if (!btn) return;
      const orig = btn.innerHTML;
      const lang = getSavedLang();
      btn.textContent = lang === 'kn' ? 'ನಕಲಿಸಲಾಗಿದೆ ✓' : lang === 'hi' ? 'कॉपी हो गया ✓' : 'Copied ✓';
      setTimeout(() => { btn.innerHTML = orig; }, 1800);
    }

    function copyTextSafe(text, btn) {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(() => flashCopyButton(btn)).catch(() => {});
      }
    }

    if (copyUpiBtn) {
      copyUpiBtn.addEventListener('click', () => {
        const val = KANIKE_CONFIG.upiId || (upiTextEl ? upiTextEl.textContent : '');
        copyTextSafe(val, copyUpiBtn);
      });
    }

    if (copyBankBtn) {
      copyBankBtn.addEventListener('click', () => {
        const accName = document.getElementById('kanike-acc-name')?.textContent || KANIKE_CONFIG.accountName;
        const bank = document.getElementById('kanike-bank-name')?.textContent || '';
        const accNo = document.getElementById('kanike-acc-no')?.textContent || '';
        const ifsc = document.getElementById('kanike-ifsc')?.textContent || '';
        const summary = `Account Name: ${accName}\nBank & Branch: ${bank}\nAccount No.: ${accNo}\nIFSC: ${ifsc}`;
        copyTextSafe(summary, copyBankBtn);
      });
    }

    function loadReceipts() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed : [];
      } catch (e) {
        return [];
      }
    }

    function saveReceipts(list) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(list.slice(0, 20)));
      } catch (e) { /* ignore storage restrictions */ }
    }

    function encodeClaimToken(rec) {
      const payload = {
        refId: rec.refId,
        dateStr: rec.dateStr,
        name: rec.name,
        contact: rec.contact,
        purpose: rec.purpose,
        amount: rec.amount,
        mode: rec.mode,
        utr: rec.utr
      };
      const json = JSON.stringify(payload);
      return btoa(unescape(encodeURIComponent(json)));
    }

    function decodeClaimToken(token) {
      try {
        const json = decodeURIComponent(escape(atob(token)));
        const obj = JSON.parse(json);
        if (!obj || !obj.refId || !obj.utr || !obj.amount) return null;
        return obj;
      } catch (e) {
        return null;
      }
    }

    function buildApprovalUrl(rec) {
      const base = (window.location && window.location.origin && window.location.origin !== 'null')
        ? `${window.location.origin}${window.location.pathname}`
        : window.location.href.split('?')[0].split('#')[0];
      return `${base}?approve=${encodeURIComponent(encodeClaimToken(rec))}#kanike-receipt-section`;
    }

    function buildAdminWhatsAppUrl(rec) {
      const approvalUrl = buildApprovalUrl(rec);
      const text =
        `*Aadi Malara Boodu – E-Kanike Verification Request*\n` +
        `Ref ID: ${rec.refId}\n` +
        `Devotee: ${rec.name}\n` +
        `Contact: ${rec.contact}\n` +
        `Purpose: ${rec.purpose}\n` +
        `Amount: Rs. ${rec.amount}\n` +
        `Mode: ${rec.mode}\n` +
        `UTR / Ref: ${rec.utr}\n` +
        `Date: ${rec.dateStr}\n\n` +
        `*One-Tap Admin Approval (Verify in Bank/UPI first, then tap):*\n${approvalUrl}`;
      const adminPhone = (KANIKE_CONFIG.adminWhatsApp || '').replace(/[^\d]/g, '');
      return adminPhone
        ? `https://wa.me/${adminPhone}?text=${encodeURIComponent(text)}`
        : `https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`;
    }

    function renderReceiptBox(rec) {
      const lang = getSavedLang();
      const isApproved = rec.status === 'approved';
      receiptBox.innerHTML = '';

      if (!isApproved) {
        const card = document.createElement('div');
        card.className = 'kanike-submitted-card';

        const check = document.createElement('div');
        check.className = 'kanike-submitted-check';
        check.setAttribute('aria-hidden', 'true');
        check.textContent = '✓';

        const title = document.createElement('h4');
        title.className = 'kanike-submitted-title';
        title.textContent = lang === 'kn'
          ? 'ವಿನಂತಿಯನ್ನು ಯಶಸ್ವಿಯಾಗಿ ಸಲ್ಲಿಸಲಾಗಿದೆ!'
          : lang === 'hi'
          ? 'अनुरोध सफलतापूर्वक सबमिट हो गया!'
          : 'REQUEST SUBMITTED SUCCESSFULLY!';

        const thanks = document.createElement('p');
        thanks.className = 'kanike-submitted-thanks';
        thanks.appendChild(document.createTextNode(
          lang === 'kn' ? 'ಧನ್ಯವಾದಗಳು, ' : lang === 'hi' ? 'धन्यवाद, ' : 'Thank you, '
        ));
        const nameStrong = document.createElement('strong');
        nameStrong.textContent = rec.name;
        thanks.appendChild(nameStrong);
        thanks.appendChild(document.createTextNode(
          lang === 'kn'
            ? `, ನಿಮ್ಮ ₹${rec.amount} ಕಾಣಿಕೆ ವಿನಂತಿಗಾಗಿ.`
            : lang === 'hi'
            ? `, आपके ₹${rec.amount} के पवित्र अर्पण अनुरोध के लिए।`
            : `, for your sacred Kanike offering of ₹${rec.amount}.`
        ));

        const callout = document.createElement('div');
        callout.className = 'kanike-pending-callout';
        const noteLead = document.createElement('strong');
        noteLead.textContent = lang === 'kn'
          ? 'ಸೂಚನೆ: ನಿಮ್ಮ ಇ-ಕಾಣಿಕೆ ರಶೀದಿ ಪ್ರಸ್ತುತ ಆಡಳಿತ ಅನುಮೋದನೆಗೆ ಬಾಕಿ ಇದೆ.'
          : lang === 'hi'
          ? 'नोट: आपकी ई-कानिके रसीद वर्तमान में एडमिन स्वीकृति हेतु लंबित है।'
          : 'Note: Your Kanike receipt is currently pending admin approval.';
        const noteBr = document.createElement('br');
        const noteBody = document.createTextNode(
          lang === 'kn'
            ? `ಪರಿಶೀಲನೆಯ ನಂತರ, "Track My Kanike" ಮೂಲಕ ನಿಮ್ಮ ರೆಫರೆನ್ಸ್ ಐಡಿ (${rec.refId}), UTR ಅಥವಾ ಫೋನ್/ಇಮೇಲ್ (${rec.contact}) ಬಳಸಿ ಅಧಿಕೃತ ರಶೀದಿಯನ್ನು ಪಡೆಯಬಹುದು.`
            : lang === 'hi'
            ? `सत्यापन के बाद, आप "Track My Kanike" में जाकर संदर्भ आईडी (${rec.refId}), UTR या फ़ोन/ईमेल (${rec.contact}) से अपनी आधिकारिक रसीद डाउनलोड कर सकते हैं।`
            : `Once verified by Admin, your official receipt can be downloaded using "Track My Kanike" with your Reference ID (${rec.refId}), UTR, or Phone/Email (${rec.contact}).`
        );
        callout.appendChild(noteLead);
        callout.appendChild(noteBr);
        callout.appendChild(noteBody);

        const refLine = document.createElement('div');
        refLine.className = 'kanike-submitted-ref';
        refLine.textContent = `Reference ID: #${rec.refId}`;

        const actions = document.createElement('div');
        actions.className = 'kanike-receipt-actions';
        actions.style.justifyContent = 'center';

        const homeBtn = document.createElement('a');
        homeBtn.href = '../index.html';
        homeBtn.className = 'btn btn-primary';
        homeBtn.style.padding = '9px 20px';
        homeBtn.style.fontSize = '0.82rem';
        homeBtn.innerHTML = `<i class="fas fa-home"></i> <span>${lang === 'kn' ? 'ಮುಖಪುಟಕ್ಕೆ ಹಿಂತಿರುಗಿ' : lang === 'hi' ? 'मुख्य पृष्ठ पर वापस जाएँ' : 'Back to Home'}</span>`;

        const waBtn = document.createElement('a');
        waBtn.className = 'btn btn-gold';
        waBtn.style.padding = '9px 18px';
        waBtn.style.fontSize = '0.82rem';
        waBtn.target = '_blank';
        waBtn.rel = 'noopener noreferrer';
        waBtn.href = buildAdminWhatsAppUrl(rec);
        waBtn.innerHTML = `<i class="fab fa-whatsapp"></i> <span>${lang === 'kn' ? 'ವಾಟ್ಸಾಪ್‌ನಲ್ಲಿ ಆಡಳಿತಕ್ಕೆ ಕಳುಹಿಸಿ' : lang === 'hi' ? 'व्हाट्सएप पर एडमिन को भेजें' : 'Send to Admin on WhatsApp'}</span>`;

        actions.appendChild(homeBtn);
        actions.appendChild(waBtn);

        card.appendChild(check);
        card.appendChild(title);
        card.appendChild(thanks);
        card.appendChild(callout);
        card.appendChild(refLine);
        card.appendChild(actions);

        receiptBox.appendChild(card);
        receiptBox.classList.add('visible');
        return;
      }

      const head = document.createElement('div');
      head.className = 'kanike-receipt-head';
      const titleWrap = document.createElement('div');
      const strong = document.createElement('strong');
      strong.style.color = 'var(--maroon-deep)';
      strong.textContent = lang === 'kn' ? 'ಅಧಿಕೃತ ಇ-ಕಾಣಿಕೆ ರಶೀದಿ' : lang === 'hi' ? 'आधिकारिक ई-कानिके रसीद' : 'Official E-Kanike Receipt';
      const sub = document.createElement('div');
      sub.style.fontSize = '0.78rem';
      sub.style.color = 'var(--text-light)';
      sub.textContent = `${rec.refId} · ${rec.dateStr}`;
      titleWrap.appendChild(strong);
      titleWrap.appendChild(sub);

      const badge = document.createElement('span');
      badge.className = 't-status open';
      badge.textContent = lang === 'kn' ? 'ಅನುಮೋದಿತ ✓' : lang === 'hi' ? 'स्वीकृत ✓' : 'Approved ✓';
      head.appendChild(titleWrap);
      head.appendChild(badge);

      const grid = document.createElement('div');
      grid.className = 'kanike-receipt-grid';
      const fields = [
        [lang === 'kn' ? 'ಭಕ್ತರ ಹೆಸರು' : lang === 'hi' ? 'भक्त का नाम' : 'Devotee Name', rec.name],
        [lang === 'kn' ? 'ಮೊತ್ತ' : lang === 'hi' ? 'राशि' : 'Amount', `₹${rec.amount}`],
        [lang === 'kn' ? 'ಉದ್ದೇಶ' : lang === 'hi' ? 'उद्देश्य' : 'Purpose', rec.purpose],
        [lang === 'kn' ? 'ಪಾವತಿ ವಿಧಾನ' : lang === 'hi' ? 'भुगतान माध्यम' : 'Payment Mode', rec.mode],
        ['UTR / Ref', rec.utr],
        [lang === 'kn' ? 'ಸಂಪರ್ಕ' : lang === 'hi' ? 'संपर्क' : 'Contact', rec.contact]
      ];
      fields.forEach(([lbl, val]) => {
        const cell = document.createElement('div');
        const st = document.createElement('strong');
        st.textContent = lbl;
        const sp = document.createElement('span');
        sp.textContent = val;
        cell.appendChild(st);
        cell.appendChild(sp);
        grid.appendChild(cell);
      });

      const notice = document.createElement('p');
      notice.style.fontSize = '0.82rem';
      notice.style.margin = '0 0 0.85rem';
      notice.style.color = '#1f642b';
      notice.style.fontWeight = '600';
      notice.textContent = lang === 'kn'
        ? 'ಆಡಳಿತ ಮಂಡಳಿಯು ಈ ಕಾಣಿಕೆಯನ್ನು ಅನುಮೋದಿಸಿದೆ. ಅಧಿಕೃತ PDF ರಶೀದಿಯನ್ನು ಡೌನ್‌ಲೋಡ್ ಮಾಡಬಹುದು.'
        : lang === 'hi'
        ? 'प्रशासन द्वारा इस कानिके की पुष्टि हो चुकी है। आधिकारिक PDF रसीद डाउनलोड के लिए तैयार है।'
        : 'Verified and approved by Admin. Your official PDF receipt is ready.';

      const actions = document.createElement('div');
      actions.className = 'kanike-receipt-actions';

      const dlBtn = document.createElement('button');
      dlBtn.type = 'button';
      dlBtn.className = 'btn btn-primary';
      dlBtn.style.padding = '8px 16px';
      dlBtn.style.fontSize = '0.82rem';
      dlBtn.innerHTML = `<i class="fas fa-file-pdf"></i> <span>${lang === 'kn' ? 'ಅಧಿಕೃತ PDF ರಶೀದಿ' : lang === 'hi' ? 'आधिकारिक PDF रसीद' : 'Download Official PDF'}</span>`;
      dlBtn.addEventListener('click', () => downloadReceiptPdf(rec));
      actions.appendChild(dlBtn);

      if (isValidEmail(rec.contact)) {
        const mailSub = `Aadi Malara Boodu – Official E-Kanike Receipt (${rec.refId})`;
        const mailBody =
          `Namaskara ${rec.name},\n\n` +
          `Your E-Kanike offering to Sri Aadi Malara Boodu – Aadi Malaraya Daivasthana has been verified and approved by Administration.\n\n` +
          `Reference ID: ${rec.refId}\n` +
          `Date: ${rec.dateStr}\n` +
          `Purpose: ${rec.purpose}\n` +
          `Amount: Rs. ${rec.amount}\n` +
          `Payment Mode: ${rec.mode}\n` +
          `UTR / Ref: ${rec.utr}\n` +
          `Status: APPROVED BY DAIVASTHANA ADMINISTRATION\n\n` +
          `May Sri Aadi Malaraya Daiva bless you and your family.`;
        const emailBtn = document.createElement('a');
        emailBtn.className = 'btn btn-gold';
        emailBtn.style.padding = '8px 16px';
        emailBtn.style.fontSize = '0.82rem';
        emailBtn.target = '_blank';
        emailBtn.rel = 'noopener noreferrer';
        emailBtn.href = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(rec.contact)}&su=${encodeURIComponent(mailSub)}&body=${encodeURIComponent(mailBody)}`;
        emailBtn.innerHTML = `<i class="fas fa-envelope"></i> <span>${lang === 'kn' ? 'ಭಕ್ತರಿಗೆ ಇಮೇಲ್ ಕಳುಹಿಸಿ' : lang === 'hi' ? 'भक्त को ईमेल भेजें' : 'Email Receipt to Devotee'}</span>`;
        actions.appendChild(emailBtn);
      } else if (isValidPhone(rec.contact)) {
        const digits = rec.contact.replace(/[^\d]/g, '');
        const devoteePhone = digits.length === 10 ? `91${digits}` : digits;
        const confirmMsg = `Namaskara ${rec.name},\n\nYour E-Kanike offering of Rs. ${rec.amount} (Ref: ${rec.refId}, UTR: ${rec.utr}) for ${rec.purpose} at Sri Aadi Malara Boodu has been verified & approved. Thank you!`;
        const devoteeWa = document.createElement('a');
        devoteeWa.className = 'btn btn-gold';
        devoteeWa.style.padding = '8px 16px';
        devoteeWa.style.fontSize = '0.82rem';
        devoteeWa.target = '_blank';
        devoteeWa.rel = 'noopener noreferrer';
        devoteeWa.href = `https://wa.me/${devoteePhone}?text=${encodeURIComponent(confirmMsg)}`;
        devoteeWa.innerHTML = `<i class="fab fa-whatsapp"></i> <span>${lang === 'kn' ? 'ಭಕ್ತರಿಗೆ ದೃಢೀಕರಿಸಿ' : lang === 'hi' ? 'भक्त को पुष्टि भेजें' : 'Confirm to Devotee'}</span>`;
        actions.appendChild(devoteeWa);
      }

      receiptBox.appendChild(head);
      receiptBox.appendChild(grid);
      receiptBox.appendChild(notice);
      receiptBox.appendChild(actions);
      receiptBox.classList.add('visible');
    }

    function renderHistory() {
      if (!historyListEl) return;
      const list = loadReceipts();
      const lang = getSavedLang();
      historyListEl.innerHTML = '';

      if (list.length === 0) {
        const empty = document.createElement('p');
        empty.style.fontSize = '0.84rem';
        empty.style.color = 'var(--text-light)';
        empty.style.margin = '0';
        empty.textContent = lang === 'kn'
          ? 'ಈ ಸಾಧನದಲ್ಲಿ ಇನ್ನೂ ಯಾವುದೇ ಕಾಣಿಕೆ ರಶೀದಿ ದಾಖಲಾಗಿಲ್ಲ.'
          : lang === 'hi'
          ? 'इस डिवाइस पर अभी तक कोई ई-कानिके रसीद सहेजी नहीं गई है।'
          : 'No E-Kanike receipts recorded on this device yet.';
        historyListEl.appendChild(empty);
        return;
      }

      list.slice(0, 5).forEach(rec => {
        const row = document.createElement('div');
        row.className = 'kanike-history-item';

        const left = document.createElement('div');
        const title = document.createElement('strong');
        title.style.display = 'block';
        title.style.color = 'var(--maroon-deep)';
        title.textContent = `${rec.refId} · ₹${rec.amount}`;
        const meta = document.createElement('span');
        meta.style.color = 'var(--text-light)';
        const statusTag = rec.status === 'approved'
          ? (lang === 'kn' ? 'ಅನುಮೋದಿತ ✓' : lang === 'hi' ? 'स्वीकृत ✓' : 'Approved ✓')
          : (lang === 'kn' ? 'ಬಾಕಿ' : lang === 'hi' ? 'लंबित' : 'Pending');
        meta.textContent = `${rec.purpose} · UTR: ${rec.utr} · ${statusTag}`;
        left.appendChild(title);
        left.appendChild(meta);

        const viewBtn = document.createElement('button');
        viewBtn.type = 'button';
        viewBtn.className = 'kanike-copy-btn';
        viewBtn.textContent = lang === 'kn' ? 'ನೋಡಿ' : lang === 'hi' ? 'देखें' : 'View';
        viewBtn.addEventListener('click', () => {
          renderReceiptBox(rec);
          receiptBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        });

        row.appendChild(left);
        row.appendChild(viewBtn);
        historyListEl.appendChild(row);
      });
    }

    const nameInput = document.getElementById('kanike-name-input');
    const nameErrorEl = document.getElementById('kanike-name-error');
    const contactInput = document.getElementById('kanike-contact-input');
    const contactErrorEl = document.getElementById('kanike-contact-error');
    const amountErrorEl = document.getElementById('kanike-amount-error');
    const modeSelect = document.getElementById('kanike-mode-select');
    const utrInput = document.getElementById('kanike-utr-input');
    const utrErrorEl = document.getElementById('kanike-utr-error');

    function setUtrError(msg) {
      setFieldError(utrInput, utrErrorEl, msg);
    }

    function validateKanikeAmount(rawAmt, lang) {
      const valStr = (rawAmt || '').toString().trim();
      const num = Number(valStr);
      if (!valStr || !/^\d+(?:\.\d{1,2})?$/.test(valStr) || isNaN(num) || num < 1 || num > 10000000) {
        return lang === 'kn'
          ? 'ಅಮಾನ್ಯ ಮೊತ್ತ. ದಯವಿಟ್ಟು ಕನಿಷ್ಠ ₹1 ಅಥವಾ ಪಾವತಿಸಿದ ನಿಖರ ಮೊತ್ತವನ್ನು ನಮೂದಿಸಿ.'
          : lang === 'hi'
          ? 'अमान्य राशि। कृपया कम से कम ₹1 या भुगतान की गई सही राशि दर्ज करें।'
          : 'Invalid amount. Please enter the exact amount paid (minimum ₹1).';
      }
      return '';
    }

    function validateTransactionRef(utrRaw, mode, existingList, lang) {
      const utr = (utrRaw || '').trim().replace(/\s+/g, '');
      const isBank = (mode || '').toLowerCase().includes('bank');

      const dummySequences = [
        '012345678901', '123456789012', '234567890123',
        '987654321098', '123456789000', '111122223333'
      ];

      if (!utr || !/^[A-Za-z0-9]+$/.test(utr)) {
        return lang === 'kn'
          ? 'ಅಮಾನ್ಯ ವಹಿವಾಟು ಸಂಖ್ಯೆ. ಸ್ಪೇಸ್ ಅಥವಾ ವಿಶೇಷ ಚಿಹ್ನೆಗಳಿಲ್ಲದೆ ಮಾನ್ಯ UTR ನಮೂದಿಸಿ.'
          : lang === 'hi'
          ? 'अमान्य ट्रांजैक्शन आईडी। बिना स्पेस के सही UTR नंबर दर्ज करें।'
          : 'Invalid Transaction ID. Enter only letters/digits without spaces or symbols.';
      }

      if (!isBank) {
        if (/^cicag/i.test(utr)) {
          return lang === 'kn'
            ? 'ಅಮಾನ್ಯ: "CICAg..." ಎಂಬುದು ಗೂಗಲ್ ಪೇ ಐಡಿ ಆಗಿದೆ. ದಯವಿಟ್ಟು ಅದರ ಕೆಳಗಿರುವ 12 ಅಂಕಿಯ ಸಂಖ್ಯೆಯ UPI Transaction ID ನಮೂದಿಸಿ.'
            : lang === 'hi'
            ? 'अमान्य: "CICAg..." Google Pay ID है। कृपया उसके नीचे दी गई 12 अंकों की UPI Transaction ID दर्ज करें।'
            : 'Invalid: "CICAg..." is a Google Transaction ID. Please enter the 12-digit numeric UPI Transaction ID / UTR.';
        }
        if (!/^\d{12}$/.test(utr)) {
          return lang === 'kn'
            ? 'ಅಮಾನ್ಯ ಯುಪಿಐ UTR ಸಂಖ್ಯೆ. ದಯವಿಟ್ಟು 12 ಅಂಕಿಯ ನಿಖರ UPI UTR ಸಂಖ್ಯೆಯನ್ನು ನಮೂದಿಸಿ.'
            : lang === 'hi'
            ? 'अमान्य यूपीआई UTR। कृपया 12 अंकों की सही UPI UTR / ट्रांजैक्शन आईडी दर्ज करें।'
            : 'Invalid UPI Transaction ID. Please enter a valid 12-digit UPI UTR / Ref number.';
        }
      } else {
        const digitCount = (utr.match(/\d/g) || []).length;
        if (!/^[A-Za-z0-9]{12,22}$/.test(utr) || digitCount < 6) {
          return lang === 'kn'
            ? 'ಅಮಾನ್ಯ ಬ್ಯಾಂಕ್ UTR ಸಂಖ್ಯೆ. 12–22 ಅಕ್ಷರ/ಅಂಕಿಗಳ ಮಾನ್ಯ NEFT/IMPS UTR ನಮೂದಿಸಿ.'
            : lang === 'hi'
            ? 'अमान्य बैंक UTR। कृपया 12–22 अक्षरों/अंकों का सही NEFT/IMPS UTR दर्ज करें।'
            : 'Invalid Bank UTR. Please enter a valid 12–22 character NEFT/IMPS UTR number.';
        }
      }

      if (/^(.)\1+$/.test(utr) || dummySequences.includes(utr)) {
        return lang === 'kn'
          ? 'ಅಮಾನ್ಯ ವಹಿವಾಟು ಸಂಖ್ಯೆ. ದಯವಿಟ್ಟು ನಿಜವಾದ ಪಾವತಿ UTR ಸಂಖ್ಯೆಯನ್ನು ನಮೂದಿಸಿ.'
          : lang === 'hi'
          ? 'अमान्य ट्रांजैक्शन आईडी। कृपया वास्तविक भुगतान UTR नंबर दर्ज करें।'
          : 'Invalid Transaction ID. Please enter your actual payment UTR number.';
      }

      const duplicate = existingList.some(r => r.utr && r.utr.toLowerCase() === utr.toLowerCase());
      if (duplicate) {
        return lang === 'kn'
          ? 'ಈ UTR / ವಹಿವಾಟು ಸಂಖ್ಯೆಯನ್ನು ಈಗಾಗಲೇ ಬಳಸಲಾಗಿದೆ.'
          : lang === 'hi'
          ? 'यह UTR / ट्रांजैक्शन आईडी पहले ही उपयोग की जा चुकी है।'
          : 'Invalid: This UTR / Transaction ID has already been recorded.';
      }

      return '';
    }

    if (nameInput) {
      nameInput.addEventListener('input', () => setFieldError(nameInput, nameErrorEl, ''));
      nameInput.addEventListener('blur', () => {
        setFieldError(nameInput, nameErrorEl, getNameError(nameInput.value, getSavedLang()));
      });
    }
    if (contactInput) {
      contactInput.addEventListener('input', () => setFieldError(contactInput, contactErrorEl, ''));
      contactInput.addEventListener('blur', () => {
        setFieldError(contactInput, contactErrorEl, getPhoneOrEmailError(contactInput.value, getSavedLang()));
      });
    }
    if (amtInput) {
      amtInput.addEventListener('blur', () => {
        setFieldError(amtInput, amountErrorEl, validateKanikeAmount(amtInput.value, getSavedLang()));
      });
    }
    if (utrInput) {
      utrInput.addEventListener('input', () => setUtrError(''));
      utrInput.addEventListener('blur', () => {
        const modeVal = modeSelect ? modeSelect.value : 'UPI Scan & Pay';
        setUtrError(validateTransactionRef(utrInput.value, modeVal, loadReceipts(), getSavedLang()));
      });
    }

    receiptForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(receiptForm);
      const lang = getSavedLang();
      const nameVal = (fd.get('devotee_name') || '').toString().trim();
      const contactVal = (fd.get('devotee_contact') || '').toString().trim();
      const amountVal = (fd.get('amount') || '').toString().trim();
      const modeVal = (fd.get('mode') || '').toString().trim();
      const utrVal = (fd.get('utr') || '').toString().trim().replace(/\s+/g, '');
      const existing = loadReceipts();

      const nameErr = getNameError(nameVal, lang);
      const contactErr = getPhoneOrEmailError(contactVal, lang);
      const amountErr = validateKanikeAmount(amountVal, lang);
      const utrErr = validateTransactionRef(utrVal, modeVal, existing, lang);

      setFieldError(nameInput, nameErrorEl, nameErr);
      setFieldError(contactInput, contactErrorEl, contactErr);
      setFieldError(amtInput, amountErrorEl, amountErr);
      setUtrError(utrErr);

      if (nameErr) { if (nameInput) nameInput.focus(); return; }
      if (contactErr) { if (contactInput) contactInput.focus(); return; }
      if (amountErr) { if (amtInput) amtInput.focus(); return; }
      if (utrErr) { if (utrInput) utrInput.focus(); return; }

      const year = new Date().getFullYear();
      const rand = Math.random().toString(36).substring(2, 6).toUpperCase();
      const rec = {
        refId: `AMB-${year}-${rand}`,
        dateStr: new Date().toLocaleString(),
        name: nameVal,
        contact: contactVal,
        purpose: (fd.get('purpose') || '').toString().trim(),
        amount: String(Number(amountVal)),
        mode: modeVal,
        utr: utrVal,
        status: 'pending'
      };

      existing.unshift(rec);
      saveReceipts(existing);
      renderReceiptBox(rec);
      renderHistory();
      window.open(buildAdminWhatsAppUrl(rec), '_blank', 'noopener,noreferrer');
      receiptForm.reset();
      amtPills.forEach(p => p.classList.remove('active'));
      if (amtInput) amtInput.value = '';
    });

    // Handle 1-Tap Admin WhatsApp Approval URL (?approve=...)
    (function handleAdminApprovalParam() {
      if (!window.location || !window.location.search) return;
      const params = new URLSearchParams(window.location.search);
      const token = params.get('approve');
      if (!token) return;
      const decoded = decodeClaimToken(token);
      if (!decoded) return;

      const list = loadReceipts();
      const idx = list.findIndex(r => r.refId === decoded.refId || (r.utr && r.utr === decoded.utr));
      const approvedRec = {
        ...decoded,
        status: 'approved',
        approvedAt: new Date().toLocaleString()
      };
      if (idx >= 0) {
        list[idx] = approvedRec;
      } else {
        list.unshift(approvedRec);
      }
      saveReceipts(list);
      renderReceiptBox(approvedRec);
      downloadReceiptPdf(approvedRec);
      triggerKanikeEmailWebhook(approvedRec);

      if (typeof receiptBox.scrollIntoView === 'function') {
        receiptBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    })();

    if (trackForm && trackInput) {
      trackForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const q = trackInput.value.trim().toLowerCase().replace(/^#/, '');
        const qDigits = q.replace(/[^\d]/g, '');
        if (!q) return;
        const lang = getSavedLang();
        const list = loadReceipts();
        const match = list.find(r => {
          const refMatch = r.refId && r.refId.toLowerCase() === q;
          const utrMatch = r.utr && r.utr.toLowerCase() === q;
          const contactLower = (r.contact || '').toLowerCase();
          const contactExact = contactLower === q;
          const contactDigits = contactLower.replace(/[^\d]/g, '');
          const phoneMatch = qDigits.length >= 10 && contactDigits.endsWith(qDigits.slice(-10));
          return refMatch || utrMatch || contactExact || phoneMatch;
        });
        if (match) {
          if (trackStatus) {
            trackStatus.textContent = lang === 'kn'
              ? `ರಶೀದಿ ಕಂಡುಬಂದಿದೆ: ${match.refId}`
              : lang === 'hi'
              ? `रसीद मिल गई: ${match.refId}`
              : `Receipt found: ${match.refId} — displayed below.`;
            trackStatus.classList.add('visible');
          }
          renderReceiptBox(match);
          receiptBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        } else if (trackStatus) {
          trackStatus.textContent = lang === 'kn'
            ? `"${trackInput.value.trim()}" ಗೆ ಯಾವುದೇ ರಶೀದಿ ಕಂಡುಬಂದಿಲ್ಲ.`
            : lang === 'hi'
            ? `"${trackInput.value.trim()}" के लिए कोई रसीद नहीं मिली।`
            : `No saved receipt found on this device for "${trackInput.value.trim()}".`;
          trackStatus.classList.add('visible');
        }
      });
    }

    renderHistory();
  })();

  /* =========================================
     DEVOTEE EXPERIENCES (FILTER, STAR PICKER & SHARE FORM)
     ========================================= */
  (function initExperiences() {
    const grid = document.getElementById('experiences-grid');
    const form = document.getElementById('experience-form');
    const filterBtns = document.querySelectorAll('[data-exp-filter]');
    if (!grid) return;

    const EXP_STORAGE_KEY = 'adi_malara_experiences';
    const emptyNoticeEl = document.getElementById('experiences-empty');
    const ratingInput = document.getElementById('exp-rating-input');
    const starBtns = document.querySelectorAll('.star-pick-btn');
    const statusEl = document.getElementById('experience-status');
    let currentFilter = 'all';

    function updateEmptyState(count) {
      if (emptyNoticeEl) {
        emptyNoticeEl.style.display = count > 0 ? 'none' : 'block';
      }
      grid.style.marginBottom = count > 0 ? '3rem' : '0';
    }

    const CAT_LABELS = {
      darshan: { en: 'Tuesday Darshan', kn: 'ಮಂಗಳವಾರ ದರ್ಶನ', hi: 'मंगलवार दर्शन' },
      kola: { en: 'Kola & Nema', kn: 'ಕೋಲ ಮತ್ತು ನೇಮ', hi: 'कोला एवं नेमा' },
      jeernoddhara: { en: 'Jeernoddhara Seva', kn: 'ಜೀರ್ಣೋದ್ಧಾರ ಸೇವೆ', hi: 'जीर्णोद्धार सेवा' }
    };

    function applyFilter(cat) {
      currentFilter = cat || 'all';
      grid.querySelectorAll('.experience-card').forEach(card => {
        const match = currentFilter === 'all' || card.getAttribute('data-exp-cat') === currentFilter;
        card.style.display = match ? 'flex' : 'none';
      });
    }

    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        applyFilter(btn.getAttribute('data-exp-filter'));
      });
    });

    function setStars(val) {
      const n = Math.max(1, Math.min(5, parseInt(val, 10) || 5));
      if (ratingInput) ratingInput.value = String(n);
      starBtns.forEach(b => {
        const starVal = parseInt(b.getAttribute('data-star'), 10);
        b.classList.toggle('active', starVal <= n);
      });
    }

    starBtns.forEach(btn => {
      btn.addEventListener('click', () => setStars(btn.getAttribute('data-star')));
    });

    function loadSavedExperiences() {
      try {
        const raw = localStorage.getItem(EXP_STORAGE_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed : [];
      } catch (e) {
        return [];
      }
    }

    function saveExperiences(list) {
      try {
        localStorage.setItem(EXP_STORAGE_KEY, JSON.stringify(list.slice(0, 20)));
      } catch (e) { /* ignore storage restrictions */ }
    }

    function createExperienceCard(exp) {
      const lang = getSavedLang();
      const card = document.createElement('article');
      card.className = 'experience-card';
      card.setAttribute('data-exp-cat', exp.category || 'darshan');
      card.setAttribute('data-user-exp', 'true');

      const topWrap = document.createElement('div');
      const cardTop = document.createElement('div');
      cardTop.className = 'experience-card-top';

      const tag = document.createElement('span');
      tag.className = 'experience-tag';
      const labelObj = CAT_LABELS[exp.category] || {
        en: 'Devotee Experience',
        kn: 'ಭಕ್ತರ ಅನುಭವ',
        hi: 'भक्त अनुभव'
      };
      tag.textContent = labelObj[lang] || labelObj.en;

      cardTop.appendChild(tag);

      const quote = document.createElement('p');
      quote.className = 'experience-quote';
      quote.style.marginTop = '1rem';
      quote.textContent = `"${exp.message}"`;

      topWrap.appendChild(cardTop);
      topWrap.appendChild(quote);

      const author = document.createElement('div');
      author.className = 'experience-author';

      const avatar = document.createElement('div');
      avatar.className = 'experience-avatar';
      avatar.textContent = (exp.name || 'D').charAt(0).toUpperCase();

      const info = document.createElement('div');
      const strong = document.createElement('strong');
      strong.textContent = exp.name;
      const meta = document.createElement('span');
      meta.textContent = exp.dateStr || '';

      info.appendChild(strong);
      info.appendChild(meta);
      author.appendChild(avatar);
      author.appendChild(info);

      card.appendChild(topWrap);
      card.appendChild(author);
      return card;
    }

    const savedInitial = loadSavedExperiences();
    savedInitial.forEach(exp => {
      grid.prepend(createExperienceCard(exp));
    });
    updateEmptyState(savedInitial.length);

    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const fd = new FormData(form);
        const lang = getSavedLang();
        const exp = {
          name: (fd.get('exp_name') || '').toString().trim(),
          category: '',
          message: (fd.get('exp_message') || '').toString().trim(),
          dateStr: new Date().toLocaleDateString()
        };
        if (!exp.name || !exp.message) return;

        const saved = loadSavedExperiences();
        saved.unshift(exp);
        saveExperiences(saved);

        grid.prepend(createExperienceCard(exp));
        updateEmptyState(saved.length);
        applyFilter(currentFilter);

        if (statusEl) {
          const mailSubject = `Aadi Malara Boodu Experience - ${exp.name}`;
          const mailBody = `Name: ${exp.name}\n\nExperience:\n${exp.message}`;
          const mailHref = `mailto:kavyasamani1@gmail.com?subject=${encodeURIComponent(mailSubject)}&body=${encodeURIComponent(mailBody)}`;
          statusEl.innerHTML = '';
          const msgSpan = document.createElement('span');
          msgSpan.textContent = lang === 'kn'
            ? 'ಧನ್ಯವಾದಗಳು! ನಿಮ್ಮ ಅನುಭವವನ್ನು ಈ ಪುಟದಲ್ಲಿ ಸೇರಿಸಲಾಗಿದೆ. '
            : lang === 'hi'
            ? 'धन्यवाद! आपका अनुभव इस पृष्ठ पर जोड़ दिया गया है। '
            : 'Thank you! Your experience has been added above. ';
          const a = document.createElement('a');
          a.href = mailHref;
          a.style.color = 'var(--maroon-primary)';
          a.style.textDecoration = 'underline';
          a.style.fontWeight = '700';
          a.textContent = lang === 'kn'
            ? 'ಆಡಳಿತ ಮಂಡಳಿಗೆ ಇಮೇಲ್ ಕಳುಹಿಸಿ'
            : lang === 'hi'
            ? 'प्रशासन को ईमेल भेजें'
            : 'Email to Administration';
          statusEl.appendChild(msgSpan);
          statusEl.appendChild(a);
          statusEl.classList.add('visible');
        }

        form.reset();
        setStars(5);
      });
    }
  })();

  /* =========================================
     DIRECT PHOTO UPLOAD IN GALLERY
     ========================================= */
  (function initDirectGalleryUpload() {
    const PHOTO_STORAGE_KEY = 'adi_malara_gallery_photos';
    const masonryGrid = document.getElementById('photo-masonry-grid');
    const uploadForm = document.getElementById('gallery-upload-form');
    if (!masonryGrid || !uploadForm) return;

    const fileInput = document.getElementById('gallery-photo-files');
    const dropzone = document.getElementById('gallery-dropzone');
    const previewsEl = document.getElementById('gallery-upload-previews');
    const errorEl = document.getElementById('gallery-upload-error');
    const statusEl = document.getElementById('gallery-upload-status');
    const catSelect = document.getElementById('gallery-photo-cat');
    const authorInput = document.getElementById('gallery-photo-author');
    const captionInput = document.getElementById('gallery-photo-caption');

    let pendingFiles = [];

    const CAT_LABELS = {
      'old-daivastana': { en: 'Old Daivasthana', kn: 'ಹಳೆಯ ದೈವಸ್ಥಾನ', hi: 'प्राचीन दैवस्थान' },
      'jeernodhara-works': { en: 'Jeernoddhara Works', kn: 'ಜೀರ್ಣೋದ್ಧಾರ ಕಾಮಗಾರಿ', hi: 'जीर्णोद्धार कार्य' },
      'after-renovation': { en: 'After Renovations', kn: 'ನಂತರದ ಪ್ರಸ್ತುತ ಚಿತ್ರಗಳು', hi: 'वर्तमान फोटो' },
      'festivals-family': { en: 'Festivals & Family', kn: 'ಉತ್ಸವ ಮತ್ತು ಕುಟುಂಬ', hi: 'उत्सव एवं परिवार' }
    };

    const LEGACY_CAT_MAP = {
      'temple-old': 'old-daivastana',
      festivals: 'festivals-family',
      jeernoddhara: 'jeernodhara-works'
    };

    function loadSavedPhotos() {
      try {
        const raw = localStorage.getItem(PHOTO_STORAGE_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed : [];
      } catch (e) {
        return [];
      }
    }

    function savePhotos(list) {
      localStorage.setItem(PHOTO_STORAGE_KEY, JSON.stringify(list));
    }

    function compressImageFile(file) {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onerror = () => reject(new Error('Read failed'));
        reader.onload = () => {
          const dataUrl = reader.result;
          const img = new Image();
          img.onerror = () => resolve(dataUrl);
          img.onload = () => {
            try {
              const maxDim = 1100;
              let w = img.width || 800;
              let h = img.height || 600;
              if (w > maxDim || h > maxDim) {
                if (w >= h) {
                  h = Math.round((h * maxDim) / w);
                  w = maxDim;
                } else {
                  w = Math.round((w * maxDim) / h);
                  h = maxDim;
                }
              }
              const canvas = document.createElement('canvas');
              canvas.width = w;
              canvas.height = h;
              const ctx = canvas.getContext('2d');
              if (!ctx) { resolve(dataUrl); return; }
              ctx.drawImage(img, 0, 0, w, h);
              resolve(canvas.toDataURL('image/jpeg', 0.82));
            } catch (err) {
              resolve(dataUrl);
            }
          };
          img.src = dataUrl;
        };
        reader.readAsDataURL(file);
      });
    }

    function createGalleryPhotoCard(photo) {
      const normalized = LEGACY_CAT_MAP[photo.cat] || photo.cat;
      const cat = CAT_LABELS[normalized] ? normalized : 'old-daivastana';
      const labels = CAT_LABELS[cat];
      const baseCaption = (photo.caption || '').trim() || (labels.en + ' Photo');
      const fullCaption = photo.author ? `${baseCaption} — Shared by ${photo.author}` : baseCaption;

      const card = document.createElement('div');
      card.className = 'masonry-item user-uploaded-photo';
      card.setAttribute('tabindex', '0');
      card.setAttribute('role', 'button');
      card.setAttribute('aria-label', fullCaption);
      card.dataset.cat = cat;
      card.dataset.src = photo.dataUrl;
      card.dataset.photoId = photo.id;
      card.setAttribute('data-caption-en', fullCaption);
      card.setAttribute('data-caption-kn', fullCaption);
      card.setAttribute('data-caption-hi', fullCaption);

      const tag = document.createElement('span');
      tag.className = 'gallery-tag';
      tag.setAttribute('data-en', labels.en);
      tag.setAttribute('data-kn', labels.kn);
      tag.setAttribute('data-hi', labels.hi);
      const lang = getSavedLang();
      tag.textContent = labels[lang] || labels.en;

      const removeBtn = document.createElement('button');
      removeBtn.type = 'button';
      removeBtn.className = 'gallery-user-remove';
      removeBtn.setAttribute('aria-label', 'Remove uploaded photo');
      removeBtn.title = lang === 'kn' ? 'ತೆಗೆದುಹಾಕಿ' : lang === 'hi' ? 'हटाएँ' : 'Remove photo';
      removeBtn.innerHTML = '<i class="fas fa-times"></i>';
      removeBtn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        const updated = loadSavedPhotos().filter(p => p.id !== photo.id);
        savePhotos(updated);
        card.remove();
      });

      const img = document.createElement('img');
      img.src = photo.dataUrl;
      img.alt = baseCaption;
      img.loading = 'lazy';

      const overlay = document.createElement('div');
      overlay.className = 'masonry-overlay';
      const zoom = document.createElement('div');
      zoom.className = 'masonry-zoom';
      zoom.innerHTML = '<i class="fas fa-expand"></i>';
      const capEl = document.createElement('p');
      capEl.className = 'masonry-caption';
      capEl.textContent = baseCaption;
      overlay.appendChild(zoom);
      overlay.appendChild(capEl);

      card.appendChild(tag);
      card.appendChild(removeBtn);
      card.appendChild(img);
      card.appendChild(overlay);
      return card;
    }

    function renderPreviews(files) {
      if (!previewsEl) return;
      previewsEl.innerHTML = '';
      files.forEach(file => {
        const wrap = document.createElement('div');
        wrap.className = 'gallery-preview-thumb';
        const img = document.createElement('img');
        img.alt = file.name;
        const reader = new FileReader();
        reader.onload = () => { img.src = reader.result; };
        reader.readAsDataURL(file);
        wrap.appendChild(img);
        previewsEl.appendChild(wrap);
      });
    }

    function setSelectedFiles(fileList) {
      const lang = getSavedLang();
      const valid = Array.from(fileList || []).filter(f => f && /^image\//i.test(f.type));
      if (errorEl) {
        errorEl.textContent = valid.length === 0 && fileList && fileList.length > 0
          ? (lang === 'kn' ? 'ದಯವಿಟ್ಟು JPG, PNG ಅಥವಾ WebP ಚಿತ್ರವನ್ನು ಮಾತ್ರ ಆಯ್ಕೆ ಮಾಡಿ.' : lang === 'hi' ? 'कृपया केवल JPG, PNG या WebP छवि चुनें।' : 'Please choose valid image files (JPG, PNG, or WebP).')
          : '';
      }
      pendingFiles = valid;
      renderPreviews(pendingFiles);
    }

    if (fileInput) {
      fileInput.addEventListener('change', () => setSelectedFiles(fileInput.files));
    }

    if (dropzone) {
      ['dragenter', 'dragover'].forEach(evtName => {
        dropzone.addEventListener(evtName, (e) => {
          e.preventDefault();
          dropzone.classList.add('dragover');
        });
      });
      ['dragleave', 'drop'].forEach(evtName => {
        dropzone.addEventListener(evtName, (e) => {
          e.preventDefault();
          dropzone.classList.remove('dragover');
        });
      });
      dropzone.addEventListener('drop', (e) => {
        if (e.dataTransfer && e.dataTransfer.files) {
          setSelectedFiles(e.dataTransfer.files);
        }
      });
    }

    // Load only admin-approved uploaded photos publicly
    loadSavedPhotos()
      .filter(photo => photo && photo.status === 'approved')
      .forEach(photo => {
        masonryGrid.appendChild(createGalleryPhotoCard(photo));
      });

    uploadForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const lang = getSavedLang();
      if (statusEl) statusEl.classList.remove('visible');

      if (!pendingFiles.length) {
        if (errorEl) {
          errorEl.textContent = lang === 'kn'
            ? 'ದಯವಿಟ್ಟು ಕನಿಷ್ಠ ಒಂದು ಚಿತ್ರವನ್ನು ಆಯ್ಕೆ ಮಾಡಿ.'
            : lang === 'hi'
            ? 'कृपया कम से कम एक तस्वीर चुनें।'
            : 'Please select at least one photo to add to the gallery.';
        }
        return;
      }

      if (errorEl) errorEl.textContent = '';

      const submitBtn = uploadForm.querySelector('button[type="submit"]');
      const origHtml = submitBtn ? submitBtn.innerHTML : '';
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = lang === 'kn' ? 'ಸಲ್ಲಿಸಲಾಗುತ್ತಿದೆ...' : lang === 'hi' ? 'सबमिट किया जा रहा है...' : 'Submitting Photo(s)...';
      }

      try {
        const chosenCat = (catSelect && catSelect.value) || 'old-daivastana';
        const author = (authorInput ? authorInput.value : '').trim();
        const customCaption = (captionInput ? captionInput.value : '').trim();
        const saved = loadSavedPhotos();
        const newPhotos = [];

        for (let i = 0; i < pendingFiles.length; i++) {
          const f = pendingFiles[i];
          const dataUrl = await compressImageFile(f);
          const cleanName = f.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim();
          const caption = customCaption
            ? (pendingFiles.length > 1 ? `${customCaption} (${i + 1})` : customCaption)
            : (cleanName || CAT_LABELS[chosenCat].en);
          newPhotos.push({
            id: 'PHOTO-' + Date.now() + '-' + i,
            cat: chosenCat,
            author,
            caption,
            dataUrl,
            status: 'pending',
            createdAt: new Date().toISOString()
          });
        }

        savePhotos([...saved, ...newPhotos]);

        if (statusEl) {
          statusEl.innerHTML = '';
          const msg = document.createElement('span');
          msg.textContent = lang === 'kn'
            ? `${newPhotos.length} ಚಿತ್ರ(ಗಳನ್ನು) ಆಡಳಿತ ಮಂಡಳಿಯ ಅನುಮೋದನೆಗಾಗಿ ಸಲ್ಲಿಸಲಾಗಿದೆ! ಅನುಮೋದನೆಯ ನಂತರ ಅವು ಗ್ಯಾಲರಿಯಲ್ಲಿ ಕಾಣಿಸುತ್ತವೆ.`
            : lang === 'hi'
            ? `${newPhotos.length} तस्वीर(ें) एडमिन स्वीकृति के लिए भेज दी गई हैं! स्वीकृति के बाद वे गैलरी में दिखाई देंगी।`
            : `${newPhotos.length} photo(s) submitted for Admin approval! They will appear in the public gallery once approved by an Admin or Respected Member.`;
          statusEl.appendChild(msg);
          statusEl.classList.add('visible');
        }

        pendingFiles = [];
        uploadForm.reset();
        if (previewsEl) previewsEl.innerHTML = '';
      } catch (err) {
        if (errorEl) {
          errorEl.textContent = lang === 'kn'
            ? 'ಬ್ರೌಸರ್ ಸಂಗ್ರಹಣೆ ತುಂಬಿದೆ. ದಯವಿಟ್ಟು ಹಳೆಯ ಅಪ್‌ಲೋಡ್‌ಗಳನ್ನು ತೆಗೆದುಹಾಕಿ ಅಥವಾ ಚಿಕ್ಕ ಚಿತ್ರವನ್ನು ಪ್ರಯತ್ನಿಸಿ.'
            : lang === 'hi'
            ? 'ब्राउज़र स्टोरेज भर गया है। कृपया पुरानी अपलोड हटाएँ या छोटी तस्वीर चुनें।'
            : 'Browser storage limit reached. Please remove an older uploaded photo or try a smaller image.';
        }
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = origHtml;
        }
      }
    });
  })();

  /* =========================================
     ADMIN & RESPECTED MEMBERS PORTAL
     ========================================= */
  (function initAdminPortal() {
    const loginSection = document.getElementById('admin-login-section');
    const dashboardSection = document.getElementById('admin-dashboard-section');
    const loginForm = document.getElementById('admin-login-form');
    if (!loginSection || !dashboardSection || !loginForm) return;

    const KEYS = {
      photos: 'adi_malara_gallery_photos',
      payments: 'adi_malara_kanike_receipts',
      queries: 'adi_malara_inquiries',
      experiences: 'adi_malara_experiences',
      members: 'adi_malara_admin_members',
      session: 'adi_malara_admin_session'
    };

    function fallbackHash(str) {
      let h = 2166136261;
      for (let i = 0; i < str.length; i++) {
        h ^= str.charCodeAt(i);
        h = Math.imul(h, 16777619);
      }
      return 'fnv1a_' + (h >>> 0).toString(16);
    }

    async function hashPasscode(pass) {
      const clean = String(pass || '').trim();
      if (window.crypto && window.crypto.subtle && typeof TextEncoder === 'function') {
        try {
          const buf = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(clean));
          return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
        } catch (e) { /* fallback below */ }
      }
      return fallbackHash(clean);
    }

    async function verifyPasscode(entered, storedHash) {
      if (!storedHash) return false;
      const clean = String(entered || '').trim();
      if (storedHash.startsWith('fnv1a_')) {
        return fallbackHash(clean) === storedHash;
      }
      const sha = await hashPasscode(clean);
      return sha === storedHash || fallbackHash(clean) === storedHash;
    }

    async function ensureDefaultMembers() {
      let list = readStore(KEYS.members);
      const credMigrated = localStorage.getItem('adi_malara_admin_cred_v2') === '1';
      if (!list.length) {
        list = [
          {
            id: 'MEM-ADMIN-1',
            username: 'ADMIN',
            name: 'Daivasthana Admin',
            role: 'admin',
            passHash: await hashPasscode('malar@2026'),
            protected: true
          },
          {
            id: 'MEM-RESPECTED-1',
            username: 'member1',
            name: 'Respected Committee Member',
            role: 'member',
            passHash: await hashPasscode('amb@member2026'),
            protected: false
          }
        ];
        writeStore(KEYS.members, list);
        localStorage.setItem('adi_malara_admin_cred_v2', '1');
      } else if (!credMigrated) {
        const newHash = await hashPasscode('malar@2026');
        let foundAdmin = false;
        list = list.map(m => {
          if (m.id === 'MEM-ADMIN-1' || (m.username && m.username.toLowerCase() === 'admin')) {
            foundAdmin = true;
            return { ...m, username: 'ADMIN', passHash: newHash, protected: true };
          }
          return m;
        });
        if (!foundAdmin) {
          list.unshift({
            id: 'MEM-ADMIN-1',
            username: 'ADMIN',
            name: 'Daivasthana Admin',
            role: 'admin',
            passHash: newHash,
            protected: true
          });
        }
        writeStore(KEYS.members, list);
        localStorage.setItem('adi_malara_admin_cred_v2', '1');
      }
      return list;
    }

    function readStore(key) {
      try {
        const raw = localStorage.getItem(key);
        const parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed : [];
      } catch (e) {
        return [];
      }
    }

    function writeStore(key, data) {
      localStorage.setItem(key, JSON.stringify(data));
    }

    function getSession() {
      try {
        const raw = sessionStorage.getItem(KEYS.session);
        return raw ? JSON.parse(raw) : null;
      } catch (e) {
        return null;
      }
    }

    function setSession(sess) {
      if (!sess) sessionStorage.removeItem(KEYS.session);
      else sessionStorage.setItem(KEYS.session, JSON.stringify(sess));
    }

    const filterState = { photos: 'pending', payments: 'pending', queries: 'pending', paymentSearch: '' };
    const loginErrorEl = document.getElementById('admin-login-error');
    const usernameInput = document.getElementById('admin-username');
    const passcodeInput = document.getElementById('admin-passcode');
    const togglePassBtn = document.getElementById('toggle-admin-pass');
    const logoutBtn = document.getElementById('admin-logout-btn');
    const refreshBtn = document.getElementById('admin-refresh-btn');
    const paymentSearchEl = document.getElementById('admin-payment-search');

    if (togglePassBtn && passcodeInput) {
      togglePassBtn.addEventListener('click', () => {
        const show = passcodeInput.type === 'password';
        passcodeInput.type = show ? 'text' : 'password';
        togglePassBtn.innerHTML = show ? '<i class="fas fa-eye-slash"></i>' : '<i class="fas fa-eye"></i>';
      });
    }

    function updateKpis() {
      const photos = readStore(KEYS.photos);
      const payments = readStore(KEYS.payments);
      const queries = readStore(KEYS.queries);

      const pPhotos = photos.filter(p => (p.status || 'pending') === 'pending').length;
      const aPhotos = photos.filter(p => p.status === 'approved').length;

      const pPayments = payments.filter(p => (p.status || 'pending') === 'pending');
      const aPayments = payments.filter(p => p.status === 'approved');
      const pSum = pPayments.reduce((acc, r) => acc + (parseFloat(r.amount) || 0), 0);
      const aSum = aPayments.reduce((acc, r) => acc + (parseFloat(r.amount) || 0), 0);

      const pQueries = queries.filter(q => (q.status || 'pending') === 'pending').length;
      const aQueries = queries.filter(q => q.status === 'approved' || q.status === 'resolved').length;

      const setTxt = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = String(val); };
      setTxt('kpi-pending-photos', pPhotos);
      setTxt('kpi-approved-photos', `${aPhotos} approved in gallery`);
      setTxt('kpi-pending-payments', pPayments.length);
      setTxt('kpi-pending-amount', `₹${pSum.toLocaleString('en-IN')} awaiting verification`);
      setTxt('kpi-pending-queries', pQueries);
      setTxt('kpi-resolved-queries', `${aQueries} approved inquiries`);
      setTxt('kpi-approved-amount', `₹${aSum.toLocaleString('en-IN')}`);
      setTxt('kpi-approved-count', `${aPayments.length} verified offerings`);

      setTxt('badge-tab-photos', pPhotos);
      setTxt('badge-tab-payments', pPayments.length);
      setTxt('badge-tab-queries', pQueries);
    }

    function renderPhotosPanel() {
      const container = document.getElementById('admin-photos-container');
      if (!container) return;
      const all = readStore(KEYS.photos);
      const want = filterState.photos;
      const filtered = all.filter(p => want === 'all' || (p.status || 'pending') === want);

      if (!filtered.length) {
        container.innerHTML = `<div class="admin-empty-box">No ${escapeHtml(want)} photo submissions found.</div>`;
        return;
      }

      const grid = document.createElement('div');
      grid.className = 'admin-photo-grid';

      filtered.forEach(photo => {
        const status = photo.status || 'pending';
        const card = document.createElement('div');
        card.className = 'admin-photo-card';

        const thumb = document.createElement('div');
        thumb.className = 'admin-photo-thumb masonry-item';
        thumb.setAttribute('tabindex', '0');
        thumb.setAttribute('role', 'button');
        thumb.setAttribute('aria-label', photo.caption || 'View uploaded photo');
        thumb.dataset.src = photo.dataUrl;
        thumb.setAttribute('data-caption-en', photo.caption || 'Devotee Photo');
        const img = document.createElement('img');
        img.src = photo.dataUrl;
        img.alt = photo.caption || 'Uploaded photo';
        thumb.appendChild(img);

        const body = document.createElement('div');
        body.className = 'admin-photo-body';
        const top = document.createElement('div');
        top.style.display = 'flex';
        top.style.justifyContent = 'space-between';
        top.style.gap = '6px';
        top.style.alignItems = 'center';
        const catSpan = document.createElement('strong');
        catSpan.style.fontSize = '0.86rem';
        catSpan.textContent = photo.caption || 'Devotee Photo';
        const badge = document.createElement('span');
        badge.className = `admin-status-badge ${status}`;
        badge.textContent = status;
        top.appendChild(catSpan);
        top.appendChild(badge);

        const meta = document.createElement('div');
        meta.className = 'admin-photo-meta';
        meta.textContent = `Category: ${photo.cat || 'festivals'}${photo.author ? ' · By ' + photo.author : ''}`;

        const actions = document.createElement('div');
        actions.className = 'admin-actions-row';

        if (status !== 'approved') {
          const appBtn = document.createElement('button');
          appBtn.type = 'button';
          appBtn.className = 'admin-btn-approve';
          appBtn.innerHTML = '<i class="fas fa-check"></i> Approve';
          appBtn.addEventListener('click', () => {
            const list = readStore(KEYS.photos).map(p => p.id === photo.id ? { ...p, status: 'approved', reviewedAt: new Date().toISOString() } : p);
            writeStore(KEYS.photos, list);
            renderAllPanels();
          });
          actions.appendChild(appBtn);
        }

        if (status !== 'rejected') {
          const rejBtn = document.createElement('button');
          rejBtn.type = 'button';
          rejBtn.className = 'admin-btn-reject';
          rejBtn.innerHTML = '<i class="fas fa-times"></i> Reject';
          rejBtn.addEventListener('click', () => {
            const list = readStore(KEYS.photos).map(p => p.id === photo.id ? { ...p, status: 'rejected', reviewedAt: new Date().toISOString() } : p);
            writeStore(KEYS.photos, list);
            renderAllPanels();
          });
          actions.appendChild(rejBtn);
        }

        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'admin-btn-neutral';
        delBtn.innerHTML = '<i class="fas fa-trash"></i> Delete';
        delBtn.addEventListener('click', () => {
          writeStore(KEYS.photos, readStore(KEYS.photos).filter(p => p.id !== photo.id));
          renderAllPanels();
        });
        actions.appendChild(delBtn);

        body.appendChild(top);
        body.appendChild(meta);
        body.appendChild(actions);
        card.appendChild(thumb);
        card.appendChild(body);
        grid.appendChild(card);
      });

      container.innerHTML = '';
      container.appendChild(grid);
    }

    function renderPaymentsPanel() {
      const container = document.getElementById('admin-payments-container');
      if (!container) return;
      const all = readStore(KEYS.payments);
      const want = filterState.payments;
      const q = (filterState.paymentSearch || '').toLowerCase().trim();

      const filtered = all.filter(rec => {
        const statusOk = want === 'all' || (rec.status || 'pending') === want;
        if (!statusOk) return false;
        if (!q) return true;
        return [rec.refId, rec.utr, rec.name, rec.contact, rec.purpose].some(v => String(v || '').toLowerCase().includes(q));
      });

      if (!filtered.length) {
        container.innerHTML = `<div class="admin-empty-box">No ${escapeHtml(want)} E-Kanike records found.</div>`;
        return;
      }

      const listEl = document.createElement('div');
      listEl.className = 'admin-record-list';

      filtered.forEach(rec => {
        const status = rec.status || 'pending';
        const card = document.createElement('div');
        card.className = 'admin-record-card';

        const top = document.createElement('div');
        top.className = 'admin-record-top';
        const title = document.createElement('div');
        title.innerHTML = `<strong>${escapeHtml(rec.refId)} · ₹${escapeHtml(rec.amount)}</strong> <span style="color:var(--text-light); font-size:0.84rem;">(${escapeHtml(rec.dateStr)})</span>`;
        const badge = document.createElement('span');
        badge.className = `admin-status-badge ${status}`;
        badge.textContent = status;
        top.appendChild(title);
        top.appendChild(badge);

        const grid = document.createElement('div');
        grid.className = 'admin-record-grid';
        [
          ['Devotee Name', rec.name],
          ['Contact', rec.contact],
          ['UTR / Ref', rec.utr],
          ['Purpose', rec.purpose],
          ['Mode', rec.mode]
        ].forEach(([lbl, val]) => {
          const cell = document.createElement('div');
          const st = document.createElement('strong');
          st.textContent = lbl;
          const sp = document.createElement('span');
          sp.textContent = val || '-';
          cell.appendChild(st);
          cell.appendChild(sp);
          grid.appendChild(cell);
        });

        const actions = document.createElement('div');
        actions.className = 'admin-actions-row';

        if (status !== 'approved') {
          const appBtn = document.createElement('button');
          appBtn.type = 'button';
          appBtn.className = 'admin-btn-approve';
          appBtn.innerHTML = '<i class="fas fa-check-circle"></i> Approve Payment';
          appBtn.addEventListener('click', () => {
            const updatedRec = { ...rec, status: 'approved', approvedAt: new Date().toISOString() };
            const list = readStore(KEYS.payments).map(r => r.refId === rec.refId ? updatedRec : r);
            writeStore(KEYS.payments, list);
            triggerKanikeEmailWebhook(updatedRec);
            renderAllPanels();
          });
          actions.appendChild(appBtn);
        }

        if (status !== 'rejected') {
          const rejBtn = document.createElement('button');
          rejBtn.type = 'button';
          rejBtn.className = 'admin-btn-reject';
          rejBtn.innerHTML = '<i class="fas fa-ban"></i> Reject';
          rejBtn.addEventListener('click', () => {
            const list = readStore(KEYS.payments).map(r => r.refId === rec.refId ? { ...r, status: 'rejected' } : r);
            writeStore(KEYS.payments, list);
            renderAllPanels();
          });
          actions.appendChild(rejBtn);
        }

        if (status === 'approved') {
          const pdfBtn = document.createElement('button');
          pdfBtn.type = 'button';
          pdfBtn.className = 'admin-btn-neutral';
          pdfBtn.innerHTML = '<i class="fas fa-file-pdf"></i> Official PDF';
          pdfBtn.addEventListener('click', () => downloadReceiptPdf(rec));
          actions.appendChild(pdfBtn);

          if (isValidEmail(rec.contact)) {
            const mailSub = `Aadi Malara Boodu – Official E-Kanike Receipt (${rec.refId})`;
            const mailBody = `Namaskara ${rec.name},\n\nYour E-Kanike offering of Rs. ${rec.amount} (Ref: ${rec.refId}, UTR: ${rec.utr}) for ${rec.purpose} has been verified and approved by Administration.\n\nMay Sri Aadi Malaraya Daiva bless you and your family.`;
            const mailA = document.createElement('a');
            mailA.className = 'admin-btn-neutral';
            mailA.target = '_blank';
            mailA.rel = 'noopener noreferrer';
            mailA.href = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(rec.contact)}&su=${encodeURIComponent(mailSub)}&body=${encodeURIComponent(mailBody)}`;
            mailA.innerHTML = '<i class="fas fa-envelope"></i> Email Devotee';
            actions.appendChild(mailA);
          } else if (isValidPhone(rec.contact)) {
            const digits = rec.contact.replace(/[^\d]/g, '');
            const waPhone = digits.length === 10 ? `91${digits}` : digits;
            const waMsg = `Namaskara ${rec.name}, your E-Kanike offering of Rs. ${rec.amount} (Ref: ${rec.refId}, UTR: ${rec.utr}) at Sri Aadi Malara Boodu has been verified & approved. Thank you!`;
            const waA = document.createElement('a');
            waA.className = 'admin-btn-neutral';
            waA.target = '_blank';
            waA.rel = 'noopener noreferrer';
            waA.href = `https://wa.me/${waPhone}?text=${encodeURIComponent(waMsg)}`;
            waA.innerHTML = '<i class="fab fa-whatsapp"></i> WhatsApp Devotee';
            actions.appendChild(waA);
          }
        }

        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'admin-btn-neutral';
        delBtn.innerHTML = '<i class="fas fa-trash"></i> Delete';
        delBtn.addEventListener('click', () => {
          writeStore(KEYS.payments, readStore(KEYS.payments).filter(r => r.refId !== rec.refId));
          renderAllPanels();
        });
        actions.appendChild(delBtn);

        card.appendChild(top);
        card.appendChild(grid);
        card.appendChild(actions);
        listEl.appendChild(card);
      });

      container.innerHTML = '';
      container.appendChild(listEl);
    }

    function renderQueriesPanel() {
      const container = document.getElementById('admin-queries-container');
      if (!container) return;
      const all = readStore(KEYS.queries);
      const want = filterState.queries;
      const normalizeQStatus = (st) => (st === 'resolved' ? 'approved' : (st || 'pending'));
      const filtered = all.filter(qry => want === 'all' || normalizeQStatus(qry.status) === want);

      if (!filtered.length) {
        container.innerHTML = `<div class="admin-empty-box">No ${escapeHtml(want)} devotee inquiries found.</div>`;
        return;
      }

      const listEl = document.createElement('div');
      listEl.className = 'admin-record-list';

      filtered.forEach(qry => {
        const status = normalizeQStatus(qry.status);
        const card = document.createElement('div');
        card.className = 'admin-record-card';

        const top = document.createElement('div');
        top.className = 'admin-record-top';
        const title = document.createElement('div');
        title.innerHTML = `<strong>${escapeHtml(qry.id || '')} · ${escapeHtml(qry.name)}</strong> · <span style="font-size:0.84rem; color:var(--maroon-primary); font-weight:600;">${escapeHtml(qry.inquiry_type || 'Inquiry')}</span>`;
        const badge = document.createElement('span');
        badge.className = `admin-status-badge ${status}`;
        badge.textContent = status;
        top.appendChild(title);
        top.appendChild(badge);

        const grid = document.createElement('div');
        grid.className = 'admin-record-grid';
        [
          ['Phone', qry.phone],
          ['Email', qry.email],
          ['Submitted', qry.createdAt ? new Date(qry.createdAt).toLocaleString() : '-']
        ].forEach(([lbl, val]) => {
          const cell = document.createElement('div');
          const st = document.createElement('strong');
          st.textContent = lbl;
          const sp = document.createElement('span');
          sp.textContent = val || '-';
          cell.appendChild(st);
          cell.appendChild(sp);
          grid.appendChild(cell);
        });

        const msgBox = document.createElement('p');
        msgBox.style.margin = '0';
        msgBox.style.fontSize = '0.9rem';
        msgBox.style.color = 'var(--text-dark)';
        msgBox.textContent = qry.message || '';

        const actions = document.createElement('div');
        actions.className = 'admin-actions-row';

        if (status !== 'approved') {
          const appBtn = document.createElement('button');
          appBtn.type = 'button';
          appBtn.className = 'admin-btn-approve';
          appBtn.innerHTML = '<i class="fas fa-check-circle"></i> Approve Inquiry';
          appBtn.addEventListener('click', () => {
            writeStore(KEYS.queries, readStore(KEYS.queries).map(x => x.id === qry.id ? { ...x, status: 'approved', reviewedAt: new Date().toISOString() } : x));
            renderAllPanels();
          });
          actions.appendChild(appBtn);
        }

        if (status !== 'rejected') {
          const rejBtn = document.createElement('button');
          rejBtn.type = 'button';
          rejBtn.className = 'admin-btn-reject';
          rejBtn.innerHTML = '<i class="fas fa-ban"></i> Reject';
          rejBtn.addEventListener('click', () => {
            writeStore(KEYS.queries, readStore(KEYS.queries).map(x => x.id === qry.id ? { ...x, status: 'rejected', reviewedAt: new Date().toISOString() } : x));
            renderAllPanels();
          });
          actions.appendChild(rejBtn);
        }

        if (qry.email) {
          const mailA = document.createElement('a');
          mailA.className = 'admin-btn-neutral';
          mailA.target = '_blank';
          mailA.rel = 'noopener noreferrer';
          const mailSub = `Re: Aadi Malara Boodu – ${qry.inquiry_type || 'Inquiry'} (${qry.id || ''})`;
          const mailBody = status === 'approved'
            ? `Namaskara ${qry.name},\n\nYour inquiry (${qry.id || ''}) regarding ${qry.inquiry_type || 'Daivasthana'} has been reviewed and approved by Aadi Malara Boodu Administration.\n\nMay Sri Aadi Malaraya Daiva bless you and your family.`
            : `Namaskara ${qry.name},\n\nRegarding your inquiry (${qry.id || ''}) at Sri Aadi Malara Boodu:`;
          mailA.href = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(qry.email)}&su=${encodeURIComponent(mailSub)}&body=${encodeURIComponent(mailBody)}`;
          mailA.innerHTML = '<i class="fas fa-envelope"></i> Reply Email';
          actions.appendChild(mailA);
        }

        if (qry.phone) {
          const digits = String(qry.phone).replace(/[^\d]/g, '');
          const waPhone = digits.length === 10 ? `91${digits}` : digits;
          const waA = document.createElement('a');
          waA.className = 'admin-btn-neutral';
          waA.target = '_blank';
          waA.rel = 'noopener noreferrer';
          const waText = status === 'approved'
            ? `Namaskara ${qry.name}, your inquiry (${qry.id || ''}) for ${qry.inquiry_type || 'Daivasthana'} at Sri Aadi Malara Boodu has been approved by Administration.`
            : `Namaskara ${qry.name}, regarding your inquiry (${qry.id || ''}) at Sri Aadi Malara Boodu:`;
          waA.href = `https://wa.me/${waPhone}?text=${encodeURIComponent(waText)}`;
          waA.innerHTML = '<i class="fab fa-whatsapp"></i> Reply WhatsApp';
          actions.appendChild(waA);
        }

        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'admin-btn-neutral';
        delBtn.innerHTML = '<i class="fas fa-trash"></i> Delete';
        delBtn.addEventListener('click', () => {
          writeStore(KEYS.queries, readStore(KEYS.queries).filter(x => x.id !== qry.id));
          renderAllPanels();
        });
        actions.appendChild(delBtn);

        card.appendChild(top);
        card.appendChild(grid);
        card.appendChild(msgBox);
        card.appendChild(actions);
        listEl.appendChild(card);
      });

      container.innerHTML = '';
      container.appendChild(listEl);
    }

    function renderMembersAndExperiencesPanel() {
      const sess = getSession();
      const membersBlock = document.getElementById('admin-only-members-block');
      const membersListEl = document.getElementById('admin-members-list');
      if (membersBlock && membersListEl) {
        if (sess && sess.role === 'admin') {
          membersBlock.style.display = 'block';
          const members = readStore(KEYS.members);
          membersListEl.innerHTML = '';
          members.forEach(m => {
            const row = document.createElement('div');
            row.className = 'admin-record-card';
            row.style.flexDirection = 'row';
            row.style.alignItems = 'center';
            row.style.justifyContent = 'space-between';
            row.style.flexWrap = 'wrap';

            const info = document.createElement('div');
            info.innerHTML = `<strong>${escapeHtml(m.name)}</strong> <span style="color:var(--text-light); font-size:0.84rem;">(@${escapeHtml(m.username)})</span> <span class="admin-status-badge ${m.role === 'admin' ? 'approved' : 'pending'}">${m.role === 'admin' ? 'Admin' : 'Respected Member'}</span>`;
            row.appendChild(info);

            if (!m.protected) {
              const delBtn = document.createElement('button');
              delBtn.type = 'button';
              delBtn.className = 'admin-btn-neutral';
              delBtn.innerHTML = '<i class="fas fa-user-times"></i> Remove';
              delBtn.addEventListener('click', () => {
                writeStore(KEYS.members, readStore(KEYS.members).filter(x => x.id !== m.id));
                renderMembersAndExperiencesPanel();
              });
              row.appendChild(delBtn);
            }
            membersListEl.appendChild(row);
          });
        } else {
          membersBlock.style.display = 'none';
        }
      }

      const expContainer = document.getElementById('admin-experiences-container');
      if (!expContainer) return;
      const exps = readStore(KEYS.experiences);
      if (!exps.length) {
        expContainer.innerHTML = '<div class="admin-empty-box">No devotee experiences submitted yet.</div>';
        return;
      }

      const listEl = document.createElement('div');
      listEl.className = 'admin-record-list';
      exps.forEach(exp => {
        const card = document.createElement('div');
        card.className = 'admin-record-card';
        const top = document.createElement('div');
        top.className = 'admin-record-top';
        top.innerHTML = `<strong>${escapeHtml(exp.name)}</strong><span style="font-size:0.8rem; color:var(--text-light);">${escapeHtml(exp.dateStr || '')}</span>`;
        const msg = document.createElement('p');
        msg.style.margin = '0';
        msg.style.fontSize = '0.9rem';
        msg.textContent = exp.message || '';
        const actions = document.createElement('div');
        actions.className = 'admin-actions-row';
        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'admin-btn-reject';
        delBtn.innerHTML = '<i class="fas fa-trash"></i> Remove Experience';
        delBtn.addEventListener('click', () => {
          writeStore(KEYS.experiences, readStore(KEYS.experiences).filter(x => x.id !== exp.id));
          renderAllPanels();
        });
        actions.appendChild(delBtn);
        card.appendChild(top);
        card.appendChild(msg);
        card.appendChild(actions);
        listEl.appendChild(card);
      });
      expContainer.innerHTML = '';
      expContainer.appendChild(listEl);
    }

    function renderAllPanels() {
      updateKpis();
      renderPhotosPanel();
      renderPaymentsPanel();
      renderQueriesPanel();
      renderMembersAndExperiencesPanel();
    }

    function showDashboard(sess) {
      loginSection.style.display = 'none';
      dashboardSection.style.display = 'block';
      const nameEl = document.getElementById('admin-active-name');
      const roleEl = document.getElementById('admin-active-role');
      if (nameEl) nameEl.textContent = sess.name || sess.username;
      if (roleEl) roleEl.textContent = sess.role === 'admin' ? 'Administrator' : 'Respected Member';
      renderAllPanels();
    }

    function showLogin() {
      dashboardSection.style.display = 'none';
      loginSection.style.display = 'block';
      loginForm.reset();
      if (loginErrorEl) loginErrorEl.textContent = '';
    }

    // Tab switching
    document.querySelectorAll('.admin-tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.adminTab;
        document.querySelectorAll('.admin-tab-btn').forEach(b => b.classList.toggle('active', b === btn));
        document.querySelectorAll('.admin-panel').forEach(p => p.classList.toggle('active', p.id === `admin-panel-${target}`));
      });
    });

    // Subfilters
    document.querySelectorAll('.admin-filter-row').forEach(row => {
      const group = row.dataset.filterGroup;
      row.querySelectorAll('.admin-subfilter').forEach(btn => {
        btn.addEventListener('click', () => {
          row.querySelectorAll('.admin-subfilter').forEach(b => b.classList.toggle('active', b === btn));
          filterState[group] = btn.dataset.subfilter;
          renderAllPanels();
        });
      });
    });

    if (paymentSearchEl) {
      paymentSearchEl.addEventListener('input', () => {
        filterState.paymentSearch = paymentSearchEl.value || '';
        renderPaymentsPanel();
      });
    }

    if (refreshBtn) refreshBtn.addEventListener('click', renderAllPanels);
    if (logoutBtn) logoutBtn.addEventListener('click', () => {
      setSession(null);
      showLogin();
    });

    const changePassForm = document.getElementById('admin-change-pass-form');
    const changePassErr = document.getElementById('admin-change-pass-error');
    const changePassStatus = document.getElementById('admin-change-pass-status');
    if (changePassForm) {
      changePassForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (changePassErr) { changePassErr.textContent = ''; changePassErr.classList.remove('visible'); }
        if (changePassStatus) { changePassStatus.textContent = ''; changePassStatus.classList.remove('visible'); }

        const sess = getSession();
        if (!sess) return;
        const fd = new FormData(changePassForm);
        const curPass = (fd.get('current_pass') || '').toString();
        const newPass = (fd.get('new_pass') || '').toString().trim();
        const confirmPass = (fd.get('confirm_pass') || '').toString().trim();

        const members = await ensureDefaultMembers();
        const me = members.find(m => m.id === sess.id || m.username.toLowerCase() === (sess.username || '').toLowerCase());
        const curOk = me ? await verifyPasscode(curPass, me.passHash) : false;

        if (!curOk) {
          if (changePassErr) { changePassErr.textContent = 'Current password is incorrect.'; changePassErr.classList.add('visible'); }
          return;
        }
        if (newPass.length < 4) {
          if (changePassErr) { changePassErr.textContent = 'New password must be at least 4 characters.'; changePassErr.classList.add('visible'); }
          return;
        }
        if (newPass !== confirmPass) {
          if (changePassErr) { changePassErr.textContent = 'New password and confirmation do not match.'; changePassErr.classList.add('visible'); }
          return;
        }

        const newHash = await hashPasscode(newPass);
        const updated = members.map(m => m.id === me.id ? { ...m, passHash: newHash } : m);
        writeStore(KEYS.members, updated);
        changePassForm.reset();
        if (changePassStatus) {
          changePassStatus.textContent = 'Password updated successfully! Use your new password next time you sign in.';
          changePassStatus.classList.add('visible');
        }
      });
    }

    const addMemberForm = document.getElementById('admin-add-member-form');
    if (addMemberForm) {
      addMemberForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const fd = new FormData(addMemberForm);
        const mName = (fd.get('m_name') || '').toString().trim();
        const mUser = (fd.get('m_user') || '').toString().trim().toLowerCase();
        const mPass = (fd.get('m_pass') || '').toString().trim();
        const mRole = (fd.get('m_role') || 'member').toString() === 'admin' ? 'admin' : 'member';
        if (!mName || !mUser || mPass.length < 4) return;
        const list = readStore(KEYS.members);
        if (list.some(m => m.username.toLowerCase() === mUser)) return;
        list.push({
          id: 'MEM-' + Date.now(),
          username: mUser,
          name: mName,
          role: mRole,
          passHash: await hashPasscode(mPass),
          protected: false
        });
        writeStore(KEYS.members, list);
        addMemberForm.reset();
        renderMembersAndExperiencesPanel();
      });
    }

    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (loginErrorEl) {
        loginErrorEl.textContent = '';
        loginErrorEl.classList.remove('visible');
      }
      try {
        const user = ((usernameInput && usernameInput.value) || '').trim().toLowerCase();
        const pass = (passcodeInput && passcodeInput.value) || '';

        const members = await ensureDefaultMembers();
        const matched = members.find(m => m.username && m.username.toLowerCase() === user);
        const ok = matched ? await verifyPasscode(pass, matched.passHash) : false;

        if (!ok) {
          if (loginErrorEl) {
            loginErrorEl.textContent = 'Invalid Member ID or Password. Please clear any autofilled text and enter your assigned credentials.';
            loginErrorEl.classList.add('visible');
          }
          return;
        }

        const sess = { id: matched.id, username: matched.username, name: matched.name, role: matched.role, loggedInAt: new Date().toISOString() };
        setSession(sess);
        showDashboard(sess);
      } catch (err) {
        if (loginErrorEl) {
          loginErrorEl.textContent = 'Sign in failed. Please refresh the page and try again.';
          loginErrorEl.classList.add('visible');
        }
      }
    });

    ensureDefaultMembers().then(() => {
      const existing = getSession();
      if (existing) showDashboard(existing);
    });
  })();

});
