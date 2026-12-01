/**
 * ============================================================================
 * SLEEPYKOALA STUDIO — VIRTUAL OFFICE 3D CONFIGURATION
 * 
 * Shared Campus Facilities, Waypoint Network, and Procedural Room Generator.
 * ============================================================================
 */

import {
  SharedFacility3D,
  DynamicProjectRoom3D,
  ProjectCrewMember3D,
  Vector3Tuple,
  HumanAttire3D,
  CoreCrewRole,
  ObstacleBox3D,
} from '../types/virtualOffice3D';
import type { Project } from '../types/project';
import { CANONICAL_PROJECT_SEEDS } from './virtualOfficePresets';

/**
 * 3 Shared Facilities in Center & Amenities Wings
 */
export const SHARED_FACILITIES: SharedFacility3D[] = [
  {
    facilityId: 'reception',
    name: 'Lobi Utama & Resepsionis',
    centerPos: [0, 0, -24],
    bounds: { minX: -6.5, maxX: 6.5, minZ: -30, maxZ: -18 },
    waypoints: [
      [0, 0, -26],
      [-2.5, 0, -22],
      [2.5, 0, -22],
      [0, 0, -20],
    ],
  },
  {
    facilityId: 'collaboration_plaza',
    name: 'Collaboration Lounge & Sofa Diskusi',
    centerPos: [0, 0, 0],
    bounds: { minX: -6.5, maxX: 6.5, minZ: -6.5, maxZ: 6.5 },
    waypoints: [
      [-2.5, 0, -2.5],
      [2.5, 0, -2.5],
      [-2.5, 0, 2.5],
      [2.5, 0, 2.5],
      [0, 0, 0],
    ],
  },
  {
    facilityId: 'pantry_coffee_bar',
    name: 'Pantry Bersama & Coffee Bar',
    centerPos: [0, 0, 24],
    bounds: { minX: -6.5, maxX: 6.5, minZ: 18, maxZ: 30 },
    waypoints: [
      [-2.5, 0, 22],
      [2.5, 0, 22],
      [-2.5, 0, 26],
      [2.5, 0, 26],
    ],
  },
  {
    facilityId: 'sport_recreation',
    name: 'Zona Olahraga, Gym & Meja Biliar',
    centerPos: [0, 0, -12.5],
    bounds: { minX: -6.0, maxX: 6.0, minZ: -16.2, maxZ: -8.8 },
    waypoints: [
      [-2.4, 0, -13.6], // Billiard spot
      [1.5, 0, -13.1],  // Treadmill spot
      [3.3, 0, -11.9],  // Yoga exercise mat spot
      [4.2, 0, -13.6],  // Dumbbell rack spot
    ],
  },
  {
    facilityId: 'pool_terrace',
    name: 'Teras Kolam Renang & Sun Deck',
    centerPos: [0, 0, 12.5],
    bounds: { minX: -6.0, maxX: 6.0, minZ: 8.8, maxZ: 16.2 },
    waypoints: [
      [3.1, 0, 10.6],   // Sun Lounger 1
      [3.1, 0, 12.5],   // Sun Lounger 2
      [3.1, 0, 14.4],   // Sun Lounger 3
      [-4.2, 0, 12.5],  // Pool West Deck view
    ],
  },
];

/**
 * Common Walkway Corridor Waypoints (connecting west rooms, center, and east rooms)
 */
export const CAMPUS_CORRIDOR_WAYPOINTS: Vector3Tuple[] = [
  [-12, 0, -24],
  [-12, 0, 0],
  [-12, 0, 24],
  [-12, 0, 48],
  [0, 0, -24],
  [0, 0, 0],
  [0, 0, 24],
  [0, 0, 48],
  [12, 0, -24],
  [12, 0, 0],
  [12, 0, 24],
  [12, 0, 48],
];

/**
 * Pre-defined Stylized Human Attires for Roles
 */
export const ROLE_ATTIRES: Record<CoreCrewRole, HumanAttire3D> = {
  PLANNER: {
    skinTone: '#e0ac69',
    hairColor: '#2b1d14',
    hairStyle: 'short_neat',
    topType: 'shirt_tie',
    topColor: '#38bdf8', // Light blue oxford shirt
    accentColor: '#1e3a8a',
    pantsColor: '#d4b996',
    shoesColor: '#3b2f2f',
    accessory: 'lanyard_id',
  },
  DEVELOPER: {
    skinTone: '#fcd34d',
    hairColor: '#18181b',
    hairStyle: 'side_part',
    topType: 'polo_cardigan',
    topColor: '#f4f4f5', // White polo
    accentColor: '#3f3f46', // Charcoal cardigan
    pantsColor: '#1e293b',
    shoesColor: '#09090b',
    accessory: 'headphones',
  },
  TESTER: {
    skinTone: '#fed7aa',
    hairColor: '#7c2d12',
    hairStyle: 'curly_top',
    topType: 'blazer_casual',
    topColor: '#18181b',
    accentColor: '#14b8a6', // Sage green blazer
    pantsColor: '#334155',
    shoesColor: '#0f172a',
    accessory: 'glasses',
  },
  REVIEWER: {
    skinTone: '#d97706',
    hairColor: '#1c1917',
    hairStyle: 'bob_cut',
    topType: 'vest_formal',
    topColor: '#ffffff',
    accentColor: '#1e40af', // Navy vest
    pantsColor: '#1e293b',
    shoesColor: '#451a03',
    accessory: 'lanyard_id',
  },
  PUBLISHER: {
    skinTone: '#fde68a',
    hairColor: '#451a03',
    hairStyle: 'short_neat',
    topType: 'shirt_tie',
    topColor: '#f8fafc',
    accentColor: '#dc2626',
    pantsColor: '#0f172a',
    shoesColor: '#18181b',
    accessory: 'glasses',
  },
};

