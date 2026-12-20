import { BackToTop } from './components/BackToTop';
import { Contact } from './components/Contact';
import { DatasheetHeader } from './components/DatasheetHeader';
import { Education } from './components/Education';
import { Experience } from './components/Experience';
import { Footer } from './components/Footer';
import { Hero } from './components/Hero';
import { Nav } from './components/Nav';
import { Projects } from './components/Projects';
import { ScrollProgress } from './components/ScrollProgress';
import { Recognition } from './components/Recognition';
import { Skills } from './components/Skills';
import { TelemetryBar } from './components/TelemetryBar';
import { Terminal } from './components/Terminal';
import { useDatasheetMode } from './hooks/useDatasheetMode';
import { useReveal } from './hooks/useReveal';
import { useSpotlight } from './hooks/useSpotlight';
import { DatasheetContext } from './lib/datasheet';

export default function App() {
  const { on, toggle, setOn } = useDatasheetMode();
  useReveal();
  useSpotlight();

  return (
    <DatasheetContext.Provider value={on}>
      <a className="skip-link" href="#main">Skip to content</a>
      <TelemetryBar datasheet={on} onToggleDatasheet={toggle} />
      <Nav />
      <ScrollProgress />
      <DatasheetHeader onExit={() => setOn(false)} />
      <main id="main" tabIndex={-1}>
        <Hero />
        <Experience />
        <Projects />
        <Skills />
        <Recognition />
        <Education />
        <Contact />
      </main>
      <Footer />
      <BackToTop />
      <Terminal datasheet={on} onToggleDatasheet={toggle} />
    </DatasheetContext.Provider>
  );
}
