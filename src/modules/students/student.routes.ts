import { Router } from "express";
import { StudentController } from "./student.controller";

const router = Router();
const studentController = new StudentController();

router.get("/", (req, res) => studentController.getAll(req, res));
router.get("/:id", (req, res) => studentController.getById(req, res));
router.post("/register-with-user", (req, res) =>
  studentController.createWithUser(req, res)
);
router.post("/", (req, res) => studentController.create(req, res));
router.put("/:id", (req, res) => studentController.update(req, res));
router.delete("/:id", (req, res) => studentController.delete(req, res));

export default router;
