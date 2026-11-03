CREATE TRIGGER reservations_no_overlap_insert BEFORE INSERT ON reservations
WHEN NEW.status='confirmed' AND EXISTS (
 SELECT 1 FROM reservations AS r WHERE r.id<>NEW.id AND r.status='confirmed'
 AND r.date=NEW.date AND r.table_id=NEW.table_id
 AND (CAST(substr(NEW.time,1,2) AS INTEGER)*60+CAST(substr(NEW.time,4,2) AS INTEGER)) < (CAST(substr(r.time,1,2) AS INTEGER)*60+CAST(substr(r.time,4,2) AS INTEGER))+r.duration AND (CAST(substr(r.time,1,2) AS INTEGER)*60+CAST(substr(r.time,4,2) AS INTEGER)) < (CAST(substr(NEW.time,1,2) AS INTEGER)*60+CAST(substr(NEW.time,4,2) AS INTEGER))+NEW.duration
)
BEGIN SELECT RAISE(ABORT,'reservation_conflict'); END;
--> statement-breakpoint
CREATE TRIGGER reservations_no_overlap_update BEFORE UPDATE ON reservations
WHEN NEW.status='confirmed' AND EXISTS (
 SELECT 1 FROM reservations AS r WHERE r.id<>NEW.id AND r.status='confirmed'
 AND r.date=NEW.date AND r.table_id=NEW.table_id
 AND (CAST(substr(NEW.time,1,2) AS INTEGER)*60+CAST(substr(NEW.time,4,2) AS INTEGER)) < (CAST(substr(r.time,1,2) AS INTEGER)*60+CAST(substr(r.time,4,2) AS INTEGER))+r.duration AND (CAST(substr(r.time,1,2) AS INTEGER)*60+CAST(substr(r.time,4,2) AS INTEGER)) < (CAST(substr(NEW.time,1,2) AS INTEGER)*60+CAST(substr(NEW.time,4,2) AS INTEGER))+NEW.duration
)
BEGIN SELECT RAISE(ABORT,'reservation_conflict'); END;
