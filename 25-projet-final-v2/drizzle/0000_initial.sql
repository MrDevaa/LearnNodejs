CREATE TABLE `taches` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`utilisateur_id` integer NOT NULL,
	`titre` text NOT NULL,
	`description` text DEFAULT '' NOT NULL,
	`statut` text DEFAULT 'A_FAIRE' NOT NULL,
	`priorite` text DEFAULT 'MOYENNE' NOT NULL,
	`echeance` text,
	`cree_le` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
	`modifie_le` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
	FOREIGN KEY (`utilisateur_id`) REFERENCES `utilisateurs`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `taches_utilisateur_idx` ON `taches` (`utilisateur_id`,`statut`);--> statement-breakpoint
CREATE TABLE `utilisateurs` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`email` text NOT NULL,
	`nom` text NOT NULL,
	`mot_de_passe_hash` text NOT NULL,
	`cree_le` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `utilisateurs_email_unique` ON `utilisateurs` (`email`);