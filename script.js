let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
let filter = "all";
let draggedIndex = null;

// ---------- Save ----------
function save() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

// ---------- Toast ----------
function toast(msg, animFile) {
    let t = document.getElementById("toast");
    t.innerText = msg;
    t.classList.add("show");

    // Lottie Animation
    if(animFile){
        let container = document.getElementById("lottieContainer");
        container.innerHTML = "";
        lottie.loadAnimation({
            container: container,
            renderer: "svg",
            loop: false,
            autoplay: true,
            path: animFile
        });
    }

    setTimeout(() => t.classList.remove("show"), 2000);
}

// ---------- Add Task ----------
function addTask() {
    if (!taskInput.value) return;

    tasks.push({
        id: Date.now(),
        text: taskInput.value,
        date: dateInput.value,
        category: category.value,
        priority: priority.value,
        completed: false
    });

    save();
    toast("✅ Task Added", "lottie/add.json");
    taskInput.value = "";
    renderTasks();
}

// ---------- Render Tasks ----------
function renderTasks() {
    taskList.innerHTML = "";
    let completed = 0, pending = 0;
    let search = searchInput.value.toLowerCase();

    tasks.forEach((task, index) => {
        if (filter === "completed" && !task.completed) return;
        if (filter === "pending" && task.completed) return;
        if (!task.text.toLowerCase().includes(search)) return;

        task.completed ? completed++ : pending++;

        let li = document.createElement("li");
        li.className = `${task.priority} ${task.completed ? "completed" : ""}`;
        li.draggable = true;

        // Drag & Drop
        li.addEventListener("dragstart", () => {
            draggedIndex = index;
            li.classList.add("dragging");
        });
        li.addEventListener("dragend", () => {
            li.classList.remove("dragging");
            save();
            toast("🔁 Task order updated");
        });
        li.addEventListener("dragover", e => e.preventDefault());
        li.addEventListener("drop", () => {
            let draggedTask = tasks[draggedIndex];
            tasks.splice(draggedIndex, 1);
            tasks.splice(index, 0, draggedTask);
            renderTasks();
        });

        // Overdue check
        if (!task.completed && task.date && new Date(task.date) < new Date()) {
            li.classList.add("overdue");
            setTimeout(() => {
                toast(`⏰ "${task.text}" overdue!`, "lottie/overdue.json");
            }, 500);
        }

        li.innerHTML = `
            <div>
                <strong>${task.text}</strong><br>
                <small>${task.date || ""} | ${task.category}</small>
            </div>
            <div>
                <button onclick="toggleComplete(${task.id})">✔</button>
                <button onclick="deleteTask(${task.id})">❌</button>
            </div>
        `;
        taskList.appendChild(li);
    });

    pendingCount.innerText = `Pending: ${pending}`;
    progressBar.style.width = `${(completed / (tasks.length || 1)) * 100}%`;
}

// ---------- Complete ----------
function toggleComplete(id) {
    let t = tasks.find(t => t.id === id);
    t.completed = !t.completed;
    save();
    toast("🎯 Task Completed!", "lottie/completed.json");
    renderTasks();
}

// ---------- Delete ----------
function deleteTask(id) {
    tasks = tasks.filter(t => t.id !== id);
    save();
    toast("🗑 Task Deleted");
    renderTasks();
}

// ---------- Filter ----------
function setFilter(f) {
    filter = f;
    renderTasks();
}

// ---------- Dark Mode ----------
function toggleDark() {
    document.body.classList.toggle("dark");
}

renderTasks();
