-- Migration Script: Update Foreign Key Constraint for User Deletion
-- This script allows users to be deleted even if they have uploaded documents
-- The uploaded_by field will be set to NULL when a user is deleted

USE panduan_kinerja_db;

-- Step 1: Drop the existing foreign key constraint
-- First, we need to find the constraint name
-- MySQL auto-generates constraint names, so we need to check the actual name

-- To get the constraint name, run this query first (informational only):
-- SELECT CONSTRAINT_NAME 
-- FROM INFORMATION_SCHEMA.KEY_COLUMN_USAGE 
-- WHERE TABLE_NAME = 'documents' 
-- AND COLUMN_NAME = 'uploaded_by' 
-- AND CONSTRAINT_SCHEMA = 'panduan_kinerja_db';

-- Step 2: Drop the existing foreign key constraint
-- Replace 'documents_ibfk_2' with the actual constraint name from the query above
ALTER TABLE documents
DROP FOREIGN KEY documents_ibfk_2;

-- Step 3: Add the new foreign key constraint with ON DELETE SET NULL
ALTER TABLE documents
ADD CONSTRAINT documents_ibfk_2
FOREIGN KEY (uploaded_by) REFERENCES users(id) ON DELETE SET NULL;

-- Verification: Check if the constraint was updated successfully
SELECT 
    CONSTRAINT_NAME,
    COLUMN_NAME,
    REFERENCED_TABLE_NAME,
    REFERENCED_COLUMN_NAME,
    DELETE_RULE
FROM INFORMATION_SCHEMA.KEY_COLUMN_USAGE
JOIN INFORMATION_SCHEMA.REFERENTIAL_CONSTRAINTS USING (CONSTRAINT_NAME, CONSTRAINT_SCHEMA)
WHERE TABLE_NAME = 'documents' 
AND COLUMN_NAME = 'uploaded_by'
AND CONSTRAINT_SCHEMA = 'panduan_kinerja_db';

-- Expected output: DELETE_RULE should be 'SET NULL'
