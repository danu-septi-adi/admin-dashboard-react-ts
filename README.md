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
    FA --> KPI["KPI Overview • Sales Trend<br/>AI Summary • Anomalies"]
    Nest --> Cat["Catalog Count &<br/>Free vs Service Split"]
    KPI --> View["Responsive Dashboard<br/>(Desktop / Laptop / Tablet / Mobile)"]
    Cat --> View
```

---

## Key Features

- **Live Ecosystem KPIs:** Overview metrics, sales trend bars, top product recommendations, anomaly alerts, and AI-generated executive summaries.
- **Cross-Service Navigation:** Direct links to the **Next.js Marketfront (`:3000`)** and **WordPress Company Profile (`:8082`)**.
- **Lightweight Optical-Glass UI:** Zero heavy charting library bloat, instant Vite production build (`< 500ms`), and responsive desktop/tablet/mobile layout.

---

## Quick Start (Docker)

```bash
# Ensure shared network exists (once)
docker network create compastian_mesh

# Build and start Dashboard on port 5173
docker compose up -d --build
```

## Local Development

```bash
npm install
npm run dev
```

## License

Released under the **[MIT License](./LICENSE)** © 2026 **Danu Septi Adi (Compastian Group)**.
