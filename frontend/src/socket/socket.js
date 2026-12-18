import { io } from "socket.io-client"

const socket = io("http://localhost:5000", {
  autoConnect: false,
  reconnection: true,
  reconnectionAttempts: 5,
  reconnectionDelay: 1000,
  transports: ["polling", "websocket"],

  auth: (callback) => {
    callback({
      token: localStorage.getItem("token"),
    })
  },
})

socket.on("connect", () => {
  console.log("Connected to secure Quillance Socket.IO:", socket.id)
})

socket.on("connect_error", (error) => {
  console.error("Socket connection error:", error.message)
})

socket.on("disconnect", (reason) => {
  console.log("Disconnected from Quillance Socket.IO:", reason)
})

export default socket