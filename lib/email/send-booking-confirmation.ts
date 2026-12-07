import {
  getResendClient,
  getFromAddress,
  getAdminNotificationEmail,
} from "@/lib/email/resend";
import {
  buildBookingConfirmationEmail,
  type BookingConfirmationData,
} from "@/lib/email/booking-confirmation";

export interface SendResult {
  sent: boolean;
  error?: string;
}

/**
 * Sends the branded "Your booking is confirmed" email to the client.
 * Never throws: confirming a booking must succeed even when email delivery
 * does not, so the caller decides how to surface `error`.
 */
export async function sendBookingConfirmationEmail(
  lead: BookingConfirmationData
): Promise<SendResult> {
  const resend = getResendClient();
  if (!resend) {
    const error = "Email is not configured (RESEND_API_KEY is not set).";
    console.warn(`Skipping booking confirmation email: ${error}`);
    return { sent: false, error };
  }

  if (!lead.email?.trim()) {
    return { sent: false, error: "This lead has no email address." };
  }

  const { subject, html, text } = buildBookingConfirmationEmail(lead);
  const adminEmail = getAdminNotificationEmail();

  try {
    const { error } = await resend.emails.send({
      from: getFromAddress(),
      to: lead.email.trim(),
      // Client replies land in the business inbox, and the business keeps a copy.
      ...(adminEmail ? { replyTo: adminEmail, bcc: adminEmail } : {}),
      subject,
      html,
      text,
    });

    if (error) {
      console.error("Resend rejected the booking confirmation email:", error);
      return { sent: false, error: error.message || "Email provider rejected the message." };
    }

    return { sent: true };
  } catch (cause) {
    console.error("Failed to send booking confirmation email:", cause);
    return {
      sent: false,
      error: cause instanceof Error ? cause.message : "Unknown email error.",
    };
  }
}
