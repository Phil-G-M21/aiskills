/* ============================================================
   FERN Phishing Awareness - class sheet backend
   Google Apps Script (paste into Extensions > Apps Script)

   Logs ONE row per submission:
     time, name, phone, demo, seconds, and yes/no flags for
     whether they were willing to type a PIN / Ghana Card / DOB.
   The PIN value and Ghana Card NUMBER are never sent here and
   never stored. Name and phone are shown because they are not
   credentials.
   ============================================================ */

var HEADERS = ['time', 'name', 'phone', 'demo', 'seconds',
               'gave_pin', 'gave_ghana_card', 'gave_dob'];

function sheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName('submissions');
  if (!sh) {
    sh = ss.insertSheet('submissions');
    sh.appendRow(HEADERS);
    return sh;
  }
  // keep the header row in step with HEADERS
  var row1 = sh.getRange(1, 1, 1, HEADERS.length).getValues()[0];
  if (row1.join('|') !== HEADERS.join('|')) {
    sh.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]);
  }
  return sh;
}

function json_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  try {
    var d = JSON.parse(e.postData.contents);
    var fields = Array.isArray(d.sensitiveGiven) ? d.sensitiveGiven : [];
    var lc = fields.join(', ').toLowerCase();

    sheet_().appendRow([
      new Date(),
      String(d.name || 'Anonymous').slice(0, 60),
      String(d.phone || '').slice(0, 30),
      String(d.demo || '').slice(0, 40),
      Number(d.seconds || 0),
      /pin/.test(lc) ? 1 : 0,
      /ghana card|card number/.test(lc) ? 1 : 0,
      /birth|dob/.test(lc) ? 1 : 0
    ]);
    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  }
}

function doGet() {
  // The countdown on each device handles the reveal, so nothing to
  // control here. This just answers the device's check cleanly.
  return json_({ reveal: 0 });
}
