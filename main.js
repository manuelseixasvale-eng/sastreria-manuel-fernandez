/* ============================================================
   SASTRERÍA MANUEL FERNÁNDEZ — main.js
   Scroll reveals · Nav behavior · Load choreography · Marquee
   ============================================================ */

(function () {
  'use strict';

  /* ----------------------------------------------------------
     1. PAGE LOAD CHOREOGRAPHY
     Staggered class toggling with setTimeout
  ---------------------------------------------------------- */
  const loadItems = document.querySelectorAll('.load-hidden');

  function runLoadSequence() {
    loadItems.forEach(function (el) {
      const delay = parseFloat(el.dataset.loadDelay || 0) * 1000;
      setTimeout(function () {
        el.classList.add('load-ready');
      }, delay);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', runLoadSequence);
  } else {
    // Small buffer so paint happens before transitions
    setTimeout(runLoadSequence, 50);
  }

  /* ----------------------------------------------------------
     2. NAVIGATION — scroll background + active link
  ---------------------------------------------------------- */
  const nav = document.querySelector('.nav');

  function updateNav() {
    if (!nav) return;
    if (window.scrollY > 40) {
      nav.classList.add('nav--scrolled');
    } else {
      nav.classList.remove('nav--scrolled');
    }
  }

  window.addEventListener('scroll', updateNav, { passive: true });
  updateNav();

  // Active link based on current page
  const currentPage = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav__link').forEach(function (link) {
    const href = link.getAttribute('href') || '';
    const linkPage = href.split('/').pop();
    if (
      linkPage === currentPage ||
      (currentPage === '' && linkPage === 'index.html') ||
      (currentPage === 'index.html' && href === '#') ||
      href === currentPage
    ) {
      link.classList.add('active');
    }
  });

  /* ----------------------------------------------------------
     3. MOBILE NAV HAMBURGER
  ---------------------------------------------------------- */
  const hamburger = document.querySelector('.nav__hamburger');
  const navLinks = document.querySelector('.nav__links');

  if (hamburger && navLinks) {
    hamburger.addEventListener('click', function () {
      const isOpen = navLinks.classList.toggle('open');
      const bars = hamburger.querySelectorAll('span');
      if (isOpen) {
        bars[0].style.transform = 'rotate(45deg) translate(4px, 4px)';
        bars[1].style.opacity = '0';
        bars[2].style.transform = 'rotate(-45deg) translate(4px, -4px)';
      } else {
        bars[0].style.transform = '';
        bars[1].style.opacity = '';
        bars[2].style.transform = '';
      }
    });

    // Close on nav link click (mobile)
    navLinks.querySelectorAll('.nav__link').forEach(function (link) {
      link.addEventListener('click', function () {
        navLinks.classList.remove('open');
        const bars = hamburger.querySelectorAll('span');
        bars[0].style.transform = '';
        bars[1].style.opacity = '';
        bars[2].style.transform = '';
      });
    });
  }

  /* ----------------------------------------------------------
     4. INTERSECTION OBSERVER — scroll reveals
     translateY(30px) → 0, opacity 0 → 1, 80ms stagger
  ---------------------------------------------------------- */
  const revealElements = document.querySelectorAll('.reveal');

  if (revealElements.length > 0 && 'IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            const el = entry.target;
            const staggerGroup = el.closest('[data-stagger]');

            if (staggerGroup && !staggerGroup._staggered) {
              // Stagger siblings within the same group
              staggerGroup._staggered = true;
              const siblings = staggerGroup.querySelectorAll('.reveal');
              siblings.forEach(function (sibling, i) {
                setTimeout(function () {
                  sibling.classList.add('reveal--visible');
                }, i * 80);
              });
            } else {
              el.classList.add('reveal--visible');
            }

            revealObserver.unobserve(el);
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: '0px 0px -40px 0px'
      }
    );

    revealElements.forEach(function (el) {
      revealObserver.observe(el);
    });
  } else {
    // Fallback: show all immediately
    revealElements.forEach(function (el) {
      el.classList.add('reveal--visible');
    });
  }

  /* ----------------------------------------------------------
     5. MARQUEE — pause on hover (CSS handles animation)
        JS adds pause-on-hover via class toggling
  ---------------------------------------------------------- */
  const marqueeStrip = document.querySelector('.marquee-strip');
  // CSS :hover already handles pause via animation-play-state
  // This JS adds keyboard accessibility
  if (marqueeStrip) {
    marqueeStrip.setAttribute('role', 'marquee');
    marqueeStrip.setAttribute('aria-label', 'Sastrería Manuel Fernández — trajes a medida desde 1978');
  }

  /* ----------------------------------------------------------
     6. SMOOTH SCROLL for anchor links
  ---------------------------------------------------------- */
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        e.preventDefault();
        const navH = nav ? nav.offsetHeight : 80;
        const top = target.getBoundingClientRect().top + window.scrollY - navH;
        window.scrollTo({ top: top, behavior: 'smooth' });
      }
    });
  });

  /* ----------------------------------------------------------
     7. SCROLL ARROW — click scrolls to first section
  ---------------------------------------------------------- */
  const scrollArrow = document.querySelector('.hero__scroll');
  if (scrollArrow) {
    scrollArrow.addEventListener('click', function () {
      const firstSection = document.querySelector('.hero + *') ||
                            document.querySelector('main > *:not(.hero)') ||
                            document.querySelector('.marquee-strip');
      if (firstSection) {
        const top = firstSection.getBoundingClientRect().top + window.scrollY;
        window.scrollTo({ top: top, behavior: 'smooth' });
      }
    });
  }

  /* ----------------------------------------------------------
     8. FORM — basic prevent-default + visual feedback
  ---------------------------------------------------------- */
  const contactForm = document.querySelector('.contact-form__form');
  if (contactForm) {
    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();
      const btn = contactForm.querySelector('.btn--gold');
      const originalText = btn ? btn.querySelector('span').textContent : '';

      if (btn) {
        btn.querySelector('span').textContent = 'ENVIANDO...';
        btn.style.opacity = '0.7';
        btn.style.pointerEvents = 'none';

        setTimeout(function () {
          btn.querySelector('span').textContent = 'MENSAJE ENVIADO ✓';
          btn.style.opacity = '1';

          setTimeout(function () {
            btn.querySelector('span').textContent = originalText;
            btn.style.pointerEvents = '';
            contactForm.reset();
          }, 3000);
        }, 1200);
      }
    });
  }

  /* ----------------------------------------------------------
     9. HERO RULE ANIMATION
     Adds --visible class to rules after the load sequence
  ---------------------------------------------------------- */
  const ruleTop = document.getElementById('ruleTop');
  const ruleBottom = document.getElementById('ruleBottom');

  if (ruleTop) {
    setTimeout(function () {
      ruleTop.classList.add('hero-editorial__rule--visible');
    }, 700);
  }

  if (ruleBottom) {
    setTimeout(function () {
      ruleBottom.classList.add('hero-editorial__rule--visible');
    }, 1100);
  }

})();

// ── Blind-Wipe Photo Reveal ──────────────────────────────
var revealPhotoObserver = new IntersectionObserver(
  function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        setTimeout(function () {
          entry.target.classList.add('photo-reveal--revealed');
        }, 100);
        revealPhotoObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.15 }
);

document.querySelectorAll('.photo-reveal').forEach(function (el) {
  revealPhotoObserver.observe(el);
});

// ── Parallax on Hero Photo ────────────────────────────────
var heroPhoto = document.querySelector('.hero-split__right img');
var prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
var mobileBreak = window.matchMedia('(max-width: 768px)');

if (heroPhoto && !prefersReducedMotion.matches) {
  var ticking = false;
  var onScroll = function () {
    if (!ticking && !mobileBreak.matches) {
      requestAnimationFrame(function () {
        var scrollY = window.scrollY;
        heroPhoto.style.transform = 'translateY(' + (scrollY * 0.4) + 'px)';
        ticking = false;
      });
      ticking = true;
    }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
}
