// The three cars and the four drivers. Each car body has its own top-down silhouette.
export const CAR_TYPES = {
  kestrel: { id: 'kestrel', name: 'Kestrel', shape: 'needle', accel: 400, top: 560, grip: 7.2, steer: 2.7, brake: 760, mass: 1.0, grass: 0.5,
    blurb: 'Needle nose. Fastest on the straights, twitchy when you lift.' },
  brickhound: { id: 'brickhound', name: 'Brickhound', shape: 'brick', accel: 330, top: 535, grip: 9.4, steer: 2.35, brake: 830, mass: 1.5, grass: 0.55,
    blurb: 'Square-shouldered and sticky. Wins every shoving match.' },
  pipit: { id: 'pipit', name: 'Pipit', shape: 'buggy', accel: 470, top: 495, grip: 6.1, steer: 3.1, brake: 700, mass: 0.8, grass: 0.78,
    blurb: 'Light buggy. Rockets off corners, slides like soap, shrugs off grass.' },
};
export const CAR_ORDER = ['kestrel', 'brickhound', 'pipit'];

export const DRIVERS = [
  { name: 'YOU', color: '#ff7a1a', trim: '#2b1606', number: 7 },
  { name: 'Ines Varga', color: '#19b3a6', trim: '#062b28', number: 21, pace: 1.0, line: 1.0 },
  { name: 'Tobi Okafor', color: '#8a5cf0', trim: '#1c0f3a', number: 4, pace: 0.985, line: 0.9 },
  { name: 'Mara Lune', color: '#f2c230', trim: '#3a2c05', number: 88, pace: 0.97, line: 1.1, drifter: true },
];
