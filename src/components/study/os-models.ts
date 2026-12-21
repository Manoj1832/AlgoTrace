// All jobs in the PDF examples arrive at t=0 and have one CPU burst.
export function schedule(bursts: number[], policy: "FCFS" | "SJF" | "Rotate") {
  const jobs = bursts.map((burst, index) => ({ burst, name: "P" + (index + 1) }));
  if (policy === "SJF") jobs.sort((a, b) => a.burst - b.burst);
  if (policy === "Rotate" && jobs.length) jobs.push(jobs.shift()!);
  let end = 0,
    total = 0;
  return jobs.map(({ name, burst }, index) => {
    const start = end;
    total += start;
    end += burst;
    return { name, burst, start, end, average: total / (index + 1) };
  });
}

export const sequence = [1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5];
export function pages(refs: number[], capacity: number, policy: "FIFO" | "LRU") {
  const frames: Array<number | null> = Array(capacity).fill(null);
  const order: number[] = [];
  let faults = 0;
  return refs.map((page) => {
    const hit = frames.includes(page);
    let evicted: number | null = null;
    if (!hit) {
      faults++;
      const slot = order.length === capacity ? order.shift()! : order.length;
      evicted = frames[slot];
      frames[slot] = page;
      order.push(slot);
    } else if (policy === "LRU") {
      const slot = frames.indexOf(page);
      order.splice(order.indexOf(slot), 1);
      order.push(slot);
    }
    return { page, frames: [...frames], hit, evicted, faults };
  });
}

// Execute one lock operation per turn. A blocked thread keeps its current instruction.
export function locking(ordered: boolean) {
  const owner: Record<string, string> = {};
  const instructions = [["A", "B"], ordered ? ["A", "B"] : ["B", "A"]];
  const pc = [0, 0],
    waiting = ["", ""];
  const events = [];
  for (let turn = 0; pc.some((value) => value < 3); turn++) {
    const i = turn % 2,
      thread = "T" + (i + 1);
    if (pc[i] === 3) continue;
    let message = "";
    if (pc[i] === 2) {
      delete owner.A;
      delete owner.B;
      pc[i]++;
      message = thread + " releases both locks and finishes.";
    } else {
      const lock = instructions[i][pc[i]];
      if (owner[lock]) {
        if (waiting[i] === lock) continue;
        waiting[i] = lock;
        message = thread + " requests " + lock + " and waits for " + owner[lock] + ".";
      } else {
        waiting[i] = "";
        owner[lock] = thread;
        pc[i]++;
        message = thread + " acquires lock " + lock + ".";
      }
    }
    const cycle = waiting.every(Boolean);
    events.push({
      owner: { ...owner },
      waiting: [...waiting],
      pc: [...pc],
      cycle,
      message:
        message +
        (cycle
          ? " Circular wait. Neither can reach unlock."
          : pc.every((v) => v === 3)
            ? " Both threads completed."
            : ""),
    });
    if (cycle) break;
  }
  return events;
}
