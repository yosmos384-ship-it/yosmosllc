// 3351 Eakin Rd — plan data (meters). x = east, z = south (street side), y = up.
// Derived from the owner's layout PDF (30' x 24' Cape Cod, 1.5 story + full basement), CORRECTED IN V15 from the two
// walkthrough videos (video wins over the PDF): L-shaped winder stair beside the front door, narrow upper corridor + 2 gable
// bedrooms, kitchen<->hall doorway, small stair window. See CHANGELOG-v15.md. V16: a full upper bathroom (bath2: toilet, walk-in
// shower, vanity) is carved out of the closet strip north of the corridor + the NE corner strip of bedroom 3, so the SOW's 2 full baths exist.
const FT = 0.3048;
const f = (v) => +(v * FT).toFixed(4);

const plan = {
  FT, f,
  W: f(30),            // 9.144  x extent
  D: f(24),            // 7.315  z extent
  extWall: 0.25,       // exterior wall thickness (centered on the footprint line)
  intWall: 0.12,       // interior partition thickness (centered on the line)
  grade: 0,
  mainFloor: 0.60,     // top of finished main floor
  mainCeil: 3.04,
  upperFloor: 3.29,    // top of finished upper floor
  basementFloor: -1.70,
  basementCeil: 0.35,  // underside of joists
  kneeZ: [f(5), f(19)],        // 1.524 / 5.791 — upper knee walls (run full width along x)
  kneeH: 1.2,                  // knee wall height above upper floor
  roofSlope: 0.69,             // rise/run of roof (inner surface rises 0.69 m per m from knee wall toward ridge)
  ridgeZ: f(12),               // 3.658 ridge line runs along x
  upperFlatCeil: 2.35,         // flat ceiling height above upper floor (between z≈3.19 and z≈4.12)
  eaveOverhang: 0.35,
  rakeOverhang: 0.25,

  // ---------- MAIN FLOOR rooms: [x0, z0, x1, z1] ----------
  rooms: {
    main: {
      bed2:    { he: 'חדר שינה 2', en: 'Bedroom 2', es: 'Recámara 2', r: [0,      0,      f(12), f(11)] },
      bed1:    { he: 'חדר שינה 1', en: 'Bedroom 1', es: 'Recámara 1', r: [0,      f(11),  f(12), f(24)] },
      bath1:   { he: 'חדר רחצה 1', en: 'Bathroom 1', es: 'Baño 1', r: [f(12),  0,      f(18), f(7)]  },
      hall:    { he: 'מסדרון', en: 'Hallway', es: 'Pasillo',     r: [f(12),  f(7),   f(18), f(24)] },
      kitchen: { he: 'מטבח', en: 'Kitchen', es: 'Cocina',       r: [f(18),  0,      f(30), f(10)] },
      living:  { he: 'סלון', en: 'Living room', es: 'Sala',       r: [f(18),  f(10),  f(30), f(24)] },
    },
    upper: {
      // V15 (video): two gable bedrooms + a narrow (~1 m) E-W corridor at the stair head. V16: + bath2 (north of the corridor, over bath 1).
      bed3:    { he: 'חדר שינה 3', en: 'Bedroom 3', es: 'Recámara 3', r: [0,      f(5),   3.50,  f(19)] },
      landing: { he: 'מסדרון עליון', en: 'Upper corridor', es: 'Pasillo superior',  r: [3.50,   f(5),   f(18), f(19)] },
      bed4:    { he: 'חדר שינה 4', en: 'Bedroom 4', es: 'Recámara 4', r: [f(18),  f(5),   f(30), f(19)] },
      // V16: centre-line rect x 2.40 .. 5.486, z 1.524 .. 2.90 (clear inside 2.97 x 1.26 m); door from the corridor at x 4.05
      bath2:   { he: 'חדר רחצה 2', en: 'Bathroom 2', es: 'Baño 2', r: [2.40, f(5), f(18), 2.90] },
    },
    basement: {
      basement:{ he: 'מרתף', en: 'Basement', es: 'Sótano',       r: [0, 0, f(30), f(24)] },
    },
  },

  // ---------- interior wall lines (centerlines) main floor: {a:[x,z], b:[x,z]} ----------
  // Openings listed separately; house.js cuts them.
  walls: {
    main: [
      { id: 'w_bed_hall',    a: [f(12), 0],     b: [f(12), f(24)] },   // bedrooms | bath/hall
      { id: 'w_bed1_bed2',   a: [0, f(11)],     b: [f(12), f(11)] },
      { id: 'w_bath_hall',   a: [f(12), f(7)],  b: [f(18), f(7)] },
      // V15: the east side of the stair (z > 5.60) is OPEN to the living room (balusters + newel, see house.js 'stairUp');
      // the wall continues only along the closed upper part of the flight and the pocket / kitchen side (z 0 .. 5.60)
      { id: 'w_hall_east',   a: [f(18), 0],     b: [f(18), 5.60] },    // bath+hall | kitchen+living (kitchen & living doorways)
      { id: 'w_kit_living',  a: [f(18), f(10)], b: [f(30), f(10)] },   // kitchen | living (wide cased opening)
    ],
    upper: [
      { id: 'u_bed3_landing', a: [3.50, 2.90],   b: [3.50, f(19)] },     // bed3 | corridor + closet pocket (door at z 3.40); V16: north of z 2.90 it is inside bath2
      { id: 'u_landing_bed4', a: [f(18), f(5)],  b: [f(18), f(19)] },    // corridor / stair shaft | bed4 (door at z 3.40)
      { id: 'u_corr_n',       a: [2.40, 2.90],   b: [f(18), 2.90] },     // corridor north wall = bath2 south wall (door at x 4.05); V16: also closes bath2 above bed3's NE strip
      { id: 'u_pocket_n',     a: [3.50, 3.90],   b: [f(15), 3.90] },     // south side of the corridor: closet pocket west of the stair shaft
      { id: 'u_stair_w',      a: [f(15), 3.90],  b: [f(15), f(19)] },    // west wall of the upper stair shaft (video: solid wall)
      { id: 'u_bath2_w',      a: [2.40, f(5)],   b: [2.40, 2.90] },      // V16: bath2 west wall (bed3 | bath2)
      { id: 'u_closet3_s',    a: [0, 2.60],      b: [2.40, 2.60] },      // V16: the eave closet moved to bed3's NW corner (x 0 .. 2.40, front = bifold on this wall)
    ],
  },

  // ---------- openings: wall id or 'ext_N|ext_S|ext_E|ext_W' (+ floor), center along wall axis, width, sill, head ----------
  // 'along' = coordinate along the wall (x for N/S walls, z for E/W walls)
  doors: [
    { id: 'front',    wall: 'ext_S', floor: 'main', along: 6.05, w: 0.92, h: 2.05, exterior: true, he: 'דלת כניסה', en: 'Front door', es: 'Puerta principal' },
    { id: 'back',     wall: 'ext_E', floor: 'main', along: 1.35, w: 0.86, h: 2.05, exterior: true, he: 'דלת אחורית', en: 'Back door', es: 'Puerta trasera' },
    { id: 'bath1',    wall: 'w_bath_hall', floor: 'main', along: 4.115, w: 0.76, h: 2.03, he: 'דלת חדר רחצה', en: 'Bathroom door', es: 'Puerta del baño' },
    { id: 'bed2',     wall: 'w_bed_hall',  floor: 'main', along: 2.75, w: 0.81, h: 2.03, he: 'דלת חדר שינה 2', en: 'Bedroom 2 door', es: 'Puerta de la recámara 2' },
    { id: 'bed1',     wall: 'w_bed_hall',  floor: 'main', along: 4.65, w: 0.81, h: 2.03, he: 'דלת חדר שינה 1', en: 'Bedroom 1 door', es: 'Puerta de la recámara 1' },
    { id: 'basement', wall: 'basement_head', floor: 'main', along: 5.03, w: 0.80, h: 2.00, he: 'דלת למרתף', en: 'Basement door', es: 'Puerta del sótano' }, // in a short wall at z=3.90 spanning x 4.572..5.486 under the stair top
    // V15: both upper doors open off the narrow corridor (z 2.90 .. 3.90), centred at z 3.40; the east one is right at the stair head
    { id: 'bed3',     wall: 'u_bed3_landing', floor: 'upper', along: 3.40, w: 0.76, h: 1.98, he: 'דלת חדר שינה 3', en: 'Bedroom 3 door', es: 'Puerta de la recámara 3' },
    { id: 'bed4',     wall: 'u_landing_bed4', floor: 'upper', along: 3.40, w: 0.76, h: 1.98, he: 'דלת חדר שינה 4', en: 'Bedroom 4 door', es: 'Puerta de la recámara 4' },
    // V16: bathroom door off the corridor = sliding barn door on the corridor side (slides east over the wall); h 1.92 keeps the head casing under the sloped ceiling (z 2.9: 2.13 m)
    { id: 'bath2',    wall: 'u_corr_n', floor: 'upper', along: 4.05, w: 0.76, h: 1.92, sliding: true, he: 'דלת חדר רחצה 2', en: 'Bathroom 2 door', es: 'Puerta del baño 2' },
  ],
  openings: [ // cased openings without doors
    { id: 'kit_living',  wall: 'w_kit_living', floor: 'main', along: 7.05, w: 1.50, h: 2.10 },
    { id: 'hall_living', wall: 'w_hall_east',  floor: 'main', along: 3.44, w: 0.80, h: 2.10 }, // pocket → living (z 3.04..3.84, clear of the basement-door wall)
    { id: 'hall_kitchen',wall: 'w_hall_east',  floor: 'main', along: 2.58, w: 0.74, h: 2.05 }, // V15 (video V1 t=33-36): doorway kitchen ↔ hall pocket (z 2.21..2.95)
  ],
  windows: [ // sill/head heights are ABOVE that floor's finished floor
    { id: 'stair_s', wall: 'ext_S', floor: 'main', along: 4.90, w: 0.50, sill: 1.80, head: 2.36, type: 'doubleHung', shutters: true }, // V15: small square window above the winders (video V2 t=67-68; the small shuttered window left of the door)
    { id: 'liv_pic',  wall: 'ext_S', floor: 'main', along: 7.70, w: 2.10, sill: 0.55, head: 2.10, type: 'picture', shutters: false },
    { id: 'bed1_f',   wall: 'ext_S', floor: 'main', along: 1.83, w: 1.10, sill: 0.80, head: 2.10, type: 'doubleHung', shutters: true },
    { id: 'bed1_w',   wall: 'ext_W', floor: 'main', along: 5.40, w: 0.90, sill: 0.90, head: 2.10, type: 'doubleHung' },
    { id: 'bed2_w',   wall: 'ext_W', floor: 'main', along: 1.70, w: 0.90, sill: 0.90, head: 2.10, type: 'doubleHung' },
    { id: 'bed2_n',   wall: 'ext_N', floor: 'main', along: 1.83, w: 1.10, sill: 0.90, head: 2.10, type: 'slider' },
    { id: 'bath1_n',  wall: 'ext_N', floor: 'main', along: 4.57, w: 0.70, sill: 1.45, head: 2.05, type: 'slider', obscure: true },
    { id: 'kit_n',    wall: 'ext_N', floor: 'main', along: 7.30, w: 1.30, sill: 1.05, head: 2.10, type: 'slider' }, // over the sink
    { id: 'liv_e',    wall: 'ext_E', floor: 'main', along: 5.20, w: 1.20, sill: 0.80, head: 2.10, type: 'doubleHung' },
    { id: 'bed3_w',   wall: 'ext_W', floor: 'upper', along: 3.66, w: 0.95, sill: 0.80, head: 2.00, type: 'doubleHung' },
    { id: 'bed4_e',   wall: 'ext_E', floor: 'upper', along: 3.66, w: 0.95, sill: 0.80, head: 2.00, type: 'doubleHung' },
    { id: 'bsmt_1',   wall: 'ext_S', floor: 'basement', along: 2.00, w: 0.80, sill: 1.65, head: 2.05, type: 'hopper' },
    { id: 'bsmt_2',   wall: 'ext_W', floor: 'basement', along: 3.60, w: 0.80, sill: 1.65, head: 2.05, type: 'hopper' },
    { id: 'bsmt_3',   wall: 'ext_N', floor: 'basement', along: 7.50, w: 0.80, sill: 1.65, head: 2.05, type: 'hopper' },
    { id: 'bsmt_4',   wall: 'ext_E', floor: 'basement', along: 5.00, w: 0.80, sill: 1.65, head: 2.05, type: 'hopper' },
  ],

  // ---------- stairs ----------
  stairs: {
    // V15 (video, NOT the PDF): L-shaped winder stair in the SW part of the entry space, directly west of the front door.
    // Climbing: 2 rectangular treads running WEST along the front wall (foot at x = 5.486, ~0.1 m from the door's west jamb),
    // 3 winders turning RIGHT in the SW corner (under the small window), then a straight flight of 9 risers running NORTH
    // between walls (west = solid hall wall; east = balusters for the first treads, then wall). 2 + 3 + 9 = 14 risers.
    // x0 / x1 / zBottom / zTop / yBottom / yTop / risers keep their V14 meaning (outer shaft rectangle) for the nav + 360 code.
    up:   { x0: f(15), x1: f(18), zBottom: 7.20, zTop: 3.90, yBottom: 0.60, yTop: 3.29, risers: 14,
            shape: 'L-winder', lowerRisers: 2, winderRisers: 3, straightRisers: 9,
            zTurn: 6.27,        // north edge of the winder zone = first straight riser face
            xWinder: 4.986,     // east edge of the winder zone (= west end of the 2 rectangular treads, 0.25 m each)
            eastOpenFrom: 5.80, // east side of the straight flight: balustrade for z > this, closed wall for z < this
            window: { wall: 'ext_S', along: 4.90, w: 0.50 } },
    // main → basement: directly beneath, entered through the basement door (hall pocket, wall z = 3.90) and descending toward the front.
    // V15: enclosed by a wall on the west side (hand rail on brackets) and a wood lattice guard on the east side (video V2 t=29-33).
    down: { x0: f(15), x1: f(18), zTop: 3.90, zBottom: 7.05, yTop: 0.60, yBottom: -1.70, risers: 12 },
    upperHole: { x0: f(15), x1: f(18), z0: 3.90, z1: f(19) }, // opening in upper floor (the whole stair shaft, enclosed by walls)
  },

  porch: { x0: 5.05, x1: 7.05, z0: 7.315, z1: 8.90, slabTop: 0.45, steps: 2, columns: 2, roof: 'gable' },

  // ---------- lot & street ----------
  lot: { x0: -6.0, x1: 15.0, z0: -38.0, z1: 16.5 },   // ~21 m wide x 54 m deep, house set back ~9 m from front lot line
  street: { name: 'Eakin Rd', zCenter: 22.0, width: 7.2, sidewalk: false, ditch: false, curb: true, direction: 'x' },
  driveway: { x0: -4.6, x1: -1.6, z0: -6.0, z1: 18.4, material: 'gravel' }, // west side, street → back yard
  bigTree: { x: -3.4, z: -16.5, trunkR: 0.45, height: 17 }, // V13.1: was (4.5, −14) — right on the house → helipad line (hid the helicopter in the opening view); now west back yard, ~3 m off the walk-to-heli route

  // Suggested 360-tour nodes (eye height 1.6 m above floor). core may add more.
  // yaw convention: initial LOOK DIRECTION = (sin yaw, 0, cos yaw) in world x/z — yaw 0 looks south (+z, toward the street),
  // yaw π looks north (-z, toward the house from the street). core converts with camera.rotation.y = yaw + π.
  // Interior spots were re-checked against interior.js furniture + open door leaves (≥0.3 m clearance, integration pass).
  panos: [
    { id: 'street',   he: 'רחוב', en: 'Street', es: 'Calle',        p: [4.0, 1.6, 21.0], yaw: Math.PI },
    { id: 'frontyard',he: 'חצר קדמית',  p: [6.0, 1.6, 12.0], yaw: Math.PI },
    { id: 'porch',    he: 'מרפסת כניסה', en: 'Front porch', es: 'Porche de entrada', p: [6.05, 2.05, 8.3], yaw: Math.PI },
    { id: 'living',   he: 'סלון', en: 'Living room', es: 'Sala',        p: [6.6, 2.2, 4.0],  yaw: 0.55 },  // toward sofa + picture window (SE)
    { id: 'kitchen',  he: 'מטבח', en: 'Kitchen', es: 'Cocina',        p: [7.4, 2.2, 2.3],  yaw: -2.55 }, // toward sink window + range wall (NW)
    { id: 'hall',     he: 'מסדרון', en: 'Hallway', es: 'Pasillo',      p: [4.3, 2.2, 3.1],  yaw: 0 },     // down the hall toward the front
    { id: 'bath1',    he: 'חדר רחצה 1', en: 'Bathroom 1', es: 'Baño 1',  p: [4.3, 2.2, 1.6],  yaw: Math.PI }, // toward tub + window (N)
    { id: 'bed1',     he: 'חדר שינה 1', en: 'Bedroom 1', es: 'Recámara 1',  p: [2.95, 2.2, 4.95], yaw: -0.85 }, // from the door side toward bed + windows (SW)
    { id: 'bed2',     he: 'חדר שינה 2', en: 'Bedroom 2', es: 'Recámara 2',  p: [3.05, 2.2, 2.0],  yaw: -2.0 },  // toward bed + windows (NW)
    { id: 'landing',  he: 'מסדרון עליון', en: 'Upper corridor', es: 'Pasillo superior',       p: [4.40, 4.89, 3.40], yaw: -Math.PI / 2 }, // V15: narrow corridor at the stair head, looking west toward bedroom 3
    { id: 'bath2',    he: 'חדר רחצה 2', en: 'Bathroom 2', es: 'Baño 2',  p: [4.15, 4.89, 2.45], yaw: Math.PI + 0.85 }, // V16: just inside the door, toward toilet (NW) + vanity (W)
    { id: 'bed3',     he: 'חדר שינה 3', en: 'Bedroom 3', es: 'Recámara 3',  p: [2.75, 4.89, 4.4], yaw: -1.95 }, // toward bed + west gable window
    { id: 'bed4',     he: 'חדר שינה 4', en: 'Bedroom 4', es: 'Recámara 4',  p: [6.6, 4.89, 3.0], yaw: 1.2 },   // toward bed + east gable window
    { id: 'basement', he: 'מרתף', en: 'Basement', es: 'Sótano',        p: [5.6, -0.10, 2.2], yaw: 0.75 }, // toward the pool table (SE)
    { id: 'backyard', he: 'חצר אחורית', en: 'Backyard', es: 'Patio trasero', p: [5.0, 1.6, -9.0], yaw: 0 },
  ],
  address: '3351 Eakin Rd, Columbus, OH 43204',
};

// upper-floor inner roof height (above upperFloor) at a given z
plan.upperCeilAt = (z) => {
  const [k0, k1] = plan.kneeZ;
  const d = Math.min(Math.abs(z - k0), Math.abs(z - k1));
  if (z < k0 || z > k1) return Math.max(0, plan.kneeH - plan.roofSlope * (z < k0 ? k0 - z : z - k1));
  return Math.min(plan.upperFlatCeil, plan.kneeH + plan.roofSlope * d);
};
// exterior roof top surface height (world y) at a given z (outer face), ignoring overhang trim
plan.roofOuterY = (z) => plan.upperFloor + 0.15 + 0.12 + plan.roofSlope * (plan.ridgeZ - Math.abs(z - plan.ridgeZ)) - 0.0;

export default plan;
