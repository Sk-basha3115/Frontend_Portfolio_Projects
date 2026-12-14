
// ==========================================
// TASKFLOW - TASK MANAGEMENT APPLICATION
// Existing UI preserved + Edit, Filter, Sort
// ==========================================

// DOM ELEMENTS
const currentDateEl = document.getElementById("currentDate");
const menuButtonEl = document.getElementById("menuButton");
const sidebarEl = document.getElementById("sidebar");
const navLinks = document.querySelectorAll(".nav-link");

const taskModal = document.getElementById("taskModal");
const createTaskButton = document.getElementById("createTaskButton");
const closeModalButton = document.getElementById("closeModalButton");
const cancelModalButton = document.getElementById("cancelModalButton");

const taskForm = document.getElementById("taskForm");
const taskTitleInput = document.getElementById("taskTitle");
const taskDescriptionInput = document.getElementById("taskDescription");
const taskCategoryInput = document.getElementById("taskCategory");
const taskPriorityInput = document.getElementById("taskPriority");
const taskDueDateInput = document.getElementById("taskDueDate");
const taskStatusInput = document.getElementById("taskStatus");
const formError = document.getElementById("formError");

const searchInput = document.getElementById("searchInput");
const filterButton = document.getElementById("filterButton");
const sortButton = document.getElementById("sortButton");

const STORAGE_KEY = "taskflow_tasks_v1";

let tasks = [];
let editingTaskId = null;

let activeFilters = {
    status: "All",
    category: "All",
    priority: "All"
};

let sortMode = "newest";

const sortModes = [
    { value: "newest", label: "Newest first" },
    { value: "oldest", label: "Oldest first" },
    { value: "dueDate", label: "Due date" },
    { value: "priority", label: "Priority" }
];

// ==========================================
// 1. DISPLAY CURRENT DATE
// ==========================================

if (currentDateEl) {
    currentDateEl.textContent = new Date().toLocaleDateString(
        "en-US",
        {
            weekday: "short",
            month: "short",
            day: "numeric"
        }
    );
}

// ==========================================
// 2. MOBILE SIDEBAR
// ==========================================

if (menuButtonEl && sidebarEl) {
    menuButtonEl.addEventListener("click", function () {
        sidebarEl.classList.toggle("sidebar-open");
    });
}

// ==========================================
// 3. ACTIVE NAVIGATION
// ==========================================

navLinks.forEach(function (link) {
    link.addEventListener("click", function () {
        navLinks.forEach(function (item) {
            item.classList.remove("active");
        });

        link.classList.add("active");

        if (sidebarEl) {
            sidebarEl.classList.remove("sidebar-open");
        }
    });
});

// ==========================================
// 4. UNIQUE TASK ID
// ==========================================

function createTaskId() {
    return "task-" +
        Date.now().toString(36) +
        "-" +
        Math.random().toString(36).slice(2, 8);
}

// ==========================================
// 5. GET STARTER TASKS FROM HTML
// ==========================================

function getStarterTasks() {
    const starterTasks = [];

    const columns = [
        { id: "todoColumn", status: "To Do" },
        { id: "progressColumn", status: "In Progress" },
        { id: "doneColumn", status: "Completed" }
    ];

    columns.forEach(function (column) {
        const columnElement = document.getElementById(column.id);

        if (!columnElement) return;

        const cards = columnElement.querySelectorAll(".task-card");

        cards.forEach(function (card) {
            const title = card.querySelector("h4");
            const description = card.querySelector("p");
            const category = card.querySelector(".category-tag");
            const priority = card.querySelector(".priority");
            const dateText = card.querySelector(".task-date");

            starterTasks.push({
                id: createTaskId(),

                title: title
                    ? title.textContent.trim()
                    : "Untitled task",

                description: description
                    ? description.textContent.trim()
                    : "",

                category: category
                    ? category.textContent.trim()
                        .toLowerCase()
                        .replace(/^./, character => character.toUpperCase())
                    : "Personal",

                priority: priority
                    ? priority.textContent
                        .replace("⚑", "")
                        .trim()
                    : "Medium",

                dueDate: "",

                dateLabel: dateText
                    ? dateText.textContent.trim()
                    : "",

                status: column.status,

                createdAt: new Date().toISOString()
            });
        });
    });

    return starterTasks;
}

// ==========================================
// 6. LOAD TASKS
// ==========================================

function loadTasks() {
    const savedTasks = localStorage.getItem(STORAGE_KEY);

    if (savedTasks) {
        try {
            const parsedTasks = JSON.parse(savedTasks);

            if (Array.isArray(parsedTasks)) {
                return parsedTasks.map(function (task) {
                    return {
                        ...task,
                        id: task.id || createTaskId(),
                        title: task.title || "Untitled task",
                        description: task.description || "",
                        category: task.category || "Personal",
                        priority: task.priority || "Medium",
                        dueDate: task.dueDate || "",
                        dateLabel: task.dateLabel || "",
                        status: task.status || "To Do",
                        createdAt: task.createdAt || new Date().toISOString()
                    };
                });
            }
        } catch (error) {
            console.error("Could not load saved tasks:", error);
        }
    }

    const initialTasks = getStarterTasks();

    localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(initialTasks)
    );

    return initialTasks;
}

tasks = loadTasks();

// ==========================================
// 7. SAVE TASKS
// ==========================================

function saveTasks() {
    localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(tasks)
    );
}

// ==========================================
// 8. FORMAT DUE DATE
// ==========================================

function formatDueDate(task) {
    if (!task.dueDate) {
        return task.dateLabel || "No due date";
    }

    const date = new Date(task.dueDate + "T00:00:00");

    return date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric"
    });
}

// ==========================================
// 9. CLOSE TASK ACTION MENU
// ==========================================

function closeTaskActionMenu() {
    const existingMenu = document.getElementById("taskActionMenu");

    if (existingMenu) {
        existingMenu.remove();
    }
}

// ==========================================
// 10. OPEN TASK ACTION MENU
// ==========================================

function openTaskActionMenu(button, task) {
    closeTaskActionMenu();

    const menu = document.createElement("div");
    menu.id = "taskActionMenu";

    Object.assign(menu.style, {
        position: "fixed",
        zIndex: "9999",
        background: "#ffffff",
        border: "1px solid #e9edf4",
        borderRadius: "8px",
        padding: "5px",
        minWidth: "125px",
        boxShadow: "0 5px 20px rgba(0,0,0,0.12)"
    });

    const rect = button.getBoundingClientRect();

    menu.style.top = Math.min(
        rect.bottom + 5,
        window.innerHeight - 100
    ) + "px";

    menu.style.left = Math.min(
        rect.right - 125,
        window.innerWidth - 135
    ) + "px";

    function createMenuButton(label, iconClass, action) {
        const item = document.createElement("button");

        item.type = "button";
        item.innerHTML = `<i class="${iconClass}"></i> ${label}`;

        Object.assign(item.style, {
            display: "block",
            width: "100%",
            padding: "9px 10px",
            border: "none",
            background: "transparent",
            textAlign: "left",
            cursor: "pointer",
            fontSize: "13px",
            color: "#172033",
            borderRadius: "5px"
        });

        item.addEventListener("mouseenter", function () {
            item.style.background = "#f6f8fc";
        });

        item.addEventListener("mouseleave", function () {
            item.style.background = "transparent";
        });

        item.addEventListener("click", function (event) {
            event.stopPropagation();
            closeTaskActionMenu();
            action();
        });

        return item;
    }

    menu.append(
        createMenuButton(
            "Edit",
            "fas fa-pen",
            function () {
                openTaskModal(task.status, task.id);
            }
        ),

        createMenuButton(
            "Delete",
            "fas fa-trash-alt",
            function () {
                deleteTask(task.id);
            }
        )
    );

    document.body.appendChild(menu);
}

// ==========================================
// 11. CREATE TASK CARD
// ==========================================

function makeTaskCard(task) {
    const article = document.createElement("article");
    article.className = "task-card";

    const top = document.createElement("div");
    top.className = "task-card-top";

    const category = document.createElement("span");

    category.className =
        "category-tag category-" +
        task.category.toLowerCase();

    category.textContent = task.category.toUpperCase();

    const menu = document.createElement("button");

    menu.className = "task-menu";
    menu.type = "button";
    menu.setAttribute("aria-label", "Task options");

    menu.innerHTML = '<i class="fas fa-ellipsis-h"></i>';

    menu.addEventListener("click", function (event) {
        event.stopPropagation();
        openTaskActionMenu(menu, task);
    });

    top.append(category, menu);

    const title = document.createElement("h4");
    title.textContent = task.title;

    const description = document.createElement("p");
    description.textContent =
        task.description || "No description provided.";

    const footer = document.createElement("div");
    footer.className = "task-card-footer";

    const priority = document.createElement("span");

    priority.className =
        "priority priority-" +
        task.priority.toLowerCase();

    priority.innerHTML = '<i class="fas fa-flag"></i> ';

    priority.append(
        document.createTextNode(task.priority)
    );

    const date = document.createElement("span");
    date.className = "task-date";

    date.innerHTML = task.status === "Completed"
        ? '<i class="fas fa-check-circle"></i> '
        : '<i class="far fa-calendar"></i> ';

    date.append(
        document.createTextNode(
            task.status === "Completed"
                ? "Done"
                : formatDueDate(task)
        )
    );

    footer.append(priority, date);

    article.append(
        top,
        title,
        description,
        footer
    );

    return article;
}

// ==========================================
// 12. FILTER TASKS
// ==========================================

function getFilteredTasks(searchTerm = "") {
    const normalizedSearch = searchTerm.trim().toLowerCase();

    return tasks.filter(function (task) {
        const searchableText = [
            task.title,
            task.description,
            task.category,
            task.priority,
            task.status
        ].join(" ").toLowerCase();

        const matchesSearch =
            searchableText.includes(normalizedSearch);

        const matchesStatus =
            activeFilters.status === "All" ||
            task.status === activeFilters.status;

        const matchesCategory =
            activeFilters.category === "All" ||
            task.category === activeFilters.category;

        const matchesPriority =
            activeFilters.priority === "All" ||
            task.priority === activeFilters.priority;

        return (
            matchesSearch &&
            matchesStatus &&
            matchesCategory &&
            matchesPriority
        );
    });
}

// ==========================================
// 13. SORT TASKS
// ==========================================

function getSortedTasks(taskList) {
    const sortedTasks = [...taskList];

    if (sortMode === "newest") {
        sortedTasks.sort(function (a, b) {
            return new Date(b.createdAt) - new Date(a.createdAt);
        });
    }

    if (sortMode === "oldest") {
        sortedTasks.sort(function (a, b) {
            return new Date(a.createdAt) - new Date(b.createdAt);
        });
    }

    if (sortMode === "dueDate") {
        sortedTasks.sort(function (a, b) {
            if (!a.dueDate) return 1;
            if (!b.dueDate) return -1;

            return a.dueDate.localeCompare(b.dueDate);
        });
    }

    if (sortMode === "priority") {
        const priorityOrder = {
            Urgent: 4,
            High: 3,
            Medium: 2,
            Low: 1
        };

        sortedTasks.sort(function (a, b) {
            return (
                (priorityOrder[b.priority] || 0) -
                (priorityOrder[a.priority] || 0)
            );
        });
    }

    return sortedTasks;
}

