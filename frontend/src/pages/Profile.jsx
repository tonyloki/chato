import { useState } from "react";
import Navbar from "../components/Navbar";
import { useAuth } from "../context/AuthContext";

const Profile = () => {
  const { user, setUser } = useAuth();
  const [name, setName] = useState(user?.name || "");
  const [profilePic, setProfilePic] = useState(user?.profilePic || "");

  const saveProfile = () => {
    const updated = { ...user, name, profilePic };
    setUser(updated);
    localStorage.setItem("rtc_user", JSON.stringify(updated));
  };

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="mx-auto max-w-3xl px-4 py-10">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/70 p-6 shadow-panel">
          <h2 className="font-display text-2xl">Profile</h2>
          <p className="mt-1 text-sm text-slate-500">Manage your public information.</p>

          <div className="mt-6 space-y-4">
            <div>
              <label className="mb-1 block text-sm">Name</label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm">Profile Picture URL</label>
              <input
                value={profilePic}
                onChange={(e) => setProfilePic(e.target.value)}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2"
              />
            </div>
            <button
              onClick={saveProfile}
              className="rounded-xl bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700"
            >
              Save changes
            </button>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Profile;
