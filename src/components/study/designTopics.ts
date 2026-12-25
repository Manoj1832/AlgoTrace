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
];
