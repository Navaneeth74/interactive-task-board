// main inputs and buttons
const taskInput = document.getElementById("taskInput");
const priorityInput = document.getElementById("priorityInput");
const addTaskBtn = document.getElementById("addTaskBtn");
const searchInput = document.getElementById("searchInput");
const filterPriority = document.getElementById("filterPriority");
const darkModeBtn = document.getElementById("darkModeBtn");

// Columns and lists
const columns = document.querySelectorAll(".column");
const lists = {
  todo: document.getElementById("todoList"),
  inprogress: document.getElementById("inprogressList"),
  done: document.getElementById("doneList")
};

// Order of columns for Move Left / Move Right
const columnOrder = ["todo", "inprogress", "done"];

let nextTaskId = 1;

// Format current time like "10:42 AM"
function getFormattedTime() {
  const now = new Date();
  return now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

// Create a task card element in the DOM
function createTaskCard(title, priority) {
  const card = document.createElement("div");
  card.className = "task-card";
  card.dataset.id = String(nextTaskId++);
  card.dataset.priority = priority;

  const titleEl = document.createElement("div");
  titleEl.className = "task-title";
  titleEl.textContent = title;

  const badgeEl = document.createElement("span");
  badgeEl.className = "priority-badge priority-" + priority;
  badgeEl.textContent = priority;

  const timeEl = document.createElement("div");
  timeEl.className = "task-time";
  timeEl.textContent = "Added at " + getFormattedTime();

  const actionsEl = document.createElement("div");
  actionsEl.className = "card-actions";
  actionsEl.innerHTML = `
    <button type="button" class="btn-left">Move Left</button>
    <button type="button" class="btn-right">Move Right</button>
    <button type="button" class="btn-edit">Edit</button>
    <button type="button" class="btn-delete">Delete</button>
  `;

  card.appendChild(titleEl);
  card.appendChild(badgeEl);
  card.appendChild(timeEl);
  card.appendChild(actionsEl);

  return card;
}

// Add a new task to "To Do"
function addTask() {
  const title = taskInput.value.trim();
  if (title === "") {
    return; // ignore empty titles silently
  }

  const priority = priorityInput.value;
  const card = createTaskCard(title, priority);
  lists.todo.appendChild(card);

  taskInput.value = "";
  updateBoardState();
}

// Add task on button click
addTaskBtn.addEventListener("click", addTask);

// Press Enter in title input to add task
taskInput.addEventListener("keydown", function (event) {
  if (event.key === "Enter") {
    addTask();
  }
});

// Live search filtering as user types
searchInput.addEventListener("input", applyFilters);

// Priority filter dropdown change
filterPriority.addEventListener("change", applyFilters);

// Show / hide matching cards based on search and priority filter
function applyFilters() {
  const query = searchInput.value.trim().toLowerCase();
  const selectedPriority = filterPriority.value;

  const allCards = document.querySelectorAll(".task-card");
  allCards.forEach(function (card) {
    const titleText = card.querySelector(".task-title").textContent.toLowerCase();
    const cardPriority = card.dataset.priority;

    const matchesSearch = titleText.includes(query);
    const matchesPriority = selectedPriority === "All" || cardPriority === selectedPriority;

    if (matchesSearch && matchesPriority) {
      card.style.display = "block";
    } else {
      card.style.display = "none";
    }
  });
}

// Dark mode toggle
darkModeBtn.addEventListener("click", function () {
  document.body.classList.toggle("dark-mode");
  if (document.body.classList.contains("dark-mode")) {
    darkModeBtn.textContent = "Light Mode";
  } else {
    darkModeBtn.textContent = "Dark Mode";
  }
});

// Switch a card into inline edit mode
function startInlineEdit(card) {
  // Avoid opening two edit boxes on the same card
  if (card.querySelector(".edit-input")) {
    return;
  }

  const titleEl = card.querySelector(".task-title");
  const actionsEl = card.querySelector(".card-actions");
  const originalTitle = titleEl.textContent;

  const editInput = document.createElement("input");
  editInput.type = "text";
  editInput.className = "edit-input";
  editInput.value = originalTitle;

  const saveBtn = document.createElement("button");
  saveBtn.type = "button";
  saveBtn.className = "btn-save";
  saveBtn.textContent = "Save";

  const cancelBtn = document.createElement("button");
  cancelBtn.type = "button";
  cancelBtn.className = "btn-cancel";
  cancelBtn.textContent = "Cancel";

  function finishEdit(saveChanges) {
    if (saveChanges) {
      const updated = editInput.value.trim();
      titleEl.textContent = updated !== "" ? updated : originalTitle;
    } else {
      titleEl.textContent = originalTitle;
    }

    editInput.remove();
    saveBtn.remove();
    cancelBtn.remove();
    titleEl.style.display = "block";

    // Restore normal action buttons
    actionsEl.innerHTML = `
      <button type="button" class="btn-left">Move Left</button>
      <button type="button" class="btn-right">Move Right</button>
      <button type="button" class="btn-edit">Edit</button>
      <button type="button" class="btn-delete">Delete</button>
    `;
    updateMoveButtons(card);
    applyFilters();
  }

  // Press Escape during inline edit to cancel
  editInput.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
      finishEdit(false);
    }
  });

  saveBtn.addEventListener("click", function () {
    finishEdit(true);
  });

  cancelBtn.addEventListener("click", function () {
    finishEdit(false);
  });

  titleEl.style.display = "none";
  card.insertBefore(editInput, titleEl.nextSibling);

  // Replace action buttons with Save and Cancel
  actionsEl.innerHTML = "";
  actionsEl.appendChild(saveBtn);
  actionsEl.appendChild(cancelBtn);
  actionsEl.style.display = "flex";

  editInput.focus();
}

