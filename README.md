# ShiftEasy Packers & Movers (Mumbai)

Website for a Mumbai packers and movers business.

| Folder | Stack | Runs on |
|---|---|---|
| `api/` | Laravel 12 (PHP 8.2), MySQL (XAMPP MariaDB) | http://127.0.0.1:8000 |
| `web/` | React 19 + Vite + TypeScript, react-router | http://127.0.0.1:5173 |

## Run locally

1. Start **MySQL** in the XAMPP control panel. It is on port **3307** and the database is `mumbai_movers`.
2. API:
   ```powershell
   cd api
   php artisan migrate --seed   # first time only
   php artisan serve
   ```
3. UI (second terminal):
   ```powershell
   cd web
   npm install                  # first time only
   npm run dev
   ```
4. Open http://127.0.0.1:5173. Vite forwards `/api/*` to Laravel, so CORS isn't needed in development.

The API runs in India time (`APP_TIMEZONE=Asia/Kolkata`). Uploaded logos are served from `api/public/storage`.
On a new machine, run `php artisan storage:link` once.

## Change the brand and contact details

Use **Admin → Settings**. Changes show on the website immediately:
- Logo (PNG/JPG/WEBP, up to 1 MB), company name, short name, tagline
- Callback/phone number, WhatsApp number, contact email, office address, opening hours, GSTIN
- Email alerts: SMTP host, port, security, username, password, from-address and who receives alerts, with a "Send test" button

Saved values live in the `settings` table. Anything not set falls back to `api/config/company.php` and `.env` (`COMPANY_*`).
The SMTP password is stored encrypted with `APP_KEY` and is never sent back to the browser.

## Quote form

The form asks for: full name, mobile, from, to, type of move, home/office size, distance (optional),
car/bike and storage checkboxes, preferred callback time ("Call me now" or a scheduled date and time),
a number captcha, and the consent checkbox. Captchas are single-use and expire after 10 minutes.
A rough price estimate is worked out for the admin team only (rates in `api/config/company.php` → `pricing`). Customers never see it.

## API (`/api/v1`)

| Method | Path | Purpose |
|---|---|---|
| GET | `/settings` | Company info (from admin Settings), move types, home sizes |
| GET | `/services`, `/services/{slug}` | Services |
| GET | `/areas` | Localities used as suggestions in the From/To fields |
| GET | `/testimonials` | Published reviews |
| GET | `/captcha` | New captcha image and key |
| POST | `/quotes` | Save a quote lead (needs the captcha), email the team, return a reference (6 per minute per IP) |
| POST | `/contact` | Save a contact message and email the team (6 per minute per IP) |

Leads are saved in the `quote_requests` and `contact_messages` tables.
Alert emails are sent after the response, so a slow or broken mail server never delays the customer. Failures are written to `storage/logs/laravel.log`.

**Photos:** the Home and About pages use free Unsplash photos listed in `web/src/lib/images.ts`. Replace them with photos of your own crew and trucks when you have them.

## Admin panel

Open http://127.0.0.1:5173/admin. The local login is in `api/.env` under `ADMIN_DEV_EMAIL` / `ADMIN_DEV_PASSWORD`.

| Screen | What you can do |
|---|---|
| Top bar | Blinking red alert "N customers are waiting for a call" (status New with "Call me now", or a scheduled time within 15 minutes). The sidebar badges and the list refresh every 30 seconds, and a pop-up appears when a new lead arrives |
| Dashboard | Totals, new leads not yet called, conversion, booked value, a 14-day chart, pipeline by status |
| Leads | "Waiting for call" tab, filter by status, move type, date or search; each lead shows its callback (Call now / scheduled time); open a lead to call or WhatsApp, change its status, set the final price and add internal notes; export to CSV (Excel-friendly) |
| Settings | Logo, name, callback number, WhatsApp, contact email, address, hours, email alert setup |
| Messages | Contact-form messages, read/unread, reply by call, WhatsApp or email |
| Services | Add, edit, reorder, hide or delete the services shown on the website |
| Testimonials | Add, edit, publish/hide or delete reviews |

Admin accounts:
```powershell
cd api
php artisan admin:create someone@yourcompany.in --name="Your Name"   # asks for a password (min 10 chars)
```
Running it again for an existing email resets that admin's password.

Admin API routes are under `/api/v1/admin/*`. They use Sanctum bearer tokens that expire after 12 hours (`SANCTUM_EXPIRATION`, in minutes). Login is limited to 5 attempts per minute.

**Demo data:** `php artisan db:seed --class=DemoLeadsSeeder` adds 30 fake leads and 2 messages. Remove them with:
```powershell
php artisan tinker --execute="App\Models\QuoteRequest::where('source','demo')->delete(); App\Models\ContactMessage::where('name','like','Demo %')->delete();"
```

## Before going live

- Replace the **sample testimonials** in `api/database/seeders/DatabaseSeeder.php` with real customer reviews, used with the customers' permission.
- In Admin → Settings, upload the logo and enter the real phone, WhatsApp, email, address, hours and GSTIN. Set up email alerts and send a test. Rewrite the About page text.
- Delete the demo leads, create real admin accounts with `php artisan admin:create`, and delete the `admin@shifteasy.test` user and the `ADMIN_DEV_*` lines in `.env`.
- Set `APP_ENV=production`, `APP_DEBUG=false`, and set `FRONTEND_URL` to the live website so links in alert emails point to the right admin panel.
- Build the UI with `npm run build` and serve `web/dist`. Set `VITE_API_URL` if the API runs on another domain, and allow that origin in Laravel CORS.
