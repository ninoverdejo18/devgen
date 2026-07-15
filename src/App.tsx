import React, { useRef, useEffect } from "react";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import BentoGrid from "./components/BentoGrid";
import InteractiveShowcase from "./components/InteractiveShowcase";
import Testimonials from "./components/Testimonials";
import TechStack from "./components/TechStack";
import FAQ from "./components/FAQ";
import ClosingCTA from "./components/ClosingCTA";
import { useTheme } from "./themes/ThemeProvider";
import { ExternalLink } from "lucide-react";
import { motion } from "motion/react";
import Lenis from "lenis";
import AdminLogin from "./components/AdminLogin";
import AdminDashboard from "./components/AdminDashboard";
import ClientLogin from "./components/ClientLogin";
import ClientPortal from "./components/ClientPortal";

interface MainAppContentProps {
  onAdminClick?: () => void;
  onClientClick?: () => void;
}

function MainAppContent({ onAdminClick, onClientClick }: MainAppContentProps) {
  const formRef = useRef<HTMLDivElement | null>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const { currentTheme, activeThemeId } = useTheme();

  useEffect(() => {
    const lenis = new Lenis({
      lerp: 0.07, // Custom linear interpolation for that classic, premium Locomotive inertia feel
      wheelMultiplier: 0.9, // Balanced scroll speed sensitivity
      orientation: "vertical",
      gestureOrientation: "vertical",
      smoothWheel: true,
    });

    lenisRef.current = lenis;

    function raf(time: number) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }

    requestAnimationFrame(raf);

    return () => {
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // Helper function to smooth scroll to the closing CTA form
  const handleScrollToForm = () => {
    if (lenisRef.current && formRef.current) {
      lenisRef.current.scrollTo(formRef.current);
    } else {
      formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  // Helper function to smooth scroll to methodology/how-we-work
  const handleScrollToMethodology = () => {
    const target = document.getElementById("how-we-work");
    if (lenisRef.current && target) {
      lenisRef.current.scrollTo(target);
    } else {
      target?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  // Helper function to smooth scroll to FAQ section
  const handleScrollToFAQ = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    const target = document.getElementById("faq");
    if (lenisRef.current && target) {
      lenisRef.current.scrollTo(target);
    } else {
      target?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <div 
      className="relative min-h-screen bg-bg-color text-primary-text-color transition-colors duration-400 selection:bg-accent-color selection:text-background-color"
      style={{
        fontFamily: "var(--font-body)"
      }}
    >
      
      {/* 1. Global Navigation Bar */}
      <Navbar onContactClick={handleScrollToForm} />

      {/* Main Core Layout */}
      <main>
        {/* 3. Hero Header Section */}
        <Hero 
          onPrimaryClick={handleScrollToForm} 
          onSecondaryClick={handleScrollToMethodology} 
        />

        {/* 4. Services Bento Grid Section */}
        <BentoGrid />

        {/* 5. Interactive Showcase Section */}
        <InteractiveShowcase />

        {/* 7. High-Glow Tech Stack Grid */}
        <TechStack />

        {/* 6. Testimonial Swipe Showcase */}
        <Testimonials />

        {/* FAQ Section */}
        <FAQ />

        {/* 8. Dark Closing 2-Step Lead Capture Form */}
        <ClosingCTA formRef={formRef} />
      </main>

      {/* 9. Dynamic Developer-Centric Theme-Aware Footer */}
      <footer className="bg-surface-color text-secondary-text-color font-sans text-xs tracking-wider py-14 px-4 sm:px-6 lg:px-8 border-t border-border-color transition-colors duration-400">
        <div className="mx-auto max-w-7xl flex flex-col md:flex-row items-center justify-between gap-8 text-center md:text-left">
          
          {/* Copyrights and Identity */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-center md:justify-start gap-2 text-primary-text-color font-display font-bold text-xs tracking-tight">
              <span className="h-2 w-2 rounded-full bg-accent-color animate-ping"></span>
              DEVENGINE AGENCY
            </div>
            <span>© {new Date().getFullYear()} DevEngine. All rights reserved. • Created by <a href="https://nverdejo.vercel.app/" target="_blank" rel="noopener noreferrer" className="text-primary-text-color font-medium hover:text-accent-color transition-colors underline decoration-dotted underline-offset-4">Niño Verdejo</a></span>
          </div>

          {/* Social connections & FAQ link */}
          <div className="flex flex-wrap gap-4 sm:gap-6 font-mono text-[10px] uppercase items-center justify-center">
            <a href="#faq" onClick={handleScrollToFAQ} className="hover:text-accent-color transition-colors flex items-center gap-1 font-bold text-accent-color">
              FAQ
            </a>
            <span className="opacity-30">|</span>
            
            {/* Admin and Client gateways trigger buttons */}
            <button 
              onClick={onAdminClick} 
              className="hover:text-accent-color transition-colors flex items-center gap-1 font-mono text-[10px] uppercase font-bold text-secondary-text-color cursor-pointer focus:outline-none"
            >
              Admin Portal
            </button>
            <span className="opacity-30 hidden sm:inline">|</span>
            <button 
              onClick={onClientClick} 
              className="hover:text-accent-color transition-colors flex items-center gap-1 font-mono text-[10px] uppercase font-bold text-secondary-text-color cursor-pointer focus:outline-none"
            >
              Client Portal
            </button>
            <span className="opacity-30 hidden sm:inline">|</span>

            <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="hover:text-accent-color transition-colors flex items-center gap-1">
              GitHub <ExternalLink className="h-2.5 w-2.5" />
            </a>
            <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" className="hover:text-accent-color transition-colors flex items-center gap-1">
              Twitter <ExternalLink className="h-2.5 w-2.5" />
            </a>
            <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" className="hover:text-accent-color transition-colors flex items-center gap-1">
              LinkedIn <ExternalLink className="h-2.5 w-2.5" />
            </a>
          </div>

        </div>
      </footer>

    </div>
  );
}

export type AppPathType = "main" | "admin-login" | "admin-dashboard" | "client-login" | "client-dashboard";

export default function App() {
  const [currentPath, setCurrentPath] = React.useState<AppPathType>(() => {
    const path = window.location.pathname;
    const hash = window.location.hash;
    
    // Check if authenticated
    const adminSaved = localStorage.getItem("devengine-admin-session");
    const isAdminAuthenticated = adminSaved ? JSON.parse(adminSaved).isLoggedIn : false;

    const clientSaved = localStorage.getItem("devengine-client-session");
    const isClientAuthenticated = clientSaved ? JSON.parse(clientSaved).isLoggedIn : false;

    if (path === "/admin/login" || path === "/admin" || path === "/admin/") {
      return "admin-login";
    }
    if (path === "/admin/dashboard") {
      return isAdminAuthenticated ? "admin-dashboard" : "admin-login";
    }
    if (path === "/client/login" || path === "/client" || path === "/client/") {
      return "client-login";
    }
    if (path === "/client/portal" || path === "/client/dashboard") {
      return isClientAuthenticated ? "client-dashboard" : "client-login";
    }
    if (hash === "#admin-login" || hash === "#/admin/login") {
      return "admin-login";
    }
    if (hash === "#admin-dashboard" || hash === "#/admin/dashboard") {
      return isAdminAuthenticated ? "admin-dashboard" : "admin-login";
    }
    if (hash === "#client-login" || hash === "#/client/login") {
      return "client-login";
    }
    if (hash === "#client-portal" || hash === "#client-dashboard" || hash === "#/client/portal" || hash === "#/client/dashboard") {
      return isClientAuthenticated ? "client-dashboard" : "client-login";
    }
    return "main";
  });

  const [adminSession, setAdminSession] = React.useState<any>(() => {
    const saved = localStorage.getItem("devengine-admin-session");
    try {
      return saved ? JSON.parse(saved) : null;
    } catch (e) {
      return null;
    }
  });

  const [clientSession, setClientSession] = React.useState<any>(() => {
    const saved = localStorage.getItem("devengine-client-session");
    try {
      return saved ? JSON.parse(saved) : null;
    } catch (e) {
      return null;
    }
  });

  React.useEffect(() => {
    const handleLocationChange = () => {
      const path = window.location.pathname;
      const hash = window.location.hash;
      
      const adminSaved = localStorage.getItem("devengine-admin-session");
      const isAdminAuthenticated = adminSaved ? JSON.parse(adminSaved).isLoggedIn : false;

      const clientSaved = localStorage.getItem("devengine-client-session");
      const isClientAuthenticated = clientSaved ? JSON.parse(clientSaved).isLoggedIn : false;

      if (path === "/admin/login" || path === "/admin" || path === "/admin/") {
        setCurrentPath("admin-login");
      } else if (path === "/admin/dashboard") {
        if (isAdminAuthenticated) {
          setCurrentPath("admin-dashboard");
        } else {
          window.history.replaceState({}, "", "/admin/login");
          window.location.hash = "admin-login";
          setCurrentPath("admin-login");
        }
      } else if (path === "/client/login" || path === "/client" || path === "/client/") {
        setCurrentPath("client-login");
      } else if (path === "/client/portal" || path === "/client/dashboard") {
        if (isClientAuthenticated) {
          setCurrentPath("client-dashboard");
        } else {
          window.history.replaceState({}, "", "/client/login");
          window.location.hash = "client-login";
          setCurrentPath("client-login");
        }
      } else if (hash === "#admin-login" || hash === "#/admin/login") {
        setCurrentPath("admin-login");
      } else if (hash === "#admin-dashboard" || hash === "#/admin/dashboard") {
        if (isAdminAuthenticated) {
          setCurrentPath("admin-dashboard");
        } else {
          window.location.hash = "admin-login";
          setCurrentPath("admin-login");
        }
      } else if (hash === "#client-login" || hash === "#/client/login") {
        setCurrentPath("client-login");
      } else if (hash === "#client-portal" || hash === "#client-dashboard" || hash === "#/client/portal" || hash === "#/client/dashboard") {
        if (isClientAuthenticated) {
          setCurrentPath("client-dashboard");
        } else {
          window.location.hash = "client-login";
          setCurrentPath("client-login");
        }
      } else {
        setCurrentPath("main");
      }
    };

    window.addEventListener("popstate", handleLocationChange);
    window.addEventListener("hashchange", handleLocationChange);
    return () => {
      window.removeEventListener("popstate", handleLocationChange);
      window.removeEventListener("hashchange", handleLocationChange);
    };
  }, []);

  const handleAdminLoginSuccess = (sessionData: { username: string; role: any; email: string }) => {
    const newSession = {
      isLoggedIn: true,
      username: sessionData.username,
      role: sessionData.role,
      email: sessionData.email,
      loginTime: new Date().toISOString()
    };
    localStorage.setItem("devengine-admin-session", JSON.stringify(newSession));
    setAdminSession(newSession);
    
    window.history.pushState({}, "", "/admin/dashboard");
    window.location.hash = "admin-dashboard";
    setCurrentPath("admin-dashboard");
  };

  const handleAdminLogout = () => {
    localStorage.removeItem("devengine-admin-session");
    setAdminSession(null);
    
    window.history.pushState({}, "", "/");
    window.location.hash = "";
    setCurrentPath("main");
  };

  const handleClientLoginSuccess = (sessionData: { clientName: string; email: string; clientId: string }) => {
    const newSession = {
      isLoggedIn: true,
      clientName: sessionData.clientName,
      email: sessionData.email,
      clientId: sessionData.clientId,
      loginTime: new Date().toISOString()
    };
    localStorage.setItem("devengine-client-session", JSON.stringify(newSession));
    setClientSession(newSession);
    
    window.history.pushState({}, "", "/client/portal");
    window.location.hash = "client-portal";
    setCurrentPath("client-dashboard");
  };

  const handleClientLogout = () => {
    localStorage.removeItem("devengine-client-session");
    setClientSession(null);
    
    window.history.pushState({}, "", "/");
    window.location.hash = "";
    setCurrentPath("main");
  };

  const navigateTo = (route: AppPathType) => {
    if (route === "admin-login") {
      window.history.pushState({}, "", "/admin/login");
      window.location.hash = "admin-login";
      setCurrentPath("admin-login");
    } else if (route === "client-login") {
      window.history.pushState({}, "", "/client/login");
      window.location.hash = "client-login";
      setCurrentPath("client-login");
    } else {
      window.history.pushState({}, "", "/");
      window.location.hash = "";
      setCurrentPath("main");
    }
  };

  if (currentPath === "admin-login") {
    return (
      <AdminLogin 
        onLoginSuccess={handleAdminLoginSuccess} 
        onBackToHome={() => navigateTo("main")} 
      />
    );
  }

  if (currentPath === "admin-dashboard") {
    return (
      <AdminDashboard 
        username={adminSession?.username || "Operator"} 
        onLogout={handleAdminLogout} 
        onProfileUpdate={(newName) => {
          const updated = { ...adminSession, username: newName };
          localStorage.setItem("devengine-admin-session", JSON.stringify(updated));
          setAdminSession(updated);
        }}
      />
    );
  }

  if (currentPath === "client-login") {
    return (
      <ClientLogin 
        onLoginSuccess={handleClientLoginSuccess} 
        onBackToHome={() => navigateTo("main")} 
      />
    );
  }

  if (currentPath === "client-dashboard") {
    return (
      <ClientPortal 
        clientName={clientSession?.clientName || "Client"} 
        email={clientSession?.email || ""} 
        clientId={clientSession?.clientId || ""} 
        onLogout={handleClientLogout} 
        onProfileUpdate={(newName) => {
          const updated = { ...clientSession, clientName: newName };
          localStorage.setItem("devengine-client-session", JSON.stringify(updated));
          setClientSession(updated);
        }}
      />
    );
  }

  return (
    <MainAppContent 
      onAdminClick={() => navigateTo("admin-login")} 
      onClientClick={() => navigateTo("client-login")} 
    />
  );
}
