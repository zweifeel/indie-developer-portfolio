/**
 * ============================================================================
 * SLEEPYKOALA STUDIO — VISITOR COMMAND CHOREOGRAPHY ENGINE (LAPIS 2)
 *
 * Drives full multi-actor 3D animations for Visitor Commands:
 * - /pizza: Spawns Pizza Courier NPC arriving at Lounge North door -> waits cleanly ->
 *   runner crew picks up pizza box face-to-face -> carries (Walk_Carry) & serves onto
 *   Lounge coffee table while teammates gather & sit cleanly on open sofas!
 * - /kopi: Spawns Barista NPC from Cafe Bar -> runner crew picks up Coffee Tray ->
 *   serves to Lounge table & triggers energetic team speed buff!
 * - /bangunkan: Plays Wake_Startle jump animation & "!" alert on sleepy crew.
 * - /lembur: Routes every away crew briskly back to their chairs via corridors.
 * ============================================================================
 */

import {
  DynamicProjectRoom3D,
  ProjectCrewMember3D,
  Vector3Tuple,
} from '../../../types/virtualOffice3D';
import {
  LOUNGE_SEAT_SLOTS,
  buildCorridorRoute,
} from '../../../data/virtualOffice3DConfig';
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
  courierWaiting?: boolean;
  courierGone?: boolean;
  runnerCrewId: string;
  handoffPos: Vector3Tuple;
  runnerMeetPos: Vector3Tuple;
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

function pickNearestAvailableReceiver(
  crewList: ProjectCrewMember3D[],
  meetPos: Vector3Tuple,
  preferredId?: string | null
): ProjectCrewMember3D | undefined {
  const isPhysicallyInLounge = (c: ProjectCrewMember3D): boolean =>
    Math.abs(c.currentPos[0]) <= 5.5 && Math.abs(c.currentPos[2]) <= 5.5;

  // Strongly prefer non-sleeping crew physically inside Central Lounge or nearest to doorway!
  const candidates = crewList.filter((c) => !c.isSleeping && !c.carryingProp);
  const pool = candidates.length > 0 ? candidates : crewList;
  const sorted = [...pool].sort((a, b) => {
    const bonusA = isPhysicallyInLounge(a) ? -12 : a.id === preferredId ? -3 : 0;
    const bonusB = isPhysicallyInLounge(b) ? -12 : b.id === preferredId ? -3 : 0;
    const dA = Math.hypot(a.currentPos[0] - meetPos[0], a.currentPos[2] - meetPos[2]) + bonusA;
    const dB = Math.hypot(b.currentPos[0] - meetPos[0], b.currentPos[2] - meetPos[2]) + bonusB;
    return dA - dB;
  });
  return sorted[0];
}