// ==========================================
// 14. RENDER TASKS ON KANBAN BOARD
// ==========================================

function renderTasks(searchTerm = "") {
    const columns = {
        "To Do": document.getElementById("todoColumn"),
        "In Progress": document.getElementById("progressColumn"),
        "Completed": document.getElementById("doneColumn")
    };

    Object.values(columns).forEach(function (column) {
        if (column) column.replaceChildren();
    });

    const visibleTasks = getSortedTasks(
        getFilteredTasks(searchTerm)
    );

    visibleTasks.forEach(function (task) {
        const targetColumn =
            columns[task.status] || columns["To Do"];

        if (targetColumn) {
            targetColumn.appendChild(makeTaskCard(task));
        }
    });

    Object.entries(columns).forEach(function ([status, columnElement]) {
        if (!columnElement) return;

        const count = columnElement
            .closest(".kanban-column")
            .querySelector(".column-count");

        const statusCount = visibleTasks.filter(function (task) {
            return task.status === status;
        }).length;

        if (count) {
            count.textContent = String(statusCount).padStart(2, "0");
        }

        if (columnElement.children.length === 0) {
            const emptyMessage = document.createElement("p");

            emptyMessage.className = "empty-task-message";

            emptyMessage.textContent =
                visibleTasks.length === 0
                    ? "No matching tasks."
                    : "No tasks here yet.";

            columnElement.appendChild(emptyMessage);
        }
    });

    updateStatistics();
}

// ==========================================
// 15. UPDATE DASHBOARD STATISTICS
// ==========================================

function updateStatistics() {
    const total = tasks.length;

    const pending = tasks.filter(
        task => task.status === "To Do"
    ).length;

    const inProgress = tasks.filter(
        task => task.status === "In Progress"
    ).length;

    const completed = tasks.filter(
        task => task.status === "Completed"
    ).length;

    const percentage = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    const elements = {
        totalTasks: total,
        pendingTasks: pending,
        progressTasks: inProgress,
        completedTasks: completed
    };

    Object.entries(elements).forEach(function ([id, value]) {
        const element = document.getElementById(id);

        if (element) {
            element.textContent = String(value).padStart(2, "0");
        }
    });

    const completionRate = document.getElementById("completionRate");

    if (completionRate) {
        completionRate.textContent = percentage + "%";
    }

    const progressCircle = document.querySelector(".progress-circle");

    if (progressCircle) {
        progressCircle.style.background =
            `conic-gradient(var(--primary) ${percentage}%, #edf0f6 ${percentage}%)`;
    }
}

// ==========================================
// 16. OPEN TASK MODAL - CREATE OR EDIT
// ==========================================

function openTaskModal(defaultStatus = "To Do", taskId = null) {
    taskForm.reset();

    editingTaskId = taskId;

    formError.textContent = "";

    const modalTitle = document.getElementById("modalTitle");
    const modalDescription = taskModal.querySelector(".modal-header p");
    const submitButton = taskForm.querySelector('button[type="submit"]');

    if (taskId) {
        const task = tasks.find(item => item.id === taskId);

        if (!task) return;

        taskTitleInput.value = task.title;
        taskDescriptionInput.value = task.description;
        taskCategoryInput.value = task.category;
        taskPriorityInput.value = task.priority;
        taskDueDateInput.value = task.dueDate || "";
        taskStatusInput.value = task.status;

        if (modalTitle) modalTitle.textContent = "Edit Task";

        if (modalDescription) {
            modalDescription.textContent = "Update your task details.";
        }

        if (submitButton) {
            submitButton.innerHTML =
                '<i class="fas fa-save"></i> Save Changes';
        }
    } else {
        taskStatusInput.value = defaultStatus;

        if (modalTitle) modalTitle.textContent = "Create New Task";

        if (modalDescription) {
            modalDescription.textContent =
                "Fill in the details to create your task.";
        }

        if (submitButton) {
            submitButton.innerHTML =
                '<i class="fas fa-plus"></i> Create Task';
        }
    }

    taskModal.classList.add("modal-visible");
    taskModal.setAttribute("aria-hidden", "false");

    taskTitleInput.focus();
}

// ==========================================
// 17. CLOSE TASK MODAL
// ==========================================

function closeTaskModal() {
    taskModal.classList.remove("modal-visible");
    taskModal.setAttribute("aria-hidden", "true");

    taskForm.reset();
    formError.textContent = "";

    editingTaskId = null;

    const modalTitle = document.getElementById("modalTitle");
    const modalDescription = taskModal.querySelector(".modal-header p");
    const submitButton = taskForm.querySelector('button[type="submit"]');

    if (modalTitle) modalTitle.textContent = "Create New Task";

    if (modalDescription) {
        modalDescription.textContent =
            "Fill in the details to create your task.";
    }

    if (submitButton) {
        submitButton.innerHTML =
            '<i class="fas fa-plus"></i> Create Task';
    }
}

// ==========================================
// 18. CREATE TASK BUTTON
// ==========================================

if (createTaskButton) {
    createTaskButton.addEventListener("click", function () {
        openTaskModal();
    });
}

// ==========================================
// 19. ADD TASK BUTTONS INSIDE COLUMNS
// ==========================================

document.querySelectorAll(".add-column-task").forEach(function (button) {
    button.addEventListener("click", function () {
        openTaskModal(button.dataset.status || "To Do");
    });
});

// ==========================================
// 20. CLOSE MODAL EVENTS
// ==========================================

closeModalButton.addEventListener("click", closeTaskModal);
cancelModalButton.addEventListener("click", closeTaskModal);

taskModal.addEventListener("click", function (event) {
    if (event.target === taskModal) {
        closeTaskModal();
    }
});

document.addEventListener("keydown", function (event) {
    if (
        event.key === "Escape" &&
        taskModal.classList.contains("modal-visible")
    ) {
        closeTaskModal();
    }

    if (event.key === "Escape") {
        closeTaskActionMenu();
    }
});

// ==========================================
// 21. CREATE OR UPDATE TASK
// ==========================================

taskForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const title = taskTitleInput.value.trim();

    if (!title) {
        formError.textContent = "Please enter a task title.";
        taskTitleInput.focus();
        return;
    }

    if (editingTaskId) {
        const taskIndex = tasks.findIndex(
            task => task.id === editingTaskId
        );

        if (taskIndex !== -1) {
            tasks[taskIndex] = {
                ...tasks[taskIndex],
                title: title,
                description: taskDescriptionInput.value.trim(),
                category: taskCategoryInput.value,
                priority: taskPriorityInput.value,
                dueDate: taskDueDateInput.value,
                status: taskStatusInput.value
            };
        }
    } else {
        const newTask = {
            id: createTaskId(),
            title: title,
            description: taskDescriptionInput.value.trim(),
            category: taskCategoryInput.value,
            priority: taskPriorityInput.value,
            dueDate: taskDueDateInput.value,
            dateLabel: "",
            status: taskStatusInput.value,
            createdAt: new Date().toISOString()
        };

        tasks.push(newTask);
    }

    saveTasks();
    renderTasks(searchInput.value);
    closeTaskModal();
});

// ==========================================
// 22. DELETE TASK
// ==========================================

function deleteTask(taskId) {
    const shouldDelete = confirm(
        "Are you sure you want to delete this task?"
    );

    if (!shouldDelete) return;

    tasks = tasks.filter(function (task) {
        return task.id !== taskId;
    });

    saveTasks();
    renderTasks(searchInput.value);
}

// ==========================================
// 23. SEARCH TASKS
// ==========================================

searchInput.addEventListener("input", function () {
    renderTasks(searchInput.value);
});

// ==========================================
// 24. FILTER PANEL
// ==========================================

function createFilterPanel() {
    const panel = document.createElement("div");
    panel.id = "taskFilterPanel";

    Object.assign(panel.style, {
        position: "absolute",
        zIndex: "1000",
        top: "calc(100% + 8px)",
        right: "0",
        width: "235px",
        padding: "16px",
        background: "#ffffff",
        border: "1px solid #e9edf4",
        borderRadius: "10px",
        boxShadow: "0 8px 25px rgba(0,0,0,0.10)"
    });

    function createSelect(labelText, options, currentValue, key) {
        const wrapper = document.createElement("div");
        wrapper.style.marginBottom = "12px";

        const label = document.createElement("label");
        label.textContent = labelText;

        Object.assign(label.style, {
            display: "block",
            marginBottom: "5px",
            fontSize: "12px",
            fontWeight: "600",
            color: "#172033"
        });

        const select = document.createElement("select");

        Object.assign(select.style, {
            width: "100%",
            padding: "8px",
            border: "1px solid #e9edf4",
            borderRadius: "6px",
            background: "#ffffff",
            fontSize: "13px",
            color: "#172033"
        });

        options.forEach(function (option) {
            const optionElement = document.createElement("option");
            optionElement.value = option;
            optionElement.textContent = option;
            select.appendChild(optionElement);
        });

        select.value = currentValue;

        select.addEventListener("change", function () {
            activeFilters[key] = select.value;
            renderTasks(searchInput.value);
        });

        wrapper.append(label, select);

        return wrapper;
    }

    const heading = document.createElement("strong");
    heading.textContent = "Filter Tasks";
    heading.style.display = "block";
    heading.style.marginBottom = "14px";
    heading.style.fontSize = "14px";

    const clearButton = document.createElement("button");
    clearButton.type = "button";
    clearButton.textContent = "Clear filters";

    Object.assign(clearButton.style, {
        width: "100%",
        padding: "8px",
        border: "1px solid #e9edf4",
        borderRadius: "6px",
        background: "#f6f8fc",
        color: "#315eea",
        cursor: "pointer",
        fontSize: "12px",
        fontWeight: "600"
    });

    clearButton.addEventListener("click", function () {
        activeFilters = {
            status: "All",
            category: "All",
            priority: "All"
        };

        renderTasks(searchInput.value);
        closeFilterPanel();
    });

    panel.append(
        heading,
        createSelect(
            "Status",
            ["All", "To Do", "In Progress", "Completed"],
            activeFilters.status,
            "status"
        ),
        createSelect(
            "Category",
            ["All", "Personal", "College", "Learning", "Project", "Work"],
            activeFilters.category,
            "category"
        ),
        createSelect(
            "Priority",
            ["All", "Low", "Medium", "High", "Urgent"],
            activeFilters.priority,
            "priority"
        ),
        clearButton
    );

    return panel;
}

function closeFilterPanel() {
    const panel = document.getElementById("taskFilterPanel");

    if (panel) panel.remove();
}

if (filterButton) {
    filterButton.addEventListener("click", function (event) {
        event.stopPropagation();

        const existingPanel = document.getElementById("taskFilterPanel");

        if (existingPanel) {
            closeFilterPanel();
            return;
        }

        const actionsContainer = filterButton.parentElement;

        if (getComputedStyle(actionsContainer).position === "static") {
            actionsContainer.style.position = "relative";
        }

        actionsContainer.appendChild(createFilterPanel());
    });
}

