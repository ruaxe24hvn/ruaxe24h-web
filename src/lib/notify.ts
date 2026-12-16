import { Resend } from "resend";

export interface LeadNotificationPayload {
  id?: string;
  full_name: string;
  phone: string;
  email?: string | null;
  province?: string | null;
  department?: string | null;
  interest?: string | null;
  budget?: string | null;
  message?: string | null;
  source_page?: string | null;
}

function escapeHtml(input: string): string {
  return input
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function buildRows(lead: LeadNotificationPayload): Array<[string, string]> {
  const candidates: Array<[string, string | null | undefined]> = [
    ["Họ tên", lead.full_name],
    ["Điện thoại", lead.phone],
    ["Email", lead.email],
    ["Khu vực", lead.province],
    ["Bộ phận", lead.department],
    ["Quan tâm", lead.interest],
    ["Ngân sách", lead.budget],
    ["Trang gửi", lead.source_page],
    ["Nội dung", lead.message],
  ];
  return candidates.filter((row): row is [string, string] => Boolean(row[1]?.trim()));
}

async function sendTelegram(lead: LeadNotificationPayload): Promise<void> {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const chatId = process.env.TELEGRAM_CHAT_ID?.trim();
  if (!token || !chatId) return;

  const lines = [
    "<b>[Rửa xe 24h] Yêu cầu tư vấn mới</b>",
    ...buildRows(lead).map(([k, v]) => `<b>${escapeHtml(k)}:</b> ${escapeHtml(v)}`),
  ];

  await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ chat_id: chatId, text: lines.join("\n"), parse_mode: "HTML" }),
    signal: AbortSignal.timeout(8000),
  });
}

async function sendResendEmail(lead: LeadNotificationPayload): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const to = process.env.LEAD_NOTIFY_EMAIL?.trim();
  if (!apiKey || !to) return;

  const from = process.env.RESEND_FROM_EMAIL?.trim() || "Rửa xe 24h <onboarding@resend.dev>";
  const rowsHtml = buildRows(lead)
    .map(
      ([k, v]) =>
        `<tr><td style="padding:6px 12px;font-weight:600;color:#08243E;">${escapeHtml(k)}</td><td style="padding:6px 12px;color:#0F172A;">${escapeHtml(v)}</td></tr>`,
    )
    .join("");

  const resend = new Resend(apiKey);
  await resend.emails.send({
    from,
    to: [to],
    subject: `[Rửa xe 24h] Khách hàng mới: ${lead.full_name} - ${lead.phone}`,
    html: `<h2 style="color:#08243E;">Yêu cầu tư vấn mới từ ruaxe24h.vn</h2><table style="border-collapse:collapse;">${rowsHtml}</table>`,
  });
}

/**
 * Gửi thông báo song song về Telegram Bot và Email (Resend).
 * Bọc try/catch đầy đủ để không ảnh hưởng phản hồi form nếu kênh thông báo gặp lỗi.
 */
export async function sendLeadNotifications(lead: LeadNotificationPayload): Promise<void> {
  try {
    await Promise.allSettled([sendTelegram(lead), sendResendEmail(lead)]);
  } catch {
    // Bỏ qua lỗi ngoài ý muốn từ dịch vụ thông báo.
  }
}
