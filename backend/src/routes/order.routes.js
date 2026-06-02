import { Router } from "express";
import { createOrder, getOrder, listOrders, orderRules, updateOrderStatus } from "../controllers/order.controller.js";
import { authorize, protect } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";

const router = Router();

router.post("/public", orderRules, validate, createOrder);
router.get("/:id", getOrder);
router.use(protect, authorize("admin", "manager", "staff"));
router.get("/", listOrders);
router.post("/", orderRules, validate, createOrder);
router.patch("/:id/status", updateOrderStatus);

export default router;