// Disable Move Left on first column and Move Right on last column
function updateMoveButtons(card) {
  const parentColumn = card.closest(".column");
  if (!parentColumn) return;

  const colKey = parentColumn.dataset.column;
  const colIndex = columnOrder.indexOf(colKey);

  const leftBtn = card.querySelector(".btn-left");
  const rightBtn = card.querySelector(".btn-right");

  if (leftBtn) {
    leftBtn.disabled = colIndex === 0;
  }
  if (rightBtn) {
    rightBtn.disabled = colIndex === columnOrder.length - 1;
  }
}

// Update column counts, header counter, empty messages, and button states
function updateBoardState() {
  const todoCount = lists.todo.children.length;
  const inprogressCount = lists.inprogress.children.length;
  const doneCount = lists.done.children.length;
  const totalCount = todoCount + inprogressCount + doneCount;

  document.getElementById("todoCount").textContent = String(todoCount);
  document.getElementById("inprogressCount").textContent = String(inprogressCount);
  document.getElementById("doneCount").textContent = String(doneCount);
  document.getElementById("headerCounter").textContent =
    "Total: " + totalCount + " | Done: " + doneCount;

  document.getElementById("todoEmpty").style.display = todoCount === 0 ? "block" : "none";
  document.getElementById("inprogressEmpty").style.display = inprogressCount === 0 ? "block" : "none";
  document.getElementById("doneEmpty").style.display = doneCount === 0 ? "block" : "none";

  document.querySelectorAll(".task-card").forEach(function (card) {
    updateMoveButtons(card);
  });
}

// Attach listeners to each column (event delegation + hover + double-click)
columns.forEach(function (column) {
  // Single click listener per column for Move, Edit, and Delete
  column.addEventListener("click", function (event) {
    const target = event.target;
    const card = target.closest(".task-card");
    if (!card) return;

    const currentColKey = column.dataset.column;
    const currentIndex = columnOrder.indexOf(currentColKey);

    if (target.classList.contains("btn-left") && currentIndex > 0) {
      const prevColKey = columnOrder[currentIndex - 1];
      lists[prevColKey].appendChild(card);
      updateBoardState();
    } else if (target.classList.contains("btn-right") && currentIndex < columnOrder.length - 1) {
      const nextColKey = columnOrder[currentIndex + 1];
      lists[nextColKey].appendChild(card);
      updateBoardState();
    } else if (target.classList.contains("btn-edit")) {
      startInlineEdit(card);
    } else if (target.classList.contains("btn-delete")) {
      card.remove();
      updateBoardState();
    }
  });

  // Double-click a card title to enter inline edit mode
  column.addEventListener("dblclick", function (event) {
    if (event.target.classList.contains("task-title")) {
      const card = event.target.closest(".task-card");
      if (card) {
        startInlineEdit(card);
      }
    }
  });

  // Show action buttons on card hover and highlight hovered column
  column.addEventListener("mouseover", function (event) {
    column.classList.add("col-highlight");
    const card = event.target.closest(".task-card");
    if (card) {
      card.classList.add("show-actions");
    }
  });

  column.addEventListener("mouseout", function (event) {
    const card = event.target.closest(".task-card");
    if (card && !card.contains(event.relatedTarget)) {
      card.classList.remove("show-actions");
    }
    if (!column.contains(event.relatedTarget)) {
      column.classList.remove("col-highlight");
    }
  });
});

// Initialize empty messages and counts on load
updateBoardState();