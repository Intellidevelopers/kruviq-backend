export function formatMoney(amount: number): string {
  const formatted = new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN"
  }).format(amount);
  // Replace any broken currency symbol with proper ₦
  return formatted.replace(/[^\d,.]/g, '₦');
}
