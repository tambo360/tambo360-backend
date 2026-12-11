/*
  Warnings:

  - You are about to drop the column `ventaLeche` on the `LoteProduccion` table. All the data in the column will be lost.
  - Changed the type of `destino` on the `LoteProduccion` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.

*/
-- AlterTable
ALTER TABLE "LoteProduccion" DROP COLUMN "ventaLeche",
DROP COLUMN "destino",
ADD COLUMN     "destino" "VentaLeche" NOT NULL;

-- AddForeignKey
ALTER TABLE "MovimientoAnimal" ADD CONSTRAINT "MovimientoAnimal_rodeoOrigen_fkey" FOREIGN KEY ("rodeoOrigen") REFERENCES "Rodeo"("idRodeo") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MovimientoAnimal" ADD CONSTRAINT "MovimientoAnimal_rodeoDestino_fkey" FOREIGN KEY ("rodeoDestino") REFERENCES "Rodeo"("idRodeo") ON DELETE SET NULL ON UPDATE CASCADE;
