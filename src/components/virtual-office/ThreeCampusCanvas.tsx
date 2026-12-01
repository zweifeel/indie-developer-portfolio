/**
 * ============================================================================
 * SLEEPYKOALA STUDIO — THREE.JS CAMPUS CANVAS (LAPIS 3)
 * 
 * Expansive 3D Campus Scene, 30+ Autonomous Human Crew, 360° Orbit & Drag-Pan,
 * Authentic KayKit Models with Live AnimationMixer (Sit & Work), Contextual
 * 3D Floating Chat Bubbles, and Interactive Project Room Drawer.
 * ============================================================================
 */

import React, { useEffect, useRef, useState, useMemo, useCallback } from 'react';
import * as THREE from 'three';
import { SakugaButton } from '../SakugaButton';
import {
  Maximize2,
  Minimize2,
  RotateCcw,
  Building2,
  Users,
  Compass,
  ArrowRight,
  Move,
  RotateCw,
} from 'lucide-react';
import type { Project } from '../../types/project';
import {
  DynamicProjectRoom3D,
  ProjectCrewMember3D,
  StudioActivityLog,
  VisitorCommandFeedback,
  ChatBubbleData,
  ObstacleBox3D,
} from '../../types/virtualOffice3D';
import {
  generateCampusObstacles,
  seedInitialLivingCampusDistribution,
  localizeCrewStateSnapshot,
} from '../../data/virtualOffice3DConfig';
import { isCoreProjectSlug } from '../../data/workspaceCatalog';
import {
  assembleProcedural3DCampus,
  syncCrewMeshes,
} from './three/proceduralCampusBuilder';
import {
  stepCrewMovement,
  evaluateRandomDecisions,
} from './three/crewAIController';
import {
  updateBubbleExpirations,
  evaluateAutonomousBubbles,
} from './three/chatBubbleEngine';
import {
  executeVisitorCommand,
} from './three/visitorCommandParser';
import {
  ChoreographyState,
  createInitialChoreographyState,
  startVisitorChoreography,
  stepVisitorChoreography,
} from './three/visitorChoreographyController';
import {
  CameraState,
  CAMPUS_OVERVIEW_PRESET,
  calculateRoomFocusState,
  stepCameraInterpolation,
  computeCameraPosition,
  applyCameraPan,
  applyPointerZoom,
} from './three/cameraTransitionController';
import { VisitorCommandConsole } from './VisitorCommandConsole';
import { playRoomFocus } from '../../services/studioAudioService';
import { useLanguage } from '../../context/LanguageContext';

export interface ThreeCampusCanvasProps {
  projects: readonly Project[] | Project[];
  initialFocusedSlug?: string | null;
  className?: string;
  onSelectProject?: (slug: string) => void;
}

/**
 * Check if WebGL context can be initialized
 */
export function isWebGLAvailable(): boolean {
  try {
    if (typeof window === 'undefined' || !window.WebGLRenderingContext) {
      return false;
    }
    const canvas = document.createElement('canvas');
    return !!(
      canvas.getContext('webgl') || canvas.getContext('experimental-webgl')
    );
  } catch {
    return false;
  }
}

