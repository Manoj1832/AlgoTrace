// Deliberately small examples: decimal units, no TCP sequence wrap or headers.
export function handshake(client: number, server: number) {
  return [
    { label: "SYN", seq: client, ack: null, reverse: false },
    { label: "SYN + ACK", seq: server, ack: client + 1, reverse: true },
    { label: "ACK", seq: client + 1, ack: server + 1, reverse: false },
  ];
}
export function flight(cwnd: number, rwnd: number, outstanding: number) {
  const limit = Math.min(cwnd, rwnd);
  return {
    limit,
    remaining: Math.max(0, limit - outstanding),
    cause: cwnd === rwnd ? "Both limits" : cwnd < rwnd ? "Network limit" : "Receiver limit",
  };
}
export function bdp(rateMbps: number, rttMs: number) {
  return (rateMbps * rttMs) / 8; // decimal KB
}
export function linkDelay(bytes: number, mbps: number, km: number) {
  const transmission = (bytes * 8) / (1000 * mbps);
  const propagation = km / 200;
  return { transmission, propagation, total: transmission + propagation };
}
export function routes(ab: number, bc: number, ac: number) {
  const via = ab + bc;
  return {
    via,
    minimum: Math.min(via, ac),
    route: via === ac ? "Equal cost" : via < ac ? "A → B → C" : "A → C",
  };
}
export function subnet(prefix: number) {
  const addresses = 2 ** (32 - prefix);
  return { addresses, hosts: addresses - 2, last: addresses - 1 };
}
// A fixed window, starting at byte 1 and initially full, with no later sends yet.
export function slide(size: number, ack: number) {
  const confirmed = ack - 1;
  return { confirmed, outstanding: size - confirmed, lastAllowed: size + confirmed };
}
