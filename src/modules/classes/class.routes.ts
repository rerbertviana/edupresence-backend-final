import { Router } from 'express';
import { ClassController } from './class.controller';

const router = Router();
const classController = new ClassController();

router.get('/', (req, res) => classController.getAll(req, res));

router.get('/:id', (req, res) => classController.getById(req, res));

router.post('/', (req, res) => classController.create(req, res));

router.put('/:id', (req, res) => classController.update(req, res));

router.delete('/:id', (req, res) => classController.delete(req, res));

export default router;
