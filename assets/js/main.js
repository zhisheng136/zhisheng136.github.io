(function () {
  'use strict';

  var header = document.getElementById('siteHeader');
  var navToggle = document.getElementById('navToggle');
  var navLinks = document.getElementById('navLinks');
  var backToTop = document.querySelector('.back-to-top');
  var video = document.querySelector('.video-bg__media');
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 视频背景播放控制 ---------- */
  if (video) {
    var videoStarted = false;
    var videoReady = false;

    var tryPlay = function () {
      if (reduceMotion || document.hidden || !videoReady) return;
      var promise = video.play();
      if (promise && typeof promise.catch === 'function') {
        promise.catch(function () {
          /* 浏览器阻止自动播放时保留静态首帧，不影响内容阅读 */
        });
      }
    };

    // 视频数据就绪后，淡入并播放
    video.addEventListener('canplaythrough', function () {
      videoReady = true;
      video.classList.add('is-ready');
      tryPlay();
    });

    // 触发加载：等正文渲染稳定后再开始下载视频，避免抢占首屏资源
    var startVideo = function () {
      if (videoStarted || reduceMotion) return;
      videoStarted = true;
      video.load();
    };

    if ('requestIdleCallback' in window) {
      window.requestIdleCallback(startVideo, { timeout: 2500 });
    } else {
      setTimeout(startVideo, 400);
    }
    // 兜底：页面完全加载后仍未开始则强制开始
    window.addEventListener('load', function () {
      startVideo();
    });

    document.addEventListener('visibilitychange', function () {
      if (document.hidden) {
        video.pause();
      } else {
        tryPlay();
      }
    });
  }

  /* ---------- 滚动状态 ---------- */
  var onScroll = function () {
    var y = window.scrollY || window.pageYOffset;
    if (header) header.classList.toggle('is-scrolled', y > 20);
    if (backToTop) backToTop.classList.toggle('is-visible', y > 420);
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- 移动端导航 ---------- */
  var closeNav = function () {
    document.body.classList.remove('nav-open');
    if (navToggle) navToggle.setAttribute('aria-expanded', 'false');
  };

  if (navToggle) {
    navToggle.addEventListener('click', function () {
      var open = document.body.classList.toggle('nav-open');
      navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  if (navLinks) {
    navLinks.addEventListener('click', function (event) {
      if (event.target.closest('a')) closeNav();
    });
  }

  document.addEventListener('click', function (event) {
    if (!document.body.classList.contains('nav-open')) return;
    if (header && header.contains(event.target)) return;
    closeNav();
  });

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') closeNav();
  });

  /* ---------- 当前导航高亮 ---------- */
  var path = window.location.pathname.replace(/\\/g, '/');
  var normalize = function (value) {
    if (!value) return '/';
    if (value.charAt(value.length - 1) !== '/') value += '/';
    return value;
  };
  var current = normalize(path);
  document.querySelectorAll('.nav-link').forEach(function (link) {
    var target = normalize(link.getAttribute('data-nav'));
    var active = target === '/' ? current === '/' : current.indexOf(target) === 0;
    if (active) link.classList.add('is-active');
  });

  /* ---------- 滚动显现 ---------- */
  var revealItems = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });

    revealItems.forEach(function (item, index) {
      item.style.transitionDelay = Math.min(index % 4, 3) * 70 + 'ms';
      observer.observe(item);
    });
  } else {
    revealItems.forEach(function (item) {
      item.classList.add('is-visible');
    });
  }

})();
