import "dotenv/config";
import { eq } from "drizzle-orm";
import { db } from "../src/db";
import { user } from "../src/db/schema";

async function main() {
  const email = process.argv[2];
  if (!email) {
    console.error("Usage: pnpm promote-admin <email>");
    process.exit(1);
  }
  const result = await db
    .update(user)
    .set({ role: "admin" })
    .where(eq(user.email, email))
    .returning({ id: user.id, email: user.email, role: user.role });

  if (result.length === 0) {
    console.error(`No user found with email: ${email}`);
    process.exit(1);
  }
  console.log(`✓ Promoted ${result[0].email} to admin (id=${result[0].id})`);
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
