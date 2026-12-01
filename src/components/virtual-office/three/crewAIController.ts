/**
 * ============================================================================
 * SLEEPYKOALA STUDIO — CREW AI CONTROLLER (LAPIS 2)
 * 
 * Multi-Agent Autonomous Random Wandering, Collision Avoidance, Waypoint Navigation,
 * State Machine Transitions, and Live Activity Logging.
 * ============================================================================
 */

import {
  ProjectCrewMember3D,
  StudioActivityLog,
  Vector3Tuple,
  ObstacleBox3D,
  DynamicProjectRoom3D,
  CrewAIState,
} from '../../../types/virtualOffice3D';
import {
  SHARED_FACILITIES,
  LOUNGE_SEAT_SLOTS,
  SPORT_ACTIVITY_SLOTS,
  POOL_ACTIVITY_SLOTS,
  FacilitySeatSlot,
  getFacilitySlotLog,
  getInRoomWanderTargets,
  buildCorridorRoute,
} from '../../../data/virtualOffice3DConfig';
import { calculateGroundDistance } from './chatBubbleEngine';
import {
  resolveObstacleCollision,
  resolveAgentCollisions,
  getAgentLaneOffset,
} from './collisionSystem';

/**
 * Step crew positions towards their target position with collision resolution.
 */
