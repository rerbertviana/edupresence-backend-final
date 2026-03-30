import { Router } from "express";
import { SubjectController } from "./subject.controller";

const router = Router();
const subjectController = new SubjectController();

router.get("/", (req, res) => subjectController.getAll(req, res));

router.get("/:id", (req, res) => subjectController.getById(req, res));

router.post("/", (req, res) => subjectController.create(req, res));

router.put("/:id", (req, res) => subjectController.update(req, res));

router.delete("/:id", (req, res) => subjectController.delete(req, res));

export default router;
