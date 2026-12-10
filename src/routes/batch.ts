import express from "express";
import { authenticate } from "../middleware/authMiddleware";
import { crearLote, listarLotes, eliminarLote, obtenerLote, editarLote, completarLote, getDestinoLoteFormData } from "../controllers/batchController";
import { aiLimiter, tamboCrudLimiter, tamboGetLimiter } from "../middleware/RateLimit";
import { establecimientoRequireOrgAccess, estContext, orgContext, requireOrgAccess, requireRoles } from "../middleware/orgMiddleware";
import { RolEstablecimiento } from "@prisma/client";


const router = express.Router();

router.use(authenticate);
router.use(orgContext);
router.use(requireOrgAccess);
router.use(estContext);
router.use(establecimientoRequireOrgAccess);
router.use((req, res, next) => {
    if (req.method === "GET") {
        return tamboGetLimiter(req, res, next);
    }
    return tamboCrudLimiter(req, res, next);
});

router.post('/', crearLote);

// Listar lotes paginados con filtros
router.get("/listar", listarLotes);
router.delete("/:idLote", requireRoles({ est: [RolEstablecimiento.ADMIN, RolEstablecimiento.OWNER] }), eliminarLote);
router.get("/buscar/:idLote", obtenerLote);
router.patch('/:idLote', editarLote);
router.post("/completar/:idLote", authenticate, orgContext, estContext, requireOrgAccess, establecimientoRequireOrgAccess, aiLimiter, completarLote);

//Rutas de Informacion
router.get("/destino/form-data", getDestinoLoteFormData);

export default router;
