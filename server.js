const express = require("express");
const cors = require("cors");
const { PatientNode, MinHeap } = require("./datastructures/MinHeap");
const { MaxHeap } = require("./datastructures/MaxHeap");
const { DoublyLinkedList } = require("./datastructures/DoublyLinkedList");

const app = express();
app.use(cors());
app.use(express.json());

// ── In-memory data structures ──
const minHeap = new MinHeap();
const maxHeap = new MaxHeap();
const history = new DoublyLinkedList();
let idCounter = 1001;

// ── Helper ──
function waitTime(arrivedAt) {
  const s = Math.floor((Date.now() - arrivedAt) / 1000);
  if (s < 60) return `${s}s`;
  return `${Math.floor(s / 60)}m ${s % 60}s`;
}

// ── Routes ──

// GET /api/stats
app.get("/api/stats", (req, res) => {
  const queue = minHeap.getSorted();
  res.json({
    active: minHeap.size(),
    processed: history.size,
    critical: queue.filter((p) => p.priority === 1).length,
    avg: queue.length
      ? (queue.reduce((s, p) => s + p.priority, 0) / queue.length).toFixed(1)
      : null,
    longestWaiting: maxHeap.peek()
      ? { name: maxHeap.peek().name, wait: waitTime(maxHeap.peek().arrivedAt) }
      : null,
  });
});

// GET /api/patients
app.get("/api/patients", (req, res) => {
  const queue = minHeap.getSorted().map((p) => ({
    ...p,
    waitTime: waitTime(p.arrivedAt),
  }));
  res.json({ queue });
});

// GET /api/patients/next
app.get("/api/patients/next", (req, res) => {
  const next = minHeap.peek();
  if (!next) return res.json({ patient: null });
  res.json({ patient: { ...next, waitTime: waitTime(next.arrivedAt) } });
});

// GET /api/patients/longest-wait
app.get("/api/patients/longest-wait", (req, res) => {
  const top = maxHeap.peek();
  if (!top) return res.json({ patient: null });
  res.json({ patient: { ...top, waitTime: waitTime(top.arrivedAt) } });
});

// POST /api/patients
app.post("/api/patients", (req, res) => {
  const { name, age, symptoms, priority, override } = req.body;

  if (!name || !age || !symptoms) {
    return res
      .status(400)
      .json({ error: "Name, age and symptoms are required." });
  }
  if (age < 1 || age > 120) {
    return res.status(400).json({ error: "Age must be between 1 and 120." });
  }

  const finalPriority = override ? 0 : parseInt(priority);
  const id = "P" + idCounter++;
  const patient = new PatientNode(
    id,
    name,
    parseInt(age),
    symptoms,
    finalPriority,
  );

  // Insert into both heaps
  minHeap.insert(patient);
  maxHeap.insert(patient);

  res.status(201).json({
    message: `${name} (${id}) added to queue${override ? " — EMERGENCY OVERRIDE" : ""}.`,
    patient,
  });
});

// POST /api/patients/discharge
app.post("/api/patients/discharge", (req, res) => {
  const patient = minHeap.extractMin();
  if (!patient) {
    return res.status(404).json({ error: "No patients in queue." });
  }

  // Remove from maxHeap too
  maxHeap.removeById(patient.id);

  patient.dischargedAt = Date.now();
  history.append(patient);

  res.json({
    message: `${patient.name} discharged successfully.`,
    patient,
    historySize: history.size,
  });
});

// POST /api/patients/escalate
app.post("/api/patients/escalate", (req, res) => {
  const count = minHeap.escalateLongWaiters(5);

  // Rebuild maxHeap with updated nodes
  maxHeap.rebuild(minHeap.heap);

  res.json({
    message:
      count > 0
        ? `Priority escalated for ${count} patient(s) waiting over 5 minutes.`
        : "No patients exceed the waiting threshold yet.",
    count,
  });
});

// GET /api/history
app.get("/api/history", (req, res) => {
  const current = history.getCurrentData();
  res.json({
    current,
    index: history.getCurrentIndex(),
    size: history.size,
    isAtHead: history.isAtHead(),
    isAtTail: history.isAtTail(),
  });
});

// POST /api/history/navigate
app.post("/api/history/navigate", (req, res) => {
  const { direction } = req.body;
  if (direction === "next") history.goNext();
  else if (direction === "prev") history.goPrev();
  else if (direction === "head") history.goHead();
  else if (direction === "tail") history.goTail();
  else return res.status(400).json({ error: "Invalid direction." });

  const current = history.getCurrentData();
  res.json({
    current,
    index: history.getCurrentIndex(),
    size: history.size,
    isAtHead: history.isAtHead(),
    isAtTail: history.isAtTail(),
  });
});

// ── Start server ──
const PORT = 5000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log("Data structures initialized:");
  console.log("  MinHeap     — active patient queue");
  console.log("  MaxHeap     — longest wait tracker");
  console.log("  DoublyLinkedList — patient history log");
});
