const TOPIC = import.meta.env.VITE_NTFY_TOPIC
const PRIORITY = { high: 5, medium: 5, low: 3 } // 5 = alarm-level on ntfy

export const notifyAlarm = ({ sender, description, location, urgency }) => {
  if (!TOPIC) return
  fetch('https://ntfy.sh', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      topic: TOPIC,
      title: `🚨 ${sender} needs help (${urgency})`,
      message: location ? `${description}\n📍 ${location}` : description,
      priority: PRIORITY[urgency] ?? 4,
      tags: ['rotating_light'],
    }),
  }).catch(() => {}) // never block or break the post if ntfy is down
}