import { Types } from "mongoose";
import { InvoiceModel } from "../models/invoice.model";
import { OrderModel } from "../../orders/models/order.model";
import { StoreModel } from "../../stores/models/store.model";
import { sendEmail } from "../../../services/email.service";
import { formatMoney } from "../../../utils/format";
import { AppError } from "../../../common/errors/app-error";
import PDFDocument from "pdfkit";
import { InvoiceRepository } from "../repositories/invoice.repository";

export class InvoiceService {
  private invoiceRepository = new InvoiceRepository();
  
  /**
   * Generate a unique invoice number
   */
  private generateInvoiceNumber(storeId: Types.ObjectId): string {
    const date = new Date();
    const year = date.getFullYear().toString().slice(-2);
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const random = Math.floor(Math.random() * 10000).toString().padStart(4, "0");
    return `INV-${year}${month}-${random}`;
  }

/**
   * Generate invoice HTML — table-based layout, inline styles only.
   * Built for Gmail/Outlook rendering (no flexbox/grid/external CSS/SVG shapes).
   */
  private generateInvoiceHTML(invoice: any, store: any): string {
    const NAVY = "#1b3a5c";
    const NAVY_DARK = "#132c47";
    const LIME = "#8dc63f";
    const BORDER = "#e2e5e9";
    const TEXT = "#333333";
    const MUTED = "#6b7280";

    const rows = invoice.items
      .map(
        (item: any, i: number) => `
        <tr>
          <td style="padding:10px 8px;border-bottom:1px solid ${BORDER};font:13px Arial,Helvetica,sans-serif;color:${TEXT};">${i + 1}</td>
          <td style="padding:10px 8px;border-bottom:1px solid ${BORDER};font:13px Arial,Helvetica,sans-serif;color:${TEXT};">${item.name}</td>
          <td align="right" style="padding:10px 8px;border-bottom:1px solid ${BORDER};font:13px Arial,Helvetica,sans-serif;color:${TEXT};">${formatMoney(item.unitPrice)}</td>
          <td align="center" style="padding:10px 8px;border-bottom:1px solid ${BORDER};font:13px Arial,Helvetica,sans-serif;color:${TEXT};">${item.quantity}</td>
          <td align="right" style="padding:10px 8px;border-bottom:1px solid ${BORDER};font:13px Arial,Helvetica,sans-serif;color:${TEXT};">${formatMoney(item.unitPrice * item.quantity)}</td>
        </tr>`
      )
      .join("");

    const discountRow =
      invoice.discount && invoice.discount.code
        ? `
        <tr>
          <td align="right" style="padding:4px 12px;font:13px Arial,Helvetica,sans-serif;color:#dc2626;">Discount (${invoice.discount.code})</td>
          <td align="right" style="padding:4px 0;font:13px Arial,Helvetica,sans-serif;color:#dc2626;width:110px;">-${formatMoney(invoice.discount.amount)}</td>
        </tr>`
        : "";

    const statusBg = invoice.status === "paid" ? "#dcfce7" : invoice.status === "sent" ? "#fef3c7" : "#f3f4f6";
    const statusColor = invoice.status === "paid" ? "#166534" : invoice.status === "sent" ? "#92400e" : "#374151";

    return `
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Invoice ${invoice.invoiceNumber}</title>
</head>
<body style="margin:0;padding:0;background:#f4f4f4;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#f4f4f4;padding:24px 0;">
  <tr>
    <td align="center">
      <table role="presentation" width="640" cellpadding="0" cellspacing="0" border="0" style="background:#ffffff;border-collapse:collapse;">

        <!-- Header -->
        <tr>
          <td style="background:${NAVY};padding:24px 32px;">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
              <tr>
                <td valign="middle" style="font:700 20px Arial,Helvetica,sans-serif;color:#ffffff;">${store.name}</td>
                <td valign="middle" align="right" style="font:700 26px Arial,Helvetica,sans-serif;color:#ffffff;letter-spacing:1px;">INVOICE</td>
              </tr>
            </table>
          </td>
        </tr>
        <tr><td style="background:${LIME};height:6px;line-height:6px;font-size:1px;">&nbsp;</td></tr>

        <!-- Invoice meta -->
        <tr>
          <td style="padding:20px 32px 0 32px;">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
              <tr>
                <td valign="top" style="font:12px Arial,Helvetica,sans-serif;color:${MUTED};">
                  <table role="presentation" cellpadding="0" cellspacing="0" border="0">
                    <tr><td style="padding:2px 0;">Invoice No: <b style="color:${TEXT};">${invoice.invoiceNumber}</b></td></tr>
                    <tr><td style="padding:2px 0;">Date: <b style="color:${TEXT};">${new Date(invoice.createdAt).toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" })}</b></td></tr>
                  </table>
                </td>
                <td valign="top" align="right">
                  <span style="display:inline-block;padding:4px 14px;background:${statusBg};color:${statusColor};font:700 11px Arial,Helvetica,sans-serif;text-transform:uppercase;letter-spacing:0.5px;border-radius:3px;">${invoice.status}</span>
                </td>
              </tr>
            </table>
          </td>
        </tr>

        <!-- Bill To -->
        <tr>
          <td style="padding:20px 32px 0 32px;">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border:1px solid ${BORDER};">
              <tr>
                <td style="padding:14px 16px;">
                  <div style="font:700 11px Arial,Helvetica,sans-serif;color:${NAVY};text-transform:uppercase;letter-spacing:0.5px;margin-bottom:8px;">Invoice To</div>
                  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="font:13px Arial,Helvetica,sans-serif;color:${TEXT};">
                    <tr>
                      <td width="50%" style="padding:3px 0;color:${MUTED};">Name</td>
                      <td width="50%" style="padding:3px 0;color:${MUTED};">Phone</td>
                    </tr>
                    <tr>
                      <td style="padding:0 0 8px 0;font-weight:700;">${invoice.customer.name}</td>
                      <td style="padding:0 0 8px 0;font-weight:700;">${invoice.customer.phone || "-"}</td>
                    </tr>
                    <tr>
                      <td style="padding:3px 0;color:${MUTED};">Address</td>
                      <td style="padding:3px 0;color:${MUTED};">Email</td>
                    </tr>
                    <tr>
                      <td style="font-weight:700;">${invoice.customer.address || "-"}</td>
                      <td style="font-weight:700;">${invoice.customer.email || "-"}</td>
                    </tr>
                  </table>
                </td>
              </tr>
            </table>
          </td>
        </tr>

        <!-- Items table -->
        <tr>
          <td style="padding:20px 32px 0 32px;">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;">
              <tr style="background:${NAVY};">
                <td style="padding:10px 8px;font:700 11px Arial,Helvetica,sans-serif;color:#ffffff;text-transform:uppercase;">SL</td>
                <td style="padding:10px 8px;font:700 11px Arial,Helvetica,sans-serif;color:#ffffff;text-transform:uppercase;">Description</td>
                <td align="right" style="padding:10px 8px;font:700 11px Arial,Helvetica,sans-serif;color:#ffffff;text-transform:uppercase;">Price</td>
                <td align="center" style="padding:10px 8px;font:700 11px Arial,Helvetica,sans-serif;color:#ffffff;text-transform:uppercase;">Qty</td>
                <td align="right" style="padding:10px 8px;font:700 11px Arial,Helvetica,sans-serif;color:#ffffff;text-transform:uppercase;">Total</td>
              </tr>
              ${rows}
            </table>
          </td>
        </tr>

        <!-- Payment method + Totals -->
        <tr>
          <td style="padding:18px 32px 0 32px;">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
              <tr>
                <td valign="top" width="55%">
                  <div style="font:700 12px Arial,Helvetica,sans-serif;color:${LIME};text-transform:uppercase;letter-spacing:0.5px;margin-bottom:8px;">Payment Method</div>
                  <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="font:12px Arial,Helvetica,sans-serif;color:${TEXT};">
                    <tr><td style="padding:2px 0;color:${MUTED};">Account Number</td><td style="padding:2px 0 2px 10px;">${store.bankAccountNumber || "-"}</td></tr>
                    <tr><td style="padding:2px 0;color:${MUTED};">Account Name</td><td style="padding:2px 0 2px 10px;">${store.bankAccountName || "-"}</td></tr>
                    <tr><td style="padding:2px 0;color:${MUTED};">Branch Name</td><td style="padding:2px 0 2px 10px;">${store.bankBranch || "-"}</td></tr>
                  </table>
                </td>
                <td valign="top" width="45%">
                  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                    <tr>
                      <td align="right" style="padding:4px 12px;font:13px Arial,Helvetica,sans-serif;color:${MUTED};">Sub Total</td>
                      <td align="right" style="padding:4px 0;font:13px Arial,Helvetica,sans-serif;color:${TEXT};width:110px;">${formatMoney(invoice.subtotal)}</td>
                    </tr>
                    ${discountRow}
                    <tr>
                      <td colspan="2" style="padding-top:8px;">
                        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${LIME};">
                          <tr>
                            <td align="right" style="padding:10px 12px;font:700 13px Arial,Helvetica,sans-serif;color:#ffffff;">Grand Total</td>
                            <td align="right" style="padding:10px 12px;font:700 15px Arial,Helvetica,sans-serif;color:#ffffff;width:110px;">${formatMoney(invoice.total)}</td>
                          </tr>
                        </table>
                      </td>
                    </tr>
                  </table>
                </td>
              </tr>
            </table>
          </td>
        </tr>

        <!-- Terms + Signature -->
        <tr>
          <td style="padding:28px 32px 0 32px;">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
              <tr>
                <td valign="bottom" width="65%" style="font:12px Arial,Helvetica,sans-serif;color:${MUTED};line-height:1.5;">
                  <div style="font:700 12px Arial,Helvetica,sans-serif;color:${NAVY};text-transform:uppercase;letter-spacing:0.5px;margin-bottom:6px;">Terms &amp; Conditions</div>
                  Payment is due within 14 days. Late payments may be subject to a fee.
                </td>
                <td valign="bottom" align="right" width="35%" style="font:13px Arial,Helvetica,sans-serif;color:${TEXT};">
                  <div style="border-bottom:1px solid ${TEXT};margin-bottom:6px;">&nbsp;</div>
                  <b>${store.contactName || "Authorized Signature"}</b><br>
                  <span style="color:${MUTED};font-size:11px;">${store.contactTitle || ""}</span>
                </td>
              </tr>
            </table>
          </td>
        </tr>

        <!-- Footer -->
        <tr>
          <td style="padding:28px 0 0 0;">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${NAVY_DARK};">
              <tr>
                <td style="padding:16px 32px;font:12px Arial,Helvetica,sans-serif;color:#c7d0da;" align="center">
                  ${store.address ? `${store.address} &nbsp;|&nbsp; ` : ""}${store.phoneNumber ? `${store.phoneNumber} &nbsp;|&nbsp; ` : ""}${store.email || ""}
                </td>
              </tr>
              <tr>
                <td style="padding:0 32px 14px 32px;font:11px Arial,Helvetica,sans-serif;color:#8b98a8;" align="center">
                  Thank you for your business! &nbsp;·&nbsp; Powered by <a href="https://kruviq.com" style="color:${LIME};text-decoration:none;">Kruviq</a>
                </td>
              </tr>
            </table>
          </td>
        </tr>

      </table>
    </td>
  </tr>
</table>
</body>
</html>`;
  }