// ==========================================
// 25. SORT BUTTON
// ==========================================

function updateSortButtonLabel() {
    if (!sortButton) return;

    const label = sortModes.find(
        mode => mode.value === sortMode
    );

    const textNode = Array.from(sortButton.childNodes).find(
        node => node.nodeType === Node.TEXT_NODE
    );

    if (textNode) {
        textNode.textContent = " " + label.label;
    }
}

if (sortButton) {
    sortButton.addEventListener("click", function () {
        const currentIndex = sortModes.findIndex(
            mode => mode.value === sortMode
        );

        const nextIndex = (currentIndex + 1) % sortModes.length;

        sortMode = sortModes[nextIndex].value;

        updateSortButtonLabel();
        renderTasks(searchInput.value);
    });
}

// ==========================================
// 26. CLOSE POPUPS WHEN CLICKING OUTSIDE
// ==========================================

document.addEventListener("click", function (event) {
    const filterPanel = document.getElementById("taskFilterPanel");
    const actionMenu = document.getElementById("taskActionMenu");

    if (
        filterPanel &&
        !filterPanel.contains(event.target) &&
        !filterButton.contains(event.target)
    ) {
        closeFilterPanel();
    }

    if (
        actionMenu &&
        !actionMenu.contains(event.target) &&
        !event.target.closest(".task-menu")
    ) {
        closeTaskActionMenu();
    }
});

// ==========================================
// 27. INITIAL RENDER
// ==========================================

renderTasks();



/* ==========================================
   TASKFLOW - STEP 2 ENHANCEMENTS
   Duplicate Task + Activity History + Count
========================================== */

const ACTIVITY_STORAGE_KEY = "taskflow_activity_v1";

let pendingActivityAction = null;

// ==========================================
// 1. LOAD ACTIVITY HISTORY
// ==========================================

function loadActivityHistory() {
    try {
        const saved = localStorage.getItem(ACTIVITY_STORAGE_KEY);
        return saved ? JSON.parse(saved) : [];
    } catch (error) {
        console.error("Activity history could not load:", error);
        return [];
    }
}

let activityHistory = loadActivityHistory();

// ==========================================
// 2. SAVE ACTIVITY
// ==========================================

function addActivity(action, taskTitle) {
    activityHistory.unshift({
        id: createTaskId(),
        action: action,
        title: taskTitle,
        date: new Date().toISOString()
    });

    activityHistory = activityHistory.slice(0, 30);

    localStorage.setItem(
        ACTIVITY_STORAGE_KEY,
        JSON.stringify(activityHistory)
    );

    renderActivityHistory();
}

// ==========================================
// 3. DISPLAY ACTIVITY HISTORY
// ==========================================

function renderActivityHistory() {
    const bottomCards = document.querySelectorAll(".bottom-card");

    if (bottomCards.length < 2) return;

    const activityCard = bottomCards[1];

    // Preserve the existing activity heading.
    activityCard.querySelectorAll(".activity-item").forEach(function (item) {
        item.remove();
    });

    // Keep existing static content if no activity has been recorded yet.
    if (activityHistory.length === 0) return;

    activityHistory.slice(0, 5).forEach(function (activity) {
        const item = document.createElement("div");
        item.className = "activity-item";

        const iconContainer = document.createElement("div");
        iconContainer.className = "activity-icon";

        const icon = document.createElement("i");

        let iconClass = "fas fa-plus";
        let colorClass = "activity-blue";

        if (activity.action === "Updated task") {
            iconClass = "fas fa-pen";
        } else if (activity.action === "Deleted task") {
            iconClass = "fas fa-trash-alt";
            colorClass = "activity-green";
        } else if (activity.action === "Duplicated task") {
            iconClass = "fas fa-copy";
        }

        iconContainer.classList.add(colorClass);
        icon.className = iconClass;
        iconContainer.appendChild(icon);

        const details = document.createElement("div");

        const actionText = document.createElement("p");
        actionText.textContent = activity.action;

        const taskText = document.createElement("span");
        taskText.textContent = activity.title;

        details.append(actionText, taskText);
        item.append(iconContainer, details);

        activityCard.appendChild(item);
    });
}

// ==========================================
// 4. DYNAMIC SIDEBAR TASK COUNT
// ==========================================

function updateSidebarTaskCount() {
    const countElement = document.querySelector(
        '.nav-link[href="#my-tasks"] .nav-count'
    );

    if (countElement) {
        countElement.textContent = tasks.length;
    }
}

// ==========================================
// 5. TRACK TASK CHANGES WHEN SAVING
// ==========================================

// Preserve the existing save function.
const originalSaveTasks = saveTasks;

// Snapshot of tasks before the next save.
let previousTasksSnapshot = JSON.stringify(tasks);

// Extend saveTasks without changing existing task logic.
saveTasks = function () {
    const previousTasks = JSON.parse(previousTasksSnapshot);

    originalSaveTasks();

    const previousIds = new Set(
        previousTasks.map(task => task.id)
    );

    const currentIds = new Set(
        tasks.map(task => task.id)
    );

    // Detect newly created or duplicated tasks.
    const addedTasks = tasks.filter(
        task => !previousIds.has(task.id)
    );

    addedTasks.forEach(function (task) {
        addActivity(
            pendingActivityAction || "Created task",
            task.title
        );
    });

    // Detect deleted tasks.
    previousTasks
        .filter(task => !currentIds.has(task.id))
        .forEach(function (task) {
            addActivity("Deleted task", task.title);
        });

    // Detect edited tasks.
    tasks.forEach(function (task) {
        const previousTask = previousTasks.find(
            oldTask => oldTask.id === task.id
        );

        if (
            previousTask &&
            JSON.stringify(previousTask) !== JSON.stringify(task)
        ) {
            addActivity("Updated task", task.title);
        }
    });

    pendingActivityAction = null;

    previousTasksSnapshot = JSON.stringify(tasks);

    updateSidebarTaskCount();
};

// ==========================================
// 6. DUPLICATE TASK
// ==========================================

function duplicateTask(taskId) {
    const originalTask = tasks.find(
        task => task.id === taskId
    );

    if (!originalTask) return;

    const duplicatedTask = {
        ...originalTask,
        id: createTaskId(),
        title: originalTask.title + " (Copy)",
        createdAt: new Date().toISOString()
    };

    tasks.push(duplicatedTask);

    pendingActivityAction = "Duplicated task";

    saveTasks();
    renderTasks(searchInput.value);
}

// ==========================================
// 7. UPDATED TASK ACTION MENU
// ==========================================

function openTaskActionMenu(button, task) {
    closeTaskActionMenu();

    const menu = document.createElement("div");
    menu.id = "taskActionMenu";

    Object.assign(menu.style, {
        position: "fixed",
        zIndex: "9999",
        background: "#ffffff",
        border: "1px solid #e9edf4",
        borderRadius: "8px",
        padding: "5px",
        minWidth: "135px",
        boxShadow: "0 5px 20px rgba(0,0,0,0.12)"
    });

    const rect = button.getBoundingClientRect();

    menu.style.top = Math.min(
        rect.bottom + 5,
        window.innerHeight - 130
    ) + "px";

    menu.style.left = Math.min(
        rect.right - 135,
        window.innerWidth - 145
    ) + "px";

    function createMenuButton(label, iconClass, action) {
        const item = document.createElement("button");

        item.type = "button";
        item.innerHTML = `<i class="${iconClass}"></i> ${label}`;

        Object.assign(item.style, {
            display: "block",
            width: "100%",
            padding: "9px 10px",
            border: "none",
            background: "transparent",
            textAlign: "left",
            cursor: "pointer",
            fontSize: "13px",
            color: "#172033",
            borderRadius: "5px"
        });

        item.addEventListener("mouseenter", function () {
            item.style.background = "#f6f8fc";
        });

        item.addEventListener("mouseleave", function () {
            item.style.background = "transparent";
        });

        item.addEventListener("click", function (event) {
            event.stopPropagation();
            closeTaskActionMenu();
            action();
        });

        return item;
    }

    menu.append(
        createMenuButton(
            "Edit",
            "fas fa-pen",
            function () {
                openTaskModal(task.status, task.id);
            }
        ),

        createMenuButton(
            "Duplicate",
            "fas fa-copy",
            function () {
                duplicateTask(task.id);
            }
        ),

        createMenuButton(
            "Delete",
            "fas fa-trash-alt",
            function () {
                deleteTask(task.id);
            }
        )
    );

    document.body.appendChild(menu);
}

// ==========================================
// 8. INITIAL UPDATE
// ==========================================

updateSidebarTaskCount();
renderActivityHistory();




// ==========================================
// STAGE 3 - COMPACT MONTHLY CALENDAR
// ==========================================

