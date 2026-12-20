# GharShift ka Google setup

## 1. Live website check karein

GitHub Actions mein **Build deploy branch** successful hone ke baad cPanel ya configured super-admin deployment se nayi build live hoti hai. [Admin SEO](https://gharshift.in/admin/seo) mein **Google → Check public files** chalayein. Production par ye teen cheezein check karein.

- [Homepage](https://gharshift.in/) ke title mein GharShift ho. Phone, WhatsApp aur callback form bhi check karein.
- [Sitemap](https://gharshift.in/sitemap.xml) mein XML aur public URLs hon. Agar homepage ya ShiftEasy dikhe toh deployment aur Apache rules check karein.
- [Robots file](https://gharshift.in/robots.txt) mein sitemap ka URL ho.

**Admin → Deploy → Deploy now** se migration chalegi. **Admin → SEO** mein 12 live locations, 7 live routes aur 34 sitemap URLs check karein. Chembur ki existing listing preserve hoti hai. Agar koi original draft badla gaya hai toh use review karke publish karein. Baaki confirmed drafts automatically publish ho jaate hain.

## 2. Search Console mein website verify karein

1. [Search Console](https://search.google.com/search-console?resource_id=sc-domain%3Agharshift.in) mein domain property pehle se verified hai. DNS TXT record rehne dein. HTML verification field khaali rakhein.
2. [Sitemaps](https://search.google.com/search-console/sitemaps?resource_id=sc-domain%3Agharshift.in) mein submitted sitemap ka last read check karein. **URL inspection** mein [Home Shifting](https://gharshift.in/services/home-shifting) aur [Mumbai to Pune](https://gharshift.in/routes/mumbai-to-pune) check karein.
3. [Performance](https://search.google.com/search-console/performance/search-analytics?resource_id=sc-domain%3Agharshift.in) mein searches aur impressions dekhein. Sirf admin panel mein reports chahiye toh [server setup](../README.md#optional-google-setup) follow karein.

## 3. Google Maps aur Business Profile

[Google Business Profile](https://business.google.com/) verification abhi pending hai. Isi profile ka status check karein. Verification ke baad public Maps link, check date aur Google review link **Admin → SEO → Local listings** mein save karein. Status **Live, checked by us** select karne ke baad review message mein saved link aa jayega.

| Field | GharShift details |
|---|---|
| Business name | GharShift Packers & Movers, agar branding par yahi naam hai |
| Primary category | Removals company |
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
