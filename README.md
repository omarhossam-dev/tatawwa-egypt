# Tatawwa Egypt 💚🇪🇬

## ❓ Problem 

People online get confused because they don't know how to start volunteering or how to find verified pages who share events so they either forget about volunteering 😢 or they get scamed ⚠ but only minority who knows how to find events..

## 🌟 Solution

**Tatawwa Egypt 🇪🇬**

This website solves the problem by giving organizers a space to share thier events for free so people can volunteer 😊

### 🤔 How it works?

#### 👥 People

- Open the website 👆
- Filter events you want to join 🚪
- Go the event you want 🚶‍♀️

That's it. Free. Simple. 😊

*no pressure to go 💜 + all organizers are verified 🛡*

#### 🧑 Organizer 

- Create an account using Email/Password or sign with Google 🆓
- Share your name, contact numbers, address (if organization) & social links so we verify it 🛡 
- Share your events online for the public - Done! ✅
- Share your achievements with us so we celebrate with you and be happy 🎉

No hidden payments. You can choose to share your WhatsApp so people can send you messages.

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

1. Run `pnpm dev` and sign up for an account via `/signup`.
2. Open Drizzle Studio:
   ```bash
   pnpm drizzle-kit studio
   ```
3. In the `user` table, set `role` to `admin` and `is_activated` to `true` (`1`) for your account.
4. Visit `/admin` to access admin routes and review activation requests.

## 💚 Contributing

**This project is not open for collaboration at the moment because I'm developing it for a competition.**

In the meantime, you are free to open issues or suggest new features 😊

## 📜 LICENSE

This project is under [MIT License](LICENSE)
