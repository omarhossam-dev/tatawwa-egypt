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
- `/profile` organizer profiles
- `/profile/$id` organizer profile id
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

## how it works

1. user opens his profile page
2. clicks "new event" redirects to `/events/new`
3. title, description, date, time, images Before (max: 3), volunteer type (e.g. planting, cleaning etc..), essentials (people bring with them), address, maxNum (*auto set to null*)
4. when event is done... user opens this event and fill in:
  - number of attendance
  - images after
  - additional notes *optional*

### notes

- each event should have updatedAt as we will connect **Telegram Bot** on each update so visitors can follow events on Telegram for free 😊 
- **auto compress images sizes on production so we don't exceed the limit on ImageKit!**
- **we will use these numbers/images as proff later in /stats page!**

## Scenario

I'm a visitor who wants to volunteer.

1. open `/events` page
2. search for an event that matches me
3. click on the event to see all details
4. can follow the event with Telegram bot so he stays updated with event updates
5. when event is done, the organizer has to fill the details as above

### event card

1. organizer name
2. his image in circle
3. 1 image as cover before volunteering
4. details section
  - title
  - short desc
  - date
  - "view event" link
