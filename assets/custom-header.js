// File: assets/custom-header.js
// No jQuery. Throttled scroll + state classes on <html>.

(() => {
    const root = document.documentElement;
    const header = document.querySelector('[data-custom-header]');
    if (!header) return;
  
    const navToggle = header.querySelector('[data-nav-toggle]');
    const mobileNav = header.querySelector('[data-mobile-nav]');
    const accountToggle = header.querySelector('[data-account-toggle]');
    const accountDropdown = header.querySelector('[data-account-dropdown]');
    const megaMenuTriggers = header.querySelectorAll('[data-mega-menu-trigger]');
    const navItems = header.querySelectorAll('[data-nav-item]');
    const mobileDropdownToggles = header.querySelectorAll('[data-mobile-dropdown-toggle]');
  
    const THRESHOLD = 8; // minimal movement before we react
    const ACTIVE_SCROLL_Y = 10; // when to mark header-active
    const DESKTOP_MIN = 768;
  
    let lastY = window.scrollY || 0;
    let ticking = false;
  
    const isDesktop = () => window.matchMedia(`(min-width:${DESKTOP_MIN}px)`).matches;

    const setExpanded = (btn, expanded) => {
      if (!btn) return;
      btn.setAttribute('aria-expanded', expanded ? 'true' : 'false');
    };
  
    const closeAccount = () => {
      root.classList.remove('account-open');
      setExpanded(accountToggle, false);
    };
  
    const openAccount = () => {
      root.classList.add('account-open');
      setExpanded(accountToggle, true);
      root.classList.add('header-active');
    };
  
    const toggleAccount = () => {
      if (root.classList.contains('account-open')) closeAccount();
      else openAccount();
    };
  
    const closeNav = () => {
      root.classList.remove('nav-open');
      setExpanded(navToggle, false);
    };
  
    const openNav = () => {
      root.classList.add('nav-open');
      setExpanded(navToggle, true);
      root.classList.add('header-active');
      // Avoid a "stuck" account dropdown when opening menu on mobile
      closeAccount();
    };
  
    const toggleNav = () => {
      if (root.classList.contains('nav-open')) closeNav();
      else openNav();
    };

    // Mega menu handlers
    const closeAllMegaMenus = () => {
      navItems.forEach(item => {
        item.removeAttribute('data-mega-open');
        const trigger = item.querySelector('[data-mega-menu-trigger]');
        if (trigger) setExpanded(trigger, false);
      });
    };

    const openMegaMenu = (item) => {
      closeAllMegaMenus();
      item.setAttribute('data-mega-open', '');
      const trigger = item.querySelector('[data-mega-menu-trigger]');
      if (trigger) setExpanded(trigger, true);
      root.classList.add('header-active');
    };

    const toggleMegaMenu = (item) => {
      if (item.hasAttribute('data-mega-open')) {
        closeAllMegaMenus();
      } else {
        openMegaMenu(item);
      }
    };

    // Mobile dropdown handlers
    const toggleMobileDropdown = (item) => {
      const isOpen = item.hasAttribute('data-mobile-open');
      if (isOpen) {
        item.removeAttribute('data-mobile-open');
        const toggle = item.querySelector('[data-mobile-dropdown-toggle]');
        if (toggle) setExpanded(toggle, false);
      } else {
        item.setAttribute('data-mobile-open', '');
        const toggle = item.querySelector('[data-mobile-dropdown-toggle]');
        if (toggle) setExpanded(toggle, true);
      }
    };
  
    const updateScrollState = () => {
      const y = window.scrollY || 0;
      const delta = y - lastY;
  
      if (Math.abs(delta) >= THRESHOLD) {
        if (delta > 0) {
          root.classList.add('is-scroll-down');
          root.classList.remove('is-scroll-up');
        } else {
          root.classList.add('is-scroll-up');
          root.classList.remove('is-scroll-down');
        }
      }
  
      // Activate solid header once user scrolls (homepage starts transparent via CSS)
      if (y > ACTIVE_SCROLL_Y) root.classList.add('header-active');
      else if (!root.classList.contains('nav-open') && !root.classList.contains('account-open')) {
        root.classList.remove('header-active');
      }
  
      lastY = y;
      ticking = false;
    };
  
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(updateScrollState);
    };
  
    // Click handlers
    navToggle?.addEventListener('click', (e) => {
      e.preventDefault();
      toggleNav();
    });

    // Account: click-to-toggle (mobile + desktop for accessibility). Hover is handled by CSS on desktop.
    accountToggle?.addEventListener('click', (e) => {
      e.preventDefault();
      toggleAccount();
    });

    // Mega menu triggers - desktop click/touch support
    megaMenuTriggers.forEach(trigger => {
      const navItem = trigger.closest('[data-nav-item]');
      if (!navItem) return;

      // Click handler for mobile and keyboard users
      trigger.addEventListener('click', (e) => {
        if (!isDesktop()) {
          e.preventDefault();
          toggleMegaMenu(navItem);
        }
      });

      // Keyboard support
      trigger.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          toggleMegaMenu(navItem);
        } else if (e.key === 'Escape') {
          closeAllMegaMenus();
        }
      });
    });


    // Mobile dropdown toggles
    mobileDropdownToggles.forEach(toggle => {
      const mobileItem = toggle.closest('.c-header__mobile-item--has-dropdown');
      if (!mobileItem) return;

      toggle.addEventListener('click', (e) => {
        e.preventDefault();
        toggleMobileDropdown(mobileItem);
      });
    });
  
    // Close dropdown/menu on outside click (especially for mobile)
    document.addEventListener('click', (e) => {
      const target = e.target;

      const clickedInsideAccount =
        !!accountToggle && (accountToggle.contains(target) || (accountDropdown && accountDropdown.contains(target)));
      const clickedInsideHeader = header.contains(target);
      const clickedInsideMegaMenu = target.closest('.c-header__mega-menu') || target.closest('[data-nav-item]');

      if (!clickedInsideAccount) closeAccount();

      // Close mega menus when clicking outside (desktop)
      if (isDesktop() && !clickedInsideMegaMenu) {
        closeAllMegaMenus();
      }

      // If user taps outside header while nav is open, close it
      if (root.classList.contains('nav-open') && !clickedInsideHeader) closeNav();
    });
  
    // Escape closes open UI
    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      closeAccount();
      closeNav();
      closeAllMegaMenus();
    });
  
    // Responsive safety: if switching to desktop, close mobile menu panel state
    window.addEventListener('resize', () => {
      if (isDesktop()) {
        closeNav();
        closeAllMegaMenus();
      }
      // Also close account "locked open" on resize to avoid odd states
      closeAccount();
    });
  
    // Initialize homepage state class if theme doesn't provide it.
    // This is safe: only adds is-home if body has template indicators.
    const body = document.body;
    if (body) {
      const isHome =
        body.classList.contains('template-index') ||
        body.classList.contains('index') ||
        body.getAttribute('data-template') === 'index';
  
      if (isHome) root.classList.add('is-home');
    }
  
    window.addEventListener('scroll', onScroll, { passive: true });
    updateScrollState();
  })();
  