# Todo Pro

A fast, clean, responsive Todo app with local-first storage. No accounts, no backend — just HTML, CSS, and JavaScript.

## Features
- Quick add, inline edit, complete
- Filters: all, active, completed, today, overdue
- Search and priority chips (high/medium/low)
- Due dates with overdue detection
- Drag & drop reordering
- Bulk actions (complete, delete, clear completed)
- Responsive layout, light/dark theme persisted across pages
- LocalStorage persistence; import/export JSON

## Getting Started
1. Open `index.html` in your browser (double-click or serve locally).
2. Add tasks with the input at the top; hit Enter.
3. Use filters, search, priorities, and due dates to organize.
4. Reorder tasks via drag and drop. Use bulk actions when selecting tasks.

## Project Structure
```
.
├── index.html           # Main Tasks page
├── css/
│   └── styles.css       # Theme and responsive styles
├── js/
│   └── app.js           # Core app logic
├── pages/
│   ├── about.html       # About the app
│   ├── stats.html       # Local stats dashboard
│   └── settings.html    # Theme + data controls
├── README.md            # This file
└── spec.md              # Tech + feature specification
```

## Keyboard Shortcuts
- `/`: Focus search
- `Enter`: Add task
- `Ctrl+A` (Cmd+A): Select all tasks

## Data
- Tasks are stored under `localStorage['todo-pro-tasks']`.
- Theme is stored under `localStorage['todo-pro-theme']`.
- Use Settings → Export/Import for backup/restore.

## Notes
- This is a static app; no build step required.
- Works offline once loaded.
