// server_no_redis.js
// Run: node server_no_redis.js
const express = require("express");
const app = express();
const PORT = 3000;

// Simulate slow DB call (2 seconds)
function fakeDbFetch(key) {
  return new Promise((resolve) => {
    setTimeout(() => {
      const result = { key, value: `Value for ${key}`, fetchedAt: new Date().toISOString() };
      resolve(result);
    }, 2000); // 2 seconds delay
  });
}

app.get("/item/:key", async (req, res) => {
  const key = req.params.key;
  console.log(`[NO-REDIS] Received request for ${key} - fetching from DB...`);
  const data = await fakeDbFetch(key);
  res.json({ source: "db", data });
});

app.listen(PORT, () => {
  console.log(`No-Redis server running at http://localhost:${PORT}`);
});
