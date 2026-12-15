// GET /api/posts[?key=EDIT_KEY]
// Returns the brand's posts, newest first. The edit key turns on drag-to-reorder.
const { listPosts, listHighlights, keyOk, sendError } = require("./_lib/notion");

module.exports = async (req, res) => {
  try {
    const url = new URL(req.url, "http://localhost");
    const canEdit = keyOk(url.searchParams.get("key"));
    const [posts, highlights] = await Promise.all([
      listPosts(),
      listHighlights().catch(() => []), // highlights are optional; never break the grid
    ]);

    res.statusCode = 200;
    res.setHeader("Content-Type", "application/json");
    res.setHeader("Cache-Control", "no-store");
    res.end(JSON.stringify({
      posts,
      canEdit,
      brand: process.env.BRAND_NAME || "",
      bio: (process.env.BRAND_BIO || "").replace(/\\n/g, "\n"),
      link: process.env.BRAND_LINK || "",
      highlights,
    }));
  } catch (err) {
    sendError(res, err);
  }
};
