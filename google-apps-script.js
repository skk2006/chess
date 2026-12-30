/**
 * Castle Chess Academy — Google Sheets Form Receiver
 *
 * Account: skkanishkyk@gmail.com
 * Paste this entire file into Extensions > Apps Script inside your Google Sheet,
 * then deploy as a Web App (Execute as: Me, Who has access: Anyone).
 * Copy the resulting /exec URL into GOOGLE_SHEET_ENDPOINT inside script.js.
 */

const SHEET_NAME = 'Submissions';
const NOTIFY_EMAIL = 'skkanishkyk@gmail.com';
const SEND_EMAIL_NOTIFICATION = true;

const HEADERS = [
  'Timestamp',
  'Form Type',
  'Student / Parent Name',
  'Age',
  'Phone Number',
  'Email Address',
  'Preferred Track',
  'Message',
  'Source URL',
];

function getOrCreateSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);

  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
  }

  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold');
    sheet.setFrozenRows(1);
  }

  return sheet;
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);

  try {
    const params = e && e.parameter ? e.parameter : {};
    const timestamp = new Date();
    const formType = params.formType || 'Website Form';
    const name = (params.name || '').trim();
    const age = (params.age || '').trim();
    const phone = (params.phone || '').trim();
    const email = (params.email || '').trim();
    const program = (params.program || '').trim();
    const message = (params.message || '').trim();
    const sourceUrl = (params.sourceUrl || '').trim();

    // Prefix phone with an apostrophe so Sheets keeps leading + / 0 intact
    const safePhone = phone ? "'" + phone : '';

    const sheet = getOrCreateSheet_();
    sheet.appendRow([
      timestamp,
      formType,
      name,
      age,
      safePhone,
      email,
      program,
      message,
      sourceUrl,
    ]);

    if (SEND_EMAIL_NOTIFICATION && NOTIFY_EMAIL) {
      const subject = `Castle Chess Academy — New ${formType}: ${name}`;
      const body = [
        `A new submission was saved to your Google Sheet.`,
        '',
        `Form Type: ${formType}`,
        `Name: ${name}`,
        `Age: ${age}`,
        `Phone: ${phone}`,
        `Email: ${email}`,
        `Preferred Track: ${program}`,
        message ? `Message: ${message}` : '',
        '',
        `Submitted at: ${timestamp.toISOString()}`,
      ]
        .filter(Boolean)
        .join('\n');

      MailApp.sendEmail(NOTIFY_EMAIL, subject, body);
    }

    return ContentService
      .createTextOutput(JSON.stringify({ status: 'ok' }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ status: 'error', message: String(err) }))
      .setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}

function doGet() {
  return ContentService
    .createTextOutput('Castle Chess Academy form endpoint is live.')
    .setMimeType(ContentService.MimeType.TEXT);
}
