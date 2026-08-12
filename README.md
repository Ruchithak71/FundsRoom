# 🚀 ERP & CRM Portal with Role-Based Access Control

A full-stack ERP and CRM solution featuring Role-Based Access Control (RBAC), atomic stock deductions, dynamic sales challan generation, and automated CI/CD pipelines.

---

## 🌐 Live Deployment Links

- **Frontend Application:** [Live Vercel App](https://funds-room-pink.vercel.app/)
- **Backend API Service:** [Render Endpoint](https://fundsroom-erp-backend-9y0w.onrender.com)
- **GitHub Repository:** [Ruchithak71/FundsRoom](https://github.com/Ruchithak71/FundsRoom)

---

## 🔑 Test Login Credentials

| Role | Email | Password | Permissions |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin@erp.com` | `password123` | Full access across all modules |
| **Sales** | `sales@erp.com` | `password123` | CRM Leads & Sales Challan creation |
| **Warehouse** | `warehouse@erp.com` | `password123` | Inventory logging & stock management |
| **Accounts** | `accounts@erp.com` | `password123` | Read-only financial & challan auditing |

---

## 🏗️ Architecture Overview

```text
[ React + TypeScript (Vercel) ] 
               │
               ▼ (REST API / JWT)
[ Node.js + Express + TS (Render) ] ── (GitHub Actions CI/CD)
               │
               ▼ (SQL Pool)
   [ Supabase PostgreSQL ]