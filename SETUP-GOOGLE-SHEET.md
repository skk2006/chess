# Connect Forms to Excel / Google Sheet (`skkanishkyk@gmail.com`)

A published static HTML website cannot write directly to a private Excel file without a cloud endpoint. Using a free **Google Sheet + Google Apps Script Web App** under **`skkanishkyk@gmail.com`** stores every submission permanently online (even after publishing on GitHub Pages, Netlify, or Vercel), emails you instantly, and lets you export to **Excel (`.xlsx`)** anytime.

## One-Time Setup (~2 Minutes)

1. Sign in to Google with **`skkanishkyk@gmail.com`** and go to [Google Sheets](https://sheets.google.com).
2. Click **Blank spreadsheet** and name it **Castle Chess Academy Leads**.
3. Open **Extensions → Apps Script**.
4. Delete any starter code in `Code.gs`, paste the full contents of [google-apps-script.js](google-apps-script.js), and click **Save** (`Ctrl+S`).
5. Click **Deploy → New deployment**:
   - Select type: **Web app**
   - Execute as: **Me (`skkanishkyk@gmail.com`)**
   - Who has access: **Anyone**
   - Click **Deploy** and authorize permissions when prompted (*Advanced → Go to ... (unsafe) → Allow* is normal for your own script).
6. Copy the **Web app URL** ending in `/exec`.
7. Open [script.js](script.js), find `GOOGLE_SHEET_ENDPOINT`, and replace `'PASTE_YOUR_GOOGLE_APPS_SCRIPT_WEB_APP_URL_HERE'` with your copied `/exec` URL.

## Exporting to Excel (`.xlsx`) Anytime

Inside your **Castle Chess Academy Leads** Google Sheet, go to:
**File → Download → Microsoft Excel (`.xlsx`)**

## Saved Columns

Every submission from either the **Book Free Demo** modal or the **Contact** form automatically creates a row in the `Submissions` tab with:
- Timestamp
- Form Type (`Free Demo Booking` or `Contact Inquiry`)
- Student / Parent Name
- Age
- Phone Number (leading `+` and `0` preserved)
- Email Address
- Preferred Track
- Message
- Source URL

> Tip: To disable email alerts while still saving to the sheet, set `SEND_EMAIL_NOTIFICATION = false` in Apps Script and redeploy a new version.
