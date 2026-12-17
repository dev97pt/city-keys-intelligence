import {
  LayoutDashboard,
  FileText,
  Video,
  BookOpen,
  Users,
  Calculator,
  ExternalLink,
  Handshake,
  Lightbulb,
  CheckSquare,
  MapPin,
  Compass,
  LogOut,
  Bot,
  Shield,
  Settings,
} from "lucide-react";
import { NavLink } from "@/components/NavLink";
import { useAuth } from "@/components/AuthProvider";
import { useUserAccess } from "@/hooks/useUserAccess";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarFooter,
  useSidebar,
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { AI_ASSISTANT_ENABLED, NEIGHBORHOOD_INTEL_ENABLED, TOURS_URL } from "@/config/site";

const mainItems = [
  { title: "Dashboard", url: "/dashboard", icon: LayoutDashboard },
  { title: "Courses & Webinars", url: "/dashboard/courses", icon: Video },
  { title: "City Papers", url: "/dashboard/city-papers", icon: FileText },
  ...(NEIGHBORHOOD_INTEL_ENABLED ? [{ title: "Neighborhood Intel", url: "/dashboard/neighborhood-intel", icon: MapPin }] : []),
  { title: "Experiences", url: TOURS_URL, icon: Compass },
  { title: "Partners", url: "/dashboard/partners", icon: Handshake },
  { title: "Templates", url: "/dashboard/templates", icon: CheckSquare },
  { title: "Tips", url: "/dashboard/tips", icon: Lightbulb },
  { title: "Community", url: "/dashboard/community", icon: Users },
  { title: "Deal Calculators", url: "/dashboard/calculators", icon: Calculator },
  ...(AI_ASSISTANT_ENABLED ? [{ title: "AI Assistant", url: "/dashboard/ai-assistant", icon: Bot }] : []),
];

export function DashboardSidebar() {
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  const { signOut } = useAuth();
  const { isAdmin } = useUserAccess();

  return (
    <Sidebar collapsible="icon">
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="px-4 py-3">
            {!collapsed && (
              <span className="font-serif text-base font-semibold text-foreground">
                <span className="text-primary">K</span>
                <span className="text-xs">tt</span>
                <span className="text-primary">C</span>
              </span>
            )}
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {mainItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    {item.url.startsWith("http") ? (
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${item.title}: Property Ownership Tours (opens in a new tab)`}
                        className="hover:bg-sidebar-accent"
                      >
                        <item.icon className="mr-2 h-4 w-4" />
                        {!collapsed && <span>{item.title}</span>}
                        {!collapsed && <ExternalLink className="ml-auto text-muted-foreground" />}
                      </a>
                    ) : (
                      <NavLink
                        to={item.url}
                        end={item.url === "/dashboard"}
                        className="hover:bg-sidebar-accent"
                        activeClassName="bg-sidebar-accent text-sidebar-primary font-medium"
                      >
                        <item.icon className="mr-2 h-4 w-4" />
                        {!collapsed && <span>{item.title}</span>}
                      </NavLink>
                    )}
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {isAdmin && (
          <SidebarGroup>
            <SidebarGroupLabel>{!collapsed && "Admin"}</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton asChild>
                    <NavLink
                      to="/dashboard/admin"
                      className="hover:bg-sidebar-accent"
                      activeClassName="bg-sidebar-accent text-sidebar-primary font-medium"
                    >
                      <Shield className="mr-2 h-4 w-4" />
                      {!collapsed && <span>Admin Panel</span>}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton asChild>
                    <NavLink
                      to="/dashboard/admin-courses"
                      className="hover:bg-sidebar-accent"
                      activeClassName="bg-sidebar-accent text-sidebar-primary font-medium"
                    >
                      <BookOpen className="mr-2 h-4 w-4" />
                      {!collapsed && <span>Course Management</span>}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        )}
      </SidebarContent>

      <SidebarFooter className="p-4 space-y-1">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild>
              <NavLink
                to="/dashboard/settings"
                className="hover:bg-sidebar-accent"
                activeClassName="bg-sidebar-accent text-sidebar-primary font-medium"
              >
                <Settings className="mr-2 h-4 w-4" />
                {!collapsed && <span>Settings</span>}
              </NavLink>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
        <Button
          variant="ghost"
          size="sm"
          onClick={signOut}
          className="w-full justify-start text-muted-foreground hover:text-foreground"
        >
          <LogOut className="mr-2 h-4 w-4" />
          {!collapsed && "Sign Out"}
        </Button>
      </SidebarFooter>
    </Sidebar>
  );
}
