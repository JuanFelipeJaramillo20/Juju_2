import { Router } from 'express';
import { listMyCertificates, issueCertificateHandler } from './controller';

const router = Router();

router.get('/', listMyCertificates);
router.post('/:courseId', issueCertificateHandler);

export default router;
