"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { ConfirmationDialog } from "@/components/ui/confirmation-dialog";
import { useToast } from "@/components/ui/toaster";
import {
  acceptInvitationAction,
  declineInvitationAction,
} from "@/lib/actions/invitations";

interface InvitationResponseActionsProps {
  invitationId: string;
  companyName: string;
  onResolved: () => void;
  onStale?: () => void;
}

type ResponseAction = "accept" | "decline";

export function InvitationResponseActions({
  invitationId,
  companyName,
  onResolved,
  onStale,
}: InvitationResponseActionsProps) {
  const router = useRouter();
  const { toast } = useToast();
  const isSubmitting = useRef(false);
  const [pendingAction, setPendingAction] = useState<ResponseAction | null>(
    null,
  );
  const [isDeclineDialogOpen, setIsDeclineDialogOpen] = useState(false);

  async function respond(action: ResponseAction) {
    if (isSubmitting.current) {
      return;
    }

    isSubmitting.current = true;
    setPendingAction(action);

    try {
      const result =
        action === "accept"
          ? await acceptInvitationAction(invitationId)
          : await declineInvitationAction(invitationId);

      if (!result.success) {
        toast.error(result.error);
        onStale?.();
        router.refresh();
        return;
      }

      toast.success(
        action === "accept"
          ? `You joined ${companyName}.`
          : "Invitation declined.",
      );
      setIsDeclineDialogOpen(false);
      onResolved();
      router.refresh();
    } catch {
      toast.error(
        action === "accept"
          ? "Unable to accept the invitation. Please try again."
          : "Unable to decline the invitation. Please try again.",
      );
      onStale?.();
    } finally {
      isSubmitting.current = false;
      setPendingAction(null);
    }
  }

  return (
    <>
      <div className="flex flex-col gap-2 sm:flex-row sm:shrink-0">
        <Button
          type="button"
          disabled={pendingAction !== null}
          onClick={() => void respond("accept")}
          className="w-full sm:w-auto"
        >
          {pendingAction === "accept" ? "Accepting..." : "Accept invitation"}
        </Button>
        <Button
          type="button"
          variant="outline"
          disabled={pendingAction !== null}
          onClick={() => setIsDeclineDialogOpen(true)}
          className="w-full sm:w-auto"
        >
          Decline
        </Button>
      </div>

      <ConfirmationDialog
        open={isDeclineDialogOpen}
        onOpenChange={setIsDeclineDialogOpen}
        title="Decline invitation"
        description={`Are you sure you want to decline the invitation to join ${companyName}?`}
        confirmLabel="Decline invitation"
        destructive
        isLoading={pendingAction === "decline"}
        onConfirm={() => respond("decline")}
      />
    </>
  );
}
