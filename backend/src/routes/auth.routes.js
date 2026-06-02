import { Router } from "express";
import { changePassword, login, loginRules, me, passwordRules, profileRules, updateProfile } from "../controllers/auth.controller.js";
import { protect } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";

const router = Router();

router.post("/login", loginRules, validate, login);
router.get("/me", protect, me);
router.put("/profile", protect, profileRules, validate, updateProfile);
router.put("/password", protect, passwordRules, validate, changePassword);

export default router;
