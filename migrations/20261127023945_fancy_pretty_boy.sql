CREATE TABLE `education` (
	`id` integer PRIMARY KEY AUTOINCREMENT,
	`institution` text NOT NULL,
	`location` text,
	`degree` text NOT NULL,
	`start` text,
	`end` text NOT NULL,
	`details` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `experience` (
	`id` integer PRIMARY KEY AUTOINCREMENT,
	`organization` text NOT NULL,
	`location` text,
	`roles` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `profile` (
	`id` integer PRIMARY KEY DEFAULT 1,
	`name` text NOT NULL,
	`email` text NOT NULL,
	`phone` text,
	`location` text,
	`headline` text NOT NULL,
	`summary` text NOT NULL,
	`links` text NOT NULL,
	CONSTRAINT "profile_singleton" CHECK("id" = 1)
);
--> statement-breakpoint
CREATE TABLE `project` (
	`slug` text PRIMARY KEY,
	`name` text NOT NULL,
	`tagline` text NOT NULL,
	`role` text,
	`start` text,
	`end` text,
	`url` text,
	`bullets` text NOT NULL,
	`story` text,
	`links` text NOT NULL,
	`on_resume` integer DEFAULT false NOT NULL,
	`position` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `skill_group` (
	`id` integer PRIMARY KEY AUTOINCREMENT,
	`label` text NOT NULL,
	`items` text NOT NULL,
	`position` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `theme` (
	`id` integer PRIMARY KEY DEFAULT 1,
	`light` text DEFAULT '{}' NOT NULL,
	`dark` text DEFAULT '{}' NOT NULL,
	`radius` real,
	CONSTRAINT "theme_singleton" CHECK("id" = 1)
);
