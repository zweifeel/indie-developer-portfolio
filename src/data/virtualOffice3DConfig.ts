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

export interface FacilitySeatSlot {
  pos: Vector3Tuple;
  approachPos: Vector3Tuple;
  facingAngleY: number;
  state: 'AT_LOUNGE' | 'POOL_RELAXING' | 'PLAYING_BILLIARD' | 'EXERCISING';
  logMsg: string;
  logMsgEn?: string;
}

export function getFacilitySlotLog(slot: FacilitySeatSlot, lang: 'id' | 'en' = 'id'): string {
  return lang === 'en' ? slot.logMsgEn || slot.logMsg : slot.logMsg;
}

export const LOUNGE_SEAT_SLOTS: FacilitySeatSlot[] = [
  {
    pos: [-0.95, 0, -2.36],
    approachPos: [-0.95, 0, -1.38],
    facingAngleY: 0,
    state: 'AT_LOUNGE',
    logMsg: 'Duduk di Sofa Lounge & berdiskusi santai dengan tim.',
    logMsgEn: 'Relaxing on the Lounge sofa and chatting with the team.',
  },
  {
    pos: [0.95, 0, -2.36],
    approachPos: [0.95, 0, -1.38],
    facingAngleY: 0,
    state: 'AT_LOUNGE',
    logMsg: 'Duduk di Sofa Lounge & berdiskusi santai dengan tim.',
    logMsgEn: 'Relaxing on the Lounge sofa and chatting with the team.',
  },
  {
    pos: [-0.95, 0, 2.36],
    approachPos: [-0.95, 0, 1.38],
    facingAngleY: Math.PI,
    state: 'AT_LOUNGE',
    logMsg: 'Duduk di Sofa Lounge & berdiskusi santai dengan tim.',
    logMsgEn: 'Relaxing on the Lounge sofa and chatting with the team.',
  },
  {
    pos: [0.95, 0, 2.36],
    approachPos: [0.95, 0, 1.38],
    facingAngleY: Math.PI,
    state: 'AT_LOUNGE',
    logMsg: 'Duduk di Sofa Lounge & berdiskusi santai dengan tim.',
    logMsgEn: 'Relaxing on the Lounge sofa and chatting with the team.',
  },
  {
    pos: [-2.28, 0, 0],
    approachPos: [-1.42, 0, 0],
    facingAngleY: Math.PI / 2,
    state: 'AT_LOUNGE',
    logMsg: 'Duduk santai di Armchair Lounge bersama rekan tim.',
    logMsgEn: 'Seated comfortably in a Lounge armchair with teammates.',
  },
  {
    pos: [2.28, 0, 0],
    approachPos: [1.42, 0, 0],
    facingAngleY: -Math.PI / 2,
    state: 'AT_LOUNGE',
    logMsg: 'Duduk santai di Armchair Lounge bersama rekan tim.',
    logMsgEn: 'Seated comfortably in a Lounge armchair with teammates.',
  },
];

export const SPORT_ACTIVITY_SLOTS: FacilitySeatSlot[] = [
  {
    pos: [-2.4, 0, -13.68],
    approachPos: [-2.4, 0, -13.75],
    facingAngleY: 0,
    state: 'PLAYING_BILLIARD',
    logMsg: 'Bermain biliar santai setelah sprint selesai.',
    logMsgEn: 'Playing a casual game of pool after finishing a sprint.',
  },
  {
    pos: [1.5, 0, -14.02],
    approachPos: [1.5, 0, -12.95],
    facingAngleY: Math.PI,
    state: 'EXERCISING',
    logMsg: 'Berolahraga joging di treadmill Gym.',
    logMsgEn: 'Jogging steadily on the Gym treadmill.',
  },
  {
    pos: [3.3, 0, -11.9],
    approachPos: [3.3, 0, -11.9],
    facingAngleY: 0,
    state: 'EXERCISING',
    logMsg: 'Latihan peregangan & kekuatan di matras Gym.',
    logMsgEn: 'Doing stretching & core workout on the Gym mat.',
  },
];

