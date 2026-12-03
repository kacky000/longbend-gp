// The three circuits: control points of a closed spline, road width and a colour theme each.
export const TRACKS = [
  {
    id: 'saltpan',
    name: 'Saltpan Loop',
    blurb: 'Long flat-out straights, one cruel hairpin at the dry lake.',
    width: 124,
    laps: 3,
    decor: 'desert',
    theme: { ground: '#d8bf8c', speck: '#c4a872', runoff: '#ecdcb4', asphalt: '#4b4b52', barrier: '#e0412f', edge: '#f4f1e8', kerbA: '#d93a2b', kerbB: '#f6f2ea', tint: null },
    points: [[1100, 262], [1400, 270], [2000, 250], [2360, 430], [2420, 760], [2220, 960], [1820, 990], [1610, 1160], [1760, 1420], [1500, 1580], [900, 1520], [500, 1360], [300, 820], [430, 420], [820, 250]],
  },
  {
    id: 'fernhollow',
    name: 'Fernhollow',
    blurb: 'Tight and twisting through the pines. Brake early, live long.',
    width: 112,
    laps: 3,
    decor: 'forest',
    theme: { ground: '#3d7438', speck: '#356630', runoff: '#6f8f4a', asphalt: '#3c3e44', barrier: '#f2f2f2', edge: '#f2f2f2', kerbA: '#2f9e5a', kerbB: '#f4f4f4', tint: null },
    points: [[660, 350], [900, 300], [1320, 500], [1230, 800], [1520, 1010], [1900, 800], [2220, 960], [2170, 1360], [1720, 1520], [1220, 1360], [820, 1520], [410, 1320], [560, 960], [300, 720], [420, 420]],
  },
  {
    id: 'harbor',
    name: 'Harbor Hook',
    blurb: 'Night on the docks: a fast hook, a container chicane, cold steel walls.',
    width: 118,
    laps: 3,
    decor: 'harbor',
    theme: { ground: '#55626d', speck: '#4c5862', runoff: '#76848f', asphalt: '#2e3137', barrier: '#f5b400', edge: '#e9ecef', kerbA: '#f5b400', kerbB: '#1d1f24', tint: 'rgba(28,22,70,0.22)' },
    points: [[1000, 306], [1500, 300], [2200, 360], [2420, 720], [2160, 1010], [1720, 920], [1420, 1060], [1660, 1310], [2200, 1360], [2320, 1620], [1800, 1760], [900, 1710], [400, 1500], [300, 900], [500, 320]],
  },
];

export const WORLD_W = 2720;
export const WORLD_H = 1960;
