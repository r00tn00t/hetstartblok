const nodemailer = require('nodemailer');

function maakTransporter() {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env;

  // In development zonder SMTP: gebruik Ethereal (gratis test-inbox)
  if (!SMTP_HOST) {
    return nodemailer.createTransport({
      host: 'smtp.ethereal.email',
      port: 587,
      auth: { user: SMTP_USER || 'ethereal-fallback', pass: SMTP_PASS || '' },
    });
  }

  return nodemailer.createTransport({
    host: SMTP_HOST,
    port: parseInt(SMTP_PORT || '587'),
    secure: parseInt(SMTP_PORT || '587') === 465,
    auth: { user: SMTP_USER, pass: SMTP_PASS },
  });
}

exports.stuurResetEmail = async ({ naam, email, resetUrl }) => {
  if (process.env.NODE_ENV === 'development' && !process.env.SMTP_HOST) {
    console.log(`[EMAIL DEV] Wachtwoord reset voor ${email}: ${resetUrl}`);
    return;
  }

  const transporter = maakTransporter();
  await transporter.sendMail({
    from: `"Het Startblok" <${process.env.SMTP_FROM || process.env.SMTP_USER}>`,
    to: email,
    subject: 'Wachtwoord opnieuw instellen — Het Startblok',
    text: `Hoi ${naam},\n\nJe hebt een wachtwoord reset aangevraagd.\n\nKlik op de link om een nieuw wachtwoord in te stellen:\n${resetUrl}\n\nDeze link is 1 uur geldig.\n\nAls je dit niet hebt aangevraagd, kun je deze e-mail negeren.\n\nMet vriendelijke groet,\nHet Startblok`,
    html: `
      <div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto">
        <div style="background:#006bbd;padding:24px 32px">
          <h1 style="color:#fff;margin:0;font-size:22px">Het Startblok</h1>
        </div>
        <div style="padding:32px;border:1px solid #e5e7eb;border-top:none">
          <p style="margin:0 0 16px">Hoi <strong>${naam}</strong>,</p>
          <p style="margin:0 0 24px">Je hebt een wachtwoord reset aangevraagd. Klik op de knop om een nieuw wachtwoord in te stellen:</p>
          <a href="${resetUrl}" style="display:inline-block;background:#ff7300;color:#fff;padding:12px 28px;border-radius:6px;text-decoration:none;font-weight:bold">Wachtwoord instellen</a>
          <p style="margin:24px 0 8px;color:#6b7280;font-size:13px">Of kopieer deze link:</p>
          <p style="margin:0;color:#6b7280;font-size:13px;word-break:break-all">${resetUrl}</p>
          <p style="margin:24px 0 0;color:#6b7280;font-size:13px">Deze link is <strong>1 uur</strong> geldig. Als je dit niet hebt aangevraagd, kun je deze e-mail negeren.</p>
        </div>
        <div style="padding:16px 32px;background:#f9fafb;border:1px solid #e5e7eb;border-top:none;color:#9ca3af;font-size:12px">
          Het Startblok — zwemlessen voor mensen met een beperking
        </div>
      </div>`,
  });
};
