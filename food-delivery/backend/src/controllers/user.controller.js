import Restaurant from "../models/Restaurant.js";
import MenuItem from "../models/MenuItem.js";
import Order from "../models/Order.js";

export async function listRestaurants(req, res) {
  const restaurants = await Restaurant.find({ isActive: true });
  res.json(restaurants);
}

export async function listMenu(req, res) {
  const { restaurantId } = req.params;
  const menu = await MenuItem.find({
    restaurant: restaurantId,
    isAvailable: true,
  });
  res.json(menu);
}

export async function placeOrder(req, res) {
  const { restaurantId, items, deliveryAddress } = req.body;
  const total = await calculateTotal(restaurantId, items);
  const order = await Order.create({
    customer: req.user.id,
    restaurant: restaurantId,
    items: items.map((i) => ({ menuItem: i.menuItem, quantity: i.quantity })),
    totalPrice: total,
    deliveryAddress,
  });
  res.status(201).json(order);
}

export async function getOrderStatus(req, res) {
  const { orderId } = req.params;
  const order = await Order.findById(orderId).populate("deliveryAgent", "name");
  if (!order) return res.status(404).json({ message: "Not found" });
  if (String(order.customer) !== req.user.id && req.user.role !== "Admin") {
    return res.status(403).json({ message: "Forbidden" });
  }
  res.json({ status: order.status, deliveryAgent: order.deliveryAgent });
}

export async function rateOrder(req, res) {
  const { orderId } = req.params;
  const { rating } = req.body;
  const order = await Order.findById(orderId);
  if (!order) return res.status(404).json({ message: "Not found" });
  if (String(order.customer) !== req.user.id)
    return res.status(403).json({ message: "Forbidden" });
  order.rating = rating;
  await order.save();
  res.json({ ok: true });
}

async function calculateTotal(restaurantId, items) {
  const ids = items.map((i) => i.menuItem);
  const menuItems = await MenuItem.find({
    _id: { $in: ids },
    restaurant: restaurantId,
  });
  const priceMap = new Map(menuItems.map((m) => [String(m._id), m.price]));
  let total = 0;
  for (const i of items) {
    const price = priceMap.get(String(i.menuItem)) || 0;
    total += price * i.quantity;
  }
  return total;
}
