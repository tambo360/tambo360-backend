import { Router } from "express";
import { authenticate } from "../middleware/authMiddleware";
import { orgContext, estContext, requireOrgAccess, establecimientoRequireOrgAccess, requireRoles } from "../middleware/orgMiddleware";
import { crear, listar, getResumen, actualizar, eliminar, getCostosCategoriaFormdata } from "../controllers/costoGeneralController";
import { RolEstablecimiento } from "@prisma/client";
import { tamboCrudLimiter, tamboGetLimiter } from "../middleware/RateLimit";

const router = Router();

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

router.post("/", requireRoles({ est: [RolEstablecimiento.OWNER, RolEstablecimiento.ADMIN] }), crear);
router.get("/resumen", requireRoles({ est: [RolEstablecimiento.OWNER, RolEstablecimiento.ADMIN] }), getResumen);
router.get("/", listar);
router.patch("/:id", requireRoles({ est: [RolEstablecimiento.OWNER, RolEstablecimiento.ADMIN] }), actualizar);
router.delete("/:id", requireRoles({ est: [RolEstablecimiento.OWNER, RolEstablecimiento.ADMIN] }), eliminar);


//Rutas de Informacion
router.get("/costos-categoria/form-data", getCostosCategoriaFormdata);

export default router;