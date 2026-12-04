import { Router } from 'express';
import {
  deleteAssetHandler,
  getAssetById,
  getAssets,
  postAsset,
  putAsset,
} from '../controllers/assetController';
import { authenticateJWT } from '../middlewares/authMiddleware';
import { authorizeRoles } from '../middlewares/roleMiddleware';

const router = Router();

router.use(authenticateJWT);

router.get('/', getAssets);
router.get('/:id', getAssetById);
router.post('/', authorizeRoles('Administrador', 'Analista de Ciberseguridad'), postAsset);
router.put('/:id', authorizeRoles('Administrador', 'Analista de Ciberseguridad'), putAsset);
router.delete('/:id', authorizeRoles('Administrador'), deleteAssetHandler);

export default router;
