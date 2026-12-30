-- Stage 2 MySQL / MariaDB Schema for srhostbd.com Production
-- Import via cPanel -> phpMyAdmin

CREATE TABLE IF NOT EXISTS admin_users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  failed_attempts TINYINT UNSIGNED DEFAULT 0,
  locked_until DATETIME NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS projects (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(200) NOT NULL,
  title_bn VARCHAR(240) NULL,
  slug VARCHAR(220) NOT NULL UNIQUE,
  summary VARCHAR(320) NULL,
  description TEXT NOT NULL,
  location VARCHAR(150) NOT NULL,
  district VARCHAR(80) NOT NULL,
  client_type ENUM('LGED','RHD','Municipality','Private','Factory','Car Park','Other') DEFAULT 'LGED',
  service_type VARCHAR(120) DEFAULT 'Thermoplastic Road Marking',
  completed_date DATE NULL,
  is_bookmarked TINYINT(1) NOT NULL DEFAULT 0,
  featured_order INT NOT NULL DEFAULT 99,
  status ENUM('published','draft') NOT NULL DEFAULT 'published',
  cover_image_id INT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_status_bookmark (status, is_bookmarked, featured_order),
  INDEX idx_district (district),
  INDEX idx_client_type (client_type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS project_images (
  id INT AUTO_INCREMENT PRIMARY KEY,
  project_id INT NOT NULL,
  file_path VARCHAR(255) NOT NULL,
  thumb_path VARCHAR(255) NOT NULL,
  caption VARCHAR(255) NULL,
  width SMALLINT UNSIGNED NULL,
  height SMALLINT UNSIGNED NULL,
  size_kb INT UNSIGNED NULL,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_project_images_project FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE,
  INDEX idx_project_sort (project_id, sort_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS inquiries (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  phone VARCHAR(40) NOT NULL,
  email VARCHAR(150) NULL,
  service_type VARCHAR(120) NULL,
  message TEXT NOT NULL,
  status ENUM('new','contacted','quoted','archived') DEFAULT 'new',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS equipments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(200) NOT NULL,
  name_bn VARCHAR(240) NULL,
  category VARCHAR(120) NOT NULL,
  category_bn VARCHAR(160) NULL,
  description TEXT NOT NULL,
  description_bn TEXT NULL,
  specs_json TEXT NOT NULL,
  image_path VARCHAR(255) NOT NULL,
  sort_order INT NOT NULL DEFAULT 10,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS site_settings (
  setting_key VARCHAR(80) PRIMARY KEY,
  setting_value TEXT NOT NULL,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO site_settings (setting_key, setting_value) VALUES
  ('companyName', 'Road Safety Solutions'),
  ('phone', '01710-400780'),
  ('phoneHref', '+8801710400780'),
  ('secondaryPhones', '["01814-464683","01611-248700"]'),
  ('whatsappNumber', '8801710400780'),
  ('email', 'roadsafetysolutions.milon@gmail.com'),
  ('office1', 'Kashinathpur, Aminpur, Pabna'),
  ('office2', 'Holding 4509-5073, Jail Intersection, Bypass Road, Naogaon'),
  ('completedProjectsLabel', '50+'),
  ('yearsExperienceLabel', '8+'),
  ('districtsCoveredLabel', '12+'),
  ('clientSatisfactionLabel', '100%'),
  ('featuredLimit', '6')
ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value);