  /**
   * Generate invoice PDF as a Buffer
   */
  private generateInvoicePDF(invoice: any, store: any): Promise<Buffer> {
    return new Promise((resolve, reject) => {
      const doc = new PDFDocument({ margin: 50 });
      const chunks: Buffer[] = [];

      doc.on("data", (chunk: Buffer) => chunks.push(chunk));
      doc.on("end", () => resolve(Buffer.concat(chunks)));
      doc.on("error", reject);

      const pageWidth = doc.page.width - 100;
      const startX = 50;

      // Letterhead - Store Info (Left)
      doc.fontSize(20).font("Helvetica-Bold").text(store.name, startX, 50);
      doc.fontSize(10).font("Helvetica");
      let y = 75;
      if (store.address) {
        doc.text(store.address, startX, y);
        y += 15;
      }
      if (store.phoneNumber) {
        doc.text(store.phoneNumber, startX, y);
        y += 15;
      }
      if (store.email) {
        doc.text(store.email, startX, y);
        y += 15;
      }

      // Letterhead - Invoice Details (Right)
      doc.fontSize(10).font("Helvetica-Bold").text("INVOICE", startX, 50, { align: "right" });
      doc.fontSize(16).text(`#${invoice.invoiceNumber}`, startX, 65, { align: "right" });
      doc.fontSize(10).font("Helvetica");
      doc.text(`Date: ${new Date(invoice.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}`, startX, 80, { align: "right" });

      // Status Badge
      y = 95;
      doc.save();
      const statusColors: Record<string, [number, number, number]> = {
        draft: [243, 244, 246],
        sent: [254, 243, 199],
        paid: [220, 252, 231]
      };
      const statusTextColors: Record<string, [number, number, number]> = {
        draft: [55, 65, 81],
        sent: [146, 64, 14],
        paid: [22, 101, 52]
      };
      doc
        .fillColor(statusColors[invoice.status] || statusColors.draft)
        .rect(pageWidth - 80, 90, 80, 20)
        .fill();
      doc
        .fillColor(statusTextColors[invoice.status] || statusTextColors.draft)
        .fontSize(10)
        .font("Helvetica-Bold")
        .text(
          invoice.status.toUpperCase(),
          startX,
          93,
          { align: "right" }
        );
      doc.restore();

      // Bill To
      y = 130;
      doc.fontSize(12).font("Helvetica-Bold").text("Bill To:", startX, y);
      y += 15;
      doc.font("Helvetica").fontSize(10);
      doc.text(invoice.customer.name, startX, y);
      y += 15;
      if (invoice.customer.email) {
        doc.text(invoice.customer.email, startX, y);
        y += 15;
      }
      if (invoice.customer.phone) {
        doc.text(invoice.customer.phone, startX, y);
        y += 15;
      }
      if (invoice.customer.address) {
        doc.text(invoice.customer.address, startX, y);
        y += 15;
      }
      if (invoice.customer.state) {
        doc.text(invoice.customer.state, startX, y);
        y += 15;
      }

      // Items Table
      y += 20;
      const colWidths = [250, 80, 100, 100]; // Item, Qty, Unit Price, Amount
      const tableTop = y;

      // Table headers
      doc.fontSize(10).font("Helvetica-Bold").fillColor("#4b5563");
      doc.text("ITEM", startX, tableTop, { width: colWidths[0] });
      doc.text("QTY", startX + colWidths[0], tableTop, { width: colWidths[1], align: "right" });
      doc.text("UNIT PRICE", startX + colWidths[0] + colWidths[1], tableTop, { width: colWidths[2], align: "right" });
      doc.text("AMOUNT", startX + colWidths[0] + colWidths[1] + colWidths[2], tableTop, { width: colWidths[3], align: "right" });

      // Table separator
      doc
        .strokeColor("#e5e7eb")
        .lineWidth(2)
        .moveTo(startX, tableTop + 15)
        .lineTo(startX + pageWidth, tableTop + 15)
        .stroke();

      y = tableTop + 25;
      doc.fillColor("#1f2937").font("Helvetica").fontSize(10);

      // Table rows
      invoice.items.forEach((item: any) => {
        doc.text(item.name, startX, y, { width: colWidths[0] });
        doc.text(item.quantity.toString(), startX + colWidths[0], y, { width: colWidths[1], align: "right" });
        doc.text(formatMoney(item.unitPrice), startX + colWidths[0] + colWidths[1], y, { width: colWidths[2], align: "right" });
        doc.text(formatMoney(item.unitPrice * item.quantity), startX + colWidths[0] + colWidths[1] + colWidths[2], y, { width: colWidths[3], align: "right" });
        y += 20;
      });

      // Separator
      doc
        .strokeColor("#e5e7eb")
        .lineWidth(1)
        .moveTo(startX, y)
        .lineTo(startX + pageWidth, y)
        .stroke();
      y += 15;

      // Subtotal
      doc.font("Helvetica").fontSize(10);
      doc.text("Subtotal", startX, y, { align: "right" });
      doc.text(formatMoney(invoice.subtotal), startX + colWidths[0] + colWidths[1] + colWidths[2], y, { width: colWidths[3], align: "right" });
      y += 20;

      // Discount
      if (invoice.discount && invoice.discount.code) {
        doc.fillColor("#dc2626");
        doc.text(`Discount (${invoice.discount.code})`, startX, y, { align: "right" });
        doc.text(`-${formatMoney(invoice.discount.amount)}`, startX + colWidths[0] + colWidths[1] + colWidths[2], y, { width: colWidths[3], align: "right" });
        y += 20;
        doc.fillColor("#1f2937");
      }

      // Total
      doc
        .strokeColor("#1f2937")
        .lineWidth(2)
        .moveTo(startX, y)
        .lineTo(startX + pageWidth, y)
        .stroke();
      y += 10;
      doc.font("Helvetica-Bold").fontSize(14);
      doc.text("Total", startX, y, { align: "right" });
      doc.text(formatMoney(invoice.total), startX + colWidths[0] + colWidths[1] + colWidths[2], y, { width: colWidths[3], align: "right" });

      // Footer
      const bottomY = doc.page.height - 100;
      doc
        .strokeColor("#e5e7eb")
        .lineWidth(1)
        .moveTo(startX, bottomY)
        .lineTo(startX + pageWidth, bottomY)
        .stroke();
      doc.fontSize(10).font("Helvetica").fillColor("#6b7280");
      doc.text("Thank you for your business!", startX, bottomY + 15, { align: "center" });
      doc.text("Powered by Kruviq", startX, bottomY + 30, { align: "center", link: "https://kruviq.com" });

      doc.end();
    });
  }