export const NATURAL_HAIR_COLORS = [
  '#18181b', // Jet Black
  '#271c19', // Espresso Dark Brown
  '#5c3d2e', // Chestnut Brown
  '#d99b26', // Golden Blonde
  '#8c3a1e', // Auburn Red-Brown
  '#71717a', // Silver / Platinum Gray
];

export const OFFICE_TOP_COLORS = [
  '#f8fafc', // Crisp White Oxford Shirt
  '#93c5fd', // Light Blue Business Shirt
  '#1e3a8a', // Deep Navy Cardigan / Blazer
  '#334155', // Charcoal Gray Blazer
  '#e2e8f0', // Minimalist Off-White Tee
  '#0f172a', // Midnight Black Turtleneck
  '#166534', // Forest Green Polo
  '#881337', // Burgundy Cardigan
  '#c29b68', // Camel Beige Sweater
  '#64748b', // Slate Gray Tech Hoodie
];

export const OFFICE_PANTS_COLORS = [
  '#d4b996', // Khaki Chinos
  '#1e293b', // Navy Slacks
  '#374151', // Charcoal Trousers
  '#0f172a', // Black Slacks
  '#475569', // Slate Gray Pants
  '#1e3a8a', // Dark Denim
];

export const OFFICE_SHOES_COLORS = [
  '#f1f5f9', // Clean White Sneakers
  '#451a03', // Classic Brown Leather Loafers
  '#111827', // Black Oxford Shoes
  '#78350f', // Tan Dress Shoes
];

export const PERSONAL_SPACE_RADIUS = 0.9;
export const PERSONAL_COLLISION_DISTANCE = 1.15;

/**
 * Build safe multi-hop corridor routes between rooms and shared campus facilities
 * to guarantee crew NEVER step onto unpaved edges, void, or collide with exterior walls.
 * Uses the open Campus Highway Network:
 * - West Highway Corridor: X = -10.5m (open from Z = -30 to +30)
 * - East Highway Corridor: X = +10.5m (open from Z = -30 to +30)
 * - North Crossway: Z = -15.0m (connecting West & East highways to Reception South Entrance at [0, 0, -18])
 * - South Crossway: Z = +15.0m (connecting West & East highways to Pantry North Entrance at [0, 0, 18])
 * - Center Crossway: Z = 0.0m (connecting to Collaboration Lounge West & East doors at X = ±6.5)
 */
