import { Router } from 'express';
import {
  createUserHandler,
  getUsers,
  login,
  logout,
  me,
  toggleUserHandler,
} from '../controllers/authController';
import { authenticateJWT } from '../middlewares/authMiddleware';
import { authorizeRoles } from '../middlewares/roleMiddleware';

const router = Router();

router.post('/login', login);
router.get('/me', authenticateJWT, me);
router.post('/logout', authenticateJWT, logout);
router.get('/usuarios', authenticateJWT, authorizeRoles('Administrador'), getUsers);
router.post('/usuarios', authenticateJWT, authorizeRoles('Administrador'), createUserHandler);
router.patch(
  '/usuarios/:id/estado',
  authenticateJWT,
  authorizeRoles('Administrador'),
  toggleUserHandler
);

export default router;
