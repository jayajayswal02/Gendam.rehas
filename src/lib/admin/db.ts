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

async function initializeLeadSchema(pool: Pool): Promise<void> {
  const statements = [
    `CREATE TABLE IF NOT EXISTS leads (
      id SERIAL PRIMARY KEY,
      full_name TEXT NOT NULL,
      country_code TEXT NOT NULL,
      calling_code TEXT NOT NULL,
      phone_number TEXT NOT NULL,
      phone_e164 TEXT NOT NULL UNIQUE,
      service_id INTEGER REFERENCES contents(id) ON DELETE SET NULL,
      service_label TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'NEW'
        CHECK (status IN ('NEW', 'CONTACTED', 'INTERESTED', 'FOLLOW_UP', 'CONVERTED', 'NOT_INTERESTED')),
      language TEXT NOT NULL DEFAULT 'en' CHECK (language IN ('en', 'hi')),
      consent_at TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      updated_by INTEGER REFERENCES users(id) ON DELETE SET NULL
    )`,
    `CREATE TABLE IF NOT EXISTS lead_notes (
      id SERIAL PRIMARY KEY,
      lead_id INTEGER NOT NULL REFERENCES leads(id) ON DELETE CASCADE,
      note TEXT NOT NULL,
      created_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
      updated_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS lead_activities (
      id SERIAL PRIMARY KEY,
      lead_id INTEGER NOT NULL REFERENCES leads(id) ON DELETE CASCADE,
      actor_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
      action TEXT NOT NULL,
      details TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS lead_submission_limits (
      ip_hash TEXT PRIMARY KEY,
      window_started_at TEXT NOT NULL,
      request_count INTEGER NOT NULL DEFAULT 1
    )`,
    `CREATE TABLE IF NOT EXISTS lead_contact_settings (
      id SMALLINT PRIMARY KEY CHECK (id = 1),
      whatsapp_number TEXT NOT NULL DEFAULT '',
      email TEXT NOT NULL DEFAULT '',
      whatsapp_message TEXT NOT NULL DEFAULT '',
      whatsapp_enabled BOOLEAN NOT NULL DEFAULT FALSE,
      email_enabled BOOLEAN NOT NULL DEFAULT FALSE,
      popup_enabled BOOLEAN NOT NULL DEFAULT TRUE,
      popup_delay_seconds INTEGER NOT NULL DEFAULT 30 CHECK (popup_delay_seconds BETWEEN 5 AND 3600),
      updated_at TEXT NOT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS contact_clicks (
      id SERIAL PRIMARY KEY,
      click_type TEXT NOT NULL CHECK (click_type IN ('WHATSAPP', 'EMAIL')),
      ip_address TEXT NOT NULL DEFAULT '',
      browser TEXT NOT NULL DEFAULT '',
      device_type TEXT NOT NULL DEFAULT 'unknown',
      user_agent TEXT NOT NULL DEFAULT '',
      path TEXT NOT NULL DEFAULT '/',
      created_at TEXT NOT NULL
    )`,
    "CREATE INDEX IF NOT EXISTS leads_status_created_idx ON leads (status, created_at DESC)",
    "CREATE INDEX IF NOT EXISTS leads_name_idx ON leads (lower(full_name))",
    "CREATE INDEX IF NOT EXISTS lead_notes_lead_created_idx ON lead_notes (lead_id, created_at DESC)",
    "CREATE INDEX IF NOT EXISTS lead_activities_lead_created_idx ON lead_activities (lead_id, created_at DESC)",
    "CREATE INDEX IF NOT EXISTS lead_submission_limits_window_idx ON lead_submission_limits (window_started_at)",
  ];

  for (const statement of statements) {
    await pool.query(statement);
  }

}

async function initializeBlogLikes(pool: Pool): Promise<void> {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS blog_likes (
      content_id INTEGER NOT NULL REFERENCES contents(id) ON DELETE CASCADE,
      liker_key TEXT NOT NULL,
      created_at TEXT NOT NULL,
      PRIMARY KEY (content_id, liker_key)
    )
  `);
  await pool.query(
    "CREATE INDEX IF NOT EXISTS blog_likes_content_idx ON blog_likes (content_id)"
  );
}

export async function getDb(): Promise<Pool> {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL must be configured to access the application database.");
  }

  const pool = global.__gendamNeonPool ?? new Pool({ connectionString });
  global.__gendamNeonPool = pool;
  if (!global.__gendamSchemaPromise) {
    global.__gendamSchemaPromise = (async () => {
      await initializeContentMetadata(pool);
      await initializeLeadSchema(pool);
      await initializeBlogLikes(pool);
    })().catch((error) => {
      global.__gendamSchemaPromise = undefined;
      throw error;
    });
  }
  await global.__gendamSchemaPromise;
  return pool;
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
