
function Navbar() {
  return (
    <nav className="navbar">
      <h2 className="logo">DineFlow</h2>

      <div className="nav-links">
        <a href="#home">Home</a>
        <a href="#features">Features</a>
        <a href="#contact">Contact</a>
      </div>

      <button className="nav-button">
        Get Started
      </button>
    </nav>
  )
}

export default Navbar
