import nodemailer from 'nodemailer';
export const FROM_NAME = process.env.EMAIL_FROM_NAME ?? 'SoroKwuGana';
export const FROM_ADDRESS = process.env.SMTP_USER ?? '';
export const SITE_URL = process.env.SITE_URL ?? 'http://localhost:5173';
export function isSmtpConfigured(): boolean {
  return !!(process.env.SMTP_USER?.trim() && process.env.SMTP_PASS?.trim());
}
export function createTransport() {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST ?? 'smtp.gmail.com',
    port: Number(process.env.SMTP_PORT ?? 465),
    secure: Number(process.env.SMTP_PORT ?? 465) === 465,
    auth: { user: process.env.SMTP_USER ?? '', pass: process.env.SMTP_PASS ?? '' },
  });
}
export async function sendMail(opts: { to: string; subject: string; html: string; text?: string; }) {
  if (!isSmtpConfigured()) throw new Error('SMTP not configured. Add SMTP_USER and SMTP_PASS to backend/.env');
  const transport = createTransport();
  await transport.sendMail({ from: `"${FROM_NAME}" <${FROM_ADDRESS}>`, to: opts.to, subject: opts.subject, html: opts.html, text: opts.text ?? opts.html.replace(/<[^>]+>/g, '') });
}
export async function verifySmtp(): Promise<void> {
  if (!isSmtpConfigured()) throw new Error('SMTP_USER and SMTP_PASS are not set in backend/.env');
  const transport = createTransport();
  await transport.verify();
}
export function buildWelcomeEmail(opts: { unsubscribeToken: string }): string {
  const unsubscribeUrl = `${SITE_URL}/api/newsletter/unsubscribe/${opts.unsubscribeToken}`;
  return `<!DOCTYPE html><html><body style="font-family:sans-serif;background:#f4f4f5;padding:32px"><div style="max-width:600px;margin:0 auto;background:#fff;border-radius:16px;overflow:hidden"><div style="background:linear-gradient(135deg,#6C63FF,#FF4D6D);padding:28px;text-align:center"><h1 style="color:#fff;margin:0">SoroKwuGana</h1></div><div style="padding:40px"><h2>You're in the loop! 🎉</h2><p>Welcome to SoroKwuGana. You'll get the hottest stories in African entertainment delivered to your inbox.</p><a href="${SITE_URL}" style="display:inline-block;background:linear-gradient(135deg,#6C63FF,#FF4D6D);color:#fff;padding:14px 28px;border-radius:50px;text-decoration:none;font-weight:700">Start Reading →</a></div><div style="padding:20px 36px;border-top:1px solid #f3f4f6"><p style="font-size:12px;color:#9ca3af">Changed your mind? <a href="${unsubscribeUrl}" style="color:#6C63FF">Unsubscribe</a></p></div></div></body></html>`;
}
export function buildPostEmail(opts: { postTitle: string; postExcerpt: string; postSlug: string; postCoverImage?: string; unsubscribeToken: string; }): string {
  const postUrl = `${SITE_URL}/article/${opts.postSlug}`;
  const unsubscribeUrl = `${SITE_URL}/api/newsletter/unsubscribe/${opts.unsubscribeToken}`;
  return `<!DOCTYPE html><html><body style="font-family:sans-serif;background:#f4f4f5;padding:32px"><div style="max-width:600px;margin:0 auto;background:#fff;border-radius:16px;overflow:hidden"><div style="background:linear-gradient(135deg,#6C63FF,#FF4D6D);padding:28px;text-align:center"><h1 style="color:#fff;margin:0">SoroKwuGana</h1></div>${opts.postCoverImage ? `<img src="${opts.postCoverImage}" style="width:100%;height:260px;object-fit:cover"/>` : ''}<div style="padding:36px"><h2>${opts.postTitle}</h2><p>${opts.postExcerpt}</p><a href="${postUrl}" style="display:inline-block;background:linear-gradient(135deg,#6C63FF,#FF4D6D);color:#fff;padding:14px 28px;border-radius:50px;text-decoration:none;font-weight:700">Read the Full Story →</a></div><div style="padding:20px 36px;border-top:1px solid #f3f4f6"><p style="font-size:12px;color:#9ca3af">You're receiving this because you subscribed to SoroKwuGana.<br/><a href="${unsubscribeUrl}" style="color:#6C63FF">Unsubscribe</a></p></div></div></body></html>`;
}
