import { Router } from "express";
import { createUser, listUsers, toggleUser, updateUser, userRules } from "../controllers/user.controller.js";
import { authorize, protect } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";

const router = Router();

router.use(protect, authorize("admin"));
router.get("/", listUsers);
router.post("/", userRules, validate, createUser);
router.put("/:id", updateUser);
router.patch("/:id/toggle", toggleUser);

export default router;
