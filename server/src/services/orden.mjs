import { parentPort, workerData } from "node:worker_threads";

// Costes en décimas de segundo, índice 0 reservado para el correo.
const INF = 2147483647;
function exacto(cost, n) {
  const total = 1 << n,
    dp = new Int32Array(total * n).fill(INF);
  for (let j = 0; j < n; j++) dp[(1 << j) * n + j] = cost[0][j + 1];
  for (let mask = 1; mask < total; mask++) {
    for (let ends = mask; ends; ends &= ends - 1) {
      const j = 31 - Math.clz32(ends & -ends),
        before = mask ^ (1 << j);
      if (!before) continue;
      let best = INF;
      for (let prev = before; prev; prev &= prev - 1) {
        const i = 31 - Math.clz32(prev & -prev);
        const v = dp[before * n + i] + cost[i + 1][j + 1];
        if (v < best) best = v;
      }
      dp[mask * n + j] = best;
    }
  }
  const path = [];
  let mask = total - 1,
    next = -1;
  while (mask) {
    let min = INF,
      which = -1;
    for (let i = 0; i < n; i++)
      if (mask & (1 << i)) {
        const v = dp[mask * n + i] + (next < 0 ? 0 : cost[i + 1][next + 1]);
        if (v < min) {
          min = v;
          which = i;
        }
      }
    if (which < 0) return [];
    path.unshift(which + 1);
    mask ^= 1 << which;
    next = which;
  }
  return path;
}
function aproximar(c, n) {
  const route = [0],
    left = new Set(Array.from({ length: n }, (_, i) => i + 1));
  while (left.size) {
    const last = route.at(-1);
    let j = -1,
      best = INF;
    for (const i of left)
      if (c[last][i] < best) {
        best = c[last][i];
        j = i;
      }
    if (j < 0) break;
    left.delete(j);
    route.push(j);
  }
  // Insertar destinos sin salida antes de abandonar un recorrido viable.
  for (const x of left) {
    const j = route.findIndex(
      (b, i) => i > 0 && c[route[i - 1]][x] < INF && c[x][b] < INF,
    );
    if (j < 0) return [];
    route.splice(j, 0, x);
  }
  for (let pass = 0; pass < 20; pass++) {
    let changed = false;
    for (let i = 1; i <= n; i++) {
      const a = route[i - 1],
        x = route[i],
        b = route[i + 1];
      const saving = c[a][x] + (b ? c[x][b] - c[a][b] : 0);
      if (saving < 0) continue;
      let target = i,
        gain = 0;
      for (let j = 0; j <= n; j++) {
        if (j === i || j === i - 1) continue;
        const u = route[j],
          v = route[j + 1];
        const delta = saving - c[u][x] - (v ? c[x][v] - c[u][v] : 0);
        if (delta > gain) {
          gain = delta;
          target = j;
        }
      }
      if (gain > 0) {
        route.splice(i, 1);
        route.splice(target < i ? target + 1 : target, 0, x);
        changed = true;
      }
    }
    if (!changed) break;
  }
  return route.slice(1);
}
/** @param {(number|null)[][]} matrix */
export function resolver(matrix, limite = 20) {
  const cost = matrix.map((row) =>
    row.map((x) => (x == null ? INF : Math.round(x * 10))),
  );
  const n = cost.length - 1,
    exact = n <= limite;
  const orden = exact ? exacto(cost, n) : aproximar(cost, n);
  return { orden, metodo: exact ? "Exacto" : "Aproximado" };
}
if (parentPort && workerData?.matriz)
  parentPort.postMessage(resolver(workerData.matriz, workerData.limite));
