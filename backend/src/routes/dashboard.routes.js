import { Router } from "express";
import { dashboard, revenueReport } from "../controllers/dashboard.controller.js";
import { authorize, protect } from "../middlewares/auth.middleware.js";

const router = Router();

router.get("/", protect, authorize("admin", "manager"), dashboard);
router.get("/revenue", protect, authorize("manager"), revenueReport);

export default router;
