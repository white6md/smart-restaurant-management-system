import { Router } from "express";
import { dashboard } from "../controllers/dashboard.controller.js";
import { authorize, protect } from "../middlewares/auth.middleware.js";

const router = Router();

router.get("/", protect, authorize("admin", "manager"), dashboard);

export default router;
