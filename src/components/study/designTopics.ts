export type Node = [id: string, label: string, x: number, y: number];
export type Step = { from?: string; to?: string; down?: string[]; text: string };
export type Topic = { id: string; title: string; idea: string; nodes: Node[]; steps: Step[] };

export const TOPICS: Topic[] = [
  {
    id: "load-balancing", title: "Load balancing", idea: "Spread requests across servers so no single one is a bottleneck.",
    nodes: [["u", "Users", 60, 130], ["lb", "Load balancer", 240, 130], ["a", "Server A", 440, 40], ["b", "Server B", 440, 130], ["c", "Server C", 440, 220]],
    steps: [
      { from: "u", to: "lb", text: "A request arrives at one public address: the load balancer." },
      { from: "lb", to: "a", text: "Round robin sends the first request to Server A." },
      { from: "lb", to: "b", text: "The next request goes to Server B." },
      { from: "lb", to: "c", down: ["b"], text: "Server B fails its health check, so traffic skips it and goes to C." },
      { from: "lb", to: "a", down: ["b"], text: "Rotation continues over the healthy servers. The balancer itself also needs a standby." },
    ],
  },
  {
    id: "caching", title: "Cache-aside", idea: "Keep frequently read data in memory to spare the database.",
    nodes: [["app", "App", 70, 130], ["cache", "Cache", 300, 50], ["db", "Database", 300, 210]],
    steps: [
      { from: "app", to: "cache", text: "The app asks the cache for user 42. It is not there: a miss." },
      { from: "app", to: "db", text: "So the app reads user 42 from the database." },
      { from: "app", to: "cache", text: "The app stores the result in the cache with a time to live." },
      { from: "cache", to: "app", text: "The next read is a hit and never touches the database." },
      { from: "app", to: "db", text: "On update, write the database, then delete the cached copy so it cannot stay stale." },
    ],
  },
  {
    id: "sharding", title: "Sharding", idea: "Split data across databases when one cannot hold or serve it all.",
    nodes: [["app", "App", 60, 130], ["r", "Router", 240, 130], ["s0", "Shard 0", 440, 40], ["s1", "Shard 1", 440, 130], ["s2", "Shard 2", 440, 220]],
    steps: [
      { from: "app", to: "r", text: "The app wants to save user 7. The router picks a shard from the key." },
      { from: "r", to: "s1", text: "7 mod 3 = 1, so user 7 lives on Shard 1." },
      { from: "r", to: "s0", text: "User 9: 9 mod 3 = 0, so it goes to Shard 0." },
      { from: "r", to: "s2", text: "A query without the key must ask every shard, which is slow. Also, changing the shard count moves many keys; consistent hashing reduces that." },
    ],
  },
  {
    id: "queues", title: "Message queues", idea: "Accept work quickly and process it later.",
    nodes: [["api", "API", 60, 130], ["q", "Queue", 260, 130], ["w", "Worker", 450, 130]],
    steps: [
      { from: "api", to: "q", text: "The API puts a send-email job on the queue and replies to the user at once." },
      { from: "q", to: "w", text: "A worker takes the job when it is free." },
      { from: "api", to: "q", down: ["w"], text: "The worker crashes. New jobs wait safely in a durable queue." },
      { from: "q", to: "w", text: "The worker returns. An unacknowledged job is delivered again, so jobs should be safe to repeat." },
    ],
  },
  {
    id: "replication", title: "Replication", idea: "Copy data to several databases for read capacity and failover.",
    nodes: [["app", "App", 60, 130], ["p", "Primary", 280, 60], ["rep", "Replica", 440, 200]],
    steps: [
      { from: "app", to: "p", text: "All writes go to the primary." },
      { from: "p", to: "rep", text: "The primary streams changes to the replica, often with a small delay." },
      { from: "app", to: "rep", text: "Reads can use the replica, but may see slightly old data." },
      { from: "app", to: "rep", down: ["p"], text: "If the primary fails, the replica is promoted. Writes not yet copied can be lost." },
    ],
  },
  {
    id: "scaling", title: "Scaling out", idea: "Grow from one server to many.",
    nodes: [["u", "Users", 60, 130], ["s1", "App server", 260, 60], ["s2", "App server 2", 260, 200], ["db", "Database", 450, 130]],
    steps: [
      { from: "u", to: "s1", text: "At first one server handles everything. Scaling up means a bigger machine, which has a hard limit." },
      { from: "s1", to: "db", text: "Move the database to its own machine so each can be sized separately." },
      { from: "u", to: "s2", text: "Scaling out adds more app servers. Keep them stateless: sessions live in a shared store." },
      { from: "s2", to: "db", text: "Now the database is the next bottleneck: add caching, replicas, then sharding." },
    ],
  },
  {
    id: "cdn", title: "CDN", idea: "Serve static files from a location near the user.",
    nodes: [["c", "User", 60, 130], ["m", "Edge server", 260, 130], ["d", "Origin", 450, 130]],
    steps: [
      { from: "c", to: "m", text: "The user requests an image from the nearest edge server." },
      { from: "m", to: "d", text: "First time: a miss, so the edge fetches it from the origin." },
      { from: "m", to: "c", text: "The edge stores a copy and returns it." },
      { from: "c", to: "m", text: "Nearby users now get it from the edge. Use versioned file names to replace old copies." },
    ],
  },
  {
    id: "api-gateway", title: "API gateway", idea: "One entry point for many services.",
    nodes: [["c", "Client", 60, 130], ["g", "Gateway", 250, 130], ["a", "Auth", 450, 40], ["o", "Orders", 450, 130], ["p", "Payments", 450, 220]],
    steps: [
      { from: "c", to: "g", text: "The client calls one address." },
      { from: "g", to: "a", text: "The gateway verifies the token." },
      { from: "g", to: "o", text: "It routes the request to the orders service." },
      { from: "g", to: "p", text: "Payment requests go to payments. The gateway can also limit rates and log." },
    ],
  },
  {
    id: "rate-limiting", title: "Rate limiting", idea: "Protect a service with a token bucket.",
    nodes: [["c", "Client", 60, 130], ["m", "Limiter", 260, 130], ["d", "API", 450, 130]],
    steps: [
      { from: "c", to: "m", text: "The bucket holds 5 tokens and refills 1 per second." },
      { from: "m", to: "d", text: "A request takes a token and passes." },
      { from: "c", to: "m", text: "A burst of requests empties the bucket." },
      { from: "m", to: "c", text: "With no tokens left, the limiter replies 429 Too Many Requests." },
    ],
  },
  {
    id: "circuit-breaker", title: "Circuit breaker", idea: "Stop calling a service that keeps failing.",
    nodes: [["c", "Service A", 60, 130], ["m", "Breaker", 260, 130], ["d", "Service B", 450, 130]],
    steps: [
      { from: "c", to: "m", text: "Closed: calls pass through to Service B." },
      { from: "m", to: "d", down: ["d"], text: "Service B times out repeatedly." },
      { from: "m", to: "c", text: "Open: the breaker fails fast without calling B." },
      { from: "m", to: "d", text: "Half-open: after a wait, one trial call. Success closes the breaker." },
    ],
  },
  {
    id: "consistent-hashing", title: "Consistent hashing", idea: "Move few keys when servers change.",
    nodes: [["k", "Key", 60, 130], ["a", "Node A", 260, 35], ["b", "Node B", 450, 130], ["c", "Node C", 260, 225]],
    steps: [
      { from: "k", to: "a", text: "Nodes and keys are hashed onto a ring. A key belongs to the next node clockwise." },
      { from: "k", to: "b", text: "Another key lands before Node B, so B stores it." },
      { from: "k", to: "c", down: ["b"], text: "If B is removed, only its keys move on to C." },
      { from: "k", to: "a", down: ["b"], text: "A and C keep their keys. Virtual nodes spread the load more evenly." },
    ],
  },
  {
    id: "consensus", title: "Consensus (Raft)", idea: "Servers agree on one ordered log.",
    nodes: [["c", "Client", 60, 130], ["l", "Leader", 260, 130], ["f1", "Follower 1", 450, 50], ["f2", "Follower 2", 450, 210]],
    steps: [
      { from: "c", to: "l", text: "All writes go to the elected leader." },
      { from: "l", to: "f1", text: "The leader sends the log entry to followers." },
      { from: "f1", to: "l", down: ["f2"], text: "A majority (2 of 3) has it, so the entry is committed." },
      { from: "f1", to: "f2", down: ["l"], text: "If the leader dies, followers time out and elect a new one by majority vote." },
    ],
  },
  {
    id: "cap", title: "CAP theorem", idea: "During a network partition, choose consistency or availability.",
    nodes: [["c", "Client", 60, 130], ["m", "Node 1", 260, 130], ["d", "Node 2", 450, 130]],
    steps: [
      { from: "c", to: "m", text: "The client writes to Node 1." },
      { from: "m", to: "d", text: "Normally the write is copied to Node 2." },
      { from: "c", to: "m", down: ["d"], text: "A partition cuts Node 2 off. A consistent system rejects the write." },
      { from: "c", to: "m", down: ["d"], text: "An available system accepts it and reconciles the copies later." },
    ],
  },
  {
    id: "url-shortener", title: "URL shortener", idea: "A complete design: read-heavy redirects.",
    nodes: [["u", "User", 60, 130], ["s", "API", 250, 130], ["i", "ID generator", 450, 40], ["ca", "Cache", 450, 130], ["db", "Database", 450, 220]],
    steps: [
      { from: "u", to: "s", text: "The user submits a long URL." },
      { from: "s", to: "i", text: "Get a unique number and encode it in base62 as the short code." },
      { from: "s", to: "db", text: "Store code to long URL." },
      { from: "u", to: "s", text: "Someone opens the short link." },
      { from: "s", to: "ca", text: "Look in the cache first; on a miss read the database." },
      { from: "s", to: "u", text: "Reply with a redirect. Use 302 if every click must be counted." },
    ],
  },
  {
    id: "chat", title: "Chat app", idea: "A complete design: real-time messages.",
    nodes: [["a", "Alice", 60, 60], ["b", "Bob", 60, 200], ["g", "Chat server", 260, 130], ["q", "Offline queue", 450, 60], ["db", "Message store", 450, 200]],
    steps: [
      { from: "a", to: "g", text: "Alice sends a message over a WebSocket connection." },
      { from: "g", to: "db", text: "The server saves it before acknowledging." },
      { from: "g", to: "b", text: "Bob is online, so it is pushed to him." },
      { from: "g", to: "q", down: ["b"], text: "If Bob is offline, it waits in a queue for a push notification and later delivery." },
    ],
  },
  {
    id: "news-feed", title: "News feed", idea: "A complete design: fan-out.",
    nodes: [["a", "Author", 60, 130], ["p", "Post service", 240, 130], ["f", "Feed cache", 440, 60], ["r", "Reader", 440, 200]],
    steps: [
      { from: "a", to: "p", text: "An author publishes a post." },
      { from: "p", to: "f", text: "Fan-out on write: add the post to followers' cached feeds." },
      { from: "r", to: "f", text: "Reading a feed is then one quick lookup." },
      { from: "r", to: "p", text: "For authors with millions of followers, fetch their posts at read time instead." },
    ],
  },
];