export function buildCorridorRoute(
  startPos: Vector3Tuple,
  destPos: Vector3Tuple,
  room?: DynamicProjectRoom3D
): Vector3Tuple[] {
  const dx = destPos[0] - startPos[0];
  const dz = destPos[2] - startPos[2];
  const dist = Math.sqrt(dx * dx + dz * dz);
  if (!room || dist < 0.5) {
    return [[destPos[0], 0, destPos[2]]];
  }

  const [cx, , cz] = room.centerPos;
  const isWest = room.wing === 'west';
  // Doorway is on the corridor wall side (inner edge of the room)
  const insideDoorX = isWest ? cx + 7.5 : cx - 7.5;
  const outsideDoorX = isWest ? cx + 9.5 : cx - 9.5;
  const highwayX = isWest ? -10.5 : 10.5;

  const isInsideRoom = isWest ? startPos[0] < cx + 7.8 : startPos[0] > cx - 7.8;
  const isDestInsideRoom = (isWest ? destPos[0] < cx + 7.8 : destPos[0] > cx - 7.8) &&
    Math.abs(destPos[2] - cz) < 6.5;

  // Directional pedestrian lane assignment along connector walkway
  const connectorZ_outbound = isWest ? cz - 0.45 : cz + 0.45;
  const connectorZ_inbound = isWest ? cz + 0.45 : cz - 0.45;

  const route: Vector3Tuple[] = [];

  // Helper: Safe departure waypoint from workstation chair into room clear central aisle (cz)
  const isAtDeskRow = Math.abs(startPos[2] - cz) > 1.0;
  const pushDepartureFromDesk = () => {
    // Back row (z < cz): chair is already in central aisle side -> step directly into cz
    if (startPos[2] < cz) {
      route.push([startPos[0], 0, cz]);
      return;
    }
    // Front row (z > cz + 2): step behind chair -> center open column cx -> cz (never crosses desk tabletop!)
    if (startPos[2] > cz + 2.0 && Math.abs(startPos[0] - cx) > 1.0) {
      const rearZ = Math.min(cz + 4.3, startPos[2] + 0.65);
      route.push([startPos[0], 0, rearZ]);
      route.push([cx, 0, rearZ]);
    }
    route.push([cx, 0, cz]);
  };
  const pushArrivalToRoomTarget = () => {
    // Back row or central targets: approach straight from cz
    if (destPos[2] <= cz + 2.0) {
      if (Math.abs(destPos[0] - cx) > 1.0) {
        route.push([destPos[0], 0, cz]);
      }
      route.push([destPos[0], 0, destPos[2]]);
      return;
    }
    // Front row chairs (z > cz + 2): walk down clear center column cx -> behind chair -> step into chair
    const rearZ = Math.min(cz + 4.3, destPos[2] + 0.65);
    route.push([cx, 0, rearZ]);
    if (Math.abs(destPos[0] - cx) > 1.0) {
      route.push([destPos[0], 0, rearZ]);
    }
    route.push([destPos[0], 0, destPos[2]]);
  };

  // Facility detection
  const isDestPantry = destPos[2] >= 17.0 && Math.abs(destPos[0]) <= 6.5;
  const isDestReception = destPos[2] <= -17.0 && Math.abs(destPos[0]) <= 6.5;
  const isDestSport = destPos[2] < -7.5 && destPos[2] > -17.0 && Math.abs(destPos[0]) <= 6.2;
  const isDestPool = destPos[2] > 7.5 && destPos[2] < 17.0 && Math.abs(destPos[0]) <= 6.2;
  const isDestLounge = Math.abs(destPos[0]) <= 6.5 && Math.abs(destPos[2]) <= 6.5;

  const isStartPantry = startPos[2] >= 17.0 && Math.abs(startPos[0]) <= 6.5;
  const isStartReception = startPos[2] <= -17.0 && Math.abs(startPos[0]) <= 6.5;
  const isStartSport = startPos[2] < -7.5 && startPos[2] > -17.0 && Math.abs(startPos[0]) <= 6.2;
  const isStartPool = startPos[2] > 7.5 && startPos[2] < 17.0 && Math.abs(startPos[0]) <= 6.2;
  const isStartLounge = Math.abs(startPos[0]) <= 6.5 && Math.abs(startPos[2]) <= 6.5;

  // CASE 1: Navigating entirely inside the same room (e.g. from desk to whiteboard, or returning to chair)
  if (isInsideRoom && isDestInsideRoom) {
    if (isAtDeskRow) {
      pushDepartureFromDesk();
    }
    route.push([cx, 0, cz]);
    pushArrivalToRoomTarget();
    return route;
  }

  // CASE 2: Leaving room towards common facilities (Lounge, Pantry, Reception, or Campus Highway)
  if (isInsideRoom) {
    // 1. Step safely out of desk into room central aisle
    if (isAtDeskRow) {
      pushDepartureFromDesk();
    }
    // 2. Move to room center nexus
    route.push([cx, 0, cz]);
    // 3. Move to inside doorway
    route.push([insideDoorX, 0, connectorZ_outbound]);
    // 4. Step outside door onto connector walkway
    route.push([outsideDoorX, 0, connectorZ_outbound]);
    // 5. Merge onto Highway Corridor (X = ±10.5)
    route.push([highwayX, 0, connectorZ_outbound]);

    // Destination routing via Campus Highway Network:
    if (isDestPantry) {
      // Highway -> South Crossway (Z = 15) -> Pantry North Entrance (Z = 18) -> Inside Pantry
      route.push([highwayX, 0, 15.0]);
      route.push([0, 0, 15.0]);
      route.push([0, 0, 18.0]);
      route.push([destPos[0], 0, destPos[2]]);
      return route;
    }

    if (isDestReception) {
      // Highway -> North Crossway (Z = -15) -> Reception South Entrance (Z = -18) -> Inside Reception
      route.push([highwayX, 0, -15.0]);
      route.push([0, 0, -15.0]);
      route.push([0, 0, -18.0]);
      route.push([destPos[0], 0, destPos[2]]);
      return route;
    }

    if (isDestLounge) {
      // Highway -> Lounge Door (Z = 0, X = ±6.5) -> Inside Lounge
      route.push([highwayX, 0, 0.0]);
      route.push([isWest ? -6.5 : 6.5, 0, 0.0]);
      route.push([isWest ? -3.0 : 3.0, 0, 0.0]);
      route.push([destPos[0], 0, destPos[2]]);
      return route;
    }

    if (isDestSport) {
      // Highway -> Sport & Recreation Deck (Z = -12.5, open West/East approach around side rails)
      route.push([highwayX, 0, -9.2]);
      route.push([isWest ? -5.0 : 5.0, 0, -9.2]);
      route.push([destPos[0], 0, destPos[2]]);
      return route;
    }

    if (isDestPool) {
      // Highway -> Pool Deck Terrace (Z = +12.5)
      route.push([highwayX, 0, 9.2]);
      route.push([destPos[0] >= 0 ? 4.8 : -4.8, 0, 9.2]);
      route.push([destPos[0], 0, destPos[2]]);
      return route;
    }

    // Generic campus corridor navigation
    route.push([highwayX, 0, destPos[2]]);
    route.push([destPos[0], 0, destPos[2]]);
    return route;
  }

  // CASE 3: Returning from outside facility back into room
  // 1. Exit shared facility safely onto Highway Network
  if (isStartPantry) {
    // Exit Pantry via North entrance (Z = 18) -> South Crossway (Z = 15) -> Highway
    route.push([0, 0, 18.0]);
    route.push([0, 0, 15.0]);
    route.push([highwayX, 0, 15.0]);
  } else if (isStartReception) {
    // Exit Reception via South entrance (Z = -18) -> North Crossway (Z = -15) -> Highway
    route.push([0, 0, -18.0]);
    route.push([0, 0, -15.0]);
    route.push([highwayX, 0, -15.0]);
  } else if (isStartLounge) {
    // Exit Lounge via West or East door -> Highway
    route.push([isWest ? -6.5 : 6.5, 0, 0.0]);
    route.push([highwayX, 0, 0.0]);
  } else if (isStartSport) {
    route.push([isWest ? -5.0 : 5.0, 0, -9.2]);
    route.push([highwayX, 0, -9.2]);
  } else if (isStartPool) {
    route.push([startPos[0] >= 0 ? 4.8 : -4.8, 0, 9.2]);
    route.push([highwayX, 0, 9.2]);
  } else {
    // From generic campus position, route via start wing highway and safe crossway if switching wings
    const startHighwayX = startPos[0] < 0 ? -10.5 : 10.5;
    route.push([startHighwayX, 0, startPos[2]]);
    if (Math.sign(startHighwayX) !== Math.sign(highwayX)) {
      const safeCrosswayZ = startPos[2] < 0 ? -15.0 : 15.0;
      route.push([startHighwayX, 0, safeCrosswayZ]);
      route.push([highwayX, 0, safeCrosswayZ]);
    }
  }

  // 2. Walk along Highway Corridor to room connector row Z
  route.push([highwayX, 0, connectorZ_inbound]);
  // 3. Move along connector walkway to outside doorway
  route.push([outsideDoorX, 0, connectorZ_inbound]);
  // 4. Step through doorway into room
  route.push([insideDoorX, 0, connectorZ_inbound]);
  // 5. Move to room center nexus
  route.push([cx, 0, cz]);
  // 6-7. Approach chair cleanly (behind chair for front row, direct for back row)
  pushArrivalToRoomTarget();

  // Deduplicate consecutive identical waypoints
  return route.filter((pt, idx) => {
    if (idx === 0) return true;
    const prev = route[idx - 1];
    return Math.hypot(pt[0] - prev[0], pt[2] - prev[2]) >= 0.05;
  });
}

