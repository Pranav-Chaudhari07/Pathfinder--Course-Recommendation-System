const express = require("express");
const router = express.Router();
const store = require("../models/store");
router.post("/save", async (req, res) => {
  try {
    const { email, course } = req.body || {};
    if (!email || course === undefined) return res.status(400).json({ message: "Email and course required" });
    const ok = await store.saveBookmark(email, course);
    if (!ok) return res.status(404).json({ message: "User not found" });
    res.json({ message: "Bookmark saved successfully" });
  } catch (err) { res.status(500).json({ error: err.message }); }
});
module.exports = router;
