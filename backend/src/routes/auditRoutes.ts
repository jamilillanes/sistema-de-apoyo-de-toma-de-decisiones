import { Router } from 'express';
import { getAuditLogs } from '../controllers/auditController';
import { authenticateJWT } from '../middlewares/authMiddleware';
import { authorizeRoles } from '../middlewares/roleMiddleware';

const router = Router();

router.use(authenticateJWT);

router.get('/', authorizeRoles('Administrador', 'Comandante de Crisis'), getAuditLogs);

export default router;
