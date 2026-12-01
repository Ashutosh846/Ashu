import nodemailer from 'nodemailer';
import { env } from '../config/env.js';

let transporter = null;

const getTransporter = () => {
  if (transporter) return transporter;
  if (!env.smtpHost || !env.smtpUser || !env.smtpPassword) {
    return null;
  }

  transporter = nodemailer.createTransport({
    host: env.smtpHost,
    port: env.smtpPort,
    secure: env.smtpPort === 465,
    auth: {
      user: env.smtpUser,
      pass: env.smtpPassword,
    },
  });

  return transporter;
};

export const sendContactNotification = async ({ name, email, subject, message, recipientEmail }) => {
  const mailer = getTransporter();
  const to = env.contactNotifyTo || recipientEmail || env.smtpUser;

  if (!mailer || !to) {
    return false;
  }

  try {
    await mailer.sendMail({
      from: `"Portfolio Contact" <${env.smtpUser}>`,
      to,
      replyTo: email,
      subject: `[Portfolio Inquiry] ${subject}`,
      text: `New contact message received:\n\nName: ${name}\nEmail: ${email}\nSubject: ${subject}\n\nMessage:\n${message}`,
      html: `
        <div style="font-family: sans-serif; color: #14213D; max-width: 600px; border: 2px solid #14213D; padding: 24px; background: #FFFDF5;">
          <h2 style="margin-top: 0; color: #14213D;">New Portfolio Contact Message</h2>
          <p><strong>From:</strong> ${name} (${email})</p>
          <p><strong>Subject:</strong> ${subject}</p>
          <hr style="border: 1px solid #14213D;" />
          <p style="white-space: pre-wrap;">${message}</p>
        </div>
      `,
    });
    return true;
  } catch (err) {
    console.error('Failed to send contact notification email:', err.message);
    return false;
  }
};
