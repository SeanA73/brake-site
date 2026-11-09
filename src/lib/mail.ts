import nodemailer, { type Transporter } from "nodemailer";

let transport: Transporter | null = null;
function getTransport() {
  if (!process.env.SMTP_HOST) return null;
  transport ||= nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 465),
    secure: Number(process.env.SMTP_PORT || 465) === 465,
    auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
  });
  return transport;
}

/* Returns true when the email was handed to the mail server. If SMTP is not configured, returns false (the submission is still saved). */
export async function sendMail(o: { subject: string; text: string; replyTo?: string }) {
  const tr = getTransport();
  const to = process.env.MAIL_TO || process.env.CONTACT_EMAIL;
  if (!tr || !to) { console.warn("[mail] SMTP not configured — submission saved but not emailed"); return false; }
  try {
    await tr.sendMail({ from: process.env.MAIL_FROM || process.env.SMTP_USER, to, subject: o.subject, text: o.text, replyTo: o.replyTo });
    return true;
  } catch (e) { console.error("[mail] send failed", e); return false; }
}
