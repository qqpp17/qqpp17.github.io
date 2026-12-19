## Background

Second-hand trading on campus is scattered across chat groups: hard to search, hard to trust. Over one semester our team built a second-hand marketplace for students as a course project.

## Main Features

- Sign up / log in with campus email verification
- Posting items, image upload, category and keyword search
- In-site messaging and transaction states (on sale / reserved / completed)
- Admin panel: item review, report handling, statistics

## Implementation

- Frontend: Vue 3 + Vue Router + Pinia, mobile-first responsive layout
- Backend: Flask RESTful API with JWT auth
- Database: MySQL with 6 core tables (users, items, orders, messages, …)
- Deployment: Docker Compose brings up frontend, backend and database in one command

## My Contribution

Backend API design and database modeling, ownership of the item and messaging modules, plus API docs and deployment scripts.
