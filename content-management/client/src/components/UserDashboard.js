import React, { useState, useEffect, useContext } from "react";
import axios from "axios";
import AuthContext from "../context/AuthContext";

const UserDashboard = () => {
  const [articles, setArticles] = useState([]);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [category, setCategory] = useState("");
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState("");
  const { user, logout } = useContext(AuthContext);

  useEffect(() => {
    fetchArticles();
    fetchCategories();
  }, []);

  const fetchArticles = async () => {
    try {
      const res = await axios.get(
        "http://localhost:5001/api/articles/user/my-articles"
      );
      setArticles(res.data.articles);
    } catch (err) {
      console.error("Failed to fetch articles", err);
    }
  };

  const fetchCategories = async () => {
    try {
      const res = await axios.get("http://localhost:5001/api/categories");
      setCategories(res.data.categories);
    } catch (err) {
      console.error("Failed to fetch categories", err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post("http://localhost:5001/api/articles", {
        title,
        content,
        category,
      });
      setTitle("");
      setContent("");
      setCategory("");
      fetchArticles();
    } catch (err) {
      setError(err.response?.data?.error || "Failed to create article");
    }
  };

  return (
    <div style={{ padding: "20px" }}>
      <h1>User Dashboard</h1>
      <p>
        Welcome, {user?.username} ({user?.role})
      </p>
      <button onClick={logout} style={{ marginBottom: "20px" }}>
        Logout
      </button>

      <h2>Create New Article</h2>
      {error && <p style={{ color: "red" }}>{error}</p>}
      <form onSubmit={handleSubmit} style={{ marginBottom: "20px" }}>
        <input
          type="text"
          placeholder="Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
          style={{ width: "100%", padding: "8px", marginBottom: "10px" }}
        />
        <textarea
          placeholder="Content"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          required
          style={{
            width: "100%",
            padding: "8px",
            marginBottom: "10px",
            height: "100px",
          }}
        />
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          required
          style={{ width: "100%", padding: "8px", marginBottom: "10px" }}
        >
          <option value="">Select Category</option>
          {categories.map((cat) => (
            <option key={cat._id} value={cat._id}>
              {cat.name}
            </option>
          ))}
        </select>
        <button
          type="submit"
          style={{
            padding: "10px 20px",
            backgroundColor: "#007bff",
            color: "white",
            border: "none",
            borderRadius: "4px",
          }}
        >
          Publish Article
        </button>
      </form>

      <h2>My Articles</h2>
      {articles.length === 0 ? (
        <p>No articles present.</p>
      ) : (
        articles.map((article) => (
          <div
            key={article._id}
            style={{
              border: "1px solid #ccc",
              padding: "10px",
              marginBottom: "10px",
              borderRadius: "4px",
            }}
          >
            <h3>{article.title}</h3>
            <p>Status: {article.status}</p>
            <p>Created: {new Date(article.createdAt).toLocaleDateString()}</p>
          </div>
        ))
      )}
    </div>
  );
};

export default UserDashboard;