/**
 * Generate in-room wander destinations for autonomous crew activities
 */
export function getInRoomWanderTargets(room: DynamicProjectRoom3D): Vector3Tuple[] {
  const [cx, , cz] = room.centerPos;
  return [
    [cx - 4.5, 0, cz + 1.2], // near side prop / sofa
    [cx + 4.5, 0, cz + 1.2], // near arcade / showcase
    [cx, 0, cz],             // room center meeting zone
    [cx - 2.0, 0, cz + 3.8], // front left near corridor entry
    [cx + 2.0, 0, cz + 3.8], // front right near corridor entry
    [cx, 0, cz - 3.8],       // near back wall kanban / display
  ];
}

/**
 * Generate 3D Obstacle Bounding Boxes for Workstations, Walls, and Lounge to prevent clipping
 */
export function generateCampusObstacles(
  rooms: DynamicProjectRoom3D[],
  crew: ProjectCrewMember3D[]
): ObstacleBox3D[] {
  const obstacles: ObstacleBox3D[] = [];

  // 1. Workstations:
  //    a) desk_table_<id>: ALWAYS SOLID tabletop collider so nobody (not even the owner) walks through desks!
  //    b) desk_<id>: Personal chair-protection box around seatedPos (excludes owner only so others never walk onto occupied chair)
  crew.forEach((c) => {
    const [hx, , hz] = c.homeDeskPos;
    obstacles.push({
      id: `desk_table_${c.id}`,
      minX: hx - 1.05,
      maxX: hx + 1.05,
      minZ: hz - 0.54,
      maxZ: hz + 0.34, // Clearance = 0.78 - 0.34 = 0.44m > 0.40m agent radius
    });
    obstacles.push({
      id: `desk_${c.id}`,
      minX: hx - 1.25,
      maxX: hx + 1.25,
      minZ: hz - 0.70,
      maxZ: hz + 1.15,
    });
  });

  // Sport & Pool Zone Obstacles (keep billiard table, treadmill, dumbbells, and pool basin solid!)
  obstacles.push({ id: 'sport_billiard_table', minX: -3.65, maxX: -1.15, minZ: -13.20, maxZ: -11.80 });
  obstacles.push({ id: 'sport_treadmill', minX: 1.05, maxX: 1.95, minZ: -15.0, maxZ: -13.3 });
  obstacles.push({ id: 'pool_water_basin', minX: -3.05, maxX: 1.45, minZ: 10.65, maxZ: 14.35 });

  // 2. Room Back, Front, and Outer Walls (with doorway opening at center Z)
  rooms.forEach((r) => {
    const [cx, , cz] = r.centerPos;
    // Back wall
    obstacles.push({
      id: `wall_back_${r.roomId}`,
      minX: r.bounds.minX,
      maxX: r.bounds.maxX,
      minZ: r.bounds.minZ - 0.3,
      maxZ: r.bounds.minZ + 0.3,
    });
    // Front wall
    obstacles.push({
      id: `wall_front_${r.roomId}`,
      minX: r.bounds.minX,
      maxX: r.bounds.maxX,
      minZ: r.bounds.maxZ - 0.3,
      maxZ: r.bounds.maxZ + 0.3,
    });

    // Outer side wall
    if (r.wing === 'west') {
      obstacles.push({
        id: `wall_west_${r.roomId}`,
        minX: r.bounds.minX - 0.3,
        maxX: r.bounds.minX + 0.3,
        minZ: r.bounds.minZ,
        maxZ: r.bounds.maxZ,
      });
    } else {
      obstacles.push({
        id: `wall_east_${r.roomId}`,
        minX: r.bounds.maxX - 0.3,
        maxX: r.bounds.maxX + 0.3,
        minZ: r.bounds.minZ,
        maxZ: r.bounds.maxZ,
      });
    }

    // Inner corridor wall with doorway opening at cz - 1.8 to cz + 1.8
    const doorX = r.wing === 'west' ? r.bounds.maxX : r.bounds.minX;
    obstacles.push({
      id: `wall_inner_n_${r.roomId}`,
      minX: doorX - 0.3,
      maxX: doorX + 0.3,
      minZ: r.bounds.minZ,
      maxZ: cz - 1.8,
    });
    obstacles.push({
      id: `wall_inner_s_${r.roomId}`,
      minX: doorX - 0.3,
      maxX: doorX + 0.3,
      minZ: cz + 1.8,
      maxZ: r.bounds.maxZ,
    });

    // In-room Furniture Obstacles:
    // Bookcase / Credenza (back left)
    obstacles.push({
      id: `bookcase_${r.roomId}`,
      minX: cx - 6.5,
      maxX: cx - 4.5,
      minZ: cz - 5.8,
      maxZ: cz - 4.2,
    });
    // Kanban Board / Whiteboard (back right)
    obstacles.push({
      id: `kanban_${r.roomId}`,
      minX: cx + 4.5,
      maxX: cx + 6.5,
      minZ: cz - 5.8,
      maxZ: cz - 4.2,
    });
    // Water Dispenser / Cooler (front left)
    obstacles.push({
      id: `cooler_${r.roomId}`,
      minX: cx - 7.2,
      maxX: cx - 5.8,
      minZ: cz + 3.8,
      maxZ: cz + 5.2,
    });
  });

  // 3. Central Collaboration Lounge Glass Partition Walls (bounds: minX: -6.5, maxX: 6.5, minZ: -6.5, maxZ: 6.5)
  // North wall with door opening at x: -1.8 to 1.8
  obstacles.push({ id: 'lounge_wall_n1', minX: -6.5, maxX: -1.8, minZ: -6.7, maxZ: -6.3 });
  obstacles.push({ id: 'lounge_wall_n2', minX: 1.8, maxX: 6.5, minZ: -6.7, maxZ: -6.3 });
  // South wall with door opening at x: -1.8 to 1.8
  obstacles.push({ id: 'lounge_wall_s1', minX: -6.5, maxX: -1.8, minZ: 6.3, maxZ: 6.7 });
  obstacles.push({ id: 'lounge_wall_s2', minX: 1.8, maxX: 6.5, minZ: 6.3, maxZ: 6.7 });
  // West wall with door opening at z: -1.8 to 1.8
  obstacles.push({ id: 'lounge_wall_w1', minX: -6.7, maxX: -6.3, minZ: -6.5, maxZ: -1.8 });
  obstacles.push({ id: 'lounge_wall_w2', minX: -6.7, maxX: -6.3, minZ: 1.8, maxZ: 6.5 });
  // East wall with door opening at z: -1.8 to 1.8
  obstacles.push({ id: 'lounge_wall_e1', minX: 6.3, maxX: 6.7, minZ: -6.5, maxZ: -1.8 });
  obstacles.push({ id: 'lounge_wall_e2', minX: 6.3, maxX: 6.7, minZ: 1.8, maxZ: 6.5 });

  // Lounge Furniture Obstacles:
  // Coffee Table in center
  obstacles.push({ id: 'lounge_coffee_table', minX: -1.1, maxX: 1.1, minZ: -0.8, maxZ: 0.8 });
  // Sofas (North & South)
  obstacles.push({ id: 'lounge_sofa_n', minX: -1.8, maxX: 1.8, minZ: -3.5, maxZ: -1.7 });
  obstacles.push({ id: 'lounge_sofa_s', minX: -1.8, maxX: 1.8, minZ: 1.7, maxZ: 3.5 });
  // Armchairs (West & East)
  obstacles.push({ id: 'lounge_chair_w', minX: -3.4, maxX: -1.6, minZ: -0.9, maxZ: 0.9 });
  obstacles.push({ id: 'lounge_chair_e', minX: 1.6, maxX: 3.4, minZ: -0.9, maxZ: 0.9 });
  // TV unit (North wall)
  obstacles.push({ id: 'lounge_tv_unit', minX: -1.5, maxX: 1.5, minZ: -5.7, maxZ: -4.7 });

  // 4. Pantry Furniture & Enclosure Walls (center: [0, 0, 24])
  obstacles.push({ id: 'pantry_wall_back', minX: -6.5, maxX: 6.5, minZ: 29.7, maxZ: 30.3 });
  obstacles.push({ id: 'pantry_wall_west', minX: -6.7, maxX: -6.3, minZ: 18.0, maxZ: 30.0 });
  obstacles.push({ id: 'pantry_wall_east', minX: 6.3, maxX: 6.7, minZ: 18.0, maxZ: 30.0 });
  obstacles.push({ id: 'pantry_counter_straight', minX: -3.6, maxX: -0.4, minZ: 23.2, maxZ: 24.8 });
  obstacles.push({ id: 'pantry_counter_sink', minX: 0.4, maxX: 3.6, minZ: 23.2, maxZ: 24.8 });
  obstacles.push({ id: 'pantry_table_round', minX: -1.4, maxX: 1.4, minZ: 18.6, maxZ: 21.4 });

  // 5. Reception Furniture & Enclosure Walls (center: [0, 0, -24])
  obstacles.push({ id: 'reception_wall_back', minX: -6.5, maxX: 6.5, minZ: -30.3, maxZ: -29.7 });
  obstacles.push({ id: 'reception_wall_west', minX: -6.7, maxX: -6.3, minZ: -30.0, maxZ: -18.0 });
  obstacles.push({ id: 'reception_wall_east', minX: 6.3, maxX: 6.7, minZ: -30.0, maxZ: -18.0 });
  obstacles.push({ id: 'reception_front_desk', minX: -2.4, maxX: 2.4, minZ: -25.8, maxZ: -24.2 });
  obstacles.push({ id: 'reception_signboard', minX: -2.8, maxX: 2.8, minZ: -28.8, maxZ: -28.2 });

  return obstacles;
}

