import { prisma } from "@/lib/prisma";

// Notification fail ho to main kaam na ruke
export async function notify(userId, { type, title, body = "", link = "" }) {
  try {
    await prisma.notification.create({ data: { userId, type, title, body, link } });
  } catch (e) {
    console.error("notify failed:", e);
  }
}

export async function notifyAccepted({ initiator, teacherId, ownerId, label, teacherName }) {
  if (initiator === "teacher") {
    await notify(teacherId, {
      type: "interest_accepted",
      title: "Mutual interest confirmed",
      body: `A parent accepted your interest for ${label}.`,
      link: "/teacher/connections",
    });
  } else {
    await notify(ownerId, {
      type: "interest_accepted",
      title: "Mutual interest confirmed",
      body: `${teacherName || "A teacher"} accepted your interest for ${label}.`,
      link: "/student/connections",
    });
  }
}

export async function notifyDeclined({ initiator, teacherId, ownerId, label, teacherName }) {
  if (initiator === "teacher") {
    await notify(teacherId, {
      type: "interest_declined",
      title: "Interest declined",
      body: `A parent is not taking this forward for ${label}.`,
      link: "/teacher/connections",
    });
  } else {
    await notify(ownerId, {
      type: "interest_declined",
      title: "Interest declined",
      body: `${teacherName || "A teacher"} is not taking this forward for ${label}.`,
      link: "/student/connections",
    });
  }
}