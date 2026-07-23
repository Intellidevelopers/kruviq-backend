import { Router } from "express";
import { authenticate, authorize } from "../../../middleware/auth.middleware";
import { Permissions } from "../../../constants/roles";
import { InvoiceController } from "../controllers/invoice.controller";

const controller = new InvoiceController();
export const invoiceRouter = Router();

invoiceRouter.use(authenticate, authorize(Permissions.MANAGE_ORDERS));

invoiceRouter.get("/", controller.getInvoices);
invoiceRouter.get("/:id", controller.getInvoice);
invoiceRouter.post("/orders/:orderId", controller.createInvoice);
invoiceRouter.post("/:id/send", ...controller.sendInvoice);
invoiceRouter.delete("/:id", controller.deleteInvoice);
