/* ===== CSS من داخل الجافا فقط ===== */
var cssOnly = document.createElement('style');
cssOnly.type = 'text/css';
cssOnly.textContent = '@import url("https://raw.githack.com/elwa2/cssres/main/sdmksa1.css");';
document.head.appendChild(cssOnly);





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

  const catBtn = document.createElement('button');
  catBtn.type = 'button';
  catBtn.className = 'mobile-nav--item';
  catBtn.setAttribute('aria-label', 'فتح القائمة');

  const catIcon = document.createElement('i');
  catIcon.className = 'sicon-list';
  catIcon.setAttribute('aria-hidden', 'true');

  const catLabel = document.createElement('span');
  catLabel.className = 'text-xs';
  catLabel.textContent = 'الأقسام';

  catBtn.appendChild(catIcon);
  catBtn.appendChild(catLabel);
  categoriesItem.appendChild(catBtn);

  // ربط حدث الضغط لفتح نفس القائمة التي يفتحها زر الهيدر
  catBtn.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();

    const drawer = document.querySelector('.mm-ocd.ocd-categs, .mm-ocd');
    const wasOpen = drawer?.classList.contains('mm-ocd--open');

    const headerMenuTrigger =
      document.querySelector('.store-header .header-menu-icon') ||
      document.querySelector('.store-header a[href="#mobile-menu"], .store-header .mburger');

    if (headerMenuTrigger) {
      headerMenuTrigger.click();
    }

    // Fallback في حال لم يفتح الثيم القائمة تلقائياً
    if (!wasOpen) {
      setTimeout(() => {
        if (drawer && !drawer.classList.contains('mm-ocd--open')) {
          drawer.classList.add('mm-ocd--open');
          document.body.classList.add('mm-ocd-opened', 'menu-opened');
        }
      }, 50);
    }
  });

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