(function initializeTaskflowCalendar() {

    // Remove an existing calendar if present
    const existingCalendar = document.getElementById("calendar");

    if (existingCalendar) {
        existingCalendar.remove();
    }

    // Calendar state
    let calendarDate = new Date();
    calendarDate.setDate(1);

    const todayDate = new Date();

    const calendarSection = document.createElement("section");

    calendarSection.id = "calendar";
    calendarSection.className = "board-section";

    // Compact calendar container
    Object.assign(calendarSection.style, {
        marginTop: "24px",
        padding: "16px",
        background: "#ffffff",
        border: "1px solid #e8ebf0",
        borderRadius: "14px",
        width: "100%",
        boxSizing: "border-box"
    });

    // Calendar header
    const header = document.createElement("div");

    Object.assign(header.style, {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        flexWrap: "wrap",
        gap: "12px",
        marginBottom: "16px"
    });

    const headingArea = document.createElement("div");

    const heading = document.createElement("h2");
    heading.textContent = "Calendar";

    Object.assign(heading.style, {
        margin: "0 0 4px",
        fontSize: "23px",
        fontWeight: "700",
        color: "#202b3c"
    });

    const subtitle = document.createElement("p");
    subtitle.textContent = "Manage your tasks by due date.";

    Object.assign(subtitle.style, {
        margin: "0",
        fontSize: "14px",
        color: "#8993a3"
    });

    headingArea.append(heading, subtitle);

    // Navigation controls
    const navigation = document.createElement("div");

    Object.assign(navigation.style, {
        display: "flex",
        alignItems: "center",
        gap: "10px",
        flexWrap: "wrap"
    });

    function createCalendarButton(label, title) {

        const button = document.createElement("button");

        button.type = "button";
        button.textContent = label;
        button.title = title;

        Object.assign(button.style, {
            minWidth: "42px",
            height: "42px",
            padding: "0 12px",
            border: "1px solid #e6e9ef",
            borderRadius: "9px",
            background: "#ffffff",
            color: "#344054",
            fontSize: "15px",
            cursor: "pointer"
        });

        return button;
    }

    const todayButton = createCalendarButton("Today", "Go to today");
    const previousButton = createCalendarButton("❮", "Previous month");
    const nextButton = createCalendarButton("❯", "Next month");

    todayButton.style.color = "#4169d8";

    const monthLabel = document.createElement("strong");

    Object.assign(monthLabel.style, {
        minWidth: "150px",
        textAlign: "center",
        fontSize: "16px",
        color: "#202b3c"
    });

    navigation.append(
        todayButton,
        previousButton,
        monthLabel,
        nextButton
    );

    header.append(headingArea, navigation);

    // Weekday headings
    const calendarGrid = document.createElement("div");

    Object.assign(calendarGrid.style, {
        display: "grid",
        gridTemplateColumns: "repeat(7, minmax(0, 1fr))",
        borderTop: "1px solid #e8ebf0",
        borderLeft: "1px solid #e8ebf0"
    });

    const weekdays = [
        "Sun", "Mon", "Tue", "Wed",
        "Thu", "Fri", "Sat"
    ];

    weekdays.forEach(function (day) {

        const dayHeader = document.createElement("div");

        dayHeader.textContent = day;

        Object.assign(dayHeader.style, {
            minHeight: "42px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "#f8f9fb",
            color: "#8993a3",
            fontSize: "13px",
            fontWeight: "600",
            borderRight: "1px solid #e8ebf0",
            borderBottom: "1px solid #e8ebf0"
        });

        calendarGrid.appendChild(dayHeader);
    });

    // Calendar legend
    const legend = document.createElement("div");

    Object.assign(legend.style, {
        display: "flex",
        alignItems: "center",
        flexWrap: "wrap",
        gap: "20px",
        marginTop: "14px",
        fontSize: "13px",
        color: "#8993a3"
    });

    legend.innerHTML = `
        <span><span style="color:#4169e1;">●</span> Today</span>
        <span><span style="color:#16a078;">●</span> Completed</span>
        <span><span style="color:#e5a12b;">●</span> Pending</span>
    `;

    calendarSection.append(
        header,
        calendarGrid,
        legend
    );

    // Insert calendar before activity section
    const activitySection = document.querySelector(".bottom-grid");

    if (activitySection) {
        activitySection.parentNode.insertBefore(
            calendarSection,
            activitySection
        );
    } else {
        document.querySelector("main").appendChild(calendarSection);
    }

    // Format date as YYYY-MM-DD without timezone issues
    function getDateKey(year, month, day) {

        return [
            year,
            String(month + 1).padStart(2, "0"),
            String(day).padStart(2, "0")
        ].join("-");
    }

    // Render calendar
    function renderCalendar() {

        const year = calendarDate.getFullYear();
        const month = calendarDate.getMonth();

        monthLabel.textContent = calendarDate.toLocaleDateString(
            "en-US",
            {
                month: "long",
                year: "numeric"
            }
        );

        // Remove old date cells, keep weekday headings
        while (calendarGrid.children.length > 7) {
            calendarGrid.lastElementChild.remove();
        }

        const firstDay = new Date(year, month, 1).getDay();
        const totalDays = new Date(year, month + 1, 0).getDate();

        const totalCells = Math.ceil(
            (firstDay + totalDays) / 7
        ) * 7;

        for (let cellIndex = 0; cellIndex < totalCells; cellIndex++) {

            const dayNumber = cellIndex - firstDay + 1;

            const cell = document.createElement("div");

            Object.assign(cell.style, {
                minWidth: "0",
                minHeight: "72px",
                padding: "5px 4px",
                boxSizing: "border-box",
                borderRight: "1px solid #e8ebf0",
                borderBottom: "1px solid #e8ebf0",
                background: "#ffffff",
                overflow: "hidden",
                cursor: "pointer"
            });

            // Empty cells before and after the month
            if (dayNumber < 1 || dayNumber > totalDays) {

                cell.style.background = "#fbfcfd";
                calendarGrid.appendChild(cell);
                continue;
            }

            const dateKey = getDateKey(year, month, dayNumber);

            const dateNumber = document.createElement("div");
            dateNumber.textContent = dayNumber;

            Object.assign(dateNumber.style, {
                width: "28px",
                height: "28px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                borderRadius: "50%",
                fontSize: "13px",
                color: "#344054"
            });

            const isToday =
                dateKey === getDateKey(
                    todayDate.getFullYear(),
                    todayDate.getMonth(),
                    todayDate.getDate()
                );

            if (isToday) {

                Object.assign(dateNumber.style, {
                    background: "#4169e1",
                    color: "#ffffff",
                    fontWeight: "600"
                });
            }

            cell.appendChild(dateNumber);

            // Find tasks due on this date
            const dayTasks = tasks.filter(function (task) {
                return task.dueDate === dateKey;
            });

            dayTasks.forEach(function (task) {

                const taskLabel = document.createElement("div");

                taskLabel.textContent = task.title;

                const isCompleted = task.status === "Completed";

                Object.assign(taskLabel.style, {
                    marginTop: "3px",
                    padding: "3px 5px",
                    borderRadius: "5px",
                    fontSize: "10px",
                    lineHeight: "1.3",
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    background: isCompleted ? "#e8f7f1" : "#fff4df",
                    color: isCompleted ? "#16845f" : "#b98524",
                    cursor: "pointer"
                });

                taskLabel.title = task.title;

                taskLabel.addEventListener("click", function (event) {

                    event.stopPropagation();

                    if (typeof editTask === "function") {
                        editTask(task.id);
                    }
                });

                cell.appendChild(taskLabel);
            });

            // Clicking an empty date opens the create task modal
            cell.addEventListener("click", function () {

                openTaskModal("To Do");

                taskDueDateInput.value = dateKey;

            });

            calendarGrid.appendChild(cell);
        }
    }

    // Month navigation
    previousButton.addEventListener("click", function () {

        calendarDate.setMonth(calendarDate.getMonth() - 1);

        renderCalendar();
    });

    nextButton.addEventListener("click", function () {

        calendarDate.setMonth(calendarDate.getMonth() + 1);

        renderCalendar();
    });

    todayButton.addEventListener("click", function () {

        calendarDate = new Date();
        calendarDate.setDate(1);

        renderCalendar();
    });

    // Refresh calendar whenever tasks are rendered
    const originalRenderTasks = renderTasks;

    renderTasks = function (...args) {

        originalRenderTasks.apply(this, args);

        renderCalendar();
    };

    // Calendar sidebar navigation
    const calendarNavLink = document.querySelector(
        '.nav-link[href="#calendar"]'
    );

    if (calendarNavLink) {

        calendarNavLink.addEventListener("click", function () {

            setTimeout(function () {

                calendarSection.scrollIntoView({
                    behavior: "smooth",
                    block: "start"
                });

            }, 100);
        });
    }

    // Initial calendar render
    renderCalendar();

})();



// ==========================================
// TASKFLOW - STAGE 4: ANALYTICS DASHBOARD
// ==========================================