export const ThreeCampusCanvas: React.FC<ThreeCampusCanvasProps> = ({
  projects,
  initialFocusedSlug = null,
  className = '',
  onSelectProject,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Fallback state if WebGL is disabled
  const [webglSupported] = useState<boolean>(() => isWebGLAvailable());

interface CrewAnimationController {
  mixer: THREE.AnimationMixer;
  actions: Map<string, THREE.AnimationAction>;
  currentAction: THREE.AnimationAction | null;
  currentClipName: string;
  isBlender: boolean;
}

  // Simulation & State
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);
  const [lastFeedback, setLastFeedback] = useState<VisitorCommandFeedback | null>(null);
  const [activityLogs, setActivityLogs] = useState<StudioActivityLog[]>([]);
  const [activeBubbles, setActiveBubbles] = useState<ChatBubbleData[]>([]);
  const [crewOverlayTags, setCrewOverlayTags] = useState<
    Array<{ id: string; name: string; state: string; worldPos: [number, number, number]; isStartled: boolean }>
  >([]);
  const [spotlightCrew, setSpotlightCrew] = useState<{
    name: string;
    role: string;
    projectName: string;
    activity: string;
  } | null>(null);
  const [controlMode, setControlMode] = useState<'orbit' | 'pan'>('pan');

  // Mobile viewport responsiveness
  const [isMobile, setIsMobile] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return window.innerWidth < 640;
    }
    return false;
  });

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 640);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Camera state refs for continuous frame loop
  const currentCameraState = useRef<CameraState>({ ...CAMPUS_OVERVIEW_PRESET });
  const desiredCameraState = useRef<CameraState>({ ...CAMPUS_OVERVIEW_PRESET });

  // Scene references
  const sceneRef = useRef<THREE.Scene | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const crewMeshMapRef = useRef<Map<string, THREE.Group>>(new Map());
  const crewStateRef = useRef<ProjectCrewMember3D[]>([]);
  const roomsRef = useRef<DynamicProjectRoom3D[]>([]);
  const animationMixersRef = useRef<THREE.AnimationMixer[]>([]);
  const crewAnimControllersRef = useRef<Map<string, CrewAnimationController>>(new Map());
  const campusObstaclesRef = useRef<ObstacleBox3D[]>([]);
  const choreographyRef = useRef<ChoreographyState>(createInitialChoreographyState());
  const courierActorMeshesRef = useRef<
    Map<
      string,
      {
        group: THREE.Group;
        mixer: THREE.AnimationMixer;
        propMesh: THREE.Group;
        actions: Map<string, THREE.AnimationAction>;
        currentClip: string;
        currentAction: THREE.AnimationAction | null;
      }
    >
  >(new Map());
  const crewCarryMeshesRef = useRef<Map<string, { pizza: THREE.Group; coffee: THREE.Group }>>(new Map());
  const crewMotionCheckRef = useRef<Map<string, { x: number; z: number; stalledSec: number }>>(new Map());
  const loungeTableServeGroupRef = useRef<THREE.Group | null>(null);
  const poolWaterMeshRef = useRef<THREE.Mesh | null>(null);

  // Drag interaction refs & auto-transition override
  const isDragging = useRef<boolean>(false);
  const isAutoTransitioning = useRef<boolean>(false);
  const previousPointer = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const selectedRoomIdRef = useRef<string | null>(selectedRoomId);
  useEffect(() => {
    selectedRoomIdRef.current = selectedRoomId;
  }, [selectedRoomId]);
  const { lang, locale } = useLanguage();
  const langRef = useRef<'id' | 'en'>(lang);
  useEffect(() => {
    langRef.current = lang;
    if (crewStateRef.current.length > 0) {
      crewStateRef.current = localizeCrewStateSnapshot(crewStateRef.current, lang);
      setActiveBubbles([]);
      const first = crewStateRef.current[0];
      if (first) {
        setSpotlightCrew({
          name: first.name,
          role: first.role,
          projectName: first.projectName,
          activity: first.currentActivityLog,
        });
      }
      setLastFeedback(null);
    }
  }, [lang]);

  // Initialize scene data
  const { initialRooms, initialCrew } = useMemo(() => {
    const assembled = assembleProcedural3DCampus(projects);
    return {
      initialRooms: assembled.rooms,
      initialCrew: assembled.crew,
    };
  }, [projects]);

  // Keep refs in sync with initial data
  useEffect(() => {
    roomsRef.current = initialRooms;
    crewStateRef.current = initialCrew;
    campusObstaclesRef.current = generateCampusObstacles(initialRooms, initialCrew);
  }, [initialRooms, initialCrew]);

  // Focused Room computation
  const activeRoom = useMemo(() => {
    if (!selectedRoomId) return null;
    return initialRooms.find((r) => r.roomId === selectedRoomId || r.projectSlug === selectedRoomId) || null;
  }, [selectedRoomId, initialRooms]);

  // Crew in active room vs wandering away
  const activeRoomCrew = useMemo(() => {
    if (!activeRoom) return { inside: [], away: [] };
    const roomCrew = crewStateRef.current.filter((c) => c.projectId === activeRoom.projectId);
    const inside = roomCrew.filter((c) => c.currentState === 'WORKING_AT_DESK' || c.currentState === 'SLEEPING');
    const away = roomCrew.filter((c) => c.currentState !== 'WORKING_AT_DESK' && c.currentState !== 'SLEEPING');
    return { inside, away };
  }, [activeRoom, activityLogs]);

  // Focus on room handler
  const handleSelectRoom = useCallback((room: DynamicProjectRoom3D | null) => {
    isAutoTransitioning.current = true;
    playRoomFocus();
    if (!room) {
      setSelectedRoomId(null);
      desiredCameraState.current = { ...CAMPUS_OVERVIEW_PRESET };
    } else {
      setSelectedRoomId(room.roomId);
      desiredCameraState.current = calculateRoomFocusState(room);
      if (onSelectProject) {
        onSelectProject(room.projectSlug);
      }
    }
  }, [onSelectProject]);

  // Handle Initial Focused Slug
  useEffect(() => {
    if (initialFocusedSlug && initialRooms.length > 0) {
      const match = initialRooms.find((r) => r.projectSlug === initialFocusedSlug || r.projectId === initialFocusedSlug);
      if (match) {
        handleSelectRoom(match);
      }
    }
  }, [initialFocusedSlug, initialRooms, handleSelectRoom]);

  // Execute Visitor Command via Parser + Choreography Engine
  const handleExecuteCommand = useCallback((rawInput: string) => {
    const focusedRoomSlug = activeRoom?.projectSlug || null;
    const activeLang = langRef.current;
    const result = executeVisitorCommand(rawInput, crewStateRef.current, focusedRoomSlug, activeLang);
    let nextCrew = result.updatedCrew;
    if (result.choreographyTrigger) {
      const choreo = startVisitorChoreography(
        result.choreographyTrigger,
        choreographyRef.current,
        nextCrew,
        roomsRef.current,
        Date.now(),
        activeLang
      );
      choreographyRef.current = choreo.nextState;
      nextCrew = choreo.nextCrew;
    }
    crewStateRef.current = nextCrew;
    setLastFeedback(result.feedback);

    if (result.feedback.success) {
      setActivityLogs((prev) => [
        {
          id: `log_${Date.now()}`,
          timestamp: new Date().toLocaleTimeString(),
          crewName: activeLang === 'en' ? 'Visitor' : 'Pengunjung',
          projectId: 'campus',
          projectName: activeLang === 'en' ? 'Virtual Campus' : 'Kampus Virtual',
          message: result.feedback.message,
          type: 'command',
        },
        ...prev.slice(0, 40),
      ]);
    }
  }, [activeRoom]);

  // Main Three.js Lifecycle
  useEffect(() => {
    if (!webglSupported) return;
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const width = container.clientWidth || 900;
    const height = container.clientHeight || 620;

    // 1. Camera Setup
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 500);
    const initialCamPos = computeCameraPosition(currentCameraState.current);
    camera.position.set(initialCamPos[0], initialCamPos[1], initialCamPos[2]);
    camera.lookAt(currentCameraState.current.target[0], currentCameraState.current.target[1], currentCameraState.current.target[2]);
    cameraRef.current = camera;

    // 2. Scene Assembly (seeded with expressive alive initial distribution for live diorama!)
    const assembled = assembleProcedural3DCampus(projects);
    const livingCrew = seedInitialLivingCampusDistribution(assembled.crew, assembled.rooms, langRef.current);
    assembled.crew.splice(0, assembled.crew.length, ...livingCrew);
    syncCrewMeshes(assembled.crew, assembled.crewMeshMap);

    sceneRef.current = assembled.scene;
    crewMeshMapRef.current = assembled.crewMeshMap;
    crewStateRef.current = assembled.crew;
    roomsRef.current = assembled.rooms;
    campusObstaclesRef.current = generateCampusObstacles(assembled.rooms, assembled.crew);

    // Clear old runtime refs
    courierActorMeshesRef.current.clear();
    crewCarryMeshesRef.current.clear();

    // Pool Shimmering Water Mesh inside Pool Terrace basin ([-0.8, 0.045, 12.5])
    const poolWaterGeo = new THREE.PlaneGeometry(4.2, 3.4, 8, 8);
    const poolWaterMat = new THREE.MeshStandardMaterial({
      color: 0x22d3ee,
      emissive: 0x0891b2,
      emissiveIntensity: 0.45,
      roughness: 0.12,
      metalness: 0.25,
      transparent: true,
      opacity: 0.88,
    });
    const poolWaterMesh = new THREE.Mesh(poolWaterGeo, poolWaterMat);
    poolWaterMesh.rotation.x = -Math.PI / 2;
    poolWaterMesh.position.set(-0.8, 0.045, 12.5);
    poolWaterMesh.name = 'pool_water_shimmer';
    assembled.scene.add(poolWaterMesh);
    poolWaterMeshRef.current = poolWaterMesh;

    // Reusable Lounge Coffee Table delivery surface container ([0, 0.47, 0])
    const loungeServeGroup = new THREE.Group();
    loungeServeGroup.position.set(0, 0.465, 0);
    loungeServeGroup.visible = false;
    loungeServeGroup.name = 'lounge_table_delivery_prop';
    assembled.scene.add(loungeServeGroup);
    loungeTableServeGroupRef.current = loungeServeGroup;

    // 2b. Enhance with Authentic Blender 5.2.2 LTS Diorama, Rigged 10-Clip Crew & Props
    const enhanceWithKayKitModels = async () => {
      try {
        const {
          loadKayKitCharacterModel,
          getCharacterAnimations,
          loadKayKitFurnitureModel,
          loadKenneyFurnitureModel,
          loadBlenderStudioProp,
          loadBlenderOfficeWorker,
          getBlenderWorkerAnimations,
          resolveAdventurerForProject,
        } = await import('./three/kayKitModelLoader');

        animationMixersRef.current = [];
        crewAnimControllersRef.current.clear();

        // Preload shared delivery props (Pizza Box & Coffee Tray)
        let masterPizzaProp: THREE.Group | null = null;
        let masterCoffeeProp: THREE.Group | null = null;
        try {
          masterPizzaProp = await loadBlenderStudioProp('prop_pizza_box');
          masterCoffeeProp = await loadBlenderStudioProp('prop_coffee_tray');
          if (loungeTableServeGroupRef.current && masterPizzaProp) {
            const tablePizza = masterPizzaProp.clone(true);
            tablePizza.name = 'table_pizza_box';
            tablePizza.scale.setScalar(1.85);
            loungeTableServeGroupRef.current.add(tablePizza);
          }
          if (loungeTableServeGroupRef.current && masterCoffeeProp) {
            const tableCoffee = masterCoffeeProp.clone(true);
            tableCoffee.name = 'table_coffee_tray';
            tableCoffee.scale.setScalar(1.85);
            tableCoffee.visible = false;
            loungeTableServeGroupRef.current.add(tableCoffee);
          }
        } catch {
          // Optional props fallback
        }

        // Helper mapping state -> initial Blender clip
        const pickClipForCrew = (member: ProjectCrewMember3D, isBlender: boolean): string => {
          if (member.startleUntil && Date.now() < member.startleUntil) {
            return isBlender ? 'Wake_Startle' : 'Cheer';
          }
          switch (member.currentState) {
            case 'WALKING':
              if (member.carryingProp && isBlender) return 'Walk_Carry';
              return isBlender ? 'Walk_Cycle' : 'Walking_A';
            case 'EXERCISING':
              if (!isBlender) return 'Cheer';
              return Math.abs(member.currentPos[0] - 1.5) < 0.7 && member.currentPos[2] < -13.2
                ? 'Run_Treadmill'
                : 'Exercise_Workout';
            case 'PLAYING_BILLIARD':
              return isBlender ? 'Play_Billiard' : 'Interact';
            case 'POOL_RELAXING':
              return isBlender ? 'Lie_Lounger_Relax' : 'Sit_Floor_Idle';
            case 'AT_LOUNGE':
              return isBlender ? 'Sit_Sofa_Relax' : 'Sit_Floor_Idle';
            case 'SLEEPING':
              return isBlender ? 'Sleep_Nap' : 'Lie_Idle';
            case 'CELEBRATING':
            case 'STRETCHING':
              return isBlender ? 'Stretch_Cheer' : 'Cheer';
            case 'CHATTING':
              return isBlender ? 'Talk_Chat' : 'Idle';
            case 'AT_PANTRY':
            case 'INSPECTING_SCREEN':
              return isBlender ? 'Idle_Stand' : 'Interact';
            default:
              return isBlender ? 'Sit_Chair_Work' : 'Sit_Chair_Idle';
          }
        };

        // 1. Load Rigged & 10-Clip Animated Blender 5.2.2 LTS Office Workers (KayKit fallback)
        for (let idx = 0; idx < assembled.crew.length; idx++) {
          const member = assembled.crew[idx];
          const charType = resolveAdventurerForProject(member.projectId, idx);
          const workerVariant = idx % 2 === 0 ? 'male' : 'female';
          try {
            let workerMesh: THREE.Group;
            let isBlender = false;
            try {
              workerMesh = await loadBlenderOfficeWorker(member.attire, workerVariant);
              workerMesh.name = `blender_worker_${workerVariant}_${member.id}`;
              workerMesh.userData.isBlenderWorker = true;
              isBlender = true;
            } catch {
              workerMesh = await loadKayKitCharacterModel(charType, member.attire);
              workerMesh.name = `kaykit_${charType}_${member.id}`;
            }
            const parentGroup = assembled.crewMeshMap.get(member.id);
            if (parentGroup && sceneRef.current) {
              parentGroup.clear(); // remove placeholder
              parentGroup.add(workerMesh);

              // Attach hidden carry props for pizza / coffee runner animations (held cleanly in both hands!)
              if (masterPizzaProp || masterCoffeeProp) {
                const carryPizza = (masterPizzaProp ? masterPizzaProp.clone(true) : new THREE.Group());
                carryPizza.position.set(0, 0.94, 0.36);
                carryPizza.scale.setScalar(1.38);
                carryPizza.visible = false;
                const carryCoffee = (masterCoffeeProp ? masterCoffeeProp.clone(true) : new THREE.Group());
                carryCoffee.position.set(0, 0.94, 0.36);
                carryCoffee.scale.setScalar(1.38);
                carryCoffee.visible = false;
                parentGroup.add(carryPizza);
                parentGroup.add(carryCoffee);
                crewCarryMeshesRef.current.set(member.id, { pizza: carryPizza, coffee: carryCoffee });
              }

              // Setup AnimationMixer for BOTH rigged Blender workers (10 clips) and KayKit fallback
              const clips = isBlender
                ? getBlenderWorkerAnimations(workerVariant)
                : getCharacterAnimations(charType);
              if (clips && clips.length > 0) {
                const mixer = new THREE.AnimationMixer(workerMesh);
                const actionsMap = new Map<string, THREE.AnimationAction>();
                clips.forEach((clip) => {
                  actionsMap.set(clip.name, mixer.clipAction(clip));
                });

                const initialClipName = pickClipForCrew(member, isBlender);
                const initialAction =
                  actionsMap.get(initialClipName) ||
                  actionsMap.get('Sit_Chair_Work') ||
                  actionsMap.get('Idle_Stand') ||
                  actionsMap.get('Idle') ||
                  mixer.clipAction(clips[0]);

                // Stagger animation phase so crew never look synchronized like robots
                const dur = initialAction.getClip().duration || 2.0;
                initialAction.time = (idx * 0.43) % dur;
                initialAction.play();

                crewAnimControllersRef.current.set(member.id, {
                  mixer,
                  actions: actionsMap,
                  currentAction: initialAction,
                  currentClipName: initialClipName,
                  isBlender,
                });
                animationMixersRef.current.push(mixer);
              }
            }
          } catch (err) {
            console.warn('[OfficeWorker] Unable to load character:', member.name, err);
          }
        }

        // 2. Replace boxy procedural room shells & desks with Blender 5.2.2 LTS architectural kit
        for (const room of assembled.rooms) {
          const roomGroup = assembled.roomMeshMap.get(room.projectId);
          if (!roomGroup || !sceneRef.current) continue;

          const slug = room.projectSlug.toLowerCase();
          const isWest = room.wing === 'west';
          try {
            const roomShellModule = isWest ? 'env_room_west' : 'env_room_east';
            const blenderRoomShell = await loadBlenderStudioProp(roomShellModule);
            blenderRoomShell.position.set(room.centerPos[0], 0, room.centerPos[2]);
            roomGroup.add(blenderRoomShell);
            roomGroup.children.forEach((ch) => {
              if (ch.userData?.isProceduralShell) {
                ch.visible = false;
              }
            });

            // Replace procedural workstations in this room with redesigned Blender desk+chair setup
            const roomCrew = assembled.crew.filter((c) => c.projectId === room.projectId);
            for (const c of roomCrew) {
              const deskUnit = await loadBlenderStudioProp('office_desk_setup');
              deskUnit.position.set(c.homeDeskPos[0], 0, c.homeDeskPos[2]);
              roomGroup.add(deskUnit);
            }

            // General decorative props for every room: Potted plant & Coat rack near door
            const plant = await loadKenneyFurnitureModel('pottedPlant');
            plant.position.set(room.bounds.minX + 1.2, 0, room.bounds.minZ + 1.2);
            roomGroup.add(plant);

            const coatRack = await loadKenneyFurnitureModel('coatRackStanding');
            coatRack.position.set(isWest ? room.bounds.maxX - 1.2 : room.bounds.minX + 1.2, 0, room.bounds.minZ + 1.2);
            roomGroup.add(coatRack);

            const trash = await loadKenneyFurnitureModel('trashcan');
            trash.position.set(room.centerPos[0] + (isWest ? -4.2 : 4.2), 0, room.bounds.maxZ - 1.2);
            roomGroup.add(trash);

            if (slug === 'dompetnalar') {
              const cabinet = await loadKayKitFurnitureModel('cabinet_medium_decorated');
              cabinet.position.set(room.centerPos[0] - 6.0, 0, room.bounds.minZ + 1.2);
              roomGroup.add(cabinet);

              const couch = await loadKayKitFurnitureModel('couch');
              couch.position.set(room.centerPos[0] + 5.5, 0, room.bounds.minZ + 1.5);
              roomGroup.add(couch);

              const rug = await loadKenneyFurnitureModel('rugRectangle');
              rug.position.set(room.centerPos[0], 0.02, room.centerPos[2]);
              roomGroup.add(rug);

              const bookcase = await loadKenneyFurnitureModel('bookcaseOpen');
              bookcase.position.set(room.centerPos[0] - 5.5, 0, room.bounds.minZ + 0.8);
              roomGroup.add(bookcase);
            } else if (slug === 'idle-master') {
              const armchair = await loadKayKitFurnitureModel('armchair');
              armchair.position.set(room.centerPos[0] + 6.0, 0, room.bounds.minZ + 1.5);
              roomGroup.add(armchair);

              const shelf = await loadKayKitFurnitureModel('shelf_B_large_decorated');
              shelf.position.set(room.centerPos[0] - 5.5, 0, room.bounds.minZ + 1.0);
              roomGroup.add(shelf);

              const lamp = await loadKenneyFurnitureModel('lampRoundFloor');
              lamp.position.set(room.centerPos[0] + 6.5, 0, room.bounds.minZ + 0.8);
              roomGroup.add(lamp);

              const rug = await loadKenneyFurnitureModel('rugRound');
              rug.position.set(room.centerPos[0], 0.02, room.centerPos[2]);
              roomGroup.add(rug);

              const speakerL = await loadKenneyFurnitureModel('speaker');
              speakerL.position.set(room.centerPos[0] - 7.0, 0, room.bounds.maxZ - 2.5);
              roomGroup.add(speakerL);
            } else if (slug === 'mobile-kasir') {
              const cabinet = await loadKayKitFurnitureModel('cabinet_medium_decorated');
              cabinet.position.set(room.centerPos[0] - 5.5, 0, room.bounds.minZ + 1.0);
              roomGroup.add(cabinet);

              const shelf = await loadKayKitFurnitureModel('shelf_B_large_decorated');
              shelf.position.set(room.centerPos[0] + 5.5, 0, room.bounds.minZ + 1.0);
              roomGroup.add(shelf);

              const bench = await loadKayKitFurnitureModel('bench');
              bench.position.set(room.centerPos[0] + 5.5, 0, room.bounds.maxZ - 1.8);
              roomGroup.add(bench);

              const rug = await loadKenneyFurnitureModel('rugRectangle');
              rug.position.set(room.centerPos[0], 0.02, room.centerPos[2]);
              roomGroup.add(rug);
            } else if (slug === 'idle-mining') {
              const cabinet = await loadKayKitFurnitureModel('cabinet_medium_decorated');
              cabinet.position.set(room.centerPos[0] - 5.5, 0, room.bounds.minZ + 1.0);
              roomGroup.add(cabinet);

              const shelf = await loadKayKitFurnitureModel('shelf_B_large_decorated');
              shelf.position.set(room.centerPos[0] + 5.5, 0, room.bounds.minZ + 1.0);
              roomGroup.add(shelf);

              const box = await loadKayKitFurnitureModel('box_A');
              box.position.set(room.centerPos[0] - 6.5, 0, room.bounds.maxZ - 1.5);
              roomGroup.add(box);

              const rug = await loadKenneyFurnitureModel('rugRectangle');
              rug.position.set(room.centerPos[0], 0.02, room.centerPos[2]);
              roomGroup.add(rug);
            } else if (slug === 'worklume') {
              const couch = await loadKenneyFurnitureModel('loungeDesignSofa');
              couch.position.set(room.centerPos[0] - 5.5, 0, room.bounds.minZ + 1.5);
              roomGroup.add(couch);

              const armchair = await loadKenneyFurnitureModel('loungeDesignChair');
              armchair.position.set(room.centerPos[0] + 5.5, 0, room.bounds.minZ + 1.5);
              roomGroup.add(armchair);

              const tableLow = await loadKenneyFurnitureModel('tableCoffee');
              tableLow.position.set(room.centerPos[0] - 5.5, 0, room.bounds.minZ + 3.0);
              roomGroup.add(tableLow);

              const rug = await loadKenneyFurnitureModel('rugRound');
              rug.position.set(room.centerPos[0], 0.02, room.centerPos[2]);
              roomGroup.add(rug);
            } else {
              const styleIdx = room.roomIndex % 3;
              if (room.category === 'GAME') {
                const shelf = await loadKayKitFurnitureModel('shelf_B_large_decorated');
                shelf.position.set(room.centerPos[0] - 5.2, 0, room.bounds.minZ + 1.0);
                roomGroup.add(shelf);
                const lamp = await loadKenneyFurnitureModel('lampRoundFloor');
                lamp.position.set(room.centerPos[0] + 6.0, 0, room.bounds.minZ + 0.9);
                roomGroup.add(lamp);
                const rug = await loadKenneyFurnitureModel(styleIdx === 0 ? 'rugRound' : 'rugRectangle');
                rug.position.set(room.centerPos[0], 0.02, room.centerPos[2]);
                roomGroup.add(rug);
              } else if (styleIdx === 0) {
                const cabinet = await loadKayKitFurnitureModel('cabinet_medium_decorated');
                cabinet.position.set(room.centerPos[0] - 5.2, 0, room.bounds.minZ + 1.0);
                roomGroup.add(cabinet);
                const bookcase = await loadKenneyFurnitureModel('bookcaseOpen');
                bookcase.position.set(room.centerPos[0] + 5.2, 0, room.bounds.minZ + 0.9);
                roomGroup.add(bookcase);
                const rug = await loadKenneyFurnitureModel('rugRectangle');
                rug.position.set(room.centerPos[0], 0.02, room.centerPos[2]);
                roomGroup.add(rug);
              } else if (styleIdx === 1) {
                const couch = await loadKenneyFurnitureModel('loungeDesignSofa');
                couch.position.set(room.centerPos[0] - 5.2, 0, room.bounds.minZ + 1.4);
                roomGroup.add(couch);
                const rug = await loadKenneyFurnitureModel('rugRound');
                rug.position.set(room.centerPos[0], 0.02, room.centerPos[2]);
                roomGroup.add(rug);
              } else {
                const shelf = await loadKayKitFurnitureModel('shelf_B_large_decorated');
                shelf.position.set(room.centerPos[0] - 4.8, 0, room.bounds.minZ + 0.9);
                roomGroup.add(shelf);
                const chair = await loadKenneyFurnitureModel('loungeDesignChair');
                chair.position.set(room.centerPos[0] + 5.5, 0, room.bounds.minZ + 1.4);
                roomGroup.add(chair);
                const rug = await loadKenneyFurnitureModel('rugRound');
                rug.position.set(room.centerPos[0], 0.02, room.centerPos[2]);
                roomGroup.add(rug);
              }
            }
          } catch {
            // Safe fallback
          }
        }

        // Hide procedural workstations now that Blender office_desk_setup units are mounted
        assembled.scene.traverse((obj) => {
          if (obj.userData?.isProceduralWorkstation) {
            obj.visible = false;
          }
        });

        // 3. Load Redesigned Blender Glass Collaboration Lounge Pavilion (Center [0, 0, 0])
        try {
          const blenderLoungePavilion = await loadBlenderStudioProp('env_lounge_pavilion');
          blenderLoungePavilion.position.set(0, 0, 0);
          assembled.scene.add(blenderLoungePavilion);
          assembled.scene.traverse((obj) => {
            if (obj.userData?.isProceduralFacilityProp && obj.userData?.facilityId === 'collaboration_plaza') {
              obj.visible = false;
            }
          });
        } catch {
          // Safe fallback
        }

        // 4. Load Redesigned Blender Pantry Espresso Bar & Bistro ([0, 0, 24])
        try {
          const blenderPantryBar = await loadBlenderStudioProp('env_pantry_bar');
          blenderPantryBar.position.set(0, 0, 25.2);
          assembled.scene.add(blenderPantryBar);
          assembled.scene.traverse((obj) => {
            if (obj.userData?.isProceduralFacilityProp && obj.userData?.facilityId === 'pantry_coffee_bar') {
              obj.visible = false;
            }
          });
        } catch {
          // Safe fallback
        }

        // 5. Place Reception Desk, Side Showcase Kiosks & Edge Planters (keep Highway Corridors X=±10.5 100% clear!)
        try {
          const kioskReception = await loadBlenderStudioProp('studio_showcase_kiosk');
          kioskReception.position.set(-4.2, 0, -20.5);
          kioskReception.rotation.y = Math.PI / 6;
          assembled.scene.add(kioskReception);

          const kioskLounge = await loadBlenderStudioProp('studio_showcase_kiosk');
          kioskLounge.position.set(4.6, 0, -5.0);
          kioskLounge.rotation.y = -Math.PI / 4;
          assembled.scene.add(kioskLounge);

          const receptionDesk = await loadBlenderStudioProp('env_reception_desk');
          receptionDesk.position.set(0, 0, -25.0);
          assembled.scene.add(receptionDesk);
          assembled.scene.traverse((obj) => {
            if (obj.userData?.isProceduralFacilityProp && obj.userData?.facilityId === 'reception') {
              obj.visible = false;
            }
          });

          const planterCoords: Array<[number, number, number]> = [
            [-5.2, 0, -19.5],
            [5.2, 0, -19.5],
            [5.2, 0, 19.5],
          ];
          for (const [px, py, pz] of planterCoords) {
            const planter = await loadBlenderStudioProp('studio_planter');
            planter.position.set(px, py, pz);
            assembled.scene.add(planter);
          }

          // 7. New Blender Sport & Billiard Recreation Zone ([0, 0, -12.5]) & Pool Deck Terrace ([0, 0, +12.5])
          try {
            const sportZone = await loadBlenderStudioProp('env_sport_recreation_zone');
            sportZone.position.set(0, 0, -12.5);
            assembled.scene.add(sportZone);
          } catch {
            // Optional fallback
          }

          try {
            const poolTerrace = await loadBlenderStudioProp('env_pool_terrace');
            poolTerrace.position.set(0, 0, 12.5);
            assembled.scene.add(poolTerrace);
          } catch {
            // Optional fallback
          }

          // 8. Pre-create reusable Courier NPC actors for /pizza and /kopi choreography
          try {
            const registerCourierActor = (
              key: 'pizza' | 'coffee',
              mesh: THREE.Group,
              propGroup: THREE.Group,
              variant: 'male' | 'female'
            ) => {
              const clips = getBlenderWorkerAnimations(variant);
              const mixer = new THREE.AnimationMixer(mesh);
              const actions = new Map<string, THREE.AnimationAction>();
              clips.forEach((cl) => actions.set(cl.name, mixer.clipAction(cl)));
              const initClip = actions.get('Walk_Carry') || actions.get('Walk_Cycle') || mixer.clipAction(clips[0]);
              if (initClip) initClip.play();
              courierActorMeshesRef.current.set(key, {
                group: propGroup,
                mixer,
                propMesh: propGroup.children.find((ch) => ch.name === 'courier_prop') as THREE.Group,
                actions,
                currentClip: actions.has('Walk_Carry') ? 'Walk_Carry' : 'Walk_Cycle',
                currentAction: initClip || null,
              });
            };

            const pizzaCourierMesh = await loadBlenderOfficeWorker(
              {
                skinTone: '#e0ac69',
                hairColor: '#1f1a17',
                hairStyle: 'short_neat',
                topType: 'polo_cardigan',
                topColor: '#dc2626',
                accentColor: '#fef3c7',
                pantsColor: '#1e293b',
                shoesColor: '#f8fafc',
              },
              'male'
            );
            const pizzaBoxClone = masterPizzaProp ? masterPizzaProp.clone(true) : new THREE.Group();
            pizzaBoxClone.name = 'courier_prop';
            pizzaBoxClone.position.set(0, 0.94, 0.38);
            pizzaBoxClone.scale.setScalar(1.42);
            const pizzaGroup = new THREE.Group();
            pizzaGroup.name = 'npc_pizza_courier';
            pizzaGroup.visible = false;
            pizzaGroup.add(pizzaCourierMesh);
            pizzaGroup.add(pizzaBoxClone);
            assembled.scene.add(pizzaGroup);
            registerCourierActor('pizza', pizzaCourierMesh, pizzaGroup, 'male');

            const baristaMesh = await loadBlenderOfficeWorker(
              {
                skinTone: '#f3d2b3',
                hairColor: '#2b1d14',
                hairStyle: 'bob_cut',
                topType: 'vest_formal',
                topColor: '#78350f',
                accentColor: '#f59e0b',
                pantsColor: '#18181b',
                shoesColor: '#f8fafc',
              },
              'female'
            );
            const coffeeTrayClone = masterCoffeeProp ? masterCoffeeProp.clone(true) : new THREE.Group();
            coffeeTrayClone.name = 'courier_prop';
            coffeeTrayClone.position.set(0, 0.94, 0.38);
            coffeeTrayClone.scale.setScalar(1.42);
            const baristaGroup = new THREE.Group();
            baristaGroup.name = 'npc_coffee_barista';
            baristaGroup.visible = false;
            baristaGroup.add(baristaMesh);
            baristaGroup.add(coffeeTrayClone);
            assembled.scene.add(baristaGroup);
            registerCourierActor('coffee', baristaMesh, baristaGroup, 'female');
          } catch {
            // Headless fallback
          }
        } catch {
          // Safe fallback
        }
      } catch {
        // Silently retain procedural mesh in headless environments
      }
    };
    enhanceWithKayKitModels();

    // 3. WebGL Renderer with warm ACESFilmicToneMapping
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        powerPreference: 'high-performance',
      });
      renderer.setSize(width, height);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.05;
      rendererRef.current = renderer;
    } catch {
      return;
    }

    // 4. Resize Observer
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = entry.contentRect.width;
        const h = Math.max(entry.contentRect.height, 580);
        if (w > 0 && h > 0) {
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
          renderer.setSize(w, h);
        }
      }
    });
    resizeObserver.observe(container);

    // 5. Animation Frame Loop
    let animationFrameId: number;
    let lastTime = performance.now();
    let decisionTimer = 0;
    let dialogueTimer = 0;
    let overlaySyncTimer = 0;

    const animate = (time: number) => {
      animationFrameId = requestAnimationFrame(animate);

      const deltaMs = time - lastTime;
      const deltaSec = Math.min(deltaMs / 1000, 0.1);
      lastTime = time;
      const wallNow = Date.now();

      // Update KayKit AnimationMixers & Blender Worker procedural animations
      animationMixersRef.current.forEach((mixer) => mixer.update(deltaSec));

      // Shimmer Pool Terrace water plane smoothly
      if (poolWaterMeshRef.current) {
        const wMat = poolWaterMeshRef.current.material as THREE.MeshStandardMaterial;
        wMat.emissiveIntensity = 0.42 + Math.sin(time * 0.0025) * 0.12;
        poolWaterMeshRef.current.position.y = 0.045 + Math.sin(time * 0.002) * 0.006;
      }

      // Dynamically blend rigged Blender (12 NLA clips) or KayKit fallback animations based on crew state
      crewStateRef.current.forEach((c) => {
        const ctrl = crewAnimControllersRef.current.get(c.id);
        if (ctrl) {
          // Track actual ground displacement so temporarily paused walking crew never tread in place!
          const prevMotion = crewMotionCheckRef.current.get(c.id);
          const movedDist = prevMotion
            ? Math.hypot(c.currentPos[0] - prevMotion.x, c.currentPos[2] - prevMotion.z)
            : 1.0;
          const nextStallSec =
            c.currentState === 'WALKING' && movedDist < 0.004
              ? (prevMotion?.stalledSec || 0) + deltaSec
              : 0;
          crewMotionCheckRef.current.set(c.id, {
            x: c.currentPos[0],
            z: c.currentPos[2],
            stalledSec: nextStallSec,
          });

          let targetClip = ctrl.isBlender ? 'Sit_Chair_Work' : 'Sit_Chair_Idle';
          if (c.startleUntil && wallNow < c.startleUntil) {
            targetClip = ctrl.isBlender ? 'Wake_Startle' : 'Cheer';
          } else if (c.currentState === 'WALKING') {
            if (nextStallSec > 0.25) {
              targetClip = ctrl.isBlender ? 'Idle_Stand' : 'Idle';
            } else if (c.carryingProp && ctrl.isBlender) {
              targetClip = 'Walk_Carry';
            } else {
              targetClip = ctrl.isBlender ? 'Walk_Cycle' : 'Walking_A';
            }
          } else if (c.currentState === 'EXERCISING') {
            if (!ctrl.isBlender) {
              targetClip = 'Cheer';
            } else {
              targetClip =
                Math.abs(c.currentPos[0] - 1.5) < 0.7 && c.currentPos[2] < -13.2
                  ? 'Run_Treadmill'
                  : 'Exercise_Workout';
            }
          } else if (c.currentState === 'PLAYING_BILLIARD') {
            targetClip = ctrl.isBlender ? 'Play_Billiard' : 'Interact';
          } else if (c.currentState === 'AT_PANTRY' || c.currentState === 'INSPECTING_SCREEN') {
            targetClip = ctrl.isBlender ? 'Idle_Stand' : 'Interact';
          } else if (c.currentState === 'POOL_RELAXING') {
            targetClip = ctrl.isBlender ? 'Lie_Lounger_Relax' : 'Sit_Floor_Idle';
          } else if (c.currentState === 'AT_LOUNGE') {
            targetClip = ctrl.isBlender ? 'Sit_Sofa_Relax' : 'Sit_Floor_Idle';
          } else if (c.currentState === 'SLEEPING') {
            targetClip = ctrl.isBlender ? 'Sleep_Nap' : 'Lie_Idle';
          } else if (c.currentState === 'CELEBRATING' || c.currentState === 'STRETCHING') {
            targetClip = ctrl.isBlender ? 'Stretch_Cheer' : 'Cheer';
          } else if (c.currentState === 'CHATTING') {
            targetClip = ctrl.isBlender ? 'Talk_Chat' : 'Idle';
          }

          if (ctrl.currentClipName !== targetClip) {
            const nextAction =
              ctrl.actions.get(targetClip) ||
              ctrl.actions.get('Idle_Stand') ||
              ctrl.actions.get('Walk_Cycle') ||
              ctrl.actions.get('Walking_A') ||
              ctrl.actions.get('Idle') ||
              ctrl.actions.get('Sit_Chair_Idle');

            if (nextAction && nextAction !== ctrl.currentAction) {
              if (ctrl.currentAction) {
                ctrl.currentAction.fadeOut(0.22);
              }
              nextAction.reset().fadeIn(0.22).play();
              ctrl.currentAction = nextAction;
              ctrl.currentClipName = targetClip;
            }
          }
        }
      });

      // Camera lerp & convergence detection
      currentCameraState.current = stepCameraInterpolation(
        currentCameraState.current,
        desiredCameraState.current,
        0.08
      );
      if (isAutoTransitioning.current) {
        const distErr = Math.hypot(
          desiredCameraState.current.target[0] - currentCameraState.current.target[0],
          desiredCameraState.current.target[2] - currentCameraState.current.target[2]
        );
        const zoomErr = Math.abs(desiredCameraState.current.distance - currentCameraState.current.distance);
        if (distErr < 0.08 && zoomErr < 0.15) {
          isAutoTransitioning.current = false;
        }
      }
      const camPos = computeCameraPosition(currentCameraState.current);
      camera.position.set(camPos[0], camPos[1], camPos[2]);
      camera.lookAt(
        currentCameraState.current.target[0],
        currentCameraState.current.target[1],
        currentCameraState.current.target[2]
      );

      // Step Active Visitor Choreography (Pizza Courier & Coffee Barista)
      const choreoStep = stepVisitorChoreography(
        choreographyRef.current,
        crewStateRef.current,
        deltaSec,
        wallNow,
        langRef.current
      );
      choreographyRef.current = choreoStep.nextState;
      crewStateRef.current = choreoStep.nextCrew;

      // Sync Courier Actor Meshes, Animations (Walk_Carry / Idle_Stand / Walk_Cycle) & Props
      const syncCourierVisual = (
        key: 'pizza' | 'coffee',
        deliv: typeof choreographyRef.current.deliveries[number] | undefined
      ) => {
        const actor = courierActorMeshesRef.current.get(key);
        if (!actor) return;
        actor.group.visible = Boolean(deliv && !deliv.courierGone);
        if (deliv && !deliv.courierGone) {
          actor.group.position.set(deliv.courierPos[0], deliv.courierPos[1], deliv.courierPos[2]);
          actor.group.rotation.y = deliv.courierFacingY;
          if (actor.propMesh) actor.propMesh.visible = deliv.courierCarrying;
          const desiredClip = deliv.courierWaiting
            ? 'Idle_Stand'
            : deliv.courierCarrying
              ? 'Walk_Carry'
              : 'Walk_Cycle';
          if (actor.currentClip !== desiredClip) {
            const nextAct = actor.actions.get(desiredClip) || actor.actions.get('Walk_Cycle');
            if (nextAct && nextAct !== actor.currentAction) {
              if (actor.currentAction) actor.currentAction.fadeOut(0.18);
              nextAct.reset().fadeIn(0.18).play();
              actor.currentAction = nextAct;
              actor.currentClip = desiredClip;
            }
          }
          actor.mixer.update(deltaSec);
        }
      };

      const activePizzaDeliv = choreographyRef.current.deliveries.find((d) => d.kind === 'pizza');
      const activeCoffeeDeliv = choreographyRef.current.deliveries.find((d) => d.kind === 'coffee');
      syncCourierVisual('pizza', activePizzaDeliv);
      syncCourierVisual('coffee', activeCoffeeDeliv);

      // Sync Runner Carry Props & Lounge Coffee Table Prop
      crewStateRef.current.forEach((c) => {
        const carry = crewCarryMeshesRef.current.get(c.id);
        if (carry) {
          carry.pizza.visible = c.carryingProp === 'pizza';
          carry.coffee.visible = c.carryingProp === 'coffee';
        }
      });
      if (loungeTableServeGroupRef.current) {
        const hasTablePizza = choreographyRef.current.deliveries.some((d) => d.kind === 'pizza' && d.tablePropPos);
        const hasTableCoffee = choreographyRef.current.deliveries.some((d) => d.kind === 'coffee' && d.tablePropPos);
        loungeTableServeGroupRef.current.visible = hasTablePizza || hasTableCoffee;
        loungeTableServeGroupRef.current.children.forEach((ch) => {
          if (ch.name === 'table_pizza_box') ch.visible = hasTablePizza;
          if (ch.name === 'table_coffee_tray') ch.visible = hasTableCoffee;
        });
      }

      // Autonomous Movement step with obstacle collision resolution
      const moveResult = stepCrewMovement(
        crewStateRef.current,
        deltaSec,
        wallNow,
        campusObstaclesRef.current,
        langRef.current
      );
      crewStateRef.current = moveResult.updatedCrew;
      if (moveResult.arrivedLogs.length > 0) {
        setActivityLogs((prev) => [...moveResult.arrivedLogs, ...prev.slice(0, 40)]);
      }

      // Random Decision timer (~every 3.5s across all rooms)
      decisionTimer += deltaMs;
      if (decisionTimer > 3500) {
        decisionTimer = 0;
        const decResult = evaluateRandomDecisions(
          crewStateRef.current,
          wallNow,
          roomsRef.current,
          langRef.current
        );
        crewStateRef.current = decResult.updatedCrew;
        if (decResult.decisionLogs.length > 0) {
          setActivityLogs((prev) => [...decResult.decisionLogs, ...prev.slice(0, 40)]);
        }
      }

      // Dialogue & Thought Bubbles timer (~every 4s)
      dialogueTimer += deltaMs;
      if (dialogueTimer > 4000) {
        dialogueTimer = 0;
        crewStateRef.current = evaluateAutonomousBubbles(
          crewStateRef.current,
          wallNow,
          langRef.current
        );
      }

      // Clean expired bubbles
      crewStateRef.current = updateBubbleExpirations(crewStateRef.current, wallNow);

      // Sync 3D Mesh positions & elevation adjustments (treadmill belt + yoga mat surface)
      syncCrewMeshes(crewStateRef.current, crewMeshMapRef.current);
      crewStateRef.current.forEach((c) => {
        if (c.currentState === 'EXERCISING') {
          const mesh = crewMeshMapRef.current.get(c.id);
          if (mesh) {
            mesh.position.y = Math.abs(c.currentPos[0] - 1.5) < 0.7 ? 0.14 : 0.05;
          }
        }
      });

      // Update HUD Name Pills, Bubbles & Debug Snapshot (~8Hz throttle to keep React ultra crisp)
      overlaySyncTimer += deltaMs;
      if (overlaySyncTimer > 120) {
        overlaySyncTimer = 0;
        const active = crewStateRef.current
          .map((c) => c.activeChatBubble)
          .filter((b): b is ChatBubbleData => Boolean(b));
        setActiveBubbles(active);

        // Select prioritized highlights for compact Name Pills so 20-office view stays crisp & readable
        const focusedId = selectedRoomIdRef.current;
        const focusedRoomObj = focusedId
          ? roomsRef.current.find((r) => r.roomId === focusedId || r.projectSlug === focusedId)
          : null;
        const focusedRoomCrew = focusedRoomObj
          ? crewStateRef.current.filter((c) => c.projectId === focusedRoomObj.projectId)
          : [];

        const pillCandidates = [
          ...focusedRoomCrew,
          ...crewStateRef.current.filter((c) => c.startleUntil && wallNow < c.startleUntil),
          ...crewStateRef.current.filter((c) => c.carryingProp),
          ...crewStateRef.current.filter((c) => c.currentState === 'PLAYING_BILLIARD' || c.currentState === 'EXERCISING'),
          ...crewStateRef.current.filter((c) => c.currentState === 'AT_LOUNGE' || c.currentState === 'POOL_RELAXING'),
          ...crewStateRef.current.filter((c) => c.currentState === 'WORKING_AT_DESK').slice(0, 4),
        ];
        const maxPills = focusedRoomObj ? 12 : 14;
        const uniquePills: typeof pillCandidates = [];
        const seenIds = new Set<string>();
        for (const cand of pillCandidates) {
          if (!seenIds.has(cand.id) && uniquePills.length < maxPills) {
            seenIds.add(cand.id);
            uniquePills.push(cand);
          }
        }
        setCrewOverlayTags(
          uniquePills.map((c) => ({
            id: c.id,
            name: c.name,
            state: c.currentState,
            worldPos: [c.currentPos[0], c.currentPos[1] + 1.92, c.currentPos[2]],
            isStartled: Boolean(c.startleUntil && wallNow < c.startleUntil),
          }))
        );

        const highlight = pillCandidates[0] || crewStateRef.current[0];
        if (highlight) {
          setSpotlightCrew({
            name: highlight.name,
            role: highlight.role,
            projectName: highlight.projectName,
            activity: highlight.currentActivityLog,
          });
        }
      }

      // Expose read-only live telemetry for Anti-Fake-Pass automated Chrome verification
      if (typeof window !== 'undefined') {
        const stateCounts: Record<string, number> = {};
        const sampleClips: Record<string, { clip: string; time: number }> = {};
        let boneSig = 0;
        crewStateRef.current.forEach((c, idx) => {
          stateCounts[c.currentState] = (stateCounts[c.currentState] || 0) + 1;
          const ctrl = crewAnimControllersRef.current.get(c.id);
          if (ctrl && idx < 6) {
            sampleClips[c.name] = {
              clip: ctrl.currentClipName,
              time: Number((ctrl.currentAction?.time || 0).toFixed(3)),
            };
          }
          if (idx < 8) {
            const grp = crewMeshMapRef.current.get(c.id);
            grp?.traverse((node) => {
              if ((node as THREE.Bone).isBone && (node.name === 'chest' || node.name === 'forearm.L' || node.name === 'head')) {
                boneSig +=
                  Math.abs(node.quaternion.x) +
                  Math.abs(node.quaternion.y) +
                  Math.abs(node.quaternion.z);
              }
            });
          }
        });
        let stalledWalkers = 0;
        crewMotionCheckRef.current.forEach((m) => {
          if (m.stalledSec > 0.35) stalledWalkers++;
        });
        (window as unknown as Record<string, unknown>).__sleepyKoalaOfficeDebug = {
          crewCount: crewStateRef.current.length,
          stateCounts,
          sampleClips,
          stalledWalkers,
          boneSignature: Number(boneSig.toFixed(4)),
          deliveries: choreographyRef.current.deliveries.map((d) => {
            const runner = crewStateRef.current.find((c) => c.id === d.runnerCrewId);
            return {
              kind: d.kind,
              phase: d.phase,
              courierPos: d.courierPos,
              courierWaiting: Boolean(d.courierWaiting),
              courierCarrying: d.courierCarrying,
              courierGone: Boolean(d.courierGone),
              runnerName: runner?.name || d.runnerCrewId,
              runnerCarry: runner?.carryingProp || null,
              runnerPos: runner?.currentPos || null,
              tablePropPos: d.tablePropPos,
            };
          }),
        };
      }

      // Render Scene
      renderer.render(assembled.scene, camera);
    };

    animationFrameId = requestAnimationFrame(animate);

    // Cleanup
    return () => {
      cancelAnimationFrame(animationFrameId);
      resizeObserver.disconnect();
      renderer.dispose();
    };
  }, [webglSupported, projects]);

  // Pointer Drag Handlers (Supports 360° Orbit & Ground-Plane Drag Pan)
  const handlePointerDown = (e: React.PointerEvent) => {
    if (isAutoTransitioning.current) {
      isAutoTransitioning.current = false;
      desiredCameraState.current = {
        ...currentCameraState.current,
        target: [...currentCameraState.current.target],
      };
    }
    isDragging.current = true;
    previousPointer.current = { x: e.clientX, y: e.clientY };
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging.current) return;
    const dx = e.clientX - previousPointer.current.x;
    const dy = e.clientY - previousPointer.current.y;
    previousPointer.current = { x: e.clientX, y: e.clientY };

    if (controlMode === 'pan') {
      if (e.buttons === 2 || e.shiftKey || e.altKey) {
        // Orbit rotation on right-click / shift-drag
        const speed = 0.006;
        desiredCameraState.current.orbitAngleHorizontal -= dx * speed;
        desiredCameraState.current.orbitAngleVertical = Math.max(
          Math.PI / 8, // ~22° min
          Math.min(Math.PI / 3, desiredCameraState.current.orbitAngleVertical + dy * speed) // ~60° max
        );
      } else {
        // Primary Free Ground Drag Pan
        desiredCameraState.current = applyCameraPan(
          desiredCameraState.current,
          dx,
          dy,
          0.055
        );
      }
    } else {
      if (e.buttons === 2 || e.shiftKey || e.altKey) {
        // Pan on secondary drag
        desiredCameraState.current = applyCameraPan(
          desiredCameraState.current,
          dx,
          dy,
          0.055
        );
      } else {
        // Primary Orbit rotation
        const speed = 0.006;
        desiredCameraState.current.orbitAngleHorizontal -= dx * speed;
        desiredCameraState.current.orbitAngleVertical = Math.max(
          Math.PI / 8, // ~22° min
          Math.min(Math.PI / 3, desiredCameraState.current.orbitAngleVertical + dy * speed) // ~60° max
        );
      }
    }
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    isDragging.current = false;
    try {
      (e.target as HTMLElement).releasePointerCapture(e.pointerId);
    } catch {
      // safe fallback
    }
  };

  // Cursor-directed wheel zoom
  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    if (isAutoTransitioning.current) {
      isAutoTransitioning.current = false;
      desiredCameraState.current = {
        ...currentCameraState.current,
        target: [...currentCameraState.current.target],
      };
    }
    const zoomDelta = e.deltaY * 0.04;
    desiredCameraState.current = applyPointerZoom(
      desiredCameraState.current,
      zoomDelta,
      14,
      85
    );
  };

  // Helper to project 3D coordinates to Screen %
  const projectToScreen = (worldPos: [number, number, number]) => {
    if (!cameraRef.current || !containerRef.current) return { left: '50%', top: '50%', visible: false };
    const vec = new THREE.Vector3(worldPos[0], worldPos[1], worldPos[2]);
    vec.project(cameraRef.current);

    // If point is behind camera, hide it
    if (vec.z > 1) return { left: '-999px', top: '-999px', visible: false };

    const x = (vec.x * 0.5 + 0.5) * 100;
    const y = (-(vec.y * 0.5) + 0.5) * 100;
    return { left: `${x}%`, top: `${y}%`, visible: true };
  };

  const vo = locale.virtualOffice;

  // WebGL Fallback View
  if (!webglSupported) {
    return (
      <div className="p-8 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-card)] text-center space-y-4">
        <Building2 className="w-12 h-12 text-[var(--accent-text)] mx-auto" />
        <h3 className="text-xl font-bold text-[var(--text-heading-primary)]">
          {vo.webglUnavailableTitle}
        </h3>
        <p className="text-xs text-[var(--text-body)] max-w-md mx-auto">
          {vo.webglUnavailableDesc}
        </p>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className={`relative w-full rounded-3xl border border-[var(--border-subtle)] bg-[#0F1218] overflow-hidden select-none ${className}`}
      style={{ minHeight: isMobile ? '500px' : '620px' }}
      data-testid="three-campus-canvas-container"
      onContextMenu={(e) => e.preventDefault()} // prevent default right-click context menu so right-drag pan is smooth
    >
      {/* 1. Interactive 3D WebGL Canvas */}
      <canvas
        ref={canvasRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onWheel={handleWheel}
        className="w-full h-[500px] sm:h-[620px] block cursor-grab active:cursor-grabbing touch-none"
        data-testid="three-campus-canvas"
      />

      {/* 2. Top Room Navigator Toolbar (Responsive Mobile-Safe, Zero Neon) */}
      <div className="absolute top-3 left-3 right-3 z-20 flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 pointer-events-none">
        <div className="flex flex-nowrap items-center gap-1.5 pointer-events-auto bg-[var(--bg-card)]/95 backdrop-blur-md p-1.5 rounded-xl border border-[var(--border-subtle)] min-w-0 flex-1 max-w-full overflow-x-auto scrollbar-none">
          <button
            type="button"
            onClick={() => handleSelectRoom(null)}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold transition-colors shrink-0 flex items-center gap-1.5 cursor-pointer ${
              !selectedRoomId
                ? 'bg-[var(--accent-soft)] text-[var(--accent-text)] border border-[var(--accent-border)]'
                : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-heading-primary)] border border-[var(--border-subtle)]'
            }`}
          >
            <Compass className="w-3.5 h-3.5" />
            <span>{vo.overviewBtn}</span>
          </button>

          <span
            data-testid="campus-room-count-badge"
            className="px-2.5 py-1 rounded-lg text-[11px] font-mono font-bold bg-[var(--accent-soft)] text-[var(--accent-text)] border border-[var(--accent-border)] shrink-0 whitespace-nowrap"
          >
            {initialRooms.length} {lang === 'en' ? 'Offices' : 'Kantor'}
          </span>

          {initialRooms.map((r) => {
            const isSelected = selectedRoomId === r.roomId;
            return (
              <button
                key={r.roomId}
                type="button"
                onClick={() => handleSelectRoom(r)}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold transition-colors shrink-0 flex items-center gap-1.5 cursor-pointer ${
                  isSelected
                    ? 'bg-[var(--accent-soft)] text-[var(--accent-text)] border border-[var(--accent-border)]'
                    : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-heading-primary)] border border-[var(--border-subtle)]'
                }`}
              >
                <span>{r.projectName}</span>
              </button>
            );
          })}
        </div>

        {/* View Mode (Orbit vs Pan), Zoom, and Reset Controls */}
        <div className="flex items-center gap-1.5 pointer-events-auto bg-[var(--bg-card)]/95 backdrop-blur-md p-1.5 rounded-xl border border-[var(--border-subtle)] shrink-0">
          {/* Mode Switcher: Orbit vs Pan */}
          <button
            type="button"
            onClick={() => setControlMode((prev) => (prev === 'orbit' ? 'pan' : 'orbit'))}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-mono font-bold transition-colors flex items-center gap-1.5 cursor-pointer ${
              controlMode === 'pan'
                ? 'bg-[var(--accent-soft)] text-[var(--accent-text)] border border-[var(--accent-border)]'
                : 'bg-[var(--bg-surface)] text-[var(--text-body)] hover:text-[var(--text-heading-primary)] border border-[var(--border-subtle)]'
            }`}
            title={controlMode === 'pan' ? vo.panTitle : vo.orbitTitle}
          >
            {controlMode === 'pan' ? (
              <>
                <Move className="w-3.5 h-3.5 text-[var(--accent-text)]" />
                <span className="hidden sm:inline">{vo.panLabel}</span>
              </>
            ) : (
              <>
                <RotateCw className="w-3.5 h-3.5 text-[var(--accent-text)]" />
                <span className="hidden sm:inline">{vo.orbitLabel}</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              desiredCameraState.current = applyPointerZoom(desiredCameraState.current, -10);
            }}
            className="p-1.5 rounded-xl text-[var(--text-secondary)] hover:text-[var(--text-heading-primary)] hover:bg-[var(--bg-surface)] transition-colors cursor-pointer"
            title={vo.zoomInTitle}
          >
            <Maximize2 className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => {
              desiredCameraState.current = applyPointerZoom(desiredCameraState.current, 10);
            }}
            className="p-1.5 rounded-xl text-[var(--text-secondary)] hover:text-[var(--text-heading-primary)] hover:bg-[var(--bg-surface)] transition-colors cursor-pointer"
            title={vo.zoomOutTitle}
          >
            <Minimize2 className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => handleSelectRoom(null)}
            className="p-1.5 rounded-xl text-[var(--text-secondary)] hover:text-[var(--text-heading-primary)] hover:bg-[var(--bg-surface)] transition-colors cursor-pointer"
            title={vo.resetTitle}
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 3. Compact Reference-Grade Crew Name Pills + Floating Chat Bubbles (Projected Over Canvas) */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-10">
        {crewOverlayTags.map((tag) => {
          const screenPos = projectToScreen(tag.worldPos);
          if (!screenPos.visible) return null;
          const dotColor =
            tag.isStartled
              ? 'bg-red-400 animate-ping'
              : tag.state === 'WORKING_AT_DESK'
                ? 'bg-emerald-400'
                : 'bg-amber-400';

          return (
            <div
              key={`pill_${tag.id}`}
              className="absolute -translate-x-1/2 -translate-y-full pointer-events-none transition-all duration-150"
              style={{ left: screenPos.left, top: screenPos.top }}
            >
              <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-[#0F172A]/85 border border-white/15 text-white shadow-md text-[10px] font-medium whitespace-nowrap backdrop-blur-sm">
                <span className={`w-1.5 h-1.5 rounded-full ${dotColor}`} />
                <span>{tag.isStartled ? `❗ ${tag.name}` : tag.name}</span>
              </div>
            </div>
          );
        })}

        {activeBubbles.map((bubble) => {
          const screenPos = projectToScreen(bubble.worldPos);
          if (!screenPos.visible) return null;

          return (
            <div
              key={bubble.id}
              className="absolute -translate-x-1/2 -translate-y-full transition-all duration-200 pointer-events-none"
              style={{ left: screenPos.left, top: screenPos.top }}
            >
              <div className="px-3 py-1.5 rounded-2xl border border-[var(--border-default)] bg-[var(--bg-card)]/95 backdrop-blur-md text-[var(--text-heading-primary)] shadow-2xl text-[11px] font-medium max-w-[220px] text-center">
                <span className="text-[10px] text-[var(--accent-text)] font-bold block truncate">
                  {bubble.speakerName}
                </span>
                <span className="leading-tight block">{bubble.text}</span>
              </div>
              <div className="w-2 h-2 bg-[var(--bg-card)] border-r border-b border-[var(--border-default)] rotate-45 mx-auto -mt-1" />
            </div>
          );
        })}
      </div>

      {/* 3b. Spotlight Activity Vignette Card (Top-Left below toolbar on desktop, hidden on narrow mobile) */}
      {spotlightCrew && !activeRoom && (
        <div className="hidden md:block absolute top-16 left-4 z-15 max-w-[250px] pointer-events-none">
          <div className="px-3.5 py-2.5 rounded-2xl bg-[#0F172A]/85 border border-white/15 backdrop-blur-md text-white shadow-xl">
            <div className="text-[11px] font-bold text-amber-300 truncate">
              {spotlightCrew.name} · {spotlightCrew.projectName}
            </div>
            <p className="text-[11px] text-slate-200 leading-snug line-clamp-2 mt-0.5">
              {spotlightCrew.activity}
            </p>
          </div>
        </div>
      )}

      {/* 4. Project Room Focus Drawer (Displays when a Room is Selected) */}
      {activeRoom && (
        <div className="absolute left-4 right-4 bottom-4 sm:left-auto sm:right-4 sm:bottom-4 sm:top-20 z-20 w-auto sm:w-80 max-h-[50vh] sm:max-h-none pointer-events-auto">
          <div className="h-full rounded-3xl border border-[var(--border-default)] bg-[var(--bg-card)]/95 backdrop-blur-lg shadow-2xl p-4 sm:p-5 flex flex-col justify-between overflow-y-auto space-y-3 sm:space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
                <div>
                  <span className="text-[10px] font-mono text-[var(--accent-text)] uppercase tracking-wider block">
                    {activeRoom.category}
                  </span>
                  <h4 className="text-base font-bold text-[var(--text-heading-primary)]">
                    {activeRoom.projectName}
                  </h4>
                </div>
                <button
                  type="button"
                  onClick={() => handleSelectRoom(null)}
                  className="px-2.5 py-1 rounded-lg bg-[var(--bg-surface)] hover:bg-[var(--bg-card-hover)] text-[var(--text-secondary)] hover:text-[var(--text-heading-primary)] border border-[var(--border-subtle)] text-xs font-mono transition-colors cursor-pointer"
                  title={vo.closeRoomTitle}
                >
                  {vo.closeRoom}
                </button>
              </div>

              {/* In Room Crew */}
              <div className="space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text-heading-secondary)]">
                  <Users className="w-3.5 h-3.5 text-[var(--accent-text)]" />
                  <span>{vo.inRoomLabel} ({activeRoomCrew.inside.length}):</span>
                </div>
                <div className="space-y-1.5">
                  {activeRoomCrew.inside.map((c) => (
                    <div
                      key={c.id}
                      className="p-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs flex items-center justify-between"
                    >
                      <div>
                        <span className="font-semibold text-[var(--text-heading-primary)] block">{c.name}</span>
                        <span className="text-[10px] text-[var(--text-metadata)]">{c.deskItem}</span>
                      </div>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[var(--accent-soft)] text-[var(--accent-text)] border border-[var(--accent-border)]">
                        {c.isSleeping ? vo.statusSleeping : vo.statusFocus}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Away Crew */}
              {activeRoomCrew.away.length > 0 && (
                <div className="space-y-2 pt-2 border-t border-[var(--border-subtle)]">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text-secondary)]">
                    <Compass className="w-3.5 h-3.5 text-[var(--text-secondary)]" />
                    <span>{vo.awayLabel} ({activeRoomCrew.away.length}):</span>
                  </div>
                  <div className="space-y-1.5">
                    {activeRoomCrew.away.map((c) => (
                      <div
                        key={c.id}
                        className="p-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs space-y-0.5"
                      >
                        <span className="font-semibold text-[var(--text-heading-primary)] block">{c.name}</span>
                        <p className="text-[11px] text-[var(--text-body)]">{c.currentActivityLog}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Room Footer Action */}
            <div className="pt-3 border-t border-[var(--border-subtle)] space-y-2">
              <SakugaButton
                to={isCoreProjectSlug(activeRoom.projectSlug) ? `/projects/${activeRoom.projectSlug}` : '/projects'}
                variant="primary"
                size="sm"
                className="w-full"
              >
                <span>
                  {isCoreProjectSlug(activeRoom.projectSlug)
                    ? `${vo.roomDetailCta} ${activeRoom.projectName}`
                    : lang === 'en'
                      ? `Open Workspace Catalog (${activeRoom.projectName})`
                      : `Buka Katalog Workspace (${activeRoom.projectName})`}
                </span>
                <ArrowRight className="w-3.5 h-3.5" />
              </SakugaButton>
            </div>
          </div>
        </div>
      )}

      {/* 5. Bottom Interactive Command Console Bar */}
      <div className="absolute bottom-4 left-4 right-4 sm:right-auto sm:w-[480px] z-20 pointer-events-auto">
        <VisitorCommandConsole
          onExecuteCommand={handleExecuteCommand}
          lastFeedback={lastFeedback}
          focusedProjectName={activeRoom?.projectName || null}
          isDefaultMinimized={isMobile}
        />
      </div>
    </div>
  );
};
