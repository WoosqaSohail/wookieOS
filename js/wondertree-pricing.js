// WonderTree pricing case study: the two working calculators, the visitor pass, links back to the window.
(function () {
  var $ = function (id) { return document.getElementById(id); };
  function money(code, v) {
    return new Intl.NumberFormat('en', { style: 'currency', currency: code, currencyDisplay: 'narrowSymbol',
      maximumFractionDigits: v % 1 ? 2 : 0 }).format(v);
  }
  function clamp(v, lo, hi) { return Math.min(hi, Math.max(lo, v)); }

  // ----- before: my first version's two sliders (USD only, WonderTree $9.99) -----
  var bs = $('cb-sessions'), bp = $('cb-price');
  if (bs && bp) {
    var before = function () {
      $('cb-sessions-out').textContent = bs.value;
      $('cb-price-out').textContent = money('USD', Number(bp.value));
      $('cb-therapy').textContent = money('USD', Number(bs.value) * Number(bp.value));
    };
    bs.addEventListener('input', before);
    bp.addEventListener('input', before);
    before();
  }

  // ----- after: the live scoreboard (same rules as the live page; yearly price $8.33) -----
  var root = document.querySelector('[data-calc-after]');
  if (root) {
    var sessions = $('ca-sessions'), price = $('ca-price'), priceIn = $('ca-price-in'), code = 'USD';
    // Per currency: slider min, max, step, default, units per 1 USD. Same table as the live page.
    var CUR = { USD: [20, 500, 5, 150, 1], GBP: [20, 400, 5, 90, 0.79], AED: [75, 2000, 25, 450, 3.67], PKR: [3000, 50000, 500, 6000, 280] };
    var symbol = function (c) {
      var parts = new Intl.NumberFormat('en', { style: 'currency', currency: c, currencyDisplay: 'narrowSymbol' }).formatToParts(0);
      for (var i = 0; i < parts.length; i++) if (parts[i].type === 'currency') return parts[i].value;
      return c;
    };
    var update = function () {
      var p = Number(price.value), wt = 8.33 * CUR[code][4];
      priceIn.value = p;
      priceIn.style.width = (String(p).length * 0.42 + 0.15) + 'em';
      $('ca-sym').textContent = symbol(code);
      $('ca-therapy').textContent = money(code, Number(sessions.value) * p);
      $('ca-wt').textContent = code === 'USD' ? money(code, wt) : '≈ ' + money(code, wt < 20 ? Math.round(wt * 100) / 100 : Math.round(wt));
    };
    var setSessions = function (v) { sessions.value = clamp(Math.round(Number(v) || 1), 1, 30); update(); };
    var setCurrency = function (next) {
      code = next;
      var c = CUR[code];
      price.min = c[0]; price.max = c[1]; price.step = c[2]; price.value = c[3];
      update();
    };
    sessions.addEventListener('change', function () { setSessions(sessions.value); });
    root.querySelectorAll('[data-step]').forEach(function (b) {
      b.addEventListener('click', function () { setSessions(Number(sessions.value) + Number(b.getAttribute('data-step'))); });
    });
    price.addEventListener('input', update);
    priceIn.addEventListener('change', function () {
      var c = CUR[code];
      price.value = clamp(Number(priceIn.value) || c[3], c[0], c[1]);
      update();
    });
    $('ca-cur').addEventListener('change', function (e) { setCurrency(e.target.value); });
    setCurrency('USD');
  }

  // ----- visitor pass: prints the form's name / organisation / seats as they are typed -----
  document.querySelectorAll('[data-pass-in]').forEach(function (input) {
    var out = document.querySelector('[data-pass="' + input.getAttribute('data-pass-in') + '"]');
    var sync = function () { out.textContent = input.value.trim() || out.getAttribute('data-empty') || input.value; };
    input.addEventListener('input', sync);
    input.addEventListener('change', sync);
  });

  // ----- inside the portfolio window: open the other tabs there instead of loading a page -----
  if (window.parent !== window) {
    document.querySelectorAll('[data-goto]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        window.parent.postMessage({ wtr2: a.getAttribute('data-goto') }, '*');
      });
    });
  }
})();
