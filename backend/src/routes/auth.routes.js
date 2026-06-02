import { Router } from "express";
import { login, loginRules, me } from "../controllers/auth.controller.js";
import { protect } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";

const router = Router();

router.post("/login", loginRules, validate, login);
router.get("/me", protect, me);

export default router;