function summonFreeTeammatesToLounge(
  nextCrew: ProjectCrewMember3D[],
  rooms: DynamicProjectRoom3D[],
  runnerId: string,
  targetProjectId: string | null | undefined,
  now: number,
  logMessage: string,
  keepBusyBonusMs: number = 0
): void {
  const isPhysicallyInLounge = (c: ProjectCrewMember3D): boolean =>
    Math.abs(c.currentPos[0]) <= 5.5 && Math.abs(c.currentPos[2]) <= 5.5;

  const freeSeats = LOUNGE_SEAT_SLOTS.filter(
    (slot) =>
      !nextCrew.some(
        (other) =>
          other.id !== runnerId &&
          (Math.hypot(other.currentPos[0] - slot.pos[0], other.currentPos[2] - slot.pos[2]) < 0.85 ||
            (other.pendingSeat &&
              Math.hypot(other.pendingSeat.pos[0] - slot.pos[0], other.pendingSeat.pos[2] - slot.pos[2]) < 0.85))
      )
  );

  let seatIdx = 0;
  let invited = 0;
  // Already physically seated Lounge crew stay seated & excited!
  for (const mate of nextCrew) {
    if (mate.id !== runnerId && isPhysicallyInLounge(mate) && mate.currentState === 'AT_LOUNGE') {
      mate.activityHoldUntil = Math.max(mate.activityHoldUntil || 0, now + 18000);
      if (keepBusyBonusMs > 0) mate.speedBuffUntil = Math.max(mate.speedBuffUntil, now + keepBusyBonusMs);
      invited++;
    }
  }

  for (const mate of nextCrew) {
    if (
      mate.id === runnerId ||
      mate.isSleeping ||
      (isPhysicallyInLounge(mate) && mate.currentState === 'AT_LOUNGE') ||
      seatIdx >= freeSeats.length ||
      invited >= 4
    ) {
      continue;
    }
    if (targetProjectId && mate.projectId !== targetProjectId && invited >= 2) continue;

    const slot = freeSeats[seatIdx++];
    invited++;
    const mRoom = rooms.find((r) => r.projectId === mate.projectId);
    const mRoute = buildCorridorRoute(mate.currentPos, slot.approachPos, mRoom);
    mate.currentState = 'WALKING';
    mate.targetPos = [...mRoute[0]];
    mate.pathQueue = mRoute.slice(1);
    mate.pendingSeat = {
      pos: [...slot.pos],
      facingAngleY: slot.facingAngleY,
      targetState: 'AT_LOUNGE',
      logMsg: logMessage,
    };
    mate.speedBuffUntil = Math.max(mate.speedBuffUntil, now + Math.max(14000, keepBusyBonusMs));
    mate.activityHoldUntil = now + 20000;
    mate.currentActivityLog = logMessage;
  }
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
  now: number,
  lang: 'id' | 'en' = 'id'
): { nextState: ChoreographyState; nextCrew: ProjectCrewMember3D[] } {
  const nextCrew = crewList.map((c) => ({ ...c, currentPos: [...c.currentPos] as Vector3Tuple }));
  const nextDeliveries = state.deliveries.map((d) => ({ ...d, courierPos: [...d.courierPos] as Vector3Tuple }));
  let crunchHighlightUntil = state.crunchHighlightUntil;
  const isEn = lang === 'en';

  if (trigger.type === 'PIZZA_DELIVERY') {
    const courierMeetWaitPos: Vector3Tuple = [0, 0, -7.8];
    const runnerMeetPos: Vector3Tuple = [0, 0, -6.2];
    const courierStart: Vector3Tuple = [0, 0, -24.5];
    const runner = pickNearestAvailableReceiver(nextCrew, runnerMeetPos, trigger.targetCrewId);

    if (runner) {
      const runnerRoom = rooms.find((r) => r.projectId === runner.projectId);
      const route = buildCorridorRoute(runner.currentPos, runnerMeetPos, runnerRoom);
      runner.currentState = 'WALKING';
      runner.targetPos = [...route[0]];
      runner.pathQueue = route.slice(1);
      runner.pendingSeat = null;
      runner.speedBuffUntil = now + 18000;
      runner.activityHoldUntil = now + 22000;
      runner.isSleeping = false;
      runner.currentActivityLog = isEn
        ? 'Heading to meet the Pizza Courier at the Lounge entrance!'
        : 'Berjalan menjemput kurir Pizza di pintu Lounge!';

      summonFreeTeammatesToLounge(
        nextCrew,
        rooms,
        runner.id,
        trigger.targetProjectId,
        now,
        isEn ? 'Seated in Collaboration Lounge for team pizza!' : 'Duduk di Sofa Lounge untuk menikmati pizza tim!',
        0
      );

      nextDeliveries.push({
        id: `deliv_pizza_${now}`,
        kind: 'pizza',
        phase: 'ARRIVING',
        courierPos: courierStart,
        courierTarget: courierMeetWaitPos,
        courierFacingY: 0,
        courierCarrying: true,
        courierWaiting: false,
        courierGone: false,
        runnerCrewId: runner.id,
        handoffPos: courierMeetWaitPos,
        runnerMeetPos,
        tableServePos: [0, 0, -1.38],
        tablePropPos: null,
        startedAt: now,
        phaseStartedAt: now,
      });
    }
  } else if (trigger.type === 'COFFEE_DELIVERY') {
    const baristaMeetWaitPos: Vector3Tuple = [0, 0, 7.8];
    const runnerMeetPos: Vector3Tuple = [0, 0, 6.2];
    const baristaStart: Vector3Tuple = [0, 0, 22.0];
    const runner = pickNearestAvailableReceiver(nextCrew, runnerMeetPos, trigger.targetCrewId);

    if (runner) {
      const rRoom = rooms.find((r) => r.projectId === runner.projectId);
      const route = buildCorridorRoute(runner.currentPos, runnerMeetPos, rRoom);
      runner.currentState = 'WALKING';
      runner.targetPos = [...route[0]];
      runner.pathQueue = route.slice(1);
      runner.pendingSeat = null;
      runner.speedBuffUntil = now + 24000;
      runner.activityHoldUntil = now + 24000;
      runner.isSleeping = false;
      runner.currentActivityLog = isEn
        ? 'Picking up the Special Espresso Tray from the Barista!'
        : 'Menjemput nampan Kopi Spesial dari Barista!';

      summonFreeTeammatesToLounge(
        nextCrew,
        rooms,
        runner.id,
        trigger.targetProjectId,
        now,
        isEn
          ? 'Enjoying hot espresso treat in the Collaboration Lounge!'
          : 'Menikmati traktiran kopi espresso hangat di Lounge!',
        22000
      );

      nextDeliveries.push({
        id: `deliv_coffee_${now}`,
        kind: 'coffee',
        phase: 'ARRIVING',
        courierPos: baristaStart,
        courierTarget: baristaMeetWaitPos,
        courierFacingY: Math.PI,
        courierCarrying: true,
        courierWaiting: false,
        courierGone: false,
        runnerCrewId: runner.id,
        handoffPos: baristaMeetWaitPos,
        runnerMeetPos,
        tableServePos: [0, 0, 1.38],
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
      sleeper.pendingSeat = null;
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
      c.activityHoldUntil = undefined;
      c.speedBuffUntil = now + 18000;
      if (dist > 0.75) {
        const room = rooms.find((r) => r.projectId === c.projectId);
        const route = buildCorridorRoute(c.currentPos, seat, room);
        c.currentState = 'WALKING';
        c.targetPos = [...route[0]];
        c.pathQueue = route.slice(1);
        c.pendingSeat = {
          pos: [...seat],
          facingAngleY: Math.PI,
          targetState: 'WORKING_AT_DESK',
          logMsg: isEn
            ? 'Crunch mode active: focused typing at desk!'
            : 'Mode lembur aktif: fokus mengetik di meja kerja!',
        };
        c.currentActivityLog = isEn
          ? 'Crunch mode: briskly returning to desk!'
          : 'Mode lembur: bergegas kembali ke meja kerja!';
      } else {
        c.currentPos = [...seat];
        c.targetPos = null;
        c.pathQueue = [];
        c.pendingSeat = null;
        c.facingAngleY = Math.PI;
        c.currentState = 'WORKING_AT_DESK';
        c.currentActivityLog = isEn
          ? 'Crunch mode active: focused typing at desk!'
          : 'Mode lembur aktif: fokus mengetik di meja kerja!';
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
  now: number,
  lang: 'id' | 'en' = 'id'
): { nextState: ChoreographyState; nextCrew: ProjectCrewMember3D[] } {
  if (state.deliveries.length === 0) {
    return { nextState: state, nextCrew: crewList };
  }

  const isEn = lang === 'en';
  const nextCrew = crewList.map((c) => ({ ...c }));
  const surviving: ActiveDeliverySequence[] = [];

  for (const seq of state.deliveries) {
    const d = { ...seq, courierPos: [...seq.courierPos] as Vector3Tuple };
    const runner = nextCrew.find((c) => c.id === d.runnerCrewId);

    if (d.phase === 'ARRIVING') {
      const m = moveTowards(d.courierPos, d.handoffPos, 3.8, dt);
      d.courierPos = m.pos;
      d.courierWaiting = m.arrived;
      d.courierFacingY = m.arrived
        ? (d.kind === 'pizza' ? 0 : Math.PI)
        : m.facing;

      const runnerDist = runner
        ? Math.hypot(runner.currentPos[0] - d.runnerMeetPos[0], runner.currentPos[2] - d.runnerMeetPos[2])
        : 0;
      const runnerClose = runnerDist < 1.9;
      const runnerTimedOut = now - d.phaseStartedAt > 14000;

      if (m.arrived && (runnerClose || runnerTimedOut)) {
        d.phase = 'HANDOFF';
        d.phaseStartedAt = now;
        d.courierWaiting = false;
        d.courierCarrying = false;
        if (runner) {
          if (runnerTimedOut && !runnerClose) {
            runner.currentPos = [...d.runnerMeetPos];
          }
          const skirtZ1 = d.kind === 'pizza' ? -4.2 : 4.2;
          const skirtZ2 = d.kind === 'pizza' ? -1.42 : 1.42;
          runner.carryingProp = d.kind;
          runner.currentState = 'WALKING';
          runner.facingAngleY = d.kind === 'pizza' ? Math.PI : 0;
          runner.targetPos = [2.35, 0, skirtZ1];
          runner.pathQueue = [[2.35, 0, skirtZ2], [...d.tableServePos]];
          runner.pendingSeat = null;
          runner.activityHoldUntil = now + 22000;
          runner.currentActivityLog = d.kind === 'pizza'
            ? (isEn
                ? 'Picked up pizza box from courier & carrying it to the Lounge table!'
                : 'Menerima kotak pizza dari kurir & membawanya ke meja Lounge!')
            : (isEn
                ? 'Picked up the hot coffee tray from the Barista!'
                : 'Menerima nampan kopi dari Barista untuk tim!');
          runner.activeChatBubble = {
            id: `handoff_${now}_${runner.id}`,
            speakerId: runner.id,
            speakerName: runner.name,
            text: d.kind === 'pizza'
              ? (isEn
                  ? '🍕 Thanks Courier! Taking the pizza to our Lounge table!'
                  : '🍕 Makasih Mas Kurir! Pizzanya saya bawa ke meja tim!')
              : (isEn
                  ? '☕ Got the coffee tray from our Barista! Let us go team!'
                  : '☕ Kopinya sudah kuambil dari Barista! Semangat tim!'),
            type: 'speech',
            createdAt: now,
            durationMs: 4200,
            worldPos: [...runner.currentPos],
          };
        }
      }
    } else if (d.phase === 'HANDOFF') {
      d.courierWaiting = true;
      if (now - d.phaseStartedAt > 850) {
        d.phase = 'SERVING_TO_TABLE';
        d.phaseStartedAt = now;
        d.courierWaiting = false;
        d.courierTarget = d.kind === 'pizza' ? [0, 0, -26.5] : [0, 0, 23.5];
      }
    } else if (d.phase === 'SERVING_TO_TABLE') {
      if (!d.courierGone) {
        const exitMove = moveTowards(d.courierPos, d.courierTarget, 3.8, dt);
        d.courierPos = exitMove.pos;
        d.courierFacingY = exitMove.facing;
        if (exitMove.arrived) d.courierGone = true;
      }

      const runnerAtTable = runner
        ? Math.hypot(runner.currentPos[0] - d.tableServePos[0], runner.currentPos[2] - d.tableServePos[2]) < 1.05
        : true;
      if (runnerAtTable || now - d.phaseStartedAt > 6500) {
        d.phase = 'DEPARTING';
        d.phaseStartedAt = now;
        d.tablePropPos = [0, 0.465, 0];

        if (runner) {
          runner.carryingProp = null;
          const freeSlot = LOUNGE_SEAT_SLOTS.find(
            (slot) =>
              !nextCrew.some(
                (other) =>
                  other.id !== runner.id &&
                  (Math.hypot(other.currentPos[0] - slot.pos[0], other.currentPos[2] - slot.pos[2]) < 0.95 ||
                    (other.pendingSeat &&
                      Math.hypot(other.pendingSeat.pos[0] - slot.pos[0], other.pendingSeat.pos[2] - slot.pos[2]) < 0.95))
              )
          );
          if (freeSlot) {
            runner.currentState = 'WALKING';
            runner.targetPos = [...freeSlot.approachPos];
            runner.pathQueue = [];
            runner.pendingSeat = {
              pos: [...freeSlot.pos],
              facingAngleY: freeSlot.facingAngleY,
              targetState: 'AT_LOUNGE',
              logMsg:
                d.kind === 'pizza'
                  ? (isEn
                      ? 'Enjoying hot pizza together in the Lounge!'
                      : 'Menikmati pizza hangat bersama rekan tim di Lounge!')
                  : (isEn
                      ? 'Enjoying fresh coffee with teammates in the Lounge!'
                      : 'Menikmati kopi bersama tim di Lounge!'),
            };
          } else {
            runner.currentState = 'CELEBRATING';
            runner.targetPos = null;
            runner.pathQueue = [];
            runner.facingAngleY = d.kind === 'pizza' ? 0 : Math.PI;
          }
          runner.activityHoldUntil = now + 18000;
          runner.currentActivityLog = d.kind === 'pizza'
            ? (isEn
                ? 'Pizza served on the Lounge coffee table! Come join!'
                : 'Pizza sudah disajikan di meja Lounge! Ayo makan bareng!')
            : (isEn
                ? 'Hot espresso tray is served on the Lounge table!'
                : 'Kopi hangat sudah disajikan di meja Lounge! Semangat!');
          runner.activeChatBubble = {
            id: `served_${now}_${runner.id}`,
            speakerId: runner.id,
            speakerName: runner.name,
            text: d.kind === 'pizza'
              ? (isEn
                  ? '🍕 Pizza is ready on the Lounge table! Gather round!'
                  : '🍕 Pizzanya sudah siap di meja Lounge! Yuk merapat!')
              : (isEn
                  ? '☕ Coffee is served on the Lounge table! Boost mode on!'
                  : '☕ Kopinya sudah di meja! Biar makin ngebut kerjanya!'),
            type: 'speech',
            createdAt: now,
            durationMs: 4200,
            worldPos: [...runner.currentPos],
          };
        }
      }
    } else if (d.phase === 'DEPARTING') {
      if (!d.courierGone) {
        const exitMove = moveTowards(d.courierPos, d.courierTarget, 3.8, dt);
        d.courierPos = exitMove.pos;
        d.courierFacingY = exitMove.facing;
        if (exitMove.arrived) d.courierGone = true;
      }
      if (d.courierGone && now - d.phaseStartedAt > 22000) {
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
