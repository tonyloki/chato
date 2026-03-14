import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import * as adminService from "../services/adminService";

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [chats, setChats] = useState([]);

  const loadData = async () => {
    const [statsData, usersData, chatsData] = await Promise.all([
      adminService.getStats(),
      adminService.getUsers(),
      adminService.monitorChats(),
    ]);

    setStats(statsData);
    setUsers(usersData);
    setChats(chatsData);
  };

  useEffect(() => {
    loadData();
  }, []);

  const toggleBlock = async (user) => {
    if (user.isBlocked) {
      await adminService.unblockUser(user._id);
    } else {
      await adminService.blockUser(user._id);
    }
    await loadData();
  };

  const removeUser = async (userId) => {
    if (!window.confirm("Delete user permanently?")) {
      return;
    }
    await adminService.deleteUser(userId);
    await loadData();
  };

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="mx-auto max-w-7xl space-y-6 px-4 py-6">
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="Users" value={stats?.usersCount || 0} />
          <StatCard label="Online" value={stats?.onlineCount || 0} />
          <StatCard label="Chats" value={stats?.chatsCount || 0} />
          <StatCard label="Messages" value={stats?.messagesCount || 0} />
        </section>

        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/70 p-4 shadow-panel">
          <h3 className="font-display text-xl">User Management</h3>
          <div className="mt-4 overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-left">
                  <th className="p-2">Name</th>
                  <th className="p-2">Email</th>
                  <th className="p-2">Role</th>
                  <th className="p-2">Status</th>
                  <th className="p-2">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user._id} className="border-b border-slate-100 dark:border-slate-800">
                    <td className="p-2">{user.name}</td>
                    <td className="p-2">{user.email}</td>
                    <td className="p-2">{user.role}</td>
                    <td className="p-2">{user.isBlocked ? "Blocked" : "Active"}</td>
                    <td className="p-2 space-x-2">
                      <button
                        onClick={() => toggleBlock(user)}
                        className="rounded bg-amber-500 px-2 py-1 text-white hover:bg-amber-600"
                      >
                        {user.isBlocked ? "Unblock" : "Block"}
                      </button>
                      <button
                        onClick={() => removeUser(user._id)}
                        className="rounded bg-rose-500 px-2 py-1 text-white hover:bg-rose-600"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/70 p-4 shadow-panel">
          <h3 className="font-display text-xl">Chat Monitoring</h3>
          <div className="mt-3 space-y-2 max-h-80 overflow-y-auto">
            {chats.map((chat) => (
              <div key={chat._id} className="rounded-xl border border-slate-200 dark:border-slate-800 p-3">
                <p className="font-medium">{chat.isGroupChat ? chat.groupName : "Direct Chat"}</p>
                <p className="text-xs text-slate-500">Members: {chat.users?.map((u) => u.name).join(", ")}</p>
                <p className="text-xs text-slate-500">Latest: {chat.latestMessage?.message || "No messages"}</p>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
};

const StatCard = ({ label, value }) => {
  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/85 dark:bg-slate-900/70 p-4 shadow-panel">
      <p className="text-sm text-slate-500">{label}</p>
      <p className="mt-1 font-display text-3xl">{value}</p>
    </div>
  );
};

export default AdminDashboard;
