import { useMemo, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useChat } from "../context/ChatContext";
import { getChatName } from "../utils/chat";
import * as authService from "../services/authService";
import * as chatService from "../services/chatService";
import { formatRelativeLastSeen } from "../utils/date";

const Sidebar = () => {
  const { user } = useAuth();
  const { chats, selectedChat, selectChat, openDirectChat, createGroupChat, chatLoading } = useChat();
  const [query, setQuery] = useState("");
  const [userResults, setUserResults] = useState([]);
  const [chatResults, setChatResults] = useState([]);

  const runSearch = async (value) => {
    setQuery(value);
    if (!value.trim()) {
      setUserResults([]);
      setChatResults([]);
      return;
    }

    const [users, foundChats] = await Promise.all([
      authService.searchUsers(value),
      chatService.searchChats(value),
    ]);
    setUserResults(users);
    setChatResults(foundChats);
  };

  const mergedChats = useMemo(() => {
    if (!query.trim()) {
      return chats;
    }
    return chatResults;
  }, [query, chats, chatResults]);

  const quickCreateGroup = async () => {
    const groupName = window.prompt("Enter group name:");
    if (!groupName) {
      return;
    }

    const ids = window.prompt("Enter member user IDs (comma separated):");
    if (!ids) {
      return;
    }

    const users = ids
      .split(",")
      .map((id) => id.trim())
      .filter(Boolean);

    await createGroupChat(groupName, users);
  };

  return (
    <aside className="h-full border-r border-slate-200 dark:border-slate-800 bg-white/75 dark:bg-slate-900/70 backdrop-blur">
      <div className="border-b border-slate-200 dark:border-slate-800 p-3">
        <div className="mb-2 rounded-lg sheen px-2 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-brand-800 dark:text-brand-200">
          Chato Spaces
        </div>
        <input
          value={query}
          onChange={(e) => runSearch(e.target.value)}
          placeholder="Search users or groups"
          className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm transition focus:outline-none focus:ring-2 focus:ring-brand-400"
        />
        <button
          onClick={quickCreateGroup}
          className="mt-2 w-full rounded-lg bg-brand-600 px-3 py-2 text-sm font-medium text-white transition hover:bg-brand-700"
        >
          Create Group
        </button>
      </div>

      <div className="h-[calc(100%-130px)] overflow-y-auto p-2">
        {query.trim() && userResults.length > 0 && (
          <div className="mb-3">
            <h3 className="px-2 text-xs uppercase tracking-wider text-slate-500">Users</h3>
            {userResults.map((u) => (
              <button
                key={u._id}
                onClick={() => openDirectChat(u._id)}
                className="mt-1 w-full rounded-xl px-3 py-2 text-left transition hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <p className="text-sm font-medium">{u.name}</p>
                <p className="text-xs text-slate-500">{u.email}</p>
              </button>
            ))}
          </div>
        )}

        <h3 className="px-2 text-xs uppercase tracking-wider text-slate-500">Chats</h3>
        {chatLoading ? <p className="p-2 text-sm">Loading chats...</p> : null}
        {mergedChats.map((chat) => {
          const active = selectedChat?._id === chat._id;
          const title = getChatName(chat, user._id);
          const other = !chat.isGroupChat ? chat.users.find((u) => u._id !== user._id) : null;

          return (
            <button
              key={chat._id}
              onClick={() => selectChat(chat)}
              className={`mt-1 w-full rounded-xl px-3 py-2 text-left transition-all duration-200 ${
                active
                  ? "bg-brand-600 text-white shadow-md shadow-brand-700/20"
                  : "hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100"
              }`}
            >
              <p className="text-sm font-semibold truncate">{title}</p>
              {other ? (
                <p className={`text-xs ${active ? "text-brand-100" : "text-slate-500"}`}>
                  {other.onlineStatus === "online" ? "online" : `last seen ${formatRelativeLastSeen(other.lastSeen)}`}
                </p>
              ) : null}
              {chat.latestMessage?.message ? (
                <p className={`truncate text-xs ${active ? "text-brand-100" : "text-slate-500"}`}>
                  {chat.latestMessage.message}
                </p>
              ) : null}
            </button>
          );
        })}
      </div>
    </aside>
  );
};

export default Sidebar;
