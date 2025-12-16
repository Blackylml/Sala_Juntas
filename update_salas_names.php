<?php
// Script para actualizar los nombres de las salas
require_once 'config.php';

echo "<h2>Actualización de Nombres de Salas</h2>";
echo "<hr>";

$conn = getDBConnection();

// Paso 1: Mostrar salas actuales
echo "<h3>1. Reservas con nombres antiguos:</h3>";
$result = $conn->query("SELECT sala, COUNT(*) as count FROM reservas GROUP BY sala");
echo "<table border='1' cellpadding='5' cellspacing='0'>";
echo "<tr><th>Sala Actual</th><th>Cantidad de Reservas</th></tr>";
while ($row = $result->fetch_assoc()) {
    echo "<tr>";
    echo "<td>" . $row['sala'] . "</td>";
    echo "<td>" . $row['count'] . "</td>";
    echo "</tr>";
}
echo "</table>";

// Paso 2: Actualizar nombres
echo "<h3>2. Actualizando nombres...</h3>";

$updates = [
    ['old' => 'Sala Principal', 'new' => 'Sala General'],
    ['old' => 'Sala 2', 'new' => 'Sala 1'],
    ['old' => 'Sala 3', 'new' => 'Sala 2']
];

$updated = 0;
foreach ($updates as $update) {
    $stmt = $conn->prepare("UPDATE reservas SET sala = ? WHERE sala = ?");
    $stmt->bind_param("ss", $update['new'], $update['old']);
    if ($stmt->execute()) {
        $affected = $stmt->affected_rows;
        $updated += $affected;
        if ($affected > 0) {
            echo "<p style='color:green'>✓ Actualizado: '{$update['old']}' → '{$update['new']}' ({$affected} reservas)</p>";
        }
    }
    $stmt->close();
}

if ($updated === 0) {
    echo "<p style='color:orange'>⚠ No se actualizaron reservas (los nombres ya estaban correctos)</p>";
} else {
    echo "<p style='color:green'><strong>✓ Total de reservas actualizadas: {$updated}</strong></p>";
}

// Paso 3: Mostrar resultado final
echo "<h3>3. Nombres actualizados:</h3>";
$result = $conn->query("SELECT sala, COUNT(*) as count FROM reservas GROUP BY sala");
echo "<table border='1' cellpadding='5' cellspacing='0'>";
echo "<tr><th>Sala Nueva</th><th>Cantidad de Reservas</th></tr>";
while ($row = $result->fetch_assoc()) {
    $highlight = in_array($row['sala'], ['Sala General', 'Sala 1', 'Sala 2']) ? " style='background-color: #ccffcc;'" : "";
    echo "<tr{$highlight}>";
    echo "<td><strong>" . $row['sala'] . "</strong></td>";
    echo "<td>" . $row['count'] . "</td>";
    echo "</tr>";
}
echo "</table>";

// Paso 4: Muestra de datos
echo "<h3>4. Muestra de reservas actualizadas:</h3>";
$result = $conn->query("SELECT id, nombre, sala, fecha, hora_inicio, hora_fin FROM reservas ORDER BY sala, fecha LIMIT 10");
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
echo "<p><strong>Nuevos nombres de salas:</strong></p>";
echo "<ul>";
echo "<li>Sala General (antes: Sala Principal)</li>";
echo "<li>Sala 1 (antes: Sala 2)</li>";
echo "<li>Sala 2 (antes: Sala 3)</li>";
echo "</ul>";
echo "<br>";
echo "<p><a href='index.html' style='padding: 10px 20px; background: #C10000; color: white; text-decoration: none; border-radius: 5px;'>Ir al Sistema</a></p>";
?>
