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
    var tryPlay = function () {
      if (reduceMotion || document.hidden) return;
      var promise = video.play();
      if (promise && typeof promise.catch === 'function') {
        promise.catch(function () {
          /* 浏览器阻止自动播放时保留静态首帧，不影响内容阅读 */
        });
      }
    };

    tryPlay();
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

  /* ---------- 管理员换二维码 ---------- */
  var adminTrigger = document.getElementById('adminTrigger');
  var adminModal = document.getElementById('adminModal');
  var adminPassword = document.getElementById('adminPassword');
  var adminLoginBtn = document.getElementById('adminLoginBtn');
  var adminError = document.getElementById('adminError');
  var adminStepLogin = document.getElementById('adminStepLogin');
  var adminStepEdit = document.getElementById('adminStepEdit');
  var adminFile = document.getElementById('adminFile');
  var adminPreview = document.getElementById('adminPreview');
  var adminSaveBtn = document.getElementById('adminSaveBtn');
  var adminResetBtn = document.getElementById('adminResetBtn');
  var adminStatus = document.getElementById('adminStatus');

  var WECHAT_QR_KEY = 'csclub_wechat_qr';
  var DEFAULT_WECHAT_QR = '/assets/images/wechat-group-qr.png';

  // 密码混淆存储：分段 + 反转，避免明文直接出现在源码里
  // 注意：这只是简单混淆，懂技术的人仍可通过调试破解。
  var PASS_PARTS = ['810', 'liu24', '6'];
  var PASS_CHECK = PASS_PARTS[1] + PASS_PARTS[0] + PASS_PARTS[2];

  var openAdmin = function () {
    if (!adminModal) return;
    adminModal.classList.add('is-open');
    adminModal.setAttribute('aria-hidden', 'false');
    adminStepLogin.hidden = false;
    adminStepEdit.hidden = true;
    adminError.textContent = '';
    adminStatus.textContent = '';
    if (adminPassword) adminPassword.value = '';
    setTimeout(function () { if (adminPassword) adminPassword.focus(); }, 50);
  };

  var closeAdmin = function () {
    if (!adminModal) return;
    adminModal.classList.remove('is-open');
    adminModal.setAttribute('aria-hidden', 'true');
  };

  var tryLogin = function () {
    var val = (adminPassword && adminPassword.value) || '';
    if (val === PASS_CHECK) {
      adminError.textContent = '';
      adminStepLogin.hidden = true;
      adminStepEdit.hidden = false;
      refreshPreview();
    } else {
      adminError.textContent = '密码错误，请重试。';
    }
  };

  var refreshPreview = function () {
    if (!adminPreview) return;
    var img = adminPreview.querySelector('img');
    var saved = getSavedQr();
    if (img) img.src = saved || DEFAULT_WECHAT_QR;
  };

  var getSavedQr = function () {
    try {
      return localStorage.getItem(WECHAT_QR_KEY);
    } catch (e) {
      return null;
    }
  };

  var applyQr = function (dataUrl) {
    // 应用到页面上的微信群二维码
    var wechatCard = document.querySelector('[data-qr-key="wechat"]');
    if (wechatCard) {
      var img = wechatCard.querySelector('img');
      if (img) img.src = dataUrl;
    }
  };

  var saveQr = function (dataUrl) {
    try {
      localStorage.setItem(WECHAT_QR_KEY, dataUrl);
      applyQr(dataUrl);
      return true;
    } catch (e) {
      return false;
    }
  };

  var resetQr = function () {
    try {
      localStorage.removeItem(WECHAT_QR_KEY);
    } catch (e) { /* ignore */ }
    applyQr(DEFAULT_WECHAT_QR);
    refreshPreview();
    adminStatus.textContent = '已恢复默认二维码。';
  };

  // 打开入口：点击隐藏触发点（也可通过双击品牌区）
  if (adminTrigger) {
    adminTrigger.addEventListener('click', openAdmin);
  }

  // 键盘触发：在加入页面连按 5 次 q 键也可唤起
  var qCount = 0;
  var qTimer = null;
  document.addEventListener('keydown', function (event) {
    if (event.key === 'q' || event.key === 'Q') {
      qCount++;
      clearTimeout(qTimer);
      qTimer = setTimeout(function () { qCount = 0; }, 1200);
      if (qCount >= 5) {
        qCount = 0;
        openAdmin();
      }
    }
  });

  if (adminLoginBtn) {
    adminLoginBtn.addEventListener('click', tryLogin);
  }

  if (adminPassword) {
    adminPassword.addEventListener('keydown', function (event) {
      if (event.key === 'Enter') tryLogin();
    });
  }

  var closeButtons = adminModal ? adminModal.querySelectorAll('[data-close-admin]') : [];
  closeButtons.forEach(function (btn) {
    btn.addEventListener('click', closeAdmin);
  });

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') closeAdmin();
  });

  // 文件选择预览
  if (adminFile) {
    adminFile.addEventListener('change', function () {
      var file = adminFile.files && adminFile.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function (e) {
        var dataUrl = e.target.result;
        var img = adminPreview.querySelector('img');
        if (img) img.src = dataUrl;
      };
      reader.readAsDataURL(file);
    });
  }

  // 保存
  if (adminSaveBtn) {
    adminSaveBtn.addEventListener('click', function () {
      var file = adminFile && adminFile.files && adminFile.files[0];
      if (!file) {
        adminStatus.textContent = '请先选择一张图片。';
        return;
      }
      var reader = new FileReader();
      reader.onload = function (e) {
        var ok = saveQr(e.target.result);
        adminStatus.textContent = ok ? '已保存到本机浏览器，本机预览已更新。' : '保存失败（可能图片过大或浏览器不支持）。';
      };
      reader.readAsDataURL(file);
    });
  }

  if (adminResetBtn) {
    adminResetBtn.addEventListener('click', resetQr);
  }

  // 页面加载时，恢复本机已保存的二维码
  (function restoreQr() {
    var saved = getSavedQr();
    if (saved) applyQr(saved);
  })();
})();
