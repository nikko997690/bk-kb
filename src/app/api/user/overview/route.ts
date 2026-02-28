import { NextResponse } from 'next/server'
import { getToken } from 'next-auth/jwt'
import prisma from '@/lib/prisma'

export async function GET(req: Request) {
  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET })
  if (!token) return NextResponse.json({ error: 'unauthenticated' }, { status: 401 })
  const userId = token.sub || token.id || (token as any).id

  const usdAccount = await prisma.account.findFirst({ where: { user_id: userId, currency: 'USD' } })
  const investmentsCount = await prisma.position.count({ where: { portfolio: { userId } } }).catch(()=>0)
  const loansCount = await prisma.loan.count({ where: { userId } }).catch(()=>0)
  const cardsCount = await prisma.card.count({ where: { userId, status: 'active' } }).catch(()=>0)

  return NextResponse.json({
    balance: usdAccount?.balance || 0,
    investments: investmentsCount,
    loans: loansCount,
    cards: cardsCount,
  })
}
