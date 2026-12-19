# Backend Quarter 4 - Application Module APIs

## Implementation status

Quarter 4 work has identified the application module inventory and backend integration gap.

Repository scan findings:

- The only application route that performs a backend API fetch is the login page's auth-capabilities request.
- The resident API routes are the only non-auth application API routes.
- The remaining modules are primarily frontend/client-state implementations or static/component data.
- No module API route was found for assets, BAMS, BCIS, BIPS, certifications, development planning, disaster resilience, financials, GAD monitoring, helpdesk/blotter, institutions, ordinances, profiling, public portal, or expanded inhabitants workflows.

## Module API inventory

| Module | Current route | Backend/API status | Likely first API scope |
|---|---|---|---|
| Inhabitants/residents | `/inhabitants`, `/inhabitants/citizens`, `/inhabitants/households`, `/inhabitants/demographics` | Resident contracts exist; persistent adapter unavailable | Resident and household read/create/update workflows |
| Certifications | `/certifications` | Frontend/component state | Certificate and clearance queue types/workflows |
| Helpdesk/blotter | `/helpdesk-blotter` | Frontend/component state | Cases, complaints, actions, summons, feedback, VAWC workflow |
| Assets (BAMS) | `/bams`, `/assets` | Frontend/component state | Asset/property, location, supplier, AIR/report entities |
| BCIS | `/bcis` | Frontend/module page | Module-specific entities require feature inventory |
| BGADPBMS | `/bgadpbms` | Frontend/module page | Module-specific entities require feature inventory |
| BIPS | `/bips` | Frontend/module page | Module-specific entities require feature inventory |
| Disaster resilience | `/disaster-resilience` | Frontend/client state | Incidents, training, evacuation, resources |
| GAD monitoring | `/gad-monitoring` | Frontend/module page | GAD records and monitoring workflows |
| Ordinances | `/ordinances` | Frontend/client state | Ordinance CRUD, drafts, attachments, issuance |
| Development planning | `/development-plan` | Frontend/client state | Plans, projects, forms, institutions/data workflows |
| Institutions | `/institutions` | Frontend/client state | Institution registry and assignments |
| Financial management | `/financials` | Frontend/module page | Finance records and approval/report workflows |
| Profiling | `/profiling` | Frontend/module page | Profiling records and report entities |
| Public portal | `/public-portal` | Frontend/static state | Public content and read-only/public publication workflows |

## Objective

Define and integrate backend/API capabilities for application modules that are still frontend/mock-driven.

## Planned deliverables

- Inventory modules and required entities/workflows.
- Prioritize module APIs into MVP and later phases.
- Define contracts for inhabitants, certifications, helpdesk/blotter, assets, disaster resilience, GAD, ordinances, public portal, development planning, institutions, and financial management.
- Replace mock state with API/repository boundaries according to priority.
- Define loading, empty, retry, conflict, and denied states.
- Identify workflows requiring background jobs or file/object storage.

## Completion criteria

- Every module has an API/persistence status.
- Priority module workflows have approved contracts.
- Mock-only behavior is removed or explicitly labeled for development.
- Frontend/API integration paths are tested.
