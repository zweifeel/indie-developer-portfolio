/**
 * ============================================================================
 * SLEEPYKOALA STUDIO — VISITOR COMMAND CHOREOGRAPHY ENGINE (LAPIS 2)
 *
 * Drives full multi-actor 3D animations for Visitor Commands:
 * - /pizza: Spawns Pizza Courier NPC arriving at Lounge handoff -> runner crew
 *   picks up pizza box -> carries & serves on Lounge coffee table to team!
 * - /kopi: Spawns Barista NPC from Cafe Bar -> runner crew delivers Coffee Tray
 *   to team table / room & boosts team speed!
 * - /bangunkan: Plays Wake_Startle jump animation & "!" alert on sleepy crew.
 * - /lembur: Routes every away crew briskly back to their chairs via corridors.
 * ============================================================================
 */

import {
  DynamicProjectRoom3D,
  ProjectCrewMember3D,
  Vector3Tuple,
} from '../../../types/virtualOffice3D';
import { buildCorridorRoute } from '../../../data/virtualOffice3DConfig';
import type { ChoreographyTrigger } from './visitorCommandParser';

export type DeliveryKind = 'pizza' | 'coffee';
export type DeliveryPhase = 'ARRIVING' | 'HANDOFF' | 'SERVING_TO_TABLE' | 'DEPARTING' | 'DONE';

export interface ActiveDeliverySequence {
  id: string;
  kind: DeliveryKind;
  phase: DeliveryPhase;
  courierPos: Vector3Tuple;
  courierTarget: Vector3Tuple;
  courierFacingY: number;
  courierCarrying: boolean;
  runnerCrewId: string;
  handoffPos: Vector3Tuple;
  tableServePos: Vector3Tuple;
  tablePropPos: Vector3Tuple | null;
  startedAt: number;
  phaseStartedAt: number;
}

export interface ChoreographyState {
  deliveries: ActiveDeliverySequence[];
  crunchHighlightUntil: number;
}

export function createInitialChoreographyState(): ChoreographyState {
  return {
    deliveries: [],
    crunchHighlightUntil: 0,
  };
}

function moveTowards(pos: Vector3Tuple, target: Vector3Tuple, speed: number, dt: number): { pos: Vector3Tuple; facing: number; arrived: boolean } {
  const dx = target[0] - pos[0];
  const dz = target[2] - pos[2];
  const dist = Math.hypot(dx, dz);
  const step = speed * dt;
  const facing = dist > 0.001 ? Math.atan2(dx, dz) : 0;
  if (dist <= step || dist < 0.22) {
    return { pos: [target[0], 0, target[2]], facing, arrived: true };
  }
  const r = step / dist;
  return {
    pos: [pos[0] + dx * r, 0, pos[2] + dz * r],
    facing,
    arrived: false,
  };
}

/**
 * Trigger a 3D choreographed reaction from a Visitor Command.
 * Note: Returns updated crew + updated choreography state cleanly (pure function).
 */
