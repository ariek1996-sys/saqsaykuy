CREATE TABLE `reservations` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`phone` text NOT NULL,
	`date` text NOT NULL,
	`time` text NOT NULL,
	`duration` integer NOT NULL,
	`guests` integer NOT NULL,
	`table_id` integer NOT NULL,
	`notes` text DEFAULT '' NOT NULL,
	`status` text DEFAULT 'confirmed' NOT NULL,
	`version` integer DEFAULT 1 NOT NULL,
	CONSTRAINT "valid_status" CHECK("reservations"."status" in ('confirmed','cancelled')),
	CONSTRAINT "valid_duration" CHECK("reservations"."duration" in (60,90,120)),
	CONSTRAINT "valid_guests" CHECK("reservations"."guests" between 1 and 8),
	CONSTRAINT "valid_table" CHECK("reservations"."table_id" between 1 and 6)
);
--> statement-breakpoint
CREATE INDEX `reservation_day_table` ON `reservations` (`date`,`table_id`,`status`);