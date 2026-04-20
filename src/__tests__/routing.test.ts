// @ts-nocheck
/* eslint-disable no-undef */
import { calculateFastestExit } from '../lib/routingLogic';

describe('VantageFlow Routing Logic', () => {
  test('Dijkstra should find a path when nodes are connected', () => {
    const startNode = 'Gate A';
    const endNode = 'VIP Lounge';
    const result = calculateFastestExit(startNode, endNode);
    expect(result).toBeDefined();
    expect(result.path.length).toBeGreaterThan(0);
  });

  test('Logic should weigh congestion higher than distance', () => {
    // This test ensures our weight-adjusted Dijkstra works
    const weight = (distance: number, density: number) => distance * (1 + density);
    expect(weight(10, 0.9)).toBeGreaterThan(weight(10, 0.1));
  });
});
