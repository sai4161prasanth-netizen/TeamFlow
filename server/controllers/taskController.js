
const Task = require("../models/Task");

// Create Task
const createTask = async (req, res) => {
    try {
        const { title, description, priority } = req.body;

        if (!title) {
            return res.status(400).json({
                success: false,
                message: "Task title is required"
            });
        }

        const task = await Task.create({
            title,
            description,
            priority: priority || "Medium",
            user: req.user.id
        });

        res.status(201).json({
            success: true,
            message: "Task created successfully",
            task
        });

    } catch (error) {
        console.error("Create Task Error:", error);
        res.status(500).json({
            success: false,
            message: "Failed to create task"
        });
    }
};

// Get All Tasks
const getTasks = async (req, res) => {
    try {
        const tasks = await Task.find({ user: req.user.id }).sort({
            createdAt: -1
        });

        res.status(200).json({
            success: true,
            count: tasks.length,
            tasks
        });

    } catch (error) {
        console.error("Get Tasks Error:", error);
        res.status(500).json({
            success: false,
            message: "Failed to fetch tasks"
        });
    }
};

// Update Task
const updateTask = async (req, res) => {
    try {
        const { title, description, status, priority } = req.body;

        console.log("Update Task Data:", req.body);

        const task = await Task.findOneAndUpdate(
            { _id: req.params.id, user: req.user.id },
            {
                title,
                description,
                status,
                priority
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!task) {
            return res.status(404).json({
                success: false,
                message: "Task not found"
            });
        }

        console.log("Updated Task:", task);

        res.status(200).json({
            success: true,
            message: "Task updated successfully",
            task
        });

    } catch (error) {
        console.error("Update Task Error:", error);
        res.status(500).json({
            success: false,
            message: "Failed to update task"
        });
    }
};

// Delete Task
const deleteTask = async (req, res) => {
    try {
        const task = await Task.findOneAndDelete({
            _id: req.params.id,
            user: req.user.id
        });

        if (!task) {
            return res.status(404).json({
                success: false,
                message: "Task not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Task deleted successfully"
        });

    } catch (error) {
        console.error("Delete Task Error:", error);
        res.status(500).json({
            success: false,
            message: "Failed to delete task"
        });
    }
};

module.exports = {
    createTask,
    getTasks,
    updateTask,
    deleteTask
};
