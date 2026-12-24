# Feature: Notifications

## Overview

Notifications are a generic recipient-oriented application capability, not an invitation-only feature. Company invitations are the first actionable notification type. The Invitation entity remains the source of truth for invitation state and recipient actions.

The global notification experience is implemented through a root `NotificationProvider`, with bells in the Home and company-workspace desktop sidebars and mobile headers. The bell displays the authenticated user's unread count and opens a responsive popover with All, Unread, and Action Required filters, mark-all-as-read, and the 30 most recent notifications per filter. Loading, empty, and error states are handled. The Received Invitations section on `/home` remains as a temporary fallback; its future retention is a pending product decision.

## Data model and backend services

The generic `Notification` model stores:

- `recipientId`, optional `companyId`, `actorType`, and optional `actorId`.
- A type, title, message, optional link and metadata, and `readAt`.
- A nullable `dedupeKey`, protected by a unique database index for idempotent creation. The Prisma migration adding this generic key has been applied.

`lib/notifications/service.ts` provides creation, recipient-scoped listing/filtering, unread counts, mark-as-read, and mark-all-as-read operations. Authenticated notification queries and mutations derive the recipient on the server; they do not trust a browser-supplied recipient ID.

### First-time invitation reconciliation

Invitations created before a recipient registered may have no Notification record. Reconciliation reuses the verified-recipient pending invitation query and creates missing invitation notifications when the authenticated user's feed is requested. It reuses existing invitation notifications, preserves their `readAt`, and uses `dedupeKey` with a unique constraint and upsert to make repeated or concurrent reconciliation idempotent. Reconciliation is separate from generic notification presentation. Received Invitations continues to work even if no notification exists.

## Interaction architecture

Notification read state is independent of domain lifecycle state: opening an invitation notification marks it read but does not accept or decline the invitation. The Action Required filter is based on the current invitation state, expiry, and verified recipient—not on `readAt` or notification metadata alone.

A centralized typed interaction resolver supports:

- **Informational:** Show the notification and mark it as read.
- **Navigational:** Navigate only to a validated internal application path.
- **Actionable:** Open a domain-specific dialog to inspect current state and perform an authorized business action.

Company invitations are the first actionable use case. Opening the invitation response dialog retrieves current invitation state server-side and displays the company, role, inviter, and expiration. The response actions reuse the existing authorized invitation actions. Acceptance creates membership through the existing atomic backend operation; decline creates no membership and requires confirmation. Both refresh notification state while keeping the user on the current page. Expired, revoked, accepted, or declined invitations no longer require action, though their notification may remain in history. Unknown notification types fall back to informational behavior. Notification components do not contain invitation-specific business logic.

Internal navigation destinations are validated; notification metadata cannot trigger arbitrary actions or unvalidated navigation. Invitation tokens and token hashes are not exposed.

## Security and lifecycle boundaries

- Notification data and mutations are scoped to the authenticated recipient on the server.
- Invitation details and responses validate the current invitation state and the authenticated recipient's verified email.
- Company membership creation and invitation lifecycle changes remain within existing authorized server-side business logic and tenant boundaries.
- Notification `readAt` never determines whether an invitation is actionable.
- The Notification model/service remains independent of the invitation domain; invitation reconciliation is a separate domain integration.

## Verification status

All 20 sender-side manual tests passed. Recipient invitation discovery, acceptance/membership creation, unread count, notification history, and Action Required behavior were manually verified. Remaining runtime scenarios are deferred, not failed. Technical checks passed: lint, type-check, production build, Prisma validation, `git diff --check`, and 9 automated tests.

The notification provider holds client state at the application root without an explicit auth-user key or auth-state subscription. The current sign-out path forces a full-page navigation, but an in-place account/session switch or sign-out in another tab could leave stale in-memory notification state until reload. This session-isolation concern remains outstanding.

## Deferred work and limitations

- The popover intentionally shows at most 30 recent notifications per filter. Pagination and a full notification history page are deferred.
- Real-time subscriptions, email and push delivery, and notification preferences are deferred.
- No global event bus or dispatch orchestration is implemented.
- The Home Received Invitations fallback remains pending a product decision; do not remove it until that decision is made.

## Ephemeral UI toasts vs persisted notifications

`components/ui/toaster.tsx` defines the `ToastProvider` and `useToast()` hook; `app/layout.tsx` mounts the provider for application children. Toasts provide transient success/error/warning/info feedback and are not persisted `Notification` records.

## Related docs

- [Invitations](./invitations.md)
- [RBAC](./rbac.md)
- [Authentication](./auth.md)
