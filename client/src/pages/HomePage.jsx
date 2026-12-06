
import Navbar from '../components/Navbar'
import Hero from '../components/Hero'
import Features from '../components/Features'

function HomePage() {
  return (
    <div className="app">
      <Navbar />
      <Hero />
      <Features />

      <footer id="contact">
        DineFlow © 2026. Restaurant technology simplified.
      </footer>
    </div>
  )
}

export default HomePage
