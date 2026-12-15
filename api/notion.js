// Shared helpers for talking to the Notion API.
// Your Notion key lives only here on the server (as an environment variable),
// never in the page, so nobody viewing the widget can see it.

const NOTION_BASE = process.env.NOTION_API_BASE || "https://api.notion.com/v1";
const NOTION_VERSION = "2022-06-28";

// Property names in your Notion database. Change them here if you rename a column.
// Media Link and Hide from Grid are optional: leave those columns out and it still works.
const PROPS = {
  title: "Post",
  date: "Post Date",
  format: "Format",
  status: "Status",
  pillar: "Content Pillar",
  media: "Media",
  mediaLink: "Media Link",
  caption: "Caption",
  pinned: "Pinned",
  feedback: "Feedback",
  hide: "Hide from Grid",
};

function config() {
  const token = process.env.NOTION_TOKEN;
  const databaseId = (process.env.NOTION_DATABASE_ID || "").replace(/-/g, "");
  if (!token || !databaseId) {
    const err = new Error("Missing NOTION_TOKEN or NOTION_DATABASE_ID environment variable.");
    err.status = 500;
    throw err;
  }
  return { token, databaseId };
}

async function notion(path, { method = "GET", body } = {}) {
  const { token } = config();
  const res = await fetch(NOTION_BASE + path, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      "Notion-Version": NOTION_VERSION,
      "Content-Type": "application/json",
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.message || `Notion error ${res.status}`);
    err.status = res.status === 404 ? 404 : 502;
    throw err;
  }
  return data;
}

// Statuses that count as "approved by the client" for the badge in the grid.
const APPROVED_STATUSES = ["Approved", "Scheduled", "Posted"];

const plain = (rich) => (rich || []).map((r) => r.plain_text || "").join("");

const VIDEO_RE = /\.(mp4|mov|webm|m4v)(\?|#|$)/i;
function mediaItem(url, name) {
  const isVideo = VIDEO_RE.test(name || "") || VIDEO_RE.test(url || "");
  return { url, type: isVideo ? "video" : "image" };
}

function toPost(page) {
  const p = page.properties || {};
  const get = (name) => p[name] || {};
  const media = [];
  for (const f of get(PROPS.media).files || []) {
    const url = f.type === "external" ? f.external && f.external.url : f.file && f.file.url;
    if (url) media.push(mediaItem(url, f.name));
  }
  const link = get(PROPS.mediaLink).url;
  if (link) media.push(mediaItem(link, link));
  // No image in the column? Fall back to the page's cover image.
  if (!media.length && page.cover) {
    const url = page.cover.type === "external" ? page.cover.external.url : page.cover.file && page.cover.file.url;
    if (url) media.push(mediaItem(url, url));
  }

  const date = get(PROPS.date).date;
  const status = get(PROPS.status).status ? get(PROPS.status).status.name : null;
  return {
    id: page.id,
    notionUrl: page.url,
    title: plain(get(PROPS.title).title),
    date: date ? date.start : null,
    format: get(PROPS.format).select ? get(PROPS.format).select.name : "Post",
    status,
    pillar: get(PROPS.pillar).select ? get(PROPS.pillar).select.name : null,
    pillarColor: get(PROPS.pillar).select ? get(PROPS.pillar).select.color : null,
    caption: plain(get(PROPS.caption).rich_text),
    pinned: !!get(PROPS.pinned).checkbox,
    approved: APPROVED_STATUSES.includes(status),
    feedback: plain(get(PROPS.feedback).rich_text),
    media,
  };
}

async function listPosts() {
  const { databaseId } = config();

  const posts = [];
  let cursor;
  do {
    const data = await notion(`/databases/${databaseId}/query`, {
      method: "POST",
      body: {
        sorts: [{ property: PROPS.date, direction: "descending" }],
        page_size: 100,
        start_cursor: cursor,
      },
    });
    for (const page of data.results) {
      const hide = page.properties && page.properties[PROPS.hide];
      if (hide && hide.checkbox) continue;
      posts.push(toPost(page));
    }
    cursor = data.has_more ? data.next_cursor : undefined;
  } while (cursor && posts.length < 300);
  return posts;
}

// Story Highlights: a separate small database (optional).
async function listHighlights() {
  const id = (process.env.HIGHLIGHTS_DATABASE_ID || "").replace(/-/g, "");
  if (!id) return [];
  const data = await notion(`/databases/${id}/query`, {
    method: "POST",
    body: { sorts: [{ property: "Order", direction: "ascending" }], page_size: 50 },
  });
  const files = (prop) =>
    ((prop && prop.files) || [])
      .map((f) => {
        const url = f.type === "external" ? f.external && f.external.url : f.file && f.file.url;
        return url ? mediaItem(url, f.name) : null;
      })
      .filter(Boolean);
  return data.results
    .filter((page) => !(page.properties.Hide && page.properties.Hide.checkbox))
    .map((page) => {
      const p = page.properties;
      const stories = files(p.Stories);
      const cover = files(p.Cover)[0] || stories.find((m) => m.type === "image") || null;
      return { id: page.id, name: plain(p.Name && p.Name.title), cover, stories };
    });
}

async function setPostDate(pageId, start) {
  return notion(`/pages/${pageId}`, {
    method: "PATCH",
    body: { properties: { [PROPS.date]: { date: { start } } } },
  });
}

function keyOk(key) {
  const expected = process.env.EDIT_KEY;
  return !!expected && typeof key === "string" && key === expected;
}

function sendError(res, err) {
  res.statusCode = err.status || 500;
  res.setHeader("Content-Type", "application/json");
  res.end(JSON.stringify({ error: err.message || "Something went wrong" }));
}

module.exports = { listPosts, listHighlights, setPostDate, keyOk, sendError, PROPS };
