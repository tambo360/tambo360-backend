/*
  Warnings:

  - The values [COOPERTIVA] on the enum `VentaLeche` will be removed. If these variants are still used in the database, this will fail.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "VentaLeche_new" AS ENUM ('INDUSTRIA', 'COOPERATIVA', 'ELABORACION_PROPIA', 'VENTA_DIRECTA_MERCADO_LOCAL');
ALTER TABLE "configuracion" ALTER COLUMN "ventaLeche" TYPE "VentaLeche_new" USING ("ventaLeche"::text::"VentaLeche_new");
ALTER TYPE "VentaLeche" RENAME TO "VentaLeche_old";
ALTER TYPE "VentaLeche_new" RENAME TO "VentaLeche";
DROP TYPE "VentaLeche_old";
COMMIT;