(function initializeTaskflowAnalytics() {

    // Create analytics section
    const analyticsSection = document.createElement("section");

    analyticsSection.id = "analyticsDashboard";

    Object.assign(analyticsSection.style, {
        marginTop: "24px",
        padding: "20px",
        background: "#ffffff",
        border: "1px solid #e8ebf0",
        borderRadius: "14px",
        width: "100%",
        boxSizing: "border-box"
    });

    // Section heading
    const headingArea = document.createElement("div");

    headingArea.style.marginBottom = "20px";

    const heading = document.createElement("h2");
    heading.textContent = "Analytics Dashboard";

    Object.assign(heading.style, {
        margin: "0 0 5px",
        fontSize: "22px",
        fontWeight: "700",
        color: "#202b3c"
    });

    const subtitle = document.createElement("p");
    subtitle.textContent = "Understand your task progress and productivity.";

    Object.assign(subtitle.style, {
        margin: "0",
        fontSize: "14px",
        color: "#8993a3"
    });

    headingArea.append(heading, subtitle);

    // Summary cards container
    const summaryGrid = document.createElement("div");

    Object.assign(summaryGrid.style, {
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
        gap: "14px",
        marginBottom: "20px"
    });

    // Create summary card
    function createSummaryCard(label, value, description) {

        const card = document.createElement("div");

        Object.assign(card.style, {
            padding: "16px",
            border: "1px solid #e8ebf0",
            borderRadius: "11px",
            background: "#ffffff",
            minWidth: "0"
        });

        const labelElement = document.createElement("p");
        labelElement.textContent = label;

        Object.assign(labelElement.style, {
            margin: "0 0 10px",
            fontSize: "12px",
            fontWeight: "600",
            color: "#8993a3",
            textTransform: "uppercase"
        });

        const valueElement = document.createElement("h2");
        valueElement.textContent = "0";

        Object.assign(valueElement.style, {
            margin: "0 0 5px",
            fontSize: "27px",
            color: "#202b3c",
            fontWeight: "700"
        });

        const descriptionElement = document.createElement("p");
        descriptionElement.textContent = description;

        Object.assign(descriptionElement.style, {
            margin: "0",
            fontSize: "12px",
            color: "#8993a3"
        });

        card.append(
            labelElement,
            valueElement,
            descriptionElement
        );

        return {
            card,
            valueElement
        };
    }

    const totalCard = createSummaryCard(
        "Total Tasks",
        "0",
        "All workspace tasks"
    );

    const completedCard = createSummaryCard(
        "Completed",
        "0",
        "Successfully finished"
    );

    const pendingCard = createSummaryCard(
        "Pending",
        "0",
        "Tasks waiting to start"
    );

    const overdueCard = createSummaryCard(
        "Overdue",
        "0",
        "Past their due date"
    );

    summaryGrid.append(
        totalCard.card,
        completedCard.card,
        pendingCard.card,
        overdueCard.card
    );

    // Analysis panels
    const analysisGrid = document.createElement("div");

    Object.assign(analysisGrid.style, {
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
        gap: "16px"
    });

    function createAnalysisPanel(titleText) {

        const panel = document.createElement("div");

        Object.assign(panel.style, {
            padding: "18px",
            border: "1px solid #e8ebf0",
            borderRadius: "11px",
            background: "#ffffff",
            minWidth: "0"
        });

        const title = document.createElement("h3");
        title.textContent = titleText;

        Object.assign(title.style, {
            margin: "0 0 18px",
            fontSize: "15px",
            fontWeight: "700",
            color: "#344054"
        });

        const content = document.createElement("div");

        panel.append(title, content);

        return {
            panel,
            content
        };
    }

    const statusPanel = createAnalysisPanel("Task Status");
    const categoryPanel = createAnalysisPanel("Category Breakdown");
    const priorityPanel = createAnalysisPanel("Priority Breakdown");

    analysisGrid.append(
        statusPanel.panel,
        categoryPanel.panel,
        priorityPanel.panel
    );

    analyticsSection.append(
        headingArea,
        summaryGrid,
        analysisGrid
    );

    // Insert analytics after existing statistics
    const statisticsSection = document.querySelector(".stats-grid");

    if (statisticsSection) {
        statisticsSection.insertAdjacentElement(
            "afterend",
            analyticsSection
        );
    } else {
        document.querySelector("main").appendChild(analyticsSection);
    }

    // Create progress bar row
    function createProgressRow(label, count, total, color) {

        const row = document.createElement("div");

        row.style.marginBottom = "16px";

        const top = document.createElement("div");

        Object.assign(top.style, {
            display: "flex",
            justifyContent: "space-between",
            gap: "10px",
            marginBottom: "7px",
            fontSize: "13px"
        });

        const name = document.createElement("span");
        name.textContent = label;

        Object.assign(name.style, {
            color: "#667085",
            fontWeight: "500"
        });

        const value = document.createElement("strong");
        value.textContent = String(count);

        value.style.color = "#344054";

        top.append(name, value);

        const track = document.createElement("div");

        Object.assign(track.style, {
            height: "7px",
            width: "100%",
            background: "#edf0f5",
            borderRadius: "20px",
            overflow: "hidden"
        });

        const fill = document.createElement("div");

        const percentage = total > 0
            ? (count / total) * 100
            : 0;

        Object.assign(fill.style, {
            height: "100%",
            width: percentage + "%",
            background: color,
            borderRadius: "20px",
            transition: "width 0.3s ease"
        });

        track.appendChild(fill);
        row.append(top, track);

        return row;
    }

    // Display empty message
    function showEmptyMessage(container) {

        const message = document.createElement("p");

        message.textContent = "No task data available yet.";

        Object.assign(message.style, {
            fontSize: "13px",
            color: "#8993a3",
            margin: "0"
        });

        container.appendChild(message);
    }

    // Get today's date in local timezone
    function getTodayKey() {

        const date = new Date();

        return [
            date.getFullYear(),
            String(date.getMonth() + 1).padStart(2, "0"),
            String(date.getDate()).padStart(2, "0")
        ].join("-");
    }

    // Update analytics using current tasks
    function renderAnalytics() {

        const total = tasks.length;

        const completed = tasks.filter(
            task => task.status === "Completed"
        ).length;

        const pending = tasks.filter(
            task => task.status === "To Do"
        ).length;

        const today = getTodayKey();

        const overdue = tasks.filter(function (task) {

            return task.dueDate &&
                task.dueDate < today &&
                task.status !== "Completed";

        }).length;

        // Update summary cards
        totalCard.valueElement.textContent = total;
        completedCard.valueElement.textContent = completed;
        pendingCard.valueElement.textContent = pending;
        overdueCard.valueElement.textContent = overdue;

        // Reset panel contents
        statusPanel.content.replaceChildren();
        categoryPanel.content.replaceChildren();
        priorityPanel.content.replaceChildren();

        if (total === 0) {

            showEmptyMessage(statusPanel.content);
            showEmptyMessage(categoryPanel.content);
            showEmptyMessage(priorityPanel.content);

            return;
        }

        // Status analysis
        const statusData = [
            {
                label: "To Do",
                count: pending,
                color: "#e5a12b"
            },
            {
                label: "In Progress",
                count: tasks.filter(
                    task => task.status === "In Progress"
                ).length,
                color: "#4169e1"
            },
            {
                label: "Completed",
                count: completed,
                color: "#16a078"
            }
        ];

        statusData.forEach(function (item) {

            statusPanel.content.appendChild(
                createProgressRow(
                    item.label,
                    item.count,
                    total,
                    item.color
                )
            );
        });

        // Category analysis
        const categoryCounts = {};

        tasks.forEach(function (task) {

            const category = task.category || "Uncategorized";

            categoryCounts[category] =
                (categoryCounts[category] || 0) + 1;
        });

        Object.entries(categoryCounts).forEach(
            function ([category, count]) {

                categoryPanel.content.appendChild(
                    createProgressRow(
                        category,
                        count,
                        total,
                        "#4169e1"
                    )
                );
            }
        );

        // Priority analysis
        const priorityData = [
            {
                label: "Urgent",
                color: "#dc5555"
            },
            {
                label: "High",
                color: "#e58b45"
            },
            {
                label: "Medium",
                color: "#4169e1"
            },
            {
                label: "Low",
                color: "#16a078"
            }
        ];

        priorityData.forEach(function (item) {

            const count = tasks.filter(
                task => task.priority === item.label
            ).length;

            priorityPanel.content.appendChild(
                createProgressRow(
                    item.label,
                    count,
                    total,
                    item.color
                )
            );
        });
    }

    // Refresh analytics whenever tasks are rendered
    const previousRenderTasks = renderTasks;

    renderTasks = function (...args) {

        previousRenderTasks.apply(this, args);

        renderAnalytics();
    };

    // Analytics sidebar navigation
    const analyticsNavLink = document.querySelector(
        '.nav-link[href="#analytics"]'
    );

    if (analyticsNavLink) {

        analyticsNavLink.addEventListener("click", function () {

            setTimeout(function () {

                analyticsSection.scrollIntoView({
                    behavior: "smooth",
                    block: "start"
                });

            }, 100);
        });
    }

    // Initial render
    renderAnalytics();

})();





