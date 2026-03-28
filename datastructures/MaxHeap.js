class MaxHeap {
  constructor() {
    this.heap = [];
  }

  size() { return this.heap.length; }
  peek() { return this.heap[0] || null; }

  insert(node) {
    this.heap.push(node);
    this._heapifyUp(this.heap.length - 1);
  }

  extractMax() {
    if (!this.heap.length) return null;
    const max = this.heap[0];
    const last = this.heap.pop();
    if (this.heap.length) {
      this.heap[0] = last;
      this._heapifyDown(0);
    }
    return max;
  }

  removeById(id) {
    const i = this.heap.findIndex(n => n.id === id);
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

  rebuild(nodes) {
    this.heap = [...nodes];
    for (let i = Math.floor(this.heap.length / 2); i >= 0; i--) {
      this._heapifyDown(i);
    }
  }

  // Wait time = how long since arrivedAt
  // Longest waiting patient is always at root
  _waitTime(node) {
    return Date.now() - node.arrivedAt;
  }

  getSorted() {
    return [...this.heap].sort((a, b) =>
      (Date.now() - b.arrivedAt) - (Date.now() - a.arrivedAt)
    );
  }

  _heapifyUp(i) {
    while (i > 0) {
      const parent = Math.floor((i - 1) / 2);
      if (this._waitTime(this.heap[parent]) >= this._waitTime(this.heap[i])) break;
      [this.heap[parent], this.heap[i]] = [this.heap[i], this.heap[parent]];
      i = parent;
    }
  }

  _heapifyDown(i) {
    const n = this.heap.length;
    while (true) {
      let largest = i;
      const l = 2 * i + 1, r = 2 * i + 2;
      if (l < n && this._waitTime(this.heap[l]) > this._waitTime(this.heap[largest])) largest = l;
      if (r < n && this._waitTime(this.heap[r]) > this._waitTime(this.heap[largest])) largest = r;
      if (largest === i) break;
      [this.heap[largest], this.heap[i]] = [this.heap[i], this.heap[largest]];
      i = largest;
    }
  }
}

module.exports = { MaxHeap };