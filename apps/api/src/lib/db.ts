import * as schema from '@nomad-counter/db'
import { drizzle } from 'drizzle-orm/d1'

export const createDb = (database: D1Database) => drizzle(database, { schema })
