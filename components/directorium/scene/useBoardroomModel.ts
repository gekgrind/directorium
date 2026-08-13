"use client";

import { useMemo } from "react";
import { useGLTF } from "@react-three/drei";
import {
  Matrix4,
  Quaternion,
  Vector3,
  type BufferGeometry,
  type Mesh,
  type Object3D,
} from "three";
import { BRAIN_IDS, type BrainId } from "@/lib/directorium/board-types";
import { SEAT_BY_ID } from "@/lib/directorium/scene-layout";

export const MODEL_URL = "/models/boardroom.gltf";

/**
 * Partitions boardroom.gltf into the pieces the scene actually renders.
 *
 * The file is a THREE.GLTFExporter dump with 141 mesh-bearing nodes, 25
 * unique meshes and zero materials — every surface here is built in code.
 * Two structural facts drive this module:
 *
 *   - Each member group owns one 4850-tri brain plus THIRTEEN copies of a
 *     1460-tri shell: one dome at the group origin and twelve satellites
 *     scattered around it. Those satellites are the authored particle
 *     swirl. Rendered naively that is 13 draw calls per member.
 *   - A 17x repeated Path/Cube pair forms the layered plinth.
 *
 * Everything repeated is collapsed into instance matrices here so the
 * scene can draw each repeated geometry once.
 *
 * The centre group (a seventh brain copy) and the Rings Group (three tori)
 * are dropped entirely: the Core is built from scratch in phase 4.
 */

/** Repeated geometry plus the local transforms of each copy. */
export type InstancedPart = {
  geometry: BufferGeometry;
  matrices: Matrix4[];
};

export type MemberParts = {
  id: BrainId;
  /** Where the group is placed so the brain lands on its seat. */
  position: Vector3;
  quaternion: Quaternion;
  scale: Vector3;
  /** Brain mesh, expressed relative to the member group. */
  brain: { geometry: BufferGeometry; matrix: Matrix4 };
  /** Dome + swirl satellites, relative to the member group. */
  swirl: InstancedPart;
  /** Station plinth, in world space, offset to follow its seat. */
  station: { geometry: BufferGeometry; matrix: Matrix4 } | null;
};

export type BoardroomModel = {
  members: MemberParts[];
  /** The 17x repeated plinth pieces, in world space. */
  plinth: InstancedPart[];
  stats: {
    keptDrawCalls: number;
    discardedNodes: number;
    keptTriangles: number;
  };
};

const STATION_BY_ID: Record<BrainId, string> = {
  claude: "Claude Station",
  chatgpt: "ChatGPT Station",
  grok: "Grok Station",
  gemini: "Gemini Station",
  perplexity: "Perplexity Station",
  mistral: "Mistral Station",
};

/** Node names dropped wholesale — replaced by the from-scratch Core. */
const DISCARDED_ROOTS = ["Brain", "Rings Group"];

const triangleCount = (geometry: BufferGeometry): number => {
  const index = geometry.getIndex();
  if (index) return index.count / 3;
  const pos = geometry.getAttribute("position");
  return pos ? pos.count / 3 : 0;
};

const collectMeshes = (root: Object3D): Mesh[] => {
  const out: Mesh[] = [];
  root.traverse((o) => {
    const mesh = o as Mesh;
    if (mesh.isMesh) out.push(mesh);
  });
  return out;
};

/** Local matrix of `child` expressed in `ancestor` space. */
const relativeMatrix = (child: Object3D, ancestor: Object3D): Matrix4 =>
  new Matrix4()
    .copy(ancestor.matrixWorld)
    .invert()
    .multiply(child.matrixWorld);