export function stepCrewMovement(
  crewList: ProjectCrewMember3D[],
  deltaSeconds: number,
  now: number,
  obstacles: ObstacleBox3D[] = [],
  lang: 'id' | 'en' = 'id'
): { updatedCrew: ProjectCrewMember3D[]; arrivedLogs: StudioActivityLog[] } {
  const arrivedLogs: StudioActivityLog[] = [];
  const isEn = lang === 'en';
  const timestamp = new Date().toLocaleTimeString(isEn ? 'en-US' : 'id-ID', {
    hour: '2-digit',
    minute: '2-digit',
  });

  const claimedSlotsThisFrame: Vector3Tuple[] = [];
  const isFacilitySlotOccupied = (slotPos: Vector3Tuple, selfId: string): boolean => {
    const busyInExisting = crewList.some(
      (other) =>
        other.id !== selfId &&
        (other.currentState === 'AT_LOUNGE' ||
          other.currentState === 'POOL_RELAXING' ||
          other.currentState === 'EXERCISING' ||
          other.currentState === 'PLAYING_BILLIARD') &&
        calculateGroundDistance(other.currentPos, slotPos) < 0.9
    );
    const busyInFrame = claimedSlotsThisFrame.some((p) => calculateGroundDistance(p, slotPos) < 0.9);
    return busyInExisting || busyInFrame;
  };
  const findFreeFacilitySlot = (
    pool: FacilitySeatSlot[],
    nearPos: Vector3Tuple,
    selfId: string
  ): FacilitySeatSlot | null => {
    const free = pool.filter((s) => !isFacilitySlotOccupied(s.pos, selfId));
    if (free.length === 0) return null;
    free.sort((a, b) => calculateGroundDistance(nearPos, a.pos) - calculateGroundDistance(nearPos, b.pos));
    return free[0];
  };

  let updatedCrew: ProjectCrewMember3D[] = crewList.map((crew): ProjectCrewMember3D => {
    if (!crew.targetPos) {
      return crew;
    }

    // Effective speed with speed buff consideration
    const isBuffed = now < crew.speedBuffUntil;
    const baseSpeed = crew.speed * (isBuffed ? 1.6 : 1.0);
    const stepDistance = baseSpeed * deltaSeconds;

    const current = crew.currentPos;
    const target = crew.targetPos;

    const dx = target[0] - current[0];
    const dz = target[2] - current[2];
    const distance = Math.sqrt(dx * dx + dz * dz);

    if (distance <= stepDistance || distance < 0.25) {
      // Arrived at current target waypoint
      const rawArrived: Vector3Tuple = [target[0], 0, target[2]];
      // Allow employee into their own chair without being repelled by their personal desk protection box,
      // while ALWAYS keeping solid desk_table_* and all other obstacles solid!
      const effectiveArrivedObstacles = obstacles.filter((obs) => obs.id !== `desk_${crew.id}`);
      const targetChairCheck = crew.seatedPos || [crew.homeDeskPos[0], 0, crew.homeDeskPos[2] + 0.78];
      const isFinalChairReturn =
        (!crew.pathQueue || crew.pathQueue.length === 0) &&
        calculateGroundDistance(rawArrived, targetChairCheck) < 0.75;

      const arrivedPos: Vector3Tuple =
        isFinalChairReturn
          ? [...targetChairCheck]
          : effectiveArrivedObstacles.length > 0
            ? resolveObstacleCollision(current, rawArrived, effectiveArrivedObstacles)
            : rawArrived;

      // If there are more waypoints queued in the corridor route, advance to next hop
      if (crew.pathQueue && crew.pathQueue.length > 0) {
        const nextRawWaypoint = crew.pathQueue[0];
        const remainingQueue = crew.pathQueue.slice(1);

        // Apply dynamic lane offset along Highway Corridor & Crossways
        const laneOffset = getAgentLaneOffset(crew.id);
        const isHighway = Math.abs(Math.abs(nextRawWaypoint[0]) - 10.5) < 0.3;
        const isCrossway = Math.abs(Math.abs(nextRawWaypoint[2]) - 15.0) < 0.3;

        const nextWaypoint: Vector3Tuple = [
          isHighway ? nextRawWaypoint[0] + laneOffset : nextRawWaypoint[0],
          0,
          isCrossway ? nextRawWaypoint[2] + laneOffset * 0.4 : nextRawWaypoint[2],
        ];

        const nextFacing = Math.atan2(nextWaypoint[0] - arrivedPos[0], nextWaypoint[2] - arrivedPos[2]);
        return {
          ...crew,
          currentPos: arrivedPos,
          targetPos: nextWaypoint,
          pathQueue: remainingQueue,
          currentState: 'WALKING' as const,
          facingAngleY: nextFacing,
          stuckCounter: 0,
          lastTargetDist: calculateGroundDistance(arrivedPos, nextWaypoint),
        };
      }

      let nextState: CrewAIState = crew.currentState;
      let logMsg = '';
      let finalFacing = crew.facingAngleY;
      let finalPos = arrivedPos;

      if (crew.currentState === 'WALKING') {
        const targetChair = crew.seatedPos || [crew.homeDeskPos[0], 0, crew.homeDeskPos[2] + 0.78];
        const distToChair = calculateGroundDistance(arrivedPos, targetChair);

        if (crew.pendingSeat) {
          const psTarget = crew.pendingSeat;
          if (psTarget.targetState === 'WORKING_AT_DESK' || !isFacilitySlotOccupied(psTarget.pos, crew.id)) {
            if (psTarget.targetState !== 'WORKING_AT_DESK') claimedSlotsThisFrame.push(psTarget.pos);
            nextState = psTarget.targetState;
            finalPos = [...psTarget.pos];
            finalFacing = psTarget.facingAngleY;
            logMsg = psTarget.logMsg;
          } else {
            // Chosen seat became occupied while walking: find next open slot in same facility or chat cleanly nearby!
            const altPool =
              psTarget.targetState === 'AT_LOUNGE'
                ? LOUNGE_SEAT_SLOTS
                : psTarget.targetState === 'POOL_RELAXING'
                  ? POOL_ACTIVITY_SLOTS
                  : SPORT_ACTIVITY_SLOTS;
            const altSlot = findFreeFacilitySlot(altPool, arrivedPos, crew.id);
            if (altSlot) {
              claimedSlotsThisFrame.push(altSlot.pos);
              nextState = altSlot.state;
              finalPos = [...altSlot.pos];
              finalFacing = altSlot.facingAngleY;
              logMsg = getFacilitySlotLog(altSlot, lang);
            } else {
              nextState = 'CHATTING';
              logMsg = isEn
                ? 'Standing and chatting casually with teammates.'
                : 'Berdiri mengobrol santai bersama rekan tim.';
            }
          }
        } else if (distToChair < 0.85) {
          nextState = 'WORKING_AT_DESK';
          finalPos = [...targetChair];
          finalFacing = Math.PI; // Face forward towards computer screen
          logMsg = isEn
            ? `Seated back at desk working on ${crew.projectName} modules.`
            : `Duduk kembali di kursi kerja dan mengetik modul ${crew.projectName}.`;
        } else {
          // Check Sport & Recreation Zone (center [0, 0, -12.5])
          const distToSport = calculateGroundDistance(arrivedPos, [0, 0, -12.5]);
          const distToPool = calculateGroundDistance(arrivedPos, [0, 0, 12.5]);
          const distToPantry = calculateGroundDistance(arrivedPos, SHARED_FACILITIES[2].centerPos);
          const distToLounge = calculateGroundDistance(arrivedPos, SHARED_FACILITIES[1].centerPos);

          if (distToSport < 6.2 && arrivedPos[2] < -7.5 && arrivedPos[2] > -17.0) {
            const sp = findFreeFacilitySlot(SPORT_ACTIVITY_SLOTS, arrivedPos, crew.id);
            if (sp) {
              claimedSlotsThisFrame.push(sp.pos);
              nextState = sp.state;
              finalPos = [...sp.pos];
              finalFacing = sp.facingAngleY;
              logMsg = getFacilitySlotLog(sp, lang);
            } else {
              nextState = 'CHATTING';
              logMsg = isEn
                ? 'Watching teammates work out in the Recreation Zone.'
                : 'Menyaksikan rekan berolahraga di Zona Rekreasi.';
            }
          } else if (distToPool < 6.2 && arrivedPos[2] > 7.5 && arrivedPos[2] < 17.0) {
            const ps = findFreeFacilitySlot(POOL_ACTIVITY_SLOTS, arrivedPos, crew.id);
            if (ps) {
              claimedSlotsThisFrame.push(ps.pos);
              nextState = ps.state;
              finalPos = [...ps.pos];
              finalFacing = ps.facingAngleY;
              logMsg = getFacilitySlotLog(ps, lang);
            } else {
              nextState = 'CHATTING';
              logMsg = isEn
                ? 'Enjoying fresh air standing by the Pool Terrace deck.'
                : 'Menikmati angin segar berdiri di dek Pool Terrace.';
            }
          } else if (distToPantry < 5) {
            nextState = 'AT_PANTRY';
            logMsg = isEn
              ? 'Arrived at Artisan Cafe Bar for a warm espresso.'
              : 'Tiba di Artisan Cafe untuk menikmati espresso hangat.';
          } else if (distToLounge < 5.5) {
            const freeLounge = findFreeFacilitySlot(LOUNGE_SEAT_SLOTS, arrivedPos, crew.id);
            if (freeLounge) {
              claimedSlotsThisFrame.push(freeLounge.pos);
              nextState = freeLounge.state;
              finalPos = [...freeLounge.pos];
              finalFacing = freeLounge.facingAngleY;
              logMsg = getFacilitySlotLog(freeLounge, lang);
            } else {
              nextState = 'CHATTING';
              logMsg = isEn
                ? 'Chatting warmly with teammates in Collaboration Lounge.'
                : 'Berdiskusi hangat bersama rekan di Collaboration Lounge.';
            }
          } else {
            // In-room activity
            const dice = Math.random();
            if (dice < 0.35) {
              nextState = 'STRETCHING';
              logMsg = isEn
                ? `Taking a quick stretch inside ${crew.projectName} workspace.`
                : `Melakukan peregangan sejenak di ruang ${crew.projectName}.`;
            } else if (dice < 0.70) {
              nextState = 'INSPECTING_SCREEN';
              logMsg = isEn
                ? `Checking sprint monitors & idea board in ${crew.projectName}.`
                : `Memeriksa layar monitor / papan ide di ruang ${crew.projectName}.`;
            } else {
              nextState = 'CHATTING';
              logMsg = isEn
                ? `Chatting briefly with teammates in ${crew.projectName}.`
                : `Berdiskusi santai dengan rekan tim di ruang ${crew.projectName}.`;
            }
          }
        }
      }

      if (logMsg) {
        arrivedLogs.push({
          id: `log_${now}_${crew.id}`,
          timestamp,
          projectId: crew.projectId,
          projectName: crew.projectName,
          crewName: crew.name,
          message: logMsg,
          type: 'movement',
        });
      }

      return {
        ...crew,
        currentPos: finalPos,
        targetPos: null,
        pathQueue: [],
        pendingSeat: null,
        currentState: nextState,
        facingAngleY: finalFacing,
        activityHoldUntil: nextState !== 'WORKING_AT_DESK' ? now + 16000 : undefined,
        currentActivityLog: logMsg || crew.currentActivityLog,
        stuckCounter: 0,
        lastPosSnapshot: [...finalPos],
        lastTargetDist: undefined,
      };
    }

    // True Target-Progress Anti-Stuck Tracking:
    // Measures whether the agent is actually reducing distance to destination.
    // Collision vibrations (0.06m) cannot bypass this sensor because distance to target remains stagnant.
    const currentDistToTarget = distance;
    let stuckCount = crew.stuckCounter || 0;
    const lastTargetDist = crew.lastTargetDist !== undefined ? crew.lastTargetDist : currentDistToTarget;
    const progressTowardsTarget = lastTargetDist - currentDistToTarget;

    // If agent made meaningful forward progress (> 0.02m) towards target, decrement stuck counter
    if (progressTowardsTarget > 0.02) {
      stuckCount = Math.max(0, stuckCount - 1);
    } else {
      stuckCount += 1;
    }

    // Auto-Unstuck Recovery: If stagnant or oscillating for >= 25 frames (~0.8 - 1.2s)
    if (stuckCount >= 25) {
      // 1. Advance to next hop in pathQueue if available
      if (crew.pathQueue && crew.pathQueue.length > 0) {
        const nextRawWaypoint = crew.pathQueue[0];
        const remainingQueue = crew.pathQueue.slice(1);

        const laneOffset = getAgentLaneOffset(crew.id);
        const isHighway = Math.abs(Math.abs(nextRawWaypoint[0]) - 10.5) < 0.3;
        const isCrossway = Math.abs(Math.abs(nextRawWaypoint[2]) - 15.0) < 0.3;

        const nextWaypoint: Vector3Tuple = [
          isHighway ? nextRawWaypoint[0] + laneOffset : nextRawWaypoint[0],
          0,
          isCrossway ? nextRawWaypoint[2] + laneOffset * 0.4 : nextRawWaypoint[2],
        ];

        const nextFacing = Math.atan2(nextWaypoint[0] - current[0], nextWaypoint[2] - current[2]);
        arrivedLogs.push({
          id: `log_unstuck_${now}_${crew.id}`,
          timestamp,
          projectId: crew.projectId,
          projectName: crew.projectName,
          crewName: crew.name,
          message: `${crew.name} memutar rute untuk melewati hambatan di ${crew.projectName}.`,
          type: 'movement',
        });
        return {
          ...crew,
          targetPos: nextWaypoint,
          pathQueue: remainingQueue,
          facingAngleY: nextFacing,
          stuckCounter: 0,
          lastPosSnapshot: [...current],
          lastTargetDist: calculateGroundDistance(current, nextWaypoint),
        };
      } else {
        // 2. Cleanly settle into pendingSeat / safe idle state instead of walking blindly through walls!
        if (crew.pendingSeat && calculateGroundDistance(current, target) < 2.2) {
          const settled = crew.pendingSeat;
          if (settled.targetState === 'WORKING_AT_DESK' || !isFacilitySlotOccupied(settled.pos, crew.id)) {
            if (settled.targetState !== 'WORKING_AT_DESK') claimedSlotsThisFrame.push(settled.pos);
            return {
              ...crew,
              currentPos: [...settled.pos],
              targetPos: null,
              pathQueue: [],
              pendingSeat: null,
              currentState: settled.targetState,
              facingAngleY: settled.facingAngleY,
              activityHoldUntil: now + 16000,
              currentActivityLog: settled.logMsg,
              stuckCounter: 0,
              lastPosSnapshot: [...settled.pos],
              lastTargetDist: undefined,
            };
          }
        }
        const safeFallbackState: CrewAIState =
          Math.abs(current[0]) <= 6.5 && Math.abs(current[2]) <= 6.5
            ? 'CHATTING'
            : current[2] >= 17.0 && Math.abs(current[0]) <= 6.5
              ? 'AT_PANTRY'
              : 'STRETCHING';
        return {
          ...crew,
          targetPos: null,
          pathQueue: [],
          pendingSeat: null,
          currentState: safeFallbackState,
          stuckCounter: 0,
          lastPosSnapshot: [...current],
          lastTargetDist: undefined,
          currentActivityLog: `${crew.name} berhenti sejenak mengobrol santai.`,
        };
      }
    }

    // Move towards target
    const ratio = stepDistance / distance;
    const rawNextX = current[0] + dx * ratio;
    const rawNextZ = current[2] + dz * ratio;
    const facingAngleY = Math.atan2(dx, dz);

    // Exclude own workstation collider for the assigned employee (they cannot collide with their own desk)
    const effectiveObstacles = obstacles.filter((obs) => obs.id !== `desk_${crew.id}`);

    // Apply obstacle collision and sliding
    const resolvedPos = effectiveObstacles.length > 0
      ? resolveObstacleCollision(current, [rawNextX, 0, rawNextZ], effectiveObstacles)
      : ([rawNextX, 0, rawNextZ] as Vector3Tuple);

    return {
      ...crew,
      currentPos: resolvedPos,
      facingAngleY,
      stuckCounter: stuckCount,
      lastPosSnapshot: (now % 1000 < 100) ? [...resolvedPos] : (crew.lastPosSnapshot || current),
      lastTargetDist: currentDistToTarget,
    };
  });

  // Apply agent-to-agent separation with psychological personal space radius & lateral steering
  updatedCrew = resolveAgentCollisions(updatedCrew, 1.35);

  return { updatedCrew, arrivedLogs };
}