export const POOL_ACTIVITY_SLOTS: FacilitySeatSlot[] = [
  {
    pos: [3.22, 0, 10.6],
    approachPos: [1.96, 0, 10.6],
    facingAngleY: -Math.PI / 2,
    state: 'POOL_RELAXING',
    logMsg: 'Bersantai menikmati udara segar di Pool Terrace.',
    logMsgEn: 'Unwinding on a lounger at the sunlit Pool Terrace.',
  },
  {
    pos: [3.22, 0, 12.5],
    approachPos: [1.96, 0, 12.5],
    facingAngleY: -Math.PI / 2,
    state: 'POOL_RELAXING',
    logMsg: 'Istirahat sejenak di kursi santai kolam renang.',
    logMsgEn: 'Taking a short break on a poolside sunbed.',
  },
  {
    pos: [3.22, 0, 14.4],
    approachPos: [1.96, 0, 14.4],
    facingAngleY: -Math.PI / 2,
    state: 'POOL_RELAXING',
    logMsg: 'Menikmati angin sore di tepi kolam renang.',
    logMsgEn: 'Enjoying the evening breeze beside the studio pool.',
  },
];

/**
 * 5 Shared Facilities in Center & Amenities Wings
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
    waypoints: LOUNGE_SEAT_SLOTS.map((slot) => slot.approachPos),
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
    waypoints: SPORT_ACTIVITY_SLOTS.map((slot) => slot.approachPos),
  },
  {
    facilityId: 'pool_terrace',
    name: 'Teras Kolam Renang & Sun Deck',
    centerPos: [0, 0, 12.5],
    bounds: { minX: -6.0, maxX: 6.0, minZ: 8.8, maxZ: 16.2 },
    waypoints: POOL_ACTIVITY_SLOTS.map((slot) => slot.approachPos),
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
export function resolveWalkableStandOffPoint(pos: Vector3Tuple): Vector3Tuple | null {
  // Pool loungers (X > 2.2 in Pool Terrace Z [8.8..16.2]) -> step onto open teak aisle at X = 1.96
  if (pos[2] >= 8.8 && pos[2] <= 16.2 && pos[0] > 2.2) {
    return [1.96, 0, pos[2]];
  }
  // Gym Treadmill standing on running belt (X [0.8..2.2], Z [-15.2..-13.2]) -> step south to [-12.95]
  if (pos[0] >= 0.8 && pos[0] <= 2.2 && pos[2] >= -15.2 && pos[2] <= -13.2) {
    return [1.5, 0, -12.95];
  }
  // Lounge North / South sofas & Armchairs -> step into clear rug aisle before routing!
  if (Math.abs(pos[0]) <= 3.6 && Math.abs(pos[2]) <= 3.6) {
    if (pos[2] < -1.8) return [pos[0], 0, -1.38];
    if (pos[2] > 1.8) return [pos[0], 0, 1.38];
    if (pos[0] < -1.8) return [-1.42, 0, pos[2]];
    if (pos[0] > 1.8) return [1.42, 0, pos[2]];
  }
  return null;
}

export function buildCorridorRoute(
  startPos: Vector3Tuple,
  destPos: Vector3Tuple,
  room?: DynamicProjectRoom3D
): Vector3Tuple[] {
  const dx = destPos[0] - startPos[0];
  const dz = destPos[2] - startPos[2];
  const dist = Math.sqrt(dx * dx + dz * dz);
  if (dist < 0.5) {
    return [[destPos[0], 0, destPos[2]]];
  }

  const route: Vector3Tuple[] = [];
  const standOff = resolveWalkableStandOffPoint(startPos);
  const safeStart: Vector3Tuple = standOff || startPos;
  if (standOff) {
    route.push([...standOff]);
  }

  // Facility detection
  const isDestPantry = destPos[2] >= 17.0 && Math.abs(destPos[0]) <= 6.5;
  const isDestReception = destPos[2] <= -17.0 && Math.abs(destPos[0]) <= 6.5;
  const isDestSport = destPos[2] < -7.5 && destPos[2] > -17.0 && Math.abs(destPos[0]) <= 6.2;
  const isDestPool = destPos[2] > 7.5 && destPos[2] < 17.0 && Math.abs(destPos[0]) <= 6.2;
  const isDestLounge = Math.abs(destPos[0]) <= 6.5 && Math.abs(destPos[2]) <= 6.5;
  const isDestAnyCentral = isDestPantry || isDestReception || isDestSport || isDestPool || isDestLounge;

  const isStartPantry = safeStart[2] >= 17.0 && Math.abs(safeStart[0]) <= 6.5;
  const isStartReception = safeStart[2] <= -17.0 && Math.abs(safeStart[0]) <= 6.5;
  const isStartSport = safeStart[2] < -7.5 && safeStart[2] > -17.0 && Math.abs(safeStart[0]) <= 6.2;
  const isStartPool = safeStart[2] > 7.5 && safeStart[2] < 17.0 && Math.abs(safeStart[0]) <= 6.2;
  const isStartLounge = Math.abs(safeStart[0]) <= 6.5 && Math.abs(safeStart[2]) <= 6.5;

  const dedupeRoute = (pts: Vector3Tuple[]): Vector3Tuple[] =>
    pts.filter((pt, idx) => {
      if (idx === 0) return true;
      const prev = pts[idx - 1];
      return Math.hypot(pt[0] - prev[0], pt[2] - prev[2]) >= 0.05;
    });

  if (!room) {
    if (isStartLounge && !isDestLounge && Math.abs(destPos[0]) <= 6.5) {
      const doorZ = destPos[2] < 0 ? -6.5 : 6.5;
      const skirtX = safeStart[0] >= 0 ? 2.35 : -2.35;
      route.push([skirtX, 0, doorZ < 0 ? -1.45 : 1.45]);
      route.push([skirtX, 0, doorZ < 0 ? -4.2 : 4.2]);
      route.push([0, 0, doorZ]);
    }
    route.push([destPos[0], 0, destPos[2]]);
    return dedupeRoute(route);
  }

  const [cx, , cz] = room.centerPos;
  const isWest = room.wing === 'west';
  const isOuterWing = Math.abs(cx) > 30;
  const insideDoorX = isWest ? cx + 7.5 : cx - 7.5;
  const outsideDoorX = isWest ? cx + 9.5 : cx - 9.5;
  const outerAvenueX = isWest ? -34.0 : 34.0;
  const highwayX = isWest ? -10.5 : 10.5;
  const crossBoulevardZ = cz === 0 ? -12.0 : cz < 0 ? cz + 12.0 : cz - 12.0;

  const isInsideRoom =
    safeStart[0] >= room.bounds.minX - 0.5 &&
    safeStart[0] <= room.bounds.maxX + 0.5 &&
    Math.abs(safeStart[2] - cz) < 6.8;
  const isDestInsideRoom =
    destPos[0] >= room.bounds.minX - 0.5 &&
    destPos[0] <= room.bounds.maxX + 0.5 &&
    Math.abs(destPos[2] - cz) < 6.8;

  const connectorZ_outbound = isWest ? cz - 0.45 : cz + 0.45;
  const connectorZ_inbound = isWest ? cz + 0.45 : cz - 0.45;

  const isAtDeskRow = Math.abs(safeStart[2] - cz) > 1.0;
  const pushDepartureFromDesk = () => {
    if (safeStart[2] < cz) {
      route.push([safeStart[0], 0, cz]);
      return;
    }
    if (safeStart[2] > cz + 2.0 && Math.abs(safeStart[0] - cx) > 1.0) {
      const rearZ = Math.min(cz + 4.3, safeStart[2] + 0.65);
      route.push([safeStart[0], 0, rearZ]);
      route.push([cx, 0, rearZ]);
    }
    route.push([cx, 0, cz]);
  };
  const pushArrivalToRoomTarget = () => {
    if (destPos[2] <= cz + 2.0) {
      if (Math.abs(destPos[0] - cx) > 1.0) {
        route.push([destPos[0], 0, cz]);
      }
      route.push([destPos[0], 0, destPos[2]]);
      return;
    }
    const rearZ = Math.min(cz + 4.3, destPos[2] + 0.65);
    route.push([cx, 0, rearZ]);
    if (Math.abs(destPos[0] - cx) > 1.0) {
      route.push([destPos[0], 0, rearZ]);
    }
    route.push([destPos[0], 0, destPos[2]]);
  };

  // CASE 1: Navigating entirely inside the same room
  if (isInsideRoom && isDestInsideRoom) {
    if (isAtDeskRow) {
      pushDepartureFromDesk();
    }
    route.push([cx, 0, cz]);
    pushArrivalToRoomTarget();
    return dedupeRoute(route);
  }

  // CASE 2: Leaving project room towards common facilities
  if (isInsideRoom) {
    if (isAtDeskRow) {
      pushDepartureFromDesk();
    }
    route.push([cx, 0, cz]);
    route.push([insideDoorX, 0, connectorZ_outbound]);
    route.push([outsideDoorX, 0, connectorZ_outbound]);
    if (isOuterWing) {
      route.push([outerAvenueX, 0, connectorZ_outbound]);
      route.push([outerAvenueX, 0, crossBoulevardZ]);
      route.push([highwayX, 0, crossBoulevardZ]);
    } else {
      route.push([highwayX, 0, connectorZ_outbound]);
    }

    if (isDestPantry) {
      route.push([highwayX, 0, 15.0]);
      route.push([0, 0, 15.0]);
      route.push([0, 0, 18.0]);
      route.push([destPos[0], 0, destPos[2]]);
      return dedupeRoute(route);
    }
    if (isDestReception) {
      route.push([highwayX, 0, -15.0]);
      route.push([0, 0, -15.0]);
      route.push([0, 0, -18.0]);
      route.push([destPos[0], 0, destPos[2]]);
      return dedupeRoute(route);
    }
    if (isDestLounge) {
      const sideX = isWest ? -4.2 : 4.2;
      const skirtX = isWest ? -2.35 : 2.35;
      const aisleZ = destPos[2] >= 0 ? 1.45 : -1.45;
      route.push([highwayX, 0, 0.0]);
      route.push([isWest ? -6.5 : 6.5, 0, 0.0]);
      route.push([sideX, 0, aisleZ]);
      if (destPos[2] < -3.2) {
        route.push([skirtX, 0, -4.2]);
      } else if (destPos[2] > 3.2) {
        route.push([skirtX, 0, 4.2]);
      }
      route.push([destPos[0], 0, destPos[2]]);
      return dedupeRoute(route);
    }
    if (isDestSport) {
      route.push([highwayX, 0, -9.2]);
      route.push([isWest ? -4.8 : 4.8, 0, -9.2]);
      route.push([destPos[0], 0, destPos[2]]);
      return dedupeRoute(route);
    }
    if (isDestPool) {
      route.push([highwayX, 0, 9.2]);
      route.push([isWest ? -4.8 : 4.8, 0, 9.2]);
      if (isWest) {
        route.push([1.96, 0, 9.2]);
      }
      route.push([destPos[0], 0, destPos[2]]);
      return dedupeRoute(route);
    }

    route.push([highwayX, 0, destPos[2]]);
    route.push([destPos[0], 0, destPos[2]]);
    return dedupeRoute(route);
  }

  // CASE 2b: Outside room -> another central/campus point (NEVER backtrack through home project room!)
  if (!isDestInsideRoom && isDestAnyCentral) {
    if (isStartLounge && isDestLounge) {
      const skirtX = safeStart[0] >= 0 ? 2.35 : -2.35;
      const startInNorthZone = safeStart[2] < -3.2;
      const destInNorthZone = destPos[2] < -3.2;
      const startInSouthZone = safeStart[2] > 3.2;
      const destInSouthZone = destPos[2] > 3.2;

      if (startInNorthZone !== destInNorthZone || startInSouthZone !== destInSouthZone) {
        if (startInNorthZone) {
          route.push([skirtX, 0, -4.2]);
          route.push([skirtX, 0, -1.42]);
        } else if (startInSouthZone) {
          route.push([skirtX, 0, 4.2]);
          route.push([skirtX, 0, 1.42]);
        } else {
          route.push([skirtX, 0, safeStart[2] >= 0 ? 1.42 : -1.42]);
        }
        if (destInNorthZone) {
          route.push([skirtX, 0, -4.2]);
        } else if (destInSouthZone) {
          route.push([skirtX, 0, 4.2]);
        }
      } else {
        const startSideZ = safeStart[2] >= 0 ? 1.42 : -1.42;
        const destSideZ = destPos[2] >= 0 ? 1.42 : -1.42;
        if (Math.sign(safeStart[2]) !== Math.sign(destPos[2]) && Math.abs(safeStart[0]) < 1.3) {
          const detourX = safeStart[0] >= 0 ? 3.8 : -3.8;
          route.push([detourX, 0, startSideZ]);
          route.push([detourX, 0, destSideZ]);
        }
      }
      route.push([destPos[0], 0, destPos[2]]);
      return dedupeRoute(route);
    }
    if (isStartLounge && (isDestSport || isDestReception)) {
      const skirtX = safeStart[0] >= 0 ? 2.35 : -2.35;
      route.push([skirtX, 0, -1.45]);
      route.push([skirtX, 0, -4.2]);
      route.push([0, 0, -6.5]);
      route.push([destPos[0], 0, destPos[2]]);
      return dedupeRoute(route);
    }
    if (isStartLounge && (isDestPool || isDestPantry)) {
      const skirtX = safeStart[0] >= 0 ? 2.35 : -2.35;
      route.push([skirtX, 0, 1.45]);
      route.push([skirtX, 0, 4.2]);
      route.push([0, 0, 6.5]);
      route.push([destPos[0], 0, destPos[2]]);
      return dedupeRoute(route);
    }
    if ((isStartSport || isStartReception) && isDestLounge) {
      const skirtX = destPos[0] >= 0 ? 2.35 : -2.35;
      route.push([0, 0, -6.5]);
      route.push([skirtX, 0, -4.2]);
      if (destPos[2] > -3.2) {
        route.push([skirtX, 0, -1.45]);
      }
      route.push([destPos[0], 0, destPos[2]]);
      return dedupeRoute(route);
    }
    if ((isStartPool || isStartPantry) && isDestLounge) {
      const skirtX = destPos[0] >= 0 ? 2.35 : -2.35;
      route.push([0, 0, 6.5]);
      route.push([skirtX, 0, 4.2]);
      if (destPos[2] < 3.2) {
        route.push([skirtX, 0, 1.45]);
      }
      route.push([destPos[0], 0, destPos[2]]);
      return dedupeRoute(route);
    }
    if (Math.abs(safeStart[0]) <= 6.5 && Math.abs(destPos[0]) <= 6.5) {
      if ((safeStart[2] < 0 && destPos[2] > 0) || (safeStart[2] > 0 && destPos[2] < 0)) {
        const doorInZ = safeStart[2] < 0 ? -6.5 : 6.5;
        const doorOutZ = destPos[2] > 0 ? 6.5 : -6.5;
        route.push([0, 0, doorInZ]);
        route.push([3.8, 0, 0.0]);
        route.push([0, 0, doorOutZ]);
      }
      route.push([destPos[0], 0, destPos[2]]);
      return dedupeRoute(route);
    }
  }

  // CASE 3: Returning from outside facility back into room
  if (isStartPantry) {
    route.push([0, 0, 18.0]);
    route.push([0, 0, 15.0]);
    route.push([highwayX, 0, 15.0]);
  } else if (isStartReception) {
    route.push([0, 0, -18.0]);
    route.push([0, 0, -15.0]);
    route.push([highwayX, 0, -15.0]);
  } else if (isStartLounge) {
    const sideX = isWest ? -4.2 : 4.2;
    const exitAisleZ = safeStart[2] >= 0 ? 1.45 : -1.45;
    route.push([sideX, 0, exitAisleZ]);
    route.push([isWest ? -6.5 : 6.5, 0, 0.0]);
    route.push([highwayX, 0, 0.0]);
  } else if (isStartSport) {
    route.push([isWest ? -4.8 : 4.8, 0, -9.2]);
    route.push([highwayX, 0, -9.2]);
  } else if (isStartPool) {
    if (safeStart[0] > 0) {
      route.push([1.96, 0, 9.2]);
    }
    route.push([isWest ? -4.8 : 4.8, 0, 9.2]);
    route.push([highwayX, 0, 9.2]);
  } else {
    const startHighwayX = safeStart[0] < 0 ? -10.5 : 10.5;
    if (Math.abs(safeStart[0]) > 28) {
      const startOuterX = safeStart[0] < 0 ? -34.0 : 34.0;
      const startCrossZ =
        safeStart[2] < -24 ? -36.0 : safeStart[2] < 0 ? -12.0 : safeStart[2] < 24 ? 12.0 : 36.0;
      route.push([startOuterX, 0, safeStart[2]]);
      route.push([startOuterX, 0, startCrossZ]);
      route.push([startHighwayX, 0, startCrossZ]);
    } else {
      route.push([startHighwayX, 0, safeStart[2]]);
    }
    if (Math.sign(startHighwayX) !== Math.sign(highwayX)) {
      const safeCrosswayZ = safeStart[2] < 0 ? -15.0 : 15.0;
      route.push([startHighwayX, 0, safeCrosswayZ]);
      route.push([highwayX, 0, safeCrosswayZ]);
    }
  }

  if (!isDestInsideRoom) {
    route.push([highwayX, 0, destPos[2]]);
    route.push([destPos[0], 0, destPos[2]]);
    return dedupeRoute(route);
  }

  if (isOuterWing) {
    route.push([highwayX, 0, crossBoulevardZ]);
    route.push([outerAvenueX, 0, crossBoulevardZ]);
    route.push([outerAvenueX, 0, connectorZ_inbound]);
  } else {
    route.push([highwayX, 0, connectorZ_inbound]);
  }
  route.push([outsideDoorX, 0, connectorZ_inbound]);
  route.push([insideDoorX, 0, connectorZ_inbound]);
  route.push([cx, 0, cz]);
  pushArrivalToRoomTarget();

  return dedupeRoute(route);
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

  // Sport & Pool Zone Obstacles (exact physical GLB footprints leaving walkable aisles clean!)
  obstacles.push({ id: 'sport_billiard_table', minX: -3.65, maxX: -1.15, minZ: -13.20, maxZ: -11.80 });
  obstacles.push({ id: 'sport_treadmill', minX: 1.05, maxX: 1.95, minZ: -15.05, maxZ: -14.40 });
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

  // Lounge Furniture Obstacles (exact physical Blender dimensions so 1.68m aisles around table stay unobstructed!)
  obstacles.push({ id: 'lounge_coffee_table', minX: -0.92, maxX: 0.92, minZ: -0.52, maxZ: 0.52 });
  obstacles.push({ id: 'lounge_sofa_n', minX: -1.50, maxX: 1.50, minZ: -3.10, maxZ: -2.20 });
  obstacles.push({ id: 'lounge_sofa_s', minX: -1.50, maxX: 1.50, minZ: 2.20, maxZ: 3.10 });
  obstacles.push({ id: 'lounge_chair_w', minX: -2.98, maxX: -2.12, minZ: -0.44, maxZ: 0.44 });
  obstacles.push({ id: 'lounge_chair_e', minX: 2.12, maxX: 2.98, minZ: -0.44, maxZ: 0.44 });
  // Floor lamp / media console against North-West lounge wall (keeps [X=-1.8..+1.8] doorway 100% open!)
  obstacles.push({ id: 'lounge_tv_unit', minX: -4.8, maxX: -3.6, minZ: -5.6, maxZ: -4.6 });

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

const COMPACT_SQUARE_SLOTS: ReadonlyArray<readonly [number, number]> = [
  // 0..5: Inner West & East Wings around Central Facilities (preserves core 6 layout)
  [-22, -24],
  [22, -24],
  [-22, 0],
  [22, 0],
  [-22, 24],
  [22, 24],
  // 6..11: Outer West & East Wings across X = ±34 Avenues
  [-46, -24],
  [46, -24],
  [-46, 0],
  [46, 0],
  [-46, 24],
  [46, 24],
  // 12..15: North Courtyard Row (Z = -48)
  [-22, -48],
  [22, -48],
  [-46, -48],
  [46, -48],
  // 16..19: South Courtyard Row (Z = +48)
  [-22, 48],
  [22, 48],
  [-46, 48],
  [46, 48],
];

/**
 * Calculates coordinates for procedural room placement in a compact symmetric 4×5 square grid.
 * Even indices placed on West Wing (x < 0), Odd indices placed on East Wing (x > 0).
 */
