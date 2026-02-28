const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const emailService = require('../services/emailService');

const JWT_SECRET = process.env.JWT_SECRET || 'replace_me_in_env';
const COOKIE_NAME = 'sx_kb_sid';

async function register(req, res) {
  const { full_name, email, password } = req.body;
  if (!email || !password || !full_name) return res.status(400).json({ error: 'Missing fields' });

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) return res.status(400).json({ error: 'Email already in use' });

  const password_hash = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({
    data: { full_name, email, password_hash, role: 'USER' }
  });

  // create default accounts for USD, USDT, BTC
  const currencies = ['USD', 'USDT', 'BTC'];
  for (const cur of currencies) {
    await prisma.account.create({ data: { userId: user.id, currency: cur, name: `${cur} Account` } });
  }

  // create session + token
  const token = jwt.sign({ userId: user.id, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
  await prisma.authSession.create({ data: { userId: user.id, jwt: token, ip: req.ip || '' } });
  res.cookie(COOKIE_NAME, token, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax' });
  // send welcome email (best-effort)
  try { await emailService.notifyAccountCreation(user.email, user.full_name); } catch (e) { console.warn('Email failed', e.message); }
  res.json({ id: user.id, email: user.email, full_name: user.full_name, role: user.role });
}

async function login(req, res) {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'Missing fields' });

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) return res.status(401).json({ error: 'Invalid credentials' });

  const ok = await bcrypt.compare(password, user.password_hash);
  if (!ok) return res.status(401).json({ error: 'Invalid credentials' });

  const token = jwt.sign({ userId: user.id, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
  await prisma.authSession.create({ data: { userId: user.id, jwt: token, ip: req.ip || '' } });
  await prisma.user.update({ where: { id: user.id }, data: { last_login: new Date() } });

  res.cookie(COOKIE_NAME, token, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax' });
  try { await emailService.notifyLogin(user.email, user.full_name); } catch (_) {}
  res.json({ id: user.id, email: user.email, full_name: user.full_name, role: user.role });
}

async function logout(req, res) {
  const token = req.cookies[COOKIE_NAME];
  if (token) {
    await prisma.authSession.create({ data: { userId: null, jwt: token, ip: req.ip || '' } });
  }
  res.clearCookie(COOKIE_NAME);
  res.json({ ok: true });
}

module.exports = { register, login, logout };
