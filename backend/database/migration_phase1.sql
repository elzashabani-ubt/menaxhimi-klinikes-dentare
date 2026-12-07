-- Ekzekutoje VETEM NJE HERE ne MySQL Workbench
USE dental_clinic;

-- 1. users: roli pacient, telefon, aktiv
ALTER TABLE users
  MODIFY role ENUM('admin','dentist','receptionist','patient') NOT NULL DEFAULT 'receptionist',
  ADD COLUMN phone VARCHAR(30) NULL AFTER email,
  ADD COLUMN is_active TINYINT(1) NOT NULL DEFAULT 1;

-- 2. patients: lidhje me llogarine e perdoruesit
ALTER TABLE patients
  ADD COLUMN user_id INT NULL UNIQUE,
  ADD CONSTRAINT fk_patient_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL;

-- 3. sherbimet
CREATE TABLE services (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  description VARCHAR(255) NULL,
  price DECIMAL(10,2) NOT NULL DEFAULT 0,
  duration_min INT NOT NULL DEFAULT 30,
  icon VARCHAR(10) NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1
);

INSERT INTO services (name, description, price, duration_min, icon) VALUES
('General Consultation', 'Kontroll i plotë dentar dhe vlerësim i shëndetit oral.', 10, 20, '🦷'),
('Emergency Consultation', 'Kujdes urgjent për dhimbje dhe trauma dentare.', 20, 30, '🚑'),
('Orthodontic Consultation', 'Vlerësim për aparate dhe aligners.', 15, 30, '📐'),
('Scaling & Cleaning', 'Heqje profesionale e pllakës dhe gurëve për mishrat e shëndetshëm.', 30, 40, '💧'),
('Teeth Whitening', 'Zbardhim profesional për një buzëqeshje më të ndritshme.', 100, 60, '✨'),
('Tooth Extraction', 'Heqje e sigurt e dhëmbëve të dëmtuar.', 40, 40, '✂️'),
('Cavity Filling', 'Mbushje estetike për dhëmbët e prishur.', 35, 45, '🔧'),
('Root Canal', 'Trajtim kanali pa dhimbje për të shpëtuar dhëmbin.', 120, 90, '🩺'),
('Dental Crown', 'Kurora të qëndrueshme që rikthejnë formën dhe forcën.', 150, 75, '👑');

-- 4. appointments: sherbimi dhe statuset e reja
ALTER TABLE appointments
  ADD COLUMN service_id INT NULL AFTER dentist_id,
  ADD CONSTRAINT fk_appt_service FOREIGN KEY (service_id) REFERENCES services(id) ON DELETE SET NULL;

ALTER TABLE appointments
  MODIFY status ENUM('scheduled','pending','confirmed','completed','cancelled','no_show') NOT NULL DEFAULT 'pending';
UPDATE appointments SET status = 'pending' WHERE id > 0 AND status = 'scheduled';
ALTER TABLE appointments
  MODIFY status ENUM('pending','confirmed','completed','cancelled','no_show') NOT NULL DEFAULT 'pending';

-- 5. inventari
CREATE TABLE inventory_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  category VARCHAR(60) NULL,
  quantity INT NOT NULL DEFAULT 0,
  reorder_level INT NOT NULL DEFAULT 0,
  unit_price DECIMAL(10,2) NOT NULL DEFAULT 0
);

INSERT INTO inventory_items (name, category, quantity, reorder_level, unit_price) VALUES
('Composite Filling Kit', 'Materials', 12, 5, 35),
('Dental Burs Set', 'Instruments', 6, 4, 12),
('Face Masks (Box)', 'Consumables', 30, 15, 3),
('Fluoride Gel', 'Materials', 14, 8, 2.2),
('Latex Gloves (Box)', 'Consumables', 45, 20, 2.5),
('Local Anesthetic', 'Pharmacy', 8, 10, 1.8),
('Disposable Syringes', 'Consumables', 60, 25, 0.5),
('Impression Material', 'Materials', 9, 5, 18);

-- 6. vleresimet
CREATE TABLE reviews (
  id INT AUTO_INCREMENT PRIMARY KEY,
  patient_id INT NOT NULL,
  dentist_id INT NOT NULL,
  rating TINYINT NOT NULL,
  comment TEXT NULL,
  is_public TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE,
  FOREIGN KEY (dentist_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 7. mesazhet nga faqja Kontakt
CREATE TABLE contact_messages (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(120) NOT NULL,
  subject VARCHAR(200) NOT NULL,
  message TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 8. fazat 2: faturat dhe recetat (tabelat gati tani)
CREATE TABLE invoices (
  id INT AUTO_INCREMENT PRIMARY KEY,
  invoice_number VARCHAR(20) NOT NULL UNIQUE,
  patient_id INT NOT NULL,
  appointment_id INT NULL,
  amount DECIMAL(10,2) NOT NULL DEFAULT 0,
  paid_amount DECIMAL(10,2) NOT NULL DEFAULT 0,
  status ENUM('unpaid','partially_paid','paid') NOT NULL DEFAULT 'unpaid',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE,
  FOREIGN KEY (appointment_id) REFERENCES appointments(id) ON DELETE SET NULL
);

CREATE TABLE prescriptions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  patient_id INT NOT NULL,
  dentist_id INT NOT NULL,
  appointment_id INT NULL,
  medication VARCHAR(160) NOT NULL,
  dosage VARCHAR(120) NULL,
  instructions TEXT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE,
  FOREIGN KEY (dentist_id) REFERENCES users(id),
  FOREIGN KEY (appointment_id) REFERENCES appointments(id) ON DELETE SET NULL
);
