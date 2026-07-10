# BuildFlow CRM Navigation Graph

Generated from the codebase memory MCP index for project `E-CRM-project`.

Index summary:

- 631 graph nodes
- 1575 graph edges
- 35 detected routes
- Main clusters: backend lead flow, backend AI/proposal/email flow, frontend lead detail, frontend workflow queue, frontend dashboard/team shell

## High-Level Navigation

```mermaid
flowchart TD
  User[User / Demo Login] --> Landing[frontend/src/pages/Landing.jsx]
  User --> Login[frontend/src/pages/Login.jsx]
  Login --> AppShell[frontend/src/components/AppShell.jsx]
  AppShell --> DashboardUI[frontend/src/pages/Dashboard.jsx]
  AppShell --> LeadsUI[frontend/src/pages/Leads.jsx]
  AppShell --> WorkflowUI[frontend/src/pages/Workflow.jsx]
  AppShell --> PipelineUI[frontend/src/pages/Pipeline.jsx]
  AppShell --> TeamUI[frontend/src/pages/Team.jsx]
  AppShell --> EmailsUI[frontend/src/pages/Emails.jsx]
  AppShell --> SettingsUI[frontend/src/pages/Settings.jsx]

  LeadsUI --> LeadDetail[frontend/src/pages/LeadDetail.jsx]
  WorkflowUI --> WorkQueue[frontend/src/pages/WorkQueue.jsx]
  PipelineUI --> LeadDetail

  DashboardUI --> ApiClient[frontend/src/api.js]
  LeadsUI --> ApiClient
  LeadDetail --> ApiClient
  TeamUI --> ApiClient
  EmailsUI --> ApiClient
  WorkQueue --> ApiClient

  ApiClient --> DjangoAPI[backend/config/urls.py]

  DjangoAPI --> Accounts[backend/accounts]
  DjangoAPI --> Leads[backend/leads]
  DjangoAPI --> Activities[backend/activities]
  DjangoAPI --> AI[backend/ai]
  DjangoAPI --> Proposals[backend/proposals]
  DjangoAPI --> Communications[backend/communications]
  DjangoAPI --> Meetings[backend/meetings]
  DjangoAPI --> Clients[backend/clients]
  DjangoAPI --> Dashboard[backend/dashboard]

  Leads --> Database[(PostgreSQL)]
  Accounts --> Database
  Activities --> Database
  AI --> Database
  Proposals --> Database
  Communications --> Database
  Meetings --> Database
  Clients --> Database
  Dashboard --> Database
```

## Core Business Flow

```mermaid
flowchart LR
  Excel[Excel / CSV Import] --> Importer[backend/leads/importers.py]
  Manual[Manual Lead Entry] --> LeadViews[backend/leads/views.py]
  Importer --> LeadViews
  LeadViews --> LeadModel[backend/leads/models.py]
  LeadViews --> Assignment[backend/leads/assignment.py]
  Assignment --> CityMatch[City Match]
  Assignment --> BudgetMatch[High Budget to Better Converter]
  Assignment --> RoundRobin[Round Robin Fallback]
  LeadModel --> Activities[backend/activities/models.py]
  LeadModel --> Pipeline[backend/leads/services.py]

  Pipeline --> Contacted[Contacted]
  Pipeline --> SiteVisit[Site Visit Scheduled / Completed]
  Pipeline --> ProposalSent[Proposal Sent]
  Pipeline --> Negotiation[Negotiation]
  Pipeline --> Won[Won]
  Pipeline --> Lost[Lost]

  Won --> ClientAutoCreate[backend/clients/models.py]
  Lost --> LostAnalysis[Lost Reason Analytics]
  ClientAutoCreate --> Dashboard[backend/dashboard/views.py]
  LostAnalysis --> Dashboard
```

## AI, Proposal, Meeting, Email Flow

```mermaid
flowchart TD
  LeadDetail[frontend/src/pages/LeadDetail.jsx] --> AiTab[AI Assistant Tab]
  LeadDetail --> ProposalTab[Proposal Tab]
  LeadDetail --> MeetingsTab[Meetings Tab]
  LeadDetail --> EmailActions[Email Actions]

  AiTab --> ScoreAPI[/api/ai/score-lead/]
  AiTab --> FollowAPI[/api/ai/follow-up/]
  ProposalTab --> ProposalAI[/api/ai/proposal/]
  MeetingsTab --> MeetingAI[/api/ai/meeting-summary/]

  ScoreAPI --> AIViews[backend/ai/views.py]
  FollowAPI --> AIViews
  ProposalAI --> AIViews
  MeetingAI --> AIViews

  AIViews --> AIService[backend/ai/services.py]
  AIService --> Gemini[Gemini API if enabled]
  AIService --> MockAI[Mock fallback / demo mode]
  AIService --> AIOutput[backend/ai/models.py]

  ProposalTab --> ProposalViews[backend/proposals/views.py]
  ProposalViews --> ProposalModel[backend/proposals/models.py]
  ProposalViews --> PDF[backend/proposals/services.py]

  EmailActions --> EmailViews[backend/communications/views.py]
  EmailViews --> EmailService[backend/communications/services.py]
  EmailService --> MockEmail[Mock send mode]
  EmailService --> GmailSMTP[Gmail SMTP if enabled]
```

## Team, Role, and Access Flow

