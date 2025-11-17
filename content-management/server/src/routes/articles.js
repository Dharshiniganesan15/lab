import express from "express";
import Article from "../models/Article.js";
import Category from "../models/Category.js";
import {
  requireAuth,
  requireAuthor,
  requireEditor,
  requireAdmin,
} from "../middleware/auth.js";
import { uploadSingle } from "../middleware/upload.js";

const router = express.Router();

// Get all articles (public)
router.get("/", async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      category,
      status = "published",
      search,
    } = req.query;

    const query = { status };
    if (category) query.category = category;
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: "i" } },
        { content: { $regex: search, $options: "i" } },
        { tags: { $in: [new RegExp(search, "i")] } },
      ];
    }

    const articles = await Article.find(query)
      .populate("author", "username email")
      .populate("category", "name slug")
      .sort({ publishedAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .select("-__v");

    const total = await Article.countDocuments(query);

    res.json({
      articles,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total,
    });
  } catch (error) {
    console.error("Articles fetch error:", error);
    res.status(500).json({ error: "Server error" });
  }
});

// Get single article (public)
router.get("/:slug", async (req, res) => {
  try {
    const article = await Article.findOne({
      slug: req.params.slug,
      status: "published",
    })
      .populate("author", "username email bio profilePicture")
      .populate("category", "name slug")
      .populate("comments.user", "username");

    if (!article) {
      return res.status(404).json({ error: "Article not found" });
    }

    // Increment views
    article.views += 1;
    await article.save();

    res.json({ article });
  } catch (error) {
    console.error("Article fetch error:", error);
    res.status(500).json({ error: "Server error" });
  }
});

// Create article (author+)
router.post("/", requireAuth, requireAuthor, uploadSingle, async (req, res) => {
  try {
    const {
      title,
      content,
      excerpt,
      category,
      tags,
      status,
      seoTitle,
      seoDescription,
      seoKeywords,
    } = req.body;

    if (!title || !content || !category) {
      return res
        .status(400)
        .json({ error: "Title, content, and category are required" });
    }

    // Check if category exists
    const categoryExists = await Category.findById(category);
    if (!categoryExists) {
      return res.status(400).json({ error: "Invalid category" });
    }

    const articleData = {
      title,
      content,
      excerpt,
      category,
      author: req.user.id,
      tags: tags ? JSON.parse(tags) : [],
      seoTitle,
      seoDescription,
      seoKeywords: seoKeywords ? JSON.parse(seoKeywords) : [],
    };

    if (req.file) {
      articleData.featuredImage = `/uploads/${req.file.filename}`;
    }

    // Set status based on user role
    if (req.user.role === "admin" || req.user.role === "editor") {
      articleData.status = status || "draft";
      if (status === "published") {
        articleData.publishedAt = new Date();
      }
    } else {
      articleData.status = "pending"; // Authors need approval
    }

    const article = await Article.create(articleData);

    const populatedArticle = await Article.findById(article._id)
      .populate("author", "username email")
      .populate("category", "name slug");

    res.status(201).json({ article: populatedArticle });
  } catch (error) {
    console.error("Article creation error:", error);
    res.status(500).json({ error: "Server error" });
  }
});

// Update article (author owns, editor/admin any)
router.put("/:id", requireAuth, requireAuthor, async (req, res) => {
  try {
    const article = await Article.findById(req.params.id);

    if (!article) {
      return res.status(404).json({ error: "Article not found" });
    }

    // Check permissions
    if (
      req.user.role !== "admin" &&
      req.user.role !== "editor" &&
      article.author.toString() !== req.user.id
    ) {
      return res
        .status(403)
        .json({ error: "Not authorized to edit this article" });
    }

    const {
      title,
      content,
      excerpt,
      category,
      tags,
      status,
      seoTitle,
      seoDescription,
      seoKeywords,
    } = req.body;

    const updateData = {};
    if (title) updateData.title = title;
    if (content) updateData.content = content;
    if (excerpt !== undefined) updateData.excerpt = excerpt;
    if (category) {
      const categoryExists = await Category.findById(category);
      if (!categoryExists) {
        return res.status(400).json({ error: "Invalid category" });
      }
      updateData.category = category;
    }
    if (tags) updateData.tags = JSON.parse(tags);
    if (seoTitle !== undefined) updateData.seoTitle = seoTitle;
    if (seoDescription !== undefined)
      updateData.seoDescription = seoDescription;
    if (seoKeywords) updateData.seoKeywords = JSON.parse(seoKeywords);

    // Status changes require editor/admin
    if (status && (req.user.role === "admin" || req.user.role === "editor")) {
      updateData.status = status;
      if (status === "published" && !article.publishedAt) {
        updateData.publishedAt = new Date();
      }
    }

    const updatedArticle = await Article.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    )
      .populate("author", "username email")
      .populate("category", "name slug");

    res.json({ article: updatedArticle });
  } catch (error) {
    console.error("Article update error:", error);
    res.status(500).json({ error: "Server error" });
  }
});

