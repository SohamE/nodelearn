import express from "express";
import UserServiceClass from "../services/userService.js";
import cacheMiddleware from "../middleware/cache.js";
import CacheUtils from "../utils/cacheUtils.js";

const userService = new UserServiceClass();

const router = express.Router();
// GET all users - with caching (30 seconds TTL)
router.get("/", cacheMiddleware(30), async (req, res) => {
  try {
    const users = await userService.getAllUsers();
    // Modified res.json function created at cacheMiddleware.
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET user by ID - with caching (60 seconds TTL)
router.get("/:id", cacheMiddleware(60), async (req, res) => {
  try {
    const user = await userService.getUserById(req.params.id);
    res.json(user);
  } catch (err) {
    res.status(404).json({ error: err.message });
  }
});

// POST create user - invalidate cache
router.post("/", async (req, res) => {
  try {
    const newUser = await userService.createUser(req.body);

    // Invalidate all user-related caches
    await CacheUtils.delPattern("cache:/users*");

    res.status(201).json({
      message: "User created successfully",
      data: newUser,
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// PUT update user - invalidate cache
router.put("/:id", async (req, res) => {
  try {
    const updatedUser = await userService.updateUser(req.params.id, req.body);

    // Invalidate specific user cache and list cache
    await CacheUtils.del(`cache:/users/${req.params.id}`);
    await CacheUtils.delPattern("cache:/users");

    res.json({
      message: "User updated successfully",
      data: updatedUser,
    });
  } catch (err) {
    res.status(404).json({ error: err.message });
  }
});

// DELETE user - invalidate cache
router.delete("/:id", async (req, res) => {
  try {
    await userService.deleteUser(req.params.id);

    // Invalidate all user-related caches
    await CacheUtils.delPattern("cache:/users*");

    res.json({ message: "User deleted successfully" });
  } catch (err) {
    res.status(404).json({ error: err.message });
  }
});

// Manual cache clear endpoint
router.post("/cache/clear", async (req, res) => {
  try {
    await CacheUtils.delPattern("cache:/users*");
    res.json({ message: "Cache cleared successfully" });
  } catch (err) {
    res.status(500).json({ error: "Failed to clear cache" });
  }
});

export default router;
