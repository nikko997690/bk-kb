const required = [
  'DATABASE_URL',
  'NEXTAUTH_URL',
  'NEXTAUTH_SECRET',
  'GMAIL_USER',
  'GMAIL_APP_PASSWORD'
];

const missing = required.filter(k => !process.env[k]);
if (missing.length) {
  console.error('Missing required environment variables:', missing.join(', '));
  process.exit(2);
}
console.log('Environment variables look present.');
process.exit(0);
