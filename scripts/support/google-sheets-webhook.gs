/**
 * Kitchen Pulse Client Tickets — Google Sheets Webhook (Apps Script)
 *
 * One-time setup:
 * 1. Open the "Kitchen Pulse Client Tickets" Google Sheet.
 * 2. Go to Extensions -> Apps Script.
 * 3. Paste this entire file into Code.gs and save.
 * 4. Go to Project Settings (gear icon) -> Script Properties -> Add script property:
 *      Key:   WEBHOOK_SECRET
 *      Value: <same random secret you set as TICKETS_SHEET_WEBHOOK_SECRET in Vercel>
 * 5. Click Deploy -> New deployment -> Web app:
 *      - Execute as: Me
 *      - Who has access: Anyone
 * 6. Copy the Web App URL and add it to Vercel Project Settings -> Environment Variables as:
 *      TICKETS_SHEET_WEBHOOK_URL
 */

function jsonResponse(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function findTicketRow(sheet, ticketId) {
  var lastRow = sheet.getLastRow();
  if (lastRow < 2) return -1;
  var ids = sheet.getRange(2, 1, lastRow - 1, 1).getValues();
  for (var i = 0; i < ids.length; i++) {
    if (String(ids[i][0]).trim() === String(ticketId).trim()) {
      return i + 2;
    }
  }
  return -1;
}

function doPost(e) {
  try {
    var payload = JSON.parse(e.postData.contents || "{}");
    var expectedSecret = PropertiesService.getScriptProperties().getProperty("WEBHOOK_SECRET") || "";
    if (expectedSecret && payload.secret !== expectedSecret) {
      return jsonResponse({ ok: false, error: "unauthorized" });
    }

    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var ticketsSheet = ss.getSheetByName("Tickets");
    var repliesSheet = ss.getSheetByName("Replies");
    if (!ticketsSheet || !repliesSheet) {
      return jsonResponse({ ok: false, error: "missing_tabs" });
    }

    var action = payload.action;
    var t = payload.ticket || {};

    if (action === "create_ticket") {
      ticketsSheet.appendRow([
        t.ticketId || "",
        t.createdAtIst || "",
        t.status || "Open",
        t.brandName || "",
        t.outletLocation || "",
        t.contactNumber || "",
        t.email || "",
        t.issueDescription || "",
        t.photoUrls || "",
        t.latestReply || "",
        t.lastUpdatedIst || "",
      ]);
      return jsonResponse({ ok: true, action: action });
    }

    if (action === "add_reply" || action === "update_status") {
      var rowIdx = findTicketRow(ticketsSheet, t.ticketId);
      if (rowIdx > 0) {
        ticketsSheet.getRange(rowIdx, 3).setValue(t.status || "");
        ticketsSheet.getRange(rowIdx, 10).setValue(t.latestReply || "");
        ticketsSheet.getRange(rowIdx, 11).setValue(t.lastUpdatedIst || "");
      } else {
        ticketsSheet.appendRow([
          t.ticketId || "",
          t.createdAtIst || "",
          t.status || "Open",
          t.brandName || "",
          t.outletLocation || "",
          t.contactNumber || "",
          t.email || "",
          t.issueDescription || "",
          t.photoUrls || "",
          t.latestReply || "",
          t.lastUpdatedIst || "",
        ]);
      }

      if (action === "add_reply" && payload.reply) {
        var r = payload.reply;
        repliesSheet.appendRow([
          r.ticketId || t.ticketId || "",
          r.timestampIst || "",
          r.statusAfter || t.status || "",
          r.replyMessage || "",
          r.emailSent || "No",
        ]);
      }
      return jsonResponse({ ok: true, action: action });
    }

    return jsonResponse({ ok: false, error: "unknown_action" });
  } catch (err) {
    return jsonResponse({ ok: false, error: String(err) });
  }
}
