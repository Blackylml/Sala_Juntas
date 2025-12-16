# Sistema de Reservas - Sala de Juntas

Sistema completo de gestión de reservas con calendario semanal, panel de administración CRUD y base de datos MySQL.

## 🚀 Características

- ✅ Calendario semanal interactivo
- ✅ Panel de administración completo (CRUD)
- ✅ **Sistema de autenticación seguro**
- ✅ Gestión de estados: Pendiente, Aprobada, Rechazada
- ✅ Base de datos MySQL para persistencia
- ✅ API REST en PHP protegida
- ✅ Sesiones de usuario con PHP sessions
- ✅ Interfaz responsive (móvil y escritorio)
- ✅ Visualización de línea de tiempo
- ✅ Headers fijos en calendario

## 📋 Requisitos Previos

- XAMPP (incluye Apache, MySQL y PHP)
- Navegador web moderno

## 🔧 Instalación

### 1. Configurar la Base de Datos

1. **Iniciar XAMPP:**
   - Abrir XAMPP Control Panel
   - Iniciar **Apache** y **MySQL**

2. **Crear la Base de Datos:**
   - Abrir phpMyAdmin: `http://localhost/phpmyadmin`
   - Ir a la pestaña **SQL**
   - Copiar y ejecutar el contenido del archivo `database.sql`

   O alternativamente:
   - Crear una nueva base de datos llamada `sala_juntas`
   - Importar el archivo `database.sql`

### 2. Configurar la Conexión

El archivo `config.php` ya está configurado con los valores por defecto de XAMPP:

```php
DB_HOST: localhost
DB_USER: root
DB_PASS: (vacío)
DB_NAME: sala_juntas
```

Si tu configuración de MySQL es diferente, edita estos valores en `config.php`.

### 3. Estructura de Archivos

Asegúrate de tener todos estos archivos en la carpeta del proyecto:

```
Sala_Juntas/
├── index.html          # Interfaz principal (calendario + panel admin)
├── login.html          # Página de inicio de sesión
├── app.js              # Lógica del frontend
├── api.php             # API REST para CRUD (protegida)
├── auth.php            # Sistema de autenticación
├── config.php          # Configuración de BD
├── database.sql        # Script de creación de BD
└── README.md           # Este archivo
```

### 4. Acceder al Sistema

1. Abrir navegador
2. Ir a: `http://localhost/web/Sala_Juntas/index.html`

## 📱 Uso del Sistema

### Inicio de Sesión (Administradores)

Para acceder al panel de administración:

1. Click en **"Administración"** desde el calendario
2. Serás redirigido a la página de login
3. Ingresa credenciales:
   - **Usuario:** `admin`
   - **Contraseña:** `admin123`
4. Click en **"Iniciar Sesión"**

Una vez autenticado, tendrás acceso completo al CRUD de reservas.

### Vista de Calendario (Pública)

- **Navegar semanas:** Usa los botones "Anterior" y "Siguiente"
- **Ir a hoy:** Click en "Ir a hoy"
- **Ver detalles:** Click en cualquier reserva del calendario
- **Acceder al panel admin:** Click en "Administración" (requiere login)

### Panel de Administración

#### Crear Nueva Reserva
1. Click en **"+ Nueva Reserva"**
2. Llenar el formulario:
   - Nombre del Usuario
   - Número de Ficha
   - Fecha
   - Hora Inicio / Hora Fin
   - Motivo
   - Estado (Pendiente/Aprobada/Rechazada)
   - Razón del Admin (opcional)
3. Click en **"Guardar"**

#### Editar Reserva
1. Localizar la reserva en cualquier sección
2. Click en **"Editar"**
3. Modificar los campos necesarios
4. Click en **"Guardar"**

#### Eliminar Reserva
1. Localizar la reserva
2. Click en **"Eliminar"**
3. Confirmar la eliminación

#### Aprobar/Rechazar Solicitudes
1. En la sección **"Solicitudes Pendientes"**
2. Click en **"Revisar"**
3. Agregar razón (opcional para aprobar, requerido para rechazar)
4. Click en **"Aprobar"** o **"Rechazar"**

## 🔐 Seguridad

El sistema implementa:

- **Autenticación basada en sesiones PHP**
- **Contraseñas hasheadas con bcrypt** (password_hash)
- **Protección de rutas API** - Solo usuarios autenticados pueden crear/editar/eliminar
- **Vista pública del calendario** - Cualquiera puede ver las reservas
- **Sesiones con timeout automático**
- **Validación de permisos en cada petición**

### Cambiar Contraseña del Admin

Para cambiar la contraseña por defecto:

1. Generar hash de nueva contraseña en PHP:
```php
echo password_hash('tu_nueva_contraseña', PASSWORD_DEFAULT);
```

