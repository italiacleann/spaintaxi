/**
 * Human-friendly booking reference derived from a lead id, e.g. "SPT-9F2A41C8".
 * Shown to the client in the confirmation email and to the admin in the CRM,
 * so both sides can quote the same code.
 */
export function formatBookingReference(id: string): string {
  return `SPT-${id.replace(/-/g, "").slice(0, 8).toUpperCase()}`;
}
