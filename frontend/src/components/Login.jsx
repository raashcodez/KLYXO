import { useState } from "react"
import Logo from "./Logo"

function Login({ onLogin }) {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  const handleLogin = async (e) => {
    e.preventDefault()
    setError("")
    setLoading(true)

    try {
      const response = await fetch(
        "http://localhost:5000/api/auth/login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ email, password }),
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || "Login failed")
      }

      if (!data.token) {
        throw new Error("Login token was not returned by the server")
      }

      localStorage.setItem("token", data.token)
      onLogin(data.token)

    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={styles.container}>
      <form onSubmit={handleLogin} style={styles.form}>

        <div style={styles.logo}>
          <Logo />
        </div>

        <h2 style={styles.heading}>Welcome Back!</h2>

        <p style={styles.subtitle}>
          Your workspace. Your team. Your ideas.
        </p>

        <div style={styles.inputGroup}>
          <label style={styles.label}>Email Address</label>
          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            style={styles.input}
          />
        </div>

        <div style={styles.inputGroup}>
          <label style={styles.label}>Password</label>
          <input
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            style={styles.input}
          />
        </div>

        {error && <p style={styles.error}>{error}</p>}

        <button
          type="submit"
          disabled={loading}
          style={{
            ...styles.button,
            opacity: loading ? 0.7 : 1,
          }}
        >
          {loading ? "Logging in..." : "Login to KLYXO"}
        </button>

        <p style={styles.footer}>
          CONNECT. COLLABORATE. CREATE.
        </p>

      </form>
    </div>
  )
}

const styles = {
  container: {
    minHeight: "100vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    background: "radial-gradient(circle at top, #32105c, #0b0614 65%)",
    fontFamily: "Arial, sans-serif",
    padding: "20px",
  },

  form: {
    background: "rgba(22, 13, 38, 0.96)",
    padding: "40px 32px",
    borderRadius: "18px",
    width: "360px",
    maxWidth: "100%",
    textAlign: "center",
    border: "1px solid #7135a5",
    boxShadow: "0 0 35px rgba(147, 51, 234, 0.2)",
  },

  logo: {
    display: "flex",
    justifyContent: "center",
    marginBottom: "30px",
  },

  heading: {
    color: "#ffffff",
    fontSize: "25px",
    marginBottom: "8px",
  },

  subtitle: {
    color: "#b9a5d0",
    fontSize: "14px",
    marginBottom: "28px",
  },

  inputGroup: {
    textAlign: "left",
    marginBottom: "18px",
  },

  label: {
    color: "#e9d5ff",
    fontSize: "13px",
    display: "block",
    marginBottom: "8px",
  },

  input: {
    width: "100%",
    padding: "13px",
    boxSizing: "border-box",
    background: "#211532",
    color: "white",
    border: "1px solid #604080",
    borderRadius: "8px",
    outline: "none",
  },

  button: {
    width: "100%",
    padding: "14px",
    marginTop: "12px",
    background: "linear-gradient(90deg, #9333ea, #6366f1)",
    color: "white",
    fontWeight: "bold",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
  },

  error: {
    color: "#f87171",
    fontSize: "13px",
  },

  footer: {
    color: "#c084fc",
    fontSize: "10px",
    letterSpacing: "2px",
    marginTop: "25px",
  },
}

export default Login
