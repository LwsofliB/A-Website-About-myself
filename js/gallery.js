/**
 * 星尘档案 · 作品集脚本
 * 作者：黎维盛（2024103021110）
 * 职责：摄影作品分类筛选、灯箱浏览（键盘 / 滚轮缩放 / 拖拽平移 / 触摸滑动）
 */
(function () {
  'use strict';

  var grid = document.getElementById('photoGrid');
  var lightbox = document.getElementById('lightbox');

  if (!grid || !lightbox) {
    return;
  }

  var cards = Array.prototype.slice.call(grid.querySelectorAll('.photo'));
  var filterButtons = Array.prototype.slice.call(document.querySelectorAll('.filter'));
  var emptyNote = document.getElementById('galleryEmpty');

  var lightboxImage = document.getElementById('lightboxImage');
  var lightboxTitle = document.getElementById('lightboxTitle');
  var lightboxMeta = document.getElementById('lightboxMeta');
  var lightboxZoom = document.getElementById('lightboxZoom');
  var lightboxFrame = lightbox.querySelector('.lightbox__frame');
  var prevButton = document.getElementById('lightboxPrev');
  var nextButton = document.getElementById('lightboxNext');
  var closeButtons = Array.prototype.slice.call(lightbox.querySelectorAll('[data-lightbox-close]'));

  var MIN_SCALE = 1;
  var MAX_SCALE = 4;
  var currentList = [];
  var currentIndex = -1;
  var scale = 1;
  var offsetX = 0;
  var offsetY = 0;
  var isDragging = false;
  var dragMoved = false;
  var dragStartX = 0;
  var dragStartY = 0;
  var startOffsetX = 0;
  var startOffsetY = 0;
  var lastFocused = null;
  var zoomTimer = null;
  var closeTimer = null;

  /* ==================== 工具函数 ==================== */

  /**
   * 生成某张作品对应的 URL 片段，便于把单张作品分享给他人。
   * @param {number} index 作品在灯箱列表中的下标
   * @returns {string} 形如 #photo-03
   */
  function photoHash(index) {
    return '#photo-' + String(index + 1).padStart(2, '0');
  }

  /**
   * 把当前浏览的作品写进地址栏（不新增历史记录，避免污染后退栈）。
   */
  function syncHash() {
    if (currentIndex < 0) {
      return;
    }
    history.replaceState(null, '', photoHash(currentIndex));
  }

  function clearHash() {
    history.replaceState(null, '', location.pathname + location.search);
  }

  /* ==================== 分享当前作品 ==================== */

  var shareButton = document.getElementById('lightboxShare');
  var shareResetTimer = null;

  /**
   * 用 URL 构造器拼出可分享的绝对地址。
   * 不能直接用 location.origin：file:// 协议下 origin 为 "null"，
   * 拼出来的链接是无效的。
   * @param {number} index 作品下标
   * @returns {string} 带 #photo-NN 的完整链接
   */
  function buildPhotoUrl(index) {
    try {
      return new URL(photoHash(index), window.location.href).href;
    } catch (error) {
      return window.location.href + photoHash(index);
    }
  }

  /**
   * 短暂替换按钮文案，作为轻量反馈。
   * @param {string} text 提示文字
   */
  function flashShareText(text) {
    if (!shareButton) {
      return;
    }
    if (!shareButton.dataset.label) {
      shareButton.dataset.label = shareButton.textContent;
    }
    shareButton.textContent = text;
    window.clearTimeout(shareResetTimer);
    shareResetTimer = window.setTimeout(function () {
      shareButton.textContent = shareButton.dataset.label;
    }, 2200);
  }

  /**
   * 复制链接（Clipboard API 不可用时退回 execCommand）。
   * @param {string} url 链接
   */
  function copyPhotoLink(url) {
    function fallbackCopy() {
      try {
        var helper = document.createElement('textarea');
        helper.value = url;
        helper.setAttribute('readonly', '');
        helper.style.position = 'fixed';
        helper.style.opacity = '0';
        document.body.appendChild(helper);
        helper.select();
        var ok = document.execCommand('copy');
        document.body.removeChild(helper);
        flashShareText(ok ? '链接已复制' : '复制失败，请手动复制');
      } catch (error) {
        flashShareText('复制失败，请手动复制');
      }
    }

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(function () {
        flashShareText('链接已复制');
      }).catch(fallbackCopy);
      return;
    }

    fallbackCopy();
  }

  /**
   * 分享当前作品：支持的浏览器调用系统分享面板，
   * 不支持或用户取消时降级为复制链接，避免出现未捕获的异常。
   */
  function shareCurrentPhoto() {
    var photo = currentList[currentIndex];
    if (!photo) {
      return;
    }

    var url = buildPhotoUrl(currentIndex);
    var payload = {
      title: photo.title + ' · 黎维盛的个人主题网站',
      text: photo.alt,
      url: url
    };

    // 浏览器不支持 Web Share API（如部分桌面浏览器）时直接复制链接
    if (typeof navigator.share !== 'function') {
      copyPhotoLink(url);
      return;
    }

    var shareResult;
    try {
      shareResult = navigator.share(payload);
    } catch (error) {
      copyPhotoLink(url);
      return;
    }

    // 分享被取消（AbortError）属于正常操作，不提示错误
    if (shareResult && typeof shareResult.catch === 'function') {
      shareResult.catch(function (error) {
        if (error && error.name === 'AbortError') {
          flashShareText('已取消分享');
          return;
        }
        copyPhotoLink(url);
      });
    }
  }

  if (shareButton) {
    shareButton.addEventListener('click', shareCurrentPhoto);
  }

  /**
   * 从 #photo-NN 打开对应作品，实现「复制链接即可直达」。
   */
  function openFromHash() {
    var matched = /^#photo-(\d{2})$/.exec(location.hash);
    if (!matched) {
      return;
    }
    var list = visibleCards();
    var index = Number(matched[1]) - 1;
    if (index < 0 || index >= list.length) {
      return;
    }
    openLightbox(list[index]);
  }

  function toPhotoData(card) {
    var img = card.querySelector('img');
    var titleEl = card.querySelector('.photo__title');
    var dateEl = card.querySelector('.photo__date');
    return {
      src: img ? img.getAttribute('src') : '',
      alt: img ? img.getAttribute('alt') : '',
      title: titleEl ? titleEl.textContent.trim() : '',
      date: dateEl ? dateEl.textContent.trim() : '',
      node: card
    };
  }

  function visibleCards() {
    return cards.filter(function (card) {
      return !card.classList.contains('is-hidden');
    });
  }

  /* ==================== 分类筛选 ==================== */

  function updateCounts() {
    filterButtons.forEach(function (button) {
      var key = button.getAttribute('data-filter');
      var count = key === 'all'
        ? cards.length
        : cards.filter(function (card) {
            return card.getAttribute('data-category') === key;
          }).length;
      var counter = button.querySelector('.filter__count');
      if (counter) {
        counter.textContent = String(count);
      }
    });
  }

  function applyFilter(key) {
    cards.forEach(function (card) {
      var matched = key === 'all' || card.getAttribute('data-category') === key;
      // display:none 已经让元素不可见、不可聚焦，无需再加 aria-hidden，
      // 否则会给读屏器传递互相矛盾的信息。
      card.classList.toggle('is-hidden', !matched);
    });

    filterButtons.forEach(function (button) {
      var active = button.getAttribute('data-filter') === key;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', String(active));
    });

    if (emptyNote) {
      emptyNote.hidden = visibleCards().length !== 0;
    }

    if (lightbox.classList.contains('is-open')) {
      closeLightbox();
    }
  }

  updateCounts();

  filterButtons.forEach(function (button) {
    button.addEventListener('click', function () {
      applyFilter(button.getAttribute('data-filter'));
    });
  });

  /* ==================== 灯箱：缩放与位移 ==================== */

  function renderTransform(animate) {
    if (!lightboxImage) {
      return;
    }
    lightboxImage.style.transition = animate ? 'transform 0.2s ease' : 'none';
    lightboxImage.style.transform =
      'translate(' + offsetX + 'px, ' + offsetY + 'px) scale(' + scale + ')';
  }

  function showZoomLabel() {
    if (!lightboxZoom) {
      return;
    }
    lightboxZoom.textContent = Math.round(scale * 100) + '%';
    lightboxZoom.classList.add('is-visible');
    window.clearTimeout(zoomTimer);
    zoomTimer = window.setTimeout(function () {
      lightboxZoom.classList.remove('is-visible');
    }, 1200);
  }

  function setScale(nextScale, animate) {
    scale = Math.min(MAX_SCALE, Math.max(MIN_SCALE, nextScale));
    if (scale === 1) {
      offsetX = 0;
      offsetY = 0;
    }
    if (lightboxFrame) {
      lightboxFrame.classList.toggle('is-zoomed', scale > 1);
    }
    renderTransform(animate);
    showZoomLabel();
  }

  function resetZoom() {
    scale = 1;
    offsetX = 0;
    offsetY = 0;
    if (lightboxFrame) {
      lightboxFrame.classList.remove('is-zoomed', 'is-dragging');
    }
    renderTransform(false);
    if (lightboxZoom) {
      lightboxZoom.classList.remove('is-visible');
    }
  }

  /* ==================== 灯箱：打开 / 关闭 / 切换 ==================== */

  function renderPhoto() {
    var photo = currentList[currentIndex];
    if (!photo || !lightboxImage) {
      return;
    }

    lightboxImage.setAttribute('src', photo.src);
    lightboxImage.setAttribute('alt', photo.alt);
    if (lightboxTitle) {
      lightboxTitle.textContent = photo.title;
    }
    if (lightboxMeta) {
      lightboxMeta.textContent = photo.date + ' · ' + (currentIndex + 1) + ' / ' + currentList.length;
    }

    resetZoom();

    var multiple = currentList.length > 1;
    if (prevButton) {
      prevButton.hidden = !multiple;
    }
    if (nextButton) {
      nextButton.hidden = !multiple;
    }

    syncHash();
  }

  function showAt(index) {
    if (currentList.length === 0) {
      return;
    }
    currentIndex = (index + currentList.length) % currentList.length;
    renderPhoto();
  }

  function openLightbox(card) {
    currentList = visibleCards().map(toPhotoData);
    currentIndex = currentList.findIndex(function (photo) {
      return photo.node === card;
    });
    if (currentIndex < 0) {
      currentIndex = 0;
    }

    lastFocused = document.activeElement;
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';

    // 若上一次关闭的延时还没执行，先取消，避免刚打开又被隐藏
    window.clearTimeout(closeTimer);

    renderPhoto();

    window.requestAnimationFrame(function () {
      lightbox.classList.add('is-open');
    });

    var focusTarget = closeButtons[0] || lightbox;
    if (focusTarget && typeof focusTarget.focus === 'function') {
      focusTarget.focus();
    }
  }

  function closeLightbox() {
    if (lightbox.hidden) {
      return;
    }
    lightbox.classList.remove('is-open');
    document.body.style.overflow = '';
    resetZoom();
    clearHash();

    closeTimer = window.setTimeout(function () {
      lightbox.hidden = true;
      if (lightboxImage) {
        // 移除 src 而不是赋空字符串：空 src 会让浏览器把当前页面地址
        // 当成图片去请求，产生一次无意义的网络请求。
        lightboxImage.removeAttribute('src');
      }
      if (lastFocused && typeof lastFocused.focus === 'function') {
        lastFocused.focus();
      }
    }, 180);
  }

  // 点击缩略图打开灯箱
  cards.forEach(function (card) {
    var button = card.querySelector('.photo__button');
    if (!button) {
      return;
    }
    button.addEventListener('click', function () {
      openLightbox(card);
    });
  });

  closeButtons.forEach(function (button) {
    button.addEventListener('click', closeLightbox);
  });

  if (prevButton) {
    prevButton.addEventListener('click', function (event) {
      event.stopPropagation();
      showAt(currentIndex - 1);
    });
  }

  if (nextButton) {
    nextButton.addEventListener('click', function (event) {
      event.stopPropagation();
      showAt(currentIndex + 1);
    });
  }

  /* ==================== 灯箱：滚轮缩放 ==================== */

  lightbox.addEventListener('wheel', function (event) {
    if (!lightbox.classList.contains('is-open')) {
      return;
    }
    event.preventDefault();
    var step = event.deltaY < 0 ? 0.25 : -0.25;
    setScale(scale + step, true);
  }, { passive: false });

  /* ==================== 灯箱：指针拖拽 / 滑动切换 ==================== */

  if (lightboxFrame) {
    lightboxFrame.addEventListener('pointerdown', function (event) {
      if (event.button !== 0 && event.pointerType === 'mouse') {
        return;
      }
      isDragging = true;
      dragMoved = false;
      dragStartX = event.clientX;
      dragStartY = event.clientY;
      startOffsetX = offsetX;
      startOffsetY = offsetY;

      if (scale > 1) {
        lightboxFrame.classList.add('is-dragging');
        lightboxFrame.setPointerCapture(event.pointerId);
      }
    });

    lightboxFrame.addEventListener('pointermove', function (event) {
      if (!isDragging) {
        return;
      }

      var dx = event.clientX - dragStartX;
      var dy = event.clientY - dragStartY;

      if (Math.abs(dx) > 6 || Math.abs(dy) > 6) {
        dragMoved = true;
      }

      if (scale > 1) {
        event.preventDefault();
        offsetX = startOffsetX + dx;
        offsetY = startOffsetY + dy;
        renderTransform(false);
      }
    });

    function endDrag(event) {
      if (!isDragging) {
        return;
      }
      isDragging = false;

      if (lightboxFrame) {
        lightboxFrame.classList.remove('is-dragging');
      }
      if (lightboxFrame.hasPointerCapture && lightboxFrame.hasPointerCapture(event.pointerId)) {
        lightboxFrame.releasePointerCapture(event.pointerId);
      }

      // 未缩放时的横向滑动 = 上一张 / 下一张
      if (scale === 1) {
        var dx = event.clientX - dragStartX;
        if (Math.abs(dx) > 60) {
          showAt(dx > 0 ? currentIndex - 1 : currentIndex + 1);
        }
      }
    }

    lightboxFrame.addEventListener('pointerup', endDrag);
    lightboxFrame.addEventListener('pointercancel', endDrag);

    // 双击放大 / 复原
    lightboxFrame.addEventListener('dblclick', function () {
      setScale(scale > 1 ? 1 : 2, true);
    });
  }

  /* ==================== 灯箱：键盘操作与焦点管理 ==================== */

  document.addEventListener('keydown', function (event) {
    if (!lightbox.classList.contains('is-open')) {
      return;
    }

    switch (event.key) {
      case 'Escape':
        event.preventDefault();
        closeLightbox();
        break;
      case 'ArrowLeft':
        event.preventDefault();
        showAt(currentIndex - 1);
        break;
      case 'ArrowRight':
        event.preventDefault();
        showAt(currentIndex + 1);
        break;
      case 'ArrowUp':
      case '+':
      case '=':
        event.preventDefault();
        setScale(scale + 0.25, true);
        break;
      case 'ArrowDown':
      case '-':
        event.preventDefault();
        setScale(scale - 0.25, true);
        break;
      case '0':
        event.preventDefault();
        setScale(1, true);
        break;
      case 'Tab':
        // 焦点停留在灯箱内部
        var focusables = Array.prototype.slice.call(
          lightbox.querySelectorAll('button:not([hidden])')
        );
        if (focusables.length === 0) {
          break;
        }
        var first = focusables[0];
        var last = focusables[focusables.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
        break;
      default:
        break;
    }
  });

  /* ==================== 预加载相邻图片（提升翻页体验） ==================== */

  function preloadNeighbors() {
    if (currentList.length < 2) {
      return;
    }
    [currentIndex - 1, currentIndex + 1].forEach(function (index) {
      var photo = currentList[(index + currentList.length) % currentList.length];
      if (!photo) {
        return;
      }
      var image = new Image();
      image.src = photo.src;
    });
  }

  if (lightboxImage) {
    lightboxImage.addEventListener('load', preloadNeighbors, { once: true });
  }

  /* ==================== 深链接：直接打开 #photo-NN ==================== */

  window.addEventListener('hashchange', function () {
    if (!lightbox.classList.contains('is-open')) {
      openFromHash();
    }
  });

  openFromHash();
})();
