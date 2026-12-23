# GharShift Packers & Movers (Mumbai)

Website for a Mumbai packers and movers business.

| Folder | Stack | Runs on |
|---|---|---|
| `api/` | Laravel 12 (PHP 8.2), MySQL (XAMPP MariaDB) | http://127.0.0.1:8000 |
| `web/` | React 19 + Vite + TypeScript, react-router | http://127.0.0.1:5173 |

## Search and deployment

The production site uses https://gharshift.in as the preferred public domain.
Laravel reads the built Vite template and serves a short HTML version of each public page with its title, canonical URL and structured data. React mounts the interactive page. Static metadata lives in `api/resources/seo/pages.json`. Admin service edits update both service pages and `/sitemap.xml` on the next request.

Build from the repository root with `npm --prefix web ci` and `npm --prefix web run build`. With PHP 8.2+ and Composer dependencies installed, run `vendor/bin/phpunit` from `api/` using the test SQLite database. The Vite dev server proxies the API and sitemap. To inspect the initial HTML, request Laravel directly after building.

Deploy both the API and web build through the existing deploy branch and cPanel script. The script stores the original root Apache rules in `~/.gharshift/htaccess.original` on first deployment and maintains a marked block in `public_html/.htaccess`. The API must use PHP 8.2+ and Apache must allow rewrite rules. A static upload of `web/dist` alone omits the dynamic pages and sitemap.

- In Admin Settings verify +91 8928086302 for calls and WhatsApp, support@gharshift.in for public enquiries, and Open 24/7. The contact migration replaces legacy samples while preserving custom values. The public address and map can stay empty for this service-area business. Public contact fields are independent of mail delivery settings. Verify the callback form and message inbox before promoting the site.
- After deployment, check that the www homepage redirects once to the primary hostname, the sitemap returns XML and a missing page returns 404. Check a service URL in Search Console URL Inspection and submit the sitemap there.

## SEO dashboard

Run `php artisan migrate` on the existing database when deploying. The deployment script does this already. Only super admins can open **Admin → SEO** at `/admin/seo` or use its management API.

- **Page SEO** edits the search title and description for core pages and active services. Empty fields restore defaults. The preview is illustrative. The sitemap count reports eligible URLs, not indexed URLs.
- **Locations** and **City routes** save as drafts by default. Publish only routes and areas you actually serve. Separate paragraphs with a blank line. Start a section with `## Heading` on its own line and review it under **Preview page content**. Publishing adds the page to the sitemap and the relevant directory at `/locations` or `/routes`. The route directory and its footer link appear with the first published route. The slug locks on first publication. Unpublishing removes the URL and returns 404. Delete only after unpublishing.
- **Google** is available to super admins. The measurement ID and verification token are public identifiers. Do not enter private keys in this panel.

### Coverage pages

Deployment imports eight local pages and seven routes from `api/database/seeders/data/coverage.json`. The December 20 migration publishes only confirmed pages that still match their original drafts. It preserves editor changes, deleted entries, previously published pages and custom drafts. A further migration adds Kurla, Ghatkopar, Sion and BKC unless their slugs already exist. With 12 locations, seven routes and seven active services, the sitemap lists 34 URLs including both directories. Use **Admin → SEO** to inspect counts and manage any later changes.

The search migration selects the DNS domain property for the previously unconfigured panel, fills unused tracking slots up to 20, records the pending Google listing and fills missing metadata for four existing services. Existing custom page metadata, analytics IDs and verified listings are retained. The changes apply inside GharShift. Google and directory accounts still require their own verification.

| Search topic | Destination |
|---|---|
| Mumbai packers and movers | `/` |
| Home shifting, office moves, intercity moves, vehicle transport, packing, storage and international relocation | Corresponding `/services/{slug}` page, with questions from `api/resources/seo/service-questions.json` |
| Pickup neighbourhoods | `/locations` groups active service areas by zone, even when all detailed pages are drafts. Each area opens a prefilled quote form. |
| Moving in Andheri, Powai, Thane West, Navi Mumbai, Borivali, Bandra, Dadar or Chembur | `/locations/{slug}` |
| From Mumbai to Pune, Bengaluru, Hyderabad, Delhi NCR, Ahmedabad, Nashik or Goa | `/routes/mumbai-to-{destination}` |

