# Imagination Beyond Boundaries

The website for artist **Prasenjit Mazumder**: a gallery of his works, a page about him, and a contact form for buyers.

## What the site does

- **Gallery.** Each work has its own page with a Like button, a Share button (WhatsApp, Facebook, X, copy link, or the phone's own share menu) and an "Enquire about this piece" button.
- **Admin page at `/admin`.** Sign in with your password to upload new photos whenever you like, add a title, size, price and description, mark a work as sold, edit it, or remove it. Big phone photos are made smaller automatically before they upload.
- **Contact page.** Visitors leave their name, email, phone, city, what they're interested in (buying, a commission, an exhibition) and which artwork. Each enquiry is emailed to you, and a copy is saved on the admin page.

## Deploy on Vercel (about 15 minutes, once)

### 1. Put the code on Vercel
**Easiest:** create a free GitHub account and a new repository called `imaginationbeyondboundaries`. Click **Add file › Upload files**, drag in everything inside this folder (not `node_modules`), and commit.
Then on vercel.com: **Add New › Project**, import that repository, keep the project name `imaginationbeyondboundaries`, and click **Deploy**.
Your site will be at `https://imaginationbeyondboundaries.vercel.app`, if that name is free.

*(Or, if you have Node.js installed: open this folder in a terminal and run `npx vercel`.)*

### 2. Add storage, for photos and likes
In your project on Vercel, open the **Storage** tab:
1. **Create Database › Blob**, then connect it to the project. This holds the photos.
2. **Create Database › Upstash for Redis** (the free plan is enough), then connect it to the project. This holds the artwork details, likes and saved enquiries.

Vercel adds the keys these need for you.

### 3. Set up email for the contact form
1. Sign up at **resend.com**, *using the email address where you want enquiries to arrive*.
2. Go to **API Keys › Create API Key** and copy the key.

Resend's free test sender can only send to the address you signed up with. To send to a different address, or from your own domain, verify a domain in Resend and set `RESEND_FROM` (see below).

### 4. Add your settings
In Vercel, open **Settings › Environment Variables** and add:

| Name | Value |
|---|---|
| `ADMIN_PASSWORD` | a password you choose, for `/admin` |
| `CONTACT_EMAIL` | the email that should receive enquiries (you can list several, separated by commas) |
| `RESEND_API_KEY` | the key from Resend |
| `RESEND_FROM` *(optional)* | e.g. `Prasenjit Mazumder <hello@yourdomain.com>`, once your domain is verified |

Then go to **Deployments**, open the menu (⋯) on the latest deployment and choose **Redeploy**.

### 5. Start using it
- Go to `https://<your-site>/admin`, sign in, and rename the three starter works (Untitled I, II, III) or upload new ones.
- Send yourself a test message from the Contact page.
- Optional: connect your own domain under **Settings › Domains**.

## Making changes later
- **Photos and artwork details:** use `/admin`. No code needed.
- **Words on the About page:** edit `app/about/page.tsx`.
- **Portrait photo:** replace `public/prasenjit.jpg`.
- **Colours:** change the values at the top of `app/globals.css`.
