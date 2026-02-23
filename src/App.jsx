import React from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ScrollToTop from './components/ScrollToTop';
import Home from './pages/Home';
import ProjectDetails from './pages/ProjectDetails';
import Admin from './pages/AddProject';
import ProjectManager from './pages/ProjectManager';
import Dashboard from './pages/Dashboard';
import EditProject from './pages/EditProject';
import { AnimatePresence, motion, useMotionValue, useSpring } from 'framer-motion';
import { Toaster } from 'react-hot-toast';

const GlobalBlob = () => {
  const cursorRef = React.useRef(null);

  React.useEffect(() => {
    let requestRef;
    let targetX = -100;
    let targetY = -100;
    let currentX = -100;
    let currentY = -100;

    const handleMouseMove = (e) => {
      targetX = e.clientX;
      targetY = e.clientY + 15; // Shift to the bottom
    };

    const updateCursor = () => {
      if (cursorRef.current) {
        // Smooth lerp (linear interpolation)
        currentX += (targetX - currentX) * 0.15;
        currentY += (targetY - currentY) * 0.15;

        cursorRef.current.style.transform = `translate3d(${currentX}px, ${currentY}px, 0) translate(-50%, -50%)`;
      }
      requestRef = requestAnimationFrame(updateCursor);
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    requestRef = requestAnimationFrame(updateCursor);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      cancelAnimationFrame(requestRef);
    };
  }, []);

  return (
    <div
      ref={cursorRef}
      className="fixed top-0 left-0 w-4 h-4 bg-orange-500/30 blur-[2px] rounded-full pointer-events-none z-[9999] global-blob will-change-transform"
      style={{ transform: "translate3d(-100px, -100px, 0) translate(-50%, -50%)" }}
    />
  );
};

const App = () => {
  const location = useLocation();

  return (
    <div>
      <GlobalBlob />
      <Navbar />

      <AnimatePresence mode='wait'>
        <Routes location={location} key={location.pathname}>
          <Route path="/" element={<Home />} />
          <Route path="/project/:id" element={<ProjectDetails />} />
          <Route path="/admin/create-project" element={<Admin />} />
          <Route path="/admin" element={<Dashboard />} />
          <Route path="/admin/manage-project" element={<ProjectManager />} />
          <Route path="/admin/edit-project/:id" element={<EditProject />} />
        </Routes>
      </AnimatePresence>

      <Footer />
      <ScrollToTop />
      <Toaster
        position="top-center"
        toastOptions={{
          duration: 3000,
          style: {
            background: '#141414',
            color: '#fff',
            border: '1px solid rgba(255,255,255,0.1)',
            borderRadius: '12px',
            fontSize: '14px',
            fontWeight: '500'
          },
          success: {
            iconTheme: {
              primary: '#10b981',
              secondary: '#fff',
            },
          },
        }}
      />
    </div>
  );
};

export default App;