(() => {
  const STYLE_ID = 'sdm-footer-redesign-style';

  const ICONS = {
    blog: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/><path d="M8 7h8"/><path d="M8 11h8"/></svg>',
    privacy: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>',
    returns: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/><path d="M12 8v4l2.5 1.5"/></svg>',
    instant: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>',
    shipping: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="1" y="3" width="15" height="13" rx="2"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg>',
    faq: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>',
    about: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>',
    default: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>'
  };

  const CSS = `
    #app footer.store-footer {
      background: linear-gradient(to left, #122924 0%, #2d4742 52%, #5b7571 100%) !important;
      color: #ffffff !important;
      border-top: 2px solid #748a86 !important;
      border-top-left-radius: 22px !important;
      border-top-right-radius: 22px !important;
      padding-top: 2.25rem !important;
      padding-bottom: 1.5rem !important;
      margin-top: 2rem !important;
      box-shadow: 0 -8px 28px rgba(18, 41, 36, 0.08) !important;
    }
    html[dir="ltr"] #app footer.store-footer {
      background: linear-gradient(to right, #122924 0%, #2d4742 52%, #5b7571 100%) !important;
    }
    html.dark #app footer.store-footer {
      background: linear-gradient(to left, #0a1714 0%, #1c2f2b 52%, #3a4f4b 100%) !important;
      border-top-color: #8fb5ac !important;
    }
    html.dark[dir="ltr"] #app footer.store-footer {
      background: linear-gradient(to right, #0a1714 0%, #1c2f2b 52%, #3a4f4b 100%) !important;
    }
    @media (max-width: 767px) {
      #app footer.store-footer {
        border-top-left-radius: 16px !important;
        border-top-right-radius: 16px !important;
        padding-top: 1.75rem !important;
        padding-bottom: calc(76px + 1.25rem) !important;
      }
    }
    #app footer.store-footer .store-footer__inner {
      background: transparent !important;
      padding-top: 0 !important;
      padding-bottom: 0 !important;
    }
    #app footer.store-footer .footer-container {
      display: flex !important;
      flex-direction: column !important;
      gap: 2rem !important;
      padding-inline: 1rem !important;
    }
    @media (min-width: 1024px) {
      #app footer.store-footer .footer-container {
        display: grid !important;
        grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) !important;
        gap: 2.5rem 3rem !important;
        align-items: start !important;
        padding-inline: 2rem !important;
      }
    }
    #app footer.store-footer .footer-cookie-prefs-host {
      display: none !important;
    }
    #app footer.store-footer .footer_top {
      display: flex !important;
      flex-direction: column !important;
      align-items: center !important;
      text-align: center !important;
      padding-inline: 0 !important;
      margin: 0 !important;
      width: 100% !important;
      max-width: 100% !important;
    }
    #app footer.store-footer .footer_logo {
      display: flex !important;
      justify-content: center !important;
      align-items: center !important;
      margin: 0 auto 0.9rem !important;
      max-width: 6.5rem !important;
    }
    #app footer.store-footer .footer_top p:empty {
      display: none !important;
    }
    #app footer.store-footer .footer_top p {
      max-width: 34rem !important;
      margin: 0 auto !important;
      color: rgba(255, 255, 255, 0.88) !important;
      font-size: 0.92rem !important;
      line-height: 1.75 !important;
      text-align: center !important;
    }
    #app footer.store-footer .footer_top p strong {
      color: #ffffff !important;
      font-weight: 700 !important;
    }
    #app footer.store-footer [data-sdm-divider="1"] {
      width: 100%;
      height: 1px;
      background: rgba(255, 255, 255, 0.18);
      margin: 1.25rem 0;
    }
    #app footer.store-footer .footer-bottom__inside-footer-top {
      display: grid !important;
      grid-template-columns: minmax(0, 1fr) !important;
      gap: 0.75rem !important;
      width: 100% !important;
      padding: 0 !important;
      margin: 0 0 1.25rem 0 !important;
    }
    @media (min-width: 480px) {
      #app footer.store-footer .footer-bottom__inside-footer-top {
        grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
      }
    }
    #app footer.store-footer .footer-bottom__inside-footer-top salla-apps-icons {
      display: none !important;
    }
    #app footer.store-footer .footer-bottom__inside-footer-top salla-trust-badges.s-trust-badges-wrapper,
    #app footer.store-footer .footer-bottom__inside-footer-top .footer-tax-wrapper {
      width: 100% !important;
      min-height: 76px !important;
      margin: 0 !important;
      padding: 0.75rem 1rem !important;
      background: rgba(12, 28, 25, 0.28) !important;
      border: 1px solid rgba(255, 255, 255, 0.22) !important;
      border-radius: 12px !important;
      display: flex !important;
      align-items: center !important;
      justify-content: center !important;
      gap: 0.75rem !important;
      transition: transform 0.2s ease, border-color 0.2s ease, background-color 0.2s ease !important;
      will-change: transform;
    }
    #app footer.store-footer .footer-bottom__inside-footer-top salla-trust-badges.s-trust-badges-wrapper:hover,
    #app footer.store-footer .footer-bottom__inside-footer-top .footer-tax-wrapper:hover {
      transform: translateY(-2px);
      background: rgba(12, 28, 25, 0.42) !important;
      border-color: rgba(255, 255, 255, 0.42) !important;
    }
    #app footer.store-footer .s-trust-badges-image {
      width: 46px !important;
      height: 46px !important;
      object-fit: contain !important;
      flex-shrink: 0 !important;
    }
    #app footer.store-footer .s-trust-badges-content,
    #app footer.store-footer .footer-tax-number {
      text-align: center !important;
    }
    #app footer.store-footer .s-trust-badges-label,
    #app footer.store-footer .footer-tax-number p {
      color: rgba(255, 255, 255, 0.8) !important;
      font-size: 0.78rem !important;
      margin: 0 0 0.2rem 0 !important;
      line-height: 1.3 !important;
    }
    #app footer.store-footer .s-trust-badges-number,
    #app footer.store-footer #tax-num {
      color: #ffffff !important;
      font-size: 0.9rem !important;
      font-weight: 700 !important;
      line-height: 1.3 !important;
    }
    #app footer.store-footer .footer-tax-number {
      margin: 0 !important;
    }
    #app footer.store-footer .footer-social-outer {
      display: flex !important;
      flex-direction: column !important;
      align-items: center !important;
      justify-content: center !important;
      width: 100% !important;
      margin: 0 !important;
    }
    #app footer.store-footer [data-sdm-follow-title="1"] {
      color: #ffffff !important;
      font-size: 0.9rem !important;
      font-weight: 700 !important;
      margin: 0 0 0.75rem 0 !important;
      text-align: center !important;
    }
    #app footer.store-footer .s-social-list {
      display: flex !important;
      flex-wrap: wrap !important;
      justify-content: center !important;
      gap: 0.6rem !important;
    }
    #app footer.store-footer .s-social-link a {
      width: 40px !important;
      height: 40px !important;
      border-radius: 10px !important;
      background: rgba(12, 28, 25, 0.28) !important;
      border: 1px solid rgba(255, 255, 255, 0.24) !important;
      color: #ffffff !important;
      display: inline-flex !important;
      align-items: center !important;
      justify-content: center !important;
      transition: transform 0.2s ease, background-color 0.2s ease, border-color 0.2s ease !important;
      will-change: transform;
    }
    #app footer.store-footer .s-social-link a:hover {
      transform: translateY(-2px);
      background: rgba(12, 28, 25, 0.48) !important;
      border-color: rgba(255, 255, 255, 0.52) !important;
      opacity: 1 !important;
    }
    #app footer.store-footer .s-social-link a svg {
      width: 16px !important;
      height: 16px !important;
      fill: currentColor !important;
    }
    #app footer.store-footer .footer-links {
      margin: 0 !important;
      width: 100% !important;
    }
    #app footer.store-footer .footer-links > h3 {
      text-align: center !important;
      color: #ffffff !important;
      font-size: 1.05rem !important;
      font-weight: 700 !important;
      margin: 0 0 1rem 0 !important;
    }
    #app footer.store-footer .footer-list.store-links-items {
      display: grid !important;
      grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
      gap: 0.65rem !important;
    }
    @media (max-width: 520px) {
      #app footer.store-footer .footer-list.store-links-items {
        grid-template-columns: minmax(0, 1fr) !important;
      }
    }
    #app footer.store-footer .footer-list__item {
      margin: 0 !important;
      width: 100% !important;
    }
    #app footer.store-footer .footer-list__item > a {
      display: flex !important;
      align-items: center !important;
      gap: 0.65rem !important;
      width: 100% !important;
      min-height: 50px !important;
      padding: 0.45rem 0.65rem !important;
      margin: 0 !important;
      border-radius: 12px !important;
      background: rgba(12, 28, 25, 0.28) !important;
      border: 1px solid rgba(255, 255, 255, 0.22) !important;
      color: #ffffff !important;
      font-size: 0.875rem !important;
      font-weight: 600 !important;
      line-height: 1.35 !important;
      transition: transform 0.2s ease, background-color 0.2s ease, border-color 0.2s ease !important;
      will-change: transform;
    }
    #app footer.store-footer .footer-list__item > a:hover {
      transform: translateY(-2px);
      background: rgba(12, 28, 25, 0.46) !important;
      border-color: rgba(255, 255, 255, 0.48) !important;
      color: #ffffff !important;
    }
    #app footer.store-footer [data-sdm-link-icon="1"] {
      width: 34px;
      height: 34px;
      flex: 0 0 34px;
      border-radius: 9px;
      background: rgba(255, 255, 255, 0.14);
      color: #e6f0ec;
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }
    #app footer.store-footer [data-sdm-link-text="1"] {
      flex: 1 1 auto;
      text-align: center;
      padding-inline-end: 0.35rem;
    }
    #app footer.store-footer .footer-contact {
      margin: 1.25rem 0 0 0 !important;
      width: 100% !important;
      display: block !important;
    }
    #app footer.store-footer .footer-contact .s-contacts-title {
      text-align: center !important;
      color: #ffffff !important;
      font-size: 0.95rem !important;
      font-weight: 700 !important;
      margin: 0 0 0.75rem 0 !important;
    }
    #app footer.store-footer .footer-contact .s-contacts-list {
      display: grid !important;
      grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
      gap: 0.65rem !important;
      align-items: stretch !important;
    }
    @media (max-width: 520px) {
      #app footer.store-footer .footer-contact .s-contacts-list {
        grid-template-columns: minmax(0, 1fr) !important;
      }
    }
    #app footer.store-footer .footer-contact #contact-slot {
      min-width: 0 !important;
    }
    #app footer.store-footer .footer-contact .s-contacts-item {
      display: flex !important;
      align-items: center !important;
      gap: 0.6rem !important;
      width: 100% !important;
      min-width: 0 !important;
      min-height: 46px !important;
      padding: 0.4rem 0.65rem !important;
      border-radius: 12px !important;
      background: rgba(12, 28, 25, 0.28) !important;
      border: 1px solid rgba(255, 255, 255, 0.22) !important;
      color: #ffffff !important;
      font-size: 0.8rem !important;
      transition: transform 0.2s ease, background-color 0.2s ease, border-color 0.2s ease !important;
      will-change: transform;
    }
    #app footer.store-footer .footer-contact .s-contacts-item:hover {
      transform: translateY(-2px);
      background: rgba(12, 28, 25, 0.46) !important;
      border-color: rgba(255, 255, 255, 0.48) !important;
      color: #ffffff !important;
    }
    #app footer.store-footer .footer-contact .s-contacts-icon {
      width: 32px !important;
      height: 32px !important;
      flex: 0 0 32px !important;
      border-radius: 8px !important;
      background: rgba(255, 255, 255, 0.14) !important;
      border: none !important;
      margin: 0 !important;
      color: #ffffff !important;
    }
    #app footer.store-footer .footer-contact .s-contacts-item .unicode {
      flex: 1 1 auto;
      min-width: 0;
      text-align: center;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      direction: ltr;
      unicode-bidi: embed;
    }
    #app footer.store-footer > span.line {
      border: 0 !important;
      border-top: 1px solid rgba(255, 255, 255, 0.18) !important;
      opacity: 1 !important;
      margin: 1.75rem auto 1.25rem !important;
      max-width: 1280px;
      width: calc(100% - 2rem);
    }
    #app footer.store-footer .footer-foot {
      display: flex !important;
      flex-direction: column-reverse !important;
      align-items: center !important;
      justify-content: center !important;
      gap: 0.85rem !important;
      text-align: center !important;
      margin-bottom: 0 !important;
      padding-inline: 1rem !important;
    }
    #app footer.store-footer .footer-foot > span {
      margin: 0 !important;
      padding: 0 !important;
      color: rgba(255, 255, 255, 0.82) !important;
      opacity: 1 !important;
      font-size: 0.82rem !important;
      line-height: 1.5 !important;
    }
    #app footer.store-footer .footer-foot > span a {
      color: #ffffff !important;
      font-weight: 700 !important;
    }
    #app footer.store-footer .payments-wrapper {
      justify-content: center !important;
      width: 100% !important;
      margin: 0 !important;
    }
    #app footer.store-footer salla-payments,
    #app footer.store-footer .s-payments-list {
      display: flex !important;
      flex-wrap: wrap !important;
      justify-content: center !important;
      align-items: center !important;
      gap: 0.45rem !important;
    }
    #app footer.store-footer .s-payments-list-item {
      background: #ffffff !important;
      border-radius: 6px !important;
      width: 2.9rem !important;
      height: 1.9rem !important;
      padding: 0.25rem !important;
      box-shadow: 0 2px 6px rgba(0, 0, 0, 0.14) !important;
      flex-shrink: 0 !important;
    }
    @media (max-width: 480px) {
      #app footer.store-footer .s-payments-list-item {
        width: 2.55rem !important;
        height: 1.7rem !important;
      }
    }
    #app footer.store-footer .s-payments-list-item img {
      width: auto !important;
      height: auto !important;
      max-width: 100% !important;
      max-height: 100% !important;
      object-fit: contain !important;
    }
  `;

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = CSS;
    document.head.appendChild(style);
  }

  function pickIcon(link) {
    let href = link.getAttribute('href') || '';
    try {
      href = decodeURIComponent(href);
    } catch (_e) {}
    const hay = `${href} ${link.textContent || ''}`.toLowerCase();
    if (/blog|مدون/.test(hay)) return ICONS.blog;
    if (/privacy|خصوص/.test(hay)) return ICONS.privacy;
    if (/استبدال|استرجاع|return/.test(hay)) return ICONS.returns;
    if (/فوري|instant/.test(hay)) return ICONS.instant;
    if (/شحن|توصيل|ship/.test(hay)) return ICONS.shipping;
    if (/اسئل|أسئل|شائع|faq/.test(hay)) return ICONS.faq;
    if (/من-نحن|من نحن|about/.test(hay)) return ICONS.about;
    return ICONS.default;
  }

  function applyFooterRedesign() {
    const footer = document.querySelector('footer.store-footer');
    if (!footer) return;

    const footerTop = footer.querySelector('.footer_top');
    const trustWrap = footer.querySelector('.footer-bottom__inside-footer-top');
    const socialOuter = footer.querySelector('.footer-social-outer');
    const footerLinks = footer.querySelector('.footer-links');
    const taxWrapper = footer.querySelector('.footer-tax-wrapper');
    const footerContact = footer.querySelector('.footer-contact');

    if (taxWrapper && trustWrap && taxWrapper.parentElement !== trustWrap) {
      trustWrap.appendChild(taxWrapper);
    }

    if (footerTop && trustWrap && !footerTop.querySelector('[data-sdm-divider="1"]')) {
      const divider = document.createElement('div');
      divider.setAttribute('data-sdm-divider', '1');
      footerTop.insertBefore(divider, trustWrap);
    }

    if (footerTop && trustWrap && socialOuter && trustWrap.nextElementSibling !== socialOuter) {
      trustWrap.insertAdjacentElement('afterend', socialOuter);
    }

    if (socialOuter && !socialOuter.querySelector('[data-sdm-follow-title="1"]')) {
      const title = document.createElement('h3');
      title.setAttribute('data-sdm-follow-title', '1');
      const isEn = (document.documentElement.lang || '').toLowerCase().startsWith('en');
      title.textContent = isEn ? 'Follow us' : 'تابعنا';
      socialOuter.insertBefore(title, socialOuter.firstChild);
    }

    if (footerContact && footerLinks && footerContact.parentElement !== footerLinks) {
      footerLinks.appendChild(footerContact);
    }

    footer.querySelectorAll('.footer-list__item > a').forEach((link) => {
      if (link.querySelector('[data-sdm-link-icon="1"]')) return;
      const labelText = (link.textContent || '').trim();
      const iconSpan = document.createElement('span');
      iconSpan.setAttribute('data-sdm-link-icon', '1');
      iconSpan.setAttribute('aria-hidden', 'true');
      iconSpan.innerHTML = pickIcon(link);
      const textSpan = document.createElement('span');
      textSpan.setAttribute('data-sdm-link-text', '1');
      textSpan.textContent = labelText;
      link.textContent = '';
      link.appendChild(iconSpan);
      link.appendChild(textSpan);
    });
  }

  function init() {
    injectStyles();
    applyFooterRedesign();
    const root = document.getElementById('app') || document.body;
    if (!root || root.__sdmFooterObserver) return;
    let rafPending = false;
    const observer = new MutationObserver(() => {
      if (rafPending) return;
      rafPending = true;
      requestAnimationFrame(() => {
        rafPending = false;
        observer.disconnect();
        applyFooterRedesign();
        observer.observe(root, { childList: true, subtree: true });
      });
    });
    observer.observe(root, { childList: true, subtree: true });
    root.__sdmFooterObserver = observer;
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
  window.addEventListener('twilight::initiated', () => {
    injectStyles();
    applyFooterRedesign();
  });
})();