const CANONICAL_NAMES: Record<CoreCrewRole, string[]> = {
  PLANNER: ['Budi', 'Dimas', 'Adit', 'Fajar', 'Surya', 'Rama', 'Gilang', 'Bayu'],
  DEVELOPER: ['Reza', 'Rian', 'Fauzan', 'Taufik', 'Iqbal', 'Farhan', 'Hendra', 'Eko'],
  TESTER: ['Kevin', 'Riko', 'Andre', 'Bagas', 'Doni', 'Wisnu', 'Daffa', 'Yogi'],
  REVIEWER: ['Dewi', 'Siti', 'Maya', 'Nadia', 'Rina', 'Putri', 'Tania', 'Ayu'],
  PUBLISHER: ['Hartono', 'Gunawan', 'Wijaya', 'Salim', 'Kusuma', 'Santoso', 'Pratama', 'Wibowo'],
};

const DESK_ITEMS: Record<CoreCrewRole, string> = {
  PLANNER: 'Dual 4K Roadmap Display',
  DEVELOPER: 'IDE & Local Test Array',
  TESTER: 'Android Test Dock & Biometrics',
  REVIEWER: 'Code Quality & Privacy Checklist',
  PUBLISHER: 'Google Play Console Dashboard',
};

/**
 * Calculates coordinates for procedural room placement.
 * Even indices placed on West Wing (x < 0), Odd indices placed on East Wing (x > 0).
 */
