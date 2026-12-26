# Reshire — AI-Powered Recruitment & Resume Screening Portal

A Java Full Stack two-sided recruitment portal connecting **HR Recruiters** and **Candidates**, built with **Spring Boot 4.2**, **MySQL 8**, **Flyway**, **Apache Tika**, **Google Gemini**, and **React + Vite + TypeScript**.

## Key Features (Hybrid Workflow)
* **JWT Role-Based Auth:** Separate `HR` and `CANDIDATE` roles with BCrypt password hashing and stateless Bearer JWT authentication.
* **HR Recruiter Portal:**
  * Create, edit, publish (`ACTIVE`), pause (`PAUSED`), or close (`CLOSED`) job openings with required skills, salary range, and notice period.
  * Batch upload multiple PDF/DOCX resumes (`POST /api/screen/batch`) with per-file fault isolation.
  * Hybrid **Analyze Pending** queue (`POST /api/jobs/{jobId}/analyze-pending`) to evaluate or retry any `PENDING`/`FAILED` resumes via Google Gemini.
  * View ranked applicants sorted by AI match score, generate **5 tailored interview questions**, and update hiring statuses (`APPLIED`, `SHORTLISTED`, `ON_HOLD`, `REJECTED`) with an auditable status history.
* **Candidate Portal:**
  * Browse and search `ACTIVE` jobs, apply with PDF/DOCX resumes, and view AI match score, matched skills, skill gaps, and improvement tips.
* **Reusable OpenAPI / Swagger UI:** Available at `http://localhost:8080/swagger-ui.html`.
* **Secure Resume Download:** Owning HR and owning Candidates can download stored resumes via `GET /api/results/{resultId}/resume`.

---

## Prerequisites
* **Java 17+** & Maven (or Maven Wrapper `./mvnw`)
* **MySQL 8** running on port `3306`
* **Node.js (LTS)** & `npm`
* **Google Gemini API Key**

---

## 1. Database Setup (MySQL)
```sql
CREATE DATABASE IF NOT EXISTS recruitment_portal;
```
Flyway automatically applies `V1__init_schema.sql` and `V2__add_job_salary_and_notice_period.sql` on startup.

---

## 2. Environment Variables (Backend)
Set these in your IntelliJ `RecruitApplication` Run Configuration (never commit real secrets):

| Variable | Example Value |
| :--- | :--- |
| `DB_USERNAME` | `root` |
| `DB_PASSWORD` | `your_mysql_password` |
| `JWT_SECRET` | `at-least-32-character-random-secret-key` |
| `GEMINI_API_KEY` | `your_google_ai_studio_api_key` |
| `APP_FILE_STORAGE_PATH` | `./uploads` *(optional)* |

---

## 3. Running the Project Locally

### Backend (`http://localhost:8080`)
Run `RecruitApplication` from IntelliJ, or via terminal:
```powershell
./mvnw spring-boot:run
```
* Swagger UI: `http://localhost:8080/swagger-ui.html`

### Frontend (`http://localhost:5173`)
```powershell
cd frontend
npm install
npm run dev
```
* Vite proxies `/api/*` requests directly to `http://localhost:8080`.

---

## 4. Running Automated Tests
All unit, AI contract, storage/parser, and WebMvc security tests mock Gemini and run without live API quota:
* In IntelliJ: right-click `src/test/java` → **Run 'All Tests'**
  *(Note: `RecruitApplicationTests` uses `@SpringBootTest`, so ensure your test run config or MySQL env vars are present if running that single context-load test.)*
* Frontend type-check & production build:
  ```powershell
  cd frontend
  npm run build
  ```

---

## 5. Running with Docker Compose (Optional Deployment)
1. Copy `.env.example` to `.env` and fill in your `DB_PASSWORD`, `JWT_SECRET`, and `GEMINI_API_KEY`.
2. Start MySQL + Spring Boot + Nginx Frontend together:
   ```powershell
   docker compose up --build
   ```
3. Access the UI at `http://localhost:5173` and Swagger UI at `http://localhost:8080/swagger-ui.html`.

---
## Architecture & Microservices Readiness
`storage/` (`FileStorageService`), `parser/` (`ResumeParser`), and `ai/` (`AiClient`, `GeminiClient`, `PromptBuilder`, `AiResponseParser`) are intentionally decoupled from JPA entities so `ai-screening-service` can be extracted into a standalone Spring Boot microservice later without rewriting parsing or AI logic.
