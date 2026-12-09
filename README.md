# OPD Management System – Backend API

A clean, layered **Spring Boot 3.x** REST API backend for managing Outpatient Department (OPD) workflows—including patient registration, appointment booking, and doctor consultation summaries—backed by **PostgreSQL** and **Spring Data JPA / Hibernate**.

---

## 1. Project Overview

This backend-only REST API models the core OPD flow in a clinic or hospital:

1. **Patient Registration**: Register new patients, view all patients, fetch a patient by ID, and search patients by name or phone number.
2. **Appointment Booking**: Book appointments for existing patients (default status `BOOKED`), prevent past-date bookings, list all appointments, fetch an appointment by ID, and list today's appointments.
3. **Doctor Consultation Summary**: Record vitals (blood pressure, temperature) and notes for an appointment inside a database transaction, automatically transition the appointment status to `COMPLETED`, block duplicate consultations for the same appointment, and retrieve completed consultation history for a patient.

---

## 2. Technologies Used

- **Java 21**
- **Spring Boot 3.5.4** (Spring Boot 3.x)
- **Spring Web** (REST APIs)
- **Spring Data JPA & Hibernate**
- **Bean Validation (Jakarta Validation)**
- **PostgreSQL** (tested against PostgreSQL 17)
- **Maven**
- **JUnit 5 & Mockito / MockMvc**

---

## 3. Dependencies (`pom.xml`)

- `spring-boot-starter-web` – Embedded Tomcat and Spring MVC REST controllers
- `spring-boot-starter-data-jpa` – Spring Data JPA repositories and Hibernate ORM
- `spring-boot-starter-validation` – Jakarta Bean Validation (`@Valid`, `@NotBlank`, `@NotNull`, `@Min`, `@Pattern`, `@FutureOrPresent`)
- `postgresql` – PostgreSQL JDBC driver (`runtime` scope)
- `spring-boot-starter-test` – JUnit 5, Mockito, and Spring MockMvc (`test` scope)

---

## 4. Database Configuration

1. Make sure PostgreSQL is running on port `5432`.
2. Create the database `opd_management`:

```sql
CREATE DATABASE opd_management;
```

3. Configure credentials via environment variables (recommended) or edit [application.properties](src/main/resources/application.properties):

```properties
spring.application.name=opd-management
server.port=8080

spring.datasource.url=jdbc:postgresql://${DB_HOST:localhost}:${DB_PORT:5432}/${DB_NAME:opd_management}
spring.datasource.username=${DB_USERNAME:postgres}
spring.datasource.password=${DB_PASSWORD:your_postgres_password}
spring.datasource.driver-class-name=org.postgresql.Driver

spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true
spring.jpa.properties.hibernate.format_sql=true
spring.jpa.open-in-view=false
```

---

## 5. Project Structure

```text
src/main/java/com/example/opdmanagement
├── OpdManagementApplication.java
├── controller
│   ├── AppointmentController.java
│   ├── ConsultationController.java
│   └── PatientController.java
├── dto
│   ├── AppointmentRequest.java
│   ├── AppointmentResponse.java
│   ├── ConsultationRequest.java
│   ├── ConsultationResponse.java
│   ├── PatientRequest.java
│   └── PatientResponse.java
├── entity
│   ├── Appointment.java
│   ├── AppointmentStatus.java
│   ├── Consultation.java
│   └── Patient.java
├── exception
│   ├── BadRequestException.java
│   ├── DuplicateResourceException.java
│   ├── GlobalExceptionHandler.java
│   └── ResourceNotFoundException.java
├── repository
│   ├── AppointmentRepository.java
│   ├── ConsultationRepository.java
│   └── PatientRepository.java
└── service
    ├── AppointmentService.java
    ├── ConsultationService.java
    └── PatientService.java
```

---

## 6. How to Run the Application

### Option A: PowerShell (Windows)

```powershell
$env:DB_USERNAME = "postgres"
$env:DB_PASSWORD = "your_actual_password"
mvn spring-boot:run
```

### Option B: Bash (Linux/macOS)

```bash
export DB_USERNAME=postgres
export DB_PASSWORD=your_actual_password
mvn spring-boot:run
```

The server starts on `http://localhost:8080`. Hibernate automatically creates/updates the `patients`, `appointments`, and `consultations` tables in `opd_management`.

### Running Tests

```bash
mvn test
```

---

## 7. API Documentation & Sample Postman Requests

Base URL: `http://localhost:8080`

### Module 1: Patient Registration

#### 1. Register a New Patient
- **Endpoint**: `POST /api/patients`
- **Request Body**:
```json
{
  "name": "Rahul Sharma",
  "gender": "Male",
  "age": 28,
  "phoneNumber": "9876543210"
}
```
- **Response (`201 Created`)**:
```json
{
  "id": 1,
  "name": "Rahul Sharma",
  "gender": "Male",
  "age": 28,
  "phoneNumber": "9876543210"
}
```

#### 2. Get All Registered Patients
- **Endpoint**: `GET /api/patients`
- **Response (`200 OK`)**: Array of patient objects.

#### 3. Get Patient by ID
- **Endpoint**: `GET /api/patients/{id}`
- **Example**: `GET /api/patients/1`
- **Response (`200 OK`)**: Patient object (or `404 Not Found` if missing).

