import { Router } from "express";
import { StudentDeviceController } from "./studentDevice.controller";

const router = Router();
const studentDeviceController = new StudentDeviceController();

router.get("/active", (req, res) =>
  studentDeviceController.getByStudent(req, res)
);
router.get("/all", (req, res) =>
  studentDeviceController.getAllByStudent(req, res)
);
router.post("/", (req, res) => studentDeviceController.create(req, res));
router.put("/:id", (req, res) => studentDeviceController.update(req, res));
router.delete("/:id", (req, res) => studentDeviceController.remove(req, res));

export default router;
