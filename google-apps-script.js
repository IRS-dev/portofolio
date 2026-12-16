/**
 * Google Apps Script — Contact Form Receiver untuk Portofolio 3D Irsdev
 * Target Spreadsheet:
 * https://docs.google.com/spreadsheets/d/1YFnmkAOMuK4JpzKL63XxxTq9WQvv6EuGz0MPiSsXae8/edit?gid=0#gid=0
 *
 * Cara pasang (sekali saja, ~30 detik):
 * 1. Buka Google Sheet di atas -> menu "Extensions" (Ekstensi) -> "Apps Script".
 * 2. Hapus isi default, lalu paste seluruh kode ini dan klik Save (Ctrl+S).
 * 3. Klik tombol biru "Deploy" -> "New deployment".
 * 4. Pilih Type: "Web app":
 *    - Description: Portfolio Contact Form
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 5. Klik "Deploy" -> Authorize access -> salin URL Web App (akhiran /exec).
 * 6. Tempel URL tersebut ke `CONTACT_SHEET_WEBAPP_URL` di `src/data/portfolioData.js`.
 */

const SPREADSHEET_ID = '1YFnmkAOMuK4JpzKL63XxxTq9WQvv6EuGz0MPiSsXae8';
const SHEET_GID = 0;

function getTargetSheet() {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  const sheets = ss.getSheets();
  const byGid = sheets.find((s) => s.getSheetId() === SHEET_GID);
  return byGid || sheets[0];
}

function doGet() {
  return ContentService.createTextOutput(
    JSON.stringify({ ok: true, service: 'Irs. Portfolio Contact API' })
  ).setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  try {
    const sheet = getTargetSheet();

    // Buat header otomatis di baris 1 jika sheet masih kosong
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(['Timestamp (WIB)', 'Nama', 'Email', 'Pesan', 'Sumber']);
      sheet.getRange(1, 1, 1, 5).setFontWeight('bold');
    }

    // Dukung payload dari FormData / URLSearchParams maupun JSON
    let data = {};
    if (e && e.parameter && Object.keys(e.parameter).length > 0) {
      data = e.parameter;
    } else if (e && e.postData && e.postData.contents) {
      data = JSON.parse(e.postData.contents);
    }

    const name = String(data.name || '').trim();
    const email = String(data.email || '').trim();
    const message = String(data.message || '').trim();
    const source = String(data.source || 'Irs. 3D Portfolio').trim();

    if (!name || !email || !message) {
      return ContentService.createTextOutput(
        JSON.stringify({ ok: false, error: 'Nama, email, dan pesan wajib diisi.' })
      ).setMimeType(ContentService.MimeType.JSON);
    }

    const timestamp = Utilities.formatDate(
      new Date(),
      'Asia/Jakarta',
      'yyyy-MM-dd HH:mm:ss'
    );

    sheet.appendRow([timestamp, name, email, message, source]);

    return ContentService.createTextOutput(
      JSON.stringify({ ok: true, timestamp })
    ).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(
      JSON.stringify({ ok: false, error: String(err) })
    ).setMimeType(ContentService.MimeType.JSON);
  }
}
