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
