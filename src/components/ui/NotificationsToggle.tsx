"use client"

import { useEffect, useState } from "react"
import { Bell, BellOff } from "lucide-react"

function withTimeout<T>(promise: Promise<T>, ms: number, message: string): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) => setTimeout(() => reject(new Error(message)), ms)),
  ])
}

function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4)
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/")
  const raw = atob(base64)
  const output = new Uint8Array(raw.length)
  for (let i = 0; i < raw.length; i++) output[i] = raw.charCodeAt(i)
  return output
}

export function NotificationsToggle() {
  const [supported, setSupported] = useState(false)
  const [subscribed, setSubscribed] = useState(false)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState<string | null>(null)

  useEffect(() => {
    const ok =
      typeof window !== "undefined" &&
      "serviceWorker" in navigator &&
      "PushManager" in window &&
      "Notification" in window
    setSupported(ok)
    if (!ok) return

    navigator.serviceWorker.register("/sw.js").catch(() => {})
    navigator.serviceWorker.ready
      .then((reg) => reg.pushManager.getSubscription())
      .then((sub) => setSubscribed(!!sub))
      .catch(() => {})
  }, [])

  const enable = async () => {
    setBusy(true)
    setMessage(null)
    try {
      // Only prompt when the permission state is undecided. Calling
      // requestPermission() when already granted/denied can hang in some
      // browsers and embedded webviews.
      let permission = Notification.permission
      if (permission === "default") {
        permission = await Notification.requestPermission()
      }
      if (permission !== "granted") {
        setMessage("Notification permission was denied. Enable it in browser settings.")
        return
      }

      const reg = await navigator.serviceWorker.ready
      const keyRes = await fetch("/api/vapid")
      if (!keyRes.ok) throw new Error("Could not fetch VAPID key")
      const { publicKey } = await keyRes.json()

      let sub = await reg.pushManager.getSubscription()
      if (!sub) {
        sub = await withTimeout(
          reg.pushManager.subscribe({
            userVisibleOnly: true,
            applicationServerKey: urlBase64ToUint8Array(publicKey) as BufferSource,
          }),
          15000,
          "The browser's push service did not respond. Please try again."
        )
      }

      const res = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subscription: sub.toJSON() }),
      })
      if (!res.ok) throw new Error("Could not save subscription")

      setSubscribed(true)
      setMessage("Notifications enabled. You'll be notified when tasks are due.")
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Failed to enable notifications")
    } finally {
      setBusy(false)
    }
  }

  const disable = async () => {
    setBusy(true)
    setMessage(null)
    try {
      const reg = await navigator.serviceWorker.ready
      const sub = await reg.pushManager.getSubscription()
      if (sub) await sub.unsubscribe()
      setSubscribed(false)
      setMessage("Notifications disabled on this device.")
    } catch {
      setMessage("Failed to disable notifications")
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="rounded-lg border bg-card p-4">
      <div className="flex items-center gap-2">
        {subscribed ? <Bell className="h-5 w-5 text-primary" /> : <BellOff className="h-5 w-5 text-muted-foreground" />}
        <h2 className="font-medium">Due-date notifications</h2>
      </div>

      <p className="mt-2 text-sm text-muted-foreground">
        {supported
          ? "Get a browser notification when a task reaches its due date, even if this tab is closed."
          : "This browser does not support Web Push notifications."}
      </p>

      {supported && (
        <button
          onClick={subscribed ? disable : enable}
          disabled={busy}
          className={`mt-3 rounded-md px-4 py-2 text-sm ${
            subscribed
              ? "border hover:bg-accent"
              : "bg-primary text-primary-foreground hover:opacity-90"
          } disabled:opacity-50`}
        >
          {busy ? "Working..." : subscribed ? "Disable notifications" : "Enable notifications"}
        </button>
      )}

      {message && <p className="mt-2 text-xs text-muted-foreground">{message}</p>}

      <p className="mt-2 text-xs text-muted-foreground">
        Note: push requires HTTPS or localhost. On iPhone/iPad, install the app to the Home Screen
        first.
      </p>
    </div>
  )
}
