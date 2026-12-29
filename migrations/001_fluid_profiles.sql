-- Additive storage only. No existing table or report is changed.
CREATE TABLE IF NOT EXISTS qfsv_fluid_profiles (
 entity_id TEXT PRIMARY KEY,
 revision INTEGER NOT NULL,
 data TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS qfsv_fluid_images (
 id TEXT PRIMARY KEY,
 type TEXT NOT NULL,
 data TEXT NOT NULL
);
