"use client";

import { useState, useTransition } from "react";
import { PlusIcon } from "lucide-react";

import type { Lead, LeadInput } from "@/lib/leads/types";
import { createLead, updateLead } from "@/app/admin/(dashboard)/actions";
import { LeadFields, emptyLeadForm, leadToForm } from "@/components/admin/lead-fields";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

/** Shared Add/Edit lead dialog. Renders its own "+ Add Lead" trigger when `lead` is omitted. */
export function LeadFormDialog({
  lead,
  trigger,
}: {
  lead?: Lead;
  trigger?: React.ReactElement;
}) {
  const isEdit = Boolean(lead);
  const [open, setOpen] = useState(false);
  const [values, setValues] = useState<LeadInput>(() =>
    lead ? leadToForm(lead) : emptyLeadForm()
  );
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function handleOpenChange(next: boolean) {
    setOpen(next);
    if (next) {
      setValues(lead ? leadToForm(lead) : emptyLeadForm());
      setError(null);
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      try {
        if (isEdit && lead) {
          await updateLead(lead.id, values);
        } else {
          await createLead(values);
        }
        setOpen(false);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
      }
    });
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger
        render={
          trigger ?? (
            <Button size="sm" className="gap-1.5">
              <PlusIcon className="size-4" />
              Add Lead
            </Button>
          )
        }
      />
      <DialogContent className="max-h-[85vh] max-w-2xl overflow-y-auto sm:max-w-2xl">
        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <DialogHeader>
            <DialogTitle>{isEdit ? "Edit Lead" : "Add Lead"}</DialogTitle>
            <DialogDescription>
              {isEdit
                ? `Update the transfer request from ${lead?.customerName}.`
                : "Manually create a new transfer request."}
            </DialogDescription>
          </DialogHeader>

          <LeadFields
            values={values}
            onChange={setValues}
            idPrefix={isEdit ? `edit-${lead?.id}` : "new-lead"}
            disabled={isPending}
          />

          {error ? (
            <p className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">{error}</p>
          ) : null}

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)} disabled={isPending}>
              Cancel
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? "Saving..." : isEdit ? "Save Changes" : "Add Lead"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
