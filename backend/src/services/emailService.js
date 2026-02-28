const nodemailer = require('nodemailer');

const GMAIL_USER = process.env.GMAIL_USER;
const GMAIL_APP_PASSWORD = process.env.GMAIL_APP_PASSWORD;

let transporter = null;
if (GMAIL_USER && GMAIL_APP_PASSWORD) {
  transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: { user: GMAIL_USER, pass: GMAIL_APP_PASSWORD }
  });
}

async function sendMail({ to, subject, text, html }) {
  if (!transporter) return console.warn('No transporter configured for emails');
  return transporter.sendMail({ from: GMAIL_USER, to, subject, text, html });
}

async function notifyAccountCreation(email, fullName) {
  const subject = 'Welcome to Space X. KB Private Bank';
  const text = `Hi ${fullName},\n\nYour account has been created.`;
  return sendMail({ to: email, subject, text });
}

async function notifyLogin(email, fullName) {
  const subject = 'New Login to Your Space X. KB Account';
  const text = `Hi ${fullName},\n\nWe noticed a successful login to your account.`;
  return sendMail({ to: email, subject, text });
}

async function notifyAdminBalanceChange(email, fullName, amount, currency, note) {
  const subject = 'Account Balance Updated by Admin';
  const text = `Hi ${fullName},\n\nAn admin updated your account: ${amount} ${currency}. ${note || ''}`;
  return sendMail({ to: email, subject, text });
}

module.exports = { sendMail, notifyAccountCreation, notifyLogin, notifyAdminBalanceChange };
