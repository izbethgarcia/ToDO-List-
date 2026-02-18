const BASE_URL = "http://localhost:3000";


function setCookie(name, value, days) {
    const expires = new Date(Date.now() + days * 86400000).toUTCString();
    document.cookie = name + "=" + value + "; expires=" + expires + "; path=/";
}

function getCookie(name) {
    const cookies = document.cookie.split('; ');
    for (let cookie of cookies) {
        const [key, value] = cookie.split('=');
        if (key === name) return value;
    }
    return null;
}

function deleteCookie(name) {
    document.cookie = name + "=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
}


document.getElementById("registerForm").addEventListener("submit", async (e) => {
    e.preventDefault();

    const username = document.getElementById("registerUsername").value;
    const password = document.getElementById("registerPassword").value;

    const response = await fetch(BASE_URL + "/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password })
    });

    const data = await response.json();

    if (response.ok) {
        alert("Registered successfully! Please login.");
        document.getElementById("registerForm").reset();
    } else {
        alert(data.error);
    }
});


document.getElementById("loginForm").addEventListener("submit", async (e) => {
    e.preventDefault();

    const username = document.getElementById("loginUsername").value;
    const password = document.getElementById("loginPassword").value;

    const response = await fetch(BASE_URL + "/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password })
    });

    const data = await response.json();

    if (response.ok) {
        setCookie("authToken", data.token, 1);
        showApp();
        loadTodos();
        document.getElementById("loginForm").reset();
    } else {
        alert(data.error);
    }
});


document.getElementById("logoutBtn").addEventListener("click", async () => {
    const token = getCookie("authToken");

    if (!token) return;

    const response = await fetch(BASE_URL + "/logout", {
        method: "POST",
        headers: { "Authorization": "Bearer " + token }
    });

    if (response.ok) {
        deleteCookie("authToken");
        alert("Logged out successfully!");
        hideApp();
    }
});


function showApp() {
    document.getElementById("todoSection").style.display = "block";
    document.getElementById("logoutBtn").style.display = "block";
}

function hideApp() {
    document.getElementById("todoSection").style.display = "none";
    document.getElementById("logoutBtn").style.display = "none";
}


async function loadTodos() {
    const token = getCookie("authToken");
    if (!token) return;

    const response = await fetch(BASE_URL + "/todos", {
        headers: { "Authorization": "Bearer " + token }
    });

    if (!response.ok) {
        console.log("Failed to load todos");
        return;
    }

    const todos = await response.json();
    console.log("Fetched todos:", todos);

    const list = document.getElementById("todoList");
    list.innerHTML = "";

    todos.forEach(todo => {
        const li = document.createElement("li");

        li.innerHTML = `
            <strong>${todo.title}</strong><br>
            ${todo.description || ""}
            <br>
            Status: ${todo.completed ? "✅ Completed" : "❌ Not Completed"}
            <br>
            <button onclick="markComplete('${todo.id}')">Complete</button>
            <button onclick="deleteTodo('${todo.id}')">Delete</button>
            <button onclick="editTodo('${todo.id}', '${escapeQuotes(todo.title)}', '${escapeQuotes(todo.description)}', ${todo.completed})">Edit</button>
            <hr>
        `;

        list.appendChild(li);
    });

    console.log("Todos displayed on the page");
}


function escapeQuotes(str) {
    return (str || "").replace(/'/g, "\\'").replace(/"/g, '\\"');
}


let editingTodoId = null;

document.getElementById("todoForm").addEventListener("submit", async (e) => {
    e.preventDefault();

    const title = document.getElementById("todoTitle").value;
    const description = document.getElementById("todoDescription").value;
    const token = getCookie("authToken");

    if (!title) return alert("Title is required!");

    if (editingTodoId) {
        
        const response = await fetch(`${BASE_URL}/todos/${editingTodoId}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                "Authorization": "Bearer " + token
            },
            body: JSON.stringify({ title, description })
        });

        if (!response.ok) {
            const data = await response.json();
            alert(data.error);
        } else {
            editingTodoId = null;
            document.querySelector("#todoForm button").textContent = "Add Todo";
        }
    } else {
        
        const response = await fetch(BASE_URL + "/todos", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": "Bearer " + token
            },
            body: JSON.stringify({ title, description })
        });

        if (!response.ok) {
            const data = await response.json();
            alert(data.error);
        }
    }

    document.getElementById("todoForm").reset();
    loadTodos();
});


async function deleteTodo(id) {
    const token = getCookie("authToken");

    const response = await fetch(`${BASE_URL}/todos/${id}`, {
        method: "DELETE",
        headers: { "Authorization": "Bearer " + token }
    });

    if (!response.ok) {
        const data = await response.json();
        alert(data.error);
    }

    loadTodos();
}


async function markComplete(id) {
    const token = getCookie("authToken");

    const response = await fetch(`${BASE_URL}/todos/${id}`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json",
            "Authorization": "Bearer " + token
        },
        body: JSON.stringify({ completed: true })
    });

    if (!response.ok) {
        const data = await response.json();
        alert(data.error);
    }

    loadTodos();
}


function editTodo(id, title, description, completed) {
    document.getElementById("todoTitle").value = title;
    document.getElementById("todoDescription").value = description;
    editingTodoId = id;
    document.querySelector("#todoForm button").textContent = "Update Todo";
}