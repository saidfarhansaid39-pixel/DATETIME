import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function run() {
  const results = await prisma.$queryRawUnsafe(`
    SELECT se.name, se.context
    FROM search_entry_fts
    JOIN SearchEntry se ON se.rowid = search_entry_fts.rowid
    WHERE search_entry_fts MATCH 'New Yok'
    LIMIT 5
  `);
  console.log("Results for 'New Yok':", JSON.stringify(results, null, 2));
  
  const results2 = await prisma.$queryRawUnsafe(`
    SELECT se.name, se.context
    FROM search_entry_fts
    JOIN SearchEntry se ON se.rowid = search_entry_fts.rowid
    WHERE search_entry_fts MATCH 'Toky'
    LIMIT 5
  `);
  console.log("Results for 'Toky':", JSON.stringify(results2, null, 2));

  await prisma.$disconnect();
}

run().catch(console.error);
