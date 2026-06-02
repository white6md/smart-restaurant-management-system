import { Router } from "express";
import { createCategory, deleteCategory, listCategories, updateCategory, categoryRules } from "../controllers/category.controller.js";
import { authorize, protect } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";

const router = Router();

router.get("/", listCategories);
router.post("/", protect, authorize("admin", "manager"), categoryRules, validate, createCategory);
router.put("/:id", protect, authorize("admin", "manager"), updateCategory);
router.delete("/:id", protect, authorize("admin", "manager"), deleteCategory);

export default router;
