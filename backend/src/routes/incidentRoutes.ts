import { Router } from 'express';
import {
  deleteIncidentHandler,
  getIncidentById,
  getIncidents,
  postIncident,
  putIncident,
} from '../controllers/incidentController';
import { authenticateJWT } from '../middlewares/authMiddleware';
import { authorizeRoles } from '../middlewares/roleMiddleware';

const router = Router();

router.use(authenticateJWT);

router.get('/', getIncidents);
router.get('/:id', getIncidentById);
router.post('/', authorizeRoles('Administrador', 'Analista de Ciberseguridad'), postIncident);
router.put(
  '/:id',
  authorizeRoles('Administrador', 'Analista de Ciberseguridad', 'Comandante de Crisis'),
  putIncident
);
router.delete('/:id', authorizeRoles('Administrador'), deleteIncidentHandler);

export default router;
