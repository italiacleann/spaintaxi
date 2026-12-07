"use client";

import type { Lead, LeadInput } from "@/lib/leads/types";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";

export function emptyLeadForm(): LeadInput {
  return {
    locale: "en",
    sourcePath: "admin",
    customerName: "",
    email: "",
    phone: "",
    country: "",
    pickupLocation: "",
    dropoffLocation: "",
    pickupDate: "",
    pickupTime: "",
    isReturnTrip: false,
    returnDate: null,
    returnTime: null,
    passengers: "",
    luggage: "",
    vehicleType: "",
    flightNumber: null,
    notes: null,
    privacyAccepted: true,
  };
}

export function leadToForm(lead: Lead): LeadInput {
  return {
    locale: lead.locale,
    sourcePath: lead.sourcePath,
    customerName: lead.customerName,
    email: lead.email,
    phone: lead.phone,
    country: lead.country,
    pickupLocation: lead.pickupLocation,
    dropoffLocation: lead.dropoffLocation,
    pickupDate: lead.pickupDate,
    pickupTime: lead.pickupTime,
    isReturnTrip: lead.isReturnTrip,
    returnDate: lead.returnDate,
    returnTime: lead.returnTime,
    passengers: lead.passengers,
    luggage: lead.luggage,
    vehicleType: lead.vehicleType,
    flightNumber: lead.flightNumber,
    notes: lead.notes,
    privacyAccepted: lead.privacyAccepted,
  };
}

export function FieldGroupLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="font-heading text-xs font-semibold tracking-wide text-muted-foreground uppercase sm:col-span-2">
      {children}
    </p>
  );
}

/**
 * Every editable lead field, grouped and shared by the Add/Edit dialog and the
 * Confirm Booking dialog. `idPrefix` keeps input ids unique so both dialogs can
 * live in the same page without colliding labels.
 */
export function LeadFields({
  values,
  onChange,
  idPrefix,
  disabled = false,
}: {
  values: LeadInput;
  onChange: (values: LeadInput) => void;
  idPrefix: string;
  disabled?: boolean;
}) {
  function set<K extends keyof LeadInput>(key: K, value: LeadInput[K]) {
    onChange({ ...values, [key]: value });
  }

  const id = (name: string) => `${idPrefix}-${name}`;

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <FieldGroupLabel>Customer</FieldGroupLabel>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor={id("customerName")}>Customer name</Label>
        <Input
          id={id("customerName")}
          required
          disabled={disabled}
          value={values.customerName}
          onChange={(e) => set("customerName", e.target.value)}
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor={id("email")}>Email</Label>
        <Input
          id={id("email")}
          type="email"
          required
          disabled={disabled}
          value={values.email}
          onChange={(e) => set("email", e.target.value)}
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor={id("phone")}>Phone</Label>
        <Input
          id={id("phone")}
          required
          disabled={disabled}
          value={values.phone}
          onChange={(e) => set("phone", e.target.value)}
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor={id("country")}>Country</Label>
        <Input
          id={id("country")}
          required
          disabled={disabled}
          value={values.country}
          onChange={(e) => set("country", e.target.value)}
        />
      </div>

      <FieldGroupLabel>Journey</FieldGroupLabel>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor={id("pickupLocation")}>Pickup location</Label>
        <Input
          id={id("pickupLocation")}
          required
          disabled={disabled}
          value={values.pickupLocation}
          onChange={(e) => set("pickupLocation", e.target.value)}
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor={id("dropoffLocation")}>Drop-off location</Label>
        <Input
          id={id("dropoffLocation")}
          required
          disabled={disabled}
          value={values.dropoffLocation}
          onChange={(e) => set("dropoffLocation", e.target.value)}
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor={id("pickupDate")}>Pickup date</Label>
        <Input
          id={id("pickupDate")}
          type="date"
          required
          disabled={disabled}
          value={values.pickupDate}
          onChange={(e) => set("pickupDate", e.target.value)}
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor={id("pickupTime")}>Pickup time</Label>
        <Input
          id={id("pickupTime")}
          type="time"
          required
          disabled={disabled}
          value={values.pickupTime}
          onChange={(e) => set("pickupTime", e.target.value)}
        />
      </div>

      <div className="flex items-center justify-between rounded-lg border border-border px-3 py-2 sm:col-span-2">
        <Label htmlFor={id("isReturnTrip")} className="cursor-pointer">
          Return trip
        </Label>
        <Switch
          id={id("isReturnTrip")}
          disabled={disabled}
          checked={values.isReturnTrip}
          onCheckedChange={(checked) => set("isReturnTrip", checked)}
        />
      </div>

      {values.isReturnTrip ? (
        <>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor={id("returnDate")}>Return date</Label>
            <Input
              id={id("returnDate")}
              type="date"
              disabled={disabled}
              value={values.returnDate ?? ""}
              onChange={(e) => set("returnDate", e.target.value || null)}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor={id("returnTime")}>Return time</Label>
            <Input
              id={id("returnTime")}
              type="time"
              disabled={disabled}
              value={values.returnTime ?? ""}
              onChange={(e) => set("returnTime", e.target.value || null)}
            />
          </div>
        </>
      ) : null}

      <FieldGroupLabel>Trip details</FieldGroupLabel>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor={id("passengers")}>Passengers</Label>
        <Input
          id={id("passengers")}
          required
          disabled={disabled}
          value={values.passengers}
          onChange={(e) => set("passengers", e.target.value)}
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor={id("luggage")}>Luggage</Label>
        <Input
          id={id("luggage")}
          required
          disabled={disabled}
          value={values.luggage}
          onChange={(e) => set("luggage", e.target.value)}
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor={id("vehicleType")}>Vehicle requirement</Label>
        <Input
          id={id("vehicleType")}
          required
          disabled={disabled}
          value={values.vehicleType}
          onChange={(e) => set("vehicleType", e.target.value)}
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor={id("flightNumber")}>Flight number</Label>
        <Input
          id={id("flightNumber")}
          disabled={disabled}
          value={values.flightNumber ?? ""}
          onChange={(e) => set("flightNumber", e.target.value || null)}
        />
      </div>

      <div className="flex flex-col gap-1.5 sm:col-span-2">
        <Label htmlFor={id("notes")}>Customer notes / requests</Label>
        <Textarea
          id={id("notes")}
          disabled={disabled}
          value={values.notes ?? ""}
          onChange={(e) => set("notes", e.target.value || null)}
        />
      </div>
    </div>
  );
}
