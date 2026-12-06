import { prisma } from "@/lib/prisma";
import { sendAdminEmail } from "@/lib/admin-email";

// Notification fail ho to main kaam na ruke
export async function notify(userId, { type, title, body = "", link = "" }) {
  try {
    await prisma.notification.create({ data: { userId, type, title, body, link } });
  } catch (e) {
    console.error("notify failed:", e);
  }
}

/**
 * Notifies DB admin profiles in-app and dispatches a Resend email alert if configured.
 */
export async function notifyAdmins({ type, title, body = "", link = "/admin/dashboard", email }) {
  try {
    const admins = await prisma.profile
      .findMany({ where: { role: "admin", status: "active" }, select: { id: true } })
      .catch(() => []);

    const tasks = admins.map((a) => notify(a.id, { type, title, body, link }));
    if (email) {
      tasks.push(sendAdminEmail({ ctaPath: link, ...email }));
    }
    await Promise.allSettled(tasks);
  } catch (e) {
    console.error("notifyAdmins failed:", e);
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