(function initializeTaskflowSettings() {

    if (document.getElementById("taskflowSettings")) return;

    // ======================================
    // 1. SETTINGS SECTION
    // ======================================

    const settingsSection = document.createElement("section");
    settingsSection.id = "taskflowSettings";

    Object.assign(settingsSection.style, {
        marginTop: "24px",
        marginBottom: "24px",
        padding: "20px",
        background: "#ffffff",
        border: "1px solid #e8ebf0",
        borderRadius: "14px",
        width: "100%",
        boxSizing: "border-box"
    });

    const heading = document.createElement("h2");
    heading.textContent = "Settings & Data Management";

    Object.assign(heading.style, {
        margin: "0 0 6px",
        fontSize: "22px",
        fontWeight: "700",
        color: "#202b3c"
    });

    const subtitle = document.createElement("p");
    subtitle.textContent =
        "Manage your workspace information and task data.";

    Object.assign(subtitle.style, {
        margin: "0 0 22px",
        fontSize: "14px",
        color: "#8993a3"
    });

    // ======================================
    // 2. REUSABLE PANEL
    // ======================================

    function createPanel(titleText, descriptionText) {

        const panel = document.createElement("div");

        Object.assign(panel.style, {
            padding: "18px",
            border: "1px solid #e8ebf0",
            borderRadius: "11px",
            marginBottom: "16px",
            background: "#ffffff"
        });

        const title = document.createElement("h3");
        title.textContent = titleText;

        Object.assign(title.style, {
            margin: "0 0 6px",
            fontSize: "16px",
            color: "#344054"
        });

        const description = document.createElement("p");
        description.textContent = descriptionText;

        Object.assign(description.style, {
            margin: "0 0 16px",
            fontSize: "13px",
            color: "#8993a3"
        });

        panel.append(title, description);

        return panel;
    }

    // ======================================
    // 3. WORKSPACE INFORMATION
    // ======================================

    const workspacePanel = createPanel(
        "Workspace Information",
        "Overview of your current TASKFLOW workspace."
    );

    const workspaceGrid = document.createElement("div");

    Object.assign(workspaceGrid.style, {
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
        gap: "12px"
    });

    function createInfoItem(labelText) {

        const item = document.createElement("div");

        Object.assign(item.style, {
            padding: "13px",
            background: "#f8f9fb",
            borderRadius: "9px"
        });

        const label = document.createElement("p");
        label.textContent = labelText;

        Object.assign(label.style, {
            margin: "0 0 7px",
            fontSize: "12px",
            color: "#8993a3"
        });

        const value = document.createElement("strong");
        value.textContent = "0";

        Object.assign(value.style, {
            fontSize: "20px",
            color: "#202b3c"
        });

        item.append(label, value);

        return { item, value };
    }

    const totalInfo = createInfoItem("Total Tasks");
    const completedInfo = createInfoItem("Completed Tasks");
    const pendingInfo = createInfoItem("Pending Tasks");
    const storageInfo = createInfoItem("Storage Used");

    workspaceGrid.append(
        totalInfo.item,
        completedInfo.item,
        pendingInfo.item,
        storageInfo.item
    );

    workspacePanel.appendChild(workspaceGrid);

    // ======================================
    // 4. DATA MANAGEMENT
    // ======================================

    const dataPanel = createPanel(
        "Data Management",
        "Export, import or manage your saved task data."
    );

    const buttonContainer = document.createElement("div");

    Object.assign(buttonContainer.style, {
        display: "flex",
        flexWrap: "wrap",
        gap: "10px"
    });

    function createActionButton(label, background, color) {

        const button = document.createElement("button");

        button.type = "button";
        button.textContent = label;

        Object.assign(button.style, {
            padding: "10px 16px",
            border: "1px solid #e6e9ef",
            borderRadius: "8px",
            background: background,
            color: color,
            fontSize: "13px",
            fontWeight: "600",
            cursor: "pointer"
        });

        return button;
    }

    const exportButton = createActionButton(
        "Export Tasks",
        "#4169e1",
        "#ffffff"
    );

    const importButton = createActionButton(
        "Import Tasks",
        "#f8f9fb",
        "#344054"
    );

    const clearButton = createActionButton(
        "Clear All Tasks",
        "#fff1f1",
        "#d64545"
    );

    buttonContainer.append(
        exportButton,
        importButton,
        clearButton
    );

    dataPanel.appendChild(buttonContainer);

    const fileInput = document.createElement("input");
    fileInput.type = "file";
    fileInput.accept = ".json,application/json";
    fileInput.style.display = "none";

    const feedback = document.createElement("p");

    Object.assign(feedback.style, {
        margin: "14px 0 0",
        fontSize: "13px",
        minHeight: "18px",
        color: "#667085"
    });

    function showFeedback(message, success) {
        feedback.textContent = message;
        feedback.style.color = success ? "#16845f" : "#d64545";
    }

    settingsSection.append(
        heading,
        subtitle,
        workspacePanel,
        dataPanel,
        fileInput,
        feedback
    );

    // Insert settings before footer
    const footer = document.querySelector(".footer");

    if (footer) {
        footer.parentNode.insertBefore(settingsSection, footer);
    } else {
        document.querySelector("main").appendChild(settingsSection);
    }

    // ======================================
    // 5. WORKSPACE INFORMATION UPDATE
    // ======================================

    function updateWorkspaceInformation() {

        totalInfo.value.textContent = tasks.length;

        completedInfo.value.textContent = tasks.filter(
            task => task.status === "Completed"
        ).length;

        pendingInfo.value.textContent = tasks.filter(
            task => task.status === "To Do"
        ).length;

        try {

            let storageBytes = 0;

            for (let i = 0; i < localStorage.length; i++) {
                const key = localStorage.key(i);
                const value = localStorage.getItem(key) || "";

                storageBytes += (key.length + value.length) * 2;
            }

            storageInfo.value.textContent =
                storageBytes < 1024
                    ? storageBytes + " B"
                    : (storageBytes / 1024).toFixed(2) + " KB";

        } catch (error) {
            storageInfo.value.textContent = "Unavailable";
        }
    }

    // ======================================
    // 6. EXPORT TASKS
    // ======================================

    exportButton.addEventListener("click", function () {

        try {

            const backupData = {
                app: "TASKFLOW",
                version: 1,
                exportedAt: new Date().toISOString(),
                tasks: tasks
            };

            const blob = new Blob(
                [JSON.stringify(backupData, null, 2)],
                { type: "application/json" }
            );

            const downloadUrl = URL.createObjectURL(blob);
            const downloadLink = document.createElement("a");

            downloadLink.href = downloadUrl;
            downloadLink.download =
                "taskflow-backup-" +
                new Date().toISOString().slice(0, 10) +
                ".json";

            document.body.appendChild(downloadLink);
            downloadLink.click();
            downloadLink.remove();

            URL.revokeObjectURL(downloadUrl);

            showFeedback("Tasks exported successfully.", true);

        } catch (error) {

            console.error("Export error:", error);
            showFeedback("Unable to export tasks.", false);
        }
    });

    // ======================================
    // 7. IMPORT VALIDATION
    // ======================================

    function validateImportedTasks(data) {

        if (
            !data ||
            typeof data !== "object" ||
            data.app !== "TASKFLOW" ||
            data.version !== 1 ||
            !Array.isArray(data.tasks)
        ) {
            throw new Error("Invalid TASKFLOW backup file.");
        }

        if (data.tasks.length > 10000) {
            throw new Error("Backup contains too many tasks.");
        }

        const validStatuses = [
            "To Do",
            "In Progress",
            "Completed"
        ];

        const validPriorities = [
            "Low",
            "Medium",
            "High",
            "Urgent"
        ];

        const validCategories = [
            "Personal",
            "College",
            "Learning",
            "Project",
            "Work"
        ];

        return data.tasks.map(function (task, index) {

            const taskNumber = index + 1;

            if (
                !task ||
                typeof task !== "object" ||
                Array.isArray(task)
            ) {
                throw new Error(
                    "Invalid task object at position " + taskNumber
                );
            }

            const title =
                typeof task.title === "string"
                    ? task.title.trim()
                    : "";

            if (!title || title.length > 200) {
                throw new Error(
                    "Invalid title in task " + taskNumber
                );
            }

            const description =
                typeof task.description === "string"
                    ? task.description
                    : "";

            if (description.length > 5000) {
                throw new Error(
                    "Description too long in task " + taskNumber
                );
            }

            const category = validCategories.includes(task.category)
                ? task.category
                : "Personal";

            const priority = validPriorities.includes(task.priority)
                ? task.priority
                : "Medium";

            const status = validStatuses.includes(task.status)
                ? task.status
                : "To Do";

            // TIMEZONE-SAFE DUE DATE VALIDATION
            let dueDate = "";

            if (
                typeof task.dueDate === "string" &&
                task.dueDate.trim() !== ""
            ) {

                const dateValue = task.dueDate.trim();

                const dateMatch = dateValue.match(
                    /^(\d{4})-(\d{2})-(\d{2})$/
                );

                if (!dateMatch) {
                    throw new Error(
                        "Invalid due date in task " + taskNumber
                    );
                }

                const year = Number(dateMatch[1]);
                const month = Number(dateMatch[2]);
                const day = Number(dateMatch[3]);

                const checkedDate = new Date(
                    Date.UTC(year, month - 1, day)
                );

                if (
                    checkedDate.getUTCFullYear() !== year ||
                    checkedDate.getUTCMonth() !== month - 1 ||
                    checkedDate.getUTCDate() !== day
                ) {
                    throw new Error(
                        "Invalid due date in task " + taskNumber
                    );
                }

                dueDate = dateValue;
            }

            const dateLabel =
                typeof task.dateLabel === "string"
                    ? task.dateLabel.slice(0, 100)
                    : "";

            return {
                id: createTaskId(),
                title: title,
                description: description,
                category: category,
                priority: priority,
                dueDate: dueDate,
                dateLabel: dateLabel,
                status: status,
                createdAt: new Date().toISOString()
            };
        });
    }

    // ======================================
    // 8. IMPORT TASKS
    // ======================================

    importButton.addEventListener("click", function () {
        fileInput.value = "";
        fileInput.click();
    });

    fileInput.addEventListener("change", async function () {

        const file = fileInput.files[0];

        if (!file) return;

        if (!file.name.toLowerCase().endsWith(".json")) {
            showFeedback("Please select a JSON backup file.", false);
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            showFeedback("File size must be below 5 MB.", false);
            return;
        }

        try {

            const fileText = await file.text();

            let parsedData;

            try {
                parsedData = JSON.parse(fileText);
            } catch (error) {
                throw new Error("The selected file contains invalid JSON.");
            }

            const importedTasks = validateImportedTasks(parsedData);

            const shouldImport = confirm(
                "Importing will replace your current tasks.\n\n" +
                "Tasks in backup: " + importedTasks.length +
                "\nCurrent tasks: " + tasks.length +
                "\n\nDo you want to continue?"
            );

            if (!shouldImport) {
                showFeedback("Import cancelled. Existing tasks were not changed.", true);
                return;
            }

            const previousTasks = tasks;

            tasks = importedTasks;

            try {
                saveTasks();
            } catch (saveError) {
                tasks = previousTasks;
                throw new Error(
                    "Could not save imported tasks. Existing data was restored."
                );
            }

            renderTasks(searchInput.value);
            updateWorkspaceInformation();

            showFeedback(
                "Successfully imported " + importedTasks.length + " tasks.",
                true
            );

        } catch (error) {

            console.error("Import error:", error);

            showFeedback(
                "Import failed: " + error.message,
                false
            );
        }
    });

    // ======================================
    // 9. CLEAR ALL TASKS
    // ======================================

    clearButton.addEventListener("click", function () {

        if (tasks.length === 0) {
            showFeedback("There are no tasks to clear.", false);
            return;
        }

        const shouldClear = confirm(
            "WARNING: This will permanently remove all tasks.\n\n" +
            "Export a backup before continuing.\n\n" +
            "Are you sure you want to clear all tasks?"
        );

        if (!shouldClear) return;

        const previousTasks = tasks;

        tasks = [];

        try {

            saveTasks();
            renderTasks(searchInput.value);
            updateWorkspaceInformation();

            showFeedback("All tasks have been cleared successfully.", true);

        } catch (error) {

            tasks = previousTasks;

            showFeedback(
                "Unable to clear tasks. Previous data restored.",
                false
            );
        }
    });

    // ======================================
    // 10. REFRESH WORKSPACE INFORMATION
    // ======================================

    const previousRenderTasks = renderTasks;

    renderTasks = function (...args) {
        previousRenderTasks.apply(this, args);
        updateWorkspaceInformation();
    };

    // ======================================
    // 11. SETTINGS NAVIGATION
    // ======================================

    const settingsNavLink = document.querySelector(
        '.nav-link[href="#settings"]'
    );

    if (settingsNavLink) {

        settingsNavLink.addEventListener("click", function () {

            setTimeout(function () {
                settingsSection.scrollIntoView({
                    behavior: "smooth",
                    block: "start"
                });
            }, 100);
        });
    }

    // ======================================
    // 12. INITIAL UPDATE
    // ======================================

    updateWorkspaceInformation();

})();



// ==========================================
// TASKFLOW - STAGE 6: COMPLETE NAVIGATION
// Existing stages and UI preserved
// ==========================================

(function initializeTaskflowNavigation() {

    const sidebar = document.getElementById("sidebar");

    const allNavLinks = Array.from(
        document.querySelectorAll(".sidebar-nav .nav-link")
    );

    // Map navigation links to their actual sections.
    const sectionMap = {
        overview: "overview",
        "my-tasks": "board",
        board: "board",
        calendar: "calendar",
        analytics: "analyticsDashboard",
        activity: "activity",
        settings: "taskflowSettings"
    };

    // Get the correct section ID.
    function getTargetId(link) {

        const hash = link.getAttribute("href");

        if (!hash || !hash.startsWith("#")) {
            return null;
        }

        const requestedId = hash.slice(1);

        return sectionMap[requestedId] || requestedId;
    }

    // Update active sidebar link.
    function setActiveLink(selectedLink) {

        allNavLinks.forEach(function (link) {

            const isActive = link === selectedLink;

            link.classList.toggle("active", isActive);

            if (isActive) {
                link.setAttribute("aria-current", "page");
            } else {
                link.removeAttribute("aria-current");
            }

        });

    }

    // Scroll to the selected section.
    function scrollToSection(targetId) {

        const target = document.getElementById(targetId);

        if (!target) {

            console.warn(
                "TASKFLOW navigation target not found:",
                targetId
            );

            return false;
        }

        target.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });

        return true;
    }

    // Handle sidebar navigation.
    allNavLinks.forEach(function (link) {

        link.addEventListener("click", function (event) {

            const targetId = getTargetId(link);

            if (!targetId) return;

            event.preventDefault();

            const didScroll = scrollToSection(targetId);

            if (didScroll) {
                setActiveLink(link);
            }

            // Close sidebar on mobile.
            if (sidebar) {
                sidebar.classList.remove("sidebar-open");
            }

        });

    });

    // Add spacing when scrolling to sections.
    Object.values(sectionMap).forEach(function (sectionId) {

        const section = document.getElementById(sectionId);

        if (section) {
            section.style.scrollMarginTop = "20px";
        }

    });

    // Sync active link when URL hash changes.
    function syncNavigationFromHash() {

        const currentHash = window.location.hash.slice(1);

        if (!currentHash) return;

        const selectedLink = allNavLinks.find(function (link) {

            return link.getAttribute("href") === "#" + currentHash;

        });

        if (selectedLink) {
            setActiveLink(selectedLink);
        }

    }

    window.addEventListener(
        "hashchange",
        syncNavigationFromHash
    );

    // Set initial active navigation.
    const initialActiveLink =
        allNavLinks.find(link => link.classList.contains("active")) ||
        allNavLinks.find(link => link.getAttribute("href") === "#overview");

    if (initialActiveLink) {
        setActiveLink(initialActiveLink);
    }

})();



// ==========================================
// TASKFLOW - STAGE 7: ADVANCED DATE FILTERS
// Existing search and filters preserved
// ==========================================

