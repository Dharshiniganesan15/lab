import Restaurant from "../models/Restaurant.js";
import MenuItem from "../models/MenuItem.js";
import Order from "../models/Order.js";
import User from "../models/User.js";

export async function createRestaurant(req, res) {
  const r = await Restaurant.create(req.body);
  res.status(201).json(r);
}

export async function updateRestaurant(req, res) {
  const { id } = req.params;
  const r = await Restaurant.findByIdAndUpdate(id, req.body, { new: true });
  if (!r) return res.status(404).json({ message: "Not found" });
  res.json(r);
}

export async function addMenuItem(req, res) {
  const item = await MenuItem.create(req.body);
  res.status(201).json(item);
}

export async function updateMenuItem(req, res) {
  const { id } = req.params;
  const item = await MenuItem.findByIdAndUpdate(id, req.body, { new: true });
  if (!item) return res.status(404).json({ message: "Not found" });
  res.json(item);
}

export async function assignDeliveryAgent(req, res) {
  const { orderId, agentId } = req.body;
  const agent = await User.findById(agentId);
  if (!agent || agent.role !== "Agent")
    return res.status(400).json({ message: "Invalid agent" });
  const order = await Order.findByIdAndUpdate(
    orderId,
    { deliveryAgent: agentId, status: "OutForDelivery" },
    { new: true }
  );
  if (!order) return res.status(404).json({ message: "Order not found" });
  res.json(order);
}

export async function monitorOrders(req, res) {
  const orders = await Order.find()
    .sort({ createdAt: -1 })
    .populate("customer", "name")
    .populate("restaurant", "name")
    .populate("deliveryAgent", "name");
  res.json(orders);
}
