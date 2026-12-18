import { PrismaClient } from "@prisma/client";
import { performance } from "perf_hooks";

const prisma = new PrismaClient();

async function benchmark(query, label) {
  const start = performance.now();
  
  const rows = await prisma.$queryRawUnsafe(`
    SELECT se.*
    FROM search_entry_fts
    JOIN SearchEntry se ON se.rowid = search_entry_fts.rowid
    WHERE search_entry_fts MATCH ?
    ORDER BY search_entry_fts.rank
    LIMIT 50
  `, query);

  const end = performance.now();
  console.log(`${label} ["${query}"]: ${(end - start).toFixed(3)}ms (Found ${rows.length} results)`);
  return end - start;
}

async function run() {
  console.log("🚀 Starting FTS5 Benchmark...\n");

  const queries = [
    { q: "New York", label: "Exact Match" },
    { q: "New Yok", label: "Typo-Tolerant (Trigram)" },
    { q: "London", label: "Common City" },
    { q: "United", label: "Sub-string/Trigram" },
    { q: "toky", label: "Case-insensitive/Typo" },
    { q: "York", label: "Suffix Match" },
  ];

  const results = [];
  for (const { q, label } of queries) {
    const time = await benchmark(q, label);
    results.push(time);
  }

  const avg = results.reduce((a, b) => a + b, 0) / results.length;
  console.log(`\n📊 Average Query Latency: ${avg.toFixed(3)}ms`);
  
  await prisma.$disconnect();
}

run().catch(console.error);
