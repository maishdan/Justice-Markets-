import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { BarChart3, Bell, CheckCheck, Globe, LayoutDashboard, LogOut, MessageSquare, Package, PlusCircle, Store } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";

export default function VendorInbox({ embedded = false }: { embedded?: boolean }) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [tab, setTab] = useState<"messages" | "notifications">("messages");
  const [messages, setMessages] = useState<any[]>([]);
  const [notifications, setNotifications] = useState<any[]>([]);

  const load = async () => {
    if (!user?.id) return;
    const [messageResult, notificationResult] = await Promise.all([
      supabase
        .from("messages")
        .select("*")
        .or(`sender_id.eq.${user.id},receiver_id.eq.${user.id}`)
        .order("created_at", { ascending: false }),
      supabase
        .from("notifications")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false }),
    ]);
    setMessages(messageResult.data || []);
    setNotifications(notificationResult.data || []);
  };

  useEffect(() => {
    void load();
  }, [user?.id]);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    toast({ title: "Signed out successfully" });
    navigate("/");
  };

  const markNotificationRead = async (id: string) => {
    await supabase.from("notifications").update({ is_read: true }).eq("id", id);
    setNotifications((current) => current.map((item) => item.id === id ? { ...item, is_read: true } : item));
  };

  const markAllRead = async () => {
    if (!user?.id) return;
    await supabase.from("notifications").update({ is_read: true }).eq("user_id", user.id).eq("is_read", false);
    setNotifications((current) => current.map((item) => ({ ...item, is_read: true })));
  };

  const navItems = [
    { label: "Overview", icon: LayoutDashboard, action: () => navigate("/vendor-portal") },
    { label: "My Listings", icon: Package, action: () => navigate("/vendor-portal") },
    { label: "Post Product or Service", icon: PlusCircle, action: () => navigate("/vendor-portal") },
  ];

  return (
    <div className={embedded ? "text-slate-100" : "h-screen overflow-hidden bg-[#0f1728] text-slate-100 flex"}>
      {!embedded && <aside className={`fixed inset-y-0 left-0 z-40 h-screen bg-[#182238] border-r border-slate-700/70 flex flex-col ${sidebarCollapsed ? "w-[74px]" : "w-[280px]"}`}>
        <div className="h-[68px] shrink-0 px-4 flex items-center gap-3 border-b border-slate-700/70">
          <div className="w-10 h-10 rounded-xl bg-emerald-500 flex items-center justify-center"><Store className="w-5 h-5" /></div>
          {!sidebarCollapsed && <div><div className="font-black">Vendor Centre</div><div className="text-xs text-slate-400">Marketplace seller</div></div>}
        </div>
        <nav className="p-3 space-y-2 overflow-y-auto flex-1">
          {navItems.map((item) => (
            <button key={item.label} onClick={item.action} className="w-full flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-bold text-slate-400 hover:bg-slate-800 hover:text-white" title={item.label}>
              <item.icon className="w-5 h-5 shrink-0" /> {!sidebarCollapsed && item.label}
            </button>
          ))}
          <button onClick={() => navigate("/catalogue")} className="w-full flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-bold text-slate-400 hover:bg-slate-800 hover:text-white">
            <Globe className="w-5 h-5 shrink-0" /> {!sidebarCollapsed && "View Catalogue"}
          </button>
          <button onClick={() => navigate("/vendor/trends")} className="w-full flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-bold text-slate-400 hover:bg-slate-800 hover:text-white">
            <BarChart3 className="w-5 h-5 shrink-0" /> {!sidebarCollapsed && "Market Trends"}
          </button>
          <button className="w-full flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-bold bg-emerald-500 text-white" title="Messages & Notifications">
            <MessageSquare className="w-5 h-5 shrink-0" /> {!sidebarCollapsed && "Messages & Notifications"}
          </button>
        </nav>
        <div className="p-3 border-t border-slate-700/70">
          <button onClick={handleSignOut} className="w-full flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-bold text-red-400 hover:bg-red-500/10" title="Logout">
            <LogOut className="w-5 h-5 shrink-0" /> {!sidebarCollapsed && "Logout"}
          </button>
        </div>
      </aside>}

      <main
        className={embedded ? "w-full" : "h-screen min-w-0 overflow-y-scroll overflow-x-hidden"}
        style={embedded ? undefined : { width: sidebarCollapsed ? "calc(100vw - 74px)" : "calc(100vw - 280px)", marginLeft: sidebarCollapsed ? 74 : 280 }}
      >
        {!embedded && <header
          className="h-[68px] border-b border-slate-700/70 px-3 md:px-8 flex items-center fixed top-0 right-0 z-30 bg-[#0f1728]/95 backdrop-blur"
          style={{ left: sidebarCollapsed ? 74 : 280 }}
        >
          <button onClick={() => setSidebarCollapsed((value) => !value)} className="px-3 py-2 rounded-lg text-slate-400 hover:bg-slate-800">☰</button>
          <h1 className="font-black ml-3 truncate">Messages & Notifications</h1>
          <div className="flex-1" />
          <div className="flex items-center gap-1 shrink-0">
            <button className="p-2.5 rounded-xl text-slate-400 hover:bg-slate-800 hover:text-white" title="Notifications & Messages"><Bell className="w-5 h-5" /></button>
            <Button onClick={() => navigate("/vendor-portal")} className="bg-emerald-500 hover:bg-emerald-600"><PlusCircle className="w-4 h-4 md:mr-2" /><span className="hidden md:inline">New listing</span></Button>
            <button onClick={handleSignOut} className="p-2.5 rounded-xl text-red-400 hover:bg-red-500/10" title="Logout"><LogOut className="w-5 h-5" /></button>
          </div>
        </header>}

        <div className={embedded ? "" : "px-5 md:px-8 pb-10 max-w-5xl mx-auto"} style={embedded ? undefined : { paddingTop: 92 }}>
          <div className="flex gap-2 border-b border-slate-700 mb-5">
            <button onClick={() => setTab("messages")} className={`px-4 py-3 font-bold flex items-center gap-2 border-b-2 ${tab === "messages" ? "border-emerald-500 text-emerald-400" : "border-transparent text-slate-400"}`}>
              <MessageSquare className="w-4 h-4" /> Messages
            </button>
            <button onClick={() => setTab("notifications")} className={`px-4 py-3 font-bold flex items-center gap-2 border-b-2 ${tab === "notifications" ? "border-emerald-500 text-emerald-400" : "border-transparent text-slate-400"}`}>
              <Bell className="w-4 h-4" /> Notifications
            </button>
          </div>

          {tab === "messages" ? (
            <section className="space-y-3">
              {messages.length === 0 ? (
                <div className="rounded-2xl border border-slate-700 p-10 text-center text-slate-400">No messages yet.</div>
              ) : messages.map((message) => (
                <article key={message.id} className="rounded-xl border border-slate-700 bg-[#182238] p-4">
                  <div className="flex justify-between gap-3">
                    <h2 className="font-bold">{message.subject}</h2>
                    {!message.is_read && <span className="w-2 h-2 rounded-full bg-blue-500 mt-2 shrink-0" />}
                  </div>
                  <p className="text-sm text-slate-300 mt-2">{message.message}</p>
                  <p className="text-xs text-slate-500 mt-3">{new Date(message.created_at).toLocaleString()}</p>
                </article>
              ))}
            </section>
          ) : (
            <section className="space-y-3">
              <div className="flex justify-end">
                <button onClick={() => void markAllRead()} className="text-sm text-emerald-400 font-bold flex items-center gap-2"><CheckCheck className="w-4 h-4" /> Mark all as read</button>
              </div>
              {notifications.length === 0 ? (
                <div className="rounded-2xl border border-slate-700 p-10 text-center text-slate-400">No notifications yet.</div>
              ) : notifications.map((notification) => (
                <button key={notification.id} onClick={() => void markNotificationRead(notification.id)} className={`w-full text-left rounded-xl border p-4 ${notification.is_read ? "border-slate-700 bg-[#182238]" : "border-blue-500/60 bg-blue-500/10"}`}>
                  <div className="flex justify-between gap-3">
                    <h2 className="font-bold">{notification.title}</h2>
                    {!notification.is_read && <span className="w-2 h-2 rounded-full bg-blue-500 mt-2 shrink-0" />}
                  </div>
                  <p className="text-sm text-slate-300 mt-2">{notification.message}</p>
                  <p className="text-xs text-slate-500 mt-3">{new Date(notification.created_at).toLocaleString()}</p>
                </button>
              ))}
            </section>
          )}
        </div>
      </main>
    </div>
  );
}
