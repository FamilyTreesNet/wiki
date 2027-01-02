// Round dark/light and expand screen toggles in the page's upper-right corner, for the FamilyTreesNet pages.
// Include in <head>, after localsite.js when the page loads it:
//   <script src="/wiki/js/common.js"></script>
// With localsite, the dark/light toggle uses localsite's toggleDarkMode() and sitelook cookie.
// Without it, this file adds a plain dark style and keeps the same sitelook cookie.
// Either way, pages are dark until the visitor picks light.

(function () {
  var css = `
.pageToggles {position: absolute; top: 20px; right: 20px; display: flex; gap: 10px; z-index: 1000;}
.roundToggle {width: 42px; height: 42px; padding: 0; border-radius: 50%; border: 1px solid #aaa; background: #fff; color: #333; cursor: pointer; display: flex; align-items: center; justify-content: center;}
.roundToggle:hover {border-color: currentColor;}
.roundToggle svg {width: 22px; height: 22px; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round;}
.roundToggle svg.iconMoon {width: 24px; height: 24px; fill: currentColor; stroke: none;}
.dark .roundToggle {background: #444; color: #eee; border-color: #777;}
.dark .themeToggle .iconSun, body:not(.dark) .themeToggle .iconMoon {display: none;}
.fullscreenToggle .iconCollapse, :fullscreen .fullscreenToggle .iconExpand {display: none;}
:fullscreen .fullscreenToggle .iconCollapse {display: block;}
:fullscreen body {overflow: auto;}
:where(body.dark a:link) {color: #9cd3ff;}
:where(body.dark a:visited) {color: #c6b3ff;}
:where(body.dark [bgcolor]) {background-color: transparent;}
.plainDark body.dark {background: #222 !important; color: #ddd !important;}
.plainDark body.dark *:not(.roundToggle):not(.roundToggle *) {color: inherit !important; background-color: transparent !important;}
.plainDark body.dark a, .plainDark body.dark a * {color: #9cd3ff !important;}
.plainDark body.dark a:visited, .plainDark body.dark a:visited * {color: #c6b3ff !important;}
`;

  var html = `
<button type="button" class="roundToggle themeToggle" title="Dark and light mode" aria-label="Switch between dark and light mode">
  <svg class="iconMoon" viewBox="0 -960 960 960" aria-hidden="true"><path d="M480-120q-150 0-255-105T120-480q0-150 105-255t255-105q14 0 27.5 1t26.5 3q-41 29-65.5 75.5T444-660q0 90 63 153t153 63q55 0 101-24.5t75-65.5q2 13 3 26.5t1 27.5q0 150-105 255T480-120Zm0-80q88 0 158-48.5T740-375q-20 5-40 8t-40 3q-123 0-209.5-86.5T364-660q0-20 3-40t8-40q-78 32-126.5 102T200-480q0 116 82 198t198 82Z"/></svg>
  <svg class="iconSun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>
</button>
<button type="button" class="roundToggle fullscreenToggle" title="Expand screen" aria-label="Expand to full screen">
  <svg class="iconExpand" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 3H3v5M16 3h5v5M21 16v5h-5M3 16v5h5"/></svg>
  <svg class="iconCollapse" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 8h5V3M21 8h-5V3M16 21v-5h5M8 21v-5H3"/></svg>
</button>`;

  function hasLocalsite() {
    return typeof window.toggleDarkMode === 'function';
  }

  function savedLook() {
    var m = document.cookie.match(/(?:^|;\s*)sitelook=([^;]*)/);
    return m ? decodeURIComponent(m[1]) : '';
  }

  function toggleTheme() {
    if (hasLocalsite()) {
      window.toggleDarkMode();
      return;
    }
    var dark = document.body.classList.toggle('dark');
    document.cookie = 'sitelook=' + (dark ? 'dark' : 'light') + '; path=/; max-age=31536000';
  }

  function toggleFullscreen() {
    if (document.fullscreenElement) document.exitFullscreen();
    else document.documentElement.requestFullscreen().catch(function () {});
  }

  function addToggles() {
    if (document.querySelector('.pageToggles')) return;

    var style = document.createElement('style');
    style.textContent = css;
    document.head.appendChild(style);

    if (!hasLocalsite()) {
      document.documentElement.classList.add('plainDark');
      var look = savedLook();
      var light = look === 'light' || look === 'computer' && !matchMedia('(prefers-color-scheme: dark)').matches;
      if (!light) document.body.classList.add('dark');
    }

    var box = document.createElement('div');
    box.className = 'pageToggles noprint';
    box.innerHTML = html;
    document.body.appendChild(box);

    box.querySelector('.themeToggle').addEventListener('click', toggleTheme);

    var full = box.querySelector('.fullscreenToggle');
    if (!document.documentElement.requestFullscreen) {
      full.style.display = 'none';
    } else {
      full.addEventListener('click', toggleFullscreen);
      document.addEventListener('fullscreenchange', function () {
        var on = !!document.fullscreenElement;
        full.title = on ? 'Exit full screen' : 'Expand screen';
        full.setAttribute('aria-label', on ? 'Exit full screen' : 'Expand to full screen');
      });
    }
  }

  // In dark mode, text whose color stays dark (from base.css rules such as .lead, or a page's own colors)
  // is lightened when it sits on a dark background, or darkened on a light box, and set back in light mode.
  function rgb(str) {
    var m = str.match(/[\d.]+/g);
    return m ? m.map(Number) : [0, 0, 0, 0];
  }
  function luminance(c) {
    var v = c.slice(0, 3).map(function (x) { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); });
    return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2];
  }
  function backgroundOf(el) {
    for (var e = el; e; e = e.parentElement) {
      var c = rgb(getComputedStyle(e).backgroundColor);
      if (c.length < 4 || c[3] > 0.5) return c;
    }
    return [255, 255, 255];
  }
  function fixDarkText() {
    document.querySelectorAll('[data-darkfix]').forEach(function (e) {
      e.style.removeProperty('color');
      e.removeAttribute('data-darkfix');
    });
    if (!document.body.classList.contains('dark')) return;
    document.body.querySelectorAll('*').forEach(function (e) {
      if (e.closest('.pageToggles, svg, script, style')) return;
      var hasText = false;
      for (var n = e.firstChild; n; n = n.nextSibling) {
        if (n.nodeType === 3 && n.textContent.trim()) { hasText = true; break; }
      }
      if (!hasText) return;
      var fg = luminance(rgb(getComputedStyle(e).color));
      var bg = luminance(backgroundOf(e));
      if ((Math.max(fg, bg) + 0.05) / (Math.min(fg, bg) + 0.05) >= 4.5) return;
      var link = !!e.closest('a');
      var color = bg > 0.2 ? (link ? '#0645ad' : '#222') : (link ? '#9cd3ff' : '#ddd');
      e.style.setProperty('color', color, 'important');
      e.setAttribute('data-darkfix', '');
    });
  }
  var fixTimer;
  function queueDarkFix() {
    clearTimeout(fixTimer);
    fixTimer = setTimeout(fixDarkText, 150);
  }
  function watchDarkText() {
    new MutationObserver(function (records) {
      for (var i = 0; i < records.length; i++) {
        var r = records[i];
        if (r.type === 'attributes' && r.target === document.body) return queueDarkFix();
        if (r.type === 'childList' && !(r.target.closest && r.target.closest('[data-darkfix]'))) {
          for (var j = 0; j < r.addedNodes.length; j++) {
            if (r.addedNodes[j].nodeType === 1 || r.addedNodes[j].nodeType === 3) return queueDarkFix();
          }
        }
      }
    }).observe(document.body, {attributes: true, attributeFilter: ['class'], childList: true, subtree: true});
    queueDarkFix();
  }

  // Every page but the home page ends with a link to it. The wiki, the heijns pages and the pages that footer links to
  // set param.footer to heyns/footer.html, the line from Heins to Larry, and have that instead.
  // localsite.js loads navigation.js, which adds param.footer, only for pages with a header or map.
  // Elsewhere, add the footer here once the page has loaded, unless one is already there.
  var homeFooter = `
<div style="clear:both; border-top:1px solid #ccc; margin-top:40px">
  <div class="content contentpadding">
    <a href="/">FamilyTrees.net</a>
    <div style="float:right"><a href="https://github.com/familytreesnet/">Edit on GitHub</a></div>
    <br><br>
  </div>
</div>`;

  function addFooter() {
    var src = window.param && window.param.footer;
    if (!src && /^\/($|index\.html$|heijns\/)/.test(location.pathname)) return;
    if (document.querySelector('#main-footer, #local-footer')) return;
    var text = src ? fetch(src).then(function (r) { return r.ok ? r.text() : ''; }) : Promise.resolve(homeFooter);
    text.then(function (html) {
      if (!html || document.querySelector('#main-footer, #local-footer')) return;
      var footer = document.createElement('div');
      footer.id = 'local-footer';
      footer.className = 'flexfooter noprint';
      footer.innerHTML = html;
      document.body.appendChild(footer);
    }).catch(function () {});
  }

  function start() {
    addToggles();
    watchDarkText();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();

  if (document.readyState === 'complete') setTimeout(addFooter, 500);
  else window.addEventListener('load', function () { setTimeout(addFooter, 500); });
})();
