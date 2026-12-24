import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { BarChart3, Bell, CheckCheck, Globe, LayoutDashboard, LogOut, MessageSquare, Package, Settings, Store, Users } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { LogoutConfirmModal } from "@/components/LogoutConfirmModal";

export default function AdminInbox({ embedded = false }: { embedded?: boolean }) {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [tab, setTab] = useState<"messages" | "notifications">("messages");
  const [messages, setMessages] = useState<any[]>([]);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [receiverId, setReceiverId] = useState("");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  const load = async () => {
    const { data: auth } = await supabase.auth.getUser();
    const userId = auth.user?.id;
    if (!userId) return;
    const [messageResult, notificationResult, profileResult] = await Promise.all([
      supabase
        .from("messages")
        .select("*")
        .or(`sender_id.eq.${userId},receiver_id.eq.${userId}`)
        .order("created_at", { ascending: false }),
      supabase
        .from("notifications")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false }),
      supabase.from("profiles").select("user_id, full_name, email").limit(200),
    ]);
    setMessages(messageResult.data || []);
    setNotifications(notificationResult.data || []);
    setUsers(profileResult.data || []);
  };

  useEffect(() => {
    void load();
  }, []);

  const sendMessage = async () => {
    if (!receiverId || !subject.trim() || !body.trim()) {
      toast({ title: "Complete message fields", variant: "destructive" });
      return;
    }
    const { data: auth } = await supabase.auth.getUser();
    if (!auth.user) return;
    const { error } = await supabase.from("messages").insert({
      sender_id: auth.user.id,
      receiver_id: receiverId,
      subject: subject.trim(),
      message: body.trim(),
    });
    if (error) {
      toast({ title: "Message failed", description: error.message, variant: "destructive" });
      return;
    }
    await supabase.from("notifications").insert({
      user_id: receiverId,
      title: subject.trim(),
      message: body.trim(),
      type: "message",
    });
    toast({ title: "Message sent" });
    setSubject("");
    setBody("");
    await load();
  };

  const markAllRead = async () => {
    const { data: auth } = await supabase.auth.getUser();
    if (!auth.user) return;
    await supabase.from("notifications").update({ is_read: true }).eq("user_id", auth.user.id).eq("is_read", false);
    setNotifications((current) => current.map((item) => ({ ...item, is_read: true })));
  };

  const markRead = async (id: string) => {
    await supabase.from("notifications").update({ is_read: true }).eq("id", id);
    setNotifications((current) => current.map((item) => item.id === id ? { ...item, is_read: true } : item));
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    setShowLogoutModal(false);
    navigate("/");
  };

  const navItems = [
    { label: "Dashboard", icon: LayoutDashboard, action: () => navigate("/admin-dashboard") },
    { label: "Customers", icon: Users, action: () => navigate("/admin/customers") },
    { label: "Orders & Products", icon: Package, action: () => navigate("/admin/orders") },
    { label: "Analytics", icon: BarChart3, action: () => navigate("/market-trends") },
  ];

  return (
    <div className={embedded ? "text-[#e8eefc]" : "h-screen overflow-hidden bg-[#131c2e] text-[#e8eefc] flex"}>
      {!embedded && <aside className={`fixed inset-y-0 left-0 z-40 h-screen bg-[#182238] border-r border-[#253252] flex flex-col ${sidebarCollapsed ? "w-[74px]" : "w-[280px]"}`}>
        <div className="h-[68px] shrink-0 px-4 flex items-center gap-3 border-b border-[#253252]">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#1ea7ff] to-[#0d6efd] flex items-center justify-center font-black">JM</div>
          {!sidebarCollapsed && <div><div className="font-black">Admin Control</div><div className="text-xs text-[#8b97b3]">Justice Markets</div></div>}
        </div>
        <nav className="p-3 space-y-2 overflow-y-auto flex-1">
          {navItems.map((item) => (
            <button key={item.label} onClick={item.action} className="w-full flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-bold text-[#8b97b3] hover:bg-[#1a243b] hover:text-white">
              <item.icon className="w-5 h-5 shrink-0" />{!sidebarCollapsed && item.label}
            </button>
          ))}
          <button onClick={() => navigate("/catalogue")} className="w-full flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-bold text-[#8b97b3] hover:bg-[#1a243b] hover:text-white">
            <Store className="w-5 h-5 shrink-0" />{!sidebarCollapsed && "Storefront"}
          </button>
          <button onClick={() => navigate("/admin/settings")} className="w-full flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-bold text-[#8b97b3] hover:bg-[#1a243b] hover:text-white">
            <Settings className="w-5 h-5 shrink-0" />{!sidebarCollapsed && "Settings"}
          </button>
          <button className="w-full flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-bold bg-blue-600 text-white">
            <MessageSquare className="w-5 h-5 shrink-0" />{!sidebarCollapsed && "Messages & Notifications"}
          </button>
        </nav>
        <div className="p-3 border-t border-[#253252]">
          <button onClick={() => setShowLogoutModal(true)} className="w-full flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-bold text-rose-400 hover:bg-rose-500/10">
            <LogOut className="w-5 h-5 shrink-0" />{!sidebarCollapsed && "Logout"}
          </button>
        </div>
      </aside>}

      <main className={embedded ? "w-full" : "h-screen min-w-0 overflow-y-scroll overflow-x-hidden"} style={embedded ? undefined : { width: sidebarCollapsed ? "calc(100vw - 74px)" : "calc(100vw - 280px)", marginLeft: sidebarCollapsed ? 74 : 280 }}>
        {!embedded && <header className="h-[68px] border-b border-[#253252] px-3 md:px-8 flex items-center fixed top-0 right-0 z-30 bg-[#131c2e]/95 backdrop-blur" style={{ left: sidebarCollapsed ? 74 : 280 }}>
          <button onClick={() => setSidebarCollapsed((value) => !value)} className="px-3 py-2 rounded-lg text-[#8b97b3] hover:bg-[#1a243b]">☰</button>
          <h1 className="font-black ml-3">Messages & Notifications</h1>
          <div className="flex-1" />
          <button onClick={() => navigate("/catalogue")} className="hidden sm:flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold text-[#8b97b3] hover:bg-[#1a243b]"><Store className="w-4 h-4" /> Storefront</button>
          <button onClick={() => setShowLogoutModal(true)} className="p-2.5 rounded-xl text-rose-400 hover:bg-rose-500/10" title="Logout"><LogOut className="w-5 h-5" /></button>
        </header>}

        <div className={embedded ? "" : "px-5 md:px-8 pb-10 max-w-6xl mx-auto"} style={embedded ? undefined : { paddingTop: 92 }}>
          <div className="flex gap-2 border-b border-[#253252] mb-5">
            <button onClick={() => setTab("messages")} className={`px-4 py-3 font-bold flex items-center gap-2 border-b-2 ${tab === "messages" ? "border-blue-500 text-blue-400" : "border-transparent text-[#8b97b3]"}`}><MessageSquare className="w-4 h-4" /> Messages</button>
            <button onClick={() => setTab("notifications")} className={`px-4 py-3 font-bold flex items-center gap-2 border-b-2 ${tab === "notifications" ? "border-blue-500 text-blue-400" : "border-transparent text-[#8b97b3]"}`}><Bell className="w-4 h-4" /> Notifications</button>
          </div>

          {tab === "messages" ? (
            <div className="grid lg:grid-cols-[320px_1fr] gap-5">
              <section className="rounded-2xl border border-[#253252] bg-[#182238] p-4 space-y-3 h-fit">
                <h2 className="font-black">Send message</h2>
                <select value={receiverId} onChange={(event) => setReceiverId(event.target.value)} className="w-full rounded-xl border border-[#253252] bg-[#131c2e] px-3 py-3 text-sm">
                  <option value="">Select recipient</option>
                  {users.map((user) => <option key={user.user_id} value={user.user_id}>{user.full_name || user.email}</option>)}
                </select>
                <input value={subject} onChange={(event) => setSubject(event.target.value)} placeholder="Subject" className="w-full rounded-xl border border-[#253252] bg-[#131c2e] px-3 py-3 text-sm" />
                <textarea value={body} onChange={(event) => setBody(event.target.value)} placeholder="Message" rows={5} className="w-full rounded-xl border border-[#253252] bg-[#131c2e] px-3 py-3 text-sm" />
                <Button onClick={() => void sendMessage()} className="w-full bg-blue-600 hover:bg-blue-700">Send message</Button>
              </section>
              <section className="space-y-3">
                {messages.length === 0 ? <div className="rounded-2xl border border-[#253252] p-10 text-center text-[#8b97b3]">No messages yet.</div> : messages.map((message) => (
                  <article key={message.id} className="rounded-xl border border-[#253252] bg-[#182238] p-4">
                    <h2 className="font-bold">{message.subject}</h2>
                    <p className="text-sm text-[#cbd5e1] mt-2">{message.message}</p>
                    <p className="text-xs text-[#8b97b3] mt-3">{new Date(message.created_at).toLocaleString()}</p>
                  </article>
                ))}
              </section>
            </div>
          ) : (
            <section className="space-y-3">
              <div className="flex justify-end">
                <button onClick={() => void markAllRead()} className="text-sm text-blue-400 font-bold flex items-center gap-2"><CheckCheck className="w-4 h-4" /> Mark all as read</button>
              </div>
              {notifications.length === 0 ? <div className="rounded-2xl border border-[#253252] p-10 text-center text-[#8b97b3]">No notifications yet.</div> : notifications.map((notification) => (
                <button key={notification.id} onClick={() => void markRead(notification.id)} className={`w-full text-left rounded-xl border p-4 ${notification.is_read ? "border-[#253252] bg-[#182238]" : "border-blue-500/60 bg-blue-500/10"}`}>
                  <div className="flex justify-between gap-3"><h2 className="font-bold">{notification.title}</h2>{!notification.is_read && <span className="w-2 h-2 rounded-full bg-blue-500 mt-2 shrink-0" />}</div>
                  <p className="text-sm text-[#cbd5e1] mt-2">{notification.message}</p>
                  <p className="text-xs text-[#8b97b3] mt-3">{new Date(notification.created_at).toLocaleString()}</p>
                </button>
              ))}
            </section>
          )}
        </div>
      </main>
      {!embedded && <LogoutConfirmModal isOpen={showLogoutModal} onConfirm={handleSignOut} onCancel={() => setShowLogoutModal(false)} />}
    </div>
  );
}
