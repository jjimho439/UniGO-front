# Documentación API REST - UniGO Backend

## Configuración General
- **URL Base:** `http://localhost:8080/api` (Ajustar a la IP del servidor/ordenador en desarrollo móvil, ej. `http://192.168.X.X:8080/api`).
- **Content-Type:** `application/json`
- **Autenticación:** Todas las rutas bajo `/user/**` requieren el envío del token de acceso en la cabecera HTTP:
  `Authorization: Bearer <access_token>`

---

## 1. Autenticación (Público)
Rutas base: `/auth`

### 1.1. Iniciar Sesión
- **Método:** `POST`
- **Ruta:** `/auth/login`
- **Body:**
  ```json
  {
    "username": "usuario123",
    "password": "mypassword"
  }
Respuesta Exitosa (200 OK):

JSON
{
  "access": "eyJhbGciOiJIUzI1NiJ9...",
  "refresh": "eyJhbGciOiJIUzI1NiJ9..."
}
1.2. Registro de Usuario
Método: POST

Ruta: /auth/register

Body:

JSON
{
  "nombre": "Juan Pérez",
  "username": "juan.perez",
  "email": "juan@universidad.edu",
  "password": "securepassword"
}
Respuesta Exitosa (200 OK): El token JWT se devuelve en la cabecera de la respuesta (Authorization), no en el body. El body estará vacío. Automáticamente crea el perfil de Pasajero asociado a este usuario.

1.3. Refrescar Token
Método: POST

Ruta: /auth/refresh

Body:

JSON
{
  "refresh": "<tu_refresh_token>"
}
Respuesta Exitosa (200 OK): Devuelve un nuevo objeto con access y refresh.

2. Viajes (/user/viajes)
2.1. Ver Viajes Disponibles (Para Pasajeros)
Método: GET

Ruta: /user/viajes/disponibles

Descripción: Devuelve todos los viajes en estado DISPONIBLE y con fecha de salida posterior a hoy.

Respuesta (200 OK): Array de ViajeResponse.

2.2. Ver Mis Viajes Publicados (Para Conductores)
Método: GET

Ruta: /user/viajes

Respuesta (200 OK): Array de ViajeResponse pertenecientes al conductor autenticado.

2.3. Crear un Viaje (Para Conductores)
Método: POST

Ruta: /user/viajes

Body (ViajeRequest):

JSON
{
  "origen": "Estación de Tren",
  "destino": "Campus Norte",
  "fechaSalida": "2026-10-15",
  "plazasDisponibles": 3,
  "precioPorPlaza": 2.50
}
Respuesta (200 OK): Objeto ViajeResponse del viaje creado (por defecto se crea en estado DISPONIBLE).

2.4. Modificar y Eliminar un Viaje
Modificar: PUT /user/viajes/{idViaje} (Body: ViajeRequest).

Eliminar: DELETE /user/viajes/{idViaje}.

3. Vehículos (/user/vehiculos)
Nota: Un usuario se convierte automáticamente en "Conductor" en la base de datos la primera vez que registra un vehículo.

3.1. Ver Mis Vehículos
Método: GET

Ruta: /user/vehiculos

Respuesta (200 OK): Array de VehiculoResponse.

3.2. Añadir un Vehículo
Método: POST

Ruta: /user/vehiculos

Body (VehiculoRequest):

JSON
{
  "marca": "Toyota",
  "modelo": "Yaris",
  "color": "Gris",
  "matricula": "1234ABC"
}
Respuesta (200 OK): Objeto VehiculoResponse creado.

3.3. Modificar y Eliminar un Vehículo
Modificar: PUT /user/vehiculos/{idVehiculo} (Body: VehiculoRequest).

Eliminar: DELETE /user/vehiculos/{idVehiculo}.

4. Perfiles (Pasajeros y Conductores)
4.1. Obtener mi Perfil de Conductor
Método: GET

Ruta: /user/conductores/me

Respuesta (200 OK): Devuelve ConductorResponse. Da error 404 si el usuario aún no ha registrado vehículos (no es conductor).

4.2. Obtener Perfil de Pasajero por ID de Usuario
Método: GET

Ruta: /user/pasajeros/{idUsuario}

Respuesta (200 OK): Devuelve PasajeroResponse.

5. Modelos de Datos (DTOs)
ViajeResponse
JSON
{
  "id": 1,
  "idConductor": 5,
  "origen": "Texto",
  "destino": "Texto",
  "fechaSalida": "YYYY-MM-DD",
  "plazasDisponibles": 3,
  "precioPorPlaza": 2.5,
  "estadoViaje": "DISPONIBLE", 
  "reservas": [] 
}
(Estados posibles de viaje: DISPONIBLE, COMPLETADO, CANCELADO)

VehiculoResponse
JSON
{
  "id": 1,
  "marca": "Toyota",
  "modelo": "Yaris",
  "color": "Gris"
}
(Nota: La matrícula no se devuelve en el response por privacidad)

ConductorResponse
JSON
{
  "id": 2,
  "idUsuario": 10,
  "nombre": "María López",
  "username": "maria.lopez",
  "reputacion": 4.8,
  "vehiculos": [ /* Array de VehiculoResponse */ ]
}
PasajeroResponse
JSON
{
  "id": 1,
  "idUsuario": 10,
  "nombre": "María López",
  "username": "maria.lopez"
}
Manejo de Errores Comunes
401 Unauthorized: El token JWT no se envió, expiró o tiene un formato incorrecto. El frontend debe redirigir al Login.

404 Not Found: El recurso solicitado (viaje, vehículo, usuario) no existe.

400 Bad Request: Error de validación en los datos enviados o lógica de negocio (ej. el id del path no coincide con el del body).

409 Conflict: Intento de crear un recurso duplicado.


Markdown
# Documentación API REST - Krono (UniGO) Backend

## Configuración General
- **URL Base:** `http://localhost:8080/api`
- **Content-Type:** `application/json`
- **Autenticación:** Las rutas bajo `/user/**` (requieren rol USER) y `/admin/**` (requieren rol ADMIN) necesitan el token JWT en la cabecera HTTP:
  `Authorization: Bearer <access_token>`

