window.app = window.app || {};

app.ui = {
  dialogs: {
    updateToast: document.getElementById("updateToast"),
    updateToastRefreshButton: document.getElementById("updateToastRefreshButton"),
  },
  inputs: {
    quality: document.getElementById("quality"),
    limitDimensions: document.getElementById("limitDimensions"),
    limitWeight: document.getElementById("limitWeight"),
    limitWeightUnit: document.getElementById("limitWeightUnit"),
    compressMethod: document.querySelectorAll('[name="compressMethod"]'),
    dimensionMethod: document.querySelectorAll('[name="dimensionMethod"]'),
    formatSelect: document.querySelectorAll('[name="formatSelect"]'),
    file: document.getElementById("compress"),
    settingsSubpage: document.querySelectorAll('[name="settingsSubpage"]'),
  },
  labels: {
    limitWeightSuffix: document.querySelector('label[for="limitWeight"][data-suffix]'),
  },
  progress: {
    container: document.querySelector(".progress-container"),
    queueCount: document.getElementById("compressProgressQueueCount"),
    track: document.getElementById("compressProgressTrack"),
    bar: document.getElementById("compressProgressBar"),
    text: document.getElementById("compressProgressText"),
  },
  output: {
    emptyState: document.getElementById("imageOutputEmptyState"),
    container: document.getElementById("outputDownloadContainer"),
    content: document.getElementById("outputDownloadContent"),
    actionsContainer: document.getElementById("imageOutputActionsContainer"),
    downloadAllBtn: document.getElementById("downloadAllImagesButton"),
    subpageOutput: document.getElementById("subpageOutput"),
    imageCount: document.getElementById("compressedImageCount"),
  },
  actions: {
    abort: document.getElementById("compressAbort"),
    dropZone: document.getElementById("dropZoneActions"),
    backToTop: document.getElementById("backToTop"),
    downloadAll: document.getElementById("downloadAllImagesButton"),
  },
  groups: {
    formatMethod: document.getElementById("formatMethodGroup"),
    settingsSubpage: document.getElementById("selectSettingsSubpage"),
    dropZone: document.getElementById("compressDropZone"),
    limitWeight: document.getElementById("limitWeightField"),
    quality: document.getElementById("qualityField"),
    compressMethod: document.getElementById("compressMethodGroup"),
  },
};

const COMPRESSION_WORKER_LIB_URL = new URL(
  './assets/vendor/browser-image-compression.js',
  window.location.href
).href;

app.config = {
  form: {
    // Default form settings
    quality: {value: 80},
    limitDimensions: {value: 1200},
    limitWeightUnit: {value: "MB"},
    limitWeight: {value: 2},
    compressMethod: {value: "quality"},
    dimensionMethod: {value: "original"},
    convertMethod: {value: "default"},
  },
  thumbnailOptions: {
    initialQuality: 0.8,
    maxWidthOrHeight: 70,
    useWebWorker: true,
    preserveExif: false,
    fileType: "image/png",
    libURL: COMPRESSION_WORKER_LIB_URL,
    alwaysKeepResolution: true,
  },
  qualityLimit: {
    min: 0,
    max: 100,
  },
  weightLimit: {
    min: 0.01,
    max: 100,
  },
  dimensionLimit: {
    min: 1,
    max: 30000,
  },
};

app.config.avifPreProcessOptions = {
  initialQuality: 0.8,
  maxWidthOrHeight: app.config.form.limitDimensions.value,
  useWebWorker: true,
  preserveExif: false,
  fileType: "image/jpeg",
  libURL: COMPRESSION_WORKER_LIB_URL,
  alwaysKeepResolution: true,
};

app.state = {
  controller: null,
  compressQueue: [],
  compressQueueTotal: 0,
  compressProcessedCount: 0,
  compressMethod: null,
  isCompressing: false,
  isDownloadingAll: false,
  inputFileSize: null,
  outputImageCount: 0,
  outputImageCountLock: Promise.resolve(),
  fileProgressMap: {},
  limitWeightUnit: "MB",
  outputItems: new Map(),
  outputSeq: 0,
};

function loadVendorScript(src) {
  return new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[data-lazy-src="${src}"]`);
    if (existing && existing.dataset.loaded === 'true') {
      resolve();
      return;
    }
    const script = document.createElement('script');
    script.src = src;
    script.async = true;
    script.dataset.lazySrc = src;
    script.onload = () => {
      script.dataset.loaded = 'true';
      resolve();
    };
    script.onerror = () => {
      script.remove();
      reject(new Error(`Failed to load ${src}`));
    };
    document.head.appendChild(script);
  });
}

let heicToPromise = null;
let libheifPromise = null;

app.lib = {
  imageCompression: imageCompression,     // Browser Image Compression
  get heicTo() { return window.HeicTo; },
  loadHeicTo() {
    if (window.HeicTo) return Promise.resolve(window.HeicTo);
    if (!heicToPromise) {
      heicToPromise = loadVendorScript('./assets/vendor/heic-to.js')
        .then(() => window.HeicTo)
        .catch((err) => {
          heicToPromise = null;
          throw err;
        });
    }
    return heicToPromise;
  },
  loadLibheif() {
    if (!libheifPromise) {
      libheifPromise = (typeof window.libheif === 'function'
        ? Promise.resolve()
        : loadVendorScript('./assets/vendor/libheif.js')
      )
        .then(() => window.libheif())
        .catch((err) => {
          libheifPromise = null;
          throw err;
        });
    }
    return libheifPromise;
  },
  icoJs: window.ICO,                      // icojs
  pngToIco: window.PngIcoConverter,       // PNG2ICOjs
  utif: UTIF,                             // UTIF
  jsZip: window.JSZip                     // JSZip
};

const ui = app.ui;
const config = app.config;
const state = app.state;
const lib = app.lib;