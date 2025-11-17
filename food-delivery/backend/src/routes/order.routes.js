import { Router } from "express";
import { requireAuth, requireRole } from "../middleware/auth.js";
import Order from "../models/Order.js";

const router = Router();

// Simple list for a user or for agents to see assigned orders
router.get("/", requireAuth, async (req, res) => {
  const filter =
    req.user.role === "Agent"
      ? { deliveryAgent: req.user.id }
      : req.user.role === "Customer"
      ? { customer: req.user.id }
      : {};
  const orders = await Order.find(filter).sort({ createdAt: -1 });
  res.json(orders);
});

// Agent updates status
router.post(
  "/:orderId/status",
  requireAuth,
  requireRole("Agent"),
  async (req, res) => {
    const { orderId } = req.params;
    const { status } = req.body;
    const allowed = ["Preparing", "OutForDelivery", "Delivered", "Cancelled"];
    if (!allowed.includes(status))
      return res.status(400).json({ message: "Invalid status" });
    const order = await Order.findOneAndUpdate(
      { _id: orderId, deliveryAgent: req.user.id },
      { status },
      { new: true }
    );
    if (!order) return res.status(404).json({ message: "Order not found" });
    res.json(order);
  }
);

export default router;
