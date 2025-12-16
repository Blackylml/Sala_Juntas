<?php
// Script de diagnóstico de base de datos
require_once 'config.php';

echo "<h2>Diagnóstico de Base de Datos - Sistema de Reservas</h2>";
echo "<hr>";

// Test 1: Conexión
echo "<h3>1. Probando conexión a MySQL...</h3>";
try {
    $conn = new mysqli(DB_HOST, DB_USER, DB_PASS);
    if ($conn->connect_error) {
        die("<p style='color:red'>❌ Error de conexión: " . $conn->connect_error . "</p>");
    }
    echo "<p style='color:green'>✓ Conexión exitosa a MySQL</p>";
} catch (Exception $e) {
    die("<p style='color:red'>❌ Excepción: " . $e->getMessage() . "</p>");
}

// Test 2: Base de datos existe
echo "<h3>2. Verificando base de datos 'sala_juntas'...</h3>";
$result = $conn->query("SHOW DATABASES LIKE 'sala_juntas'");
if ($result->num_rows > 0) {
    echo "<p style='color:green'>✓ Base de datos 'sala_juntas' existe</p>";
} else {
    echo "<p style='color:red'>❌ Base de datos 'sala_juntas' NO existe</p>";
    echo "<p><strong>Solución:</strong> Ejecuta el archivo database.sql en phpMyAdmin</p>";
    $conn->close();
    exit;
}

// Test 3: Seleccionar base de datos
echo "<h3>3. Conectando a la base de datos...</h3>";
if (!$conn->select_db(DB_NAME)) {
    die("<p style='color:red'>❌ No se pudo seleccionar la base de datos: " . $conn->error . "</p>");
}
echo "<p style='color:green'>✓ Base de datos seleccionada</p>";

// Test 4: Tabla reservas
echo "<h3>4. Verificando tabla 'reservas'...</h3>";
$result = $conn->query("SHOW TABLES LIKE 'reservas'");
if ($result->num_rows > 0) {
    echo "<p style='color:green'>✓ Tabla 'reservas' existe</p>";
} else {
    echo "<p style='color:red'>❌ Tabla 'reservas' NO existe</p>";
    echo "<p><strong>Solución:</strong> Ejecuta el archivo database.sql en phpMyAdmin</p>";
    $conn->close();
    exit;
}

// Test 5: Estructura de la tabla
echo "<h3>5. Verificando estructura de la tabla 'reservas'...</h3>";
$result = $conn->query("DESCRIBE reservas");
echo "<table border='1' cellpadding='5' cellspacing='0'>";
echo "<tr><th>Campo</th><th>Tipo</th><th>Nulo</th><th>Key</th><th>Default</th></tr>";
$campos_esperados = ['id', 'nombre', 'fecha', 'hora_inicio', 'hora_fin', 'motivo', 'created_at'];
$campos_encontrados = [];

while ($row = $result->fetch_assoc()) {
    echo "<tr>";
    echo "<td>" . $row['Field'] . "</td>";
    echo "<td>" . $row['Type'] . "</td>";
    echo "<td>" . $row['Null'] . "</td>";
    echo "<td>" . $row['Key'] . "</td>";
    echo "<td>" . ($row['Default'] ?? 'NULL') . "</td>";
    echo "</tr>";
    $campos_encontrados[] = $row['Field'];
}
echo "</table>";

// Verificar campos
echo "<h3>6. Validando campos requeridos...</h3>";
$faltantes = array_diff($campos_esperados, $campos_encontrados);
$extras = array_diff($campos_encontrados, $campos_esperados);

if (empty($faltantes)) {
    echo "<p style='color:green'>✓ Todos los campos requeridos están presentes</p>";
} else {
    echo "<p style='color:red'>❌ Faltan campos: " . implode(', ', $faltantes) . "</p>";
}

if (!empty($extras)) {
    echo "<p style='color:orange'>⚠ Campos extras encontrados: " . implode(', ', $extras) . "</p>";
    echo "<p><strong>Nota:</strong> Esto puede causar problemas. Considera ejecutar database.sql nuevamente.</p>";
}

// Test 6: Contar registros
echo "<h3>7. Consultando reservas...</h3>";
$result = $conn->query("SELECT COUNT(*) as total FROM reservas");
$row = $result->fetch_assoc();
echo "<p style='color:green'>✓ Número de reservas en la base de datos: " . $row['total'] . "</p>";

// Test 7: Probar query simplificada
echo "<h3>8. Probando query de la API...</h3>";
$sql = "SELECT id, nombre, fecha,
        hora_inicio as horaInicio,
        hora_fin as horaFin,
        motivo,
        created_at
        FROM reservas
        ORDER BY fecha ASC, hora_inicio ASC";

$result = $conn->query($sql);
if ($result) {
    echo "<p style='color:green'>✓ Query ejecutado exitosamente. Reservas encontradas: " . $result->num_rows . "</p>";

    if ($result->num_rows > 0) {
        echo "<h4>Muestra de datos:</h4>";
        echo "<table border='1' cellpadding='5' cellspacing='0'>";
        echo "<tr><th>ID</th><th>Nombre</th><th>Fecha</th><th>Hora Inicio</th><th>Hora Fin</th><th>Motivo</th></tr>";
        $count = 0;
        while ($row = $result->fetch_assoc() && $count < 3) {
            echo "<tr>";
            echo "<td>" . $row['id'] . "</td>";
            echo "<td>" . $row['nombre'] . "</td>";
            echo "<td>" . $row['fecha'] . "</td>";
            echo "<td>" . $row['horaInicio'] . "</td>";
            echo "<td>" . $row['horaFin'] . "</td>";
            echo "<td>" . substr($row['motivo'], 0, 30) . "...</td>";
            echo "</tr>";
            $count++;
        }
        echo "</table>";
    }
} else {
    echo "<p style='color:red'>❌ Error en query: " . $conn->error . "</p>";
}

echo "<hr>";
echo "<h3>✓ Diagnóstico completado</h3>";
echo "<p><a href='index.html'>Volver al sistema</a></p>";

$conn->close();
?>
