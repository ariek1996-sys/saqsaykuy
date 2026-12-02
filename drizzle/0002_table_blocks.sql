CREATE TABLE IF NOT EXISTS `table_blocks` (
  `table_id` integer PRIMARY KEY NOT NULL,
  `reason` text DEFAULT 'Bloqueada por administración' NOT NULL,
  `blocked_at` text DEFAULT (datetime('now')) NOT NULL,
  CONSTRAINT `valid_blocked_table` CHECK(`table_id` between 1 and 6)
);
--> statement-breakpoint
CREATE TRIGGER IF NOT EXISTS reservations_no_blocked_table_insert BEFORE INSERT ON reservations
WHEN NEW.status='confirmed' AND EXISTS (
  SELECT 1 FROM table_blocks AS b WHERE b.table_id=NEW.table_id
)
BEGIN SELECT RAISE(ABORT,'table_blocked'); END;
--> statement-breakpoint
CREATE TRIGGER IF NOT EXISTS reservations_no_blocked_table_update BEFORE UPDATE ON reservations
WHEN NEW.status='confirmed' AND EXISTS (
  SELECT 1 FROM table_blocks AS b WHERE b.table_id=NEW.table_id
)
BEGIN SELECT RAISE(ABORT,'table_blocked'); END;
