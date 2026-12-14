# JobTrakr – Job Application Tracker

JobTrakr is a responsive, frontend-only dashboard for organizing job applications and tracking each opportunity through a simple hiring pipeline.

## Features
- Dashboard statistics for total applications, interviews, offers and rejections.
- Create, edit, view and delete job applications.
- Search, filter by status and sort applications.
- Kanban board with status changes.
- Calendar view for interview and follow-up dates.
- Document reference section for resume, cover letter and portfolio links/notes.
- JSON export and import for backup and restore.
- Local Storage persistence and responsive layout.

## Technologies
HTML5, CSS3, Bootstrap 5, Vanilla JavaScript, Local Storage, Font Awesome.

## Files
- `index.html` – page structure and modals
- `style.css` – responsive styling
- `script.js` – CRUD, rendering, filters, calendar and data storage

## Run
Open `index.html` in a modern browser. No backend, database, build tool or package installation is required. Internet access is needed for Bootstrap, Font Awesome and Google Fonts CDNs.

## Limitations
Data is saved in the current browser only and does not sync across devices. The Documents section stores text references/links, not uploaded files. The app does not submit applications to employers, send notifications or process real offers. Export a JSON backup before clearing browser data.
