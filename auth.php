<?php
require_once 'config.php';

// Iniciar sesión
session_start();

// Obtener método HTTP
$method = $_SERVER['REQUEST_METHOD'];

// Obtener datos de entrada
$input = json_decode(file_get_contents('php://input'), true);

// Router de autenticación
if ($method === 'POST') {
    if (isset($input['action'])) {
        switch ($input['action']) {
            case 'login':
                login($input);
                break;
            case 'logout':
                logout();
                break;
            case 'check':
                checkSession();
                break;
            default:
                sendResponse(false, 'Acción no válida');
        }
    } else {
        sendResponse(false, 'Acción no especificada');
    }
} elseif ($method === 'GET') {
    if (isset($_GET['action']) && $_GET['action'] === 'check') {
        checkSession();
    } else {
        sendResponse(false, 'Acción no válida');
    }
} else {
    sendResponse(false, 'Método HTTP no soportado');
}

// ============================================
// Funciones de Autenticación
// ============================================

function login($data) {
    if (!isset($data['username']) || !isset($data['password'])) {
        sendResponse(false, 'Usuario y contraseña son requeridos');
        return;
    }

    $username = trim($data['username']);
    $password = $data['password'];

    $conn = getDBConnection();

    $stmt = $conn->prepare("SELECT id, username, password, nombre_completo, email, activo FROM administradores WHERE username = ?");
    $stmt->bind_param("s", $username);
    $stmt->execute();
    $result = $stmt->get_result();

    if ($row = $result->fetch_assoc()) {
        // Verificar si el usuario está activo
        if ($row['activo'] != 1) {
            sendResponse(false, 'Usuario desactivado');
            $stmt->close();
            closeDBConnection($conn);
            return;
        }

        // Verificar contraseña
        if (password_verify($password, $row['password'])) {
            // Crear sesión
            $_SESSION['admin_id'] = $row['id'];
            $_SESSION['admin_username'] = $row['username'];
            $_SESSION['admin_nombre'] = $row['nombre_completo'];
            $_SESSION['admin_email'] = $row['email'];
            $_SESSION['admin_logged_in'] = true;

            // Actualizar último login
            $updateStmt = $conn->prepare("UPDATE administradores SET last_login = NOW() WHERE id = ?");
            $updateStmt->bind_param("i", $row['id']);
            $updateStmt->execute();
            $updateStmt->close();

            sendResponse(true, 'Inicio de sesión exitoso', [
                'username' => $row['username'],
                'nombre' => $row['nombre_completo'],
                'email' => $row['email']
            ]);
        } else {
            sendResponse(false, 'Usuario o contraseña incorrectos');
        }
    } else {
        sendResponse(false, 'Usuario o contraseña incorrectos');
    }

    $stmt->close();
    closeDBConnection($conn);
}

function logout() {
    // Destruir sesión
    $_SESSION = array();

    if (isset($_COOKIE[session_name()])) {
        setcookie(session_name(), '', time() - 42000, '/');
    }

    session_destroy();

    sendResponse(true, 'Sesión cerrada exitosamente');
}

function checkSession() {
    if (isset($_SESSION['admin_logged_in']) && $_SESSION['admin_logged_in'] === true) {
        sendResponse(true, 'Sesión activa', [
            'username' => $_SESSION['admin_username'],
            'nombre' => $_SESSION['admin_nombre'],
            'email' => $_SESSION['admin_email']
        ]);
    } else {
        sendResponse(false, 'No hay sesión activa');
    }
}

// Función para verificar si el usuario está autenticado (para usar en API)
function isAuthenticated() {
    session_start();
    return isset($_SESSION['admin_logged_in']) && $_SESSION['admin_logged_in'] === true;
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
