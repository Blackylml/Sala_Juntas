<?php
require_once 'config.php';

// Obtener método HTTP
$method = $_SERVER['REQUEST_METHOD'];

// Obtener datos de entrada
$input = json_decode(file_get_contents('php://input'), true);

// Router de la API
switch ($method) {
    case 'GET':
        if (isset($_GET['action']) && $_GET['action'] === 'getAll') {
            getAllReservas();
        } elseif (isset($_GET['action']) && $_GET['action'] === 'getById' && isset($_GET['id'])) {
            getReservaById($_GET['id']);
        } else {
            getAllReservas();
        }
        break;

    case 'POST':
        if (isset($input['action'])) {
            if ($input['action'] === 'create') {
                createReserva($input);
            } elseif ($input['action'] === 'update' && isset($input['id'])) {
                updateReserva($input['id'], $input);
            } elseif ($input['action'] === 'delete' && isset($input['id'])) {
                deleteReserva($input['id']);
            } else {
                sendResponse(false, 'Acción no válida');
            }
        } else {
            createReserva($input);
        }
        break;

    default:
        sendResponse(false, 'Método HTTP no soportado');
        break;
}

// ============================================
// Funciones CRUD
// ============================================

function getAllReservas() {
    $conn = getDBConnection();

    $sql = "SELECT
                id,
                nombre,
                sala,
                fecha,
                hora_inicio as horaInicio,
                hora_fin as horaFin,
                motivo,
                created_at
            FROM reservas
            ORDER BY fecha ASC, hora_inicio ASC";

    $result = $conn->query($sql);

    if ($result) {
        $reservas = [];
        while ($row = $result->fetch_assoc()) {
            // Formatear datos para el frontend
            $reservas[] = [
                'id' => (string)$row['id'],
                'nombre' => $row['nombre'],
                'sala' => $row['sala'],
                'fecha' => $row['fecha'],
                'horaInicio' => substr($row['horaInicio'], 0, 5), // HH:MM
                'horaFin' => substr($row['horaFin'], 0, 5), // HH:MM
                'motivo' => $row['motivo']
            ];
        }
        sendResponse(true, 'Reservas obtenidas exitosamente', $reservas);
    } else {
        sendResponse(false, 'Error al obtener reservas: ' . $conn->error);
    }

    closeDBConnection($conn);
}

function getReservaById($id) {
    $conn = getDBConnection();

    $stmt = $conn->prepare("SELECT
                id,
                nombre,
                sala,
                fecha,
                hora_inicio as horaInicio,
                hora_fin as horaFin,
                motivo,
                created_at
            FROM reservas WHERE id = ?");

    $stmt->bind_param("i", $id);
    $stmt->execute();
    $result = $stmt->get_result();

    if ($row = $result->fetch_assoc()) {
        $reserva = [
            'id' => (string)$row['id'],
            'nombre' => $row['nombre'],
            'sala' => $row['sala'],
            'fecha' => $row['fecha'],
            'horaInicio' => substr($row['horaInicio'], 0, 5),
            'horaFin' => substr($row['horaFin'], 0, 5),
            'motivo' => $row['motivo']
        ];
        sendResponse(true, 'Reserva obtenida exitosamente', $reserva);
    } else {
        sendResponse(false, 'Reserva no encontrada');
    }

    $stmt->close();
    closeDBConnection($conn);
}

function createReserva($data) {
    // Validar datos requeridos
    if (!isset($data['nombre']) || !isset($data['sala']) || !isset($data['fecha']) ||
        !isset($data['horaInicio']) || !isset($data['horaFin']) || !isset($data['motivo'])) {
        sendResponse(false, 'Faltan datos requeridos');
        return;
    }

    $conn = getDBConnection();

    $stmt = $conn->prepare("INSERT INTO reservas
        (nombre, sala, fecha, hora_inicio, hora_fin, motivo)
        VALUES (?, ?, ?, ?, ?, ?)");

    $nombre = $data['nombre'];
    $sala = $data['sala'];
    $fecha = $data['fecha'];
    $horaInicio = $data['horaInicio'];
    $horaFin = $data['horaFin'];
    $motivo = $data['motivo'];

    $stmt->bind_param("ssssss",
        $nombre,
        $sala,
        $fecha,
        $horaInicio,
        $horaFin,
        $motivo
    );

    if ($stmt->execute()) {
        $newId = $conn->insert_id;
        sendResponse(true, 'Reserva creada exitosamente', ['id' => (string)$newId]);
    } else {
        sendResponse(false, 'Error al crear reserva: ' . $stmt->error);
    }

    $stmt->close();
    closeDBConnection($conn);
}

function updateReserva($id, $data) {
    $conn = getDBConnection();

    // Construir query dinámicamente según los campos proporcionados
    $fields = [];
    $types = "";
    $values = [];

    if (isset($data['nombre'])) {
        $fields[] = "nombre = ?";
        $types .= "s";
        $values[] = $data['nombre'];
    }

    if (isset($data['sala'])) {
        $fields[] = "sala = ?";
        $types .= "s";
        $values[] = $data['sala'];
    }

    if (isset($data['fecha'])) {
        $fields[] = "fecha = ?";
        $types .= "s";
        $values[] = $data['fecha'];
    }

    if (isset($data['horaInicio'])) {
        $fields[] = "hora_inicio = ?";
        $types .= "s";
        $values[] = $data['horaInicio'];
    }

    if (isset($data['horaFin'])) {
        $fields[] = "hora_fin = ?";
        $types .= "s";
        $values[] = $data['horaFin'];
    }

    if (isset($data['motivo'])) {
        $fields[] = "motivo = ?";
        $types .= "s";
        $values[] = $data['motivo'];
    }

    if (empty($fields)) {
        sendResponse(false, 'No hay campos para actualizar');
        return;
    }

    $sql = "UPDATE reservas SET " . implode(", ", $fields) . " WHERE id = ?";
    $types .= "i";
    $values[] = $id;

    $stmt = $conn->prepare($sql);
    $stmt->bind_param($types, ...$values);

    if ($stmt->execute()) {
        if ($stmt->affected_rows > 0) {
            sendResponse(true, 'Reserva actualizada exitosamente');
        } else {
            sendResponse(false, 'No se encontró la reserva o no hubo cambios');
        }
    } else {
        sendResponse(false, 'Error al actualizar reserva: ' . $stmt->error);
    }

    $stmt->close();
    closeDBConnection($conn);
}

function deleteReserva($id) {
    $conn = getDBConnection();

    $stmt = $conn->prepare("DELETE FROM reservas WHERE id = ?");
    $stmt->bind_param("i", $id);

    if ($stmt->execute()) {
        if ($stmt->affected_rows > 0) {
            sendResponse(true, 'Reserva eliminada exitosamente');
        } else {
            sendResponse(false, 'No se encontró la reserva');
        }
    } else {
        sendResponse(false, 'Error al eliminar reserva: ' . $stmt->error);
    }

    $stmt->close();
    closeDBConnection($conn);
}

// ============================================
// Función auxiliar para enviar respuestas JSON
// ============================================
function sendResponse($success, $message, $data = null) {
    $response = [
        'success' => $success,
        'message' => $message
    ];

    if ($data !== null) {
        $response['data'] = $data;
    }

    echo json_encode($response);
    exit;
}
?>
