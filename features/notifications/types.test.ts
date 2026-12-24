import assert from "node:assert/strict";
import test from "node:test";

import {
  getNotificationInteraction,
  validateInternalNotificationHref,
} from "./types";

test("resolves known interactions and safely defaults unknown types", () => {
  assert.equal(getNotificationInteraction("INVITATION").kind, "actionable");
  assert.equal(getNotificationInteraction("NAVIGATIONAL").kind, "navigational");
  assert.equal(getNotificationInteraction("FUTURE_TYPE").kind, "informational");
});

test("validates notification links as known internal application routes", () => {
  assert.equal(validateInternalNotificationHref("/home?page=2"), "/home?page=2");
  assert.equal(
    validateInternalNotificationHref("/companies/acme/members"),
    "/companies/acme/members",
  );
  assert.equal(
    validateInternalNotificationHref("https://example.com"),
    null,
  );
  assert.equal(validateInternalNotificationHref("//example.com"), null);
  assert.equal(validateInternalNotificationHref("/api/internal"), null);
});
