-- Samme begivenhed må kun give én besked.
ALTER TABLE notifications
    ADD COLUMN IF NOT EXISTS event_key varchar(150) UNIQUE;
