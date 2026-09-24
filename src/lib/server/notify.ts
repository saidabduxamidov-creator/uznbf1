import "server-only";

/**
 * Optional notifications for new submissions:
 * - Telegram: TELEGRAM_BOT_TOKEN + TELEGRAM_CHAT_ID
 * - Any webhook (Make, Zapier, CRM…): SUBMISSIONS_WEBHOOK_URL (+ SUBMISSIONS_WEBHOOK_SECRET)
 * Failures are logged and never affect the visitor.
 */
export async function notifySubmission(kind: "membership" | "contact", text: string, payload: Record<string, unknown>) {
  const tasks: Promise<unknown>[] = [];

  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chat = process.env.TELEGRAM_CHAT_ID;
  if (token && chat) {
    tasks.push(
      fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ chat_id: chat, text, disable_web_page_preview: true }),
      }),
    );
  }

  const url = process.env.SUBMISSIONS_WEBHOOK_URL;
  if (url) {
    tasks.push(
      fetch(url, {
        method: "POST",
        headers: {
          "content-type": "application/json",
          ...(process.env.SUBMISSIONS_WEBHOOK_SECRET
            ? { authorization: `Bearer ${process.env.SUBMISSIONS_WEBHOOK_SECRET}` }
            : {}),
        },
        body: JSON.stringify({ kind, ...payload }),
      }),
    );
  }

  const results = await Promise.allSettled(tasks);
  for (const r of results) if (r.status === "rejected") console.error("[notify]", r.reason);
}
