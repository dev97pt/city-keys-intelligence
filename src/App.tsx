import { lazy, Suspense, type ReactNode } from "react";
import { QueryClientProvider, type QueryClient } from "@tanstack/react-query";
import { Navigate, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/components/AuthProvider";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { readyPage } from "@/lib/readyPage";
import Index from "./pages/Index";
import { ToursRedirect } from "./components/dashboard/ToursRedirect";
import { AI_ASSISTANT_ENABLED, NEIGHBORHOOD_INTEL_ENABLED } from "./config/site";

// Loaded only when visited, so the landing page stays light.
const PendingApproval = lazy(() => import("./pages/PendingApproval"));
const Login = lazy(() => import("./pages/Login"));
const Signup = lazy(() => import("./pages/Signup"));
const FinishApplication = lazy(() => import("./pages/FinishApplication"));
const CheckEmail = lazy(() => import("./pages/CheckEmail"));
const Legal = readyPage(/^\/(privacy|terms)\/?$/, () => import("./pages/Legal"));
const ForgotPassword = lazy(() => import("./pages/ForgotPassword"));
const ResetPassword = lazy(() => import("./pages/ResetPassword"));
const DashboardLayout = lazy(() => import("./components/dashboard/DashboardLayout"));
const Dashboard = lazy(() => import("./pages/dashboard/Dashboard"));
const CityPapers = lazy(() => import("./pages/dashboard/CityPapers"));
const NeighborhoodIntel = lazy(() => import("./pages/dashboard/NeighborhoodIntel"));
const NeighborhoodStory = lazy(() => import("./components/neighborhood/NeighborhoodStory"));
const Community = lazy(() => import("./pages/dashboard/Community"));
const DealCalculators = lazy(() => import("./pages/dashboard/DealCalculators"));
const AIAssistant = lazy(() => import("./pages/dashboard/AIAssistant"));
const AdminPanel = lazy(() => import("./pages/dashboard/AdminPanel"));
const Partners = lazy(() => import("./pages/dashboard/Partners"));
const Templates = lazy(() => import("./pages/dashboard/Templates"));
const Tips = lazy(() => import("./pages/dashboard/Tips"));
const Settings = lazy(() => import("./pages/dashboard/Settings"));
const CityPaperDetail = lazy(() => import("./pages/dashboard/CityPaperDetail"));
const Courses = lazy(() => import("./pages/dashboard/Courses"));
const CourseDetail = lazy(() => import("./pages/dashboard/CourseDetail"));
const LessonViewer = lazy(() => import("./pages/dashboard/LessonViewer"));
const LearningPathDetail = lazy(() => import("./pages/dashboard/LearningPathDetail"));
const AdminCourses = lazy(() => import("./pages/dashboard/AdminCourses"));
const ExplorePage = readyPage(/^\/explore\/?$/, () => import("./pages/ExplorePage"));
const CountryPage = readyPage(/^\/explore\/[^/]+\/?$/, () => import("./pages/CountryPage"));
const CityPage = readyPage(/^\/explore\/[^/]+\/[^/]+\/?$/, () => import("./pages/CityPage"));
const NotFound = lazy(() => import("./pages/NotFound"));

interface AppProps {
  queryClient: QueryClient;
  /** The browser router, or a fixed-address router when pages are written at build time. */
  router: (props: { basename: string; children: ReactNode }) => ReactNode;
}

const App = ({ queryClient, router: Router }: AppProps) => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <Router basename={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Suspense fallback={<div className="min-h-screen bg-background" />}>
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />
              <Route path="/finish-application" element={<FinishApplication />} />
              <Route path="/check-email" element={<CheckEmail />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/reset-password" element={<ResetPassword />} />
              <Route path="/privacy" element={<Legal page="privacy" />} />
              <Route path="/terms" element={<Legal page="terms" />} />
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
          </Suspense>
        </Router>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
