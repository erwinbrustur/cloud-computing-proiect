const express = require("express");
const { listActiveAuctions } = require("../storage/auctions");

const INVALID_CATEGORY = "Categoria nu este validă";
const INVALID_CURSOR = "Pagina cerută nu există";

const router = express.Router();

// Allow-list (SEC-9): a "/" would lead to another collection, and Firestore rejects IDs like "__x__".
// A repeated parameter is an array, not a string.
function isId(value) {
  return typeof value === "string" && /^[A-Za-z0-9-]{1,128}$/.test(value);
}

// Public (SEC-5): the scope of auctions-read allows it.
router.get("/", async (req, res) => {
  const { categoryId, cursor } = req.query;
  if (categoryId !== undefined && !isId(categoryId)) {
    return res.status(400).json({ error: INVALID_CATEGORY });
  }
  if (cursor !== undefined && !isId(cursor)) {
    return res.status(400).json({ error: INVALID_CURSOR });
  }
  const page = await listActiveAuctions({ categoryId, cursor });
  if (!page) return res.status(400).json({ error: INVALID_CURSOR });
  res.json(page);
});

module.exports = router;
