import { useState } from "react"
import KanbanBoard from "./components/KanbanBoard"
import Dashboard from "./components/Dashboard"
import Login from "./components/Login"
import Logo from "./components/Logo"
import socket from "./socket/socket"

function App() {
  const [token, setToken] = useState(() => localStorage.getItem("token"))
  const [activePage, setActivePage] = useState("dashboard")

  const handleLogout = () => {
    localStorage.removeItem("token")
    socket.disconnect()
    setToken(null)
    setActivePage("dashboard")
  }

  if (!token) {
    return <Login onLogin={setToken} />
  }

  return (
    <div style={styles.app}>
      <nav style={styles.navbar}>
        <Logo />

        <div style={styles.links}>
          <button onClick={() => setActivePage("dashboard")} style={styles.button}>
            Dashboard
          </button>

          <button onClick={() => setActivePage("tasks")} style={styles.button}>
            Kanban Board
          </button>

          <button onClick={handleLogout} style={styles.logoutButton}>
            Logout
          </button>
        </div>
      </nav>

      <main style={styles.main}>
        {activePage === "dashboard" ? <Dashboard /> : <KanbanBoard />}
      </main>
    </div>
  )
}

const styles = {
  app: {
    minHeight: "100vh",
    backgroundColor: "#0f172a",
    color: "white"
  },

  navbar: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "15px 30px",
    backgroundColor: "#1e1b4b",
    borderBottom: "1px solid #7c3aed",
    flexWrap: "wrap",
    gap: "15px"
  },

  links: {
    display: "flex",
    gap: "10px",
    flexWrap: "wrap"
  },

  button: {
    padding: "10px 15px",
    border: "1px solid #9333ea",
    borderRadius: "8px",
    cursor: "pointer",
    backgroundColor: "#6b21a8",
    color: "white",
    fontWeight: "600"
  },

  logoutButton: {
    padding: "10px 15px",
    border: "1px solid #dc2626",
    borderRadius: "8px",
    cursor: "pointer",
    backgroundColor: "#991b1b",
    color: "white",
    fontWeight: "600"
  },

  main: {
    padding: "20px"
  }
}

export default App