export function startVisitorChoreography(
  trigger: ChoreographyTrigger,
  state: ChoreographyState,
  crewList: ProjectCrewMember3D[],
  rooms: DynamicProjectRoom3D[],
  now: number
): { nextState: ChoreographyState; nextCrew: ProjectCrewMember3D[] } {
  const nextCrew = crewList.map((c) => ({ ...c, currentPos: [...c.currentPos] as Vector3Tuple }));
  const nextDeliveries = state.deliveries.map((d) => ({ ...d, courierPos: [...d.courierPos] as Vector3Tuple }));
  let crunchHighlightUntil = state.crunchHighlightUntil;

  if (trigger.type === 'PIZZA_DELIVERY') {
    const runner =
      nextCrew.find((c) => c.id === trigger.targetCrewId) ||
      nextCrew.find((c) => c.currentState === 'AT_LOUNGE') ||
      nextCrew[0];
    const handoffPos: Vector3Tuple = [0, 0, -6.2];
    const courierStart: Vector3Tuple = [0, 0, -25.5];

    if (runner) {
      const runnerRoom = rooms.find((r) => r.projectId === runner.projectId);
      const route = buildCorridorRoute(runner.currentPos, [0, 0, -5.2], runnerRoom);
      runner.currentState = 'WALKING';
      runner.targetPos = [...route[0]];
      runner.pathQueue = route.slice(1);
      runner.speedBuffUntil = now + 15000;
      runner.isSleeping = false;
      runner.currentActivityLog = 'Berjalan menjemput kurir Pizza untuk dibagikan ke tim!';

      // Summon 3 teammates onto Lounge sofas to enjoy pizza together
      const loungeSeats: Array<{ pos: Vector3Tuple; facing: number }> = [
        { pos: [-0.8, 0, -2.55], facing: 0 },
        { pos: [0.8, 0, -2.55], facing: 0 },
        { pos: [-0.8, 0, 2.55], facing: Math.PI },
        { pos: [0.8, 0, 2.55], facing: Math.PI },
      ];
      let invited = 0;
      for (const mate of nextCrew) {
        if (mate.id === runner.id || invited >= 3) continue;
        if (trigger.targetProjectId && mate.projectId !== trigger.targetProjectId && invited >= 1) continue;
        const seat = loungeSeats[invited++];
        const mRoom = rooms.find((r) => r.projectId === mate.projectId);
        const mRoute = buildCorridorRoute(mate.currentPos, seat.pos, mRoom);
        mate.currentState = 'WALKING';
        mate.targetPos = [...mRoute[0]];
        mate.pathQueue = mRoute.slice(1);
        mate.speedBuffUntil = now + 14000;
        mate.currentActivityLog = 'Menuju Sofa Lounge untuk menikmati pizza tim!';
      }

      nextDeliveries.push({
        id: `deliv_pizza_${now}`,
        kind: 'pizza',
        phase: 'ARRIVING',
        courierPos: courierStart,
        courierTarget: handoffPos,
        courierFacingY: 0,
        courierCarrying: true,
        runnerCrewId: runner.id,
        handoffPos,
        tableServePos: [0, 0, -1.35],
        tablePropPos: null,
        startedAt: now,
        phaseStartedAt: now,
      });
    }
  } else if (trigger.type === 'COFFEE_DELIVERY') {
    const runner =
      nextCrew.find((c) => c.id === trigger.targetCrewId) ||
      nextCrew[0];
    const handoffPos: Vector3Tuple = [0, 0, 6.2];
    const baristaStart: Vector3Tuple = [0, 0, 23.0];

    if (runner) {
      const rRoom = rooms.find((r) => r.projectId === runner.projectId);
      const route = buildCorridorRoute(runner.currentPos, [0, 0, 5.2], rRoom);
      runner.currentState = 'WALKING';
      runner.targetPos = [...route[0]];
      runner.pathQueue = route.slice(1);
      runner.speedBuffUntil = now + 22000;
      runner.isSleeping = false;
      runner.currentActivityLog = 'Mengambil nampan Kopi Spesial dari Barista untuk tim!';

      nextDeliveries.push({
        id: `deliv_coffee_${now}`,
        kind: 'coffee',
        phase: 'ARRIVING',
        courierPos: baristaStart,
        courierTarget: handoffPos,
        courierFacingY: Math.PI,
        courierCarrying: true,
        runnerCrewId: runner.id,
        handoffPos,
        tableServePos: [0, 0, 1.35],
        tablePropPos: null,
        startedAt: now,
        phaseStartedAt: now,
      });
    }
  } else if (trigger.type === 'WAKE_STARTLE') {
    const sleeper = nextCrew.find((c) => c.id === trigger.targetCrewId);
    if (sleeper) {
      const seat = sleeper.seatedPos || [sleeper.homeDeskPos[0], 0, sleeper.homeDeskPos[2] + 0.78];
      sleeper.isSleeping = false;
      sleeper.currentState = 'WORKING_AT_DESK';
      sleeper.currentPos = [...seat];
      sleeper.targetPos = null;
      sleeper.pathQueue = [];
      sleeper.facingAngleY = Math.PI;
      sleeper.startleUntil = now + 2200;
    }
  } else if (trigger.type === 'LEMBUR_RETURN') {
    crunchHighlightUntil = now + 18000;
    for (const c of nextCrew) {
      if (trigger.targetProjectId && c.projectId !== trigger.targetProjectId) continue;
      const seat: Vector3Tuple = c.seatedPos || [c.homeDeskPos[0], 0, c.homeDeskPos[2] + 0.78];
      const dist = Math.hypot(c.currentPos[0] - seat[0], c.currentPos[2] - seat[2]);
      c.isSleeping = false;
      c.carryingProp = null;
      c.startleUntil = undefined;
      c.speedBuffUntil = now + 18000;
      if (dist > 0.75) {
        const room = rooms.find((r) => r.projectId === c.projectId);
        const route = buildCorridorRoute(c.currentPos, seat, room);
        c.currentState = 'WALKING';
        c.targetPos = [...route[0]];
        c.pathQueue = route.slice(1);
        c.currentActivityLog = 'Mode lembur: bergegas kembali ke meja kerja!';
      } else {
        c.currentPos = [...seat];
        c.targetPos = null;
        c.pathQueue = [];
        c.facingAngleY = Math.PI;
        c.currentState = 'WORKING_AT_DESK';
        c.currentActivityLog = 'Mode lembur aktif: fokus mengetik di meja kerja!';
      }
    }
  }

  return {
    nextState: {
      deliveries: nextDeliveries,
      crunchHighlightUntil,
    },
    nextCrew,
  };
}

