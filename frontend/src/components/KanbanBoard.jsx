import { useEffect, useState } from "react"

import {
  DndContext,
  PointerSensor,
  useSensor,
  useSensors,
  useDroppable,
  pointerWithin,
  rectIntersection
} from "@dnd-kit/core"

import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy
} from "@dnd-kit/sortable"

import { CSS } from "@dnd-kit/utilities"

import CreateTask from "./CreateTask"
import socket from "../socket/socket"

const PROJECT_ID = "a3f56a1a-be9c-447e-8d16-f8d05ec0fead"
const API_URL = "http://localhost:5000/api/tasks"

const columns = [
  { id: "TODO", title: "TO DO" },
  { id: "IN_PROGRESS", title: "IN PROGRESS" },
  { id: "DONE", title: "DONE" }
]

// Task card
function TaskCard({ task, onEdit, onDelete }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging
  } = useSortable({ id: task.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1
  }

  return (
    <div
      ref={setNodeRef}
      style={{ ...styles.task, ...style }}
      {...attributes}
      {...listeners}
    >
      <h4>{task.title}</h4>

      <p>{task.description || "No description"}</p>

      <strong>Priority: {task.priority}</strong>

      <div style={styles.actions}>
        <button
          style={styles.editButton}
          onPointerDown={(event) => event.stopPropagation()}
          onClick={(event) => {
            event.stopPropagation()
            onEdit(task)
          }}
        >
          Edit
        </button>

        <button
          style={styles.deleteButton}
          onPointerDown={(event) => event.stopPropagation()}
          onClick={(event) => {
            event.stopPropagation()
            onDelete(task.id)
          }}
        >
          Delete
        </button>
      </div>
    </div>
  )
}

// Droppable Kanban column
function KanbanColumn({ column, tasks, onEdit, onDelete }) {
  const { setNodeRef, isOver } = useDroppable({
    id: column.id
  })

  return (
    <div
      ref={setNodeRef}
      style={{
        ...styles.column,
        background: isOver ? "#38265c" : "#211b38"
      }}
    >
      <h3 style={styles.columnTitle}>
        {column.title} ({tasks.length})
      </h3>

      <SortableContext
        items={tasks.map((task) => task.id)}
        strategy={verticalListSortingStrategy}
      >
        {tasks.map((task) => (
          <TaskCard
            key={task.id}
            task={task}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        ))}
      </SortableContext>
    </div>
  )
}

