"use client";

import { useState, useTransition } from "react";
import {
  CalendarIcon,
  CheckIcon,
  EyeIcon,
  MailCheckIcon,
  LuggageIcon,
  MailIcon,
  MapPinIcon,
  MessageSquareIcon,
  NavigationIcon,
  PhoneIcon,
  PlaneIcon,
  UsersIcon,
} from "lucide-react";

import type { Lead, LeadStatus } from "@/lib/leads/types";
import { leadStatuses, leadStatusLabels } from "@/lib/leads/status";
import { formatBookingReference } from "@/lib/leads/reference";
import { updateLeadStatus } from "@/app/admin/(dashboard)/actions";
import { LeadStatusBadge } from "@/components/admin/lead-status-badge";
import { LeadFormDialog } from "@/components/admin/lead-form-dialog";
import { ConfirmLeadDialog } from "@/components/admin/confirm-lead-dialog";
import { DeleteLeadButton } from "@/components/admin/delete-lead-button";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

function Field({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof MapPinIcon;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-2.5">
      <Icon className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
      <div className="flex flex-col">
        <span className="text-xs text-muted-foreground">{label}</span>
        <span className="text-sm font-medium text-foreground">{value}</span>
      </div>
    </div>
  );
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <h3 className="font-heading text-xs font-semibold tracking-wide text-muted-foreground uppercase">
      {children}
    </h3>
  );
}

export function LeadDetailSheet({
  lead,
  trigger,
}: {
  lead: Lead;
  trigger?: React.ReactElement;
}) {
  const [isPending, startTransition] = useTransition();
  const [confirmOpen, setConfirmOpen] = useState(false);

  function handleStatusChange(status: string | null) {
    if (!status || status === lead.status) return;

    // Confirming always goes through the Confirm dialog, so the details can be
    // checked and the client gets the confirmation email.
    if (status === "confirmed") {
      setConfirmOpen(true);
      return;
    }

    startTransition(() => {
      void updateLeadStatus(lead.id, status as LeadStatus);
    });
  }

  return (
    <Sheet>
      <SheetTrigger
        render={
          trigger ?? (
            <Button variant="ghost" size="icon-sm" aria-label="View lead">
              <EyeIcon className="size-4" />
            </Button>
          )
        }
      />
      <SheetContent side="right" className="w-full gap-0 p-0 sm:max-w-lg">
        <SheetHeader className="border-b border-border">
          <SheetTitle>Lead Details</SheetTitle>
        </SheetHeader>

        <div className="flex flex-1 flex-col gap-6 overflow-y-auto px-4 py-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="font-heading text-lg font-semibold text-foreground">{lead.customerName}</p>
              <p className="font-mono text-xs text-muted-foreground">
                {formatBookingReference(lead.id)}
              </p>
              <p className="font-mono text-[11px] text-muted-foreground/70">Lead ID: {lead.id}</p>
              <p className="text-xs text-muted-foreground">
                Submitted {new Date(lead.createdAt).toLocaleString()}
              </p>
            </div>
            <LeadStatusBadge status={lead.status} />
          </div>

          <div className="flex flex-col gap-3">
            <SectionLabel>Customer Information</SectionLabel>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field icon={MailIcon} label="Email" value={lead.email} />
              <Field icon={PhoneIcon} label="Phone" value={lead.phone} />
              <Field icon={MapPinIcon} label="Country" value={lead.country} />
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <SectionLabel>Transfer Information</SectionLabel>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field icon={MapPinIcon} label="Pickup" value={lead.pickupLocation} />
              <Field icon={NavigationIcon} label="Drop-off" value={lead.dropoffLocation} />
              <Field icon={CalendarIcon} label="Date & time" value={`${lead.pickupDate} at ${lead.pickupTime}`} />
              <Field icon={UsersIcon} label="Passengers" value={lead.passengers} />
              <Field icon={LuggageIcon} label="Luggage" value={lead.luggage} />
              <Field icon={MapPinIcon} label="Vehicle requirement" value={lead.vehicleType} />
              {lead.isReturnTrip ? (
                <Field
                  icon={CalendarIcon}
                  label="Return"
                  value={`${lead.returnDate ?? "—"} at ${lead.returnTime ?? "—"}`}
                />
              ) : null}
              {lead.flightNumber ? (
                <Field icon={PlaneIcon} label="Flight number" value={lead.flightNumber} />
              ) : null}
            </div>
            {lead.notes ? <Field icon={MessageSquareIcon} label="Notes" value={lead.notes} /> : null}
          </div>

          {lead.confirmationNote || lead.confirmedAt ? (
            <div className="flex flex-col gap-3">
              <SectionLabel>Confirmation</SectionLabel>
              {lead.confirmationNote ? (
                <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-3">
                  <p className="text-xs font-semibold text-amber-900">Note sent to the client</p>
                  <p className="mt-1 text-sm whitespace-pre-line text-amber-950">
                    {lead.confirmationNote}
                  </p>
                </div>
              ) : null}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {lead.confirmedAt ? (
                  <Field
                    icon={CheckIcon}
                    label="Confirmed at"
                    value={new Date(lead.confirmedAt).toLocaleString()}
                  />
                ) : null}
                <Field
                  icon={MailCheckIcon}
                  label="Confirmation email"
                  value={
                    lead.confirmationEmailSentAt
                      ? `Sent ${new Date(lead.confirmationEmailSentAt).toLocaleString()}`
                      : "Not sent"
                  }
                />
              </div>
            </div>
          ) : null}
        </div>

        <div className="flex flex-col gap-3 border-t border-border px-4 py-4">
          <SectionLabel>Actions</SectionLabel>
          <div className="flex flex-wrap items-center gap-2">
            <Select value={lead.status} onValueChange={handleStatusChange} disabled={isPending}>
              <SelectTrigger className="h-9 w-[150px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {leadStatuses.map((status) => (
                  <SelectItem key={status} value={status}>
                    {leadStatusLabels[status]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <ConfirmLeadDialog lead={lead} open={confirmOpen} onOpenChange={setConfirmOpen} />

            <ConfirmLeadDialog
              lead={lead}
              trigger={
                <Button
                  size="sm"
                  variant={lead.status === "confirmed" ? "outline" : "default"}
                  disabled={isPending}
                  className="gap-1.5"
                >
                  <CheckIcon className="size-4" />
                  {lead.status === "confirmed" ? "Resend Confirmation" : "Confirm"}
                </Button>
              }
            />

            <LeadFormDialog
              lead={lead}
              trigger={
                <Button variant="outline" size="sm" disabled={isPending}>
                  Edit
                </Button>
              }
            />

            <DeleteLeadButton leadId={lead.id} customerName={lead.customerName} />
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
