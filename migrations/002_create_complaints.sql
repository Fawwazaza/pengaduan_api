-- Migration: create complaints table (detailed feedback)
CREATE TABLE IF NOT EXISTS complaints (
  id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  category ENUM('Akademik','Fasilitas','Sosial') NOT NULL,
  description TEXT NOT NULL,
  status ENUM('pending','reviewed') NOT NULL DEFAULT 'pending',
  admin_response TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  reviewed_at TIMESTAMP NULL,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
