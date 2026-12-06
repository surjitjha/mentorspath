// Pure rules (koi database nahi), isliye test karna aasan

// Koi "Interested" dabata hai: kya hona chahiye?
export function decideExpress(existing, initiator) {
  if (!existing) return { type: "create" };
  switch (existing.status) {
    case "pending":
      // Doosri taraf ne pehle interest bheja tha, ab main bhi interested = accept (Interested Back)
      return existing.initiator === initiator ? { type: "noop", state: "pending" } : { type: "accept" };
    case "accepted":
      return { type: "noop", state: "accepted" };
    case "declined":
      return { type: "error", message: "This interest was declined earlier." };
    case "withdrawn":
      return { type: "reset" };
    default:
      return { type: "error", message: "Not available." };
  }
}

// Accept / Decline / Withdraw ka rule
export function decideRespond(status, initiator, myRole, action) {
  if (status !== "pending") return { ok: false, message: "This interest is no longer pending." };
  if (action === "withdraw") {
    return initiator === myRole
      ? { ok: true, to: "withdrawn" }
      : { ok: false, message: "Only the sender can withdraw." };
  }
  if (initiator === myRole) return { ok: false, message: "You can't respond to your own interest." };
  return { ok: true, to: action === "accept" ? "accepted" : "declined" };
}