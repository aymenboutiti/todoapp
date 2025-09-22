# Todo Pro — Spec

## Goal
Build a responsive, local-first Todo app with a professional layout and common productivity features.

## Technologies
- HTML5 for structure and semantics
- CSS (modern features, CSS variables) for light/dark theming and responsiveness
- Vanilla JavaScript (ES6+) for app logic and LocalStorage persistence

## Core Features
- CRUD: create, read, update (inline), delete tasks
- Fields: title, completed, priority (1/2/3), due date, createdAt, position
- Filters: all, active, completed, today, overdue
- Search: client-side, debounced by default input event
- Priority filter: multi-select chips
- Due date handling: show overdue when `due < today` and not completed
- Sorting: by `position`, completed tasks sink
- Drag & drop: reordering with HTML5 drag events, persisted via `position`
- Bulk actions: complete selected, delete selected, clear all completed
- Persistence: LocalStorage key `todo-pro-tasks`
- Theme: light/dark via `data-theme` attribute on `<html>`, key `todo-pro-theme`
- Accessibility: ARIA roles where useful, keyboard shortcuts

## Pages
- `index.html`: main app UI, task management
- `pages/stats.html`: derived counts (total, completed, active, today, overdue, priority breakdown)
- `pages/settings.html`: theme toggle, data export/import, reset
- `pages/about.html`: overview and feature list

## UX Decisions
- Inline editing to minimize modals and clicks
- Chips and small controls for fast filtering
- Bulk selection checkbox separate from completion checkbox to avoid mistakes
- Sticky header with navigation; layout adapts from single-column to two-column (filters sidebar) at 980px

## Data Model (JS)
```ts
interface Task {
  id: string;
  title: string;
  completed: boolean;
  priority: 1 | 2 | 3;
  due?: string; // YYYY-MM-DD
  createdAt: number;
  position: number; // for ordering
  selected?: boolean;
}
```

## Future Work
- Subtasks and tags
- Reminders/notifications
- Cloud sync (optional, privacy-preserving)
- i18n and RTL support
