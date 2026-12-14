/**
 * 星尘档案 · 站点主脚本
 * 作者：黎维盛（2024103021110）
 * 职责：深色／浅色主题切换、移动端导航、滚动高亮、入场动画、返回顶部
 */
(function () {
  'use strict';

  var root = document.documentElement;
  var THEME_KEY = 'stardust-theme';
  var themeToggle = document.getElementById('themeToggle');
  var themeMeta = document.querySelector('meta[name="theme-color"]');
  var prefersLight = window.matchMedia('(prefers-color-scheme: light)');

  /* ==================== 主题切换 ==================== */

  /**
   * 应用主题。
   * @param {'dark'|'light'} theme 目标主题
   * @param {boolean} persist 是否写入 localStorage
   */
  function applyTheme(theme, persist) {
    root.setAttribute('data-theme', theme);

    if (themeToggle) {
      var isLight = theme === 'light';
      themeToggle.setAttribute('aria-pressed', String(isLight));
      themeToggle.setAttribute('aria-label', isLight ? '切换到深色模式' : '切换到浅色模式');
      themeToggle.setAttribute('title', isLight ? '切换到深色模式' : '切换到浅色模式');
    }

    if (themeMeta) {
      themeMeta.setAttribute('content', theme === 'light' ? '#eef2fb' : '#05070f');
    }

    if (persist) {
      try {
        localStorage.setItem(THEME_KEY, theme);
      } catch (error) {
        /* 隐私模式下无法写入，切换依然生效，只是不会记忆 */
      }
    }
  }

  function currentTheme() {
    return root.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
  }

  // 首屏主题已由 <head> 中的内联脚本预置，这里只同步按钮状态
  applyTheme(currentTheme(), false);

  if (themeToggle) {
    themeToggle.addEventListener('click', function () {
      var next = currentTheme() === 'light' ? 'dark' : 'light';
      applyTheme(next, true);
    });
  }

  // 用户没有手动选择过时，跟随系统主题变化
  prefersLight.addEventListener('change', function (event) {
    var saved = null;
    try {
      saved = localStorage.getItem(THEME_KEY);
    } catch (error) {
      saved = null;
    }
    if (!saved) {
      applyTheme(event.matches ? 'light' : 'dark', false);
    }
  });

  /* ==================== 移动端导航 ==================== */

  var siteNav = document.getElementById('siteNav');
  var navToggle = document.getElementById('navToggle');

  function setNavOpen(open) {
    if (!siteNav || !navToggle) {
      return;
    }
    siteNav.classList.toggle('is-open', open);
    navToggle.classList.toggle('is-open', open);
    navToggle.setAttribute('aria-expanded', String(open));
    navToggle.setAttribute('aria-label', open ? '关闭导航菜单' : '打开导航菜单');
  }

  if (siteNav && navToggle) {
    navToggle.addEventListener('click', function () {
      setNavOpen(!siteNav.classList.contains('is-open'));
    });

    siteNav.addEventListener('click', function (event) {
      if (event.target.closest('.site-nav__link')) {
        setNavOpen(false);
      }
    });

    document.addEventListener('click', function (event) {
      if (!siteNav.classList.contains('is-open')) {
        return;
      }
      if (siteNav.contains(event.target) || navToggle.contains(event.target)) {
        return;
      }
      setNavOpen(false);
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && siteNav.classList.contains('is-open')) {
        setNavOpen(false);
        navToggle.focus();
      }
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth > 900) {
        setNavOpen(false);
      }
    });
  }

  /* ==================== 滚动高亮当前区块 ==================== */

  var sections = Array.prototype.slice.call(document.querySelectorAll('main section[id]'));
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.site-nav__link'));

  function highlightCurrentSection() {
    if (sections.length === 0) {
      return;
    }

    var offset = 120;
    var currentId = sections[0].id;

    sections.forEach(function (section) {
      if (section.getBoundingClientRect().top - offset <= 0) {
        currentId = section.id;
      }
    });

    // 滚动到底部时，强制高亮最后一个区块
    if (window.innerHeight + window.scrollY >= document.body.offsetHeight - 4) {
      currentId = sections[sections.length - 1].id;
    }

    navLinks.forEach(function (link) {
      var isActive = link.getAttribute('href') === '#' + currentId;
      link.classList.toggle('is-active', isActive);
      if (isActive) {
        link.setAttribute('aria-current', 'true');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }

  var scrollTicking = false;

  function onScroll() {
    if (scrollTicking) {
      return;
    }
    scrollTicking = true;
    window.requestAnimationFrame(function () {
      highlightCurrentSection();
      updateBackToTop();
      scrollTicking = false;
    });
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  highlightCurrentSection();

  /* ==================== 入场动画 ==================== */

  var revealTargets = document.querySelectorAll(
    '.hero__content, .hero__visual, .stat, .site-intro, .section__head, .card, .achievement, .timeline__item, .photo, .gallery__lead'
  );

  if ('IntersectionObserver' in window) {
    revealTargets.forEach(function (element, index) {
      element.classList.add('reveal');
      // 同一批元素错开一点时间，动画更自然
      element.style.transitionDelay = Math.min(index % 6, 5) * 40 + 'ms';
    });

    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    revealTargets.forEach(function (element) {
      revealObserver.observe(element);
    });
  }

  /* ==================== 返回顶部 ==================== */

  var backToTop = document.getElementById('backToTop');

  function updateBackToTop() {
    if (!backToTop) {
      return;
    }
    var shouldShow = window.scrollY > 520;
    if (shouldShow === backToTop.hidden) {
      backToTop.hidden = !shouldShow;
    }
  }

  if (backToTop) {
    backToTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  updateBackToTop();
})();
