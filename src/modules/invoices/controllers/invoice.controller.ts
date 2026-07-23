import { Request, Response } from "express";
import { asyncHandler } from "../../../middleware/async-handler";
import { successResponse } from "../../../common/http/api-response";
import { InvoiceService } from "../services/invoice.service";
import { validate } from "../../../middleware/validate.middleware";
import { sendInvoiceSchema } from "../validators/invoice.validators";
import { AppError } from "../../../common/errors/app-error";
import { ProductService } from "../../products/services/product.service";

const invoiceService = new InvoiceService();
const productService = new ProductService();

export class InvoiceController {
  /**
   * Get all invoices for a store
   */
  getInvoices = asyncHandler(async (req: Request, res: Response) => {
    const page = Math.max(Number(req.query.page ?? 1), 1);
    const limit = Math.min(Math.max(Number(req.query.limit ?? 20), 1), 100);
    const storeIds = req.actor?.storeId ? [req.actor.storeId] : await productService.ownerStoreIds(req.actor!.id);
    
    if (storeIds.length === 0) {
      return successResponse(res, [], "No invoices found");
    }
    
    const invoices = await invoiceService.getInvoices(storeIds[0] as any, page, limit);
    return successResponse(res, invoices.items, "Invoices fetched successfully", 200, {
      page: invoices.page,
      limit: invoices.limit,
      total: invoices.total
    });
  });

  /**
   * Get invoice by ID
   */
  getInvoice = asyncHandler(async (req: Request, res: Response) => {
    const storeIds = req.actor?.storeId ? [req.actor.storeId] : await productService.ownerStoreIds(req.actor!.id);
    const invoiceId = req.params.id;
    
    if (storeIds.length === 0) {
      throw new AppError(404, "INVOICE_NOT_FOUND", "Invoice not found");
    }
    
    const invoice = await invoiceService.getInvoice(storeIds[0] as any, invoiceId as any);

    if (!invoice) {
      throw new AppError(404, "INVOICE_NOT_FOUND", "Invoice not found");
    }
    
    return successResponse(res, invoice, "Invoice fetched successfully");
  });

  /**
   * Create invoice for an order
   */
  createInvoice = asyncHandler(async (req: Request, res: Response) => {
    const storeIds = req.actor?.storeId ? [req.actor.storeId] : await productService.ownerStoreIds(req.actor!.id);
    const orderId = req.params.orderId;
    
    if (storeIds.length === 0) {
      throw new AppError(404, "STORE_NOT_FOUND", "Store not found");
    }
    
    const invoice = await invoiceService.createInvoice(storeIds[0] as any, orderId as any);
    return successResponse(res, invoice, "Invoice created successfully");
  });

  /**
   * Send invoice to customer
   */
  sendInvoice = [
    validate(sendInvoiceSchema),
    asyncHandler(async (req: Request, res: Response) => {
      const storeIds = req.actor?.storeId ? [req.actor.storeId] : await productService.ownerStoreIds(req.actor!.id);
      const invoiceId = req.params.id;
      const { customerEmail } = req.body;
      
      if (storeIds.length === 0) {
        throw new AppError(404, "INVOICE_NOT_FOUND", "Invoice not found");
      }
      
      const invoice = await invoiceService.sendInvoice(storeIds[0] as any, invoiceId as any, customerEmail);
      return successResponse(res, invoice, "Invoice sent successfully");
    })
  ];

  /**
   * Delete invoice
   */
  deleteInvoice = asyncHandler(async (req: Request, res: Response) => {
    const storeIds = req.actor?.storeId ? [req.actor.storeId] : await productService.ownerStoreIds(req.actor!.id);
    const invoiceId = req.params.id;
    
    if (storeIds.length === 0) {
      throw new AppError(404, "INVOICE_NOT_FOUND", "Invoice not found");
    }
    
    const invoice = await invoiceService.deleteInvoice(storeIds[0] as any, invoiceId as any);
    return successResponse(res, invoice, "Invoice deleted successfully");
  });
}
