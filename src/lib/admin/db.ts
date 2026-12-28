import { Pool } from "@neondatabase/serverless";

declare global {
  var __gendamNeonPool: Pool | undefined;
  var __gendamSchemaPromise: Promise<void> | undefined;
}

async function initializeContentMetadata(pool: Pool): Promise<void> {
  await pool.query(`
    ALTER TABLE contents
      ADD COLUMN IF NOT EXISTS featured_image_alt TEXT NOT NULL DEFAULT '',
      ADD COLUMN IF NOT EXISTS og_title TEXT NOT NULL DEFAULT '',
      ADD COLUMN IF NOT EXISTS og_description TEXT NOT NULL DEFAULT '',
      ADD COLUMN IF NOT EXISTS og_image TEXT NOT NULL DEFAULT '',
      ADD COLUMN IF NOT EXISTS no_index BOOLEAN NOT NULL DEFAULT FALSE
  `);
}

export async function getDb(): Promise<Pool> {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL must be configured to access the application database.");
  }

  if (!global.__gendamNeonPool) {
    global.__gendamNeonPool = new Pool({ connectionString });
  }
  if (!global.__gendamSchemaPromise) {
    global.__gendamSchemaPromise = initializeContentMetadata(global.__gendamNeonPool).catch((error) => {
      global.__gendamSchemaPromise = undefined;
      throw error;
    });
  }
  await global.__gendamSchemaPromise;
  return global.__gendamNeonPool;
}

export async function logAdminActivity(
  actorId: number | null,
  actorName: string,
  action: string,
  entityType: string,
  entityLabel: string
): Promise<void> {
  const db = await getDb();
  await db.query(
    `INSERT INTO activity_logs (actor_id, actor_name, action, entity_type, entity_label, created_at)
     VALUES ($1, $2, $3, $4, $5, $6)`,
    [actorId, actorName, action, entityType, entityLabel, new Date().toISOString()]
  );
}
