export const InvoiceStatus = {
  DRAFT: "draft",
  SENT: "sent",
  PAID: "paid"
} as const;

export type InvoiceStatusType = typeof InvoiceStatus[keyof typeof InvoiceStatus];
