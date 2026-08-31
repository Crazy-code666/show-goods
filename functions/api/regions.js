// GET /api/regions — 地区列表（固定）
import { json, options } from '../_shared.js';

export async function onRequestGet() {
  const regions = [
    { id: 1, name: '济南' },
    { id: 2, name: '青岛' },
    { id: 3, name: '烟台' },
  ];
  return json(regions);
}

export function onRequestOptions() {
  return options();
}
