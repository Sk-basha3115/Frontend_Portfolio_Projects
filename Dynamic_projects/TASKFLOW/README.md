# TASKFLOW – Project Management Dashboard

TASKFLOW is a responsive task management and productivity dashboard built using HTML, CSS, Bootstrap, and JavaScript.

It helps users organize daily tasks, track progress, manage priorities, monitor deadlines, and understand productivity through an interactive dashboard.

## Features

### 1. Task Management
- Create new tasks.
- Edit existing tasks.
- Delete tasks.
- Assign task categories.
- Set task priorities.
- Add task descriptions and due dates.
- Organize tasks by status:
  - To Do
  - In Progress
  - Completed

### 2. Task Board
- Kanban-style task board.
- Dynamic task cards.
- Task status organization.
- Task count updates.
- Search tasks by title, description, category, priority, or status.

### 3. Search, Filter and Sort
- Search functionality.
- Filter by task status.
- Filter by category.
- Filter by priority.
- Sort by newest and oldest.
- Sort by due date and priority.

### 4. Calendar
- Monthly calendar view.
- Previous and next month navigation.
- Today navigation.
- View tasks based on due dates.
- Open tasks for editing from the calendar.

### 5. Analytics Dashboard
- Total task statistics.
- Pending task count.
- In-progress task count.
- Completed task count.
- Task status analysis.
- Category-wise analysis.
- Priority-wise analysis.
- Productivity progress visualization.

### 6. Productivity Features
- Individual task progress tracking.
- Overall completion percentage.
- Smart deadline alerts.
- Productivity insights.
- Progress backup and restore.

### 7. Settings and Data Management
- Workspace information.
- Local Storage information.
- Export task data as JSON.
- Import task backups.
- Validate imported backup files.
- Clear task data.

### 8. Responsive Design
- Desktop layout.
- Tablet layout.
- Mobile-friendly sidebar.
- Responsive task board.
- Flexible dashboard components.

## Technologies Used

- HTML5
- CSS3
- Bootstrap 4
- JavaScript
- Font Awesome
- Google Fonts
- Browser Local Storage
- JSON

## Project Structure

```text
TASKFLOW/
│
├── index.html
├── style.css
├── script.js
└── README.md
```

## How to Run

1. Download or clone the TASKFLOW project.
2. Open the project folder in Visual Studio Code.
3. Make sure `index.html`, `style.css`, and `script.js` are in the same folder.
4. Open `index.html` using Live Server or a web browser.
5. Start creating and managing tasks.

## Data Storage

TASKFLOW uses browser Local Storage to save task information.

- Tasks remain saved after refreshing the browser.
- JSON export allows users to create backups.
- JSON import allows users to restore saved task data.
- No backend or database is connected.

## Learning Outcomes

Through this project, I practised:

- Building structured web pages using HTML.
- Styling professional interfaces using CSS.
- Creating responsive layouts.
- Using Bootstrap components and grid systems.
- JavaScript functions, arrays, and objects.
- DOM manipulation and event handling.
- CRUD operations in a frontend application.
- Search, filtering, and sorting logic.
- Local Storage and JSON data handling.
- Form validation and data management.
- Building interactive dashboard components.

## Project Limitations

- This is a frontend-only application.
- No backend server or database is connected.
- Data is stored locally in the browser.
- Task data is specific to the browser and device.
- Notifications and reminders are handled within the application; there is no server-side notification service.

## Project Status

**Development Completed**

TASKFLOW was developed as a portfolio project to demonstrate frontend development, responsive UI design, JavaScript functionality, and browser-based data management.