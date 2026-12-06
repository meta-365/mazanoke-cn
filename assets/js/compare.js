/* ==========================================================================
   Mazanoke Before / After Interactive Split Comparison Slider Modal
   ========================================================================== */
(function () {
  'use strict';

  var currentSplit = 50;
  var dragging = false;

  function formatSize(bytes) {
    if (!bytes || bytes < 0) return '0 KB';
    if (bytes < 1024 * 1024) return Math.max(1, Math.round(bytes / 1024)) + ' KB';
    return (bytes / 1024 / 1024).toFixed(2) + ' MB';
  }

  function setSplit(pct) {
    var clamped = Math.max(0, Math.min(100, Number(pct)));
    if (Number.isNaN(clamped)) clamped = 50;
    currentSplit = clamped;

    var stage = document.getElementById('compareStage');
    var range = document.getElementById('compareRange');
    var pctLabel = document.getElementById('compareSplitPct');
    if (stage) stage.style.setProperty('--split', clamped.toFixed(2) + '%');
    if (range) range.value = String(Math.round(clamped));
    if (pctLabel) pctLabel.textContent = Math.round(clamped) + '%';
  }

  function openCompareModal(domId) {
    if (!window.app || !app.state || !app.state.outputItems) return;
    var item = app.state.outputItems.get(domId);
    var dialog = document.getElementById('compareDialog');
    if (!item || !dialog) return;

    if (!item.originalUrl && item.beforeBlob) {
      item.originalUrl = URL.createObjectURL(item.beforeBlob);
    }

    var titleEl = document.getElementById('compareTitle');
    var metaEl = document.getElementById('compareMeta');
    var badgeEl = document.getElementById('compareSavedBadge');
    var beforeImg = document.getElementById('compareBeforeImg');
    var afterImg = document.getElementById('compareAfterImg');
    var dlLink = document.getElementById('compareDownloadBtn');

    if (titleEl) titleEl.textContent = item.outputName || item.originalName || '画质对比';
    if (metaEl) {
      metaEl.textContent =
        formatSize(item.originalSize) +
        ' → ' +
        formatSize(item.compressedSize) +
        ' · ' +
        item.outputWidth + '×' + item.outputHeight +
        ' · ' +
        String(item.outputExt || '').toUpperCase();
    }
    if (badgeEl) {
      badgeEl.textContent = (item.savedTrend || '') + item.savedPercentage + '%';
      badgeEl.className = 'badge ' + (item.savedClass || '');
    }
    if (beforeImg) beforeImg.src = item.originalUrl || item.compressedUrl;
    if (afterImg) afterImg.src = item.compressedUrl;
    if (dlLink) {
      dlLink.href = item.compressedUrl;
      dlLink.download = item.outputName || 'compressed-image';
    }

    setSplit(50);
    if (typeof dialog.showModal === 'function') {
      dialog.showModal();
    } else {
      dialog.setAttribute('open', 'open');
    }
  }

  function updateFromPointer(clientX) {
    var stage = document.getElementById('compareStage');
    if (!stage) return;
    var rect = stage.getBoundingClientRect();
    if (rect.width <= 0) return;
    var pct = ((clientX - rect.left) / rect.width) * 100;
    setSplit(pct);
  }

  function initCompareModal() {
    var dialog = document.getElementById('compareDialog');
    var stage = document.getElementById('compareStage');
    var range = document.getElementById('compareRange');
    var closeBtn = document.getElementById('compareCloseBtn');
    var resetBtn = document.getElementById('compareResetBtn');

    if (!dialog) return;

    if (closeBtn) {
      closeBtn.addEventListener('click', function () {
        dialog.close();
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        setSplit(50);
      });
    }

    dialog.addEventListener('click', function (e) {
      if (e.target === dialog) {
        dialog.close();
      }
    });

    if (range) {
      range.addEventListener('input', function () {
        setSplit(range.value);
      });
    }

    if (stage) {
      stage.addEventListener('pointerdown', function (e) {
        if (e.target.closest('button, a')) return;
        dragging = true;
        if (stage.setPointerCapture) {
          try { stage.setPointerCapture(e.pointerId); } catch (err) {}
        }
        updateFromPointer(e.clientX);
      });
      stage.addEventListener('pointermove', function (e) {
        if (!dragging) return;
        updateFromPointer(e.clientX);
      });
      var endDrag = function () { dragging = false; };
      stage.addEventListener('pointerup', endDrag);
      stage.addEventListener('pointercancel', endDrag);
    }
  }

  window.openCompareModal = openCompareModal;
  window.initCompareModal = initCompareModal;
})();
