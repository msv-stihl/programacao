import nodemailer from 'nodemailer'

function getSmtpConfig() {
  const host = process.env.SMTP_HOST
  const port = process.env.SMTP_PORT ? Number(process.env.SMTP_PORT) : undefined
  const user = process.env.SMTP_USER
  const pass = process.env.SMTP_PASS
  const from = process.env.SMTP_FROM

  if (!host || !port || !user || !pass || !from) return undefined
  return { host, port, user, pass, from }
}

export async function sendResetEmail(opts: { to: string; resetLink: string }) {
  const config = getSmtpConfig()
  if (!config) return { sent: false as const }

  const transporter = nodemailer.createTransport({
    host: config.host,
    port: config.port,
    secure: config.port === 465,
    auth: {
      user: config.user,
      pass: config.pass,
    },
  })

  await transporter.sendMail({
    from: config.from,
    to: opts.to,
    subject: 'Redefinição de senha - Weekly Programming',
    text: `Para redefinir sua senha, acesse o link:\n\n${opts.resetLink}\n\nSe você não solicitou, ignore este e-mail.`,
  })

  return { sent: true as const }
}

