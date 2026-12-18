const form = document.getElementById("task-form");
const formTitle = document.getElementById("form-title");
const titleInput = document.getElementById("title");
const descriptionInput = document.getElementById("description");
const saveButton = document.getElementById("save-button");
const cancelButton = document.getElementById("cancel-button");
const message = document.getElementById("message");
const taskList = document.getElementById("task-list");
const categorySelect = document.getElementById("category");
const categoryForm = document.getElementById("category-form");
const categoryNameInput = document.getElementById("category-name");
const categoryList = document.getElementById("category-list");
const categoryFilter = document.getElementById("category-filter");
const statusFilter = document.getElementById("status-filter");
const searchInput = document.getElementById("search");
let searchTimer;

let config;
let editingId = null; // id of the task being edited, null when adding a new one

// Sends a request to the Supabase REST API and returns the JSON response.
async function api(path, method = "GET", body) {
  const response = await fetch(`${config.supabaseUrl}/rest/v1/${path}`, {
    method,
    headers: {
      apikey: config.supabaseKey,
      "Content-Type": "application/json",
      Prefer: "return=representation"
    },
    body: body ? JSON.stringify(body) : undefined
  });
  if (!response.ok) {
    throw new Error(`Supabase returned an error (${response.status})`);
  }
  return response.json();
}

// Runs an action and shows a message on the page if it fails.
async function run(action) {
  message.textContent = "";
  try {
    await action();
  } catch (error) {
    message.textContent = error.message;
  }
}

async function loadCategories() {
  const categories = await api("categories?select=*&order=id");

  categoryList.replaceChildren(...categories.map((category) => {
    const item = document.createElement("li");
    item.textContent = category.name;
    return item;
  }));
  fillSelect(categorySelect, "Choose a category", categories);
  fillSelect(categoryFilter, "All categories", categories);
}

// Fills a dropdown with categories and keeps the current selection.
function fillSelect(select, firstOption, categories) {
  const selected = select.value;
  select.replaceChildren(
    new Option(firstOption, ""),
    ...categories.map((category) => new Option(category.name, category.id))
  );
  select.value = selected;
}

async function loadTasks() {
  let path = "tasks?select=*,categories(name)&order=id";
  if (categoryFilter.value) path += `&category_id=eq.${categoryFilter.value}`;
  if (statusFilter.value) path += `&completed=eq.${statusFilter.value}`;
  const search = searchInput.value.trim();
  if (search) path += `&title=ilike.*${encodeURIComponent(search)}*`;

  const tasks = await api(path);
  taskList.replaceChildren(...tasks.map(createTaskItem));
  if (tasks.length === 0) {
    taskList.textContent = "No tasks to show.";
  }
}

function createTaskItem(task) {
  const item = document.createElement("li");
  item.className = task.completed ? "card task completed" : "card task";

  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.checked = task.completed;
  checkbox.setAttribute("aria-label", `Completed: ${task.title}`);
  checkbox.addEventListener("change", () => run(async () => {
    await api(`tasks?id=eq.${task.id}`, "PATCH", { completed: checkbox.checked });
    await loadTasks();
  }));

  const text = document.createElement("div");
  text.className = "task-text";
  const title = document.createElement("strong");
  title.textContent = task.title;
  const description = document.createElement("p");
  description.textContent = task.description || "";
  const category = document.createElement("span");
  category.className = "category";
  category.textContent = task.categories ? task.categories.name : "No category";
  text.append(title, category, description);

  const editButton = createButton("Edit", () => startEditing(task));
  const deleteButton = createButton("Delete", () => run(async () => {
    if (!confirm(`Delete "${task.title}"?`)) return;
    await api(`tasks?id=eq.${task.id}`, "DELETE");
    if (editingId === task.id) resetForm();
    await loadTasks();
  }));

  item.append(checkbox, text, editButton, deleteButton);
  return item;
}

function createButton(label, onClick) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "secondary";
  button.textContent = label;
  button.addEventListener("click", onClick);
  return button;
}

function startEditing(task) {
  editingId = task.id;
  titleInput.value = task.title;
  descriptionInput.value = task.description || "";
  categorySelect.value = task.category_id || "";
  formTitle.textContent = "Edit task";
  saveButton.textContent = "Save changes";
  cancelButton.hidden = false;
  titleInput.focus();
}

function resetForm() {
  editingId = null;
  form.reset();
  formTitle.textContent = "New task";
  saveButton.textContent = "Add task";
  cancelButton.hidden = true;
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  run(async () => {
    const task = {
      title: titleInput.value.trim(),
      description: descriptionInput.value.trim() || null,
      category_id: Number(categorySelect.value)
    };
    if (!task.title) throw new Error("Please enter a title.");

    if (editingId === null) {
      await api("tasks", "POST", task);
    } else {
      await api(`tasks?id=eq.${editingId}`, "PATCH", task);
    }
    resetForm();
    await loadTasks();
  });
});

cancelButton.addEventListener("click", resetForm);

categoryForm.addEventListener("submit", (event) => {
  event.preventDefault();
  run(async () => {
    const name = categoryNameInput.value.trim();
    if (!name) throw new Error("Please enter a category name.");

    await api("categories", "POST", { name });
    categoryForm.reset();
    await loadCategories();
  });
});

categoryFilter.addEventListener("change", () => run(loadTasks));
statusFilter.addEventListener("change", () => run(loadTasks));
searchInput.addEventListener("input", () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => run(loadTasks), 300);
});

run(async () => {
  const response = await fetch("config.json");
  config = await response.json();
  await loadCategories();
  await loadTasks();
});
