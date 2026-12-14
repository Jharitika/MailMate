CREATE DATABASE IF NOT EXISTS mailmate_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE mailmate_db;

-- 1. Scheduled Emails
CREATE TABLE IF NOT EXISTS scheduled_emails (
    id INT AUTO_INCREMENT PRIMARY KEY,
    recipients TEXT NOT NULL,
    cc TEXT NULL,
    bcc TEXT NULL,
    subject VARCHAR(500) NOT NULL,
    body LONGTEXT NOT NULL,
    attachments_json TEXT NULL,
    scheduled_time DATETIME NOT NULL,
    status ENUM('Pending', 'Sent', 'Failed', 'Cancelled') DEFAULT 'Pending',
    error_message TEXT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 2. Bulk Jobs
CREATE TABLE IF NOT EXISTS bulk_jobs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    file_name VARCHAR(255) NOT NULL,
    subject_template VARCHAR(500) NOT NULL,
    body_template LONGTEXT NOT NULL,
    total_valid INT DEFAULT 0,
    sent_count INT DEFAULT 0,
    failed_count INT DEFAULT 0,
    scheduled_time DATETIME NULL,
    status ENUM('Pending', 'Running', 'Completed', 'Failed') DEFAULT 'Pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. Bulk Job Recipients
CREATE TABLE IF NOT EXISTS bulk_job_recipients (
    id INT AUTO_INCREMENT PRIMARY KEY,
    job_id INT NOT NULL,
    recipient_name VARCHAR(255) DEFAULT 'there',
    recipient_email VARCHAR(320) NOT NULL,
    extra_data_json TEXT NULL,
    status ENUM('Pending', 'Sent', 'Failed') DEFAULT 'Pending',
    error_reason TEXT NULL,
    sent_at TIMESTAMP NULL,
    FOREIGN KEY (job_id) REFERENCES bulk_jobs(id) ON DELETE CASCADE
);

-- 4. Sent Mail Log (Unified audit log for Single, Scheduled, and Bulk sends)
CREATE TABLE IF NOT EXISTS sent_mail_log (
    id INT AUTO_INCREMENT PRIMARY KEY,
    recipient VARCHAR(320) NOT NULL,
    subject VARCHAR(500) NOT NULL,
    mail_type ENUM('Single', 'Scheduled', 'Bulk') DEFAULT 'Single',
    status ENUM('Sent', 'Failed') NOT NULL,
    error_message TEXT NULL,
    sent_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 5. Chat Bulk Uploads
CREATE TABLE IF NOT EXISTS chat_bulk_uploads (
    id VARCHAR(36) PRIMARY KEY,
    file_name VARCHAR(255) NOT NULL,
    valid_records_json LONGTEXT NOT NULL,
    issues_json LONGTEXT NULL,
    total_rows INT DEFAULT 0,
    valid_count INT DEFAULT 0,
    invalid_count INT DEFAULT 0,
    status ENUM('Uploaded', 'Used') DEFAULT 'Uploaded',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);