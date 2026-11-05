export function formatDate(dateStr: string) {
  if (!dateStr) return "Upcoming Date"
  const date = new Date(dateStr.includes("T") ? dateStr : `${dateStr}T00:00:00`)
  if (isNaN(date.getTime())) return dateStr
  return date.toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  })
}

export function formatTime(timeStr: string) {
  if (!timeStr) return "7:00 PM"
  if (timeStr.includes("AM") || timeStr.includes("PM")) return timeStr
  const [hours, minutes] = timeStr.split(":").map(Number)
  if (isNaN(hours)) return timeStr
  const date = new Date()
  date.setHours(hours, minutes || 0, 0, 0)
  return date.toLocaleTimeString(undefined, {
    hour: "numeric",
    minute: "2-digit",
  })
}
