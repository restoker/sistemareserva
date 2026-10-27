'use server';

import db from "@/server";
import { habitacion, huesped, pais, tipoDocumento } from "@/server/schema";
import { and, asc, count, desc, eq, ilike, or, sql, SQL } from "drizzle-orm";

export type HuespedSegmentFilter =
    | "todos"
    | "nacionales"
    | "extranjeros"
    | "empresas"
    | "observaciones";

export type HuespedSortColumn =
    | "id"
    | "nombre"
    | "documento"
    | "pais"
    | "habitacion"
    | "telefono"
    | "observacion";

export interface GetHuespedesPaginatedParams {
    page?: number;
    pageSize?: number;
    segment?: HuespedSegmentFilter;
    docType?: string;
    q?: string;
    sortColumn?: HuespedSortColumn;
    sortDirection?: "ascending" | "descending";
}

export interface HuespedesKpiSummary {
    total: number;
    nacionales: number;
    extranjeros: number;
    nacionalesPct: number;
    paisesUnicos: number;
    foreignCountriesCount: number;
    empresas: number;
    naturales: number;
    conEstadia: number;
    conContacto: number;
    conObservacion: number;
    docTypes: Array<{
        id: string;
        nombre: string;
        count: number;
    }>;
}

const NATIONAL_COUNTRY_CODES_SQL = sql`('', 'pe', 'per', 'peru', 'perú')`;

function buildHuespedWhereClause({
    segment = "todos",
    docType = "all",
    q = "",
}: {
    segment?: HuespedSegmentFilter;
    docType?: string;
    q?: string;
}): SQL | undefined {
    const conditions: SQL[] = [];

    // 1. Segment filter in SQL
    if (segment === "nacionales") {
        conditions.push(
            sql`lower(trim(coalesce(${huesped.pais}, ''))) in ${NATIONAL_COUNTRY_CODES_SQL}`
        );
    } else if (segment === "extranjeros") {
        conditions.push(
            sql`lower(trim(coalesce(${huesped.pais}, ''))) not in ${NATIONAL_COUNTRY_CODES_SQL}`
        );
    } else if (segment === "empresas") {
        conditions.push(
            sql`(${huesped.tipoHuesped} = 'empresa' or trim(coalesce(${huesped.facurarRazonSocial}, '')) <> '')`
        );
    } else if (segment === "observaciones") {
        conditions.push(sql`trim(coalesce(${huesped.observation}, '')) <> ''`);
    }

    // 2. Document type filter in SQL
    if (docType && docType !== "all") {
        const cleanDoc = docType.trim();
        conditions.push(
            sql`(${huesped.tipoDocumentoId} = ${cleanDoc} or exists (
                select 1 from ${tipoDocumento} td
                where td.id = ${huesped.tipoDocumentoId}
                and upper(trim(td.nombre)) = ${cleanDoc.toUpperCase()}
            ))`
        );
    }

    // 3. Multi-field search filter in SQL
    const trimmedQuery = q.trim();
    if (trimmedQuery !== "") {
        const pattern = `%${trimmedQuery}%`;
        const searchOr = or(
            ilike(huesped.nombreCompleto, pattern),
            ilike(huesped.numeroDocumento, pattern),
            ilike(huesped.telefono, pattern),
            ilike(huesped.email, pattern),
            ilike(huesped.pais, pattern),
            ilike(huesped.ciudad, pattern),
            ilike(huesped.observation, pattern),
            sql`exists (
                select 1 from ${pais} p
                where lower(trim(p.id)) = lower(trim(${huesped.pais}))
                and p.nombre ilike ${pattern}
            )`,
            sql`exists (
                select 1 from ${habitacion} hab
                where hab.id = ${huesped.habitacionId}
                and cast(hab.numero as text) ilike ${pattern}
            )`
        );
        if (searchOr) {
            conditions.push(searchOr);
        }
    }

    return conditions.length > 0 ? and(...conditions) : undefined;
}

