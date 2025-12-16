<?php
// Script para agregar el campo "sala" a la tabla reservas
require_once 'config.php';

echo "<h2>Actualización: Agregar campo 'sala' a reservas</h2>";
echo "<hr>";

$conn = getDBConnection();

// Paso 1: Verificar estructura actual
echo "<h3>1. Verificando estructura actual...</h3>";
$result = $conn->query("DESCRIBE reservas");
$campos = [];
while ($row = $result->fetch_assoc()) {
    $campos[] = $row['Field'];
}

if (in_array('sala', $campos)) {
    echo "<p style='color:orange'>⚠ El campo 'sala' ya existe en la tabla</p>";
} else {
    // Paso 2: Agregar campo sala
    echo "<h3>2. Agregando campo 'sala'...</h3>";
    $sql = "ALTER TABLE reservas
            ADD COLUMN sala VARCHAR(100) NOT NULL DEFAULT 'Sala Principal'
            AFTER nombre";

    if ($conn->query($sql)) {
        echo "<p style='color:green'>✓ Campo 'sala' agregado exitosamente</p>";
    } else {
        echo "<p style='color:red'>❌ Error: " . $conn->error . "</p>";
    }
}

// Paso 3: Actualizar reservas existentes (opcional)
echo "<h3>3. Configurando salas por defecto...</h3>";
$sql = "UPDATE reservas SET sala = 'Sala Principal' WHERE sala = 'Sala Principal'";
$conn->query($sql);
echo "<p style='color:green'>✓ Reservas existentes asignadas a 'Sala Principal'</p>";

// Paso 4: Mostrar estructura actualizada
echo "<h3>4. Estructura actualizada:</h3>";
$result = $conn->query("DESCRIBE reservas");
echo "<table border='1' cellpadding='5' cellspacing='0'>";
echo "<tr><th>Campo</th><th>Tipo</th><th>Nulo</th><th>Default</th></tr>";
while ($row = $result->fetch_assoc()) {
    $highlight = ($row['Field'] === 'sala') ? " style='background-color: #ffffcc;'" : "";
    echo "<tr{$highlight}>";
    echo "<td>" . $row['Field'] . "</td>";
    echo "<td>" . $row['Type'] . "</td>";
    echo "<td>" . $row['Null'] . "</td>";
    echo "<td>" . ($row['Default'] ?? 'NULL') . "</td>";
    echo "</tr>";
}
echo "</table>";

// Paso 5: Verificar datos
echo "<h3>5. Datos de prueba:</h3>";
$result = $conn->query("SELECT id, nombre, sala, fecha, hora_inicio, hora_fin FROM reservas LIMIT 5");
if ($result->num_rows > 0) {
    echo "<table border='1' cellpadding='5' cellspacing='0'>";
    echo "<tr><th>ID</th><th>Nombre</th><th>Sala</th><th>Fecha</th><th>Hora Inicio</th><th>Hora Fin</th></tr>";
    while ($row = $result->fetch_assoc()) {
        echo "<tr>";
        echo "<td>" . $row['id'] . "</td>";
        echo "<td>" . $row['nombre'] . "</td>";
        echo "<td><strong>" . $row['sala'] . "</strong></td>";
        echo "<td>" . $row['fecha'] . "</td>";
        echo "<td>" . $row['hora_inicio'] . "</td>";
        echo "<td>" . $row['hora_fin'] . "</td>";
        echo "</tr>";
    }
    echo "</table>";
} else {
    echo "<p>No hay reservas en la base de datos</p>";
}

$conn->close();

echo "<hr>";
echo "<h3 style='color:green'>✓ Actualización completada</h3>";
echo "<p><strong>Notas:</strong></p>";
echo "<ul>";
echo "<li>Se agregó el campo 'sala' a la tabla reservas</li>";
echo "<li>Todas las reservas existentes fueron asignadas a 'Sala Principal'</li>";
echo "<li>Las 3 salas disponibles serán: 'Sala Principal', 'Sala 2', 'Sala 3'</li>";
echo "</ul>";
echo "<br>";
echo "<p><a href='index.html' style='padding: 10px 20px; background: #C10000; color: white; text-decoration: none; border-radius: 5px;'>Ir al Sistema</a></p>";
?>
