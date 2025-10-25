// server_with_redis.js
// Run: node server_with_redis.js
const express = require("express");
const { createClient } = require("redis");
const app = express();
const PORT = 3001;

// Configure Redis client (default localhost:6379)
const redisClient = createClient();

redisClient.on("error", (err) => {
  console.error("Redis Client Error", err);
});

(async () => {
  await redisClient.connect();
  console.log("Connected to Redis");
})();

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
  const cacheKey = `item:${key}`;

  try {
    // 1) Try to read from Redis
    const cached = await redisClient.get(cacheKey);
    if (cached) {
      console.log(`[REDIS] Cache HIT for ${cacheKey}`);
      // cached is a string — parse JSON
      return res.json({ source: "redis", data: JSON.parse(cached) });
    }

    // 2) Cache miss -> fetch from DB
    console.log(`[REDIS] Cache MISS for ${cacheKey} -> fetching from DB`);
    const data = await fakeDbFetch(key);

    // 3) Store result in Redis with TTL (e.g., 60 seconds)
    await redisClient.setEx(cacheKey, 60, JSON.stringify(data));
    console.log(`[REDIS] Stored ${cacheKey} in Redis (TTL 60s)`);

    return res.json({ source: "db", data });
  } catch (err) {
    console.error("Error in handler:", err);
    // On Redis error, fallback to DB so app still works
    const data = await fakeDbFetch(key);
    return res.json({ source: "db-fallback", data });
  }
});

app.listen(PORT, () => {
  console.log(`Redis-cache server running at http://localhost:${PORT}`);
});
