 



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