---

## 1. Autenticación (Público)
Rutas base: `/auth`

### 1.1. Iniciar Sesión
- **Método:** `POST` | **Ruta:** `/auth/login`
- **Body (`LoginRequest`):** `{"username": "admin", "password": "password"}`
- **Respuesta (200 OK):** `{"access": "token...", "refresh": "token..."}`

### 1.2. Registro de Usuario
- **Método:** `POST` | **Ruta:** `/auth/register`
- **Body (`RegisterRequest`):** `{"nombre": "A", "username": "B", "email": "C", "password": "D"}`
- **Respuesta (200 OK):** El token JWT se devuelve en la **cabecera** de la respuesta (`Authorization`), el body estará vacío.

### 1.3. Refrescar Token
- **Método:** `POST` | **Ruta:** `/auth/refresh`
- **Body (`RefreshDTO`):** `{"refresh": "tu_refresh_token"}`
- **Respuesta (200 OK):** `{"access": "nuevo_token...", "refresh": "nuevo_token..."}`

---

## 2. Endpoints de Usuario (`/user/**`)

### Viajes (`/user/viajes`)
- `GET /user/viajes`: Ver mis viajes publicados (solo Conductores).
- `GET /user/viajes/{id}`: Ver un viaje específico mío por ID.
- `POST /user/viajes`: Crear un viaje. Body: `ViajeRequest`.
- `PUT /user/viajes/{id}`: Actualizar un viaje mío. Body: `ViajeRequest`.
- `DELETE /user/viajes/{id}`: Eliminar un viaje mío.
- `GET /user/viajes/disponibles`: Ver todos los viajes en estado DISPONIBLE (para Pasajeros).

