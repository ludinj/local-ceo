"use client";

import { useState } from "react";

import { Typography } from "@/components/ui/typography";
import { MemberRoleBadge } from "@/features/companies/components/member-role-badge";
import { InvitationResponseActions } from "@/features/invitations/components/invitation-response-actions";

interface ReceivedInvitationCardProps {
  invitationId: string;
  companyName: string;
  role: string;
  inviterLabel: string;
  expirationDate: string;
}

export function ReceivedInvitationCard({
  invitationId,
  companyName,
  role,
  inviterLabel,
  expirationDate,
}: ReceivedInvitationCardProps) {
  const [isResolved, setIsResolved] = useState(false);

  if (isResolved) {
    return null;
  }

  return (
    <article className="rounded-xl border border-border bg-card p-4 shadow-xs sm:p-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0 space-y-3">
          <div className="flex flex-wrap items-center gap-3">
            <Typography variant="header-4" className="break-words">
              {companyName}
            </Typography>
            <MemberRoleBadge role={role} />
          </div>

          <div className="space-y-1">
            <Typography variant="muted" className="text-sm">
              Invited by {inviterLabel}
            </Typography>
            <Typography variant="muted" className="text-sm">
              Expires {expirationDate}
            </Typography>
          </div>
        </div>

        <InvitationResponseActions
          invitationId={invitationId}
          companyName={companyName}
          onResolved={() => setIsResolved(true)}
        />
      </div>
    </article>
  );
}
