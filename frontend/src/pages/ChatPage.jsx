import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import ChatBox from "../components/ChatBox";

const ChatPage = () => {
  return (
    <div className="min-h-screen relative overflow-hidden">
      <div className="app-orb top-20 -left-12 h-36 w-36 bg-brand-300/45 dark:bg-brand-700/35" />
      <div className="app-orb app-orb-delayed top-1/3 -right-10 h-44 w-44 bg-cyan-300/35 dark:bg-cyan-700/25" />
      <Navbar />
      <main className="relative mx-auto h-[calc(100vh-56px)] max-w-7xl p-3">
        <div className="app-panel grid h-full grid-cols-1 overflow-hidden rounded-3xl border border-slate-200/80 dark:border-slate-800 bg-white/70 dark:bg-slate-950/65 shadow-panel md:grid-cols-[320px_1fr]">
          <Sidebar />
          <ChatBox />
        </div>
      </main>
    </div>
  );
};

export default ChatPage;
