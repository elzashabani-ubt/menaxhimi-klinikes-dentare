-- Faza 3: pagesat (te ardhurat), raportet
CREATE TABLE IF NOT EXISTS payments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  invoice_id INT NOT NULL,
  amount DECIMAL(10,2) NOT NULL,
  method ENUM('cash','card','transfer') NOT NULL DEFAULT 'cash',
  paid_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  created_by INT NULL,
  FOREIGN KEY (invoice_id) REFERENCES invoices(id) ON DELETE CASCADE,
  INDEX idx_payment_date (paid_at)
);

-- nje fature per termin
ALTER TABLE invoices ADD UNIQUE KEY uq_invoice_appointment (appointment_id);
ALTER TABLE invoices ADD INDEX idx_invoice_status (status);
ALTER TABLE patients ADD INDEX idx_patient_created (created_at);