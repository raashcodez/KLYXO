import { useState } from "react"

const PROJECT_ID = "a3f56a1a-be9c-447e-8d16-f8d05ec0fead"

function CreateTask({ onTaskCreated }) {
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [priority, setPriority] = useState("MEDIUM")
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState("")

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setMessage("")

    try {
      const token = localStorage.getItem("token")

      const response = await fetch(
        "http://localhost:5000/api/tasks",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            title,
            description,
            priority,
            projectId: PROJECT_ID,
          }),
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || "Task creation failed")
      }

      setMessage("Task created successfully!")
      setTitle("")
      setDescription("")
      setPriority("MEDIUM")

      onTaskCreated?.(data.task)
    } catch (error) {
      setMessage(error.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} style={styles.form}>
      <h2 style={styles.heading}>Create New Task</h2>

      <input
        type="text"
        placeholder="Enter task title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        required
        minLength={2}
        style={styles.input}
      />

      <textarea
        placeholder="Enter task description"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        style={styles.textarea}
      />

      <select
        value={priority}
        onChange={(e) => setPriority(e.target.value)}
        style={styles.input}
      >
        <option value="LOW">Low Priority</option>
        <option value="MEDIUM">Medium Priority</option>
        <option value="HIGH">High Priority</option>
      </select>

      <button
        type="submit"
        disabled={loading}
        style={{
          ...styles.button,
          opacity: loading ? 0.7 : 1,
          cursor: loading ? "not-allowed" : "pointer",
        }}
      >
        {loading ? "Creating..." : "Create Task"}
      </button>

      {message && (
        <p style={styles.message}>
          {message}
        </p>
      )}
    </form>
  )
}

const styles = {
  form: {
    width: "100%",
    maxWidth: "720px",
    boxSizing: "border-box",
    padding: "30px",
    marginBottom: "30px",
    background: "linear-gradient(145deg, #211b38, #17132b)",
    border: "1px solid #57417c",
    borderRadius: "18px",
    boxShadow: "0 12px 35px rgba(0,0,0,0.25)",
  },

  heading: {
    color: "#f8f7fc",
    textAlign: "center",
    fontSize: "26px",
    marginBottom: "22px",
  },

  input: {
    width: "100%",
    padding: "14px",
    marginBottom: "16px",
    boxSizing: "border-box",
    backgroundColor: "#111827",
    color: "#f8f7fc",
    border: "1px solid #57417c",
    borderRadius: "10px",
    outline: "none",
    fontSize: "15px",
  },

  textarea: {
    width: "100%",
    minHeight: "110px",
    padding: "14px",
    marginBottom: "16px",
    boxSizing: "border-box",
    resize: "vertical",
    backgroundColor: "#111827",
    color: "#f8f7fc",
    border: "1px solid #57417c",
    borderRadius: "10px",
    outline: "none",
    fontSize: "15px",
  },

  button: {
    display: "block",
    margin: "8px auto 0",
    padding: "13px 28px",
    background: "linear-gradient(135deg, #7c3aed, #9333ea)",
    color: "#ffffff",
    border: "1px solid #a78bfa",
    borderRadius: "10px",
    fontSize: "16px",
    fontWeight: "600",
    transition: "0.3s ease",
  },

  message: {
    marginTop: "18px",
    textAlign: "center",
    color: "#c4b5fd",
    fontWeight: "500",
  },
}

export default CreateTask