// Delete article (author owns, editor/admin any)
router.delete("/:id", requireAuth, requireAuthor, async (req, res) => {
  try {
    const article = await Article.findById(req.params.id);

    if (!article) {
      return res.status(404).json({ error: "Article not found" });
    }

    // Check permissions
    if (
      req.user.role !== "admin" &&
      req.user.role !== "editor" &&
      article.author.toString() !== req.user.id
    ) {
      return res
        .status(403)
        .json({ error: "Not authorized to delete this article" });
    }

    await Article.findByIdAndDelete(req.params.id);

    res.json({ message: "Article deleted successfully" });
  } catch (error) {
    console.error("Article deletion error:", error);
    res.status(500).json({ error: "Server error" });
  }
});

// Get user's articles (authenticated)
router.get("/user/my-articles", requireAuth, async (req, res) => {
  try {
    const { page = 1, limit = 10, status } = req.query;

    const query = { author: req.user.id };
    if (status) query.status = status;

    const articles = await Article.find(query)
      .populate("category", "name slug")
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Article.countDocuments(query);

    res.json({
      articles,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total,
    });
  } catch (error) {
    console.error("User articles fetch error:", error);
    res.status(500).json({ error: "Server error" });
  }
});

// Get all articles for management (editor/admin)
router.get("/admin/all", requireAuth, requireEditor, async (req, res) => {
  try {
    const { page = 1, limit = 10, status, author } = req.query;

    const query = {};
    if (status) query.status = status;
    if (author) query.author = author;

    const articles = await Article.find(query)
      .populate("author", "username email")
      .populate("category", "name slug")
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Article.countDocuments(query);

    res.json({
      articles,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total,
    });
  } catch (error) {
    console.error("Admin articles fetch error:", error);
    res.status(500).json({ error: "Server error" });
  }
});

// Like/unlike article
router.post("/:id/like", requireAuth, async (req, res) => {
  try {
    const article = await Article.findById(req.params.id);

    if (!article) {
      return res.status(404).json({ error: "Article not found" });
    }

    const userId = req.user.id;
    const likeIndex = article.likes.indexOf(userId);

    if (likeIndex > -1) {
      // Unlike
      article.likes.splice(likeIndex, 1);
    } else {
      // Like
      article.likes.push(userId);
    }

    await article.save();

    res.json({
      likes: article.likes.length,
      isLiked: likeIndex === -1,
    });
  } catch (error) {
    console.error("Article like error:", error);
    res.status(500).json({ error: "Server error" });
  }
});

// Add comment to article
router.post("/:id/comments", requireAuth, async (req, res) => {
  try {
    const { content } = req.body;

    if (!content) {
      return res.status(400).json({ error: "Comment content is required" });
    }

    const article = await Article.findById(req.params.id);

    if (!article) {
      return res.status(404).json({ error: "Article not found" });
    }

    const comment = {
      user: req.user.id,
      content,
      createdAt: new Date(),
    };

    article.comments.push(comment);
    await article.save();

    const populatedArticle = await Article.findById(article._id).populate(
      "comments.user",
      "username"
    );

    res.status(201).json({
      comment: populatedArticle.comments[populatedArticle.comments.length - 1],
    });
  } catch (error) {
    console.error("Comment creation error:", error);
    res.status(500).json({ error: "Server error" });
  }
});

// Get article comments
router.get("/:id/comments", async (req, res) => {
  try {
    const article = await Article.findById(req.params.id)
      .populate("comments.user", "username")
      .select("comments");

    if (!article) {
      return res.status(404).json({ error: "Article not found" });
    }

    res.json({ comments: article.comments });
  } catch (error) {
    console.error("Comments fetch error:", error);
    res.status(500).json({ error: "Server error" });
  }
});

// Approve article (admin only)
router.put("/:id/approve", requireAuth, requireAdmin, async (req, res) => {
  try {
    const article = await Article.findById(req.params.id);

    if (!article) {
      return res.status(404).json({ error: "Article not found" });
    }

    article.status = "published";
    article.publishedAt = new Date();
    await article.save();

    const populatedArticle = await Article.findById(article._id)
      .populate("author", "username email")
      .populate("category", "name slug");

    res.json({ article: populatedArticle });
  } catch (error) {
    console.error("Article approve error:", error);
    res.status(500).json({ error: "Server error" });
  }
});

// Reject article (admin only)
router.put("/:id/reject", requireAuth, requireAdmin, async (req, res) => {
  try {
    const article = await Article.findById(req.params.id);

    if (!article) {
      return res.status(404).json({ error: "Article not found" });
    }

    article.status = "rejected";
    await article.save();

    const populatedArticle = await Article.findById(article._id)
      .populate("author", "username email")
      .populate("category", "name slug");

    res.json({ article: populatedArticle });
  } catch (error) {
    console.error("Article reject error:", error);
    res.status(500).json({ error: "Server error" });
  }
});

export default router;
