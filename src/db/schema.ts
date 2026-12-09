import { integer, pgTable, varchar, decimal } from "drizzle-orm/pg-core";

export const userTable = pgTable("users", {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    firstname: varchar({ length: 255 }).notNull(),
    lastname: varchar({ length: 255 }).notNull(),
    gender: varchar({ length: 255 }).notNull(),
    email: varchar({ length:255 }).notNull().unique(),
    password: varchar({ length: 255 }).notNull(),
    number: varchar({ length: 255 }).notNull()
})