function KanbanBoard() {
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)

  const token = localStorage.getItem("token")

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5
      }
    })
  )

  /// Fetch tasks
  useEffect(() => {
    let cancelled = false

    const loadTasks = async () => {
      try {
        const response = await fetch(
          `${API_URL}?projectId=${PROJECT_ID}`,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        )

        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.message || "Unable to fetch tasks")
        }

        if (!cancelled) {
          setTasks(data.tasks || [])
        }
      } catch (error) {
        if (!cancelled) {
          console.error("Fetch tasks error:", error)
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    loadTasks()

    return () => {
      cancelled = true
    }
  }, [token])

  // Socket.IO real-time collaboration
  useEffect(() => {
    const joinProject = () => {
      socket.emit("join-project", PROJECT_ID)
    }

    const handleTaskCreated = (task) => {
      if (task.projectId !== PROJECT_ID) return

      setTasks((previous) => {
        if (previous.some((item) => item.id === task.id)) {
          return previous
        }

        return [...previous, task]
      })
    }

    const handleTaskUpdated = (task) => {
      setTasks((previous) =>
        previous.map((item) =>
          item.id === task.id ? task : item
        )
      )
    }

    const handleTaskDeleted = (taskId) => {
      setTasks((previous) =>
        previous.filter((item) => item.id !== taskId)
      )
    }

    const handleStatusUpdated = (task) => {
      setTasks((previous) =>
        previous.map((item) =>
          item.id === task.id ? task : item
        )
      )
    }

    socket.on("connect", joinProject)
    socket.on("task-created", handleTaskCreated)
    socket.on("task-updated", handleTaskUpdated)
    socket.on("task-deleted", handleTaskDeleted)
    socket.on("task-status-updated", handleStatusUpdated)

    if (socket.connected) {
      joinProject()
    } else {
      socket.connect()
    }

    return () => {
      if (socket.connected) {
        socket.emit("leave-project", PROJECT_ID)
      }

      socket.off("connect", joinProject)
      socket.off("task-created", handleTaskCreated)
      socket.off("task-updated", handleTaskUpdated)
      socket.off("task-deleted", handleTaskDeleted)
      socket.off("task-status-updated", handleStatusUpdated)

      socket.disconnect()
    }
  }, [])

  // Create task callback
  const handleTaskCreated = (newTask) => {
    setTasks((previous) => {
      if (previous.some((task) => task.id === newTask.id)) {
        return previous
      }

      return [...previous, newTask]
    })
  }

  // Edit task
  const handleEditTask = async (task) => {
    const title = prompt("Enter new task title:", task.title)

    if (title === null || title.trim().length < 2) return

    const description = prompt(
      "Enter task description:",
      task.description || ""
    )

    if (description === null) return

    const priority = prompt(
      "Enter priority: LOW, MEDIUM or HIGH",
      task.priority
    )

    if (priority === null) return

    const validPriority = priority.toUpperCase()

    if (!["LOW", "MEDIUM", "HIGH"].includes(validPriority)) {
      alert("Please enter LOW, MEDIUM or HIGH")
      return
    }

    try {
      const response = await fetch(`${API_URL}/${task.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          title: title.trim(),
          description,
          priority: validPriority
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || "Unable to update task")
      }

      setTasks((previous) =>
        previous.map((item) =>
          item.id === task.id ? data.task : item
        )
      )

      alert("Task updated successfully!")
    } catch (error) {
      alert(error.message)
    }
  }

  // Delete task
  const handleDeleteTask = async (taskId) => {
    if (!window.confirm("Are you sure you want to delete this task?")) {
      return
    }

    try {
      const response = await fetch(`${API_URL}/${taskId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`
        }
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || "Unable to delete task")
      }

      setTasks((previous) =>
        previous.filter((task) => task.id !== taskId)
      )

      alert("Task deleted successfully!")
    } catch (error) {
      alert(error.message)
    }
  }

  // Drag and drop status update
  const handleDragEnd = async (event) => {
    const { active, over } = event

    if (!over) return

    const draggedTask = tasks.find(
      (task) => task.id === active.id
    )

    if (!draggedTask) return

    const destinationColumn = columns.find(
      (column) => column.id === over.id
    )

    const destinationTask = tasks.find(
      (task) => task.id === over.id
    )

    const newStatus = destinationColumn
      ? destinationColumn.id
      : destinationTask?.status

    if (!newStatus || draggedTask.status === newStatus) return

    const previousTasks = tasks

    setTasks((previous) =>
      previous.map((task) =>
        task.id === active.id
          ? { ...task, status: newStatus }
          : task
      )
    )

    try {
      const response = await fetch(
        `${API_URL}/${active.id}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            status: newStatus
          })
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || "Unable to update task status")
      }

      setTasks((previous) =>
        previous.map((task) =>
          task.id === active.id ? data.task : task
        )
      )

      console.log("Task status updated:", data.task)
    } catch (error) {
      setTasks(previousTasks)
      console.error("Drag and drop error:", error)
      alert(error.message)
    }
  }

  if (loading) {
    return <p style={styles.loading}>Loading Quillance tasks...</p>
  }

  return (
    <div style={styles.container}>
      <h2 style={styles.heading}>KLYXO Kanban Board</h2>

      <CreateTask onTaskCreated={handleTaskCreated} />

      <DndContext
        sensors={sensors}
        collisionDetection={(args) =>
          pointerWithin(args).length
            ? pointerWithin(args)
            : rectIntersection(args)
        }
        onDragEnd={handleDragEnd}
      >
        <div style={styles.board}>
          {columns.map((column) => (
            <KanbanColumn
              key={column.id}
              column={column}
              tasks={tasks.filter(
                (task) => task.status === column.id
              )}
              onEdit={handleEditTask}
              onDelete={handleDeleteTask}
            />
          ))}
        </div>
      </DndContext>
    </div>
  )
}

const styles = {
  loading: {
    color: "#c4b5fd",
    textAlign: "center",
    padding: "30px",
    fontSize: "18px",
  },

  container: {
    padding: "35px",
    background: "#0f172a",
    minHeight: "100vh",
    boxSizing: "border-box",
  },

  heading: {
    color: "#f8fafc",
    textAlign: "center",
    fontSize: "30px",
    marginBottom: "25px",
  },

  board: {
    display: "flex",
    gap: "22px",
    marginTop: "30px",
    alignItems: "flex-start",
    flexWrap: "wrap",
  },

  column: {
    flex: "1",
    minWidth: "250px",
    minHeight: "350px",
    padding: "18px",
    borderRadius: "15px",
    border: "1px solid #514080",
    background: "#211b38",
  },

  columnTitle: {
    color: "#c4b5fd",
    textAlign: "center",
    fontSize: "17px",
    marginBottom: "20px",
  },

  task: {
    background: "#30264a",
    color: "#f8fafc",
    padding: "18px",
    marginBottom: "14px",
    borderRadius: "12px",
    border: "1px solid #514080",
    boxShadow: "0 4px 12px rgba(0,0,0,0.2)",
    cursor: "grab",
  },

  actions: {
    display: "flex",
    gap: "10px",
    marginTop: "12px",
  },

  editButton: {
    backgroundColor: "#7c3aed",
    color: "white",
    padding: "8px 14px",
    border: "none",
    borderRadius: "7px",
    cursor: "pointer",
  },

  deleteButton: {
    backgroundColor: "#dc2626",
    color: "white",
    padding: "8px 14px",
    border: "none",
    borderRadius: "7px",
    cursor: "pointer",
  },
}

export default KanbanBoard
