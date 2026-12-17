import { Outlet } from "react-router-dom";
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
            <header className="h-14 flex items-center border-b border-border px-4">
              <SidebarTrigger className="text-muted-foreground" />
              <DashboardBreadcrumbs />
            </header>
            <main className="flex-1 p-6">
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
