import { Link, Outlet } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import { Suspense, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/components/AuthProvider";
import { DashboardBreadcrumbs } from "@/components/dashboard/DashboardBreadcrumbs";
import { useUserAccess } from "@/hooks/useUserAccess";
import { OnboardingModal } from "@/components/onboarding/OnboardingModal";

export default function DashboardLayout() {
  const { user } = useAuth();
  const { isAdmin, status } = useUserAccess();
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [checkingOnboarding, setCheckingOnboarding] = useState(true);

  useEffect(() => {
    if (!user) return;
    supabase
      .from("profiles")
      .select("onboarding_completed")
      .eq("id", user.id)
      .single()
      .then(({ data }) => {
        if (data && !data.onboarding_completed) {
          setShowOnboarding(true);
        }
        setCheckingOnboarding(false);
      });
  }, [user]);

  if (checkingOnboarding) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  return (
    <>
      {/* status is null until access is known, so admins never see the questions flash up */}
      {showOnboarding && status !== null && !isAdmin && <OnboardingModal onComplete={() => setShowOnboarding(false)} />}
      <SidebarProvider>
        <div className="min-h-screen flex w-full">
          <DashboardSidebar />
          <div className="flex min-w-0 flex-1 flex-col">
            <header className="sticky top-0 z-20 flex h-14 items-center gap-2 border-b border-border bg-background/85 px-2 backdrop-blur-xl sm:px-4">
              <SidebarTrigger className="h-11 w-11 shrink-0 text-muted-foreground hover:text-foreground md:h-9 md:w-9" aria-label="Open or close the menu" />
              <Link to="/dashboard" className="truncate font-serif text-base font-semibold text-foreground md:hidden">
                Keys to the City
              </Link>
              <div className="hidden min-w-0 md:block">
                <DashboardBreadcrumbs />
              </div>
              <Button asChild variant="outline" size="sm" className="ml-auto h-11 shrink-0 gap-1.5 md:h-9">
                <Link to="/">
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  <span className="hidden sm:inline">Back to the main page</span>
                  <span className="sm:hidden">Main page</span>
                </Link>
              </Button>
            </header>
            <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
              <Suspense fallback={<div className="mx-auto mt-24 h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />}>
                <Outlet />
              </Suspense>
            </main>
          </div>
        </div>
      </SidebarProvider>
    </>
  );
}
