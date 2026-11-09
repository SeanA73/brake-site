import postgres from "postgres";

const g = globalThis as unknown as { __sql?: postgres.Sql };
if (
  process.env.NODE_ENV === "development" &&
  !g.__sql &&
  (!process.env.DATABASE_URL || process.env.DATABASE_URL.includes("localhost:5432/brakes"))
) {
  console.warn("DATABASE_URL is not set to a real database — see README 'Database'");
}
export const sql: postgres.Sql =
  g.__sql ??
  postgres(process.env.DATABASE_URL || "postgres://localhost/brakes", {
    max: 10,
    idle_timeout: 30,
    prepare: false, // required for Supabase's transaction pooler; harmless elsewhere
    onnotice: () => {},
  });
if (process.env.NODE_ENV !== "production") g.__sql = sql;
