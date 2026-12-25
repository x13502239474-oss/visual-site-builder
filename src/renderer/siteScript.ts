/**
 * Self-contained client-side interactive JavaScript embedded into both preview iframe and standalone exported HTML.
 * Zero external dependencies. Works completely offline (including file:// protocol).
 */
export function buildSiteScript(isPreview: boolean): string {
  const coreScript = `
(function() {
  'use strict';

  function qs(sel, root) { return (root || document).querySelector(sel); }
  function qsa(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  var toastTimer = null;
  function showToast(msg) {
    var el = qs('#vsb-toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('is-show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function() { el.classList.remove('is-show'); }, 2800);
  }

  function showManualCopyModal(label, text) {
    var modal = qs('#vsb-modal');
    var body = qs('#vsb-modal-body');
    if (!modal || !body) return;
    body.innerHTML = '';
    var wrap = document.createElement('div');
    wrap.style.padding = '24px';
    var h = document.createElement('h3');
    h.textContent = '请长按或手动复制：' + label;
    var p = document.createElement('p');
    p.style.fontSize = '13px';
    p.textContent = '当前浏览器或本地 file:// 环境限制自动写入剪贴板，已为您选中下方内容：';
    var ta = document.createElement('textarea');
    ta.className = 's-textarea';
    ta.readOnly = true;
    ta.value = text;
    ta.style.minHeight = '120px';
    wrap.appendChild(h);
    wrap.appendChild(p);
    wrap.appendChild(ta);
    body.appendChild(wrap);
    modal.classList.add('is-open');
    setTimeout(function() { ta.focus(); ta.select(); }, 50);
  }

  function copyText(text, label) {
    if (!text) return;
    var done = function() { showToast((label || '内容') + '已复制到剪贴板'); };
    var canUseAsyncClipboard = !!(navigator.clipboard && navigator.clipboard.writeText && window.isSecureContext && window.location && window.location.protocol !== 'about:');
    if (canUseAsyncClipboard) {
      navigator.clipboard.writeText(text).then(done).catch(function() {
        fallbackCopy(text, label, done);
      });
    } else {
      fallbackCopy(text, label, done);
    }
  }

  function fallbackCopy(text, label, done) {
    try {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      var ok = document.execCommand('copy');
      document.body.removeChild(ta);
      if (ok) { done(); return; }
    } catch (e) {}
    showManualCopyModal(label || '文本内容', text);
  }

  // Mobile nav drawer
  qsa('[data-nav-toggle]').forEach(function(btn) {
    btn.addEventListener('click', function() {
      var nav = btn.closest('.s-nav');
      var drawer = nav && qs('.s-nav-drawer', nav);
      if (drawer) drawer.classList.toggle('is-open');
    });
  });
  qsa('.s-nav-drawer a').forEach(function(a) {
    a.addEventListener('click', function() {
      var drawer = a.closest('.s-nav-drawer');
      if (drawer) drawer.classList.remove('is-open');
    });
  });

  // Hero carousel
  qsa('[data-hero-carousel]').forEach(function(car) {
    var slides = qsa('.s-hero-slide', car);
    var dots = qsa('.s-carousel-dot', car);
    if (slides.length <= 1) return;
    var idx = 0;
    function show(n) {
      idx = (n + slides.length) % slides.length;
      slides.forEach(function(s, i) { s.classList.toggle('is-active', i === idx); });
      dots.forEach(function(d, i) { d.classList.toggle('is-active', i === idx); });
    }
    var prev = qs('.s-carousel-prev', car);
    var next = qs('.s-carousel-next', car);
    if (prev) prev.addEventListener('click', function() { show(idx - 1); });
    if (next) next.addEventListener('click', function() { show(idx + 1); });
    dots.forEach(function(d, i) { d.addEventListener('click', function() { show(i); }); });
    setInterval(function() { show(idx + 1); }, 6000);
  });

  // FAQ accordion
  qsa('[data-faq-btn]').forEach(function(btn) {
    btn.addEventListener('click', function() {
      var item = btn.closest('.s-faq-item');
      if (item) item.classList.toggle('is-open');
    });
  });

  // Generic copy buttons
  qsa('[data-copy-text]').forEach(function(btn) {
    btn.addEventListener('click', function() {
      copyText(btn.getAttribute('data-copy-text') || '', btn.getAttribute('data-copy-label') || '内容');
    });
  });

  // Modal & Lightbox
  var modal = qs('#vsb-modal');
  var modalBody = qs('#vsb-modal-body');
  function closeModal() { if (modal) modal.classList.remove('is-open'); }
  if (modal) {
    modal.addEventListener('click', function(e) { if (e.target === modal) closeModal(); });
    var closeBtn = qs('.s-modal-close', modal);
    if (closeBtn) closeBtn.addEventListener('click', closeModal);
  }

  var lightbox = qs('#vsb-lightbox');
  var lbImg = qs('#vsb-lb-img');
  var lbCap = qs('#vsb-lb-cap');
  var lbItems = [];
  var lbIndex = 0;

  function openLightbox(items, startIndex) {
    if (!lightbox || !lbImg || !items.length) return;
    lbItems = items;
    lbIndex = startIndex || 0;
    renderLightbox();
    lightbox.classList.add('is-open');
  }
  function renderLightbox() {
    var cur = lbItems[lbIndex];
    if (!cur) return;
    lbImg.src = cur.src;
    if (lbCap) lbCap.textContent = (cur.title ? cur.title + (cur.caption ? ' — ' + cur.caption : '') : cur.caption || '') + ' (' + (lbIndex + 1) + '/' + lbItems.length + ')';
  }
  if (lightbox) {
    lightbox.addEventListener('click', function(e) { if (e.target === lightbox) lightbox.classList.remove('is-open'); });
    var lbClose = qs('#vsb-lb-close');
    var lbPrev = qs('#vsb-lb-prev');
    var lbNext = qs('#vsb-lb-next');
    if (lbClose) lbClose.addEventListener('click', function() { lightbox.classList.remove('is-open'); });
    if (lbPrev) lbPrev.addEventListener('click', function(e) { e.stopPropagation(); lbIndex = (lbIndex - 1 + lbItems.length) % lbItems.length; renderLightbox(); });
    if (lbNext) lbNext.addEventListener('click', function(e) { e.stopPropagation(); lbIndex = (lbIndex + 1) % lbItems.length; renderLightbox(); });
    var touchStartX = 0;
    lightbox.addEventListener('touchstart', function(e) { if (e.touches && e.touches[0]) touchStartX = e.touches[0].clientX; });
    lightbox.addEventListener('touchend', function(e) {
      if (!e.changedTouches || !e.changedTouches[0]) return;
      var dx = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(dx) > 40 && lbItems.length > 1) {
        lbIndex = dx > 0 ? (lbIndex - 1 + lbItems.length) % lbItems.length : (lbIndex + 1) % lbItems.length;
        renderLightbox();
      }
    });
  }
  document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
      closeModal();
      if (lightbox) lightbox.classList.remove('is-open');
    }
  });

  // QR code zoom
  qsa('[data-qr-src]').forEach(function(el) {
    el.addEventListener('click', function() {
      openLightbox([{ src: el.getAttribute('data-qr-src'), title: el.getAttribute('data-qr-title') || '微信二维码', caption: '微信扫一扫或长按识别' }], 0);
    });
  });

  // Gallery lightbox & carousel
  qsa('[data-gallery-root]').forEach(function(root) {
    var tiles = qsa('[data-gallery-item]', root);
    var list = tiles.map(function(t) {
      return {
        src: t.getAttribute('data-src') || '',
        title: t.getAttribute('data-title') || '',
        caption: t.getAttribute('data-caption') || ''
      };
    });
    tiles.forEach(function(tile, i) {
      tile.addEventListener('click', function() { openLightbox(list, i); });
    });
  });

  // Products filter, search, detail modal & pre-fill inquiry
  var SITE_DATA = window.__VSB_SITE_DATA__ || { products: {}, cases: {}, quotes: {}, inquiries: {} };

  function prefillInquiryWithText(text) {
    var inq = qs('[data-inquiry-form]');
    if (inq) {
      var prodInput = qs('[data-field-key="product"], [data-field-key="notes"]', inq);
      if (prodInput) {
        if (prodInput.tagName === 'TEXTAREA') {
          prodInput.value = (prodInput.value ? prodInput.value + '\\n' : '') + text;
        } else if (prodInput.tagName === 'INPUT') {
          prodInput.value = text;
        }
      }
      inq.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  qsa('[data-products-root]').forEach(function(root) {
    var modId = root.getAttribute('data-products-root');
    var items = SITE_DATA.products[modId] || [];
    var activeCat = 'ALL';
    var keyword = '';
    var cards = qsa('[data-product-id]', root);
    var emptyTip = qs('[data-products-empty]', root);

    function applyFilter() {
      var shown = 0;
      cards.forEach(function(card) {
        var cat = card.getAttribute('data-product-cat') || '';
        var searchHay = (card.getAttribute('data-product-search') || '').toLowerCase();
        var okCat = activeCat === 'ALL' || cat === activeCat;
        var okKw = !keyword || searchHay.indexOf(keyword) !== -1;
        card.style.display = (okCat && okKw) ? '' : 'none';
        if (okCat && okKw) shown++;
      });
      if (emptyTip) emptyTip.style.display = shown === 0 ? 'block' : 'none';
    }

    qsa('[data-cat-filter]', root).forEach(function(btn) {
      btn.addEventListener('click', function() {
        activeCat = btn.getAttribute('data-cat-filter') || 'ALL';
        qsa('[data-cat-filter]', root).forEach(function(b) { b.classList.toggle('is-active', b === btn); });
        applyFilter();
      });
    });
    var searchInput = qs('[data-product-search-input]', root);
    if (searchInput) {
      searchInput.addEventListener('input', function() {
        keyword = (searchInput.value || '').trim().toLowerCase();
        applyFilter();
      });
    }

    cards.forEach(function(card) {
      card.addEventListener('click', function() {
        var pid = card.getAttribute('data-product-id');
        var prod = null;
        for (var i = 0; i < items.length; i++) { if (items[i].id === pid) { prod = items[i]; break; } }
        if (!prod || !modal || !modalBody) return;
        modalBody.innerHTML = '';
        var wrap = document.createElement('div');
        wrap.style.padding = '24px';

        if (prod.imageUrl) {
          var img = document.createElement('img');
          img.src = prod.imageUrl;
          img.alt = prod.name;
          img.style.width = '100%';
          img.style.maxHeight = '360px';
          img.style.objectFit = 'cover';
          img.style.borderRadius = '12px';
          img.style.cursor = 'zoom-in';
          img.style.marginBottom = '18px';
          img.addEventListener('click', function() { openLightbox([{ src: prod.imageUrl, title: prod.name, caption: prod.specs || '' }], 0); });
          wrap.appendChild(img);
        }

        var title = document.createElement('h3');
        title.textContent = prod.name;
        wrap.appendChild(title);

        if (prod.showPrice && prod.priceText) {
          var pr = document.createElement('div');
          pr.className = 's-prod-price';
          pr.textContent = prod.priceText;
          wrap.appendChild(pr);
        }

        var sum = document.createElement('p');
        sum.textContent = prod.summary || '';
        wrap.appendChild(sum);

        var rows = [
          ['产品分类', prod.category],
          ['产品规格', prod.specs],
          ['主要材质', prod.material],
          ['核心参数', prod.parameters]
        ];
        rows.forEach(function(r) {
          if (!r[1]) return;
          var line = document.createElement('div');
          line.className = 's-quote-row';
          var k = document.createElement('strong'); k.textContent = r[0];
          var v = document.createElement('span'); v.textContent = r[1];
          line.appendChild(k); line.appendChild(v);
          wrap.appendChild(line);
        });

        if (prod.sellingPoints && prod.sellingPoints.length) {
          var ul = document.createElement('ul');
          ul.className = 's-check-list';
          prod.sellingPoints.forEach(function(pt) {
            if (!pt) return;
            var li = document.createElement('li');
            var dot = document.createElement('span'); dot.className = 's-check-dot'; dot.textContent = '✓';
            var tx = document.createElement('span'); tx.textContent = pt;
            li.appendChild(dot); li.appendChild(tx);
            ul.appendChild(li);
          });
          wrap.appendChild(ul);
        }

        var actions = document.createElement('div');
        actions.style.display = 'flex';
        actions.style.gap = '10px';
        actions.style.flexWrap = 'wrap';
        actions.style.marginTop = '20px';

        var askBtn = document.createElement('button');
        askBtn.type = 'button';
        askBtn.className = 's-btn s-btn-primary';
        askBtn.textContent = prod.ctaText || '立即询价';
        askBtn.addEventListener('click', function() {
          closeModal();
          prefillInquiryWithText('咨询产品：' + prod.name + (prod.specs ? '（规格：' + prod.specs + '）' : ''));
        });
        actions.appendChild(askBtn);

        var cpBtn = document.createElement('button');
        cpBtn.type = 'button';
        cpBtn.className = 's-btn s-btn-outline';
        cpBtn.textContent = '复制产品信息';
        cpBtn.addEventListener('click', function() {
          copyText('意向产品：' + prod.name + '\\n规格：' + (prod.specs || '-') + '\\n材质：' + (prod.material || '-'), '产品信息');
        });
        actions.appendChild(cpBtn);

        wrap.appendChild(actions);
        modalBody.appendChild(wrap);
        modal.classList.add('is-open');
      });
    });
  });

  // Case detail modal
  qsa('[data-case-card]').forEach(function(card) {
    card.addEventListener('click', function() {
      var modId = card.getAttribute('data-case-mod');
      var cid = card.getAttribute('data-case-card');
      var list = SITE_DATA.cases[modId] || [];
      var item = null;
      for (var i = 0; i < list.length; i++) { if (list[i].id === cid) { item = list[i]; break; } }
      if (!item || !modal || !modalBody) return;
      modalBody.innerHTML = '';
      var wrap = document.createElement('div');
      wrap.style.padding = '24px';
      if (item.imageUrl) {
        var img = document.createElement('img');
        img.src = item.imageUrl; img.alt = item.name;
        img.style.width = '100%'; img.style.maxHeight = '340px'; img.style.objectFit = 'cover'; img.style.borderRadius = '12px'; img.style.marginBottom = '16px';
        wrap.appendChild(img);
      }
      var h = document.createElement('h3'); h.textContent = item.name; wrap.appendChild(h);
      var meta = document.createElement('p'); meta.style.fontSize = '13px'; meta.textContent = (item.category || '') + (item.date ? ' · ' + item.date : ''); wrap.appendChild(meta);
      [['项目背景', item.background], ['解决方案', item.description], ['交付成果', item.result]].forEach(function(sec) {
        if (!sec[1]) return;
        var sh = document.createElement('h4'); sh.textContent = sec[0]; sh.style.marginTop = '14px';
        var sp = document.createElement('p'); sp.textContent = sec[1];
        wrap.appendChild(sh); wrap.appendChild(sp);
      });
      modalBody.appendChild(wrap);
      modal.classList.add('is-open');
    });
  });

  // Quote Calculator (exact unit conversion mm/cm/m -> m)
  qsa('[data-quote-root]').forEach(function(root) {
    var modId = root.getAttribute('data-quote-root');
    var cfg = SITE_DATA.quotes[modId];
    if (!cfg) return;

    var selPreset = qs('[data-q-preset]', root);
    var inLen = qs('[data-q-len]', root);
    var inWid = qs('[data-q-wid]', root);
    var selUnit = qs('[data-q-unit]', root);
    var inQty = qs('[data-q-qty]', root);
    var outArea = qs('[data-q-area]', root);
    var outFormula = qs('[data-q-formula]', root);
    var outBreakdown = qs('[data-q-breakdown]', root);
    var outTotal = qs('[data-q-total]', root);
    var btnReset = qs('[data-q-reset]', root);
    var btnCopy = qs('[data-q-copy]', root);
    var btnToInq = qs('[data-q-to-inquiry]', root);

    var latestSummary = '';

    function toMeters(val, unit) {
      var n = parseFloat(val);
      if (!isFinite(n) || n < 0) n = 0;
      if (unit === 'mm') return n / 1000;
      if (unit === 'cm') return n / 100;
      return n;
    }
    function round2(n) { return Math.round((n + 1e-9) * 100) / 100; }

    function recalc() {
      var idx = selPreset ? parseInt(selPreset.value, 10) || 0 : 0;
      var preset = (cfg.presets && cfg.presets[idx]) || { name: '默认产品', unitPrice: 0, accessoryPrice: 0, processingFee: 0, installFee: 0, wasteRate: 0, shippingFee: 0, minCharge: 0 };
      var unit = selUnit ? selUnit.value : cfg.defaultUnit || 'mm';
      var rawL = parseFloat(inLen ? inLen.value : 0) || 0;
      var rawW = parseFloat(inWid ? inWid.value : 0) || 0;
      var qty = Math.max(1, parseInt(inQty ? inQty.value : 1, 10) || 1);

      var lm = toMeters(rawL, unit);
      var wm = toMeters(rawW, unit);
      var singleArea = Math.round((lm * wm + 1e-9) * 10000) / 10000;
      var totalArea = Math.round((singleArea * qty + 1e-9) * 10000) / 10000;

      var matCost = round2(singleArea * (preset.unitPrice || 0) * qty);
      var wasteCost = round2(matCost * ((preset.wasteRate || 0) / 100));
      var accCost = round2((preset.accessoryPrice || 0) * qty);
      var procCost = round2(preset.processingFee || 0);
      var instCost = round2(preset.installFee || 0);
      var shipCost = round2(preset.shippingFee || 0);
      var rawTotal = round2(matCost + wasteCost + accCost + procCost + instCost + shipCost);
      var minCharge = preset.minCharge || 0;
      var minApplied = rawTotal > 0 && rawTotal < minCharge;
      var finalTotal = minApplied ? round2(minCharge) : rawTotal;
      var sym = cfg.currencySymbol || '¥';

      if (outArea) outArea.textContent = singleArea.toFixed(3) + ' ㎡ × ' + qty + ' 件 = ' + totalArea.toFixed(3) + ' ㎡';
      if (outFormula) outFormula.textContent = '换算：' + rawL + unit + ' (' + lm.toFixed(3) + 'm) × ' + rawW + unit + ' (' + wm.toFixed(3) + 'm) = ' + singleArea.toFixed(3) + ' ㎡';

      if (cfg.showPrice) {
        if (outBreakdown) {
          outBreakdown.innerHTML =
            '<div class="s-quote-row"><span>材料费用（' + totalArea.toFixed(3) + ' ㎡ × ' + sym + preset.unitPrice + '/㎡）</span><strong>' + sym + matCost.toFixed(2) + '</strong></div>' +
            '<div class="s-quote-row"><span>损耗费用（' + (preset.wasteRate || 0) + '%）</span><strong>' + sym + wasteCost.toFixed(2) + '</strong></div>' +
            '<div class="s-quote-row"><span>配件费用（' + sym + (preset.accessoryPrice || 0) + ' × ' + qty + '）</span><strong>' + sym + accCost.toFixed(2) + '</strong></div>' +
            '<div class="s-quote-row"><span>加工费</span><strong>' + sym + procCost.toFixed(2) + '</strong></div>' +
            '<div class="s-quote-row"><span>安装费</span><strong>' + sym + instCost.toFixed(2) + '</strong></div>' +
            '<div class="s-quote-row"><span>运费</span><strong>' + sym + shipCost.toFixed(2) + '</strong></div>' +
            (minApplied ? '<div class="s-quote-row"><span>已按最低收费标准计价</span><strong>' + sym + minCharge.toFixed(2) + '</strong></div>' : '');
        }
        if (outTotal) outTotal.textContent = sym + finalTotal.toFixed(2);
        latestSummary =
          '【在线参考报价测算】\\n' +
          '产品项目：' + preset.name + '\\n' +
          '尺寸：' + rawL + unit + ' × ' + rawW + unit + '（换算 ' + lm.toFixed(3) + 'm × ' + wm.toFixed(3) + 'm）\\n' +
          '数量：' + qty + ' 件｜总面积：' + totalArea.toFixed(3) + ' ㎡\\n' +
          '材料费：' + sym + matCost.toFixed(2) + '｜损耗(' + (preset.wasteRate || 0) + '%)：' + sym + wasteCost.toFixed(2) + '\\n' +
          '配件：' + sym + accCost.toFixed(2) + '｜加工：' + sym + procCost.toFixed(2) + '｜安装：' + sym + instCost.toFixed(2) + '｜运费：' + sym + shipCost.toFixed(2) + '\\n' +
          '参考总价：' + sym + finalTotal.toFixed(2) + (minApplied ? '（含最低收费）' : '') + '\\n' +
          '说明：' + (cfg.disclaimer || '以上为参考测算价格，最终报价以商家确认为准。');
      } else {
        latestSummary =
          '【定制尺寸需求单】\\n' +
          '产品项目：' + preset.name + '\\n' +
          '尺寸：' + rawL + unit + ' × ' + rawW + unit + '（' + lm.toFixed(3) + 'm × ' + wm.toFixed(3) + 'm）\\n' +
          '数量：' + qty + ' 件｜总面积：' + totalArea.toFixed(3) + ' ㎡\\n' +
          '请商家根据以上规格提供正式报价。';
      }
    }

    [selPreset, inLen, inWid, selUnit, inQty].forEach(function(el) {
      if (el) { el.addEventListener('input', recalc); el.addEventListener('change', recalc); }
    });
    if (btnReset) {
      btnReset.addEventListener('click', function() {
        if (selPreset) selPreset.value = '0';
        if (selUnit) selUnit.value = cfg.defaultUnit || 'mm';
        if (inLen) inLen.value = String(cfg.defaultLength || 2000);
        if (inWid) inWid.value = String(cfg.defaultWidth || 1200);
        if (inQty) inQty.value = String(cfg.defaultQuantity || 1);
        recalc();
        showToast('报价测算已重置');
      });
    }
    if (btnCopy) btnCopy.addEventListener('click', function() { copyText(latestSummary, '报价测算结果'); });
    if (btnToInq) btnToInq.addEventListener('click', function() { prefillInquiryWithText(latestSummary); showToast('已填入下方询价需求框'); });
    recalc();
  });

  // Inquiry Form (Modes A: summary / B: mailto / C: webhook — never fakes submission!)
  qsa('[data-inquiry-form]').forEach(function(form) {
    var modId = form.getAttribute('data-inquiry-form');
    var cfg = SITE_DATA.inquiries[modId];
    var outBox = qs('[data-inquiry-result]', form.parentElement);
    if (!cfg) return;

    form.addEventListener('submit', function(e) {
      e.preventDefault();
      var values = {};
      var lines = [];
      var missing = [];

      (cfg.fields || []).forEach(function(f) {
        var val = '';
        if (f.type === 'radio') {
          var checked = qs('input[name="f_' + f.id + '"]:checked', form);
          val = checked ? checked.value : '';
        } else if (f.type === 'checkbox') {
          val = qsa('input[name="f_' + f.id + '"]:checked', form).map(function(c) { return c.value; }).join('、');
        } else {
          var input = qs('[name="f_' + f.id + '"]', form);
          val = input ? (input.value || '').trim() : '';
        }
        if (f.required && !val) missing.push(f.label);
        values[f.key || f.id] = val;
        if (val) lines.push(f.label + '：' + val);
      });

      if (missing.length > 0) {
        showToast('请先填写必填项：' + missing.join('、'));
        return;
      }

      var summaryText = (cfg.summaryIntro ? cfg.summaryIntro + '\\n\\n' : '') + lines.join('\\n');

      function renderResult(title, desc, text, extraHtml) {
        if (!outBox) return;
        outBox.style.display = 'block';
        outBox.innerHTML = '';
        var h = document.createElement('strong'); h.textContent = title;
        var p = document.createElement('p'); p.style.margin = '6px 0'; p.style.fontSize = '13px'; p.textContent = desc;
        outBox.appendChild(h); outBox.appendChild(p);
        if (text) {
          var pre = document.createElement('pre'); pre.className = 's-result-pre'; pre.textContent = text;
          var btn = document.createElement('button'); btn.type = 'button'; btn.className = 's-btn s-btn-primary s-btn-sm'; btn.textContent = '一键复制需求摘要';
          btn.addEventListener('click', function() { copyText(text, '需求摘要'); });
          outBox.appendChild(pre); outBox.appendChild(btn);
        }
        if (extraHtml) {
          var extra = document.createElement('div');
          extra.style.marginTop = '10px';
          extra.style.fontSize = '12px';
          extra.textContent = extraHtml;
          outBox.appendChild(extra);
        }
      }

      if (cfg.submitMode === 'summary') {
        copyText(summaryText, '需求摘要');
        renderResult('需求摘要已生成', '已尝试自动复制到剪贴板，请直接粘贴发送给商家微信或客服：', summaryText);
      } else if (cfg.submitMode === 'mailto') {
        if (!cfg.recipientEmail) {
          renderResult('未配置收件邮箱', '网站尚未填写商家接收邮箱，无法自动发起邮件。您仍可复制下方内容发给商家：', summaryText);
          return;
        }
        var mailUrl = 'mailto:' + encodeURIComponent(cfg.recipientEmail) +
          '?subject=' + encodeURIComponent(cfg.emailSubject || '网站客户询价') +
          '&body=' + encodeURIComponent(summaryText);
        window.location.href = mailUrl;
        renderResult('已调用本地邮件客户端', '注意：邮件发送依赖联网与本机已配置邮箱客户端。如未自动弹出，请直接复制下方内容发送至 ' + cfg.recipientEmail + '：', summaryText);
      } else if (cfg.submitMode === 'webhook') {
        var url = (cfg.webhookUrl || '').trim();
        if (!url || !/^https?:\\/\\//i.test(url)) {
          renderResult(
            '未配置第三方表单接口（未提交）',
            '当前为纯静态网页，且尚未配置有效的外部表单接口地址，因此不会假装提交成功。您可先复制下方整理好的需求发给商家：',
            summaryText
          );
          return;
        }
        // Build mapped payload
        var payload = {};
        var mapping = {};
        if (cfg.webhookFieldMapping) {
          try {
            mapping = JSON.parse(cfg.webhookFieldMapping);
          } catch (err) {
            cfg.webhookFieldMapping.split(/\\r?\\n/).forEach(function(line) {
              var parts = line.split('=');
              if (parts.length === 2) mapping[parts[0].trim()] = parts[1].trim();
            });
          }
        }
        Object.keys(values).forEach(function(k) {
          var targetKey = mapping[k] || k;
          payload[targetKey] = values[k];
        });
        renderResult('正在提交至外部表单接口…', '此模式需要联网并受目标服务商 CORS 策略约束。', '');
        fetch(url, {
          method: cfg.webhookMethod || 'POST',
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
          body: JSON.stringify(payload)
        }).then(function(res) {
          if (!res.ok) throw new Error('HTTP ' + res.status);
          renderResult('提交成功', cfg.webhookSuccessMessage || '您的留言已通过第三方表单接口提交成功。', summaryText);
        }).catch(function(err) {
          renderResult(
            '在线提交失败（网络或跨域受限）',
            '错误信息：' + (err && err.message ? err.message : '请求失败') + '。可能是断网、第三方接口跨域限制或服务额度限制。您的数据已保留，请复制下方摘要联系商家：',
            summaryText
          );
        });
      }
    });
  });

  // Back to top
  qsa('[data-back-to-top]').forEach(function(btn) {
    btn.addEventListener('click', function() { window.scrollTo({ top: 0, behavior: 'smooth' }); });
  });
})();
`;

  const previewBridge = isPreview
    ? `
(function() {
  'use strict';
  function selectMod(id) {
    var nodes = document.querySelectorAll('[data-vsb-mod]');
    for (var i = 0; i < nodes.length; i++) {
      nodes[i].classList.toggle('vsb-selected', nodes[i].getAttribute('data-vsb-mod') === id);
    }
  }
  document.addEventListener('click', function(e) {
    var pill = e.target && e.target.closest ? e.target.closest('.vsb-edit-pill') : null;
    if (pill) {
      e.preventDefault();
      e.stopPropagation();
      var mid = pill.getAttribute('data-vsb-pill');
      selectMod(mid);
      window.parent.postMessage({ type: 'vsb-select-module', moduleId: mid }, '*');
      return;
    }
    var interactive = e.target && e.target.closest ? e.target.closest('a,button,input,select,textarea,[data-product-id],[data-case-card],[data-gallery-item],[data-qr-src]') : null;
    if (!interactive) {
      var mod = e.target && e.target.closest ? e.target.closest('[data-vsb-mod]') : null;
      if (mod) {
        var id = mod.getAttribute('data-vsb-mod');
        selectMod(id);
        window.parent.postMessage({ type: 'vsb-select-module', moduleId: id }, '*');
      }
    }
  }, true);

  window.addEventListener('message', function(e) {
    if (!e.data || typeof e.data !== 'object') return;
    if (e.data.type === 'vsb-highlight-module' && e.data.moduleId) {
      selectMod(e.data.moduleId);
      var el = document.querySelector('[data-vsb-mod="' + e.data.moduleId + '"]');
      if (el && e.data.scroll) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
  });
})();
`
    : '';

  return coreScript + previewBridge;
}
