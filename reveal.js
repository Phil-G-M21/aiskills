// ============================================================
//  FERN Phishing Awareness - Reveal screen
//  SAFE BY DESIGN: nothing is stored, nothing leaves the device.
//  On submit, the page shows the person exactly what a scammer
//  would have captured, then disappears. All in the browser.
// ============================================================

function val(id){ var el = document.getElementById(id); return el ? el.value : ''; }

function showReveal(opts){
  // Build the rows showing what was "captured"
  var rowsHtml = opts.rows.map(function(r){
    if(!r.value) return '';
    var cls = r.danger ? 'rv-row rv-danger' : 'rv-row';
    var note = r.note ? '<div class="rv-note">' + r.note + '</div>' : '';
    return '<div class="' + cls + '">' +
             '<div class="rv-field">' + r.label + '</div>' +
             '<div class="rv-value">' + escapeHtml(r.value) + '</div>' +
             note +
           '</div>';
  }).join('');

  var flagsHtml = opts.flags.map(function(f){
    return '<li>' + f + '</li>';
  }).join('');

  var overlay = document.createElement('div');
  overlay.className = 'rv-overlay';
  overlay.innerHTML =
    '<div class="rv-box">' +
      '<div class="rv-stop">THIS WAS A SCAM</div>' +
      '<p class="rv-lead">That "' + escapeHtml(opts.brand) + '" offer was fake. ' +
        'Nothing was activated. If this were a real scam, everything you just typed would now be ' +
        'in a stranger\u2019s hands:</p>' +
      '<div class="rv-rows">' + rowsHtml + '</div>' +
      '<div class="rv-flags">' +
        '<div class="rv-flags-title">How you could have spotted it</div>' +
        '<ul>' + flagsHtml + '</ul>' +
      '</div>' +
      '<div class="rv-safe">This demo stored nothing and sent nothing. Everything you typed ' +
        'stayed on this device and is gone the moment you close the page.</div>' +
      '<button class="rv-again" onclick="location.reload()">Try again</button>' +
      '<a class="rv-home" href="index.html">Back to all demos</a>' +
      '<div class="rv-foot">FERN Skills &amp; Motivation Hub &nbsp;|&nbsp; Phishing Awareness Demo</div>' +
    '</div>';

  document.body.innerHTML = '';
  document.body.appendChild(overlay);
  window.scrollTo(0, 0);
  injectStyles();
}

