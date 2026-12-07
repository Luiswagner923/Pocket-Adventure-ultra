/* Pocket Adventure v25: the game code now lives in ./js (see index.html).
   Only an old copy of the page (e.g. index-1.html or a cached tab) still loads this file.
   Send that page to the current game instead of leaving it frozen on the intro video. */
(function () {
  if (document.querySelector('script[src*="js/core/core.js"]')) return; // current page: nothing to do
  var tried = /[?&]v=25\b/.test(location.search);
  if (!tried) {
    location.replace('index.html?v=25' + location.hash);
    return;
  }
  var show = function () {
    var d = document.createElement('div');
    d.style.cssText = 'position:fixed;inset:0;z-index:999999;display:flex;align-items:center;justify-content:center;background:rgba(2,6,23,.92);color:#fff;font:600 16px/1.5 system-ui;text-align:center;padding:24px';
    d.innerHTML = 'This is an old copy of the game page.<br>Press <b>Ctrl+F5</b> to load the updated game, or open <b>index.html</b> from the game folder.';
    document.body.appendChild(d);
  };
  if (document.body) show(); else document.addEventListener('DOMContentLoaded', show);
})();
