CREATE TABLE IF NOT EXISTS tap_counts (
  day TEXT NOT NULL,
  action TEXT NOT NULL,
  page TEXT NOT NULL,
  count INTEGER NOT NULL,
  PRIMARY KEY (day, action, page)
) WITHOUT ROWID;
