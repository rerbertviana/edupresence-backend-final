import { Router } from 'express';
import { CourseController } from './course.controller';

const router = Router();
const courseController = new CourseController();

router.get('/', (req, res) => courseController.getAll(req, res));

router.get('/:id', (req, res) => courseController.getById(req, res));

router.post('/', (req, res) => courseController.create(req, res));

router.put('/:id', (req, res) => courseController.update(req, res));

router.delete('/:id', (req, res) => courseController.delete(req, res));

export default router;