The default service area data contains 43 pickups across six zones. The public directory uses the active database records at request time. Check the directory after deployment. Avoid reseeding an existing business database to import the drafts. The home and service pages link to a selection of published pages and their directories. Coverage pages link back to relevant active services.

### Mobile performance and local search

- The initial HTML and React both describe GharShift as a moving company serving Mumbai, Thane and Navi Mumbai. Active pickup locations are included. Add an office pin only for a real customer-facing location. The structured business hours follow the 24/7 setting and are omitted for free-form schedules.
- Check the homepage and a service URL in a fresh mobile browser with the Network panel open. On a direct Laravel page load, quote options, services, pickup areas and SEO details arrive with the HTML. Captcha and homepage reviews load separately. A standalone Vite session fetches missing data from the API.
- Vite bundles the Latin Archivo and IBM Plex Mono fonts. The font licences ship in `web/public/`. After deployment, check that hashed assets under `/assets/` have long-lived cache headers, that HTML stays fresh, and that the web server compresses text responses.
- Check the public business profile against the website, using the same contact details and real service areas. Test the live homepage and service URLs on mobile with [PageSpeed Insights](https://pagespeed.web.dev/). Review field results in Search Console when available.

### Search titles and sharing

- Default search titles for the charges, single item, locations and routes pages are in `SeoCatalog::TITLES`. A title saved in **Admin → SEO** wins.
- `/sitemap.xml` gives `lastmod` for services and coverage pages from their last edit. Pages built from files have no date.
- Shared links show `web/public/gharshift-share.jpg` (1200×630). Replace that file if the brand changes.
- Uploaded logos are resized to 256px when PHP has GD. A migration does this once for the existing logo and keeps the original file.
- End the office address with its six-digit PIN code so the city and state can be added to the structured data.

### Google and local listings

Follow the [owner setup guide in Hinglish](project-docs/gharshift-google-setup.md) after deployment. Super admins can use **Admin → SEO → Google** to check the current site's public files, paste a verification tag, and track up to 30 exact web search queries. The report compares adjacent 28-day intervals using Pacific dates and shows the sitemap status from Search Console. A blank result means the query was absent or the report was unavailable. Public file checks do not prove indexing. Check sitemap URLs uses the read-only URL Inspection API to show Google’s last known index status. It never requests indexing.

**Local listings** provides business details, sample copy and a manual register for directories and genuine partners. Verify each external page before marking it live. Records and tracked terms remain private to super admins.

### Optional Google setup

1. For a [Search Console URL-prefix property](https://support.google.com/webmasters/answer/9008080), enter the HTML tag's content value, save, then verify the homepage in Google. For `sc-domain:gharshift.in`, verify by DNS and select the domain property in the panel. Submit `https://gharshift.in/sitemap.xml` after deployment.
2. To enable GA4 on public pages, enter the web stream measurement ID. Visitors can allow or decline and revisit their choice in the footer. The site sends page views, phone and WhatsApp clicks, successful quotes (`generate_lead`) and message submissions (`contact_submit`). After opt-in it also loads the local web-vitals module. The `web_vital` event includes `metric_name` (LCP, CLS or INP), `metric_value` (milliseconds for LCP and INP, unitless for CLS) and `metric_rating`. Metrics describe the full document visit and use its landing path without query parameters. Turn off automatic enhanced measurement in that stream to avoid duplicate browser-history page views and automatic form tracking. Check [GA4 page views](https://developers.google.com/analytics/devguides/collection/ga4/views) and Realtime after setup.
3. For reports, enable the Search Console API and Analytics Data API in a Google Cloud project. Grant the service account read access to the selected Search Console property and Viewer access to the GA4 property. Store the service account JSON outside the repository and public web root, readable only by the application user. In the server's `.env`, set `GOOGLE_REPORTS_CREDENTIALS` to its absolute path, then refresh Laravel's configuration cache. Enter the numeric GA4 property ID in the panel.
4. **Load reports** retrieves the top ten queries and aggregate GA4 metrics for a 28-day window ending three days ago. Reports are cached for 15 minutes. Analytics collection and reporting can be enabled independently.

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
