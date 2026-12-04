import { Router } from 'express';
import { getDecisions, postDecision } from '../controllers/decisionController';
import { authenticateJWT } from '../middlewares/authMiddleware';
import { authorizeRoles } from '../middlewares/roleMiddleware';

const router = Router();

router.use(authenticateJWT);

router.get('/', getDecisions);
router.post('/', authorizeRoles('Administrador', 'Comandante de Crisis'), postDecision);

export default router;
