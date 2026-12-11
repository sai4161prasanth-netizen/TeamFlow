
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import API from "../services/api";
import "./Dashboard.css";

function Dashboard() {
    const [tasks, setTasks] = useState([]);
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [priority, setPriority] = useState("Medium");

    const [search, setSearch] = useState("");
    const [filter, setFilter] = useState("All");
    const [showForm, setShowForm] = useState(false);
    const [error, setError] = useState("");

    const [editingId, setEditingId] = useState(null);
    const [editTitle, setEditTitle] = useState("");
    const [editDescription, setEditDescription] = useState("");
    const [editPriority, setEditPriority] = useState("Medium");

    const { user, logout } = useAuth();
    const navigate = useNavigate();

    // Load tasks
    const loadTasks = async () => {
        try {
            const response = await API.get("/tasks");
            const data = response.data.tasks || response.data;
            setTasks(Array.isArray(data) ? data : []);
            setError("");
        } catch (err) {
            setError("Unable to load tasks");
        }
    };

    useEffect(() => {
        loadTasks();
    }, []);

    // Create task
    const createTask = async (e) => {
        e.preventDefault();
        setError("");

        try {
            await API.post("/tasks", {
                title,
                description,
                priority
            });

            setTitle("");
            setDescription("");
            setPriority("Medium");
            setShowForm(false);

            await loadTasks();
        } catch (err) {
            setError(
                err.response?.data?.message || "Task creation failed"
            );
        }
    };

    // Start editing
    const startEditing = (task) => {
        setEditingId(task._id);
        setEditTitle(task.title);
        setEditDescription(task.description || "");
        setEditPriority(task.priority || "Medium");
    };

    // Save edited task
    const saveEdit = async (e) => {
        e.preventDefault();

        const task = tasks.find(
            (item) => item._id === editingId
        );

        if (!task) return;

        try {
            await API.put(`/tasks/${editingId}`, {
                title: editTitle,
                description: editDescription,
                status: task.status,
                priority: editPriority
            });

            setEditingId(null);
            await loadTasks();
        } catch (err) {
            setError("Unable to edit task");
        }
    };

    // Update task status
    const updateTask = async (task) => {
        const status =
            task.status === "Completed" ? "Pending" : "Completed";

        try {
            await API.put(`/tasks/${task._id}`, {
                title: task.title,
                description: task.description,
                status,
                priority: task.priority || "Medium"
            });

            await loadTasks();
        } catch (err) {
            setError("Unable to update task");
        }
    };

    // Delete task
    const deleteTask = async (id) => {
        try {
            await API.delete(`/tasks/${id}`);
            await loadTasks();
        } catch (err) {
            setError("Unable to delete task");
        }
    };

    // Logout
    const handleLogout = () => {
        logout();
        navigate("/login");
    };

    // Statistics
    const completed = tasks.filter(
        (task) => task.status === "Completed"
    ).length;

    const pending = tasks.length - completed;

    // Search and filter
    const filteredTasks = tasks.filter((task) => {
        const matchesSearch = task.title
            .toLowerCase()
            .includes(search.toLowerCase());

        const matchesFilter =
            filter === "All" || task.status === filter;

        return matchesSearch && matchesFilter;
    });

    return (
        <div className="dashboard-layout">

            {/* Sidebar */}
            <aside className="sidebar">
                <h2 className="brand">
                    TeamFlow<span>.</span>
                </h2>

                <p className="menu-label">WORKSPACE</p>

                <div className="menu-item active">
                    <span>▦</span> Dashboard
                </div>

                <div className="menu-item">
                    <span>✓</span> My Tasks
                </div>

                <div className="sidebar-bottom">
                    <div className="profile">
                        <div className="avatar">
                            {(user?.name || "U")
                                .charAt(0)
                                .toUpperCase()}
                        </div>

                        <div>
                            <strong>{user?.name || "User"}</strong>
                            <small>Team Member</small>
                        </div>
                    </div>

                    <button
                        type="button"
                        className="logout-btn"
                        onClick={handleLogout}
                    >
                        Logout
                    </button>
                </div>
            </aside>

            {/* Main Dashboard */}
            <main className="main-content">

                <header className="topbar">
                    <div>
                        <p className="welcome-text">
                            WORKSPACE / OVERVIEW
                        </p>
                        <h1>Dashboard</h1>
                    </div>

                    <button
                        type="button"
                        className="primary-btn"
                        onClick={() => {
                            setShowForm((prev) => !prev);
                            setError("");
                        }}
                    >
                        {showForm ? "Cancel" : "+ Create Task"}
                    </button>
                </header>

                {/* Welcome Banner */}
                <section className="welcome-banner">
                    <div>
                        <p>YOUR WORKSPACE</p>

                        <h2>
                            Welcome back, {user?.name || "User"}!
                        </h2>

                        <span>
                            Stay organized. Get things done.
                        </span>
                    </div>

                    <div className="banner-icon">✦</div>
                </section>

                {/* Statistics */}
                <section className="stats-grid">

                    <div className="stat-card">
                        <p>Total Tasks</p>
                        <h2>{tasks.length}</h2>
                        <span>All your tasks</span>
                    </div>

                    <div className="stat-card">
                        <p>Pending Tasks</p>
                        <h2>{pending}</h2>
                        <span>Waiting to be completed</span>
                    </div>

                    <div className="stat-card">
                        <p>Completed Tasks</p>
                        <h2>{completed}</h2>
                        <span>Successfully completed</span>
                    </div>

                </section>

                {/* Create Task Form */}
                {showForm && (
                    <section className="task-form-card">
                        <h2>Create New Task</h2>

                        <form onSubmit={createTask}>
                            <input
                                type="text"
                                placeholder="Task title"
                                value={title}
                                onChange={(e) =>
                                    setTitle(e.target.value)
                                }
                                required
                            />

                            <textarea
                                placeholder="Task description"
                                value={description}
                                onChange={(e) =>
                                    setDescription(e.target.value)
                                }
                                required
                            />

                            <select
                                value={priority}
                                onChange={(e) =>
                                    setPriority(e.target.value)
                                }
                            >
                                <option value="Low">Low Priority</option>
                                <option value="Medium">Medium Priority</option>
                                <option value="High">High Priority</option>
                            </select>

                            <button
                                type="submit"
                                className="primary-btn"
                            >
                                Save Task
                            </button>
                        </form>
                    </section>
                )}

                {error && (
                    <p className="error-message">{error}</p>
                )}

                {/* Tasks Section */}
                <section className="tasks-section">

                    <div className="section-heading">
                        <div>
                            <h2>My Tasks</h2>
                            <p>Manage and track your work</p>
                        </div>
                    </div>

                    {/* Search and Filter */}
                    <div className="task-controls">
                        <input
                            type="text"
                            placeholder="Search tasks..."
                            value={search}
                            onChange={(e) =>
                                setSearch(e.target.value)
                            }
                        />

                        <select
                            value={filter}
                            onChange={(e) =>
                                setFilter(e.target.value)
                            }
                        >
                            <option value="All">All Tasks</option>
                            <option value="Pending">Pending</option>
                            <option value="Completed">Completed</option>
                        </select>
                    </div>

                    {/* Task List */}
                    <div className="task-list">

                        {filteredTasks.length === 0 ? (
                            <div className="empty-state">
                                <h3>No tasks found</h3>
                                <p>
                                    Create a task or change your search.
                                </p>
                            </div>
                        ) : (
                            filteredTasks.map((task) => (
                                <div
                                    className="task-card"
                                    key={task._id}
                                >
                                    {editingId === task._id ? (

                                        <form
                                            className="edit-form"
                                            onSubmit={saveEdit}
                                        >
                                            <input
                                                value={editTitle}
                                                onChange={(e) =>
                                                    setEditTitle(e.target.value)
                                                }
                                                placeholder="Task title"
                                                required
                                            />

                                            <textarea
                                                value={editDescription}
                                                onChange={(e) =>
                                                    setEditDescription(e.target.value)
                                                }
                                                placeholder="Task description"
                                                required
                                            />

                                            <select
                                                value={editPriority}
                                                onChange={(e) =>
                                                    setEditPriority(e.target.value)
                                                }
                                            >
                                                <option value="Low">Low Priority</option>
                                                <option value="Medium">Medium Priority</option>
                                                <option value="High">High Priority</option>
                                            </select>

                                            <button type="submit">
                                                Save Changes
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setEditingId(null)
                                                }
                                            >
                                                Cancel
                                            </button>
                                        </form>

                                    ) : (

                                        <>
                                            <div className="task-info">
                                                <h3>{task.title}</h3>

                                                <p>{task.description}</p>

                                                <span
                                                    className={`status ${
                                                        task.status === "Completed"
                                                            ? "completed"
                                                            : "pending"
                                                    }`}
                                                >
                                                    {task.status}
                                                </span>

                                                <span className={`priority priority-${(task.priority || "Medium").toLowerCase()}`}>
                                                    {task.priority || "Medium"} Priority
                                                </span>
                                            </div>

                                            <div className="task-actions">

                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        startEditing(task)
                                                    }
                                                >
                                                    Edit
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        updateTask(task)
                                                    }
                                                >
                                                    {task.status === "Completed"
                                                        ? "Reopen"
                                                        : "Complete"}
                                                </button>

                                                <button
                                                    type="button"
                                                    className="delete-btn"
                                                    onClick={() =>
                                                        deleteTask(task._id)
                                                    }
                                                >
                                                    Delete
                                                </button>

                                            </div>
                                        </>
                                    )}
                                </div>
                            ))
                        )}

                    </div>
                </section>

            </main>
        </div>
    );
}

export default Dashboard;