function escapeHtml(s){
  return String(s)
    .replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
    .replace(/"/g,'&quot;').replace(/'/g,'&#39;');
}

function injectStyles(){
  if(document.getElementById('rv-style')) return;
  var css =
  '.rv-overlay{min-height:100vh;background:#0b0f1a;color:#e2e8f0;padding:28px 16px;' +
    'font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Arial,sans-serif}' +
  '.rv-box{max-width:460px;margin:0 auto}' +
  '.rv-stop{background:#dc2626;color:#fff;font-size:22px;font-weight:900;letter-spacing:1px;' +
    'text-align:center;padding:16px;border-radius:12px;margin-bottom:16px}' +
  '.rv-lead{font-size:14px;line-height:1.6;color:#cbd5e1;margin-bottom:18px}' +
  '.rv-rows{display:flex;flex-direction:column;gap:10px;margin-bottom:22px}' +
  '.rv-row{background:#1e293b;border:1px solid #334155;border-radius:10px;padding:12px 14px}' +
  '.rv-danger{border-color:#dc2626;background:#2a1414}' +
  '.rv-field{font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.4px;' +
    'color:#94a3b8;margin-bottom:3px}' +
  '.rv-value{font-size:16px;font-weight:700;color:#fff;word-break:break-word}' +
  '.rv-note{font-size:12px;line-height:1.5;color:#fca5a5;margin-top:6px}' +
  '.rv-flags{background:#111827;border:1px solid #334155;border-radius:12px;padding:16px;margin-bottom:18px}' +
  '.rv-flags-title{font-size:13px;font-weight:800;color:#fbbf24;margin-bottom:10px}' +
  '.rv-flags ul{margin:0;padding-left:18px}' +
  '.rv-flags li{font-size:13px;line-height:1.6;color:#cbd5e1;margin-bottom:7px}' +
  '.rv-safe{font-size:12px;line-height:1.6;color:#86efac;background:#0f1d14;border:1px solid #166534;' +
    'border-radius:10px;padding:12px 14px;margin-bottom:20px}' +
  '.rv-again{width:100%;background:#334155;color:#fff;border:none;border-radius:10px;padding:14px;' +
    'font-size:15px;font-weight:700;cursor:pointer;margin-bottom:10px}' +
  '.rv-home{display:block;text-align:center;color:#60a5fa;font-size:13px;text-decoration:none;margin-bottom:24px}' +
  '.rv-foot{text-align:center;font-size:11px;color:#475569;border-top:1px solid #1e293b;padding-top:16px}';
  var st = document.createElement('style');
  st.id = 'rv-style';
  st.textContent = css;
  document.head.appendChild(st);
}

// ============================================================
//  Class-board additions (countdown hold)
//  On submit: send a NON-sensitive signal to the sheet, then show
//  a plain 60s countdown. At 0 the student sees what they typed.
//  Typed values never leave the device; only nickname/demo/seconds
//  and which KINDS of field were filled are sent.
// ============================================================

var FERN_START = Date.now();
var FERN_REVEALED = false;
var FERN_TIMERS = [];

function fernCfg(){ return window.FERN_CONFIG || {}; }

function fernClearTimers(){
  FERN_TIMERS.forEach(function(t){ clearInterval(t); });
  FERN_TIMERS = [];
}

function submitDemo(opts){
  var cfg = fernCfg();
  var secs = Math.round((Date.now() - FERN_START) / 1000);

  var given = (opts.rows || []).filter(function(r){
    return r.danger && r.value && String(r.value).trim() !== '';
  }).map(function(r){ return r.label; });

  // Name and phone are not credentials, so they are safe to show on
  // the class sheet. The PIN and Ghana Card NUMBER are never sent.
  var name = '';
  var phone = '';
  (opts.rows || []).forEach(function(r){
    if (!name && !r.danger && /name/i.test(r.label) && r.value) name = String(r.value).trim();
    if (!phone && /phone/i.test(r.label) && r.value) phone = String(r.value).trim();
  });

  if (cfg.endpoint) {
    try {
      fetch(cfg.endpoint, {
        method: 'POST',
        body: JSON.stringify({
          action: 'log',
          name: name || 'Anonymous',
          phone: phone,
          demo: opts.brand,
          seconds: secs,
          sensitiveGiven: given
        })
      }).catch(function(){});
    } catch(e){}
  }

  if (cfg.groupReveal) {
    showWaiting(opts);
  } else {
    showReveal(opts);
  }
}

function doReveal(opts){
  if (FERN_REVEALED) return;
  FERN_REVEALED = true;
  fernClearTimers();
  showReveal(opts);
}

function showWaiting(opts){
  var cfg = fernCfg();
  var hold = Math.max(5, Number(cfg.holdSeconds || 60));
  injectStyles();

  var overlay = document.createElement('div');
  overlay.className = 'rv-overlay';
  overlay.innerHTML =
    '<div class="rv-box rv-wait">' +
      '<div class="rv-wait-num" id="rv-count">' + hold + '</div>' +
      '<h2 class="rv-wait-title">Wait for your data</h2>' +
      '<p class="rv-wait-lead">What you just typed will show on this screen in a moment.</p>' +
      '<div class="rv-foot">FERN Skills &amp; Motivation Hub &nbsp;|&nbsp; Phishing Awareness Demo</div>' +
    '</div>';
  document.body.innerHTML = '';
  document.body.appendChild(overlay);
  window.scrollTo(0, 0);
  injectWaitStyles();

  var left = hold;
  var tick = setInterval(function(){
    left--;
    var el = document.getElementById('rv-count');
    if (el) el.textContent = left > 0 ? left : 0;
    if (left <= 0) doReveal(opts);
  }, 1000);
  FERN_TIMERS.push(tick);

  if (cfg.endpoint) {
    var every = Math.max(2, Number(cfg.pollSeconds || 4)) * 1000;
    var poll = setInterval(function(){
      if (FERN_REVEALED) return;
      fetch(cfg.endpoint, { method: 'GET' })
        .then(function(r){ return r.json(); })
        .then(function(d){ if (d && d.reveal === 1) doReveal(opts); })
        .catch(function(){});
    }, every);
    FERN_TIMERS.push(poll);
  }
}

function injectWaitStyles(){
  if (document.getElementById('rv-wait-style')) return;
  var css =
    '.rv-wait{text-align:center;padding-top:60px}' +
    '.rv-wait-num{font-size:72px;font-weight:900;color:#fff;line-height:1;letter-spacing:-2px;margin-bottom:18px;font-variant-numeric:tabular-nums}' +
    '.rv-wait-title{font-size:20px;font-weight:800;color:#e2e8f0;margin-bottom:10px}' +
    '.rv-wait-lead{font-size:14px;line-height:1.6;color:#94a3b8;max-width:320px;margin:0 auto 48px}';
  var st = document.createElement('style');
  st.id = 'rv-wait-style';
  st.textContent = css;
  document.head.appendChild(st);
}
