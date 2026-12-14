// GET /api/posts[?key=EDIT_KEY]
// Returns the brand's posts, newest first. The edit key turns on drag-to-reorder.
const { listPosts, keyOk, sendError } = require("./_lib/notion");

module.exports = async (req, res) => {
  try {
    const url = new URL(req.url, "http://localhost");
    const canEdit = keyOk(url.searchParams.get("key"));
    const posts = await listPosts();

    res.statusCode = 200;
    res.setHeader("Content-Type", "application/json");
    res.setHeader("Cache-Control", "no-store");
    res.end(JSON.stringify({ posts, canEdit, brand: process.env.BRAND_NAME || "" }));
  } catch (err) {
    sendError(res, err);
  }
};
