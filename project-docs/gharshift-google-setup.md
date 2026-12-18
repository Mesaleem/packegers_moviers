# GharShift ka Google setup

## 1. Live website check karein

GitHub Actions mein **Build deploy branch** successful hone ke baad cPanel ya configured super-admin deployment se nayi build live hoti hai. [Admin SEO](https://gharshift.in/admin/seo) mein **Google → Check public files** chalayein. Production par ye teen cheezein check karein.

- [Homepage](https://gharshift.in/) ke title mein GharShift ho. Phone, WhatsApp aur callback form bhi check karein.
- [Sitemap](https://gharshift.in/sitemap.xml) mein XML aur public URLs hon. Agar homepage ya ShiftEasy dikhe toh deployment aur Apache rules check karein.
- [Robots file](https://gharshift.in/robots.txt) mein sitemap ka URL ho.

**Locations** aur **City routes** mein har draft ka description aur coverage padh kar publish karein. Published URL ko sitemap mein check karein.

## 2. Search Console mein website verify karein

1. Business ke Google account se [Search Console](https://search.google.com/search-console/welcome) kholein. **URL prefix** mein `https://gharshift.in/` daalein.
2. **HTML tag** select karke verification meta tag copy karein. **Admin → SEO → Google** mein URL-prefix property select karein aur tag **HTML verification token** mein paste karke save karein.
3. **Check public files** dobara chalayein. Google mein **Verify** karein. Verification ke baad bhi tag rehne dein. Domain property ke liye DNS verification chahiye. [Google verification guide](https://support.google.com/webmasters/answer/9008080)
4. Search Console mein **Sitemaps** se `https://gharshift.in/sitemap.xml` submit karein. **URL inspection** mein homepage, [Home Shifting](https://gharshift.in/services/home-shifting) aur ek published route check karein. [Google sitemap guide](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap)
5. **Performance → Search results** mein do 28-day periods compare karein. Admin se report chahiye toh [server setup](../README.md#optional-google-setup) follow karein. Google ki average position query, location aur device ke saath badalti hai. [Performance report](https://support.google.com/webmasters/answer/7576553)

## 3. Google Maps aur Business Profile

Pehle Google Maps par business name aur phone se existing profile dhoondhein. Listing mile toh uski ownership claim karein. Warna [Google Business Profile](https://business.google.com/) par actual business details se profile banayein aur Google ke diye verification steps complete karein. [Google setup guide](https://support.google.com/business/answer/7039811)

| Field | GharShift details |
|---|---|
| Business name | GharShift Packers & Movers, agar branding par yahi naam hai |
| Primary category | Moving company, agar available aur relevant ho |
| Phone aur WhatsApp | +91 8928086302 |
| Public email | support@gharshift.in |
| Website | https://gharshift.in/ |
| Hours | Open 24 hours, Monday to Sunday |
| Service areas | Mumbai, Thane, Navi Mumbai |

Agar customers office visit nahi karte toh service-area business select karein aur public address hide rakhein. Verification ke liye Google ko sahi business information dein. Har area ke liye alag duplicate profile na banayein. [Google service-area rules](https://support.google.com/business/answer/9157481)

Profile ke liye **Admin → SEO → Local listings** se description copy karke actual services ke hisaab se review karein. Apni team aur packing work ki asli photos use karein. Customer ki permission ke bina unka address, documents ya face share na karein.

## 4. Genuine reviews aur local listings

- Verified profile se [Google review link](https://support.google.com/business/answer/3474122) copy karein. Completed moves ke baad customers se honest feedback maangein. Rating ke badle discount ya gift offer na karein.
- [Justdial](https://www.justdial.com/Free-Listing) aur [Bing Places](https://www.bing.com/forbusiness/) par pehle existing listing check karein. Business details consistent rakhein. Verification khud complete karein.
- Jin housing societies, property managers ya relocation partners ke saath actual kaam kiya hai, unki useful vendor directory mein listing request kar sakte hain. [Google link spam policy](https://developers.google.com/search/docs/essentials/spam-policies#link-spam)
- **Local listings** mein public URL, status aur last check date save karein. Record save karne se koi external listing publish nahi hoti.

## 5. Har mahine kya measure karein

Search Console mein clicks, impressions aur average position dekhein. Google Business Profile mein calls aur website clicks dekhein. Admin leads mein genuine quote requests se compare karein. Jis query ke impressions aate hain lekin clicks kam hain, uska landing page aur title pehle review karein. [Google local ranking guide](https://support.google.com/business/answer/7091)
