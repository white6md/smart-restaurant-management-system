import { Router } from "express";
import { createMenuItem, deleteMenuItem, listMenu, menuRules, updateMenuItem } from "../controllers/menu.controller.js";
import { authorize, protect } from "../middlewares/auth.middleware.js";
import { upload } from "../middlewares/upload.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";

const router = Router();

router.get("/", listMenu);
router.post("/", protect, authorize("admin", "manager"), upload.single("imageFile"), menuRules, validate, createMenuItem);
router.put("/:id", protect, authorize("admin", "manager"), upload.single("imageFile"), updateMenuItem);
router.delete("/:id", protect, authorize("admin", "manager"), deleteMenuItem);

export default router;