### Vehículos (`/user/vehiculos`)
- `GET /user/vehiculos`: Ver mis vehículos.
- `GET /user/vehiculos/{idVehiculo}`: Ver mi vehículo por ID.
- `POST /user/vehiculos`: Añadir un vehículo. Body: `VehiculoRequest`.
- `PUT /user/vehiculos/{idVehiculo}`: Actualizar mi vehículo. Body: `VehiculoRequest`.
- `DELETE /user/vehiculos/{idVehiculo}`: Eliminar mi vehículo.

### Pasajeros (`/user/pasajeros`)
- `GET /user/pasajeros/{idUsuario}`: Obtener el perfil de pasajero asociado a un ID de usuario.

### Conductores (`/user/conductores`)
- `GET /user/conductores/me`: Obtener mi propio perfil de conductor.
- `GET /user/conductores/searchByReputacion?mayorQue={float}`: Buscar conductores con reputación mayor o igual a la indicada.

---

## 3. Endpoints de Administrador (`/admin/**`)
*Nota: Estas rutas requieren que el token JWT contenga el rol `ADMIN`.*

### Viajes (`/admin/viajes`)
- `GET /admin/viajes`: Obtener todos los viajes del sistema.
- `GET /admin/viajes/{id}`: Obtener cualquier viaje por ID.
- `POST /admin/viajes?idConductor={int}`: Crear un viaje asignándolo a un conductor específico. Body: `ViajeRequest`.
- `PUT /admin/viajes/{id}?idConductor={int}`: Actualizar cualquier viaje. Body: `ViajeRequest`.
- `DELETE /admin/viajes/{id}`: Eliminar cualquier viaje.
- `GET /admin/viajes/estado?estado={String}`: Buscar todos los viajes por un estado (DISPONIBLE, COMPLETADO, CANCELADO).
- `PUT /admin/viajes/{id}/estado?estado={String}`: Cambiar manualmente el estado de un viaje.

### Vehículos (`/admin/vehiculos`)
- `GET /admin/vehiculos`: Obtener todos los vehículos del sistema.
- `GET /admin/vehiculos/{id}`: Obtener cualquier vehículo por ID.
- `POST /admin/vehiculos?idConductor={int}`: Crear un vehículo para un conductor. Body: `VehiculoRequest`.
- `PUT /admin/vehiculos/{id}?idConductor={int}`: Actualizar cualquier vehículo. Body: `VehiculoRequest`.
- `DELETE /admin/vehiculos/{id}`: Eliminar cualquier vehículo.

### Pasajeros (`/admin/pasajeros`)
- `GET /admin/pasajeros`: Obtener todos los pasajeros.
- `GET /admin/pasajeros/{idUsuario}`: Obtener un pasajero específico.
- `POST /admin/pasajeros/{idUsuario}`: Crear manualmente un perfil de pasajero para un usuario existente.

### Conductores (`/admin/conductores`)
- `GET /admin/conductores`: Obtener todos los conductores.
- `GET /admin/conductores/{idUsuario}`: Obtener un conductor por su ID de usuario.
- `POST /admin/conductores?idUsuario={int}`: Crear un perfil de conductor para un usuario.
- `PUT /admin/conductores/{idUsuario}?idConductor={int}&reputacion={float}`: Actualizar la reputación de un conductor manualmente.
- `DELETE /admin/conductores/{idUsuario}`: Eliminar un perfil de conductor.
- `GET /admin/conductores/searchByReputacion?mayorQue={float}`: Buscar conductores por reputación mínima.

---

## 4. Modelos de Datos de Intercambio (DTOs)

### ViajeRequest
```json
{
  "origen": "string",
  "destino": "string",
  "fechaSalida": "YYYY-MM-DD",
  "plazasDisponibles": 0,
  "precioPorPlaza": 0.0
}
VehiculoRequest
JSON
{
  "marca": "string",
  "modelo": "string",
  "color": "string",
  "matricula": "string"
}
(Para las respuestas (Responses), el backend devuelve las mismas propiedades incluyendo los identificadores id, más relaciones como la lista de vehiculos dentro de un conductor o las reservas dentro de un viaje).