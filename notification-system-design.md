# Notification System Design

## Stage 1

### Problem Statement

Users lose track of important notifications due to high volume. We need a **Priority Inbox** that always displays the top N most important unread notifications first, where priority is determined by a combination of notification type weight and recency.

### Approach: Min-Heap Based Priority Ranking

#### Priority Score Calculation

Each notification receives a composite priority score:

```
priorityScore = typeWeight × 10^13 + unixTimestamp
```

**Type Weights:**
| Type | Weight | Rationale |
|------|--------|-----------|
| Placement | 3 | Most time-sensitive (job opportunities) |
| Result | 2 | Academic results need timely attention |
| Event | 1 | General events, less urgent |

The large multiplier (10^13) ensures type weight always dominates over recency, while recency acts as a tiebreaker among same-type notifications.

#### Data Structure: Min-Heap of Size N

To efficiently maintain the top N notifications:

1. **Min-Heap** of fixed capacity N (default 10)
2. For each notification, compute its priority score
3. If heap has fewer than N items → push directly
4. If score > heap root (minimum in top-N set) → replace root
5. After processing all items, extract in sorted order

#### Complexity Analysis

| Operation | Time | Space |
|-----------|------|-------|
| Initial top-N from batch | O(n log k) | O(k) |
| Insert new notification | O(log k) | O(1) |
| Extract sorted top-N | O(k log k) | O(k) |

Where `n` = total notifications, `k` = desired top count (e.g., 10)

#### Handling New Incoming Notifications

When new notifications arrive:
- The heap is **persistent** between fetches
- Each new notification only needs to be compared against the heap's root (minimum)
- If it has higher priority → replace root, re-heapify (O(log k))
- If not → discard (O(1))
- This avoids re-sorting or re-scanning the entire dataset

This makes the solution suitable for real-time/streaming scenarios where notifications continuously arrive.

#### Why Min-Heap Over Alternatives?

| Approach | Insert | Get Top N | Notes |
|----------|--------|-----------|-------|
| Sort all | O(n log n) | O(k) | Wasteful for large n with small k |
| Max-Heap | O(n) build + O(k log n) extract | O(k log n) | Good for one-shot |
| **Min-Heap (size k)** | O(n log k) | O(k log k) | Best for streaming/incremental |

The min-heap approach is optimal because:
- We only care about the top k items
- New items can be evaluated in O(log k) without touching the rest
- Memory footprint stays constant at O(k) regardless of total notification volume

### Architecture

```
┌─────────────────────────────────────────────┐
│           Notification API                   │
│  GET /evaluation-service/notifications       │
└──────────────────┬──────────────────────────┘
                   │ fetch
                   ▼
┌─────────────────────────────────────────────┐
│         Priority Score Calculator            │
│   score = weight × 10^13 + timestamp        │
└──────────────────┬──────────────────────────┘
                   │ scored notifications
                   ▼
┌─────────────────────────────────────────────┐
│         Min-Heap (capacity = N)              │
│   Maintains top N highest-priority items     │
│   Root = lowest priority in the top set      │
└──────────────────┬──────────────────────────┘
                   │ extract sorted
                   ▼
┌─────────────────────────────────────────────┐
│         Priority Inbox Display               │
│   Sorted from highest to lowest priority     │
└─────────────────────────────────────────────┘
```

### Output

The program fetches notifications from the API, ranks them, and displays the top 10 in descending priority order with:
- Rank number
- Notification type with visual indicator
- Message content
- Timestamp
- Computed priority score

### Usage

```bash
AUTH_TOKEN=your_token node notification-app-be/priorityInbox.js
```
