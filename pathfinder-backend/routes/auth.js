const express = require("express");
const router = express.Router();
const store = require("../models/store");
router.post("/signup", async (req, res) => {
  try {
    const { name, email, password } = req.body || {};
    if (!name || !email || !password || password.length < 6)
      return res.status(400).json({ message: "Name, email and password (min 6 chars) required" });
    const user = await store.createUser({ name, email, password });
    if (!user) return res.status(409).json({ message: "Email already registered" });
    res.status(201).json({ message: "Signup successful", user });
  } catch (err) { res.status(500).json({ error: err.message }); }
});
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) return res.status(400).json({ message: "Email and password required" });
    const user = await store.loginUser(email, password);
    if (!user) return res.status(401).json({ message: "Invalid email or password" });
    res.json({ message: "Login successful", user });
  } catch (err) { res.status(500).json({ error: err.message }); }
});
module.exports = router;
