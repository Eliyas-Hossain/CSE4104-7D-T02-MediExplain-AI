# MediExplain AI

**An AI-Based Smart Medical Report Explanation System**

MediExplain AI is an AI-powered web application that helps patients understand their medical reports. A user uploads a report (PDF or image), and the system extracts the test results with OCR, lets the user verify them, checks them against normal reference ranges, and explains each result in simple, everyday language.

> **Disclaimer:** MediExplain AI is strictly an educational tool. It does not provide medical diagnoses, prescriptions, or treatment advice, and it does not replace a doctor.

## Project Status

| Milestone | Status |
|---|---|
| Proposal, SRS (Week 03) | Done |
| System design, ER schema, AI workflow, 24-endpoint REST API spec (Week 04) | Done |
| UI/UX design, 11-screen interactive prototype, user flow, development plan (Week 05) | Done |
| Sprint 1: Express.js REST API, MongoDB Atlas schemas, JWT auth, Postman collection (Week 06) | Done |
| Sprints 2 to 4: OCR pipeline, OpenAI integration, frontend wiring, testing (Weeks 07 to 09) | Planned |
| Production deployment (Vercel and Render) | Planned |

**Figma prototype:** [MediExplain AI UI/UX Design](https://www.figma.com/design/9S7EEjsMzF920zBy0hHyRI/MediExplain-AI---UI-UX-Design?node-id=0-1&t=qinUjOKpKqqDLZMf-1)

## Team Information

| | |
|---|---|
| **Team Name** | CSE4104-7D-T02 |
| **Section** | 7D |
| **Course** | CSE4104 |
| **Project Title** | MediExplain AI: An AI-Based Smart Medical Report Explanation System |
| **Team Leader** | Md Eliyas Hossain |
| **Institution** | Northern University of Business and Technology, Khulna |
| **Course Teacher** | Md. Riaz Mahmud, Assistant Professor, Dept. of CSE |

| No. | Member Name | Student ID | Role |
|---|---|---|---|
| 1 | Md Eliyas Hossain | 11230321331 | Team Leader. Backend architecture, auth, and DevOps |
| 2 | Sanjana Rahman | 11230321351 | Member. Frontend UI/UX and OCR verification workflow |
| 3 | Md Shazzad Hossain Sayket | 11230121164 | Member. AI orchestration, prompt safety, and PII de-identification |
| 4 | Mehrab Talha | 11230121206 | Member. OCR pipeline, range engine, and admin console |

## Project Description

### Problem

Medical reports (blood tests, lipid profiles, urine tests) are full of technical terms, abbreviations and numeric values that most patients cannot interpret. Patients often wait days for a doctor's appointment, or search the internet and get confusing, inaccurate or frightening information. This causes anxiety, delayed action on abnormal results, and exposure to misinformation, especially for elderly users and people without a medical background.

### Why existing solutions are not enough

- General AI chatbots are not built for medical reports, give no structured result view and keep no organized report history.
- Symptom checkers work from typed symptoms, not from the user's actual report.
- Educational websites are static and do not explain a user's own results.

### Why AI is needed

- OCR and NLP read reports that come in many formats and layouts, which fixed rules cannot handle.
- A Large Language Model turns medical terminology into plain, personalized explanations and answers follow-up questions.
- Results are available instantly, any time of day, helping users prepare better for doctor visits.

### How it works

1. The user uploads a medical report (PDF, JPG, or PNG, up to 10 MB).
2. OCR extracts the text from the report.
3. A parser identifies test names, values and units.
4. The user reviews and confirms the extracted values. Unreadable rows are skipped, never guessed.
5. Range comparison flags each confirmed value as High, Low or Normal.
6. Personal identifiers are removed, then the OpenAI API generates a plain-language explanation from the confirmed data.
7. Results, chat and history are saved in MongoDB.

### Objectives

- Convert an uploaded medical report into structured test data using OCR.
- Compare each value with its reference range and mark it High, Low or Normal.
- Generate simple test-by-test explanations and an overall summary.
- Provide an AI chat assistant for follow-up questions about the user's own report.
- Suggest questions to ask the doctor, without giving a diagnosis.
- Protect user privacy with secure accounts and a private report history.

### Expected Outcome

Users get a clear understanding of their results, less anxiety, better-prepared doctor visits and an organized history of their reports, all in one workflow instead of waiting or searching the web.

### Out of Scope (v1)

Medical diagnosis, prescription or medication advice, emergency care, appointment booking or telemedicine, handwritten or low-quality photo reports, and native mobile apps.

## Features

- **User authentication and profile:** registration, login, profile updates, and password management, with private data per user.
- **Secure report upload:** PDF, JPG and PNG with file type and size validation.
- **OCR text extraction and validation:** test names, values, units and reference ranges, including fuzzy-matching, plausible-value checks, confidence scores, and an editable review table for users to confirm or correct flagged items (one-click fixes for O/0 and l/1 confusion, mmol/L to mg/dL unit conversion).
- **Data de-identification:** automatic removal of personal identifiers before sending data to the AI service to protect user privacy.
- **Range comparison:** automatic High / Low / Normal flags with highlighting and range gauges.
- **AI explanation:** plain-language explanation per test and an overall summary.
- **AI chat assistant:** follow-up questions answered in the context of the report.
- **Doctor-visit guide:** suggested questions with a checklist, copy and print, plus general health-awareness tips.
- **Report history and data control:** saved reports and explanations per user, with search and status filters, including the ability to permanently delete a report and its associated chat history.
- **Public sandbox:** guests can try a sample lab analyzer and a biomarker range checker / unit converter before signing up.
- **Admin dashboard:** dedicated panel to manage user accounts, monitor system activity (uploads, AI requests), view a 7-day usage chart, and read audit logs. Admins cannot access patient reports or chats.
- **Safety layer:** medical disclaimer on every AI screen, no diagnosis or medication advice, prompt to consult a doctor for abnormal results.

## Screens and Routes

The web has 11 screens with hash-based routing.

| # | Route | Screen | Access |
|---|---|---|---|
| 01 | `#home` | Landing page, sample analyzer, range checker, FAQ | Guest |
| 02 | `#login` | Sign in | Guest |
| 03 | `#register` | Create account | Guest |
| 04 | `#dashboard` | Dashboard and report history | Patient |
| 05 | `#upload` | Upload report | Patient |
| 06 | `#review` | Verify and edit OCR data | Patient |
| 07 | `#results` | Results and explanations | Patient |
| 08 | `#doctor-guide` | Doctor-Visit Guide | Patient |
| 09 | `#chat` | AI chat assistant | Patient |
| 10 | `#profile` | Profile and account security | Patient |
| 11 | `#admin` | Admin monitoring console | Admin |

## User Roles

| Role | Can do | Cannot do |
|---|---|---|
| Guest | Use the sample analyzer and unit converter, register, sign in | Open any private medical route |
| Patient | Upload, verify, view results, chat, doctor guide, manage own reports | See other users' reports (cross-user access returns 404) |
| Admin | View usage metrics, activate/block/delete accounts, read audit logs | View report files or chat history |

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js (React), Tailwind CSS |
| Backend | Node.js + Express.js (REST API, authentication, file handling) |
| Database | MongoDB Atlas (Mongoose ODM) |
| AI Integration | OpenAI API (explanations and chat) |
| OCR | Tesseract / Google Cloud Vision |
| Authentication | JWT, bcryptjs, role-based access control |
| Deployment | Vercel (frontend), Render (backend), MongoDB Atlas |

## Development Roadmap

- [x] **Sprint 1 (Week 06): Core infrastructure and auth.** Express and MongoDB Atlas setup, Mongoose schemas, JWT auth, user profile and report CRUD endpoints, Postman API collection, and database documentation.
- [ ] **Sprint 2 (Week 07): Upload, OCR, and human review.** Encrypted upload with cascade delete, OCR engine with alias matching and confidence scoring, range comparator, `#upload` and `#review` connected to live APIs, unit normalization.
- [ ] **Sprint 3 (Week 08): AI explanations, chat, and admin.** Analyze and chat endpoints with non-diagnostic filters, results, doctor guide and chat UI, admin endpoints and dashboard, ownership checks, rate limiting.
- [ ] **Sprint 4 (Week 09): Testing, security audit, deployment.** Full test matrix (FR-01 to FR-29, UC-01 to UC-13), PII redaction check, deploy to Vercel and Render, user manual.

## Risks and Mitigations

| Risk | Severity | Mitigation |
|---|---|---|
| OCR misreads digits or units | High | Mandatory human verification, confidence thresholds, plausible-range checks |
| LLM produces diagnostic or prescription language | High | Low-temperature prompts, backend output filters, disclaimers on every AI screen |
| Unauthorized access to medical files | Critical | Randomized non-public file IDs, JWT owner checks on every route, admin blocked from report and chat data |
| OpenAI or OCR downtime | Medium | Keep uploaded files and confirmed rows so users can retry without re-uploading |

## Project Structure

```
CSE4104-7D-T02-MediExplain-AI/
├── frontend/                                   # Next.js frontend
├── backend/                                    # Express.js backend (API, auth, Mongoose models)
│   ├── server.js                               # Express server, MongoDB connection & REST routes
│   ├── package.json                            # Backend dependencies & scripts
│   └── package-lock.json                       # Locked dependency tree
├── database/                                   # MongoDB schema and database design
├── postman/                                    # API testing collections
│   └── CSE4104-7D-T02_APICollection.json       # Postman v2.1 collection for Sprint 1 endpoints
├── documentation/                              # Project documentation PDFs
│   ├── CSE4104-7D-T02_AIWorkflow.pdf
│   ├── CSE4104-7D-T02_FrontendProgress
│   ├── CSE4104-7D-T02_APIDesign.pdf
│   ├── CSE4104-7D-T02_BackendProgress.pdf
│   ├── CSE4104-7D-T02_DatabaseDesign.pdf
│   ├── CSE4104-7D-T02_DevelopmentPlan.pdf
│   ├── CSE4104-7D-T02_Proposal.pdf
│   ├── CSE4104-7D-T02_SRS.pdf
│   ├── CSE4104-7D-T02_SystemDesign.pdf
│   ├── CSE4104-7D-T02_TeamInfo.pdf
│   ├── CSE4104-7D-T02_UIDesign.pdf
│   └── CSE4104-7D-T02_UserFlow.pdf
├── diagrams/                                   # System diagrams and UI screens
│   ├── ui-screens/                             # Exported UI screen images
│   ├── CSE4104-7D-T02_ActivityDiagram.pdf
│   ├── CSE4104-7D-T02_ArchitectureDiagram.pdf
│   ├── CSE4104-7D-T02_ERDiagram.pdf
│   └── CSE4104-7D-T02_UseCaseDiagram.pdf
└── README.md
```

## Getting Started

### Prerequisites

- Node.js (v18 or higher)
- MongoDB Atlas cluster URI

### Backend Setup & Run

1. Navigate to the backend directory and install dependencies:
   ```bash
   cd backend
   npm install
   ```
2. Create a `.env` file inside `backend/` with the following variables:
   ```env
   PORT=5000
   MONGODB_URI=your_mongodb_atlas_connection_string
   JWT_SECRET=your_jwt_secret_key
   JWT_EXPIRES_IN=7d
   OPENAI_API_KEY=your_openai_api_key
   OPENAI_MODEL=gpt-4o-mini
   ```
3. Start the Express server:
   ```bash
   node server.js
   ```
4. Verify the server is running at `http://localhost:5000/api/health` and import `postman/CSE4104-7D-T02_APICollection.json` into Postman to test the endpoints.

---

**Disclaimer:** MediExplain AI is an educational tool. It does not replace a doctor's diagnosis or treatment advice.
