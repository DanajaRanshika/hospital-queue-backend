class DLLNode {
  constructor(data) {
    this.data = data;
    this.prev = null;
    this.next = null;
  }
}

class DoublyLinkedList {
  constructor() {
    this.head = null;
    this.tail = null;
    this.cursor = null;
    this.size = 0;
  }

  append(data) {
    const node = new DLLNode(data);
    if (!this.tail) {
      this.head = this.tail = node;
    } else {
      node.prev = this.tail;
      this.tail.next = node;
      this.tail = node;
    }
    this.cursor = node;
    this.size++;
  }

  goHead() {
    this.cursor = this.head;
  }

  goTail() {
    this.cursor = this.tail;
  }

  goNext() {
    if (this.cursor && this.cursor.next) {
      this.cursor = this.cursor.next;
    }
  }

  goPrev() {
    if (this.cursor && this.cursor.prev) {
      this.cursor = this.cursor.prev;
    }
  }

  getCurrentData() {
    return this.cursor ? this.cursor.data : null;
  }

  getCurrentIndex() {
    if (!this.cursor) return 0;
    let i = 0;
    let current = this.head;
    while (current && current !== this.cursor) {
      i++;
      current = current.next;
    }
    return i + 1;
  }

  isAtHead() { return this.cursor === this.head; }
  isAtTail() { return this.cursor === this.tail; }

  toArray() {
    const result = [];
    let current = this.head;
    while (current) {
      result.push(current.data);
      current = current.next;
    }
    return result;
  }
}

module.exports = { DLLNode, DoublyLinkedList };