export function calculateRoomCoordinates(index: number): {
  wing: 'west' | 'east';
  centerPos: Vector3Tuple;
  bounds: { minX: number; maxX: number; minZ: number; maxZ: number };
  cameraFocusPos: Vector3Tuple;
} {
  let x: number;
  let z: number;

  if (index < COMPACT_SQUARE_SLOTS.length) {
    [x, z] = COMPACT_SQUARE_SLOTS[index];
  } else {
    const extra = index - COMPACT_SQUARE_SLOTS.length;
    const extraRow = Math.floor(extra / 4);
    const extraCol = extra % 4;
    x = extraCol === 0 ? -22 : extraCol === 1 ? 22 : extraCol === 2 ? -46 : 46;
    z = 72 + extraRow * 24;
  }

  return {
    wing: x < 0 ? 'west' : 'east',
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
export function provisionProcedural3DCampus(
  projects?: readonly Project[] | Project[],
  lang: 'id' | 'en' = 'id'
): {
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
        currentActivityLog:
          lang === 'en' ? `Working on ${proj.name} modules` : `Bekerja pada modul ${proj.name}`,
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

const CAFE_SEED_SLOTS: Vector3Tuple[] = [
  [-2.0, 0, 23.4],
  [-0.6, 0, 23.4],
  [0.8, 0, 23.4],
  [2.2, 0, 23.4],
];

/**
 * Seed an expressive, immediately-alive opening campus snapshot for live WebGL preview
 * (~75-80% seated typing across 20 offices, with non-overlapping crew enjoying Lounge, Sport/Billiard, Pool, and Cafe).
 */
export function seedInitialLivingCampusDistribution(
  crew: ProjectCrewMember3D[],
  rooms: DynamicProjectRoom3D[],
  lang: 'id' | 'en' = 'id'
): ProjectCrewMember3D[] {
  const result = crew.map((c) => ({ ...c, currentPos: [...c.currentPos] as Vector3Tuple }));
  const isEn = lang === 'en';

  let loungeIdx = 0;
  let sportIdx = 0;
  let poolIdx = 0;
  let cafeIdx = 0;
  let sleeperPlaced = false;
  const now = Date.now();

  rooms.forEach((room, rIdx) => {
    const roomCrew = result.filter((c) => c.projectId === room.projectId);
    // Keep at least 3 crew members seated at desks; seed unique central slots without overlap
    if (roomCrew[0] && !sleeperPlaced) {
      roomCrew[0].currentState = 'SLEEPING';
      roomCrew[0].isSleeping = true;
      roomCrew[0].currentActivityLog = isEn
        ? 'Taking a quick power nap while waiting on build...'
        : 'Tertidur sejenak menunggu proses build...';
      sleeperPlaced = true;
    }

    const activeRestA = roomCrew[3];
    const activeRestB = roomCrew[4];

    if (activeRestA) {
      if (loungeIdx < 4 && loungeIdx < LOUNGE_SEAT_SLOTS.length) {
        const seat = LOUNGE_SEAT_SLOTS[loungeIdx++];
        activeRestA.currentPos = [...seat.pos];
        activeRestA.facingAngleY = seat.facingAngleY;
        activeRestA.currentState = seat.state;
        activeRestA.activityHoldUntil = now + 20000;
        activeRestA.currentActivityLog = getFacilitySlotLog(seat, lang);
      } else if (poolIdx < 3 && poolIdx < POOL_ACTIVITY_SLOTS.length) {
        const ps = POOL_ACTIVITY_SLOTS[poolIdx++];
        activeRestA.currentPos = [...ps.pos];
        activeRestA.facingAngleY = ps.facingAngleY;
        activeRestA.currentState = ps.state;
        activeRestA.activityHoldUntil = now + 22000;
        activeRestA.currentActivityLog = getFacilitySlotLog(ps, lang);
      }
    }

    if (activeRestB) {
      if (sportIdx < 3 && sportIdx < SPORT_ACTIVITY_SLOTS.length) {
        const sp = SPORT_ACTIVITY_SLOTS[sportIdx++];
        activeRestB.currentPos = [...sp.pos];
        activeRestB.facingAngleY = sp.facingAngleY;
        activeRestB.currentState = sp.state;
        activeRestB.activityHoldUntil = now + 22000;
        activeRestB.currentActivityLog = getFacilitySlotLog(sp, lang);
      } else if (cafeIdx < CAFE_SEED_SLOTS.length) {
        activeRestB.currentPos = [...CAFE_SEED_SLOTS[cafeIdx++]];
        activeRestB.facingAngleY = 0;
        activeRestB.currentState = 'AT_PANTRY';
        activeRestB.activityHoldUntil = now + 18000;
        activeRestB.currentActivityLog = isEn
          ? 'Enjoying fresh hot espresso at Artisan Cafe Bar.'
          : 'Menikmati espresso hangat di Artisan Cafe Bar.';
      } else if (rIdx % 2 === 1) {
        activeRestB.currentPos = [room.centerPos[0] + 1.2, 0, room.centerPos[2] + 0.4];
        activeRestB.facingAngleY = Math.PI / 2;
        activeRestB.currentState = 'CHATTING';
        activeRestB.activityHoldUntil = now + 15000;
        activeRestB.currentActivityLog = isEn
          ? `Discussing features inside ${room.projectName} workspace.`
          : `Berdiskusi hangat di ruang ${room.projectName}.`;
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

/**
 * Translate live crew state logs & expire stale chat bubbles when UI language toggles live
 */
export function localizeCrewStateSnapshot(
  crew: ProjectCrewMember3D[],
  lang: 'id' | 'en'
): ProjectCrewMember3D[] {
  const isEn = lang === 'en';
  const allSlots = [...LOUNGE_SEAT_SLOTS, ...SPORT_ACTIVITY_SLOTS, ...POOL_ACTIVITY_SLOTS];

  return crew.map((c) => {
    const matchedSlot = allSlots.find(
      (s) => Math.hypot(c.currentPos[0] - s.pos[0], c.currentPos[2] - s.pos[2]) < 0.85
    );
    let log = c.currentActivityLog;
    if (matchedSlot) {
      log = getFacilitySlotLog(matchedSlot, lang);
    } else if (c.currentState === 'SLEEPING' || c.isSleeping) {
      log = isEn
        ? 'Taking a quick power nap while waiting on build...'
        : 'Tertidur sejenak menunggu proses build...';
    } else if (c.currentState === 'AT_PANTRY') {
      log = isEn
        ? 'Enjoying fresh hot espresso at Artisan Cafe Bar.'
        : 'Menikmati espresso hangat di Artisan Cafe Bar.';
    } else if (c.currentState === 'PLAYING_BILLIARD') {
      log = isEn ? 'Playing pool after wrapping a sprint.' : 'Bermain biliar santai setelah sprint selesai.';
    } else if (c.currentState === 'EXERCISING') {
      log = isEn ? 'Working out at the Gym Recreation Zone.' : 'Berolahraga di Zona Gym & Rekreasi.';
    } else if (c.currentState === 'POOL_RELAXING') {
      log = isEn ? 'Unwinding on the sunny Pool Terrace.' : 'Bersantai di tepi Pool Terrace.';
    } else if (c.currentState === 'AT_LOUNGE') {
      log = isEn ? 'Relaxing at the Collaboration Lounge.' : 'Bersantai di Collaboration Lounge.';
    } else if (c.currentState === 'CELEBRATING') {
      log = isEn ? 'Celebrating release milestone readiness!' : 'Merayakan kesiapan rilis produk!';
    } else if (c.currentState === 'CHATTING') {
      log = isEn ? `Chatting with teammates (${c.projectName}).` : `Berdiskusi hangat di ruang ${c.projectName}.`;
    } else if (c.currentState === 'WALKING') {
      log = isEn ? `Heading across the studio campus (${c.projectName}).` : `Berjalan menuju tujuan di kampus studio.`;
    } else if (c.currentState === 'STRETCHING' || c.currentState === 'INSPECTING_SCREEN') {
      log = isEn ? `Reviewing sprint boards in ${c.projectName}.` : `Memeriksa papan sprint di ruang ${c.projectName}.`;
    } else {
      log = isEn ? `Working on ${c.projectName} modules` : `Bekerja pada modul ${c.projectName}`;
    }

    return {
      ...c,
      currentActivityLog: log,
      activeChatBubble: null,
    };
  });
}
