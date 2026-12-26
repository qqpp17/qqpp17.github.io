## Background

A one-command data-dashboard environment demo, recreating the blue tech dashboard layout of uimaker.com page 3589. The goal was not a static mockup but a genuinely running pipeline — backend data serving → cache acceleration → frontend visualization → 3D globe → container orchestration: four services spun up together with Docker Compose, the page auto-refreshing every 15 seconds while metrics keep changing via a scheduled task.

## Live Demo

![Live demo](/img/projects/data-dashboard-demo.gif)

Dashboard demo mode (badged “sample data”, top right): a Cesium 3D globe with device markers, live KPI rings, device/task status, alarm trend, runtime TOP-5 and warning summary charts.

## Stack & Architecture

- **Backend** — Spring Boot 3.3.5 (Java 17) with `spring-boot-starter-web / jdbc / data-redis`, exposing `/api/dashboard/overview` plus cache-status and cache-clear endpoints
- **Database** — PostgreSQL 16; the `01-schema.sql` init script creates tables and seeds the metrics from the reference design, including `dashboard_meta`, `device_status`, `task_status`, `alarm_daily`, `runtime_top`, `warning_daily` and `task_record`
- **Cache** — Redis 7; the entire API response is serialized to JSON and cached under `dashboard:overview` with a 30-second TTL
- **Frontend** — React 18 + Vite 5 + ECharts 5 + Cesium 1.148, served by Nginx which also reverse-proxies `/api`
- **Orchestration** — Docker Compose with four services (postgres / redis / backend / frontend), healthchecks, dependency ordering, persistent volumes, and `start.bat` / `stop.bat` for one-click up/down

## Data Flow

On startup the init script writes metrics into PostgreSQL; React requests the overview endpoint every 15 seconds. The endpoint reads Redis first and returns on a hit; on a miss it queries PostgreSQL and writes the full result back to Redis (30s expiry). A backend scheduled task mutates online-device count, progress value and latest alarms every 15 seconds and deletes the cache key, so the next request re-queries the DB and the dashboard numbers change.

The `cacheInfo.source` field in the response marks where the data came from (`redis` / `postgresql` / `mock`), and a status badge in the top-right shows all three states. When the backend is unreachable the frontend falls back to built-in sample data, so the page never goes blank.

## Real Globe (Cesium)

The center renders a real globe with Cesium; after the camera flies in it locks onto China's city clusters and stops rotating. Six cities — Beijing, Shanghai, Guangzhou, Chengdu, Wuhan and Xi'an — are marked with cyan points, and both points and route lines are drawn clamped to the surface by lat/lon projection, so they never drift when zooming.

Two Chinese basemaps are offered via a toggle: "Terrain" uses Esri World Imagery with Amap Chinese annotation overlays, and "Street" uses Amap Chinese street tiles — neither needs a token, and switching only changes the basemap while points, cyan routes and other charts stay put. On refresh the camera flies in over ~3 seconds, then cyan routes grow one by one between Chengdu and the other cities with white dots traveling along them; after all five finish they pause and loop. The imagery URL can be overridden with `VITE_CESIUM_IMAGERY_URL`, and the canvas enables `preserveDrawingBuffer` for easy screenshots.

## Project Layout

```text
dashboard-demo
├── docker-compose.yml        orchestration for the four services
├── backend/                  Spring Boot (multi-stage Dockerfile, Maven build inside the image)
├── frontend/                 React dashboard (built by Node, served by Nginx, /api reverse proxy)
│   └── src/components        panels / charts / CesiumGlobe.jsx (imagery·points·routes) / 3-column layout
└── docker/postgres/init      01-schema.sql tables and seed data
```

## Verified

`npm run build` passes and Cesium's Workers / Assets / Widgets / ThirdParty all land in `frontend/dist`; the backend packages successfully with Maven 3.9.9 + Java 17; `docker compose config` validates; headless-browser screenshots confirm the real globe, satellite imagery, city points and route animations render correctly.

## Takeaway

It strings multi-service container orchestration, cache read/write and invalidation, scheduled-task-driven data changes, and Cesium surface-clamped drawing with camera animation into one environment that runs with a single command. The biggest lesson: whether a dashboard looks good is a frontend concern, but making data "move, state its source, and never blank out on failure" is a backend and architecture concern — the `cacheInfo` field makes cache-hit, DB-query and fallback states instantly distinguishable, and is the design worth keeping most in a demo like this.
