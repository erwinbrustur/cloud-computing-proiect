const express = require("express");
const { listCategories } = require("../storage/categories");

const router = express.Router();

// Public (SEC-5): the scope of auctions-read allows it.
router.get("/", async (req, res) => {
  res.json(await listCategories());
});

module.exports = router;
