import express from "express";
import Category from "../models/Category.js";
import { requireAuth, requireEditor } from "../middleware/auth.js";

const router = express.Router();

// Get all categories (public)
router.get("/", async (req, res) => {
  try {
    const categories = await Category.find({ isActive: true }).sort({
      name: 1,
    });
    res.json({ categories });
  } catch (error) {
    console.error("Categories fetch error:", error);
    res.status(500).json({ error: "Server error" });
  }
});

// Get single category (public)
router.get("/:slug", async (req, res) => {
  try {
    const category = await Category.findOne({
      slug: req.params.slug,
      isActive: true,
    });
    if (!category) {
      return res.status(404).json({ error: "Category not found" });
    }
    res.json({ category });
  } catch (error) {
    console.error("Category fetch error:", error);
    res.status(500).json({ error: "Server error" });
  }
});

// Create category (editor+)
router.post("/", requireAuth, requireEditor, async (req, res) => {
  try {
    const { name, description, parent, color } = req.body;

    if (!name) {
      return res.status(400).json({ error: "Category name is required" });
    }

    const category = await Category.create({
      name,
      description,
      parent,
      color,
    });

    res.status(201).json({ category });
  } catch (error) {
    console.error("Category creation error:", error);
    if (error.code === 11000) {
      res.status(400).json({ error: "Category name already exists" });
    } else {
      res.status(500).json({ error: "Server error" });
    }
  }
});

// Update category (editor+)
router.put("/:id", requireAuth, requireEditor, async (req, res) => {
  try {
    const { name, description, parent, color, isActive } = req.body;

    const updateData = {};
    if (name) updateData.name = name;
    if (description !== undefined) updateData.description = description;
    if (parent !== undefined) updateData.parent = parent;
    if (color) updateData.color = color;
    if (isActive !== undefined) updateData.isActive = isActive;

    const category = await Category.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    );

    if (!category) {
      return res.status(404).json({ error: "Category not found" });
    }

    res.json({ category });
  } catch (error) {
    console.error("Category update error:", error);
    if (error.code === 11000) {
      res.status(400).json({ error: "Category name already exists" });
    } else {
      res.status(500).json({ error: "Server error" });
    }
  }
});

// Delete category (editor+)
router.delete("/:id", requireAuth, requireEditor, async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);

    if (!category) {
      return res.status(404).json({ error: "Category not found" });
    }

    // Check if category has articles
    const Article = (await import("../models/Article.js")).default;
    const articlesCount = await Article.countDocuments({
      category: req.params.id,
    });

    if (articlesCount > 0) {
      return res
        .status(400)
        .json({ error: "Cannot delete category with existing articles" });
    }

    await Category.findByIdAndDelete(req.params.id);

    res.json({ message: "Category deleted successfully" });
  } catch (error) {
    console.error("Category deletion error:", error);
    res.status(500).json({ error: "Server error" });
  }
});

// Get all categories for admin (editor+)
router.get("/admin/all", requireAuth, requireEditor, async (req, res) => {
  try {
    const categories = await Category.find().sort({ name: 1 });
    res.json({ categories });
  } catch (error) {
    console.error("Admin categories fetch error:", error);
    res.status(500).json({ error: "Server error" });
  }
});

export default router;
