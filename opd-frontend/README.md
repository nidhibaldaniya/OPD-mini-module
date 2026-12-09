# OPD Management System – Angular Frontend

A simple, beginner-friendly **Angular 19** frontend for the OPD Management System Spring Boot backend.

---

## 1. Prerequisites

- **Node.js** `v20.11.1+` and **npm** `10+`
- Running **OPD Management Spring Boot Backend** on `http://localhost:8080`

---

## 2. Backend Integration & Proxy Setup

The existing Spring Boot backend exposes REST APIs at `http://localhost:8080/api` without `@CrossOrigin` / CORS headers, and backend files are left unmodified.

To allow the Angular dev server (`http://localhost:4200`) to communicate with `http://localhost:8080/api` without browser CORS blocks, [angular.json](angular.json) configures [proxy.conf.json](proxy.conf.json):

```json
{
  "/api": {
    "target": "http://localhost:8080",
    "secure": false,
    "changeOrigin": true
  }
}
```

Services read `environment.apiBaseUrl` (`/api`) from [src/environments/environment.ts](src/environments/environment.ts). If you later enable CORS on the backend, you can set `apiBaseUrl` directly to `http://localhost:8080/api`.

---

## 3. Project Structure

```text
src/app/
├── components/
│   ├── patients/
│   │   ├── patients.component.ts
│   │   ├── patients.component.html
│   │   └── patients.component.css
│   ├── appointments/
│   │   ├── appointments.component.ts
│   │   ├── appointments.component.html
│   │   └── appointments.component.css
│   └── consultations/
│       ├── consultations.component.ts
│       ├── consultations.component.html
│       └── consultations.component.css
├── models/
│   ├── patient.model.ts
│   ├── appointment.model.ts
│   └── consultation.model.ts
├── services/
│   ├── patient.service.ts
│   ├── appointment.service.ts
│   └── consultation.service.ts
├── utils/
│   └── form-error.util.ts
├── app.component.ts
├── app.component.html
├── app.component.css
├── app.config.ts
└── app.routes.ts
```

---

## 4. Screens & Features

1. **Patients (`/patients`)**
   - Register a new patient (`Name`, `Gender`, `Age > 0`, `10-digit Phone Number`).
   - Display all registered patients in a table (`ID`, `Name`, `Gender`, `Age`, `Phone Number`).
   - Search patients by name or phone number (`GET /api/patients/search?keyword=...`) and reset to full list.
2. **Appointments (`/appointments`)**
   - Load registered patients into a dropdown.
   - Book an appointment (`Patient`, `Doctor Name`, `Date >= today`, `Time`).
   - Display Today's Appointments by default (`GET /api/appointments/today`) with a toggle for All Appointments (`GET /api/appointments`).
3. **Consultations (`/consultations`)**
   - Select an appointment and automatically display `Patient Name` and `Doctor Name`.
   - Enter `Blood Pressure`, `Temperature`, and `Consultation Notes`.
   - Complete consultation (`POST /api/consultations`), update appointment status to `COMPLETED` in the UI, and prevent duplicate submissions.
   - View **Completed Consultation History** by selecting a patient (`GET /api/consultations/patient/{patientId}`).

---

## 5. Setup & Run Instructions

1. Navigate to the frontend folder:
   ```bash
   cd opd-frontend
   ```

2. Install dependencies (if not already installed):
   ```bash
   npm install
   ```

3. Start the Spring Boot backend first on port `8080`, then start Angular:
   ```bash
   npx ng serve
   ```
   *(or `npm start`, or `ng serve` if `@angular/cli` is installed globally)*

4. Open in browser:
   ```text
   http://localhost:4200
   ```

---

## 6. Build & Test

- Production build:
  ```bash
  npm run build
  ```
- Unit tests:
  ```bash
  npx ng test --watch=false --browsers=ChromeHeadless
  ```
