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
import { Link } from 'react-router-dom';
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
} from '../../data/virtualOffice3DConfig';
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
}

  // Simulation & State
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);
  const [lastFeedback, setLastFeedback] = useState<VisitorCommandFeedback | null>(null);
  const [activityLogs, setActivityLogs] = useState<StudioActivityLog[]>([]);
  const [activeBubbles, setActiveBubbles] = useState<ChatBubbleData[]>([]);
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

  // Drag interaction refs & auto-transition override
  const isDragging = useRef<boolean>(false);
  const isAutoTransitioning = useRef<boolean>(false);
  const previousPointer = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const { locale } = useLanguage();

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

  // Execute Visitor Command via Parser
  const handleExecuteCommand = useCallback((rawInput: string) => {
    const focusedRoomSlug = activeRoom?.projectSlug || null;
    const result = executeVisitorCommand(rawInput, crewStateRef.current, focusedRoomSlug);
    crewStateRef.current = result.updatedCrew;
    setLastFeedback(result.feedback);

    if (result.feedback.success) {
      setActivityLogs((prev) => [
        {
          id: `log_${Date.now()}`,
          timestamp: new Date().toLocaleTimeString(),
          crewName: 'Pengunjung',
          projectId: 'campus',
          projectName: 'Kampus Virtual',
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

    // 2. Scene Assembly
    const assembled = assembleProcedural3DCampus(projects);
    sceneRef.current = assembled.scene;
    crewMeshMapRef.current = assembled.crewMeshMap;
    crewStateRef.current = assembled.crew;
    roomsRef.current = assembled.rooms;

    // 2b. Enhance with Authentic KayKit 3D Models & Animations
    const enhanceWithKayKitModels = async () => {
      try {
        const {
          loadKayKitCharacterModel,
          getCharacterAnimations,
          loadKayKitFurnitureModel,
          loadKenneyFurnitureModel,
          loadBlenderStudioProp,
          loadBlenderOfficeWorker,
          resolveAdventurerForProject,
        } = await import('./three/kayKitModelLoader');

        animationMixersRef.current = [];
        crewAnimControllersRef.current.clear();

        // 1. Load Original Blender 5.2.2 LTS Modern Office Workers (alternating male/female, KayKit fallback)
        for (let idx = 0; idx < assembled.crew.length; idx++) {
          const member = assembled.crew[idx];
          const charType = resolveAdventurerForProject(member.projectId, idx);
          const workerVariant = idx % 2 === 0 ? 'male' : 'female';
          try {
            let workerMesh: THREE.Group;
            try {
              workerMesh = await loadBlenderOfficeWorker(member.attire, workerVariant);
              workerMesh.name = `blender_worker_${workerVariant}_${member.id}`;
              workerMesh.userData.isBlenderWorker = true;
            } catch {
              workerMesh = await loadKayKitCharacterModel(charType, member.attire);
              workerMesh.name = `kaykit_${charType}_${member.id}`;
            }
            const parentGroup = assembled.crewMeshMap.get(member.id);
            if (parentGroup && sceneRef.current) {
              parentGroup.clear(); // remove placeholder
              parentGroup.add(workerMesh);

              // Setup AnimationMixer if clips exist
              const clips = workerMesh.name.startsWith('kaykit_') ? getCharacterAnimations(charType) : [];
              if (clips && clips.length > 0) {
                const mixer = new THREE.AnimationMixer(workerMesh);
                const actionsMap = new Map<string, THREE.AnimationAction>();
                clips.forEach((clip) => {
                  actionsMap.set(clip.name, mixer.clipAction(clip));
                });

                const sitClipAction =
                  actionsMap.get('Sit_Chair_Idle') ||
                  actionsMap.get('Sit_Chair_Pose') ||
                  actionsMap.get('Idle') ||
                  mixer.clipAction(clips[0]);

                sitClipAction.play();

                crewAnimControllersRef.current.set(member.id, {
                  mixer,
                  actions: actionsMap,
                  currentAction: sitClipAction,
                  currentClipName: 'Sit_Chair_Idle',
                });
                animationMixersRef.current.push(mixer);
              }
            }
          } catch (err) {
            console.warn('[OfficeWorker] Unable to load character:', member.name, err);
          }
        }

        // 2. Load Authentic Thematic KayKit & Kenney CC0 Furniture into Rooms
        for (const room of assembled.rooms) {
          const roomGroup = assembled.roomMeshMap.get(room.projectId);
          if (!roomGroup || !sceneRef.current) continue;

          const slug = room.projectSlug.toLowerCase();
          const isWest = room.wing === 'west';
          try {
            // Showcase custom Blender 5.2.2 LTS studio desk & monitor setup along room back wall
            const studioDesk = await loadBlenderStudioProp('office_desk_setup');
            studioDesk.position.set(room.centerPos[0], 0, room.bounds.minZ + 1.6);
            roomGroup.add(studioDesk);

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
              const shelf = await loadKayKitFurnitureModel('shelf_B_large_decorated');
              shelf.position.set(room.centerPos[0] - 4.2, 0, room.bounds.minZ + 0.8);
              roomGroup.add(shelf);
            }
          } catch {
            // Safe fallback
          }
        }

        // 3. Load Collaboration Lounge Furniture (Blender Lounge Sofa + Coffee Table centerpiece)
        try {
          const blenderLoungeSet = await loadBlenderStudioProp('office_lounge_sofa');
          blenderLoungeSet.position.set(0, 0, -1.5);
          assembled.scene.add(blenderLoungeSet);

          const loungeSofaS = await loadKenneyFurnitureModel('loungeDesignSofa');
          loungeSofaS.position.set(0, 0, 2.8);
          loungeSofaS.rotation.y = Math.PI;
          assembled.scene.add(loungeSofaS);

          const loungeChairW = await loadKenneyFurnitureModel('loungeDesignChair');
          loungeChairW.position.set(-2.8, 0, 0);
          loungeChairW.rotation.y = Math.PI / 2;
          assembled.scene.add(loungeChairW);

          const loungeChairE = await loadKenneyFurnitureModel('loungeDesignChair');
          loungeChairE.position.set(2.8, 0, 0);
          loungeChairE.rotation.y = -Math.PI / 2;
          assembled.scene.add(loungeChairE);

          const lampLounge = await loadKenneyFurnitureModel('lampRoundFloor');
          lampLounge.position.set(-4.5, 0, -4.5);
          assembled.scene.add(lampLounge);

          const plantLounge = await loadKenneyFurnitureModel('pottedPlant');
          plantLounge.position.set(4.5, 0, -4.5);
          assembled.scene.add(plantLounge);

          const tvLounge = await loadKenneyFurnitureModel('television');
          tvLounge.position.set(0, 0, -5.2);
          assembled.scene.add(tvLounge);
        } catch {
          // Safe fallback
        }

        // 4. Load Pantry Facilities Furniture
        try {
          const counter = await loadKayKitFurnitureModel('kitchencounter_straight_A_decorated');
          counter.position.set(-2, 0, 24);
          assembled.scene.add(counter);

          const sink = await loadKayKitFurnitureModel('kitchencounter_sink');
          sink.position.set(2, 0, 24);
          assembled.scene.add(sink);

          const cafeTable = await loadKayKitFurnitureModel('table_round_A_decorated');
          cafeTable.position.set(0, 0, 20);
          assembled.scene.add(cafeTable);
        } catch {
          // Safe fallback
        }

        // 5. Load Corridor Rest Zones & Planters (Lively campus amenities along wide walkway)
        try {
          const corridorBenchW1 = await loadKayKitFurnitureModel('bench');
          corridorBenchW1.position.set(-10, 0, -12);
          corridorBenchW1.rotation.y = Math.PI / 2;
          assembled.scene.add(corridorBenchW1);

          const corridorPlantW1 = await loadKenneyFurnitureModel('pottedPlant');
          corridorPlantW1.position.set(-10, 0, -14);
          assembled.scene.add(corridorPlantW1);

          const corridorBenchE1 = await loadKayKitFurnitureModel('bench');
          corridorBenchE1.position.set(10, 0, -12);
          corridorBenchE1.rotation.y = -Math.PI / 2;
          assembled.scene.add(corridorBenchE1);

          const corridorPlantE1 = await loadKenneyFurnitureModel('pottedPlant');
          corridorPlantE1.position.set(10, 0, -14);
          assembled.scene.add(corridorPlantE1);

          const corridorBenchW2 = await loadKayKitFurnitureModel('bench');
          corridorBenchW2.position.set(-10, 0, 12);
          corridorBenchW2.rotation.y = Math.PI / 2;
          assembled.scene.add(corridorBenchW2);

          const corridorBenchE2 = await loadKayKitFurnitureModel('bench');
          corridorBenchE2.position.set(10, 0, 12);
          corridorBenchE2.rotation.y = -Math.PI / 2;
          assembled.scene.add(corridorBenchE2);

          // 6. Custom Blender 5.2.2 LTS Studio Showcase Kiosks & Planters
          const kioskReception = await loadBlenderStudioProp('studio_showcase_kiosk');
          kioskReception.position.set(-4.2, 0, -20.5);
          kioskReception.rotation.y = Math.PI / 6;
          assembled.scene.add(kioskReception);

          const kioskLounge = await loadBlenderStudioProp('studio_showcase_kiosk');
          kioskLounge.position.set(4.5, 0, 4.2);
          kioskLounge.rotation.y = -Math.PI / 4;
          assembled.scene.add(kioskLounge);

          const receptionDesk = await loadBlenderStudioProp('office_desk_setup');
          receptionDesk.position.set(0, 0, -22.5);
          assembled.scene.add(receptionDesk);

          const planterCoords: Array<[number, number, number]> = [
            [-5.2, 0, -19.5],
            [5.2, 0, -19.5],
            [-5.2, 0, 4.8],
            [5.2, 0, 19.5],
          ];
          for (const [px, py, pz] of planterCoords) {
            const planter = await loadBlenderStudioProp('studio_planter');
            planter.position.set(px, py, pz);
            assembled.scene.add(planter);
          }
        } catch {
          // Safe fallback
        }
      } catch {
        // Silently retain procedural mesh in headless environments
      }
    };
    enhanceWithKayKitModels();

    // 3. WebGL Renderer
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

    const animate = (time: number) => {
      animationFrameId = requestAnimationFrame(animate);

      const deltaMs = time - lastTime;
      const deltaSec = Math.min(deltaMs / 1000, 0.1);
      lastTime = time;

      // Update KayKit AnimationMixers & Blender Worker procedural animations
      animationMixersRef.current.forEach((mixer) => mixer.update(deltaSec));

      // Dynamically blend animations based on crew state
      crewStateRef.current.forEach((c, idx) => {
        const ctrl = crewAnimControllersRef.current.get(c.id);
        if (ctrl) {
          let targetClip = 'Sit_Chair_Idle';
          if (c.currentState === 'WALKING') {
            targetClip = 'Walking_A';
          } else if (c.currentState === 'AT_PANTRY' || c.currentState === 'INSPECTING_SCREEN') {
            targetClip = 'Interact';
          } else if (c.currentState === 'AT_LOUNGE') {
            targetClip = 'Sit_Floor_Idle';
          } else if (c.currentState === 'SLEEPING') {
            targetClip = 'Lie_Idle';
          } else if (c.currentState === 'CELEBRATING' || c.currentState === 'STRETCHING') {
            targetClip = 'Cheer';
          } else if (c.currentState === 'CHATTING') {
            targetClip = 'Idle';
          }

          if (ctrl.currentClipName !== targetClip) {
            const nextAction =
              ctrl.actions.get(targetClip) ||
              ctrl.actions.get('Walking_A') ||
              ctrl.actions.get('Idle') ||
              ctrl.actions.get('Sit_Chair_Idle');

            if (nextAction && nextAction !== ctrl.currentAction) {
              if (ctrl.currentAction) {
                ctrl.currentAction.fadeOut(0.2);
              }
              nextAction.reset().fadeIn(0.2).play();
              ctrl.currentAction = nextAction;
              ctrl.currentClipName = targetClip;
            }
          }
        }

        // Safe procedural animation for custom Blender workers (conservative mid-limb swing only, never rotate Hand_*/Shoe_*)
        const parentGroup = crewMeshMapRef.current.get(c.id);
        if (parentGroup) {
          const workerRoot = parentGroup.children.find((ch) => ch.userData?.isBlenderWorker);
          if (workerRoot) {
            const isWalking = c.currentState === 'WALKING';
            const isSleeping = c.currentState === 'SLEEPING';
            const phase = time * 0.0085 + idx * 1.1;

            if (isWalking) {
              workerRoot.position.y = Math.abs(Math.sin(phase)) * 0.045;
              workerRoot.rotation.z = Math.sin(phase) * 0.03;
            } else if (isSleeping) {
              workerRoot.position.y = 0;
              workerRoot.rotation.z = 0;
            } else {
              workerRoot.position.y = Math.sin(time * 0.003 + idx) * 0.012;
              workerRoot.rotation.z *= 0.85;
            }

            workerRoot.traverse((child) => {
              const nm = child.name;
              if (nm === 'Arm_1' || nm === 'Arm_-1') {
                const sign = nm === 'Arm_1' ? 1 : -1;
                const targetRot = isWalking ? Math.sin(phase) * 0.14 * sign : 0;
                child.rotation.x += (targetRot - child.rotation.x) * 0.25;
              } else if (nm === 'Leg_1' || nm === 'Leg_-1') {
                const sign = nm === 'Leg_1' ? 1 : -1;
                const targetRot = isWalking ? -Math.sin(phase) * 0.1 * sign : 0;
                child.rotation.x += (targetRot - child.rotation.x) * 0.25;
              }
            });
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

      // Autonomous Movement step with obstacle collision resolution
      const moveResult = stepCrewMovement(
        crewStateRef.current,
        deltaSec,
        time,
        campusObstaclesRef.current
      );
      crewStateRef.current = moveResult.updatedCrew;
      if (moveResult.arrivedLogs.length > 0) {
        setActivityLogs((prev) => [...moveResult.arrivedLogs, ...prev.slice(0, 40)]);
      }

      // Random Decision timer (~every 3.5s across all rooms)
      decisionTimer += deltaMs;
      if (decisionTimer > 3500) {
        decisionTimer = 0;
        const decResult = evaluateRandomDecisions(crewStateRef.current, time, roomsRef.current);
        crewStateRef.current = decResult.updatedCrew;
        if (decResult.decisionLogs.length > 0) {
          setActivityLogs((prev) => [...decResult.decisionLogs, ...prev.slice(0, 40)]);
        }
      }

      // Dialogue & Thought Bubbles timer (~every 4s)
      dialogueTimer += deltaMs;
      if (dialogueTimer > 4000) {
        dialogueTimer = 0;
        crewStateRef.current = evaluateAutonomousBubbles(crewStateRef.current, time);
      }

      // Clean expired bubbles
      crewStateRef.current = updateBubbleExpirations(crewStateRef.current, time);

      // Sync 3D Mesh positions
      syncCrewMeshes(crewStateRef.current, crewMeshMapRef.current);

      // Update projected bubbles for 2D HTML overlay
      const active = crewStateRef.current
        .map((c) => c.activeChatBubble)
        .filter((b): b is ChatBubbleData => Boolean(b));
      setActiveBubbles(active);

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

      {/* 3. Floating 3D Chat Bubbles (Projected Over Canvas) */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-10">
        {activeBubbles.map((bubble) => {
          const screenPos = projectToScreen(bubble.worldPos);
          if (!screenPos.visible) return null;

          return (
            <div
              key={bubble.id}
              className="absolute -translate-x-1/2 -translate-y-full transition-all duration-200 pointer-events-none"
              style={{ left: screenPos.left, top: screenPos.top }}
            >
              <div className="px-3 py-1.5 rounded-2xl border border-[var(--border-default)] bg-[var(--bg-card)]/95 backdrop-blur-md text-[var(--text-heading-primary)] shadow-2xl text-[11px] font-medium max-w-[220px] text-center animate-bounce">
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
              <Link
                to={`/projects/${activeRoom.projectSlug}`}
                className="w-full py-2.5 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white font-semibold text-xs flex items-center justify-center gap-2 transition-all shadow-md"
              >
                <span>{vo.roomDetailCta} {activeRoom.projectName}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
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
