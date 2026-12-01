/**
 * ============================================================================
 * SLEEPYKOALA STUDIO — PROCEDURAL CAMPUS BUILDER (LAPIS 2)
 * 
 * Dynamic Three.js Scene Assembler:
 * 1. Spawns Unified Campus Foundation Slab & Corridors (Zero Blue Void)
 * 2. Spawns Thematic Rooms with Distinct Wall Props & Color Schemes
 * 3. Provisions 5 Human Crew Workstations per Room with Non-overlapping Seating
 * ============================================================================
 */

import * as THREE from 'three';
import type { Project } from '../../../types/project';
import {
  DynamicProjectRoom3D,
  ProjectCrewMember3D,
} from '../../../types/virtualOffice3D';
import {
  SHARED_FACILITIES,
  provisionProcedural3DCampus,
} from '../../../data/virtualOffice3DConfig';
import {
  buildUnifiedCampusGround,
  buildRoomMesh,
  buildWorkstationMesh,
  buildSharedFacilitiesGroup,
} from './officeGeometryBuilder';

export interface Assembled3DCampus {
  scene: THREE.Scene;
  rooms: DynamicProjectRoom3D[];
  crew: ProjectCrewMember3D[];
  crewMeshMap: Map<string, THREE.Group>;
  roomMeshMap: Map<string, THREE.Group>;
}

/**
 * Assemble a complete Three.js campus scene dynamically from projects
 */
export function assembleProcedural3DCampus(projects: readonly Project[] | Project[]): Assembled3DCampus {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0b1120); // Deep midnight navy studio backdrop matching Concept Art V5

  // 1. Warm Luxury Diorama Lighting Setup (Hemisphere + Soft Warm Key + Amber/Turquoise Zone Accents)
  const hemiLight = new THREE.HemisphereLight(0xfff1d6, 0x0f172a, 0.80);
  scene.add(hemiLight);

  const ambientLight = new THREE.AmbientLight(0xfff4e0, 0.55);
  scene.add(ambientLight);

  const dirLight = new THREE.DirectionalLight(0xfff7ed, 1.30);
  dirLight.position.set(28, 46, 26);
  dirLight.castShadow = true;
  dirLight.shadow.mapSize.width = 2048;
  dirLight.shadow.mapSize.height = 2048;
  dirLight.shadow.camera.near = 0.5;
  dirLight.shadow.camera.far = 140;
  dirLight.shadow.camera.left = -45;
  dirLight.shadow.camera.right = 45;
  dirLight.shadow.camera.top = 45;
  dirLight.shadow.camera.bottom = -45;
  scene.add(dirLight);

  // Soft cool indigo back-left rim light to silhouette glass partitions & roofs
  const rimLight = new THREE.DirectionalLight(0x60a5fa, 0.42);
  rimLight.position.set(-28, 22, -24);
  scene.add(rimLight);

  // Warm cozy amber fill lights at Lounge, Sport/Billiard, Cafe, and Reception
  const loungeGlow = new THREE.PointLight(0xf59e0b, 1.35, 20);
  loungeGlow.position.set(0, 3.2, 0);
  scene.add(loungeGlow);

  const sportGlow = new THREE.PointLight(0xfbbf24, 1.15, 18);
  sportGlow.position.set(0, 3.2, -12.5);
  scene.add(sportGlow);

  const cafeGlow = new THREE.PointLight(0xf59e0b, 1.30, 18);
  cafeGlow.position.set(0, 3.2, 24.5);
  scene.add(cafeGlow);

  const poolGlow = new THREE.PointLight(0x22d3ee, 1.35, 16);
  poolGlow.position.set(-0.8, 2.0, 12.5);
  scene.add(poolGlow);

  // 2. Provision Rooms & Crew first so Shadow Bounds & Foundation Plinth scale to the 4x5 square campus
  const { rooms, crew } = provisionProcedural3DCampus(projects);

  if (rooms.length > 6) {
    dirLight.shadow.camera.far = 180;
    dirLight.shadow.camera.left = -62;
    dirLight.shadow.camera.right = 62;
    dirLight.shadow.camera.top = 62;
    dirLight.shadow.camera.bottom = -62;

    // 4 balanced quadrant warm fill lights illuminating Outer West/East & North/South wings evenly
    [
      [-34, 24, -24],
      [34, 24, -24],
      [-34, 24, 24],
      [34, 24, 24],
    ].forEach(([lx, ly, lz]) => {
      const quadFill = new THREE.PointLight(0xfff1d6, 0.85, 85, 1.35);
      quadFill.position.set(lx, ly, lz);
      scene.add(quadFill);
    });
  }

  // 3. Unified Solid Campus Foundation Slab & Corridors (Eliminates All Blue Voids)
  const campusGround = buildUnifiedCampusGround(rooms.length);
  scene.add(campusGround);

  // 4. Shared Facilities (Lobby, Collaboration Plaza, Pantry)
  const sharedGroup = buildSharedFacilitiesGroup(SHARED_FACILITIES);
  scene.add(sharedGroup);

  const crewMeshMap = new Map<string, THREE.Group>();
  const roomMeshMap = new Map<string, THREE.Group>();

  // Add Rooms & Workstations
  rooms.forEach((room) => {
    const roomMesh = buildRoomMesh(room);
    scene.add(roomMesh);
    roomMeshMap.set(room.projectId, roomMesh);

    // Add workstations for assigned crew members
    const roomCrew = crew.filter((c) => c.projectId === room.projectId);
    roomCrew.forEach((c) => {
      const station = buildWorkstationMesh(c.homeDeskPos, c.deskItem);
      scene.add(station);
    });
  });

  // 5. Add Crew Anchor Nodes (to host KayKit character models and animations)
  crew.forEach((c) => {
    const crewAnchor = new THREE.Group();
    crewAnchor.name = `crew_anchor_${c.id}`;
    // Position character seated on the chair, facing the desk & laptop
    crewAnchor.position.set(c.currentPos[0], c.currentPos[1], c.currentPos[2]);
    crewAnchor.rotation.y = c.facingAngleY;
    scene.add(crewAnchor);
    crewMeshMap.set(c.id, crewAnchor);
  });

  return {
    scene,
    rooms,
    crew,
    crewMeshMap,
    roomMeshMap,
  };
}

/**
 * Synchronize Three.js mesh positions with state data in animation frame
 */
export function syncCrewMeshes(
  crewList: ProjectCrewMember3D[],
  meshMap: Map<string, THREE.Group>
): void {
  crewList.forEach((c) => {
    const mesh = meshMap.get(c.id);
    if (mesh) {
      mesh.position.set(c.currentPos[0], c.currentPos[1], c.currentPos[2]);
      mesh.rotation.y = c.facingAngleY;

      // Subtle sleeping head tilt
      if (c.isSleeping) {
        mesh.rotation.z = 0.25; // tilted sleepy head
      } else {
        mesh.rotation.z = 0;
      }
    }
  });
}
