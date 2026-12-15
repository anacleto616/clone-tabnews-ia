import database from "../../../../infra/database";

export const dynamic = "force-dynamic";

export async function GET() {
  const { rows } = await database.query(`
    SELECT
      split_part(current_setting('server_version'), ' ', 1) AS version,
      current_setting('max_connections')::int AS max_connections,
      count(*)::int AS opened_connections
    FROM pg_stat_activity
    WHERE datname = current_database() AND backend_type = 'client backend'
  `);

  return Response.json({
    updated_at: new Date().toISOString(),
    dependencies: { database: { ...rows[0], version: "0.0" } },
  });
}