(function initializeAdvancedDateFilters() {

    let dueDateFilter = "All";
    let customStartDate = "";
    let customEndDate = "";

    // Get today's date in local YYYY-MM-DD format.
    function getTodayDateKey() {
        const today = new Date();

        const year = today.getFullYear();
        const month = String(today.getMonth() + 1).padStart(2, "0");
        const day = String(today.getDate()).padStart(2, "0");

        return `${year}-${month}-${day}`;
    }

    // Get date after a specified number of days.
    function getFutureDateKey(days) {
        const date = new Date();

        date.setHours(0, 0, 0, 0);
        date.setDate(date.getDate() + days);

        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, "0");
        const day = String(date.getDate()).padStart(2, "0");

        return `${year}-${month}-${day}`;
    }

    // Preserve existing filters and add due-date filtering.
    const previousGetFilteredTasks = getFilteredTasks;

    getFilteredTasks = function (searchTerm = "") {

        const existingResults = previousGetFilteredTasks(searchTerm);

        const today = getTodayDateKey();
        const nextSevenDays = getFutureDateKey(7);

        return existingResults.filter(function (task) {

            const dueDate = task.dueDate || "";

            if (dueDateFilter === "All") {
                return true;
            }

            if (dueDateFilter === "Overdue") {
                return (
                    dueDate !== "" &&
                    dueDate < today &&
                    task.status !== "Completed"
                );
            }

            if (dueDateFilter === "Today") {
                return dueDate === today;
            }

            if (dueDateFilter === "Next7Days") {
                return (
                    dueDate !== "" &&
                    dueDate >= today &&
                    dueDate <= nextSevenDays &&
                    task.status !== "Completed"
                );
            }

            if (dueDateFilter === "NoDate") {
                return dueDate === "";
            }

            if (dueDateFilter === "Custom") {

                if (!dueDate) return false;

                if (customStartDate && dueDate < customStartDate) {
                    return false;
                }

                if (customEndDate && dueDate > customEndDate) {
                    return false;
                }

                return true;
            }

            return true;
        });
    };

    // Extend the existing filter panel.
    const previousCreateFilterPanel = createFilterPanel;

    createFilterPanel = function () {

        const panel = previousCreateFilterPanel();

        const divider = document.createElement("hr");

        Object.assign(divider.style, {
            border: "none",
            borderTop: "1px solid #e9edf4",
            margin: "14px 0"
        });

        const heading = document.createElement("strong");

        heading.textContent = "Due Date";

        Object.assign(heading.style, {
            display: "block",
            fontSize: "13px",
            marginBottom: "9px",
            color: "#172033"
        });

        const dateSelect = document.createElement("select");

        Object.assign(dateSelect.style, {
            width: "100%",
            padding: "8px",
            border: "1px solid #e9edf4",
            borderRadius: "6px",
            fontSize: "13px",
            marginBottom: "10px",
            background: "#ffffff"
        });

        const dateOptions = [
            ["All", "All due dates"],
            ["Overdue", "Overdue tasks"],
            ["Today", "Due today"],
            ["Next7Days", "Next 7 days"],
            ["NoDate", "No due date"],
            ["Custom", "Custom date range"]
        ];

        dateOptions.forEach(function (item) {

            const option = document.createElement("option");

            option.value = item[0];
            option.textContent = item[1];

            dateSelect.appendChild(option);
        });

        dateSelect.value = dueDateFilter;

        const customRange = document.createElement("div");

        Object.assign(customRange.style, {
            display: "none",
            gap: "8px",
            flexDirection: "column",
            marginBottom: "10px"
        });

        const startDate = document.createElement("input");
        startDate.type = "date";
        startDate.value = customStartDate;
        startDate.setAttribute("aria-label", "Start due date");

        const endDate = document.createElement("input");
        endDate.type = "date";
        endDate.value = customEndDate;
        endDate.setAttribute("aria-label", "End due date");

        [startDate, endDate].forEach(function (input) {

            Object.assign(input.style, {
                width: "100%",
                padding: "7px",
                border: "1px solid #e9edf4",
                borderRadius: "6px",
                fontSize: "12px",
                boxSizing: "border-box"
            });

        });

        function updateCustomRangeVisibility() {

            customRange.style.display =
                dueDateFilter === "Custom" ? "flex" : "none";
        }

        dateSelect.addEventListener("change", function () {

            dueDateFilter = dateSelect.value;

            updateCustomRangeVisibility();

            renderTasks(searchInput.value);
        });

        startDate.addEventListener("change", function () {

            customStartDate = startDate.value;

            renderTasks(searchInput.value);
        });

        endDate.addEventListener("change", function () {

            customEndDate = endDate.value;

            renderTasks(searchInput.value);
        });

        customRange.append(startDate, endDate);

        updateCustomRangeVisibility();

        panel.append(
            divider,
            heading,
            dateSelect,
            customRange
        );

        // Reset advanced filters with existing Clear Filters button.
        const clearButton = Array.from(
            panel.querySelectorAll("button")
        ).find(function (button) {
            return button.textContent.trim() === "Clear filters";
        });

        if (clearButton) {

            clearButton.addEventListener("click", function () {

                dueDateFilter = "All";
                customStartDate = "";
                customEndDate = "";

            });

        }

        return panel;
    };

    // Initial render with all existing filters.
    renderTasks(searchInput.value);

})();

// ==========================================
// END OF STAGE 7
// ==========================================



// ==========================================
// TASKFLOW - STAGE 8: SMART DEADLINE ALERTS
// Feature 1: Overdue, Today & Upcoming Tasks
// ==========================================

(function initializeSmartDeadlineAlerts() {

    // Prevent duplicate initialization.
    if (document.getElementById("deadlineAlerts")) return;

    // ======================================
    // 1. CREATE ALERT SECTION
    // ======================================

    const alertSection = document.createElement("section");
    alertSection.id = "deadlineAlerts";

    Object.assign(alertSection.style, {
        margin: "24px 0",
        padding: "20px",
        background: "#ffffff",
        border: "1px solid #e8ebf0",
        borderRadius: "14px",
        width: "100%",
        boxSizing: "border-box"
    });

    const heading = document.createElement("h2");
    heading.textContent = "Smart Deadline Alerts";

    Object.assign(heading.style, {
        margin: "0 0 5px",
        fontSize: "20px",
        fontWeight: "700",
        color: "#202b3c"
    });

    const subtitle = document.createElement("p");
    subtitle.textContent =
        "Stay informed about overdue and upcoming tasks.";

    Object.assign(subtitle.style, {
        margin: "0 0 18px",
        fontSize: "13px",
        color: "#8993a3"
    });

    const summary = document.createElement("div");

    Object.assign(summary.style, {
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(120px, 1fr))",
        gap: "12px",
        marginBottom: "18px"
    });

    const alertList = document.createElement("div");

    Object.assign(alertList.style, {
        display: "flex",
        flexDirection: "column",
        gap: "10px"
    });

    alertSection.append(
        heading,
        subtitle,
        summary,
        alertList
    );

    // Place the alerts below the dashboard statistics.
    const statsGrid = document.querySelector(".stats-grid");
    const boardSection = document.querySelector(".bottom-grid");

    if (statsGrid) {
        statsGrid.insertAdjacentElement("afterend", alertSection);
    } else if (boardSection) {
        boardSection.insertAdjacentElement("beforebegin", alertSection);
    } else {
        document.body.appendChild(alertSection);
    }

    // ======================================
    // 2. DATE HELPERS
    // ======================================

    function getDateKey(date) {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, "0");
        const day = String(date.getDate()).padStart(2, "0");

        return `${year}-${month}-${day}`;
    }

    function getTodayKey() {
        return getDateKey(new Date());
    }

    function getThreeDaysLaterKey() {
        const date = new Date();
        date.setDate(date.getDate() + 3);

        return getDateKey(date);
    }

    function formatAlertDate(dateKey) {
        const date = new Date(dateKey + "T00:00:00");

        return date.toLocaleDateString("en-US", {
            month: "short",
            day: "numeric"
        });
    }

    // ======================================
    // 3. CREATE SUMMARY CARDS
    // ======================================

    function createSummaryCard(label, count, color) {

        const card = document.createElement("div");

        Object.assign(card.style, {
            padding: "14px",
            border: "1px solid #e8ebf0",
            borderRadius: "10px",
            background: "#ffffff"
        });

        const labelElement = document.createElement("p");
        labelElement.textContent = label;

        Object.assign(labelElement.style, {
            margin: "0 0 8px",
            fontSize: "12px",
            color: "#8993a3"
        });

        const countElement = document.createElement("h3");
        countElement.textContent = String(count);

        Object.assign(countElement.style, {
            margin: "0",
            fontSize: "24px",
            fontWeight: "700",
            color: color
        });

        card.append(labelElement, countElement);

        return card;
    }

    // ======================================
    // 4. CREATE INDIVIDUAL ALERT
    // ======================================

    function createAlertItem(task, type) {

        const item = document.createElement("div");

        const styles = {
            overdue: {
                background: "#fff5f5",
                border: "#f2caca",
                color: "#c0392b",
                label: "OVERDUE"
            },
            today: {
                background: "#fff9ed",
                border: "#f2dfb8",
                color: "#a66b12",
                label: "DUE TODAY"
            },
            upcoming: {
                background: "#f3f7ff",
                border: "#d9e4fb",
                color: "#315eea",
                label: "UPCOMING"
            }
        };

        const style = styles[type];

        Object.assign(item.style, {
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "12px",
            padding: "12px",
            border: `1px solid ${style.border}`,
            borderRadius: "9px",
            background: style.background,
            cursor: "pointer"
        });

        const details = document.createElement("div");

        const title = document.createElement("strong");
        title.textContent = task.title;

        Object.assign(title.style, {
            display: "block",
            fontSize: "13px",
            color: "#263244",
            marginBottom: "5px"
        });

        const date = document.createElement("span");
        date.textContent = "Due: " + formatAlertDate(task.dueDate);

        Object.assign(date.style, {
            fontSize: "12px",
            color: "#8993a3"
        });

        details.append(title, date);

        const badge = document.createElement("span");
        badge.textContent = style.label;

        Object.assign(badge.style, {
            fontSize: "10px",
            fontWeight: "700",
            color: style.color,
            whiteSpace: "nowrap"
        });

        item.append(details, badge);

        item.addEventListener("click", function () {
            openTaskModal(task.status, task.id);
        });

        return item;
    }

    // ======================================
    // 5. UPDATE DEADLINE ALERTS
    // ======================================

    function updateDeadlineAlerts() {

        const today = getTodayKey();
        const threeDaysLater = getThreeDaysLaterKey();

        const activeTasks = tasks.filter(function (task) {
            return (
                task.status !== "Completed" &&
                task.dueDate
            );
        });

        const overdueTasks = activeTasks.filter(function (task) {
            return task.dueDate < today;
        });

        const todayTasks = activeTasks.filter(function (task) {
            return task.dueDate === today;
        });

        const upcomingTasks = activeTasks.filter(function (task) {
            return (
                task.dueDate > today &&
                task.dueDate <= threeDaysLater
            );
        });

        // Summary cards
        summary.replaceChildren(
            createSummaryCard(
                "Overdue",
                overdueTasks.length,
                "#c0392b"
            ),
            createSummaryCard(
                "Due Today",
                todayTasks.length,
                "#a66b12"
            ),
            createSummaryCard(
                "Next 3 Days",
                upcomingTasks.length,
                "#315eea"
            )
        );

        // Alert list
        alertList.replaceChildren();

        const allAlerts = [
            ...overdueTasks.map(task => ({
                task: task,
                type: "overdue"
            })),
            ...todayTasks.map(task => ({
                task: task,
                type: "today"
            })),
            ...upcomingTasks.map(task => ({
                task: task,
                type: "upcoming"
            }))
        ];

        allAlerts.sort(function (a, b) {
            return a.task.dueDate.localeCompare(b.task.dueDate);
        });

        if (allAlerts.length === 0) {

            const emptyMessage = document.createElement("p");

            emptyMessage.textContent =
                "You're all caught up! No urgent or upcoming deadlines.";

            Object.assign(emptyMessage.style, {
                margin: "0",
                padding: "16px",
                textAlign: "center",
                color: "#16845f",
                fontSize: "13px",
                background: "#f0faf5",
                borderRadius: "9px"
            });

            alertList.appendChild(emptyMessage);

            return;
        }

        allAlerts.forEach(function (alert) {
            alertList.appendChild(
                createAlertItem(alert.task, alert.type)
            );
        });
    }

    // ======================================
    // 6. REFRESH ALERTS WHEN TASKS CHANGE
    // ======================================

    const previousRenderTasks = renderTasks;

    renderTasks = function (...args) {
        previousRenderTasks.apply(this, args);
        updateDeadlineAlerts();
    };

    // Initial update
    updateDeadlineAlerts();

})();



