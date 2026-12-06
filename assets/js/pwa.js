/* ==========================================================================
   Mazanoke Offline Service Worker Registration & Update Toast
   ========================================================================== */
(function () {
  'use strict';

  // Unlock transitions smoothly after initial theme paint
  setTimeout(function () {
    document.documentElement.classList.remove('animate-0');
  }, 150);

  var updateToast = document.getElementById('updateToast');
  var updateToastRefreshButton = document.getElementById('updateToastRefreshButton');
  var updateToastSkipButton = document.getElementById('updateToastSkipButton');

  if (updateToastSkipButton && updateToast) {
    updateToastSkipButton.addEventListener('click', function () {
      updateToast.classList.add('hidden');
    });
  }

  if ('serviceWorker' in navigator) {
    var userRequestedUpdate = false;

    function promptUpdate(registration) {
      if (updateToast) updateToast.classList.remove('hidden');
      if (updateToastRefreshButton) {
        updateToastRefreshButton.addEventListener('click', function () {
          userRequestedUpdate = true;
          if (registration.waiting) {
            registration.waiting.postMessage('SKIP_WAITING');
          } else {
            window.location.reload();
          }
        }, { once: true });
      }
    }

    window.addEventListener('load', async function () {
      try {
        var registration = await navigator.serviceWorker.register('./service-worker.js');
        if (registration.waiting) promptUpdate(registration);
        registration.addEventListener('updatefound', function () {
          if (registration.installing) {
            registration.installing.addEventListener('statechange', function () {
              if (registration.waiting) {
                if (navigator.serviceWorker.controller) promptUpdate(registration);
              }
            });
          }
        });
        var hadController = Boolean(navigator.serviceWorker.controller);
        var refreshing = false;
        navigator.serviceWorker.addEventListener('controllerchange', function () {
          if (!hadController || !userRequestedUpdate || refreshing) return;
          refreshing = true;
          window.location.reload();
        });
      } catch (err) {
        console.error('SW registration failed:', err);
      }
    });
  }
})();
