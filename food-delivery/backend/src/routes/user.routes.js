import { Router } from "express";
import { requireAuth, requireRole } from "../middleware/auth.js";
import {
  listRestaurants,
  listMenu,
  placeOrder,
  getOrderStatus,
  rateOrder,
} from "../controllers/user.controller.js";

const router = Router();

router.get("/restaurants", listRestaurants);
router.get("/restaurants/:restaurantId/menu", listMenu);

router.post("/orders", requireAuth, requireRole("Customer"), placeOrder);
router.get("/orders/:orderId/status", requireAuth, getOrderStatus);
router.post(
  "/orders/:orderId/rate",
  requireAuth,
  requireRole("Customer"),
  rateOrder
);

export default router;
