import { z } from "zod";
import { TipoMerma } from "@prisma/client";
import dayjs from "dayjs";

const ZONA_ARG = "America/Argentina/Buenos_Aires";

export const crearMermaSchema = z.object({
    id_lote: z.string().uuid("ID de lote inválido"),
    fecha: z
        .string()
        .regex(/^\d{2}\/\d{2}\/\d{4}$/, "Formato inválido, usar dd/mm/aaaa")
        .refine((val) => {
            const hoy = dayjs().tz(ZONA_ARG).startOf("day");

            // Parsear el string directamente en la zona horaria de Argentina
            const fecha = dayjs.tz(val, "DD/MM/YYYY", ZONA_ARG).startOf("day");

            if (!fecha.isValid()) return false;

            const hace7Dias = hoy.subtract(7, "day");

            return !fecha.isAfter(hoy) && !fecha.isBefore(hace7Dias);
        }, "La fecha de producción debe estar entre hoy y 7 días anteriores")
        .transform((val) => {
            const ahoraArgentina = dayjs().tz(ZONA_ARG);

            // Aplicar la misma zona horaria en el transform
            const fechaBase = dayjs.tz(val, "DD/MM/YYYY", ZONA_ARG).startOf("day");

            return fechaBase
                .hour(ahoraArgentina.hour())
                .minute(ahoraArgentina.minute())
                .second(ahoraArgentina.second())
                .toDate();
        }),
    tipoMerma: z.nativeEnum(TipoMerma, { message: "Tipo de merma inválido" }),
    cantidad: z.coerce.number().positive("La cantidad debe ser mayor a 0"),
    observaciones: z.string().max(500).optional(),
});

export const actualizarMermaSchema = z.object({
    fecha: z
        .string()
        .regex(/^\d{2}\/\d{2}\/\d{4}$/, "Formato inválido, usar dd/mm/aaaa")
        .refine((val) => {
            const hoy = dayjs().tz(ZONA_ARG).startOf("day");

            // Parsear el string directamente en la zona horaria de Argentina
            const fecha = dayjs.tz(val, "DD/MM/YYYY", ZONA_ARG).startOf("day");

            if (!fecha.isValid()) return false;

            const hace7Dias = hoy.subtract(7, "day");

            return !fecha.isAfter(hoy) && !fecha.isBefore(hace7Dias);
        }, "La fecha de producción debe estar entre hoy y 7 días anteriores")
        .transform((val) => {
            const ahoraArgentina = dayjs().tz(ZONA_ARG);

            // Aplicar la misma zona horaria en el transform
            const fechaBase = dayjs.tz(val, "DD/MM/YYYY", ZONA_ARG).startOf("day");

            return fechaBase
                .hour(ahoraArgentina.hour())
                .minute(ahoraArgentina.minute())
                .second(ahoraArgentina.second())
                .toDate();
        }).optional(),
    tipoMerma: z.nativeEnum(TipoMerma).optional(),
    cantidad: z.coerce.number().positive("La cantidad debe ser mayor a 0").optional(),
    observaciones: z.string().max(500).optional(),
});