2. Actualizar en la base de datos:
```sql
UPDATE administradores SET password = '$2y$10$...' WHERE username = 'admin';
```

### Agregar Nuevo Administrador

```sql
INSERT INTO administradores (username, password, nombre_completo, email)
VALUES ('nuevo_admin', '$2y$10$...', 'Nombre Completo', 'email@ejemplo.com');
```

## 🗂️ Estructura de la Base de Datos

### Tabla: `administradores`

| Campo          | Tipo         | Descripción                           |
|----------------|--------------|---------------------------------------|
| id             | INT          | ID único (auto-increment)             |
| username       | VARCHAR(50)  | Nombre de usuario (único)             |
| password       | VARCHAR(255) | Contraseña hasheada (bcrypt)          |
| nombre_completo| VARCHAR(255) | Nombre completo del administrador     |
| email          | VARCHAR(255) | Correo electrónico                    |
| activo         | TINYINT(1)   | Estado activo/inactivo (1/0)          |
| created_at     | TIMESTAMP    | Fecha de creación                     |
| last_login     | TIMESTAMP    | Última vez que inició sesión          |

### Tabla: `reservas`

| Campo          | Tipo        | Descripción                           |
|----------------|-------------|---------------------------------------|
| id             | INT         | ID único (auto-increment)             |
| usuario_nombre | VARCHAR(255)| Nombre del usuario                    |
| usuario_ficha  | VARCHAR(100)| Número de ficha                       |
| fecha          | DATE        | Fecha de la reserva                   |
| hora_inicio    | TIME        | Hora de inicio                        |
| hora_fin       | TIME        | Hora de finalización                  |
| motivo         | TEXT        | Motivo de la reserva                  |
| estado         | ENUM        | pendiente, aprobada, rechazada        |
| razon_admin    | TEXT        | Respuesta del administrador           |
| created_at     | TIMESTAMP   | Fecha de creación                     |
| updated_at     | TIMESTAMP   | Fecha de última actualización         |

## 🔌 API Endpoints

### Autenticación

#### POST - Iniciar Sesión
```javascript
POST auth.php
Body: {
    "action": "login",
    "username": "admin",
    "password": "admin123"
}
```

#### POST - Cerrar Sesión
```javascript
POST auth.php
Body: {
    "action": "logout"
}
```

#### GET - Verificar Sesión
```
GET auth.php?action=check
```

### Reservas

**Nota:** Las operaciones POST requieren autenticación activa.

### GET - Obtener todas las reservas
```
GET api.php?action=getAll
```

### GET - Obtener reserva por ID
```
GET api.php?action=getById&id=123
```

### POST - Crear reserva
```javascript
POST api.php
Body: {
    "action": "create",
    "usuario": { "nombre": "...", "ficha": "..." },
    "fecha": "2025-10-02",
    "horaInicio": "09:00",
    "horaFin": "11:00",
    "motivo": "...",
    "estado": "pendiente",
    "razonAdmin": ""
}
```

### POST - Actualizar reserva
```javascript
POST api.php
Body: {
    "action": "update",
    "id": "123",
    "usuario": { "nombre": "...", "ficha": "..." },
    "fecha": "2025-10-02",
    "estado": "aprobada",
    ...
}
```

### POST - Eliminar reserva
```javascript
POST api.php
Body: {
    "action": "delete",
    "id": "123"
}
```

## 🐛 Solución de Problemas

### Error de conexión a la base de datos
- Verificar que MySQL esté corriendo en XAMPP
- Verificar credenciales en `config.php`
- Asegurar que la base de datos `sala_juntas` existe

### No se muestran las reservas
- Abrir consola del navegador (F12) para ver errores
- Verificar que `api.php` responda correctamente: `http://localhost/web/Sala_Juntas/api.php?action=getAll`
- Revisar que existan datos en la tabla `reservas`

### Error 404 en la API
- Verificar que Apache esté corriendo
- Confirmar la ruta correcta del proyecto en htdocs

## 🎨 Personalización

### Colores
Los colores principales se definen en `index.html` en la configuración de Tailwind CSS:
```javascript
primary: '#C10000'  // Rojo principal
neutral: '#808080'  // Grises
```

### Zona Horaria
Cambiar en `config.php`:
```php
date_default_timezone_set('America/Mexico_City');
```

## 📝 Notas

- El sistema usa **localStorage** como cache local temporal
- Los datos se sincronizan automáticamente con la base de datos
- Las reservas rechazadas no se muestran en el calendario
- El sistema es completamente responsive

## 👨‍💻 Desarrollo

Tecnologías utilizadas:
- **Frontend:** HTML5, TailwindCSS, JavaScript (ES6+)
- **Backend:** PHP 7.4+
- **Base de Datos:** MySQL 5.7+
- **Servidor:** Apache (XAMPP)

---

**Hecho con ❤️ para la gestión eficiente de espacios**
