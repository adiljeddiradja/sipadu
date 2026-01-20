-- Clean/Reset Inventory Management Data
-- This will delete all data from inventory tables but keep the table structure

-- Disable foreign key checks temporarily
SET FOREIGN_KEY_CHECKS = 0;

-- Clear transaction items first (child table)
TRUNCATE TABLE inv_transaction_items;

-- Clear transactions
TRUNCATE TABLE inv_transactions;

-- Clear returns
TRUNCATE TABLE inv_returns;

-- Clear stock corrections
TRUNCATE TABLE inv_stock_corrections;

-- Reset items stock to 0 (keep the items, just reset stock)
UPDATE inv_items SET stock_available = 0;

-- Or if you want to delete all items completely, uncomment this:
-- TRUNCATE TABLE inv_items;

-- Clear employees
TRUNCATE TABLE inv_employees;

-- Re-enable foreign key checks
SET FOREIGN_KEY_CHECKS = 1;

-- Show summary
SELECT 'Inventory data has been cleared!' as Status;
SELECT COUNT(*) as remaining_transactions FROM inv_transactions;
SELECT COUNT(*) as remaining_items FROM inv_items;
SELECT COUNT(*) as remaining_employees FROM inv_employees;
