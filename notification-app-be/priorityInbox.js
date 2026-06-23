/**
 * Stage 1: Priority Inbox - Campus Notifications
 * 
 * Fetches notifications from the evaluation service API and returns
 * the top N most important unread notifications based on:
 *   1. Type weight: Placement (3) > Result (2) > Event (1)
 *   2. Recency: More recent notifications rank higher
 * 
 * Uses a min-heap to efficiently maintain the top N notifications
 * as new ones arrive, achieving O(n log k) time complexity where
 * n = total notifications and k = desired top count.
 */

import axios from 'axios';
import { Log, setAuthToken } from '../logging-middleware/dist/index.js';

// ─── Configuration ──────────────────────────────────────────────────────────

const API_URL = 'http://4.224.186.213/evaluation-service/notifications';
// Set your auth token here
const AUTH_TOKEN = process.env.AUTH_TOKEN || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJNYXBDbGFpbXMiOnsiYXVkIjoiaHR0cDovLzIwLjI0NC41Ni4xNDQvZXZhbHVhdGlvbi1zZXJ2aWNlIiwiZW1haWwiOiJwdWxhbmlzdGV2ZXJ5YW4uMjMuY3NtQGFuaXRzLmVkdS5pbiIsImV4cCI6MTc4MjE5MjY1MSwiaWF0IjoxNzgyMTkxNzUxLCJpc3MiOiJBZmZvcmQgTWVkaWNhbCBUZWNobm9sb2dpZXMgUHJpdmF0ZSBMaW1pdGVkIiwianRpIjoiMzAzMzllMjItMGVhZi00M2EyLWE4YjQtMDViMTg5NDQ5YmU1IiwibG9jYWxlIjoiZW4tSU4iLCJuYW1lIjoic3RldmUgcnlhbiIsInN1YiI6ImMzZmY3N2RkLWU3MzEtNGU0OS1iNTE0LTRmZTFhNjFhM2ZjYiJ9LCJlbWFpbCI6InB1bGFuaXN0ZXZlcnlhbi4yMy5jc21AYW5pdHMuZWR1LmluIiwibmFtZSI6InN0ZXZlIHJ5YW4iLCJyb2xsTm8iOiJhMjMxMjY1NTIxMTEiLCJhY2Nlc3NDb2RlIjoiTVRxeGFyIiwiY2xpZW50SUQiOiJjM2ZmNzdkZC1lNzMxLTRlNDktYjUxNC00ZmUxYTYxYTNmY2IiLCJjbGllbnRTZWNyZXQiOiJyZnZUQVZUbVNhTm1jWHlRIn0.4NltawYd9SJvwg9Gq_Tb4h2NZm3ib5WQzid0U50PMII';

// Type weights: higher = more important
const TYPE_WEIGHT = {
  Placement: 3,
  Result: 2,
  Event: 1,
};

// ─── Min-Heap Implementation ────────────────────────────────────────────────

class MinHeap {
  constructor(compareFn) {
    this.heap = [];
    this.compare = compareFn;
  }

  size() {
    return this.heap.length;
  }

  peek() {
    return this.heap[0] || null;
  }

  push(val) {
    this.heap.push(val);
    this._bubbleUp(this.heap.length - 1);
  }

  pop() {
    if (this.heap.length === 0) return null;
    const top = this.heap[0];
    const last = this.heap.pop();
    if (this.heap.length > 0 && last !== undefined) {
      this.heap[0] = last;
      this._sinkDown(0);
    }
    return top;
  }

  _bubbleUp(idx) {
    while (idx > 0) {
      const parent = Math.floor((idx - 1) / 2);
      if (this.compare(this.heap[idx], this.heap[parent]) < 0) {
        [this.heap[idx], this.heap[parent]] = [this.heap[parent], this.heap[idx]];
        idx = parent;
      } else break;
    }
  }

  _sinkDown(idx) {
    const length = this.heap.length;
    while (true) {
      let smallest = idx;
      const left = 2 * idx + 1;
      const right = 2 * idx + 2;
      if (left < length && this.compare(this.heap[left], this.heap[smallest]) < 0) {
        smallest = left;
      }
      if (right < length && this.compare(this.heap[right], this.heap[smallest]) < 0) {
        smallest = right;
      }
      if (smallest !== idx) {
        [this.heap[idx], this.heap[smallest]] = [this.heap[smallest], this.heap[idx]];
        idx = smallest;
      } else break;
    }
  }

  toSortedArray() {
    // Extract all elements in sorted order (max first)
    const result = [];
    const copy = new MinHeap(this.compare);
    copy.heap = [...this.heap];
    while (copy.size() > 0) {
      result.push(copy.pop());
    }
    return result.reverse(); // Reverse to get highest priority first
  }
}

// ─── Priority Score Calculation ─────────────────────────────────────────────

