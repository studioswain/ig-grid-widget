# Instagram Grid Preview for Notion

This widget shows a brand's planned posts from your Notion content database as an Instagram-style grid. You can embed it in any Notion page.

**What it does**
- Shows a 3-column grid (4:5 posts) with pinned posts first, then newest Post Date at the top left
- Has a **Reels** tab and a **Stories** row
- Shows **✓ Approved** and **Feedback** badges, based on each post's Status and Feedback in Notion
- Lets you click a post to see it full size, swipe through carousels, play videos and read the caption and feedback
- Has a **Pillars** button that colours each post by content pillar, so you can check the feed's balance
- Has a light and dark mode
- **Edit link only:** drag-and-drop reordering that saves new Post Dates to Notion

There are two kinds of link:

| Link | Who it's for | What it can do |
|---|---|---|
| `https://YOUR-SITE.vercel.app/?key=YOUR_EDIT_KEY` | You | Drag to reorder |
| `https://YOUR-SITE.vercel.app/` | Your client | View only |

---

## Setup (about 15 minutes, no coding)

### 1. Get the Notion database ready
Use the **Content Planner** database. It lives inside your **My Content Calendar** page. Keep these column names exactly as they are:
`Post`, `Post Date`, `Format` (Post / Carousel / Reel / Story), `Status`, `Content Pillar`, `Media`, `Media Link`, `Caption`, `Feedback`, `Pinned`, `Hide from Grid`.

To add a post:
- Upload the image or video to **Media**. For a carousel, add several files in order.
- Or paste a link into **Media Link** instead.
- If both are empty, the widget uses the page's cover image.
- Tick **Hide from Grid** to keep a post out of the widget.
- Set **Post Date** and **Format**.

### 2. Create a Notion integration (this gives you the key)
1. Go to **notion.so/profile/integrations** and click **New integration**.
2. Name it "IG Grid", choose your workspace and set the type to **Internal**. Save.
3. Under **Capabilities**, tick **Read content** and **Update content**.
4. Copy the **Internal Integration Secret**. This is your `NOTION_TOKEN`. Keep it private.

### 3. Let the integration see the database
Open the **My Content Calendar** page in Notion. Click **•••** (top right of the window), then **Connections**, find **IG Grid** and confirm.
Because the Content Planner database is inside that page, connecting the page is enough.
(Alternative: on the connection's settings page, open **Access** → **Edit access** and tick **My Content Calendar**.)

### 4. Find the database ID
Copy the database's link. The ID is the 32-character code before any `?`:
`notion.so/…/`**`436e04bdd3068143ad10dd0228bceec9`**`?v=…` (this is your ID for that database)

### 5. Put the code on GitHub
1. Sign up at **github.com** (it's free).
2. Click **+**, then **New repository**. Name it `ig-grid-widget` and set it to **Private**. Create it.
3. Click **uploading an existing file**. Drag in everything from this folder, including the `api` folder. Then click **Commit changes**.

### 6. Deploy on Vercel
1. Sign up at **vercel.com** with your GitHub account (the Hobby plan is free).
2. Click **Add New…**, then **Project**, and **Import** your `ig-grid-widget` repository.
3. Open **Environment Variables** and add these three:
   - `NOTION_TOKEN`: the secret from step 2
   - `NOTION_DATABASE_ID`: the ID from step 4
   - `EDIT_KEY`: any long password you make up, for example `grid-7Hq2xP9m`. Only your edit link uses it.
   - `BRAND_NAME`: the name shown at the top of the grid, for example `Bloom Studio`. Optional.
4. Click **Deploy**. You'll get a link like `https://ig-grid-widget-yourname.vercel.app`.

### 7. Embed it in Notion
On any Notion page, type `/embed` and paste your link: with `?key=…` on your own page, or without it on a page you share with the client. Drag the corner of the embed to make it taller.

**After this:** add posts in Notion, then press **↻** in the widget to refresh it.
If you change Vercel settings later, go to **Deployments**, then **⋯**, then **Redeploy**.

---

## How client approval works
Clients don't press anything in the widget. In the Notion database, they:
- change **Status** to **Approved**, or
- type their notes in **Feedback**.

The grid shows **✓ Approved** on posts with Status Approved, Scheduled or Posted, and **Feedback** on other posts that have notes. The **✅ Client Approvals** view in Notion lists every post with Status "Ready for Approval".

For a client to edit those columns, share the database (or a page with a filtered view on it) with them in Notion.

## How drag-to-reorder works
Your edit link only. Drop a post onto another post's spot. The widget keeps the same set of dates and gives them out again in the new order, newest date at the top left. It saves the new **Post Dates** to Notion, so your calendar updates too. Pinned posts stay at the top and are left out of reordering.

## Privacy note
Anyone with the plain link can view the grid, but can't change anything. Your edit key and Notion secret are never sent to the page.

## Adding another brand
Each brand gets its own copy. Duplicate the database in Notion and connect the IG Grid integration to the copy. In Vercel, import the same GitHub repository again as a new project with that database's ID and brand name. You now have a second link, and nothing else changes.

## Sharing this as a template
Each person runs their own copy:
1. **Notion:** on the **My Content Calendar** page, click **Share**, then **Publish**, and turn on **Allow duplicate as template**. Send people that link. When they duplicate it, they get the page, the database and all its views.
2. **Code:** make your GitHub repository public. Then add a one-click button to your sales page or instructions:
   ```
   https://vercel.com/new/clone?repository-url=https://github.com/YOUR-USERNAME/ig-grid-widget&env=NOTION_TOKEN,NOTION_DATABASE_ID,EDIT_KEY,BRAND_NAME
   ```
   That link copies the code to their own GitHub and Vercel accounts and asks them for the three settings. Then they follow steps 2–4 and 7 above.

## Moving to a hosted version later
To work like the paid widgets ("Connect with Notion", no deploying), you would add a public Notion integration with OAuth login, a small database to store each user's connection, and support for several brands from one app. This code is the starting point for that.

## Files
- `index.html`: the grid page
- `api/posts.js`: loads posts from Notion
- `api/reorder.js`: saves new Post Dates after you drag posts
- `api/_lib/notion.js`: Notion settings. Change the column names at the top if you rename a column.
