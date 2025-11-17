import { Router } from "express";
import { requireAuth, requireRole } from "../middleware/auth.js";
import {
  getMyRestaurant,
  upsertMyRestaurant,
  listMyMenu,
  addMyMenuItem,
  updateMyMenuItem,
} from "../controllers/owner.controller.js";

const router = Router();

router.use(requireAuth, requireRole("Owner"));

router.get("/restaurant", getMyRestaurant);
router.post("/restaurant", upsertMyRestaurant);
router.put("/restaurant", upsertMyRestaurant);

router.get("/menu", listMyMenu);
router.post("/menu", addMyMenuItem);
router.put("/menu/:id", updateMyMenuItem);

export default router;
