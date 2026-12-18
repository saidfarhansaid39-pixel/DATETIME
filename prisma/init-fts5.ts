import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function initFts5() {
  await prisma.$queryRawUnsafe(
    "CREATE VIRTUAL TABLE IF NOT EXISTS search_entry_fts USING fts5(name, context, tags, content='SearchEntry', content_rowid='rowid', tokenize='trigram')"
  );
  console.log("FTS5 table created");

  await prisma.$queryRawUnsafe(
    "CREATE TRIGGER IF NOT EXISTS search_entry_ai AFTER INSERT ON SearchEntry BEGIN INSERT INTO search_entry_fts(rowid, name, context, tags) VALUES (new.rowid, new.name, new.context, new.tags); END"
  );
  await prisma.$queryRawUnsafe(
    "CREATE TRIGGER IF NOT EXISTS search_entry_ad AFTER DELETE ON SearchEntry BEGIN INSERT INTO search_entry_fts(search_entry_fts, rowid, name, context, tags) VALUES ('delete', old.rowid, old.name, old.context, old.tags); END"
  );
  await prisma.$queryRawUnsafe(
    "CREATE TRIGGER IF NOT EXISTS search_entry_au AFTER UPDATE ON SearchEntry BEGIN INSERT INTO search_entry_fts(search_entry_fts, rowid, name, context, tags) VALUES ('delete', old.rowid, old.name, old.context, old.tags); INSERT INTO search_entry_fts(rowid, name, context, tags) VALUES (new.rowid, new.name, new.context, new.tags); END"
  );
  console.log("FTS5 triggers created");

  // Rebuild FTS index from content table
  await prisma.$queryRawUnsafe(
    "INSERT INTO search_entry_fts(search_entry_fts) VALUES('rebuild')"
  );
  console.log("FTS5 index rebuilt");
}

initFts5()
  .catch((e) => {
    console.error("FTS5 migration failed:", e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
