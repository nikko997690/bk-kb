export function welcomeEmail(name: string) {
  return `Hello ${name},\n\nWelcome to KB Bank! We're excited to have you.\n\nBest,\nThe KB Bank Team`;
}

export function transactionEmail(amount: number, type: string) {
  return `Your ${type} of $${amount} has been processed.`;
}
