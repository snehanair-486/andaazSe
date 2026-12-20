import { useEffect } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ToastBanner from './components/ToastBanner';
import LandingPage from './pages/LandingPage';
import Dashboard from './pages/Dashboard';
import RecordRecipe from './pages/RecordRecipe';
import ProcessingPage from './pages/ProcessingPage';
import RecipeDetails from './pages/RecipeDetails';
import Cookbook from './pages/Cookbook';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <div className="flex min-h-screen flex-col bg-[#FFF9F0] text-[#51372C]">
      <ScrollToTop />
      <Navbar />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/record" element={<RecordRecipe />} />
          <Route path="/processing" element={<ProcessingPage />} />
          <Route path="/recipe/:id" element={<RecipeDetails />} />
          <Route path="/cookbook" element={<Cookbook />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <Footer />
      <ToastBanner />
    </div>
  );
}
