import { Router } from 'express';
import { getDashboardSummary } from '../controllers/dashboardController';
import { authenticateJWT } from '../middlewares/authMiddleware';

const router = Router();

router.use(authenticateJWT);
router.get('/', getDashboardSummary);

export default router;
