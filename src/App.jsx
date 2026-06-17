import { useEffect, useState } from "react";

const INITIAL_DELAY = 120; // seconds

function now() {
  return Date.now();
}

function formatTime(ms) {
  if (ms <= 0) return "due";

  const totalSec = Math.floor(ms / 1000);

  const min = Math.floor(totalSec / 60);
  const sec = totalSec % 60;

  if (min > 0) {
    return `${min}:${sec.toString().padStart(2, "0")}`;
  }

  return `${sec}s`;
}

export default function App() {
  const [procrastinations, setProcrastinations] = useState([]);
  const [input, setInput] = useState("");
  const [, setTick] = useState(0);

  // Load
  useEffect(() => {
    const saved = localStorage.getItem("procrastinations");
    if (saved) setProcrastinations(JSON.parse(saved));
  }, []);

  // Save
  useEffect(() => {
    localStorage.setItem(
      "procrastinations",
      JSON.stringify(procrastinations)
    );
  }, [procrastinations]);

  // Notification permission
  useEffect(() => {
    if ("Notification" in window) {
      Notification.requestPermission();
    }
  }, []);

  // UI timer refresh
  useEffect(() => {
    const t = setInterval(() => setTick((x) => x + 1), 1000);
    return () => clearInterval(t);
  }, []);

  // Notifications
  useEffect(() => {
    const t = setInterval(() => {
      setProcrastinations((list) =>
        list.map((p) => {
          if (
            p.nextCheck <= Date.now() &&
            !p.notified &&
            Notification.permission === "granted"
          ) {
            new Notification("Procrastination check", {
              body: `${p.name} — did you avoid it?`,
            });

            return { ...p, notified: true };
          }

          return p;
        })
      );
    }, 5000);

    return () => clearInterval(t);
  }, []);

  function addProcrastination() {
    if (!input.trim()) return;

    const p = {
      id: crypto.randomUUID(),
      name: input.trim(),
      delay: INITIAL_DELAY,
      nextCheck: now() + INITIAL_DELAY * 1000,
      attempts: 0,
      notified: false,
    };

    setProcrastinations((prev) => [...prev, p]);
    setInput("");
  }

  function update(id, success) {
    setProcrastinations((list) =>
      list.map((p) => {
        if (p.id !== id) return p;

        const delay = success
          ? p.delay * 2
          : Math.max(5, Math.floor(p.delay / 2));

        return {
          ...p,
          delay,
          attempts: p.attempts + 1,
          nextCheck: now() + delay * 1000,
          notified: false,
        };
      })
    );
  }

  function remove(id) {
    setProcrastinations((list) =>
      list.filter((p) => p.id !== id)
    );
  }

  const due = procrastinations.filter(
    (p) => p.nextCheck <= now()
  );

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        <h1>🚫 Procrastinations</h1>

        <div style={styles.inputRow}>
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Add procrastination (e.g. Reddit)"
            style={styles.input}
          />

          <button style={styles.add} onClick={addProcrastination}>
            Add
          </button>
        </div>

        <h2>Due now</h2>

        {due.length === 0 && (
          <p style={styles.dim}>No procrastinations due</p>
        )}

        {due.map((p) => (
          <div key={p.id} style={styles.card}>
            <div style={styles.title}>
              {p.name}
              <span style={styles.badge}>DUE</span>
            </div>

            <div style={styles.meta}>
              Delay: {formatTime(p.delay * 1000)} · Attempts: {p.attempts}
            </div>

            <div style={styles.timer}>
              ⏳ {formatTime(p.nextCheck - now())}
            </div>

            <div style={styles.buttons}>
              <button
                style={styles.good}
                onClick={() => update(p.id, true)}
              >
                I avoided it
              </button>

              <button
                style={styles.bad}
                onClick={() => update(p.id, false)}
              >
                Failed
              </button>

              <button
                style={styles.delete}
                onClick={() => remove(p.id)}
              >
                Delete
              </button>
            </div>
          </div>
        ))}

        <h2>All procrastinations</h2>

        {procrastinations.map((p) => (
          <div key={p.id} style={styles.smallCard}>
            <b>{p.name}</b>
            <div>
              {formatTime(p.delay * 1000)} · ⏱{" "}
              {formatTime(p.nextCheck - now())}
            </div>

            <button
              style={styles.deleteSmall}
              onClick={() => remove(p.id)}
            >
              delete
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    background: "linear-gradient(135deg,#f8fafc,#e2e8f0)",
    color: "#1e293b",
    fontFamily: "system-ui, sans-serif",
    padding: "30px",
  },

  container: {
    maxWidth: "800px",
    margin: "auto",
  },

  inputRow: {
    display: "flex",
    gap: "10px",
  },

  input: {
    flex: 1,
    padding: "12px",
    borderRadius: "10px",
    border: "1px solid #cbd5e1",
    background: "white",
    fontSize: "16px",
  },

  add: {
    padding: "12px 18px",
    borderRadius: "10px",
    border: "none",
    background: "#2563eb",
    color: "white",
    fontWeight: "bold",
    cursor: "pointer",
  },

  card: {
    background: "white",
    padding: "18px",
    marginTop: "14px",
    borderRadius: "14px",
    border: "1px solid #e2e8f0",
    boxShadow: "0 4px 10px rgba(0,0,0,0.06)",
  },

  smallCard: {
    background: "white",
    padding: "12px",
    marginTop: "8px",
    borderRadius: "10px",
    border: "1px solid #e2e8f0",
  },

  title: {
    fontSize: "18px",
    fontWeight: "700",
  },

  badge: {
    marginLeft: "10px",
    background: "#fee2e2",
    color: "#b91c1c",
    fontSize: "12px",
    padding: "3px 8px",
    borderRadius: "10px",
  },

  meta: {
    opacity: 0.7,
    marginTop: "6px",
    fontSize: "13px",
  },

  timer: {
    fontSize: "28px",
    fontWeight: "700",
    color: "#2563eb",
    margin: "12px 0",
  },

  buttons: {
    display: "flex",
    gap: "10px",
    flexWrap: "wrap",
  },

  good: {
    flex: 1,
    padding: "10px",
    border: "none",
    borderRadius: "8px",
    background: "#16a34a",
    color: "white",
    fontWeight: "bold",
    cursor: "pointer",
  },

  bad: {
    flex: 1,
    padding: "10px",
    border: "none",
    borderRadius: "8px",
    background: "#dc2626",
    color: "white",
    fontWeight: "bold",
    cursor: "pointer",
  },

  delete: {
    flex: 1,
    padding: "10px",
    border: "none",
    borderRadius: "8px",
    background: "#64748b",
    color: "white",
    fontWeight: "bold",
    cursor: "pointer",
  },

  deleteSmall: {
    marginTop: "8px",
    padding: "6px 10px",
    border: "none",
    borderRadius: "6px",
    background: "#94a3b8",
    color: "white",
    cursor: "pointer",
    fontSize: "12px",
  },

  dim: {
    opacity: 0.6,
  },
};