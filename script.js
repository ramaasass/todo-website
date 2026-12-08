// DOM Elements
const taskForm = document.getElementById("task-form");
const taskInput = document.getElementById("task-input");
const taskList = document.getElementById("task-list");
const emptyState = document.getElementById("empty-state");
const totalCountEl = document.getElementById("total-count");
const completedCountEl = document.getElementById("completed-count");
const filterButtons = document.querySelectorAll(".filter-btn");

// Application State
const STORAGE_KEY = "todo_tasks";
let tasks = loadTasks();
let currentFilter = "all";

// Load tasks from localStorage
function loadTasks() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
}

// Save tasks to localStorage
function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

// Get tasks matching the active filter
function getFilteredTasks() {
  if (currentFilter === "pending") {
    return tasks.filter((task) => !task.completed);
  }
  if (currentFilter === "completed") {
    return tasks.filter((task) => task.completed);
  }
  return tasks;
}

// Update total and completed task counters
function updateStats() {
  const total = tasks.length;
  const completed = tasks.filter((task) => task.completed).length;

  totalCountEl.textContent = `Total: ${total}`;
  completedCountEl.textContent = `Completed: ${completed}`;
}

// Create a single task list item element
function createTaskElement(task) {
  const li = document.createElement("li");
  li.className = `task-item${task.completed ? " completed" : ""}`;

  const label = document.createElement("label");
  label.className = "task-label";

  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.className = "task-checkbox";
  checkbox.checked = task.completed;
  checkbox.setAttribute("aria-label", `Mark "${task.text}" as completed`);
  checkbox.addEventListener("change", () => toggleTask(task.id));

  const span = document.createElement("span");
  span.className = "task-text";
  span.textContent = task.text;

  label.appendChild(checkbox);
  label.appendChild(span);

  const deleteBtn = document.createElement("button");
  deleteBtn.type = "button";
  deleteBtn.className = "delete-btn";
  deleteBtn.textContent = "✕";
  deleteBtn.setAttribute("aria-label", `Delete "${task.text}"`);
  deleteBtn.addEventListener("click", () => deleteTask(task.id));

  li.appendChild(label);
  li.appendChild(deleteBtn);

  return li;
}

// Render tasks and stats to the page
function renderTasks() {
  taskList.innerHTML = "";
  const filteredTasks = getFilteredTasks();

  if (filteredTasks.length === 0) {
    emptyState.hidden = false;
  } else {
    emptyState.hidden = true;
    filteredTasks.forEach((task) => {
      taskList.appendChild(createTaskElement(task));
    });
  }

  updateStats();
}

// Add a new task
function addTask(text) {
  const trimmedText = text.trim();
  if (!trimmedText) return;

  const newTask = {
    id: Date.now().toString(),
    text: trimmedText,
    completed: false,
  };

  tasks.unshift(newTask);
  saveTasks();
  renderTasks();
}

// Toggle task completion status
function toggleTask(id) {
  tasks = tasks.map((task) =>
    task.id === id ? { ...task, completed: !task.completed } : task
  );
  saveTasks();
  renderTasks();
}

// Delete a task by ID
function deleteTask(id) {
  tasks = tasks.filter((task) => task.id !== id);
  saveTasks();
  renderTasks();
}

// Handle form submission
taskForm.addEventListener("submit", (event) => {
  event.preventDefault();
  addTask(taskInput.value);
  taskInput.value = "";
  taskInput.focus();
});

// Handle filter button clicks
filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    currentFilter = button.dataset.filter;

    filterButtons.forEach((btn) => {
      const isActive = btn === button;
      btn.classList.toggle("active", isActive);
      btn.setAttribute("aria-selected", String(isActive));
    });

    renderTasks();
  });
});

// Initial render on page load
renderTasks();
