-- Keep this schema portable; adapt date/index syntax only if the selected DaaS requires it.
CREATE TABLE residents (
  id VARCHAR(36) NOT NULL PRIMARY KEY,
  resident_number VARCHAR(32) NOT NULL UNIQUE,
  first_name_ciphertext TEXT NOT NULL,
  middle_name_ciphertext TEXT NULL,
  last_name_ciphertext TEXT NOT NULL,
  extension_name_ciphertext TEXT NULL,
  birth_date_ciphertext TEXT NOT NULL,
  sex_ciphertext TEXT NOT NULL,
  civil_status_ciphertext TEXT NOT NULL,
  house_lot_no_ciphertext TEXT NOT NULL,
  street_ciphertext TEXT NOT NULL,
  subdivision_ciphertext TEXT NULL,
  barangay_ciphertext TEXT NOT NULL,
  city_ciphertext TEXT NOT NULL,
  province_ciphertext TEXT NOT NULL,
  zip_code_ciphertext TEXT NULL,
  email_ciphertext TEXT NULL,
  mobile_number_ciphertext TEXT NULL,
  created_by VARCHAR(36) NULL,
  updated_by VARCHAR(36) NULL,
  created_at_ms BIGINT NOT NULL,
  updated_at_ms BIGINT NOT NULL,
  archived_at_ms BIGINT NULL,
  CONSTRAINT fk_residents_created_by
    FOREIGN KEY (created_by) REFERENCES admin_users (id)
    ON DELETE SET NULL,
  CONSTRAINT fk_residents_updated_by
    FOREIGN KEY (updated_by) REFERENCES admin_users (id)
    ON DELETE SET NULL
);
