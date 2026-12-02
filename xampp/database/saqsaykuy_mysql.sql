-- =====================================================================
-- BASE DE DATOS MYSQL / MARIADB · RESTAURANTE SAQSAYKUY (XAMPP)
-- Compatible con phpMyAdmin y MariaDB 10.4+ / MySQL 8.0+
-- =====================================================================

CREATE DATABASE IF NOT EXISTS `saqsaykuy_db`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `saqsaykuy_db`;

-- ---------------------------------------------------------------------
-- 1. TABLA DE RESERVAS (con integridad CHECK y bloqueo optimista)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `reservations` (
  `id` VARCHAR(64) NOT NULL,
  `name` VARCHAR(80) NOT NULL,
  `phone` VARCHAR(20) NOT NULL,
  `date` CHAR(10) NOT NULL,
  `time` CHAR(5) NOT NULL,
  `duration` INT NOT NULL,
  `guests` INT NOT NULL,
  `table_id` INT NOT NULL,
  `notes` VARCHAR(250) NOT NULL DEFAULT '',
  `status` VARCHAR(16) NOT NULL DEFAULT 'confirmed',
  `version` INT NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  INDEX `idx_reservation_day_table` (`date`, `table_id`, `status`),
  CONSTRAINT `chk_valid_status` CHECK (`status` IN ('confirmed', 'cancelled')),
  CONSTRAINT `chk_valid_duration` CHECK (`duration` IN (60, 90, 120)),
  CONSTRAINT `chk_valid_guests` CHECK (`guests` BETWEEN 1 AND 8),
  CONSTRAINT `chk_valid_table` CHECK (`table_id` BETWEEN 1 AND 6)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- 2. TRIGGERS ANTI-SOLAPAMIENTO (OVERBOOKING GUARD EN MYSQL)
-- ---------------------------------------------------------------------
DROP TRIGGER IF EXISTS `reservations_no_overlap_insert`;
DROP TRIGGER IF EXISTS `reservations_no_overlap_update`;

DELIMITER $$

CREATE TRIGGER `reservations_no_overlap_insert`
BEFORE INSERT ON `reservations`
FOR EACH ROW
BEGIN
  DECLARE v_new_start INT;
  DECLARE v_new_end INT;
  DECLARE v_conflicts INT DEFAULT 0;

  IF NEW.status = 'confirmed' THEN
    SET v_new_start = CAST(SUBSTRING(NEW.time, 1, 2) AS UNSIGNED) * 60
                    + CAST(SUBSTRING(NEW.time, 4, 2) AS UNSIGNED);
    SET v_new_end = v_new_start + NEW.duration;

    SELECT COUNT(*) INTO v_conflicts
    FROM `reservations` AS r
    WHERE r.id <> NEW.id
      AND r.status = 'confirmed'
      AND r.date = NEW.date
      AND r.table_id = NEW.table_id
      AND v_new_start < (CAST(SUBSTRING(r.time, 1, 2) AS UNSIGNED) * 60
                       + CAST(SUBSTRING(r.time, 4, 2) AS UNSIGNED) + r.duration)
      AND (CAST(SUBSTRING(r.time, 1, 2) AS UNSIGNED) * 60
         + CAST(SUBSTRING(r.time, 4, 2) AS UNSIGNED)) < v_new_end;

    IF v_conflicts > 0 THEN
      SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'reservation_conflict';
    END IF;
  END IF;
END$$

CREATE TRIGGER `reservations_no_overlap_update`
BEFORE UPDATE ON `reservations`
FOR EACH ROW
BEGIN
  DECLARE v_new_start INT;
  DECLARE v_new_end INT;
  DECLARE v_conflicts INT DEFAULT 0;

  IF NEW.status = 'confirmed' THEN
    SET v_new_start = CAST(SUBSTRING(NEW.time, 1, 2) AS UNSIGNED) * 60
                    + CAST(SUBSTRING(NEW.time, 4, 2) AS UNSIGNED);
    SET v_new_end = v_new_start + NEW.duration;

    SELECT COUNT(*) INTO v_conflicts
    FROM `reservations` AS r
    WHERE r.id <> NEW.id
      AND r.status = 'confirmed'
      AND r.date = NEW.date
      AND r.table_id = NEW.table_id
      AND v_new_start < (CAST(SUBSTRING(r.time, 1, 2) AS UNSIGNED) * 60
                       + CAST(SUBSTRING(r.time, 4, 2) AS UNSIGNED) + r.duration)
      AND (CAST(SUBSTRING(r.time, 1, 2) AS UNSIGNED) * 60
         + CAST(SUBSTRING(r.time, 4, 2) AS UNSIGNED)) < v_new_end;

    IF v_conflicts > 0 THEN
      SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'reservation_conflict';
    END IF;
  END IF;
END$$

DELIMITER ;

-- ---------------------------------------------------------------------
-- 3. TABLA DE MESAS BLOQUEADAS POR ADMINISTRACIÓN
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `table_blocks` (
  `table_id` INT NOT NULL,
  `reason` VARCHAR(120) NOT NULL DEFAULT 'Bloqueada por administración',
  `blocked_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`table_id`),
  CONSTRAINT `chk_blocked_table` CHECK (`table_id` BETWEEN 1 AND 6)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- 4. TABLA DE CATÁLOGO DE CARTA (REFERENCIA EN PHPMYADMIN)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `menu_products` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(100) NOT NULL,
  `category` VARCHAR(50) NOT NULL,
  `price` DECIMAL(8,2) NOT NULL,
  `status` VARCHAR(20) NOT NULL DEFAULT 'disponible',
  `badge` VARCHAR(80) NOT NULL DEFAULT '',
  `description` VARCHAR(255) NOT NULL DEFAULT '',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT IGNORE INTO `menu_products` (`id`, `name`, `category`, `price`, `status`, `badge`, `description`) VALUES
(1, 'Lomo saltado', 'Platos criollos', 48.00, 'disponible', 'El favorito de la casa', 'Lomo fino al wok, cebolla roja, tomate y papas doradas.'),
(2, 'Ají de gallina', 'Platos criollos', 36.00, 'disponible', 'Tradición criolla', 'Pechuga deshilachada en crema sedosa de ají amarillo y nueces.'),
(3, 'Causa limeña', 'Platos criollos', 29.00, 'disponible', '', 'Papa amarilla prensada con ají y limón, rellena de palta fuerte.'),
(4, 'Pisco sour', 'Bebidas', 29.00, 'disponible', 'Clásico peruano · 4 oz', 'Pisco 100% uva quebranta, limón sutil y amargo de angostura.'),
(5, 'Chicha morada', 'Bebidas', 12.00, 'disponible', 'De maíz morado', 'Elaborada artesanalmente con piña golden, manzana y canela.'),
(6, 'Refresco de maracuyá', 'Bebidas', 12.00, 'disponible', '100% fruta', 'Jugo natural de maracuyá maduro con hierbabuena.'),
(7, 'Suspiro a la limeña', 'Postres', 18.00, 'disponible', 'Receta de familia', 'Manjar blanco suave de yemas con merengue al vino oporto.'),
(8, 'Picarones', 'Postres', 16.00, 'agotado', 'Miel de higos', 'Aros crujientes de camote y zapallo bañados en miel tibia.'),
(9, 'Mazamorra morada', 'Postres', 14.00, 'disponible', 'Con frutas secas', 'Postre tradicional de maíz morado con guindones y canela.');

-- ---------------------------------------------------------------------
-- 4. RESERVAS DE DEMOSTRACIÓN INICIALES (OPCIONAL)
-- ---------------------------------------------------------------------
INSERT IGNORE INTO `reservations` (`id`, `name`, `phone`, `date`, `time`, `duration`, `guests`, `table_id`, `notes`, `status`, `version`) VALUES
('demo-xampp-001', 'Valeria Mendoza', '987654321', DATE_ADD(CURDATE(), INTERVAL 1 DAY), '20:00', 90, 4, 3, 'Aniversario · Mesa en salón', 'confirmed', 1),
('demo-xampp-002', 'Carlos Rodríguez', '999888777', DATE_ADD(CURDATE(), INTERVAL 1 DAY), '13:30', 60, 2, 2, 'Preferencia terraza', 'confirmed', 1);
