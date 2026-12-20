'use client';

import { useState, useEffect, useRef, useCallback } from "react";
import { useApp } from "@/components/AppProvider";
import { ensureGuidelines } from "@/lib/guidelines";

// Connections, connection requests and unread-message counts for the
// signed-in member, plus the actions that change them. Shared by the People
// directory (to show each card's connect state) and the Messages inbox.
//
// Polls every 20 s while the tab is visible, so a request accepted on
// another device shows up without a reload.
export function useConnections() {
  const { currentUser, showToast } = useApp();
  const userId = currentUser?.id;
  const [connections, setConnections] = useState([]);
  const [pendingRequests, setPendingRequests] = useState([]);
  const [unreadCounts, setUnreadCounts] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const errorShown = useRef({ connections: false, unread: false });

  const warnOnce = useCallback((key, text) => {
    if (errorShown.current[key]) return;
    errorShown.current[key] = true;
    showToast(text, "error");
  }, [showToast]);

  const refresh = useCallback(async () => {
    const token = localStorage.getItem("auth_token");
    if (!userId || !token) return;
    const headers = { Authorization: `Bearer ${token}` };
    try {
      const [a, b, u] = await Promise.all([
        fetch("/api/connections", { headers }).then(r => r.json()),
        fetch("/api/connections/pending", { headers }).then(r => r.json()),
        fetch("/api/messages/unread", { headers }).then(r => r.json()).catch(() => null),
      ]);
      if (Array.isArray(a) && Array.isArray(b)) errorShown.current.connections = false;
      else warnOnce("connections", "Couldn't load your connections");
      setConnections(Array.isArray(a) ? a : []);
      setPendingRequests(Array.isArray(b) ? b : []);
      if (Array.isArray(u)) {
        errorShown.current.unread = false;
        setUnreadCounts(Object.fromEntries(u.map(r => [r.connection_id, r.unread_count])));
      } else {
        warnOnce("unread", "Couldn't load unread messages");
      }
    } catch (e) {
      console.error("Failed to load connections:", e);
      warnOnce("connections", "Couldn't load your connections");
    } finally {
      setLoading(false);
    }
  }, [userId, warnOnce]);

  useEffect(() => {
    if (!userId) return;
    refresh();
    const interval = setInterval(() => { if (!document.hidden) refresh(); }, 20000);
    return () => clearInterval(interval);
  }, [userId, refresh]);

  // One request helper for the four connection actions: each reports its
  // own failure in a toast and in `error` (for the open dialog to show).
  async function act(url, init, { success, fallback }) {
    const token = localStorage.getItem("auth_token");
    setError(null);
    try {
      const res = await fetch(url, {
        ...init,
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        const msg = data.error || `${fallback} (${res.status})`;
        setError(msg);
        showToast(msg, "error");
        return false;
      }
      await refresh();
      showToast(success, "success");
      return true;
    } catch (e) {
      console.error(`${fallback}:`, e);
      setError("Network error. Please try again.");
      showToast("Network error. Please try again.", "error");
      return false;
    }
  }

  const sendRequest = async (targetUserId, message = "", targetName = "") => {
    if (!userId || userId === targetUserId) return false;
    if (!(await ensureGuidelines(userId))) return false;
    return act("/api/connections", { method: "POST", body: JSON.stringify({ receiverId: targetUserId, message }) },
      { success: targetName ? `Request sent to ${targetName}` : "Request sent", fallback: "Request failed" });
  };
  const acceptRequest = id => act(`/api/connections/${id}`, { method: "PATCH", body: JSON.stringify({ action: "accept" }) },
    { success: "You're now connected. Your chat is open.", fallback: "Accept failed" });
  const declineRequest = id => act(`/api/connections/${id}`, { method: "PATCH", body: JSON.stringify({ action: "reject" }) },
    { success: "Request declined", fallback: "Action failed" });
  const removeConnection = id => act(`/api/connections/${id}`, { method: "DELETE" },
    { success: "Connection removed", fallback: "Remove failed" });

  function acceptedConnectionId(targetId) {
    return connections.find(c => c.connected_user_id === targetId && c.status === "accepted")?.id ?? null;
  }

  // 'accepted' | 'sent' | 'received' | 'none'
  function statusWith(targetId) {
    if (acceptedConnectionId(targetId)) return "accepted";
    if (connections.some(c => c.requester_id === userId && c.connected_user_id === targetId && c.status === "pending")) return "sent";
    if (pendingRequests.some(r => r.requester_id === targetId)) return "received";
    return "none";
  }

  function markRead(connectionId) {
    setUnreadCounts(u => ({ ...u, [connectionId]: 0 }));
  }

  const totalUnread = Object.values(unreadCounts).reduce((a, b) => a + b, 0);

  return {
    connections, pendingRequests, unreadCounts, totalUnread, loading, error, setError,
    refresh, sendRequest, acceptRequest, declineRequest, removeConnection,
    acceptedConnectionId, statusWith, markRead,
  };
}

// Just the counts for the nav's inbox badge: unread messages plus requests
// waiting for an answer. Polls once a minute while the tab is visible, and
// again whenever refreshKey (the nav passes the path) changes.
export function useInboxCount(userId, refreshKey) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    const token = localStorage.getItem("auth_token");
    if (!userId || !token) return;
    const headers = { Authorization: `Bearer ${token}` };
    let cancelled = false;
    const load = () => {
      if (document.hidden) return;
      Promise.all([
        fetch("/api/messages/unread", { headers }).then(r => r.json()),
        fetch("/api/connections/pending", { headers }).then(r => r.json()),
      ]).then(([u, p]) => {
        if (cancelled) return;
        const unread = Array.isArray(u) ? u.reduce((a, r) => a + (r.unread_count || 0), 0) : 0;
        setCount(unread + (Array.isArray(p) ? p.length : 0));
      }).catch(() => {});
    };
    load();
    const interval = setInterval(load, 60000);
    return () => { cancelled = true; clearInterval(interval); };
  }, [userId, refreshKey]);
  return userId ? count : 0;
}
