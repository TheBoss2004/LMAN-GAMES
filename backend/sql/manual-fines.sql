-- Bøder fastsættes manuelt af admin.
ALTER TABLE fines
    DROP COLUMN IF EXISTS daily_rate,
    DROP COLUMN IF EXISTS maximum_amount;
