
import { useNavigate } from 'react-router-dom'

function Hero() {
  const navigate = useNavigate()

  const handleExplore = () => {
    navigate('/menu/demo?table=7')
  }

  const handleLearnMore = () => {
    document.getElementById('features')?.scrollIntoView({
      behavior: 'smooth'
    })
  }

  return (
    <main className="hero" id="home">
      <div className="hero-content">

        <span className="tagline">
          SMART RESTAURANT MANAGEMENT
        </span>

        <h1>
          The smarter way
          <span> run your restaurant.</span>
        </h1>

        <p>
          Manage digital menus, table orders and restaurant
          operations from one simple platform.
        </p>

        <div className="hero-buttons">
          <button
            className="primary-button"
            onClick={handleExplore}
          >
            Explore Platform
          </button>

          <button
            className="secondary-button"
            onClick={handleLearnMore}
          >
            Learn More
          </button>
        </div>

        <div className="hero-stats">
          <div>
            <h3>01</h3>
            <p>Digital Menu</p>
          </div>

          <div>
            <h3>02</h3>
            <p>Smart Ordering</p>
          </div>

          <div>
            <h3>03</h3>
            <p>Live Dashboard</p>
          </div>
        </div>

      </div>

      <div className="hero-visual">
        <div className="visual-card">

          <span className="visual-label">
            RESTAURANT OPERATIONS
          </span>

          <div className="visual-circle">
            <span>DF</span>
          </div>

          <h2>Everything connected.</h2>

          <p>
            From the customer's table to your kitchen.
          </p>

          <div className="visual-bottom">
            <span>MENU</span>
            <span>NFC</span>
            <span>ORDERS</span>
          </div>

        </div>
      </div>
    </main>
  )
}

export default Hero
