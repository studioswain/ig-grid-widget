// POST /api/reorder  { key, changes: [{ id, date }] }
// Saves new Post Dates after you drag posts around in the grid.
// Only works with the edit key, so client links stay view-only.
const { setPostDate, keyOk, sendError } = require("./_lib/notion");

function readBody(req) {
  if (req.body) return Promise.resolve(typeof req.body === "string" ? JSON.parse(req.body) : req.body);
  return new Promise((resolve, reject) => {
    let raw = "";
    req.on("data", (c) => (raw += c));
    req.on("end", () => {
      try { resolve(raw ? JSON.parse(raw) : {}); } catch (e) { reject(e); }
    });
    req.on("error", reject);
  });
}

const DATE_RE = /^\d{4}-\d{2}-\d{2}(T[\d:.]+(Z|[+-]\d{2}:\d{2})?)?$/;
const ID_RE = /^[0-9a-f-]{32,36}$/i;

module.exports = async (req, res) => {
  try {
    if (req.method !== "POST") {
      const err = new Error("Use POST");
      err.status = 405;
      throw err;
    }
    const body = await readBody(req);
    if (!keyOk(body.key)) {
      const err = new Error("This link is view-only.");
      err.status = 403;
      throw err;
    }
    const changes = Array.isArray(body.changes) ? body.changes.slice(0, 60) : [];
    for (const c of changes) {
      if (!ID_RE.test(c.id || "") || !DATE_RE.test(c.date || "")) {
        const err = new Error("Invalid change");
        err.status = 400;
        throw err;
      }
    }
    // One at a time keeps us well under Notion's rate limit.
    for (const c of changes) await setPostDate(c.id, c.date);

    res.statusCode = 200;
    res.setHeader("Content-Type", "application/json");
    res.end(JSON.stringify({ ok: true, updated: changes.length }));
  } catch (err) {
    sendError(res, err);
  }
};
