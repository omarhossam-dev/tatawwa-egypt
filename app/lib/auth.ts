import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { emailOTP } from "better-auth/plugins";
import { db } from "@/app/db";
import * as schema from "@/app/db/schema";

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
  databaseHooks: {
    user: {
      create: {
        after: async (createdUser) => {
          // Automatically create an admin activation request for new organizers
          await db.insert(schema.activationRequests).values({
            organizerId: createdUser.id,
            status: "pending",
          });
        },
      },
    },
  },
  plugins: [
    emailOTP({
      async sendVerificationOTP({ email, otp, type }) {
        // TODO: Connect Resend/Nodemailer here later!
        console.log(`📧 [OTP for ${email}] (${type}): ${otp}`);
      },
    }),
  ],
});