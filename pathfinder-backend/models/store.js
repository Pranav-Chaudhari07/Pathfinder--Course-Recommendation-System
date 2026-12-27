// User store: MongoDB when MONGO_URI is set, in-memory demo store otherwise.
// In-memory data resets on restart/sleep — labelled as demo mode in /api/health.
const crypto = require("crypto");
const mongoose = require("mongoose");
const User = require("./User");

const memory = new Map();
const useMongo = () => mongoose.connection.readyState === 1;

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}
function verifyPassword(password, stored) {
  if (!stored || !stored.includes(":")) return false;
  const [salt, hash] = stored.split(":");
  const candidate = crypto.scryptSync(password, salt, 64);
  return crypto.timingSafeEqual(candidate, Buffer.from(hash, "hex"));
}
const clean = (u) => u && ({ name: u.name, email: u.email, quizAnswers: u.quizAnswers || [], bookmarks: u.bookmarks || [] });

async function createUser({ name, email, password }) {
  email = email.toLowerCase();
  if (useMongo()) {
    if (await User.findOne({ email })) return null;
    const u = await new User({ name, email, password: hashPassword(password), quizAnswers: [], bookmarks: [] }).save();
    return clean(u);
  }
  if (memory.has(email)) return null;
  const u = { name, email, password: hashPassword(password), quizAnswers: [], bookmarks: [] };
  memory.set(email, u);
  return clean(u);
}
async function loginUser(email, password) {
  email = email.toLowerCase();
  const u = useMongo() ? await User.findOne({ email }) : memory.get(email);
  if (!u || !verifyPassword(password, u.password)) return null;
  return clean(u);
}
async function saveQuiz(email, quizAnswers) {
  email = email.toLowerCase();
  if (useMongo()) return (await User.updateOne({ email }, { $set: { quizAnswers } })).matchedCount > 0;
  const u = memory.get(email); if (!u) return false; u.quizAnswers = quizAnswers; return true;
}
async function saveBookmark(email, course) {
  email = email.toLowerCase();
  if (useMongo()) return (await User.updateOne({ email }, { $push: { bookmarks: course } })).matchedCount > 0;
  const u = memory.get(email); if (!u) return false; u.bookmarks.push(course); return true;
}
module.exports = { createUser, loginUser, saveQuiz, saveBookmark, useMongo };
