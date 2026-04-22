# 📋 TaskBoard — Web Developer Challenge

A simple **Kanban Task Manager** built with ASP.NET Core 8 and vanilla JavaScript.  
Use this project as a starting point for your web developer assessment.

---

## 🚀 Getting Started

### Prerequisites
- [.NET 8 SDK](https://dotnet.microsoft.com/download)

### Run the project

```bash
cd TaskBoard.API
dotnet run
```

Open your browser at **https://localhost:5001** (or the URL shown in your terminal).

The Swagger API docs are at **https://localhost:5001/swagger**

---

## 🏗️ Project Structure

```
TaskBoard.API/
├── Controllers/
│   └── TasksController.cs     # REST API endpoints
├── Models/
│   └── TaskItem.cs            # Data models & request DTOs
├── Services/
│   └── TaskService.cs         # Business logic & in-memory storage
├── wwwroot/
│   ├── index.html             # Frontend UI
│   ├── css/style.css          # Styles
│   └── js/app.js              # Frontend logic (fetch API)
└── Program.cs                 # App configuration
```

---

## 📡 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/tasks` | Get all tasks |
| GET | `/api/tasks/{id}` | Get task by ID |
| POST | `/api/tasks` | Create a new task |
| PUT | `/api/tasks/{id}` | Update a task |
| DELETE | `/api/tasks/{id}` | Delete a task |

### Task Status values
| Value | Status |
|-------|--------|
| `0` | Todo |
| `1` | InProgress |
| `2` | Done |

---

## 🎯 Candidate Challenges

Complete as many of the following tasks as you can. **Quality matters more than quantity.**

### Level 1 — Basic
- [ ] **Add due dates** — Add a `DueDate` field to `TaskItem`. Show it on the card and allow setting it in the form.
- [ ] **Priority field** — Add a `Priority` enum (`Low`, `Medium`, `High`) and display a colored badge on each card.
- [ ] **Search / filter** — Add a search box to the header that filters visible tasks by title in real time (frontend only).

### Level 2 — Intermediate
- [ ] **Persistence** — Replace the in-memory `List<TaskItem>` with a SQLite database using Entity Framework Core.
- [ ] **Validation** — Add proper model validation (e.g., title max length, required fields) using Data Annotations and return descriptive error messages.
- [ ] **Sorting** — Allow the user to sort tasks within a column by creation date, assignee, or priority.

### Level 3 — Advanced
- [ ] **Authentication** — Add simple JWT-based authentication. Protect the API and add a login screen.
- [ ] **Real-time updates** — Use SignalR to push task changes to all connected clients instantly.
- [ ] **Unit tests** — Write xUnit tests for `TaskService`, covering all CRUD operations and edge cases.

---

## 💡 Tips
- The backend is in `TaskBoard.API/`
- The frontend is plain HTML/CSS/JS in `wwwroot/` — no build step needed
- Swagger UI is available at `/swagger` for API testing
- Feel free to refactor anything you think can be improved

Good luck! 🚀
