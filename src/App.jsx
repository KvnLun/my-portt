import OceanScene from "./components/OceanScene.jsx";
import Nav from "./components/Nav.jsx";
import { Hero, About, Skills, Projects, Experience, Contact } from "./components/Sections.jsx";
import "./App.css";

export default function App() {
  return (
    <div className="app">
      <div className="scene-wrap">
        <OceanScene />
        <div className="scene-overlay" />
      </div>

      <Nav />

      <main>
        <Hero />
        <About />
        <Skills />
        <Projects />
        <Experience />
        <Contact />
      </main>
    </div>
  );
}
