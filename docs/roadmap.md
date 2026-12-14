# Roadmap

## Core

1. connect Turso.js via Drizzle ORM
2. add tables in DB
3. implement secured auth page for login/signup 
4. email verification sent by my mail
5. add new event page
6. homepage
7. dashboard page for organizers
8. connect image uploads service with the project 

## pages

- `/` website homepage
- `/` organizers dashboard
- `/events` all events
- `/events/new` new event
- `/events/$id` event page
- `/organizers` organizer profiles
- `/organizers/$id` organizer profile id
- `/login` 
  - email
  - password
- `/signup`:
  - name
  - age
  - email
  - password
  - social links
then click on "طلب انشاء حساب" then redirects to `/email-verify` page which will send OTP to email to verify the email then if the code is correct redirects to `/settings` page shows either the account is activiated or not.
- `/settings`:
  - website theme
  - is account activated or not
  - log out
  - request delete account
  - request change email
  - change password

**the user can add new event ONLY if his account is verified.**

### admin

- `/` dashboard page for admin... auto redirects 
- `/admin/requests/${id}` requests sent by new registered organizers to activate their account
- `/admin/organizers` table shows all organizers with all thier data