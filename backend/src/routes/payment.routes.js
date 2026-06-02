import { Router } from "express";
import { createPayment, listPayments, paymentRules } from "../controllers/payment.controller.js";
import { authorize, protect } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";

const router = Router();

router.use(protect, authorize("admin", "manager", "staff"));
router.get("/", listPayments);
router.post("/", paymentRules, validate, createPayment);

export default router;
