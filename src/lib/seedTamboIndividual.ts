import { prisma } from "./prisma";
import { hashPassword } from "../utils/password";
import {
    Animal,
    Categoria,
    CategoriaAnimal,
    DestinoProduccion,
    EstadoSanitarioAnimal,
    RolEstablecimiento,
    RolOrganizacion,
    TipoSeguimiento,
    Unidad,
    VentaLeche,
} from "@prisma/client";

const EMAIL = process.env.SEED_EMAIL ?? "usuario.prueba@tambo360.test";
const PASSWORD = process.env.SEED_PASSWORD ?? "Prueba123!";
const NOMBRE_ORGANIZACION = "Organización de Prueba";
const NOMBRE_ESTABLECIMIENTO = "Tambo de Prueba (individual)";

const DIA_MS = 24 * 60 * 60 * 1000;

const ANIMALES = [
    { codigo: "V001", nombre: "Manchita", diasDesdeParto: 60, litros: [20, 22, 24, 26, 28] }, // promedio 24
    { codigo: "V002", nombre: "Luna", diasDesdeParto: 120, litros: [18, 18, 18, 18, 18] }, // promedio 18
    { codigo: "V003", nombre: "Pinta", diasDesdeParto: 30, litros: [30, 31, 32] }, // promedio 31
    { codigo: "V004", nombre: "Nube", diasDesdeParto: 200, litros: [] as number[] }, // sin producción -> 0
];
const CANT_LOTES = 5;

async function obtenerProductoLeche() {
    const existente = await prisma.producto.findFirst({
        where: { nombreNormalizado: "leche entera", idOrganizacion: null },
    });
    if (existente) return existente;

    return prisma.producto.create({
        data: {
            nombre: "Leche Entera",
            categoria: Categoria.leches,
            nombreNormalizado: "leche entera",
            esSistema: true,
        },
    });
}

async function limpiar(idEstablecimiento: string) {
    await prisma.produccionAnimal.deleteMany({ where: { animal: { idEstablecimiento } } });
    await prisma.loteProduccion.deleteMany({ where: { idEstablecimiento } });
    await prisma.animal.deleteMany({ where: { idEstablecimiento } });
}

async function main() {
    const producto = await obtenerProductoLeche();

    const usuario = await prisma.usuario.upsert({
        where: { correo: EMAIL },
        update: {},
        create: {
            correo: EMAIL,
            nombre: "Usuario de Prueba",
            contrasena: await hashPassword(PASSWORD),
            verificado: true,
        },
    });

    let relacionOrg = await prisma.organizacionUsuario.findFirst({
        where: { idUsuario: usuario.idUsuario, rol: RolOrganizacion.ORG_OWNER },
    });
    if (!relacionOrg) {
        const organizacion = await prisma.organizacion.create({ data: { nombre: NOMBRE_ORGANIZACION } });
        relacionOrg = await prisma.organizacionUsuario.create({
            data: {
                idOrganizacion: organizacion.idOrganizacion,
                idUsuario: usuario.idUsuario,
                rol: RolOrganizacion.ORG_OWNER,
            },
        });
    }

    let establecimiento = await prisma.establecimiento.findFirst({
        where: { idOrganizacion: relacionOrg.idOrganizacion, nombre: NOMBRE_ESTABLECIMIENTO },
    });

    if (!establecimiento) {
        establecimiento = await prisma.establecimiento.create({
            data: {
                nombre: NOMBRE_ESTABLECIMIENTO,
                localidad: "Adrogué",
                provincia: "Buenos Aires",
                idOrganizacion: relacionOrg.idOrganizacion,
                cuestionarioCompletado: true,
                configuracions: {
                    create: {
                        cantVacas: ANIMALES.length,
                        cantOrdenies: 2,
                        promLitros: 22,
                        precioLitro: 450,
                        tipoSeguimiento: TipoSeguimiento.INDIVIDUAL,
                    },
                },
                establecimientoProductos: { create: { idProducto: producto.idProducto } },
                establecimientoOrganizacionUsuarios: {
                    create: {
                        idOrganizacionUsuario: relacionOrg.idOrganizacionUsuario,
                        rol: RolEstablecimiento.OWNER,
                    },
                },
            },
        });
    } else {
        await limpiar(establecimiento.idEstablecimiento);
    }

    const idEstablecimiento = establecimiento.idEstablecimiento;
    const ahora = Date.now();

    const animales: Animal[] = [];
    for (const a of ANIMALES) {
        animales.push(
            await prisma.animal.create({
                data: {
                    idEstablecimiento,
                    codigo: a.codigo,
                    nombre: a.nombre,
                    categoria: CategoriaAnimal.ORDENE,
                    estado: EstadoSanitarioAnimal.SANO,
                    fechaUltimoParto: new Date(ahora - a.diasDesdeParto * DIA_MS),
                },
            }),
        );
    }

    for (let i = 0; i < CANT_LOTES; i++) {
        const litrosDelLote = ANIMALES.map((a, idx) => ({ animal: animales[idx], litros: a.litros[i] })).filter(
            (x) => x.litros !== undefined,
        );
        const total = litrosDelLote.reduce((sum, x) => sum + x.litros, 0);

        await prisma.loteProduccion.create({
            data: {
                numeroLote: i + 1,
                fechaProduccion: new Date(ahora - (CANT_LOTES - 1 - i) * DIA_MS),
                idProducto: producto.idProducto,
                idEstablecimiento,
                cantidad: total,
                unidad: Unidad.litros,
                destino: VentaLeche.ELABORACION_PROPIA,
                cantBajadas: 2,
                cantAnimales: litrosDelLote.length,
                estado: true,
                produccionesIndividuales: {
                    create: litrosDelLote.map((x) => ({
                        idAnimal: x.animal.idAnimal,
                        categoria: CategoriaAnimal.ORDENE,
                        destino: DestinoProduccion.TANQUE,
                        estado: EstadoSanitarioAnimal.SANO,
                        litros: x.litros,
                    })),
                },
            },
        });
    }

    await prisma.configuracion.update({
        where: { idEstablecimiento },
        data: { ultimoNumeroLote: CANT_LOTES },
    });

    console.log("Tambo individual listo");
    console.log(`  correo:            ${EMAIL}`);
    console.log(`  establecimiento:   ${NOMBRE_ESTABLECIMIENTO}`);
    console.log(`  idEstablecimiento: ${idEstablecimiento}`);
    console.log(`  idOrganizacion:    ${relacionOrg.idOrganizacion}`);
    console.log("  promedios esperados: V001=24, V002=18, V003=31, V004=0");
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });