(() => {
  'use strict';

  // Mobile navigation toggle
  const navToggle = document.getElementById('navToggle');
  const navLinks = document.getElementById('navLinks');

  const closeMobileMenu = () => {
    navLinks.classList.remove('open');
    navToggle.setAttribute('aria-expanded', 'false');
  };

  if (navToggle && navLinks) {
    navToggle.addEventListener('click', () => {
      const isOpen = navLinks.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
    });

    navLinks.querySelectorAll('a, button').forEach((el) => {
      el.addEventListener('click', closeMobileMenu);
    });
  }

  // Active nav link highlight on scroll
  const sections = document.querySelectorAll('main section[id]');
  const navAnchors = document.querySelectorAll('.nav-links .nav-link');

  if ('IntersectionObserver' in window && sections.length) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute('id');
            navAnchors.forEach((link) => {
              link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
            });
          }
        });
      },
      { rootMargin: '-40% 0px -50% 0px', threshold: 0 }
    );

    sections.forEach((sec) => navObserver.observe(sec));
  }

  // Scroll reveal animation
  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && reveals.length) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14 }
    );

    reveals.forEach((el) => revealObserver.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('visible'));
  }

  // Programs format toggle (Small Group vs 1-on-1 Private)
  const formatButtons = document.querySelectorAll('.toggle-btn');
  const cadenceEls = document.querySelectorAll('.program-cadence');

  formatButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const format = btn.dataset.format;
      formatButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-pressed', String(active));
      });

      cadenceEls.forEach((el) => {
        el.textContent = format === 'private' ? el.dataset.privateText : el.dataset.groupText;
      });
    });
  });

  // Demo Modal handling
  const modal = document.getElementById('demoModal');
  const openButtons = document.querySelectorAll('[data-open-modal="demoModal"]');
  const closeButtons = document.querySelectorAll('[data-close-modal]');
  const demoProgramSelect = document.getElementById('demoProgram');
  const demoFeedback = document.getElementById('demoFeedback');
  let lastFocusedElement = null;

  const openModal = (programName) => {
    if (!modal) return;
    lastFocusedElement = document.activeElement;
    if (programName && demoProgramSelect) {
      demoProgramSelect.value = programName;
    }
    if (demoFeedback) {
      demoFeedback.textContent = '';
      demoFeedback.className = 'form-feedback';
    }
    modal.hidden = false;
    modal.setAttribute('aria-hidden', 'false');
    requestAnimationFrame(() => modal.classList.add('open'));
    document.body.style.overflow = 'hidden';

    const firstInput = modal.querySelector('input');
    if (firstInput) setTimeout(() => firstInput.focus(), 120);
  };

  const closeModal = () => {
    if (!modal || modal.hidden) return;
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    setTimeout(() => {
      modal.hidden = true;
      if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
        lastFocusedElement.focus();
      }
    }, 220);
  };

  openButtons.forEach((btn) => {
    btn.addEventListener('click', () => openModal(btn.dataset.program));
  });

  closeButtons.forEach((btn) => btn.addEventListener('click', closeModal));

  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
  });

  // Google Sheets Web App URL (owned by skkanishkyk@gmail.com)
  // Follow SETUP-GOOGLE-SHEET.md to paste your deployed Apps Script /exec URL below.
  const GOOGLE_SHEET_ENDPOINT = 'https://script.google.com/macros/s/AKfycbxfYUFA7fjV9BaZIrhcgcTzeOnIObEZQqX_BAlzdipQn5igXfa9R5Gu50XvBepd0gKkKw/exec';
  const isSheetConfigured = () =>
    GOOGLE_SHEET_ENDPOINT.startsWith('https://script.google.com/macros/s/');

  // Form validation helpers
  const isValidGmail = (email) => /^[a-zA-Z0-9._%+-]+@gmail\.com$/i.test(email.trim());

  const getDigitRuleText = (country) =>
    country.min === country.max
      ? `exactly ${country.min} digits`
      : `${country.min}–${country.max} digits`;

  // Initialize searchable country-flag phone picker with strict digits-only & per-country length enforcement
  const COUNTRIES = Array.isArray(window.WORLD_COUNTRIES) && window.WORLD_COUNTRIES.length
    ? window.WORLD_COUNTRIES
    : [{ code: 'in', name: 'India', dial: '+91', min: 10, max: 10, example: '9876543210' }];

  const defaultCountry = COUNTRIES.find((c) => c.code === 'in') || COUNTRIES[0];
  const flagUrl = (code) => `https://flagcdn.com/w40/${code}.png`;

  const initPhonePicker = (wrapper, hintEl) => {
    if (!wrapper) return null;

    const trigger = wrapper.querySelector('.country-trigger');
    const flagImg = wrapper.querySelector('.country-flag');
    const dialSpan = wrapper.querySelector('.country-dial');
    const phoneInput = wrapper.querySelector('input[type="tel"]');
    const dropdown = wrapper.querySelector('.country-dropdown');
    const searchInput = wrapper.querySelector('.country-search');
    const listEl = wrapper.querySelector('.country-list');

    let selected = defaultCountry;

    const renderHint = (showError = false) => {
      if (!hintEl) return;
      const len = phoneInput.value.length;
      const ruleText = getDigitRuleText(selected);
      const countText = selected.min === selected.max ? `(${len}/${selected.max})` : `(${len} entered)`;
      const valid = len >= selected.min && len <= selected.max;

      wrapper.classList.remove('is-valid', 'is-invalid');
      hintEl.classList.remove('valid', 'error');

      if (len === 0 && !showError) {
        hintEl.textContent = `${selected.name} (${selected.dial}): enter ${ruleText} ${countText}`;
      } else if (valid) {
        wrapper.classList.add('is-valid');
        hintEl.classList.add('valid');
        hintEl.textContent = `Valid ${selected.name} number ${countText}`;
      } else {
        if (showError || len > 0) {
          wrapper.classList.add('is-invalid');
          hintEl.classList.add('error');
        }
        hintEl.textContent = `${selected.name} (${selected.dial}): enter ${ruleText} ${countText}`;
      }
    };

    const setCountry = (country) => {
      selected = country;
      flagImg.src = flagUrl(country.code);
      flagImg.alt = `${country.name} flag`;
      dialSpan.textContent = country.dial;
      phoneInput.placeholder = country.example || '9'.repeat(country.min);
      phoneInput.maxLength = country.max;
      if (phoneInput.value.length > country.max) {
        phoneInput.value = phoneInput.value.slice(0, country.max);
      }
      renderHint(false);
    };

    const closeDropdown = () => {
      dropdown.hidden = true;
      trigger.setAttribute('aria-expanded', 'false');
    };

    const renderList = (query = '') => {
      const q = query.trim().toLowerCase();
      const matches = q
        ? COUNTRIES.filter(
            (c) =>
              c.name.toLowerCase().includes(q) ||
              c.dial.includes(q) ||
              c.code.toLowerCase() === q
          )
        : COUNTRIES;

      listEl.innerHTML = '';

      if (!matches.length) {
        const empty = document.createElement('li');
        empty.className = 'country-empty';
        empty.textContent = 'No matching country found';
        listEl.appendChild(empty);
        return;
      }

      const fragment = document.createDocumentFragment();
      matches.forEach((country) => {
        const li = document.createElement('li');
        li.setAttribute('role', 'option');
        li.setAttribute('aria-selected', String(country.code === selected.code));

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'country-option' + (country.code === selected.code ? ' selected' : '');

        const img = document.createElement('img');
        img.className = 'country-flag';
        img.src = flagUrl(country.code);
        img.alt = '';
        img.width = 22;
        img.height = 15;
        img.loading = 'lazy';
        img.addEventListener('error', () => {
          const fallback = document.createElement('span');
          fallback.className = 'country-flag-fallback';
          fallback.textContent = country.code.toUpperCase();
          img.replaceWith(fallback);
        });

        const nameSpan = document.createElement('span');
        nameSpan.className = 'country-option-name';
        nameSpan.textContent = country.name;

        const dialEl = document.createElement('span');
        dialEl.className = 'country-option-dial';
        dialEl.textContent = country.dial;

        btn.append(img, nameSpan, dialEl);
        btn.addEventListener('click', () => {
          setCountry(country);
          closeDropdown();
          phoneInput.focus();
        });

        li.appendChild(btn);
        fragment.appendChild(li);
      });

      listEl.appendChild(fragment);
    };

    trigger.addEventListener('click', (e) => {
      e.stopPropagation();
      const willOpen = dropdown.hidden;
      document.querySelectorAll('.country-dropdown:not([hidden])').forEach((dd) => {
        dd.hidden = true;
        dd.closest('.phone-field')?.querySelector('.country-trigger')?.setAttribute('aria-expanded', 'false');
      });
      if (willOpen) {
        dropdown.hidden = false;
        trigger.setAttribute('aria-expanded', 'true');
        searchInput.value = '';
        renderList('');
        setTimeout(() => {
          searchInput.focus();
          listEl.querySelector('.selected')?.scrollIntoView({ block: 'nearest' });
        }, 20);
      }
    });

    searchInput.addEventListener('input', () => renderList(searchInput.value));
    searchInput.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        closeDropdown();
        trigger.focus();
      }
    });

    dropdown.addEventListener('click', (e) => e.stopPropagation());

    document.addEventListener('click', (e) => {
      if (!wrapper.contains(e.target)) closeDropdown();
    });

    // Strict digits-only enforcement on keydown
    phoneInput.addEventListener('keydown', (e) => {
      const allowedKeys = ['Backspace', 'Delete', 'Tab', 'ArrowLeft', 'ArrowRight', 'Home', 'End', 'Enter'];
      if (allowedKeys.includes(e.key) || e.ctrlKey || e.metaKey) return;
      if (!/^\d$/.test(e.key)) {
        e.preventDefault();
      }
    });

    // Strip non-digits on input (handles paste, autofill, mobile IME)
    phoneInput.addEventListener('input', () => {
      const digitsOnly = phoneInput.value.replace(/\D/g, '').slice(0, selected.max);
      if (phoneInput.value !== digitsOnly) {
        phoneInput.value = digitsOnly;
      }
      renderHint(false);
    });

    flagImg.addEventListener('error', () => {
      flagImg.style.display = 'none';
    });

    setCountry(defaultCountry);

    return {
      isValid: () => {
        const len = phoneInput.value.length;
        return /^\d+$/.test(phoneInput.value) && len >= selected.min && len <= selected.max;
      },
      getFormatted: () => `${selected.dial} ${phoneInput.value}`,
      getCountry: () => selected,
      showError: () => renderHint(true),
      reset: () => {
        phoneInput.value = '';
        setCountry(defaultCountry);
        closeDropdown();
      },
    };
  };

  // Live Gmail-only validation feedback
  const bindGmailFeedback = (emailInput, hintEl) => {
    if (!emailInput || !hintEl) return;
    const update = (forceError = false) => {
      const val = emailInput.value.trim();
      emailInput.classList.remove('is-valid', 'is-invalid');
      hintEl.classList.remove('valid', 'error');

      if (!val && !forceError) {
        hintEl.textContent = 'Must end with @gmail.com';
      } else if (isValidGmail(val)) {
        emailInput.classList.add('is-valid');
        hintEl.classList.add('valid');
        hintEl.textContent = 'Valid Gmail address';
      } else {
        emailInput.classList.add('is-invalid');
        hintEl.classList.add('error');
        hintEl.textContent = 'Only Gmail addresses ending in @gmail.com are accepted.';
      }
    };
    emailInput.addEventListener('input', () => update(false));
    emailInput.addEventListener('blur', () => {
      if (emailInput.value.trim()) update(true);
    });
    return {
      showError: () => update(true),
      reset: () => {
        emailInput.classList.remove('is-valid', 'is-invalid');
        hintEl.classList.remove('valid', 'error');
        hintEl.textContent = 'Must end with @gmail.com';
      },
    };
  };

  const demoPhonePicker = initPhonePicker(
    document.querySelector('[data-phone-picker="demo"]'),
    document.getElementById('demoPhoneHint')
  );
  const contactPhonePicker = initPhonePicker(
    document.querySelector('[data-phone-picker="contact"]'),
    document.getElementById('contactPhoneHint')
  );

  // Shared helper to send form data to Google Sheet (exportable as Excel .xlsx)
  const submitFormToSheet = async ({ payload, formEl, feedbackEl, submitBtn, defaultLabel, successMessage, onSuccess }) => {
    if (!isSheetConfigured()) {
      feedbackEl.className = 'form-feedback error';
      feedbackEl.textContent =
        'Google Sheet endpoint is not connected yet. Open SETUP-GOOGLE-SHEET.md, deploy google-apps-script.js under skkanishkyk@gmail.com, and paste the /exec URL into script.js.';
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = 'Submitting...';
    feedbackEl.className = 'form-feedback';
    feedbackEl.textContent = '';

    try {
      const body = new URLSearchParams(payload);
      await fetch(GOOGLE_SHEET_ENDPOINT, {
        method: 'POST',
        mode: 'no-cors',
        body,
      });

      feedbackEl.className = 'form-feedback success';
      feedbackEl.textContent = successMessage;
      formEl.reset();
      if (typeof onSuccess === 'function') onSuccess();
    } catch {
      feedbackEl.className = 'form-feedback error';
      feedbackEl.textContent = 'Could not submit right now. Please check your internet connection and try again.';
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = defaultLabel;
    }
  };

  // Modal demo booking submit
  const demoForm = document.getElementById('demoForm');
  const demoGmailUI = demoForm
    ? bindGmailFeedback(demoForm.elements.email, document.getElementById('demoEmailHint'))
    : null;

  if (demoForm && demoFeedback) {
    const demoSubmitBtn = demoForm.querySelector('.btn-submit');
    demoForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = demoForm.elements.name.value.trim();
      const age = demoForm.elements.age.value.trim();
      const email = demoForm.elements.email.value.trim();
      const program = demoForm.elements.program.value;

      if (!name || !age) {
        demoFeedback.className = 'form-feedback error';
        demoFeedback.textContent = 'Please enter a valid student name and age.';
        return;
      }

      if (!demoPhonePicker || !demoPhonePicker.isValid()) {
        const c = demoPhonePicker ? demoPhonePicker.getCountry() : defaultCountry;
        demoPhonePicker?.showError();
        demoFeedback.className = 'form-feedback error';
        demoFeedback.textContent = `Please enter a valid ${c.name} (${c.dial}) phone number with ${getDigitRuleText(c)} (digits only).`;
        demoForm.elements.phone.focus();
        return;
      }

      if (!isValidGmail(email)) {
        demoGmailUI?.showError();
        demoFeedback.className = 'form-feedback error';
        demoFeedback.textContent = 'Please enter a valid Gmail address ending with @gmail.com.';
        demoForm.elements.email.focus();
        return;
      }

      const fullPhone = demoPhonePicker.getFormatted();

      await submitFormToSheet({
        payload: {
          formType: 'Free Demo Booking',
          name,
          age,
          phone: fullPhone,
          email,
          program,
          message: '',
          sourceUrl: window.location.href,
        },
        formEl: demoForm,
        feedbackEl: demoFeedback,
        submitBtn: demoSubmitBtn,
        defaultLabel: 'Confirm Free Demo Request',
        successMessage: `Demo request saved for ${name} (${program}). We'll contact you at ${fullPhone} / ${email} within 24 hours!`,
        onSuccess: () => {
          demoPhonePicker.reset();
          demoGmailUI?.reset();
        },
      });
    });
  }

  // Contact form submit
  const contactForm = document.getElementById('contactForm');
  const contactFeedback = document.getElementById('contactFeedback');
  const contactGmailUI = contactForm
    ? bindGmailFeedback(contactForm.elements.email, document.getElementById('contactEmailHint'))
    : null;

  if (contactForm && contactFeedback) {
    const contactSubmitBtn = contactForm.querySelector('.btn-submit');
    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = contactForm.elements.name.value.trim();
      const email = contactForm.elements.email.value.trim();
      const age = contactForm.elements.age.value;
      const program = contactForm.elements.program.value;
      const message = contactForm.elements.message.value.trim();

      if (!name) {
        contactFeedback.className = 'form-feedback error';
        contactFeedback.textContent = 'Please provide your name.';
        contactForm.elements.name.focus();
        return;
      }

      if (!contactPhonePicker || !contactPhonePicker.isValid()) {
        const c = contactPhonePicker ? contactPhonePicker.getCountry() : defaultCountry;
        contactPhonePicker?.showError();
        contactFeedback.className = 'form-feedback error';
        contactFeedback.textContent = `Please enter a valid ${c.name} (${c.dial}) phone number with ${getDigitRuleText(c)} (digits only).`;
        contactForm.elements.phone.focus();
        return;
      }

      if (!isValidGmail(email)) {
        contactGmailUI?.showError();
        contactFeedback.className = 'form-feedback error';
        contactFeedback.textContent = 'Please enter a valid Gmail address ending with @gmail.com.';
        contactForm.elements.email.focus();
        return;
      }

      const fullPhone = contactPhonePicker.getFormatted();

      await submitFormToSheet({
        payload: {
          formType: 'Contact Inquiry',
          name,
          age,
          phone: fullPhone,
          email,
          program,
          message,
          sourceUrl: window.location.href,
        },
        formEl: contactForm,
        feedbackEl: contactFeedback,
        submitBtn: contactSubmitBtn,
        defaultLabel: 'Send Inquiry',
        successMessage: `Thanks, ${name}! Your inquiry has been saved. Our team will reach out to ${fullPhone} / ${email} within 24 hours.`,
        onSuccess: () => {
          contactPhonePicker.reset();
          contactGmailUI?.reset();
        },
      });
    });
  }

  // Full-page showcase video controls & visibility playback
  const showcaseVideo = document.getElementById('showcaseVideo');
  const videoPlayBtn = document.getElementById('videoPlayBtn');
  const videoMuteBtn = document.getElementById('videoMuteBtn');
  const videoMuteLabel = document.getElementById('videoMuteLabel');

  if (showcaseVideo) {
    const iconPause = videoPlayBtn?.querySelector('.icon-pause');
    const iconPlay = videoPlayBtn?.querySelector('.icon-play');
    const iconMuted = videoMuteBtn?.querySelector('.icon-muted');
    const iconUnmuted = videoMuteBtn?.querySelector('.icon-unmuted');
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let userPaused = prefersReducedMotion;

    const syncPlayUI = () => {
      const paused = showcaseVideo.paused;
      if (iconPause) iconPause.hidden = paused;
      if (iconPlay) iconPlay.hidden = !paused;
      if (videoPlayBtn) {
        videoPlayBtn.setAttribute('aria-label', paused ? 'Play video' : 'Pause video');
        videoPlayBtn.setAttribute('aria-pressed', String(paused));
      }
    };

    const syncMuteUI = () => {
      const muted = showcaseVideo.muted;
      if (iconMuted) iconMuted.hidden = !muted;
      if (iconUnmuted) iconUnmuted.hidden = muted;
      if (videoMuteLabel) videoMuteLabel.textContent = muted ? 'Unmute' : 'Mute';
      if (videoMuteBtn) {
        videoMuteBtn.setAttribute('aria-label', muted ? 'Unmute video' : 'Mute video');
        videoMuteBtn.setAttribute('aria-pressed', String(muted));
      }
    };

    const togglePlay = () => {
      if (showcaseVideo.paused) {
        userPaused = false;
        showcaseVideo.play().catch(() => {});
      } else {
        userPaused = true;
        showcaseVideo.pause();
      }
    };

    if (prefersReducedMotion) {
      showcaseVideo.pause();
    }

    showcaseVideo.addEventListener('play', syncPlayUI);
    showcaseVideo.addEventListener('pause', syncPlayUI);
    showcaseVideo.addEventListener('volumechange', syncMuteUI);
    showcaseVideo.addEventListener('click', togglePlay);

    if (videoPlayBtn) videoPlayBtn.addEventListener('click', togglePlay);
    if (videoMuteBtn) {
      videoMuteBtn.addEventListener('click', () => {
        showcaseVideo.muted = !showcaseVideo.muted;
        if (!showcaseVideo.muted && showcaseVideo.paused) {
          userPaused = false;
          showcaseVideo.play().catch(() => {});
        }
        syncMuteUI();
      });
    }

    if ('IntersectionObserver' in window) {
      const videoObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting && !userPaused) {
              showcaseVideo.play().catch(() => {});
            } else if (!entry.isIntersecting && !showcaseVideo.paused) {
              showcaseVideo.pause();
            }
          });
        },
        { threshold: 0.2 }
      );
      videoObserver.observe(showcaseVideo);
    }

    syncPlayUI();
    syncMuteUI();
  }

  // Classroom screenshot lightbox
  const lightbox = document.getElementById('imageLightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const lightboxClose = document.getElementById('lightboxClose');
  const lightboxTriggers = document.querySelectorAll('[data-lightbox]');

  const closeLightbox = () => {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    lightbox.setAttribute('aria-hidden', 'true');
    if (lightboxImg) lightboxImg.src = '';
    document.body.style.overflow = '';
  };

  if (lightbox && lightboxImg && lightboxTriggers.length) {
    lightboxTriggers.forEach((btn) => {
      btn.addEventListener('click', () => {
        lightboxImg.src = btn.dataset.lightbox;
        lightboxImg.alt = btn.dataset.caption || 'Classroom screenshot preview';
        if (lightboxCaption) lightboxCaption.textContent = btn.dataset.caption || '';
        lightbox.hidden = false;
        lightbox.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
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
})();
