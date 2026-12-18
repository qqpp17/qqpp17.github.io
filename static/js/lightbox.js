(function () {
  var box, img, cap, closeBtn;

  function ensure() {
    if (box) return;
    box = document.createElement('div');
    box.className = 'lightbox';
    box.innerHTML =
      '<button class="lightbox-close" type="button" aria-label="关闭">✕</button>' +
      '<img alt="">' +
      '<div class="lightbox-cap"></div>';
    document.body.appendChild(box);
    img = box.querySelector('img');
    cap = box.querySelector('.lightbox-cap');
    closeBtn = box.querySelector('.lightbox-close');
    closeBtn.addEventListener('click', hide);
    box.addEventListener('click', function (e) {
      if (e.target === box) hide();
    });
  }

  function show(src, title) {
    ensure();
    img.src = src;
    img.alt = (title || '') + ' 证书';
    cap.textContent = title || '';
    box.classList.add('open');
    document.documentElement.style.overflow = 'hidden';
  }

  function hide() {
    if (!box) return;
    box.classList.remove('open');
    document.documentElement.style.overflow = '';
    setTimeout(function () {
      if (box && !box.classList.contains('open')) img.removeAttribute('src');
    }, 240);
  }

  document.addEventListener('click', function (e) {
    if (!e.target.closest) return;
    var thumb = e.target.closest('.honor-thumb');
    if (thumb) {
      var el = thumb.querySelector('img');
      if (!el) return;
      show(el.currentSrc || el.src, el.getAttribute('data-lightbox') || el.alt);
      return;
    }
    var im = e.target.closest('.prose img');
    if (im) {
      show(im.currentSrc || im.src, im.alt || '');
    }
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') hide();
  });
})();
