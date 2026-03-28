class PatientNode {
  constructor(id, name, age, symptoms, priority) {
    this.id = id;
    this.name = name;
    this.age = age;
    this.symptoms = symptoms;
    this.priority = priority;
    this.arrivedAt = Date.now();
  }
}

class MinHeap {
  constructor() {
    this.heap = [];
  }

  size() {
    return this.heap.length;
  }
  peek() {
    return this.heap[0] || null;
  }

  insert(node) {
    this.heap.push(node);
    this._heapifyUp(this.heap.length - 1);
  }

  extractMin() {
    if (!this.heap.length) return null;
    const min = this.heap[0];
    const last = this.heap.pop();
    if (this.heap.length) {
      this.heap[0] = last;
      this._heapifyDown(0);
    }
    return min;
  }

  updatePriority(id, newPriority) {
    const i = this.heap.findIndex((n) => n.id === id);
    if (i === -1) return false;
    this.heap[i].priority = newPriority;
    this._heapifyUp(i);
    this._heapifyDown(i);
    return true;
  }

  escalateLongWaiters(thresholdMinutes = 5) {
    const threshold = thresholdMinutes * 60 * 1000;
    let count = 0;
    this.heap.forEach((p) => {
      if (p.priority > 1 && Date.now() - p.arrivedAt > threshold) {
        p.priority--;
        count++;
      }
    });
    for (let i = Math.floor(this.heap.length / 2); i >= 0; i--) {
      this._heapifyDown(i);
    }
    return count;
  }

  removeById(id) {
    const i = this.heap.findIndex((n) => n.id === id);
    if (i === -1) return null;
    const removed = this.heap[i];
    const last = this.heap.pop();
    if (i < this.heap.length) {
      this.heap[i] = last;
      this._heapifyUp(i);
      this._heapifyDown(i);
    }
    return removed;
  }

  getSorted() {
    return [...this.heap].sort(
      (a, b) => a.priority - b.priority || a.arrivedAt - b.arrivedAt,
    );
  }

  _heapifyUp(i) {
    while (i > 0) {
      const parent = Math.floor((i - 1) / 2);
      if (this.heap[parent].priority <= this.heap[i].priority) break;
      [this.heap[parent], this.heap[i]] = [this.heap[i], this.heap[parent]];
      i = parent;
    }
  }

  _heapifyDown(i) {
    const n = this.heap.length;
    while (true) {
      let smallest = i;
      const l = 2 * i + 1,
        r = 2 * i + 2;
      if (l < n && this.heap[l].priority < this.heap[smallest].priority)
        smallest = l;
      if (r < n && this.heap[r].priority < this.heap[smallest].priority)
        smallest = r;
      if (smallest === i) break;
      [this.heap[smallest], this.heap[i]] = [this.heap[i], this.heap[smallest]];
      i = smallest;
    }
  }
}

module.exports = { PatientNode, MinHeap };
