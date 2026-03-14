export const formatTime = (date) => {
  return new Date(date).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
};

export const formatRelativeLastSeen = (date) => {
  if (!date) {
    return "Unknown";
  }

  const then = new Date(date).getTime();
  const now = Date.now();
  const diffMin = Math.floor((now - then) / 60000);

  if (diffMin < 1) {
    return "just now";
  }
  if (diffMin < 60) {
    return `${diffMin} min ago`;
  }

  const diffHour = Math.floor(diffMin / 60);
  if (diffHour < 24) {
    return `${diffHour} hr ago`;
  }

  return new Date(date).toLocaleString();
};
