/**
 * Pins the integration harness contract: the test database enforces foreign
 * keys exactly like production, because it is built from the same script.
 * Without this, a buggy write like sectionId=0 (#86) would slip through.
 */
import { describe, it, expect } from "vitest";
import "./integration-setup";
import { seedPage, db } from "./integration-setup";
import { sql } from "drizzle-orm";

describe("[integration] harness contract", () => {
  it("enforces foreign keys (orphan section_id insert must throw)", async () => {
    const page = await seedPage();
    await expect(
      db.execute(
        sql`INSERT INTO links (page_id, title, url, type, order_index, is_active, section_id)
            VALUES (${page.id}, 'orphan probe', 'https://example.com', 'url', 0, true, 999999)`,
      ),
    ).rejects.toThrow();
  });
});
