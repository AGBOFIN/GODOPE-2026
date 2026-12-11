import Header from './components/Header.jsx';
import Hero from './components/Hero.jsx';
import Programme from './components/Programme.jsx';
import Stands from './components/Stands.jsx';
import AmiMystere from './components/AmiMystere.jsx';
import Inscription from './components/Inscription.jsx';
import Faq from './components/FAQ.jsx';
import Footer from './components/Footer.jsx';
import Admin from './components/Admin.jsx';

export default function App() {
  const isAdmin = window.location.pathname === '/admin';
  if (isAdmin) return <Admin />;

  return (
    <>
      <Header />
      <main>
        <Hero />
        <Programme />
        <Stands />
        <AmiMystere />
        <Inscription />
        <Faq />
      </main>
      <Footer />
    </>
  );
}
