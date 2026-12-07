"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

import { createSupabaseServerClient } from "@/lib/supabase/server";
import { sendBookingConfirmationEmail } from "@/lib/email/send-booking-confirmation";
import type {
  ConfirmLeadResult,
  LeadConfirmationInput,
  LeadInput,
  LeadStatus,
} from "@/lib/leads/types";

async function requireSupabase() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    redirect(
      "/admin/login?error=" +
        encodeURIComponent("Supabase is not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.")
    );
  }
  return supabase;
}

export async function signOut() {
  const supabase = await requireSupabase();
  await supabase.auth.signOut();
  redirect("/admin/login");
}

export async function updateLeadStatus(id: string, status: LeadStatus) {
  const supabase = await requireSupabase();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login");

  const { error } = await supabase.from("leads").update({ status }).eq("id", id);
  if (error) throw new Error(error.message);

  revalidatePath("/admin");
}

/**
 * Confirms a booking from the CRM's Confirm dialog.
 *
 * The dialog lets the admin correct any detail before confirming, so the
 * edited values are saved first and the confirmation email is built from the
 * freshly saved row. A failed email does not undo the confirmation - it is
 * reported back so the admin can retry.
 */
export async function confirmLead(
  id: string,
  input: LeadConfirmationInput,
  sendEmail: boolean
): Promise<ConfirmLeadResult> {
  const supabase = await requireSupabase();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login");

  const confirmationNote = input.confirmationNote?.trim() || null;
  const now = new Date().toISOString();

  const { data: lead, error } = await supabase
    .from("leads")
    .update({
      customer_name: input.customerName,
      email: input.email,
      phone: input.phone,
      country: input.country,
      pickup_location: input.pickupLocation,
      dropoff_location: input.dropoffLocation,
      pickup_date: input.pickupDate,
      pickup_time: input.pickupTime,
      is_return_trip: input.isReturnTrip,
      return_date: input.isReturnTrip ? input.returnDate : null,
      return_time: input.isReturnTrip ? input.returnTime : null,
      passengers: input.passengers,
      luggage: input.luggage,
      vehicle_type: input.vehicleType,
      flight_number: input.flightNumber,
      notes: input.notes,
      confirmation_note: confirmationNote,
      status: "confirmed" satisfies LeadStatus,
      confirmed_at: now,
    })
    .eq("id", id)
    .select("*")
    .single();

  if (error) throw new Error(error.message);

  let emailSent = false;
  let emailError: string | undefined;

  if (sendEmail && lead) {
    const result = await sendBookingConfirmationEmail({
      id: lead.id,
      locale: lead.locale === "es" ? "es" : "en",
      sourcePath: lead.source_path ?? null,
      customerName: lead.customer_name,
      email: lead.email,
      phone: lead.phone,
      country: lead.country,
      pickupLocation: lead.pickup_location,
      dropoffLocation: lead.dropoff_location,
      pickupDate: lead.pickup_date,
      pickupTime: lead.pickup_time,
      isReturnTrip: lead.is_return_trip,
      returnDate: lead.return_date ?? null,
      returnTime: lead.return_time ?? null,
      passengers: lead.passengers,
      luggage: lead.luggage,
      vehicleType: lead.vehicle_type,
      flightNumber: lead.flight_number ?? null,
      notes: lead.notes ?? null,
      privacyAccepted: Boolean(lead.privacy_accepted),
      confirmationNote: lead.confirmation_note ?? null,
    });

    emailSent = result.sent;
    emailError = result.error;

    if (result.sent) {
      const { error: stampError } = await supabase
        .from("leads")
        .update({ confirmation_email_sent_at: new Date().toISOString() })
        .eq("id", id);
      if (stampError) {
        console.error("Confirmation email sent but timestamp not saved:", stampError.message);
      }
    }
  }

  revalidatePath("/admin");
  revalidatePath("/admin/leads");

  return { ok: true, emailSent, emailError };
}

export async function deleteLead(id: string) {
  const supabase = await requireSupabase();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login");

  const { error } = await supabase.from("leads").delete().eq("id", id);
  if (error) throw new Error(error.message);

  revalidatePath("/admin");
}

/** Admin-entered manual lead, using the same `leads` table and column shape as the public quote form. */
export async function createLead(input: LeadInput) {
  const supabase = await requireSupabase();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login");

  const { error } = await supabase.from("leads").insert({
    locale: input.locale,
    source_path: input.sourcePath,
    customer_name: input.customerName,
    email: input.email,
    phone: input.phone,
    country: input.country,
    pickup_location: input.pickupLocation,
    dropoff_location: input.dropoffLocation,
    pickup_date: input.pickupDate,
    pickup_time: input.pickupTime,
    is_return_trip: input.isReturnTrip,
    return_date: input.returnDate,
    return_time: input.returnTime,
    passengers: input.passengers,
    luggage: input.luggage,
    vehicle_type: input.vehicleType,
    flight_number: input.flightNumber,
    notes: input.notes,
    privacy_accepted: input.privacyAccepted,
    status: "new_request" satisfies LeadStatus,
  });
  if (error) throw new Error(error.message);

  revalidatePath("/admin");
  revalidatePath("/admin/leads");
}

/** Full-field edit of an existing lead. Status changes still go through updateLeadStatus. */
export async function updateLead(id: string, input: LeadInput) {
  const supabase = await requireSupabase();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login");

  const { error } = await supabase
    .from("leads")
    .update({
      customer_name: input.customerName,
      email: input.email,
      phone: input.phone,
      country: input.country,
      pickup_location: input.pickupLocation,
      dropoff_location: input.dropoffLocation,
      pickup_date: input.pickupDate,
      pickup_time: input.pickupTime,
      is_return_trip: input.isReturnTrip,
      return_date: input.returnDate,
      return_time: input.returnTime,
      passengers: input.passengers,
      luggage: input.luggage,
      vehicle_type: input.vehicleType,
      flight_number: input.flightNumber,
      notes: input.notes,
    })
    .eq("id", id);
  if (error) throw new Error(error.message);

  revalidatePath("/admin");
  revalidatePath("/admin/leads");
}
