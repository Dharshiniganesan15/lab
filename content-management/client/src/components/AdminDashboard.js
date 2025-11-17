import React, { useState, useEffect, useContext } from "react";
import axios from "axios";
import AuthContext from "../context/AuthContext";

const AdminDashboard = () => {
  const [articles, setArticles] = useState([]);
  const [categories, setCategories] = useState([]);
  const [showCategoryForm, setShowCategoryForm] = useState(false);
  const [newCategory, setNewCategory] = useState({ name: '', description: '', color: '#000000' });
  const { user, logout } = useContext(AuthContext);

  useEffect(() => {
    fetchPendingArticles();
    fetchCategories();
  }, []);

  const fetchPendingArticles = async () => {
    try {
      const res = await axios.get(
        "http://localhost:5001/api/articles/admin/all?status=pending"
      );
      setArticles(res.data.articles);
    } catch (err) {
      console.error("Failed to fetch articles", err);
    }
  };

  const fetchCategories = async () => {
    try {
      const res = await axios.get("http://localhost:5001/api/categories/admin/all");
      setCategories(res.data.categories);
    } catch (err) {
      console.error("Failed to fetch categories", err);
    }
  };

  const handleCreateCategory = async (e) => {
    e.preventDefault();
    try {
      await axios.post("http://localhost:5001/api/categories", newCategory);
      setNewCategory({ name: '', description: '', color: '#000000' });
      setShowCategoryForm(false);
      fetchCategories();
    } catch (err) {
      console.error("Failed to create category", err);
    }
  };

  const handleApprove = async (id) => {
    try {
      await axios.put(`http://localhost:5001/api/articles/${id}/approve`);
      fetchPendingArticles();
    } catch (err) {
      console.error("Failed to approve article", err);
    }
  };

  const handleReject = async (id) => {
    try {
      await axios.put(`http://localhost:5001/api/articles/${id}/reject`);
      fetchPendingArticles();
    } catch (err) {
      console.error("Failed to reject article", err);
    }
  };

  return (
    <div style={{ padding: "20px" }}>
      <h1>Admin Dashboard</h1>
      <p>
        Welcome, {user?.username} ({user?.role})
      </p>
      <button onClick={logout} style={{ marginBottom: "20px" }}>
        Logout
      </button>

      <div style={{ marginBottom: "40px" }}>
        <h2>Category Management</h2>
        <button 
          onClick={() => setShowCategoryForm(!showCategoryForm)}
          style={{
            padding: "8px 16px",
            backgroundColor: "#007bff",
            color: "white",
            border: "none",
            borderRadius: "4px",
            marginBottom: "10px"
          }}
        >
          {showCategoryForm ? "Cancel" : "Add New Category"}
        </button>
        
        {showCategoryForm && (
          <form onSubmit={handleCreateCategory} style={{
            border: "1px solid #ddd",
            padding: "15px",
            borderRadius: "4px",
            marginBottom: "20px"
          }}>
            <input
              type="text"
              placeholder="Category Name"
              value={newCategory.name}
              onChange={(e) => setNewCategory({...newCategory, name: e.target.value})}
              required
              style={{ width: "100%", padding: "8px", marginBottom: "10px" }}
            />
            <textarea
              placeholder="Description"
              value={newCategory.description}
              onChange={(e) => setNewCategory({...newCategory, description: e.target.value})}
              style={{
                width: "100%",
                padding: "8px",
                marginBottom: "10px",
                height: "60px"
              }}
            />
            <div style={{ marginBottom: "10px" }}>
              <label>Color: </label>
              <input
                type="color"
                value={newCategory.color}
                onChange={(e) => setNewCategory({...newCategory, color: e.target.value})}
                style={{ marginLeft: "10px" }}
              />
            </div>
            <button
              type="submit"
              style={{
                padding: "8px 16px",
                backgroundColor: "#28a745",
                color: "white",
                border: "none",
                borderRadius: "4px"
              }}
            >
              Create Category
            </button>
          </form>
        )}
        
        <div>
          <h3>Existing Categories ({categories.length})</h3>
          {categories.length === 0 ? (
            <p>No categories created yet.</p>
          ) : (
            categories.map((cat) => (
              <div key={cat._id} style={{
                border: "1px solid #ddd",
                padding: "10px",
                marginBottom: "10px",
                borderRadius: "4px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center"
              }}>
                <div>
                  <strong style={{ color: cat.color }}>{cat.name}</strong>
                  {cat.description && <p style={{ margin: "5px 0", fontSize: "14px" }}>{cat.description}</p>}
                  <small>Status: {cat.isActive ? "Active" : "Inactive"}</small>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <h2>Pending Articles for Review</h2>
      {articles.length === 0 ? (
        <p>No pending articles.</p>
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
            <p>Author: {article.author.username}</p>
            <p>Content: {article.content.substring(0, 100)}...</p>
            <p>Created: {new Date(article.createdAt).toLocaleDateString()}</p>
            <button
              onClick={() => handleApprove(article._id)}
              style={{
                padding: "5px 10px",
                backgroundColor: "#28a745",
                color: "white",
                border: "none",
                borderRadius: "4px",
                marginRight: "10px",
              }}
            >
              Approve
            </button>
            <button
              onClick={() => handleReject(article._id)}
              style={{
                padding: "5px 10px",
                backgroundColor: "#dc3545",
                color: "white",
                border: "none",
                borderRadius: "4px",
              }}
            >
              Reject
            </button>
          </div>
        ))
      )}
    </div>
  );
};

export default AdminDashboard;
