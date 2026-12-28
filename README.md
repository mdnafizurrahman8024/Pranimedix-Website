# PraniMedix website

The brand site for PraniMedix and its apps, in Bangla (`/`) and English (`/en/`). Plain HTML, CSS and a little JavaScript: no packages and no secrets.

- `npm run dev` previews it at http://localhost:5190, `npm test` builds it and checks every link, image and language pair
- Text of every page: `src/pages.mjs` (Bangla and English side by side)
- News, activities and app updates: written at `/admin/` (Google sign-in, pranimedix@gmail.com only) and read live by `src/posts.js`. The rules live in the database: `202612280002_site_posts.sql` in the PoultryMedix repository
- The apps are managed at `/admin/` too: trainings, workshops and courses with their registrations, and notices (`src/admin-apps.js`). The web and Android apps read the same database, so a change shows in both. Every change is kept in "বদলের রেকর্ড". Database: `202701030001_training_events.sql` and `202701040001_admin_notices_and_log.sql` in the PoultryMedix repository. `src/training-rules.js` is a copy of the app's `trainingEvents.js`: copy it again when that file changes
- Payments, bookings, the receiving numbers and the fee: `src/admin-payments.js`. Database: `202701050001_payment_approval.sql` in the PoultryMedix repository; the emails come from the academy's `/api/review-alert`
- The panel can be installed on a phone (Chrome menu → Install app, or Share → Add to Home Screen on iPhone); its name and icons are in `build.mjs`
- Feedback: visitors write at `/reviews/` without an account (`src/reviews.js`), and the home page shows the newest comments. Abuse, links and phone numbers wait in the "মতামত" tab of `/admin/`. A review can have a district and one picture; each browser keeps one review, which its writer can change or delete. Pictures appear at once; take down bad ones in the same tab. Rules, limits and the email alert: `202701020001_site_reviews.sql` and `202701020002_site_review_photo_place_edit.sql` in the PoultryMedix repository; the email is sent by the academy's `/api/review-alert`
- `src/updates.mjs` holds the first entries, shown while the database answers or if it cannot, and the "What comes next" list
- Links, email and app addresses: `site.config.mjs`. Fill `poultryWebApp` / `poultryAndroid` when the app is public and the buttons appear
- Logo changed? `python tools/make_brand_images.py "../LOGO" public/img`
- Courses, seminars and news: read live from Zun Synthesis Academy (`src/academy.js`). To show an item here, write "PraniMedix" or an app name in its text in the academy admin
- Hosting: `render.yaml` (free static site on Render, published only with "Manual Deploy")

## License

The code is under the [MIT License](LICENSE). The PraniMedix, PoultryMedix, LivestockMedix, PetMedix and FishMedix names and logos, the photos of people, the screenshots and the text of the pages are not part of that license: please ask before using them (pranimedix@gmail.com).
