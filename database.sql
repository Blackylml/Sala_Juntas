-- Base de datos para Sistema de Reservas - Sala de Juntas (SIMPLIFICADA)
-- Ejecutar este script en phpMyAdmin o MySQL

CREATE DATABASE IF NOT EXISTS sala_juntas CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE sala_juntas;

-- Tabla de reservas (simplificada - solo lo esencial)
CREATE TABLE IF NOT EXISTS reservas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(255) NOT NULL,
    fecha DATE NOT NULL,
    hora_inicio TIME NOT NULL,
    hora_fin TIME NOT NULL,
    motivo TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_fecha (fecha)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Datos de ejemplo (opcional)
INSERT INTO reservas (nombre, fecha, hora_inicio, hora_fin, motivo) VALUES
('Juan Pérez', '2025-10-02', '09:00:00', '11:00:00', 'Reunión de proyecto final'),
('María García', '2025-10-02', '14:00:00', '16:00:00', 'Presentación de tesis'),
('Carlos López', '2025-10-03', '10:00:00', '12:00:00', 'Práctica de grupo'),
('Ana Martínez', '2025-10-03', '15:00:00', '17:00:00', 'Sesión de estudio'),
('Pedro Sánchez', '2025-10-04', '08:00:00', '10:00:00', 'Reunión con asesor');
