const express = require("express");
const router = express.Router();
const store = require("../models/store");
router.post("/save", async (req, res) => {
  try {
    const { email, quizAnswers } = req.body || {};
    if (!email || quizAnswers === undefined) return res.status(400).json({ message: "Email and quizAnswers required" });
    const ok = await store.saveQuiz(email, quizAnswers);
    if (!ok) return res.status(404).json({ message: "User not found" });
    res.json({ message: "Quiz answers saved successfully" });
  } catch (err) { res.status(500).json({ error: err.message }); }
});
module.exports = router;
