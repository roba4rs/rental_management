# Progress

## Done
- **Phase 1, repo and deploy:** app shell, navigation, routes. Live at rentalmanagement-one.vercel.app.
- **Phase 2, database design:** companies, users, customers, items, rentals, rental_items, payments.
- **Phase 3, Supabase:** migrations 0001 and 0002, row level security, login and logout, R2 uploads with signed links, daily keep-alive, 5 sample items. Checked: a second shop sees none of the first shop's items.

## Notes
- Deploys run from the `main` branch.
- New sign-ups are off. Accounts are created by hand in Supabase.
- Migrations are run by hand in the Supabase SQL Editor.
- `api/` does not run with `npm run dev`; test uploads on the live site.
- "Test Shop" and "Second Shop" are test data.

## To clean up
- Remove the "Offline-ready mockup" label.
- Use Arial with Noto Sans Ethiopic (still Inter).
- Take the shop name from the database (shell still shows the mockup's).
- Remove the temporary upload test in Settings when items have photos.
- Remove Vite template files (`src/App.css`, `src/assets/`, README).
- Add `mockup.html` and `bill-layout.html` to `docs/`.

## Open rules (settle when reached)
Fees, deposit and discounts, calendar, internet reliability, own events, overdue stock, partial returns, damaged pieces, price changes, item codes, what "income" means.

## Next
Phase 4: new rental (customer, items, payment, stock check).
