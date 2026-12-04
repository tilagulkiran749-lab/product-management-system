~`# General Instructions for All Mini-Project Batches

Here are the General Instructions and General Specifications for all mini-project batches developing a **HTML + Bootstrap + Vanilla JavaScript** frontend paired with a **Java Spring Boot REST API** backend and relational database, complete with **Employee** add/report snapshots.

Every batch must follow a consistent, full-stack REST architecture so all projects remain auditable, modular, and executable during lab evaluation:

- **Frontend Stack & Placement:** Build the UI using semantic HTML5, Bootstrap 5 (CSS/JS), and Vanilla JavaScript (`fetch()` API) inside `src/main/resources/static/` (`index.html`, `css/style.css`, `js/app.js`). Avoid unapproved heavy build frameworks unless explicitly approved for a specialized batch.
- **Backend REST API Conventions:** Implement layered Java Spring Boot components (`@RestController`, `@Service`, `@Repository`, and `@Entity`) exchanging JSON payloads with proper HTTP status codes (`200 OK`, `201 Created`, `400 Bad Request`, `404 Not Found`). Use plural resource URIs such as `/api/<resource>` (for example, `/api/employees`).
- **Database & Persistence:** Persist records in a relational database (**MySQL** or **PostgreSQL**) via Spring Data JPA (`JpaRepository`). Never hardcode mock arrays as the final data store.
- **Validation & Error Handling:** Validate required fields, data types, and ranges on both the client form and backend entity/DTO before saving; surface clear error alerts or JSON error messages on failure.
- **Source Control & Documentation:** Maintain a clean Git repository with meaningful commits, a working `application.properties` (or environment-variable-backed configuration), API endpoint documentation, and screenshots of live execution and database/report outputs.

---

## General Specifications Across All Projects

All batch mini-projects must satisfy the following baseline specifications:

```
C ──▶ Create ──▶ POST   ──┐
R ──▶ Read   ──▶ GET    ──┼──▶ HTTP Methods
U ──▶ Update ──▶ PUT    ──┤
D ──▶ Delete ──▶ DELETE ──┘
```

| Specification Area | Baseline Requirement for All Batches |
| :--- | :--- |
| **Core Entity & Schema** | At least one primary domain entity with an auto-generated primary key (`@Id` + `@GeneratedValue`), domain attributes, and appropriate column constraints (`nullable = false`, unique identifiers where applicable). |
| **Full CRUD Endpoints** | `GET /api/<plural>` (list all), `GET /api/<plural>/{id}` (fetch by ID), `POST /api/<plural>` (create), `PUT /api/<plural>/{id}` (update), and `DELETE /api/<plural>/{id}` (delete). |
| **Query / Filter / Report Endpoint** | At least one filtered query or summary report endpoint (e.g., filter by department/status/category, search by keyword, or count/aggregate summary) reflected in the UI. |
| **Responsive UI Controls** | Responsive Bootstrap layout with a structured data table, create/edit form (or modal), delete confirmation, and at least one filter/search or report view trigger. |
| **Non-Functional & Audit Readiness** | Clean separation of concerns across layers, zero console/runtime errors during normal flows, reproducible startup instructions, and verifiable output snapshots. |

---

## Specifications of Mini Project with Front and Backends Explanation

Each of the eight projects in `Specifications of Mini Projects in SB.docx` follows a **4-layer Spring Boot backend** (`REST Controller` → `Service` → `Spring Data JPA Repository` → `MySQL Table`) paired with a **Bootstrap 5 + Vanilla JavaScript (`fetch()`)** frontend hosted under `src/main/resources/static/`.

Below is a clear explanation of the Frontend and Backend (Spring Boot) design for each of the eight projects, matched directly to your specification document.

### 1. Employee Management System (`/api/v1/employees`)

- **What the Project Does:** Manages employee records (`Empno`, `EmpName`, `DoJ`, `Gender`, `Bsalary`) and supports three report queries: name prefix search, minimum years of service, and minimum salary threshold.
- **Frontend Design (HTML + Bootstrap + JS):**
  - **Form / Modal:** Inputs for `empName`, `doj` (`<input type="date">`), `gender` (dropdown/radio), and `bsalary` (`<input type="number" step="0.01">`).
  - **Table & Report Controls:** Displays `empNo`, `empName`, `doj`, `gender`, and `bsalary` with Edit (`PUT`) and Delete (`DELETE`) actions, plus a report toolbar with three triggers: Prefix (`?letter=`), Experience (`?years=`), and Salary (`?minSalary=`).
- **Backend Design (Spring Boot):**
  - **Controller (`EmployeeController`):** Maps CRUD at `/api/v1/employees` (`201` on `POST`, `200` on `GET`/`PUT`, `204` on `DELETE`) and report endpoints under `/api/v1/employees/reports/{prefix|experience|salary}`.
  - **Service & JPA (`EmployeeService`, `EmployeeRepository`):** Validates non-blank name, non-future `DoJ` (`@PastOrPresent`), and `Bsalary > 0` (`@DecimalMin`); computes `cutoffDate = LocalDate.now().minusYears(years)` for `findByDojBefore`, alongside `findByEmpNameStartingWithIgnoreCase` and `findByBsalaryGreaterThanEqual`. *(Note: `Empno` is `INT` in SQL, so align the ID type consistently across Entity, DTO, and Repository.)*

### 2. Student Mark Management System (`/api/v1/marks`)

- **What the Project Does:** Tracks student exam marks (`StudentID`, `StudentName`, `Subject`, `Marks`, `ExamDate`) and provides threshold filtering, subject-wise reports, and top-N scorer rankings.
- **Frontend Design (HTML + Bootstrap + JS):**
  - **Form / Modal:** Inputs for `studentName`, `subject`, `marks` (0–100), and `examDate` (`<input type="date">`).
  - **Table & Report Controls:** Renders student score rows (optionally highlighting pass/distinction badges) with Edit and Delete actions, plus report controls for Minimum Marks (`?minMarks=`), Subject (`?subject=`), and Top Scorers Limit (`?limit=`).
- **Backend Design (Spring Boot):**
  - **Controller (`MarkController`):** Exposes `/api/v1/marks` for CRUD and `/api/v1/marks/reports/{threshold|subject|top}` for reporting.
  - **Service & JPA (`MarkService`, `MarkRepository`):** Enforces marks in `[0–100]` and non-blank `Subject`; uses `findByMarksGreaterThanEqual`, `findBySubjectIgnoreCase`, and `Pageable` (`PageRequest.of(0, limit)`) with `findTopNByOrderByMarksDesc`.

### 3. Product Management System (`/api/v1/products`)

- **What the Project Does:** Manages inventory items (`ProductID`, `ProductName`, `Category`, `Price`, `Quantity`) and supports filtering by minimum price or category and viewing top-stock items.
- **Frontend Design (HTML + Bootstrap + JS):**
  - **Form / Modal:** Inputs for `productName`, `category`, `price` (`> 0.00`), and `quantity` (`>= 0`).
  - **Table & Report Controls:** Shows product rows with low-stock warning badges (e.g., when quantity is below a threshold) and Edit/Delete buttons, paired with report inputs/buttons for Min Price (`?minPrice=`), Category (`?category=`), and Top Stock (`?limit=`).
- **Backend Design (Spring Boot):**
  - **Controller (`ProductController`):** Handles `/api/v1/products` CRUD and `/api/v1/products/reports/{price|category|top-stock}`.
  - **Service & JPA (`ProductService`, `ProductRepository`):** Validates `Price > 0.00` and `Quantity >= 0`, applies low-stock checks/sorting logic, and executes `findByPriceGreaterThanEqual`, `findByCategoryIgnoreCase`, and `findTopNByOrderByQuantityDesc(Pageable)`.

### 4. Hostel Management System (`/api/v1/hostel-students`)

- **What the Project Does:** Manages hostel residents (`StudentID`, `StudentName`, `RoomNumber`, `AdmissionDate`, `FeesPaid`, `PendingFees`) and reports pending fee defaulters, room occupants, and admissions within a date range.
- **Frontend Design (HTML + Bootstrap + JS):**
  - **Form / Modal:** Inputs for `studentName`, `roomNumber`, `admissionDate`, `feesPaid` (and total fee input if collected on the form so pending balance is clear), displaying calculated `pendingFees` in the table.
  - **Table & Report Controls:** Lists resident rows with Edit and Delete buttons, plus report buttons for Pending Fees (`/reports/pending-fees`), Room (`?roomNo=`), and Admissions Date Range (`?start=&end=`).
- **Backend Design (Spring Boot):**
  - **Controller (`HostelController`):** Maps `/api/v1/hostel-students` CRUD and `/api/v1/hostel-students/reports/{pending-fees|room|admissions}`.
  - **Service & JPA (`HostelService`, `HostelRepository`):** Validates non-negative fees and room number format, computes `PendingFees` in the service layer, and queries via `findByPendingFeesGreaterThan`, `findByRoomNumber`, and `findByAdmissionDateBetween`. *(Note: If `TotalFees` is used to compute `PendingFees = TotalFees - FeesPaid`, include `TotalFees` in the DTO/calculation logic or table column.)*

### 5. Hospital Management System (`/api/v1/patients`)

- **What the Project Does:** Manages inpatient/outpatient records (`PatientID`, `PatientName`, `Age`, `Gender`, `AdmissionDate`, `Ailment`, `AssignedDoctor`) and generates reports by admission date window, ailment keyword, and assigned doctor.
- **Frontend Design (HTML + Bootstrap + JS):**
  - **Form / Modal:** Inputs for `patientName`, `age` (0–120), `gender`, `admissionDate`, `ailment`, and `assignedDoctor`.
  - **Table & Report Controls:** Displays patient rows with Edit and Delete actions, plus filter/report controls for Admission Dates (`?start=&end=`), Ailment (`?ailment=`), and Doctor (`?doctor=`).
- **Backend Design (Spring Boot):**
  - **Controller (`PatientController`):** Exposes `/api/v1/patients` CRUD and `/api/v1/patients/reports/{admissions|ailment|doctor}`.
  - **Service & JPA (`PatientService`, `PatientRepository`):** Validates `0 <= Age <= 120` and non-empty `Ailment` and `AssignedDoctor`, supports doctor/department grouping metrics, and uses `findByAdmissionDateBetween`, `findByAilmentContainingIgnoreCase`, and `findByAssignedDoctorIgnoreCase`.

### 6. Theatre Ticket Booking Management System (`/api/v1/theatre-bookings`)

- **What the Project Does:** Manages movie ticket bookings (`BookingID`, `CustomerName`, `MovieName`, `ShowDate`, `ShowTime`, `SeatsBooked`, `TotalAmount`) and supports reports by show date, movie name, and customer name.
- **Frontend Design (HTML + Bootstrap + JS):**
  - **Form / Modal:** Inputs for `customerName`, `movieName`, `showDate`, `showTime`, `seatsBooked` (`> 0`), and ticket price/amount fields.
  - **Table & Report Controls:** Shows booking rows (with `SeatsBooked` and `TotalAmount`) and Edit/Cancel (Delete) buttons, alongside report filters for Show Date (`?showDate=`), Movie (`?movieName=`), and Customer (`?customerName=`).
- **Backend Design (Spring Boot):**
  - **Controller (`TheatreController`):** Maps `/api/v1/theatre-bookings` CRUD and `/api/v1/theatre-bookings/reports/{date|movie|customer}`.
  - **Service & JPA (`TheatreService`, `TheatreRepository`):** Validates `SeatsBooked > 0` and show time format, calculates `TotalAmount = SeatsBooked * UnitPrice`, and queries via `findByShowDate`, `findByMovieNameIgnoreCase`, and `findByCustomerNameIgnoreCase`.

### 7. Marriage Hall Booking Management System (`/api/v1/hall-bookings`)

- **What the Project Does:** Manages banquet/marriage hall reservations (`BookingID`, `CustomerName`, `HallName`, `EventDate`, `HallCapacity`, `RentAmount`, `BookingStatus`) with conflict checks and reports by event date range, minimum capacity, and booking status.
- **Frontend Design (HTML + Bootstrap + JS):**
  - **Form / Modal:** Inputs for `customerName`, `hallName`, `eventDate` (future date), `hallCapacity` (`> 50`), `rentAmount` (`> 0`), and `bookingStatus` (e.g., `CONFIRMED`, `PENDING`, `CANCELLED`).
  - **Table & Report Controls:** Renders booking rows with status badges and Edit/Cancel buttons, plus report triggers for Date Range (`?start=&end=`), Min Capacity (`?minCapacity=`), and Status (`?status=`).
- **Backend Design (Spring Boot):**
  - **Controller (`MarriageHallController`):** Exposes `/api/v1/hall-bookings` CRUD and `/api/v1/hall-bookings/reports/{dates|capacity|status}`.
  - **Service & JPA (`MarriageHallService`, `MarriageHallRepository`):** Enforces future `EventDate`, `HallCapacity > 50`, `RentAmount > 0`, and double-booking conflict checks for the same hall and date before saving, backed by `findByEventDateBetween`, `findByHallCapacityGreaterThanEqual`, and `findByBookingStatusIgnoreCase`.

### 8. Bus Travel Booking Management System (`/api/v1/bus-bookings`)

- **What the Project Does:** Manages bus ticket reservations (`BookingID`, `PassengerName`, `BusNumber`, `Source`, `Destination`, `TravelDate`, `SeatNumber`, `TicketFare`) and reports by route (source + dest), travel date, and passenger name.
- **Frontend Design (HTML + Bootstrap + JS):**
  - **Form / Modal:** Inputs for `passengerName`, `busNumber`, `source`, `destination`, `travelDate`, `seatNumber` (1–50), and `ticketFare`.
  - **Table & Report Controls:** Displays ticket rows with Edit and Cancel (Delete) buttons, plus report forms/buttons for Route (`?source=&dest=`), Travel Date (`?travelDate=`), and Passenger (`?passengerName=`).
- **Backend Design (Spring Boot):**
  - **Controller (`BusBookingController`):** Maps `/api/v1/bus-bookings` CRUD and `/api/v1/bus-bookings/reports/{route|date|passenger}`.
  - **Service & JPA (`BusBookingService`, `BusRepository`):** Validates `Source != Destination`, `SeatNumber` in `[1–50]`, valid present/future `TravelDate`, and duplicate seat checks for the same bus and travel date, using `findBySourceIgnoreCaseAndDestinationIgnoreCase`, `findByTravelDate`, and `findByPassengerNameIgnoreCase`.

---

## Shared Frontend ↔ Backend Integration Checklist Across All 8 Projects

- **DTO ↔ JSON Keys:** Keep JSON property names in `app.js` aligned with your DTO / entity fields (and handle `204 No Content` safely on `DELETE` by checking `response.ok` rather than calling `response.json()` on an empty body).
- **Query Parameters:** Build report URLs cleanly with `new URLSearchParams({ ... })` in JavaScript so values like dates, subjects, or spaces encode properly for `@RequestParam` on the Spring Boot controller.

---

## Example Snapshot for Front End and Output Report

### How This Input & Output Maps to the Employee Specification

- **Input Form (`POST /api/v1/employees`):** Captures `EmpName`, `DoJ`, `Gender`, and `Bsalary` (`DECIMAL(10,2)`) and submits JSON to the Spring Boot `EmployeeController` (`201 Created`) after service-level validation (`@NotBlank`, `@PastOrPresent`, `@DecimalMin`).
- **Output Table & Report Filter (`GET /api/v1/employees` & `/api/v1/employees/reports/*`):** Renders persisted rows from the `Employee` table (`Empno`, `EmpName`, `DoJ`, `Gender`, `Bsalary`) and supports report queries such as salary threshold (`/reports/salary?minSalary=`), name prefix (`/reports/prefix?letter=`), and service years (`/reports/experience?years=`).
