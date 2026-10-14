# Putting the UZNBF site online: Netlify + GoDaddy domain

This guide takes the project from your laptop to a live website at your own
domain. The examples use **uznbf.com**. If your domain is different, use yours
everywhere you see `uznbf.com`.

Time needed: about 45–60 minutes of clicking, plus waiting for the domain to
switch over (usually 10 minutes to a few hours).

---

## How the pieces fit together

| Piece | What it does | Cost |
| --- | --- | --- |
| **GitHub** (`uznbf1` repo) | Stores the code. | Free |
| **Netlify** | Builds the code and runs the website and admin panel. | Free plan (limits are in section 8) |
| **Neon** | The database. It holds news, competitions, members, applications, admin accounts and uploaded photos and PDFs. | Free plan |
| **GoDaddy** | Your domain name. We point it at Netlify. | Already paid |

After setup:

- **Content** (news, competitions, athletes and so on) is added at
  `uznbf.com/admin` and appears on the site immediately. No code or GitHub needed.
- **Code or design changes** are pushed to GitHub, and Netlify rebuilds the site
  automatically in 2–3 minutes.

> **Your laptop data does not move to the live site.** Everything you entered
> while testing on your laptop stays in the laptop's `.data` folder. The live
> site starts with a fresh database, pre-filled with the default content:
> regions, leadership positions, partners and the charter. Add real news in the
> live admin panel.

---

## 1. Create the database (Neon), about 5 minutes

