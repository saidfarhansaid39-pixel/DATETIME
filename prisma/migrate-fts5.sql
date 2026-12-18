-- Create FTS5 virtual table for SearchEntry
CREATE VIRTUAL TABLE IF NOT EXISTS search_entry_fts USING fts5(
  name,
  context,
  tags,
  content='SearchEntry',
  content_rowid='rowid',
  tokenize='trigram'
);

-- Triggers to keep FTS5 in sync with SearchEntry
CREATE TRIGGER IF NOT EXISTS search_entry_ai AFTER INSERT ON SearchEntry BEGIN
  INSERT INTO search_entry_fts(rowid, name, context, tags)
  VALUES (new.rowid, new.name, new.context, new.tags);
END;

CREATE TRIGGER IF NOT EXISTS search_entry_ad AFTER DELETE ON SearchEntry BEGIN
  INSERT INTO search_entry_fts(search_entry_fts, rowid, name, context, tags)
  VALUES ('delete', old.rowid, old.name, old.context, old.tags);
END;

CREATE TRIGGER IF NOT EXISTS search_entry_au AFTER UPDATE ON SearchEntry BEGIN
  INSERT INTO search_entry_fts(search_entry_fts, rowid, name, context, tags)
  VALUES ('delete', old.rowid, old.name, old.context, old.tags);
  INSERT INTO search_entry_fts(rowid, name, context, tags)
  VALUES (new.rowid, new.name, new.context, new.tags);
END;
