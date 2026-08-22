# 🚀 ReliefMesh AI

## 🏆 Edge Mysuru Tech Habba 2026 — c2cedge BuildReady

ReliefMesh AI is an AI-powered disaster-response coordination platform built for **Edge Mysuru Tech Habba 2026**.

The system transforms fragmented disaster reports into actionable decisions by identifying duplicates, calculating priority, detecting resource gaps and conflicts, and recommending suitable response teams.

A key part of the system is its **offline-first reporting capability**, allowing field volunteers to continue recording reports even when internet connectivity is unavailable.

> **Hackathon:** Edge Mysuru Tech Habba 2026 – c2cedge BuildReady  
> **Date:** August 22, 2026  
> **Location:** Mysuru, Karnataka  
> **Team:** Beyond Infinity

---

# 👥 Team

| Name | Role |
|---|---|
| **Inchara C** | Frontend |
| **Kishan Gowda U R** | Backend / Database |
| **Sourabh Choudhari** | AI / FastAPI |
| **Yashaswini R** | Offline-First Integration / Testing |

---

# 🎯 Problem Statement

Disaster-response information can be fragmented across multiple reports.

Responders need to quickly determine:

- Which reports are duplicates
- Which requests are most urgent
- Whether available resources are sufficient
- Where resource shortages exist
- Whether multiple requests compete for the same resources
- Which response team should handle a particular request

Another major challenge is **unreliable connectivity** in disaster-affected areas.

If a volunteer loses internet access while reporting an emergency, the report should not be lost.

### Our Challenge

> **How can responders quickly identify duplication, urgency, resource gaps, conflicts, and the right response team from fragmented disaster reports while continuing to collect reports during connectivity loss?**

---

# 💡 Our Solution

**ReliefMesh AI** provides an intelligence layer for disaster coordination.

A disaster report enters the system and is processed through multiple analysis modules to produce actionable response information.

### Five Core Intelligence Functions

#### 1. 🔍 Duplicate Detection

Identifies potentially repeated or similar disaster reports to reduce duplicate work and unnecessary dispatches.

#### 2. 🚨 Priority Analysis

Calculates an explainable priority score so responders can focus on the most urgent requests first.

#### 3. 📦 Resource Gap Analysis

Compares required resources against available resources to identify shortages.

#### 4. ⚠️ Conflict Detection

Identifies competing demands for limited resources.

#### 5. 👥 Team Recommendation

Recommends a suitable response team based on availability and distance from the affected location.

---

# 📡 Offline-First Reporting

ReliefMesh is designed to continue working when network connectivity is unavailable.

When a volunteer creates a report while offline:

```text
🔴 OFFLINE
    │
    ▼
Create Report
    │
    ▼
Local Storage
    │
    ▼
PENDING_SYNC
    │
    │
    │ Connection Restored
    ▼
POST /reports
    │
    ▼
Backend
    │
    ├──────────► MySQL
    │
    └──────────► AI Analysis
