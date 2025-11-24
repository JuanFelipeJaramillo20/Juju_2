import { Router } from 'express';
import { listMyTicketsHandler, createTicketHandler } from './controller';

const router = Router();

router.get('/', listMyTicketsHandler);
router.post('/', createTicketHandler);

export default router;