export async function getHuespedesPaginatedAction(
    params: GetHuespedesPaginatedParams = {}
) {
    const validSizes = [10, 15, 25, 50];
    const rawSize = Number(params.pageSize) || 10;
    const pageSize = validSizes.includes(rawSize) ? rawSize : 10;

    const rawPage = Number(params.page) || 1;
    let currentPage = rawPage < 1 ? 1 : rawPage;

    const segment: HuespedSegmentFilter =
        params.segment === "nacionales" ||
        params.segment === "extranjeros" ||
        params.segment === "empresas" ||
        params.segment === "observaciones"
            ? params.segment
            : "todos";

    const docType = params.docType?.trim() || "all";
    const q = params.q?.trim() || "";
    const sortColumn: HuespedSortColumn = params.sortColumn || "id";
    const sortDirection =
        params.sortDirection === "ascending" ? "ascending" : "descending";

    const whereClause = buildHuespedWhereClause({ segment, docType, q });

    try {
        // Run aggregate counts and filtered count in parallel
        const [filteredCountResult, kpiResult, docTypesResult] = await Promise.all([
            db
                .select({ count: count() })
                .from(huesped)
                .where(whereClause),
            db
                .select({
                    total: sql<number>`count(*)::int`,
                    nacionales: sql<number>`count(*) filter (where lower(trim(coalesce(${huesped.pais}, ''))) in ${NATIONAL_COUNTRY_CODES_SQL})::int`,
                    extranjeros: sql<number>`count(*) filter (where lower(trim(coalesce(${huesped.pais}, ''))) not in ${NATIONAL_COUNTRY_CODES_SQL})::int`,
                    paisesUnicos: sql<number>`count(distinct case when lower(trim(coalesce(${huesped.pais}, ''))) in ${NATIONAL_COUNTRY_CODES_SQL} then 'pe' else lower(trim(${huesped.pais})) end)::int`,
                    foreignCountriesCount: sql<number>`count(distinct lower(trim(${huesped.pais}))) filter (where lower(trim(coalesce(${huesped.pais}, ''))) not in ${NATIONAL_COUNTRY_CODES_SQL})::int`,
                    empresas: sql<number>`count(*) filter (where ${huesped.tipoHuesped} = 'empresa' or trim(coalesce(${huesped.facurarRazonSocial}, '')) <> '')::int`,
                    naturales: sql<number>`count(*) filter (where coalesce(${huesped.tipoHuesped}, 'natural') = 'natural' and trim(coalesce(${huesped.facurarRazonSocial}, '')) = '')::int`,
                    conEstadia: sql<number>`count(*) filter (where ${huesped.habitacionId} is not null or ${huesped.estadiaId} is not null)::int`,
                    conContacto: sql<number>`count(*) filter (where trim(coalesce(${huesped.telefono}, '')) <> '' or trim(coalesce(${huesped.email}, '')) <> '')::int`,
                    conObservacion: sql<number>`count(*) filter (where trim(coalesce(${huesped.observation}, '')) <> '')::int`,
                })
                .from(huesped),
            db
                .select({
                    id: tipoDocumento.id,
                    nombre: tipoDocumento.nombre,
                    count: sql<number>`count(${huesped.id})::int`,
                })
                .from(tipoDocumento)
                .leftJoin(huesped, eq(huesped.tipoDocumentoId, tipoDocumento.id))
                .groupBy(tipoDocumento.id, tipoDocumento.nombre)
                .orderBy(sql`count(${huesped.id}) desc`),
        ]);

        const filteredTotal = Number(filteredCountResult[0]?.count ?? 0);
        const totalPages = Math.max(1, Math.ceil(filteredTotal / pageSize));

        if (currentPage > totalPages) {
            currentPage = totalPages;
        }

        const offsetValue = (currentPage - 1) * pageSize;

        // Determine SQL ORDER BY column
        const dirFn = sortDirection === "ascending" ? asc : desc;
        const orderByClause = (() => {
            switch (sortColumn) {
                case "nombre":
                    return [dirFn(huesped.nombreCompleto), desc(huesped.id)];
                case "documento":
                    return [dirFn(huesped.numeroDocumento), desc(huesped.id)];
                case "pais":
                    return [dirFn(huesped.pais), desc(huesped.id)];
                case "habitacion":
                    return [dirFn(huesped.habitacionId), desc(huesped.id)];
                case "telefono":
                    return [dirFn(huesped.telefono), desc(huesped.id)];
                case "observacion":
                    return [dirFn(huesped.observation), desc(huesped.id)];
                case "id":
                default:
                    return [dirFn(huesped.id)];
            }
        })();

        // Fetch only the current page of rows
        const huespedesPage = await db.query.huesped.findMany({
            where: whereClause,
            with: {
                tipoDocumento: {
                    columns: {
                        nombre: true,
                        id: true,
                    },
                },
                habitacion: {
                    with: {
                        tipoHabitacion: true,
                    },
                },
                estadias: true,
            },
            orderBy: orderByClause,
            limit: pageSize,
            offset: offsetValue,
        });

        const rawKpi = kpiResult[0];
        const total = Number(rawKpi?.total ?? 0);
        const nacionales = Number(rawKpi?.nacionales ?? 0);
        const extranjeros = Number(rawKpi?.extranjeros ?? 0);
        const nacionalesPct = total > 0 ? Math.round((nacionales / total) * 100) : 0;

        const summary: HuespedesKpiSummary = {
            total,
            nacionales,
            extranjeros,
            nacionalesPct,
            paisesUnicos: Number(rawKpi?.paisesUnicos ?? 0),
            foreignCountriesCount: Number(rawKpi?.foreignCountriesCount ?? 0),
            empresas: Number(rawKpi?.empresas ?? 0),
            naturales: Number(rawKpi?.naturales ?? 0),
            conEstadia: Number(rawKpi?.conEstadia ?? 0),
            conContacto: Number(rawKpi?.conContacto ?? 0),
            conObservacion: Number(rawKpi?.conObservacion ?? 0),
            docTypes: docTypesResult
                .filter((d) => Number(d.count) > 0)
                .map((d) => ({
                    id: d.id,
                    nombre: d.nombre.trim().toUpperCase(),
                    count: Number(d.count),
                })),
        };

        return {
            huespedes: huespedesPage,
            filteredTotal,
            currentPage,
            pageSize,
            totalPages,
            summary,
        };
    } catch (error) {
        console.error("Error en getHuespedesPaginatedAction:", error);
        return {
            huespedes: [],
            filteredTotal: 0,
            currentPage: 1,
            pageSize,
            totalPages: 1,
            summary: {
                total: 0,
                nacionales: 0,
                extranjeros: 0,
                nacionalesPct: 0,
                paisesUnicos: 0,
                foreignCountriesCount: 0,
                empresas: 0,
                naturales: 0,
                conEstadia: 0,
                conContacto: 0,
                conObservacion: 0,
                docTypes: [],
            },
        };
    }
}