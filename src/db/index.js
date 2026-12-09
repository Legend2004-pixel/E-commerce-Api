import { drizzle } from "drizzle-orm/node-postgres"
import { eq } from "drizzle-orm"
import {userTable} from "./schema.ts"

const db = drizzle(process.env.DATABASE_URL);

export default db