export function calculateRoomCoordinates(index: number): {
  wing: 'west' | 'east';
  centerPos: Vector3Tuple;
  bounds: { minX: number; maxX: number; minZ: number; maxZ: number };
  cameraFocusPos: Vector3Tuple;
} {
  const isWest = index % 2 === 0;
  const row = Math.floor(index / 2);
  const x = isWest ? -22 : 22;
  const z = -24 + row * 24;

  return {
    wing: isWest ? 'west' : 'east',
    centerPos: [x, 0, z],
    bounds: {
      minX: x - 8,
      maxX: x + 8,
      minZ: z - 6.5,
      maxZ: z + 6.5,
    },
    cameraFocusPos: [x, 0, z],
  };
}

/**
 * Generate dynamic rooms and their 5 assigned human crew members
 * based on ANY list of projects (from projects.json or CMS).
 */
export function provisionProcedural3DCampus(projects?: readonly Project[] | Project[]): {
  rooms: DynamicProjectRoom3D[];
  crew: ProjectCrewMember3D[];
} {
  const effectiveProjects = (projects && projects.length > 0) ? projects : (CANONICAL_PROJECT_SEEDS as unknown as Project[]);
  const rooms: DynamicProjectRoom3D[] = [];
  const crew: ProjectCrewMember3D[] = [];

  const roles: CoreCrewRole[] = ['PLANNER', 'DEVELOPER', 'TESTER', 'REVIEWER', 'PUBLISHER'];

  effectiveProjects.forEach((proj, pIndex) => {
    const { wing, centerPos, bounds, cameraFocusPos } = calculateRoomCoordinates(pIndex);
    const assignedCrewIds: string[] = [];

    // 5 Desks layout inside room: 3 along back wall, 2 in front (generously spaced)
    const deskOffsets: Array<[number, number]> = [
      [-4.5, -2.5], // Desk 0: Planner
      [0.0, -2.5],  // Desk 1: Developer
      [4.5, -2.5],  // Desk 2: Tester
      [-3.0, 2.5],  // Desk 3: Reviewer
      [3.0, 2.5],   // Desk 4: Publisher
    ];

    roles.forEach((role, rIndex) => {
      const crewId = `crew_${proj.id}_${role.toLowerCase()}`;
      assignedCrewIds.push(crewId);

      const [offX, offZ] = deskOffsets[rIndex];
      const homeDeskPos: Vector3Tuple = [
        centerPos[0] + offX,
        0,
        centerPos[2] + offZ,
      ];

      // Seated position on the chair behind the desk (chair center Z = +0.78m, cushion Y = 0.45m)
      const seatedPos: Vector3Tuple = [
        centerPos[0] + offX,
        0,
        centerPos[2] + offZ + 0.78,
      ];

      const namesPool = CANONICAL_NAMES[role];
      const name = namesPool[pIndex % namesPool.length];

      // Assign diverse natural hair color and office clothing to each individual crew member
      const hairColor = NATURAL_HAIR_COLORS[(pIndex * 5 + rIndex) % NATURAL_HAIR_COLORS.length];
      const topColor = OFFICE_TOP_COLORS[(pIndex * 2 + rIndex) % OFFICE_TOP_COLORS.length];
      const pantsColor = OFFICE_PANTS_COLORS[(pIndex + rIndex) % OFFICE_PANTS_COLORS.length];
      const shoesColor = OFFICE_SHOES_COLORS[(pIndex * 3 + rIndex) % OFFICE_SHOES_COLORS.length];

      const customAttire: HumanAttire3D = {
        ...ROLE_ATTIRES[role],
        hairColor,
        topColor,
        pantsColor,
        shoesColor,
      };

      crew.push({
        id: crewId,
        projectId: proj.id,
        projectSlug: proj.slug,
        projectName: proj.name,
        name,
        displayName: `${name} (${role})`,
        role,
        attire: customAttire,
        deskIndex: rIndex,
        homeDeskPos,
        seatedPos: [...seatedPos],
        currentPos: [...seatedPos],
        targetPos: null,
        pathQueue: [],
        facingAngleY: Math.PI, // Facing forward towards desk and laptop
        currentState: 'WORKING_AT_DESK',
        speed: 2.2,
        deskItem: DESK_ITEMS[role],
        currentActivityLog: `Bekerja pada modul ${proj.name}`,
        isSleeping: false,
        speedBuffUntil: 0,
        activeChatBubble: null,
      });
    });

    rooms.push({
      roomId: `room_${proj.id}`,
      projectId: proj.id,
      projectSlug: proj.slug,
      projectName: proj.name,
      category: proj.category,
      status: proj.status,
      roomIndex: pIndex,
      wing,
      centerPos,
      bounds,
      cameraFocusPos,
      cameraFocusZoom: 2.4,
      assignedCrewIds,
    });
  });

  return { rooms, crew };
}

