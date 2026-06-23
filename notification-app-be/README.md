# Notification App - Backend (Stage 1)

## Priority Inbox

Fetches campus notifications and ranks them by priority using a min-heap algorithm.

### Priority Criteria
- **Type Weight**: Placement (3) > Result (2) > Event (1)
- **Recency**: More recent notifications rank higher within the same type

### Usage

```bash
# Set your auth token and run
AUTH_TOKEN=your_token_here node priorityInbox.js
```

### Output
Displays the top 10 most important notifications sorted by priority score.
