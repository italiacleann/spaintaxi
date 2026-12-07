"use client";

import { useState, useTransition } from "react";
import {
  AlertTriangleIcon,
  CheckIcon,
  MailIcon,
  MessageSquareQuoteIcon,
} from "lucide-react";

import type { Lead, LeadInput } from "@/lib/leads/types";
import { formatBookingReference } from "@/lib/leads/reference";
import { confirmLead } from "@/app/admin/(dashboard)/actions";
import { LeadFields, leadToForm } from "@/components/admin/lead-fields";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

/** Live summary of the route and schedule, so the admin can sanity-check before confirming. */
function ReviewStrip({ values, reference }: { values: LeadInput; reference: string }) {
  return (
    <div className="flex flex-col gap-2 rounded-xl border border-emerald-200 bg-emerald-50/60 px-3.5 py-3">
      <div className="flex items-center justify-between gap-3">
        <span className="font-heading text-xs font-semibold tracking-wide text-emerald-800 uppercase">
          Booking summary
        </span>
        <span className="font-mono text-xs font-semibold text-emerald-900">{reference}</span>
      </div>
      <p className="text-sm font-medium text-foreground">
        {values.pickupLocation || "—"}{" "}
        <span aria-hidden="true" className="text-muted-foreground">
          &rarr;
        </span>{" "}
        {values.dropoffLocation || "—"}
      </p>
      <p className="text-xs text-muted-foreground">
        {values.pickupDate || "No date"} at {values.pickupTime || "No time"}
        {values.isReturnTrip && values.returnDate
          ? ` · Return ${values.returnDate}${values.returnTime ? ` at ${values.returnTime}` : ""}`
          : ""}
        {values.passengers ? ` · ${values.passengers} passengers` : ""}
      </p>
    </div>
  );
}

/**
 * The CRM's Confirm step. Opens with every client detail pre-filled and
 * editable, adds a confirmation note the client will read, saves the edits,
 * and sends the branded "Your booking is confirmed" email.
 */
export function ConfirmLeadDialog({
  lead,
  trigger,
  open: controlledOpen,
  onOpenChange,
}: {
  lead: Lead;
  trigger?: React.ReactElement;
  /** Omit both to let the dialog manage itself from its own trigger. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}) {
  const isControlled = controlledOpen !== undefined;
  const [uncontrolledOpen, setUncontrolledOpen] = useState(false);
  const open = isControlled ? controlledOpen : uncontrolledOpen;

  const setOpen = (next: boolean) => {
    if (!isControlled) setUncontrolledOpen(next);
    onOpenChange?.(next);
  };

  const [values, setValues] = useState<LeadInput>(() => leadToForm(lead));
  const [confirmationNote, setConfirmationNote] = useState(lead.confirmationNote ?? "");
  const [sendEmail, setSendEmail] = useState(true);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [emailWarning, setEmailWarning] = useState<string | null>(null);

  const reference = formatBookingReference(lead.id);
  const isReconfirm = lead.status === "confirmed";

  function resetForm() {
    setValues(leadToForm(lead));
    setConfirmationNote(lead.confirmationNote ?? "");
    setSendEmail(true);
    setError(null);
    setEmailWarning(null);
  }

  // Adjust state when the dialog opens, during render rather than in an effect.
  // This covers both the dialog's own trigger and a controlled open coming from
  // the status dropdown. https://react.dev/learn/you-might-not-need-an-effect
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) resetForm();
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setEmailWarning(null);

    startTransition(async () => {
      try {
        const result = await confirmLead(
          lead.id,
          { ...values, confirmationNote: confirmationNote.trim() || null },
          sendEmail
        );

        // The booking is saved either way; only the email can still fail.
        if (sendEmail && !result.emailSent) {
          setEmailWarning(
            result.emailError ?? "The confirmation email could not be sent. Please try again."
          );
          return;
        }

        setOpen(false);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
      }
    });
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {isControlled ? null : (
        <DialogTrigger
          render={
            trigger ?? (
              <Button size="sm" className="gap-1.5">
                <CheckIcon className="size-4" />
                Confirm
              </Button>
            )
          }
        />
      )}
      <DialogContent className="max-h-[88vh] max-w-2xl overflow-y-auto sm:max-w-2xl">
        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <DialogHeader>
            <DialogTitle>{isReconfirm ? "Resend Confirmation" : "Confirm Booking"}</DialogTitle>
            <DialogDescription>
              Check and correct every detail below before confirming. Your changes are saved to the
              lead, and the confirmation email is sent with these exact details.
            </DialogDescription>
          </DialogHeader>

          <ReviewStrip values={values} reference={reference} />

          <LeadFields
            values={values}
            onChange={setValues}
            idPrefix={`confirm-${lead.id}`}
            disabled={isPending}
          />

          {/* Note the client will read in the confirmation email */}
          <div className="flex flex-col gap-2 rounded-xl border border-amber-200 bg-amber-50/60 p-3.5">
            <div className="flex items-center gap-2">
              <MessageSquareQuoteIcon className="size-4 shrink-0 text-amber-700" />
              <Label
                htmlFor={`confirm-${lead.id}-confirmationNote`}
                className="font-heading text-sm font-semibold text-amber-900"
              >
                Note for the client
              </Label>
            </div>
            <p className="text-xs text-amber-800/90">
              Optional. Shown to the client in the confirmation email — driver instructions, meeting
              point, payment details, anything they should know.
            </p>
            <Textarea
              id={`confirm-${lead.id}-confirmationNote`}
              rows={4}
              disabled={isPending}
              placeholder="e.g. Your driver will meet you at Terminal 4 arrivals with a name sign. Payment in cash to the driver."
              value={confirmationNote}
              onChange={(e) => setConfirmationNote(e.target.value)}
              className="bg-white"
            />
          </div>

          {/* Email delivery */}
          <div className="flex flex-col gap-2 rounded-xl border border-border bg-muted/40 p-3.5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-2">
                <MailIcon className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                <div className="flex flex-col">
                  <Label htmlFor={`confirm-${lead.id}-sendEmail`} className="cursor-pointer">
                    Send confirmation email to the client
                  </Label>
                  <span className="text-xs text-muted-foreground">
                    {sendEmail ? (
                      <>
                        Goes to <span className="font-medium text-foreground">{values.email || "—"}</span>{" "}
                        in {values.locale === "es" ? "Spanish" : "English"}.
                      </>
                    ) : (
                      "The booking will be marked as confirmed without emailing the client."
                    )}
                  </span>
                </div>
              </div>
              <Switch
                id={`confirm-${lead.id}-sendEmail`}
                disabled={isPending}
                checked={sendEmail}
                onCheckedChange={setSendEmail}
              />
            </div>
          </div>

          {emailWarning ? (
            <div className="flex items-start gap-2 rounded-lg bg-amber-100 px-3 py-2.5 text-sm text-amber-900">
              <AlertTriangleIcon className="mt-0.5 size-4 shrink-0" />
              <span>
                <span className="font-semibold">Booking confirmed and saved</span>, but the email
                could not be sent: {emailWarning}
              </span>
            </div>
          ) : null}

          {error ? (
            <p className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">{error}</p>
          ) : null}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              disabled={isPending}
            >
              {emailWarning ? "Close" : "Cancel"}
            </Button>
            <Button type="submit" disabled={isPending} className="gap-1.5">
              {isPending ? (
                "Confirming..."
              ) : emailWarning ? (
                "Try Sending Again"
              ) : (
                <>
                  <CheckIcon className="size-4" />
                  {sendEmail ? "Confirm & Send Email" : "Confirm Booking"}
                </>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
