import { AppIcon } from "@/components/ui/app-icon";
import { Typography } from "@/components/ui/typography";
import { ReceivedInvitationCard } from "@/features/invitations/components/received-invitation-card";
import { getMyPendingInvitations } from "@/features/invitations/queries";

const DATE_FORMATTER = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

export async function ReceivedInvitations() {
  const invitations = await getMyPendingInvitations();

  if (invitations.length === 0) {
    return null;
  }

  return (
    <section aria-labelledby="received-invitations-heading" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <AppIcon name="building" size="md" className="text-primary" />
          <Typography
            id="received-invitations-heading"
            variant="header-3"
          >
            Received Invitations
          </Typography>
        </div>
        <Typography
          variant="small"
          className="rounded-full bg-primary/10 px-3 py-1 text-primary"
        >
          {invitations.length} pending{" "}
          {invitations.length === 1 ? "invitation" : "invitations"}
        </Typography>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {invitations.map((invitation) => (
          <ReceivedInvitationCard
            key={invitation.id}
            invitationId={invitation.id}
            companyName={invitation.company.name}
            role={invitation.role}
            inviterLabel={invitation.inviter.name?.trim() || invitation.inviter.email}
            expirationDate={DATE_FORMATTER.format(invitation.expiresAt)}
          />
        ))}
      </div>
    </section>
  );
}
