// Holds the game in a frame and scales it to fill this page, so it can sit in
// small embeds such as the Twitch panel (318 x 500) and on phones.
//  - Vertical: stacked layout (hands above and below the board), at least 660 x 1040.
//  - Horizontal: the normal desktop layout, at least 1000 x 920.
// Which one is the player's Screen Layout setting (in the game's Settings),
// saved on this device. "Auto", the default, picks from the frame's shape.
// Switching happens live, without reloading, so a match in progress carries on.
(function () {
  var VERTICAL_WIDTH = 660, VERTICAL_MIN_HEIGHT = 1040;
  var DESKTOP_WIDTH = 1000, DESKTOP_HEIGHT = 920;
  var SETTING_KEY = 'tt-screen-layout';
  var frame = document.getElementById('game');

  function setting() {
    try { return localStorage.getItem(SETTING_KEY) || 'auto'; } catch (e) { return 'auto'; }
  }

  function isVertical() {
    var s = setting();
    if (s === 'vertical') return true;
    if (s === 'horizontal') return false;
    return window.innerHeight > window.innerWidth;
  }

  function applyLayoutClass() {
    try {
      var root = frame.contentDocument && frame.contentDocument.documentElement;
      if (root) root.classList.toggle('widget-vertical', isVertical());
    } catch (e) { /* frame not ready */ }
  }

  function fit() {
    var w = window.innerWidth, h = window.innerHeight, scale;
    if (isVertical()) {
      // Fit both ways so a match never needs scrolling (keeps the title bar on screen).
      scale = Math.min(1, w / VERTICAL_WIDTH, h / VERTICAL_MIN_HEIGHT);
    } else {
      scale = Math.min(1, w / DESKTOP_WIDTH, h / DESKTOP_HEIGHT);
    }
    frame.style.width = Math.round(w / scale) + 'px';
    frame.style.height = Math.round(h / scale) + 'px';
    frame.style.transform = 'scale(' + scale + ')';
    applyLayoutClass();
  }

  // Called by the game's Settings when the player changes Screen Layout.
  window.ttWidgetRefit = fit;

  // Pass this page's link parameters (e.g. room invites) through to the game.
  var extra = location.search.replace(/^\?/, '');
  var src = frame.getAttribute('data-src') + (extra ? '&' + extra : '') +
    (isVertical() ? '' : '&layout=horizontal') + location.hash;
  if (frame.hasAttribute('data-inline')) {
    // Twitch only lets its own pages frame extension files (frame-ancestors),
    // so the panel fetches the game and hands it to the frame as srcdoc.
    fetch(src.split('?')[0]).then(function (r) { return r.text(); }).then(function (html) {
      var base = '<base href="' + new URL(src.split('?')[0], location.href).href + '">';
      frame.srcdoc = html.replace(/<head>/i, '<head>' + base);
    });
  } else {
    frame.src = src;
  }
  frame.addEventListener('load', applyLayoutClass);
  fit();
  window.addEventListener('resize', fit);
})();