1. Go to **[neon.tech](https://neon.tech)** → **Sign up** → choose **Continue with GitHub**.
2. Create a project:
   - **Project name:** `uznbf`
   - **Postgres version:** leave the default
   - **Cloud provider:** AWS
   - **Region:** **AWS US East 2 (Ohio)**

   **Why Ohio:** Netlify runs the site's server code in Ohio (USA) by
   default. With the database in the same place, every page loads faster. If
   the database were in Europe, every page would wait for a round trip across
   the ocean several times.
3. Click **Create project**.
4. On the project dashboard, click **Connect**. A window shows the
   **connection string**.
   - Turn **Connection pooling OFF** (the toggle in that window). The site
     sets up its own tables automatically the first time it starts, and that
     step needs a direct connection.
   - Click **Copy snippet**. The string looks like this:
     ```
     postgresql://neondb_owner:AbC123xyz@ep-cool-name-123456.us-east-2.aws.neon.tech/neondb?sslmode=require&channel_binding=require
     ```
5. Save it somewhere private, for example a note on your laptop. **This string
   is the password to your whole database.** Never post it in chats, screenshots
   or GitHub.

You don't need to create any tables. The site does that by itself on its first
visit.

---

## 2. Which branch goes live

Netlify publishes the **`production`** branch. Daily work happens on
**`claude/focused-ramanujan-xcpva1`**, which updates the free test site on
Vercel. Approved changes are then moved to `production`. The full workflow
is in **TEST_SITE.md**.

> When this guide was first written, Netlify published
> `claude/focused-ramanujan-xcpva1` directly. If you are setting up a new
> Netlify project, choose `production` instead.

---

## 3. Create the Netlify project, about 15 minutes

Netlify's newer screens call a website a **project**. Older screens and
tutorials call it a **site**. They mean the same thing.

1. Go to **[netlify.com](https://www.netlify.com)** → **Sign up** → **Sign up
   with GitHub**.
2. Click **Add new project** → **Import an existing project** → **GitHub**.
3. GitHub asks you to authorize Netlify. Allow it.
   - If `uznbf1` isn't in the list, click **Configure the Netlify app on
     GitHub** and give it access to the `uznbf1` repository.
4. Select **`saidabduxamidov-creator/uznbf1`**.
5. Fill in the form:
   - **Project name:** `uznbf`. Your temporary address becomes
     `uznbf.netlify.app`. If the name is taken, pick another, such as `uznbf-site`.
   - **Branch to deploy:** `claude/focused-ramanujan-xcpva1`
   - **Build command** and **Publish directory:** leave them as they are.
     They're read automatically from the `netlify.toml` file in the project
     (`npm run build` and `.next`).
6. Click **Add environment variables**. These are the site's private settings,
   just like `.env.local` on your laptop. Add each of these:

   | Key | Value | Notes |
   | --- | --- | --- |
   | `DATABASE_URL` | the Neon string from step 1 | **Required.** Tick "Contains secret values". |
   | `ADMIN_EMAIL` | your real email, e.g. `admin@uznbf.com` | **Required.** Used for the first admin login. |
   | `ADMIN_PASSWORD` | a strong password, at least 10 characters | **Required.** Not `Admin2026test`. Use something only you know. |
   | `NEXT_PUBLIC_SITE_URL` | `https://uznbf.com` | **Required.** Your real domain, with no `/` at the end. Google, link previews and the sitemap use it. |
   | `MEDIA_STORAGE` | `database` | Recommended. Uploaded photos are kept in the database, because Netlify has no permanent disk. The code also does this by itself on Netlify, but setting it removes any doubt. |
   | `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID` | from your Telegram bot | Optional. Sends a Telegram message for every new application. You can add these later. |

   For each variable, keep **Scopes: All scopes** and **Same value for all
   deploy contexts**.

   If you don't see an **Add environment variables** button during import,
   deploy first. Then go to **Project configuration → Environment variables**,
   add them there, and do **Deploys → Trigger deploy → Clear cache and deploy
   project**.
7. Click **Deploy uznbf**. The build log appears and takes about 2–4 minutes.
   When the status says **Published**, the site is live.
8. Open **`https://uznbf.netlify.app`**, or whatever address Netlify shows.
   - The **first** page load can take several seconds while the site creates
     the database tables. After that it's fast.
9. Open **`https://uznbf.netlify.app/admin`** and log in with `ADMIN_EMAIL`
   and `ADMIN_PASSWORD`. The first administrator account is created at this
   moment.

**Quick check before connecting the domain:**

- [ ] The home page opens in UZ, RU and EN.
- [ ] Admin → Yangiliklar → add a test news item **with a photo**, publish it,
      and see it on the site. Then move it to the trash.
- [ ] Send a test application from the membership page and see it in
      Admin → Arizalar.

---

## 4. Connect the GoDaddy domain, about 15 minutes plus waiting

You keep the domain at GoDaddy and only point it at Netlify. This is the safest
option, because it doesn't touch anything else on the domain, such as
company email.

### 4A. In Netlify

1. Open your project → **Domain management** → **Add a domain** (it may say
   **Add a domain you already own**).
2. Type **`uznbf.com`** → **Verify** → **Add domain**.
3. Netlify adds both `uznbf.com` and `www.uznbf.com`. Next to them it shows
   **Awaiting External DNS** or **Pending DNS verification**. That's expected,
   because GoDaddy isn't pointing here yet.
4. Netlify may offer **Set up Netlify DNS**. **Skip it** for now. We'll use
   GoDaddy's DNS as explained below.

### 4B. In GoDaddy

Your domain currently shows GoDaddy's "Coming Soon" page, which comes from
GoDaddy's Website Builder. The steps below point the domain at Netlify
instead. Your GoDaddy email and the domain itself stay untouched.

1. Go to **[godaddy.com](https://www.godaddy.com)** → **Sign in**. You land on
   the **uznbf.com** dashboard (UZNBF, "Customize the Coming Soon page"…).
2. In the left menu, click **Domain**. On the domain page, open the **DNS**
   tab. You'll see a table of **DNS Records** with the columns Type, Name,
   Data (or Value) and TTL.
   - Another way there: your initials (top right) → **My Products** →
     **Domains** → next to uznbf.com, **DNS**.
3. **Turn off forwarding if it's on.** On the same DNS page, open the
   **Forwarding** tab. If a domain or `www` forwarding is listed, delete it.
   If it says there's no forwarding, go on.
4. **Point the main domain (`uznbf.com`) at Netlify.**
   - Find the row **Type = A**, **Name = @**. While the Coming Soon page is
     active, its value shows as **WebsiteBuilder Site** or GoDaddy's own IP
     address.
   - Click the **pencil (Edit)** icon on that row. If GoDaddy warns that the
     domain is connected to Website Builder or that the site will stop
     showing, confirm. That's intended.
   - **Value / Points to:** `75.2.60.5` (Netlify's address).
   - **TTL:** choose **Custom → 600 seconds**, or the shortest option in the
     list (for example "1/2 hour").
   - **Save.**
   - If there are **other** A rows with Name `@`, delete them. There must be
     only one. Also delete any **AAAA** row with Name `@` if one exists.
5. **Point `www.uznbf.com` at Netlify.**
   - Find the row **Type = CNAME**, **Name = www**. By default its value is
     `@` or `uznbf.com`. Click **Edit**.
   - **Value / Points to:** `uznbf.netlify.app`. Use your own Netlify
     address from step 3, **without** `https://`.
   - **TTL:** 600 seconds or the shortest option → **Save.**
   - If there's no `www` row, click **Add New Record** → Type **CNAME** →
     Name **www** → Value as above → **Save**.
6. **Leave everything else as it is:** **NS**, **SOA**, **MX**, **TXT**
   (including `_dmarc`), **SRV**, and the **`_domainconnect`** CNAME. They
   keep the domain and email working.
7. The Coming Soon page and GoDaddy's Website Builder aren't needed any more.
   You don't have to delete them, but don't buy the builder plan.

When you're done, the two important rows look like this:

| Type | Name | Value |
| --- | --- | --- |
| A | @ | `75.2.60.5` |
| CNAME | www | `uznbf.netlify.app` |

### 4C. Wait, then turn on HTTPS

1. DNS changes spread across the internet in **10 minutes to a few hours**,
   and rarely up to 48 hours. To check progress, open
   **[dnschecker.org](https://dnschecker.org)**, type `uznbf.com`, choose
   **A**, and search. Green ticks showing `75.2.60.5` mean it's working.
2. In Netlify → **Domain management**, the "Awaiting External DNS" warnings
   disappear once it has switched over.
3. Scroll to **HTTPS** → **Verify DNS configuration** → **Provision
   certificate**. Netlify gets a free security certificate (the lock icon) from
   Let's Encrypt. It often happens automatically. If it says "waiting for
   DNS", come back later and click it again.
4. Under **Production domains**, open the menu next to `uznbf.com` → **Set as
   primary domain**. `www.uznbf.com` then forwards to `uznbf.com`
   automatically.
5. Open **https://uznbf.com** and **https://uznbf.com/admin**. You're live.

---

## 5. After the domain works

- **Check `NEXT_PUBLIC_SITE_URL`.** It must be exactly `https://uznbf.com`.
  If you ever change it, go to **Deploys → Trigger deploy → Deploy project**.
  Values starting with `NEXT_PUBLIC_` are built into the site, so they only
  take effect after a new deploy.
- **Change the admin password** if you shared it with anyone, via
  Admin → **Mening hisobim**.
- **Add staff accounts** under Admin → **Foydalanuvchilar**. Give each person
  their own login instead of sharing one.
- **Optional:** add the site to
  [Google Search Console](https://search.google.com/search-console) and submit
  `https://uznbf.com/sitemap.xml`, so Google finds all pages faster.

---

## 6. Everyday work once the site is live

**Adding or changing content** means news, competitions, athletes, partners,
leadership, documents and settings:

1. Open `https://uznbf.com/admin` and log in.
2. Make the change and save. It's on the site immediately.

**Changing code, texts in files or design**, the same way as on your laptop:

1. Edit in VS Code and check it locally with `npm run dev`.
2. Push to `claude/focused-ramanujan-xcpva1` and check the change on the
   Vercel test site (see TEST_SITE.md).
3. When it's approved, move it to the `production` branch. Netlify rebuilds
   automatically, and in 2–3 minutes the change is live.
4. Deploys never touch the database, so news, members and photos are always
   kept.

**If a deploy fails, the previous version stays online.** Nothing breaks for
visitors. Open **Deploys**, click the failed deploy, copy the log and send it
to me.

**To undo a bad change:** go to **Deploys**, click an older deploy marked
**Published**, then **Publish deploy**. The site switches back instantly.

---

## 7. Troubleshooting

| What you see | Cause | Fix |
| --- | --- | --- |
| Deploy **Failed** during "Building" | An error in the code | Open the deploy log and send it to me. |
| The site shows an error page (500) | `DATABASE_URL` is missing or wrong | Check it in **Project configuration → Environment variables**, then **Trigger deploy**. Details are in **Logs → Functions**; look for `DATABASE_URL is not set`. |
| The admin login says the first administrator hasn't been created | `ADMIN_EMAIL` / `ADMIN_PASSWORD` are missing | Add both variables and **Trigger deploy**. |
| Can't log into admin (forgot the password, or locked out) | The password lives in the database, so changing the Netlify variables doesn't help | Reset it from your laptop with the command below. |
| uznbf.com shows a GoDaddy "parked" page | The old A record or forwarding is still active, or DNS hasn't switched yet | Recheck 4B and wait. Check with dnschecker.org. |
| The browser says "Not secure" | The certificate isn't issued yet | Netlify → Domain management → HTTPS → **Provision certificate** (after DNS is correct). |
| `www.uznbf.com` works but `uznbf.com` doesn't, or the other way round | One of the two DNS records is wrong | Compare with the table in 4B. |
| A PDF upload fails | The file is too big for Netlify (about 4 MB per upload) | Compress the PDF, for example with ilovepdf.com, and upload again. Photos are resized automatically and aren't affected. |

**Resetting the live admin password from your laptop.** In the project folder,
in the VS Code terminal (Windows PowerShell):

```powershell
$env:DATABASE_URL="postgresql://...your Neon string..."
npm run admin:create -- admin@uznbf.com "NewStrongPassword2026"
Remove-Item Env:DATABASE_URL
```

On macOS or Linux:

```bash
DATABASE_URL="postgresql://...your Neon string..." npm run admin:create -- admin@uznbf.com "NewStrongPassword2026"
```

This connects your laptop to the live database for one command, sets the
password and removes any login lock.

---

## 8. Limits of the free setup (so nothing surprises you)

- **Netlify free plan:** you get a monthly allowance of "credits". Visits use
  a little, and **each production deploy (every push to the live branch) uses
  noticeably more**. That's why changes are tested on Vercel first and only
  approved batches go to `production` (see TEST_SITE.md). Netlify emails you before the allowance runs out.
  The current numbers are on Netlify's pricing page. Adding content in the
  admin panel doesn't use deploys.
- **Uploads:** photos are fine because they're resized automatically. PDFs
  must be about **4 MB or smaller** on Netlify.
- **Neon free plan:** 0.5 GB of database. That holds thousands of news items
  and several hundred photos. After a few minutes without visitors, the
  database "sleeps", and the next visit takes about a second longer.
- **Speed:** the server is in the USA. Visitors in Uzbekistan wait roughly
  0.2–0.4 seconds longer per page than with a server nearby. It's fine for a
  start. Later, a small server in Europe or Uzbekistan (a VPS, about $5–10 a
  month) would be faster. The project runs there without changes (see
  QOLLANMA.md, section 1.4).
- **Backups:** export the member register now and then (Admin → Aʼzolar
  reyestri → export). When real members are in the system, a paid plan or a
  VPS with automatic daily backups is worth it.
