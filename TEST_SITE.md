# How updates work: test on Vercel, publish on Netlify

Every change is checked on a free **test site** first. The real site
(**uznbf.com**) only updates when you approve a batch of changes. That keeps
Netlify within its credits: each update of the real site costs credits, while
test updates are free.

| | Test site | Real site |
| --- | --- | --- |
| Hosting | Vercel (free) | Netlify (Personal plan) |
| Git branch | `claude/focused-ramanujan-xcpva1` | `production` |
| Database | Neon branch **test**, a copy of the real data | Neon main database |
| Updates | Automatically after every change I push | Only when you say "publish" |
| Search engines | Hidden; shows a red **TEST SITE** badge | Visible |

> Anything you change in the **test site's admin panel** stays on the test site.
> Real content (news, competitions, members) is always entered at
> **uznbf.com/admin**.

---

## 1. Netlify: publish only the `production` branch (5 minutes)

1. Open the red banner and click **Upgrade team**, then choose **Personal**.
2. Go to **Project configuration → Build & deploy → Continuous deployment →
   Branches and deploy contexts → Configure**:
   - **Production branch:** `production`
   - **Branch deploys:** *Deploy only the production branch*
   - **Deploy Previews:** *Don't deploy pull requests*
   - Click **Save**.
3. Go to **Deploys → Trigger deploy → Deploy site**. After about 3 minutes,
   uznbf.com shows the latest version.

## 2. Neon: a copy of the database for testing (3 minutes)

1. In Neon, open the UZNBF project and go to **Branches → New branch**.
2. Name: `test`. Parent: the main branch (`main` or `production`). Click
   **Create**.
3. Click **Connect**, choose the **test** branch, and copy the connection
   string (it starts with `postgresql://`). You need it in step 3.

## 3. Vercel: the test site (10 minutes)

1. Go to **vercel.com**, choose **Sign up → Continue with GitHub**, and use the
   GitHub account that owns the `uznbf1` repository. Choose the free
   **Hobby** plan.
2. Click **Add New → Project** and **Import** `uznbf1`. If it isn't listed,
   click *Adjust GitHub App Permissions* and allow access to it.
3. Leave the build settings as they are (Next.js is detected). Open
   **Environment Variables** and add:

   | Name | Value |
   | --- | --- |
   | `DATABASE_URL` | the **test** branch connection string from Neon |
   | `ADMIN_EMAIL` | same as on Netlify |
   | `ADMIN_PASSWORD` | same as on Netlify |
   | `MEDIA_STORAGE` | `database` |
   | `SITE_ENV` | `test` |

4. Click **Deploy**. The first attempt may be skipped (it tries the old
   default branch). That's expected.
5. Open **Settings → Environments → Production → Branch Tracking** (in some
   accounts: **Settings → Git → Production Branch**). Set it to
   `claude/focused-ramanujan-xcpva1` and save.
6. Go to **Deployments**, open the latest one, then **⋯ → Redeploy**. When
   it's ready, the test site's address is shown at the top (for example
   `uznbf1.vercel.app`).
7. Add one more variable, `NEXT_PUBLIC_SITE_URL` = that address (for example
   `https://uznbf1.vercel.app`), then redeploy once more.

## 4. Everyday work

1. You ask for a change. I make it and push it to
   `claude/focused-ramanujan-xcpva1`.
2. The **test site** updates by itself in about 2 minutes. You check it on a
   computer and a phone.
3. When you're happy, tell me **"publish"**. I move the approved changes to
   `production`, and Netlify updates **uznbf.com** in about 3 minutes.

Group several approved changes into one publish. On the Personal plan that's
plenty; on the free plan, keep it to a few publishes a month.

**If a published version has a problem:** in Netlify, open **Deploys**, click
the previous **Published** deploy, then **Publish deploy**. The site switches
back instantly. Rolling back doesn't cost credits.

**To refresh the test data** (for example after adding real news), go to
Neon → Branches → **test** → **Reset from parent**. The test site then has
fresh copies of the real content.
