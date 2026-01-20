-- Super App Extended Database Schema
-- Extends existing panduan_kinerja_db with new modules

USE panduan_kinerja_db;

-- ============================================================
-- MODULE 2: LOST AND FOUND
-- ============================================================

-- Lost and Found Categories
CREATE TABLE IF NOT EXISTS lnf_categories (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    slug VARCHAR(100) UNIQUE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_slug (slug)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Lost and Found Locations
CREATE TABLE IF NOT EXISTS lnf_locations (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Lost and Found Items
CREATE TABLE IF NOT EXISTS lnf_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    item_code VARCHAR(50) UNIQUE NOT NULL,
    item_name VARCHAR(255) NOT NULL,
    category_id INT NOT NULL,
    found_location VARCHAR(255) NOT NULL,
    storage_location_id INT,
    description TEXT,
    finder_name VARCHAR(100) NOT NULL,
    finder_phone VARCHAR(20),
    photo_urls TEXT,
    status ENUM('available', 'claimed') DEFAULT 'available',
    claimed_at TIMESTAMP NULL,
    claimant_name VARCHAR(100),
    claimant_phone VARCHAR(20),
    claimant_id_type VARCHAR(50),
    claimant_id_number VARCHAR(50),
    registered_by INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES lnf_categories(id) ON DELETE RESTRICT,
    FOREIGN KEY (storage_location_id) REFERENCES lnf_locations(id) ON DELETE SET NULL,
    FOREIGN KEY (registered_by) REFERENCES users(id) ON DELETE RESTRICT,
    INDEX idx_item_code (item_code),
    INDEX idx_status (status),
    INDEX idx_category (category_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- MODULE 3: INVENTORY MANAGEMENT
-- ============================================================

-- Employees
CREATE TABLE IF NOT EXISTS inv_employees (
    id INT AUTO_INCREMENT PRIMARY KEY,
    employee_code VARCHAR(50) UNIQUE NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    department VARCHAR(100),
    status ENUM('active', 'inactive') DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_employee_code (employee_code),
    INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Inventory Items (Barang Habis Pakai)
CREATE TABLE IF NOT EXISTS inv_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    item_code VARCHAR(50) UNIQUE NOT NULL,
    item_name VARCHAR(255) NOT NULL,
    unit VARCHAR(50) NOT NULL,
    stock_available INT DEFAULT 0,
    min_stock INT DEFAULT 0,
    status ENUM('active', 'inactive') DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_item_code (item_code),
    INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Transactions (Pengambilan)
CREATE TABLE IF NOT EXISTS inv_transactions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    transaction_number VARCHAR(50) UNIQUE NOT NULL,
    employee_id INT NOT NULL,
    total_items INT NOT NULL,
    transaction_type ENUM('withdrawal', 'return') DEFAULT 'withdrawal',
    status ENUM('valid', 'corrected') DEFAULT 'valid',
    notes TEXT,
    operator_id INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (employee_id) REFERENCES inv_employees(id) ON DELETE RESTRICT,
    FOREIGN KEY (operator_id) REFERENCES users(id) ON DELETE RESTRICT,
    INDEX idx_transaction_number (transaction_number),
    INDEX idx_employee (employee_id),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Transaction Items (Detail Barang per Transaksi)
CREATE TABLE IF NOT EXISTS inv_transaction_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    transaction_id INT NOT NULL,
    item_id INT NOT NULL,
    quantity INT NOT NULL,
    stock_before INT NOT NULL,
    stock_after INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (transaction_id) REFERENCES inv_transactions(id) ON DELETE CASCADE,
    FOREIGN KEY (item_id) REFERENCES inv_items(id) ON DELETE RESTRICT,
    INDEX idx_transaction (transaction_id),
    INDEX idx_item (item_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Returns (Pengembalian)
CREATE TABLE IF NOT EXISTS inv_returns (
    id INT AUTO_INCREMENT PRIMARY KEY,
    return_number VARCHAR(50) UNIQUE NOT NULL,
    original_transaction_id INT NOT NULL,
    employee_id INT NOT NULL,
    item_id INT NOT NULL,
    quantity_returned INT NOT NULL,
    reason TEXT NOT NULL,
    operator_id INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (original_transaction_id) REFERENCES inv_transactions(id) ON DELETE RESTRICT,
    FOREIGN KEY (employee_id) REFERENCES inv_employees(id) ON DELETE RESTRICT,
    FOREIGN KEY (item_id) REFERENCES inv_items(id) ON DELETE RESTRICT,
    FOREIGN KEY (operator_id) REFERENCES users(id) ON DELETE RESTRICT,
    INDEX idx_return_number (return_number),
    INDEX idx_original_transaction (original_transaction_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Stock Corrections (Audit Log)
CREATE TABLE IF NOT EXISTS inv_stock_corrections (
    id INT AUTO_INCREMENT PRIMARY KEY,
    item_id INT NOT NULL,
    stock_before INT NOT NULL,
    stock_after INT NOT NULL,
    adjustment INT NOT NULL,
    reason TEXT NOT NULL,
    admin_id INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (item_id) REFERENCES inv_items(id) ON DELETE RESTRICT,
    FOREIGN KEY (admin_id) REFERENCES users(id) ON DELETE RESTRICT,
    INDEX idx_item (item_id),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- INSERT DEFAULT DATA
-- ============================================================

-- Lost and Found Categories
INSERT INTO lnf_categories (name, slug) VALUES
('Elektronik', 'elektronik'),
('Dokumen', 'dokumen'),
('Aksesoris', 'aksesoris'),
('Tas & Dompet', 'tas-dompet'),
('Kunci', 'kunci'),
('Lainnya', 'lainnya')
ON DUPLICATE KEY UPDATE name=name;

-- Lost and Found Locations
INSERT INTO lnf_locations (name, description) VALUES
('Rak A1', 'Rak bagian atas kiri'),
('Rak A2', 'Rak bagian atas kanan'),
('Rak B1', 'Rak bagian tengah kiri'),
('Rak B2', 'Rak bagian tengah kanan'),
('Loker 1', 'Loker untuk barang berharga'),
('Loker 2', 'Loker untuk barang berharga')
ON DUPLICATE KEY UPDATE name=name;
