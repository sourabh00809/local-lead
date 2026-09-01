-- Add notes column to appointments for storing AI context / customer message
ALTER TABLE appointments
  ADD COLUMN IF NOT EXISTS notes text;
