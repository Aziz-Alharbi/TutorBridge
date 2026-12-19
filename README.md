# TutorBridge

A peer tutoring platform developed by Group 4 for the CS2001 team project at Brunel University London. Students can search for tutors by name or subject, request sessions and follow their bookings. Tutors can manage bookings and see which students have confirmed sessions.

**React 18 · Vite · Bootstrap · Java 21 · Spring Boot · Spring Data JPA · PostgreSQL**

## My Contributions

**Abdulaziz Alharbi · Development team lead**

I led the development team for this group project. I also worked across the React client and Java backend, connecting the booking screens to the API and resolving integration issues as the team combined its work.

| Area | What I contributed | Explore |
| --- | --- | --- |
| Tutor discovery | Implemented search and filtering and worked on tutor queries and services. | [Search UI](Front-End/TutorBridge/src/components/Search/Search.jsx) · [Tutor repository](Back-End/TutorBridge/src/main/java/com/example/demo/repositories/TutorRepository.java) |
| Booking workflow | Built booking forms and contributed to the current, confirmed and past booking views. | [Booking components](Front-End/TutorBridge/src/components/Booking) · [Booking service](Back-End/TutorBridge/src/main/java/com/example/demo/services/BookingService.java) |
| Integration | Helped set up the backend and database connection, integrated the student and tutor calendars and resolved merge conflicts. | [Student calendar](Front-End/TutorBridge/src/components/Booking/StudentCalendar.jsx) · [Tutor calendar](Front-End/TutorBridge/src/components/Booking/TutorCalendar.jsx) |

Selected commits cover [search and filtering](https://github.com/Aziz-Alharbi/TutorBridge/commit/d1e207f), [confirmed bookings](https://github.com/Aziz-Alharbi/TutorBridge/commit/16417b8) and [student booking management](https://github.com/Aziz-Alharbi/TutorBridge/commit/f727cba).

## How a booking works

1. A student searches for a tutor in the [React client](Front-End/TutorBridge/src).
2. The [booking controller](Back-End/TutorBridge/src/main/java/com/example/demo/controllers/BookingController.java) receives booking requests and delegates to the service layer.
3. Spring Data JPA stores booking records in PostgreSQL. The student and tutor views use booking status to display sessions.

The project also includes messaging, ratings, progress tracking and subscription screens. This is an academic application. Use synthetic data for local exploration and keep it off the public network.

## Run locally

Use a dedicated PostgreSQL database, JDK 21, Maven 3.9 and Node.js 22 with npm. The active applications are in the two directories below. Earlier prototypes are retained for context.

### Backend

From the repository root, configure the database in your shell. Supply the username and password through your local environment or secret manager.

```sh
cd Back-End/TutorBridge
export POSTGRESQL_HOST=localhost POSTGRESQL_PORT=5432 POSTGRESQL_DATABASE=tutorbridge
export POSTGRESQL_USERNAME=tutorbridge
# Set POSTGRESQL_PASSWORD privately before starting Maven.
mvn spring-boot:run
```

The API defaults to port 8080. The JDBC configuration requires TLS. For a local-only database without TLS, override `SPRING_DATASOURCE_URL` with `jdbc:postgresql://127.0.0.1:5432/tutorbridge?sslmode=disable`. Hibernate updates the schema at startup. Run `mvn test` against a separate disposable database to check startup.

### Frontend

In a second terminal, from the repository root:

```sh
cd Front-End/TutorBridge
npm ci
npm run dev
```

Open http://localhost:5173. Run `npm run build` to check the production bundle. The contact form stays offline unless you supply your own public EmailJS identifiers and Formspree endpoint via `VITE_EMAILJS_PUBLIC_KEY`, `VITE_EMAILJS_SERVICE_ID`, `VITE_EMAILJS_TEMPLATE_ID` and `VITE_FORMSPREE_URL`. Vite exposes those values to browsers. Never use private keys there.

## Team and history

The original team credits are **Zaid Abdalla, Mohamed Hassan, Abdulaziz Alharbi, Sayed Jalal Alam, Raghuvir Dattani, Khalid Ismail and Taranveer Hira**.

This independent portfolio copy preserves the team’s commit history, including work on side branches. Private email addresses, student identifiers and environment-specific credentials were removed or replaced. Commit hashes differ from the university repository. Some historical contributors appear under privacy aliases. Generated dependencies and IDE files are excluded.
