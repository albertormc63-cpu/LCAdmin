//importamos los elemntos necesarios para crear la tabla de usuarios de la base de datos con Drizzle ORM
import { pgTable, uuid, varchar, integer, boolean, date, check } from "drizzle-orm/pg-core";
//importamos sql de drizzle para poder conectar a la BD y hacer consltas
import { sql } from "drizzle-orm";

//creamos la tabla de usuarios con Drizzle ORM
export const users = pgTable("users", {
    id: uuid("id").defaultRandom().primaryKey(),
    name: varchar("name", { length: 150 }).notNull(),
    username: varchar("username", { length: 150 }).notNull().unique(),
    passwordHash: varchar("password_hash", { length: 255 }).notNull(),
    isActive: boolean("is_active").default(true).notNull(),
});

export const tandas = pgTable("tandas", {
    id: uuid("id").defaultRandom().primaryKey(),
    numeroTanda: integer("numero_tanda").notNull().unique(),
    start_date: date("start_date").notNull(),
    end_date: date("end_date").notNull(),
}, (table) => [
    check(
        "tandas_fechas_validas",
        sql`${table.end_date} >= ${table.start_date}`
    ),
]
);