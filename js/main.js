/**
 * ADI MALARA BOODU – ADHI MALARAYA DAIVASTHANA
 * Main JavaScript (English / Kannada / Hindi Switcher, Navigation, Lightbox, Darshan Status)
 */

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

    try {
      localStorage.setItem(LANG_STORAGE_KEY, activeLang);
    } catch (e) { /* ignore storage restrictions */ }
  }

  if (langMenuBtn && langSwitcher) {
    langMenuBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const isOpen = langSwitcher.classList.toggle('open');
      langMenuBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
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
    document.body.style.overflow = '';
  }

  const navItems = document.querySelectorAll('.nav-item.has-dropdown');
  navItems.forEach(item => {
    const link = item.querySelector('.nav-link');
    if (!link) return;
    link.addEventListener('click', (e) => {
      if (window.innerWidth <= 820) {
        e.preventDefault();
        item.classList.toggle('open');
      }
    });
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
     SCROLL REVEAL ANIMATION
     ========================================= */
  const reveals = document.querySelectorAll('.reveal, .reveal-left, .reveal-right');
  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -30px 0px' });

    reveals.forEach(el => revealObserver.observe(el));
  } else {
    reveals.forEach(el => el.classList.add('visible'));
  }

  /* =========================================
     SCROLL TO TOP & HERO SCROLL
     ========================================= */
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

  galleryTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      galleryTabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      const filter = tab.dataset.filter;
      galleryItems.forEach(item => {
        const match = filter === 'all' || item.dataset.category === filter;
        item.style.display = match ? 'block' : 'none';
      });
    });
  });

  const filterBtns = document.querySelectorAll('.filter-btn');
  if (filterBtns.length > 0) {
    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const filter = btn.dataset.filter;
        document.querySelectorAll('.masonry-item').forEach(item => {
          const match = filter === 'all' || item.dataset.cat === filter;
          item.style.display = match ? 'block' : 'none';
          item.style.opacity = match ? '1' : '0';
        });
      });
    });
  }

  const lightbox = document.querySelector('.lightbox');
  const lightboxImg = document.querySelector('.lightbox img');
  const lightboxCaption = document.querySelector('.lightbox-caption');
  const lightboxClose = document.querySelector('.lightbox-close');

  function openLightbox(src, caption) {
    if (!lightbox || !src) return;
    if (lightboxImg) lightboxImg.src = src;
    if (lightboxCaption) lightboxCaption.textContent = caption || '';
    lightbox.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove('active');
    document.body.style.overflow = '';
  }

  if (lightbox) {
    document.querySelectorAll('.gallery-item[data-src], .masonry-item[data-src], .jeern-img-item[data-src]').forEach(item => {
      item.addEventListener('click', () => {
        const activeLang = getSavedLang();
        const cap =
          item.getAttribute('data-caption-' + activeLang) ||
          item.getAttribute('data-caption-en') ||
          item.dataset.caption ||
          '';
        openLightbox(item.dataset.src, cap);
      });
    });

    if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeLightbox();
    });
  }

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
  const contactForm = document.querySelector('.contact-form form');
  const inquiryStatus = document.getElementById('inquiry-status');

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

      const subject = `Adi Malara Boodu Inquiry - ${typeVal}`;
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

      // Reliable fallback / direct mode: open pre-filled Gmail Compose + show Email App link
      window.open(gmailHref, '_blank', 'noopener,noreferrer');
      if (inquiryStatus) {
        inquiryStatus.innerHTML =
          lang === 'kn'
            ? `ನಿಮ್ಮ ವಿಚಾರಣಾ ವಿವರಗಳೊಂದಿಗೆ <a href="${gmailHref}" target="_blank" rel="noopener noreferrer" style="color:var(--maroon-primary); text-decoration:underline; font-weight:700;">Gmail</a> ತೆರೆಯಲಾಗಿದೆ (ಅಥವಾ <a href="${mailtoHref}" style="color:var(--maroon-primary); text-decoration:underline;">ಇಮೇಲ್ ಆ್ಯಪ್</a> ಮೂಲಕ ${ADMIN_EMAIL} ಗೆ ಕಳುಹಿಸಿ).`
            : lang === 'hi'
            ? `आपके विवरण के साथ <a href="${gmailHref}" target="_blank" rel="noopener noreferrer" style="color:var(--maroon-primary); text-decoration:underline; font-weight:700;">Gmail</a> खोला गया है (या <a href="${mailtoHref}" style="color:var(--maroon-primary); text-decoration:underline;">ईमेल ऐप</a> से ${ADMIN_EMAIL} पर भेजें)।`
            : `Opened <a href="${gmailHref}" target="_blank" rel="noopener noreferrer" style="color:var(--maroon-primary); text-decoration:underline; font-weight:700;">Gmail</a> with your pre-filled inquiry to <strong>${ADMIN_EMAIL}</strong> — click Send in Gmail (or use your <a href="${mailtoHref}" style="color:var(--maroon-primary); text-decoration:underline;">Email App</a>).`;
        inquiryStatus.classList.add('visible');
      }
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
     Destination: Adi Malara Boodu (Malaraya Aadisthana, Salethoor 574323)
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
            : `Opened Google Maps directions from "${query}" to Adi Malara Boodu, Salethoor.`
        );
      }
    } catch (e) {
      showDistanceMessage(
        lang === 'kn'
          ? `ಗೂಗಲ್ ನಕ್ಷೆಯಲ್ಲಿ "${query}" ನಿಂದ ದಿಕ್ಕುಗಳನ್ನು ತೆರೆಯಲಾಗಿದೆ.`
          : lang === 'hi'
          ? `गूगल मैप्स में "${query}" से मार्ग खोल दिया गया है।`
          : `Opened Google Maps directions from "${query}" to Adi Malara Boodu, Salethoor.`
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

});
