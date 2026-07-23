import { Types } from "mongoose";
import { InvoiceModel } from "../models/invoice.model";
import { OrderModel } from "../../orders/models/order.model";
import { StoreModel } from "../../stores/models/store.model";
import { sendEmail } from "../../../services/email.service";
import { formatMoney } from "../../../utils/format";
import { AppError } from "../../../common/errors/app-error";
import PDFDocument from "pdfkit";
import { Readable } from "stream";

export class InvoiceService {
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
   * Generate invoice HTML
   */
  private generateInvoiceHTML(invoice: any, store: any): string {
    const itemsHTML = invoice.items
      .map(
        (item: any) => `
        <tr style="border-bottom: 1px solid #eee;">
          <td style="padding: 8px; text-align: left;">${item.name}</td>
          <td style="padding: 8px; text-align: center;">${item.quantity}</td>
          <td style="padding: 8px; text-align: right;">${formatMoney(item.unitPrice)}</td>
          <td style="padding: 8px; text-align: right;">${formatMoney(item.unitPrice * item.quantity)}</td>
        </tr>
      `
      )
      .join("");

    const discountHTML = invoice.discount && invoice.discount.code
      ? `
        <tr>
          <td colspan="3" style="padding: 8px; text-align: right;"><strong>Discount (${invoice.discount.code})</strong></td>
          <td style="padding: 8px; text-align: right;">-${formatMoney(invoice.discount.amount)}</td>
        </tr>
      `
      : "";

    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>Invoice ${invoice.invoiceNumber}</title>
        <style>
          body { font-family: Arial, sans-serif; max-width: 800px; margin: 0 auto; padding: 20px; }
          .header { display: flex; justify-content: space-between; border-bottom: 2px solid #333; padding-bottom: 20px; margin-bottom: 20px; }
          .store-info h1 { margin: 0; font-size: 24px; }
          .invoice-details { text-align: right; }
          .invoice-details h2 { margin: 0; font-size: 20px; color: #666; }
          .customer-info { margin: 20px 0; }
          table { width: 100%; border-collapse: collapse; margin: 20px 0; }
          th { background-color: #f5f5f5; padding: 10px; text-align: left; border-bottom: 2px solid #333; }
          .total-row { font-size: 18px; font-weight: bold; }
          .footer { margin-top: 40px; padding-top: 20px; border-top: 1px solid #eee; text-align: center; color: #666; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="header">
          <div class="store-info">
            ${store.logo ? `<img src="${store.logo}" alt="${store.name}" style="max-height: 60px; margin-bottom: 10px;">` : ""}
            <h1>${store.name}</h1>
            ${store.address ? `<p style="margin: 5px 0;">${store.address}</p>` : ""}
            ${store.phoneNumber ? `<p style="margin: 5px 0;">${store.phoneNumber}</p>` : ""}
          </div>
          <div class="invoice-details">
            <h2>Invoice</h2>
            <p style="margin: 5px 0;">#${invoice.invoiceNumber}</p>
            <p style="margin: 5px 0;">Date: ${new Date(invoice.createdAt).toLocaleDateString()}</p>
          </div>
        </div>

        <div class="customer-info">
          <h3 style="margin-bottom: 10px;">Bill To:</h3>
          <p style="margin: 5px 0;">${invoice.customer.name}</p>
          <p style="margin: 5px 0;">${invoice.customer.email}</p>
          <p style="margin: 5px 0;">${invoice.customer.phone}</p>
          <p style="margin: 5px 0;">${invoice.customer.address}</p>
          ${invoice.customer.state ? `<p style="margin: 5px 0;">${invoice.customer.state}</p>` : ""}
        </div>

        <table>
          <thead>
            <tr>
              <th style="width: 50%;">Item</th>
              <th style="width: 15%; text-align: center;">Qty</th>
              <th style="width: 17.5%; text-align: right;">Unit Price</th>
              <th style="width: 17.5%; text-align: right;">Amount</th>
            </tr>
          </thead>
          <tbody>
            ${itemsHTML}
            <tr>
              <td colspan="3" style="padding: 8px; text-align: right;"><strong>Subtotal</strong></td>
              <td style="padding: 8px; text-align: right;">${formatMoney(invoice.subtotal)}</td>
            </tr>
            ${discountHTML}
            <tr class="total-row">
              <td colspan="3" style="padding: 8px; text-align: right;"><strong>Total</strong></td>
              <td style="padding: 8px; text-align: right;">${formatMoney(invoice.total)}</td>
            </tr>
          </tbody>
        </table>

        <div class="footer">
          <p>Thank you for your business!</p>
        </div>
      </body>
      </html>
    `;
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

      // Header - Store info
      doc.fontSize(20).text(store.name, { continued: false });
      doc.fontSize(10).moveDown();
      if (store.address) doc.text(store.address);
      if (store.phoneNumber) doc.text(store.phoneNumber);
      if (store.email) doc.text(store.email);

      // Header - Invoice details
      doc.moveUp(4).fontSize(16).text("Invoice", { align: "right" });
      doc.fontSize(12).text(`#${invoice.invoiceNumber}`, { align: "right" });
      doc.text(`Date: ${new Date(invoice.createdAt).toLocaleDateString()}`, { align: "right" });

      // Bill To
      doc.moveDown(2).fontSize(12).text("Bill To:");
      doc.fontSize(10).text(invoice.customer.name);
      if (invoice.customer.email) doc.text(invoice.customer.email);
      if (invoice.customer.phone) doc.text(invoice.customer.phone);
      if (invoice.customer.address) doc.text(invoice.customer.address);
      if (invoice.customer.state) doc.text(invoice.customer.state);

      // Items table
      doc.moveDown(2);
      const tableTop = doc.y;
      const colWidths = [250, 80, 100, 100]; // Item, Qty, Unit Price, Amount
      const startX = doc.x;

      // Table headers
      doc.fontSize(10).font("Helvetica-Bold");
      doc.text("Item", startX, tableTop, { width: colWidths[0] });
      doc.text("Qty", startX + colWidths[0], tableTop, { width: colWidths[1], align: "right" });
      doc.text("Unit Price", startX + colWidths[0] + colWidths[1], tableTop, { width: colWidths[2], align: "right" });
      doc.text("Amount", startX + colWidths[0] + colWidths[1] + colWidths[2], tableTop, { width: colWidths[3], align: "right" });

      // Table line
      doc.moveTo(startX, tableTop + 15).lineTo(startX + colWidths.reduce((a, b) => a + b, 0), tableTop + 15).stroke();

      let y = tableTop + 25;
      doc.font("Helvetica");

      // Table rows
      invoice.items.forEach((item: any) => {
        doc.text(item.name, startX, y, { width: colWidths[0] });
        doc.text(item.quantity.toString(), startX + colWidths[0], y, { width: colWidths[1], align: "right" });
        doc.text(formatMoney(item.unitPrice), startX + colWidths[0] + colWidths[1], y, { width: colWidths[2], align: "right" });
        doc.text(formatMoney(item.unitPrice * item.quantity), startX + colWidths[0] + colWidths[1] + colWidths[2], y, { width: colWidths[3], align: "right" });
        y += 20;
      });

      // Subtotal
      y += 10;
      doc.text("Subtotal", startX + colWidths[0] + colWidths[1], y, { width: colWidths[2], align: "right" });
      doc.text(formatMoney(invoice.subtotal), startX + colWidths[0] + colWidths[1] + colWidths[2], y, { width: colWidths[3], align: "right" });
      y += 20;

      // Discount
      if (invoice.discount && invoice.discount.code) {
        doc.text(`Discount (${invoice.discount.code})`, startX + colWidths[0] + colWidths[1], y, { width: colWidths[2], align: "right" });
        doc.text(`-${formatMoney(invoice.discount.amount)}`, startX + colWidths[0] + colWidths[1] + colWidths[2], y, { width: colWidths[3], align: "right" });
        y += 20;
      }

      // Total
      doc.font("Helvetica-Bold").fontSize(14);
      doc.text("Total", startX + colWidths[0] + colWidths[1], y, { width: colWidths[2], align: "right" });
      doc.text(formatMoney(invoice.total), startX + colWidths[0] + colWidths[1] + colWidths[2], y, { width: colWidths[3], align: "right" });

      // Footer
      doc.moveDown(4).fontSize(10).font("Helvetica").text("Thank you for your business!", { align: "center" });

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
}
