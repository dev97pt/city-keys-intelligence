import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/components/AuthProvider";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import Index from "./pages/Index";
import PendingApproval from "./pages/PendingApproval";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import DashboardLayout from "./components/dashboard/DashboardLayout";
import Dashboard from "./pages/dashboard/Dashboard";
import CityPapers from "./pages/dashboard/CityPapers";
import NeighborhoodIntel from "./pages/dashboard/NeighborhoodIntel";
import NeighborhoodStory from "./components/neighborhood/NeighborhoodStory";
import Community from "./pages/dashboard/Community";
import DealCalculators from "./pages/dashboard/DealCalculators";
import AIAssistant from "./pages/dashboard/AIAssistant";
import AdminPanel from "./pages/dashboard/AdminPanel";
import Partners from "./pages/dashboard/Partners";
import Templates from "./pages/dashboard/Templates";
import Tips from "./pages/dashboard/Tips";
import { ToursRedirect } from "./components/dashboard/ToursRedirect";
import Settings from "./pages/dashboard/Settings";
import CityPaperDetail from "./pages/dashboard/CityPaperDetail";
import Courses from "./pages/dashboard/Courses";
import CourseDetail from "./pages/dashboard/CourseDetail";
import LessonViewer from "./pages/dashboard/LessonViewer";
import LearningPathDetail from "./pages/dashboard/LearningPathDetail";
import AdminCourses from "./pages/dashboard/AdminCourses";
import ExplorePage from "./pages/ExplorePage";
import CountryPage from "./pages/CountryPage";
import CityPage from "./pages/CityPage";
import NotFound from "./pages/NotFound";
import { AI_ASSISTANT_ENABLED, NEIGHBORHOOD_INTEL_ENABLED } from "./config/site";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route path="/explore" element={<ExplorePage />} />
            <Route path="/pending" element={<PendingApproval />} />
            <Route path="/explore/:slug" element={<CountryPage />} />
            <Route path="/explore/:countrySlug/:citySlug" element={<CityPage />} />
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <DashboardLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Dashboard />} />
              <Route path="city-papers" element={<CityPapers />} />
              <Route path="city-papers/:paperId" element={<CityPaperDetail />} />
              <Route path="neighborhood-intel" element={NEIGHBORHOOD_INTEL_ENABLED ? <NeighborhoodIntel /> : <Navigate to="/dashboard" replace />} />
              <Route path="neighborhood-intel/:neighborhoodId" element={NEIGHBORHOOD_INTEL_ENABLED ? <NeighborhoodStory /> : <Navigate to="/dashboard" replace />} />
              <Route path="experiences" element={<ToursRedirect />} />
              <Route path="community" element={<Community />} />
              <Route path="calculators" element={<DealCalculators />} />
              <Route path="ai-assistant" element={AI_ASSISTANT_ENABLED ? <AIAssistant /> : <Navigate to="/dashboard" replace />} />
              <Route path="admin" element={<AdminPanel />} />
              <Route path="courses" element={<Courses />} />
              <Route path="courses/:courseId" element={<CourseDetail />} />
              <Route path="courses/:courseId/lesson/:lessonId" element={<LessonViewer />} />
              <Route path="learning-paths/:pathId" element={<LearningPathDetail />} />
              <Route path="admin-courses" element={<AdminCourses />} />
              <Route path="partners" element={<Partners />} />
              <Route path="templates" element={<Templates />} />
              <Route path="tips" element={<Tips />} />
              <Route path="settings" element={<Settings />} />
            </Route>
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
