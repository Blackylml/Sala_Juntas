<?php
// Script de prueba para crear reserva
require_once 'config.php';

echo "<h2>Prueba de Creación de Reserva</h2>";
echo "<hr>";

$conn = getDBConnection();

// Verificar estructura de tabla
echo "<h3>1. Estructura de la tabla reservas:</h3>";
$result = $conn->query("DESCRIBE reservas");
echo "<table border='1' cellpadding='5' cellspacing='0'>";
echo "<tr><th>Campo</th><th>Tipo</th><th>Nulo</th><th>Default</th></tr>";
$campos = [];
while ($row = $result->fetch_assoc()) {
    $campos[] = $row['Field'];
    $highlight = ($row['Field'] === 'sala') ? " style='background-color: #ffffcc;'" : "";
    echo "<tr{$highlight}>";
    echo "<td>" . $row['Field'] . "</td>";
    echo "<td>" . $row['Type'] . "</td>";
    echo "<td>" . $row['Null'] . "</td>";
    echo "<td>" . ($row['Default'] ?? 'NULL') . "</td>";
    echo "</tr>";
}
echo "</table>";

// Verificar si existe el campo sala
echo "<h3>2. Verificación del campo 'sala':</h3>";
if (in_array('sala', $campos)) {
    echo "<p style='color:green'>✓ El campo 'sala' existe en la tabla</p>";
} else {
    echo "<p style='color:red'>❌ ERROR: El campo 'sala' NO existe en la tabla</p>";
    echo "<p><strong>Solución:</strong> Ejecuta primero: <a href='add_salas.php'>add_salas.php</a></p>";
    $conn->close();
    exit;
}

// Intentar crear una reserva de prueba
echo "<h3>3. Intentando crear reserva de prueba...</h3>";

$data = [
    'nombre' => 'Usuario Prueba',
    'sala' => 'Sala General',
    'fecha' => date('Y-m-d'),
    'horaInicio' => '10:00',
    'horaFin' => '11:00',
    'motivo' => 'Prueba de sistema'
];

echo "<p><strong>Datos a insertar:</strong></p>";
echo "<pre>" . print_r($data, true) . "</pre>";

try {
    $stmt = $conn->prepare("INSERT INTO reservas
        (nombre, sala, fecha, hora_inicio, hora_fin, motivo)
        VALUES (?, ?, ?, ?, ?, ?)");

    if (!$stmt) {
        throw new Exception("Error al preparar consulta: " . $conn->error);
    }

    $stmt->bind_param("ssssss",
        $data['nombre'],
        $data['sala'],
        $data['fecha'],
        $data['horaInicio'],
        $data['horaFin'],
        $data['motivo']
    );

    if ($stmt->execute()) {
        $newId = $conn->insert_id;
        echo "<p style='color:green'>✓ Reserva creada exitosamente con ID: {$newId}</p>";

        // Mostrar la reserva creada
        echo "<h3>4. Reserva creada:</h3>";
        $result = $conn->query("SELECT * FROM reservas WHERE id = {$newId}");
        $reserva = $result->fetch_assoc();
        echo "<table border='1' cellpadding='5' cellspacing='0'>";
        foreach ($reserva as $key => $value) {
            echo "<tr>";
            echo "<td><strong>{$key}</strong></td>";
            echo "<td>{$value}</td>";
            echo "</tr>";
        }
        echo "</table>";

        // Eliminar reserva de prueba
        $conn->query("DELETE FROM reservas WHERE id = {$newId}");
        echo "<p style='color:orange'>ℹ Reserva de prueba eliminada (era solo para testing)</p>";
    } else {
        throw new Exception("Error al ejecutar consulta: " . $stmt->error);
    }

    $stmt->close();
} catch (Exception $e) {
    echo "<p style='color:red'>❌ ERROR: " . $e->getMessage() . "</p>";
    echo "<p><strong>Stack trace:</strong></p>";
    echo "<pre>" . $e->getTraceAsString() . "</pre>";
}

$conn->close();

echo "<hr>";
echo "<h3>Diagnóstico completado</h3>";
echo "<p><a href='index.html'>Volver al sistema</a></p>";
?>
