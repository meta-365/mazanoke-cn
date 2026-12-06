/* ==========================================================================
   Mazanoke Scenario Presets — One-Click Optimization Templates
   ========================================================================== */
(function () {
  'use strict';

  var PRESETS = {
    blog: {
      label: '博客 / 网页配图',
      compressMethod: 'quality',
      quality: 80,
      dimensionMethod: 'limit',
      limitDimensions: 1920,
      convertMethod: 'image/webp'
    },
    tiny: {
      label: '极致小体积',
      compressMethod: 'limitWeight',
      limitWeightUnit: 'KB',
      limitWeight: 200,
      dimensionMethod: 'limit',
      limitDimensions: 1600,
      convertMethod: 'image/webp'
    },
    exif: {
      label: '仅去隐私 EXIF',
      compressMethod: 'quality',
      quality: 95,
      dimensionMethod: 'original',
      convertMethod: 'default'
    },
    avatar: {
      label: '证件 / 头像缩放',
      compressMethod: 'quality',
      quality: 88,
      dimensionMethod: 'limit',
      limitDimensions: 800,
      convertMethod: 'image/jpeg'
    }
  };

  function applyPreset(presetId) {
    var preset = PRESETS[presetId];
    if (!preset) return;

    setCompressMethod(preset.compressMethod);
    if (preset.compressMethod === 'quality' && typeof preset.quality === 'number') {
      setQuality(preset.quality);
    }
    if (preset.compressMethod === 'limitWeight') {
      // Must switch unit BEFORE setting weight value (setWeightUnit rescales value!)
      setWeightUnit(preset.limitWeightUnit || 'KB');
      setWeight(preset.limitWeight, preset.limitWeightUnit || 'KB');
    }

    setDimensionMethod(preset.dimensionMethod);
    if (preset.dimensionMethod === 'limit' && typeof preset.limitDimensions === 'number') {
      setLimitDimensions(preset.limitDimensions);
    }

    setConvertMethod(preset.convertMethod);
    syncActivePresetBadge();
  }

  function matchesPreset(preset) {
    var compressMethod = getCheckedValue(ui.inputs.compressMethod);
    var dimensionMethod = getCheckedValue(ui.inputs.dimensionMethod);
    var convertMethod = getCheckedValue(ui.inputs.formatSelect);

    if (compressMethod !== preset.compressMethod) return false;
    if (dimensionMethod !== preset.dimensionMethod) return false;
    if (convertMethod !== preset.convertMethod) return false;

    if (preset.compressMethod === 'quality') {
      if (Number(ui.inputs.quality.value) !== preset.quality) return false;
    } else if (preset.compressMethod === 'limitWeight') {
      if ((ui.inputs.limitWeightUnit.value || '').toUpperCase() !== preset.limitWeightUnit) return false;
      if (Number(ui.inputs.limitWeight.value) !== preset.limitWeight) return false;
    }

    if (preset.dimensionMethod === 'limit') {
      if (Number(ui.inputs.limitDimensions.value) !== preset.limitDimensions) return false;
    }

    return true;
  }

  function syncActivePresetBadge() {
    var group = document.getElementById('presetMethodGroup');
    if (!group) return;
    group.querySelectorAll('[data-preset]').forEach(function (btn) {
      var id = btn.dataset.preset;
      var active = Boolean(PRESETS[id] && matchesPreset(PRESETS[id]));
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
  }

  function initPresets() {
    var group = document.getElementById('presetMethodGroup');
    if (!group) return;
    group.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-preset]');
      if (!btn) return;
      applyPreset(btn.dataset.preset);
    });
    syncActivePresetBadge();
  }

  window.applyPreset = applyPreset;
  window.syncActivePresetBadge = syncActivePresetBadge;
  window.initPresets = initPresets;
})();
