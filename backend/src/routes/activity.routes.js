import { Router } from "express";
import { listActivity } from "../controllers/activity.controller.js";
import { authorize, protect } from "../middlewares/auth.middleware.js";

const router = Router();

router.get("/", protect, authorize("admin"), listActivity);

export default router;