```mermaid
flowchart TD
  Login[frontend/src/pages/Login.jsx] --> AuthAPI[/api/auth/login/]
  AuthAPI --> AccountsViews[backend/accounts/views.py]
  AccountsViews --> UserModel[backend/accounts/models.py]
  UserModel --> Roles[Admin / Manager / Sales Executive / Viewer]

  TeamPage[frontend/src/pages/Team.jsx] --> UsersAPI[/api/users/]
  UsersAPI --> Permissions[backend/accounts/permissions.py]
  Permissions --> AdminCan[Admin can add admins, managers, sales]
  Permissions --> ManagerCan[Manager can add sales]
  Permissions --> SalesScope[Sales sees assigned leads]
  Permissions --> ViewerScope[Viewer read-only]
```

## Dashboard Data Flow

```mermaid
flowchart LR
  DashboardPage[frontend/src/pages/Dashboard.jsx] --> Overview[/api/dashboard/overview/]
  DashboardPage --> Sources[/api/dashboard/sources/]
  DashboardPage --> Funnel[/api/dashboard/funnel/]
  DashboardPage --> SalesPerformance[/api/dashboard/sales-performance/]

  Overview --> DashboardViews[backend/dashboard/views.py]
  Sources --> DashboardViews
  Funnel --> DashboardViews
  SalesPerformance --> DashboardViews

  DashboardViews --> LeadsDB[leads_lead]
  DashboardViews --> ActivitiesDB[activities_activity]
  DashboardViews --> ProposalsDB[proposals_proposal]
  DashboardViews --> EmailsDB[communications_emailmessage]
  DashboardViews --> UsersDB[accounts_user]
```

## Fast File Map

Use this when you need to change a feature quickly.

| Feature | Frontend Entry | Backend Entry | Important Logic |
|---|---|---|---|
| App routes and auth shell | `frontend/src/App.jsx`, `frontend/src/components/AppShell.jsx` | `backend/config/urls.py` | Protected routing, navigation |
| Login and current user | `frontend/src/pages/Login.jsx` | `backend/accounts/views.py` | JWT auth, demo users |
| Team management | `frontend/src/pages/Team.jsx` | `backend/accounts/views.py` | `accounts/permissions.py`, `accounts/models.py` |
| Lead list and import | `frontend/src/pages/Leads.jsx` | `backend/leads/views.py` | `leads/importers.py`, `leads/assignment.py` |
| Lead detail workflow | `frontend/src/pages/LeadDetail.jsx` | `backend/leads/views.py` | `leads/services.py`, activities |
| Workflow queues | `frontend/src/pages/Workflow.jsx`, `frontend/src/pages/WorkQueue.jsx` | `backend/leads/views.py` | scoped lead queries |
| Pipeline movement | `frontend/src/pages/Pipeline.jsx` | `backend/leads/views.py` | `PipelineService.move_stage()` |
| Won leads | `frontend/src/pages/WonLeads.jsx` | `backend/leads/views.py`, `backend/clients` | auto client creation |
| Lost leads | `frontend/src/pages/LostLeads.jsx` | `backend/leads/views.py` | lost reason, reopen flow |
| AI actions | `frontend/src/pages/LeadDetail.jsx` | `backend/ai/views.py` | `AIService`, Gemini/mock fallback, limits |
| Proposal builder/PDF | `frontend/src/pages/LeadDetail.jsx` | `backend/proposals/views.py` | `proposals/services.py` |
| Meeting summaries | `frontend/src/pages/LeadDetail.jsx` | `backend/meetings/views.py`, `backend/ai/views.py` | summary records and AI output |
| Email queue | `frontend/src/pages/Emails.jsx` | `backend/communications/views.py` | `EmailService`, mock/Gmail mode |
| Dashboard analytics | `frontend/src/pages/Dashboard.jsx` | `backend/dashboard/views.py` | source, funnel, sales performance metrics |
| Deployment settings | `frontend/.env`, `backend/config/settings.py` | `backend/config/settings.py` | CORS, DB, AI, email, static files |
| Demo seed data | none | `backend/accounts/management/commands/seed_demo.py` | users, leads, proposals, demo records |

## Main API Groups

```text
/api/auth/
/api/users/
/api/leads/
/api/leads/import-file/
/api/leads/:id/stage/
/api/leads/:id/assign/
/api/ai/score-lead/
/api/ai/follow-up/
/api/ai/proposal/
/api/ai/meeting-summary/
/api/proposals/
/api/proposals/:id/approve/
/api/communications/emails/
/api/dashboard/overview/
/api/dashboard/sources/
/api/dashboard/funnel/
/api/dashboard/sales-performance/
```

## Recommended Reading Order

1. `backend/config/settings.py`
2. `backend/config/urls.py`
3. `backend/accounts/models.py`
4. `backend/leads/models.py`
5. `backend/leads/services.py`
6. `backend/leads/assignment.py`
7. `backend/ai/services.py`
8. `backend/proposals/services.py`
9. `backend/communications/services.py`
10. `frontend/src/api.js`
11. `frontend/src/App.jsx`
12. `frontend/src/pages/LeadDetail.jsx`
13. `frontend/src/pages/Dashboard.jsx`
14. `frontend/src/pages/Leads.jsx`
15. `frontend/src/pages/Workflow.jsx`