#### 4. Search Patients by Name or Phone Number
- **Endpoint**: `GET /api/patients/search?keyword=rahul`
- **Response (`200 OK`)**: Matching patient objects (case-insensitive name match or phone substring match).

---

### Module 2: Appointment Booking

#### 1. Book an Appointment
- **Endpoint**: `POST /api/appointments`
- **Request Body**:
```json
{
  "patientId": 1,
  "doctorName": "Dr. Ananya Mehta",
  "appointmentDate": "2026-12-10",
  "appointmentTime": "10:30:00"
}
```
- **Response (`201 Created`)**:
```json
{
  "id": 1,
  "patientId": 1,
  "patientName": "Rahul Sharma",
  "patientPhoneNumber": "9876543210",
  "doctorName": "Dr. Ananya Mehta",
  "appointmentDate": "2026-12-10",
  "appointmentTime": "10:30:00",
  "status": "BOOKED"
}
```

#### 2. Get All Appointments
- **Endpoint**: `GET /api/appointments`
- **Response (`200 OK`)**: Array of appointment objects ordered by date and time.

#### 3. Get Appointment by ID
- **Endpoint**: `GET /api/appointments/{id}`
- **Example**: `GET /api/appointments/1`
- **Response (`200 OK`)**: Appointment object (can also be used to inspect an appointment before consultation).

#### 4. Get Today's Appointments
- **Endpoint**: `GET /api/appointments/today`
- **Response (`200 OK`)**: Array of appointments scheduled for the current date.

---

### Module 3: Doctor Consultation Summary

#### 1. Save Doctor Consultation
- **Endpoint**: `POST /api/consultations`
- **Request Body**:
```json
{
  "appointmentId": 1,
  "bloodPressure": "120/80",
  "temperature": 98.6,
  "notes": "Mild viral fever. Prescribed paracetamol and rest for 3 days."
}
```
- **Response (`201 Created`)**:
```json
{
  "id": 1,
  "appointmentId": 1,
  "patientId": 1,
  "patientName": "Rahul Sharma",
  "doctorName": "Dr. Ananya Mehta",
  "appointmentStatus": "COMPLETED",
  "bloodPressure": "120/80",
  "temperature": 98.6,
  "notes": "Mild viral fever. Prescribed paracetamol and rest for 3 days.",
  "consultationDate": "2026-12-09T14:15:30.123456"
}
```

#### 2. Get Completed Consultations for a Patient
- **Endpoint**: `GET /api/consultations/patient/{patientId}`
- **Example**: `GET /api/consultations/patient/1`
- **Response (`200 OK`)**: List of completed consultations for the patient, newest first.

---

### Sample Validation / Error Responses

#### Validation Error (`400 Bad Request`)
```json
{
  "timestamp": "2026-12-09T14:10:00.123456",
  "status": 400,
  "error": "Bad Request",
  "message": "Validation failed",
  "errors": {
    "age": "Age must be greater than zero",
    "phoneNumber": "Phone number must contain 10 digits"
  }
}
```

#### Duplicate Consultation (`409 Conflict`)
```json
{
  "timestamp": "2026-12-09T14:16:00.123456",
  "status": 409,
  "error": "Conflict",
  "message": "Consultation already completed for appointment id: 1"
}
```

#### Resource Not Found (`404 Not Found`)
```json
{
  "timestamp": "2026-12-09T14:17:00.123456",
  "status": 404,
  "error": "Not Found",
  "message": "Patient not found with id: 99"
}
```

---

## 8. Backend Architecture & Workflow Explained

### Complete OPD Workflow
1. A receptionist registers a patient via `POST /api/patients`.
2. An appointment is scheduled for that patient via `POST /api/appointments` with status `BOOKED`.
3. The doctor checks today's queue (`GET /api/appointments/today`) or a specific appointment (`GET /api/appointments/{id}`).
4. After examining the patient, the doctor submits blood pressure, temperature, and notes via `POST /api/consultations`.
5. The system saves the consultation and marks the appointment `COMPLETED` in one transaction.
6. Any later attempt to submit another consultation for the same appointment is rejected (`409 Conflict`).
7. Future visits can inspect past completed consultations via `GET /api/consultations/patient/{patientId}`.

### JPA Entity Relationships
- **Patient → Appointment (`@ManyToOne`)**: Multiple `Appointment` rows reference one `Patient` via `appointments.patient_id`.
- **Appointment ↔ Consultation (`@OneToOne` with `unique = true`)**: One `Consultation` row references exactly one `Appointment` via a unique foreign key `consultations.appointment_id`.
- **No JSON recursion**: Controllers accept Request DTOs and return Response DTOs instead of exposing JPA entities directly.

### Request Flow
`HTTP Request` → **Controller** (`@Valid` validation + HTTP routing) → **Service** (business rules + `@Transactional`) → **Repository** (`JpaRepository` SQL generation via Hibernate) → **PostgreSQL** (`opd_management`).

### How Appointment Status Changes on Consultation Completion
`ConsultationService.saveConsultation` is annotated with `@Transactional`:
1. Loads the `Appointment` by ID (throws `404` if missing).
2. Checks `appointment.getStatus() == COMPLETED` or `consultationRepository.existsByAppointmentId(...)` (throws `409` if already completed).
3. Saves the new `Consultation`.
4. Sets `appointment.setStatus(AppointmentStatus.COMPLETED)` and saves the updated `Appointment`.
5. Commits both database writes together—if either step fails, Spring rolls back the entire transaction.
