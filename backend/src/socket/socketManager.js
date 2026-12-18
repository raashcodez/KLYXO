let io

export const setSocketIO = (socketServer) => {
  io = socketServer
}

export const getSocketIO = () => {
  if (!io) {
    throw new Error("Socket.IO has not been initialized")
  }

  return io
}

export const emitToProject = (projectId, event, data) => {
  if (!io) {
    console.error("Socket.IO is not initialized")
    return
  }

  io.to(`project-${projectId}`).emit(event, data)
}