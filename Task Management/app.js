let tasks = JSON.parse(localStorage.getItem("tasks")) || [];

const taskForm = document.getElementById("taskForm");
const taskList = document.getElementById("taskList");
const statusFilter = document.getElementById("statusFilter");
const categoryFilter = document.getElementById("categoryFilter");

function saveTasks() {
  localStorage.setItem("tasks", JSON.stringify(tasks));
}

function isOverdue(task) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const deadline = new Date(task.deadline);
  deadline.setHours(0, 0, 0, 0);

  return task.status !== "Completed" && deadline < today;
}

function updateCategoryFilter() {
  const categories = [...new Set(tasks.map(t => t.category))];

  categoryFilter.innerHTML = `<option value="All">All Categories</option>`;

  categories.forEach(cat => {
    const option = document.createElement("option");
    option.value = cat;
    option.textContent = cat;
    categoryFilter.appendChild(option);
  });
}

function renderTasks() {
  taskList.innerHTML = "";

  tasks.forEach((task, index) => {
    if (isOverdue(task)) {
      task.status = "Overdue";
    }

    if (statusFilter.value !== "All" && task.status !== statusFilter.value) return;
    if (categoryFilter.value !== "All" && task.category !== categoryFilter.value) return;

    const li = document.createElement("li");
    li.className = `task ${task.status === "Overdue" ? "overdue" : ""}`;

    const statusSelect = document.createElement("select");
    ["In Progress", "Completed"].forEach(status => {
      const option = document.createElement("option");
      option.value = status;
      option.textContent = status;
      statusSelect.appendChild(option);
    });

    statusSelect.value = task.status === "Overdue" ? "In Progress" : task.status;

    statusSelect.addEventListener("change", e => {
      tasks[index].status = e.target.value;
      saveTasks();
      renderTasks();
    });

    li.innerHTML = `
      <span>${task.name}</span>
      <span>${task.category}</span>
      <span>${task.deadline}</span>
      <span>${task.status}</span>
    `;

    li.appendChild(statusSelect);
    taskList.appendChild(li);
  });

  saveTasks();
}

taskForm.addEventListener("submit", e => {
  e.preventDefault();

  const name = document.getElementById("taskName").value.trim();
  const category = document.getElementById("taskCategory").value.trim();
  const deadline = document.getElementById("taskDeadline").value;
  const status = document.getElementById("taskStatus").value;

  if (!name || !category || !deadline) return;

  tasks.push({ name, category, deadline, status });
  saveTasks();
  updateCategoryFilter();
  renderTasks();
  taskForm.reset();
});

statusFilter.addEventListener("change", renderTasks);
categoryFilter.addEventListener("change", renderTasks);

updateCategoryFilter();
renderTasks();