# Compastian Group — AI Command Dashboard (React + TypeScript + Vite)

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-6-646CFF?logo=vite&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Multi--Stage-2496ED?logo=docker&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-green)

Internal **Executive & AI Command Dashboard** for the **Compastian Group** ecosystem, built with **Obsidian & Solar Copper** optical-glass UI and connected live to **FastAPI AI Analytics (`:8404`)** and **NestJS Product Catalog (`:8201`)**.

---

## Screenshots

| Desktop (`1440×900`) | Laptop (`1024×768`) |
| :---: | :---: |
| ![Desktop](./docs/screenshots/desktop.jpg) | ![Laptop](./docs/screenshots/laptop.jpg) |
| **Tablet (`768×1024`)** | **Mobile (`390×844` • `0px` Overflow)** |
| ![Tablet](./docs/screenshots/tablet.jpg) | ![Mobile](./docs/screenshots/mobile.jpg) |

---

## Business Process & Data Flow

```mermaid
flowchart LR
    Exec(["Executive / Operations Team"]) --> Dash["React Command Dashboard<br/>(Vite + TypeScript • :5173)"]
    Dash -->|"GET /api/v1/analytics/*"| FA["FastAPI AI Analytics<br/>(:8404)"]
    Dash -->|"GET /api/v1/products"| Nest["NestJS Product Catalog<br/>(:8201)"]
    Dash -->|"GET /health/ready"| Go["Go Gin Suite<br/>(:8501 / :8502 / :8503)"]
    FA --> KPI["KPI Overview • Sales Trend<br/>AI Summary • Anomalies"]
    Nest --> Cat["Catalog Count &<br/>Free vs Service Split"]
    Go --> Plat["Platform Health Strip<br/>(Events / Deliveries / Indexed)"]
    KPI --> View["Responsive Dashboard<br/>(Desktop / Laptop / Tablet / Mobile)"]
    Cat --> View
    Plat --> View
```

### System Data Handling Workflow

```mermaid
sequenceDiagram
    actor Exec as Executive / Ops User
    participant App as React Command Dashboard (:5173)
    participant FA as FastAPI Analytics (:8404)
    participant Nest as NestJS Catalog (:8201)
    participant Go as Go Gin (:8501 / :8502 / :8503)

    Exec->>App: Open Dashboard
    par Fetch Analytics Suite
        App->>FA: GET /api/v1/analytics/{overview,sales-trend,recommendations,anomalies,ai-summary}
    and Fetch Live Catalog
        App->>Nest: GET /api/v1/products
    and Poll Go Gin Health (CORS Enabled)
        App->>Go: GET /health/ready (:8501, :8502, :8503)
    end

    alt Services Online
        FA-->>App: Live KPI, Trend, Forecast & Alerts
        Nest-->>App: Live Product List (count, free vs custom split)
        Go-->>App: Indexed Docs, WP Events, Deliveries & DLQ Counts
    else Service Unavailable
        App-->>App: Render Graceful Fallback Snapshot + Warning Dot
    end

    App-->>Exec: Update KPI Grid, Chart, Platform Strip & Status Badges
```

---

## Key Features

- **Live Ecosystem KPIs:** Overview metrics, sales trend bars, top product recommendations, anomaly alerts, and AI-generated executive summaries.
- **Cross-Service Navigation:** Direct links to the **Next.js Marketfront (`:3000`)** and **WordPress Company Profile (`:8082`)**.
- **Ecosystem Settings & Dual-Mode GUI (`v0.1.1`):** Interactive `Settings (standalone/integrated)` modal to configure all 6 service endpoints (`:8404`, `:8201`, `:8501`, `:8502`, `:8503`, `:8701`) live via `localStorage`, plus **ASP.NET Core Reporting (`:8701`)** health card.
- **Lightweight Optical-Glass UI:** Zero heavy charting library bloat, instant Vite production build (`< 500ms`), and responsive desktop/tablet/mobile layout.

---

## Setup Tutorial

### Option A — With Docker (Recommended)

**Prerequisites:** Docker Desktop / Docker Engine + Compose v2.

```bash
# 1. Clone repo
git clone https://github.com/danu-septi-adi/admin-dashboard-react-ts.git
cd admin-dashboard-react-ts

# 2. Create shared ecosystem network (once)
docker network create compastian_mesh

# 3. Build and start Dashboard on port 5173
docker compose up -d --build

# 4. Stop container
docker compose down
```

### Option B — Without Docker (Local Node.js)

**Prerequisites:** Node.js `20+` (FastAPI `:8404`, NestJS `:8201`, and Go Gin `:8501–:8503` optional — shows live status dots & graceful fallback).

```bash
# 1. Clone & install dependencies
git clone https://github.com/danu-septi-adi/admin-dashboard-react-ts.git
cd admin-dashboard-react-ts
npm install

# 2. Development mode (HMR)
npm run dev

# 3. Production build & preview
npm run build
npm run preview -- --port 5173 --strictPort
```

- **Dashboard:** `http://localhost:5173/`

## License

Released under the **[MIT License](./LICENSE)** © 2026 **Danu Septi Adi (Compastian Group)**.
