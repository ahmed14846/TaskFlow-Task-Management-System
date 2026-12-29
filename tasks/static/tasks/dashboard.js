const storageKey = "task-workspace-demo-v1";
const examples = [
  { id: 1, title: "إعداد تقرير المبيعات", description: "تجميع نتائج الشهر ومراجعتها", due_date: "2027-01-05", status: false },
  { id: 2, title: "مراجعة المخزون", description: "تحديث قائمة المنتجات المتاحة", due_date: "2027-01-08", status: false },
  { id: 3, title: "تنظيم اجتماع الفريق", description: "تحديد الموعد وتجهيز جدول الأعمال", due_date: "2027-01-03", status: true }
];

function loadTasks() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    return Array.isArray(saved) ? saved : examples;
  } catch {
    return examples;
  }
}

let tasks = loadTasks();
let currentFilter = "all";
const list = document.querySelector("#task-list");
const search = document.querySelector("#search");
const dialog = document.querySelector("#task-dialog");
const form = document.querySelector("#task-form");
const numbers = new Intl.NumberFormat("ar");
const dates = new Intl.DateTimeFormat("ar", { year: "numeric", month: "short", day: "numeric" });

function saveTasks() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(tasks));
  } catch {
    alert("تعذر حفظ البيانات في المتصفح. ستبقى التغييرات حتى تحديث الصفحة.");
  }
}

function formatDate(value) {
  if (!value) return "بدون موعد";
  const date = new Date(value + "T12:00:00");
  return Number.isNaN(date.getTime()) ? "بدون موعد" : dates.format(date);
}

function render() {
  const completed = tasks.filter(task => task.status).length;
  document.querySelector("#total").textContent = numbers.format(tasks.length);
  document.querySelector("#completed").textContent = numbers.format(completed);
  document.querySelector("#pending").textContent = numbers.format(tasks.length - completed);
  const query = search.value.trim().toLowerCase();
  const visible = tasks.filter(task => {
    const matchesStatus = currentFilter === "all" ||
      (currentFilter === "completed" ? task.status : !task.status);
    return matchesStatus && (task.title + " " + task.description).toLowerCase().includes(query);
  });
  list.replaceChildren();
  document.querySelector("#empty").hidden = visible.length > 0;
  for (const task of visible) {
    const row = document.createElement("tr");
    const name = document.createElement("td");
    const title = document.createElement("span");
    title.className = "task-title";
    title.textContent = task.title;
    const description = document.createElement("span");
    description.className = "task-description";
    description.textContent = task.description;
    name.append(title, description);
    const date = document.createElement("td");
    date.textContent = formatDate(task.due_date);
    const status = document.createElement("td");
    const badge = document.createElement("span");
    badge.className = "badge " + (task.status ? "done" : "wait");
    badge.textContent = task.status ? "مكتملة" : "قيد التنفيذ";
    status.append(badge);
    const action = document.createElement("td");
    const button = document.createElement("button");
    button.className = "action";
    button.textContent = task.status ? "إعادة فتح" : "إكمال";
    button.setAttribute("aria-label", button.textContent + " " + task.title);
    button.addEventListener("click", () => {
      task.status = !task.status;
      saveTasks();
      render();
    });
    action.append(button);
    row.append(name, date, status, action);
    list.append(row);
  }
}

document.querySelector("#add-task").addEventListener("click", () => dialog.showModal());
document.querySelector("#close-dialog").addEventListener("click", () => dialog.close());
search.addEventListener("input", render);
document.querySelectorAll(".filter").forEach(button => {
  button.addEventListener("click", () => {
    currentFilter = button.dataset.filter;
    document.querySelectorAll(".filter").forEach(item => {
      item.classList.toggle("selected", item === button);
      item.setAttribute("aria-pressed", String(item === button));
    });
    render();
  });
});
form.addEventListener("submit", event => {
  event.preventDefault();
  const title = document.querySelector("#title").value.trim();
  const description = document.querySelector("#description").value.trim();
  if (!title || !description) return;
  tasks.unshift({
    id: Date.now(), title, description,
    due_date: document.querySelector("#due-date").value,
    status: false
  });
  saveTasks();
  form.reset();
  dialog.close();
  search.value = "";
  document.querySelector('[data-filter="all"]').click();
});
render();
