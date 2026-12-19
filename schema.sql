CREATE DATABASE IF NOT EXISTS dolphin_crm CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE dolphin_crm;

DROP TABLE IF EXISTS Notes;
DROP TABLE IF EXISTS Contacts;
DROP TABLE IF EXISTS Users;

CREATE TABLE Users (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  firstname  VARCHAR(50)  NOT NULL,
  lastname   VARCHAR(50)  NOT NULL,
  password   VARCHAR(255) NOT NULL,        
  email      VARCHAR(100) NOT NULL UNIQUE,
  role       VARCHAR(20)  NOT NULL DEFAULT 'Member', 
  created_at DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE Contacts (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  title       VARCHAR(10)  NOT NULL,         
  firstname   VARCHAR(50)  NOT NULL,
  lastname    VARCHAR(50)  NOT NULL,
  email       VARCHAR(100) NOT NULL,
  telephone   VARCHAR(30),
  company     VARCHAR(100),
  type        VARCHAR(20)  NOT NULL,         
  assigned_to INT,
  created_by  INT NOT NULL,
  created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (assigned_to) REFERENCES Users(id),
  FOREIGN KEY (created_by)  REFERENCES Users(id)
);

CREATE TABLE Notes (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  contact_id INT NOT NULL,
  comment    TEXT NOT NULL,
  created_by INT NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (contact_id) REFERENCES Contacts(id),
  FOREIGN KEY (created_by) REFERENCES Users(id)
);

CREATE USER IF NOT EXISTS 'dolphin_user'@'localhost' IDENTIFIED BY 'password123';
GRANT SELECT, INSERT, UPDATE ON dolphin_crm.* TO 'dolphin_user'@'localhost';
FLUSH PRIVILEGES;


INSERT INTO Users (firstname, lastname, password, email, role)
VALUES ('Admin', 'User', '$2y$10$xadDgXOUU3aZfCQBjs6edOfinqHiSKcSEjZDZaO6LAyF8PwoDSL/a', 'admin@project2.com', 'Admin');
