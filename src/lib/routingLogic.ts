import stadiumData from '../data/mockStadiumData.json';

export type ZoneId = string;

export interface RouteResult {
  path: ZoneId[];
  totalCost: number;
  totalDistance: number;
  totalWaitTime: number;
}

/**
 * Calculates the fastest route from a starting zone to the nearest Exit.
 * 
 * The algorithm uses Dijkstra's shortest path algorithm.
 * The edge "weight" (cost) is calculated using both the base distance
 * and a penalty based on the target zone's crowd density and wait times.
 * 
 * Formula for cost traversing to a node:
 * Cost = distanceBase + (targetZone.density * 0.1) + targetZone.waitTimeMinutes
 * 
 * This ensures the algorithm avoids highly congested areas and long wait times
 * even if they are physically closer.
 */
export function calculateFastestExit(startZoneId: ZoneId): RouteResult | null {
  const { zones, edges } = stadiumData;
  
  const exitZones = zones.filter(z => z.type === 'Exit').map(z => z.id);
  if (exitZones.length === 0) return null;

  // Build adjacency list for undirected graph
  const graph: Record<ZoneId, { target: ZoneId; distance: number }[]> = {};
  
  zones.forEach(z => { graph[z.id] = []; });
  
  edges.forEach(edge => {
    if (graph[edge.source] && graph[edge.target]) {
      graph[edge.source].push({ target: edge.target, distance: edge.distanceBase });
      graph[edge.target].push({ target: edge.source, distance: edge.distanceBase }); // Assuming two-way paths
    }
  });

  // Dijkstra's algorithm state
  const distances: Record<ZoneId, number> = {};
  const previous: Record<ZoneId, ZoneId | null> = {};
  const unvisited = new Set<ZoneId>();

  zones.forEach(z => {
    distances[z.id] = Infinity;
    previous[z.id] = null;
    unvisited.add(z.id);
  });

  distances[startZoneId] = 0;

  while (unvisited.size > 0) {
    // Find unvisited node with minimum distance
    let currentId: ZoneId | null = null;
    let minDistance = Infinity;

    for (const id of unvisited) {
      if (distances[id] < minDistance) {
        minDistance = distances[id];
        currentId = id;
      }
    }

    if (currentId === null || minDistance === Infinity) {
      break; // All remaining unvisited nodes are inaccessible
    }

    unvisited.delete(currentId);

    // If we reached an exit, we don't necessarily stop here because we want the absolute shortest path to ANY exit.
    // However, since all edge weights are positive, we can just let it calculate paths to all reachable nodes,
    // and then check which exit is closest at the end.

    const neighbors = graph[currentId];
    for (const neighbor of neighbors) {
      if (unvisited.has(neighbor.target)) {
        const targetZone = zones.find(z => z.id === neighbor.target);
        if (!targetZone) continue;

        // --- CORE LOGIC ---
        // Combine distance with crowd density and wait time to create a "Cost"
        // Density penalty: 0 to 10 based on percentage. Wait time adds minutes directly as cost units.
        const densityPenalty = targetZone.density * 0.1; 
        const costToNeighbor = neighbor.distance + densityPenalty + targetZone.waitTimeMinutes;
        
        const totalPathCost = distances[currentId] + costToNeighbor;

        if (totalPathCost < distances[neighbor.target]) {
          distances[neighbor.target] = totalPathCost;
          previous[neighbor.target] = currentId;
        }
      }
    }
  }

  // Find the closest exit
  let bestExitId: ZoneId | null = null;
  let bestExitDistance = Infinity;

  for (const exitId of exitZones) {
    if (distances[exitId] < bestExitDistance) {
      bestExitDistance = distances[exitId];
      bestExitId = exitId;
    }
  }

  if (!bestExitId || bestExitDistance === Infinity) {
    return null; // No path found
  }

  // Backtrack to get the path
  const path: ZoneId[] = [];
  let curr: ZoneId | null = bestExitId;
  while (curr !== null) {
    path.unshift(curr);
    curr = previous[curr];
  }

  // Calculate actual total distance and wait time for the path for display
  let totalDistance = 0;
  let totalWaitTime = 0;
  
  for (let i = 0; i < path.length; i++) {
    const zone = zones.find(z => z.id === path[i]);
    if (zone) totalWaitTime += zone.waitTimeMinutes;
    
    if (i > 0) {
      const prevZoneId = path[i - 1];
      const edge = edges.find(e => 
        (e.source === prevZoneId && e.target === path[i]) || 
        (e.target === prevZoneId && e.source === path[i])
      );
      if (edge) totalDistance += edge.distanceBase;
    }
  }

  return {
    path,
    totalCost: bestExitDistance,
    totalDistance,
    totalWaitTime
  };
}
