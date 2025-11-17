import { Router } from "express";
import { requireAuth, requireRole } from "../middleware/auth.js";
import {
  createRestaurant,
  updateRestaurant,
  addMenuItem,
  updateMenuItem,
  assignDeliveryAgent,
  monitorOrders,
} from "../controllers/admin.controller.js";

const router = Router();

router.use(requireAuth, requireRole("Admin"));

router.post("/restaurants", createRestaurant);
router.put("/restaurants/:id", updateRestaurant);

router.post("/menu", addMenuItem);
router.put("/menu/:id", updateMenuItem);

router.post("/assign-agent", assignDeliveryAgent);
router.get("/orders", monitorOrders);

export default router;