/**
 * Calculates a priority score for a notification.
 * Higher score = higher priority.
 * Score = typeWeight * 1000 + recencyScore
 * recencyScore is based on how recent the notification is (unix timestamp normalized)
 */
function calculatePriorityScore(notification) {
  const weight = TYPE_WEIGHT[notification.Type] || 0;
  const timestamp = new Date(notification.Timestamp).getTime();
  // Use timestamp directly as recency factor (more recent = higher)
  return weight * 1e13 + timestamp;
}

// ─── Comparison function for the min-heap ───────────────────────────────────

/**
 * For a min-heap that keeps top N, the root is the LEAST priority item
 * in our top-N set. We compare by priority score (lower score = lower priority).
 */
function compareByPriority(a, b) {
  return a.score - b.score;
}

// ─── Fetch Notifications from API ───────────────────────────────────────────

async function fetchNotifications(token) {
  try {
    const response = await axios.get(API_URL, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    await Log('frontend', 'info', 'api', `Fetched ${response.data.notifications?.length || 0} notifications from API`);
    return response.data.notifications || [];
  } catch (error) {
    const errMsg = error.response?.data?.message || error.message;
    await Log('frontend', 'error', 'api', `Failed to fetch notifications: ${errMsg}`);
    throw new Error(`Failed to fetch notifications: ${errMsg}`);
  }
}

// ─── Get Top N Priority Notifications ───────────────────────────────────────

/**
 * Returns the top N highest-priority notifications using a min-heap.
 * 
 * Algorithm:
 * - Maintain a min-heap of size N
 * - For each notification, calculate its priority score
 * - If heap size < N, push directly
 * - If score > heap's minimum (peek), replace the minimum
 * - Result: heap contains the N highest-priority items
 * 
 * Time: O(n log k) where n = total notifications, k = top count
 * Space: O(k)
 * 
 * For maintaining top N efficiently as new notifications arrive:
 * - Keep the heap persistent between fetches
 * - When new notifications come in, only compare against heap root
 * - This avoids re-sorting the entire dataset
 */
function getTopN(notifications, n = 10) {
  const heap = new MinHeap(compareByPriority);

  for (const notification of notifications) {
    const score = calculatePriorityScore(notification);
    const entry = { ...notification, score };

    if (heap.size() < n) {
      heap.push(entry);
    } else if (score > heap.peek().score) {
      heap.pop();
      heap.push(entry);
    }
  }

  // Return sorted from highest to lowest priority
  return heap.toSortedArray().map(({ score, ...notification }) => ({
    ...notification,
    priorityScore: score,
  }));
}

// ─── Main Execution ─────────────────────────────────────────────────────────

async function main() {
  setAuthToken(AUTH_TOKEN);
  await Log('frontend', 'info', 'utils', 'Priority Inbox: Starting notification fetch and ranking');

  try {
    const notifications = await fetchNotifications(AUTH_TOKEN);

    if (notifications.length === 0) {
      await Log('frontend', 'warn', 'utils', 'No notifications received from API');
      return;
    }

    await Log('frontend', 'info', 'utils', `Processing ${notifications.length} notifications for priority ranking`);

    const topN = 10;
    const priorityNotifications = getTopN(notifications, topN);

    // Display results
    const separator = '═'.repeat(70);
    const thinSeparator = '─'.repeat(70);

    process.stdout.write(`\n${separator}\n`);
    process.stdout.write(`  🔔 TOP ${topN} PRIORITY NOTIFICATIONS (Priority Inbox)\n`);
    process.stdout.write(`${separator}\n\n`);
    process.stdout.write(`  Ranking Criteria: Type Weight (Placement=3 > Result=2 > Event=1) + Recency\n\n`);

    priorityNotifications.forEach((n, index) => {
      const typeEmoji = n.Type === 'Placement' ? '💼' : n.Type === 'Result' ? '📊' : '🎉';
      process.stdout.write(`  ${thinSeparator}\n`);
      process.stdout.write(`  #${index + 1} ${typeEmoji} [${n.Type}] ${n.Message}\n`);
      process.stdout.write(`      ID: ${n.ID}\n`);
      process.stdout.write(`      Time: ${n.Timestamp}\n`);
      process.stdout.write(`      Priority Score: ${n.priorityScore}\n`);
    });

    process.stdout.write(`  ${thinSeparator}\n\n`);
    process.stdout.write(`  Total notifications processed: ${notifications.length}\n`);
    process.stdout.write(`  Displayed: Top ${topN}\n`);
    process.stdout.write(`${separator}\n\n`);

    await Log('frontend', 'info', 'utils', `Priority Inbox: Successfully ranked and displayed top ${topN} notifications`);

  } catch (error) {
    await Log('frontend', 'fatal', 'utils', `Priority Inbox failed: ${error.message}`);
    process.stderr.write(`Error: ${error.message}\n`);
    process.exit(1);
  }
}

main();