(() => {
  const STYLE_ID = 'sdm-drawer-logo-style';

  const CSS = `
    body #mobile-menu.mm-spn--navbar.mm-spn--main::after {
      opacity: 0 !important;
      color: transparent !important;
      pointer-events: none !important;
    }

    body #mobile-menu [data-sdm-drawer-logo="1"] {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: var(--mm-spn-item-height, 50px);
      z-index: 40;
      display: none;
      align-items: center;
      justify-content: center;
      padding-inline: 3.5rem;
      pointer-events: auto;
      text-decoration: none;
      transition: opacity 0.2s ease;
    }

    body #mobile-menu.mm-spn--main [data-sdm-drawer-logo="1"] {
      display: flex;
    }

    body #mobile-menu [data-sdm-drawer-logo="1"]:hover {
      opacity: 0.85;
    }

    body #mobile-menu [data-sdm-drawer-logo="1"] img {
      height: 34px;
      max-height: 34px;
      width: auto;
      max-width: 130px;
      object-fit: contain;
    }

    body #mobile-menu [data-sdm-drawer-logo-img="dark"] {
      display: none;
    }

    html.dark body #mobile-menu [data-sdm-drawer-logo-img="light"] {
      display: none;
    }

    html.dark body #mobile-menu [data-sdm-drawer-logo-img="dark"] {
      display: block;
    }

    body #mobile-menu .close-mobile-menu {
      z-index: 50 !important;
      height: var(--mm-spn-item-height, 50px) !important;
      line-height: var(--mm-spn-item-height, 50px) !important;
    }
  `;

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = CSS;
    document.head.appendChild(style);
  }

  function injectDrawerLogo() {
    const menu = document.getElementById('mobile-menu');
    if (!menu || menu.querySelector('[data-sdm-drawer-logo="1"]')) return;

    const lightSource = document.querySelector('.navbar-brand img.light-logo, .footer_logo img.light-logo');
    const darkSource = document.querySelector('.navbar-brand img.dm-logo, .footer_logo img.dm-logo');
    const lightSrc = lightSource ? lightSource.getAttribute('src') : '';
    const darkSrc = darkSource ? darkSource.getAttribute('src') : lightSrc;
    if (!lightSrc && !darkSrc) return;

    const brandAnchor = document.querySelector('.navbar-brand');
    const homeHref = (brandAnchor && brandAnchor.getAttribute('href')) || '/';
    const storeName =
      (lightSource && lightSource.getAttribute('alt')) ||
      (darkSource && darkSource.getAttribute('alt')) ||
      '';

    const logoLink = document.createElement('a');
    logoLink.setAttribute('data-sdm-drawer-logo', '1');
    logoLink.setAttribute('href', homeHref);
    logoLink.setAttribute('data-spa-link', '');
    if (storeName) logoLink.setAttribute('aria-label', storeName);

    if (lightSrc) {
      const imgLight = document.createElement('img');
      imgLight.setAttribute('data-sdm-drawer-logo-img', 'light');
      imgLight.setAttribute('src', lightSrc);
      imgLight.setAttribute('alt', storeName);
      imgLight.setAttribute('decoding', 'async');
      logoLink.appendChild(imgLight);
    }

    if (darkSrc) {
      const imgDark = document.createElement('img');
      imgDark.setAttribute('data-sdm-drawer-logo-img', 'dark');
      imgDark.setAttribute('src', darkSrc);
      imgDark.setAttribute('alt', storeName);
      imgDark.setAttribute('decoding', 'async');
      logoLink.appendChild(imgDark);
    }

    menu.appendChild(logoLink);
  }

  function init() {
    injectStyles();
    injectDrawerLogo();
    const drawer = document.querySelector('.mm-ocd') || document.body;
    if (!drawer || drawer.__sdmDrawerLogoObserver) return;
    const observer = new MutationObserver(() => {
      injectDrawerLogo();
    });
    observer.observe(drawer, { childList: true, subtree: true });
    drawer.__sdmDrawerLogoObserver = observer;
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
  window.addEventListener('twilight::initiated', () => {
    injectStyles();
    injectDrawerLogo();
  });
})();







