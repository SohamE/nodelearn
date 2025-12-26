import { redisClient } from "../config/redis.js";

class CacheUtils {
  static async get(key) {
    try {
      const data = await redisClient.get(key);
      return data ? JSON.parse(data) : null;
    } catch (err) {
      console.error("Cache get error:", err);
      return null;
    }
  }

  static async set(key, value, ttl = 3600) {
    try {
      await redisClient.setEx(key, ttl, JSON.stringify(value));
      return true;
    } catch (err) {
      console.error("Cache set error:", err);
      return false;
    }
  }

  static async del(key) {
    try {
      await redisClient.del(key);
      return true;
    } catch (err) {
      console.error("Cache delete error:", err);
      return false;
    }
  }

  static async delPattern(pattern) {
    try {
      const keys = await redisClient.keys(pattern);
      if (keys.length > 0) {
        await redisClient.del(keys);
      }
      return true;
    } catch (err) {
      console.error("Cache pattern delete error:", err);
      return false;
    }
  }

  static async exists(key) {
    try {
      return await redisClient.exists(key);
    } catch (err) {
      console.error("Cache exists error:", err);
      return false;
    }
  }
}

export default CacheUtils;