/**
 * Multi-Agent Decision Making: Periodically allow multiple crew members across
 * different rooms to decide their next autonomous activity.
 */
export function evaluateRandomDecisions(
  crewList: ProjectCrewMember3D[],
  now: number,
  rooms: DynamicProjectRoom3D[] = [],
  lang: 'id' | 'en' = 'id'
): { updatedCrew: ProjectCrewMember3D[]; decisionLogs: StudioActivityLog[] } {
  const updatedCrew = crewList.map((c) => ({ ...c }));
  const decisionLogs: StudioActivityLog[] = [];
  const isEn = lang === 'en';
  const timestamp = new Date().toLocaleTimeString(isEn ? 'en-US' : 'id-ID', {
    hour: '2-digit',
    minute: '2-digit',
  });

  // Group crew by project so every room gets a chance to be lively
  const projectGroups = new Map<string, ProjectCrewMember3D[]>();
  updatedCrew.forEach((c) => {
    const list = projectGroups.get(c.projectId) || [];
    list.push(c);
    projectGroups.set(c.projectId, list);
  });

  // Evaluate 1 candidate per project group to ensure active life across the entire campus
  projectGroups.forEach((groupCrew, projectId) => {
    // Filter candidates that are not currently walking
    const idleCandidates = groupCrew.filter((c) => c.targetPos === null);
    if (idleCandidates.length === 0) return;

    // Pick 1 candidate in this room
    const candidate = idleCandidates[Math.floor(Math.random() * idleCandidates.length)];
    if (candidate.activityHoldUntil && now < candidate.activityHoldUntil) return;
    const matchingRoom = rooms.find((r) => r.projectId === projectId);

    // Evaluate room seated ratio: keep at least 3 crew members seated working at desks (~60%)
    const seatedWorkingCount = groupCrew.filter((c) => c.currentState === 'WORKING_AT_DESK').length;

    // 1. If currently at desk -> allow leaving only if seated ratio stays >= 3 per room
    if (candidate.currentState === 'WORKING_AT_DESK') {
      if (seatedWorkingCount <= 3) return;
      const dice = Math.random();

      if (dice < 0.08) {
        // Doze off / take a micro nap
        candidate.currentState = 'SLEEPING';
        candidate.isSleeping = true;
        candidate.currentActivityLog = isEn
          ? 'Dozen off briefly waiting on build compile...'
          : 'Tertidur sejenak karena lelah kompilasi build...';
        decisionLogs.push({
          id: `log_${now}_${candidate.id}`,
          timestamp,
          projectId: candidate.projectId,
          projectName: candidate.projectName,
          crewName: candidate.name,
          message: isEn
            ? `Took a micro-nap at desk (${candidate.projectName}).`
            : `Tertidur sejenak di meja kerja (${candidate.projectName}).`,
          type: 'work',
        });
      } else if (dice < 0.35 && matchingRoom) {
        // In-room activity (walk to whiteboard, inspect screen, or stretch via structured room aisles)
        const inRoomTargets = getInRoomWanderTargets(matchingRoom);
        const target = inRoomTargets[Math.floor(Math.random() * inRoomTargets.length)];
        const inRoomRoute = buildCorridorRoute(candidate.currentPos, target, matchingRoom);

        candidate.currentState = 'WALKING';
        candidate.targetPos = [...inRoomRoute[0]];
        candidate.pathQueue = inRoomRoute.slice(1);
        candidate.isSleeping = false;
        candidate.currentActivityLog = isEn
          ? `Stepped away from desk to stroll inside ${candidate.projectName}`
          : `Bangkit dari meja untuk berkeliling di ruang ${candidate.projectName}`;

        decisionLogs.push({
          id: `log_${now}_${candidate.id}`,
          timestamp,
          projectId: candidate.projectId,
          projectName: candidate.projectName,
          crewName: candidate.name,
          message: isEn
            ? `Stood up to stretch inside ${candidate.projectName}.`
            : `Berdiri meregangkan badan dan berkeliling di ruang ${candidate.projectName}.`,
          type: 'movement',
        });
      } else if (dice < 0.65) {
        // Cap simultaneous campus-wide central facility occupants so 20 rooms never crowd central zones
        const centralAwayCount = updatedCrew.filter(
          (c) =>
            c.currentState === 'AT_PANTRY' ||
            c.currentState === 'AT_LOUNGE' ||
            c.currentState === 'EXERCISING' ||
            c.currentState === 'PLAYING_BILLIARD' ||
            c.currentState === 'POOL_RELAXING' ||
            (c.currentState === 'WALKING' && c.pendingSeat != null)
        ).length;
        if (centralAwayCount >= 18) return;

        // Pick an UNOCCUPIED activity slot across Lounge, Cafe, Sport/Gym/Billiard, or Pool Terrace!
        const isSlotTaken = (slotPos: Vector3Tuple): boolean =>
          updatedCrew.some(
            (other) =>
              other.id !== candidate.id &&
              (calculateGroundDistance(other.currentPos, slotPos) < 0.85 ||
                (other.pendingSeat && calculateGroundDistance(other.pendingSeat.pos, slotPos) < 0.85))
          );

        const freeSlots: Array<{ destId: string; slot?: FacilitySeatSlot; target: Vector3Tuple }> = [];
        LOUNGE_SEAT_SLOTS.filter((s) => !isSlotTaken(s.pos)).forEach((s) =>
          freeSlots.push({ destId: 'collaboration_plaza', slot: s, target: s.approachPos })
        );
        SPORT_ACTIVITY_SLOTS.filter((s) => !isSlotTaken(s.pos)).forEach((s) =>
          freeSlots.push({ destId: 'sport_recreation', slot: s, target: s.approachPos })
        );
        POOL_ACTIVITY_SLOTS.filter((s) => !isSlotTaken(s.pos)).forEach((s) =>
          freeSlots.push({ destId: 'pool_terrace', slot: s, target: s.approachPos })
        );
        const freePantryWps = SHARED_FACILITIES[2].waypoints.filter((wp) => !isSlotTaken(wp));
        if (freePantryWps.length > 0) {
          freeSlots.push({
            destId: 'pantry_coffee_bar',
            target: freePantryWps[Math.floor(Math.random() * freePantryWps.length)],
          });
        }

        if (freeSlots.length === 0) return;

        const chosen = freeSlots[Math.floor(Math.random() * freeSlots.length)];
        const route = buildCorridorRoute(candidate.currentPos, chosen.target, matchingRoom);
        candidate.currentState = 'WALKING';
        candidate.targetPos = [...route[0]];
        candidate.pathQueue = route.slice(1);
        candidate.pendingSeat = chosen.slot
          ? {
              pos: [...chosen.slot.pos],
              facingAngleY: chosen.slot.facingAngleY,
              targetState: chosen.slot.state,
              logMsg: getFacilitySlotLog(chosen.slot, lang),
            }
          : null;
        candidate.isSleeping = false;
        const destLabels: Record<string, string> = isEn
          ? {
              pantry_coffee_bar: 'Artisan Cafe Bar',
              collaboration_plaza: 'Collaboration Lounge',
              sport_recreation: 'Gym & Billiard Zone',
              pool_terrace: 'Pool Terrace',
            }
          : {
              pantry_coffee_bar: 'Artisan Cafe Bar',
              collaboration_plaza: 'Sofa Lounge',
              sport_recreation: 'Zona Gym & Biliar',
              pool_terrace: 'Teras Kolam Renang',
            };
        const destName = destLabels[chosen.destId] || 'Collaboration Lounge';
        candidate.currentActivityLog = isEn ? `Walking to ${destName}` : `Berjalan menuju ${destName}`;

        decisionLogs.push({
          id: `log_${now}_${candidate.id}`,
          timestamp,
          projectId: candidate.projectId,
          projectName: candidate.projectName,
          crewName: candidate.name,
          message: isEn
            ? `Left desk to visit ${destName}.`
            : `Meninggalkan meja untuk pergi ke ${destName}.`,
          type: 'movement',
        });
      }
    }
    // 2. If currently doing in-room activities or at Pantry/Lounge/Sport/Pool -> 65% chance to return to desk
    else if (
      candidate.currentState === 'AT_PANTRY' ||
      candidate.currentState === 'AT_LOUNGE' ||
      candidate.currentState === 'EXERCISING' ||
      candidate.currentState === 'PLAYING_BILLIARD' ||
      candidate.currentState === 'POOL_RELAXING' ||
      candidate.currentState === 'STRETCHING' ||
      candidate.currentState === 'INSPECTING_SCREEN' ||
      candidate.currentState === 'CHATTING'
    ) {
      if (Math.random() < 0.65) {
        const chairTarget = candidate.seatedPos || [candidate.homeDeskPos[0], 0, candidate.homeDeskPos[2] + 0.78];
        const route = buildCorridorRoute(candidate.currentPos, chairTarget, matchingRoom);
        candidate.currentState = 'WALKING';
        candidate.targetPos = [...route[0]];
        candidate.pathQueue = route.slice(1);
        candidate.currentActivityLog = isEn
          ? `Returning to ${candidate.projectName} workspace`
          : `Kembali ke ruang kerja ${candidate.projectName}`;

        decisionLogs.push({
          id: `log_${now}_${candidate.id}`,
          timestamp,
          projectId: candidate.projectId,
          projectName: candidate.projectName,
          crewName: candidate.name,
          message: isEn
            ? `Finished break and heading back to ${candidate.projectName}.`
            : `Selesai istirahat dan berjalan kembali ke ruang ${candidate.projectName}.`,
          type: 'movement',
        });
      }
    }
  });

  return { updatedCrew, decisionLogs };
}
