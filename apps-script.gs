/* ============================================================
   FERN Phishing Awareness - class board backend
   Google Apps Script (paste into Extensions > Apps Script)

   WHAT THIS DOES
   - Logs ONE row per submission with NO credential values.
     It records a nickname, which demo, how long they took, and
     a yes/no for whether they were willing to type each kind of
     sensitive field. The actual PIN / Ghana Card / phone value
     is NEVER sent here and NEVER stored.
   - Serves a live count + a reveal flag so the trainer can hold
     the reveal and release it to the whole class at once.

   SETUP: see SETUP.md in the repo.
   ============================================================ */

// Change this before you deploy. The board uses it to flip the
// reveal. It is light protection only (this is a public static
// site), it just stops a student casually revealing early.
var TRAINER_TOKEN = 'change-me';

var HEADERS = ['time', 'nickname', 'demo', 'seconds',
               'gave_phone', 'gave_pin', 'gave_ghana_card',
               'gave_dob', 'sensitive_fields_given'];

function sheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName('submissions');
  if (!sh) {
    sh = ss.insertSheet('submissions');
    sh.appendRow(HEADERS);
  }
  return sh;
}

function props_() { return PropertiesService.getScriptProperties(); }

function json_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

// Student devices POST here on submit. Body is plain JSON text
// (no custom headers) so the browser does not send a preflight.
function doPost(e) {
  try {
    var d = JSON.parse(e.postData.contents);

    if (d.action === 'reveal') {
      if (d.token !== TRAINER_TOKEN) return json_({ ok: false, error: 'bad token' });
      props_().setProperty('reveal', d.value ? '1' : '0');
      return json_({ ok: true, reveal: d.value ? 1 : 0 });
    }

    if (d.action === 'clear') {
      if (d.token !== TRAINER_TOKEN) return json_({ ok: false, error: 'bad token' });
      var sh = sheet_();
      sh.clearContents();
      sh.appendRow(HEADERS);
      props_().setProperty('reveal', '0');
      return json_({ ok: true });
    }

    // default: log a submission (non-sensitive signal only)
    var fields = Array.isArray(d.sensitiveGiven) ? d.sensitiveGiven : [];
    var lc = fields.join(', ').toLowerCase();
    sheet_().appendRow([
      new Date(),
      String(d.nickname || 'Anonymous').slice(0, 40),
      String(d.demo || '').slice(0, 40),
      Number(d.seconds || 0),
      /phone|number/.test(lc) ? 1 : 0,
      /pin/.test(lc) ? 1 : 0,
      /ghana card|card number/.test(lc) ? 1 : 0,
      /birth|dob/.test(lc) ? 1 : 0,
      fields.join(', ').slice(0, 300)
    ]);
    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  }
}

// The board and the student devices GET here to read the reveal
// flag and the live tally.
function doGet() {
  var sh = sheet_();
  var last = sh.getLastRow();
  var rows = last > 1 ? sh.getRange(2, 1, last - 1, HEADERS.length).getValues() : [];

  var byDemo = {}, totalSeconds = 0, gavePin = 0, gaveCard = 0, people = {};
  rows.forEach(function (r) {
    var demo = r[2] || 'unknown';
    byDemo[demo] = (byDemo[demo] || 0) + 1;
    totalSeconds += Number(r[3]) || 0;
    if (r[5]) gavePin++;
    if (r[6]) gaveCard++;
    people[r[1] || 'Anonymous'] = true;
  });

  return json_({
    reveal: props_().getProperty('reveal') === '1' ? 1 : 0,
    total: rows.length,
    people: Object.keys(people).length,
    byDemo: byDemo,
    gavePin: gavePin,
    gaveCard: gaveCard,
    avgSeconds: rows.length ? Math.round(totalSeconds / rows.length) : 0,
    recent: rows.slice(-12).reverse().map(function (r) {
      return { nickname: r[1], demo: r[2], seconds: r[3], fields: r[8] };
    })
  });
}
