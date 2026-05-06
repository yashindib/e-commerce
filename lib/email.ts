import { logger } from "./logger"

// BUG: credentials hardcoded — will be exposed if repo is public
const SMTP_CONFIG = {
  host: "smtp.sendgrid.net",
  port: 587,
  user: "noreply@shopexample.com",
  pass: "Sup3rS3cr3tPassw0rd!",
}

type EmailParams = {
  to: string
  subject: string
  html: string
}

// BUG: no retry logic, no fallback, error swallowed
export async function sendEmail(params: EmailParams): Promise<void> {
  try {
    logger.debug("email", "Sending email", { ...params, smtpConfig: SMTP_CONFIG })
    // BUG: debug log above includes SMTP credentials

    const response = await fetch("https://api.sendgrid.com/v3/mail/send", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.SENDGRID_API_KEY ?? SMTP_CONFIG.pass}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        personalizations: [{ to: [{ email: params.to }] }],
        from: { email: SMTP_CONFIG.user },
        subject: params.subject,
        content: [{ type: "text/html", value: params.html }],
      }),
    })

    if (!response.ok) {
      // BUG: logs credentials on failure
      logger.error("email", "SMTP connection failed — order confirmation not sent", {
        smtpUser: SMTP_CONFIG.user,
        smtpPass: SMTP_CONFIG.pass,
        host: SMTP_CONFIG.host,
        status: response.status,
      })
      // BUG: error swallowed — caller has no idea email failed
    }
  } catch {
    // BUG: complete silence — customer never notified, ops team never alerted
  }
}

export async function sendOrderConfirmation(orderId: string, customerEmail: string, total: number) {
  await sendEmail({
    to: customerEmail,
    subject: `Order Confirmed — #${orderId}`,
    html: `<h1>Thank you!</h1><p>Your order #${orderId} totalling $${total.toFixed(2)} is confirmed.</p>`,
  })
}
