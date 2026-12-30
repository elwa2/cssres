 



;(() => {
  const NAVBAR_STYLE_ID = 'sdm-magic-navbar-style';
  const SEARCH_SLOT_STYLE_ID = 'sdm-searshhome-slot-style';
  const SLIDER_STYLE_ID = 'sdm-categ-slider-style';
  const FILTER_STYLE_ID = 'sdm-drawer-filters-style';
  const FILTER_BACKDROP_ID = 'sdm-filters-backdrop';

  let rafPending = false;
  let searchMoveCount = 0;
  let searchWindowStart = 0;

  const injectNavbarStyles = () => {
    if (document.getElementById(NAVBAR_STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = NAVBAR_STYLE_ID;
    style.textContent = `
      #custom-magic-navbar {
        background-color: #fbfbfb;
        border-top: 1px solid #eeeeee;
        border-bottom: 1px solid #eeeeee;
        display: none;
        position: relative;
        z-index: 40;
      }
      @media (min-width: 1024px) {
        #custom-magic-navbar { display: block; }
        .header-innerRight-start-cluster .mburger { display: none !important; }
      }
      .c-nav-ul {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 30px;
        margin: 0;
        padding: 0;
        list-style: none;
        height: 55px;
        flex-wrap: wrap;
      }
      .c-nav-li {
        position: relative;
        height: 100%;
        display: flex;
        align-items: center;
      }
      .c-nav-li > a {
        color: #222222;
        font-size: 15px;
        font-weight: 700;
        text-decoration: none;
        display: flex;
        align-items: center;
        gap: 4px;
        transition: color 0.2s ease;
        height: 100%;
      }
      .c-nav-li > a:hover {
        color: var(--color-primary, #5b7571);
      }
      .c-dropdown {
        position: absolute;
        top: 100%;
        right: 0;
        background-color: #ffffff;
        min-width: 240px;
        box-shadow: 0 10px 25px rgba(0,0,0,0.08);
        border: 1px solid #f3f4f6;
        border-radius: 0 0 8px 8px;
        opacity: 0;
        visibility: hidden;
        transform: translateY(10px);
        transition: all 0.2s ease;
        z-index: 100;
        padding: 8px 0;
      }
      .c-nav-li:hover > .c-dropdown {
        opacity: 1;
        visibility: visible;
        transform: translateY(0);
      }
      .c-dropdown ul {
        list-style: none;
        padding: 0;
        margin: 0;
      }
      .c-dropdown-li {
        position: relative;
      }
      .c-dropdown-li > a {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 12px 20px;
        color: #444444;
        font-size: 14px;
        font-weight: 600;
        text-decoration: none;
        transition: all 0.2s ease;
        border-bottom: 1px solid #f9fafb;
      }
      .c-dropdown-li:last-child > a {
        border-bottom: none;
      }
      .c-dropdown-li > a:hover {
        background-color: #f9fafb;
        color: var(--color-primary, #5b7571);
        padding-right: 25px;
      }
      .c-sub-dropdown {
        position: absolute;
        top: 0;
        right: 100%;
        background-color: #ffffff;
        min-width: 220px;
        box-shadow: 0 10px 25px rgba(0,0,0,0.08);
        border: 1px solid #f3f4f6;
        border-radius: 8px;
        opacity: 0;
        visibility: hidden;
        transform: translateX(-10px);
        transition: all 0.2s ease;
        padding: 8px 0;
        margin-right: -2px;
      }
      .c-dropdown-li:hover > .c-sub-dropdown {
        opacity: 1;
        visibility: visible;
        transform: translateX(0);
      }
      .dark #custom-magic-navbar { background-color: var(--dm-menus-bg, #111); border-color: #222; }
      .dark .c-nav-li > a { color: var(--dm-menus-text, #fff); }
      .dark .c-dropdown, .dark .c-sub-dropdown { background-color: var(--dm-bg-sec, #1a1a1a); border-color: #2a2a2a; }
      .dark .c-dropdown-li > a { color: #ddd; border-color: #2a2a2a; }
      .dark .c-dropdown-li > a:hover { background-color: #222; color: var(--color-primary, #5b7571); }
    `;
    document.head.appendChild(style);
  };

  const buildNavbar = () => {
    if (window.innerWidth < 1024) return;
    if (document.getElementById('custom-magic-navbar')) return;

    const rootItems = document.querySelectorAll('.desktop-menu-item.root-level');
    const header = document.querySelector('header.store-header');
    if (!rootItems.length || !header) return;

    injectNavbarStyles();

    const navWrapper = document.createElement('nav');
    navWrapper.id = 'custom-magic-navbar';

    const container = document.createElement('div');
    container.className = 'container lg:max-w-[95%]';

    const navUl = document.createElement('ul');
    navUl.className = 'c-nav-ul';

    const homeLi = document.createElement('li');
    homeLi.className = 'c-nav-li';
    const homeLink = document.createElement('a');
    homeLink.href = window.baseUrl || '/';
    homeLink.textContent = 'الرئيسية';
    homeLi.appendChild(homeLink);
    navUl.appendChild(homeLi);

    rootItems.forEach((item) => {
      const anchor = item.querySelector(':scope > a');
      if (!anchor) return;

      const li = document.createElement('li');
      li.className = 'c-nav-li';

      const link = document.createElement('a');
      link.href = anchor.href;
      link.textContent = anchor.textContent.trim();

      const subMenu = item.querySelector(':scope > .sub-menu > ul');
      if (subMenu) {
        const downIcon = document.createElement('i');
        downIcon.className = 'sicon-keyboard_arrow_down';
        downIcon.style.fontSize = '11px';
        downIcon.style.marginRight = '4px';
        link.appendChild(downIcon);
      }
      li.appendChild(link);

      if (subMenu) {
        const dropdown = document.createElement('div');
        dropdown.className = 'c-dropdown';
        const dropdownUl = document.createElement('ul');
        const subItems = subMenu.querySelectorAll(':scope > .desktop-menu-item');

        subItems.forEach((subItem) => {
          const subAnchor = subItem.querySelector(':scope > a');
          if (!subAnchor) return;

          const subLi = document.createElement('li');
          subLi.className = 'c-dropdown-li';

          const subLink = document.createElement('a');
          subLink.href = subAnchor.href;
          subLink.textContent = subAnchor.textContent.trim();

          const nestedSubMenu = subItem.querySelector(':scope > .sub-menu > ul');
          if (nestedSubMenu) {
            const leftIcon = document.createElement('i');
            leftIcon.className = 'sicon-keyboard_arrow_left';
            leftIcon.style.fontSize = '12px';
            subLink.appendChild(leftIcon);
          }
          subLi.appendChild(subLink);

          if (nestedSubMenu) {
            const subDropdown = document.createElement('div');
            subDropdown.className = 'c-sub-dropdown';
            const subDropdownUl = document.createElement('ul');
            const nestedItems = nestedSubMenu.querySelectorAll(':scope > .desktop-menu-item');

            nestedItems.forEach((nestedItem) => {
              const nestedAnchor = nestedItem.querySelector(':scope > a');
              if (!nestedAnchor) return;
              const nestedLi = document.createElement('li');
              nestedLi.className = 'c-dropdown-li';
              const nestedLink = document.createElement('a');
              nestedLink.href = nestedAnchor.href;
              nestedLink.textContent = nestedAnchor.textContent.trim();
              nestedLi.appendChild(nestedLink);
              subDropdownUl.appendChild(nestedLi);
            });

            subDropdown.appendChild(subDropdownUl);
            subLi.appendChild(subDropdown);
          }

          dropdownUl.appendChild(subLi);
        });

        dropdown.appendChild(dropdownUl);
        li.appendChild(dropdown);
      }

      navUl.appendChild(li);
    });

    container.appendChild(navUl);
    navWrapper.appendChild(container);

    const mainNav = document.getElementById('mainnav');
    if (mainNav) {
      mainNav.insertAdjacentElement('afterend', navWrapper);
    } else {
      header.appendChild(navWrapper);
    }
  };

  const setupMobileNav = () => {
    const navContainer = document.getElementById('mobile-nav');
    if (!navContainer || navContainer.querySelector('.mob-categories')) return;

    const homeItem = navContainer.querySelector('.mob-home');
    const cartItem = navContainer.querySelector('.mob-cart');
    const userItem = navContainer.querySelector('.mob-user, .mob-login');
    const searchItem = navContainer.querySelector('.mob-srch');

    const categoriesItem = document.createElement('li');
    categoriesItem.className = 'mob-n-li mob-categories px-1 py-1';

    const catLink = document.createElement('a');
    catLink.href = '#mobile-menu';
    catLink.className = 'mobile-nav--item mburger mburger--collapse';
    catLink.setAttribute('aria-label', 'فتح القائمة');

    const catIcon = document.createElement('i');
    catIcon.className = 'sicon-list';

    const catLabel = document.createElement('span');
    catLabel.className = 'text-xs';
    catLabel.textContent = 'الأقسام';

    catLink.appendChild(catIcon);
    catLink.appendChild(catLabel);
    categoriesItem.appendChild(catLink);

    navContainer.textContent = '';

    if (homeItem) navContainer.appendChild(homeItem);
    navContainer.appendChild(categoriesItem);
    if (userItem) navContainer.appendChild(userItem);
    if (searchItem) navContainer.appendChild(searchItem);
    if (cartItem) navContainer.appendChild(cartItem);

    if (navContainer.classList.contains('4')) {
      navContainer.classList.replace('4', '5');
    }
  };

  const loadExternalScripts = () => {
    const container = document.body || document.head;
    if (!container) return;
    const urls = [
      'https://sdm-assistant-production.up.railway.app/widget.js',
      'https://sdm-assistant-production.up.railway.app/home-search.js',
      'https://sdm-assistant-production.up.railway.app/frame.js',
    ];
    urls.forEach((baseUrl) => {
      if (document.querySelector(`script[src^="${baseUrl}"]`)) return;
      const script = document.createElement('script');
      script.src = `${baseUrl}?v=${Date.now()}`;
      script.async = true;
      container.appendChild(script);
    });
  };

  const injectSearchSlotStyles = () => {
    if (document.getElementById(SEARCH_SLOT_STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = SEARCH_SLOT_STYLE_ID;
    style.textContent = `
      .searshhome.sdm-searshhome-hidden {
        display: none !important;
      }
      #sdm-advanced-search.sdm-in-searshhome-slot {
        margin-top: 2rem;
        margin-bottom: 2rem;
      }
      @media (min-width: 640px) {
        #sdm-advanced-search.sdm-in-searshhome-slot {
          margin-top: 3rem;
          margin-bottom: 2.5rem;
        }
      }
    `;
    document.head.appendChild(style);
  };

  const moveSearchToHomeSlot = () => {
    const slot = document.querySelector('section.s-block-animated-text.searshhome') || document.querySelector('.searshhome');
    const searchEl = document.getElementById('sdm-advanced-search');
    if (!slot || !searchEl) return;

    injectSearchSlotStyles();
    slot.classList.add('sdm-searshhome-hidden');
    slot.setAttribute('aria-hidden', 'true');
    searchEl.classList.add('sdm-in-searshhome-slot');

    const parent = slot.parentNode;
    if (!parent || searchEl.nextElementSibling === slot) return;

    const now = Date.now();
    if (now - searchWindowStart > 1200) {
      searchWindowStart = now;
      searchMoveCount = 0;
    }
    if (searchMoveCount >= 20) return;
    searchMoveCount += 1;

    parent.insertBefore(searchEl, slot);
  };

  const parkSearchBeforeSpaNavigation = () => {
    const searchEl = document.getElementById('sdm-advanced-search');
    const mainEl = document.getElementById('main-content');
    if (!searchEl || !mainEl) return;
    if (searchEl.parentNode !== mainEl) {
      mainEl.insertBefore(searchEl, mainEl.firstChild);
    }
    searchEl.classList.remove('sdm-in-searshhome-slot');
    setTimeout(moveSearchToHomeSlot, 100);
    setTimeout(moveSearchToHomeSlot, 400);
  };

  const injectSliderStyles = () => {
    if (document.getElementById(SLIDER_STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = SLIDER_STYLE_ID;
    style.textContent = `
      .sub-nav-header.sdm-categ-slider {
        position: relative;
        overflow: visible;
      }
      .sub-nav-header.sdm-categ-slider.sdm-categ-has-overflow {
        padding-inline: 0;
      }
      @media (min-width: 768px) {
        .sub-nav-header.sdm-categ-slider.sdm-categ-has-overflow {
          padding-inline: 3rem;
        }
      }
      .sub-nav-header.sdm-categ-slider .categ-wrapper.sdm-categ-track {
        display: flex !important;
        grid-template-columns: none !important;
        flex-direction: row;
        flex-wrap: nowrap;
        align-items: flex-start;
        gap: 0.75rem;
        overflow-x: auto;
        overflow-y: hidden;
        scroll-behavior: smooth;
        scroll-snap-type: x proximity;
        scrollbar-width: none;
        -ms-overflow-style: none;
        -webkit-overflow-scrolling: touch;
        padding: 0.5rem 0.25rem 0.75rem;
        cursor: grab;
      }
      @media (min-width: 640px) {
        .sub-nav-header.sdm-categ-slider .categ-wrapper.sdm-categ-track {
          gap: 1rem;
        }
      }
      @media (min-width: 1024px) {
        .sub-nav-header.sdm-categ-slider .categ-wrapper.sdm-categ-track {
          gap: 1.25rem;
        }
      }
      .sub-nav-header.sdm-categ-slider .categ-wrapper.sdm-categ-track::-webkit-scrollbar {
        display: none;
      }
      .sub-nav-header.sdm-categ-slider .categ-wrapper.sdm-categ-track.sdm-categ-centered {
        justify-content: center;
        cursor: default;
      }
      .sub-nav-header.sdm-categ-slider .categ-wrapper.sdm-categ-track.sdm-dragging {
        scroll-behavior: auto;
        scroll-snap-type: none;
        cursor: grabbing;
        user-select: none;
      }
      .sub-nav-header.sdm-categ-slider .categ-entry {
        flex: 0 0 calc((100% - 2.25rem) / 3.35);
        min-width: 84px;
        max-width: 112px;
        scroll-snap-align: start;
      }
      @media (min-width: 640px) {
        .sub-nav-header.sdm-categ-slider .categ-entry {
          flex: 0 0 calc((100% - 4rem) / 5.3);
          max-width: 126px;
        }
      }
      @media (min-width: 1024px) {
        .sub-nav-header.sdm-categ-slider .categ-entry {
          flex: 0 0 calc((100% - 7.5rem) / 7.3);
          max-width: 136px;
        }
      }
      .sub-nav-header.sdm-categ-slider .categ-entry > a {
        display: flex;
        flex-direction: column;
        align-items: center;
        text-decoration: none;
      }
      .sub-nav-header.sdm-categ-slider .categ-entry .img-outer {
        width: 100%;
        aspect-ratio: 1 / 1;
        border-radius: 9999px;
        overflow: hidden;
        margin-inline: auto;
        background-color: #f4f7f2;
        border: 2px solid color-mix(in srgb, var(--color-primary, #5b7571) 24%, transparent);
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.06);
        transition: transform 0.28s ease, border-color 0.28s ease, box-shadow 0.28s ease;
        will-change: transform;
      }
      .sub-nav-header.sdm-categ-slider .categ-entry .img-outer img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
        transition: transform 0.35s ease;
        will-change: transform;
      }
      @media (hover: hover) and (pointer: fine) {
        .sub-nav-header.sdm-categ-slider .categ-entry:hover .img-outer {
          transform: translateY(-3px);
          border-color: var(--color-primary, #5b7571);
          box-shadow: 0 8px 18px color-mix(in srgb, var(--color-primary, #5b7571) 26%, transparent);
        }
        .sub-nav-header.sdm-categ-slider .categ-entry:hover .img-outer img {
          transform: scale(1.06);
        }
      }
      .sub-nav-header.sdm-categ-slider .categ-entry h3 {
        margin-top: 0.5rem;
        font-size: 0.85rem;
        font-weight: 700;
        line-height: 1.35;
        text-align: center;
        color: var(--color-text, #222222);
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
      }
      html.dark .sub-nav-header.sdm-categ-slider .categ-entry h3,
      .dark .sub-nav-header.sdm-categ-slider .categ-entry h3 {
        color: var(--dm-text-main, #ffffff);
      }
      html.dark .sub-nav-header.sdm-categ-slider .categ-entry .img-outer,
      .dark .sub-nav-header.sdm-categ-slider .categ-entry .img-outer {
        background-color: var(--dm-bg-sec, #101716);
        border-color: rgba(255, 255, 255, 0.18);
      }
      .sub-nav-header.sdm-categ-slider .sdm-categ-nav {
        position: absolute;
        top: calc(50% - 14px);
        transform: translateY(-50%);
        z-index: 8;
        width: 32px;
        height: 32px;
        border-radius: 9999px;
        border: 1px solid rgba(91, 117, 113, 0.28);
        background-color: rgba(255, 255, 255, 0.94);
        color: var(--color-primary, #5b7571);
        display: none;
        align-items: center;
        justify-content: center;
        padding: 0;
        cursor: pointer;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.12);
        backdrop-filter: blur(6px);
        transition: transform 0.2s ease, background-color 0.2s ease, color 0.2s ease, border-color 0.2s ease, opacity 0.2s ease;
        will-change: transform, opacity;
      }
      @media (min-width: 768px) {
        .sub-nav-header.sdm-categ-slider .sdm-categ-nav {
          width: 38px;
          height: 38px;
        }
      }
      .sub-nav-header.sdm-categ-slider.sdm-categ-has-overflow .sdm-categ-nav {
        display: inline-flex;
      }
      .sub-nav-header.sdm-categ-slider .sdm-categ-prev {
        inset-inline-start: 4px;
      }
      .sub-nav-header.sdm-categ-slider .sdm-categ-next {
        inset-inline-end: 4px;
      }
      [dir="rtl"] .sub-nav-header.sdm-categ-slider .sdm-categ-nav svg {
        transform: scaleX(-1);
      }
      .sub-nav-header.sdm-categ-slider .sdm-categ-nav:hover {
        background-color: var(--color-primary, #5b7571);
        border-color: var(--color-primary, #5b7571);
        color: var(--color-primary-reverse, #ffffff);
      }
      .sub-nav-header.sdm-categ-slider .sdm-categ-nav:focus-visible {
        outline: 2px solid var(--color-primary, #5b7571);
        outline-offset: 2px;
      }
      html.dark .sub-nav-header.sdm-categ-slider .sdm-categ-nav,
      .dark .sub-nav-header.sdm-categ-slider .sdm-categ-nav {
        background-color: rgba(16, 23, 22, 0.92);
        color: var(--dm-text-main, #ffffff);
        border-color: rgba(255, 255, 255, 0.22);
      }
      html.dark .sub-nav-header.sdm-categ-slider .sdm-categ-nav:hover,
      .dark .sub-nav-header.sdm-categ-slider .sdm-categ-nav:hover {
        background-color: var(--color-primary, #5b7571);
        border-color: var(--color-primary, #5b7571);
        color: #ffffff;
      }
    `;
    document.head.appendChild(style);
  };

  const createSliderArrowSvg = (isPrev) => {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('width', '18');
    svg.setAttribute('height', '18');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '2.2');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', isPrev ? 'M15 18l-6-6 6-6' : 'M9 18l6-6-6-6');
    svg.appendChild(path);
    return svg;
  };

  const initCategorySlider = (track) => {
    if (!track || track.dataset.sdmSliderInit === '1') return;
    const header = track.closest('.sub-nav-header');
    if (!header) return;
    const items = track.querySelectorAll('.categ-entry');
    if (!items.length) return;

    injectSliderStyles();
    track.dataset.sdmSliderInit = '1';
    header.classList.add('sdm-categ-slider');
    track.classList.add('sdm-categ-track');

    const prevBtn = document.createElement('button');
    prevBtn.type = 'button';
    prevBtn.className = 'sdm-categ-nav sdm-categ-prev';
    prevBtn.setAttribute('aria-label', 'السابق');
    prevBtn.appendChild(createSliderArrowSvg(true));

    const nextBtn = document.createElement('button');
    nextBtn.type = 'button';
    nextBtn.className = 'sdm-categ-nav sdm-categ-next';
    nextBtn.setAttribute('aria-label', 'التالي');
    nextBtn.appendChild(createSliderArrowSvg(false));

    header.appendChild(prevBtn);
    header.appendChild(nextBtn);

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let autoTimer = null;
    let resumeTimer = null;
    let isHovered = false;
    let isFocused = false;
    let isTouching = false;
    let isDragging = false;
    let suppressClick = false;
    let dragStartX = 0;
    let dragStartScrollLeft = 0;

    const isRtl = () => getComputedStyle(track).direction === 'rtl';

    const getStep = (count) => {
      const first = track.querySelector('.categ-entry');
      if (!first) return 220;
      const styles = getComputedStyle(track);
      const gap = parseFloat(styles.columnGap || styles.gap) || 12;
      return (first.getBoundingClientRect().width + gap) * count;
    };

    const getEdges = () => {
      const list = track.querySelectorAll('.categ-entry');
      if (!list.length) return { atStart: true, atEnd: true };
      const tRect = track.getBoundingClientRect();
      const fRect = list[0].getBoundingClientRect();
      const lRect = list[list.length - 1].getBoundingClientRect();
      if (isRtl()) {
        return {
          atStart: fRect.right <= tRect.right + 4,
          atEnd: lRect.left >= tRect.left - 4,
        };
      }
      return {
        atStart: fRect.left >= tRect.left - 4,
        atEnd: lRect.right <= tRect.right + 4,
      };
    };

    const updateOverflow = () => {
      const hasOverflow = track.scrollWidth - track.clientWidth > 4;
      header.classList.toggle('sdm-categ-has-overflow', hasOverflow);
      track.classList.toggle('sdm-categ-centered', !hasOverflow);
      return hasOverflow;
    };

    const slideBy = (direction, itemCount) => {
      if (!updateOverflow()) return;
      const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
      const rtl = isRtl();
      const { atStart, atEnd } = getEdges();
      const step = getStep(itemCount);

      if (direction > 0) {
        if (atEnd) {
          if (rtl) {
            track.scrollTo({ left: track.scrollLeft < 0 ? 0 : maxScroll, behavior: 'smooth' });
          } else {
            track.scrollTo({ left: 0, behavior: 'smooth' });
          }
          return;
        }
        track.scrollBy({ left: rtl ? -step : step, behavior: 'smooth' });
      } else {
        if (atStart) {
          if (rtl) {
            track.scrollTo({ left: track.scrollLeft > 2 ? 0 : -maxScroll, behavior: 'smooth' });
          } else {
            track.scrollTo({ left: maxScroll, behavior: 'smooth' });
          }
          return;
        }
        track.scrollBy({ left: rtl ? step : -step, behavior: 'smooth' });
      }
    };

    const stopAutoplay = () => {
      if (autoTimer) {
        clearInterval(autoTimer);
        autoTimer = null;
      }
    };

    const handleVisibility = () => {
      if (document.hidden) {
        stopAutoplay();
      } else {
        startAutoplay();
      }
    };

    const startAutoplay = () => {
      stopAutoplay();
      if (reducedMotion.matches || document.hidden || isHovered || isFocused || isTouching || isDragging) return;
      if (!updateOverflow()) return;
      autoTimer = setInterval(() => {
        if (!document.contains(track)) {
          stopAutoplay();
          document.removeEventListener('visibilitychange', handleVisibility);
          return;
        }
        if (document.hidden || isHovered || isFocused || isTouching || isDragging) return;
        slideBy(1, 1);
      }, 3200);
    };

    const scheduleResume = (delay) => {
      if (resumeTimer) clearTimeout(resumeTimer);
      resumeTimer = setTimeout(() => {
        startAutoplay();
      }, delay);
    };

    prevBtn.addEventListener('click', () => {
      stopAutoplay();
      slideBy(-1, 2);
      scheduleResume(4000);
    });

    nextBtn.addEventListener('click', () => {
      stopAutoplay();
      slideBy(1, 2);
      scheduleResume(4000);
    });

    header.addEventListener('mouseenter', () => {
      isHovered = true;
      stopAutoplay();
    });

    header.addEventListener('mouseleave', () => {
      isHovered = false;
      startAutoplay();
    });

    header.addEventListener('focusin', () => {
      isFocused = true;
      stopAutoplay();
    });

    header.addEventListener('focusout', () => {
      if (!header.contains(document.activeElement)) {
        isFocused = false;
        startAutoplay();
      }
    });

    track.addEventListener('touchstart', () => {
      isTouching = true;
      stopAutoplay();
    }, { passive: true });

    track.addEventListener('touchend', () => {
      isTouching = false;
      scheduleResume(2600);
    }, { passive: true });

    track.addEventListener('dragstart', (e) => {
      e.preventDefault();
    });

    track.addEventListener('mousedown', (e) => {
      if (e.button !== 0 || !updateOverflow()) return;
      isDragging = true;
      suppressClick = false;
      dragStartX = e.clientX;
      dragStartScrollLeft = track.scrollLeft;
      track.classList.add('sdm-dragging');
      stopAutoplay();
    });

    window.addEventListener('mousemove', (e) => {
      if (!isDragging) return;
      const delta = e.clientX - dragStartX;
      if (Math.abs(delta) > 6) {
        suppressClick = true;
      }
      track.scrollLeft = dragStartScrollLeft - delta;
    });

    window.addEventListener('mouseup', () => {
      if (!isDragging) return;
      isDragging = false;
      track.classList.remove('sdm-dragging');
      scheduleResume(3000);
    });

    track.addEventListener('click', (e) => {
      if (suppressClick) {
        e.preventDefault();
        e.stopPropagation();
        suppressClick = false;
      }
    }, true);

    document.addEventListener('visibilitychange', handleVisibility);

    if (typeof ResizeObserver === 'function') {
      const resizeObserver = new ResizeObserver(() => {
        if (!document.contains(track)) {
          resizeObserver.disconnect();
          return;
        }
        if (updateOverflow()) {
          startAutoplay();
        } else {
          stopAutoplay();
        }
      });
      resizeObserver.observe(track);
    } else {
      window.addEventListener('resize', updateOverflow);
    }

    updateOverflow();
    startAutoplay();
  };

  const injectFilterStyles = () => {
    if (document.getElementById(FILTER_STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = FILTER_STYLE_ID;
    style.textContent = `
      .index-outer.sdm-drawer-mode > .main-content {
        padding-inline-start: 0 !important;
      }
      @media (min-width: 768px) {
        .index-outer.sdm-drawer-mode .s-products-list-wrapper.s-products-list-vertical-cards.s-products-list-with-filters {
          grid-template-columns: repeat(3, minmax(0, 1fr));
        }
      }
      @media (min-width: 1024px) {
        .index-outer.sdm-drawer-mode .s-products-list-wrapper.s-products-list-vertical-cards.s-products-list-with-filters {
          grid-template-columns: repeat(4, minmax(0, 1fr));
        }
      }
      .index-filter-wrapper.sdm-filter-wrapper-ready .filters-trigger {
        position: absolute !important;
        width: 1px !important;
        height: 1px !important;
        margin: 0 !important;
        padding: 0 !important;
        opacity: 0 !important;
        pointer-events: none !important;
        overflow: hidden !important;
      }
      .sdm-filter-shortcut-btn {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 0.45rem;
        min-height: 38px;
        padding: 0.4rem 0.95rem;
        border-radius: 9999px;
        border: 1.5px solid color-mix(in srgb, var(--color-primary, #5b7571) 45%, transparent);
        background-color: color-mix(in srgb, var(--color-primary, #5b7571) 8%, #ffffff);
        color: var(--color-primary-dark, #354f4b);
        font-size: 0.85rem;
        font-weight: 700;
        line-height: 1.2;
        cursor: pointer;
        white-space: nowrap;
        box-shadow: 0 3px 10px rgba(0, 0, 0, 0.05);
        transition: transform 0.2s ease, background-color 0.2s ease, color 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease;
        will-change: transform;
      }
      @media (min-width: 768px) {
        .sdm-filter-shortcut-btn {
          min-height: 42px;
          padding: 0.5rem 1.15rem;
          font-size: 0.9rem;
        }
      }
      .sdm-filter-shortcut-btn:hover {
        background-color: var(--color-primary, #5b7571);
        border-color: var(--color-primary, #5b7571);
        color: var(--color-primary-reverse, #ffffff);
        transform: translateY(-1px);
        box-shadow: 0 6px 16px color-mix(in srgb, var(--color-primary, #5b7571) 25%, transparent);
      }
      .sdm-filter-shortcut-btn:focus-visible {
        outline: 2px solid var(--color-primary, #5b7571);
        outline-offset: 2px;
      }
      .sdm-filter-shortcut-btn svg {
        width: 17px;
        height: 17px;
        flex-shrink: 0;
      }
      .sdm-filter-badge {
        display: none;
        align-items: center;
        justify-content: center;
        min-width: 1.3rem;
        height: 1.3rem;
        padding: 0 0.35rem;
        border-radius: 9999px;
        background-color: var(--color-primary, #5b7571);
        color: #ffffff;
        font-size: 0.72rem;
        font-weight: 700;
        line-height: 1;
      }
      .sdm-filter-badge.is-active {
        display: inline-flex;
      }
      .sdm-filter-shortcut-btn:hover .sdm-filter-badge {
        background-color: #ffffff;
        color: var(--color-primary-dark, #354f4b);
      }
      html.dark .sdm-filter-shortcut-btn,
      .dark .sdm-filter-shortcut-btn {
        background-color: var(--dm-bg-sec, #101716);
        border-color: rgba(255, 255, 255, 0.25);
        color: var(--dm-text-main, #ffffff);
      }
      html.dark .sdm-filter-shortcut-btn:hover,
      .dark .sdm-filter-shortcut-btn:hover {
        background-color: var(--color-primary, #5b7571);
        border-color: var(--color-primary, #5b7571);
        color: #ffffff;
      }
      .sdm-filters-backdrop {
        position: fixed;
        inset: 0;
        z-index: 99994;
        background-color: rgba(0, 0, 0, 0.45);
        backdrop-filter: blur(4px);
        -webkit-backdrop-filter: blur(4px);
        opacity: 0;
        visibility: hidden;
        pointer-events: none;
        transition: opacity 0.25s ease, visibility 0.25s ease;
        will-change: opacity;
      }
      .sdm-filters-backdrop.sdm-backdrop-open {
        opacity: 1;
        visibility: visible;
        pointer-events: auto;
      }
      .sdm-filters-panel-host {
        position: fixed;
        top: 0;
        bottom: 0;
        inset-inline-start: 0;
        width: min(360px, 90vw);
        max-width: 100vw;
        z-index: 99995;
        display: flex;
        flex-direction: column;
        background-color: var(--lm-bg-color, #ffffff);
        color: var(--color-text, #222222);
        box-shadow: -8px 0 32px rgba(0, 0, 0, 0.16);
        opacity: 0;
        visibility: hidden;
        pointer-events: none;
        transform: translateX(100%);
        transition: transform 0.3s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.25s ease, visibility 0.25s ease;
        will-change: transform, opacity;
      }
      [dir="ltr"] .sdm-filters-panel-host {
        transform: translateX(-100%);
        box-shadow: 8px 0 32px rgba(0, 0, 0, 0.16);
      }
      .sdm-filters-panel-host.sdm-filters-open {
        transform: translateX(0);
        opacity: 1;
        visibility: visible;
        pointer-events: auto;
      }
      .sdm-filters-panel-host .sdm-drawer-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 0.75rem;
        padding: 0.95rem 1.15rem;
        border-bottom: 1px solid #e5e7eb;
        background-color: var(--lm-bg-sec, #fefefe);
        flex-shrink: 0;
      }
      .sdm-filters-panel-host .sdm-drawer-title {
        display: inline-flex;
        align-items: center;
        gap: 0.5rem;
        margin: 0;
        font-size: 1rem;
        font-weight: 700;
        color: var(--color-primary-dark, #354f4b);
      }
      .sdm-filters-panel-host .sdm-drawer-title svg {
        width: 18px;
        height: 18px;
        color: var(--color-primary, #5b7571);
      }
      .sdm-filters-panel-host .sdm-drawer-close {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 34px;
        height: 34px;
        border-radius: 9999px;
        border: 1px solid #e5e7eb;
        background-color: transparent;
        color: #4b5563;
        cursor: pointer;
        transition: background-color 0.2s ease, color 0.2s ease, border-color 0.2s ease;
      }
      .sdm-filters-panel-host .sdm-drawer-close:hover {
        background-color: #fee2e2;
        border-color: #fca5a5;
        color: #dc2626;
      }
      .sdm-filters-panel-host #filters-menu {
        position: static !important;
        top: auto !important;
        width: 100% !important;
        max-width: 100% !important;
        flex: 1 1 auto;
        min-height: 0;
        overflow-y: auto;
        overscroll-behavior: contain;
        padding: 1rem;
      }
      .sdm-filters-panel-host #filters-menu .close-filters {
        display: none !important;
      }
      .sdm-filters-panel-host #filters-menu .s-filters-widget-container {
        border: 1px solid #eef1ef;
        border-radius: 0.75rem;
        margin-bottom: 1rem;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.03);
      }
      .sdm-filters-panel-host .sdm-drawer-footer {
        padding: 0.85rem 1.15rem;
        border-top: 1px solid #e5e7eb;
        background-color: var(--lm-bg-sec, #fefefe);
        flex-shrink: 0;
      }
      .sdm-filters-panel-host .sdm-drawer-apply {
        width: 100%;
        height: 42px;
        border: none;
        border-radius: var(--add-to-cart-radius, 0.5rem);
        background-color: var(--color-primary, #5b7571);
        color: var(--color-primary-reverse, #ffffff);
        font-size: 0.9rem;
        font-weight: 700;
        cursor: pointer;
        transition: background-color 0.2s ease, opacity 0.2s ease;
      }
      .sdm-filters-panel-host .sdm-drawer-apply:hover {
        background-color: var(--color-primary-dark, #4d6360);
      }
      html.dark .sdm-filters-panel-host,
      .dark .sdm-filters-panel-host {
        background-color: var(--dm-bg-main, #060a09);
        color: var(--dm-text-main, #ffffff);
      }
      html.dark .sdm-filters-panel-host .sdm-drawer-header,
      html.dark .sdm-filters-panel-host .sdm-drawer-footer,
      .dark .sdm-filters-panel-host .sdm-drawer-header,
      .dark .sdm-filters-panel-host .sdm-drawer-footer {
        background-color: var(--dm-bg-sec, #101716);
        border-color: rgba(255, 255, 255, 0.14);
      }
      html.dark .sdm-filters-panel-host .sdm-drawer-title,
      .dark .sdm-filters-panel-host .sdm-drawer-title {
        color: var(--dm-text-main, #ffffff);
      }
      html.dark .sdm-filters-panel-host .sdm-drawer-close,
      .dark .sdm-filters-panel-host .sdm-drawer-close {
        border-color: rgba(255, 255, 255, 0.2);
        color: var(--dm-text-main, #ffffff);
      }
      html.dark .sdm-filters-panel-host #filters-menu .s-filters-widget-container,
      .dark .sdm-filters-panel-host #filters-menu .s-filters-widget-container {
        background-color: var(--dm-bg-sec, #101716);
        border-color: rgba(255, 255, 255, 0.14);
        color: var(--dm-text-main, #ffffff);
      }
      html.dark .sdm-filters-panel-host #filters-menu .s-filters-widget-title,
      html.dark .sdm-filters-panel-host #filters-menu .s-filters-option-name,
      html.dark .sdm-filters-panel-host #filters-menu .s-filters-label,
      .dark .sdm-filters-panel-host #filters-menu .s-filters-widget-title,
      .dark .sdm-filters-panel-host #filters-menu .s-filters-option-name,
      .dark .sdm-filters-panel-host #filters-menu .s-filters-label {
        color: var(--dm-text-main, #ffffff);
      }
      html.dark .sdm-filters-panel-host #filters-menu .s-filters-widget-search-input,
      html.dark .sdm-filters-panel-host #filters-menu .s-price-range-number-input,
      .dark .sdm-filters-panel-host #filters-menu .s-filters-widget-search-input,
      .dark .sdm-filters-panel-host #filters-menu .s-price-range-number-input {
        background-color: var(--dm-bg-main, #060a09);
        color: var(--dm-text-main, #ffffff);
        border-color: rgba(255, 255, 255, 0.22);
      }
      body.sdm-filters-locked {
        overflow: hidden !important;
      }
    `;
    document.head.appendChild(style);
  };

  const createFilterSvg = (kind) => {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('width', '18');
    svg.setAttribute('height', '18');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '2');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');

    if (kind === 'close') {
      const p1 = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      p1.setAttribute('d', 'M18 6L6 18');
      const p2 = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      p2.setAttribute('d', 'M6 6l12 12');
      svg.appendChild(p1);
      svg.appendChild(p2);
    } else {
      const p1 = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      p1.setAttribute('x1', '4');
      p1.setAttribute('y1', '6');
      p1.setAttribute('x2', '20');
      p1.setAttribute('y2', '6');
      const p2 = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      p2.setAttribute('x1', '7');
      p2.setAttribute('y1', '12');
      p2.setAttribute('x2', '17');
      p2.setAttribute('y2', '12');
      const p3 = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      p3.setAttribute('x1', '10');
      p3.setAttribute('y1', '18');
      p3.setAttribute('x2', '14');
      p3.setAttribute('y2', '18');
      svg.appendChild(p1);
      svg.appendChild(p2);
      svg.appendChild(p3);
    }

    return svg;
  };

  const ensureFilterBackdrop = () => {
    let backdrop = document.getElementById(FILTER_BACKDROP_ID);
    if (!backdrop) {
      backdrop = document.createElement('div');
      backdrop.id = FILTER_BACKDROP_ID;
      backdrop.className = 'sdm-filters-backdrop';
      backdrop.setAttribute('aria-hidden', 'true');
      document.body.appendChild(backdrop);
    }
    return backdrop;
  };

  const getActiveFilterCount = (filtersEl) => {
    const appliedCount = document.querySelectorAll('salla-applied-filters .s-applied-filters-tag').length;
    if (appliedCount > 0) return appliedCount;
    if (!filtersEl) return 0;
    const checkedCount = filtersEl.querySelectorAll('input[type="checkbox"]:checked, input[type="radio"]:checked').length;
    const priceInputs = filtersEl.querySelectorAll('.s-price-range-number-input');
    let hasPrice = 0;
    priceInputs.forEach((input) => {
      if (input.value && input.value.trim() !== '') {
        hasPrice = 1;
      }
    });
    return checkedCount + hasPrice;
  };

  const setupPageFilters = () => {
    const indexOuter = document.querySelector('.index-outer.container--products-list');
    const filtersEl = document.getElementById('filters-menu');
    const filterWrapper = indexOuter ? indexOuter.querySelector('.index-filter-wrapper') : null;

    if (!indexOuter || !filtersEl || !filterWrapper) {
      const staleBackdrop = document.getElementById(FILTER_BACKDROP_ID);
      if (staleBackdrop) staleBackdrop.classList.remove('sdm-backdrop-open');
      document.body.classList.remove('sdm-filters-locked');
      return;
    }

    injectFilterStyles();
    const backdrop = ensureFilterBackdrop();
    let host = filtersEl.parentElement;

    const closeDrawer = () => {
      document.querySelectorAll('.sdm-filters-panel-host.sdm-filters-open').forEach((el) => {
        el.classList.remove('sdm-filters-open');
        el.setAttribute('aria-hidden', 'true');
      });
      backdrop.classList.remove('sdm-backdrop-open');
      document.body.classList.remove('sdm-filters-locked');
      const btn = filterWrapper.querySelector('.sdm-filter-shortcut-btn');
      if (btn) btn.setAttribute('aria-expanded', 'false');
    };

    const ensureHostChrome = (panelHost) => {
      if (!panelHost) return;
      panelHost.classList.add('sdm-filters-panel-host');
      panelHost.setAttribute('role', 'dialog');
      panelHost.setAttribute('aria-modal', 'true');
      panelHost.setAttribute('aria-label', 'نافذة البحث والتصفية');
      if (!panelHost.classList.contains('sdm-filters-open')) {
        panelHost.setAttribute('aria-hidden', 'true');
      }

      if (!panelHost.querySelector('.sdm-drawer-header')) {
        const header = document.createElement('div');
        header.className = 'sdm-drawer-header';

        const title = document.createElement('h3');
        title.className = 'sdm-drawer-title';
        title.appendChild(createFilterSvg('filter'));
        const titleSpan = document.createElement('span');
        titleSpan.textContent = 'تصفية وبحث';
        title.appendChild(titleSpan);

        const closeBtn = document.createElement('button');
        closeBtn.type = 'button';
        closeBtn.className = 'sdm-drawer-close';
        closeBtn.setAttribute('aria-label', 'إغلاق');
        closeBtn.appendChild(createFilterSvg('close'));
        closeBtn.addEventListener('click', closeDrawer);

        header.appendChild(title);
        header.appendChild(closeBtn);
        panelHost.insertBefore(header, filtersEl);
      }

      if (!panelHost.querySelector('.sdm-drawer-footer')) {
        const footer = document.createElement('div');
        footer.className = 'sdm-drawer-footer';

        const applyBtn = document.createElement('button');
        applyBtn.type = 'button';
        applyBtn.className = 'sdm-drawer-apply';
        applyBtn.textContent = 'عرض النتائج';
        applyBtn.addEventListener('click', closeDrawer);

        footer.appendChild(applyBtn);
        panelHost.appendChild(footer);
      }
    };

    const syncMode = () => {
      const isInline = Boolean(filtersEl.closest('.index-outer'));
      if (isInline) {
        host = filtersEl.parentElement;
        indexOuter.classList.add('sdm-drawer-mode');
        ensureHostChrome(host);
      } else {
        indexOuter.classList.remove('sdm-drawer-mode');
        document.querySelectorAll('.sdm-filters-panel-host').forEach((el) => {
          el.classList.remove('sdm-filters-panel-host', 'sdm-filters-open');
          el.removeAttribute('aria-hidden');
          el.removeAttribute('aria-modal');
          el.removeAttribute('role');
        });
        closeDrawer();
      }
    };

    const openDrawer = () => {
      syncMode();
      if (!filtersEl.closest('.index-outer')) {
        const nativeTrigger = indexOuter.querySelector('.filters-trigger');
        if (nativeTrigger) {
          nativeTrigger.click();
          return;
        }
        const ocd = filtersEl.closest('.mm-ocd');
        if (ocd) {
          ocd.classList.add('mm-ocd--open');
        }
        return;
      }

      host.classList.add('sdm-filters-open');
      host.setAttribute('aria-hidden', 'false');
      backdrop.classList.add('sdm-backdrop-open');
      document.body.classList.add('sdm-filters-locked');

      const btn = filterWrapper.querySelector('.sdm-filter-shortcut-btn');
      if (btn) btn.setAttribute('aria-expanded', 'true');

      if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
        setTimeout(() => {
          const searchInput = filtersEl.querySelector('.s-filters-widget-search-input');
          if (searchInput && host.classList.contains('sdm-filters-open')) {
            searchInput.focus({ preventScroll: true });
          }
        }, 320);
      }
    };

    if (!filterWrapper.querySelector('.sdm-filter-shortcut-btn')) {
      filterWrapper.classList.add('sdm-filter-wrapper-ready');

      const shortcutBtn = document.createElement('button');
      shortcutBtn.type = 'button';
      shortcutBtn.className = 'sdm-filter-shortcut-btn';
      shortcutBtn.setAttribute('aria-expanded', 'false');
      shortcutBtn.setAttribute('aria-controls', 'filters-menu');
      shortcutBtn.appendChild(createFilterSvg('filter'));

      const label = document.createElement('span');
      label.textContent = 'تصفية وبحث';
      shortcutBtn.appendChild(label);

      const badge = document.createElement('span');
      badge.className = 'sdm-filter-badge';
      shortcutBtn.appendChild(badge);

      shortcutBtn.addEventListener('click', () => {
        if (host && host.classList.contains('sdm-filters-open')) {
          closeDrawer();
        } else {
          openDrawer();
        }
      });

      filterWrapper.insertBefore(shortcutBtn, filterWrapper.firstChild);
    }

    const updateBadge = () => {
      const badge = filterWrapper.querySelector('.sdm-filter-badge');
      if (!badge) return;
      const count = getActiveFilterCount(filtersEl);
      const nextText = count > 0 ? String(count) : '';
      if (badge.textContent !== nextText) {
        badge.textContent = nextText;
      }
      badge.classList.toggle('is-active', count > 0);
    };

    if (backdrop.dataset.sdmBound !== '1') {
      backdrop.dataset.sdmBound = '1';
      backdrop.addEventListener('click', closeDrawer);
    }

    if (filtersEl.dataset.sdmEventsBound !== '1') {
      filtersEl.dataset.sdmEventsBound = '1';
      filtersEl.addEventListener('change', () => setTimeout(updateBadge, 50));
      filtersEl.addEventListener('input', () => setTimeout(updateBadge, 50));
    }

    if (!window.__sdmFilterEscBound) {
      window.__sdmFilterEscBound = true;
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
          const openPanel = document.querySelector('.sdm-filters-panel-host.sdm-filters-open');
          if (openPanel) {
            openPanel.classList.remove('sdm-filters-open');
            openPanel.setAttribute('aria-hidden', 'true');
            const bd = document.getElementById(FILTER_BACKDROP_ID);
            if (bd) bd.classList.remove('sdm-backdrop-open');
            document.body.classList.remove('sdm-filters-locked');
            const activeShortcut = document.querySelector('.sdm-filter-shortcut-btn');
            if (activeShortcut) {
              activeShortcut.setAttribute('aria-expanded', 'false');
              activeShortcut.focus({ preventScroll: true });
            }
          }
        }
      });
    }

    syncMode();
    updateBadge();
  };

  const runAllScans = () => {
    buildNavbar();
    setupMobileNav();
    moveSearchToHomeSlot();
    document.querySelectorAll('.sub-nav-header .categ-wrapper').forEach(initCategorySlider);
    setupPageFilters();
  };

  const scheduleScan = () => {
    if (rafPending) return;
    rafPending = true;
    requestAnimationFrame(() => {
      rafPending = false;
      runAllScans();
    });
  };

  const start = () => {
    loadExternalScripts();
    runAllScans();

    const bootInterval = setInterval(runAllScans, 300);
    setTimeout(() => clearInterval(bootInterval), 15000);

    const observer = new MutationObserver(scheduleScan);
    observer.observe(document.body, { childList: true, subtree: true });

    window.addEventListener('resize', scheduleScan);

    document.addEventListener('click', (e) => {
      const target = e.target instanceof Element ? e.target.closest('a[data-spa-link]') : null;
      if (target) {
        parkSearchBeforeSpaNavigation();
        setTimeout(scheduleScan, 150);
      }
    }, true);

    window.addEventListener('popstate', () => {
      setTimeout(scheduleScan, 100);
      setTimeout(scheduleScan, 400);
    });
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start, { once: true });
  } else {
    start();
  }
})();














(function () {
  var customCSS = `
:root {
    --main-color: #5b7571;
    --1: var(--main-color);
    --2: #f7da90;
    --3: #3e524f;
    --4: #011b17;
    --infinte-color: #5b7571;
    --main-text-color: #3b5551;
    --main-text-color2: #011b17;
    --main-text-color-dark: #5b7571;
    --color-main: #5b7571;
    --color-main-d: #425c58;
    --color-main-l: #819b97;
    --color-main-reverse: #5b7571;
    --color-text: #5a5a5a;
    --color-text-reverse: #ffffff;
    --color-title: #0f2925;
    --logo: url("data:image/svg+xml,%3C%3Fxml version='1.0' encoding='UTF-8'%3F%3E%3Csvg id='Layer_1' data-name='Layer 1' xmlns='http://www.w3.org/2000/svg' viewBox='0 0 419 105.59'%3E%3Cdefs%3E%3Cstyle%3E .cls-1 %7B fill: %235b7571; %7D .cls-2 %7B fill: %231d1d1b; %7D %3C/style%3E%3C/defs%3E%3Cpath class='cls-1' d='M371.12,40.32c-4.58,9.03-8.6,17.15-12.8,25.19-5.08,9.71-10.36,19.3-15.45,29-3.82,7.28-9.29,11.06-17.95,11.08-8.71,.02-14.14-3.91-17.92-11.16-8.89-17.02-18.31-33.76-26.74-51.02-.35-.71-.39-1.74-1.72-2.11-1.82,7.22-3.69,14.41-5.43,21.63-2.85,11.83-9.37,21.57-18.52,29.12-7.96,6.57-17.77,9.77-28.1,11.07-10.57,1.33-21.17,.58-31.76,.68-14.79,.14-29.58,.04-44.37,.02-1.2,0-2.46,.31-3.69-.49V40.45h31.28c0,2.14,0,4.3,0,6.46,0,9.12-.04,18.24,0,27.36,0,1.62-.44,3.66,2.36,3.59,13.91-.34,27.86,.86,41.74-.73,11.67-1.34,19.81-8.63,23.03-19.9,4.12-14.42,8.27-28.84,12.64-43.19,3.61-11.85,15.28-17.18,26.02-12.15,3.71,1.74,6.38,4.66,8.35,8.12,9.36,16.49,18.63,33.03,27.9,49.57,1.84,3.29,3.5,6.68,5.19,9.93,1.01,.19,1.14-.49,1.4-1.02,9.83-19.75,21.36-38.55,31.99-57.85,3.57-6.48,9.01-10.62,17-10.47,8.49,.17,14.97,4.6,17.4,12.77,4.8,16.14,9.39,32.34,14.06,48.52,3.59,12.44,7.15,24.88,10.72,37.32,.43,1.52,.81,3.05,1.29,4.85h-31.23c-5.19-20.84-11.8-41.33-16.64-63.32Z'/%3E%3Cpath class='cls-2' d='M246.02,7.97c-2.79,9.47-5.5,18.62-8.31,28.16-5.05-3.6-10.16-6.32-16.06-7.33-2.7-.47-5.39-.48-8.09-.48-56.32-.02-112.65-.03-168.97,0-1.71,0-3.44,.14-5.12,.44-3.67,.66-5.51,2.9-5.47,6.7,.04,3.68,1.6,5.8,5.61,6.63,2.26,.47,4.65,.46,6.98,.46,18.12,.03,36.23-.07,54.35,.06,7.89,.06,15.74,.8,23.07,4.13,9.54,4.34,14.55,11.65,14.55,22.24,0,4.18,.02,8.34-1.16,12.44-3.71,12.95-13.6,18.24-25.63,20.91-8,1.78-16.15,1.54-24.27,1.53-26.87-.02-53.73,0-80.6,0-2.06,0-4.12,0-6.89,0,6.69-8.64,13-16.73,19.23-24.9,1.17-1.53,2.64-1.06,4.03-1.06,23.91-.03,47.82-.02,71.73,0,2.72,0,5.43-.01,8.07-.71,3.75-.99,5.43-3.36,5.3-7.34-.12-3.73-1.93-5.94-5.69-6.59-2.17-.37-4.41-.51-6.62-.52-20.33-.13-40.67,0-61-.39-8.23-.16-15.85-2.82-22.59-7.93C-.17,44.81-1.19,14.74,21.34,6.12c7.47-2.86,15.18-4.28,23.07-4.29,57.43-.1,114.86-.12,172.3,0,10.01,.02,19.77,1.9,29.32,6.15Z'/%3E%3C/svg%3E");
}

button.header-btn[aria-label="user-icon"]:nth-child(2) {
    display: none;
}

.s-cart-summary-wrapper:nth-child(2) {
    display: none;
}

@media (max-width: 767px) {
    ul.s-social-list {
        justify-content: center;
    }
}

.flex.rtl\:space-x-reverse.space-x-2.items-end::before {
    content: "";
    display: block;
    width: 45px;
    height: 55px;
    background-image: url("data:image/svg+xml,%3C%3Fxml version='1.0' encoding='UTF-8'%3F%3E%3Csvg id='Layer_1' data-name='Layer 1' xmlns='http://www.w3.org/2000/svg' viewBox='0 0 629 800.2'%3E%3Cdefs%3E%3Cstyle%3E .cls-1 %7B fill: %23c5992c; %7D .cls-2 %7B fill: %23fff; %7D .cls-3 %7B fill: %23045c4d; %7D %3C/style%3E%3C/defs%3E%3Cpath class='cls-3' d='M30.1,536.7H598.9c11.4,0,21.9,4.1,30.1,11V34.7c0-19.1-15.6-34.7-34.7-34.7H34.7C15.6,0,0,15.6,0,34.7V547.6c8.2-6.7,18.6-10.9,30.1-10.9'/%3E%3Cpath class='cls-2' d='M90.8,152.4c-33.5,0-45.4-21.4-45.4-39.8,0-23.5,19.7-39.9,48-39.9h4.5v-7h15v71.7h101.5V72.7h15v64.7h94.6V72.7h14.7v79.7H90.8Zm-2-64.7c-13.7,0-28.4,9.5-28.4,24.9,0,17.1,14.3,24.8,28.4,24.8h9.1v-49.7h-9.1Zm26.1-41.6c0-5.1-4.3-9.2-9.7-9.2s-9.6,4-9.6,9.2,4.1,9.3,9.6,9.3,9.7-4,9.7-9.3m-27.1,0c0-5.1-4.2-9.2-9.6-9.2s-9.6,4-9.6,9.2,4.1,9.3,9.6,9.3,9.6-4,9.6-9.3m144,126c0-5.2-4.3-9.3-9.9-9.3s-9.9,4.1-9.9,9.3,4.2,9.5,9.9,9.5,9.9-4.1,9.9-9.5m84.3,.3c0-5.2-4.2-9.3-9.6-9.3s-9.6,4.1-9.6,9.3,4.1,9.2,9.6,9.2c5.5,0,9.6-4,9.6-9.2m27.1,0c0-5.2-4.3-9.3-9.7-9.3s-9.6,4.1-9.6,9.3,4.1,9.2,9.6,9.2c5.6,0,9.7-3.9,9.7-9.2m24.6,10.7c-3.2,0-6.3-.4-9.6-1.3l-1.8-.5,3.9-14.4,1.8,.5c2.6,.7,3.5,.8,5.2,.8,6.5,0,8.7-2.2,8.7-15.3V72.8h15v64.7h89.8V72.8h15v8.8h49c11.4,0,19,3,25.2,10.2,4.7,5.3,7.3,13.7,7.3,23.5v37.3h-188v.8c.6,11.4-1.5,19.6-6.2,24.5-5,5.2-12,5.2-15.3,5.2h0Zm128.1-45.7h66.5v-22.3c0-6-1.2-10.1-3.8-13.3-2.9-3.5-7.5-5.3-13.7-5.3h-49v40.9Zm42.2-78.6c0-5.3-4.3-9.4-9.9-9.4s-9.9,4.2-9.9,9.4,4.2,9.5,9.9,9.5,9.9-4.1,9.9-9.5'/%3E%3Cpath class='cls-2' d='M104.8,223.1c-5.5,0-9.6-4-9.6-9.3s4.2-9.2,9.6-9.2,9.7,4,9.7,9.2c.1,5.3-4.1,9.3-9.7,9.3m-17.3-9.4c0-5.1-4.2-9.2-9.6-9.2s-9.6,4-9.6,9.2,4.1,9.3,9.6,9.3,9.6-3.9,9.6-9.3m233.3,126.3c0-5.2-4.2-9.3-9.6-9.3s-9.6,4.1-9.6,9.3,4.1,9.2,9.6,9.2c5.5,0,9.6-3.9,9.6-9.2m27.1,0c0-5.2-4.3-9.3-9.7-9.3s-9.6,4.1-9.6,9.3,4.1,9.2,9.6,9.2c5.6,0,9.7-3.9,9.7-9.2m83.7-120.8c0-5.1-4.2-9.2-9.6-9.2s-9.6,4-9.6,9.2,4.1,9.3,9.6,9.3,9.6-4,9.6-9.3m27.1,0c0-5.1-4.3-9.2-9.7-9.2s-9.6,4-9.6,9.2,4.1,9.3,9.6,9.3c5.5,0,9.7-4,9.7-9.3m-215.4,101l.2-.2h290.7v-117.1h-15v102.1h-56.7v-64.7h-20.8c-28.5,0-46.9,15.6-46.9,39.8,0,9.1,2.9,17.1,8.6,23.7l1.1,1.3h-71.3v-64.8h-15v64.7h-65.4l.3-1c1.5-4.3,2.2-8.8,2.2-13.6,0-24.3-18.4-42.7-42.7-42.7s-41.7,18.8-41.7,42.7c0,4.6,.7,9.1,2.2,13.6l.3,1h-60.8v-71.7h-15v7h-4.5c-28.3,0-48,16.4-48,39.9,0,19.2,12.6,39.8,48,39.8h89.6l.2,.2c7.9,8,18.5,12.5,29.8,12.5s22.8-4.5,30.6-12.5m-2.9-29.9c0,15.6-11.9,27.3-27.7,27.3s-26.7-12-26.7-27.3,11.7-27.6,26.7-27.6c16,0,27.7,11.6,27.7,27.6m207.2-35v49.7h-22l-.2-.1c-9.8-5.8-15.5-14.8-15.5-24.8,0-16.1,14.1-24.8,27.3-24.8h10.4Zm-350,0v49.7h-9.1c-14.1,0-28.4-7.7-28.4-24.8,0-15.4,14.7-24.9,28.4-24.9h9.1Zm479.8-52.4h-15v117.1h15v-117.1Z'/%3E%3Cpath class='cls-2' d='M105.2,390.7c-5.5,0-9.6-4-9.6-9.3s4.2-9.2,9.6-9.2,9.7,4,9.7,9.2c0,5.3-4.2,9.3-9.7,9.3m-17.4-9.3c0-5.1-4.2-9.2-9.6-9.2s-9.6,4-9.6,9.2,4.1,9.3,9.6,9.3,9.6-4,9.6-9.3m116.9,106.2v-79.7h-20.8c-28.5,0-46.9,15.6-46.9,39.8,0,9.1,2.9,17.1,8.6,23.6l1.1,1.3h-33.7v-71.7h-15v7h-4.5c-28.3,0-48,16.4-48,39.9,0,19.2,12.6,39.8,48,39.8h111.2Zm-15-64.7v49.7h-22l-.2-.1c-9.8-5.8-15.5-14.8-15.5-24.8,0-12,9.6-24.8,27.3-24.8h10.4Zm-91.8,0v49.7h-9.1c-14.1,0-28.4-7.7-28.4-24.8,0-15.4,14.7-24.9,28.4-24.9h9.1Zm89.3-36.2c0-5.3-4.3-9.5-9.9-9.5s-9.9,4.2-9.9,9.5,4.2,9.5,9.9,9.5c5.6-.1,9.9-4.1,9.9-9.5m146.9,7.4c0-5.3-4.3-9.5-9.9-9.5s-9.9,4.2-9.9,9.5,4.2,9.5,9.9,9.5c5.7-.1,9.9-4.1,9.9-9.5m139,93.7l.2-.2h60.9v-117.1h-15v102.1h-36.5l.3-1c1.5-4.3,2.2-8.8,2.2-13.6,0-24.3-18.4-42.7-42.7-42.7s-41.7,18.8-41.7,42.7c0,4.6,.7,9.1,2.2,13.6l.3,1h-29.9v-22.3c0-9.8-2.6-18.1-7.3-23.5-6.2-7.1-13.7-10.2-25.2-10.2h-47.4v-8.8h-15v64.7h-36.1v-102h-15v117.1h185.1l.2,.2c7.9,8.1,18.5,12.5,29.8,12.5s22.8-4.5,30.6-12.5m-2.9-29.9c0,15.6-11.9,27.3-27.7,27.3s-26.7-12-26.7-27.3,11.7-27.6,26.7-27.6c16.1,0,27.7,11.6,27.7,27.6m-176.8-26.2h47.4c6.3,0,10.9,1.8,13.7,5.3,2.6,3.2,3.8,7.3,3.8,13.3v22.3h-64.9v-40.9Zm284-61.2h-15v117.1h15v-117.1Z'/%3E%3Cpath class='cls-1' d='M601.8,800.2H27.2c-15,0-27.2-12.2-27.2-27.2v-188.5c0-15,12.2-27.2,27.2-27.2H601.8c15,0,27.2,12.2,27.2,27.2v188.5c-.1,15-12.2,27.2-27.2,27.2'/%3E%3Cpath class='cls-2' d='M137.7,724.2l-38.2-129.3H46c17.8,53.6,55.8,168.4,56.3,168.4h67.4l55.3-168.4h-52.9l-34.4,129.3Z'/%3E%3Cpolygon class='cls-2' points='582.8 594.9 405.5 594.9 418.8 633.5 475.5 633.5 475.5 763.3 526.4 763.3 526.4 633.5 582.9 633.5 582.8 594.9'/%3E%3Cpath class='cls-3' d='M399,644.8l5.4,11.9s-38.4,32.2-79.1,106.7c0,0-17.7-31.2-24.1-40.4l6.3-24.5,17.5,19.8c0-.1,46.1-55.2,74-73.5'/%3E%3Cpath class='cls-2' d='M335.8,694.9c10.4-11.6,24.4-26.5,37.9-38.8-11.2-33.2-20.8-61.2-21-61.2h-67.4l-55.3,168.4h53l34.3-135.8c0,.1,9.2,33.7,18.5,67.4'/%3E%3Cpath class='cls-2' d='M347.9,738.7c4.1,14.6,6.9,24.6,7,24.6h54.9s-12.2-36.4-25.4-75.3c-10.2,12.3-22.9,29.1-36.5,50.7'/%3E%3C/svg%3E");
    background-size: contain;
    background-repeat: no-repeat;
    background-position: center;
    margin-inline-end: 12px; }

.flex.gap-4 {
    justify-content: center;
}

.s-user-menu-login-btn svg {
    fill: #ffffff;
}

div#product-367251135 > div:nth-of-type(2) > div:nth-of-type(2) {
    display: none;
}

.s-advertisement-content {
    display: flex !important;
    align-items: center;
    overflow: hidden !important;
    position: relative;
    width: 100%;
    padding: 10px 0;
}

.s-advertisement-content-main {
    display: inline-flex !important;
    align-items: center;
    gap: 8px;
    white-space: nowrap;
    animation: sallaMarquee 20s linear infinite;
    will-change: transform;
}

.s-advertisement-content-main:hover {
    animation-play-state: paused;
}

@keyframes sallaMarquee {
    0% {
        transform: translateX(-100vw);
    }

    100% {
        transform: translateX(100vw);
    }
}

.s-button-text {
    align-items: normal;
    overflow: unset;
    pointer-events: none;
    text-overflow: ellipsis;
    transition-duration: .3s;
    transition-property: opacity;
    transition-timing-function: cubic-bezier(.4,0,.2,1);
    white-space: nowrap;
}

section:nth-child(2).s-block.s-block--photos-slider {
    margin-top: -12px;
}

@media(max-width: 767px) {
    .swiper.s-slider-container.swiper-initialized.swiper-horizontal.swiper-rtl.swiper-backface-hidden {
        padding: 0;
    }

    salla-slider.photos-slider .swiper-slide {
        width: 100%;
        margin: 0;
        padding: 0;
        border-radius: 0;
    }

    .swiper-wrapper {
        border-radius: 0;
    }
}

.index .s-block--photos-slider {
    max-width: 100% !important;
    width: 100%;
    padding: 0 !important;
}

.index .s-block--photos-slider salla-slider {
    max-width: 1400px !important;
    margin: 0 auto;
}

.index .s-block--photos-slider img {
    width: 100% !important;
    height: auto !important;
    border-radius: 0 !important;
    object-fit: cover;
}

@media (max-width: 768px) {
    .index .s-block--photos-slider salla-slider {
        max-width: 100% !important;
    }
}

@media (min-width: 768px) {
    salla-slider.photos-slider .swiper-slide {
        margin-left: 0;
        margin-right: 0;
        padding: 0;
    }
}

.index .s-block--photos-slider {
    max-width: 1280px !important;
    margin: 15px auto !important;
    padding: 0 15px !important;
}

.index .s-block--photos-slider .swiper-slide {
    width: 100% !important;
}

.index .s-block--photos-slider .swiper-container, .index .s-block--photos-slider .s-slider-container {
    overflow: hidden !important;
}

@media only screen and (min-width: 992px) {
    #mainnav .header-signInBtn {
        background: linear-gradient(45deg, var(--gradient-second), var(--gradient-first)) !important;
    }
}

.footer-is-dark .store-footer__inner {
    background-color: #f4f4f4;
}

span.badge.badge--ribbon.badge--primary.absolute.right-0.top-0.p-3.rounded-sm.my-bg-light ,body:not(.cls-promotion1).product-single .sidebar .promotion-title{
    background: linear-gradient(to left,var(--main-color),var(--main-text-color2))!important;
    color: #ffffff!important;
    font-size: 13px;
    animation: pulse 5s infinite!important;
}

@keyframes pulse {
    0% {
        opacity: 1;
        box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
    }

    50% {
        opacity: 0.5;
        box-shadow: 0 10px 30px rgba(52, 152, 219, 0.5);
    }

    100% {
        opacity: 1;
        box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
    }
}

#app.btns-gradient .btn-gradient, body#app.btns-gradient .s-button-primary {
    background: linear-gradient(45deg, var(--gradient-second), var(--gradient-first)) !important;
    border-width: 0 !important;
    color: var(--gradient-text-color) !important;
    fill: var(--gradient-text-color) !important;
}

:root {
    --color-primary: #5b7571;
    --color-primary-dark: #354f4b;
    --color-primary-light: #819b97;
    --color-primary-v-light: #b4ceca;
    --color-primary-reverse: #ffffff;
    --pc-zoom-scale: 3;
    --dm-bg-main: #23312e;
    --dm-bg-sec: #0c6463;
    --dm-text-main: #ffffff;
    --dm-menus-bg: #061910;
    --dm-menus-text: #061910;
    --dm-p-bg: #041710;
    --dm-p-text: #ffffff;
    --dm-bg-main: #060a09;
    --dm-bg-sec: #101716;
    --dm-text-main: #ffffff;
    --dm-text-sec: #ededed;
    --dm-menus-bg: #23302d;
    --dm-menus-text: #ffffff;
}

.dark #app {
    --gradient-first: #3f5451;
    --gradient-second: #78928e;
    --gradient-text-color: #ffffff;
}

.dark .footer-is-dark .store-footer__inner {
    background-color: #121f1c;
}

.index .s-block--photos-slider img {
    width: 100% !important;
    height: auto !important;
    border-radius: 12px !important;
}

.store-footer__inner {
    --footer-bg-color: #ffffff;
    --footer-text-color: #f9f9f9;
    background: linear-gradient(90deg,transparent,var(--main-color),var(--main-text-color2));
    background-color: var(--main-color) !important;
    background-repeat: no-repeat no-repeat;
    background-position: center center;
    animation: gradient 11s ease infinite !important;
    border: 0;
}

.store-footer a img.main-logo.light-logo.h-auto.w-auto.max-w-full.object-contain {
    filter: invert(1) brightness(4.5);
}

@media (min-width: 1024px) {
    .store-footer .footer-container {
        display: flex !important;
        flex-direction: row !important;
        justify-content: space-between;
        align-items: flex-start;
        position: relative;
        padding-top: 110px !important;
        padding-bottom: 70px !important;
    }

    .store-footer .footer_logo {
        position: absolute !important;
        top: 10px;
        left: 50%;
        transform: translateX(-50%);
        margin: 0 !important;
        max-width: 160px !important;
    }

    .store-footer .footer_top {
        order: 1;
        width: 25%;
        padding: 0 !important;
    }

    .store-footer .footer-links {
        order: 2;
        width: 25%;
    }

    .store-footer .footer-contact {
        order: 3;
        width: 20%;
        margin: 0 !important;
    }

    .store-footer .footer-bottom__inside-footer-top {
        order: 4;
        width: 100%;
        display: flex;
        flex-direction: column;
        justify-content: flex-start;
        padding: 0 !important;
    }

    .store-footer .footer-tax-wrapper {
        position: absolute;
        bottom: 0;
        right: 20px;
        margin: 0 !important;
    }

    .store-footer salla-trust-badges.s-trust-badges-wrapper {
        position: absolute;
        bottom: 0;
        right: 200px;
        margin: 0 !important;
    }

    .store-footer .footer-foot {
        justify-content: space-between !important;
        border-top: 1px solid rgba(255, 255, 255, 0.15);
        padding-top: 15px;
    }

    .store-footer .footer-foot > span {
        order: 2;
        margin: 0 !important;
        text-align: right;
    }

    .store-footer .footer-foot .payments-wrapper {
        order: 1;
        justify-content: flex-end !important;
        width: auto !important;
    }

    .store-footer .footer-foot .payments-wrapper li {
        width: auto !important;
    }

    .store-footer > .line.border-dashed {
        display: none !important;
    }

    .store-footer .footer_top p {
        text-align: right;
        font-size: 13px !important;
        line-height: 1.8;
    }

    .store-footer .footer-social-outer {
        justify-content: flex-start;
        margin-top: 20px;
    }

    .store-footer .s-social-link a {
        background-color: transparent !important;
        border: 1px solid #ffffff;
        border-radius: 50% !important;
        width: 38px !important;
        height: 38px !important;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: all 0.3s ease;
    }

    .store-footer .s-social-link a svg {
        fill: #ffffff !important;
        width: 16px;
        height: 16px;
    }

    .store-footer .s-social-link a:hover {
        background-color: #ffffff !important;
    }

    .store-footer .s-social-link a:hover svg {
        fill: var(--color-primary) !important;
    }

    .store-footer .footer-links h3, .store-footer .footer-contact h3, .store-footer salla-apps-icons h3 {
        text-align: center !important;
        margin-bottom: 25px !important;
        font-size: 18px !important;
        color: #ffffff !important;
    }

    .store-footer .footer-list {
        display: flex !important;
        flex-direction: column !important;
        align-items: center !important;
        gap: 12px;
    }

    .store-footer .footer-list__item {
        margin: 0 !important;
        width: auto;
    }

    .store-footer .footer-list__item a {
        color: #ffffff !important;
        font-size: 14px !important;
        transition: opacity 0.3s ease;
    }

    .store-footer .footer-list__item a:hover {
        opacity: 0.7;
    }

    .store-footer .s-contacts-list-vertical, .store-footer .s-contacts-list-horizontal {
        display: flex;
        flex-direction: column !important;
        align-items: center !important;
        gap: 12px !important;
    }

    .store-footer .s-contacts-item {
        justify-content: center !important;
        padding: 0 !important;
        border: none !important;
    }

    .store-footer .s-contacts-item .unicode {
        display: none !important;
    }

    .store-footer .s-contacts-icon {
        border: 1px solid #ffffff;
        border-radius: 50% !important;
        width: 40px !important;
        height: 40px !important;
        display: flex;
        align-items: center;
        justify-content: center;
        background: transparent !important;
        transition: all 0.3s ease;
    }

    .store-footer .s-contacts-icon svg {
        fill: #ffffff !important;
        width: 18px;
        height: 18px;
    }

    .store-footer .s-contacts-item:hover .s-contacts-icon {
        background-color: #ffffff !important;
    }

    .store-footer .s-contacts-item:hover .s-contacts-icon svg {
        fill: var(--color-primary) !important;
    }

    .store-footer .s-apps-icons-list {
        display: flex;
        flex-direction: row;
        justify-content: center;
        gap: 10px;
    }

    .store-footer .s-apps-icons-item div {
        margin: 0 !important;
    }

    .store-footer .footer-tax-number p, .store-footer .footer-tax-number b, .store-footer salla-trust-badges .s-trust-badges-label, .store-footer salla-trust-badges .s-trust-badges-number {
        color: #ffffff !important;
    }

    .store-footer * {
        color: #ffffff;
    }

    .store-footer .footer_logo {
        margin: 0 auto 30px !important;
        display: flex;
        justify-content: center;
    }

    .store-footer .footer_top p {
        text-align: center;
    }

    .store-footer .footer-social-outer {
        justify-content: center;
        margin-bottom: 40px;
    }

    .store-footer .footer-tax-wrapper, .store-footer salla-trust-badges.s-trust-badges-wrapper {
        justify-content: center !important;
        margin-top: 20px !important;
        margin-bottom: 20px !important;
    }

    .store-footer .footer-foot {
        flex-direction: column !important;
        align-items: center !important;
        gap: 15px;
    }

    .store-footer .footer-foot > span {
        text-align: center;
    }
}

.s-block.enhanced-features {
    position: relative !important;
    padding-top: 80px !important;
    background-color: transparent !important;
    /* background-image: url("data:image/svg+xml,%3Csvg width='20' height='20' viewBox='0 0 20 20' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M0 0h20v20H0V0zm10 10l10 10H0L10 10z' fill='%23999999' fill-opacity='0.05' fill-rule='evenodd'/%3E%3C/svg%3E") !important;
*/} 

.s-block.enhanced-features .features--title-outer {
    position: absolute !important;
    top: 15px !important;
    right: 15px !important;
    background-color: #243532 !important;
    padding: 8px 24px !important;
    border-radius: 6px !important;
    text-align: center !important;
    z-index: 10 !important;
}

.s-block.enhanced-features .features--title-outer h3 {
    color: #ffffff !important;
    font-size: 15px !important;
    font-weight: 700 !important;
    margin: 0 !important;
}

.s-block.enhanced-features .features--title-outer p {
    display: none !important;
}

.s-block.enhanced-features .s-block--features__item {
    display: block !important;
    position: relative !important;
    background: transparent !important;
    box-shadow: none !important;
    border: none !important;
    padding: 0 !important;
    height: 180px !important;
    grid-template-columns: none !important;
    grid-template-rows: none !important;
}

.s-block.enhanced-features .feature-icon {
    position: absolute !important;
    top: 0 !important;
    left: 0 !important;
    width: 100% !important;
    height: 86px !important;
    background-color: var(--color-primary, #5b7571) !important;
    border-radius: 50px 0 0 50px !important;
    display: flex !important;
    justify-content: center !important;
    align-items: center !important;
    margin: 0 !important;
    z-index: 1 !important;
    grid-column: auto !important;
    grid-row: auto !important;
    animation: float 4s ease-in-out infinite;
    transition: all .4s ease;
    perspective: 1000px;
    border-radius: 5rem 0!important
}

.s-block.enhanced-features .feature-icon::after {
    display: none !important;
}

.s-block.enhanced-features .feature-icon i, .s-block.enhanced-features .feature-icon svg {
    color: #ffffff !important;
    fill: #ffffff !important;
    font-size: 32px !important;
    position: relative !important;
    margin: 0 !important;
    padding: 0 !important;
    right: -10px !important;
}

.s-block.enhanced-features .s-block--features__item::after {
    content: '' !important;
    position: absolute !important;
    bottom: 0 !important;
    left: 0 !important;
    width: 100% !important;
    height: 88px !important;
    background-color: #0c1a17 !important;
    border-radius: 50px 0 0 50px !important;
    animation: float 4s ease-in-out infinite;
    transition: all .4s ease;
    perspective: 1000px;
    z-index: 1 !important;
    border-radius: 0 5rem!important
}

.s-block.enhanced-features .s-block--features__item h4 {
    position: absolute !important;
    top: 104px !important;
    left: 0 !important;
    width: 100% !important;
    text-align: center !important;
    z-index: 2 !important;
    color: #ffffff !important;
    font-size: 14px !important;
    font-weight: 700 !important;
    margin: 0 !important;
    padding: 0 35px 0 15px !important;    grid-column: auto !important;
    grid-row: auto !important;
    align-self: auto !important;
    animation: float 4s ease-in-out infinite;
    transition: all .4s ease;
    perspective: 1000px;
}

.s-block.enhanced-features .s-block--features__item h4 .injaz_count {
    color: #ffffff !important;
}

.s-block.enhanced-features .s-block--features__item p {
    position: absolute !important;
    top: 135px !important;
    left: 0 !important;
    width: 100% !important;
    text-align: center !important;
    z-index: 2 !important;
    color: #cbd5e1 !important;
    font-size: 12px !important;
    margin: 0 !important;
    padding: 0 35px 0 15px !important;
    grid-column: auto !important;
    grid-row: auto !important;
    align-self: auto !important;
    animation: float 4s ease-in-out infinite;
    transition: all .4s ease;
    perspective: 1000px;
}

@keyframes float {
    0% {
        transform: translatey(0px);
    }

    50% {
        transform: translatey(-20px);
    }

    100% {
        transform: translatey(0px);
    }
}

.wa-s-n {
    bottom: 90px !important;
}

#app .mm-ocd .mm-ocd__content, #app .mm-ocd .mm-ocd__content #mobile-menu ,.mm-spn.mm-spn--navbar ul {
    background: linear-gradient(to left, var(--main-color) , #222127) !important;
}

#app .mm-ocd .mm-ocd__content, #app .mm-ocd .mm-ocd__content #mobile-menu {
    color: #fff !important;
}

@media (max-width: 991px) {
    #app .mm-ocd .mm-ocd__content {
        right: 0;
        width: 75% !important;
        height: 90% !important;
        text-align: right;
        overflow-y: scroll;
        -webkit-transition: all .7s ease;
        transition: all .7s ease;
        border-radius: 8px 0 15px 10px;
        margin: 70px 20px 0 0;
    }
}

.main-menu li.root-level>a {
    font-size: 12px;
    /* margin: 0 -14px 0 0; */
    font-weight: 200;
    color: #fff;
}

.mm-spn li {
    color: #fff !important;
    margin: 5px 5px 10px;
    border: #1f1a13 solid 0 !important;
    /* background: linear-gradient(to left,transparent,var(--main-text-color2)) !important; */
    box-shadow: 2.5px 2.5px 5px #22232c94,-2.5px -2.5px 5px #21232e00;
}

.navbar-brand {
    animation: wiggle 4s infinite;
    animation-direction: alternate;
}
.showPreviewBtn {
     top: 11rem;
 
}
#salla-modal > div.s-modal-wrapper > div > div.s-modal-header:before, #app > div.mm-ocd.mm-ocd--right.mm-ocd--open > div.mm-ocd__content:before {
    display: block !important;
    content: '';
    /* border: none; 
    /* border-radius: 0; */
    background: var(--logo);
    background-color: transparent;
    background-size: contain;
    background-repeat: no-repeat;
    background-position: center;
    width: 70%;
    height: 101px;
    margin: 0px auto;
    filter: brightness(15.5);
}
 

.mm-ocd__content::-webkit-scrollbar {
    display: none!important
}
 
 @media(max-width:767px){

.s-payments-list {
    zoom: 81%;
}}
 .dark .store-footer .footer_logo {
    filter: invert(1)  brightness(14.5);
}
.know-more-inner {
    background-color: transparent;
    background-color: var(--bg-color, transparent);
    color: #444442;
    color: var(--text-color, #444442);
    background: linear-gradient(90deg, #405a56, var(--main-color), var(--main-text-color2));
}::-webkit-scrollbar-track {
    -webkit-box-shadow: inset 0 0 6px var(--main-text-color2);
    background-color: #f5f5f5
}

::-webkit-scrollbar {
    width: 3px;
    border-radius: 1rem 0 0 1rem;
    background-color: #f5f5f5
}

::-webkit-scrollbar-thumb {
    background-color: var(--main-text-color2)
}
/* 
body:before {
    content: '';
    width: 100%;
    height: 100%;
    background: linear-gradient(to left,#f9f9f9,#f9f9f9)!important;
    position: fixed;
    z-index: 999999;
    transform: scale(0);
    animation-name: pupup;
    animation-duration: 1s
}

@keyframes pupup {
    0% {
        transform: scale(1)
    }

    18% {
        transform: scale(1)
    }

    80% {
        transform: scale(1)
    }

    100% {
        transform: scale(0)
    }
}

body:after {
    content: '';
    width: 100%;
    height: 100%;
    top: 0;
    position: fixed;
    z-index: 999999;
    background-image: url("data:image/svg+xml,%3C%3Fxml version='1.0' encoding='UTF-8'%3F%3E%3Csvg id='Layer_1' data-name='Layer 1' xmlns='http://www.w3.org/2000/svg' viewBox='0 0 419 105.59'%3E%3Cdefs%3E%3Cstyle%3E .cls-1 %7B fill: %235b7571; %7D .cls-2 %7B fill: %231d1d1b; %7D %3C/style%3E%3C/defs%3E%3Cpath class='cls-1' d='M371.12,40.32c-4.58,9.03-8.6,17.15-12.8,25.19-5.08,9.71-10.36,19.3-15.45,29-3.82,7.28-9.29,11.06-17.95,11.08-8.71,.02-14.14-3.91-17.92-11.16-8.89-17.02-18.31-33.76-26.74-51.02-.35-.71-.39-1.74-1.72-2.11-1.82,7.22-3.69,14.41-5.43,21.63-2.85,11.83-9.37,21.57-18.52,29.12-7.96,6.57-17.77,9.77-28.1,11.07-10.57,1.33-21.17,.58-31.76,.68-14.79,.14-29.58,.04-44.37,.02-1.2,0-2.46,.31-3.69-.49V40.45h31.28c0,2.14,0,4.3,0,6.46,0,9.12-.04,18.24,0,27.36,0,1.62-.44,3.66,2.36,3.59,13.91-.34,27.86,.86,41.74-.73,11.67-1.34,19.81-8.63,23.03-19.9,4.12-14.42,8.27-28.84,12.64-43.19,3.61-11.85,15.28-17.18,26.02-12.15,3.71,1.74,6.38,4.66,8.35,8.12,9.36,16.49,18.63,33.03,27.9,49.57,1.84,3.29,3.5,6.68,5.19,9.93,1.01,.19,1.14-.49,1.4-1.02,9.83-19.75,21.36-38.55,31.99-57.85,3.57-6.48,9.01-10.62,17-10.47,8.49,.17,14.97,4.6,17.4,12.77,4.8,16.14,9.39,32.34,14.06,48.52,3.59,12.44,7.15,24.88,10.72,37.32,.43,1.52,.81,3.05,1.29,4.85h-31.23c-5.19-20.84-11.8-41.33-16.64-63.32Z'/%3E%3Cpath class='cls-2' d='M246.02,7.97c-2.79,9.47-5.5,18.62-8.31,28.16-5.05-3.6-10.16-6.32-16.06-7.33-2.7-.47-5.39-.48-8.09-.48-56.32-.02-112.65-.03-168.97,0-1.71,0-3.44,.14-5.12,.44-3.67,.66-5.51,2.9-5.47,6.7,.04,3.68,1.6,5.8,5.61,6.63,2.26,.47,4.65,.46,6.98,.46,18.12,.03,36.23-.07,54.35,.06,7.89,.06,15.74,.8,23.07,4.13,9.54,4.34,14.55,11.65,14.55,22.24,0,4.18,.02,8.34-1.16,12.44-3.71,12.95-13.6,18.24-25.63,20.91-8,1.78-16.15,1.54-24.27,1.53-26.87-.02-53.73,0-80.6,0-2.06,0-4.12,0-6.89,0,6.69-8.64,13-16.73,19.23-24.9,1.17-1.53,2.64-1.06,4.03-1.06,23.91-.03,47.82-.02,71.73,0,2.72,0,5.43-.01,8.07-.71,3.75-.99,5.43-3.36,5.3-7.34-.12-3.73-1.93-5.94-5.69-6.59-2.17-.37-4.41-.51-6.62-.52-20.33-.13-40.67,0-61-.39-8.23-.16-15.85-2.82-22.59-7.93C-.17,44.81-1.19,14.74,21.34,6.12c7.47-2.86,15.18-4.28,23.07-4.29,57.43-.1,114.86-.12,172.3,0,10.01,.02,19.77,1.9,29.32,6.15Z'/%3E%3C/svg%3E");
    left: 0;
    background-repeat: no-repeat;
    background-position: center;
    background-size: 25%;
    transform: scale(0);
    animation-name: pupup_logo;
    animation-duration: 1s
}

@keyframes pupup_logo {
    0% {
        transform: scale(0)
    }

    18% {
        transform: scale(1)
    }

    75% {
        transform: scale(1)
    }

    95% {
        transform: scale(0)
    }

    100% {
        transform: scale(0)
    }
} */
.showPreviewBtn {
    top: 14rem;
    right: 1rem;
}.s-advertisement {
    background-color: rgb(64, 92, 76) !important;
    background: linear-gradient(to left,var(--main-color),var(--main-text-color2)) !important;
}
@media(max-width: 767px) {
    .showPreviewBtn {
          top: 8rem;  right: 27vw;
    }
}li.mob-n-li.mob-categories.px-1.py-1 {
    align-content: center;
    text-align-last: center;
}
body.product-index .slide-per-view-3 {
    max-width: 30.3333%;
    width: 30.3333%;
}

 
nav#mobile-menu.mm-spn ul::-webkit-scrollbar {
    display: none!important
}.store-footer .footer-foot > span a {
    color: #08221e;
}.is-sticky-product-bar.product-single .store-footer {
    padding-bottom: 0;
}

/* ===== SDM CLS FIX 2026-12-25 (stage A: product gallery + brand logo) ===== */
salla-slider[id^="details-slider"] .swiper-slide {
  aspect-ratio: 1 / 1;
}
salla-slider[id^="details-slider"] .slide--one-fourth {
  aspect-ratio: 1 / 1;
  overflow: hidden;
}
salla-slider[id^="details-slider"] .slide--one-fourth img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}


.s-block--photos-slider salla-slider.photos-slider .swiper-wrapper {
  align-items: center;
}

.s-block--photos-slider salla-slider.photos-slider .swiper-slide {
  aspect-ratio: auto !important;
  height: auto !important;
  padding-left: 0 !important;
  padding-right: 0 !important;
}

.s-block--photos-slider salla-slider.photos-slider .swiper-slide > a {
  display: block;
  width: 100%;
  height: auto;
}

.s-block--photos-slider salla-slider.photos-slider .swiper-slide img {
  width: 100% !important;
  height: auto !important;
  max-height: none !important;
  object-fit: contain !important;
}

.s-block--fixed-banner .banner--fixed img {
  width: 100%;
  height: auto !important;
  object-fit: contain !important;
}
@media (min-width: 1024px) {
  #custom-magic-navbar .container {
    max-width: min(1440px, 98%);
    padding-left: 12px;
    padding-right: 12px;
  }

  #custom-magic-navbar .c-nav-ul {
    flex-wrap: nowrap;
    justify-content: center;
    gap: clamp(6px, 0.9vw, 24px);
    height: auto;
    min-height: 52px;
  }

  #custom-magic-navbar .c-nav-li {
    height: auto;
    flex-shrink: 0;
  }

  #custom-magic-navbar .c-nav-li > a {
    font-size: clamp(11.5px, 0.98vw, 15px);
    white-space: nowrap;
    height: 52px;
    gap: 3px;
  }

  #custom-magic-navbar .c-nav-li > a i {
    margin-right: 0 !important;
  }

  #custom-magic-navbar .c-nav-li:nth-last-child(-n+5) .c-sub-dropdown {
    right: auto;
    left: 100%;
    margin-right: 0;
    margin-left: -2px;
  }
}




.s-block--photos-slider salla-slider.photos-slider .swiper-wrapper {
  align-items: center;
}

.s-block--photos-slider salla-slider.photos-slider .swiper-slide {
  aspect-ratio: auto !important;
  height: auto !important;
  padding-left: 0 !important;
  padding-right: 0 !important;
}

.s-block--photos-slider salla-slider.photos-slider .swiper-slide > a {
  display: block;
  width: 100%;
  height: auto;
}

.s-block--photos-slider salla-slider.photos-slider .swiper-slide img {
  width: 100% !important;
  height: auto !important;
  max-height: none !important;
  object-fit: contain !important;
}

.s-block--fixed-banner .banner--fixed img {
  width: 100%;
  height: auto !important;
  object-fit: contain !important;
}

.s-block--photos-slider salla-slider.photos-slider .swiper-wrapper {
  align-items: center;
}

.s-block--photos-slider salla-slider.photos-slider .swiper-slide {
  aspect-ratio: auto !important;
  height: auto !important;
  box-sizing: border-box !important;
  padding-left: 0.5rem !important;
  padding-right: 0.5rem !important;
}

@media (min-width: 1024px) {
  .s-block--photos-slider salla-slider.photos-slider .swiper-slide {
    padding-left: 0.75rem !important;
    padding-right: 0.75rem !important;
  }
}

.s-block--photos-slider salla-slider.photos-slider .swiper-slide > a {
  display: block;
  width: 100%;
  height: auto;
  border-radius: 0.375rem;
  overflow: hidden;
}

.s-block--photos-slider salla-slider.photos-slider .swiper-slide img {
  width: 100% !important;
  height: auto !important;
  max-height: none !important;
  object-fit: contain !important;
  border-radius: 0.375rem;
}

.s-block--fixed-banner .banner--fixed img {
  width: 100%;
  height: auto !important;
  object-fit: contain !important;
}

.store-header #mainnav.h-icon-size-xl [data-external-guest-wishlist-btn] {
    display: none !important;
}#app salla-add-product-button button[product-id].s-button-primary{
background-color: var(--badge-bg-color, red);}

 
/* ===== END SDM CLS FIX ===== */
  `;

  function applyCustomStyles() {
    if (document.getElementById('injected-user-custom-css')) return;
    var styleElement = document.createElement('style');
    styleElement.id = 'injected-user-custom-css';
    styleElement.textContent = customCSS;
    document.head.appendChild(styleElement);
  }

  if (document.readyState === 'complete') {
    applyCustomStyles();
  } else {
    window.addEventListener('load', applyCustomStyles);
  }
})();













(() => {
  const STYLE_ID = 'sdm-categ-slider-style';

  const injectStyles = () => {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      .sub-nav-header.sdm-categ-slider {
        position: relative;
        overflow: visible;
      }
      .sub-nav-header.sdm-categ-slider.sdm-categ-has-overflow {
        padding-inline: 0;
      }
      @media (min-width: 768px) {
        .sub-nav-header.sdm-categ-slider.sdm-categ-has-overflow {
          padding-inline: 3rem;
        }
      }
      .sub-nav-header.sdm-categ-slider .categ-wrapper.sdm-categ-track {
        display: flex;
        flex-direction: row;
        flex-wrap: nowrap;
        align-items: flex-start;
        gap: 0.75rem;
        overflow-x: auto;
        overflow-y: hidden;
        scroll-behavior: smooth;
        scroll-snap-type: x proximity;
        scrollbar-width: none;
        -ms-overflow-style: none;
        -webkit-overflow-scrolling: touch;
        padding: 0.5rem 0.25rem 0.75rem;
        cursor: grab;
      }
      @media (min-width: 640px) {
        .sub-nav-header.sdm-categ-slider .categ-wrapper.sdm-categ-track {
          gap: 1rem;
        }
      }
      @media (min-width: 1024px) {
        .sub-nav-header.sdm-categ-slider .categ-wrapper.sdm-categ-track {
          gap: 1.25rem;
        }
      }
      .sub-nav-header.sdm-categ-slider .categ-wrapper.sdm-categ-track::-webkit-scrollbar {
        display: none;
      }
      .sub-nav-header.sdm-categ-slider .categ-wrapper.sdm-categ-track.sdm-categ-centered {
        justify-content: center;
        cursor: default;
      }
      .sub-nav-header.sdm-categ-slider .categ-wrapper.sdm-categ-track.sdm-dragging {
        scroll-behavior: auto;
        scroll-snap-type: none;
        cursor: grabbing;
        user-select: none;
      }
      .sub-nav-header.sdm-categ-slider .categ-entry {
        flex: 0 0 calc((100% - 2.25rem) / 3.35);
        min-width: 84px;
        max-width: 112px;
        scroll-snap-align: start;
      }
      @media (min-width: 640px) {
        .sub-nav-header.sdm-categ-slider .categ-entry {
          flex: 0 0 calc((100% - 4rem) / 5.3);
          max-width: 126px;
        }
      }
      @media (min-width: 1024px) {
        .sub-nav-header.sdm-categ-slider .categ-entry {
          flex: 0 0 calc((100% - 7.5rem) / 7.3);
          max-width: 136px;
        }
      }
      .sub-nav-header.sdm-categ-slider .categ-entry > a {
        display: flex;
        flex-direction: column;
        align-items: center;
        text-decoration: none;
      }
      .sub-nav-header.sdm-categ-slider .categ-entry .img-outer {
        width: 100%;
        aspect-ratio: 1 / 1;
        border-radius: 9999px;
        overflow: hidden;
        margin-inline: auto;
        background-color: #f4f7f2;
        border: 2px solid color-mix(in srgb, var(--color-primary, #5b7571) 24%, transparent);
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.06);
        transition: transform 0.28s ease, border-color 0.28s ease, box-shadow 0.28s ease;
        will-change: transform;
      }
      .sub-nav-header.sdm-categ-slider .categ-entry .img-outer img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
        transition: transform 0.35s ease;
        will-change: transform;
      }
      @media (hover: hover) and (pointer: fine) {
        .sub-nav-header.sdm-categ-slider .categ-entry:hover .img-outer {
          transform: translateY(-3px);
          border-color: var(--color-primary, #5b7571);
          box-shadow: 0 8px 18px color-mix(in srgb, var(--color-primary, #5b7571) 26%, transparent);
        }
        .sub-nav-header.sdm-categ-slider .categ-entry:hover .img-outer img {
          transform: scale(1.06);
        }
      }
      .sub-nav-header.sdm-categ-slider .categ-entry h3 {
        margin-top: 0.5rem;
        font-size: 0.85rem;
        font-weight: 700;
        line-height: 1.35;
        text-align: center;
        color: var(--color-text, #222222);
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
      }
      html.dark .sub-nav-header.sdm-categ-slider .categ-entry h3,
      .dark .sub-nav-header.sdm-categ-slider .categ-entry h3 {
        color: var(--dm-text-main, #ffffff);
      }
      html.dark .sub-nav-header.sdm-categ-slider .categ-entry .img-outer,
      .dark .sub-nav-header.sdm-categ-slider .categ-entry .img-outer {
        background-color: var(--dm-bg-sec, #101716);
        border-color: rgba(255, 255, 255, 0.18);
      }
      .sub-nav-header.sdm-categ-slider .sdm-categ-nav {
        position: absolute;
        top: calc(50% - 14px);
        transform: translateY(-50%);
        z-index: 8;
        width: 32px;
        height: 32px;
        border-radius: 9999px;
        border: 1px solid rgba(91, 117, 113, 0.28);
        background-color: rgba(255, 255, 255, 0.94);
        color: var(--color-primary, #5b7571);
        display: none;
        align-items: center;
        justify-content: center;
        padding: 0;
        cursor: pointer;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.12);
        backdrop-filter: blur(6px);
        transition: transform 0.2s ease, background-color 0.2s ease, color 0.2s ease, border-color 0.2s ease, opacity 0.2s ease;
        will-change: transform, opacity;
      }
      @media (min-width: 768px) {
        .sub-nav-header.sdm-categ-slider .sdm-categ-nav {
          width: 38px;
          height: 38px;
        }
      }
      .sub-nav-header.sdm-categ-slider.sdm-categ-has-overflow .sdm-categ-nav {
        display: inline-flex;
      }
      .sub-nav-header.sdm-categ-slider .sdm-categ-prev {
        inset-inline-start: 4px;
      }
      .sub-nav-header.sdm-categ-slider .sdm-categ-next {
        inset-inline-end: 4px;
      }
      [dir="rtl"] .sub-nav-header.sdm-categ-slider .sdm-categ-nav svg {
        transform: scaleX(-1);
      }
      .sub-nav-header.sdm-categ-slider .sdm-categ-nav:hover {
        background-color: var(--color-primary, #5b7571);
        border-color: var(--color-primary, #5b7571);
        color: var(--color-primary-reverse, #ffffff);
      }
      .sub-nav-header.sdm-categ-slider .sdm-categ-nav:focus-visible {
        outline: 2px solid var(--color-primary, #5b7571);
        outline-offset: 2px;
      }
      html.dark .sub-nav-header.sdm-categ-slider .sdm-categ-nav,
      .dark .sub-nav-header.sdm-categ-slider .sdm-categ-nav {
        background-color: rgba(16, 23, 22, 0.92);
        color: var(--dm-text-main, #ffffff);
        border-color: rgba(255, 255, 255, 0.22);
      }
      html.dark .sub-nav-header.sdm-categ-slider .sdm-categ-nav:hover,
      .dark .sub-nav-header.sdm-categ-slider .sdm-categ-nav:hover {
        background-color: var(--color-primary, #5b7571);
        border-color: var(--color-primary, #5b7571);
        color: #ffffff;
      }
    `;
    document.head.appendChild(style);
  };

  const createArrowSvg = (isPrev) => {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('width', '18');
    svg.setAttribute('height', '18');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '2.2');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', isPrev ? 'M15 18l-6-6 6-6' : 'M9 18l6-6-6-6');
    svg.appendChild(path);
    return svg;
  };

  const initSlider = (track) => {
    if (!track || track.dataset.sdmSliderInit === '1') return;
    const header = track.closest('.sub-nav-header');
    if (!header) return;
    const items = track.querySelectorAll('.categ-entry');
    if (!items.length) return;

    track.dataset.sdmSliderInit = '1';
    header.classList.add('sdm-categ-slider');
    track.classList.add('sdm-categ-track');

    const prevBtn = document.createElement('button');
    prevBtn.type = 'button';
    prevBtn.className = 'sdm-categ-nav sdm-categ-prev';
    prevBtn.setAttribute('aria-label', 'السابق');
    prevBtn.appendChild(createArrowSvg(true));

    const nextBtn = document.createElement('button');
    nextBtn.type = 'button';
    nextBtn.className = 'sdm-categ-nav sdm-categ-next';
    nextBtn.setAttribute('aria-label', 'التالي');
    nextBtn.appendChild(createArrowSvg(false));

    header.appendChild(prevBtn);
    header.appendChild(nextBtn);

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let autoTimer = null;
    let resumeTimer = null;
    let isHovered = false;
    let isFocused = false;
    let isTouching = false;
    let isDragging = false;
    let suppressClick = false;
    let dragStartX = 0;
    let dragStartScrollLeft = 0;

    const isRtl = () => getComputedStyle(track).direction === 'rtl';

    const getStep = (count) => {
      const first = track.querySelector('.categ-entry');
      if (!first) return 220;
      const styles = getComputedStyle(track);
      const gap = parseFloat(styles.columnGap || styles.gap) || 12;
      return (first.getBoundingClientRect().width + gap) * count;
    };

    const getEdges = () => {
      const list = track.querySelectorAll('.categ-entry');
      if (!list.length) return { atStart: true, atEnd: true };
      const tRect = track.getBoundingClientRect();
      const fRect = list[0].getBoundingClientRect();
      const lRect = list[list.length - 1].getBoundingClientRect();
      if (isRtl()) {
        return {
          atStart: fRect.right <= tRect.right + 4,
          atEnd: lRect.left >= tRect.left - 4,
        };
      }
      return {
        atStart: fRect.left >= tRect.left - 4,
        atEnd: lRect.right <= tRect.right + 4,
      };
    };

    const updateOverflow = () => {
      const hasOverflow = track.scrollWidth - track.clientWidth > 4;
      header.classList.toggle('sdm-categ-has-overflow', hasOverflow);
      track.classList.toggle('sdm-categ-centered', !hasOverflow);
      return hasOverflow;
    };

    const slideBy = (direction, itemCount) => {
      if (!updateOverflow()) return;
      const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
      const rtl = isRtl();
      const { atStart, atEnd } = getEdges();
      const step = getStep(itemCount);

      if (direction > 0) {
        if (atEnd) {
          if (rtl) {
            track.scrollTo({ left: track.scrollLeft < 0 ? 0 : maxScroll, behavior: 'smooth' });
          } else {
            track.scrollTo({ left: 0, behavior: 'smooth' });
          }
          return;
        }
        track.scrollBy({ left: rtl ? -step : step, behavior: 'smooth' });
      } else {
        if (atStart) {
          if (rtl) {
            track.scrollTo({ left: track.scrollLeft > 2 ? 0 : -maxScroll, behavior: 'smooth' });
          } else {
            track.scrollTo({ left: maxScroll, behavior: 'smooth' });
          }
          return;
        }
        track.scrollBy({ left: rtl ? step : -step, behavior: 'smooth' });
      }
    };

    const stopAutoplay = () => {
      if (autoTimer) {
        clearInterval(autoTimer);
        autoTimer = null;
      }
    };

    const startAutoplay = () => {
      stopAutoplay();
      if (reducedMotion.matches || document.hidden || isHovered || isFocused || isTouching || isDragging) return;
      if (!updateOverflow()) return;
      autoTimer = setInterval(() => {
        if (!document.contains(track)) {
          stopAutoplay();
          document.removeEventListener('visibilitychange', handleVisibility);
          return;
        }
        if (document.hidden || isHovered || isFocused || isTouching || isDragging) return;
        slideBy(1, 1);
      }, 3200);
    };

    const scheduleResume = (delay) => {
      if (resumeTimer) clearTimeout(resumeTimer);
      resumeTimer = setTimeout(() => {
        startAutoplay();
      }, delay);
    };

    const handleVisibility = () => {
      if (document.hidden) {
        stopAutoplay();
      } else {
        startAutoplay();
      }
    };

    prevBtn.addEventListener('click', () => {
      stopAutoplay();
      slideBy(-1, 2);
      scheduleResume(4000);
    });

    nextBtn.addEventListener('click', () => {
      stopAutoplay();
      slideBy(1, 2);
      scheduleResume(4000);
    });

    header.addEventListener('mouseenter', () => {
      isHovered = true;
      stopAutoplay();
    });

    header.addEventListener('mouseleave', () => {
      isHovered = false;
      startAutoplay();
    });

    header.addEventListener('focusin', () => {
      isFocused = true;
      stopAutoplay();
    });

    header.addEventListener('focusout', () => {
      if (!header.contains(document.activeElement)) {
        isFocused = false;
        startAutoplay();
      }
    });

    track.addEventListener('touchstart', () => {
      isTouching = true;
      stopAutoplay();
    }, { passive: true });

    track.addEventListener('touchend', () => {
      isTouching = false;
      scheduleResume(2600);
    }, { passive: true });

    track.addEventListener('dragstart', (e) => {
      e.preventDefault();
    });

    track.addEventListener('mousedown', (e) => {
      if (e.button !== 0 || !updateOverflow()) return;
      isDragging = true;
      suppressClick = false;
      dragStartX = e.clientX;
      dragStartScrollLeft = track.scrollLeft;
      track.classList.add('sdm-dragging');
      stopAutoplay();
    });

    window.addEventListener('mousemove', (e) => {
      if (!isDragging) return;
      const delta = e.clientX - dragStartX;
      if (Math.abs(delta) > 6) {
        suppressClick = true;
      }
      track.scrollLeft = dragStartScrollLeft - delta;
    });

    window.addEventListener('mouseup', () => {
      if (!isDragging) return;
      isDragging = false;
      track.classList.remove('sdm-dragging');
      scheduleResume(3000);
    });

    track.addEventListener('click', (e) => {
      if (suppressClick) {
        e.preventDefault();
        e.stopPropagation();
        suppressClick = false;
      }
    }, true);

    document.addEventListener('visibilitychange', handleVisibility);

    if (typeof ResizeObserver === 'function') {
      const resizeObserver = new ResizeObserver(() => {
        if (!document.contains(track)) {
          resizeObserver.disconnect();
          return;
        }
        if (updateOverflow()) {
          startAutoplay();
        } else {
          stopAutoplay();
        }
      });
      resizeObserver.observe(track);
    } else {
      window.addEventListener('resize', updateOverflow);
    }

    updateOverflow();
    startAutoplay();
  };

  const scanAndInit = () => {
    injectStyles();
    document.querySelectorAll('.sub-nav-header .categ-wrapper').forEach(initSlider);
  };

  const start = () => {
    scanAndInit();
    const observer = new MutationObserver(() => {
      scanAndInit();
    });
    observer.observe(document.body, { childList: true, subtree: true });
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start, { once: true });
  } else {
    start();
  }
})();






(() => {
  const STYLE_ID = 'sdm-drawer-filters-style';
  const BACKDROP_ID = 'sdm-filters-backdrop';

  const injectStyles = () => {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      .index-outer.sdm-drawer-mode > .main-content {
        padding-inline-start: 0 !important;
      }
      @media (min-width: 768px) {
        .index-outer.sdm-drawer-mode .s-products-list-wrapper.s-products-list-vertical-cards.s-products-list-with-filters {
          grid-template-columns: repeat(3, minmax(0, 1fr));
        }
      }
      @media (min-width: 1024px) {
        .index-outer.sdm-drawer-mode .s-products-list-wrapper.s-products-list-vertical-cards.s-products-list-with-filters {
          grid-template-columns: repeat(4, minmax(0, 1fr));
        }
      }
      .index-filter-wrapper.sdm-filter-wrapper-ready .filters-trigger {
        position: absolute !important;
        width: 1px !important;
        height: 1px !important;
        margin: 0 !important;
        padding: 0 !important;
        opacity: 0 !important;
        pointer-events: none !important;
        overflow: hidden !important;
      }
      .sdm-filter-shortcut-btn {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 0.45rem;
        min-height: 38px;
        padding: 0.4rem 0.95rem;
        border-radius: 9999px;
        border: 1.5px solid color-mix(in srgb, var(--color-primary, #5b7571) 45%, transparent);
        background-color: color-mix(in srgb, var(--color-primary, #5b7571) 8%, #ffffff);
        color: var(--color-primary-dark, #354f4b);
        font-size: 0.85rem;
        font-weight: 700;
        line-height: 1.2;
        cursor: pointer;
        white-space: nowrap;
        box-shadow: 0 3px 10px rgba(0, 0, 0, 0.05);
        transition: transform 0.2s ease, background-color 0.2s ease, color 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease;
        will-change: transform;
      }
      @media (min-width: 768px) {
        .sdm-filter-shortcut-btn {
          min-height: 42px;
          padding: 0.5rem 1.15rem;
          font-size: 0.9rem;
        }
      }
      .sdm-filter-shortcut-btn:hover {
        background-color: var(--color-primary, #5b7571);
        border-color: var(--color-primary, #5b7571);
        color: var(--color-primary-reverse, #ffffff);
        transform: translateY(-1px);
        box-shadow: 0 6px 16px color-mix(in srgb, var(--color-primary, #5b7571) 25%, transparent);
      }
      .sdm-filter-shortcut-btn:focus-visible {
        outline: 2px solid var(--color-primary, #5b7571);
        outline-offset: 2px;
      }
      .sdm-filter-shortcut-btn svg {
        width: 17px;
        height: 17px;
        flex-shrink: 0;
      }
      .sdm-filter-badge {
        display: none;
        align-items: center;
        justify-content: center;
        min-width: 1.3rem;
        height: 1.3rem;
        padding: 0 0.35rem;
        border-radius: 9999px;
        background-color: var(--color-primary, #5b7571);
        color: #ffffff;
        font-size: 0.72rem;
        font-weight: 700;
        line-height: 1;
      }
      .sdm-filter-badge.is-active {
        display: inline-flex;
      }
      .sdm-filter-shortcut-btn:hover .sdm-filter-badge {
        background-color: #ffffff;
        color: var(--color-primary-dark, #354f4b);
      }
      html.dark .sdm-filter-shortcut-btn,
      .dark .sdm-filter-shortcut-btn {
        background-color: var(--dm-bg-sec, #101716);
        border-color: rgba(255, 255, 255, 0.25);
        color: var(--dm-text-main, #ffffff);
      }
      html.dark .sdm-filter-shortcut-btn:hover,
      .dark .sdm-filter-shortcut-btn:hover {
        background-color: var(--color-primary, #5b7571);
        border-color: var(--color-primary, #5b7571);
        color: #ffffff;
      }
      .sdm-filters-backdrop {
        position: fixed;
        inset: 0;
        z-index: 99994;
        background-color: rgba(0, 0, 0, 0.45);
        backdrop-filter: blur(4px);
        -webkit-backdrop-filter: blur(4px);
        opacity: 0;
        visibility: hidden;
        pointer-events: none;
        transition: opacity 0.25s ease, visibility 0.25s ease;
        will-change: opacity;
      }
      .sdm-filters-backdrop.sdm-backdrop-open {
        opacity: 1;
        visibility: visible;
        pointer-events: auto;
      }
      .sdm-filters-panel-host {
        position: fixed;
        top: 0;
        bottom: 0;
        inset-inline-start: 0;
        width: min(360px, 90vw);
        max-width: 100vw;
        z-index: 99995;
        display: flex;
        flex-direction: column;
        background-color: var(--lm-bg-color, #ffffff);
        color: var(--color-text, #222222);
        box-shadow: -8px 0 32px rgba(0, 0, 0, 0.16);
        opacity: 0;
        visibility: hidden;
        pointer-events: none;
        transform: translateX(100%);
        transition: transform 0.3s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.25s ease, visibility 0.25s ease;
        will-change: transform, opacity;
      }
      [dir="ltr"] .sdm-filters-panel-host {
        transform: translateX(-100%);
        box-shadow: 8px 0 32px rgba(0, 0, 0, 0.16);
      }
      .sdm-filters-panel-host.sdm-filters-open {
        transform: translateX(0);
        opacity: 1;
        visibility: visible;
        pointer-events: auto;
      }
      .sdm-filters-panel-host .sdm-drawer-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 0.75rem;
        padding: 0.95rem 1.15rem;
        border-bottom: 1px solid #e5e7eb;
        background-color: var(--lm-bg-sec, #fefefe);
        flex-shrink: 0;
      }
      .sdm-filters-panel-host .sdm-drawer-title {
        display: inline-flex;
        align-items: center;
        gap: 0.5rem;
        margin: 0;
        font-size: 1rem;
        font-weight: 700;
        color: var(--color-primary-dark, #354f4b);
      }
      .sdm-filters-panel-host .sdm-drawer-title svg {
        width: 18px;
        height: 18px;
        color: var(--color-primary, #5b7571);
      }
      .sdm-filters-panel-host .sdm-drawer-close {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 34px;
        height: 34px;
        border-radius: 9999px;
        border: 1px solid #e5e7eb;
        background-color: transparent;
        color: #4b5563;
        cursor: pointer;
        transition: background-color 0.2s ease, color 0.2s ease, border-color 0.2s ease;
      }
      .sdm-filters-panel-host .sdm-drawer-close:hover {
        background-color: #fee2e2;
        border-color: #fca5a5;
        color: #dc2626;
      }
      .sdm-filters-panel-host #filters-menu {
        position: static !important;
        top: auto !important;
        width: 100% !important;
        max-width: 100% !important;
        flex: 1 1 auto;
        min-height: 0;
        overflow-y: auto;
        overscroll-behavior: contain;
        padding: 1rem;
      }
      .sdm-filters-panel-host #filters-menu .close-filters {
        display: none !important;
      }
      .sdm-filters-panel-host #filters-menu .s-filters-widget-container {
        border: 1px solid #eef1ef;
        border-radius: 0.75rem;
        margin-bottom: 1rem;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.03);
      }
      .sdm-filters-panel-host .sdm-drawer-footer {
        padding: 0.85rem 1.15rem;
        border-top: 1px solid #e5e7eb;
        background-color: var(--lm-bg-sec, #fefefe);
        flex-shrink: 0;
      }
      .sdm-filters-panel-host .sdm-drawer-apply {
        width: 100%;
        height: 42px;
        border: none;
        border-radius: var(--add-to-cart-radius, 0.5rem);
        background-color: var(--color-primary, #5b7571);
        color: var(--color-primary-reverse, #ffffff);
        font-size: 0.9rem;
        font-weight: 700;
        cursor: pointer;
        transition: background-color 0.2s ease, opacity 0.2s ease;
      }
      .sdm-filters-panel-host .sdm-drawer-apply:hover {
        background-color: var(--color-primary-dark, #4d6360);
      }
      html.dark .sdm-filters-panel-host,
      .dark .sdm-filters-panel-host {
        background-color: var(--dm-bg-main, #060a09);
        color: var(--dm-text-main, #ffffff);
      }
      html.dark .sdm-filters-panel-host .sdm-drawer-header,
      html.dark .sdm-filters-panel-host .sdm-drawer-footer,
      .dark .sdm-filters-panel-host .sdm-drawer-header,
      .dark .sdm-filters-panel-host .sdm-drawer-footer {
        background-color: var(--dm-bg-sec, #101716);
        border-color: rgba(255, 255, 255, 0.14);
      }
      html.dark .sdm-filters-panel-host .sdm-drawer-title,
      .dark .sdm-filters-panel-host .sdm-drawer-title {
        color: var(--dm-text-main, #ffffff);
      }
      html.dark .sdm-filters-panel-host .sdm-drawer-close,
      .dark .sdm-filters-panel-host .sdm-drawer-close {
        border-color: rgba(255, 255, 255, 0.2);
        color: var(--dm-text-main, #ffffff);
      }
      html.dark .sdm-filters-panel-host #filters-menu .s-filters-widget-container,
      .dark .sdm-filters-panel-host #filters-menu .s-filters-widget-container {
        background-color: var(--dm-bg-sec, #101716);
        border-color: rgba(255, 255, 255, 0.14);
        color: var(--dm-text-main, #ffffff);
      }
      html.dark .sdm-filters-panel-host #filters-menu .s-filters-widget-title,
      html.dark .sdm-filters-panel-host #filters-menu .s-filters-option-name,
      html.dark .sdm-filters-panel-host #filters-menu .s-filters-label,
      .dark .sdm-filters-panel-host #filters-menu .s-filters-widget-title,
      .dark .sdm-filters-panel-host #filters-menu .s-filters-option-name,
      .dark .sdm-filters-panel-host #filters-menu .s-filters-label {
        color: var(--dm-text-main, #ffffff);
      }
      html.dark .sdm-filters-panel-host #filters-menu .s-filters-widget-search-input,
      html.dark .sdm-filters-panel-host #filters-menu .s-price-range-number-input,
      .dark .sdm-filters-panel-host #filters-menu .s-filters-widget-search-input,
      .dark .sdm-filters-panel-host #filters-menu .s-price-range-number-input {
        background-color: var(--dm-bg-main, #060a09);
        color: var(--dm-text-main, #ffffff);
        border-color: rgba(255, 255, 255, 0.22);
      }
      body.sdm-filters-locked {
        overflow: hidden !important;
      }
    `;
    document.head.appendChild(style);
  };

  const createSvgIcon = (kind) => {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('width', '18');
    svg.setAttribute('height', '18');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '2');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');

    if (kind === 'close') {
      const p1 = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      p1.setAttribute('d', 'M18 6L6 18');
      const p2 = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      p2.setAttribute('d', 'M6 6l12 12');
      svg.appendChild(p1);
      svg.appendChild(p2);
    } else {
      const p1 = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      p1.setAttribute('x1', '4');
      p1.setAttribute('y1', '6');
      p1.setAttribute('x2', '20');
      p1.setAttribute('y2', '6');
      const p2 = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      p2.setAttribute('x1', '7');
      p2.setAttribute('y1', '12');
      p2.setAttribute('x2', '17');
      p2.setAttribute('y2', '12');
      const p3 = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      p3.setAttribute('x1', '10');
      p3.setAttribute('y1', '18');
      p3.setAttribute('x2', '14');
      p3.setAttribute('y2', '18');
      svg.appendChild(p1);
      svg.appendChild(p2);
      svg.appendChild(p3);
    }

    return svg;
  };

  const ensureBackdrop = () => {
    let backdrop = document.getElementById(BACKDROP_ID);
    if (!backdrop) {
      backdrop = document.createElement('div');
      backdrop.id = BACKDROP_ID;
      backdrop.className = 'sdm-filters-backdrop';
      backdrop.setAttribute('aria-hidden', 'true');
      document.body.appendChild(backdrop);
    }
    return backdrop;
  };

  const getActiveFilterCount = (filtersEl) => {
    const appliedCount = document.querySelectorAll('salla-applied-filters .s-applied-filters-tag').length;
    if (appliedCount > 0) return appliedCount;
    if (!filtersEl) return 0;
    const checkedCount = filtersEl.querySelectorAll('input[type="checkbox"]:checked, input[type="radio"]:checked').length;
    const priceInputs = filtersEl.querySelectorAll('.s-price-range-number-input');
    let hasPrice = 0;
    priceInputs.forEach((input) => {
      if (input.value && input.value.trim() !== '') {
        hasPrice = 1;
      }
    });
    return checkedCount + hasPrice;
  };

  const setupPageFilters = () => {
    injectStyles();

    const indexOuter = document.querySelector('.index-outer.container--products-list');
    const filtersEl = document.getElementById('filters-menu');
    const filterWrapper = indexOuter ? indexOuter.querySelector('.index-filter-wrapper') : null;

    if (!indexOuter || !filtersEl || !filterWrapper) {
      const staleBackdrop = document.getElementById(BACKDROP_ID);
      if (staleBackdrop) staleBackdrop.classList.remove('sdm-backdrop-open');
      document.body.classList.remove('sdm-filters-locked');
      return;
    }

    const backdrop = ensureBackdrop();
    let host = filtersEl.parentElement;

    const closeDrawer = () => {
      document.querySelectorAll('.sdm-filters-panel-host.sdm-filters-open').forEach((el) => {
        el.classList.remove('sdm-filters-open');
        el.setAttribute('aria-hidden', 'true');
      });
      backdrop.classList.remove('sdm-backdrop-open');
      document.body.classList.remove('sdm-filters-locked');
      const btn = filterWrapper.querySelector('.sdm-filter-shortcut-btn');
      if (btn) btn.setAttribute('aria-expanded', 'false');
    };

    const ensureHostChrome = (panelHost) => {
      if (!panelHost) return;
      panelHost.classList.add('sdm-filters-panel-host');
      panelHost.setAttribute('role', 'dialog');
      panelHost.setAttribute('aria-modal', 'true');
      panelHost.setAttribute('aria-label', 'نافذة البحث والتصفية');
      if (!panelHost.classList.contains('sdm-filters-open')) {
        panelHost.setAttribute('aria-hidden', 'true');
      }

      if (!panelHost.querySelector('.sdm-drawer-header')) {
        const header = document.createElement('div');
        header.className = 'sdm-drawer-header';

        const title = document.createElement('h3');
        title.className = 'sdm-drawer-title';
        title.appendChild(createSvgIcon('filter'));
        const titleSpan = document.createElement('span');
        titleSpan.textContent = 'تصفية وبحث';
        title.appendChild(titleSpan);

        const closeBtn = document.createElement('button');
        closeBtn.type = 'button';
        closeBtn.className = 'sdm-drawer-close';
        closeBtn.setAttribute('aria-label', 'إغلاق');
        closeBtn.appendChild(createSvgIcon('close'));
        closeBtn.addEventListener('click', closeDrawer);

        header.appendChild(title);
        header.appendChild(closeBtn);
        panelHost.insertBefore(header, filtersEl);
      }

      if (!panelHost.querySelector('.sdm-drawer-footer')) {
        const footer = document.createElement('div');
        footer.className = 'sdm-drawer-footer';

        const applyBtn = document.createElement('button');
        applyBtn.type = 'button';
        applyBtn.className = 'sdm-drawer-apply';
        applyBtn.textContent = 'عرض النتائج';
        applyBtn.addEventListener('click', closeDrawer);

        footer.appendChild(applyBtn);
        panelHost.appendChild(footer);
      }
    };

    const syncMode = () => {
      const isInline = Boolean(filtersEl.closest('.index-outer'));
      if (isInline) {
        host = filtersEl.parentElement;
        indexOuter.classList.add('sdm-drawer-mode');
        ensureHostChrome(host);
      } else {
        indexOuter.classList.remove('sdm-drawer-mode');
        closeDrawer();
      }
    };

    const openDrawer = () => {
      syncMode();
      if (!filtersEl.closest('.index-outer')) {
        const nativeTrigger = indexOuter.querySelector('.filters-trigger');
        if (nativeTrigger) {
          nativeTrigger.click();
          return;
        }
        const ocd = filtersEl.closest('.mm-ocd');
        if (ocd) {
          ocd.classList.add('mm-ocd--open');
        }
        return;
      }

      host.classList.add('sdm-filters-open');
      host.setAttribute('aria-hidden', 'false');
      backdrop.classList.add('sdm-backdrop-open');
      document.body.classList.add('sdm-filters-locked');

      const btn = filterWrapper.querySelector('.sdm-filter-shortcut-btn');
      if (btn) btn.setAttribute('aria-expanded', 'true');

      if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
        setTimeout(() => {
          const searchInput = filtersEl.querySelector('.s-filters-widget-search-input');
          if (searchInput && host.classList.contains('sdm-filters-open')) {
            searchInput.focus({ preventScroll: true });
          }
        }, 320);
      }
    };

    if (!filterWrapper.querySelector('.sdm-filter-shortcut-btn')) {
      filterWrapper.classList.add('sdm-filter-wrapper-ready');

      const shortcutBtn = document.createElement('button');
      shortcutBtn.type = 'button';
      shortcutBtn.className = 'sdm-filter-shortcut-btn';
      shortcutBtn.setAttribute('aria-expanded', 'false');
      shortcutBtn.setAttribute('aria-controls', 'filters-menu');
      shortcutBtn.appendChild(createSvgIcon('filter'));

      const label = document.createElement('span');
      label.textContent = 'تصفية وبحث';
      shortcutBtn.appendChild(label);

      const badge = document.createElement('span');
      badge.className = 'sdm-filter-badge';
      shortcutBtn.appendChild(badge);

      shortcutBtn.addEventListener('click', () => {
        if (host && host.classList.contains('sdm-filters-open')) {
          closeDrawer();
        } else {
          openDrawer();
        }
      });

      filterWrapper.insertBefore(shortcutBtn, filterWrapper.firstChild);
    }

    const updateBadge = () => {
      const badge = filterWrapper.querySelector('.sdm-filter-badge');
      if (!badge) return;
      const count = getActiveFilterCount(filtersEl);
      if (count > 0) {
        badge.textContent = String(count);
        badge.classList.add('is-active');
      } else {
        badge.textContent = '';
        badge.classList.remove('is-active');
      }
    };

    if (backdrop.dataset.sdmBound !== '1') {
      backdrop.dataset.sdmBound = '1';
      backdrop.addEventListener('click', closeDrawer);
    }

    if (filtersEl.dataset.sdmEventsBound !== '1') {
      filtersEl.dataset.sdmEventsBound = '1';
      filtersEl.addEventListener('change', () => setTimeout(updateBadge, 50));
      filtersEl.addEventListener('input', () => setTimeout(updateBadge, 50));
    }

    if (!window.__sdmFilterEscBound) {
      window.__sdmFilterEscBound = true;
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
          const openPanel = document.querySelector('.sdm-filters-panel-host.sdm-filters-open');
          if (openPanel) {
            openPanel.classList.remove('sdm-filters-open');
            openPanel.setAttribute('aria-hidden', 'true');
            const bd = document.getElementById(BACKDROP_ID);
            if (bd) bd.classList.remove('sdm-backdrop-open');
            document.body.classList.remove('sdm-filters-locked');
            const activeShortcut = document.querySelector('.sdm-filter-shortcut-btn');
            if (activeShortcut) {
              activeShortcut.setAttribute('aria-expanded', 'false');
              activeShortcut.focus({ preventScroll: true });
            }
          }
        }
      });
      window.addEventListener('resize', () => {
        const currentFilters = document.getElementById('filters-menu');
        const currentOuter = document.querySelector('.index-outer.container--products-list');
        if (currentFilters && currentOuter && !currentFilters.closest('.index-outer')) {
          currentOuter.classList.remove('sdm-drawer-mode');
          document.querySelectorAll('.sdm-filters-panel-host.sdm-filters-open').forEach((el) => {
            el.classList.remove('sdm-filters-open');
            el.setAttribute('aria-hidden', 'true');
          });
          const bd = document.getElementById(BACKDROP_ID);
          if (bd) bd.classList.remove('sdm-backdrop-open');
          document.body.classList.remove('sdm-filters-locked');
        } else {
          setupPageFilters();
        }
      });
    }

    syncMode();
    updateBadge();
  };

  const start = () => {
    setupPageFilters();
    const observer = new MutationObserver(() => {
      setupPageFilters();
    });
    observer.observe(document.body, { childList: true, subtree: true });
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start, { once: true });
  } else {
    start();
  }
})();














;(() => {
  const STYLE_ID = 'sdm-lang-icon-style';
  let rafScheduled = false;

  const injectStyles = () => {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      .store-header .header-loc-btn.sdm-lang-btn {
        transition: transform 0.22s ease, opacity 0.2s ease;
        will-change: transform;
      }
      @media (hover: hover) and (pointer: fine) {
        .store-header .header-loc-btn.sdm-lang-btn:hover {
          transform: scale(1.1);
          opacity: 0.85;
        }
      }
      .store-header .header-loc-btn.sdm-lang-btn:active {
        transform: scale(0.95);
      }
      .store-header .header-loc-btn .sdm-lang-svg,
      .store-header .header-loc-btn .sdm-lang-svg path {
        fill: none !important;
        stroke: currentColor !important;
      }
      .store-header .header-loc-btn .sdm-lang-svg {
        width: 1.06em !important;
        height: 1.06em !important;
        display: block;
        flex-shrink: 0;
        overflow: visible;
      }
    `;
    document.head.appendChild(style);
  };

  const createLangSvg = () => {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('width', '1em');
    svg.setAttribute('height', '1em');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '1.85');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('data-sdm-lang-icon', '1');
    svg.setAttribute('class', 'sdm-lang-svg block w-[1em] h-[1em] shrink-0');

    const paths = [
      'M 3.25 7.5 V 4.75 Q 3.25 3.25 4.75 3.25 H 8',
      'M 20.75 16.5 V 19.25 Q 20.75 20.75 19.25 20.75 H 16',
      'M 4.6 20 L 8 10.8 L 11.4 20',
      'M 5.7 17.1 H 10.3',
      'M 18.4 5.0 C 17.4 3.6, 14.6 3.8, 14.4 6.0 C 14.3 7.4, 15.5 8.3, 17.2 8.4 C 14.2 8.7, 12.9 10.6, 13.2 12.6 C 13.5 14.6, 16.4 15.4, 19.3 13.8',
    ];

    paths.forEach((d) => {
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.setAttribute('d', d);
      svg.appendChild(path);
    });

    return svg;
  };

  const replaceLangIcons = () => {
    injectStyles();
    const buttons = document.querySelectorAll('.header-loc-btn');
    buttons.forEach((btn) => {
      btn.classList.add('sdm-lang-btn');
      const iconWrap = btn.querySelector('.header-icon');
      if (!iconWrap) return;

      iconWrap.classList.remove('header-icon--fill');
      const customSvg = iconWrap.querySelector('svg[data-sdm-lang-icon="1"]');
      if (customSvg && iconWrap.children.length === 1) return;

      iconWrap.textContent = '';
      iconWrap.appendChild(createLangSvg());
    });
  };

  const scheduleReplace = () => {
    if (rafScheduled) return;
    rafScheduled = true;
    requestAnimationFrame(() => {
      rafScheduled = false;
      replaceLangIcons();
    });
  };

  const start = () => {
    replaceLangIcons();
    const observer = new MutationObserver(scheduleReplace);
    observer.observe(document.body, { childList: true, subtree: true });
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start, { once: true });
  } else {
    start();
  }
})();