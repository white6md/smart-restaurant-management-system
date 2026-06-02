import { Router } from "express";
import { createTable, deleteTable, getPublicTable, listTables, tableRules, updateTable } from "../controllers/table.controller.js";
import { authorize, protect } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";

const router = Router();

router.get("/public/:id", getPublicTable);
router.get("/", protect, authorize("manager", "staff"), listTables);
router.post("/", protect, authorize("manager"), tableRules, validate, createTable);
router.put("/:id", protect, authorize("manager", "staff"), updateTable);
router.delete("/:id", protect, authorize("manager"), deleteTable);

export default router;
