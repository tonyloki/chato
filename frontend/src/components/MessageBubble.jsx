import { formatTime } from "../utils/date";

const MessageBubble = ({ message, isOwnMessage }) => {
  const hasFile = Boolean(message.fileUrl);

  return (
    <div className={`flex ${isOwnMessage ? "justify-end" : "justify-start"} mb-2 animate-message-in`}>
      <div
        className={`max-w-[78%] rounded-2xl px-3 py-2 shadow-sm ${
          isOwnMessage
            ? "bg-brand-600 text-white rounded-br-sm"
            : "bg-white text-slate-800 dark:bg-slate-800 dark:text-slate-100 rounded-bl-sm"
        }`}
      >
        {message.message && <p className="text-sm whitespace-pre-wrap">{message.message}</p>}
        {hasFile && (
          <a
            href={message.fileUrl}
            target="_blank"
            rel="noreferrer"
            className={`mt-2 block text-xs underline ${isOwnMessage ? "text-white" : "text-brand-700 dark:text-brand-300"}`}
          >
            {message.fileName || "Open attachment"}
          </a>
        )}
        <div
          className={`mt-1 flex items-center gap-2 text-[10px] ${
            isOwnMessage ? "text-brand-100" : "text-slate-500 dark:text-slate-400"
          }`}
        >
          <span>{formatTime(message.createdAt)}</span>
          {isOwnMessage && <span className="uppercase">{message.readStatus || "sent"}</span>}
        </div>
      </div>
    </div>
  );
};

export default MessageBubble;
