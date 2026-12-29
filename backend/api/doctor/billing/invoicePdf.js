const PDFDocument = require("pdfkit");

const displayNumber = number => number.replace(/^DEMO-D\d+-(\d+)$/i, "$1");

function invoicePdf(row) {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: "A4", margin: 48 });
    const chunks = [];
    doc.on("data", chunk => chunks.push(chunk));
    doc.on("error", reject);
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    const money = new Intl.NumberFormat("en-US", { style: "currency", currency: row.currency, currencyDisplay: "code" });
    const amount = minor => money.format(minor / 10 ** money.resolvedOptions().maximumFractionDigits);
    const name = who => [row[who + "_first_name"], row[who + "_last_name"]].filter(Boolean).join(" ");
    doc.fillColor("#12355b").font("Helvetica-Bold").fontSize(27).text("Invoice " + displayNumber(row.invoice_number));
    doc.font("Helvetica").fontSize(12).moveDown()
      .text("Issued   " + new Date(row.issued_at).toUTCString())
      .text("Status   " + row.status.toUpperCase()).moveDown(2)
      .text("Patient   " + name("patient")).moveDown(.5)
      .text("Provider   " + name("doctor")).moveDown(.5)
      .text("Consultation   " + row.consultation_type.replaceAll("_", " ")).moveDown(2);
    for (const [label, value] of [["Consultation fee", row.fee_minor], ["Discount", -row.discount_minor],
      ["Tax", row.tax_minor], ["Invoice total", row.total_minor]]) {
      const y = doc.y;
      if (label === "Invoice total") doc.font("Helvetica-Bold").fontSize(15);
      doc.moveTo(48, y).lineTo(547, y).strokeColor("#dce4ed").stroke();
      doc.text(label, 48, y + 14).text(amount(value), 270, y + 14, { width: 277, align: "right" });
      doc.x = 48;
      doc.moveDown();
    }
    doc.end();
  });
}

module.exports = { displayNumber, invoicePdf };
