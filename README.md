# Redis caching

Install redis in system and enable it

````
### On Ubuntu/Debian
```bash
sudo apt update
sudo apt install redis-server
sudo systemctl start redis-server
sudo systemctl enable redis-server
````

Js library to use

```
npm install redis
```

## How to cache response

Use the _Monkey Patching_ / _Response Interception Pattern_ strategy in cache middleware to add cache to redis at route handler.
Cache Middleware will first check if the cache exisit with the key in the res or not. If the cache exist it will return the response.
If it was a MISS, we need to override the _res.json_ function which will be called at route handler ( here we get the data from db).

**cache.js**

```
res.json = (data) => {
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
```

This is the function which will be called when res.send is called in route handler.

```
router.get("/", cacheMiddleware(30), async (req, res) => {
  try {
    const users = await userService.getAllUsers();
    // Modified res.json function created at cacheMiddleware.
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
```

## How to invalidate cache when data is updated

use the following

```
CacheUtils.delPattern('cache:/users*')
```
