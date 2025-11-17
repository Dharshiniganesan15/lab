import Restaurant from "../models/Restaurant.js";
import MenuItem from "../models/MenuItem.js";

export async function getMyRestaurant(req, res) {
  const r = await Restaurant.findOne({ owner: req.user.id });
  res.json(r);
}

export async function upsertMyRestaurant(req, res) {
  const data = { ...req.body, owner: req.user.id };
  const existing = await Restaurant.findOne({ owner: req.user.id });
  let r;
  if (existing) {
    r = await Restaurant.findByIdAndUpdate(existing._id, data, { new: true });
  } else {
    r = await Restaurant.create(data);
  }
  res.json(r);
}

export async function listMyMenu(req, res) {
  const r = await Restaurant.findOne({ owner: req.user.id });
  if (!r) return res.json([]);
  const items = await MenuItem.find({ restaurant: r._id });
  res.json(items);
}

export async function addMyMenuItem(req, res) {
  const r = await Restaurant.findOne({ owner: req.user.id });
  if (!r) return res.status(400).json({ message: "Create restaurant first" });
  const item = await MenuItem.create({ ...req.body, restaurant: r._id });
  res.status(201).json(item);
}

export async function updateMyMenuItem(req, res) {
  const { id } = req.params;
  const r = await Restaurant.findOne({ owner: req.user.id });
  if (!r) return res.status(404).json({ message: "Restaurant not found" });
  const item = await MenuItem.findOneAndUpdate(
    { _id: id, restaurant: r._id },
    req.body,
    { new: true }
  );
  if (!item) return res.status(404).json({ message: "Not found" });
  res.json(item);
}
