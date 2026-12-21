# GharShift search and listings checklist

## Release and measure

- [ ] Sign in as a super admin and choose [Deploy now](https://gharshift.in/admin/deploy) after the GitHub build succeeds. The deployment runs migrations. In [SEO](https://gharshift.in/admin/seo), expect 12 locations, 7 intercity routes and 35 URLs with eight active services. An existing draft with the same address stays a draft.
- [ ] Check [Single Item Shifting](https://gharshift.in/services/single-item-shifting) on a phone. The form should select A Few Items. Check the call link and confirm the new URL is in the sitemap.
- [ ] Under **Google**, run **Check public files**. Check the [live sitemap](https://gharshift.in/sitemap.xml) and the [last read date in Search Console](https://search.google.com/search-console/sitemaps?resource_id=sc-domain%3Agharshift.in). Google may still be processing the earlier version. Keep the DNS verification record in place.
- [ ] In [Page indexing](https://search.google.com/search-console/index?resource_id=sc-domain%3Agharshift.in), filter by the submitted sitemap and review excluded pages. For individual URLs use URL Inspection. The Live test shows whether Google can access the page. The Google Index tab shows its last known index status.
- [ ] In [Performance](https://search.google.com/search-console/performance/search-analytics?resource_id=sc-domain%3Agharshift.in), compare 28-day periods for India. Look at impressions, clicks, search terms, landing pages and quote requests. Separate brand searches from service searches. Check mobile field data in Core Web Vitals when enough visits have accumulated.

## Optional read-only admin reports

1. Confirm that the existing service account is listed and enabled in [Google Cloud](https://console.cloud.google.com/iam-admin/serviceaccounts?project=gharshift-seo). Copy its current email directly from that row. If the address is rejected, confirm the project and account status before retrying.
2. In [Search Console permissions](https://search.google.com/search-console/users?resource_id=sc-domain%3Agharshift.in), add the account as Restricted. In [Google Analytics](https://analytics.google.com/), go to Admin → Property access management and grant Viewer on the GharShift property. Leave notification emails off.
3. Configure `GOOGLE_REPORTS_CREDENTIALS` on the server using the full path to the service account JSON outside the public web directory and repository. Keep the file private. Refresh the Laravel configuration cache after the change. Never share the key in chat or screenshots.
4. In **SEO → Google**, choose **Check sitemap URLs**. The [URL Inspection API](https://developers.google.com/webmaster-tools/v1/urlInspection.index/inspect) returns Google's last known status. Results are cached for 15 minutes. Missing permissions, quota limits and unavailable data are separate from an exclusion. Use **Compare 28-day periods** to check tracked searches. Saving a term only adds it to the report.

## Local presence

- [ ] Check the existing [Google Business Profile](https://business.google.com/). Complete the [verification steps Google offers](https://support.google.com/business/answer/7107242). Do not create a second profile while the first is pending. Use a service area if customers cannot visit a staffed, signed office. Verify the actual entrance pin before publishing directions.
- [ ] Confirm the business name, service areas of Mumbai, Thane and Navi Mumbai, phone +91 8928086302, hours and website https://gharshift.in/ on each listing. Use original photos of your team, vehicle and packing work with permission.
- [ ] Save the public Maps URL and [review link](https://support.google.com/business/answer/3474122) in **SEO → Local listings**. Ask every genuine customer for honest feedback after a completed move. Do not offer incentives.
- [ ] Check [Justdial](https://www.justdial.com/Free-Listing) and [Bing Places](https://www.bing.com/forbusiness/) for existing profiles before registering. Complete their owner verification and save the published links in the admin panel.
- [ ] Review the [Secunderabad directory entry](https://www.transport10.com/IN/Secunderabad/509975138866071/Ghar-Shift-Packers-And-Movers). It links to www.gharshift.in and lists a different phone number. If unrelated, use the [directory contact option](https://www.transport10.com/contact/509975138866071) to request removal of the website link only. Do not claim another business.
- [ ] Ask real property managers, business parks or housing societies you have worked with about their supplier directory. Record the public link only after checking it.

### Directory correction request

> I manage gharshift.in for GharShift Packers & Movers in Mumbai. The Secunderabad entry numbered 509975138866071 lists our domain alongside a different contact number. Please check the association and remove our website link if it was added in error. We are not requesting ownership of the listing.

### Customer review request

> Thank you for choosing GharShift. Would you share an honest review of your move? Your feedback helps us improve. [Insert your Google review link]

### Partner request

> Thank you for coordinating our recent move at [property]. If you maintain a directory of movers for residents or tenants, would you consider including GharShift? Our service areas and enquiry form are at https://gharshift.in/locations.
