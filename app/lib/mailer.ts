import nodemailer from "nodemailer";

const port = Number(process.env.SMTP_PORT ?? 465);

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port,
  secure: port === 465,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  }
})

export async function sendOtpEmail(params: {
  to: string,
  otp: string,
  type: string
}) {
  const recipient = params.to?.trim();
  const { otp, type } = params;

  if (!recipient) {
    throw new Error("Recipient email address is required to send OTP");
  }

  if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS) {
    throw new Error("Missing SMTP_HOST, SMTP_USER, or SMTP_PASS in environment");
  }

  await transporter.sendMail({
    from: `"تطوّع مصر" <${process.env.SMTP_USER}>`, // Must match your authenticated domain
    to: recipient,
    subject: "رمز التحقق من البريد الإلكتروني - تطوّع مصر",
    text: `رمز التحقق الخاص بك (${type}) هو: ${otp}\nالرمز صالح لفترة قصيرة ولا تشاركه مع أي شخص.`,
    html: `
      <div dir="rtl" style="font-family: sans-serif; padding: 20px; line-height: 1.6;">
        <h2>مرحباً بك في تطوّع مصر 💚</h2>
        <p>استخدم رمز التحقق التالي لتأكيد بريدك الإلكتروني:</p>
        <div style="font-size: 28px; font-weight: bold; letter-spacing: 6px; margin: 16px 0;">
          ${otp}
        </div>
        <p style="color: #666; font-size: 13px;">إذا لم تطلب هذا الرمز، يمكنك تجاهل الرسالة.</p>
        <p style="text-align: center">تم ارسال هذا الكود بواسطة عمر حسام.</p>
        <a href="https://omarhossam.dev">omarhossam.dev</a>
        <strong>تطوع مصر</strong>
      </div>
    `,
  });
}