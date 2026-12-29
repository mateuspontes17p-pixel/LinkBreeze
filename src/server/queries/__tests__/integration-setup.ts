/**
 * Integration test setup: a fresh in-memory Postgres (PGlite, pure WASM) for
 * each test file, built from the same scripts that create the area in
 * Supabase. This mocks @/db so the queries module talks to a real engine.
 */
import { vi } from "vitest";
import { criarBancoDeTeste } from "@/db/__tests__/banco-de-teste";
import * as schema from "@/db/schema";

const { db, cliente } = await criarBancoDeTeste();

// Mock @/db so all queries go through our sql.js connection
vi.mock("@/db", () => ({ db, schema }));
// Mock the singleton that was already loaded
vi.mock("@/lib/auth", () => ({
  getSession: vi.fn(async () => ({ userId: 1, username: "admin", exp: Date.now() + 60000, pv: 1 })),
  hashPassword: vi.fn(async (s: string) => `hashed-${s}`),
  verifyPassword: vi.fn(async () => true),
  createSession: vi.fn(async () => {}),
  destroySession: vi.fn(async () => {}),
}));

// #124: the capability gates resolve the session user's role ROW from the DB.
// Seed the admin (role text 'admin'; role_id NULL maps through the legacy
// text to ADMIN capabilities) so instance-level actions are authorized.
try {
  await db.insert(schema.users).values({ username: "admin", passwordHash: "seed", role: "admin" });
} catch {
  // already seeded (hot module reload)
}

// Re-export for use in tests
export { db, cliente, schema };

// ─── Seed helpers ─────────────────────────────────────────

export async function seedPage(overrides: Partial<typeof schema.pages.$inferInsert> = {}) {
  return (await db
    .insert(schema.pages)
    .values({
      slug: "test-page",
      title: "Test Page",
      bio: "Test bio",
      isDefault: true,
      isPublished: true,
      socialLinks: "[]",
      ...overrides,
    })
    .returning())[0];
}

export async function seedTheme(overrides: Partial<typeof schema.themes.$inferInsert> = {}) {
  return (await db
    .insert(schema.themes)
    .values({
      name: "Test Theme",
      isActive: true,
      isPreset: false,
      ...overrides,
    })
    .returning())[0];
}

export async function seedLink(overrides: Partial<typeof schema.links.$inferInsert> = {}) {
  return (await db
    .insert(schema.links)
    .values({
      pageId: 1,
      title: "Test Link",
      url: "https://example.com",
      type: "url",
      orderIndex: 0,
      isActive: true,
      ...overrides,
    })
    .returning())[0];
}
