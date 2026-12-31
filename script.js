/**
 * SHORESTEP - Interactions
 * - Sticky header state
 * - Mobile navigation
 * - Smooth in-page scrolling with header offset
 * - Scroll reveal animations
 * - Product quick-view modal
 * - Wishlist toggles (visual)
 * - Demo newsletter + contact forms
 * - Footer year
 */
(function () {
  'use strict';

  const header = document.getElementById('site-header');
  const menuToggle = document.getElementById('menu-toggle');
  const mainNav = document.getElementById('main-nav');
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));

  /* ---------- Header scroll state ---------- */
  function updateHeader() {
    if (!header) return;
    const scrolled = window.scrollY > 20;
    header.classList.toggle('scrolled', scrolled);
  }

  window.addEventListener('scroll', updateHeader, { passive: true });
  window.addEventListener('load', updateHeader);
  updateHeader();

  /* ---------- Mobile menu ---------- */
  function openMenu() {
    if (!mainNav || !menuToggle) return;
    mainNav.classList.add('open');
    menuToggle.classList.add('active');
    menuToggle.setAttribute('aria-expanded', 'true');
    menuToggle.setAttribute('aria-label', 'Close menu');
    header.classList.add('menu-open');
    document.body.classList.add('nav-open');
  }

  function closeMenu() {
    if (!mainNav || !menuToggle) return;
    mainNav.classList.remove('open');
    menuToggle.classList.remove('active');
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Open menu');
    header.classList.remove('menu-open');
    document.body.classList.remove('nav-open');
  }

  if (menuToggle) {
    menuToggle.addEventListener('click', function () {
      const isOpen = mainNav.classList.contains('open');
      if (isOpen) closeMenu();
      else openMenu();
    });
  }

  // Close menu when clicking outside
  document.addEventListener('click', function (e) {
    if (!mainNav || !menuToggle) return;
    const isOpen = mainNav.classList.contains('open');
    if (!isOpen) return;
    if (header.contains(e.target)) return;
    closeMenu();
  });

  // Close menu on Escape
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      const modalOpen = document.getElementById('product-modal')?.classList.contains('open');
      if (modalOpen) {
        closeModal();
        return;
      }
      if (mainNav && mainNav.classList.contains('open')) {
        closeMenu();
        menuToggle.focus();
      }
    }
  });

  // Reset menu on desktop resize
  let resizeTimer;
  window.addEventListener('resize', function () {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(function () {
      if (window.innerWidth > 980) {
        closeMenu();
      }
    }, 100);
  });

  /* ---------- Smooth anchor scrolling ---------- */
  function getHeaderOffset() {
    if (!header) return 0;
    return header.offsetHeight + 20;
  }

  function smoothScrollTo(target) {
    const el = typeof target === 'string' ? document.querySelector(target) : target;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY - getHeaderOffset();
    window.scrollTo({
      top: Math.max(top, 0),
      behavior: 'smooth'
    });
  }

  document.addEventListener('click', function (e) {
    const link = e.target.closest('a[href^="#"]');
    if (!link) return;
    const href = link.getAttribute('href');
    if (!href || href === '#') return;
    const target = document.querySelector(href);
    if (!target) return;

    e.preventDefault();
    closeMenu();
    smoothScrollTo(target);

    // Update hash without jump
    history.pushState(null, '', href);
  });

  /* ---------- Active nav link on scroll ---------- */
  const sections = Array.from(document.querySelectorAll('section[id]'));
  function updateActiveLink() {
    const offset = getHeaderOffset() + 120;
    let currentId = '';
    sections.forEach(function (section) {
      const top = section.offsetTop - offset;
      const bottom = top + section.offsetHeight;
      if (window.scrollY >= top && window.scrollY < bottom) {
        currentId = section.id;
      }
    });
    navLinks.forEach(function (link) {
      const href = link.getAttribute('href');
      const isActive = href === '#' + currentId;
      link.classList.toggle('active', isActive);
    });
  }
  window.addEventListener('scroll', updateActiveLink, { passive: true });
  updateActiveLink();

  /* ---------- Scroll reveal ---------- */
  const revealTargets = [
    '.section-heading',
    '.product-card',
    '.why-card',
    '.vibe-card',
    '.review-card',
    '.story-media',
    '.story-content',
    '.feel-content',
    '.feel-media',
    '.contact-card',
    '.contact-form-wrap',
    '.newsletter-content',
    '.newsletter-perks',
    '.collection-note',
    '.benefit-item'
  ];

  const revealElements = Array.from(document.querySelectorAll(revealTargets.join(',')));
  revealElements.forEach(function (el, index) {
    el.classList.add('reveal');
  });

  function revealIfInView() {
    const windowH = window.innerHeight;
    revealElements.forEach(function (el) {
      if (el.classList.contains('is-visible')) return;
      const rect = el.getBoundingClientRect();
      if (rect.top < windowH - 60) {
        el.classList.add('is-visible');
      }
    });
  }

  // Stagger product cards within the grid
  document.querySelectorAll('.product-grid, .why-grid, .reviews-grid, .vibe-grid, .benefits-list').forEach(function (grid) {
    const children = Array.from(grid.children);
    children.forEach(function (child, i) {
      child.style.transitionDelay = (i % 5) * 0.06 + 's';
    });
  });

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

    revealElements.forEach(function (el) { observer.observe(el); });
  } else {
    revealIfInView();
    window.addEventListener('scroll', revealIfInView, { passive: true });
  }

  /* ---------- Wishlist (visual demo) ---------- */
  function toggleWishButton(btn) {
    const pressed = btn.getAttribute('aria-pressed') === 'true';
    btn.setAttribute('aria-pressed', String(!pressed));
    btn.classList.toggle('active', !pressed);

    // Sync modal wishlist if it matches
    const card = btn.closest('.product-card');
    if (card) {
      const name = card.querySelector('.product-name')?.textContent.trim();
      syncModalWishlist(name, !pressed);
    }
  }

  function syncModalWishlist(productName, isActive) {
    const modal = document.getElementById('product-modal');
    const modalWishlist = document.getElementById('modal-wishlist');
    if (!modal || !modalWishlist) return;
    if (modal.dataset.productName === productName) {
      modalWishlist.setAttribute('aria-pressed', String(isActive));
      modalWishlist.classList.toggle('active', isActive);
      modalWishlist.querySelector('span').textContent = isActive ? 'Saved to wishlist' : 'Save to wishlist';
    }
  }

  document.addEventListener('click', function (e) {
    const wishBtn = e.target.closest('.product-wish');
    if (wishBtn) {
      e.preventDefault();
      e.stopPropagation();
      toggleWishButton(wishBtn);
    }
  });

  /* ---------- Product Quick View Modal ---------- */
  const modal = document.getElementById('product-modal');
  const modalBackdrop = document.getElementById('modal-backdrop');
  const modalClose = document.getElementById('modal-close');
  const modalImg = document.getElementById('modal-img');
  const modalCategory = document.getElementById('modal-category');
  const modalTitle = document.getElementById('modal-title');
  const modalPrice = document.getElementById('modal-price');
  const modalDesc = document.getElementById('modal-desc');
  const modalWishlist = document.getElementById('modal-wishlist');
  const modalInquire = document.getElementById('modal-inquire');

  let lastFocusedBeforeModal = null;

  function getProductData(card) {
    return {
      name: card.querySelector('.product-name')?.textContent.trim() || '',
      category: card.querySelector('.product-category')?.textContent.trim() || '',
      price: card.querySelector('.product-price')?.textContent.trim() || '',
      desc: card.querySelector('.product-desc')?.textContent.trim() || '',
      img: card.querySelector('.product-media img')?.getAttribute('src') || '',
      alt: card.querySelector('.product-media img')?.getAttribute('alt') || '',
      wished: card.querySelector('.product-wish')?.getAttribute('aria-pressed') === 'true'
    };
  }

  function openModal(card) {
    if (!modal) return;
    const data = getProductData(card);
    lastFocusedBeforeModal = document.activeElement;

    modalImg.src = data.img;
    modalImg.alt = data.alt;
    modalCategory.textContent = data.category;
    modalTitle.textContent = data.name;
    modalPrice.textContent = data.price;
    modalDesc.textContent = data.desc;
    modal.dataset.productName = data.name;

    modalWishlist.setAttribute('aria-pressed', String(data.wished));
    modalWishlist.classList.toggle('active', data.wished);
    modalWishlist.querySelector('span').textContent = data.wished ? 'Saved to wishlist' : 'Save to wishlist';

    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';

    // Focus close button
    window.requestAnimationFrame(function () {
      modalClose.focus({ preventScroll: true });
    });
  }

  function closeModal() {
    if (!modal) return;
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    // Restore focus
    if (lastFocusedBeforeModal && typeof lastFocusedBeforeModal.focus === 'function') {
      lastFocusedBeforeModal.focus({ preventScroll: true });
    }
  }

  // Open modal on product media / quick view click
  document.addEventListener('click', function (e) {
    const quick = e.target.closest('.product-quick');
    const media = e.target.closest('.product-media');
    const wish = e.target.closest('.product-wish');

    if (quick) {
      e.preventDefault();
      const card = quick.closest('.product-card');
      if (card) openModal(card);
      return;
    }

    // Clicking the image/overlay (but not wishlist) opens modal
    if (media && !wish) {
      const card = media.closest('.product-card');
      if (card) openModal(card);
    }
  });

  // Keyboard activation for product cards
  document.querySelectorAll('.product-media').forEach(function (media) {
    media.setAttribute('tabindex', '0');
    media.setAttribute('role', 'button');
    media.setAttribute('aria-label', 'View product details');
    media.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        const wish = e.target.closest('.product-wish');
        if (wish) return;
        e.preventDefault();
        const card = media.closest('.product-card');
        if (card) openModal(card);
      }
    });
  });

  if (modalBackdrop) modalBackdrop.addEventListener('click', closeModal);
  if (modalClose) modalClose.addEventListener('click', closeModal);

  // Inquire button closes modal then scrolls
  if (modalInquire) {
    modalInquire.addEventListener('click', function (e) {
      e.preventDefault();
      const name = modal.dataset.productName || 'this pair';
      closeModal();
      const contact = document.getElementById('contact');
      if (contact) {
        smoothScrollTo(contact);
        history.pushState(null, '', '#contact');
      }
      // Pre-fill subject/message hint
      const subject = document.getElementById('subject');
      const message = document.getElementById('message');
      if (subject) subject.value = 'order';
      if (message && !message.value.trim()) {
        message.value = "Hi ShoreStep! I'd love to know more about " + name + " (sizing/availability).";
        message.focus({ preventScroll: true });
      }
    });
  }

  // Modal wishlist button
  if (modalWishlist) {
    modalWishlist.addEventListener('click', function () {
      const name = modal.dataset.productName;
      const isActive = modalWishlist.getAttribute('aria-pressed') === 'true';
      const next = !isActive;
      modalWishlist.setAttribute('aria-pressed', String(next));
      modalWishlist.classList.toggle('active', next);
      modalWishlist.querySelector('span').textContent = next ? 'Saved to wishlist' : 'Save to wishlist';

      // Sync the card button
      document.querySelectorAll('.product-card').forEach(function (card) {
        const cardName = card.querySelector('.product-name')?.textContent.trim();
        if (cardName === name) {
          const btn = card.querySelector('.product-wish');
          if (btn) {
            btn.setAttribute('aria-pressed', String(next));
            btn.classList.toggle('active', next);
          }
        }
      });
    });
  }

  // Trap focus inside modal
  document.addEventListener('keydown', function (e) {
    if (!modal || !modal.classList.contains('open')) return;
    if (e.key !== 'Tab') return;

    const focusable = modal.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
    const focusableList = Array.from(focusable).filter(function (el) {
      return !el.disabled && el.offsetParent !== null;
    });
    if (focusableList.length === 0) return;

    const first = focusableList[0];
    const last = focusableList[focusableList.length - 1];

    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  });

  /* ---------- Newsletter form (demo) ---------- */
  const newsletterForm = document.getElementById('newsletter-form');
  const newsletterEmail = document.getElementById('newsletter-email');
  const newsletterNote = document.getElementById('newsletter-note');

  function isValidEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  }

  if (newsletterForm) {
    newsletterForm.addEventListener('submit', function (e) {
      e.preventDefault();
      const email = newsletterEmail.value.trim();

      newsletterEmail.classList.remove('error');
      newsletterNote.classList.remove('error', 'success');

      if (!email) {
        newsletterNote.textContent = 'Please enter your email address.';
        newsletterNote.classList.add('error');
        newsletterEmail.classList.add('error');
        newsletterEmail.focus();
        return;
      }
      if (!isValidEmail(email)) {
        newsletterNote.textContent = 'Please enter a valid email address (like you@example.com).';
        newsletterNote.classList.add('error');
        newsletterEmail.classList.add('error');
        newsletterEmail.focus();
        return;
      }

      newsletterNote.textContent = "Thanks! You're on the Shore List. We'll send sunny updates to " + email + ". (Demo confirmation)";
      newsletterNote.classList.add('success');
      newsletterForm.reset();
    });

    newsletterEmail.addEventListener('input', function () {
      newsletterEmail.classList.remove('error');
      newsletterNote.classList.remove('error');
      newsletterNote.textContent = 'No spam, ever. Just sunny updates and new drops.';
    });
  }

  /* ---------- Contact form (demo) ---------- */
  const contactForm = document.getElementById('contact-form');
  const contactNote = document.getElementById('contact-note');

  if (contactForm) {
    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();

      const name = document.getElementById('name');
      const email = document.getElementById('email');
      const subject = document.getElementById('subject');
      const message = document.getElementById('message');

      const fields = [name, email, message];
      fields.forEach(function (f) { f.classList.remove('error'); });
      contactNote.classList.remove('error', 'success');

      let firstInvalid = null;
      if (!name.value.trim()) { name.classList.add('error'); firstInvalid = firstInvalid || name; }
      if (!email.value.trim() || !isValidEmail(email.value.trim())) { email.classList.add('error'); firstInvalid = firstInvalid || email; }
      if (!message.value.trim()) { message.classList.add('error'); firstInvalid = firstInvalid || message; }

      if (firstInvalid) {
        contactNote.textContent = 'Please complete the highlighted fields with a valid email so we can get back to you.';
        contactNote.classList.add('error');
        firstInvalid.focus();
        return;
      }

      const subjectLabel = subject.options[subject.selectedIndex]?.text || 'General question';
      contactNote.textContent = "Thanks, " + name.value.trim().split(/\s+/)[0] + "! Your message (" + subjectLabel.toLowerCase() + ") has been received. We'll reply to " + email.value.trim() + " within 1-2 business days. (Demo confirmation)";
      contactNote.classList.add('success');
      contactForm.reset();
      subject.value = 'general';
    });

    ['name', 'email', 'message'].forEach(function (id) {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('input', function () {
        el.classList.remove('error');
        contactNote.classList.remove('error');
        if (contactNote.classList.contains('success')) return;
        contactNote.textContent = "This is a demo contact form. Your message will be shown as a confirmation here.";
      });
    });
  }

  /* ---------- Footer year ---------- */
  const yearEl = document.getElementById('footer-year');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  /* ---------- Page loader ---------- */
  const loader = document.getElementById('page-loader');
  function hideLoader() {
    if (!loader) return;
    // Small delay so the loader is perceptible and smooth
    setTimeout(function () {
      loader.classList.add('hidden');
      document.body.classList.remove('is-loading');
    }, 650);
  }

  // Ensure loader hides even if some assets hang
  window.addEventListener('load', hideLoader);
  setTimeout(hideLoader, 2600); // fallback

  // Mark loading state early
  document.body.classList.add('is-loading');

})();
