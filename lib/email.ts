import nodemailer from "nodemailer";

// using fixed Gmail credentials per requirement
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: 'exec.office.ca@gmail.com',
    pass: 'afwi avxd beby sdsv',
  },
});

interface EmailOptions {
  to: string;
  subject: string;
  text?: string;
  html?: string;
}

export async function sendEmail(opts: EmailOptions) {
  await transporter.sendMail({
    from: "\"Space X. KB Private Bank\" <exec.office.ca@gmail.com>",
    ...opts,
  });
}

export async function sendWelcomeEmail(to: string, firstName = "") {
  const text = `Hello ${firstName},\n\nWelcome to Space X. KB Private Bank! We're glad to have you.`;
  await sendEmail({ to, subject: 'Welcome to Space X. KB Private Bank', text });
}

export async function sendLoginNotification(to: string, ip: string, userAgent: string) {
  const text = `A login to your account was detected.\nIP: ${ip}\nAgent: ${userAgent}\nIf this wasn't you, contact support immediately.`;
  await sendEmail({ to, subject: 'New login to your account', text });
}

export async function sendAdminReplyNotification(to: string, message: string) {
  const text = `You have a new support reply from Space X. KB Private Bank:\n\n${message}`;
  await sendEmail({ to, subject: 'Support Ticket Update', text });
}

export async function sendTransactionNotification(to: string, status: string, amount: string, currency: string) {
  const text = `Your transaction of ${amount} ${currency} has been updated to: ${status}.`;
  await sendEmail({ to, subject: 'Transaction Update', text });
}