(function () {
  var STYLE_ID = 'sdm-meta-pair-style';
  var WRAPPER_CLASS = 'sdm-meta-pair';

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    var style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent =
      '.aali-product-page .pp-info .' + WRAPPER_CLASS + '{' +
        'display:grid;' +
        'grid-template-columns:repeat(2,minmax(0,1fr));' +
        'gap:.625rem;' +
        'width:100%;' +
        'margin:0;' +
      '}' +
      '.aali-product-page .pp-info .' + WRAPPER_CLASS + ':has(> :only-child){' +
        'grid-template-columns:1fr;' +
      '}' +
      '.aali-product-page .pp-info .' + WRAPPER_CLASS + ' > .sku-wrapper,' +
      '.aali-product-page .pp-info .' + WRAPPER_CLASS + ' > .product-wght-or-size-guide{' +
        'display:flex;' +
        'flex-direction:column;' +
        'align-items:center;' +
        'justify-content:center;' +
        'text-align:center;' +
        'gap:.25rem;' +
        'width:100%;' +
        'min-width:0;' +
        'min-height:50px;' +
        'margin:0;' +
        'padding:.5rem .65rem;' +
        'border-radius:var(--pp-radius-sm,.75rem);' +
        'border:1px solid var(--pp-border,rgba(0,0,0,.08));' +
        'background:var(--pp-surface,#ffffff);' +
        'box-shadow:none;' +
        'box-sizing:border-box;' +
      '}' +
      '.aali-product-page .pp-info .' + WRAPPER_CLASS + ' .sku-wrapper > div:first-child{' +
        'display:inline-flex;' +
        'align-items:center;' +
        'justify-content:center;' +
        'gap:.3rem;' +
        'font-size:.75rem;' +
        'line-height:1.2;' +
        'color:var(--pp-muted,#6b7280);' +
      '}' +
      '.aali-product-page .pp-info .' + WRAPPER_CLASS + ' .sku-wrapper > div:first-child i,' +
      '.aali-product-page .pp-info .' + WRAPPER_CLASS + ' .sku-wrapper > div:first-child span{' +
        'margin:0;' +
        'color:inherit;' +
      '}' +
      '.aali-product-page .pp-info .' + WRAPPER_CLASS + ' .sku-wrapper > div:first-child i{' +
        'color:var(--color-primary,#5b7571);' +
      '}' +
      '.aali-product-page .pp-info .' + WRAPPER_CLASS + ' .product-sku{' +
        'font-size:.825rem;' +
        'font-weight:700;' +
        'line-height:1.25;' +
        'color:var(--pp-text,#1f2937);' +
        'max-width:100%;' +
        'overflow:hidden;' +
        'text-overflow:ellipsis;' +
        'white-space:nowrap;' +
      '}' +
      '.aali-product-page .pp-info .' + WRAPPER_CLASS + ' .product-wght-wrapper{' +
        'display:flex;' +
        'flex-direction:column;' +
        'align-items:center;' +
        'justify-content:center;' +
        'gap:.25rem;' +
        'width:100%;' +
        'margin:0;' +
      '}' +
      '.aali-product-page .pp-info .' + WRAPPER_CLASS + ' .product-wght-wrapper .form-label--icon{' +
        'display:inline-flex;' +
        'align-items:center;' +
        'justify-content:center;' +
        'gap:.3rem;' +
        'font-size:.75rem;' +
        'font-weight:400;' +
        'line-height:1.2;' +
        'color:var(--pp-muted,#6b7280);' +
        'margin:0;' +
      '}' +
      '.aali-product-page .pp-info .' + WRAPPER_CLASS + ' .product-weight{' +
        'font-size:.825rem;' +
        'font-weight:700;' +
        'line-height:1.25;' +
        'color:var(--pp-text,#1f2937);' +
      '}' +
      '.dark .aali-product-page .pp-info .' + WRAPPER_CLASS + ' > .sku-wrapper,' +
      '.dark .aali-product-page .pp-info .' + WRAPPER_CLASS + ' > .product-wght-or-size-guide{' +
        'background:var(--pp-surface,var(--dm-bg-sec,#010612));' +
        'border-color:var(--pp-border,rgba(255,255,255,.12));' +
      '}' +
      '.dark .aali-product-page .pp-info .' + WRAPPER_CLASS + ' .sku-wrapper > div:first-child i,' +
      '.dark .aali-product-page .pp-info .' + WRAPPER_CLASS + ' .product-wght-wrapper .form-label--icon i{' +
        'color:var(--dm-text-main,#ffffff);' +
      '}';
    document.head.appendChild(style);
  }

  function arrangeProductMeta() {
    var info = document.querySelector('.aali-product-page .pp-info.prod-main-content');
    if (!info) return;
    var purchase = info.querySelector('.pp-purchase');
    if (!purchase || !purchase.parentNode) return;
    var sku = info.querySelector('.sku-wrapper');
    var weight = info.querySelector('.product-wght-or-size-guide');
    if (!sku && !weight) return;

    var pair = info.querySelector('.' + WRAPPER_CLASS);
    if (
      pair &&
      purchase.nextElementSibling === pair &&
      (!sku || sku.parentNode === pair) &&
      (!weight || weight.parentNode === pair)
    ) {
      return;
    }

    if (!pair) {
      pair = document.createElement('div');
      pair.classList.add(WRAPPER_CLASS);
    }

    if (purchase.nextElementSibling !== pair) {
      purchase.insertAdjacentElement('afterend', pair);
    }

    if (sku && sku.parentNode !== pair) {
      pair.appendChild(sku);
    }
    if (weight && weight.parentNode !== pair) {
      pair.appendChild(weight);
    }
  }

  function init() {
    injectStyles();
    arrangeProductMeta();
    var observer = new MutationObserver(function () {
      arrangeProductMeta();
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();






(function () {
  if (document.getElementById('sdm-back-to-top')) return;

  const style = document.createElement('style');
  style.id = 'sdm-back-to-top-style';
  style.textContent = `
    #sdm-back-to-top {
      position: fixed;
      left: 20px;
      bottom: 24px;
      z-index: 99989;
      width: 46px;
      height: 46px;
      padding: 0;
      margin: 0;
      border: none;
      border-radius: 50%;
      background: #ffffff;
      color: var(--color-primary, #5b7571);
      box-shadow: 0 6px 20px rgba(18, 41, 36, 0.18);
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      opacity: 0;
      visibility: hidden;
      transform: translateY(14px) scale(0.92);
      transition: opacity 0.25s ease, visibility 0.25s ease, transform 0.25s ease, background-color 0.2s ease, color 0.2s ease;
    }

    #sdm-back-to-top.is-visible {
      opacity: 1;
      visibility: visible;
      transform: translateY(0) scale(1);
    }

    #sdm-back-to-top:hover {
      background: linear-gradient(135deg, #354f4b, #5b7571);
      color: #ffffff;
      transform: translateY(-3px) scale(1.04);
    }

    #sdm-back-to-top:active {
      transform: translateY(0) scale(0.96);
    }

    #sdm-back-to-top .sdm-btt-ring {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      transform: rotate(-90deg);
      pointer-events: none;
    }

    #sdm-back-to-top .sdm-btt-track {
      fill: none;
      stroke: rgba(91, 117, 113, 0.18);
      stroke-width: 2.5;
    }

    #sdm-back-to-top .sdm-btt-progress {
      fill: none;
      stroke: currentColor;
      stroke-width: 2.5;
      stroke-linecap: round;
      transition: stroke-dashoffset 0.08s linear;
    }

    #sdm-back-to-top .sdm-btt-arrow {
      position: relative;
      z-index: 1;
      width: 20px;
      height: 20px;
      display: block;
    }

    html.dark #sdm-back-to-top,
    .dark #sdm-back-to-top {
      background: #101716;
      color: #8fb5ac;
      box-shadow: 0 6px 22px rgba(0, 0, 0, 0.45);
    }

    html.dark #sdm-back-to-top:hover,
    .dark #sdm-back-to-top:hover {
      background: linear-gradient(135deg, #354f4b, #5b7571);
      color: #ffffff;
    }

    @media (max-width: 767px) {
      #sdm-back-to-top {
        left: 14px;
        bottom: 84px;
        width: 42px;
        height: 42px;
      }
      body.aali-purchase-floating.product-single #sdm-back-to-top {
        bottom: 155px;
      }
    }
  `;
  document.head.appendChild(style);

  const r = 21;
  const circumference = 2 * Math.PI * r;

  const btn = document.createElement('button');
  btn.id = 'sdm-back-to-top';
  btn.type = 'button';
  btn.setAttribute('aria-label', 'العودة إلى الأعلى');
  btn.title = 'العودة إلى الأعلى';
  btn.innerHTML = `
    <svg class="sdm-btt-ring" viewBox="0 0 48 48" aria-hidden="true">
      <circle class="sdm-btt-track" cx="24" cy="24" r="${r}"></circle>
      <circle class="sdm-btt-progress" cx="24" cy="24" r="${r}"
        stroke-dasharray="${circumference}"
        stroke-dashoffset="${circumference}"></circle>
    </svg>
    <svg class="sdm-btt-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M12 19V5"></path>
      <path d="M5 12l7-7 7 7"></path>
    </svg>
  `;
  document.body.appendChild(btn);

  const progressCircle = btn.querySelector('.sdm-btt-progress');

  const updateScroll = () => {
    const scrollTop = window.scrollY || document.documentElement.scrollTop || 0;
    const docHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    const progress = docHeight > 0 ? Math.min(1, Math.max(0, scrollTop / docHeight)) : 0;

    progressCircle.style.strokeDashoffset = circumference * (1 - progress);
    btn.classList.toggle('is-visible', scrollTop > 300);
  };

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  window.addEventListener('scroll', updateScroll, { passive: true });
  updateScroll();
})();