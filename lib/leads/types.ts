export interface LeadInput {
  locale: "en" | "es";
  sourcePath: string | null;
  customerName: string;
  email: string;
  phone: string;
  country: string;
  pickupLocation: string;
  dropoffLocation: string;
  pickupDate: string;
  pickupTime: string;
  isReturnTrip: boolean;
  returnDate: string | null;
  returnTime: string | null;
  passengers: string;
  luggage: string;
  vehicleType: string;
  flightNumber: string | null;
  notes: string | null;
  privacyAccepted: boolean;
}

export type LeadStatus =
  | "new_request"
  | "contacted"
  | "quoted"
  | "confirmed"
  | "completed"
  | "cancelled";

export interface Lead extends LeadInput {
  id: string;
  status: LeadStatus;
  createdAt: string;
  updatedAt: string;
  /** Admin-written note shown to the client in the booking confirmation email. */
  confirmationNote: string | null;
  confirmedAt: string | null;
  confirmationEmailSentAt: string | null;
}

/**
 * What the admin submits from the Confirm Booking dialog: every editable lead
 * field (so last-minute corrections are saved) plus the confirmation note.
 */
export interface LeadConfirmationInput extends LeadInput {
  confirmationNote: string | null;
}

export interface ConfirmLeadResult {
  ok: boolean;
  emailSent: boolean;
  /** Set when the booking was confirmed but the email could not be sent. */
  emailError?: string;
}
