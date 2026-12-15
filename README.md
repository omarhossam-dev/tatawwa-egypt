# Tatawwa Egypt (تطوّع مصر) 💚🇪🇬

> **A trusted, zero-cost platform connecting verified volunteer initiatives with people across Egypt.**

[![Made for Egypt](https://img.shields.io/badge/Made_for-Egypt_🇪🇬-ce1126?style=flat-square)](#)
[![Social Good](https://img.shields.io/badge/Tech_for-Social_Good-10b981?style=flat-square&logo=leaflet&logoColor=white)](#)
[![100% Free](https://img.shields.io/badge/Cost-100%25_Free_Forever-059669?style=flat-square)](#)
[![Verified Organizers](https://img.shields.io/badge/Safety-Verified_Organizers-0284c7?style=flat-square)](#)
[![CKP 2027](https://img.shields.io/badge/CKP_2027-Websites_&_Apps_(12--18)-f59e0b?style=flat-square)](#)
[![Contributions](https://img.shields.io/badge/Contributions-Closed_Until_Competition_Ends-64748b?style=flat-square)](#contributing)

---

## 🏆 Competition Notice — CKP 2027

This project is an official submission for the **7th Edition of the State Prize for Young Innovators (جائزة الدولة للمبدع الصغير — CKP 2027)** in Egypt, competing in the **Applications & Websites (التطبيقات والمواقع الإلكترونية)** branch for the **12–18 age category**.

---

## ❓ The Problem

Many people in Egypt want to volunteer and give back to their communities, yet they face real barriers online:
* **Scattered information:** Volunteer opportunities are buried across random posts and pages, making them hard to discover.
* **Lack of trust:** Without a central way to verify organizers, volunteers risk wasting their time or falling for unverified and misleading posts.
* **Lost momentum:** Because finding legitimate events takes too much effort, most people give up before they ever start.

---

## 🌟 The Solution

**Tatawwa Egypt** solves this by providing a dedicated, **100% free** platform where **admin-verified organizers** can publish real volunteer opportunities across all **27 Egyptian governorates**, and anyone can discover them safely in seconds.

### ✨ Key Highlights
* **🛡 Verified Organizers Only:** Every organizer account goes through email OTP verification and manual admin approval before publishing events.
* **🗺 Built for Egypt:** Filter opportunities across all 27 Egyptian governorates and specialized categories (Nile & beach cleanups, Ramadan initiatives, food drives, medical convoys, education, tree planting, animal care, and more).
* **🎒 Clear Event Preparation:** Every event lists exact essentials to bring, meeting locations, dates, times, and location photos so volunteers arrive prepared.
* **💸 Completely Free:** No fees, no paywalls, and no hidden charges for organizers or volunteers.

---

## 🤔 How It Works

### 👥 For Volunteers (People)
1. **Browse:** Open Tatawwa Egypt—no barriers to exploring opportunities.
2. **Filter:** Narrow down events by **governorate**, **category**, or **date**.
3. **Show Up & Help:** Check the event essentials, location, and verified organizer info, then join in.

*Simple, transparent, and zero pressure—with peace of mind knowing every organizer is verified.* 🛡️

### 🧑 For Organizers
1. **Sign Up (`طلب إنشاء حساب`):** Register with your name, age, email, and password.
2. **Verify & Share Details:** Confirm your email via OTP and provide your contact details (WhatsApp, Telegram, social media links, or organization website) for admin verification.
3. **Publish Events:** Once approved by an admin, post volunteer events with photos, locations, and required essentials.
4. **Celebrate Impact:** Share your community achievements and inspire more youth across Egypt to get involved. 🎉

---

## 🤝 Contributing

Contributions are currently **locked** while **Tatawwa Egypt** is competing in **CKP 2027**. Once the competition concludes, issues and pull requests will open up for community improvements!

> **🚧 Contributions Status:** External pull requests and code contributions are **closed** until judging and official results for CKP 2027 are announced, in accordance with competition originality rules. Feel free to explore the repository and follow the progress!

## 🛠 Stack

- **Framework:** [Next.js](https://nextjs.org/) (App Router) + [TypeScript](https://www.typescriptlang.org/)
- **Styling:** [Tailwind CSS 3](https://tailwindcss.com/) *not v4 so it renders on most browsers in Egypt*
- **Database & Auth:** [Turso](https://turso.tech/) + [Better Auth](https://better-auth.com/)
- **ORM:** [Drizzle ORM](https://orm.drizzle.team/)
- **Image Uploads:** [ImageKit](https://imagekit.io/)
- **Testing:** [Vitest](https://vitest.dev/) + React Testing Library
- **Package Manager:** [pnpm](https://pnpm.io/)
- **Deployment:** [Vercel](https://www.vercel.com/)

## 💻 Run locally

1. make sure you have **pnpm** using: `npm i -g pnpm` or `corepack enable`
2. create a new account on [Turso](https://turso.tech/) for DB
3. create `.env` with variables corresponded to the ones in `.env.example` file.
4. generate random 32-char string for `BETTER_AUTH_SECRET` using `openssl rand -base64 32`

**Commands:**

```bash
git clone https://github.com/omarhossam-dev/tatawwa-egypt.git
cd tatawwa-egypt
pnpm install
```
- **Start development:** `pnpm dev`
- **Build:** `pnpm build`
- **Test:** `pnpm test`
- **Push new changes in `app/db/schema.ts` to Turso:** `pnpm drizzle-kit push`

### Making Yourself Admin (Local Dev)
<<<<<<< HEAD

1. Run `pnpm dev` and sign up for an account via `/signup`.
2. Open Drizzle Studio:
   ```bash
   pnpm drizzle-kit studio
   ```
3. In the `user` table, set `role` to `admin` and `is_activated` to `true` (`1`) for your account.
4. Visit `/admin` to access admin routes and review activation requests.

## 💚 Contributing
=======
>>>>>>> 543bfbac6e3524cf234534184688b1451f7be9ae

1. Run `pnpm dev` and sign up for an account via `/signup`.
2. Open Drizzle Studio:
   ```bash
   pnpm drizzle-kit studio
   ```
3. In the `user` table, set `role` to `admin` and `is_activated` to `true` (`1`) for your account.
4. Visit `/admin` to access admin routes and review activation requests.

## 📜 LICENSE

This project is under [MIT License](LICENSE)

---

<p align="center">
   Made with 💚 for people who want to volunteer and make Egypt better.
  <br/>
  <a href="https://tatawwa-egypt.vercel.com" target="_blank">تطوع مصر - Tatawwa Egypt</a>
  <strong>Developed by <a href="https://www.github.com/omarhossam-dev" target="_blank">Omar Hossam</a> 💻</strong>
</p>

