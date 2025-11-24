import { Router } from 'express';
import { getCart, addItem, removeItem } from './controller';

const router = Router();

router.get('/', getCart);

router.post('/items', addItem);

router.delete('/items/:itemId', removeItem);

export default router;
