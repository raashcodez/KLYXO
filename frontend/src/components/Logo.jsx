function Logo() {
  return (
    <div style={styles.container}>
      <img
        src="/klyxo-logo-transparent-v2.png"
        alt="KLYXO - Connect Collaborate Create"
        style={styles.image}
      />
    </div>
  )
}

const styles = {
  container: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    background: "transparent",
  },

  image: {
    width: "300px",
    height: "auto",
    objectFit: "contain",
    display: "block",
    mixBlendMode: "lighten",
  },
}

export default Logo