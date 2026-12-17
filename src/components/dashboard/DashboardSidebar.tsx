import type { ComponentType } from "react";
import {
  ArrowLeft,
  BookOpen,
  Bot,
  Calculator,
  CheckSquare,
  Compass,
  ExternalLink,
  FileText,
  Handshake,
  LayoutDashboard,
  Lightbulb,
  LogOut,
  MapPin,
  Settings,
  Shield,
  Users,
  Video,
} from "lucide-react";
import { Link } from "react-router-dom";
import { NavLink } from "@/components/NavLink";
import { useAuth } from "@/components/AuthProvider";
import { useUserAccess } from "@/hooks/useUserAccess";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { AI_ASSISTANT_ENABLED, MAIN_WEBSITE_URL, NEIGHBORHOOD_INTEL_ENABLED, TOURS_URL } from "@/config/site";

type Item = { title: string; url: string; icon: ComponentType<{ className?: string }> };

const sections: { label: string; items: Item[] }[] = [
  {
    label: "Learn",
    items: [
      { title: "Courses & Webinars", url: "/dashboard/courses", icon: Video },
      { title: "City Papers", url: "/dashboard/city-papers", icon: FileText },
      ...(NEIGHBORHOOD_INTEL_ENABLED ? [{ title: "Neighborhood Intel", url: "/dashboard/neighborhood-intel", icon: MapPin }] : []),
      { title: "Templates", url: "/dashboard/templates", icon: CheckSquare },
      { title: "Tips", url: "/dashboard/tips", icon: Lightbulb },
    ],
  },
  {
    label: "Connect",
    items: [
      { title: "Partners", url: "/dashboard/partners", icon: Handshake },
      { title: "Community", url: "/dashboard/community", icon: Users },
      { title: "Experiences", url: TOURS_URL, icon: Compass },
    ],
  },
  {
    label: "Tools",
    items: [
      { title: "Deal Calculators", url: "/dashboard/calculators", icon: Calculator },
      ...(AI_ASSISTANT_ENABLED ? [{ title: "AI Assistant", url: "/dashboard/ai-assistant", icon: Bot }] : []),
    ],
  },
];

const adminItems: Item[] = [
  { title: "Admin Panel", url: "/dashboard/admin", icon: Shield },
  { title: "Course Management", url: "/dashboard/admin-courses", icon: BookOpen },
];

// Taller rows on phones, so every link is easy to tap. The gold bar marks the current page.
const rowClass =
  "relative h-11 gap-3 md:h-9 text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground";
const activeClass =
  "bg-sidebar-accent font-medium !text-sidebar-primary before:absolute before:inset-y-2 before:left-0 before:w-0.5 before:rounded-full before:bg-sidebar-primary";

function NavItem({ item, onNavigate }: { item: Item; onNavigate: () => void }) {
  const { title, url, icon: Icon } = item;
  const external = url.startsWith("http");
  return (
    <SidebarMenuItem>
      <SidebarMenuButton asChild tooltip={title}>
        {external ? (
          <a href={url} target="_blank" rel="noopener noreferrer" className={rowClass} onClick={onNavigate}>
            <Icon className="h-4 w-4" />
            <span>{title}</span>
            <ExternalLink className="ml-auto !size-3.5 text-muted-foreground" aria-hidden="true" />
            <span className="sr-only">(opens in a new tab)</span>
          </a>
        ) : (
          <NavLink to={url} end={url === "/dashboard"} className={rowClass} activeClassName={activeClass} onClick={onNavigate}>
            <Icon className="h-4 w-4" />
            <span>{title}</span>
          </NavLink>
        )}
      </SidebarMenuButton>
    </SidebarMenuItem>
  );
}

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

export function DashboardSidebar() {
  const { isMobile, setOpenMobile } = useSidebar();
  const { user, signOut } = useAuth();
  const { isAdmin } = useUserAccess();
  const name: string = user?.user_metadata?.full_name || user?.email || "Member";
  // On phones the menu covers the page, so close it once a link is chosen.
  const close = () => isMobile && setOpenMobile(false);

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="px-3 pb-2 pt-4">
        <Link
          to="/dashboard"
          onClick={close}
          className="flex items-center gap-2.5 rounded-md px-1 py-1 outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0"
        >
          <span
            aria-hidden="true"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-primary/30 bg-primary/10 font-serif text-sm font-semibold text-primary"
          >
            K
          </span>
          <span className="min-w-0 leading-tight group-data-[collapsible=icon]:hidden">
            <span className="block truncate font-serif text-base font-semibold text-foreground">Keys to the City</span>
            <span className="block text-[11px] uppercase tracking-[0.18em] text-muted-foreground">Members</span>
          </span>
        </Link>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              <NavItem item={{ title: "Dashboard", url: "/dashboard", icon: LayoutDashboard }} onNavigate={close} />
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {sections.map((section) => (
          <SidebarGroup key={section.label} className="py-1">
            <SidebarGroupLabel className="text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
              {section.label}
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {section.items.map((item) => (
                  <NavItem key={item.title} item={item} onNavigate={close} />
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}

        {isAdmin && (
          <SidebarGroup className="py-1">
            <SidebarGroupLabel className="text-[11px] uppercase tracking-[0.18em] text-muted-foreground">Admin</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {adminItems.map((item) => (
                  <NavItem key={item.title} item={item} onNavigate={close} />
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        )}
        {/* Pushed to the bottom of the list, and scrolls with it on short screens */}
        <SidebarGroup className="mt-auto py-1">
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton asChild tooltip="Back to the main page">
                  <Link to="/" className={rowClass} onClick={close}>
                    <ArrowLeft className="h-4 w-4" />
                    <span>Back to the main page</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton asChild tooltip="Kings 'n Company website">
                  <a href={MAIN_WEBSITE_URL} className={rowClass}>
                    <ExternalLink className="h-4 w-4" />
                    <span>Kings 'n Company website</span>
                  </a>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="gap-1 border-t border-sidebar-border px-2 pb-4 pt-3">
        <div className="flex items-center gap-3 px-2 py-1 group-data-[collapsible=icon]:hidden">
          <span
            aria-hidden="true"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-primary/30 bg-primary/10 font-serif text-sm text-primary"
          >
            {initials(name) || "M"}
          </span>
          <span className="min-w-0 leading-tight">
            <span className="block truncate text-sm text-foreground">{name}</span>
            {user?.email && name !== user.email && (
              <span className="block truncate text-xs text-muted-foreground">{user.email}</span>
            )}
          </span>
        </div>

        <SidebarMenu>
          <NavItem item={{ title: "Settings", url: "/dashboard/settings", icon: Settings }} onNavigate={close} />
          <SidebarMenuItem>
            <SidebarMenuButton tooltip="Sign out" onClick={signOut} className={rowClass}>
              <LogOut className="h-4 w-4" />
              <span>Sign out</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
