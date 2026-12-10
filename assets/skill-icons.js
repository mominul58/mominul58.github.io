/* Adds an icon in front of each tool name in Skills.
   Software and datasets show their official site icon (fetched through
   Google's public favicon service); methods and concepts, or any icon
   that fails to load, show a small line drawing in the row's colour.
   Works on chips rendered later from the spreadsheet too. */
(function () {
  var P = {
    globe:  '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.8 3 2.8 15 0 18M12 3c-2.8 3-2.8 15 0 18"/>',
    layers: '<path d="M12 3 2.5 8 12 13l9.5-5z"/><path d="m2.5 12.5 9.5 5 9.5-5"/><path d="m2.5 16.5 9.5 5 9.5-5" opacity=".55"/>',
    leaf:   '<path d="M5 19c0-9 6-14 15-14 0 9-5 15-14 15"/><path d="M5 19 13 11"/>',
    sat:    '<rect x="9" y="9" width="6" height="6" rx="1" transform="rotate(45 12 12)"/><path d="m5 5 3 3M16 16l3 3M3.5 9.5l3-3 2 2-3 3zM14.5 20.5l3-3 2 2-3 3z"/><path d="M17 4a3 3 0 0 1 3 3"/>',
    chart:  '<path d="M4 4v16h16"/><path d="m7 15 4-5 3 3 5-7"/>',
    drop:   '<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/>',
    wave:   '<path d="M2 9c2.5-2 4.5-2 7 0s4.5 2 7 0 4.5-2 6 0"/><path d="M2 15c2.5-2 4.5-2 7 0s4.5 2 7 0 4.5-2 6 0"/>',
    river:  '<path d="M4 3c4 3 0 6 4 9s0 6 4 9"/><path d="M12 3c4 3 0 6 4 9s0 6 4 9"/>',
    twin:   '<path d="m12 3 8 4.5v9L12 21l-8-4.5v-9z"/><path d="m4 7.5 8 4.5 8-4.5M12 12v9"/>',
    rain:   '<path d="M7 15a4 4 0 1 1 1-7.9A5 5 0 0 1 18 9a3 3 0 0 1 0 6z"/><path d="m8 18-1 2.5M12 18l-1 2.5M16 18l-1 2.5"/>',
    sun:    '<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2"/>',
    soil:   '<path d="M3 10h18M3 14h18M3 18h18"/><path d="M12 3v7M9 6l3-3 3 3"/>',
    code:   '<path d="m8 8-4 4 4 4M16 8l4 4-4 4M14 5l-4 14"/>',
    spark:  '<path d="M12 3v4M12 17v4M3 12h4M17 12h4"/><circle cx="12" cy="12" r="3"/><path d="m6 6 2 2M16 16l2 2M6 18l2-2M16 8l2-2"/>',
    sigma:  '<path d="M17 5H7l5 7-5 7h10"/>',
    pen:    '<path d="M4 20l4-1 11-11-3-3L5 16z"/><path d="m14 6 3 3"/>',
    image:  '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m3 18 6-5 4 3 3-2 5 4"/>',
    road:   '<path d="M8 3 4 21M16 3l4 18M12 4v3M12 11v3M12 18v2"/>',
    doc:    '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h6"/>',
    r:      '<ellipse cx="12" cy="11" rx="9" ry="6"/><path d="M10 20V8h4a2.5 2.5 0 0 1 0 5h-4m3 0 3 7"/>',
    py:     '<path d="M12 3c-4 0-4 2-4 3v2h4M12 21c4 0 4-2 4-3v-2h-4"/><path d="M8 8H6c-2 0-3 1.5-3 4s1 4 3 4h2v-3c0-1 1-2 2-2h4c1 0 2-1 2-2V6c0-1-1-3-4-3"/><path d="M16 16h2c2 0 3-1.5 3-4s-1-4-3-4h-2v3c0 1-1 2-2 2h-4c-1 0-2 1-2 2v3c0 1 1 3 4 3"/>'
  };
  var MAP = [
    [/arcgis|arcmap/i, 'layers'], [/qgis/i, 'leaf'], [/earth engine/i, 'globe'], [/earth observation/i, 'sat'],
    [/geospatial/i, 'chart'], [/swat|process|water-balance/i, 'drop'], [/digital twin/i, 'twin'],
    [/mike|hec-ras|delft|hydroas|flood/i, 'wave'], [/streamflow/i, 'river'], [/modis/i, 'sun'], [/smap|soil/i, 'soil'],
    [/era5|chirps/i, 'rain'], [/^r$/i, 'r'], [/python/i, 'py'], [/javascript/i, 'code'], [/shap|explainable/i, 'spark'],
    [/time-series/i, 'chart'], [/uncertainty/i, 'sigma'], [/illustrator/i, 'pen'], [/photoshop/i, 'image'],
    [/civil/i, 'road'], [/office/i, 'doc']
  ];
  var SITE = [
    [/arcgis|arcmap/i, 'arcgis.com'], [/qgis/i, 'qgis.org'], [/earth engine/i, 'earthengine.google.com'],
    [/swat/i, 'swat.tamu.edu'], [/mike/i, 'dhigroup.com'], [/delft3d/i, 'deltares.nl'],
    [/modis|smap/i, 'nasa.gov'], [/era5/i, 'ecmwf.int'], [/chirps/i, 'chc.ucsb.edu'],
    [/^r$/i, 'r-project.org'], [/python/i, 'python.org'], [/shap/i, 'shap.readthedocs.io'],
    [/illustrator/i, 'adobe.com'], [/photoshop/i, 'photoshop.adobe.com'], [/civil 3d/i, 'autodesk.com'],
    [/office/i, 'microsoft365.com']
  ];
  function site(name) {
    for (var i = 0; i < SITE.length; i++) if (SITE[i][0].test(name)) return SITE[i][1];
    return null;
  }
  function pick(name) {
    for (var i = 0; i < MAP.length; i++) if (MAP[i][0].test(name)) return MAP[i][1];
    return 'globe';
  }
  function decorate(root) {
    (root || document).querySelectorAll('.skills .chip:not([data-ico])').forEach(function (c) {
      var name = c.textContent.trim();
      c.setAttribute('data-ico', pick(name));
      var svg = '<svg class="chip-ico" viewBox="0 0 24 24" aria-hidden="true">' + P[pick(name)] + '</svg>';
      var dom = site(name);
      if (!dom) { c.insertAdjacentHTML('afterbegin', svg); return; }
      var img = new Image();
      img.className = 'chip-logo'; img.alt = ''; img.width = 16; img.height = 16; img.decoding = 'async';
      img.referrerPolicy = 'no-referrer';
      function fallback() { if (img.parentNode) { img.insertAdjacentHTML('afterend', svg); img.remove(); } }
      img.onerror = fallback;
      // The favicon service answers unknown sites with a 16px grey globe: swap that for the drawing.
      img.onload = function () { if (img.naturalWidth <= 16 && dom !== 'ecmwf.int') fallback(); };
      img.src = 'https://www.google.com/s2/favicons?sz=64&domain=' + dom;
      c.insertBefore(img, c.firstChild);
    });
  }
  function start() {
    decorate();
    var box = document.querySelector('.skills');
    if (box) new MutationObserver(function () { decorate(box); }).observe(box, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
