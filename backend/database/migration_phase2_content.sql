-- Ekzekutoje VETEM NJE HERE (pas migration_phase1.sql) ne MySQL Workbench
USE dental_clinic;

-- Profili i dentistit (shfaqet te faqja publike)
ALTER TABLE users
  ADD COLUMN specialty VARCHAR(120) NULL,
  ADD COLUMN bio TEXT NULL,
  ADD COLUMN photo_url VARCHAR(500) NULL;

-- Cilesimet e faqes (te editueshme nga admini)
CREATE TABLE site_settings (
  setting_key VARCHAR(60) PRIMARY KEY,
  setting_value TEXT NULL
);

INSERT INTO site_settings (setting_key, setting_value) VALUES
('clinic_name', 'DentaCare'),
('tagline', 'Kujdes modern dentar për gjithë familjen'),
('hero_eyebrow', 'KLINIKË MODERNE DENTARE'),
('hero_title', 'Buzëqeshja jote,\nnë duar të sigurta'),
('hero_subtitle', 'Kujdes profesional dentar me teknologji moderne dhe staf të përkushtuar.'),
('hero_image', ''),
('phone', '+383 44 000 000'),
('email', 'info@dentacare.com'),
('address', 'Podujevë, Kosovë'),
('hours', 'Hënë – Shtunë: 08:00 – 20:00'),
('map_query', 'Podujevë, Kosovë'),
('facebook_url', ''),
('instagram_url', ''),
('about_title', 'Një klinikë e ndërtuar rreth teje'),
('about_text', 'Nga pastrimet rutinë deri te procedurat e avancuara, ekipi ynë i dentistëve me përvojë përdor pajisje moderne në një ambient të qetë dhe mikpritës.'),
('about_image', '');

-- Pajisjet
CREATE TABLE equipment (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(120) NOT NULL,
  description VARCHAR(255) NULL,
  icon VARCHAR(10) NULL,
  image_url VARCHAR(500) NULL,
  sort_order INT NOT NULL DEFAULT 0,
  is_active TINYINT(1) NOT NULL DEFAULT 1
);

INSERT INTO equipment (title, description, icon, sort_order) VALUES
('Rreze X Digjitale', 'Imazhe panoramike me rrezatim të ulët për diagnozë të saktë.', '☢️', 1),
('Skaner Intraoral 3D', 'Gjurmë digjitale pa material të pakëndshëm, përshtatje perfekte.', '📷', 2),
('Instrumente sterile', 'Sterilizim në nivel spitali për çdo vizitë.', '🧪', 3),
('Implante titani', 'Zëvendësim i përhershëm dhe natyral i dhëmbit.', '🔩', 4);

-- Pyetje te shpeshta
CREATE TABLE faqs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  question VARCHAR(255) NOT NULL,
  answer TEXT NOT NULL,
  sort_order INT NOT NULL DEFAULT 0,
  is_active TINYINT(1) NOT NULL DEFAULT 1
);

INSERT INTO faqs (question, answer, sort_order) VALUES
('Si mund të rezervoj një termin?', 'Regjistrohu në faqe, zgjidh shërbimin që të nevojitet dhe shtyp "Rezervo". Mund të na telefonosh edhe direkt.', 1),
('A janë trajtimet pa dhimbje?', 'Po. Përdorim anestezi lokale dhe metoda moderne që trajtimi të jetë sa më i rehatshëm.', 2),
('Sa kushton një kontroll i përgjithshëm?', 'Çmimet e të gjitha shërbimeve janë të listuara te faqja Shërbimet, para se të rezervosh.', 3),
('A mund ta anuloj terminin?', 'Po, nga llogaria jote mund ta anulosh terminin në çdo kohë para vizitës.', 4),
('A pranoni raste urgjente?', 'Po, kemi shërbim urgjent për dhimbje dhe trauma dentare. Na telefono sa më shpejt.', 5);