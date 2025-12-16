<?php
// Script de migración para actualizar estructura de la tabla reservas
require_once 'config.php';

echo "<h2>Migración de Base de Datos - Sistema de Reservas</h2>";
echo "<hr>";

$conn = getDBConnection();

// Paso 1: Respaldar datos existentes
echo "<h3>1. Respaldando datos existentes...</h3>";
$backup = [];
$result = $conn->query("SELECT
    id,
    usuario_nombre,
    fecha,
    hora_inicio,
    hora_fin,
    motivo
FROM reservas");

if ($result) {
    while ($row = $result->fetch_assoc()) {
        $backup[] = [
            'nombre' => $row['usuario_nombre'],
            'fecha' => $row['fecha'],
            'hora_inicio' => $row['hora_inicio'],
            'hora_fin' => $row['hora_fin'],
            'motivo' => $row['motivo']
        ];
    }
    echo "<p style='color:green'>✓ " . count($backup) . " reservas respaldadas</p>";
} else {
    echo "<p style='color:red'>❌ Error al respaldar: " . $conn->error . "</p>";
}

// Paso 2: Eliminar tabla antigua
echo "<h3>2. Eliminando tabla antigua...</h3>";
if ($conn->query("DROP TABLE IF EXISTS reservas")) {
    echo "<p style='color:green'>✓ Tabla antigua eliminada</p>";
} else {
    die("<p style='color:red'>❌ Error: " . $conn->error . "</p>");
}

// Paso 3: Crear nueva tabla simplificada
echo "<h3>3. Creando nueva estructura simplificada...</h3>";
$sql = "CREATE TABLE IF NOT EXISTS reservas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(255) NOT NULL,
    fecha DATE NOT NULL,
    hora_inicio TIME NOT NULL,
    hora_fin TIME NOT NULL,
    motivo TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_fecha (fecha)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci";

if ($conn->query($sql)) {
    echo "<p style='color:green'>✓ Nueva tabla creada exitosamente</p>";
} else {
    die("<p style='color:red'>❌ Error al crear tabla: " . $conn->error . "</p>");
}

// Paso 4: Restaurar datos
echo "<h3>4. Restaurando datos...</h3>";
$stmt = $conn->prepare("INSERT INTO reservas (nombre, fecha, hora_inicio, hora_fin, motivo) VALUES (?, ?, ?, ?, ?)");

$count = 0;
foreach ($backup as $reserva) {
    $stmt->bind_param("sssss",
        $reserva['nombre'],
        $reserva['fecha'],
        $reserva['hora_inicio'],
        $reserva['hora_fin'],
        $reserva['motivo']
    );

    if ($stmt->execute()) {
        $count++;
    } else {
        echo "<p style='color:orange'>⚠ Error al restaurar reserva: " . $stmt->error . "</p>";
    }
}

echo "<p style='color:green'>✓ " . $count . " reservas restauradas de " . count($backup) . "</p>";

// Paso 5: Verificar nueva estructura
echo "<h3>5. Verificando nueva estructura...</h3>";
$result = $conn->query("DESCRIBE reservas");
echo "<table border='1' cellpadding='5' cellspacing='0'>";
echo "<tr><th>Campo</th><th>Tipo</th><th>Nulo</th><th>Key</th></tr>";
while ($row = $result->fetch_assoc()) {
    echo "<tr>";
    echo "<td>" . $row['Field'] . "</td>";
    echo "<td>" . $row['Type'] . "</td>";
    echo "<td>" . $row['Null'] . "</td>";
    echo "<td>" . $row['Key'] . "</td>";
    echo "</tr>";
}
echo "</table>";

// Paso 6: Mostrar datos migrados
echo "<h3>6. Datos migrados:</h3>";
$result = $conn->query("SELECT id, nombre, fecha, hora_inicio, hora_fin, motivo FROM reservas ORDER BY fecha, hora_inicio");
if ($result->num_rows > 0) {
    echo "<table border='1' cellpadding='5' cellspacing='0'>";
    echo "<tr><th>ID</th><th>Nombre</th><th>Fecha</th><th>Hora Inicio</th><th>Hora Fin</th><th>Motivo</th></tr>";
    while ($row = $result->fetch_assoc()) {
        echo "<tr>";
        echo "<td>" . $row['id'] . "</td>";
        echo "<td>" . $row['nombre'] . "</td>";
        echo "<td>" . $row['fecha'] . "</td>";
        echo "<td>" . $row['hora_inicio'] . "</td>";
        echo "<td>" . $row['hora_fin'] . "</td>";
        echo "<td>" . substr($row['motivo'], 0, 40) . "...</td>";
        echo "</tr>";
    }
    echo "</table>";
} else {
    echo "<p>No hay reservas</p>";
}

$stmt->close();
$conn->close();

echo "<hr>";
echo "<h3 style='color:green'>✓ Migración completada exitosamente</h3>";
echo "<p><strong>La estructura de la base de datos ha sido actualizada.</strong></p>";
echo "<p>Campos eliminados: usuario_ficha, estado, razon_admin, updated_at</p>";
echo "<p>Campo renombrado: usuario_nombre → nombre</p>";
echo "<br>";
echo "<p><a href='test_db.php' style='padding: 10px 20px; background: #4CAF50; color: white; text-decoration: none; border-radius: 5px;'>Ejecutar Test de Diagnóstico</a></p>";
echo "<p><a href='index.html' style='padding: 10px 20px; background: #C10000; color: white; text-decoration: none; border-radius: 5px;'>Ir al Sistema</a></p>";
?>