function buildModel(scene: Object3D): BoardroomModel {
  scene.updateMatrixWorld(true);

  const discarded = new Set<Object3D>();
  for (const name of DISCARDED_ROOTS) {
    const node = scene.getObjectByName(name);
    if (node) node.traverse((o) => discarded.add(o));
  }

  const memberRoots = new Map<BrainId, Object3D>();
  for (const id of BRAIN_IDS) {
    const node = scene.getObjectByName(id);
    if (node) memberRoots.set(id, node);
  }

  const claimed = new Set<Object3D>(discarded);
  const members: MemberParts[] = [];
  let keptTriangles = 0;

  for (const id of BRAIN_IDS) {
    const root = memberRoots.get(id);
    if (!root) continue;

    const meshes = collectMeshes(root).filter((m) => !discarded.has(m));
    meshes.forEach((m) => claimed.add(m));
    if (meshes.length === 0) continue;

    // The brain is the highest-poly mesh in the group; every remaining
    // mesh in the group is a copy of the shell geometry.
    const brainMesh = meshes.reduce((a, b) =>
      triangleCount(b.geometry) > triangleCount(a.geometry) ? b : a,
    );
    const swirlMeshes = meshes.filter((m) => m !== brainMesh);

    const groupPos = new Vector3();
    const groupQuat = new Quaternion();
    const groupScale = new Vector3();
    root.matrixWorld.decompose(groupPos, groupQuat, groupScale);

    // Place the group so the brain itself lands on the seat, which is how
    // the seat coordinates in scene-layout were measured.
    const brainWorld = new Vector3().setFromMatrixPosition(brainMesh.matrixWorld);
    const brainOffset = brainWorld.clone().sub(groupPos);
    const seat = SEAT_BY_ID[id].position;
    const position = new Vector3(seat[0], seat[1], seat[2]).sub(brainOffset);

    const stationNode = scene.getObjectByName(STATION_BY_ID[id]);
    let station: MemberParts["station"] = null;
    if (stationNode) {
      const stationMesh = collectMeshes(stationNode)[0];
      if (stationMesh) {
        claimed.add(stationMesh);
        // Keep the plinth's authored offset from its brain.
        const offset = new Vector3()
          .setFromMatrixPosition(stationMesh.matrixWorld)
          .sub(brainWorld);
        const matrix = stationMesh.matrixWorld.clone();
        matrix.setPosition(new Vector3(seat[0], seat[1], seat[2]).add(offset));
        station = { geometry: stationMesh.geometry, matrix };
        keptTriangles += triangleCount(stationMesh.geometry);
      }
    }

    keptTriangles += triangleCount(brainMesh.geometry);
    keptTriangles += triangleCount(swirlMeshes[0]?.geometry ?? brainMesh.geometry) *
      swirlMeshes.length;

    members.push({
      id,
      position,
      quaternion: groupQuat,
      scale: groupScale,
      brain: {
        geometry: brainMesh.geometry,
        matrix: relativeMatrix(brainMesh, root),
      },
      swirl: {
        geometry: swirlMeshes[0]?.geometry ?? brainMesh.geometry,
        matrices: swirlMeshes.map((m) => relativeMatrix(m, root)),
      },
      station,
    });
  }

  // Everything left over is the repeated plinth. Bucket by geometry so
  // each distinct shape draws once.
  const buckets = new Map<string, InstancedPart>();
  for (const mesh of collectMeshes(scene)) {
    if (claimed.has(mesh) || discarded.has(mesh)) continue;
    const key = mesh.geometry.uuid;
    const bucket = buckets.get(key) ?? { geometry: mesh.geometry, matrices: [] };
    bucket.matrices.push(mesh.matrixWorld.clone());
    buckets.set(key, bucket);
    keptTriangles += triangleCount(mesh.geometry);
  }

  const plinth = [...buckets.values()];

  const keptDrawCalls =
    members.length * 2 +
    members.filter((m) => m.station).length +
    plinth.length;

  return {
    members,
    plinth,
    stats: {
      keptDrawCalls,
      discardedNodes: discarded.size,
      keptTriangles: Math.round(keptTriangles),
    },
  };
}

export function useBoardroomModel(): BoardroomModel {
  const { scene } = useGLTF(MODEL_URL);
  return useMemo(() => buildModel(scene), [scene]);
}

useGLTF.preload(MODEL_URL);