/**
 * Seed an expressive, immediately-alive opening campus snapshot for live WebGL preview
 * (~60% seated typing at desks, ~40% actively exercising, playing billiard, chatting in lounge,
 * relaxing at pool terrace, or grabbing espresso at the cafe bar).
 */
export function seedInitialLivingCampusDistribution(
  crew: ProjectCrewMember3D[],
  rooms: DynamicProjectRoom3D[]
): ProjectCrewMember3D[] {
  const result = crew.map((c) => ({ ...c, currentPos: [...c.currentPos] as Vector3Tuple }));
  const loungeSeats: Array<{ pos: Vector3Tuple; facing: number }> = [
    { pos: [-0.75, 0, -2.55], facing: 0 },
    { pos: [0.75, 0, 2.55], facing: Math.PI },
    { pos: [-2.45, 0, 0], facing: Math.PI / 2 },
    { pos: [2.45, 0, 0], facing: -Math.PI / 2 },
  ];
  const sportSlots: Array<{ pos: Vector3Tuple; facing: number; state: 'PLAYING_BILLIARD' | 'EXERCISING'; msg: string }> = [
    { pos: [-2.4, 0, -13.65], facing: 0, state: 'PLAYING_BILLIARD', msg: 'Bermain biliar santai setelah sprint selesai.' },
    { pos: [1.5, 0, -13.05], facing: Math.PI, state: 'EXERCISING', msg: 'Berolahraga joging di treadmill Gym.' },
    { pos: [3.3, 0, -11.9], facing: 0, state: 'EXERCISING', msg: 'Latihan peregangan & kekuatan di matras Gym.' },
  ];
  const poolSlots: Array<{ pos: Vector3Tuple; facing: number; msg: string }> = [
    { pos: [3.1, 0, 10.6], facing: -Math.PI / 2, msg: 'Bersantai menikmati udara segar di Pool Terrace.' },
    { pos: [3.1, 0, 12.5], facing: -Math.PI / 2, msg: 'Istirahat sejenak di kursi santai kolam renang.' },
  ];

  let loungeIdx = 0;
  let sportIdx = 0;
  let poolIdx = 0;
  let sleeperPlaced = false;
  const now = Date.now();

  rooms.forEach((room, rIdx) => {
    const roomCrew = result.filter((c) => c.projectId === room.projectId);
    // Desk indices 0, 1, 2 (3 of 5 = 60%) remain seated at desks; indices 3 & 4 populate live zones
    if (roomCrew[0] && !sleeperPlaced) {
      // One realistic snoozer at desk 0 so /bangunkan has an immediate sleepy candidate
      roomCrew[0].currentState = 'SLEEPING';
      roomCrew[0].isSleeping = true;
      roomCrew[0].currentActivityLog = 'Tertidur sejenak menunggu proses build...';
      sleeperPlaced = true;
    }

    const activeRestA = roomCrew[3];
    const activeRestB = roomCrew[4];

    if (activeRestA) {
      if (loungeIdx < loungeSeats.length) {
        const seat = loungeSeats[loungeIdx++];
        activeRestA.currentPos = [...seat.pos];
        activeRestA.facingAngleY = seat.facing;
        activeRestA.currentState = 'AT_LOUNGE';
        activeRestA.activityHoldUntil = now + 20000;
        activeRestA.currentActivityLog = 'Duduk di Sofa Lounge & berdiskusi santai dengan tim.';
      } else if (poolIdx < poolSlots.length) {
        const ps = poolSlots[poolIdx++];
        activeRestA.currentPos = [...ps.pos];
        activeRestA.facingAngleY = ps.facing;
        activeRestA.currentState = 'POOL_RELAXING';
        activeRestA.activityHoldUntil = now + 22000;
        activeRestA.currentActivityLog = ps.msg;
      }
    }

    if (activeRestB) {
      if (sportIdx < sportSlots.length) {
        const sp = sportSlots[sportIdx++];
        activeRestB.currentPos = [...sp.pos];
        activeRestB.facingAngleY = sp.facing;
        activeRestB.currentState = sp.state;
        activeRestB.activityHoldUntil = now + 22000;
        activeRestB.currentActivityLog = sp.msg;
      } else if (rIdx % 2 === 0) {
        activeRestB.currentPos = [-1.4 + (rIdx % 3) * 1.4, 0, 23.4];
        activeRestB.facingAngleY = 0;
        activeRestB.currentState = 'AT_PANTRY';
        activeRestB.activityHoldUntil = now + 18000;
        activeRestB.currentActivityLog = 'Menikmati espresso hangat di Artisan Cafe Bar.';
      } else {
        activeRestB.currentPos = [room.centerPos[0] + 1.2, 0, room.centerPos[2] + 0.4];
        activeRestB.facingAngleY = Math.PI / 2;
        activeRestB.currentState = 'CHATTING';
        activeRestB.activityHoldUntil = now + 15000;
        activeRestB.currentActivityLog = `Berdiskusi hangat di ruang ${room.projectName}.`;
      }
    }
  });

  // Pair Lounge Sofa buddies so they face/chat with each other
  const loungeBuddies = result.filter((c) => c.currentState === 'AT_LOUNGE');
  if (loungeBuddies.length >= 2) {
    loungeBuddies[0].chatPartnerId = loungeBuddies[1].id;
    loungeBuddies[1].chatPartnerId = loungeBuddies[0].id;
  }

  return result;
}
