import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { emailOTP } from "better-auth/plugins";
import { db } from "@/app/db";
import * as schema from "@/app/db/schema";
import { sendOtpEmail } from "./mailer";

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: "sqlite",
    schema,
  }),
  emailAndPassword: {
    enabled: true,
  },
  user: {
    additionalFields: {
      age: { type: "number", required: true },
      role: { type: "string", defaultValue: "organizer", input: false },
      isActivated: { type: "boolean", defaultValue: false, input: false },
      fbLink: { type: "string", required: false },
      instaLink: { type: "string", required: false },
      tiktokLink: { type: "string", required: false },
      ytLink: { type: "string", required: false },
      website: { type: "string", required: false },
      whatsappNumber: { type: "string", required: false },
      telegramNumber: { type: "string", required: false },
    },
  },
  plugins: [
    emailOTP({
      // Called automatically whenever sendVerificationOtp is triggered
      async sendVerificationOTP({ email, otp, type }) {
        await sendOtpEmail({ to: email, otp, type })
      },
    }),
  ]
});