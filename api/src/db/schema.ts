//importamos los elemntos necesarios para crear la tabla de usuarios de la base de datos con Drizzle ORM
import { 
    pgTable,
    uuid,
    varchar,
    integer,
    boolean,
    date,
    check,
    smallint,
    unique,
    text,
    timestamp,
    bigint
 } from "drizzle-orm/pg-core";
//importamos sql de drizzle para poder conectar a la BD y hacer consltas
import { sql } from "drizzle-orm";

//creamos la tabla de usuarios con Drizzle ORM
//1- tabla de usuarios
export const usuarios = pgTable("usuarios", {
    id: uuid("id").defaultRandom().primaryKey(),
    nombre: varchar("nombre", { length: 150 }).notNull(),
    nombreUsuario: varchar("nombre_usuario", { length: 150 }).notNull().unique(),
    passwordHash: varchar("password_hash", { length: 255 }).notNull(),
    isActive: boolean("is_active").default(true).notNull(),
});

//2- tabla de tandas
export const tandas = pgTable("tandas", {
    id: uuid("id").defaultRandom().primaryKey(),
    numeroTanda: integer("numero_tanda").notNull().unique(),
    fechaInicio: date("fecha_inicio").notNull(),
    fechaFin: date("fecha_fin").notNull(),
    }, (table) => [
        check(
            "tandas_fechas_validas",
            sql`${table.fechaFin} >= ${table.fechaInicio}`
        ),
        check(
            "tandas_numero_tanda_positivo",
            sql`${table.numeroTanda} > 0`
        )
    ]
);

//3- tabla de clientes
export const clientes = pgTable("clientes", {
    id: uuid("id").defaultRandom().primaryKey(),
    nombre: varchar("nombre", { length: 150 }).notNull(),
    telefono: varchar("telefono", { length: 20 }).notNull(),
});

//4- tabla de estados de corridos
export const c_estados = pgTable("c_estados", {
    id: smallint("id").primaryKey(),
    status: varchar("status", { length: 50 }).notNull().unique(),
});

//5- tabla de corridos
export const corridos = pgTable("corridos", {
    id: uuid("id").defaultRandom().primaryKey(),
    tandaId: uuid("tanda_id")
        .notNull()
        .references(() => tandas.id, { onDelete: "restrict" }),
    clienteId: uuid("cliente_id")
        .notNull()
        .references(() => clientes.id, { onDelete: "restrict" } ),
    numeroC: integer("numero_c").notNull(),
    titulo: varchar("titulo", { length: 150 }),
    estadoID: smallint("estado_id")
        .notNull()
        .default(1)
        .references(() => c_estados.id, { onDelete: "restrict" }),
    isActive: boolean("is_active").default(true).notNull(),
    }, (table) => [
        check(
            "corridos_numero_c_positivo",
            sql`${table.numeroC} > 0`
        ),
        unique("corridos_tanda_numero_unique")
        .on(table.tandaId, table.numeroC)
    ]
);

//6- tabla de letras de corridos
export const letras = pgTable("letras", {
    id: uuid("id").defaultRandom().primaryKey(),
    corridoId: uuid("corrido_id")
        .notNull()
        .references(() => corridos.id, { onDelete: "restrict" }),
    numeroVersion: integer("numero_version").notNull(),
    letra: text("letra").notNull(),
    cambioNota: text("cambio_nota"),
    creadoPor: uuid("creado_por")
        .notNull()
        .references(() => usuarios.id, { onDelete: "restrict" }),
    creadoAt: timestamp("creado_at", { withTimezone: true }).defaultNow().notNull(),
    }, (table) => [
        check(
            "letras_numero_version_positivo",
            sql`${table.numeroVersion} > 0`
        ),
        unique("letras_corrido_version_unique")
        .on(table.corridoId, table.numeroVersion)
    ]
);

//7- tabla de archivos de audio de corridos
export const archivosAudio = pgTable("archivos_audio", {
    id: uuid("id").defaultRandom().primaryKey(),
    corridoId: uuid("corrido_id")
        .notNull()
        .references(() => corridos.id, { onDelete: "restrict" }),
    nombreArchivo: varchar("nombre_archivo", { length: 255 }).notNull(),
    storageKey: varchar("storage_key", { length: 255 }).notNull().unique(),
    mimeType: varchar("mime_type", { length: 100 }).notNull(),
    tamanoArchivo: bigint("tamano_archivo", { mode: "number" }).notNull(),
    duracionSegundos: integer("duracion_segundos"),
    descripcion: text("descripcion"),
    subidoPor: uuid("subido_por")
        .notNull()
        .references(() => usuarios.id, { onDelete: "restrict" }),
    subidoAt: timestamp("subido_at", { withTimezone: true }).defaultNow().notNull(),
    // isActive: boolean("is_active").default(true).notNull(),
});

//8- tabla de informacion de clientes
export const informacionCliente = pgTable("informacion_cliente", {
    id: uuid("id").defaultRandom().primaryKey(),
    corridoId: uuid("corrido_id")
        .notNull()
        .references(() => corridos.id, { onDelete: "restrict" })
        .unique(),
    historia: text("historia").notNull(),
    creadoPor: uuid("creado_por")
        .notNull()
        .references(() => usuarios.id, { onDelete: "restrict" }),
    creadoAt: timestamp("creado_at", { withTimezone: true }).defaultNow().notNull(),
    actualizadoAt: timestamp("actualizado_at", { withTimezone: true }).defaultNow().notNull(),
});