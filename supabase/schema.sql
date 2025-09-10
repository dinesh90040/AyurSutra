-- Supabase database schema for AyurSutra login and app data
-- Run this in Supabase SQL Editor (or via CLI) on your project

-- Key-Value store used by the Edge Function for user profiles,
-- patient data, appointments, payments, notifications, etc.
CREATE TABLE IF NOT EXISTS kv_store_27e4d2c1 (
  key   text PRIMARY KEY,
  value jsonb NOT NULL
);

-- Optional: useful index if you plan on filtering by JSON attributes often
-- CREATE INDEX IF NOT EXISTS kv_store_27e4d2c1_value_gin ON kv_store_27e4d2c1 USING GIN (value);


