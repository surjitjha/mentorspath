import test from "node:test";
import assert from "node:assert/strict";
import { decideExpress, decideRespond } from "../../src/lib/interest-rules.js";

test("decideExpress creates new interest when none exists", () => {
  assert.deepEqual(decideExpress(null, "teacher"), { type: "create" });
});

test("decideExpress auto-accepts when opposite party already sent pending interest", () => {
  assert.deepEqual(decideExpress({ status: "pending", initiator: "parent" }, "teacher"), { type: "accept" });
});

test("decideExpress returns noop when same initiator retries", () => {
  assert.deepEqual(decideExpress({ status: "pending", initiator: "teacher" }, "teacher"), { type: "noop", state: "pending" });
});

test("decideExpress blocks declined interest and allows reset on withdrawn", () => {
  assert.equal(decideExpress({ status: "declined", initiator: "parent" }, "teacher").type, "error");
  assert.deepEqual(decideExpress({ status: "withdrawn", initiator: "teacher" }, "teacher"), { type: "reset" });
});

test("decideRespond enforces sender-only withdraw and recipient-only accept/decline", () => {
  assert.deepEqual(decideRespond("pending", "teacher", "teacher", "withdraw"), { ok: true, to: "withdrawn" });
  assert.equal(decideRespond("pending", "teacher", "parent", "withdraw").ok, false);
  assert.equal(decideRespond("pending", "teacher", "teacher", "accept").ok, false);
  assert.deepEqual(decideRespond("pending", "teacher", "parent", "accept"), { ok: true, to: "accepted" });
});
