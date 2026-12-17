import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Users, Clock, Handshake, MessageSquare } from "lucide-react";

interface Stats {
  totalUsers: number;
  pending: number;
  enquiries: number;
  totalPosts: number;
  totalComments: number;
  recentUsers: { email: string | null; created_at: string }[];
}

export function AdminAnalytics() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const [profiles, pending, enquiries, posts, comments] = await Promise.all([
        supabase.from("profiles").select("email,created_at", { count: "exact" }).order("created_at", { ascending: false }).limit(10),
        supabase.from("profiles").select("id", { count: "exact", head: true }).eq("status", "pending"),
        supabase.from("partner_enquiries").select("id", { count: "exact", head: true }),
        supabase.from("posts").select("id", { count: "exact" }),
        supabase.from("comments").select("id", { count: "exact" }),
      ]);

      setStats({
        totalUsers: profiles.count ?? 0,
        pending: pending.count ?? 0,
        enquiries: enquiries.count ?? 0,
        totalPosts: posts.count ?? 0,
        totalComments: comments.count ?? 0,
        recentUsers: profiles.data || [],
      });
      setLoading(false);
    })();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  if (!stats) return null;

  const cards = [
    { label: "Total Members", value: stats.totalUsers, icon: Users, color: "text-primary" },
    { label: "Waiting for Approval", value: stats.pending, icon: Clock, color: "text-blue-400" },
    { label: "Partner Enquiries", value: stats.enquiries, icon: Handshake, color: "text-green-400" },
    { label: "Community Posts", value: stats.totalPosts, icon: MessageSquare, color: "text-purple-400" },
  ];

  return (
    <div className="space-y-8">
      {/* Stat Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {cards.map((c) => (
          <div key={c.label} className="rounded-xl border border-border bg-card p-5">
            <div className="flex items-center gap-3 mb-3">
              <div className="rounded-lg bg-secondary p-2">
                <c.icon className={`h-4 w-4 ${c.color}`} />
              </div>
            </div>
            <p className="font-mono text-2xl font-bold text-foreground">{c.value}</p>
            <p className="text-xs text-muted-foreground mt-1">{c.label}</p>
          </div>
        ))}
      </div>

      {/* Recent Users */}
      <div>
        <h3 className="font-serif text-lg font-semibold text-foreground mb-4">Recent Members</h3>
        <div className="overflow-x-auto rounded-lg border border-border">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-secondary/30">
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">Email</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">Joined</th>
              </tr>
            </thead>
            <tbody>
              {stats.recentUsers.map((u, i) => (
                <tr key={i} className="border-b border-border/50">
                  <td className="px-4 py-3 text-foreground">{u.email || "—"}</td>
                  <td className="px-4 py-3 text-muted-foreground font-mono text-xs">
                    {new Date(u.created_at).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Community Summary */}
      <div className="rounded-xl border border-border bg-card p-6">
        <h3 className="font-serif text-lg font-semibold text-foreground mb-2">Community Engagement</h3>
        <div className="grid grid-cols-2 gap-6 mt-4">
          <div>
            <p className="font-mono text-3xl font-bold text-foreground">{stats.totalPosts}</p>
            <p className="text-sm text-muted-foreground">Total Posts</p>
          </div>
          <div>
            <p className="font-mono text-3xl font-bold text-foreground">{stats.totalComments}</p>
            <p className="text-sm text-muted-foreground">Total Comments</p>
          </div>
        </div>
      </div>
    </div>
  );
}
