import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import { AuthProvider } from "@/contexts/AuthContext";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import Index from "./pages/Index";
import Auth from "./pages/Auth";
import Dashboard from "./pages/Dashboard";
import Projects from "./pages/Projects";
import ProjectDetail from "./pages/ProjectDetail";
import ProjectNew from "./pages/ProjectNew";
import ProjectEdit from "./pages/ProjectEdit";
import Portfolio from "./pages/Portfolio";
import Users from "./pages/Users";
import Investors from "./pages/Investors";
import Brokers from "./pages/Brokers";
import Communications from "./pages/Communications";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <HelmetProvider>
    <QueryClientProvider client={queryClient}>
      <TooltipProvider delayDuration={200}>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <AuthProvider>
            <Routes>
              {/* Public routes */}
              <Route path="/" element={<Index />} />
              <Route path="/auth" element={<Auth />} />

              {/* Dashboard - All authenticated users */}
              <Route 
                path="/dashboard" 
                element={
                  <ProtectedRoute>
                    <Dashboard />
                  </ProtectedRoute>
                } 
              />

              {/* Projects - Developer & Investor only (My Projects tab only) */}
              <Route 
                path="/projects" 
                element={
                  <ProtectedRoute allowedRoles={['developer', 'investor']}>
                    <Projects />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/projects/new" 
                element={
                  <ProtectedRoute allowedRoles={['developer']}>
                    <ProjectNew />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/projects/:id/edit" 
                element={
                  <ProtectedRoute allowedRoles={['developer']}>
                    <ProjectEdit />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/projects/:id" 
                element={
                  <ProtectedRoute allowedRoles={['developer', 'investor']}>
                    <ProjectDetail />
                  </ProtectedRoute>
                } 
              />

              {/* Portfolio - Investor only */}
              <Route 
                path="/portfolio" 
                element={
                  <ProtectedRoute allowedRoles={['investor']}>
                    <Portfolio />
                  </ProtectedRoute>
                } 
              />

              {/* Users - Admin only */}
              <Route 
                path="/users" 
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <Users />
                  </ProtectedRoute>
                } 
              />

              {/* Investors - Admin & Developer only */}
              <Route 
                path="/investors" 
                element={
                  <ProtectedRoute allowedRoles={['admin', 'developer']}>
                    <Investors />
                  </ProtectedRoute>
                } 
              />

              {/* Brokers - Developer only */}
              <Route 
                path="/brokers" 
                element={
                  <ProtectedRoute allowedRoles={['developer']}>
                    <Brokers />
                  </ProtectedRoute>
                } 
              />

              {/* Communications - All authenticated users */}
              <Route 
                path="/communications" 
                element={
                  <ProtectedRoute>
                    <Communications />
                  </ProtectedRoute>
                } 
              />

              {/* 404 */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </AuthProvider>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  </HelmetProvider>
);

export default App;
