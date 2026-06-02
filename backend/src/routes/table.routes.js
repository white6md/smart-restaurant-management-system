import { Router } from "express";
import { createTable, deleteTable, getPublicTable, listTables, tableRules, updateTable } from "../controllers/table.controller.js";
import { authorize, protect } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";

const router = Router();

router.get("/public/:id", getPublicTable);
router.get("/", protect, authorize("admin", "manager", "staff"), listTables);
router.post("/", protect, authorize("admin", "manager"), tableRules, validate, createTable);
router.put("/:id", protect, authorize("admin", "manager", "staff"), updateTable);
router.delete("/:id", protect, authorize("admin", "manager"), deleteTable);

export default router;