/**
 * Step active delivery choreography actors (Pizza Courier & Coffee Barista) per frame.
 */
export function stepVisitorChoreography(
  state: ChoreographyState,
  crewList: ProjectCrewMember3D[],
  dt: number,
  now: number
): { nextState: ChoreographyState; nextCrew: ProjectCrewMember3D[] } {
  if (state.deliveries.length === 0) {
    return { nextState: state, nextCrew: crewList };
  }

  const nextCrew = crewList.map((c) => ({ ...c }));
  const surviving: ActiveDeliverySequence[] = [];

  for (const seq of state.deliveries) {
    const d = { ...seq, courierPos: [...seq.courierPos] as Vector3Tuple };
    const runner = nextCrew.find((c) => c.id === d.runnerCrewId);

    if (d.phase === 'ARRIVING') {
      const m = moveTowards(d.courierPos, d.handoffPos, 3.6, dt);
      d.courierPos = m.pos;
      d.courierFacingY = m.facing;
      const runnerClose = runner
        ? Math.hypot(runner.currentPos[0] - d.handoffPos[0], runner.currentPos[2] - d.handoffPos[2]) < 1.8
        : true;
      if (m.arrived && (runnerClose || now - d.phaseStartedAt > 6500)) {
        d.phase = 'HANDOFF';
        d.phaseStartedAt = now;
        d.courierCarrying = false;
        if (runner) {
          runner.carryingProp = d.kind;
          runner.currentState = 'WALKING';
          runner.targetPos = [...d.tableServePos];
          runner.pathQueue = [];
          runner.currentActivityLog = d.kind === 'pizza'
            ? 'Membawa kotak pizza ke meja Collaboration Lounge!'
            : 'Membawa nampan kopi untuk dibagikan ke tim!';
          runner.activeChatBubble = {
            id: `handoff_${now}_${runner.id}`,
            speakerId: runner.id,
            speakerName: runner.name,
            text: d.kind === 'pizza'
              ? '🍕 Pizzanya sudah saya ambil! Ayo kumpul di Lounge!'
              : '☕ Kopinya sudah kuambil dari Barista! Semangat tim!',
            type: 'speech',
            createdAt: now,
            durationMs: 4200,
            worldPos: [...runner.currentPos],
          };
        }
      }
    } else if (d.phase === 'HANDOFF') {
      if (now - d.phaseStartedAt > 750) {
        d.phase = 'SERVING_TO_TABLE';
        d.phaseStartedAt = now;
        d.courierTarget = d.kind === 'pizza' ? [0, 0, -28.0] : [0, 0, 24.5];
      }
    } else if (d.phase === 'SERVING_TO_TABLE') {
      // Courier walks back while runner reaches Lounge Coffee Table
      const exitMove = moveTowards(d.courierPos, d.courierTarget, 3.4, dt);
      d.courierPos = exitMove.pos;
      d.courierFacingY = exitMove.facing;

      const runnerAtTable = runner
        ? Math.hypot(runner.currentPos[0] - d.tableServePos[0], runner.currentPos[2] - d.tableServePos[2]) < 1.1
        : true;
      if (runnerAtTable || now - d.phaseStartedAt > 4500) {
        d.phase = 'DEPARTING';
        d.phaseStartedAt = now;
        d.tablePropPos = [0, 0.48, 0];
        if (runner) {
          runner.carryingProp = null;
          runner.currentState = 'AT_LOUNGE';
          runner.targetPos = null;
          runner.pathQueue = [];
          runner.facingAngleY = d.kind === 'pizza' ? 0 : Math.PI;
          runner.currentActivityLog = d.kind === 'pizza'
            ? 'Menikmati pizza hangat bersama rekan tim di Lounge!'
            : 'Membagikan & menikmati kopi bersama tim!';
        }
      }
    } else if (d.phase === 'DEPARTING') {
      const exitMove = moveTowards(d.courierPos, d.courierTarget, 3.8, dt);
      d.courierPos = exitMove.pos;
      d.courierFacingY = exitMove.facing;
      if (exitMove.arrived && now - d.phaseStartedAt > 6500) {
        d.phase = 'DONE';
      }
    }

    if (d.phase !== 'DONE') {
      surviving.push(d);
    }
  }

  return {
    nextState: {
      ...state,
      deliveries: surviving,
    },
    nextCrew,
  };
}
