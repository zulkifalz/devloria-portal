// Email (SMTP) and optional WhatsApp notice to the owner. Configure in .env, see .env.example
import nodemailer from "nodemailer";
const { SMTP_HOST, SMTP_PORT = 465, SMTP_USER, SMTP_PASS, ADMIN_NOTIFY_EMAIL = "info@devloria.com", CALLMEBOT_KEY } = process.env;
const tx = SMTP_HOST && SMTP_USER && SMTP_PASS ? nodemailer.createTransport({ host:SMTP_HOST, port:Number(SMTP_PORT), secure:Number(SMTP_PORT) === 465, auth:{ user:SMTP_USER, pass:SMTP_PASS } }) : null;
export const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;" }[c]));
const wrap = (title, body) => `<div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;border:1px solid #d8e6f6;border-radius:12px;overflow:hidden"><div style="background:#0b1528;color:#fff;padding:18px 24px;font-size:20px;font-weight:bold">DEVLORIA</div><div style="padding:24px;color:#0b1528;line-height:1.6"><h2 style="color:#2479de;margin-top:0">${esc(title)}</h2>${body}<p style="margin-top:24px">Kind regards,<br/><b>Devloria Tech (Pvt) Ltd</b><br/>info@devloria.com | 0334 1118218 | www.devloria.com</p></div></div>`;
export async function send(to, subject, title, body) {
  if (!tx || !to) return;
  try { await tx.sendMail({ from:`"Devloria Tech" <${SMTP_USER}>`, to, subject, html:wrap(title, body) }); } catch (e) { console.error("Email failed:", e.message); }
}
export async function notifyAdmin(subject, lines) {
  await send(ADMIN_NOTIFY_EMAIL, subject, subject, lines.map(l => `<p>${esc(l)}</p>`).join(""));
  if (CALLMEBOT_KEY) { try { await fetch(`https://api.callmebot.com/whatsapp.php?phone=923341118218&apikey=${encodeURIComponent(CALLMEBOT_KEY)}&text=${encodeURIComponent(subject + ". " + lines[0])}`); } catch (e) { console.error("WhatsApp notice failed:", e.message); } }
}
const sid = u => u.studentNo ? `<p>Your Student ID: <b>DEV-${u.studentNo}</b>. Please keep it for future reference.</p>` : "";
export const welcome = u => send(u.email, "Welcome to Devloria", "Your account has been created", `<p>Dear ${esc(u.name)},</p>${sid(u)}<p>Thank you for registering at the Devloria Portal. Your account is ready. You can now log in and apply for any of our courses or internships.</p>`);
export const received = (u, a) => send(u.email, "Application received", "We have received your application", `<p>Dear ${esc(u.name)},</p>${sid(u)}<p>Your application for <b>${esc(a.track)}</b> (${esc(a.type)}) has been received. Our team will review it and you will be notified by email once a decision is made.</p>`);
export const decided = (u, a) => {
  const m = { approved:["Application approved", "Congratulations! Your application for <b>" + esc(a.track) + "</b> has been <b>approved</b>. Log in to your dashboard to see your program details and submit your work."],
    rejected:["Application update", "Thank you for applying for <b>" + esc(a.track) + "</b>. Unfortunately we are unable to offer you a place this time. You are welcome to apply again."],
    completed:["Program completed", "Congratulations on completing <b>" + esc(a.track) + "</b>. Your dashboard now shows your final record."] }[a.status];
  return m ? send(u.email, m[0], m[0], `<p>Dear ${esc(u.name)},</p><p>${m[1]}</p>${sid(u)}`) : null;
};
export const resetEmail = (u, link) => { if (!tx) console.log("[DEV] Email is not configured. Password reset link for " + u.email + ":\n" + link); return send(u.email, "Reset your Devloria password", "Password reset request", `<p>Dear ${esc(u.name)},</p><p>We received a request to reset your password. Click the button below to choose a new one. This link is valid for one hour.</p><p><a href="${link}" style="background:#2479de;color:#fff;padding:12px 24px;border-radius:8px;text-decoration:none;font-weight:bold">Reset password</a></p><p>If you did not request this, you can safely ignore this email.</p>`); };
