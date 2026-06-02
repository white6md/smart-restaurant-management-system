import { Router } from "express";
import { createInventory, inventoryRules, listInventory, updateInventory } from "../controllers/inventory.controller.js";
import { authorize, protect } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";

const router = Router();

router.use(protect, authorize("admin", "manager"));
router.get("/", listInventory);
router.post("/", inventoryRules, validate, createInventory);
router.put("/:id", updateInventory);

export default router;