// ==========================================
// TASKFLOW - STAGE 8: TASK PROGRESS TRACKING
// Feature 2: Individual Progress Percentage
// ==========================================

(function initializeTaskProgressTracking() {

    // Prevent duplicate initialization.
    if (window.taskflowProgressInitialized) return;
    window.taskflowProgressInitialized = true;

    // ======================================
    // 1. PRESERVE EXISTING TASK CARD
    // ======================================

    const previousMakeTaskCard = makeTaskCard;

    makeTaskCard = function (task) {

        const card = previousMakeTaskCard(task);

        // Completed tasks always display 100%.
        const progress = task.status === "Completed"
            ? 100
            : Math.min(
                100,
                Math.max(
                    0,
                    Number.isFinite(Number(task.progress))
                        ? Number(task.progress)
                        : 0
                )
            );

        // ======================================
        // 2. PROGRESS CONTAINER
        // ======================================

        const progressSection = document.createElement("div");

        Object.assign(progressSection.style, {
            marginTop: "14px",
            paddingTop: "11px",
            borderTop: "1px solid #edf0f5"
        });

        // Progress heading
        const progressHeader = document.createElement("div");

        Object.assign(progressHeader.style, {
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "8px"
        });

        const progressLabel = document.createElement("span");
        progressLabel.textContent = "Progress";

        Object.assign(progressLabel.style, {
            fontSize: "11px",
            fontWeight: "600",
            color: "#667085"
        });

        const progressValue = document.createElement("strong");
        progressValue.textContent = progress + "%";

        Object.assign(progressValue.style, {
            fontSize: "12px",
            color: "#315eea"
        });

        progressHeader.append(progressLabel, progressValue);

        // ======================================
        // 3. PROGRESS BAR
        // ======================================

        const progressTrack = document.createElement("div");

        Object.assign(progressTrack.style, {
            width: "100%",
            height: "7px",
            background: "#edf0f6",
            borderRadius: "10px",
            overflow: "hidden",
            marginBottom: "9px"
        });

        const progressFill = document.createElement("div");

        Object.assign(progressFill.style, {
            width: progress + "%",
            height: "100%",
            background: progress === 100 ? "#16845f" : "#4169e1",
            borderRadius: "10px",
            transition: "width 0.2s ease"
        });

        progressTrack.appendChild(progressFill);

        // ======================================
        // 4. PROGRESS SLIDER
        // ======================================

        const progressSlider = document.createElement("input");

        progressSlider.type = "range";
        progressSlider.min = "0";
        progressSlider.max = "100";
        progressSlider.step = "5";
        progressSlider.value = String(progress);

        progressSlider.setAttribute(
            "aria-label",
            "Task progress percentage"
        );

        progressSlider.disabled = task.status === "Completed";

        Object.assign(progressSlider.style, {
            width: "100%",
            height: "5px",
            margin: "0",
            cursor: progressSlider.disabled ? "not-allowed" : "pointer",
            accentColor: "#4169e1"
        });

        // Prevent slider clicks from triggering card actions.
        progressSlider.addEventListener("click", function (event) {
            event.stopPropagation();
        });

        progressSlider.addEventListener("input", function () {

            const newProgress = Number(progressSlider.value);

            progressValue.textContent = newProgress + "%";
            progressFill.style.width = newProgress + "%";

            progressFill.style.background =
                newProgress === 100 ? "#16845f" : "#4169e1";
        });

        // Save progress after the user finishes adjusting the slider.
        progressSlider.addEventListener("change", function () {

            const newProgress = Number(progressSlider.value);

            const currentTask = tasks.find(function (item) {
                return item.id === task.id;
            });

            if (!currentTask) return;

            currentTask.progress = newProgress;

            saveTasks();

            renderTasks(searchInput.value);
        });

        progressSection.append(
            progressHeader,
            progressTrack,
            progressSlider
        );

        card.appendChild(progressSection);

        return card;
    };

    // ======================================
    // 5. INITIALIZE EXISTING TASK PROGRESS
    // ======================================

    tasks.forEach(function (task) {

        if (task.status === "Completed") {
            task.progress = 100;
        } else if (
            !Number.isFinite(Number(task.progress)) ||
            task.progress === undefined
        ) {
            task.progress = 0;
        }

    });

    saveTasks();

    // Refresh the task board.
    renderTasks(searchInput.value);

})();



// ==========================================
// TASKFLOW - STAGE 8: PRODUCTIVITY INSIGHTS
// Feature 3: Overall Productivity Overview
// ==========================================

(function initializeProductivityInsights() {

    if (document.getElementById("productivityInsights")) return;

    // ======================================
    // 1. CREATE SECTION
    // ======================================

    const section = document.createElement("section");
    section.id = "productivityInsights";

    Object.assign(section.style, {
        margin: "24px 0",
        padding: "20px",
        background: "#ffffff",
        border: "1px solid #e8ebf0",
        borderRadius: "14px",
        width: "100%",
        boxSizing: "border-box"
    });

    const heading = document.createElement("h2");
    heading.textContent = "Productivity Insights";

    Object.assign(heading.style, {
        margin: "0 0 6px",
        fontSize: "20px",
        color: "#202b3c"
    });

    const subtitle = document.createElement("p");
    subtitle.textContent =
        "Understand your overall task progress and productivity.";

    Object.assign(subtitle.style, {
        margin: "0 0 20px",
        fontSize: "13px",
        color: "#8993a3"
    });

    const cards = document.createElement("div");

    Object.assign(cards.style, {
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))",
        gap: "12px",
        marginBottom: "22px"
    });

    const progressPanel = document.createElement("div");

    Object.assign(progressPanel.style, {
        padding: "16px",
        border: "1px solid #e8ebf0",
        borderRadius: "10px"
    });

    section.append(
        heading,
        subtitle,
        cards,
        progressPanel
    );

    const analyticsDashboard =
        document.getElementById("analyticsDashboard");

    if (analyticsDashboard) {
        analyticsDashboard.insertAdjacentElement("afterend", section);
    } else {
        document.body.appendChild(section);
    }

    // ======================================
    // 2. SUMMARY CARD
    // ======================================

    function createInsightCard(label, value, color) {

        const card = document.createElement("div");

        Object.assign(card.style, {
            padding: "15px",
            border: "1px solid #e8ebf0",
            borderRadius: "10px",
            background: "#ffffff"
        });

        const labelElement = document.createElement("p");
        labelElement.textContent = label;

        Object.assign(labelElement.style, {
            margin: "0 0 9px",
            fontSize: "12px",
            color: "#8993a3"
        });

        const valueElement = document.createElement("h3");
        valueElement.textContent = value;

        Object.assign(valueElement.style, {
            margin: "0",
            fontSize: "25px",
            color: color
        });

        card.append(labelElement, valueElement);

        return card;
    }

    // ======================================
    // 3. UPDATE PRODUCTIVITY DATA
    // ======================================

    function updateProductivityInsights() {

        const total = tasks.length;

        const completed = tasks.filter(function (task) {
            return task.status === "Completed";
        }).length;

        const pending = tasks.filter(function (task) {
            return task.status === "To Do";
        }).length;

        const inProgress = tasks.filter(function (task) {
            return task.status === "In Progress";
        }).length;

        const totalProgress = tasks.reduce(function (sum, task) {

            const progress = task.status === "Completed"
                ? 100
                : Math.min(
                    100,
                    Math.max(0, Number(task.progress) || 0)
                );

            return sum + progress;

        }, 0);

        const averageProgress = total === 0
            ? 0
            : Math.round(totalProgress / total);

        const completionRate = total === 0
            ? 0
            : Math.round((completed / total) * 100);

        // ======================================
        // 4. UPDATE SUMMARY CARDS
        // ======================================

        cards.replaceChildren(
            createInsightCard(
                "Average Progress",
                averageProgress + "%",
                "#4169e1"
            ),
            createInsightCard(
                "Completed Tasks",
                completed + " / " + total,
                "#16845f"
            ),
            createInsightCard(
                "In Progress",
                String(inProgress),
                "#4169e1"
            ),
            createInsightCard(
                "Pending Tasks",
                String(pending),
                "#d18b26"
            )
        );

        // ======================================
        // 5. OVERALL PROGRESS BAR
        // ======================================

        progressPanel.replaceChildren();

        const progressHeading = document.createElement("div");

        Object.assign(progressHeading.style, {
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "12px"
        });

        const label = document.createElement("strong");
        label.textContent = "Overall Task Completion";

        Object.assign(label.style, {
            fontSize: "13px",
            color: "#344054"
        });

        const percentage = document.createElement("strong");
        percentage.textContent = completionRate + "%";

        Object.assign(percentage.style, {
            fontSize: "14px",
            color: "#16845f"
        });

        progressHeading.append(label, percentage);

        const track = document.createElement("div");

        Object.assign(track.style, {
            width: "100%",
            height: "10px",
            background: "#edf0f6",
            borderRadius: "10px",
            overflow: "hidden"
        });

        const fill = document.createElement("div");

        Object.assign(fill.style, {
            width: completionRate + "%",
            height: "100%",
            background: "#16845f",
            borderRadius: "10px",
            transition: "width 0.3s ease"
        });

        track.appendChild(fill);

        const description = document.createElement("p");

        description.textContent = total === 0
            ? "Create tasks to start tracking productivity."
            : completed + " completed out of " + total + " total tasks.";

        Object.assign(description.style, {
            margin: "11px 0 0",
            fontSize: "12px",
            color: "#8993a3"
        });

        progressPanel.append(
            progressHeading,
            track,
            description
        );
    }

    // ======================================
    // 6. REFRESH WHEN TASKS CHANGE
    // ======================================

    const previousRenderTasks = renderTasks;

    renderTasks = function (...args) {
        previousRenderTasks.apply(this, args);
        updateProductivityInsights();
    };

    updateProductivityInsights();

})();


// ==========================================
// TASKFLOW PATCH - CALENDAR TASK EDIT FIX
// Add this block at the END of script.js
// ==========================================

function editTask(taskId) {
    const selectedTask = tasks.find(function (task) {
        return task.id === taskId;
    });

    if (!selectedTask) {
        console.warn("TASKFLOW: Task not found:", taskId);
        return;
    }

    openTaskModal(selectedTask.status, selectedTask.id);
}

