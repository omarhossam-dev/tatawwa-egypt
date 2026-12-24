## New Event

We'll split /events/new into 3 tiny, easy-to-follow pieces:

1. `app/actions/events.ts` — Server Action to safely save the new event (always re-checking activation on the server).
2. `app/events/new/NewEventFormClient.tsx` — Client form that handles picking up to 3 Before images, compressing them in the browser, uploading them to `/api/upload`, and showing a preview.
3. `app/events/new/page.tsx` — Server wrapper protected by `requireActivatedOrganizer()` inside `<Suspense>`.