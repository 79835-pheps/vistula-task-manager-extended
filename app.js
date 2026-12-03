let SUPABASE_URL = "";
let SUPABASE_KEY = "";
let categoriesCache = [];

function getHeaders() {
  return {
    "apikey": SUPABASE_KEY,
    "Authorization": `Bearer ${SUPABASE_KEY}`, "Content-Type": "application/json", "Prefer": "return=representation" }; }  async function init() { const res = await fetch("config.json"); const cfg = await res.json(); SUPABASE_URL = cfg.supabaseUrl; SUPABASE_KEY = cfg.supabaseAnonKey;  await loadCategories(); await loadTasks(); }  // GET /categories?select=* async function loadCategories() { const res = await fetch(`${SUPABASE_URL}/rest/v1/categories?select=*&order=id.asc`, {
    headers: getHeaders()
  });
  categoriesCache = await res.json();

  // Render category badges
  const listEl = document.getElementById("category-list");
  listEl.innerHTML = categoriesCache
    .map(cat => `<span class="badge">${escapeHtml(cat.name)}</span>`)
    .join("");

  // Populate task form dropdown & filter dropdown
  const taskSelect = document.getElementById("task-category");
  const filterSelect = document.getElementById("filter-category");
  const currentFilter = filterSelect.value;

  taskSelect.innerHTML = `<option value="">No category</option>` +
    categoriesCache.map(c => `<option value="${c.id}">${escapeHtml(c.name)}</option>`).join("");

  filterSelect.innerHTML = `<option value="all">All Categories</option>` +
    categoriesCache.map(c => `<option value="${c.id}">${escapeHtml(c.name)}</option>`).join("");  filterSelect.value = currentFilter \vert{}\vert{} "all"; }  // POST /categories document.getElementById("category-form").addEventListener("submit", async (e) => { e.preventDefault(); const input = document.getElementById("category-name"); const name = input.value.trim(); if (!name) return;  await fetch(`${SUPABASE_URL}/rest/v1/categories`, {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify({ name })
  });

  input.value = "";
  await loadCategories();
});

// GET /tasks?select=*,categories(name) + dynamic filters
async function loadTasks() {
  const categoryFilter = document.getElementById("filter-category").value;
  const statusFilter = document.getElementById("filter-status").value;

  const params = new URLSearchParams();
  params.append("select", "*,categories(name)");
  params.append("order", "id.asc");

  if (categoryFilter !== "all") {
    params.append("category_id", `eq.${categoryFilter}`); } if (statusFilter !== "all") { params.append("completed", `eq.${statusFilter}`);
  }

  const res = await fetch(`${SUPABASE_URL}/rest/v1/tasks?${params.toString()}`, {
    headers: getHeaders()
  });
  const tasks = await res.json();
  renderTasks(tasks);
}

function renderTasks(tasks) {
  const container = document.getElementById("task-list");
  if (!Array.isArray(tasks) || tasks.length === 0) {
    container.innerHTML = "<p>No tasks found.</p>";
    return;
  }

  container.innerHTML = tasks.map(task => {
    const categoryName = task.categories ? task.categories.name : "Uncategorized";
    const categoryOptions = `<option value="">No category</option>` +
      categoriesCache.map(c =>
        `<option value="${c.id}" ${c.id === task.category_id ? "selected" : ""}>${escapeHtml(c.name)}</option>`
      ).join("");

    return `
      <div class="task-item ${task.completed ? "task-done" : ""}">
        <div>
          <input type="checkbox" ${task.completed ? "checked" : ""}
            onchange="toggleTask(${task.id}, this.checked)" />
          <strong class="task-title">${escapeHtml(task.title)}</strong>
          <span class="badge">${escapeHtml(categoryName)}</span>${task.description ? `<p>${escapeHtml(task.description)}</p>` : ""}
        </div>
        <div class="task-actions">
          <select aria-label="Change category" onchange="changeTaskCategory(${task.id}, this.value)">
            ${categoryOptions}
          </select>
          <button type="button" class="secondary"
            onclick='startEditTask(${JSON.stringify(task)})'>Edit</button>
          <button type="button" class="danger"
            onclick="deleteTask(${task.id})">Delete</button>
        </div>
      </div>
    `;
  }).join("");
}

// POST /tasks or PATCH /tasks?id=eq.X
document.getElementById("task-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const editId = document.getElementById("edit-task-id").value;
  const title = document.getElementById("task-title").value.trim();
  const description = document.getElementById("task-desc").value.trim();
  const categoryVal = document.getElementById("task-category").value;
  const category_id = categoryVal === "" ? null : Number(categoryVal);

  if (!title) return;

  if (editId) {
    await fetch(`${SUPABASE_URL}/rest/v1/tasks?id=eq.${editId}`, { method: "PATCH", headers: getHeaders(), body: JSON.stringify({ title, description, category_id }) }); resetTaskForm(); } else { await fetch(`${SUPABASE_URL}/rest/v1/tasks`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify({ title, description, completed: false, category_id })
    });
    document.getElementById("task-form").reset();
  }

  await loadTasks();
});

// PATCH /tasks?id=eq.X (toggle completed)
async function toggleTask(id, completed) {
  await fetch(`${SUPABASE_URL}/rest/v1/tasks?id=eq.${id}`, {
    method: "PATCH",
    headers: getHeaders(),
    body: JSON.stringify({ completed })
  });
  await loadTasks();
}

// PATCH /tasks?id=eq.X (change category directly)
async function changeTaskCategory(id, categoryVal) {
  const category_id = categoryVal === "" ? null : Number(categoryVal);
  await fetch(`${SUPABASE_URL}/rest/v1/tasks?id=eq.${id}`, {
    method: "PATCH",
    headers: getHeaders(),
    body: JSON.stringify({ category_id })
  });
  await loadTasks();
}

// DELETE /tasks?id=eq.X
async function deleteTask(id) {
  await fetch(`${SUPABASE_URL}/rest/v1/tasks?id=eq.${id}`, {
    method: "DELETE",
    headers: getHeaders()
  });
  await loadTasks();
}

function startEditTask(task) {
  document.getElementById("form-heading").textContent = "Edit Task";
  document.getElementById("edit-task-id").value = task.id;
  document.getElementById("task-title").value = task.title;
  document.getElementById("task-desc").value = task.description || "";
  document.getElementById("task-category").value = task.category_id ?? "";
  document.getElementById("save-task-btn").textContent = "Update Task";
  document.getElementById("cancel-edit-btn").style.display = "inline-block";
}

function resetTaskForm() {
  document.getElementById("form-heading").textContent = "Add New Task";
  document.getElementById("edit-task-id").value = "";
  document.getElementById("task-form").reset();
  document.getElementById("save-task-btn").textContent = "Add Task";
  document.getElementById("cancel-edit-btn").style.display = "none";
}

document.getElementById("cancel-edit-btn").addEventListener("click", resetTaskForm);
document.getElementById("filter-category").addEventListener("change", loadTasks);
document.getElementById("filter-status").addEventListener("change", loadTasks);
document.getElementById("reset-filters-btn").addEventListener("click", () => {
  document.getElementById("filter-category").value = "all";
  document.getElementById("filter-status").value = "all";
  loadTasks();
});

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

init();