  /**
   * Create invoice for an order
   */
  async createInvoice(storeId: Types.ObjectId, orderId: Types.ObjectId) {
    // Check if invoice already exists
    const existingInvoice = await InvoiceModel.findOne({ storeId, orderId });
    if (existingInvoice) {
      return existingInvoice;
    }

    // Get order
    const order = await OrderModel.findOne({ storeId, _id: orderId });
    if (!order) {
      throw new AppError(404, "ORDER_NOT_FOUND", "Order not found");
    }

    // Create invoice
    const invoiceNumber = this.generateInvoiceNumber(storeId);
    const invoice = await InvoiceModel.create({
      storeId,
      orderId,
      customerId: order.customerId,
      invoiceNumber,
      items: order.items,
      subtotal: order.subtotal,
      discount: order.discount,
      total: order.total,
      customer: order.customer,
      status: "draft"
    });

    return invoice;
  }

  /**
   * Send invoice to customer
   */
  async sendInvoice(storeId: Types.ObjectId, invoiceId: Types.ObjectId, customerEmail?: string) {
    const invoice = await InvoiceModel.findOne({ storeId, _id: invoiceId });
    if (!invoice) {
      throw new AppError(404, "INVOICE_NOT_FOUND", "Invoice not found");
    }

    const store = await StoreModel.findById(storeId);
    if (!store) {
      throw new AppError(404, "STORE_NOT_FOUND", "Store not found");
    }

    const html = this.generateInvoiceHTML(invoice, store);
    const pdfBuffer = await this.generateInvoicePDF(invoice, store);
    const to = customerEmail || invoice.customer.email;
    const subject = `Invoice #${invoice.invoiceNumber} from ${store.name}`;

    await sendEmail(to, subject, html, [
      {
        filename: `Invoice-${invoice.invoiceNumber}.pdf`,
        content: pdfBuffer,
        contentType: "application/pdf"
      }
    ]);

    // Update invoice status
    invoice.status = "sent";
    invoice.sentAt = new Date();
    await invoice.save();

    return invoice;
  }

  /**
   * Get invoice by ID
   */
  async getInvoice(storeId: Types.ObjectId, invoiceId: Types.ObjectId) {
    return await InvoiceModel.findOne({ storeId, _id: invoiceId });
  }

  /**
   * Get all invoices for a store
   */
  async getInvoices(storeId: Types.ObjectId, page: number = 1, limit: number = 20) {
    const skip = (page - 1) * limit;
    const [items, total] = await Promise.all([
      InvoiceModel.find({ storeId }).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      InvoiceModel.countDocuments({ storeId })
    ]);
    return { items, total, page, limit };
  }

  /**
   * Delete invoice by ID
   */
  async deleteInvoice(storeId: Types.ObjectId, invoiceId: string) {
    const invoice = await this.invoiceRepository.findOne({ _id: invoiceId, storeId });
    if (!invoice) {
      throw new AppError(404, "INVOICE_NOT_FOUND", "Invoice not found");
    }

    await this.invoiceRepository.deleteOne({ _id: invoiceId, storeId });
    return invoice;
  }
}
