import { Router } from "express";
import { EnrollmentController } from "./enrollment.controller";

const router = Router();
const enrollmentController = new EnrollmentController();

router.get("/", (req, res) => enrollmentController.getAll(req, res));
router.get("/:id", (req, res) => enrollmentController.getById(req, res));
router.post("/", (req, res) => enrollmentController.create(req, res));
router.put("/:id", (req, res) => enrollmentController.update(req, res));
router.delete("/:id", (req, res) => enrollmentController.delete(req, res));

export default router;
