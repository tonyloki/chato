import { useMemo, useRef, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useChat } from "../context/ChatContext";
import MessageBubble from "./MessageBubble";
import TypingIndicator from "./TypingIndicator";
import { getChatName, getOtherUser } from "../utils/chat";
import { formatRelativeLastSeen } from "../utils/date";

const emojis = ["😀", "😁", "😂", "🤣", "😊", "😍", "👍", "🔥", "🎉", "🙏", "❤️", "🤝"];

const ChatBox = () => {
  const { user } = useAuth();
  const { selectedChat, messages, messagesLoading, remoteTyping, sendMessage, emitTyping } = useChat();

  const [text, setText] = useState("");
  const [file, setFile] = useState(null);
  const [showEmoji, setShowEmoji] = useState(false);
  const typingTimeoutRef = useRef(null);

  const headerMeta = useMemo(() => {
    if (!selectedChat) {
      return "Select a chat to start messaging";
    }

    if (selectedChat.isGroupChat) {
      return `${selectedChat.users?.length || 0} members`;
    }

    const other = getOtherUser(selectedChat, user._id);
    if (!other) {
      return "";
    }

    return other.onlineStatus === "online"
      ? "online"
      : `last seen ${formatRelativeLastSeen(other.lastSeen)}`;
  }, [selectedChat, user?._id]);

  const handleTyping = (value) => {
    setText(value);
    emitTyping(true);

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    typingTimeoutRef.current = setTimeout(() => {
      emitTyping(false);
    }, 1000);
  };

  const onSend = async (e) => {
    e.preventDefault();
    if (!selectedChat || (!text.trim() && !file)) {
      return;
    }

    await sendMessage({ text, file });
    setText("");
    setFile(null);
    emitTyping(false);
  };

  if (!selectedChat) {
    return (
      <section className="grid h-full place-items-center bg-slate-50/80 dark:bg-slate-900/60">
        <div className="app-panel text-center rounded-2xl border border-slate-200/70 dark:border-slate-800 bg-white/70 dark:bg-slate-900/55 px-8 py-10">
          <h2 className="font-display text-2xl text-slate-700 dark:text-slate-100">Welcome to Chato</h2>
          <p className="mt-2 text-sm text-slate-500">Pick a conversation from the left panel and start messaging instantly.</p>
        </div>
      </section>
    );
  }

  return (
    <section className="flex h-full flex-col bg-slate-50/80 dark:bg-slate-900/60">
      <header className="border-b border-slate-200 dark:border-slate-800 px-4 py-3 bg-white/80 dark:bg-slate-950/60 backdrop-blur">
        <h2 className="font-display text-lg text-slate-800 dark:text-slate-100">
          {getChatName(selectedChat, user._id)}
        </h2>
        <p className="text-xs text-slate-500">{headerMeta}</p>
      </header>

      <div className="flex-1 overflow-y-auto p-4 space-y-1">
        {messagesLoading ? <p className="text-sm text-slate-500">Loading messages...</p> : null}
        {messages.map((message) => (
          <MessageBubble key={message._id} message={message} isOwnMessage={message.sender?._id === user._id} />
        ))}
        {remoteTyping ? <TypingIndicator /> : null}
      </div>

      <form onSubmit={onSend} className="border-t border-slate-200 dark:border-slate-800 p-3 bg-white/85 dark:bg-slate-950/70">
        {showEmoji ? (
          <div className="mb-2 flex flex-wrap gap-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-2 animate-message-in">
            {emojis.map((emoji) => (
              <button
                key={emoji}
                type="button"
                onClick={() => setText((prev) => `${prev}${emoji}`)}
                className="rounded px-2 py-1 text-lg transition hover:bg-slate-100 dark:hover:bg-slate-700"
              >
                {emoji}
              </button>
            ))}
          </div>
        ) : null}

        <div className="flex items-end gap-2">
          <button
            type="button"
            onClick={() => setShowEmoji((s) => !s)}
            className="rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-2 text-sm transition hover:border-brand-400"
          >
            Emoji
          </button>
          <input
            type="file"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
            className="max-w-[180px] text-xs"
          />
          <textarea
            value={text}
            onChange={(e) => handleTyping(e.target.value)}
            rows={1}
            placeholder="Type your message..."
            className="flex-1 resize-none rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm transition focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
          <button type="submit" className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-brand-700 hover:scale-[1.02]">
            Send
          </button>
        </div>
      </form>
    </section>
  );
};

export default ChatBox;
