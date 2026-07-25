/**
 * Dijkstra's Algorithm - Shortest Path in a Weighted Graph
 * =========================================================
 *
 * Finds the shortest distance from a starting vertex to every other
 * vertex in a weighted graph with non-negative edge weights.
 *
 * Graph format (adjacency list):
 *   {
 *     'A': { 'B': 4, 'C': 2 },
 *     'B': { 'A': 4, 'C': 5, 'D': 10 },
 *     ...
 *   }
 */

// ---------------------------------------------------------------------------
// Min Priority Queue (binary heap) — used to always pick the closest
// unvisited vertex next, which is the core idea behind Dijkstra's algorithm.
// ---------------------------------------------------------------------------
class MinPriorityQueue {
  constructor() {
    this.heap = []; // array of { vertex, priority }
  }

  isEmpty() {
    return this.heap.length === 0;
  }

  enqueue(vertex, priority) {
    this.heap.push({ vertex, priority });
    this._bubbleUp(this.heap.length - 1);
  }

  dequeue() {
    if (this.isEmpty()) {
      throw new Error('dequeue from an empty priority queue');
    }
    const min = this.heap[0];
    const last = this.heap.pop();
    if (this.heap.length > 0) {
      this.heap[0] = last;
      this._bubbleDown(0);
    }
    return min;
  }

  _bubbleUp(index) {
    while (index > 0) {
      const parent = Math.floor((index - 1) / 2);
      if (this.heap[index].priority >= this.heap[parent].priority) break;
      [this.heap[index], this.heap[parent]] = [this.heap[parent], this.heap[index]];
      index = parent;
    }
  }

  _bubbleDown(index) {
    const n = this.heap.length;
    while (true) {
      const left = 2 * index + 1;
      const right = 2 * index + 2;
      let smallest = index;

      if (left < n && this.heap[left].priority < this.heap[smallest].priority) {
        smallest = left;
      }
      if (right < n && this.heap[right].priority < this.heap[smallest].priority) {
        smallest = right;
      }
      if (smallest === index) break;

      [this.heap[index], this.heap[smallest]] = [this.heap[smallest], this.heap[index]];
      index = smallest;
    }
  }
}

// ---------------------------------------------------------------------------
// Dijkstra's Algorithm
// ---------------------------------------------------------------------------
/**
 * @param {Object} graph - adjacency list: { vertex: { neighbor: weight, ... }, ... }
 * @param {string} start - the starting vertex
 * @returns {Object} shortest distances from `start` to every vertex
 *                    (Infinity if a vertex is unreachable)
 */
function dijkstra(graph, start) {
  if (!(start in graph)) {
    throw new Error(`Start vertex "${start}" does not exist in the graph.`);
  }

  const distances = {};
  const visited = new Set();
  const previous = {}; // useful bonus: lets us reconstruct the actual path

  // Step 1: initialize distances — 0 for the start vertex, Infinity for the rest
  for (const vertex in graph) {
    distances[vertex] = vertex === start ? 0 : Infinity;
    previous[vertex] = null;
  }

  const pq = new MinPriorityQueue();
  pq.enqueue(start, 0);

  while (!pq.isEmpty()) {
    const { vertex: current } = pq.dequeue();

    // Skip if we've already finalized a shorter path to this vertex
    if (visited.has(current)) continue;
    visited.add(current);

    const neighbors = graph[current] || {};

    for (const neighbor in neighbors) {
      const weight = neighbors[neighbor];

      if (weight < 0) {
        throw new Error(
          `Negative edge weight (${current} -> ${neighbor}: ${weight}) is not supported by Dijkstra's algorithm.`
        );
      }

      if (visited.has(neighbor)) continue;

      const candidateDistance = distances[current] + weight;

      if (candidateDistance < distances[neighbor]) {
        distances[neighbor] = candidateDistance;
        previous[neighbor] = current;
        pq.enqueue(neighbor, candidateDistance);
      }
    }
  }

  dijkstra._lastPrevious = previous; // stashed for getShortestPath() below
  return distances;
}

// ---------------------------------------------------------------------------
// Bonus: reconstruct the actual shortest path (not just its length)
// ---------------------------------------------------------------------------
/**
 * Returns the list of vertices forming the shortest path from `start` to
 * `end`, e.g. ['A', 'C', 'D']. Must be called right after dijkstra(graph, start).
 * Returns null if there is no path to `end`.
 */
function getShortestPath(graph, start, end) {
  const distances = dijkstra(graph, start);
  if (distances[end] === undefined || distances[end] === Infinity) {
    return null; // unreachable
  }

  const previous = dijkstra._lastPrevious;
  const path = [];
  let current = end;

  while (current !== null) {
    path.unshift(current);
    current = previous[current];
  }

  return path;
}

// ---------------------------------------------------------------------------
// Test / Demo
// ---------------------------------------------------------------------------
const graph = {
  A: { B: 4, C: 2 },
  B: { A: 4, C: 5, D: 10 },
  C: { A: 2, B: 5, D: 3 },
  D: { B: 10, C: 3 },
};

console.log('Shortest distances from A:', dijkstra(graph, 'A'));
// Expected: { A: 0, B: 4, C: 2, D: 5 }

console.log('Shortest path from A to D:', getShortestPath(graph, 'A', 'D'));
// Expected: ['A', 'C', 'D']

// Edge case: disconnected vertex
const disconnectedGraph = {
  A: { B: 1 },
  B: { A: 1 },
  C: {}, // isolated vertex, unreachable from A
};
console.log('Distances with an unreachable vertex:', dijkstra(disconnectedGraph, 'A'));
// Expected: { A: 0, B: 1, C: Infinity }

// Edge case: invalid start vertex
try {
  dijkstra(graph, 'Z');
} catch (err) {
  console.log('Error caught as expected:', err.message);
}

module.exports = { dijkstra, getShortestPath, MinPriorityQueue };