"use client";

import { startTransition, useActionState, useEffect } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Typography } from "@/components/ui/typography";
import { MemberRoleBadge } from "@/features/companies/components/member-role-badge";
import { InvitationResponseActions } from "@/features/invitations/components/invitation-response-actions";
import {
  getInvitationNotificationDetailsAction,
  type InvitationNotificationDetailsResult,
} from "@/lib/actions/invitations";

type InvitationDetails = Extract<
  InvitationNotificationDetailsResult,
  { success: true }
>["details"];

interface InvitationDetailsLoadState {
  details: InvitationDetails | null;
  error: string | null;
}

const INITIAL_LOAD_STATE: InvitationDetailsLoadState = {
  details: null,
  error: null,
};

async function loadInvitationDetails(
  _previousState: InvitationDetailsLoadState,
  notificationId: string,
): Promise<InvitationDetailsLoadState> {
  try {
    const result =
      await getInvitationNotificationDetailsAction(notificationId);

    return result.success
      ? { details: result.details, error: null }
      : { details: null, error: result.error };
  } catch {
    return { details: null, error: "Unable to load this invitation." };
  }
}

const DATE_FORMATTER = new Intl.DateTimeFormat("en-US", {
  month: "long",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

const STATUS_LABELS: Record<InvitationDetails["status"], string> = {
  PENDING: "Pending",
  ACCEPTED: "Accepted",
  DECLINED: "Declined",
  EXPIRED: "Expired",
  REVOKED: "Revoked",
  ALREADY_MEMBER: "Already a member",
  UNAVAILABLE: "Unavailable",
};

interface InvitationResponseDialogProps {
  notificationId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onResolved: () => void;
}

export function InvitationResponseDialog({
  notificationId,
  open,
  onOpenChange,
  onResolved,
}: InvitationResponseDialogProps) {
  const [loadState, dispatchLoad, isLoading] = useActionState(
    loadInvitationDetails,
    INITIAL_LOAD_STATE,
  );
  const { details, error } = loadState;

  useEffect(() => {
    if (open) {
      startTransition(() => {
        dispatchLoad(notificationId);
      });
    }
  }, [dispatchLoad, notificationId, open]);

  function refreshDetails() {
    startTransition(() => {
      dispatchLoad(notificationId);
    });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Company invitation</DialogTitle>
          <DialogDescription>
            Review the invitation details before responding.
          </DialogDescription>
        </DialogHeader>

        {isLoading ? (
          <div className="flex min-h-28 items-center justify-center">
            <Typography variant="muted">Loading invitation details...</Typography>
          </div>
        ) : error ? (
          <div className="space-y-3 py-2">
            <Typography variant="muted" role="alert">
              {error}
            </Typography>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={refreshDetails}
            >
              Try again
            </Button>
          </div>
        ) : details ? (
          <div className="space-y-4 rounded-lg border border-border bg-muted/20 p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <Typography variant="header-4">
                {details.companyName}
              </Typography>
              <MemberRoleBadge role={details.role} />
            </div>
            <div className="space-y-2">
              <Typography variant="muted" className="text-sm">
                Invited by {details.inviterLabel}
              </Typography>
              <Typography variant="muted" className="text-sm">
                Expires {DATE_FORMATTER.format(new Date(details.expiresAt))}
              </Typography>
              <Typography variant="small" className="text-sm">
                Status: {STATUS_LABELS[details.status]}
              </Typography>
            </div>
          </div>
        ) : null}

        {details?.canRespond && !isLoading && !error ? (
          <InvitationResponseActions
            invitationId={details.invitationId}
            companyName={details.companyName}
            onResolved={onResolved}
            onStale={refreshDetails}
          />
        ) : (
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Close
            </Button>
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  );
}
