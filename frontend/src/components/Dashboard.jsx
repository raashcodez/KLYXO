import { useEffect, useState } from "react"

const PROJECT_ID = "a3f56a1a-be9c-447e-8d16-f8d05ec0fead"

function Dashboard() {
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    const fetchTasks = async () => {
      try {
        const token = localStorage.getItem("token")

        const response = await fetch(
          `http://localhost:5000/api/tasks?projectId=${PROJECT_ID}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        )

        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.message || "Failed to load dashboard")
        }

        setTasks(data.tasks || [])
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    fetchTasks()
  }, [])

  const totalTasks = tasks.length
  const todoTasks = tasks.filter(task => task.status === "TODO").length
  const inProgressTasks = tasks.filter(task => task.status === "IN_PROGRESS").length
  const completedTasks = tasks.filter(task => task.status === "DONE").length

  const progress = totalTasks === 0
    ? 0
    : Math.round((completedTasks / totalTasks) * 100)

  if (loading) {
    return <p style={styles.message}>Loading dashboard...</p>
  }

  if (error) {
    return <p style={styles.error}>{error}</p>
  }

  return (
    <div style={styles.container}>

      <div style={styles.heading}>
        <h1 style={styles.title}>KLYXO Dashboard</h1>
        <p style={styles.subtitle}>
          Project overview and task analytics
        </p>
      </div>

      <div style={styles.grid}>
        <StatCard title="Total Tasks" value={totalTasks} />
        <StatCard title="To Do" value={todoTasks} />
        <StatCard title="In Progress" value={inProgressTasks} />
        <StatCard title="Completed" value={completedTasks} />
      </div>

      <div style={styles.progressBox}>
        <h2 style={styles.sectionTitle}>Project Progress</h2>

        <h1 style={styles.progressNumber}>{progress}%</h1>

        <div style={styles.progressBackground}>
          <div
            style={{
              ...styles.progressFill,
              width: `${progress}%`,
            }}
          />
        </div>

        <p style={styles.progressText}>
          {completedTasks} of {totalTasks} tasks completed
        </p>
      </div>

    </div>
  )
}

function StatCard({ title, value }) {
  return (
    <div style={styles.card}>
      <h3 style={styles.cardTitle}>{title}</h3>

      <h1 style={styles.cardValue}>{value}</h1>
    </div>
  )
}

const styles = {
  container: {
    padding: "40px",
    minHeight: "100vh",
    background: "#0f172a",
    fontFamily: "Arial, sans-serif",
    boxSizing: "border-box",
  },

  heading: {
    textAlign: "center",
    marginBottom: "35px",
  },

  title: {
    color: "#f8fafc",
    fontSize: "38px",
    fontWeight: "700",
    marginBottom: "12px",
  },

  subtitle: {
    color: "#c4b5fd",
    fontSize: "17px",
  },

  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
    gap: "24px",
    marginTop: "25px",
  },

  card: {
    padding: "28px 20px",
    background: "linear-gradient(145deg, #252044, #1e1b35)",
    border: "1px solid #514080",
    borderRadius: "18px",
    textAlign: "center",
    boxShadow: "0 8px 25px rgba(0,0,0,0.2)",
  },

  cardTitle: {
    color: "#c4b5fd",
    fontSize: "17px",
    fontWeight: "600",
    marginBottom: "20px",
  },

  cardValue: {
    fontSize: "36px",
    color: "#a78bfa",
    margin: "0",
  },

  progressBox: {
    marginTop: "35px",
    padding: "35px",
    background: "linear-gradient(145deg, #252044, #1e1b35)",
    border: "1px solid #514080",
    borderRadius: "18px",
    textAlign: "center",
    boxShadow: "0 8px 25px rgba(0,0,0,0.2)",
  },

  sectionTitle: {
    color: "#f8fafc",
    fontSize: "25px",
    marginBottom: "20px",
  },

  progressNumber: {
    color: "#a78bfa",
    fontSize: "48px",
    margin: "15px 0 25px",
  },

  progressBackground: {
    width: "100%",
    height: "14px",
    background: "#383151",
    borderRadius: "20px",
    overflow: "hidden",
  },

  progressFill: {
    height: "100%",
    background: "linear-gradient(90deg, #7c3aed, #c084fc)",
    borderRadius: "20px",
    transition: "width 0.4s ease",
  },

  progressText: {
    color: "#cbd5e1",
    marginTop: "18px",
    fontSize: "15px",
  },

  message: {
    color: "#f8fafc",
    padding: "30px",
  },

  error: {
    color: "#f87171",
    padding: "30px",
  },
}

export default Dashboard
