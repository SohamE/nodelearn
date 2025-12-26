import CacheUtils from "../utils/cacheUtils.js";

const cacheMiddleware = (duration = 3600) => {
  return async (req, res, next) => {
    if (req.method !== "GET") {
      return next();
    }

    const key = `cache:${req.originalUrl || req.url}`;

    try {
      res.on("finish", (data) => {
        console.log(res.statusCode + " " + res.url);
      });
      const cachedData = await CacheUtils.get(key);

      if (cachedData) {
        console.log(`Cache HIT for key: ${key}`);
        return res.json({
          source: "cache",
          data: cachedData,
        });
      }

      console.log(`Cache MISS for key: ${key}`);

      // Store original res.json function
      // This only stores the reference of the json function of res obj. To have the this mapped we have to add bind.
      // const originalJson = res.json;
      const originalJson = res.json.bind(res);

      // Override res.json to cache the response
      res.json = (data) => {
        console.log("This is cache middleware function");

        // if this is not done, the response is stuck at infinite loop, as the res.json function is called recursively.
        // Such that the res.json function returned in this modified function will be the internal res.json function.
        res.json = originalJson;

        // Cache the response
        CacheUtils.set(key, data, duration).catch((err) => {
          console.error("Failed to cache response:", err);
        });

        // This is now the internal function.
        return res.json({
          source: "database",
          data: data,
        });
      };

      next();
    } catch (err) {
      console.error("Cache middleware error:", err);
      next();
    }
  };
};

export default cacheMiddleware;
